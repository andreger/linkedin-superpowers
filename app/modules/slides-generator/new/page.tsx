import Link from "next/link";
import { CreatePresentationForm } from "@/modules/slides-generator/components/create-form";

export default function NewPresentationPage() {
  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/modules/slides-generator"
          className="text-sm text-zinc-500 hover:text-zinc-700"
        >
          ← Back to history
        </Link>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight">
          New presentation
        </h1>
        <p className="mt-1 text-zinc-600">
          Describe your topic. AI will generate an outline and slides.
        </p>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <CreatePresentationForm />
      </div>
    </div>
  );
}
