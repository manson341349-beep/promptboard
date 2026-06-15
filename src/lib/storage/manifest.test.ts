import { describe, it, expect } from 'vitest';
import { createProject, serializeManifest, parseManifest, SCHEMA_VERSION, newCharacter, addOutputToCharacter, addRefToCharacter } from './manifest';
import type { CharacterOutput } from './manifest';

describe('createProject', () => {
  it('生成带 id/时间戳/默认字段的项目', () => {
    const p = createProject('我的短剧', 'short-drama');
    expect(typeof p.id).toBe('string');
    expect(p.id.length).toBeGreaterThan(0);
    expect(p.name).toBe('我的短剧');
    expect(p.projectType).toBe('short-drama');
    expect(p.schemaVersion).toBe(SCHEMA_VERSION);
    expect(p.characters).toEqual([]);
    expect(p.references).toEqual([]);
    expect(p.shots).toEqual([]);
    expect(p.favorite).toBe(false);
    expect(p.pinned).toBe(false);
    expect(typeof p.createdAt).toBe('string');
    expect(p.updatedAt).toBe(p.createdAt);
  });
});

describe('serialize/parse round-trip', () => {
  it('序列化再解析得到等价对象', () => {
    const p = createProject('A', 'ad');
    const back = parseManifest(serializeManifest(p));
    expect(back).toEqual(p);
  });
});

describe('parseManifest 校验', () => {
  it('缺 id 抛错', () => {
    expect(() => parseManifest(JSON.stringify({ name: 'x', schemaVersion: SCHEMA_VERSION })))
      .toThrow('manifest');
  });
  it('非法 JSON 抛错', () => {
    expect(() => parseManifest('{ not json')).toThrow();
  });
});

describe('newCharacter', () => {
  it('生成带 id、空 refIds/outputs 的角色', () => {
    const c = newCharacter('Aria');
    expect(typeof c.id).toBe('string');
    expect(c.name).toBe('Aria');
    expect(c.identityAnchors).toBe('');
    expect(c.refIds).toEqual([]);
    expect(c.outputs).toEqual([]);
  });
});

describe('addOutputToCharacter(不可变)', () => {
  it('返回新角色,outputs 追加,且不改原对象', () => {
    const c = newCharacter('A');
    const out: CharacterOutput = { id: 'o1', model: 'm', dialect: 'en', text: 'x', createdAt: 't' };
    const c2 = addOutputToCharacter(c, out);
    expect(c2.outputs).toEqual([out]);
    expect(c.outputs).toEqual([]);
    expect(c2).not.toBe(c);
  });
});

describe('addRefToCharacter(不可变,去重)', () => {
  it('追加 refId,重复不再加', () => {
    const c = newCharacter('A');
    const c2 = addRefToCharacter(c, 'r1');
    const c3 = addRefToCharacter(c2, 'r1');
    expect(c2.refIds).toEqual(['r1']);
    expect(c3.refIds).toEqual(['r1']);
    expect(c.refIds).toEqual([]);
  });
});
