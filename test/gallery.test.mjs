import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { EventEmitter, once } from "node:events";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

const root = new URL("../", import.meta.url);
const chromePath =
  process.env.CHROME_PATH ??
  (process.platform === "darwin"
    ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
    : "google-chrome");

async function serveGallery(context) {
  const server = createServer(async (request, response) => {
    const { pathname } = new URL(request.url, "http://localhost");
    const file = pathname === "/" ? "index.html" : pathname.slice(1);
    if (file !== "index.html" && !/^[\w-]+\/shader\.glsl$/.test(file)) {
      return response.writeHead(404).end();
    }
    try {
      const data = await readFile(new URL(file, root));
      response.setHeader(
        "Content-Type",
        file === "index.html" ? "text/html" : "text/plain",
      );
      response.end(data);
    } catch {
      response.writeHead(404).end();
    }
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  context.after(() => server.close());
  return `http://127.0.0.1:${server.address().port}`;
}

async function launchChrome(context) {
  const profile = await mkdtemp(join(tmpdir(), "shader-gallery-"));
  const chrome = spawn(
    chromePath,
    [
      "--headless",
      "--no-first-run",
      "--no-default-browser-check",
      "--enable-unsafe-swiftshader",
      `--user-data-dir=${profile}`,
      "--remote-debugging-pipe",
      "about:blank",
    ],
    { stdio: ["ignore", "ignore", "ignore", "pipe", "pipe"] },
  );
  context.after(async () => {
    if (chrome.pid && chrome.exitCode === null && !chrome.signalCode) {
      const exited = once(chrome, "exit");
      chrome.kill();
      await exited;
    }
    await rm(profile, { recursive: true, force: true, maxRetries: 5 });
  });
  await once(chrome, "spawn");

  const messages = new EventEmitter();
  let buffer = "";
  let sequence = 0;
  let sessionId;
  chrome.stdio[4].setEncoding("utf8").on("data", (chunk) => {
    const packets = (buffer + chunk).split("\0");
    buffer = packets.pop();
    for (const packet of packets) {
      const message = JSON.parse(packet);
      messages.emit(String(message.id ?? message.method), message);
    }
  });

  async function send(method, params = {}) {
    const id = ++sequence;
    const reply = once(messages, String(id));
    chrome.stdio[3].write(
      JSON.stringify({ id, method, params, sessionId }) + "\0",
    );
    const [message] = await reply;
    if (message.error) throw new Error(`${method}: ${message.error.message}`);
    return message.result;
  }

  const { targetId } = await send("Target.createTarget", {
    url: "about:blank",
  });
  sessionId = (await send("Target.attachToTarget", { targetId, flatten: true }))
    .sessionId;
  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", {
    width: 640,
    height: 400,
    deviceScaleFactor: 2,
    mobile: false,
  });
  return {
    async navigate(url) {
      const loaded = once(messages, "Page.loadEventFired");
      await send("Page.navigate", { url });
      await loaded;
    },
    async evaluate(callback) {
      const { result, exceptionDetails } = await send("Runtime.evaluate", {
        expression: `(${callback})()`,
        awaitPromise: true,
        returnByValue: true,
        userGesture: true,
      });
      if (exceptionDetails)
        throw new Error(
          exceptionDetails.exception?.description ?? exceptionDetails.text,
        );
      return result.value;
    },
  };
}

async function inspectShader() {
  const output = document.querySelector("output");
  const playback = document.querySelector("#playback");
  while (playback.hidden && !output.textContent)
    await new Promise(requestAnimationFrame);
  if (output.textContent) throw new Error(output.textContent);
  const canvas = document.querySelector("canvas");
  const gl = canvas.getContext("webgl2");
  const program = gl.getParameter(gl.CURRENT_PROGRAM);
  if (playback.textContent === "Pause") playback.click();
  const view = document.querySelector("#view");
  view.click();
  const code = document.querySelector("code");
  const readOnly =
    canvas.hidden &&
    code.getClientRects().length > 0 &&
    !code.isContentEditable;
  view.click();
  return {
    buffer: [gl.drawingBufferWidth, gl.drawingBufferHeight],
    viewport: Array.from(gl.getParameter(gl.VIEWPORT)),
    resolution: Array.from(
      gl.getUniform(program, gl.getUniformLocation(program, "iResolution")),
    ),
    error: gl.getError(),
    fits: document.body.scrollWidth <= innerWidth,
    source: code.textContent,
    readOnly,
    paused: !canvas.hidden && playback.textContent === "Play",
  };
}

async function toggleFullscreen() {
  const entering = !document.fullscreenElement;
  document.querySelector("#fullscreen").click();
  const deadline = performance.now() + 5000;
  while (performance.now() < deadline) {
    await new Promise(requestAnimationFrame);
    if (
      !!document.fullscreenElement === entering &&
      document.body.classList.contains("immersive") === entering
    ) {
      return entering;
    }
  }
  throw new Error(`Failed to ${entering ? "enter" : "exit"} native fullscreen`);
}

test("shader gallery in Chrome", { timeout: 45000 }, async (context) => {
  const origin = await serveGallery(context);
  const page = await launchChrome(context);
  for (const name of ["mercury", "noisy_light", "mandelbrot"]) {
    await context.test(name, async () => {
      await page.navigate(`${origin}/?shader=${name}`);
      assert.deepEqual(await page.evaluate(inspectShader), {
        buffer: [1280, 800],
        viewport: [0, 0, 1280, 800],
        resolution: [1280, 800, 1],
        error: 0,
        fits: true,
        readOnly: true,
        paused: true,
        source: await readFile(new URL(`${name}/shader.glsl`, root), "utf8"),
      });
    });
  }
  await context.test("native fullscreen", async () => {
    assert.equal(await page.evaluate(toggleFullscreen), true);
    assert.equal(await page.evaluate(toggleFullscreen), false);
  });
});
