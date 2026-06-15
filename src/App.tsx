import { useState } from 'react';
import { useSettings } from './store/settings';
import { chatCompletion } from './lib/llm/openai-adapter';
import { build2x2Messages } from './lib/knowledge/character-card-2x2';
import './App.css';

export default function App() {
  const s = useSettings();
  const [name, setName] = useState('');
  const [anchors, setAnchors] = useState('');
  const [out, setOut] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function generate() {
    setBusy(true); setErr(''); setOut('');
    try {
      const messages = build2x2Messages({ name, identityAnchors: anchors });
      const text = await chatCompletion({
        baseUrl: s.baseUrl, apiKey: s.apiKey, model: s.model, messages,
      });
      setOut(text);
    } catch (e) {
      setErr(String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl p-6 space-y-6 text-sm">
      <h1 className="text-lg font-semibold">PromptBoard · Walking Skeleton</h1>

      <section className="space-y-2 rounded border p-4">
        <div className="font-medium">Provider 设置</div>
        <input className="w-full border p-2" placeholder="baseUrl"
          value={s.baseUrl} onChange={(e) => s.set({ baseUrl: e.target.value })} />
        <input className="w-full border p-2" placeholder="API key" type="password"
          value={s.apiKey} onChange={(e) => s.set({ apiKey: e.target.value })} />
        <input className="w-full border p-2" placeholder="model（如 gpt-4o / deepseek-chat）"
          value={s.model} onChange={(e) => s.set({ model: e.target.value })} />
      </section>

      <section className="space-y-2 rounded border p-4">
        <div className="font-medium">角色(出 2×2 角色卡提示词)</div>
        <input className="w-full border p-2" placeholder="角色名"
          value={name} onChange={(e) => setName(e.target.value)} />
        <textarea className="w-full border p-2" placeholder="身份锚点(发色/发型/眼型/气质…)"
          value={anchors} onChange={(e) => setAnchors(e.target.value)} />
        <button className="rounded bg-black px-4 py-2 text-white disabled:opacity-40"
          disabled={busy || !s.baseUrl || !s.apiKey || !s.model || !name} onClick={generate}>
          {busy ? '生成中…' : '生成提示词'}
        </button>
      </section>

      {err && <pre className="whitespace-pre-wrap rounded border border-red-400 bg-red-50 p-4 text-red-700">{err}</pre>}
      {out && <pre className="whitespace-pre-wrap rounded border bg-gray-50 p-4">{out}</pre>}
    </div>
  );
}
