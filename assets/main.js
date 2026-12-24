/* husenet // interactive terminal - a browsable filesystem of public projects */
(function () {
  "use strict";

  var output = document.getElementById("output");
  var input = document.getElementById("cmd");
  var form = document.getElementById("form");
  var cursor = document.getElementById("cursor");
  var mirror = document.getElementById("mirror");
  var PROMPT = "jake@husenet:~$";

  var history = [];
  var hidx = 0;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function link(u) {
    return '<a class="link" href="https://' + u + '" target="_blank" rel="noopener">' + u + "</a>";
  }
  function cmdlink(label, cmd) {
    return '<span class="cmd-link" data-cmd="' + esc(cmd) + '" role="button" tabindex="0">' + label + "</span>";
  }
  function scrollDown() { output.scrollTop = output.scrollHeight; }

  function write(html, cls) {
    var d = document.createElement("div");
    d.className = "line" + (cls ? " " + cls : "");
    d.innerHTML = html == null ? "" : html;
    output.appendChild(d);
    scrollDown();
  }
  function writeLines(lines, cls) {
    write(Array.isArray(lines) ? lines.join("\n") : lines, cls);
  }
  function printCommand(raw) {
    write('<span class="p">' + esc(PROMPT) + '</span> <span class="echo">' + esc(raw) + "</span>");
  }

  /* ---- the "filesystem": public projects ---- */
  var projects = [
    {
      name: "vantage",
      lang: "rust",
      short: "web security scanner",
      url: "github.com/husenet/vantage",
      desc: [
        "web security scanner.",
        "http security-header / cookie / cors / disclosure audit,",
        "csp + hsts analysis, http-method probing, dns recon, and",
        "nmap service + vulners (cve) scans. selectable by flag.",
        "runs behind a login with a cookie, token or header, --rate",
        "to slow it down, --json for pipelines.",
        "report-friendly output. single static binary, rustls tls."
      ]
    },
    {
      name: "promptstrike",
      lang: "python",
      short: "llm red-teaming toolkit",
      url: "github.com/husenet/promptstrike",
      desc: [
        "llm red-teaming toolkit. probes llm apps for prompt injection,",
        "jailbreaks, system-prompt leakage, data disclosure, and insecure",
        "output handling, mapped to the OWASP LLM Top 10.",
        "zero dependencies, runs offline. exit codes and --json for ci."
      ]
    }
  ];
  function findProject(n) {
    n = (n || "").replace(/\/$/, "").toLowerCase();
    for (var i = 0; i < projects.length; i++) if (projects[i].name === n) return projects[i];
    return null;
  }

  /* ---- ~/posts: write-ups. the words live on husenet.app ---- */
  var MEDIUM = "medium.com/@husenet";
  var SITE = "husenet.app";
  var BLOG = SITE + "/blog";
  var posts = [
    {
      name: "cve-2026-49950-xinference",
      date: "2026-10-16",
      title: "cve-2026-49950 and why upgrading xinference isn't enough",
      hook: "unauthenticated rce in xinference's actor transport, and why the 4.0.1 fix is opt-in",
      teaser: [
        "I'm one of the credited reporters on GHSA-2hj6-h88x-mv4j, the Xinference",
        "security advisory for CVE-2026-49950. It's an unauthenticated remote code",
        "execution bug rated 9.3 (Critical) under CVSS v4."
      ],
      url: BLOG + "/cve-2026-49950-xinference"
    },
    /* newest first. publishing = add an entry here, commit, done.
    {
      name: "short-slug",   <- same slug as husenet.app. don't reuse a project or tool name
      date: "2026-07-20",
      title: "post title, lowercase",
      hook: "one line for the listing",
      teaser: [
        "first few lines of the post, verbatim,",
        "enough to make you want the rest."
      ],
      url: BLOG + "/short-slug"
    },
    */
  ];
  function findPost(n) {
    n = (n || "").replace(/\/$/, "").toLowerCase();
    for (var i = 0; i < posts.length; i++) if (posts[i].name === n) return posts[i];
    return null;
  }

  /* ---- ~/tools: they run in the browser on husenet.app/tools ---- */
  var tools = [
    {
      name: "headers",
      short: "http response headers",
      desc: [
        "paste response headers from burp, curl or devtools and get",
        "findings for hsts, csp, framing, cookies, cors and version",
        "banners."
      ],
      url: SITE + "/tools/headers"
    },
    {
      name: "jwt",
      short: "decode and test jwts",
      desc: [
        "decode a token, see which claims and headers are worth testing,",
        "check hmac secrets against a wordlist, and make test tokens."
      ],
      url: SITE + "/tools/jwt"
    },
    {
      name: "transcode",
      short: "encode, decode, hash",
      desc: [
        "base64, url, html, hex and escape encoding, md5 to sha-512 and",
        "ntlm hashes, and a hash identifier that gives the hashcat mode."
      ],
      url: SITE + "/tools/transcode"
    }
  ];
  function findTool(n) {
    n = (n || "").replace(/\/$/, "").toLowerCase();
    for (var i = 0; i < tools.length; i++) if (tools[i].name === n) return tools[i];
    return null;
  }

  /* short version of husenet.app/about */
  var about = [
    "penetration tester with a computer science background. mostly web",
    "app and api testing, plus active directory, cloud and llm security.",
    "i also build open source security tools.",
    "",
    '<span class="dim">focus</span>   web app &amp; api, internal network &amp; ad, cloud, llm security',
    '<span class="dim">certs</span>   hack the box cwes, comptia security+, pentest+, cnvp'
  ];

  var banner = [
    "     ██╗ █████╗ ██╗  ██╗███████╗",
    "     ██║██╔══██╗██║ ██╔╝██╔════╝",
    "     ██║███████║█████╔╝ █████╗  ",
    "██   ██║██╔══██║██╔═██╗ ██╔══╝  ",
    "╚█████╔╝██║  ██║██║  ██╗███████╗",
    " ╚════╝ ╚═╝  ╚═╝╚═╝  ╚═╝╚══════╝"
  ];

  var help = [
    "available commands:",
    '  <span class="kw">ls</span>            list projects',
    '  <span class="kw">posts</span>         list write-ups',
    '  <span class="kw">tools</span>         list browser tools',
    '  <span class="kw">cat</span> &lt;name&gt;    show a project, write-up or tool',
    '  <span class="kw">open</span> &lt;name&gt;   open it (github / husenet.app)',
    '  <span class="kw">about</span>         who i am',
    '  <span class="kw">contact</span>       send me a message',
    '  <span class="kw">site</span>          husenet.app',
    '  <span class="kw">github</span>        my github profile',
    '  <span class="kw">medium</span>        older write-ups on medium',
    '  <span class="kw">clear</span>         clear the screen',
    '  <span class="kw">help</span>          this list',
    "",
    '<span class="dim">tip: click a project, Tab autocompletes, Up/Down recalls history.</span>'
  ];

  function pad(s, n) {
    s = String(s);
    while (s.length < n) s += " ";
    return s;
  }

  /* ---- commands ---- */
  var commands = {
    help: function () { writeLines(help); },
    ls: function () {
      write('<span class="dim">~/projects</span>');
      write("");
      projects.forEach(function (p) {
        var name = cmdlink(pad(p.name + "/", 16), "cat " + p.name);
        write(name + '<span class="dim">' + p.short + "  [" + p.lang + "]</span>");
      });
    },
    posts: function () {
      write('<span class="dim">~/posts</span>');
      write("");
      if (!posts.length) {
        write("nothing here yet. when there is, it'll be on " + link(BLOG) + ".", "dim");
        return;
      }
      posts.forEach(function (p) {
        write('<span class="dim">' + p.date + "</span>  " + cmdlink(esc(p.name) + "/", "cat " + p.name));
        write('            <span class="dim">' + esc(p.hook) + "</span>");
      });
      write("");
      write("all of them  " + link(BLOG));
    },
    tools: function () {
      write('<span class="dim">~/tools</span>');
      write("");
      tools.forEach(function (t) {
        write(cmdlink(pad(t.name + "/", 16), "cat " + t.name) + '<span class="dim">' + t.short + "</span>");
      });
      write("");
      write('<span class="dim">these run in your browser, nothing you paste leaves the page.</span>');
      write("all of them  " + link(SITE + "/tools"));
    },
    about: function () {
      writeLines(about, "out");
      write("");
      write("  more  " + link(SITE + "/about"));
    },
    cat: function (a) {
      if (!a[0]) { write("usage: cat &lt;name&gt;  (try " + cmdlink("ls", "ls") + ", " + cmdlink("posts", "posts") + " or " + cmdlink("tools", "tools") + ")", "err"); return; }
      var p = findProject(a[0]);
      if (p) {
        write('<span class="kw">' + p.name + "/</span>   [" + p.lang + "]");
        write("");
        writeLines(p.desc, "out");
        write("");
        write("  open  " + link(p.url));
        return;
      }
      var w = findPost(a[0]);
      if (w) {
        write('<span class="kw">' + esc(w.title) + '</span>   <span class="dim">[' + w.date + "]</span>");
        write("");
        writeLines(w.teaser.map(esc), "out");
        write("");
        write("  read the rest  " + link(w.url));
        return;
      }
      var t = findTool(a[0]);
      if (t) {
        write('<span class="kw">' + t.name + "/</span>   [browser]");
        write("");
        writeLines(t.desc, "out");
        write("");
        write("  open  " + link(t.url));
        return;
      }
      write("cat: " + esc(a[0]) + ": no such file or directory. " + cmdlink("ls", "ls") + ", " + cmdlink("posts", "posts") + " or " + cmdlink("tools", "tools") + " to list.", "err");
    },
    open: function (a) {
      var p = findProject(a[0]) || findPost(a[0]) || findTool(a[0]);
      if (!p) { write("open: " + esc(a[0] || "") + ": no such thing.", "err"); return; }
      window.open("https://" + p.url, "_blank", "noopener");
      write("opening " + link(p.url) + " ...");
    },
    github: function () {
      window.open("https://github.com/husenet", "_blank", "noopener");
      write("opening " + link("github.com/husenet") + " ...");
    },
    site: function () {
      window.open("https://" + SITE, "_blank", "noopener");
      write("opening " + link(SITE) + " ...");
    },
    contact: function () {
      window.open("https://" + SITE + "/contact", "_blank", "noopener");
      write("opening " + link(SITE + "/contact") + " ...");
    },
    medium: function () {
      window.open("https://" + MEDIUM, "_blank", "noopener");
      write("opening " + link(MEDIUM) + " ...");
    },
    whoami: function () { write("husenet, penetration tester"); },
    banner: function () { write('<pre class="banner">' + esc(banner.join("\n")) + "</pre>"); },
    clear: function () { output.innerHTML = ""; },
    sudo: function () { write("user is not in the sudoers file. this incident will be reported.", "err"); },
    exit: function () { write("you can log out, but the shell stays open. (it's a website.)", "dim"); }
  };

  var ALIASES = { "?": "help", "ll": "ls", "cls": "clear", "man": "help", "projects": "ls", "cd": "cat", "blog": "posts", "writeups": "posts", "articles": "posts", "bio": "about", "email": "contact" };

  function run(raw) {
    printCommand(raw);
    var line = raw.trim();
    if (!line) return;
    history.push(line);
    hidx = history.length;
    var parts = line.split(/\s+/);
    var cmd = parts[0].toLowerCase();
    var args = parts.slice(1);
    if (ALIASES[cmd]) cmd = ALIASES[cmd];
    if (commands[cmd]) commands[cmd](args);
    else write("command not found: " + esc(parts[0]) + '. type <span class="kw">help</span>.', "err");
  }

  /* run a command without the user typing (used by clickable entries) */
  function runProgrammatic(cmdStr) {
    run(cmdStr);
    input.focus();
  }

  /* type a command out like a person would, then run it */
  var autoTimer = null, autoHold = null, autoCmd = null;
  function autoCancel() {
    if (autoTimer) clearInterval(autoTimer);
    if (autoHold) clearTimeout(autoHold);
    autoTimer = autoHold = null;
    autoCmd = null;
  }
  /* any keypress during the animation skips it: run the command now */
  function autoSkip() {
    if (autoCmd === null) return false;
    var c = autoCmd;
    autoCancel();
    input.value = "";
    updateCursor();
    run(c);
    return true;
  }
  function autoType(cmdStr) {
    autoCancel();
    autoCmd = cmdStr;
    var i = 0;
    input.value = "";
    updateCursor();
    autoTimer = setInterval(function () {
      i++;
      input.value = cmdStr.slice(0, i);
      updateCursor();
      if (i >= cmdStr.length) {
        clearInterval(autoTimer);
        autoTimer = null;
        autoHold = setTimeout(function () {
          autoHold = null;
          autoCmd = null;
          input.value = "";
          updateCursor();
          run(cmdStr);
        }, 250);
      }
    }, 45);
  }

  /* #posts, #tools, #about or #some-name jumps straight there. this is what i link from elsewhere. */
  function deepLink() {
    var h;
    try { h = decodeURIComponent((location.hash || "").replace(/^#\/?/, "")).toLowerCase(); }
    catch (e) { return; }
    if (!h) return;
    if (h === "posts" || h === "blog") autoType("posts");
    else if (h === "tools" || h === "about") autoType(h);
    else if (findPost(h) || findProject(h) || findTool(h)) autoType("cat " + h);
  }
  window.addEventListener("hashchange", deepLink);

  /* ---- block cursor ---- */
  function updateCursor() {
    mirror.textContent = input.value;
    cursor.style.transform = "translateX(" + mirror.offsetWidth + "px)";
  }
  input.addEventListener("input", updateCursor);
  input.addEventListener("focus", function () { cursor.classList.remove("off"); updateCursor(); });
  input.addEventListener("blur", function () { cursor.classList.add("off"); });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (autoSkip()) { input.value = ""; updateCursor(); return; }
    var v = input.value;
    input.value = "";
    updateCursor();
    run(v);
  });

  input.addEventListener("keydown", function (e) {
    if (autoCmd !== null) { autoSkip(); return; }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (hidx > 0) { hidx--; input.value = history[hidx] || ""; updateCursor(); }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (hidx < history.length) { hidx++; input.value = history[hidx] || ""; updateCursor(); }
    } else if (e.key === "Tab") {
      e.preventDefault();
      complete();
    } else if (e.ctrlKey && (e.key === "l" || e.key === "L")) {
      e.preventDefault();
      output.innerHTML = "";
    }
  });

  function complete() {
    var v = input.value.trim();
    if (!v) return;
    var names = projects.concat(posts, tools).map(function (p) { return p.name; });
    var pool = Object.keys(commands).concat(names);
    if (v.indexOf(" ") >= 0) {
      var bits = v.split(/\s+/);
      var last = bits[bits.length - 1];
      var pm = names.filter(function (n) { return n.indexOf(last) === 0; });
      if (pm.length === 1) { bits[bits.length - 1] = pm[0]; input.value = bits.join(" "); updateCursor(); }
      return;
    }
    var matches = pool.filter(function (n) { return n.indexOf(v) === 0; });
    if (matches.length === 1) { input.value = matches[0] + " "; updateCursor(); }
    else if (matches.length > 1) { printCommand(input.value); write(matches.sort().join("   ")); }
  }

  /* clickable filesystem entries */
  output.addEventListener("click", function (e) {
    var el = e.target.closest("[data-cmd]");
    if (el) { e.preventDefault(); runProgrammatic(el.getAttribute("data-cmd")); }
  });
  output.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" && e.key !== " ") return;
    var el = e.target.closest("[data-cmd]");
    if (el) { e.preventDefault(); runProgrammatic(el.getAttribute("data-cmd")); }
  });

  /* focus input on click, but don't fight text selection or clickable entries */
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-cmd]") || e.target.closest("a")) return;
    if (String(window.getSelection())) return;
    input.focus();
  });

  /* ---- boot ---- */
  write('<pre class="banner">' + esc(banner.join("\n")) + "</pre>");
  write('<span class="dim">husenet</span>');
  write("site: " + link(SITE));
  write("more: " + cmdlink("tools", "tools") + "  " + cmdlink("about", "about") + "  " + cmdlink("contact", "contact"));
  write("");
  commands.ls();
  write("");
  if (posts.length) {
    write("latest write-up: " + cmdlink(esc(posts[0].title), "cat " + posts[0].name) + '  <span class="dim">[' + posts[0].date + "]</span>");
    write("");
  }
  write('type <span class="kw">help</span>, or click a project.');
  write("");
  input.focus();
  updateCursor();
  setTimeout(deepLink, 400);
})();
