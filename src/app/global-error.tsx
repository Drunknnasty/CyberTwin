"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // In production this is also captured by Sentry via sentry.client.config.ts.
    console.error("[unhandled]", error);
  }, [error]);

  return (
    <html lang="en" className="dark">
      <body className="flex min-h-screen items-center justify-center bg-void text-foreground">
        <div className="max-w-sm text-center">
          <AlertTriangle className="mx-auto h-8 w-8 text-signal-critical" />
          <h1 className="mt-4 font-display text-lg font-semibold">Something went wrong</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            An unexpected error occurred. You can try again, or head back to the dashboard.
          </p>
          <Button className="mt-5" onClick={() => reset()}>
            Try again
          </Button>
        </div>
      </body>
    </html>
  );
}
