import { getOpenAIClient, getOpenAIModel } from "@/lib/openai";
import { getPresentationStyle } from "@/lib/settings";
import type { OutlineSection } from "../types";

type GenerateOutlineInput = {
  title: string;
  topic: string;
  description?: string;
  audience?: string;
  slideCount: number;
  presentationStyleId: string;
};

export async function generateOutline(
  input: GenerateOutlineInput,
): Promise<OutlineSection[]> {
  const client = await getOpenAIClient();
  const style = await getPresentationStyle(input.presentationStyleId);

  const response = await client.chat.completions.create({
    model: await getOpenAIModel(),
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: `You create presentation outlines for LinkedIn carousel-style slide decks.
Return JSON: { "sections": [{ "title": string, "bullets": string[], "imageSuggestion": string }] }
Each section becomes one slide.
Include exactly ${input.slideCount} sections.
For each section, include an "imageSuggestion": a concise visual description for an AI-generated illustration that complements the slide content. Describe style, subject, and mood — no text in the image.

Presentation style: ${style.label}
${style.outlinePrompt}`,
      },
      {
        role: "user",
        content: `Title: ${input.title}
Topic: ${input.topic}
${input.description ? `Description: ${input.description}` : ""}
${input.audience ? `Audience: ${input.audience}` : ""}`,
      },
    ],
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error("OpenAI returned an empty outline");
  }

  const parsed = JSON.parse(content) as { sections: OutlineSection[] };
  if (!Array.isArray(parsed.sections) || parsed.sections.length === 0) {
    throw new Error("Invalid outline format from OpenAI");
  }

  return parsed.sections;
}
