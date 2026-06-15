import { describe, it, expect } from 'vitest';
import { build2x2Messages, SYSTEM_2X2 } from './character-card-2x2';

describe('build2x2Messages', () => {
  it('返回 system + user 两条消息', () => {
    const msgs = build2x2Messages({ name: 'Aria', identityAnchors: '墨黑长直发' });
    expect(msgs).toHaveLength(2);
    expect(msgs[0].role).toBe('system');
    expect(msgs[1].role).toBe('user');
  });

  it('user 消息带入角色名与身份锚点', () => {
    const msgs = build2x2Messages({ name: 'Aria', identityAnchors: '墨黑长直发' });
    expect(msgs[1].content).toContain('Aria');
    expect(msgs[1].content).toContain('墨黑长直发');
  });

  it('system 含版式铁律:9:16 + 左下无头', () => {
    expect(SYSTEM_2X2).toContain('9:16');
    expect(SYSTEM_2X2).toContain('无头');
  });
});
