
const nextConfig = {
  typedRoutes: true, // Valida en compile-time que todos los <Link href="..."> existan realmente
  reactStrictMode: true,
  eslint: { ignoreDuringBuilds: false },
  typescript: { ignoreBuildErrors: false },
};

export default nextConfig;
