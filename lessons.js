// Tracks, lessons, flashcards and lab data. Lesson: [id, title, intro, [[term, meaning]...], exam trap, hands-on task]
window.TRACKS = [
  { id: "net", name: "Networking", long: "Networking foundations", w: [0, 0], about: "How data moves, and where it can be watched or stopped." },
  { id: "sys", name: "Systems", long: "Linux and Windows systems", w: [0, 0], about: "The machines you will be defending." },
  { id: "d1", name: "Concepts", long: "General security concepts", w: [16, 12], about: "Controls, Zero Trust, change management and cryptography." },
  { id: "d2", name: "Threats", long: "Threats, vulnerabilities and attacks", w: [24, 22], about: "Who attacks, how they get in, and the signs they leave, including AI threats." },
  { id: "d3", name: "Architecture", long: "Security architecture", w: [19, 18], about: "Building networks, clouds and backups that survive an attack." },
  { id: "d4", name: "Operations", long: "Security operations", w: [27, 28], about: "The daily job: hardening, monitoring, identity and incident response." },
  { id: "d5", name: "Governance", long: "Program management and oversight", w: [14, 20], about: "Risk, suppliers, law, audits and people." }
];

window.LESSONS = {
net: [
["net-osi", "The OSI and TCP/IP models", "Models let you say exactly where a problem or an attack is happening. Work from the bottom up when you troubleshoot.", [["Layer 1, physical", "Cables, radio, signals"], ["Layer 2, data link", "Switches, MAC addresses, VLANs, ARP"], ["Layer 3, network", "Routers, IP addresses, ICMP"], ["Layer 4, transport", "TCP (reliable, ordered) and UDP (fast, no guarantees), ports"], ["Layers 5 to 7", "Sessions, encoding and encryption, and applications such as HTTP and DNS"]], "A traditional firewall filters at layers 3 and 4. If the question mentions URLs, HTTP content or SQL injection, you need layer 7: a WAF or next-generation firewall.", "In PowerShell run <code>ping 8.8.8.8</code>, then <code>nslookup comptia.org</code>. You just tested layer 3 and layer 7 separately."],
["net-ip", "IP addressing and subnetting", "A subnet mask splits an address into a network part and a host part. The prefix number counts the network bits.", [["Hosts", "2^(32 − prefix) − 2. A /24 has 254 and a /26 has 62"], ["Block size", "256 minus the mask's last interesting octet. For /26: 256 − 192 = 64"], ["Network address", "The multiple of the block size at or below your address"], ["Broadcast", "The next network minus one"], ["Private ranges", "10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16"], ["169.254.x.x", "APIPA: DHCP failed"]], "172.32.0.1 is public. The private range stops at 172.31.255.255.", "Open the subnet drill in Labs and answer five in a row. Then run <code>ipconfig /all</code> and work out your own network address."],
["net-ports", "Ports and protocols you must know", "A port identifies the service. Each insecure protocol has a secure replacement, and exam questions often ask for it.", [["FTP 20/21", "Replace with SFTP (22) or FTPS (990)"], ["Telnet 23", "Replace with SSH (22)"], ["HTTP 80", "Replace with HTTPS (443)"], ["LDAP 389", "Replace with LDAPS (636)"], ["IMAP 143 / POP3 110", "Replace with 993 / 995"], ["SMTP 25", "Submit mail securely on 587 or 465"], ["Others", "DNS 53, DHCP 67/68, Kerberos 88, SNMP 161/162, SMB 445, RDP 3389"]], "SFTP runs over SSH on port 22. FTPS is FTP over TLS. They are different protocols.", "Run <code>Get-NetTCPConnection -State Listen</code> in PowerShell and identify three of the ports."],
["net-devices", "Switches, routers, VLANs and NAT", "Knowing what each device can see tells you what it can protect.", [["Switch", "Forwards by MAC address within one network"], ["Router", "Forwards by IP address between networks"], ["VLAN (802.1Q)", "Separates a switch into isolated broadcast domains"], ["ACL", "Ordered permit and deny rules, first match wins"], ["NAT/PAT", "Many private addresses share a public one"], ["Port security", "Limits which MAC addresses may use a port"]], "A VLAN separates traffic but does not encrypt it, and it needs rules at the router or firewall to enforce policy.", "Draw your home network: modem, router, Wi-Fi, devices. Mark each private address and where NAT happens."],
["net-trouble", "Troubleshooting and packet analysis", "Defenders and network engineers use the same tools: one looks for faults and the other for intruders.", [["ping", "Is the host reachable?"], ["tracert / traceroute", "Where on the path does it stop?"], ["nslookup / dig", "Does the name resolve correctly?"], ["netstat / ss", "Which connections are open?"], ["Wireshark / tcpdump", "What is inside the packets?"], ["Nmap", "Which ports and services are exposed?"]], "Ping failing does not prove that a host is down. Many firewalls drop ICMP.", "Install Wireshark, capture for one minute on your own network, then filter with <code>dns</code>. Only scan or capture networks you own or have permission to test."],
["net-ipv6", "IPv6 essentials", "IPv6 is already running on most computers, even where nobody planned for it. Attackers can use a network its defenders forgot about.", [["Length", "128 bits, written as eight groups of hexadecimal"], ["::", "Replaces one run of zero groups, and may appear only once"], ["::1", "Loopback, like 127.0.0.1"], ["fe80::/10", "Link-local: every interface has one, and it is never routed"], ["fc00::/7", "Unique local, similar to private IPv4 addresses"], ["2000::/3", "Global addresses, reachable on the internet"], ["SLAAC", "A device builds its own address from router announcements"], ["Dual stack", "IPv4 and IPv6 run side by side"]], "Firewall rules written only for IPv4 do not filter IPv6. If IPv6 is enabled, it needs its own rules.", "Run <code>ipconfig</code> and find your fe80:: address. Then run <code>ping ::1</code>."],
["net-dns", "DNS and DHCP in depth", "Almost every connection starts with these two services, so their logs are among the most useful evidence you have.", [["A / AAAA", "Name to IPv4 / IPv6 address"], ["CNAME", "An alias for another name"], ["MX", "The domain's mail servers"], ["TXT", "Free text, used for SPF, DKIM and DMARC"], ["PTR", "Address back to a name"], ["DHCP: DORA", "Discover, Offer, Request, Acknowledge"], ["DNSSEC", "Signs records so that forgeries are detected"], ["DoH / DoT", "DNS encrypted over HTTPS (443) / TLS (853)"]], "DNSSEC proves that an answer is genuine but does not hide it. DoH and DoT hide the query but do not sign the record.", "Run <code>nslookup -type=mx gmail.com</code>, then <code>ipconfig /displaydns</code> to see what your PC looked up recently."],
["net-wifi", "Wireless networks and their security", "Radio passes through walls, so encryption and authentication must do the work that cables do.", [["2.4 GHz", "Longer range, crowded; channels 1, 6 and 11 do not overlap"], ["5 and 6 GHz", "Faster, shorter range, more channels"], ["WPA2-Personal", "Shared password; captured handshakes can be guessed offline"], ["WPA3-Personal", "SAE prevents offline guessing"], ["Enterprise", "802.1X: each user has their own login or certificate"], ["Captive portal", "A web page before access, common for guests"], ["Site survey", "Measures coverage and finds rogue access points"]], "Hiding the SSID and filtering MAC addresses are not real protection. Both can be seen or copied over the air.", "Open your router's settings. Check that it uses WPA2-AES or WPA3, turn WPS off and update the firmware."],
["net-switchsec", "Protecting switches and local networks", "Many attacks happen inside the building, where the firewall never sees them.", [["Port security", "Limits MAC addresses per port; stops MAC flooding"], ["DHCP snooping", "Allows DHCP offers only from trusted ports"], ["Dynamic ARP inspection", "Drops ARP replies that do not match known addresses"], ["STP and BPDU guard", "Prevents loops; shuts a port that pretends to be a switch"], ["VLAN hopping", "Reaching another VLAN through trunk or native VLAN mistakes"], ["Unused ports", "Shut them down and place them in an unused VLAN"]], "Match the defence to the attack: rogue DHCP server means DHCP snooping, and ARP poisoning means dynamic ARP inspection.", "Run <code>arp -a</code> on your PC. Two addresses with the same MAC, one of them the gateway, would be worth investigating."]
],
sys: [
["sys-linux", "Linux files and permissions", "Most servers and security tools run Linux. Permissions are three sets: owner, group, others.", [["r = 4, w = 2, x = 1", "Add them: 6 is read and write, 7 is everything"], ["chmod 640 file", "Owner rw, group r, others nothing"], ["chown user:group", "Changes ownership"], ["/etc", "Configuration, including passwd and shadow"], ["/var/log", "Logs"], ["SUID bit", "Runs a program as its owner, a common privilege escalation path"]], "chmod 777 makes a file writable by everyone. It is never the correct fix in a security question.", "Do the Linux investigation in Labs. Then install Ubuntu with <code>wsl --install</code> and repeat the commands."],
["sys-linadmin", "Linux processes, services and SSH", "Three questions for any server: what is running, what is listening, and who logged in?", [["ps aux / top", "Running processes"], ["ss -tulpn", "Listening ports and their processes"], ["systemctl", "Starts, stops and disables services"], ["journalctl, auth.log", "System and login records"], ["sudo", "Specific elevated rights with a log entry"], ["sshd_config", "PermitRootLogin no, PasswordAuthentication no"]], "Stopping a service is not enough. Disable it as well, or it returns at the next boot.", "In your Linux VM run <code>sudo ss -tulpn</code>. Explain each listening service, and disable one you do not need."],
["sys-win", "Windows accounts, logs and hardening", "Windows dominates office networks, so most incidents touch it.", [["UAC", "Asks before giving a program admin rights"], ["NTFS permissions", "Control access to files; share permissions apply over the network"], ["Event 4624 / 4625", "Successful / failed logon"], ["Event 4720 / 1102", "User account created / security audit log cleared"], ["BitLocker", "Encrypts whole drives using the TPM"], ["Defender Firewall", "Host firewall with inbound and outbound rules"]], "When share and NTFS permissions differ, the more restrictive result applies over the network.", "Open Event Viewer, Windows Logs, Security, and filter for 4625. Then run <code>Get-LocalUser</code> in PowerShell and review the accounts."],
["sys-ad", "Active Directory and Group Policy", "In most companies, controlling Active Directory means controlling everything, so attackers aim for it.", [["Domain controller", "Holds the directory and authenticates users"], ["Kerberos", "Ticket-based authentication, port 88"], ["OU", "A container for organizing users and computers"], ["GPO", "Settings pushed to users or computers"], ["Domain Admins", "The most sensitive group: keep it tiny"], ["Pass the hash", "Using a stolen hash without knowing the password"]], "LDAP is the protocol for querying a directory. Kerberos is the protocol for authenticating. Questions often swap them.", "Build a lab: VirtualBox with a Windows Server evaluation VM as a domain controller and one client. Create a GPO for password length."],
["sys-virt", "Virtual machines, containers and backups", "A lab of virtual machines is the best place to break things safely.", [["Type 1 hypervisor", "Runs on hardware, for example ESXi"], ["Type 2 hypervisor", "Runs on an OS, for example VirtualBox"], ["VM escape", "Breaking out of a guest into the host"], ["Container", "Shares the host kernel; scan its image for flaws"], ["Snapshot", "Fast rollback point, but not a backup by itself"], ["VM sprawl", "Forgotten, unpatched machines"]], "A snapshot kept on the same storage dies with that storage, so it does not replace a backup.", "Create a VM, take a snapshot, delete a system file and roll back. You have just done recovery."],
["sys-ps", "PowerShell for defenders", "PowerShell answers security questions in one line. Attackers use it too, so you need to recognize both sides.", [["Get-Verb-Noun pattern", "Get-Process, Get-Service, Get-LocalUser"], ["Pipe", "Passes objects: Get-Process | Sort-Object CPU -Descending"], ["Where-Object", "Filters results"], ["Get-WinEvent", "Reads event logs"], ["Get-Help", "Shows how a command works, with -Examples"], ["-EncodedCommand", "Hides the text of a command; suspicious in logs"], ["Script block logging", "Records what really ran, in event 4104"]], "The execution policy is a safety catch against accidents. It is not a security boundary, and attackers can bypass it.", "Run <code>Get-Process | Sort-Object CPU -Descending | Select-Object -First 5</code>. Then try the <a href='#lab-win'>infected Windows PC lab</a>."],
["sys-bash", "Bash and log analysis", "Four small commands joined together can summarize a million log lines.", [["grep", "Keep matching lines"], ["cut / awk", "Pick out a column"], ["sort", "Put equal lines together"], ["uniq -c", "Count repeated lines; needs sorted input"], ["head / tail -f", "First lines / follow as it grows"], ["Pipe |", "Sends one command's output to the next"], ["> and >>", "Overwrite / append to a file"], ["cron", "Scheduled jobs; check it for persistence"]], "A single > replaces the whole file. Use >> when you want to add to it.", "On a Linux machine run <code>sudo grep 'Failed password' /var/log/auth.log | awk '{print $(NF-3)}' | sort | uniq -c | sort -nr</code>. It counts failed logins by address."],
["sys-boot", "Secure startup and firmware", "If an attacker controls the startup process, nothing that runs later can be trusted.", [["UEFI", "Modern replacement for BIOS"], ["Secure Boot", "Starts only software with a trusted signature"], ["Measured Boot", "Records a hash of each step in the TPM"], ["Attestation", "Reports those measurements so a server can judge the device"], ["TPM", "Chip that stores keys and measurements"], ["Bootkit", "Malware that loads before the operating system"], ["Firmware updates", "Needed for the board, disk and network card too"]], "Secure Boot blocks untrusted software. Measured Boot only records what happened, so something else has to check it.", "Run <code>msinfo32</code> and look for Secure Boot State. Then run <code>tpm.msc</code> to see your TPM."],
["sys-persist", "How malware survives a restart", "Removing a malicious process is only half of the job. You must also find what starts it again.", [["Run keys", "Registry entries that start programs at logon"], ["Scheduled tasks", "Run at a time or an event"], ["Services", "Start with Windows, often with high privileges"], ["Startup folder", "Shortcuts that run at logon"], ["New accounts", "A way back in without malware"], ["Linux", "cron, systemd units, ~/.ssh/authorized_keys"], ["Autoruns", "Free Microsoft Sysinternals tool that lists them all"]], "If malware returns after you stop it, the best answer is to find the persistence mechanism, not to stop it again.", "Run <code>Get-ScheduledTask | Where-Object State -ne 'Disabled'</code> and look for tasks you do not recognize. Investigate before changing anything."]
],
d1: [
["d1-controls", "Security controls: category and type", "Every control has a category (how it is implemented) and a type (what it does). Questions often ask for one and offer the other as a distractor.", [["Categories", "Technical, managerial, operational, physical"], ["Preventive", "Stops it: firewall, lock"], ["Detective", "Finds it: logs, IDS"], ["Corrective", "Repairs it: restore a backup"], ["Deterrent", "Discourages it: warning sign"], ["Compensating", "Stands in for a control you cannot use"], ["Directive", "Tells people what to do: policy"]], "Read which one is asked: category or type. 'Technical' and 'preventive' can both be true of a firewall.", "Do the control matching lab, then list one control of each type in your home."],
["d1-cia", "CIA, AAA and least privilege", "These ideas sit beneath every other topic in the exam.", [["Confidentiality", "Only the right people can read it: encryption, access control"], ["Integrity", "It has not been altered: hashing, signatures"], ["Availability", "It works when needed: redundancy, backups"], ["Non-repudiation", "The sender cannot deny it: digital signatures"], ["AAA", "Authentication (who), authorization (what), accounting (record)"], ["Least privilege", "Only the access the job needs"]], "Hashing alone proves integrity but not who sent the data. A digital signature proves both.", "For a bank, a hospital and a newspaper, decide which part of CIA matters most, and why."],
["d1-zt", "Zero Trust", "Being on the internal network no longer earns trust. Each request is checked using identity, device and context.", [["Control plane", "Where decisions are made"], ["Policy engine", "Decides to grant or deny"], ["Policy administrator", "Carries out the decision by creating or ending the session"], ["Data plane", "Where the traffic flows"], ["Policy enforcement point", "The gate that allows or blocks"], ["Adaptive identity", "Checks change with risk, such as a new location"]], "The engine decides and the enforcement point enforces. That swap is a favourite wrong answer.", "Look at a sign-in from a new device to your email account. Which signals caused the extra check?"],
["d1-change", "Change management", "Many outages are self-inflicted. Change management makes changes predictable and reversible.", [["Approval", "A named owner and an approver, often a change board"], ["Impact analysis", "What could break, and dependencies"], ["Test results", "Evidence from a non-production system"], ["Backout plan", "How to return to the previous state"], ["Maintenance window", "When disruption is acceptable"], ["Version control", "What changed, when and by whom"]], "Emergency changes still need documentation and approval, even if the approval comes afterwards.", "Write a half-page change request for updating your home router's firmware, including the backout plan."],
["d1-crypto", "Encryption, hashing and signatures", "Ask what the question needs: secrecy, integrity or proof of origin.", [["Symmetric", "One shared key, fast: AES"], ["Asymmetric", "Public and private key pair, slow: RSA, ECC"], ["Hashing", "One-way fingerprint: SHA-256"], ["Digital signature", "A hash signed with the sender's private key"], ["Salt", "Random data added before hashing a password"], ["Key stretching", "Many rounds to slow guessing: bcrypt, PBKDF2"], ["Forward secrecy", "Each session gets its own temporary key"]], "Encrypt with the recipient's public key. Sign with your own private key.", "Create a text file, run <code>Get-FileHash</code> on it, change one letter and run it again."],
["d1-pki", "Certificates and PKI", "A certificate binds an identity to a public key, and a trusted authority vouches for it.", [["CA and root", "The root signs intermediates, which sign your certificate"], ["CSR", "Request containing your public key"], ["CRL / OCSP", "List of, or live check for, revoked certificates"], ["Wildcard", "*.example.com covers one level of subdomain"], ["Self-signed", "Not trusted by others by default"], ["TPM / HSM", "Protects keys in one device / for many systems"]], "Expired and revoked are different. Expired reached its end date, and revoked was cancelled early.", "Click the padlock or site information icon in your browser and follow the chain from the site to its root CA."],
["d1-physical", "Physical security", "A locked server room protects data as surely as encryption does. The exam expects you to match each control to a threat.", [["Bollards", "Stop vehicles"], ["Access control vestibule", "Two doors, one person at a time; stops tailgating"], ["Badge and biometrics", "Prove who is entering"], ["Video surveillance", "Records and deters"], ["Sensors", "Infrared (heat), pressure (weight), microwave and ultrasonic (movement)"], ["Lighting and fencing", "Deter and delay"], ["Cable locks and screen filters", "Protect devices and what they display"]], "A camera detects and deters. It cannot prevent. To stop someone following through a door, choose the vestibule.", "Walk around a building you know and list one physical control for each type: preventive, detective and deterrent."],
["d1-obfuscation", "Hiding and replacing data", "These methods sound alike. The difference is whether the original can be recovered, and how.", [["Encryption", "Recovered with a key"], ["Hashing", "Not meant to be recovered"], ["Tokenization", "Recovered only by looking it up in a secure vault"], ["Masking", "Shows part of it, such as **** 4821"], ["Steganography", "Hides that the data exists"], ["Blockchain", "Shared public ledger where changes to old records are evident"], ["Key escrow", "A trusted party holds a copy of a key"]], "If the original value must be used again in payments, choose tokenization. If staff only need to recognize it, choose masking.", "Look at a receipt or a banking app. Which numbers are masked, and who still needs the full value?"]
],
d2: [
["d2-actors", "Threat actors and motives", "Judge an actor by three things: internal or external, resources, and skill.", [["Nation-state", "High skill and funding; espionage or disruption"], ["Organized crime", "Money, often through ransomware"], ["Hacktivist", "Political or social cause"], ["Insider", "Already has access; may be careless or malicious"], ["Unskilled attacker", "Uses other people's tools"], ["Shadow IT", "Unapproved technology used by staff"]], "Shadow IT normally has no bad intent. If the question mentions revenge or theft, it is an insider threat.", "Read a recent breach report and name the actor, the motive and the way in."],
["d2-social", "Social engineering", "It is often easier to trick a person than to break a system. Look for the channel used and the emotion being pressed.", [["Phishing, smishing, vishing", "Email, text or RCS, voice"], ["Quishing", "A malicious QR code"], ["Spear phishing / whaling", "Targeted / aimed at executives"], ["BEC", "Abuse of a trusted business email identity"], ["Pretexting", "An invented story to gain trust"], ["Watering hole", "Infecting a site the target visits"], ["Typosquatting", "A look-alike domain"]], "Pharming redirects victims without a wrong click, usually through DNS. Typosquatting relies on a typing error.", "Check the full headers of a spam message and find the SPF, DKIM and DMARC results. Do not open its links."],
["d2-malware", "Malware and its symptoms", "Identify malware by behaviour: how it spreads, hides or makes money.", [["Virus / worm", "Needs a host file / spreads alone"], ["Trojan", "Pretends to be useful software"], ["Ransomware", "Encrypts and often steals data"], ["Rootkit", "Hides deep in the system"], ["Logic bomb", "Triggers on a condition"], ["Keylogger / spyware", "Records input / activity"], ["Fileless", "Lives in memory and uses built-in tools"]], "If it spreads without any action by a user, answer worm.", "Look up one ransomware family in MITRE ATT&CK and list three techniques it uses."],
["d2-network", "Network and password attacks", "Learn the pattern in the evidence, because the exam shows you logs.", [["DDoS", "Flood from many sources; may be reflected and amplified"], ["On-path", "Attacker between two parties, often by ARP poisoning"], ["DNS poisoning", "False records send users elsewhere"], ["Evil twin", "Fake access point with a familiar name"], ["Spraying", "Few passwords, many accounts"], ["Brute force", "Many passwords, one account"], ["Credential stuffing", "Leaked pairs from another site"]], "Many accounts with one failure each means spraying. One account with many failures means brute force.", "Complete the log detective lab without looking at the answers."],
["d2-app", "Application vulnerabilities", "Most of these come from trusting input. The named web attacks carry more weight in SY0-701, and you need them for real work either way.", [["SQL injection", "Input becomes part of a query; fix with parameterized queries"], ["XSS", "Script runs in another user's browser; fix with output encoding"], ["CSRF", "Tricks a signed-in browser into sending a request"], ["Buffer overflow", "Writes past the end of memory"], ["Directory traversal", "../ to escape the web folder"], ["Race condition", "Exploits the gap between check and use"], ["Zero-day", "No patch exists yet"]], "XSS attacks the user's browser. SQL injection attacks the database.", "Install OWASP Juice Shop in a local VM and find its score board. It is built to be attacked legally."],
["d2-ai", "AI-related threats", "New and important in SY0-801. AI is a target, a weapon and a source of mistakes.", [["Prompt injection", "Input that overrides the model's instructions"], ["Indirect injection", "The instructions hide in a page or file the AI reads"], ["Data poisoning", "Corrupts training data"], ["Model inversion", "Recovers details of the training data"], ["Model theft", "Copies a model through its interface or files"], ["Deepfakes", "Convincing fake voice, image or video"], ["Data leakage", "Staff paste secrets into an AI tool"], ["Hallucination", "Confident but false output"]], "Poisoning happens before or during training. Prompt injection happens while the model is being used.", "Write three rules for safe AI use at a company: which data, which tools, and who checks the output."],
["d2-vulnmgmt", "CVE, CVSS and priorities", "You cannot patch everything at once, so you rank.", [["CVE", "The unique ID of a known vulnerability"], ["CVSS", "Severity from 0 to 10; 9.0 and above is critical"], ["Exploited in the wild", "Known attacks raise priority sharply"], ["Exposure", "Internet-facing beats isolated"], ["Asset value", "What it would cost to lose"], ["End of life", "No more patches: replace or isolate"]], "The highest CVSS score is not always first. Look for exposure and active exploitation in the question.", "Search the CISA Known Exploited Vulnerabilities catalog for a product you use."],
["d2-ioc", "Indicators of compromise", "Attackers leave traces. Learn what each one suggests, because the exam describes the trace and asks for the cause.", [["Account lockouts", "Someone is guessing passwords"], ["Impossible travel", "Stolen credentials or session"], ["Concurrent sessions", "One account in use in two places"], ["Beaconing", "Regular traffic to a control server"], ["Resource consumption", "Cryptomining, encryption or denial of service"], ["Out-of-cycle logging", "Activity at unusual hours"], ["Missing logs", "Someone is covering their tracks"], ["Published data", "Stolen files found online"]], "One indicator is a reason to investigate, not proof. A user on a VPN can look like impossible travel.", "Try the <a href='#lab-logs'>log detective</a> and <a href='#lab-siem'>SIEM timeline</a> labs, and name the indicator behind each answer."],
["d2-supply", "Supply chain attacks", "You trust your suppliers, so attackers go through them.", [["Software supplier", "A tampered update reaches every customer"], ["Open-source package", "Malicious code in a dependency"], ["Dependency confusion", "A public package takes the name of an internal one"], ["Managed service provider", "One break-in opens many customers"], ["Hardware", "Counterfeit or modified devices"], ["SBOM", "Lists the components in your software"], ["Code signing", "Shows who released it and that it is unchanged"]], "A valid signature does not help if the supplier was breached before signing. Monitoring behaviour is still needed.", "Pick an app you use and find its list of third-party components, often under About or Licences."],
["d2-mobile", "Mobile, wireless and hardware attacks", "Phones and small devices carry company data outside every firewall.", [["Sideloading", "Installing apps from outside the store"], ["Jailbreak / root", "Removes built-in protection"], ["Bluejacking / bluesnarfing", "Unwanted messages / stealing data by Bluetooth"], ["Evil twin / jamming", "Fake access point / blocking the signal"], ["RFID cloning", "Copying a badge"], ["Skimming", "Reading a card through a hidden reader"], ["Malicious USB", "A cable or drive that acts as a keyboard"]], "Bluejacking sends and bluesnarfing steals. The word 'snarf' means to take.", "Check your phone: review app permissions, remove apps you do not use and turn off Bluetooth sharing with everyone."]
],
d3: [
["d3-cloud", "Cloud and architecture models", "The central question is always who is responsible for what.", [["IaaS", "You manage OS, apps, data"], ["PaaS", "You manage apps and data"], ["SaaS", "You manage data, users and settings"], ["Hybrid / multicloud", "Mix of private and public / several providers"], ["Infrastructure as code", "Repeatable, reviewed templates"], ["Serverless", "You supply code; the provider runs everything else"], ["OT / ICS / IoT", "Long-lived, hard-to-patch devices: segment them"]], "In every cloud model, the customer remains responsible for their data and who can access it.", "Take an app you use and draw its shared responsibility split."],
["d3-infra", "Secure network infrastructure", "Good placement limits how far an attacker can go.", [["Screened subnet", "Public servers, separated from internal ones"], ["IDS / IPS", "Alerts on a copy / blocks inline"], ["WAF", "Filters HTTP attacks"], ["NGFW", "Aware of applications and users"], ["Jump server", "One controlled path for admins"], ["Proxy", "Forward protects clients; reverse protects servers"], ["Fail-open / closed", "Keep traffic flowing / block when broken"]], "IDS detects and IPS prevents. If the question says 'block', IDS is wrong.", "Complete the firewall lab, then sketch a network with internet, screened subnet and internal zones."],
["d3-access", "VPN, 802.1X and secure edge", "Remote users and offices need safe paths in.", [["Site-to-site VPN", "Joins two networks permanently"], ["Remote access VPN", "Joins one user's device"], ["Split tunnel", "Only company traffic uses the VPN"], ["IPsec ESP / AH", "Encrypts / only authenticates"], ["802.1X", "Authenticate before the port opens, with RADIUS"], ["ZTNA", "Access to one application, not the whole network"], ["SSE / SASE", "Cloud-delivered security / the same plus SD-WAN"]], "AH does not encrypt. When confidentiality is needed, choose ESP.", "Check whether your VPN is full or split tunnel: compare <code>tracert 8.8.8.8</code> with it on and off."],
["d3-data", "Protecting data", "Classify data first. The classification decides the protection.", [["States", "At rest, in transit, in use"], ["Classification", "Public, internal, confidential, restricted"], ["Owner / custodian", "Decides / maintains"], ["Controller / processor", "Sets the purpose / acts on instructions"], ["Masking", "Hides part of the value"], ["Tokenization", "Swaps in a random stand-in"], ["Sovereignty", "Laws of the country where it is stored"]], "Tokenized values cannot be reversed mathematically. Encrypted values can, with the key.", "Classify ten files on your computer and decide which should be encrypted."],
["d3-resilience", "Resilience, backups and recovery", "Assume something will fail and decide in advance how much loss is acceptable.", [["RPO", "Maximum data loss, measured backwards in time"], ["RTO", "Maximum time to restore service"], ["MTTR / MTBF", "Average repair time / time between failures"], ["Hot, warm, cold site", "Ready now, partly ready, empty"], ["Full, differential, incremental", "All; since last full; since last backup"], ["3-2-1", "Three copies, two media, one off-site"], ["Immutable backup", "Cannot be altered, even by ransomware"]], "Incremental is quickest to make and slowest to restore. Differential is the opposite.", "Apply 3-2-1 to your own files this week, and test restoring one."],
["d3-segment", "Segmentation and microsegmentation", "A flat network lets one infected PC reach everything. Dividing it turns a disaster into an incident.", [["VLAN and ACL", "Separate groups, with rules between them"], ["Security zones", "Trusted, screened, guest, management"], ["Microsegmentation", "Rules around each workload or application"], ["Air gap", "No connection at all"], ["East-west traffic", "Between internal systems; often unmonitored"], ["North-south traffic", "In and out of the network"], ["Management network", "Admin access kept apart from users"]], "A firewall at the edge sees north-south traffic only. To stop lateral movement you need controls on east-west traffic.", "Put your smart home devices on your router's guest network, then complete the <a href='#lab-fw2'>infected PC firewall lab</a>."],
["d3-ot", "OT, IoT and embedded systems", "These devices control physical things, so safety and uptime often matter more than secrecy.", [["ICS / SCADA", "Controls and supervises industrial processes"], ["PLC", "Small controller that runs a machine"], ["RTOS", "Operating system with guaranteed timing"], ["Embedded system", "A computer inside another product"], ["IoT", "Cameras, sensors and appliances online"], ["Typical weaknesses", "Default passwords, no updates, old protocols"], ["Typical controls", "Segment, monitor, restrict remote access"]], "Do not choose an answer that scans or reboots a live control system. It can stop production or hurt someone.", "List each connected device at home that is not a computer or phone. Has its default password been changed?"],
["d3-ha", "High availability, power and capacity", "Backups bring you back after a failure. High availability aims for nobody to notice it.", [["Load balancing", "Shares work between servers and skips failed ones"], ["Clustering", "Active/active or active/passive"], ["RAID", "Survives a disk failure"], ["UPS / generator", "Minutes of battery / hours of fuel"], ["Capacity planning", "Enough people, technology and infrastructure"], ["Geographic dispersion", "Sites that cannot fail together"], ["Tests", "Tabletop, simulation, parallel processing, failover"]], "RAID is not a backup. A deleted or encrypted file is deleted or encrypted on every disk at once.", "Pick one online service you depend on. Write what would happen if its power, its internet or its main database failed."]
],
d4: [
["d4-harden", "Hardening and mitigation", "Reduce what an attacker can reach, then limit what they can do.", [["Secure baseline", "A tested standard configuration, such as a CIS Benchmark"], ["Patching", "The most effective routine control"], ["Allow list", "Only approved software runs"], ["Segmentation", "Stops lateral movement"], ["Disable the unused", "Services, ports and accounts"], ["Deception", "Honeypots, honeyfiles, honeytokens"], ["Wireless", "WPA3; Enterprise uses 802.1X"]], "If a system cannot be patched, look for segmentation or isolation among the answers.", "Compare your PC with the first section of its CIS Benchmark, and fix one item."],
["d4-assets", "Asset and vulnerability management", "You cannot protect something you do not know you have.", [["Inventory", "Hardware, software, data and owners"], ["Sanitization", "Wipe, degauss or destroy, then certify"], ["Scan types", "Credentialed sees more than non-credentialed"], ["False positive / negative", "Reported but not real / real but missed"], ["Remediation", "Patch, segment, compensate or accept by exception"], ["Validation", "Rescan to prove the fix"], ["CSPM", "Finds cloud misconfigurations"]], "Degaussing works on magnetic disks only. It does nothing to an SSD.", "Make an inventory of your home devices: owner, OS version and last update."],
["d4-monitor", "Monitoring and security tools", "This is the heart of an analyst's job.", [["SIEM", "Collects and correlates logs"], ["SOAR", "Automates the response with playbooks"], ["EDR / XDR", "Endpoint behaviour / across several layers"], ["DLP", "Stops sensitive data leaving"], ["NetFlow", "Traffic metadata, not contents"], ["FIM", "Detects changed files"], ["SPF, DKIM, DMARC", "Who may send, signature, and policy on failure"]], "DMARC depends on SPF and DKIM. Alone it authenticates nothing.", "Look up the DMARC record of a domain: <code>nslookup -type=txt _dmarc.google.com</code>."],
["d4-iam", "Identity and access management", "Identity is the new perimeter, and stolen credentials are among the most common ways in.", [["Factors", "Know, have, are, somewhere you are"], ["Passkeys (FIDO2)", "Bound to the real site, so resistant to phishing"], ["SSO / federation", "One login / trust between organizations"], ["SAML, OAuth, OIDC", "XML assertions, delegated authorization, sign-in"], ["RBAC, MAC, DAC", "By role, by label, by owner"], ["Privileged access", "Just-in-time rights and vaulted passwords"], ["Lifecycle", "Provision, review, disable"]], "OAuth authorizes and OpenID Connect authenticates. Two passwords are still a single factor.", "Turn on a passkey or an authenticator app for your email account today."],
["d4-auto", "Automation, scripting and AI in operations", "Automation gives a small team scale, and it scales mistakes too.", [["Good uses", "Provisioning, ticket creation, isolation, baselines"], ["CI/CD", "Tests on every code change"], ["SAST / DAST", "Reads the code / tests the running app"], ["Guardrails", "Limits that stop unsafe actions"], ["Risks", "Complexity, cost, single point of failure, technical debt"], ["AI assistance", "Summarize and triage, with human review"]], "When asked for a drawback of automation, look for single point of failure or technical debt.", "Write a PowerShell line that lists stopped automatic services: <code>Get-Service | Where-Object {$_.StartType -eq 'Automatic' -and $_.Status -eq 'Stopped'}</code>"],
["d4-ir", "Incident response", "Under pressure people follow what they practised. Know the order.", [["Preparation", "Plans, tools, training"], ["Detection", "Something is noticed"], ["Analysis", "Is it real, and how far has it spread?"], ["Containment", "Stop the spread"], ["Eradication", "Remove the cause"], ["Recovery", "Return to normal and watch"], ["Lessons learned", "Improve the plan"], ["Notification", "Legal, regulators, customers, insurers"]], "Contain before you eradicate. Wiping a machine too soon destroys evidence.", "Do the incident response ordering lab until you can recite the steps."],
["d4-forensics", "Investigations and evidence", "Evidence is only useful if you can prove it has not changed.", [["Order of volatility", "Registers and cache, RAM, disk, then archives"], ["Bit-level copy", "An exact image made with a write blocker"], ["Hash", "Proves that copy and original match"], ["Chain of custody", "Who held it, when and why"], ["Legal hold", "Stop deleting relevant data"], ["Data sources", "Firewall, endpoint, application and OS logs, packet captures"]], "Do not switch off a suspect machine if memory matters. RAM is lost with the power.", "Hash a file, copy it, and hash the copy. That is integrity verification."],
["d4-email", "Email security", "Most attacks still begin in the inbox. Three DNS records decide whether anyone can send mail in your name.", [["SPF", "Lists servers allowed to send for the domain"], ["DKIM", "Signs each message with a private key"], ["DMARC", "Requires a match with the visible From domain and sets the policy"], ["p=none, quarantine, reject", "Monitor, send to spam, refuse"], ["Email gateway", "Filters spam, links and attachments"], ["Sandbox", "Opens attachments safely to observe them"], ["S/MIME", "Encrypts and signs mail between people"]], "SPF and DKIM do not check the From address the user sees. DMARC adds that check, called alignment.", "Complete the <a href='#lab-phish'>phishing email lab</a>, then look up <code>nslookup -type=txt _dmarc.microsoft.com</code>."],
["d4-mobile", "Managing mobile devices", "The question is always how to protect company data without owning everything on the phone.", [["MDM", "Central control: PIN, encryption, remote wipe"], ["BYOD", "Employee owns it; privacy limits what you control"], ["COPE", "Company owns it; personal use allowed"], ["CYOD", "Employee chooses from an approved list"], ["Containerization", "Separate, wipeable work area"], ["Geofencing", "Rules that depend on location"], ["Full / selective wipe", "Everything / only company data"]], "For a BYOD phone when someone leaves, choose selective wipe. A full wipe deletes their personal photos.", "Turn on Find My Device for your own phone and find out how you would lock or erase it."],
["d4-appsec", "Building secure software", "Fixing a flaw in design costs far less than fixing it after release.", [["Input validation", "Accept only what is expected, checked on the server"], ["Parameterized queries", "Keep data separate from SQL commands"], ["Output encoding", "Shows user text without running it"], ["Secure cookies", "Secure, HttpOnly and SameSite flags"], ["SAST / DAST", "Test the code / test the running app"], ["Dependency scanning", "Finds known flaws in libraries"], ["Secrets management", "Keep keys in a vault, never in code"], ["Fuzzing", "Sends random input to find crashes"]], "Validation in the browser helps the user but gives no security, because an attacker can skip the browser.", "Look up the OWASP Top 10 and match three entries to the vulnerabilities you have learned here."],
["d4-intel", "Threat intelligence and hunting", "Good defenders learn from other people's incidents before they have their own.", [["OSINT", "Public sources: reports, news, social media"], ["Commercial feed", "Paid, curated data"], ["ISAC", "Sharing group for one industry"], ["Dark web monitoring", "Looks for your stolen data"], ["IoC", "Evidence of an attack: hash, IP address, domain"], ["TTPs", "How attackers work; harder for them to change"], ["Threat hunting", "Searching with a theory, before any alert"]], "Blocking an IP address stops an attacker for minutes. Detecting their technique can stop them for much longer.", "Read one advisory on cisa.gov and list two indicators and two techniques from it."]
],
d5: [
["d5-gov", "Policies, standards and procedures", "Governance documents go from broad to detailed.", [["Policy", "What and why, approved by leadership"], ["Standard", "Mandatory, measurable requirement"], ["Procedure", "Step-by-step instructions"], ["Guideline", "Recommended, optional"], ["AUP", "What users may do"], ["Playbook", "Steps for a particular incident"]], "The word 'should' suggests a guideline. 'Must' with a number suggests a standard.", "Write one policy sentence about passwords, then the matching standard and procedure."],
["d5-risk", "Risk management and its maths", "Risk is likelihood combined with impact. These formulas are easy points.", [["SLE", "Asset value × exposure factor"], ["ARO", "Expected times per year; once in 10 years = 0.1"], ["ALE", "SLE × ARO"], ["Responses", "Mitigate, transfer, avoid, accept"], ["Inherent / residual", "Before / after controls"], ["Risk register", "Risks, owners, status"], ["BIA", "Which functions matter most"]], "Exposure factor is a percentage of the asset lost, and ARO is a frequency. Do not swap them.", "Do the risk maths drill in Labs until you get five right."],
["d5-vendor", "Third-party risk", "Your supplier's weakness becomes yours.", [["Due diligence", "Questionnaires, audit reports, references"], ["SLA", "Measurable service levels"], ["NDA", "Secrecy"], ["MOU / MOA", "Statement of intent / more formal agreement"], ["MSA / SOW", "Overall terms / specific work"], ["Right to audit", "Lets you check their controls"], ["Monitoring", "Keep checking after signing"]], "An MOU is usually not binding. If numbers and penalties appear, it is an SLA.", "Pick a service you rely on and find its published security or audit report page."],
["d5-comply", "Compliance and privacy", "Laws set a minimum. Meeting them does not make you secure.", [["GDPR", "Personal data of people in the EU"], ["HIPAA", "US health information"], ["PCI DSS", "Payment cards; an industry standard, not a law"], ["Right to be forgotten", "Request to erase personal data"], ["Consequences", "Fines, sanctions, lost contracts, reputation"], ["Attestation", "Formal statement that controls are in place"]], "PCI DSS is contractual. If the question asks for a law, it is not the answer.", "Read the privacy notice of an app and identify the controller and your rights."],
["d5-audit", "Audits, penetration tests and frameworks", "Tests show whether controls work or merely exist.", [["Internal / external", "Own staff / independent party"], ["Vulnerability scan / pentest", "Finds weaknesses / exploits them"], ["Known, partial, unknown", "How much the tester is told"], ["Passive / active recon", "Public sources / touching the target"], ["Rules of engagement", "Scope, timing, contacts, limits"], ["ATT&CK, Kill Chain, Diamond", "Techniques, stages, relationships"]], "Never test without written permission. On the exam and in life, authorization comes first.", "Practise legally on TryHackMe, Hack The Box or your own VMs."],
["d5-aware", "Security awareness", "People are a detection system when they feel safe reporting.", [["Phishing simulations", "Measure click and report rates"], ["Anomalous behaviour", "Risky, unexpected or unintentional"], ["Training topics", "Passwords, removable media, social engineering, AI, remote work"], ["Role-based training", "Extra content for admins, finance, developers"], ["Insider signs", "Unusual hours, large downloads, resentment"]], "Training is an operational control. It supports technical controls and does not replace them.", "Teach a friend to spot three signs of phishing. Teaching is the best test of understanding."],
["d5-bcp", "Continuity, disaster recovery and response plans", "These plans overlap, and questions test whether you know which one applies.", [["Business continuity plan", "Keeps essential work going during a disruption"], ["Disaster recovery plan", "Restores IT systems afterwards"], ["Incident response plan", "Handles a security event"], ["BIA", "Decides what is essential and how soon it must return"], ["Communication plan", "Who tells whom, including when email is down"], ["Succession", "Who takes over if a key person is unavailable"], ["Exercise", "Proves that the plan works"]], "If the question is about the business continuing by hand or from another site, it is continuity. If it is about bringing servers back, it is disaster recovery.", "Write a one-page plan for losing your laptop tomorrow: what you need first, where the copy is, and who you would tell."],
["d5-measure", "Risk appetite, tolerance and measurement", "Leaders need to know how much risk is too much. These terms let you say it precisely.", [["Risk appetite", "The amount of risk the organization is willing to take"], ["Risk tolerance", "Acceptable variation around that level"], ["Risk threshold", "The point where action is required"], ["Key risk indicator", "A measurement that warns early"], ["Risk owner", "The person accountable for a risk"], ["Qualitative / quantitative", "Low, medium, high / money and probability"], ["Exemption / exception", "Rule does not apply / temporary permission to deviate"]], "Quantitative analysis has numbers you can calculate with. A 1 to 5 score is still qualitative, although it uses digits.", "Do the <a href='#lab-risk'>risk maths drill</a>, then rate the same risks as low, medium or high and compare the two views."]
]
};

// Flashcards: [deck, front, back]. Progress is keyed by deck and front.
window.CARDS = `
a|AAA|Authentication, authorization, accounting
a|ACL|Access control list: ordered permit and deny rules
a|AES|Advanced Encryption Standard: the main symmetric cipher
a|ALE|Annualized loss expectancy = SLE × ARO
a|APT|Advanced persistent threat: stealthy, long-term, well funded
a|ARO|Annualized rate of occurrence: expected times per year
a|AUP|Acceptable use policy
a|BEC|Business email compromise
a|BIA|Business impact analysis
a|BYOD|Bring your own device
a|CA|Certificate authority: issues and signs certificates
a|CASB|Cloud access security broker: enforces policy between users and cloud apps
a|CRL|Certificate revocation list
a|CSPM|Cloud security posture management: finds cloud misconfigurations
a|CSR|Certificate signing request
a|CVE|Common Vulnerabilities and Exposures: the ID of a known flaw
a|CVSS|Common Vulnerability Scoring System: severity 0 to 10
a|DAC|Discretionary access control: the owner decides
a|DKIM|DomainKeys Identified Mail: signs outgoing mail
a|DLP|Data loss prevention
a|DMARC|Policy for mail that fails SPF and DKIM
a|EDR|Endpoint detection and response
a|FDE|Full-disk encryption
a|FIM|File integrity monitoring
a|HSM|Hardware security module: manages keys for many systems
a|IAM|Identity and access management
a|IDS / IPS|Intrusion detection (alerts) / prevention (blocks)
a|IOC|Indicator of compromise
a|MAC (access)|Mandatory access control: labels and clearances
a|MDM|Mobile device management
a|MFA|Multifactor authentication: different factor types
a|MOU|Memorandum of understanding: intent, usually not binding
a|MTBF|Mean time between failures
a|MTTR|Mean time to repair
a|NAC|Network access control: checks devices before admitting them
a|NGFW|Next-generation firewall: aware of applications
a|OCSP|Online Certificate Status Protocol: live revocation check
a|OSINT|Open-source intelligence: public information
a|PAM|Privileged access management
a|PKI|Public key infrastructure
a|RBAC|Role-based access control
a|RPO|Recovery point objective: maximum data loss
a|RTO|Recovery time objective: maximum downtime
a|SAML|Security Assertion Markup Language: XML-based SSO
a|SASE|Secure access service edge: cloud security plus SD-WAN
a|SBOM|Software bill of materials: the components in a program
a|SED|Self-encrypting drive
a|SIEM|Security information and event management
a|SLA|Service level agreement
a|SLE|Single loss expectancy = asset value × exposure factor
a|SOAR|Security orchestration, automation and response
a|SPF|Sender Policy Framework: who may send for a domain
a|SSE|Security service edge: the security part of SASE
a|TOTP|Time-based one-time password
a|TPM|Trusted Platform Module: a key-storing chip in one device
a|WAF|Web application firewall
a|ZTNA|Zero Trust network access
p|FTP|TCP 20 and 21, unencrypted
p|SSH, SFTP, SCP|TCP 22
p|Telnet|TCP 23, unencrypted
p|SMTP|TCP 25; secure submission on 587 or 465
p|DNS|UDP and TCP 53
p|DHCP|UDP 67 (server) and 68 (client)
p|TFTP|UDP 69
p|HTTP|TCP 80
p|Kerberos|TCP and UDP 88
p|POP3 / POP3S|TCP 110 / 995
p|NTP|UDP 123
p|IMAP / IMAPS|TCP 143 / 993
p|SNMP|UDP 161, traps on 162
p|LDAP / LDAPS|TCP 389 / 636
p|HTTPS|TCP 443
p|SMB|TCP 445
p|Syslog|UDP 514; over TLS, TCP 6514
p|RADIUS|UDP 1812 and 1813
p|TACACS+|TCP 49
p|RDP|TCP 3389
c|ipconfig /all|Windows: full IP configuration
c|ip addr|Linux: interfaces and addresses
c|nslookup / dig|Query DNS records
c|tracert / traceroute|Show the path to a host
c|netstat -ano|Windows: connections with process IDs
c|ss -tulpn|Linux: listening ports with processes
c|nmap -sV host|Identify services and versions (with permission only)
c|tcpdump -i eth0|Capture packets in a terminal
c|grep|Filter lines that match a pattern
c|chmod 600 file|Owner can read and write, nobody else has access
c|tail -f file|Follow a log as it grows
c|Get-FileHash|PowerShell: hash a file
c|arp -a|Show the IP-to-MAC cache
a|ATT&CK|MITRE's catalogue of attacker tactics and techniques
a|BCP / DRP|Business continuity plan / disaster recovery plan
a|C2|Command and control: how attackers direct infected machines
a|CIA|Confidentiality, integrity, availability
a|COPE|Corporate-owned, personally enabled device
a|CSRF|Cross-site request forgery
a|DAI|Dynamic ARP inspection
a|DDoS|Distributed denial of service
a|DoH|DNS over HTTPS
a|EAP|Extensible Authentication Protocol, used with 802.1X
a|ECC|Elliptic curve cryptography: strong with small keys
a|EF|Exposure factor: the share of the asset's value that is lost
a|GPO|Group Policy Object
a|HMAC|Hash-based message authentication code: integrity with a shared key
a|IaC|Infrastructure as code
a|ICS|Industrial control system
a|ISAC|Information Sharing and Analysis Center
a|KRI|Key risk indicator
a|LLM|Large language model
a|MSP|Managed service provider
a|NDA|Non-disclosure agreement
a|OIDC|OpenID Connect: sign-in built on OAuth 2.0
a|OWASP|Open community for web application security; publishes the Top 10
a|PEP|Policy enforcement point in Zero Trust
a|PFS|Perfect forward secrecy
a|PII|Personally identifiable information
a|PLC|Programmable logic controller
a|RCE|Remote code execution
a|SAE|Simultaneous Authentication of Equals, used by WPA3-Personal
a|SAN (certificate)|Subject alternative name: extra names on one certificate
a|SAST / DAST|Tests source code / tests the running application
a|SCADA|Supervisory control and data acquisition
a|SOC|Security operations center
a|SOW|Statement of work: tasks, dates and deliverables
a|SSRF|Server-side request forgery
a|TOCTOU|Time of check to time of use: a race condition
a|TTP|Tactics, techniques and procedures
a|UEFI|Unified Extensible Firmware Interface
a|XSS|Cross-site scripting
p|LDAP over TLS|TCP 636
p|DNS over TLS|TCP 853
p|FTPS (implicit)|TCP 990
p|MySQL|TCP 3306
p|Microsoft SQL Server|TCP 1433
p|SIP|5060, or 5061 with TLS
p|IKE for IPsec|UDP 500, and UDP 4500 through NAT
p|NetBIOS|137 to 139
p|WinRM (PowerShell remoting)|TCP 5985, or 5986 with HTTPS
p|VNC|TCP 5900
c|Get-Process|PowerShell: list running processes
c|Get-NetTCPConnection|PowerShell: connections with process IDs
c|Get-WinEvent -LogName Security|PowerShell: read the Security log (as administrator)
c|Get-ScheduledTask|PowerShell: list scheduled tasks, a common persistence place
c|ipconfig /flushdns|Windows: clear the DNS cache
c|sfc /scannow|Windows: check and repair system files
c|gpresult /r|Windows: show which Group Policies apply
c|whoami /priv|Windows: show your privileges
c|ps aux|Linux: list all processes
c|sudo -l|Linux: show what you may run with sudo
c|find / -perm -4000|Linux: find SUID files, a privilege escalation check
c|chown user:group file|Linux: change a file's owner and group
c|systemctl disable name|Linux: stop a service starting at boot
c|journalctl -u ssh|Linux: show the SSH service's log
c|sha256sum file|Linux: hash a file
c|openssl s_client -connect host:443|Show a server's TLS certificate
c|curl -I https://site|Show only a site's HTTP headers
t|Phishing vs spear phishing vs whaling|Anyone / a chosen person / an executive
t|Smishing, vishing, quishing|Text message, voice call, QR code
t|Pretexting|An invented story used to gain trust
t|Watering hole|Infecting a site that the target already visits
t|Typosquatting|Registering a look-alike domain
t|Password spraying|A few passwords tried on many accounts
t|Credential stuffing|Leaked username and password pairs tried elsewhere
t|Pass the hash|Signing in with a stolen hash instead of the password
t|Worm vs virus|Spreads alone / needs a host file to be run
t|Rootkit|Hides malware deep in the system
t|Logic bomb|Runs when a condition or date is met
t|Fileless malware|Runs in memory using built-in tools
t|On-path attack|Attacker sits between two parties
t|ARP poisoning|Forged ARP replies that redirect local traffic
t|DNS poisoning|False DNS answers that send users elsewhere
t|Evil twin|Fake access point with a familiar name
t|Replay attack|Reusing captured valid data, such as a token
t|Downgrade attack|Forcing an older, weaker protocol
t|SQL injection: best fix|Parameterized queries
t|XSS: best fix|Output encoding, plus a content security policy
t|CSRF: best fix|Anti-CSRF tokens and SameSite cookies
t|Buffer overflow|Writing past the end of reserved memory
t|Reflected and amplified DDoS|Forged source address / small request, large reply
t|Prompt injection|Input that overrides an AI model's instructions
t|Data poisoning|Corrupting the data that trains a model
t|Model inversion|Recovering training data from a model's answers
t|Double extortion|Encrypting data and also threatening to publish it
t|Lateral movement|Moving from one internal system to another
t|Privilege escalation: vertical vs horizontal|Higher rights / another user's data at the same level
t|VM escape|Breaking out of a guest into the host
k|Four control categories|Technical, managerial, operational, physical
k|Six control types|Preventive, detective, corrective, deterrent, compensating, directive
k|Four risk responses|Mitigate, transfer, avoid, accept
k|Incident response order|Preparation, detection, analysis, containment, eradication, recovery, lessons learned
k|Order of volatility|Registers and cache, RAM, temporary files, disk, remote logs, archives
k|Cyber Kill Chain|Reconnaissance, weaponization, delivery, exploitation, installation, command and control, actions on objectives
k|Encrypt for Bob with|Bob's public key
k|Sign a message with|Your own private key
k|Policy engine vs enforcement point|Decides / opens or blocks
k|Hot, warm, cold site|Ready now, partly ready, space and power only
k|Differential vs incremental|Since the last full / since the last backup of any type
k|3-2-1 rule|Three copies, two media types, one off-site
k|IDS vs IPS|Alerts from a copy / blocks inline
k|Controller vs processor|Decides why data is used / handles it on instructions
k|Policy, standard, procedure, guideline|Intent, mandatory detail, steps, advice
k|SPF, DKIM, DMARC|Allowed servers, signature, policy on failure
k|Authentication vs authorization|Who you are / what you may do
k|Inherent vs residual risk|Before controls / after controls
k|SaaS: what you still manage|Data, users and settings
k|MFA factor types|Know, have, are, somewhere you are
e|4624|Windows: successful logon
e|4625|Windows: failed logon
e|4634|Windows: logoff
e|4648|Windows: logon with explicit credentials, such as runas
e|4672|Windows: special privileges given to a new logon
e|4688|Windows: a process was created (when auditing is on)
e|4698|Windows: a scheduled task was created
e|4720|Windows: a user account was created
e|4728 and 4732|Windows: member added to a global / local security group
e|4740|Windows: an account was locked out
e|4104|PowerShell: script block logged
e|1102|Windows: the Security log was cleared
e|7045|Windows System log: a service was installed
e|HTTP 200|The request succeeded
e|HTTP 301 and 302|Moved permanently / temporarily
e|HTTP 401 vs 403|Not signed in / signed in but not allowed
e|HTTP 404|Not found; many in a row suggest scanning
e|HTTP 500|Server error; may follow an injection attempt
e|CVSS 9.0 to 10.0|Critical
e|CVSS 7.0 to 8.9|High
e|CVSS 4.0 to 6.9|Medium
e|chmod 755|Owner everything; others read and execute
e|/24, /25, /26, /27 usable hosts|254, 126, 62, 30
`.trim().split("\n").map(l => l.split("|"));

// Labs. type: match (choose for each item), order (put in sequence), or a custom type drawn by app.js
window.LABS = [
{ id: "fw", type: "fw", name: "Write a firewall ruleset", tag: "Network", blurb: "Set the rules, then send test packets through them.",
  fw: { S: ["Any", "Admin 10.0.5.20", "Internet"], D: ["Any", "Web 203.0.113.10", "Database 10.0.9.5"], P: ["Any", "443 HTTPS", "22 SSH", "3306 MySQL"], n: 3,
    req: "Anyone on the internet may reach the web server by HTTPS. Only the admin PC may use SSH, and only to the web server. Everything else must be blocked.",
    end: "Two narrow allows followed by deny any any is the pattern behind most good rulesets.",
    tests: [["Internet", "Web 203.0.113.10", "443 HTTPS", "Allow", "Customer opens the website"], ["Admin 10.0.5.20", "Web 203.0.113.10", "22 SSH", "Allow", "Admin manages the web server"], ["Internet", "Web 203.0.113.10", "22 SSH", "Deny", "Stranger tries SSH on the web server"], ["Internet", "Database 10.0.9.5", "3306 MySQL", "Deny", "Stranger tries the database"], ["Admin 10.0.5.20", "Database 10.0.9.5", "3306 MySQL", "Deny", "Admin PC connects to the database directly"], ["Internet", "Database 10.0.9.5", "443 HTTPS", "Deny", "Stranger scans the database server"]] } },
{ id: "term", type: "term", name: "Investigate a hacked Linux server", tag: "Systems", blurb: "Use a simulated terminal to find the intruder and shut them out." },
{ id: "logs", type: "match", name: "Log detective", tag: "Threats", blurb: "Read real-looking log lines and name the attack.",
  opts: ["Password spraying", "Brute force", "SQL injection", "Directory traversal", "DNS tunneling", "ARP poisoning", "Impossible travel"],
  items: [
  ["09:14:01 FAILED user=adams  src=198.51.100.7\n09:14:03 FAILED user=baker  src=198.51.100.7\n09:14:05 FAILED user=chen   src=198.51.100.7\n09:14:07 FAILED user=diaz   src=198.51.100.7", "Password spraying", "One source, many accounts, one attempt each."],
  ["02:31:10 FAILED user=root src=203.0.113.44\n02:31:10 FAILED user=root src=203.0.113.44\n02:31:11 FAILED user=root src=203.0.113.44\n(4,812 more)", "Brute force", "One account hit thousands of times."],
  ["GET /products?id=5%20UNION%20SELECT%20user,pass%20FROM%20users-- 200", "SQL injection", "UNION SELECT in a parameter tries to add another query. The 200 status means you should check what was returned."],
  ["GET /download?file=..%2F..%2F..%2Fetc%2Fshadow 403", "Directory traversal", "%2F is an encoded slash, so this is ../../../etc/shadow. The 403 shows it was refused."],
  ["query TXT  a9f3e1c07bd2.x.evil-example.net\nquery TXT  77c0ffee19ab.x.evil-example.net\nquery TXT  0b4d5e6f7a88.x.evil-example.net", "DNS tunneling", "Long random subdomains with TXT queries can carry stolen data out through DNS."],
  ["10.0.0.1  is-at 00:1a:2b:3c:4d:5e\n10.0.0.1  is-at 66:77:88:99:aa:bb  (duplicate IP)", "ARP poisoning", "The gateway's IP suddenly claims a new MAC address."],
  ["11:02 login OK user=mora  Madrid, ES\n11:15 login OK user=mora  Sydney, AU", "Impossible travel", "Thirteen minutes between Madrid and Sydney."]] },
{ id: "subnet", type: "subnet", name: "Subnetting drill", tag: "Network", blurb: "Unlimited random problems with worked answers." },
{ id: "ir", type: "order", name: "Run an incident in order", tag: "Operations", blurb: "Put the seven response steps in sequence.",
  steps: ["Preparation: write playbooks and train the team", "Detection: EDR alerts on a finance laptop", "Analysis: confirm ransomware and check its spread", "Containment: isolate the laptop from the network", "Eradication: remove the malware and close the entry point", "Recovery: restore files and monitor closely", "Lessons learned: hold a review and update the playbook"],
  why: "Contain before eradicating so the problem stops growing. Recover only when the cause has been removed." },
{ id: "vol", type: "order", name: "Collect evidence by volatility", tag: "Operations", blurb: "Gather what disappears fastest first.",
  steps: ["CPU registers and cache", "RAM and running processes", "Temporary files and swap", "Hard disk or SSD", "Remote logs", "Archived backups"],
  why: "Memory contents vanish at power-off, while archived backups may last for years." },
{ id: "tls", type: "order", name: "Follow a secure web request", tag: "Network", blurb: "What happens after you type an https address?",
  steps: ["DNS lookup turns the name into an IP address", "Client sends TCP SYN", "Server replies SYN-ACK", "Client sends ACK", "Client sends TLS ClientHello", "Server responds with its certificate", "Client checks the certificate and keys are agreed", "Encrypted HTTP request is sent"],
  why: "Name first, then connection, then encryption, then data. A failure at each stage looks different in Wireshark." },
{ id: "ctrl", type: "match", name: "Match controls to types", tag: "Concepts", blurb: "Decide what each control mainly does.",
  opts: ["Preventive", "Detective", "Corrective", "Deterrent", "Compensating", "Directive"],
  items: [["Door lock on the server room", "Preventive", "It physically stops entry."], ["Reviewing logs for unusual sign-ins", "Detective", "It finds events that have happened."], ["Restoring a server from backup", "Corrective", "It repairs the damage."], ["'Trespassers will be prosecuted' sign", "Deterrent", "It influences the decision without stopping anyone."], ["Isolating a machine that cannot be patched", "Compensating", "It stands in for the missing patch."], ["Policy requiring staff to lock their screens", "Directive", "It instructs people how to behave."]] },
{ id: "place", type: "match", name: "Choose the right tool", tag: "Architecture", blurb: "Pick the technology that solves each problem.",
  opts: ["WAF", "DLP", "NAC / 802.1X", "SIEM", "EDR", "Jump server", "CASB"],
  items: [["Block SQL injection against the online shop", "WAF", "It inspects HTTP content."], ["Stop customer lists leaving by email", "DLP", "It recognizes sensitive content."], ["Prevent unknown laptops joining the office network", "NAC / 802.1X", "The device must authenticate first."], ["Correlate logs from 300 systems", "SIEM", "It collects and correlates centrally."], ["Isolate an infected laptop remotely", "EDR", "Its agent can cut the device off."], ["Give admins one monitored route to servers", "Jump server", "Admin access is concentrated and recorded."], ["Apply policy to staff use of cloud apps", "CASB", "It sits between users and cloud services."]] },
{ id: "risk", type: "risk", name: "Risk maths drill", tag: "Governance", blurb: "Calculate SLE and ALE from random scenarios." },
{ id: "win", type: "win", name: "Clean up an infected Windows PC", tag: "Systems", blurb: "Use PowerShell to find malware that keeps coming back." },
{ id: "netfix", type: "net", name: "Fix a broken connection", tag: "Network", blurb: "Diagnose and repair a PC with ipconfig, ping, nslookup and netsh." },
{ id: "fw2", type: "fw", name: "Contain an infected PC with firewall rules", tag: "Network", blurb: "Rule order matters: block one machine without stopping the office.",
  fw: { S: ["Any", "Staff PCs", "Infected PC", "Guest Wi-Fi"], D: ["Any", "Internet", "File server"], P: ["Any", "443 HTTPS", "445 SMB", "3389 RDP"], n: 4, group: { "Infected PC": "Staff PCs" },
    req: "The infected PC belongs to the Staff PCs group and must reach nothing. Everyone else may use HTTPS to the internet. Staff PCs may use SMB to the file server. Everything else must be blocked.",
    end: "The specific deny has to come before the wider allows, because the first match decides.",
    tests: [["Staff PCs", "File server", "445 SMB", "Allow", "Staff member opens a shared file"], ["Staff PCs", "Internet", "443 HTTPS", "Allow", "Staff member opens a website"], ["Guest Wi-Fi", "Internet", "443 HTTPS", "Allow", "Guest opens a website"], ["Infected PC", "File server", "445 SMB", "Deny", "Infected PC tries to encrypt shared files"], ["Infected PC", "Internet", "443 HTTPS", "Deny", "Infected PC contacts its controller"], ["Guest Wi-Fi", "File server", "445 SMB", "Deny", "Guest tries the file server"], ["Staff PCs", "File server", "3389 RDP", "Deny", "Staff PC tries remote desktop on the server"], ["Guest Wi-Fi", "Internet", "445 SMB", "Deny", "Guest device sends SMB to the internet"]] } },
{ id: "hash", type: "hash", name: "Work with real hashes", tag: "Concepts", blurb: "Catch a tampered download, test a weak password and see what a salt does." },
{ id: "perm", type: "perm", name: "Linux permissions drill", tag: "Systems", blurb: "Unlimited random chmod problems with worked answers." },
{ id: "phish", type: "match", keep: 1, name: "Dissect a phishing email", tag: "Threats", blurb: "Read the headers, the link and the attachment.",
  evidence: `Your company's domain: northwind.example   (its DMARC record: v=DMARC1; p=none)

From:         "Payroll Team" <payroll@northwind.example>
Reply-To:     payroll.update@freemail.test
Received:     from unknown (HELO mail) [203.0.113.200]
Authentication-Results: spf=fail; dkim=none; dmarc=fail
Subject:      Action required today: confirm your bank details

Text:         Your salary will be delayed unless you confirm by 5 pm.
Link shown:   https://portal.northwind.example
Link target:  http://portal.northwind.example.login-check.test/a
Attachment:   Payslip_May.pdf.exe`,
  items: [
  ["Which domain would the link really open?", "login-check.test", "Read a host name from the right: the registered domain is the part just before the first slash. Everything on its left can be invented.", ["login-check.test", "northwind.example", "portal.northwind.example", "freemail.test"]],
  ["The message failed DMARC. Why was it still delivered?", "The policy p=none only monitors", "With p=none the domain owner asks for reports, not blocking.", ["The policy p=none only monitors", "DKIM passed", "The sender used HTTPS", "DMARC checks only attachments"]],
  ["What is the Reply-To address for?", "Sending answers to the attacker", "The From address is forged, so the attacker needs replies to go somewhere they control.", ["Sending answers to the attacker", "Encrypting the reply", "Proving who sent it", "Unsubscribing"]],
  ["What is suspicious about the attachment?", "It is a program posing as a PDF", "Windows may hide the last extension, so the user sees Payslip_May.pdf.", ["It is a program posing as a PDF", "It is too large", "PDF files are always malicious", "It has no file name"]],
  ["An employee typed their password on the fake page. What comes first?", "Reset the password and end all sessions", "Stolen sessions can survive a password change, so revoke them as well. Then check the sign-in logs.", ["Reset the password and end all sessions", "Delete the email and wait", "Reinstall the mail server", "Reply to the sender"]],
  ["Which change would best stop this kind of spoofing?", "Move DMARC to quarantine, then reject", "First use the reports to confirm that all genuine senders pass SPF or DKIM.", ["Move DMARC to quarantine, then reject", "Remove the SPF record", "Block all external email", "Use a longer subject line"]]] },
{ id: "nmap", type: "match", keep: 1, name: "Read an Nmap scan", tag: "Threats", blurb: "Decide what is exposed on a public web server and what to fix.",
  evidence: `$ nmap -sV 10.0.8.15        (authorized scan of the public web server)

PORT      STATE     SERVICE        VERSION
21/tcp    open      ftp            vsftpd 3.0.5
22/tcp    open      ssh            OpenSSH 9.6
80/tcp    open      http           Apache httpd 2.4.49
443/tcp   open      ssl/http       Apache httpd 2.4.49
445/tcp   open      microsoft-ds   Samba smbd 4
3389/tcp  filtered  ms-wbt-server`,
  items: [
  ["What must exist before you run this scan?", "Written permission from the owner", "Scanning without authorization can be illegal, even with good intentions.", ["Written permission from the owner", "A public IP address", "An administrator password", "A copy of the source code"]],
  ["What does 'filtered' on port 3389 mean?", "A firewall is probably dropping the probes", "Nmap got no clear answer. 'Closed' would mean that the host replied and nothing was listening.", ["A firewall is probably dropping the probes", "Remote Desktop is open", "The service has crashed", "The port is encrypted"]],
  ["Which open service has no place on a public web server?", "445, file sharing", "SMB exposed to the internet has been behind major worm outbreaks. Turn it off or block it.", ["445, file sharing", "443, HTTPS", "80, redirecting to HTTPS", "None of them"]],
  ["What should replace the service on port 21?", "SFTP over port 22", "FTP sends passwords and files in clear text. SSH is already running here.", ["SFTP over port 22", "Telnet over port 23", "TFTP over port 69", "HTTP over port 80"]],
  ["Apache 2.4.49 is reported. What is the best next step?", "Look up its CVEs, then update it", "This version has a well-known path traversal flaw, CVE-2021-41773. Confirm it and patch.", ["Look up its CVEs, then update it", "Hide the version and do nothing else", "Change port 80 to 8080", "Reboot the server"]]] },
{ id: "pcap", type: "match", keep: 1, name: "Read a packet capture", tag: "Network", blurb: "Follow ten packets and spot an infected computer.",
  evidence: `No  Source          Destination     Proto  Info
 1  10.0.3.25       10.0.3.1        DNS    Query A cdn-update.test
 2  10.0.3.1        10.0.3.25       DNS    Answer 198.51.100.90
 3  10.0.3.25       198.51.100.90   TCP    51544 > 80 [SYN]
 4  198.51.100.90   10.0.3.25       TCP    80 > 51544 [SYN, ACK]
 5  10.0.3.25       198.51.100.90   TCP    51544 > 80 [ACK]
 6  10.0.3.25       198.51.100.90   HTTP   POST /in.php  user=jlee&pass=Spring-2026
 7  198.51.100.90   10.0.3.25       HTTP   200 OK
 8  10.0.3.25       10.0.3.26       TCP    51560 > 445 [SYN]
 9  10.0.3.25       10.0.3.27       TCP    51561 > 445 [SYN]
10  10.0.3.25       10.0.3.28       TCP    51562 > 445 [SYN]`,
  items: [
  ["Which packets are the TCP three-way handshake?", "3, 4 and 5", "SYN, SYN-ACK, ACK. Data can flow only after that.", ["3, 4 and 5", "1, 2 and 3", "6 and 7", "8, 9 and 10"]],
  ["What does packet 6 reveal?", "A password sent in clear text", "HTTP on port 80 is not encrypted, so anyone on the path can read it.", ["A password sent in clear text", "A software update", "An encrypted login", "A DNS error"]],
  ["What are packets 8 to 10 most likely doing?", "Looking for other PCs with file sharing", "One host tries port 445 on its neighbours in order. That is typical of worms and lateral movement.", ["Looking for other PCs with file sharing", "Loading a web page", "Renewing an IP address", "Synchronizing the clock"]],
  ["Which address should be isolated first?", "10.0.3.25", "It is the source of both the leak and the internal scan.", ["10.0.3.25", "10.0.3.1", "10.0.3.26", "198.51.100.90"]],
  ["Which Wireshark filter shows only this PC's traffic?", "ip.addr == 10.0.3.25", "ip.addr matches the source or the destination.", ["ip.addr == 10.0.3.25", "port = 10.0.3.25", "show host 10.0.3.25", "dns == 10.0.3.25"]]] },
{ id: "siem", type: "match", keep: 1, name: "Trace a ransomware attack in the SIEM", tag: "Operations", blurb: "Follow a timeline from the first email to locked files.",
  evidence: `08:42  MAIL      jlee received Invoice_8841.docm from an external sender
08:47  EDR       PC-114: WINWORD.EXE started powershell.exe -enc SQBFAFgA...
08:48  FIREWALL  PC-114 > 198.51.100.61:443, repeated every 60 seconds
09:15  DC01      4720 account created: svc_backup2, by jlee-admin
09:16  DC01      4728 svc_backup2 added to Domain Admins, by jlee-admin
10:05  FIREWALL  FS01 > 198.51.100.61:443, 48 GB sent
10:31  FS01      14,210 files renamed to *.locked
10:32  FS01      1102 the audit log was cleared`,
  items: [
  ["How did the attacker get in?", "A document with a malicious macro", "The .docm file opened in Word, and Word then started PowerShell.", ["A document with a malicious macro", "A brute-force attack on DC01", "A stolen laptop", "A flaw in the firewall"]],
  ["Which was the first strong sign of compromise?", "Word starting encoded PowerShell at 08:47", "Office programs rarely have a good reason to do this. An alert here would have saved the files.", ["Word starting encoded PowerShell at 08:47", "The email arriving at 08:42", "The renamed files at 10:31", "The cleared log at 10:32"]],
  ["What was the 08:48 traffic?", "Command-and-control beaconing", "The regular 60-second rhythm is the clue.", ["Command-and-control beaconing", "A video call", "A Windows update", "A denial-of-service attack"]],
  ["Which events show the attacker gaining lasting control?", "09:15 and 09:16", "A new account in Domain Admins gives a way back in. Its name imitates a service account.", ["09:15 and 09:16", "08:42 and 08:47", "10:05 and 10:31", "Only 10:32"]],
  ["Why might restoring from backup not end the incident?", "48 GB was stolen before encryption", "The attackers can threaten to publish it. Legal, privacy and notification steps are needed too.", ["48 GB was stolen before encryption", "Backups cannot be restored after ransomware", "The email was already deleted", "The firewall was switched off"]],
  ["The attacker cleared the log on FS01. Why can you still see its events?", "Logs were forwarded to the SIEM", "Central, separate storage keeps the evidence out of the attacker's reach.", ["Logs were forwarded to the SIEM", "Windows cannot delete logs", "Encryption protected them", "The log was only hidden"]]] },
{ id: "harden", type: "match", keep: 1, name: "Harden a Linux web server", tag: "Systems", blurb: "Choose a safe value for each risky setting.",
  evidence: `# /etc/ssh/sshd_config
PermitRootLogin yes
PasswordAuthentication yes

# /etc/apache2 settings
SSLProtocol all
Options Indexes
ServerTokens Full

# Services listening on all addresses
sshd (22)   apache2 (80, 443)   mysqld (3306)`,
  items: [
  ["PermitRootLogin", "no", "Admins sign in as themselves and use sudo, which leaves a record of who did what.", ["no", "yes", "without a password", "only at night"]],
  ["PasswordAuthentication", "no, after installing SSH keys", "Install and test the keys first, or you will lock yourself out.", ["no, after installing SSH keys", "yes, with a short password", "yes, for root only", "no, before installing SSH keys"]],
  ["SSLProtocol", "TLS 1.2 and 1.3 only", "Older versions of TLS and all versions of SSL have known weaknesses.", ["TLS 1.2 and 1.3 only", "SSL 3.0 and newer", "TLS 1.0 only", "Turn encryption off"]],
  ["Options Indexes", "-Indexes, to stop directory listings", "Otherwise visitors can browse folders and find backups or configuration files.", ["-Indexes, to stop directory listings", "Leave it as it is", "Indexes for every folder", "Indexes only for /backup"]],
  ["ServerTokens", "Prod, to reveal less", "It hides the exact version. This slows attackers a little and does not replace patching.", ["Prod, to reveal less", "Full, for honesty", "OS, to show the system", "Major, to show the version"]],
  ["The database on port 3306, used only by this website", "Listen on 127.0.0.1 only", "The website is on the same machine, so the network never needs to reach the database.", ["Listen on 127.0.0.1 only", "Allow it from the internet", "Move it to port 3307", "Remove its password"]]] },
{ id: "access", type: "match", keep: 1, name: "Carry out an access review", tag: "Governance", blurb: "Decide what to do with six accounts.",
  opts: ["Disable the account", "Remove extra rights", "Require MFA", "Rotate the password and limit rights", "Keep as it is"],
  items: [
  ["r.khan\nLeft the company 12 days ago. Account enabled.", "Disable the account", "Offboarding should disable access on the last day. Keep the data according to policy."],
  ["m.silva\nMoved from Finance to Marketing. Groups: Marketing, Finance-Payments. MFA on.", "Remove extra rights", "This is privilege creep. Remove old access as part of every transfer."],
  ["t.owen\nFinance analyst. Groups: Finance-Read. MFA on. Last sign-in yesterday.", "Keep as it is", "The rights match the job. Record that the review was done."],
  ["a.novak\nIT administrator. Groups: Domain Admins. MFA off. Last sign-in today.", "Require MFA", "The rights fit the role, but one stolen password would hand over the whole network."],
  ["svc_print\nPrint service account. Groups: Domain Admins. Password unchanged for 4 years.", "Rotate the password and limit rights", "A print service never needs Domain Admins. A managed service account can rotate the password automatically."],
  ["j.ruiz\nContractor. Contract ended last month. Last sign-in 3 days ago.", "Disable the account", "A sign-in after the contract ended also needs investigating. Give contractor accounts an expiry date."]] },
{ id: "cloud", type: "match", keep: 1, name: "Fix a leaking cloud bucket", tag: "Architecture", blurb: "Review a storage policy and close the gaps.",
  evidence: `Bucket: acme-customer-exports      Contents: customer names, emails, invoices

{ "Effect": "Allow",
  "Principal": "*",
  "Action": "s3:*",
  "Resource": "arn:aws:s3:::acme-customer-exports/*" }

Encryption at rest: on     Access logging: off     Versioning: off
Used by: one billing application, which only reads files
Access key of the application: found in a public code repository`,
  items: [
  ["What does \"Principal\": \"*\" mean here?", "Anyone on the internet", "Together with Allow, it makes the bucket public.", ["Anyone on the internet", "Only the bucket owner", "All staff of the company", "Nobody"]],
  ["Encryption at rest is on. Does it stop this leak?", "No, the service decrypts for anyone allowed", "Encryption at rest protects against stolen disks. Here the access policy is the problem.", ["No, the service decrypts for anyone allowed", "Yes, the files are unreadable", "Yes, but only at night", "No, because encryption is illegal"]],
  ["Which permission should the billing application have?", "Read objects in this bucket only", "Least privilege: s3:GetObject on this one resource, for the application's own role.", ["Read objects in this bucket only", "s3:* on this bucket", "s3:* on every bucket", "Full administrator"]],
  ["What should happen to the exposed access key?", "Revoke it now and use a temporary role", "Deleting it from the code is not enough. It stays in the repository history, and bots collect keys within minutes.", ["Revoke it now and use a temporary role", "Delete it from the latest version of the code", "Rename the variable", "Make the repository private and keep the key"]],
  ["Which setting would help you learn who downloaded the files next time?", "Access logging", "Without logs you may have to assume that everything was taken.", ["Access logging", "Versioning", "Compression", "A larger bucket"]],
  ["Which tool would have warned you about the public bucket?", "Cloud security posture management", "CSPM continuously compares settings with policy.", ["Cloud security posture management", "Antivirus", "A jump server", "A load balancer"]]] },
{ id: "patch", type: "order", name: "Decide what to patch first", tag: "Operations", blurb: "Rank five vulnerabilities by real risk, highest first.",
  steps: ["VPN gateway: CVSS 9.8, faces the internet, attackers are exploiting it now", "Public web shop: CVSS 8.8, faces the internet, exploit code published", "Payroll database: CVSS 8.1, internal, reachable by all staff, no known exploit", "Office printer: CVSS 7.5, on an isolated print network", "Old test machine: CVSS 9.8, switched off and waiting for disposal"],
  why: "Active exploitation and exposure come first, then the value of the data. The test machine has the joint highest score and the lowest real risk." }
];
