import { getOpenAIClient, getOpenAIImageModel } from "@/lib/openai";

export async function generateSlideImage(prompt: string): Promise<Buffer> {
  const client = await getOpenAIClient();
  const model = await getOpenAIImageModel();

  const supportsB64 = model === "dall-e-2";

  const response = await client.images.generate({
    model,
    prompt,
    n: 1,
    size: "1024x1024",
    ...(supportsB64 ? { response_format: "b64_json" } : {}),
  });

  const image = response.data?.[0];
  if (!image) {
    throw new Error("OpenAI returned no image data");
  }

  if (image.b64_json) {
    return Buffer.from(image.b64_json, "base64");
  }

  if (image.url) {
    const res = await fetch(image.url);
    if (!res.ok) {
      throw new Error(`Failed to download generated image (${res.status})`);
    }
    return Buffer.from(await res.arrayBuffer());
  }

  throw new Error("OpenAI returned no image URL or data");
}
