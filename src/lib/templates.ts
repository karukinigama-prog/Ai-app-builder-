// Demo-mode template generator.
// Produces a complete, self-contained single-file HTML app based on the prompt.
// No network or API key required — keyword detection picks the closest template.

export type DemoResult = {
  html: string;
  title: string;
  matched: string;
};

const baseStyles = `
  *{box-sizing:border-box;margin:0;padding:0}
  :root{--bg:#0f172a;--card:#1e293b;--accent:#6366f1;--accent2:#8b5cf6;--text:#e2e8f0;--muted:#94a3b8}
  body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:var(--bg);color:var(--text);min-height:100vh;line-height:1.5}
  button{cursor:pointer;font:inherit;border:none;border-radius:10px;padding:10px 16px;background:linear-gradient(135deg,var(--accent),var(--accent2));color:#fff;font-weight:600;transition:transform .12s ease,opacity .12s}
  button:hover{transform:translateY(-1px);opacity:.95}
  input,textarea,select{font:inherit;background:#0b1220;border:1px solid #334155;color:var(--text);border-radius:10px;padding:10px 12px;outline:none}
  input:focus,textarea:focus{border-color:var(--accent)}
  .wrap{max-width:760px;margin:0 auto;padding:32px 20px}
  .card{background:var(--card);border:1px solid #334155;border-radius:16px;padding:24px}
  h1{font-size:1.8rem;margin-bottom:6px}
  .muted{color:var(--muted)}
`;

function page(title: string, body: string, script = ""): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${title}</title>
<style>${baseStyles}</style>
</head>
<body>
${body}
<script>${script}</script>
</body>
</html>`;
}

function esc(s: string): string {
  return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] as string));
}

function todoApp(prompt: string): DemoResult {
  const html = page(
    "Todo App",
    `<div class="wrap">
  <div class="card">
    <h1>✅ My Tasks</h1>
    <p class="muted">Generated for: "${esc(prompt)}"</p>
    <div style="display:flex;gap:8px;margin:18px 0">
      <input id="t" placeholder="Add a task..." style="flex:1" />
      <button onclick="add()">Add</button>
    </div>
    <ul id="list" style="list-style:none;display:flex;flex-direction:column;gap:8px"></ul>
    <p class="muted" id="count" style="margin-top:14px"></p>
  </div>
</div>`,
    `function load(){try{return JSON.parse(localStorage.getItem('todos')||'[]')}catch(e){return[]}}
let todos=load();
function save(){try{localStorage.setItem('todos',JSON.stringify(todos))}catch(e){}render()}
function add(){const i=document.getElementById('t');const v=i.value.trim();if(!v)return;todos.push({text:v,done:false});i.value='';save()}
function toggle(n){todos[n].done=!todos[n].done;save()}
function del(n){todos.splice(n,1);save()}
function render(){const l=document.getElementById('list');l.innerHTML='';
 todos.forEach((t,n)=>{const li=document.createElement('li');li.className='card';li.style.padding='12px 14px';li.style.display='flex';li.style.alignItems='center';li.style.gap='10px';
  li.innerHTML='<input type="checkbox" '+(t.done?'checked':'')+' onclick="toggle('+n+')" style="width:18px;height:18px"><span style="flex:1;'+(t.done?'text-decoration:line-through;opacity:.5':'')+'">'+t.text.replace(/</g,'&lt;')+'</span><button onclick="del('+n+')" style="background:#ef4444;padding:6px 10px">✕</button>';
  l.appendChild(li)});
 document.getElementById('count').textContent=todos.filter(t=>!t.done).length+' tasks left';}
document.getElementById('t').addEventListener('keydown',e=>{if(e.key==='Enter')add()});render();`
  );
  return { html, title: "Todo App", matched: "todo" };
}

function calculator(prompt: string): DemoResult {
  const keys = ["7","8","9","/","4","5","6","*","1","2","3","-","0",".","=","+"];
  const buttons = keys
    .map((k) => `<button onclick="press('${k}')" style="${k === "=" ? "background:#10b981" : ""}">${k}</button>`)
    .join("");
  const html = page(
    "Calculator",
    `<div class="wrap" style="max-width:340px">
  <div class="card">
    <h1>🧮 Calculator</h1>
    <p class="muted">${esc(prompt)}</p>
    <input id="screen" value="0" readonly style="width:100%;text-align:right;font-size:1.6rem;margin:16px 0;padding:16px" />
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">
      <button onclick="clr()" style="grid-column:span 4;background:#ef4444">Clear</button>
      ${buttons}
    </div>
  </div>
</div>`,
    `let s='';const sc=document.getElementById('screen');
function upd(){sc.value=s||'0'}
function press(k){if(k==='='){try{s=String(eval(s)||0)}catch(e){s='Error'}}else{if(s==='Error')s='';s+=k}upd()}
function clr(){s='';upd()}`
  );
  return { html, title: "Calculator", matched: "calculator" };
}

function timer(prompt: string): DemoResult {
  const html = page(
    "Pomodoro Timer",
    `<div class="wrap" style="max-width:420px;text-align:center">
  <div class="card">
    <h1>⏱️ Pomodoro Timer</h1>
    <p class="muted">${esc(prompt)}</p>
    <div id="time" style="font-size:4rem;font-weight:800;margin:24px 0;font-variant-numeric:tabular-nums">25:00</div>
    <div style="display:flex;gap:10px;justify-content:center">
      <button onclick="start()">Start</button>
      <button onclick="pause()" style="background:#475569">Pause</button>
      <button onclick="reset()" style="background:#ef4444">Reset</button>
    </div>
  </div>
</div>`,
    `let left=25*60,iv=null;
function fmt(){const m=String(Math.floor(left/60)).padStart(2,'0');const s=String(left%60).padStart(2,'0');document.getElementById('time').textContent=m+':'+s}
function start(){if(iv)return;iv=setInterval(()=>{if(left>0){left--;fmt()}else{clearInterval(iv);iv=null;alert('Time is up! 🎉')}},1000)}
function pause(){clearInterval(iv);iv=null}
function reset(){pause();left=25*60;fmt()}
fmt();`
  );
  return { html, title: "Pomodoro Timer", matched: "timer" };
}

function counter(prompt: string): DemoResult {
  const html = page(
    "Counter",
    `<div class="wrap" style="max-width:360px;text-align:center">
  <div class="card">
    <h1>🔢 Counter</h1>
    <p class="muted">${esc(prompt)}</p>
    <div id="n" style="font-size:5rem;font-weight:800;margin:20px 0">0</div>
    <div style="display:flex;gap:10px;justify-content:center">
      <button onclick="c(-1)" style="background:#ef4444;font-size:1.4rem;width:64px">−</button>
      <button onclick="r()" style="background:#475569">Reset</button>
      <button onclick="c(1)" style="font-size:1.4rem;width:64px">+</button>
    </div>
  </div>
</div>`,
    `let v=0;const e=document.getElementById('n');
function c(d){v+=d;e.textContent=v}
function r(){v=0;e.textContent=0}`
  );
  return { html, title: "Counter", matched: "counter" };
}

function notes(prompt: string): DemoResult {
  const html = page(
    "Notes",
    `<div class="wrap">
  <div class="card">
    <h1>📝 Quick Notes</h1>
    <p class="muted">${esc(prompt)}</p>
    <textarea id="n" rows="12" style="width:100%;margin-top:16px;resize:vertical" placeholder="Start typing... saved automatically"></textarea>
    <p class="muted" id="s" style="margin-top:8px"></p>
  </div>
</div>`,
    `const n=document.getElementById('n');try{n.value=localStorage.getItem('note')||''}catch(e){}
n.addEventListener('input',()=>{try{localStorage.setItem('note',n.value)}catch(e){}document.getElementById('s').textContent='Saved ✓ '+new Date().toLocaleTimeString()});`
  );
  return { html, title: "Notes", matched: "notes" };
}

function portfolio(prompt: string): DemoResult {
  const html = page(
    "Portfolio",
    `<div class="wrap" style="max-width:860px">
  <header style="text-align:center;padding:50px 0">
    <div style="width:110px;height:110px;border-radius:50%;margin:0 auto 18px;background:linear-gradient(135deg,var(--accent),var(--accent2));display:flex;align-items:center;justify-content:center;font-size:2.4rem;font-weight:800">JD</div>
    <h1 style="font-size:2.4rem">Your Name</h1>
    <p class="muted" style="font-size:1.1rem">Full-Stack Developer & Designer</p>
    <p class="muted" style="margin-top:6px;font-size:.85rem">Generated for: ${esc(prompt)}</p>
  </header>
  <section style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px">
    ${["About","Projects","Skills","Contact"].map((s) => `<div class="card"><h2 style="margin-bottom:8px">${s}</h2><p class="muted">Lorem ipsum content for the ${s.toLowerCase()} section of your portfolio.</p></div>`).join("")}
  </section>
  <div style="text-align:center;margin-top:30px"><button>Get in touch →</button></div>
</div>`
  );
  return { html, title: "Portfolio", matched: "portfolio" };
}

function quiz(prompt: string): DemoResult {
  const html = page(
    "Quiz",
    `<div class="wrap" style="max-width:560px">
  <div class="card">
    <h1>❓ Quick Quiz</h1>
    <p class="muted">${esc(prompt)}</p>
    <div id="q" style="margin:18px 0;font-size:1.2rem;font-weight:600"></div>
    <div id="opts" style="display:flex;flex-direction:column;gap:10px"></div>
    <p id="score" class="muted" style="margin-top:16px"></p>
  </div>
</div>`,
    `const qs=[{q:'What does HTML stand for?',a:['Hyper Text Markup Language','High Text Machine Language','Hyperlinks Markup Language'],c:0},
{q:'Which is a JS framework?',a:['Django','React','Laravel'],c:1},
{q:'CSS is used for?',a:['Logic','Styling','Database'],c:1}];
let i=0,sc=0;
function show(){const x=qs[i];document.getElementById('q').textContent=(i+1)+'. '+x.q;const o=document.getElementById('opts');o.innerHTML='';
 x.a.forEach((t,n)=>{const b=document.createElement('button');b.textContent=t;b.style.background='#334155';b.onclick=()=>pick(n);o.appendChild(b)})}
function pick(n){if(n===qs[i].c)sc++;i++;if(i<qs.length)show();else{document.getElementById('q').textContent='Done! 🎉';document.getElementById('opts').innerHTML='';document.getElementById('score').textContent='Score: '+sc+'/'+qs.length}}
show();`
  );
  return { html, title: "Quiz", matched: "quiz" };
}

function landing(prompt: string): DemoResult {
  const html = page(
    "Landing Page",
    `<div>
  <nav style="display:flex;justify-content:space-between;align-items:center;padding:18px 28px;border-bottom:1px solid #334155">
    <strong style="font-size:1.2rem">✦ Brand</strong>
    <div style="display:flex;gap:18px;align-items:center">
      <span class="muted">Features</span><span class="muted">Pricing</span><button>Sign up</button>
    </div>
  </nav>
  <header style="text-align:center;padding:80px 20px">
    <h1 style="font-size:3rem;max-width:720px;margin:0 auto 16px;line-height:1.15">Build something amazing, faster than ever</h1>
    <p class="muted" style="font-size:1.15rem;max-width:540px;margin:0 auto 12px">${esc(prompt)}</p>
    <div style="display:flex;gap:12px;justify-content:center;margin-top:24px">
      <button style="padding:14px 26px;font-size:1.05rem">Get started free</button>
      <button style="padding:14px 26px;font-size:1.05rem;background:#334155">Learn more</button>
    </div>
  </header>
  <section style="max-width:980px;margin:0 auto;padding:40px 20px;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:18px">
    ${[["⚡","Fast","Lightning quick performance out of the box."],["🔒","Secure","Enterprise-grade security by default."],["🎨","Beautiful","Stunning design that delights users."]].map(([i,t,d]) => `<div class="card"><div style="font-size:2rem">${i}</div><h3 style="margin:8px 0">${t}</h3><p class="muted">${d}</p></div>`).join("")}
  </section>
</div>`
  );
  return { html, title: "Landing Page", matched: "landing" };
}

function generic(prompt: string): DemoResult {
  const html = page(
    "Your App",
    `<div class="wrap" style="text-align:center;padding-top:60px">
  <div class="card">
    <div style="font-size:3rem">✨</div>
    <h1 style="margin-top:10px">Your App is Ready</h1>
    <p class="muted" style="margin:14px 0 6px">Built from your prompt:</p>
    <p style="font-style:italic;background:#0b1220;padding:14px;border-radius:10px;border:1px solid #334155">"${esc(prompt)}"</p>
    <p class="muted" style="margin-top:18px;font-size:.9rem">This is Demo Mode. Add a free Gemini or Groq API key in Settings to generate fully custom apps with real AI.</p>
    <button style="margin-top:18px" onclick="alert('Hello from your generated app!')">Click me</button>
  </div>
</div>`
  );
  return { html, title: "Your App", matched: "generic" };
}

export function generateDemoApp(prompt: string): DemoResult {
  const p = prompt.toLowerCase();
  const has = (...words: string[]) => words.some((w) => p.includes(w));

  if (has("todo", "task", "to-do", "to do", "checklist", "කාර්ය", "වැඩ")) return todoApp(prompt);
  if (has("calculator", "calculate", "ගණක", "ගණනය")) return calculator(prompt);
  if (has("timer", "pomodoro", "stopwatch", "countdown", "ටයිමර්")) return timer(prompt);
  if (has("counter", "count", "ගණන")) return counter(prompt);
  if (has("note", "notepad", "memo", "සටහන")) return notes(prompt);
  if (has("portfolio", "resume", "cv", "about me")) return portfolio(prompt);
  if (has("quiz", "trivia", "question", "ප්‍රශ්න")) return quiz(prompt);
  if (has("landing", "homepage", "business", "startup", "company", "saas", "marketing")) return landing(prompt);
  return generic(prompt);
}
