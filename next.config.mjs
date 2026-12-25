/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  webpack(config) {
    config.module.rules.push({
      test: /\.svg$/i,
      issuer: /\.[jt]sx?$/,
      use: ["@svgr/webpack"],
    });

    return config;
  },
  images: {
    // Images are served from the remote book CDN as-is; no optimizer server needed.
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lib.rafed.net",
        pathname: "/Books/**",
      },
      {
        protocol: "https",
        hostname: "lib.rafed.net",
        pathname: "/images/**",
      },
      {
        protocol: "https",
        hostname: "lib.rafed.net",
        pathname: "/fonts/**",
      },
    ],
  },
};

export default nextConfig;
