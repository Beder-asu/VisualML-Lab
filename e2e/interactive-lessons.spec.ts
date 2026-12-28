import { test, expect } from '@playwright/test';
test('a split comparison leaves the trained tree intact', async ({ page }) => {
    await page.goto('/lesson/decisionTree');
    await page.getByLabel('Step once (Right Arrow)').click();
    await page.getByRole('button', { name: 'Investigate' }).click();
    await page.getByLabel(/Preview ·/).press('End');
    await page.getByText('Compare modified tree').click();
    await expect(page.getByRole('status').filter({ hasText: 'Training accuracy' })).toContainText('92.0%');
    await page.getByText('Close comparison').click();
    await page.getByRole('button', { name: 'Predict', exact: true }).click();
    await expect(page.getByText(/Prediction · Class/)).toBeVisible();
    await page.getByRole('button', { name: 'Build', exact: true }).click();
    await expect(page.getByRole('treeitem')).toHaveCount(3);
});
test('forest pages and selection keep the full vote', async ({ page }) => {
    await page.goto('/lesson/randomForest');
    await page.getByRole('button', { name: /#1 ·/ }).click();
    for (let i = 1; i < 25; i++) await page.getByRole('button', { name: 'Step', exact: true }).click();
    await expect(page.getByText(/25 votes/)).toBeVisible();
    await expect(page.getByText(/Tree 1 votes/)).toBeVisible();
    await expect(page.getByText('1–9 of 25')).toBeVisible();
    await page.getByText('Next', { exact: true }).click();
    await page.getByText('Next', { exact: true }).click();
    await expect(page.getByText('19–25 of 25')).toBeVisible();
    await expect(page.getByText(/25 votes/)).toBeVisible();
});
test('boost replay restores log loss and a changed rate clears history', async ({ page }) => {
    await page.goto('/lesson/xgboost');
    const step = page.getByRole('button', { name: 'Step', exact: true });
    await step.click();
    await page.getByLabel('Round 1').waitFor();
    const loss = await page.getByText(/Training log loss/).innerText();
    await page.getByLabel('Round 0').click();
    await step.click();
    await expect(page.getByText(/Training log loss/)).toHaveText(loss);
    await page.getByLabel('Learning rate').selectOption('0.5');
    await expect(page.getByLabel('Round 1')).toHaveCount(0);
});
test('moving KNN query changes links but preserves the boundary', async ({ page }) => {
    await page.goto('/lesson/knn');
    const point = page.getByRole('button', { name: /Move query/ });
    const grid = () => point.locator('canvas').evaluate((c) => c.toDataURL());
    await expect(page.getByText('Calculating regions…')).toHaveCount(0);
    await expect(point.locator('line')).toHaveCount(3);
    await expect(page.getByText('Calculating regions…')).toHaveCount(0);
    const before = await grid();
    const old = await point.locator('line').first().getAttribute('x1');
    await point.press('ArrowRight');
    await expect(point.locator('line').first()).not.toHaveAttribute('x1', old!);
    expect(await grid()).toBe(before);
    await page.getByRole('slider').press('End');
    await expect(point.locator('line')).toHaveCount(9);
    await expect(page.getByText('Calculating regions…')).toHaveCount(0);
    expect(await grid()).not.toBe(before);
});
test('KNN Help describes query movement and restores focus', async ({ page }) => {
    await page.goto('/lesson/knn');
    const point = page.getByRole('button', { name: /Move query/ });
    await point.focus();
    await page.keyboard.press('?');
    const help = page.getByRole('dialog');
    await expect(help).toContainText('Move the focused query point');
    await expect(help).not.toContainText('training');
    await page.keyboard.press('Escape');
    await expect(point).toBeFocused();
});
for (const lesson of ['decisionTree', 'randomForest', 'knn', 'xgboost']) {
    test(lesson + ' keeps the query within responsive regions', async ({ page }) => {
        await page.goto('/lesson/' + lesson);
        if (lesson === 'decisionTree') {
            await page.getByLabel(/Step once/).click();
            await page.getByRole('button', { name: 'Predict', exact: true }).click();
        }
        const plot = page.getByRole('button', { name: /Move query/ });
        await plot.waitFor();
        if (lesson === 'decisionTree' || lesson === 'randomForest') {
            const expand = page.getByRole('button', { name: 'Expand', exact: true });
            await expand.click();
            await page.keyboard.press('Escape');
            await expect(expand).toBeFocused();
        }
        const marker = plot.locator('rect[transform]').last();
        await plot.click({ position: { x: 30, y: 30 } });
        const start = await marker.getAttribute('transform');
        expect(start).toContain('translate');
        for (const width of [320, 390, 768, 1024, 1440]) {
            await page.setViewportSize({ width, height: 920 });
            await expect
                .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
                .toBeLessThanOrEqual(width);
            await expect(marker).toHaveAttribute('transform', start!);
        }
        await page.getByRole('combobox', { name: /Dataset/ }).selectOption({ index: 1 });
        if (lesson === 'decisionTree')
            await expect(page.getByRole('button', { name: 'Build', exact: true })).toHaveAttribute(
                'aria-pressed',
                'true',
            );
        else await expect(marker).not.toHaveAttribute('transform', start!);
    });
}
