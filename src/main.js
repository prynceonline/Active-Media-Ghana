import './styles.css';
import './homepage-upgrade.css';
import './media-showcase.css';
import './apple-inspired-homepage.css';
import './athletic-editorial-home.css';
import './mobile-usability.css';
import './premium-light-system.css';
import { initMediaHub, initPublicNews } from './media-hub.js';

const modules = [
  ['Newsroom','Verified reporting, editorial review and trusted publishing','01','news','#news'],
  ['Ghana TV','Live television, programmes and video','02','tv','#media-hub'],
  ['Radio & Audio','Radio, podcasts and audio stories','03','radio','#media-hub'],
  ['Ghana Cinema','Films, series and documentaries','04','cinema','#media-hub'],
  ['Studio','Production, creators and media assets','05','studio','./ecosystem.html'],
  ['Advertising','Campaigns, sponsors and business promotions','06','ads','./ecosystem.html']
];

const artwork = {
 news: `${import.meta.env.BASE_URL}media/news-editorial-template.svg`,
 tv: `${import.meta.env.BASE_URL}media/tv-broadcast-card.svg`,
 radio: `${import.meta.env.BASE_URL}media/podcast-audio-template.svg`,
 cinema: `${import.meta.env.BASE_URL}media/cinema-broadcast-card.svg`,
 studio: `${import.meta.env.BASE_URL}media/studio-production-template.svg`,
 ads: `${import.meta.env.BASE_URL}media/ad-campaign-template.svg`,
 sports: `${import.meta.env.BASE_URL}media/sports-highlight-template.svg`
};

const app = document.querySelector('#app');
function render(){
 app.innerHTML = `
 <div class="ghana-ribbon"><span class="flag-lockup"><img src="${import.meta.env.BASE_URL}media/ghana-flag.svg" alt="Ghana flag"> MADE IN GHANA</span><span>ACCRA · GHANA <i></i> STORIES WITHOUT BORDERS</span></div>
 <header class="header">
   <a class="brand" href="#" aria-label="MEDIA ACTIVE Ghana home"><span class="brand-icon">M</span><span>MEDIA <b>ACTIVE</b><small>GHANA</small></span></a>
   <nav class="desktop-nav" aria-label="Main navigation"><a href="#news">News</a><a href="#live">Watch & Listen</a><a href="#discover">Explore</a><a href="./ecosystem.html">Media Ecosystem</a><a href="#about">About</a></nav>
   <div class="header-actions"><button class="search-open" aria-label="Open site search" aria-haspopup="dialog">⌕</button><a class="login" href="./status.html">PLATFORM STATUS</a><button class="menu-toggle" aria-label="Open menu" aria-expanded="false">☰</button></div>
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
    <img class="hero-studio-graphic" src="${import.meta.env.BASE_URL}media/ghana-broadcast-studio.svg" alt="Illustration of a modern Ghanaian broadcast studio with cameras and Ghana's flag">
    <div class="broadcast-overlay"><span class="on-air"><i></i> MEDIA GHANA</span><b>THE GHANA<br>DESK</b><small>NEWS · CULTURE · LIVE</small></div>
    <div class="floating-card"><span class="mini-live">● ON AIR</span><b>Stories that move<br>a nation forward.</b><small>Accra, Ghana · Global audience</small></div>
   </div>
  </section>
  <div class="ticker ticker-upgraded"><span class="ticker-label"><img src="${import.meta.env.BASE_URL}media/ghana-flag.svg" alt=""> THE GHANA DESK</span><div><span>NEWS & CURRENT AFFAIRS</span><b>✦</b><span>SPORTS & CULTURE</span><b>✦</b><span>RADIO & LIVE TV</span><b>✦</b><span>FILM & ENTERTAINMENT</span></div></div>

  <section class="section news-section" id="news">
   <div class="section-heading"><div><div class="eyebrow">THE NEWSROOM</div><h2>Ghana in the <em>headlines.</em></h2><p>Stories published by the newsroom after editorial review. Every headline links back to its source when provided.</p></div><a class="text-link" href="./newsroom-desk.html">NEWSROOM STAFF DESK <span>↗</span></a></div>
   <div class="news-grid" id="news-grid"><div class="mh-empty">Loading verified newsroom stories…</div></div>
  </section>

  <section class="broadcast-section" id="live">
   <div class="section broadcast-heading"><div><div class="eyebrow">WATCH · LISTEN · EXPERIENCE</div><h2>Ghana is <em>on air.</em></h2><p>Your front door to live television, radio, video and cinema. Select a destination to explore its catalogue.</p></div><a class="btn primary" href="#media-hub">Open media player <span>↗</span></a></div>
   <div class="broadcast-cards">
    <a class="broadcast-card tv-card" href="#media-hub"><img src="${import.meta.env.BASE_URL}media/tv-broadcast-card.svg" alt="TV broadcast camera graphic"><span class="broadcast-label">TELEVISION</span><b>Ghana TV</b><small>Channels · Programmes · Live video</small><span class="card-arrow">↗</span></a>
    <a class="broadcast-card radio-card" href="#media-hub"><img src="${import.meta.env.BASE_URL}media/radio-broadcast-card.svg" alt="Radio microphone and soundwave graphic"><span class="broadcast-label">RADIO & AUDIO</span><b>Listen in</b><small>Radio · Podcasts · Audio stories</small><span class="card-arrow">↗</span></a>
    <a class="broadcast-card cinema-card" href="#media-hub"><img src="${import.meta.env.BASE_URL}media/cinema-broadcast-card.svg" alt="Cinema screen and film graphic"><span class="broadcast-label">CINEMA</span><b>Ghana Cinema</b><small>Films · Series · Documentaries</small><span class="card-arrow">↗</span></a>
    <a class="broadcast-card sports-card" href="#media-hub"><img src="${artwork.sports}" alt="Sports broadcast and match day graphic"><span class="broadcast-label">SPORTS</span><b>Sports Live</b><small>Football · Highlights · Analysis</small><span class="card-arrow">↗</span></a>
   </div>
   <p class="demo-note light-note">Live channels appear only after a broadcaster stream is verified, approved and rights-cleared. No placeholder stream is presented as live.</p>
  </section>

  <section class="section discover-section" id="discover"><div class="section-heading"><div><div class="eyebrow">THE MEDIA ECOSYSTEM</div><h2>One network.<br><em>Every media experience.</em></h2><p>Tools and services designed for audiences, journalists, creators and media organisations.</p></div></div>
   <div class="service-grid">${modules.map(m=>`<a class="service-card" href="${m[4]}"><div class="service-art"><img src="${artwork[m[3]]}" alt="" loading="lazy"></div><span class="service-number">${m[2]}</span><span class="service-arrow">↗</span><h3>${m[0]}</h3><p>${m[1]}</p></a>`).join('')}</div>
  </section>
  <section class="ghana-banner" id="about"><div class="ghana-emblem"><img src="${import.meta.env.BASE_URL}media/ghana-flag.svg" alt="Flag of Ghana"></div><div><div class="eyebrow">PROUDLY GHANAIAN · OPEN TO THE WORLD</div><h2>Our stories.<br><em>Our stage.</em></h2><p>Built around Ghanaian audiences, creators and media organisations — with accessible design, trusted publishing and open technology.</p></div><div class="banner-side"><span>GHANA FIRST</span><b>ACCRA · GHANA</b><span>NEWS / CULTURE / IDEAS</span></div></section>
 </main>
 <footer><a class="brand footer-brand" href="#"><span class="brand-icon">M</span><span>MEDIA <b>ACTIVE</b><small>GHANA</small></span></a><p>Ghana's stories. One connected platform.</p><span>© 2026 MEDIA ACTIVE GHANA</span></footer>
 <div class="search-panel" role="dialog" aria-modal="true" aria-label="Search MEDIA ACTIVE" hidden><div class="search-box"><button class="search-close" aria-label="Close search">×</button><label for="site-search">SEARCH MEDIA ACTIVE</label><input id="site-search" type="search" placeholder="Search news, radio, TV, cinema..." autocomplete="off" /><p id="search-help">Search loaded newsroom stories and approved media catalogue items.</p></div></div>
 <div class="toast" role="status" aria-live="polite"></div>
 `;
 const panel=app.querySelector('.search-panel');
 const searchInput=app.querySelector('#site-search');
 const openSearch=app.querySelector('.search-open');
 const closeSearch=app.querySelector('.search-close');
 const menuToggle=app.querySelector('.menu-toggle');
 const nav=app.querySelector('.desktop-nav');
 const close=()=>{panel.hidden=true;openSearch.focus()};
 openSearch.onclick=()=>{panel.hidden=false;searchInput.focus()};
 closeSearch.onclick=close;
 panel.onclick=e=>{if(e.target===panel)close()};
 menuToggle.onclick=()=>{const expanded=menuToggle.getAttribute('aria-expanded')==='true';menuToggle.setAttribute('aria-expanded',String(!expanded));nav.classList.toggle('nav-open',!expanded)};
 nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{nav.classList.remove('nav-open');menuToggle.setAttribute('aria-expanded','false')}));
 searchInput.addEventListener('input',()=>{
   const query=searchInput.value.trim().toLocaleLowerCase();
   const cards=[...app.querySelectorAll('.news-card, .mh-card')];
   let matches=0;
   cards.forEach(card=>{const found=!query||card.textContent.toLocaleLowerCase().includes(query);card.hidden=!found;if(found)matches++});
   app.querySelector('#search-help').textContent=query ? (cards.length ? `${matches} matching item${matches===1?'':'s'} in the loaded newsroom and media catalogue.` : 'Media catalogue is still loading. Try again in a moment.') : 'Search loaded newsroom stories and approved media catalogue items.';
 });
 searchInput.addEventListener('keydown',e=>{if(e.key==='Escape')close();if(e.key==='Enter'){const first=app.querySelector('.news-card:not([hidden]), .mh-card:not([hidden])');if(first){close();first.scrollIntoView({behavior:'smooth',block:'center'})}}});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)close()},{once:false});
}
render();
initMediaHub(app);
initPublicNews(app);
