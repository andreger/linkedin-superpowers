"use client";

import Link from "next/link";
import { useState } from "react";
import type { PresentationStyle } from "@/lib/presentation-styles";
import { createPresentation } from "../actions/presentation-actions";

const inputClassName =
  "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-xs transition-colors focus-visible:border-ring focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50";

type Props = {
  styles: PresentationStyle[];
  defaultStyleId: string;
};

export function CreatePresentationForm({ styles, defaultStyleId }: Props) {
  const [selectedStyleId, setSelectedStyleId] = useState(defaultStyleId);
  const selectedStyle =
    styles.find((style) => style.id === selectedStyleId) ?? styles[0];

  return (
    <form action={createPresentation} className="space-y-5">
      <div>
        <label htmlFor="title" className="mb-1.5 block text-sm font-medium">
          Title
        </label>
        <input
          id="title"
          name="title"
          required
          placeholder="5 Lessons from Building in Public"
          className={inputClassName}
        />
      </div>

      <div>
        <label htmlFor="topic" className="mb-1.5 block text-sm font-medium">
          Topic
        </label>
        <input
          id="topic"
          name="topic"
          required
          placeholder="What the presentation is about"
          className={inputClassName}
        />
      </div>

      <div>
        <label
          htmlFor="description"
          className="mb-1.5 block text-sm font-medium"
        >
          Description{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          placeholder="Key points, angle, or story you want to tell"
          className={inputClassName}
        />
      </div>

      <div>
        <label htmlFor="audience" className="mb-1.5 block text-sm font-medium">
          Audience{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </label>
        <input
          id="audience"
          name="audience"
          defaultValue="Software Engineers on LinkedIn"
          placeholder="e.g. startup founders, engineers on LinkedIn"
          className={inputClassName}
        />
      </div>

      <div>
        <label
          htmlFor="presentationStyleId"
          className="mb-1.5 block text-sm font-medium"
        >
          Presentation style
        </label>
        <select
          id="presentationStyleId"
          name="presentationStyleId"
          value={selectedStyleId}
          onChange={(event) => setSelectedStyleId(event.target.value)}
          className={inputClassName}
        >
          {styles.map((style) => (
            <option key={style.id} value={style.id}>
              {style.label}
            </option>
          ))}
        </select>
        {selectedStyle && (
          <p className="mt-1.5 text-xs text-muted-foreground">
            {selectedStyle.description}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="slideCount"
          className="mb-1.5 block text-sm font-medium"
        >
          Number of slides
        </label>
        <input
          id="slideCount"
          name="slideCount"
          type="number"
          min={3}
          max={20}
          defaultValue={6}
          className="w-24 rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-xs transition-colors focus-visible:border-ring focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        />
      </div>

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Create presentation
        </button>
        <Link
          href="/modules/slides-generator"
          className="text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
