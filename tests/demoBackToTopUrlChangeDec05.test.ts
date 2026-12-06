import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
const source = readFileSync("components/DemoBackToTop.tsx", "utf8");
const smoke = readFileSync("scripts/smoke-demo-control-visibility.mjs", "utf8");

test("a silently changed demo URL invalidates both delayed back-to-top callbacks", () => {
  const start = source.indexOf("const backToTop = () =>");
  const capture = source.indexOf("const returnUrl = window.location.href;", start);
  const scroll = source.indexOf("window.scrollTo", capture);
  const settle = source.indexOf("settleTimer.current = window.setTimeout", scroll);
  const firstGuard = source.indexOf("if (window.location.href !== returnUrl)", settle);
  const focus = source.indexOf('document.getElementById("main-content")', firstGuard);
  const correction = source.indexOf("correction.current?.schedule", focus);
  const secondGuard = source.indexOf("if (window.location.href !== returnUrl) return;", correction);
  const delayedScroll = source.indexOf("window.scrollTo", secondGuard);
  const ordered = [start, capture, scroll, settle, firstGuard, focus, correction, secondGuard, delayedScroll];
  ordered.forEach((value, index) => assert.ok(value >= 0 && (index === 0 || value > ordered[index - 1])));
  const cancelled = source.slice(firstGuard, focus);
  assert.ok(cancelled.includes("returningToTop.current = false;"));
  assert.ok(cancelled.includes("settleTimer.current = null;"));
  assert.ok(cancelled.includes("setVisible(window.scrollY >= SCROLL_THRESHOLD);"));
  assert.ok(cancelled.includes("return;"));
  assert.ok(smoke.includes('history.replaceState(history.state, "", next)'));
  assert.ok(smoke.includes("Demo Back to top silently changed URL and unexpectedly snapped back"));
});
