import { useEffect, useState } from 'react';
import { useProjects } from '../store/projects';

export default function ProjectList() {
  const { list, loading, error, refresh, create, rename, remove, open } = useProjects();
  const [newName, setNewName] = useState('');

  useEffect(() => { void refresh(); }, [refresh]);

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <input className="flex-1 border p-2" placeholder="新项目名"
          value={newName} onChange={(e) => setNewName(e.target.value)} />
        <button className="rounded bg-black px-4 py-2 text-white disabled:opacity-40"
          disabled={!newName.trim()}
          onClick={async () => { await create(newName.trim(), 'short-drama'); setNewName(''); }}>
          新建项目
        </button>
      </div>

      {error && <pre className="rounded border border-red-400 bg-red-50 p-3 text-red-700">{error}</pre>}
      {loading && <div className="text-gray-500">加载中…</div>}
      {!loading && list.length === 0 && <div className="text-gray-500">还没有项目,新建一个开始。</div>}

      <ul className="divide-y rounded border">
        {list.map((p) => (
          <li key={p.id} className="flex items-center gap-3 p-3">
            <button className="flex-1 text-left hover:underline" onClick={() => open(p.id)}>
              <div className="font-medium">{p.pinned ? '📌 ' : ''}{p.name}</div>
              <div className="text-xs text-gray-500">{new Date(p.updatedAt).toLocaleString()}</div>
            </button>
            <button className="text-xs text-gray-600 hover:text-black"
              onClick={async () => {
                const n = prompt('重命名为', p.name);
                if (n && n.trim()) await rename(p.id, n.trim());
              }}>重命名</button>
            <button className="text-xs text-red-600 hover:text-red-800"
              onClick={async () => { if (confirm(`删除「${p.name}」?不可恢复。`)) await remove(p.id); }}>
              删除
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
