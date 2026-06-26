"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { runPresentationGeneration } from "../actions/presentation-actions";
import type { PresentationRecord } from "../types";

const statusLabels: Record<string, string> = {
  pending: "Ready to generate",
  generating_outline: "Generating outline…",
  generating_slides: "Generating slides…",
  creating_google_slides: "Creating Google Slides…",
  completed: "Completed",
  failed: "Failed",
};

const inProgressStatuses = new Set([
  "generating_outline",
  "generating_slides",
  "creating_google_slides",
]);

export function PresentationDetail({
  presentation,
  googleConnected,
}: {
  presentation: PresentationRecord;
  googleConnected: boolean;
}) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const isGenerating = inProgressStatuses.has(presentation.status);

  function handleGenerate() {
    startTransition(async () => {
      await runPresentationGeneration(presentation.id);
      router.refresh();
    });
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900">
            {presentation.title}
          </h1>
          <p className="mt-1 text-zinc-600">{presentation.topic}</p>
        </div>
        <span className="rounded-full bg-zinc-100 px-3 py-1 text-sm font-medium text-zinc-700">
          {statusLabels[presentation.status] ?? presentation.status}
        </span>
      </div>

      {presentation.description && (
        <section>
          <h2 className="text-sm font-medium text-zinc-500">Description</h2>
          <p className="mt-1 text-zinc-800">{presentation.description}</p>
        </section>
      )}

      {!googleConnected && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Connect your Google account before generating slides.{" "}
          <a href="/api/google/auth" className="font-medium underline">
            Connect Google
          </a>
        </div>
      )}

      {presentation.errorMessage && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {presentation.errorMessage}
        </div>
      )}

      {(presentation.status === "pending" || presentation.status === "failed") && (
        <button
          type="button"
          onClick={handleGenerate}
          disabled={isPending || isGenerating || !googleConnected}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending || isGenerating ? "Generating…" : "Generate presentation"}
        </button>
      )}

      {presentation.googleSlidesUrl && (
        <a
          href={presentation.googleSlidesUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-50"
        >
          Open in Google Slides ↗
        </a>
      )}

      {presentation.outline && presentation.outline.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-medium text-zinc-900">Outline</h2>
          <ol className="space-y-3">
            {presentation.outline.map((section, i) => (
              <li
                key={i}
                className="rounded-lg border border-zinc-200 bg-white p-4"
              >
                <p className="font-medium text-zinc-900">
                  {i + 1}. {section.title}
                </p>
                <ul className="mt-2 list-inside list-disc text-sm text-zinc-600">
                  {section.bullets.map((bullet, j) => (
                    <li key={j}>{bullet}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </section>
      )}

      {presentation.slides && presentation.slides.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-medium text-zinc-900">Slides</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {presentation.slides.map((slide, i) => (
              <article
                key={i}
                className="rounded-lg border border-zinc-200 bg-white p-4"
              >
                <p className="text-xs font-medium uppercase tracking-wide text-zinc-400">
                  Slide {i + 1}
                </p>
                <h3 className="mt-1 font-medium text-zinc-900">{slide.title}</h3>
                <ul className="mt-2 space-y-1 text-sm text-zinc-600">
                  {slide.bullets.map((bullet, j) => (
                    <li key={j}>• {bullet}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
