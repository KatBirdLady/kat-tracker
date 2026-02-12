import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, useLocation, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StatusBadge, PriorityBadge } from "@/components/status-badge";
import { RagBadge } from "@/components/status-badge";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  ArrowLeft,
  Edit,
  Trash2,
  Users,
  AlertTriangle,
  Lightbulb,
  BarChart3,
  Clock,
  DollarSign,
  Sparkles,
  Calendar,
  Link2,
  FileText,
  Building2,
  Target,
  Milestone,
  ExternalLink,
  Wallet,
  MessageSquare,
  Plus,
  X,
  ThumbsUp,
  Minus,
  ThumbsDown,
  Gavel,
  ShieldCheck,
  OctagonAlert,
  CheckCircle2,
  XCircle,
  Timer,
  CircleDot,
} from "lucide-react";
import type { Project, Feedback, Decision, LeadershipSupport, Blocker } from "@shared/schema";

function DetailField({
  label,
  value,
  icon: Icon,
  isLink,
}: {
  label: string;
  value: string | number | null | undefined;
  icon?: typeof Clock;
  isLink?: boolean;
}) {
  if (!value && value !== 0) return null;
  return (
    <div className="space-y-1">
      <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
        {Icon && <Icon className="h-3 w-3" />}
        {label}
      </p>
      {isLink && typeof value === "string" ? (
        <a
          href={value}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-primary hover:underline flex items-center gap-1"
          data-testid="link-documentation"
        >
          {value}
          <ExternalLink className="h-3 w-3" />
        </a>
      ) : (
        <p className="text-sm whitespace-pre-wrap">{value}</p>
      )}
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Skeleton className="h-9 w-9" />
        <Skeleton className="h-8 w-64" />
      </div>
      {Array.from({ length: 4 }).map((_, i) => (
        <Card key={i}>
          <CardHeader><Skeleton className="h-5 w-40" /></CardHeader>
          <CardContent className="space-y-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

const decisionTypeLabels: Record<string, string> = {
  budget_approval: "Budget Approval",
  resource_allocation: "Resource Allocation",
  strategic_direction: "Strategic Direction",
  vendor_selection: "Vendor Selection",
  timeline_change: "Timeline Change",
  scope_change: "Scope Change",
  risk_acceptance: "Risk Acceptance",
  policy_change: "Policy Change",
  other: "Other",
};

const categoryLabels: Record<string, string> = {
  operations: "Operations",
  technology: "Technology",
  marketing: "Marketing",
  finance: "Finance",
  hr: "HR",
  compliance: "Compliance",
  strategy: "Strategy",
  customer_experience: "Customer Experience",
  other: "Other",
};

const feedbackTypeLabels: Record<string, string> = {
  user_feedback: "User Feedback",
  survey: "Survey",
  stakeholder: "Stakeholder",
  customer: "Customer",
  team: "Team",
  executive: "Executive",
  other: "Other",
};

const sentimentLabels: Record<string, string> = {
  positive: "Positive",
  neutral: "Neutral",
  negative: "Negative",
};

const decisionStatusLabels: Record<string, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  deferred: "Deferred",
  in_review: "In Review",
};

const supportStatusLabels: Record<string, string> = {
  requested: "Requested",
  in_progress: "In Progress",
  received: "Received",
  declined: "Declined",
  pending: "Pending",
};

const urgencyLabels: Record<string, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  critical: "Critical",
};

const blockerSeverityLabels: Record<string, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  critical: "Critical",
};

const blockerStatusLabels: Record<string, string> = {
  active: "Active",
  mitigated: "Mitigated",
  resolved: "Resolved",
  escalated: "Escalated",
};

function SentimentIcon({ sentiment }: { sentiment: string }) {
  switch (sentiment) {
    case "positive":
      return <ThumbsUp className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />;
    case "negative":
      return <ThumbsDown className="h-3.5 w-3.5 text-red-600 dark:text-red-400" />;
    default:
      return <Minus className="h-3.5 w-3.5 text-muted-foreground" />;
  }
}

function DecisionStatusIcon({ status }: { status: string }) {
  switch (status) {
    case "approved":
      return <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />;
    case "rejected":
      return <XCircle className="h-3.5 w-3.5 text-red-600 dark:text-red-400" />;
    case "in_review":
      return <Timer className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />;
    case "deferred":
      return <CircleDot className="h-3.5 w-3.5 text-muted-foreground" />;
    default:
      return <Clock className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />;
  }
}

function BlockerSeverityBadge({ severity }: { severity: string }) {
  const variants: Record<string, "destructive" | "secondary" | "outline"> = {
    critical: "destructive",
    high: "destructive",
    medium: "secondary",
    low: "outline",
  };
  return (
    <Badge variant={variants[severity] || "outline"} className="text-[10px]">
      {blockerSeverityLabels[severity] || severity}
    </Badge>
  );
}

function BlockerStatusBadge({ status }: { status: string }) {
  switch (status) {
    case "resolved":
      return <Badge variant="outline" className="text-[10px] border-emerald-500/30 text-emerald-700 dark:text-emerald-400">{blockerStatusLabels[status]}</Badge>;
    case "escalated":
      return <Badge variant="destructive" className="text-[10px]">{blockerStatusLabels[status]}</Badge>;
    case "mitigated":
      return <Badge variant="secondary" className="text-[10px]">{blockerStatusLabels[status]}</Badge>;
    default:
      return <Badge variant="destructive" className="text-[10px]">{blockerStatusLabels[status] || status}</Badge>;
  }
}

function DecisionGatesSection({ projectId }: { projectId: string }) {
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [decisionType, setDecisionType] = useState("other");
  const [decisionMaker, setDecisionMaker] = useState("");
  const [deadline, setDeadline] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editStatus, setEditStatus] = useState("");
  const [editDateDecided, setEditDateDecided] = useState("");
  const [editOutcome, setEditOutcome] = useState("");

  const { data: decisions = [], isLoading } = useQuery<Decision[]>({
    queryKey: ["/api/projects", projectId, "decisions"],
  });

  const updateMutation = useMutation({
    mutationFn: async (data: { id: string; status: string; dateDecided: string | null; outcome: string | null }) => {
      await apiRequest("PATCH", `/api/decisions/${data.id}`, {
        status: data.status,
        dateDecided: data.dateDecided || null,
        outcome: data.outcome || null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "decisions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/decisions"] });
      toast({ title: "Decision updated" });
      setEditingId(null);
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", `/api/projects/${projectId}/decisions`, {
        title,
        description: description || null,
        decisionType,
        decisionMaker: decisionMaker || null,
        deadline: deadline || null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "decisions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/decisions"] });
      toast({ title: "Decision gate added" });
      resetForm();
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/decisions/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "decisions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/decisions"] });
      toast({ title: "Decision removed" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  function resetForm() {
    setShowForm(false);
    setTitle("");
    setDescription("");
    setDecisionType("other");
    setDecisionMaker("");
    setDeadline("");
  }

  const pendingCount = decisions.filter(d => d.status === "pending" || d.status === "in_review").length;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
        <div className="flex items-center gap-2">
          <Gavel className="h-4 w-4 text-muted-foreground" />
          <CardTitle className="text-sm font-semibold">
            Decision Gates
            {decisions.length > 0 && (
              <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                ({decisions.length})
              </span>
            )}
            {pendingCount > 0 && (
              <span className="ml-1 text-xs font-normal text-amber-600 dark:text-amber-400">
                - {pendingCount} pending
              </span>
            )}
          </CardTitle>
        </div>
        {!showForm && (
          <Button variant="outline" size="sm" onClick={() => setShowForm(true)} data-testid="button-add-decision">
            <Plus className="h-3.5 w-3.5 mr-1" />
            Add Decision
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {showForm && (
          <div className="space-y-3 p-4 rounded-md border bg-muted/20">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">New Decision Gate</p>
              <Button variant="ghost" size="icon" onClick={resetForm} data-testid="button-cancel-decision">
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Decision Title</label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What decision is needed?" data-testid="input-decision-title" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">Type</label>
                <Select value={decisionType} onValueChange={setDecisionType}>
                  <SelectTrigger data-testid="select-decision-type"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(decisionTypeLabels).map(([val, label]) => (
                      <SelectItem key={val} value={val}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">Decision Maker</label>
                <Input value={decisionMaker} onChange={(e) => setDecisionMaker(e.target.value)} placeholder="Who decides?" data-testid="input-decision-maker" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">Deadline</label>
                <Input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} data-testid="input-decision-deadline" />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Description</label>
              <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Context and details about this decision..." className="resize-none" rows={2} data-testid="input-decision-description" />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={resetForm}>Cancel</Button>
              <Button size="sm" disabled={!title.trim() || createMutation.isPending} onClick={() => createMutation.mutate()} data-testid="button-save-decision">
                {createMutation.isPending ? "Saving..." : "Save Decision"}
              </Button>
            </div>
          </div>
        )}

        {isLoading && <div className="space-y-2"><Skeleton className="h-16 w-full" /><Skeleton className="h-16 w-full" /></div>}

        {!isLoading && decisions.length === 0 && !showForm && (
          <p className="text-sm text-muted-foreground text-center py-4">No decision gates recorded. Click "Add Decision" to track decisions needing leadership approval.</p>
        )}

        {decisions.map((d) => (
          <div key={d.id} className="space-y-2">
            <div className="flex gap-3 p-3 rounded-md bg-muted/40" data-testid={`decision-item-${d.id}`}>
              <div className="mt-0.5"><DecisionStatusIcon status={d.status} /></div>
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-medium">{d.title}</p>
                  <Badge variant="outline" className="text-[10px]">{decisionTypeLabels[d.decisionType] || d.decisionType}</Badge>
                  <Badge variant={d.status === "approved" ? "secondary" : d.status === "rejected" ? "destructive" : "outline"} className="text-[10px]">
                    {decisionStatusLabels[d.status] || d.status}
                  </Badge>
                </div>
                {d.description && <p className="text-xs text-muted-foreground">{d.description}</p>}
                <div className="flex items-center gap-3 flex-wrap text-[10px] text-muted-foreground">
                  {d.decisionMaker && <span>Decision maker: {d.decisionMaker}</span>}
                  {d.deadline && <span>Deadline: {d.deadline}</span>}
                  {d.dateDecided && <span>Decided: {d.dateDecided}</span>}
                </div>
                {d.outcome && (
                  <p className="text-xs"><span className="font-medium">Outcome:</span> {d.outcome}</p>
                )}
              </div>
              <Button variant="ghost" size="icon" className="shrink-0" onClick={() => { setEditingId(d.id); setEditStatus(d.status); setEditDateDecided(d.dateDecided || ""); setEditOutcome(d.outcome || ""); }} data-testid={`button-edit-decision-${d.id}`}>
                <Edit className="h-3.5 w-3.5" />
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" size="icon" className="shrink-0" data-testid={`button-delete-decision-${d.id}`}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Remove this decision?</AlertDialogTitle>
                    <AlertDialogDescription>This will permanently remove this decision gate entry.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => deleteMutation.mutate(d.id)} data-testid="button-confirm-delete-decision">Remove</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
            {editingId === d.id && (
              <div className="ml-6 space-y-3 p-3 rounded-md border bg-muted/20">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Update Decision</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-muted-foreground">Status</label>
                    <Select value={editStatus} onValueChange={setEditStatus}>
                      <SelectTrigger data-testid="select-edit-decision-status"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {Object.entries(decisionStatusLabels).map(([val, label]) => (
                          <SelectItem key={val} value={val}>{label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-muted-foreground">Date Decided</label>
                    <Input type="date" value={editDateDecided} onChange={(e) => setEditDateDecided(e.target.value)} data-testid="input-edit-decision-date" />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground">Outcome</label>
                  <Textarea value={editOutcome} onChange={(e) => setEditOutcome(e.target.value)} placeholder="What was decided and why?" className="resize-none" rows={2} data-testid="input-edit-decision-outcome" />
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" size="sm" onClick={() => setEditingId(null)}>Cancel</Button>
                  <Button size="sm" disabled={updateMutation.isPending} onClick={() => updateMutation.mutate({ id: d.id, status: editStatus, dateDecided: editDateDecided || null, outcome: editOutcome || null })} data-testid="button-save-edit-decision">
                    {updateMutation.isPending ? "Saving..." : "Update Decision"}
                  </Button>
                </div>
              </div>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function LeadershipSupportSection({ projectId }: { projectId: string }) {
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [leader, setLeader] = useState("");
  const [supportNeeded, setSupportNeeded] = useState("");
  const [urgency, setUrgency] = useState("medium");
  const [dateRequested, setDateRequested] = useState("");
  const [notes, setNotes] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editStatus, setEditStatus] = useState("");
  const [editDateResolved, setEditDateResolved] = useState("");
  const [editNotes, setEditNotes] = useState("");

  const { data: supportList = [], isLoading } = useQuery<LeadershipSupport[]>({
    queryKey: ["/api/projects", projectId, "leadership-support"],
  });

  const updateMutation = useMutation({
    mutationFn: async (data: { id: string; status: string; dateResolved: string | null; notes: string | null }) => {
      await apiRequest("PATCH", `/api/leadership-support/${data.id}`, {
        status: data.status,
        dateResolved: data.dateResolved || null,
        notes: data.notes || null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "leadership-support"] });
      queryClient.invalidateQueries({ queryKey: ["/api/leadership-support"] });
      toast({ title: "Support request updated" });
      setEditingId(null);
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", `/api/projects/${projectId}/leadership-support`, {
        leader,
        supportNeeded,
        urgency,
        dateRequested: dateRequested || null,
        notes: notes || null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "leadership-support"] });
      queryClient.invalidateQueries({ queryKey: ["/api/leadership-support"] });
      toast({ title: "Leadership support request added" });
      resetForm();
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/leadership-support/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "leadership-support"] });
      queryClient.invalidateQueries({ queryKey: ["/api/leadership-support"] });
      toast({ title: "Leadership support request removed" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  function resetForm() {
    setShowForm(false);
    setLeader("");
    setSupportNeeded("");
    setUrgency("medium");
    setDateRequested("");
    setNotes("");
  }

  const openCount = supportList.filter(s => s.status === "requested" || s.status === "pending" || s.status === "in_progress").length;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-muted-foreground" />
          <CardTitle className="text-sm font-semibold">
            Leadership Support
            {supportList.length > 0 && (
              <span className="ml-1.5 text-xs font-normal text-muted-foreground">({supportList.length})</span>
            )}
            {openCount > 0 && (
              <span className="ml-1 text-xs font-normal text-amber-600 dark:text-amber-400">- {openCount} open</span>
            )}
          </CardTitle>
        </div>
        {!showForm && (
          <Button variant="outline" size="sm" onClick={() => setShowForm(true)} data-testid="button-add-support">
            <Plus className="h-3.5 w-3.5 mr-1" />
            Add Support Need
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {showForm && (
          <div className="space-y-3 p-4 rounded-md border bg-muted/20">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">New Leadership Support Request</p>
              <Button variant="ghost" size="icon" onClick={resetForm} data-testid="button-cancel-support">
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">Leader / Role</label>
                <Input value={leader} onChange={(e) => setLeader(e.target.value)} placeholder="e.g. CFO, VP of Engineering" data-testid="input-support-leader" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground">Urgency</label>
                  <Select value={urgency} onValueChange={setUrgency}>
                    <SelectTrigger data-testid="select-support-urgency"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {Object.entries(urgencyLabels).map(([val, label]) => (
                        <SelectItem key={val} value={val}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground">Date Requested</label>
                  <Input type="date" value={dateRequested} onChange={(e) => setDateRequested(e.target.value)} data-testid="input-support-date" />
                </div>
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Support Needed</label>
              <Textarea value={supportNeeded} onChange={(e) => setSupportNeeded(e.target.value)} placeholder="What specific support or action is needed from this leader?" className="resize-none" rows={2} data-testid="input-support-needed" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Notes</label>
              <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Any additional context..." data-testid="input-support-notes" />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={resetForm}>Cancel</Button>
              <Button size="sm" disabled={!leader.trim() || !supportNeeded.trim() || createMutation.isPending} onClick={() => createMutation.mutate()} data-testid="button-save-support">
                {createMutation.isPending ? "Saving..." : "Save Support Request"}
              </Button>
            </div>
          </div>
        )}

        {isLoading && <div className="space-y-2"><Skeleton className="h-16 w-full" /><Skeleton className="h-16 w-full" /></div>}

        {!isLoading && supportList.length === 0 && !showForm && (
          <p className="text-sm text-muted-foreground text-center py-4">No leadership support requests. Click "Add Support Need" to track what you need from leadership.</p>
        )}

        {supportList.map((s) => (
          <div key={s.id} className="space-y-2">
            <div className="flex gap-3 p-3 rounded-md bg-muted/40" data-testid={`support-item-${s.id}`}>
              <div className="mt-0.5">
                {s.status === "received" ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                ) : s.status === "declined" ? (
                  <XCircle className="h-3.5 w-3.5 text-red-600 dark:text-red-400" />
                ) : (
                  <Clock className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                )}
              </div>
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-medium">{s.leader}</p>
                  <Badge variant={s.urgency === "critical" || s.urgency === "high" ? "destructive" : "outline"} className="text-[10px]">
                    {urgencyLabels[s.urgency] || s.urgency}
                  </Badge>
                  <Badge variant={s.status === "received" ? "secondary" : "outline"} className="text-[10px]">
                    {supportStatusLabels[s.status] || s.status}
                  </Badge>
                </div>
                <p className="text-sm">{s.supportNeeded}</p>
                <div className="flex items-center gap-3 flex-wrap text-[10px] text-muted-foreground">
                  {s.dateRequested && <span>Requested: {s.dateRequested}</span>}
                  {s.dateResolved && <span>Resolved: {s.dateResolved}</span>}
                </div>
                {s.notes && <p className="text-xs text-muted-foreground"><span className="font-medium">Notes:</span> {s.notes}</p>}
              </div>
              <Button variant="ghost" size="icon" className="shrink-0" onClick={() => { setEditingId(s.id); setEditStatus(s.status); setEditDateResolved(s.dateResolved || ""); setEditNotes(s.notes || ""); }} data-testid={`button-edit-support-${s.id}`}>
                <Edit className="h-3.5 w-3.5" />
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" size="icon" className="shrink-0" data-testid={`button-delete-support-${s.id}`}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Remove this support request?</AlertDialogTitle>
                    <AlertDialogDescription>This will permanently remove this leadership support entry.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => deleteMutation.mutate(s.id)} data-testid="button-confirm-delete-support">Remove</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
            {editingId === s.id && (
              <div className="ml-6 space-y-3 p-3 rounded-md border bg-muted/20">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Update Support Request</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-muted-foreground">Status</label>
                    <Select value={editStatus} onValueChange={setEditStatus}>
                      <SelectTrigger data-testid="select-edit-support-status"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {Object.entries(supportStatusLabels).map(([val, label]) => (
                          <SelectItem key={val} value={val}>{label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-muted-foreground">Date Resolved</label>
                    <Input type="date" value={editDateResolved} onChange={(e) => setEditDateResolved(e.target.value)} data-testid="input-edit-support-date" />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground">Notes</label>
                  <Input value={editNotes} onChange={(e) => setEditNotes(e.target.value)} placeholder="Additional notes..." data-testid="input-edit-support-notes" />
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" size="sm" onClick={() => setEditingId(null)}>Cancel</Button>
                  <Button size="sm" disabled={updateMutation.isPending} onClick={() => updateMutation.mutate({ id: s.id, status: editStatus, dateResolved: editDateResolved || null, notes: editNotes || null })} data-testid="button-save-edit-support">
                    {updateMutation.isPending ? "Saving..." : "Update Support"}
                  </Button>
                </div>
              </div>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function BlockersSection({ projectId }: { projectId: string }) {
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState("medium");
  const [owner, setOwner] = useState("");
  const [dateIdentified, setDateIdentified] = useState("");
  const [impact, setImpact] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editStatus, setEditStatus] = useState("");
  const [editDateResolved, setEditDateResolved] = useState("");
  const [editResolution, setEditResolution] = useState("");

  const { data: blockers = [], isLoading } = useQuery<Blocker[]>({
    queryKey: ["/api/projects", projectId, "blockers"],
  });

  const updateMutation = useMutation({
    mutationFn: async (data: { id: string; status: string; dateResolved: string | null; resolution: string | null }) => {
      await apiRequest("PATCH", `/api/blockers/${data.id}`, {
        status: data.status,
        dateResolved: data.dateResolved || null,
        resolution: data.resolution || null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "blockers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/blockers"] });
      toast({ title: "Blocker updated" });
      setEditingId(null);
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", `/api/projects/${projectId}/blockers`, {
        title,
        description: description || null,
        severity,
        owner: owner || null,
        dateIdentified: dateIdentified || null,
        impact: impact || null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "blockers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/blockers"] });
      toast({ title: "Blocker added" });
      resetForm();
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/blockers/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "blockers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/blockers"] });
      toast({ title: "Blocker removed" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  function resetForm() {
    setShowForm(false);
    setTitle("");
    setDescription("");
    setSeverity("medium");
    setOwner("");
    setDateIdentified("");
    setImpact("");
  }

  const activeCount = blockers.filter(b => b.status === "active" || b.status === "escalated").length;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
        <div className="flex items-center gap-2">
          <OctagonAlert className="h-4 w-4 text-destructive" />
          <CardTitle className="text-sm font-semibold">
            Blockers
            {blockers.length > 0 && (
              <span className="ml-1.5 text-xs font-normal text-muted-foreground">({blockers.length})</span>
            )}
            {activeCount > 0 && (
              <span className="ml-1 text-xs font-normal text-destructive">- {activeCount} active</span>
            )}
          </CardTitle>
        </div>
        {!showForm && (
          <Button variant="outline" size="sm" onClick={() => setShowForm(true)} data-testid="button-add-blocker">
            <Plus className="h-3.5 w-3.5 mr-1" />
            Add Blocker
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {showForm && (
          <div className="space-y-3 p-4 rounded-md border bg-muted/20">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">New Blocker</p>
              <Button variant="ghost" size="icon" onClick={resetForm} data-testid="button-cancel-blocker">
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Blocker Title</label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What is blocking progress?" data-testid="input-blocker-title" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">Severity</label>
                <Select value={severity} onValueChange={setSeverity}>
                  <SelectTrigger data-testid="select-blocker-severity"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(blockerSeverityLabels).map(([val, label]) => (
                      <SelectItem key={val} value={val}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">Owner</label>
                <Input value={owner} onChange={(e) => setOwner(e.target.value)} placeholder="Who is responsible for resolving?" data-testid="input-blocker-owner" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">Date Identified</label>
                <Input type="date" value={dateIdentified} onChange={(e) => setDateIdentified(e.target.value)} data-testid="input-blocker-date" />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Description</label>
              <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe the blocker in detail..." className="resize-none" rows={2} data-testid="input-blocker-description" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Impact</label>
              <Input value={impact} onChange={(e) => setImpact(e.target.value)} placeholder="What is the impact if this isn't resolved?" data-testid="input-blocker-impact" />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={resetForm}>Cancel</Button>
              <Button size="sm" disabled={!title.trim() || createMutation.isPending} onClick={() => createMutation.mutate()} data-testid="button-save-blocker">
                {createMutation.isPending ? "Saving..." : "Save Blocker"}
              </Button>
            </div>
          </div>
        )}

        {isLoading && <div className="space-y-2"><Skeleton className="h-16 w-full" /><Skeleton className="h-16 w-full" /></div>}

        {!isLoading && blockers.length === 0 && !showForm && (
          <p className="text-sm text-muted-foreground text-center py-4">No blockers identified. Click "Add Blocker" to track issues preventing progress.</p>
        )}

        {blockers.map((b) => (
          <div key={b.id} className="space-y-2">
            <div
              className={`flex gap-3 p-3 rounded-md ${b.status === "active" || b.status === "escalated" ? "bg-destructive/5 border border-destructive/20" : "bg-muted/40"}`}
              data-testid={`blocker-item-${b.id}`}
            >
              <div className="mt-0.5">
                {b.status === "resolved" ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                ) : b.status === "escalated" ? (
                  <AlertTriangle className="h-3.5 w-3.5 text-red-600 dark:text-red-400" />
                ) : (
                  <OctagonAlert className="h-3.5 w-3.5 text-red-600 dark:text-red-400" />
                )}
              </div>
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-medium">{b.title}</p>
                  <BlockerSeverityBadge severity={b.severity} />
                  <BlockerStatusBadge status={b.status} />
                </div>
                {b.description && <p className="text-xs text-muted-foreground">{b.description}</p>}
                <div className="flex items-center gap-3 flex-wrap text-[10px] text-muted-foreground">
                  {b.owner && <span>Owner: {b.owner}</span>}
                  {b.dateIdentified && <span>Identified: {b.dateIdentified}</span>}
                  {b.dateResolved && <span>Resolved: {b.dateResolved}</span>}
                </div>
                {b.impact && (
                  <p className="text-xs"><span className="font-medium">Impact:</span> {b.impact}</p>
                )}
                {b.resolution && (
                  <p className="text-xs"><span className="font-medium">Resolution:</span> {b.resolution}</p>
                )}
              </div>
              <Button variant="ghost" size="icon" className="shrink-0" onClick={() => { setEditingId(b.id); setEditStatus(b.status); setEditDateResolved(b.dateResolved || ""); setEditResolution(b.resolution || ""); }} data-testid={`button-edit-blocker-${b.id}`}>
                <Edit className="h-3.5 w-3.5" />
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" size="icon" className="shrink-0" data-testid={`button-delete-blocker-${b.id}`}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Remove this blocker?</AlertDialogTitle>
                    <AlertDialogDescription>This will permanently remove this blocker entry.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => deleteMutation.mutate(b.id)} data-testid="button-confirm-delete-blocker">Remove</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
            {editingId === b.id && (
              <div className="ml-6 space-y-3 p-3 rounded-md border bg-muted/20">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Update Blocker</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-muted-foreground">Status</label>
                    <Select value={editStatus} onValueChange={setEditStatus}>
                      <SelectTrigger data-testid="select-edit-blocker-status"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {Object.entries(blockerStatusLabels).map(([val, label]) => (
                          <SelectItem key={val} value={val}>{label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-muted-foreground">Date Resolved</label>
                    <Input type="date" value={editDateResolved} onChange={(e) => setEditDateResolved(e.target.value)} data-testid="input-edit-blocker-date" />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground">Resolution</label>
                  <Textarea value={editResolution} onChange={(e) => setEditResolution(e.target.value)} placeholder="How was this blocker resolved?" className="resize-none" rows={2} data-testid="input-edit-blocker-resolution" />
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" size="sm" onClick={() => setEditingId(null)}>Cancel</Button>
                  <Button size="sm" disabled={updateMutation.isPending} onClick={() => updateMutation.mutate({ id: b.id, status: editStatus, dateResolved: editDateResolved || null, resolution: editResolution || null })} data-testid="button-save-edit-blocker">
                    {updateMutation.isPending ? "Saving..." : "Update Blocker"}
                  </Button>
                </div>
              </div>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function FeedbackSection({ projectId }: { projectId: string }) {
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [feedbackType, setFeedbackType] = useState("user_feedback");
  const [sentiment, setSentiment] = useState("neutral");
  const [source, setSource] = useState("");
  const [feedbackText, setFeedbackText] = useState("");
  const [dateReceived, setDateReceived] = useState("");
  const [actionTaken, setActionTaken] = useState("");

  const { data: feedbackList = [], isLoading } = useQuery<Feedback[]>({
    queryKey: ["/api/projects", projectId, "feedback"],
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", `/api/projects/${projectId}/feedback`, {
        feedbackType,
        sentiment,
        source: source || null,
        feedback: feedbackText,
        dateReceived: dateReceived || null,
        actionTaken: actionTaken || null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "feedback"] });
      toast({ title: "Feedback added" });
      resetForm();
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/feedback/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "feedback"] });
      toast({ title: "Feedback removed" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  function resetForm() {
    setShowForm(false);
    setFeedbackType("user_feedback");
    setSentiment("neutral");
    setSource("");
    setFeedbackText("");
    setDateReceived("");
    setActionTaken("");
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-muted-foreground" />
          <CardTitle className="text-sm font-semibold">
            Feedback
            {feedbackList.length > 0 && (
              <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                ({feedbackList.length})
              </span>
            )}
          </CardTitle>
        </div>
        {!showForm && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowForm(true)}
            data-testid="button-add-feedback"
          >
            <Plus className="h-3.5 w-3.5 mr-1" />
            Add Feedback
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {showForm && (
          <div className="space-y-3 p-4 rounded-md border bg-muted/20">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                New Feedback
              </p>
              <Button variant="ghost" size="icon" onClick={resetForm} data-testid="button-cancel-feedback">
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">Type</label>
                <Select value={feedbackType} onValueChange={setFeedbackType}>
                  <SelectTrigger data-testid="select-feedback-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(feedbackTypeLabels).map(([val, label]) => (
                      <SelectItem key={val} value={val}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">Sentiment</label>
                <Select value={sentiment} onValueChange={setSentiment}>
                  <SelectTrigger data-testid="select-feedback-sentiment">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(sentimentLabels).map(([val, label]) => (
                      <SelectItem key={val} value={val}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">Date Received</label>
                <Input
                  type="date"
                  value={dateReceived}
                  onChange={(e) => setDateReceived(e.target.value)}
                  data-testid="input-feedback-date"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Source (who provided it)</label>
              <Input
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="e.g., Q4 NPS Survey, Customer Advisory Board, Sprint Retro"
                data-testid="input-feedback-source"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Feedback</label>
              <Textarea
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                placeholder="Describe the feedback received..."
                className="resize-none"
                rows={3}
                data-testid="input-feedback-text"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Action Taken</label>
              <Input
                value={actionTaken}
                onChange={(e) => setActionTaken(e.target.value)}
                placeholder="What action was taken based on this feedback?"
                data-testid="input-feedback-action"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={resetForm}>
                Cancel
              </Button>
              <Button
                size="sm"
                disabled={!feedbackText.trim() || createMutation.isPending}
                onClick={() => createMutation.mutate()}
                data-testid="button-save-feedback"
              >
                {createMutation.isPending ? "Saving..." : "Save Feedback"}
              </Button>
            </div>
          </div>
        )}

        {isLoading && (
          <div className="space-y-2">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        )}

        {!isLoading && feedbackList.length === 0 && !showForm && (
          <p className="text-sm text-muted-foreground text-center py-4">
            No feedback recorded yet. Click "Add Feedback" to capture user or survey feedback.
          </p>
        )}

        {feedbackList.map((fb) => (
          <div
            key={fb.id}
            className="flex gap-3 p-3 rounded-md bg-muted/40"
            data-testid={`feedback-item-${fb.id}`}
          >
            <div className="mt-0.5">
              <SentimentIcon sentiment={fb.sentiment} />
            </div>
            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="outline" className="text-[10px]">
                  {feedbackTypeLabels[fb.feedbackType] || fb.feedbackType}
                </Badge>
                {fb.dateReceived && (
                  <span className="text-[10px] text-muted-foreground">{fb.dateReceived}</span>
                )}
                {fb.source && (
                  <span className="text-[10px] text-muted-foreground">
                    from {fb.source}
                  </span>
                )}
              </div>
              <p className="text-sm" data-testid={`text-feedback-${fb.id}`}>{fb.feedback}</p>
              {fb.actionTaken && (
                <p className="text-xs text-muted-foreground">
                  <span className="font-medium">Action:</span> {fb.actionTaken}
                </p>
              )}
            </div>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="shrink-0"
                  data-testid={`button-delete-feedback-${fb.id}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Remove this feedback?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently remove this feedback entry.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => deleteMutation.mutate(fb.id)}
                    data-testid="button-confirm-delete-feedback"
                  >
                    Remove
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export default function ProjectDetail() {
  const params = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const { data: project, isLoading } = useQuery<Project>({
    queryKey: ["/api/projects", params.id],
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", `/api/projects/${params.id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      toast({ title: "Project deleted" });
      navigate("/projects");
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  if (isLoading) return <DetailSkeleton />;

  if (!project) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <h3 className="text-sm font-semibold mb-1">Project not found</h3>
            <p className="text-xs text-muted-foreground mb-4">
              This project may have been deleted or doesn't exist.
            </p>
            <Link href="/projects">
              <Button variant="outline">Back to Projects</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const budgetAllocated = project.budgetAllocated || 0;
  const actualSpend = project.actualSpend || 0;
  const dollarsSaved = project.dollarsSaved || 0;
  const roi = dollarsSaved - actualSpend;

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/projects")}
            data-testid="button-back"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-bold" data-testid="text-project-name">
                {project.name}
              </h1>
              {project.isAiInitiative && (
                <Badge variant="secondary">
                  <Sparkles className="h-3 w-3 mr-1" />
                  AI Initiative
                </Badge>
              )}
              {project.escalationNeeded && (
                <Badge variant="destructive">
                  <AlertTriangle className="h-3 w-3 mr-1" />
                  Escalation
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <StatusBadge status={project.status} />
              <PriorityBadge priority={project.priority} />
              {project.ragStatus && <RagBadge status={project.ragStatus} />}
              {project.category && project.category !== "other" && (
                <Badge variant="outline" className="text-xs">
                  {categoryLabels[project.category] || project.category}
                </Badge>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link href={`/projects/${project.id}/edit`}>
            <Button variant="outline" data-testid="button-edit">
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </Button>
          </Link>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" data-testid="button-delete">
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete this project?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete the
                  project and all its data.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => deleteMutation.mutate()}
                  data-testid="button-confirm-delete"
                >
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader className="flex flex-row items-center gap-2 pb-3">
            <FileText className="h-4 w-4 text-muted-foreground" />
            <CardTitle className="text-sm font-semibold">Overview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {project.description && (
              <p className="text-sm text-muted-foreground" data-testid="text-description">
                {project.description}
              </p>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <DetailField label="Owner" value={project.owner} icon={Users} />
              <DetailField label="Start Date" value={project.startDate} icon={Calendar} />
              <DetailField label="Target Date" value={project.targetDate} icon={Calendar} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <DetailField label="Wizard Request" value={project.wizardRequest} />
              <DetailField label="Business Unit" value={project.businessUnit} icon={Building2} />
              <DetailField label="Executive Sponsor" value={project.executiveSponsor} icon={Users} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <DetailField label="Strategic Pillar" value={project.strategicPillar} icon={Target} />
              <DetailField label="Documentation" value={project.documentationLink} icon={ExternalLink} isLink />
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-2">
                Completion
              </p>
              <div className="flex items-center gap-3">
                <Progress value={project.percentComplete} className="flex-1" />
                <span className="text-sm font-semibold text-muted-foreground">
                  {project.percentComplete}%
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {(project.nextMilestone || project.nextMilestoneDate) && (
          <Card>
            <CardHeader className="flex flex-row items-center gap-2 pb-3">
              <Milestone className="h-4 w-4 text-muted-foreground" />
              <CardTitle className="text-sm font-semibold">Next Milestone</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <DetailField label="Milestone" value={project.nextMilestone} icon={Target} />
                <DetailField label="Due Date" value={project.nextMilestoneDate} icon={Calendar} />
              </div>
            </CardContent>
          </Card>
        )}

        {(project.responsible || project.accountable || project.consulted || project.informed) && (
          <Card>
            <CardHeader className="flex flex-row items-center gap-2 pb-3">
              <Users className="h-4 w-4 text-muted-foreground" />
              <CardTitle className="text-sm font-semibold">RACI Matrix</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1 p-3 rounded-md bg-muted/40">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Responsible
                  </p>
                  <p className="text-sm" data-testid="text-responsible">
                    {project.responsible || "--"}
                  </p>
                </div>
                <div className="space-y-1 p-3 rounded-md bg-muted/40">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Accountable
                  </p>
                  <p className="text-sm" data-testid="text-accountable">
                    {project.accountable || "--"}
                  </p>
                </div>
                <div className="space-y-1 p-3 rounded-md bg-muted/40">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Consulted
                  </p>
                  <p className="text-sm" data-testid="text-consulted">
                    {project.consulted || "--"}
                  </p>
                </div>
                <div className="space-y-1 p-3 rounded-md bg-muted/40">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Informed
                  </p>
                  <p className="text-sm" data-testid="text-informed">
                    {project.informed || "--"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <BlockersSection projectId={project.id} />

        <DecisionGatesSection projectId={project.id} />

        <LeadershipSupportSection projectId={project.id} />

        <Card>
          <CardHeader className="flex flex-row items-center gap-2 pb-3">
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
            <CardTitle className="text-sm font-semibold">Impact & Savings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-center gap-3 p-3 rounded-md bg-muted/40">
                <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10 shrink-0">
                  <Clock className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Hours Saved
                  </p>
                  <p className="text-lg font-bold" data-testid="text-hours-saved">
                    {project.hoursSaved?.toLocaleString() || "0"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-md bg-muted/40">
                <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10 shrink-0">
                  <DollarSign className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Dollars Saved
                  </p>
                  <p className="text-lg font-bold" data-testid="text-dollars-saved">
                    ${project.dollarsSaved?.toLocaleString() || "0"}
                  </p>
                </div>
              </div>
            </div>
            {(project.aiHoursSaved != null && project.aiHoursSaved > 0) && (
              <div className="flex items-center gap-3 p-3 rounded-md bg-primary/5 border border-primary/10">
                <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10 shrink-0">
                  <Sparkles className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    AI Hours Saved
                  </p>
                  <p className="text-lg font-bold" data-testid="text-ai-hours-saved">
                    {project.aiHoursSaved.toLocaleString()}
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    {project.hoursSaved ? `${Math.round((project.aiHoursSaved / project.hoursSaved) * 100)}% of total hours saved` : "Company AI initiative"}
                  </p>
                </div>
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="flex items-center gap-3 p-3 rounded-md bg-muted/40">
                <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10 shrink-0">
                  <Wallet className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Budget
                  </p>
                  <p className="text-lg font-bold" data-testid="text-budget-allocated">
                    ${budgetAllocated.toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-md bg-muted/40">
                <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10 shrink-0">
                  <Wallet className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Actual Spend
                  </p>
                  <p className="text-lg font-bold" data-testid="text-actual-spend">
                    ${actualSpend.toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-md bg-muted/40">
                <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10 shrink-0">
                  <DollarSign className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    ROI
                  </p>
                  <p className={`text-lg font-bold ${roi >= 0 ? "" : "text-destructive"}`} data-testid="text-roi">
                    ${roi.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
            <DetailField label="FTE Impact" value={project.fteImpact} />
            {project.aiUseCase && (
              <>
                <Separator />
                <DetailField label="AI Use Case" value={project.aiUseCase} icon={Sparkles} />
              </>
            )}
          </CardContent>
        </Card>

        {(project.challenge || project.solution1 || project.recommendation) && (
          <Card>
            <CardHeader className="flex flex-row items-center gap-2 pb-3">
              <Lightbulb className="h-4 w-4 text-muted-foreground" />
              <CardTitle className="text-sm font-semibold">1-3-1 Framework</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {project.challenge && (
                <div className="p-3 rounded-md border border-destructive/20 bg-destructive/5">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-destructive mb-1">
                    1 Challenge
                  </p>
                  <p className="text-sm" data-testid="text-challenge">{project.challenge}</p>
                </div>
              )}
              {(project.solution1 || project.solution2 || project.solution3) && (
                <div className="space-y-2">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    3 Solutions
                  </p>
                  {project.solution1 && (
                    <div className="p-3 rounded-md bg-muted/40">
                      <p className="text-xs font-medium text-muted-foreground mb-0.5">Solution 1</p>
                      <p className="text-sm" data-testid="text-solution1">{project.solution1}</p>
                    </div>
                  )}
                  {project.solution2 && (
                    <div className="p-3 rounded-md bg-muted/40">
                      <p className="text-xs font-medium text-muted-foreground mb-0.5">Solution 2</p>
                      <p className="text-sm" data-testid="text-solution2">{project.solution2}</p>
                    </div>
                  )}
                  {project.solution3 && (
                    <div className="p-3 rounded-md bg-muted/40">
                      <p className="text-xs font-medium text-muted-foreground mb-0.5">Solution 3</p>
                      <p className="text-sm" data-testid="text-solution3">{project.solution3}</p>
                    </div>
                  )}
                </div>
              )}
              {project.recommendation && (
                <div className="p-3 rounded-md border border-primary/20 bg-primary/5">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-primary mb-1">
                    1 Recommendation
                  </p>
                  <p className="text-sm" data-testid="text-recommendation">{project.recommendation}</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {(project.risks || project.dependencies || project.notes || project.lessonsLearned) && (
          <Card>
            <CardHeader className="flex flex-row items-center gap-2 pb-3">
              <Link2 className="h-4 w-4 text-muted-foreground" />
              <CardTitle className="text-sm font-semibold">Risks, Dependencies & Notes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <DetailField label="Risks if We Can't Move Forward" value={project.risks} icon={AlertTriangle} />
              <DetailField label="Dependencies" value={project.dependencies} icon={Link2} />
              {project.lessonsLearned && (
                <>
                  <Separator />
                  <DetailField label="Lessons Learned" value={project.lessonsLearned} icon={Lightbulb} />
                </>
              )}
              {project.notes && (
                <>
                  <Separator />
                  <DetailField label="Additional Notes" value={project.notes} icon={FileText} />
                </>
              )}
            </CardContent>
          </Card>
        )}

        <FeedbackSection projectId={project.id} />
      </div>
    </div>
  );
}
