import { stripAnsi } from './overview-utils'

describe('stripAnsi', () => {
   it('returns plain text unchanged', () => {
      expect(stripAnsi('hello world')).toBe('hello world')
   })

   it('returns empty string unchanged', () => {
      expect(stripAnsi('')).toBe('')
   })

   it('strips SGR color sequences', () => {
      expect(stripAnsi('\x1b[31mred\x1b[0m')).toBe('red')
   })

   it('strips multi-param SGR sequences', () => {
      expect(stripAnsi('\x1b[1;31;42mbold red on green\x1b[0m')).toBe('bold red on green')
   })

   it('strips G0 charset designation \\x1b(B', () => {
      expect(stripAnsi('\x1b(Bhello')).toBe('hello')
   })

   it('strips G1 charset designation \\x1b)0', () => {
      expect(stripAnsi('\x1b)0hello')).toBe('hello')
   })

   it('strips NEL \\x1bE', () => {
      expect(stripAnsi('\x1bEhello')).toBe('hello')
   })

   it('strips other Fe sequences like \\x1bD \\x1bM', () => {
      expect(stripAnsi('\x1bDline\x1bM')).toBe('line')
   })

   it('strips DEC private sequences like \\x1b7 \\x1b8', () => {
      expect(stripAnsi('\x1b7saved\x1b8')).toBe('saved')
   })

   it('strips DEC alignment test \\x1b#8', () => {
      expect(stripAnsi('\x1b#8align')).toBe('align')
   })

   it('strips CSI cursor/erase sequences', () => {
      expect(stripAnsi('\x1b[2Jcleared\x1b[H')).toBe('cleared')
   })

   it('strips CSI with ? private params', () => {
      expect(stripAnsi('\x1b[?25hvisible\x1b[?25l')).toBe('visible')
   })

   it('strips OSC 8 hyperlinks', () => {
      expect(stripAnsi('\x1b]8;;https://example.com\x1b\\link\x1b]8;;\x1b\\')).toBe('link')
   })

   it('strips OSC sequences terminated by BEL', () => {
      expect(stripAnsi('\x1b]0;title\x07text')).toBe('text')
   })

   it('strips mixed escape sequences from tail output', () => {
      const dirty = '\x1b(B\x1b[m\x1b)0\x1b[31mERROR\x1b[0m\x1bE some message'
      expect(stripAnsi(dirty)).toBe('ERROR some message')
   })

   it('handles multiple interleaved sequences', () => {
      const dirty = '\x1b[1mBOLD \x1b(B\x1b[32mGREEN\x1b[0m plain\x1bE'
      expect(stripAnsi(dirty)).toBe('BOLD GREEN plain')
   })

   it('preserves non-ESC special characters', () => {
      expect(stripAnsi('tab\there\nnewline')).toBe('tab\there\nnewline')
   })
})
