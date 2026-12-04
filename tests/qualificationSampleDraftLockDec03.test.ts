import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";

const source=readFileSync("app/demo/inspector-documents/page.tsx","utf8");
test("local sample validation locks the draft and recommended evidence shortcut",()=>{
  const form=source.match(/<form ref=\{formRef\}[\s\S]*?<\/form>/)?.[0]??"";
  assert.match(form,/aria-busy=\{saving\}/);
  const editable=Array.from(form.matchAll(/<(?:input|select)\b[^>]*>/g),match=>match[0]);
  assert.equal(editable.length,4);
  for(const field of editable)assert.match(field,/disabled=\{saving\}/);
  assert.match(form,/type="submit" disabled=\{saving\}/);
  assert.ok(source.includes('className="secondary" disabled={saving} onClick={() => { setFormError(""); setNotice(""); setQualificationId(item.id)'));
  assert.match(source,/input:disabled,select:disabled\{background:#e2e8f0;color:#475569;border-color:#94a3b8;opacity:1/);
});

test("duplicate local sample submissions are blocked until success or failure releases the lock",()=>{
  const handler=source.slice(source.indexOf("async function addQualification"),source.indexOf("const modalOpen"));
  const guard=handler.indexOf("if (sampleCheckInProgress.current) return;");
  const lock=handler.indexOf("sampleCheckInProgress.current = true;");
  const read=handler.indexOf("await file.slice");
  assert.ok(guard>=0 && lock>guard && read>lock);
  assert.match(handler,/finally \{ sampleCheckInProgress.current = false; setSaving\(false\); \}/);
  assert.match(handler,/verified: false/);
  assert.match(handler,/status: "Pending verification"/);
  assert.doesNotMatch(handler,/fetch\(|localStorage|indexedDB|supabase/);
});
