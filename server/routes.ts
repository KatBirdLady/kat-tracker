import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertProjectSchema, insertFeedbackSchema, insertDecisionSchema, insertLeadershipSupportSchema, insertBlockerSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get("/api/projects", async (_req, res) => {
    try {
      const projects = await storage.getAllProjects();
      res.json(projects);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch projects" });
    }
  });

  app.get("/api/projects/:id", async (req, res) => {
    try {
      const project = await storage.getProject(req.params.id);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      res.json(project);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch project" });
    }
  });

  app.post("/api/projects", async (req, res) => {
    try {
      const parsed = insertProjectSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid project data", errors: parsed.error.errors });
      }
      const project = await storage.createProject(parsed.data);
      res.status(201).json(project);
    } catch (error) {
      res.status(500).json({ message: "Failed to create project" });
    }
  });

  app.patch("/api/projects/:id", async (req, res) => {
    try {
      const existing = await storage.getProject(req.params.id);
      if (!existing) {
        return res.status(404).json({ message: "Project not found" });
      }
      const parsed = insertProjectSchema.partial().safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid project data", errors: parsed.error.errors });
      }
      const cleanData: Record<string, any> = {};
      for (const [key, value] of Object.entries(parsed.data)) {
        cleanData[key] = value === "" ? null : value;
      }
      const updated = await storage.updateProject(req.params.id, cleanData);
      res.json(updated);
    } catch (error) {
      res.status(500).json({ message: "Failed to update project" });
    }
  });

  app.delete("/api/projects/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteProject(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Project not found" });
      }
      res.json({ message: "Project deleted" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete project" });
    }
  });

  // Feedback routes
  app.get("/api/projects/:id/feedback", async (req, res) => {
    try {
      const feedback = await storage.getFeedbackByProject(req.params.id);
      res.json(feedback);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch feedback" });
    }
  });

  app.get("/api/feedback", async (_req, res) => {
    try {
      const feedback = await storage.getAllFeedback();
      res.json(feedback);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch feedback" });
    }
  });

  app.post("/api/projects/:id/feedback", async (req, res) => {
    try {
      const project = await storage.getProject(req.params.id);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      const parsed = insertFeedbackSchema.safeParse({
        ...req.body,
        projectId: req.params.id,
      });
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid feedback data", errors: parsed.error.errors });
      }
      const feedback = await storage.createFeedback(parsed.data);
      res.status(201).json(feedback);
    } catch (error) {
      res.status(500).json({ message: "Failed to create feedback" });
    }
  });

  app.delete("/api/feedback/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteFeedback(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Feedback not found" });
      }
      res.json({ message: "Feedback deleted" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete feedback" });
    }
  });

  // Decision gates routes
  app.get("/api/projects/:id/decisions", async (req, res) => {
    try {
      const decisions = await storage.getDecisionsByProject(req.params.id);
      res.json(decisions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch decisions" });
    }
  });

  app.get("/api/decisions", async (_req, res) => {
    try {
      const decisions = await storage.getAllDecisions();
      res.json(decisions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch decisions" });
    }
  });

  app.post("/api/projects/:id/decisions", async (req, res) => {
    try {
      const project = await storage.getProject(req.params.id);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      const parsed = insertDecisionSchema.safeParse({
        ...req.body,
        projectId: req.params.id,
      });
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid decision data", errors: parsed.error.errors });
      }
      const decision = await storage.createDecision(parsed.data);
      res.status(201).json(decision);
    } catch (error) {
      res.status(500).json({ message: "Failed to create decision" });
    }
  });

  app.patch("/api/decisions/:id", async (req, res) => {
    try {
      const parsed = insertDecisionSchema.partial().safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid decision data", errors: parsed.error.errors });
      }
      const updated = await storage.updateDecision(req.params.id, parsed.data);
      if (!updated) {
        return res.status(404).json({ message: "Decision not found" });
      }
      res.json(updated);
    } catch (error) {
      res.status(500).json({ message: "Failed to update decision" });
    }
  });

  app.delete("/api/decisions/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteDecision(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Decision not found" });
      }
      res.json({ message: "Decision deleted" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete decision" });
    }
  });

  // Leadership support routes
  app.get("/api/projects/:id/leadership-support", async (req, res) => {
    try {
      const support = await storage.getLeadershipSupportByProject(req.params.id);
      res.json(support);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch leadership support" });
    }
  });

  app.get("/api/leadership-support", async (_req, res) => {
    try {
      const support = await storage.getAllLeadershipSupport();
      res.json(support);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch leadership support" });
    }
  });

  app.post("/api/projects/:id/leadership-support", async (req, res) => {
    try {
      const project = await storage.getProject(req.params.id);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      const parsed = insertLeadershipSupportSchema.safeParse({
        ...req.body,
        projectId: req.params.id,
      });
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid leadership support data", errors: parsed.error.errors });
      }
      const support = await storage.createLeadershipSupport(parsed.data);
      res.status(201).json(support);
    } catch (error) {
      res.status(500).json({ message: "Failed to create leadership support" });
    }
  });

  app.patch("/api/leadership-support/:id", async (req, res) => {
    try {
      const parsed = insertLeadershipSupportSchema.partial().safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid leadership support data", errors: parsed.error.errors });
      }
      const updated = await storage.updateLeadershipSupport(req.params.id, parsed.data);
      if (!updated) {
        return res.status(404).json({ message: "Leadership support not found" });
      }
      res.json(updated);
    } catch (error) {
      res.status(500).json({ message: "Failed to update leadership support" });
    }
  });

  app.delete("/api/leadership-support/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteLeadershipSupport(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Leadership support not found" });
      }
      res.json({ message: "Leadership support deleted" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete leadership support" });
    }
  });

  // Blocker routes
  app.get("/api/projects/:id/blockers", async (req, res) => {
    try {
      const blockers = await storage.getBlockersByProject(req.params.id);
      res.json(blockers);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch blockers" });
    }
  });

  app.get("/api/blockers", async (_req, res) => {
    try {
      const blockers = await storage.getAllBlockers();
      res.json(blockers);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch blockers" });
    }
  });

  app.post("/api/projects/:id/blockers", async (req, res) => {
    try {
      const project = await storage.getProject(req.params.id);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      const parsed = insertBlockerSchema.safeParse({
        ...req.body,
        projectId: req.params.id,
      });
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid blocker data", errors: parsed.error.errors });
      }
      const blocker = await storage.createBlocker(parsed.data);
      res.status(201).json(blocker);
    } catch (error) {
      res.status(500).json({ message: "Failed to create blocker" });
    }
  });

  app.patch("/api/blockers/:id", async (req, res) => {
    try {
      const parsed = insertBlockerSchema.partial().safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid blocker data", errors: parsed.error.errors });
      }
      const updated = await storage.updateBlocker(req.params.id, parsed.data);
      if (!updated) {
        return res.status(404).json({ message: "Blocker not found" });
      }
      res.json(updated);
    } catch (error) {
      res.status(500).json({ message: "Failed to update blocker" });
    }
  });

  app.delete("/api/blockers/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteBlocker(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Blocker not found" });
      }
      res.json({ message: "Blocker deleted" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete blocker" });
    }
  });

  return httpServer;
}
