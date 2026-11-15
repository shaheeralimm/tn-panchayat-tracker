import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // Old URLs from before the Civic Bento redesign.
  async redirects() {
    return [
      { source: "/funds", destination: "/", permanent: true },
      { source: "/wards", destination: "/", permanent: true },
      { source: "/about", destination: "/", permanent: true },
      { source: "/grievance/new", destination: "/grievances", permanent: true },
      { source: "/grievance/track", destination: "/grievances#track", permanent: true },
    ]
  },
}
export default nextConfig
