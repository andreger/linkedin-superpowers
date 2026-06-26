export function getSlideImageUrl(presentationId: number, sectionIndex: number) {
  return `/api/presentation-images/${presentationId}/${sectionIndex}`;
}
