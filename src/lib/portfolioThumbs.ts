import thumbs from "../data/portfolio-thumbs.json";
import { getProjectDetailOverride } from "../data/projectDetails";

const bySource = thumbs as Record<string, string>;

// Hosts that serve project artwork. Anything else could be a dead or private URL.
const ALLOWED = ["/images/", "https://cdn.cushlabs.ai/", "https://games.cushlabs.ai/"];

interface CardProject {
  name: string;
  thumbnail?: string | null;
  slides?: { src: string }[];
}

/**
 * The full-size image a project's card is made from. The pages, the thumbnail script and
 * the test all use this, so they can't pick different images for the same project.
 */
export function cardSource(project: CardProject): string | null {
  const override = getProjectDetailOverride(project.name)?.thumbnail;
  if (override) return override;
  const { thumbnail } = project;
  if (thumbnail && ALLOWED.some((prefix) => thumbnail.startsWith(prefix))) return thumbnail;
  return project.slides?.[0]?.src ?? null;
}

/** The small copy of a project's card image, or the original until the next portfolio sync. */
export function cardThumb(project: CardProject): string {
  const source = cardSource(project);
  if (!source) return "/images/portfolio/default-card.svg";
  return bySource[source] ?? source;
}
