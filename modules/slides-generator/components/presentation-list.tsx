import Link from "next/link";
import { DeletePresentationButton } from "./delete-presentation-button";
import type { PresentationRecord } from "../types";

const statusLabels: Record<string, string> = {
  pending: "Pending",
  generating_outline: "Generating outline",
  outline_ready: "Outline ready",
  generating_slides: "Generating slides",
  creating_google_slides: "Creating Google Slides",
  completed: "Completed",
  failed: "Failed",
};

const statusColors: Record<string, string> = {
  pending: "bg-muted text-muted-foreground",
  generating_outline: "bg-amber-100 text-amber-800",
  outline_ready: "bg-sky-100 text-sky-800",
  generating_slides: "bg-amber-100 text-amber-800",
  creating_google_slides: "bg-amber-100 text-amber-800",
  completed: "bg-emerald-100 text-emerald-800",
  failed: "bg-red-100 text-red-800",
};

export function PresentationList({
  presentations,
}: {
  presentations: PresentationRecord[];
}) {
  if (presentations.length === 0) {
    return (
      <div className="rounded-xl border border-dashed bg-muted/50 p-12 text-center">
        <p className="text-muted-foreground">No presentations yet.</p>
        <Link
          href="/modules/slides-generator/new"
          className="mt-4 inline-block text-sm font-medium text-primary hover:text-primary/90"
        >
          Create your first presentation →
        </Link>
      </div>
    );
  }

  return (
    <ul className="divide-y rounded-xl border bg-card text-card-foreground">
      {presentations.map((p) => (
        <li key={p.id} className="flex items-center gap-2 px-5 py-4">
          <Link
            href={`/modules/slides-generator/${p.id}`}
            className="flex min-w-0 flex-1 items-center justify-between gap-4 transition-colors hover:text-primary"
          >
            <div className="min-w-0">
              <p className="truncate font-medium">{p.title}</p>
              <p className="truncate text-sm text-muted-foreground">{p.topic}</p>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColors[p.status] ?? statusColors.pending}`}
              >
                {statusLabels[p.status] ?? p.status}
              </span>
              <time className="text-xs text-muted-foreground">
                {p.createdAt.toLocaleDateString()}
              </time>
            </div>
          </Link>
          <DeletePresentationButton
            id={p.id}
            title={p.title}
            label="Delete"
            className="shrink-0 rounded-lg border border-red-200 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/50"
          />
        </li>
      ))}
    </ul>
  );
}
