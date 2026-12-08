import { test, expect, _electron as electron } from '@playwright/test';
import path from 'path';
import fs from 'fs';
import os from 'os';

const ROOT = path.join(__dirname, '../../..');
const ELECTRON_MAIN = path.join(ROOT, 'dist/gui/main.js');

/**
 * 欢迎页的重开文档路径是「最近打开」，三个入口是偶发动作。
 * 这里锁住这个顺序，避免以后有人把它改回「大按钮在上、最近文件在下」。
 */
test.describe('欢迎页', () => {
  test('最近打开排在入口之前，且只显示父目录', async () => {
    const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mda-e2e-'));
    const wsDir = path.join(userDataDir, 'workspace');
    fs.mkdirSync(path.join(wsDir, 'sub', 'deeper'), { recursive: true });
    const docPath = path.join(wsDir, 'sub', 'deeper', 'review-demo.md');
    fs.writeFileSync(docPath, '# 标题\n\n正文。\n', 'utf8');
    fs.writeFileSync(
      path.join(userDataDir, 'workspace-prefs.json'),
      JSON.stringify({ root: wsDir, rememberSession: true, rememberLayout: false }, null, 2),
      'utf8',
    );

    const app = await electron.launch({
      args: [ELECTRON_MAIN, `--user-data-dir=${userDataDir}`, docPath],
      env: { ...process.env, MDA_LANG: 'zh' },
    });

    try {
      const win = await app.firstWindow();
      await expect(win.locator('.mda-cm-edit-toolbar')).toBeVisible({ timeout: 45_000 });

      // 回到欢迎页
      await app.evaluate(({ BrowserWindow }) => {
        const w = BrowserWindow.getAllWindows()[0];
        if (w) w.webContents.send('session-welcome');
      });
      await expect(win.locator('#welcome-pane')).toBeVisible({ timeout: 8_000 });

      // DOM 顺序：最近文件容器必须排在操作按钮之前
      const order = await win.evaluate(() => {
        const inner = document.querySelector('.mda-welcome-inner') as HTMLElement;
        return Array.from(inner.children).map((c) => c.className);
      });
      const recentIdx = order.indexOf('mda-welcome-recent');
      const actionsIdx = order.indexOf('mda-welcome-actions');
      expect(recentIdx).toBeGreaterThanOrEqual(0);
      expect(actionsIdx).toBeGreaterThan(recentIdx);

      // 最近文件副标题只留父目录名，不铺整条绝对路径
      const sub = await win.locator('.mda-welcome-recent-list li .mda-welcome-recent-path').first();
      await expect(sub).toHaveText('deeper/');

      // 入口是一行次级按钮，不再纵向堆成三块大按钮
      const dir = await win.evaluate(() => {
        const el = document.querySelector('.mda-welcome-actions') as HTMLElement;
        return getComputedStyle(el).flexDirection;
      });
      expect(dir).toBe('row');
    } finally {
      await app.close();
      fs.rmSync(userDataDir, { recursive: true, force: true });
    }
  });
});
