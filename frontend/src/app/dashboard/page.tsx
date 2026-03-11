'use client';

import { useEffect, useState } from 'react';
import { useUser } from '@/context/UserContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

type Model3D = {
  id: number;
  file_name: string;
  file_type: string;
  file_url: string;
  created_at: string;
};

export default function Dashboard() {
  const { user, loading: authLoading, getToken } = useUser();
  const router = useRouter();
  const [models, setModels] = useState<Model3D[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push('/login');
      return;
    }

    const fetchModels = async () => {
      try {
        const token = await getToken();
        const res = await fetch('http://localhost:3000/api/models', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (res.ok) {
          const data = await res.json();
          setModels(data);
        } else {
          setError('Failed to fetch models');
        }
      } catch (err) {
        setError('Network error');
      } finally {
        setLoading(false);
      }
    };

    fetchModels();
  }, [user, authLoading, router, getToken]);

  if (authLoading || loading) return <div className="p-10 text-center text-zinc-500">Loading dashboard...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Your Models</h1>
        <Link href="/upload" className="bg-emerald-600 hover:bg-emerald-500 px-6 py-2 rounded-lg font-medium shadow-lg shadow-emerald-500/20 transition-all">
          + New Upload
        </Link>
      </div>

      {error && <div className="text-red-500 mb-4">{error}</div>}

      {models.length === 0 ? (
        <div className="text-center py-24 bg-zinc-900/30 rounded-2xl border border-zinc-800/50 border-dashed">
          <p className="text-zinc-400 mb-4">You havent uploaded any models yet.</p>
          <Link href="/upload" className="text-blue-400 hover:text-blue-300 font-medium">Start your first upload →</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {models.map(model => (
            <Link href={`/viewer/${model.id}`} key={model.id} className="group block">
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 hover:border-blue-500/50 transition-colors shadow-2xl h-full flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between mb-4">
                    <div className="p-3 bg-blue-500/10 rounded-lg text-blue-400 group-hover:scale-110 transition-transform">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2-1m2 1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5"></path></svg>
                    </div>
                    <span className="text-xs font-medium text-zinc-500 bg-zinc-800 px-2 py-1 rounded-sm">
                      {model.file_name.split('.').pop()?.toUpperCase()}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-zinc-100 truncate group-hover:text-blue-400 transition-colors">{model.file_name}</h3>
                  <p className="text-sm text-zinc-500 mt-2">
                    {new Date(model.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
