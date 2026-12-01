import {expect, test} from '@playwright/test';

test.use({channel: 'msedge', viewport: {width: 375, height: 667}, hasTouch: true, isMobile: true});

test('Mail validates and keeps drafts until FormSubmit confirms success', async ({page}) => {
  const replies = [
    {status: 200, json: {success: 'true', message: 'Please activate your form using the email we sent.'}},
    {status: 503, json: {success: false}},
    {status: 200, json: {success: 'true', message: 'Submission accepted.'}},
  ];
  const payloads: Record<string, string>[] = [];
  await page.route('https://formsubmit.co/ajax/thishassna@gmail.com', async route => {
    payloads.push(route.request().postDataJSON());
    await new Promise(resolve => setTimeout(resolve, 250));
    await route.fulfill(replies[payloads.length - 1]);
  });
  const url = process.env.PORTFOLIO_URL ?? 'http://127.0.0.1:5173';
  await page.goto(url);
  await page.getByRole('navigation', {name: 'Applications'}).getByRole('button', {name: 'Mail', exact: true}).tap();
  const mail = page.getByRole('region', {name: 'Mail'});
  const send = mail.getByRole('button', {name: 'Send', exact: true});
  const recipient = mail.getByLabel('To:', {exact: true});
  await expect(recipient).toHaveValue('thishassna@gmail.com');
  await expect(recipient).toHaveAttribute('readonly', '');
  await send.tap();
  const name = mail.getByLabel('Your Name', {exact: true});
  const email = mail.getByLabel('Your Email', {exact: true});
  const subject = mail.getByLabel('Subject');
  const message = mail.getByLabel('Your Message', {exact: true});
  for (const [field, value] of [[name, 'Visitor'], [email, 'visitor@example.com'], [subject, 'Portfolio'], [message, 'Hello Hassna'] ] as const) {
    await field.fill(value);
  }
  await mail.locator('[name="_honey"]').evaluate((field: HTMLInputElement) => { field.value = 'spam'; });
  await send.tap();
  expect(payloads).toHaveLength(0);
  await mail.locator('[name="_honey"]').evaluate((field: HTMLInputElement) => { field.value = ''; });
  await send.tap();
  await expect(mail.getByRole('button', {name: 'Sending…'})).toBeDisabled();
  await expect(mail.getByRole('alert')).toContainText('activation email');
  await expect(message).toHaveValue('Hello Hassna');
  await send.tap();
  await expect(mail.getByRole('alert')).toContainText('Your draft is still here.');
  await expect(message).toHaveValue('Hello Hassna');
  await send.tap();
  await expect(mail.getByRole('status')).toHaveText('Message sent successfully!');
  await expect(message).toBeEmpty();
  expect(payloads).toHaveLength(3);
  expect(payloads[0]).toMatchObject({name: 'Visitor', email: 'visitor@example.com', subject: 'Portfolio', message: 'Hello Hassna', _replyto: 'visitor@example.com', _honey: ''});
  expect(page.url()).toBe(new URL('/', url).href);
});
