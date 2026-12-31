// Lab engines. Each takes (host element, lab, done callback) and draws itself.
window.LabKit = (() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
  const rnd = n => Math.floor(Math.random() * n);
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const options = (list, sel) => list.map(o => `<option${o === sel ? " selected" : ""}>${esc(o)}</option>`).join("");

  // Item: [prompt, answer, why, own options?]. lab.evidence is shown above; lab.keep leaves the items in order.
  function match(el, lab, done) {
    const items = lab.keep ? lab.items : shuffle(lab.items);
    el.innerHTML = (lab.evidence ? `<pre tabindex="0" aria-label="Evidence" style="margin-bottom:16px">${esc(lab.evidence)}</pre>` : "") + items.map((it, i) => `<div class="m"><label for="m${i}">${it[0].includes("\n") || lab.id === "logs" ? `<pre>${esc(it[0])}</pre>` : esc(it[0])}</label>
      <select id="m${i}" style="width:min(100%,520px)"><option value="">Choose an answer</option>${options(it[3] ? shuffle(it[3]) : lab.opts)}</select><div id="r${i}" class="sm" aria-live="polite"></div></div>`).join("") +
      `<p class="row"><button id="chk">Check answers</button><button id="ans" class="alt" hidden>Show answers</button></p><div id="out" aria-live="polite"></div>`;
    el.querySelector("#chk").onclick = () => {
      let ok = 0;
      items.forEach((it, i) => {
        const v = el.querySelector("#m" + i).value, good = v === it[1]; ok += good;
        el.querySelector("#r" + i).textContent = !v ? "Not answered yet." : good ? "Correct. " + it[2] : "Not this one. Look at the evidence again, then try another answer.";
      });
      el.querySelector("#ans").hidden = ok === items.length;
      el.querySelector("#out").innerHTML = `<div class="note ${ok === items.length ? "ok" : ""}"><p><b>${ok} of ${items.length} correct.</b> ${ok === items.length ? "Lab complete. " + esc(lab.end || "") : "Change the wrong ones and check again."}</p></div>`;
      if (ok === items.length) done();
    };
    el.querySelector("#ans").onclick = () => items.forEach((it, i) => { if (el.querySelector("#m" + i).value !== it[1]) el.querySelector("#r" + i).textContent = "Answer: " + it[1] + ". " + it[2]; });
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

  // Firewall: the first matching rule wins, as in a real ACL. Traffic that no rule matches is allowed, so a final deny is needed.
  // lab.fw = {S, D, P: choices, n: number of rules, req, end, group: {member: its group}, tests: [source, dest, port, expected, name]}
  function firewall(el, lab, done) {
    const { S, D, P, n, req, end, tests, group = {} } = lab.fw, R = Array.from({ length: n }, (_, i) => i);
    el.innerHTML = `<div class="note"><p><b>Requirements.</b> ${req} This firewall allows traffic that no rule matches, and the first matching rule wins.</p></div>` +
      R.map(r => `<div class="fw" role="group" aria-label="Rule ${r + 1}">${[["Source", S], ["Destination", D], ["Port", P], ["Action", ["Allow", "Deny"]]].map(([m, l], c) => `<label class="f sm" for="w${r}${c}">${c ? m : `Rule ${r + 1} source`}<select id="w${r}${c}">${options(l)}</select></label>`).join("")}</div>`).join("") +
      `<p style="margin-top:14px"><button id="chk">Send test packets</button></p><div id="out" aria-live="polite"></div>`;
    el.querySelector("#chk").onclick = () => {
      const rules = R.map(r => [0, 1, 2, 3].map(c => el.querySelector(`#w${r}${c}`).value));
      const hit = (rule, t) => [0, 1, 2].every(c => rule[c] === "Any" || rule[c] === t[c] || group[t[c]] === rule[c]);
      let ok = 0;
      const rows = tests.map(t => {
        const i = rules.findIndex(r => hit(r, t)), got = i < 0 ? "Allow" : rules[i][3], good = got === t[3]; ok += good;
        return `<li style="padding:10px 0"><b>${good ? "Pass" : "Problem"}:</b> ${esc(t[4])} → ${got === "Allow" ? "allowed" : "denied"} by ${i < 0 ? "default, since no rule matched" : "rule " + (i + 1)}${good ? "" : `. It should be ${t[3] === "Allow" ? "allowed" : "denied"}`}.</li>`;
      });
      const all = ok === tests.length;
      el.querySelector("#out").innerHTML = `<ul class="list">${rows.join("")}</ul><div class="note ${all ? "ok" : ""}"><p><b>${ok} of ${tests.length} packets handled correctly.</b> ${all ? end : "Allow only what is required, check the rule order, and use the last rule to catch the rest."}</p></div>`;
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
    const st = { ip: 0, kill: 0, perm: 0, block: 0 }; let cwd = "/home/analyst";
    const tasks = [["ip", "Find the attacker's IP address, then type: submit ADDRESS"], ["kill", "Stop the malicious process"], ["perm", "Set /srv/payroll.csv so only the owner can write and others get nothing"], ["block", "Block the attacker's IP with ufw"]];
    const path = p => { const a = (p[0] === "/" ? p : p[0] === "~" ? "/home/analyst" + p.slice(1) : cwd + "/" + p).split("/"), o = []; a.forEach(x => { if (x === "..") o.pop(); else if (x && x !== ".") o.push(x); }); return "/" + o.join("/"); };
    const isDir = d => d === "/" || Object.keys(fs).some(f => f.startsWith(d + "/"));
    const bits = m => [...m].map(n => (n & 4 ? "r" : "-") + (n & 2 ? "w" : "-") + (n & 1 ? "x" : "-")).join("");
    const procs = () => ["  PID USER     %CPU COMMAND", "    1 root      0.0 /sbin/init", "  640 root      0.1 /usr/sbin/sshd", "  702 www-data  1.2 nginx: worker process"].concat(st.kill ? [] : [" 1337 deploy   98.7 /tmp/.cache/xmr-worker"]);
    const read = (args, stdin) => { if (!args.length) return stdin || ["missing file name"]; const f = path(args[0]); return fs[f] || [isDir(f) ? args[0] + ": Is a directory" : args[0] + ": No such file or directory"]; };
    const C = {
      help: () => ["ls [-la] [dir]   cd dir   pwd   cat file   head file   tail file", "grep [-i] [-c] [-v] text file   (pipes work: cat file | grep text)", "ps aux   ss -tulpn   kill PID   chmod 640 file   whoami   id   history", "ufw deny from IP   ufw status   submit IP   clear"],
      pwd: () => [cwd], whoami: () => ["analyst"], id: () => ["uid=1002(analyst) gid=1002(analyst) groups=1002(analyst),27(sudo)"], hostname: () => ["web01"], history: () => sh.hist.slice(),
      clear: () => sh.clear(),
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
    const sh = shell(el, { tasks, st, run, prompt: () => `analyst@web01:${cwd}$`, intro: "Connected to web01. An alert says the CPU is at 99%.\nType: cat notes.txt\n",
      end: "Server contained. Next steps in real life: reset deploy's password, turn off password logins\nand root login in sshd_config, and rebuild the server from a trusted image." }, done);
  }

  // Windows PC: persistence brings the malware back until its scheduled task is disabled.
  function windows(el, lab, done) {
    const C2 = "203.0.113.77", st = { ip: 0, task: 0, kill: 0, user: 0 }; let pid = 4312;
    const tasks = [["ip", "Find the outside address the malware talks to, then type: submit ADDRESS"], ["task", "Disable the scheduled task that keeps starting it"], ["kill", "Stop the malicious process for good"], ["user", "Disable the administrator account the attacker created"]];
    const ev = {
      4624: ["08:01:12  4624  Logon success   maria     from this PC", "09:26:40  4624  Logon success   support2  from 10.0.7.31"],
      4625: ["09:24:55  4625  Logon failed    admin     from 10.0.7.31", "09:25:20  4625  Logon failed    maria     from 10.0.7.31"],
      4720: ["09:22:08  4720  User account created: support2, by maria"], 4732: ["09:22:15  4732  support2 added to local group Administrators, by maria"], 1102: ["No events were found."]
    };
    const norm = a => a.map(x => x.toLowerCase()), val = a => a.filter(x => x[0] !== "-").join(" ");
    const files = { "notes.txt": ["Maria opened 'Invoice_8841.docm' at 09:20 and enabled macros. Her PC has been slow since.", "Check processes, connections, scheduled tasks and local accounts."] };
    const C = {
      help: () => ["Get-Content notes.txt      Get-Process                Get-NetTCPConnection", "Get-ScheduledTask          Get-LocalUser              Get-LocalGroupMember Administrators", "Get-WinEvent -Id 4720      (also 4624, 4625, 4732, 1102)", "Stop-Process -Id N         Disable-ScheduledTask NAME Disable-LocalUser NAME", "submit ADDRESS             clear"],
      "get-content": a => files[(a[0] || "").toLowerCase().replace(/^\.\\/, "")] || ["Cannot find that file. Try notes.txt."],
      "get-childitem": () => ["notes.txt"],
      "get-process": () => ["   Id  CPU%  ProcessName  Path", "  988   0.4  svchost      C:\\Windows\\System32\\svchost.exe", " 2204   1.1  explorer     C:\\Windows\\explorer.exe", " 3120   2.0  msedge       C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"].concat(st.kill ? [] : [` ${pid}  61.7  svch0st      C:\\Users\\Public\\svch0st.exe`]),
      "get-nettcpconnection": () => ["LocalPort  RemoteAddress   RemotePort  State        OwningProcess", "50112      198.51.100.10   443         Established  3120", st.kill ? `50340      ${C2}    8443        TimeWait     0` : `50340      ${C2}    8443        Established  ${pid}`],
      "get-scheduledtask": () => ["TaskName               State     Action", "EdgeUpdate             Ready     C:\\Program Files (x86)\\Microsoft\\EdgeUpdate\\MicrosoftEdgeUpdate.exe", `SystemHealthCheck      ${st.task ? "Disabled" : "Ready   "}  C:\\Users\\Public\\svch0st.exe  (every minute)`, "WindowsBackup          Ready     C:\\Windows\\System32\\wbadmin.exe"],
      "get-localuser": () => ["Name           Enabled  Description", "Administrator  False    Built-in account", "maria          True     Finance", "helpdesk       True     IT support, created 2024", "support2       " + (st.user ? "False" : "True ") + "    (none)"],
      "get-localgroupmember": () => ["User  helpdesk", "User  maria", "User  support2", "Note: Maria being an administrator is a finding too."],
      "get-winevent": a => { const id = (a.join(" ").match(/\d{3,5}/) || [])[0]; return id ? ev[id] || ["No events were found."] : ["Add an event ID, for example: Get-WinEvent -Id 4720"]; },
      "stop-process": a => { const n = +(a.join(" ").match(/\d+/) || [0])[0]; if (n !== pid || st.kill) return [988, 2204, 3120].includes(n) ? ["That is a legitimate process. Leave it running."] : ["Cannot find a process with that ID."]; if (st.task) { st.kill = 1; return [`Process ${n} stopped. It has not come back.`]; } pid += 76; return [`Process ${n} stopped.`, `One minute later svch0st is running again with ID ${pid}. Something is restarting it.`]; },
      "disable-scheduledtask": a => { const n = val(norm(a)); if (n !== "systemhealthcheck") return [n ? "Leave that one alone, or check the name. Look at each task's Action path." : "Add a task name."]; st.task = 1; return ["SystemHealthCheck  Disabled"]; },
      "disable-localuser": a => { const n = val(norm(a)); if (n !== "support2") return [n ? "Check who created that account, and when, before you disable it." : "Add a user name."]; st.user = 1; return ["support2 is disabled. Disabling rather than deleting keeps the evidence."]; },
      submit: a => { if (a[0] !== C2) return ["Not that one. Match OwningProcess with the process that runs from an unusual folder."]; st.ip = 1; return ["Correct. Block it at the firewall and search other PCs for the same address."]; },
      clear: () => sh.clear()
    };
    const alias = { cat: "get-content", type: "get-content", gc: "get-content", dir: "get-childitem", ls: "get-childitem", ps: "get-process", gps: "get-process", kill: "stop-process", spps: "stop-process", "unregister-scheduledtask": "disable-scheduledtask", cls: "clear", "get-help": "help" };
    const run = l => { const w = (l.match(/'[^']*'|"[^"]*"|\S+/g) || []).map(x => x.replace(/^(['"])(.*)\1$/, "$2")), k = w[0].toLowerCase(), c = alias[k] || k; return Object.hasOwn(C, c) ? C[c](w.slice(1)) : [w[0] + " is not available in this lab. Type help."]; };
    const sh = shell(el, { tasks, st, run, prompt: () => "PS C:\\IR>", intro: "Connected to FIN-PC07 (Windows 11).\nType: Get-Content notes.txt\n", end: "PC cleaned up for now. In real life you would also isolate it, reset Maria's password, remove her\nadmin rights, check 10.0.7.31 (the logon source), and reinstall Windows." }, done);
  }

  // Broken network settings: wrong gateway and wrong DNS server.
  function network(el, lab, done) {
    const GW = "192.168.20.1", DNS = "192.168.20.10", st = { gw: 0, dns: 0, ok: 0 }; let gw = "192.168.2.1", dns = "192.168.20.99";
    const names = { "www.example.com": "203.0.113.80", "files.corp.example": "192.168.20.30" }, local = [GW, DNS, "192.168.20.30", "192.168.20.45", "127.0.0.1", "localhost"];
    const tasks = [["gw", "Find and correct the default gateway"], ["dns", "Find and correct the DNS server"], ["ok", "Prove the fix: ping www.example.com"]];
    const find = h => /^[\d.]+$/.test(h) || h === "localhost" ? h : dns === DNS ? names[h] : null, up = ip => local.includes(ip) || (gw === GW && /^(8\.8\.8\.8|1\.1\.1\.1|203\.0\.113\.80)$/.test(ip));
    const C = {
      help: () => ["type notes.txt    ipconfig /all    ping HOST    nslookup NAME    tracert HOST    arp -a    clear", "To change settings:", '  netsh interface ip set address "Ethernet" static ADDRESS MASK GATEWAY', '  netsh interface ip set dns "Ethernet" static SERVER'],
      type: a => /notes/.test(a[0] || "") ? ["Ticket 2207: PC-45 can open nothing by name, and nothing outside the office.", "Office network: 192.168.20.0/24. Router: 192.168.20.1. DNS server: 192.168.20.10. File server: files.corp.example, 192.168.20.30.", "PC-45 has the fixed address 192.168.20.45."] : ["The system cannot find the file specified."],
      ipconfig: () => ["Ethernet adapter Ethernet:", "   Physical Address . . . . : 3C-52-82-1A-9F-04", "   DHCP Enabled . . . . . . : No", "   IPv4 Address . . . . . . : 192.168.20.45", "   Subnet Mask  . . . . . . : 255.255.255.0", "   Default Gateway  . . . . : " + gw, "   DNS Servers  . . . . . . : " + dns],
      arp: () => ["  192.168.20.1    a4-91-b1-00-10-01   dynamic", "  192.168.20.10   00-15-5d-20-0a-10   dynamic", "  192.168.20.30   00-15-5d-20-0a-30   dynamic"],
      ping: a => { const h = a.find(x => x[0] !== "-"), ip = h && find(h); if (!h) return ["Usage: ping HOST"]; if (!ip) return ["Ping request could not find host " + h + ". Check the name and try again."]; if (!up(ip)) return gw === GW ? ["Request timed out."] : [local.some(x => x === ip) || /^192\.168\.20\./.test(ip) ? "Reply from 192.168.20.45: Destination host unreachable." : "PING: transmit failed. General failure. (No working route to other networks.)"]; if (h === "www.example.com" && st.gw && st.dns) st.ok = 1; return ["Pinging " + h + (h === ip ? "" : " [" + ip + "]") + " with 32 bytes of data:", "Reply from " + ip + ": bytes=32 time" + (local.includes(ip) ? "<1" : "=14") + "ms", "Packets: Sent = 4, Received = 4, Lost = 0 (0% loss)"]; },
      nslookup: a => { const h = a[0]; if (!h) return ["Usage: nslookup NAME"]; return dns !== DNS ? ["DNS request timed out.", "Server:  UnKnown", "Address:  " + dns] : names[h] ? ["Server:  dns01.corp.example", "Address:  " + dns, "Name:    " + h, "Address:  " + names[h]] : ["*** dns01.corp.example can't find " + h + ": Non-existent domain"]; },
      tracert: a => { const ip = a[0] && find(a[0]); return !a[0] ? ["Usage: tracert HOST"] : !ip ? ["Unable to resolve target system name " + a[0] + "."] : local.includes(ip) ? ["  1   <1 ms   " + ip, "Trace complete."] : gw !== GW ? ["  1   Destination host unreachable. The trace stops before the first router."] : ["  1   <1 ms   192.168.20.1", "  2    6 ms   198.51.100.1", "  3   14 ms   " + ip, "Trace complete."]; },
      netsh: a => { const l = a.join(" ").toLowerCase(), ips = l.match(/\d+\.\d+\.\d+\.\d+/g) || []; if (/set address/.test(l)) { if (ips.length !== 3) return ["Give the address, mask and gateway."]; if (ips[0] !== "192.168.20.45" || ips[1] !== "255.255.255.0") return ["Not applied. Keep this PC's own address and mask, and change only the gateway."]; gw = ips[2]; st.gw = gw === GW ? 1 : 0; return ["Ok. Default gateway is now " + gw + "."]; } if (/set dns/.test(l)) { if (ips.length !== 1) return ["Give one DNS server address."]; dns = ips[0]; st.dns = dns === DNS ? 1 : 0; return ["Ok. DNS server is now " + dns + "."]; } return ["Type help to see the two netsh commands."]; },
      clear: () => sh.clear()
    };
    const run = l => { const w = (l.match(/"[^"]*"|\S+/g) || []).map(x => x.replace(/"/g, "")), k = w[0].toLowerCase(), c = k === "cls" ? "clear" : k; return Object.hasOwn(C, c) ? C[c](w.slice(1)) : ["'" + w[0] + "' is not recognized. Type help."]; };
    const sh = shell(el, { tasks, st, run, prompt: () => "C:\\>", intro: "Connected to PC-45.\nType: type notes.txt\n", end: "Fixed. You worked upwards: own address, gateway, outside address, then names. That order finds most network faults." }, done);
  }

  // Shared terminal screen. c = {tasks: [[key, text]], st: {key: 0 or 1}, run(line) -> lines, prompt(), intro, end}
  function shell(el, c, done) {
    const hist = []; let hi = 0, over = false;
    el.innerHTML = `<ul class="list" id="tk"></ul><pre id="tt" role="log" aria-label="Terminal output" tabindex="0"></pre><form id="tf"><label for="ti">&gt;</label><input id="ti" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Terminal command"></form><p class="sm soft" style="margin-top:10px">Everything here is simulated. Type <code>help</code> for commands. The up arrow recalls the last one.</p>`;
    const tt = el.querySelector("#tt"), ti = el.querySelector("#ti");
    const say = x => { tt.textContent += x + "\n"; tt.scrollTop = tt.scrollHeight; };
    const draw = () => el.querySelector("#tk").innerHTML = c.tasks.map(([k, t]) => `<li style="padding:8px 0">${c.st[k] ? "<b>Done:</b> " : ""}${t}</li>`).join("");
    el.querySelector("#tf").onsubmit = e => {
      e.preventDefault(); const l = ti.value.trim(); ti.value = ""; if (!l) return;
      hist.push(l); hi = hist.length; say(c.prompt() + " " + l); const o = c.run(l); if (o.length) say(o.join("\n")); draw();
      if (!over && c.tasks.every(([k]) => c.st[k])) { over = true; say("\n" + c.end); done(); }
    };
    ti.onkeydown = e => { if (e.key === "ArrowUp" && hi > 0) { e.preventDefault(); ti.value = hist[--hi]; } else if (e.key === "ArrowDown") { e.preventDefault(); hi = Math.min(hist.length, hi + 1); ti.value = hist[hi] || ""; } };
    say(c.intro); draw();
    return { hist, clear: () => { tt.textContent = ""; return []; } };
  }

  const perm = (el, lab, done) => drill(el, () => {
    const g = () => [0, 4, 5, 6, 7][rnd(5)], a = [6 + rnd(2), g(), g()], b = [6 + rnd(2), g(), g()], sym = d => (d & 4 ? "r" : "-") + (d & 2 ? "w" : "-") + (d & 1 ? "x" : "-");
    const word = d => [d & 4 && "read", d & 2 && "write", d & 1 && "execute"].filter(Boolean).join(", ") || "nothing";
    return { q: `File A shows <b>${a.map(sym).join("")}</b>. File B must give the owner <b>${word(b[0])}</b>, the group <b>${word(b[1])}</b> and others <b>${word(b[2])}</b>.`, f: [["a", "Three-digit mode of file A", a.join("")], ["b", "chmod number for file B", b.join("")]],
      why: `Read = 4, write = 2, execute = 1. File A: ${a.map(d => `${sym(d)} = ${d}`).join(", ")}, so ${a.join("")}. File B: ${b.join("")}, which shows as ${b.map(sym).join("")}.${(a[2] & 2) || (b[2] & 2) ? " Letting others write is almost always a security problem." : ""}` };
  }, done);

  // Real SHA-256 in the browser
  function hashes(el, lab, done) {
    const sha = async t => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, "0")).join("");
    if (!globalThis.crypto?.subtle) { el.innerHTML = '<div class="note"><p>This lab needs a secure (https) page. Open the online version of the app.</p></div>'; return; }
    const good = "setup-2.4.1:clean-build", sites = shuffle([["Mirror A", good], ["Mirror B", good], ["Mirror C", good + " "]]).map((x, i) => ["Mirror " + "ABC"[i], x[1]]);
    const bad = sites.find(x => x[1] !== good)[0], words = ["password", "letmein", "qwerty123", "dragon", "football", "sunshine1", "welcome", "iloveyou", "monkey", "abc123"], pw = "sunshine1", st = [0, 0, 0];
    const W = "It makes identical passwords store differently, so one precomputed list no longer works";
    el.innerHTML = `<h2>Check a download</h2><p>The publisher lists this SHA-256 hash for setup.exe:</p><pre id="pub"></pre><div class="row" style="margin:12px 0">${sites.map((x, i) => `<button class="alt" data-m="${i}">Hash ${x[0]}</button>`).join("")}</div><pre id="mh">Choose a mirror to hash its copy.</pre>
      <div class="m"><label for="h1">Which mirror has a changed file?</label><select id="h1"><option value="">Choose an answer</option>${options(sites.map(x => x[0]))}</select></div>
      <h2 style="margin-top:22px">Test a weak password</h2><p>Your company's own password audit found this unsalted hash. Try words, or run the common-password list, to see how weak it is.</p><pre id="th"></pre><form id="wf" class="row" style="margin:12px 0"><input id="wd" aria-label="Word to hash" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type a word"><button>Hash it</button><button type="button" class="alt" id="wl">Run 10 common passwords</button></form><pre id="wo">No words tried yet.</pre>
      <div class="m"><label for="h2">What is the password?</label><input id="h2" autocomplete="off" autocapitalize="off" spellcheck="false" style="width:min(100%,300px)"></div>
      <h2 style="margin-top:22px">Add a salt</h2><p>Here the same password is stored for two users, with a different random salt each:</p><pre id="sh"></pre><div class="m"><label for="h3">What does the salt achieve?</label><select id="h3" style="width:min(100%,520px)"><option value="">Choose an answer</option>${options(shuffle([W, "It encrypts the password so an administrator can read it later", "It makes a weak password impossible to guess"]))}</select></div>
      <p><button id="chk">Check answers</button></p><div id="out" aria-live="polite"></div>`;
    const $ = q => el.querySelector(q); let target = "";
    (async () => { $("#pub").textContent = await sha(good); target = await sha(pw); $("#th").textContent = target; $("#sh").textContent = "ana  salt=7f3a  " + await sha("7f3a" + pw) + "\nben  salt=c91e  " + await sha("c91e" + pw); })();
    el.querySelectorAll("[data-m]").forEach(b => b.onclick = async () => { const x = sites[+b.dataset.m], h = await sha(x[1]), l = x[0] + "  " + h; $("#mh").textContent = $("#mh").textContent.startsWith("Mirror") ? $("#mh").textContent.split("\n").filter(y => !y.startsWith(x[0])).concat(l).sort().join("\n") : l; });
    $("#wf").onsubmit = async e => { e.preventDefault(); const t = $("#wd").value; if (!t) return; const h = await sha(t); $("#wo").textContent = h + "  " + t + "\n" + (h === target ? "Match." : "No match."); };
    $("#wl").onclick = async () => { const r = await Promise.all(words.map(async t => { const h = await sha(t); return h.slice(0, 24) + "...  " + t + (h === target ? "   <- match" : ""); })); $("#wo").textContent = r.join("\n"); };
    $("#chk").onclick = () => {
      const a = [$("#h1").value === bad, $("#h2").value.trim() === pw, $("#h3").value === W], n = a.filter(Boolean).length;
      $("#out").innerHTML = `<div class="note ${n === 3 ? "ok" : ""}"><p><b>${n} of 3 correct.</b> ${n === 3 ? "One changed character gives a completely different hash. A salt does not save a weak password from being guessed one user at a time, so systems also use slow hashing such as bcrypt or Argon2." : ["the mirror", "the password", "the salt"].filter((_, i) => !a[i]).join(", ").replace(/^./, c => c.toUpperCase()) + " still needs work."}</p></div>`;
      if (n === 3) done();
    };
  }
  return { esc, rnd, shuffle, solve, run: { match, order, fw: firewall, subnet, risk, perm, hash: hashes, term: terminal, win: windows, net: network } };
})();
