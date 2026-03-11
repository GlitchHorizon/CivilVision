'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/context/UserContext';

export default function Upload() {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const { getToken } = useUser();

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const token = await getToken();
      const res = await fetch('http://localhost:3000/api/models/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      if (res.ok) {
        const data = await res.json();
        router.push(`/viewer/${data.id}`);
      } else {
        const data = await res.json();
        setError(data.error || data.errors?.join(', ') || 'Upload failed');
      }
    } catch (err) {
      setError('Network error');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">Upload 3D Model</h1>

      {error && <div className="bg-red-500/10 text-red-500 p-4 rounded-lg mb-6">{error}</div>}

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8">
        <form onSubmit={handleUpload} className="space-y-6">
          <div className="border-2 border-dashed border-zinc-700 rounded-xl p-12 text-center hover:border-blue-500/50 transition-colors relative">
            <input 
              type="file" 
              accept=".obj,.stl,.glb,.gltf"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              required
            />
            <div className="text-zinc-400">
              <svg className="mx-auto h-12 w-12 text-zinc-500 mb-4" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {file ? (
                <span className="text-emerald-400 font-medium">{file.name}</span>
              ) : (
                <>
                  <p className="text-lg mb-1"><span className="text-blue-400 font-medium">Click to upload</span> or drag and drop</p>
                  <p className="text-sm">STL, OBJ, GLB up to 50MB</p>
                </>
              )}
            </div>
          </div>

          <button 
            type="submit" 
            disabled={!file || uploading}
            className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-blue-500/20"
          >
            {uploading ? 'Uploading and Processing...' : 'Upload Model'}
          </button>
        </form>
      </div>
    </div>
  );
}
