import { networkInterfaces } from "node:os";
import type { NextConfig } from "next";

// This machine's own network addresses (e.g. 192.168.1.5), so `next dev` also works when
// another device on the network opens http://<that address>:3000. Read at startup.
const ownAddresses = Object.values(networkInterfaces())
  .flat()
  .filter((a) => a?.family === "IPv4" && !a.internal)
  .map((a) => a!.address);

const nextConfig: NextConfig = {
  /* config options here */
  allowedDevOrigins: ownAddresses,
  cacheComponents: true,
  partialPrefetching: true,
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
