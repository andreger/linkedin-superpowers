import OpenAI from "openai";
import {
  getOpenAIApiKey,
  getOpenAIImageModel as getImageModelFromSettings,
  getOpenAIModel as getModelFromSettings,
} from "@/lib/settings";

export async function getOpenAIClient() {
  const apiKey = await getOpenAIApiKey();
  if (!apiKey) {
    throw new Error("OpenAI API key is not configured. Add it in Settings.");
  }
  return new OpenAI({ apiKey });
}

export async function getOpenAIModel() {
  return getModelFromSettings();
}

export async function getOpenAIImageModel() {
  return getImageModelFromSettings();
}
