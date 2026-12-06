/* ==========================================================================
   shell.js — 站点外壳：导航、面包屑、阅读进度、自测题、公式与作图自动渲染
   所有页面结构一致：
     <body>
       <main id="doc" data-page="u01"> ... 正文 ... </main>
       <script src="../system/shell.js"></script>   ← 必须放最后一行
     </body>
   shell.js 会把 #doc 包进 .shell 布局，插入侧边栏、面包屑、上下页导航。
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------
     课程目录：新增单元时，在这里加一行即可（order 决定排序）
     ------------------------------------------------------------------ */
  if (!window.MATH_COURSE) {
    console.warn('[shell] 未加载 course.js：导航将为空。请检查页面里的 <script src=".../course.js">');
  }
  const COURSE = window.MATH_COURSE || [];

  const PAGE = document.getElementById('doc');
  if (!PAGE) return;
  const pageId = PAGE.dataset.page || '';
  /* 注意：首页的 data-root="" 是合法值（空字符串表示"就在当前目录"），
     不能用 || 兜底，否则空串会被替换成 '../'，导致首页所有导航链接多退一级。 */
  const root = PAGE.dataset.root !== undefined ? PAGE.dataset.root : '../';

  /* 扁平化目录，便于查找 */
  const flat = [];
  COURSE.forEach(g => g.items.forEach(it => flat.push(Object.assign({ group: g.group }, it))));

  /* ------------------------------------------------------------------
     1. 构建外壳
     ------------------------------------------------------------------ */
  const shell = document.createElement('div');
  shell.className = 'shell';

  const sidebar = document.createElement('aside');
  sidebar.className = 'sidebar';
  sidebar.id = 'sidebar';
  sidebar.innerHTML = '<a class="brand" href="' + root + 'index.html">' +
      '<span class="glyph">φ</span><span><b>数学工坊</b><small>math · atelier</small></span></a>' +
      '<div id="nav-groups"></div>';

  const holder = document.createElement('div');
  holder.className = 'content-holder';

  PAGE.parentNode.insertBefore(shell, PAGE);
  shell.appendChild(sidebar);
  shell.appendChild(holder);

  /* 移动端顶栏 */
  const mtop = document.createElement('div');
  mtop.className = 'mobile-top';
  mtop.innerHTML = '<button id="menu-btn" aria-label="目录">☰ 目录</button>' +
                   '<a href="' + root + 'index.html" style="border:0;color:inherit;font-size:.8rem;letter-spacing:.12em;color:#7a8394">数学工坊</a>';
  holder.appendChild(mtop);

  const main = document.createElement('main');
  holder.appendChild(main);

  /* 面包屑 */
  const meta = flat.find(x => x.id === pageId) || { title: document.title, group: '' };
  const crumb = document.createElement('div');
  crumb.className = 'crumbs';
  const crumbParts = ['<a href="' + root + 'index.html">数学工坊</a>'];
  if (meta.group && meta.group.indexOf('备忘') < 0 && meta.group.indexOf('起点') < 0) {
    crumbParts.push('<a href="' + root + 'index.html">' + meta.group.replace(/（.*/, '').split('·')[0].trim() + '</a>');
  }
  crumbParts.push(meta.title);
  crumb.innerHTML = crumbParts.join('<span>/</span>');
  main.appendChild(crumb);

  const content = document.createElement('div');
  content.className = 'page';
  content.appendChild(PAGE);
  main.appendChild(content);

  /* 上下页 */
  const pos = flat.findIndex(x => x.id === pageId);
  if (pos >= 0) {
    const prev = flat[pos - 1], next = flat[pos + 1];
    const pager = document.createElement('nav');
    pager.className = 'pager';
    pager.innerHTML =
      (prev ? '<a href="' + root + prev.file + '"><small>← 上一页</small><b>' + prev.title + '</b></a>' : '<span></span>') +
      (next && !next.soon ? '<a class="next" href="' + root + next.file + '"><small>下一页 →</small><b>' + next.title + '</b></a>' : '<span></span>');
    content.appendChild(pager);
  }

  /* 阅读进度条 */
  const bar = document.createElement('div');
  bar.className = 'readbar';
  document.body.appendChild(bar);

  /* 导航列表（localStorage 记录已读） */
  const done = readProgress();
  const navGroups = sidebar.querySelector('#nav-groups');
  COURSE.forEach(g => {
    const div = document.createElement('div');
    div.className = 'nav-group';
    const label = g.group.split('·')[0].trim();
    const weeks = g.group.match(/第\s*\d+[–-]\d+\s*周/);
    div.innerHTML = '<div class="nav-title">' + label + (weeks ? ' <span style="letter-spacing:.02em;font-weight:400;opacity:.8">' + weeks[0] + '</span>' : '') + '</div>';
    g.items.forEach(it => {
      if (it.soon) {
        const s = document.createElement('div');
        s.className = 'soon';
        s.innerHTML = '<span class="idx">' + it.tag + '</span>' + it.title;
        div.appendChild(s);
        return;
      }
      const a = document.createElement('a');
      a.className = 'item' + (it.id === pageId ? ' active' : '');
      a.href = root + it.file;
      a.innerHTML = '<span class="idx">' + it.tag + '</span>' + it.title +
                    (done[it.id] ? ' <span class="tag">✓</span>' : '');
      div.appendChild(a);
    });
    navGroups.appendChild(div);
  });

  /* 页内目录：从正文 h2/h3 生成，放入侧边栏底部，并在正文顶部生成一个折叠版 */
  const headings = Array.prototype.slice.call(PAGE.querySelectorAll('h2, h3'));
  if (headings.length >= 3) {
    const cleanText = function (el, expectNum) {
      /* 去掉开头的章节编号（只在它确实等于顺序号时才去掉，避免误删"6 为什么逃不掉"） */
      let raw = el.textContent.replace(/\s+/g, ' ').trim();
      if (expectNum) {
        const re = new RegExp('^\\s*' + expectNum + '(\\.\\d+)?\\s*');
        const stripped = raw.replace(re, '');
        if (stripped !== raw) raw = stripped;
      }
      const tex = raw.match(/\$([^$]+)\$/g) || [];
      if (!tex.length) {
        if (raw.length > 26) raw = raw.slice(0, 25) + '…';
        return raw;
      }
      let out = '';
      let i = 0, s = raw;
      while (i < s.length) {
        if (s[i] === '$') {
          const j = s.indexOf('$', i + 1);
          if (j > i) { out += unicodeish(s.slice(i + 1, j)); i = j + 1; continue; }
        }
        out += s[i]; i++;
      }
      out = out.replace(/\s+/g, ' ').trim();
      if (out.length > 26) out = out.slice(0, 25) + '…';
      return out;
    };
    const SYM = {
      varepsilon: 'ε', epsilon: 'ε', delta: 'δ', Delta: 'Δ', alpha: 'α', beta: 'β', gamma: 'γ',
      lambda: 'λ', mu: 'μ', pi: 'π', sigma: 'σ', theta: 'θ', omega: 'ω', phi: 'φ', psi: 'ψ', tau: 'τ',
      to: '→', rightarrow: '→', Rightarrow: '⇒', implies: '⇒', iff: '⇔', leftrightarrow: '↔',
      forall: '∀', exists: '∃', neg: '¬', in: '∈', subset: '⊂', cup: '∪', cap: '∩',
      le: '≤', ge: '≥', ne: '≠', approx: '≈', equiv: '≡', pm: '±', times: '×', cdot: '·',
      sum: '∑', int: '∫', prod: '∏', partial: '∂', nabla: '∇', infty: '∞', sqrt: '√',
      mathbb: '', mathbf: '', text: '', mathrm: '', mathcal: '', ldots: '…', cdots: '⋯', dots: '…',
      sin: 'sin', cos: 'cos', tan: 'tan', log: 'log', ln: 'ln', exp: 'exp', lim: 'lim',
      leq: '≤', geq: '≥', neq: '≠', propto: '∝', langle: '⟨', rangle: '⟩', mid: '|',
      cdots: '⋯', vdots: '⋮', prime: '′', ell: 'ℓ', hbar: 'ℏ'
    };
    function unicodeish(t) {
      let x = String(t);
      x = x.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, function (m, a, b) {
        return (a.length > 1 ? '(' + a + ')' : a) + '/' + (b.length > 1 ? '(' + b + ')' : b);
      });
      x = x.replace(/\\([A-Za-z]+)/g, function (m, n) { return SYM[n] !== undefined ? SYM[n] : n; });
      x = x.replace(/[{}]/g, '').replace(/\^/g, '^').replace(/_/g, '_');
      return x;
    }
    const tocWrap = document.createElement('div');
    tocWrap.className = 'nav-group page-toc';
    tocWrap.innerHTML = '<div class="nav-title">本页目录</div>';
    let h2n = 0;
    const numbered = headings.map(function (h) {
      if (h.tagName === 'H2') h2n++;
      return cleanText(h, h.tagName === 'H2' ? h2n : 0);
    });
    headings.forEach(function (h, k) {
      if (!h.id) h.id = 'sec-' + Math.random().toString(36).slice(2, 8);
      const a = document.createElement('a');
      a.className = 'item' + (h.tagName === 'H3' ? ' sub' : '');
      a.href = '#' + h.id;
      a.textContent = numbered[k];
      tocWrap.appendChild(a);
    });
    navGroups.appendChild(tocWrap);

    /* 正文顶部：小屏幕下的折叠目录 */
    const det = document.createElement('details');
    det.className = 'mobile-toc';
    det.innerHTML = '<summary>本页目录 · ' + headings.length + ' 节</summary>';
    const inside = document.createElement('div');
    inside.className = 'body';
    headings.forEach(function (h, k) {
      const p = document.createElement('p');
      p.style.margin = '.15rem 0';
      p.style.fontFamily = 'var(--sans)';
      p.style.fontSize = '.82rem';
      p.innerHTML = '<a href="#' + h.id + '" style="border:0;color:var(--ink-2)">' +
        (h.tagName === 'H3' ? '&nbsp;&nbsp;&nbsp;' : '') + numbered[k] + '</a>';
      inside.appendChild(p);
    });
    det.appendChild(inside);
    PAGE.insertBefore(det, PAGE.firstChild);
  }

  /* 移动端抽屉 */  const scrim = document.createElement('div');
  scrim.className = 'scrim';
  document.body.appendChild(scrim);
  const menuBtn = document.getElementById('menu-btn');
  if (menuBtn) {
    menuBtn.addEventListener('click', () => { sidebar.classList.add('open'); scrim.classList.add('show'); });
  }
  scrim.addEventListener('click', () => { sidebar.classList.remove('open'); scrim.classList.remove('show'); });

  /* 阅读进度 */
  window.addEventListener('scroll', function () {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = h > 0 ? Math.min(100, window.scrollY / h * 100) + '%' : '0%';
  }, { passive: true });

  /* ------------------------------------------------------------------
     4. 单元末：学习目标自评（从页面里的 <script type="application/json" class="objectives"> 读取）
     ------------------------------------------------------------------ */
  const objScript = PAGE.querySelector('script.objectives');
  if (objScript) {
    let objs = [];
    try { objs = JSON.parse(objScript.textContent); } catch (e) {}
    if (Array.isArray(objs) && objs.length) {
      const box = document.createElement('div');
      box.className = 'block idea objectives';
      const key = 'math-atelier-objectives-' + pageId;
      let saved = {};
      try { saved = JSON.parse(localStorage.getItem(key) || '{}'); } catch (e) {}
      box.innerHTML = '<div class="label"><span class="ico">✓</span>学完这一单元，你应该能——</div>' +
        '<p style="font-size:.9rem;color:var(--ink-2);margin:.2rem 0 .6rem">逐条勾选。勾不上的，就是这一轮还没真正拿下的地方——回去做那道对应的题，或者直接问。</p>' +
        '<div class="obj-list"></div>';
      const list = box.querySelector('.obj-list');
      objs.forEach(function (text, i) {
        const lab = document.createElement('label');
        lab.className = 'obj';
        lab.innerHTML = '<input type="checkbox" data-i="' + i + '"' + (saved[i] ? ' checked' : '') + '><span>' + text + '</span>';
        lab.querySelector('input').addEventListener('change', function (e) {
          saved[i] = e.target.checked ? 1 : 0;
          try { localStorage.setItem(key, JSON.stringify(saved)); } catch (err) {}
        });
        list.appendChild(lab);
      });
      objScript.replaceWith(box);
    }
  }

  /* ------------------------------------------------------------------
  /* ------------------------------------------------------------------
     2. 公式与作图渲染
     ------------------------------------------------------------------ */
  if (window.MJ) {
    /* 代码里的 $ 不渲染：先给 <code>/<pre> 打标记 */
    window.MJ.autoRender(content);
  }
  if (window.PLOT) window.PLOT.autoRender(content);

  /* ------------------------------------------------------------------
     3. 自测题交互
     用法：
     <div class="quiz" data-answer="B">
       <div class="q">题干</div>
       <button class="opt" data-k="A"><span class="key">A</span>选项</button>
       ...
       <div class="fb">解析…</div>
     </div>
     ------------------------------------------------------------------ */
  content.querySelectorAll('.quiz').forEach(q => {
    const ans = q.dataset.answer;
    const fb = q.querySelector('.fb');
    q.querySelectorAll('.opt').forEach(btn => {
      btn.addEventListener('click', () => {
        if (q.dataset.done === '1') return;
        const k = btn.dataset.k;
        if (k === ans) {
          q.dataset.done = '1';
          btn.classList.add('right');
          if (fb) { fb.classList.add('show'); fb.classList.remove('bad'); }
          recordQuiz(pageId);
        } else {
          btn.classList.add('wrong');
          btn.disabled = true;
          if (fb && !fb.classList.contains('show')) {
            fb.classList.add('show', 'bad');
            fb.textContent = '再想一想 —— 这个选项里有一个隐含的假设不成立。';
          }
        }
      });
    });
  });

  function recordQuiz(pid) {
    if (!pid) return;
    try {
      const key = 'math-atelier-quiz';
      const d = JSON.parse(localStorage.getItem(key) || '{}');
      d[pid] = (d[pid] || 0) + 1;
      localStorage.setItem(key, JSON.stringify(d));
    } catch (e) {}
  }

  /* ------------------------------------------------------------------
     5. "标记为已读"
     ------------------------------------------------------------------ */
  if (pageId && pageId !== 'index') {
    const wrap = document.createElement('div');
    wrap.style.cssText = 'margin-top:2.6rem;font-family:var(--sans);font-size:.8rem;color:var(--muted)';
    const btn = document.createElement('label');
    btn.style.cssText = 'cursor:pointer;display:inline-flex;gap:.5rem;align-items:center;padding:.45rem .8rem;border:1px solid var(--line);border-radius:3px;background:var(--paper-2)';
    btn.innerHTML = '<input type="checkbox" id="mark-done"' + (done[pageId] ? ' checked' : '') + '> 标记本单元为已完成';
    wrap.appendChild(btn);
    content.appendChild(wrap);
    btn.querySelector('input').addEventListener('change', e => {
      const d = readProgress();
      if (e.target.checked) d[pageId] = 1; else delete d[pageId];
      writeProgress(d);
    });
  }

  function readProgress() {
    try { return JSON.parse(localStorage.getItem('math-atelier-progress') || '{}'); }
    catch (e) { return {}; }
  }
  function writeProgress(d) {
    try { localStorage.setItem('math-atelier-progress', JSON.stringify(d)); } catch (e) {}
  }
})();
