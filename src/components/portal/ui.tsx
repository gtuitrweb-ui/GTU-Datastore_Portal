import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { STATUS_LABEL, type PubStatus } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold text-primary">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function StatCard({ label, value, tone = "default", hint }: { label: string; value: number | string; tone?: "default" | "success" | "warning" | "danger" | "primary"; hint?: string }) {
  const bar = { default: "bg-border", success: "bg-success", warning: "bg-warning", danger: "bg-destructive", primary: "bg-primary" }[tone];
  return (
    <div className="relative overflow-hidden rounded-lg border bg-card p-4">
      <span className={cn("absolute inset-y-0 left-0 w-1", bar)} />
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-2 font-serif text-3xl font-semibold text-foreground">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

const STATUS_STYLE: Record<PubStatus, string> = {
  draft: "bg-muted text-muted-foreground",
  submitted: "bg-primary/10 text-primary",
  under_principal_review: "bg-primary/10 text-primary",
  correction_required: "bg-warning/20 text-foreground",
  recommended_to_iqac: "bg-chart-5/20 text-foreground",
  under_iqac_verification: "bg-chart-5/20 text-foreground",
  approved: "bg-success/15 text-success",
  rejected: "bg-destructive/10 text-destructive",
};
export function StatusBadge({ status }: { status: PubStatus }) {
  return <Badge variant="outline" className={cn("border-transparent font-medium", STATUS_STYLE[status])}>{STATUS_LABEL[status]}</Badge>;
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">{children}</div>;
}

export function Loading() {
  return <div className="p-10 text-center text-sm text-muted-foreground">Loading…</div>;
}
