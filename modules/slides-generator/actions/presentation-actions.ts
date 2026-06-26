"use server";

import { desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db, initDb } from "@/lib/db";
import { presentations } from "@/lib/db/schema";
import {
  DEFAULT_PRESENTATION_STYLES,
} from "@/lib/presentation-styles";
import { getActivePresentationStyleId } from "@/lib/settings";
import { generateOutline } from "../services/generate-outline";
import { generateSlides } from "../services/generate-slides";
import {
  createGooglePresentation,
  isGoogleConnected,
} from "../services/google-slides";
import type { OutlineSection, PresentationRecord, SlideContent } from "../types";

initDb();

const createPresentationSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  topic: z.string().min(1, "Topic is required").max(500),
  description: z.string().max(2000).optional(),
  audience: z.string().max(500).optional(),
  slideCount: z.coerce.number().int().min(3).max(20),
  presentationStyleId: z
    .string()
    .refine(
      (id) => DEFAULT_PRESENTATION_STYLES.some((style) => style.id === id),
      "Invalid presentation style",
    ),
});

function parseJson<T>(value: string | null): T | null {
  if (!value) return null;
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

function toRecord(row: typeof presentations.$inferSelect): PresentationRecord {
  return {
    id: row.id,
    title: row.title,
    topic: row.topic,
    description: row.description,
    audience: row.audience,
    slideCount: row.slideCount,
    presentationStyleId: row.presentationStyleId,
    status: row.status,
    outline: parseJson<OutlineSection[]>(row.outline),
    slides: parseJson<SlideContent[]>(row.slides),
    googleSlidesId: row.googleSlidesId,
    googleSlidesUrl: row.googleSlidesUrl,
    errorMessage: row.errorMessage,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export async function getPresentations(): Promise<PresentationRecord[]> {
  const rows = await db
    .select()
    .from(presentations)
    .orderBy(desc(presentations.createdAt));
  return rows.map(toRecord);
}

export async function getPresentation(
  id: number,
): Promise<PresentationRecord | null> {
  const rows = await db
    .select()
    .from(presentations)
    .where(eq(presentations.id, id))
    .limit(1);
  if (rows.length === 0) return null;
  return toRecord(rows[0]);
}

export async function getGoogleConnectionStatus() {
  return { connected: await isGoogleConnected() };
}

export async function createPresentation(formData: FormData) {
  const defaultStyleId = await getActivePresentationStyleId();
  const parsed = createPresentationSchema.safeParse({
    title: formData.get("title"),
    topic: formData.get("topic"),
    description: formData.get("description") || undefined,
    audience: formData.get("audience") || "Software Engineers on LinkedIn",
    slideCount: formData.get("slideCount") || 6,
    presentationStyleId:
      formData.get("presentationStyleId") || defaultStyleId,
  });

  if (!parsed.success) {
    throw new Error(parsed.error.errors[0]?.message ?? "Invalid input");
  }

  const [row] = await db
    .insert(presentations)
    .values({
      title: parsed.data.title,
      topic: parsed.data.topic,
      description: parsed.data.description ?? null,
      audience: parsed.data.audience ?? null,
      slideCount: parsed.data.slideCount,
      presentationStyleId: parsed.data.presentationStyleId,
      status: "pending",
    })
    .returning();

  redirect(`/modules/slides-generator/${row.id}`);
}

async function updatePresentation(
  id: number,
  data: Partial<typeof presentations.$inferInsert>,
) {
  await db
    .update(presentations)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(presentations.id, id));
}

export async function runOutlineGeneration(id: number) {
  const presentation = await getPresentation(id);
  if (!presentation) {
    return { error: "Presentation not found" };
  }

  if (
    presentation.status === "outline_ready" ||
    presentation.status === "completed" ||
    presentation.outline
  ) {
    return { success: true };
  }

  try {
    await updatePresentation(id, { status: "generating_outline", errorMessage: null });
    revalidatePath(`/modules/slides-generator/${id}`);

    const outline = await generateOutline({
      title: presentation.title,
      topic: presentation.topic,
      description: presentation.description ?? undefined,
      audience: presentation.audience ?? undefined,
      slideCount: presentation.slideCount,
      presentationStyleId: presentation.presentationStyleId,
    });

    await updatePresentation(id, {
      status: "outline_ready",
      outline: JSON.stringify(outline),
      errorMessage: null,
    });
    revalidatePath(`/modules/slides-generator/${id}`);
    revalidatePath("/modules/slides-generator");

    return { success: true };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Outline generation failed unexpectedly";
    await updatePresentation(id, { status: "failed", errorMessage: message });
    revalidatePath(`/modules/slides-generator/${id}`);
    return { error: message };
  }
}

export async function deployToGoogleSlides(id: number) {
  const presentation = await getPresentation(id);
  if (!presentation) {
    return { error: "Presentation not found" };
  }

  if (presentation.status === "completed" && presentation.googleSlidesUrl) {
    return { success: true, url: presentation.googleSlidesUrl };
  }

  if (!presentation.outline?.length) {
    return { error: "Generate an outline before deploying to Google Slides" };
  }

  const googleConnected = await isGoogleConnected();
  if (!googleConnected) {
    return { error: "Google account not connected" };
  }

  try {
    await updatePresentation(id, { status: "generating_slides", errorMessage: null });
    revalidatePath(`/modules/slides-generator/${id}`);

    const slides = await generateSlides({
      title: presentation.title,
      topic: presentation.topic,
      outline: presentation.outline,
      presentationStyleId: presentation.presentationStyleId,
    });

    await updatePresentation(id, {
      status: "creating_google_slides",
      slides: JSON.stringify(slides),
    });
    revalidatePath(`/modules/slides-generator/${id}`);

    const { presentationId, url } = await createGooglePresentation(
      presentation.title,
      slides,
    );

    await updatePresentation(id, {
      status: "completed",
      googleSlidesId: presentationId,
      googleSlidesUrl: url,
      errorMessage: null,
    });
    revalidatePath(`/modules/slides-generator/${id}`);
    revalidatePath("/modules/slides-generator");

    return { success: true, url };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Google Slides deployment failed unexpectedly";
    await updatePresentation(id, {
      status: "outline_ready",
      errorMessage: message,
    });
    revalidatePath(`/modules/slides-generator/${id}`);
    return { error: message };
  }
}

export async function deletePresentation(id: number) {
  const presentation = await getPresentation(id);
  if (!presentation) {
    redirect("/modules/slides-generator");
  }

  await db.delete(presentations).where(eq(presentations.id, id));
  revalidatePath("/modules/slides-generator");
  revalidatePath(`/modules/slides-generator/${id}`);
  redirect("/modules/slides-generator");
}
