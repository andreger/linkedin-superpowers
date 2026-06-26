import Link from "next/link";
import { getSettingsDisplay } from "@/lib/settings";
import { CreatePresentationForm } from "@/modules/slides-generator/components/create-form";

export default async function NewPresentationPage() {
  const settings = await getSettingsDisplay();

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/modules/slides-generator"
          className="text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          ← Back to history
        </Link>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight">
          New presentation
        </h1>
        <p className="mt-1 text-muted-foreground">
          Describe your topic. AI will generate an outline you can review before
          creating slides in Google Slides.
        </p>
      </div>

      <div className="rounded-xl border bg-card p-6 text-card-foreground shadow-sm">
        <CreatePresentationForm
          styles={settings.presentationStyle.styles}
          defaultStyleId={settings.presentationStyle.activeStyleId}
        />
      </div>
    </div>
  );
}
