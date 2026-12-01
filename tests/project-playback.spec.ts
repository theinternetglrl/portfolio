import {expect, test} from '@playwright/test';

test.use({channel: 'msedge'});
const url = process.env.PORTFOLIO_URL ?? 'http://127.0.0.1:5173';

for (const viewport of [{width: 390, height: 844}, {width: 768, height: 1024}]) {
  test('touch autoplay and visibility at ' + viewport.width, async ({browser}) => {
    const page = await browser.newPage({viewport, isMobile: true, hasTouch: true, reducedMotion: 'no-preference'});
    await page.goto(url);
    await page.getByRole('button', {name: 'Finder', exact: true}).tap();
    const finder = page.getByRole('region', {name: 'My Projects', exact: true});
    const preview = finder.locator('.project-card').first().locator('video');
    await expect(preview).toHaveJSProperty('paused', false);
    await expect(preview).toHaveJSProperty('muted', true);
    await expect(preview).toHaveJSProperty('loop', true);
    await expect(preview).toHaveJSProperty('playsInline', true);
    await expect(preview).toHaveJSProperty('controls', false);
    if (viewport.width < 700) {
      const pane = finder.locator('.pane');
      await pane.evaluate((scroller: HTMLElement) => {
        const frame = scroller.querySelector('.project-media')!.getBoundingClientRect();
        scroller.scrollTop += frame.top - scroller.getBoundingClientRect().top + frame.height * .65;
      });
      await expect(preview).toHaveJSProperty('paused', true);
      await finder.getByText('Live Demo Currently Unavailable').scrollIntoViewIfNeeded();
      await expect(preview).toHaveJSProperty('paused', true);
      await preview.scrollIntoViewIfNeeded();
      await expect(preview).toHaveJSProperty('paused', false);
    }
    await expect(finder.locator('.project-media button')).toHaveCount(0);
    await finder.getByRole('button', {name: 'Watch Demo', exact: true}).first().tap();
    const film = page.locator('video[aria-label="CineQuest walkthrough"]');
    await expect(film).toHaveJSProperty('paused', false);
    await film.evaluate((video: HTMLVideoElement) => {video.muted = false;});
    await expect(film).toHaveJSProperty('muted', true);
    await page.getByRole('region', {name: 'QuickTime Player'}).getByRole('button', {name: 'Close window'}).tap();
    await expect(film).toHaveCount(0);
    await page.close();
  });
}
