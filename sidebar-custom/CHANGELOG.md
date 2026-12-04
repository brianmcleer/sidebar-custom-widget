# Changelog

Newest first. Every release bumps `manifest.json` and `package.json` together.

## 1.22.0 (2026-12-04)

Esri check for EB 1.22 (Maps SDK for JavaScript 5.2.0, `@arcgis/core` 5.2.0 in the 1.22 client) and the stock Sidebar 1.22 features. The widget makes no Maps SDK calls, so the map checks do not apply.

- Added (from stock Sidebar 1.22): minimum and maximum resize limits (`min`, `max`, pixels), set in Side panel when Resizable is on. Dragging the divider stops at the limit in the app and in the builder. Unlike stock, the drag clamps at the limit instead of freezing.
- Added (from stock Sidebar 1.22): custom collapse and expand tooltips (`collapseTooltip`, `expandTooltip`) under Collapse button, with a builder operations extension so they show up in the builder's translation settings.
- Added (from stock Sidebar 1.22): "Close sidebar when selection is empty" on the Open sidebar message action, and the data source selector when the action is set up from data settings.
- Fixed: reduced motion now covers every animation. The sidebar slide (200 ms), the placeholder fade and the panel fade-out still animated when the OS asked for reduced motion; they now snap, following the existing "Respect reduced motion" setting. One shared helper (`src/shared/motion.ts`) decides for the widget and the layout.
- Fixed: the placeholder text, the pin/close header and the Scanning label were hard-coded English. They now come from the translation files, with translations in all 39 languages (hand-added; the translation kit keeps them as manual entries). The two tooltip labels use Esri's own translations.
- Fixed: the pin button reports its state to screen readers (`aria-pressed`) and its name says what a click does (Pin open or Unpin). The header is built with DOM calls instead of `innerHTML`.
- Fixed: the builder-only show/hide button on the collapse button (Express mode) is now a real button: reachable with Tab, works with Enter or Space, has an accessible name and a focus ring, and stays visible while it has focus.
- From stock Sidebar 1.22: the toggle button gets the `jimu-outline-inside` focus ring, and a size saved as a bare number is read as pixels.
- Docs: README requirements and install steps name EB 1.22 and pnpm; the new options are documented. `package-lock.json` version brought in line (was 1.19.0).

## 1.21.4 (2026-09-18)

- Security: the beacon's session id now falls back to `crypto.getRandomValues` and then to a clock value instead of `Math.random`, which CodeQL flags as insecure randomness (shared beacon 1.1.1). The id only groups one page load's events; it is never a secret or a credential.
- Build: `tsconfig.json` is `jsx: react-jsx` with `jsxImportSource: @emotion/react`, matching the Experience Builder client. ts-loader reads the widget tsconfig, and the previous classic `jsx: react` setting made the settings panel and runtime fail with "Cannot convert undefined or null to object" after a full rebuild. No functional change.

## 1.21.3 (2026-09-18)

- Added: anonymous usage and error telemetry (shared beacon module; off unless the portal publishes an exb-beacon-sink table; telemetry: false in config disables it).

## 1.21.2 (2026-09-17)

- Packaging: the Visual Studio editor shims are no longer in the release zip. `publish.ps1` strips them from a staging copy (`$ReleaseOnlyExclude`) and refuses to zip if any ambient `declare module` of react, jimu or esri survives. The shims stay in the GitHub repo; clone users delete them before building.

## Earlier releases

See the GitHub releases page and the changelog section of the README, if any.
