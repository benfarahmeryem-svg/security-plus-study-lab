// Lab engines. Each takes (host element, lab, done callback) and draws itself.
window.LabKit = (() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
  const rnd = n => Math.floor(Math.random() * n);
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const options = (list, sel) => list.map(o => `<option${o === sel ? " selected" : ""}>${esc(o)}</option>`).join("");

  function match(el, lab, done) {
    const items = shuffle(lab.items);
    el.innerHTML = items.map((it, i) => `<div class="m"><label for="m${i}">${it[0].includes("\n") || lab.id === "logs" ? `<pre>${esc(it[0])}</pre>` : esc(it[0])}</label>
      <select id="m${i}"><option value="">Choose an answer</option>${options(lab.opts)}</select><div id="r${i}" class="sm" aria-live="polite"></div></div>`).join("") +
      `<p><button id="chk">Check answers</button></p><div id="out" aria-live="polite"></div>`;
    el.querySelector("#chk").onclick = () => {
      let ok = 0;
      items.forEach((it, i) => {
        const v = el.querySelector("#m" + i).value, good = v === it[1]; ok += good;
        el.querySelector("#r" + i).textContent = !v ? "Not answered yet." : good ? "Correct. " + it[2] : "Not this one. Look at what the evidence repeats or changes, then try again.";
      });
      el.querySelector("#out").innerHTML = `<div class="note ${ok === items.length ? "ok" : ""}"><p><b>${ok} of ${items.length} correct.</b> ${ok === items.length ? "Lab complete." : "Change the wrong ones and check again."}</p></div>`;
      if (ok === items.length) done();
    };
  }

  function order(el, lab, done) {
    let cur; do cur = shuffle(lab.steps); while (cur.every((s, i) => s === lab.steps[i]));
    let msg = "";
    const draw = focus => {
      el.innerHTML = cur.map((s, i) => `<div class="step"><span>${esc(s)}</span><button class="alt" data-i="${i}" data-d="-1" aria-label="Move up: ${esc(s)}" ${i ? "" : "disabled"}>↑</button><button class="alt" data-i="${i}" data-d="1" aria-label="Move down: ${esc(s)}" ${i < cur.length - 1 ? "" : "disabled"}>↓</button></div>`).join("") +
        `<p style="margin-top:14px"><button id="chk">Check order</button></p><div aria-live="polite">${msg}</div>`;
      el.querySelectorAll("[data-i]").forEach(b => b.onclick = () => { const i = +b.dataset.i, d = +b.dataset.d; [cur[i], cur[i + d]] = [cur[i + d], cur[i]]; msg = ""; draw([i + d, d]); });
      el.querySelector("#chk").onclick = () => {
        const n = cur.filter((s, i) => s === lab.steps[i]).length;
        msg = n === cur.length ? `<div class="note ok"><p><b>Correct order.</b> ${esc(lab.why)}</p></div>` : `<div class="note"><p><b>${n} of ${cur.length} are in the right place.</b> Think about what must be true before each step can happen.</p></div>`;
        if (n === cur.length) done();
        draw();
      };
      if (focus) { const b = el.querySelector(`[data-i="${focus[0]}"][data-d="${focus[1]}"]`); if (b && !b.disabled) b.focus(); }
    };
    draw();
  }

  // Firewall: first matching rule wins, exactly like a real ACL. Implicit result when nothing matches: allow (so a final deny is needed).
  function firewall(el, lab, done) {
    const S = ["Any", "Admin 10.0.5.20", "Internet"], D = ["Any", "Web 203.0.113.10", "Database 10.0.9.5"], P = ["Any", "443 HTTPS", "22 SSH", "3306 MySQL"], A = ["Allow", "Deny"];
    const web = D[1], db = D[2], adm = S[1], net = S[2];
    const tests = [
      [net, web, P[1], "Allow", "Customer opens the website"], [adm, web, P[2], "Allow", "Admin manages the web server"],
      [net, web, P[2], "Deny", "Stranger tries SSH on the web server"], [net, db, P[3], "Deny", "Stranger tries the database"],
      [adm, db, P[3], "Deny", "Admin PC connects to the database directly"], [net, db, P[1], "Deny", "Stranger scans the database server"]];
    el.innerHTML = `<div class="note"><p><b>Requirements.</b> Anyone on the internet may reach the web server by HTTPS. Only the admin PC may use SSH, and only to the web server. Everything else must be blocked. This firewall allows traffic that no rule matches, and the first matching rule wins.</p></div>` +
      [0, 1, 2].map(r => `<div class="fw" role="group" aria-label="Rule ${r + 1}">${[["Source", S], ["Destination", D], ["Port", P], ["Action", A]].map(([n, l], c) => `<label class="f sm" for="w${r}${c}">${c ? n : `Rule ${r + 1} source`}<select id="w${r}${c}">${options(l)}</select></label>`).join("")}</div>`).join("") +
      `<p style="margin-top:14px"><button id="chk">Send test packets</button></p><div id="out" aria-live="polite"></div>`;
    el.querySelector("#chk").onclick = () => {
      const rules = [0, 1, 2].map(r => [0, 1, 2, 3].map(c => el.querySelector(`#w${r}${c}`).value));
      let ok = 0;
      const rows = tests.map(t => {
        const i = rules.findIndex(r => [0, 1, 2].every(c => r[c] === "Any" || r[c] === t[c])), got = i < 0 ? "Allow" : rules[i][3], good = got === t[3]; ok += good;
        return `<li style="padding:10px 0"><b>${good ? "Pass" : "Problem"}:</b> ${esc(t[4])} → ${got === "Allow" ? "allowed" : "denied"} by ${i < 0 ? "default, since no rule matched" : "rule " + (i + 1)}${good ? "" : `. It should be ${t[3] === "Allow" ? "allowed" : "denied"}`}.</li>`;
      });
      const all = ok === tests.length;
      el.querySelector("#out").innerHTML = `<ul class="list">${rows.join("")}</ul><div class="note ${all ? "ok" : ""}"><p>${all ? "<b>All six packets handled correctly.</b> Two narrow allows followed by deny any any is the pattern behind most good rulesets." : "<b>" + ok + " of 6 correct.</b> Allow only what is required, and use the last rule to catch the rest."}</p></div>`;
      if (all) done();
    };
  }

  const toInt = ip => ip.split(".").reduce((a, o) => a * 256 + +o, 0);
  const toIp = n => [24, 16, 8, 0].map(s => Math.floor(n / 2 ** s) % 256).join(".");
  const solve = (ip, p) => { const size = 2 ** (32 - p), n = Math.floor(toInt(ip) / size) * size; return { net: toIp(n), bc: toIp(n + size - 1), hosts: String(size - 2), mask: toIp(2 ** 32 - size), size }; };

  function drill(el, make, done) {
    let streak = 0, cur;
    const next = () => {
      cur = make();
      el.innerHTML = `<p class="q">${cur.q}</p><form id="df">${cur.f.map(([k, l]) => `<p><label class="f" for="d${k}">${l}<input id="d${k}" autocomplete="off" inputmode="decimal" style="width:min(100%,300px)"></label><span id="e${k}" class="sm"></span></p>`).join("")}
        <p class="row"><button>Check</button><button type="button" class="alt" id="nx">New problem</button><span class="soft">Correct in a row: ${streak}</span></p></form><div id="out" aria-live="polite"></div>`;
      el.querySelector("#nx").onclick = () => { streak = 0; next(); };
      el.querySelector("#df").onsubmit = e => {
        e.preventDefault();
        let ok = true;
        cur.f.forEach(([k, , a]) => { const v = el.querySelector("#d" + k).value.replace(/[$,\s]/g, ""), g = v !== "" && (v === a || (!a.includes(".", a.indexOf(".") + 1) && Number(v) === Number(a))); ok = ok && g; el.querySelector("#e" + k).textContent = g ? "Correct" : "Answer: " + a; });
        streak = ok ? streak + 1 : 0;
        if (streak === 5) done();
        el.querySelector("#out").innerHTML = `<div class="note ${ok ? "ok" : ""}"><p>${cur.why}</p><p>${streak >= 5 ? "Five in a row. Lab complete." : ok ? `${streak} in a row. Reach five to complete the lab.` : "The streak starts again. Follow the working above."}</p><p><button id="n2">Next problem</button></p></div>`;
        el.querySelector("#df button").disabled = true;
        el.querySelector("#n2").onclick = next; el.querySelector("#n2").focus();
      };
    };
    next();
  }
  const subnet = (el, lab, done) => drill(el, () => {
    const p = 20 + rnd(11), ip = [["10", rnd(256)], ["172", 16 + rnd(16)], ["192", 168]][rnd(3)].concat(rnd(256), 1 + rnd(254)).join("."), s = solve(ip, p), oct = p >= 24 ? 4 : 3, block = p >= 24 ? s.size : s.size / 256;
    return { q: `A computer has the address <b>${ip}/${p}</b>.`, f: [["mask", "Subnet mask", s.mask], ["net", "Network address", s.net], ["bc", "Broadcast address", s.bc], ["hosts", "Usable hosts", s.hosts]],
      why: `/${p} leaves ${32 - p} host bits, so 2^${32 - p} − 2 = ${s.hosts} hosts. The block size is ${block} in octet ${oct}. The network is ${s.net}, and the last address before the next block is ${s.bc}.` };
  }, done);
  const risk = (el, lab, done) => drill(el, () => {
    const av = (1 + rnd(20)) * 10000, ef = [10, 20, 25, 40, 50, 75][rnd(6)], y = [1, 2, 4, 5, 10][rnd(5)], sle = av * ef / 100, ale = sle / y, th = [["warehouse", "flood"], ["database server", "ransomware attack"], ["data center", "fire"], ["online shop", "major outage"]][rnd(4)], f = n => "$" + n.toLocaleString("en-US");
    return { q: `A ${th[0]} is worth <b>${f(av)}</b>. A ${th[1]} would destroy <b>${ef}%</b> of its value and is expected <b>once every ${y === 1 ? "year" : y + " years"}</b>.`, f: [["sle", "Single loss expectancy", String(sle)], ["aro", "Annualized rate of occurrence", String(1 / y)], ["ale", "Annualized loss expectancy", String(ale)]],
      why: `SLE = ${f(av)} × ${ef / 100} = ${f(sle)}. ARO = 1 ÷ ${y} = ${1 / y}. ALE = ${f(sle)} × ${1 / y} = ${f(ale)}. Spending more than ${f(ale)} a year on this one risk is hard to justify on cost alone.` };
  }, done);

  function terminal(el, lab, done) {
    const BAD = "198.51.100.23";
    const auth = ["Mar 03 01:58:02 web01 sshd[811]: Accepted publickey for analyst from 10.0.5.20 port 50122", ...["root", "admin", "test", "deploy", "deploy", "deploy", "deploy"].map((u, i) => `Mar 03 02:1${i}:4${i} web01 sshd[9${i}2]: Failed password for ${u} from ${BAD} port 4${i}210`), "Mar 03 02:15:09 web01 sshd[981]: Failed password for analyst from 10.0.5.31 port 51002", `Mar 03 02:18:31 web01 sshd[990]: Accepted password for deploy from ${BAD} port 47733`, "Mar 03 02:19:05 web01 sudo: deploy : COMMAND=/bin/chmod 666 /srv/payroll.csv", "Mar 03 02:20:12 web01 sudo: deploy : COMMAND=/tmp/.cache/xmr-worker"];
    const fs = { "/home/analyst/notes.txt": ["The server is slow and finance says payroll data leaked.", "Start with /var/log/auth.log. Who got in, and what did they do?"], "/var/log/auth.log": auth, "/etc/ssh/sshd_config": ["Port 22", "PermitRootLogin yes", "PasswordAuthentication yes"], "/etc/passwd": ["root:x:0:0:root:/root:/bin/bash", "deploy:x:1001:1001::/home/deploy:/bin/bash", "analyst:x:1002:1002::/home/analyst:/bin/bash"], "/srv/payroll.csv": ["name,salary", "(records hidden for privacy)"], "/tmp/.cache/xmr-worker": ["(binary file)"] };
    const mode = { "/srv/payroll.csv": "666", "/tmp/.cache/xmr-worker": "755", "/etc/ssh/sshd_config": "644" };
    const st = { ip: 0, kill: 0, perm: 0, block: 0 }, hist = []; let cwd = "/home/analyst", hi = 0, over = false;
    const tasks = [["ip", "Find the attacker's IP address, then type: submit ADDRESS"], ["kill", "Stop the malicious process"], ["perm", "Set /srv/payroll.csv so only the owner can write and others get nothing"], ["block", "Block the attacker's IP with ufw"]];
    el.innerHTML = `<ul class="list" id="tk"></ul><pre id="tt" role="log" aria-label="Terminal output" tabindex="0"></pre><form id="tf"><label for="ti">$</label><input id="ti" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Terminal command"></form><p class="sm soft" style="margin-top:10px">Everything here is simulated. Type <code>help</code> for commands. The up arrow recalls the last one.</p>`;
    const tt = el.querySelector("#tt"), ti = el.querySelector("#ti");
    const say = s => { tt.textContent += s + "\n"; tt.scrollTop = tt.scrollHeight; };
    const drawT = () => el.querySelector("#tk").innerHTML = tasks.map(([k, t]) => `<li style="padding:8px 0">${st[k] ? "<b>Done:</b> " : ""}${t}</li>`).join("");
    const path = p => { const a = (p[0] === "/" ? p : p[0] === "~" ? "/home/analyst" + p.slice(1) : cwd + "/" + p).split("/"), o = []; a.forEach(x => { if (x === "..") o.pop(); else if (x && x !== ".") o.push(x); }); return "/" + o.join("/"); };
    const isDir = d => d === "/" || Object.keys(fs).some(f => f.startsWith(d + "/"));
    const bits = m => [...m].map(n => (n & 4 ? "r" : "-") + (n & 2 ? "w" : "-") + (n & 1 ? "x" : "-")).join("");
    const procs = () => ["  PID USER     %CPU COMMAND", "    1 root      0.0 /sbin/init", "  640 root      0.1 /usr/sbin/sshd", "  702 www-data  1.2 nginx: worker process"].concat(st.kill ? [] : [" 1337 deploy   98.7 /tmp/.cache/xmr-worker"]);
    const read = (args, stdin) => { if (!args.length) return stdin || ["missing file name"]; const f = path(args[0]); return fs[f] || [isDir(f) ? args[0] + ": Is a directory" : args[0] + ": No such file or directory"]; };
    const C = {
      help: () => ["ls [-la] [dir]   cd dir   pwd   cat file   head file   tail file", "grep [-i] [-c] [-v] text file   (pipes work: cat file | grep text)", "ps aux   ss -tulpn   kill PID   chmod 640 file   whoami   id   history", "ufw deny from IP   ufw status   submit IP   clear"],
      pwd: () => [cwd], whoami: () => ["analyst"], id: () => ["uid=1002(analyst) gid=1002(analyst) groups=1002(analyst),27(sudo)"], hostname: () => ["web01"], history: () => hist.slice(),
      clear: () => { tt.textContent = ""; return []; },
      cd: a => { const d = path(a[0] || "~"); if (!isDir(d)) return [`cd: ${a[0]}: No such directory`]; cwd = d; return []; },
      ls: a => {
        const fl = a.filter(x => x[0] === "-").join(""), t = a.find(x => x[0] !== "-"), d = path(t || "."), one = f => `-${bits(mode[f] || "644")} ${f.startsWith("/tmp") ? "deploy" : "root  "} ${f.split("/").pop()}`;
        if (fs[d]) return [fl.includes("l") ? one(d) : t];
        if (!isDir(d)) return [`ls: ${t}: No such file or directory`];
        const pre = d === "/" ? "/" : d + "/", n = [...new Set(Object.keys(fs).filter(f => f.startsWith(pre)).map(f => f.slice(pre.length).split("/")[0]))].filter(x => x[0] !== "." || fl.includes("a"));
        return fl.includes("l") ? n.map(x => fs[pre + x] ? one(pre + x) : `drwxr-xr-x root   ${x}`) : n.length ? [n.join("  ")] : [];
      },
      cat: read, less: read, head: (a, i) => read(a.filter(x => !/^-/.test(x)), i).slice(0, 10), tail: (a, i) => read(a.filter(x => !/^-/.test(x)), i).slice(-10),
      grep: (a, i) => { const fl = a.filter(x => /^-[a-z]+$/i.test(x)).join(""), r = a.filter(x => !/^-[a-z]+$/i.test(x)); if (!r.length) return ["usage: grep text file"]; if (r.length === 1 && !i) return ["grep: give a file name too"]; const lo = s => fl.includes("i") ? s.toLowerCase() : s, src = r.length > 1 ? (fs[path(r[1])] || null) : i; if (!src) return [`grep: ${r[1]}: No such file`]; const m = src.filter(l => lo(l).includes(lo(r[0])) !== fl.includes("v")); return fl.includes("c") ? [String(m.length)] : m; },
      ps: procs, top: procs, ss: () => ["tcp LISTEN 0.0.0.0:22   sshd (640)", "tcp LISTEN 0.0.0.0:443  nginx (702)"].concat(st.kill ? [] : ["tcp LISTEN 0.0.0.0:4444 xmr-worker (1337)"]),
      kill: a => { const p = a.filter(x => x[0] !== "-")[0]; if (p === "1337") { if (st.kill) return ["kill: (1337): No such process"]; st.kill = 1; return ["Process 1337 stopped. In a real case you would capture memory first."]; } return [/^(1|640|702)$/.test(p) ? "That is a legitimate service. Leave it running." : `kill: (${p || "?"}): No such process`]; },
      chmod: a => { const f = path(a[1] || ""); if (!/^[0-7]{3}$/.test(a[0] || "")) return ["usage: chmod 640 file"]; if (!fs[f]) return [`chmod: ${a[1]}: No such file`]; mode[f] = a[0]; if (f === "/srv/payroll.csv") st.perm = /^6[04]0$/.test(a[0]) ? 1 : 0; return st.perm && f === "/srv/payroll.csv" ? ["Permissions fixed: " + bits(a[0])] : ["Mode is now " + bits(a[0])]; },
      ufw: a => { const l = a.join(" "); if (a[0] === "status") return ["Status: active", "22/tcp ALLOW", "443/tcp ALLOW"].concat(st.block ? [`Anywhere DENY ${BAD}`] : []); const m = l.match(/^(?:insert 1 )?deny from (\S+)/); if (!m) return ["usage: ufw deny from IP"]; if (m[1] !== BAD) return ["Rule added, but that address is not the attacker."]; st.block = 1; return ["Rule added. On a real server place it above the allow rules: ufw insert 1 deny from " + BAD]; },
      submit: a => { if (a[0] === BAD) { st.ip = 1; return ["Correct. It failed several times, then logged in as deploy with a password."]; } return ["Not that one. Look for failures followed by 'Accepted password' from the same address."]; }
    };
    const run = line => {
      let out = null;
      for (const part of line.split("|")) {
        const w = (part.match(/'[^']*'|"[^"]*"|\S+/g) || []).map(x => x.replace(/^(['"])(.*)\1$/, "$2")); if (w[0] === "sudo") w.shift();
        if (!w.length) continue;
        out = Object.hasOwn(C, w[0]) ? C[w[0]](w.slice(1), out) : [`${w[0]}: command not found. Type help.`];
      }
      return out || [];
    };
    el.querySelector("#tf").onsubmit = e => {
      e.preventDefault(); const l = ti.value.trim(); ti.value = ""; if (!l) return;
      hist.push(l); hi = hist.length; say(`analyst@web01:${cwd}$ ${l}`); const o = run(l); if (o.length) say(o.join("\n")); drawT();
      if (!over && tasks.every(([k]) => st[k])) { over = true; say("\nServer contained. Next steps in real life: reset deploy's password, turn off password logins\nand root login in sshd_config, and rebuild the server from a trusted image."); done(); }
    };
    ti.onkeydown = e => { if (e.key === "ArrowUp" && hi > 0) { e.preventDefault(); ti.value = hist[--hi]; } else if (e.key === "ArrowDown") { e.preventDefault(); hi = Math.min(hist.length, hi + 1); ti.value = hist[hi] || ""; } };
    say("Connected to web01. An alert says the CPU is at 99%.\nType: cat notes.txt\n"); drawT();
  }
  return { esc, rnd, shuffle, solve, run: { match, order, fw: firewall, subnet, risk, term: terminal } };
})();
