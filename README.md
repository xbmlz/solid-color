<p>
  <img width="100%" src="https://assets.solidjs.com/banner?type=solid-color&background=tiles&project=%20" alt="solid-color">
</p>

# solid-color

[![Npm Version](https://img.shields.io/npm/v/solid-color)](https://www.npmjs.com/package/solid-color)
[![License](https://img.shields.io/npm/l/solid-color)](LICENSE)
[![Downloads](https://img.shields.io/npm/dm/solid-color)](https://npm-stat.com/charts.html?package=solid-color)
[![Bundle Size](https://img.shields.io/bundlephobia/minzip/solid-color)](https://bundlephobia.com/package/solid-color)

🎨 Color Pickers for Sketch, Photoshop, Chrome & more with SolidJS.

## Demo

[Live Demo](https://solid-color-demo.netlify.app/)

![](https://cdn.jsdelivr.net/gh/xbmlz/static@main/img/202302061325674.jpg)

## Features

- 🔨 13 different pickers - Start building with Sketch, Photoshop, Chrome and many more
- 🎨 100% customizable - Change the colors, styles, layout and more
- 📦 Tiny - Only 25kb gzipped
- 🚀 Fast - Built with SolidJS
- 📱 Mobile friendly - Works on touch devices
- 🌈 Accessible - Supports keyboard navigation
- 📖 Typescript - Written in Typescript with full type definitions
- 📦 Tree-shakeable - Only import what you need

## Installation

Install it:

```bash
npm i solid-color
# or
yarn add solid-color
# or
pnpm add solid-color
```

Use it:

```tsx
import { TwitterPicker } from 'solid-color'

function App() {
  return <TwitterPicker />;
}
```

### Alpha in hex (`hexWithAlpha`)

By default `hex` is 6-digit and alpha is dropped (`#rrggbb`). Pass `hexWithAlpha` to get 8-digit `#rrggbbaa` output, and to keep the hex field usable for translucent colors (pickers such as `ChromePicker` otherwise switch to the RGB view when alpha is not `1`):

```tsx
<SketchPicker hexWithAlpha onChange={(color) => console.log(color.hex)} />
// rgba(255, 0, 0, 0.5) -> #ff000080
```

The flag is off by default, so existing behavior is unchanged. `#rgba` (4-digit) stays unsupported in both modes.
