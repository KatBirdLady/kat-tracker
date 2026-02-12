import { Badge } from "@/components/ui/badge";

const statusConfig: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  not_started: { label: "Not Started", variant: "outline" },
  in_progress: { label: "In Progress", variant: "default" },
  on_hold: { label: "On Hold", variant: "secondary" },
  completed: { label: "Completed", variant: "default" },
  cancelled: { label: "Cancelled", variant: "destructive" },
};

const priorityConfig: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  low: { label: "Low", variant: "outline" },
  medium: { label: "Medium", variant: "secondary" },
  high: { label: "High", variant: "default" },
  critical: { label: "Critical", variant: "destructive" },
};

const ragConfig: Record<string, { label: string; className: string }> = {
  green: { label: "Green", className: "bg-green-600 text-white dark:bg-green-700" },
  amber: { label: "Amber", className: "bg-amber-500 text-white dark:bg-amber-600" },
  red: { label: "Red", className: "bg-red-600 text-white dark:bg-red-700" },
};

export function StatusBadge({ status }: { status: string }) {
  const config = statusConfig[status] || { label: status, variant: "outline" as const };
  return (
    <Badge variant={config.variant} data-testid={`badge-status-${status}`}>
      {config.label}
    </Badge>
  );
}

export function PriorityBadge({ priority }: { priority: string }) {
  const config = priorityConfig[priority] || { label: priority, variant: "outline" as const };
  return (
    <Badge variant={config.variant} data-testid={`badge-priority-${priority}`}>
      {config.label}
    </Badge>
  );
}

export function RagBadge({ status }: { status: string }) {
  const config = ragConfig[status] || { label: status, className: "" };
  return (
    <Badge className={config.className} data-testid={`badge-rag-${status}`}>
      RAG: {config.label}
    </Badge>
  );
}
