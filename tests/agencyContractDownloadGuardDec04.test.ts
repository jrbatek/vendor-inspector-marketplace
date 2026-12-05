import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const source=readFileSync("components/AgencyContractsPanel.tsx","utf8");
test("fictional contract PDF generation serializes requests and always unlocks",()=>{
 for(const expected of ["const downloadInFlight=useRef(false);","if(!contract||downloadInFlight.current)return;","downloadInFlight.current=true;\n  setFeedback(null);setDownloading(id);","finally{downloadInFlight.current=false;setDownloading(null);}","disabled={downloading!==null}","{downloading===contract.id?\"Generating sample PDF...\":\"Download fictional PDF\"}","link.download=\"inspectsource-fictional-\"+contract.id+\".pdf\"","setFeedback({id,kind:\"error\"});"])assert.ok(source.includes(expected),expected);
 assert.doesNotMatch(source,/fetch\(|supabase/);
});
