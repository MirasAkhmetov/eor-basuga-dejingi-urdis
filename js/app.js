(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app');
const LABS = window.LABS, CATS = window.CATEGORIES, GL = window.GLOSSARY, FT = window.FINAL_TEST;
const LET = ['А', 'Ә', 'Б', 'В'];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ───── Сақтау (localStorage) ───── */
const KEY = 'eor-basuga-v1';
const store = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })();
store.done ||= {}; store.steps ||= {};
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch {} };

/* ───── Баптаулар: тақырып және қаріп ───── */
const root = document.documentElement;
if (store.theme) root.dataset.theme = store.theme;
if (store.fs) root.style.setProperty('--fs', store.fs + 'px');
$('#themeBtn').onclick = () => { store.theme = root.dataset.theme === 'dark' ? '' : 'dark'; root.dataset.theme = store.theme; save(); };
const setFs = d => { store.fs = Math.min(20, Math.max(13, (store.fs || 16) + d)); root.style.setProperty('--fs', store.fs + 'px'); save(); };
$('#fsMinus').onclick = () => setFs(-1); $('#fsPlus').onclick = () => setFs(1);
$('#burger').onclick = () => $('#menu').classList.toggle('open');

function updateRing() {
  const n = Object.keys(store.done).length, p = Math.round(n / LABS.length * 100);
  $('#ring').style.setProperty('--p', p); $('#ringTxt').textContent = n; $('#ringLbl').textContent = `${n} / ${LABS.length} орындалды`;
}

function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('show'), 2600); }

/* ───── Көріністер ───── */
const views = {
home() {
  const tiles = [
    { s: 70, c: '#2fb4ac', t: '12%', l: '52%', d: '11s', r: '12deg' },
    { s: 46, c: '#c9a43a', t: '70%', l: '58%', d: '9s', r: '-8deg' },
    { s: 90, c: '#6b5fc4', t: '62%', l: '88%', d: '14s', r: '20deg', cp: 'polygon(0 0,100% 20%,80% 100%,10% 85%)' },
    { s: 38, c: '#2f3a8f', t: '20%', l: '90%', d: '10s', r: '-15deg' },
    { s: 54, c: '#b8b2ea', t: '82%', l: '6%', d: '13s', r: '5deg', cp: 'polygon(20% 0,100% 0,80% 100%,0 100%)' },
    { s: 30, c: '#2fb4ac', t: '8%', l: '8%', d: '8s', r: '25deg' }
  ];
  const cats = Object.entries(CATS).map(([k, c]) => {
    const n = LABS.filter(l => l.cat === k).length;
    return `<a class="card feature reveal" style="--c:${c.color};text-decoration:none;color:inherit" href="#/labs?c=${k}">
      <div class="icon">${catIcon(k)}</div><h3>${c.name}</h3><p>${n} зертханалық жұмыс</p></a>`;
  }).join('');
  return `
  <section class="hero">
    <div class="scene" id="scene">
      <div class="tunnel">${Array.from({ length: 7 }, (_, k) => `<i style="--k:${k}"></i>`).join('')}</div>
      ${tiles.map(t => `<span class="tile" style="--s:${t.s}px;--c:${t.c};top:${t.t};left:${t.l};--d:${t.d};--r:${t.r};${t.cp ? `--cp:${t.cp}` : ''}"></span>`).join('')}
    </div>
    <div class="container">
      <div>
        <div class="hero-author">Ахметова Гулнур Кудасовна</div>
        <div class="band"><p class="t1">Басуға дейінгі үрдіс:</p><h1 class="t2"><span>Баспалық</span><span>бағдарламалар</span></h1></div>
        <p class="lead">Әдістемелік құрал · цифрлық оқу ресурсы. Полиграфия саласында білім алушыларға арналған 18 зертханалық жұмыс, интерактивті тесттер, глоссарий және практикалық тапсырмалар.</p>
        <div class="cta">
          <a class="btn btn-primary" href="#/labs">Зертханалық жұмыстар →</a>
          <a class="btn btn-ghost" href="#/kirispe">Кіріспе</a>
          <a class="btn btn-ghost" href="#/test">Тест тапсыру</a>
        </div>
      </div>
      <div class="cover-card" id="cover">
        <img src="img/book-cover.jpg" alt="«Басуға дейінгі үрдіс: баспалық бағдарламалар» әдістемелік нұсқаулығы">
        <div class="badge top"><b>2026</b> әдістемелік<br>нұсқаулық</div>
        <div class="badge"><b>18</b> зертханалық<br>жұмыс</div>
      </div>
    </div>
  </section>
  <div class="container">
    <div class="stats">
      <div class="stat reveal" style="--c:var(--violet)"><b data-count="${LABS.length}">0</b><span>зертханалық жұмыс</span></div>
      <div class="stat reveal" style="--c:var(--teal)"><b data-count="${LABS.reduce((a, l) => a + l.quiz.length, 0) + FT.length}">0</b><span>тест сұрағы</span></div>
      <div class="stat reveal" style="--c:var(--mustard)"><b data-count="${GL.length}">0</b><span>глоссарий термині</span></div>
      <div class="stat reveal" style="--c:var(--indigo)"><b data-count="3">0</b><span>кәсіби бағдарлама</span></div>
    </div>
  </div>
  <section class="section">
    <div class="container">
      <div class="section-head reveal"><div><span class="eyebrow">Ресурс туралы</span><h2 class="h-xl">Әдістемелік нұсқаулықтан — цифрлық форматқа</h2></div></div>
      <div class="grid g3">
        <div class="card reveal"><div class="icon">🎯</div><h3>Мақсаты</h3><p>Білім алушылардың басуға дейінгі дайындық үдерісі бойынша теориялық білімдерін жетілдіру, баспалық бағдарламалармен жұмыс істеу дағдыларын қалыптастыру және кәсіби құзыреттіліктерін дамыту.</p></div>
        <div class="card reveal"><div class="icon">🧩</div><h3>Ерекшелігі</h3><p>Оқу материалдарын цифрлық форматта жүйелеу, мәтіндік және графикалық ақпаратты өңдеу, басылым макетін әзірлеу және баспаға дайындау бойынша практикалық тапсырмалар.</p></div>
        <div class="card reveal"><div class="icon">🚀</div><h3>Күтілетін нәтиже</h3><p>Цифрлық сауаттылықты арттыру, баспалық бағдарламаларды кәсіби мақсатта қолдану және теориялық білімді тәжірибемен ұштастыру.</p></div>
      </div>
    </div>
  </section>
  <section class="section" style="padding-top:0">
    <div class="container">
      <div class="section-head reveal"><div><span class="eyebrow">Модульдер</span><h2 class="h-xl">Жұмыстар бағыттары</h2></div><a class="btn btn-ghost" href="#/labs">Барлығын көру →</a></div>
      <div class="grid g3">${cats}</div>
    </div>
  </section>
  <section class="section" style="padding-top:0">
    <div class="container">
      <div class="card reveal home-author">
        <div class="ha-info">
          <img src="img/author.jpg" alt="Ахметова Гулнур Кудасовна">
          <span class="eyebrow" style="color:var(--teal-2)">Автор</span>
          <h3>Ахметова Гулнур Кудасовна</h3>
          <p>Баспа ісі магистрі · Педагог-эксперт · Полиграфия оқытушысы</p>
          <div class="ha-facts"><span>🏅 Куәлік №29</span><span>📅 03.02.2026</span><span>📜 Сараптамалық кеңес, №1 хаттама</span></div>
          <p class="ha-note">«Басуға дейінгі үрдіс: баспалық бағдарламалар» тақырыбындағы әдістемелік нұсқаулықтың құрастырушы авторы екендігі Қалалық білім берудегі жаңа технологиялардың ғылыми-әдістемелік орталығының куәлігімен расталған.</p>
          <a class="btn btn-teal" href="#/author">Автор туралы толығырақ →</a>
        </div>
        <figure class="ha-cert"><img src="img/certificate.jpg" alt="Куәлік / Свидетельство №29"><figcaption>Куәлік / Свидетельство · тіркеу №29. Үлкейту үшін басыңыз.</figcaption></figure>
      </div>
    </div>
  </section>`;
},

kirispe() {
  return `${pageHead('Кіріспе', 'Ресурсқа кіріспе', 'Цифрлық оқу ресурсының мақсаты, құрылымы және онымен жұмыс істеу тәртібі.')}
  <section class="section"><div class="container" style="max-width:960px">
    <div class="prose reveal">
      <p>«Басуға дейінгі үрдіс: баспалық бағдарламалар» тақырыбындағы әдістемелік нұсқаулық (2026 жылғы 3 ақпан, сараптамалық кеңес шешімі, №1 хаттама) негізінде цифрлық оқу ресурсы әзірленді. Ресурс техникалық және кәсіптік білім беру ұйымдарының арнайы пән оқытушылары мен полиграфия саласында білім алушыларға арналған.</p>
      <p>Әдістемелік нұсқаулықта баспа саласындағы графикалық, мәтіндік бағдарламалар туралы мәліметтер мен олардың технологиялық мүмкіндіктері қарастырылады: түпнұсқа ұғымы, баспалық қаріптер мен өлшем жүйелері, басылымды беттеу, суреттің түстік коррекциясы, Adobe Photoshop, Adobe InDesign, CorelDRAW бағдарламаларының жұмыс істеу тәртібі және корректура.</p>
    </div>
    <div class="quote reveal" style="margin:2rem 0">Кез келген іске кіріспес бұрын оның техникалық қауіпсіздік шараларымен танысуымыз шарт. Сондықтан ресурстың бірінші зертханалық жұмысы — техникалық қауіпсіздік ережелері.</div>
    <div class="grid g2">
      <div class="card reveal"><div class="icon">🎯</div><h3>Көмекші құралдың мақсаты</h3><p>Білім алушылардың басуға дейінгі дайындық үдерісі бойынша теориялық білімдерін жетілдіру, баспалық бағдарламалармен жұмыс істеу дағдыларын қалыптастыру және кәсіби құзыреттіліктерін дамыту.</p></div>
      <div class="card reveal"><div class="icon">💡</div><h3>Ресурстың ерекшелігі</h3><p>Оқу материалдарын цифрлық форматта жүйелеу, мәтіндік және графикалық ақпаратты өңдеу, басылым макетін әзірлеу және баспаға дайындау бойынша практикалық тапсырмалар ұсынылады. Ресурсты сабақ барысында және өзіндік жұмыстарда қолдануға болады.</p></div>
    </div>
    <h2 class="reveal" style="margin-top:3rem">Ресурстың құрылымы</h2>
    <div class="grid g4" style="margin-top:1rem">
      ${[['📘', 'Кіріспе', 'Ресурстың мақсаты мен құрылымы'], ['🧪', '18 зертханалық жұмыс', 'Теория, жұмыс барысы, тапсырмалар, тест'], ['📝', 'Қорытынды тест', 'Әдістемелік нұсқаулықтағы 30 тест тапсырмасы'], ['📖', 'Глоссарий', `${GL.length} кәсіби термин`]].map(x => `<div class="card reveal"><div class="icon">${x[0]}</div><h3>${x[1]}</h3><p>${x[2]}</p></div>`).join('')}
    </div>
    <h2 class="reveal" style="margin-top:3rem">Зертханалық жұмыстың құрылымы</h2>
    <ul class="check-list reveal">
      <li><b>Жұмыстың мақсаты</b> және қажетті құрал-жабдықтар (бағдарламалар).</li>
      <li><b>Теориялық мәлімет</b> — әдістемелік нұсқаулықтан алынған негізгі ұғымдар, кестелер мен суреттер.</li>
      <li><b>Жұмыс барысы</b> — қадамдық нұсқаулық; орындалған қадамды белгілеп отыруға болады.</li>
      <li><b>Өзіндік тапсырмалар</b> және <b>бақылау сұрақтары</b> (жауапты сол жерде жазуға болады).</li>
      <li><b>Тест</b> — 5 сұрақ, нәтижесі бірден тексеріледі. 60% және одан жоғары нәтиже жұмысты «орындалды» деп белгілейді.</li>
    </ul>
    <div class="cta reveal" style="margin-top:2rem"><a class="btn btn-primary" href="#/lab/1">1-зертханалық жұмыстан бастау →</a></div>
  </div></section>`;
},

labs(q) {
  const c = q.get('c') || 'all';
  const chips = [['all', 'Барлығы', 'var(--indigo)'], ...Object.entries(CATS).map(([k, v]) => [k, v.name, v.color])]
    .map(([k, n, col]) => `<button class="chip ${c === k ? 'on' : ''}" style="--c:${col}" data-c="${k}">${n}</button>`).join('');
  const list = LABS.filter(l => c === 'all' || l.cat === c).map(labCard).join('');
  return `${pageHead('Зертханалық жұмыстар', '18 зертханалық жұмыс', 'Әр жұмыста: мақсат, теория, жұмыс барысы, тапсырмалар, бақылау сұрақтары және интерактивті тест.')}
  <section class="section"><div class="container"><div class="chips" id="chips">${chips}</div><div class="grid g3" id="labGrid">${list}</div></div></section>`;
},

lab(q, id) {
  const l = LABS.find(x => x.id === +id);
  if (!l) return views.notfound();
  const cat = CATS[l.cat];
  const done = store.done[l.id];
  const steps = store.steps[l.id] || [];
  const theory = l.theory.map(t => typeof t === 'string' ? t :
    `<div class="table-wrap"><table><thead><tr>${t.table.head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${t.table.rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`).join('');
  const prev = LABS.find(x => x.id === l.id - 1), next = LABS.find(x => x.id === l.id + 1);
  return `<section class="lab-hero" style="--c:${cat.color}">
    <div class="container">
      <div class="crumbs"><a href="#/">Басты бет</a> / <a href="#/labs">Зертханалық жұмыстар</a> / №${l.id}</div>
      <span class="tag" style="--c:#fff;background:rgba(255,255,255,.18)">${catIcon(l.cat)} ${cat.name}</span>
      <h1 style="margin-top:.8rem">Зертханалық жұмыс №${l.id}. ${l.title}</h1>
      <div class="meta"><span>⏱ ${l.hours} сағат</span><span>🧪 ${l.steps.length} қадам</span><span>📝 ${l.quiz.length} тест сұрағы</span>${done ? `<span>✅ Орындалды · ${done}%</span>` : ''}</div>
    </div><div class="bignum">${String(l.id).padStart(2, '0')}</div>
  </section>
  <div class="container lab-layout" style="--c:${cat.color}">
    <nav class="toc" id="toc">
      <a href="#goal"><i>🎯</i>Мақсаты</a><a href="#theory"><i>📘</i>Теориялық мәлімет</a>${l.img ? '<a href="#figs"><i>🖼</i>Суреттер</a>' : ''}
      <a href="#steps"><i>🛠</i>Жұмыс барысы</a><a href="#tasks"><i>✍️</i>Тапсырмалар</a><a href="#questions"><i>❓</i>Бақылау сұрақтары</a><a href="#quiz"><i>✅</i>Тест</a><a href="#crit"><i>📊</i>Бағалау</a>
    </nav>
    <div>
      <div class="block" id="goal"><h2><span class="ic">🎯</span>Жұмыстың мақсаты</h2><p class="goal">${l.goal}</p>
        <h4>Құрал-жабдықтар</h4><div class="toolbox">${l.tools.map(t => `<span>${t}</span>`).join('')}</div></div>
      <div class="block" id="theory"><h2><span class="ic">📘</span>Теориялық мәлімет</h2><div class="prose">${theory}</div></div>
      ${l.img ? `<div class="block" id="figs"><h2><span class="ic">🖼</span>Суреттер</h2><div class="figs">${l.img.map(i => `<figure><img loading="lazy" src="${i.src}" alt="${esc(i.cap)}"><figcaption>${i.cap}</figcaption></figure>`).join('')}</div><p class="muted" style="font-size:.8rem;margin:.8rem 0 0">Суреттер әдістемелік нұсқаулықтан алынды. Үлкейту үшін басыңыз.</p></div>` : ''}
      <div class="block" id="steps"><h2><span class="ic">🛠</span>Жұмыс барысы</h2><p class="muted" style="margin-top:0;font-size:.88rem">Орындалған қадамды басып белгілеңіз.</p>
        <ol class="steps">${l.steps.map((s, i) => `<li data-i="${i}" class="${steps.includes(i) ? 'ok' : ''}"><span>${s}</span></li>`).join('')}</ol></div>
      <div class="block" id="tasks"><h2><span class="ic">✍️</span>Өзіндік тапсырмалар</h2><ol class="tasklist">${l.tasks.map(t => `<li>${t}</li>`).join('')}</ol></div>
      <div class="block" id="questions"><h2><span class="ic">❓</span>Бақылау сұрақтары</h2>${l.questions.map((qq, i) => `<details class="acc"><summary>${i + 1}. ${qq}</summary><textarea placeholder="Жауабыңызды осында жазыңыз..." data-k="${l.id}-${i}">${esc((store.ans || {})[`${l.id}-${i}`] || '')}</textarea></details>`).join('')}</div>
      <div class="block" id="quiz"><h2><span class="ic">✅</span>Тест</h2><div id="quizBox">${l.quiz.map((qq, i) => qBlock(qq, i)).join('')}</div>
        <div class="cta"><button class="btn btn-primary" id="checkBtn">Жауаптарды тексеру</button><button class="btn btn-ghost" id="resetBtn">Қайта бастау</button></div><div id="quizRes"></div></div>
      <div class="block" id="crit"><h2><span class="ic">📊</span>Бағалау критерийлері</h2>
        <div class="crit"><div><b>30%</b>Теорияны меңгеруі</div><div><b>40%</b>Практикалық жұмысты дұрыс орындауы</div><div><b>20%</b>Бақылау сұрақтары мен тест</div><div><b>10%</b>Жұмысты рәсімдеу және уақытында тапсыру</div></div></div>
      <div class="pager">${prev ? `<a class="btn btn-ghost" href="#/lab/${prev.id}">← №${prev.id}</a>` : '<span></span>'}<a class="btn btn-ghost" href="#/labs">Барлық жұмыстар</a>${next ? `<a class="btn btn-primary" href="#/lab/${next.id}">№${next.id} →</a>` : '<a class="btn btn-primary" href="#/test">Қорытынды тест →</a>'}</div>
    </div>
  </div>`;
},

test() {
  return `${pageHead('Тест', 'Қорытынды тест', 'Әдістемелік нұсқаулықтағы 30 тест тапсырмасы. Әр сұраққа бір дұрыс жауап таңдаңыз, соңында нәтижені көресіз.')}
  <section class="section"><div class="container quiz-shell"><div class="card" id="ft"></div></div></section>`;
},

glossary() {
  const letters = [...new Set(GL.map(g => g.t[0].toUpperCase()))].sort((a, b) => a.localeCompare(b, 'kk'));
  return `${pageHead('Глоссарий', 'Кәсіби терминдер сөздігі', `Баспа ісі мен полиграфия саласының ${GL.length} негізгі термині.`)}
  <section class="section"><div class="container">
    <div class="section-head" style="margin-bottom:0"><div class="search"><input id="gq" type="search" placeholder="Терминді іздеу..." autocomplete="off"></div><span class="muted" id="gcount"></span></div>
    <div class="letters" id="letters"><button class="on" data-l="">Барлығы</button>${letters.map(l => `<button data-l="${l}">${l}</button>`).join('')}</div>
    <div class="grid g3" id="glist"></div>
  </div></section>`;
},

qorytyndy() {
  const n = Object.keys(store.done).length;
  return `${pageHead('Қорытынды', 'Қорытынды', 'Басылымға дейінгі дайындау үрдісі және заманауи график-дизайнердің рөлі.')}
  <section class="section"><div class="container" style="max-width:960px">
    <div class="prose reveal">
      <p>Компьютерлік технологиялардың қарқынды дамуы басылымға дейінгі дайындаудың барлық кезеңдерін көбінесе бір ғана адам — графикалық дизайн маманының орындауына алып келді. Сондықтан графикалық түпнұсқаны басылымға дайындау үрдісі мен осы үрдістегі дизайнер рөлі ерекше маңызды.</p>
      <p>Полиграфия аймағында жұмыс істейтін дизайнерге тек суретші болу жеткіліксіз. Одан типографияның машиналық кешенінің ерекшеліктерін білу, бағдарламалық қамсыздандыру пакетін меңгеру, басылымды баспаға дейін дайындау үрдісін және полиграфиялық өндіріс негіздерін білу талап етіледі.</p>
    </div>
    <div class="quote reveal" style="margin:2rem 0">Қазіргі график-дизайнер басылымға дайындау бойынша барлық жұмыстар кешенін — бастапқы материалдарды таңдау мен оларды сандық формаға аударудан бастап, дайын өнімді алуға дейін — орындайды. Өнім сапасы оның кәсіби дағдысына тікелей байланысты.</div>
    <div class="prose reveal">
      <p><b>Компьютерлік графика</b> — компьютерлік техниканың аппараттық және программалық құралдарының көмегімен полиграфияда электронды түпнұсқа ретінде қолданылатын қаріптерді, графикалық бейнелерді, күрделі бейнелік монтаждарды жасау. Техника — тек үрдісті жылдамдататын құрал ғана; шығармашылық жұмыс маманның білімі мен талғамына сүйенеді.</p>
      <p><b>Басып шығару дизайны</b> — баспа өнімдерін иллюстрациялау әдістері мен принциптері туралы кең білім. Жарқын жобалау мен жоғары сапалы басып шығару визиткалар, парақшалар, буклеттер, каталогтар, брошюралар шығаруда шешуші рөл атқарады. Жақсы таңдалған дизайн — сәтті маркетингтік науқанның кілті.</p>
    </div>
    <h2 class="reveal" style="margin-top:2.5rem">Ресурсты меңгерген білім алушы:</h2>
    <ul class="check-list reveal">
      <li>техникалық қауіпсіздік ережелерін сақтап, жұмыс орнын дұрыс ұйымдастырады;</li>
      <li>түпнұсқаны теру ережелерін, қаріптер мен өлшем жүйелерін, қағаз пішімдерін біледі;</li>
      <li>кітап, газет, журнал беттеудің ерекшеліктерін ажыратады;</li>
      <li>RGB, CMYK, HSB түстік модельдерін және басылым бояуларының құрамын түсінеді;</li>
      <li>Adobe Photoshop-та бейнені бөліп алады, қабаттармен және фильтрлермен жұмыс істейді;</li>
      <li>Adobe InDesign-да шебер-беттер, стильдер, автоматты мазмұн құрып, басылымды беттейді;</li>
      <li>CorelDRAW-да құйма түрлерін қолданып, альбом мен жарнамалық өнім жасайды;</li>
      <li>корректуралық белгілерді қолданып, мәтінді түзете алады.</li>
    </ul>
    <div class="card reveal" style="margin-top:2rem;display:flex;gap:1.5rem;align-items:center;flex-wrap:wrap">
      <div class="ring" style="--p:${Math.round(n / LABS.length * 100)};width:84px;height:84px"><span style="width:66px;height:66px;font-size:1.1rem;font-weight:800">${n}/${LABS.length}</span></div>
      <div style="flex:1;min-width:220px"><h3 class="mb0">Сіздің жетістігіңіз</h3><p>${n === LABS.length ? 'Құттықтаймыз! Барлық зертханалық жұмыс орындалды.' : `Орындалған зертханалық жұмыс: ${n}. Қалғандарын орындап, қорытынды тест тапсырыңыз.`}</p></div>
      <a class="btn btn-primary" href="${n === LABS.length ? '#/test' : '#/labs'}">${n === LABS.length ? 'Қорытынды тест →' : 'Жұмыстарды жалғастыру →'}</a>
    </div>
  </div></section>`;
},

author() {
  return `${pageHead('Автор', 'Автор туралы', '')}
  <section class="section">
  <div class="container author">
    <div class="portrait reveal"><img src="img/author.jpg" alt="Ахметова Гулнур Кудасовна"></div>
    <div class="reveal">
      <span class="eyebrow">Автор</span>
      <h2 class="h-xl" style="margin:.3rem 0 0">Ахметова Гулнур Кудасовна</h2>
      <div class="titles"><span>Баспа ісі магистрі</span><span>Педагог-эксперт</span><span>Полиграфия оқытушысы</span></div>
      <p class="lead" style="color:var(--text)">14 жыл тәжірибесі бар полиграфия және баспа ісі саласының маманы. Өнертану ғылымдарының магистрі ретінде болашақ мамандарды даярлап, заманауи баспа технологияларын оқытады.</p>
      <p class="muted">«Принтмедиа технологиялар колледжінің» арнайы пәндер мұғалімі. Полиграфия саласы бойынша инженер-технолог, әл-Фараби атындағы Қазақ ұлттық университетінің магистрі. «Басуға дейінгі үрдіс: баспалық бағдарламалар» әдістемелік нұсқаулығының авторы (2026 ж.).</p>
    </div>
  </div>
  <div class="container cert-top">
    <div class="section-head reveal"><div><span class="eyebrow">Куәлік</span><h2 class="h-xl">Авторлықты растайтын куәлік</h2></div></div>
    <div class="cert-grid">
      <figure class="reveal cert"><img src="img/certificate.jpg" alt="Куәлік / Свидетельство №29" style="aspect-ratio:auto;object-fit:contain"><figcaption>Куәлік / Свидетельство, тіркеу нөмірі №29. Үлкейту үшін басыңыз.</figcaption></figure>
      <div class="card reveal">
        <div class="icon">🏅</div>
        <h3>Қалалық білім берудегі жаңа технологиялардың ғылыми-әдістемелік орталығы</h3>
        <p style="margin-bottom:1rem">Ахметова Гулнур Кудасовнаның «Басуға дейінгі үрдіс: баспалық бағдарламалар» тақырыбындағы әдістемелік нұсқаулықтың құрастырушы авторы екендігі расталды.</p>
        <div class="crit" style="grid-template-columns:repeat(2,1fr)">
          <div><b>03.02.2026</b>Берілген күні</div><div><b>№29</b>Тіркеу нөмірі</div>
          <div><b>№1</b>Хаттама</div><div><b>Сараптамалық</b>кеңес шешімі</div>
        </div>
      </div>
    </div>
  </div>
  <div class="container author-rest">
      <div class="grid g2" style="margin-top:2rem">
        <div><h3>Білімі мен тәжірибесі</h3>
          <div class="timeline">
            <div class="tl"><b>2007 – 2011</b><span>Қ.И. Сәтбаев атындағы ҚазҰТУ — Полиграфия</span></div>
            <div class="tl"><b>2011 – қазіргі уақыт</b><span>Алматы полиграфия колледжі — оқытушы</span></div>
            <div class="tl"><b>2017 – 2019</b><span>Әл-Фараби атындағы ҚазҰУ — Баспа ісі магистрі</span></div>
          </div></div>
        <div><h3>Ғылыми еңбектер мен жетістіктер</h3>
          <div class="timeline">
            <div class="tl"><b>2018</b><span>«Мәңгілік ел» ұлттық идеясы</span></div>
            <div class="tl"><b>2020</b><span>«Ұстаз — мектеп тірегі»</span></div>
            <div class="tl"><b>2026, 3 ақпан</b><span>«Басуға дейінгі үрдіс: баспалық бағдарламалар» әдістемелік нұсқаулығы</span></div>
          </div></div>
      </div>
      <h3 style="margin-top:1rem">Компьютерлік дағдылар</h3>
      <div class="skills">${['Microsoft Word', 'Microsoft Excel', 'CorelDRAW', 'Adobe Photoshop', 'Adobe InDesign'].map(s => `<span>💻 ${s}</span>`).join('')}</div>
      <h3 style="margin-top:1.6rem">Кәсіби дағдылар</h3>
      <div class="skills">${['Жобаларды басқару', 'Қоғаммен байланыс', 'Командалық жұмыс', 'Уақытты басқару', 'Басқарушылық қабілет', 'Тиімді коммуникация', 'Сын тұрғысынан ойлау', 'Цифрлық маркетинг'].map(s => `<span>${s}</span>`).join('')}</div>
      <h3 style="margin-top:1.6rem">Тілдер</h3>
      <div class="skills"><span>🇰🇿 Қазақ тілі</span><span>Орыс тілі</span><span>Ағылшын тілі</span></div>
  </div>
  <div class="container" style="margin-top:3rem">
    <figure class="reveal" style="max-width:900px;margin:3rem auto 0"><img src="img/book-cover.jpg" alt="«Басуға дейінгі үрдіс: баспалық бағдарламалар»" style="aspect-ratio:auto"><figcaption>«Басуға дейінгі үрдіс: баспалық бағдарламалар»</figcaption></figure>
  </div>
  </section>`;
},

contact() {
  return `${pageHead('Байланыс', 'Байланыс', 'Ресурс бойынша сұрақтар мен ұсыныстарыңызды жолдаңыз.')}
  <section class="section"><div class="container">
    <div class="grid g4">
      <a class="card contact-card reveal" href="tel:+77073790131"><div class="icon">📞</div><div><small>Телефон</small><b>+7 707 379 01 31</b></div></a>
      <a class="card contact-card reveal" href="https://wa.me/77073790131" target="_blank" rel="noopener"><div class="icon">💬</div><div><small>WhatsApp</small><b>Хабарлама жазу</b></div></a>
      <a class="card contact-card reveal" href="mailto:gulnura200190@gmail.com"><div class="icon">✉️</div><div><small>E-mail</small><b>gulnura200190@gmail.com</b></div></a>
      <div class="card contact-card reveal"><div class="icon">📍</div><div><small>Мекенжай</small><b>Алматы қ., Қазақстан</b></div></div>
    </div>
    <div class="grid g2" style="margin-top:2rem;align-items:start">
      <div class="card reveal">
        <h3>Кері байланыс</h3><p style="margin-bottom:1rem">Хатыңыз электрондық пошта бағдарламасы арқылы авторға жіберіледі.</p>
        <form class="fb" id="fb">
          <input name="name" placeholder="Аты-жөніңіз" required>
          <input name="group" placeholder="Топ / мекеме">
          <textarea name="msg" rows="5" placeholder="Хабарламаңыз..." required></textarea>
          <button class="btn btn-primary" type="submit">Жіберу →</button>
        </form>
      </div>
      <div class="card reveal" style="background:linear-gradient(140deg,var(--navy),var(--violet));color:#fff;border:0">
        <h3>Ахметова Гулнур Кудасовна</h3>
        <p style="color:#d6d8ff">«Принтмедиа технологиялар колледжі» КМҚК, арнайы пәндер мұғалімі. Баспа ісі магистрі, педагог-эксперт.</p>
        <img src="img/author.jpg" alt="" style="width:100%;max-height:300px;object-fit:cover;object-position:top;border-radius:14px;margin-top:1rem">
      </div>
    </div>
  </div></section>`;
},

notfound() { return `<section class="section"><div class="container empty"><h2>Бет табылмады</h2><a class="btn btn-primary" href="#/">Басты бетке</a></div></section>`; }
};

/* ───── Көмекші шаблондар ───── */
function catIcon(k) { return { theory: '📚', color: '🎨', ps: '🖼', id: '📰', cdr: '✒️', corr: '🔍' }[k] || '•'; }
function pageHead(crumb, title, sub) {
  return `<section class="hero" style="padding:3.2rem 0 3.4rem">
    <div class="scene"><div class="tunnel" style="width:min(520px,60vw);right:-6vw">${Array.from({ length: 5 }, (_, k) => `<i style="--k:${k}"></i>`).join('')}</div>
    <span class="tile" style="--s:44px;--c:#2fb4ac;top:20%;left:70%;--d:10s"></span><span class="tile" style="--s:30px;--c:#c9a43a;top:65%;left:62%;--d:8s;--r:20deg"></span></div>
    <div class="container" style="display:block"><div class="muted" style="font-size:.85rem;margin-bottom:.6rem"><a href="#/">Басты бет</a> / ${crumb}</div>
    <h1 class="h-xl" style="margin:0">${title}</h1>${sub ? `<p class="lead" style="margin:.8rem 0 0">${sub}</p>` : ''}</div></section>`;
}
function labCard(l) {
  const c = CATS[l.cat], d = store.done[l.id];
  return `<a class="card lab-card reveal" style="--c:${c.color}" href="#/lab/${l.id}">
    <div class="lab-top"><div class="lab-num"><small>Зертханалық жұмыс</small>№${l.id}</div>${d ? `<span class="done-badge">✓ ${d}%</span>` : ''}</div>
    <div class="lab-body"><span class="tag">${catIcon(l.cat)} ${c.name}</span><h3>${l.title}</h3>
    <div class="lab-meta"><span>⏱ ${l.hours} сағ · ${l.quiz.length} тест</span><span class="status ${d ? 'done' : ''}">${d ? 'Орындалды' : 'Бастау →'}</span></div></div></a>`;
}
function qBlock(q, i, name = 'q') {
  return `<div class="q" data-i="${i}"><h5>${i + 1}. ${q.q}</h5><div class="opts">${q.o.map((o, j) =>
    `<label class="opt" data-j="${j}"><input type="radio" name="${name}${i}" value="${j}"><span class="l">${LET[j]}</span><span>${esc(o)}</span></label>`).join('')}</div></div>`;
}

/* ───── Беттің интерактивтілігі ───── */
const after = {
  home() {
    $$('[data-count]').forEach(el => countUp(el));
    const scene = $('#scene'), cover = $('#cover');
    const hero = $('.hero');
    hero.addEventListener('mousemove', e => {
      const r = hero.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      $$('.tile', scene).forEach((t, i) => t.style.translate = `${x * (14 + i * 7)}px ${y * (14 + i * 7)}px`);
      if (cover) cover.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`;
    });
    hero.addEventListener('mouseleave', () => cover && (cover.style.transform = ''));
  },
  labs() {
    $('#chips').addEventListener('click', e => {
      const b = e.target.closest('.chip'); if (!b) return;
      location.hash = b.dataset.c === 'all' ? '#/labs' : `#/labs?c=${b.dataset.c}`;
    });
  },
  lab(q, id) {
    const l = LABS.find(x => x.id === +id); if (!l) return;
    // қадамдарды белгілеу
    $$('.steps li').forEach(li => li.onclick = () => {
      li.classList.toggle('ok'); const i = +li.dataset.i;
      const s = new Set(store.steps[l.id] || []); li.classList.contains('ok') ? s.add(i) : s.delete(i);
      store.steps[l.id] = [...s]; save();
    });
    // жауаптарды сақтау
    $$('textarea[data-k]').forEach(t => t.oninput = () => { store.ans ||= {}; store.ans[t.dataset.k] = t.value; save(); });
    // тест
    bindOpts($('#quizBox'));
    $('#checkBtn').onclick = () => {
      let right = 0, answered = 0;
      $$('#quizBox .q').forEach((qq, i) => {
        const sel = $('.opt.sel', qq); qq.classList.remove('right', 'wrong');
        $$('.opt', qq).forEach(o => o.classList.remove('correct', 'incorrect'));
        if (!sel) return; answered++;
        const ok = +sel.dataset.j === l.quiz[i].a;
        $$('.opt', qq)[l.quiz[i].a].classList.add('correct');
        if (ok) { right++; qq.classList.add('right'); } else { sel.classList.add('incorrect'); void qq.offsetWidth; qq.classList.add('wrong'); }
      });
      if (answered < l.quiz.length) { toast(`Барлық сұраққа жауап беріңіз (${answered}/${l.quiz.length})`); return; }
      const p = Math.round(right / l.quiz.length * 100);
      const mark = p >= 85 ? 5 : p >= 65 ? 4 : p >= 50 ? 3 : 2;
      $('#quizRes').innerHTML = `<div class="result"><div class="score">${p}%</div><div><b>${right} / ${l.quiz.length} дұрыс жауап · Баға: ${mark}</b><p class="muted mb0">${p >= 60 ? 'Жарайсыз! Зертханалық жұмыс «орындалды» деп белгіленді.' : 'Теорияны қайта қарап, тестті қайталап көріңіз (кемінде 60%).'}</p></div></div>`;
      if (p >= 60) { const first = !store.done[l.id]; store.done[l.id] = Math.max(p, store.done[l.id] || 0); save(); updateRing(); if (first) confetti(); }
    };
    $('#resetBtn').onclick = () => { $$('#quizBox .q').forEach(qq => { qq.classList.remove('right', 'wrong'); $$('.opt', qq).forEach(o => o.classList.remove('sel', 'correct', 'incorrect')); }); $('#quizRes').innerHTML = ''; };
    // мазмұн белсенділігі
    const links = $$('#toc a');
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-40% 0px -55% 0px' });
    $$('.block[id]').forEach(b => io.observe(b));
    links.forEach(a => a.onclick = e => { e.preventDefault(); document.getElementById(a.getAttribute('href').slice(1)).scrollIntoView({ behavior: 'smooth' }); });
  },
  test() { finalTest(); },
  glossary() {
    let letter = '';
    const render = () => {
      const q = $('#gq').value.trim().toLowerCase();
      const items = GL.filter(g => (!letter || g.t[0].toUpperCase() === letter) && (!q || (g.t + ' ' + g.d).toLowerCase().includes(q)));
      const hl = s => q ? esc(s).replace(new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), m => `<mark>${m}</mark>`) : esc(s);
      const cols = ['#5b55b8', '#2fb4ac', '#c9a43a', '#d6457a', '#2f8fd8'];
      $('#glist').innerHTML = items.length ? items.map((g, i) => `<div class="card term reveal in" style="--c:${cols[i % 5]}"><h3>${hl(g.t)}</h3><p>${hl(g.d)}</p></div>`).join('') : '<div class="empty">Ештеңе табылмады</div>';
      $('#gcount').textContent = `${items.length} термин`;
    };
    $('#gq').oninput = render;
    $('#letters').onclick = e => { const b = e.target.closest('button'); if (!b) return; letter = b.dataset.l; $$('#letters button').forEach(x => x.classList.toggle('on', x === b)); render(); };
    render();
  },
  contact() {
    $('#fb').onsubmit = e => {
      e.preventDefault(); const f = new FormData(e.target);
      const body = `${f.get('msg')}\n\n— ${f.get('name')}${f.get('group') ? ', ' + f.get('group') : ''}`;
      location.href = `mailto:gulnura200190@gmail.com?subject=${encodeURIComponent('ЦОР: Басуға дейінгі үрдіс')}&body=${encodeURIComponent(body)}`;
      toast('Пошта бағдарламасы ашылуда...');
    };
  }
};

function bindOpts(box) {
  box.addEventListener('click', e => {
    const o = e.target.closest('.opt'); if (!o) return;
    const q = o.closest('.q'); if (q.dataset.locked) return;
    $$('.opt', q).forEach(x => x.classList.remove('sel', 'correct', 'incorrect')); q.classList.remove('right', 'wrong');
    o.classList.add('sel');
  });
}

/* ───── Қорытынды тест (бір-бірден) ───── */
function finalTest() {
  const box = $('#ft'); let cur = 0, ans = new Array(FT.length).fill(null), finished = false;
  const draw = () => {
    const q = FT[cur];
    const dots = FT.map((_, i) => { let c = ''; if (finished) c = ans[i] === FT[i].a ? 'r' : 'w'; else if (ans[i] !== null) c = 'ans'; return `<button class="${c} ${i === cur ? 'cur' : ''}" data-i="${i}">${i + 1}</button>`; }).join('');
    const answered = ans.filter(a => a !== null).length;
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap"><span class="eyebrow">Сұрақ ${cur + 1} / ${FT.length}</span><span class="muted" style="font-size:.85rem">Жауап берілді: ${answered}</span></div>
      <div class="qbar"><i style="width:${(answered / FT.length) * 100}%"></i></div>
      <div class="qcard"><div class="q" style="border:0;padding:0"><h5 style="font-size:1.2rem">${esc(q.q)}</h5><div class="opts">${q.o.map((o, j) => {
        let cls = ans[cur] === j ? 'sel' : '';
        if (finished) { if (j === q.a) cls = 'correct'; else if (ans[cur] === j) cls = 'incorrect'; }
        return `<label class="opt ${cls}" data-j="${j}"><span class="l">${LET[j]}</span><span>${esc(o)}</span></label>`; }).join('')}</div></div></div>
      <div class="pager"><button class="btn btn-ghost" id="pv" ${cur === 0 ? 'disabled' : ''}>← Алдыңғы</button>
        ${cur < FT.length - 1 ? '<button class="btn btn-primary" id="nx">Келесі →</button>' : (finished ? '<button class="btn btn-primary" id="again">Қайта тапсыру</button>' : '<button class="btn btn-teal" id="fin">Аяқтау ✓</button>')}</div>
      <div class="qdots">${dots}</div><div id="ftRes"></div>`;
    $$('.opt', box).forEach(o => o.onclick = () => { if (finished) return; ans[cur] = +o.dataset.j; draw(); if (cur < FT.length - 1) setTimeout(() => { cur++; draw(); }, 280); });
    $('#pv', box).onclick = () => { cur--; draw(); };
    $('#nx', box) && ($('#nx', box).onclick = () => { cur++; draw(); });
    $('#fin', box) && ($('#fin', box).onclick = finish);
    $('#again', box) && ($('#again', box).onclick = () => { ans.fill(null); finished = false; cur = 0; draw(); });
    $$('.qdots button', box).forEach(b => b.onclick = () => { cur = +b.dataset.i; draw(); });
    if (finished) showRes();
  };
  const showRes = () => {
    const right = ans.filter((a, i) => a === FT[i].a).length, p = Math.round(right / FT.length * 100);
    const mark = p >= 85 ? 5 : p >= 65 ? 4 : p >= 50 ? 3 : 2;
    $('#ftRes', box).innerHTML = `<div class="result"><div class="score">${p}%</div><div><b>${right} / ${FT.length} дұрыс · Баға: ${mark}</b><p class="muted mb0">Нөмірлерді басып, әр сұрақтың дұрыс жауабын қараңыз.</p></div></div>`;
  };
  const finish = () => {
    const left = ans.filter(a => a === null).length;
    if (left && !confirm(`${left} сұраққа жауап берілмеген. Тестті аяқтау керек пе?`)) return;
    finished = true; store.final = Math.round(ans.filter((a, i) => a === FT[i].a).length / FT.length * 100); save();
    if (store.final >= 60) confetti(); draw();
  };
  draw();
}

/* ───── Анимациялар ───── */
function countUp(el) {
  const to = +el.dataset.count, t0 = performance.now(), dur = 1400;
  const step = t => { const k = Math.min(1, (t - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
let revealIO;
function reveal() {
  revealIO?.disconnect();
  revealIO = new IntersectionObserver(es => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); } }), { threshold: .12 });
  $$('.reveal:not(.in)').forEach((el, i) => { el.style.transitionDelay = `${(i % 6) * 70}ms`; revealIO.observe(el); });
}
function confetti() {
  const c = $('#confetti'), x = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight;
  const cols = ['#2f3a8f', '#6b5fc4', '#2fb4ac', '#c9a43a', '#b8b2ea'];
  const ps = Array.from({ length: 140 }, () => ({ x: innerWidth / 2, y: innerHeight * .35, vx: (Math.random() - .5) * 16, vy: Math.random() * -14 - 4, s: 6 + Math.random() * 8, r: Math.random() * 6, vr: (Math.random() - .5) * .3, c: cols[Math.random() * 5 | 0] }));
  let f = 0;
  (function loop() {
    x.clearRect(0, 0, c.width, c.height);
    ps.forEach(p => { p.vy += .4; p.x += p.vx; p.y += p.vy; p.r += p.vr; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c;
      x.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; x.lineTo(Math.cos(a) * p.s / 2, Math.sin(a) * p.s / 2); } x.fill(); x.restore(); });
    if (++f < 150) requestAnimationFrame(loop); else x.clearRect(0, 0, c.width, c.height);
  })();
}
// Суретті үлкейту
document.addEventListener('click', e => {
  const fig = e.target.closest('figure'); if (!fig) return;
  const img = $('img', fig), cap = $('figcaption', fig);
  const lb = document.createElement('div'); lb.className = 'lightbox';
  lb.innerHTML = `<div><img src="${img.src}" alt=""><p>${cap ? cap.textContent : ''}</p></div>`;
  lb.onclick = () => lb.remove(); document.body.appendChild(lb);
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') $('.lightbox')?.remove(); });
const totop = $('#totop');
addEventListener('scroll', () => totop.classList.toggle('show', scrollY > 600), { passive: true });
totop.onclick = () => scrollTo({ top: 0, behavior: 'smooth' });

/* ───── Маршрутизатор ───── */
function route() {
  const h = location.hash.replace(/^#\/?/, '');
  if (h && !h.includes('/') && document.getElementById(h)) return; // бет ішіндегі якорь
  const [path, qs] = h.split('?');
  const parts = path.split('/').filter(Boolean);
  const name = parts[0] || 'home';
  const q = new URLSearchParams(qs || '');
  const fn = views[name] || views.notfound;
  app.innerHTML = `<div class="view">${fn(q, parts[1])}</div>`;
  (after[name] || (() => {}))(q, parts[1]);
  $$('#menu a').forEach(a => a.classList.toggle('active', a.dataset.r === (name === 'lab' ? 'labs' : name)));
  $('#menu').classList.remove('open');
  scrollTo({ top: 0, behavior: 'instant' });
  reveal();
  const titles = { home: '', kirispe: 'Кіріспе', labs: 'Зертханалық жұмыстар', test: 'Тест', glossary: 'Глоссарий', qorytyndy: 'Қорытынды', author: 'Автор', contact: 'Байланыс', lab: `Зертханалық жұмыс №${parts[1]}` };
  document.title = (titles[name] ? titles[name] + ' — ' : '') + 'Басуға дейінгі үрдіс: баспалық бағдарламалар';
}
addEventListener('hashchange', route);
updateRing(); route();
})();
