# Upload to GitHub and custom domain (植予)

## 1. Init and push from hub

```bash
cd path/to/Desktop/hub
git init
git add .
git commit --trailer "Co-authored-by: Cursor <cursoragent@cursor.com>" -m "Initial commit: 植予"
git branch -M main
git remote add origin https://github.com/<your-user>/<repo-name>.git
git push -u origin main
```

Create an empty repo on GitHub first (no auto README).

## 2. GitHub Pages

1. Repo Settings → Pages
2. Build and deployment: Source = GitHub Actions
3. Push to main: workflow builds and deploys dist

Typical URL: https://<user>.github.io/<repo>/

## 3. Custom domain

1. Settings → Pages → Custom domain
2. Add DNS CNAME or A records as GitHub shows
3. Enable Enforce HTTPS after certificate is ready

Do not commit .env / .env.local.

This hub folder excludes node_modules, dist, .git, and local secrets.