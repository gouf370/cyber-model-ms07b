export const guide = [
  {
    title: '核对套件版本',
    tag: '01 / 资料',
    body: '万代 840 号说明书对应 2009 年 5 月发售的 MG 1/100 古夫 Ver.2.0，品番 2054512。先用双肩弯角、左手五指机枪和右腕热能鞭区分 B 型与初期量产型。',
    source: '万代说明书库',
    url: 'https://manual.bandai-hobby.net/menus/detail/840',
    action: '切换 A / B 型',
    op: 'variant',
  },
  {
    title: '标定正面比例',
    tag: '02 / 尺寸',
    body: '以足底为零点，对齐左右肩、髋、膝、踝。印刷页 11 标有 18.2 米，按比例约 182 毫米。原文未标量尺端点，天线尖与头顶分开比对。尺寸仅为估算。',
    url: 'https://gundamsblog.net/ガンプラ/mg-グフ-ver-2-0',
    source: '正背面素组照片',
    angle: 'front',
    equipment: false,
    action: '显示或隐藏标线',
    op: 'measure',
  },
  {
    title: '搭建关节与骨架',
    tag: '03 / 内构',
    body: '从说明书第 3 步的脚底轴架开始，逐段建立脚踝、膝轴与髋座。左右腿共用部分尺寸，髋座按不同板号拆开。可在当前角度对照装甲和内架。',
    source: '内架实拍与拆件',
    url: 'https://www.dalong.net/reviews/mg/m120/m120_p.htm',
    view: 'leg-l',
    mode: 'frame',
    action: '对照外甲与内架',
    op: 'frame',
  },
  {
    title: '从截面生成弯角',
    tag: '04 / 曲面',
    body: '以左肩弯角为例。先沿实拍轮廓画出向外伸、向内收的中心线，在各点作垂直于切线的圆截面。半径沿线缩小，再把相邻截面连接成曲面。D2 与 C1 的接缝保留为独立分件。',
    view: 'shoulder-l',
    source: '印刷第 14 页 · 肩甲',
    page: 8,
    action: '切换构造阶段',
    op: 'horn',
  },
  {
    title: '按板号细分外壳',
    tag: '05 / 分件',
    body: '将 C8 前盔与 C9 后盔分开，留出独眼观察窗。头部每侧用 13 个管套，沿软管中心线排列，套筒的开口和中间管芯分开建模。',
    view: 'head',
    explosion: 48,
    source: '印刷第 8 页 · 头部',
    page: 5,
    action: '合拢或分离头盔',
    op: 'separate',
  },
  {
    title: '核对活动机构',
    tag: '06 / 连接',
    body: '观察 B11 与 A13 的相对位置。橙色舷窗固定在舱盖上，两件共用一根转轴，打开后收进 A17 下方。转轴位置和角度由照片估计。',
    view: 'body',
    hatch: 100,
    angle: 'front',
    source: '舱盖开启照片',
    url: 'https://gunplapocchi.com/mg-gouf-ver2/',
    action: '切换开合状态',
    op: 'hatch',
  },
  {
    title: '分配材质与贴花',
    tag: '07 / 表面',
    body: '参照原盒转印纸 A，分开绘制两行衬线字和金色徽记的四处镂空。沿 B5 的中央折脊分割网格，使字形贴合左右斜面。B、C 两段白弧环绕 C14。打开贴花特写可转动检查折角。',
    view: 'shield',
    source: '印刷第 19 页 · 贴花',
    page: 10,
    action: '开关盾面贴花',
    op: 'decals',
  },
  {
    title: '多视角复核',
    tag: '08 / 校准',
    body: '在同一站姿对照正面关节高度、侧面口鼻下倾角和后侧喷口。复核后缩小了外露的大腿内架，修正了胸甲接缝和盾牌折面。比例、壳厚与卡扣仍属近似。',
    angle: 'rear',
    source: '正面、侧面与背面实拍',
    url: 'https://schizophonic9.com/re7/mg_gouf.html',
    equipment: false,
    action: '切换正侧背视图',
    op: 'angles',
  },
]
export const views = {
  iso: '斜视',
  front: '正视',
  rear: '后视',
  side: '左视',
  right: '右视',
  top: '俯视',
  bottom: '仰视',
  custom: '自由视角',
}
export const processSummary = '资料 · 比例 · 内构 · 曲面 · 分件 · 机构 · 材质 · 复核'
export function pdf(page) {
  return 'https://manual.bandai-hobby.net/pdf/840.pdf' + (page ? '#page=' + page : '')
}
export const options = {
  head: ['头部转向', -28, 28, '°'],
  body: ['驾驶舱盖', 0, 100, '%'],
  'arm-l': ['左臂屈肘', 0, 75, '°'],
  'arm-r': ['右臂屈肘', 0, 75, '°'],
}
export const stepHeadings = { 1: '主体', 3: '下肢', 6: '腰部与合体', 8: '上肢', 12: '装备' }
export const plainText = '隐藏独眼贴纸、机体标识与盾牌图案，保留成型色和透明件。'
export const actionText = '点选模型或展开目录，可按板号查看和单独拆下零件。'

export const hornStages = [
  ['中心线', '取 6 个控制点拟合平滑曲线。小白点是等弧长采样点，中央的金色节点对应 D2 与 C1 的分界。'],
  ['截面', '沿每个采样截面画圆。蓝线连接相邻截面上的同一方位，检查转弯外侧的平顺度。'],
  ['曲面', '沿根部和角尖分别连接截面。每圈取 36 个点，圆滑外壁，保留基部接头。可点击下方线框查看三角面。'],
  ['合件', '把弯角装回左肩 C13，补上前后两枚 D3。白色环带依附于 C1，随尖端一起拆下。'],
]
