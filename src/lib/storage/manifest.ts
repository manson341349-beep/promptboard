export const SCHEMA_VERSION = 1;

export type ProjectType = 'short-drama' | 'ad' | 'short-film' | 'other';

export interface CharacterOutput {
  id: string;
  model: string;
  dialect: 'en' | 'zh';
  text: string;
  createdAt: string;
}

export interface Reference {
  id: string;
  file: string;   // 相对项目目录,如 'assets/<id>.png'
  label: string;
  role: string;
}

export interface Character {
  id: string;
  name: string;
  identityAnchors: string;
  refIds: string[];
  outputs: CharacterOutput[];
}

export interface Project {
  id: string;
  name: string;
  projectType: ProjectType;
  schemaVersion: number;
  favorite: boolean;
  pinned: boolean;
  createdAt: string; // ISO
  updatedAt: string; // ISO
  characters: Character[];
  references: Reference[];
  shots: unknown[]; // 镜头留后续
}

/** 项目列表摘要(首页用,不必读全量)。 */
export interface ProjectMeta {
  id: string;
  name: string;
  updatedAt: string;
  favorite: boolean;
  pinned: boolean;
}

export function createProject(name: string, projectType: ProjectType): Project {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    name,
    projectType,
    schemaVersion: SCHEMA_VERSION,
    favorite: false,
    pinned: false,
    createdAt: now,
    updatedAt: now,
    characters: [],
    references: [],
    shots: [],
  };
}

export function serializeManifest(project: Project): string {
  return JSON.stringify(project, null, 2);
}

export function parseManifest(json: string): Project {
  const obj = JSON.parse(json) as Partial<Project>;
  if (!obj || typeof obj.id !== 'string' || typeof obj.name !== 'string') {
    throw new Error('manifest 校验失败:缺少 id/name');
  }
  return {
    id: obj.id,
    name: obj.name,
    projectType: (obj.projectType as ProjectType) ?? 'other',
    schemaVersion: obj.schemaVersion ?? SCHEMA_VERSION,
    favorite: obj.favorite ?? false,
    pinned: obj.pinned ?? false,
    createdAt: obj.createdAt ?? new Date().toISOString(),
    updatedAt: obj.updatedAt ?? obj.createdAt ?? new Date().toISOString(),
    characters: (obj.characters as Character[]) ?? [],
    references: (obj.references as Reference[]) ?? [],
    shots: obj.shots ?? [],
  };
}

export function toMeta(p: Project): ProjectMeta {
  return { id: p.id, name: p.name, updatedAt: p.updatedAt, favorite: p.favorite, pinned: p.pinned };
}

export function newCharacter(name: string): Character {
  return { id: crypto.randomUUID(), name, identityAnchors: '', refIds: [], outputs: [] };
}

export function addOutputToCharacter(c: Character, out: CharacterOutput): Character {
  return { ...c, outputs: [...c.outputs, out] };
}

export function addRefToCharacter(c: Character, refId: string): Character {
  return c.refIds.includes(refId) ? c : { ...c, refIds: [...c.refIds, refId] };
}
