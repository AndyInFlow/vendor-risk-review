import type { NextConfig } from "next";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { isLiveReviewEnabled } from "./lib/live-review";

const nextConfig: NextConfig = {
  turbopack: {
    root: dirname(fileURLToPath(import.meta.url)),
  },
};

export default async function configure(...args: Parameters<ReturnType<typeof import("eve/next")["withEve"]>>) {
  if (!isLiveReviewEnabled()) return nextConfig;
  const { withEve } = await import("eve/next");
  return withEve(nextConfig)(...args);
}
