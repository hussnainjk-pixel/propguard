# PropGuard — Vercel Deployment Starter

This folder contains a clean Next.js 13.5.1 + TypeScript + Tailwind CSS starter configured specifically for **GitHub -> Vercel** deployment (no Netlify or Cloudflare config).

## 1. Push to GitHub
```bash
cd propguard-vercel-starter
git init
git add .
git commit -m "Initial PropGuard Vercel setup"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

## 2. Deploy on Vercel
1. Go to [vercel.com](https://vercel.com) and click **Add New -> Project**.
2. Import your GitHub repository.
3. Keep the default Next.js build settings (`npm run build` / `next build`).
4. Under **Environment Variables**, add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Click **Deploy**.
