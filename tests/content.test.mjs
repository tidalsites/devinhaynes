import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { site } from "../content/site.ts";
import { buildInstructions } from "../lib/chat/context.ts";

test("chat uses the same public records as the pages", () => {
  const prompt = buildInstructions(site);
  for (const record of [...site.projects, ...site.experience, site.business]) {
    assert.ok(prompt.includes(record.name), record.name);
    assert.ok(prompt.includes(record.summary), record.name);
  }
  for (const link of Object.values(site.links)) assert.ok(prompt.includes(link));
  for (const group of site.skills) {
    for (const tool of group.tools) assert.ok(prompt.includes(tool), tool);
  }
  assert.ok(prompt.includes(site.bio));
  assert.ok(site.profile.length > 0);
  for (const section of site.profile) {
    for (const paragraph of section.paragraphs) assert.ok(prompt.includes(paragraph));
  }
  assert.doesNotMatch(prompt, /staging|amazonaws\.com|web-min\.png/);
});

test("chat respects the business hiatus without speculating about it", () => {
  const prompt = buildInstructions(site);
  assert.match(site.business.summary, /on hiatus/i);
  assert.match(prompt, /not accepting new clients/i);
  assert.match(prompt, /do not pitch/i);
  assert.match(prompt, /do not speculate about the reason/i);
});

test("new project and article records reach chat without editing the prompt", () => {
  const prompt = buildInstructions({
    ...site,
    projects: [...site.projects, { name: "Example project", category: "Demo", summary: "Project summary" }],
    articles: [{ name: "Example article", summary: "Article summary", url: "/writing/example" }],
  });
  assert.match(prompt, /Example project.*Project summary/);
  assert.match(prompt, /Example article.*Article summary.*\/writing\/example/);
});

test("project names are unique and all referenced screenshots exist", () => {
  assert.equal(new Set(site.projects.map(p => p.name)).size, site.projects.length);
  for (const project of site.projects) {
    if (project.image) assert.ok(existsSync(`public/${project.image}`), project.name);
  }
});
