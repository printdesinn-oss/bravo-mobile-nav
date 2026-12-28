/** @type {import("next").NextConfig} */
export default {
  images: { unoptimized: true },
  devIndicators: false,
  headers: async () => [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }]
};
