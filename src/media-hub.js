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
      <div class="mh-player-layout">
        <div class="mh-player-shell">
          <div class="mh-player-top"><span>MEDIA GHANA PLAYER</span><span id="mh-player-state">READY</span></div>
          <div class="mh-player-stage" id="mh-stage">
            <div class="mh-player-placeholder"><span class="mh-big-mark">M</span><b>Select a channel or video</b><small>Playback will appear in this window.</small></div>
          </div>
          <div class="mh-now-playing"><div><small>NOW SELECTED</small><strong id="mh-now-title">Nothing playing</strong></div><span id="mh-now-kind">MEDIA HUB</span></div>
        </div>
        <aside class="mh-player-help"><span class="eyebrow">BUILT FOR GHANA</span><h3>Watch and listen with fewer steps.</h3><p>Mobile-friendly controls, native browser playback and HLS support where the browser allows it.</p><ul><li>Live video and HLS streams</li><li>Radio and audio streams</li><li>PeerTube video library</li><li>Rights-approved catalogue only</li></ul><p class="mh-small-note">Playback depends on a valid broadcaster URL, HTTPS and stream CORS settings.</p></aside>
      </div>
      <section class="mh-official-directory" aria-labelledby="mh-official-title">
        <div class="mh-catalogue-heading">
          <div><div class="eyebrow">BROADCASTER DIRECT LINKS</div><h3 id="mh-official-title">Ghana stations</h3></div>
          <span class="mh-directory-count" id="mh-directory-count">Checking official listings…</span>
        </div>
        <p class="mh-directory-note">Open a station on its broadcaster’s own website. These links do not copy, host or rebroadcast the station’s signal.</p>
        <div class="mh-directory-grid" id="mh-directory-grid"><div class="mh-empty">Loading verified official destinations…</div></div>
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

  const statusEl = app.querySelector('#mh-status');
  const grid = app.querySelector('#mh-grid');
  const stage = app.querySelector('#mh-stage');
  const stateEl = app.querySelector('#mh-player-state');
  const nowTitle = app.querySelector('#mh-now-title');
  const nowKind = app.querySelector('#mh-now-kind');
  let catalogue = [];
  let hlsInstance = null;
  let currentMedia = null;

  const setStatus = (message, warning = false) => {
    statusEl.textContent = message;
    statusEl.classList.toggle('warning', warning);
  };
  const stopCurrent = () => {
    if (hlsInstance) { hlsInstance.destroy(); hlsInstance = null; }
    const media = stage.querySelector('video, audio');
    if (media) { media.pause(); media.removeAttribute('src'); media.load(); }
    stage.innerHTML = '';
  };
  const showPlayerError = message => {
    stateEl.textContent = 'PLAYBACK ISSUE';
    stage.innerHTML = `<div class="mh-player-placeholder"><span class="mh-error-mark">!</span><b>Unable to play this stream</b><small>${escapeHTML(message)}</small></div>`;
  };

  async function play(item) {
    const url = safeURL(item.url);
    if (!url) { showPlayerError('This record does not have a valid public media URL.'); return; }
    stopCurrent();
    currentMedia = item;
    nowTitle.textContent = item.title;
    nowKind.textContent = item.kindLabel || item.kind.toUpperCase();
    stateEl.textContent = 'LOADING';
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

    const isHls = mediaKind(url, item.kind) === 'hls';
    if (isHls && Hls.isSupported()) {
      hlsInstance = new Hls({ enableWorker: true, lowLatencyMode: true, backBufferLength: 30 });
      hlsInstance.loadSource(url);
      hlsInstance.attachMedia(media);
      hlsInstance.on(Hls.Events.MANIFEST_PARSED, () => {
        stateEl.textContent = 'STREAM READY';
        media.play().catch(() => { stateEl.textContent = 'PRESS PLAY'; });
      });
      hlsInstance.on(Hls.Events.ERROR, (_event, data) => {
        if (data.fatal) showPlayerError(data.type === Hls.ErrorTypes.NETWORK_ERROR
          ? 'Network or stream URL error. Check that the broadcaster is online and permits browser playback.'
          : 'The browser could not decode this stream.');
      });
    } else {
      media.src = url;
      media.addEventListener('loadedmetadata', () => { stateEl.textContent = 'PLAYING'; }, { once: true });
      media.addEventListener('error', () => showPlayerError('The media URL may be offline, blocked by CORS, or in an unsupported format.'), { once: true });
      media.play().then(() => { stateEl.textContent = 'PLAYING'; }).catch(() => { stateEl.textContent = 'PRESS PLAY'; });
    }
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

  async function loadOfficialDirectory() {
    const { data, error } = await supabase.rpc('get_public_station_directory');
    if (error) throw error;
    const entries = (data || []).map(row => ({
      ...row,
      official_listen_url: safeURL(row.official_listen_url)
    })).filter(row => row.station_name && row.official_listen_url);
    const directory = app.querySelector('#mh-directory-grid');
    const count = app.querySelector('#mh-directory-count');
    count.textContent = `${entries.length} verified official destinations`;
    if (!entries.length) {
      directory.innerHTML = '<div class="mh-empty">No official station destinations have passed verification yet.</div>';
      return;
    }
    directory.innerHTML = entries.map(row => {
      const type = row.media_type === 'tv' ? 'TELEVISION' : 'RADIO';
      const details = [row.frequency, row.region].filter(Boolean).map(escapeHTML).join(' · ');
      return `<article class="mh-directory-card">
        <div class="mh-directory-meta"><span>${type}</span><span class="mh-directory-verified">OFFICIAL LINK VERIFIED</span></div>
        <h4>${escapeHTML(row.station_name)}</h4>
        <p>${escapeHTML(row.broadcaster_group || 'Ghana broadcaster')}${details ? ` · ${details}` : ''}</p>
        <a href="${escapeHTML(row.official_listen_url)}" target="_blank" rel="noopener noreferrer">Open official player <span aria-hidden="true">↗</span></a>
      </article>`;
    }).join('');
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

  loadOfficialDirectory().catch(error => {
    const directory = app.querySelector('#mh-directory-grid');
    const count = app.querySelector('#mh-directory-count');
    count.textContent = 'Directory temporarily unavailable';
    directory.innerHTML = '<div class="mh-empty">Official station links could not be loaded. Please try again later.</div>';
    console.error('MEDIA GHANA official station directory:', error);
  });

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
    if (!peer.configured) app.querySelector('.mh-footnote').textContent += ' PeerTube discovery will activate when VITE_PEERTUBE_URL is configured for the deployed site.';
    if (!azura.configured) app.querySelector('.mh-footnote').textContent += ' Self-hosted radio automation will activate after an AzuraCast URL and approved station-ID allow-list are configured.';
  }).catch(error => {
    draw([]);
    setStatus(`Catalogue connection failed: ${error.message}`, true);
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
        ${source ? `<a class="read-link" href="${escapeHTML(source)}" target="_blank" rel="noopener noreferrer">Read at source <span>↗</span></a>` : `<span class="read-link">${sourceName}</span>`}
      </article>`;
    }).join('');
  } catch (error) {
    grid.innerHTML = '<div class="mh-empty">The public newsroom could not be reached. Please try again later.</div>';
    console.error('MEDIA GHANA public news feed:', error);
  }
}
