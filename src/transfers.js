// Identifiable transfers from the placement plan on printed page 19.
// Only the sleeve/plate carrying the ink gets the code, never its neighbours.
// The upper and lower halves of P follow their respective D12/D13 shells.
const marks = {
  B5: ['ABC', 'PRINCIPALITY OF ZEON · 黄色徽记与观察口双弧'],
  A10: ['J', 'MS-07B · 盾背字样'],
  A17: ['FIQ', 'GOUF MS-07B · RAMBA RAL · PRINCIPALITY OF ZEON'],
  A2: ['L', 'MS-07B · PRINCIPALITY OF ZEON'],
  A1: ['M', '白色徽记'],
  C13: ['DGH', '双折线肩章与前后分段圆弧'],
  D12: ['P', '10 · 前臂背面的半幅数字'],
  D13: ['P', '10 · 前臂背面的半幅数字'],
  D15: ['O', '脚背黄色倒三角'],
  E27: ['R', 'ZEONIC · 卸下背包可见'],
}
export function transferInfo(code) {
  const item = marks[code]
  if (!item) return null
  const [letters, subject] = item
  const ids = [...letters]
  return {
    ids,
    subject,
    display: ids.join(' · '),
    search: ids.flatMap((id) => ['转印', '贴纸', '贴花'].map((s) => s + id)).join(' ') + ' ' + subject,
  }
}
