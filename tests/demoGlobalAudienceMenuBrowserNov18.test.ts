import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const smoke = readFileSync("scripts/smoke-demo-control-visibility.mjs", "utf8");

test("public demos exercise rendered Client, Inspector and Agency global menus on desktop and mobile", () => {
  assert.match(smoke, /for \(const width of \[1440, 390\]\)/);
  assert.match(smoke, /\["\/demo\/client", "\/demo\/inspector", "\/demo\/agency"\]\.includes\(route\)/);
  assert.match(smoke, /for \(const audience of \["Clients", "Inspectors", "Agencies"\]\)/);
  assert.match(smoke, /primaryNav\.getByRole\("button"/);
  assert.match(smoke, /menu\.locator\("a\[href\]"\)\.evaluateAll/);
  assert.match(smoke, /item\.path\.startsWith\("\/demo\/"\)/);
  assert.match(smoke, /menu escaped the synthetic experience/);
  assert.match(smoke, /page\.keyboard\.press\("Escape"\)/);
  assert.match(smoke, /const result = await page\.evaluate/);
});

test("audience menu browser audit does not mistake the explicit global Login link for a demo escape", () => {
  assert.match(smoke, /persistent site-header Login control is intentionally outside these menus/);
  assert.match(smoke, /header nav\[aria-label="Main navigation"\]/);
});


test("opened audience menus audit readable links at rest, hover and keyboard focus", () => {
  const start = smoke.indexOf("function assertAudienceMenuAppearance(");
  const end = smoke.indexOf("\nasync function ready()", start);
  assert.ok(start >= 0 && end > start);
  const check = new Function(smoke.slice(start, end) + "\nreturn assertAudienceMenuAppearance;")();
  const good = { name: "Client Demo", contrast: 5.5, opacity: 1, visible: true };
  assert.doesNotThrow(() => check([good], "demo"));
  for (const bad of [{name:""}, {contrast:1}, {contrast:4.49}, {opacity:0.1}, {visible:false}, {contrast:NaN}]) {
    assert.throws(() => check([{...good, ...bad}], "demo"), /global menu link unreadable/);
  }
  assert.throws(() => check([], "demo"), /global menu link unreadable/);
  assert.match(smoke, /menuLinks\.evaluateAll\(readAudienceMenuAppearance\)/);
  for (const state of ["default", "hover", "keyboard focus"])
    assert.ok(smoke.includes('context + "' + ' ' + state + '"'));
  assert.match(smoke, /Escape did not restore the audience menu trigger focus/);
});

test("Escape restores menu trigger focus without stealing focus from elsewhere", () => {
  const nav = readFileSync("components/Nav.tsx", "utf8");
  const start = nav.indexOf("function restoreAudienceMenuFocus(");
  const end = nav.indexOf("\nexport default function Nav()", start);
  assert.ok(start >= 0 && end > start);
  const source = nav.slice(start, end).replace("nav: HTMLElement | null", "nav").replace("querySelector<HTMLButtonElement>", "querySelector");
  let focused = 0;
  const active = {};
  const menu = { contains: (element: unknown) => element === active };
  const trigger = { getAttribute: () => "menu", focus: (options: {preventScroll: boolean}) => {
    assert.equal(options.preventScroll, true); focused++;
  } };
  const doc = { activeElement: active, getElementById: (id: string) => id === "menu" ? menu : null };
  const shell = { querySelector: () => trigger, contains: (element: unknown) => element === menu };
  const restore = new Function("document", source + "\nreturn restoreAudienceMenuFocus;")(doc);
  restore(shell);
  assert.equal(focused, 1);
  doc.activeElement = {};
  restore(shell); restore(null); restore({...shell, contains: () => false});
  assert.equal(focused, 1);
  doc.activeElement = active;
  restore({...shell, querySelector: () => null});
  restore({...shell, contains: () => false});
  assert.equal(focused, 1);
  assert.match(nav, /restoreAudienceMenuFocus\(navRef.current\);/);
});
