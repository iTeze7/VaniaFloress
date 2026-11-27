# Deployment

- On Vercel, proxy `/__l5e/assets-v1/:path*` to the project's asset-serving Lovable origin before the SPA fallback; otherwise media pointers return HTML instead of images. Keep the proxy limited to public media paths.