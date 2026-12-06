# 数学工坊 · math atelier

一个**完全离线**、双击就能打开的数学学习站点。为一个很久没用数学、但工程能力很强的汽车软件工程师而写：从「为什么可以这样做」出发，用几何直觉建立图像，用严格的证明建立信任，最后落回车上的具体问题。

打开方式：**双击根目录的 `index.html`**。不需要服务器、不需要联网、不需要安装任何东西。

---

## 现在有什么

| 位置 | 内容 | 状态 |
|---|---|---|
| `index.html` | 起点：这门课在读什么、怎么用、主线是什么 | ✅ |
| `diagnostic/index.html` | 24 题诊断，8 领域 × 3 难度，生成八边形地形图与返修清单 | ✅ |
| `units/u01.html` | 逻辑、量词与证明 | ✅ |
| `units/u02.html` | 集合、映射与函数 | ✅ |
| `units/u03.html` | 极限：无穷小的严格化 | ✅ |
| `units/u04.html` | 导数：变化率的几何学 | ✅ |
| `units/u05.html` | 积分：累积与面积 | ✅ |
| `units/u06.html` | 微积分基本定理与级数（含欧拉公式、傅里叶直觉） | ✅ |
| `units/u07.html` | 线性代数 I：向量与矩阵 | ✅ |
| `units/u08.html` | 线性代数 II：特征值 | ✅ |
| `units/u09.html` | 概率论：不确定性的语言 | ✅ |
| `units/u10.html` | 随机变量与统计推断 | ✅ |
| `units/u11.html` | 最小二乘与最优化 | ✅ |
| `units/u12.html` | 微分方程与系统 | ✅ |
| `units/u13.html` | 拉普拉斯变换与频率 | ✅ |
| `units/u14.html` | 复分析：美的极点 | ✅ |
| `units/u15.html` | 离散数学与图论 | ✅ |
| `units/u16.html` | 信息论与编码 | ✅ |
| `units/u17.html` | 数值方法与计算思维 | ✅ |
| `units/u18.html` | 综合项目：从数学到车 | ✅ |
| `units/u19.html` | 专题：卡尔曼滤波——不确定性的最优合成 | ✅ |
| `units/u20.html` | 专题：CAN 与实时系统的数学——调度、抖动与排队 | ✅ |
| `docs/roadmap.html` | 32 周路线图：八阶段、三主线、书目、里程碑自检 | ✅ |
| `docs/cheatsheet.html` | 一页纸公式速查 | ✅ |
| `docs/glossary.html` | 记号与术语表、工程符号的数学翻译 | ✅ |
| `docs/log.html` | 学习日志与错题本模板 | ✅ |
| `progress/index.html` | 我的进度：完成度、自测、诊断雷达图、下一步 | ✅ |

每个单元都是一篇 1–2 万字的长文，含：概念动机 → 严格定义/定理（带证明）→ 至少 2 张可自解释的 SVG 图 → 一个「美在哪」的段落 → 一个真实的汽车工程场景 → 一个可直接运行的 Python 实验 → A/B/C 三级习题（带折叠解答）→ 3 道自测 → 一页速查。

---

## 目录结构

```
math/
├─ index.html                 起点
├─ diagnostic/index.html      诊断测验
├─ progress/index.html        我的进度
├─ units/u01..u08.html        单元正文
├─ docs/
│  ├─ roadmap.md / .html      路线图（md 是源，html 由脚本生成）
│  ├─ cheatsheet.md / .html   速查表
│  ├─ glossary.md / .html     记号表
│  ├─ log.md / .html          学习日志模板
│  ├─ authoring.md            写作契约（内部规范，给扩展内容用）
│  ├─ u03-u06-spec.md         微积分主干规范（内部）
│  └─ u07-u08-spec.md         线性代数主干规范（内部）
├─ system/                    引擎与工具
│  ├─ theme.css               设计系统（排版、配色、组件）
│  ├─ mj.js                   极简 TeX → MathML 排版引擎（离线）
│  ├─ plot.js                 声明式 SVG 作图（离线）
│  ├─ md.js                   轻量 Markdown 渲染器
│  ├─ course.js               课程目录数据（导航与进度页共用）
│  ├─ shell.js                页面外壳：导航、面包屑、页内目录、自测交互、进度
│  ├─ check-page.js           单页自检（标签、公式、图、内容要素）
│  ├─ lint-all.js             全站静态自检
│  ├─ smoke.js                全站浏览器冒烟测试（JS 错误、公式、图、导航）
│  ├─ linkcheck.js            静态链接检查（HTML 里的 href）
│  ├─ linkcheck-runtime.js    运行时链接检查（把 shell.js 生成的导航也算上）
│  ├─ cdp.js                  用 Edge DevTools 协议做交互验收与截图
│  ├─ mkdocs.js               md → html 预渲染（生成 docs/*.html）
│  ├─ escape-math.js          转义公式里的 < 与 >（防止浏览器误当标签）
│  ├─ fix-blockmath.js        把 <p>$$…$$</p> 改写成 TeX 脚本块
│  ├─ add-objectives.js       给单元插入「学完你应该能……」自评清单
│  ├─ fix-course.js           修复 course.js 引用路径
│  └─ mj.test.js              公式引擎单元测试
└─ labs/                      实验与截图（可随时清空）
```

---

## 设计上的几个决定

**为什么用 MathML 而不是 KaTeX/MathJax？** 因为完全离线、零依赖。`mj.js` 把常用的 LaTeX 子集编译成浏览器原生的 MathML，Chromium/Edge 109+ 与 Firefox 原生支持，字体用系统的 Cambria Math，渲染质量足够讲课。代价是不支持 `\label`、`\newcommand`、TikZ 之类的宏——这些在本课程里也用不到。

**为什么图是 JSON 而不是手写 SVG？** 写作时只需要声明"画这条曲线、这个箭头、这个标注"，`plot.js` 负责坐标映射、刻度、网格、图例、剪裁。这让 60 多张图保持统一的视觉语言，并且不会因为手写路径算错坐标而画歪。

**为什么每页都要 `course.js`？** 导航、上下页、进度页共用同一份课程目录。新增单元时只改 `system/course.js` 一处。

**为什么文档用 md 写、再用脚本生成 html？** 因为浏览器出于安全策略不允许 `file://` 页面读取本地其他文件（XHR 会被拦），所以运行时加载 md 不可靠。预渲染成静态 HTML 是唯一能"双击就开"的方案。改完 md 后运行：

```powershell
node system/mkdocs.js
```

**为什么 `progress` 页只读 localStorage？** 没有账号、没有后端、没有隐私问题。清除浏览器数据会丢记录，所以重要进度建议同时记进 `docs/log.md`。

---

## 给未来的自己（或维护者）：怎么加一个新单元

1. 在 `docs/authoring.md` 里确认写作规范（页面骨架、可用 CSS 类、公式语法、图 JSON 格式）。
2. 复制 `units/u08.html` 做骨架，改 `data-page` 为 `u09`。
3. 在 `system/course.js` 里把 `u09` 的 `soon: true` 去掉。
4. 写完运行：

```powershell
node system/check-page.js units/u09.html
node system/lint-all.js
```

5. 用浏览器打开确认：公式、图、折叠解答、自测交互都正常。

**自检脚本会检查什么**：标签开闭配对、脚本顺序、`data-page`、`$` 成对、每条公式能否被引擎渲染、图的 JSON 是否合法与表达式是否可计算、是否引用了外部资源、是否有裸露的 LaTeX 命令、以及内容要素（定理/美感块/应用块/习题/自测/图）是否齐备。

**已知的坑**：
- 公式里的 `\\` 是换行，不要写成 `\\\\`（自检会报）。
- `$` 不能放进 `<code>` 里期望渲染（不会渲染，也不应渲染）。
- 图的 `text` 系列必须写成 `{"text":[x,y,"文字"], "color":"..."}`，选项和坐标**同级**，不能塞进数组里。
- 表格单元格里的 `|` 要转义或用 `\lvert/\rvert`（Markdown 文档里）。
- 浏览器的 MathML 字体：Windows 上优先用 Cambria Math；如果系统没有，会退回 Times New Roman，依然可读但字重偏轻。

---

## 工具链（本机路径）

| 工具 | 路径 |
|---|---|
| Node | `C:\Users\XPG\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe` |
| Python（含 numpy / pandas / Pillow） | `C:\Users\XPG\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\python\python.exe` |
| 浏览器（截图/交互验收） | `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe` |

**没有** matplotlib / scipy / sympy，且本机**无法联网安装**。所以书里的实验一律用纯 numpy；需要图时用 SVG。

---

## 最后一句

这套材料不是"课程"，是一张**可以反复回来的地图**。第一次读不懂的地方，标个记，往前走；三个单元之后回头，它通常会自己变简单——不是因为记住了，而是因为你在别处已经见过它的另一种样子。

那种"原来它们是同一件事"的瞬间，就是这套材料全部想给你的东西。
