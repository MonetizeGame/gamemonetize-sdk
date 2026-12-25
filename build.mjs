import { build } from "esbuild";
const phaserGlobal = { name: "phaser-global", setup(b) {
  b.onResolve({ filter: /^phaser$/ }, () => ({ path: "phaser", namespace: "pg" }));
  b.onLoad({ filter: /.*/, namespace: "pg" }, () => ({ contents: "module.exports = window.Phaser;", loader: "js" }));
} };
const common = { bundle: true, target: "es2017", legalComments: "inline", logLevel: "info" };
await build({ ...common, entryPoints: ["src/index.js"], format: "esm", outfile: "dist/index.mjs" });
await build({ ...common, entryPoints: ["src/index.js"], format: "cjs", outfile: "dist/index.cjs" });
await build({ ...common, entryPoints: ["src/index.js"], format: "iife", globalName: "GameMonetize", minify: true, outfile: "dist/gamemonetize.min.js",
  footer: { js: "GameMonetize=GameMonetize.default&&Object.assign(GameMonetize.default,GameMonetize)||GameMonetize;" } });
await build({ ...common, entryPoints: ["src/phaser.js"], format: "esm", external: ["phaser"], outfile: "dist/phaser.mjs" });
await build({ ...common, entryPoints: ["src/phaser.js"], format: "cjs", external: ["phaser"], outfile: "dist/phaser.cjs" });
await build({ ...common, entryPoints: ["src/phaser.js"], format: "iife", globalName: "GameMonetizePhaser", minify: true, plugins: [phaserGlobal], outfile: "dist/gamemonetize-phaser.min.js",
  footer: { js: "window.GameMonetizePlugin=GameMonetizePhaser.default;" } });
