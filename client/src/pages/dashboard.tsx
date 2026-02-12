import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge, PriorityBadge, RagBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import {
  FolderKanban,
  Clock,
  DollarSign,
  Sparkles,
  AlertTriangle,
  TrendingUp,
  ArrowRight,
  Wallet,
  OctagonAlert,
  Gavel,
  Calendar,
} from "lucide-react";
import type { Project, Blocker, Decision } from "@shared/schema";

type TimePeriod = "all" | "ytd" | "quarter" | "month";

const timePeriodLabels: Record<TimePeriod, string> = {
  all: "All Time",
  ytd: "Year to Date",
  quarter: "This Quarter",
  month: "This Month",
};

function getTimePeriodStart(period: TimePeriod): Date | null {
  if (period === "all") return null;
  const now = new Date();
  if (period === "ytd") {
    return new Date(now.getFullYear(), 0, 1);
  }
  if (period === "quarter") {
    const quarterMonth = Math.floor(now.getMonth() / 3) * 3;
    return new Date(now.getFullYear(), quarterMonth, 1);
  }
  if (period === "month") {
    return new Date(now.getFullYear(), now.getMonth(), 1);
  }
  return null;
}

function MetricCard({
  title,
  value,
  subtitle,
  icon: Icon,
  testId,
}: {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: typeof FolderKanban;
  testId: string;
}) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              {title}
            </p>
            <p className="text-2xl font-bold mt-1" data-testid={testId}>
              {value}
            </p>
            {subtitle && (
              <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
            )}
          </div>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary/10">
            <Icon className="h-4 w-4 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="p-5">
              <Skeleton className="h-4 w-24 mb-2" />
              <Skeleton className="h-8 w-16" />
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader><Skeleton className="h-5 w-40" /></CardHeader>
          <CardContent className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><Skeleton className="h-5 w-40" /></CardHeader>
          <CardContent className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [timePeriod, setTimePeriod] = useState<TimePeriod>("all");

  const { data: projects, isLoading } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });

  const { data: allBlockers = [] } = useQuery<Blocker[]>({
    queryKey: ["/api/blockers"],
  });

  const { data: allDecisions = [] } = useQuery<Decision[]>({
    queryKey: ["/api/decisions"],
  });

  if (isLoading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Overview of all project metrics
          </p>
        </div>
        <DashboardSkeleton />
      </div>
    );
  }

  const periodStart = getTimePeriodStart(timePeriod);

  const allProjects = (projects || []).filter((p) => {
    if (!periodStart) return true;
    const created = new Date(p.createdAt);
    return created >= periodStart;
  });

  const totalProjects = allProjects.length;
  const activeProjects = allProjects.filter((p) => p.status === "in_progress").length;
  const totalHoursSaved = allProjects.reduce((sum, p) => sum + (p.hoursSaved || 0), 0);
  const totalDollarsSaved = allProjects.reduce((sum, p) => sum + (p.dollarsSaved || 0), 0);
  const totalBudget = allProjects.reduce((sum, p) => sum + (p.budgetAllocated || 0), 0);
  const totalSpend = allProjects.reduce((sum, p) => sum + (p.actualSpend || 0), 0);
  const totalAiHoursSaved = allProjects.reduce((sum, p) => sum + (p.aiHoursSaved || 0), 0);
  const aiProjects = allProjects.filter((p) => p.isAiInitiative).length;
  const escalations = allProjects.filter((p) => p.escalationNeeded && p.status !== "completed" && p.status !== "cancelled");
  const needingDecision = allProjects.filter((p) => p.decisionNeeded && p.status !== "completed" && p.status !== "cancelled");
  const redProjects = allProjects.filter((p) => p.ragStatus === "red" && p.status !== "completed" && p.status !== "cancelled");

  const filteredProjectIds = new Set(allProjects.map(p => p.id));
  const activeBlockers = allBlockers.filter((b) => (b.status === "active" || b.status === "escalated") && filteredProjectIds.has(b.projectId));
  const pendingDecisions = allDecisions.filter((d) => (d.status === "pending" || d.status === "in_review") && filteredProjectIds.has(d.projectId));

  const avgCompletion = totalProjects > 0
    ? Math.round(allProjects.reduce((sum, p) => sum + (p.percentComplete || 0), 0) / totalProjects)
    : 0;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-start justify-between gap-4 mb-6 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-dashboard-title">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Overview of all project metrics and key indicators
          </p>
        </div>
        <div className="flex items-center gap-1 flex-wrap" data-testid="filter-time-period">
          <Calendar className="h-4 w-4 text-muted-foreground mr-1" />
          {(Object.keys(timePeriodLabels) as TimePeriod[]).map((period) => (
            <Button
              key={period}
              variant={timePeriod === period ? "default" : "ghost"}
              size="sm"
              onClick={() => setTimePeriod(period)}
              data-testid={`button-period-${period}`}
            >
              {timePeriodLabels[period]}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <MetricCard
          title="Total Projects"
          value={totalProjects}
          subtitle={`${activeProjects} active`}
          icon={FolderKanban}
          testId="text-total-projects"
        />
        <MetricCard
          title="Hours Saved"
          value={totalHoursSaved.toLocaleString()}
          subtitle="Across all projects"
          icon={Clock}
          testId="text-total-hours"
        />
        <MetricCard
          title="Dollars Saved"
          value={`$${totalDollarsSaved.toLocaleString()}`}
          subtitle="Total cost savings"
          icon={DollarSign}
          testId="text-total-dollars"
        />
        <MetricCard
          title="AI Initiatives"
          value={aiProjects}
          subtitle={`${totalAiHoursSaved.toLocaleString()} AI hours saved`}
          icon={Sparkles}
          testId="text-ai-count"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
              Avg. Completion
            </p>
            <div className="flex items-center gap-3">
              <Progress value={avgCompletion} className="flex-1" />
              <span className="text-sm font-semibold text-muted-foreground">{avgCompletion}%</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2">
              <OctagonAlert className="h-4 w-4 text-destructive" />
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Active Blockers
              </p>
            </div>
            <p className="text-2xl font-bold mt-1" data-testid="text-active-blockers">
              {activeBlockers.length}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {allBlockers.filter(b => filteredProjectIds.has(b.projectId)).length} total across projects
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2">
              <Gavel className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Pending Decisions
              </p>
            </div>
            <p className="text-2xl font-bold mt-1" data-testid="text-pending-decisions">
              {pendingDecisions.length}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {allDecisions.filter(d => filteredProjectIds.has(d.projectId)).length} total decision gates
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-destructive" />
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Escalations
              </p>
            </div>
            <p className="text-2xl font-bold mt-1" data-testid="text-escalations">
              {escalations.length}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2">
              <Wallet className="h-4 w-4 text-primary" />
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Budget / Spend
              </p>
            </div>
            <p className="text-lg font-bold mt-1" data-testid="text-budget-spend">
              ${totalSpend.toLocaleString()} / ${totalBudget.toLocaleString()}
            </p>
            {totalBudget > 0 && (
              <div className="mt-2">
                <Progress value={Math.min(100, Math.round((totalSpend / totalBudget) * 100))} className="h-1.5" />
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  {Math.round((totalSpend / totalBudget) * 100)}% utilized
                </p>
              </div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                RAG Red Items
              </p>
            </div>
            <p className="text-2xl font-bold mt-1" data-testid="text-red-items">
              {redProjects.length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-primary" />
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Total ROI
              </p>
            </div>
            <p className="text-2xl font-bold mt-1" data-testid="text-total-roi">
              ${(totalDollarsSaved - totalSpend).toLocaleString()}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
            <CardTitle className="text-sm font-semibold">Decisions & Escalations</CardTitle>
            <Link href="/projects" className="text-xs text-primary hover:underline flex items-center gap-1" data-testid="link-view-all-decisions">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {needingDecision.length === 0 && escalations.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">
                No pending decisions or escalations
              </p>
            ) : (
              [...escalations, ...needingDecision.filter((d) => !escalations.find((e) => e.id === d.id))]
                .slice(0, 5)
                .map((project) => (
                  <Link key={project.id} href={`/projects/${project.id}`}>
                    <div className="flex items-start justify-between gap-3 p-3 rounded-md hover-elevate cursor-pointer" data-testid={`card-decision-${project.id}`}>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-sm font-medium truncate">{project.name}</p>
                          {project.escalationNeeded && (
                            <Badge variant="destructive" className="text-[10px]">Escalation</Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                          {project.decisionNeeded || "Escalation needed"}
                        </p>
                      </div>
                      <PriorityBadge priority={project.priority} />
                    </div>
                  </Link>
                ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
            <CardTitle className="text-sm font-semibold">Recent Projects</CardTitle>
            <Link href="/projects" className="text-xs text-primary hover:underline flex items-center gap-1" data-testid="link-view-all-projects">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {allProjects.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">
                No projects yet. Create your first project to get started.
              </p>
            ) : (
              allProjects.slice(0, 5).map((project) => (
                <Link key={project.id} href={`/projects/${project.id}`}>
                  <div className="flex items-center justify-between gap-3 p-3 rounded-md hover-elevate cursor-pointer" data-testid={`card-recent-${project.id}`}>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-medium truncate">{project.name}</p>
                        {project.isAiInitiative && (
                          <Badge variant="secondary" className="text-[10px]">
                            <Sparkles className="h-2.5 w-2.5 mr-1" />
                            AI
                          </Badge>
                        )}
                        {project.ragStatus && <RagBadge status={project.ragStatus} />}
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <Progress value={project.percentComplete} className="flex-1 h-1.5" />
                        <span className="text-[10px] text-muted-foreground shrink-0">
                          {project.percentComplete}%
                        </span>
                      </div>
                    </div>
                    <StatusBadge status={project.status} />
                  </div>
                </Link>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
