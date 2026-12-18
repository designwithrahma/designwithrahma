# Install your animated GitHub profile
1. Create a public GitHub repository named **designwithrahma** (the exact username).
2. Clone it, or back up its existing README if you already have one.
3. Copy the contents of this folder into the repository (including the hidden .github folder).
4. Keep/edit your personal content in profile/config.json.
5. With Node.js 22 or newer:
   - `npm ci`
   - `npm run render`
   - `npm run check`
   - `npm run preview` (generates a local, self-contained preview.html).
6. Open preview.html and review dark/light mode.
7. Commit and push:
   ```sh
   git add .
   git commit -m "Add animated profile README"
   git push
   ```
8. Go to Actions > Profile cards and run the workflow. It uses the built-in token and requests contents: write. If pushing is blocked by repository settings or branch protection, allow the workflow to push or use a protected-branch-compatible update process.

The timer runs daily at 01:17 UTC and when profile source files change. No personal access token is committed. Stats are GitHub-visible rolling-year activity; stars/repos and languages are aggregated from owned public, non-fork repositories. Private data is not deliberately fetched. GitHub's visibility and permission rules determine the contribution counts returned by the API. No fake metrics are shown when live data is missing.

Notes:
- All graphics are inline SVGs with embedded DM Mono (licensed under SIL OFL; included). Tool tiles use text-based marks, not official brand artwork.
- No external npm packages are required. The supplied portrait was manually cropped and mapped to a 40 by 40 grid in portrait.json. To change your portrait, replace the grid and cropped avatar. 
- The animation loops and cannot be tied to scrolling inside GitHub.
- Some SVG or CSS behavior can vary by browser and GitHub image caching. Reduced-motion users receive the finished artwork.
- Nexplan links to the supplied live demo. The other project and social links should be checked after upload. 
- No GitHub push or live API authentication was performed during package creation.
