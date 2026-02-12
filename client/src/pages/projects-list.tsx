import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { StatusBadge, PriorityBadge, RagBadge } from "@/components/status-badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Plus,
  Search,
  Sparkles,
  Clock,
  DollarSign,
  AlertTriangle,
  ArrowUpDown,
  Download,
} from "lucide-react";
import { useState, useMemo, useCallback } from "react";
import * as XLSX from "xlsx";
import type { Project, Feedback, Decision, LeadershipSupport, Blocker } from "@shared/schema";

function ListSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 5 }).map((_, i) => (
        <Skeleton key={i} className="h-16 w-full" />
      ))}
    </div>
  );
}

export default function ProjectsList({ aiOnly = false }: { aiOnly?: boolean }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [ragFilter, setRagFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const { data: projects, isLoading } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });

  const { data: allFeedback = [] } = useQuery<Feedback[]>({
    queryKey: ["/api/feedback"],
  });

  const { data: allDecisions = [] } = useQuery<Decision[]>({
    queryKey: ["/api/decisions"],
  });

  const { data: allLeadershipSupport = [] } = useQuery<LeadershipSupport[]>({
    queryKey: ["/api/leadership-support"],
  });

  const { data: allBlockers = [] } = useQuery<Blocker[]>({
    queryKey: ["/api/blockers"],
  });

  const filtered = useMemo(() => {
    let list = projects || [];

    if (aiOnly) {
      list = list.filter((p) => p.isAiInitiative);
    }

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.owner && p.owner.toLowerCase().includes(q)) ||
          (p.description && p.description.toLowerCase().includes(q)) ||
          (p.businessUnit && p.businessUnit.toLowerCase().includes(q)) ||
          (p.executiveSponsor && p.executiveSponsor.toLowerCase().includes(q))
      );
    }

    if (statusFilter !== "all") {
      list = list.filter((p) => p.status === statusFilter);
    }

    if (priorityFilter !== "all") {
      list = list.filter((p) => p.priority === priorityFilter);
    }

    if (ragFilter !== "all") {
      list = list.filter((p) => p.ragStatus === ragFilter);
    }

    list = [...list].sort((a, b) => {
      let comparison = 0;
      switch (sortBy) {
        case "name":
          comparison = a.name.localeCompare(b.name);
          break;
        case "status":
          comparison = a.status.localeCompare(b.status);
          break;
        case "priority": {
          const order = { critical: 0, high: 1, medium: 2, low: 3 };
          comparison = (order[a.priority as keyof typeof order] ?? 4) - (order[b.priority as keyof typeof order] ?? 4);
          break;
        }
        case "completion":
          comparison = (a.percentComplete || 0) - (b.percentComplete || 0);
          break;
        default:
          comparison = 0;
      }
      return sortDir === "asc" ? comparison : -comparison;
    });

    return list;
  }, [projects, search, statusFilter, priorityFilter, ragFilter, sortBy, sortDir, aiOnly]);

  const handleSort = (column: string) => {
    if (sortBy === column) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(column);
      setSortDir("asc");
    }
  };

  const addTableAndAutoSize = (ws: XLSX.WorkSheet, data: Record<string, unknown>[]) => {
    if (!data.length) return;
    const keys = Object.keys(data[0]);
    const lastCol = XLSX.utils.encode_col(keys.length - 1);
    const lastRow = data.length;
    ws["!ref"] = `A1:${lastCol}${lastRow + 1}`;
    ws["!autofilter"] = { ref: `A1:${lastCol}${lastRow + 1}` };
    ws["!cols"] = keys.map((key) => {
      const maxLen = Math.max(
        key.length,
        ...data.map((row) => String(row[key] ?? "").length)
      );
      return { wch: Math.min(maxLen + 2, 50) };
    });
  };

  const fmt = (val: string | null | undefined) =>
    (val || "").replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

  const exportToExcel = useCallback(() => {
    const wb = XLSX.utils.book_new();

    const projectData = filtered.map((p) => ({
      "ProjectID": p.id,
      "ProjectName": p.name,
      "Description": p.description || "",
      "Status": fmt(p.status),
      "Priority": fmt(p.priority),
      "Category": fmt(p.category),
      "Owner": p.owner || "",
      "BusinessUnit": p.businessUnit || "",
      "ExecutiveSponsor": p.executiveSponsor || "",
      "StrategicPillar": p.strategicPillar || "",
      "WizardRequest": p.wizardRequest || "",
      "RAGStatus": fmt(p.ragStatus),
      "EscalationNeeded": p.escalationNeeded ? "Yes" : "No",
      "PercentComplete": p.percentComplete || 0,
      "StartDate": p.startDate || "",
      "TargetDate": p.targetDate || "",
      "NextMilestone": p.nextMilestone || "",
      "NextMilestoneDate": p.nextMilestoneDate || "",
      "HoursSaved": p.hoursSaved || 0,
      "AIHoursSaved": p.aiHoursSaved || 0,
      "DollarsSaved": p.dollarsSaved || 0,
      "BudgetAllocated": p.budgetAllocated || 0,
      "ActualSpend": p.actualSpend || 0,
      "ROI": (p.dollarsSaved || 0) - (p.actualSpend || 0),
      "BudgetVariance": (p.budgetAllocated || 0) - (p.actualSpend || 0),
      "BudgetUtilization": p.budgetAllocated ? Math.round(((p.actualSpend || 0) / p.budgetAllocated) * 100) : 0,
      "FTEImpact": p.fteImpact || "",
      "AIInitiative": p.isAiInitiative ? "Yes" : "No",
      "AIUseCase": p.aiUseCase || "",
      "DecisionNeeded": p.decisionNeeded || "",
      "DecisionType": fmt(p.decisionType),
      "DecisionDeadline": p.decisionDeadline || "",
      "Challenge": p.challenge || "",
      "Recommendation": p.recommendation || "",
      "Risks": p.risks || "",
      "Dependencies": p.dependencies || "",
      "LessonsLearned": p.lessonsLearned || "",
      "DocumentationLink": p.documentationLink || "",
      "Notes": p.notes || "",
    }));
    const wsProjects = XLSX.utils.json_to_sheet(projectData);
    addTableAndAutoSize(wsProjects, projectData);
    XLSX.utils.book_append_sheet(wb, wsProjects, "Projects");

    const raciData = filtered.map((p) => ({
      "ProjectID": p.id,
      "ProjectName": p.name,
      "Status": fmt(p.status),
      "Responsible": p.responsible || "",
      "Accountable": p.accountable || "",
      "Consulted": p.consulted || "",
      "Informed": p.informed || "",
      "Owner": p.owner || "",
      "BusinessUnit": p.businessUnit || "",
      "ExecutiveSponsor": p.executiveSponsor || "",
    }));
    const wsRaci = XLSX.utils.json_to_sheet(raciData);
    addTableAndAutoSize(wsRaci, raciData);
    XLSX.utils.book_append_sheet(wb, wsRaci, "RACI Matrix");

    const finData = filtered.map((p) => ({
      "ProjectID": p.id,
      "ProjectName": p.name,
      "Status": fmt(p.status),
      "BusinessUnit": p.businessUnit || "",
      "BudgetAllocated": p.budgetAllocated || 0,
      "ActualSpend": p.actualSpend || 0,
      "BudgetVariance": (p.budgetAllocated || 0) - (p.actualSpend || 0),
      "BudgetUtilization%": p.budgetAllocated ? Math.round(((p.actualSpend || 0) / p.budgetAllocated) * 100) : 0,
      "HoursSaved": p.hoursSaved || 0,
      "AIHoursSaved": p.aiHoursSaved || 0,
      "DollarsSaved": p.dollarsSaved || 0,
      "ROI": (p.dollarsSaved || 0) - (p.actualSpend || 0),
      "FTEImpact": p.fteImpact || "",
    }));
    const wsFin = XLSX.utils.json_to_sheet(finData);
    addTableAndAutoSize(wsFin, finData);
    XLSX.utils.book_append_sheet(wb, wsFin, "Financial Tracker");

    const f131Data = filtered
      .filter((p) => p.challenge || p.solution1 || p.recommendation)
      .map((p) => ({
        "ProjectID": p.id,
        "ProjectName": p.name,
        "Status": fmt(p.status),
        "Challenge": p.challenge || "",
        "Solution1": p.solution1 || "",
        "Solution2": p.solution2 || "",
        "Solution3": p.solution3 || "",
        "Recommendation": p.recommendation || "",
      }));
    if (f131Data.length) {
      const ws131 = XLSX.utils.json_to_sheet(f131Data);
      addTableAndAutoSize(ws131, f131Data);
      XLSX.utils.book_append_sheet(wb, ws131, "1-3-1 Framework");
    }

    const riskData = filtered
      .filter((p) => p.risks || p.dependencies || p.escalationNeeded || p.decisionNeeded)
      .map((p) => ({
        "ProjectID": p.id,
        "ProjectName": p.name,
        "Status": fmt(p.status),
        "RAGStatus": fmt(p.ragStatus),
        "EscalationNeeded": p.escalationNeeded ? "Yes" : "No",
        "Risks": p.risks || "",
        "Dependencies": p.dependencies || "",
        "DecisionNeeded": p.decisionNeeded || "",
        "DecisionType": fmt(p.decisionType),
        "DecisionDeadline": p.decisionDeadline || "",
      }));
    if (riskData.length) {
      const wsRisk = XLSX.utils.json_to_sheet(riskData);
      addTableAndAutoSize(wsRisk, riskData);
      XLSX.utils.book_append_sheet(wb, wsRisk, "Risks & Decisions");
    }

    const projectIds = new Set(filtered.map((p) => p.id));
    const projectNameMap = Object.fromEntries(filtered.map((p) => [p.id, p.name]));
    const feedbackData = allFeedback
      .filter((fb) => projectIds.has(fb.projectId))
      .map((fb) => ({
        "ProjectID": fb.projectId,
        "ProjectName": projectNameMap[fb.projectId] || "",
        "FeedbackType": fmt(fb.feedbackType),
        "Sentiment": fmt(fb.sentiment),
        "Source": fb.source || "",
        "Feedback": fb.feedback,
        "DateReceived": fb.dateReceived || "",
        "ActionTaken": fb.actionTaken || "",
      }));
    if (feedbackData.length) {
      const wsFb = XLSX.utils.json_to_sheet(feedbackData);
      addTableAndAutoSize(wsFb, feedbackData);
      XLSX.utils.book_append_sheet(wb, wsFb, "Feedback");
    }

    const decisionData = allDecisions
      .filter((d) => projectIds.has(d.projectId))
      .map((d) => ({
        "ProjectID": d.projectId,
        "ProjectName": projectNameMap[d.projectId] || "",
        "DecisionTitle": d.title,
        "Description": d.description || "",
        "DecisionType": fmt(d.decisionType),
        "Status": fmt(d.status),
        "DecisionMaker": d.decisionMaker || "",
        "Deadline": d.deadline || "",
        "DateDecided": d.dateDecided || "",
        "Outcome": d.outcome || "",
      }));
    if (decisionData.length) {
      const wsDecisions = XLSX.utils.json_to_sheet(decisionData);
      addTableAndAutoSize(wsDecisions, decisionData);
      XLSX.utils.book_append_sheet(wb, wsDecisions, "Decision Gates");
    }

    const supportData = allLeadershipSupport
      .filter((s) => projectIds.has(s.projectId))
      .map((s) => ({
        "ProjectID": s.projectId,
        "ProjectName": projectNameMap[s.projectId] || "",
        "Leader": s.leader,
        "SupportNeeded": s.supportNeeded,
        "Status": fmt(s.status),
        "Urgency": fmt(s.urgency),
        "DateRequested": s.dateRequested || "",
        "DateResolved": s.dateResolved || "",
        "Notes": s.notes || "",
      }));
    if (supportData.length) {
      const wsSupport = XLSX.utils.json_to_sheet(supportData);
      addTableAndAutoSize(wsSupport, supportData);
      XLSX.utils.book_append_sheet(wb, wsSupport, "Leadership Support");
    }

    const blockerData = allBlockers
      .filter((b) => projectIds.has(b.projectId))
      .map((b) => ({
        "ProjectID": b.projectId,
        "ProjectName": projectNameMap[b.projectId] || "",
        "BlockerTitle": b.title,
        "Description": b.description || "",
        "Severity": fmt(b.severity),
        "Status": fmt(b.status),
        "Owner": b.owner || "",
        "DateIdentified": b.dateIdentified || "",
        "DateResolved": b.dateResolved || "",
        "Resolution": b.resolution || "",
        "Impact": b.impact || "",
      }));
    if (blockerData.length) {
      const wsBlockers = XLSX.utils.json_to_sheet(blockerData);
      addTableAndAutoSize(wsBlockers, blockerData);
      XLSX.utils.book_append_sheet(wb, wsBlockers, "Blockers");
    }

    const statusCounts: Record<string, number> = {};
    const priorityCounts: Record<string, number> = {};
    const ragCounts: Record<string, number> = {};
    const buCounts: Record<string, number> = {};
    let totalBudget = 0, totalSpend = 0, totalHours = 0, totalDollars = 0, totalAiHours = 0, aiCount = 0, escalationCount = 0;

    filtered.forEach((p) => {
      const s = fmt(p.status); statusCounts[s] = (statusCounts[s] || 0) + 1;
      const pr = fmt(p.priority); priorityCounts[pr] = (priorityCounts[pr] || 0) + 1;
      if (p.ragStatus) { const r = fmt(p.ragStatus); ragCounts[r] = (ragCounts[r] || 0) + 1; }
      if (p.businessUnit) { buCounts[p.businessUnit] = (buCounts[p.businessUnit] || 0) + 1; }
      totalBudget += p.budgetAllocated || 0;
      totalSpend += p.actualSpend || 0;
      totalHours += p.hoursSaved || 0;
      totalAiHours += p.aiHoursSaved || 0;
      totalDollars += p.dollarsSaved || 0;
      if (p.isAiInitiative) aiCount++;
      if (p.escalationNeeded) escalationCount++;
    });

    const summaryData = [
      { "Metric": "Total Projects", "Value": filtered.length },
      { "Metric": "Total Hours Saved", "Value": totalHours },
      { "Metric": "AI Hours Saved", "Value": totalAiHours },
      { "Metric": "AI Hours % of Total", "Value": totalHours > 0 ? `${Math.round((totalAiHours / totalHours) * 100)}%` : "0%" },
      { "Metric": "Total Dollars Saved", "Value": totalDollars },
      { "Metric": "Total Budget Allocated", "Value": totalBudget },
      { "Metric": "Total Actual Spend", "Value": totalSpend },
      { "Metric": "Total ROI (Savings - Spend)", "Value": totalDollars - totalSpend },
      { "Metric": "Budget Variance", "Value": totalBudget - totalSpend },
      { "Metric": "AI Initiatives", "Value": aiCount },
      { "Metric": "Escalations", "Value": escalationCount },
      { "Metric": "Avg Completion %", "Value": filtered.length ? Math.round(filtered.reduce((s, p) => s + (p.percentComplete || 0), 0) / filtered.length) : 0 },
      { "Metric": "", "Value": "" },
      { "Metric": "--- Status Breakdown ---", "Value": "" },
      ...Object.entries(statusCounts).map(([k, v]) => ({ "Metric": k, "Value": v })),
      { "Metric": "", "Value": "" },
      { "Metric": "--- Priority Breakdown ---", "Value": "" },
      ...Object.entries(priorityCounts).map(([k, v]) => ({ "Metric": k, "Value": v })),
      { "Metric": "", "Value": "" },
      { "Metric": "--- RAG Status Breakdown ---", "Value": "" },
      ...Object.entries(ragCounts).map(([k, v]) => ({ "Metric": k, "Value": v })),
      { "Metric": "", "Value": "" },
      { "Metric": "--- Business Unit Breakdown ---", "Value": "" },
      ...Object.entries(buCounts).map(([k, v]) => ({ "Metric": k, "Value": v })),
    ];
    const wsSummary = XLSX.utils.json_to_sheet(summaryData);
    wsSummary["!cols"] = [{ wch: 35 }, { wch: 20 }];
    XLSX.utils.book_append_sheet(wb, wsSummary, "Summary");

    const dateStr = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(wb, `KAT_Tracker_PowerBI_${dateStr}.xlsx`);
  }, [filtered, aiOnly, allFeedback, allDecisions, allLeadershipSupport, allBlockers]);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">
            {aiOnly ? "AI Initiatives" : "All Projects"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {aiOnly
              ? "Track all AI-powered initiatives and their impact"
              : "Manage and track all project initiatives"}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button
            variant="outline"
            onClick={exportToExcel}
            disabled={!filtered.length}
            data-testid="button-export-excel"
          >
            <Download className="h-4 w-4 mr-2" />
            Export for Power BI
          </Button>
          <Link href="/projects/new">
            <Button data-testid="button-new-project">
              <Plus className="h-4 w-4 mr-2" />
              New Project
            </Button>
          </Link>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            data-testid="input-search"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-[160px]" data-testid="select-status-filter">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="not_started">Not Started</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="on_hold">On Hold</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
        <Select value={priorityFilter} onValueChange={setPriorityFilter}>
          <SelectTrigger className="w-full sm:w-[160px]" data-testid="select-priority-filter">
            <SelectValue placeholder="Priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Priorities</SelectItem>
            <SelectItem value="low">Low</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
          </SelectContent>
        </Select>
        <Select value={ragFilter} onValueChange={setRagFilter}>
          <SelectTrigger className="w-full sm:w-[140px]" data-testid="select-rag-filter">
            <SelectValue placeholder="RAG Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All RAG</SelectItem>
            <SelectItem value="green">Green</SelectItem>
            <SelectItem value="amber">Amber</SelectItem>
            <SelectItem value="red">Red</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <ListSkeleton />
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted mb-4">
              {aiOnly ? (
                <Sparkles className="h-6 w-6 text-muted-foreground" />
              ) : (
                <Search className="h-6 w-6 text-muted-foreground" />
              )}
            </div>
            <h3 className="text-sm font-semibold mb-1" data-testid="text-empty-state">
              {search || statusFilter !== "all" || priorityFilter !== "all" || ragFilter !== "all"
                ? "No projects match your filters"
                : aiOnly
                  ? "No AI initiatives yet"
                  : "No projects yet"}
            </h3>
            <p className="text-xs text-muted-foreground mb-4 text-center max-w-sm">
              {search || statusFilter !== "all" || priorityFilter !== "all" || ragFilter !== "all"
                ? "Try adjusting your search or filter criteria."
                : "Get started by creating your first project to track."}
            </p>
            {!search && statusFilter === "all" && priorityFilter === "all" && ragFilter === "all" && (
              <Link href="/projects/new">
                <Button variant="outline" data-testid="button-create-first">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Project
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="cursor-pointer" onClick={() => handleSort("name")} data-testid="th-name">
                    <div className="flex items-center gap-1">
                      Project
                      <ArrowUpDown className="h-3 w-3" />
                    </div>
                  </TableHead>
                  <TableHead className="cursor-pointer" onClick={() => handleSort("status")} data-testid="th-status">
                    <div className="flex items-center gap-1">
                      Status
                      <ArrowUpDown className="h-3 w-3" />
                    </div>
                  </TableHead>
                  <TableHead className="cursor-pointer" onClick={() => handleSort("priority")} data-testid="th-priority">
                    <div className="flex items-center gap-1">
                      Priority
                      <ArrowUpDown className="h-3 w-3" />
                    </div>
                  </TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead className="cursor-pointer" onClick={() => handleSort("completion")} data-testid="th-completion">
                    <div className="flex items-center gap-1">
                      Progress
                      <ArrowUpDown className="h-3 w-3" />
                    </div>
                  </TableHead>
                  <TableHead>Savings</TableHead>
                  <TableHead>Flags</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((project) => (
                  <TableRow key={project.id} className="cursor-pointer hover-elevate" data-testid={`row-project-${project.id}`}>
                    <TableCell>
                      <Link href={`/projects/${project.id}`}>
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate max-w-[200px]">
                            {project.name}
                          </p>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            {project.category && project.category !== "other" && (
                              <p className="text-[10px] text-muted-foreground capitalize">
                                {project.category.replace(/_/g, " ")}
                              </p>
                            )}
                            {project.businessUnit && (
                              <p className="text-[10px] text-muted-foreground">
                                {project.category && project.category !== "other" ? " / " : ""}{project.businessUnit}
                              </p>
                            )}
                          </div>
                        </div>
                      </Link>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={project.status} />
                    </TableCell>
                    <TableCell>
                      <PriorityBadge priority={project.priority} />
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-muted-foreground">
                        {project.owner || "--"}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 min-w-[120px]">
                        <Progress value={project.percentComplete} className="flex-1 h-1.5" />
                        <span className="text-xs text-muted-foreground shrink-0">
                          {project.percentComplete}%
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-0.5">
                        {project.hoursSaved ? (
                          <span className="text-xs flex items-center gap-1 text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            {project.hoursSaved}h
                          </span>
                        ) : null}
                        {project.dollarsSaved ? (
                          <span className="text-xs flex items-center gap-1 text-muted-foreground">
                            <DollarSign className="h-3 w-3" />
                            ${project.dollarsSaved.toLocaleString()}
                          </span>
                        ) : null}
                        {!project.hoursSaved && !project.dollarsSaved && (
                          <span className="text-xs text-muted-foreground">--</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 flex-wrap">
                        {project.ragStatus && <RagBadge status={project.ragStatus} />}
                        {project.isAiInitiative && (
                          <Badge variant="secondary" className="text-[10px]">
                            <Sparkles className="h-2.5 w-2.5 mr-0.5" />
                            AI
                          </Badge>
                        )}
                        {project.escalationNeeded && (
                          <Badge variant="destructive" className="text-[10px]">
                            <AlertTriangle className="h-2.5 w-2.5 mr-0.5" />
                            Escalation
                          </Badge>
                        )}
                        {project.decisionNeeded && (
                          <Badge variant="outline" className="text-[10px]">
                            <AlertTriangle className="h-2.5 w-2.5 mr-0.5" />
                            Decision
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}
    </div>
  );
}
