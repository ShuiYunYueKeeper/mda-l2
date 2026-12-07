import schema from '../../src/config/annotation-schema.json';
import {
  ANNOTATION_LEVELS,
  ANNOTATION_STATUSES,
  HTML_FILE_EXTENSIONS,
  isAnnotationLevel,
  isAnnotationStatus,
  isHtmlPath,
  isMarkdownPath,
  isOpenablePath,
  MARKDOWN_FILE_EXTENSIONS,
} from '../../src/core/model';
import { LEVEL_COLORS, LEVEL_INK, LEVEL_SEVERITY } from '../../src/core/renderer';

/** WCAG 2.1 相对亮度；用于守住批注级别标签的可读性下限（AA 正文 4.5:1）。 */
function relativeLuminance(hex: string): number {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) throw new Error('需要 6 位十六进制色值：' + hex);
  const channels = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16) / 255);
  const lin = channels.map((c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

function contrastRatio(a: string, b: string): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

describe('外置规则配置驱动 core', () => {
  test('枚举来源于 annotation-schema.json', () => {
    expect(ANNOTATION_LEVELS).toEqual(schema.levels);
    expect(ANNOTATION_STATUSES).toEqual(schema.statuses);
  });

  test('级别配色 / 严重度来源于配置', () => {
    expect(LEVEL_COLORS).toEqual(schema.levelColors);
    expect(LEVEL_SEVERITY).toEqual(schema.levelSeverity);
  });

  test('级别标签墨水色在两个主题下都达到 WCAG AA', () => {
    expect(LEVEL_INK).toEqual(schema.levelInk);
    // 文字实际落在这两块底色上：浅色面板取 #fafafa，深色面板取 #161b22（--bg-secondary）
    const surfaces = { light: '#fafafa', dark: '#161b22' } as const;
    for (const theme of ['light', 'dark'] as const) {
      for (const level of schema.levels) {
        const ink = LEVEL_INK[theme][level as keyof typeof LEVEL_INK.light];
        expect(ink).toBeDefined();
        const ratio = contrastRatio(ink, surfaces[theme]);
        // 历史坑：#f1c40f 当文字用在白底只有 1.66:1，minor 一行几乎看不见
        expect(ratio).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  test('枚举守卫与配置一致', () => {
    for (const l of schema.levels) expect(isAnnotationLevel(l)).toBe(true);
    for (const s of schema.statuses) expect(isAnnotationStatus(s)).toBe(true);
    expect(isAnnotationLevel('nope')).toBe(false);
    expect(isAnnotationStatus('nope')).toBe(false);
  });

  test('批注正则可匹配标准批注行', () => {
    const re = new RegExp(schema.annotationPattern);
    const line =
      '[comment]: <> (@anno {"id":"x","content":"c","tags":[],"level":"info","status":"open","created_at":"2026-01-01T00:00:00Z"})';
    expect(re.test(line)).toBe(true);
    expect(re.test('普通正文')).toBe(false);
  });

  test('Markdown 文件扩展名来源于配置', () => {
    expect(MARKDOWN_FILE_EXTENSIONS).toEqual(schema.fileExtensions);
    expect(isMarkdownPath('doc.md')).toBe(true);
    expect(isMarkdownPath('rules.mdc')).toBe(true);
    expect(isMarkdownPath('readme.txt')).toBe(true);
    expect(isMarkdownPath('notes.markdown')).toBe(true);
    expect(isMarkdownPath('image.png')).toBe(false);
  });

  test('HTML 只读文档扩展名与可打开判定', () => {
    expect(HTML_FILE_EXTENSIONS).toEqual(schema.htmlExtensions);
    expect(isHtmlPath('page.html')).toBe(true);
    expect(isHtmlPath('page.HTM')).toBe(true);
    expect(isHtmlPath('doc.md')).toBe(false);
    expect(isOpenablePath('doc.md')).toBe(true);
    expect(isOpenablePath('page.html')).toBe(true);
    expect(isOpenablePath('image.png')).toBe(false);
    // HTML 不能混进 Markdown 扩展名，否则 CLI scan 会把网页当批注文档扫描
    expect(isMarkdownPath('page.html')).toBe(false);
  });
});
