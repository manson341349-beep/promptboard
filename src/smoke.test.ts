// 脚手架冒烟测试 — 确认 Vitest 已就位
import { describe, it, expect } from "vitest";

describe("scaffold", () => {
  it("vitest is working", () => {
    expect(1 + 1).toBe(2);
  });
});
