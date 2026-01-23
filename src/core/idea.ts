export type Idea = {
  id: string;
  title: string;
  description: string | null;
  tags: string[];
  reach: number;
  impact: number;
  confidence: number;
  effort: number;
  score: number;
  createdAt: string;
  updatedAt: string;
};

export type IdeaInput = {
  title: string;
  description?: string | null;
  tags?: string[] | string;
  reach: number;
  impact: number;
  confidence: number;
  effort: number;
};

export function normalizeTags(input?: string[] | string | null): string[] {
  if (!input) return [];
  if (Array.isArray(input)) {
    return input.map((t) => t.trim()).filter(Boolean);
  }
  return input
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
}

export function tagsToStorage(tags: string[]): string {
  return JSON.stringify(tags);
}

export function tagsFromStorage(value: string | null): string[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) return parsed.map(String);
    return [];
  } catch {
    return [];
  }
}

export function validateIdeaInput(input: IdeaInput): void {
  if (!input.title || input.title.trim().length === 0) {
    throw new Error("Title is required");
  }
  const values = [input.reach, input.impact, input.confidence, input.effort];
  for (const v of values) {
    if (!Number.isInteger(v) || v < 1 || v > 5) {
      throw new Error("RICE values must be integers between 1 and 5");
    }
  }
}
