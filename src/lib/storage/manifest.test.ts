import { describe, it, expect } from 'vitest';
import { createProject, serializeManifest, parseManifest, SCHEMA_VERSION } from './manifest';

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
