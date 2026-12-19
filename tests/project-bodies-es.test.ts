import { describe, expect, it } from "vitest";
import projectsData from "../src/data/projects.generated.json";
import { getEsProjectBody } from "../src/data/projectBodiesEs";
import { getProjectDetailOverride } from "../src/data/projectDetails";
import { cardThumb } from "../src/lib/portfolioThumbs";

// 22 of 37 Spanish project pages had a Spanish title over an English body until
// 2026-12-18, because the page fell back to the English PORTFOLIO.md without a warning.

const published = projectsData.projects.filter((p) => p.priority < 99);

// Section by section, in the order src/pages/es/projects/[slug].astro falls back.
describe("Spanish project pages", () => {
  for (const project of published) {
    it(`${project.name} shows no section in English`, () => {
      const detail = getProjectDetailOverride(project.name)?.es;
      const body = getEsProjectBody(project.name);
      const english: string[] = [];
      if (project.problem && !detail?.problemBody && !body?.problem) english.push("problem");
      if (project.solution && !detail?.overallVerdictBody && !body?.solution)
        english.push("solution");
      if (project.keyFeatures.length && !detail?.whatItDoesWell && !body?.features)
        english.push("features");
      if (project.metrics.length && !detail?.results && !body?.results) english.push("results");
      expect(english, "add these to src/data/projectBodiesEs.ts").toEqual([]);

      if (body?.features) expect(body.features.length).toBe(project.keyFeatures.length);
      if (body?.results) expect(body.results.length).toBe(project.metrics.length);
    });
  }
});

describe("Portfolio card thumbnails", () => {
  it("every published card uses a small local copy", () => {
    const missing = published
      .filter((p) => !cardThumb(p).startsWith("/images/portfolio/thumbs/"))
      .map((p) => p.name);
    expect(missing, "run npm run sync:portfolio").toEqual([]);
  });
});
