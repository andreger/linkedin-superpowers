"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useTransition } from "react";
import {
  deployToGoogleSlides,
  runOutlineGeneration,
} from "../actions/presentation-actions";
import { DeletePresentationButton } from "./delete-presentation-button";
import type { PresentationRecord } from "../types";

const statusLabels: Record<string, string> = {
  pending: "Starting…",
  generating_outline: "Generating outline…",
  outline_ready: "Outline ready",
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

const primaryButtonClassName =
  "rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50";

export function PresentationDetail({
  presentation,
  googleConnected,
  styleLabel,
}: {
  presentation: PresentationRecord;
  googleConnected: boolean;
  styleLabel: string;
}) {
  const [isOutlinePending, startOutlineTransition] = useTransition();
  const [isDeployPending, startDeployTransition] = useTransition();
  const router = useRouter();
  const autoStartedRef = useRef(false);

  const isGenerating = inProgressStatuses.has(presentation.status);
  const hasOutline = Boolean(presentation.outline?.length);
  const canDeploy =
    hasOutline &&
    presentation.status !== "completed" &&
    !isGenerating &&
    !isDeployPending;

  useEffect(() => {
    if (presentation.status !== "pending" || autoStartedRef.current) return;
    autoStartedRef.current = true;

    startOutlineTransition(async () => {
      await runOutlineGeneration(presentation.id);
      router.refresh();
    });
  }, [presentation.id, presentation.status, router]);

  function handleRetryOutline() {
    startOutlineTransition(async () => {
      await runOutlineGeneration(presentation.id);
      router.refresh();
    });
  }

  function handleDeploy() {
    startDeployTransition(async () => {
      await deployToGoogleSlides(presentation.id);
      router.refresh();
    });
  }

  const outlineFailed = presentation.status === "failed" && !hasOutline;
  const deployFailed =
    presentation.status === "outline_ready" && presentation.errorMessage;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{presentation.title}</h1>
          <p className="mt-1 text-muted-foreground">{presentation.topic}</p>
          <p className="mt-1 text-sm text-muted-foreground">Style: {styleLabel}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-muted px-3 py-1 text-sm font-medium text-muted-foreground">
            {statusLabels[presentation.status] ?? presentation.status}
          </span>
          <DeletePresentationButton
            id={presentation.id}
            title={presentation.title}
          />
        </div>
      </div>

      {presentation.description && (
        <section>
          <h2 className="text-sm font-medium text-muted-foreground">
            Description
          </h2>
          <p className="mt-1">{presentation.description}</p>
        </section>
      )}

      {(isOutlinePending || presentation.status === "generating_outline") && (
        <div className="rounded-lg border border-primary/30 bg-primary/10 px-4 py-3 text-sm">
          Generating your outline…
        </div>
      )}

      {presentation.errorMessage && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-200">
          {presentation.errorMessage}
        </div>
      )}

      {outlineFailed && (
        <button
          type="button"
          onClick={handleRetryOutline}
          disabled={isOutlinePending || isGenerating}
          className={primaryButtonClassName}
        >
          {isOutlinePending ? "Generating…" : "Retry outline generation"}
        </button>
      )}

      {hasOutline && (
        <section>
          <h2 className="mb-3 text-lg font-medium">Outline</h2>
          <ol className="space-y-3">
            {presentation.outline!.map((section, i) => (
              <li
                key={i}
                className="rounded-lg border bg-card p-4 text-card-foreground"
              >
                <p className="font-medium">
                  {i + 1}. {section.title}
                </p>
                <ul className="mt-2 list-inside list-disc text-sm text-muted-foreground">
                  {section.bullets.map((bullet, j) => (
                    <li key={j}>{bullet}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </section>
      )}

      {canDeploy && (
        <div className="space-y-3">
          {!googleConnected && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/50 dark:text-amber-200">
              Connect your Google account to create slides.{" "}
              <a href="/api/google/auth" className="font-medium underline">
                Connect Google
              </a>
            </div>
          )}
          <button
            type="button"
            onClick={handleDeploy}
            disabled={isDeployPending || isGenerating || !googleConnected}
            className={primaryButtonClassName}
          >
            {isDeployPending || isGenerating
              ? "Creating in Google Slides…"
              : "Create in Google Slides"}
          </button>
        </div>
      )}

      {deployFailed && googleConnected && (
        <button
          type="button"
          onClick={handleDeploy}
          disabled={isDeployPending || isGenerating}
          className={primaryButtonClassName}
        >
          {isDeployPending || isGenerating
            ? "Creating in Google Slides…"
            : "Retry Google Slides creation"}
        </button>
      )}

      {presentation.googleSlidesUrl && (
        <a
          href={presentation.googleSlidesUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium shadow-xs hover:bg-accent hover:text-accent-foreground"
        >
          Open in Google Slides ↗
        </a>
      )}

      {presentation.slides && presentation.slides.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-medium">Slides</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {presentation.slides.map((slide, i) => (
              <article
                key={i}
                className="rounded-lg border bg-card p-4 text-card-foreground"
              >
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Slide {i + 1}
                </p>
                <h3 className="mt-1 font-medium">{slide.title}</h3>
                <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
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
