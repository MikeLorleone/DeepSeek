/* ==========================================================================
   mj.js — 极简 TeX → MathML 排版引擎（离线，无依赖）
   支持作者常用的 LaTeX 子集，利用浏览器原生 MathML 渲染。
   用法：
     MJ.tex('\\int_0^1 x^2\\,dx', {display:true})  ->  MathML 字符串
     MJ.autoRender(document.querySelector('main'))   ->  自动渲染 $...$ / $$...$$ / \( \) / \[ \]
   在 <script type="text/x-tex" data-display="1"> 中的内容会被渲染为块级公式。
   ========================================================================== */
(function (global) {
  'use strict';

  /* ---------------- 符号表 ---------------- */
  const SYM = {
    /* 希腊字母 */
    alpha:'α', beta:'β', gamma:'γ', delta:'δ', epsilon:'ϵ', varepsilon:'ε', zeta:'ζ',
    eta:'η', theta:'θ', vartheta:'ϑ', iota:'ι', kappa:'κ', lambda:'λ', mu:'μ', nu:'ν',
    xi:'ξ', pi:'π', varpi:'ϖ', rho:'ρ', varrho:'ϱ', sigma:'σ', varsigma:'ς', tau:'τ',
    upsilon:'υ', phi:'ϕ', varphi:'φ', chi:'χ', psi:'ψ', omega:'ω',
    Gamma:'Γ', Delta:'Δ', Theta:'Θ', Lambda:'Λ', Xi:'Ξ', Pi:'Π', Sigma:'Σ',
    Upsilon:'Υ', Phi:'Φ', Psi:'Ψ', Omega:'Ω',
    /* 运算符 */
    times:'×', div:'÷', cdot:'⋅', pm:'±', mp:'∓', ast:'∗', star:'⋆', circ:'∘', bullet:'∙',
    oplus:'⊕', otimes:'⊗', odot:'⊙', cup:'∪', cap:'∩', setminus:'∖', sqcup:'⊔', sqcap:'⊓',
    wedge:'∧', vee:'∨', land:'∧', lor:'∨', neg:'¬', lnot:'¬',
    sum:'∑', prod:'∏', coprod:'∐', int:'∫', iint:'∬', iiint:'∭', oint:'∮',
    bigcup:'⋃', bigcap:'⋂', bigoplus:'⨁', bigotimes:'⨂',
    /* 关系 */
    le:'≤', leq:'≤', ge:'≥', geq:'≥', ne:'≠', neq:'≠', approx:'≈', sim:'∼', simeq:'≃',
    cong:'≅', equiv:'≡', propto:'∝', ll:'≪', gg:'≫', prec:'≺', succ:'≻',
    subset:'⊂', subseteq:'⊆', supset:'⊃', supseteq:'⊇', in:'∈', notin:'∉', ni:'∋',
    perp:'⊥', parallel:'∥', mid:'∣', nmid:'∤', models:'⊨', vdash:'⊢', dashv:'⊣',
    leftarrow:'←', rightarrow:'→', to:'→', gets:'←', leftrightarrow:'↔',
    Leftarrow:'⇐', Rightarrow:'⇒', Leftrightarrow:'⇔', implies:'⟹', impliedby:'⟸', iff:'⟺',
    mapsto:'↦', longrightarrow:'⟶', longleftarrow:'⟵', hookrightarrow:'↪', uparrow:'↑', downarrow:'↓',
    updownarrow:'↕', nearrow:'↗', searrow:'↘',
    /* 其他 */
    infty:'∞', partial:'∂', nabla:'∇', forall:'∀', exists:'∃', nexists:'∄', emptyset:'∅', varnothing:'∅',
    angle:'∠', triangle:'△', square:'□', Box:'□', diamond:'⋄', top:'⊤', bot:'⊥',
    prime:'′', ell:'ℓ', hbar:'ℏ', Re:'ℜ', Im:'ℑ', aleph:'ℵ', wp:'℘',
    ldots:'…', cdots:'⋯', vdots:'⋮', ddots:'⋱', dots:'…',
    therefore:'∴', because:'∵', checkmark:'✓', degree:'°', ellipsis:'…',
    blacksquare:'■', square:'□', Box:'□', qed:'∎', squaref:'□',
    Longleftarrow:'⟸', Longrightarrow:'⟹', Longleftrightarrow:'⟺',
    nRightarrow:'⇏', nLeftarrow:'⇍', nLeftrightarrow:'⇎',
    lesssim:'≲', gtrsim:'≳', leqq:'≦', geqq:'≧', leqslant:'⩽', geqslant:'⩾',
    nless:'≮', ngtr:'≯', nleq:'≰', ngeq:'≱', subsetneqq:'⫋', supsetneqq:'⫌',
    varnothing:'∅', complement:'∁', setminus:'∖', smallsetminus:'∖',
    lhd:'⊲', rhd:'⊳', unlhd:'⊴', unrhd:'⊵', triangleleft:'◁', triangleright:'▷',
    bigtriangleup:'△', bigtriangledown:'▽', lozenge:'◊', checkmark:'✓',
    dag:'†', ddag:'‡', S:'§', P:'¶', copyright:'©', pounds:'£', euro:'€',
    langle:'⟨', rangle:'⟩', lceil:'⌈', rceil:'⌉', lfloor:'⌊', rfloor:'⌋',
    lbrace:'{', rbrace:'}', lbrack:'[', rbrack:']', vert:'|', Vert:'‖', '|':'‖',
    backslash:'∖', colon:':', sharp:'♯', flat:'♭', natural:'♮',
    sumint:'⨋', dagger:'†', ddagger:'‡',
    /* 间距 */
    ',':'thin', ':':'med', ';':'thick', '!':'-thin', quad:'quad', qquad:'qquad', ' ':'space',
    /* 转义字符 */
    '{':'{', '}':'}', '%':'%', '&':'&', '#':'#', '_':'_', '$':'$'
  };

  /* 大号运算符：默认把上下限放在正上/正下（display 风格） */
  const BIGOP = new Set(['sum','prod','coprod','bigcup','bigcap','bigoplus','bigotimes','int','iint','iiint','oint']);

  /* 函数名（以正体渲染） */
  const FUNCS = ['sin','cos','tan','cot','sec','csc','arcsin','arccos','arctan','sinh','cosh','tanh','coth',
    'exp','log','ln','lg','det','dim','ker','deg','gcd','hom','lim','max','min','sup','inf','arg','Pr',
    'mod','bmod','tr','rank','span','diag','sgn','erf','Var','Cov'];

  const STYLE_CMDS = {
    mathbf:{variant:'bold'}, boldsymbol:{variant:'bold'}, bm:{variant:'bold'},
    mathit:{variant:'italic'}, mathrm:{variant:'normal'}, mathsf:{variant:'sans-serif'},
    mathtt:{variant:'monospace'}, mathbb:{variant:'double-struck'}, mathcal:{variant:'script'},
    mathfrak:{variant:'fraktur'}
  };

  const ACCENTS = {
    hat:'\u0302', widehat:'\u0302', bar:'\u0304', overline:'\u0304', underline:'\u0332',
    vec:'\u20D7', overrightarrow:'\u20D7', tilde:'\u0303', widetilde:'\u0303',
    dot:'\u0307', ddot:'\u0308', check:'\u030C', breve:'\u0306'
  };

  const DELIMS = {
    '(':'(', ')':')', '[':'[', ']':']', '|':'|', '.':'', '/':'/', '\\{':'{', '\\}':'}',
    langle:'⟨', rangle:'⟩', lceil:'⌈', rceil:'⌉', lfloor:'⌊', rfloor:'⌋', vert:'|', Vert:'‖',
    '\\|':'‖', lbrace:'{', rbrace:'}', uparrow:'↑', downarrow:'↓'
  };

  const SPACE_W = { thin:'0.167em', med:'0.222em', thick:'0.278em', 'space':'0.333em', quad:'1em', qquad:'2em' };

  /* ---------------- 转义 ---------------- */
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
                    .replace(/"/g, '&quot;');
  }
  function escText(s) { return esc(s).replace(/ /g, '\u00a0'); }

  /* ---------------- 词法分析 ---------------- */
  function tokenize(src) {
    const t = [];
    let i = 0;
    const n = src.length;
    while (i < n) {
      const c = src[i];
      if (c === '\\') {
        let j = i + 1;
        if (j < n && /[A-Za-z]/.test(src[j])) {
          while (j < n && /[A-Za-z]/.test(src[j])) j++;
          t.push({ t: 'cmd', v: src.slice(i + 1, j) });
          i = j;
        } else if (j < n) {
          t.push({ t: 'cmd', v: src[j] });
          i = j + 1;
        } else {
          i++;
        }
        continue;
      }
      if (c === '{' || c === '}') { t.push({ t: c }); i++; continue; }
      if (c === '^' || c === '_') { t.push({ t: c }); i++; continue; }
      if (c === '&') { t.push({ t: '&' }); i++; continue; }
      if (c === '~') { t.push({ t: 'space', w: '0.333em' }); i++; continue; }
      if (/\s/.test(c)) { i++; continue; }
      if (/[0-9]/.test(c)) {
        let j = i;
        while (j < n && /[0-9.]/.test(src[j])) j++;
        /* 处理 1,000 这类写法交给作者自行规避 */
        t.push({ t: 'num', v: src.slice(i, j) });
        i = j;
        continue;
      }
      if (/[A-Za-z]/.test(c)) { t.push({ t: 'letter', v: c }); i++; continue; }
      t.push({ t: 'char', v: c });
      i++;
    }
    return t;
  }

  /* ---------------- 语法分析：返回 AST ---------------- */
  /* 节点：{k:'seq',c:[]} {k:'sym',v} {k:'num',v} {k:'letter',v} {k:'op',v}
           {k:'group',c:[]} {k:'frac',a,b} {k:'sqrt',a,idx} {k:'script',base,sup,sub}
           {k:'bigop',v,sup,sub} {k:'func',v,sup,sub} {k:'style',variant,c}
           {k:'text',v} {k:'accent',v,c} {k:'space',w} {k:'table',rows,cols}
           {k:'fenced',left,right,c} {k:'align',rows} {k:'over',a,b} {k:'phantom',c}
           {k:'color',v,c} {k:'env',name,rows} {k:'nothing'} */
  function parse(src) {
    let toks = tokenize(src);
    let p = 0;

    function peek() { return toks[p]; }
    function next() { return toks[p++]; }
    function eat(type, val) {
      const tk = toks[p];
      if (!tk) return false;
      if (tk.t !== type) return false;
      if (val !== undefined && tk.v !== val) return false;
      p++;
      return true;
    }
    function expect(type) {
      const tk = toks[p];
      if (!tk || tk.t !== type) return null;
      p++;
      return tk;
    }

    /* 解析一个原子的参数：{} 组 或 单个 token（不吞掉后面的上下标） */
    function arg() {
      const tk = toks[p];
      if (!tk) return { k: 'nothing' };
      if (tk.t === '{') { p++; const s = seq(); expect('}'); return { k: 'seq', c: s }; }
      return atom(true, true);
    }

    function seq(stopAtBrace) {
      const out = [];
      while (p < toks.length) {
        const tk = toks[p];
        if (tk.t === '}') break;
        if (stopAtBrace && (tk.t === '&' || (tk.t === 'cmd' && tk.v === '\\'))) break;
        const a = atom(false);
        if (!a) continue;
        out.push(a);
      }
      return out;
    }

    /* 读取 {...} 原始文本（用于 \text） */
    function rawGroup() {
      if (toks[p] && toks[p].t !== '{') {
        const tk = next();
        return tk ? (tk.v !== undefined ? tk.v : tk.t) : '';
      }
      expect('{');
      let depth = 1, out = '';
      while (p < toks.length) {
        const tk = toks[p];
        if (tk.t === '{') { depth++; out += '{'; p++; continue; }
        if (tk.t === '}') { depth--; if (depth === 0) { p++; break; } out += '}'; p++; continue; }
        if (tk.t === 'cmd') { out += '\\' + tk.v; p++; continue; }
        if (tk.t === 'num' || tk.t === 'letter' || tk.t === 'char') { out += tk.v; p++; continue; }
        if (tk.t === '^' || tk.t === '_') { out += tk.t; p++; continue; }
        if (tk.t === '&') { out += '&'; p++; continue; }
        if (tk.t === 'space') { out += ' '; p++; continue; }
        p++;
      }
      return out;
    }

    /* 解析上下标（可能连续出现 ^ _） */
    function scripts(base) {
      let sup = null, sub = null, saw = false;
      for (let guard = 0; guard < 4; guard++) {
        const tk = toks[p];
        if (!tk) break;
        if (tk.t === '^') { p++; sup = arg(); saw = true; continue; }
        if (tk.t === '_') { p++; sub = arg(); saw = true; continue; }
        break;
      }
      if (!saw) return base;
      if (base.k === 'bigop' || base.k === 'func') {           /* 合并上下限 */
        base.sup = sup; base.sub = sub;
        return base;
      }
      return { k: 'script', base: base, sup: sup, sub: sub };
    }

    function atom(single, noScript) {
      const fin = function (node) { return noScript ? node : scripts(node); };
      const tk = next();
      if (!tk) return null;
      switch (tk.t) {
        case 'num':
          return fin({ k: 'num', v: tk.v });
        case 'letter':
          return fin({ k: 'letter', v: tk.v });
        case 'char': {
          const c = tk.v;
          if (/[+\-<>=:,;!?()\[\]\/|]/.test(c)) return fin({ k: 'op', v: c === '-' ? '−' : c });
          if (c === "'") return { k: 'op', v: '′' };
          return fin({ k: 'op', v: c });
        }
        case '{': {
          const s = seq();
          expect('}');
          return fin({ k: 'seq', c: s });
        }
        case '&':
          return { k: 'op', v: '&' };
        case '^':
        case '_': {
          /* 独立的 ^ / _（例如空底），作为作用于空原子的上标 */
          p--;
          return fin({ k: 'nothing' });
        }
        case 'cmd':
          return command(tk.v);
        default:
          return null;
      }
    }

    function command(name) {
      /* 用户自定义简单宏 */
      if (name === 'RR') return { k: 'style', variant: 'double-struck', c: [{ k: 'letter', v: 'R' }] };
      if (name === 'NN') return { k: 'style', variant: 'double-struck', c: [{ k: 'letter', v: 'N' }] };
      if (name === 'ZZ') return { k: 'style', variant: 'double-struck', c: [{ k: 'letter', v: 'Z' }] };
      if (name === 'QQ') return { k: 'style', variant: 'double-struck', c: [{ k: 'letter', v: 'Q' }] };
      if (name === 'CC') return { k: 'style', variant: 'double-struck', c: [{ k: 'letter', v: 'C' }] };
      if (name === 'EE') return { k: 'style', variant: 'double-struck', c: [{ k: 'letter', v: 'E' }] };
      if (name === 'PP') return { k: 'style', variant: 'double-struck', c: [{ k: 'letter', v: 'P' }] };

      if (name === 'frac' || name === 'dfrac' || name === 'tfrac' || name === 'cfrac') {
        const a = arg(), b = arg();
        return { k: 'frac', a: a, b: b };
      }
      if (name === 'binom') {
        const a = arg(), b = arg();
        return { k: 'fenced', left: '(', right: ')', c: [{ k: 'table', rows: [[a, b]], cols: 'center', noLines: true }] };
      }
      if (name === 'sqrt') {
        let idx = null;
        if (toks[p] && toks[p].t === 'char' && toks[p].v === '[') {
          p++; idx = seq(); if (toks[p] && toks[p].t === 'char' && toks[p].v === ']') p++;
        }
        return { k: 'sqrt', a: arg(), idx: idx };
      }
      if (name === 'text' || name === 'textrm' || name === 'textit' || name === 'textbf' ||
          name === 'mbox' || name === 'hbox' || name === 'mathrm') {
        if (name === 'mathrm') {          /* \mathrm 有时用于函数名式正体 */
          const tk = toks[p];
          if (tk && tk.t === '{') { const v = rawGroup(); return { k: 'text', v: v }; }
          return { k: 'text', v: rawGroup() };
        }
        return { k: 'text', v: rawGroup() };
      }
      if (name === 'operatorname') {
        const v = rawGroup();
        return { k: 'func', v: v, sup: null, sub: null };
      }
      if (STYLE_CMDS[name]) {
        const c = arg();
        const inner = c.k === 'seq' ? c.c : [c];
        return { k: 'style', variant: STYLE_CMDS[name].variant, c: inner };
      }
      if (ACCENTS[name]) return { k: 'accent', v: ACCENTS[name], c: arg() };
      if (name === 'left') {
        const l = delim();
        let depth = 1;
        const start = p;
        while (p < toks.length) {
          if (toks[p].t === 'cmd' && toks[p].v === 'left') depth++;
          if (toks[p].t === 'cmd' && toks[p].v === 'right') { depth--; if (depth === 0) break; }
          p++;
        }
        const inner = toks.slice(start, p);
        if (toks[p]) p++;                       /* 吃掉 \right */
        const r = delim();
        return { k: 'fenced', left: l, right: r, c: parseTokens(inner) };
      }
      if (name === 'right') return null;
      if (name === 'bigl' || name === 'bigr' || name === 'Bigl' || name === 'Bigr' ||
          name === 'big' || name === 'Big' || name === 'bigg' || name === 'Bigg') {
        return { k: 'op', v: delim() };
      }
      if (name === 'over') {
        return { k: 'frac', a: null, b: null, over: true };
      }
      if (name === 'color') {
        const col = rawGroup();
        return { k: 'style', variant: null, color: col, c: [arg()] };
      }
      if (name === 'phantom' || name === 'hphantom' || name === 'vphantom') return { k: 'nothing' };
      if (name === 'displaystyle' || name === 'textstyle' || name === 'scriptstyle') return null;
      if (name === 'notag' || name === 'nonumber') return null;
      if (name === 'begin') return environment(rawGroup());
      if (name === 'end') { rawGroup(); return null; }
      if (name === '\\') return { k: 'rowbreak' };
      if (name === 'hline') return null;
      if (name === 'limits' || name === 'nolimits') return null;
      if (name === 'underset' || name === 'overset' || name === 'stackrel') {
        const top = arg(), base = arg();
        if (name === 'underset') return { k: 'script', base: base, sup: null, sub: top };
        return { k: 'script', base: base, sup: top, sub: null };
      }
      if (name === 'overbrace' || name === 'underbrace') {
        const top = arg();
        return name === 'overbrace'
          ? { k: 'script', base: { k: 'accent', v: '\u23DE', c: top }, sup: null, sub: null }
          : { k: 'script', base: { k: 'accent', v: '\u23DF', c: top }, sup: null, sub: null };
      }
      if (FUNCS.indexOf(name) >= 0) {
        return scripts({ k: 'func', v: name, sup: null, sub: null });
      }
      if (SYM[name] !== undefined) {
        const v = SYM[name];
        if (SPACE_W[v]) return { k: 'space', w: SPACE_W[v] };
        if (BIGOP.has(name)) {
          return { k: 'bigop', v: v, sup: null, sub: null };
        }
        return scripts({ k: 'op', v: v });
      }
      /* 未知命令：显示为文本，避免整段公式崩掉 */
      return { k: 'text', v: name };
    }

    function delim() {
      const tk = toks[p];
      if (!tk) return '';
      if (tk.t === 'cmd') {
        p++;
        return DELIMS[tk.v] !== undefined ? DELIMS[tk.v] : (SYM[tk.v] || tk.v);
      }
      p++;
      if (tk.t === 'char') return tk.v === '.' ? '' : tk.v;
      if (tk.t === '{' ) return '{';
      return tk.v || '';
    }

    /* 读取环境内容：按 \\ 分行、& 分列 */
    function environment(envName) {
      const rows = [];
      let row = [];
      let cur = [];
      let depth = 1;
      const collect = () => {
        row.push({ k: 'seq', c: cur });
        cur = [];
      };
      while (p < toks.length) {
        const tk = toks[p];
        if (tk.t === 'cmd' && tk.v === 'begin') { p++; rawGroup(); depth++; continue; }
        if (tk.t === 'cmd' && tk.v === 'end') {
          p++; const nm = rawGroup(); depth--;
          if (depth === 0) break;
          continue;
        }
        if (depth === 1 && tk.t === 'cmd' && (tk.v === '\\' || tk.v === 'cr')) {
          p++;
          /* 行距选项 \\[2pt] 直接跳过 */
          if (toks[p] && toks[p].t === 'char' && toks[p].v === '[') {
            let d = 0;
            while (p < toks.length) {
              if (toks[p].t === 'char' && toks[p].v === '[') d++;
              else if (toks[p].t === 'char' && toks[p].v === ']') { d--; if (d === 0) { p++; break; } }
              p++;
            }
          }
          collect(); rows.push(row); row = []; continue;
        }
        if (depth === 1 && tk.t === '&') { p++; collect(); continue; }
        const a = atom(false);
        if (a) cur.push(a);
      }
      if (cur.length || row.length) { collect(); rows.push(row); }
      const name = envName.replace(/^\*/, '').replace(/\*$/, '');
      return { k: 'env', name: name, rows: rows };
    }

    function parseTokens(list) {
      const saveToks = toks, saveP = p;
      toks = list; p = 0;
      const out = [];
      while (p < list.length) {
        const a = atom(false);
        if (a) out.push(a);
      }
      toks = saveToks; p = saveP;
      return out;
    }

    const root = [];
    while (p < toks.length) {
      const a = atom(false);
      if (a) root.push(a);
    }
    /* 处理 a \over b */
    const oi = root.findIndex(x => x.k === 'frac' && x.over);
    if (oi >= 0) {
      return { k: 'seq', c: [{ k: 'frac', a: { k: 'seq', c: root.slice(0, oi) }, b: { k: 'seq', c: root.slice(oi + 1) } }] };
    }
    return { k: 'seq', c: root };
  }

  /* ---------------- 渲染：AST → MathML ---------------- */
  function renderNode(n) {
    if (!n) return '';
    switch (n.k) {
      case 'nothing': return '<mrow></mrow>';
      case 'seq': {
        if (n.c.length === 1) return renderNode(n.c[0]);
        return '<mrow>' + n.c.map(renderNode).join('') + '</mrow>';
      }
      case 'num': return '<mn>' + esc(n.v) + '</mn>';
      case 'letter': return '<mi>' + esc(n.v) + '</mi>';
      case 'op': return '<mo>' + esc(n.v) + '</mo>';
      case 'text': return '<mtext>' + escText(n.v) + '</mtext>';
      case 'space': return '<mspace width="' + n.w + '"></mspace>';
      case 'frac': {
        const a = n.a ? renderNode(n.a) : '<mrow></mrow>';
        const b = n.b ? renderNode(n.b) : '<mrow></mrow>';
        return '<mfrac>' + a + b + '</mfrac>';
      }
      case 'sqrt': {
        const body = renderNode(n.a);
        if (n.idx) return '<mroot>' + body + renderNode({ k: 'seq', c: n.idx }) + '</mroot>';
        return '<msqrt>' + body + '</msqrt>';
      }
      case 'script': {
        const base = n.base ? renderNode(n.base) : '<mrow></mrow>';
        if (n.sup && n.sub) return '<msubsup>' + base + renderNode(n.sub) + renderNode(n.sup) + '</msubsup>';
        if (n.sup) return '<msup>' + base + renderNode(n.sup) + '</msup>';
        if (n.sub) return '<msub>' + base + renderNode(n.sub) + '</msub>';
        return base;
      }
      case 'bigop': {
        const base = '<mo largeop="true" movablelimits="false">' + esc(n.v) + '</mo>';
        const isInt = ('∫∬∭∮').indexOf(n.v) >= 0;
        if (isInt) {
          /* 积分号的上下限放在右侧，符合排版惯例 */
          if (n.sup && n.sub) return '<msubsup>' + base + renderNode(n.sub) + renderNode(n.sup) + '</msubsup>';
          if (n.sup) return '<msup>' + base + renderNode(n.sup) + '</msup>';
          if (n.sub) return '<msub>' + base + renderNode(n.sub) + '</msub>';
          return base;
        }
        if (n.sup && n.sub) return '<munderover>' + base + renderNode(n.sub) + renderNode(n.sup) + '</munderover>';
        if (n.sup) return '<mover>' + base + renderNode(n.sup) + '</mover>';
        if (n.sub) return '<munder>' + base + renderNode(n.sub) + '</munder>';
        return base;
      }
      case 'func': {
        const name = n.v.replace(/[^A-Za-z]/g, '');
        const base = '<mi mathvariant="normal">' + esc(name) + '</mi>';
        if (n.sup && n.sub) return '<msubsup>' + base + renderNode(n.sub) + renderNode(n.sup) + '</msubsup>';
        if (n.sub) return '<msub>' + base + renderNode(n.sub) + '</msub>';
        if (n.sup) return '<msup>' + base + renderNode(n.sup) + '</msup>';
        return base;
      }
      case 'style': {
        const attrs = [];
        if (n.variant) attrs.push('mathvariant="' + n.variant + '"');
        const inner = n.c.map(renderNode).join('');
        if (attrs.length) return '<mstyle ' + attrs.join(' ') + '>' + inner + '</mstyle>';
        if (n.color) {
          const map = { red:'#9c3a3a', blue:'#2f4b8f', teal:'#1f6f6a', gold:'#a8761a', gray:'#7a8394', green:'#2f7a4a' };
          return '<mstyle mathcolor="' + (map[n.color] || n.color) + '">' + inner + '</mstyle>';
        }
        return inner;
      }
      case 'accent':
        return '<mover accent="true">' + renderNode(n.c) + '<mo>' + esc(n.v) + '</mo></mover>';
      case 'fenced':
        return '<mrow><mo fence="true" stretchy="true">' + esc(n.left) + '</mo>' +
               renderNode({ k: 'seq', c: n.c }) +
               '<mo fence="true" stretchy="true">' + esc(n.right) + '</mo></mrow>';
      case 'table': {
        let h = '<mtable columnalign="' + (n.cols || 'center') + '" rowspacing="0.35em" columnspacing="0.8em">';
        n.rows.forEach(r => {
          h += '<mtr>';
          const cells = r.length;
          r.forEach((c, i) => {
            let cell = renderNode(c);
            if (cells === 1) cell = '<mtd>' + cell + '</mtd>';
            else cell = '<mtd>' + cell + '</mtd>';
            h += cell;
          });
          h += '</mtr>';
        });
        return h + '</mtable>';
      }
      case 'env': {
        const name = n.name;
        if (name === 'matrix' || name === 'smallmatrix') {
          return renderNode({ k: 'table', rows: n.rows, cols: 'center' });
        }
        if (name === 'pmatrix' || name === 'bmatrix' || name === 'Bmatrix' || name === 'vmatrix' || name === 'Vmatrix') {
          const L = { pmatrix:'(', bmatrix:'[', Bmatrix:'{', vmatrix:'|', Vmatrix:'‖' }[name];
          const R = { pmatrix:')', bmatrix:']', Bmatrix:'}', vmatrix:'|', Vmatrix:'‖' }[name];
          return '<mrow><mo fence="true" stretchy="true">' + L + '</mo>' +
                 renderNode({ k: 'table', rows: n.rows, cols: 'center' }) +
                 '<mo fence="true" stretchy="true">' + R + '</mo></mrow>';
        }
        if (name === 'cases') {
          return '<mrow><mo fence="true" stretchy="true">{</mo>' +
                 renderNode({ k: 'table', rows: n.rows, cols: 'left left' }) + '</mrow>';
        }
        if (name === 'aligned' || name === 'align' || name === 'align*' || name === 'split' ||
            name === 'eqnarray' || name === 'gathered') {
          return renderNode({ k: 'table', rows: n.rows, cols: 'right left' });
        }
        if (name === 'array') {
          return renderNode({ k: 'table', rows: n.rows, cols: 'center' });
        }
        return renderNode({ k: 'table', rows: n.rows, cols: 'center' });
      }
      case 'rowbreak': return '';
      default: return '';
    }
  }

  /* ---------------- 对外接口 ---------------- */
  const cache = new Map();

  function tex(src, opts) {
    opts = opts || {};
    const key = (opts.display ? 'D:' : 'I:') + src;
    let body = cache.get(key);
    if (body === undefined) {
      try {
        body = renderNode(parse(String(src)));
      } catch (e) {
        body = '<mtext>⚠ TeX 错误：' + esc(e.message) + '</mtext>';
        if (global.console) console.warn('[mj] parse failed:', src, e);
      }
      cache.set(key, body);
    }
    const disp = opts.display ? ' display="block"' : '';
    const cls = opts.display ? ' class="tex-block"' : ' class="tex-inline"';
    return '<math xmlns="http://www.w3.org/1998/Math/MathML"' + disp + cls + '>' + body + '</math>';
  }

  /* 行内替换：$...$  (不匹配 $$)、\(...\) */
  function renderInline(text) {
    let out = '', i = 0;
    while (i < text.length) {
      if (text.startsWith('$$', i)) {
        const j = text.indexOf('$$', i + 2);
        if (j > i) {
          out += tex(text.slice(i + 2, j), { display: true });
          i = j + 2; continue;
        }
      }
      if (text[i] === '$') {
        let j = i + 1;
        while (j < text.length) {
          if (text[j] === '\\') { j += 2; continue; }
          if (text[j] === '$') break;
          j++;
        }
        if (j < text.length && j > i + 1) {
          /* 允许跨行：作者偶尔会把一个长公式折到下一行 */
          const body = text.slice(i + 1, j);
          if (!/\$\$/.test(body)) {
            out += tex(body.replace(/\s*\n\s*/g, ' '), { display: false });
            i = j + 1; continue;
          }
        }
      }
      if (text.startsWith('\\(', i)) {
        const j = text.indexOf('\\)', i + 2);
        if (j > i) { out += tex(text.slice(i + 2, j), { display: false }); i = j + 2; continue; }
      }
      if (text.startsWith('\\[', i)) {
        const j = text.indexOf('\\]', i + 2);
        if (j > i) { out += tex(text.slice(i + 2, j), { display: true }); i = j + 2; continue; }
      }
      out += text[i];
      i++;
    }
    return out;
  }

  /* 把一段可能含内联标签的 HTML 追加到节点里（用于 <p> 拆解） */
  function appendText(parent, html) {
    if (!html) return;
    const t = document.createElement('span');
    t.innerHTML = html;
    while (t.firstChild) parent.appendChild(t.firstChild);
  }

  /* 遍历 DOM：文本节点中的 $...$，以及 <script type="text/x-tex"> */
  function autoRender(root) {
    root = root || document.body;

    /* 0. 修复 <p>$$...$$</p> 这类结构：块级公式不能放在 <p> 里。
          很多作者会把独立成行的 $$...$$ 包在 <p> 中，浏览器会把 <p> 提前闭合，
          导致括号、标点被拆到公式外面，甚至公式根本不渲染。
          做法：把 <p> 换成 <span class="block-tex">，并把其中每个 $$...$$
          预先换成 "显示公式脚本块"，由第 1 步统一渲染（这样不会再被行内规则误伤）。 */
    root.querySelectorAll('p').forEach(function (p) {
      const innerHtml = p.innerHTML.replace(/<br\s*\/?>/gi, '\n');
      if (innerHtml.indexOf('$$') < 0 && innerHtml.indexOf('\\[') < 0) return;
      /* 用临时容器把 HTML 变成纯文本（保留 <b> 之类的语义太复杂，这里统一转文本） */
      const tmp = document.createElement('span');
      tmp.innerHTML = innerHtml;
      const raw = tmp.textContent;
      const out = document.createElement('span');
      out.className = 'block-tex';
      let i = 0;
      while (i < raw.length) {
        const j = raw.indexOf('$$', i);
        if (j < 0) { appendText(out, raw.slice(i)); break; }
        appendText(out, raw.slice(i, j));
        const k = raw.indexOf('$$', j + 2);
        if (k < 0) { appendText(out, raw.slice(j)); break; }
        const block = document.createElement('span');
        block.className = 'tex-hold';
        block.dataset.tex = raw.slice(j + 2, k);
        out.appendChild(block);
        i = k + 2;
      }
      p.replaceWith(out);
    });
    /* 渲染上一步留下的块 */
    root.querySelectorAll('span.tex-hold').forEach(function (b) {
      const s = document.createElement('span');
      s.innerHTML = tex(b.dataset.tex.trim(), { display: true });
      b.replaceWith(s);
    });

    /* 1. 公式脚本块 */
    root.querySelectorAll('script[type="text/x-tex"]').forEach(function (s) {      const display = s.dataset.display !== '0';
      const span = document.createElement('span');
      /* script 的 textContent 不解码 HTML 实体；作者用 &lt; 写 < 的情况要还原 */
      const src = s.textContent.trim()
        .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
      span.innerHTML = tex(src, { display: display });
      s.replaceWith(span);
    });
    /* 2. 文本节点 */
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        const p = node.parentNode;
        if (!p) return NodeFilter.FILTER_REJECT;
        const tag = p.nodeName.toLowerCase();
        if (tag === 'script' || tag === 'style' || tag === 'math' || tag === 'code' || tag === 'pre' ||
            tag === 'textarea' || tag === 'noscript') return NodeFilter.FILTER_REJECT;
        if (p.closest && p.closest('math')) return NodeFilter.FILTER_REJECT;
        const v = node.nodeValue;
        if (!v) return NodeFilter.FILTER_REJECT;
        if (v.indexOf('$') < 0 && v.indexOf('\\(') < 0 && v.indexOf('\\[') < 0) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      const html = renderInline(node.nodeValue);
      if (html === node.nodeValue) return;
      const span = document.createElement('span');
      span.innerHTML = html;
      node.parentNode.replaceChild(span, node);
    });
  }

  global.MJ = { tex: tex, autoRender: autoRender, parse: parse, _tokenize: tokenize };
  global.renderMath = function () { autoRender(document.body); };
})(typeof window !== 'undefined' ? window : globalThis);
