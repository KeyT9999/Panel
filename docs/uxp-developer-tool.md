# Adobe UXP Developer Tool — Plugin Loading & Debugging Guide

> This guide covers how to load and debug the AI Studio plugin during development using the Adobe UXP Developer Tool.

## Prerequisites

- **Adobe Photoshop 2023+** (version 24.0 or later)
- **Adobe UXP Developer Tool** (free download from Adobe)
- **Node.js 20+** and **pnpm 9+**

## 1. Install Adobe UXP Developer Tool

1. Download from [Adobe Developer Console](https://developer.adobe.com/photoshop/uxp/2022/guides/devtool/installation/)
2. Install the UXP Developer Tool application
3. Launch it — it will auto-detect installed Adobe apps

> **Note**: The UXP Developer Tool is separate from the Creative Cloud desktop app. It's a standalone developer utility for loading, debugging, and managing UXP plugins.

## 2. Build the Plugin for Development

```bash
# From the monorepo root
pnpm dev:plugin
```

This starts the Vite dev server at `http://localhost:3000`. However, for UXP loading, you need the **built output**:

```bash
# Build the plugin
pnpm build:plugin
```

The built files will be in `apps/plugin/dist/`.

## 3. Load the Plugin in Photoshop

### Method A: Load via UXP Developer Tool (Recommended)

1. Open **Adobe Photoshop**
2. Open **UXP Developer Tool**
3. Photoshop should appear in the list of connected apps
4. Click **"Add Plugin"**
5. Browse to `apps/plugin/manifest.json`
6. Click **"Load"**
7. The "AI Studio" panel should appear in Photoshop

### Method B: Load via File Path

1. In UXP Developer Tool, click **"Add Plugin"**
2. Enter the path to `manifest.json`: `D:\Panel\apps\plugin\manifest.json`
3. Click **Load**

> **Important**: Each time you rebuild the plugin (`pnpm build:plugin`), you need to click **"Reload"** in the UXP Developer Tool to see changes.

## 4. Debugging

### Console Logs

1. In UXP Developer Tool, find your loaded plugin
2. Click **"Debug"** — this opens the built-in inspector
3. The **Console** tab shows `console.log()` output from the plugin
4. The **Elements** tab shows the DOM tree (like Chrome DevTools)
5. The **Network** tab shows HTTP requests to the backend

### Common Debug Commands

```javascript
// In the Debug console:

// Check if Photoshop API is available
require('photoshop')

// Get active document info
const app = require('photoshop').app;
console.log(app.activeDocument?.name);

// List all layers
const doc = app.activeDocument;
doc.layers.forEach(l => console.log(l.name));
```

### Hot Reload Workflow

For the fastest iteration:

1. Run `pnpm dev:plugin` (Vite dev server)
2. Make code changes
3. Run `pnpm build:plugin` to rebuild
4. Click **"Reload"** in UXP Developer Tool
5. Check the Debug console for errors

> **Tip**: You can also use the Vite dev server URL directly in some UXP setups, but the standard approach is to load from the built `dist/` folder.

## 5. UXP CSS Limitations

UXP uses a custom rendering engine that supports a **subset of CSS**. Be aware of these limitations:

### ✅ Supported
- Flexbox (`display: flex`, `flex-direction`, `justify-content`, `align-items`)
- Grid (basic `display: grid`, `grid-template-columns`)
- Box model (`margin`, `padding`, `border`, `width`, `height`)
- Typography (`font-size`, `font-weight`, `color`, `text-align`)
- Background (`background-color`, `background-image` for gradients)
- Border radius (`border-radius`)
- Overflow (`overflow: auto/hidden/scroll`)
- Opacity (`opacity`)

### ⚠️ Limited or Unsupported
- **Animations/Transitions**: `@keyframes`, `transition`, `animation` — mostly not supported
- **Filters**: `filter`, `backdrop-filter`, `blur()` — not supported
- **Box shadows**: `box-shadow` — limited support
- **CSS Variables**: `var()` — supported in recent UXP versions
- **Pseudo-elements**: `::before`, `::after` — limited
- **Complex selectors**: `:nth-child()`, `:has()` — limited

### Fallback Strategy

When a TailwindCSS utility doesn't work in UXP:

1. Check the UXP Developer Tool console for CSS errors
2. Replace with plain CSS in `src/index.css`
3. Use inline styles as a last resort

```css
/* In src/index.css — UXP fallback styles */
.uxp-card {
  background-color: #2d2d2d;
  border: 1px solid #3d3d3d;
  border-radius: 8px;
  padding: 12px;
}
```

## 6. Plugin Packaging (.ccx)

> **Not required at this stage.** The `.ccx` package format is needed for distribution via Adobe Marketplace. During development, always load via UXP Developer Tool.

When ready for distribution:
- Use `@anthropic/uxp-devtools-cli` or Adobe's packaging tools
- Create a signed `.ccx` file
- Submit to Adobe Marketplace for review

## 7. Troubleshooting

| Issue | Solution |
|-------|----------|
| Plugin doesn't appear | Ensure Photoshop is running before loading |
| "Module not found" | Check that `pnpm build:plugin` completed without errors |
| CSS looks wrong | Check UXP CSS limitations above, fallback to plain CSS |
| Network requests fail | Check CORS settings on the backend API |
| Console shows blank | Click "Debug" in UXP Developer Tool to open inspector |
| Plugin crashes on load | Check manifest.json version and host app requirements |

## Useful Links

- [UXP Documentation](https://developer.adobe.com/photoshop/uxp/2022/)
- [Photoshop API Reference](https://developer.adobe.com/photoshop/uxp/2022/ps_reference/)
- [UXP Developer Tool Guide](https://developer.adobe.com/photoshop/uxp/2022/guides/devtool/)
- [BatchPlay Reference](https://developer.adobe.com/photoshop/uxp/2022/ps_reference/media/batchplay/)
