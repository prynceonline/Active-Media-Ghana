import './styles.css';
import './homepage-upgrade.css';
import { initMediaHub, initPublicNews } from './media-hub.js';

const modules = [
  ['Newsroom','Verified reporting, editorial review and trusted publishing','01','news'],
  ['Ghana TV','Live television, programmes and video','02','tv'],
  ['Radio & Audio','Radio, podcasts and audio stories','03','radio'],
  ['Ghana Cinema','Films, series and documentaries','04','cinema'],
  ['Studio','Production, creators and media assets','05','studio'],
  ['Advertising','Campaigns, sponsors and business promotions','06','ads']
];

const app = document.querySelector('#app');
function render(){
 app.innerHTML = `
 <div class="ghana-ribbon"><span class="flag-lockup"><img src="/media/ghana-flag.svg" alt="Ghana flag"> MADE IN GHANA</span><span>ACCRA · GHANA <i></i> STORIES WITHOUT BORDERS</span></div>
 <header class="header">
   <a class="brand" href="#" aria-label="MEDIA ACTIVE Ghana home"><span class="brand-icon">M</span><span>MEDIA <b>ACTIVE</b><small>GHANA</small></span></a>
   <nav class="desktop-nav" aria-label="Main navigation"><a href="#news">News</a><a href="#live">Watch & Listen</a><a href="#discover">Explore</a><a href="./ecosystem.html">Media Ecosystem</a><a href="#about">About</a></nav>
   <div class="header-actions"><button class="search-open" aria-label="Search">⌕</button><a class="login" href="#admin">SIGN IN</a><button class="menu-toggle" aria-label="Open menu">☰</button></div>
 </header>
 <main>
  <section class="hero hero-upgraded">
   <div class="hero-copy">
    <div class="overline"><span class="pulse"></span> GHANA'S CONNECTED MEDIA NETWORK</div>
    <h1>The voice of Ghana.<br><em>Seen. Heard. Shared.</em></h1>
    <p>One home for Ghanaian news, television, radio, cinema and creative voices. Made for audiences at home and across the world.</p>
    <div class="hero-buttons"><a class="btn primary" href="#news">Explore the newsroom <span>↗</span></a><a class="btn ghost" href="#live"><span class="play">▶</span> Watch & listen</a></div>
    <div class="hero-proof"><span><b>GHANA FIRST</b> Local stories, global reach</span><span class="proof-divider"></span><span><b>ONE MEDIA HOME</b> News · TV · Radio · Film</span></div>
   </div>
   <div class="hero-art hero-broadcast-art">
    <img class="hero-studio-graphic" src="/media/ghana-broadcast-studio.svg" alt="Illustration of a modern Ghanaian broadcast studio with cameras and Ghana's flag">
    <div class="broadcast-overlay"><span class="on-air"><i></i> MEDIA GHANA</span><b>THE GHANA<br>DESK</b><small>NEWS · CULTURE · LIVE</small></div>
    <div class="floating-card"><span class="mini-live">● ON AIR</span><b>Stories that move<br>a nation forward.</b><small>Accra, Ghana · Global audience</small></div>
   </div>
  </section>
  <div class="ticker ticker-upgraded"><span class="ticker-label"><img src="/media/ghana-flag.svg" alt=""> THE GHANA DESK</span><div><span>NEWS & CURRENT AFFAIRS</span><b>✦</b><span>SPORTS & CULTURE</span><b>✦</b><span>RADIO & LIVE TV</span><b>✦</b><span>FILM & ENTERTAINMENT</span></div></div>

  <section class="section news-section" id="news">
   <div class="section-heading"><div><div class="eyebrow">THE NEWSROOM</div><h2>Ghana in the <em>headlines.</em></h2><p>Stories published by the newsroom after editorial review. Every headline links back to its source when provided.</p></div><a class="text-link" href="./ecosystem.html">OPEN NEWSROOM <span>↗</span></a></div>
   <div class="news-grid" id="news-grid"><div class="mh-empty">Loading verified newsroom stories…</div></div>
  </section>

  <section class="broadcast-section" id="live">
   <div class="section broadcast-heading"><div><div class="eyebrow">WATCH · LISTEN · EXPERIENCE</div><h2>Ghana is <em>on air.</em></h2><p>Your front door to live television, radio, video and cinema. Select a destination to explore its catalogue.</p></div><a class="btn primary" href="#media-hub">Open media player <span>↗</span></a></div>
   <div class="broadcast-cards">
    <a class="broadcast-card tv-card" href="#media-hub"><img src="/media/tv-broadcast-card.svg" alt="TV broadcast camera graphic"><span class="broadcast-label">TELEVISION</span><b>Ghana TV</b><small>Channels · Programmes · Live video</small><span class="card-arrow">↗</span></a>
    <a class="broadcast-card radio-card" href="#media-hub"><img src="/media/radio-broadcast-card.svg" alt="Radio microphone and soundwave graphic"><span class="broadcast-label">RADIO & AUDIO</span><b>Listen in</b><small>Radio · Podcasts · Audio stories</small><span class="card-arrow">↗</span></a>
    <a class="broadcast-card cinema-card" href="#media-hub"><img src="/media/cinema-broadcast-card.svg" alt="Cinema screen and film graphic"><span class="broadcast-label">CINEMA</span><b>Ghana Cinema</b><small>Films · Series · Documentaries</small><span class="card-arrow">↗</span></a>
   </div>
   <p class="demo-note light-note">Live channels appear only after a broadcaster stream is verified, approved and rights-cleared. No placeholder stream is presented as live.</p>
  </section>

  <section class="section discover-section" id="discover"><div class="section-heading"><div><div class="eyebrow">THE MEDIA ECOSYSTEM</div><h2>One network.<br><em>Every media experience.</em></h2><p>Tools and services designed for audiences, journalists, creators and media organisations.</p></div></div>
   <div class="service-grid">${modules.map(m=>`<a class="service-card" href="#about"><span class="service-number">${m[2]}</span><span class="service-arrow">↗</span><h3>${m[0]}</h3><p>${m[1]}</p></a>`).join('')}</div>
  </section>
  <section class="ghana-banner" id="about"><div class="ghana-emblem"><img src="/media/ghana-flag.svg" alt="Flag of Ghana"></div><div><div class="eyebrow">PROUDLY GHANAIAN · OPEN TO THE WORLD</div><h2>Our stories.<br><em>Our stage.</em></h2><p>Built around Ghanaian audiences, creators and media organisations — with accessible design, trusted publishing and open technology.</p></div><div class="banner-side"><span>GHANA FIRST</span><b>ACCRA · GHANA</b><span>NEWS / CULTURE / IDEAS</span></div></section>
 </main>
 <footer><a class="brand footer-brand" href="#"><span class="brand-icon">M</span><span>MEDIA <b>ACTIVE</b><small>GHANA</small></span></a><p>Ghana's stories. One connected platform.</p><span>© 2026 MEDIA ACTIVE GHANA</span></footer>
 <div class="search-panel" hidden><div class="search-box"><button class="search-close">×</button><label for="site-search">SEARCH MEDIA ACTIVE</label><input id="site-search" placeholder="Search news, radio, TV, cinema..." /><p>Search across the MEDIA GHANA ecosystem.</p></div></div>
 <div class="toast" role="status" aria-live="polite"></div>
 `;
 const panel=app.querySelector('.search-panel');
 app.querySelector('.search-open').onclick=()=>{panel.hidden=false;app.querySelector('#site-search').focus()};
 app.querySelector('.search-close').onclick=()=>panel.hidden=true;
 panel.onclick=e=>{if(e.target===panel)panel.hidden=true};
 app.querySelector('.menu-toggle').onclick=()=>app.querySelector('.desktop-nav').classList.toggle('nav-open');
}
render();
initMediaHub(app);
initPublicNews(app);
