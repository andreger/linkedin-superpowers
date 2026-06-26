"use client";

import { useRef, useTransition } from "react";
import { deletePresentation } from "../actions/presentation-actions";

const defaultClassName =
  "rounded-lg border border-red-200 bg-background px-4 py-2 text-sm font-medium text-red-700 shadow-xs hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/50";

export function DeletePresentationButton({
  id,
  title,
  className = defaultClassName,
  label = "Delete",
}: {
  id: number;
  title: string;
  className?: string;
  label?: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isPending, startTransition] = useTransition();

  function openDialog() {
    dialogRef.current?.showModal();
  }

  function closeDialog() {
    dialogRef.current?.close();
  }

  function handleConfirm() {
    closeDialog();
    startTransition(() => {
      void deletePresentation(id);
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={openDialog}
        disabled={isPending}
        className={className}
      >
        {isPending ? "Deleting…" : label}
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
            <h2 className="text-lg font-semibold">Delete presentation?</h2>
            <p className="text-sm text-muted-foreground">
              This will permanently delete &quot;{title}&quot;. This action
              cannot be undone.
            </p>
          </div>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={closeDialog}
              disabled={isPending}
              className="rounded-lg border bg-background px-4 py-2 text-sm font-medium shadow-xs hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={isPending}
              className="rounded-lg bg-destructive px-4 py-2 text-sm font-medium text-white hover:bg-destructive/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPending ? "Deleting…" : "Delete"}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
