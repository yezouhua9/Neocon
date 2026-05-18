# NeoCon Intelligence Static Site

This folder is ready for GitHub Pages / Netlify / Vercel static hosting.

## Files
- `index.html` — homepage entry file required by GitHub Pages
- `styles.css` — page styles
- `app.js` — interactive filters, cards, table, detail modal
- `neocon-data.js` — embedded data source
- `.nojekyll` — prevents GitHub Pages from ignoring files because of Jekyll processing

## GitHub Pages Deploy
1. Create a GitHub repository, or open your existing repository.
2. Upload all files in this folder to the repository root.
3. Go to Settings → Pages.
4. Under Build and deployment, choose:
   - Source: Deploy from a branch
   - Branch: main
   - Folder: /root
5. Save. GitHub will generate a public URL after the Pages build completes.

If you upload this into a subfolder instead of root, make sure that subfolder contains this `index.html` and the three JS/CSS files together.
