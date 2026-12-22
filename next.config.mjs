// On Vercel, /api is forwarded to the server so login cookies stay on one domain
const backend = process.env.BACKEND_URL;

export default {
  async rewrites() {
    return backend ? [{ source: "/api/:path*", destination: `${backend}/api/:path*` }] : [];
  },
};
