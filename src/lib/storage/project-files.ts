import {
  type Project,
  type ProjectMeta,
  type ProjectType,
  createProject,
  serializeManifest,
  parseManifest,
  toMeta,
} from './manifest';

const ROOT = 'projects'; // 相对 AppData

function manifestPath(id: string): string {
  return `${ROOT}/${id}/manifest.json`;
}

async function fs() {
  // 动态加载,避免纯模块单测被迫拉 Tauri 运行时
  return import('@tauri-apps/plugin-fs');
}

async function ensureRoot(): Promise<void> {
  const { mkdir, exists, BaseDirectory } = await fs();
  if (!(await exists(ROOT, { baseDir: BaseDirectory.AppData }))) {
    await mkdir(ROOT, { baseDir: BaseDirectory.AppData, recursive: true });
  }
}

/** 列出所有项目摘要(置顶优先,再按 updatedAt 倒序)。 */
export async function listProjects(): Promise<ProjectMeta[]> {
  const { readDir, readTextFile, BaseDirectory } = await fs();
  await ensureRoot();
  const entries = await readDir(ROOT, { baseDir: BaseDirectory.AppData });
  const metas: ProjectMeta[] = [];
  for (const e of entries) {
    if (!e.isDirectory) continue;
    try {
      const json = await readTextFile(manifestPath(e.name), {
        baseDir: BaseDirectory.AppData,
      });
      metas.push(toMeta(parseManifest(json)));
    } catch {
      // 跳过坏目录,不让一个坏项目拖垮整个列表
    }
  }
  metas.sort((a, b) =>
    a.pinned !== b.pinned
      ? a.pinned
        ? -1
        : 1
      : b.updatedAt.localeCompare(a.updatedAt),
  );
  return metas;
}

/** 读单个项目全量。 */
export async function loadProject(id: string): Promise<Project> {
  const { readTextFile, BaseDirectory } = await fs();
  return parseManifest(
    await readTextFile(manifestPath(id), { baseDir: BaseDirectory.AppData }),
  );
}

/** 原子保存:写 .tmp 再 rename,防写一半损坏。 */
export async function saveProject(project: Project): Promise<void> {
  const { mkdir, writeTextFile, rename, BaseDirectory } = await fs();
  await mkdir(`${ROOT}/${project.id}`, {
    baseDir: BaseDirectory.AppData,
    recursive: true,
  });
  const tmp = `${manifestPath(project.id)}.tmp`;
  await writeTextFile(tmp, serializeManifest(project), {
    baseDir: BaseDirectory.AppData,
  });
  await rename(tmp, manifestPath(project.id), {
    oldPathBaseDir: BaseDirectory.AppData,
    newPathBaseDir: BaseDirectory.AppData,
  });
}

export async function createAndSave(
  name: string,
  type: ProjectType,
): Promise<Project> {
  const p = createProject(name, type);
  await saveProject(p);
  return p;
}

export async function renameProject(
  id: string,
  newName: string,
): Promise<Project> {
  const p = await loadProject(id);
  p.name = newName;
  p.updatedAt = new Date().toISOString();
  await saveProject(p);
  return p;
}

export async function deleteProject(id: string): Promise<void> {
  const { remove, BaseDirectory } = await fs();
  await remove(`${ROOT}/${id}`, {
    baseDir: BaseDirectory.AppData,
    recursive: true,
  });
}
