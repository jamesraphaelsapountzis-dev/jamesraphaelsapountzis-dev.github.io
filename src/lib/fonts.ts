import localFont from "next/font/local";

/**
 * Geist, cut down from the geist package's variable font to what the site uses: weights 400 to 600
 * and Latin characters. 23 KB instead of 68 KB. scripts/subset-font.py remakes it; the licence
 * (SIL Open Font License) is in src/fonts.
 */
export const GeistSans = localFont({
  src: "../fonts/Geist-Latin-400-600.woff2",
  variable: "--font-geist-sans",
  weight: "400 600",
});
