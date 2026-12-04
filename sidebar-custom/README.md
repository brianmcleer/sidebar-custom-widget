# Sidebar Custom (ArcGIS Experience Builder widget)

A customized version of Esri's Sidebar widget for ArcGIS Experience Builder. It keeps everything the stock Sidebar does and adds automatic expansion so a collapsed sidebar opens itself when a table or a controller tool is shown, which keeps that content visible inside the sidebar instead of hidden behind a collapsed panel.

## Features

- Auto-expand on table open. When a collapsed sidebar contains a Table widget and a user runs "Add to table" or "View in table", the sidebar expands automatically so the table is visible.
- Auto-expand for widget controllers. A collapsed sidebar also expands when a widget inside a Widget Controller is opened, so the controller content is not stuck behind a collapsed panel.
- Everything from the stock Sidebar widget: two configurable panels (FIRST and SECOND), fixed layouts, the toggle button with its configurable colors and border, and the toggle and open message actions.
- Stock Sidebar 1.22 additions: minimum and maximum resize limits in pixels (shown when Resizable is on), custom tooltips for the collapse and expand button (translatable in the builder's language settings), and an "Open sidebar" message action option to close the sidebar again when the selection is cleared.

Options added by the City of Grand Junction build, each with a safe default so existing apps behave exactly as before:

- Configurable auto-expand triggers. Turn the table trigger and the widget-controller trigger on or off independently. Both default to on.
- Optional keyboard shortcut. Bind a key combination (for example Ctrl+B) to toggle the sidebar at runtime. Off by default. The shortcut is ignored while typing in an input and is inactive inside the builder.
- Reduced-motion support. When the operating system requests reduced motion, the slide animation is skipped and the sidebar snaps open. On by default.
- Responsive auto-collapse. Below a configurable viewport width the sidebar collapses itself, then restores when the screen grows back. It only restores a collapse that it caused, so it never overrides a collapse the user chose. Off by default.
- Auto-resize for tools and tables. While a tool or table panel is showing, the sidebar widens to a configured size, then restores when it closes. Honors a manual resize. Off by default.
- Peek on hover. Hovering the collapsed edge briefly reveals the sidebar, which re-collapses when the pointer leaves. Off by default.
- Update badge. A dot appears on the toggle button when the collapsed content changes while the sidebar is collapsed, and clears when it is expanded. Off by default.
- Pin and close panel header. An optional header bar on the hosted panel with a pin control (which suppresses auto-collapse until unpinned) and a close control. Off by default.
- Published expand/collapse message. Publishes an Experience Builder String Selection Change message ("expanded" or "collapsed") on toggle, so other widgets can react through a standard message action. Off by default.
- URL deep-linking. Reflects the collapsed or expanded state in the app URL and restores it on load, using a widget-scoped parameter. Off by default.

The auto-expand behavior was inspired by a solution from Jeffrey Thompson ("The Automatically Opening Attribute Table") on Esri Community.

## Requirements

- ArcGIS Experience Builder Developer Edition 1.22 (built for 1.22, Maps SDK for JavaScript 5.2). 1.19 to 1.21 also run React 19 but are no longer tested.
- Experience Builder 1.18 and earlier run React 18 and are not supported.

## Install

1. Download the release zip and extract it.
2. Copy the `sidebar-custom` folder into your Experience Builder client extensions folder so that `manifest.json` sits directly inside:

   ```
   client/your-extensions/widgets/sidebar-custom/manifest.json
   ```

   Do not nest it a second level deep (for example `widgets/sidebar-custom/sidebar-custom/`). A second-level nest is the usual reason a widget does not register.
3. From the `client` folder, run the standard client install (`pnpm install` on EB 1.21 and later, `npm install` on 1.20 and earlier). This widget declares no extra dependencies.
4. Start or restart the client (`npm start`), then hard-refresh the builder (Ctrl+Shift+R).

The widget then appears in the builder's widget panel as "Sidebar Custom."

### The release zip and the editor shims

The zip is the widget only. The Visual Studio type shims in the repo (`sidebar-custom/src/editor-shims.d.ts`, `sidebar-custom/src/exb-editor-shims.d.ts`) are left out on purpose: their ambient `declare module` blocks are not file-scoped and would rewrite the react, jimu and esri types for every other widget in your `your-extensions` folder.

If you clone the repository instead of using the zip, delete `sidebar-custom/src/editor-shims.d.ts` and the other shim files listed above before building; nothing else depends on them.

## Configuration

All added options live on the widget config and each has a setting in the "Behavior" section of the widget's settings panel, so you do not need to edit config by hand. Defaults preserve the original behavior, so upgrading an existing app changes nothing until you opt in. Saved apps that predate a field are upgraded in place the moment you change the matching setting.

```jsonc
{
  "autoExpand":  { "onTable": true, "onController": true },
  "keyboard":    { "enabled": false, "key": "b", "ctrl": true, "alt": false, "shift": false },
  "responsive":  { "enabled": false, "breakpoint": 768 },
  "respectReducedMotion": true,
  "autoResize":  { "enabled": false, "expandedSize": "600px" },
  "peek":        { "enabled": false, "delay": 250 },
  "badge":       { "enabled": false },
  "panelHeader": { "enabled": false },
  "publishToggle": { "enabled": false },
  "deepLink":    { "enabled": false }
}
```

- `autoExpand.onTable` and `autoExpand.onController`: which events may auto-expand a collapsed sidebar.
- `keyboard`: when enabled, the listed key combination toggles the sidebar. `key` is a single key. `ctrl` matches Ctrl on Windows and Cmd on macOS. The shortcut is ignored while typing in an input and is inactive inside the builder.
- `responsive.breakpoint`: viewport width in pixels below which the sidebar auto-collapses. It restores only a collapse it caused.
- `respectReducedMotion`: skip the slide animation when the OS requests reduced motion.
- `autoResize`: when enabled, the sidebar widens to `expandedSize` while a tool or table panel is showing, then restores. Skipped if the user has manually dragged the sidebar to a custom width. `expandedSize` accepts the same units as the main size field (for example `600px` or `60%`).
- `peek`: when enabled, hovering the collapsed edge for `delay` milliseconds reveals the sidebar; it re-collapses when the pointer leaves, unless it was pinned. Inactive inside the builder.
- `badge`: when enabled, a dot is shown on the toggle button if the collapsed content changes while the sidebar is collapsed; it clears on expand.
- `panelHeader`: when enabled, the hosted panel gets a small header bar with Pin and Close. Pinning suppresses the responsive and on-close auto-collapse until unpinned.
- `publishToggle`: when enabled, the widget publishes a String Selection Change message of `"expanded"` or `"collapsed"` on each toggle. Other widgets subscribe through a standard message action. This requires `"STRING_SELECTION_CHANGE"` in the manifest `publishMessages`, which ships with the widget.
- `min` and `max`: resize limits in pixels while dragging the divider. Empty or 0 means no limit.
- `collapseTooltip` and `expandTooltip`: custom text for the toggle button. Empty means the default Collapse and Expand.
- `deepLink`: when enabled, the collapsed or expanded state is written to a widget-scoped URL parameter (`sb_<widgetId>`) and restored on load. It uses the browser History API rather than Experience Builder's URL-parameters system, so it does not appear in the builder's URL-parameters configuration UI. On small screens the responsive setting may take precedence after load.

## Usage telemetry

This widget records anonymous usage counts and errors so the GIS Division can see which widgets and versions are in use and which errors users hit. It records the app id and title, widget name and version, the action name, a truncated error message, the site host name and browser family. It never records usernames, coordinates, addresses, attribute values or URLs with query strings. Where the data goes: on page load the widget asks the app's portal for a public item tagged `exb-beacon-sink` and posts to that table. If your portal has no such item, nothing is sent anywhere. To turn it off for an app, set `"telemetry": false` in the widget's config, or users can enable Do Not Track in their browser. The shared module is `src/shared/beacon.ts`.

## Troubleshooting: `sidebar-custom is duplicated`

This means the widget name is registered more than once, so a second copy is present somewhere in the install. Replacing just one folder does not fix it. Check, in order:

1. A nested folder: `widgets/sidebar-custom/sidebar-custom/`. The manifest must sit directly inside the widget folder, not a second level deep.
2. A leftover folder from an earlier build or version, including any `-copy` folder or a folder under a previous name.
3. A stale compiled build in `client/dist/widgets`. Stop the client, delete the matching folder under `dist/widgets` (or run a clean build), then start again. This is common after moving a widget between EB versions, because the build can see both the new source and the old compiled output.

If removing one copy makes the widget disappear from the Entrypoint list entirely, the copy that remains is nested too deep. Move it so the manifest is directly inside the widget folder.

## Feedback

Questions and issues are welcome on the Esri Community Experience Builder Custom Widgets board (https://community.esri.com/t5/experience-builder-custom-widgets/sidebar-custom-auto-expand-when-using-quot-add-to/ba-p/1681650), or as a GitHub issue on this repository.

## Credits and license

This widget is a derivative work based on Esri's ArcGIS Experience Builder "Sidebar" widget (by Esri R&D Center Beijing), which Esri publishes under the Apache License, Version 2.0. It has been modified and extended by the City of Grand Junction, CO.

Licensed under Apache-2.0. See [LICENSE](LICENSE) for the full terms and [NOTICE](NOTICE) for attribution. Original work copyright Esri; modifications copyright City of Grand Junction, CO. This software is free to use, modify, and redistribute under those terms.

## Localization verification

The October 2026 i18n pass connects local UI helpers, messages and metadata to the app locale and uses the app locale for date/number formatting. Existing units, currencies and configured format options are preserved. Translation files use Esri wording, shared memory and English fallbacks; machine translations still need language review. Catalog coverage is separate from UI coverage. Changes were checked with the widget’s Experience Builder webpack build and compared against its existing TypeScript diagnostics. Test runtime, settings, accessibility text and locale switching in your target languages.
