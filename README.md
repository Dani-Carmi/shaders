# Shaders

A personal gallery of shaders and creative code. Each shader runs in the browser with WebGL 2, with a link to its source code on GitHub.

**[Open the gallery](https://dani-carmi.github.io/shaders/)**

## Local preview

Run `python3 -m http.server 8000` from the repository root and open [localhost:8000](http://localhost:8000/). No build step or package installation is needed.

## Tests

Run `node --test` with Node.js 22+ and Google Chrome installed. Set `CHROME_PATH` to the browser executable if Chrome is not in its default macOS location or available as `google-chrome` on your PATH.

The test starts its own local server and checks high-DPI rendering, the source link, pause state, and native fullscreen in headless Chrome.

## Running with glslViewer

Run any shader directly with:

```sh
glslViewer mercury/shader.frag
```

The shaders are written for Shadertoy-style environments (`mainImage`, `iTime`, `iResolution`), while glslViewer provides `u_time`, `u_resolution` and expects a `main()`. A small `#ifdef GLSLVIEWER` block in the shader maps those names and adds a `main()` entry point, so the same file works both in the browser gallery and in glslViewer. The block is ignored in the browser, where `GLSLVIEWER` is not defined. To add a new shader, copy `template/shader.frag` (not linked in the gallery).