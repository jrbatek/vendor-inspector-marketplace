# December 2 — Inspector demo calendar rejected range focus

Scope: synthetic Month/Week date selection only. No writes, privacy changes or external connections. Rejecting a Shift-arrow or Shift-PageDown expansion beyond 62 days must retain the existing range, visible month/week and focused day. Successful keyboard selection and plain arrow navigation remain unchanged. Hosted Chromium exercises the Oct 31–Dec 31 boundary in Month and Week and verifies fictional availability remains unchanged.

Validation: 9 isolated exact-source behavior and JS parse checks passed. Local GitHub checkout unavailable due to DNS; require full Validate application, Autonomous QA and exact-head Vercel Preview READY before merge. Independent of global Nav PR #465; reconcile index and revalidate against new main before merge.
