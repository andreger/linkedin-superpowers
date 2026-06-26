import { eq } from "drizzle-orm";
import { db, initDb } from "@/lib/db";
import { appSettings } from "@/lib/db/schema";
import {
  DEFAULT_PRESENTATION_STYLE_ID,
  DEFAULT_PRESENTATION_STYLES,
  type PresentationStyle,
  type PresentationStyleOverrides,
  resolvePresentationStyle,
} from "@/lib/presentation-styles";

initDb();

export const OPENAI_IMAGE_MODELS = [
  { id: "dall-e-3", label: "DALL·E 3" },
  { id: "dall-e-2", label: "DALL·E 2" },
  { id: "gpt-image-1", label: "GPT Image 1" },
] as const;

const SETTING_KEYS = {
  openaiApiKey: "openai_api_key",
  openaiModel: "openai_model",
  openaiImageModel: "openai_image_model",
  googleClientId: "google_client_id",
  googleClientSecret: "google_client_secret",
  googleRedirectUri: "google_redirect_uri",
  presentationStyle: "presentation_style",
  presentationStyleOverrides: "presentation_style_overrides",
} as const;

const ENV_FALLBACKS: Record<string, string | undefined> = {
  [SETTING_KEYS.openaiApiKey]: process.env.OPENAI_API_KEY,
  [SETTING_KEYS.openaiModel]: process.env.OPENAI_MODEL,
  [SETTING_KEYS.openaiImageModel]: process.env.OPENAI_IMAGE_MODEL,
  [SETTING_KEYS.googleClientId]: process.env.GOOGLE_CLIENT_ID,
  [SETTING_KEYS.googleClientSecret]: process.env.GOOGLE_CLIENT_SECRET,
  [SETTING_KEYS.googleRedirectUri]: process.env.GOOGLE_REDIRECT_URI,
};

async function getStoredSetting(key: string): Promise<string | null> {
  const rows = await db
    .select()
    .from(appSettings)
    .where(eq(appSettings.key, key))
    .limit(1);
  return rows[0]?.value ?? null;
}

export async function getSetting(key: string): Promise<string | null> {
  const stored = await getStoredSetting(key);
  if (stored) return stored;
  return ENV_FALLBACKS[key] ?? null;
}

export async function setSetting(key: string, value: string) {
  const existing = await getStoredSetting(key);
  const now = new Date();

  if (existing !== null) {
    await db
      .update(appSettings)
      .set({ value, updatedAt: now })
      .where(eq(appSettings.key, key));
  } else {
    await db.insert(appSettings).values({ key, value, updatedAt: now });
  }
}

export async function deleteSetting(key: string) {
  await db.delete(appSettings).where(eq(appSettings.key, key));
}

export function getDefaultGoogleRedirectUri() {
  const port = process.env.PORT ?? "27080";
  return `http://localhost:${port}/api/google/callback`;
}

export async function getOpenAIApiKey() {
  return getSetting(SETTING_KEYS.openaiApiKey);
}

export async function getOpenAIModel() {
  return (await getSetting(SETTING_KEYS.openaiModel)) ?? "gpt-4o-mini";
}

export async function getOpenAIImageModel() {
  return (await getSetting(SETTING_KEYS.openaiImageModel)) ?? "dall-e-3";
}

export async function isOpenAIConfigured() {
  const key = await getOpenAIApiKey();
  return Boolean(key?.trim());
}

export async function getGoogleOAuthConfig() {
  const clientId = await getSetting(SETTING_KEYS.googleClientId);
  const clientSecret = await getSetting(SETTING_KEYS.googleClientSecret);
  const redirectUri =
    (await getSetting(SETTING_KEYS.googleRedirectUri)) ??
    getDefaultGoogleRedirectUri();

  return { clientId, clientSecret, redirectUri };
}

export async function isGoogleOAuthConfigured() {
  const { clientId, clientSecret, redirectUri } = await getGoogleOAuthConfig();
  return Boolean(clientId?.trim() && clientSecret?.trim() && redirectUri?.trim());
}

export async function getPresentationStyleOverrides(): Promise<PresentationStyleOverrides> {
  const raw = await getSetting(SETTING_KEYS.presentationStyleOverrides);
  if (!raw) return {};

  try {
    return JSON.parse(raw) as PresentationStyleOverrides;
  } catch {
    return {};
  }
}

export async function getActivePresentationStyleId(): Promise<string> {
  const stored = await getSetting(SETTING_KEYS.presentationStyle);
  if (stored && DEFAULT_PRESENTATION_STYLES.some((s) => s.id === stored)) {
    return stored;
  }
  return DEFAULT_PRESENTATION_STYLE_ID;
}

export async function getActivePresentationStyle(): Promise<PresentationStyle> {
  const styleId = await getActivePresentationStyleId();
  return getPresentationStyle(styleId);
}

export async function getPresentationStyle(
  styleId: string,
): Promise<PresentationStyle> {
  const overrides = await getPresentationStyleOverrides();
  return resolvePresentationStyle(styleId, overrides);
}

export async function getAvailablePresentationStyles(): Promise<
  PresentationStyle[]
> {
  const overrides = await getPresentationStyleOverrides();
  return DEFAULT_PRESENTATION_STYLES.map((style) =>
    resolvePresentationStyle(style.id, overrides),
  );
}

export type SettingsDisplay = {
  openai: {
    configured: boolean;
    model: string;
    imageModel: string;
    source: "database" | "env" | "none";
  };
  google: {
    oauthConfigured: boolean;
    clientId: string;
    redirectUri: string;
    hasClientSecret: boolean;
    source: "database" | "env" | "none";
  };
  presentationStyle: {
    activeStyleId: string;
    styles: PresentationStyle[];
    defaults: PresentationStyle[];
    overrides: PresentationStyleOverrides;
  };
};

async function getSettingSource(key: string): Promise<"database" | "env" | "none"> {
  const stored = await getStoredSetting(key);
  if (stored) return "database";
  if (ENV_FALLBACKS[key]) return "env";
  return "none";
}

export async function getSettingsDisplay(): Promise<SettingsDisplay> {
  const openaiKey = await getOpenAIApiKey();
  const model = await getOpenAIModel();
  const imageModel = await getOpenAIImageModel();
  const { clientId, clientSecret, redirectUri } = await getGoogleOAuthConfig();

  const openaiSource = await getSettingSource(SETTING_KEYS.openaiApiKey);
  const googleSource =
    (await getStoredSetting(SETTING_KEYS.googleClientId))
      ? "database"
      : ENV_FALLBACKS[SETTING_KEYS.googleClientId]
        ? "env"
        : "none";

  const activeStyleId = await getActivePresentationStyleId();
  const overrides = await getPresentationStyleOverrides();
  const styles = DEFAULT_PRESENTATION_STYLES.map((style) =>
    resolvePresentationStyle(style.id, overrides),
  );

  return {
    openai: {
      configured: Boolean(openaiKey?.trim()),
      model,
      imageModel,
      source: openaiKey ? openaiSource : "none",
    },
    google: {
      oauthConfigured: Boolean(
        clientId?.trim() && clientSecret?.trim() && redirectUri?.trim(),
      ),
      clientId: clientId ?? "",
      redirectUri: redirectUri ?? getDefaultGoogleRedirectUri(),
      hasClientSecret: Boolean(clientSecret?.trim()),
      source: googleSource,
    },
    presentationStyle: {
      activeStyleId,
      styles,
      defaults: DEFAULT_PRESENTATION_STYLES,
      overrides,
    },
  };
}

export { SETTING_KEYS };
