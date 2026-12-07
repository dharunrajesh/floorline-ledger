import { expect, test } from '@playwright/test';

test('market filters, floating inspector, validation, and persistence', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Portfolio command centre/i })).toBeVisible();
  await page.getByRole('button', { name: /^Hyderabad/ }).click();
  await expect(page.getByLabel('Workspace market')).toHaveValue('Hyderabad');
  await page.getByRole('link', { name: 'Explore properties' }).click();
  await expect(page.getByText('Cobalt Business Park')).toHaveCount(0);
  await page.getByRole('button', { name: /Deccan One HITEC/ }).click();
  const inspector = page.getByRole('dialog');
  await expect(inspector).toBeVisible();
  await inspector.getByLabel('Available space').fill('130000');
  await inspector.getByRole('button', { name: 'Save property' }).click();
  await expect(inspector.getByRole('alert')).toContainText('cannot exceed');
  await inspector.getByLabel('Available space').fill('36000');
  await inspector.getByRole('button', { name: 'Save property' }).click();
  await expect(inspector).toHaveCount(0);
  await page.reload();
  await page.getByRole('button', { name: /Deccan One HITEC/ }).click();
  await expect(inspector.getByLabel('Available space')).toHaveValue('36000');
  await page.keyboard.press('Escape');
  await expect(inspector).toHaveCount(0);
});

test('shortlist, pipeline moves, search, and linked lease economics', async ({ page }) => {
  await page.goto('/#deals');
  await page.getByRole('button', { name: 'Northstar GCC expansion' }).click();
  const inspector = page.getByRole('dialog');
  await expect(inspector.getByText('Property shortlist')).toBeVisible();
  await expect(inspector.locator('.shortlist-row').filter({ hasText: 'Cobalt Business Park' })).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByLabel('Stage for Northstar GCC expansion').selectOption('Won');
  await expect(page.getByRole('status')).toContainText('Saved');
  await page.reload();
  await expect(page.getByLabel('Stage for Northstar GCC expansion')).toHaveValue('Won');
  await page.keyboard.press('Control+k');
  await page.getByRole('textbox', { name: 'Search workspace' }).fill('Northstar Systems');
  await page.getByRole('button', { name: /Northstar Systems · Floor 8/ }).click();
  await expect(inspector.getByRole('heading', { name: 'Lease economics' })).toBeVisible();
  await expect(inspector.getByText('₹27,84,000', { exact: true })).toBeVisible();
  await inspector.getByLabel('CAM (').fill('15');
  await expect(inspector.getByText('₹28,08,000', { exact: true })).toBeVisible();
});

test('mobile layout, assignments, underwriting and CSV', async ({ page }, info) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Portfolio command centre/i })).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.screenshot({ path: info.outputPath('mobile.png'), fullPage: true, animations: 'disabled' });
  await page.getByRole('link', { name: 'Assignments', exact: true }).first().click();
  await page.getByRole('button', { name: /Send Northstar revised LOI Aditi/ }).click();
  await page.getByRole('dialog').getByLabel('Status', { exact: true }).selectOption('Done');
  await page.getByRole('button', { name: 'Save assignment' }).click();
  await expect(page.getByRole('row').filter({ hasText: 'Send Northstar revised LOI' })).toContainText('Done');
  await page.getByRole('link', { name: 'Underwriting', exact: true }).click();
  await page.getByRole('button', { name: /^Cobalt Business Park · Stabilised/ }).click();
  await expect(page.getByRole('dialog').getByText('7.92%', { exact: true }).first()).toBeVisible();
  await page.keyboard.press('Escape');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'CSV' }).click();
  expect((await download).suggestedFilename()).toBe('floorline-underwriting.csv');
  expect(errors).toEqual([]);
});

test('desktop preview', async ({ page }, info) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Portfolio command centre/i })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: info.outputPath('desktop.png'), animations: 'disabled', fullPage: true });
  await page.getByRole('button', { name: 'New deal', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.screenshot({ path: info.outputPath('inspector.png'), animations: 'disabled' });
});


test('create and reopen a linked deal, then guard its referenced property', async ({ page }) => {
  await page.goto('/#deals');
  await page.getByRole('button', { name: 'Add deal', exact: true }).click();
  const inspector = page.getByRole('dialog');
  await inspector.getByLabel('Opportunity name').fill('Hyderabad GCC pilot');
  await inspector.getByLabel('City', { exact: true }).selectOption('Hyderabad');
  await inspector.getByLabel('Area (sq ft)').fill('12000');
  await inspector.getByLabel('Rent budget').fill('95');
  await inspector.getByLabel('Opportunity value').fill('20000000');
  await inspector.locator('.shortlist-row').filter({ hasText: 'Deccan One' }).getByRole('button', { name: 'Link', exact: true }).click();
  await inspector.getByRole('button', { name: 'Save deal', exact: true }).click();
  await expect(inspector).toHaveCount(0);
  await page.reload();
  await page.getByRole('button', { name: 'Hyderabad GCC pilot' }).click();
  await expect(inspector.getByLabel('Linked property').locator('option:checked')).toHaveText('Deccan One');
  await page.keyboard.press('Escape');
  await page.getByRole('link', { name: 'Properties', exact: true }).click();
  await page.getByRole('button', { name: /Deccan One HITEC/ }).click();
  await inspector.getByRole('button', { name: 'Delete', exact: true }).click();
  await inspector.getByRole('button', { name: 'Confirm deletion', exact: true }).click();
  await expect(inspector.getByRole('alert')).toContainText('Remove the links');
});



test('drag a deal to negotiation', async ({ page }, info) => {
  await page.goto('/#deals');
  const card = page.locator('.deal-card').filter({ hasText: 'Meridian BKC mandate' });
  const negotiation = page.getByRole('heading', { name: 'Negotiation' }).locator('..').locator('..');
  await card.dragTo(negotiation);
  await expect(negotiation.getByRole('button', { name: 'Meridian BKC mandate' })).toBeVisible();
  await expect(page.getByRole('status')).toContainText('Saved');
  await page.screenshot({ path: info.outputPath('pipeline.png'), animations: 'disabled' });
});

test('hero background follows the mouse and respects reduced motion', async ({ page }, info) => {
  await page.goto('/');
  const hero = page.locator('.hero');
  const heading = page.getByRole('heading', { name: /Portfolio command centre/i });
  await expect(heading).toBeVisible();
  const bounds = await hero.boundingBox();
  const headingBounds = await heading.boundingBox();
  const background = hero.locator('.hero-image');
  const glow = hero.locator('.hero-motion');

  await page.mouse.move(bounds.x + bounds.width * .25, bounds.y + bounds.height * .4);
  await expect(glow).toHaveCSS('opacity', '1');
  const firstPosition = await glow.evaluate(layer => getComputedStyle(layer).backgroundImage);
  const firstTransform = await background.evaluate(layer => getComputedStyle(layer).transform);
  await page.mouse.move(bounds.x + bounds.width * .73, bounds.y + bounds.height * .35);
  await expect.poll(() => glow.evaluate(layer => getComputedStyle(layer).backgroundImage)).not.toBe(firstPosition);
  await expect.poll(() => background.evaluate(layer => getComputedStyle(layer).transform)).not.toBe(firstTransform);
  expect(await heading.boundingBox()).toEqual(headingBounds);
  await page.screenshot({ path: info.outputPath('pointer-background.png'), animations: 'disabled' });

  await page.mouse.move(bounds.x - 10, bounds.y);
  await expect(hero).not.toHaveAttribute('data-tracking');
  await expect(glow).toHaveCSS('opacity', '0');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.mouse.move(bounds.x + bounds.width * .5, bounds.y + bounds.height * .5);
  await expect(hero).not.toHaveAttribute('data-tracking');
  await expect(glow).toHaveCSS('display', 'none');
  await expect(background).toHaveCSS('transform', 'none');
});
