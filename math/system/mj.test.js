// 自检：node system/mj.test.js
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const src = fs.readFileSync(path.join(__dirname, 'mj.js'), 'utf8');
const sandbox = { console };
sandbox.window = sandbox;
vm.createContext(sandbox);
vm.runInContext(src, sandbox);
const MJ = sandbox.MJ;

const tests = [
  ['e^{i\\pi}+1=0'],
  ['\\int_0^1 x^2\\,dx=\\frac{1}{3}'],
  ['\\frac{\\partial u}{\\partial t}=\\alpha\\nabla^2 u'],
  ['\\sum_{k=1}^{n} k = \\frac{n(n+1)}{2}'],
  ['A=\\begin{pmatrix}1&2\\\\3&4\\end{pmatrix}'],
  ['f(x)=\\begin{cases}1,&x>0\\\\0,&x\\le 0\\end{cases}'],
  ["\\lim_{h\\to 0}\\frac{f(x+h)-f(x)}{h}=f'(x)"],
  ['\\mathbb{R}^n\\to\\mathbb{R}^m'],
  ['\\sqrt[3]{x}'],
  ['\\left(\\frac{a}{b}\\right)^2'],
  ['\\begin{aligned} a&=b+c\\\\ &=d \\end{aligned}'],
  ['\\mathbf{v}=\\boldsymbol{\\omega}\\times\\mathbf{r}'],
  ['x\\in\\mathbb{R},\\quad |x|<1'],
  ['\\det(A-\\lambda I)=0'],
  ['P(A\\mid B)=\\frac{P(B\\mid A)P(A)}{P(B)}'],
  ['\\langle u,v\\rangle=\\sum_i u_i v_i'],
  ['\\mathcal{L}\\{f\\}(s)=\\int_0^\\infty e^{-st}f(t)\\,dt'],
  ['\\frac{\\mathrm{d}}{\\mathrm{d}t}\\begin{bmatrix}x\\\\v\\end{bmatrix}=\\begin{bmatrix}0&1\\\\-\\omega^2&-2\\zeta\\omega\\end{bmatrix}\\begin{bmatrix}x\\\\v\\end{bmatrix}'],
  ['\\nabla\\cdot\\mathbf{E}=\\frac{\\rho}{\\varepsilon_0}'],
  ['x_{n+1}=x_n-\\frac{f(x_n)}{f\'(x_n)}'],
  ['\\log_2 8 = 3'],
  ['\\overline{z}=a-bi'],
  ['\\|x\\|_2^2=\\sum x_i^2'],
  ['\\binom{n}{k}=\\frac{n!}{k!(n-k)!}'],
  ['\\text{车速 } v = 120\\ \\text{km/h}'],
  ['\\hat{x}_{k|k}= \\hat{x}_{k|k-1}+K_k(z_k-H\\hat{x}_{k|k-1})'],
  ['\\int_{-\\infty}^{\\infty} e^{-x^2}\\,dx = \\sqrt{\\pi}'],
  ['\\operatorname{rank}(A)+\\operatorname{nullity}(A)=n'],
  ['\\tilde{f}(\\omega)=\\int_{-\\infty}^{\\infty} f(t)e^{-i\\omega t}\\,dt'],
  ['10^{-9}\\ \\text{s} \\quad \\mu s'],
];

let fail = 0;
for (const [t] of tests) {
  const out = MJ.tex(t, { display: true });
  const wrapped = out.includes('<math') && !out.includes('⚠');
  // 检查是否有未被解析的裸反斜杠命令（说明命令名被当字母拆开）
  const leaked = />[a-z]*\\[a-zA-Z]/.test(out);
  if (!wrapped || leaked) { fail++; console.log('FAIL ' + t + '\n  ' + out + '\n'); }
  else console.log('ok   ' + t);
}
console.log('\n' + (tests.length - fail) + '/' + tests.length + ' passed');
console.log('\nSAMPLE:\n' + MJ.tex('\\sum_{k=1}^{n} k = \\frac{n(n+1)}{2}', { display: true }));
