export type ProjectTheme = "classic" | "editorial" | "contrast";

export interface Project {
  id: string;
  user_id: string;
  title: string;
  summary: string;
  outcome: string;
  is_public: boolean;
  is_featured: boolean;
  theme: ProjectTheme;
  created_at: string;
  updated_at: string;
}

export interface ProjectUpdate {
  id: string;
  project_id: string;
  body: string;
  link: string | null;
  created_at: string;
}

export function projectLink(value: string): string | null {
  const input = value.trim();
  if (!input) return null;
  if (input.length > 2048) throw new Error("Keep the link under 2048 characters.");
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(input) && !/^https?:\/\//i.test(input)) throw new Error("Enter a valid website link.");
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(input) ? input : `https://${input}`);
  } catch {
    throw new Error("Enter a valid website link.");
  }
  if (!["http:", "https:"].includes(url.protocol)) throw new Error("Enter a valid website link.");
  return url.toString();
}

export function presentationTheme(project: Project, isPro: boolean): ProjectTheme {
  return isPro ? project.theme : "classic";
}
