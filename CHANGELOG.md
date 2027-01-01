# Changelog

All notable changes to `@particle-academy/fancy-tui` are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

> **Pre-1.0:** breaking changes land in MINOR releases. Read the entry, not the
> version number.

## [Unreleased]

## [0.12.3] - 2027-01-01

### Security

- **Deeply nested Markdown now shows as plain text instead of exhausting the
  stack, and inline scanning stays linear for long text.** This also applies to
  streaming messages and document views. Upgrade if your app displays text from
  other people or agents. Ordinary output is unchanged. Apps may set `maxDepth`
  on `renderMarkdown` or `markdownLimits` on Markdown components; the default is
  64. Terminal control characters remain removed from the plain-text fallback.

## [0.12.2] - 2026-12-30

### Security

- **Markdown and document text with a long run of blank lines in the middle renders in linear time.** With
  60,000 of them, one code block held the terminal for several seconds. Upgrade if your app shows text that
  an agent or another person writes. The output is the same; nothing to change.

## [0.12.1] - 2026-12-26

### Fixed

- **A component whose `id` your app already registered as a surface no longer
  crashes on mount.** `Composer`, `MultilineInput`, `Modal`, `Drawer` and every
  other component that registers itself threw `Duplicate Fancy TUI surface id`
  from an effect, which ended the app after one frame. The first registration now
  stays, the component's is skipped, and there is one warning per id. Two
  components with the same id warn the same way. `registry.register()` still
  throws on a duplicate. **What to do:** nothing. To publish your own surface under
  a component's id, register it before rendering.

## [0.12.0] - 2026-12-26

### Security

- Patch the cross-spawn development dependency tree for GHSA-ghv9-86vm-4v8m on Windows; the published package is unchanged.

### Changed

- **`Pillbox` pills follow the theme.** They were always cyan; they now use the theme's `primary` colour, which is cyan in the default theme. **What to do:** nothing, unless you pass a theme with another `primary`: its pills change to that colour.
- **CI: the lab-certificate gate verifies against the lab's rotated key list.**
  The lab's first signing key is retired: certificates it already issued still
  verify, and nothing new it signs ever can. Consumers do nothing.

- **Releases need a lab-run certificate.** `publish.yml` gains a read-only
  `lab-certificate` job that every publishing job needs: a tag is published only
  when the fancy-labs lab has certified that exact version and commit. Consumers
  do nothing; this changes how releases are cut, not what the package does.
- Rebranded the display name to Fancy Dev Kit (README and package description). Package names, the npm scope, URLs and the `fancy-ui` MCP id are unchanged.
- **Docs:** `AGENTS.md` is now the guide to using this package (install, its entries on the Fancy MCP catalog server, API essentials, traps), and it ships in the package. The contributor notes it held moved to `CONTRIBUTING.md`, and `CLAUDE.md` is now a symlink to it. The README points to the MCP server and to `AGENTS.md`. No code changed; nothing to do.
- CI: re-pin org third-party allowlist to 2614224

### Fixed

- **`CHANGELOG.md` is now in the published tarball.** `files` did not whitelist it, so npm never shipped it — and this package puts breaking changes in MINOR releases and tells you in the README to read the entry before taking one. The instruction existed for the author, who has the file, and not for the consumer, who is the only one being instructed. Nothing for you to do; the file simply arrives from this release on.
- Dropped `docs` from `files`: it was declared and never existed, so the package claimed to ship it and did not.

## [0.11.0] — 2026-09-13

### Changed

- **Markdown is rendered by fancy-tui itself; `marked-terminal` is gone.** `renderMarkdown`, `<Markdown>`, `<CodeView>`, `<Message>` and `<DocumentViewer>` now walk `marked`'s tokens with a first-party renderer. The API is unchanged — `renderMarkdown(source: string): string` — and so is the look: `#` heading prefixes, `*` bullets, two-space indents, box-drawn tables, the same colour palette, 80-column wrapping.

  **What you must do:** nothing, unless you snapshot rendered markdown strings — those change where this entry says so. Colour output also sheds redundant `ESC[0m` resets, so byte-level snapshots of coloured output will differ even where nothing looks different. Your install tree loses 50 packages (`marked-terminal`, `cli-highlight` and `highlight.js`, `cli-table3`, `node-emoji`, `supports-hyperlinks` and their dependencies).

  Why: marked-terminal has not released since 2025-01-28 and fails the kit's 92-day freshness bar for third-party code. Before anything changed, its actual output for a 94-case corpus was captured in three environments; 66 cases still render identically in plain and in colour, and every one that does not is listed with its reason in `src/markdown/golden/differences.ts`.

- **Links always print `label (url)`. OSC 8 hyperlinks are never emitted.** In terminals that advertise hyperlink support (Windows Terminal, iTerm2, VS Code, WezTerm, ghostty) marked-terminal emitted OSC 8 links, which show only the label — and in agent output the label is untrusted, so `[https://bank.example](https://evil.example)` displayed as the bank. **What you must do:** nothing. The URL is now printed beside the label in every terminal, and those terminals make a printed URL clickable.

- **Syntax highlighting is first-party** for TypeScript/JavaScript (including JSX), JSON, shell, Python, PHP, SQL, YAML and diff, in the colours highlight.js used for them. Fences in any other language render uncoloured, as does a fence with no language (highlight.js guessed one and coloured ordinary words as keywords); an unrecognised language no longer turns the whole block yellow. **What you must do:** nothing. If a language you render needs colour, open an issue with a sample.

- **Emoji shortcodes are printed as written.** `:rocket:` stays `:rocket:` — that table was node-emoji's, via marked-terminal. **What you must do:** write the emoji character itself.

- **Internal: the test suite and the showcase capture render Ink through a first-party harness** instead of `ink-testing-library` (dev-only; no commit upstream since 2024). **What you must do:** nothing — it never shipped to consumers, and all 62 captured previews in `showcase/previews.json` came out byte-identical.

### Fixed

- **Ordered lists keep their numbers.** A list starting at `3.` renders 3, a list interrupted by a code block keeps counting, and a bullet list nested in an ordered item no longer absorbs the outer list's numbering (`* detail a`, `2. detail b`, `3. next step`). All were renumbered before.
- **Formatting inside list items renders.** `**bold**`, `` `code` `` and `[links](url)` in a tight list item printed as raw markdown.
- **Long list items wrap** at the width, continuing under the item's text. They never wrapped.
- **Blockquotes are styled.** A reset around each paragraph cancelled the quote's gray italic, so only wrapped continuation lines showed it. Lists and code blocks inside a quote also keep their indent on the first line.
- **Wrapping measures terminal columns.** CJK characters and emoji count as two, and a cut never splits a grapheme cluster: a line of Japanese used to print 138 columns wide.
- **Every line closes its own styles.** A style left open across a line break broke `DocumentViewer`, which renders its scroll window line by line, and redundant full resets cancelled the style of an enclosing `<Text>`.
- **Nested list items have no blank lines between them in colour.** Plain output never did; colour output did.
- **Table alignment** from the delimiter row (`:---:`, `---:`) is honoured.
- A task checkbox is followed by one space, not two; a standalone image no longer ends in a space; code spans are literal, so `` `&amp;` `` shows `&amp;`.
- Hostile code blocks — deeply nested template substitutions, long runs of `<` — can neither exhaust the stack nor take quadratic time.

## [0.10.0] — 2026-08-07

### Changed

- **BREAKING — Node 22 is no longer supported.** `engines.node` moves from `>=22` to `>=22`.

  **What you must do:** on Node 22 or newer, nothing. Note npm only *warns* on an `engines` mismatch while **pnpm fails the install**, so this surfaces differently depending on your package manager. Node 18 is end-of-life and 20 is maintenance-only.

- **BREAKING — React 18 is no longer supported.** `peerDependencies.react` / `react-dom` are now `^19.2.0`.

  **What you must do:** on React 19, nothing. On React 18, stay on the previous release, or upgrade your app to 19 first.

  React 18 support was a claim nothing tested — every build and test in this package ran against 19, so the 18 half of the old range was never executed. An untested compatibility claim is worse than an absent one, because it reads as support.

### Why

These are the kit 0.5 platform floors, applied across every package at once so a consumer never has to resolve a mix. **No API changed, nothing was removed, nothing was renamed** — only what the package requires.

## [0.9.1] — 2026-07-23

### Security

- **`DocumentViewer` attribute parser — polynomial ReDoS fixed** (CodeQL
  `js/polynomial-redos`, high). `parseAttributes` used a three-branch
  alternation each starting with `[\w-]+`; a tag whose attribute name was not
  followed by `=` re-scanned that run across branches, quadratic on names with
  many `-`. Since a `<DocumentViewer>` may render untrusted document content,
  this was a real CPU-DoS vector. Rewritten to match a name once with an
  optional quoted value — linear.

  **Nothing to do.** Parsing behaviour is unchanged (bare names, `"…"` and
  `'…'` values all parse as before); only the internal regex changed.

## [0.9.0] — 2026-07-22

### Added

- **Mouse / click support** — a pointer layer that sits alongside the keyboard
  one, so every interactive primitive now does on a click exactly what it does
  on its keystroke. `Button` fires `onPress`; `Menu` / `Dropdown`, `RadioGroup`,
  `Select`, `Checkbox`, `CheckboxGroup`, `Switch` and `MultiSwitch` select or
  toggle the clicked row; and — because they compose `Button` — `Tabs`,
  `Pagination`, `Accordion` and `Command` become clickable for free.

  New public API (exported from the package root):

  - `useClickable(ref, onClick, { disabled? })` — register the Ink `<Box>` a
    component draws into as a click target.
  - `<Clickable onClick …boxProps>` — the ergonomic wrapper for the common case
    (a list row, a footer hint, a menu item): a `<Box>` that fires `onClick`.
  - `createMouseRegistry()` / `MouseProvider` / `useMouseRegistry()` — the
    hit-test registry and its context, mirroring the `TuiSurfaceRegistry`
    pattern. `dispatch(col, row)` fires the innermost registered box containing
    the point (smallest-area wins, so a button inside a card resolves to the
    button).
  - `decodeMouseSgr(input)` — parse an SGR mouse report
    (`ESC [ < button ; col ; row (M|m)`) into a 0-based, root-relative left-click,
    rejecting wheel / motion / middle / right.

  **`FancyTuiProvider` now mounts a `MouseProvider` by default**, and by default
  it decodes SGR mouse reports from stdin itself — so a standalone app gets
  clicks the moment its terminal is reporting them (enable with
  `ESC [ ? 1000 ; 1006 h`). A new `mouse` prop tunes this: pass a registry from
  `createMouseRegistry()` when a HOST owns decoding and dispatch (an embedded
  terminal reading mouse off its own transport — auto-decode is then off and the
  host holds the `dispatch` handle), or `false` to mount no mouse layer at all.

  **Additive and non-breaking — no action needed.** Nothing changes how a
  component renders (the click target is a border-less, padding-less `<Box>`
  that adds a layout node but no cell — `showcase/previews.json` is byte-for-byte
  unchanged) or how it reads the keyboard. A component with no `useClickable` is
  simply not clickable; a tree with no `MouseProvider` registers nothing and
  every hook no-ops.

### Notes

- Coordinates are **root-relative**: `measureElement` reports a box's position
  relative to the Ink root (accumulating ancestor offsets), NOT to any nested
  `FancyTuiProvider`. So a host that claims the whole terminal can feed
  `decodeMouseSgr`'s output straight to `dispatch` with no per-pane offset. Text
  inputs (`Input` / `MultilineInput`) and `Slider` are intentionally not wired —
  a click on them has no single keyboard equivalent — and wheel / drag are not
  interpreted.

## [0.8.0] — 2026-07-22

### Added

- **`ShowcaseExample.interactive`** — a boolean on every entry in
  `SHOWCASE_EXAMPLES`, `true` when the example responds to keyboard input on its
  own. A host that renders one example persistently uses it to decide which
  previews are worth focusing and forwarding keystrokes to; it is unset on the
  purely visual examples and the two `scrollback` lists.

### Changed

- **The interactive showcase examples are now self-contained stateful demos**
  rather than frozen snapshots. Previously an interactive `node` was pinned to a
  constant `value` with a no-op handler
  (`<Select value="test" onChange={noop} />`), so a host that rendered it live
  and fed it keys saw nothing change. Each is now a small component that owns its
  state with `useState` and passes a REAL `onChange` / `onPress` / `onClose`, so
  the accordion opens, the input types, the select moves, the slider slides, the
  modal and drawer close on escape. 22 examples in all: Accordion, Autocomplete,
  Button, Checkbox, CheckboxGroup, Command, Composer, Drawer, Field, Form, Input,
  Menu, Modal, MultilineInput, MultiSwitch, Pagination, Pillbox, RadioGroup,
  Select, Slider, Switch, Tabs.

  Each interactive control auto-focuses (the `autoFocus` default on
  `InteractiveProps`), so an example rendered alone is ready for input
  immediately, with no focus competition.

  **No action needed for the web gallery.** A stateful example renders its
  INITIAL state, which equals the frame captured before, so
  `showcase/previews.json` is byte-for-byte unchanged — same contents, key order,
  and all 62 entries. The `source` snippet beside each example was already
  written in the idiomatic controlled `value`+`onChange` form a real user writes,
  and is unchanged; the stateful wrapper is demo scaffolding, not shown.

### Notes

- The controlled-but-keyboard-inert display components — `Table`, `TreeNav`,
  `FileBrowser`, `Sidebar` — are deliberately NOT flagged interactive. They take
  controlled props for agent and programmatic use but call neither `useInput` nor
  `useFocus`, so a keystroke does not move them; they respond to agent commands
  through the surface registry instead. Their examples stay frozen.

## [0.7.0] — 2026-07-21

### Added

- **`@particle-academy/fancy-tui/showcase`** — the showcase example table, now
  an importable module instead of a build-script detail. Every documented
  component ships with a LIVE example node:

  ```tsx
  import { SHOWCASE_EXAMPLES, findShowcaseExample } from "@particle-academy/fancy-tui/showcase";

  const badge = findShowcaseExample("badge");
  // render it inline in your own Ink tree — it is a real component, not a picture
  <Box width={40} overflow="hidden">{badge?.node}</Box>
  ```

  Exports `SHOWCASE_EXAMPLES` (`{ slug, name, group, source, node, columns? }`),
  `SHOWCASE_EXAMPLES_BY_SLUG`, `findShowcaseExample(slug)`, `SHOWCASE_COLUMNS`,
  and the `ShowcaseExample` type.

  This is what a docs host in Node needs: a captured ANSI frame is a photograph
  of a component at one fixed width, so a terminal UI embedding it can only
  reproduce someone else's layout. With the nodes exported, the host renders the
  component itself — Yoga lays it out at the reader's real terminal size.

  Live nodes are not free-floating: they size themselves from the nearest
  `FancyTuiProvider` and can be taller or wider than the space a host has.
  Wrap them in a fixed-size `<Box overflow="hidden">` (and, if the pane is
  narrower than the terminal, a nested `<FancyTuiProvider width={…}>`) so a tall
  example clips instead of pushing the host's own chrome off screen.

### Changed

- `showcase/previews.json` is now a DERIVED artifact rather than the source of
  truth. `scripts/showcase.tsx` imports the same table and captures it exactly
  as before, so non-Node consumers (the web gallery) are unaffected — the file's
  contents, key order, and all 62 entries are byte-identical. **No action
  needed:** `@particle-academy/fancy-tui/showcase/previews.json` still resolves
  and still has the same shape.

## [0.6.0] — 2026-07-21

### Added

- **`Drawer`** — an edge-anchored panel that paints over the layout, mirroring
  `react-fancy`'s `Drawer` so the two kits teach one API.

  ```tsx
  <Drawer id="filters" open={open} onClose={close} side="right" size="md" title="Filters">
    <Drawer.Body><Text>state: failing</Text></Drawer.Body>
    <Drawer.Footer><Text tone="muted">enter apply</Text></Drawer.Footer>
  </Drawer>
  ```

  `size` addresses the drawer's OWN axis — width on `left`/`right`, height on
  `top`/`bottom` — and the cross axis fills. One scale, two meanings, so
  `size="lg"` does not have to be re-learned when a drawer moves from the side
  to the bottom.

  **Attach it to something smaller than the screen** — a Card, a layout pane,
  the box around a `Composer` — by rendering it there and passing that region's
  `bounds`. An absolutely positioned Ink box already resolves against its
  parent; the dimensions have to be explicit because the opaque fill is a
  literal count of space characters. Measure INSIDE the border (a 40-column
  bordered Card gives its absolute children 38 columns): bounds too small leave
  a strip the layout bleeds through, bounds too large paint outside the region.

- **`Card` variants** — `outlined` (default, unchanged look), `elevated` (bold
  border; the terminal's only honest analogue of a shadow) and `flat` (no
  border at all, for a card inside an already-bordered container).

- **`Screen fullHeight`** — claims every row of the terminal. Needed by
  overlays, see below.

- **Overlay building blocks**, for anyone composing their own: `OverlaySurface`,
  `OverlayHeader` / `OverlayBody` / `OverlayFooter`, `useOverlay`, the pure
  geometry helpers `modalRect` / `drawerRect` / `overlayFits`, and
  `OVERLAY_MIN_WIDTH` / `OVERLAY_MIN_HEIGHT`. Plus `tuiBoldNode`, the bold
  sibling of `tuiNode`.

- **`Modal` and `Drawer` register agent surfaces** (`kind: "modal"` /
  `"drawer"`), each exposing what an agent needs to see and a `close` command.
  `Modal` had imported `useTuiSurface` since the beginning and never called it,
  so a dialog was invisible to the MCP bridge — the one component an agent most
  needs to know is on screen.

### Changed

- **`Modal` renders as an OVERLAY by default** — absolutely positioned, centred,
  sized from the terminal via the new `size` prop, and opaque. Previously it
  rendered in flow and pushed the layout down.

  **Every existing prop still works** (`id` / `open` / `title` / `children` /
  `onClose`), `title` is still a header shorthand (now optional), escape still
  closes, and the `Close` button is still there. Two things a consumer must
  decide, though:

  1. **Give the app root a height, or pass `inline`.** Ink sizes its output
     canvas from IN-FLOW layout, and an absolutely positioned box that would
     draw past the bottom of that canvas is dropped WITHOUT A WORD. In an app
     whose root is a few lines tall, an overlay modal renders nothing at all.
     Wrap the app in the new `<Screen fullHeight>` (one line), or pass
     `inline` to keep exactly the pre-0.6 rendering. Terminals under
     `OVERLAY_MIN_WIDTH` (24) or `OVERLAY_MIN_HEIGHT` (8) fall back to inline
     on their own.
  2. **An overlay modal is a box of a fixed size.** Ink cannot report a
     subtree's height before laying it out and the fill layer needs an exact
     row count, so the height comes from `size` (`sm`–`xl`, `full`), not from
     the content. Long content wraps inside that box — reach for a larger
     `size` or `inline`.

  If your app already registers a surface with the same `id` as a `Modal`, the
  registry now throws on the duplicate; rename one of them.

- `Modal.Header` / `Modal.Body` / `Modal.Footer` slots, matching
  `react-fancy`'s `Modal`. `closable={false}` drops the escape hint and the
  Close button when you supply your own footer.

### Fixed

- **The package depended on itself.** `@particle-academy/fancy-tui: ^0.3.0` sat
  in `dependencies`, added by accident in 0.3.1 and shipped in every release
  since, so installing this package also installed a second, older copy of it
  nested in your tree. Nothing ever imported it.

  **Nothing to do beyond upgrading** — the stale nested copy disappears on your
  next install. Worth knowing only if you saw two versions of fancy-tui in a
  dependency graph and wondered which one you were getting.

- **`Card.Header` blanked the whole card when given an element.** It wrapped
  its children in `<Text bold>`, and a Box inside a Text does not throw — it
  renders the entire subtree as an EMPTY frame, silently, exactly as a bare
  string inside a Box does. `<Card.Header><Badge/></Card.Header>` produced
  nothing at all. Strings are still bold; elements now pass through and style
  themselves.

### Notes

The interesting discovery behind all of this, recorded so nobody re-derives it:
**Ink's padding is transparent.** Border characters and text overwrite what is
beneath them, but `paddingX` / `paddingY` cells write NOTHING, so a bordered
panel positioned over a layout shows the layout through its own margins —
`│unOVERLAY .│`, where `un` and `.` belong to what is behind. Every overlay
here therefore paints a rectangle of spaces at the same coordinates FIRST and
the panel on top of it, with spaces rather than a `backgroundColor` so the
result stays neutral against any terminal theme. A TUI cannot dim a scrim: there
is no compositing, only overwriting, so "backdrop" means opaque and nothing
more. There is a test per side asserting no background character survives inside
a rendered overlay.

`Modal`, `Drawer` and the Card variants ship with showcase captures like every
other component — real Ink renders, never hand-authored art.

## [0.5.0] — 2026-07-20

### Added

- **`Hero`** — the startup screen every terminal app wants and none should be
  drawing by hand.

  ```tsx
  <Hero
    title="Fancy Docs"
    version="v0.4.0"
    tagline="Browse the Fancy UI registry from your terminal"
    mark={["╭───╮", "│ F │", "╰───╯"]}
    hints={[{ keys: "/", label: "search" }, { keys: "?", label: "help" }]}
  />
  ```

  The brand mark is passed as **data and never padded by hand** — the box is
  drawn by Ink from measured content, so a mark of any width stays aligned.
  That is the specific failure this library's showcase harness exists to
  prevent: four hand-written examples once shipped with 79/78/77-column borders
  inside a single box, because a human counted dashes. There is a test asserting
  every rendered line is the same width across three marks of wildly different
  sizes.

  Degrades deliberately rather than wrapping into rubble: below `compactBelow`
  (default 48 columns) the mark drops **and the border goes with it**, since a
  box drawn around content already at the terminal's edge costs two columns it
  does not have. `asciiMark` swaps in when `capabilities.unicode` is false.

- **`FancyTuiProvider` accepts `width` / `height` overrides.**

  Previously the terminal size came only from `stdout.columns`. That is the
  wrong screen whenever the render target is not this process's own terminal —
  a **server-side render for a browser terminal** knows the client's grid, and
  stdout describes something else entirely. It also lets a test assert
  responsive behaviour without faking a TTY.

  **Nothing breaks:** both props are optional and fall back to stdout exactly as
  before.

### Notes

`Hero` ships with a showcase capture like every other component, so its docs
preview is a real Ink render rather than art.

[Unreleased]: https://github.com/Particle-Academy/fancy-tui/compare/v0.9.0...HEAD
[0.9.0]: https://github.com/Particle-Academy/fancy-tui/compare/v0.8.0...v0.9.0
[0.8.0]: https://github.com/Particle-Academy/fancy-tui/compare/v0.7.0...v0.8.0
[0.7.0]: https://github.com/Particle-Academy/fancy-tui/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/Particle-Academy/fancy-tui/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/Particle-Academy/fancy-tui/compare/v0.4.0...v0.5.0
