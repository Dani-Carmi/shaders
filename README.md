# Shaders

A personal gallery of shaders and creative code. Each shader runs in the browser with WebGL 2, with its original GLSL source available to read alongside the artwork.

**[Open the gallery](https://dani-carmi.github.io/shaders/)**

## Local preview

Run `python3 -m http.server 8000` from the repository root and open [localhost:8000](http://localhost:8000/). No build step or package installation is needed.

## Tests

Run `node --test` with Node.js 22+ and Google Chrome installed. Set `CHROME_PATH` to the browser executable if Chrome is not in its default macOS location or available as `google-chrome` on your PATH.

The test starts its own local server and checks high-DPI rendering, read-only source, pause state, and native fullscreen in headless Chrome.