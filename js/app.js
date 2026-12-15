/* ============================================================
   C++ & Data Structures — interactive textbook
   Single-page app: router, renderers, walkthrough player,
   quiz, search, progress store and a g++ code runner.
   ============================================================ */
(function () {
  'use strict';

  var CURR = window.CURRICULUM || { chapters: [] };
  var CHAPTERS = CURR.chapters.slice().sort(function (a, b) { return a.id - b.id; });

  var PARTS = {
    1: { name: 'Part I · Fundamentals of Programming', desc: 'Computers, values, decisions, loops, functions, and lists.' },
    2: { name: 'Part II · Object-Oriented Programming', desc: 'Classes, objects, references, abstraction, inheritance, and exceptions.' },
    3: { name: 'Part III · Data Structures and Advanced Topics', desc: 'Recursion, algorithm analysis, sorting, linked structures, trees, hashing, and graphs.' }
  };

  var CODE = {};      // id -> { code, stdin }
  var WTS = {};       // id -> walkthrough data
  var uid = 0;

  /* ---------- small helpers ---------- */

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
  function byId(id) {
    for (var i = 0; i < CHAPTERS.length; i++) if (CHAPTERS[i].id === Number(id)) return CHAPTERS[i];
    return null;
  }
  function pad(n) { return n < 10 ? '0' + n : String(n); }

  /* ---------- markdown-lite ---------- */

  function inline(t) {
    return t
      .replace(/`([^`]+)`/g, function (m, p) { return '<code class="ic">' + p + '</code>'; })
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[\s(])\*([^*\n]+)\*/g, '$1<em>$2</em>')
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>');
  }

  function table(rows) {
    var cells = rows.map(function (r) {
      return r.replace(/^\s*\|/, '').replace(/\|\s*$/, '').split('|').map(function (c) { return c.trim(); });
    });
    if (cells.length > 1 && cells[1].every(function (c) { return /^:?-{2,}:?$/.test(c); })) cells.splice(1, 1);
    var head = cells.shift() || [];
    var html = '<div class="table-wrap"><table><thead><tr>';
    head.forEach(function (h) { html += '<th>' + inline(h) + '</th>'; });
    html += '</tr></thead><tbody>';
    cells.forEach(function (row) {
      html += '<tr>';
      for (var i = 0; i < head.length; i++) html += '<td>' + inline(row[i] || '') + '</td>';
      html += '</tr>';
    });
    return html + '</tbody></table></div>';
  }

  function md(src) {
    var fences = [];
    src = String(src).replace(/^[ \t]*```[^\n]*\n?([\s\S]*?)^[ \t]*```[ \t]*$/gm, function (m, body) {
      fences.push(body.replace(/\n$/, ''));
      return '\u0000F' + (fences.length - 1) + '\u0000';
    });
    var lines = esc(src).split('\n');
    var out = [], i = 0;
    while (i < lines.length) {
      var line = lines[i];
      var fence = line.match(/^\u0000F(\d+)\u0000$/);
      if (fence) {
        out.push('<div class="codeblock"><pre class="cb-code"><code>' + hl(fences[Number(fence[1])]) + '</code></pre></div>');
        i++;
        continue;
      }
      if (!line.trim()) { i++; continue; }

      if (/^\s*\|/.test(line)) {
        var rows = [];
        while (i < lines.length && /^\s*\|/.test(lines[i])) { rows.push(lines[i]); i++; }
        out.push(table(rows));
        continue;
      }
      if (/^\s*[-*]\s+/.test(line)) {
        var items = [];
        while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
          items.push(lines[i].replace(/^\s*[-*]\s+/, ''));
          i++;
        }
        out.push('<ul>' + items.map(function (t) { return '<li>' + inline(t) + '</li>'; }).join('') + '</ul>');
        continue;
      }
      if (/^\s*\d+[.)]\s+/.test(line)) {
        var oitems = [];
        while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) {
          oitems.push(lines[i].replace(/^\s*\d+[.)]\s+/, ''));
          i++;
        }
        out.push('<ol>' + oitems.map(function (t) { return '<li>' + inline(t) + '</li>'; }).join('') + '</ol>');
        continue;
      }
      if (/^\s*###\s+/.test(line)) {
        out.push('<h4>' + inline(line.replace(/^\s*###\s+/, '')) + '</h4>');
        i++;
        continue;
      }
      if (/^\s*&gt;\s?/.test(line)) {
        var q = [];
        while (i < lines.length && /^\s*&gt;\s?/.test(lines[i])) {
          q.push(lines[i].replace(/^\s*&gt;\s?/, ''));
          i++;
        }
        out.push('<blockquote>' + inline(q.join(' ')) + '</blockquote>');
        continue;
      }
      var para = [];
      while (i < lines.length && lines[i].trim() &&
             !/^\s*([-*]|\d+[.)])\s+/.test(lines[i]) &&
             !/^\s*(###|&gt;|\|)/.test(lines[i])) {
        para.push(lines[i].trim());
        i++;
      }
      if (para.length) out.push('<p>' + inline(para.join(' ')) + '</p>');
      else i++;
    }
    return out.join('\n');
  }

  /* ---------- C++ highlighter ---------- */

  var KW = {};
  'alignas alignof and and_eq asm auto bitand bitor bool break case catch char class compl concept const consteval constexpr const_cast continue decltype default delete do double dynamic_cast else enum explicit export extern false float for friend goto if inline int long mutable namespace new noexcept not not_eq nullptr operator or or_eq private protected public register reinterpret_cast requires return short signed sizeof static static_assert static_cast struct switch template this thread_local throw true try typedef typeid typename union unsigned using virtual void volatile wchar_t while xor xor_eq'.split(' ')
    .forEach(function (k) { KW[k] = 1; });
  var BI = {};
  'std string vector map set multimap multiset unordered_map unordered_set list deque stack queue priority_queue pair array bitset tuple cout cin cerr clog endl getline setprecision setw setfill fixed boolalpha hex dec oct push_back pop_back begin end size empty insert erase find substr length c_str at front back clear resize reserve sort stable_sort lower_bound upper_bound binary_search accumulate min_element max_element reverse swap move make_pair make_shared unique_ptr shared_ptr ifstream ofstream fstream stringstream istringstream ostringstream rand srand time strlen strcpy strcmp strcat strncpy sizeof printf scanf pow sqrt fabs ceil floor round abs max min toupper tolower isdigit isalpha isspace exit'.split(' ')
    .forEach(function (k) { BI[k] = 1; });
  var EX = {};
  'exception runtime_error logic_error out_of_range invalid_argument overflow_error length_error domain_error bad_alloc'.split(' ')
    .forEach(function (k) { EX[k] = 1; });

  var TOK = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(^[ \t]*#[^\n]*)|(\b\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?[fFuUlL]*\b)|([A-Za-z_]\w*)/gm;

  function hl(code) {
    var html = '', last = 0, m;
    TOK.lastIndex = 0;
    while ((m = TOK.exec(code))) {
      html += esc(code.slice(last, m.index));
      var tok = m[0];
      if (m[1]) html += '<span class="t-com">' + esc(tok) + '</span>';
      else if (m[2]) html += '<span class="t-str">' + esc(tok) + '</span>';
      else if (m[3]) html += '<span class="t-pre">' + esc(tok) + '</span>';
      else if (m[4]) html += '<span class="t-num">' + esc(tok) + '</span>';
      else {
        var before = code.slice(0, m.index);
        var after = code.slice(m.index + tok.length);
        var prevChar = before.slice(-1);
        if (KW[tok]) html += '<span class="t-kw">' + tok + '</span>';
        else if (EX[tok]) html += '<span class="t-ex">' + tok + '</span>';
        else if (BI[tok]) html += '<span class="t-bi">' + tok + '</span>';
        else if (/^\s*\(/.test(after) && !/[\w:.]/.test(prevChar)) html += '<span class="t-fn">' + tok + '</span>';
        else html += esc(tok);
      }
      last = m.index + tok.length;
    }
    return html + esc(code.slice(last));
  }

  function codeBlock(c) {
    var id = 'code' + (++uid);
    CODE[id] = { code: c.code || '', stdin: c.stdin || '' };
    var h = '<div class="codeblock">' +
      '<div class="cb-head"><span class="cb-title">' + esc(c.title || 'Code') + '</span>' +
      '<span class="cb-actions">' +
      '<button type="button" data-copy="' + id + '">Copy</button>' +
      '<button type="button" class="cb-run" data-run="' + id + '">▶ Run</button>' +
      '</span></div>' +
      '<pre class="cb-code" id="' + id + '"><code>' + hl(c.code || '') + '</code></pre>';
    if (c.output) {
      h += '<div class="cb-out"><span class="cb-out-label">Output</span><pre>' + esc(c.output) + '</pre></div>';
    }
    return h + '<div class="cb-runout" hidden></div></div>';
  }

  function callout(c) {
    if (!c) return '';
    var icons = { note: 'i', tip: '★', warning: '!', key: '✓' };
    return '<div class="callout ' + esc(c.type || 'note') + '">' +
      '<span class="co-icon">' + (icons[c.type] || 'i') + '</span>' +
      '<div class="co-body"><span class="co-title">' + esc(c.title || 'Note') + '</span>' + md(c.text || '') + '</div></div>';
  }

  /* ---------- walkthrough ---------- */

  function walkthrough(w) {
    if (!w || !w.steps || !w.steps.length) return '';
    var id = 'wt' + (++uid);
    var lines = (w.code || '').split('\n');
    WTS[id] = { steps: w.steps, index: 0 };
    var h = '<div class="walkthrough" data-wt="' + id + '">' +
      '<div class="wt-head"><span class="wt-badge">Walkthrough</span>' +
      '<span class="wt-title">' + esc(w.title || 'Step-by-step trace') + '</span></div>' +
      '<div class="wt-grid"><div class="wt-code">';
    lines.forEach(function (ln, i) {
      h += '<div class="wt-line" data-line="' + (i + 1) + '"><span class="ln">' + (i + 1) + '</span><span>' + esc(ln || ' ') + '</span></div>';
    });
    h += '</div><div class="wt-side">' +
      '<div class="wt-note"></div><div class="wt-vars-wrap"></div>' +
      '<div class="wt-controls">' +
      '<button type="button" data-wt-prev disabled>◀ Back</button>' +
      '<span class="wt-count"></span>' +
      '<button type="button" data-wt-next>Next ▶</button></div>' +
      '</div></div></div>';
    return h;
  }

  function drawWalkthrough(root) {
    var id = root.getAttribute('data-wt');
    var st = WTS[id];
    if (!st) return;
    var step = st.steps[st.index];
    var prevVars = st.index > 0 ? (st.steps[st.index - 1].vars || {}) : {};

    $$('.wt-line', root).forEach(function (el) {
      var n = Number(el.getAttribute('data-line'));
      el.classList.toggle('is-current', n === step.line);
    });
    $('.wt-note', root).innerHTML = md(step.note || '');
    $('.wt-count', root).textContent = (st.index + 1) + ' / ' + st.steps.length;

    var vars = step.vars || {};
    var keys = Object.keys(vars);
    var vh = '<table class="wt-vars"><caption>Variables</caption>';
    if (!keys.length) {
      vh += '<tr><td class="empty">no variables yet</td></tr>';
    } else {
      keys.forEach(function (k) {
        var changed = !(k in prevVars) || String(prevVars[k]) !== String(vars[k]);
        vh += '<tr class="' + (changed ? 'new' : '') + '"><th>' + esc(k) + '</th><td class="val">' + esc(vars[k]) + '</td></tr>';
      });
    }
    vh += '</table>';
    $('.wt-vars-wrap', root).innerHTML = vh;

    $('[data-wt-prev]', root).disabled = st.index === 0;
    $('[data-wt-next]', root).disabled = st.index === st.steps.length - 1;

    var current = $('.wt-line.is-current', root);
    if (current && current.scrollIntoView && root.offsetParent !== null) {
      var box = $('.wt-code', root);
      if (box && current.offsetTop > box.scrollTop + box.clientHeight - 40) {
        box.scrollTop = current.offsetTop - box.clientHeight + 60;
      }
    }
  }

  /* ---------- progress ---------- */

  var PKEY = 'liangpy.progress.v1';
  var progress = loadProgress();
  function loadProgress() {
    try { return JSON.parse(localStorage.getItem(PKEY)) || {}; } catch (e) { return {}; }
  }
  function saveProgress() {
    try { localStorage.setItem(PKEY, JSON.stringify(progress)); } catch (e) {}
    paintProgress();
  }
  function chProg(id) {
    if (!progress[id]) progress[id] = { done: false, solved: {}, quiz: {} };
    return progress[id];
  }
  function paintProgress() {
    var done = 0;
    CHAPTERS.forEach(function (c) { if (progress[c.id] && progress[c.id].done) done++; });
    var fill = $('#pp-fill'), text = $('#pp-text');
    if (fill) fill.style.width = (CHAPTERS.length ? (done / CHAPTERS.length) * 100 : 0) + '%';
    if (text) text.textContent = done + ' / ' + CHAPTERS.length;
    $$('.nav a[data-ch]').forEach(function (a) {
      var p = progress[a.getAttribute('data-ch')];
      var mark = $('.done', a);
      if (mark) mark.textContent = p && p.done ? '✓' : '';
    });
  }

  /* ---------- navigation ---------- */

  function buildNav() {
    var html = '';
    var part = 0;
    CHAPTERS.forEach(function (c) {
      if (c.part !== part) {
        part = c.part;
        html += '<div class="nav-part">' + esc((PARTS[part] || {}).name || 'Part ' + part) + '</div>';
      }
      html += '<a href="#/ch/' + c.id + '" data-ch="' + c.id + '">' +
        '<span class="n">' + pad(c.id) + '</span><span>' + esc(c.title) + '</span><span class="done"></span></a>';
    });
    $('#nav').innerHTML = html;
    paintProgress();
  }

  function setActiveNav(chId) {
    $$('.nav a').forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('data-ch') === String(chId));
    });
  }

  /* ---------- home ---------- */

  function homeView() {
    var totalSections = 0, totalProblems = 0, totalExamples = 0, totalQuiz = 0;
    CHAPTERS.forEach(function (c) {
      totalSections += (c.sections || []).length;
      totalProblems += (c.problems || []).length;
      totalExamples += (c.examples || []).length;
      totalQuiz += (c.quiz || []).length;
    });
    var first = CHAPTERS[0];
    var html = '<div class="hero">' +
      '<p class="eyebrow">An interactive textbook · C++17</p>' +
      '<h1>Computer science, <em>built up one program at a time</em>.</h1>' +
      '<p class="lede">A complete course in C++ programming, data structures and algorithms in the style of Daniel Liang: short readings, complete example programs, step-by-step traces of how the computer thinks, practice problems with full solutions, and code you can compile and run in the page.</p>' +
      '<div class="hero-actions">' +
      (first ? '<a class="btn-primary" href="#/ch/' + first.id + '">Start with Chapter ' + first.id + '</a>' : '') +
      '<a class="btn-secondary" href="#/playground">Open the playground</a>' +
      '</div>' +
      '<div class="home-stats">' +
      '<div class="stat"><b>' + CHAPTERS.length + '</b><span>chapters</span></div>' +
      '<div class="stat"><b>' + totalSections + '</b><span>reading sections</span></div>' +
      '<div class="stat"><b>' + totalExamples + '</b><span>worked examples</span></div>' +
      '<div class="stat"><b>' + (totalProblems + totalQuiz) + '</b><span>problems &amp; quiz items</span></div>' +
      '</div></div>';

    [1, 2, 3].forEach(function (p) {
      var list = CHAPTERS.filter(function (c) { return c.part === p; });
      if (!list.length) return;
      html += '<section class="part"><h2>' + esc(PARTS[p].name) + '</h2>' +
        '<p class="part-desc">' + esc(PARTS[p].desc) + '</p><div class="ch-grid">';
      list.forEach(function (c) {
        var done = progress[c.id] && progress[c.id].done;
        html += '<a class="ch-card' + (done ? ' is-done' : '') + '" href="#/ch/' + c.id + '">' +
          '<span class="cc-num">Chapter ' + pad(c.id) + '</span>' +
          '<span class="cc-title">' + esc(c.title) + '</span>' +
          '<span class="cc-meta">' + (c.sections || []).length + ' sections · ' +
          (c.problems || []).length + ' problems</span></a>';
      });
      html += '</div></section>';
    });

    html += '<footer class="site-foot"><span>Style after Daniel Liang’s <em>Introduction to C++ Programming and Data Structures</em>. ' +
      'The content here is original and written for C++17.</span></footer>';
    return html;
  }

  /* ---------- chapter ---------- */

  function chapterView(ch) {
    var p = chProg(ch.id);
    var h = '<header class="chapter-head">' +
      '<p class="eyebrow">' + esc((PARTS[ch.part] || {}).name || '') + ' · Chapter ' + pad(ch.id) + '</p>' +
      '<h1>' + esc(ch.title) + '</h1>' +
      (ch.subtitle ? '<p class="chapter-sub">' + esc(ch.subtitle) + '</p>' : '') +
      '<div class="chapter-meta">' +
      '<span class="chip chip-accent">' + (ch.sections || []).length + ' sections</span>' +
      '<span class="chip">' + (ch.examples || []).length + ' worked examples</span>' +
      '<span class="chip">' + (ch.problems || []).length + ' problems</span>' +
      '<span class="chip">' + (ch.quiz || []).length + ' self-check questions</span>' +
      (p.done ? '<span class="chip chip-accent">Completed ✓</span>' : '') +
      '</div></header>';

    if (ch.objectives && ch.objectives.length) {
      h += '<section class="objectives"><h2>What you will learn</h2><ul>';
      ch.objectives.forEach(function (o) { h += '<li>' + inline(esc(o)) + '</li>'; });
      h += '</ul></section>';
    }

    (ch.sections || []).forEach(function (s, i) {
      h += '<section class="section" id="s-' + ch.id + '-' + (i + 1) + '">' +
        '<h2><span class="sec-num">' + esc(s.id || (ch.id + '.' + (i + 1))) + '</span>' + esc(s.title) + '</h2>' +
        '<div class="prose">' + md((s.body || []).join('\n\n')) + '</div>';
      (s.code || []).forEach(function (c) { h += codeBlock(c); });
      h += callout(s.callout);
      h += walkthrough(s.walkthrough);
      if (s.keypoints && s.keypoints.length) {
        h += '<div class="keypoints"><h4>Key points</h4><ul>';
        s.keypoints.forEach(function (k) { h += '<li>' + inline(esc(k)) + '</li>'; });
        h += '</ul></div>';
      }
      h += '</section>';
    });

    if ((ch.examples || []).length) {
      h += '<div class="examples-head"><h2>Worked examples</h2>' +
        '<p class="section-intro">Each example shows the problem, the reasoning, the complete program, and the output.</p></div>';
      ch.examples.forEach(function (ex, i) {
        h += '<article class="example"><h3><span class="ex-tag">Example</span>' + esc(ex.title) + '</h3>';
        if (ex.statement) h += '<div class="statement prose">' + md(ex.statement) + '</div>';
        if (ex.approach && ex.approach.length) {
          h += '<div class="statement"><strong>Approach.</strong></div><ol class="approach">';
          ex.approach.forEach(function (a) { h += '<li>' + inline(esc(a)) + '</li>'; });
          h += '</ol>';
        }
        if (ex.code) h += codeBlock({ title: 'Program', code: ex.code, output: ex.output, stdin: ex.stdin });
        if (ex.discussion) h += '<div class="discussion prose">' + md(ex.discussion) + '</div>';
        h += '</article>';
      });
    }

    if ((ch.problems || []).length) {
      h += '<div class="problems-head"><h2>Practice problems</h2>' +
        '<p class="section-intro">Try each problem before you open the solution. The hint is there if you get stuck.</p></div>';
      ch.problems.forEach(function (pb, i) {
        var pid = 'p-' + ch.id + '-' + (i + 1);
        var solved = p.solved[pid];
        h += '<article class="problem' + (solved ? ' solved' : '') + '" id="' + pid + '">' +
          '<div class="p-head"><span class="p-num">' + ch.id + '.' + (i + 1) + '</span>' +
          '<h3 class="p-title">' + esc(pb.title) + '</h3>' +
          '<span class="p-level">' + '★'.repeat(pb.level || 1) + '</span></div>' +
          '<div class="prompt prose">' + md(pb.prompt) + '</div>' +
          '<div class="p-actions">' +
          (pb.hint ? '<button type="button" data-toggle="hint">Show hint</button>' : '') +
          '<button type="button" data-toggle="solution">Show solution</button>' +
          '<button type="button" data-solve aria-pressed="' + (solved ? 'true' : 'false') + '">' +
          (solved ? 'Solved ✓' : 'Mark solved') + '</button></div>';
        if (pb.hint) h += '<div class="p-hint" hidden>' + inline(esc(pb.hint)) + '</div>';
        if (pb.solution) {
          h += '<div class="p-solution" hidden><span class="sol-label">Solution</span>' +
            codeBlock({ title: 'solution.py', code: pb.solution, output: pb.output, stdin: pb.stdin }) +
            (pb.explain ? '<div class="explain prose">' + md(pb.explain) + '</div>' : '') + '</div>';
        }
        h += '</article>';
      });
    }

    if ((ch.quiz || []).length) {
      h += '<div class="quiz-head"><h2>Self-check</h2>' +
        '<p class="section-intro">Answer to see an explanation. Your answers are saved in this browser.</p></div><div class="quiz">';
      ch.quiz.forEach(function (q, qi) {
        h += '<div class="q" data-q="' + qi + '"><p class="q-stem"><span class="qn">' + (qi + 1) + '.</span>' +
          '<span>' + inline(esc(q.q)) + '</span></p><div class="q-opts">';
        (q.options || []).forEach(function (o, oi) {
          h += '<button type="button" data-opt="' + oi + '">' + inline(esc(o)) + '</button>';
        });
        h += '</div><div class="q-explain" hidden></div></div>';
      });
      h += '</div>';
    }

    var idx = CHAPTERS.indexOf(ch);
    var prev = CHAPTERS[idx - 1], next = CHAPTERS[idx + 1];
    h += '<div class="chapter-foot">' +
      '<button type="button" class="complete-btn' + (p.done ? ' is-done' : '') + '" data-complete>' +
      (p.done ? 'Mark as not read' : 'Mark chapter complete') + '</button>' +
      '<div class="pager">' +
      (prev ? '<a href="#/ch/' + prev.id + '"><small>← Previous</small><span>' + esc(prev.title) + '</span></a>' : '') +
      (next ? '<a href="#/ch/' + next.id + '"><small>Next →</small><span>' + esc(next.title) + '</span></a>' : '') +
      '</div></div>';

    return h;
  }

  /* ---------- playground ---------- */

  var PG_SAMPLES = [
    { name: 'Hello, world', code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello, world!" << endl;\n    return 0;\n}\n' },
    { name: 'Read input', code: '#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    string name;\n    int age;\n    cout << "Your name:" << endl;\n    cin >> name;\n    cout << "Your age:" << endl;\n    cin >> age;\n    cout << "Hello " << name << endl;\n    cout << "Next year you are " << age + 1 << endl;\n    return 0;\n}\n' },
    { name: 'Loop with a trace', code: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int total = 0;\n    for (int i = 1; i <= 5; i++) {\n        total += i;\n        cout << i << " " << total << endl;\n    }\n    return 0;\n}\n' },
    { name: 'A class', code: '#include <iostream>\nusing namespace std;\n\nclass Circle {\nprivate:\n    double r;\npublic:\n    Circle(double radius) { r = radius; }\n    double area() const { return 3.14159 * r * r; }\n};\n\nint main() {\n    Circle c(2);\n    cout << c.area() << endl;\n    return 0;\n}\n' },
    { name: 'Recursion', code: '#include <iostream>\nusing namespace std;\n\nint fib(int n) {\n    if (n < 2) return n;\n    return fib(n - 1) + fib(n - 2);\n}\n\nint main() {\n    for (int i = 0; i < 10; i++) cout << fib(i) << " ";\n    cout << endl;\n    return 0;\n}\n' }
  ];

  function playgroundView() {
    var h = '<div class="pg-head"><h1>Code playground</h1>' +
      '<p>Write C++ here and compile it with real g++ on a remote server. Put any values that <code class="ic">cin</code> should read in the input box: one value per line.</p></div>' +
      '<div class="pg-grid"><div class="pg-editor"><div class="pg-toolbar">' +
      '<span>main.py</span><div class="spacer"></div>' +
      '<select id="pg-sample" aria-label="Load an example">' +
      '<option value="">Load example…</option>' +
      PG_SAMPLES.map(function (s, i) { return '<option value="' + i + '">' + esc(s.name) + '</option>'; }).join('') +
      '</select><button type="button" class="run" id="pg-run">▶ Run</button></div>' +
      '<textarea id="pg-code" spellcheck="false" aria-label="C++ source code">' + esc(PG_SAMPLES[2].code) + '</textarea></div>' +
      '<div class="pg-side">' +
      '<div class="pg-block"><h3>Standard input</h3><textarea id="pg-stdin" spellcheck="false" placeholder="one value per line" aria-label="Standard input"></textarea></div>' +
      '<div class="pg-block"><h3>Output</h3><pre id="pg-out"></pre>' +
      '<p class="pg-note">The code is compiled by g++ on a remote build server, so the page needs a network connection. A run takes a few seconds.</p></div>' +
      '</div></div>';
    return h;
  }

  /* ---------- remote g++ compiler ---------- */

  var COMPILER_URL = 'https://wandbox.org/api/compile.json';

  function runCpp(code, stdin, write) {
    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, 40000) : null;
    var payload = {
      code: code,
      compiler: 'gcc-head',
      options: 'warning,c++17',
      'compiler-option-raw': '-O0',
      stdin: stdin || ''
    };
    return fetch(COMPILER_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller ? controller.signal : undefined
    }).then(function (res) {
      if (!res.ok) throw new Error('The compiler service answered ' + res.status + '.');
      return res.json();
    }).then(function (data) {
      if (data.compiler_error) write(data.compiler_error, 'err');
      if (data.program_output) write(data.program_output);
      if (data.program_error) write(data.program_error, 'err');
      if (!data.compiler_error && !data.program_output && !data.program_error) write('(no output)');
      if (data.status !== '0' && !data.compiler_error) write('[program exited with status ' + data.status + ']', 'err');
    }).catch(function (err) {
      var msg = err && err.name === 'AbortError'
        ? 'The compiler did not answer in 40 seconds.'
        : String((err && err.message) || err);
      write(msg + '\nCheck your connection, then try again. You can also copy the program and compile it with g++ yourself.', 'err');
    }).then(function () { if (timer) clearTimeout(timer); });
  }

  /* ---------- events ---------- */

  function onClick(e) {
    var t = e.target;
    if (!(t instanceof Element)) return;
    var btn = t.closest('button');
    var a = t.closest('a');

    if (a && a.id !== 'menu-btn' && a.closest('.sidebar')) closeNav();

    if (!btn) return;

    if (btn.hasAttribute('data-wt-next') || btn.hasAttribute('data-wt-prev')) {
      var wt = btn.closest('.walkthrough');
      var st = WTS[wt.getAttribute('data-wt')];
      st.index += btn.hasAttribute('data-wt-next') ? 1 : -1;
      st.index = Math.max(0, Math.min(st.steps.length - 1, st.index));
      drawWalkthrough(wt);
      return;
    }

    if (btn.hasAttribute('data-copy')) {
      var src = (CODE[btn.getAttribute('data-copy')] || {}).code || '';
      var done = function () {
        var old = btn.textContent;
        btn.textContent = 'Copied';
        setTimeout(function () { btn.textContent = old; }, 1200);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(src).then(done, function () {});
      } else {
        var ta = document.createElement('textarea');
        ta.value = src;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); done(); } catch (err) {}
        ta.remove();
      }
      return;
    }

    if (btn.hasAttribute('data-run')) {
      var box = btn.closest('.codeblock');
      var out = $('.cb-runout', box);
      var entry = CODE[btn.getAttribute('data-run')] || { code: '', stdin: '' };
      btn.disabled = true;
      btn.textContent = 'Compiling…';
      out.hidden = false;
      out.innerHTML = '<span class="run-head">Compiling and running with g++…</span>';
      var head = 'Output' + (entry.stdin ? ' · stdin: ' + entry.stdin.replace(/\n/g, ' ⏎ ') : '');
      var started = false;
      runCpp(entry.code, entry.stdin, function (line, kind) {
        if (!started) {
          out.innerHTML = '<span class="run-head">' + esc(head) + '</span>';
          started = true;
        }
        var span = document.createElement('span');
        if (kind === 'err') span.className = 'err';
        span.textContent = line;
        out.appendChild(span);
      }).then(function () {
        btn.disabled = false;
        btn.textContent = '▶ Run';
        if (!out.textContent.trim()) out.innerHTML = '<span class="run-head">Finished</span><span class="ok">(no output)</span>';
      });
      return;
    }

    if (btn.hasAttribute('data-toggle')) {
      var pb = btn.closest('.problem');
      var isHint = btn.getAttribute('data-toggle') === 'hint';
      var panel = isHint ? $('.p-hint', pb) : $('.p-solution', pb);
      if (!panel) return;
      var show = panel.hidden;
      panel.hidden = !show;
      btn.textContent = (isHint ? (show ? 'Hide hint' : 'Show hint') : (show ? 'Hide solution' : 'Show solution'));
      return;
    }

    if (btn.hasAttribute('data-solve')) {
      var card = btn.closest('.problem');
      var chId = btn.closest('.content').getAttribute('data-ch');
      var pr = chProg(chId);
      var pid = card.id;
      var nowSolved = !pr.solved[pid];
      if (nowSolved) pr.solved[pid] = true; else delete pr.solved[pid];
      card.classList.toggle('solved', nowSolved);
      btn.setAttribute('aria-pressed', nowSolved ? 'true' : 'false');
      btn.textContent = nowSolved ? 'Solved ✓' : 'Mark solved';
      saveProgress();
      return;
    }

    if (btn.hasAttribute('data-complete')) {
      var root = btn.closest('.content');
      var id = root.getAttribute('data-ch');
      var pr2 = chProg(id);
      pr2.done = !pr2.done;
      btn.classList.toggle('is-done', pr2.done);
      btn.textContent = pr2.done ? 'Mark as not read' : 'Mark chapter complete';
      saveProgress();
      var meta = $('.chapter-meta');
      if (meta) {
        var chip = $('.chip-done', meta);
        if (pr2.done && !chip) {
          var s = document.createElement('span');
          s.className = 'chip chip-accent chip-done';
          s.textContent = 'Completed ✓';
          meta.appendChild(s);
        } else if (!pr2.done && chip) {
          chip.remove();
        }
      }
      return;
    }

    if (btn.hasAttribute('data-opt')) {
      var qEl = btn.closest('.q');
      if (qEl.getAttribute('data-answered')) return;
      var qIndex = Number(qEl.getAttribute('data-q'));
      var chRoot = btn.closest('.content');
      var chap = byId(chRoot.getAttribute('data-ch'));
      var quizItem = (chap.quiz || [])[qIndex];
      var chosen = Number(btn.getAttribute('data-opt'));
      var explain = $('.q-explain', qEl);
      $$('.q-opts button', qEl).forEach(function (b, i) {
        b.disabled = true;
        if (i === quizItem.answer) {
          b.classList.add('correct');
          b.insertAdjacentHTML('beforeend', '<span class="ok-mark">correct</span>');
        } else if (i === chosen) {
          b.classList.add('wrong');
          b.insertAdjacentHTML('beforeend', '<span class="ok-mark">your answer</span>');
        }
      });
      explain.hidden = false;
      explain.innerHTML = '<strong>' + (chosen === quizItem.answer ? 'Correct. ' : 'Not quite. ') + '</strong>' +
        md(quizItem.explain || '');
      qEl.setAttribute('data-answered', '1');
      var cp = chProg(chRoot.getAttribute('data-ch'));
      cp.quiz[qIndex] = chosen === quizItem.answer;
      saveProgress();
      return;
    }

    if (btn.id === 'pg-run') {
      var code = $('#pg-code').value;
      var stdin = $('#pg-stdin').value;
      var outEl = $('#pg-out');
      outEl.textContent = '';
      btn.disabled = true;
      btn.textContent = 'Running…';
      runCpp(code, stdin, function (line, kind) {
        var span = document.createElement('span');
        if (kind === 'err') span.className = 'err';
        span.textContent = line;
        outEl.appendChild(span);
      }).then(function () {
        btn.disabled = false;
        btn.textContent = '▶ Run';
        if (!outEl.textContent) outEl.textContent = '(no output)';
      });
      return;
    }
  }

  function onChange(e) {
    if (e.target.id === 'pg-sample') {
      var i = e.target.value;
      if (i !== '') $('#pg-code').value = PG_SAMPLES[Number(i)].code;
    }
  }

  /* ---------- search ---------- */

  var index = null;
  function buildIndex() {
    index = [];
    CHAPTERS.forEach(function (c) {
      var base = 'Chapter ' + c.id + ' · ' + c.title;
      index.push({ ch: c.id, sec: '', title: c.title, text: base + ' ' + (c.objectives || []).join(' ') + ' ' + (c.subtitle || '') });
      (c.sections || []).forEach(function (s, i) {
        var text = [s.title, (s.body || []).join(' '), (s.keypoints || []).join(' ')].join(' ');
        index.push({ ch: c.id, sec: 's-' + c.id + '-' + (i + 1), title: s.title, text: text, secNum: s.id });
      });
      (c.examples || []).forEach(function (ex) {
        index.push({ ch: c.id, sec: '', title: 'Example: ' + ex.title, text: [ex.title, ex.statement, (ex.approach || []).join(' ')].join(' ') });
      });
      (c.problems || []).forEach(function (pb, i) {
        index.push({ ch: c.id, sec: 'p-' + c.id + '-' + (i + 1), title: 'Problem: ' + pb.title, text: [pb.title, pb.prompt, pb.explain || ''].join(' ') });
      });
    });
  }

  function doSearch(q) {
    var box = $('#search-results');
    q = q.trim().toLowerCase();
    if (q.length < 2) { box.hidden = true; box.innerHTML = ''; return; }
    if (!index) buildIndex();
    var terms = q.split(/\s+/);
    var hits = [];
    index.forEach(function (item) {
      var hay = item.text.toLowerCase();
      var score = 0;
      for (var i = 0; i < terms.length; i++) {
        var at = hay.indexOf(terms[i]);
        if (at < 0) { score = 0; break; }
        score += 1 + (item.title.toLowerCase().indexOf(terms[i]) >= 0 ? 3 : 0);
      }
      if (score > 0) hits.push({ item: item, score: score });
    });
    hits.sort(function (a, b) { return b.score - a.score; });
    hits = hits.slice(0, 12);
    if (!hits.length) {
      box.innerHTML = '<div class="sr-empty">No match for “' + esc(q) + '”.</div>';
      box.hidden = false;
      return;
    }
    box.innerHTML = hits.map(function (hit) {
      var it = hit.item;
      var at = it.text.toLowerCase().indexOf(terms[0]);
      var snip = at >= 0 ? it.text.slice(Math.max(0, at - 40), at + 100).replace(/\s+/g, ' ') : '';
      return '<a href="#/ch/' + it.ch + (it.sec ? '/' + it.sec : '') + '">' +
        '<span class="sr-ch">Chapter ' + it.ch + (it.secNum ? ' · §' + esc(it.secNum) : '') + '</span>' +
        '<span class="sr-title">' + esc(it.title) + '</span>' +
        (snip ? '<span class="sr-snip">…' + esc(snip) + '…</span>' : '') + '</a>';
    }).join('');
    box.hidden = false;
  }

  /* ---------- router ---------- */

  function parseRoute() {
    var h = (location.hash || '').replace(/^#/, '');
    if (h === '/playground') return { name: 'playground' };
    var m = h.match(/^\/ch\/(\d+)(?:\/([\w-]+))?/);
    if (m) return { name: 'chapter', id: Number(m[1]), sub: m[2] || '' };
    return { name: 'home' };
  }

  function render() {
    var route = parseRoute();
    var main = $('#main');
    var sr = $('#search-results');
    if (sr) sr.hidden = true;

    if (route.name === 'chapter') {
      var ch = byId(route.id);
      if (!ch) { location.hash = '#/'; return; }
      main.setAttribute('data-ch', ch.id);
      main.innerHTML = chapterView(ch);
      document.title = ch.title + ' — C++ & Data Structures';
      setActiveNav(ch.id);
      $$('.walkthrough', main).forEach(drawWalkthrough);
      if (route.sub) {
        var target = document.getElementById(route.sub);
        if (target) {
          target.scrollIntoView({ block: 'start' });
          if (target.classList.contains('problem')) {
            var sol = $('[data-toggle="solution"]', target);
            if (sol) sol.click();
          }
        }
      } else {
        window.scrollTo(0, 0);
      }
    } else if (route.name === 'playground') {
      main.removeAttribute('data-ch');
      main.innerHTML = playgroundView();
      document.title = 'Code playground — C++ & Data Structures';
      setActiveNav(null);
      window.scrollTo(0, 0);
    } else {
      main.removeAttribute('data-ch');
      main.innerHTML = homeView();
      document.title = 'C++ Programming & Data Structures — An Interactive Textbook';
      setActiveNav(null);
      window.scrollTo(0, 0);
    }
    closeNav();
    paintProgress();
  }

  /* ---------- mobile nav ---------- */

  function openNav() {
    document.body.classList.add('nav-open');
    $('#scrim').hidden = false;
  }
  function closeNav() {
    document.body.classList.remove('nav-open');
    var scrim = $('#scrim');
    if (scrim) scrim.hidden = true;
  }

  /* ---------- boot ---------- */

  document.addEventListener('DOMContentLoaded', function () {
    if (!CHAPTERS.length) {
      $('#main').innerHTML = '<div class="hero"><h1>No chapters found</h1><p class="lede">The content files did not load. Serve the folder over HTTP (for example <code class="ic">python3 -m http.server</code>) and reload.</p></div>';
      return;
    }
    buildNav();
    render();

    $('#menu-btn').addEventListener('click', function () {
      if (document.body.classList.contains('nav-open')) closeNav(); else openNav();
    });
    $('#scrim').addEventListener('click', closeNav);

    var si = $('#search-input');
    var timer = null;
    si.addEventListener('input', function () {
      clearTimeout(timer);
      var v = si.value;
      timer = setTimeout(function () { doSearch(v); }, 120);
    });
    si.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { si.value = ''; $('#search-results').hidden = true; si.blur(); }
      if (e.key === 'Enter') {
        var first = $('#search-results a');
        if (first) { location.hash = first.getAttribute('href'); $('#search-results').hidden = true; si.blur(); }
      }
    });
    document.addEventListener('click', function (e) {
      var s = $('#search-results');
      if (s && !s.hidden && !e.target.closest('.search')) s.hidden = true;
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === '/' && document.activeElement !== si && !/input|textarea/i.test(document.activeElement.tagName)) {
        e.preventDefault();
        si.focus();
      }
    });

    document.addEventListener('click', onClick);
    document.addEventListener('change', onChange);

    window.addEventListener('hashchange', function () {
      render();
      $$('.walkthrough').forEach(drawWalkthrough);
    });
  });
})();
