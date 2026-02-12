import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const statusEnum = pgEnum("project_status", [
  "not_started",
  "in_progress",
  "on_hold",
  "completed",
  "cancelled",
]);

export const priorityEnum = pgEnum("project_priority", [
  "low",
  "medium",
  "high",
  "critical",
]);

export const decisionTypeEnum = pgEnum("decision_type", [
  "budget_approval",
  "resource_allocation",
  "strategic_direction",
  "vendor_selection",
  "timeline_change",
  "scope_change",
  "risk_acceptance",
  "policy_change",
  "other",
]);

export const categoryEnum = pgEnum("project_category", [
  "operations",
  "technology",
  "marketing",
  "finance",
  "hr",
  "compliance",
  "strategy",
  "customer_experience",
  "other",
]);

export const ragStatusEnum = pgEnum("rag_status", [
  "green",
  "amber",
  "red",
]);

export const feedbackTypeEnum = pgEnum("feedback_type", [
  "user_feedback",
  "survey",
  "stakeholder",
  "customer",
  "team",
  "executive",
  "other",
]);

export const feedbackSentimentEnum = pgEnum("feedback_sentiment", [
  "positive",
  "neutral",
  "negative",
]);

export const decisionStatusEnum = pgEnum("decision_status", [
  "pending",
  "approved",
  "rejected",
  "deferred",
  "in_review",
]);

export const supportStatusEnum = pgEnum("support_status", [
  "requested",
  "in_progress",
  "received",
  "declined",
  "pending",
]);

export const supportUrgencyEnum = pgEnum("support_urgency", [
  "low",
  "medium",
  "high",
  "critical",
]);

export const blockerSeverityEnum = pgEnum("blocker_severity", [
  "low",
  "medium",
  "high",
  "critical",
]);

export const blockerStatusEnum = pgEnum("blocker_status", [
  "active",
  "mitigated",
  "resolved",
  "escalated",
]);

export const projects = pgTable("projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  status: statusEnum("status").notNull().default("not_started"),
  priority: priorityEnum("priority").notNull().default("medium"),
  category: categoryEnum("category").notNull().default("other"),

  responsible: text("responsible"),
  accountable: text("accountable"),
  consulted: text("consulted"),
  informed: text("informed"),

  decisionNeeded: text("decision_needed"),
  decisionType: decisionTypeEnum("decision_type"),
  decisionDeadline: text("decision_deadline"),

  hoursSaved: integer("hours_saved"),
  dollarsSaved: integer("dollars_saved"),
  aiHoursSaved: integer("ai_hours_saved"),

  isAiInitiative: boolean("is_ai_initiative").notNull().default(false),

  challenge: text("challenge"),
  solution1: text("solution_1"),
  solution2: text("solution_2"),
  solution3: text("solution_3"),
  recommendation: text("recommendation"),

  risks: text("risks"),
  dependencies: text("dependencies"),

  owner: text("owner"),
  startDate: text("start_date"),
  targetDate: text("target_date"),
  percentComplete: integer("percent_complete").notNull().default(0),
  notes: text("notes"),

  wizardRequest: text("wizard_request"),
  aiUseCase: text("ai_use_case"),
  businessUnit: text("business_unit"),
  executiveSponsor: text("executive_sponsor"),
  budgetAllocated: integer("budget_allocated"),
  actualSpend: integer("actual_spend"),
  fteImpact: text("fte_impact"),
  strategicPillar: text("strategic_pillar"),
  nextMilestone: text("next_milestone"),
  nextMilestoneDate: text("next_milestone_date"),
  escalationNeeded: boolean("escalation_needed").notNull().default(false),
  ragStatus: ragStatusEnum("rag_status"),
  lessonsLearned: text("lessons_learned"),
  documentationLink: text("documentation_link"),

  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertProjectSchema = createInsertSchema(projects).omit({
  id: true,
  createdAt: true,
});

export type InsertProject = z.infer<typeof insertProjectSchema>;
export type Project = typeof projects.$inferSelect;

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const projectFeedback = pgTable("project_feedback", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull(),
  feedbackType: feedbackTypeEnum("feedback_type").notNull().default("other"),
  sentiment: feedbackSentimentEnum("sentiment").notNull().default("neutral"),
  source: text("source"),
  feedback: text("feedback").notNull(),
  dateReceived: text("date_received"),
  actionTaken: text("action_taken"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertFeedbackSchema = createInsertSchema(projectFeedback).omit({
  id: true,
  createdAt: true,
});

export type InsertFeedback = z.infer<typeof insertFeedbackSchema>;
export type Feedback = typeof projectFeedback.$inferSelect;

export const projectDecisions = pgTable("project_decisions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  decisionType: decisionTypeEnum("decision_type").notNull().default("other"),
  status: decisionStatusEnum("status").notNull().default("pending"),
  decisionMaker: text("decision_maker"),
  deadline: text("deadline"),
  dateDecided: text("date_decided"),
  outcome: text("outcome"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertDecisionSchema = createInsertSchema(projectDecisions).omit({
  id: true,
  createdAt: true,
});

export type InsertDecision = z.infer<typeof insertDecisionSchema>;
export type Decision = typeof projectDecisions.$inferSelect;

export const projectLeadershipSupport = pgTable("project_leadership_support", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull(),
  leader: text("leader").notNull(),
  supportNeeded: text("support_needed").notNull(),
  status: supportStatusEnum("status").notNull().default("requested"),
  urgency: supportUrgencyEnum("urgency").notNull().default("medium"),
  dateRequested: text("date_requested"),
  dateResolved: text("date_resolved"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertLeadershipSupportSchema = createInsertSchema(projectLeadershipSupport).omit({
  id: true,
  createdAt: true,
});

export type InsertLeadershipSupport = z.infer<typeof insertLeadershipSupportSchema>;
export type LeadershipSupport = typeof projectLeadershipSupport.$inferSelect;

export const projectBlockers = pgTable("project_blockers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  severity: blockerSeverityEnum("severity").notNull().default("medium"),
  status: blockerStatusEnum("status").notNull().default("active"),
  owner: text("owner"),
  dateIdentified: text("date_identified"),
  dateResolved: text("date_resolved"),
  resolution: text("resolution"),
  impact: text("impact"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertBlockerSchema = createInsertSchema(projectBlockers).omit({
  id: true,
  createdAt: true,
});

export type InsertBlocker = z.infer<typeof insertBlockerSchema>;
export type Blocker = typeof projectBlockers.$inferSelect;
