import {createClient} from '@supabase/supabase-js';
const db=createClient('https://mftbsztcfxydadcyedup.supabase.co','sb_publishable_Y-rEfN-1YmFYw1bjWz_3Ng_nHjHc5wV');
const root=document.querySelector('#story');
const slug=new URLSearchParams(location.search).get('slug');
function node(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el}
function fail(message){root.replaceChildren(node('p','eyebrow','THE NEWSROOM'),node('h1','','Story unavailable'),node('p','muted',message),node('a','back','Return to the newsroom'));root.querySelector('a').href='./#news'}
if(!slug||slug.length>120){fail('This story link is incomplete or invalid.')}
else{
 const {data,error}=await db.from('news_articles').select('slug,headline,summary,body,source_name,source_url,published_at').eq('slug',slug).eq('status','published').maybeSingle();
 if(error||!data){fail('This story may have been removed or is not publicly published.')}
 else{
  document.title=data.headline+' | MEDIA ACTIVE GHANA';
  const date=data.published_at?new Intl.DateTimeFormat('en-GH',{dateStyle:'long'}).format(new Date(data.published_at)):'Published by the newsroom';
  const parts=[node('p','eyebrow','THE NEWSROOM'),node('h1','',data.headline),node('p','summary',data.summary||''),node('p','meta',date+' · '+(data.source_name||'MEDIA ACTIVE GHANA')),node('div','body',data.body)];
  root.replaceChildren(...parts);
  if(data.source_url){try{const u=new URL(data.source_url);if(u.protocol==='https:'){const link=node('a','source','VIEW ORIGINAL SOURCE ↗');link.href=u.href;link.target='_blank';link.rel='noopener noreferrer';root.append(link)}}catch{}}
 }
}