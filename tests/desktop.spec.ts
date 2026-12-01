import { expect, test } from '@playwright/test';

test.use({ channel: 'msedge', viewport: {width: 1440, height: 900} });

test('desktop apps and window controls', async ({page}) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {if (message.type() === 'error') errors.push(message.text());});
  await page.goto((process.env.PORTFOLIO_URL ?? 'http://127.0.0.1:5173'));
  const dock = page.getByRole('navigation', {name: 'Applications'});
  const about = page.getByRole('region', {name: 'About Me.txt'});
  await expect(about.getByRole('heading', {level: 1})).toHaveText('Hi, I’m Hassna!');
  await expect(about.getByRole('img', {name: 'Portrait of Hassna'})).toHaveJSProperty('naturalWidth', 1180);
  await page.waitForTimeout(250);
  const initial = (await about.boundingBox())!;
  await page.mouse.move(initial.x + 400, initial.y + 20);
  await page.mouse.down();
  await page.mouse.move(initial.x + 460, initial.y + 45, {steps: 8});
  await page.mouse.up();
  const moved = (await about.boundingBox())!;
  expect(moved.x).toBeGreaterThan(initial.x + 40);
  await page.mouse.move(moved.x + moved.width - 1, moved.y + moved.height - 1);
  await page.mouse.down();
  await page.mouse.move(moved.x + moved.width + 44, moved.y + moved.height + 29, {steps: 8});
  await page.mouse.up();
  const resized = (await about.boundingBox())!;
  expect(resized.width).toBeGreaterThan(moved.width + 25);
  await about.getByRole('button', {name: 'Maximize window'}).click();
  expect((await about.boundingBox())!.width).toBe(1440);
  await about.getByRole('button', {name: 'Restore window size'}).click();
  expect((await about.boundingBox())!.width).toBe(resized.width);
  await about.getByRole('button', {name: 'Minimize window'}).click();
  await expect(about).toHaveCount(0);
  await dock.getByRole('button', {name: 'TextEdit (minimized)', exact: true}).click();
  await expect(about).toBeVisible();
  await about.getByRole('button', {name: 'View Resume'}).click();
  const preview = page.getByRole('region', {name: 'Preview'});
  const sheet = preview.locator('canvas');
  await expect(sheet).toHaveAttribute('aria-label', 'Resume page 1');
  await expect.poll(() => sheet.evaluate(canvas => {
    const image = (canvas as HTMLCanvasElement).getContext('2d')!.getImageData(0, 0, canvas.clientWidth, canvas.clientHeight);
    return image.data.some((value, index) => index % 4 === 3 && value > 0);
  })).toBe(true);
  await preview.getByRole('button', {name: 'Zoom in'}).click();
  await expect(preview.getByText('125%')).toBeVisible();
  const next = preview.getByRole('button', {name: 'Next page'});
  if (await next.isEnabled()) {
    await next.click();
    await expect(sheet).toHaveAttribute('aria-label', 'Resume page 2');
    await preview.getByRole('button', {name: 'Previous page'}).click();
    await expect(sheet).toHaveAttribute('aria-label', 'Resume page 1');
  }
  const downloadPromise = page.waitForEvent('download');
  await preview.getByRole('link', {name: 'Download'}).click();
  expect((await downloadPromise).suggestedFilename()).toBe('Hassna_Alharbi_Resume.pdf');
  await preview.getByRole('button', {name: 'Close window'}).click();
  await about.getByRole('button', {name: 'Explore My Work'}).click();
  const finder = page.getByRole('region', {name: 'My Projects', exact: true});
  await expect(page).toHaveTitle("Hassna's Portfolio");
  await expect(finder.locator('.project-card')).toHaveCount(4);
  const gdg = finder.locator('.contribution-card');
  await expect(gdg.getByText('Live Demo Currently Unavailable')).toBeVisible();
  await expect(gdg.locator('video, img, a')).toHaveCount(0);
  const featured = finder.locator('.project-card').filter({hasText: 'CineQuest'});
  const previewFrame = featured.locator('.project-media');
  await expect(previewFrame.locator('img')).toHaveJSProperty('complete', true);
  await expect(previewFrame.locator('video')).toHaveCount(0);
  await expect(previewFrame.getByRole('button')).toHaveCount(0);
  await previewFrame.hover();
  await expect(previewFrame.locator('video')).toHaveJSProperty('muted', true);
  await expect(previewFrame.locator('video')).toHaveJSProperty('controls', false);
  await expect.poll(() => previewFrame.locator('video').evaluate((video: HTMLVideoElement) => video.currentTime)).toBeGreaterThan(0);
  await finder.getByRole('button', {name: 'List view'}).hover();
  await expect(previewFrame.locator('video')).toHaveJSProperty('loop', true);
  await expect(previewFrame.locator('video')).toHaveJSProperty('paused', true);
  await expect(previewFrame.locator('video')).toBeHidden();
  await finder.getByRole('button', {name: 'List view'}).click();
  await expect(finder.getByRole('button', {name: 'List view'})).toHaveAttribute('aria-pressed', 'true');
  await finder.getByRole('button', {name: 'Grid view'}).click();
  await expect(finder.getByRole('link', {name: 'Visit Website'})).toHaveAttribute('href', 'https://pixiworld.gdguj.org/?v=2');
  await expect(finder.getByRole('link', {name: 'Visit Website'})).toHaveAttribute('target', '_blank');
  await finder.getByRole('button', {name: 'Beyond Stories', exact: true}).click();
  const project = page.getByRole('region', {name: 'Beyond Stories', exact: true});
  await expect(project.getByRole('heading', {name: /Interactive Attendee Experience Platform/})).toBeVisible();
  await project.getByRole('button', {name: 'Minimize window'}).click();
  await dock.getByRole('button', {name: 'Beyond Stories (minimized)'}).click();
  await project.getByRole('button', {name: 'Watch Demo'}).click();
  const quickTime = page.getByRole('region', {name: 'QuickTime Player'});
  for (const [id, title] of [['beyond-stories', 'Beyond Stories'], ['pixi-world', 'Pixi World'], ['cinequest', 'CineQuest']]) {
    await quickTime.getByLabel('Project walkthrough').selectOption(id);
    const video = quickTime.getByLabel(title + ' walkthrough');
    await expect.poll(() => video.evaluate((player: HTMLVideoElement) => player.duration)).toBeGreaterThan(7);
    await expect(video).toHaveJSProperty('muted', true);
    await expect.poll(() => video.evaluate((player: HTMLVideoElement) => player.currentTime)).toBeGreaterThan(0);
  }
  const cinequestVideo = page.locator('video[aria-label="CineQuest walkthrough"]');
  await quickTime.getByRole('button', {name: 'Minimize window'}).click();
  await expect(cinequestVideo).toHaveJSProperty('paused', true);
  await dock.getByRole('button', {name: 'QuickTime Player (minimized)'}).click();
  await expect(cinequestVideo).toHaveJSProperty('paused', false);
  await quickTime.getByRole('button', {name: 'Close window'}).click();
  await expect(quickTime).toHaveCount(0);
  for (const [app, content] of [['Visual Studio Code', 'Explorer'], ['Figma', 'Something creative is in the works.'], ['GitHub', 'Repositories'], ['Notion', 'Volunteer Experience'], ['Mail', 'Let’s create something meaningful together.']]) {
    await dock.getByRole('button', {name: app, exact: true}).click();
    await expect(page.locator('.focused').getByRole('heading', {name: content}).first()).toBeVisible();
  }
  await dock.getByRole('button', {name: 'Visual Studio Code', exact: true}).click();
  const code = page.getByRole('region', {name: 'Visual Studio Code'});
  await code.getByRole('button', {name: 'languages.json', exact: true}).click();
  await expect(code.getByText('"Java"', {exact: true})).toBeVisible();
  await dock.getByRole('button', {name: 'Figma', exact: true}).click();
  await expect(code.getByRole('button', {name: 'languages.json', exact: true})).toHaveCount(1);
  const studio = page.getByRole('region', {name: 'Design Studio'});
  await expect(studio.getByText('My design collection is coming soon. Stay tuned!', {exact: true})).toBeVisible();
  await expect(studio.locator('.window-body').getByRole('button')).toHaveCount(0);
  await dock.getByRole('button', {name: 'Notion', exact: true}).click();
  await page.getByRole('button', {name: 'Bashosh – Beyond Stories'}).click();
  await expect(page.getByText('Attendee Experience Lead')).toBeVisible();
  const notion = page.getByRole('region', {name: 'Beyond the Code'});
  await notion.getByRole('button', {name: 'Google Developer Groups on Campus – University of Jeddah'}).click();
  await notion.getByRole('button', {name: 'GDG Games Platform'}).click();
  await expect(page.getByRole('region', {name: 'GDG Games Platform'})).toBeVisible();
  await dock.getByRole('button', {name: 'Mail', exact: true}).click();
  const mail = page.getByRole('region', {name: 'Mail'});
  await expect(mail.getByLabel('To:', {exact: true})).toHaveValue('thishassna@gmail.com');
  await expect(mail.getByRole('link', {name: 'LinkedIn'})).toHaveAttribute('href', /hassna-al-harbi/);
  await expect(mail.getByRole('link', {name: 'GitHub'})).toHaveAttribute('href', 'https://github.com/theinternetglrl');
  await dock.getByRole('button', {name: 'System Settings', exact: true}).click();
  const settings = page.getByRole('region', {name: 'System Settings'});
  await settings.getByLabel('Appearance').selectOption('dark');
  await settings.getByLabel('Wallpaper').selectOption('sky');
  await settings.getByLabel('Animate clouds').uncheck();
  await settings.getByLabel('Reduced motion').check();
  await settings.getByRole('button', {name: 'Reset desktop layout'}).click();
  await expect(page.getByRole('region')).toHaveCount(1);
  await page.reload();
  await expect(page.locator('.desktop')).toHaveClass(/dark/);
  expect(errors).toEqual([]);
});

test('mobile dock and scroll', async ({browser}) => {
  const page = await browser.newPage({viewport: {width: 375, height: 667}, hasTouch: true, isMobile: true, reducedMotion: 'reduce'});
  await page.goto((process.env.PORTFOLIO_URL ?? 'http://127.0.0.1:5173'));
  const about = page.getByRole('region', {name: 'About Me.txt'});
  await expect(about).toBeVisible();
  expect((await about.boundingBox())!.width).toBe(375);
  await about.getByRole('button', {name: 'Explore My Work'}).tap();
  await expect(page.getByRole('region', {name: 'My Projects'})).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
  await page.getByRole('region', {name: 'My Projects'}).getByRole('button', {name: 'Minimize window'}).tap();
  await page.getByRole('button', {name: 'Finder (minimized)'}).tap();
  await expect(page.getByRole('region', {name: 'My Projects'})).toBeVisible();
  const dock = page.getByRole('navigation', {name: 'Applications'});
  await dock.getByRole('button', {name: 'Visual Studio Code', exact: true}).tap();
  const code = page.getByRole('region', {name: 'Visual Studio Code'});
  const explorer = code.getByRole('complementary', {name: 'Explorer'});
  const toggle = code.locator('button[aria-controls="skills-explorer"]');
  await explorer.getByRole('button', {name: 'project-management.json', exact: true}).tap();
  await expect(code.getByText('"Team Leadership"', {exact: true})).toBeVisible();
  await expect(code.getByRole('button', {name: 'project-management.json', exact: true})).toHaveCount(1);
  await toggle.tap();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(explorer).toBeHidden();
  await expect(code.getByText('"Team Leadership"', {exact: true})).toBeVisible();
  await toggle.tap();
  await expect(explorer).toBeVisible();
  await dock.getByRole('button', {name: 'Figma', exact: true}).tap();
  const studio = page.getByRole('region', {name: 'Design Studio'});
  await expect(studio.getByRole('heading', {name: 'Something creative is in the works.'})).toBeVisible();
  await expect(studio.getByText('My design collection is coming soon. Stay tuned!', {exact: true})).toBeVisible();
  await expect(studio.locator('.window-body').getByRole('button')).toHaveCount(0);
  await page.close();
});

for (const [width, height] of [[320, 660], [375, 667], [390, 844], [430, 932], [768, 1024], [1024, 768], [1440, 900], [844, 390]]) {
  test('application layout at ' + width + ' × ' + height, async ({browser}) => {
    const touch = width <= 768 || height <= 425;
    const page = await browser.newPage({viewport: {width, height}, hasTouch: touch, isMobile: touch, reducedMotion: 'reduce'});
    await page.goto(process.env.PORTFOLIO_URL ?? 'http://127.0.0.1:5173');
    const dock = page.getByRole('navigation', {name: 'Applications'});
    const apps = ['Finder', 'Visual Studio Code', 'Figma', 'GitHub', 'Notion', 'QuickTime Player', 'Preview', 'Mail', 'System Settings', 'TextEdit'];
    for (const app of apps) {
      const button = dock.getByRole('button', {name: app, exact: true});
      if (touch) await button.tap();
      else await button.click();
      const win = page.locator('.window.focused');
      await expect(win).toBeVisible();
      const {x, width: windowWidth} = (await win.boundingBox())!;
      const dockTop = (await dock.boundingBox())!.y;
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x + windowWidth).toBeLessThanOrEqual(width + 1);
      await expect.poll(async () => {
        const bounds = (await win.boundingBox())!;
        return bounds.y + bounds.height;
      }).toBeLessThanOrEqual(dockTop + 1);
      for (const control of ['Close window', 'Minimize window']) await expect(win.getByRole('button', {name: control})).toBeInViewport();
      if (app === 'Finder') {
        await expect(win.locator('.project-card')).toHaveCount(4);
        await expect(win.locator('video')).toHaveCount(0);
        const play = win.getByRole('button', {name: 'Watch Demo', exact: true}).first();
        if (touch) await play.tap();
        else await play.click();
        await expect(page.locator('.window.focused').getByLabel('CineQuest walkthrough')).toBeVisible();
        await page.locator('.window.focused').getByRole('button', {name: 'Close window'}).click();
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await page.close();
  });
}