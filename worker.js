import {DurableObject} from 'cloudflare:workers';
const LV={e:'السهل',m:'المتوسط',h:'الصعب'};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function dec(d){d=d.replace(/-/g,'+').replace(/_/g,'/');while(d.length%4)d+='=';const b=atob(d);return new TextDecoder().decode(Uint8Array.from(b,c=>c.charCodeAt(0)))}
export class Results extends DurableObject{
  async fetch(req){let l=(await this.ctx.storage.get('l'))||[];
    if(req.method==='POST'){let b={};try{b=await req.json()}catch(e){}
      const n=String(b.n||'').replace(/\s+/g,' ').trim().slice(0,30),sc=Math.floor(+b.s);
      if(n.length<2||!(sc>=0&&sc<=100))return new Response('bad',{status:400});
      l=l.filter(x=>x.n!==n);if(l.length<100){l.push({n,s:sc,t:Date.now()});await this.ctx.storage.put('l',l)}return new Response('ok')}
    return new Response(JSON.stringify(l),{headers:{'content-type':'application/json'}})}}
const CORS={'access-control-allow-origin':'*','access-control-allow-methods':'GET,POST,OPTIONS','access-control-allow-headers':'content-type'};
function small(u,title,desc,img){const h=`<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><meta property="og:type" content="website"><meta property="og:site_name" content="منصة عمار بن ياسر"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${img}"><meta property="og:image:secure_url" content="${img}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:url" content="${esc(u.href)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${img}"></head><body><h1>${esc(title)}</h1><p>${esc(desc)}</p><a href="${esc(u.href)}">${esc(u.href)}</a></body></html>`;
  return new Response(h,{headers:{'content-type':'text/html; charset=utf-8','cache-control':'public, max-age=300'}})}
export default{async fetch(req,env){
  const u=new URL(req.url);
  if(u.hostname==='www.ammaracc.com'){u.hostname='ammaracc.com';return Response.redirect(u.href,301)}
  const am=/^\/api\/r\/([a-z0-9]{6,16})$/.exec(u.pathname);
  if(am){if(req.method==='OPTIONS')return new Response(null,{headers:CORS});
    if(req.method!=='GET'&&req.method!=='POST')return new Response('no',{status:405,headers:CORS});
    const r=await env.R.get(env.R.idFromName(am[1])).fetch(new Request('https://do/',{method:req.method,body:req.method==='POST'?await req.text():undefined}));
    return new Response(r.body,{status:r.status,headers:{...CORS,'content-type':'application/json','cache-control':'no-store'}})}
  const pm=/^\/c\/([A-Za-z0-9_-]+)\/?$/.exec(u.pathname);
  const bot=/WhatsApp|facebookexternalhit|Facebot|meta-externalagent|Twitterbot|TelegramBot|Slackbot|LinkedInBot|Discordbot|SkypeUriPreview|Snapchat|Pinterest|redditbot|Iframely|Embedly/i.test(req.headers.get('user-agent')||'');
  if(bot&&!pm&&(u.pathname==='/'||u.pathname==='/index.html'))return small(u,'منصة عمار بن ياسر | بوابتك لمهنة المحاسبة','شروحات ومقاطع واختبارات مجانية في المحاسبة، وتحدَّ أصدقاءك في المحاسبة.',u.origin+'/og/site5.jpg');
  if(!pm&&u.pathname!=='/c'&&u.pathname!=='/c/')return env.ASSETS.fetch(req);
  const d=pm?pm[1]:(u.searchParams.get('d')||'');let x=null;try{x=JSON.parse(dec(d))}catch(e){}
  const base=u.origin+'/';
  let title='صديقك تحدّاك في المحاسبة ⚔️',desc='تقدر تغلبه؟ نفس الأسئلة بالضبط على منصة عمار بن ياسر.',img=base+'og/ch.jpg';
  if(x&&Array.isArray(x.q)){const nm=String(x.n||'').slice(0,30).trim(),s=Math.max(0,Math.min(+x.s||0,999)),c=x.q.length,m=/^c([emh])\d+$/.exec(x.q[0]||''),lv=m&&m[1];
    if(nm)title=nm+' تحدّاك في المحاسبة ⚔️';
    desc=(nm?'جاب':'صديقك جاب')+' '+s+' من '+c+(lv?' في المستوى '+LV[lv]:'')+'. تقدر تغلبه؟ نفس الأسئلة بالضبط.';
    if(lv&&c===10&&s<=10)img=base+'og/ch-'+lv+'-'+s+'.jpg'}
  if(bot)return small(u,title,desc,img);
  const res=await env.ASSETS.fetch(new Request(new URL('/',u)));let html=await res.text();
  const meta=`<meta property="og:type" content="website"><meta property="og:site_name" content="منصة عمار بن ياسر"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:url" content="${esc(u.href)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${img}"><meta name="description" content="${esc(desc)}">`;
  html=html.replace(/<meta (property="og:[^"]*"|name="twitter:[^"]*"|name="description")[^>]*>/g,'').replace(/<title>[^<]*<\/title>/,'<base href="/"><title>'+esc(title)+'</title>'+meta);
  return new Response(html,{headers:{'content-type':'text/html; charset=utf-8','cache-control':'public, max-age=300'}})}};
