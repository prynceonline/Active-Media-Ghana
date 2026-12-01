import { createClient } from '@supabase/supabase-js';
import Hls from 'hls.js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://mftbsztcfxydadcyedup.supabase.co';
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_Y-rEfN-1YmFYw1bjWz_3Ng_nHjHc5wV';
const PEERTUBE_URL = (import.meta.env.VITE_PEERTUBE_URL || window.MEDIA_GHANA_CONFIG?.peertubeUrl || '').replace(/\/$/, '');
const PEERTUBE_APPROVED_VIDEO_IDS = new Set(String(import.meta.env.VITE_PEERTUBE_VIDEO_IDS || window.MEDIA_GHANA_CONFIG?.peertubeApprovedVideoIds || '').split(',').map(value => value.trim()).filter(Boolean));
const AZURACAST_URL = (import.meta.env.VITE_AZURACAST_URL || window.MEDIA_GHANA_CONFIG?.azuracastUrl || '').replace(/\/$/, '');
const AZURACAST_STATION_IDS = String(import.meta.env.VITE_AZURACAST_STATION_IDS || window.MEDIA_GHANA_CONFIG?.azuracastStationIds || '').split(',').map(value => value.trim()).filter(Boolean);
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));
const safeURL = value => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || (url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname)) ? url.href : '';
  } catch { return ''; }
};
const approved = row => String(row.status || '').toLowerCase() === 'published' && row.rights_confirmed === true;
const mediaKind = (url, type) => {
  const lower = String(url).toLowerCase().split('?')[0];
  if (lower.endsWith('.m3u8')) return 'hls';
  if (type === 'radio') return 'audio';
  if (/\.(mp3|aac|ogg|opus|m4a)$/.test(lower)) return 'audio';
  if (/\.(mp4|m4v|webm|mov)$/.test(lower)) return 'video';
  return type === 'cinema' ? 'video' : 'hls';
};

const TEMPLATE_IMAGES = {
  tv: `${import.meta.env.BASE_URL}media/tv-broadcast-card.svg`,
  radio: `${import.meta.env.BASE_URL}media/podcast-audio-template.svg`,
  cinema: `${import.meta.env.BASE_URL}media/cinema-broadcast-card.svg`,
  peertube: `${import.meta.env.BASE_URL}media/studio-production-template.svg`
};
const resolveAssetImage = asset => {
  if (!asset || asset.visibility !== 'public') return '';
  const metadata = asset.metadata || {};
  const direct = safeURL(metadata.public_url || metadata.image_url || metadata.thumbnail_url || metadata.url);
  if (direct) return direct;
  const bucket = metadata.bucket || metadata.bucket_name;
  if (bucket && asset.storage_path) {
    return safeURL(supabase.storage.from(bucket).getPublicUrl(asset.storage_path).data?.publicUrl);
  }
  return '';
};

function cardMarkup(item) {
  const category = escapeHTML(item.category || item.kindLabel || item.kind.toUpperCase());
  const title = escapeHTML(item.title);
  const subtitle = escapeHTML(item.subtitle || 'MEDIA GHANA');
  const id = escapeHTML(item.id);
  const image = safeURL(item.image) || TEMPLATE_IMAGES[item.kind] || TEMPLATE_IMAGES.tv;
  return `
    <article class="mh-card" data-category="${escapeHTML(item.kind)}">
      <div class="mh-card-art">
        <img class="mh-thumb-image" src="${escapeHTML(image)}" alt="" loading="lazy" referrerpolicy="no-referrer">
        <span class="mh-card-kind">${category}</span>
        <span class="mh-thumb-play" aria-hidden="true">▶</span>
      </div>
      <div class="mh-card-body">
        <h3>${title}</h3><p>${subtitle}</p>
        <button class="mh-play" type="button" data-play-id="${id}">Play now <span>▶</span></button>
      </div>
    </article>`;
}

// Official listening destinations discovered on the broadcasters' own live pages.
// These links open the broadcaster's own player; they are NOT treated as in-app streams.
const OFFICIAL_BROADCASTER_LINKS = [
  { group: 'MULTIMEDIA GROUP', kind: 'RADIO', name: 'Joy FM', url: 'https://www.myjoyonline.com/media/joy-fm-live/' },
  { group: 'MULTIMEDIA GROUP', kind: 'RADIO', name: 'Adom FM', url: 'https://www.myjoyonline.com/media/adom-fm-live/' },
  { group: 'MULTIMEDIA GROUP', kind: 'RADIO', name: 'Hitz FM', url: 'https://www.myjoyonline.com/media/hitz-fm-live/' },
  { group: 'MULTIMEDIA GROUP', kind: 'RADIO', name: 'Asempa FM', url: 'https://www.myjoyonline.com/media/asempa-fm-live/' },
  { group: 'MULTIMEDIA GROUP', kind: 'RADIO', name: 'Luv FM', url: 'https://www.myjoyonline.com/media/luv-fm-live/' },
  { group: 'MULTIMEDIA GROUP', kind: 'RADIO', name: 'Nhyira FM', url: 'https://www.myjoyonline.com/media/nhyira-fm-live/' },
  { group: 'MULTIMEDIA GROUP', kind: 'TV', name: 'Joy News', url: 'https://www.myjoyonline.com/media/joy-news-live' },
  { group: 'MULTIMEDIA GROUP', kind: 'TV', name: 'Adom TV', url: 'https://www.myjoyonline.com/media/adom-tv-live' },
  { group: 'MEDIA GENERAL', kind: 'RADIO', name: '3FM', url: 'https://3news.com/live/3fm' },
  { group: 'MEDIA GENERAL', kind: 'RADIO', name: 'Onua FM', url: 'https://3news.com/live/onua-fm/' },
  { group: 'MEDIA GENERAL', kind: 'RADIO', name: 'Connect FM', url: 'https://3news.com/live/connect-fm' },
  { group: 'MEDIA GENERAL', kind: 'RADIO', name: 'Akoma FM', url: 'https://3news.com/live/akoma-fm/' },
  { group: 'MEDIA GENERAL', kind: 'TV', name: 'TV3', url: 'https://3news.com/live/tv3' },
  { group: 'MEDIA GENERAL', kind: 'TV', name: '3News Live', url: 'https://3news.com/live' }
];

function renderOfficialDirectory() {
  const links = OFFICIAL_BROADCASTER_LINKS.map(item => {
    const url = safeURL(item.url);
    if (!url) return '';
    return `<a class="mh-official-link" href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">
      <span class="mh-official-link-meta">${escapeHTML(item.group)} · ${escapeHTML(item.kind)}</span>
      <strong>${escapeHTML(item.name)}</strong>
      <span class="mh-official-link-action">OPEN OFFICIAL PLAYER ↗</span>
    </a>`;
  }).join('');
  return `<section class="mh-official-directory" aria-label="Official broadcaster listening links">
    <div class="mh-catalogue-heading"><div><div class="eyebrow">BROADCASTER-OWNED DESTINATIONS</div><h3>Listen &amp; watch officially</h3></div><span>14 official destinations</span></div>
    <p>Open the station on its broadcaster's own website. These links do not claim in-app playback or replace broadcaster rights.</p>
    <div class="mh-official-grid">${links}</div>
  </section>`;
}

export function initMediaHub(app) {
  const ticker = app.querySelector('.ticker');
  if (!ticker || app.querySelector('#media-hub')) return;

  ticker.insertAdjacentHTML('afterend', `
    <section class="mh-section" id="media-hub">
      <div class="mh-heading">
        <div><div class="eyebrow">ONE PLAYER / ALL MEDIA</div><h2>Your media.<br><em>One destination.</em></h2>
          <p>Choose an approved station or video. The player opens here and adapts to supported stream formats.</p></div>
        <div class="mh-live-status"><span class="mh-status-dot"></span><span id="mh-status">Connecting to the MEDIA GHANA catalogue…</span></div>
      </div>
      ${renderOfficialDirectory()}
      <section class="mh-candidate-directory" aria-label="Verified Ghana broadcaster directory">
        <div class="mh-catalogue-heading"><div><div class="eyebrow">GHANA BROADCASTER DIRECTORY</div><h3>Ghana TV &amp; radio stations</h3></div><span id="mh-directory-count">Loading station listings…</span></div>
        <p>Browse broadcaster identities. Only stations with a confirmed official online destination can be opened here; the directory does not claim that every station streams live or is cleared for in-app playback.</p>
        <div class="mh-directory-controls"><button type="button" class="active" data-directory-filter="all">All</button><button type="button" data-directory-filter="tv">TV</button><button type="button" data-directory-filter="radio">Radio</button><button type="button" data-directory-filter="official">Official links</button><input id="mh-directory-search" type="search" placeholder="Find a Ghana station" aria-label="Search Ghana broadcaster directory"></div>
        <div id="mh-directory-grid" class="mh-directory-grid"><div class="mh-empty">Loading verified official listings…</div></div>
      </section>
      <div class="mh-player-layout">
        <div class="mh-player-shell">
          <div class="mh-player-top"><span>MEDIA GHANA PLAYER</span><span id="mh-player-state">READY</span></div>
          <div class="mh-player-stage" id="mh-stage">
            <div class="mh-player-placeholder"><span class="mh-big-mark">M</span><b>Select a channel or video</b><small>Playback will appear in this window.</small></div>
          </div>
          <div class="mh-now-playing"><div><small>NOW SELECTED</small><strong id="mh-now-title">Nothing playing</strong></div><span id="mh-now-kind">MEDIA HUB</span></div>
          <nav class="mh-remote" aria-label="TV and radio player remote">
            <div class="mh-remote-heading"><span>MEDIA REMOTE</span><small id="mh-remote-status">Select a TV or radio station</small></div>
            <div class="mh-remote-controls">
              <button type="button" data-remote="previous" aria-label="Previous station" title="Previous station">|◀</button>
              <button type="button" data-remote="play" aria-label="Play or pause" title="Play or pause">▶ / ❚❚</button>
              <button type="button" data-remote="stop" aria-label="Stop playback" title="Stop">■</button>
              <button type="button" data-remote="mute" aria-label="Mute or unmute" title="Mute or unmute">◖))</button>
              <button type="button" data-remote="next" aria-label="Next station" title="Next station">▶|</button>
              <button type="button" data-remote="fullscreen" aria-label="Full screen" title="Full screen">⛶</button>
            </div>
          </nav>
        </div>
        <aside class="mh-player-help"><span class="eyebrow">BUILT FOR GHANA</span><h3>Watch and listen with fewer steps.</h3><p>Mobile-friendly controls, native browser playback and HLS support where the browser allows it.</p><ul><li>Live video and HLS streams</li><li>Radio and audio streams</li><li>PeerTube video library</li><li>Rights-approved catalogue only</li></ul><p class="mh-small-note">Playback depends on a valid broadcaster URL, HTTPS and stream CORS settings.</p></aside>
      </div>
      <section class="mh-station-readiness" aria-label="Station playback readiness">
        <div class="mh-catalogue-heading"><div><div class="eyebrow">IN-APP PLAYBACK ONLY</div><h3>Ghana live stations</h3></div><span id="mh-station-readiness">Checking live station readiness…</span></div>
        <p>Stations appear here only after a direct stream is tested, approved and configured. Select an approved item below to play inside this player.</p>
        <div id="mh-station-readiness-grid" class="mh-readiness-grid"><div class="mh-empty">Checking approved in-app streams…</div></div>
      </section>
      <div class="mh-catalogue-heading"><div><div class="eyebrow">APPROVED CONTENT</div><h3>Explore the catalogue</h3></div>
        <input id="mh-search" type="search" placeholder="Search stations and videos" aria-label="Search media catalogue">
      </div>
      <div class="mh-filters" role="group" aria-label="Filter media">
        <button class="active" data-filter="all">All media</button><button data-filter="tv">TV</button><button data-filter="radio">Radio</button><button data-filter="cinema">Cinema</button><button data-filter="peertube">Video library</button>
      </div>
      <div class="mh-grid" id="mh-grid"><div class="mh-empty">Loading approved media…</div></div>
      <p class="mh-footnote">Only records marked approved/published and rights-confirmed are shown. If the catalogue is empty, authorised editors must add and approve real station or video records in the staff desk.</p>
    </section>`);

  const directoryHost = app.querySelector('#mh-directory-grid');
  const directoryCount = app.querySelector('#mh-directory-count');
  let directoryItems = [];
  let directoryFilter = 'all';
  async function loadBroadcasterDirectory() {
    const {data,error}=await supabase.from('media_station_candidates')
      .select('id,media_type,station_name,broadcaster_group,region,frequency,official_site_url,official_listen_url,verification_status,rights_status,candidate_status')
      .not('candidate_status','eq','rejected')
      .order('station_name',{ascending:true})
      .limit(150);
    if(error) throw error;
    directoryItems=(data||[]).filter(item=>item.rights_status!=='denied'&&item.rights_status!=='restricted');
    const verified=directoryItems.filter(item=>item.verification_status==='verified').length;
    const linked=directoryItems.filter(item=>Boolean(safeURL(item.official_listen_url))).length;
    const websites=directoryItems.filter(item=>Boolean(safeURL(item.official_site_url))).length;
    directoryCount.textContent=`${directoryItems.length} listed · ${verified} identities verified · ${linked} viewing/listening links · ${websites} broadcaster websites`;
    const drawDirectory=()=>{
      const q=app.querySelector('#mh-directory-search').value.trim().toLowerCase();
      const rows=directoryItems.filter(item=>(directoryFilter==='all'||(directoryFilter==='official'?Boolean(safeURL(item.official_listen_url)):item.media_type===directoryFilter))&&[`${item.station_name} ${item.broadcaster_group||''} ${item.region||''} ${item.frequency||''}`].join(' ').toLowerCase().includes(q));
      directoryHost.innerHTML=rows.length?rows.map(item=>{
        const listenUrl=safeURL(item.official_listen_url);
        const websiteUrl=safeURL(item.official_site_url);
        const url=listenUrl||websiteUrl;
        const verified=item.verification_status==='verified';
        const status=verified?'Station identity verified':'Under research';
        const details=`${item.broadcaster_group||'Broadcaster not yet confirmed'} · ${item.frequency||'Frequency not recorded'}`;
        const card=`<span class="mh-directory-meta">${escapeHTML(item.media_type.toUpperCase())} · ${escapeHTML(item.region||'GHANA')}</span><strong>${escapeHTML(item.station_name)}</strong><small>${escapeHTML(details)}</small><span class="mh-directory-status">${status}</span>${listenUrl?`<span class="mh-directory-action">OPEN OFFICIAL ${item.media_type==='tv'?'VIEWING':'LISTENING'} PAGE ↗</span>`:websiteUrl?'<span class="mh-directory-action">VISIT OFFICIAL BROADCASTER WEBSITE ↗</span>':`<span class="mh-directory-pending">Official ${item.media_type==='tv'?'viewing':'listening'} link not yet confirmed</span>`}`;
        return url?`<a class="mh-directory-card" href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">${card}</a>`:`<div class="mh-directory-card mh-directory-card-pending">${card}</div>`;
      }).join(''):'<div class="mh-empty">No matching stations in this category yet. Try All, TV or Radio.</div>';
    };
    app.querySelectorAll('[data-directory-filter]').forEach(button=>button.addEventListener('click',()=>{
      app.querySelectorAll('[data-directory-filter]').forEach(b=>b.classList.remove('active'));
      button.classList.add('active');directoryFilter=button.dataset.directoryFilter;drawDirectory();
    }));
    app.querySelector('#mh-directory-search').addEventListener('input',drawDirectory);
    drawDirectory();
  }
  loadBroadcasterDirectory().catch(error=>{
    directoryCount.textContent='Directory temporarily unavailable';
    directoryHost.innerHTML='<div class="mh-empty">The broadcaster directory could not be loaded. Try again later.</div>';
    console.error('MEDIA GHANA broadcaster directory:',error);
  });

  const statusEl = app.querySelector('#mh-status');
  const grid = app.querySelector('#mh-grid');
  const stage = app.querySelector('#mh-stage');
  const stateEl = app.querySelector('#mh-player-state');
  const nowTitle = app.querySelector('#mh-now-title');
  const nowKind = app.querySelector('#mh-now-kind');
  let catalogue = [];
  let hlsInstance = null;
  let currentMedia = null;
  const remoteStatus = app.querySelector('#mh-remote-status');
  const remoteButton = action => app.querySelector(`[data-remote="${action}"]`);
  const activeElement = () => stage.querySelector('video, audio');
  const channelList = () => catalogue.filter(item => item.kind === 'tv' || item.kind === 'radio');
  const updateRemote = () => {
    const media = activeElement();
    remoteStatus.textContent = currentMedia ? `${currentMedia.kind.toUpperCase()} · ${media?.paused ? 'PAUSED' : 'SELECTED'}` : 'Select a TV or radio station';
    ['play','stop','mute','fullscreen','previous','next'].forEach(action => {
      const button = remoteButton(action);
      if (button) button.disabled = !currentMedia && ['play','stop','mute','fullscreen'].includes(action) || !channelList().length && ['previous','next'].includes(action);
    });
  };
  const setStatus = (message, warning = false) => {
    statusEl.textContent = message;
    statusEl.classList.toggle('warning', warning);
  };
  const stopCurrent = () => {
    if (hlsInstance) { hlsInstance.destroy(); hlsInstance = null; }
    const media = stage.querySelector('video, audio');
    if (media) { media.pause(); media.removeAttribute('src'); media.load(); }
    stage.innerHTML = '';
    stateEl.textContent = 'STOPPED';
    currentMedia = null;
    nowTitle.textContent = 'Nothing playing';
    nowKind.textContent = 'MEDIA HUB';
    updateRemote();
  };
  const showPlayerError = message => {
    stateEl.textContent = 'PLAYBACK ISSUE';
    stage.innerHTML = `<div class="mh-player-placeholder"><span class="mh-error-mark">!</span><b>Stream interrupted</b><small>${escapeHTML(message)}</small><button class="mh-retry" type="button">RETRY STREAM</button></div>`;
    stage.querySelector('.mh-retry')?.addEventListener('click', () => currentMedia && play(currentMedia));
  };

  async function play(item) {
    const url = safeURL(item.url);
    if (!url) { showPlayerError('This record does not have a valid public media URL.'); return; }
    stopCurrent();
    currentMedia = item;
    nowTitle.textContent = item.title;
    nowKind.textContent = item.kindLabel || item.kind.toUpperCase();
    stateEl.textContent = 'LOADING';
    updateRemote();
    const peerTubeEmbed = item.embedUrl && safeURL(item.embedUrl);
    if (peerTubeEmbed) {
      const frame = document.createElement('iframe');
      frame.src = peerTubeEmbed;
      frame.title = item.title;
      frame.allow = 'autoplay; fullscreen; picture-in-picture';
      frame.allowFullscreen = true;
      frame.loading = 'lazy';
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      stage.append(frame);
      stateEl.textContent = 'PEERTUBE';
      return;
    }

    const isAudio = item.kind === 'radio' || mediaKind(url, item.kind) === 'audio';
    const media = document.createElement(isAudio ? 'audio' : 'video');
    media.controls = true;
    media.autoplay = true;
    media.playsInline = true;
    media.preload = 'metadata';
    media.setAttribute('aria-label', item.title);
    stage.append(media);

    // A loaded manifest or metadata is not proof that audio/video is playing.
    // Only the browser's actual "playing" event may set a PLAYING state.
    media.addEventListener('playing', () => { stateEl.textContent = 'LIVE / PLAYING'; updateRemote(); });
    media.addEventListener('pause', updateRemote);
    media.addEventListener('volumechange', updateRemote);
    media.addEventListener('waiting', () => { stateEl.textContent = 'BUFFERING'; });
    media.addEventListener('stalled', () => { stateEl.textContent = 'CONNECTION INTERRUPTED'; });
    media.addEventListener('error', () => showPlayerError('Stream unavailable. It may be offline, blocked by CORS, or unsupported.'), { once: true });

    const isHls = mediaKind(url, item.kind) === 'hls';
    if (isHls && Hls.isSupported()) {
      hlsInstance = new Hls({ enableWorker: true, lowLatencyMode: true, backBufferLength: 30, maxBufferLength: 20, manifestLoadingMaxRetry: 4, levelLoadingMaxRetry: 4, fragLoadingMaxRetry: 4 });
      hlsInstance.loadSource(url);
      hlsInstance.attachMedia(media);
      hlsInstance.on(Hls.Events.MANIFEST_PARSED, () => {
        stateEl.textContent = 'STREAM READY — WAITING FOR PLAYBACK';
        media.play().catch(() => { stateEl.textContent = 'PRESS PLAY'; });
      });
      hlsInstance.on(Hls.Events.ERROR, (_event, data) => {
        if (data.fatal && data.type === Hls.ErrorTypes.NETWORK_ERROR) hlsInstance?.startLoad();
        else if (data.fatal && data.type === Hls.ErrorTypes.MEDIA_ERROR) hlsInstance?.recoverMediaError();
        else if (data.fatal) showPlayerError('This stream is unavailable or uses a format the player cannot decode.');
      });
    } else {
      media.src = url;
      media.play().catch(() => { stateEl.textContent = 'PRESS PLAY'; });
    }
  }

  app.querySelectorAll('[data-remote]').forEach(button => button.addEventListener('click', async () => {
    const action = button.dataset.remote;
    const media = activeElement();
    if (action === 'stop') { stopCurrent(); return; }
    if (action === 'play' && media) {
      if (media.paused) {
        try { await media.play(); } catch { stateEl.textContent = 'PRESS PLAY ON PLAYER'; }
      } else media.pause();
      updateRemote();
      return;
    }
    if (action === 'mute' && media) { media.muted = !media.muted; updateRemote(); return; }
    if (action === 'fullscreen') {
      const target = media || stage.querySelector('iframe') || stage;
      if (document.fullscreenElement) await document.exitFullscreen?.();
      else await target.requestFullscreen?.();
      return;
    }
    if (action === 'previous' || action === 'next') {
      const channels = channelList();
      if (!channels.length) return;
      const index = channels.findIndex(item => item.id === currentMedia?.id);
      const nextIndex = index < 0 ? 0 : (index + (action === 'next' ? 1 : -1) + channels.length) % channels.length;
      await play(channels[nextIndex]);
    }
  }));
  document.addEventListener('fullscreenchange', updateRemote);
  updateRemote();

  function renderReadiness() {
    const host = app.querySelector('#mh-station-readiness-grid');
    const count = app.querySelector('#mh-station-readiness');
    const stations = catalogue.filter(item => item.kind === 'tv' || item.kind === 'radio');
    count.textContent = stations.length ? `${stations.length} approved in-app station stream(s)` : 'No verified in-app streams activated yet';
    host.innerHTML = stations.length ? stations.map(item => `<button class="mh-ready-station" type="button" data-ready-play="${escapeHTML(item.id)}"><span class="mh-ready-kind">${escapeHTML(item.kindLabel)}</span><strong>${escapeHTML(item.title)}</strong><small>PLAY INSIDE MEDIA GHANA ▶</small></button>`).join('') : '<div class="mh-empty">No direct streams have passed playback and rights checks yet. Stations will be activated here after verification—no external links.</div>';
    host.querySelectorAll('[data-ready-play]').forEach(button => button.addEventListener('click', () => play(catalogue.find(item => item.id === button.dataset.readyPlay))));
  }

  async function loadDatabase() {
    const specs = [
      { table: 'tv_channels', kind: 'tv', title: 'name', subtitle: 'category', url: 'stream_url',
        columns: 'id,name,category,stream_url,status,rights_confirmed,media_asset:media_assets!tv_channels_logo_asset_id_fkey(storage_path,visibility,metadata)', rights: true },
      { table: 'radio_stations', kind: 'radio', title: 'name', subtitle: 'genre', url: 'stream_url',
        columns: 'id,name,genre,stream_url,status,rights_confirmed', rights: true },
      { table: 'cinema_titles', kind: 'cinema', title: 'title', subtitle: 'synopsis', url: 'content_url',
        columns: 'id,title,synopsis,content_url,content_rating,status,rights_confirmed,media_asset:media_assets!cinema_titles_poster_asset_id_fkey(storage_path,visibility,metadata)', rights: true },
      { table: 'live_streams', kind: 'tv', title: 'title', subtitle: 'provider', url: 'playback_url',
        columns: 'id,title,description,playback_url,provider,status,starts_at,rights_confirmed', liveOnly: true }
    ];
    const results = await Promise.all(specs.map(async spec => {
      let query = supabase.from(spec.table).select(spec.columns).limit(100);
      query = spec.liveOnly ? query.eq('status', 'live').eq('rights_confirmed', true) : query.eq('status', 'published').eq('rights_confirmed', true);
      const { data, error } = await query;
      if (error) return { spec, error };
      return { spec, data: (data || []).filter(row => spec.liveOnly ? row.rights_confirmed === true : approved(row)).map((row, index) => {
        const url = safeURL(row[spec.url]);
        if (!url) return null;
        const title = row[spec.title];
        if (!title) return null;
        return {
          id: `${spec.kind}-${spec.table}-${row.id || index}`, kind: spec.kind,
          kindLabel: spec.liveOnly ? 'LIVE NOW' : spec.kind === 'tv' ? 'TELEVISION' : spec.kind === 'radio' ? 'RADIO' : 'CINEMA',
          title, subtitle: row[spec.subtitle] || row.description || 'MEDIA GHANA',
          category: spec.liveOnly ? 'LIVE NOW' : row.category || row.genre || spec.kind,
          url, image: resolveAssetImage(row.media_asset)
        };
      }).filter(Boolean) };
    }));
    const records = results.flatMap(result => result.data || []);
    catalogue.push(...records);
    const failed = results.filter(result => result.error);
    return { records, failed };
  }

  async function loadAzuraCast() {
    // Only explicitly allow-listed stations from the operator's own AzuraCast
    // instance can enter the public catalogue. A public API response alone is
    // not proof of broadcast rights.
    if (!AZURACAST_URL || !AZURACAST_STATION_IDS.length) {
      return { records: [], configured: false };
    }
    const base = safeURL(AZURACAST_URL);
    if (!base) return { records: [], configured: true, error: 'AzuraCast URL must use HTTPS.' };
    try {
      const response = await fetch(`${base}/api/nowplaying`, {
        headers: { Accept: 'application/json' },
        credentials: 'omit'
      });
      if (!response.ok) throw new Error(`AzuraCast returned HTTP ${response.status}`);
      const payload = await response.json();
      if (!Array.isArray(payload)) throw new Error('AzuraCast returned an unexpected station catalogue.');
      const allowed = new Set(AZURACAST_STATION_IDS);
      const records = payload.filter(entry => {
        const station = entry.station || {};
        return allowed.has(String(station.id)) && entry.is_online !== false && !!safeURL(station.listen_url);
      }).map(entry => {
        const station = entry.station || {};
        const current = entry.now_playing?.song || {};
        const title = station.name || 'MEDIA GHANA Radio';
        return {
          id: `azuracast-radio-${station.id}`,
          kind: 'radio',
          kindLabel: entry.live?.is_live ? 'LIVE BROADCAST' : 'RADIO',
          title,
          subtitle: current.title ? `Now playing: ${current.title}` : 'Live radio',
          category: 'AZURACAST RADIO',
          url: safeURL(station.listen_url),
          image: safeURL(current.art || station.art || '')
        };
      });
      catalogue.push(...records);
      return { records, configured: true };
    } catch (error) {
      return { records: [], configured: true, error: error.message };
    }
  }

  async function loadPeerTube() {
    if (!PEERTUBE_URL || PEERTUBE_APPROVED_VIDEO_IDS.size === 0) return { records: [], configured: false, reason: 'PeerTube needs an explicit rights-approved video ID allow-list.' };
    const base = safeURL(PEERTUBE_URL);
    if (!base) return { records: [], configured: false };
    try {
      const response = await fetch(`${base}/api/v1/videos?count=16&sort=-publishedAt&isLocal=true`, { headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error(`PeerTube returned HTTP ${response.status}`);
      const payload = await response.json();
      const records = (payload.data || []).filter(video => PEERTUBE_APPROVED_VIDEO_IDS.has(String(video.uuid))).map(video => {
        const uuid = video.uuid;
        if (!uuid) return null;
        const thumb = video.thumbnailPath ? new URL(video.thumbnailPath, base).href : '';
        return {
          id: `peertube-${uuid}`, kind: 'peertube', kindLabel: 'VIDEO LIBRARY',
          title: video.name || 'Untitled video', subtitle: video.channel?.displayName || video.account?.displayName || 'PeerTube',
          image: thumb, url: `${base}/videos/watch/${uuid}`,
          embedUrl: `${base}/videos/embed/${uuid}`
        };
      }).filter(Boolean);
      catalogue.push(...records);
      return { records, configured: true };
    } catch (error) {
      return { records: [], configured: true, error: error.message };
    }
  }

  function draw(items) {
    grid.innerHTML = items.length ? items.map(cardMarkup).join('') : '<div class="mh-empty">No approved content is available in this category yet.</div>';
    grid.querySelectorAll('[data-play-id]').forEach(button => {
      button.addEventListener('click', () => {
        const item = catalogue.find(entry => entry.id === button.dataset.playId);
        if (item) play(item);
        stage.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
  }

  function filter() {
    const active = app.querySelector('.mh-filters button.active')?.dataset.filter || 'all';
    const query = app.querySelector('#mh-search').value.trim().toLowerCase();
    draw(catalogue.filter(item => (active === 'all' || item.kind === active) &&
      `${item.title} ${item.subtitle} ${item.category || ''}`.toLowerCase().includes(query)));
  }

  app.querySelectorAll('.mh-filters button').forEach(button => button.addEventListener('click', () => {
    app.querySelectorAll('.mh-filters button').forEach(item => item.classList.remove('active'));
    button.classList.add('active');
    filter();
  }));
  app.querySelector('#mh-search').addEventListener('input', filter);

  Promise.all([loadDatabase(), loadPeerTube(), loadAzuraCast()]).then(([db, peer, azura]) => {
    const count = catalogue.length;
    if (count) {
      draw(catalogue);
      setStatus(`${count} approved media item${count === 1 ? '' : 's'} loaded.`);
    } else {
      draw([]);
      setStatus('No approved media records are currently available.', true);
    }
    if (db.failed.length) setStatus('Some catalogue tables are not publicly readable. Check Supabase RLS and public read policies.', true);
    if (peer.error) setStatus(`PeerTube connection failed: ${peer.error}`, true);
    if (azura.error) setStatus(`AzuraCast connection failed: ${azura.error}`, true);
    updateRemote();
    if (!peer.configured) app.querySelector('.mh-footnote').textContent += ' PeerTube discovery will activate when VITE_PEERTUBE_URL is configured for the deployed site.';
    if (!azura.configured) app.querySelector('.mh-footnote').textContent += ' Self-hosted radio automation will activate after an AzuraCast URL and approved station-ID allow-list are configured.';
  }).catch(error => {
    draw([]);
    setStatus(`Catalogue connection failed: ${error.message}`, true);
    updateRemote();
  });

  window.addEventListener('beforeunload', () => {
    if (hlsInstance) hlsInstance.destroy();
    if (currentMedia) currentMedia = null;
  }, { once: true });
}

export async function initPublicNews(app) {
  const grid = app.querySelector('#news-grid');
  if (!grid) return;
  const formatDate = value => value ? new Intl.DateTimeFormat('en-GH', { dateStyle: 'medium' }).format(new Date(value)) : 'Recently published';
  try {
    const { data, error } = await supabase.from('news_articles')
      .select('id,slug,headline,summary,source_name,source_url,published_at')
      .eq('status', 'published')
      .order('published_at', { ascending: false })
      .limit(6);
    if (error) throw error;
    if (!data?.length) {
      grid.innerHTML = '<div class="mh-empty">No stories have been published yet. Approved newsroom articles will appear here after editorial review.</div>';
      return;
    }
    grid.innerHTML = data.map((story, index) => {
      const source = safeURL(story.source_url);
      const title = escapeHTML(story.headline);
      const summary = escapeHTML(story.summary || 'Read the verified newsroom update.');
      const sourceName = escapeHTML(story.source_name || 'MEDIA GHANA');
      const date = escapeHTML(formatDate(story.published_at));
      return `<article class="news-card">
        <div class="news-visual ${['gold','green','purple'][index % 3]}"><img src="${import.meta.env.BASE_URL}media/news-editorial-template.svg" alt="MEDIA ACTIVE Ghana newsroom editorial artwork" loading="lazy"><span class="visual-index">NEWS / 0${index + 1}</span><span class="visual-label">PUBLISHED</span></div>
        <div class="news-meta"><b>NEWSROOM</b><span>${date}</span></div>
        <h3>${title}</h3><p>${summary}</p>
        ${story.slug ? `<a class="read-link" href="./news.html?slug=${encodeURIComponent(story.slug)}">Read full story <span>↗</span></a>` : ``} ${source ? `<a class="read-link" href="${escapeHTML(source)}" target="_blank" rel="noopener noreferrer">Original source <span>↗</span></a>` : `<span class="read-link">${sourceName}</span>`}
      </article>`;
    }).join('');
  } catch (error) {
    grid.innerHTML = '<div class="mh-empty">The public newsroom could not be reached. Please try again later.</div>';
    console.error('MEDIA GHANA public news feed:', error);
  }
}
