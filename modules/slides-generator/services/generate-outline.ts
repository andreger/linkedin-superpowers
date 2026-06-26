import { getOpenAIClient, getOpenAIModel } from "@/lib/openai";
import type { OutlineSection } from "../types";

type GenerateOutlineInput = {
  title: string;
  topic: string;
  description?: string;
  audience?: string;
  slideCount: number;
};

export async function generateOutline(
  input: GenerateOutlineInput,
): Promise<OutlineSection[]> {
  const client = await getOpenAIClient();

  const response = await client.chat.completions.create({
    model: await getOpenAIModel(),
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: `You create presentation outlines for LinkedIn carousel-style slide decks.
Return JSON: { "sections": [{ "title": string, "bullets": string[] }] }
Each section becomes one slide. Use concise, punchy language suitable for LinkedIn.
Include exactly ${input.slideCount} sections.`,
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
