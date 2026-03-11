'use client';

import './globals.css';
import { Inter } from 'next/font/google';
import { UserProvider } from '@/context/UserContext';
import Link from 'next/link';
import { useUser } from '@/context/UserContext';

const inter = Inter({ subsets: ['latin'] });

function Navigation() {
  const { user, logout } = useUser();
  return (
    <nav className="fixed w-full z-50 bg-black/50 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex-shrink-0">
            <Link href="/" className="text-white font-bold text-xl tracking-tighter">
              CIVIL<span className="text-blue-500">VISION</span>
            </Link>
          </div>
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-8">
              {user ? (
                <>
                  <Link href="/dashboard" className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors">Dashboard</Link>
                  <Link href="/upload" className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors">Upload</Link>
                  <button onClick={logout} className="text-red-400 hover:text-red-300 px-3 py-2 rounded-md text-sm font-medium transition-colors">Logout</button>
                </>
              ) : (
                <>
                  <Link href="/login" className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors">Login</Link>
                  <Link href="/register" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-all shadow-lg shadow-blue-500/30">Get Started</Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-zinc-950 text-zinc-50 antialiased min-h-screen selection:bg-blue-500/30`}>
        <UserProvider>
          <Navigation />
          <div className="pt-16">
            {children}
          </div>
        </UserProvider>
      </body>
    </html>
  );
}
