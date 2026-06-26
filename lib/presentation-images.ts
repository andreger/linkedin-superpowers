import fs from "fs";
import path from "path";

const IMAGES_DIR =
  process.env.PRESENTATION_IMAGES_PATH ??
  path.join(process.cwd(), "data", "presentation-images");

export function getPresentationImagesDir(presentationId: number) {
  return path.join(IMAGES_DIR, String(presentationId));
}

export function getSlideImagePath(presentationId: number, sectionIndex: number) {
  return path.join(getPresentationImagesDir(presentationId), `${sectionIndex}.png`);
}

export function getSlideImageRelativePath(
  presentationId: number,
  sectionIndex: number,
) {
  return `presentation-images/${presentationId}/${sectionIndex}.png`;
}

export function saveSlideImage(
  presentationId: number,
  sectionIndex: number,
  data: Buffer,
): string {
  const dir = getPresentationImagesDir(presentationId);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const filePath = getSlideImagePath(presentationId, sectionIndex);
  fs.writeFileSync(filePath, data);
  return getSlideImageRelativePath(presentationId, sectionIndex);
}

export function readSlideImage(imagePath: string): Buffer | null {
  const absolutePath = path.join(process.cwd(), "data", imagePath);
  if (!fs.existsSync(absolutePath)) return null;
  return fs.readFileSync(absolutePath);
}

export function deletePresentationImages(presentationId: number) {
  const dir = getPresentationImagesDir(presentationId);
  if (fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
