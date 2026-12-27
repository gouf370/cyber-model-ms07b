import {
  Bone,
  Download,
  CircleHelp,
  Cuboid,
  Hand,
  Menu,
  Minus,
  Paintbrush,
  Plus,
  Scan,
  Settings2,
  Workflow,
  Boxes,
  ListOrdered,
  BookOpen,
  Search,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Maximize,
  Minimize,
  Box,
  Shield,
  Layers,
  RotateCcw,
  Eye,
  EyeOff,
  X,
  Undo2,
  Focus,
  ListRestart,
  PackageOpen,
  Check,
  Link,
  FileText,
  Sun,
  ChevronsDownUp,
  ChevronsUpDown,
  FolderOpen,
} from 'lucide'
import { build, steps, defaults, fits } from './kit.js'
import { stage, clamp } from './stage.js'
import { angles } from './camera.js'
import { guide, views, options, hornStages, pdf, stepHeadings, plainText } from './guide.js'
import { PI } from './form.js'
import { exportModel } from './glb.js'
const icons = {
  Bone,
  Download,
  CircleHelp,
  Cuboid,
  Hand,
  Menu,
  Minus,
  Paintbrush,
  Plus,
  Scan,
  Settings2,
  Workflow,
  Boxes,
  ListOrdered,
  BookOpen,
  Search,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Maximize,
  Minimize,
  Box,
  Shield,
  Layers,
  RotateCcw,
  Eye,
  EyeOff,
  X,
  Undo2,
  Focus,
  ListRestart,
  PackageOpen,
  Check,
  Link,
  FileText,
  Sun,
  ChevronsDownUp,
  ChevronsUpDown,
  FolderOpen,
}
function icon(name) {
  const els = icons[name]
  if (!els) throw Error('Missing icon ' + name)
  return (
    '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">' +
    els
      .map(
        ([tag, attrs]) =>
          '<' +
          tag +
          ' ' +
          Object.keys(attrs)
            .filter((k) => k !== 'key')
            .map((k) => k + '="' + attrs[k] + '"')
            .join(' ') +
          '/>',
      )
      .join('') +
    '</svg>'
  )
}
const $ = (id) => document.getElementById(id),
  all = (sel) => [...document.querySelectorAll(sel)],
  q = (sel) => document.querySelector(sel)
all('[data-i]').forEach((a) => (a.outerHTML = icon(a.dataset.i)))
const s = defaults(),
  kit = build(),
  thumbs = __THUMBS__,
  url = new URLSearchParams(location.search)
const query = $('query'),
  small = () => matchMedia('(max-width: 840px)').matches,
  expanded = new Set()
let tab = 'catalog',
  previousInk = 'guide',
  phase = 0,
  popup = '',
  measure = true,
  timer,
  viewer
const yes = (x, c = 'on') => (x ? c : ''),
  pad = (n) => String(n).padStart(2, '0')
const btn = (key, label, ico, more = '', cls = 'iconBtn') =>
  '<button class="' +
  cls +
  '" data-do="' +
  key +
  '" title="' +
  label +
  '" aria-label="' +
  label +
  '" ' +
  more +
  '>' +
  icon(ico) +
  '</button>'
const anchor = (label, href, ic = 'BookOpen') =>
  '<a href="' + href + '" target="_blank" rel="noopener">' + icon(ic) + label + '</a>'
const toggle = (set, v) => (set.has(v) ? set.delete(v) : set.add(v))
function tip(str) {
  $('toast').textContent = str
  $('toast').hidden = false
  clearTimeout(timer)
  timer = setTimeout(() => ($('toast').hidden = true), 2200)
}
function setAngle(a) {
  s.marking = false
  s.angle = angles[a] ? a : 'iso'
  ;[s.yaw, s.pitch] = a === 'iso' && kit.groups[s.view] ? kit.groups[s.view].angle : angles[s.angle]
  s.dx = s.dy = 0
  s.zoom = 1
}
function restore(keep = false) {
  const variant = s.variant
  Object.assign(s, defaults())
  previousInk = 'guide'
  if (keep) s.variant = variant
  query.value = ''
  expanded.clear()
  popup = ''
  measure = true
}
function closePanel() {
  document.body.classList.remove('drawer')
}
function focus(k, changePanel = true) {
  tab = 'catalog'
  s.step = 0
  s.progress = false
  s.part = ''
  s.only = false
  s.view = k
  popup = ''
  s.localStep = false
  s.stowed = false
  s.construction = -1
  if (k !== 'all') {
    if (kit.groups[k].gear) s.equipment = true
    s.hidden.delete(k)
    if (k === 'rod') s.variant = 'b'

    if (s.mode === 'frame' && !kit.groups[k].parts.some((p) => p.inside)) s.mode = 'solid'
    expanded.clear()
    expanded.add(k)
  }
  setAngle('iso')
  if (changePanel) closePanel()
}
function choose(p, clicked = false) {
  if (!p) {
    if (s.only) setAngle('iso')
    s.part = ''
    s.only = false
    sync()
    return
  }
  const same = s.part === p.key
  if (!clicked) {
    if (p.variant) s.variant = p.variant
    if (p.seg) s.rodLength = Math.max(s.rodLength, p.seg)
    if (p.group === 'rod') s.variant = 'b'
    if (s.view !== p.group && s.view !== 'all') focus(p.group, false)
    s.hidden.delete(p.key)
    s.hidden.delete(p.group)
    if (!p.inside && s.mode === 'frame') s.mode = 'solid'
    if (kit.groups[p.group].gear) s.equipment = true
    if (kit.groups[p.group].extra) s.kitExtras = true
    if (p.code === 'A12' && s.view === 'all') s.sword = true
    if (p.group === 'saber' && !s.sword && s.view === 'all') s.hidden.delete('shield')
  }
  if (!same || !s.only) s.only = false
  s.part = p.key
  popup = ''
  expanded.add(p.group)
  closePanel()
  sync()
  if (!query.value && tab === 'catalog') scrollToActive('.piece.active')
}
function scrollToActive(selector) {
  let el = q(selector),
    row = $('rows')
  if (!el) return
  let b = el.getBoundingClientRect(),
    c = row.getBoundingClientRect()
  if (b.top < c.top || b.bottom > c.bottom) row.scrollTop += b.top - c.top - c.height * 0.29
}
function markView(on) {
  if (s.view !== 'shield') focus('shield')
  viewShieldBack(false)
  if (on) {
    s.marking = true
    s.yaw = 0
    s.pitch = 0
    s.mode = 'solid'
    s.explosion = 0
    s.spread.delete('shield')
    s.hidden.delete('shield')
    s.hidden.delete('shield-b5')
    s.out.delete('shield-b5')
    if (s.decals === 'plain') s.decals = previousInk
  }
  popup = ''
  closePanel()
}
function viewShieldBack(on) {
  s.stowed = on
  s.part = ''
  s.only = false
  if (on) {
    s.sword = false
    s.equipment = true
    s.hidden.delete('saber')
    for (let p of kit.groups.saber.parts) s.hidden.delete(p.key)
    s.mode = 'solid'
  }
  setAngle('iso')
  if (on) {
    s.yaw += PI
    s.pitch = 0.086
  }
}
const hasDetail = (n) => ![7, 11].includes(n)
function goStep(n, partView = hasDetail(n)) {
  if (n < 1 || n > 14) return
  restore(true)
  tab = 'steps'
  s.step = n
  s.progress = true
  if (n === 14) s.variant = 'b'
  if (n === 13) s.sword = true
  s.localStep = partView
  if (partView && ![1, 3, 8].includes(n)) s.view = steps[n][2]
  setAngle('iso')
  if (partView) {
    if (n === 3 || n === 8) s.explosion = 18
    if (n === 1) s.explosion = 12
    if (n === 2) s.explosion = 26
    if (n === 9 || n === 10) s.pitch = 0.09
  }
  closePanel()
}
function buildHorn(n) {
  s.construction = n
  s.decals = n < 3 ? 'plain' : 'guide'
  s.part = ''
  s.only = false
  s.explosion = 0
  s.out.clear()
  s.hidden.clear()
  s.spread.clear()
  s.mode = 'solid'
  setAngle('iso')
  s.yaw = 0.426
  s.pitch = 0.143
}
function goPhase(i) {
  if (!guide[i]) return
  restore()
  tab = 'workflow'
  phase = i
  const d = guide[i]
  s.mode = d.mode || 'solid'
  s.equipment = d.equipment !== false
  s.explosion = d.explosion || 0
  s.view = d.view || 'all'
  s.actions.body = d.hatch || 0
  setAngle(d.angle || 'iso')
  if (d.op === 'horn') buildHorn(0)
  closePanel()
}
function byTab(t) {
  if (t === 'steps' && tab !== t) goStep(1)
  else if (t === 'workflow' && tab !== t) goPhase(0)
  else if (t === 'catalog' && tab !== t) {
    restore(true)
    tab = t
  }
  if (small()) document.body.classList.add('drawer')
}
function variant(v) {
  if (v === s.variant) return
  s.variant = v
  if (s.variant === 'a' && (s.view === 'rod' || s.step === 14)) {
    s.view = 'all'
    s.step = 0
    s.progress = false
    tab = 'catalog'
  }
  if (s.part && !fits(kit.byKey[s.part], s)) {
    s.only = false
    s.part = ''
  }
}
function flowAction(a) {
  popup = ''
  if (a === 'horn') buildHorn((s.construction + 1) % 4)
  if (a === 'variant') variant(s.variant === 'a' ? 'b' : 'a')
  if (a === 'measure') {
    measure = !measure
    setAngle('front')
  }
  if (a === 'frame') s.mode = s.mode === 'frame' ? 'solid' : 'frame'
  if (a === 'separate') s.explosion = s.explosion ? 0 : 53
  if (a === 'hatch') s.actions.body = s.actions.body === 100 ? 0 : 100
  if (a === 'decals') {
    if (s.marking) s.part = ''
    if (s.stowed) viewShieldBack(false)
    if (s.decals === 'plain') s.decals = previousInk
    else {
      previousInk = s.decals
      s.decals = 'plain'
    }
  }
  if (a === 'stow') viewShieldBack(!s.stowed)
  if (a === 'angles') setAngle({ front: 'side', side: 'rear', rear: 'front' }[s.angle] || 'front')
  closePanel()
}
function normalized(str) {
  return str
    .toUpperCase()
    .normalize('NFKC')
    .replace(/[\s_\-·号]/g, '')
}
function match(p, key) {
  const code = key.match(/^([A-J]|PC)0*(\d+)$/)
  if (code) return p.code === code[1] + Number(code[2])
  if (/^(?:[A-J]|PC)$/.test(key)) return p.code.replace(/\d/g, '') === key
  return normalized(
    [
      p.name,
      p.code,
      p.side,
      kit.groups[p.group].name,
      p.side + p.name,
      p.key,
      p.transfer?.search || '',
      { rod: '电热鞭热能鞭热能棒', saber: '电热刀热能刀军刀', pack: '喷气背包', 'arm-l': '五指机枪指炮' }[
        p.group
      ] || '',
    ].join(' '),
  ).includes(key)
}
function displayList() {
  let search = normalized(query.value),
    count = 0
  let list = kit.modules
    .map((g) => {
      const parts = g.parts.filter((p) => !search || match(p, search))
      count += parts.length
      if (!parts.length) return ''
      let opened = !!search || expanded.has(g.key),
        hidden = s.hidden.has(g.key)
      let row =
        '<div class="group ' +
        yes(s.view === g.key, 'active') +
        ' ' +
        yes(hidden, 'off') +
        '" data-group="' +
        g.key +
        '">'
      row += btn(
        'expand',
        opened ? '收起' : '展开',
        opened ? 'ChevronDown' : 'ChevronRight',
        'aria-expanded="' + opened + '"',
        'iconBtn toggle',
      )
      row +=
        '<button data-do="focus" class="mainName" title="查看' +
        g.name +
        '"><img width="48" height="46" alt="" src="' +
        thumbs[g.key] +
        '"><span>' +
        g.name +
        '</span><small class="count">' +
        parts.length +
        '</small></button>'
      row +=
        btn('visible', hidden ? '显示分组' : '隐藏分组', hidden ? 'EyeOff' : 'Eye', '', 'iconBtn vis') +
        '</div>'
      if (opened)
        row +=
          '<div class="sublist">' +
          parts
            .map((p) => {
              let hidden = s.hidden.has(p.key) || s.hidden.has(g.key)
              let off = s.out.has(p.key),
                other = !fits(p, s) && p.variant ? p.variant.toUpperCase() : ''
              return (
                '<div class="piece ' +
                yes(s.part === p.key, 'active') +
                ' ' +
                yes(hidden, 'off') +
                '" data-key="' +
                p.key +
                '"><button class="pickName" data-do="pick" title="' +
                p.side +
                p.name +
                '"><b class="type">' +
                p.code +
                '</b><span>' +
                p.name +
                '</span>' +
                (other ? '<small class="opt">' + other + ' 型</small>' : '') +
                '</button>' +
                btn(
                  'remove',
                  off ? '装回' : '拆下',
                  off ? 'Undo2' : 'PackageOpen',
                  '',
                  'iconBtn ' + yes(off),
                ) +
                btn('visible', hidden ? '显示部件' : '隐藏部件', hidden ? 'EyeOff' : 'Eye') +
                '</div>'
              )
            })
            .join('') +
          '</div>'
      return row
    })
    .join('')
  let blank =
    '<div class="blank">' +
    icon('Search') +
    '<b>未找到匹配的部件</b><p>可试试 C7、D20 或「肩甲」。</p><button data-do="clear">清空搜索</button></div>'
  return (
    (search
      ? '<div class="found">匹配 ' + count + ' 个实例 <button data-do="clear">清空</button></div>'
      : '<div class="entire ' +
        yes(s.view === 'all' && !s.part, 'active') +
        '"><button data-do="all" class="mainName">' +
        icon('Boxes') +
        '整机总览<span class="count">' +
        kit.list.length +
        '</span></button></div>') + (list || blank)
  )
}
function displaySteps() {
  return steps
    .map((it, i) => {
      if (!it) return ''
      let a = i === s.step,
        pg = s.variant === 'a' && (i === 9 || i === 10) ? 18 : it[3]
      let h = stepHeadings[i] ? '<h4>' + stepHeadings[i] + '</h4>' : ''
      h +=
        '<button class="walk ' +
        yes(a, 'active') +
        '" data-step="' +
        i +
        '"><b>' +
        pad(i) +
        '</b><span>' +
        it[0] +
        '</span><small>P.' +
        pg +
        '</small></button>'
      if (a)
        h +=
          '<div class="explain"><p>' +
          it[1] +
          '</p>' +
          (hasDetail(i)
            ? '<button data-do="stepView">' +
              icon(s.localStep ? 'Boxes' : 'Focus') +
              (s.localStep ? '查看累计拼装' : '查看本步特写') +
              '</button>'
            : '') +
          anchor('对照第 ' + pg + ' 页', pdf(1 + Math.floor(pg / 2))) +
          '<button data-do="related">' +
          icon('FolderOpen') +
          '打开部件目录</button></div>'
      return h
    })
    .join('')
}
function displayGuide() {
  return (
    guide
      .map((d, i) => {
        let a = phase === i
        return (
          '<button class="walk ' +
          yes(a, 'active') +
          '" data-phase="' +
          i +
          '"><b>' +
          pad(i + 1) +
          '</b><span>' +
          d.title +
          '</span>' +
          icon(a ? 'ChevronDown' : 'ChevronRight') +
          '</button>' +
          (a
            ? '<div class="explain"><p>' +
              d.body +
              '</p>' +
              (d.op === 'horn'
                ? '<div class="studyNote"><b>0' +
                  (s.construction + 1) +
                  ' · ' +
                  hornStages[s.construction][0] +
                  '</b><p>' +
                  hornStages[s.construction][1] +
                  '</p></div>'
                : '') +
              anchor(d.source, d.url || pdf(d.page)) +
              '<button data-demo="' +
              d.op +
              '">' +
              icon('Layers') +
              d.action +
              '</button>' +
              (d.op === 'angles'
                ? '<button data-do="export">' + icon('Download') + '导出当前模型 · GLB</button>'
                : '') +
              (d.op === 'decals'
                ? '<button data-do="markView">' +
                  icon('Focus') +
                  (s.marking ? '返回盾面' : '贴花特写') +
                  '</button><button data-demo="stow">' +
                  icon('Shield') +
                  (s.stowed ? '返回盾面' : '查看盾背收纳') +
                  '</button>'
                : '') +
              '</div>'
            : '')
        )
      })
      .join('') +
    '<div class="fine">模型按说明书与同版实拍重建。零件厚度、角度、微小字样和连接方式为近似表达。</div>'
  )
}
function sidebar() {
  let cat = tab === 'catalog',
    step = tab === 'steps'
  $('search').hidden = !cat
  $('sidebarHead').innerHTML =
    '<h2>' +
    (cat ? '部件目录' : step ? '拼装步骤' : '建模流程') +
    '</h2><span class="counter">' +
    (cat ? '14 组' : step ? pad(s.step) + ' / 14' : pad(phase + 1) + ' / ' + pad(guide.length)) +
    '</span>' +
    (small()
      ? btn('panel', '关闭目录', 'X')
      : cat
        ? btn(
            'collapse',
            expanded.size ? '全部收起' : '全部展开',
            expanded.size ? 'ChevronsDownUp' : 'ChevronsUpDown',
          )
        : btn('reset', '返回拆解台', 'X'))
  let box = $('rows'),
    y = box.scrollTop
  box.innerHTML = cat ? displayList() : step ? displaySteps() : displayGuide()
  box.scrollTop = y
  if (!cat) {
    scrollToActive('.walk.active')
    let active = q('.walk.active'),
      note = q('.explain')
    if (active && note && note.getBoundingClientRect().bottom > box.getBoundingClientRect().bottom)
      box.scrollTop += active.getBoundingClientRect().top - box.getBoundingClientRect().top - 8
  }
  const n = step ? s.step - 1 : phase,
    end = step ? 13 : guide.length - 1
  $('sideFoot').innerHTML = cat
    ? '<button data-do="show">' +
      icon('Eye') +
      '全部显示</button><span class="bar"></span><button data-do="mount">' +
      icon('ListRestart') +
      '全部装回</button>'
    : '<button data-do="prev" ' +
      (n === 0 ? 'disabled' : '') +
      '>' +
      icon('ChevronLeft') +
      '上一步</button><button data-do="' +
      (n === end ? 'reset' : 'next') +
      '">' +
      (n === end ? '完成' : '下一步') +
      icon(n === end ? 'Check' : 'ChevronRight') +
      '</button>'
}

function range(key, label, min, max, val, unit) {
  return (
    '<label class="slider"><span>' +
    label +
    '</span><output id="o-' +
    key +
    '">' +
    val +
    unit +
    '</output><input type="range" data-control="' +
    key +
    '" min="' +
    min +
    '" max="' +
    max +
    '" value="' +
    val +
    '" style="--v:' +
    ((val - min) * 100) / (max - min) +
    '%"></label>'
  )
}
function segment(key, map, v) {
  return (
    '<div class="options">' +
    Object.entries(map)
      .map(
        ([id, title]) =>
          '<button class="' +
          yes(id === v) +
          '" data-option="' +
          key +
          '" data-id="' +
          id +
          '">' +
          title +
          '</button>',
      )
      .join('') +
    '</div>'
  )
}
function toggleButton(id, label, val) {
  return (
    '<button data-do="' +
    id +
    '" class="switcher ' +
    yes(val) +
    '" aria-pressed="' +
    !!val +
    '">' +
    label +
    '<span class="switch"></span></button>'
  )
}
function palette() {
  all('#tools button').forEach((b) => {
    const op = b.dataset.do
    b.classList.toggle('on', op === popup || (op === 'pan' && s.pan))
    if (op === 'pan') b.setAttribute('aria-pressed', s.pan)
    if (op === 'finish' || op === 'motion') b.setAttribute('aria-expanded', op === popup)
  })
  $('camera').setAttribute('aria-expanded', popup === 'views')
  const root = $('popup')
  root.hidden = !popup
  if (!popup) {
    root.innerHTML = ''
    return
  }
  root.className = popup
  let title = { motion: '机构与装备', finish: '材质与贴花', views: '标准视角' }[popup]
  let u = '<div class="panelTitle"><h2>' + title + '</h2>' + btn('hidepop', '关闭', 'X') + '</div>'
  if (popup === 'views') {
    u += Object.entries(views)
      .filter(([a]) => a !== 'custom')
      .map(
        ([k, v]) =>
          '<button data-angle="' +
          k +
          '" class="viewBtn ' +
          yes(s.angle === k) +
          '">' +
          v +
          (s.angle === k ? icon('Check') : '') +
          '</button>',
      )
      .join('')
  } else if (popup === 'motion') {
    u += '<h4>手臂配置</h4>' + segment('variant', { b: 'MS-07B', a: 'MS-07A' }, s.variant)
    u +=
      '<p class="note">' +
      (s.variant === 'b' ? '左手五指机枪，右腕可接热能鞭。' : '初期量产型使用两只普通手，右腕改装封盖。') +
      '</p>'
    u += toggleButton('sword', '右手持剑', s.sword)
    if (s.variant === 'b') u += range('rodLength', '鞭节 I1', 1, 44, s.rodLength, ' 节')
    u += '<div class="separator"></div>'
    for (const [key, [label, min, max, unit]] of Object.entries(options))
      u += range(key, label, min, max, s.actions[key], unit)
    u += '<p class="note">角度为展示估算。转头会带动独眼，持盾与持剑状态跟随前臂。</p>'
    u += toggleButton('extra', '支架接头与人形', s.kitExtras)
    u += '<button class="textbtn" data-do="neutral">' + icon('RotateCcw') + '恢复站姿</button>'
  } else {
    u += '<h4>表面处理</h4>' + segment('finish', { plastic: '塑料原色', metal: '金属光泽' }, s.finish)
    u += '<h4>标记层</h4>' + segment('decals', { plain: '无贴纸', guide: '说明书', photo: '实拍' }, s.decals)
    u +=
      '<p class="note">' +
      (s.decals === 'plain'
        ? plainText
        : s.decals === 'guide'
          ? '按印刷第 19 页放置。盾牌用转印纸 A、B、C，胸前用 Q。难辨的小字以线组示意。'
          : '参考同版贴标实拍，补上盾面小标底膜、肩侧细线及手臂和背包圆标。') +
      '</p>'
    u +=
      '<button class="textbtn" data-do="markView">' +
      icon('Focus') +
      (s.marking ? '返回盾面' : '盾牌贴花特写') +
      '</button>'
    u += range('light', '主灯方位', -180, 180, s.light, '°')
    u += '<button class="textbtn" data-do="relight">' + icon('Sun') + '恢复默认材质</button>'
  }
  root.innerHTML = u
}
function heading() {
  let a = $('heading'),
    g = kit.groups[s.view],
    p = kit.byKey[s.part],
    stage = tab === 'steps'
  let h = ''
  a.classList.toggle('macro', s.marking)
  if (s.marking) {
    h =
      '<div class="crumb"><button data-do="markView">' +
      icon('ChevronLeft') +
      '返回盾面</button></div>' +
      '<h2>贴花特写</h2><div class="subtitle">B5 盾面 · 转印纸 A</div>' +
      '<div class="quickGroup"><button data-demo="decals">' +
      icon(s.decals === 'plain' ? 'Eye' : 'EyeOff') +
      (s.decals === 'plain' ? '显示贴花' : '隐藏贴花') +
      '</button></div>'
  } else if (tab !== 'catalog') {
    h =
      '<div class="crumb"><button data-do="panel">' +
      icon('ListOrdered') +
      (stage ? '步骤 ' + pad(s.step) + ' / 14' : '建模 ' + pad(phase + 1) + ' / ' + pad(guide.length)) +
      '</button></div><h2>' +
      (stage ? steps[s.step][0] : guide[phase].title) +
      '</h2><div class="nextSmall">' +
      btn('prev', '上一步', 'ChevronLeft', (stage ? s.step === 1 : phase === 0) ? 'disabled' : '') +
      btn(
        'next',
        '下一步',
        'ChevronRight',
        (stage ? s.step === steps.length - 1 : phase === guide.length - 1) ? 'disabled' : '',
      ) +
      '</div>'
    if (stage && hasDetail(s.step))
      h +=
        '<div class="quickGroup stageAction"><button data-do="stepView">' +
        icon('Focus') +
        (s.localStep ? '累计拼装' : '本步特写') +
        '</button></div>'
    if (!stage && s.construction < 0)
      h +=
        '<div class="quickGroup stageAction"><button data-demo="' +
        guide[phase].op +
        '">' +
        icon('Layers') +
        guide[phase].action +
        '</button>' +
        (guide[phase].op === 'decals'
          ? '<button class="markBtn" data-do="markView">' + icon('Focus') + '贴花特写</button>'
          : '') +
        '</div>'
  } else if (g || s.only) {
    let gr = s.only ? kit.groups[p.group] : g
    h =
      '<div class="crumb"><button data-do="all">' +
      icon('Boxes') +
      '整机</button>' +
      icon('ChevronRight') +
      (s.only ? '<button data-do="group">' + gr.name + '</button>' : gr.en || '部件') +
      '</div><h2>' +
      (s.only ? p.code + ' · ' + p.name : gr.name) +
      '</h2>'
    if (!s.only)
      h +=
        '<div class="subtitle">' +
        gr.parts.length +
        ' 个实例 · 第 ' +
        gr.step +
        ' 步</div><div class="quickGroup"><button data-do="entireOut">' +
        icon(s.out.has(gr.key) ? 'Undo2' : 'PackageOpen') +
        (s.out.has(gr.key) ? '装回分组' : '分组拆下') +
        '</button><button data-do="spread">' +
        icon('Layers') +
        (s.spread.has(gr.key) ? '合拢' : '展开') +
        '</button></div>'
    if (!s.only && gr.key === 'shield')
      h +=
        '<div class="quickGroup"><button data-do="stow">' +
        icon('Shield') +
        (s.stowed ? '返回盾面' : '盾背收纳') +
        '</button><button class="markBtn" data-do="markView">' +
        icon('Focus') +
        '贴花特写</button></div>'
  } else
    h =
      '<h1>MS-07' +
      s.variant.toUpperCase() +
      '<span>///</span></h1><h3>古夫 ' +
      (s.variant === 'b' ? 'Ver.2.0' : '初期量产型') +
      '</h3><div class="titlespec"><span class="tag amber">MG</span><span class="tag">1/100</span></div>'
  a.innerHTML = h
  const info = $('info')
  info.hidden = !p
  if (p) {
    const hidden = s.hidden.has(p.key) || s.hidden.has(p.group)
    const group = kit.groups[p.group]
    let page = s.variant === 'a' && [9, 10].includes(p.step) && p.print !== 16 ? 18 : p.print
    info.innerHTML =
      '<div class="panelTitle"><b class="type">' +
      p.code +
      '</b><h3>' +
      p.name +
      '</h3>' +
      btn('unpick', '取消选择', 'X') +
      '</div>' +
      '<div class="metarow"><button data-do="group">' +
      group.name +
      '</button><span>·</span>' +
      anchor(
        '第 ' + page + ' 页' + (p.step ? ' · 步骤 ' + p.step : ''),
        pdf(1 + Math.floor(page / 2)),
        'FileText',
      ) +
      '</div>' +
      (p.transfer
        ? '<div class="inkSource">' +
          anchor('转印 ' + p.transfer.display + '　·　第 19 页', pdf(10), 'BookOpen') +
          '</div>'
        : '') +
      '<p class="note">' +
      p.joint +
      '</p>' +
      (p.key === 'shield-b5' && !s.marking
        ? '<div class="quickGroup infoMark"><button class="markBtn" data-do="markView">' +
          icon('Focus') +
          '贴花特写</button></div>'
        : '') +
      '<div class="infoActions" data-key="' +
      p.key +
      '"><button data-do="only">' +
      icon('Focus') +
      (s.only ? '返回' : '单独看') +
      '</button><button data-do="remove" ' +
      (s.only ? 'disabled' : '') +
      '>' +
      icon(s.out.has(p.key) ? 'Undo2' : 'PackageOpen') +
      (s.out.has(p.key) ? '装回' : '拆下') +
      '</button>' +
      btn('visible', hidden ? '显示' : '隐藏', hidden ? 'EyeOff' : 'Eye') +
      btn('link', '复制部件链接', 'Link') +
      '</div>'
  }
}
function openHelp() {
  const d = $('help')
  d.innerHTML =
    '<div class="panelTitle"><h2>操作指南</h2>' +
    btn('dialogclose', '关闭', 'X') +
    '</div>' +
    '<div class="helpText"><h3>查看模型</h3><p>拖动旋转，滚轮或双指缩放。按住 Shift 拖动、右键拖动或双指平移。点击右上坐标轴可快速切换正、侧、俯视。</p>' +
    '<h3>查找与拆装</h3><p>点选模型上的零件，或在目录输入板号，例如 C7。点分组名称查看特写，点左侧小三角打开清单。可在部件卡片中拆下、装回、隐藏或单独查看。</p>' +
    '<p>整机拆解先按组分离，再展开组内零件。分组特写可单独调节拆解程度。分离方向为阅读调整，实际安装次序请对照原册。</p>' +
    '<h3>机构和材料</h3><p>右侧调节按钮可切换 A / B 型手臂、打开驾驶舱、转头和调整肘部。画笔按钮可切换塑料、金属与标记层。目录搜索「转印 A」可直接找到 B5，输入「转印 P」可找到前臂两半。点「盾牌贴花特写」可正对盾面检查转印贴 A，拖动查看折面，按 F 回到正视，按 Esc 返回盾牌。</p>' +
    '<h3>导出分件模型</h3><p>右上角的下载按钮会把当前可见零件存为静态 GLB，保留板号、装配姿态、分解距离与标记。可在 Blender 中按分组展开。视角、辅助标线和网页控件不写入文件，材质因查看器而异。</p>' +
    '<h3>键盘</h3><p><kbd>/</kbd> 搜索　<kbd>F</kbd> 视图复位　<kbd>R</kbd> 重置　<kbd>Esc</kbd> 返回　<kbd>+</kbd> <kbd>−</kbd> 缩放</p>' +
    '<h3>建模依据</h3><p>万代 MG 1/100 MS-07B グフ Ver.2.0，2009 年 5 月，商品号 2054512。全目录共 ' +
    kit.list.length +
    ' 个独立实例，含替换件及可选附件。量尺端点、卡扣精度和活动极限未实测。</p><div class="refLinks">' +
    anchor('说明书 840', 'https://manual.bandai-hobby.net/menus/detail/840') +
    anchor('同版实拍', guide[1].url) +
    anchor('转印贴原图', 'https://gundamsblog.net/wp-content/uploads/2026/07/mg_gouf_ver2_package_029.jpg') +
    anchor('贴标实拍', 'https://www.dalong.net/reviews/mg/m120/m120_p.htm') +
    anchor('内部结构', guide[2].url) +
    anchor('侧面比对', guide.find((d) => d.op === 'angles').url) +
    '</div><p class="note">当前使用 ' +
    viewer.engine().replace('webgl', 'WebGL 2').replace('software', '软件渲染') +
    '，显示 ' +
    $('visible').textContent +
    ' 个实例。</p></div>'
  d.showModal()
}
function updateValue() {
  const studying = s.construction >= 0 && !s.only
  $('studyDeck').hidden = !studying
  $('progressbar').hidden = studying
  if (studying)
    $('studyDeck').innerHTML = hornStages
      .map(
        ([title], i) =>
          '<button class="' +
          yes(s.construction === i) +
          '" data-section="' +
          i +
          '" aria-pressed="' +
          (s.construction === i) +
          '"><b>0' +
          (i + 1) +
          '</b>' +
          title +
          '</button>',
      )
      .join('')
  $('value').textContent = s.explosion + '%'
  $('explode').value = s.explosion
  $('explode').style.setProperty('--v', s.explosion + '%')
  $('explode').disabled = s.only
}
function cameraText() {
  q('#camera span').textContent =
    s.marking && s.angle === 'iso'
      ? '盾面正视'
      : s.stowed && s.angle === 'iso' && !s.only
        ? '盾背'
        : views[s.angle]
  if (tab === 'workflow' && phase === 1 && s.angle !== 'front') measure = false
}
function historySync() {
  const v = new URLSearchParams()
  if (tab === 'workflow') v.set('guide', phase + 1)
  else if (s.step) v.set('step', s.step)
  if (s.step && !s.localStep && hasDetail(s.step)) v.set('build', 'all')
  if (s.construction >= 0) v.set('section', s.construction + 1)
  if (s.stowed) v.set('stowed', 1)
  if (s.marking) v.set('detail', 'decal')
  if (s.kitExtras) v.set('extra', 1)
  if (s.view !== 'all' && tab === 'catalog') v.set('view', s.view)
  if (s.variant === 'a') v.set('variant', 'a')
  if (s.part) v.set('part', s.part)
  if (s.only) v.set('only', 1)
  if (
    s.explosion ||
    (s.step && [1, 2, 3, 8].includes(s.step) && s.localStep) ||
    (tab === 'workflow' && guide[phase].explosion)
  )
    v.set('explode', s.explosion)
  for (const key of ['hidden', 'out', 'spread']) if (s[key].size) v.set(key, [...s[key]].join(','))
  if (s.angle === 'custom') v.set('orbit', [s.yaw % (2 * PI), s.pitch].map((x) => +x.toFixed(5)).join(','))
  if (s.zoom !== 1 || s.dx || s.dy) v.set('framing', [s.zoom, s.dx, s.dy].map((x) => +x.toFixed(5)).join(','))
  if (tab === 'workflow' && phase === 1 && !measure) v.set('labels', 0)
  if (s.mode !== 'solid' || (tab === 'workflow' && guide[phase].mode)) v.set('mode', s.mode)
  if (s.finish !== 'plastic') v.set('finish', s.finish)
  if (s.angle !== 'custom' && (s.angle !== 'iso' || (tab === 'workflow' && guide[phase].angle)))
    v.set('angle', s.angle)
  if (!s.equipment || (tab === 'workflow' && guide[phase].equipment === false))
    v.set('gear', s.equipment ? 1 : 0)
  if (s.sword) v.set('sword', 1)
  if (s.light) v.set('light', s.light)
  if (s.rodLength !== 44) v.set('length', s.rodLength)
  if (s.decals !== 'guide' || (s.construction >= 0 && s.construction < 3)) v.set('decals', s.decals)
  for (let [key, val] of Object.entries(s.actions))
    if (val || (key === 'body' && tab === 'workflow' && guide[phase].hatch)) v.set(key, val)
  if (url.get('engine') === 'software') v.set('engine', 'software')
  try {
    const next = location.pathname + (v.size ? '?' + v : '')
    if (next !== location.pathname + location.search) history.replaceState(null, '', next)
  } catch {}
}
function sync() {
  if (
    s.marking &&
    (s.mode === 'frame' ||
      s.view !== 'shield' ||
      s.only ||
      s.hidden.has('shield-b5') ||
      s.hidden.has('shield') ||
      s.explosion ||
      s.spread.has('shield') ||
      s.out.has('shield-b5'))
  )
    setAngle('iso')
  sidebar()
  heading()
  palette()
  updateValue()
  cameraText()
  all('[data-tab]').forEach((b) => {
    b.classList.toggle('active', b.dataset.tab === tab)
    b.setAttribute('aria-pressed', b.dataset.tab === tab)
  })
  all('[data-mode]').forEach((b) => {
    b.classList.toggle('on', b.dataset.mode === s.mode)
    b.setAttribute('aria-pressed', b.classList.contains('on'))
  })
  $('viewport').classList.toggle('pan', !!s.pan)
  q('.gearBtn').classList.toggle('on', s.equipment)
  q('.gearBtn').setAttribute('aria-pressed', s.equipment)
  historySync()
  viewer.draw()
}
function readRoute() {
  let view = url.get('view'),
    tag = url.get('part')
  s.variant = url.get('variant') === 'a' ? 'a' : 'b'
  if (guide[Number(url.get('guide')) - 1]) goPhase(Number(url.get('guide')) - 1)
  else if (steps[Number(url.get('step'))])
    goStep(Number(url.get('step')), url.get('build') === 'all' ? false : undefined)
  else if (Object.hasOwn(kit.groups, view)) focus(view)
  else if (Object.hasOwn(angles, view)) setAngle(view)
  if (s.construction >= 0 && url.get('section')) buildHorn(clamp((+url.get('section') || 1) - 1, 0, 3) | 0)
  if (url.get('extra') === '1') s.kitExtras = true
  if (tab === 'workflow' && url.get('variant') === 'a') s.variant = 'a'
  if (tab === 'workflow' && url.get('labels') === '0') measure = false
  if (url.get('effects') === 'spread' && s.view === 'all' && tab === 'catalog') {
    focus('saber')
    s.explosion = 85
  }
  if (url.get('light')) s.light = clamp(+url.get('light') || 0, -180, 180)
  if (s.view === 'shield' && url.get('stowed') === '1') viewShieldBack(true)
  else if (s.view === 'shield' && url.get('detail') === 'decal') markView(true)
  if (Object.hasOwn(angles, url.get('angle'))) setAngle(url.get('angle'))
  for (const k of ['hidden', 'out', 'spread'])
    if (url.has(k)) {
      for (const key of url
        .get(k)
        .split(',')
        .slice(0, kit.list.length + kit.modules.length)) {
        if (Object.hasOwn(kit.groups, key) || (k !== 'spread' && Object.hasOwn(kit.byKey, key))) s[k].add(key)
      }
    }
  if (url.has('orbit')) {
    const a = url.get('orbit').split(',').map(Number)
    if (a.length === 2 && a.every(Number.isFinite)) {
      s.yaw = a[0] % (2 * PI)
      s.pitch = clamp(a[1], -1.57, 1.57)
      s.angle = 'custom'
    }
  }
  if (url.has('framing')) {
    const a = url.get('framing').split(',').map(Number)
    if (a.length === 3 && a.every(Number.isFinite)) {
      s.zoom = clamp(a[0], 0.26, 8)
      s.dx = clamp(a[1], -5, 5)
      s.dy = clamp(a[2], -5, 5)
    }
  }
  if (url.has('gear')) s.equipment = url.get('gear') !== '0'
  if (url.has('sword')) s.sword = url.get('sword') === '1'
  if (url.has('length')) s.rodLength = clamp(Math.round(Number(url.get('length')) || 44), 1, 44)
  if (url.has('explode')) s.explosion = clamp(Number(url.get('explode')) || 0, 0, 100)
  for (const k of ['mode', 'decals', 'finish']) {
    const v = url.get(k)
    if (
      { mode: ['wire', 'frame', 'solid'], decals: ['guide', 'plain', 'photo'], finish: ['metal', 'plastic'] }[
        k
      ].includes(v)
    )
      s[k] = v
  }
  for (let [key, [, min, max]] of Object.entries(options)) {
    let v = url.get(key) ?? (view === key ? url.get('motion') : null)
    if (v != null) s.actions[key] = clamp(Number(v) || 0, min, max)
  }
  if (tag) {
    const p = Object.hasOwn(kit.byKey, tag)
      ? kit.byKey[tag]
      : kit.list.find((p) => p.code === tag.toUpperCase())
    if (p) {
      s.part = p.key
      s.only = url.get('only') === '1'
      expanded.add(p.group)
      if (p.variant) s.variant = p.variant
      if (p.seg) s.rodLength = Math.max(s.rodLength, p.seg)
      if (p.group === 'accessories') s.kitExtras = true
      if (p.code === 'A12' && s.view === 'all' && !s.out.has('saber')) s.sword = true
    }
  }
}

function jump(n) {
  if (tab === 'steps') goStep(s.step + n)
  else if (tab === 'workflow') goPhase(phase + n)
}
function reset() {
  restore()
  tab = 'catalog'
  closePanel()
  $('rows').scrollTop = 0
}
async function command(op, b) {
  let key = b?.closest('[data-key]')?.dataset.key
  let g = b?.closest('[data-group]')?.dataset.group
  const p = kit.byKey[key]
  switch (op) {
    case 'in':
      viewer.zoom(1.225)
      return
    case 'out':
      viewer.zoom(1 / 1.225)
      return
    case 'fit':
      if (s.marking) {
        s.angle = 'iso'
        s.yaw = s.pitch = s.dx = s.dy = 0
        s.zoom = 1
        break
      }
      setAngle('iso')
      if (s.stowed && !s.only) {
        s.yaw += PI
        s.pitch = 0.086
      }
      break
    case 'reset':
      reset()
      break
    case 'all':
      focus('all')
      query.value = ''
      expanded.clear()
      break
    case 'clear':
      query.value = ''
      $('rows').scrollTop = 0
      break
    case 'pan':
      s.pan = !s.pan
      break
    case 'extra':
      s.kitExtras = !s.kitExtras
      if (s.kitExtras && (s.view !== 'all' || tab !== 'catalog')) {
        focus('all')
        popup = 'motion'
      }
      break
    case 'gear':
      s.equipment = !s.equipment
      if (!s.equipment && kit.groups[s.view]?.gear) focus('all')
      if (!s.equipment && kit.groups[kit.byKey[s.part]?.group]?.gear) {
        s.part = ''
        s.only = false
      }
      break
    case 'sword':
      s.sword = !s.sword
      if (!s.sword && kit.byKey[s.part]?.code === 'A12') {
        s.only = false
        s.part = ''
      }
      s.out.delete('saber')
      if (!s.sword) s.hidden.delete('shield')
      if (s.view !== 'all' || tab !== 'catalog') {
        focus('all')
        popup = 'motion'
      }
      s.equipment = true
      s.hidden.delete('saber')
      break
    case 'show':
      s.hidden.clear()
      s.equipment = true
      if (s.only) s.only = false
      tip('已恢复部件可见性')
      break
    case 'mount':
      s.spread.clear()
      s.out.clear()
      s.explosion = 0
      s.only = false
      tip('已装回全部拆下的部件')
      break
    case 'neutral':
      s.actions = defaults().actions
      break
    case 'relight':
      previousInk = 'guide'
      s.light = 0
      s.decals = 'guide'
      s.finish = 'plastic'
      break
    case 'visible':
      if (p && s.hidden.has(p.group)) {
        s.hidden.delete(p.group)
        s.hidden.delete(p.key)
      } else toggle(s.hidden, key || g)
      if (p && s.only && s.part === key) {
        s.only = false
        setAngle('iso')
      }
      break
    case 'pick':
      choose(p)
      return
    case 'remove':
      if (!s.out.has(key)) {
        choose(p)
        s.out.add(key)
      } else s.out.delete(key)
      break
    case 'focus':
      focus(g === s.view ? 'all' : g)
      break
    case 'group':
      focus(kit.byKey[s.part].group)
      break
    case 'expand':
      if (query.value) {
        query.value = ''
        expanded.clear()
      }
      toggle(expanded, g)
      sidebar()
      scrollToActive('[data-group="' + g + '"]')
      return
    case 'collapse':
      if (expanded.size) expanded.clear()
      else for (let g of kit.modules) expanded.add(g.key)
      query.value = ''
      sidebar()
      return
    case 'related': {
      const k = steps[s.step][2],
        was = s.step
      focus(k)
      s.explosion = 0
      if (was === 2 || was === 7 || was === 8) s.explosion = 38
      break
    }
    case 'markView':
      markView(!s.marking)
      break
    case 'stow':
      viewShieldBack(!s.stowed)
      break
    case 'stepView':
      goStep(s.step, !s.localStep)
      break
    case 'next':
      jump(1)
      break
    case 'prev':
      jump(-1)
      break
    case 'panel':
      if (document.body.classList.toggle('drawer')) {
        if (tab === 'catalog') scrollToActive(s.part ? '.piece.active' : '.group.active')
        else sidebar()
      }
      return
    case 'views':
    case 'finish':
    case 'motion':
      popup = popup === op ? '' : op
      break
    case 'hidepop':
      popup = ''
      break
    case 'entireOut': {
      const k = s.view
      focus('all')
      toggle(s.out, k)
      if (kit.groups[k].extra) s.kitExtras = true
      tip(
        s.out.has(k)
          ? '已拆下' + kit.groups[k].name + '，点击「全部装回」可复原'
          : '已装回' + kit.groups[k].name,
      )
      break
    }
    case 'spread':
      toggle(s.spread, s.view)
      break
    case 'unpick':
      if (s.only) setAngle('iso')
      s.part = ''
      s.only = false
      break
    case 'only':
      s.only = !s.only
      setAngle('iso')
      if (s.stowed && !s.only) {
        s.yaw += PI
        s.pitch = 0.086
      }
      break
    case 'link':
      historySync()
      try {
        const file = location.protocol === 'file:'
        await navigator.clipboard.writeText(file ? location.search : location.href)
        tip(file ? '已复制视图参数，可加在站点地址末尾' : '已复制当前部件链接')
      } catch {
        tip('可在地址栏复制当前部件链接')
      }
      return
    case 'export': {
      try {
        const bundle = exportModel(kit, s)
        if (!bundle) {
          tip('当前没有可导出的部件，请先恢复显示')
          return
        }
        const link = document.createElement('a')
        const objectURL = URL.createObjectURL(new Blob([bundle.bytes], { type: 'model/gltf-binary' }))
        link.href = objectURL
        link.download =
          [
            'MS-07' + s.variant.toUpperCase(),
            s.only ? s.part : s.view,
            s.explosion ? 'exploded' : '',
            bundle.parts + 'pcs',
          ]
            .filter(Boolean)
            .join('-') + '.glb'
        document.body.append(link)
        link.click()
        link.remove()
        setTimeout(() => URL.revokeObjectURL(objectURL), 30000)
        tip('已生成 GLB · ' + bundle.parts + ' 件 · ' + (bundle.bytes.length / 1048576).toFixed(1) + ' MB')
      } catch (error) {
        console.error('GLB', error)
        tip('导出失败，可先选择一个部件组再导出')
      }
      return
    }
    case 'help':
      openHelp()
      return
    case 'dialogclose':
      $('help').close()
      return
    case 'full':
      try {
        if (document.fullscreenElement) await document.exitFullscreen()
        else await document.documentElement.requestFullscreen()
      } catch {
        document.body.classList.toggle('immersive')
        viewer.draw()
      }
      return
    default:
      return
  }
  sync()
  if (op === 'focus' || op === 'group') scrollToActive('.group.active')
}
document.addEventListener('fullscreenchange', () => {
  q('[data-do="full"]').innerHTML = icon(document.fullscreenElement ? 'Minimize' : 'Maximize')
  viewer.draw()
})
document.addEventListener('click', (e) => {
  const b = e.target.closest('button,[data-angle],[data-do]')
  if (e.target === $('help')) {
    $('help').close()
    return
  }
  if (!b) {
    if (popup && !e.target.closest('#popup')) {
      popup = ''
      palette()
    }
    return
  }
  let a = b.dataset
  if (a.do) {
    void command(a.do, b)
    return
  }
  if (a.tab) byTab(a.tab)
  else if (a.mode) {
    if (a.mode === 'frame' && s.construction >= 0) {
      buildHorn(3)
    }
    if (
      a.mode === 'frame' &&
      (s.only || (s.view !== 'all' && !kit.groups[s.view].parts.some((p) => p.inside)))
    ) {
      focus('all')
      tip('已切换到整机内架')
    }
    s.mode = a.mode
    if (s.mode === 'frame' && !kit.byKey[s.part]?.inside) s.part = ''
  } else if (a.step) goStep(+a.step)
  else if (a.phase) goPhase(+a.phase)
  else if (a.section) buildHorn(+a.section)
  else if (a.demo) flowAction(a.demo)
  else if (a.angle) {
    setAngle(a.angle)
    if (s.stowed && a.angle === 'iso') {
      s.yaw += PI
      s.pitch = 0.086
    }
    popup = ''
    if (tab === 'workflow' && phase === 1) measure = s.angle === 'front'
  } else if (a.option === 'variant') variant(a.id)
  else if (a.option) {
    if (a.option === 'decals' && a.id === 'plain' && s.decals !== 'plain') previousInk = s.decals
    s[a.option] = a.id
  } else return
  sync()
})
query.addEventListener('input', () => {
  sidebar()
  $('rows').scrollTop = 0
})
query.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    let b = q('.pickName')
    if (b) {
      b.click()
      query.blur()
    }
  }
  if (e.key === 'Escape') {
    e.stopPropagation()
    query.value = ''
    query.blur()
    sidebar()
  }
})
$('explode').addEventListener('input', (e) => {
  s.explosion = Number(e.target.value)
  if (s.explosion && s.marking) {
    popup = ''
    setAngle('iso')
    heading()
    cameraText()
    sidebar()
    palette()
  }
  updateValue()
  viewer.draw(true)
})
$('explode').addEventListener('change', () => {
  historySync()
  viewer.draw()
})
$('popup').addEventListener('input', (e) => {
  let el = e.target,
    key = el.dataset.control,
    v = +el.value
  if (!key) return
  if (options[key]) s.actions[key] = v
  else s[key] = v
  if (key === 'rodLength' && kit.byKey[s.part]?.seg > v) {
    s.only = false
    s.part = ''
    heading()
    sidebar()
    updateValue()
  }
  el.style.setProperty('--v', ((v - el.min) * 100) / (el.max - el.min) + '%')
  $('o-' + key).textContent = v + (key === 'rodLength' ? ' 节' : key === 'body' ? '%' : '°')
  viewer.draw(true)
})
$('popup').addEventListener('change', () => {
  historySync()
  viewer.draw()
})
document.addEventListener('keydown', (e) => {
  if (e.target === query || $('help').open || e.metaKey || e.ctrlKey || e.altKey) return
  if (e.key === '/') {
    e.preventDefault()
    byTab('catalog')
    sync()
    query.focus()
    return
  }
  if (e.key === 'Escape') {
    if (document.body.classList.contains('drawer')) {
      closePanel()
      return
    }
    if (popup) popup = ''
    else if (s.only) s.only = false
    else if (s.part) s.part = ''
    else if (s.marking) markView(false)
    else if (document.body.classList.contains('immersive')) document.body.classList.remove('immersive')
    else focus('all')
    sync()
    return
  }
  let op = { r: 'reset', f: 'fit', '+': 'in', '=': 'in', '-': 'out', '?': 'help' }[e.key.toLowerCase()]
  if (op) {
    e.preventDefault()
    void command(op)
    return
  }
  if (e.target.tagName === 'INPUT') return
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
    e.preventDefault()
    s.angle = 'custom'
    s.yaw += e.key === 'ArrowLeft' ? -0.13 : e.key === 'ArrowRight' ? 0.13 : 0
    s.pitch = clamp(s.pitch + (e.key === 'ArrowUp' ? 0.097 : e.key === 'ArrowDown' ? -0.097 : 0), -1.56, 1.56)
    cameraText()
    viewer.draw(true)
  }
})
matchMedia('(max-width: 840px)').addEventListener('change', () => {
  closePanel()
  sidebar()
})
readRoute()
viewer = stage(kit, s, (p) => choose(p, true), cameraText, {
  measure: () => tab === 'workflow' && phase === 1 && measure,
  settled: historySync,
  software: url.get('engine') === 'software',
})
sync()
requestAnimationFrame(() => {
  $('wait').hidden = true
  scrollToActive('.piece.active')
})
