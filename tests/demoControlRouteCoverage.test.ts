import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const script = fs.readFileSync("scripts/smoke-demo-control-visibility.mjs", "utf8");
test("control visibility browser audit covers every public demo route on desktop and mobile", () => {
  assert.match(script, /for \(const width of \[1440, 390\]\)/);
  assert.match(script, /for \(const route of routes\)/);
  assert.match(script, /page\.on\("pageerror"/);
  assert.match(script, /contrast < \(disabled \? 2 : 3\)/);
  const demoRoot = "app/demo";
  const routes = fs.readdirSync(demoRoot, { withFileTypes: true })
    .filter(entry => entry.isDirectory() && fs.existsSync(path.join(demoRoot, entry.name, "page.tsx")))
    .map(entry => "/demo/" + entry.name);
  assert.ok(routes.length >= 18, "Should include every published Client, Inspector and Agency demo route");
  for (const route of routes) {
    if (route === "/demo/client-history") {
      // Retired history is a redirect, so audit the actual Analytics page for
      // contrast and verify the legacy transition separately in Chromium.
      const clientSmoke = fs.readFileSync("scripts/smoke-client-inspections.mjs", "utf8");
      assert.ok(script.includes('"/demo/client-analytics"'));
      assert.ok(clientSmoke.includes('["/demo/client-history","analytics"]'));
      assert.ok(clientSmoke.includes('Legacy Client History redirect lost fictional inspections'));
    } else {
      assert.ok(script.includes('"' + route + '"'), route + " lacks browser contrast coverage");
    }
  }
});

test("browser audit rejects public demo-to-live workspace exits and login placeholders", () => {
  assert.ok(script.includes('route.startsWith("/demo/")'));
  assert.ok(script.includes('document.querySelectorAll("main a[href], main form[action]")'));
  assert.ok(script.includes("protectedDemoRoutes.some"));
  for (const route of ["login", "register", "client-dashboard", "client-workspace", "inspector-dashboard", "inspectorhub", "agency-dashboard", "agency-workspace"])
    assert.ok(script.includes('"/' + route + '"'), "Missing protected live route: " + route);
  assert.ok(script.includes("contains demo-to-live workspace exits"));
  assert.ok(script.includes("rendered an authenticated workspace placeholder"));
  assert.ok(script.includes("Log in to view the client workspace"));
});

test("global demo menu audit enforces actual audience order and same-origin synthetic destinations", () => {
  const start = script.indexOf("function assertDemoAudienceNavigation(");
  const end = script.indexOf("\nasync function ready()", start);
  assert.ok(start >= 0 && end > start);
  const verify = new Function(script.slice(start, end) + "\nreturn assertDemoAudienceNavigation;")() as
    (order: string[], destinations: {origin: string; path: string}[], origin: string) => void;
  const origin = "https://demo.example";
  const order = ["nav-clients-menu", "nav-inspectors-menu", "nav-agencies-menu"];
  const good = [{origin, path:"/demo/client"}, {origin, path:"/demo/client-data"}];
  assert.doesNotThrow(() => verify(order, good, origin));
  for (const badOrder of [[order[1],order[0],order[2]], order.slice(0,2), [...order,order[2]]])
    assert.throws(() => verify(badOrder, good, origin), /audience order/);
  for (const bad of [{origin:"https://elsewhere.example",path:"/demo/client"}, {origin,path:"/login"}, {origin,path:"/client-dashboard"}, {origin,path:"/demonstration"}])
    assert.throws(() => verify(order, [good[0],bad], origin), /same-origin synthetic/);
  assert.throws(() => verify(order, good.slice(0,1), origin), /same-origin synthetic/);
  assert.ok(script.includes("assertDemoAudienceNavigation(audienceOrder, destinations, new URL(base).origin)"));
  assert.ok(script.includes('"/demo/client-inspections", "/demo/inspector-work-history", "/demo/agency-resources"].includes(route)'));
});
