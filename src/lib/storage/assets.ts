import type { Reference } from './manifest';

async function fs() {
  return import('@tauri-apps/plugin-fs');
}

/** 把用户选的图片存进 projects/<projectId>/assets/,返回 Reference(label 取原文件名)。 */
export async function saveImage(projectId: string, file: File, role = 'face-identity'): Promise<Reference> {
  const { mkdir, writeFile, BaseDirectory } = await fs();
  const id = crypto.randomUUID();
  const ext = (file.name.split('.').pop() || 'png').toLowerCase();
  const rel = `assets/${id}.${ext}`;
  await mkdir(`projects/${projectId}/assets`, { baseDir: BaseDirectory.AppData, recursive: true });
  const bytes = new Uint8Array(await file.arrayBuffer());
  await writeFile(`projects/${projectId}/${rel}`, bytes, { baseDir: BaseDirectory.AppData });
  return { id, file: rel, label: file.name, role };
}

/** 读项目内某相对路径图片 → objectURL(用完由调用方 revoke)。 */
export async function readImageUrl(projectId: string, rel: string): Promise<string> {
  const { readFile, BaseDirectory } = await fs();
  const bytes = await readFile(`projects/${projectId}/${rel}`, { baseDir: BaseDirectory.AppData });
  return URL.createObjectURL(new Blob([bytes]));
}
