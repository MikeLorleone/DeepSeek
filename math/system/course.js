/* ==========================================================================
   course.js — 课程目录数据（shell.js 与 progress 页面共用）
   ========================================================================== */
(function (global) {
  'use strict';
  global.MATH_COURSE = [
    { group: '起点', items: [
      { id: 'index',      file: 'index.html',            title: '开始 · 这本书在读什么',   tag: 'HOME' },
      { id: 'diagnostic', file: 'diagnostic/index.html', title: '诊断 · 你的数学地形图',   tag: '0' },
      { id: 'docs',       file: 'docs/roadmap.html',     title: '32 周路线图',             tag: '§' }
    ]},
    { group: '备忘', items: [
      { id: 'cheatsheet', file: 'docs/cheatsheet.html', title: '一页纸速查表',    tag: '⌘' },
      { id: 'glossary',   file: 'docs/glossary.html',   title: '记号与术语表',      tag: 'α' },
      { id: 'log',        file: 'docs/log.html',        title: '学习日志与错题本',  tag: '✎' },
      { id: 'progress',   file: 'progress/index.html',  title: '我的进度',          tag: '◐' }
    ]},
    { group: '第一阶段 · 重建地基 · 第 1–8 周', items: [
      { id: 'u01', file: 'units/u01.html', title: '逻辑、量词与证明',        tag: '1' },
      { id: 'u02', file: 'units/u02.html', title: '集合、映射与函数',        tag: '2' },
      { id: 'u03', file: 'units/u03.html', title: '极限：无穷小的严格化',    tag: '3' },
      { id: 'u04', file: 'units/u04.html', title: '导数：变化率的几何学',    tag: '4' },
      { id: 'u05', file: 'units/u05.html', title: '积分：累积与面积',        tag: '5' },
      { id: 'u06', file: 'units/u06.html', title: '微积分基本定理与级数',    tag: '6' },
      { id: 'u07', file: 'units/u07.html', title: '线性代数 I：向量与矩阵',  tag: '7' },
      { id: 'u08', file: 'units/u08.html', title: '线性代数 II：特征值',     tag: '8' }
    ]},
    { group: '第二阶段 · 不确定与连续世界 · 第 9–16 周', items: [
      { id: 'u09', file: 'units/u09.html', title: '概率论：不确定性的语言',  tag: '9' },
      { id: 'u10', file: 'units/u10.html', title: '随机变量与统计推断',      tag: '10' },
      { id: 'u11', file: 'units/u11.html', title: '最小二乘与最优化',        tag: '11' },
      { id: 'u12', file: 'units/u12.html', title: '微分方程与系统',          tag: '12' }
    ]},
    { group: '第三阶段 · 变换、离散与综合 · 第 17–32 周', items: [
      { id: 'u13', file: 'units/u13.html', title: '拉普拉斯变换与频率',      tag: '13' },
      { id: 'u14', file: 'units/u14.html', title: '复分析：美的极点',        tag: '14' },
      { id: 'u15', file: 'units/u15.html', title: '离散数学与图论',          tag: '15' },
      { id: 'u16', file: 'units/u16.html', title: '信息论与编码',            tag: '16' },
      { id: 'u17', file: 'units/u17.html', title: '数值方法与计算思维',      tag: '17' },
      { id: 'u18', file: 'units/u18.html', title: '综合项目：从数学到车',    tag: '18' }
    ]},
    { group: '专题 · 落到车上 · 随时可读', items: [
      { id: 'u19', file: 'units/u19.html', title: '卡尔曼滤波：不确定性的最优合成', tag: '19' },
      { id: 'u20', file: 'units/u20.html', title: 'CAN 与实时系统的数学',           tag: '20' }
    ]}
  ];
})(typeof window !== 'undefined' ? window : globalThis);
