/* ==========================================================================
   plot.js — 声明式 SVG 数学作图（离线，无依赖）
   ---------------------------------------------------------------------------
   在页面里这样用：

     <div class="canvas"><script type="application/json" class="plot">
     {
       "x":[-4,4], "y":[-2,6], "w":560, "h":360, "grid":1,
       "series":[
         {"fn":"x^2/4 - 1", "label":"y = x²/4 − 1", "color":"indigo"},
         {"points":[[0,1]], "mark":"dot"},
         {"arrow":[0,0,2,1], "color":"teal"},
         {"seg":[[-2,0],[2,0]], "dash":1},
         {"text":[1,3,"顶点"]}
       ]
     }
     </script></div>

   函数可用：sin cos tan asin acos atan sinh cosh tanh exp log ln sqrt abs
             floor ceil round sign min max pow pi e
   "fn" 也可用参数方程 {"param":["cos(t)","sin(t)",0,6.283], "steps":400}
   颜色：indigo gold teal crimson ink muted 或任意 CSS 颜色
   ========================================================================== */
(function (global) {
  'use strict';

  const PALETTE = {
    indigo: '#2f4b8f', gold: '#a8761a', teal: '#1f6f6a',
    crimson: '#9c3a3a', ink: '#1d2433', muted: '#7a8394',
    violet: '#6b4b8f', green: '#2f7a4a', orange: '#b5651d'
  };
  const NS = 'http://www.w3.org/2000/svg';

  /* ---------- 数值工具 ---------- */
  function niceTicks(min, max, target) {
    const span = max - min;
    if (!(span > 0)) return [min];
    const raw = span / Math.max(2, target);
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const norm = raw / mag;
    let step;
    if (norm < 1.5) step = 1; else if (norm < 3) step = 2; else if (norm < 7) step = 5; else step = 10;
    step *= mag;
    const out = [];
    const start = Math.ceil(min / step) * step;
    for (let v = start; v <= max + step * 1e-9; v += step) out.push(Math.abs(v) < step * 1e-9 ? 0 : v);
    return out;
  }

  function fmt(v) {
    if (v === 0) return '0';
    const a = Math.abs(v);
    if (a >= 1e5 || a < 1e-3) return v.toExponential(1).replace('e+', 'e');
    const s = String(Math.round(v * 1e6) / 1e6);
    return s;
  }

  /* ---------- 表达式编译 ---------- */
  const FUNCS = {
    sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos,
    atan: Math.atan, atan2: Math.atan2, sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh,
    exp: Math.exp, log: Math.log, ln: Math.log, log10: Math.log10, log2: Math.log2,
    sqrt: Math.sqrt, abs: Math.abs, floor: Math.floor, ceil: Math.ceil, round: Math.round,
    sign: Math.sign, min: Math.min, max: Math.max, pow: Math.pow,
    pi: Math.PI, PI: Math.PI, e: Math.E, E: Math.E, tau: 2 * Math.PI
  };
  const exprCache = new Map();

  function translate(expr) {
    let js = String(expr).trim();
    js = js.replace(/\^/g, '**');

    /* 1. 隐式乘法：数字后接 ( 或字母；变量后接 ( 或字母
         注意不能破坏函数调用，如 atan2(...) 里的 2( */
    js = js.replace(/(^|[^A-Za-z_\w])(\d+(?:\.\d+)?)\s*\(/g, function (m, pre, num) {
      return pre + num + '*(';
    });
    js = js.replace(/\)\s*\(/g, ')*(');
    js = js.replace(/(\d)\s*([a-zA-Z])/g, '$1*$2');
    js = js.replace(/([xyzuv])\s*\(/g, '$1*(');
    js = js.replace(/([xyzuv])\s*(?=[xyzuv])/g, '$1*');

    /* 2. 函数名 → Math 内部名 */
    const map = {
      sin: 'sin', cos: 'cos', tan: 'tan', asin: 'asin', acos: 'acos', atan: 'atan',
      sinh: 'sinh', cosh: 'cosh', tanh: 'tanh', exp: 'exp', log: 'log', ln: 'log',
      sqrt: 'sqrt', abs: 'abs', floor: 'floor', ceil: 'ceil', round: 'round', sign: 'sign',
      atan2: 'atan2', min: 'min', max: 'max'
    };
    const names = Object.keys(map).sort((a, b) => b.length - a.length);
    for (const n of names) {
      js = js.replace(new RegExp('\\b' + n + '\\b', 'g'), '__' + map[n]);
    }
    js = js.replace(/\bpi\b/gi, '__PI').replace(/\btau\b/gi, '__TAU');
    js = js.replace(/(?<![A-Za-z_])e(?![A-Za-z_])/g, '__E');

    /* 3. 一元负号 + 幂：-x^2 数学上是 -(x²)，JS 里 -x**2 非法 → -(x**2) */
    const OPERAND = '(?:[A-Za-z_][\\w.]*(?:\\([^()]*\\))?|\\d+(?:\\.\\d+)?|\\([^()]*\\))';
    for (let pass = 0; pass < 4; pass++) {
      const before = js;
      js = js.replace(new RegExp('(^|[(*\\/+\\-,<>=!&|?:])\\s*-\\s*(' + OPERAND + ')\\s*\\*\\*\\s*(' + OPERAND + ')', 'g'),
        function (m, pre, base, exp) { return pre + '-((' + base + ')**(' + exp + '))'; });
      if (js === before) break;
    }
    return js;
  }

  function compile(expr) {
    if (exprCache.has(expr)) return exprCache.get(expr);
    const js = translate(expr);
    const scope = {
      sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos,
      atan: Math.atan, atan2: Math.atan2, sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh,
      exp: Math.exp, log: Math.log, sqrt: Math.sqrt, abs: Math.abs, floor: Math.floor,
      ceil: Math.ceil, round: Math.round, sign: Math.sign, min: Math.min, max: Math.max,
      pow: Math.pow, __sin: Math.sin, __cos: Math.cos, __tan: Math.tan, __asin: Math.asin,
      __acos: Math.acos, __atan: Math.atan, __sinh: Math.sinh, __cosh: Math.cosh,
      __tanh: Math.tanh, __exp: Math.exp, __log: Math.log, __sqrt: Math.sqrt,
      __abs: Math.abs, __floor: Math.floor, __ceil: Math.ceil, __round: Math.round,
      __sign: Math.sign, __atan2: Math.atan2, __min: Math.min, __max: Math.max,
      __PI: Math.PI, __TAU: 2 * Math.PI, __E: Math.E, PI: Math.PI, E: Math.E
    };
    let g;
    try {
      /* eslint-disable no-new-func */
      const f = new Function('S', 'with(S){ return function(x,t,u,v,y,z){ return (' + js + '); }; }');
      g = f(scope);
      /* 验证一下 */
      const probe = g(0.37, 0.37, 0.37, 0.37, 0.37, 0.37);
      if (typeof probe !== 'number') throw new Error('not a number');
    } catch (e) {
      console.warn('[plot] 表达式无法编译：', expr, e.message);
      g = () => NaN;
    }
    exprCache.set(expr, g);
    return g;
  }

  /* ---------- 画布 ---------- */
  function makeCanvas(spec) {
    const w = spec.w || 560;
    const h = spec.h || 360;
    const pad = Object.assign({ l: 42, r: 18, t: 18, b: 34 }, spec.pad || {});
    const xr = spec.x || [-5, 5];
    const yr = spec.y || [-3, 3];
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    svg.setAttribute('width', '100%');
    svg.setAttribute('role', 'img');
    svg.style.display = 'block';
    svg.style.maxWidth = w + 'px';
    svg.style.margin = '0 auto';
    svg.style.fontFamily = 'Inter, "Segoe UI", "PingFang SC", sans-serif';
    if (spec.alt) svg.setAttribute('aria-label', spec.alt);

    const px = x => pad.l + (x - xr[0]) / (xr[1] - xr[0]) * (w - pad.l - pad.r);
    const py = y => h - pad.b - (y - yr[0]) / (yr[1] - yr[0]) * (h - pad.t - pad.b);

    const g = (tag, attrs, parent) => {
      const el = document.createElementNS(NS, tag);
      for (const k in attrs) {
        if (attrs[k] === undefined || attrs[k] === null) continue;
        el.setAttribute(k, attrs[k]);
      }
      (parent || svg).appendChild(el);
      return el;
    };
    const col = c => PALETTE[c] || c || PALETTE.indigo;

    /* 背景 */
    g('rect', { x: 0, y: 0, width: w, height: h, fill: 'transparent' });

    /* 网格 */
    const xt = niceTicks(xr[0], xr[1], 8);
    const yt = niceTicks(yr[0], yr[1], 6);
    if (spec.grid !== 0) {
      xt.forEach(v => g('line', { x1: px(v), y1: pad.t, x2: px(v), y2: h - pad.b, stroke: '#e6dfd2', 'stroke-width': v === 0 ? 0 : 1 }));
      yt.forEach(v => g('line', { x1: pad.l, y1: py(v), x2: w - pad.r, y2: py(v), stroke: '#e6dfd2', 'stroke-width': v === 0 ? 0 : 1 }));
    }
    /* 坐标轴 */
    if (spec.axis !== 0) {
      const zx = px(0), zy = py(0);
      const axColor = '#b9b0a0';
      const hasX = zy >= pad.t && zy <= h - pad.b;
      const hasY = zx >= pad.l && zx <= w - pad.r;
      if (hasX) {
        g('line', { x1: pad.l, y1: zy, x2: w - pad.r, y2: zy, stroke: axColor, 'stroke-width': 1.2 });
        xt.forEach(v => {
          if (Math.abs(v) < 1e-12) return;
          g('line', { x1: px(v), y1: zy - 3, x2: px(v), y2: zy + 3, stroke: axColor, 'stroke-width': 1 });
        });
        xt.forEach(v => {
          if (Math.abs(v) < 1e-12) return;
          g('text', { x: px(v), y: zy + 15, 'text-anchor': 'middle', 'font-size': 10.5, fill: '#8a8171' }).textContent = fmt(v);
        });
        g('text', { x: w - pad.r + 2, y: zy + 14, 'text-anchor': 'end', 'font-size': 11, fill: '#8a8171', 'font-style': 'italic' }).textContent = spec.xlabel || 'x';
      }
      if (hasY) {
        g('line', { x1: zx, y1: pad.t, x2: zx, y2: h - pad.b, stroke: axColor, 'stroke-width': 1.2 });
        yt.forEach(v => {
          if (Math.abs(v) < 1e-12) return;
          g('line', { x1: zx - 3, y1: py(v), x2: zx + 3, y2: py(v), stroke: axColor, 'stroke-width': 1 });
          g('text', { x: zx - 7, y: py(v) + 3.5, 'text-anchor': 'end', 'font-size': 10.5, fill: '#8a8171' }).textContent = fmt(v);
        });
        g('text', { x: zx - 8, y: pad.t + 2, 'text-anchor': 'end', 'font-size': 11, fill: '#8a8171', 'font-style': 'italic' }).textContent = spec.ylabel || 'y';
      }
    }
    /* 标题 */
    if (spec.title) {
      g('text', { x: pad.l, y: 13, 'font-size': 11.5, fill: '#7a8394', 'letter-spacing': '.06em' }).textContent = spec.title;
    }

    /* ---------- 曲线剪裁 ---------- */
    const clipId = 'clip' + Math.random().toString(36).slice(2, 9);
    const defs = g('defs', {});
    const cp = document.createElementNS(NS, 'clipPath');
    cp.setAttribute('id', clipId);
    const cr = document.createElementNS(NS, 'rect');
    cr.setAttribute('x', pad.l); cr.setAttribute('y', pad.t);
    cr.setAttribute('width', w - pad.l - pad.r); cr.setAttribute('height', h - pad.t - pad.b);
    cp.appendChild(cr); defs.appendChild(cp);

    const layer = g('g', { 'clip-path': 'url(#' + clipId + ')' });

    function pathFrom(xs, fn, yfn) {
      let d = '';
      let pen = false;
      let prevY = null;
      const yspan = yr[1] - yr[0];
      for (let i = 0; i < xs.length; i++) {
        const x = xs[i];
        const y = yfn(x);
        if (!isFinite(y) || Math.abs(y) > yspan * 60) { pen = false; prevY = null; continue; }
        /* 检测竖直渐近线的跳变 */
        if (prevY !== null && Math.abs(y - prevY) > yspan * 3) pen = false;
        d += (pen ? 'L' : 'M') + px(x).toFixed(2) + ' ' + py(y).toFixed(2);
        pen = true;
        prevY = y;
      }
      return d;
    }

    const series = spec.series || [];
    series.forEach(s => {
      const c = col(s.color);
      const sw = s.width || 2;
      if (s.fn !== undefined) {
        const f = compile(s.fn);
        const n = s.steps || 520;
        const xs = [];
        for (let i = 0; i <= n; i++) xs.push(xr[0] + (xr[1] - xr[0]) * i / n);
        if (s.fill) {
          let d = pathFrom(xs, f, f) + 'L' + px(xr[1]).toFixed(2) + ' ' + py(0).toFixed(2) +
                  'L' + px(xr[0]).toFixed(2) + ' ' + py(0).toFixed(2) + 'Z';
          g('path', { d: d, fill: c, opacity: s.opacity || 0.13 }, layer);
        }
        g('path', {
          d: pathFrom(xs, f, f), fill: 'none', stroke: c, 'stroke-width': sw,
          'stroke-linecap': 'round', 'stroke-linejoin': 'round',
          'stroke-dasharray': s.dash ? '5 4' : null, opacity: s.opacity || 1
        }, layer);
      }
      if (s.param) {
        const [ex, ey, a, b, steps] = s.param;
        const fx = compile(ex), fy = compile(ey);
        const n = steps || s.steps || 400;
        let d = '', pen = false;
        for (let i = 0; i <= n; i++) {
          const t = a + (b - a) * i / n;
          const x = fx(t, t), y = fy(t, t);
          if (!isFinite(x) || !isFinite(y)) { pen = false; continue; }
          d += (pen ? 'L' : 'M') + px(x).toFixed(2) + ' ' + py(y).toFixed(2);
          pen = true;
        }
        g('path', { d: d, fill: 'none', stroke: c, 'stroke-width': sw, 'stroke-linecap': 'round',
                    'stroke-dasharray': s.dash ? '5 4' : null }, layer);
      }
      if (s.points) {
        s.points.forEach(p => {
          if (s.mark === 'x') {
            const r = s.size || 4;
            g('path', { d: 'M' + (px(p[0]) - r) + ' ' + (py(p[1]) - r) + 'l' + 2 * r + ' ' + 2 * r +
                          'M' + (px(p[0]) - r) + ' ' + (py(p[1]) + r) + 'l' + 2 * r + ' ' + (-2 * r),
                        stroke: c, 'stroke-width': 2, fill: 'none' }, layer);
          } else if (s.mark === 'open') {
            g('circle', { cx: px(p[0]), cy: py(p[1]), r: s.size || 4, fill: '#fffdf8', stroke: c, 'stroke-width': 2 }, layer);
          } else {
            g('circle', { cx: px(p[0]), cy: py(p[1]), r: s.size || 4, fill: c }, layer);
          }
        });
      }
      if (s.arrow) {
        const [x1, y1, x2, y2] = s.arrow;
        g('line', { x1: px(x1), y1: py(y1), x2: px(x2), y2: py(y2), stroke: c, 'stroke-width': s.width || 2 }, layer);
        g('path', { d: arrowHead(px(x1), py(y1), px(x2), py(y2), s.head || 8), fill: c }, layer);
      }
      if (s.seg) {
        g('line', { x1: px(s.seg[0][0]), y1: py(s.seg[0][1]), x2: px(s.seg[1][0]), y2: py(s.seg[1][1]),
                    stroke: c, 'stroke-width': s.width || 1.4, 'stroke-dasharray': s.dash ? '5 4' : null }, layer);
      }
      if (s.bars) {
        s.bars.forEach(b => {
          const [x, y] = b;
          const x0 = s.base !== undefined ? s.base : 0;
          g('rect', {
            x: Math.min(px(x0), px(x)), y: Math.min(py(0), py(y)),
            width: Math.abs(px(x) - px(x0)), height: Math.abs(py(y) - py(0)),
            fill: c, opacity: s.opacity || 0.85
          }, layer);
        });
      }
      if (s.rect) {
        const [x0, y0, x1, y1] = s.rect;
        g('rect', { x: px(Math.min(x0, x1)), y: py(Math.max(y0, y1)),
                    width: Math.abs(px(x1) - px(x0)), height: Math.abs(py(y1) - py(y0)),
                    fill: c, opacity: s.opacity || 0.18, stroke: s.stroke ? c : 'none', 'stroke-width': 1 }, layer);
      }
      if (s.label && s.arrow) {
        const [x1, y1, x2, y2] = s.arrow;
        g('text', { x: px((x1 + x2) / 2) + 6, y: py((y1 + y2) / 2) - 4, 'font-size': 11.5, fill: c }).textContent = s.label;
      }
    });

    /* 文字标注（不剪裁） */
    series.filter(s => s.text).forEach(s => {
      const [x, y, str] = s.text;
      const t = g('text', {
        x: px(x) + (s.dx || 0), y: py(y) + (s.dy || 0),
        'font-size': s.size || 11.5, fill: col(s.color || 'muted'),
        'text-anchor': s.anchor || 'middle', 'font-style': s.italic ? 'italic' : null
      });
      t.textContent = str;
    });

    /* 图例 */
    const labelled = series.filter(s => s.legend !== undefined ? s.legend : (s.label && !s.arrow));
    if (spec.legend !== 0 && labelled.length) {
      labelled.filter(s => !s.legendIsArrow).forEach((s, i) => {
        const ly = pad.t + 8 + i * 17;
        g('line', { x1: w - pad.r - 84, y1: ly, x2: w - pad.r - 68, y2: ly, stroke: col(s.color), 'stroke-width': s.width || 2.2 });
        const t = g('text', { x: w - pad.r - 62, y: ly + 4, 'font-size': 10.5, fill: '#5d6675' });
        t.textContent = s.label;
      });
    }
    return svg;
  }

  function arrowHead(x1, y1, x2, y2, size) {
    const ang = Math.atan2(y2 - y1, x2 - x1);
    const a1 = ang + Math.PI - 0.42, a2 = ang + Math.PI + 0.42;
    return 'M' + x2 + ' ' + y2 +
      'L' + (x2 + size * Math.cos(a1)).toFixed(2) + ' ' + (y2 + size * Math.sin(a1)).toFixed(2) +
      'L' + (x2 + size * Math.cos(a2)).toFixed(2) + ' ' + (y2 + size * Math.sin(a2)).toFixed(2) + 'Z';
  }

  /* ---------- 自动渲染 ---------- */
  function render(el) {
    if (!el) return null;
    let spec;
    try { spec = JSON.parse(el.textContent); }
    catch (e) { console.warn('[plot] JSON 解析失败', e); return null; }
    const svg = makeCanvas(spec);
    const holder = el.parentElement;
    el.remove();
    holder.appendChild(svg);
    return svg;
  }

  function autoRender(root) {
    (root || document).querySelectorAll('script.plot').forEach(render);
  }

  global.PLOT = {
    make: makeCanvas,
    render: render,
    autoRender: autoRender,
    compile: compile,
    ticks: niceTicks,
    palette: PALETTE
  };
})(typeof window !== 'undefined' ? window : globalThis);
