import { useState } from 'react';
import { useCurrentProject } from '../store/current-project';
import { useSettings } from '../store/settings';
import CharacterEditor from './CharacterEditor';

export default function CharacterLibrary() {
  const { project, addCharacter, deleteCharacter } = useCurrentProject();
  const s = useSettings();
  const [newName, setNewName] = useState('');
  const [selId, setSelId] = useState<string | null>(null);

  if (!project) return <div className="text-gray-500">载入中…</div>;
  const sel = project.characters.find((c) => c.id === selId) ?? null;

  return (
    <div className="space-y-4">
      <section className="space-y-2 rounded border p-4">
        <div className="font-medium">Provider 设置</div>
        <input
          className="w-full border p-2"
          placeholder="baseUrl"
          value={s.baseUrl}
          onChange={(e) => s.set({ baseUrl: e.target.value })}
        />
        <input
          className="w-full border p-2"
          placeholder="API key"
          type="password"
          value={s.apiKey}
          onChange={(e) => s.set({ apiKey: e.target.value })}
        />
        <input
          className="w-full border p-2"
          placeholder="model（如 deepseek/deepseek-chat）"
          value={s.model}
          onChange={(e) => s.set({ model: e.target.value })}
        />
      </section>

      <div className="grid grid-cols-[200px_1fr] gap-4">
        {/* 左侧：角色列表 */}
        <div className="space-y-2">
          <div className="flex gap-1">
            <input
              className="flex-1 border p-1 text-xs"
              placeholder="新角色名"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
            <button
              className="rounded bg-black px-2 text-xs text-white disabled:opacity-40"
              disabled={!newName.trim()}
              onClick={async () => {
                await addCharacter(newName.trim());
                setNewName('');
              }}
            >
              ＋
            </button>
          </div>
          <ul className="divide-y rounded border">
            {project.characters.map((c) => (
              <li
                key={c.id}
                className={`flex items-center justify-between p-2 ${selId === c.id ? 'bg-gray-100' : ''}`}
              >
                <button
                  className="flex-1 text-left text-sm hover:underline"
                  onClick={() => setSelId(c.id)}
                >
                  {c.name}
                </button>
                <button
                  className="text-xs text-red-600"
                  onClick={async () => {
                    if (confirm(`删除角色「${c.name}」?`)) {
                      await deleteCharacter(c.id);
                      if (selId === c.id) setSelId(null);
                    }
                  }}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
          {project.characters.length === 0 && (
            <div className="text-xs text-gray-500">还没有角色</div>
          )}
        </div>

        {/* 右侧：CharacterEditor */}
        <div>
          {sel ? (
            <CharacterEditor key={sel.id} charId={sel.id} />
          ) : (
            <div className="text-gray-500">选一个角色，或新建一个。</div>
          )}
        </div>
      </div>
    </div>
  );
}
