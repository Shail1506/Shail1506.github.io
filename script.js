{
const $ = s => document.querySelector(s);
const root = document.documentElement;

/* ---------- Light / dark mode ---------- */
const systemDark = matchMedia('(prefers-color-scheme: dark)');
const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : systemDark.matches;
const labelTheme = () => { $('#theme').textContent = isDark() ? 'Light mode' : 'Dark mode'; };
$('#theme').onclick = () => {
  root.dataset.theme = isDark() ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
  labelTheme();
};
systemDark.addEventListener('change', labelTheme);
labelTheme();

/* ---------- Lab challenge ---------- */
const edge = 'This is Microsoft Edge. Browsers run many processes at once, so seeing it more than once is normal.';
const procs = [
  ['msedge.exe', 9740, 'shail', edge],
  ['conhost.exe', 9592, 'shail', 'This is the Windows console host, which runs behind command-line windows. A fair thing to check, but something else started the trouble.'],
  ['Resume.pdf.exe', 9468, 'shail', null],
  ['splunkd.exe', 9448, 'SYSTEM', 'This is Splunk itself, the tool collecting the evidence.'],
  ['TextInputHost.exe', 9288, 'shail', 'This is a normal Windows component that handles text input, such as the emoji panel.'],
  ['msedge.exe', 9200, 'shail', edge],
];
const box = $('#feedback');
$('#procs').innerHTML = procs.map(([name, pid, user], i) =>
  `<button type="button" class="row" data-i="${i}"><span>${name}</span><span>${pid}</span><span>Running</span><span>${user}</span></button>`).join('');
const rows = [...document.querySelectorAll('#procs button')];
const pick = i => {
  const [name, , , why] = procs[i];
  if (why) {
    rows[i].classList.add('safe');
    if (!box.classList.contains('win')) box.innerHTML = `<strong>Not ${name}</strong><p>${why} Try another.</p>`;
    return;
  }
  rows[i].classList.add('caught');
  box.classList.add('win');
  box.innerHTML = '<strong>That’s the one</strong><p>It looks like a PDF, but the real extension is .exe. In my lab it went on to open a command prompt: <code>resume.pdf.exe → cmd.exe</code>. I caught it in Splunk through Sysmon Event ID 1, process creation.</p>';
  $('#reveal').hidden = true;
};
rows.forEach((r, i) => { r.onclick = () => pick(i); });
$('#reveal').onclick = () => pick(procs.findIndex(p => !p[3]));

/* ---------- Support call ---------- */
const start = [['Tech calls in', 'With a ticket number'], ['Assign to me', 'In ServiceNow'], ['Troubleshoot', 'Live, by phone']];
const end = ['Close it out', 'Notes someone can follow', 'end'];
const paths = { yes: [...start, end], no: [...start, ['Escalate', 'To the right team', 'turn'], end] };
const drawFlow = key => {
  $('#flow').innerHTML = paths[key].map(([t, d, c = ''], i) => `<li class="${c}" style="--i:${i}"><b>${t}</b><span>${d}</span></li>`).join('');
  document.querySelectorAll('[data-path]').forEach(b => b.setAttribute('aria-pressed', b.dataset.path === key));
};
document.querySelectorAll('[data-path]').forEach(b => { b.onclick = () => drawFlow(b.dataset.path); });
drawFlow('yes');

/* ---------- Migration steps ---------- */
const steps = [
  ['Health check', 'Before', 'Record a baseline before anything is touched.'],
  ['Power down', 'The change', 'Shut everything down safely.'],
  ['Upgrade', 'The change', 'Put the new hardware in.'],
  ['Kroll → Delta', 'The change', 'Move the pharmacy onto the new platform.'],
  ['Move data', 'The change', 'Bring the databases across.'],
  ['Verify', 'After', 'Check that everything matches the baseline.'],
];
let at = 0;
$('#steps').innerHTML = steps.map(([t]) => `<button type="button">${t}</button>`).join('');
const dots = [...document.querySelectorAll('#steps button')];
const go = i => {
  at = i;
  dots.forEach((d, n) => { d.classList.toggle('done', n <= i); n === i ? d.setAttribute('aria-current', 'step') : d.removeAttribute('aria-current'); });
  $('#phase').textContent = steps[i][1];
  $('#detail').textContent = steps[i][2];
  $('#prev').disabled = i === 0;
  $('#next').textContent = i === steps.length - 1 ? 'Start again' : 'Next step';
};
dots.forEach((d, i) => { d.onclick = () => go(i); });
$('#prev').onclick = () => go(at - 1);
$('#next').onclick = () => go((at + 1) % steps.length);
go(0);

/* ---------- Tools: name, image, group ---------- */
const tools = [
  ['Nmap', 'nmap', 'Security testing'], ['Wireshark', 'wireshark', 'Detection and monitoring'],
  ['Snort', 'snort', 'Detection and monitoring'], ['Metasploit', 'metasploit', 'Security testing'],
  ['Splunk', 'splunk', 'Detection and monitoring'], ['Burp Suite', 'burp-suite', 'Security testing'],
  ['Nessus', 'nessus', 'Security testing'], ['Sysmon', 'microsoft', 'Detection and monitoring'],
  ['Windows', 'windows', 'Systems and support'], ['Kali Linux', 'kali-linux', 'Security testing'],
  ['VMware ESXi', 'vmware', 'Systems and support'], ['VirtualBox', 'virtualbox', 'Systems and support'],
  ['Active Directory', 'active-directory', 'Systems and support'], ['PuTTY', 'putty', 'Systems and support'],
  ['Remote Desktop', 'microsoft', 'Systems and support'], ['SolarWinds', 'solarwinds', 'Detection and monitoring'],
];
$('#toolgrid').innerHTML = tools.map(([n, f]) => `<li><img src="assets/${f}.png" alt="">${n}</li>`).join('');
const tiles = [...document.querySelectorAll('#toolgrid li')];
const groups = ['All', 'Detection and monitoring', 'Security testing', 'Systems and support'];
$('#chips').innerHTML = groups.map((g, i) => `<button type="button" aria-pressed="${!i}">${g}</button>`).join('');
const chips = [...document.querySelectorAll('#chips button')];
chips.forEach((c, i) => { c.onclick = () => {
  chips.forEach(x => x.setAttribute('aria-pressed', x === c));
  tiles.forEach((t, n) => {
    const off = i > 0 && tools[n][2] !== groups[i];
    t.classList.toggle('off', off);
    t.toggleAttribute('aria-hidden', off); if (off) t.setAttribute('aria-hidden', 'true');
  });
}; });

/* ---------- Certificates ---------- */
const viewer = $('#viewer');
document.querySelectorAll('[data-full]').forEach(b => { b.onclick = () => {
  const img = viewer.querySelector('img');
  img.src = b.dataset.full;
  img.alt = b.querySelector('img').alt;
  viewer.showModal();
}; });
$('#close').onclick = () => viewer.close();
viewer.onclick = e => { if (e.target === viewer) viewer.close(); };

/* ---------- Copy email ---------- */
$('#copy').onclick = async e => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText('shailpatel698@gmail.com'); b.textContent = 'Copied'; }
  catch { b.textContent = 'Copy failed, use the address below'; }
  setTimeout(() => { b.textContent = 'Copy email address'; }, 2500);
};
}
