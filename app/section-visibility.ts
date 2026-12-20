/**
 * Show (true) or hide (false) each homepage section.
 * A hidden section is removed from the homepage, the sidebar, and the command palette.
 */
export const sectionVisibility = {
  about: true,
  tiber: true,
  profiles: true,
  experience: true,
  education: true,
  skills: true,
  projects: true,
  github: true,
  resume: true,
  "featured-posts": false,
  "life-checklist": true,
  "pop-quiz": true,
  blog: true,
  connect: true,
  travel: true,
  infrastructure: true,
} satisfies Record<string, boolean>;

export type SectionId = keyof typeof sectionVisibility;

export function isSectionVisible(id: string): boolean {
  return !(id in sectionVisibility) || sectionVisibility[id as SectionId];
}
