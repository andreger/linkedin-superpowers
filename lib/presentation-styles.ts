export type PresentationStyle = {
  id: string;
  label: string;
  description: string;
  outlinePrompt: string;
  slidesPrompt: string;
};

export const DEFAULT_PRESENTATION_STYLES: PresentationStyle[] = [
  {
    id: "linkedin-carousel",
    label: "LinkedIn carousel",
    description: "Concise, punchy slides optimized for LinkedIn engagement.",
    outlinePrompt: `Use concise, punchy language suitable for LinkedIn.
Open with a hook slide, deliver clear value in the middle, and end with a call to action.
Each section should stand alone as a scannable carousel slide.`,
    slidesPrompt: `Keep titles short (max 8 words). Use 2-4 bullets per slide. Bullets should be scannable and action-oriented.`,
  },
  {
    id: "star",
    label: "STAR method",
    description:
      "Structure stories as Situation, Task, Action, Result — ideal for case studies and career posts.",
    outlinePrompt: `Structure the presentation using the STAR method (Situation, Task, Action, Result).
Map sections to this narrative arc:
- Situation: Set the context and challenge
- Task: Define what needed to be accomplished
- Action: Describe the specific steps taken
- Result: Highlight measurable outcomes and lessons learned
Adapt the number of sections to fit the slide count while preserving the STAR flow.`,
    slidesPrompt: `Follow the STAR narrative. Bullets should be specific and outcome-focused.
Where possible, include metrics or concrete results in the Result sections.`,
  },
  {
    id: "problem-solution",
    label: "Problem → Solution",
    description:
      "Lead with a pain point, then present your solution and proof.",
    outlinePrompt: `Structure the presentation as Problem → Agitation → Solution → Proof.
- Problem: Name the pain point your audience faces
- Agitation: Amplify why it matters now
- Solution: Present your approach or framework
- Proof: Back it up with evidence, results, or social proof
End with a clear next step for the reader.`,
    slidesPrompt: `Make the problem visceral and relatable. Present the solution clearly and concretely.
Use proof points (numbers, quotes, outcomes) in the final slides.`,
  },
  {
    id: "listicle",
    label: "Listicle / Tips",
    description: "Numbered tips or lessons — great for how-to and educational content.",
    outlinePrompt: `Structure as a numbered listicle of tips, lessons, or insights.
The first section should be a hook that promises value (e.g. "5 lessons from...").
Each subsequent section is one numbered item with a clear takeaway.
The final section should summarize or include a call to action.`,
    slidesPrompt: `Each slide title should include the number (e.g. "Tip 1: ...").
Use 2-3 bullets that expand on the takeaway. Keep language direct and practical.`,
  },
  {
    id: "before-after",
    label: "Before & After",
    description: "Contrast the old way vs. the new way to show transformation.",
    outlinePrompt: `Structure as a Before → After transformation narrative.
- Hook: Tease the transformation
- Before: Describe the old state, pain, or mindset
- Turning point: What changed or was discovered
- After: The new state, benefits, and outcomes
- How to apply: Actionable steps for the audience`,
    slidesPrompt: `Create clear contrast between before and after states.
Use specific, vivid language. End with practical steps the audience can take.`,
  },
];

export const DEFAULT_PRESENTATION_STYLE_ID = "linkedin-carousel";

export function getDefaultStyle(id: string): PresentationStyle | undefined {
  return DEFAULT_PRESENTATION_STYLES.find((s) => s.id === id);
}

export type PresentationStyleOverrides = Record<
  string,
  { outlinePrompt?: string; slidesPrompt?: string }
>;

export function mergeStyleWithOverrides(
  style: PresentationStyle,
  overrides: PresentationStyleOverrides,
): PresentationStyle {
  const override = overrides[style.id];
  if (!override) return style;

  return {
    ...style,
    outlinePrompt: override.outlinePrompt ?? style.outlinePrompt,
    slidesPrompt: override.slidesPrompt ?? style.slidesPrompt,
  };
}

export function resolvePresentationStyle(
  styleId: string,
  overrides: PresentationStyleOverrides,
): PresentationStyle {
  const base =
    getDefaultStyle(styleId) ??
    getDefaultStyle(DEFAULT_PRESENTATION_STYLE_ID)!;

  return mergeStyleWithOverrides(base, overrides);
}
