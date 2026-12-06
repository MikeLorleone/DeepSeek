// 排查 $ 数量：node system/audit-dollars.js <file>
const fs = require('fs');
const f = process.argv[2];
let h = fs.readFileSync(f, 'utf8');
h = h.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '')
     .replace(/<code[\s\S]*?<\/code>/gi, '').replace(/<pre[\s\S]*?<\/pre>/gi, '')
     .replace(/<!--[\s\S]*?-->/g, '');
h = h.replace(/\$\$[\s\S]*?\$\$/g, '');
const lines = h.split(/\r?\n/);
let total = 0;
lines.forEach((ln, i) => {
  const n = (ln.match(/\$/g) || []).length;
  if (n) { total += n; if (n % 2 === 1) console.log('ODD L' + (i + 1) + ' [' + n + '] ' + ln.trim().slice(0, 160)); }
});
console.log('total $ =', total);
