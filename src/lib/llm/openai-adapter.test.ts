import { describe, it, expect } from 'vitest';
import { buildChatBody, parseChatResponse } from './openai-adapter';

describe('buildChatBody', () => {
  it('包含 model、messages,且 stream=false', () => {
    const body = JSON.parse(
      buildChatBody('gpt-4o', [{ role: 'user', content: 'hi' }]),
    );
    expect(body.model).toBe('gpt-4o');
    expect(body.messages).toEqual([{ role: 'user', content: 'hi' }]);
    expect(body.stream).toBe(false);
  });
});

describe('parseChatResponse', () => {
  it('取出 choices[0].message.content', () => {
    const text = parseChatResponse({
      choices: [{ message: { role: 'assistant', content: '生成的提示词' } }],
    });
    expect(text).toBe('生成的提示词');
  });

  it('响应结构异常时抛错', () => {
    expect(() => parseChatResponse({ foo: 'bar' })).toThrow('LLM 响应结构异常');
  });
});
