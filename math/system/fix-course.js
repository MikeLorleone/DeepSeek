// 修复各页面里 course.js 的引用路径（一次性工具）
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');

function walk(d, out) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) {
      if (/^_/.test(e.name) || e.name === 'node_modules') continue;
      walk(p, out);
    } else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

const files = walk(root, []);
for (const f of files) {
  let c = fs.readFileSync(f, 'utf8');
  const dir = path.dirname(f);
  const rel = path.relative(dir, path.join(root, 'system')).split(path.sep).join('/');
  const tag = '<script src="' + (rel ? rel + '/' : '') + 'course.js"></script>';
  let changed = false;

  if (/<script src="\/course\.js"><\/script>/.test(c)) {
    c = c.replace(/<script src="\/course\.js"><\/script>/g, tag);
    changed = true;
  } else if (!/course\.js/.test(c)) {
    c = c.replace(/(<script src="[^"]*mj\.js"><\/script>)/, tag + '\r\n$1');
    changed = true;
  }
  if (changed) {
    fs.writeFileSync(f, c, 'utf8');
    console.log('fixed ' + path.relative(root, f) + '  ->  ' + tag);
  }
}
