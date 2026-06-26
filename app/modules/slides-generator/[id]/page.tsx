import Link from "next/link";
import { notFound } from "next/navigation";
import { getPresentationStyle } from "@/lib/settings";
import {
  getGoogleConnectionStatus,
  getPresentation,
} from "@/modules/slides-generator/actions/presentation-actions";
import { PresentationDetail } from "@/modules/slides-generator/components/presentation-detail";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function PresentationPage({ params }: Props) {
  const { id } = await params;
  const presentationId = Number(id);
  if (Number.isNaN(presentationId)) notFound();

  const [presentation, googleStatus] = await Promise.all([
    getPresentation(presentationId),
    getGoogleConnectionStatus(),
  ]);

  if (!presentation) notFound();

  const style = await getPresentationStyle(presentation.presentationStyleId);

  return (
    <div className="space-y-6">
      <Link
        href="/modules/slides-generator"
        className="text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        ← Back to history
      </Link>
      <PresentationDetail
        presentation={presentation}
        googleConnected={googleStatus.connected}
        styleLabel={style.label}
      />
    </div>
  );
}
