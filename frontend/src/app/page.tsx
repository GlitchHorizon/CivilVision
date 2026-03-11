export default function Home() {
  return (
    <main className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center p-24 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/20 via-zinc-950 to-zinc-950">
      <div className="z-10 max-w-5xl w-full items-center justify-center font-mono text-sm flex flex-col gap-8 text-center">
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400 drop-shadow-sm animate-pulse-slow">
          Next-Gen 3D Model Review
        </h1>
        <p className="text-xl text-zinc-400 max-w-2xl leading-relaxed">
          Upload, convert, and interactively view your civil engineering 3D models directly in your browser. From STL to GLB with zero configuration.
        </p>
        
        <div className="flex gap-4 mt-8">
          <a href="/register" className="group relative px-8 py-4 font-bold text-white rounded-full bg-blue-600 hover:bg-blue-500 transition-all overflow-hidden shadow-[0_0_40px_-10px_rgba(37,99,235,0.8)]">
            <span className="relative z-10 flex items-center gap-2">
              Start Building Now
              <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6"></path></svg>
            </span>
          </a>
        </div>
      </div>
      
      {/* Decorative background blurs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[128px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-[128px] pointer-events-none" />
    </main>
  );
}
