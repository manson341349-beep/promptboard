import { useEffect, useState } from 'react';
import type { ChangeEvent } from 'react';
import { useCurrentProject } from '../store/current-project';
import { useSettings } from '../store/settings';
import { saveImage, readImageUrl } from '../lib/storage/assets';
import { chatCompletion } from '../lib/llm/openai-adapter';
import { build2x2Messages } from '../lib/knowledge/character-card-2x2';

export default function CharacterEditor({ charId }: { charId: string }) {
  const { project, updateCharacter, addReference, addOutput } = useCurrentProject();
  const s = useSettings();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [urls, setUrls] = useState<Record<string, string>>({}); // refId -> objectURL

  const c = project?.characters.find((x) => x.id === charId);

  // 载入该角色已挂参考图的预览(objectURL),卸载时 revoke
  useEffect(() => {
    if (!project || !c) return;
    let alive = true;
    const created: string[] = [];
    (async () => {
      const map: Record<string, string> = {};
      for (const refId of c.refIds) {
        const ref = project.references.find((r) => r.id === refId);
        if (!ref) continue;
        try {
          const u = await readImageUrl(project.id, ref.file);
          map[refId] = u;
          created.push(u);
        } catch {
          /* 文件缺失跳过 */
        }
      }
      if (alive) setUrls(map);
      else created.forEach((u) => URL.revokeObjectURL(u));
    })();
    return () => {
      alive = false;
      Object.values(urls).forEach((u) => URL.revokeObjectURL(u));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project?.id, charId, c?.refIds.join(',')]);

  if (!project || !c) return null;

  async function onPickImage(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !project) return;
    setErr('');
    try {
      const ref = await saveImage(project.id, file);
      await addReference(charId, ref);
    } catch (e2) {
      setErr(String(e2));
    }
    e.target.value = '';
  }

  async function generate() {
    if (!c) return;
    setBusy(true);
    setErr('');
    try {
      const messages = build2x2Messages({ name: c.name, identityAnchors: c.identityAnchors });
      const text = await chatCompletion({
        baseUrl: s.baseUrl,
        apiKey: s.apiKey,
        model: s.model,
        messages,
      });
      await addOutput(charId, {
        id: crypto.randomUUID(),
        model: s.model,
        dialect: 'en',
        text,
        createdAt: new Date().toISOString(),
      });
    } catch (e2) {
      setErr(String(e2));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <input
        className="w-full border p-2 font-medium"
        value={c.name}
        onChange={(e) => void updateCharacter(charId, { name: e.target.value })}
      />
      <textarea
        className="w-full border p-2"
        rows={3}
        placeholder="身份锚点(发色/发型/眼型/气质…)"
        value={c.identityAnchors}
        onChange={(e) => void updateCharacter(charId, { identityAnchors: e.target.value })}
      />

      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">参考图</span>
          <label className="cursor-pointer rounded border px-2 py-1 text-xs hover:bg-gray-50">
            ＋ 挂图
            <input type="file" accept="image/*" className="hidden" onChange={onPickImage} />
          </label>
        </div>
        <div className="flex flex-wrap gap-2">
          {c.refIds.map((rid) =>
            urls[rid] ? (
              <img
                key={rid}
                src={urls[rid]}
                alt="ref"
                className="h-20 w-20 rounded border object-cover"
              />
            ) : (
              <div
                key={rid}
                className="flex h-20 w-20 items-center justify-center rounded border text-xs text-gray-400"
              >
                …
              </div>
            ),
          )}
        </div>
      </div>

      <button
        className="rounded bg-black px-4 py-2 text-sm text-white disabled:opacity-40"
        disabled={busy || !s.baseUrl || !s.apiKey || !s.model}
        onClick={generate}
      >
        {busy ? '生成中…' : '生成 2×2 提示词'}
      </button>

      {err && (
        <pre className="whitespace-pre-wrap rounded border border-red-400 bg-red-50 p-3 text-xs text-red-700">
          {err}
        </pre>
      )}

      <div className="space-y-2">
        {c.outputs
          .slice()
          .reverse()
          .map((o) => (
            <pre key={o.id} className="whitespace-pre-wrap rounded border bg-gray-50 p-3 text-xs">
              {o.text}
            </pre>
          ))}
      </div>
    </div>
  );
}
