import thumbs from "../data/portfolio-thumbs.json";

const bySource = thumbs as Record<string, string>;

/**
 * Swaps a full-size project image for its small card copy. An image with no copy yet is
 * returned as is, so a new project shows its original until the next portfolio sync.
 */
export function smallThumb(source: string): string {
  return bySource[source] ?? source;
}
