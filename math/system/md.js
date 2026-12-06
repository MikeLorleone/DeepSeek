/* ==========================================================================
   md.js — 轻量 Markdown 渲染器（离线、无依赖）
   覆盖：标题、段落、列表（嵌套）、代码块、行内代码、引用、表格、
        分隔线、粗体/斜体/删除线、链接、图片、$$ 块公式与 $ 行内公式。
   用法：MD.render(text) -> HTML 字符串
   ========================================================================== */
(function (global) {
  'use strict';

  function esc(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  /* 行内元素（数学先占位，最后交给 MJ 渲染） */
  function inline(s) {
    const stash = [];
    const keep = html => { stash.push(html); return '\u0000' + (stash.length - 1) + '\u0000'; };

    /* 1. 行内代码 `...` */
    s = s.replace(/`([^`]+)`/g, (m, c) => keep('<code>' + esc(c) + '</code>'));
    /* 2. 数学 $...$（不跨越换行，避免误伤） */
    s = s.replace(/(^|[^\\$])\$([^$\n]+?)\$(?!\$)/g, (m, pre, tex) => pre + keep('\u0001' + tex + '\u0001'));
    /* 3. 转义 HTML */
    s = esc(s);
    /* 4. 图片 */
    s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, '<img src="$2" alt="$1" style="max-width:100%">');
    /* 5. 链接 */
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>');
    /* 6. 粗体 / 斜体 / 删除线 */
    s = s.replace(/\*\*\*([^*]+)\*\*\*/g, '<strong><em>$1</em></strong>');
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>');
    s = s.replace(/~~([^~]+)~~/g, '<del>$1</del>');

    /* 7. 还原占位 */
    s = s.replace(/\u0000(\d+)\u0000/g, (m, i) => stash[+i]);
    s = s.replace(/\u0001([\s\S]+?)\u0001/g, (m, tex) => {
      try { return global.MJ ? global.MJ.tex(tex, { display: false }) : '$' + tex + '$'; }
      catch (e) { return '$' + tex + '$'; }
    });
    return s;
  }

  function renderTable(lines) {
    const rows = lines.map(l => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim()));
    const head = rows[0];
    const body = rows.slice(2);
    let h = '<table><thead><tr>' + head.map(c => '<th>' + inline(c) + '</th>').join('') + '</tr></thead><tbody>';
    body.forEach(r => {
      h += '<tr>' + head.map((_, i) => '<td>' + inline(r[i] || '') + '</td>').join('') + '</tr>';
    });
    return h + '</tbody></table>';
  }

  function render(src) {
    const lines = src.replace(/\r\n/g, '\n').split('\n');
    let out = '';
    let i = 0;
    let para = [];

    const flushPara = () => {
      if (!para.length) return;
      out += '<p>' + inline(para.join('\n')) + '</p>\n';
      para = [];
    };

    while (i < lines.length) {
      const line = lines[i];

      /* 代码块 */
      if (/^\s*```/.test(line)) {
        flushPara();
        const lang = line.trim().replace(/^```/, '');
        const buf = [];
        i++;
        while (i < lines.length && !/^\s*```/.test(lines[i])) { buf.push(lines[i]); i++; }
        i++;
        out += '<pre><code' + (lang ? ' data-lang="' + esc(lang) + '"' : '') + '>' + esc(buf.join('\n')) + '</code></pre>\n';
        continue;
      }

      /* 独立 $$ 块 */
      if (/^\s*\$\$/.test(line)) {
        flushPara();
        const buf = [];
        let cur = line.trim().replace(/^\$\$/, '');
        let closed = cur.indexOf('$$') >= 0;
        if (!closed) buf.push(cur); else { buf.push(cur.replace(/\$\$.*$/, '')); }
        i++;
        while (i < lines.length && !closed) {
          if (lines[i].indexOf('$$') >= 0) {
            buf.push(lines[i].replace(/\$\$.*$/, ''));
            closed = true;
            i++;
            break;
          }
          buf.push(lines[i]); i++;
        }
        const tex = buf.join('\n').trim();
        out += '<div class="eq">' + (global.MJ ? global.MJ.tex(tex, { display: true }) : '<pre>' + esc(tex) + '</pre>') + '</div>\n';
        continue;
      }

      /* 标题 */
      const hm = line.match(/^(#{1,6})\s+(.*)$/);
      if (hm) {
        flushPara();
        const lv = hm[1].length;
        const text = inline(hm[2]);
        const id = 'h' + (out.length) + Math.random().toString(36).slice(2, 6);
        out += '<h' + lv + ' id="' + id + '">' + text + '</h' + lv + '>\n';
        i++;
        continue;
      }

      /* 分隔线 */
      if (/^\s*(---|\*\*\*|___)\s*$/.test(line)) {
        flushPara(); out += '<hr>\n'; i++; continue;
      }

      /* 引用 */
      if (/^\s*>/.test(line)) {
        flushPara();
        const buf = [];
        while (i < lines.length && /^\s*>/.test(lines[i])) {
          buf.push(lines[i].replace(/^\s*>\s?/, ''));
          i++;
        }
        out += '<blockquote>' + render(buf.join('\n')) + '</blockquote>\n';
        continue;
      }

      /* 表格 */
      if (/^\s*\|/.test(line) && i + 1 < lines.length && /^\s*\|?[\s:-]+\|/.test(lines[i + 1])) {
        flushPara();
        const buf = [];
        while (i < lines.length && /^\s*\|/.test(lines[i])) { buf.push(lines[i]); i++; }
        out += renderTable(buf) + '\n';
        continue;
      }

      /* 列表 */
      const lm = line.match(/^(\s*)([-*+]|\d+\.)\s+(.*)$/);
      if (lm) {
        flushPara();
        const ordered = /\d/.test(lm[2]);
        out += ordered ? '<ol>' : '<ul>';
        let baseIndent = lm[1].length;
        while (i < lines.length) {
          const m = lines[i].match(/^(\s*)([-*+]|\d+\.)\s+(.*)$/);
          if (!m) {
            /* 列表项的续行 */
            if (lines[i].trim() && !/^\s*([-*+]|\d+\.)\s/.test(lines[i]) && lines[i].trim() !== '') {
              out += ' ' + inline(lines[i].trim());
              i++;
              continue;
            }
            break;
          }
          if (m[1].length < baseIndent) break;
          if (m[1].length === baseIndent) {
            out += '<li>' + inline(m[3]);
          } else {
            out += '<li style="list-style:none">' + inline(m[3]);
          }
          i++;
          /* 看下一行是否同级新项 */
          if (i < lines.length) {
            const n = lines[i].match(/^(\s*)([-*+]|\d+\.)\s/);
            if (!n || n[1].length < baseIndent) { out += '</li>'; break; }
          } else { out += '</li>'; }
        }
        out += ordered ? '</ol>\n' : '</ul>\n';
        continue;
      }

      /* 空行 */
      if (!line.trim()) { flushPara(); i++; continue; }

      para.push(line);
      i++;
    }
    flushPara();
    return out;
  }

  global.MD = { render: render, inline: inline };
})(typeof window !== 'undefined' ? window : globalThis);
