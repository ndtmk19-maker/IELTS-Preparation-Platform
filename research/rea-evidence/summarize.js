const fs=require('fs');
const out={};
for(const f of fs.readdirSync('ev').filter(f=>f.endsWith('.json'))){
  let j; try{j=JSON.parse(fs.readFileSync('ev/'+f))}catch(e){continue}
  const n=j.normalized_result||{};
  const scripts=(n.scripts?.items||[]);
  const sOrig={}; for(const s of scripts){const o=s.origin||'inline';sOrig[o]=(sOrig[o]||0)+1}
  const urls=scripts.map(s=>s.url).filter(Boolean);
  const fw=new Set();
  const all=urls.join(' ')+' '+(n.resources||[]).map(r=>r.url).join(' ');
  [['jquery','jQuery'],['wp-content','WordPress'],['wp-includes','WordPress'],['_next','Next.js'],['react','React'],['vue','Vue'],['angular','Angular'],['gtm','Google Tag Manager'],['googletagmanager','Google Tag Manager'],['bootstrap','Bootstrap'],['cloudflare','Cloudflare'],['onetrust','OneTrust consent'],['cookiebot','Cookiebot'],['hotjar','Hotjar'],['clarity','MS Clarity'],['adsbygoogle','AdSense'],['googlesyndication','AdSense'],['youtube','YouTube embed'],['sitecore','Sitecore'],['drupal','Drupal'],['gatsby','Gatsby'],['nuxt','Nuxt'],['facebook','Meta pixel'],['recaptcha','reCAPTCHA'],['blogger','Blogger'],['blogspot','Blogger'],['typekit','Adobe Fonts'],['fonts.googleapis','Google Fonts'],['webflow','Webflow'],['hubspot','HubSpot'],['intercom','Intercom'],['tiktok','TikTok pixel'],['contentful','Contentful'],['optimizely','Optimizely'],['akamai','Akamai'],['livewire','Laravel Livewire'],['alpine','Alpine.js'],['swiper','Swiper'],['slick','Slick carousel'],['owl','Owl carousel']].forEach(([k,v])=>{if(all.toLowerCase().includes(k))fw.add(v)});
  const acc=(n.accessibility?.nodes||[]);
  const roles={}; for(const a of acc){if(!a.ignored){roles[a.role]=(roles[a.role]||0)+1}}
  const landmarks=['banner','navigation','main','contentinfo','search','complementary','form','dialog'].reduce((m,r)=>{m[r]=roles[r]||0;return m},{});
  const headings=acc.filter(a=>a.role==='heading'&&a.name).map(a=>a.name).slice(0,25);
  const links=acc.filter(a=>a.role==='link'&&a.name).map(a=>a.name);
  const imgs=acc.filter(a=>a.role==='image'); const imgNoName=imgs.filter(a=>!a.name).length;
  const resTypes={}; for(const r of n.resources||[]){resTypes[r.type]=(resTypes[r.type]||0)+1}
  const st=n.storage||{};
  out[f.replace('.json','')]={title:n.target?.title,url:n.target?.url,domNodes:n.dom?.total_nodes,scripts:scripts.length,scriptOrigins:sOrig,signals:[...fw],landmarks,headings,linkCount:links.length,navSample:links.slice(0,40),images:imgs.length,imagesWithoutName:imgNoName,resourceTypes:resTypes,storage:JSON.stringify(st).slice(0,400),completeness:n.completeness?.status};
}
fs.writeFileSync('summary.json',JSON.stringify(out,null,1));
for(const [k,v] of Object.entries(out)) console.log(k, '|', v.title,'| dom',v.domNodes,'| scripts',v.scripts,'| signals',v.signals.join(','),'| landmarks',JSON.stringify(v.landmarks),'| imgs',v.images,'noalt',v.imagesWithoutName,'|res',JSON.stringify(v.resourceTypes));
