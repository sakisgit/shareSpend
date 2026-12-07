/** @type {import('tailwindcss').Config} */
const plugin = require("tailwindcss/plugin");
const colors = require("tailwindcss/colors");

/*
 * Dark mode without a `dark:` class on every element: the colours the app uses
 * point at CSS variables, and the `dark` class on <html> swaps their values.
 *  - gray-*: the scale flips (light text, dark surfaces)
 *  - bg-white: becomes the dark card surface (text-white stays white)
 *  - 50/100/200 tints of each hue (pale backgrounds, borders, rings): become deep tints
 *  - 600-900 text of each hue: becomes the lighter shade, so it stays readable
 * Wrap a block in `palette-light` to keep its original colours in dark mode
 * (the footer and the blue log-in panel are designed for one look only).
 */

const hues = ["blue", "indigo", "red", "emerald", "green", "amber", "yellow", "orange", "violet", "pink", "cyan"];
const grayShades = ["50", "100", "200", "300", "400", "500", "600", "700", "800", "900", "950"];

const rgb = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const triple = (c) => c.join(" ");
const mix = (a, b, t) => a.map((v, i) => Math.round(v * (1 - t) + b[i] * t));
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;

const SURFACE_DARK = [20, 26, 38];
// The dark gray scale, darkest (page) to lightest (headings)
const grayDark = {
  50: [9, 12, 20],
  100: [30, 38, 52],
  200: [48, 57, 73],
  300: [70, 80, 96],
  400: [115, 124, 140],
  500: [150, 158, 172],
  600: [178, 186, 198],
  700: [205, 211, 220],
  800: [226, 230, 236],
  900: [241, 243, 246],
  950: [248, 250, 252],
};
const tintStrength = { 50: 0.16, 100: 0.24, 200: 0.36 };
const textShift = { 600: "400", 700: "300", 800: "200", 900: "100" };

const lightVars = { "--surface": "255 255 255" };
const darkVars = { "--surface": triple(SURFACE_DARK) };
grayShades.forEach((s) => {
  lightVars[`--gray-${s}`] = triple(rgb(colors.gray[s]));
  darkVars[`--gray-${s}`] = triple(grayDark[s]);
});
hues.forEach((h) => {
  Object.entries(tintStrength).forEach(([s, t]) => {
    lightVars[`--${h}-${s}`] = triple(rgb(colors[h][s]));
    darkVars[`--${h}-${s}`] = triple(mix(SURFACE_DARK, rgb(colors[h]["500"]), t));
  });
  Object.entries(textShift).forEach(([s, to]) => {
    lightVars[`--${h}-t${s}`] = triple(rgb(colors[h][s]));
    darkVars[`--${h}-t${s}`] = triple(rgb(colors[h][to]));
  });
});

const tintColors = {}; // for backgrounds, borders, rings and gradients
const textColors = {};
hues.forEach((h) => {
  tintColors[h] = Object.fromEntries(Object.keys(tintStrength).map((s) => [s, v(`${h}-${s}`)]));
  textColors[h] = Object.fromEntries(Object.keys(textShift).map((s) => [s, v(`${h}-t${s}`)]));
});
const gray = Object.fromEntries(grayShades.map((s) => [s, v(`gray-${s}`)]));

module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: { gray },
      backgroundColor: { white: v("surface"), ...tintColors },
      gradientColorStops: { white: v("surface"), ...tintColors },
      borderColor: tintColors,
      ringColor: tintColors,
      textColor: textColors,
      keyframes: {
        "toast-in": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: { "toast-in": "toast-in 0.3s ease-out" },
    },
  },
  plugins: [
    plugin(({ addBase }) => {
      addBase({
        ":root, .palette-light, .dark .palette-light": lightVars,
        ".dark": darkVars,
      });
    }),
  ],
};
