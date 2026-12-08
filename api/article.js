const origin = 'https://boost5.vercel.app';
const db = 'https://ynddobhyymfapkltlqbq.supabase.co';
const key = 'sb_publishable_CUIJh2wG9ocUFaFH52DsuA_Lu6lZ9CM';
const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

module.exports = async function(req,res) {
 const id = req.query.article;
 if(typeof id !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return res.status(400).send('Lien invalide');
 try {
  const url = new URL(db+'/rest/v1/actualites');
  url.search = new URLSearchParams({select:'id,titre,contenu,image_url',id:'eq.'+id,publie:'eq.true',limit:'1'}).toString();
  const response = await fetch(url,{headers:{apikey:key},signal:AbortSignal.timeout(8000)});
  if(!response.ok) throw Error('Database unavailable');
  const [a] = await response.json();
  if(!a) return res.status(404).send('Article introuvable ou non publié.');
  const target = origin+'/?article='+id+'#actualites';
  const share = origin+'/api/article?article='+id;
  let img = origin+'/logo-boost.png';
  try {const u=new URL(a.image_url);if(u.protocol==='https:') img=u.href;}catch{}
  const title = esc(a.titre), description=esc(String(a.contenu||'').replace(/\s+/g,' ').trim().slice(0,220));
  res.setHeader('Content-Type','text/html; charset=utf-8');
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  return res.status(200).send(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} | Boost’Apprentissages</title><meta name="description" content="${description}"><meta property="og:type" content="article"><meta property="og:locale" content="fr_FR"><meta property="og:site_name" content="Boost’Apprentissages"><meta property="og:title" content="${title}"><meta property="og:description" content="${description}"><meta property="og:image" content="${esc(img)}"><meta property="og:url" content="${esc(share)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${description}"><meta name="twitter:image" content="${esc(img)}"></head><body><h1>${title}</h1><p>${description}</p><a href="${esc(target)}">Lire l’article sur Boost’Apprentissages</a><script>location.replace(${JSON.stringify(target)});</script></body></html>`);
 } catch(e) {res.setHeader('Cache-Control','no-store');return res.status(503).send('Actualité temporairement indisponible.');}
};
