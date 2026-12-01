import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import Hls from 'https://esm.sh/hls.js@1.6.15';
const supabase=createClient('https://mftbsztcfxydadcyedup.supabase.co','sb_publishable_Y-rEfN-1YmFYw1bjWz_3Ng_nHjHc5wV');
const root=document.querySelector('#media-player');if(root){const grid=root.querySelector('#catalogue'),status=root.querySelector('#catalogue-status'),stage=root.querySelector('#player-stage'),title=root.querySelector('#playing-title'),state=root.querySelector('#playing-state');let items=[],hls=null;
const safe=value=>{try{const u=new URL(value);return u.protocol==='https:'?u.href:''}catch{return ''}};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const specs=[{table:'tv_channels',kind:'tv',title:'name',sub:'category',url:'stream_url',cols:'id,name,category,stream_url,status,rights_confirmed'},{table:'radio_stations',kind:'radio',title:'name',sub:'genre',url:'stream_url',cols:'id,name,genre,stream_url,status,rights_confirmed'},{table:'cinema_titles',kind:'cinema',title:'title',sub:'synopsis',url:'content_url',cols:'id,title,synopsis,content_url,content_rating,status,rights_confirmed'},{table:'live_streams',kind:'tv',title:'title',sub:'provider',url:'playback_url',cols:'id,title,description,playback_url,provider,status',live:true}];
async function load(){const responses=await Promise.all(specs.map(async s=>{let q=supabase.from(s.table).select(s.cols).limit(100);q=s.live?q.eq('status','live'):q.eq('status','published').eq('rights_confirmed',true);const {data,error}=await q;return {s,data,error}}));const errors=responses.filter(x=>x.error);items=responses.flatMap(({s,data})=>(data||[]).map(row=>({id:`${s.table}-${row.id}`,kind:s.kind,name:row[s.title],sub:row[s.sub]||row.description||'ACTIVE MEDIA GHANA',url:safe(row[s.url]),live:!!s.live})).filter(x=>x.name&&x.url));render();status.textContent=errors.length?'Some catalogue sources are unavailable. Check public-read policies and Supabase RLS.':items.length?`${items.length} approved media item(s) available.`:'No approved media is published yet. The player is ready; approved station and film records will appear here.';status.dataset.state=errors.length?'warning':'ok'}
function render(){const filter=root.querySelector('[data-filter].active')?.dataset.filter||'all';const list=items.filter(x=>(filter==='all'||x.kind===filter));grid.innerHTML=list.length?list.map(x=>`<article class="player-card"><div class="player-card-art"><span>${x.kind==='tv'?'TV':x.kind==='radio'?'RADIO':'FILM'}</span><b>${esc(x.name.slice(0,1).toUpperCase())}</b>${x.live?'<i>LIVE</i>':''}</div><div><small>${esc(x.kind.toUpperCase())}</small><h3>${esc(x.name)}</h3><p>${esc(x.sub)}</p><button data-play="${esc(x.id)}">${x.kind==='radio'?'LISTEN':'PLAY'} ▶</button></div></article>`).join(''):'<div class="player-empty">No approved items in this category yet. New records must pass editorial and rights approval before appearing here.</div>';grid.querySelectorAll('[data-play]').forEach(b=>b.addEventListener('click',()=>play(items.find(x=>x.id===b.dataset.play))))}
function stop(){if(hls){hls.destroy();hls=null}const old=stage.querySelector('video,audio');if(old){old.pause();old.removeAttribute('src');old.load()}stage.innerHTML=''}
async function play(item){if(!item)return;stop();title.textContent=item.name;state.textContent='LOADING';const audio=item.kind==='radio'||/\.(mp3|aac|ogg|opus|m4a)(\?|$)/i.test(item.url);const media=document.createElement(audio?'audio':'video');media.controls=true;media.autoplay=true;media.playsInline=true;media.preload='metadata';stage.append(media);if(/\.m3u8(\?|$)/i.test(item.url)&&Hls.isSupported()){hls=new Hls({enableWorker:true,lowLatencyMode:true,backBufferLength:30});hls.loadSource(item.url);hls.attachMedia(media);hls.on(Hls.Events.MANIFEST_PARSED,()=>{state.textContent='STREAM READY';media.play().catch(()=>state.textContent='PRESS PLAY')});hls.on(Hls.Events.ERROR,(_,d)=>{if(d.fatal)state.textContent='STREAM UNAVAILABLE'});}else{media.src=item.url;media.addEventListener('loadedmetadata',()=>state.textContent='READY',{once:true});media.addEventListener('error',()=>state.textContent='PLAYBACK ERROR — check stream URL / CORS',{once:true});media.play().catch(()=>state.textContent='PRESS PLAY')}stage.scrollIntoView({behavior:'smooth',block:'center'})}
root.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{root.querySelectorAll('[data-filter]').forEach(x=>x.classList.remove('active'));b.classList.add('active');render()}));load().catch(e=>{status.textContent=`Catalogue connection failed: ${e.message}`;status.dataset.state='warning';grid.innerHTML='<div class="player-empty">The catalogue could not be reached. Please try again later.</div>'});window.addEventListener('beforeunload',()=>hls?.destroy())}


/* Verified broadcaster-owned destinations: outbound links only, never rebroadcast streams. */
(async () => {
  if (!root || !["tv", "radio"].includes(document.body.dataset.division)) return;
  const catalogue = root.querySelector("#catalogue");
  if (!catalogue) return;
  const section = document.createElement("section");
  section.className = "official-station-directory";
  section.innerHTML = '<div class="directory-heading"><div><small>VERIFIED BROADCASTER DESTINATIONS</small><h2>Ghana stations</h2></div><span id="official-directory-count">Loading official links…</span></div><p class="directory-note">Open each station on its broadcaster’s own website. These links do not host, embed or rebroadcast the station signal.</p><div class="official-directory-grid" id="official-directory-grid"><div class="player-empty">Loading verified destinations…</div></div>';
  catalogue.insertAdjacentElement("afterend", section);
  const host = section.querySelector("#official-directory-grid");
  const count = section.querySelector("#official-directory-count");
  const escapeText = value => String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  const safeHttps = value => {
    try { const url = new URL(value); return url.protocol === "https:" ? url.href : ""; }
    catch { return ""; }
  };
  try {
    const { data, error } = await supabase.rpc("get_public_station_directory");
    if (error) throw error;
    const kind = document.body.dataset.division;
    const entries = (data || []).filter(row => row.media_type === kind && row.station_name && safeHttps(row.official_listen_url));
    count.textContent = entries.length + " verified official links";
    host.innerHTML = entries.length ? entries.map(row => {
      const details = [row.frequency, row.region].filter(Boolean).map(escapeText).join(" · ");
      return '<article class="official-station-card"><small>' + (kind === "tv" ? "TELEVISION" : "RADIO") + ' · OFFICIAL LINK VERIFIED</small><h3>' + escapeText(row.station_name) + '</h3><p>' + escapeText(row.broadcaster_group || "Ghana broadcaster") + (details ? " · " + details : "") + '</p><a href="' + escapeText(safeHttps(row.official_listen_url)) + '" target="_blank" rel="noopener noreferrer">OPEN OFFICIAL PLAYER ↗</a></article>';
    }).join("") : '<div class="player-empty">No verified official station destinations are available in this category yet.</div>';
  } catch (error) {
    count.textContent = "Directory unavailable";
    host.innerHTML = '<div class="player-empty">Official station links could not be loaded. Please try again later.</div>';
    console.error("Official station directory:", error);
  }
})();
