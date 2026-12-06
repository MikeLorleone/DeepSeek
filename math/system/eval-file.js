// system/eval-file.js — 在页面里执行一段 JS 文件（配合 cdp.js 使用）
// 用法见 cdp.js 的 evalScript 参数：传入 @文件路径 会读取文件内容
'use strict';
const fs = require('fs');
module.exports = function load(path) { return fs.readFileSync(path, 'utf8'); };
