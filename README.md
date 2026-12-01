# Hassna's Portfolio

An interactive pixel desktop built with React, TypeScript, Vite, Framer Motion, and React Rnd.

## Run locally

Use Node.js 22 and npm.

```sh
npm install
npm run dev
npm run build
```

Vite prints the local address. The production build goes into `dist/`. Run `npm run preview` to serve the production build locally.

## Update projects and recordings

Edit entries in `src/data/projects.ts`. Each entry holds the title, description, group, status, contribution, features, technologies, media paths, and optional live and repository links. The `experience` value connects the project to an organization in `src/data/experience.ts`.

- Put the full screen recording in `public/assets/projects/<id>/demo.mp4` and set `video` to `/assets/projects/<id>/demo.mp4`.
- Optionally add a short muted `preview.mp4` and set `preview`. Without a separate clip, Finder uses the demo for a short hover preview.
- Extract a frame from the recording as `cover.webp` and set `cover`. Finder displays this frame before playback and on touch devices.
- Put real screenshots in `public/assets/projects/<id>/screenshots/` and list their URLs in `screenshots`.
- Set `website` or `repository` only when you have a public URL. Leave media and link fields unset until the files or destinations are available.
- For GDG Games, add media or a live URL to its existing entry and update its availability status when ready.

The existing recordings use H.264 MP4, short muted previews, and WebP frames extracted from the supplied videos.

## Update other content

| Content | Location |
| --- | --- |
| Name, education, portrait, and resume | `src/data/profile.ts`. Place the portrait in `public/assets/profile/` and PDF in `public/assets/resume/`. |
| Figma previews | Put images under `public/assets/designs/`; set a project's `designs` array or `personalDesigns` in `src/data/projects.ts`. |
| Email, LinkedIn, GitHub, and repositories | `src/data/links.ts`. Use a plain email address and full HTTPS URLs. |
| Volunteer experience | `src/data/experience.ts`. Add labeled asset links to an organization as available. |
| Technical skills | `src/data/skills.ts`. |

Mail sends through FormSubmit. Confirm the activation email from FormSubmit after the first submission to enable delivery. Appearance, wallpaper, and motion preferences are saved locally.

## Deploy to Vercel

Import the repository in Vercel and select the Vite framework preset. Use Node.js 22, the repository root, `npm run build` as the build command, and `dist` as the output directory. The desktop opens at the site root and uses window state for navigation, so no routing rewrite is needed.

Project media, the portrait, and the resume are served from `public/assets/`. The Mail app uses the public FormSubmit endpoint and needs no environment variables. On the deployed site, submit a test message and confirm the activation email from FormSubmit if prompted. Verify that the message reaches the inbox and Reply-To points to the sender.

To check the production build locally, run `npm run build` followed by `npm run preview`. Set `PORTFOLIO_URL` to the preview URL before running `npx playwright test` with Microsoft Edge installed.