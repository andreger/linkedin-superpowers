export type OutlineSection = {
  title: string;
  bullets: string[];
  imageSuggestion?: string;
  imagePath?: string;
};

export type SlideContent = {
  title: string;
  bullets: string[];
  speakerNotes?: string;
};

export type PresentationFormData = {
  title: string;
  topic: string;
  description?: string;
  audience?: string;
  slideCount: number;
  presentationStyleId: string;
};

export type PresentationRecord = {
  id: number;
  title: string;
  topic: string;
  description: string | null;
  audience: string | null;
  slideCount: number;
  presentationStyleId: string;
  status: string;
  outline: OutlineSection[] | null;
  slides: SlideContent[] | null;
  googleSlidesId: string | null;
  googleSlidesUrl: string | null;
  errorMessage: string | null;
  createdAt: Date;
  updatedAt: Date;
};
