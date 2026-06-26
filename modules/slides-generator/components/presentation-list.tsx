import Link from "next/link";
import type { PresentationRecord } from "../types";

const statusLabels: Record<string, string> = {
  pending: "Pending",
  generating_outline: "Generating outline",
  generating_slides: "Generating slides",
  creating_google_slides: "Creating Google Slides",
  completed: "Completed",
  failed: "Failed",
};

const statusColors: Record<string, string> = {
  pending: "bg-zinc-100 text-zinc-700",
  generating_outline: "bg-amber-100 text-amber-800",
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
      <div className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50 p-12 text-center">
        <p className="text-zinc-600">No presentations yet.</p>
        <Link
          href="/modules/slides-generator/new"
          className="mt-4 inline-block text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          Create your first presentation →
        </Link>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white">
      {presentations.map((p) => (
        <li key={p.id}>
          <Link
            href={`/modules/slides-generator/${p.id}`}
            className="flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-zinc-50"
          >
            <div className="min-w-0">
              <p className="truncate font-medium text-zinc-900">{p.title}</p>
              <p className="truncate text-sm text-zinc-500">{p.topic}</p>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColors[p.status] ?? statusColors.pending}`}
              >
                {statusLabels[p.status] ?? p.status}
              </span>
              <time className="text-xs text-zinc-400">
                {p.createdAt.toLocaleDateString()}
              </time>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
