import Table from "cli-table3";
import { Idea } from "../core/idea";

function shortId(id: string): string {
  return id.length > 8 ? id.slice(0, 8) : id;
}

export function renderIdeasTable(ideas: Idea[]): string {
  const table = new Table({
    head: ["id", "title", "tags", "score", "updated"],
    colWidths: [10, 40, 20, 8, 22],
    wordWrap: true,
  });

  for (const idea of ideas) {
    const localUpdated = new Date(idea.updatedAt).toLocaleString();
    table.push([
      shortId(idea.id),
      idea.title,
      idea.tags.join(", "),
      idea.score.toFixed(2),
      localUpdated,
    ]);
  }

  return table.toString();
}
