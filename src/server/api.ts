import type { Express, Request, Response } from "express";
import { createIdea, listIdeas, updateIdea } from "../db/index";
import type { IdeaInput } from "../core/idea";
import { normalizeTagKey } from "../core/idea";

function sendError(res: Response, status: number, message: string): void {
  res.status(status).json({ error: message });
}

function parseNumber(value: unknown, field: string): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    throw new Error(`${field} must be a number`);
  }
  return parsed;
}

function buildCreateInput(body: Record<string, unknown>): IdeaInput {
  const title = String(body.title ?? "").trim();
  if (!title) {
    throw new Error("Title is required");
  }

  return {
    title,
    description: body.description ? String(body.description) : null,
    tags: body.tags as string[] | string | undefined,
    reach: parseNumber(body.reach, "reach"),
    impact: parseNumber(body.impact, "impact"),
    confidence: parseNumber(body.confidence, "confidence"),
    effort: parseNumber(body.effort, "effort"),
  };
}

function buildPatch(body: Record<string, unknown>): Partial<IdeaInput> {
  const patch: Partial<IdeaInput> = {};

  if ("title" in body) {
    patch.title = String(body.title ?? "").trim();
  }
  if ("description" in body) {
    patch.description = body.description ? String(body.description) : null;
  }
  if ("tags" in body) {
    patch.tags = body.tags as string[] | string | undefined;
  }
  if ("reach" in body) {
    patch.reach = parseNumber(body.reach, "reach");
  }
  if ("impact" in body) {
    patch.impact = parseNumber(body.impact, "impact");
  }
  if ("confidence" in body) {
    patch.confidence = parseNumber(body.confidence, "confidence");
  }
  if ("effort" in body) {
    patch.effort = parseNumber(body.effort, "effort");
  }

  return patch;
}

export function registerApi(app: Express): void {
  app.get("/api/ideas", (req: Request, res: Response) => {
    const ideas = listIdeas();
    const query = typeof req.query.q === "string" ? req.query.q : "";
    const rawTags = req.query.tags;

    const terms = query
      .trim()
      .split(/\s+/)
      .map((term) => term.toLowerCase())
      .filter(Boolean);

    const selectedTags = ((): string[] => {
      if (typeof rawTags === "string") {
        return rawTags
          .split(",")
          .map((tag) => normalizeTagKey(tag))
          .filter(Boolean);
      }
      if (Array.isArray(rawTags)) {
        return rawTags.map((tag) => normalizeTagKey(String(tag))).filter(Boolean);
      }
      return [];
    })();

    const filtered = ideas.filter((idea) => {
      const tags = idea.tags.map((tag) => normalizeTagKey(tag));

      if (selectedTags.length > 0) {
        const matchesTags = selectedTags.every((tag) => tags.includes(tag));
        if (!matchesTags) return false;
      }

      if (terms.length === 0) return true;

      const haystack = `${idea.title} ${idea.description ?? ""} ${idea.tags.join(" ")}`.toLowerCase();
      return terms.every((term) => haystack.includes(term));
    });

    res.json(filtered);
  });

  app.post("/api/ideas", (req: Request, res: Response) => {
    try {
      const input = buildCreateInput(req.body ?? {});
      const idea = createIdea(input);
      res.status(201).json(idea);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Invalid input";
      sendError(res, 400, message);
    }
  });

  app.patch("/api/ideas/:id", (req: Request, res: Response) => {
    try {
      const patch = buildPatch(req.body ?? {});
      if (Object.keys(patch).length === 0) {
        sendError(res, 400, "No fields provided");
        return;
      }

      const updated = updateIdea(req.params.id, patch);
      if (!updated) {
        sendError(res, 404, "Idea not found");
        return;
      }
      res.json(updated);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Invalid input";
      sendError(res, 400, message);
    }
  });
}
