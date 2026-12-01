import { createClient } from '@supabase/supabase-js';
const URL='https://mftbsztcfxydadcyedup.supabase.co';
const KEY='sb_publishable_Y-rEfN-1YmFYw1bjWz_3Ng_nHjHc5wV';
const db=createClient(URL,KEY);
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const slugify=v=>String(v).normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,90)+'-'+Math.random().toString(36).slice(2,7);
let user=null,role=null,leads=[],articles=[];
function say(message){$('#desk-status').textContent=message}
function date(v){return v?new Intl.DateTimeFormat('en-GH',{dateStyle:'medium'}).format(new Date(v)):'Date not supplied'}
async function startSession(session){
 user=session.user;
 const {data:profile,error}=await db.from('media_profiles').select('role,display_name').eq('user_id',user.id).maybeSingle();
 if(error||!profile||!['admin','editor'].includes(profile.role)){await db.auth.signOut();throw new Error('This account is not authorised as a newsroom editor or administrator.')}
 role=profile.role;$('#staff-label').textContent=(profile.display_name||user.email)+' · '+role.toUpperCase();
 $('#login-panel').hidden=true;$('#desk-panel').hidden=false;await refresh();
}
async function refresh(){
 say('Refreshing newsroom queue…');
 const [l,a]=await Promise.all([
  db.from('media_news_items').select('id,title,summary,canonical_url,region,review_status,published_at,discovered_at,source_id,media_news_sources(name)').order('discovered_at',{ascending:false}).limit(100),
  db.from('news_articles').select('id,slug,headline,summary,body,source_name,source_url,status,published_at,created_at,author_id').order('created_at',{ascending:false}).limit(100)
 ]);
 if(l.error)throw l.error;if(a.error)throw a.error;
 leads=l.data||[];articles=a.data||[];
 $('#lead-count').textContent=leads.filter(x=>x.review_status==='New lead').length;
 $('#draft-count').textContent=articles.filter(x=>x.status==='draft').length;
 $('#review-count').textContent=articles.filter(x=>x.status==='review').length;
 $('#published-count').textContent=articles.filter(x=>x.status==='published').length;
 renderLeads();renderArticles();say('Queue refreshed. No story has been published automatically.');
}
function renderLeads(){
 $('#leads').innerHTML=leads.length?leads.map(x=>{const source=x.media_news_sources?.name||'Registered source';const existing=articles.some(a=>a.source_url===x.canonical_url);return `<article class="lead"><div class="meta">${esc(x.region)} · ${esc(source)} · ${esc(date(x.published_at))}</div><h3>${esc(x.title)}</h3><p>${esc(x.summary||'No summary supplied by the feed. Open the original source and verify before writing.')}</p><a class="source" href="${esc(x.canonical_url)}" target="_blank" rel="noopener noreferrer">OPEN ORIGINAL SOURCE ↗</a><div class="actions"><button data-draft="${esc(x.id)}" ${existing?'disabled':''}>${existing?'DRAFT ALREADY EXISTS':'CREATE EDITORIAL DRAFT'}</button></div></article>`}).join(''):'<p class="muted">No incoming leads found.</p>';
 $('#leads').querySelectorAll('[data-draft]').forEach(b=>b.addEventListener('click',()=>createDraft(b.dataset.draft,b)));
}
async function createDraft(id,button){
 const item=leads.find(x=>x.id===id);if(!item)return;
 button.disabled=true;button.textContent='CREATING…';
 const {error}=await db.from('news_articles').insert({slug:slugify(item.title),headline:item.title,summary:item.summary||'',body:'',source_name:item.media_news_sources?.name||'Original publisher',source_url:item.canonical_url,status:'draft',author_id:user.id});
 if(error){button.disabled=false;button.textContent='CREATE EDITORIAL DRAFT';say('Could not create draft: '+error.message);return}
 say('Draft created. Add original reporting and verify before publication.');await refresh();
}
function renderArticles(){
 $('#articles').innerHTML=articles.length?articles.map(a=>{
  const locked=role==='editor'&&a.status==='published';
  const disabled=locked?'disabled':'';
  const saveLabel=a.status==='published'?'SAVE PUBLISHED CHANGES':a.status==='review'?'SAVE REVIEW COPY':'SAVE DRAFT';
  const submitButton=a.status==='draft'?'<button data-submit-review="'+a.id+'">SUBMIT FOR EDITORIAL REVIEW</button>':'';
  const publishButton=role==='admin'&&a.status==='review'?'<button data-publish="'+a.id+'">APPROVE & PUBLISH</button>':'';
  return `<article class="article"><div class="meta">${esc(a.status)} · ${esc(date(a.created_at))}</div><h3>${esc(a.headline)}</h3><p>${esc(a.summary)}</p><div class="editor"><label>Headline<input data-headline="${a.id}" value="${esc(a.headline)}" maxlength="220" ${disabled}></label><label>Summary<textarea data-summary="${a.id}" maxlength="1200" ${disabled}>${esc(a.summary)}</textarea></label><label>Original editorial article body<textarea data-body="${a.id}" maxlength="20000" placeholder="Write your own verified report. Do not paste the source publisher's full article." ${disabled}>${esc(a.body)}</textarea></label><div class="row"><label>Source name<input data-source-name="${a.id}" value="${esc(a.source_name)}" ${disabled}></label><label>Source URL<input data-source-url="${a.id}" type="url" value="${esc(a.source_url)}" ${disabled}></label></div><div class="actions">${locked?'':`<button data-save="${a.id}" class="secondary">${saveLabel}</button>`}${submitButton}${publishButton}</div>${locked?'<p class="muted">Published story · editor view only. Administrator access is required for changes.</p>':''}</div></article>`;
 }).join(''):'<p class="muted">No editorial drafts yet. Create a draft from a lead above.</p>';
 $('#articles').querySelectorAll('[data-save]').forEach(b=>b.addEventListener('click',()=>saveArticle(b.dataset.save,'save')));
 $('#articles').querySelectorAll('[data-submit-review]').forEach(b=>b.addEventListener('click',()=>saveArticle(b.dataset.submitReview,'review')));
 $('#articles').querySelectorAll('[data-publish]').forEach(b=>b.addEventListener('click',()=>saveArticle(b.dataset.publish,'publish')));
}
async function saveArticle(id,action='save'){
 const get=k=>$('#articles').querySelector('['+k+'="'+id+'"]')?.value?.trim()||'';
 const headline=get('data-headline'),summary=get('data-summary'),body=get('data-body'),sourceName=get('data-source-name'),sourceUrl=get('data-source-url');
 if(!headline||headline.length<10||!summary||summary.length<20||!body||body.length<80){say('Add a clear headline, a useful summary and at least 80 characters of original editorial copy.');return}
 let parsed;try{parsed=new URL(sourceUrl);if(parsed.protocol!=='https:')throw 0}catch{say('A valid HTTPS source URL is required.');return}
 if(action==='publish'&&role!=='admin'){say('Only an administrator can approve and publish a story.');return}
 if(action==='publish'&&!confirm('Confirm that you have checked the facts, attribution, source link, originality and editorial standards. Publish this story publicly?'))return;
 const existing=articles.find(a=>a.id===id);
 const status=action==='publish'?'published':action==='review'?'review':existing?.status==='review'?'review':existing?.status==='published'&&role==='admin'?'published':'draft';
 const payload={headline,summary,body,source_name:sourceName||'MEDIA ACTIVE GHANA',source_url:parsed.href,status,published_at:status==='published'?new Date().toISOString():null,updated_at:new Date().toISOString()};
 const {error}=await db.from('news_articles').update(payload).eq('id',id);
 if(error){say('Save failed: '+error.message);return}
 say(action==='publish'?'Administrator approval recorded. Story published.':action==='review'?'Draft submitted to the administrator for review.':'Draft saved.');await refresh();
}
$('#login-form').addEventListener('submit',async e=>{e.preventDefault();const f=new FormData(e.currentTarget);$('#login-status').textContent='Signing in…';const {data,error}=await db.auth.signInWithPassword({email:f.get('email'),password:f.get('password')});if(error){$('#login-status').textContent='Sign-in failed: '+error.message;return}try{await startSession(data.session)}catch(err){$('#login-status').textContent=err.message}});
$('#signout').onclick=async()=>{await db.auth.signOut();location.reload()};
$('#refresh').onclick=()=>refresh().catch(e=>say('Refresh failed: '+e.message));
db.auth.getSession().then(({data})=>{if(data.session)startSession(data.session).catch(e=>{$('#login-status').textContent=e.message})});
