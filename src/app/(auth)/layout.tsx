import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <Link href="/" className="mb-8 flex items-center justify-center gap-2 font-display text-lg font-semibold">
          <span className="inline-block h-2 w-2 rounded-full bg-neon shadow-neon" />
          CyberTwin
        </Link>
        {children}
      </div>
    </div>
  );
}
