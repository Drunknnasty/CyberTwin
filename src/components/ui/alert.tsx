import * as React from "react";
import { AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { cn } from "@/lib/utils";

export function Alert({
  variant = "info",
  children,
  className,
}: {
  variant?: "info" | "error" | "success";
  children: React.ReactNode;
  className?: string;
}) {
  const styles = {
    info: "border-wire bg-steel/40 text-muted-foreground",
    error: "border-signal-critical/30 bg-signal-critical/10 text-signal-critical",
    success: "border-signal-low/30 bg-signal-low/10 text-signal-low",
  }[variant];
  const Icon = variant === "error" ? AlertTriangle : variant === "success" ? CheckCircle2 : Info;

  return (
    <div className={cn("flex items-start gap-2 rounded-md border px-3 py-2 text-sm", styles, className)}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div>{children}</div>
    </div>
  );
}
