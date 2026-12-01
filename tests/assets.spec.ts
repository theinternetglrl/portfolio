import {expect, test} from '@playwright/test';
import {projects} from '../src/data/projects';
import {profile, resume} from '../src/data/profile';

test.use({channel: 'msedge'});
test('portfolio assets are served and decode at their configured paths', async ({page, request}) => {
  const url = process.env.PORTFOLIO_URL ?? 'http://127.0.0.1:5173';
  await page.goto(url);
  const paths = ['/favicon.svg', profile.photo, ...projects.flatMap(project => [project.cover, ...(project.screenshots ?? []), ...(project.designs ?? [])])].filter((path): path is string => Boolean(path));
  for (const path of paths) {
    const response = await request.get(new URL(path, url).href);
    expect(response.ok(), path).toBe(true);
    expect(response.headers()['content-type'], path).toMatch(/^image\//);
    expect(await page.evaluate(async src => {
      const image = new Image();
      image.src = src;
      await image.decode();
      return image.naturalWidth;
    }, path)).toBeGreaterThan(0);
  }
  await expect(page.getByRole('navigation', {name: 'Applications'}).locator('button svg')).toHaveCount(10);
  const pdf = await request.get(new URL(resume, url).href);
  expect(pdf.ok()).toBe(true);
  expect(pdf.headers()['content-type']).toContain('application/pdf');
  expect((await pdf.body()).subarray(0, 5).toString()).toBe('%PDF-');

  for (const project of projects) {
    for (const path of [project.preview, project.video]) {
      if (!path) continue;
      const range = await request.get(new URL(path, url).href, {headers: {Range: 'bytes=0-255'}});
      expect(range.status(), path).toBe(206);
      expect(range.headers()['content-type'], path).toContain('video/mp4');
      expect(await page.evaluate(async src => {
        const video = document.createElement('video');
        video.muted = true;
        video.src = src;
        try {
          await video.play();
          return [video.videoWidth, video.duration];
        } finally {
          video.pause();
          video.removeAttribute('src');
          video.load();
        }
      }, path)).toEqual([expect.any(Number), expect.any(Number)]);
    }
  }
});
