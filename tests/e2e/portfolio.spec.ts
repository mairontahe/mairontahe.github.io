import { expect, test, type Locator, type Page } from '@playwright/test';

/** Clicks a discipline toggle on its +/- icon, clear of the cube that sits beside the title. */
async function clickToggleIcon(toggle: Locator) {
  const box = await toggle.boundingBox();
  if (!box) throw new Error('The toggle is not on screen');
  await toggle.click({ position: { x: box.width - 12, y: box.height / 2 } });
}

/** Waits until the opening screen's one-off animations (reveals, glides) have finished. */
async function heroSettled(page: Page) {
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          document
            .querySelector('#top')
            ?.getAnimations({ subtree: true })
            .filter((animation) => animation.effect?.getTiming().iterations !== Infinity).length,
      ),
    )
    .toBe(0);
}

async function enter(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Enter' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
}

test('the entry gate opens the portfolio and is skipped for the rest of the session', async ({
  page,
}) => {
  await page.goto('/');
  const gate = page.getByRole('dialog');
  await expect(gate).toBeVisible();
  await expect(page.getByRole('button', { name: 'Enter' })).toBeFocused();

  await page.getByRole('button', { name: 'Enter' }).click();
  await expect(gate).toBeHidden();
  await expect(page.getByRole('heading', { name: 'Experience' })).toBeAttached();

  await page.reload();
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('content under the gate cannot be reached until the visitor enters', async ({ page }) => {
  await page.goto('/');
  const contactLink = page.getByRole('link', { name: /Connect on LinkedIn/ });
  await expect(contactLink).not.toBeInViewport();
  await expect(page.locator('[inert]').filter({ has: contactLink })).toHaveCount(1);
  await page.getByRole('button', { name: 'Enter' }).click();
  await expect(page.locator('[inert]')).toHaveCount(0);
});

test('a discipline expands to show its summary', async ({ page }) => {
  await enter(page);
  const toggle = page.getByRole('button', { name: /Front End Engineer/ });
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('region', { name: 'Front End Engineer', exact: true })).toBeVisible();
});

test('stats give screen readers their final values', async ({ page }) => {
  await enter(page);
  await expect(page.locator('#stats li .visually-hidden').first()).toHaveText(/^\d+\D*$/);
});

test('roles with a company website link to it in a new tab', async ({ page }) => {
  await enter(page);
  const links = page.locator('#experience ol a');
  await expect(links.first()).toHaveAttribute('href', /^https:\/\//);
  await expect(links.first()).toHaveAttribute('target', '_blank');
  await expect(links.first()).toHaveAttribute('rel', 'noreferrer');
  await expect(page.locator('#experience ol li')).toHaveCount(4);
  await expect(page.locator('#experience ol a')).toHaveCount(4);
});

test('contact offers LinkedIn and an email address', async ({ page }) => {
  await enter(page);
  await expect(page.getByRole('link', { name: /Connect on LinkedIn/ })).toHaveAttribute(
    'href',
    /^https:\/\/www\.linkedin\.com\/in\//,
  );
  await expect(page.locator('#contact')).toContainText('myrone@murena.io');
  await expect(page.locator('footer').getByRole('link', { name: 'Email' })).toHaveAttribute(
    'href',
    'mailto:myrone@murena.io',
  );
});

test('certificates with an online record link to it for verification', async ({ page }) => {
  await enter(page);
  const rows = page.locator('#certificates li');
  await expect(rows).toHaveCount(2);
  await expect(rows.nth(0).getByRole('link')).toHaveCount(0);
  const verify = rows.nth(1).getByRole('link', { name: /Verify/ });
  await expect(verify).toHaveAttribute('href', /^https:\/\/www\.coursera\.org\//);
  await expect(verify).toHaveAttribute('target', '_blank');
});

test('section links mark the section being read', async ({ page, isMobile }) => {
  await enter(page);
  if (isMobile) await page.getByRole('button', { name: 'Menu' }).click();
  const nav = page.getByRole('navigation', { name: 'Sections' });
  await nav.getByRole('link', { name: /Experience/ }).click();
  await expect(page.locator('#experience')).toBeInViewport();
  if (isMobile) await page.getByRole('button', { name: 'Menu' }).click();
  await expect(nav.getByRole('link', { name: /Experience/ })).toHaveAttribute(
    'aria-current',
    'location',
  );
});

test('the mobile menu opens and closes with Escape', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'The menu button only appears on narrow screens.');
  await enter(page);
  const menu = page.getByRole('button', { name: 'Menu' });
  await menu.click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeHidden();
});

test('the cube moves between the title and toggle of an expanded role', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'On narrow screens the gap is too small and the cube stays put.');
  await enter(page);
  const cube = page.locator('[data-cube-at]');
  await expect(cube).toHaveAttribute('data-cube-at', 'hero');
  await page.getByRole('button', { name: /Data Operations/ }).click();
  await expect(cube).toHaveAttribute('data-cube-at', 'role-1');
  await heroSettled(page);
  // Click the +/- end: the cube now sits over the middle of the row.
  await clickToggleIcon(page.getByRole('button', { name: /Data Operations/ }));
  await expect(cube).toHaveAttribute('data-cube-at', 'hero');
});

test('the cube follows the reader down the page', async ({ page }) => {
  await enter(page);
  // The contact spot sits beside the LinkedIn button, so scroll down to the button.
  await page
    .getByRole('link', { name: /Connect on LinkedIn/ })
    .evaluate((link) => link.scrollIntoView({ behavior: 'instant', block: 'center' }));
  await expect(page.locator('[data-cube-at]')).toHaveAttribute('data-cube-at', 'contact');
});

test('dragging the cube turns it until the pointer is released', async ({ page }) => {
  await enter(page);
  const cube = page.getByRole('img', { name: /Scattered cube/ });
  const box = await cube.boundingBox();
  if (!box) throw new Error('The cube is not on screen');
  const before = await cube.screenshot();

  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await expect(cube).toHaveAttribute('data-dragging', 'true');
  await page.mouse.move(box.x + box.width / 2, box.y + box.height, { steps: 8 });
  await page.mouse.up();
  await expect(cube).toHaveAttribute('data-dragging', 'false');
  expect(await cube.screenshot()).not.toEqual(before);
});

test('the cube can be turned with the arrow keys', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Arrow keys need a keyboard.');
  await enter(page);
  const cube = page.getByRole('img', { name: /Scattered cube/ });
  await cube.focus();
  await expect(cube).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(cube).toBeFocused();
});

test('the name shows a miniature cube and returns to the top when clicked', async ({ page }) => {
  await enter(page);
  await expect(page.locator('header canvas')).toBeVisible();
  await page
    .locator('#contact')
    .evaluate((section) => section.scrollIntoView({ behavior: 'instant' }));
  await page
    .getByRole('link', { name: /Mairon/ })
    .first()
    .click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(5);
});

test('an expanded role collapses again when its toggle is clicked', async ({ page, isMobile }) => {
  await enter(page);
  const toggle = page.getByRole('button', { name: 'Front End Engineer', exact: true });
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  if (isMobile) return; // The mobile gap is too narrow to hold the cube.

  // On desktop the cube settles between the title and the plus/minus; a click on it still toggles.
  await toggle.click();
  // Keep the row clear of the fixed header, wherever clicking scrolled the page.
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(page.locator('[data-cube-at="role-0"]')).toHaveCount(1);
  const frame = page.getByRole('img', { name: /Scattered cube/ });
  // Wait for the cube to finish gliding into the spot.
  let previous = '';
  await expect
    .poll(async () => {
      const box = JSON.stringify(await frame.boundingBox());
      const settled = box === previous;
      previous = box;
      return settled;
    })
    .toBe(true);
  const cube = await frame.boundingBox();
  if (!cube) throw new Error('The cube is not on screen');
  await page.mouse.click(cube.x + cube.width / 2, cube.y + cube.height / 2);
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});

test('clicking the name does not shift the opening screen', async ({ page }) => {
  await enter(page);
  const name = page.getByRole('heading', { level: 1 });
  await expect(name).toHaveText(/Mairon\s*Tähe/);
  await expect(page.locator('#top')).not.toContainText('Portfolio ©');
  const before = await name.boundingBox();
  await page
    .getByRole('link', { name: /Mairon/ })
    .first()
    .click();
  await expect.poll(async () => (await name.boundingBox())?.y).toBe(before?.y);
});

test('opening a discipline spreads the name across the page, and closing restores it', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Phones keep the stacked name.');
  await enter(page);
  const name = page.getByRole('heading', { level: 1 });
  const oneLine = async () => {
    const [first, last] = await name.locator(':scope > span').all();
    return (await first?.boundingBox())?.y === (await last?.boundingBox())?.y;
  };
  await expect.poll(oneLine).toBe(false);
  const toggle = page.getByRole('button', { name: 'Data Operations', exact: true });
  await toggle.click();
  await expect(page.locator('#top')).toHaveAttribute('data-expanded', 'true');
  // Both name lines share one row once the cube has left.
  await expect.poll(oneLine).toBe(true);
  await heroSettled(page);
  await clickToggleIcon(toggle);
  await expect(page.locator('#top')).toHaveAttribute('data-expanded', 'false');
  await expect.poll(oneLine).toBe(false);
});

test('section links land with the section label just under the header', async ({
  page,
  isMobile,
}) => {
  await enter(page);
  if (isMobile) await page.getByRole('button', { name: 'Menu' }).click();
  await page
    .getByRole('navigation', { name: 'Sections' })
    .getByRole('link', { name: /About/ })
    .click();
  const label = page.locator('#about > *').first();
  await expect.poll(async () => Math.round((await label.boundingBox())?.y ?? -1)).toBeLessThan(160);
  expect((await label.boundingBox())?.y).toBeGreaterThan(60);
});

test('at the bottom of the page the footer columns sit below the header', async ({ page }) => {
  for (const size of [
    { width: 1440, height: 900 },
    { width: 1280, height: 600 },
    { width: 1600, height: 700 },
    { width: 768, height: 1024 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(size);
    if (size.width === 1440) await enter(page);
    await page.evaluate(() =>
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }),
    );
    const header = await page.locator('header').boundingBox();
    const column = await page.locator('footer p').first().boundingBox();
    expect(column?.y, `${size.width}×${size.height}`).toBeGreaterThanOrEqual(
      (header?.y ?? 0) + (header?.height ?? 0),
    );
  }
});

test('nothing sticks out past the right edge on small phones', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await enter(page);
  const overflow = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('header *, main *, footer *')]
        .filter((element) => !element.closest('[aria-hidden="true"]'))
        .filter((element) =>
          [...element.childNodes].some((node) => node.nodeType === 3 && node.textContent?.trim()),
        )
        .filter((element) => element.getBoundingClientRect().right > window.innerWidth + 0.5)
        // The skills ribbon scrolls past the edge on purpose, inside a clipping band.
        .filter((element) => {
          for (
            let parent = element.parentElement;
            parent && parent.id !== 'top';
            parent = parent.parentElement
          ) {
            if (/hidden|clip/.test(getComputedStyle(parent).overflowX)) {
              return parent.getBoundingClientRect().right > window.innerWidth + 0.5;
            }
          }
          return true;
        })
        .map((element) => element.textContent?.trim()),
    );
  await expect.poll(overflow).toEqual([]);
  await page.getByRole('button', { name: 'Menu' }).click();
  await expect.poll(overflow).toEqual([]);
});

test('links back to the top close an open discipline', async ({ page }) => {
  await enter(page);
  const toggle = page.getByRole('button', { name: 'Front End Engineer', exact: true });
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await page
    .getByRole('link', { name: /Mairon/ })
    .first()
    .click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');

  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await page.getByRole('link', { name: 'Back to top' }).click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});

test('the About link brings the key facts into view on wide screens', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Phones land on the section label.');
  await page.setViewportSize({ width: 1440, height: 900 });
  await enter(page);
  await page
    .getByRole('navigation', { name: 'Sections' })
    .getByRole('link', { name: /About/ })
    .click();
  await expect(page.getByText('Based in', { exact: true })).toBeInViewport({ ratio: 1 });
  await expect(page.locator('#about [class*="lead"]')).toBeInViewport({ ratio: 1 });
});

test("on phones the cube moves into an open discipline's row", async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Wider screens move the cube into the row.');
  await enter(page);
  await page.getByRole('button', { name: 'Front End Engineer', exact: true }).click();
  await expect(page.locator('[data-cube-at]')).toHaveAttribute('data-cube-at', 'role-0');
  await expect(page.getByRole('img', { name: /Scattered cube/ })).toBeInViewport();
});

test('the Experience heading is not cut off on small phones', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await enter(page);
  const heading = page.getByRole('heading', { name: 'Experience' });
  await heading.scrollIntoViewIfNeeded();
  await expect
    .poll(() => heading.evaluate((element) => element.scrollWidth <= element.clientWidth + 1))
    .toBe(true);
});

test('every discipline toggle has the same size of plus/minus icon', async ({ page }) => {
  await enter(page);
  const sizes = await page
    .locator('#top li button > :last-child')
    .evaluateAll((icons) => icons.map((icon) => Math.round(icon.getBoundingClientRect().width)));
  expect(new Set(sizes).size).toBe(1);
});

test('on phones the portrait follows the opening line of About', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Wider screens show the portrait beside the text.');
  await enter(page);
  const lead = await page.getByText(/^I'm a software engineer/).boundingBox();
  const photo = await page.locator('#about figure').boundingBox();
  const body = await page.locator('#about [class*="body"] p').first().boundingBox();
  expect(photo!.y).toBeGreaterThan(lead!.y);
  expect(body!.y).toBeGreaterThan(photo!.y);
});

test('contact addresses copy to the clipboard and the mail icon starts an email', async ({
  page,
  context,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'Clipboard permissions are Chromium-only here.');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await enter(page);
  const contact = page.locator('#contact');
  await contact.getByRole('button', { name: /myrone@murena\.io/ }).click();
  await expect(contact.getByRole('status').filter({ hasText: 'Copied' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('myrone@murena.io');
  await expect(contact.getByRole('link', { name: 'Send mail' })).toHaveAttribute(
    'href',
    'mailto:myrone@murena.io',
  );
});
