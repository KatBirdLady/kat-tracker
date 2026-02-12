import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useLocation, useParams } from "wouter";
import { insertProjectSchema, type InsertProject, type Project } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Save,
  ArrowLeft,
  Users,
  AlertTriangle,
  Lightbulb,
  BarChart3,
  Settings,
  Sparkles,
  Building2,
  Target,
  Milestone,
  FileText,
} from "lucide-react";

const statusOptions = [
  { value: "not_started", label: "Not Started" },
  { value: "in_progress", label: "In Progress" },
  { value: "on_hold", label: "On Hold" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

const priorityOptions = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "critical", label: "Critical" },
];

const categoryOptions = [
  { value: "operations", label: "Operations" },
  { value: "technology", label: "Technology" },
  { value: "marketing", label: "Marketing" },
  { value: "finance", label: "Finance" },
  { value: "hr", label: "HR" },
  { value: "compliance", label: "Compliance" },
  { value: "strategy", label: "Strategy" },
  { value: "customer_experience", label: "Customer Experience" },
  { value: "other", label: "Other" },
];

const decisionTypeOptions = [
  { value: "budget_approval", label: "Budget Approval" },
  { value: "resource_allocation", label: "Resource Allocation" },
  { value: "strategic_direction", label: "Strategic Direction" },
  { value: "vendor_selection", label: "Vendor Selection" },
  { value: "timeline_change", label: "Timeline Change" },
  { value: "scope_change", label: "Scope Change" },
  { value: "risk_acceptance", label: "Risk Acceptance" },
  { value: "policy_change", label: "Policy Change" },
  { value: "other", label: "Other" },
];

const ragStatusOptions = [
  { value: "green", label: "Green" },
  { value: "amber", label: "Amber" },
  { value: "red", label: "Red" },
];

export default function ProjectForm() {
  const params = useParams<{ id: string }>();
  const isEdit = !!params.id && params.id !== "new";
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const { data: existingProject, isLoading: loadingProject } = useQuery<Project>({
    queryKey: ["/api/projects", params.id],
    enabled: isEdit,
  });

  const form = useForm<InsertProject>({
    resolver: zodResolver(insertProjectSchema),
    defaultValues: {
      name: "",
      description: "",
      status: "not_started",
      priority: "medium",
      category: "other",
      responsible: "",
      accountable: "",
      consulted: "",
      informed: "",
      decisionNeeded: "",
      decisionType: undefined,
      decisionDeadline: "",
      hoursSaved: 0,
      dollarsSaved: 0,
      aiHoursSaved: 0,
      isAiInitiative: false,
      challenge: "",
      solution1: "",
      solution2: "",
      solution3: "",
      recommendation: "",
      risks: "",
      dependencies: "",
      owner: "",
      startDate: "",
      targetDate: "",
      percentComplete: 0,
      notes: "",
      wizardRequest: "",
      aiUseCase: "",
      businessUnit: "",
      executiveSponsor: "",
      budgetAllocated: 0,
      actualSpend: 0,
      fteImpact: "",
      strategicPillar: "",
      nextMilestone: "",
      nextMilestoneDate: "",
      escalationNeeded: false,
      ragStatus: undefined,
      lessonsLearned: "",
      documentationLink: "",
    },
    values: isEdit && existingProject
      ? {
          name: existingProject.name || "",
          description: existingProject.description || "",
          status: existingProject.status,
          priority: existingProject.priority,
          category: existingProject.category,
          responsible: existingProject.responsible || "",
          accountable: existingProject.accountable || "",
          consulted: existingProject.consulted || "",
          informed: existingProject.informed || "",
          decisionNeeded: existingProject.decisionNeeded || "",
          decisionType: existingProject.decisionType || undefined,
          decisionDeadline: existingProject.decisionDeadline || "",
          hoursSaved: existingProject.hoursSaved || 0,
          dollarsSaved: existingProject.dollarsSaved || 0,
          aiHoursSaved: existingProject.aiHoursSaved || 0,
          isAiInitiative: existingProject.isAiInitiative,
          challenge: existingProject.challenge || "",
          solution1: existingProject.solution1 || "",
          solution2: existingProject.solution2 || "",
          solution3: existingProject.solution3 || "",
          recommendation: existingProject.recommendation || "",
          risks: existingProject.risks || "",
          dependencies: existingProject.dependencies || "",
          owner: existingProject.owner || "",
          startDate: existingProject.startDate || "",
          targetDate: existingProject.targetDate || "",
          percentComplete: existingProject.percentComplete || 0,
          notes: existingProject.notes || "",
          wizardRequest: existingProject.wizardRequest || "",
          aiUseCase: existingProject.aiUseCase || "",
          businessUnit: existingProject.businessUnit || "",
          executiveSponsor: existingProject.executiveSponsor || "",
          budgetAllocated: existingProject.budgetAllocated || 0,
          actualSpend: existingProject.actualSpend || 0,
          fteImpact: existingProject.fteImpact || "",
          strategicPillar: existingProject.strategicPillar || "",
          nextMilestone: existingProject.nextMilestone || "",
          nextMilestoneDate: existingProject.nextMilestoneDate || "",
          escalationNeeded: existingProject.escalationNeeded,
          ragStatus: existingProject.ragStatus || undefined,
          lessonsLearned: existingProject.lessonsLearned || "",
          documentationLink: existingProject.documentationLink || "",
        }
      : undefined,
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertProject) => {
      const res = await apiRequest("POST", "/api/projects", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      toast({ title: "Project created successfully" });
      navigate("/projects");
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: InsertProject) => {
      const res = await apiRequest("PATCH", `/api/projects/${params.id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      queryClient.invalidateQueries({ queryKey: ["/api/projects", params.id] });
      toast({ title: "Project updated successfully" });
      navigate(`/projects/${params.id}`);
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const onSubmit = (data: InsertProject) => {
    if (isEdit) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  if (isEdit && loadingProject) {
    return (
      <div className="p-6 max-w-4xl mx-auto space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-[600px] w-full" />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate(isEdit ? `/projects/${params.id}` : "/projects")}
          data-testid="button-back"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-form-title">
            {isEdit ? "Edit Project" : "New Project"}
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {isEdit
              ? "Update project details and tracking information"
              : "Fill in the details to create a new project"}
          </p>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center gap-2 pb-3">
              <Settings className="h-4 w-4 text-muted-foreground" />
              <CardTitle className="text-sm font-semibold">General Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Project Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter project name" {...field} data-testid="input-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Brief description of the project"
                        {...field}
                        value={field.value || ""}
                        data-testid="input-description"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-status">
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {statusOptions.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="priority"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Priority</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-priority">
                            <SelectValue placeholder="Select priority" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {priorityOptions.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-category">
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {categoryOptions.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="owner"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Project Owner</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Jane Smith" {...field} value={field.value || ""} data-testid="input-owner" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="startDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Start Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} value={field.value || ""} data-testid="input-start-date" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="targetDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Target Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} value={field.value || ""} data-testid="input-target-date" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="ragStatus"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>RAG Status</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value || ""}>
                        <FormControl>
                          <SelectTrigger data-testid="select-rag-status">
                            <SelectValue placeholder="Select RAG status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {ragStatusOptions.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="wizardRequest"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Wizard Request</FormLabel>
                      <FormControl>
                        <Input placeholder="Request number or details" {...field} value={field.value || ""} data-testid="input-wizard-request" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="percentComplete"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between">
                      <FormLabel>Completion</FormLabel>
                      <span className="text-sm font-medium text-muted-foreground">
                        {field.value}%
                      </span>
                    </div>
                    <FormControl>
                      <Slider
                        min={0}
                        max={100}
                        step={5}
                        value={[field.value ?? 0]}
                        onValueChange={(v) => field.onChange(v[0])}
                        data-testid="slider-completion"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center gap-2 pb-3">
              <Building2 className="h-4 w-4 text-muted-foreground" />
              <CardTitle className="text-sm font-semibold">Organization & Strategy</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="businessUnit"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Business Unit</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Finance, IT, HR" {...field} value={field.value || ""} data-testid="input-business-unit" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="executiveSponsor"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Executive Sponsor</FormLabel>
                      <FormControl>
                        <Input placeholder="Name of executive sponsor" {...field} value={field.value || ""} data-testid="input-executive-sponsor" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="strategicPillar"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Strategic Pillar / Goal</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Digital Transformation, Cost Reduction" {...field} value={field.value || ""} data-testid="input-strategic-pillar" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="escalationNeeded"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between gap-3 rounded-md border p-3">
                    <div className="space-y-0.5">
                      <FormLabel className="flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4" />
                        Escalation Needed
                      </FormLabel>
                      <FormDescription className="text-xs">
                        Does this project need immediate leadership attention?
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        data-testid="switch-escalation-needed"
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center gap-2 pb-3">
              <Milestone className="h-4 w-4 text-muted-foreground" />
              <CardTitle className="text-sm font-semibold">Milestones</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="nextMilestone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Next Milestone</FormLabel>
                      <FormControl>
                        <Input placeholder="Next deliverable or checkpoint" {...field} value={field.value || ""} data-testid="input-next-milestone" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="nextMilestoneDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Next Milestone Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} value={field.value || ""} data-testid="input-next-milestone-date" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center gap-2 pb-3">
              <Users className="h-4 w-4 text-muted-foreground" />
              <CardTitle className="text-sm font-semibold">RACI Matrix</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="responsible"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Responsible</FormLabel>
                      <FormDescription className="text-xs">Who does the work</FormDescription>
                      <FormControl>
                        <Input placeholder="Name(s)" {...field} value={field.value || ""} data-testid="input-responsible" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="accountable"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Accountable</FormLabel>
                      <FormDescription className="text-xs">Who is ultimately answerable</FormDescription>
                      <FormControl>
                        <Input placeholder="Name" {...field} value={field.value || ""} data-testid="input-accountable" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="consulted"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Consulted</FormLabel>
                      <FormDescription className="text-xs">Who provides input</FormDescription>
                      <FormControl>
                        <Input placeholder="Name(s)" {...field} value={field.value || ""} data-testid="input-consulted" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="informed"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Informed</FormLabel>
                      <FormDescription className="text-xs">Who is kept up-to-date</FormDescription>
                      <FormControl>
                        <Input placeholder="Name(s)" {...field} value={field.value || ""} data-testid="input-informed" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center gap-2 pb-3">
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
              <CardTitle className="text-sm font-semibold">Leadership Decisions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="decisionNeeded"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Decision Needed from Leadership</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Describe what decision is needed..."
                        {...field}
                        value={field.value || ""}
                        data-testid="input-decision-needed"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="decisionType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Type of Decision</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value || ""}>
                        <FormControl>
                          <SelectTrigger data-testid="select-decision-type">
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {decisionTypeOptions.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="decisionDeadline"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Decision Deadline</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} value={field.value || ""} data-testid="input-decision-deadline" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center gap-2 pb-3">
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
              <CardTitle className="text-sm font-semibold">Impact & Savings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="hoursSaved"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Hours Saved</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="0"
                          {...field}
                          value={field.value ?? 0}
                          onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                          data-testid="input-hours-saved"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="dollarsSaved"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Dollars Saved ($)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="0"
                          {...field}
                          value={field.value ?? 0}
                          onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                          data-testid="input-dollars-saved"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="aiHoursSaved"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>AI Hours Saved</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="0"
                        {...field}
                        value={field.value ?? 0}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                        data-testid="input-ai-hours-saved"
                      />
                    </FormControl>
                    <FormDescription>Hours saved specifically through AI initiatives (tracked separately for company AI goals)</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="budgetAllocated"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Budget Allocated ($)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="0"
                          {...field}
                          value={field.value ?? 0}
                          onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                          data-testid="input-budget-allocated"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="actualSpend"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Actual Spend ($)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="0"
                          {...field}
                          value={field.value ?? 0}
                          onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                          data-testid="input-actual-spend"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="fteImpact"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>FTE Impact</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. 2.5 FTEs freed up" {...field} value={field.value || ""} data-testid="input-fte-impact" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="isAiInitiative"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between gap-3 rounded-md border p-3">
                    <div className="space-y-0.5">
                      <FormLabel className="flex items-center gap-2">
                        <Sparkles className="h-4 w-4" />
                        AI Initiative
                      </FormLabel>
                      <FormDescription className="text-xs">
                        Is this project an AI-powered initiative?
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        data-testid="switch-ai-initiative"
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="aiUseCase"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>AI Use Case Tracker</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Describe the AI use case, model type, or reference ID..."
                        {...field}
                        value={field.value || ""}
                        data-testid="input-ai-use-case"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center gap-2 pb-3">
              <Lightbulb className="h-4 w-4 text-muted-foreground" />
              <CardTitle className="text-sm font-semibold">1-3-1 Framework</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="challenge"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>1 Challenge</FormLabel>
                    <FormDescription className="text-xs">
                      What is the one core challenge?
                    </FormDescription>
                    <FormControl>
                      <Textarea
                        placeholder="Describe the core challenge..."
                        {...field}
                        value={field.value || ""}
                        data-testid="input-challenge"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="space-y-3">
                <FormField
                  control={form.control}
                  name="solution1"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Solution 1</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="First potential solution..."
                          {...field}
                          value={field.value || ""}
                          data-testid="input-solution1"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="solution2"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Solution 2</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Second potential solution..."
                          {...field}
                          value={field.value || ""}
                          data-testid="input-solution2"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="solution3"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Solution 3</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Third potential solution..."
                          {...field}
                          value={field.value || ""}
                          data-testid="input-solution3"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="recommendation"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>1 Recommendation</FormLabel>
                    <FormDescription className="text-xs">
                      What is your recommended solution?
                    </FormDescription>
                    <FormControl>
                      <Textarea
                        placeholder="Your recommendation and rationale..."
                        {...field}
                        value={field.value || ""}
                        data-testid="input-recommendation"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center gap-2 pb-3">
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
              <CardTitle className="text-sm font-semibold">Risks, Dependencies & Notes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="risks"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Risks if We Can't Move Forward</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="What are the risks if this project stalls or is blocked?"
                        {...field}
                        value={field.value || ""}
                        data-testid="input-risks"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="dependencies"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Dependencies</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="What does this project depend on? Other teams, systems, approvals..."
                        {...field}
                        value={field.value || ""}
                        data-testid="input-dependencies"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="lessonsLearned"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Lessons Learned</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="What worked well? What didn't?"
                        {...field}
                        value={field.value || ""}
                        data-testid="input-lessons-learned"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="documentationLink"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Documentation Link</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="URL to project charter, business case, or shared folder"
                        {...field}
                        value={field.value || ""}
                        data-testid="input-documentation-link"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Additional Notes</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Any additional notes or context..."
                        {...field}
                        value={field.value || ""}
                        data-testid="input-notes"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <div className="flex items-center justify-end gap-3 pb-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate(isEdit ? `/projects/${params.id}` : "/projects")}
              data-testid="button-cancel"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending} data-testid="button-save">
              <Save className="h-4 w-4 mr-2" />
              {isPending ? "Saving..." : isEdit ? "Update Project" : "Create Project"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
