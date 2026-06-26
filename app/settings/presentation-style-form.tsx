"use client";

import { useState } from "react";
import type { PresentationStyle } from "@/lib/presentation-styles";
import { savePresentationStyleSettings } from "@/lib/settings/actions";

type Props = {
  activeStyleId: string;
  styles: PresentationStyle[];
  defaults: PresentationStyle[];
};

export function PresentationStyleForm({ activeStyleId, styles, defaults }: Props) {
  const [selectedId, setSelectedId] = useState(activeStyleId);
  const [editedStyles, setEditedStyles] = useState(styles);
  const [saved, setSaved] = useState(false);

  const selectedStyle = editedStyles.find((s) => s.id === selectedId) ?? editedStyles[0];

  function handleStyleChange(id: string) {
    setSelectedId(id);
    setSaved(false);
  }

  function updatePrompt(field: "outlinePrompt" | "slidesPrompt", value: string) {
    setEditedStyles((prev) =>
      prev.map((s) => (s.id === selectedId ? { ...s, [field]: value } : s)),
    );
    setSaved(false);
  }

  function resetToDefault() {
    const defaultStyle = defaults.find((s) => s.id === selectedId);
    if (!defaultStyle) return;

    setEditedStyles((prev) =>
      prev.map((s) => (s.id === selectedId ? { ...defaultStyle } : s)),
    );
    setSaved(false);
  }

  async function handleSubmit(formData: FormData) {
    const overrides: Record<string, { outlinePrompt: string; slidesPrompt: string }> = {};

    for (const style of editedStyles) {
      const original = defaults.find((s) => s.id === style.id);
      if (!original) continue;

      if (
        style.outlinePrompt !== original.outlinePrompt ||
        style.slidesPrompt !== original.slidesPrompt
      ) {
        overrides[style.id] = {
          outlinePrompt: style.outlinePrompt,
          slidesPrompt: style.slidesPrompt,
        };
      }
    }

    formData.set("overrides", JSON.stringify(overrides));
    await savePresentationStyleSettings(formData);
    setSaved(true);
  }

  if (!selectedStyle) return null;

  return (
    <form action={handleSubmit} className="space-y-4">
      <input type="hidden" name="activeStyleId" value={selectedId} />
      <input type="hidden" name="overrides" value="{}" />

      <div>
        <label htmlFor="styleSelect" className="mb-1.5 block text-sm font-medium">
          Default style
        </label>
        <select
          id="styleSelect"
          value={selectedId}
          onChange={(e) => handleStyleChange(e.target.value)}
          className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-xs transition-colors focus-visible:border-ring focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          {editedStyles.map((style) => (
            <option key={style.id} value={style.id}>
              {style.label}
            </option>
          ))}
        </select>
        <p className="mt-1.5 text-xs text-muted-foreground">
          {selectedStyle.description}
        </p>
      </div>

      <div>
        <label htmlFor="outlinePrompt" className="mb-1.5 block text-sm font-medium">
          Outline instructions
        </label>
        <textarea
          id="outlinePrompt"
          value={selectedStyle.outlinePrompt}
          onChange={(e) => updatePrompt("outlinePrompt", e.target.value)}
          rows={6}
          className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-xs transition-colors focus-visible:border-ring focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        />
        <p className="mt-1.5 text-xs text-muted-foreground">
          Added to the AI system prompt when generating presentation outlines.
        </p>
      </div>

      <div>
        <label htmlFor="slidesPrompt" className="mb-1.5 block text-sm font-medium">
          Slide content instructions
        </label>
        <textarea
          id="slidesPrompt"
          value={selectedStyle.slidesPrompt}
          onChange={(e) => updatePrompt("slidesPrompt", e.target.value)}
          rows={4}
          className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-xs transition-colors focus-visible:border-ring focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        />
        <p className="mt-1.5 text-xs text-muted-foreground">
          Added to the AI system prompt when expanding outlines into slide content.
        </p>
      </div>

      <div className="flex items-center gap-3 pt-1">
        <button
          type="submit"
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Save presentation style
        </button>
        <button
          type="button"
          onClick={resetToDefault}
          className="rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium shadow-xs hover:bg-accent hover:text-accent-foreground"
        >
          Reset to default
        </button>
        {saved && (
          <span className="text-sm text-emerald-700">Saved.</span>
        )}
      </div>
    </form>
  );
}
