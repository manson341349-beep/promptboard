// 注意:不在模块顶部 import 插件,否则纯函数单测会被迫加载 Tauri 运行时。
// fetch 在 chatCompletion 内动态 import,保证 buildChatBody/parseChatResponse 可纯跑。

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ChatRequest {
  baseUrl: string;
  apiKey: string;
  model: string;
  messages: ChatMessage[];
}

/** 纯函数:构造 OpenAI 兼容 /chat/completions 请求体(非流式)。 */
export function buildChatBody(model: string, messages: ChatMessage[]): string {
  return JSON.stringify({ model, messages, stream: false });
}

/** 纯函数:从响应 JSON 取出助手文本;结构不符即抛错。 */
export function parseChatResponse(json: unknown): string {
  const content = (json as any)?.choices?.[0]?.message?.content;
  if (typeof content !== 'string') {
    throw new Error('LLM 响应结构异常:未找到 choices[0].message.content');
  }
  return content;
}

/** 经 Tauri 原生 HTTP 调任意 OpenAI 兼容端点(绕浏览器 CORS)。 */
export async function chatCompletion(req: ChatRequest): Promise<string> {
  const { fetch } = await import('@tauri-apps/plugin-http'); // 动态加载,纯函数单测不受影响
  const url = req.baseUrl.replace(/\/+$/, '') + '/chat/completions';
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${req.apiKey}`,
    },
    body: buildChatBody(req.model, req.messages),
  });
  if (!res.ok) {
    throw new Error(`LLM 调用失败 ${res.status}: ${await res.text()}`);
  }
  return parseChatResponse(await res.json());
}
