import { useEffect } from 'react';
import { useProjects } from './store/projects';
import { useCurrentProject } from './store/current-project';
import ProjectList from './components/ProjectList';
import CharacterLibrary from './components/CharacterLibrary';

export default function App() {
  const { currentId, list, back } = useProjects();
  const { load, clear } = useCurrentProject();
  const current = list.find((p) => p.id === currentId);

  useEffect(() => {
    if (currentId) void load(currentId);
    else clear();
  }, [currentId, load, clear]);

  return (
    <div className="mx-auto max-w-3xl p-6 space-y-6 text-sm">
      <header className="flex items-center gap-3">
        <h1 className="text-lg font-semibold">PromptBoard</h1>
        {currentId && (
          <>
            <span className="text-gray-400">/</span>
            <span className="font-medium">{current?.name ?? '项目'}</span>
            <button className="ml-auto rounded border px-3 py-1 text-xs hover:bg-gray-50"
              onClick={back}>← 项目列表</button>
          </>
        )}
      </header>

      {currentId ? <CharacterLibrary /> : <ProjectList />}
    </div>
  );
}
