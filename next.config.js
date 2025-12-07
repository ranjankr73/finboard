/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,
    compress: true,
    productionBrowserSourceMaps: false,

    // Image optimization
    images: {
        formats: ["image/avif", "image/webp"],
    },

    // Headers for better caching
    async headers() {
        return [
            {
                source: "/api/:path*",
                headers: [
                    {
                        key: "Cache-Control",
                        value: "public, max-age=60, s-maxage=120",
                    },
                ],
            },
        ];
    },

    // Redirects
    async redirects() {
        return [];
    },

    // Rewrites
    async rewrites() {
        return {
            beforeFiles: [],
        };
    },
};

module.exports = nextConfig;
