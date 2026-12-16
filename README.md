# 全球机场情报平台 · Airport Intel Platform

面向 BHS（行李处理系统）与旅检设备业务的机场情报台账 + 全球地图可视化平台。把「机场 — 航站楼 — 扩建计划 — 在役设备 — 供应链」串成一张可钻取的地图，用于机会识别、竞品在位分析与客户拜访准备。

首批试点覆盖美国 10 个中型/大型机场：**PHL、SLC、BNA、TPA、AUS、MDW、DAL、STL、HOU、MSY**。

---

## 1. 快速开始

无需安装、无需联网、无需构建：

```
双击 index.html
```

数据已内嵌到 `assets/data/data-bundle.js`，因此 `file://` 直接打开即可，地图与图片全部本地加载。

如需在 PyCharm 中使用本地服务器（推荐，便于热更新与调试）：

```bash
python serve.py          # 然后访问 http://127.0.0.1:8010
```

或双击 `start.bat`（Windows）。

---

## 2. 地图交互

| 操作 | 结果 |
| --- | --- |
| 拖动 / 滚轮 | 平移、缩放地图 |
| 左侧大洲栏 | 聚焦该大洲（六大洲） |
| 点击国家色块（全球视图） | 进入该国所在大洲 |
| 点击国家色块（大洲视图） | 聚焦该国，显示该国全部机场标点 |
| 点击机场标点 | 右侧弹出机场信息页（含航线弧线） |
| 顶部面包屑 | 逐级回退 |
| 搜索框 | 按机场名 / IATA / ICAO / 城市 / 国家检索 |
| 「数据说明」 | 核实等级、口径与录入规范 |

支持深链接：

```
index.html#c/north-america     聚焦北美洲
index.html#k/United States     聚焦美国
index.html#a/PHL               直接打开费城机场信息页
```

---

## 3. 机场信息页包含什么

1. **基础信息**：机场名称（中/英）、城市、州/省、国家、IATA/ICAO、经纬度、实景图片
2. **运营概况**：客流量（含 4 年趋势图）、航站楼数量与清单、主要直飞目的地、入驻航司及其角色
3. **竖向时间轴**：航站楼建成 / 改造 / 扩建节点，每个节点标注核实状态
4. **横向时间轴**：已声明的扩建与改造计划（起止年份、状态、预算、来源），带「今天」基准线
5. **在役 BHS 与旅检设备**：处理环节、系统类型、供应商、采用时间、状态、核实状态
6. **BHS 供应链关系**：总包 / 分包 / 集成商、与主设备商的关系、合同金额、期间、证据来源
7. **航站楼平面图**：7 个机场按官方交互地图矢量数据重绘、STL 用官方 PDF 楼层图、TPA/DAL 依官方资料重绘，含指廊、登机口、陆侧设施与跑道构型小图，点击可全屏放大
8. **数据来源与核实说明**

## 3.1 航站楼平面图（v0.9.0 重做，v0.9.1 加楼栋标识）

信息页「03c 航站楼平面图」按机场分别采用三种来源，**不再全部手绘**：

| 机场 | 底图来源 | 说明 |
| --- | --- | --- |
| PHL / SLC / BNA / MDW / HOU / AUS / MSY | 机场官方交互地图的矢量数据（LocusLabs 平台，`maps.*` 子域） | 取出发层/航站楼层的建筑轮廓、登机桥、登机口点位与官方楼名标注，重新投影到统一版式 |
| STL | flystl.com 官方航站楼图（T1、T2 PDF） | 官方原图，保留上层出发/下层到达与官方图例，双图并排 |
| TPA / DAL | tampaairport.com 官方地图与登机口分布表 / dallas-lovefield.com 资料 | 官方只提供粗粒度块图或无平面图，按官方指廊、登机口区间与跑道资料重绘 |

- **统一版式**：1500×940，抬头（IATA / 中英文名 / 来源域名）、图例、指廊与登机口编号、陆侧要素（停车楼、租车、行李提取、换乘）、右下角**跑道构型小图**（方位与相对长度按实际，位置示意）、脚注（跑道长度 + BHS 要点）。
- **投影**：经纬度转本地平面米（kx=111320·cos φ₀，ky=110540），按登机口点集求最佳填充角，等比缩放居中；官方标注仅保留 `CONCOURSE X` 一类可读楼名，长句状态标注一律过滤。
- **航站楼/指廊标识（v0.9.1）**：每张图用白底描边方框标出「A-WEST 1 航站楼」「B 指廊」等，位置取官方标注点或该组登机口的几何中心，并自动避让图例、跑道小图与登机口编号；无官方楼名的机场（MSY、MDW、HOU、AUS）按登机口首字母或编号区间落位（HOU 分 1–5 / 21–32 / 40–51 三处），并标注该组门数。BNA 官方数据中 T 前缀门无法确认归属，标签收敛为 B/C/D 三处且不标门数。
- **登机口编号沿用官方**：来自官方矢量数据的 gate 点位文字，不另行编号；官方图无编号处不臆造数字。
- **字号按面板宽度设定**：画布 1500px 宽、面板显示约 1066px，登机口字号 13px（显示约 9px）、楼名 15px，保证不放大也能读。
- **生成脚本**：`vrender.py`（通用渲染）+ `airports_cfg.py`（各场 accountId/venueId/版本、旋转角与跑道参数）+ `hand.py`（TPA/DAL）。改一处即可全局调整。

## 4. 目录结构

```
airport-intel-platform/
├─ index.html                    入口页面
├─ serve.py                      本地静态服务器（可选）
├─ start.bat                     Windows 一键启动
├─ assets/
│  ├─ css/style.css              全部样式（深色指挥中心风格）
│  ├─ js/
│  │  ├─ app.js                  地图引擎、层级钻取、搜索、HUD
│  │  └─ panel.js                机场信息页渲染器
│  ├─ data/
│  │  ├─ airports.json           ★ 唯一数据源（人工维护）
│  │  ├─ world.json              ECharts 世界 GeoJSON（原始）
│  │  ├─ world.geo.json          精简版世界 GeoJSON（只留名称+几何）
│  │  └─ data-bundle.js          自动生成：离线数据包（勿手改）
│  ├─ img/                       机场实景图（Wikimedia Commons）
│  │  └─ maps/                   航站楼平面示意图 SVG（PHL…MSY 共 10 张）
│  └─ vendor/echarts.min.js      ECharts 5.5.1（本地化，离线可用）
└─ tools/
   └─ build_bundle.py            数据校验 + 打包脚本
```

---

## 5. 数据维护

### 5.1 唯一数据源

只改 `assets/data/airports.json`，改完执行：

```bash
python tools/build_bundle.py
```

脚本会：

- 校验必填字段与经纬度范围
- 检查机场 ID 是否重复
- 重新生成 `world.geo.json` 与 `assets/data/data-bundle.js`

刷新页面即生效，可直接用 PyCharm 提交到 Git。

### 5.2 机场记录结构

| 字段 | 说明 |
| --- | --- |
| `id` / `iata` / `icao` | 机场标识，`id` 用于内部引用 |
| `name` / `name_en` | 中英文名称 |
| `city` / `state` / `country` / `country_en` / `iso` | 地理位置（`country_en` 必须与地图 GeoJSON 中的国家名一致，如 `United States`） |
| `continent` | `north-america` / `south-america` / `europe` / `africa` / `asia` / `oceania` |
| `lat` / `lon` | 十进制度，WGS84 |
| `photo` / `photo_credit` | 实景图路径与署名 |
| `summary` | 一句话定位（枢纽属性、业务意义） |
| `pax` | `year` / `million` / `basis`（口径）/ `note` / `history[]` |
| `terminals` | `count` / `note` / `items[]`（名称、启用年、功能、confidence） |
| `terminal_timeline` | `year` / `type`（open/expand/renovate）/ `title` / `desc` / `confidence` |
| `routes` | `top_destinations[]` / `international` / `domestic` |
| `airlines` | `name` / `role`（枢纽 / 干线 / 低成本 / 国际） |
| `expansion` | `start` / `end` / `status`（在建/规划/已完工）/ `title` / `budget` / `desc` / `source` |
| `bhs` | `summary` / `systems[]`（scope、type、vendor、since、status、confidence） |
| `security` | `checkpoint` / `equipment[]`（type、vendor、since、status、confidence） |
| `supply_chain` | `name` / `role` / `relation` / `period` / `amount` / `source` |
| `sources` | `label` / `url` |
| `data_status` | `level`（good/partial/low）/ `updated` / `note` |

### 5.3 核实等级（硬规则）

| 值 | 含义 | 界面表现 |
| --- | --- | --- |
| `verified` | 有公开来源可查（业主文件、政府公告、厂商新闻稿、权威媒体） | 绿色「已核实」 |
| `pending` | 尚无可靠公开来源 | 琥珀色「待核实」 |
| `estimate` | 行业推断，仅作线索 | 灰色「行业推断」 |

> 不编造供应商、年份与金额。美国机场的托运行李安检（CBIS/EDS）多由 TSA 统一采购，机场不单独披露供应商，此类字段一律 `pending`。

### 5.4 新增机场

1. 在 `assets/data/airports.json` 的 `airports[]` 追加一条记录（可复制现有记录改）
2. `country_en` 必须与 `assets/data/world.json` 中的国家名完全一致，否则无法在国家视图定位
3. 运行 `python tools/build_bundle.py`
4. 在浏览器验证：全球 → 大洲 → 国家 → 标点 → 信息页
5. 提交 Git

---

## 6. 当前数据覆盖（v0.9.0，核实快照 2026-12-16）

| 机场 | 代码 | 客流（百万人次） | BHS 设备层已核实的公司 |
| --- | --- | --- | --- |
| 费城国际 | PHL | 30.9（官方） | **G&T Conveyor（→Five Star）** 2011—12 交付 D/E；**Daifuku Airport America** 2026-09 获 D/E 分拣扩能授标意向（$9,964,741）；**Vanderlande** 2016 交付 Terminal F 提取楼；运维 **PhiliTEC（AvAirPros）** |
| 盐湖城国际 | SLC | 28.4（官方） | **Vanderlande** 2015 设计+集成+输送总供货（39,000+8,200 ft、2,584 台驱动）；EDS **Smiths CTX-9800 ×6**；旅客 18 条自动回筐通道亦为 Vanderlande |
| 纳什维尔国际 | BNA | 24.6（日历年） | **Glidepath** 2009 一体化 BHS+筛查（$32M）；New Horizon 行李扩能专用系统设计 **Arora Engineers**（约 $86M），施工总包 **Messer Construction**（GMP $227.9M），设备分包未公开 |
| 坦帕国际 | TPA | 24.8（机场口径） | **Pteris Global（中集）** 2018-04—2022-12 东侧 CPIS/CBIS 整合；**Brock** 上层控制；**SICK** 条码；旅客 CT **Analogic**；EDS **Leidos**；Airside D **Daifuku**（2029） |
| 奥斯汀-伯格斯特 | AUS | 21.8 | **Beumer** 承担 AEDP 集成 BHS 设计建造；运维 **Vanderlande**；新出港系统 2025-12-10 投运（1.5 英里、4,000 件/小时） |
| 芝加哥中途 | MDW | 18.9（存疑） | **Smiths Detection** 持有 O'Hare+Midway 安检设备维护合同（PO 23564）；提取侧 **Jervis B. Webb（Daifuku）** 2016—2019 承担 CBP 国际到达第二转盘及输送（与 MATCO 单签）；2007-04 启用 $42M 内联 CBIS，整场集成商未公开 |
| 达拉斯爱田 | DAL | 16.9 | **Jervis B. Webb（Daifuku）** 2014 LFMP 整体 BHS，与 Southwest 直签；EDS **L3 660-ES ×4**；CBRA **Daifuku MIT** |
| 圣路易斯兰伯特 | STL | 15.6 | 设计 **VTC**、安装 **The Horsley Company**（Five Star 产品线）、运维 **Vanderlande**；EDS **CTX 9800**；子系统 **Siemens** HSD/VSU + **SICK** ATR |
| 休斯敦霍比 | HOU | 13.9 | **Leonardo** 2025-12 整套换装（>$120M）；被替换原系统 **Pteris Global**（ENR 2016）；旅客 CT **Smiths**（8 条，2024-12） |
| 新奥尔良 | MSY | 12.5（待官方确认） | BHS 设计 **BNP Associates**（待核实：原站已下线；内联 CBIS 4 台 EDS、2 条分拣主线、7 补码、6 提取为其原页所述）；CMAR **Hunt–Gibbs–Boh–Metro**（AECOM Hunt 牵头）、调试 **Chrysalis Global Aviation**；第 5 台 EDS 扩能在建；设备商未公开 |

### 第六轮：平面图重做（v0.9.0）

- 改用机场官方交互地图（LocusLabs）矢量数据重绘 PHL/SLC/BNA/MDW/HOU/AUS/MSY；STL 换用官方 PDF 楼层图；TPA/DAL 按官方指廊与登机口区间重绘。
- 统一 1500×940 版式与字号，登机口编号、指廊命名、跑道方位与长度均可追溯到官方来源。
- 旧的手绘示意图（mapkit/spec_all 版）保留在 `assets/img/maps/` 之外的历史提交中，不再引用。

### 第五轮：平面示意图（v0.8.0）

- 10 个机场各出 1 张航站楼平面示意图（SVG，1240×780），接入信息页 03c 区块，支持点击全屏放大（`Esc` 或点击任意处关闭）。
- 版式要素：指廊 + 登机口刻线、陆侧设施图标、跑道构型小图（按磁方位与相对长度）、跑道长度与 BHS 要点脚注。
- 事实边界：登机口数只在有公开来源时标注（PHL A-West 13 门 / Terminal F 38 门、SLC 全场 94 门 A 指廊 47 门、MDW A17/B23/C3、AUS 34 门、TPA 四卫星厅、MSY 35 门、DAL 20 门）；其余仅示意指廊形状，不写数字。
- 跑道停用信息同步：SLC 14/32 自 2026-06 起停用，脚注已注明。

### 第四轮核实（v0.7.0）

- **新增 3 家可署名主体**：MDW 提取侧 **Jervis B. Webb（Daifuku）**（Epstein 项目页明确"与 MATCO 单签设计施工合同"）；BNA 扩能专用系统设计 **Arora Engineers**（约 $86M）；MSY 北航站楼 BHS 设计 **BNP Associates**（4 台 EDS 等系统配置）。
- **修正 2 处时间口径**：BNA Grand Lobby 安检区为 **2023-01-25** 启用（原记 2024-01）；MDW 内联 CBIS 为 **2007-04** 首期投用（原记 2001，2001 实为大堂式 EDS）。
- **补充 2 条结构性说明**：MDW 2007 年内联系统 $42M、单机 500 袋/小时、日处理 3 万袋（CDA 旧新闻稿正文已下架，仅存摘要）；MSY CBIS 现有 4 台 EDS、第 5 台扩能在建（flymsy 官方项目页）。
- **排除性验证**：PHL A-West 既不在 G&T Conveyor 2003-01 客户清单、也不在 Vanderlande 2002-07 参考清单内，两家可排除；A-West 施工总包为 Turner Construction。PHL"全场 BHS 与公用系统强化"在 Transform PHL 官方 19 项清单与 FY2025 年报资本表中均无独立条目，属资金盘总述。
- **SLC 2002 年 EDS**：TSA 合同 DTFA01-02-C-00023 的逐场交付地点被保密处理，InVision 2003 财报称 2002 年底完成的 EDS 第一阶段"以独立式系统为主"，故机场侧无供货方记录。
- **链接维护（2026-12-15）**：BNP Associates 原站（bnpassociates.com）在本轮抓取后整站下线（全站 404，存档站与 archive.today 在本机均不可达），该条已降级为「待核实」并去掉死链；STL 运维条原引招聘页已失效，改用 flystl.com 上的合同 69321 原文 PDF（Vanderlande Industries，NTE $8.36M）；AUS 短链 404 改为完整新闻链接。全库 121 条来源链接已巡检，其余非 200 多为站点反爬（SEC/ENR 等 403）。
- **结论**：待核实 19 条（BNP 设计条因来源页下线降级后为 20 条），但性质由"未查"变为"结构性不可查"——其中 7 条为 TSA 统一采购且不逐机场公开型号。

### 第三轮核实说明（v0.6.0）

- **待核实条目 39 → 19**，其中 BHS 环节仅剩 8 条，全部集中在三类结构性黑箱。
- **按角色拆分供应链**：集成商 / 设计 / 安装 / 运维 / 控制软件分列，施工总包（Hensel Phelps、Messer、AECOM Hunt、Whiting-Turner）只进供应链关系，不计为设备商。
- **主要证据源**：机场董事会合同审批与授标意向公告（TPA、PHL）、厂商项目案例页（Daifuku、Pteris、Beumer、Vanderlande）、ENR 项目 Key Players 表、FAA 旅客设施费文件、市政府采购单。
- **剩余 19 条的成因**：① TSA 联邦统一采购的旅客 CT/AIT 型号不逐机场公开；② 机场董事会只批总包合同，设备分包在总包内部，不进入公共招标库；③ 规划期项目（AUS Concourse B、DAL LEAP、STL CTP）尚未授标。
- **MDW 与 MSY** 仍是设备层最薄弱的两家：芝加哥采购门户 Contracts 模块返回 HTTP 400，新奥尔良采购走 BRASS 门户（需注册），两家机场的董事会合同附件均未上线。


## 视觉规范（v0.5.0 起：日间主题）

平台为**日间（light）**主题，配色全部取自 CIMC | Pteris 标识，深色仅用于文字与地图边界：

| 用途 | 色值 | 说明 |
| --- | --- | --- |
| 页面底 / 地图海洋 | `#f3f9fb` | 极浅青灰，避免纯白刺眼 |
| 顶栏 / 面板 / 卡片 | `#ffffff` / `#f6fafb` | 白 + 浅色分层 |
| 主强调（图表线、选中态、链接） | `#0b7f96` | 标识波浪青 `#0085a1` 压深，保证浅底对比 |
| 次强调（地图高亮国、图例） | `#b4d7e6` | CIMC 蓝的淡色版 |
| 地图陆地 | `#e1edf3` | 与海洋区分 |
| 高亮 / 在建状态 | `#a8b400` | 标识黄绿 `#dbde0f` 压深（浅底上原色不可读） |
| 已核实徽标 | `#0f9a7a` | 青绿 |
| 待核实徽标 | `#6b8fa3` | 蓝灰，降低存在感 |
| 正文三级 | `#10282f` / `#4a6672` / `#7d95a0` | 深青灰阶 |

标识文件 `assets/img/logo-pteris.png` 出现在顶栏（34px，白底上直接融入）、启动遮罩（46px）、数据说明弹窗（24px）。顶栏底边保留 2px 品牌渐变线（青 → 黄绿 → 青）。

**信息面板宽度**：`clamp(560px, 66vw, 1180px)`——1600px 屏下约 1056px，占屏宽 2/3，地图让出剩余宽度并自动重算视野（ResizeObserver 监听容器宽度变化）。窗口变窄时面板按比例收缩，地图不会被压没。

改色只需改 `assets/css/style.css` 的 `:root`；地图与图表色值集中在 `assets/js/app.js` 的 `colorOf()`、`activeRegions()`、`render()` 与 `assets/js/panel.js` 的图表配置。

## 7. 图片来源与许可

机场实景图来自 Wikimedia Commons，均为可再使用的许可（CC BY / CC BY-SA / Public Domain）。具体文件页与作者见各机场 `photo_credit` 字段。对外发布或商用前，请按对应许可完成署名。

代码与数据结构：内部项目，未指定开源许可。

---

## 8. 已知限制 / 下一步

- **BHS 供应商公开度低**：美国机场极少主动披露 BHS 集成商，建议通过业主招标公告、厂商案例页、分包许可（building permit）三条线补齐
- **旅检设备**：TSA 统一采购，机场层面通常只有通道数可查
- **航站楼年份**：部分老航站楼缺乏公开档案，已统一标 `pending`
- 下一步：接入大福情报库（SQLite）自动同步供应链条目；增加「机会评分」与「供应商在位地图」视图；扩展到中东、中亚、东南亚机场

---

## 9. 版本

| 版本 | 日期 | 内容 |
| --- | --- | --- |
| 0.1.0 | 2026-12-14 | 首批 10 个美国机场；全球→大洲→国家→机场四级钻取；信息页七大板块 |
| 0.2.0 | 2026-12-14 | 完成一轮公开来源核实：BHS 供应商、安检设备、航站楼年份、官方客流、扩建计划；BHS 表改为卡片并附来源链接 |
| 0.3.0 | 2026-12-14 | 按 CIMC｜Pteris 标识重塑配色（深蓝 + 深青 + 黄绿）；顶栏/遮罩/弹窗加入标识；航站楼清单卡片化 |
| 0.4.0 | 2026-12-14 | 信息面板加宽（460→720px，按屏宽四档自适应），图表加高、航站楼清单双列，缓解内容堆叠 |
| 0.5.0 | 2026-12-14 | 切换为日间主题（白底 + 品牌青/蓝/黄绿）；面板宽度改为 66vw 自适应，地图随容器重算视野；修复机场标签在浅底不可读 |
| 0.6.0 | 2026-12-14 | 第三轮核实：补齐 PHL/SLC/BNA/TPA/AUS/MDW/DAL/STL/HOU 设备与供应链；待核实条目 39→19 |
| 0.7.0 | 2026-12-15 | 第四轮核实：新增 MDW Jervis B. Webb、BNA Arora、MSY BNP；修正 BNA/MDW 时间口径；链接巡检与失效链接替换 |
| 0.8.0 | 2026-12-16 | 10 个机场各配一张航站楼平面示意图（SVG，含指廊/登机口/陆侧设施/跑道构型小图），信息页新增 03c 区块，点击全屏放大 |
| 0.9.3 | 2026-12-16 | 平面图加引线与功能区标签（值机/安检），并在对照说明中逐条写明「清单第 N 项＝图上哪一块」；说明官方矢量数据将主楼与指廊合并为一个轮廓，无法按建筑体块分别着色 |
| 0.9.2 | 2026-12-16 | 平面图与 03b 航站楼清单对齐：补出 MDW C 指廊、BNA 主航站楼、SLC 出发大厅；PHL A-West 拆分为 1/2 两段与清单合并口径对应；HOU/AUS/BNA 增加「与上表对照」说明 |
| 0.9.1 | 2026-12-16 | 平面图增加航站楼/指廊标识牌（白底描边方框 + 中文命名），自动避让图例与跑道小图；HOU/AUS 按登机口区间补标 |
| 0.9.0 | 2026-12-16 | 平面图重做：7 场改用官方交互地图矢量数据重绘，STL 用官方 PDF 楼层图，TPA/DAL 按官方资料重绘；统一 1500×940 版式、字号与跑道小图；03c 支持双图并排 |
