"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AlertTriangle } from "lucide-react";

export default function AppError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[app-error]", error);
  }, [error]);

  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-3 p-10 text-center">
        <AlertTriangle className="h-6 w-6 text-signal-critical" />
        <p className="text-sm text-muted-foreground">
          Something went wrong loading this page. This has been logged.
        </p>
        <Button size="sm" onClick={() => reset()}>
          Try again
        </Button>
      </CardContent>
    </Card>
  );
}
