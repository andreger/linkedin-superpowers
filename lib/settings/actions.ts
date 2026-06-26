"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { googleTokens } from "@/lib/db/schema";
import {
  getDefaultGoogleRedirectUri,
  isOpenAIConfigured,
  SETTING_KEYS,
  setSetting,
} from "@/lib/settings";
import { getOpenAIClient, getOpenAIModel } from "@/lib/openai";
import {
  DEFAULT_PRESENTATION_STYLES,
  type PresentationStyleOverrides,
} from "@/lib/presentation-styles";

const openAISettingsSchema = z.object({
  apiKey: z.string().optional(),
  model: z.string().max(100).optional(),
  imageModel: z.string().max(100).optional(),
});

const googleSettingsSchema = z.object({
  clientId: z.string().max(500).optional(),
  clientSecret: z.string().optional(),
  redirectUri: z.string().url().max(500).optional().or(z.literal("")),
});

const presentationStyleSettingsSchema = z.object({
  activeStyleId: z.string().min(1).max(100),
  overrides: z.string().max(50000),
});

export async function saveOpenAISettings(formData: FormData) {
  const parsed = openAISettingsSchema.safeParse({
    apiKey: formData.get("apiKey")?.toString() ?? "",
    model: formData.get("model")?.toString() ?? "",
    imageModel: formData.get("imageModel")?.toString() ?? "",
  });

  if (!parsed.success) {
    return;
  }

  const { apiKey, model, imageModel } = parsed.data;

  if (apiKey?.trim()) {
    await setSetting(SETTING_KEYS.openaiApiKey, apiKey.trim());
  }

  if (model?.trim()) {
    await setSetting(SETTING_KEYS.openaiModel, model.trim());
  }

  if (imageModel?.trim()) {
    await setSetting(SETTING_KEYS.openaiImageModel, imageModel.trim());
  }

  revalidatePath("/settings");
}

export async function saveGoogleSettings(formData: FormData) {
  const parsed = googleSettingsSchema.safeParse({
    clientId: formData.get("clientId")?.toString() ?? "",
    clientSecret: formData.get("clientSecret")?.toString() ?? "",
    redirectUri: formData.get("redirectUri")?.toString() ?? "",
  });

  if (!parsed.success) {
    return;
  }

  const { clientId, clientSecret, redirectUri } = parsed.data;

  if (clientId?.trim()) {
    await setSetting(SETTING_KEYS.googleClientId, clientId.trim());
  }

  if (clientSecret?.trim()) {
    await setSetting(SETTING_KEYS.googleClientSecret, clientSecret.trim());
  }

  if (redirectUri?.trim()) {
    await setSetting(SETTING_KEYS.googleRedirectUri, redirectUri.trim());
  } else {
    await setSetting(
      SETTING_KEYS.googleRedirectUri,
      getDefaultGoogleRedirectUri(),
    );
  }

  revalidatePath("/settings");
}

export async function savePresentationStyleSettings(formData: FormData) {
  const parsed = presentationStyleSettingsSchema.safeParse({
    activeStyleId: formData.get("activeStyleId")?.toString() ?? "",
    overrides: formData.get("overrides")?.toString() ?? "{}",
  });

  if (!parsed.success) {
    return;
  }

  const { activeStyleId, overrides } = parsed.data;

  const validStyle = DEFAULT_PRESENTATION_STYLES.some((s) => s.id === activeStyleId);
  if (!validStyle) {
    return;
  }

  let parsedOverrides: PresentationStyleOverrides;
  try {
    parsedOverrides = JSON.parse(overrides) as PresentationStyleOverrides;
  } catch {
    return;
  }

  await setSetting(SETTING_KEYS.presentationStyle, activeStyleId);
  await setSetting(
    SETTING_KEYS.presentationStyleOverrides,
    JSON.stringify(parsedOverrides),
  );

  revalidatePath("/settings");
}

export async function testOpenAIConnection() {
  try {
    if (!(await isOpenAIConfigured())) {
      redirect("/settings?openai_test_error=OpenAI+API+key+is+not+configured");
    }

    const client = await getOpenAIClient();
    const model = await getOpenAIModel();
    await client.models.retrieve(model);
    redirect(`/settings?openai_test=success&openai_model=${encodeURIComponent(model)}`);
  } catch (err) {
    if (err instanceof Error && err.message === "NEXT_REDIRECT") {
      throw err;
    }
    const message = err instanceof Error ? err.message : "Connection failed";
    redirect(`/settings?openai_test_error=${encodeURIComponent(message)}`);
  }
}

export async function disconnectGoogleAccount() {
  await db.delete(googleTokens);
  revalidatePath("/settings");
  revalidatePath("/modules/slides-generator");
}

export async function getSettingsPageData() {
  const { getSettingsDisplay } = await import("@/lib/settings");
  const { isGoogleConnected } = await import(
    "@/modules/slides-generator/services/google-slides"
  );

  const display = await getSettingsDisplay();
  const googleConnected = await isGoogleConnected();

  return {
    ...display,
    google: {
      ...display.google,
      accountConnected: googleConnected,
    },
  };
}
