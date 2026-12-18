/** Tailwind build for RapR — replaces the Tailwind Play CDN.
 *  Content is scanned from index.html only: every utility class in the app
 *  (including JS template literals) is written literally in that one file,
 *  and no partial class names are constructed dynamically (verified by
 *  test/vendor.test.js). Rebuild with: npm run build:css */
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html'],
  theme: { extend: {} },
  plugins: [],
};
