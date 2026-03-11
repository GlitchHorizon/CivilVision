'use client';

import { useEffect, useState, use, useRef } from 'react';
import { useUser } from '@/context/UserContext';
import { useRouter } from 'next/navigation';
import ModelViewer, { ModelViewerHandle } from '@/components/ModelViewer';
import Link from 'next/link';

type Model3D = {
  id: number;
  file_name: string;
  file_type: string;
  file_url: string;
  created_at: string;
};

export default function ViewerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { user, getToken } = useUser();
  const router = useRouter();
  const [model, setModel] = useState<Model3D | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const viewerRef = useRef<ModelViewerHandle>(null);

  useEffect(() => {
    if (user === null && !localStorage.getItem('civilvision_user')) {
      router.push('/login');
      return;
    }

    const fetchModel = async () => {
      try {
        const token = await getToken();
        if (!token) {
          throw new Error('No authorization token available');
        }

        const res = await fetch(`http://localhost:3000/api/models/${id}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (!res.ok) {
          throw new Error('Model not found');
        }

        const data = await res.json();
        setModel(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchModel();
  }, [user, router, id, getToken]);

  if (loading) return <div className="min-h-screen flex items-center justify-center animate-pulse">Loading viewer...</div>;
  if (error) return <div className="min-h-screen flex items-center justify-center text-red-500">{error}</div>;
  if (!model) return <div className="min-h-screen flex items-center justify-center">Model not found</div>;

  // Real world: URL might be an OBJ/STL which needs conversion before Three.js can load it via useGLTF
  // In our Phase-1 with missing Blender, we assume user uploaded a GLTF/GLB directly for the demo to work
  // Or we just proxy the URL. `model.file_url` points to Rails Active Storage.
  const host = 'http://localhost:3000';
  const url = model.file_url.startsWith('http') ? model.file_url : `${host}${model.file_url}`;

  const handleExport = () => {
    if (viewerRef.current) {
      viewerRef.current.exportScene();
    }
  };

  return (
    <div className="h-[calc(100vh-4rem)] bg-zinc-950 flex flex-col">
      <div className="flex-shrink-0 bg-zinc-900 border-b border-zinc-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="text-zinc-400 hover:text-white transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
          </Link>
          <h1 className="text-xl font-bold text-white">{model.file_name}</h1>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-xs font-mono bg-zinc-800 text-zinc-400 px-2 py-1 rounded">
            {model.file_type}
          </span>
          <button 
            onClick={handleExport}
            className="bg-blue-600 hover:bg-blue-500 text-sm px-4 py-2 rounded-lg font-medium transition-colors shadow-lg shadow-blue-500/20"
          >
            Export Model
          </button>
          <button className="bg-zinc-800 hover:bg-zinc-700 text-sm px-4 py-2 rounded-lg font-medium transition-colors">
            Share
          </button>
        </div>
      </div>
      
      <div className="flex-1 p-6 relative">
        <ModelViewer ref={viewerRef} url={url} />
      </div>
    </div>
  );
}
