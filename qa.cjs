const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  try {
    const p = await browser.newPage({ viewport: { width: 1366, height: 850 } });
    p.setDefaultTimeout(3500);
    const errors = [];
    p.on('pageerror', (e) => errors.push(e));
    await p.goto(require('url').pathToFileURL(process.cwd() + '/index.html').href);
    const shot = (path) =>
      process.env.CAPTURE ? p.screenshot({ path: path + '.png', animations: 'disabled' }) : null;
    await shot('wide');
    await p.setViewportSize({ width: 390, height: 844 });
    await shot('phone');
    await p.click('#emptyAction');
    await p.mouse.move(0, 0);
    await p.waitForSelector('#toast', { state: 'hidden', timeout: 5000 });
    await shot('demo');
    await p.setViewportSize({ width: 1366, height: 850 });
    await shot('desktop');
    await p.setViewportSize({ width: 390, height: 844 });
    await p.evaluate(() => window.scrollTo(0, 1000));
    await p.click('#follow');
    assert.equal(await p.evaluate(() => window.scrollY), 0);
    assert.equal(await p.getAttribute('#summary', 'aria-label'), 'Filter by date');
    await p.selectOption('#filter', 'Upcoming');
    await p.waitForSelector('#toast', { state: 'hidden', timeout: 5000 });
    await shot('schedule');
    assert.equal(await p.locator('#list .row').count(), 4);
    await p.focus('#summary button:nth-child(2)');
    await p.keyboard.press('Enter');
    assert.equal(await p.getAttribute('#summary button:nth-child(2)', 'aria-pressed'), 'true');
    assert.equal(await p.locator('#list .row').count(), 3);
    await p.click('#summary button:first-child');
    await p.setViewportSize({ width: 1280, height: 850 });
    await shot('timeline');
    for (const width of [320, 390, 768, 1280]) {
      await p.setViewportSize({ width, height: 800 });
      assert.ok(
        await p.evaluate(() => document.body.scrollWidth <= innerWidth),
        'schedule width ' + width,
      );
      assert.ok(
        await p.evaluate(() =>
          [...document.querySelectorAll('.row')].every((el) => el.scrollWidth <= el.clientWidth),
        ),
      );
    }
    await p.fill('#search', 'product');
    assert.equal(await p.locator('.group').count(), 1);
    await p.fill('#search', '');
    await p.click('.group:nth-child(2) .date');
    await p.fill('#next', await p.getAttribute('#today', 'datetime'));
    await p.click('#contents button.primary');
    assert.equal(await p.locator('.group').count(), 3);
    assert.equal(await p.locator('.group:first-child .row').count(), 2);
    await p.selectOption('#filter', 'Today');
    assert.equal(await p.locator('.group').count(), 1);
    assert.equal(await p.locator('.row').count(), 2);
    await p.selectOption('#filter', 'Overdue');
    assert.equal(await p.locator('#list .row').count(), 1);
    await p.setViewportSize({ width: 390, height: 844 });
    await p.click('#mobileData');
    await p.click('text=Exit sample');
    await p.evaluate(() =>
      localStorage.setItem(
        'jobs',
        JSON.stringify([
          {
            company: 'Legacy',
            jobTitle: 'QA',
            status: 'Exam',
            notes: '<b>test</b>',
            expectedSalary: '123',
            dateApplied: '2025-04-01',
          },
        ]),
      ),
    );
    await p.reload();
    await p.click('.identity');
    assert.equal(await p.inputValue('[name=expectedSalary]'), '123');
    await p.click('[data-close]:visible');
    await p.click('#add');
    await shot('add');
    await p.fill('[name=company]', 'Example');
    await p.fill('[name=jobTitle]', 'Developer');
    await p.fill('[name=next]', '2025-10-01');
    await p.click('.actions .primary');
    await p.selectOption('.stage select >> nth=0', 'Interview');
    await p.click('#follow');
    assert.equal(await p.locator('#list .row').count(), 1);
    await p.click('.date');
    await p.fill('#next', '2027-01-10');
    await p.click('#contents button.primary');
    await p.reload();
    await p.click('#summary .Interview');
    await p.click('.date');
    await p.click('text=Mark complete');
    await p.click('.identity');
    assert.match(await p.innerText('#history'), /Completed/);
    await p.keyboard.press('Escape');
    const read = () => p.evaluate(() => JSON.parse(localStorage.jobs));
    assert.equal((await read())[1].notes, '<b>test</b>');
    await p.click('#data');
    const [dl] = await Promise.all([p.waitForEvent('download'), p.click('text=Download JSON')]);
    await p.keyboard.press('Escape');

    await p.click('.more');
    await p.click('#contents button:last-child');
    await p.keyboard.press('Escape');
    assert.equal((await read()).length, 2);
    await p.click('#contents button:last-child');
    await p.click('#notice [value=confirm]');
    await p.waitForFunction(() => JSON.parse(localStorage.jobs).length === 1);
    await p.click('#data');
    await p.setInputFiles('#file', {
      name: 'jobs.json',
      mimeType: 'application/json',
      buffer: require('fs').readFileSync(await dl.path()),
    });
    await p.click('#notice [value=confirm]');
    await p.waitForFunction(() => JSON.parse(localStorage.jobs).length === 2);
    await p.selectOption('#sort', 'Oldest first');
    await p.fill('#search', 'legacy');
    await p.click('.identity');
    await p.fill('[name=contact]', 'Hiring team');
    await p.click('.actions .primary');
    const saved = await read();
    assert.equal(saved[1].contact, 'Hiring team');
    assert.equal(saved[0].company, 'Example');
    await p.click('#data');

    await p.setInputFiles('#file', {
      name: 'invalid.json',
      mimeType: 'application/json',
      buffer: Buffer.from('[{}]'),
    });
    await p.waitForSelector('#notice[open]');
    assert.match(await p.innerText('#noticeText'), /Cannot read/);
    await p.click('#notice [value=cancel]');
    assert.deepEqual(await read(), saved);
    await p.keyboard.press('Escape');
    for (const width of [320, 360, 390, 720, 800, 900, 1101, 1440]) {
      await p.setViewportSize({ width, height: 800 });
      assert.ok(
        await p.evaluate(() =>
          [...document.querySelectorAll('#list .row')].every((row) => {
            const name = row.querySelector('.identity').getBoundingClientRect();
            const stage = row.querySelector('.stage').getBoundingClientRect();
            const date = row.querySelector('.date').getBoundingClientRect();
            return (
              name.right <= stage.left && date.top >= name.bottom && row.scrollWidth <= row.clientWidth
            );
          }),
        ),
        'overlapping row controls at ' + width,
      );
      assert.ok(await p.evaluate(() => document.body.scrollWidth <= innerWidth), 'overflow ' + width);
    }
    assert.deepEqual(errors, []);
    console.log('passed');
  } finally {
    await browser.close();
  }
})();
