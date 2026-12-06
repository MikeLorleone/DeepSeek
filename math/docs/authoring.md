# 写作与实现规范（供所有单元的作者遵守）

这份文档是「数学工坊」的内容生产契约。**你的页面必须能直接用浏览器打开（file://），不依赖任何网络资源。**

---

## 0. 项目与读者

项目：`F:\Deepseek\math` —— 一套离线可用的、为**在职汽车软件工程师**重建数学的课程站点。

读者画像（非常重要，请始终以他为中心写作）：

- 电子信息硕士毕业，汽车应用软件开发工程师（HMI / 诊断 / 通信 / ADAS 相关）。
- 已经很久没系统用数学，基础符号与套路大量遗忘，但**逻辑能力、工程抽象能力很强**。
- 他的目标有三层：① 系统重建数学知识；② **感受到数学的美感**；③ **能解决实际问题**。
- 他明确选中的兴趣点：几何直觉可视化、漂亮的证明与结构、用数学精确解决现实问题、统一联系。
- 他明确想补的：控制理论（PID / 状态空间 / 稳定性）、线性代数与优化（最小二乘 / 标定 / 拟合）、离散数学（图论 / 状态机 / 验证）、以及"基础忘了，想从根上重建"。

因此：

- 不要写成百科词条。写成**一个耐心的、懂工程的朋友在给你讲**。
- 每个概念都要回答三个问题：**它从哪来（动机）→ 它精确地是什么（定义/定理）→ 它为什么美 / 有什么用（洞察与应用）**。
- 绝不跳过"为什么这一步可以这样做"。工程出身的读者最受不了"显然可得"。

---

## 1. 语言与文风

- 正文用**中文**，专业术语首次出现时附英文，例如：特征值（eigenvalue）。
- 用「我们」，像在演算纸上一起推。可以用短句、设问、反例、"停下来想一想"。
- 禁止空洞抒情。美感必须由**具体的东西**承载：一个恒等式、一个对称性、一次"两种算法算同一件事"的对偶。
- 禁止使用「赋能」「底层逻辑」「闭环」「颗粒度」这类词（工程黑话只用于真实工程场景，且要有具体名词）。
- 数字、单位、公式要具体。例：不说"性能提升明显"，说"CAN 负载率从 38% 降到 22%"。

## 2. 每个单元的推荐骨架（可微调，但要有全部要素）

1. **开场钩子**（`.lede` 后的两三段）：一个具体问题或反直觉现象，让读者想知道答案。
2. **核心洞见**（`.block.idea`）：用一两句话说清这个单元真正在讲的一件事。
3. **概念展开**：定义（`.theorem`）、例子、反例（`.block.warn`）。
4. **一个漂亮的证明或结构**（`.block.beauty`）：带完整证明（`.proof`），并在末尾点明"美在哪"。
5. **可视化**：至少 1 个 SVG 图（`script.plot`）。优先做"能看见"的：斜率=切线、面积=累积、变换=网格拉伸、向量=箭头。
6. **统一联系**：和前后单元、其他领域连起来（`.block.note` 或正文）。
7. **汽车工程中的它**（`.block.app`）：真实、具体、可信的场景。
8. **动手实验**（`.block.ex`，标题写 `LAB`）：用 Python（numpy 已装）做一个小实验，给出可直接运行的代码与预期结果；没有 Python 也能读。
9. **习题**：`.exer`，A/B/C 三级各 2–3 题，每题给 `<details>` 解答。
10. **自测**：2–3 道 `.quiz` 选择题。
11. **一页速查**：本单元公式/结论的清单（表格或列表）。
12. **下一站**：一两句预告，连接下一单元。

篇幅：**每个单元 12,000–25,000 个汉字级别的内容量**（含公式与代码）。宁可深，不要广而浅。

## 3. 页面模板（复制即用）

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>单元标题 · 数学工坊</title>
<link rel="stylesheet" href="../system/theme.css">
</head>
<body>
<main id="doc" data-page="u01" data-root="../">

<h1>...</h1>
<p class="lede">...</p>

<h2><span class="num">1</span>小节标题</h2>
...

</main>
<script src="../system/mj.js"></script>
<script src="../system/plot.js"></script>
<script src="../system/shell.js"></script>
</body>
</html>
```

- `data-page` 必须是目录里登记的 id（如 `u01`），否则导航高亮与上下页会错。
- 三个 script 的顺序不能变，`shell.js` 必须最后。
- 不要写内联 `<style>`（除非是极小的一次性调整），不要引入外部 CSS/JS/字体/图片。
- 不要用 `<img src="http...">`。图一律用 SVG（见下）。

## 4. 公式写法

- 行内：`$...$`，例如 `$e^{i\pi}+1=0$`。
- 块级：`$$...$$` 单独成段，或
  ```html
  <script type="text/x-tex" data-display="1">\int_0^1 x^2\,dx=\frac13</script>
  ```
- 支持的 TeX 子集：分式 `\frac`、根式 `\sqrt`/`\sqrt[n]{}`、上下标、`\sum \prod \int \iint \oint`、希腊字母、`\partial \nabla \infty`、关系符 `\le \ge \ne \approx \equiv \propto \in \subset \Rightarrow \iff`、`\begin{pmatrix}...\end{pmatrix}`、`\begin{bmatrix}`、`\begin{cases}`、`\begin{aligned}`（用 `&` 对齐、`\\` 换行）、`\mathbb{R}` `\mathbf{v}` `\mathcal{L}` `\boldsymbol`、`\overline \hat \tilde \vec`、`\text{中文}`、`\langle \rangle`、`\quad \,`。
- 注意：**不要用** `\label`、`\ref`、`\newcommand`、`\tag`、`\substack`、`\underset` 的复杂嵌套、TikZ。公式编号请写成右侧小字或不用。
- 中文放进 `\text{}` 里（`\text{当 } x\to 0` 可以）。
- 矩阵、cases 的列对齐：`\begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}`。

## 5. 作图（SVG，声明式 JSON）

```html
<div class="canvas"><script type="application/json" class="plot">
{
  "x":[-4,4], "y":[-1.5,5], "w":560, "h":340, "grid":1,
  "xlabel":"x", "ylabel":"y", "title":"可选标题",
  "series":[
    {"fn":"x^2/4", "label":"y = x²/4", "color":"indigo"},
    {"fn":"x/2", "color":"gold", "dash":1},
    {"points":[[2,1]], "mark":"dot", "color":"crimson"},
    {"arrow":[1,0,2,1], "color":"teal", "label":"Δ"},
    {"seg":[[-3,0],[3,0]], "color":"muted", "dash":1},
    {"text":[2,3,"标注文字"], "color":"ink"},
    {"rect":[-1,0,1,2], "color":"gold", "opacity":0.15}
  ]
}
</script></div>
```

- `fn` 里的变量一律写 `x`；表达式支持 `^`、`sin cos tan exp log ln sqrt abs floor`、`pi e`、隐式乘法 `2x`、`sin(2x)`。
- 参数曲线：`{"param":["cos(t)","sin(t)",0,6.283], "color":"teal"}`。
- 颜色名：`indigo gold teal crimson ink muted violet green orange`，或任意 CSS 颜色。
- 一张图只讲一件事；给 `title` 或 `text` 标注，让图能脱离正文自解释。
- 需要交互时，可以手写一小段 `<script>`（放在正文末尾）用 `PLOT.make({...})` 根据滑杆重建图；但**优先做静态图 + 两三个并列情形对比**，更可靠。

## 6. 自测题

```html
<div class="quiz" data-answer="B">
  <div class="q">题干（可含 $公式$）</div>
  <button class="opt" data-k="A"><span class="key">A</span>选项一</button>
  <button class="opt" data-k="B"><span class="key">B</span>选项二</button>
  <button class="opt" data-k="C"><span class="key">C</span>选项三</button>
  <button class="opt" data-k="D"><span class="key">D</span>选项四</button>
  <div class="fb">选对后显示的解析（必须解释为什么对，并点出错误选项的陷阱）。</div>
</div>
```

## 7. 习题

```html
<ol class="exer">
  <li><span class="lvl a">A</span> 基础题题干……
    <details><summary>提示与解答</summary><div class="body">
      完整解答，公式用 $...$。
    </div></details>
  </li>
  <li><span class="lvl b">B</span> ...
  <li><span class="lvl c">C</span> ...
</ol>
```

A = 直接套定义；B = 需要一两步推理或计算；C = 有挑战、带一点"啊哈"或工程建模。

## 8. 可用 CSS 类一览

| 类名 | 用途 |
|---|---|
| `.lede` | `<p class="lede">` 导语，紧跟 h1 |
| `.kicker` | h1 上方的小字眉题，如「第一阶段 · 第 1 单元」 |
| `.num` | h2 里的编号 `<span class="num">1</span>` |
| `.block` + `.idea` / `.beauty` / `.app` / `.warn` / `.ex` / `.note` | 彩色结构块；首个子元素用 `<div class="label"><span class="ico">◈</span>标签</div>` |
| `.theorem` | 定义/定理框，内部 `.head`（含 `<em>DEFINITION</em>`）与 `.proof`（末尾 `<span class="qed">∎</span>`） |
| `.demo` | 双栏：`.demo > .canvas` + `.demo > .readout` |
| `.cards` / `.card` | 卡片网格（`.card .n` 小标号、`h4` 标题、`p` 描述） |
| `.toc` | 页内目录 |
| `.pill` + `.gold` / `.teal` / `.indigo` | 小徽标 |
| `.eq` + `.tag` | 带右侧编号的公式行 |
| `table` | 普通表格，数字列加 `class="num"` |
| `pre > code` | 代码块 |
| `details > summary` + `.body` | 折叠 |
| `.quiz` / `.opt` / `.key` / `.fb` | 见上 |
| `.exer` / `.lvl a b c` | 见上 |

## 9. 质量红线

- **正确性第一**：定理陈述、证明、数值、代码输出都要对。写完自己验算一遍；能跑代码就跑一遍（Python 路径见下）。
- **每个 $...$ 都要能渲染**：不要写引擎不支持的宏。写完可用 `node system/mj.test.js` 参考既有写法。
- **HTML 必须闭合**：页面可以被浏览器容错，但 `</main>`、`<script>` 必须完整。
- **不要碰** 其他单元的文件、`system/` 下的文件、`index.html`、`diagnostic/index.html`（除非任务明确要求）。
- 交付前自检：`node system/check-page.js units/uXX.html`（该脚本会做基本的标签与公式检查）。

## 10. 环境

- Python（含 numpy / pandas / PIL）：
  `C:\Users\XPG\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\python\python.exe`
  没有 matplotlib / scipy / sympy，且**无法联网安装**。做数值实验请用纯 numpy；画图用 SVG。
- Node：
  `C:\Users\XPG\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe`
- 无法访问互联网。不要尝试下载任何东西。

## 11. 单元内容大纲（写作时必须覆盖）

### u01 逻辑、量词与证明
命题与真值表；蕴含 $p\to q$ 的真值为何如此（承诺的比喻）；逆否、否定、De Morgan；量词 $\forall/\exists$ 与否定；"存在唯一"；证明四法：直接、反证、逆否、归纳；常见错误（循环论证、把逆命题当原命题、量词顺序 $\forall x\exists y$ vs $\exists y\forall x$）；汽车场景：需求规格的形式化、ISO 26262 安全论证、失效模式"对所有工况存在保护"的逻辑、诊断仪 DTC 状态机的不变式。美感点：$p\to q \equiv \neg p\lor q$ 揭示"蕴含"其实是"或"的伪装；量词换序如何改变一切（$\varepsilon$-$\delta$ 的预演）。

### u02 集合、映射与函数
集合与运算、幂集、笛卡尔积、基数（可数 vs 不可数，康托对角线）；映射：单射/满射/双射、复合、逆映射；函数作为"关系"与"规则"；像与原像；等价关系与商集（为后续线性空间、模运算铺路）；汽车场景：信号值域与类型系统、状态空间的状态集划分、CAN 报文 ID 的集合与映射、标定表的定义域/值域。美感点：康托对角线证明实数的"更多"；双射 = 两个集合"一样大"，把"数数"变成"配对"。

---

## 12. 交付清单

完成后回报：
1. 文件路径。
2. 各节标题清单（便于主控汇总）。
3. 使用的图/表/代码数量。
4. 你验证过的数值或代码结论（列出你实际跑过的命令与输出摘要）。
5. 任何不确定或简化处理的地方。
