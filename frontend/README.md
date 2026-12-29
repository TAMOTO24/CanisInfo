# CanisInfo frontend

Run the MongoDB-backed backend from the `backend` directory, then run the frontend.

```sh
npm install
npm run dev
```

The frontend defaults to `http://localhost:3000` and the backend to `http://localhost:5002`.
For a production build, configure these environment variables before building.

| Variable | Purpose |
| --- | --- |
| `SITE_URL` | Public site origin, for example `https://your-domain.example`. Used in canonical URLs, the sitemap and social previews. |
| `NEXT_PUBLIC_API_URL` | Public backend origin used by the browser. Set this at build time. |
| `CANISINFO_API_URL` | Backend origin reachable by the Next.js server. Optional, defaults to `NEXT_PUBLIC_API_URL`. |

The catalog and individual breed pages are rendered on the server from the backend's
MongoDB-backed breed list. The sitemap includes the available breed pages. The
catalog still has a browser fallback if the server cannot reach the backend.

The visual effects load on demand. Reduced-motion, data-saving, low-memory and
small touch devices receive a lighter presentation with static artwork and
standard controls. The production build can be checked with `npm run build`
and served with `npm run start`.
