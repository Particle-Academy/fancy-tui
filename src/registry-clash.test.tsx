import assert from "node:assert/strict";
import { afterEach, beforeEach, it } from "node:test";
import React from "react";
import { Composer } from "./content.js";
import { cleanup, render, settle } from "./render-harness.js";
import { TuiSurfaceProvider, createTuiSurfaceRegistry } from "./registry.js";
import { FancyTuiProvider } from "./theme.js";

const original = console.warn;
let warnings: string[] = [];
beforeEach(() => { warnings = []; console.warn = (...args: unknown[]) => { warnings.push(args.join(" ")); }; });
afterEach(() => { cleanup(); console.warn = original; });

const app = (registry: ReturnType<typeof createTuiSurfaceRegistry>, value: string, ids = ["composer"]) => (
  <TuiSurfaceProvider registry={registry}>
    <FancyTuiProvider>
      {ids.map((id, i) => <Composer key={i} id={id} value={value} onChange={() => {}} onSubmit={() => {}} />)}
    </FancyTuiProvider>
  </TuiSurfaceProvider>
);

it("keeps the host's surface when a component has the same id, and warns once", async () => {
  const registry = createTuiSurfaceRegistry();
  const host = { id: "composer", kind: "input", read: () => ({ mine: true }) };
  const dispose = registry.register(host);

  const view = render(app(registry, "hello"));
  await settle();
  view.rerender(app(registry, "hello again"));
  await settle();

  assert.match(view.lastFrame() ?? "", /hello again/);
  assert.equal(registry.get("composer"), host);
  assert.equal(warnings.filter((w) => w.includes('"composer"')).length, 1);
  dispose();
  assert.equal(registry.get("composer"), undefined);
});

it("still registers a component whose id is free, and removes it on unmount", async () => {
  const registry = createTuiSurfaceRegistry();
  const view = render(app(registry, "hi", ["one", "two"]));
  await settle();
  assert.deepEqual(registry.list().map((s) => s.id).sort(), ["one", "two"]);
  assert.deepEqual(warnings, []);
  view.unmount();
  await settle();
  assert.deepEqual(registry.list(), []);
});
