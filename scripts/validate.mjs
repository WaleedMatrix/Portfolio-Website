import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { chromium, devices } from "playwright";

const base = process.env.LAB_URL ?? "http://127.0.0.1:3000";
const channel = process.env.LAB_BROWSER ?? "msedge";
const snapshots = "docs/release/graphics";
const routes = ["particle-intelligence", "computational-sculpture", "digital-terrain"];
const flags = process.env.LAB_SOFTWARE === "1" ? ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] : [];
const browser = await chromium.launch({ channel, headless: true, args: flags });
const errors = [];
const warnings = [];
const results = [];
const checks = [];
await mkdir(snapshots, { recursive: true });

function monitor(page) {
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(`${message.text()} ${message.location().url}`);
    if (message.type() === "warning") warnings.push(message.text());
  });
  return page;
}

function mode(page, value) {
  return page.locator(`[data-mode="${value}"]`).waitFor();
}

async function open(page, route, suffix = "") {
  const response = await page.goto(`${base}/experiments/${route}${suffix}`);
  assert.equal(response.status(), 200);
}

async function savePoster(page, filename) {
  const png = await page.screenshot({ clip: await page.locator("canvas").boundingBox(),
    style: ".stage-type, .stage-foot { visibility: hidden !important; }", scale: "css" });
  const { default: sharp } = await import("sharp");
  await sharp(png).webp({ quality: 88 }).toFile(`public/stills/${filename}.webp`);
}

async function measure(page) {
  await page.waitForTimeout(2000);
  const before = await page.locator("canvas").evaluate((canvas) => canvas.labFrames.length);
  await page.waitForTimeout(5000);
  const data = await page.locator("canvas").evaluate((canvas, start) => ({
    frames: canvas.labFrames.slice(start),
    backingStore: [canvas.width, canvas.height],
  }), before);
  const frames = data.frames;
  assert(frames.length > 2, "Rendered frame sample was too small");
  const intervals = frames.slice(1).map((value, index) => value - frames[index]).sort((a, b) => a - b);
  return {
    ...data,
    frames: frames.length,
    fps: Number(((frames.length - 1) * 1000 / (frames.at(-1) - frames[0])).toFixed(1)),
    p95Ms: Number(intervals[Math.ceil(intervals.length * 0.95) - 1].toFixed(1)),
  };
}

try {
  const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const page = monitor(await desktop.newPage());
  assert.equal((await page.goto(base)).status(), 200);
  await open(page, routes[0]);
  await mode(page, "Live WebGL");
  const environment = await page.locator("canvas").evaluate((canvas) => {
    const gl = canvas.getContext("webgl2");
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    return {
      renderer: gl.getParameter(info?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER),
      vendor: gl.getParameter(info?.UNMASKED_VENDOR_WEBGL ?? gl.VENDOR),
      glsl: gl.getParameter(gl.SHADING_LANGUAGE_VERSION),
      userAgent: navigator.userAgent,
    };
  });

  for (const route of routes) {
    console.log(`Validating ${route}`);
    await open(page, route, "?benchmark");
    await mode(page, "Live WebGL");
    await page.screenshot({ path: `${snapshots}/${route}-desktop.png`, fullPage: true });
    for (const quality of ["balanced", "low", "high"]) {
      await page.getByLabel("Quality").selectOption(quality);
      results.push({ scene: route, profile: "desktop", quality, ...await measure(page) });
    }
  }

  await open(page, routes[0], "?benchmark");
  await mode(page, "Live WebGL");
  await page.getByLabel("Particles").selectOption("48000");
  await page.getByRole("button", { name: "Disperse" }).click();
  await page.getByRole("button", { name: "Reassemble" }).waitFor();
  await page.getByRole("button", { name: "Pause" }).click();
  await mode(page, "Paused");
  const frames = () => page.locator("canvas").evaluate((canvas) => canvas.labFrames.length);
  const pausedFrames = await frames();
  await page.waitForTimeout(450);
  assert.equal(await frames(), pausedFrames);
  await page.getByRole("button", { name: "Resume" }).click();
  await mode(page, "Live WebGL");
  // Headless Chromium does not reliably hide tabs. Exercise the real listener with a controlled visibility value.
  const setHidden = (hidden) => page.evaluate((value) => {
    Object.defineProperty(document, "hidden", { configurable: true, value });
    document.dispatchEvent(new Event("visibilitychange"));
  }, hidden);
  await setHidden(true);
  await mode(page, "Paused");
  const hiddenFrames = await frames();
  await page.waitForTimeout(450);
  assert.equal(await frames(), hiddenFrames);
  await setHidden(false);
  await mode(page, "Live WebGL");
  await page.waitForTimeout(450);
  assert((await frames()) > hiddenFrames);
  await page.getByRole("navigation", { name: "Graphics experiments" }).getByText("Computational Sculpture").click();
  await page.getByRole("heading", { name: "Computational Sculpture" }).waitFor();
  await mode(page, "Live WebGL");
  checks.push("Portfolio root, direct experiment URLs, lab links, quality and density controls, disperse control, pause/resume, simulated visibility change");

  const mobile = await browser.newContext({ ...devices["Pixel 7"], viewport: { width: 390, height: 844 } });
  const touch = monitor(await mobile.newPage());
  if (process.env.LAB_WRITE_STILLS === "1") await mkdir("public/stills", { recursive: true });
  for (const route of routes) {
    await open(touch, route, "?benchmark");
    await mode(touch, "Live WebGL");
    assert.equal(await touch.getByLabel("Quality").inputValue(), "low");
    assert(await touch.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await touch.screenshot({ path: `${snapshots}/${route}-mobile.png`, fullPage: true, scale: "css" });
    results.push({ scene: route, profile: "mobile emulation", quality: "low", ...await measure(touch) });
    if (process.env.LAB_WRITE_STILLS === "1") {
      await touch.emulateMedia({ reducedMotion: "reduce" });
      await mode(touch, "Reduced motion");
      await savePoster(touch, `${route}-mobile`);
      await touch.emulateMedia({ reducedMotion: "no-preference" });
    }
  }
  await mobile.close();
  checks.push("Mobile layout, no horizontal overflow, default low tier");

  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const route of routes) {
    await open(page, route, "?benchmark");
    await mode(page, "Reduced motion");
    assert.equal(await frames(), 0);
    assert(await page.getByRole("button", { name: "Pause" }).isDisabled());
    if (process.env.LAB_WRITE_STILLS === "1") {
      await savePoster(page, route);
    }
    if (route === routes[0]) {
      const before = await page.locator("canvas").screenshot();
      await page.getByRole("button", { name: "Disperse" }).click();
      const after = await page.locator("canvas").screenshot();
      assert(!before.equals(after), "Reduced-motion state change should render a different still");
      assert.equal(await frames(), 0);
    }
  }
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await mode(page, "Live WebGL");
  await page.locator("canvas").evaluate((canvas) => {
    const context = canvas.getContext("webgl2");
    context.getExtension("WEBGL_lose_context").loseContext();
  });
  await mode(page, "Still preview");
  assert.equal(await page.locator("canvas").count(), 0);
  checks.push("Reduced motion on all routes, still pose change, runtime preference update, forced context loss");

  const fallback = await chromium.launch({ channel, headless: true, args: ["--disable-webgl"] });
  try {
    const still = monitor(await fallback.newPage({ viewport: { width: 1440, height: 900 } }));
    for (const route of routes) {
      await open(still, route);
      await mode(still, "Still preview");
      assert.equal(await still.locator("canvas").count(), 0);
      assert(await still.getByLabel("Quality").isDisabled());
      for (const variant of ["", "-mobile"]) {
        const response = await still.request.get(`${base}/stills/${route}${variant}.webp`);
        assert.equal(response.status(), 200);
      }
    }
    await still.screenshot({ path: `${snapshots}/webgl-disabled.png`, fullPage: true });
    checks.push("WebGL disabled fallback and poster availability on all routes");
  } finally {
    await fallback.close();
  }
  assert.deepEqual(errors, []);
  console.log("All browser checks passed");
  await writeFile(snapshots + "/browser-results.json", JSON.stringify({
    browser: browser.version(), environment, results, checks, errors, warnings: [...new Set(warnings)],
  }, null, 2) + "\n");
} finally {
  await browser.close();
}

