/**
 * JATINSEC - simulated terminal
 *
 * SAFETY: this is a pure JavaScript simulation. It never runs real commands,
 * never calls a server, never uses eval/Function/innerHTML, and has no access
 * to files, environment variables or secrets. Every command is a lookup in the
 * COMMANDS table below that returns static text built from public portfolio
 * content. User input is only ever displayed with textContent.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { module.exports = factory(); }
  else { root.JatinsecTerminal = factory(); }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var HOST = 'jatinsec@researcher';
  var EMAIL = 'jatin.security@gmail.com';
  var LINKS = {
    site: 'https://jatinsec.in/',
    github: 'https://github.com/jatinsec',
    linkedin: 'https://www.linkedin.com/in/jatinsec/',
    instagram: 'https://www.instagram.com/jatinsec/',
    medium: 'https://medium.com/@jatin.security',
    founder: 'https://parkingnearme.online/jatin-patidar/',
    cves: 'https://github.com/jatinsec/my-cves',
    swisscomHof: 'https://github.com/swisscom/bugbounty/tree/main/hall-of-fame',
    soloHof: 'https://solosecurities.com/hall-of-fame'
  };
  var SAFE_HREF = /^(https:\/\/|mailto:|\/(?!\/)|#)/;
  var MAX_INPUT = 200;

  /* ---------- line builders ----------
     A line is an array of parts. A part is a string or {t, c, href}.
     A row is {row: [keyParts, valueParts]}. */
  function s(t, c) { return { t: t, c: c }; }
  function a(label, href) { return { t: label, href: href }; }
  function row(k, v) { return { row: [[s(k)], [].concat(v)] }; }
  var BLANK = [];

  /* ---------- commands ---------- */
  var COMMANDS = Object.create(null);
  var ORDER = ['help', 'whoami', 'about', 'skills', 'projects', 'writeups', 'achievements',
    'contact', 'socials', 'ls', 'pwd', 'date', 'neofetch', 'clear', 'history', 'cat'];
  var DESCRIPTIONS = {
    help: 'List all available commands',
    whoami: 'Who is Jatin Patidar?',
    about: 'Professional background',
    skills: 'Security skills and tooling',
    projects: 'Open-source projects',
    writeups: 'Published research and write-ups',
    achievements: 'Public recognition and certifications',
    contact: 'How to reach me',
    socials: 'GitHub, LinkedIn, Instagram, Medium',
    ls: 'List portfolio sections',
    pwd: 'Print the simulated working directory',
    date: 'Show the current date and time',
    neofetch: 'System-style JATINSEC profile',
    clear: 'Clear the screen (or press Ctrl+L)',
    history: 'Show previously entered commands',
    cat: 'Read a section file, e.g. cat about.md'
  };
  var FILES = {
    'about': 'about', 'skills': 'skills', 'projects': 'projects', 'writeups': 'writeups',
    'achievements': 'achievements', 'contact': 'contact', 'socials': 'socials'
  };

  COMMANDS.help = function () {
    var out = [[s('Available commands', 'c-w')], BLANK];
    ORDER.forEach(function (name) { out.push(row(name, [s(DESCRIPTIONS[name], 'c-d')])); });
    out.push(BLANK);
    out.push([s('Tips: ', 'c-d'), s('Tab', 'c-g'), s(' autocompletes   ', 'c-d'), s('\u2191 \u2193', 'c-g'),
      s(' browse history   ', 'c-d'), s('Ctrl+L', 'c-g'), s(' clears the screen', 'c-d')]);
    out.push([s('This is a simulated shell. Nothing you type is executed or sent anywhere.', 'c-d')]);
    return out;
  };

  COMMANDS.whoami = function () {
    return [
      [s('Jatin Patidar', 'c-w'), '  (', s('jatinsec', 'c-g'), ')'],
      [s('Cybersecurity Researcher | Penetration Tester', 'c-g')],
      BLANK,
      ['Independent cybersecurity researcher based in India, focused on web application and API security,'],
      ['vulnerability research and responsible disclosure.'],
      BLANK,
      row('Interests', ['Web Security \u2022 API Security \u2022 AppSec \u2022 AI/LLM Security']),
      BLANK,
      [s('\u201CFinding security weaknesses before attackers do.\u201D', 'c-c')]
    ];
  };

  COMMANDS.about = function () {
    return [
      [s('About', 'c-w')],
      BLANK,
      ['I\u2019m Jatin Patidar, an independent cybersecurity researcher focused on discovering and responsibly'],
      ['disclosing vulnerabilities in web applications and APIs.'],
      BLANK,
      ['My research centres on access control, authentication, API security, IDOR/BOLA, rate limiting, and'],
      ['business-logic flaws. I enjoy understanding how complex web applications function under the hood,'],
      ['manually verifying security issues, and producing clear, deterministic technical documentation.'],
      BLANK,
      ['I continuously improve my practical skills through bug bounty programmes, PortSwigger Web Security'],
      ['Academy, Hack With Me, and hands-on laboratory research.'],
      BLANK,
      ['I am working towards an entry-level penetration testing or application security role, alongside a'],
      ['growing bug bounty record. I hold the ', s('eCPPT', 'c-g'), ', ', s('eWPTX', 'c-g'), ' and ', s('eJPT', 'c-g'), ' certifications.'],
      BLANK,
      row('Based in', ['India']),
      row('Engagement', ['Bug Bounty & Responsible Disclosure']),
      row('Looking for', ['Entry-level Penetration Testing / AppSec roles and continued bug bounty work'])
    ];
  };

  COMMANDS.skills = function () {
    return [
      [s('Technical skills', 'c-w')],
      [s('Strongest with Burp Suite, Subfinder, httpx, Nuclei and curl; still building depth elsewhere.', 'c-d')],
      BLANK,
      row('Web security', ['OWASP Top 10, XSS, SQL Injection, CSRF, SSRF, IDOR / BOLA, Authentication & Authorisation, OAuth, JWT, Access Control, Business Logic, HTTP Parameter Pollution, CORS Misconfiguration, File Upload Security']),
      row('API security', ['REST APIs, GraphQL, API Authentication, API Authorisation, BOLA, Rate Limiting, API Enumeration, JSON / HTTP']),
      row('Recon & tools', [s('Burp Suite', 'c-c'), ', OWASP ZAP, ', s('curl', 'c-c'), ', ', s('Nuclei', 'c-c'), ', FFUF, ', s('httpx', 'c-c'), ', ', s('Subfinder', 'c-c'), ', Amass, Assetfinder, Katana, Wayback / GAU, Nmap, DNSX, Dalfox']),
      row('Programming', [s('Python', 'c-c'), ', Bash, PowerShell, JavaScript, Go']),
      row('Network & OS', ['TCP/IP, DNS, HTTP / HTTPS, TLS, Linux, Kali Linux, Ubuntu / WSL, Windows, Wireshark']),
      row('Reporting', ['Reproducible PoC Write-ups, CVSS Scoring, Impact Assessment, Scope Verification, Responsible Disclosure Workflow']),
      row('Defensive', ['SIEM Concepts, Log Analysis, Vulnerability Management, Threat Intelligence, MITRE ATT&CK Concepts'])
    ];
  };

  COMMANDS.projects = function () {
    var out = [[s('Selected original projects', 'c-w')], [s('Built for authorised testing and lab use only.', 'c-d')], BLANK];
    [
      ['ReconFlow', LINKS.github + '/ReconFlow', 'Organises authorised-scope recon results: normalises targets, validates scope, parses existing scan output (it is not a scanner) and exports JSON/CSV.'],
      ['API-Sentinel', LINKS.github + '/API-Sentinel', 'Checklist-driven API assessment tracker with Markdown and JSON report generation, demonstrated on a local lab API.'],
      ['PurpleTrace', LINKS.github + '/PurpleTrace', 'Lab toolkit that generates benign events to validate logging and detection rules, with investigation steps for each scenario.'],
      ['google-dork-generator', LINKS.github + '/google-dork-generator', 'Google dork generator for authorised bug bounty reconnaissance.'],
      ['v8-string-memory-research', LINKS.github + '/v8-string-memory-research', 'Research with a Node.js cross-check on V8 SlicedString and ConsString substring memory retention.']
    ].forEach(function (p) {
      out.push([s('\u25B8 ', 'c-g'), a(p[0], p[1])]);
      out.push([{ t: '  ' + p[2], c: 'c-d' }]);
    });
    return out;
  };

  COMMANDS.writeups = function () {
    return [
      [s('Write-ups & publications', 'c-w')],
      BLANK,
      ['Technical write-ups and research notes are published only after a fix is in place and disclosure is'],
      ['permitted by the programme. Private reports, programme details and customer data are never published.'],
      BLANK,
      row('Medium', [a(LINKS.medium, LINKS.medium)]),
      row('GitHub', [a(LINKS.github, LINKS.github)]),
      row('CVE research', [a(LINKS.cves, LINKS.cves)])
    ];
  };

  COMMANDS.achievements = function () {
    return [
      [s('Recognition & certifications', 'c-w')],
      BLANK,
      [s('\u25B8 ', 'c-g'), s('Swisscom Bug Bounty Program', 'c-w'), '  ', a('Hall of Fame', LINKS.swisscomHof)],
      [s('  BOLA / IDOR via HTTP Parameter Pollution on MySwisscom, plus 25+ valid findings on Swisscom assets', 'c-d')],
      [s('  covering broken access control and user enumeration.', 'c-d')],
      BLANK,
      [s('\u25B8 ', 'c-g'), s('Solo Securities', 'c-w'), '  ', a('Hall of Fame', LINKS.soloHof)],
      [s('  Listed in the Solo Securities Hall of Fame for responsibly disclosed security findings.', 'c-d')],
      BLANK,
      [s('\u25B8 ', 'c-g'), s('Other recognised programmes', 'c-w')],
      [s('  Recognition through the Google, Epic Games, Kia, Kagi, HML and Solo Securities programmes.', 'c-d')],
      BLANK,
      [s('\u25B8 ', 'c-g'), s('CVE research', 'c-w'), '  ', a('jatinsec/my-cves', LINKS.cves)],
      [s('  Public record of CVE research and coordinated vulnerability disclosure work.', 'c-d')],
      BLANK,
      [s('\u25B8 ', 'c-g'), s('Certifications', 'c-w'), '  ', s('eCPPT', 'c-g'), ' \u2022 ', s('eWPTX', 'c-g'), ' \u2022 ', s('eJPT', 'c-g')]
    ];
  };

  COMMANDS.contact = function () {
    return [
      [s('Contact', 'c-w')],
      ['Open to entry-level penetration testing and application security roles, and to security research collaboration.'],
      BLANK,
      row('Email', [a(EMAIL, 'mailto:' + EMAIL)]),
      row('LinkedIn', [a(LINKS.linkedin, LINKS.linkedin)]),
      row('GitHub', [a(LINKS.github, LINKS.github)]),
      row('Website', [a('https://jatinsec.in', LINKS.site)])
    ];
  };

  COMMANDS.socials = function () {
    return [
      [s('Find me online', 'c-w')],
      BLANK,
      row('GitHub', [a(LINKS.github, LINKS.github)]),
      row('LinkedIn', [a(LINKS.linkedin, LINKS.linkedin)]),
      row('Instagram', [a(LINKS.instagram, LINKS.instagram)]),
      row('Medium', [a(LINKS.medium, LINKS.medium)]),
      row('Founder profile', [a(LINKS.founder, LINKS.founder)])
    ];
  };

  COMMANDS.ls = function () {
    return [[
      s('about.md', 'c-g'), '   ', s('skills.md', 'c-g'), '   ', s('projects/', 'c-c c-b'), '   ',
      s('writeups/', 'c-c c-b'), '   ', s('achievements.md', 'c-g'), '   ', s('contact.md', 'c-g'), '   ', s('socials.md', 'c-g')
    ]];
  };

  COMMANDS.pwd = function () { return [['/home/jatinsec/portfolio']]; };

  COMMANDS.date = function () { return [[new Date().toString()]]; };

  COMMANDS.neofetch = function () {
    return [{
      neofetch: {
        logo: [
          '      /\\      ',
          '    /    \\    ',
          '   /  >_  \\   ',
          '  |        |  ',
          '  |  JATIN |  ',
          '   \\  SEC /   ',
          '    \\    /    ',
          '      \\/      '
        ].join('\n'),
        head: HOST,
        info: [
          ['Name', 'Jatin Patidar'],
          ['Role', 'Cybersecurity Researcher | Penetration Tester'],
          ['Brand', 'JATINSEC'],
          ['Location', 'India'],
          ['Interests', 'Web Security, API Security, AppSec, AI/LLM Security'],
          ['Certs', 'eCPPT, eWPTX, eJPT'],
          ['Tools', 'Burp Suite, Nuclei, httpx, Subfinder, curl'],
          ['Languages', 'Python, Bash, JavaScript, Go, PowerShell'],
          ['Shell', 'jatinsec-sh 1.0 (simulated)'],
          ['Website', 'jatinsec.in']
        ]
      }
    }];
  };

  COMMANDS.history = function (args, state) {
    return state.history.map(function (h, i) {
      var n = String(i + 1);
      return [s(new Array(5 - n.length).join(' ') + n + '  ', 'c-d'), { t: h }];
    });
  };

  COMMANDS.cat = function (args, state) {
    if (!args.length) return [[s('cat: missing file operand. Try: cat about.md', 'c-e')]];
    var key = args[0].toLowerCase().replace(/\/$/, '').replace(/\.md$/, '');
    if (FILES[key]) return COMMANDS[FILES[key]](args.slice(1), state);
    return [[s('cat: ' + args[0].slice(0, 40) + ': No such file or directory', 'c-e')]];
  };

  COMMANDS.clear = function () { return []; };

  /* ---------- engine (DOM-free, testable) ---------- */
  function names() { return Object.keys(COMMANDS); }

  function distance(x, y) {
    var prev = [], i, j;
    for (j = 0; j <= y.length; j++) prev[j] = j;
    for (i = 1; i <= x.length; i++) {
      var cur = [i];
      for (j = 1; j <= y.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
      }
      prev = cur;
    }
    return prev[y.length];
  }

  function suggest(word) {
    var best = null, bestD = 3;
    names().forEach(function (n) {
      var d = distance(word, n);
      if (n.indexOf(word) === 0 && word.length >= 2) d = 0;
      if (d < bestD) { bestD = d; best = n; }
    });
    return best;
  }

  function execute(raw, state) {
    var text = String(raw == null ? '' : raw).slice(0, MAX_INPUT).trim();
    if (!text) return { lines: [], clear: false, empty: true };
    state.history.push(text);
    var parts = text.split(/\s+/);
    var name = parts[0].toLowerCase();
    var args = parts.slice(1);
    if (name === 'clear') return { lines: [], clear: true };
    var fn = COMMANDS[name];
    if (fn) return { lines: fn(args, state), clear: false };
    var lines = [[s('jatinsec-sh: ' + name.slice(0, 40) + ': command not found', 'c-e')]];
    if (name === 'sudo' || name === 'rm' || name === 'ssh' || name === 'bash' || name === 'sh') {
      lines.push([s('This is a read-only simulated shell: no real commands are ever executed.', 'c-d')]);
    }
    var guess = suggest(name);
    if (guess) lines.push([s('Did you mean ', 'c-d'), s(guess, 'c-g'), s('?', 'c-d')]);
    lines.push([s('Type ', 'c-d'), s('help', 'c-g'), s(' to list available commands.', 'c-d')]);
    return { lines: lines, clear: false };
  }

  function complete(value) {
    var m = /^(\S*)$/.exec(value);
    if (m) {
      var hits = names().filter(function (n) { return n.indexOf(m[1].toLowerCase()) === 0; }).sort();
      return { hits: hits, prefix: m[1], mode: 'cmd' };
    }
    var c = /^cat\s+(\S*)$/i.exec(value);
    if (c) {
      var files = Object.keys(FILES).map(function (k) { return k + '.md'; });
      return { hits: files.filter(function (f) { return f.indexOf(c[1].toLowerCase()) === 0; }), prefix: c[1], mode: 'file' };
    }
    return { hits: [], prefix: value, mode: 'none' };
  }

  function commonPrefix(list) {
    if (!list.length) return '';
    var p = list[0];
    list.forEach(function (x) { while (x.indexOf(p) !== 0) p = p.slice(0, -1); });
    return p;
  }

  function welcome() {
    return [
      [s('JATINSEC', 'c-g c-b'), s('  //  personal research workspace', 'c-d')],
      [s('Jatin Patidar \u2022 Cybersecurity Researcher | Penetration Tester', 'c-w')],
      BLANK,
      [s('Simulated shell: runs entirely in your browser. Nothing is executed or sent anywhere.', 'c-d')],
      BLANK,
      ['Type ', s('help', 'c-g c-b'), ' to see every command. Try: ', s('whoami', 'c-c'), ', ', s('skills', 'c-c'), ', ',
        s('projects', 'c-c'), ', ', s('neofetch', 'c-c'), '.'],
      BLANK
    ];
  }

  /* ---------- DOM layer ---------- */
  function mount(host, opts) {
    opts = opts || {};
    var doc = host.ownerDocument;
    var reduce = !!(doc.defaultView.matchMedia && doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var fine = !!(doc.defaultView.matchMedia && doc.defaultView.matchMedia('(hover: hover) and (pointer: fine)').matches);
    var variant = host.getAttribute('data-variant') === 'full' ? 'full' : 'preview';
    var demo = host.getAttribute('data-demo');
    var state = { history: [] };
    var busy = false, touched = false, histIndex = 0, draft = '', lastTab = '';

    function el(tag, cls, text) {
      var n = doc.createElement(tag);
      if (cls) n.className = cls;
      if (text != null) n.textContent = text;
      return n;
    }

    host.textContent = '';
    host.classList.add('term', variant === 'full' ? 'term-full' : 'term-preview');

    var bar = el('div', 'term-bar');
    var dots = el('span', 'term-dots'); dots.setAttribute('aria-hidden', 'true');
    dots.appendChild(el('i')); dots.appendChild(el('i')); dots.appendChild(el('i'));
    bar.appendChild(dots);
    bar.appendChild(el('span', 'term-title', HOST + ': ~'));
    var badge = el('span', 'term-badge', 'simulated');
    badge.title = 'A JavaScript simulation. No real commands are executed.';
    bar.appendChild(badge);

    var body = el('div', 'term-body');
    body.setAttribute('role', 'log');
    body.setAttribute('aria-live', 'polite');
    body.setAttribute('aria-label', 'Terminal output');
    body.tabIndex = 0;

    var form = el('form', 'term-form');
    form.setAttribute('autocomplete', 'off');
    var prompt = el('label', 'term-prompt');
    prompt.appendChild(el('span', 'p-user p-host', HOST));
    prompt.appendChild(el('span', 'p-sep p-host', ':'));
    prompt.appendChild(el('span', 'p-dir', '~'));
    prompt.appendChild(el('span', 'p-dollar', '$'));
    var field = el('div', 'term-field');
    var input = el('input', 'term-input');
    input.type = 'text';
    input.id = 'term-input-' + Math.random().toString(36).slice(2, 8);
    input.setAttribute('aria-label', 'Terminal command input');
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('autocapitalize', 'none');
    input.setAttribute('autocorrect', 'off');
    input.setAttribute('spellcheck', 'false');
    input.setAttribute('enterkeyhint', 'send');
    input.setAttribute('placeholder', ' ');
    input.maxLength = MAX_INPUT;
    prompt.setAttribute('for', input.id);
    field.appendChild(input);
    var caret = el('span', 'term-cursor'); caret.setAttribute('aria-hidden', 'true');
    field.appendChild(caret);
    form.appendChild(prompt);
    form.appendChild(field);

    var chips = el('div', 'term-chips');
    chips.setAttribute('role', 'group');
    chips.setAttribute('aria-label', 'Quick commands');
    ['help', 'whoami', 'skills', 'projects', 'achievements', 'socials', 'contact', 'neofetch', 'clear'].forEach(function (c) {
      var b = el('button', 'term-chip', c);
      b.type = 'button';
      b.addEventListener('click', function () { touched = true; cancelDemo(); runCommand(c, true); });
      chips.appendChild(b);
    });

    host.appendChild(bar);
    host.appendChild(body);
    host.appendChild(form);
    host.appendChild(chips);

    /* rendering: DOM nodes only, text via textContent */
    function renderParts(container, parts) {
      parts.forEach(function (p) {
        if (typeof p === 'string') { container.appendChild(doc.createTextNode(p)); return; }
        if (p.href && SAFE_HREF.test(p.href)) {
          var link = el('a', p.c || '', p.t);
          link.href = p.href;
          if (/^https?:/.test(p.href)) { link.target = '_blank'; link.rel = 'noopener noreferrer'; }
          container.appendChild(link);
        } else {
          container.appendChild(el('span', p.c || '', p.t));
        }
      });
    }

    function buildLine(line) {
      if (line && line.neofetch) {
        var d = line.neofetch, wrap = el('div', 'nf');
        wrap.appendChild(el('pre', 'nf-logo', d.logo));
        var info = el('div', 'nf-info');
        info.appendChild(el('div', 'nf-head', d.head));
        info.appendChild(el('div', 'nf-rule', new Array(d.head.length + 1).join('\u2500')));
        d.info.forEach(function (kv) {
          var r = el('div', 'nf-line');
          r.appendChild(el('span', '', kv[0]));
          r.appendChild(el('span', '', kv[1]));
          info.appendChild(r);
        });
        var sw = el('div', 'nf-swatches'); sw.setAttribute('aria-hidden', 'true');
        ['#0a0c0f', '#ff7b72', '#00e68a', '#f5c451', '#22d3ee', '#a855f7', '#e6edf3'].forEach(function (c) {
          var i = el('i'); i.style.background = c; sw.appendChild(i);
        });
        info.appendChild(sw);
        wrap.appendChild(info);
        return wrap;
      }
      var node = el('div', 'tl');
      if (line && line.row) {
        node.classList.add('tl-row');
        var k = el('span'); renderParts(k, line.row[0]);
        var v = el('span'); renderParts(v, line.row[1]);
        node.appendChild(k); node.appendChild(v);
      } else {
        renderParts(node, line);
      }
      return node;
    }

    function toBottom() { body.scrollTop = body.scrollHeight; }

    function echo(text) {
      var node = el('div', 'tl');
      node.appendChild(el('span', 'p-user', HOST));
      node.appendChild(el('span', 'p-sep', ':'));
      node.appendChild(el('span', 'p-dir', '~'));
      node.appendChild(el('span', 'p-dollar', '$ '));
      node.appendChild(doc.createTextNode(text));
      body.appendChild(node);
    }

    function print(lines, animate, done) {
      var i = 0;
      var delay = (reduce || !animate) ? 0 : Math.max(6, Math.min(28, Math.round(700 / Math.max(lines.length, 1))));
      busy = true; body.setAttribute('aria-busy', 'true');
      function finish() { busy = false; body.removeAttribute('aria-busy'); toBottom(); if (done) done(); }
      function step() {
        if (i >= lines.length) { finish(); return; }
        if (delay === 0) {
          while (i < lines.length) body.appendChild(buildLine(lines[i++]));
          finish(); return;
        }
        body.appendChild(buildLine(lines[i++]));
        toBottom();
        setTimeout(step, delay);
      }
      step();
    }

    function runCommand(text, fromUi) {
      if (busy) return;
      echo(text);
      var res = execute(text, state);
      histIndex = state.history.length; draft = '';
      if (res.clear) { body.textContent = ''; return; }
      if (res.empty) { toBottom(); return; }
      print(res.lines, true, function () { if (fromUi && fine) focusInput(); });
    }

    function focusInput() { try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); } }

    /* events */
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (busy) return;
      touched = true; cancelDemo();
      var v = input.value;
      input.value = '';
      runCommand(v, false);
    });

    input.addEventListener('keydown', function (e) {
      touched = true; cancelDemo();
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (!state.history.length) return;
        if (histIndex === state.history.length) draft = input.value;
        if (histIndex > 0) histIndex--;
        input.value = state.history[histIndex] || '';
        moveCaretToEnd();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (histIndex < state.history.length) histIndex++;
        input.value = histIndex === state.history.length ? draft : state.history[histIndex];
        moveCaretToEnd();
      } else if (e.key === 'Tab') {
        e.preventDefault();
        var r = complete(input.value);
        if (!r.hits.length) return;
        var cp = commonPrefix(r.hits);
        var head = input.value.slice(0, input.value.length - r.prefix.length);
        if (r.hits.length === 1) { input.value = head + r.hits[0] + (r.mode === 'cmd' ? ' ' : ''); lastTab = ''; }
        else if (cp.length > r.prefix.length) { input.value = head + cp; lastTab = ''; }
        else if (lastTab === input.value) {
          var listing = [];
          r.hits.forEach(function (h, i) { if (i) listing.push('   '); listing.push(s(h, 'c-g')); });
          echo(input.value);
          print([listing], false);
        } else { lastTab = input.value; }
        moveCaretToEnd();
      } else if (e.ctrlKey && (e.key === 'l' || e.key === 'L')) {
        e.preventDefault(); body.textContent = '';
      } else if (e.ctrlKey && (e.key === 'c' || e.key === 'C') && input.selectionStart === input.selectionEnd) {
        e.preventDefault(); echo(input.value + '^C'); input.value = ''; toBottom();
      }
    });

    function moveCaretToEnd() {
      var n = input.value.length;
      setTimeout(function () { try { input.setSelectionRange(n, n); } catch (e) { /* ignore */ } }, 0);
    }

    body.addEventListener('click', function () {
      var sel = doc.defaultView.getSelection && doc.defaultView.getSelection().toString();
      if (!sel) focusInput();
    });
    input.addEventListener('focus', function () { touched = true; cancelDemo(); });

    /* intro demo: types one command once the terminal scrolls into view */
    var demoTimer = null, demoActive = false;
    function cancelDemo() {
      if (!demoActive) return;
      demoActive = false;
      clearTimeout(demoTimer);
      if (input.value && !touched) input.value = '';
    }
    function startDemo(cmd) {
      if (reduce || touched || demoActive || busy) return;
      demoActive = true;
      var i = 0;
      (function typeNext() {
        if (!demoActive) return;
        if (i < cmd.length) { input.value = cmd.slice(0, ++i); demoTimer = setTimeout(typeNext, 70 + Math.random() * 60); }
        else demoTimer = setTimeout(function () {
          if (!demoActive) return;
          demoActive = false; input.value = ''; runCommand(cmd, false);
        }, 380);
      })();
    }

    print(welcome(), true, function () {
      if (demo && 'IntersectionObserver' in doc.defaultView && !reduce) {
        var io = new doc.defaultView.IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) { io.disconnect(); setTimeout(function () { startDemo(demo); }, 500); }
          });
        }, { threshold: 0.5 });
        io.observe(host);
      } else if (demo && reduce) {
        runCommand(demo, false);
      }
    });

    if (variant === 'full' && fine && host.hasAttribute('data-autofocus')) focusInput();

    return { run: function (c) { runCommand(c, true); }, input: input, body: body, state: state };
  }

  function mountAll(doc) {
    var nodes = (doc || document).querySelectorAll('[data-terminal]');
    for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { mountAll(document); });
    else mountAll(document);
  }

  return { execute: execute, complete: complete, welcome: welcome, commands: names, mount: mount, LINKS: LINKS };
});
