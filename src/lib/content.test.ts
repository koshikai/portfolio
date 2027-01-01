import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { caseFlows } from "./case-figures";
import { caseItems, getCaseBySlug } from "./cases";
import { capabilities, homelab } from "./engineering";
import { profile } from "./profile";
import { controlRun, featuredResearch, researchTopics } from "./research";
import { featuredWorks, works } from "./works";

/**
 * 表示用データの整合性。リンク切れや、方針（トップに出す作品・研究の数、
 * トップに肩書きを出さない）からのずれをビルド前に検出する。
 */
describe("content data", () => {
  it("features exactly Smoke it., KariGallery and Turbo Circuit on the home page", () => {
    expect(featuredWorks.map((work) => work.slug)).toEqual(["smoke-it", "karigallery", "turbo-circuit"]);
  });

  it("links works and research topics only to case studies that exist", () => {
    const slugs = [
      ...works.map((work) => work.links.caseSlug),
      ...researchTopics.map((topic) => topic.caseSlug),
    ].filter((slug): slug is string => Boolean(slug));

    for (const slug of slugs) {
      expect(getCaseBySlug(slug), slug).toBeDefined();
    }
  });

  it("backs every capability with at least one resolvable piece of evidence", () => {
    const caseSlugs = new Set(caseItems.map((item) => item.slug));
    const workSlugs = new Set(works.map((work) => work.slug));

    for (const capability of capabilities) {
      expect(capability.evidence.length, capability.area).toBeGreaterThan(0);
      for (const evidence of capability.evidence) {
        const caseMatch = evidence.href.match(/^\/cases\/(.+)$/);
        const workMatch = evidence.href.match(/^\/works#(.+)$/);
        if (caseMatch) expect(caseSlugs.has(caseMatch[1]), evidence.href).toBe(true);
        if (workMatch) expect(workSlugs.has(workMatch[1]), evidence.href).toBe(true);
      }
    }
  });

  it("describes private works without live links", () => {
    for (const work of works.filter((w) => w.status === "private")) {
      expect(work.links.live, work.slug).toBeUndefined();
      expect(work.architecture?.length ?? 0, work.slug).toBeGreaterThan(0);
    }
  });

  it("keeps affiliations and awards out of the hero copy", () => {
    const hero = [profile.name, profile.lead].join(" ");
    expect(hero).not.toMatch(/大学|研究室|学会|賞|松尾|SCI/);
  });

  it("features one research topic on the home page, with Problem / Method / Result", () => {
    expect(featuredResearch).toHaveLength(1);
    for (const topic of featuredResearch) {
      expect(topic.problem && topic.method && topic.result, topic.slug).toBeTruthy();
    }
    // トップの図は「全状態が到達した」前提で描くので、到達数と全状態数が同じでなければならない
    const [reached, total] = featuredResearch[0].metric?.value.split("/").map(Number) ?? [];
    expect(total).toBeGreaterThan(0);
    expect(reached).toBe(total);
  });

  it("links the homelab diagram only to case studies that exist", () => {
    for (const item of homelab.units.flatMap((unit) => unit.items)) {
      const slug = item.href?.match(/^\/cases\/(.+)$/)?.[1];
      if (slug) expect(getCaseBySlug(slug), item.href).toBeDefined();
    }
  });

  it("gives every case study a lead figure", () => {
    const workCases = works.filter((work) => work.image).map((work) => work.links.caseSlug);
    for (const { slug } of caseItems) {
      // jr-hokkaido-pbl は割合の棒（LiftBars）を使う
      const hasFigure = slug in caseFlows || workCases.includes(slug) || slug === "jr-hokkaido-pbl";
      expect(hasFigure, slug).toBe(true);
    }
    for (const slug of Object.keys(caseFlows)) expect(getCaseBySlug(slug), slug).toBeDefined();
  });

  it("keeps the control run consistent: reaches the target before the deadline and stays there", () => {
    const { distances, removals, deadline } = controlRun;
    const reachedAt = distances.indexOf(0);
    expect(reachedAt).toBeGreaterThan(0);
    expect(reachedAt).toBeLessThanOrEqual(deadline);
    expect(distances.slice(reachedAt).every((distance) => distance === 0)).toBe(true);
    for (const time of removals.flat()) expect(time).toBeLessThan(distances.length);
  });

  it("lists all main routes and case studies in public/sitemap.xml", () => {
    const sitemap = readFileSync(resolve(process.cwd(), "public/sitemap.xml"), "utf-8");
    for (const path of ["", "/works", "/engineering", "/research", "/about", "/cases"]) {
      expect(sitemap, path || "/").toContain(`<loc>https://koshikai.dev${path}</loc>`);
    }
    for (const item of caseItems) {
      const loc = `<loc>https://koshikai.dev/cases/${item.slug}</loc>`;
      expect(sitemap, item.slug).toContain(loc);
      const pattern = new RegExp(
        `<loc>https://koshikai\\.dev/cases/${item.slug}</loc>\\s*<lastmod>${item.publishedAt}</lastmod>`,
      );
      expect(sitemap, `${item.slug} lastmod`).toMatch(pattern);
    }
  });
});
