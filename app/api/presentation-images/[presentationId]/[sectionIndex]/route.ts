import { NextResponse } from "next/server";
import { readSlideImage } from "@/lib/presentation-images";
import { getPresentation } from "@/modules/slides-generator/actions/presentation-actions";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ presentationId: string; sectionIndex: string }> },
) {
  const { presentationId, sectionIndex } = await params;
  const id = Number(presentationId);
  const index = Number(sectionIndex);

  if (!Number.isInteger(id) || !Number.isInteger(index) || index < 0) {
    return NextResponse.json({ error: "Invalid parameters" }, { status: 400 });
  }

  const presentation = await getPresentation(id);
  if (!presentation?.outline?.[index]?.imagePath) {
    return NextResponse.json({ error: "Image not found" }, { status: 404 });
  }

  const imageBuffer = readSlideImage(presentation.outline[index].imagePath!);
  if (!imageBuffer) {
    return NextResponse.json({ error: "Image not found" }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(imageBuffer), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "private, max-age=3600",
    },
  });
}
