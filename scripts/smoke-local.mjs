import { spawn } from "node:child_process";

const port = 3100;
const base = `http://127.0.0.1:${port}`;
const routes = ["/", "/project-coordinator", "/inspectors", "/client-dashboard", "/demo/client", "/demo/client-inspections", "/demo/inspector", "/demo/agency", "/demo/inspector-selection-outcomes", "/demo/inspector-documents", "/demo/inspector-work-history", "/demo/inspector-income", "/demo/email-requirements", "/demo/client-agency-sourcing", "/demo/client-data", "/demo/agency-resources", "/demo/client-analytics", "/demo/client-operations", "/demo/agency-opportunities", "/demo/agency-affiliations", "/demo/agency-commercials", "/demo/inspector-affiliations"];

function assertDemoEntrySmoke(route, body) {
  const html = body.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  if (route.startsWith("/demo/")) {
    if (/Log in to view the (client|inspector|agency) workspace/i.test(html)) {
      throw new Error(`${route}: unexpected authenticated workspace placeholder`);
    }
    const buttons = html.match(/<button\b[^>]*\baria-label="Back to top"[^>]*>/g) || [];
    if (buttons.length !== 1 || !buttons[0].includes('aria-hidden="true"') || !/tabindex="-1"/i.test(buttons[0])) {
      throw new Error(`${route}: expected one initially hidden, untabbable Back to top control`);
    }
  }
  if (route === "/demo/client" || route === "/demo/client-inspections") {
    const count = (html.match(/<article\b[^>]*\bclass="[^"]*\binspection\b/g) || []).length;
    const opens = (html.match(/<button\b[^>]*>Open Inspection \+/g) || []).length;
    if (count !== 7 || opens !== 7 || html.includes("Log in to view the client workspace") || !html.includes("Seven fictional inspections")) {
      throw new Error(`${route}: expected seven fictional inspections and seven Open Inspection controls without the live login shell (found ${count}/${opens})`);
    }
  }
}

// All listed demo routes are direct public pages, never login or live redirects.
function assertPublicDemoResponse(route, status) {
  if (route.startsWith("/demo/") && status !== 200) {
    throw new Error(`${route}: expected public HTTP 200, got ${status}`);
  }
}

const child = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-p", String(port)],
  {
    env: {
      ...process.env,
      NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL || "https://ci-placeholder.supabase.co",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "ci-placeholder-anon-key",
    },
    stdio: ["ignore", "pipe", "pipe"],
  },
);

let output = "";
child.stdout.on("data", (chunk) => { output += chunk.toString(); });
child.stderr.on("data", (chunk) => { output += chunk.toString(); });

async function waitForServer() {
  for (let attempt = 0; attempt < 30; attempt += 1) {
    try {
      const response = await fetch(base);
      if (response.ok) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  throw new Error(`Local server did not become ready.\n${output}`);
}

let exitCode = 0;
try {
  await waitForServer();
  for (const route of routes) {
    const response = await fetch(base + route, { redirect: "manual" });
    assertPublicDemoResponse(route, response.status);
    if (response.status >= 400) {
      throw new Error(`${route} returned HTTP ${response.status}`);
    }
    const body = await response.text();
    if (!body || !body.toLowerCase().includes("inspectsource")) {
      throw new Error(`${route} did not render expected InspectSource content`);
    }
    if (route === "/") {
      const cards = Array.from(body.matchAll(/<article\b[^>]*class="[^"]*\baudienceCard\b[^"]*\b(clientCard|inspectorCard|agencyCard)\b[^"]*"[^>]*>([\s\S]*?)<\/article>/g));
      const audiences = ["client", "inspector", "agency"];
      if (cards.map(card => card[1]).join(",") !== audiences.map(audience => audience + "Card").join(",")) {
        throw new Error("Homepage audience order changed");
      }
      cards.forEach((card, index) => {
        const root = "/demo/" + audiences[index];
        const links = Array.from(card[2].matchAll(/href="([^"]+)"/g), match => match[1]);
        if (links.length !== 3 || links.some(link => link !== root && !link.startsWith(root + "#"))) {
          throw new Error("Homepage card routes outside its synthetic workspace: " + root);
        }
      });
    }
    if (response.ok) assertDemoEntrySmoke(route, body);
    if (route === "/demo/inspector-work-history" && !body.includes("Assignments Performed")) {
      throw new Error("Consolidated synthetic Work History did not render");
    }
    console.log(`Smoke OK: ${route} (${response.status})`);
  }
  // The retired Reports bookmark uses a framework redirect; its final destination
  // is verified in real Chromium by smoke-inspector-demo.mjs, not as a fixed HTTP status.
  const pdf = await fetch(base + "/api/demo/report?id=SAMPLE-ACT-1&download=1");
  const bytes = new Uint8Array(await pdf.arrayBuffer());
  if (!pdf.ok || !pdf.headers.get("content-type")?.includes("application/pdf") || new TextDecoder().decode(bytes.slice(0, 5)) !== "%PDF-") {
    throw new Error("Synthetic PDF download failed");
  }
  console.log("Synthetic PDF smoke passed.");
  console.log("Local route smoke tests passed.");
} catch (error) {
  exitCode = 1;
  console.error(error instanceof Error ? error.message : error);
  console.error(output);
} finally {
  child.kill("SIGTERM");
  await new Promise((resolve) => setTimeout(resolve, 250));
  if (!child.killed) child.kill("SIGKILL");
}

process.exit(exitCode);
