import Link from 'next/link';
import { Logo } from '@/components/brand/logo';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#FAFAF7] flex flex-col">
      <header className="px-6 py-5">
        <Logo />
      </header>
      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md">{children}</div>
      </main>
      <footer className="px-6 py-4 text-center text-xs text-[#6B7280]">
        <Link href="/" className="hover:text-[#0F766E]">
          ← Back to ZamboWorks
        </Link>
      </footer>
    </div>
  );
}
