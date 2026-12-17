import { networkInterfaces } from "node:os";
import type { NextConfig } from "next";

// This machine's own network addresses (e.g. 192.168.1.5), so `next dev` also works when
// another device on the network opens http://<that address>:3000. Read at startup.
const ownAddresses = Object.values(networkInterfaces())
  .flat()
  .filter((a) => a?.family === "IPv4" && !a.internal)
  .map((a) => a!.address);

const nextConfig: NextConfig = {
  // GitHub Pages only serves files, so `next build` writes the whole site as static HTML to out/.
  // Cache Components, Partial Prefetching, the proxy and image resizing need a server, so they
  // are off: images are served as they are.
  output: "export",
  // Each page is written as a folder with an index.html (/contact/), beside the page-data files
  // the router fetches from that folder. GitHub Pages serves folders at addresses ending in /.
  trailingSlash: true,
  images: { unoptimized: true },
  allowedDevOrigins: ownAddresses,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
