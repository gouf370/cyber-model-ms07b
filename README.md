# KIT LAB · MG 1/100 MS-07B 古夫 Ver.2.0

根据万代 [840 号说明书](https://manual.bandai-hobby.net/menus/detail/840) 和同版模型照片重建的中文三维拆解台。模型位于本地程序中，页面无需下载远程模型、贴图或字体。浏览器优先使用 WebGL 2，不支持时采用带深度缓冲的软件光栅化。

## 快速开始

- **直接查看**　[下载仓库 ZIP](https://github.com/gouf370/cyber-model-ms07b/archive/refs/heads/main.zip)，完整解压后用浏览器打开 `dist/index.html`。请保留 `dist/` 中的脚本、字体、样式和缩略图。
- **修改模型**　使用 Node.js 22 或更高版本，在仓库根目录依次运行 `npm ci` 和 `npm run build`。编辑 [src/](src/) 中的源码后重新构建。模型由 [src/kit.js](src/kit.js) 组装，入口为 [src/app.js](src/app.js)。
- **离线分享**　运行 `npm run offline` 生成可单独打开的 `artifacts/viewer.html`。部署静态网站时，将 `dist/` 作为站点根目录。

## 盾牌与转印贴

在打开的页面地址末尾加上 `?view=shield&detail=decal` 直达 B5 盾面，或加上 `?guide=7&detail=decal` 查看建模流程第 7 节。详见[盾牌与装甲校准记录](docs/refinement.md)。

先在 B5 的「贴花特写」中看白色 PRINCIPALITY OF / ZEON 和黄色徽记。旋转看两侧折面，按 F 复位。点「隐藏贴花」比较无贴纸的塑料表面，再点「显示贴花」返回刚才的标记层。选「返回盾面」可以转到盾背收纳。画笔菜单也可从整机直接进入。

目录接受板号和转印号。搜「转印 A」定位 B5，「贴花 P」定位左右前臂 D12 与 D13，「转印 R」定位背包内侧的 E27。B5 的部件卡能跳到说明书的贴标页。套件原纸的图案与铭文按照实拍手绘，极小的警告正文用短线示意。

## 怎么看

1. 打开 dist/index.html 即可使用。移动设备可点左上角目录按钮。在“拆解台”中拖动旋转，用滚轮或双指缩放。按住 Shift、右键拖动或双指平移。按 F 复位视角，按 R 重置模型。
2. 点击目录中的缩略图聚焦一组，展开三角可按编号选取。输入 C7、C11、I1 或中文名查件。零件卡支持单独看、拆下、装回、显示和复制链接。先在整机上推拆解滑杆，再对某组微调。
3. “建模流程”按版本、比例、内架、弯角曲面、头盔分件、机构、材质、实拍比对分成八节。第 4 节可切换中心线、截面、曲面、合件。前三个视图调用成品的同一条曲线。截面和采样点是作图辅助线。
4. “拼装步骤”对应说明书 14 个大步骤，可在相应步骤切换本步特写与累计拼装。武器小节包含剑柄收纳和刃部替换。模型自身的左手是正面观察者右侧。原册、照片的外部链接需要联网。
5. 右侧调节按钮提供 A/B 型、鞭长、持剑、转头、舱盖开合、两肘和可选附件。画笔按钮提供塑料原色、金属光泽、三层标记与灯光方位。底栏提供实体、线框、内架和装备显隐。
6. 右上角“导出 GLB”保存当前视图中的分件模型。先调好分解距离或单独选取部件，再点下载即可。导出保留装配位置、颜色和标记层。相机、光源、线框显示、选中高亮和屏幕标注不会写入 GLB。

## 直达示例

在网站地址后添加下列查询参数。相机角度和打开状态以内部建模坐标为准。

|查询参数|内容|
|---|---|
|?guide=1|从套件辨识开始|
|?guide=2|站姿比例及关节高度|
|?guide=4&section=2|左肩弯角的截面|
|?view=head&explode=74|头盔与管套分解|
|?view=body&body=100|舱盖开启|
|?view=shield&detail=decal|摆正盾牌，放大转印贴 A|
|?guide=7&detail=decal|建模流程的贴花示例|
|?view=shield&detail=decal&orbit=0.64,0.17|斜看字形和徽记跨过盾脊的位置|
|?view=shield&stowed=1|盾背剑柄与夹具|
|?effects=spread|热能剑的剑柄、护手和透明刃分解|
|?out=accessories&orbit=0.88,0.17&framing=1.32,0.09,-0.07|附件拆出，保留观察角度和取景|
|?part=head-c7&only=1|只看天线|
|?step=10|左臂手掌装配|
|?step=12&build=all|累计拼装至装盾|
|?variant=a&angle=rear|A 型背面|
|?mode=frame&gear=0|整机内架|
|?engine=software|强制软件渲染|

## 重建与核对

使用 Node.js 22 或以上版本，开发时使用 24。只想浏览时可直接打开预构建的 dist/index.html。

```sh
npm ci
npm test
npm run plates
```

- npm run build 会校验实例和矩阵，写入 docs/parts.json，重新生成 14 张目录缩略图并将前端文件打包到 dist。
- npm run offline 将站点、缩略图和字体嵌入 artifacts/viewer.html。这一份可以独立保存和打开。
- npm run check 检查板号、禁用件、互斥选项、可见数量、姿态、取景和拾取。
- npm run clearance 运行基于 three-mesh-bvh 的相邻件采样。npm run picking 检查单件射线拾取和遮挡后可见的表面。
- npm run markings 检查 B5 白字、四处徽记留白、墨层与底板的间隙、法线、投影、三档屈肘取景、单件拾取和三个贴花层的 GLB。
- npm run glb 将默认 B 型写入 artifacts/MS-07B.glb，并通过 Khronos glTF Validator 检查六种导出状态。导出器位于 src/glb.js。
- npm run smoke 对照打包前后的像素，模拟桌面、手机竖屏和横屏操作，核对深链和下载内容。单独运行前需先生成站点、单文件版和 GLB。npm test 会按依赖顺序执行上述构建与检查。
- npm run plates 把固定视角、曲面分步、舱盖开度和特写写到 artifacts/plates。render.js 可单独输出 PNG，例如 `node render.js head front,side 600 620`。每次更新几何后应重新构建。
- 运行 `node proof.js revised . sign,fold,bezel,face,pack,shoulder,calf,sole 1.5` 可在 artifacts/proofs/revised 重新渲染局部对照图。第二个参数可换成保留相同模块接口的历史源码目录。每个机位使用固定局部中心、观察方向和窗口尺寸。
- src/print.js 定义字母轮廓、镂空徽记、贴纸对折面切分及曲面投影。src/transfers.js 把可识别的转印编号关联到所属件、搜索、部件卡片和导出属性。src/form.js 定义曲面、截面、放样、截角多边形与带台阶的旋转体。src/head.js、torso.js、arms.js、lower.js、gear.js 负责各部件。src/kit.js 负责目录、可见性、变换与选装，src/camera.js 负责正交投影，src/gpu.js 与 raster.js 共用几何和相机。网页入口为 src/template.html、base.css、style.css、stage.js 和 app.js。

## 在 Blender 中复核

GLB 可以直接导入 Blender。展开大纲中的装配组，选择某个零件，在物体的自定义属性中查看 key、runner、manualPage、assemblyStep 和 interface。以天线为例，head-c7 对应 C7、印刷第 8 页、第 2 步。带转印贴的部件另有 transfer、markingPage 和 inscription。B5 的 transfer 为 A / B / C，markingPage 为 19。无贴纸导出不写入这三个属性。文件使用米，网页内部坐标使用厘米。导出的是当前静态姿态，未绑定运动骨骼。

若需重建带相机和灯光的摄影棚，先运行 npm run glb，再从项目目录执行下面的命令。默认 B 型会生成 artifacts/MS-07B.blend。末尾追加 --render 可一并渲染 PNG。脚本以 Blender 4.3.2 验证。

```sh
blender --background --factory-startup --python-exit-code 2 --python studio.py -- artifacts/MS-07B.glb
```

打开工程默认显示相机取景及材质色。按小键盘 0 离开相机视图，选中零件后按小键盘句点聚焦，按 F12 使用 Cycles 渲染。灯光和地台可在 STUDIO 集合内修改。不同 Blender 构建的降噪能力与渲染结果可能不同。

默认摄影棚包含三台正交相机。01 是三分之四整机视图，02 对准 B5 转印贴 A，03 查看头部和动力管。选取 STUDIO 中的相机后，在 3D 视图按 Ctrl + 小键盘 0 将它设为活动相机，再按 F12 渲染。默认输出 2100 × 2400 像素。若从网页另存单件，按存在的组件创建对应相机。

## 资料与限制

详见 [重建与复核记录](docs/research.md)、[实拍观察](docs/photos.md)、[逐件清单](docs/parts.json) 和 [公开资料索引](docs/sources.json)。第三方依赖许可见 dist/licenses.txt。原册和外站照片没有随包分发。网页仅模拟有证据支持的部分动作，不提供全部关节和软管的物理求解。模型仅供参考，尺寸、贴标、壳厚、活动范围和配合均有估算，不能直接用于 3D 打印。

[板号表](docs/parts.json)　·　[检索与姿态复核](docs/research.md)　·　[局部照片与编号](docs/photos.md)　·　[新增来源索引](docs/refinement-sources.json)

说明书版权归万代所有，如有侵权请联系本站删除。模型样例仅供参考，非精准 CAD 建模结果，不可直接用于 3D 打印。
