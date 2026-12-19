import { describe, expect, it } from "vitest";
import projectsData from "../src/data/projects.generated.json";
import { getEsProjectBody } from "../src/data/projectBodiesEs";
import { getProjectDetailOverride } from "../src/data/projectDetails";
import { smallThumb } from "../src/lib/portfolioThumbs";

// 22 of 37 Spanish project pages had a Spanish title over an English body until
// 2026-12-18, because the page fell back to the English PORTFOLIO.md without a warning.

const published = projectsData.projects.filter((p) => p.priority < 99);

describe("Spanish project pages", () => {
  for (const project of published) {
    it(`${project.name} has a Spanish body`, () => {
      if (getProjectDetailOverride(project.name)?.es) return;
      const body = getEsProjectBody(project.name);
      expect(body, "add an entry to src/data/projectBodiesEs.ts").not.toBeNull();
      expect(Boolean(body?.problem)).toBe(Boolean(project.problem));
      expect(Boolean(body?.solution)).toBe(Boolean(project.solution));
      expect(body?.features.length).toBe(project.keyFeatures.length);
      expect(body?.results?.length ?? 0).toBe(project.metrics.length);
    });
  }
});

describe("Portfolio card thumbnails", () => {
  it("every published card uses a small local copy", () => {
    const missing = published
      .filter((p) => {
        const source =
          getProjectDetailOverride(p.name)?.thumbnail || p.thumbnail || p.slides[0]?.src;
        return source && smallThumb(source) === source && !source.endsWith(".svg");
      })
      .map((p) => p.name);
    expect(missing, "run npm run sync:portfolio").toEqual([]);
  });
});
