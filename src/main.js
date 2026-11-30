import './styles.css';
import { initMediaHub } from './media-hub.js';

const news = [
  {tag:'NATIONAL',time:'12 min ago',title:'Ghana’s digital future: innovation, skills and opportunity',summary:'A closer look at the ideas and people shaping Ghana’s next chapter.',tone:'gold',symbol:'GH'},
  {tag:'BUSINESS',time:'35 min ago',title:'Local enterprise and the changing face of Ghanaian business',summary:'Stories from entrepreneurs, markets and growing industries.',tone:'green',symbol:'₵'},
  {tag:'CULTURE',time:'1 hr ago',title:'The sound, stories and creative energy of Ghana',summary:'Celebrating the artists and communities moving culture forward.',tone:'purple',symbol:'✦'}
];
const stations = [
  {name:'Ghana Radio',type:'RADIO • GHANA',frequency:'Online station',color:'orange'},
  {name:'Prynce News Live',type:'LIVE VIDEO',frequency:'Studio channel',color:'red'},
  {name:'Ghana Culture',type:'AUDIO • CULTURE',frequency:'Featured programmes',color:'violet'}
];
const modules = [
  ['Newsroom','Reporting, editorial review and trusted publishing','01'],
  ['Ghana TV','Channels, programmes and live video','02'],
  ['Radio & Audio','Stations, schedules and podcasts','03'],
  ['Ghana Cinema','Films, series and documentaries','04'],
  ['Studio','Production projects and media assets','05'],
  ['Advertising','Campaigns, sponsors and business promotions','06']
];

const app=document.querySelector('#app');
function render(){
 app.innerHTML=`
 <header class="header">
   <a class="brand" href="#"><span class="brand-icon">M</span><span>MEDIA <b>ACTIVE</b><small>GHANA</small></span></a>
   <nav class="desktop-nav"><a href="#news">News</a><a href="#live">TV & Radio</a><a href="#discover">Discover</a><a href="#about">About</a></nav>
   <div class="header-actions"><button class="search-open" aria-label="Search">⌕</button><a class="login" href="#admin">SIGN IN</a><button class="menu-toggle" aria-label="Open menu">☰</button></div>
 </header>
 <main>
  <section class="hero">
   <div class="hero-copy">
    <div class="overline"><span class="pulse"></span> GHANA'S CONNECTED MEDIA PLATFORM</div>
    <h1>Every Ghanaian story.<br><em>One powerful stage.</em></h1>
    <p>News, television, radio, cinema and creativity — discover the voices, ideas and moments shaping Ghana.</p>
    <div class="hero-buttons"><a class="btn primary" href="#discover">Explore MEDIA ACTIVE <span>↗</span></a><a class="btn ghost" href="#live"><span class="play">▶</span> Explore live media</a></div>
    <div class="hero-proof"><span><b>GHANA FIRST</b> Local stories, national reach</span><span class="proof-divider"></span><span><b>ONE PLATFORM</b> Every media experience</span></div>
   </div>
   <div class="hero-art">
    <div class="art-glow"></div><div class="art-main"><div class="art-top"><span>MEDIA ACTIVE / GH</span><span class="live-tag">● ON AIR</span></div><div class="art-center"><div class="signal">M</div><div class="soundwave"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><strong>GHANA, IN FOCUS.</strong><small>NEWS • CULTURE • ENTERTAINMENT</small></div><div class="art-bottom"><span>ACCRA, GHANA</span><span>01 / 06</span></div></div>
    <div class="floating-card"><span class="mini-live">● LIVE</span><b>Broadcasting<br>the Ghanaian story</b><small>One connected destination</small></div>
   </div>
  </section>
  <div class="ticker"><span class="ticker-label">THE GHANA DESK</span><div><span>NEWS & CURRENT AFFAIRS</span><b>✦</b><span>SPORTS & CULTURE</span><b>✦</b><span>RADIO & LIVE TV</span><b>✦</b><span>FILM & ENTERTAINMENT</span></div></div>
  <section class="section news-section" id="news">
   <div class="section-heading"><div><div class="eyebrow">THE LATEST</div><h2>Stories from <em>Ghana.</em></h2><p>Explore the conversations, people and events that matter.</p></div><a class="text-link" href="#news">VIEW NEWSROOM <span>↗</span></a></div>
   <div class="news-grid">${news.map((n,i)=>`<article class="news-card"><div class="news-visual ${n.tone}"><span class="visual-mark">${n.symbol}</span><span class="visual-index">GH / 0${i+1}</span><span class="visual-label">MEDIA ACTIVE</span></div><div class="news-meta"><b>${n.tag}</b><span>${n.time}</span></div><h3>${n.title}</h3><p>${n.summary}</p><a class="read-link" href="#news">Explore story <span>↗</span></a></article>`).join('')}</div>
   <p class="demo-note">Editorial preview cards — live newsroom publishing and verified reporting are being built.</p>
  </section>
  <section class="live-section" id="live"><div class="section dark-heading"><div><div class="eyebrow">TUNE IN / WATCH NOW</div><h2>Ghana is <em>on air.</em></h2><p>One home for live video, radio and audio experiences.</p></div><span class="coming">MEDIA SERVICES IN DEVELOPMENT</span></div>
   <div class="station-grid">${stations.map((s,i)=>`<article class="station-card ${s.color}"><div class="station-art"><span class="station-number">0${i+1}</span><span class="station-symbol">${i===0?'◖':i===1?'▶':'♫'}</span><span class="station-orbit"></span></div><div class="station-info"><small>${s.type}</small><h3>${s.name}</h3><p>${s.frequency}</p><button class="station-button" data-station="${s.name}">Explore service <span>↗</span></button></div></article>`).join('')}</div>
   <p class="demo-note light-note">These are service previews, not active broadcast streams. Station connections will appear after deployment and rights checks.</p>
  </section>
  <section class="section discover-section" id="discover"><div class="section-heading"><div><div class="eyebrow">THE MEDIA ECOSYSTEM</div><h2>More than media.<br><em>A whole ecosystem.</em></h2><p>Explore the services being brought together for Ghana.</p></div></div>
   <div class="service-grid">${modules.map(m=>`<a class="service-card" href="#about"><span class="service-number">${m[2]}</span><span class="service-arrow">↗</span><h3>${m[0]}</h3><p>${m[1]}</p></a>`).join('')}</div>
  </section>
  <section class="ghana-banner" id="about"><div class="ghana-emblem">GH</div><div><div class="eyebrow">BUILT WITH GHANA IN MIND</div><h2>Local voices.<br><em>Big possibilities.</em></h2><p>Designed around Ghanaian audiences, creators and media organisations — with a mobile-first experience and a commitment to open technology.</p></div><div class="banner-side"><span>GHANA FIRST</span><b>ACCRA · GHANA</b><span>NEWS / CULTURE / IDEAS</span></div></section>
 </main>
 <footer><a class="brand footer-brand" href="#"><span class="brand-icon">M</span><span>MEDIA <b>ACTIVE</b><small>GHANA</small></span></a><p>Ghana's stories. One connected platform.</p><span>© 2026 MEDIA ACTIVE GHANA</span></footer>
 <div class="search-panel" hidden><div class="search-box"><button class="search-close">×</button><label for="site-search">SEARCH MEDIA ACTIVE</label><input id="site-search" placeholder="Search news, radio, TV, cinema..." /><p>Search experience will connect to live content as modules come online.</p></div></div>
 <div class="toast" role="status" aria-live="polite"></div>
 `;
 const panel=app.querySelector('.search-panel');
 app.querySelector('.search-open').onclick=()=>{panel.hidden=false;app.querySelector('#site-search').focus()};
 app.querySelector('.search-close').onclick=()=>panel.hidden=true;
 panel.onclick=e=>{if(e.target===panel)panel.hidden=true};
 app.querySelector('.menu-toggle').onclick=()=>app.querySelector('.desktop-nav').classList.toggle('nav-open');
 app.querySelectorAll('[data-station]').forEach(b=>b.onclick=()=>{const t=app.querySelector('.toast');t.textContent=b.dataset.station+' is being prepared for live connection.';t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2800)});
}
render();
initMediaHub(app);
