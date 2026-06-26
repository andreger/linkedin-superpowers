import { google } from "googleapis";
import { eq } from "drizzle-orm";
import { Readable } from "stream";
import { db } from "@/lib/db";
import { googleTokens } from "@/lib/db/schema";
import { readSlideImage } from "@/lib/presentation-images";
import { getGoogleOAuthConfig } from "@/lib/settings";
import type { OutlineSection, SlideContent } from "../types";

async function getOAuth2Client() {
  const { clientId, clientSecret, redirectUri } = await getGoogleOAuthConfig();

  if (!clientId || !clientSecret || !redirectUri) {
    throw new Error(
      "Google OAuth is not configured. Add your credentials in Settings.",
    );
  }

  return new google.auth.OAuth2(clientId, clientSecret, redirectUri);
}

export async function getGoogleAuthUrl(returnTo = "/modules/slides-generator") {
  const oauth2Client = await getOAuth2Client();
  return oauth2Client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: [
      "https://www.googleapis.com/auth/presentations",
      "https://www.googleapis.com/auth/drive.file",
    ],
    state: returnTo,
  });
}

export async function saveGoogleTokens(code: string) {
  const oauth2Client = await getOAuth2Client();
  const { tokens } = await oauth2Client.getToken(code);

  const existing = await db.select().from(googleTokens).limit(1);

  if (existing.length > 0) {
    await db
      .update(googleTokens)
      .set({
        accessToken: tokens.access_token ?? existing[0].accessToken,
        refreshToken: tokens.refresh_token ?? existing[0].refreshToken,
        expiryDate: tokens.expiry_date ?? null,
        updatedAt: new Date(),
      })
      .where(eq(googleTokens.id, existing[0].id));
  } else {
    if (!tokens.access_token) {
      throw new Error("Google did not return an access token");
    }
    await db.insert(googleTokens).values({
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token ?? null,
      expiryDate: tokens.expiry_date ?? null,
    });
  }
}

export async function isGoogleConnected() {
  const rows = await db.select().from(googleTokens).limit(1);
  return rows.length > 0 && Boolean(rows[0].accessToken);
}

async function getAuthenticatedClient() {
  const rows = await db.select().from(googleTokens).limit(1);
  if (rows.length === 0) {
    throw new Error("Google account not connected. Connect Google from the Slides Generator page.");
  }

  const oauth2Client = await getOAuth2Client();
  oauth2Client.setCredentials({
    access_token: rows[0].accessToken,
    refresh_token: rows[0].refreshToken ?? undefined,
    expiry_date: rows[0].expiryDate ?? undefined,
  });

  oauth2Client.on("tokens", async (tokens) => {
    await db
      .update(googleTokens)
      .set({
        accessToken: tokens.access_token ?? rows[0].accessToken,
        refreshToken: tokens.refresh_token ?? rows[0].refreshToken,
        expiryDate: tokens.expiry_date ?? rows[0].expiryDate,
        updatedAt: new Date(),
      })
      .where(eq(googleTokens.id, rows[0].id));
  });

  return oauth2Client;
}

async function uploadImageToDrive(
  auth: Awaited<ReturnType<typeof getAuthenticatedClient>>,
  imageBuffer: Buffer,
  fileName: string,
): Promise<string> {
  const drive = google.drive({ version: "v3", auth });

  const uploaded = await drive.files.create({
    requestBody: {
      name: fileName,
      mimeType: "image/png",
    },
    media: {
      mimeType: "image/png",
      body: Readable.from(imageBuffer),
    },
    fields: "id",
  });

  const fileId = uploaded.data.id;
  if (!fileId) {
    throw new Error("Google Drive did not return a file ID for the uploaded image");
  }

  await drive.permissions.create({
    fileId,
    requestBody: { role: "reader", type: "anyone" },
  });

  return `https://drive.google.com/uc?id=${fileId}`;
}

export async function createGooglePresentation(
  title: string,
  slides: SlideContent[],
  outline: OutlineSection[],
): Promise<{ presentationId: string; url: string }> {
  const auth = await getAuthenticatedClient();
  const slidesApi = google.slides({ version: "v1", auth });

  const created = await slidesApi.presentations.create({
    requestBody: { title },
  });

  const presentationId = created.data.presentationId;
  if (!presentationId) {
    throw new Error("Google Slides did not return a presentation ID");
  }

  const requests: object[] = [];

  for (let i = slides.length - 1; i >= 0; i--) {
    const slideId = `slide_${i}`;
    requests.push({
      createSlide: {
        objectId: slideId,
        insertionIndex: 1,
        slideLayoutReference: { predefinedLayout: "TITLE_AND_BODY" },
      },
    });
  }

  if (requests.length > 0) {
    await slidesApi.presentations.batchUpdate({
      presentationId,
      requestBody: { requests },
    });
  }

  const presentation = await slidesApi.presentations.get({ presentationId });
  const googleSlides = presentation.data.slides ?? [];

  const contentRequests: object[] = [];

  for (let i = 0; i < slides.length; i++) {
    const slideContent = slides[i];
    const outlineSection = outline[i];
    const googleSlide = googleSlides[i + 1];
    if (!googleSlide?.objectId) continue;

    const titleElement = googleSlide.pageElements?.find(
      (el) => el.shape?.placeholder?.type === "TITLE",
    );
    const bodyElement = googleSlide.pageElements?.find(
      (el) => el.shape?.placeholder?.type === "BODY",
    );

    if (titleElement?.objectId) {
      contentRequests.push({
        insertText: {
          objectId: titleElement.objectId,
          text: slideContent.title,
        },
      });
    }

    if (bodyElement?.objectId && slideContent.bullets.length > 0) {
      const bulletText = slideContent.bullets.map((b) => `• ${b}`).join("\n");
      contentRequests.push({
        insertText: {
          objectId: bodyElement.objectId,
          text: bulletText,
        },
      });
    }

    if (outlineSection?.imagePath) {
      const imageBuffer = readSlideImage(outlineSection.imagePath);
      if (imageBuffer) {
        const imageUrl = await uploadImageToDrive(
          auth,
          imageBuffer,
          `slide-${i + 1}.png`,
        );

        contentRequests.push({
          createImage: {
            objectId: `image_${i}`,
            url: imageUrl,
            elementProperties: {
              pageObjectId: googleSlide.objectId,
              size: {
                width: { magnitude: 240, unit: "PT" },
                height: { magnitude: 240, unit: "PT" },
              },
              transform: {
                scaleX: 1,
                scaleY: 1,
                translateX: 460,
                translateY: 80,
                unit: "PT",
              },
            },
          },
        });
      }
    }
  }

  if (contentRequests.length > 0) {
    await slidesApi.presentations.batchUpdate({
      presentationId,
      requestBody: { requests: contentRequests },
    });
  }

  return {
    presentationId,
    url: `https://docs.google.com/presentation/d/${presentationId}/edit`,
  };
}
