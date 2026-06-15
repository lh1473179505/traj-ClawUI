import { stripAnsi } from './overview-utils'

describe('stripAnsi', () => {
   // ── 纯文本透传 ──────────────────────────────────
   it('returns plain text unchanged', () => {
      expect(stripAnsi('hello world')).toBe('hello world')
   })

   it('returns empty string unchanged', () => {
      expect(stripAnsi('')).toBe('')
   })

   it('preserves unicode characters', () => {
      expect(stripAnsi('你好世界 café ñ')).toBe('你好世界 café ñ')
   })

   // ── SGR 颜色 / 样式 ─────────────────────────────
   it('removes SGR color codes', () => {
      expect(stripAnsi('\x1b[31merror\x1b[0m')).toBe('error')
   })

   it('removes bold / underline SGR', () => {
      expect(stripAnsi('\x1b[1m\x1b[4mtext\x1b[0m')).toBe('text')
   })

   it('removes 256-color SGR', () => {
      expect(stripAnsi('\x1b[38;5;196mred\x1b[0m')).toBe('red')
   })

   // ── 字符集指定序列（bug 根源）────────────────────
   it('removes ESC ( B  (designate G0 charset ASCII)', () => {
      expect(stripAnsi('\x1b(Bhello')).toBe('hello')
   })

   it('removes ESC ) 0  (designate G1 charset line-drawing)', () => {
      expect(stripAnsi('\x1b)0world')).toBe('world')
   })

   it('removes charset sequences mixed with color', () => {
      expect(stripAnsi('\x1b[31m\x1b(Bred\x1b)0text\x1b[0m')).toBe('redtext')
   })

   // ── 单字符 ESC 控制码 ────────────────────────────
   it('removes ESC E  (NEL – Next Line)', () => {
      expect(stripAnsi('line1\x1bEline2')).toBe('line1line2')
   })

   it('removes ESC D  (IND – Index)', () => {
      expect(stripAnsi('a\x1bDb')).toBe('ab')
   })

   it('removes ESC M  (RI – Reverse Index)', () => {
      expect(stripAnsi('a\x1bMb')).toBe('ab')
   })

   // ── CSI 光标 / 擦除序列 ──────────────────────────
   it('removes cursor movement CSI', () => {
      expect(stripAnsi('\x1b[2J\x1b[Hcleared')).toBe('cleared')
   })

   it('removes private-mode CSI (? prefix)', () => {
      expect(stripAnsi('\x1b[?25hvisible')).toBe('visible')
   })

   // ── OSC 超链接 ───────────────────────────────────
   it('removes OSC 8 hyperlink', () => {
      const input = '\x1b]8;;https://example.com\x1b\\click here\x1b]8;;\x1b\\'
      expect(stripAnsi(input)).toBe('click here')
   })

   // ── 真实 tail 日志片段 ───────────────────────────
   it('cleans realistic tail output with mixed sequences', () => {
      const raw =
         '\x1b[31mERROR\x1b[0m \x1b(Bsomething failed\x1b)0\r\n' +
         '\x1bE\x1b[?25hdone'
      expect(stripAnsi(raw)).toBe('ERROR something failed\r\ndone')
   })
})
