# Deployment

- On Vercel, proxy `/__l5e/assets-v1/:path*` to the project's asset-serving Lovable origin before the SPA fallback; otherwise media pointers return HTML instead of images. Keep the proxy limited to public media paths.
- Keep the Christmas hero artwork as local JPG files in `public/images`, referenced directly without CDN pointers or video, so Hostinger deployments serve them without a media proxy.
