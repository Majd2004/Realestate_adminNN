/* BEGIN GENERATED PROPERTY SCHEMA */
/* Shared V1/V2 contract — generated into both browser clients. No silent coercion. */
(function (g) {
  'use strict';
  const isObject = x => x !== null && typeof x === 'object' && !Array.isArray(x);
  const isId = x => typeof x === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(x);
  const blank = x => x === undefined || x === null || x === '';
  // Monetary values enter in AED, but every calculation is in integer fils.
  const toFils = x => {
    if(typeof x!=='number'||!Number.isFinite(x)||Math.abs(x)>1000000000||!/^[-]?\d+(?:\.\d{1,2})?$/.test(String(x)))return null;
    const sign=x<0?-1:1,parts=String(Math.abs(x)).split('.');
    return sign*(Number(parts[0])*100+Number((parts[1]||'').padEnd(2,'0')));
  };
  const bps = x => {
    const n=toFils(x);return n!==null&&n>0&&n<=10000?n:null;
  };
  const money = x => toFils(x)!==null;
  const fromFils=x=>x===null?null:x/100;
  const isPositive=x=>money(x)&&x>0;
  const isNonnegative=x=>money(x)&&x>=0;
  const listOf=x=>Array.isArray(x)?x:[];
  const countOf=s=>blank(s.count)&&s.kind!=='monthly'?1:Number.isSafeInteger(s.count)&&s.count>0&&s.count<=600?s.count:null;
  const validOffset=x=>Number.isSafeInteger(x)&&x>=0&&x<=1200;
  const recurring=s=>s.kind==='monthly'||(s.kind==='post'&&countOf(s)>1);
  function priceFor(u,pl){
    return !blank(pl?.price)?(isPositive(pl.price)?pl.price:null):isPositive(u?.price)?u.price:null;
  }
  function feesFor(u,pl){
    if(!blank(pl?.purchaseCosts))return isNonnegative(pl.purchaseCosts)?pl.purchaseCosts:null;
    // A changed price can change taxes/fees; never silently reuse the base fee.
    if(!blank(pl?.price)&&pl.price!==u?.price)return null;
    return isNonnegative(u?.purchaseCosts)?u.purchaseCosts:null;
  }
  function planCost(u,pl){
    const price=priceFor(u,pl), fees=feesFor(u,pl), pf=toFils(price), ff=toFils(fees);
    const total=pf!==null&&ff!==null?fromFils(pf+ff):null;
    const result={price,fees,total,down:null,monthly:null,handover:null,before:null,post:null,postPercent:null,postMonths:null,rows:[],monthlyReason:'no-plan'};
    if(pf===null||!pl||!Array.isArray(pl.stages)||!pl.stages.length||pl.stages.length>500)return result;
    const st=pl.stages,ps=st.map(s=>isObject(s)?bps(s.percent):null);
    if(ps.some(x=>x===null)||ps.reduce((a,b)=>a+b,0)!==10000||st.some(s=>!stageKinds.has(s.kind)||countOf(s)===null||(!recurring(s)&&countOf(s)!==1)))return {...result,monthlyReason:'invalid-plan'};
    // Largest remainder preserves total exactly, deterministic by input order.
    let rows=st.map((s,i)=>{const prod=BigInt(pf)*BigInt(ps[i]);return {stage:s,i,bps:ps[i],fils:Number(prod/10000n),rem:Number(prod%10000n)}});
    const left=pf-rows.reduce((a,b)=>a+b.fils,0);
    for(const r of [...rows].sort((a,b)=>b.rem-a.rem||a.i-b.i).slice(0,left))r.fils++;
    const deltas=new Map();let known=true,hasRecurring=false,postMonths=0,postMonthKnown=true;
    const add=(m,amt)=>deltas.set(m,(deltas.get(m)||0)+amt);
    for(const r of rows){
      const s=r.stage,k=countOf(s),base=Math.floor(r.fils/k),rem=r.fils%k;
      r.count=k;r.amount=fromFils(r.fils);r.each=fromFils(base);r.extraCount=rem;r.baseCount=k-rem;r.last=fromFils(base+(rem?1:0));
      if(recurring(s)){
        hasRecurring=true;if(!validOffset(s.firstMonth))known=false;
        else{add(s.firstMonth,base);add(s.firstMonth+k,-base);if(rem){add(s.firstMonth+k-rem,1);add(s.firstMonth+k,-1)}}
      }
      if(s.kind==='post'&&recurring(s)){if(!validOffset(s.firstMonth))postMonthKnown=false;else postMonths=Math.max(postMonths,s.firstMonth+k-1)}
    }
    let peak=0,running=0;for(const m of [...deltas.keys()].sort((a,b)=>a-b)){running+=deltas.get(m);peak=Math.max(peak,running)}
    const group=(...k)=>fromFils(rows.filter(r=>k.includes(r.stage.kind)).reduce((a,r)=>a+r.fils,0));
    const sumBps=(...k)=>rows.filter(r=>k.includes(r.stage.kind)).reduce((a,r)=>a+r.bps,0)/100;
    return {...result,rows,down:rows.some(r=>r.stage.kind==='booking')?group('booking'):null,handover:group('handover'),before:group('booking','phase','monthly'),post:group('post'),postPercent:sumBps('post'),postMonths:postMonthKnown?postMonths:null,monthly:hasRecurring&&known?fromFils(peak):null,monthlyReason:hasRecurring?(known?'scheduled':'unknown-schedule'):'no-recurring'};
  }
  const planTotal=st=>{const parts=listOf(st).map(s=>isObject(s)?bps(s.percent):null);return parts.some(x=>x===null)?null:parts.reduce((a,b)=>a+b,0)};
  const safeRelative=x=>typeof x==='string'&&x.length<=512&&/^media\/[A-Za-z0-9._/-]+$/.test(x)&&!x.split('/').some(v=>!v||v.length>128||v==='.'||v==='..'||v.toLowerCase()==='.git')&&!x.includes('\\');
  const unsafeChar=/[\x00-\x20\x7f-\x9f\\\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/u;
  const safeHttps=x=>{
    if(typeof x!=='string'||x.length>4096||!/^https:\/\//i.test(x)||unsafeChar.test(x)||/%(?![a-f0-9]{2})/i.test(x)||/%(?:25)*(?:0[0-9a-f]|1[0-9a-f]|7f|5c)/i.test(x))return false;
    try{
      const authority=x.match(/^https:\/\/([^/?#]+)/i)?.[1]||'',u=new URL(x);
      if(u.protocol!=='https:'||!u.hostname||u.username||u.password||u.port||!authority||/[%@]/.test(authority)||authority.endsWith('.')||!u.hostname.includes('.')||!/^([a-z0-9-]+\.)+[a-z0-9-]+$/i.test(u.hostname)||/^\d+(?:\.\d+){3}$/.test(u.hostname)||/\.(?:local|localhost|internal|test)$/i.test(u.hostname))return false;
      // Reject encoded control and bidi characters, including double encoding.
      let decoded=x;for(let i=0;i<3;i++){let next;try{next=decodeURIComponent(decoded)}catch{break}if(/[\x00-\x1f\x7f-\x9f\\\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/u.test(next))return false;if(next===decoded)break;decoded=next}
      if(u.hostname.toLowerCase()==='raw.githubusercontent.com'){const raw=x.match(/^https:\/\/[^/?#]+(\/[^?#]*)?/i)?.[1]||'';if(/%(?:2e|2f|5c|25)/i.test(raw)||raw.split('/').slice(1).some(v=>v==='.'||v==='..'||v===''))return false;}
      return true;
    }catch{return false}
  };
  const safeAsset=x=>safeRelative(x)||safeHttps(x);
  // Public attachment links must not carry common access credentials or signed URLs.
  function publicDocumentLink(x){
    if(safeRelative(x))return true;
    if(!safeHttps(x))return false;
    try{
      const u=new URL(x),credential=/^(?:token|access[-_]?token|auth|authorization|api[-_]?key|key|sig|signature|password|credential|x-amz-.*|x-goog-.*|se|sp|sv)$/i;
      const decoded=value=>{let t=value;for(let i=0;i<3;i++){try{const d=decodeURIComponent(t);if(d===t)break;t=d}catch{break}}return t};
      if([...u.searchParams.keys()].some(k=>credential.test(decoded(k))))return false;
      // Fragment credentials can be delivered to client-side applications too.
      const fragment=decoded(u.hash.slice(1));if(fragment.split(/[?&;#]/).some(part=>part.includes('=')&&credential.test(part.split('=',1)[0])))return false;
      return true;
    }catch{return false}
  }
  // Keep legacy catalogues readable, but block republication of recognizable
  // credential-bearing URLs. Never silently rewrite existing records.
  function publicLinkIssues(c){
    const issues=[],check=(value,path)=>{if(value&&!publicDocumentLink(value))issues.push({path,code:'PUBLIC_LINK',message:'استخدم رابطاً عاماً دون بيانات اعتماد أو توقيع مؤقت'});};
    const settings=c?.settings||{};for(const k of ['logo','hero'])check(settings[k],'$.settings.'+k);
    for(const [i,p] of listOf(c?.projects).entries()){
      const pp='$.projects['+i+']';if(!isObject(p))continue;
      for(const k of ['map','permitUrl'])check(p[k],pp+'.'+k);
      listOf(p.gallery).forEach((v,j)=>check(v,pp+'.gallery['+j+']'));
      listOf(p.assets).forEach((a,j)=>{if(isObject(a))check(a.url,pp+'.assets['+j+'].url')});
    }
    return issues;
  }
  // One exact-case path in the current repository+branch; other HTTPS URLs are external.
  // Never URL-normalize an unsafe same-source path into an apparently valid reference.
  function mediaReference(value,base=''){
    if(safeRelative(value))return {kind:'internal',path:value};
    if(!safeHttps(value))return {kind:'invalid',path:''};
    let u;try{u=new URL(value);const src=new URL(base);if(u.hostname.toLowerCase()==='raw.githubusercontent.com'&&src.hostname.toLowerCase()==='raw.githubusercontent.com'&&u.port===src.port){
      const a=u.pathname.split('/'),b=src.pathname.split('/'),branch=b.slice(3,-1),sameRepo=a[1]?.toLowerCase()===b[1]?.toLowerCase()&&a[2]?.toLowerCase()===b[2]?.toLowerCase();
      if(sameRepo){const tail=a.slice(3),prefixes=[branch,['refs','heads',...branch]];for(const prefix of prefixes){if(prefix.length&&prefix.every((v,i)=>tail[i]===v)){const part=tail.slice(prefix.length).join('/');if(part.startsWith('media/')||part==='media')return safeRelative(part)?{kind:'internal',path:part}:{kind:'invalid',path:''};}}}
    }}catch{}
    return {kind:'external',path:''};
  }
  const demoID=x=>typeof x==='string'&&/^demo(?:-|_|$)/i.test(x);
  const demoFile=x=>{if(typeof x!=='string')return false;let v=x;for(let i=0;i<3;i++){try{let q=decodeURIComponent(v);if(q===v)break;v=q}catch{break}}return /(?:^|\/)(?:demo|demo-media)(?:\/|$)|(?:^|\/)(?:brochure-sample|layout-sample)\.pdf(?:$|[?#])/i.test(v)};
  function demoEvidence(c){
    const out=[];const add=(x,where)=>{if(demoFile(x))out.push(where)};
    if(c?.settings){add(c.settings.hero,'settings.hero');add(c.settings.logo,'settings.logo')}
    listOf(c?.projects).forEach((p,i)=>{
      if(!p||typeof p!=='object')return;
      if(demoID(p.id)||p.demoOrigin===true)out.push('projects['+i+'].origin');
      listOf(p.gallery).forEach((x,j)=>add(x,'projects['+i+'].gallery['+j+']'));
      listOf(p.assets).forEach((a,j)=>{if(a)add(a.url,'projects['+i+'].assets['+j+']')});
    });return out;
  }
  // Calendar days, not implicit UTC conversion, for UAE publication.
  const day=x=>{
    if(typeof x!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(x))return null;
    const t=Date.parse(x+'T00:00:00Z');return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===x?t:null;
  };
  // Legacy snapshots may have no publication sequence, but new publications do.
  function publicationTime(value){
    if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(value))return null;
    const t=Date.parse(value);if(!Number.isFinite(t))return null;const iso=new Date(t).toISOString();return (value.length===20?iso.replace('.000Z','Z'):iso)===value?t:null;
  }
  function publicationOrder(candidate,old){
    if(!old)return 'first';
    const a=projectPublic(candidate),b=projectPublic(old);
    if(JSON.stringify(a)===JSON.stringify(b))return 'same';
    const x=a.publicationSequence,y=b.publicationSequence;
    if(Number.isSafeInteger(y))return Number.isSafeInteger(x)&&x>y?'newer':'unconfirmed';
    if(Number.isSafeInteger(x))return 'newer';
    const t=publicationTime(a.publishedAt),prev=publicationTime(b.publishedAt);
    return t!==null&&prev!==null&&t>prev?'newer':'unconfirmed';
  }
  function nextPublication(base,revision,now=Date.now()){
    const n=base?.publicationSequence??0;
    if(!Number.isSafeInteger(n)||n<0||n===Number.MAX_SAFE_INTEGER)throw Error('رقم نشر غير صالح؛ يلزم تسوية الإصدار');
    return {revision,publishedAt:new Date(now).toISOString(),publicationSequence:n+1};
  }
  const uaeday=(now=Date.now())=>new Date(now+4*3600000).toISOString().slice(0,10);
  const sourceOK=x=>typeof x==='string'&&x.trim().length>=3&&!/^(?:unknown|n\/a|none|assumption|test|غير معروف|غير مؤكد|غير موثق|افتراض|تجريبي|مثال)(?:\s|$)/i.test(x.trim());
  function freshness(source,verifiedAt,maxDays=30,today=uaeday()){
    const current=day(today),date=day(verifiedAt);
    if(!sourceOK(source)||current===null||date===null||date>current)return 'unknown';
    return current-date<=maxDays*86400000?'fresh':'stale';
  }
  const visibleUnit=u=>!!u&&!['hidden','archived'].includes(u.visibility);
  const viableUnit=u=>visibleUnit(u)&&u.availability!=='sold';
  const visiblePlan=l=>!!l&&!['hidden','archived'].includes(l.visibility);
  function quoteReview(p,u,l,today=uaeday()){
    const priceOwner=l&&!blank(l.price)?l:u,feeOwner=l&&!blank(l.purchaseCosts)?l:(!blank(l?.price)&&l.price!==u?.price?null:u);
    return {price:freshness(priceOwner?.priceSource,priceOwner?.priceVerifiedAt,30,today),
      fees:feesFor(u,l)===null?'unknown':freshness(feeOwner?.feesSource,feeOwner?.feesVerifiedAt,30,today),
      availability:freshness(u?.availabilitySource,u?.availabilityVerifiedAt,30,today),
      plan:l?freshness(l.planSource,l.planVerifiedAt,30,today):'unknown',
      delivery:freshness(p?.deliverySource,p?.deliveryVerifiedAt,90,today)};
  }
  function rentalEstimate(u,l,today=uaeday()){
    const price=priceFor(u,l),fees=feesFor(u,l),r=u?.rent,ex=u?.expenses,v=u?.vacancyLoss;
    if(!['market','developer','lease'].includes(u?.yieldMethod)||freshness(u?.yieldSource,u?.yieldVerifiedAt,90,today)!=='fresh'||!isPositive(price)||!isNonnegative(r)||!isNonnegative(ex)||!isNonnegative(v)||v>r)return null;
    const gross=100*r/price,netIncome=r-v-ex,net=fees===null?null:100*netIncome/(price+fees);
    return Number.isFinite(gross)&&(net===null||Number.isFinite(net))?{gross,net,netIncome,rent:r,expenses:ex,vacancy:v,fees}:null;
  }
  const offerFields=['id','title','details','scope','unitId','planId','kind','amount','basis','source','verifiedAt','starts','expires','timezone','enabled'];
  function offerComplete(o){
    if(!isObject(o)||!isId(o.id)||!['project','unit','plan'].includes(o.scope)||!sourceOK(o.source)||typeof o.title!=='string'||!o.title.trim()||typeof o.details!=='string'||!o.details.trim()||o.timezone!=='Asia/Dubai'||day(o.starts)===null||day(o.expires)===null||day(o.starts)>day(o.expires)||day(o.verifiedAt)===null)return false;
    if(o.scope==='project'&&(o.unitId||o.planId)||o.scope==='unit'&&(!isId(o.unitId)||o.planId)||o.scope==='plan'&&(!isId(o.unitId)||!isId(o.planId)))return false;
    return ['price','fees','other'].includes(o.basis)&&(o.kind==='percent'&&bps(o.amount)!==null||o.kind==='fixed'&&isPositive(o.amount)||o.kind==='benefit'&&blank(o.amount));
  }
  function activeOffers(p,u,l,today=uaeday()){
    if(!viableUnit(u)||l&&!visiblePlan(l))return [];
    return listOf(p?.offers).filter(o=>o?.enabled===true&&offerComplete(o)&&freshness(o.source,o.verifiedAt,30,today)==='fresh'&&o.starts<=today&&today<=o.expires&&(
      o.scope==='project'||o.scope==='unit'&&o.unitId===u.id||o.scope==='plan'&&o.unitId===u.id&&o.planId===l?.id));
  }
  const displayTags=p=>listOf(p?.tags).filter(t=>typeof t==='string'&&!/(خصم|خصومات|عرض خاص|عروض|لفترة محدودة|إعفاء|كاش باك|discount|special offer|cashback|promotion|limited time|waiver)/i.test(t));
  // Older published catalogs remain readable with explicit unknown labels.
  // Commercial publication from the admin requires current field-level attestations.
  function publicationIssues(c,today=uaeday()){
    if(c?.isDemo===true)return [];
    let issues=[];const add=(path,msg)=>issues.push(path+' — '+msg);
    listOf(c?.projects).forEach((p,i)=>{
      const pp='projects['+i+']';
      if(!['ready','offplan','underway'].includes(p.status)||freshness(p.deliverySource,p.deliveryVerifiedAt,90,today)!=='fresh'||p.status!=='ready'&&!p.delivery)add(pp+'.delivery','وثّق حالة البناء والتسليم ومصدرهما وتاريخ التحقق');
      for(const [j,u] of listOf(p.units).entries()){
        if(!viableUnit(u))continue;
        const up=pp+'.units['+j+']';
        if(!isPositive(u.area))add(up+'.area','أدخل مساحة الوحدة المعتمدة');
        if(!['available','check'].includes(u.availability)||freshness(u.availabilitySource,u.availabilityVerifiedAt,30,today)!=='fresh')add(up+'.availability','وثّق آخر استعلام عن التوفر، أو دوّن أنه يحتاج تأكيداً');
        if(freshness(u.priceSource,u.priceVerifiedAt,30,today)!=='fresh')add(up+'.price','وثّق سعر الوحدة ومصدره وتاريخ التحقق');
        if(isNonnegative(u.purchaseCosts)&&freshness(u.feesSource,u.feesVerifiedAt,30,today)!=='fresh')add(up+'.purchaseCosts','الرسوم المعروضة تحتاج مصدر تحقق أو تُترك مجهولة');
        for(const [k,l] of listOf(u.plans).entries()){
          if(!visiblePlan(l))continue;
          const lp=up+'.plans['+k+']',v=quoteReview(p,u,l,today);
          if(v.plan!=='fresh')add(lp+'.planVerifiedAt','خطة الدفع تحتاج وثيقة/مصدر وراجعت معلومات حديث؛ القالب لا يعد معتمداً');
          if(v.price!=='fresh')add(lp+'.price','سعر الخطة يحتاج مصدر تحقق حديث');
          if(feesFor(u,l)!==null&&v.fees!=='fresh')add(lp+'.purchaseCosts','رسوم الخطة تحتاج مصدر تحقق حديث');
        }
      }
      for(const [j,o] of listOf(p.offers).entries()){
        if(o?.enabled===true&&(!offerComplete(o)||freshness(o.source,o.verifiedAt,30,today)!=='fresh'||o.expires<today))add(pp+'.offers['+j+']','أوقف العرض المنتهي أو غير الموثق، أو حدّث شروطه ومصدره');
      }
    });return issues;
  }
  // Strict recursive projection: no arbitrary nested object or private property
  // is carried to the published result. Validate source BEFORE using it.
  const variantSource=x=>typeof x==='string'&&/^media\/sha256\/[a-f0-9]{64}\.(?:jpg|png|webp)$/.test(x);
  const variantPath=x=>typeof x==='string'&&/^media\/sha256\/[a-f0-9]{64}\.webp$/.test(x);
  const variantKeys=['source','small','smallWidth','smallHeight','medium','mediumWidth','mediumHeight'];
  function photoVariantValid(v,gallery){
    if(!isObject(v)||!variantSource(v.source)||!listOf(gallery).includes(v.source)||!variantPath(v.small)||!variantPath(v.medium)||new Set([v.source,v.small,v.medium]).size!==3)return false;
    const dims=(w,h,max)=>Number.isSafeInteger(w)&&Number.isSafeInteger(h)&&w>=1&&h>=1&&w<=max&&h<=2*max;
    return dims(v.smallWidth,v.smallHeight,360)&&dims(v.mediumWidth,v.mediumHeight,768)&&v.smallWidth<v.mediumWidth&&v.smallHeight<=v.mediumHeight&&Math.abs(v.smallWidth*v.mediumHeight-v.mediumWidth*v.smallHeight)<=v.mediumWidth+v.mediumHeight;
  }
  function projectPublic(c,workspace=false){
    function take(o,keys){const out={};for(const k of keys){const v=o?.[k];if(v===null||['string','number','boolean'].includes(typeof v))out[k]=v}return out}
    const strings=x=>listOf(x).filter(v=>typeof v==='string').slice();
    const objList=x=>listOf(x).filter(isObject);
    return {schemaVersion:c?.schemaVersion,...(c?.schemaVersion===2?{format:c.format}:{}),...take(c,['revision','publishedAt','publicationSequence','isDemo','currency']),settings:take(c?.settings,settingsKeys),projects:objList(c?.projects).filter(p=>!workspace||p.localStatus==='published').map(p=>({
      ...take(p,['id','name','developer','emirate','area','description','status','delivery','permit','permitUrl','map','updatedAt','featured','deliverySource','deliveryVerifiedAt']),
      tags:strings(p.tags),gallery:strings(p.gallery),...(listOf(p.galleryVariants).length?{galleryVariants:objList(p.galleryVariants).map(v=>take(v,variantKeys))}:{}),offer:take(p.offer,['title','details','expires']),offers:objList(p.offers).map(o=>take(o,offerFields)),assets:objList(p.assets).map(a=>take(a,['id','title','type','url','unitId','mime','sizeBytes','sizeOrigin','documentFormat','documentLanguage','documentDate','documentVersion','documentSource'])),
      units:objList(p.units).map(u=>({...take(u,['id','type','area','price','availability','visibility','rent','expenses','vacancyLoss','purchaseCosts','yieldSource','yieldMethod','yieldVerifiedAt','priceSource','priceVerifiedAt','feesSource','feesVerifiedAt','availabilitySource','availabilityVerifiedAt']),plans:objList(u.plans).map(l=>({...take(l,['id','name','price','purchaseCosts','visibility','priceSource','priceVerifiedAt','feesSource','feesVerifiedAt','planSource','planVerifiedAt']),stages:objList(l.stages).map(st=>take(st,['name','kind','percent','timing','count','firstMonth','dueDay']))}))}))
    }))};
  }
  const stageKinds = new Set(['booking','monthly','phase','handover','post']);
  const settingsKeys = ['name','subtitle','headline','description','phone','logo','hero','footer'];
  const maxIssues = 200;
  function checkCatalog(c, mode = 'public') {
    const issues = [], draft = mode === 'workspace';
    const fail = (path, code, message) => {if (issues.length < maxIssues) issues.push({path,code,message});};
    function obj(x,path){if(!isObject(x)){fail(path,'OBJECT','يجب أن يكون كائناً');return false}return true}
    function text(x,path,required=false,max=20000){if(x===undefined&&!required)return;if(typeof x!=='string'||x.length>max||(required&&!x.trim()))fail(path,'TEXT','قيمة نصية غير صالحة')}
    function texts(x,keys,path){for(const k of keys)text(x[k],path+'.'+k)}
    function list(x,path,required=false,max=2000){if(x===undefined&&!required)return [];if(!Array.isArray(x)||x.length>max){fail(path,'ARRAY','قائمة غير صالحة أو تتجاوز الحد');return []}return x}
    function stringList(x,path,max){list(x,path,false,max).forEach((v,i)=>text(v,`${path}[${i}]`,true,4096))}
    function identifier(o,path,seen){if(!isId(o.id))fail(path+'.id','ID','معرف ناقص أو غير صالح');else if(seen.has(o.id))fail(path+'.id','DUPLICATE_ID','معرف مكرر');else seen.add(o.id)}
    function dateField(x,path){if(!blank(x)&&day(x)===null)fail(path,'DATE','تاريخ تقويمي غير صالح')}
    function sourceFields(o,path,keys){for(const k of keys){text(o[k+'Source'],path+'.'+k+'Source');dateField(o[k+'VerifiedAt'],path+'.'+k+'VerifiedAt')}}
    function enumField(x,path,values){if(!blank(x)&&!values.includes(x))fail(path,'ENUM','قيمة اختيار غير مدعومة')}
    function positive(x,path,required=false){if(blank(x)&&(!required||draft))return;if(!money(x)||(!draft&&x<=0))fail(path,'NUMBER','رقم موجب غير صالح')}
    function nonnegative(x,path){if(blank(x))return;if(!money(x)||(!draft&&x<0))fail(path,'NUMBER','رقم غير صالح')}
    if(!obj(c,'$'))return {ok:false,issues};
    if(![1,2].includes(c.schemaVersion))fail('$.schemaVersion','SCHEMA_UNSUPPORTED','إصدار الكتالوج غير مدعوم؛ يلزم محول معتمد');
    if(c.schemaVersion===2&&(c.format!=='uae-property-catalog-v2'||c.currency!=='AED'))fail('$.format','V2_CONTRACT','هوية مخطط V2 أو عملته غير صحيحة');
    texts(c,['revision','publishedAt'],'$');if(c.publicationSequence!==undefined&&(!Number.isSafeInteger(c.publicationSequence)||c.publicationSequence<1||!publicationTime(c.publishedAt)||typeof c.revision!=='string'||!c.revision.trim()))fail('$.publicationSequence','PUBLICATION_SEQUENCE','رقم إصدار النشر أو تاريخ النشر غير صالح');if(c.currency!==undefined&&c.currency!=='AED')fail('$.currency','CURRENCY','العملة المدعومة AED فقط');if(c.isDemo!==undefined&&typeof c.isDemo!=='boolean')fail('$.isDemo','BOOLEAN','علامة التجربة غير صالحة');
    if(obj(c.settings,'$.settings')){texts(c.settings,settingsKeys,'$.settings');if(!draft)for(const k of ['logo','hero'])if(c.settings[k]&&!safeAsset(c.settings[k]))fail('$.settings.'+k,'URL','مسار أو رابط غير صالح')}
    const pids=new Set();
    list(c.projects,'$.projects',true,2000).forEach((p,pi)=>{
      const pp=`$.projects[${pi}]`;if(!obj(p,pp))return;identifier(p,pp,pids);text(p.name,pp+'.name',!draft);texts(p,['developer','emirate','area','description','status','delivery','permit','permitUrl','map','updatedAt'],pp);
      sourceFields(p,pp,['delivery']);dateField(p.updatedAt,pp+'.updatedAt');
      enumField(p.status,pp+'.status',['ready','offplan','underway']);
      if(!blank(p.delivery)&&(typeof p.delivery!=='string'||!(day(p.delivery)!==null||/^\d{4}-\d{2}$/.test(p.delivery)&&day(p.delivery+'-01')!==null)))fail(pp+'.delivery','DATE','موعد التسليم غير صالح');
      if(p.featured!==undefined&&typeof p.featured!=='boolean')fail(pp+'.featured','BOOLEAN','علامة الإبراز غير صالحة');
      if(draft&&p.localStatus!==undefined&&!['draft','published','archived'].includes(p.localStatus))fail(pp+'.localStatus','STATUS','حالة العمل غير صالحة');
      stringList(p.tags,pp+'.tags',200);stringList(p.gallery,pp+'.gallery',300);if(!draft){listOf(p.gallery).forEach((x,i)=>{if(!safeAsset(x))fail(pp+'.gallery['+i+']','URL','مسار أو رابط غير صالح')});for(const k of ['map','permitUrl'])if(p[k]&&!safeHttps(p[k]))fail(pp+'.'+k,'URL','رابط HTTPS غير صالح')}
      if(p.galleryVariants!==undefined){const seen=new Set();list(p.galleryVariants,pp+'.galleryVariants',false,300).forEach((v,i)=>{const vp=pp+'.galleryVariants['+i+']';if(!photoVariantValid(v,p.gallery)||seen.has(v?.source))fail(vp,'IMAGE_VARIANT','نسخ الصورة غير مطابقة للمعرض أو الأبعاد/المسارات غير صالحة');else seen.add(v.source)})}
      if(p.offer!==undefined&&p.offer!==null&&obj(p.offer,pp+'.offer'))texts(p.offer,['title','details','expires'],pp+'.offer');
      const uids=new Set();
      list(p.units,pp+'.units',true,1000).forEach((u,ui)=>{
        const up=`${pp}.units[${ui}]`;if(!obj(u,up))return;identifier(u,up,uids);text(u.type,up+'.type',!draft);texts(u,['availability','yieldSource'],up);enumField(u.availability,up+'.availability',['available','check','sold']);enumField(u.visibility,up+'.visibility',['visible','hidden','archived']);enumField(u.yieldMethod,up+'.yieldMethod',['market','developer','lease','assumption']);sourceFields(u,up,['price','fees','availability','yield']);positive(u.price,up+'.price',true);positive(u.area,up+'.area');for(const k of ['rent','expenses','vacancyLoss','purchaseCosts'])nonnegative(u[k],up+'.'+k);
        const lids=new Set();list(u.plans,up+'.plans',false,500).forEach((l,li)=>{
          const lp=`${up}.plans[${li}]`;if(!obj(l,lp))return;identifier(l,lp,lids);text(l.name,lp+'.name',!draft);enumField(l.visibility,lp+'.visibility',['visible','hidden','archived']);sourceFields(l,lp,['price','fees','plan']);positive(l.price,lp+'.price');nonnegative(l.purchaseCosts,lp+'.purchaseCosts');let total=0,allValid=true;
          const stages=list(l.stages,lp+'.stages',true,500);stages.forEach((s,si)=>{
            const sp=`${lp}.stages[${si}]`;if(!obj(s,sp)){allValid=false;return}text(s.name,sp+'.name',!draft);text(s.timing,sp+'.timing');if(!stageKinds.has(s.kind))fail(sp+'.kind','STAGE_KIND','نوع مرحلة غير صالح');
            if(draft&&blank(s.percent)){allValid=false;}else if((draft&&!money(s.percent))||(!draft&&bps(s.percent)===null)){fail(sp+'.percent','PERCENT','نسبة مرحلة غير صالحة');allValid=false}else total+=toFils(s.percent);
            if((s.kind==='monthly'||(!blank(s.count)))&&!(draft&&blank(s.count))&&(!Number.isSafeInteger(s.count)||(!draft&&s.count<1)||s.count>600))fail(sp+'.count','COUNT','عدد الأقساط غير صالح (1–600)');
            if(!draft&&!recurring(s)&&countOf(s)!==1)fail(sp+'.count','COUNT','الدفعة المنفردة يجب أن تكون مرة واحدة');
            if(!blank(s.firstMonth)&&(!validOffset(s.firstMonth)))fail(sp+'.firstMonth','OFFSET','رقم شهر صحيح من 0 إلى 1200');
            if(!blank(s.dueDay)&&(!Number.isSafeInteger(s.dueDay)||s.dueDay<0||s.dueDay>36500))fail(sp+'.dueDay','DUE_DAY','عدد الأيام بعد الحجز غير صالح');
            if(!draft&&s.kind==='booking'&&!blank(s.dueDay)&&s.dueDay!==0)fail(sp+'.dueDay','TIMING','دفعة الحجز تُستحق في يوم الحجز؛ استخدم مرحلة منفصلة للدفعات اللاحقة');
            if(!draft&&recurring(s)&&!blank(s.dueDay))fail(sp+'.dueDay','TIMING','استخدم شهر البدء للأقساط المتكررة');
            if(!draft&&!recurring(s)&&!blank(s.firstMonth))fail(sp+'.firstMonth','TIMING','شهر البدء للأقساط المتكررة فقط');
          });
          if(!draft&&(!stages.length||(allValid&&total!==10000)))fail(lp+'.stages','PLAN_TOTAL','مجموع نسب خطة '+(typeof l.name==='string'?l.name:'')+' هو '+(total/100).toFixed(2)+'% وليس 100%');
        });
      });
      const offerIds=new Set();list(p.offers,pp+'.offers',false,500).forEach((o,oi)=>{
        const op=pp+'.offers['+oi+']';if(!obj(o,op))return;identifier(o,op,offerIds);
        texts(o,['title','details','scope','unitId','planId','kind','basis','source','timezone'],op);
        enumField(o.scope,op+'.scope',['project','unit','plan']);enumField(o.kind,op+'.kind',['percent','fixed','benefit']);enumField(o.basis,op+'.basis',['price','fees','other']);enumField(o.timezone,op+'.timezone',['Asia/Dubai']);
        if(o.enabled!==undefined&&typeof o.enabled!=='boolean')fail(op+'.enabled','BOOLEAN','تفعيل العرض غير صالح');
        dateField(o.starts,op+'.starts');dateField(o.expires,op+'.expires');dateField(o.verifiedAt,op+'.verifiedAt');
        positive(o.amount,op+'.amount');if(!draft&&o.enabled===true&&!offerComplete(o))fail(op,'OFFER_INCOMPLETE','عرض مفعّل غير مكتمل');
        if(o.unitId&&!uids.has(o.unitId))fail(op+'.unitId','OFFER_SCOPE','الوحدة المرتبطة غير موجودة');
        if(o.planId&&!listOf(listOf(p.units).find(u=>u?.id===o.unitId)?.plans).some(l=>l?.id===o.planId))fail(op+'.planId','OFFER_SCOPE','الخطة المرتبطة غير موجودة');
      });
      const aids=new Set();list(p.assets,pp+'.assets',false,1000).forEach((a,ai)=>{const ap=`${pp}.assets[${ai}]`;if(!obj(a,ap))return;identifier(a,ap,aids);texts(a,['title','type','url','unitId','mime','sizeOrigin','documentFormat','documentLanguage','documentVersion','documentSource'],ap);enumField(a.sizeOrigin,ap+'.sizeOrigin',['declared','measured']);enumField(a.documentFormat,ap+'.documentFormat',['pdf','image','video','link']);enumField(a.documentLanguage,ap+'.documentLanguage',['ar','en','mixed','other']);dateField(a.documentDate,ap+'.documentDate');if(!blank(a.sizeBytes)&&(!Number.isSafeInteger(a.sizeBytes)||a.sizeBytes<=0||a.sizeBytes>2147483648))fail(ap+'.sizeBytes','SIZE','الحجم يجب أن يكون عدداً صحيحاً من البايتات حتى 2 GiB');if(!draft&&!blank(a.sizeBytes)&&!['declared','measured'].includes(a.sizeOrigin))fail(ap+'.sizeOrigin','SIZE_ORIGIN','حدد مصدر الحجم');if(!draft&&a.sizeOrigin&&blank(a.sizeBytes))fail(ap+'.sizeBytes','SIZE','حجم مفقود');enumField(a.type,ap+'.type',['pdf','layout','video','image','other']);enumField(a.mime,ap+'.mime',['application/pdf','image/jpeg','image/png','image/webp','video/mp4','video/webm']);if(!draft&&typeof a.mime==='string'&&a.mime&&((a.type==='pdf'&&a.mime!=='application/pdf')||(a.type==='layout'&&a.mime!=='application/pdf'&&!a.mime.startsWith('image/'))||(a.type==='image'&&!a.mime.startsWith('image/'))||(a.type==='video'&&!a.mime.startsWith('video/'))))fail(ap+'.mime','ASSET_PURPOSE','نوع الملف المكتشف لا يطابق الغرض المختار');if(a.unitId&&!uids.has(a.unitId))fail(ap+'.unitId','ASSET_SCOPE','مرفق مرتبط بوحدة غير موجودة');if(!draft&&!safeAsset(a.url))fail(ap+'.url','URL','مسار أو رابط غير صالح')});
    });
    if(!draft&&c.isDemo!==true)for(const path of demoEvidence(c))fail('$.'+path,'DEMO_ORIGIN','محتوى تجريبي لا يُنشر بوضع حقيقي');
    return {ok:issues.length===0,issues};
  }
  const catalogFile=version=>version===1?'catalog.json':version===2?'catalog-v2.json':null;
  // Pure, lossless upgrade of the existing data shape. V2 explicitly marks
  // currency and format; missing verification values remain unknown.
  function migrationPlan(input,sourceBase='',mode='workspace'){
    const checked=checkCatalog(input,mode);
    if(!checked.ok)return {ok:false,issues:checked.issues};
    const candidate=JSON.parse(JSON.stringify(input));
    const mappings=[],refs=[],unknown=[],extraFields=[],warnings=[];
    const note=(o,k,path)=>{if(blank(o[k]))unknown.push(path+'.'+k)};
    const review=(o,keys,path)=>{for(const k of keys){note(o,k+'Source',path);note(o,k+'VerifiedAt',path)}};
    function resource(o,k,path){
      const value=o[k];if(blank(value))return;
      const ref=mediaReference(value,sourceBase);
      refs.push({field:path,kind:ref.kind,path:ref.path||'',value});
      if(ref.kind==='invalid')warnings.push({path,code:'INVALID_MEDIA'});
      // Preserve exact URL strings (including query/hash). Same-source absolute
      // links are explicitly annotated as needing the legacy source retained.
      if(ref.kind==='internal'&&value!==ref.path)warnings.push({path,code:'LEGACY_ABSOLUTE_MEDIA'});
    }
    resource(candidate.settings,'logo','$.settings.logo');resource(candidate.settings,'hero','$.settings.hero');
    for(const [pi,p] of candidate.projects.entries()){
      const pp='$.projects['+pi+']';
      mappings.push({kind:'project',id:p.id,old:pp,new:pp,status:p.localStatus??'unknown'});
      review(p,['delivery'],pp);
      listOf(p.gallery).forEach((_,i)=>resource(p.gallery,i,pp+'.gallery['+i+']'));
      listOf(p.galleryVariants).forEach((v,i)=>{for(const k of ['small','medium'])resource(v,k,pp+'.galleryVariants['+i+'].'+k)});
      for(const [ai,a] of listOf(p.assets).entries()){const ap=pp+'.assets['+ai+']';mappings.push({kind:'asset',id:a.id,old:ap,new:ap,projectId:p.id,unitId:a.unitId??''});resource(a,'url',ap+'.url')}
      for(const [ui,u] of listOf(p.units).entries()){
        const up=pp+'.units['+ui+']';mappings.push({kind:'unit',id:u.id,projectId:p.id,old:up,new:up});
        review(u,['price','fees','availability','yield'],up);note(u,'purchaseCosts',up);
        for(const [li,l] of listOf(u.plans).entries()){
          const lp=up+'.plans['+li+']';mappings.push({kind:'plan',id:l.id,projectId:p.id,unitId:u.id,old:lp,new:lp});review(l,['price','fees','plan'],lp);
          listOf(l.stages).forEach((st,si)=>{if(recurring(st))note(st,'firstMonth',lp+'.stages['+si+']')});
        }
      }
      for(const [oi,o] of listOf(p.offers).entries()){const op=pp+'.offers['+oi+']';mappings.push({kind:'offer',id:o.id,projectId:p.id,old:op,new:op});review(o,[],op);note(o,'source',op);note(o,'verifiedAt',op)}
    }
    const projected=projectPublic(candidate);
    function extras(a,b,path){if(a&&typeof a==='object'){for(const k of Object.keys(a)){if(!b||!Object.hasOwn(b,k)){extraFields.push(path+'.'+k);continue}extras(a[k],b[k],path+'.'+k)}}}
    extras(candidate,projected,'$');
    candidate.schemaVersion=2;candidate.format='uae-property-catalog-v2';candidate.currency='AED';
    const out=checkCatalog(candidate,mode);
    if(!out.ok)return {ok:false,issues:out.issues};
    return {ok:true,sourceVersion:input.schemaVersion,targetVersion:2,candidate,mappings,refs,unknown,extraFields,warnings};
  }
  const message = result => result.issues.map(x=>`${x.path} [${x.code}] ${x.message}`);
  g.PropertySchema = Object.freeze({catalogFile,migrationPlan,checkCatalog,message,projectPublic,demoEvidence,demoFile,safeHttps,safeRelative,safeAsset,publicDocumentLink,publicLinkIssues,mediaReference,toFils,fromFils,bps,priceFor,feesFor,planCost,planTotal,day,publicationTime,publicationOrder,nextPublication,uaeday,sourceOK,freshness,quoteReview,visibleUnit,viableUnit,visiblePlan,publicationIssues,rentalEstimate,offerComplete,activeOffers,displayTags});
})(globalThis);
/* END GENERATED PROPERTY SCHEMA */
/* BEGIN GENERATED PROPERTY NETWORK */
/* Shared bounded transport: no server error body, credentials or URLs in errors. */
(function(g){
 'use strict';
 class NetError extends Error{
   constructor(code,message,status=0,retryMs=null,unknown=false){super(message);this.name='PropertyNetError';this.code=code;this.status=status;this.retryMs=retryMs;this.unknown=unknown}
 }
 const header=(r,k)=>{try{return r.headers?.get(k)||''}catch{return ''}};
 function retryAfter(r,now=Date.now()){
   const h=header(r,'retry-after');let ms=null;
   if(h){if(/^\d+$/.test(h))ms=Number(h)*1000;else{const t=Date.parse(h);if(Number.isFinite(t))ms=Math.max(0,t-now)}}
   const reset=header(r,'x-ratelimit-reset');
   if(header(r,'x-ratelimit-remaining')==='0'&&/^\d+$/.test(reset)){const t=Number(reset)*1000-now;if(Number.isFinite(t))ms=Math.max(ms??0,t,0)}
   return ms!==null&&Number.isFinite(ms)?Math.max(0,ms):null;
 }
 async function githubFailure(response,err){
 const status=err.status;
 if(![401,403,404,409,422,429,451].includes(status))return err;
 let message='';
 try{
  const body=await response.json();
  if(typeof body.message==='string')message=body.message.slice(0,1600).toLowerCase();
 }catch{}
 const fail=(code,text)=>new NetError(code,text+' ('+status+')',status,null,false);
 if(err.code==='RATE_LIMIT'||/rate limit|abuse detection|temporarily blocked from content creation/.test(message)){
  const ms=err.retryMs??60000;
  return new NetError('RATE_LIMIT','أوقف GitHub الطلبات مؤقتاً ('+status+'). انتظر '+Math.max(1,Math.ceil(ms/60000))+' دقيقة على الأقل قبل المحاولة مجدداً.',status,ms,false);
 }
 if(status===401)return fail('UNAUTHORIZED','المفتاح غير صالح أو انتهت مدته. أعد إدخاله أو أنشئ مفتاحاً جديداً');
 if(/protected branch|protected ref|reference update failed|repository rule|gh006|gh013|pull request|pushes to this branch/.test(message))
  return fail('PROTECTED','قواعد الفرع تمنع النشر المباشر. اطلب من مالك المستودع مراجعة التغييرات عبر طلب دمج أو استخدام فرع يسمح بالكتابة');
 if(/archived|repository is read.only/.test(message))return fail('READ_ONLY','المستودع مؤرشف أو للقراءة فقط. راجع حالته في GitHub');
 if(/saml|single sign.on|sso|organization.*(approval|policy|restricted)|pending approval/.test(message))return fail('POLICY','هناك قيد لدى المؤسسة المالكة للمستودع. راجع موافقة المؤسسة على المفتاح أو تسجيل الدخول الموحد');
 if(/ip allow|ip address|blocked your ip/.test(message))return fail('POLICY','الشبكة الحالية غير مسموحة لدى مالك المستودع. راجع إعدادات الوصول مع المالك');
 if(/suspended|account.*flagged|account.*restricted/.test(message))return fail('POLICY','يوجد قيد على حساب GitHub. راجع إشعارات الحساب أو تواصل مع دعم GitHub');
 if(status===451)return fail('POLICY','الوصول غير متاح حسب رد GitHub. راجع دعم GitHub');
 if(status===403){
  if(/resource not accessible|write access|insufficient permission|not authorized|permission.*denied|push access/.test(message))
   return fail('PERMISSION','رفض GitHub صلاحية المفتاح لهذا الطلب. تأكد من اختيار مستودع البيانات ومنح المفتاح صلاحية كتابة المحتوى');
  return fail('FORBIDDEN','رفض GitHub الطلب دون تحديد سبب واضح. راجع صلاحيات المفتاح وسياسة المستودع');
 }
 if(status===422&&/non.fast.forward|not a fast forward|reference does not match/.test(message))return fail('DIVERGED','تغيّر المستودع. احفظ نسخة عمل ثم حدّث من المستودع قبل النشر');
 if(status===404)return fail('NOT_FOUND','تحقق من اسم مستودع البيانات والفرع وإمكانية الوصول إليهما بالمفتاح');
 return err;
}

function httpError(r,unknown){
   const status=Number(r.status)||0,wait=retryAfter(r),limited=status===429||status===403&&(wait!==null||header(r,'x-ratelimit-remaining')==='0');
   const msg=limited?'وصلت الخدمة إلى حد الطلبات؛ انتظر قبل إعادة المحاولة':({401:'المفتاح غير صحيح أو منتهي',403:'صلاحية غير كافية أو حد الاستخدام',404:'المستودع/الفرع/الملف غير موجود أو غير مصرح',409:'تعارض أو مستودع فارغ',422:'GitHub رفض الطلب أو حدث تغيير متزامن'}[status]||(status>=500?'الخدمة غير متاحة مؤقتاً':'HTTP '+status));
   // In the absence of a readable Retry-After, do not automatically retry rate-limit responses.
   const retryMs=limited?(wait??60000):wait;
   return new NetError(limited?'RATE_LIMIT':status===401?'UNAUTHORIZED':status===403?'FORBIDDEN':status===404?'NOT_FOUND':status>=500?'SERVER':'HTTP',msg+' ('+status+')'+(limited?' · انتظر '+Math.max(1,Math.ceil(retryMs/1000))+' ثانية على الأقل.':''),status,retryMs,unknown);
 }
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 async function once(url,opt,cfg){
   const method=String(opt.method||'GET').toUpperCase(),unknown=method!=='GET';
   const ctrl=typeof AbortController==='function'?new AbortController():null;
   let timer,expired=false;
   const deadline=new Promise((_,reject)=>{timer=setTimeout(()=>{expired=true;try{ctrl?.abort()}catch{}reject(new NetError('TIMEOUT','انتهت مهلة الاتصال؛ تحقق من الشبكة.',0,null,unknown))},cfg.timeout)});
   const operation=(async()=>{
     let r;
     try{r=await (cfg.fetcher||fetch)(url,{...opt,...(ctrl?{signal:ctrl.signal}:{}),cache:'no-store'})}
     catch{throw new NetError(expired?'TIMEOUT':'NETWORK',expired?'انتهت مهلة الاتصال؛ تحقق من الشبكة.':'فشل الاتصال بالخدمة. تحقق من الإنترنت أو صلاحية الخدمة.',0,null,unknown)}
     if(expired)throw new NetError('TIMEOUT','انتهت مهلة الاتصال؛ تحقق من الشبكة.',0,null,unknown);
     if(!r||r.ok!==true){const error=httpError(r||{},unknown);throw cfg.github&&r?await githubFailure(r,error):error;}
     try{return await cfg.read(r)}
     catch(err){if(err instanceof NetError)throw err;throw new NetError('MALFORMED','استجابة ناجحة لكن محتواها غير صالح أو ناقص.',Number(r.status)||200,null,unknown)}
   })();
   try{return await Promise.race([operation,deadline])}finally{clearTimeout(timer)}
 }
 async function request(url,opt={},cfg={}){
   const method=String(opt.method||'GET').toUpperCase(),settings={timeout:12000,retryGet:false,read:r=>r.json(),...cfg};
   for(let i=0;;i++){
     settings.beforeAttempt?.();
     try{return await once(url,opt,settings)}
     catch(err){
       if(err.code==='UNAUTHORIZED')settings.onUnauthorized?.();
       const transient=['NETWORK','TIMEOUT','SERVER'].includes(err.code)||err.code==='RATE_LIMIT'&&err.retryMs!==null;
       // No auto retry of writes, or anything with an unreadable/long rate-limit delay.
       const delay=Math.max(700*(2**i),err.retryMs??0);
       if(method!=='GET'||!settings.retryGet||i>=1||!transient||delay>4000)throw err;
       await (settings.sleep||wait)(delay);
     }
   }
 }
 async function objectJSON(r){
   const d=await r.json();if(!d||typeof d!=='object'||Array.isArray(d))throw new Error('invalid object');return d;
 }
 g.PropertyNet=Object.freeze({request,NetError,objectJSON,retryAfter});
})(globalThis);
/* END GENERATED PROPERTY NETWORK */
/* BEGIN GENERATED PROPERTY METRICS */
/* Explicitly opted-in, local ephemeral aggregate counters. No network, storage,
   personal data, project identifiers, raw URLs, timestamps or per-event records. */
(function(g){
 'use strict';
 const FORMAT='uae-property-measurement-local-v1',CAP=1000000;
 const SOURCES=Object.freeze(['wa_business','wa_share','untagged','other']);
 const EVENTS=Object.freeze(['view_project','apply_filter','save_project','compare','view_compare','inquiry_intent','copy_inquiry','open_whatsapp','share_link']);
 const LABELS=Object.freeze({view_project:'فتح تفاصيل خيار صالح',apply_filter:'تطبيق/تغيير شروط البحث',save_project:'إضافة مشروع للمحفوظات',compare:'إضافة خيار للمقارنة',view_compare:'فتح المقارنة',inquiry_intent:'فتح مسودة استفسار',copy_inquiry:'نسخ مسودة استفسار بنجاح',open_whatsapp:'طلب فتح رابط واتساب',share_link:'إكمال إجراء نسخ/مشاركة الرابط'});
 const SOURCE_LABELS=Object.freeze({wa_business:'وسم رابط واتساب للأعمال',wa_share:'وسم رابط مشاركة واتساب',untagged:'رابط بلا وسم',other:'وسم غير معروف'});
 const source=x=>x==null||x===''?'untagged':SOURCES.includes(x)?x:'other';
 const zero=()=>Object.fromEntries(EVENTS.map(k=>[k,0]));
 const countOK=n=>Number.isSafeInteger(n)&&n>=0&&n<=CAP;
 function exact(o,ks){return !!o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===ks.length&&ks.every(k=>Object.hasOwn(o,k))}
 const reportOK=x=>exact(x,['format','environment','source','counts'])&&x.format===FORMAT&&['demo','pilot'].includes(x.environment)&&SOURCES.includes(x.source)&&exact(x.counts,EVENTS)&&EVENTS.every(k=>countOK(x.counts[k]));
 function parseReport(value){if(!reportOK(value))throw Error('تقرير عدادات غير صالح أو يحتوي حقولاً غير مسموحة');return {format:FORMAT,environment:value.environment,source:value.source,counts:Object.fromEntries(EVENTS.map(k=>[k,value.counts[k]]))}}
 function create(rawSource,env){
   let enabled=false,counts=zero();const src=source(rawSource),environment=env==='demo'?'demo':'pilot';
   return Object.freeze({
     start(){if(!enabled){counts=zero();enabled=true}return enabled},
     stop(){enabled=false;counts=zero()},
     record(event){if(!enabled||!EVENTS.includes(event))return false;counts[event]=Math.min(CAP,counts[event]+1);return true},
     get active(){return enabled},
     snapshot(){return enabled?parseReport({format:FORMAT,environment,source:src,counts}):null}
   })
 }
 const manualKeys=Object.freeze(['actualMessages','qualifiedInquiries','actualDeals']);
 function manualReview(input){if(!exact(input,manualKeys)||!manualKeys.every(k=>input[k]===null||countOK(input[k])))throw Error('أدخل أعداداً صحيحة غير سالبة أو اترك الحقل فارغاً');return Object.fromEntries(manualKeys.map(k=>[k,input[k]]))}
 g.PropertyMetrics=Object.freeze({FORMAT,CAP,SOURCES,EVENTS,LABELS,SOURCE_LABELS,source,create,parseReport,manualKeys,manualReview});
})(globalThis);
/* END GENERATED PROPERTY METRICS */
/* BEGIN GENERATED PROPERTY SETUP */
/* Public setup diagnostics. No token, write requests, third-party URL or raw error body. */
(function(g){
'use strict';
const LIMIT=750000;
function target(p,version){
 const owner=p?.owner,repo=p?.repo,branch=p?.branch;
 if(typeof owner!=='string'||!/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,98}[A-Za-z0-9])?$/.test(owner)||owner.includes('--')||typeof repo!=='string'||!/^[A-Za-z0-9_.-]{1,100}$/.test(repo)||repo==='.'||repo==='..'||typeof branch!=='string'||!/^[A-Za-z0-9._/-]{1,200}$/.test(branch)||branch.includes('..')||branch.endsWith('.')||branch.split('/').some(x=>!x||x.startsWith('.')||x.endsWith('.lock'))||branch.startsWith('-'))throw Error('تحقق من اسم المالك والمستودع والفرع؛ اكتب الأسماء فقط بدون روابط.');
 if(![1,2].includes(version))throw Error('إصدار غير مدعوم');
 const file=PropertySchema.catalogFile(version),base='https://raw.githubusercontent.com/'+encodeURIComponent(owner)+'/'+encodeURIComponent(repo)+'/'+branch.split('/').map(encodeURIComponent).join('/')+'/';
 return {owner,repo,branch,version,file,url:base+file};
}
async function read(r){
 const fail=(code,message)=>{throw new PropertyNet.NetError(code,message,r.status||200)};
 const len=Number(r.headers?.get?.('content-length'));if(len>LIMIT)fail('SIZE','يتجاوز الملف 750,000 بايت');
 let t='',bytes=0;
 if(r.body?.getReader){
  const reader=r.body.getReader(),d=new TextDecoder('utf-8',{fatal:true});
  try{while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>LIMIT)fail('SIZE','يتجاوز الملف 750,000 بايت');t+=d.decode(value,{stream:true})}t+=d.decode()}
  catch(e){try{await reader.cancel()}catch{}throw e}finally{reader.releaseLock?.()}
 }else if(typeof r.text==='function'){t=await r.text();bytes=new TextEncoder().encode(t).length;if(bytes>LIMIT)fail('SIZE','يتجاوز الملف 750,000 بايت')}
 else fail('MALFORMED','استجابة غير قابلة للقراءة');
 try{return {data:JSON.parse(t),bytes,status:r.status||200}}catch{fail('JSON','استجابة HTTP ناجحة لكن الملف ليس JSON صالحاً')}
}
async function probe(t,opts={}){
 // Reconstruct even a supplied target; don't trust its URL field.
 t=target(t,t.version);
 try{
  const r=await PropertyNet.request(t.url,{method:'GET',credentials:'omit',mode:'cors',redirect:'error',referrerPolicy:'no-referrer'},{timeout:opts.timeout||12000,retryGet:false,read,fetcher:opts.fetcher});
  const d=r.data;
  if(d?.schemaVersion!==t.version)return {code:'VERSION',status:r.status,bytes:r.bytes,message:'إصدار JSON لا يطابق الملف المختار. لا تخلط V1 وV2.'};
  const c=PropertySchema.checkCatalog(d);if(!c.ok)return {code:'SCHEMA',status:r.status,bytes:r.bytes,issues:c.issues.length,message:'JSON صالح شكلياً لكن بنية الكتالوج غير مقبولة.'};
  return {code:d.isDemo===true?'DEMO':'OK',status:r.status,bytes:r.bytes,projects:d.projects.length,message:d.isDemo===true?'بيانات المثال التجريبي موجودة. ليست عروضاً تجارية.':'نجحت قراءة الكتالوج العام وتحقق بنيته. لا يثبت ذلك صلاحية الكتابة أو أحدثية الأسعار أو قبول Blogger.'};
 }catch(e){
  const code=e?.code||'NETWORK',messages={NOT_FOUND:'404: تحقق من اسم المالك والمستودع والفرع وحالة المستودع العام. ارفع ملف الكتالوج في جذر الفرع (لا داخل مجلد catalog).',FORBIDDEN:'403: الخدمة رفضت القراءة العامة أو قيدت الطلب.',RATE_LIMIT:'حد الطلبات: انتظر ثم أعد الفحص يدوياً.',TIMEOUT:'انتهت مهلة الاتصال؛ حاول من شبكة أخرى.',NETWORK:'تعذر القراءة: قد تكون الشبكة أو CORS أو منع إعادة التوجيه. لا يمكن للمتصفح التمييز دائماً؛ افتح رابط Raw يدوياً للمقارنة.',SERVER:'خدمة Raw غير متاحة مؤقتاً.',SIZE:'ملف الكتالوج أكبر من حد التطبيق 750,000 بايت.',JSON:'استجابة ناجحة لكن الملف ليس JSON صالحاً.',MALFORMED:'محتوى غير قابل للقراءة أو ترميز غير صالح.'};
  return {code,status:e?.status||0,message:messages[code]||'لم تتأكد قراءة الكتالوج العام.'};
 }
}
function describe(r){return [r.message,r.status?'HTTP '+r.status:'',Number.isFinite(r.bytes)?r.bytes.toLocaleString('en-US')+' bytes':'',Number.isInteger(r.projects)?r.projects+' مشروع':'',Number.isInteger(r.issues)?r.issues+' أخطاء بنيوية':''].filter(Boolean).join(' · ')}
async function workerStatus(worker,expectedScope,Channel=globalThis.MessageChannel,timeout=2500){
 if(!worker||typeof Channel!=='function')return null;
 try{
  const ch=new Channel();let timer;
  try{return await new Promise(resolve=>{
   timer=setTimeout(()=>resolve(null),timeout);
   ch.port1.onmessage=ev=>{const d=ev.data;resolve(d?.type==='PROPERTY_SHELL_STATUS'&&d.scope===expectedScope&&/^v2-preview-[a-f0-9]{16}$/.test(d.build)&&Number.isInteger(d.total)&&d.total>0&&d.total<=100&&(d.cached===null||Number.isInteger(d.cached)&&d.cached>=0&&d.cached<=d.total)?{build:d.build,total:d.total,cached:d.cached}:null)};
   worker.postMessage({type:'PROPERTY_SHELL_STATUS'},[ch.port2]);
  })}finally{clearTimeout(timer);ch.port1.close?.()}
 }catch{return null}
}
g.PropertySetup=Object.freeze({target,probe,describe,workerStatus,LIMIT});
})(globalThis);
/* END GENERATED PROPERTY SETUP */
/* BEGIN GENERATED PROPERTY MEDIA */
/* Local structural media contract. It is not antivirus, a PDF sandbox or a full video decoder. */
(function(g){
 'use strict';
 const MiB=1024*1024,MAX_FILE=20*MiB,MAX_BATCH=90*MiB,MAX_WORKSPACE=96*MiB,MAX_PIXELS=25000000;
 const extensions=Object.freeze({'image/jpeg':'jpg','image/png':'png','image/webp':'webp','application/pdf':'pdf','video/mp4':'mp4','video/webm':'webm'});
 const byExt=Object.freeze({jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',pdf:'application/pdf',mp4:'video/mp4',webm:'video/webm'});
 const invalid=why=>{throw Error('ملف تالف أو غير مدعوم: '+why)};
 const ascii=(b,o,n)=>String.fromCharCode(...b.subarray(o,o+n));
 const same=(b,o,a)=>a.every((v,i)=>b[o+i]===v);
 const u16=(b,o)=>b[o]*256+b[o+1],u32=(b,o)=>b[o]*0x1000000+b[o+1]*65536+b[o+2]*256+b[o+3],le32=(b,o)=>b[o]+b[o+1]*256+b[o+2]*65536+b[o+3]*0x1000000,le24=(b,o)=>b[o]+b[o+1]*256+b[o+2]*65536;
 const dimensions=(w,h)=>{if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||w>12000||h>12000||w*h>MAX_PIXELS)invalid('أبعاد الصورة تتجاوز الحد الآمن');return {width:w,height:h}};
 const CRC=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
 function crc(b,o,end){let c=0xffffffff;for(let i=o;i<end;i++)c=CRC[(c^b[i])&255]^(c>>>8);return (c^0xffffffff)>>>0}
 function png(b){
  if(!same(b,0,[137,80,78,71,13,10,26,10]))invalid('PNG signature');
  let o=8,dim,seenData=false,endedData=false,bytes=0,chunks=0,palette=false,color;
  while(o+12<=b.length&&++chunks<=100000){
   let n=u32(b,o),t=ascii(b,o+4,4),p=o+8,end=p+n;
   if(end+4>b.length||! /^[A-Za-z]{4}$/.test(t)||crc(b,o+4,end)!==u32(b,end))invalid('PNG chunk/CRC');
   if(o===8&&t!=='IHDR')invalid('PNG IHDR');
   if(t==='IHDR'){if(dim||n!==13)invalid('PNG IHDR');dim=dimensions(u32(b,p),u32(b,p+4));color=b[p+9];const bits={0:[1,2,4,8,16],2:[8,16],3:[1,2,4,8],4:[8,16],6:[8,16]}[color];if(!bits?.includes(b[p+8])||b[p+10]!==0||b[p+11]!==0||b[p+12]>1)invalid('PNG encoding')}
   else if(t==='PLTE'){if(seenData||palette||n<3||n>768||n%3)invalid('PNG palette');palette=true}
   else if(t==='IDAT'){if(endedData)invalid('PNG IDAT order');seenData=true;bytes+=n}
   else if(t==='IEND'){if(n!==0||end+4!==b.length||!dim||!seenData||bytes<6||color===3&&!palette)invalid('PNG IEND/data');return dim}
   else {if(t==='acTL'||t==='fcTL'||t==='fdAT')invalid('صور PNG المتحركة غير مدعومة');if(t.charCodeAt(0)<97)invalid('PNG critical chunk');}
   if(seenData&&t!=='IDAT')endedData=true;o=end+4;
  }invalid('PNG ناقص');
 }
 function jpeg(b){
  let o=2,dim,scans=0,steps=0;
  while(o<b.length&&++steps<100000){
   if(b[o++]!==255)invalid('JPEG marker');while(b[o]===255)o++;let marker=b[o++];
   if(marker===217){if(o!==b.length||!dim||!scans)invalid('JPEG EOI');return dim}
   if(marker===216||marker===0||marker===1||marker>=208&&marker<=215)invalid('JPEG marker');
   let n=u16(b,o);if(!Number.isFinite(n)||n<2||o+n>b.length)invalid('JPEG segment');
   if([192,193,194].includes(marker)){if(n<11||dim||b[o+2]!==8)invalid('JPEG SOF');dim=dimensions(u16(b,o+5),u16(b,o+3));const c=b[o+7];if(![1,3,4].includes(c)||n!==8+3*c)invalid('JPEG components')}
   else if(marker>=192&&marker<=207&&![196,200,204].includes(marker))invalid('JPEG encoding');
   o+=n;
   if(marker===218){if(!dim||n<6)invalid('JPEG SOS');scans++;let start=o,found=false;while(o<b.length){if(b[o]!==255){o++;continue}let mark=o,i=o+1;while(b[i]===255)i++;let m=b[i];if(m===0||m>=208&&m<=215){o=i+1;continue}o=mark;found=o>start;break}if(!found)invalid('JPEG scan ناقص')}
  }invalid('JPEG ناقص');
 }
 function webp(b){
  if(b.length<24||le32(b,4)+8!==b.length||ascii(b,8,4)!=='WEBP')invalid('WebP RIFF length');
  let o=12,dim,canvas,steps=0;
  while(o+8<=b.length&&++steps<=100000){let t=ascii(b,o,4),n=le32(b,o+4),p=o+8,end=p+n;if(end+(n%2)>b.length)invalid('WebP chunk');
   if(t==='VP8X'){if(o!==12||n!==10||canvas||b[p]&2)invalid('WebP animated/extended header');canvas=dimensions(1+le24(b,p+4),1+le24(b,p+7))}
   else if(t==='VP8 '){if(dim||n<11||b[p]&1||!same(b,p+3,[157,1,42]))invalid('WebP VP8');dim=dimensions((b[p+6]+256*b[p+7])&16383,(b[p+8]+256*b[p+9])&16383)}
   else if(t==='VP8L'){if(dim||n<6||b[p]!==47||b[p+4]>>5!==0)invalid('WebP VP8L');dim=dimensions(1+(b[p+1]|(b[p+2]&63)<<8),1+((b[p+2]>>6)|b[p+3]<<2|(b[p+4]&15)<<10))}
   else if(t==='ANIM'||t==='ANMF')invalid('صور WebP المتحركة غير مدعومة');
   o=end+(n%2);
  }if(o!==b.length||!dim||canvas&&(dim.width!==canvas.width||dim.height!==canvas.height))invalid('WebP ناقص');return dim;
 }
 function pdf(b){
  let head=ascii(b,0,9);if(!/^%PDF-(?:1\.[0-7]|2\.0)[\r\n]/.test(head))invalid('PDF header');
  const tail=ascii(b,Math.max(0,b.length-4096),Math.min(4096,b.length)),m=tail.match(/startxref\s+(\d+)\s+%%EOF[\x09\x0a\x0c\x0d\x20]*$/);
  if(!m)invalid('PDF ناقص: startxref/EOF');
  const x=Number(m[1]);if(!Number.isSafeInteger(x)||x<9||x>=b.length-20)invalid('PDF xref offset');
  const scan=new TextDecoder('latin1').decode(b.subarray(x,Math.min(b.length,x+2*MiB)));
  if(/^xref[\r\n\s]/.test(scan)){
   const trailer=scan.indexOf('trailer');if(trailer<5)invalid('PDF xref/trailer');
   const lines=scan.slice(4,trailer).trim().split(/\r\n|\r|\n/);let at=0,objects=new Map(),rows=0;
   while(at<lines.length){let pair=lines[at++].trim().match(/^(\d+)\s+(\d+)$/);if(!pair)invalid('PDF xref subsection');let start=Number(pair[1]),count=Number(pair[2]);if(!Number.isSafeInteger(start)||!Number.isSafeInteger(count)||count<1||start+count>10000000||at+count>lines.length||rows+count>100000)invalid('PDF xref count');rows+=count;
    for(let i=0;i<count;i++){const row=lines[at++].trim().match(/^(\d{10})\s+(\d{5})\s+([nf])$/);if(!row)invalid('PDF xref row');if(row[3]==='n'){const off=Number(row[1]),gen=Number(row[2]),obj=start+i;if(off<9||off>=x||!new RegExp('^'+obj+'\\s+'+gen+'\\s+obj(?:\\s|<)').test(ascii(b,off,Math.min(96,b.length-off))))invalid('PDF object offset');objects.set(obj,gen)}}
   }
   const tr=scan.slice(trailer),root=tr.match(/\/Root\s+(\d+)\s+(\d+)\s+R\b/),prev=tr.match(/\/Prev\s+(\d+)/),hybrid=tr.match(/\/XRefStm\s+(\d+)/);
   if(!root&&!prev||prev&&!(Number(prev[1])>=9&&Number(prev[1])<x)||hybrid&&!(Number(hybrid[1])>=9&&Number(hybrid[1])<x)||root&&!prev&&!hybrid&&objects.get(Number(root[1]))!==Number(root[2]))invalid('PDF root/trailer');
  }else if(!/^\d+\s+\d+\s+obj\s*<</.test(scan)||! /\/Type\s*\/XRef\b/.test(scan.slice(0,65536))||! /stream[\r\n]/.test(scan.slice(0,65536)))invalid('PDF xref stream');
  return {};
 }
 function boxes(b,start,end,visit){let o=start,steps=0;while(o<end&&++steps<100000){if(o+8>end)invalid('MP4 box header');let n=u32(b,o),t=ascii(b,o+4,4),h=8;if(n===1){if(o+16>end)invalid('MP4 length');n=u32(b,o+8)*4294967296+u32(b,o+12);h=16}else if(n===0)n=end-o;if(!Number.isSafeInteger(n)||n<h||o+n>end)invalid('MP4 box length');visit(t,o+h,o+n,n);o+=n}if(o!==end)invalid('MP4 incomplete boxes')}
 function mp4(b){
  let brand=false,media=false,video=false;
  boxes(b,0,b.length,(t,p,end,n)=>{if(t==='ftyp'){if(brand||p!==8||end-p<8||(end-p)%4)invalid('MP4 ftyp');for(let i=p;i+4<=end;i+=4)if(i!==p+4&&/^(?:iso[0-9m]|mp4[12]|avc1|M4V |MSNV|dash|cmfc|cmfs|3gp[456789])$/.test(ascii(b,i,4)))brand=true}
   else if(t==='mdat'&&end>p)media=true;
   else if(t==='moov')boxes(b,p,end,(tt,q,k)=>{if(tt==='trak')boxes(b,q,k,(ttt,r,z)=>{if(ttt==='mdia')boxes(b,r,z,(h,v,y)=>{if(h==='hdlr'&&y-v>=12&&ascii(b,v+8,4)==='vide')video=true})})});
  });
  if(!brand||!media||!video)invalid('MP4 دون مسار فيديو أو بيانات');return {};
 }
 function vint(b,o,id=false){let first=b[o],mask=128,n=1;if(!first)invalid('WebM EBML integer');while(!(first&mask)){mask>>=1;n++}if(n>(id?4:8)||o+n>b.length)invalid('WebM EBML length');let v=id?first:first&(mask-1),unknown=!id&&v===mask-1;for(let i=1;i<n;i++){v=v*256+b[o+i];unknown=unknown&&b[o+i]===255}if(!unknown&&!Number.isSafeInteger(v))invalid('WebM EBML length');return {n,v,unknown}}
 function ebml(b,start,end,visit,allowSegment=false){let o=start,steps=0;while(o<end&&++steps<=200000){let id=vint(b,o,true),z=vint(b,o+id.n),p=o+id.n+z.n,stop=z.unknown&&allowSegment&&id.v===0x18538067?end:p+z.v;if(z.unknown&&!(allowSegment&&id.v===0x18538067)||p>end||stop>end||stop<p)invalid('WebM element length');visit(id.v,p,stop);o=stop}if(o!==end)invalid('WebM ناقص')}
 function webm(b){let header=false,segment=false,video=false,blocks=false;ebml(b,0,b.length,(id,p,end)=>{if(id===0x1a45dfa3){if(header||segment)invalid('WebM header');ebml(b,p,end,(t,q,k)=>{if(t===0x4282&&k-q===4&&ascii(b,q,k-q)==='webm')header=true})}else if(id===0x18538067){if(!header||segment)invalid('WebM segment');segment=true;ebml(b,p,end,(t,q,k)=>{if(t===0x1654ae6b)ebml(b,q,k,(tr,r,z)=>{if(tr===0xae)ebml(b,r,z,(tag,v,y)=>{if(tag===0x83&&y-v===1&&b[v]===1)video=true})});if(t===0x1f43b675)ebml(b,q,k,(tag,v,y)=>{if(tag===0xa3&&y-v>4)blocks=true;if(tag===0xa0)ebml(b,v,y,(inner,j,l)=>{if(inner===0xa1&&l-j>4)blocks=true})})})}},true);if(!header||!segment||!video||!blocks)invalid('WebM دون مسار فيديو صالح');return {}}
 function structure(b){
  let mime,dim={};
  if(b.length<12)invalid('محتوى ناقص');
  if(same(b,0,[137,80,78,71])){mime='image/png';dim=png(b)}
  else if(same(b,0,[255,216])){mime='image/jpeg';dim=jpeg(b)}
  else if(ascii(b,0,4)==='RIFF'&&ascii(b,8,4)==='WEBP'){mime='image/webp';dim=webp(b)}
  else if(ascii(b,0,5)==='%PDF-'){mime='application/pdf';pdf(b)}
  else if(ascii(b,4,4)==='ftyp'){mime='video/mp4';mp4(b)}
  else if(same(b,0,[26,69,223,163])){mime='video/webm';webm(b)}
  else invalid('نوع ملف غير مدعوم');
  return {mime,ext:extensions[mime],...dim};
 }
 const hex=b=>Array.from(b,v=>v.toString(16).padStart(2,'0')).join('');
 async function hash(bytes){return hex(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)))}
 async function gitHash(bytes){const prefix=new TextEncoder().encode('blob '+bytes.byteLength+'\0'),all=new Uint8Array(prefix.length+bytes.byteLength);all.set(prefix);all.set(bytes,prefix.length);return hex(new Uint8Array(await crypto.subtle.digest('SHA-1',all)))}
 function matchesPurpose(mime,role){return !role||role==='other'||role==='pdf'&&mime==='application/pdf'||role==='layout'&&(mime==='application/pdf'||mime.startsWith('image/'))||role==='image'&&mime.startsWith('image/')||role==='video'&&mime.startsWith('video/')}
 async function decodeImage(blob){
  if(typeof createImageBitmap==='function'){try{let bm=await createImageBitmap(blob);try{dimensions(bm.width,bm.height);return}finally{bm.close?.()}}catch{/* try browser fallback */}}
  if(typeof Image!=='undefined'){let url=URL.createObjectURL(blob);try{let im=new Image();await new Promise((ok,no)=>{const timeout=setTimeout(()=>no(Error('image decode timeout')),10000);im.onload=()=>{clearTimeout(timeout);ok()};im.onerror=()=>{clearTimeout(timeout);no(Error('image decode failed'))};im.src=url});dimensions(im.naturalWidth,im.naturalHeight);return}catch{invalid('تعذّر فك الصورة')}finally{URL.revokeObjectURL(url)}}
  invalid('تعذّر فك الصورة على الجهاز');
 }
 function pathHash(path){let m=/^media\/sha256\/([a-f0-9]{64})\.(jpg|png|webp|pdf|mp4|webm)$/.exec(path||'');return m?m[1]:null}
 async function inspect(blob,{path='',name='',mime='',role='',checkName=false,expectedHash='',git=false,decode=true}={}){
  if(!blob||typeof blob.arrayBuffer!=='function'||!Number.isSafeInteger(blob.size)||blob.size<1)invalid('ملف فارغ');
  if(blob.size>MAX_FILE)throw Error('حد الملف 20 MiB؛ استخدم رابطاً معتمداً للملف الأكبر.');
  const bytes=new Uint8Array(await blob.arrayBuffer());if(bytes.byteLength!==blob.size)invalid('حجم الملف غير مطابق');
  let info=structure(bytes);
  for(const declared of [mime,blob.type])if(declared&&declared!=='application/octet-stream'&&declared.toLowerCase()!==info.mime)invalid('MIME لا يطابق محتوى الملف');
  const extension=(v)=>String(v||'').toLowerCase().split('.').pop();
  if(path&&byExt[extension(path)]!==info.mime)invalid('امتداد المسار لا يطابق نوع الملف');
  if(checkName&&name.includes('.')&&byExt[extension(name)]!==info.mime)invalid('امتداد اسم الملف لا يطابق محتواه');
  if(!matchesPurpose(info.mime,role))invalid('نوع الملف لا يطابق الغرض المختار');
  if(info.mime.startsWith('image/')&&decode)await decodeImage(new Blob([bytes],{type:info.mime}));
  const sha256=await hash(bytes),encoded=pathHash(path);
  if(path.startsWith('media/sha256/')&&!encoded)invalid('مسار البصمة غير صالح');
  if(encoded&&encoded!==sha256||expectedHash&&expectedHash!==sha256)invalid('بصمة الملف غير مطابقة');
  return {...info,sha256,size:bytes.byteLength,...(git?{gitSha:await gitHash(bytes)}:{})};
 }
 // Explicit marketing-image optimization only. Never modifies the original Blob.
 function photoSize(w,h,limit){dimensions(w,h);if(![360,768].includes(limit))throw Error('حجم مشتق غير مدعوم');const f=Math.min(1,limit/w,2*limit/h);return {width:Math.max(1,Math.round(w*f)),height:Math.max(1,Math.round(h*f))}}
 async function encodePhotoVariants(blob){
   if(typeof createImageBitmap!=='function'||typeof document==='undefined')throw Error('هذا المتصفح لا يدعم تجهيز الصور محلياً؛ الأصل محفوظ.');
   const bitmap=await createImageBitmap(blob,{imageOrientation:'from-image'});
   try{
     const {width:w,height:h}=dimensions(bitmap.width,bitmap.height),out=[];
     const small=photoSize(w,h,360),medium=photoSize(w,h,768);
     if(small.width>=medium.width||small.height>medium.height)throw Error('الصورة صغيرة بالفعل؛ لا حاجة لنسختين.');
     for(const [limit,quality] of [[360,.80],[768,.84]]){
       const size=photoSize(w,h,limit),canvas=document.createElement('canvas');canvas.width=size.width;canvas.height=size.height;
       try{const ctx=canvas.getContext('2d');if(!ctx||typeof canvas.toBlob!=='function')throw Error('تعذر إنشاء لوحة الصورة');ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(bitmap,0,0,size.width,size.height);
         const blob=await new Promise((ok,no)=>canvas.toBlob(b=>b?ok(b):no(Error('تعذر ترميز الصورة')),'image/webp',quality));if(blob.type!=='image/webp')throw Error('ترميز WebP غير مدعوم على الجهاز');out.push({...size,blob});
       }finally{canvas.width=canvas.height=1}
     }return out;
   }finally{bitmap.close?.()}
 }
 g.PropertyMedia=Object.freeze({photoSize,encodePhotoVariants,MiB,MAX_FILE,MAX_BATCH,MAX_WORKSPACE,inspect,structure,hash,gitHash,matchesPurpose,pathHash,extensions});
})(globalThis);
/* END GENERATED PROPERTY MEDIA */
/* BEGIN GENERATED PROPERTY SYNC */
/* Local-only deterministic three-way reconciliation. No network or storage writes. */
(function(g){
 'use strict';
 const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
 const copy=x=>x===undefined?undefined:JSON.parse(JSON.stringify(x));
 const own=(x,k)=>x&&Object.hasOwn(x,k)?x[k]:undefined;
 const keyed=new Set(['projects','units','plans','assets','offers']);
 const safeKey=k=>!['__proto__','prototype','constructor'].includes(k);
 function equal(a,b){
   if(a===b)return true;
   if(Array.isArray(a)&&Array.isArray(b))return a.length===b.length&&a.every((v,i)=>equal(v,b[i]));
   if(obj(a)&&obj(b)){const ka=Object.keys(a).sort(),kb=Object.keys(b).sort();return ka.length===kb.length&&ka.every((k,i)=>k===kb[i]&&equal(a[k],b[k]));}
   return false;
 }
 function idMap(a){const m=new Map();for(const x of a){if(!obj(x)||typeof x.id!=='string'||m.has(x.id))throw Error('معرف متعارض أو غير صالح');m.set(x.id,x)}return m}
 function merge(base,local,remote,choices={}){
   const conflicts=[],changes=[];
   function conflict(path,b,l,r,kind='field'){
     const choice=Object.hasOwn(choices,path)?choices[path]:'';
     conflicts.push({path,kind,base:copy(b),local:copy(l),remote:copy(r),choice:['local','remote'].includes(choice)?choice:''});
     return copy(choice==='remote'?r:l);
   }
   function walk(b,l,r,path,key){
     if(equal(l,r))return copy(l);
     if(equal(l,b)){changes.push({path,side:'remote'});return copy(r)}
     if(equal(r,b)){changes.push({path,side:'local'});return copy(l)}
     if(Array.isArray(b)&&Array.isArray(l)&&Array.isArray(r)&&keyed.has(key)){
       const bm=idMap(b),lm=idMap(l),rm=idMap(r),all=[...new Set([...lm.keys(),...rm.keys(),...bm.keys()])],out=new Map();
       for(const id of all){const v=walk(bm.get(id),lm.get(id),rm.get(id),path+'['+id+']','item');if(v!==undefined)out.set(id,v)}
       const common=[...bm.keys()].filter(id=>lm.has(id)&&rm.has(id)&&out.has(id));
       const order=m=>[...m.keys()].filter(id=>common.includes(id));
       const bo=order(bm),lo=order(lm),ro=order(rm);
       const selected=equal(lo,ro)?lo:equal(lo,bo)?ro:equal(ro,bo)?lo:conflict(path+'.@order',bo,lo,ro,'order');
       const preferred=equal(selected,lo)?lm:rm;
       const ids=[...preferred.keys()].filter(id=>out.has(id));
       // Selected relative order for common IDs, followed by new IDs from either side.
       let cursor=0;const sequence=ids.map(id=>common.includes(id)?selected[cursor++]:id);
       for(const id of all)if(out.has(id)&&!sequence.includes(id))sequence.push(id);
       return sequence.map(id=>out.get(id));
     }
     if(obj(b)&&obj(l)&&obj(r)){
       const out=Object.create(null);
       const bundle=[b,l,r].every(x=>Array.isArray(x.gallery))&&[b,l,r].some(x=>Object.hasOwn(x,'galleryVariants'));
       if(bundle){const pack=x=>({gallery:x.gallery,...(Object.hasOwn(x,'galleryVariants')?{galleryVariants:x.galleryVariants}:{})}),bb=pack(b),ll=pack(l),rr=pack(r);const chosen=equal(ll,rr)?ll:equal(ll,bb)?rr:equal(rr,bb)?ll:conflict(path+'.galleryBundle',bb,ll,rr,'gallery-bundle');Object.assign(out,copy(chosen))}
       for(const k of new Set([...Object.keys(b),...Object.keys(l),...Object.keys(r)])){
         if(bundle&&['gallery','galleryVariants'].includes(k))continue;
         if(!safeKey(k))throw Error('حقل غير آمن في الدمج');
         const v=walk(own(b,k),own(l,k),own(r,k),path+'.'+k,k);
         if(v!==undefined)out[k]=v;
       }return out;
     }
     // Missing records, independently created same-ID records, and arrays
     // without stable IDs (e.g. payment stages or gallery) require a decision.
     return conflict(path,b,l,r,b===undefined?'same-id-add':l===undefined||r===undefined?'delete-edit':'field');
   }
   const value=walk(base,local,remote,'$','');return {value,conflicts,changes,ready:conflicts.every(c=>c.choice)};
 }
 function fields(a,b,path='$',key='',out=[]){
   if(equal(a,b))return out;
   if(Array.isArray(a)&&Array.isArray(b)&&keyed.has(key)){
     const am=idMap(a),bm=idMap(b);
     for(const id of new Set([...am.keys(),...bm.keys()]))fields(am.get(id),bm.get(id),path+'['+id+']','item',out);
     if(!equal([...am.keys()],[...bm.keys()]))out.push({path:path+'.@order',before:[...am.keys()],after:[...bm.keys()]});
   }else if(obj(a)&&obj(b)){for(const k of new Set([...Object.keys(a),...Object.keys(b)]))fields(own(a,k),own(b,k),path+'.'+k,k,out)}
   else out.push({path,before:copy(a),after:copy(b)});
   return out;
 }
 function publicationDiff(base,next){
   const a=idMap(base?.projects||[]),b=idMap(next.projects||[]),rows=[];
   for(const id of new Set([...a.keys(),...b.keys()])){
     const old=a.get(id),v=b.get(id);
     const type=!old?'add':!v?'hide':equal(old,v)?'same':'update';
     rows.push({id,name:v?.name||old?.name||id,type,fields:type==='same'?[]:fields(old,v,'projects['+id+']')});
   }
   return {rows,metadata:fields({isDemo:base?.isDemo},{isDemo:next.isDemo},'catalog'),settings:fields(base?.settings||{},next.settings,'settings'),counts:Object.fromEntries(['add','hide','update','same'].map(k=>[k,rows.filter(r=>r.type===k).length]))};
 }
 g.PropertySync=Object.freeze({equal,merge,fields,publicationDiff});
})(globalThis);
/* END GENERATED PROPERTY SYNC */
(function(){
"use strict";
const app=document.getElementById('app'), $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const arr=x=>Array.isArray(x)?x:[], clone=x=>JSON.parse(JSON.stringify(x)), id=prefix=>prefix+'-'+(crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2)).replace(/-/g,'').slice(0,14);
const n=x=>(typeof x==='number'||typeof x==='string'&&x.trim()!==''&&/^-?\d+(?:\.\d+)?$/.test(x))&&Number.isFinite(+x)?+x:null, money=x=>n(x)===null?'غير محدد':new Intl.NumberFormat('en-AE',{maximumFractionDigits:2}).format(+x)+' AED';
const ems=['دبي','أبوظبي','الشارقة','عجمان','رأس الخيمة','الفجيرة','أم القيوين'],types=['استوديو','غرفة وصالة','غرفتان وصالة','3 غرف وصالة','4 غرف وصالة','تاون هاوس','فيلا','بنتهاوس','مكتب','محل تجاري','أخرى'];
const stageTypes=[['booking','الحجز / أول دفعة'],['monthly','دفعة شهرية متكررة'],['phase','دفعة مرحلة'],['handover','عند التسليم'],['post','بعد التسليم']];
const blankSettings={name:'عقارات الإمارات',subtitle:'',headline:'',description:'',phone:'',logo:'',hero:'',footer:''};
const emptyCatalog=()=>({schemaVersion:1,revision:'local',publishedAt:'',isDemo:false,settings:clone(blankSettings),projects:[]});
function catalogShape(c){return PropertySchema.checkCatalog(c,"workspace").ok}
function normalize(c,remote=false){c.settings={...blankSettings,...(c.settings||{})};c.projects=arr(c.projects);c.projects.forEach(p=>{if(c.isDemo===true)p.demoOrigin=true;for(let k of ['name','developer','emirate','area','description','status','delivery','permit','permitUrl','map','updatedAt'])if(typeof p[k]!=='string')p[k]='';p.gallery=arr(p.gallery).filter(x=>typeof x==='string');p.assets=arr(p.assets);p.tags=arr(p.tags).filter(x=>typeof x==='string');p.units=arr(p.units);p.offer=p.offer||{title:'',details:'',expires:''};p.offers=arr(p.offers);p.units.forEach(u=>{u.visibility=u.visibility||'visible';if(typeof u.type!=='string')u.type='';if(typeof u.yieldSource!=='string')u.yieldSource='';u.plans=arr(u.plans);u.plans.forEach(l=>{l.visibility=l.visibility||'visible';if(typeof l.name!=='string')l.name='';l.stages=arr(l.stages);l.stages.forEach(st=>{if(typeof st.name!=='string')st.name='';if(typeof st.timing!=='string')st.timing=''})})});if(remote||!p.localStatus)p.localStatus='published'});return c}
let state={catalog:normalize({...emptyCatalog(),schemaVersion:2,format:'uae-property-catalog-v2',currency:'AED'}),media:{},profile:{owner:'',repo:'',branch:'main'},head:'',bound:'',remotePaths:[],oldRefs:[],dirty:false,lastPublish:'',vault:null,publishAttempt:null,restoredBase:null,hasRestorePoint:false,migration:null,storageVersion:2,publishedBase:null,unpublish:[],rawStatus:null};
let screen='connect',editing=null,search='',statusFilter='',token='',busy=false,db=null,timer,toastTimer,progress='',lastError='',installEvent=null,ready=false,storageOK=true,renderGeneration=0,lastActivity=Date.now(),objectURLs=new Set(),saveChain=Promise.resolve(),publishing=false,savePending=false,saveGeneration=0,saveStatus="لم يُحفظ بعد";
let loadedRevision=null,storageConflict=false,pendingMerge=null,apiCooldownUntil=0,startupBlocked=false,startupReading=false,startupReason='',storageFailure='',storageReport=null;
const SESSION_TTL=15*60*1000;
let swRegistration=null,swWaiting=null,swActivating=false,swExternalUpdate=false,swReloaded=false;
const here=()=>state.profile.owner+'/'+state.profile.repo+'@'+state.profile.branch;
const rawBase=()=>state.profile.owner&&state.profile.repo?'https://raw.githubusercontent.com/'+encodeURIComponent(state.profile.owner)+'/'+encodeURIComponent(state.profile.repo)+'/'+(state.profile.branch||'main').split('/').map(encodeURIComponent).join('/')+'/':'';
const safePath=PropertySchema.safeRelative;
const https=PropertySchema.safeHttps;
const mediaRef=(x,base=rawBase())=>PropertySchema.mediaReference(x,base);
const validAsset=x=>mediaRef(x).kind!=='invalid';
function imgURL(value){if(!value||!PropertySchema.publicDocumentLink(value))return '';const ref=mediaRef(value);if(ref.kind==='invalid')return '';if(ref.kind==='external')return value;const path=ref.path;if(state.media[path]?.blob){let u=URL.createObjectURL(state.media[path].blob);objectURLs.add(u);return u}return rawBase()?rawBase()+path:''}
function cleanURLs(){for(let u of objectURLs)URL.revokeObjectURL(u);objectURLs.clear()}
function toast(msg){if(!$('#toast'))return;$('#toast').textContent=msg;$('#toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{if($('#toast'))$('#toast').hidden=true},3200)}
function storageError(err){return err?.name==='QuotaExceededError'?'quota':err?.name==='SecurityError'?'denied':err?.name==='InvalidStateError'?'closed':'unavailable'}
function openDB(){return new Promise((resolve,reject)=>{
 let settled=false,r;const done=(err,value)=>{if(settled){value?.close?.();return}settled=true;clearTimeout(deadline);err?reject(err):resolve(value)};
 const deadline=setTimeout(()=>done(Error('storage timeout')),10000);
 try{r=indexedDB.open('' + 'uae-admin-select:' + location.pathname.replace(/index\.html$/,'') + '',1);r.onupgradeneeded=()=>{if(settled){try{r.transaction.abort()}catch{}return}if(!r.result.objectStoreNames||!r.result.objectStoreNames.contains('state'))r.result.createObjectStore('state')};r.onsuccess=()=>done(null,r.result);r.onerror=()=>done(r.error||Error('open failed'));r.onblocked=()=>done(Error('storage blocked'))}catch(err){done(err)}
})}
function readDB(key='workspace-v2'){return new Promise((resolve,reject)=>{
 let settled=false;const done=(err,value)=>{if(settled)return;settled=true;clearTimeout(deadline);err?reject(err):resolve(value)};
 const deadline=setTimeout(()=>done(Error('storage read timeout')),10000);
 try{let tr=db.transaction('state'),r=tr.objectStore('state').get(key);r.onsuccess=()=>done(null,r.result);r.onerror=()=>done(r.error||Error('read failed'));tr.onabort=()=>done(tr.error||Error('storage read aborted'))}catch(err){done(err)}
})}
function recoveryScreen(){app.innerHTML='<main class="main"><div class="card"><h1>تعذر فتح مساحة العمل المحلية</h1><p role="alert">لم نتمكن من قراءة بيانات الهاتف. هذا لا يعني أنها حُذفت. لن نعرض أمثلة أو نسمح بالحفظ أو الاتصال أو النشر قبل التحقق.</p><p>'+e(startupReason)+'</p><div class="flex"><button class="btn primary" data-action="retry-storage">إعادة محاولة القراءة</button><button class="btn light" data-action="recover-backup">تصدير نقطة الرجوع إن وجدت</button></div><p>لا تمسح بيانات الموقع. أغلق النوافذ الأخرى التي تستخدم التطبيق، ثم حاول مجدداً. إذا بقي الخطأ، استخدم نسخة احتياطية خارجية في مساحة تجريبية منفصلة. لا تستبدل مساحة غير مقروءة.</p><div id="toast" role="status" hidden></div></div></main>'}
async function initializeStorage(){
 if(startupReading)return false;startupReading=true;startupBlocked=true;storageOK=false;startupReason='جارٍ فحص مساحة العمل…';storageFailure='';recoveryScreen();
 try{
  db?.close?.();db=await openDB();let record=await readDB();const rev=diskRevision(record);
  let saved=record;
  if(saved!==undefined&&saved!==null){diskRevision(saved);if(saved.catalog.schemaVersion!==2||saved.catalog.isDemo===true||saved.migration?.phase==='awaiting-target')throw Error('هذه المساحة ليست كتالوجاً حقيقياً جاهزاً للربط');if(!saved.media||typeof saved.media!=='object'||Array.isArray(saved.media))throw Error('invalid saved media');const candidate={...state,...saved,catalog:normalize(saved.catalog),storageVersion:2};candidate.profile={owner:'',repo:'',branch:'main',...candidate.profile};state=candidate;saveStatus='تمت استعادة نسخة الهاتف'}
  else saveStatus='مساحة عمل جديدة · اربط المستودع ثم أضف عقاراتك';
  loadedRevision=rev;startupBlocked=false;storageOK=true;storageConflict=false;startupReason='';storageFailure='';startupReading=false;return true;
 }catch(err){
  startupReason='تعذر استعادة المخزون المحلي. '+(storageError(err)==='denied'?'رفض المتصفح إذن التخزين.':'البيانات محجوبة أو غير صالحة أو خدمة التخزين غير متاحة.');
  storageFailure=storageError(err);saveStatus='تعذر استعادة المخزون المحلي';startupBlocked=true;storageOK=false;startupReading=false;recoveryScreen();return false;
 }
}
async function recoverPreviousBackup(){
 if(startupReading)return;
 try{
  if(!db)db=await openDB();
  let snapshot=await readDB('pre-restore-v2');
  if(snapshot===undefined||snapshot===null)snapshot=await readDB('pre-restore');
  diskRevision(snapshot);if(!snapshot?.catalog||!snapshot.media)throw Error('لا توجد نقطة رجوع قابلة للقراءة');
  const blob=await createFullBackup(snapshot);downloadBlob('property-recovery-backup.uaeproperty',blob);toast('تم طلب تنزيل نقطة الرجوع؛ لا يتم تعديل البيانات الحالية.');return blob;
 }catch{toast('تعذر تصدير نقطة رجوع سليمة. احتفظ ببيانات المتصفح وابحث عن النسخة الخارجية.')}
}
async function storageDiagnostics(requestPersistence=false){
 const navStorage=navigator.storage;let usage=null,quota=null,persistent=null,requested=null;
 try{const x=await navStorage?.estimate?.();if(Number.isFinite(x?.usage)&&x.usage>=0)usage=x.usage;if(Number.isFinite(x?.quota)&&x.quota>=0)quota=x.quota}catch{}
 if(requestPersistence){if(!confirm('طلب تخزين دائم من المتصفح؟ هذا طلب وليس ضماناً، ولا يغني عن نسخة خارجية.'))return;try{requested=typeof navStorage?.persist==='function'?await navStorage.persist():null}catch{requested=false}}
 try{if(typeof navStorage?.persisted==='function')persistent=await navStorage.persisted()}catch{}
 if(requested===true)persistent=true;
 let previous=null,rollbackStatus='غير معروف';
 try{previous=await readDB('pre-restore-v2');rollbackStatus=previous?'نقطة رجوع موجودة':'لا توجد نقطة رجوع';if(previous)diskRevision(previous)}catch{rollbackStatus='لم يمكن قراءة نقطة الرجوع';previous=null}
 const inventory=mediaInventory(previous);storageReport={usage,quota,persistent,requested,rollbackStatus,inventory};render(true);if(requestPersistence)toast(persistent?'فعّل المتصفح الاحتفاظ بالبيانات. احتفظ بنسخة خارجية أيضاً.':'لم يؤكد المتصفح الاحتفاظ بالملفات. نزّل نسخة احتياطية.');return storageReport;
}
function storageDiagnosticsHTML(){const r=storageReport;let units=x=>x===null?'غير متاح':(x/PropertyMedia.MiB).toFixed(1)+' MiB';
 return '<div class="card"><h2>تخزين الهاتف</h2><p>حجم ملفات العمل المحلية: '+(mediaBytes()/PropertyMedia.MiB).toFixed(1)+' MiB. لا تعد مساحة المتصفح نسخة احتياطية.</p>'+(r?'<p>استهلاك الأصل التقريبي: '+e(units(r.usage))+' · السقف المقدر: '+e(units(r.quota))+' · التخزين الدائم: '+(r.persistent===true?'ممنوح':r.persistent===false?'غير ممنوح':'غير متاح')+'</p><p>'+e(r.rollbackStatus)+' · ملفات محلية بلا مرجع معروف: '+r.inventory.localUnreferenced+' (ليست آمنة للحذف).</p>':'')+'<p class="muted">تقديرات المتصفح متغيرة وليست مساحة مضمونة. حذف بيانات التطبيق أو المتصفح قد يفقد مسوداتك.</p><div class="flex"><button class="btn light" data-action="storage-diagnostics">فحص المساحة</button><button class="btn light" data-action="storage-persist">طلب تخزين دائم</button><button class="btn light" data-action="inventory-export">تصدير جرد الوسائط</button><button class="btn light" data-action="backup-full">نسخة كاملة</button></div></div>'
}
function storageNotice(){
 if(storageConflict)return 'نافذة أخرى حفظت إصداراً أحدث. لم تُكتب تعديلات هذه النافذة فوقه. صدّر نسخة العمل أولاً، ثم افتح آخر نسخة محفوظة. النشر موقوف.';
 if(state.restoredBase)return 'نسخة مستعادة غير مرتبطة؛ لن يُسمح بالنشر حتى التحقق من الوجهة وHEAD.'+(!storageOK?' · الحفظ المحلي غير مؤكد.':'');
 if(state.publishAttempt)return 'هناك عملية نشر سابقة تحتاج تحققاً. لا تكرر النشر قبل التحقق.'+(!storageOK?' الحفظ المحلي غير مؤكد؛ صدّر نسخة قبل الإغلاق.':'');
 if(!storageOK&&storageFailure==='quota')return 'تعذر الحفظ بسبب امتلاء مساحة التخزين. لا تحذف ملفات أو بيانات المتصفح؛ صدّر نسخة العمل أولاً، ثم أعد المحاولة.';
 if(!storageOK)return 'تعذر تأكيد الحفظ على الهاتف. لا تغلق التطبيق؛ أعد المحاولة أو صدّر نسخة احتياطية.';
 return '';
}
function syncSaveUI(){
 let st=$('#save-status');if(st)st.textContent=savePending?'جارٍ الحفظ على الهاتف…':saveStatus+(state.dirty?' · تعديلات غير منشورة':'');
 let banner=$('#storage-notice');if(banner){const msg=storageNotice();banner.hidden=!msg;banner.innerHTML=msg?e(msg)+' <button class="btn light compact" data-action="retry-save">إعادة الحفظ</button> <button class="btn light compact" data-action="backup-full">نسخة عمل محلية</button>'+((state.publishAttempt||state.restoredBase?.attempt)?' <button class="btn light compact" data-action="reconcile-publish">تحقق من النشر السابق</button> <button class="btn light compact" data-action="abandon-pending">إنهاء الانتظار إذا بقي HEAD الأصلي</button>':'')+(state.restoredBase?' <button class="btn light compact" data-nav="connect">تحقق من الوجهة</button>':'')+(storageConflict?' <button class="btn light compact" data-action="reload-workspace">فتح آخر نسخة محفوظة</button>':''):''}
 syncUpdateUI();
}
function diskRevision(record){
 if(record===null||record===undefined)return null;
 if(!record||typeof record!=='object'||!catalogShape(record.catalog))throw Error('مساحة عمل غير صالحة');
 if(record.storageRevision===undefined)return 0;
 if(!Number.isSafeInteger(record.storageRevision)||record.storageRevision<1)throw Error('إصدار مساحة العمل غير صالح');
 return record.storageRevision;
}
function persist(candidate=state,rollback=null){
 if(startupBlocked)return Promise.resolve(false);
 clearTimeout(timer);const gen=++saveGeneration;savePending=true;syncSaveUI();
 let snapshot,prior;try{if(!db||storageConflict)throw Error('IndexedDB unavailable or conflicted');snapshot=structuredClone(candidate);if(rollback)prior=structuredClone(rollback)}catch{savePending=false;storageOK=false;saveStatus='الحفظ غير مؤكد';syncSaveUI();return Promise.resolve(false)}
 const write=saveChain.catch(()=>{}).then(()=>new Promise((resolve,reject)=>{
  if(storageConflict){reject(Error('STALE_WORKSPACE'));return}
  let tr;try{
   tr=db.transaction('state','readwrite');const store=tr.objectStore('state');let next;
   tr.oncomplete=()=>{loadedRevision=next;resolve(true)};
   tr.onerror=()=>reject(tr.error||Error('transaction failed'));
   tr.onabort=()=>reject(tr.error||Error('transaction aborted'));
   const request=store.get('workspace-v2');
   request.onsuccess=()=>{
    try{
     const actual=diskRevision(request.result);
     if(actual!==loadedRevision){storageConflict=true;throw Error('STALE_WORKSPACE')}if(actual===Number.MAX_SAFE_INTEGER)throw Error('STORAGE_REVISION_LIMIT')
     next=(actual??0)+1;snapshot.storageRevision=next;
     if(prior)store.put(prior,'pre-restore-v2');
     store.put(snapshot,'workspace-v2');
    }catch(err){try{tr.abort()}catch{}reject(err)}
   };
   request.onerror=()=>{try{tr.abort()}catch{}reject(request.error||Error('read failed'))};
  }catch(err){try{tr?.abort()}catch{}reject(err)}
 }));
 saveChain=write.catch(()=>false);
 return write.then(()=>{if(gen===saveGeneration){savePending=false;storageOK=true;storageFailure='';saveStatus='تم الحفظ على الهاتف';syncSaveUI()}return true},err=>{if(gen===saveGeneration){savePending=false;storageOK=false;storageFailure=storageError(err);saveStatus=storageConflict?'تعارض التخزين · أوقف الحفظ':'الحفظ غير مؤكد';syncSaveUI()}return false});
}
function reloadWorkspace(){
 if(!storageConflict)return;
 if(confirm('بعد تصدير نسخة العمل الحالية، هل تفتح آخر نسخة محفوظة؟ التعديلات غير المحفوظة في هذه النافذة ستُستبعد.'))location.reload();
}
function schedule(){clearTimeout(timer);++saveGeneration;savePending=true;syncSaveUI();timer=setTimeout(()=>persist(),120)}
function dirty(){state.dirty=true;schedule()}
function activeProject(){return state.catalog.projects.find(p=>p.id===editing)}
const editorSteps=[['quick','إدخال سريع'],['basic','المعلومات'],['units','الوحدات والأسعار'],['gallery','الصور'],['assets','المستندات'],['details','المزايا والعروض'],['permit','التحقق'],['review','المراجعة']];
let editorSection='basic',editorUnit='',editorPlan='',editorStage=0,showEditorIssues=false,previewFrame=null,previewOpener=null,undoEdit=null;
function contextScope(){return JSON.stringify([state.catalog.schemaVersion,state.profile.owner,state.profile.repo,state.profile.branch,state.catalog.isDemo===true])}
function rememberEditor(){
 try{localStorage.setItem('editor-select:'+location.pathname,JSON.stringify({scope:contextScope(),project:editing,section:editorSection,unit:editorUnit,plan:editorPlan,stage:editorStage}))}catch{}
}
function restoreEditor(){
 try{const c=JSON.parse(localStorage.getItem('editor-select:'+location.pathname)||'null');if(!c||c.scope!==contextScope()||!state.catalog.projects.some(p=>p.id===c.project)||!editorSteps.some(x=>x[0]===c.section))return false;editing=c.project;screen='edit';editorSection=c.section;editorUnit=c.unit||'';editorPlan=c.plan||'';editorStage=Number.isInteger(c.stage)&&c.stage>=0?c.stage:0;showEditorIssues=editorSection==='review';return true}catch{return false}
}
function openEditor(project,section='quick',unit='',plan='',stage=0){
 if(!state.catalog.projects.some(p=>p.id===project))return false;
 editing=project;screen='edit';editorSection=editorSteps.some(x=>x[0]===section)?section:'basic';editorUnit=unit;editorPlan=plan;editorStage=Number.isInteger(Number(stage))&&Number(stage)>=0?Number(stage):0;showEditorIssues=editorSection==='review';rememberEditor();render();window.scrollTo(0,0);return true
}
function editorTab(section){if(!activeProject()||!editorSteps.some(x=>x[0]===section))return;if(section!=='gallery')photoPlan=null;editorSection=section;if(section==='review')showEditorIssues=true;rememberEditor();render();window.scrollTo(0,0);$('#editor-heading')?.focus?.()}
function activeEditorUnit(p){let i=p.units.findIndex(u=>u.id===editorUnit);if(i<0)i=0;return i}

function nav(to){if(busy)return;if(to!=='edit')photoPlan=null;clearTimeout(timer);persist();if(to!=='edit'){try{localStorage.removeItem('editor-select:'+location.pathname)}catch{}}screen=to;editing=to==='edit'?editing:null;render();window.scrollTo(0,0)}
const icons={"landmark":"<svg aria-hidden=\"true\" class=\"lucide lucide-landmark\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <line x1=\"3\" x2=\"21\" y1=\"22\" y2=\"22\" /> <line x1=\"6\" x2=\"6\" y1=\"18\" y2=\"11\" /> <line x1=\"10\" x2=\"10\" y1=\"18\" y2=\"11\" /> <line x1=\"14\" x2=\"14\" y1=\"18\" y2=\"11\" /> <line x1=\"18\" x2=\"18\" y1=\"18\" y2=\"11\" /> <polygon points=\"12 2 20 7 4 7\" /> </svg> ","building-2":"<svg aria-hidden=\"true\" class=\"lucide lucide-building-2\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z\" /> <path d=\"M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2\" /> <path d=\"M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2\" /> <path d=\"M10 6h4\" /> <path d=\"M10 10h4\" /> <path d=\"M10 14h4\" /> <path d=\"M10 18h4\" /> </svg> ","cloud-upload":"<svg aria-hidden=\"true\" class=\"lucide lucide-cloud-upload\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M12 13v8\" /> <path d=\"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242\" /> <path d=\"m8 17 4-4 4 4\" /> </svg> ","link-2":"<svg aria-hidden=\"true\" class=\"lucide lucide-link-2\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M9 17H7A5 5 0 0 1 7 7h2\" /> <path d=\"M15 7h2a5 5 0 1 1 0 10h-2\" /> <line x1=\"8\" x2=\"16\" y1=\"12\" y2=\"12\" /> </svg> ","settings-2":"<svg aria-hidden=\"true\" class=\"lucide lucide-settings-2\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M20 7h-9\" /> <path d=\"M14 17H5\" /> <circle cx=\"17\" cy=\"17\" r=\"3\" /> <circle cx=\"7\" cy=\"7\" r=\"3\" /> </svg> ","download":"<svg aria-hidden=\"true\" class=\"lucide lucide-download\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\" /> <polyline points=\"7 10 12 15 17 10\" /> <line x1=\"12\" x2=\"12\" y1=\"15\" y2=\"3\" /> </svg> ","key-round":"<svg aria-hidden=\"true\" class=\"lucide lucide-key-round\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z\" /> <circle cx=\"16.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\" /> </svg> ","save":"<svg aria-hidden=\"true\" class=\"lucide lucide-save\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z\" /> <path d=\"M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7\" /> <path d=\"M7 3v4a1 1 0 0 0 1 1h7\" /> </svg> ","lock":"<svg aria-hidden=\"true\" class=\"lucide lucide-lock\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <rect width=\"18\" height=\"11\" x=\"3\" y=\"11\" rx=\"2\" ry=\"2\" /> <path d=\"M7 11V7a5 5 0 0 1 10 0v4\" /> </svg> ","plus":"<svg aria-hidden=\"true\" class=\"lucide lucide-plus\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M5 12h14\" /> <path d=\"M12 5v14\" /> </svg> ","github":"<svg aria-hidden=\"true\" class=\"lucide lucide-github\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4\" /> <path d=\"M9 18c-4.51 2-5-2-7-2\" /> </svg> ","refresh-cw":"<svg aria-hidden=\"true\" class=\"lucide lucide-refresh-cw\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8\" /> <path d=\"M21 3v5h-5\" /> <path d=\"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16\" /> <path d=\"M8 16H3v5\" /> </svg> ","external-link":"<svg aria-hidden=\"true\" class=\"lucide lucide-external-link\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M15 3h6v6\" /> <path d=\"M10 14 21 3\" /> <path d=\"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6\" /> </svg> ","chevron-left":"<svg aria-hidden=\"true\" class=\"lucide lucide-chevron-left\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"m15 18-6-6 6-6\" /> </svg> ","eye":"<svg aria-hidden=\"true\" class=\"lucide lucide-eye\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0\" /> <circle cx=\"12\" cy=\"12\" r=\"3\" /> </svg> ","search":"<svg aria-hidden=\"true\" class=\"lucide lucide-search\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <circle cx=\"11\" cy=\"11\" r=\"8\" /> <path d=\"m21 21-4.3-4.3\" /> </svg> ","pencil":"<svg aria-hidden=\"true\" class=\"lucide lucide-pencil\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\" /> <path d=\"m15 5 4 4\" /> </svg> ","copy":"<svg aria-hidden=\"true\" class=\"lucide lucide-copy\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\" /> <path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\" /> </svg> ","trash-2":"<svg aria-hidden=\"true\" class=\"lucide lucide-trash-2\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M3 6h18\" /> <path d=\"M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6\" /> <path d=\"M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2\" /> <line x1=\"10\" x2=\"10\" y1=\"11\" y2=\"17\" /> <line x1=\"14\" x2=\"14\" y1=\"11\" y2=\"17\" /> </svg> ","archive":"<svg aria-hidden=\"true\" class=\"lucide lucide-archive\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <rect width=\"20\" height=\"5\" x=\"2\" y=\"3\" rx=\"1\" /> <path d=\"M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8\" /> <path d=\"M10 12h4\" /> </svg> ","folder-open":"<svg aria-hidden=\"true\" class=\"lucide lucide-folder-open\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2\" /> </svg> ","images":"<svg aria-hidden=\"true\" class=\"lucide lucide-images\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M18 22H4a2 2 0 0 1-2-2V6\" /> <path d=\"m22 13-1.296-1.296a2.41 2.41 0 0 0-3.408 0L11 18\" /> <circle cx=\"12\" cy=\"8\" r=\"2\" /> <rect width=\"16\" height=\"16\" x=\"6\" y=\"2\" rx=\"2\" /> </svg> ","hard-drive":"<svg aria-hidden=\"true\" class=\"lucide lucide-hard-drive\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <line x1=\"22\" x2=\"2\" y1=\"12\" y2=\"12\" /> <path d=\"M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z\" /> <line x1=\"6\" x2=\"6.01\" y1=\"16\" y2=\"16\" /> <line x1=\"10\" x2=\"10.01\" y1=\"16\" y2=\"16\" /> </svg> ","list-checks":"<svg aria-hidden=\"true\" class=\"lucide lucide-list-checks\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"m3 17 2 2 4-4\" /> <path d=\"m3 7 2 2 4-4\" /> <path d=\"M13 6h8\" /> <path d=\"M13 12h8\" /> <path d=\"M13 18h8\" /> </svg> ","sheet":"<svg aria-hidden=\"true\" class=\"lucide lucide-sheet\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\" /> <line x1=\"3\" x2=\"21\" y1=\"9\" y2=\"9\" /> <line x1=\"3\" x2=\"21\" y1=\"15\" y2=\"15\" /> <line x1=\"9\" x2=\"9\" y1=\"9\" y2=\"21\" /> <line x1=\"15\" x2=\"15\" y1=\"9\" y2=\"21\" /> </svg> ","smartphone":"<svg aria-hidden=\"true\" class=\"lucide lucide-smartphone\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <rect width=\"14\" height=\"20\" x=\"5\" y=\"2\" rx=\"2\" ry=\"2\" /> <path d=\"M12 18h.01\" /> </svg> ","layers":"<svg aria-hidden=\"true\" class=\"lucide lucide-layers\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z\" /> <path d=\"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12\" /> <path d=\"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17\" /> </svg> ","files":"<svg aria-hidden=\"true\" class=\"lucide lucide-files\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M20 7h-3a2 2 0 0 1-2-2V2\" /> <path d=\"M9 18a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h7l4 4v10a2 2 0 0 1-2 2Z\" /> <path d=\"M3 7.6v12.8A1.6 1.6 0 0 0 4.6 22h9.8\" /> </svg> ","badge-percent":"<svg aria-hidden=\"true\" class=\"lucide lucide-badge-percent\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z\" /> <path d=\"m15 9-6 6\" /> <path d=\"M9 9h.01\" /> <path d=\"M15 15h.01\" /> </svg> ","arrow-right":"<svg aria-hidden=\"true\" class=\"lucide lucide-arrow-right\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M5 12h14\" /> <path d=\"m12 5 7 7-7 7\" /> </svg> ","arrow-left":"<svg aria-hidden=\"true\" class=\"lucide lucide-arrow-left\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"m12 19-7-7 7-7\" /> <path d=\"M19 12H5\" /> </svg> ","check":"<svg aria-hidden=\"true\" class=\"lucide lucide-check\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M20 6 9 17l-5-5\" /> </svg> ","archive-restore":"<svg aria-hidden=\"true\" class=\"lucide lucide-archive-restore\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <rect width=\"20\" height=\"5\" x=\"2\" y=\"3\" rx=\"1\" /> <path d=\"M4 8v11a2 2 0 0 0 2 2h2\" /> <path d=\"M20 8v11a2 2 0 0 1-2 2h-2\" /> <path d=\"m9 15 3-3 3 3\" /> <path d=\"M12 12v9\" /> </svg> ","x":"<svg aria-hidden=\"true\" class=\"lucide lucide-x\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M18 6 6 18\" /> <path d=\"m6 6 12 12\" /> </svg> ","image-plus":"<svg aria-hidden=\"true\" class=\"lucide lucide-image-plus\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M16 5h6\" /> <path d=\"M19 2v6\" /> <path d=\"M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5\" /> <path d=\"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21\" /> <circle cx=\"9\" cy=\"9\" r=\"2\" /> </svg> ","image":"<svg aria-hidden=\"true\" class=\"lucide lucide-image\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\" /> <circle cx=\"9\" cy=\"9\" r=\"2\" /> <path d=\"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21\" /> </svg> ","paperclip":"<svg aria-hidden=\"true\" class=\"lucide lucide-paperclip\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M13.234 20.252 21 12.3\" /> <path d=\"m16 6-8.414 8.586a2 2 0 0 0 0 2.828 2 2 0 0 0 2.828 0l8.414-8.586a4 4 0 0 0 0-5.656 4 4 0 0 0-5.656 0l-8.415 8.585a6 6 0 1 0 8.486 8.486\" /> </svg> ","upload":"<svg aria-hidden=\"true\" class=\"lucide lucide-upload\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\" /> <polyline points=\"17 8 12 3 7 8\" /> <line x1=\"12\" x2=\"12\" y1=\"3\" y2=\"15\" /> </svg> ","file-code-2":"<svg aria-hidden=\"true\" class=\"lucide lucide-file-code-2\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4\" /> <path d=\"M14 2v4a2 2 0 0 0 2 2h4\" /> <path d=\"m5 12-3 3 3 3\" /> <path d=\"m9 18 3-3-3-3\" /> </svg> ","undo-2":"<svg aria-hidden=\"true\" class=\"lucide lucide-undo-2\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M9 14 4 9l5-5\" /> <path d=\"M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11\" /> </svg> ","star":"<svg aria-hidden=\"true\" class=\"lucide lucide-star\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z\" /> </svg> ","check-check":"<svg aria-hidden=\"true\" class=\"lucide lucide-check-check\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M18 6 7 17l-5-5\" /> <path d=\"m22 10-7.5 7.5L13 16\" /> </svg> ","chevron-down":"<svg aria-hidden=\"true\" class=\"lucide lucide-chevron-down\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"m6 9 6 6 6-6\" /> </svg> "};
const ic=k=>icons[k]||'', B=(a,t,icon='',cls='light',off=false)=>'<button class="btn '+cls+'" '+a+(off?' disabled':'')+'>'+ic(icon)+t+'</button>', A=(k,t,i,c,off)=>B('data-action="'+k+'"',t,i,c,off), X=(k,t,i,c,off)=>B('data-go="'+k+'"',t,i,c,off), go=(k,t,i,c)=>B('data-nav="'+k+'"',t,i,c);
const titles=[['projects','عقاراتي','building-2'],['publish','النشر','cloud-upload'],['connect','الربط','link-2'],['settings','المزيد','settings-2']];
const typeList=['استوديو','غرفة وصالة','غرفتان وصالة','ثلاث غرف وصالة','أربع غرف وصالة','فيلا','تاون هاوس','بنتهاوس','دوبلكس','مكتب','محل تجاري','أرض'];
const card=(h,content,cap='')=>'<section class="card"><h2>'+h+'</h2>'+(cap?'<p class="hint">'+cap+'</p>':'')+content+'</section>';
const linked=()=>!!state.bound&&state.bound===here()&&!!state.head;
const diffNow=()=>PropertySync.publicationDiff(baseOf(),publicCatalog());
const unitCount=p=>arr(p.units).filter(PropertySchema.viableUnit).length;
const input=(id,label,ph='',val='',type='text')=>'<div class="field"><label for="'+id+'">'+label+'</label><input class="control" id="'+id+'" '+(id==='repo-url'?'dir="ltr" autocapitalize="none"':'')+' type="'+type+'" value="'+e(val)+'" placeholder="'+e(ph)+'" autocomplete="off" spellcheck="false"></div>';
const fig=(v,l)=>'<div><b>'+v+'</b><span>'+l+'</span></div>';
const lead=(title,sub,tail='')=>'<div class="lead"><div><h1>'+title+'</h1><p>'+sub+'</p></div>'+tail+'</div>';
const logo=()=>'<div class="wordmark"><span>'+ic('landmark')+'</span><div>مكتب العقارات<small>PROPERTY STUDIO · 2.2</small></div></div>';
const city=`<svg class="city" viewBox="0 0 320 170" aria-hidden="true"><g stroke="currentColor" stroke-width=".85" fill="none"><path d="M0 168h310M9 168V73l29-18 26 12v100M38 55v113M72 168V40l40-23 31 16v135m-31-151v151M85 34v-7l26-15 20 11v4M111 12V0M154 168V82l37-23 32 16v93M191 59v109M227 168v-39l43-21 25 14v46"/>${Array.from({length:14},(_,i)=>'<path transform="translate(0 '+(i*9)+')" d="M72 45l40-23 31 16"/>'+(i<10?'<path transform="translate(0 '+(i*9)+')" d="M9 79l29-18 26 12M154 88l37-23 32 16"/>':'')).join('')}<path d="M85 33v134M95 28v140M124 24v144M133 29v139M175 71v97M207 69v99M24 65v103M270 108v60"/></g></svg>`;
function ribbon(t,sub){return '<div class="ribbon">'+city+'<div><h1>'+t+'</h1><p>'+sub+'</p></div></div>'}
function render(preserve=false){
 if(startupBlocked){recoveryScreen();return}
 previewFrame=null;previewOpener=null;const y=window.scrollY;cleanURLs();renderGeneration++;
 if(screen==='home')screen='projects';
 const current=['edit','media','csv','bulk'].includes(screen)?'projects':screen;
 const navs=titles.map(([key,t,i])=>'<button data-nav="'+key+'" class="shortcut '+(key===current?'selected':'')+'" '+(key===current?'aria-current="page"':'')+'>'+ic(i)+'<span>'+t+'</span></button>').join('');
 const pages={projects:portfolio,edit:compose,publish:release,connect:pair,settings:extras,media:mediaLibrary,bulk:bulkScreen,csv:csvScreen,measurement:measurementScreen};
 const tools=screen==='edit'?A('save','حفظ','save','light compact'):screen==='connect'&&token?A('lock','قفل','lock','light compact'):A('new','إضافة','plus','primary compact');
 app.innerHTML=`<div class="layout"><aside class="sidebar">${logo()}${navs}<div class="sideEnd">${A('backup-full','نسخة احتياطية','download','light')}<p>المفتاح مؤقت ويُقفل بعد ١٥ دقيقة من الخمول.</p></div></aside>
 <div class="content"><header class="bar">${logo()}<div class="barStatus"><button data-nav="connect" aria-label="حالة المفتاح والربط" class="keyStatus">${ic(token?'key-round':'lock')}<span id="credential-status">${token?'جلسة مفتوحة':'المفتاح مقفل'}</span></button>${tools}</div></header>
 <main class="main" id="main"><div id="storage-notice" class="notice warn" role="status" hidden></div><div id="sw-notice" class="notice" hidden></div><div id="task-progress" class="notice" role="status" hidden></div>
 ${(pages[screen]||portfolio)()}
 <div class="saveFoot" id="save-status" aria-live="polite"></div></main></div></div>
 <nav class="mobile-nav">${navs}</nav><div id="dialog" class="dialog" hidden><div class="dialog-card" id="dialog-body" role="dialog" aria-modal="true"></div></div><div id="toast" class="toast" hidden role="status"></div>`;
 syncSaveUI();syncUpdateUI();if(screen==='edit'&&showEditorIssues)syncEditorIssues();
 if(preserve)window.scrollTo(0,y);if(busy)disable(true)
}
const progressBox=()=>'<div class="notice transfer" role="status" id="progress" '+(!progress?'hidden':'')+'>'+e(progress)+'</div>';
const tokenInput=()=>'<div class="field"><label for="token">مفتاح GitHub لمستودع البيانات</label><input id="token" class="control" dir="ltr" type="password" placeholder="github_pat_…" autocomplete="off" autocapitalize="none" spellcheck="false" data-lpignore="true"><p class="hint">يبقى في ذاكرة الجلسة فقط. لا تضعه في ملفات التطبيق.</p></div>';
function pair(){
 const p=state.profile,ok=linked(),locked=state.bound&&ok;
 return ribbon(ok?'مستودع البيانات':'اربط مستودع البيانات',ok?'يقرأ Blogger العقارات من هنا.':'اختر مستودع الصور والعقارات الذي يقرأ منه قالبك.')+
 '<div class="cols"><div>'+card(ic('github')+(ok?'الاتصال بـ GitHub':'بيانات الاتصال'),
 (locked?'<div class="dest"><bdi dir="ltr">'+e(here())+'</bdi><small>catalog-v2.json</small></div>':
 '<label class="assoc">'+ic('file-code-2')+'قراءة الإعدادات من قالب XML<input type="file" id="readTheme" accept=".xml,.txt"></label>'+
 input('repo-url','رابط مستودع البيانات','https://github.com/…')+'<div class="hint">أو أدخل البيانات أدناه</div><div class="grid">'+fld('حساب GitHub','profile.owner',p.owner,'text','autocapitalize="none" dir="ltr" spellcheck="false"')+fld('اسم المستودع','profile.repo',p.repo,'text','dir="ltr" autocapitalize="none" spellcheck="false"')+'</div>'+fld('الفرع','profile.branch',p.branch,'text','dir="ltr" autocapitalize="none" spellcheck="false"'))+
 '<div id="credential-slot">'+keySlot()+'</div>'+
 A('pull',ok?'تحديث من المستودع':'ربط المستودع',ok?'refresh-cw':'link-2','primary wide')+ (ok?go('projects','عرض العقارات','building-2','light wide'):'')+progressBox())+'</div>'+
 '<div>'+card('إعداد الربط','<ol class="steps"><li>اختر مستودع بيانات عاماً منفصلاً عن ملفات الإدارة. إذا كان جديداً، فعّل README عند إنشائه.</li><li>أنشئ مفتاحاً محدوداً بهذا المستودع فقط. اختر <bdi>Contents → Read and write</bdi>.</li><li>طابق الحساب والمستودع والفرع مع مولّدة Blogger. سينشأ ملف البيانات عند أول نشر إذا كان الفرع جديداً.</li></ol><a class="out" href="https://github.com/settings/personal-access-tokens/new" rel="noreferrer noopener" target="_blank">إنشاء مفتاح محدود '+ic('external-link')+'</a>')+
 (ok?card('مسار القراءة','<p class="path" dir="ltr">'+e(rawBase()+catalogPath())+'</p>'+A('verify-raw','تحقق من النسخة العامة','refresh-cw')+'<p class="hint">تغيير مستودع مربوط يتطلب مساحة مستقلة حتى لا تختلط بياناتك. استخدم متصفحاً آخر أو ملف مستخدم جديداً.</p>'):'')+'</div></div>'
}
let segment='all';
function portfolio(){
 const p=state.catalog.projects,b=baseOf(),d=diffNow(),drafts=p.filter(x=>x.localStatus==='draft').length;
 const pending=d.rows.filter(x=>x.type!=='same').length;
 return ribbon('محفظة العقارات',linked()?'<bdi>'+e(state.profile.repo)+'</bdi> · '+(state.rawStatus?.status==='verified'?'تطابقت النسخة العامة عند آخر فحص':'مرتبط بمستودع البيانات'):'احفظ مسوداتك هنا واربط المستودع للنشر.')+
 '<div class="totals">'+fig(p.length,'كل المشاريع')+fig(arr(b?.projects).length,'في المستودع')+fig(drafts,'مسودات')+'</div>'+
 (pending?'<button class="queue" data-nav="publish">'+ic('cloud-upload')+'<span>تغييرات بانتظار النشر ('+pending+')</span>'+ic('chevron-left')+'</button>':'')+
 (!linked()?'<button class="queue" data-nav="connect">'+ic('github')+'<span>إعداد الربط مع GitHub</span>'+ic('chevron-left')+'</button>':'')+
 lead('المشاريع','',p.length?A('preview-batch','معاينة الموقع','eye','light compact'):'')+
 (p.length?'<div class="searchLine">'+ic('search')+'<input id="deskSearch" placeholder="اسم المشروع أو المطوّر أو المنطقة" value="'+e(search)+'"></div><div class="tabs">'+[['all','الكل'],['live','منشور'],['draft','مسودات'],['archived','الأرشيف']].map(([v,t])=>B('data-seg="'+v+'"',t,'',segment===v?'primary':'light')).join('')+'</div><div id="deskList">'+portfolioList()+'</div>':
 '<section class="card nothing"><span>'+ic('building-2')+'</span><h2>أضف أول عقار</h2><p>أضف الاسم والسعر والصورة. يمكنك استكمال التفاصيل لاحقاً.</p>'+A('new','إضافة مشروع','plus','primary')+'</section>')
}
function portfolioList(){
 const diff=diffNow(),rows=new Map(diff.rows.map(x=>[x.id,x.type])),live=new Set(arr(baseOf()?.projects).map(x=>x.id));
 const all=state.catalog.projects.filter(p=>(segment==='all'||(segment==='live'?live.has(p.id):p.localStatus===segment))&&[p.name,p.area,p.developer,p.emirate].join(' ').toLowerCase().includes(search.toLowerCase().trim()));
 if(!all.length)return '<div class="nothing">لا توجد مشاريع مطابقة.</div>';
 return '<div class="tiles">'+all.slice(0,(inventoryPage+1)*18).map(p=>{
 const id=e(p.id),pic=imgURL(p.gallery[0]),price=p.units.filter(PropertySchema.viableUnit).flatMap(u=>{const ls=u.plans.filter(PropertySchema.visiblePlan);return ls.length?ls.map(l=>PropertySchema.priceFor(u,l)):[PropertySchema.priceFor(u,null)]}).filter(v=>v>0);
 const text=p.localStatus==='archived'?(live.has(p.id)?'بانتظار الإزالة':'مؤرشف'):p.localStatus==='draft'?(live.has(p.id)?'تعديل محلي':'مسودة'):rows.get(p.id)==='same'?'منشور':'جاهز للنشر';
 return `<section class="tile"><button class="tileInfo" data-edit="${id}"><div class="pic">${pic?'<img alt="" loading="lazy" referrerpolicy="no-referrer" src="'+e(pic)+'">':ic('building-2')}</div><div><span class="tag">${text}</span><h3 dir="auto">${e(p.name||'مشروع جديد')}</h3><small>${e([p.area,p.emirate].filter(Boolean).join('، '))} · ${unitCount(p)} وحدة</small><b>${price.length?'من '+money(Math.min(...price)):''}</b></div></button>
 <div class="tileActions">${B('data-edit="'+id+'"','تعديل','pencil')}${B('data-duplicate="'+id+'"','نسخ','copy')}${B('data-erase="'+id+'"','حذف','trash-2','danger')}</div></section>`
 }).join('')+'</div>'+(all.length>(inventoryPage+1)*18?X('more','عرض المزيد','chevron-down','light wide'):'')
}
function extras(){
 const s=state.catalog.settings;
 return lead('أدوات الإدارة','إعدادات العرض والنسخ الاحتياطي')+'<div class="cols"><div>'+
 card('معاينة قالب Blogger','<p class="hint">استورد ملف XML المولّد لمطابقة هوية موقعك وألوانه في المعاينة. تبقى بيانات الهوية داخل هذا المتصفح، ولا يُنشر القالب هنا.</p><label class="upload">'+ic('file-code-2')+'اختيار قالب XML<input type="file" id="readTheme" accept=".xml,.txt"></label><p id="themeName">'+e(state.theme?.siteName||'الهوية الافتراضية')+'</p>'+A('preview-batch','معاينة الموقع','eye'))+
 card('شعار الكتالوج','<p class="hint">يظهر إذا فعّلت استخدام شعار لوحة الإدارة في القالب. الاسم وواتساب والبطاقة الشخصية تُعدّل في المولّدة.</p>'+(s.logo?'<img class="smallLogo" src="'+e(imgURL(s.logo))+'" referrerpolicy="no-referrer" alt="">':'')+'<label class="upload">'+ic('image')+'اختيار صورة<input type="file" data-upload-setting="logo" accept="image/png,image/webp,image/jpeg"></label>'+fld('مسار الشعار أو رابط HTTPS','s.logo',s.logo)+fld('اسم الكتالوج','s.name',s.name))+
 '</div><div>'+card('ملفاتك ونسخك الاحتياطية','<div class="toolset">'+A('backup-full','تنزيل المسودات وملفات الهاتف','download')+A('import','استعادة نسخة عمل','folder-open')+A('published-backup','نسخة من الملفات المنشورة','archive')+A('open-media','مكتبة الوسائط','images')+A('storage-persist','طلب الاحتفاظ بالبيانات','hard-drive')+'</div><p class="hint">تنزيل نسخة العمل يحفظ الملفات المحلية فقط. للصور المنشورة استخدم نسخة الملفات المنشورة أيضاً.</p><div id="storage-report"></div>')+
 card('أدوات إضافية','<div class="toolset">'+A('open-bulk','تعديل جماعي','list-checks')+A('open-csv','تحديثات CSV','sheet')+go('connect','الاتصال بالمستودع','github')+A('lock','قفل المفتاح','lock')+(installEvent?A('install','تثبيت التطبيق','smartphone'):'')+'</div><p class="hint">للتثبيت من هاتفك افتح رابط اللوحة عبر HTTPS ثم اختر «إضافة إلى الشاشة الرئيسية» من قائمة المتصفح.</p>')+'</div></div>'
}
const flow=[['basic','المشروع','building-2'],['units','الوحدات','layers'],['gallery','الصور','images'],['assets','الملفات','files'],['details','العروض','badge-percent'],['review','المراجعة','list-checks']];
function compose(){
 const p=activeProject();if(!p)return go('projects','كل العقارات','arrow-right');
 if(editorSection==='quick')return fastForm(p);if(editorSection==='permit')editorSection='basic';
 const pos=Math.max(0,flow.findIndex(x=>x[0]===editorSection));
 const stage=flow[pos][0];
 const content=stage==='basic'?infoForm(p):stage==='units'?unitsForm(p):stage==='gallery'?photos(p):stage==='assets'?documents(p):stage==='details'?promotions(p):finalCheck(p);
 return '<div class="editTitle">'+go('projects','العقارات','arrow-right','light compact')+'<h1 id="editor-heading" tabindex="-1">'+e(p.name||'مشروع جديد')+'</h1>'+A('preview','معاينة','eye','light compact')+'</div>'+
 '<div class="modeLink">'+editorLink('quick','الإدخال السريع','pencil','light compact')+(stage!=='review'?A('mark-published','متابعة للنشر','cloud-upload','primary compact'):'')+'</div>'+
 '<div class="editorFlow">'+flow.map(([k,t,i],j)=>B('data-editor-tab="'+k+'"',t,i,pos===j?'primary':'light')).join('')+'</div>'+
 '<div class="editorMain" id="'+stage+'">'+content+'</div>'+
 '<div class="stepFoot">'+(pos?B('data-editor-tab="'+flow[pos-1][0]+'"','السابق','arrow-right'):go('projects','إغلاق','arrow-right'))+'<span dir="ltr">'+(pos+1)+' / 6</span>'+(pos<5?B('data-editor-tab="'+flow[pos+1][0]+'"','التالي · '+flow[pos+1][1],'arrow-left','primary'):A('mark-published','متابعة للنشر','check','primary'))+'</div>'
}
function infoForm(p){
 return card('بيانات المشروع','<div class="grid">'+fld('اسم المشروع','p.name',p.name)+fld('المطوّر','p.developer',p.developer)+sel('الإمارة','p.emirate',p.emirate,ems)+fld('المنطقة','p.area',p.area)+sel('حالة البناء','p.status',p.status,[['offplan','على الخارطة'],['underway','قيد الإنشاء'],['ready','جاهز']])+fld('التسليم المتوقع · اختياري','p.delivery',p.delivery,p.delivery?.length>7?'date':'month')+'</div>'+chk('إبراز المشروع في القائمة','p.featured',p.featured))+
 card('نبذة ومزايا',txt('وصف المشروع','p.description',p.description,4)+fld('المزايا مفصولة بفاصلة','p.tags',p.tags.join('، '),'text','placeholder="مسبح، شرفة، إطلالة بحرية"')+fld('رابط الموقع على الخريطة','p.map',p.map,'url','dir="ltr" placeholder="https://"')+
 '<details><summary>التصريح ومصدر التسليم · اختياري</summary><div class="grid">'+fld('رقم التصريح','p.permit',p.permit)+fld('رابط التصريح','p.permitUrl',p.permitUrl,'url')+'</div>'+verifyFields(p,'p','delivery','التسليم')+'</details>')+
 '<div class="flex">'+(p.localStatus==='archived'?A('draft','استعادة كمسودة','archive-restore'):A('archive','أرشفة','archive'))+B('data-erase="'+e(p.id)+'"','حذف المشروع','trash-2','danger')+'</div>'
}
function unitsForm(p){
 const i=activeEditorUnit(p),u=p.units[i],q='p.units.'+i;
 let out='<div class="lead"><h2>الوحدات والأسعار</h2>'+A('add-unit','إضافة وحدة','plus','light compact')+'</div>'+
 '<div class="tabs">'+p.units.map((x,j)=>B('data-editor-unit="'+e(x.id)+'"',e(unitLabel(x,j))+(PropertySchema.visibleUnit(x)?'':' (مخفية)'),' ',i===j?'primary':'light')).join('')+'</div>';
 if(!u)return out;
 const number=(t,path,v)=>fld(t,path,v,'number');
 out+=card('الوحدة '+(i+1),'<div class="grid">'+fld('نوع الوحدة',q+'.type',u.type,'text','list="unit-types"')+'<datalist id="unit-types">'+typeList.map(x=>'<option value="'+x+'"></option>').join('')+'</datalist>'+number('المساحة · قدم²',q+'.area',u.area)+number('السعر · درهم',q+'.price',u.price)+number('رسوم الشراء · إن عُرفت',q+'.purchaseCosts',u.purchaseCosts)+sel('التوفّر',q+'.availability',u.availability,[['check','عند الاستفسار'],['available','متاح'],['sold','مباع']])+sel('ظهور الوحدة',q+'.visibility',u.visibility,[['visible','ظاهرة'],['hidden','مخفية'],['archived','مؤرشفة']])+'</div>'+
 '<details><summary>العائد الإيجاري التقديري</summary><div class="grid">'+number('الإيجار السنوي',q+'.rent',u.rent)+number('المصاريف السنوية',q+'.expenses',u.expenses)+number('خسارة الشغور السنوية',q+'.vacancyLoss',u.vacancyLoss)+sel('أساس التقدير',q+'.yieldMethod',u.yieldMethod,[['','اختر الأساس'],['market','السوق'],['developer','المطوّر'],['lease','عقد مرجعي']])+'</div>'+verifyFields(u,q,'yield','التقدير')+'</details><details><summary>مصادر هذه الوحدة · اختياري</summary>'+verifyFields(u,q,'price','السعر')+verifyFields(u,q,'fees','الرسوم')+verifyFields(u,q,'availability','التوفر')+'</details><div class="flex">'+B('data-cut-unit="'+i+'"','حذف الوحدة','trash-2','danger compact')+'</div>');
 out+=B('data-unit-layout="'+e(u.id)+'"','مخططات هذه الوحدة ('+p.assets.filter(a=>a.type==='layout'&&a.unitId===u.id).length+')','files','layoutJump')+'<div class="lead"><h2>خطط السداد</h2>'+B('data-add-plan="'+i+'"','إضافة خطة','plus','light compact')+'</div>';
 if(!u.plans.length)return out+'<p class="hint">يمكن عرض الوحدة بسعرها فقط أو إضافة أكثر من خطة سداد.</p>';
 const j=Math.max(0,u.plans.findIndex(x=>x.id===editorPlan)),l=u.plans[j],a=q+'.plans.'+j;editorPlan=l.id;
 const chips='<div class="tabs">'+u.plans.map((x,k)=>B('data-editor-plan="'+e(x.id)+'"',e(x.name||'خطة '+(k+1)),'',j===k?'primary':'light')).join('')+'</div>';
 return out+chips+card('خطة السداد','<div class="grid">'+fld('اسم الخطة · اختياري',a+'.name',l.name,'text','placeholder="خطة السداد '+(j+1)+'"')+sel('ظهور الخطة',a+'.visibility',l.visibility,[['visible','ظاهرة'],['hidden','مخفية'],['archived','مؤرشفة']])+'</div>'+
 '<details '+(n(l.price)!==null||n(l.purchaseCosts)!==null?'open':'')+'><summary>سعر أو رسوم خاصة بالخطة</summary><div class="grid">'+number('سعر الخطة بدل سعر الوحدة',a+'.price',l.price)+number('رسوم الخطة',a+'.purchaseCosts',l.purchaseCosts)+'</div></details>'+
 '<p class="hint">أدخل نسبة المرحلة كاملة. تُقسّم على عدد أقساطها تلقائياً.</p>'+
 l.stages.map((st,k)=>stageForm(st,a+'.stages.'+k,i,j,k)).join('')+
 B('data-add-stage="'+i+'|'+j+'"','إضافة مرحلة','plus','light wide')+
 '<div class="sum" data-total="'+i+'|'+j+'" data-review-anchor="'+a+'.stages">'+planSummary(l,u)+'</div>'+
 '<details><summary>مصادر الخطة · اختياري</summary>'+verifyFields(l,a,'plan','الخطة')+verifyFields(l,a,'price','السعر الخاص')+verifyFields(l,a,'fees','الرسوم الخاصة')+'</details>'+
 B('data-cut-plan="'+i+'|'+j+'"','حذف الخطة','trash-2','danger compact'))
}
function stageForm(st,a,i,j,k){
 const recurring=st.kind==='monthly'||st.kind==='post'&&st.count>1;
 return '<div class="phase"><div class="section-title"><b>المرحلة '+(k+1)+'</b>'+B('data-remove-stage="'+[i,j,k].join('|')+'"','إزالة','x','danger compact')+'</div><div class="grid">'+sel('نوع الدفعة',a+'.kind',st.kind,stageTypes)+fld('اسم الدفعة · اختياري',a+'.name',st.name)+fld('نسبة المرحلة %',a+'.percent',st.percent,'number')+
 (['monthly','post'].includes(st.kind)?fld('عدد الدفعات',a+'.count',st.count,'number'):'')+(recurring?fld('رقم أول شهر · اختياري',a+'.firstMonth',st.firstMonth,'number'):st.kind!=='booking'?fld('أيام من الحجز · اختياري',a+'.dueDay',st.dueDay,'number'):'')+fld('التوقيت · اختياري',a+'.timing',st.timing)+'</div></div>'
}
function photos(p){
 return card('صور العقار','<label class="upload big" data-review-anchor="p.gallery">'+ic('image-plus')+'اختر صوراً من الهاتف<small>JPG · PNG · WebP</small><input id="gallery-upload" type="file" accept="image/jpeg,image/png,image/webp" multiple></label>'+galleryHint(p)+'<p class="hint">الصورة الأولى هي الغلاف. الحد 20 MiB للصورة و90 MiB للملفات الجديدة في النشر الواحد.</p><details><summary>إضافة صورة برابط مباشر</summary>'+input('gallery-url','رابط عام','https://')+A('gallery-url','إضافة الصورة','plus')+'</details>'+
 '<div class="photoTiles">'+p.gallery.map((src,i)=>'<div class="picTile"><img loading="lazy" decoding="async" alt="" referrerpolicy="no-referrer" src="'+e(imgURL(src))+'"><div class="flex">'+(i?B('data-gallery-cover="'+i+'"','كغلاف','star','light compact'):'<span class="tag">الغلاف</span>')+B('data-gallery-remove="'+i+'"','إزالة','x','danger compact')+'</div><div class="flex">'+(i?B('data-gallery-up="'+i+'"','تقديم','','light compact'):'')+(i+1<p.gallery.length?B('data-gallery-down="'+i+'"','تأخير','','light compact'):'')+'</div>'+(!variantRow(p,src)&&state.media[src]?B('data-photo-prepare="'+i+'"','أحجام إضافية','image','light compact'):'')+photoVariantPreview(p,src)+'</div>').join('')+'</div>')+A('open-media','اختيار من مكتبة الوسائط','images')
}
function documents(p){
 return layoutForm(p)+lead('ملفات المشروع','بروشور، مخطط، فيديو أو رابط خارجي.')+A('add-asset','إضافة مرفق','paperclip','primary wide')+
 '<p class="hint">حد الملف 20 MiB. استخدم رابط HTTPS عاماً للملفات الأكبر. لا ترفع وثائق شخصية.</p>'+p.assets.map((a,i)=>{
 const q='p.assets.'+i,measured=a.sizeOrigin==='measured';
 return card('مرفق '+(i+1),'<div class="grid">'+sel('نوع المرفق',q+'.type',a.type,[['pdf','بروشور PDF'],['layout','مخطط'],['video','فيديو'],['image','صورة'],['other','رابط آخر']])+sel('مرتبط بـ',q+'.unitId',a.unitId,[['','المشروع كاملاً'],...p.units.map((u,i)=>[u.id,unitLabel(u,i)])])+'</div>'+
 (a.type==='layout'&&a.url&&a.mime?.startsWith('image/')&&mediaRef(a.url).kind==='internal'?'<img alt="معاينة المخطط" class="layoutShot" loading="lazy" src="'+e(imgURL(a.url))+'">':'')+'<label class="upload">'+ic('upload')+(measured?'استبدال الملف':'اختيار ملف')+'<input type="file" data-upload-asset="'+i+'" accept="application/pdf,image/png,image/webp,image/jpeg,video/mp4,video/webm"></label>'+
 (measured?'<p class="hint">'+e(a.mime)+' · '+(a.sizeBytes/1048576).toFixed(2)+' MiB</p>':'')+fld('العنوان الظاهر للعميل',q+'.title',a.title)+
 '<details '+(!a.url?'open':'')+'><summary>رابط الملف وبياناته</summary>'+fld('المسار أو رابط HTTPS',q+'.url',a.url,'text','dir="ltr"')+
 sel('اللغة',q+'.documentLanguage',a.documentLanguage,[['','غير محددة'],['ar','العربية'],['en','الإنجليزية'],['mixed','العربية والإنجليزية'],['other','أخرى']])+fld('إصدار الملف',q+'.documentVersion',a.documentVersion)+fld('تاريخ الملف · اختياري',q+'.documentDate',a.documentDate,'date')+fld('المصدر',q+'.documentSource',a.documentSource)+(!measured?fld('الحجم بالميغابايت',q+'.sizeMB',a.sizeBytes?a.sizeBytes/1e6:'','number'):'')+'</details>'+B('data-remove-asset="'+i+'"','حذف المرفق','trash-2','danger compact'))
 }).join('')+(p.assets.length?A('add-asset','إضافة مرفق آخر','plus'):'')
}
function promotions(p){
 return card('العروض الخاصة',p.offers.map((o,i)=>offerEditor(o,i,p)).join('')+A('add-offer','إضافة عرض','plus','light wide'),'اختياري. لا تؤثر تواريخ العرض على نشر العقار. اترك العرض غير مفعّل حتى تتأكد من مدته وشروطه. لن يظهر العرض قبل تفعيله.')
}
const editorLink=(section,label,icon='',cls='light')=>B('data-editor-tab="'+section+'"',label,icon,cls);
function fastForm(p){
 const i=activeEditorUnit(p),u=p.units[i],q='p.units.'+i;
 const pic=p.gallery.length?imgURL(p.gallery[0]):'',pending=p.localStatus==='archived',empty=!p.units.length;
 const unitTabs=p.units.length>1?'<div class="tabs">'+p.units.map((x,j)=>B('data-editor-unit="'+e(x.id)+'"',e(unitLabel(x,j)),' ',i===j?'primary':'light')).join('')+'</div>':'';
 let notes=optionalNotes(p);
 const basic='<div class="grid fastgrid">'+fld('اسم المشروع','p.name',p.name,'text','placeholder="اسم العقار"')+sel('الإمارة','p.emirate',p.emirate,ems)+'</div>';
 const unit=u?unitTabs+'<div class="grid fastgrid">'+fld('نوع الوحدة',q+'.type',u.type,'text','list="fast-types"')+'<datalist id="fast-types">'+typeList.map(x=>'<option value="'+e(x)+'"></option>').join('')+'</datalist>'+fld('السعر بالدرهم',q+'.price',u.price,'number','placeholder="السعر الإجمالي"')+'</div>'+(!PropertySchema.visibleUnit(u)?'<p class="notice">هذه الوحدة مخفية. عدّل ظهورها في «الوحدات» أو اختر وحدة أخرى.</p>':'')+(arr(u.plans).some(l=>PropertySchema.visiblePlan(l)&&n(l.price)>0)?'<p class="hint">يوجد سعر خاص بإحدى الخطط. عدّله من الوحدات والسداد.</p>':''):A('add-unit','إضافة وحدة','plus');
 const cover='<label class="upload smallDrop" data-review-anchor="p.gallery">'+(pic?'<img referrerpolicy="no-referrer" src="'+e(pic)+'" alt="غلاف المشروع">':ic('image-plus'))+'<span><b>'+(p.gallery.length?'إضافة صور أخرى':'اختيار صورة الغلاف')+'</b><small>'+(p.gallery.length?(p.gallery.length===1?'صورة الغلاف':p.gallery.length+' صور · الأولى هي الغلاف'):'يمكن اختيار عدة صور معاً')+'</small></span><input id="gallery-upload" type="file" accept="image/jpeg,image/png,image/webp" multiple></label>';
 const extra='<details class="quickExtra"><summary>المنطقة والمطوّر والمساحة والوصف</summary><div class="grid">'+fld('المنطقة','p.area',p.area)+fld('المطوّر','p.developer',p.developer)+(u?fld('المساحة بالقدم المربعة',q+'.area',u.area,'number'):'')+sel('حالة البناء','p.status',p.status,[['offplan','على الخارطة'],['underway','قيد الإنشاء'],['ready','جاهز']])+'</div>'+txt('الوصف','p.description',p.description,3)+'</details>';
 return '<div class="editTitle">'+go('projects','عقاراتي','arrow-right','light compact')+'<h1 id="editor-heading" tabindex="-1">إدخال سريع</h1>'+A('preview','معاينة','eye','light compact')+'</div>'+
 '<div class="cols"><div>'+card('بيانات العقار',basic+unit+cover+galleryHint(p)+extra,'تأكد من الإمارة ونوع الوحدة. لا تحتاج إلى تواريخ للنشر.')+'</div>'+
 '<div>'+card('تفاصيل إضافية','<div class="quickLinks">'+
 editorLink('basic','معلومات المشروع','building-2')+editorLink('units','الوحدات والسداد','layers')+editorLink('gallery','ترتيب الصور والغلاف','images')+editorLink('assets','المرفقات'+(p.assets.length?' ('+p.assets.length+')':''),'files')+editorLink('details','العروض','badge-percent')+editorLink('review','المراجعة','list-checks')+'</div>')+
 (notes.length?'<div class="notice">'+notes.map(e).join(' ')+'</div>':'')+
 (pending?'<p class="notice">المشروع في الأرشيف. استعده أولاً إذا أردت نشره.</p>':'')+'</div></div>'+
 '<div class="stepFoot easyFoot">'+editorLink('basic','المحرّر الكامل','settings-2','light compact')+(pending?A('draft','استعادة كمسودة','archive-restore','primary'):A('mark-published','متابعة للنشر','arrow-left','primary'))+'</div>';
}
const omittedOffer=o=>o&&o.enabled===true&&(!PropertySchema.offerComplete(o)||PropertySchema.freshness(o.source,o.verifiedAt,30)!=='fresh'||o.expires<PropertySchema.uaeday());
const blankPlan=l=>l&&arr(l.stages).length===0&&!String(l.name||'').trim()&&n(l.price)===null&&n(l.purchaseCosts)===null;
const blankDoc=a=>a&&!a.url&&!a.title;
function optionalNotes(p){
 const a=[];
 if(p.offers.some(omittedOffer))a.push('العرض غير المكتمل أو المنتهي يبقى على الجهاز. يمكنك نشر العقار بدونه.');
 if(p.units.some(u=>arr(u.plans).some(blankPlan))||p.assets.some(blankDoc))a.push('نترك الخانات الفارغة للخطط والملفات في المسودة فقط.');
 return a
}
function finalCheck(p){
 const c=previewCandidate(p),list=reviewIssues(c),notes=optionalNotes(p);
 const plans=new Map();
 for(const x of list){
  const d=fieldTarget(c,x.path,x.code);
  if(!d?.unit||!d.plan)continue;
  const u=p.units.find(u=>u.id===d.unit),l=u?.plans.find(l=>l.id===d.plan);
  if(l)plans.set(d.unit+'|'+d.plan,(u.type||'وحدة')+' · '+(l.name||'الخطة '+(1+u.plans.indexOf(l))))
 }
 const later=plans.size?'<div class="defer"><p>يمكنك نشر الوحدة بالسعر الأساسي وإكمال الخطة لاحقاً.</p>'+[...plans].map(([key,title])=>B('data-defer-plan="'+e(key)+'"','تأجيل خطة '+e(title),'archive','light wide')).join('')+'</div>':'';
 
 return card(e(p.name||'مراجعة العقار'),'<div class="facts">'+fig(unitCount(p),'وحدة')+fig(p.gallery.length,'صورة')+fig(p.assets.length,'ملف')+'</div>'+
 (list.length?'<h3>أكمل هذه البيانات</h3>'+later+issueRows(c,list):'<p class="goodLine">'+ic('check')+' جاهز للانتقال إلى النشر</p>')+
 (notes.length?'<p class="notice">'+notes.map(e).join(' ')+'</p>':'')+
 A('preview','معاينة الموقع','eye','light wide'))+
 '<section class="card"><details><summary>توثيق اختياري من مصدر واحد</summary><p class="hint">اتركه فارغاً إذا لم تراجع البيانات. يظهر السعر حينها كإرشادي. إذا راجعت الأسعار والتوفّر والخطط والتسليم من مستند واحد، فسجّل ذلك هنا مرة واحدة. المصدر يظهر للعميل.</p>'+
 input('verifySource','اسم المستند أو الجهة')+input('verifyDay','يوم مراجعتك للمعلومات','',PropertySchema.uaeday(),'date')+
 '<label class="check"><input type="checkbox" id="checkedFacts">راجعت بيانات المشروع والوحدات والرسوم والخطط من هذا المصدر.</label>'+X('verify','حفظ المصدر','check','light wide')+'</details></section>'
}
function plainIssue(x){
 const path=x.path||'',index=key=>{const m=path.match(new RegExp(key+'\\[(\\d+)\\]'));return m?Number(m[1])+1:null};
 const owner=[['units','الوحدة'],['plans','الخطة'],['stages','الدفعة'],['assets','الملف'],['offers','العرض']].filter(([key])=>index(key)).map(([key,label])=>label+' '+index(key)).join(' · ');
 const key=path.split('.').pop();
 const labels={price:'أدخل السعر الإجمالي بالدرهم، أكبر من صفر.',area:'أدخل المساحة كرقم موجب أو اتركها فارغة.',type:'اكتب نوع الوحدة.',percent:'أدخل نسبة هذه الدفعة من قيمة الوحدة.',count:'أدخل عدد الأقساط كرقم صحيح بين 1 و600.',firstMonth:'اكتب رقم شهر أول قسط أو اتركه فارغاً.',dueDay:'اكتب عدد الأيام من الحجز أو اتركه فارغاً.',delivery:'اختر شهر التسليم أو اترك الحقل فارغاً.',map:'ضع رابط الخريطة الذي يبدأ بـ https:// أو احذفه.',permitUrl:'عدّل رابط التصريح أو اتركه فارغاً.',url:'اختر ملفاً أو ضع رابطاً عاماً صالحاً يبدأ بـ https://.',title:'أدخل عنوان المرفق.',name:index('stages')?'أدخل اسم الدفعة.':index('plans')?'أدخل اسم خطة السداد.':'اكتب اسم المشروع.'};
 const msg=['REQUIRED','TEXT','NUMBER','PERCENT','COUNT','OFFSET','DUE_DAY','DATE','URL','PUBLIC_LINK'].includes(x.code)&&labels[key]?labels[key]:x.message;
 return {...x,message:(owner?owner+' · ':'')+msg}
}

// Standard stored ZIP. Entries contain the public catalog and new referenced files only.
async function exportPackage(){
 if(!linked()||state.publishAttempt||state.restoredBase||storageConflict)throw Error('تحقق من المستودع وآخر عملية نشر أولاً.');
 destinationGate();
 const out=publicCatalog();
 if(out.isDemo||validate(out).length||batchBudget(out).exceeds)throw Error('راجع البيانات وحجم الدفعة قبل تنزيلها.');
 if(diffNow().counts.hide&&!$('#hide-approve')?.checked)throw Error('أكّد إزالة المشاريع أولاً.');
 if(!confirm('تنزيل ملف العقارات العام مع الوسائط الجديدة فقط؟ يحتوي على التغييرات الظاهرة بما فيها الإزالة. ارفعه فقط إذا لم يتغير مستودع البيانات منذ آخر تحديث.'))return;
 const checked=await inspectStaged(out),entries=[];
 for(const [path] of checked){
  if(state.remotePaths.includes(path))continue;
  if(!safePath(path)||!/^media\/sha256\/[a-f0-9]{64}\.[a-z0-9]+$/.test(path))throw Error('يوجد ملف بمسار قديم. أعد اختياره من جهازك.');
  entries.push([path,new Uint8Array(await state.media[path].blob.arrayBuffer())]);
 }
 Object.assign(out,PropertySchema.nextPublication(baseOf(),id('rev')));
 checkNoSecrets(out);
 const json=new TextEncoder().encode(JSON.stringify(out)+'\n');
 if(json.length>750000)throw Error('تجاوز حجم بيانات العقارات حد النشر.');
 entries.push([catalogPath(),json]);
 const archive=makePackage(entries);
 downloadBlob('Blogger-Data-'+state.head.slice(0,8)+'.zip',archive);
 setProgress('تم تجهيز ملفات النشر على جهازك. لم يتغير الموقع. ارفع المحتويات بعد فك الضغط إلى مستودع البيانات، ثم حدّث من المستودع.');
 $('#manual-download').open=true;$('#manual-result').hidden=false;$('#manual-result').scrollIntoView({block:'center'});
}
function makePackage(files){
 const table=new Uint32Array(256);
 for(let n=0;n<256;n++){let v=n;for(let i=0;i<8;i++)v=(v&1)?(v>>>1)^0xedb88320:v>>>1;table[n]=v}
 const parts=[],central=[];let offset=0,len=0;
 const today=new Date(),date=(today.getFullYear()-1980)*512+(today.getMonth()+1)*32+today.getDate();
 for(const [path,bytes] of files){
  let crc=-1;for(let i=0;i<bytes.length;i++)crc=(crc>>>8)^table[(crc^bytes[i])&255];crc^=-1;
  const name=new TextEncoder().encode(path),a=new Uint8Array(30),v=new DataView(a.buffer);
  v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,2048,true);v.setUint16(12,date,true);
  v.setUint32(14,crc,true);v.setUint32(18,bytes.length,true);v.setUint32(22,bytes.length,true);v.setUint16(26,name.length,true);
  const c=new Uint8Array(46),d=new DataView(c.buffer);d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);c.set(a.slice(4),6);d.setUint32(42,offset,true);
  parts.push(a,name,bytes);central.push(c,name);offset+=30+name.length+bytes.length;len+=46+name.length;
 }
 const end=new Uint8Array(22),d=new DataView(end.buffer);d.setUint32(0,0x06054b50,true);d.setUint16(8,files.length,true);d.setUint16(10,files.length,true);d.setUint32(12,len,true);d.setUint32(16,offset,true);
 return new Blob([...parts,...central,end],{type:'application/zip'});
}
function manualOption(disabled){
 return '<details class="manual" id="manual-download"><summary>النشر اليدوي من GitHub</summary><p>يمكنك تنزيل ملف العقارات والوسائط الجديدة ثم رفعها بنفسك إذا كان لديك إذن الكتابة. لا تحتاج لمفتاح للتنزيل.</p>'+
 X('manual','تنزيل ملفات النشر ZIP','download','light wide',disabled)+
 '<p class="goodLine" id="manual-result" hidden>الملفات جاهزة. أكمل الخطوات التالية.</p>'+
 '<ol><li>فك الضغط، واحتفظ بمجلد <bdi>media</bdi> كما هو إن وُجد. الحزمة تحتوي الملفات الجديدة فقط.</li><li>افتح مستودع البيانات على الفرع <bdi>'+e(state.profile.branch)+'</bdi>. قارن آخر رقم تعديل مع <bdi dir="ltr">'+e(state.head.slice(0,7))+'</bdi>. إذا تغيّر، حدّث من المستودع أولاً وأعد التنزيل.</li>'+
 '<li>على الكمبيوتر، اسحب محتويات الحزمة إلى جذر مستودع البيانات عبر <bdi>Upload files</bdi>. احتفظ بالملفات السابقة وراجع التغييرات ثم احفظها. لا ترفع ملف ZIP نفسه.</li><li>بعد قبول التحديث اختر «تحديث من المستودع» في الربط.</li></ol>'+
 '<a class="out" target="_blank" rel="noopener noreferrer" href="https://github.com/'+encodeURIComponent(state.profile.owner)+'/'+encodeURIComponent(state.profile.repo)+'/tree/'+state.profile.branch.split('/').map(encodeURIComponent).join('/')+'">'+ic('external-link')+' فتح مستودع البيانات</a></details>'
}

function release(){
 const output=publicCatalog(),d=diffNow(),rows=d.rows.filter(r=>r.type!=='same'),changed=rows.length||d.settings.length;
 const bl=batchBudget(output),del=d.counts.hide,drafts=state.catalog.projects.filter(p=>p.localStatus==='draft').length;
 const errors=changed?validate(output):[],raw=state.rawStatus,onlyDraft=!changed&&drafts,notes=rows.filter(x=>x.type!=='hide').flatMap(x=>{const p=state.catalog.projects.find(p=>p.id===x.id);return p?optionalNotes(p):[]});
 const diffs=rows.map(r=>'<div class="delta"><div><span class="tag">'+({add:'إضافة',hide:'إزالة',update:'تعديل'})[r.type]+'</span> <strong>'+e(r.name)+'</strong></div>'+(r.type==='hide'?B('data-cancel-hide="'+e(r.id)+'"','تراجع','undo-2','light compact'):B('data-edit="'+e(r.id)+'"','تعديل','pencil','light compact'))+'</div>').join('');
 return lead('مراجعة النشر',linked()?'<bdi dir="ltr">'+e(here())+'</bdi>':'اربط مستودع البيانات أولاً',A('preview-batch','معاينة','eye','light compact'))+progressBox()+
 (raw?.head===state.head?'<div class="notice">'+(raw.status==='verified'?'تطابق الملف العام مع آخر نشر عند الفحص.':'قد يتأخر تحديث الرابط العام. '+A('verify-raw','تحقق مجدداً','refresh-cw'))+'</div>':'')+
 '<div class="cols"><div>'+card('التغييرات', (diffs||d.settings.length?diffs+(d.settings.length?'<p>تعديل إعدادات الكتالوج</p>':''):'<div class="nothing">'+ic('check-check')+'<h3>لا تغييرات جاهزة للنشر</h3><p>'+(onlyDraft?'افتح المسودة واضغط «متابعة للنشر».':'تظهر هنا الإضافات والتعديلات والحذف قبل إرسالها.')+'</p>'+go('projects','عقاراتي','building-2')+'</div>')+
 (notes.length?'<p class="notice">'+e([...new Set(notes)].join(' '))+'</p>':'')+
 (drafts?'<p class="hint">مسودات خارج النشر ('+drafts+'). تبقى النسخة العامة السابقة لكل مسودة منشورة.</p>':'')+
 '<div class="facts">'+fig(output.projects.length,'بعد النشر')+fig(bl.files,'ملفات جديدة')+fig(bl.bytes>0&&bl.bytes<104858?'أقل من 0.1':(bl.bytes/1048576).toFixed(1),'MiB')+'</div>')+
 (errors.length?card('استكمل قبل النشر',errors.slice(0,12).map(x=>'<p class="problem">'+e(x)+'</p>').join('')):'')+'</div><div>'+
 (!linked()?card('اربط مستودع البيانات',go('connect','الانتقال للربط','link-2','primary wide')):changed?
 card('تأكيد النشر','<div id="credential-slot">'+keySlot()+'</div>'+(bl.exceeds?'<p class="problem">تجاوزت الدفعة الحد. خفف الملفات الجديدة إلى 90 MiB أو قلّص بيانات الكتالوج.</p>':'')+
 (del?'<label class="check red"><input id="hide-approve" type="checkbox">أؤكد إزالة المشاريع المحددة من الموقع. لن تُمحى الملفات من GitHub.</label>':'')+A('publish','نشر التغييرات','cloud-upload','primary wide',errors.length||bl.exceeds||!!state.publishAttempt)+
 '<p class="hint">بالضغط على النشر تؤكد حقك في مشاركة هذه المعلومات والملفات على المستودع العام.</p>'+manualOption(errors.length||bl.exceeds||!!state.publishAttempt)):
 card('النسخة العامة',A('verify-raw','تحقق من الملف العام','refresh-cw')+go('connect','إعدادات الربط','link-2','light wide')))+'</div></div>'
}
function attest(p){
 const source=$('#verifySource').value.trim(),day=$('#verifyDay').value;
 if(!$('#checkedFacts').checked||PropertySchema.freshness(source,day,30)!=='fresh'){toast('أدخل مصدراً عاماً واضحاً وتاريخاً حديثاً وأكّد مراجعتك.');return}
 function put(o,k){o[k+'Source']=source;o[k+'VerifiedAt']=day}
 localMutation(()=>{
 put(p,'delivery');p.updatedAt=day;
 for(const u of p.units.filter(PropertySchema.viableUnit)){
 put(u,'price');put(u,'availability');if(n(u.purchaseCosts)!==null)put(u,'fees');
 for(const l of u.plans.filter(PropertySchema.visiblePlan)){
 put(l,'plan');if(n(l.price)!==null)put(l,'price');if(n(l.purchaseCosts)!==null)put(l,'fees')
 }}
 });toast('حُفظ مصدر التحقق لهذا المشروع')
}
function erase(pid){
 const p=state.catalog.projects.find(x=>x.id===pid);if(!p)return;
 const live=baseOf()?.projects.some(x=>x.id===pid);
 if(!confirm('حذف «'+(p.name||'المشروع')+'»؟ '+(live?'سيُزال من الموقع عند نشر التغييرات. تستطيع التراجع من شاشة النشر قبل ذلك.':'ستُحذف هذه المسودة المحلية.')+' تبقى ملفات الوسائط منفصلة.'))return;
 if(live){state.unpublish=[...new Set([...arr(state.unpublish),pid])];p.localStatus='archived';p.removeAfterPublish=true}
 else state.catalog.projects=state.catalog.projects.filter(x=>x!==p);
 dirty();segment='all';search='';nav(live?'publish':'projects');toast(live?'راجع الحذف وأكّد النشر':'حُذفت المسودة')
}
function custom(d,p){
 if(d.unitLayout&&p&&p.units.some(u=>u.id===d.unitLayout)){layoutFor={pid:p.id,uid:d.unitLayout};editorTab('assets');return true}
 if(d.editorTab==='assets'&&p)layoutFor=null;
 if(d.deferPlan&&p){
 const [uid,lid]=d.deferPlan.split('|'),u=p.units.find(x=>x.id===uid),l=u?.plans.find(x=>x.id===lid);
 if(l&&confirm('ستبقى هذه الخطة على جهازك وتختفي من الموقع مع عروضها المرتبطة عند النشر. يمكنك إعادتها من «ظهور الخطة» بعد إكمالها. تأجيل؟')){
  localMutation(()=>{l.visibility='hidden'});
  toast('حُفظت الخطة على الجهاز فقط');
 }
 return true
 }
 if(d.go==='rekey'){lockSession();$('#token')?.focus();return true}
 if(d.go==='focus-key'){$('#token')?.focus();return true}
 if(d.go==='probe'){run(probeConnection);return true}
 if(d.go==='manual'){run(exportPackage);return true}
 if(d.go==='to-export'){const m=$('#manual-download');if(m){m.open=true;m.scrollIntoView({block:'center'})}return true}
 if(d.seg){segment=d.seg;inventoryPage=0;render(true);return true}
 if(d.erase){erase(d.erase);return true}
 if(d.cancelHide){
 const x=state.catalog.projects.find(p=>p.id===d.cancelHide);
 if(x){delete x.removeAfterPublish;x.localStatus='draft'}
 state.unpublish=arr(state.unpublish).filter(k=>k!==d.cancelHide);
 dirty();render();toast('ستبقى النسخة العامة كما هي');return true
 }
 if(d.cutUnit!==undefined&&p){
 const i=+d.cutUnit,u=p.units[i];if(!u)return true;
 if(confirm('حذف الوحدة وخططها والعروض والمرفقات المرتبطة بهذه الوحدة فقط؟'))localMutation(()=>{p.units.splice(i,1);p.assets=p.assets.filter(a=>a.unitId!==u.id);p.offers=p.offers.filter(a=>a.unitId!==u.id);editorUnit='';editorPlan=''});return true
 }
 if(d.cutPlan&&p){const [i,j]=d.cutPlan.split('|').map(Number),u=p.units[i],l=u.plans[j];if(confirm('حذف الخطة والعروض المرتبطة بها؟'))localMutation(()=>{u.plans.splice(j,1);p.offers=p.offers.filter(o=>o.unitId!==u.id||o.planId!==l.id);editorPlan=''});return true}
 if(d.go==='verify'&&p){attest(p);return true}
 if(d.go==='more'){inventoryPage++;render(true);return true}
 if(d.action==='pull'&&state.publishAttempt){captureToken();render(true);toast('اضغط تحقق من النشر السابق');return true}
 if(d.action==='pull'&&state.restoredBase){run(verifyRestoredTarget);return true}
 return false
}
function deskInput(t){
 if(t.id==='deskSearch'){search=t.value;inventoryPage=0;cleanURLs();$('#deskList').innerHTML=portfolioList();return true}
 if(t.id==='repo-url'){
  const m=t.value.trim().match(/^https:\/\/github\.com\/([a-z\d-]+)\/([a-z\d._-]+?)\/?$/i);
  if(m&&!state.publishAttempt&&!state.bound){setVal('profile.owner',m[1]);setVal('profile.repo',m[2].replace(/\.git$/,''));for(const k of ['repo','owner'])$('[data-bind="profile.'+k+'"]').value=state.profile[k]}
  return true
 }
 return false
}
async function readTheme(file){
 if(!file||file.size>3500000)throw Error('اختر ملف XML من مولّدة القالب.');
 const m=(await file.text()).match(/^\s*window\.PROPERTY_CONFIG\s*=\s*(\{[^\n\r]*\});\s*$/m);
 if(!m)throw Error('تعذّر التعرف على القالب. اختر ملف XML المولّد.');
 const c=JSON.parse(m[1]);if(c.catalogVersion!==2||!c.siteName)throw Error('اختر القالب المتوافق مع الإصدار الثاني.');
 if(screen==='connect'&&!state.bound){
  if(state.publishAttempt||state.restoredBase)throw Error('أكمل التحقق من الوجهة الحالية أولاً');
  const target=safeProfile(c);if(!target.owner||!target.repo)throw Error('حدد مستودع البيانات في مولّدة القالب أولاً.');
  if(!confirm('قراءة بيانات الاتصال والهوية من القالب؟\n'+target.owner+'/'+target.repo+' @ '+target.branch+'\nلن يتم الاتصال قبل إدخال المفتاح والضغط على ربط المستودع.'))return;
  lockSession();state.profile=target;
 }
 const a={};
 for(const k of ['siteName','siteSubtitle','siteIntro','siteHeadline','theme','highlight','useCatalogLogo'])if(['string','boolean'].includes(typeof c[k]))a[k]=c[k];
 if(c.profile?.name){a.profile={};for(const k of ['name','firm','role','bio','photo','cover','languages','areas','businessCard'])if(typeof c.profile[k]==='string')a.profile[k]=c.profile[k]}
 state.theme=a;
 if(!await persist())throw Error('لم تُحفظ الهوية على الهاتف.');
 render(true);toast(linked()&&(c.owner!==state.profile.owner||c.repo!==state.profile.repo||c.branch!==state.profile.branch)?'انتبه، وجهة القالب تختلف عن المستودع المربوط.':screen==='connect'?'تمت قراءة الإعدادات. راجع الوجهة ثم أدخل المفتاح.':'تم تحديث هوية المعاينة')
}






const statusText=s=>({published:'محدد للنشر',draft:'مسودة محلية',archived:'مؤرشف محلياً'})[s]||'مسودة';
function listRow(p,review){if(!review?.reasons)review=projectReview(p);let url=imgURL(p.gallery[0]),prices=p.units.filter(PropertySchema.viableUnit).flatMap(u=>arr(u.plans).filter(PropertySchema.visiblePlan).length?u.plans.filter(PropertySchema.visiblePlan).map(pl=>PropertySchema.priceFor(u,pl)):[PropertySchema.priceFor(u,null)]).filter(x=>x!==null&&x>0);return `<div class="listrow">${url?'<img class="thumb" src="'+e(url)+'" alt="">':'<div class="thumb">▧</div>'}<div><h3>${e(p.name||'مشروع دون اسم')}</h3><div class="meta">${e(p.emirate||'غير محدد')} · ${e(p.developer||'مطور غير محدد')} · ${p.units.length} خيار · ${prices.length?e(money(Math.min(...prices))):'لا سعر'}</div><small class="meta">${e(p.id)}${review.reasons.length?' · '+e(review.reasons.join('، ')):''}</small><br><span class="tag ${p.localStatus==='published'?'good':'warn'}">${statusText(p.localStatus)}</span> ${(state.publishedBase?.head===state.head&&state.publishedBase?.target===state.bound&&arr(state.publishedBase?.catalog?.projects).some(x=>x.id===p.id))?'<span class="tag good">نسخة GitHub مرجعية</span>':''}</div><div class="flex actions"><button class="btn light compact" data-edit="${e(p.id)}">تعديل</button><button class="btn compact" data-duplicate="${e(p.id)}">نسخ</button><button class="btn compact" data-toggle="${e(p.id)}">${p.localStatus==='published'?'إخفاء عند النشر': 'اختيار للنشر'}</button></div></div>`}
const inventorySize=20;
let inventoryPage=0,inventoryEmirate='',inventoryReview='',inventorySort='recent';
let bulkMode='price',bulkPage=0,bulkSearch='',bulkSelection=new Map(),bulkPreview=null,bulkUndo=null,bulkContext='';
const bulkKinds={price:'السعر الأساسي للوحدة',availability:'التوفر',visibility:'ظهور الوحدة',offer:'تعطيل العرض'};
const bulkScope=()=>JSON.stringify([contextScope(),state.bound,state.head]);
function projectReview(p,today=PropertySchema.uaeday()){
 const reasons=new Set(),dates=[];
 if(p.localStatus==='archived')return {reasons:[],oldest:null,expired:0};
 const check=(label,source,date,days)=>{const f=PropertySchema.freshness(source,date,days,today);if(f!=='fresh')reasons.add(label+(f==='stale'?' قديم':' غير موثق'));dates.push(f==='unknown'?null:PropertySchema.day(date));};
 check('التسليم',p.deliverySource,p.deliveryVerifiedAt,90);
 for(const u of arr(p.units).filter(PropertySchema.visibleUnit)){
  check('التوفر',u.availabilitySource,u.availabilityVerifiedAt,30);
  if(u.availability==='sold')continue;
  check('السعر',u.priceSource,u.priceVerifiedAt,30);
  check('الرسوم',u.feesSource,u.feesVerifiedAt,30);
  for(const l of arr(u.plans).filter(PropertySchema.visiblePlan)){
   const q=PropertySchema.quoteReview(p,u,l,today);
   if(q.price!=='fresh')reasons.add('سعر خطة يحتاج مراجعة');
   if(q.fees!=='fresh')reasons.add('رسوم خطة تحتاج مراجعة');
   check('جدول الدفع',l.planSource,l.planVerifiedAt,30);
   if(l.price!==''&&l.price!=null)check('سعر الخطة',l.priceSource,l.priceVerifiedAt,30);
   if(l.purchaseCosts!==''&&l.purchaseCosts!=null)check('رسوم الخطة',l.feesSource,l.feesVerifiedAt,30);
  }
 }
 let expired=0;
 for(const o of arr(p.offers).filter(x=>x.enabled===true)){
  if(PropertySchema.day(o.expires)!==null&&o.expires<today){expired++;reasons.add('عرض منتهٍ');continue}
  if(!PropertySchema.offerComplete(o))reasons.add('عرض ناقص أو غير موثق');
  check('العرض',o.source,o.verifiedAt,30);
 }
 return {reasons:[...reasons],oldest:dates.length&&dates.every(x=>x!==null)?Math.min(...dates):null,expired};
}
function inventoryResult(projects,{query='',status='',emirate='',review='',sort='recent',page=0,today=PropertySchema.uaeday()}={}){
 const q=String(query).trim().toLocaleLowerCase();
 const rows=projects.filter(p=>(!status||p.localStatus===status)&&(!emirate||p.emirate===emirate)&&(!q||[p.id,p.name,p.emirate,p.area,p.developer,...arr(p.units).map(u=>u.id)].join(' ').toLocaleLowerCase().includes(q))).map(p=>({p,...projectReview(p,today)})).filter(x=>!review||review==='expired'&&x.expired>0||review==='needs'&&x.reasons.length>0);
 const modified=p=>Date.parse(p.localEditedAt||p.updatedAt)||0;
 rows.sort((a,b)=>sort==='name'?String(a.p.name).localeCompare(String(b.p.name),'ar'):sort==='verification'?(a.oldest??-Infinity)===(b.oldest??-Infinity)?0:(a.oldest??-Infinity)-(b.oldest??-Infinity):modified(b.p)-modified(a.p));
 const pages=Math.max(1,Math.ceil(rows.length/inventorySize)),index=Math.max(0,Math.min(pages-1,page));
 return {rows:rows.slice(index*inventorySize,(index+1)*inventorySize),total:rows.length,page:index,pages};
}
function inventoryHTML(){
 const r=inventoryResult(state.catalog.projects,{query:search,status:statusFilter,emirate:inventoryEmirate,review:inventoryReview,sort:inventorySort,page:inventoryPage});inventoryPage=r.page;
 return '<p role="status">'+r.total+' مشروع مطابق · '+(r.page+1)+' / '+r.pages+'</p>'+ (r.rows.length?r.rows.map(x=>listRow(x.p,x)).join(''):'<div class="notice">لا مشاريع مطابقة. غيّر البحث أو امسح الفلاتر.</div>')+
 '<div class="flex"><button class="btn light" data-inventory-page="'+(r.page-1)+'" '+(!r.page?'disabled':'')+'>السابق</button><button class="btn light" data-inventory-page="'+(r.page+1)+'" '+(r.page+1>=r.pages?'disabled':'')+'>التالي</button></div>';
}
function refreshInventory(){const el=$('#project-list');if(el){cleanURLs();el.innerHTML=inventoryHTML()}}
function projects(){return `<div class="head"><div><h1>المشاريع</h1><p>البحث والمراجعة والتحديث المحلي</p></div><div class="flex"><button class="btn primary" data-action="new">＋ إضافة مشروع</button><button class="btn light" data-action="open-bulk">تعديل جماعي</button><button class="btn light" data-action="open-media">مكتبة الوسائط</button><button class="btn light" data-action="open-csv">استيراد CSV</button></div></div><div class="card"><div class="grid">
 <div class="field"><label for="project-search">بحث</label><input id="project-search" class="control" value="${e(search)}" placeholder="اسم، معرف، مطور، منطقة"></div>
 <div class="field"><label for="status-filter">حالة العمل</label><select id="status-filter" class="control">${options([['','الكل'],['published','محدد للنشر'],['draft','مسودة'],['archived','مؤرشف']],statusFilter)}</select></div>
 <div class="field"><label for="inventory-emirate">الإمارة</label><select id="inventory-emirate" class="control">${options([['','كل الإمارات'],...ems],inventoryEmirate)}</select></div>
 <div class="field"><label for="inventory-review">قائمة المراجعة</label><select id="inventory-review" class="control">${options([['','كل المشاريع'],['needs','تحتاج مراجعة'],['expired','عروض منتهية']],inventoryReview)}</select></div>
 <div class="field"><label for="inventory-sort">الترتيب</label><select id="inventory-sort" class="control">${options([['recent','أحدث تعديل محلي / تاريخ مسجل'],['verification','الأقدم أو غير الموثق أولاً'],['name','اسم المشروع']],inventorySort)}</select></div></div>
 <div class="flex"><button class="btn light compact" data-action="reset-inventory">مسح الفلاتر</button><button class="btn light compact" data-action="export">تصدير</button><button class="btn light compact" data-action="import">استيراد</button></div><div class="list" id="project-list">${inventoryHTML()}</div></div>
 <div class="card"><h3>إدارة الكتالوج</h3><p class="sub">ابدأ بكتالوج فارغ أو استورد نسخة احتياطية. هذا لا يحذف شيئاً من GitHub حتى تنشر.</p><button class="btn danger" data-action="blank">بدء كتالوج جديد</button> ${state.hasRestorePoint?'<button class="btn light" data-action="restore-previous">العودة لمساحة العمل السابقة</button>':''}</div>`}
function bulkRows(projects,mode,query=''){
 const q=String(query).trim().toLocaleLowerCase(),out=[];
 for(const p of projects){if(p.localStatus==='archived')continue;
  for(const item of arr(mode==='offer'?p.offers:p.units)){
   if(mode==='offer'&&item.enabled!==true||mode!=='offer'&&item.visibility==='archived')continue;
   const label=mode==='offer'?item.title:item.type;
   if(q&&![p.id,p.name,p.emirate,p.area,p.developer,item.id,label].join(' ').toLocaleLowerCase().includes(q))continue;
   out.push({key:JSON.stringify([p.id,item.id,mode]),project:p.id,item:item.id,mode,label:(p.name||p.id)+' · '+(label||item.id),current:mode==='offer'?true:mode==='visibility'?(item.visibility||'visible'):mode==='availability'?(item.availability||'check'):item.price,expires:item.expires||''});
  }
 }
 return out;
}
function bulkValue(mode,value){
 if(mode==='price'){if((typeof value!=='number'&&typeof value!=='string')||!/^\d+(?:\.\d{1,2})?$/.test(String(value).trim()))throw Error('أدخل سعراً موجباً لكل وحدة مختارة');const n=Number(value);if(PropertySchema.toFils(n)===null||n<=0)throw Error('سعر غير صالح؛ أدخل درهماً موجباً حتى منزلتين عشريتين');return n}
 if(mode==='availability'&&['available','check','sold'].includes(value)||mode==='visibility'&&['visible','hidden'].includes(value))return value;
 if(mode==='offer'&&value===false)return false;throw Error('تعديل جماعي غير صالح');
}
function bulkLabel(mode,v){return mode==='price'?money(v):mode==='offer'?(v?'مفعّل':'معطّل'):({available:'متاح حسب التحديث',check:'يحتاج تأكيد',sold:'غير متاح',visible:'ظاهر حسب التوفر',hidden:'مخفي'})[v]||String(v??'')}
function makeBulkPlan(edits){
 if(!Array.isArray(edits)||!edits.length||edits.length>2000)throw Error('اختر بين 1 و2000 تعديل');
 const byId=new Map(),seen=new Set(),diff=[];
 const rows=new Map(Object.keys(bulkKinds).flatMap(mode=>bulkRows(state.catalog.projects,mode)).map(r=>[r.key,r]));
 for(const edit of edits){const r=rows.get(edit.key);if(!r||seen.has(edit.key))throw Error('خيار مفقود أو مكرر؛ أعد المعاينة');seen.add(edit.key);
  const value=bulkValue(r.mode,edit.value);if(value===r.current)continue;
  const original=state.catalog.projects.find(p=>p.id===r.project);
  if(!byId.has(r.project))byId.set(r.project,{id:r.project,before:clone(original),after:clone(original)});
  const p=byId.get(r.project).after;
  if(r.mode==='offer'){p.offers.find(o=>o.id===r.item).enabled=false}
  else{const i=p.units.findIndex(u=>u.id===r.item),u=p.units[i],previous=u[r.mode];u[r.mode]=value;invalidateVerification(p,'p.units.'+i+'.'+r.mode,u,r.mode,previous,value)}
  if(p.localStatus==='published')p.localStatus='draft';
  p.localEditedAt=new Date().toISOString();
  diff.push({...r,value});
 }
 if(!diff.length)throw Error('لا توجد تغييرات فعلية');
 const plan={scope:bulkScope(),projects:[...byId.values()],diff};
 const replacement=new Map(plan.projects.map(x=>[x.id,x.after]));
 if(!catalogShape({...state.catalog,projects:state.catalog.projects.map(p=>replacement.get(p.id)||p)}))throw Error('النتيجة لا تطابق نموذج البيانات المحلي');
 return plan;
}
function bulkCheck(plan,phase){
 if(!plan||plan.scope!==bulkScope()||state.publishAttempt||state.restoredBase?.attempt||pendingMerge||storageConflict||startupBlocked)throw Error('تغيرت مساحة العمل أو هناك نشر معلق؛ أعد المراجعة');
 for(const x of plan.projects){const p=state.catalog.projects.find(v=>v.id===x.id);if(!p||!PropertySync.equal(p,x[phase]))throw Error('تغير مشروع منذ المعاينة أو بعد التعديل؛ لن نستبدل العمل الأحدث.')}
}
async function applyBulkPlan(plan){
 bulkCheck(plan,'before');const replacements=new Map(plan.projects.map(x=>[x.id,x.after]));
 const candidate={...state,catalog:{...state.catalog,projects:state.catalog.projects.map(p=>replacements.has(p.id)?clone(replacements.get(p.id)):p)},dirty:true};
 if(!await persist(candidate))throw Error('لم يعتمد التعديل الجماعي؛ تعذر الحفظ المحلي');
 Object.assign(state,candidate);bulkUndo=plan;bulkPreview=null;bulkSelection.clear();undoEdit=null;return true;
}
async function undoBulk(plan=bulkUndo){
 bulkCheck(plan,'after');const replacements=new Map(plan.projects.map(x=>{const p=clone(x.before);if(p.localStatus==='published')p.localStatus='draft';p.localEditedAt=new Date().toISOString();return [x.id,p]}));
 const candidate={...state,catalog:{...state.catalog,projects:state.catalog.projects.map(p=>replacements.get(p.id)||p)},dirty:true};
 if(!await persist(candidate))throw Error('لم يعتمد التراجع؛ تعذر الحفظ المحلي');
 Object.assign(state,candidate);bulkUndo=null;bulkPreview=null;bulkSelection.clear();return true;
}
function bulkDefault(r){return r.mode==='offer'?false:r.mode==='price'?'':r.mode==='availability'?'check':'hidden'}
function bulkListHTML(){
 const rows=bulkRows(state.catalog.projects,bulkMode,bulkSearch),pages=Math.max(1,Math.ceil(rows.length/inventorySize));bulkPage=Math.max(0,Math.min(pages-1,bulkPage));
 return '<p role="status">'+rows.length+' خيار · '+(bulkPage+1)+' / '+pages+'</p>'+rows.slice(bulkPage*inventorySize,(bulkPage+1)*inventorySize).map(r=>{
 const chosen=bulkSelection.has(r.key),value=chosen?bulkSelection.get(r.key):bulkDefault(r),key=e(r.key);
 return '<div class="bulk-row"><label class="check"><input type="checkbox" data-bulk-select="'+key+'" '+(chosen?'checked':'')+'> <strong>'+e(r.label)+'</strong></label><small>'+e(r.item)+' · الحالي: '+e(bulkLabel(r.mode,r.current))+(r.expires?' · انتهاء '+e(r.expires):'')+'</small>'+
 (r.mode==='price'?'<input type="number" min="0.01" step="0.01" inputmode="decimal" class="control" aria-label="السعر الجديد '+e(r.label)+'" data-bulk-value="'+key+'" value="'+e(value)+'" placeholder="السعر الجديد بالدرهم" '+(!chosen?'disabled':'')+'>':r.mode==='offer'?'<small>سيتم تعطيله في المسودة</small>':'<select class="control" aria-label="القيمة الجديدة '+e(r.label)+'" data-bulk-value="'+key+'" '+(!chosen?'disabled':'')+'>'+options((r.mode==='availability'?['check','available','sold']:['hidden','visible']).map(v=>[v,bulkLabel(r.mode,v)]),value)+'</select>')+'</div>'
 }).join('')+(!rows.length?'<div class="notice">لا خيارات مطابقة.</div>':'')+'<div class="flex"><button class="btn light" data-bulk-page="'+(bulkPage-1)+'" '+(!bulkPage?'disabled':'')+'>السابق</button><button class="btn light" data-bulk-page="'+(bulkPage+1)+'" '+(bulkPage+1>=pages?'disabled':'')+'>التالي</button></div>'
}
function bulkScreen(){
 if(bulkContext!==bulkScope()){bulkContext=bulkScope();bulkSelection.clear();bulkPreview=null;bulkUndo=null}
 return '<div class="head"><div><h1>تعديل جماعي</h1><p>تحديد الخيارات ثم معاينة الفرق، ثم حفظ محلي فقط.</p></div><button class="btn light" data-nav="projects">رجوع</button></div><div class="card"><p class="notice warn">لا يعدّل هذا المسار GitHub أو النسخة المنشورة. المشروع المعدّل يعود مسودة، وتُمسح تواريخ التحقق المتأثرة. الأسعار الخاصة بالخطط لا تتغير تلقائياً.</p>'+
 '<div class="grid"><div class="field"><label for="bulk-mode">نوع التعديل</label><select id="bulk-mode" class="control">'+options(Object.entries(bulkKinds),bulkMode)+'</select></div><div class="field"><label for="bulk-search">بحث بالاسم أو المعرف</label><input id="bulk-search" class="control" value="'+e(bulkSearch)+'"></div></div><p id="bulk-count" role="status">'+bulkSelection.size+' تعديل محدد عبر جميع الصفحات والأنواع</p><div id="bulk-list">'+bulkListHTML()+'</div><div class="flex"><button class="btn light" data-action="bulk-clear">مسح جميع الاختيارات</button><button class="btn primary" data-action="bulk-preview">معاينة التغييرات</button></div></div>'+
 (bulkPreview?'<div class="card" id="bulk-preview-panel"><h2>قبل ← بعد</h2><p>'+bulkPreview.diff.length+' تغيير في '+bulkPreview.projects.length+' مشروع · ليس نشراً</p>'+bulkPreview.diff.map(r=>'<div class="bulk-row"><b>'+e(r.label)+'</b><small>'+e(r.item)+' · '+e(bulkKinds[r.mode])+'</small><span>'+e(bulkLabel(r.mode,r.current))+' ← '+e(bulkLabel(r.mode,r.value))+'</span></div>').join('')+'<button class="btn primary" data-action="bulk-apply">اعتماد وحفظ المسودات محلياً</button></div>':'')+
 (bulkUndo?'<div class="notice"><button class="btn light" data-action="bulk-undo">تراجع عن آخر دفعة محلية</button> · التراجع متاح بهذه الجلسة فقط إن لم تتغير المشاريع المتأثرة؛ تبقى مسودات.</div>':'')
}
function invalidateBulkPreview(){if(bulkPreview){bulkPreview=null;const node=$('#bulk-preview-panel');if(node?.remove)node.remove();else render(true)}const count=$('#bulk-count');if(count)count.textContent=bulkSelection.size+' تعديل محدد عبر جميع الصفحات والأنواع'}
/* CP14: inventory of references, not a second store of file bytes. */
let mediaSearch='',mediaFilter='',mediaPage=0,mediaPicked='',mediaProject='',mediaUse='gallery',mediaUnit='',mediaName='',mediaSource='',mediaAck=false,mediaCover=false,mediaReviewTarget='';
const mediaKey=(value,base=rawBase())=>{if(!PropertySchema.publicDocumentLink(value))return '';const r=mediaRef(value,base);return r.kind==='internal'?'i:'+r.path:r.kind==='external'&&PropertySchema.publicDocumentLink(value)?'e:'+value:''};
const mediaIdentity=(kind,ref)=>JSON.stringify(kind==='gallery'?['gallery',ref]:['asset',ref.id,ref.url,ref.unitId||'',ref.type]);
function projectMediaLinks(p,base=rawBase()){
 return [...arr(p.gallery).map((value,i)=>({key:mediaKey(value,base),identity:mediaIdentity('gallery',value),value,role:'image',label:i===0?'غلاف':'صورة '+(i+1),mime:'',project:p.id,projectName:p.name,status:p.localStatus,unit:'',kind:'gallery'})),
 ...arr(p.assets).filter(a=>a.url).map(a=>({key:mediaKey(a.url,base),identity:mediaIdentity('asset',a),value:a.url,role:a.type,label:a.title||a.id,mime:a.mime||'',sizeBytes:a.sizeBytes,sizeOrigin:a.sizeOrigin,project:p.id,projectName:p.name,status:p.localStatus,unit:a.unitId||'',kind:'asset',documentFormat:a.documentFormat||''}))];
}
function validMediaReviews(p){
 const ids=new Set(projectMediaLinks(p).filter(x=>x.key).map(x=>x.identity));
 return arr(p.localMediaReview).filter(r=>r&&typeof r.identity==='string'&&ids.has(r.identity)&&typeof r.source==='string'&&r.source.length>=3&&r.source.length<=300&&typeof r.confirmedAt==='string'&&Number.isFinite(Date.parse(r.confirmedAt)));
}
function pruneMediaReviews(p){if(p&&Array.isArray(p.localMediaReview))p.localMediaReview=validMediaReviews(p)}
function recordMediaReview(p,identity,source){
 if(!projectMediaLinks(p).some(x=>x.identity===identity&&x.key))throw Error('الارتباط لم يعد موجوداً؛ أعد الاختيار');
 source=String(source||'').trim();if(source.length<3||source.length>300||/[\x00-\x1f\x7f]/.test(source))throw Error('اكتب مرجعاً عاماً مختصراً للإذن (3–300 حرفاً)');
 checkNoSecrets(source);
 p.localMediaReview=validMediaReviews(p).filter(x=>x.identity!==identity);
 p.localMediaReview.push({identity,source,confirmedAt:new Date().toISOString()});
}
function mediaMimeFromPath(path){let suffix=String(path||'').split('.').at(-1).toLowerCase();return Object.entries(PropertyMedia.extensions).find(([,ext])=>ext===suffix)?.[0]||''}
function libraryRows(snapshot=state){
 const base=profileRaw(snapshot.profile||{}),map=new Map(),remote=new Set(arr(snapshot.remotePaths).filter(safePath));
 const add=(key,value)=>{if(!key)return null;if(!map.has(key)){const internal=key.startsWith('i:'),path=internal?key.slice(2):'',local=internal?snapshot.media[path]:null;
   map.set(key,{key,value:internal?path:value,path,external:!internal,local:!!local,remote:internal&&remote.has(path),name:local?.name||'',mime:local?.mime||mediaMimeFromPath(internal?path:new URL(value).pathname),sizes:new Set(),mimes:new Set(),sizeBytes:local?.blob?.size||0,sizeOrigin:local?.blob?.size?'measured':'',uses:[],public:false,protected:false})}return map.get(key)};
 for(const path of Object.keys(snapshot.media||{}).filter(safePath))add('i:'+path,path);
 for(const path of remote)add('i:'+path,path);
 for(const c of [snapshot.catalog,snapshot.publishedBase?.catalog])if(c?.settings&&Array.isArray(c.projects)){
  const published=c!==snapshot.catalog;
  for(const p of c.projects){const reviewed=new Map((published?[]:validMediaReviews(p)).map(r=>[r.identity,r]));for(const use of projectMediaLinks(p,base)){
   const x=add(use.key,use.value);if(!x)continue;
   if(published){x.public=true;continue}
   const r=reviewed.get(use.identity);x.uses.push({...use,review:r||null});
   if(!x.name&&use.label)x.name=use.label;
   const guessed=use.mime||({pdf:'application/pdf'})[use.documentFormat]||'';if(guessed)x.mimes.add(guessed);
   if(Number.isFinite(use.sizeBytes)&&use.sizeBytes>0)x.sizes.add(use.sizeBytes);
  }}
  for(const p of c.projects)for(const v of arr(p.galleryVariants))for(const k of ['small','medium']){const x=add(mediaKey(v[k],base),v[k]);if(!x)continue;x.derivative=true;if(published)x.public=true;else x.uses.push({kind:'variant',role:'image',label:'نسخة خفيفة مرتبطة بالأصل · '+k,status:p.localStatus,project:p.id,projectName:p.name,identity:'',value:v[k]})}
  for(const k of ['logo','hero']){const value=c.settings[k],x=add(mediaKey(value,base),value);if(x){if(published)x.public=true;else x.uses.push({kind:'brand',role:'image',label:k==='logo'?'شعار الموقع':'الصورة الرئيسية',status:'settings',project:'',identity:'',value})}}
 }
 // Stored public history and uncertain publish journal are protection flags only; nothing is deleted.
 for(const path of knownRefs(snapshot)){const x=add('i:'+path,path);if(x)x.protected=true}
 for(const x of map.values()){
  if(!x.name){try{x.name=x.external?new URL(x.value).hostname+(new URL(x.value).pathname.split('/').filter(Boolean).at(-1)?' · '+new URL(x.value).pathname.split('/').filter(Boolean).at(-1):''):x.path.split('/').at(-1)}catch{x.name='ملف'}}
  if(!x.local){if(x.sizes.size===1){x.sizeBytes=[...x.sizes][0];x.sizeOrigin='declared'}else if(x.sizes.size>1){x.sizeConflict=true;x.sizeBytes=0;x.sizeOrigin=''}if(x.mime)x.mimes.add(x.mime);if(x.mimes.size===1)x.mime=[...x.mimes][0];else if(x.mimes.size>1){x.mime='';x.typeConflict=true}}
  x.status=x.external?'external':x.local&&!x.remote?'pending':x.remote?'remote':snapshot.catalog.isDemo&&/^media\/demo\//.test(x.path)?'demo':'missing';
 }
 return [...map.values()].sort((a,b)=>Number(b.local)-Number(a.local)||a.name.localeCompare(b.name,'ar')||a.key.localeCompare(b.key));
}
const mediaStateLabel=x=>({external:'رابط خارجي · لا تنزيل هنا',pending:'ملف محلي · بانتظار نشر عند استخدامه',remote:'مسار في آخر جرد GitHub',demo:'ملف من المثال',missing:'لم يُعثر عليه في الجرد المحلي/البعيد'})[x.status];
function mediaSizeLabel(x){return x.sizeBytes?(x.sizeBytes/1000000).toFixed(x.sizeBytes>=10000000?1:2)+' MB · '+(x.sizeOrigin==='measured'?'مقاس محلياً':'حجم مسجل غير متحقق'):'حجم غير معروف'}
function mediaRowsHTML(){
 const q=mediaSearch.trim().toLocaleLowerCase(),rows=libraryRows().filter(x=>(!mediaFilter||x.status===mediaFilter)&&(!q||[x.name,x.path,x.external?x.value:'',...x.uses.map(u=>[u.project,u.projectName,u.label,u.unit].join(' '))].join(' ').toLocaleLowerCase().includes(q)));
 const pages=Math.max(1,Math.ceil(rows.length/20));mediaPage=Math.min(Math.max(0,mediaPage),pages-1);
 return '<p role="status">'+rows.length+' ملف/رابط · '+(mediaPage+1)+' / '+pages+'</p>'+rows.slice(mediaPage*20,(mediaPage+1)*20).map(x=>'<div class="library-row"><div><b>'+e(x.name)+'</b><p class="mini muted">'+e(mediaSizeLabel(x))+' · '+e(mediaStateLabel(x))+' · '+x.uses.length+' ارتباط محلي'+(x.public?' · في المرجع المنشور':'')+'</p><small>'+e(x.typeConflict?'أنواع مسجلة متعارضة':x.mime?(x.local?x.mime:x.mime+' (مسجل/متوقع)'):'النوع غير مؤكد')+'</small></div><button class="btn light" data-media-pick="'+e(x.key)+'">التفاصيل والربط</button></div>').join('')+(!rows.length?'<div class="notice">لا ملفات مطابقة.</div>':'')+'<div class="flex"><button class="btn light" data-media-page="'+(mediaPage-1)+'" '+(!mediaPage?'disabled':'')+'>السابق</button><button class="btn light" data-media-page="'+(mediaPage+1)+'" '+(mediaPage+1>=pages?'disabled':'')+'>التالي</button></div>';
}
function mediaResetForm(){mediaName='';mediaSource='';mediaAck=false;mediaCover=false;mediaUnit='';mediaReviewTarget=''}
function mediaSelect(key){
 const x=libraryRows().find(r=>r.key===key);if(!x)return;
 mediaPicked=key;mediaResetForm();mediaName=x.name;mediaUse=x.mime==='application/pdf'?'pdf':x.mime.startsWith('video/')?'video':x.mime.startsWith('image/')?'gallery':'pdf';
 render(true);
 $('#media-detail')?.scrollIntoView?.({block:'start'});
}
function mediaDetails(){
 const x=libraryRows().find(r=>r.key===mediaPicked);if(!x)return '';
 const projects=state.catalog.projects.filter(p=>p.localStatus!=='archived'),p=projects.find(p=>p.id===mediaProject);
 const review=x.uses.find(u=>u.project&&JSON.stringify([u.project,u.identity])===mediaReviewTarget);
 let useHTML=x.uses.map(u=>'<div class="library-use"><b>'+e(u.projectName||u.label||u.project)+'</b><small>'+e(u.label)+' · '+e(u.unit?'وحدة '+u.unit:u.kind==='brand'?'إعدادات':'المشروع كله')+' · '+e(u.status==='settings'?'إعدادات':statusText(u.status))+'</small><small>'+ (u.review?'إقرار محلي: '+e(u.review.source)+' · '+e(u.review.confirmedAt.slice(0,10)):'لا يوجد إقرار خاص بهذا الارتباط')+'</small>'+(u.project?'<div class="flex"><button class="btn light compact" data-edit="'+e(u.project)+'" data-media-section="'+(['gallery','variant'].includes(u.kind)?'gallery':'assets')+'">فتح المشروع</button>'+(u.status!=='archived'&&u.kind!=='variant'?'<button class="btn light compact" data-media-review="'+e(JSON.stringify([u.project,u.identity]))+'">مراجعة إذن الاستخدام</button>':'')+'</div>':'')+'</div>').join('');
 return '<div class="card" id="media-detail"><div class="section-title"><h2>'+e(x.name)+'</h2><button class="btn light" data-action="media-close">إغلاق التفاصيل</button></div><p class="mini muted library-path" dir="ltr">'+e(x.value)+'</p><div class="notice">'+e(mediaStateLabel(x))+' · '+e(mediaSizeLabel(x))+(x.protected?' · مرجع محفوظ في مساحة العمل/السجل':'')+'</div><h3>الارتباطات</h3>'+ (useHTML||'<p class="muted">لا ارتباط حالي في مساحة العمل. الملف قد يكون محفوظاً في سجل قديم؛ لا حذف مادي.</p>')+
 (x.derivative&&!review?'<p class="notice">نسخة خفيفة تابعة للأصل؛ إذنها مرتبط باستخدام الصورة الأصلية. لربطها بمشروع آخر اختر الأصل.</p>': '<h3>'+(review?'تسجيل إذن لهذا الارتباط':'إضافة ارتباط إلى مشروع آخر')+'</h3>'+
 (review?'<p>'+e(review.projectName)+' · '+e(review.label)+'</p><button class="btn light compact" data-action="media-new-link">ربط جديد بدلاً من المراجعة</button>':
 '<div class="grid"><div class="field"><label for="media-project">المشروع</label><select class="control" id="media-project">'+options([['','اختر مشروعاً'],...projects.map(p=>[p.id,(p.name||p.id)+' · '+p.id])],mediaProject)+'</select></div><div class="field"><label for="media-use">الغرض</label><select class="control" id="media-use">'+options([['gallery','معرض صور المشروع'],['image','مرفق صورة'],['pdf','بروشور PDF'],['layout','مخطط'],['video','فيديو'],['other','رابط آخر']],mediaUse)+'</select></div>'+
 (mediaUse==='gallery'?'<label class="check"><input id="media-cover" type="checkbox" '+(mediaCover?'checked':'')+'> جعله غلافاً</label>':'<div class="field"><label for="media-unit">النطاق</label><select class="control" id="media-unit">'+options([['','المشروع كله'],...arr(p?.units).filter(u=>u.visibility!=='archived').map(u=>[u.id,u.type+' · '+u.id])],mediaUnit)+'</select></div><div class="field"><label for="media-name">اسم العرض للعميل</label><input id="media-name" class="control" maxlength="250" value="'+e(mediaName)+'"></div>')+'</div>')+
 '<div class="field"><label for="media-source">مرجع إذن الاستخدام (وصف عام لا عقود أو بيانات خاصة)</label><input class="control" id="media-source" maxlength="300" value="'+e(mediaSource)+'" placeholder="مثلاً: مواد المطور المصرح باستخدامها"></div><label class="check"><input id="media-ack" type="checkbox" '+(mediaAck?'checked':'')+'> أؤكد أن استخدام هذا الملف مسموح لهذا المشروع والنطاق، وأن الرابط إن كان خارجياً معتمد وعام.</label><p class="mini muted">إقرار محلي لكل ارتباط؛ لا يُورث من مشروع إلى آخر، ولا يعادل تدقيقاً قانونياً. لا يُنشر المرجع المحلي ضمن الكتالوج.</p><button class="btn primary" data-action="media-link">'+(review?'حفظ إقرار الارتباط محلياً':'ربط وحفظ مسودة محلياً')+'</button>')+'</div>';
}
function mediaLibrary(){
 return '<div class="head"><div><h1>مكتبة الوسائط</h1><p>جرد الملفات وإعادة الاستخدام دون رفع نسخة جديدة.</p></div><button class="btn light" data-nav="projects">المشاريع</button></div><div class="card"><p class="notice">الملفات المحلية الصغيرة حتى 20 MiB؛ البروشور والمخطط الكبير (مثل 150 MB) كرابط HTTPS عام معتمد. للرفع أو إدخال رابط جديد استخدم محرر الصور أو المستندات في المشروع ثم عد إلى المكتبة. لا يجلب الجرد الملفات الخارجية أو البعيدة. حذف ارتباط من المشروع لا يحذف الملف أو تاريخ Git.</p><div class="grid"><div class="field"><label for="media-search">اسم أو مشروع أو مسار</label><input id="media-search" class="control" value="'+e(mediaSearch)+'"></div><div class="field"><label for="media-filter">حالة الملف</label><select id="media-filter" class="control">'+options([['','الكل'],['pending','محلي بانتظار النشر'],['remote','مسار بعيد معروف'],['external','روابط خارجية'],['demo','أمثلة'],['missing','غير موجود في الجرد']],mediaFilter)+'</select></div></div><div id="media-list">'+mediaRowsHTML()+'</div></div>'+mediaDetails();
}
async function linkMedia(request){
 if(state.publishAttempt||state.restoredBase?.attempt||startupBlocked||storageConflict||pendingMerge)throw Error('تحقق من مساحة العمل والنشر المعلق أولاً');
 const row=libraryRows().find(x=>x.key===request.key),p=state.catalog.projects.find(p=>p.id===request.project);
 if(!row||!p||p.localStatus==='archived')throw Error('الملف أو المشروع غير متاح للربط');
 if(row.derivative&&!request.review)throw Error('هذه نسخة خفيفة مرتبطة بأصلها؛ اربط الأصل بدلاً منها.');
 if(request.ack!==true)throw Error('يلزم إقرار إذن الاستخدام لهذا الارتباط');
 const before=clone(p),q=clone(p),scope=bulkScope();let identity;
 if(request.review){
  const link=projectMediaLinks(q).find(u=>u.identity===request.review&&u.key===row.key);if(!link)throw Error('تغير الارتباط؛ أعد اختياره');
  identity=link.identity;
 }else{
  const role=request.use,title=String(request.title||'').trim(),unit=request.unit||'';
  if(!['gallery','image','pdf','layout','video','other'].includes(role))throw Error('الغرض غير صالح');
  if(row.status==='missing'||row.status==='demo'&&!state.catalog.isDemo)throw Error('الملف غير متاح؛ أعد رفعه أو اربط مصدراً معتمداً');
  if(!state.catalog.isDemo&&(PropertySchema.demoFile(row.value)||demoFileHashes.has(PropertyMedia.pathHash(row.path))))throw Error('ملف تجريبي؛ لا تستخدمه في مشروع حقيقي');
  if(row.external&&!PropertySchema.publicDocumentLink(row.value))throw Error('رابط غير آمن');
  let mime=row.mime;
  if(row.local){const local=state.media[row.path],checked=await PropertyMedia.inspect(local.blob,{path:row.path,mime:local.mime,expectedHash:local.sha256||'',role:role==='gallery'?'image':role});mime=checked.mime;if(!state.catalog.isDemo)await rejectDemoBlob(local.blob,checked.sha256)}
  if(scope!==bulkScope()||!PropertySync.equal(before,state.catalog.projects.find(x=>x.id===p.id)))throw Error('تغيرت مساحة العمل؛ أعد اختيار الملف');
  if(!row.external&&(!mime||!PropertyMedia.matchesPurpose(mime,role==='gallery'?'image':role)))throw Error('نوع الملف لا يطابق الغرض المحدد');
  if(row.typeConflict&&role!=='other')throw Error('الأنواع المسجلة متعارضة؛ راجع الملف أولاً');
  if(row.external&&role==='gallery'&&!mime&&!row.uses.some(u=>u.kind==='gallery'||u.documentFormat==='image'))throw Error('لا يمكن التأكد من غرض الصورة؛ اختر رابط صورة واضحاً');
  if(row.external&&mime&&!PropertyMedia.matchesPurpose(mime,role==='gallery'?'image':role))throw Error('نوع الملف المسجل لا يطابق الغرض');
  if(role==='gallery'){
   const old=q.gallery.findIndex(v=>mediaKey(v)===row.key);
   if(old>=0){const ref=q.gallery[old];if(request.cover===true&&old>0){q.gallery.splice(old,1);q.gallery.unshift(ref)}identity=mediaIdentity('gallery',ref)}
   else{if(request.cover===true)q.gallery.unshift(row.value);else q.gallery.push(row.value);identity=mediaIdentity('gallery',row.value)}
  }else{
   if(!title||title.length>250)throw Error('أدخل اسم عرض صالحاً للمرفق');checkNoSecrets(title);
   if(unit&&!q.units.some(u=>u.id===unit&&u.visibility!=='archived'))throw Error('الوحدة غير صالحة للربط');
   if(q.assets.some(a=>mediaKey(a.url)===row.key&&a.type===role&&(a.unitId||'')===unit))throw Error('الملف مرتبط بهذا النطاق والغرض بالفعل؛ افتح الارتباط لتعديل اسمه أو إقراره');
   // Remote/external size can be a reported value, never imply we downloaded or measured it.
   const a={id:id('asset'),title,type:role,url:row.value,unitId:unit,mime:row.local?mime:'',sizeBytes:row.sizeBytes||'',sizeOrigin:row.local?'measured':row.sizeBytes?'declared':'',documentFormat:mime==='application/pdf'||role==='pdf'?'pdf':mime.startsWith('image/')||role==='image'?'image':mime.startsWith('video/')||role==='video'?'video':'',documentDate:'',documentVersion:'',documentSource:''};
   q.assets.push(a);identity=mediaIdentity('asset',a);
  }
 }
 recordMediaReview(q,identity,request.source);
 if(!request.review){if(q.localStatus==='published')q.localStatus='draft';q.localEditedAt=new Date().toISOString()}
 const candidate={...state,catalog:{...state.catalog,projects:state.catalog.projects.map(x=>x.id===q.id?q:x)},dirty:request.review?state.dirty:true};
 if(!catalogShape(candidate.catalog))throw Error('الارتباط الجديد لا يطابق مخطط البيانات');
 if(!await persist(candidate))throw Error('تعذر حفظ الارتباط محلياً؛ لم يعتمد التغيير');
 Object.assign(state,candidate);
 undoEdit=null;return q;
}

/* CSV dry run: fixed identifiers; no external requests; no partial apply. */
const csvHeaders=['projectId','unitId','planId','priceAED','availability','verifiedAt','sourceRef'];
const CSV_LIMIT=1024*1024,CSV_ROWS=2000;
let csvResult=null,csvBackup=null,csvUndo=null,csvFileName='',csvPage=0;
const csvFormula=v=>/^[\s\uFEFF]*[=+\-@]/u.test(String(v));
function parseCsv(text){
 if(typeof text!=='string'||new TextEncoder().encode(text).length>CSV_LIMIT)throw Error('ملف CSV يتجاوز 1 MiB');
 text=text.replace(/^\uFEFF/,'');let rows=[],row=[],field='',quoted=false,closed=false,line=1,start=1;
 const push=()=>{if(row.length>=csvHeaders.length)throw Error('عدد الأعمدة غير صالح عند السطر '+start);row.push(field);field='';closed=false};
 const end=()=>{push();if(row.some(v=>v.trim()!=='')){rows.push({line:start,fields:row});if(rows.length>CSV_ROWS+1)throw Error('حد الاستيراد 2000 سطر بيانات')};row=[];start=line+1};
 for(let i=0;i<text.length;i++){const c=text[i];
  if(quoted){if(c==='"'){if(text[i+1]==='"'){field+='"';i++}else{quoted=false;closed=true}}else{field+=c;if(c==='\n')line++}continue}
  if(c===','){push();continue}
  if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;end();line++;continue}
  if(closed)throw Error('حرف بعد إغلاق الاقتباس عند السطر '+line);
  if(c==='"'){if(field!=='')throw Error('اقتباس غير صالح عند السطر '+line);quoted=true;continue}
  field+=c;
 }
 if(quoted)throw Error('اقتباس غير مغلق عند السطر '+start);
 if(row.length||field||closed)end();
 if(!rows.length||rows[0].fields.length!==csvHeaders.length||rows[0].fields.some((x,i)=>x!==csvHeaders[i]))throw Error('رأس CSV غير مطابق؛ استخدم القالب المحدد بالفواصل الإنجليزية');
 return rows.slice(1);
}
function csvCell(value){const s=String(value??'');if(csvFormula(s)||/^[\t\r\n]/.test(s))throw Error('لا يمكن تصدير معرّف يبدأ بصيغة جدول؛ عدّله يدوياً');return '"'+s.replace(/"/g,'""')+'"'}
function csvTemplate(projects=state.catalog.projects){
 let rows=[csvHeaders],omitted=0;
 for(const p of projects.filter(p=>p.localStatus!=='archived'))for(const u of arr(p.units).filter(u=>u.visibility!=='archived')){
  const add=(l)=>{const a=[p.id,u.id,l?.id||'','','','',''];if(rows.length>CSV_ROWS||a.some(csvFormula)){omitted++;return}rows.push(a)};
  add(null);for(const l of arr(u.plans).filter(l=>l.visibility!=='archived'))add(l);
 }
 return {text:'\uFEFF'+rows.map(row=>row.map(csvCell).join(',')).join('\r\n')+'\r\n',rows:rows.length-1,omitted};
}
function exportCsvTemplate(){const r=csvTemplate();downloadBlob('property-update-template.csv',new Blob([r.text],{type:'text/csv;charset=utf-8'}));toast('قالب '+r.rows+' صف مفاتيح'+(r.omitted?' · لم تُدرج '+r.omitted+' صفوف بسبب الحد/المعرّف؛ استخدم المحرر':'')+'؛ اترك غير المعدّل فارغاً')}
function csvDryRun(text){
 let input;try{input=parseCsv(text)}catch(err){return {errors:[{line:0,message:err.message}],plan:null,ignored:0,rows:0}}
 const errors=[],edits=[],seen=new Set(),today=PropertySchema.uaeday();let ignored=0;
 const projects=new Map(state.catalog.projects.map(p=>[p.id,p]));
 for(const row of input){
  try{
   if(row.fields.length!==csvHeaders.length)throw Error('عدد الأعمدة يجب أن يكون 7');
   const [pid,uid,lid,price,availability,verifiedAt,sourceRef]=row.fields.map(v=>v.trim());
   if(!price&&!availability&&!verifiedAt&&!sourceRef){ignored++;continue}
   if(row.fields.some(csvFormula)||row.fields.some(v=>/[\x00-\x1f\x7f]/.test(v)))throw Error('صيغة جدول أو حرف تحكم غير مسموح');
   if(!/^[a-zA-Z0-9_-]{1,128}$/.test(pid)||! /^[a-zA-Z0-9_-]{1,128}$/.test(uid)||lid&&! /^[a-zA-Z0-9_-]{1,128}$/.test(lid))throw Error('معرف مشروع/وحدة/خطة غير صالح');
   const p=projects.get(pid),u=p?.units.find(x=>x.id===uid),l=lid?u?.plans.find(x=>x.id===lid):null;
   if(!p||p.localStatus==='archived'||!u||u.visibility==='archived'||lid&&(!l||l.visibility==='archived'))throw Error('المشروع أو الوحدة أو الخطة غير موجودة/مؤرشفة');
   const key=JSON.stringify([pid,uid,lid]);if(seen.has(key))throw Error('صف مكرر لنفس المشروع والوحدة والخطة');seen.add(key);
   if(!price&&!availability)throw Error('أدخل السعر أو التوفر المراد تحديثه');
   if(lid&&availability)throw Error('التوفر خاص بالوحدة؛ اترك planId فارغاً');
   let amount=null;if(price){if(!/^\d+(?:\.\d{1,2})?$/.test(price))throw Error('السعر رقم موجب بالدرهم بلا فواصل آلاف أو صيغ');amount=Number(price);if(amount<=0||PropertySchema.toFils(amount)===null)throw Error('السعر خارج النطاق أو غير صالح')}
   if(availability&&!['available','check','sold'].includes(availability))throw Error('التوفر: available أو check أو sold');
   if(!!verifiedAt!==!!sourceRef)throw Error('أدخل تاريخ التحقق والمصدر معاً أو اتركهما فارغين');
   if(verifiedAt&&(PropertySchema.day(verifiedAt)===null||verifiedAt>today||!PropertySchema.sourceOK(sourceRef)||sourceRef.length>300))throw Error('راجعت معلومات غير صالح/مستقبلي أو مصدر غير موثق');
   if(sourceRef)checkNoSecrets(sourceRef);
   edits.push({line:row.line,pid,uid,lid,amount,availability,verifiedAt,sourceRef});
  }catch(err){errors.push({line:row.line,message:err.message})}
 }
 if(errors.length||!edits.length)return {errors:errors.length?errors:[{line:0,message:'لا توجد صفوف تحديث'}],plan:null,ignored,rows:input.length};
 // Unit pricing invalidates inherited plan verification, so unit rows are applied before plan-specific rows.
 edits.sort((a,b)=>Number(!!a.lid)-Number(!!b.lid)||a.line-b.line);
 const map=new Map(),diff=[];
 for(const row of edits){
  const orig=projects.get(row.pid);if(!map.has(row.pid))map.set(row.pid,{id:row.pid,before:clone(orig),after:clone(orig)});
  const p=map.get(row.pid).after,i=p.units.findIndex(u=>u.id===row.uid),u=p.units[i],j=row.lid?u.plans.findIndex(l=>l.id===row.lid):-1,o=j>=0?u.plans[j]:u,path='p.units.'+i+(j>=0?'.plans.'+j:'');
  const originalUnit=orig.units.find(v=>v.id===row.uid),originalObject=row.lid?originalUnit.plans.find(v=>v.id===row.lid):originalUnit;const before={};const after={};
  const change=(field,value,verify)=>{
   before[field]=originalObject[field]??'';before[verify+'Source']=originalObject[verify+'Source']||'';before[verify+'VerifiedAt']=originalObject[verify+'VerifiedAt']||'';
   const old=o[field];o[field]=value;invalidateVerification(p,path+'.'+field,o,field,old,value);
   if(row.verifiedAt){if(o[verify+'Source']!==row.sourceRef){const prior=o[verify+'Source'];o[verify+'Source']=row.sourceRef;invalidateVerification(p,path+'.'+verify+'Source',o,verify+'Source',prior,row.sourceRef)}o[verify+'VerifiedAt']=row.verifiedAt}
   after[field]=o[field];after[verify+'Source']=o[verify+'Source']||'';after[verify+'VerifiedAt']=o[verify+'VerifiedAt']||'';
  };
  if(row.amount!==null)change('price',row.amount,'price');
  if(row.availability)change('availability',row.availability,'availability');
  if(!PropertySync.equal(before,after))diff.push({...row,label:(p.name||p.id)+' · '+u.type+(j>=0?' · '+o.name:''),before,after});
 }
 const changed=[];
 for(const x of map.values())if(!PropertySync.equal(x.before,x.after)){if(x.after.localStatus==='published')x.after.localStatus='draft';x.after.localEditedAt=new Date().toISOString();changed.push(x)}
 if(!changed.length)return {errors:[{line:0,message:'لا تغييرات فعلية'}],plan:null,ignored,rows:input.length};
 const by=new Map(changed.map(x=>[x.id,x.after]));const candidate={...state.catalog,projects:state.catalog.projects.map(p=>by.get(p.id)||p)};
 if(!catalogShape(candidate))return {errors:[{line:0,message:'النتيجة لا تطابق نموذج العمل؛ لم يعتمد أي صف'}],plan:null,ignored,rows:input.length};
 return {errors:[],plan:{scope:bulkScope(),projects:changed,diff},ignored,rows:input.length};
}
function csvSnapshot(){return {scope:bulkScope(),catalog:clone(state.catalog),unpublish:clone(state.unpublish),remotePaths:clone(state.remotePaths),media:Object.entries(state.media).map(([key,x])=>({key,size:x.blob?.size||0,sha:x.sha256||'',name:x.name||''})).sort((a,b)=>a.key.localeCompare(b.key)),dirty:state.dirty}}
async function readCsv(file){
 csvResult=null;csvBackup=null;csvUndo=null;csvFileName='';csvPage=0;render(true);
 if(!file||!Number.isSafeInteger(file.size)||file.size<1||file.size>CSV_LIMIT)throw Error('اختر ملف CSV حتى 1 MiB');
 let text;try{text=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer())}catch{throw Error('احفظ الملف بترميز UTF-8 CSV')}
 csvResult=csvDryRun(text);csvFileName=String(file.name||'CSV').slice(0,180);render(true);return csvResult;
}
async function prepareCsvBackup(plan){
 bulkCheck(plan,'before');const signature=csvSnapshot();const file=await createFullBackup();if(!PropertySync.equal(signature,csvSnapshot()))throw Error('تغيرت مساحة العمل أثناء النسخ؛ أعد المعاينة');
 csvBackup={plan,signature};downloadBlob('property-before-csv-'+new Date().toISOString().slice(0,10)+'.uaeproperty',file);return file;
}
async function applyCsv(plan,approved=false){
 if(approved!==true||!csvBackup||csvBackup.plan!==plan||!PropertySync.equal(csvBackup.signature,csvSnapshot()))throw Error('احفظ نسخة احتياطية حديثة لهذا الاستيراد وأكد حفظها أولاً');
 await applyBulkPlan(plan);csvUndo=plan;csvBackup=null;csvResult=null;return true;
}
function csvBeforeAfter(r){return Object.keys(r.after).map(k=>{const title={price:'السعر الأساسي/الخاص',availability:'التوفر',priceSource:'مصدر السعر',priceVerifiedAt:'تحقق السعر',availabilitySource:'مصدر التوفر',availabilityVerifiedAt:'تحقق التوفر'}[k]||k;const show=v=>k==='price'?money(v):k==='availability'?bulkLabel('availability',v):String(v||'غير موثق');return '<div>'+e(title)+': '+e(show(r.before[k]))+' ← '+e(show(r.after[k]))+'</div>'}).join('')}
function csvScreen(){
 const r=csvResult,items=r?(r.errors.length?r.errors:r.plan.diff):[],pages=Math.max(1,Math.ceil(items.length/25));csvPage=Math.max(0,Math.min(csvPage,pages-1));const pageRows=items.slice(csvPage*25,(csvPage+1)*25);
 const pagesHTML='<div class="flex"><small>'+ (csvPage+1)+' / '+pages+'</small><button class="btn light" data-csv-page="'+(csvPage-1)+'" '+(!csvPage?'disabled':'')+'>السابق</button><button class="btn light" data-csv-page="'+(csvPage+1)+'" '+(csvPage+1>=pages?'disabled':'')+'>التالي</button><button class="btn light" data-action="csv-report">تنزيل تقرير المعاينة الكامل (JSON)</button></div>';
 return '<div class="head"><div><h1>استيراد تحديثات CSV</h1><p>تحديث خيارات موجودة بالمعرفات؛ لا إنشاء أو حذف، ولا نشر إلى GitHub.</p></div><button class="btn light" data-nav="projects">رجوع</button></div><div class="card"><h2>ملف التحديث</h2><p>القالب يحتوي معرفات المشاريع والوحدات والخطط الحالية. املأ فقط الصفوف المراد تعديلها. السعر بالدرهم دون فواصل، التوفر بالرموز <code>available / check / sold</code> على صف الوحدة فقط. صف خطة لتغيير سعرها الخاص. تاريخ التحقق بصيغة YYYY-MM-DD مع مصدر عام موثق، أو اتركهما فارغين. الخانات الفارغة لا تمحو البيانات.</p><p class="mini muted">CSV UTF-8، فاصلة إنجليزية، حد 1 MiB و2000 صف؛ لا صيغ Excel ولا بيانات شخصية. لا تعدّل أعمدة ID.</p><div class="flex"><button class="btn light" data-action="csv-template">تنزيل قالب بالمعرفات</button><label class="btn primary">اختيار CSV<input type="file" id="csv-file" hidden accept=".csv,text/csv"></label></div>'+ (csvFileName?'<p>'+e(csvFileName)+'</p>':'')+'</div>'+
 (r?'<div class="card"><h2>نتيجة المعاينة</h2><p>'+r.rows+' صف · '+r.ignored+' دون تحديث · '+r.errors.length+' خطأ</p>'+
 (r.errors.length?'<div class="notice warn">لم يعتمد أي صف. أصلح الأخطاء ثم أعد اختيار الملف.</div>'+pageRows.map(x=>'<div class="library-use"><b>'+e(x.line?'السطر '+x.line:'الملف')+'</b>'+e(x.message)+'</div>').join('')+pagesHTML:'<p>'+r.plan.diff.length+' صف مختلف · '+r.plan.projects.length+' مشروع. مع تغيير السعر/التوفر تُمسح تواريخ التحقق المتأثرة والرسوم أو العروض وفق قواعد المحرر؛ لا ضمان لتوفر حقيقي.</p>'+pageRows.map(x=>'<div class="library-use"><b>'+e(x.label)+' · السطر '+x.line+'</b><small>'+e(x.pid+' / '+x.uid+(x.lid?' / '+x.lid:''))+'</small>'+csvBeforeAfter(x)+'</div>').join('')+pagesHTML+'<div class="notice">احفظ نسخة عمل كاملة على جهازك قبل التطبيق. التنزيل لا يثبت أنك احتفظت بها؛ تأكد من وجودها خارج المتصفح.</div><div class="flex"><button class="btn light" data-action="csv-backup">إنشاء وتنزيل نسخة قبل الاستيراد</button><button class="btn primary" data-action="csv-apply" '+(!csvBackup||csvBackup.plan!==r.plan?'disabled':'')+'>تأكيد النسخة واعتماد المسودات</button></div>')+'</div>':'')+
 (csvUndo?'<div class="notice"><button class="btn light" data-action="csv-undo">تراجع عن استيراد الجلسة</button> · إن لم تتغير المشاريع المعنية.</div>':'');
}

function options(vals,v){return vals.map(x=>{let [k,l]=Array.isArray(x)?x:[x,x];return '<option value="'+e(k)+'" '+(String(k)===String(v??'')?'selected':'')+'>'+e(l)+'</option>'}).join('')}
function fieldMsg(path){return '<small class="field-error" id="err-'+e(path)+'" data-field-msg="'+e(path)+'" hidden></small>'}
function fld(label,path,value,type='text',extra=''){return '<div class="field"><label for="f-'+e(path)+'">'+e(label)+'</label><input id="f-'+e(path)+'" aria-describedby="err-'+e(path)+'" aria-label="'+e(label)+'" class="control" data-bind="'+e(path)+'" type="'+type+'" '+(type==='number'?'min="0" step="any" inputmode="decimal"':'')+' value="'+e(value)+'" '+extra+'>'+fieldMsg(path)+'</div>'}
function sel(label,path,value,vals){return '<div class="field"><label for="f-'+e(path)+'">'+e(label)+'</label><select id="f-'+e(path)+'" aria-describedby="err-'+e(path)+'" aria-label="'+e(label)+'" class="control" data-bind="'+e(path)+'">'+options(vals,value)+'</select>'+fieldMsg(path)+'</div>'}
function txt(label,path,value,rows=3){return '<div class="field"><label for="f-'+e(path)+'">'+e(label)+'</label><textarea id="f-'+e(path)+'" aria-describedby="err-'+e(path)+'" aria-label="'+e(label)+'" class="control" data-bind="'+e(path)+'" rows="'+rows+'">'+e(value)+'</textarea>'+fieldMsg(path)+'</div>'}
function chk(label,path,value){return '<label class="check"><input type="checkbox" data-bind="'+e(path)+'" '+(value?'checked':'')+'> '+e(label)+'</label>'}
function newUnit(){return {id:id('u'),type:'استوديو',area:'',price:'',availability:'check',visibility:'visible',rent:'',expenses:'',vacancyLoss:'',purchaseCosts:'',yieldSource:'',yieldMethod:'',yieldVerifiedAt:'',plans:[]}}
function newPlan(){return {id:id('p'),name:'',visibility:'visible',price:'',purchaseCosts:'',planVerifiedAt:'',stages:[]}}
const verificationText=v=>({fresh:'مسجل بتاريخ حديث (حسب إدخالك)',stale:'يمكنك تحديثه عند توفر معلومات أحدث',unknown:'اختياري، يمكنك تركه فارغاً'})[v];
function verifyFields(o,path,key,label){return '<div class="verify-block"><div class="grid">'+fld('مصدر '+label+' (وصف عام)',path+'.'+key+'Source',o[key+'Source'])+fld('يوم مراجعة '+label+' · اختياري',path+'.'+key+'VerifiedAt',o[key+'VerifiedAt'],'date')+'</div><small class="muted" data-verification="'+e(path+'.'+key)+'">'+e(verificationText(PropertySchema.freshness(o[key+'Source'],o[key+'VerifiedAt'],key==='delivery'||key==='yield'?90:30)))+'</small></div>'}
function readProjectPath(path){let seg=String(path).split('.');if(seg.shift()!=='p')return undefined;let o=activeProject();for(const k of seg)o=o?.[k];return o}
function syncVerification(){for(const el of $$('[data-bind$="VerifiedAt"]')){const val=readProjectPath(el.dataset.bind);if(el.dataset.bind.startsWith('p.')&&el.value!==String(val??''))el.value=val??''}for(const el of $$('[data-verification]')){const path=el.dataset.verification,key=path.split('.').at(-1);el.textContent=verificationText(PropertySchema.freshness(readProjectPath(path+'Source'),readProjectPath(path+'VerifiedAt'),key==='delivery'||key==='yield'?90:30))}}

function newOffer(){return {id:id('offer'),title:'',details:'',scope:'project',unitId:'',planId:'',kind:'benefit',amount:'',basis:'other',source:'',verifiedAt:'',starts:'',expires:'',timezone:'Asia/Dubai',enabled:false}}
function offerEditor(o,i,p){let path='p.offers.'+i,u=p.units.find(x=>x.id===o.unitId);return '<div class="plan"><div class="section-title"><b>عرض '+(i+1)+'</b><button class="btn danger compact" data-remove-offer="'+i+'">حذف</button></div>'+chk('تفعيل العرض للنشر (بعد التحقق)',path+'.enabled',o.enabled)+'<div class="grid">'+fld('عنوان العرض',path+'.title',o.title)+sel('نطاق العرض',path+'.scope',o.scope,[['project','المشروع كله'],['unit','وحدة'],['plan','خطة محددة']])+(o.scope!=='project'?sel('الوحدة',path+'.unitId',o.unitId,[['','اختر وحدة'],...p.units.map(u=>[u.id,u.type])]):'')+(o.scope==='plan'?sel('الخطة',path+'.planId',o.planId,[['','اختر خطة'],...arr(u?.plans).map(l=>[l.id,l.name])]):'')+sel('نوع الحافز',path+'.kind',o.kind,[['percent','نسبة خصم'],['fixed','مبلغ بالدرهم'],['benefit','ميزة غير مالية']])+(o.kind!=='benefit'?fld('القيمة (بحسب النوع)',path+'.amount',o.amount,'number'):'')+sel('أساس الحافز',path+'.basis',o.basis,[['price','سعر العقار'],['fees','الرسوم'],['other','غير ذلك / وفق الشروط']])+fld('بداية العرض',path+'.starts',o.starts,'date')+fld('نهاية العرض',path+'.expires',o.expires,'date')+fld('مصدر العرض',path+'.source',o.source)+fld('يوم مراجعة شروط العرض',path+'.verifiedAt',o.verifiedAt,'date')+'</div>'+txt('الشروط والأهلية',path+'.details',o.details)+'<p class="mini muted">لا يُخصم المبلغ من سعر الخطة تلقائياً؛ أدخل السعر الرسمي المعتمد إذا تغير.</p></div>'}
function newProject(){return {id:id('prj'),demoOrigin:state.catalog.isDemo===true,name:'',developer:'',emirate:'دبي',area:'',status:'offplan',delivery:'',description:'',featured:false,tags:[],gallery:[],assets:[],permit:'',permitUrl:'',map:'',offer:{title:'',details:'',expires:''},offers:[],updatedAt:'',deliveryVerifiedAt:'',localStatus:'draft',localEditedAt:new Date().toISOString(),units:[newUnit()]}}
































function planSummary(l,u){const total=PropertySchema.planTotal(l.stages),c=PropertySchema.planCost(u,l);return 'النسب '+(total===null?'غير مكتملة':(total/100).toFixed(2)+'% من 100%')+(c.down!=null?' · الحجز '+money(c.down):'')+(c.monthly!=null?' · أعلى مجموع أقساط شهري '+money(c.monthly):'')+(c.post>0?' · بعد التسليم '+money(c.post):'')}


let photoPlan=null;
function variantRow(p,path){return arr(p?.galleryVariants).find(v=>v.source===path)}
function photoVariantPreview(p,path){const q=photoPlan;if(!q||q.id!==p?.id||q.source!==path||q.scope!==contextScope())return '';const kb=x=>(x/1024).toFixed(1)+' KiB';return '<div class="photo-compare"><h3>معاينة جودة النسخ الخفيفة</h3><p class="mini">الأصل محفوظ دون تغيير. اختر التطبيق فقط إن كانت الصورة التسويقية واضحة وكان إذن نشر المشتقات متاحاً. لا تستخدم هذه الميزة للمخططات أو المستندات النصية.</p><div class="photo-compare-grid">'+[{blob:q.original,label:'الأصل',size:q.original.size},...q.assets.map((a,i)=>({blob:a.blob,label:i?'نسخة التفاصيل':'نسخة القائمة',size:a.size,width:a.width,height:a.height}))].map(a=>{const url=URL.createObjectURL(a.blob);objectURLs.add(url);return '<figure><img src="'+e(url)+'" alt="'+e(a.label)+'"><figcaption>'+e(a.label)+' · '+kb(a.size)+(a.width?' · '+a.width+' × '+a.height:'')+'</figcaption></figure>'}).join('')+'</div><div class="flex"><button class="btn primary" data-action="photo-apply">اعتماد النسختين محلياً</button><button class="btn light" data-action="photo-cancel">إلغاء المعاينة</button></div></div>'}


/* CP17: review one manually transferred ephemeral summary. Not part of
   workspace, GitHub, IndexedDB backup, or any analytics transport. */
let metricReport=null,manualOutcomes={actualMessages:null,qualifiedInquiries:null,actualDeals:null};
const manualLabels={actualMessages:'رسائل استلمتها وتحققت منها',qualifiedInquiries:'استفسارات مؤهلة تحققت منها',actualDeals:'صفقات مؤكدة تحققت منها'};
function resetMetricReview(){metricReport=null;manualOutcomes={actualMessages:null,qualifiedInquiries:null,actualDeals:null}}
async function readMetricReport(file){
 if(!file||!Number.isSafeInteger(file.size)||file.size<1||file.size>8192)throw Error('اختر تقرير عدادات JSON محلياً لا يتجاوز 8 KiB');
 let parsed;try{const bytes=await file.arrayBuffer();if(bytes.byteLength!==file.size)throw Error('size');parsed=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));parsed=PropertyMetrics.parseReport(parsed)}catch{throw Error('لم يُقبل التقرير: تنسيق غير صالح أو حقول غير مسموحة. التقرير السابق إن وجد باقٍ.')}
 metricReport=parsed;manualOutcomes={actualMessages:null,qualifiedInquiries:null,actualDeals:null};return parsed;
}
function setManualMetric(k,value){if(!PropertyMetrics.manualKeys.includes(k))return false;const v=String(value??'').trim();if(v!==''&&(!/^\d{1,7}$/.test(v)||!Number.isSafeInteger(Number(v))||Number(v)>PropertyMetrics.CAP))throw Error('أدخل عدداً صحيحاً من صفر إلى مليون أو اتركه فارغاً');manualOutcomes=PropertyMetrics.manualReview({...manualOutcomes,[k]:v===''?null:Number(v)});return true}
function metricReviewOutput(){return {format:'uae-property-owner-measurement-review-v1',localSummary:metricReport?PropertyMetrics.parseReport(metricReport):null,independentManualOutcomes:PropertyMetrics.manualReview(manualOutcomes),relationship:'not_attributed_not_conversion_rate'}}
function measurementScreen(){
 const report=metricReport,rows=report?PropertyMetrics.EVENTS.map(k=>'<div class="measure-row"><span>'+e(PropertyMetrics.LABELS[k])+'</span><strong dir="ltr">'+report.counts[k]+'</strong></div>').join(''):'<p class="muted">لم تستورد ملخصاً. لا توجد لوحة رصد تلقائية للزوار.</p>';
 return '<div class="head"><div><h1>مراجعة التفاعل والخصوصية</h1><p>أرقام محلية اختيارية، لا مراقبة للزوار أو محادثاتهم.</p></div><button class="btn light" data-nav="home">رجوع</button></div><section class="card"><h2>ملخص من جهاز اختبار</h2><p class="notice">يحفظ موقع العميل العدادات في ذاكرة صفحته فقط بعد الموافقة. يُنقل الملف يدوياً من جهاز الاختبار؛ هذه اللوحة لا تتلقى نشاط العملاء عن بعد. استيراد ملف جديد يستبدل الملخص الحالي دون جمع الملفات، منعاً للتكرار.</p><label class="btn light">استيراد ملخص JSON<input type="file" id="metric-review-file" accept=".json,application/json" hidden></label>'+(report?'<p class="mini muted">البيئة: '+(report.environment==='demo'?'ديمو اصطناعي':'اختبار محلي')+' · '+e(PropertyMetrics.SOURCE_LABELS[report.source])+' (وسم غير متحقق)</p>':'')+rows+'</section><section class="card"><h2>نتائج مبيعات مؤكدة — إدخال مستقل</h2><p>إذا كانت لديك أعداد مجمعة مؤكدة بنفسك أدخلها دون أسماء أو أرقام هاتف. ليست مرتبطة بالملخص المستورد ولا ينتج عنها معدل تحويل. اترك المجهول فارغاً، والصفر يعني عدداً مؤكداً يساوي صفر.</p><div class="grid">'+PropertyMetrics.manualKeys.map(k=>'<div class="field"><label for="manual-'+k+'">'+e(manualLabels[k])+'</label><input class="control" id="manual-'+k+'" data-manual-metric="'+k+'" type="text" inputmode="numeric" maxlength="7" value="'+(manualOutcomes[k]??'')+'" placeholder="غير مقيّم"></div>').join('')+'</div><div class="flex"><button class="btn light" data-action="metric-review-export">تنزيل مراجعة الأعداد</button><button class="btn light" data-action="metric-review-clear">مسح الأعداد المستوردة والمدخلة</button></div><p class="mini muted">هذه مساحة مؤقتة في ذاكرة اللوحة؛ لا تُحفظ في الكتالوج أو النسخة الاحتياطية أو GitHub.</p></section><section class="card"><h2>قبل السماح بالقياس أو النشر التجاري</h2><ul><li>اعتماد مسؤول الشركة للنص الواقعي للخصوصية ووسيلة طلب التصحيح أو الحذف.</li><li>المراجعة المستقلة للهوية، مصادر العروض وحقوق نشر الصور والملفات وتفويض كل قناة.</li><li>التحقق من سياسات الاستضافة والروابط الخارجية وأي آلية عد مستقبلية قبل تفعيلها.</li><li>الإبقاء على القياس مغلقاً افتراضياً؛ لا تضمين معرّفات زوار أو مسودات رسائل أو نصوص بحث أو ميزانيات في التقرير.</li></ul><p class="notice warn">مسودة إجراءات، لا تعني الحصول على موافقة أو ترخيص. لا نشر حقيقي قبل استكمال بوابات الإطلاق.</p></section>';
}

let shellDiagnostic=null,installOutcome='',publicProbe=null;
function pwaEnvironment(){let standalone=false;try{standalone=window.matchMedia?.('(display-mode: standalone)').matches===true||navigator.standalone===true}catch{}return {secure:globalThis.isSecureContext===true,standalone,online:navigator.onLine!==false,hasSW:!!navigator.serviceWorker,controlled:!!navigator.serviceWorker?.controller}}
function pwaStatusHTML(){const d=pwaEnvironment(),r=shellDiagnostic;return '<div class="card"><h2>تثبيت التطبيق والعمل دون اتصال</h2><div class="notice" id="pwa-live-status" role="status">'+e(pwaEnvironmentText(d))+'</div><p class="mini">افتح رابط HTTPS الخاص باللوحة. إذا أتاح المتصفح التثبيت، استخدم الزر أو قائمة المتصفح لإضافة التطبيق للشاشة الرئيسية. غياب الزر لا يثبت أن التطبيق غير قابل للتثبيت. في iOS جرّب قائمة المشاركة في Safari. لا تمسح بيانات الموقع أثناء وجود مسودات.</p>'+ (installOutcome?'<p>'+e(installOutcome)+'</p>':'')+(r?'<div class="notice"><b>نتيجة الفحص الأخير</b><br>'+e(r.text)+'</div>':'')+'<div class="flex"><button class="btn light" data-action="pwa-diagnostics">تحقق من نسخة التطبيق المحلية</button>'+(installEvent?'<button class="btn primary" data-action="install">تثبيت التطبيق</button>':'')+'</div><p>ملفات الصور المحلية المضافة بإذن داخل مساحة العمل وعددها '+Object.values(state.media).filter(x=>x.blob&&/^image\//.test(x.blob.type)).length+' يمكن معاينتها دون اتصال إذا بقي التخزين متاحاً. ملفات GitHub والصور الخارجية ليست محفوظة تلقائياً؛ قد تظهر كصورة غير متاحة. لا تخزين مسبق للبروشورات أو الفيديو. احفظ نسخة العمل خارج المتصفح.</p></div>'}
function pwaEnvironmentText(d=pwaEnvironment()){return (d.online?'الشبكة: المتصفح يشير إلى اتصال، لم يُتحقق من GitHub':'الشبكة: غير متصلة بحسب المتصفح')+' · '+(d.secure?'سياق آمن':'السياق الآمن غير مؤكد')+' · '+(d.standalone?'عرض مستقل':'عرض المتصفح')+' · '+(d.controlled?'عامل خدمة يتحكم بالصفحة':d.hasSW?'عامل الخدمة لم يتحكم بالصفحة بعد':'عامل الخدمة غير متاح')}
function syncConnectivity(){const el=$('#pwa-live-status');if(el)el.textContent=pwaEnvironmentText()}
async function diagnosePWA(){const d=pwaEnvironment(),service=navigator.serviceWorker;let status=null,expected='';try{expected=new URL('./',location.href).href;if(d.controlled&&swRegistration?.scope===expected&&service.controller?.scriptURL===new URL('sw.js',expected).href)status=await PropertySetup.workerStatus(service.controller,expected)}catch{}shellDiagnostic={text:status?'الإصدار المتحكم: '+status.build+' · '+(status.cached===null?'تعذر جرد ملفات التشغيل':status.cached+' من '+status.total+' ملفات تشغيل موجودة في cache')+' · لا يثبت الجرد أن المتصفح لن يمحوها.':'لم يتأكد الإصدار المتحكم أو نطاقه؛ أعد الفتح بعد اكتمال التثبيت واتصل بالإنترنت. لا تُعتبر نتيجة التثبيت ناجحة.'};render(true)}
async function promptInstall(){const ev=installEvent;if(!ev)return;installEvent=null;try{await ev.prompt();const choice=await ev.userChoice;installOutcome=choice?.outcome==='accepted'?'وافق المستخدم على طلب التثبيت؛ تحقق من فتح التطبيق عبر أيقونته.':'لم يتأكد قبول طلب التثبيت.'}catch{installOutcome='تعذر عرض طلب التثبيت؛ استخدم قائمة المتصفح إن كانت متاحة.'}render(true)}
function publicProbeHTML(){let t;try{t=PropertySetup.target(state.profile,state.catalog.schemaVersion)}catch{return '<p class="mini">أدخل وجهة صحيحة لفحص القراءة العامة.</p>'}return '<div class="notice"><b>فحص قراءة Blogger (دون مفتاح)</b><br><span class="kbd">'+e(t.url)+'</span><p><a class="kbd" href="'+e(t.url)+'" target="_blank" rel="noopener noreferrer">فتح Raw يدوياً</a></p><p>'+e(publicProbe?.url===t.url?publicProbe.text:'لم تتحقق القراءة العامة لهذه الوجهة.')+'</p><button class="btn light" data-action="probe-public">فحص ملف JSON العام</button></div>'}
async function probePublic(){const t=PropertySetup.target(state.profile,state.catalog.schemaVersion),r=await PropertySetup.probe(t);publicProbe={url:t.url,text:PropertySetup.describe(r)};const panel=$('#public-probe-panel');if(panel)panel.innerHTML=publicProbeHTML();setProgress(publicProbe.text)}
function adminImageError(ev){const img=ev.target;if(img?.tagName!=='IMG'||!img.closest?.('#main'))return;const el=document.createElement('div');el.className='thumb offline-thumb';el.setAttribute('role','img');el.setAttribute('aria-label','صورة غير متاحة');el.textContent='صورة غير متاحة';img.replaceWith(el)}


function makePublishedBase(c,head,target){
 if(!SHA1.test(head||'')||!target||!PropertySchema.checkCatalog(c).ok)throw Error('مرجع النسخة المنشورة غير صالح');
 return {head,target,catalog:PropertySchema.projectPublic(c)};
}
function baseOf(snapshot=state){
 const b=snapshot.publishedBase;
 if(!b||b.head!==snapshot.head||b.target!==snapshot.bound||b.catalog?.schemaVersion!==snapshot.catalog.schemaVersion||!PropertySchema.checkCatalog(b.catalog).ok)return null;
 return b.catalog;
}
function emptyPublished(c){const out={...PropertySchema.projectPublic(c),revision:'',publishedAt:'',projects:[]};delete out.publicationSequence;return out}
function mark(p,status,moving=false){
 delete p.removeAfterPublish;p.localStatus=status;p.localEditedAt=new Date().toISOString();const ids=new Set(arr(state.unpublish));
 if(status==='archived')ids.add(p.id);else ids.delete(p.id);
 state.unpublish=[...ids];dirty();if(moving)return;render(true);
 toast(status==='published'?'تم اختيار تحديث المشروع للنشر':status==='archived'?'تم طلب إخفاء المشروع عند النشر':'مسودة محلية؛ النسخة المنشورة تبقى كما هي');
}
function draftEdit(p){if(p?.galleryVariants){p.galleryVariants=arr(p.galleryVariants).filter(v=>arr(p.gallery).includes(v.source));if(!p.galleryVariants.length)delete p.galleryVariants}pruneMediaReviews(p);if(p)p.localEditedAt=new Date().toISOString();if(p?.localStatus==='published'){p.localStatus='draft';const el=$('#editor-status');if(el)el.textContent=statusText('draft')}}
function easyNames(l,index){
 if(!l)return l;
 return {...l,name:l.name?.trim()?l.name:'خطة السداد '+(index+1),stages:arr(l.stages).map((st,i)=>st&&({...st,name:st.name?.trim()?st.name:({booking:'الحجز',monthly:'أقساط شهرية',handover:'عند التسليم',post:'بعد التسليم',phase:'الدفعة '+(i+1)})[st.kind]||''}))};
}
function selectedPublic(snapshot=state){let c=snapshot.catalog;return {...c,projects:arr(c.projects).filter(p=>p?.localStatus==='published').map(p=>{
 const localUnits=arr(p.units),units=Array.isArray(p.units)?localUnits.filter(u=>!u||PropertySchema.visibleUnit(u)).map(u=>u&&typeof u==='object'?({...u,plans:Array.isArray(u.plans)?u.plans.filter(l=>!l||PropertySchema.visiblePlan(l)&&!blankPlan(l)).map(easyNames):u.plans}):u):p.units;
 const hiddenUnit=uid=>uid&&localUnits.some(u=>u?.id===uid&&!PropertySchema.visibleUnit(u));
 const hiddenPlan=(uid,lid)=>lid&&arr(localUnits.find(u=>u?.id===uid)?.plans).some(l=>l?.id===lid&&(!PropertySchema.visiblePlan(l)||blankPlan(l)));
 return {...p,units,assets:Array.isArray(p.assets)?p.assets.filter(a=>!hiddenUnit(a?.unitId)&&!blankDoc(a)):p.assets,offer:{},offers:p.offers===undefined?[]:Array.isArray(p.offers)?p.offers.filter(o=>!o||o.enabled!==false&&!omittedOffer(o)&&(!o.unitId||!hiddenUnit(o.unitId))&&!hiddenPlan(o.unitId,o.planId)):p.offers};
})}}
function rawPublic(snapshot=state){
 const selected=selectedPublic(snapshot),base=baseOf(snapshot),hidden=new Set(arr(snapshot.unpublish));
 const chosen=new Map(selected.projects.filter(p=>!hidden.has(p.id)).map(p=>[p.id,p]));
 const normalizedBase=base?selectedPublic({catalog:normalize(clone(base),true)}):null;
 const normalizedById=new Map(arr(normalizedBase?.projects).map(p=>[p.id,PropertySchema.projectPublic({projects:[p]}).projects[0]]));
 const projects=[];
 for(const p of arr(base?.projects)){
  if(hidden.has(p.id))continue;
  const q=chosen.get(p.id),normalized=normalizedById.get(p.id);
  // A read/normalization alone must not rewrite optional fields in the public snapshot.
  projects.push(q&&!PropertySync.equal(PropertySchema.projectPublic({projects:[q]}).projects[0],normalized)?q:p);
  chosen.delete(p.id)
 }
 for(const p of chosen.values())projects.push(p);
 const settings=base&&PropertySync.equal(PropertySchema.projectPublic({settings:selected.settings}).settings,PropertySchema.projectPublic({settings:normalizedBase.settings}).settings)?base.settings:selected.settings;
 return {...selected,settings,projects};
}
function publicCatalog(snapshot=state){return PropertySchema.projectPublic(rawPublic(snapshot))}
function pendingWork(snapshot,base=baseOf(snapshot)){
 if(!base)return true;
 const out=publicCatalog(snapshot),local=PropertySchema.projectPublic(snapshot.catalog);
 if(!PropertySync.equal(out.projects,base.projects)||!PropertySync.equal(out.settings,base.settings)||out.isDemo!==base.isDemo)return true;
 const byId=new Map(base.projects.map(p=>[p.id,p])),projected=new Map(local.projects.map(p=>[p.id,p]));
 return snapshot.catalog.projects.some(p=>p.localStatus==='draft'&&!PropertySync.equal(projected.get(p.id),byId.get(p.id)));
}
function diffValue(v){if(v===undefined)return 'غير موجود';const t=typeof v==='string'?v:JSON.stringify(v);return t.length>240?t.slice(0,240)+'…':t}
function diffRows(fields){return fields.slice(0,80).map(f=>'<div class="notice"><b>'+e(f.path)+'</b><br>قبل: '+e(diffValue(f.before))+'<br>بعد: '+e(diffValue(f.after))+'</div>').join('')+(fields.length>80?'<p class="muted">بقية الحقول في التقرير الكامل.</p>':'')}
function externalHostReview(c){const hosts=new Map();const add=(url,role)=>{if(PropertySchema.safeHttps(url)&&mediaRef(url).kind==='external'){const h=new URL(url).hostname;if(!hosts.has(h))hosts.set(h,new Set());hosts.get(h).add(role)}};
 for(const x of mediaUsages(c))add(x.value,x.role);for(const p of c.projects){add(p.map,'خريطة');add(p.permitUrl,'تصريح')}
 return hosts.size?'<div class="notice warn"><b>مراجعة المصادر الخارجية</b><ul>'+[...hosts].sort(([a],[b])=>a.localeCompare(b)).map(([h,roles])=>'<li>'+e(h)+' · '+e([...roles].join('، '))+'</li>').join('')+'</ul><p>تحقق من ملكية المصدر وسلامة الملف ووجهة التحويل قبل اعتماد النشر؛ لا يثبت HTTPS اعتماد الجهة.</p></div>':''
}
function publicationReview(){
 const base=baseOf(),d=PropertySync.publicationDiff(base,publicCatalog()),drafts=state.catalog.projects.filter(p=>p.localStatus==='draft').length;
 if(!base)return '<div class="notice warn">لا توجد نسخة أساس موثقة لهذه الوجهة. اسحب الكتالوج أولاً؛ لن يُسمح بالنشر.</div>';
 const r=d.rows.filter(x=>x.type!=='same'),names={add:'إضافة',update:'تحديث',hide:'إخفاء صريح'};
 return '<div class="card"><h2>فرق الدفعة عن آخر نسخة GitHub</h2><p>إضافة '+d.counts.add+' · تحديث '+d.counts.update+' · إخفاء '+d.counts.hide+' · دون تغيير '+d.counts.same+' · مسودات محلية '+drafts+'</p>'+r.slice(0,100).map(x=>'<details class="notice"><summary>'+e(names[x.type]+' · '+x.name+' ('+x.id+')')+'</summary>'+diffRows(x.fields)+'</details>').join('')+(r.length>100?'<p>بقية المشاريع في التقرير الكامل.</p>':'')+((d.settings.length||d.metadata.length)?'<details class="notice"><summary>تغيير إعدادات الموقع / وضع التجربة</summary>'+diffRows([...d.settings,...d.metadata])+'</details>':'')+'<button class="btn light" data-action="export-diff">تصدير فرق الدفعة</button></div>';
}
function rawStateText(){
 const b=baseOf(),r=state.rawStatus;if(!b)return 'النسخة العامة غير معروفة';
 return 'GitHub: '+(b.revision||'لا توجد نسخة منشورة')+' · '+(r?.head===state.head&&r.status==='verified'?'Raw: مطابق عند آخر فحص ('+(r.checkedAt||'وقت غير معروف')+')': 'Raw: لم يتم تأكيد المطابقة')+' · '+(state.dirty?'تعديلات/مسودات محلية باقية':'لا تغييرات نشر مسجلة');
}
function mediaUsages(c,base=rawBase()){let out=[];const add=(value,role,mime,label,sizeBytes,sizeOrigin)=>{if(!value)return;const ref=mediaRef(value,base);out.push({...ref,value,role,mime:mime||'',label,sizeBytes,sizeOrigin})};add(c.settings.logo,'image','','الشعار');add(c.settings.hero,'image','','الصورة الرئيسية');c.projects.forEach(p=>{arr(p.gallery).forEach(v=>add(v,'image','',p.id+' · معرض'));arr(p.galleryVariants).forEach(v=>{for(const k of ['small','medium']){add(v[k],'image','image/webp',p.id+' · نسخة خفيفة');const x=out.at(-1);if(v[k]&&x){x.width=v[k+'Width'];x.height=v[k+'Height'];x.variantSource=v.source}}});arr(p.assets).forEach(a=>add(a.url,a.type,a.mime,p.id+' · '+a.id,a.sizeBytes,a.sizeOrigin))});return out}
function collectRefs(c,base=rawBase()){return new Set(mediaUsages(c,base).filter(x=>x.kind==='internal').map(x=>x.path))}
function privateRefs(c){const result=new Set();for(const p of c.projects){let privateAssets=p.localStatus!=='published'?p.assets:arr(p.assets).filter(a=>a.unitId&&arr(p.units).some(u=>u.id===a.unitId&&!PropertySchema.visibleUnit(u)));let subset={settings:{},projects:[{...p,gallery:p.localStatus!=='published'?p.gallery:[],galleryVariants:p.localStatus!=='published'?p.galleryVariants:[],assets:privateAssets}]};for(const path of collectRefs(subset))result.add(path)}return result}
function knownRefs(snapshot){let set=new Set();if(!snapshot?.catalog)return set;let base='';try{base=profileRaw(safeProfile(snapshot.profile||{}))}catch{}for(const c of [snapshot.catalog,snapshot.publishedBase?.catalog])if(c?.settings&&Array.isArray(c.projects))for(const path of collectRefs(c,base))set.add(path);
 for(const path of [...arr(snapshot.oldRefs),...arr(snapshot.publishAttempt?.refs),...arr(snapshot.restoredBase?.oldRefs),...arr(snapshot.restoredBase?.attempt?.refs)])if(safePath(path))set.add(path);return set}
function mediaInventory(previous=null){const all=knownRefs(state),pub=collectRefs(publicCatalog()),old=new Set(state.oldRefs),local=Object.keys(state.media),remote=arr(state.remotePaths).filter(safePath);for(const path of knownRefs(previous))all.add(path);const unreferenced=local.filter(x=>!all.has(x));return {totalLocal:local.length,bytes:local.reduce((n,k)=>n+(state.media[k]?.blob?.size||0),0),public:pub.size,private:privateRefs(state.catalog).size,localUnreferenced:unreferenced.length,unreferencedPaths:unreferenced,remoteRetained:remote.filter(x=>!pub.has(x)).length,protectedPrevious:old.size,rollbackChecked:!!previous,protectedPaths:[...all].sort()}}
function inventoryText(){let i=mediaInventory();return '<div class="notice"><b>جرد الوسائط</b><br>محلية: '+i.totalLocal+' · '+(i.bytes/PropertyMedia.MiB).toFixed(2)+' MiB · مرتبطة بالنشر: '+i.public+' · مرتبطة بمسودات/أرشيف: '+i.private+'<br>محلية دون مرجع حالي/سابق: '+i.localUnreferenced+' · مسارات بعيدة غير مستخدمة في العرض الحالي ومحفوظة: '+i.remoteRetained+'. لا يعني هذا أنها آمنة للحذف.</div>'}

function validate(c){const editsCheck=PropertySchema.checkCatalog(selectedPublic());if(!editsCheck.ok)return editsCheck.issues.map(x=>plainIssue(x).message);const rawCheck=PropertySchema.checkCatalog(rawPublic());if(!rawCheck.ok)return rawCheck.issues.map(x=>plainIssue(x).message);const checked=PropertySchema.checkCatalog(c);if(!checked.ok)return checked.issues.map(x=>plainIssue(x).message);let errs=[],seen=new Set(),s=c.settings;let er=(p,msg)=>errs.push((p?.name||p?.id||'الموقع')+': '+msg);if(!s.name?.trim())er(null,'أدخل الاسم');if(s.phone&& !/^\d{8,15}$/.test(s.phone))er(null,'رقم واتساب يجب أن يكون أرقاماً فقط');for(let x of [s.logo,s.hero])if(x&&!validAsset(x))er(null,'رابط الشعار/الصورة غير صحيح');
for(let p of c.projects){if(!/^[a-zA-Z0-9_-]+$/.test(p.id)||seen.has(p.id))er(p,'المعرف مكرر أو غير صالح');seen.add(p.id);if(!p.name?.trim()||!ems.includes(p.emirate))er(p,'أدخل الاسم واختر الإمارة');if(!c.isDemo&&(p.id.startsWith('demo-')||arr(p.gallery).some(x=>String(x).startsWith('media/demo/'))))er(p,'لا تنشر مشروعاً أو صورة تجريبية بوضع حقيقي');if(!arr(p.units).length)er(p,'أضف وحدة');if(!arr(p.gallery).length)er(p,'أضف صورة غلاف');for(let x of arr(p.gallery))if(!validAsset(x))er(p,'مسار صورة غير صالح');for(let x of [p.map,p.permitUrl])if(x&&!https(x))er(p,'روابط الخريطة والتحقق يجب أن تبدأ بـ HTTPS');let uids=new Set();for(let u of arr(p.units)){if(uids.has(u.id)||!u.id||! /^[a-zA-Z0-9_-]+$/.test(u.id))er(p,'معرف وحدة مكرر أو غير صالح');uids.add(u.id);if(!u.type||n(u.price)===null||+u.price<=0)er(p,'أدخل نوع الوحدة وسعراً موجباً');if(n(u.area)!==null&&+u.area<=0)er(p,'المساحة يجب أن تكون موجبة');let lids=new Set();for(let l of arr(u.plans)){if(!l.id||! /^[a-zA-Z0-9_-]+$/.test(l.id)||lids.has(l.id)||!l.name?.trim())er(p,'معرف أو اسم خطة غير صالح');lids.add(l.id);let total=0;for(let st of arr(l.stages)){let val=n(st.percent);if(!st.name?.trim()||val===null||val<=0||val>100||!stageTypes.some(x=>x[0]===st.kind))er(p,'مرحلة دفع غير صحيحة: '+l.name);if(st.kind==='monthly'&&(!Number.isInteger(+st.count)||+st.count<1))er(p,'عدد الأقساط الشهرية يجب أن يكون عدداً صحيحاً موجباً');total+=val||0}if(PropertySchema.planTotal(l.stages)!==10000)er(p,'مجموع نسب خطة '+l.name+' ليس 100%')}}
for(let a of arr(p.assets)){if(!a.title?.trim()||!validAsset(a.url))er(p,'اسم أو رابط المرفق غير صالح');if(!PropertySchema.publicDocumentLink(a.url))er(p,'استخدم رابط مرفق عاماً دون بيانات اعتماد أو توقيع مؤقت');if(mediaRef(a.url).kind==='internal'&&a.sizeBytes>100*1024*1024)er(p,'الملف يتجاوز 100 MiB؛ استخدم رابط مصدر عام خارج مسار Git العادي');if(a.unitId&&!uids.has(a.unitId))er(p,'مرفق مرتبط بوحدة محذوفة')}
if(p.offer?.title&&(!p.offer.details?.trim()||!p.offer.expires))er(p,'أضف شروط العرض وتاريخ انتهائه')}
if(!c.isDemo&&(String(s.hero).startsWith('media/demo/')||String(s.logo).startsWith('media/demo/')))er(null,'استبدل الصور التجريبية');
errs.push(...PropertySchema.publicLinkIssues(c).map(x=>plainIssue(x).message));


if(new TextEncoder().encode(JSON.stringify(c)).length>750000)er(null,'حجم catalog-v2.json تجاوز 750KB؛ قلص البيانات أو استخدم روابط وسائط');
for(const a of mediaUsages(c))if(a.kind==='invalid')er(null,'مسار وسائط غير صالح: '+a.label);
if(state.bound===here()&&state.head)for(let ref of collectRefs(c))if(!state.media[ref]&&!state.remotePaths.includes(ref))er(null,'الملف غير موجود: '+ref);
return errs}
function reviewIssues(c){
 const issues=[...PropertySchema.checkCatalog(c).issues,...PropertySchema.publicLinkIssues(c)],add=(path,code,message)=>issues.push({path,code,message});
 const settings=c.settings||{};if(!settings.name?.trim())add('$.settings.name','REQUIRED','أدخل اسم الموقع');

 for(const [i,p] of arr(c.projects).entries()){
  const pp='$.projects['+i+']';
  for(const [k,label] of [['name','اسم المشروع']])if(!p[k]?.trim())add(pp+'.'+k,'REQUIRED','أدخل '+label);
  if(!ems.includes(p.emirate))add(pp+'.emirate','REQUIRED','اختر الإمارة');
  if(!arr(p.units).length)add(pp+'.units','REQUIRED','أضف وحدة ظاهرة واحدة على الأقل');
  if(!arr(p.gallery).length)add(pp+'.gallery','REQUIRED','أضف صورة غلاف');
  for(const [j,a] of arr(p.assets).entries()){const ap=pp+'.assets['+j+']';if(!a.title?.trim())add(ap+'.title','REQUIRED','أدخل اسم المرفق');if(!PropertySchema.publicDocumentLink(a.url))add(ap+'.url','PUBLIC_LINK','رابط عام دون مفتاح أو توقيع مؤقت مطلوب');if(mediaRef(a.url).kind==='internal'&&a.sizeBytes>100*1024*1024)add(ap+'.sizeBytes','LARGE_LINK','استخدم رابط HTTPS عاماً لمرفق كبير خارج Git العادي')}
 }

 const seen=new Set();return issues.map(plainIssue).filter(x=>{const k=x.path;if(seen.has(k))return false;seen.add(k);return true});
}
function fieldTarget(c,path,code=''){if(code==='VERIFY'){if(/\.offers\[\d+\]$/.test(path))path+='.verifiedAt';else path=path.replace(/\.(price|purchaseCosts|availability|delivery)$/,(m,k)=>'.'+({price:'priceVerifiedAt',purchaseCosts:'feesVerifiedAt',availability:'availabilityVerifiedAt',delivery:'deliveryVerifiedAt'})[k])}
 const bits=String(path).replace(/^\$\.?/,'').replace(/\[(\d+)\]/g,'.$1').split('.');
 if(bits[0]==='settings')return {project:'',bind:'s.'+bits.slice(1).join('.'),section:'settings'};
 if(bits[0]!=='projects'||!/^\d+$/.test(bits[1]||''))return null;
 let src=c.projects?.[+bits[1]],local=state.catalog.projects.find(p=>p.id===src?.id);if(!src||!local)return null;
 const project=local.id;let bind='p',unit='',plan='',stage=0,rest=bits.slice(2),section='basic';
 for(let i=0;i<rest.length;i++){const k=rest[i];if(['units','plans','assets','offers'].includes(k)&&/^\d+$/.test(rest[i+1]||'')){const item=src?.[k]?.[+rest[++i]],idx=arr(local?.[k]).findIndex(x=>x.id===item?.id);if(!item||idx<0)return {project,bind:'p',section:k==='units'||k==='plans'?'units':k==='assets'?'assets':'details',unit};if(k==='units')unit=item.id;if(k==='plans')plan=item.id;src=item;local=local[k][idx];bind+='.'+k+'.'+idx;continue}bind+='.'+k;src=src?.[k];local=local?.[k]}
 if(rest[0]==='units')section='units';else if(['gallery','galleryVariants'].includes(rest[0]))section='gallery';else if(rest[0]==='assets')section='assets';else if(['offers','offer','tags'].includes(rest[0]))section='details';else if(['permit','permitUrl'].includes(rest[0]))section='permit';
 if(bind.endsWith('.sizeBytes'))bind=bind.replace(/sizeBytes$/,'sizeMB');
 const stageMatch=bind.match(/\.stages\.(\d+)/);if(stageMatch)stage=+stageMatch[1];return {project,bind,section,unit,plan,stage};
}
function issueRows(c,list=reviewIssues(c)){
 if(!list.length)return '<div class="notice">لا أخطاء حقول معروفة من الفحص المحلي. التحقق النهائي من الملفات والحقوق والوجهة ما زال مطلوباً.</div>';
 return '<ul class="review-issues">'+list.map(x=>{const dest=fieldTarget(c,x.path,x.code),p=dest?.project&&state.catalog.projects.find(v=>v.id===dest.project);return '<li><div><b>'+e(x.message)+'</b><small>'+e(p?.name||'')+'</small></div>'+(dest?'<button class="btn light" data-fix-project="'+e(dest.project)+'" data-fix-bind="'+e(dest.bind)+'" data-fix-section="'+e(dest.section)+'" data-fix-unit="'+e(dest.unit||'')+'" data-fix-plan="'+e(dest.plan||'')+'" data-fix-stage="'+e(dest.stage??0)+'">تعديل</button>':'')+'</li>'}).join('')+'</ul>'
}
function editorReview(p){const raw=previewCandidate(p),issues=reviewIssues(raw);return '<section class="card" id="review"><h2>مراجعة المسودة قبل اختيارها للنشر</h2><p class="sub">المسودة لا تغير النسخة المنشورة. هذه نتائج فحص الحقول المرشحة للعرض بعد استبعاد الخيارات المخفية.</p>'+issueRows(raw,issues)+'<div class="flex"><button class="btn light" data-action="preview">معاينة العميل</button><button class="btn light" data-action="draft">حفظ كمسودة</button><button class="btn light" data-action="archive">أرشفة وإخفاء عند النشر</button></div><p class="mini muted">الأرشفة تحتفظ بالملفات والمعرفات؛ لا حذف مادي.</p></section>'}
function syncEditorIssues(){
 const p=activeProject();if(screen!=='settings'&&(!p||!showEditorIssues))return;
 const c=screen==='settings'?{...state.catalog,projects:[]}:previewCandidate(p),map=new Map();for(const i of reviewIssues(c)){const d=fieldTarget(c,i.path,i.code);if(d&&(screen==='settings'?d.section==='settings':d.project===p.id)){if(!map.has(d.bind))map.set(d.bind,[]);map.get(d.bind).push(i.message)}}
 for(const f of $$('[data-field-msg]')){const m=map.get(f.dataset.fieldMsg);f.hidden=!m;f.textContent=m?m.join(' · '):''}
 for(const f of $$('[data-bind]')){if(map.has(f.dataset.bind))f.setAttribute('aria-invalid','true');else f.removeAttribute?.('aria-invalid')}
 for(const f of $$('[data-review-anchor]')){const m=map.get(f.dataset.reviewAnchor);f.classList?.toggle('invalid-total',!!m)}
}
function focusIssue(d){
 if(d.fixSection==='settings'){nav('settings')}else {const m=String(d.fixBind||'').match(/^p\.units\.(\d+)\.plans\.(\d+)(?:\.stages\.(\d+))?/),p=state.catalog.projects.find(x=>x.id===d.fixProject);if(m&&p){d={...d,fixPlan:d.fixPlan||p.units[+m[1]]?.plans[+m[2]]?.id,fixStage:d.fixStage??(m[3]||0)}}if(!openEditor(d.fixProject,d.fixSection,d.fixUnit,d.fixPlan,d.fixStage))return;}
 showEditorIssues=true;syncEditorIssues();
 let target=$$('[data-bind],[data-review-anchor]').find(x=>(x.dataset.bind||x.dataset.reviewAnchor)===d.fixBind);
 if(!target)target=$$('[data-bind],[data-review-anchor]').find(x=>(x.dataset.bind||x.dataset.reviewAnchor||'').startsWith(d.fixBind+'.'));
 if(target){let parent=target.parentElement;while(parent){if(parent.tagName==='DETAILS')parent.open=true;parent=parent.parentElement}target.scrollIntoView?.({block:'center'});target.focus?.({preventScroll:true})}else $('#'+d.fixSection)?.scrollIntoView?.({block:'start'})
}
function batchBudget(c){
 let bytes=0,files=0,external=0,unknown=0;const refs=collectRefs(c);
 for(const path of refs){const b=state.media[path]?.blob;if(b&&!state.remotePaths.includes(path)){files++;bytes+=b.size}else if(!b&&!state.remotePaths.includes(path))unknown++}
 for(const p of arr(c.projects))for(const a of arr(p.assets))if(mediaRef(a.url).kind==='external')external++;
 let wire=null;try{const candidate={...PropertySchema.projectPublic(c),...PropertySchema.nextPublication(baseOf()||c,'rev-'+'0'.repeat(14))};wire=new TextEncoder().encode(JSON.stringify(candidate)+'\n').length}catch{}
 return {bytes,files,external,unknown,wire,exceeds:bytes>PropertyMedia.MAX_BATCH||wire!==null&&wire>750000}
}
function batchBudgetHTML(c){const b=batchBudget(c),refs=[...collectRefs(c)],large=arr(c.projects).flatMap(p=>arr(p.assets).filter(a=>mediaRef(a.url).kind==='external'&&a.sizeBytes>PropertyMedia.MAX_FILE).map(a=>({p,a})));
 const rows=refs.slice(0,150).map(path=>{const staged=state.media[path]?.blob,known=state.remotePaths.includes(path);return '<li><code>'+e(path)+'</code><span>'+e(staged?(staged.size/PropertyMedia.MiB).toFixed(2)+' MiB · '+(known?'مسار معروف؛ فحص البصمة مطلوب':'ملف جديد'):known?'موجود بحسب آخر جرد':'غير مؤكد')+'</span></li>'}).join('');
 const largeRows=large.slice(0,100).map(({p,a})=>'<li><b>'+e(p.name+' · '+a.title)+'</b><span>'+e((a.sizeBytes/1000000).toLocaleString('en')+' MB · '+(PropertySchema.publicDocumentLink(a.url)?new URL(a.url).hostname:'رابط يحتاج تصحيحاً')+' · لا يدخل حجم الرفع')+'</span></li>').join('');
 return '<div class="card"><h2>فحص حجم دفعة النشر</h2><p>الملفات الجديدة حسب آخر جرد: '+b.files+' · '+(b.bytes/PropertyMedia.MiB).toFixed(2)+' / 90 MiB</p><p>كتالوج تقديري: '+(b.wire===null?'غير محسوب':b.wire.toLocaleString('en'))+' / 750,000 بايت</p><p>روابط مرفقات خارجية: '+b.external+' (لا تدخل حجم الرفع) · مراجع محلية/بعيدة غير مؤكدة: '+b.unknown+'</p>'+(b.exceeds?'<div class="notice bad">تجاوز تقدير الدفعة الحد؛ قلص الملفات أو انشر دفعات. سيتم فحص HEAD والملفات قبل الكتابة.</div>':'<p class="mini muted">التقدير من آخر جرد محلي فقط؛ الفحص النهائي للحجم والبصمات وHEAD عند تنفيذ النشر.</p>')+'<details><summary>جرد مراجع الملفات ('+refs.length+')</summary><ul class="manifest-list">'+rows+'</ul>'+(refs.length>150?'<p class="mini">عرض أول 150 مرجعاً؛ الجرد الكامل محسوب أعلاه.</p>':'')+'</details>'+(large.length?'<details><summary>المرفقات الكبيرة المرتبطة بروابط ('+large.length+')</summary><p class="sub">تحقق من المصدر العام والصلاحية وحقوق النشر من متصفح غير مسجل الدخول. لم يُحمّل التطبيق الملفات.</p><ul class="manifest-list">'+largeRows+'</ul>'+(large.length>100?'<p class="mini">عرض أول 100 مرفق.</p>':'')+'</details>':'')+'</div>'
}
function setProgress(s){progress=s;let p=$('#progress');if(p){p.classList.remove('accessError');p.hidden=!s;p.textContent=s}let t=$('#task-progress');if(t){t.classList.remove('accessError');t.hidden=!s||!busy||['connect','publish'].includes(screen);t.textContent=t.hidden?'':s}}
function disable(b){busy=b;$$('button:not(.cross),input,select,textarea').forEach(x=>{if(b){if(x.dataset.wasDisabled===undefined)x.dataset.wasDisabled=x.disabled?'1':'0';x.disabled=true}else if(x.dataset.wasDisabled!==undefined){x.disabled=x.dataset.wasDisabled==='1';delete x.dataset.wasDisabled}})}
function githubStep(path,method){
 if(path.endsWith('/git/blobs'))return 'رفع صورة أو ملف';
 if(path.endsWith('/git/trees'))return 'تجهيز ملف العقارات والمرفقات';
 if(path.endsWith('/git/commits'))return 'تسجيل نسخة التحديث';
 if(method==='PATCH')return 'اعتماد التحديث على الفرع';
 if(path.includes('/git/ref/'))return 'قراءة الفرع';
 if(path.includes('/contents/'))return 'قراءة بيانات العقارات';
 if(path.includes('/git/'))return 'قراءة ملفات المستودع';
 return 'فحص المستودع';
}
function fixAccess(){
 const p=state.profile;
 return '<div class="keyHelp"><strong>إعدادات المفتاح في GitHub</strong><ol><li>افتح مفتاحك ثم اختر <bdi>Only select repositories</bdi>.</li><li>حدّد مستودع البيانات '+(p.owner&&p.repo?'<bdi dir="ltr">'+e(p.owner+'/'+p.repo)+'</bdi>':'الذي يقرأ منه Blogger')+'.</li><li>في <bdi>Repository permissions</bdi> اضبط <bdi>Contents</bdi> على <bdi>Read and write</bdi> ثم احفظ.</li></ol><a class="out" target="_blank" rel="noopener noreferrer" href="https://github.com/settings/personal-access-tokens">'+ic('external-link')+' فتح مفاتيح GitHub</a></div>';
}
function keySlot(){
 return (token?'<div class="goodLine">'+ic('key-round')+' المفتاح في الجلسة '+X('rekey','تغيير المفتاح','','light compact')+'</div>':tokenInput())+
 '<div class="keyrow">'+X('probe','فحص الاتصال','link-2','light compact')+'<details><summary>إعداد المفتاح</summary>'+fixAccess()+'</details></div>';
}
function showSession(){
 const host=$('#credential-slot');
 if(host&&(!$('#token')!==!!token))host.innerHTML=keySlot();
 const label=$('#credential-status');if(label){label.textContent=token?'جلسة مفتوحة':'المفتاح مقفل';const svg=label.parentElement.querySelector('svg');if(svg)svg.outerHTML=ic(token?'key-round':'lock')}
}
function feedback(err){
 const box=$('#progress')||$('#task-progress');
 if(!box||!err)return;
 const keyIssue=['FORBIDDEN','PERMISSION','UNAUTHORIZED','NO_KEY'].includes(err.code);
 if(keyIssue&&token)lockSession();
 const info=err.step?'أثناء '+err.step:'';
 const extra=err.code==='RATE_LIMIT'?'لا تغيّر المفتاح بسبب هذا التنبيه.':state.publishAttempt||state.restoredBase?.attempt?'افحص نتيجة النشر السابق قبل إرسال التغيير مرة أخرى.':storageOK?'البيانات باقية على جهازك.':'نزّل نسخة احتياطية قبل إغلاق التطبيق.';
 const msg=String(err.message||'تعذر تنفيذ الطلب');
 lastError=token&&msg.includes(token)?'تعذر تنفيذ الطلب':msg;
 const help=keyIssue&&err.code!=='NO_KEY'?fixAccess():'';
 progress=(info?info+' · ':'')+lastError+' '+extra;
 box.hidden=false;box.classList.add('accessError');
 box.innerHTML=(info?'<small>'+e(info)+'</small>':'')+'<strong>'+e(lastError)+'</strong><p>'+e(extra)+'</p>'+help+
 (keyIssue&&$('#token')?X('focus-key','إدخال المفتاح','key-round','primary compact'):'')+
 (screen==='publish'&&['FORBIDDEN','PERMISSION','UNAUTHORIZED','RATE_LIMIT','NO_KEY'].includes(err.code)&&$('#manual-download')?X('to-export','تنزيل ملفات النشر','download','light compact'):'');
 box.scrollIntoView({block:'center'});
 if(!['publish','connect'].includes(screen))toast(lastError.slice(0,140));
}
async function repoAccess(){
 const repo=await api(apiRoot());
 if(repo.private!==false)throw Error('مستودع البيانات يجب أن يكون عاماً حتى يقرأه Blogger.');
 if(repo.archived||repo.disabled)throw Error('المستودع مؤرشف أو معطّل. راجع حالته على GitHub.');
 if(repo.permissions?.push===false)throw new PropertyNet.NetError('PERMISSION','لا يظهر إذن كتابة لحسابك على مستودع البيانات. راجع صلاحيات الحساب والمفتاح.');
 return repo
}
async function probeConnection(){
 requireConnection();destinationGate();
 setProgress('جارٍ فحص المستودع والفرع…');
 await repoAccess();
 const head=(await ref()).object.sha;
 const msg=linked()&&state.head!==head?'تغيّر المستودع. حدّث بياناتك من شاشة الربط قبل النشر.':'نجحت قراءة المستودع والفرع. يتأكد إذن الكتابة عند النشر فقط.';
 setProgress(msg);$('#progress')?.scrollIntoView({block:'center'});
}
function run(task){
 if(busy)return;
 disable(true);setProgress('جارٍ تنفيذ العملية…');
 let failed=false;
 Promise.resolve().then(task).catch(err=>{
  failed=true;
  if(state.publishAttempt&&screen==='publish')render(true);
  feedback(err)
 }).finally(()=>{
  disable(false);showSession();
  if(progress==='جارٍ تنفيذ العملية…')setProgress('');
  const t=$('#task-progress');if(t&&!failed)t.hidden=true;
  syncUpdateUI();
 })
}

function lockSession(reason=''){
 token='';const input=$('#token');if(input)input.value='';const pass=$('#passphrase');if(pass)pass.value='';
 const status=$('#credential-status');if(status)status.textContent='المفتاح مقفل';
 if(!input&&(screen==='connect'||screen==='publish')&&!pendingMerge){
 const container=document.querySelector('#credential-slot');
 if(container)container.innerHTML=keySlot()
 }
 if(screen==='publish'||screen==='connect')showSession();if(reason)toast(reason);
}
function expireSession(){if(token&&Date.now()-lastActivity>=SESSION_TTL){lockSession('تم قفل المفتاح بعد انتهاء الجلسة');return true}return false}
function captureToken(){
 expireSession();let input=$('#token'),v=input?.value?.trim();
 if(v){input.value='';if(v.length>1024||/[\x00-\x20\x7f]/.test(v)){lockSession('تنسيق المفتاح غير صالح');return ''};token=v;lastActivity=Date.now();}
 return token;
}
function requireConnection(){if(startupBlocked)throw Error('مساحة العمل غير مقروءة؛ أوقف الاتصال');if(swActivating||swExternalUpdate&&!state.publishAttempt&&!state.restoredBase?.attempt)throw Error('احفظ وأعد فتح الإصدار الجديد قبل الاتصال');captureToken();if(!token)throw new PropertyNet.NetError('NO_KEY','أدخل مفتاح مستودع البيانات لإتمام النشر أو الاتصال.');const p=safeProfile(state.profile);if(!p.owner||!p.repo)throw Error('تأكد من اسم المالك والمستودع والفرع')}
function repoRoot(p){return '/repos/'+encodeURIComponent(p.owner)+'/'+encodeURIComponent(p.repo)}
function apiRoot(){return repoRoot(state.profile)}
const catalogPath=()=>PropertySchema.catalogFile(state.catalog.schemaVersion);
function destinationGate(){if(state.catalog.schemaVersion!==2||state.catalog.isDemo===true)throw Error('هذه اللوحة تدعم الكتالوج الحقيقي بصيغة V2 فقط.');const m=state.migration;if(m&&(m.phase!=='bound'||sameRepo(m.sourceProfile,state.profile)))throw Error('لا يمكن استخدام نسخة ترحيل غير مكتملة.');PropertySetup.target(state.profile,2);}
async function api(path,method='GET',body,auth=true){
 if(!auth&&method!=='GET')throw Error('القراءة العامة فقط');
 if(typeof path!=='string'||!path.startsWith('/repos/')||/[\x00-\x20\\]/.test(path)||!['GET','POST','PATCH'].includes(method))throw Error('مسار أو نوع الطلب غير صالح');
 const parsed=new URL('https://api.github.com'+path),root=apiRoot(),requestToken=token;if(parsed.origin!=='https://api.github.com'||parsed.hash||auth&&!(parsed.pathname===root||parsed.pathname.startsWith(root+'/')))throw Error('الطلب خارج المستودع المحدد');
 function gate(){
  if(Date.now()<apiCooldownUntil)throw new PropertyNet.NetError('RATE_LIMIT','انتظر قبل إعادة المحاولة بعد حد الطلبات.',429,apiCooldownUntil-Date.now());
  if(auth&&(expireSession()||!token||token!==requestToken||apiRoot()!==root))throw new PropertyNet.NetError('LOCKED','المفتاح مقفل؛ افتح الجلسة وأعد المحاولة.');
 }
 gate();
 try{
  return await PropertyNet.request('https://api.github.com'+path,{method,headers:{'Accept':'application/vnd.github+json',...(auth?{'Authorization':'Bearer '+token}:{}),'X-GitHub-Api-Version':'2022-11-28',...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{}),redirect:'error'},
   {github:true,timeout:method==='GET'?12000:45000,retryGet:method==='GET',beforeAttempt:gate,onUnauthorized:()=>{if(auth)lockSession('المفتاح غير صحيح أو منتهي؛ المسودة باقية')},read:PropertyNet.objectJSON});
 }catch(err){err.step=githubStep(path,method);if(err.code==='RATE_LIMIT')apiCooldownUntil=Math.max(apiCooldownUntil,Date.now()+Math.max(1000,err.retryMs??60000));throw err}
}
async function ref(){const r=await api(apiRoot()+'/git/ref/heads/'+state.profile.branch.split('/').map(encodeURIComponent).join('/'));if(!SHA1.test(r?.object?.sha||''))throw new PropertyNet.NetError('MALFORMED','استجابة HEAD غير صالحة.');return r}
async function testConnection(){requireConnection();setProgress('اختبار المستودع…');let repo=await api(apiRoot());if(repo.private!==false)throw Error('المستودع خاص. Blogger يحتاج مستودعاً عاماً.');let head=await ref();setProgress('تمت القراءة من GitHub بنجاح: '+repo.full_name+' · '+head.object.sha.slice(0,8)+'\nصلاحية الكتابة ستُختبر عند النشر.');toast('الاتصال ناجح')}
function decode(b64){if(typeof b64!=='string'||b64.length>1050000)throw Error('ملف catalog-v2.json يتجاوز حجم القراءة');let bin=atob(b64.replace(/\s/g,''));if(bin.length>750000)throw Error('ملف catalog-v2.json يتجاوز 750,000 بايت');let u=Uint8Array.from(bin,c=>c.charCodeAt(0));return new TextDecoder('utf-8',{fatal:true}).decode(u)}
function base64(bytes){let s='',chunk=0x8000;for(let i=0;i<bytes.length;i+=chunk)s+=String.fromCharCode(...bytes.subarray(i,i+chunk));return btoa(s)}
function mergeWorkspace(base,previous,remote,choices={}){
 const b=normalize(clone(base),true),l=clone(previous.catalog),r=normalize(PropertySchema.projectPublic(remote),true);
 const localTimes=new Map(l.projects.map(p=>[p.id,p.localEditedAt])),localMediaReviews=new Map(l.projects.map(p=>[p.id,p.localMediaReview]));for(const p of l.projects){delete p.localEditedAt;delete p.localMediaReview}
 // Revision metadata describes the remote snapshot, not an editable field.
 for(const x of [b,l,r]){x.revision=base.revision;x.publishedAt=base.publishedAt;if(base.publicationSequence===undefined)delete x.publicationSequence;else x.publicationSequence=base.publicationSequence}
 // Missing local records without explicit hide are not deletion requests.
 for(const p of b.projects)if(!l.projects.some(q=>q.id===p.id))l.projects.push(clone(p));
 const result=PropertySync.merge(b,l,r,choices);
 result.value.revision=remote.revision;result.value.publishedAt=remote.publishedAt;if(remote.publicationSequence===undefined)delete result.value.publicationSequence;else result.value.publicationSequence=remote.publicationSequence;
 // Preserve independently changed local content as a draft, rather than silently selecting it.
 const remoteBy=new Map(r.projects.map(p=>[p.id,p]));
 for(const p of result.value.projects){
  const q=remoteBy.get(p.id);
  if(p.localStatus==='published'&&!PropertySync.equal(p,q))p.localStatus='draft';
  if(typeof localTimes.get(p.id)==='string')p.localEditedAt=localTimes.get(p.id);if(Array.isArray(localMediaReviews.get(p.id))){p.localMediaReview=localMediaReviews.get(p.id);pruneMediaReviews(p)}
 }
 return result;
}
function closeMerge(){pendingMerge=null;$('#dialog').hidden=true}
function showMerge(m){
 const fields=m.result.conflicts;
 if(fields.length>150)throw Error('عدد التعارضات يتجاوز 150؛ صدّر المسودة وراجعها يدوياً. لم تُستبدل البيانات.');
 pendingMerge=m;$('#dialog').hidden=false;
 $('#dialog-body').innerHTML='<div class="dialog-title"><h2>حل تعارضات السحب</h2><button class="cross" data-action="merge-cancel" aria-label="إلغاء">×</button></div><p>لم تتغير بيانات الهاتف. اختر لكل تعارض النسخة المحلية أو نسخة GitHub.</p>'+fields.map((f,i)=>'<div class="notice"><b>'+e(f.path)+'</b><p>الأصل: '+e(diffValue(f.base))+'<br>الهاتف: '+e(diffValue(f.local))+'<br>GitHub: '+e(diffValue(f.remote))+'</p><label>اختيار النسخة<select data-merge-choice="'+i+'"><option value="">اختر</option><option value="local">الهاتف</option><option value="remote">GitHub</option></select></label></div>').join('')+'<button class="btn light" data-action="merge-export">تصدير التعارضات كاملة</button> <button class="btn primary" data-action="merge-apply">تطبيق الاختيارات وحفظ السحب</button> <button class="btn light" data-action="merge-cancel">إلغاء</button>';
}
async function finishMerge(m,catalog){
 if(storageConflict||!PropertySync.equal(state.catalog,m.previous.catalog)||!PropertySync.equal(state.profile,m.previous.profile)||state.head!==m.previous.head||state.bound!==m.previous.bound||!PropertySync.equal(state.unpublish,m.previous.unpublish))throw Error('تغيرت مساحة العمل؛ أعد السحب');
 if(!catalogShape(catalog))throw Error('مخطط الكتالوج المدمج غير صالح؛ راجع الاختيارات');
 if((await ref()).object.sha!==m.sha)throw Error('تغير HEAD أثناء السحب؛ أعد المحاولة');
 const candidate={...structuredClone(state),catalog,head:m.sha,bound:here(),remotePaths:[...m.tree].filter(([,n])=>n.type==='blob').map(([path])=>path).filter(safePath),oldRefs:[...collectRefs(m.remote)],hasRestorePoint:true,publishedBase:makePublishedBase(m.remote,m.sha,here()),unpublish:arr(state.unpublish).filter(id=>m.remote.projects.some(p=>p.id===id)),rawStatus:null};
 candidate.dirty=pendingWork(candidate);
 if(!await persist(candidate,structuredClone(state)))throw Error('لم يتأكد حفظ السحب؛ بقيت مساحة العمل السابقة');
 Object.assign(state,candidate);closeMerge();setProgress('تم الربط بنجاح. عدد المشاريع في المستودع '+m.remote.projects.length+' مشروع عام.');render();toast('تم ربط المستودع وحفظ العقارات على الهاتف');
}
async function applyMerge(choices){
 const m=pendingMerge;if(!m)throw Error('لا يوجد تعارض معلق');
 if(!choices)choices=Object.fromEntries($$('[data-merge-choice]').map(x=>[m.result.conflicts[Number(x.dataset.mergeChoice)]?.path,x.value]));
 const result=mergeWorkspace(m.base,m.previous,m.remote,choices);
 if(!result.ready)throw Error('اختر النسخة لكل تعارض أولاً');
 await finishMerge(m,result.value);
}
async function pull(){
 requireConnection();if(state.publishAttempt)throw Error('تحقق من النشر السابق أولاً');
 if(state.restoredBase)return verifyRestoredTarget();destinationGate();
 if(state.bound&&state.bound!==here())throw Error('وجهة مختلفة؛ صدّر مساحة العمل ولا تستبدل الكتالوج من وجهة أخرى. استخدم مساحة مستقلة.');
 if(!await persist())throw Error('تعذر تأكيد حفظ المسودة قبل السحب؛ صدّر نسخة كاملة أولاً');setProgress('قراءة النسخة العامة من GitHub…');
 let repo;try{repo=await api(apiRoot())}catch(err){if(err.code==='NOT_FOUND')throw Error('لم نجد المستودع. تأكد من اسم المستخدم واسم المستودع ومن صلاحية المفتاح لهذا المستودع.');throw err}if(repo.private!==false)throw Error('المستودع خاص، اختر مستودعاً عاماً.');
 let branchRef;try{branchRef=await ref()}catch(err){if(err.code==='NOT_FOUND'||err.status===409)throw Error('تأكد من الفرع '+state.profile.branch+' وأضف ملف README إلى المستودع إن كان فارغاً.');throw err}const sha=branchRef.object.sha;if(!SHA1.test(sha||''))throw Error('HEAD غير صالح');const tree=await pinnedTree(apiRoot(),sha);
 if(state.catalog.schemaVersion===2&&tree.has('catalog.json'))throw Error('وجهة V2 تحتوي ملف V1؛ استخدم مستودعاً منفصلاً');
 if(tree.has('admin.js')||tree.has('index.html')&&tree.has('manifest.json'))throw Error('هذه ملفات تطبيق. اختر مستودع العقارات المنفصل.');
 const missing=!tree.has(catalogPath());
 if(missing&&((state.bound&&baseOf()?.revision!=='')||[...tree.keys()].some(k=>!/^([.]gitignore|[.]nojekyll|[.]gitattributes|README(\.md|\.txt)?|LICENSE(\.md|\.txt)?)$/i.test(k))))throw Error('ملف catalog-v2.json غير موجود في هذا الفرع. راجع الوجهة أو اختر مستودعاً جديداً مع README فقط.');
 if(missing&&!confirm('سيُربط هذا المستودع بكتالوج فارغ. لن يُنشأ ملف البيانات حتى أول نشر. متابعة؟'))return;
 const c=missing?{schemaVersion:2,format:'uae-property-catalog-v2',currency:'AED',revision:'',publishedAt:'',isDemo:false,settings:clone(blankSettings),projects:[]}:await readPinnedCatalog(apiRoot(),sha,catalogPath(),state.catalog.schemaVersion);
 if(c.isDemo===true)throw Error('هذا المستودع يحتوي بيانات مثال. اختر مستودع الكتالوج الفارغ الخاص بك.');
 const previous=structuredClone(state),m={previous,sha,tree,remote:c};
 let base=baseOf(previous);
 if(!base&&previous.bound===here()&&previous.head){
  if(!SHA1.test(previous.head))throw Error('مرجع السحب السابق غير صالح');
  const historical=previous.head===sha?tree:await pinnedTree(apiRoot(),previous.head);
  if(previous.migration?.phase==='bound'&&!historical.has(catalogPath()))base=emptyPublished(previous.catalog);
  else base=previous.head===sha?c:await readPinnedCatalog(apiRoot(),previous.head,catalogPath(),previous.catalog.schemaVersion);
 }
 if(!base){
  // First bind: only the initial demo can be replaced; preserve unrelated draft/archives.
  if(!previous.catalog.isDemo&&previous.catalog.projects.some(p=>p.localStatus==='published'))throw Error('لا توجد نسخة أساس للمشاريع المحلية. صدّرها واربط نسخة GitHub في مساحة مستقلة قبل الدمج.');
  const local=previous.catalog.projects.filter(p=>p.localStatus!=='published');
  if(local.some(p=>c.projects.some(q=>q.id===p.id)))throw Error('تعارض معرف مشروع محلي مع نسخة GitHub؛ لم يُستبدل المحتوى المحلي. يلزم نسخة أساس.');
  if(previous.catalog.projects.length&&!confirm('ربط المستودع مع الاحتفاظ بالمسودات المحلية؟'))return;
  const catalog=normalize(PropertySchema.projectPublic(c),true);catalog.projects.push(...local);
  return finishMerge(m,catalog);
 }
 m.base=base;m.result=mergeWorkspace(base,previous,c);
 if(m.result.conflicts.length){showMerge(m);return}
 if(m.result.changes.length&&!confirm('تحديث العقارات من المستودع مع حفظ نسخة رجوع؟'))return;
 await finishMerge(m,m.result.value);
}
async function pinnedTree(root,sha,auth=true){
 const commit=await api(root+'/git/commits/'+sha,'GET',undefined,auth),tree=await api(root+'/git/trees/'+commit.tree.sha+'?recursive=1','GET',undefined,auth);
 if(tree.truncated||!Array.isArray(tree.tree))throw Error('جرد ملفات GitHub غير كامل؛ أوقف العملية');
 const nodes=new Map();for(const n of tree.tree){if(!n||typeof n.path!=='string'||nodes.has(n.path))throw Error('جرد ملفات غير متسق');nodes.set(n.path,n)}return nodes;
}
async function readPinnedCatalog(root,sha,file,version,auth=true){
 const f=await api(root+'/contents/'+file+'?ref='+encodeURIComponent(sha),'GET',undefined,auth);
 if(f.encoding!=='base64'||!f.content)throw Error('ملف الكتالوج غير متوفر بصيغة مناسبة');
 const c=JSON.parse(decode(f.content)),check=PropertySchema.checkCatalog(c);
 if(!check.ok||c.schemaVersion!==version)throw Error('مخطط الكتالوج غير متوافق: '+(PropertySchema.message(check)[0]||'إصدار الملف لا يطابق الوجهة'));
 return c;
}
async function journalCatalog(a,verifyPinned=false){
 if(!a||a.target!==here()||!SHA1.test(a.sha||'')||!SHA1.test(a.base||''))throw Error('سجل النشر غير صالح');
 let wire=a.candidateWire;
 if(verifyPinned||!wire){
  const f=await api(apiRoot()+'/contents/'+catalogPath()+'?ref='+encodeURIComponent(a.sha));
  if(f.encoding!=='base64'||!f.content)throw Error('تعذر التحقق من ملف العملية المثبت');
  const actual=decode(f.content);
  if(wire&&actual!==wire)throw Error('ملف العملية المثبت لا يطابق السجل المحلي');
  wire=actual;
 }
 if(typeof wire!=='string'||new TextEncoder().encode(wire).length>750000)throw Error('حجم سجل النشر غير صالح');
 if(a.operationId&&(!a.candidateWire||!SHA256.test(a.candidateHash||'')))throw Error('سجل بصمة العملية ناقص');if(a.candidateHash&&await PropertyMedia.hash(new TextEncoder().encode(wire))!==a.candidateHash)throw Error('بصمة كتالوج العملية غير مطابقة');
 const c=JSON.parse(wire);
 if(!PropertySchema.checkCatalog(c).ok||c.schemaVersion!==state.catalog.schemaVersion||c.revision!==a.revision||c.publishedAt!==a.publishedAt)throw Error('بيانات العملية المثبتة غير مطابقة');
 return c;
}
async function containsCommit(head,wanted){
 if(!SHA1.test(head||'')||!SHA1.test(wanted||''))throw Error('مرجع Git غير صالح');
 const queue=[head],seen=new Set();
 while(queue.length&&seen.size<64){
  const sha=queue.shift();if(sha===wanted)return true;if(seen.has(sha))continue;seen.add(sha);
  const c=await api(apiRoot()+'/git/commits/'+sha);
  if(!Array.isArray(c.parents)||c.parents.some(p=>!SHA1.test(p?.sha||'')))return false;
  for(const p of c.parents)if(!seen.has(p.sha))queue.push(p.sha);
 }
 return false;
}
async function finishPublish(verifyPinned=false){
 const a=state.publishAttempt;if(!a||a.target!==here())return false;
 const published=await journalCatalog(a,verifyPinned),candidate=structuredClone(state);
 candidate.head=a.sha;candidate.bound=a.target;candidate.catalog.revision=a.revision;candidate.catalog.publishedAt=a.publishedAt;if(published.publicationSequence===undefined)delete candidate.catalog.publicationSequence;else candidate.catalog.publicationSequence=published.publicationSequence;candidate.lastPublish=a.publishedAt;candidate.oldRefs=a.refs;candidate.remotePaths=a.paths;candidate.publishAttempt=null;
 candidate.catalog.projects=candidate.catalog.projects.filter(p=>!p.removeAfterPublish||p.localStatus!=='archived'||published.projects.some(x=>x.id===p.id));candidate.publishedBase=makePublishedBase(published,a.sha,a.target);candidate.rawStatus=null;
 candidate.unpublish=arr(candidate.unpublish).filter(id=>published.projects.some(p=>p.id===id));
 const protect=privateRefs(candidate.catalog);for(const p of a.staged)if(!protect.has(p))delete candidate.media[p];
 candidate.dirty=pendingWork(candidate,published);
 if(!await persist(candidate))return false;
 Object.assign(state,candidate);recentUpload=null;syncSaveUI();return true;
}
async function reconcileRestoredAttempt(){
 requireConnection();destinationGate();const b=state.restoredBase,a=b?.attempt;
 if(!a||b.target!==here()||a.base!==b.head)throw Error('راجع وجهة سجل الاستعادة أولاً');
 const repo=await api(apiRoot());if(repo.private!==false)throw Error('لم يتم إثبات أن المستودع عام');
 const remote=(await ref()).object.sha;
 if(!await containsCommit(remote,a.sha))throw Error('لم يثبت أن العملية موجودة في التاريخ القريب. استعد القرار غير المعلق فقط بعد التحقق من HEAD الأصل.');
 const published=await journalCatalog({...a,target:b.target},true),tree=await pinnedTree(apiRoot(),a.sha);
 const paths=[...tree].filter(([p,n])=>n.type==='blob'&&safePath(p)).map(([p])=>p),refs=[...collectRefs(published)];
 if(refs.some(p=>!paths.includes(p)))throw Error('مرفقات النسخة المثبتة ناقصة');
 if(!confirm('ثبتت العملية السابقة في GitHub. ربط النسخة المستعادة بـ '+a.sha.slice(0,8)+' دون حذف أي ملف محلي؟ '+(remote!==a.sha?'توجد نسخة أحدث؛ ستحتاج سحبها قبل نشر جديد.':'')))return;
 if((await ref()).object.sha!==remote)throw Error('تغير HEAD أثناء التحقق؛ أعد المحاولة');
 const candidate={...structuredClone(state),head:a.sha,bound:b.target,remotePaths:paths,oldRefs:refs,restoredBase:null,publishAttempt:null,lastPublish:a.publishedAt,publishedBase:makePublishedBase(published,a.sha,b.target),unpublish:arr(state.unpublish).filter(id=>published.projects.some(p=>p.id===id)),rawStatus:null};
 candidate.catalog.revision=a.revision;candidate.catalog.publishedAt=a.publishedAt;if(published.publicationSequence===undefined)delete candidate.catalog.publicationSequence;else candidate.catalog.publicationSequence=published.publicationSequence;candidate.dirty=pendingWork(candidate,published);
 if(!await persist(candidate,structuredClone(state)))throw Error('ثبتت العملية لكن لم يتأكد حفظ الربط على الهاتف');
 Object.assign(state,candidate);setProgress('تم ربط الاستعادة بنسخة العملية المثبتة؛ لم تُكتب أي بيانات إلى GitHub.');render();
}
async function reconcilePublish(){
 requireConnection();if(state.restoredBase?.attempt)return reconcileRestoredAttempt();
 const a=state.publishAttempt;if(!a)throw Error('لا توجد عملية معلقة');if(a.target!==here())throw Error('عد إلى المستودع والفرع الأصليين');
 const remote=(await ref()).object.sha;if(!await containsCommit(remote,a.sha))throw Error('الفرع لا يطابق عملية النشر المعلقة؛ لم يُثبت أن العملية موجودة في التاريخ القريب. لا تعد النشر. صدّر نسخة كاملة.');
 if(!await finishPublish(true))throw Error('تم التحقق من GitHub لكن الحفظ المحلي ما زال غير مؤكد');
 setProgress(remote===a.sha?'تم تأكيد النشر السابق. تحقق من Raw.':'تم تأكيد العملية في تاريخ GitHub. الفرع يحتوي تحديثات أحدث؛ اسحبها قبل النشر التالي.');
 render();toast('تم تأكيد النشر السابق وحفظه محلياً');
}
async function abandonPendingAtBase(){
 requireConnection();destinationGate();const b=state.restoredBase,a=state.publishAttempt||b?.attempt;
 if(!a||a.target!==here()||!SHA1.test(a.base||'')||a.base!==(b?.head||state.head))throw Error('سجل العملية أو وجهتها غير صالح');
 const repo=await api(apiRoot());if(repo.private!==false)throw Error('لم يتم إثبات أن المستودع عام');
 const remote=(await ref()).object.sha;if(remote!==a.base)throw Error('HEAD لا يطابق أصل العملية. لا يمكن إنهاء الحالة بهذه الطريقة؛ تحقق من النشر أو راجع تاريخ GitHub يدوياً.');
 // Verify the exact base before allowing the local review to reopen. The original
 // PATCH may have been accepted and reverted, or may still arrive; we do not claim failure.
 const tree=await pinnedTree(apiRoot(),a.base),path=catalogPath();
 if(state.catalog.schemaVersion===2&&tree.has('catalog.json'))throw Error('وجهة V2 تحتوي V1');
 const published=!tree.has(path)&&(state.migration?.phase==='bound'||baseOf()?.revision==='')?emptyPublished(state.catalog):await readPinnedCatalog(apiRoot(),a.base,path,state.catalog.schemaVersion);
 if(!confirm('الفرع يشير الآن إلى أصل العملية. لا يثبت ذلك أنها لم تُنشر سابقاً أو أنها لن تصل متأخرة. هل تنهي الانتظار محلياً وتعيد فتح المراجعة؟ لا يُعاد إرسال الطلب ولا تُحذف المسودات أو الملفات.'))return;
 const full=await createFullBackup();downloadBlob('property-pending-recovery-'+new Date().toISOString().slice(0,10)+'.uaeproperty',full);
 if((await ref()).object.sha!==remote)throw Error('تغير HEAD أثناء التحقق؛ لم تُنهَ العملية');
 const paths=[...tree].filter(([p,n])=>n.type==='blob'&&safePath(p)).map(([p])=>p),candidate={...structuredClone(state),head:a.base,bound:here(),publishedBase:makePublishedBase(published,a.base,here()),remotePaths:paths,oldRefs:[...collectRefs(published)],restoredBase:null,publishAttempt:null,dirty:true,rawStatus:null,hasRestorePoint:true};
 if(!await persist(candidate,structuredClone(state)))throw Error('لم يتأكد حفظ التسوية؛ بقيت العملية معلقة');
 Object.assign(state,candidate);setProgress('أنهي الانتظار محلياً مع حفظ نسخة رجوع. لن يُعاد النشر تلقائياً؛ افحص HEAD وراجع الدفعة من جديد.');render();
}
async function verifyRaw(){
 const b=baseOf();if(!b||state.bound!==here())throw Error('اسحب نسخة GitHub لهذه الوجهة أولاً');
 const head=state.head;let live=false;
 try{
  const d=await PropertyNet.request(rawBase()+catalogPath()+'?v='+encodeURIComponent(b.revision||''),{credentials:'omit',redirect:'error'},{timeout:12000,retryGet:false,read:async r=>{const wire=typeof r.text==='function'?await r.text():JSON.stringify(await r.json());if(new TextEncoder().encode(wire).length>750000)throw Error('حجم Raw غير صالح');return JSON.parse(wire)}});live=PropertySchema.checkCatalog(d).ok&&PropertySync.equal(PropertySchema.projectPublic(d),b);
 }catch{}
 const candidate={...structuredClone(state),rawStatus:{head,status:live?'verified':'unconfirmed',checkedAt:new Date().toISOString()}};
 if(!await persist(candidate))throw Error('لم يتأكد حفظ نتيجة فحص Raw محلياً');
 Object.assign(state,candidate);setProgress(live?'تطابق ملف الموقع مع آخر نشر.':'لم تظهر آخر نسخة في الرابط العام بعد. أعد التحقق لاحقاً.');render();
 return live;
}
async function publish(){requireConnection();if(state.catalog.isDemo===true)throw Error('لا يمكن نشر بيانات المثال؛ استخدم مساحة عمل عقارات حقيقية.');destinationGate();if(state.publishAttempt)throw Error('تحقق من النشر السابق أولاً');if(state.restoredBase)throw Error('تحقق من وجهة الاستعادة وHEAD أولاً');if(state.bound!==here()||!state.head||!baseOf())throw Error('اسحب الكتالوج أولاً لإنشاء نسخة أساس موثقة');if(storageConflict)throw Error('تعارض التخزين المحلي؛ أوقف النشر');let output=publicCatalog(),errs=validate(output);if(errs.length)throw Error('أصلح أخطاء التحقق أولاً');if(PropertySync.publicationDiff(baseOf(),output).counts.hide&&!$('#hide-approve')?.checked)throw Error('أكد الإخفاء الصريح للمشاريع المحددة');if((token.length>=15&&JSON.stringify(output).includes(token))||/(?:github_pat_|gh[pousr]_)[a-zA-Z0-9_]{12,}/.test(JSON.stringify(output)))throw Error('يبدو أن أحد الحقول يحوي مفتاحاً. احذفه قبل النشر.');
 if(!output.projects.length&&!confirm('سيصبح الكتالوج العام فارغاً. هل أنت متأكد؟'))return;publishing=true;try{
 setProgress('جارٍ فحص مستودع البيانات…');await repoAccess();
 const checked=await inspectStaged(output),refs=collectRefs(output),staged=[...checked.keys()];
 if(staged.filter(path=>!state.remotePaths.includes(path)).reduce((n,path)=>n+checked.get(path).size,0)>PropertyMedia.MAX_BATCH)throw Error('حجم الملفات الجديدة حسب الجرد يتجاوز 90 MiB؛ راجع الدفعة قبل النشر.');
 Object.assign(output,PropertySchema.nextPublication(baseOf(),id('rev')));const content=JSON.stringify(output)+'\n';if(new TextEncoder().encode(content).length>750000)throw Error('حجم الكتالوج المنشور يتجاوز 750,000 بايت');
 if(!await persist())throw Error('يجب تأكيد الحفظ المحلي قبل النشر');
 let startHead=state.head,current=(await ref()).object.sha;if(current!==startHead)throw Error('تغير المستودع منذ آخر سحب. صدّر تعديلاتك، اسحب النسخة الجديدة، ثم أعد دمجها قبل النشر.');
 let commit=await api(apiRoot()+'/git/commits/'+startHead),remoteTree=await api(apiRoot()+'/git/trees/'+commit.tree.sha+'?recursive=1');if(remoteTree.truncated||!Array.isArray(remoteTree.tree))throw Error('جرد ملفات GitHub غير كامل؛ أوقف النشر');
 const nodes=new Map();for(const n of remoteTree.tree){if(!n||typeof n.path!=='string'||nodes.has(n.path))throw Error('جرد ملفات غير متسق');nodes.set(n.path,n)}if(output.schemaVersion===2&&nodes.has('catalog.json')||output.schemaVersion===1&&nodes.has('catalog-v2.json'))throw Error('ملفات إصدار آخر في الوجهة؛ لا تخلط V1 وV2');if(nodes.has(catalogPath())&&nodes.get(catalogPath()).type!=='blob')throw Error('مسار الكتالوج ليس ملفاً');const remote=new Map([...nodes].filter(([,n])=>n.type==='blob').map(([path,n])=>[path,n.sha]));
 for(const path of refs)if(!checked.has(path)&&!remote.has(path))throw Error('الملف غير موجود في HEAD الحالي: '+path);
 const uploads=[];for(const path of staged){const parts=path.split('/');if(nodes.has(path)&&!remote.has(path)||parts.slice(0,-1).some((_,i)=>nodes.has(parts.slice(0,i+1).join('/'))&&nodes.get(parts.slice(0,i+1).join('/')).type!=='tree'))throw Error('تعارض مسار ملف مع مجلد أو عنصر Git موجود: '+path);if(remote.has(path)){if(remote.get(path)!==checked.get(path).gitSha)throw Error('رفض استبدال ملف موجود بمحتوى مختلف أو غير موثّق: '+path)}else uploads.push(path)}
 if(uploads.reduce((n,path)=>n+checked.get(path).size,0)>PropertyMedia.MAX_BATCH)throw Error('حجم الملفات الجديدة يتجاوز 90 MiB في النشر الواحد؛ قلصها أو انشر دفعات.');
 let entries=[];for(let i=0;i<uploads.length;i++){if(i)await new Promise(r=>setTimeout(r,1050));let p=uploads[i];setProgress('رفع الملف '+(i+1)+' من '+uploads.length);let bytes=new Uint8Array(await state.media[p].blob.arrayBuffer());let b=await api(apiRoot()+'/git/blobs','POST',{encoding:'base64',content:base64(bytes)});if(b.sha!==checked.get(p).gitSha)throw Error('بصمة الملف التي أعادها GitHub غير مطابقة؛ لم يُحدّث الفرع');entries.push({path:p,mode:'100644',type:'blob',sha:b.sha})}
 if(uploads.length)await new Promise(r=>setTimeout(r,1050));entries.push({path:catalogPath(),mode:'100644',type:'blob',content});setProgress('حفظ تحديث العقارات…');let tree=await api(apiRoot()+'/git/trees','POST',{base_tree:commit.tree.sha,tree:entries});await new Promise(r=>setTimeout(r,1050));let next=await api(apiRoot()+'/git/commits','POST',{message:'Publish property catalog '+output.revision,tree:tree.sha,parents:[startHead]});if((await ref()).object.sha!==startHead)throw Error('حدث تعديل أثناء الرفع، لم تُحدّث النسخة العامة؛ اسحب البيانات وراجع التعارض.');let branch=state.profile.branch.split('/').map(encodeURIComponent).join('/');
if(!SHA1.test(next.sha||''))throw Error('مرجع Git الجديد غير صالح');state.publishAttempt={operationId:id('op'),candidateWire:content,candidateHash:await PropertyMedia.hash(new TextEncoder().encode(content)),target:here(),sha:next.sha,base:startHead,revision:output.revision,publishedAt:output.publishedAt,staged,refs:[...refs],paths:[...new Set([...remote.keys(),...entries.map(x=>x.path)].filter(safePath))]};
if(!await persist()){state.publishAttempt=null;syncSaveUI();throw Error('لم يُحفظ سجل النشر؛ لم يُحدّث الفرع.')}
await new Promise(r=>setTimeout(r,1050));try{const result=await api(apiRoot()+'/git/refs/heads/'+branch,'PATCH',{sha:next.sha,force:false});if(result?.object?.sha!==next.sha)throw Error('لم يؤكد الرد تحديث المرجع')}catch(err){let check=([401,403,404,409,422,429,451].includes(err.status)?null:await ref().catch(()=>null));if(check?.object?.sha!==next.sha){
 if([401,403,404,409,422,429,451].includes(err.status)){
  const candidate={...state,publishAttempt:null};
  if(await persist(candidate)){state.publishAttempt=null;syncSaveUI()}
  throw err;
 }
 throw Error('لم تصلنا نتيجة اعتماد التحديث. اضغط «تحقق من النشر السابق» قبل المحاولة مجدداً.')
 }}
if(!await finishPublish()){render();throw Error('تم تحديث GitHub؛ لكن حفظ التأكيد محلياً فشل. الملفات المعلقة باقية. تحقق من النشر السابق.')}
setProgress('تم النشر. جارٍ فحص الرابط العام…');try{await verifyRaw()}catch{setProgress('نجح النشر إلى GitHub؛ فحص Raw أو حفظ نتيجته غير مؤكد.')}render();toast('تم النشر إلى GitHub')}finally{publishing=false}}
const demoFileHashes=new Set(['3e42db149904c501d335df8f6036bd336e8412356cd4c8cd25905f605b85ee66', '431172ab47de6fe3c2c664b5988f5e93d2e1a9b6b876bbd8aaaee40aec5f6a8c', '07c750ba5acf1a77e6c6003d0fa25b82422e4227252a4fff5c4051d4153cf874', '0da1a0f77406335f7fd90702cee3e302bebda5dfda69bd79369f5ad2429bf9aa', '9b429a80c09d6984f1779c90785e363fc3512f1c00382e539061ba9bb23a0914', 'ff9e48b43be32b412c5fd6bf317d490bb38f819afd078bb67c8c2c0915412b41']);
async function rejectDemoBlob(blob,sha){let hash=sha||await PropertyMedia.hash(await blob.arrayBuffer());if(demoFileHashes.has(hash))throw Error('هذا الملف من حزمة الأمثلة التجريبية؛ استخدم ملفاً معتمداً.')}
async function makeAsset(file,prefix,role=''){
 const name=String(file?.name||'ملف').slice(0,255);
 const checked=await PropertyMedia.inspect(file,{name,checkName:true,role});
 if(!state.catalog.isDemo)await rejectDemoBlob(file,checked.sha256);
 // Immutable across projects: hashes are computed from the exact retained source bytes.
 let path='media/sha256/'+checked.sha256+'.'+checked.ext;const existing=state.media[path];if(existing)await PropertyMedia.inspect(existing.blob,{path,mime:existing.mime,expectedHash:checked.sha256,role});
 return {path,blob:new Blob([file],{type:checked.mime}),mime:checked.mime,name,sha256:checked.sha256,size:checked.size};
}
function commitAsset(a){state.media[a.path]||=( {blob:a.blob,mime:a.mime,name:a.name,sha256:a.sha256,size:a.size} );return a.path}
function mediaBytes(media=state.media){return Object.values(media).reduce((n,a)=>n+(a?.blob?.size||0),0)}
function checkLocalSpace(items){const fresh=new Map(items.filter(a=>!state.media[a.path]).map(a=>[a.path,a.size]));if(mediaBytes()+[...fresh.values()].reduce((a,b)=>a+b,0)>PropertyMedia.MAX_WORKSPACE)throw Error('تجاوز مخزون الملفات المحلية '+PropertyMedia.MAX_WORKSPACE/PropertyMedia.MiB+' MiB. صدّر نسخة أو انشر دفعات منفصلة؛ لا يتم حذف شيء تلقائياً.')}
function photoGuard(){if(state.publishAttempt||state.restoredBase?.attempt||pendingMerge||storageConflict||startupBlocked)throw Error('هناك عملية نشر أو تعارض معلق؛ عالجها أولاً')}
async function preparePhotoVariants(p,path,encoder=PropertyMedia.encodePhotoVariants){
 photoGuard();photoPlan=null;const before=clone(p),scope=contextScope(),original=state.media[path]?.blob;
 if(!p||!arr(p.gallery).includes(path)||!original||!/^media\/sha256\/[a-f0-9]{64}\.(?:jpg|png|webp)$/.test(path))throw Error('اختر صورة أصلية محلية في المعرض');
 const src=await PropertyMedia.inspect(original,{path,role:'image'});const outputs=await encoder(original);
 if(!Array.isArray(outputs)||outputs.length!==2)throw Error('لم يتم إنشاء النسختين المطلوبتين');
 const assets=[];for(let i=0;i<2;i++){const o=outputs[i],b=o?.blob;if(!b||b.type!=='image/webp')throw Error('نسخة WebP غير صالحة');const x=await PropertyMedia.inspect(b,{role:'image'});if(x.width!==o.width||x.height!==o.height||x.size>=src.size)throw Error('لم تتحقق وفورات الحجم أو الأبعاد؛ احتفظ بالأصل فقط');const k=i?'medium':'small',item={path:'media/sha256/'+x.sha256+'.webp',blob:b,mime:x.mime,name:'photo-'+k+'.webp',sha256:x.sha256,size:x.size,width:x.width,height:x.height};if(!state.catalog.isDemo)await rejectDemoBlob(b,x.sha256);assets.push(item)}
 const [a,b]=assets,meta={source:path,small:a.path,smallWidth:a.width,smallHeight:a.height,medium:b.path,mediumWidth:b.width,mediumHeight:b.height};
 // Dimensions must preserve the original aspect ratio (including EXIF-rotated display).
 const ratioMatches=(w,h)=>Math.abs(w*b.height-h*b.width)<=w+h;
 if(!ratioMatches(src.width,src.height)&&!ratioMatches(src.height,src.width)||b.width>Math.max(src.width,src.height)||b.height>Math.max(src.width,src.height))throw Error('النسخة لا تحافظ على نسبة أبعاد الأصل');
 const candidate={...before,galleryVariants:[...arr(before.galleryVariants).filter(v=>v.source!==path),meta]};const valid=PropertySchema.checkCatalog({...state.catalog,projects:[candidate]},'workspace');if(!valid.ok)throw Error('تعذر اعتماد بيانات النسخ الخفيفة');
 checkLocalSpace(assets);photoGuard();if(scope!==contextScope()||!PropertySync.equal(state.catalog.projects.find(x=>x.id===p.id),before)||state.media[path]?.blob!==original)throw Error('تغيرت الصورة أو المشروع أثناء المعالجة');
 return photoPlan={id:p.id,scope,source:path,before,original,assets,meta};
}
async function applyPhotoVariants(q=photoPlan){
 photoGuard();if(!q||q.scope!==contextScope()||!PropertySync.equal(state.catalog.projects.find(x=>x.id===q.id),q.before)||state.media[q.source]?.blob!==q.original)throw Error('تغيرت الصورة أو المشروع؛ أعد المعاينة');
 checkLocalSpace(q.assets);const p=clone(q.before);p.galleryVariants=[...arr(p.galleryVariants).filter(v=>v.source!==q.source),q.meta];pruneMediaReviews(p);p.localEditedAt=new Date().toISOString();if(p.localStatus==='published')p.localStatus='draft';const media={...state.media};for(const a of q.assets){if(media[a.path])await PropertyMedia.inspect(media[a.path].blob,{path:a.path,role:'image',mime:a.mime});else media[a.path]={blob:a.blob,mime:a.mime,name:a.name,sha256:a.sha256,size:a.size}}
 const candidate={...state,media,catalog:{...state.catalog,projects:state.catalog.projects.map(x=>x.id===p.id?p:x)},dirty:true};
 if(!PropertySchema.checkCatalog(candidate.catalog,'workspace').ok)throw Error('بيانات النسخ غير صالحة');if(!await persist(candidate))throw Error('لم تعتمد النسخ؛ تعذر الحفظ المحلي');Object.assign(state,candidate);photoPlan=null;undoEdit=null;return true;
}
let recentUpload=null,layoutFor=null;
function unitLabel(u,i){return (i+1)+' · '+(u.type||'وحدة')+(n(u.area)>0?' · '+Number(u.area).toLocaleString('en-US')+' قدم²':'')}
function humanBytes(bytes){
 return bytes<1048576?Math.ceil(bytes/1024)+' KB':(bytes/1048576).toFixed(1)+' MB'
}
function uploadSummary(p,kind){
 const r=recentUpload;
 if(!r||r.pid!==p.id||r.kind!==kind)return '';
 return '<div class="batchInfo" role="status">'+
 (r.added?'<strong>'+(kind==='gallery'?'صور جديدة':'مخططات جديدة')+' · '+r.added+'</strong><span dir="ltr">'+humanBytes(r.after)+'</span><small>'+(r.after!==r.before?'قبل الضغط <bdi dir="ltr">'+humanBytes(r.before)+'</bdi> · ':'')+(r.after<r.before?'توفير '+Math.round((1-r.after/r.before)*100)+'٪ من الحجم. ':'')+'حُفظت على الجهاز، وستُرفع عند النشر.</small>':'')+
 (r.same?'<small>تجاوزنا الملفات المكررة ('+r.same+').</small>':'')+
 (r.errors.length?'<details open><summary>لم تُضف '+r.errors.length+' ملفات</summary>'+r.errors.slice(0,8).map(x=>'<small>'+e(x)+'</small>').join('')+'</details>':'')+'</div>'
}
function layoutTitle(a,p,uid){
 const name=a.name.replace(/\.[^.]*$/,'').replace(/_/g,' ').replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,'').trim();
 if(name.length>1&&name.length<64&&!/^(?:img|dsc|screenshot|whatsapp|photo|scan|document|pxl|cam|untitled|image)[ ._-]*[0-9 ]|^\d{4,}$|^[0-9a-f-]{20,}$/i.test(name))return name;
 const used=new Set(p.assets.filter(x=>x.type==='layout'&&(x.unitId||'')===uid).map(x=>x.title));
 let n=1;while(used.has('مخطط '+n))n++;return 'مخطط '+n
}
function layoutForm(p){
 const value=layoutFor?.pid===p.id&&p.units.some(u=>u.id===layoutFor.uid)?layoutFor.uid:'';
 return card('مخططات المساحات','<div class="field"><label for="layoutTarget">تخصيص المخططات</label><select class="control" id="layoutTarget">'+options([['','المشروع كاملاً'],...p.units.map((u,i)=>[u.id,unitLabel(u,i)])],value)+'</select></div>'+
 '<label class="upload">'+ic('files')+' اختيار صور أو ملفات PDF<input type="file" id="layout-upload" accept="image/jpeg,image/png,image/webp,application/pdf" multiple></label>'+
 '<p class="hint">يمكن إرفاق أكثر من مخطط بالخيار نفسه. إذا اختلفت المساحة أو السعر، أضف وحدة أخرى واربط بها مخططها. نحافظ على جودة المخططات الأصلية. يمكنك تسمية كل مخطط في «العنوان الظاهر للعميل» أدناه.</p>'+uploadSummary(p,'layout'))
}
function galleryHint(p){return '<p class="hint compactNote">اختر عدة صور معاً. نضغط صور المعرض تلقائياً ونرفعها عند النشر. أضف المخططات بجودتها الأصلية من المرفقات.</p>'+uploadSummary(p,'gallery')}
async function optimizePhoto(file,pid){
 const meta=await PropertyMedia.inspect(file,{role:'image',decode:false});
 await rejectDemoBlob(file,meta.sha256);
 let image,url,canvas=document.createElement('canvas');
 try{
  if(typeof createImageBitmap==='function'){
   try{image=await createImageBitmap(file,{imageOrientation:'from-image'})}catch{}
  }
  if(!image){url=URL.createObjectURL(file);image=new Image();image.src=url;await image.decode()}
  const w=image.naturalWidth||image.width,h=image.naturalHeight||image.height;
  if(!w||!h||w*h>PropertyMedia.MAX_PIXELS)throw Error('أبعاد الصورة كبيرة. اختر نسخة أصغر من 25 ميغابكسل.');
  const max=Math.max(w,h);
  const draw=edge=>{
   const f=Math.min(1,edge/max);
   canvas.width=Math.max(1,Math.round(w*f));canvas.height=Math.max(1,Math.round(h*f));
   const ctx=canvas.getContext('2d');if(!ctx)throw Error('تعذّر تجهيز الصورة على الجهاز.');
   ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(image,0,0,canvas.width,canvas.height);
  };
  const encode=(mime,q)=>new Promise((res,rej)=>canvas.toBlob(b=>b&&b.size?res(b):rej(Error('تعذّر ضغط الصورة')),mime,q));
  draw(1920);
  let result=await encode('image/webp',.86);
  if(result.type!=='image/webp'&&meta.mime==='image/jpeg')result=await encode('image/jpeg',.87);
  if(result.size>520*1024&&result.type!=='image/png'){
   const next=await encode(result.type,.8);if(next.size<result.size)result=next;
   if(result.size>660*1024&&max>1600){draw(1600);const smaller=await encode(result.type,.81);if(smaller.size<result.size)result=smaller}
  }
  const useSource=max<=1920&&file.size<=result.size;
  const mime=useSource?meta.mime:result.type;
  const ext=PropertyMedia.extensions[mime];
  if(!ext)throw Error('جرّب صورة بصيغة JPG أو PNG أو WebP.');
  const stem=(file.name||'photo').replace(/\.[^.]*$/,'').slice(0,211);
  const output=new File([useSource?file:result],stem+'.'+ext,{type:mime});
  return await makeAsset(output,pid,'image')
 } finally {image?.close?.();if(url)URL.revokeObjectURL(url);canvas.width=canvas.height=1}
}
async function ingest(files,p,kind,uid=''){
 photoGuard();
 if(!p||!files.length)return;
 if(uid&&!p.units.some(u=>u.id===uid))throw Error('اختر وحدة ضمن المشروع الحالي.');
 const gallery=kind==='gallery',batch=[],paths=new Set(),r={pid:p.id,kind,added:0,before:0,after:0,same:0,errors:[]};
 const existing=new Set(gallery?p.gallery:p.assets.filter(a=>a.type==='layout'&&(a.unitId||'')===uid).map(a=>a.url));
 let extra=0;
 const key=gallery?'gallery':'assets',cap=gallery?300:1000;
 const place=$(gallery?'#gallery-upload':'#layout-upload')?.closest('label');
 const note=document.createElement('p');note.setAttribute('role','status');note.className='batchInfo';place?.after(note);
 try{
  for(const [i,f] of files.entries()){
   const msg=(gallery?'تجهيز الصور':'تجهيز المخططات')+' · '+(i+1)+' / '+files.length;
   note.textContent=msg;setProgress(msg);
   try{
    if(p[key].length+batch.length>=cap)throw Error('تم بلوغ حد الملفات في المشروع.');
    const asset=gallery?await optimizePhoto(f,p.id):await makeAsset(f,p.id,'layout');
    if(existing.has(asset.path)){r.same++;continue}
    const local=state.media[asset.path]||paths.has(asset.path)||state.remotePaths.includes(asset.path);
    if(!local&&mediaBytes()+extra+asset.size>PropertyMedia.MAX_WORKSPACE)throw Error('مساحة المسودات ممتلئة. انشر الملفات الجاهزة أولاً.');
    if(!local)extra+=asset.size;
    existing.add(asset.path);paths.add(asset.path);
    batch.push(asset);r.before+=f.size;r.after+=asset.size;r.added++;
   }catch(err){
    const why=String(err?.message||'');r.errors.push(f.name.slice(0,55)+' · '+(/[\u0600-\u06ff]/.test(why)?why.slice(0,125):'تعذرت قراءة الملف. راجع صيغته وحجمه.'))
   }
   await new Promise(ok=>setTimeout(ok,0));
  }
  photoGuard();
  if(p!==activeProject())throw Error('تغيّر المشروع أثناء الاختيار. أعد فتحه.');
  for(const a of batch){
   const path=state.remotePaths.includes(a.path)?a.path:commitAsset(a);
   if(gallery)p.gallery.push(path);
   else p.assets.push({id:id('asset'),type:'layout',unitId:uid,title:layoutTitle(a,p,uid),url:path,mime:a.mime,sizeBytes:a.size,sizeOrigin:'measured',documentFormat:a.mime==='application/pdf'?'pdf':'image',documentDate:'',documentVersion:'',documentSource:''});
  }
  if(batch.length){draftEdit(p);dirty();if(!await persist()){recentUpload=null;render(true);throw Error('لم يتأكد الحفظ على الهاتف. نزّل نسخة احتياطية قبل الإغلاق.')}}
  recentUpload=r;setProgress('');render(true);
 }finally{note.remove()}
}
async function uploadGallery(files,p){return ingest(files,p,'gallery')}

async function uploadAttachment(file,p,i){let entry=p.assets[i];if(!entry)return;if(file?.size>PropertyMedia.MAX_FILE)throw Error('الملف أكبر من 20 MiB؛ لم تتم قراءته أو رفعه. استخدم رابط HTTPS عاماً معتمداً وسجل الحجم بالـ MB.');let a=await makeAsset(file,p.id,entry.type);checkLocalSpace([a]);entry.url=commitAsset(a);entry.title=entry.title||a.name;entry.mime=a.mime;entry.documentDate='';entry.documentVersion='';entry.documentSource='';entry.sizeBytes=a.size;entry.sizeOrigin='measured';entry.documentFormat=a.mime==='application/pdf'?'pdf':a.mime.startsWith('image/')?'image':'video';draftEdit(p);dirty();if(!await persist()){render(true);throw Error('أضيف الملف في الذاكرة؛ لم يتأكد حفظه على الهاتف.')}render(true);toast('أُضيف الملف وحُفظ على الهاتف')}
async function uploadSetting(file,k){let a=await makeAsset(file,'brand','image');checkLocalSpace([a]);state.catalog.settings[k]=commitAsset(a);dirty();if(!await persist()){render(true);throw Error('لم يتأكد حفظ الملف على الهاتف.')}render(true)}
async function inspectStaged(c,media=state.media,base=rawBase(),all=false){
 const uses=mediaUsages(c,base);if(uses.some(x=>x.kind==='invalid'))throw Error('مسار ملف غير صالح في الكتالوج');
 const roles=new Map();for(const u of uses){if(u.kind==='internal'){if(!roles.has(u.path))roles.set(u.path,[]);roles.get(u.path).push(u)}}
 const paths=all?Object.keys(media):[...roles.keys()].filter(x=>Object.hasOwn(media,x));
 const checked=new Map();let total=0;for(const path of paths){
  const a=media[path];if(!safePath(path)||!a||typeof a!=='object'||typeof a.name!=='string'||a.name.length>255||typeof a.mime!=='string'||!a.blob)throw Error('مسار ملف أو سجل ملف غير صالح: '+path);
  total+=a.blob.size;if(total>PropertyMedia.MAX_WORKSPACE)throw Error('تجاوز مخزون الملفات المحلية 96 MiB');
  setProgress('فحص الملف '+(checked.size+1)+' من '+paths.length);
  const x=await PropertyMedia.inspect(a.blob,{path,mime:a.mime,expectedHash:a.sha256||'',git:!all});
  if(a.size!==undefined&&a.size!==x.size)throw Error('حجم الملف غير مطابق: '+path);
  for(const u of roles.get(path)||[]){if(!PropertyMedia.matchesPurpose(x.mime,u.role)||u.mime&&u.mime!==x.mime)throw Error('نوع الملف لا يطابق الغرض أو التصنيف: '+u.label);if(u.sizeOrigin==='measured'&&u.sizeBytes!==x.size)throw Error('حجم المرفق المقاس لا يطابق الملف: '+u.label);if(u.variantSource&&(u.width!==x.width||u.height!==x.height))throw Error('أبعاد النسخة الخفيفة لا تطابق الملف: '+u.label)}
  if(!all&&!c.isDemo)await rejectDemoBlob(a.blob,x.sha256);
  checked.set(path,x);
 }return checked;
}

const VAULT_ITER=310000;
async function derive(pass,salt){let k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:VAULT_ITER,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
const vaultAAD=target=>new TextEncoder().encode('property-admin-vault-v2|'+target+'|PBKDF2-SHA256|'+VAULT_ITER);
function vaultBytes(x,min,max=min){
 if(typeof x!=='string'||x.length>Math.ceil(max/3)*4||x.length%4||!/^[A-Za-z0-9+/]+={0,2}$/.test(x))throw Error('محتوى المفتاح المحفوظ غير سليم');
 const bytes=Uint8Array.from(atob(x),c=>c.charCodeAt(0));
 if(bytes.length<min||bytes.length>max||base64(bytes)!==x)throw Error('محتوى المفتاح المحفوظ غير سليم');return bytes;
}
async function sealVault(pass,value,target){
 if(!crypto.subtle)throw Error('التشفير يتطلب HTTPS أو localhost');
 if(!value||value.length>1024||pass.length<12||pass.length>512||!target)throw Error('عبارة المرور يجب أن تكون 12–512 محرفاً والمفتاح والوجهة صالحين');
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),key=await derive(pass,salt),cipher=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:vaultAAD(target),tagLength:128},key,new TextEncoder().encode(value)));
 return {version:2,kdf:'PBKDF2-SHA256',iterations:VAULT_ITER,cipherAlg:'AES-GCM-256',target,salt:base64(salt),iv:base64(iv),cipher:base64(cipher)};
}
async function vaultSave(){
 requireConnection();const field=$('#passphrase'),pass=field?.value||'';if(state.vault?.target&&state.vault.target!==here()&&!confirm('استبدال الخزنة القديمة بمفتاح الوجهة الحالية؟ لا يُلغى المفتاح القديم في GitHub.'))return;
 const sealed=await sealVault(pass,token,here()),candidate={...structuredClone(state),vault:sealed};
 if(!await persist(candidate))throw Error('تعذر تأكيد حفظ المفتاح المشفّر');
 state.vault=sealed;if(field)field.value='';render();toast('تم حفظ المفتاح مشفراً لهذه الوجهة');
}
async function vaultOpen(){
 if(!state.vault)throw Error('لا يوجد مفتاح محفوظ');const p=safeProfile(state.profile);if(!p.owner||!p.repo)throw Error('حدد وجهة GitHub أولاً');
 const field=$('#passphrase'),pass=field?.value||'',v=state.vault,legacy=v.version===undefined;
 let value;
 try{
  if(pass.length>512||!pass)throw Error('pass');
  if(!legacy&&(v.version!==2||v.kdf!=='PBKDF2-SHA256'||v.iterations!==VAULT_ITER||v.cipherAlg!=='AES-GCM-256'||v.target!==here()))throw Error('parameters');
  const salt=vaultBytes(v.salt,16),iv=vaultBytes(v.iv,12),cipher=vaultBytes(v.cipher,17,4112);
  const k=await derive(pass,salt),algo=legacy?{name:'AES-GCM',iv}:{name:'AES-GCM',iv,additionalData:vaultAAD(v.target),tagLength:128};
  const out=await crypto.subtle.decrypt(algo,k,cipher);
  value=new TextDecoder('utf-8',{fatal:true}).decode(out);if(!value||value.length>1024)throw Error('value');
 }catch{lockSession();throw Error('عبارة المرور غير صحيحة أو لا يمكن فتح المفتاح لهذه الوجهة')}
 if(legacy){
  if(!confirm('الخزنة السابقة غير مرتبطة بمستودع. هل تؤكد أنها مخصصة للوجهة '+here()+' وتريد ترقية تشفيرها محلياً؟')){lockSession();return}
  const sealed=await sealVault(pass,value,here()),candidate={...structuredClone(state),vault:sealed};
  if(!await persist(candidate)){lockSession();throw Error('تعذر تأكيد ترقية الخزنة؛ بقيت النسخة القديمة محفوظة')}
  state.vault=sealed;
 }
 token=value;lastActivity=Date.now();if(field)field.value='';render();toast('تم فتح المفتاح للجلسة');
}
function downloadBlob(name,blob){let link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),4000)}
function download(name,data){downloadBlob(name,new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))}
const BACKUP_MAGIC=new TextEncoder().encode('UAE-PROPERTY-WORKSPACE-V2\n'),MAX_MANIFEST=8*PropertyMedia.MiB,MAX_LEGACY=136*PropertyMedia.MiB;
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x), SHA256=/^[0-9a-f]{64}$/, SHA1=/^[0-9a-f]{40}$/i;
function safeProfile(p){const v=obj(p)?p:{},owner=typeof v.owner==='string'?v.owner:'',repo=typeof v.repo==='string'?v.repo:'',branch=typeof v.branch==='string'?v.branch:'main';if(!owner||!repo){if(owner&&!/^[a-zA-Z0-9-]{1,100}$/.test(owner)||repo&&!/^[a-zA-Z0-9_.-]{1,100}$/.test(repo))throw Error('وجهة النسخة الاحتياطية غير صالحة');if(!/^[a-zA-Z0-9._/-]{1,200}$/.test(branch)||branch.includes('..')||branch.includes('//')||branch.startsWith('/')||branch.endsWith('/'))throw Error('فرع النسخة غير صالح');return {owner,repo,branch}}if(!/^[a-zA-Z0-9-]{1,100}$/.test(owner)||!/^[a-zA-Z0-9_.-]{1,100}$/.test(repo)||repo==='.'||repo==='..'||!/^[a-zA-Z0-9._/-]{1,200}$/.test(branch)||branch.includes('..')||branch.includes('//')||branch.startsWith('/')||branch.endsWith('/'))throw Error('وجهة النسخة الاحتياطية غير صالحة');return {owner,repo,branch}}
const profileTarget=p=>p.owner&&p.repo?p.owner+'/'+p.repo+'@'+p.branch:'';
const sameRepo=(a,b)=>a?.owner?.toLowerCase()===b?.owner?.toLowerCase()&&a?.repo?.toLowerCase()===b?.repo?.toLowerCase();
const profileRaw=p=>p.owner&&p.repo?'https://raw.githubusercontent.com/'+encodeURIComponent(p.owner)+'/'+encodeURIComponent(p.repo)+'/'+p.branch.split('/').map(encodeURIComponent).join('/')+'/':'';
function checkNoSecrets(input){
 const blocked=/^(?:__proto__|constructor|prototype|token|pat|github[_-]?token|vault|passphrase|password|authorization|secret|api[_-]?key|credential[s]?)$/i;
 const values=[input];let count=0;while(values.length){if(++count>2000000)throw Error('محتوى النسخة كبير جداً');const v=values.pop();if(typeof v==='string'){if(/(?:github_pat_[A-Za-z0-9_]{20,}|gh[pousr]_[A-Za-z0-9]{20,})/.test(v)||token&&token.length>=8&&v.includes(token))throw Error('يحتوي النص على اعتماد محتمل؛ أزله قبل التصدير أو الاستيراد')}else if(v&&typeof v==='object')for(const [k,x] of Object.entries(v)){if(blocked.test(k))throw Error('حقل غير آمن في محتوى النسخة: '+k);values.push(x)}}
}
function verifyCatalogForBackup(c,base){if(!catalogShape(c))throw Error('صيغة ملف غير متوافقة: '+PropertySchema.message(PropertySchema.checkCatalog(c,'workspace'))[0]);checkNoSecrets(c);if(mediaUsages(c,base).some(x=>x.kind==='invalid'))throw Error('مسار ملف غير صالح في الكتالوج');return c}
function safeRefList(v){if(v===undefined)return [];if(!Array.isArray(v)||v.length>100000||v.some(x=>!safePath(x)))throw Error('قائمة مراجع الوسائط غير صالحة');return [...new Set(v)]}
function validateUnpublish(v){if(v===undefined)return [];if(!Array.isArray(v)||v.length>2000||v.some(x=>typeof x!=='string'||!/^[a-zA-Z0-9_-]{1,128}$/.test(x))||new Set(v).size!==v.length)throw Error('قائمة الإخفاء غير صالحة');return [...v]}
function backupProfile(snapshot){const target=snapshot.restoredBase?.target||snapshot.bound;if(target){const m=/^([^/]+)\/([^@]+)@(.+)$/.exec(target);if(!m)throw Error('مرجع النسخة غير صالح');return safeProfile({owner:m[1],repo:m[2],branch:m[3]})}return safeProfile(snapshot.profile)}
function backupBase(snapshot){
 const p=backupProfile(snapshot);let base=snapshot.restoredBase||{target:snapshot.bound,head:snapshot.head,remotePaths:arr(snapshot.remotePaths).filter(safePath),oldRefs:arr(snapshot.oldRefs).filter(safePath),lastPublish:snapshot.lastPublish,attempt:snapshot.publishAttempt||null};
 return validatedBase(base,p);
}
function validatedBase(b,p){
 if(!obj(b))b={};const target=typeof b.target==='string'&&b.target?b.target:profileTarget(p),head=typeof b.head==='string'?b.head:'';
 if(target&&target!==profileTarget(p)||head&&!SHA1.test(head)||head&&!target)throw Error('مرجع Git في النسخة غير صالح أو لا يطابق الوجهة');
 let attempt=null;if(b.attempt!==null&&b.attempt!==undefined){const a=b.attempt;if(!obj(a)||!SHA1.test(a.sha||'')||!SHA1.test(a.base||'')||a.base!==head||typeof a.revision!=='string'||typeof a.publishedAt!=='string')throw Error('سجل النشر المعلق في النسخة غير صالح');attempt={target,sha:a.sha,base:a.base,revision:a.revision,publishedAt:a.publishedAt};
  if(a.target!==undefined&&a.target!==target)throw Error('وجهة محاولة النشر غير متطابقة');
  if(a.operationId!==undefined||a.candidateWire!==undefined||a.candidateHash!==undefined){
   if(typeof a.operationId!=='string'||!/^op-[A-Za-z0-9_-]{1,80}$/.test(a.operationId)||typeof a.candidateWire!=='string'||new TextEncoder().encode(a.candidateWire).length>750000||!SHA256.test(a.candidateHash||''))throw Error('سجل النشر المعلق غير مكتمل');
   let c;try{c=JSON.parse(a.candidateWire)}catch{throw Error('نص كتالوج العملية غير صالح')}
   if(!PropertySchema.checkCatalog(c).ok||c.revision!==a.revision||c.publishedAt!==a.publishedAt)throw Error('كتالوج العملية غير متطابق');checkNoSecrets(c);
   attempt={...attempt,operationId:a.operationId,candidateWire:a.candidateWire,candidateHash:a.candidateHash,staged:safeRefList(a.staged),refs:safeRefList(a.refs),paths:safeRefList(arr(a.paths).filter(safePath))};
  }}
 return {target,head,remotePaths:safeRefList(b.remotePaths),oldRefs:safeRefList(b.oldRefs),lastPublish:typeof b.lastPublish==='string'?b.lastPublish:'',attempt};
}
function exportJSON(){const catalog=verifyCatalogForBackup(clone(state.catalog),rawBase());download('property-workspace-'+new Date().toISOString().slice(0,10)+'.json',{kind:'property-workspace-v1',catalog,profile:safeProfile(state.profile),unpublish:validateUnpublish(state.unpublish)});toast('نسخة JSON للبيانات فقط؛ لا تتضمن الملفات المعلقة أو المفتاح')}
async function createFullBackup(snapshot=state){
 const s=structuredClone(snapshot),profile=backupProfile(s),base=backupBase(s);
 if(base.attempt?.candidateHash&&await PropertyMedia.hash(new TextEncoder().encode(base.attempt.candidateWire))!==base.attempt.candidateHash)throw Error('بصمة كتالوج العملية غير مطابقة');
 const c=verifyCatalogForBackup(s.catalog,profileRaw(profile)),checked=await inspectStaged(c,s.media,profileRaw(profile),true);
 const media=[...checked.entries()].sort(([a],[b])=>a<b?-1:a>b?1:0).map(([path,x])=>({path,name:s.media[path].name,mime:x.mime,size:x.size,sha256:x.sha256}));
 if(media.length>10000)throw Error('عدد الملفات يتجاوز حد 10,000 في النسخة');
 const manifest={kind:'property-workspace-binary-v2',version:2,createdAt:new Date().toISOString(),catalog:c,profile,base,dirty:!!s.dirty,migration:validateMigration(s.migration,c),unpublish:validateUnpublish(s.unpublish),media};
 return encodeBackup(manifest,media.map(x=>s.media[x.path].blob));
}
async function encodeBackup(manifest,blobs){
 checkNoSecrets(manifest);
 const encoded=new TextEncoder().encode(JSON.stringify(manifest));if(encoded.length>MAX_MANIFEST)throw Error('تجاوز حجم بيانات النسخة حد 8 MiB');
 const len=new Uint8Array(4);new DataView(len.buffer).setUint32(0,encoded.length);
 const hash=await PropertyMedia.hash(encoded);
 return new Blob([BACKUP_MAGIC,len,encoded,hash,...blobs],{type:'application/octet-stream'});
}
async function backupFull(){const blob=await createFullBackup();downloadBlob('property-full-backup-'+new Date().toISOString().slice(0,10)+'.uaeproperty',blob);toast('نسخة محلية غير مشفرة، تشمل ملفات الجهاز ولا تشمل المفتاح أو نسخ ملفات GitHub البعيدة')}
const utf8=b=>new TextDecoder('utf-8',{fatal:true}).decode(b);
function strictBase64(x){if(typeof x!=='string'||!x.length||x.length>Math.ceil(PropertyMedia.MAX_FILE/3)*4||x.length%4||/[^A-Za-z0-9+/=]/.test(x))throw Error('ترميز ملف النسخة غير صالح');const pad=x.endsWith('==')?2:x.endsWith('=')?1:0,first=x.indexOf('=');if(first!==-1&&first!==x.length-pad||pad&&first===-1)throw Error('ترميز ملف النسخة غير صالح');const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';if(pad===2&&(alphabet.indexOf(x[x.length-3])&15)||pad===1&&(alphabet.indexOf(x[x.length-2])&3))throw Error('ترميز ملف النسخة غير قياسي');let bin=atob(x),bytes=new Uint8Array(bin.length);if(bin.length>PropertyMedia.MAX_FILE)throw Error('حد الملف 20 MiB');for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);return bytes}
async function parseBackup(file){
 if(!file||file.size<1||file.size>MAX_LEGACY)throw Error('ملف الاستيراد كبير جداً أو فارغ');
 let prefix=new Uint8Array(await file.slice(0,BACKUP_MAGIC.length).arrayBuffer()),bin=prefix.length===BACKUP_MAGIC.length&&BACKUP_MAGIC.every((v,i)=>prefix[i]===v);
 let catalog,profile,base,media=Object.create(null),format,localBytes=0,migration=null,published=null,unpublish=[];
 if(bin){
   let pos=BACKUP_MAGIC.length;const sizeBytes=await file.slice(pos,pos+4).arrayBuffer();if(sizeBytes.byteLength!==4)throw Error('رأس النسخة ناقص');const length=new DataView(sizeBytes).getUint32(0);pos+=4;
   if(!length||length>MAX_MANIFEST||pos+length+64>file.size||file.size>BACKUP_MAGIC.length+4+MAX_MANIFEST+64+PropertyMedia.MAX_WORKSPACE)throw Error('حجم بيان النسخة غير صالح');
   const bytes=new Uint8Array(await file.slice(pos,pos+length).arrayBuffer());pos+=length;const digest=await file.slice(pos,pos+64).text();pos+=64;
   if(!SHA256.test(digest)||digest!==await PropertyMedia.hash(bytes))throw Error('بصمة بيان النسخة غير مطابقة');
   const m=JSON.parse(utf8(bytes));const isPublished=m?.kind==='property-published-snapshot-v1'&&m.version===1;
   if(!obj(m)||(!isPublished&&(m.kind!=='property-workspace-binary-v2'||m.version!==2))||!Array.isArray(m.media)||m.media.length>10000)throw Error('صيغة بيان النسخة غير متوافقة');
   checkNoSecrets(m);profile=safeProfile(m.profile);base=validatedBase(m.base,profile);catalog=verifyCatalogForBackup(m.catalog,profileRaw(profile));migration=validateMigration(m.migration,catalog);unpublish=validateUnpublish(m.unpublish);format='نسخة كاملة مع بصمات';
   if(isPublished){
     const wire=new TextEncoder().encode(m.catalogWire||'');
     if(!base.head||!base.target||base.attempt||migration||typeof m.catalogWire!=='string'||wire.length>750000||!SHA1.test(m.catalogGitSha||'')||await PropertyMedia.gitHash(wire)!==m.catalogGitSha||JSON.stringify(JSON.parse(m.catalogWire))!==JSON.stringify(catalog)||!PropertySchema.checkCatalog(catalog).ok)throw Error('نسخة الكتالوج المنشور غير متطابقة');
     if(m.catalogPath!==PropertySchema.catalogFile(catalog.schemaVersion))throw Error('مسار الكتالوج المنشور غير متطابق');
     const expected=[...collectRefs(catalog,profileRaw(profile))].sort(),actual=m.media.map(a=>a.path).sort();
     if(JSON.stringify(expected)!==JSON.stringify(actual)||m.media.some(a=>!SHA1.test(a.gitSha||'')))throw Error('جرد ملفات النسخة المنشورة ناقص أو غير متطابق');
     published=m;format='لقطة منشورة مع ملفات Git الداخلية وبصماتها (لا تشمل روابط خارجية)';
   }
   const seen=new Set();for(const a of m.media){
     if(!obj(a)||!safePath(a.path)||seen.has(a.path)||typeof a.name!=='string'||a.name.length>255||typeof a.mime!=='string'||!SHA256.test(a.sha256||'')||!Number.isSafeInteger(a.size)||a.size<1||a.size>PropertyMedia.MAX_FILE||pos+a.size>file.size)throw Error('سجل ملف ناقص أو غير صالح في البيان');
     seen.add(a.path);localBytes+=a.size;if(localBytes>PropertyMedia.MAX_WORKSPACE)throw Error('تجاوز حجم الوسائط في النسخة 96 MiB');
     const blob=file.slice(pos,pos+a.size,a.mime);pos+=a.size;media[a.path]={blob,mime:a.mime,name:a.name,sha256:a.sha256,size:a.size};
   }if(pos!==file.size)throw Error('حجم النسخة لا يطابق البيان؛ يوجد جزء ناقص أو زائد');
 }else{
   const d=JSON.parse(await file.text());if(!obj(d)||d.kind&&d.kind!=='property-workspace-v1')throw Error('صيغة ملف غير متوافقة');const wrapper=obj(d.catalog);unpublish=validateUnpublish(wrapper?d.unpublish:undefined);
   profile=safeProfile(wrapper&&d.profile?d.profile:state.profile);catalog=verifyCatalogForBackup(wrapper?d.catalog:d,profileRaw(profile));base=validatedBase({target:profileTarget(profile)},profile);format='JSON قديم دون بيان بصمات';
   if(wrapper&&d.media!==undefined&&!obj(d.media))throw Error('وسائط النسخة غير صالحة');
   let entries=wrapper?Object.entries(d.media||{}):[];if(entries.length>10000)throw Error('عدد الملفات يتجاوز الحد');
   for(const [path,a] of entries){if(!obj(a)||!safePath(path)||typeof a.name!=='string'||a.name.length>255||typeof a.mime!=='string')throw Error('مسار ملف غير صالح');checkNoSecrets({name:a.name,mime:a.mime});const bytes=strictBase64(a.data);localBytes+=bytes.length;if(localBytes>PropertyMedia.MAX_WORKSPACE)throw Error('تجاوز حجم الوسائط في النسخة 96 MiB');media[path]={blob:new Blob([bytes],{type:a.mime}),mime:a.mime,name:a.name};}
 }
 const checked=await inspectStaged(catalog,media,profileRaw(profile),true);
 if(published)for(const a of published.media)if(await PropertyMedia.gitHash(new Uint8Array(await media[a.path].blob.arrayBuffer()))!==a.gitSha)throw Error('بصمة Git للوسيط غير متطابقة: '+a.path);
 for(const [path,x] of checked){media[path].size=x.size;media[path].sha256=x.sha256;media[path].mime=x.mime}
 if(base.attempt?.candidateHash&&await PropertyMedia.hash(new TextEncoder().encode(base.attempt.candidateWire))!==base.attempt.candidateHash)throw Error('بصمة كتالوج العملية غير مطابقة');
 const unresolved=[...collectRefs(catalog,profileRaw(profile))].filter(path=>!Object.hasOwn(media,path)&&!base.remotePaths.includes(path)&&!(catalog.isDemo&&/^media\/demo\//.test(path)));
 return {catalog,profile,base,media,format,localBytes,unresolved,migration,unpublish};
}
async function importFile(file){
 if(startupBlocked)throw Error('مساحة العمل غير مقروءة؛ استعد فقط إلى مساحة مستقلة');
 if(!file)return;if(state.publishAttempt||state.restoredBase?.attempt)throw Error('تحقق من النشر السابق أولاً');
 const d=await parseBackup(file);
 if(d.catalog.schemaVersion!==2||d.catalog.isDemo===true||d.migration?.phase==='awaiting-target')throw Error('استورد نسخة احتياطية حقيقية بصيغة V2 مرتبطة أو جديدة فقط.');
 let msg='معاينة الاستعادة: '+d.format+'\n'+d.catalog.projects.length+' مشروع · '+Object.keys(d.media).length+' ملف محلي ('+(d.localBytes/PropertyMedia.MiB).toFixed(2)+' MiB)\nالوجهة: '+(profileTarget(d.profile)||'غير محددة')+'\n'+(d.base.head?'آخر HEAD محفوظ: '+d.base.head.slice(0,8)+'\n':'لا يوجد HEAD موثق في النسخة.\n')+(d.unresolved.length?'مراجع غير موجودة في النسخة أو جردها: '+d.unresolved.length+'؛ يلزم التحقق من توفرها قبل النشر.\n':'')+'ستُحفظ نسخة رجوع محلية قبل الاستبدال ويُقفل المفتاح. لن يُكتب شيء إلى GitHub. هل تستعيد؟';
 if(!confirm(msg))return;
 const previous=structuredClone(state),candidate={...structuredClone(state),catalog:normalize(d.catalog),media:d.media,profile:d.profile,head:'',bound:'',remotePaths:[],oldRefs:[],lastPublish:d.base.lastPublish,dirty:true,vault:null,publishAttempt:null,restoredBase:d.base,hasRestorePoint:true,migration:d.migration,publishedBase:null,unpublish:d.unpublish||[],rawStatus:null};
 if(!await persist(candidate,previous))throw Error('لم يتأكد حفظ الاستعادة؛ لم تتغير مساحة العمل الأصلية.');
 Object.assign(state,candidate);token='';screen='projects';editing=null;render();toast('تم الاستيراد وحُفظ على الهاتف؛ تحقق من وجهة GitHub قبل أي نشر');
}
async function restorePrevious(){
 if(state.publishAttempt||state.restoredBase?.attempt)throw Error('تحقق من النشر السابق أولاً');if(!db)throw Error('التخزين المحلي غير متاح');
 const old=await readDB('pre-restore-v2');if(!old||!catalogShape(old.catalog))throw Error('لا توجد نسخة رجوع صالحة');
 if(!confirm('العودة إلى مساحة العمل السابقة؟ ستبقى مساحة العمل الحالية كنقطة رجوع. لا يتغير GitHub.'))return;
 const candidate={publishedBase:null,unpublish:[],rawStatus:null,...old,hasRestorePoint:true},previous=structuredClone(state);if(!await persist(candidate,previous))throw Error('لم يتأكد حفظ نسخة الرجوع؛ بقيت المساحة الأصلية');
 Object.assign(state,candidate);token='';screen='projects';editing=null;render();toast('تم الرجوع محلياً؛ تحقق من HEAD قبل النشر')
}
async function verifyRestoredTarget(){
 requireConnection();destinationGate();const b=state.restoredBase;if(!b)throw Error('لا توجد استعادة تحتاج ربطاً');if(b.target&&b.target!==here())throw Error('وجهة الاستعادة مختلفة؛ عد إلى '+b.target);
 if(b.attempt)return reconcileRestoredAttempt();
 const repo=await api(apiRoot());if(repo.private!==false)throw Error('المستودع خاص');
 const sha=(await ref()).object.sha;if(b.head&&sha!==b.head)throw Error('تعارض نسخة الاستعادة مع HEAD الحالي؛ لم يُستبدل المحتوى المحلي. يلزم دمج آمن.');
 const commit=await api(apiRoot()+'/git/commits/'+sha),tree=await api(apiRoot()+'/git/trees/'+commit.tree.sha+'?recursive=1');if(tree.truncated||!Array.isArray(tree.tree))throw Error('جرد ملفات GitHub غير كامل');
 if(state.catalog.schemaVersion===2&&tree.tree.some(x=>x.path==='catalog.json'))throw Error('وجهة V2 تحتوي ملف V1');const starter=tree.tree.length>0&&tree.tree.every(node=>node.type==='blob'&&/^([.]gitignore|[.]nojekyll|[.]gitattributes|README(\.md|\.txt)?|LICENSE(\.md|\.txt)?)$/i.test(node.path));
 const c=starter?{schemaVersion:2,format:'uae-property-catalog-v2',currency:'AED',revision:'',publishedAt:'',isDemo:false,settings:clone(blankSettings),projects:[]}:await readPinnedCatalog(apiRoot(),sha,catalogPath(),state.catalog.schemaVersion);
 if(c.isDemo===true)throw Error('هذا المستودع يحتوي بيانات مثال. اختر مستودع الكتالوج الفارغ الخاص بك.');
 if(!confirm('الوجهة: '+here()+' · HEAD '+sha.slice(0,8)+'\nGitHub: '+c.projects.length+' مشروع؛ المستعاد محلياً: '+state.catalog.projects.length+' مشروع. '+(!b.head?'هذه نسخة بلا HEAD سابق؛ اعتمادها قد يستبدل محتوى GitHub عند النشر لاحقاً. ':'')+'هل تربط مساحة العمل الحالية دون سحب واستبدال بياناتها؟'))return;
 if((await ref()).object.sha!==sha)throw Error('تغير HEAD أثناء التحقق؛ أعد المحاولة');
 const candidate={...structuredClone(state),head:sha,bound:here(),remotePaths:tree.tree.filter(x=>x.type==='blob').map(x=>x.path),oldRefs:[...collectRefs(c)],restoredBase:null,dirty:true,publishedBase:makePublishedBase(c,sha,here()),rawStatus:null};
 if(!await persist(candidate))throw Error('لم يتأكد حفظ الوجهة؛ لا يمكن النشر');Object.assign(state,candidate);render();toast('تم ربط الاستعادة دون استبدال محتواها؛ راجع كل تغيير قبل النشر')
}

// A published snapshot contains exact catalog bytes and every same-source
// referenced media blob at one pinned commit. External URLs are never fetched.
async function createPublishedArchive(){
 requireConnection();
 if(state.migration?.phase==='awaiting-target')throw Error('اربط المصدر المنشور أولاً؛ هذه النسخة للمحتوى المنشور لا للمسودات');
 const profile=safeProfile(state.profile),root=apiRoot(),baseURL=profileRaw(profile),path=catalogPath(),head=(await ref()).object.sha;
 if(!SHA1.test(head||'')||!path)throw Error('مرجع النسخة المنشورة غير صالح');
 const repo=await api(root);if(repo.private!==false)throw Error('المستودع خاص');
 const tree=await pinnedTree(root,head),entry=tree.get(path);
 if(entry?.type!=='blob'||!SHA1.test(entry.sha||'')||entry.mode&&entry.mode!=='100644'&&entry.mode!=='100755')throw Error('ملف الكتالوج غير موجود في HEAD');
 const f=await api(root+'/contents/'+path+'?ref='+encodeURIComponent(head));
 if(f.encoding!=='base64'||!f.content)throw Error('تعذر قراءة الكتالوج المنشور');
 const bytes=strictBase64(f.content.replace(/\s/g,''));
 if(bytes.length>750000||await PropertyMedia.gitHash(bytes)!==entry.sha)throw Error('حجم أو بصمة الكتالوج لا تطابق Git');
 const wire=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes),catalog=JSON.parse(wire),checked=PropertySchema.checkCatalog(catalog);
 if(!checked.ok||catalog.schemaVersion!==state.catalog.schemaVersion)throw Error('مخطط الكتالوج المنشور غير متوافق');
 checkNoSecrets(catalog);
 const refs=mediaUsages(catalog,baseURL);
 if(refs.some(a=>a.kind==='invalid'))throw Error('مرجع غير صالح في الكتالوج المنشور');
 const paths=[...collectRefs(catalog,baseURL)].sort();
 if(paths.length>10000)throw Error('عدد الملفات المنشورة يتجاوز حد اللقطة');
 let total=0;const media=[],blobs=[];
 // Preflight exact tree size where supplied; do not make a misleading partial archive.
 for(const path of paths){
   const n=tree.get(path);if(n?.type!=='blob'||!SHA1.test(n.sha||'')||n.mode&&n.mode!=='100644'&&n.mode!=='100755')throw Error('ملف منشور مفقود أو غير صالح: '+path);
   if(Number.isSafeInteger(n.size)&&(n.size<1||n.size>PropertyMedia.MAX_FILE))throw Error('ملف يتجاوز حد اللقطة: '+path);
 }
 if(paths.reduce((sum,p)=>sum+(Number.isSafeInteger(tree.get(p).size)?tree.get(p).size:0),0)>PropertyMedia.MAX_WORKSPACE)throw Error('مجموع الملفات يتجاوز 96 MiB؛ لا تُنشأ لقطة ناقصة');
 for(const path of paths){
   const n=tree.get(path);setProgress('نسخ ملف منشور '+(media.length+1)+' من '+paths.length+' · '+path);
   const b=await api(root+'/git/blobs/'+n.sha);
   if(b.encoding!=='base64'||typeof b.content!=='string'||b.sha!==n.sha)throw Error('رد Git للملف غير مطابق: '+path);
   const data=strictBase64(b.content.replace(/\s/g,''));
   if(await PropertyMedia.gitHash(data)!==n.sha||Number.isSafeInteger(n.size)&&n.size!==data.length)throw Error('بصمة ملف منشور غير مطابقة: '+path);
   total+=data.length;if(total>PropertyMedia.MAX_WORKSPACE)throw Error('مجموع الملفات يتجاوز 96 MiB؛ لا تُنشأ لقطة ناقصة');
   const info=await PropertyMedia.inspect(new Blob([data]),{path});
   for(const a of refs.filter(a=>a.kind==='internal'&&a.path===path))if(!PropertyMedia.matchesPurpose(info.mime,a.role)||a.mime&&a.mime!==info.mime)throw Error('غرض الملف المنشور غير متطابق: '+path);
   blobs.push(new Blob([data],{type:info.mime}));media.push({path,name:path.split('/').at(-1),mime:info.mime,size:data.length,sha256:info.sha256,gitSha:n.sha});
 }
 const manifest={kind:'property-published-snapshot-v1',version:1,createdAt:new Date().toISOString(),catalog,catalogWire:wire,catalogGitSha:entry.sha,catalogPath:path,profile,base:{target:profileTarget(profile),head,remotePaths:paths,oldRefs:paths,lastPublish:catalog.publishedAt||'',attempt:null},external:refs.filter(a=>a.kind==='external').map(a=>({field:a.label,url:a.value})),media};
 const blob=await encodeBackup(manifest,blobs);
 const verified=await parseBackup(blob);if(verified.base.head!==head||verified.localBytes!==total)throw Error('فشل تحقق اللقطة المكتملة');
 return {blob,head,count:paths.length,external:manifest.external.length};
}
async function backupPublished(){
 const a=await createPublishedArchive();
 downloadBlob('property-published-'+a.head.slice(0,8)+'.uaepublished',a.blob);
 setProgress('تم إعداد لقطة منشورة لـ '+a.count+' ملف داخلي عند '+a.head.slice(0,8)+' · '+a.external+' مرجع خارجي غير منسوخ. احفظها خارج التطبيق؛ غير مشفرة.');
}
function validateMigration(m,c){
 if(m===undefined||m===null)return null;
 if(!obj(m)||c.schemaVersion!==2||!['awaiting-target','bound'].includes(m.phase))throw Error('بيانات الترحيل غير صالحة');
 const sourceProfile=safeProfile(m.sourceProfile),sourceHead=m.sourceHead;
 if(!profileTarget(sourceProfile)||!SHA1.test(sourceHead||''))throw Error('مرجع مصدر الترحيل غير صالح');
 return {phase:m.phase,sourceProfile,sourceHead};
}
function migrationSource(){
 const sourceProfile=backupProfile(state),sourceHead=state.restoredBase?.head||state.head;
 if(!profileTarget(sourceProfile)||!SHA1.test(sourceHead||''))throw Error('اسحب نسخة V1 أولاً أو استعد نسخة كاملة ذات HEAD موثق قبل الترحيل');
 if(state.bound&&state.bound!==profileTarget(sourceProfile))throw Error('وجهة المصدر غير متسقة');
 return {sourceProfile,sourceHead};
}
async function migrationReview(){
 const profile=backupProfile(state),base=profileRaw(profile);
 verifyCatalogForBackup(state.catalog,base);
 const plan=PropertySchema.migrationPlan(state.catalog,base);
 if(!plan.ok)throw Error('تعذر الترحيل: '+PropertySchema.message(plan)[0]);
 const checked=await inspectStaged(state.catalog,state.media,base,true),knownPaths=new Set([...state.remotePaths,...(state.restoredBase?.remotePaths||[])]);
 const report={kind:'property-migration-report',sourceVersion:plan.sourceVersion,targetVersion:2,source:profileTarget(profile),sourceHead:state.restoredBase?.head||state.head||'',mappings:plan.mappings,refs:plan.refs.map(r=>({...r,availability:r.kind==='external'?'external-not-verified':checked.has(r.path)?'local-validated':knownPaths.has(r.path)?'source-inventory-only':'missing-or-unknown'})),unknown:plan.unknown,extraFieldsRetainedLocally:plan.extraFields,warnings:plan.warnings,localMedia:[...checked].map(([path,x])=>({path,size:x.size,sha256:x.sha256})),pendingAttempt:!!(state.publishAttempt||state.restoredBase?.attempt)};
 checkNoSecrets(report);return {plan,report};
}
async function previewMigration(){
 const {report}=await migrationReview();download('property-migration-dry-run.json',report);
 setProgress('تقرير محلي: '+report.mappings.length+' معرّف · '+report.refs.length+' مرجع · '+report.unknown.length+' حقل غير موثق. لم تتغير البيانات.');
}
async function applyMigration(){
 if(state.catalog.schemaVersion!==1)throw Error('تم الترحيل مسبقاً؛ لا حاجة لإعادته');
 if(state.publishAttempt||state.restoredBase?.attempt)throw Error('تحقق من النشر السابق أولاً');
 const {sourceProfile,sourceHead}=migrationSource(),{plan,report}=await migrationReview();
 if(report.warnings.some(w=>w.code==='INVALID_MEDIA'))throw Error('أصلح مراجع الوسائط غير الصالحة');
 if(!confirm('ترحيل محلي فقط: '+report.mappings.length+' معرّف، '+report.refs.length+' مرجع، '+report.unknown.length+' حقل غير موثق. الحقول غير المعروفة تبقى محلياً؛ لا يتم تخمينها. جهّز مستودعاً جديداً بعد ذلك. هل تتابع؟'))return;
 const prev=structuredClone(state),backup=await createFullBackup(prev),verified=await parseBackup(backup);
 if(JSON.stringify(verified.catalog)!==JSON.stringify(prev.catalog)||verified.base.head!==sourceHead||Object.keys(verified.media).length!==Object.keys(prev.media).length)throw Error('تعذر التحقق من نسخة ما قبل الترحيل');
 downloadBlob('property-before-v2.uaeproperty',backup);
 const candidate={...prev,catalog:plan.candidate,profile:{owner:sourceProfile.owner,repo:'',branch:'v2-catalog'},head:'',bound:'',remotePaths:[],oldRefs:[],vault:null,publishAttempt:null,restoredBase:null,dirty:true,hasRestorePoint:true,storageVersion:2,migration:{phase:'awaiting-target',sourceProfile,sourceHead},publishedBase:null,unpublish:[],rawStatus:null};
 if(!await persist(candidate,prev))throw Error('لم يتأكد حفظ الترحيل؛ بقيت النسخة الأصلية');
 Object.assign(state,candidate);token='';screen='connect';render();toast('تم الترحيل محلياً. احفظ النسخة السابقة خارج التطبيق واربط المستودع الجديد.');
}
async function bindMigrationTarget(){
 requireConnection();const m=validateMigration(state.migration,state.catalog);
 if(!m||m.phase!=='awaiting-target')throw Error('لا يوجد ترحيل معلق');
 if(state.publishAttempt||state.restoredBase?.attempt||state.restoredBase?.head)throw Error('تحقق من سجل الاستعادة أولاً');
 if(state.profile.branch!=='v2-catalog'||sameRepo(m.sourceProfile,state.profile))throw Error('اختر مستودعاً مختلفاً عن V1 وفرع v2-catalog');
 if(!await persist())throw Error('تعذر حفظ المسودة قبل الربط');
 const repo=await api(apiRoot());if(repo.private!==false)throw Error('وجهة V2 يجب أن تكون عامة');
 const sha=(await ref()).object.sha;if(!SHA1.test(sha||''))throw Error('HEAD غير صالح');
 const dest=await pinnedTree(apiRoot(),sha);
 if(dest.has('catalog.json')||dest.has('catalog-v2.json'))throw Error('الوجهة ليست فارغة من الكتالوجات؛ أوقف الربط لتجنب الكتابة فوق نسخة موجودة');
 const source=await pinnedTree(repoRoot(m.sourceProfile),m.sourceHead,false);
 const sourceBase=profileRaw(m.sourceProfile),checked=await inspectStaged(state.catalog,state.media,sourceBase,true);
 const usage=mediaUsages(state.catalog,sourceBase),paths=new Set(usage.filter(x=>x.kind==='internal').map(x=>x.path));
 const missing=[];
 for(const a of usage){if(a.kind==='invalid')throw Error('مرجع غير صالح: '+a.label);if(a.kind==='internal'&&a.value!==a.path){const old=source.get(a.path);if(old?.type!=='blob'||!SHA1.test(old.sha||'')||old.mode&&!['100644','100755'].includes(old.mode)||checked.has(a.path)&&old.sha!==await PropertyMedia.gitHash(new Uint8Array(await state.media[a.path].blob.arrayBuffer())))missing.push(a.path+' (رابط مطلق قديم دون ملف مطابق في المصدر)');}}
 for(const path of paths){
   if(checked.has(path)){if(dest.has(path)&&(dest.get(path).type!=='blob'||dest.get(path).sha!==await PropertyMedia.gitHash(new Uint8Array(await state.media[path].blob.arrayBuffer()))))missing.push(path+' (تعارض مع الملف المحلي)');continue}
   const old=source.get(path),next=dest.get(path);
   if(old?.type!=='blob'||old.mode&&!['100644','100755'].includes(old.mode)||!SHA1.test(old.sha||'')||next?.type!=='blob'||next.mode&&!['100644','100755'].includes(next.mode)||next.sha!==old.sha)missing.push(path);
 }
 if(missing.length)throw Error('ملفات ناقصة أو غير مطابقة للمصدر ('+missing.length+'): '+missing.slice(0,8).join('، '));
 if(!confirm('وجهة V2: '+here()+' · '+sha.slice(0,8)+'\nتمت مطابقة '+paths.size+' مساراً داخلياً مع الملفات المحلية أو Git المصدر. الروابط الخارجية لا تُفحص. بعض الروابط المطلقة القديمة تبقى مرتبطة بمصدر V1. لا يتم نشر شيء الآن. هل تربط؟'))return;
 if((await ref()).object.sha!==sha)throw Error('تغير HEAD أثناء التحقق؛ أعد المحاولة');
 const candidate={...structuredClone(state),head:sha,bound:here(),remotePaths:[...dest].filter(([,n])=>n.type==='blob').map(([p])=>p).filter(safePath),oldRefs:[],restoredBase:null,migration:{...m,phase:'bound'},dirty:true,publishedBase:makePublishedBase(emptyPublished(state.catalog),sha,here()),unpublish:[],rawStatus:null};
 if(!await persist(candidate))throw Error('لم يتأكد حفظ الربط؛ لا يمكن النشر');
 Object.assign(state,candidate);render();toast('تم الربط للمعاينة؛ راجع الكتالوج قبل نشر V2.');
}

function previewCandidate(p){
 // Select only the requested draft for hypothetical preview, even if its older version is published.
 const raw=p?selectedPublic({...state,catalog:{...state.catalog,projects:[{...p,localStatus:'published'}]}}):rawPublic();
 return raw
}
function previewModel(p){
 const raw=previewCandidate(p),checked=PropertySchema.checkCatalog(raw);
 if(!checked.ok)return {ok:false,issues:reviewIssues(raw),catalog:null};
 const catalog=PropertySchema.projectPublic(raw);
 try{Object.assign(catalog,PropertySchema.nextPublication(baseOf()||catalog,'rev-preview-local'))}catch{return {ok:false,issues:[{path:'$',code:'PUBLICATION_SEQUENCE',message:'تعذر حساب إصدار المعاينة'}],catalog:null}}
 if(new TextEncoder().encode(JSON.stringify(catalog)).length>750000)return {ok:false,issues:[{path:'$',code:'SIZE',message:'الكتالوج يتجاوز حد 750,000 بايت'}],catalog:null};
 const images=[],seen=new Set();let total=0;
 // Only image references used by the displayed public projection; no PDFs, videos, unrelated media or vault.
 const add=key=>{if(typeof key!=='string'||seen.has(key))return;seen.add(key);const ref=mediaRef(key),b=ref.kind==='internal'?state.media[ref.path]?.blob:null;if(b&&/^image\/(jpeg|png|webp)$/.test(b.type)&&b.size>0&&b.size<=PropertyMedia.MAX_FILE&&total+b.size<=PropertyMedia.MAX_WORKSPACE){images.push({key,blob:b});total+=b.size}};
 add(catalog.settings.logo);add(catalog.settings.hero);for(const q of catalog.projects){for(const key of arr(q.gallery))add(key);for(const doc of arr(q.assets))if(doc.type==='layout'&&doc.mime?.startsWith('image/'))add(doc.url);for(const v of arr(q.galleryVariants)){add(v.small);add(v.medium)}}
 return {ok:true,catalog,images,base:rawBase(),issues:reviewIssues(raw)};
}
function closePreview(){const dialog=$('#dialog');if(dialog)dialog.hidden=true;if(previewFrame){previewFrame.remove?.();previewFrame=null;for(const el of $$('.layout,.mobile-nav'))el.inert=false;$('#dialog-body')?.classList?.remove('customer-dialog');$('#dialog-body')?.removeAttribute?.('aria-labelledby');}previewOpener?.focus?.();previewOpener=null}
function preview(batch=false){const p=batch?null:activeProject();if(!batch&&!p)return;showEditorIssues=true;const model=previewModel(p);
 if(!model.ok){if(p){editorTab('review');toast('لا يمكن عرض البيانات غير الصالحة؛ أصلح الحقول الموضحة.')}else toast('تعذر عرض الدفعة؛ راجع أخطاء البيانات أدناه.');return}
 closePreview();previewOpener=document.activeElement;
 const dialog=$('#dialog'),body=$('#dialog-body');dialog.hidden=false;body.classList?.add('customer-dialog');
 body.innerHTML='<div class="dialog-title"><div><h2 id="preview-title">'+(batch?'معاينة الدفعة قبل النشر':'معاينة مسودة المشروع')+'</h2><p class="mini muted">واجهة المستثمر قبل النشر</p></div><button class="cross" data-action="close-dialog" aria-label="إغلاق المعاينة">×</button></div><div class="notice warn" role="status">'+(model.issues.length?'يوجد '+model.issues.length+' بند يحتاج المراجعة قبل النشر. ':'')+'الاتصال والمشاركة معطّلان في المعاينة.</div><div class="preview-widths" aria-label="عرض المعاينة"><button class="btn light" data-preview-size="360" aria-pressed="false">360px</button><button class="btn light" data-preview-size="390" aria-pressed="true">390px</button><button class="btn light" data-preview-size="full" aria-pressed="false">عرض كامل</button></div><div id="preview-frame-host"></div><p class="mini muted">الأسعار والمحتوى كما أدخلتها في اللوحة. عُد إلى المحرّر لتعديلها.</p>';
 body.setAttribute('aria-labelledby','preview-title');for(const el of $$('.layout,.mobile-nav'))el.inert=true;const iframe=document.createElement('iframe');iframe.setAttribute('title','نفس واجهة العميل في إطار معزول');iframe.setAttribute('sandbox','allow-scripts');iframe.setAttribute('referrerpolicy','no-referrer');iframe.className='customer-frame phone390';iframe.src='./customer-preview.html';
 iframe.addEventListener('load',()=>{if(previewFrame!==iframe)return;iframe.contentWindow?.postMessage({type:'PROPERTY_ADMIN_PREVIEW_V1',catalog:model.catalog,base:model.base,images:model.images,theme:state.theme||null},'*')},{once:true});
 previewFrame=iframe;$('#preview-frame-host').append(iframe);body.querySelector?.('[data-action="close-dialog"]')?.focus?.()
}
function duplicateProject(orig){
 const q=clone(orig),um=new Map(),lm=new Map();delete q.localMediaReview;
 delete q.removeAfterPublish;q.id=id('prj');q.name+=' (نسخة)';q.localStatus='draft';q.localEditedAt=new Date().toISOString();q.updatedAt='';q.deliveryVerifiedAt='';
 for(const u of q.units){const old=u.id;u.id=id('u');um.set(old,u.id);for(const k of ['price','fees','availability','yield'])u[k+'VerifiedAt']='';for(const l of arr(u.plans)){const prior=l.id;l.id=id('p');lm.set(old+'|'+prior,l.id);for(const k of ['price','fees','plan'])l[k+'VerifiedAt']=''}}
 for(const a of arr(q.assets)){a.id=id('asset');if(a.unitId&&um.has(a.unitId))a.unitId=um.get(a.unitId)}
 for(const o of arr(q.offers)){const old=o.unitId;o.id=id('offer');if(o.planId&&lm.has(old+'|'+o.planId))o.planId=lm.get(old+'|'+o.planId);if(old&&um.has(old))o.unitId=um.get(old);o.verifiedAt='';o.enabled=false}
 return q
}
function invalidateOffers(p){for(const o of arr(p?.offers))o.verifiedAt=''}
function clearPlanVerification(l){l.planVerifiedAt=''}
function invalidateVerification(p,path,object,field,previous,val){
 if(previous===val||!p)return;
 if(path==='p.status'||path==='p.delivery'||path==='p.deliverySource'||path==='p.developer'||path==='p.name'){p.deliveryVerifiedAt='';if(path==='p.developer'||path==='p.name')for(const u of p.units){for(const k of ['price','fees','availability','yield'])u[k+'VerifiedAt']='';for(const l of u.plans)for(const k of ['price','fees','plan'])l[k+'VerifiedAt']=''}invalidateOffers(p)}
 let m=path.match(/^p\.units\.(\d+)\.(.*)$/);
 if(m){let u=p.units[+m[1]],what=m[2];
   if(['price','type','area','priceSource'].includes(what)){u.priceVerifiedAt='';u.feesVerifiedAt='';u.yieldVerifiedAt='';if(what==='type'||what==='area'){u.availabilityVerifiedAt='';for(const l of u.plans)l.planVerifiedAt=''}for(const l of u.plans){l.priceVerifiedAt='';l.feesVerifiedAt=''}invalidateOffers(p)}
   if(['purchaseCosts','feesSource'].includes(what)){u.feesVerifiedAt='';u.yieldVerifiedAt='';invalidateOffers(p)}
   if(['availability','availabilitySource','visibility'].includes(what)){u.availabilityVerifiedAt='';invalidateOffers(p)}
   if(['rent','expenses','vacancyLoss','yieldSource','yieldMethod'].includes(what))u.yieldVerifiedAt='';
   const match=what.match(/^plans\.(\d+)\.(.*)$/);if(match){let l=u.plans[+match[1]],key=match[2];
    if(key==='price'||key==='priceSource'){l.priceVerifiedAt='';l.feesVerifiedAt='';clearPlanVerification(l);invalidateOffers(p)}
    if(key==='purchaseCosts'||key==='feesSource'){l.feesVerifiedAt='';invalidateOffers(p)}
    if(key==='name'||key==='planSource'||key==='visibility'||key.startsWith('stages.')){clearPlanVerification(l);invalidateOffers(p)}
   }
 }
 if(/^p\.offers\.\d+\./.test(path)&&field!=='verifiedAt'&&field!=='enabled')object.verifiedAt='';
}
function setVal(path,val){
 let seg=path.split('.'),target=seg.shift(),o=target==='p'?activeProject():target==='s'?state.catalog.settings:target==='c'?state.catalog:target==='profile'?state.profile:null;if(!o)return;
 let final=seg.pop();for(let k of seg){if(!o[k])return;o=o[k]}
 if(path==='p.tags')val=String(val).split(/[،,]/).map(s=>s.trim()).filter(Boolean);
 if(/^p\.assets\.\d+\.sizeMB$/.test(path)){
  if(o.sizeOrigin==='measured'&&o.sizeBytes)return;
  const bytes=val===''?'':Math.round(Number(val)*1000000);
  if(bytes!==''&&(!Number.isSafeInteger(bytes)||bytes<=0||bytes>2147483648)){toast('أدخل حجماً موجباً لا يتجاوز 2 GiB');return}
  o.sizeBytes=bytes;o.sizeOrigin=bytes===''?'':'declared';draftEdit(activeProject());dirty();return;
 }
 let previous=o[final];if(previous===val)return;
 if(target==='p'&&final==='visibility'&&['hidden','archived'].includes(val)&&!confirm('إخفاء هذا الخيار من النشر والأبحاث والمقارنة؟ ستبقى البيانات والمرفقات محلياً.')){render(true);return}
 o[final]=val;
 if(/^p\.assets\.\d+\.url$/.test(path)){o.mime='';o.sizeBytes='';o.sizeOrigin='';o.documentFormat='';o.documentDate='';o.documentVersion='';o.documentSource='';}
 if(/^p\.offers\.\d+\.scope$/.test(path)){if(val==='project')o.unitId='';o.planId=''}
 if(/^p\.offers\.\d+\.unitId$/.test(path))o.planId='';
 if(/^p\.offers\.\d+\.kind$/.test(path)&&val==='benefit')o.amount='';
 if(/\.stages\.\d+\.(kind|count)$/.test(path)){if(o.kind==='monthly'||o.kind==='post'&&Number(o.count)>1){delete o.dueDay}else{delete o.firstMonth;if(o.kind!=='post'&&o.kind!=='monthly')o.count=1}}
 if(/\.stages\.\d+\.count$/.test(path)&&o.kind==='post'){
 const monthly=Number(o.count)>1,a=path.slice(0,-6),field=document.getElementById('f-'+a+(monthly?'.dueDay':'.firstMonth'));
 if(field)field.closest('.field').outerHTML=monthly?fld('رقم أول شهر · اختياري',a+'.firstMonth',o.firstMonth,'number'):fld('أيام من الحجز · اختياري',a+'.dueDay',o.dueDay,'number')
 }
 if(target==='p'){undoEdit=null;invalidateVerification(activeProject(),path,o,final,previous,val);draftEdit(activeProject())}
 if(target==='profile'){lockSession();schedule();if($('#save-status'))$('#save-status').textContent='إعدادات اتصال محلية'}else dirty()
}
function updateTotals(){let p=activeProject();if(!p)return;$$('[data-total]').forEach(el=>{let [i,j]=el.dataset.total.split('|').map(Number),u=p.units[i],l=u?.plans[j];if(l)el.textContent=planSummary(l,u)})}
function handleInput(ev){if(startupBlocked)return;if(pendingMerge||swActivating)return;let t=ev.target;if(!busy&&deskInput(t))return;if(t.id==='media-search'){mediaSearch=t.value;mediaPage=0;const el=$('#media-list');if(el)el.innerHTML=mediaRowsHTML();return}if(t.id==='media-name'){mediaName=t.value;return}if(t.id==='media-source'){mediaSource=t.value;return}if(t.id==='project-search'){search=t.value;inventoryPage=0;refreshInventory();return}if(t.id==='bulk-search'){bulkSearch=t.value;bulkPage=0;const el=$('#bulk-list');if(el)el.innerHTML=bulkListHTML();return}if(t.dataset.bulkValue!==undefined&&!busy){if(bulkSelection.has(t.dataset.bulkValue)){bulkSelection.set(t.dataset.bulkValue,t.value);invalidateBulkPreview()}return}if(t.dataset.bind&&!busy){if(t.type!=='checkbox'&&(/(?:github_pat_|gh[pousr]_)[a-zA-Z0-9_]{10,}/.test(t.value)||(token.length>14&&t.value.includes(token)))){t.value='';toast('أدخل المفتاح في خانته المخصصة فقط');return}if(state.publishAttempt||state.restoredBase?.attempt){toast('تحقق من النشر السابق قبل تغيير البيانات أو الوجهة');render(true);return;}let val=t.type==='checkbox'?t.checked:t.type==='number'?(t.value===''?'':+t.value):t.value;setVal(t.dataset.bind,val);if(t.dataset.bind.startsWith('profile.')){publicProbe=null;const panel=$('#public-probe-panel');if(panel)panel.innerHTML=publicProbeHTML()}updateTotals();syncVerification()}}
function handleChange(ev){if(startupBlocked)return;if(pendingMerge||swActivating)return;let t=ev.target;if(busy)return;if(t.id==='layoutTarget'){const p=activeProject();if(p)layoutFor={pid:p.id,uid:t.value};return}
 if(t.id==='layout-upload'){const p=activeProject(),uid=$('#layoutTarget')?.value||'',files=[...t.files];if(p&&files.length)run(()=>ingest(files,p,'layout',uid));return}
 if(t.id==='readTheme'){if(t.files.length)run(()=>readTheme(t.files[0]));return}if((state.publishAttempt||state.restoredBase?.attempt)&&(t.id==='csv-file'||t.dataset.uploadAsset!==undefined||t.dataset.uploadSetting||t.id==='gallery-upload')){toast('تحقق من النشر السابق أولاً');return;}if(t.id==='metric-review-file'){if(t.files?.length)run(async()=>{await readMetricReport(t.files[0]);render(true);toast('استورد الملخص إلى ذاكرة اللوحة فقط')})}else if(t.dataset.manualMetric!==undefined){try{setManualMetric(t.dataset.manualMetric,t.value)}catch(err){toast(err.message);t.value=manualOutcomes[t.dataset.manualMetric]??''}}else if(t.id==='csv-file'){if(t.files?.length)run(()=>readCsv(t.files[0]))}else if(t.id==='media-filter'){mediaFilter=t.value;mediaPage=0;render(true)}else if(t.id==='media-project'){mediaProject=t.value;mediaUnit='';mediaAck=false;mediaSource='';render(true)}else if(t.id==='media-use'){mediaUse=t.value;mediaUnit='';mediaAck=false;mediaSource='';render(true)}else if(t.id==='media-unit'){mediaUnit=t.value;mediaAck=false;mediaSource='';render(true)}else if(t.id==='media-ack'){mediaAck=t.checked}else if(t.id==='media-cover'){mediaCover=t.checked}else if(t.id==='media-name'||t.id==='media-source'){handleInput(ev)}else if(t.id==='status-filter'){statusFilter=t.value;inventoryPage=0;refreshInventory()}else if(t.id==='inventory-emirate'){inventoryEmirate=t.value;inventoryPage=0;refreshInventory()}else if(t.id==='inventory-review'){inventoryReview=t.value;inventoryPage=0;refreshInventory()}else if(t.id==='inventory-sort'){inventorySort=t.value;inventoryPage=0;refreshInventory()}else if(t.id==='bulk-mode'&&bulkKinds[t.value]){bulkMode=t.value;bulkPage=0;render(true)}else if(t.dataset.bulkSelect!==undefined){const row=bulkRows(state.catalog.projects,bulkMode).find(r=>r.key===t.dataset.bulkSelect);if(row){if(t.checked)bulkSelection.set(row.key,bulkDefault(row));else bulkSelection.delete(row.key);bulkPreview=null;render(true)}}else if(t.dataset.bulkValue!==undefined){handleInput(ev)}else if(t.id==='gallery-upload'){let p=activeProject();if(p&&t.files.length)run(()=>uploadGallery([...t.files],p))}else if(t.dataset.uploadAsset!==undefined){let p=activeProject();if(p&&t.files.length)run(()=>uploadAttachment(t.files[0],p,+t.dataset.uploadAsset))}else if(t.dataset.uploadSetting){if(t.files.length)run(()=>uploadSetting(t.files[0],t.dataset.uploadSetting))}else if(t.dataset.bind){handleInput(ev);if(/\.stages\.\d+\.kind$|\.offers\.\d+\.(scope|unitId|kind)$|\.visibility$|^p\.assets\.\d+\.url$/.test(t.dataset.bind))render(true);else if(showEditorIssues||screen==='settings')syncEditorIssues()}}
function canUndo(p){return !!p&&undoEdit?.id===p.id&&undoEdit.scope===contextScope()&&PropertySync.equal(undoEdit.after,p)}
function localMutation(fn){const p=activeProject(),before=p&&clone(p);fn();draftEdit(p);if(p&&before&&!PropertySync.equal(before,p))undoEdit={id:p.id,scope:contextScope(),before,after:clone(p)};dirty();render(true)}
function undoLocal(){const p=activeProject();if(!canUndo(p)){toast('لا يوجد تعديل أخير قابل للتراجع؛ لن نستبدل العمل الأحدث.');return}
 const prev=undoEdit.before;prev.localStatus=prev.localStatus==='archived'?'archived':'draft';const i=state.catalog.projects.indexOf(p);state.catalog.projects[i]=prev;undoEdit=null;dirty();render(true);toast('تم التراجع محلياً؛ '+statusText(prev.localStatus)) }
function click(ev){let t=ev.target.closest('button');if(!t||t.disabled)return;let d=t.dataset;if(busy||swActivating)return;if(startupBlocked){if(d.action==='retry-storage'){initializeStorage().then(ok=>{if(ok)render()});}else if(d.action==='recover-backup')recoverPreviousBackup();return}if(pendingMerge){if(d.action==='merge-cancel')closeMerge();else if(d.action==='merge-apply')run(()=>applyMerge());else if(d.action==='merge-export')download('property-merge-conflicts.json',pendingMerge.result.conflicts);return;}if((state.publishAttempt||state.restoredBase?.attempt)&&!d.nav&&!d.edit&&!['lock','connect','pull','vault-open','vault-save','vault-delete','export','backup-full','retry-save','reload-workspace','reconcile-publish','abandon-pending','preview','preview-batch','close-dialog','install','pwa-diagnostics','probe-public'].includes(d.action)&&!d.editorTab&&!d.editorUnit&&!d.editorPlan&&d.editorStage===undefined&&!d.previewSize&&d.fixBind===undefined){toast('تحقق من النشر السابق أولاً');return}let p=activeProject();if(custom(d,p))return;if(d.csvPage!==undefined){csvPage=Number(d.csvPage)||0;render(true);return}if(d.mediaPage!==undefined){mediaPage=Number(d.mediaPage)||0;render(true);return}if(d.mediaPick!==undefined){mediaSelect(d.mediaPick);return}if(d.mediaReview!==undefined){mediaResetForm();mediaReviewTarget=d.mediaReview;render(true);$('#media-detail')?.scrollIntoView?.({block:'start'});return}if(d.inventoryPage!==undefined){inventoryPage=Number(d.inventoryPage)||0;refreshInventory();return}if(d.bulkPage!==undefined){bulkPage=Number(d.bulkPage)||0;render(true);return}if(d.previewSize&&previewFrame){if(!['360','390','full'].includes(d.previewSize))return;previewFrame.className='customer-frame '+(d.previewSize==='full'?'':'phone'+d.previewSize);for(const b of $$('[data-preview-size]'))b.setAttribute('aria-pressed',String(b.dataset.previewSize===d.previewSize));return}if(d.fixBind!==undefined){focusIssue(d);return}if(d.editorTab){editorTab(d.editorTab);return}if(d.editorUnit&&p?.units.some(x=>x.id===d.editorUnit)){editorUnit=d.editorUnit;editorPlan='';editorStage=0;rememberEditor();render(true);return}if(d.editorPlan&&p){const u=p.units[activeEditorUnit(p)];if(u?.plans.some(l=>l.id===d.editorPlan)){editorPlan=d.editorPlan;editorStage=0;rememberEditor();render(true)}return}if(d.editorStage!==undefined&&p){const u=p.units[activeEditorUnit(p)],l=u?.plans.find(v=>v.id===editorPlan);const k=Number(d.editorStage);if(l&&Number.isInteger(k)&&k>=0&&k<l.stages.length){editorStage=k;rememberEditor();render(true)}return}if(d.nav){captureToken();progress='';if(d.nav==='projects'){segment='all';search='';inventoryPage=0}nav(d.nav);return}if(d.edit){openEditor(d.edit,d.mediaSection||'quick');return}if(d.duplicate){let orig=state.catalog.projects.find(x=>x.id===d.duplicate);if(orig){let q=duplicateProject(orig);state.catalog.projects.unshift(q);dirty();openEditor(q.id)}return}if(d.toggle){let q=state.catalog.projects.find(x=>x.id===d.toggle);if(q){if(q.localStatus==='published'){if(confirm('إخفاء المشروع من الموقع بعد النشر؟ ستبقى نسخه ومرفقاته محلياً.'))mark(q,'archived')}else if(reviewIssues(previewCandidate(q)).length){openEditor(q.id,'review');toast('أكمل مراجعة المشروع قبل اختياره للنشر.')}else mark(q,'published')}return}
if(p){if(d.removeUnit!==undefined){let i=+d.removeUnit,u=p.units[i];if(!u)return;let refs=p.assets.filter(a=>a.unitId===u.id).length,offers=p.offers.filter(o=>o.unitId===u.id).length;if(confirm('أرشفة الوحدة بدل حذفها؟ '+refs+' مرفق و'+offers+' عرض سيبقيان مرتبطين بها محلياً، ولن يظهروا للعميل.'))localMutation(()=>{u.visibility='archived';u.availabilityVerifiedAt='';invalidateOffers(p)});return}
if(d.removeOffer!==undefined){let i=+d.removeOffer;if(confirm('حذف هذا العرض محلياً؟'))localMutation(()=>p.offers.splice(i,1));return}
if(d.addPlan!==undefined){localMutation(()=>{const l=newPlan();p.units[+d.addPlan].plans.push(l);editorPlan=l.id;editorStage=0;rememberEditor()});return}
if(d.removePlan){let [i,j]=d.removePlan.split('|').map(Number),l=p.units[i]?.plans[j];if(l&&confirm('أرشفة خطة السداد؟ تبقى البيانات محلياً ولا يظهر العرض المرتبط بها.'))localMutation(()=>{l.visibility='archived';l.planVerifiedAt='';invalidateOffers(p)});return}if(d.addStage){let [i,j]=d.addStage.split('|').map(Number);localMutation(()=>{const l=p.units[i].plans[j];l.planVerifiedAt='';invalidateOffers(p);l.stages.push({name:'',kind:'phase',percent:'',timing:'',count:1});editorPlan=l.id;editorStage=l.stages.length-1;rememberEditor();clearPlanVerification(l);invalidateOffers(p)});return}if(d.removeStage){let [i,j,k]=d.removeStage.split('|').map(Number);if(!confirm('حذف مرحلة الدفع؟ راجع مجموع النسب بعد التعديل.'))return;localMutation(()=>{let l=p.units[i].plans[j];l.planVerifiedAt='';invalidateOffers(p);l.stages.splice(k,1);editorStage=Math.max(0,Math.min(k,l.stages.length-1));rememberEditor();clearPlanVerification(l);invalidateOffers(p)});return}if(d.photoPrepare!==undefined){if(!p)return;const path=p.gallery[+d.photoPrepare];if(path&&confirm('هذه صورة تسويقية وليس مخططاً أو مستنداً، ولدي إذن لإنشاء نسخ خفيفة. الأصل سيبقى دون تغيير.'))run(async()=>{await preparePhotoVariants(p,path);render(true)});return}if(d.photoRemove!==undefined){const path=p?.gallery[+d.photoRemove];if(path&&confirm('إلغاء ارتباط النسخ الخفيفة؟ يبقى الأصل والملفات محفوظة.'))localMutation(()=>{p.galleryVariants=arr(p.galleryVariants).filter(v=>v.source!==path);photoPlan=null});return}if(d.action==='photo-apply'){if(photoPlan?.id!==p?.id){photoPlan=null;toast('أعد معاينة الصورة في مشروعها');return}run(async()=>{await applyPhotoVariants();render(true);toast('حُفظت النسخ الخفيفة محلياً مع الأصل')});return}if(d.action==='photo-cancel'){photoPlan=null;render(true);return}if(d.galleryCover!==undefined){let i=+d.galleryCover;if(i>0&&i<p.gallery.length)localMutation(()=>{const chosen=p.gallery.splice(i,1)[0];p.gallery.unshift(chosen)});return}if(d.galleryUp!==undefined||d.galleryDown!==undefined){let i=+(d.galleryUp??d.galleryDown),j=i+(d.galleryUp!==undefined?-1:1);if(j>=0&&j<p.gallery.length)localMutation(()=>{[p.gallery[i],p.gallery[j]]=[p.gallery[j],p.gallery[i]]});return}if(d.galleryRemove!==undefined){if(confirm('إزالة ارتباط الصورة بالمشروع؟ يبقى الملف محفوظاً.'))localMutation(()=>p.gallery.splice(+d.galleryRemove,1));return}if(d.removeAsset!==undefined){if(confirm('إزالة ارتباط المرفق فقط؟ يبقى الملف في المخزون.'))localMutation(()=>p.assets.splice(+d.removeAsset,1));return}}
switch(d.action){case'open-csv':csvResult=null;csvBackup=null;csvFileName='';csvPage=0;nav('csv');break;
case'csv-report':if(csvResult){const r=csvResult;download('property-csv-preview.json',{errors:r.errors,rows:r.rows,ignored:r.ignored,diff:r.plan?.diff||[]})}break;
case'csv-template':try{exportCsvTemplate()}catch(err){toast(err.message)}break;
case'csv-backup':if(csvResult?.plan)run(async()=>{await prepareCsvBackup(csvResult.plan);render(true);toast('تم طلب تنزيل النسخة؛ تحقق من وجودها')});break;
case'csv-apply':if(csvResult?.plan&&confirm('هل احتفظت بالنسخة الاحتياطية خارج المتصفح؟ سيُعتمد التغيير محلياً فقط، دون نشر.'))run(async()=>{await applyCsv(csvResult.plan,true);render(true);toast('تم اعتماد التحديثات محلياً فقط')});break;
case'csv-undo':if(csvUndo)run(async()=>{await undoBulk(csvUndo);csvUndo=null;render(true);toast('تم التراجع محلياً')});break;
case'open-media':mediaProject=p?.id||'';mediaPicked='';mediaResetForm();nav('media');break;
case'media-close':mediaPicked='';mediaResetForm();render(true);break;
case'media-new-link':mediaResetForm();render(true);break;
case'media-link':run(async()=>{let review=null;try{review=mediaReviewTarget?JSON.parse(mediaReviewTarget):null}catch{}await linkMedia({key:mediaPicked,project:review?review[0]:mediaProject,review:review?review[1]:'',use:mediaUse,unit:mediaUnit,title:mediaName,source:mediaSource,ack:mediaAck,cover:mediaCover});mediaResetForm();render(true);toast('تم حفظ الارتباط محلياً فقط')});break;
case'open-bulk':nav('bulk');break;
case'reset-inventory':search=statusFilter=inventoryEmirate=inventoryReview='';inventorySort='recent';inventoryPage=0;render(true);break;
case'bulk-clear':bulkSelection.clear();bulkPreview=null;render(true);break;
case'bulk-preview':try{bulkPreview=makeBulkPlan([...bulkSelection].map(([key,value])=>({key,value})));render(true);$('#bulk-preview-panel')?.scrollIntoView?.({block:'start'})}catch(err){bulkPreview=null;render(true);toast(err.message)}break;
case'bulk-apply':run(async()=>{await applyBulkPlan(bulkPreview);render(true);toast('تم حفظ المسودات محلياً فقط؛ راجع كل مشروع قبل النشر')});break;
case'bulk-undo':run(async()=>{await undoBulk();render(true);toast('تم التراجع محلياً؛ لم تتغير النسخة المنشورة')});break;
case'storage-diagnostics':run(()=>storageDiagnostics());break;case'storage-persist':run(()=>storageDiagnostics(true));break;case'inventory-export':run(async()=>{let r=await storageDiagnostics();download('property-media-inventory.json',{...r.inventory,rollbackStatus:r.rollbackStatus,deleteAllowed:false});});break;case'new':{segment='all';search='';let q=newProject();state.catalog.projects.unshift(q);dirty();openEditor(q.id);break}case'undo-edit':undoLocal();break;case'add-unit':if(p)localMutation(()=>{const u=newUnit();p.units.push(u);editorUnit=u.id;editorPlan='';editorStage=0;rememberEditor()});break;case'add-offer':if(p)localMutation(()=>p.offers.push(newOffer()));break;case'add-asset':if(p)localMutation(()=>p.assets.push({id:id('asset'),type:'pdf',title:'',url:'',unitId:''}));break;case'gallery-url':if(p){let v=$('#gallery-url').value.trim();if(!https(v)||!PropertySchema.publicDocumentLink(v))toast('أدخل رابط HTTPS عاماً صحيحاً دون اعتماد');else if(p.gallery.some(x=>mediaKey(x)===mediaKey(v)))toast('الصورة مرتبطة بهذا المشروع بالفعل');else localMutation(()=>p.gallery.push(v))}break;case'save':clearTimeout(timer);persist().then(ok=>toast(ok?'تم الحفظ على الجهاز':'الحفظ المحلي غير متاح؛ صدّر نسخة'));break;case'draft':if(p)mark(p,'draft');break;case'archive':if(p&&confirm('أرشفة المشروع وإخفاؤه بعد النشر؟'))mark(p,'archived');break;case'mark-published':if(p){const issues=reviewIssues(previewCandidate(p));if(issues.length){showEditorIssues=true;editorTab('review');toast('راجع الحقول المحددة فقط');break}mark(p,'published',true);nav('publish')}break;case'delete':if(p&&confirm('نقل المشروع إلى الأرشيف وطلب إخفائه من العرض بعد النشر؟ تبقى بياناته ومرفقاته للرجوع.')){mark(p,'archived');nav('projects')}break;case'preview':preview();break;case'preview-batch':preview(true);break;case'close-dialog':closePreview();break;case'blank':if(confirm('بدء كتالوج فارغ محلياً؟ النسخة المنشورة لا تُحذف. احفظ نسخة العمل أولاً إن أردت استعادتها.')){state.catalog=state.catalog.schemaVersion===2?{...emptyCatalog(),schemaVersion:2,format:'uae-property-catalog-v2',currency:'AED'}:emptyCatalog();state.unpublish=[];dirty();nav('projects')}break;
case'metric-review-export':download('property-owner-measurement-review.json',metricReviewOutput());break;case'metric-review-clear':resetMetricReview();render(true);toast('مُسحت ملخصات القياس المحلية من ذاكرة اللوحة');break;case'activate-update':run(()=>activateUpdate(false));break;case'reload-updated':run(()=>activateUpdate(true));break;case'published-backup':run(backupPublished);break;case'probe-public':run(probePublic);break;case'pwa-diagnostics':run(diagnosePWA);break;case'connect':run(testConnection);break;case'pull':run(pull);break;case'export-diff':run(async()=>{if(!baseOf())throw Error('اسحب النسخة أولاً');download('property-publication-diff.json',PropertySync.publicationDiff(baseOf(),publicCatalog()))});break;case'verify-raw':run(verifyRaw);break;case'publish':run(publish);break;case'lock':lockSession();if(screen==='connect'){render();toast('تم قفل المفتاح')}else nav('connect');break;case'vault-save':run(vaultSave);break;case'vault-open':run(vaultOpen);break;case'vault-delete':if(confirm('حذف المفتاح المشفّر من الجهاز؟'))run(async()=>{lockSession();const candidate=structuredClone(state);candidate.vault=null;if(!await persist(candidate)){render();throw Error('تعذر تأكيد حذف المفتاح المشفّر المخزن')}state.vault=null;render();toast('تم الحذف محلياً؛ لا يلغي المفتاح في GitHub')});break;case'reload-workspace':reloadWorkspace();break;case'retry-save':run(async()=>{if(!await persist())throw Error('الحفظ غير مؤكد');toast('تم الحفظ على الهاتف')});break;case'reconcile-publish':run(reconcilePublish);break;case'abandon-pending':run(abandonPendingAtBase);break;case'export':run(async()=>exportJSON());break;case'backup-full':run(backupFull);break;case'restore-previous':run(restorePrevious);break;case'import':{let input=document.createElement('input');input.type='file';input.accept='.uaeproperty,.uaepublished,.json,application/octet-stream,application/json';input.onchange=()=>run(()=>importFile(input.files[0]));input.click();break}case'install':promptInstall();break}}
function syncUpdateUI(){
 const el=$('#sw-notice');if(!el)return;
 const blocked=busy||publishing||savePending||!storageOK||storageConflict||pendingMerge||state.publishAttempt||state.restoredBase?.attempt;
 let text=swActivating?'جارٍ تفعيل التحديث؛ لا تغلق التطبيق أو تبدأ عملاً جديداً.':swExternalUpdate?'تفعّل إصدار آخر من التطبيق. احفظ عملك ثم أعد فتح الصفحة؛ لا تبدأ النشر من النسخة القديمة.':swWaiting?'يتوفر تحديث للتطبيق. يمكن تأجيله؛ احفظ المسودات وأكمل تسوية أي نشر معلق قبل التفعيل.':'';
 el.hidden=!text;el.innerHTML=text?e(text)+(swWaiting&&!swActivating&&!swExternalUpdate?' <button class="btn light compact" data-action="activate-update" '+(blocked?'disabled':'')+'>حفظ وتفعيل التحديث</button>':'')+(swExternalUpdate?' <button class="btn light compact" data-action="reload-updated" '+(blocked?'disabled':'')+'>حفظ وإعادة الفتح</button>':''):'';
}
async function activateUpdate(reloadOnly=false){
 if(swActivating||publishing||savePending||!storageOK||storageConflict||pendingMerge||state.publishAttempt||state.restoredBase?.attempt)throw Error('أكمل الحفظ وتسوية النشر قبل تحديث التطبيق');
 if(!reloadOnly&&!swWaiting)throw Error('لا يوجد تحديث مثبت ينتظر التفعيل');
 if(!confirm('احفظ المسودات، ثم فعّل الإصدار الجديد وأعد فتح التطبيق؟ لا تُرسل أي بيانات إلى GitHub.'))return;
 if(!await persist())throw Error('لم يتأكد الحفظ؛ أُجّل التحديث');
 lockSession();swActivating=true;syncUpdateUI();
 if(reloadOnly){swReloaded=true;location.reload();return}
 swWaiting.postMessage({type:'PROPERTY_ACTIVATE_UPDATE'});
 // No unconditional reload on timeout. User may reopen after checking saved work.
 setTimeout(()=>{if(swActivating&&!swReloaded){swActivating=false;swExternalUpdate=true;syncUpdateUI();toast('لم يُؤكد تفعيل التحديث؛ احفظ العمل وأعد الفتح بعد التحقق.')}},15000);
}
async function registerSW(){
 if(!('serviceWorker'in navigator)||location.protocol==='file:')return;
 try{
  const service=navigator.serviceWorker;
  service.addEventListener('controllerchange',()=>{
   // A first install claiming a previously uncontrolled page isn't an update.
   const wasControlled=swRegistration&&swRegistration._propertyWasControlled;
   if(swActivating&&!swReloaded){swReloaded=true;location.reload();return}
   if(wasControlled){swExternalUpdate=true;lockSession()}else{swWaiting=null}
   syncUpdateUI()
   if(swRegistration)swRegistration._propertyWasControlled=true;
  });
  const controlled=!!service.controller,reg=await service.register('./sw.js',{updateViaCache:'none'});swRegistration=reg;reg._propertyWasControlled=controlled;
  const refresh=()=>{swWaiting=reg.active&&reg.waiting||null;syncUpdateUI()};
  refresh();reg.addEventListener('updatefound',()=>{const worker=reg.installing;if(worker)worker.addEventListener('statechange',()=>{if(worker.state==='installed')refresh()})});
 }catch{swRegistration=null}
}
async function main(){if(window.top!==window.self){app.textContent='افتح رابط لوحة الإدارة مباشرة في نافذة مستقلة.';return}await initializeStorage();if(!startupBlocked){if(state.bound||state.catalog.projects.length)screen='home';restoreEditor();}ready=true;render();app.addEventListener('click',click);app.addEventListener('input',handleInput);app.addEventListener('change',handleChange);app.addEventListener('error',adminImageError,true);window.addEventListener('online',syncConnectivity);window.addEventListener('offline',syncConnectivity);window.addEventListener('appinstalled',()=>{installEvent=null;installOutcome='أبلغ المتصفح عن تثبيت التطبيق؛ تحقق من تشغيل الأيقونة دون اتصال.';if(ready&&!busy&&screen==='settings')render(true)});window.addEventListener('message',ev=>{if(previewFrame&&ev.source===previewFrame.contentWindow&&ev.data?.type==='PROPERTY_PREVIEW_CLOSE')closePreview()});document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&!busy&&$('#dialog')&&!$('#dialog').hidden){if(pendingMerge)closeMerge();else closePreview()}});window.addEventListener('beforeinstallprompt',ev=>{ev.preventDefault();installEvent=ev;if(ready&&!busy&&screen==='settings')render()});document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&savePending&&!busy)persist();else if(document.visibilityState==='visible')expireSession()});window.addEventListener('pageshow',expireSession);window.addEventListener('pagehide',()=>{if(savePending&&!busy)persist()});for(const event of ['pointerdown','keydown','input'])document.addEventListener(event,()=>{expireSession();lastActivity=Date.now()},{passive:true});setInterval(expireSession,30000);window.addEventListener('beforeunload',ev=>{if(!startupBlocked&&!swReloaded&&!swActivating&&(publishing||savePending||!storageOK||state.publishAttempt)){ev.preventDefault();ev.returnValue=''}});registerSW();}
main();
})();