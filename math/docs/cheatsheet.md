# 数学工坊 · 一页纸数学速查表

> **用途**：给"忘光了的人"考前急救、评审前抱佛脚、写标定报告时查一个公式。不求系统，只求**看到问题能立刻找到那一行**。
>
> **三条急救原则**：
> 1. **先看量纲，再看公式。** 单位不对，公式一定错。
> 2. **记不住就现场推。** 泰勒展开、$e^{i\theta}=\cos\theta+i\sin\theta$、微积分基本定理，这三个母公式能推出这张表的一半。
> 3. **只看"什么时候用"那一列。** 公式是死的，触发条件是活的。

---

## 0. 考前 10 分钟：先扫这 12 条

1. $\sin^2\theta+\cos^2\theta=1$，$e^{i\theta}=\cos\theta+i\sin\theta$ —— 三角与复数的总开关。
2. $(a\pm b)^2=a^2\pm2ab+b^2$，$a^2-b^2=(a-b)(a+b)$ —— 一切配方与因式分解的起点。
3. 二次求根 $x=\dfrac{-b\pm\sqrt{b^2-4ac}}{2a}$，判别式 $\Delta=b^2-4ac$ 定实根个数。
4. 导数：$(x^n)'=nx^{n-1}$，$(e^x)'=e^x$，$(\ln x)'=1/x$，$(\sin x)'=\cos x$，$(\cos x)'=-\sin x$；复合函数用链式 $f'(g(x))g'(x)$。
5. 积分：$\int x^n\,\mathrm{d}x=\dfrac{x^{n+1}}{n+1}$（$n\ne-1$），$\int\frac{\mathrm{d}x}{x}=\ln\lvert x\rvert$，分部积分 $\int u\,\mathrm{d}v=uv-\int v\,\mathrm{d}u$。
6. 微积分基本定理：$\dfrac{\mathrm{d}}{\mathrm{d}x}\int_a^x f(t)\,\mathrm{d}t=f(x)$，$\int_a^b f'(x)\,\mathrm{d}x=f(b)-f(a)$。
7. 泰勒：$e^x=1+x+\dfrac{x^2}{2!}+\cdots$，$\sin x=x-\dfrac{x^3}{3!}+\cdots$，$\ln(1+x)=x-\dfrac{x^2}{2}+\cdots$。
8. 极限：$\lim_{x\to0}\dfrac{\sin x}{x}=1$，$\lim_{x\to0}\dfrac{e^x-1}{x}=1$，$\lim_{n\to\infty}\left(1+\dfrac1n\right)^n=e$。
9. 矩阵：$\det(AB)=\det A\det B$，$(AB)^{-1}=B^{-1}A^{-1}$，$\operatorname{rank}A+\operatorname{nullity}A=n$。
10. 特征值：$\det(A-\lambda I)=0$；$\operatorname{tr}A=\sum\lambda_i$，$\det A=\prod\lambda_i$。
11. 贝叶斯：$P(A\mid B)=\dfrac{P(B\mid A)P(A)}{P(B)}$；全概率 $P(B)=\sum_i P(B\mid A_i)P(A_i)$。
12. 大 O：$\log n\ll n\ll n\log n\ll n^2\ll 2^n\ll n!$；FFT 是 $O(n\log n)$，解线性方程组是 $O(n^3)$。

---

## 1. 代数恒等式与因式分解（algebraic identities & factorization）

| 名称 | 公式 | 什么时候用 |
|---|---|---|
| 平方差 | $a^2-b^2=(a-b)(a+b)$ | 见到两个平方相减，先拆成和与差 |
| 完全平方 | $(a\pm b)^2=a^2\pm2ab+b^2$ | 配方、求最值、整理根号内的式子 |
| 立方和 / 差 | $a^3\pm b^3=(a\pm b)(a^2\mp ab+b^2)$ | 三次多项式因式分解，注意交叉项符号相反 |
| 二项立方 | $(a\pm b)^3=a^3\pm3a^2b+3ab^2\pm b^3$ | 小量展开、一阶灵敏度估计 |
| 三项平方 | $(a+b+c)^2=a^2+b^2+c^2+2ab+2bc+2ca$ | 展开误差项、方差展开 |
| 幂差通式 | $a^n-b^n=(a-b)(a^{n-1}+a^{n-2}b+\cdots+b^{n-1})$ | 证明整除性、等比数列求和 |
| 三次对称式 | $a^3+b^3+c^3-3abc=(a+b+c)(a^2+b^2+c^2-ab-bc-ca)$ | 对称多项式分解、判定三数相等 |
| 二次求根 | $x=\dfrac{-b\pm\sqrt{b^2-4ac}}{2a}$ | 一切二次方程；$\Delta=b^2-4ac$ 定实根个数 |
| 韦达定理 | $x_1+x_2=-\dfrac{b}{a}$，$x_1x_2=\dfrac{c}{a}$ | 不解方程求根的对称式、构造方程 |
| 配方法 | $ax^2+bx+c=a\left(x+\dfrac{b}{2a}\right)^2+\dfrac{4ac-b^2}{4a}$ | 求最值、判断正定、把二次型化成标准形 |
| 均值不等式 | $\dfrac{a+b}{2}\ge\sqrt{ab}$（$a,b\ge0$） | 估上界、证明最值、算几何平均 |
| 柯西–施瓦茨 | $\left(\sum a_ib_i\right)^2\le\left(\sum a_i^2\right)\left(\sum b_i^2\right)$ | 证明内积上界、最小二乘的几何基础 |
| 伯努利不等式 | $(1+x)^n\ge1+nx$（$x\ge-1$，$n\ge1$） | 估计增益、复利、迭代放大的上界 |
| 二项式定理 | $(a+b)^n=\sum_{k=0}^{n}\binom{n}{k}a^{n-k}b^k$ | 展开、算组合和、二项分布 |

---

## 2. 指数与对数（exponential & logarithm）

| 名称 | 公式 | 什么时候用 |
|---|---|---|
| 同底相乘 | $a^m a^n=a^{m+n}$ | 合并量纲、单位换算、化简乘积 |
| 幂的幂 | $(a^m)^n=a^{mn}$ | 复合增长、嵌套单位换算 |
| 负指数与分数指数 | $a^{-n}=\dfrac{1}{a^n}$，$a^{m/n}=\sqrt[n]{a^m}$ | 把根式写成幂，方便求导与比较阶 |
| 零次幂 | $a^0=1$（$a\ne0$） | 边界条件、归一化、空乘积 |
| 积的对数 | $\log(xy)=\log x+\log y$ | 把乘法变加法：对数坐标、dB 换算 |
| 商与幂的对数 | $\log\dfrac{x}{y}=\log x-\log y$，$\log x^p=p\log x$ | 解指数方程、把幂次拉下来 |
| 换底公式 | $\log_a b=\dfrac{\ln b}{\ln a}$ | 计算器只有 $\ln$ 与 $\lg$ 时 |
| 反函数关系 | $a^{\log_a x}=x$，$\log_a a^x=x$ | 解方程、验证化简 |
| 自然指数 | $e=\lim_{n\to\infty}\left(1+\dfrac1n\right)^n\approx2.71828$ | 连续复利、指数增长 / 衰减模型 |
| 小量近似 | $\ln(1+x)\approx x-\dfrac{x^2}{2}$，$e^x\approx1+x+\dfrac{x^2}{2}$ | 误差分析、一阶灵敏度、小信号线性化 |
| 分贝 | $L=20\log_{10}\dfrac{V_2}{V_1}=10\log_{10}\dfrac{P_2}{P_1}$ | EMC 辐射、信噪比、滤波器衰减 |

> 提醒：$\ln$ 是自然对数（底 $e$），$\lg$ 是常用对数（底 10），$\log_2$ 在信息论里专指底 2。混用是考试第一杀手。

---

## 3. 三角恒等式（trigonometric identities）

### 3.1 基本关系与特殊值

| 名称 | 公式 | 什么时候用 |
|---|---|---|
| 勾股恒等式 | $\sin^2\theta+\cos^2\theta=1$ | 已知一个求另一个；化简根式 |
| 正割与余割 | $1+\tan^2\theta=\sec^2\theta$，$1+\cot^2\theta=\csc^2\theta$ | 积分里出现 $\sec^2$ 时的换元 |
| 商关系 | $\tan\theta=\dfrac{\sin\theta}{\cos\theta}$，$\cot\theta=\dfrac{\cos\theta}{\sin\theta}$ | 统一成 $\sin,\cos$ 再化简 |
| 奇偶性 | $\sin(-\theta)=-\sin\theta$，$\cos(-\theta)=\cos\theta$ | 判断积分是否为零、傅里叶系数化简 |
| 周期 | $\sin,\cos$ 周期 $2\pi$；$\tan$ 周期 $\pi$ | 采样、混叠、频域分析 |

| 角度 | $0$ | $\dfrac{\pi}{6}$ | $\dfrac{\pi}{4}$ | $\dfrac{\pi}{3}$ | $\dfrac{\pi}{2}$ |
|---|---|---|---|---|---|
| $\sin$ | $0$ | $\dfrac12$ | $\dfrac{\sqrt2}{2}$ | $\dfrac{\sqrt3}{2}$ | $1$ |
| $\cos$ | $1$ | $\dfrac{\sqrt3}{2}$ | $\dfrac{\sqrt2}{2}$ | $\dfrac12$ | $0$ |
| $\tan$ | $0$ | $\dfrac{\sqrt3}{3}$ | $1$ | $\sqrt3$ | 不存在 |

### 3.2 和角与差角

| 名称 | 公式 | 什么时候用 |
|---|---|---|
| 正弦和差 | $\sin(A\pm B)=\sin A\cos B\pm\cos A\sin B$ | 展开相位差、两信号叠加 |
| 余弦和差 | $\cos(A\pm B)=\cos A\cos B\mp\sin A\sin B$ | 旋转矩阵推导、坐标变换 |
| 正切和差 | $\tan(A\pm B)=\dfrac{\tan A\pm\tan B}{1\mp\tan A\tan B}$ | 斜率合成、角度叠加 |

### 3.3 倍角、半角与降幂

| 名称 | 公式 | 什么时候用 |
|---|---|---|
| 正弦倍角 | $\sin2A=2\sin A\cos A$ | 把乘积化成单频，便于积分与频谱分析 |
| 余弦倍角 | $\cos2A=\cos^2A-\sin^2A=2\cos^2A-1=1-2\sin^2A$ | 三选一，看你要消掉 $\sin$ 还是 $\cos$ |
| 正切倍角 | $\tan2A=\dfrac{2\tan A}{1-\tan^2A}$ | 角度加倍、斜率迭代 |
| 降幂 | $\sin^2A=\dfrac{1-\cos2A}{2}$，$\cos^2A=\dfrac{1+\cos2A}{2}$ | 积分 $\int\sin^2$、$\int\cos^2$ 的必用公式 |
| 半角 | $\tan\dfrac{A}{2}=\dfrac{\sin A}{1+\cos A}=\dfrac{1-\cos A}{\sin A}$ | 积分换元（万能代换）$t=\tan\frac{x}{2}$ |

### 3.4 和差化积与积化和差

| 名称 | 公式 | 什么时候用 |
|---|---|---|
| 正弦和 | $\sin A+\sin B=2\sin\dfrac{A+B}{2}\cos\dfrac{A-B}{2}$ | 两同频信号叠加、拍频分析 |
| 正弦差 | $\sin A-\sin B=2\cos\dfrac{A+B}{2}\sin\dfrac{A-B}{2}$ | 差分信号、共模抑制 |
| 余弦和 | $\cos A+\cos B=2\cos\dfrac{A+B}{2}\cos\dfrac{A-B}{2}$ | 载波合成、干涉 |
| 余弦差 | $\cos A-\cos B=-2\sin\dfrac{A+B}{2}\sin\dfrac{A-B}{2}$ | 注意负号，最容易错 |
| 积化和差 | $\sin A\cos B=\dfrac12\left[\sin(A+B)+\sin(A-B)\right]$ | 把乘积拆成两个频率，做频谱搬移 |
| 积化和差 | $\cos A\cos B=\dfrac12\left[\cos(A+B)+\cos(A-B)\right]$ | 调制（AM）的数学核心 |
| 积化和差 | $\sin A\sin B=\dfrac12\left[\cos(A-B)-\cos(A+B)\right]$ | 正交解调、相干检测 |

### 3.5 辅助角与欧拉公式

| 名称 | 公式 | 什么时候用 |
|---|---|---|
| 辅助角 | $A\sin\theta+B\cos\theta=R\sin(\theta+\varphi)$，$R=\sqrt{A^2+B^2}$，$\tan\varphi=\dfrac{B}{A}$ | 把两个正交分量合成一个幅相；交流稳态分析 |
| 欧拉公式 | $e^{i\theta}=\cos\theta+i\sin\theta$ | 旋转、相位、所有三角恒等式的母公式 |
| 欧拉反解 | $\cos\theta=\dfrac{e^{i\theta}+e^{-i\theta}}{2}$，$\sin\theta=\dfrac{e^{i\theta}-e^{-i\theta}}{2i}$ | 把三角积分变成指数积分 |
| 最美恒等式 | $e^{i\pi}+1=0$ | 记住它：旋转半圈回到原点，顺便把 $e,i,\pi,1,0$ 串起来 |

---

## 4. 数列求和（series summation）

| 名称 | 公式 | 什么时候用 |
|---|---|---|
| 等差数列 | $a_n=a_1+(n-1)d$，$S_n=\dfrac{n(a_1+a_n)}{2}$ | 线性增长的累积（里程、时间片） |
| 等比数列 | $S_n=a_1\dfrac{1-r^n}{1-r}$（$r\ne1$） | 指数增长 / 衰减的累积 |
| 无穷等比 | $\sum_{k=0}^{\infty}ar^k=\dfrac{a}{1-r}$（$\lvert r\rvert<1$） | 几何级数、IIR 滤波器的稳态增益 |
| 自然数和 | $\sum_{k=1}^{n}k=\dfrac{n(n+1)}{2}$ | 两两比较的次数、三角阵规模 |
| 平方和 | $\sum_{k=1}^{n}k^2=\dfrac{n(n+1)(2n+1)}{6}$ | 能量、方差、最小二乘的中间量 |
| 立方和 | $\sum_{k=1}^{n}k^3=\left[\dfrac{n(n+1)}{2}\right]^2$ | 递推式求解、积分近似 |
| 裂项 | $\dfrac{1}{k(k+1)}=\dfrac1k-\dfrac1{k+1}$ | 分式求和，中间项全部消掉 |
| 裂项求和 | $\sum_{k=1}^{n}\dfrac{1}{k(k+1)}=\dfrac{n}{n+1}$ | 概率、级数收敛的典型例子 |
| 巴塞尔问题 | $\sum_{k=1}^{\infty}\dfrac{1}{k^2}=\dfrac{\pi^2}{6}$ | 判断收敛、傅里叶级数的副产品 |
| 指数级数 | $\sum_{k=0}^{\infty}\dfrac{1}{k!}=e$ | 泊松分布归一化、$e$ 的定义 |
| 交错调和 | $\sum_{k=1}^{\infty}\dfrac{(-1)^{k+1}}{k}=\ln2$ | 交错级数、条件收敛的例子 |
| 二项式和 | $\sum_{k=0}^{n}\binom{n}{k}=2^n$ | 子集计数、状态空间规模 |
| 加权二项式 | $\sum_{k=1}^{n}k\binom{n}{k}=n2^{n-1}$ | 二项分布的期望 |
| 调和数 | $H_n=\sum_{k=1}^{n}\dfrac1k\approx\ln n+\gamma$ | 平均查找长度、随机算法的期望 |

---

## 5. 导数表（derivative table）

| 名称 | 公式 | 什么时候用 |
|---|---|---|
| 常数 | $(C)'=0$ | 找极值前的第一件事 |
| 幂函数 | $(x^n)'=nx^{n-1}$ | 多项式求导的全部基础 |
| 指数 | $(e^x)'=e^x$，$(a^x)'=a^x\ln a$ | 增长 / 衰减模型、RC 响应 |
| 对数 | $(\ln x)'=\dfrac1x$，$(\log_a x)'=\dfrac{1}{x\ln a}$ | 相对变化率、灵敏度分析 |
| 正弦余弦 | $(\sin x)'=\cos x$，$(\cos x)'=-\sin x$ | 振动、相位、交流量 |
| 正切 | $(\tan x)'=\sec^2x=\dfrac{1}{\cos^2x}$ | 斜率、角度变换 |
| 反正弦 | $(\arcsin x)'=\dfrac{1}{\sqrt{1-x^2}}$ | 角度求解、小角度近似 |
| 反正切 | $(\arctan x)'=\dfrac{1}{1+x^2}$ | 相位计算、$\mathrm{atan2}$ 的局部斜率 |
| 双曲 | $(\sinh x)'=\cosh x$，$(\cosh x)'=\sinh x$ | 悬链线、指数衰减的组合 |
| 乘积法则 | $(uv)'=u'v+uv'$ | 两个随变量变化的量相乘时 |
| 商法则 | $\left(\dfrac{u}{v}\right)'=\dfrac{u'v-uv'}{v^2}$ | 比值型指标（效率、负载率） |
| 链式法则 | $\big(f(g(x))\big)'=f'(g(x))\,g'(x)$ | 复合系统、单位换算、参数化 |
| 反函数 | $(f^{-1})'(y)=\dfrac{1}{f'(x)}$，$y=f(x)$ | 反查表的灵敏度 |
| 隐函数 | $F(x,y)=0\Rightarrow\dfrac{\mathrm{d}y}{\mathrm{d}x}=-\dfrac{F_x}{F_y}$ | 约束曲线、等值线 |
| 高阶导 | $(x^n)^{(n)}=n!$，$(e^{ax})^{(n)}=a^ne^{ax}$ | 泰勒系数、微分方程的解 |
| 极值判据 | $f'(x_0)=0$ 且 $f''(x_0)>0$ 为极小，$f''(x_0)<0$ 为极大 | 最优化、标定曲线的最优点 |

---

## 6. 积分表（integral table，常用 20 个，附 2 个补充）

| 编号 | 公式 | 什么时候用 |
|---|---|---|
| 1 | $\int x^n\,\mathrm{d}x=\dfrac{x^{n+1}}{n+1}+C$（$n\ne-1$） | 多项式积分的第一反应 |
| 2 | $\int\dfrac{\mathrm{d}x}{x}=\ln\lvert x\rvert+C$ | 出现 $1/x$ 时；注意绝对值 |
| 3 | $\int e^x\,\mathrm{d}x=e^x+C$，$\int a^x\,\mathrm{d}x=\dfrac{a^x}{\ln a}+C$ | 指数增长 / 衰减的累积 |
| 4 | $\int\sin x\,\mathrm{d}x=-\cos x+C$ | 振动量的积分（位移 ↔ 速度） |
| 5 | $\int\cos x\,\mathrm{d}x=\sin x+C$ | 同上，注意符号 |
| 6 | $\int\sec^2x\,\mathrm{d}x=\tan x+C$ | 斜率型被积函数 |
| 7 | $\int\csc^2x\,\mathrm{d}x=-\cot x+C$ | 三角换元后的收尾 |
| 8 | $\int\tan x\,\mathrm{d}x=-\ln\lvert\cos x\rvert+C$ | 对数型结果，注意定义域 |
| 9 | $\int\cot x\,\mathrm{d}x=\ln\lvert\sin x\rvert+C$ | 同上 |
| 10 | $\int\sec x\,\mathrm{d}x=\ln\lvert\sec x+\tan x\rvert+C$ | 积分表里最该背的一行 |
| 11 | $\int\csc x\,\mathrm{d}x=\ln\left\lvert\tan\dfrac{x}{2}\right\rvert+C$ | 与 $\sec$ 对称记忆 |
| 12 | $\int\dfrac{\mathrm{d}x}{1+x^2}=\arctan x+C$ | 相位、角度、$\pi$ 的来源 |
| 13 | $\int\dfrac{\mathrm{d}x}{\sqrt{1-x^2}}=\arcsin x+C$ | 圆弧、角度反解 |
| 14 | $\int\dfrac{\mathrm{d}x}{a^2+x^2}=\dfrac1a\arctan\dfrac{x}{a}+C$ | 二阶系统的频率响应积分 |
| 15 | $\int\dfrac{\mathrm{d}x}{\sqrt{a^2-x^2}}=\arcsin\dfrac{x}{a}+C$ | 圆、椭圆弧长 |
| 16 | $\int\ln x\,\mathrm{d}x=x\ln x-x+C$ | 分部积分的标准范例 |
| 17 | $\int x e^{ax}\,\mathrm{d}x=e^{ax}\left(\dfrac{x}{a}-\dfrac{1}{a^2}\right)+C$ | 一阶矩、拉普拉斯变换的导数性质 |
| 18 | $\int e^{ax}\sin bx\,\mathrm{d}x=\dfrac{e^{ax}(a\sin bx-b\cos bx)}{a^2+b^2}+C$ | 阻尼振荡的响应 |
| 19 | $\int e^{ax}\cos bx\,\mathrm{d}x=\dfrac{e^{ax}(a\cos bx+b\sin bx)}{a^2+b^2}+C$ | 同上，配套使用 |
| 20 | $\int\dfrac{\mathrm{d}x}{x^2-a^2}=\dfrac{1}{2a}\ln\left\lvert\dfrac{x-a}{x+a}\right\rvert+C$ | 部分分式、双曲代换 |
| 21 | $\int\sqrt{a^2-x^2}\,\mathrm{d}x=\dfrac{x}{2}\sqrt{a^2-x^2}+\dfrac{a^2}{2}\arcsin\dfrac{x}{a}+C$ | 圆面积、有效值计算 |
| 22 | $\int_{-\infty}^{\infty}e^{-x^2}\,\mathrm{d}x=\sqrt{\pi}$ | 高斯积分，概率归一化的根 |

**三个积分技巧**（比背表更重要）：

- **换元**：$\int f(g(x))g'(x)\,\mathrm{d}x=\int f(u)\,\mathrm{d}u$。看到"内层函数的导数也在旁边"就换元。
- **分部**：$\int u\,\mathrm{d}v=uv-\int v\,\mathrm{d}u$。口诀"反对幂指三"：反三角、对数、幂、指数、三角，排在前面的取作 $u$。
- **部分分式**：真分式先拆成 $\dfrac{A}{x-a}+\dfrac{B}{x-b}$ 再逐项积分。分母有重根就多拆一层。

---

## 7. 泰勒展开（Taylor expansion，8 个常用）

| 函数 | 展开式 | 什么时候用 |
|---|---|---|
| $e^x$ | $1+x+\dfrac{x^2}{2!}+\dfrac{x^3}{3!}+\cdots$（全实数收敛） | 一切"小量"近似的母公式 |
| $\sin x$ | $x-\dfrac{x^3}{3!}+\dfrac{x^5}{5!}-\cdots$ | 小角度近似 $\sin x\approx x$；判断奇偶阶误差 |
| $\cos x$ | $1-\dfrac{x^2}{2!}+\dfrac{x^4}{4!}-\cdots$ | 小角度 $\cos x\approx1-\dfrac{x^2}{2}$；能量近似 |
| $\ln(1+x)$ | $x-\dfrac{x^2}{2}+\dfrac{x^3}{3}-\cdots$（$\lvert x\rvert<1$） | 对数灵敏度、增长率、信息量近似 |
| $(1+x)^\alpha$ | $1+\alpha x+\dfrac{\alpha(\alpha-1)}{2}x^2+\cdots$ | 平方根、幂律、几何修正 |
| $\dfrac{1}{1-x}$ | $1+x+x^2+x^3+\cdots$（$\lvert x\rvert<1$） | 几何级数、IIR 传递函数展开 |
| $\tan x$ | $x+\dfrac{x^3}{3}+\dfrac{2x^5}{15}+\cdots$ | 小角度下 $\tan x\approx x$，与 $\sin$ 的差是三阶 |
| $\arctan x$ | $x-\dfrac{x^3}{3}+\dfrac{x^5}{5}-\cdots$ | 相位线性化、$\pi$ 的级数计算 |

**带余项的形式**（判断近似够不够用）：
$$f(x)=\sum_{k=0}^{n}\frac{f^{(k)}(0)}{k!}x^k+R_n(x),\qquad R_n(x)=\frac{f^{(n+1)}(\xi)}{(n+1)!}x^{n+1},\ \xi\in(0,x).$$

**五个必须条件反射的近似**：$\sin x\approx x$，$\cos x\approx1-\dfrac{x^2}{2}$，$e^x\approx1+x$，$\ln(1+x)\approx x$，$\sqrt{1+x}\approx1+\dfrac{x}{2}$。全部在 $x\to0$ 时成立，误差分别是 $O(x^3)$、$O(x^4)$、$O(x^2)$、$O(x^2)$、$O(x^2)$。

---

## 8. 常用极限（common limits）

| 极限 | 结果 | 什么时候用 |
|---|---|---|
| $\lim_{x\to0}\dfrac{\sin x}{x}$ | $1$ | 小角度近似、$\sin$ 的导数 |
| $\lim_{x\to0}\dfrac{1-\cos x}{x^2}$ | $\dfrac12$ | 二阶小量、能量与方差 |
| $\lim_{x\to0}\dfrac{\tan x}{x}$ | $1$ | 与 $\sin x$ 同阶，差是三阶 |
| $\lim_{x\to0}\dfrac{\arcsin x}{x}$ | $1$ | 角度反解、小信号 |
| $\lim_{x\to0}\dfrac{e^x-1}{x}$ | $1$ | 指数的小量线性化 |
| $\lim_{x\to0}\dfrac{a^x-1}{x}$ | $\ln a$ | 任意底的指数增长率 |
| $\lim_{x\to0}\dfrac{\ln(1+x)}{x}$ | $1$ | 对数灵敏度、增长率 |
| $\lim_{x\to0}(1+x)^{1/x}$ | $e$ | 连续复利、指数定义 |
| $\lim_{n\to\infty}\left(1+\dfrac1n\right)^n$ | $e$ | 复利、离散到连续的过渡 |
| $\lim_{x\to\infty}\left(1+\dfrac ax\right)^x$ | $e^a$ | 规模放大的极限行为 |
| $\lim_{x\to0^+}x\ln x$ | $0$ | 熵的极限（$0\ln0=0$） |
| $\lim_{x\to\infty}\dfrac{\ln x}{x}$ | $0$ | 对数增长慢于任何幂 |
| $\lim_{x\to\infty}\dfrac{x^n}{e^x}$ | $0$ | 指数压制多项式 |
| $\lim_{n\to\infty}\sqrt[n]{n}$ | $1$ | 复杂度的根号检验 |
| $\lim_{n\to\infty}\dfrac{n!}{\sqrt{2\pi n}\,(n/e)^n}$ | $1$ | 斯特林公式，估阶乘与熵 |

**洛必达法则**：若 $\lim\dfrac{f}{g}$ 是 $\dfrac00$ 或 $\dfrac{\infty}{\infty}$，且 $g'$ 在去心邻域内不为零，则 $\lim\dfrac{f}{g}=\lim\dfrac{f'}{g'}$（右侧存在时）。用之前先确认"确实是未定式"，这是最常见的误用。

---

## 9. 矩阵运算与行列式（matrix operations & determinants）

$$A=\begin{pmatrix}a&b\\c&d\end{pmatrix},\qquad \det A=ad-bc,\qquad A^{-1}=\frac{1}{ad-bc}\begin{pmatrix}d&-b\\-c&a\end{pmatrix}.$$

| 名称 | 公式 / 性质 | 什么时候用 |
|---|---|---|
| 乘法结合律 | $(AB)C=A(BC)$ | 多级变换串联、状态递推 |
| 不可交换 | 一般 $AB\ne BA$ | 旋转与缩放的顺序不能换；协方差传播要小心 |
| 转置 | $(AB)^{\mathsf T}=B^{\mathsf T}A^{\mathsf T}$ | 求梯度、最小二乘的正规方程 |
| 逆 | $(AB)^{-1}=B^{-1}A^{-1}$ | 解方程组、去掉已知变换 |
| 行列式乘法 | $\det(AB)=\det A\cdot\det B$ | 判断复合变换是否退化 |
| 转置行列式 | $\det(A^{\mathsf T})=\det A$ | 行与列的地位对称 |
| 数乘行列式 | $\det(cA)=c^n\det A$（$n$ 阶） | 归一化、缩放对体积的影响 |
| 三角阵 | 上 / 下三角阵的行列式等于对角元之积 | 高斯消元后直接读答案 |
| 行变换 | 交换两行变号；某行乘 $c$ 则行列式乘 $c$；某行加另一行的倍数不变 | 手算行列式、判秩 |
| 可逆的等价说法 | $\det A\ne0$ $\Leftrightarrow$ 满秩 $\Leftrightarrow$ 列线性无关 $\Leftrightarrow$ 零空间只有零向量 | 判断解是否存在、是否唯一 |
| 秩–零化度 | $\operatorname{rank}A+\operatorname{nullity}A=n$（$n$ 为列数） | 自由度计数、约束与未知数配平 |
| 秩的不等式 | $\operatorname{rank}(AB)\le\min(\operatorname{rank}A,\operatorname{rank}B)$ | 串联系统的信息损失 |
| 迹 | $\operatorname{tr}(AB)=\operatorname{tr}(BA)$ | 特征值之和、能量恒等式 |
| 分块对角 | $\det\big(\operatorname{diag}(A,B)\big)=\det A\cdot\det B$ | 解耦系统、独立子系统 |
| 正交矩阵 | $Q^{\mathsf T}Q=I$，$\det Q=\pm1$，$\lVert Q\mathbf{x}\rVert=\lVert\mathbf{x}\rVert$ | 旋转、坐标变换、FFT 的核 |

---

## 10. 特征值性质（eigenvalues）

$$\det(A-\lambda I)=\lambda^2-(\operatorname{tr}A)\lambda+\det A=0\quad(n=2).$$

| 名称 | 公式 / 性质 | 什么时候用 |
|---|---|---|
| 定义 | $A\mathbf{v}=\lambda\mathbf{v}$，$\mathbf{v}\ne\mathbf{0}$ | 找"只被拉伸、不被转弯"的方向 |
| 特征多项式 | $\det(A-\lambda I)=0$ | 手算特征值；$n$ 阶就是 $n$ 次方程 |
| 迹与行列式 | $\operatorname{tr}A=\sum_i\lambda_i$，$\det A=\prod_i\lambda_i$ | 快速验算特征值算得对不对 |
| 相似不变 | $A\sim B$（$B=P^{-1}AP$）$\Rightarrow$ 特征值相同 | 换坐标不改变谱；选好基能把矩阵变简单 |
| 对角化 | $A=PDP^{-1}$，$A^k=PD^kP^{-1}$ | 矩阵幂、离散递推、马尔可夫链 |
| 可对角化的充分条件 | $n$ 个互不相同的特征值 | 判定能否解耦；重根要另查特征向量个数 |
| 对称矩阵 | 实对称 $\Rightarrow$ $A=Q\Lambda Q^{\mathsf T}$，特征向量正交 | 主成分、模态分析、二次型标准化 |
| 正定 | $A$ 正定 $\Leftrightarrow$ 所有 $\lambda_i>0$ $\Leftrightarrow$ $\mathbf{x}^{\mathsf T}A\mathbf{x}>0$（$\mathbf{x}\ne\mathbf{0}$） | 凸性判定、最小二乘的正规方程可解性 |
| 逆与平移 | $A^{-1}$ 的特征值是 $1/\lambda$；$A+cI$ 的是 $\lambda+c$；$cA$ 的是 $c\lambda$ | 快速推出变体矩阵的谱 |
| 凯莱–哈密顿 | $p(A)=0$（$p$ 是特征多项式） | 把高次矩阵幂降阶、求逆的另一种算法 |
| 谱半径 | $\rho(A)=\max_i\lvert\lambda_i\rvert$ | 迭代法收敛性、离散系统稳定性 |
| 稳定性判据 | 连续系统 $\dot{\mathbf{x}}=A\mathbf{x}$ 稳定 $\Leftrightarrow$ 所有 $\operatorname{Re}\lambda_i<0$；离散系统稳定 $\Leftrightarrow$ 所有 $\lvert\lambda_i\rvert<1$ | 状态空间、滤波器、控制回路 |
| 二阶系统 | $\lambda=\dfrac{\operatorname{tr}A\pm\sqrt{(\operatorname{tr}A)^2-4\det A}}{2}$ | 手判二阶系统的振荡 / 单调 |
| 奇异值分解 | $A=U\Sigma V^{\mathsf T}$，$\kappa(A)=\dfrac{\sigma_{\max}}{\sigma_{\min}}$ | 降维、压缩、病态判断 |

---

## 11. 向量：点积与叉积（dot product & cross product）

$$\mathbf{a}\times\mathbf{b}=\begin{vmatrix}\mathbf{i}&\mathbf{j}&\mathbf{k}\\a_1&a_2&a_3\\b_1&b_2&b_3\end{vmatrix}=\big(a_2b_3-a_3b_2,\ a_3b_1-a_1b_3,\ a_1b_2-a_2b_1\big).$$

| 名称 | 公式 | 什么时候用 |
|---|---|---|
| 点积（代数） | $\mathbf{a}\cdot\mathbf{b}=\sum_i a_ib_i$ | 算投影、算相似度、算功率 |
| 点积（几何） | $\mathbf{a}\cdot\mathbf{b}=\lVert\mathbf{a}\rVert\lVert\mathbf{b}\rVert\cos\theta$ | 由内积反求夹角 |
| 夹角 | $\cos\theta=\dfrac{\mathbf{a}\cdot\mathbf{b}}{\lVert\mathbf{a}\rVert\lVert\mathbf{b}\rVert}$ | 方向一致性、相位差 |
| 垂直判据 | $\mathbf{a}\perp\mathbf{b}\Leftrightarrow\mathbf{a}\cdot\mathbf{b}=0$ | 正交基、最小二乘的残差条件 |
| 平行判据 | $\mathbf{a}\parallel\mathbf{b}\Leftrightarrow\mathbf{a}\times\mathbf{b}=\mathbf{0}$ | 共线检测、退化判断 |
| 投影 | $\operatorname{proj}_{\mathbf{b}}\mathbf{a}=\dfrac{\mathbf{a}\cdot\mathbf{b}}{\mathbf{b}\cdot\mathbf{b}}\mathbf{b}$ | 分解、降维、最小二乘 |
| 叉积模长 | $\lVert\mathbf{a}\times\mathbf{b}\rVert=\lVert\mathbf{a}\rVert\lVert\mathbf{b}\rVert\sin\theta$ | 平行四边形面积、力矩大小 |
| 叉积方向 | 右手定则，$\mathbf{a}\times\mathbf{b}$ 垂直于两者 | 法向量、角速度、坐标系 |
| 混合积 | $\mathbf{a}\cdot(\mathbf{b}\times\mathbf{c})$ = 平行六面体体积 | 体积、共面判定（为零即共面） |
| 范数 | $\lVert\mathbf{x}\rVert_2=\sqrt{\sum x_i^2}$；$\lVert\mathbf{x}\rVert_1=\sum\lvert x_i\rvert$；$\lVert\mathbf{x}\rVert_\infty=\max_i\lvert x_i\rvert$ | 误差度量、正则化、最坏情况 |
| 三角不等式 | $\lVert\mathbf{a}+\mathbf{b}\rVert\le\lVert\mathbf{a}\rVert+\lVert\mathbf{b}\rVert$ | 误差传播、收敛性证明 |
| 正交分解 | $\mathbf{a}=\operatorname{proj}_{\mathbf{b}}\mathbf{a}+(\mathbf{a}-\operatorname{proj}_{\mathbf{b}}\mathbf{a})$，两部分垂直 | 一切"最佳近似"的几何来源 |

---

## 12. 概率公式（probability formulas）

| 名称 | 公式 | 什么时候用 |
|---|---|---|
| 补事件 | $P(A^{\mathrm c})=1-P(A)$ | "至少一次"类问题反过来算 |
| 加法公式 | $P(A\cup B)=P(A)+P(B)-P(A\cap B)$ | 两个失效模式至少发生一个 |
| 条件概率 | $P(A\mid B)=\dfrac{P(A\cap B)}{P(B)}$ | 已知信息后更新概率 |
| 独立 | $P(A\cap B)=P(A)P(B)$ | 独立失效假设（注意：这是很强的假设） |
| 全概率公式 | $P(B)=\sum_i P(B\mid A_i)P(A_i)$，$\{A_i\}$ 是划分 | 分场景加权：好路 / 坏路、晴天 / 雨天 |
| 贝叶斯定理 | $P(A\mid B)=\dfrac{P(B\mid A)P(A)}{P(B)}$ | 由"检出"反推"真故障"；DTC 后验 |
| 期望的线性 | $E[aX+bY+c]=aE[X]+bE[Y]+c$ | 不需要独立性，最常用的一条 |
| 方差平移缩放 | $\operatorname{Var}(aX+b)=a^2\operatorname{Var}(X)$ | 单位换算、增益对噪声的影响 |
| 方差公式 | $\operatorname{Var}(X)=E[X^2]-\big(E[X]\big)^2$ | 手算方差最快的路径 |
| 和的方差 | $\operatorname{Var}(X+Y)=\operatorname{Var}X+\operatorname{Var}Y+2\operatorname{Cov}(X,Y)$ | 误差合成；独立时交叉项为零 |
| 协方差 | $\operatorname{Cov}(X,Y)=E[XY]-E[X]E[Y]$ | 相关性、卡尔曼滤波的 $P$ 矩阵 |
| 相关系数 | $\rho=\dfrac{\operatorname{Cov}(X,Y)}{\sigma_X\sigma_Y}\in[-1,1]$ | 线性相关强度（不代表因果） |
| 全期望公式 | $E[X]=E\big[E[X\mid Y]\big]$ | 分层求期望，避免直接积分 |
| 无意识统计学家 | $E[g(X)]=\int g(x)f(x)\,\mathrm{d}x$ | 求 $E[X^2]$、$E[e^{aX}]$ 等 |
| 马尔可夫不等式 | $P(X\ge a)\le\dfrac{E[X]}{a}$（$X\ge0$） | 只有均值时的粗略上界 |
| 切比雪夫不等式 | $P\big(\lvert X-\mu\rvert\ge k\sigma\big)\le\dfrac{1}{k^2}$ | 只有均值方差时的保守估计 |
| 大数定律 | $\bar{X}_n\xrightarrow{P}\mu$ | 蒙特卡洛、平均滤波为何有效 |
| 中心极限定理 | $\dfrac{\bar{X}_n-\mu}{\sigma/\sqrt n}\Rightarrow\mathcal{N}(0,1)$ | 样本均值的置信区间、六西格玛 |
| 样本均值的方差 | $\operatorname{Var}(\bar{X}_n)=\dfrac{\sigma^2}{n}$ | 估"多采几个点能准多少" |

---

## 13. 常见分布（common distributions）

| 分布 | 概率质量 / 密度 | 均值 | 方差 | 什么时候用 |
|---|---|---|---|---|
| 伯努利 $B(1,p)$ | $P(X=1)=p$，$P(X=0)=1-p$ | $p$ | $p(1-p)$ | 单次成败：一次诊断是否触发 |
| 二项 $B(n,p)$ | $P(X=k)=\binom nk p^k(1-p)^{n-k}$ | $np$ | $np(1-p)$ | $n$ 次独立试验的成功计数：一批车的故障台数 |
| 泊松 $P(\lambda)$ | $P(X=k)=\dfrac{\lambda^k e^{-\lambda}}{k!}$ | $\lambda$ | $\lambda$ | 单位时间 / 里程的稀有事件：每小时误报数 |
| 几何 $G(p)$ | $P(X=k)=(1-p)^{k-1}p$ | $\dfrac1p$ | $\dfrac{1-p}{p^2}$ | 首次成功前的次数：首次故障的里程 |
| 均匀 $U(a,b)$ | $f(x)=\dfrac{1}{b-a}$，$x\in[a,b]$ | $\dfrac{a+b}{2}$ | $\dfrac{(b-a)^2}{12}$ | 只知道范围、无偏好：量化误差、舍入 |
| 指数 $E(\lambda)$ | $f(t)=\lambda e^{-\lambda t}$，$t\ge0$ | $\dfrac1\lambda$ | $\dfrac{1}{\lambda^2}$ | 无记忆等待：元件寿命、报文间隔 |
| 正态 $N(\mu,\sigma^2)$ | $f(x)=\dfrac{1}{\sqrt{2\pi}\sigma}e^{-\frac{(x-\mu)^2}{2\sigma^2}}$ | $\mu$ | $\sigma^2$ | 大量独立小误差的叠加：测量噪声、CLT 的极限 |

> 三个常用的正态尾概率：$P(\lvert Z\rvert\le1)=0.683$，$P(\lvert Z\rvert\le2)=0.954$，$P(\lvert Z\rvert\le3)=0.997$。$1.96$ 对应双侧 $95\%$，$2.576$ 对应双侧 $99\%$。

---

## 14. 傅里叶与拉普拉斯变换对（Fourier & Laplace transform pairs）

### 14.1 拉普拉斯变换（单边，$t\ge0$）

$$\mathcal{L}\{f\}(s)=\int_0^{\infty}f(t)e^{-st}\,\mathrm{d}t.$$

| $f(t)$ | $F(s)$ | 什么时候用 |
|---|---|---|
| $\delta(t)$ | $1$ | 冲激响应 = 传递函数本身 |
| $u(t)$（单位阶跃） | $\dfrac1s$ | 阶跃响应的输入 |
| $t$ | $\dfrac{1}{s^2}$ | 斜坡输入、积分器 |
| $t^n$ | $\dfrac{n!}{s^{n+1}}$ | 多项式输入、高阶积分 |
| $e^{-at}$ | $\dfrac{1}{s+a}$ | 一阶系统的自然响应 |
| $\sin\omega t$ | $\dfrac{\omega}{s^2+\omega^2}$ | 振荡、正弦激励 |
| $\cos\omega t$ | $\dfrac{s}{s^2+\omega^2}$ | 同上，相位差 $\pi/2$ |
| $e^{-at}\sin bt$ | $\dfrac{b}{(s+a)^2+b^2}$ | 欠阻尼二阶系统的响应 |
| $e^{-at}\cos bt$ | $\dfrac{s+a}{(s+a)^2+b^2}$ | 同上 |
| $t\,e^{-at}$ | $\dfrac{1}{(s+a)^2}$ | 临界阻尼、重根 |

| 性质 | 公式 | 什么时候用 |
|---|---|---|
| 线性 | $\mathcal{L}\{af+bg\}=aF+bG$ | 分解复杂输入 |
| 微分 | $\mathcal{L}\{f'\}=sF(s)-f(0)$ | 把微分方程变成代数方程 |
| 二阶微分 | $\mathcal{L}\{f''\}=s^2F(s)-sf(0)-f'(0)$ | 机械 / 电路二阶系统 |
| 积分 | $\mathcal{L}\left\{\int_0^t f\right\}=\dfrac{F(s)}{s}$ | 积分器、累积量 |
| 频移 | $\mathcal{L}\{e^{at}f(t)\}=F(s-a)$ | 阻尼、调制 |
| 延迟 | $\mathcal{L}\{f(t-a)u(t-a)\}=e^{-as}F(s)$ | 传输延迟、计算延时 |
| 卷积 | $\mathcal{L}\{f*g\}=F(s)G(s)$ | 串联系统 = 传递函数相乘 |
| 初值定理 | $\lim_{s\to\infty}sF(s)=f(0^+)$ | 验算变换对不对 |
| 终值定理 | $\lim_{s\to0}sF(s)=\lim_{t\to\infty}f(t)$（极点全在左半平面） | 稳态误差、稳态增益 |
| 稳定性 | 极点实部 $<0$ 稳定；$=0$ 临界；$>0$ 发散 | 判闭环、整定 PID |

### 14.2 傅里叶变换与采样

$$F(\omega)=\int_{-\infty}^{\infty}f(t)e^{-i\omega t}\,\mathrm{d}t,\qquad f(t)=\frac{1}{2\pi}\int_{-\infty}^{\infty}F(\omega)e^{i\omega t}\,\mathrm{d}\omega.$$

| 名称 | 公式 | 什么时候用 |
|---|---|---|
| 双边指数 | $e^{-a\lvert t\rvert}\leftrightarrow\dfrac{2a}{a^2+\omega^2}$ | 洛伦兹线型、阻尼振子谱 |
| 单边指数 | $e^{-at}u(t)\leftrightarrow\dfrac{1}{a+i\omega}$ | 一阶低通、RC 电路 |
| 高斯 | $e^{-\frac{t^2}{2\sigma^2}}\leftrightarrow\sigma\sqrt{2\pi}\,e^{-\frac{\sigma^2\omega^2}{2}}$ | 高斯脉冲、不确定性原理 |
| 微分 | $\mathcal{F}\{f'\}=i\omega F(\omega)$ | 微分方程在频域变乘法 |
| 帕塞瓦尔 | $\int\lvert f(t)\rvert^2\,\mathrm{d}t=\dfrac{1}{2\pi}\int\lvert F(\omega)\rvert^2\,\mathrm{d}\omega$ | 时域能量 = 频域能量 |
| DFT | $X_k=\sum_{n=0}^{N-1}x_n e^{-2\pi ikn/N}$ | 有限长采样序列的频谱（FFT 算的就是它） |
| IDFT | $x_n=\dfrac1N\sum_{k=0}^{N-1}X_k e^{2\pi ikn/N}$ | 从频谱重建信号 |
| 采样定理 | $f_s>2f_{\max}$ | 防混叠；$f_s$ 至少是最高频率的两倍 |
| 频率分辨率 | $\Delta f=\dfrac{f_s}{N}=\dfrac{1}{N\Delta t}$ | 决定"能不能把两个峰分开" |
| 栅栏效应 | 频率不在 $k\Delta f$ 上会泄漏 | 加窗（Hann / Hamming）抑制旁瓣 |

---

## 15. 大 O 记号（big-O notation）

| 记号 | 定义 | 什么时候用 |
|---|---|---|
| $f=O(g)$ | 存在 $C>0$，当 $n$ 足够大时 $\lvert f(n)\rvert\le C\lvert g(n)\rvert$ | 只要上界：最坏情况复杂度 |
| $f=\Omega(g)$ | 存在 $c>0$，当 $n$ 足够大时 $\lvert f(n)\rvert\ge c\lvert g(n)\rvert$ | 只要下界：问题至少多难 |
| $f=\Theta(g)$ | 同时有上界与下界，同阶 | 精确刻画：快排平均 $O(n\log n)$ 且 $\Omega(n\log n)$ |
| $f=o(g)$ | $\lim_{n\to\infty}\dfrac{f}{g}=0$ | 严格更低阶：$\log n=o(n)$ |
| 常见层级 | $1\ll\log n\ll\sqrt n\ll n\ll n\log n\ll n^2\ll n^3\ll 2^n\ll n!$ | 判断"换个算法还有没有意义" |
| 斯特林 | $\log(n!)=\Theta(n\log n)$ | 排列、熵、信息量的估算 |
| 主定理 | $T(n)=aT(n/b)+f(n)$：与 $n^{\log_b a}$ 比大小，取大者，相等时多乘 $\log n$ | 分治算法的复杂度 |
| 二分查找 | $O(\log n)$ | 有序标定表反查 |
| 归并 / 堆排序 | $O(n\log n)$ | 处理一批采样点 |
| 解线性方程组 | $O(n^3)$（稠密） | 最小二乘、状态估计的算力预算 |
| 矩阵乘法 | $O(n^3)$（朴素），Strassen $O(n^{2.807})$ | 卡尔曼滤波的 $P$ 传播 |
| FFT | $O(N\log N)$ | 雷达、音频、振动分析 |
| 图搜索 | BFS / DFS $O(V+E)$；Dijkstra $O((V+E)\log V)$ | 依赖图、拓扑排序、最短路 |

---

## 16. 常数、单位与易错清单（constants, units & pitfalls）

| 常数 | 近似值 | 什么时候用 |
|---|---|---|
| $e$ | $2.718\,281\,828$ | 指数增长、连续复利 |
| $\pi$ | $3.141\,592\,654$ | 圆、角频率、傅里叶 |
| $\ln2$ | $0.693\,147$ | 半衰期、$-3\ \text{dB}$ 带宽 |
| $\ln10$ | $2.302\,585$ | 换底、dB 与自然对数互化 |
| $\log_{10}2$ | $0.301\,030$ | 比特与十进制位数的换算 |
| $\sqrt2$ | $1.414\,214$ | 有效值（RMS）等于峰值除以 $\sqrt2$ |
| $\dfrac{1}{\sqrt{2\pi}}$ | $0.398\,942$ | 正态密度的峰值系数 |
| $\gamma$（欧拉–马歇罗尼） | $0.577\,216$ | 调和数 $H_n\approx\ln n+\gamma$ |
| $e^{-1}$ | $0.367\,879$ | 一阶系统时间常数处的衰减 |

| 换算 | 关系 | 什么时候用 |
|---|---|---|
| 车速 | $1\ \text{km/h}=\dfrac{1}{3.6}\ \text{m/s}\approx0.2778\ \text{m/s}$ | 车速与制动距离、加速度 |
| 重力 | $1\,g=9.80665\ \text{m/s}^2$ | 加速度计、冲击 |
| 时间 | $1\ \text{ms}=10^{-3}\ \text{s}$ | 任务周期、CAN 帧时间 |
| 分贝 | 电压比 $20\log_{10}\dfrac{V_2}{V_1}$，功率比 $10\log_{10}\dfrac{P_2}{P_1}$；$-3\ \text{dB}$ 约为功率减半、电压降到 $0.707$ | 滤波器带宽、EMC |
| 温度 | $T(\text{K})=T(^\circ\text{C})+273.15$ | 传感器、半导体 |

**十个最常见的错误**（每条都真实发生过）：

1. 量词顺序反了：把 $\forall\varepsilon\exists\delta$ 写成 $\exists\delta\forall\varepsilon$。
2. 把逆命题当原命题：$p\to q$ 成立不代表 $q\to p$ 成立。
3. $\sqrt{a^2}=\lvert a\rvert$，不是 $a$。
4. $(a+b)^2\ne a^2+b^2$；$\dfrac{1}{a+b}\ne\dfrac1a+\dfrac1b$。
5. $\log(x+y)\ne\log x+\log y$（对的是 $\log(xy)$）。
6. 矩阵乘法不可交换；$A^2\ne AA^{\mathsf T}$。
7. $\det(A+B)\ne\det A+\det B$；但 $\det(AB)=\det A\det B$ 是对的。
8. $P(A\mid B)\ne P(B\mid A)$——"检出阳性"不等于"真患病"。
9. $\operatorname{Var}(X+Y)=\operatorname{Var}X+\operatorname{Var}Y$ 只在协方差为零时成立。
10. 三角函数的自变量是弧度；$\sin(30^\circ)=\dfrac12$ 但 $\sin(30)\approx-0.988$。

---

> **最后一条**：这张表只能救急，不能代替理解。真正让你在评审桌上站得住的，是第 0 节那句话——**看见结构**。公式会忘，结构不会。

