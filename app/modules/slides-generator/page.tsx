import Link from "next/link";
import { getGoogleConnectionStatus, getPresentations } from "@/modules/slides-generator/actions/presentation-actions";
import { GoogleConnectBanner } from "@/modules/slides-generator/components/google-connect-banner";
import { PresentationList } from "@/modules/slides-generator/components/presentation-list";

export default async function SlidesGeneratorPage() {
  const [presentations, googleStatus] = await Promise.all([
    getPresentations(),
    getGoogleConnectionStatus(),
  ]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Slides Generator</h1>
          <p className="mt-1 text-muted-foreground">
            Create presentations and export them to Google Slides.
          </p>
        </div>
        <Link
          href="/modules/slides-generator/new"
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          New presentation
        </Link>
      </div>

      <GoogleConnectBanner connected={googleStatus.connected} />
      <PresentationList presentations={presentations} />
    </div>
  );
}
