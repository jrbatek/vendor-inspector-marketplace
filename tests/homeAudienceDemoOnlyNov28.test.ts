import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

test("homepage audience cards stay in Clients, Inspectors, Agencies order and every card action stays synthetic", () => {
  const page = fs.readFileSync("app/page.tsx", "utf8");
  const cards = Array.from(page.matchAll(/<article className="audienceCard (clientCard|inspectorCard|agencyCard)">([\s\S]*?)<\/article>/g));
  const audiences = ["client", "inspector", "agency"];
  assert.deepEqual(cards.map(card => card[1]), audiences.map(audience => audience + "Card"));
  cards.forEach((card, index) => {
    const root = "/demo/" + audiences[index];
    const links = Array.from(card[2].matchAll(/href="([^"]+)"/g), match => match[1]);
    assert.equal(links.length, 3);
    assert.ok(links.every(link => link === root || link.startsWith(root + "#")), "Audience card routed outside its fictional workspace");
  });
  const nav = fs.readFileSync("components/Nav.tsx", "utf8");
  assert.ok(nav.includes('["Find Inspectors", "/find-inspectors"]'));
  assert.ok(nav.includes('href="/login"'));
});
