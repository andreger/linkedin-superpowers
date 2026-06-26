"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { getSlideImageUrl } from "@/lib/presentation-image-url";
import {
  deleteOutlineSection,
  generateSlideImage,
  updateOutlineSection,
} from "../actions/presentation-actions";
import type { OutlineSection } from "../types";

const inputClassName =
  "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-xs transition-colors focus-visible:border-ring focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50";

const secondaryButtonClassName =
  "rounded-lg border bg-background px-3 py-1.5 text-sm font-medium shadow-xs hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50";

const destructiveButtonClassName =
  "rounded-lg border border-red-200 bg-background px-3 py-1.5 text-sm font-medium text-red-700 shadow-xs hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/50";

const primaryButtonClassName =
  "rounded-lg bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50";

function ImageGenerateDialog({
  presentationId,
  index,
  section,
  disabled,
}: {
  presentationId: number;
  index: number;
  section: OutlineSection;
  disabled: boolean;
}) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [prompt, setPrompt] = useState(section.imageSuggestion ?? "");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!dialogRef.current?.open) {
      setPrompt(section.imageSuggestion ?? "");
      setError(null);
    }
  }, [section.imageSuggestion]);

  function openDialog() {
    setPrompt(section.imageSuggestion ?? "");
    setError(null);
    dialogRef.current?.showModal();
  }

  function closeDialog() {
    if (!isPending) {
      dialogRef.current?.close();
    }
  }

  function handleGenerate() {
    setError(null);
    startTransition(async () => {
      const result = await generateSlideImage(presentationId, index, prompt);
      if (result.error) {
        setError(result.error);
        return;
      }
      closeDialog();
      router.refresh();
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={openDialog}
        disabled={disabled || isPending}
        className={secondaryButtonClassName}
      >
        {section.imagePath ? "Regenerate image" : "Create image"}
      </button>

      <dialog
        ref={dialogRef}
        className="fixed top-1/2 left-1/2 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-lg border bg-background p-6 text-foreground shadow-lg backdrop:bg-black/50 open:animate-in open:fade-in-0 open:zoom-in-95"
        onCancel={(event) => {
          if (isPending) event.preventDefault();
        }}
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <h2 className="text-lg font-semibold">
              Generate image for slide {index + 1}
            </h2>
            <p className="text-sm text-muted-foreground">
              Describe the image you want. The suggestion below was generated
              from your outline.
            </p>
          </div>

          <div>
            <label
              htmlFor={`image-prompt-${index}`}
              className="mb-1.5 block text-sm font-medium"
            >
              Image prompt
            </label>
            <textarea
              id={`image-prompt-${index}`}
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              disabled={isPending}
              rows={5}
              className={inputClassName}
              placeholder="Describe the image to generate…"
            />
          </div>

          {error && (
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          )}

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={closeDialog}
              disabled={isPending}
              className={secondaryButtonClassName}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleGenerate}
              disabled={isPending || !prompt.trim()}
              className={primaryButtonClassName}
            >
              {isPending ? "Generating…" : "Generate"}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}

function OutlineSectionCard({
  presentationId,
  index,
  section,
  disabled,
}: {
  presentationId: number;
  index: number;
  section: OutlineSection;
  disabled: boolean;
}) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(section.title);
  const [bulletsText, setBulletsText] = useState(section.bullets.join("\n"));
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!isEditing) {
      setTitle(section.title);
      setBulletsText(section.bullets.join("\n"));
    }
  }, [section, isEditing]);

  function resetForm() {
    setTitle(section.title);
    setBulletsText(section.bullets.join("\n"));
    setError(null);
  }

  function handleCancelEdit() {
    resetForm();
    setIsEditing(false);
  }

  function handleSave() {
    setError(null);
    startTransition(async () => {
      const result = await updateOutlineSection(presentationId, index, {
        title,
        bullets: bulletsText.split("\n"),
        imageSuggestion: section.imageSuggestion,
        imagePath: section.imagePath,
      });

      if (result.error) {
        setError(result.error);
        return;
      }

      setIsEditing(false);
      router.refresh();
    });
  }

  function openDeleteDialog() {
    dialogRef.current?.showModal();
  }

  function closeDeleteDialog() {
    dialogRef.current?.close();
  }

  function handleDelete() {
    setError(null);
    closeDeleteDialog();
    startTransition(async () => {
      const result = await deleteOutlineSection(presentationId, index);
      if (result.error) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  }

  if (isEditing) {
    return (
      <li className="rounded-lg border bg-card p-4 text-card-foreground">
        <div className="space-y-3">
          <div>
            <label
              htmlFor={`outline-title-${index}`}
              className="mb-1.5 block text-sm font-medium"
            >
              Slide {index + 1} title
            </label>
            <input
              id={`outline-title-${index}`}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              disabled={isPending}
              className={inputClassName}
            />
          </div>
          <div>
            <label
              htmlFor={`outline-bullets-${index}`}
              className="mb-1.5 block text-sm font-medium"
            >
              Bullets{" "}
              <span className="font-normal text-muted-foreground">
                (one per line)
              </span>
            </label>
            <textarea
              id={`outline-bullets-${index}`}
              value={bulletsText}
              onChange={(event) => setBulletsText(event.target.value)}
              disabled={isPending}
              rows={4}
              className={inputClassName}
            />
          </div>
          {error && (
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          )}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleSave}
              disabled={isPending}
              className={primaryButtonClassName}
            >
              {isPending ? "Saving…" : "Save"}
            </button>
            <button
              type="button"
              onClick={handleCancelEdit}
              disabled={isPending}
              className={secondaryButtonClassName}
            >
              Cancel
            </button>
          </div>
        </div>
      </li>
    );
  }

  const imageUrl = section.imagePath
    ? `${getSlideImageUrl(presentationId, index)}?v=${encodeURIComponent(section.imagePath)}`
    : null;

  return (
    <li className="rounded-lg border bg-card p-4 text-card-foreground">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="font-medium">
            {index + 1}. {section.title}
          </p>
          <ul className="mt-2 list-inside list-disc text-sm text-muted-foreground">
            {section.bullets.map((bullet, bulletIndex) => (
              <li key={bulletIndex}>{bullet}</li>
            ))}
          </ul>

          {section.imageSuggestion && (
            <div className="mt-3 rounded-md border border-dashed bg-muted/30 px-3 py-2">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Image suggestion
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {section.imageSuggestion}
              </p>
            </div>
          )}

          {imageUrl && (
            <div className="mt-3">
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Generated image
              </p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageUrl}
                alt={`Generated image for slide ${index + 1}`}
                className="max-h-48 rounded-lg border object-contain"
              />
            </div>
          )}

          {error && (
            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
              {error}
            </p>
          )}
        </div>
        {!disabled && (
          <div className="flex shrink-0 flex-wrap gap-2">
            <ImageGenerateDialog
              presentationId={presentationId}
              index={index}
              section={section}
              disabled={disabled || isPending}
            />
            <button
              type="button"
              onClick={() => {
                resetForm();
                setIsEditing(true);
              }}
              disabled={isPending}
              className={secondaryButtonClassName}
            >
              Edit
            </button>
            <button
              type="button"
              onClick={openDeleteDialog}
              disabled={isPending}
              className={destructiveButtonClassName}
            >
              Delete
            </button>
          </div>
        )}
      </div>

      <dialog
        ref={dialogRef}
        className="fixed top-1/2 left-1/2 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-lg border bg-background p-6 text-foreground shadow-lg backdrop:bg-black/50 open:animate-in open:fade-in-0 open:zoom-in-95"
        onCancel={(event) => {
          if (isPending) event.preventDefault();
        }}
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <h2 className="text-lg font-semibold">Delete slide?</h2>
            <p className="text-sm text-muted-foreground">
              This will remove slide {index + 1} (&quot;{section.title}&quot;)
              from the outline. Generated slides will be cleared if you deploy
              again.
            </p>
          </div>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={closeDeleteDialog}
              disabled={isPending}
              className={secondaryButtonClassName}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={isPending}
              className="rounded-lg bg-destructive px-4 py-2 text-sm font-medium text-white hover:bg-destructive/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPending ? "Deleting…" : "Delete slide"}
            </button>
          </div>
        </div>
      </dialog>
    </li>
  );
}

export function OutlineEditor({
  presentationId,
  outline,
  disabled = false,
}: {
  presentationId: number;
  outline: OutlineSection[];
  disabled?: boolean;
}) {
  return (
    <section>
      <h2 className="mb-3 text-lg font-medium">Outline</h2>
      <ol className="space-y-3">
        {outline.map((section, index) => (
          <OutlineSectionCard
            key={index}
            presentationId={presentationId}
            index={index}
            section={section}
            disabled={disabled}
          />
        ))}
      </ol>
    </section>
  );
}
