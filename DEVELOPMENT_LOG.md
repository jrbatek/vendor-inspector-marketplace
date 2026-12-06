# InspectSource — Development Log

This file is the current release/priority index. Detailed implementation notes are recorded in the dated `DEVELOPMENT_LOG_YYYY-MM-DD_*.md` files. Preserve earlier logs.

- December 6: Priority 1 calendar accessibility follow-on: empty List recovery used to unmount the focused button without restoring focus. Preserve displayed month, selected dates and fictional events; transfer focus to persistent Month tab when recovering by keyboard. Updated existing source and hosted Chromium regression; 8 isolated source checks and 2 handler cases passed. Full local checkout DNS-blocked; mandatory hosted checks and exact-head preview before merge. Independent of #480/#481 application and test files; #479 merged at 9ec33b35, production verification pending.

- December 6: #477 merged at `1b429ac7e55816b4e84eba8b6d80abdd2d13f449` following both required workflows 47595789118 / 47595789106 and Preview READY 5L1So8y7tmhYBdnNV3j1zzY3aTL1; production smoke pending. #479 Back-to-top URL guard; prior CI 47595814482 / 47595814476 and Preview READY HK1Th69x41P7qS2nQixAKhaWCKrc. Non-log files independent of #477, preserve exact previously tested blobs. Fresh full hosted validation required; local GitHub DNS remains blocked.

- December 5: #478 merged at `406757f196896270cc6bf8630755ef745576959a` after Validate application 47562758827 and Autonomous QA 47562758815 passed and exact-head Preview READY EPX3y4nzsSo9xjrwJHqtkw8deGXq. Production smoke pending. #477 non-log changes verified independent of #478, reconciled against new main; fresh hosted checks required.

- December 5: #476 merged at `e647875cbed7296de4378a0f6c31f06611d349b0` after Validate application 47528128129 and Autonomous QA 47528128101 passed and exact-head Preview READY JAx2FHpudfaLMPFy83wApSt5e2P7. Production verification pending. #477 passed both prior workflows and exact-head preview; non-log file base blobs checked unchanged, branch reconciled; fresh checks required.

- December 5: #477 both prior application workflows 47507716215 / 47507716267 passed and Preview READY FGSKGcYPUXgnCcwCpJimiMkr4iMT; manual review caught four under-indented lines invalidating the production-smoke YAML literal block. Corrected all four to existing indentation, verified removing additions exactly restores main workflow, added indentation regression that rejects original patch and passes corrected version. Fresh checks required. #475 merged at 8533ecc7; #476 reconciled separately.

- December 5: #476 merged at `e647875cbed7296de4378a0f6c31f06611d349b0` after Validate application 47528128129 and Autonomous QA 47528128101 passed and exact-head Preview READY JAx2FHpudfaLMPFy83wApSt5e2P7. Production verification pending. #478 passed both previous workflows 47528367006 / 47528366795 and exact-head preview; non-log file base blobs unchanged; fresh checks required.

- December 5: Client Demo P0 accessibility follow-on: seven outstanding-action register links previously had identical accessible names. Include fictional inspection ID, project and task while preserving visible label, href and existing detail behavior. Added fixture uniqueness and Chromium matching-link regression; isolated seven-name validation and exact source substitution passed. Full local checkout DNS-blocked; mandatory hosted CI and exact-head Preview READY required. Independent of Agency and production smoke work; no live auth/data changes.

- December 5: #475 merged at `8533ecc7d14dc53ebc722d18d9cfaa9af0352c03` after exact-head Validate application 47507457158 and Autonomous QA 47507457165 passed, Preview READY 2oBq3bkxec29Ff1Pj5B2WcmLZZtA. Production verification pending. #476 prior exact-head workflows 47507588721 / 47507588746 passed and Preview READY 9drumaLK5SDb1tJHba6hJN4fAhdF. Reconciled two non-overlapping roster browser hunks with the newly merged contract test; all other application/test blobs preserved; fresh checks required. #477 has malformed YAML block indentation despite successful application CI; correct before merge.

- December 5: #474 merged at `06624454f5601d48c14d5d17afb99cda84995d82` after Validate application 47465083330 and Autonomous QA 47465083343 passed, exact-head Preview READY WSEvAQuT1v51ZXLwMKBECkPNyYNr. Production verification pending. #475 both checks 47465107954 / 47465107930 passed on previous head; reconcile unchanged app/test blobs; require fresh checks. #476 blocked by legacy roster-preservation assertions; correction underway.

- December 4: #473 merged at `d48e54cb70333d54844701cd83c550cc2f36e8ed` after both exact-head workflows 47414119236 / 47414119297 passed and Preview READY A5A62L55YUDUBmvEXgatJWA5cUZe. Production verification pending. #474 passed both prior workflows 47414146082 / 47414146406 and Preview READY BMUQVemp5JNFQjvXuFMctFGwqKgg; unchanged application/test blobs reconciled on new main. Fresh checks required.

- December 4: #472 merged at `148993127109ae05e890f2a6254ec915844702d5` after exact-head Validate application 47349634665 and Autonomous QA 47349634621 passed and Preview READY BRg2bx8QFpApMfUGYtwjCwmBtFGx. Production verification pending. #473 passed exact-head workflows 47349657220 / 47349656713 and Preview READY 8XLr8vXvvYhZ9UzPUeoHGWKb5bWt; reconcile unchanged validated app/test blobs against #472 merge, preserving main's log; fresh checks required.

- December 4: #471 merged at `ae1020148db98cebac97ee2d610de489dc2b27fb` after both exact-head workflows 47312108763 and 47312108775 passed and Preview READY 7AUj2LCJcxVWS5FAXtcLebSYuuWk. Production verification pending. #472 passed previous full checks 47312148085 / 47312148130 and preview READY. Reconcile unchanged app/test blobs against #471 merge; fresh checks required.

- December 4: #470 merged at `38dd11ccf946a6102f1d2ce6b9823b1613a6cdc2` after exact-head Validate application 47248713631, Autonomous QA 47248712971, and Preview READY DAcAdvYqcpYJao2emxutxPVo6Qwa. Production verification pending. #471 prior exact-head checks 47248728417 and 47248729519 passed; unchanged demo app/test blobs reconciled against current main, fresh checks required.

- December 3: #469 merged at `8c117228f7deb290484bbba30fe9f680b9134556` after exact-head Validate application 47190961486, Autonomous QA 47190961459 and Preview READY 5PftNNhBYZwJ9JD9vcBpybxabrmR. Production READY n8HJ3du5LHx3xTjmfG8urwYdBMF2 and smoke 47248128219 passed. #471 previous exact-head workflows 47191236734 and 47191236759 passed; reconcile unchanged app/test blobs against #469 merge; fresh full checks and preview required.

- December 3: #468 merged at `9c355a3eba4056544876294bc1bbcd57addb4027`; exact-head Validate application 47122270806 and Autonomous QA 47122270744 passed, Preview READY 64KXWyv7PByo8iJDGP2ReYnLQ6wA, Production READY 9JauxrSfzqGVnYgyV9A7WA6Hhw3E and production smoke 47190748207 passed. Priority 6: add a synchronous in-flight guard to the fictional income PDF action to prevent repeated invocation before React renders its disabled state. Unlock in finally on success or failure. Ten isolated source checks passed; preserve selected-year report contents and feedback, no payment or live data changes. Full hosted checks and Preview READY required. Independent of #469/#470 except release index.

- December 3: #469 merged at `8c117228f7deb290484bbba30fe9f680b9134556` after exact-head Validate application 47190961486, Autonomous QA 47190961459 and Preview READY 5PftNNhBYZwJ9JD9vcBpybxabrmR. Production READY n8HJ3du5LHx3xTjmfG8urwYdBMF2 and smoke 47248128219 passed. #470 previous exact-head workflows 47191065167 and 47191065115 passed; reconcile unchanged app/test blobs against #469 merge; fresh full checks and preview required.

- December 3: #468 merged at `9c355a3eba4056544876294bc1bbcd57addb4027` after exact-head Validate application 47122270806, Autonomous QA 47122270744, Preview READY 64KXWyv7PByo8iJDGP2ReYnLQ6wA. Production READY 9JauxrSfzqGVnYgyV9A7WA6Hhw3E and smoke 47190748207 passed. #470 failed legacy bare-h2 source assertion; corrected to require new project heading ID and unchanged content; isolated exact regex passed. No app changes; require fresh hosted validation.

- December 3: #467 merged at `6889fa447580ce63d1aa3415040281af79671c99`; Validate application (47082983896), Autonomous QA (47082984051), exact-head Preview READY, exact-main Production READY (Fp1QzFaFQ3mhqy6ZNBfk217qzkPX), production smoke (47121962289) passed. Priority 5: repeated Work History assignment and PDF controls now reference the project heading and unique assignment/report reference via accessible descriptions. Preserves visible labels, ten fictional records, all filters, export URLs and navigation; no production data changes. 23 isolated assertions across both new tests passed; full hosted validation mandatory; local GitHub DNS still unavailable.

- December 3: #468 merged at `9c355a3eba4056544876294bc1bbcd57addb4027` after Validate application 47122270806, Autonomous QA 47122270744, exact-head Preview READY 64KXWyv7PByo8iJDGP2ReYnLQ6wA. Production status tracked separately.

- December 3: Priority 4: #469 previous exact-head Validate application 47122194906 and Autonomous QA 47122195678 passed; unchanged qualification draft lock and tests reconciled onto #468 merge. Preserve fictional-only local sample handling and require fresh hosted checks and exact-head Preview READY.


- December 3: #469 both hosted workflows failed at test transformation (unexpected closing parenthesis in regex, 660 passing / 1 failing). Replace the malformed regex with exact source substring assertion; execute both corrected tests against exact branch component (2/2 passed). No app change in this correction. Reconciled with #467 merge; fresh hosted checks required.

- December 3: PR #466 merged at `e217795c26fff698cc85ae95d647d4a077c07e21` after exact-head Validate application (47081848229), Autonomous QA (47081848201) and Vercel Preview READY. Production readiness/smoke checked separately. PR #469 reconciled; unchanged application/test blobs; fresh checks required.

- December 3 validation follow-up: Proactively apply the same ES5-compatible Array.from iterator conversion to the qualification test after #468 identified TS2802. Isolated exact iterator expressions compile with tsc --noEmit --strict --target es5 --lib dom,dom.iterable,esnext. Application code unchanged; require fresh mandatory hosted checks and Preview READY.

## December 3, 2026 — qualification sample draft lock

- Priority 4: keep synthetic qualification, issue/expiry date and file fields plus the recommendation shortcut stable during asynchronous local sample-header validation; synchronous ref guard blocks duplicate submissions and finally releases it for success/failure. Preserve pending-verification-only records and all existing file checks. Disabled controls have explicit readable colors (calculated contrast 6.15:1); isolated wiring/contrast checks passed. Full hosted Validate application, Autonomous QA and exact-head Preview READY required. No live upload, verification, privacy or database changes. Independent of #466/#467/#468 application and tests; reconcile release index sequentially.


- December 3: #467 merged at `6889fa447580ce63d1aa3415040281af79671c99` after exact-head Validate application (47082983896), Autonomous QA (47082984051) and Vercel Preview READY. #468 previous head passed both hosted workflows (47083071094, 47083071172); reconcile unchanged app/test blobs against new main and require fresh checks. Production status verified separately.

- December 3: PR #466 merged at `e217795c26fff698cc85ae95d647d4a077c07e21` after exact-head Validate application (47081848229), Autonomous QA (47081848201) and Vercel Preview READY. Production readiness/smoke checked separately. PR #468 reconciled; unchanged application/test blobs; fresh checks required.

- December 3 validation follow-up: Both initial workflows failed ES5 TypeScript compatibility of iterator spread in the new test (TS2802). Replace with Array.from; isolated exact iterator expressions compile with tsc --noEmit --strict --target es5 --lib dom,dom.iterable,esnext. Application code unchanged; require fresh mandatory hosted checks and Preview READY.

## December 3, 2026 — selection insights actionable evidence

- Priority 3: announce selected geography, expertise and inspection type in the existing comparison live region, including when equal counts or suppressed results would otherwise be ambiguous. Add four accessible review links to existing synthetic InspectorHub sections (qualifications, calendar, work history and opportunities). Keep ratings first, all minimum-cohort suppression and fictional-only privacy disclosures. 15 isolated source/wiring assertions passed; full hosted Validate application, Autonomous QA and exact-head Vercel Preview READY still required. Independent of #466/#467 application and test files; reconcile this index after earlier merges.


- December 3: PR #466 merged at `e217795c26fff698cc85ae95d647d4a077c07e21` after exact-head Validate application (47081848229), Autonomous QA (47081848201) and Vercel Preview READY (B53GgambXArYnUR8478A8gnWo9tL). Production readiness/smoke checked separately. PR #467 reconciled against this main; preserve unchanged application/test blobs; fresh checks required.

## December 3, 2026 — validation follow-up

- Both #467 workflows failed one legacy assertion (659/660 tests) requiring an obsolete hardcoded shortened action. Replace it with runtime card-fixture stage/action assertions and exact Hub wiring; retain all due-date, calendar-event and no-write guards. Isolated source/fixture checks passed; full hosted validation required.

## December 2, 2026 — active assignment card/detail parity

- Priority 2: the InspectorHub cards duplicated project names, stages and shortened next actions independently of their detail fixture. Use the existing fictional `DETAILS` source for all three cards, their exact stage and full next action; retain the shared due-date function and Open assignment focus/navigation. No live data or external integration. 20 isolated assertions on the exact new fixture functions and wiring passed; mandatory hosted checks and Preview READY before merge. Independent of #466 application and test files (shared release index only).

## December 3, 2026 — validation follow-up

- Both #466 workflows passed regression/type/build and failed InspectorHub browser setup waiting for Dec 31. Reset the fictional snapshot before each Month/Week boundary case, since changing view follows Start and re-filling identical End does not trigger onChange. Preserve all four rejection assertions. Isolated source/setup checks passed; browser reproduction and mandatory full hosted checks remain required.

## December 2, 2026 — Calendar rejected range follow-on

- PR #465 merged at `3dccbafc58a92aa6fd85c2f6a36c44d0f862c8e8` after exact-head Validate application (46959621450), Autonomous QA (46959621294) and Preview READY (8fAMGziGpeLRLP2RB2P2tD3Y24Lc); production smoke separately gated.
- PR #466: both initial workflows failed an older Home/End/PageUp/PageDown exact-source assertion, expecting the previous unconditional `extendSelection(next)`. Correct the assertion to require the new guard while preserving all no-write and navigation checks. Reconcile against current main; keep original calendar application and browser files intact. 15 isolated source/wiring assertions passed (not full CI); require fresh mandatory checks and Preview READY. See `DEVELOPMENT_LOG_2026-12-02_CALENDAR_REJECTED_RANGE.md`.

## December 2, 2026 — global menu keyboard and contrast follow-on

- PR #464 merged at `adb32750819bae86d945c19f3a29bf5683306ac3` after exact-head Validate application (46898553179), Autonomous QA (46898553033) and Vercel Preview READY (6v2rSCHE5v9zq3K73P3HEUEUWAyr). Exact production readiness/smoke checked separately.
- P0-B: open audience dropdown links were missed by the existing global contrast scan because it closed menus first. Audit actual menu links at rest, hover and keyboard focus (4.5:1 text contrast), including effective ancestor opacity, across six public demo paths and desktop/mobile widths. Escape restores focus to the opening button only when focus was inside its menu; no focus theft from other controls. Shared presentation/event handler only; no auth, database or matching changes. 17 isolated assertions/parse checks passed; local full checkout blocked by GitHub DNS; mandatory full hosted checks and Preview READY before merge.

## December 2, 2026 — global demo routing validation

- PR #463 merged at `cc7dfdf70d0bf37870d1be987fd0f9d0540a02f4` after exact-head Validate application and Autonomous QA passed (46856942523 / 46856942519), and exact-head Preview READY (99jR8FW1EM6Q8JHNfXFc5fqAPdVY). Production deployment verification pending at time of reconciliation.
- PR #464: previous Validate application failed one legacy exact-source assertion (654 passed, 1 failed; run 46857259282). Preserve the three-root predicate verbatim and OR the three nested routes; actual coverage unchanged. Reconcile onto #463 with no overlap in script or tests. 32 isolated compatibility, route inclusion, destination and wiring assertions passed; JavaScript parse passed. Full hosted validation and exact-head Preview READY remain required. Test-only; no live auth or data changes.

## November 23, 2026 — demo-only P0 regression work

- **PR #421 — Client Inspection history normalization** merged into `main` at `a28c6a0f0077f11b9063edb525b7074272513a46`. Absent/malformed legacy browser snapshots now normalize to seven fictional records, while valid synthetic filters remain restorable. Exact-head Validate application, Autonomous QA and Vercel Preview passed. Exact-main production Vercel READY and [smoke run 45153662414](https://github.com/jrbatek/vendor-inspector-marketplace/actions/runs/45153662414) passed. See `DEVELOPMENT_LOG_2026-11-23_CLIENT_HISTORY_STATE.md`.
- **PR #422 — Mobile Analytics Independent first-click diagnostics** merged at `fcbd1a526b55c9c392e28c116b5654135b59190c`. Fresh 390px and 320px hosted Chromium/Firefox documents check Independent/Agency/All (15/45/60 fictional records), focus and hit targets, page errors and transient recovery panels. Both mandatory exact-head workflows and Preview passed; production Vercel READY and [smoke run 45154626385](https://github.com/jrbatek/vendor-inspector-marketplace/actions/runs/45154626385) passed. See `DEVELOPMENT_LOG_2026-11-23_ANALYTICS_MOBILE_FIRST_CLICK.md`.
- **PR #423 — Real browser legacy-history regression** merged at `356780e8d19634c83be5f1d7eb2687214a68252d` after both exact-head CI checks and Vercel Preview READY. An independent Chromium page exercises malformed saved stage/sort and valid fictional Kickoff via actual Back/Forward without entering live Login. Vercel production READY verified; exact-main smoke must be checked separately. See `DEVELOPMENT_LOG_2026-11-23_CLIENT_MALFORMED_HISTORY_BROWSER.md`.
- **Back-to-top keyboard/history follow-on**: guard the shared demo-only floating button's pending settle timer against Tab/Enter/Escape, hash navigation and browser Back/Forward. Real hosted Chromium desktop test prevents a late scroll snap after a new navigation gesture. See `DEVELOPMENT_LOG_2026-11-23_BACK_TO_TOP_NAVIGATION.md` (CI/Preview/production gated).

- **PR #425 — Client Analytics CSV download lifecycle** merged into main at `9cbdeba40bb16b454d25041ed7b698217db48a51` after corrected exact-head CI, Vercel Preview READY and a safe rebase onto #424. The fictional CSV export now attaches the transient anchor, lets the browser take the download, then revokes the Blob URL after a short delay. Exact-main production READY/smoke to be verified separately. See `DEVELOPMENT_LOG_2026-11-23_ANALYTICS_CSV_DOWNLOAD.md`.
- **Filtered CSV browser-content regression** adds hosted Chromium verification of actual downloaded fictional Completed rows, including expected filtered row count, rather than trusting the filename alone. See `DEVELOPMENT_LOG_2026-11-23_ANALYTICS_CSV_CONTENT.md`.

- **PR #426 — Completed Analytics CSV browser-content verification** merged into main at `031d285fd533eb2e9c864e26568344b17ffa8d75` after both exact-head Validate application and Autonomous QA succeeded, with Vercel Preview READY. Tests verify real downloaded fictional CSV bytes, filtered row count and Completed statuses. Production Vercel READY and exact-main smoke are separate gates. See `DEVELOPMENT_LOG_2026-11-23_ANALYTICS_CSV_CONTENT.md`.
- **P0-B Source of Inspectors channel-disabled contrast coverage**: extend real Chromium sourcing smoke to check selected agency, unselected independent and selected independent channel buttons in disabled states, not just source selector buttons. Native disabled semantics and computed WCAG AA text contrast are required in 390px mobile demo. No live matching or commercial changes. See `DEVELOPMENT_LOG_2026-11-23_SOURCING_DISABLED_STATES.md`.

- **PR #427 — Source of Inspectors channel disabled-state contrast** merged into main at `93983abb10bd7c7c3005e6c41da5da4158f97a04` after exact-head Validate application and Autonomous QA passed with Vercel Preview READY. 390px hosted Chromium verifies selected agency, unselected independent and selected independent button contrast and disabled semantics. Production Vercel READY and exact-commit smoke are separate checks. See `DEVELOPMENT_LOG_2026-11-23_SOURCING_DISABLED_STATES.md`.
- **Client Preview request → Candidate CV browser regression**: hosted Chromium at desktop/mobile verifies both Natural Language and Structured Selection show two fictional available Houston candidates; View CV expands, and sample PDF downloads with real PDF bytes. See `DEVELOPMENT_LOG_2026-11-23_CLIENT_PREVIEW_CANDIDATES_BROWSER.md`. CI/Preview/production-gated.

- **Calendar focus boundary follow-on:** prevent repeated keyboard boundary actions from stealing focus during later date-field edits; real browser regression for Month and List. See `DEVELOPMENT_LOG_2026-11-23_CALENDAR_FOCUS_BOUNDARY.md`. PR #429 merged at `3098cb09286879746daae48ee204d5896218dcda` after exact-head validation and Preview READY; production verification separate.

- **Active Assignment keyboard focus:** focus detail heading and restore originating card on explicit Back. See `DEVELOPMENT_LOG_2026-11-23_ASSIGNMENT_KEYBOARD_FOCUS.md`. Reconciled onto #429; exact-head validation required.

- **PR #435 — Client inspection filter focus** merged at `7b12998b618c65c1721250cab013603232765fc2` after exact-head Validate application, Autonomous QA and Vercel Preview READY; production verification separate. See `DEVELOPMENT_LOG_2026-11-24_CLIENT_INSPECTION_CHIP_FOCUS.md`.
- **Qualifications local sample focus**: see `DEVELOPMENT_LOG_2026-11-24_QUALIFICATION_SAMPLE_FOCUS.md`; exact-head hosted checks and Preview required.

- **PR #436 — Qualifications local sample focus** merged at `dc6249ba85ffc4094baf8a3195955a9d3d3237fc` after both exact-head CI workflows and Vercel Preview READY; production verification separate.
- **PR #430 — Active Assignment keyboard focus** merged at `34ed4f6356065d1ba113f2e1ac68482bc3bd1fe4` after both exact-head CI workflows passed and Vercel Preview READY. Production verification is separate. #431 and #432 reconciled onto this main; #432 had an obsolete source assertion for the old standalone return URL, corrected to require `#insights`. Both require fresh CI/Preview.
- **Work History filter keyboard recovery**: clearing a chip restores focus to its matching persistent filter, avoids duplicate live result announcements, and preserves other active criteria. See `DEVELOPMENT_LOG_2026-11-24_WORK_HISTORY_FILTER_FOCUS.md`. CI/Preview/production-gated.
- **PR #431 — Structured Candidate CV announcement** merged at `897066e0e427932060ddb9ac7ee6f429acfde68e` after exact-head Validate application, Autonomous QA and Vercel Preview READY; production verification separate. #432 and #433 reconciled against this main for fresh validation.
- **PR #432 — Selection Insights return navigation** merged at `a5b137b71df90d319dffdd9ca966495420df25b1` after both exact-head workflows and Vercel Preview READY. Production verification separate. Work History and Income CSV browser coverage require reconciliation and fresh validation.
- **PR #435 — Client inspection filter focus** merged at `7b12998b618c65c1721250cab013603232765fc2` after exact-head Validate application, Autonomous QA and Preview READY. Production verification separate. See `DEVELOPMENT_LOG_2026-11-24_CLIENT_INSPECTION_CHIP_FOCUS.md`.

- **PR #433 — Work History filter focus** merged at `7769d89e43f6ffe468312dedde171885def90250` after both required exact-head workflows and Preview READY; production verification separate. PR #434 reconciled onto this main for fresh validation.
- **Income CSV browser verification**: see `DEVELOPMENT_LOG_2026-11-24_INCOME_CSV_BROWSER.md`. CI/Preview/production gated.

- **PR #434 — Income CSV browser verification** merged at `67cddcb392efed3ccd21eda0ad65b4a6a304b3dd` after both exact-head workflows and Preview READY; production verification separate.
- **PR #438 — Restore keyboard focus in fictional Agency resource search**: see `DEVELOPMENT_LOG_2026-11-25_AGENCY_RESOURCE_FOCUS.md`; reconciled onto #434 for fresh checks.

- **PR #438 — Agency resource keyboard recovery** merged at `84732c0a14c30b34564d06b5b2ef38de9abb37d8` after both exact-head mandatory workflows and Preview READY; production verification separate.
- **PR #439 — Restore keyboard focus after resetting fictional Agency opportunities**: see `DEVELOPMENT_LOG_2026-11-25_AGENCY_OPPORTUNITY_RESET.md`; reconciled onto #438 for fresh exact-head checks.

- **PR #439 — Agency opportunity reset focus** merged at `95707771139c8265acfa506f6699c1716a129553` after both mandatory exact-head checks and Preview READY; production verification separate.
- **PR #440 — Verify actual PDFs for all three fictional Agency contracts**: see `DEVELOPMENT_LOG_2026-11-25_AGENCY_CONTRACT_PDF_BROWSER.md`; reconciled onto #438 for fresh exact-head checks.
- PR #440 reconciled onto #439 for fresh checks.

- **PR #440 — Agency contract PDF verification** merged at `48b029569e4faecfe63fcdf28975c76c4052f20f` after both exact-head workflows and Preview READY; production verification separate.
- **PR #444** reconciled onto #440. P0 preview hydration: both prior workflows failed at tests/clientNaturalLanguageInlinePreviewNov13.test.ts because the older literal markup assertion omitted the new disabled guard. Corrected the assertion to require both handler and guard; single-click browser checks unchanged. Fresh hosted checks required; original first-click cause unproven. Dated note: DEVELOPMENT_LOG_2026-11-26_CLIENT_PREVIEW_HYDRATION.md.

- **PR #444** merged at `5e5450ac16a9f2a58da84993fffd25daee58ec11` after both hosted checks and exact-head Preview READY; exact-main production READY verified; smoke separate. First-click hydration cause remains a hypothesis.
- **PR #445**: corrected three TS2802 errors in the new regression harness by using Array.from instead of spreading MapIterator values under the repository ES5 target. Exact ES5 strict isolated typecheck and three deterministic tests passed locally. Reconciled on #444, full hosted revalidation mandatory.

- **PR #445** merged at `cd9c405e922ffa107c8e304baa28c138c86a8aad` after exact-head mandatory checks and Preview READY; production verification separate.
- **PR #444** merged at `5e5450ac16a9f2a58da84993fffd25daee58ec11` after both exact-head workflows and Preview READY; exact-main production READY and smoke run 45926063195 passed.
- Calendar invalid-range selection: use the already-validated UTC date range for pressed states across Month, Week and List; no selection when inputs are blank or exceed 62 days. Real browser regression for invalid input and recovery, no availability write. See DEVELOPMENT_LOG_2026-11-26_CALENDAR_INVALID_SELECTION.md; mandatory hosted checks and preview required.
- PR #446 reconciled onto #445; fresh checks required.

- **PR #446** merged at `2979ba638accee9089a1ae6b75cba363fb6c6981` after both exact-head validation workflows and Vercel Preview READY. Production verification separate.
- **PR #447** assignment action-filter result announcement reconciled onto #446; fresh hosted checks required. See `DEVELOPMENT_LOG_2026-11-27_ASSIGNMENT_ACTION_ANNOUNCEMENT.md`.

- **PR #447** merged at `9c1d1084bcee26c4f4d3f84cba0894d066af3f30` after exact-head mandatory checks and Preview READY; production verification separate.
- **PR #448** Selection Insights: ordinal labels, reset focus and all eight fictional cohort tests. Previous Validate application failed in unrelated global control audit at mobile /demo/client-operations scroll-to-top wait, line 598. Reconciled on #447; mandatory fresh checks required. See DEVELOPMENT_LOG_2026-11-27_INSIGHTS_COHORT_COVERAGE.md.

- **PR #448** merged at `385f38d89dfb9ef10bdbec430524ab460784669c` after exact-head Validate application and Autonomous QA SUCCESS, Vercel Preview READY; production verification separate.
- **PR #449** qualification recommendation stale feedback correction reconciled on #448; fresh checks required. See DEVELOPMENT_LOG_2026-11-27_QUALIFICATION_RECOMMENDATION_FEEDBACK.md.

- **PR #449** merged as `cd43070e024745882e8b0eef99f2b751c4529dd3` after exact-head mandatory workflows and Preview READY; production verification separate.
- **PR #450** both CI workflows failed on the obsolete literal source assertion in tests/inspectorWorkHistoryDateRecovery.test.ts. Updated the assertion to require the focus-restoring handler and keyboard Enter/browser focus check, preserving all date recovery and independent filter assertions. Reconciled onto #449; fresh full CI/Preview required. See DEVELOPMENT_LOG_2026-11-27_WORK_HISTORY_RECOVERY_FOCUS.md.

- **PR #450** merged at `09ffae8cb7df03c916c1139cc9dd28c9501ada8c` after both exact-head workflows and Vercel Preview READY; exact-main production READY and smoke run 46152183648 passed.
- **PR #451** both prior CI runs timed out during rapid repeated fictional text downloads. Reproduced Chromium's download throttle locally (10 successes then timeout on 11th; fresh document succeeds). Isolate each year in a fresh browser page; local isolated 8/9/8 downloads passed, all real file-byte assertions preserved. Reconciled onto #450; full hosted validation required.

- **PR #451** merged at `ff185b224218c9cd5509850ff0b0a2e799105285` after exact-head mandatory checks and Preview READY; production verification separate.
- **PR #450** merged at `09ffae8cb7df03c916c1139cc9dd28c9501ada8c` after both exact-head workflows and Preview READY; exact-main production READY and smoke run 46152183648 passed.
- **PR #443** reconciled onto #450; prior mandatory workflows passed, fresh exact-head checks required.
- PR #443 reconciled onto #451; full hosted checks required.

- PR #443 merged at `c32317763d2af742ca8b12550f3c30196c70991c` after both exact-head workflows and Preview READY; production verification pending.
- PR #453: both workflows failed on two older homepage assertions expecting live links inside demo cards. Updated assertions to require synthetic targets and verify live search, Login and registration remain separately accessible. Reconciled onto #443; hosted checks required.

- PR #453 merged at `104e3da011b0b405bcb235c97f252258a54106da`; both hosted workflows, Preview READY, production READY, seven public synthetic inspections and all nine homepage demo links verified by HTTP.
- Client Inspections filter recovery: restore focus to persistent stage/start-date control after reset or date correction, including disappearing empty-state controls. Browser regression tests preserve existing seven-record and unrelated-filter assertions. Local Git DNS unavailable; mandatory hosted validation pending.

- **PR #455** merged at `2b93e3fd6ee90e351ff6c15b905fc788dd0cfcdc`; both mandatory workflows, exact-head Preview READY, production READY, production smoke run 46270154918 and public seven-inspection content passed.
- PR #453 merged at `104e3da011b0b405bcb235c97f252258a54106da` after both mandatory workflows and exact-head Preview READY; production verification separate.
- PR #452 previously passed both workflows; reconciled onto #453, fresh validation required. Earlier unrelated Work History target-size failure tracked in #454.
- PR #452 reconciled onto #455; previously validated application files retained unchanged; fresh exact-head hosted checks required. Issue #154 now closed in GitHub (November 29); causal fix not independently established in this run.

- **PR #452** merged at `85f9562c20753ca0e2881758a4b5023321fa0e54` after both exact-head mandatory workflows and Vercel Preview READY; exact-commit production READY verified. Production smoke separate.
- Calendar #456 failed both mandatory regression workflows (643/645 passed in Validate application); two Nov 17 source contracts expected the old single-line Shift handler. Update both to require recovery of the focused date before extending; add real Month Shift-click and Shift-arrow recovery coverage, preserving existing invalid-range and no-write tests.

- **PR #456** merged at `9e1a9ec377fbc0ba50af2cd6e80ae2df07d4a7e4` after exact-head Validate application and Autonomous QA success and Vercel Preview READY. Production verification separate.
- **PR #457** reconciled onto #456; prior regression run passed 646/647. The legacy assignment identity assertion required `inspector` to be the final URL parameter; corrected it to require the inspector and new scenario parameter helper in the same PDF URL. Positive and missing-inspector negative controls passed. Full hosted checks and Preview READY required; no live data or auth changes.

- **PR #457** merged at `d0e608dec6081b5060910ba75efd6ca5d99cf1d1` after exact-head Validate application and Autonomous QA success and Vercel Preview READY. Production confirmation separate.
- **PR #458** both hosted workflows failed; Validate application regression, typecheck and build passed, but InspectorHub browser test timed out finding a heading inside the comparison card. Scope text matching directly to the comparison article, assert exactly one card, and retain both verification-value assertions plus all cohort privacy checks. Revalidate against #457.

- **PR #458** merged at `867dd26fee2729404c53f92c94186fda991d325e` after exact-head Validate application and Autonomous QA success and Preview READY; production confirmation separate.
- PR #459 previous exact-head mandatory workflows passed; reconciled onto #458 with unchanged application/test blobs and fresh validation required.

- **PR #457** merged at `d0e608dec6081b5060910ba75efd6ca5d99cf1d1`; exact-head Validate application and Autonomous QA passed, Preview READY and exact-main production READY verified. Both Client Demo HTML routes returned 200 with Open Inspection controls and no login-required shell.
- Qualifications: clarify fictional region and fit scoring and show already-added unverified sample counts without changing rank, treating uploads as held evidence, or claiming job eligibility. Isolated exact helper strict ES5 compile and six assertions passed; full hosted checks and Preview READY remain mandatory. No live data or production matching changes.

- **PR #459** merged at `96515d21390ff99dc8654915c2beafe87ad75add` after both exact-head mandatory workflows succeeded and Preview READY; production confirmation pending.
- PR #454: previous exact-head workflows passed. Reconciled onto #459 with application/test blobs unchanged; fresh validation required.
- **PR #458** merged at `867dd26fee2729404c53f92c94186fda991d325e` after both mandatory workflows and Preview READY; production verification separate.
- PR #454 previous mandatory workflows passed; reconciled onto #458 with unchanged application/test blobs. Fresh hosted validation required.
- **PR #457** merged at `d0e608dec6081b5060910ba75efd6ca5d99cf1d1` after exact-head mandatory workflows and Preview READY; exact-main production READY confirmed.
- **PR #454** previous exact-head mandatory workflows passed; non-overlapping changes reconciled onto #457 preserving all source/test blobs. Fresh exact-head validation required.

- **PR #454** merged at `33fbdc70124d70d09fc60f8e6617617f37daaf7c` after both mandatory exact-head workflows succeeded and Preview READY; production verification separate.
- PR #461: both workflows failed the legacy source-string assertion in clientInspectionActionRegister.test.ts (651/652 passed in Validate application). Replace the obsolete source assertion with executable positive/negative cases against the exact smoke helper for both Client routes; 14 isolated cases passed. Reconcile onto #454; full hosted validation and exact-head Preview required.

- **PR #461** merged at `2504954f0c8f4c39a7eda6a3f8eaa2081d9d0a4b` after both exact-head mandatory workflows succeeded and Preview READY. Production verification separate.
- PR #460: both mandatory workflows passed on previous head; reconcile onto #461 with application and test blobs unchanged. Fresh exact-head hosted validation and Preview READY required.

- **PR #461** exact-main production READY confirmed; both public Client Demo routes HTTP 200 with seven Open Inspection controls and no login shell.
- **PR #460** merged at `fd104778564520b720aee2ca05b647fd49ea6650` after exact-head Validate application and Autonomous QA success and Preview READY; production confirmation separate.
- PR #442: reconcile non-overlapping application/test blobs onto #460; preserve exact blob SHAs. Fresh hosted validation and Preview READY required.

- **PR #442** merged at `4dec8c7f4adaab235e61babef28456f15720e903` after exact-head mandatory workflows and Preview READY; exact production deployment READY verified.
- PR #462: Validate application passed; Autonomous QA failed existing Client mobile stacking assertion. Reconcile non-overlapping smoke/test blobs onto #442 and sample both mobile layout rectangles atomically after media-query application; keep original geometry criteria and add diagnostics. Six isolated geometry cases and 100 response cases passed; full browser revalidation required, no proven application root cause. No live application changes.

- **PR #462** merged at `a3b05b9b3f35a296e301daa1fb9e6fbb30c445fa` after exact-head Validate application and Autonomous QA succeeded (runs 46663938895 / 46663939043); exact-head Preview and exact-main production READY confirmed.
- **PR #441** previous Validate application and Agency-specific Chromium checks passed; global Autonomous QA failed at mobile Client Operations Back to top setup (run 46663698975, line 610, scrollY >= 350 timeout). Reconcile the three unchanged Agency source/test/note blobs onto #462. Strengthen forward navigation assertion and reload the actual standalone Client Operations route before the separate scroll test, retaining every threshold/focus/activation assertion. Isolated JavaScript parse check passed. Hypothesized history restoration race, not a confirmed application root cause. Fresh mandatory hosted checks and exact-head Preview READY required. Local GitHub DNS still unavailable.

- **PR #441** merged at `99b5106ca91ab6c2acc34b940c54ccd4b6f7573b` after both mandatory workflows succeeded (46733323168 / 46733322914) and exact-head Preview READY; exact-main production READY confirmed.
- **PR #463** both mandatory workflows failed built-route smoke at legacy Inspector Reports fixed HTTP 307 assertion (run 46733661994); all 22 listed routes including four new canonical routes returned 200. Actual response status/location not logged; do not infer application root cause. Preserve strict canonical HTTP checks; move legacy destination assertion to existing Chromium navigation, require same origin, exact path/hash, no query, active Work History and synthetic disclosure. Reconcile onto #441 and rerun all hosted gates. No application changes.

- **December 2 — PR #463:** both mandatory workflows failed regression tests (46792538604 / 46792537540; Validate application 654/656 passed). Two existing source assertions require adjacent pathname/hash comparisons; the new predicate had inserted the query comparison between them. Reorder the four conjuncts without changing semantics or weakening any test: exact pathname/hash, same origin, empty query. 74 isolated predicate, route response, and compatibility assertions passed; exact-head hosted suite, build, browser QA and Preview READY remain required. Local GitHub DNS still unavailable; no application or production data changes.

## Outstanding priority / safety boundaries

- **#321** browser Back/Forward and deep-link restoration: CLOSED on November 23 after state-normalization and real Chromium Back/Forward coverage (#421/#423); preserve regression coverage and reopen on any reproduced recurrence.
- **#154** intermittent graphical-browser Independent Source Type crash: still OPEN until a reproducible client stack and causal fix are verified. Hosted regression coverage has grown, but lack of reproduction does not prove resolution.
- **Review-gated:** PR #288 (live anonymous access), #360 (demo/live provenance), #56 (production write rules). Do not autonomously merge live auth/RLS/privacy, banking/payments, external credentials or production matching changes.
- **Public Client Demo:** retain seven clearly labeled synthetic active inspections, working details/milestones/reports/NCR/actions/filtering, persistent one-page sidebar, and no-login routing. Never seed fictitious records into the production database.
- **Release gates:** local checks when available or GitHub-hosted CI (tests, synthetic, migrations, typecheck, production build, Chromium), both mandatory workflows SUCCESS, exact-head Vercel Preview READY, sequential merge, exact-main production READY and smoke PASS. Do not use Vercel pushes as debugging.

The recurring owner-approved development automation remains enabled. No schedule or authorization changes are made by these demo-only PRs.
