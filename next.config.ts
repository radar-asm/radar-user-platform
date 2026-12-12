const isVercel: boolean = process.env["VERCEL"] === "1";

const nextConfig = {
  ...(isVercel ? {} : { output: "standalone" }),
  typedRoutes: true,
  reactStrictMode: true,
  eslint: { ignoreDuringBuilds: false },
  typescript: { ignoreBuildErrors: false },
};

export default nextConfig;
