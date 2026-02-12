import {
  type User, type InsertUser,
  type Project, type InsertProject,
  type Feedback, type InsertFeedback,
  type Decision, type InsertDecision,
  type LeadershipSupport, type InsertLeadershipSupport,
  type Blocker, type InsertBlocker,
  projects, users, projectFeedback, projectDecisions, projectLeadershipSupport, projectBlockers,
} from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  getAllProjects(): Promise<Project[]>;
  getProject(id: string): Promise<Project | undefined>;
  createProject(project: InsertProject): Promise<Project>;
  updateProject(id: string, project: Partial<InsertProject>): Promise<Project | undefined>;
  deleteProject(id: string): Promise<boolean>;

  getFeedbackByProject(projectId: string): Promise<Feedback[]>;
  getAllFeedback(): Promise<Feedback[]>;
  createFeedback(feedback: InsertFeedback): Promise<Feedback>;
  deleteFeedback(id: string): Promise<boolean>;

  getDecisionsByProject(projectId: string): Promise<Decision[]>;
  getAllDecisions(): Promise<Decision[]>;
  createDecision(decision: InsertDecision): Promise<Decision>;
  updateDecision(id: string, decision: Partial<InsertDecision>): Promise<Decision | undefined>;
  deleteDecision(id: string): Promise<boolean>;

  getLeadershipSupportByProject(projectId: string): Promise<LeadershipSupport[]>;
  getAllLeadershipSupport(): Promise<LeadershipSupport[]>;
  createLeadershipSupport(support: InsertLeadershipSupport): Promise<LeadershipSupport>;
  updateLeadershipSupport(id: string, support: Partial<InsertLeadershipSupport>): Promise<LeadershipSupport | undefined>;
  deleteLeadershipSupport(id: string): Promise<boolean>;

  getBlockersByProject(projectId: string): Promise<Blocker[]>;
  getAllBlockers(): Promise<Blocker[]>;
  createBlocker(blocker: InsertBlocker): Promise<Blocker>;
  updateBlocker(id: string, blocker: Partial<InsertBlocker>): Promise<Blocker | undefined>;
  deleteBlocker(id: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getAllProjects(): Promise<Project[]> {
    return db.select().from(projects).orderBy(projects.createdAt);
  }

  async getProject(id: string): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project;
  }

  async createProject(project: InsertProject): Promise<Project> {
    const [created] = await db.insert(projects).values(project).returning();
    return created;
  }

  async updateProject(id: string, project: Partial<InsertProject>): Promise<Project | undefined> {
    const [updated] = await db
      .update(projects)
      .set(project)
      .where(eq(projects.id, id))
      .returning();
    return updated;
  }

  async deleteProject(id: string): Promise<boolean> {
    const result = await db.delete(projects).where(eq(projects.id, id)).returning();
    return result.length > 0;
  }

  async getFeedbackByProject(projectId: string): Promise<Feedback[]> {
    return db.select().from(projectFeedback).where(eq(projectFeedback.projectId, projectId)).orderBy(projectFeedback.createdAt);
  }

  async getAllFeedback(): Promise<Feedback[]> {
    return db.select().from(projectFeedback).orderBy(projectFeedback.createdAt);
  }

  async createFeedback(feedback: InsertFeedback): Promise<Feedback> {
    const [created] = await db.insert(projectFeedback).values(feedback).returning();
    return created;
  }

  async deleteFeedback(id: string): Promise<boolean> {
    const result = await db.delete(projectFeedback).where(eq(projectFeedback.id, id)).returning();
    return result.length > 0;
  }

  async getDecisionsByProject(projectId: string): Promise<Decision[]> {
    return db.select().from(projectDecisions).where(eq(projectDecisions.projectId, projectId)).orderBy(projectDecisions.createdAt);
  }

  async getAllDecisions(): Promise<Decision[]> {
    return db.select().from(projectDecisions).orderBy(projectDecisions.createdAt);
  }

  async createDecision(decision: InsertDecision): Promise<Decision> {
    const [created] = await db.insert(projectDecisions).values(decision).returning();
    return created;
  }

  async updateDecision(id: string, decision: Partial<InsertDecision>): Promise<Decision | undefined> {
    const [updated] = await db.update(projectDecisions).set(decision).where(eq(projectDecisions.id, id)).returning();
    return updated;
  }

  async deleteDecision(id: string): Promise<boolean> {
    const result = await db.delete(projectDecisions).where(eq(projectDecisions.id, id)).returning();
    return result.length > 0;
  }

  async getLeadershipSupportByProject(projectId: string): Promise<LeadershipSupport[]> {
    return db.select().from(projectLeadershipSupport).where(eq(projectLeadershipSupport.projectId, projectId)).orderBy(projectLeadershipSupport.createdAt);
  }

  async getAllLeadershipSupport(): Promise<LeadershipSupport[]> {
    return db.select().from(projectLeadershipSupport).orderBy(projectLeadershipSupport.createdAt);
  }

  async createLeadershipSupport(support: InsertLeadershipSupport): Promise<LeadershipSupport> {
    const [created] = await db.insert(projectLeadershipSupport).values(support).returning();
    return created;
  }

  async updateLeadershipSupport(id: string, support: Partial<InsertLeadershipSupport>): Promise<LeadershipSupport | undefined> {
    const [updated] = await db.update(projectLeadershipSupport).set(support).where(eq(projectLeadershipSupport.id, id)).returning();
    return updated;
  }

  async deleteLeadershipSupport(id: string): Promise<boolean> {
    const result = await db.delete(projectLeadershipSupport).where(eq(projectLeadershipSupport.id, id)).returning();
    return result.length > 0;
  }

  async getBlockersByProject(projectId: string): Promise<Blocker[]> {
    return db.select().from(projectBlockers).where(eq(projectBlockers.projectId, projectId)).orderBy(projectBlockers.createdAt);
  }

  async getAllBlockers(): Promise<Blocker[]> {
    return db.select().from(projectBlockers).orderBy(projectBlockers.createdAt);
  }

  async createBlocker(blocker: InsertBlocker): Promise<Blocker> {
    const [created] = await db.insert(projectBlockers).values(blocker).returning();
    return created;
  }

  async updateBlocker(id: string, blocker: Partial<InsertBlocker>): Promise<Blocker | undefined> {
    const [updated] = await db.update(projectBlockers).set(blocker).where(eq(projectBlockers.id, id)).returning();
    return updated;
  }

  async deleteBlocker(id: string): Promise<boolean> {
    const result = await db.delete(projectBlockers).where(eq(projectBlockers.id, id)).returning();
    return result.length > 0;
  }
}

export const storage = new DatabaseStorage();
