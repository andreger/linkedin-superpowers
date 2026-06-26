import Link from "next/link";
import { createPresentation } from "../actions/presentation-actions";

export function CreatePresentationForm() {
  return (
    <form action={createPresentation} className="space-y-5">
      <div>
        <label htmlFor="title" className="mb-1.5 block text-sm font-medium text-zinc-700">
          Title
        </label>
        <input
          id="title"
          name="title"
          required
          placeholder="5 Lessons from Building in Public"
          className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>

      <div>
        <label htmlFor="topic" className="mb-1.5 block text-sm font-medium text-zinc-700">
          Topic
        </label>
        <input
          id="topic"
          name="topic"
          required
          placeholder="What the presentation is about"
          className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>

      <div>
        <label
          htmlFor="description"
          className="mb-1.5 block text-sm font-medium text-zinc-700"
        >
          Description <span className="font-normal text-zinc-400">(optional)</span>
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          placeholder="Key points, angle, or story you want to tell"
          className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>

      <div>
        <label htmlFor="audience" className="mb-1.5 block text-sm font-medium text-zinc-700">
          Audience <span className="font-normal text-zinc-400">(optional)</span>
        </label>
        <input
          id="audience"
          name="audience"
          placeholder="e.g. startup founders, engineers on LinkedIn"
          className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>

      <div>
        <label
          htmlFor="slideCount"
          className="mb-1.5 block text-sm font-medium text-zinc-700"
        >
          Number of slides
        </label>
        <input
          id="slideCount"
          name="slideCount"
          type="number"
          min={3}
          max={20}
          defaultValue={8}
          className="w-24 rounded-lg border border-zinc-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Create presentation
        </button>
        <Link
          href="/modules/slides-generator"
          className="text-sm text-zinc-500 hover:text-zinc-700"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
