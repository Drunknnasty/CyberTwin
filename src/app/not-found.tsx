import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="font-mono text-sm text-neon">404</p>
      <h1 className="font-display text-2xl font-semibold">This page isn&rsquo;t on the map</h1>
      <p className="max-w-sm text-sm text-muted-foreground">
        The asset, scenario, or page you&rsquo;re looking for doesn&rsquo;t exist or you don&rsquo;t have access to it.
      </p>
      <Button asChild>
        <Link href="/dashboard">Back to dashboard</Link>
      </Button>
    </div>
  );
}
