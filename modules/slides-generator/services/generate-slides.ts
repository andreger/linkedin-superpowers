import { getOpenAIClient, getOpenAIModel } from "@/lib/openai";
import { getPresentationStyle } from "@/lib/settings";
import type { OutlineSection, SlideContent } from "../types";

type GenerateSlidesInput = {
  title: string;
  topic: string;
  outline: OutlineSection[];
  presentationStyleId: string;
};

export async function generateSlides(
  input: GenerateSlidesInput,
): Promise<SlideContent[]> {
  const client = await getOpenAIClient();
  const style = await getPresentationStyle(input.presentationStyleId);

  const response = await client.chat.completions.create({
    model: await getOpenAIModel(),
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: `You expand presentation outlines into slide content for LinkedIn carousels.
Return JSON: { "slides": [{ "title": string, "bullets": string[], "speakerNotes"?: string }] }

Presentation style: ${style.label}
${style.slidesPrompt}`,
      },
      {
        role: "user",
        content: `Presentation: ${input.title}
Topic: ${input.topic}
Outline:
${JSON.stringify(input.outline, null, 2)}`,
      },
    ],
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error("OpenAI returned empty slide content");
  }

  const parsed = JSON.parse(content) as { slides: SlideContent[] };
  if (!Array.isArray(parsed.slides) || parsed.slides.length === 0) {
    throw new Error("Invalid slides format from OpenAI");
  }

  return parsed.slides;
}
