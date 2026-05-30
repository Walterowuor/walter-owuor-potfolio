// --- Global State and Constants ---
let currentMode = null; // 'walter' or 'owuor'
const WALTER_MODE = 'walter'; // CLI Mode (Cyan Theme)
const OWUOR_MODE = 'owuor';   // Python REPL Mode (Fuchsia Theme)
let variableStore = {}; // Simple simulated variable store for Owuor mode
const HISTORY_LIMIT = 50;
let history = [];
let historyIndex = -1;

// --- DOM Elements ---
let floatingWindow, windowHeader, windowTitle, closeBtn, minimizeBtn, 
    minimizedBtnContainer, restoreBtn, terminalOutput, terminalInput, 
    terminalPrompt, terminalContactForm, terminalSendBtn, triggerWalter, 
    triggerOwuor, menuBtn, mobileMenu;

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    floatingWindow = document.getElementById('floating-window');
    windowHeader = document.getElementById('window-header');
    windowTitle = document.getElementById('window-title');
    closeBtn = document.getElementById('close-btn');
    minimizeBtn = document.getElementById('minimize-btn');
    minimizedBtnContainer = document.getElementById('minimized-btn-container');
    restoreBtn = document.getElementById('restore-btn');
    terminalOutput = document.getElementById('terminal-output');
    terminalInput = document.getElementById('terminal-input');
    terminalPrompt = document.getElementById('terminal-prompt');
    terminalContactForm = document.getElementById('terminal-contact-form');
    terminalSendBtn = document.getElementById('terminal-send');
    triggerWalter = document.getElementById('trigger-walter');
    triggerOwuor = document.getElementById('trigger-owuor');
    menuBtn = document.getElementById('menu-btn');
    mobileMenu = document.getElementById('mobile-menu');

    initAppListeners();
    updateTerminalTime();
    setInterval(updateTerminalTime, 1000);
});

function initAppListeners() {
    menuBtn.addEventListener('click', () => {
        mobileMenu.classList.toggle('hidden');
        menuBtn.querySelector('i').classList.toggle('fa-bars');
        menuBtn.querySelector('i').classList.toggle('fa-times');
    });

    document.querySelectorAll('#mobile-menu a').forEach(link => {
        link.addEventListener('click', () => {
            mobileMenu.classList.add('hidden');
            menuBtn.querySelector('i').classList.add('fa-bars');
            menuBtn.querySelector('i').classList.remove('fa-times');
        });
    });

    triggerWalter.addEventListener('click', () => setMode(WALTER_MODE));
    triggerOwuor.addEventListener('click', () => setMode(OWUOR_MODE));
    closeBtn.addEventListener('click', () => floatingWindow.classList.add('hidden'));
    minimizeBtn.addEventListener('click', minimizeWindow);
    restoreBtn.addEventListener('click', restoreWindow);
    terminalInput.addEventListener('keydown', handleTerminalInput);
    terminalSendBtn.addEventListener('click', handleSendContact);

    makeDraggable(floatingWindow, windowHeader);
}

function setMode(mode) {
    if (floatingWindow.classList.contains('hidden')) {
        floatingWindow.classList.remove('hidden');
        if (!minimizedBtnContainer.classList.contains('hidden')) {
            restoreWindow();
        }
    }
    
    currentMode = mode;
    terminalContactForm.classList.add('hidden');
    terminalOutput.innerHTML = ''; 

    const internalTerminal = document.getElementById('internal-terminal');

    // 1. DYNAMIC PROFILE HUD COMPONENT BUILD
    const hudAccentColor = (mode === WALTER_MODE) ? 'text-cyan-400' : 'text-fuchsia-400';
    const hudBorderColor = (mode === WALTER_MODE) ? 'border-cyan-800/60' : 'border-fuchsia-800/60';
    const hudLabelColor = (mode === WALTER_MODE) ? 'text-cyan-500' : 'text-fuchsia-500';
    const hudShadowColor = (mode === WALTER_MODE) ? 'shadow-[0_0_15px_rgba(6,182,212,0.35)]' : 'shadow-[0_0_15px_rgba(217,70,239,0.35)]';

    const profileHudHTML = `
    <div class="profile-hud-block flex flex-col md:flex-row gap-6 p-4 mb-4 border border-dashed ${hudBorderColor} bg-black/40 rounded transition-all duration-300">
        <div class="flex-shrink-0 mx-auto md:mx-0">
            <div class="relative w-28 h-28 border-2 border-current ${hudAccentColor} p-1 bg-black/60 rounded ${hudShadowColor}">
                <div class="absolute inset-0 bg-gradient-to-b from-transparent via-current/5 to-transparent pointer-events-none animate-pulse"></div>
                <img src="profile.jpg" alt="Operator Face Scan" onerror="this.src='https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=60';" class="w-full h-full object-cover filter grayscale contrast-125 brightness-95 rounded-sm">
            </div>
            <div class="text-center text-[9px] tracking-widest ${hudAccentColor} mt-1.5 uppercase font-bold">SCAN: VERIFIED</div>
        </div>
        <div class="flex-grow font-mono space-y-1 text-xs">
            <div class="text-white font-bold border-b border-white/10 pb-1 mb-2 flex justify-between items-center">
                <span>SYSTEM OPERATOR PROFILE</span>
                <span class="text-[9px] bg-white/10 px-1.5 py-0.5 rounded text-white/80">NODE: #254-MBSA</span>
            </div>
            <div class="grid grid-cols-3 gap-2"><span class="${hudLabelColor} font-bold">IDENTITY:</span><span class="col-span-2 text-white font-semibold">Walter O. Owuor</span></div>
            <div class="grid grid-cols-3 gap-2"><span class="${hudLabelColor} font-bold">EXPERTISE:</span><span class="col-span-2 text-white">Ethical Hacking & Penetration Testing</span></div>
            <div class="grid grid-cols-3 gap-2"><span class="${hudLabelColor} font-bold">FOUNDER:</span><span class="col-span-2 text-white">Wlan0tto Cyber Hub (Security for SMEs)</span></div>
            <div class="grid grid-cols-3 gap-2"><span class="${hudLabelColor} font-bold">CLEARANCE:</span><span class="col-span-2 text-yellow-400 font-medium">CCNA Certified // USIU Cybershujaa</span></div>
        </div>
    </div>`;

    if (mode === WALTER_MODE) {
        windowTitle.textContent = 'Walter-CLI v1.2';
        terminalPrompt.textContent = 'wlan0tto@NBO-Core-Node:~$';
        internalTerminal.style.color = '#06b6d4'; 
        floatingWindow.classList.remove('terminal-glow-owuor');
        floatingWindow.classList.add('terminal-glow-walter');
        
        terminalOutput.innerHTML = profileHudHTML;
        printToTerminal(`\nWelcome to Walter-CLI. Infrastructure monitoring nodes active.\nType '<span class="text-yellow-400">help</span>' or '<span class="text-yellow-400">ls</span>' to read secure files.`);
    } else if (mode === OWUOR_MODE) {
        windowTitle.textContent = 'Owuor-REPL Python 3.13.0';
        terminalPrompt.textContent = '>>>';
        internalTerminal.style.color = '#d946ef'; 
        floatingWindow.classList.remove('terminal-glow-walter');
        floatingWindow.classList.add('terminal-glow-owuor');
        
        terminalOutput.innerHTML = profileHudHTML;
        printToTerminal(`\nPython 3.13.0 (Wlan0tto Scripting Sandbox Framework)\nType '<span class="text-yellow-400">help()</span>' or '<span class="text-yellow-400">exit()</span>' to toggle modes.`);
    }
    terminalInput.focus();
}

function updateTerminalTime() {
    const timeElement = document.getElementById('current-time');
    if (timeElement) {
        timeElement.textContent = new Date().toLocaleTimeString('en-US', { hour12: false });
    }
}

function sanitizeInput(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function handleTerminalInput(e) {
    const virtualFiles = ['credentials.json', 'network_map.conf', 'tearantula.py', 'ctf_achievements.md'];

    if (e.key === 'Enter') {
        const input = terminalInput.value.trim();
        terminalInput.value = '';
        
        if (input !== '' && (history.length === 0 || history[0] !== input)) {
            history.unshift(input);
            if (history.length > HISTORY_LIMIT) history.pop();
        }
        historyIndex = -1; 

        printToTerminal(`<span class="text-white/40">${terminalPrompt.textContent}</span> <span class="text-white">${sanitizeInput(input)}</span>`);

        if (input === '') return;

        if (currentMode === WALTER_MODE) {
            processWalterCommand(input);
        } else if (currentMode === OWUOR_MODE) {
            processOwuorCommand(input);
        }
        
    } else if (e.key === 'Tab') {
        e.preventDefault();
        const currentVal = terminalInput.value.trim();
        const parts = currentVal.split(' ');
        
        if (parts[0] === 'cat' && parts.length === 2) {
            const match = virtualFiles.find(f => f.startsWith(parts[1]));
            if (match) terminalInput.value = `cat ${match}`;
        }
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        if (e.key === 'ArrowUp' && historyIndex < history.length - 1) historyIndex++;
        else if (e.key === 'ArrowDown' && historyIndex > -1) historyIndex--;

        if (historyIndex >= 0 && historyIndex < history.length) terminalInput.value = history[historyIndex];
        else if (historyIndex === -1) terminalInput.value = '';
    }
}

function handleSendContact() {
    const name = document.getElementById('terminal-name').value.trim();
    const email = document.getElementById('terminal-email').value.trim();
    const message = document.getElementById('terminal-message').value.trim();

    if (!name || !email || !message) {
        printToTerminal('<span class="text-red-400">ERROR: Secure transmission fields cannot be blank.</span>');
        return;
    }

    terminalSendBtn.disabled = true;
    terminalSendBtn.textContent = 'Encrypting & Piping...';

    setTimeout(() => {
        printToTerminal(`\n<span class="text-green-400">>> SECURE RELAY SUCCESSFUL <<</span>`);
        printToTerminal(`To: ojwallah1@gmail.com | Payload: Encrypted Communication Stream`);
        
        document.getElementById('terminal-name').value = '';
        document.getElementById('terminal-email').value = '';
        document.getElementById('terminal-message').value = '';
        terminalContactForm.classList.add('hidden');
        terminalSendBtn.disabled = false;
        terminalSendBtn.textContent = 'Execute (Send)';
        terminalInput.focus();
    }, 1800);
}

// --- Dynamic Database Mapping Command Processors ---
function processWalterCommand(command) {
    const tokens = command.trim().split(/\s+/);
    const cmd = tokens[0].toLowerCase();
    const arg = tokens[1];
    let response = '';

    if (cmd !== 'contact') terminalContactForm.classList.add('hidden');

    switch (cmd) {
        case 'help':
            response = `Walter-CLI Core Directory Matrix:\n
<span class="text-yellow-400">help</span>                   - Open this systems interaction index.\n
<span class="text-yellow-400">ls</span>                     - List secure system configuration file components.\n
<span class="text-yellow-400">cat [file]</span>             - Print contents of specific credential files.\n
<span class="text-yellow-400">status</span>                 - View current container infrastructure health parameters.\n
<span class="text-yellow-400">./tearantula --status</span>  - Audit custom endpoint integrity enforcement utility.\n
<span class="text-yellow-400">contact</span>                - Instantiate out-of-band communication contact links.\n
<span class="text-yellow-400">clear</span>                  - Flush log listings on terminal window buffer.\n
<span class="text-yellow-400">exit</span>                   - Close floating application environment instance.`;
            break;

        case 'status':
            response = `<span class="text-green-400">[ RUNNING ] Core Node Gateway Online</span>\n
Operator Matrix    : Walter O. Owuor\n
Community Hub      : Wlan0tto Cyber Hub Operations\n
Verified Clearances: Cisco Certified Network Associate (CCNA) // Cybershujaa USIU Framework\n
System Upstream    : Verified Secure Cloudflare Network Layer`;
            break;

        case 'ls':
            response = `Directory assets matching active credentials:\n
-rwxr-xr-x  <span class="text-cyan-400">credentials.json</span>\n
-rwxr-xr-x  <span class="text-cyan-400">network_map.conf</span>\n
-rwxr-xr-x  <span class="text-cyan-400">tearantula.py</span>\n
-rw-r--r--  <span class="text-cyan-400">ctf_achievements.md</span>`;
            break;

        case 'cat':
            if (!arg) {
                response = `<span class="text-red-400">cat: error: missing path argument definition. Syntax: 'cat [file]'</span>`;
            } else if (arg === 'credentials.json') {
                response = `<span class="text-white">{
  "identity_profile": "Walter O. Owuor",
  "academic_matrix": "University of the People // B.Sc. in Computer Science",
  "industry_clearances": {
    "cisco": "CCNA Certified Security & Routing Operator",
    "usiu_africa": "Cybershujaa Network & Track Graduate (Distinction Marks)"
  },
  "core_competencies": [
    "Ethical Hacking & Network Vulnerability Discovery",
    "Active Directory Security Audits",
    "Automation & Tooling Engineering",
    "SME Infrastructure Threat Hardening"
  ]
}</span>`;
            } else if (arg === 'network_map.conf') {
                response = `===========================================================\n
WLAN0TTO CYBER HUB - SME NETWORK FOOTPRINT DESIGN\n
===========================================================\n
Infrastructure Timeline: Jan 2021 - Present\n
System Scope: Managed and hardened security perimeters for 200+ local edge devices.\n
\n
[GATEWAY_NODE INTERFACE]\n
    |\n
    +--> [VLAN_10] Public Kiosks     -> Hardened Multi-Module UI System Shell\n
    +--> [VLAN_20] Admin Print Arrays -> Cryptographically Isolated Spoolers\n
    +--> [VLAN_30] Sandbox Clinic     -> Malware Dissection & Anomaly Analysis`;
            } else if (arg === 'ctf_achievements.md') {
                response = `### CYBERSECURITY CAPTURE THE FLAG (CTF) VULNERABILITY LOGS\n
* <span class="text-white">Challenge Target: "Return of eliptic" [ECC Exploitation]</span>\n
  - Action: Isolated weak parameter parameter orders on asymmetric generation loops to force keys.\n
* <span class="text-white">Challenge Target: "Crypto Sanity Check" & "Miscrypto"</span>\n
  - Action: Implemented custom tracking infrastructure algorithms to dump algorithmic memory parity shifts.`;
            } else if (arg === 'tearantula.py') {
                response = `<span class="text-yellow-400"># Open-Source Custom Defense Tooling Integration Matrix</span>\n
def enforce_password_policy():\n
    print("[*] Validating Active Directory user composition guidelines...")\n
\n
def run_automated_network_scanner():\n
    print("[*] Inspecting topological nodes for unhardened ports...")`;
            } else {
                response = `<span class="text-red-400">cat: ${sanitizeInput(arg)}: File target not located inside system node directory arrays.</span>`;
            }
            break;

        case './tearantula':
            if (arg === '--status') {
                response = `[!] Initiating Python threat containment validation via tearantula.py...\n
[+] Enforcing Network Scan Loop   : <span class="text-green-400">STABLE</span>\n
[+] Enforcing Directory Policies   : <span class="text-green-400">ACTIVE</span>\n
[!] Status: Local environment verified secure. Zero threat footprints flagged.`;
            } else {
                response = `<span class="text-red-400">Syntax error. Use complete verification instruction: './tearantula --status'</span>`;
            }
            break;

        case 'contact':
            response = `Opening encrypted channel form. Complete inputs below to transmit out-of-band message payload directly to the operator.`;
            terminalContactForm.classList.remove('hidden');
            document.getElementById('terminal-name').focus();
            break;

        case 'clear':
            terminalOutput.innerHTML = '';
            return;

        case 'exit':
            response = '<span class="text-yellow-400">Terminating terminal daemon instance...</span>';
            setTimeout(() => floatingWindow.classList.add('hidden'), 400);
            break;

        default:
            response = `<span class="text-red-400">bash: command not found: ${sanitizeInput(command)}. Type 'help' to audit system commands.</span>`;
            break;
    }
    printToTerminal(response);
}

function processOwuorCommand(command) {
    const cmd = command.trim();
    let response = '';
    
    if (cmd === 'exit()' || cmd === 'quit()') {
        response = '<span class="text-yellow-400">Exiting Python runtime environment...</span>';
        setMode(WALTER_MODE);
        printToTerminal(response);
        return;
    } else if (cmd === 'help()') {
        response = `<span class="text-yellow-400">Wlan0tto-REPL Operations Matrix:</span>\n
Type code parameters or macro execution algorithms:\n
<span class="text-fuchsia-400">>></span> print(wlan0tto.clearance)\n
<span class="text-fuchsia-400">>></span> import security_automation_toolkit`;
    } else if (cmd.startsWith('print(')) {
        const content = cmd.match(/print\(['"](.*?)['"]\)/);
        if (content && content[1]) {
            response = sanitizeInput(content[1]);
        } else {
            response = '<span class="text-red-400">SyntaxError: Missing parameter brackets or quotation hooks.</span>';
        }
    } else if (cmd.includes('=') && !cmd.includes('==') && !cmd.includes('!=')) {
        const parts = cmd.split('=').map(p => p.trim());
        if (parts.length === 2) {
            variableStore[parts[0]] = parts[1];
            response = ''; 
        }
    } else if (/^\d+([+\-*/%]\d+)+$/.test(cmd)) {
        try { response = eval(cmd); } catch (e) { response = `<span class="text-red-400">Math Evaluation Error.</span>`; }
    } else if (variableStore[cmd]) {
        response = variableStore[cmd];
    } else if (cmd.startsWith('import ')) {
        response = '<span class="text-yellow-400">Custom core library hooked into application stack successfully.</span>';
    } else {
        response = `<span class="text-red-400">NameError: token attribute '${sanitizeInput(cmd)}' is not defined across active runtime memory.</span>`;
    }

    if (response) printToTerminal(response);
}

function printToTerminal(text) {
    const p = document.createElement('p');
    p.innerHTML = text;
    terminalOutput.appendChild(p);
    terminalOutput.scrollTop = terminalOutput.scrollHeight;
}

function minimizeWindow() {
    floatingWindow.classList.add('hidden');
    minimizedBtnContainer.classList.remove('hidden');
    restoreBtn.focus();
}

function restoreWindow() {
    floatingWindow.classList.remove('hidden');
    minimizedBtnContainer.classList.add('hidden');
    terminalInput.focus();
}

function makeDraggable(element, header) {
    let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;

    const dragMouseDown = (e) => {
        e = e || window.event;
        e.preventDefault();
        pos3 = e.clientX;
        pos4 = e.clientY;
        document.onmouseup = closeDragElement;
        document.onmousemove = elementDrag;
        header.style.cursor = 'grabbing';
    }

    const elementDrag = (e) => {
        e = e || window.event;
        e.preventDefault();
        pos1 = pos3 - e.clientX;
        pos2 = pos4 - e.clientY;
        pos3 = e.clientX;
        pos4 = e.clientY;
        
        let newTop = element.offsetTop - pos2;
        let newLeft = element.offsetLeft - pos1;

        newTop = Math.max(0, Math.min(newTop, window.innerHeight - element.offsetHeight));
        newLeft = Math.max(0, Math.min(newLeft, window.innerWidth - element.offsetWidth));

        element.style.top = newTop + "px";
        element.style.left = newLeft + "px";
    }

    const closeDragElement = () => {
        document.onmouseup = null;
        document.onmousemove = null;
        header.style.cursor = 'grab';
    }

    if (header) {
        header.onmousedown = dragMouseDown;
        header.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            pos3 = touch.clientX;
            pos4 = touch.clientY;
            document.ontouchend = closeDragElementTouch;
            document.ontouchmove = elementDragTouch;
            header.style.cursor = 'grabbing';
        }, false);
    }

    const elementDragTouch = (e) => {
        const touch = e.touches[0];
        pos1 = pos3 - touch.clientX;
        pos2 = pos4 - touch.clientY;
        pos3 = touch.clientX;
        pos4 = touch.clientY;

        let newTop = element.offsetTop - pos2;
        let newLeft = element.offsetLeft - pos1;

        newTop = Math.max(0, Math.min(newTop, window.innerHeight - element.offsetHeight));
        newLeft = Math.max(0, Math.min(newLeft, window.innerWidth - element.offsetWidth));

        element.style.top = newTop + "px";
        element.style.left = newLeft + "px";
    }

    const closeDragElementTouch = () => {
        document.ontouchend = null;
        document.ontouchmove = null;
        header.style.cursor = 'grab';
    }
}
