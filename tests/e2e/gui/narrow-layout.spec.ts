import { test, expect, _electron as electron } from '@playwright/test';
import path from 'path';
import fs from 'fs';
import os from 'os';

const ROOT = path.join(__dirname, '../../..');
const ELECTRON_MAIN = path.join(ROOT, 'dist/gui/main.js');
const SAMPLE = path.join(ROOT, 'samples/review-demo.md');

/**
 * 窄窗下三栏全开时正文只剩约 118px 宽（900px 窗口），无法阅读。
 * 这里锁定「只降级只读辅助栏（大纲、文件树）、且不写用户偏好」的行为。
 */
test.describe('窄窗自适应降级', () => {
  let userDataDir: string;

  test.beforeEach(() => {
    userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mda-e2e-'));
  });

  test.afterEach(() => {
    fs.rmSync(userDataDir, { recursive: true, force: true });
  });

  /** 读取各栏可见性与正文可用宽；localStorage 里的偏好值用于确认是否被污染。 */
  async function readLayout(win: import('@playwright/test').Page) {
    return win.evaluate(() => {
      const visible = (sel: string) => {
        const el = document.querySelector(sel) as HTMLElement | null;
        if (!el) return false;
        const rect = el.getBoundingClientRect();
        return rect.width > 0 && getComputedStyle(el).display !== 'none';
      };
      const scroll = document.querySelector('#preview-scroll') as HTMLElement | null;
      return {
        outline: visible('#outline-host'),
        files: visible('#left-rail .mda-file-sidebar'),
        panel: visible('#panel-pane'),
        previewWidth: scroll ? Math.round(scroll.getBoundingClientRect().width) : 0,
        outlinePref: localStorage.getItem('mda-outline-collapsed'),
        filesPref: localStorage.getItem('mda-file-sidebar-collapsed'),
      };
    });
  }

  async function launch() {
    // 需要工作区才会挂载文件树；rememberLayout=true 让偏好读写都真正生效，
    // 才能验证「自动收起不写偏好」这条。
    const wsDir = path.join(userDataDir, 'workspace');
    fs.mkdirSync(wsDir, { recursive: true });
    const docPath = path.join(wsDir, 'review-demo.md');
    fs.writeFileSync(docPath, fs.readFileSync(SAMPLE, 'utf8'), 'utf8');
    fs.writeFileSync(
      path.join(userDataDir, 'workspace-prefs.json'),
      JSON.stringify({ root: wsDir, rememberSession: true, rememberLayout: true }, null, 2),
      'utf8',
    );

    const app = await electron.launch({
      args: [ELECTRON_MAIN, `--user-data-dir=${userDataDir}`, docPath],
      env: { ...process.env, MDA_LANG: 'zh' },
    });
    const win = await app.firstWindow();
    await expect(win.locator('.mda-cm-edit-toolbar')).toBeVisible({ timeout: 45_000 });
    await win.setViewportSize({ width: 1440, height: 800 });
    await win.waitForTimeout(1500);
    return { app, win };
  }

  test('窄窗收起辅助栏，变宽后自动恢复，且不改用户习惯', async () => {
    const { app, win } = await launch();
    try {
      await win.locator('#tb-panel').click(); // 批注栏也打开，构成最挤的形态
      await win.waitForTimeout(500);

      const wide = await readLayout(win);
      expect(wide.outline).toBe(true);
      expect(wide.files).toBe(true);

      await win.setViewportSize({ width: 900, height: 800 });
      await win.waitForTimeout(900);
      const narrow = await readLayout(win);

      // 只读辅助栏收起，核心工作区（预览 + 批注）保留
      expect(narrow.outline).toBe(false);
      expect(narrow.files).toBe(false);
      expect(narrow.panel).toBe(true);
      // 修复前这里只有约 145px（约 7 个汉字）
      expect(narrow.previewWidth).toBeGreaterThan(400);

      // 自动收起属于本次会话的临时态，不得覆盖「平时展开」的习惯
      expect(narrow.outlinePref).not.toBe('1');
      expect(narrow.filesPref).not.toBe('1');

      // 拉回宽窗后自动恢复
      await win.setViewportSize({ width: 1440, height: 800 });
      await win.waitForTimeout(900);
      const restored = await readLayout(win);
      expect(restored.outline).toBe(true);
      expect(restored.files).toBe(true);
    } finally {
      await app.close();
    }
  });

  test('用户手动展开后不再被窄窗自动收起', async () => {
    const { app, win } = await launch();
    try {
      await win.setViewportSize({ width: 900, height: 800 });
      await win.waitForTimeout(900);
      expect((await readLayout(win)).outline).toBe(false);

      // 从左侧展开竖条手动打开大纲：这是明确表态，应该压过自动降级
      await win.locator('#outline-float-toggle').click();
      await win.waitForTimeout(700);
      expect((await readLayout(win)).outline).toBe(true);

      // 再触发一次布局变化（仍是窄窗），不应又被收起来
      await win.locator('#tb-panel').click();
      await win.waitForTimeout(700);
      expect((await readLayout(win)).outline).toBe(true);
    } finally {
      await app.close();
    }
  });
});
