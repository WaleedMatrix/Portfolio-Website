import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { chromium } from "playwright";

const base = new URL(process.env.LAB_URL ?? "http://127.0.0.1:3011");
const channel = process.env.LAB_BROWSER ?? "msedge";
const output = "docs/release";
const screenshots = output + "/screenshots";
const require = createRequire(import.meta.url);
const axeScript = require.resolve("axe-core/axe.min.js");
const scenes = ["particle-intelligence", "computational-sculpture", "digital-terrain"];
const pages = ["/", "/work/fleetmind", "/work/bankintel-ai", "/lab", "/resume", ...scenes.map(s => "/experiments/" + s)];
const profiles = { desktop: [1440, 900], tablet: [820, 1180], mobile: [390, 844] };
const errors = new Set();
const warnings = new Set();
const external = new Set();
const links = new Set();
const anchors = {};
const results = { browser: "", routes: [], links: [], audits: [], performance: [], checks: [], warnings: [], errors: [] };
const shot = (page, name, fullPage = false) => page.screenshot({ path: screenshots + "/" + name + ".png", fullPage, scale: "css" });
const interactionsOnly = process.argv.includes("--interactions");
const report = () => writeFile(output + (interactionsOnly ? "/interactions.json" : "/qa.json"), JSON.stringify(results, null, 2) + "\n");
const active = (page, mode) => page.locator(`[data-art-mode="${mode}"]`).waitFor({state:"attached"});
const sceneMode = (page, mode) => page.locator(`[data-mode="${mode}"]`).waitFor();
const key = (route) => route.split("/").filter(Boolean).at(-1) ?? "home";

function monitor(page) {
  page.on("pageerror", error => errors.add(page.url() + " " + error.message));
  page.on("console", message => {
    if (message.type() === "error") errors.add(page.url() + " " + message.text());
    if (message.type() === "warning") warnings.add(message.text());
  });
  return page;
}
async function go(page, route) {
  const response = await page.goto(new URL(route, base).href);
  assert.equal(response?.status(), 200, route);
  await page.evaluate(() => document.fonts.ready);
}
async function screenshotReady(page) {
  await page.locator(".route-transition").evaluate(async el => {
    await Promise.all(el.getAnimations().map(animation => animation.finished));
  });
  await page.locator("img").evaluateAll(async imgs => {
    await Promise.all(imgs.map(async image => { image.loading = "eager"; await image.decode(); }));
  });
}
async function fps(page, scene, profile, tier) {
  await page.waitForTimeout(2000);
  const canvas = page.locator("canvas").first();
  const start = await canvas.evaluate(c => c.labFrames.length);
  await page.waitForTimeout(5000);
  const info = await canvas.evaluate((c, offset) => {
    const gl = c.getContext("webgl2");
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    return { backingStore: [c.width, c.height], renderer: gl.getParameter(ext?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER), stamps:c.labFrames.slice(offset) };
  }, start);
  const {stamps, ...environment} = info;
  assert(stamps.length > 2, "Insufficient frames for " + scene);
  const intervals = stamps.slice(1).map((t, i) => t - stamps[i]).sort((a,b) => a-b);
  results.performance.push({ scene, profile, tier, viewport:page.viewportSize(), ...environment, frames:stamps.length,
    fps:+(1000 * intervals.length / (stamps.at(-1) - stamps[0])).toFixed(1),
    p95Ms:+intervals[Math.ceil(intervals.length * .95) - 1].toFixed(1) });
}
async function audit(page, profile, route) {
  await page.addScriptTag({path:axeScript});
  const violations = await page.evaluate(async () => {
    const {violations} = await window.axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa"]}});
    return violations.map(v => ({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}));
  });
  results.audits.push({profile,route,violations});
  for (const v of violations) console.log("Accessibility finding", profile,route,v.id,v.impact);
}
async function geometry(page, profile, route) {
  const layout = await page.evaluate(() => ({
    viewport:innerWidth, width:document.documentElement.scrollWidth,
    title:document.title, description:document.querySelector('meta[name="description"]')?.content,
    mains:document.querySelectorAll("main").length, heading:[...document.querySelectorAll("h1")].map(h=>h.textContent),
    ids:[...document.querySelectorAll("[id]")].map(e=>e.id),
    links:[...document.links].map(a=>a.href),
  }));
  assert(layout.width <= layout.viewport, profile + " overflows " + route + " at " + layout.width);
  assert.equal(layout.mains,1,route); assert.equal(layout.heading.length,1,route); assert(layout.description && layout.title);
  if (process.env.SITE_URL) {
    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    assert.equal(new URL(canonical).href, new URL(route, process.env.SITE_URL).href, "Canonical for " + route);
  }
  results.routes.push({profile,route,heading:layout.heading[0],title:layout.title,width:layout.width});
  anchors[route] = new Set(layout.ids);
  for(const href of layout.links) {
    const url = new URL(href);
    if(url.origin === base.origin) links.add(url.pathname+url.search+url.hash);
    else external.add(href);
  }
}
async function verifyLinks(request) {
  if (process.env.SITE_URL) {
    const sitemap = await (await request.get(new URL("/sitemap.xml", base).href)).text();
    for (const route of pages) assert(sitemap.includes("<loc>" + new URL(route, process.env.SITE_URL).href + "</loc>"));
    const robots = await (await request.get(new URL("/robots.txt", base).href)).text();
    assert(robots.includes(new URL("/sitemap.xml", process.env.SITE_URL).href));
    results.checks.push("Canonical URLs, eight sitemap entries and robots sitemap discovery");
  }
  for(const ref of [...links].sort()) {
    const url = new URL(ref,base);
    if (url.hash) assert(anchors[url.pathname]?.has(decodeURIComponent(url.hash.slice(1))), "Missing anchor "+ref);
    const response = await request.get(url.href.split("#")[0]);
    assert.equal(response.status(),200,ref);
    results.links.push({href:ref,status:response.status()});
  }
  for(const href of [...external].sort()) {
    const response = await request.get(href,{timeout:45000});
    results.links.push({href,status:response.status(),final:response.url()});
    assert(response.ok(),href+" "+response.status());
  }
}
async function behavior(page) {
  await go(page,"/?benchmark");
  await active(page,"live");
  await page.keyboard.press("Tab");
  assert.match(await page.locator(":focus").innerText(),/Skip to content/i);
  await page.keyboard.press("Enter");
  assert.equal(await page.locator(":focus").getAttribute("id"),"content-start");
  await page.getByRole("button",{name:"Pause artwork animation"}).click();
  await active(page,"paused");
  const frames = () => page.locator("canvas").evaluate(c => c.labFrames.length);
  const frozen = await frames();
  await page.waitForTimeout(250); assert.equal(await frames(),frozen);
  await page.getByRole("button",{name:"Resume artwork animation"}).click();
  await page.waitForTimeout(300); assert((await frames()) > frozen);
  await page.locator('a[href="#work"]').first().click();
  await page.locator("#work").waitFor();
  await page.waitForTimeout(1600);
  const offscreen = await frames(); await page.waitForTimeout(250); assert.equal(await frames(),offscreen);
  await page.getByRole("link",{name:"Open FleetMind case study"}).click();
  await page.getByRole("heading",{name:"FleetMind",exact:true}).waitFor();
  await page.getByRole("link",{name:/Next study/}).click();
  await page.getByRole("heading",{name:"BankIntel AI",exact:true}).waitFor();
  await page.getByRole("navigation",{name:"Main navigation"}).getByRole("link",{name:"Lab",exact:true}).click();
  const heat = page.getByRole("slider",{name:/temperature/i});
  const vibration = page.getByRole("slider",{name:/vibration/i});
  await heat.focus(); await heat.press("Home"); await vibration.focus(); await vibration.press("Home");
  assert.match(await page.locator("#signal .readout, #signal p[role=status]").innerText(),/Steady/);
  await heat.press("End"); assert.match(await page.locator("#signal p[role=status]").innerText(),/Thermal drift/);
  await heat.press("Home"); await vibration.press("End"); assert.match(await page.locator("#signal p[role=status]").innerText(),/Mechanical drift/);
  const query = page.getByLabel("Search the corpus");
  for(const [input,expected] of [["archive retention","Archive retention"],["incident response","Incident response"],["zzzzxyz","No matching terms"],["","Enter a query"]]) {
    await query.fill(input); await query.press("Enter");
    await page.locator("#retrieval [role=status]").filter({hasText:expected}).waitFor();
  }
  await page.locator("summary").click(); assert.equal(await page.locator("details[open] dt").count(),4);
  await go(page,"/resume");
  await page.evaluate(()=>{ window.print=()=>{document.body.dataset.printed="yes";}; });
  await page.getByRole("button",{name:/Print/}).click(); assert.equal(await page.locator("body").getAttribute("data-printed"),"yes");
  await page.emulateMedia({media:"print"});
  assert(!(await page.getByRole("button",{name:/Print/}).isVisible()));
  await page.emulateMedia({media:"screen"});
  for(const route of ["/", ...scenes.map(s=>"/experiments/"+s)]) {
    await page.emulateMedia({reducedMotion:"reduce"}); await go(page,route+"?benchmark");
    if(route === "/") { await active(page,"reduced"); assert(await page.locator("[data-art-mode] img").isVisible()); }
    else { await sceneMode(page,"Reduced motion"); assert(await page.getByRole("button",{name:"Pause"}).isDisabled()); }
    const before = await frames(); await page.waitForTimeout(300); assert.equal(await frames(),before);
  }
  await page.emulateMedia({reducedMotion:"no-preference"});
  results.checks.push("Keyboard skip link and main focus","Hero pause/resume and offscreen suspension","Navigation to both case studies and lab","Keyboard sensor input and all three classifications","Retrieval output, abstention, empty query and source corpus","Résumé print action and print stylesheet","Reduced motion on homepage and all graphics experiments");
}

await mkdir(screenshots,{recursive:true});
const browser = await chromium.launch({channel,headless:true});
try {
  results.browser=browser.version();
  if (interactionsOnly) {
    const context = await browser.newContext({viewport:{width:1440,height:900}});
    await behavior(monitor(await context.newPage()));
    await context.close();
  } else {
  for(const [profile,[width,height]] of Object.entries(profiles)) {
    console.log("Inspecting",profile);
    const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:profile==="desktop"?1:2,hasTouch:profile!=="desktop",isMobile:profile!=="desktop"});
    const page=monitor(await context.newPage());
    for(const route of pages) {
      await go(page,route+(route==="/" || route.startsWith("/experiments/")?"?benchmark":""));
      if(route === "/") await active(page,"live");
      if(route.startsWith("/experiments/")) await sceneMode(page,"Live WebGL");
      await geometry(page,profile,route);
      await screenshotReady(page);
      if (route==="/") {
        await shot(page,"home-"+profile);
        await shot(page,"home-full-"+profile,true);
        await fps(page,"Filament",profile,"DPR cap 1.35");
      } else if (!route.startsWith("/experiments/")) {
        await shot(page,key(route)+"-"+profile,true);
      } else if (profile === "desktop") {
        await fps(page,key(route),profile,await page.getByLabel("Quality").inputValue());
      }
      if(profile !== "tablet") await audit(page,profile,route);
      await report();
    }
    if(profile==="desktop") await behavior(page);
    await context.close();
  }
  const fallback = await chromium.launch({channel,headless:true,args:["--disable-webgl"]});
  try {
    const page=monitor(await fallback.newPage());
    for(const route of ["/",...scenes.map(s=>"/experiments/"+s)]) {
      await go(page,route); await screenshotReady(page);
      assert.equal(await page.evaluate(()=>document.createElement("canvas").getContext("webgl2") !== null),false);
      if (route==="/") { await active(page,"still"); assert(await page.locator("[data-art-mode] img").isVisible()); await shot(page,"hero-fallback"); }
      else { await sceneMode(page,"Still preview"); assert.equal(await page.locator("canvas").count(),0); }
    }
    results.checks.push("WebGL-disabled hero and three graphics experiment fallbacks");
  } finally { await fallback.close(); }
  await verifyLinks(browser.request ?? (await browser.newContext()).request);
  }
  const severe=results.audits.flatMap(a=>a.violations.filter(v=>["critical","serious"].includes(v.impact)));
  assert.equal(severe.length,0,"Serious or critical accessibility findings require review");
  assert.deepEqual([...errors],[]);
  results.passed=true;
} catch(error) {
  results.passed=false;
  results.failure=String(error);
  throw error;
} finally {
  results.warnings=[...warnings]; results.errors=[...errors];
  await report(); await browser.close();
}
