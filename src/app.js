
const LS_DB='turno.db.v1',LS_CFG='turno.cfg.v1',LS_PEND='turno.pend.v1',APP_VER='1.0',LS_PORTAL='turno.portal.v1',LS_PDB='turno.pdb.v1',PORTAL_BASE='https://backpacker-dotcom.github.io/Turno/';
const pad=n=>String(n).padStart(2,'0');
const localIso=t=>{t=t||new Date();return t.getFullYear()+'-'+pad(t.getMonth()+1)+'-'+pad(t.getDate());};
let TODAY=localIso();
const DN=['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'];
const DNL=['Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi','Pazar'];
const MON=['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'];
const MONL=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
const LOC={ortunc:{n:'Ortunç Otel',s:'Ortunç',sh:['Sabah','Akşam','Gece']},elia:{n:'Elia Otel',s:'Elia',sh:['Sabah','Akşam','Gece']},spa:{n:'Spa',s:'Spa',sh:['Gündüz']}};
const SH_H={Sabah:'08–16',Akşam:'16–24',Gece:'24–08',Gündüz:'tek vardiya'};
const DAY=7.5;
const SH_HUE={'08\u201316':85,'16\u201324':250,'24\u201308':300,'09\u201317':150,'08\u201320':45,'20\u201308':275,'12\u201320':200,'22\u201306':330,'16\u201304':225};
const SH_FREE=[15,120,175,350,60,215,100,315];
function SHC(k){let h=SH_HUE[k];if(h==null){let n=0;for(const ch of k)n=(n*31+ch.charCodeAt(0))>>>0;h=SH_FREE[n%SH_FREE.length];}
  return {bg:okHex(0.90,0.06,h),fg:okHex(0.34,0.10,h)};}
function okHex(L,C,h){const r=h*Math.PI/180,a=C*Math.cos(r),b=C*Math.sin(r);
  const l=Math.pow(L+0.3963377774*a+0.2158037573*b,3),m=Math.pow(L-0.1055613458*a-0.0638541728*b,3),s=Math.pow(L-0.0894841775*a-1.291485548*b,3);
  const f=x=>{x=Math.max(0,Math.min(1,x));x=x<=0.0031308?12.92*x:1.055*Math.pow(x,1/2.4)-0.055;return ('0'+Math.round(x*255).toString(16)).slice(-2);};
  return '#'+f(4.0767416621*l-3.3077115913*m+0.2309699292*s)+f(-1.2684380046*l+2.6097574011*m-0.3413193965*s)+f(-0.0041960863*l-0.7034186147*m+1.707614701*s);}
function b64(u){let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s);}
const EMPTYC={type:'empty',raw:'',short:'—',desc:'Atanmadı',h:0,ot:0};
const PRE={type:'pre',raw:'',short:'—',desc:'İşe giriş öncesi',h:0,ot:0};
const PRESETS=['08:00-16:00','16:00-24:00','24:00-08:00','09:00-17:00','08:00-20:00','20:00-08:00'];
const SH_PRE={Sabah:['08:00-16:00','09:00-17:00','08:00-20:00'],Akşam:['16:00-24:00','12:00-20:00','16:00-04:00'],Gece:['24:00-08:00','20:00-08:00','22:00-06:00'],Gündüz:['09:00-17:00','08:00-16:00','10:00-18:00']};
const CODES=['H-OFF','R-TATİL','E-OFF','Y-İZİN','RAPOR'];
const REASONS=['İstifa','İşveren feshi','Deneme süresinde fesih','Emeklilik','Diğer'];
const SEED=[];/* başlangıç verisi yok: gerçek personel listesi koda konmaz; veri cihazda ve Firebase'de durur */
const iso=x=>x.toISOString().slice(0,10);
const D=s=>new Date(s+'T00:00:00Z');
const addD=(s,n)=>{const x=D(s);x.setUTCDate(x.getUTCDate()+n);return iso(x)};
const dow=s=>(D(s).getUTCDay()+6)%7;
const wkStart=s=>addD(s,-dow(s));
const wkDates=w=>[0,1,2,3,4,5,6].map(i=>addD(w,i));
const addM=(s,m)=>{const x=D(s);x.setUTCMonth(x.getUTCMonth()+m);return iso(x)};
const diff=(a,b)=>Math.round((D(a)-D(b))/864e5);
const fd=s=>{const p=s.split('-');return p[2]+'.'+p[1]+'.'+p[0]};
const fs=s=>{const x=D(s);return x.getUTCDate()+' '+MON[x.getUTCMonth()]};
const isoWeek=s=>{const d=D(addD(s,3-dow(s)));const y=d.getUTCFullYear();return 1+Math.floor(diff(iso(d),y+'-01-01')/7);};
const wkLabel=w=>{const e=addD(w,6),a=D(w),b=D(e);return a.getUTCMonth()===b.getUTCMonth()?a.getUTCDate()+'–'+b.getUTCDate()+' '+MONL[b.getUTCMonth()]+' '+b.getUTCFullYear():a.getUTCDate()+' '+MON[a.getUTCMonth()]+' – '+b.getUTCDate()+' '+MON[b.getUTCMonth()]+' '+b.getUTCFullYear();};
const wkShort=w=>fd(w).slice(0,5)+'–'+fd(addD(w,6)).slice(0,5);
const HWR={odendi:'Ödendi',kullanildi:'Kullanıldı',diger:'Diğer'};
const hwTxt=x=>x?(HWR[x.r]||'Kapatıldı')+(x.r==='kullanildi'&&x.ud?' · '+fd(x.ud):'')+(x.t?' · '+x.t:''):'';
const r2=n=>Math.round(n*100)/100;
const nf=n=>String(Math.round(n*10)/10).replace('.',',');
const sa=n=>nf(n)+' sa';
const neg=n=>n>0?'−'+sa(n):'0 sa';
const sg=n=>n>0.004?'+'+sa(n):n<-0.004?'−'+sa(-n):'0 sa';
const gn=n=>nf(Math.abs(n))+' gün';
const sgc=n=>n>0.004?'var(--ol-ink)':n<-0.004?'var(--tc)':'var(--muted)';
const norm=s=>String(s||'').toLocaleUpperCase('tr').replace(/İ/g,'I').replace(/\s+/g,' ').trim();
const sum=(a,f)=>a.reduce((t,x)=>t+f(x),0);
const byD=(a,b)=>a.d<b.d?-1:a.d>b.d?1:0;
const ent=n=>n<=5?14:n<15?20:26;
const EXP=d=>{const x=addM(d,4);return x.slice(8)===d.slice(8)?x:addD(x.slice(0,8)+'01',-1);};/* 4 takvim ayı; 31 Eki → 28/29 Şub */
const ageAt=(b,d)=>{if(!b||!/^\d{4}-\d{2}-\d{2}$/.test(b))return null;let a=+d.slice(0,4)-+b.slice(0,4);if(d.slice(5)<b.slice(5))a--;return a;};
const entY=(s,k)=>{let n=ent(k);const a=ageAt(s.birth,addM(s.start,12*k));if(a!=null&&(a<=18||a>=50))n=Math.max(n,20);return n;};
function eoffSplit(p15,p11,h){const a=Math.min(Math.max(p15,0),h),b=Math.min(Math.max(p11,0),r2(h-a));return {from15:r2(a),from11:r2(b),debt:r2(h-a-b)};}
const RED='var(--tc)',INK='var(--color-text)';
const TGM={'tag-accent':['var(--tc-soft)','var(--tc-ink)'],'tag-outline':['var(--ol-soft)','var(--ol-ink)'],'tag-neutral':['var(--chip)','var(--muted)']};
const tgc=c=>{const m=TGM[c]||TGM['tag-neutral'];return {bg:m[0],fg:m[1]};};
function AV(name){const p=String(name||'').trim().split(/\s+/);let n=0;for(const ch of String(name||''))n=(n*31+ch.charCodeAt(0))>>>0;const hh=[30,60,95,140,175,205,250,330,15,115][n%10];
  return {ini:((p[0]||'')[0]||'').toLocaleUpperCase('tr')+(p.length>1?(p[p.length-1][0]||'').toLocaleUpperCase('tr'):''),bg:okHex(0.88,0.05,hh),fg:okHex(0.36,0.09,hh)};}
const nextOcc=md=>{const y=+TODAY.slice(0,4);let dt=y+'-'+md;if(dt<TODAY)dt=(y+1)+'-'+md;return dt;};
const tcase=s=>s.toLocaleLowerCase('tr').replace(/(^|[\s-])(\S)/g,(m,a,b)=>a+b.toLocaleUpperCase('tr'));
const isUp=s=>s===s.toLocaleUpperCase('tr')&&/[A-ZÇĞİÖŞÜ]/.test(s);
const pretty=s=>{s=String(s||'').replace(/\s+/g,' ').trim();return isUp(s)?tcase(s):s;};
const fdt=ms=>{if(!ms)return '';const t=new Date(ms);return pad(t.getDate())+'.'+pad(t.getMonth()+1)+' '+pad(t.getHours())+':'+pad(t.getMinutes());};
function normRaw(raw){const c=String(raw==null?'':raw).trim();if(!c)return '';
  const m=c.replace(/\s+/g,'').match(/^(\d{1,2})[:.](\d{2})-(\d{1,2})[:.](\d{2})$/);
  if(m)return pad(+m[1])+':'+m[2]+'-'+pad(+m[3])+':'+m[4];
  const u=c.toLocaleUpperCase('tr').replace(/\s+/g,'').replace(/İ/g,'I');
  if(u==='OFF'||/^H-?OFF$/.test(u))return 'H-OFF';if(/^[ABE]-?OFF$/.test(u))return 'E-OFF';if(/^(RAPOR|RAPORLU|RP)$/.test(u))return 'RAPOR';
  if(/^(Y-?IZIN|YI|YILLIKIZIN|YILLIK)$/.test(u))return 'Y-İZİN';
  if(/^(R-?TATIL|RT|RESMITATIL|RESMI|BAYRAM)$/.test(u))return 'R-TATİL';
  return c;}
function parseCell(raw){
  const c=normRaw(raw);
  const m=c.match(/^(\d{2}):(\d{2})-(\d{2}):(\d{2})$/);
  if(m){const s=+m[1]%24,sm=s*60+(+m[2]),em=(+m[3]%24)*60+(+m[4]),span=r2((((em-sm+1440)%1440)||1440)/60),h=Math.max(0,span-0.5),A=m[2]==='00'?m[1]:m[1]+':'+m[2],B=m[4]==='00'?m[3]:m[3]+':'+m[4];return {type:'work',raw:c,a:A,b:B,short:A+'–'+B,s,span,h,ot:Math.max(0,r2(h-DAY)),eks:Math.max(0,r2(DAY-h)),shift:s>=6&&s<12?'Sabah':s>=12&&s<20?'Akşam':'Gece'};}
  const map={'H-OFF':['off','H-OFF','Haftalık izin · hafta tatili'],'E-OFF':['eoff','E-OFF','Fazla mesai izni · −7,5 sa'],'Y-İZİN':['yillik','Yİ','Yıllık izin · 1 gün düşer'],'RAPOR':['rapor','RAP','Raporlu · hiçbir izinden düşmez'],'R-TATİL':['off','R-TATİL','Resmi tatil / bayram · izinden düşmez; haftada H-OFF yoksa +1 H-OFF alacağı']};
  const k=map[c]||['empty','—','Boş'];
  return Object.assign({type:k[0],raw:c,short:k[1],desc:k[2],h:0,ot:0},c==='R-TATİL'?{rt:true}:{});
}
const tmin=t=>{const m=/^(\d{1,2}):(\d{2})/.exec(t||'');return m?(+m[1]%24)*60+(+m[2]):null;};
function spOk(raw,t){const p=normRaw(raw).split('-'),s=tmin(p[0]),e=tmin(p[1]),x=tmin(t);if(s==null||e==null||x==null)return false;const span=((e-s+1440)%1440)||1440,off=(x-s+1440)%1440;return off>0&&off<span;}
const ab=L=>{const n=LOC[L].s;return (n.length>4?n.slice(0,3):n).toLocaleUpperCase('tr');};
const atL=(c,L)=>!!c&&c.type==='work'&&(c.loc===L||c.loc2===L);
const offHome=(c,home)=>!!c&&c.type==='work'&&(c.loc!==home||(!!c.loc2&&c.loc2!==home));
const locLbl=c=>c.loc2?LOC[c.loc].s+' → '+LOC[c.loc2].s+' '+c.at:LOC[c.loc].s;
const partT=(c,L)=>!c.loc2?c.short:c.loc===L?c.p1:c.p2;
function mk(raw,loc,sh,sp,x){const c=Object.assign(parseCell(raw),{loc});if(x&&x.note)c.note=String(x.note);if(x&&x.gor&&c.type==='work')c.gor=true;if(sh&&c.type==='work'){c.shift=sh;c.shOv=true;}
  if(c.type==='work'&&sp&&sp.loc&&LOC[sp.loc]&&sp.loc!==loc&&spOk(c.raw,sp.t)){const p=c.raw.split('-');c.loc2=sp.loc;c.at=sp.t;c.p1=p[0]+'–'+sp.t;c.p2=sp.t+'–'+p[1];}
  return c;}
const arr=x=>Array.isArray(x)?x.filter(v=>v!=null):x&&typeof x==='object'?Object.keys(x).sort((a,b)=>a-b).map(k=>x[k]).filter(v=>v!=null):[];
const arr7=x=>{const o=Array(7).fill(null);if(Array.isArray(x))x.forEach((v,i)=>{if(i<7)o[i]=v==null?null:v;});else if(x&&typeof x==='object')Object.keys(x).forEach(k=>{if(+k<7)o[+k]=x[k];});return o;};
function normStaff(s){const o=Object.assign({role:'Görev girilmemiş',home:'ortunc',ap:0,status:'active',exit:null,ord:0,no:null},s,{fm:arr(s.fm),use:arr(s.use),debt:arr(s.debt),yl:arr(s.yl),rap:arr(s.rap),adj:s.adj&&typeof s.adj==='object'?s.adj:{},key:s.key||norm(s.name)});
  if(!/^\d{4}-\d{2}-\d{2}$/.test(o.start||'')||isNaN(Date.parse(o.start))){o.badStart=o.start||'(boş)';o.start=TODAY;}else if(!o.badStart||o.start!==TODAY)delete o.badStart;
  if(o.birth&&(!/^\d{4}-\d{2}-\d{2}$/.test(o.birth)||isNaN(Date.parse(o.birth))))o.birth='';
  if(o.exit&&!(o.exit.d&&/^\d{4}-\d{2}-\d{2}$/.test(o.exit.d)))o.exit=null;
  if(!LOC[o.home])o.home='ortunc';
  if(o.perm&&typeof o.perm==='object')o.perm=Object.assign({},o.perm,{locs:arr(o.perm.locs).filter(L=>LOC[L])});
  o.use=o.use.map(u=>/^[AB]-OFF$/.test(u.note||'')?Object.assign({},u,{note:'E-OFF'}):u).concat(o.debt.filter(u=>u.src!=='Devir').map(u=>Object.assign({},u,{note:'E-OFF'})));o.debt=o.debt.filter(u=>u.src==='Devir');return o;}
function normDb(d){d=d||{};const o={staff:{},weeks:{},reqs:{},dismissed:{}};
  Object.keys(d.staff||{}).forEach(k=>{if(d.staff[k]&&d.staff[k].name)o.staff[k]=normStaff(Object.assign({id:k},d.staff[k]));});
  o.noInit=true;if(!d.noInit)Object.values(o.staff).filter(s=>s.status!=='left'&&(s.ord||0)<1e12).sort((a,b)=>(a.ord||0)-(b.ord||0)).forEach((s,i)=>{s.no=i+1;});
  Object.keys(d.weeks||{}).forEach(k=>{const w=d.weeks[k];if(!w)return;o.weeks[k]=Object.assign({},w,{rows:arr(w.rows).map(r=>Object.assign({},r,{c:arr7(r.c).map(v=>v||''),at:arr7(r.at)})),cells:w.cells||{}});});
  Object.keys(d.reqs||{}).forEach(k=>{if(d.reqs[k])o.reqs[k]=Object.assign({id:k},d.reqs[k]);});
  o.dismissed=d.dismissed||{};o.meta=d.meta||{};o.ev={};Object.keys(d.ev||{}).forEach(k=>{const e=d.ev[k];if(e&&e.at>Date.now()-14*864e5)o.ev[k]=e;});return o;}
const DQK={fm:'Fazla mesai',use:'E-OFF / eksik',debt:'Borç',yl:'Yıllık izin',rap:'Rapor'};
function dataCheck(db){const out=[];const okD=d=>/^\d{4}-\d{2}-\d{2}$/.test(d||'');
  Object.values(db.staff||{}).forEach(s=>{if(!s)return;
    if(s.badStart)out.push({sid:s.id,name:s.name,text:'İşe başlama tarihi geçersiz ('+s.badStart+') · Düzenle ile girin',fixable:false});if(!okD(s.start))return;
    if(s.birth&&(!okD(s.birth)||s.birth>=s.start))out.push({sid:s.id,name:s.name,text:'Doğum tarihi geçersiz ('+s.birth+')',fixable:false});
    const ex=s.exit&&s.exit.d;
    Object.keys(DQK).forEach(k=>{const seen={};(Array.isArray(s[k])?s[k]:[]).forEach((r,i)=>{if(!r||typeof r!=='object')return;const amt=k==='yl'||k==='rap'?+r.days:+r.h;
      let why='';if(!okD(r.d))why='tarih geçersiz';else if(r.d<s.start)why='işe girişten ('+fd(s.start)+') önce';else if(ex&&r.d>ex)why='çıkıştan sonra';else if(!(amt>0)||(k!=='yl'&&k!=='rap'&&amt>24*7))why='miktar geçersiz ('+amt+')';
      else{const key=r.d+'|'+amt+'|'+(r.src||'')+'|'+(r.note||'');if(seen[key]&&r.src!=='Önceki kayıt')why='aynı kayıt iki kez';seen[key]=1;}
      if(why)out.push({sid:s.id,name:s.name,text:DQK[k]+' · '+(okD(r.d)?fd(r.d):r.d)+' · '+(k==='yl'||k==='rap'?amt+' gün':sa(amt))+' · '+why,fixable:true,k,i});});});
    Object.keys(s.adj||{}).forEach(d=>{if(d<s.start)out.push({sid:s.id,name:s.name,text:'Manuel saat düzeltmesi · '+fd(d)+' · işe girişten önce',fixable:true,k:'adj',d});});
    Object.keys(db.weeks||{}).forEach(w=>{const W=db.weeks[w];if(!W||W.src==='import'||!/^\d{4}-\d{2}-\d{2}$/.test(w))return;const a=arr7((W.cells||{})[s.id]),ds=wkDates(w);
      const bad=a.map((c,i)=>c&&c.raw&&(ds[i]<s.start||(ex&&ds[i]>ex))?i:-1).filter(i=>i>=0);
      if(bad.length)out.push({sid:s.id,name:s.name,text:wkLabel(w)+' planında '+bad.map(i=>DN[i]).join(', ')+' · '+(ds[bad[0]]<s.start?'işe girişten önce':'çıkıştan sonra')+' vardiya',fixable:true,k:'wk',w,days:bad});});
  });return out;}
function dataFix(d,list){const del={};list.filter(x=>x.fixable).forEach(x=>{const s=d.staff[x.sid];if(!s)return;
    if(x.k==='adj'){s.adj=Object.assign({},s.adj);delete s.adj[x.d];}
    else if(x.k==='wk'){const W=d.weeks[x.w];if(!W||!W.cells)return;const a=arr7(W.cells[x.sid]);x.days.forEach(i=>a[i]=null);W.cells[x.sid]=a;}
    else{(del[x.sid+'|'+x.k]=del[x.sid+'|'+x.k]||[]).push(x.i);}});
  Object.keys(del).forEach(key=>{const [sid,k]=key.split('|'),ix=new Set(del[key]);d.staff[sid][k]=(d.staff[sid][k]||[]).filter((_,i)=>!ix.has(i));});return d;}
function seedDb(){const staff={};SEED.forEach((r,i)=>{staff[r[0]]={id:r[0],name:r[1],key:norm(r[1]),role:r[2],home:r[3],start:r[4],ap:r[5],ord:i+1,fm:r[6].map(x=>({d:x[0],h:x[1],src:'Önceki kayıt'})),use:[],debt:[],yl:[],adj:{},status:'active',exit:null};});return {staff,weeks:{},reqs:{},dismissed:{}};}
function calc(s0){
  const inS=r=>r&&(!s0.start||r.d>=s0.start)&&(!s0.exit||!s0.exit.d||r.d<=s0.exit.d);
  const s=Object.assign({},s0,{fm:arr(s0.fm).filter(inS),use:arr(s0.use).filter(inS),debt:arr(s0.debt).filter(inS),yl:arr(s0.yl).filter(inS),rap:arr(s0.rap).filter(inS),rp:arr(s0.rp).filter(inS),hw:arr(s0.hw).filter(inS)});
  const recs=s.fm.map(r=>Object.assign({},r,{left:r.h,paid:0,used:0,exp:EXP(r.d),conv:false,c11:0,c15:0,left15:0})).sort(byD);
  const convert=D=>recs.forEach(r=>{if(!r.conv&&r.exp<=D){r.conv=true;r.c11=r.left;r.c15=r2(r.left*1.5);r.left15=r.c15;r.left=0;}});
  const ev=recs.map(r=>({d:r.d,t:0,r})).concat(s.use.concat(s.debt).map(u=>({d:u.d,t:1,u}))).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.t-b.t);
  let debt=0;
  ev.forEach(e=>{
    convert(e.d);
    if(e.t===0){const pay=Math.min(debt,e.r.left);e.r.left=r2(e.r.left-pay);e.r.paid=pay;debt=r2(debt-pay);return;}
    let need=e.u.h;
    for(const pass of [true,false])for(const r of recs){if(need<=0.001)break;if(r.d>e.u.d||r.conv!==pass)continue;const k=pass?'left15':'left';if(r[k]<=0)continue;const t=Math.min(r[k],need);r[k]=r2(r[k]-t);r.used=r2(r.used+t);need=r2(need-t);}
    debt=r2(debt+need);});
  convert(TODAY);
  const act=recs.filter(r=>!r.conv),expd=recs.filter(r=>r.conv);
  const p11=r2(sum(act,r=>r.left)),p15=r2(sum(expd,r=>r.left15)),expLeft=r2(p15/1.5);
  const borc=debt,net=r2(p11+p15-borc);
  const e11=r2(sum(recs,r=>r.conv?r.h-r.c11:r.h)),e15=r2(sum(expd,r=>r.c15)),given=r2(sum(s.use,u=>u.h)+sum(s.debt,u=>u.h));
  const RM={};(s.rp||[]).forEach(r=>{RM[r.d]=r.src;});(s.rap||[]).forEach(r=>{for(let k=0;k<(+r.days||0);k++){const dd=addD(r.d,k);if(!RM[dd])RM[dd]='Rapor girişi'+(r.note?' · '+r.note:'');}});
  const rapD=Object.keys(RM).sort(),rapP=[];rapD.forEach(dd=>{const p=rapP[rapP.length-1];if(p&&addD(p.to,1)===dd&&p.src===RM[dd]){p.to=dd;p.n++;}else rapP.push({from:dd,to:dd,n:1,src:RM[dd]});});
  const ref=s.exit?s.exit.d:TODAY;
  let y=0;while(addM(s.start,12*(y+1))<=ref)y++;
  let earned=0;for(let k=1;k<=y;k++)earned+=entY(s,k);
  const used=s.ap+sum(s.yl,l=>l.days);
  const next=addM(s.start,12*(y+1));
  const probEnd=addM(s.start,2),probTotal=diff(probEnd,s.start),probLeft=diff(probEnd,TODAY);
  const months=Math.max(0,Math.floor(diff(ref,s.start)/30.44));
  return {e11,e15,given,recs,act,expd,expLeft,p11,p15,alacak:r2(p11+p15),b11:r2(p11-borc),fmTot:r2(sum(recs,r=>r.h)),bonus:r2(sum(recs,r=>r.c15-r.c11)),borc,net,years:y,earned,used,left:earned-used,next,nextIn:diff(next,TODAY),nextEnt:entY(s,y+1),hw:(s.hw||[]).slice().sort(byD),rapD,rapP,rapN:rapD.length,rapYear:rapD.filter(dd=>dd.slice(0,4)===TODAY.slice(0,4)).length,hwDue:(s.hw||[]).filter(h=>!(s.hwx||{})[h.k||h.w]).length,probEnd,probLeft,probPct:Math.min(100,Math.max(0,Math.round((probTotal-probLeft)/probTotal*100))),inProb:s.status!=='left'&&probLeft>0,notStarted:s.start>TODAY,startIn:diff(s.start,TODAY),months};
}
const toRaw=(a,b)=>a+'-'+(b==='00:00'?'24:00':b);
const tenure=c=>c.years>0?c.years+' yıl '+(c.months-c.years*12)+' ay':c.months+' ay';
function exitRows(c,s){return [
  {k:'Kalan yıllık izin',v:c.left+' gün',sub:c.left>0?'Kullanılmayan izin ücreti ödenir':c.left<0?'Fazla kullanılmış izin':'Kalan izin yok',c:c.left<0?RED:INK},
  {k:'1:1,5 bakiyesi',v:sg(c.p15),sub:'4 ayı geçen mesai, ×1,5 hesaplı',c:sgc(c.p15)},
  {k:'1:1 bakiyesi',v:sg(c.b11),sub:c.b11<0?'Eksi bakiye: personelin borcu (×1,5 uygulanmaz)':'Son 4 ayın mesaisi',c:sgc(c.b11)},
  {k:'Kullanılmayan hafta tatili',v:(c.hwDue||0)+' gün',sub:c.hwDue?'Kapatılmamış H-OFF · bordroda ödenecek':'Açık H-OFF yok',c:c.hwDue?RED:INK},
  {k:'Toplam saat bakiyesi',v:sg(c.net),sub:c.net>0?'Personel lehine':c.net<0?'Personel aleyhine':'Bakiye sıfır',c:sgc(c.net)},
  {k:'Kıdem',v:tenure(c),sub:'İşe giriş '+fd(s.start),c:INK}];}
function cellView(c,home){/*v2*/
  const other=offHome(c,home);
  let bg='transparent',fg='var(--color-neutral-600)',l1=c.short,l2='';
  if(c.type==='work'){const k=SHC(c.short);bg=k.bg;fg=k.fg;l1=c.a;l2=c.b;}
  else if(c.type==='yillik'){bg='var(--tc-soft)';fg='var(--tc-ink)';}
  else if(c.type==='rapor'){bg='var(--ol-soft)';fg='var(--ol-ink)';l1='RAPOR';l2='';}
  else if(c.type==='eoff'){bg='var(--color-neutral-300)';fg='var(--color-neutral-900)';l1='E-OFF';l2='−7,5';}
  else if(c.type==='pre'){bg='var(--color-neutral-200)';fg='var(--color-neutral-600)';l1='—';l2='kapalı';}
  if(c.gor)return Object.assign(cellView(Object.assign({},c,{gor:false}),home),{locTxt:'GÖREVLİ',lb:'#201e1d',pb:'11px'});
  return {bg,fg,l1,l2,locTxt:other?(c.loc2?ab(c.loc)+'/'+ab(c.loc2):LOC[c.loc].s.toLocaleUpperCase('tr')):'',lb:other?'#ae1800':'transparent',pb:other?'11px':'0',mark:'transparent',otm:'transparent',otTxt:c.type==='work'&&c.ot>0?'+'+String(Math.round(c.ot*100)/100).replace('.',','):c.type==='work'&&c.eks>0?'−'+String(Math.round(c.eks*100)/100).replace('.',','):'',ob:c.type==='work'&&c.ot>0?'#201e1d':c.type==='work'&&c.eks>0?'#ae1800':'transparent',pt:c.type==='work'&&(c.ot>0||c.eks>0)?'11px':'0'};
}
function weekView(db,w,all){
  const W=db.weeks[w],dates=wkDates(w),out={};
  if(!W)return {kind:'none',pub:false,cells:out,W:null};
  if(W.src==='import'){
    all.forEach(s=>{const r=W.rows.find(x=>x.key===s.key);if(!r)return;
      const ov=(W.ov||{})[s.id]||{};
      out[s.id]=dates.map((d,i)=>{const loc=r.at[i]||s.home;if(d<s.start)return Object.assign({},PRE,{loc});if(s.exit&&d>s.exit.d)return null;const o=ov[i];if(o)return Object.assign(o.raw?mk(o.raw,o.loc||s.home,o.sh,o.sp,o):Object.assign({},EMPTYC,{loc:s.home}),{edited:true});return mk(r.c[i],loc);});});
    return {kind:'import',pub:true,cells:out,W};}
  all.forEach(s=>{if(s.start&&s.start>dates[6])return;const a=arr7(W.cells[s.id]).map((c,i)=>s.start&&dates[i]<s.start?null:c);if(a.some(Boolean))out[s.id]=a.map((c,i)=>s.start&&dates[i]<s.start?Object.assign({},PRE,{loc:s.home}):c&&c.raw?mk(c.raw,c.loc||s.home,c.sh,c.sp,c):null);});
  return {kind:'plan',pub:!!W.pub,cells:out,W};
}
function derive(db,all,VW){const R={},SI={};all.forEach(s=>{R[s.id]={fm:[],use:[],debt:[],yl:[],hw:[],rp:[]};SI[s.id]=s;});
  Object.keys(db.weeks).forEach(w=>{const v=VW(w);if(!v.pub)return;const src=(v.kind==='import'?'Çizelge ':'Plan ')+wkShort(w),ds=wkDates(w);
    Object.keys(v.cells).forEach(id=>{const x=R[id];if(!x)return;const cs=v.cells[id];const rest=!cs.some(c=>c&&c.type==='off'&&!c.rt);
      cs.forEach((c,i)=>{if(!c)return;const d=ds[i];
      if(c.type==='work'&&c.ot>0)x.fm.push({d,h:c.ot,src,note:c.short+' · '+sa(c.h)+' net'});
      if(c.type==='yillik')x.yl.push({d,days:1,src});
      if(c.type==='eoff')x.use.push({d,h:DAY,src,note:'E-OFF'});
      if(c.type==='work'&&c.eks>0)x.use.push({d,h:c.eks,src,note:'Eksik çalışma · '+c.short+' · '+sa(c.h)+' net'});
      if(c.type==='rapor')x.rp.push({d,src});});
      const s=SI[id],end=ds[6];
      if(rest&&end<=TODAY&&s&&s.start<=ds[0]&&!(s.exit&&s.exit.d<end)&&cs.every(c=>c&&c.type!=='pre'&&c.type!=='empty')){const ri=cs.findIndex(c=>c&&c.rt);
        /* H-OFF'suz haftada R-TATİL: hafta tatili resmi tatile denk gelmiş → +1 H-OFF alacağı; H-OFF varsa R-TATİL yalnızca resmi tatil (borç/alacak yok) */
        if(ri>=0)x.hw.push({w,k:'r'+ds[ri],d:ds[ri],rt:true,src});else x.hw.push({w,k:w,d:end,src});}});});
  return R;}
function scanRows(rows,all,w,dismissed){
  const act=all.filter(s=>s.status!=='left');const matched=[],hires=[];
  rows.forEach((r,i)=>{const s=act.find(x=>x.key===r.key);if(s)matched.push({r,s,i});else if(!r.blank)hires.push({r,i});});
  const keys=new Set(rows.map(r=>r.key));
  const missing=act.filter(s=>!keys.has(s.key)&&s.start<=w&&!((dismissed||{})[w]||{})[s.id]);
  return {matched,hires,missing};
}
function zip(buf){
  const dv=new DataView(buf.buffer,buf.byteOffset,buf.byteLength);let e=-1;
  for(let i=buf.length-22;i>=Math.max(0,buf.length-70000);i--)if(dv.getUint32(i,true)===0x06054b50){e=i;break;}
  if(e<0)throw new Error('Dosya okunamadı: Excel dosyası bozuk görünüyor.');
  const n=dv.getUint16(e+10,true);let off=dv.getUint32(e+16,true);const F={};const td=new TextDecoder();
  for(let k=0;k<n;k++){const method=dv.getUint16(off+10,true),cs=dv.getUint32(off+20,true),nl=dv.getUint16(off+28,true),el=dv.getUint16(off+30,true),cl=dv.getUint16(off+32,true),lho=dv.getUint32(off+42,true);
    F[td.decode(buf.subarray(off+46,off+46+nl)).replace(/\\/g,'/')]={method,cs,lho};off+=46+nl+el+cl;}
  return {has:p=>!!F[p],get:async p=>{const f=F[p];if(!f)throw new Error('Excel içinde '+p+' yok.');
    const nl=dv.getUint16(f.lho+26,true),el=dv.getUint16(f.lho+28,true),st=f.lho+30+nl+el,data=buf.subarray(st,st+f.cs);
    if(f.method===0)return td.decode(data);
    if(typeof DecompressionStream==='undefined')throw new Error('Bu cihaz Excel açmayı desteklemiyor. Google Play’den “Android System WebView” uygulamasını güncelleyin.');
    return await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();}};
}
const colNum=L=>{let n=0;for(const ch of L)n=n*26+ch.charCodeAt(0)-64;return n;};
async function readXlsx(file){
  const buf=new Uint8Array(await file.arrayBuffer());
  if(buf[0]!==0x50||buf[1]!==0x4b)throw new Error('Bu dosya .xlsx değil. Excel’de “Farklı kaydet → Excel Çalışma Kitabı (.xlsx)” ile kaydedip tekrar yükleyin.');
  const z=zip(buf),P=new DOMParser(),X=async p=>P.parseFromString(await z.get(p),'application/xml');
  const ss=z.has('xl/sharedStrings.xml')?Array.from((await X('xl/sharedStrings.xml')).getElementsByTagName('si')).map(si=>Array.from(si.getElementsByTagName('t')).map(t=>t.textContent).join('')):[];
  const wb=await X('xl/workbook.xml'),rels=await X('xl/_rels/workbook.xml.rels'),rm={};
  Array.from(rels.getElementsByTagName('Relationship')).forEach(r=>rm[r.getAttribute('Id')]=r.getAttribute('Target'));
  const out=[];
  for(const sh of Array.from(wb.getElementsByTagName('sheet'))){
    let t=rm[sh.getAttribute('r:id')]||'';t=t.replace(/^\/?xl\//,'').replace(/^\//,'');const path='xl/'+t;if(!z.has(path))continue;
    const x=await X(path),grid={};
    for(const c of Array.from(x.getElementsByTagName('c'))){const m=(c.getAttribute('r')||'').match(/^([A-Z]+)(\d+)$/);if(!m)continue;const ty=c.getAttribute('t');let val;
      if(ty==='inlineStr')val=Array.from(c.getElementsByTagName('t')).map(e=>e.textContent).join('');
      else{const v=c.getElementsByTagName('v')[0];val=v?v.textContent:'';if(ty==='s')val=ss[+val]||'';}
      val=String(val).trim();if(!val)continue;(grid[+m[2]]=grid[+m[2]]||{})[colNum(m[1])]=val;}
    out.push({name:sh.getAttribute('name')||'',grid});}
  return out;
}
const KW=new Set(['GÜNLER','GUNLER','PERSONEL','ARRIVAL','DEPARTURE','ROOMS','DAYS','TOTAL HOURS','TOPLAM']);
const locOf=v=>{const u=norm(v);if(u.includes('ELIA'))return 'elia';if(u.includes('ORTUN'))return 'ortunc';if(u==='SPA'||u.includes('SPA '))return 'spa';return null;};
const serial=n=>iso(new Date(Math.round((n-25569)*864e5)));
const hasLetter=s=>/[A-Za-zÇĞİÖŞÜçğıöşü]/.test(s);
function parseGrid(sheet){
  const g=sheet.grid,R=Object.keys(g).map(Number).sort((a,b)=>a-b);let dc=null,dates=null,hr=0;
  for(const r of R){const cols=Object.keys(g[r]).map(Number).sort((a,b)=>a-b).filter(c=>/^\d{5}(\.\d+)?$/.test(g[r][c])&&+g[r][c]>40000&&+g[r][c]<70000);
    for(let i=0;i+6<cols.length&&!dc;i++){const q=cols.slice(i,i+7);if(q.every((c,k)=>k===0||(c===q[k-1]+1&&Math.round(+g[r][c]-+g[r][q[k-1]])===1))){dc=q;dates=q.map(c=>serial(+g[r][c]));hr=r;}}
    if(dc)break;}
  if(!dc){const m=sheet.name.match(/(\d{1,2})[.\/](\d{1,2})\s*-\s*(\d{1,2})[.\/](\d{1,2})[.\/](\d{4})/);
    if(m){dates=wkDates(m[5]+'-'+pad(+m[2])+'-'+pad(+m[1]));
      for(const r of R){const c0=Object.keys(g[r]).map(Number).find(c=>/^(MONDAY|PAZARTESI)/.test(norm(g[r][c])));if(c0!=null&&/^(TUESDAY|SALI)/.test(norm(g[r][c0+1]||''))){dc=[0,1,2,3,4,5,6].map(k=>c0+k);hr=r;break;}}}}
  if(!dc)return null;
  const nc=dc[0]-1;let sec=null,last=null;const blocks=[],rows=[];
  for(const r of R){if(r<=hr)continue;const row=g[r],nm=(row[nc]||'').replace(/\s+/g,' ').trim(),vals=dc.map(c=>row[c]||'');
    const sv=vals.map(v=>parseCell(v).type!=='empty'?normRaw(v):''),hasS=sv.some(Boolean);
    const lv=vals.map(v=>parseCell(v).type==='empty'?locOf(v):null),hasL=lv.some(Boolean);
    if(hasS&&nm&&hasLetter(nm)&&!KW.has(norm(nm))){last={name:nm,key:norm(nm),role:'',sec:sec||'ortunc',c:sv,at:Array(7).fill(null),row:r,blank:false};rows.push(last);continue;}
    if(hasL&&!hasS&&last&&!last.blank&&r-last.row<=4){lv.forEach((l,i)=>{if(l)last.at[i]=l;});continue;}
    if(!nm||!hasLetter(nm)||KW.has(norm(nm)))continue;
    const L=locOf(nm),nu=norm(nm);if(L&&(nu.includes('OTEL')||nu.includes('HOTEL')||nu==='SPA')){sec=L;blocks.push(LOC[L].n);continue;}
    if(last&&!last.blank&&!last.role&&r-last.row<=2){last.role=nm;continue;}
    last={name:nm,key:norm(nm),role:'',sec:sec||'ortunc',c:Array(7).fill(''),at:Array(7).fill(null),row:r,blank:true};rows.push(last);}
  const seen=new Set();const uniq=rows.filter(r=>{if(seen.has(r.key))return false;seen.add(r.key);return true;});
  return {sheet:sheet.name,w:wkStart(dates[0]),dates:wkDates(wkStart(dates[0])),rows:uniq.map(r=>({name:r.name,key:r.key,role:r.role,sec:r.sec,c:r.c,at:r.at,blank:r.blank})),blocks:Array.from(new Set(blocks))};
}
function buildReminders(db,cfg){
  const n=cfg.notif||{},items=[],now=Date.now(),all=Object.values(db.staff),staff=all.filter(s=>s.status!=='left'),reqs=Object.values(db.reqs);
  const VWc={},VW=w=>VWc[w]||(VWc[w]=weekView(db,w,all));
  const cellOn=(id,d)=>{const v=VW(wkStart(d));if(v.kind==='plan'&&!v.pub)return null;const a=v.cells[id];return a?a[dow(d)]:null;};
  const at=(d,h,m)=>{const p=d.split('-');return new Date(+p[0],+p[1]-1,+p[2],h,m).getTime();};
  for(let k=0;k<14;k++){const d=addD(TODAY,k),t=addD(d,1);
    if(n.talep!==false){const c=reqs.filter(r=>r.status==='bekliyor'&&r.to>=d).length;if(c)items.push({id:'talep-'+d,at:at(d,9,30),title:'Bekleyen talepler',body:c+' izin / vardiya talebi onay bekliyor.'});}
    if(n.yarin!==false){const lines=[];Object.keys(LOC).forEach(L=>{const w=staff.map(s=>({s,c:cellOn(s.id,t)})).filter(x=>atL(x.c,L));if(!w.length)return;
        const parts=LOC[L].sh.map(sh=>{const p=w.filter(x=>L==='spa'||x.c.shift===sh).sort((a,b)=>a.c.s-b.c.s);return p.length?(L==='spa'?'':sh+': ')+p.map(x=>x.s.name.split(' ')[0]+' '+x.c.short).join(', '):null;}).filter(Boolean);
        lines.push(LOC[L].s+' · '+parts.join(' · '));});
      if(lines.length)items.push({id:'yarin-'+t,at:at(d,18,0),title:'Yarın · '+DNL[dow(t)]+' '+fs(t),body:lines.join('\n')});}
    if(n.izin!==false)staff.forEach(s=>{const c0=cellOn(s.id,d),c1=cellOn(s.id,t);
      if(c1&&c1.type==='yillik'&&!(c0&&c0.type==='yillik'))items.push({id:'izin-cik-'+s.id+'-'+t,at:at(d,18,0),title:'Yıllık izin · '+s.name,body:'Yarın ('+fs(t)+') yıllık izne çıkıyor.'});
      if(c0&&c0.type==='yillik'&&c1&&c1.type!=='yillik')items.push({id:'izin-don-'+s.id+'-'+t,at:at(d,18,0),title:'İzin dönüşü · '+s.name,body:'Yarın ('+fs(t)+') yıllık izinden dönüyor.'});});}
  if(n.izin!==false)staff.forEach(s=>{let y=1;while(addM(s.start,12*y)<=TODAY)y++;const nx=addM(s.start,12*y);
    [[addD(nx,-7),'7 gün sonra'],[nx,'bugün']].forEach(([d,when])=>{if(d>=TODAY&&diff(d,TODAY)<=30)items.push({id:'hak-'+s.id+'-'+d,at:at(d,9,30),title:'İzin hakkı · '+s.name,body:y+'. yıl '+when+' doluyor ('+fd(nx)+'); +'+ent(y)+' gün yıllık izin eklenir.'});});});
  if(n.dogum!==false)staff.forEach(s=>{if(!s.birth||!/^\d{4}-\d{2}-\d{2}$/.test(s.birth))return;const bd=nextOcc(s.birth.slice(5));if(diff(bd,TODAY)>30)return;
    items.push({id:'dogum-'+s.id+'-'+bd,at:at(bd,9,0),title:'Doğum günü · '+s.name,body:'Bugün '+s.name+' '+(+bd.slice(0,4)-+s.birth.slice(0,4))+' yaşına giriyor.'});
    const pv=addD(bd,-1);if(pv>=TODAY)items.push({id:'dogum-on-'+s.id+'-'+bd,at:at(pv,18,0),title:'Yarın doğum günü · '+s.name,body:fd(bd)+' · '+(+bd.slice(0,4)-+s.birth.slice(0,4))+' yaşına giriyor.'});});
  if(n.ekip!==false)Object.keys(db.ev||{}).forEach(k=>{const e=db.ev[k];if(e.at>now-5*3600e3)items.push({id:'ev-'+k,at:Math.max(e.at,now-3000),title:e.t,body:e.b+(e.by?' · '+e.by:'')});});
  return items.filter(i=>i.at>now-5*3600e3).sort((a,b)=>a.at-b.at).slice(0,150);
}
const loadJ=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}};
const b64e=s=>btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const b64d=s=>decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/'))));
function readPortal(){try{const m=/[#&?]p=([A-Za-z0-9_-]+)/.exec(location.hash||'');if(m){const o=JSON.parse(b64d(m[1]));if(o&&o.u&&o.s&&o.c&&(o.t||o.p)){localStorage.setItem(LS_PORTAL,JSON.stringify(o));return o;}}
  if(!localStorage.getItem(LS_DB)){const o=loadJ(LS_PORTAL,null);if(o&&o.u)return o;}}catch(e){}return null;}
const PERMS=[['req','Personel taleplerini onaylama / reddetme'],['plan','Vardiya planı hazırlama ve düzenleme'],['submit','Planı son onaya gönderme'],['hire','İşe giriş kaydı'],['exit','İşten çıkış kaydı'],['rec','Fazla mesai / izin kaydı girme'],['rep','Raporları görme'],['bal','Saat bakiyelerini görme']];
const OWNER_MAIL='ufuk.gulen@ortunc.com';
const rnd=n=>{const a=new Uint8Array(n);crypto.getRandomValues(a);return Array.from(a,x=>'abcdefghijklmnopqrstuvwxyz0123456789'[x%36]).join('');};
const mkPin=()=>rnd(24);
const IOS=typeof navigator!=='undefined'&&(/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1));
const STANDALONE=()=>{try{return (window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;}catch(e){return false;}};
const BUILD='__BUILD__';/* build.py her derlemede içerik özetini yazar; version.json ile karşılaştırılır */
const isV2=P=>!!(P&&P.p&&!P.t);/* güvenli personel bağlantısı: ekip kodu yok */
const h32=s=>{let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return (h>>>0).toString(36)+'.'+s.length.toString(36);};
const LS_ARCH='turno.arch.v1',LS_PARCH='turno.parch.v1',ARCH0=k=>({k:k||'',idx:{},staff:{},w:{},got:false});
const RULES='{\n  "rules": {\n    "teams": { "$team": { ".read": true, ".write": true } },\n    "pub": { "$k": { ".read": "$k.length >= 20", ".write": "$k.length >= 20" } },\n    "portal": { "$t": { ".read": "$t.length >= 10", ".write": "$t.length >= 10" } }\n  }\n}';
const cBase=c=>c.url.replace(/\/+$/,'')+'/teams/'+encodeURIComponent(c.team);
const cQ=c=>'.json'+(c.secret?'?auth='+encodeURIComponent(c.secret):'');
function setPath(o,segs,val){let cur=o;for(let i=0;i<segs.length-1;i++){if(cur[segs[i]]==null||typeof cur[segs[i]]!=='object')cur[segs[i]]={};cur=cur[segs[i]];}const k=segs[segs.length-1];if(val==null)delete cur[k];else cur[k]=val;}
function diffDb(a,b){const p={};['staff','weeks','reqs','dismissed','meta','ev'].forEach(g=>{const A=a[g]||{},B=b[g]||{};new Set(Object.keys(A).concat(Object.keys(B))).forEach(k=>{if(JSON.stringify(A[k])!==JSON.stringify(B[k]))p[g+'/'+k]=B[k]===undefined?null:B[k];});});return p;}
const NA=()=>window.Android||null;
const errTxt=e=>{const m=String(e&&e.message||e);return /401|403|Permission/i.test(m)?'Erişim reddedildi: veritabanı kurallarını veya erişim anahtarını kontrol edin.':/404/.test(m)?'Adres bulunamadı: veritabanı adresini kontrol edin.':/Failed to fetch|NetworkError|Load failed/i.test(m)?'İnternet bağlantısı yok veya adres hatalı.':m;};

class Component extends DCLogic {
  fileRef=React.createRef();
  jsonRef=React.createRef();
  state=this.initState();
  initState(){
    let P=readPortal();const pv=!P&&((this.props&&this.props.portalPreview)||/onizleme/.test(location.hash||''));
    if(pv){const od=normDb(loadJ(LS_DB,null)||seedDb()),f=Object.values(od.staff).filter(s=>s.status!=='left').sort((a,b)=>(a.ord||0)-(b.ord||0))[0];P={preview:true,s:f&&f.id,u:'',t:''};}
    this.portal=P;
    const db=pv?normDb(loadJ(LS_DB,null)||seedDb()):P?normDb(loadJ(LS_PDB,null)):normDb(loadJ(LS_DB,null)||seedDb());this.db=db;this.pending=loadJ(P?LS_PEND+'.p':LS_PEND,{})||{};
    const cfg=P?{url:P.u,team:P.t||'',secret:P.k||'',user:'',on:!pv,notif:{},theme:'auto'}:Object.assign({url:'',team:'',secret:'',user:'',on:false,notif:{talep:true,yarin:true,izin:true}},loadJ(LS_CFG,{}));this.cfg=cfg;
    const CUR=wkStart(TODAY);
    return {db,cfg,cfgForm:{url:cfg.url,team:cfg.team,secret:cfg.secret,user:cfg.user,code:''},sync:cfg.on?'connecting':'off',lastSync:0,syncErr:'',
      rqf:'all',wk:CUR,day:dow(TODAY),forcePlan:{},rp:{who:'all',per:'hafta',kind:'vardiya'},tab:'pano',step:0,parsed:null,parseErr:'',parsingFile:'',done:null,
      loc:'all',view:'gun',staffId:null,q:'',sheet:null,form:{},toast:'',pLoaded:false,pWk:CUR,pView:'ekip',pTab:'haftam'};
  }
  setupPwa(){try{document.title='Turno';if(NA()||!/^https?:$/.test(location.protocol))return;
      const h=document.head,add=(tag,at)=>{const e=document.createElement(tag);Object.keys(at).forEach(k=>e.setAttribute(k,at[k]));h.appendChild(e);},base=location.origin+location.pathname.replace(/[^/]*$/,'');
      add('meta',{name:'theme-color',content:'#F5EFE6',media:'(prefers-color-scheme: light)'});add('meta',{name:'theme-color',content:'#1A1918',media:'(prefers-color-scheme: dark)'});
      add('link',{rel:'icon',type:'image/png',href:base+'icons/owl-192.png'});add('link',{rel:'apple-touch-icon',href:base+'icons/owl-180.png'});
      add('meta',{name:'mobile-web-app-capable',content:'yes'});add('meta',{name:'apple-mobile-web-app-capable',content:'yes'});add('meta',{name:'apple-mobile-web-app-title',content:'Turno'});add('meta',{name:'apple-mobile-web-app-status-bar-style',content:'default'});
      /* iOS ana ekran uygulamasının deposu ayrıdır: bildirim dosyası (start_url) verilmez, böylece bağlantı (#p=…) aynen saklanır. */
      if(!IOS){add('link',{rel:'manifest',href:base+'manifest.webmanifest'});if('serviceWorker' in navigator)navigator.serviceWorker.register(base+'sw.js').catch(()=>{});}
      window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();this.bip=e;this.forceUpdate();});
      window.addEventListener('appinstalled',()=>{this.bip=null;try{localStorage.setItem('turno.a2hs.v1','1');}catch(e){}this.forceUpdate();});
    }catch(e){}}
  /* Web / ana ekran uygulaması: yeni sürüm yayınlandıysa kendiliğinden yenile (APK'nın kendi güncelleyicisi var). */
  checkUpdate(){if(NA()||!/^https?:$/.test(location.protocol)||this.updBusy||BUILD.indexOf('__')===0)return;this.updBusy=true;
    fetch(new URL('version.json?x='+Date.now(),location.href.split('#')[0]),{cache:'no-store'}).then(r=>r.ok?r.json():null).then(v=>{if(!v||!v.b||v.b===BUILD)return;
      let tried='';try{tried=sessionStorage.getItem('turno.upd')||'';}catch(e){}if(tried===v.b)return;this.updTo=v.b;this.applyUpdate();}).catch(()=>{}).then(()=>{this.updBusy=false;});}
  applyUpdate(){if(!this.updTo)return;clearTimeout(this.ut);
    if(this.state.sheet||this.flushing||(!this.portal&&Object.keys(this.pending).length)){this.ut=setTimeout(()=>this.applyUpdate(),15000);return;}
    try{sessionStorage.setItem('turno.upd',this.updTo);}catch(e){}
    fetch(location.href.split('#')[0],{cache:'reload'}).catch(()=>{}).then(()=>location.reload());}
  a2hsGo(){const b=this.bip;if(!b)return;try{b.prompt();const done=()=>{this.bip=null;this.forceUpdate();};if(b.userChoice&&b.userChoice.then)b.userChoice.then(done,done);else done();}catch(e){}}
  a2hsClose(){try{localStorage.setItem('turno.a2hs.v1','2');}catch(e){}this.forceUpdate();}
  componentDidMount(){
    this.setupPwa();
    {const sp=document.getElementById('t-splash');if(sp)setTimeout(()=>{sp.classList.add('out');setTimeout(()=>{try{sp.remove();}catch(e){}},750);},1150);}
    window.turnoBack=()=>this.back();
    window.onNativeToast=t=>this.flash(t);
    window.onNativeNotif=()=>{this.forceUpdate();this.queueRem();};
    window.onNativeExport=ok=>this.flash(ok?'Dosya kaydedildi':'Kaydedilmedi');
    this.onOnline=()=>{if(this.cfg.on){this.openStream();this.flush();}};
    this.onVis=()=>{if(document.hidden)return;const t=localIso();if(t!==TODAY){TODAY=t;this.setState({wk:wkStart(t),day:dow(t)});}if(this.cfg.on&&!this.es)this.openStream();this.flush();this.queueRem();this.pollOut();this.checkUpdate();};
    window.addEventListener('online',this.onOnline);document.addEventListener('visibilitychange',this.onVis);
    if(!localStorage.getItem(LS_DB))this.persist();
    if(this.cfg.on)this.openStream();
    this.pollT=setInterval(()=>this.pollOut(),40000);
    setTimeout(()=>this.checkUpdate(),2500);this.updT=setInterval(()=>this.checkUpdate(),600000);
    this.queueRem();
    if(!this.portal&&!NA()&&typeof Notification!=='undefined'&&Notification.permission==='default'){const ask=()=>{try{Notification.requestPermission();}catch(e){}document.removeEventListener('click',ask);};document.addEventListener('click',ask);}
  }
  componentWillUnmount(){[this.tt,this.pt,this.rt,this.ft,this.mt].forEach(clearTimeout);clearInterval(this.pollT);clearInterval(this.updT);clearTimeout(this.ut);this.closeStream();window.removeEventListener('online',this.onOnline);document.removeEventListener('visibilitychange',this.onVis);}
  back(){const st=this.state;if(st.search!=null){this.setState({search:null});return true;}if(st.sheet){this.setState({sheet:null});return true;}if(['rapor','import','ayar'].includes(st.tab)){this.setState({tab:'more'});return true;}if(st.tab==='personel'&&st.staffId){this.setState({staffId:null});return true;}if(st.tab!=='pano'){this.setState({tab:'pano',staffId:null});return true;}return false;}
  flash(t){clearTimeout(this.tt);this.setState({toast:t});this.tt=setTimeout(()=>this.setState({toast:''}),2800);}
  persist(){clearTimeout(this.pt);this.pt=setTimeout(()=>{try{const P=this.portal;if(P&&P.preview)return;localStorage.setItem(P?LS_PDB:LS_DB,JSON.stringify(this.db));localStorage.setItem(P?LS_PEND+'.p':LS_PEND,JSON.stringify(this.pending));}catch(e){}},200);}
  setMin(L,dl){const m=Object.assign({ortunc:1,elia:1,spa:1},this.cfg.minSh||{});m[L]=Math.max(0,Math.min(20,m[L]+dl));this.saveCfg(Object.assign({},this.cfg,{minSh:m}));}
  saveCfg(cfg){this.cfg=cfg;if(!this.portal)try{localStorage.setItem(LS_CFG,JSON.stringify(cfg));}catch(e){}this.setState({cfg});}
  queueRem(){if(this.portal)return;clearTimeout(this.rt);this.rt=setTimeout(()=>{const A=NA();if(!A||!A.setReminders)return;try{A.setReminders(JSON.stringify(buildReminders(this.db,this.cfg)));}catch(e){}},1200);}
  commit(fn,msg){const old=this.db;const nd=normDb(fn(JSON.parse(JSON.stringify(old))));this.db=nd;const df=diffDb(old,nd);if(this.portal){const mg=this.mg;Object.keys(df).forEach(k=>{const ok=mg?(k.indexOf('meta/')!==0||k==='meta/digest'||k==='meta/pub'):(k.indexOf('reqs/')===0||k.indexOf('ev/')===0);if(!ok)delete df[k];});}Object.assign(this.pending,df);this.setState({db:nd});this.persist();this.queueRem();this.flush();this.queueMirror(1500);if(msg)this.flash(msg);}
  applyDb(d){this.db=d;this.setState({db:d});this.persist();this.queueRem();}
  closeStream(){['es','es2'].forEach(k=>{if(this[k]){try{this[k].close();}catch(e){}this[k]=null;}});}
  openStream(){if(isV2(this.portal))return this.openStreamV2();this.closeStream();const c=this.cfg;if(!c.on||typeof EventSource==='undefined')return;
    try{const es=new EventSource(cBase(c)+cQ(c));this.es=es;
      const h=e=>{let m;try{m=JSON.parse(e.data);}catch(x){return;}if(m&&typeof m.path==='string')this.remote(m.path,m.data,e.type==='patch');};
      es.addEventListener('put',h);es.addEventListener('patch',h);
      es.addEventListener('cancel',()=>{this.setState({sync:'error',syncErr:errTxt('401')});this.closeStream();});
      es.addEventListener('auth_revoked',()=>{this.setState({sync:'error',syncErr:errTxt('401')});this.closeStream();});
      es.onopen=()=>{this.setState({sync:Object.keys(this.pending).length?'pending':'ok'});this.flush();};
      es.onerror=()=>this.setState({sync:navigator.onLine===false?'offline':'retry'});
    }catch(e){this.setState({sync:'error',syncErr:errTxt(e)});}}
  openStreamV2(){this.closeStream();const P=this.portal,u=P.u.replace(/\/+$/,'');if(typeof EventSource==='undefined')return;
    this.pv=this.pv||{pub:null,me:null};
    const mkEs=(k,url)=>{const es=new EventSource(url);const h=e=>{let m;try{m=JSON.parse(e.data);}catch(x){return;}if(m&&typeof m.path==='string')this.remoteV2(k,m.path,m.data,e.type==='patch');};
      es.addEventListener('put',h);es.addEventListener('patch',h);
      const bad=()=>this.setState({sync:'error',syncErr:errTxt('401')});es.addEventListener('cancel',bad);es.addEventListener('auth_revoked',bad);
      es.onopen=()=>{this.setState({sync:Object.keys(this.pending).length?'pending':'ok'});this.flush();};
      es.onerror=()=>this.setState({sync:navigator.onLine===false?'offline':'retry'});return es;};
    try{this.es=mkEs('pub',u+'/pub/'+encodeURIComponent(P.p)+'.json');this.es2=mkEs('me',u+'/portal/'+encodeURIComponent(P.c)+'.json');}catch(e){this.setState({sync:'error',syncErr:errTxt(e)});}}
  remoteV2(k,path,data,isPatch){const pv=this.pv,o={x:pv[k]},segs=['x'].concat(path.split('/').filter(Boolean));
    if(isPatch)Object.keys(data||{}).forEach(kk=>setPath(o,segs.concat(kk.split('/')),data[kk]));else setPath(o,segs,data);
    pv[k]=o.x&&typeof o.x==='object'?o.x:null;pv['got_'+k]=true;if(pv.got_pub&&pv.got_me)this.applyV2();}
  /* ekip çizelgesi arşivi: dizin + ayrılan personel bir kez, haftalar bakıldıkça indirilir; cihazda saklanır (çevrimdışı) */
  archInit(hk){let A=this.arch;if(!A){const s=loadJ(LS_PARCH,null);A=this.arch=s&&typeof s==='object'&&s.w?Object.assign(ARCH0(s.k),s,{got:false}):ARCH0('');}
    if(A.k!==(hk||'')){A=this.arch=ARCH0(hk);this.archSave();}
    if(hk&&!A.got&&!this.archIdxBusy){this.archIdxBusy=true;const u=this.portal.u.replace(/\/+$/,'')+'/pub/'+encodeURIComponent(hk);
      Promise.all([fetch(u+'/idx.json').then(r=>r.ok?r.json():Promise.reject(r.status)),fetch(u+'/staff.json').then(r=>r.ok?r.json():Promise.reject(r.status))])
        .then(([idx,stf])=>{if(this.arch.k!==hk)return;this.archIdxErr=false;this.arch.idx=idx&&typeof idx==='object'?idx:{};this.arch.staff=stf&&typeof stf==='object'?stf:{};this.arch.got=true;Object.keys(this.arch.w).forEach(w=>{if(!this.arch.idx[w])delete this.arch.w[w];});this.archSave();this.applyV2();})
        .catch(()=>{this.archIdxErr=true;this.setState({archT:Date.now()});}).finally(()=>{this.archIdxBusy=false;});}
    return A;}
  archSave(){try{const A=this.arch,ks=Object.keys(A.w).sort();while(ks.length>60)delete A.w[ks.shift()];localStorage.setItem(LS_PARCH,JSON.stringify({k:A.k,idx:A.idx,staff:A.staff,w:A.w}));}catch(e){}}
  /* 'var' | 'yukleniyor' | 'yok' */
  archNeed(w,minW){const A=this.arch;if(!isV2(this.portal)||!A||!A.k)return 'yok';if(A.w[w])return 'var';if(!A.idx[w]||(minW&&w<minW))return A.got||this.archIdxErr?'yok':'yukleniyor';
    this.archBusy=this.archBusy||{};if(this.archBusy[w]==='err')return 'yok';
    if(!this.archBusy[w]){this.archBusy[w]=1;const hk=A.k;fetch(this.portal.u.replace(/\/+$/,'')+'/pub/'+encodeURIComponent(hk)+'/w/'+w+'.json').then(r=>r.ok?r.json():Promise.reject(r.status))
      .then(d=>{if(this.arch.k!==hk)return;if(d&&d.cells){this.arch.w[w]={src:'plan',pub:true,cells:d.cells};this.archSave();delete this.archBusy[w];this.applyV2();}else{this.archBusy[w]='err';this.setState({archT:Date.now()});}})
      .catch(()=>{this.archBusy[w]='err';this.setState({archT:Date.now()});setTimeout(()=>{if(this.archBusy&&this.archBusy[w]==='err')delete this.archBusy[w];},20000);});}
    return 'yukleniyor';}
  applyV2(){const pv=this.pv,P=this.portal,pub=pv.pub||{},me=pv.me||{},AR=this.archInit(typeof pub.hk==='string'&&pub.hk.length>=20?pub.hk:'');
    const raw={staff:Object.assign({},pub.staff||{}),weeks:{},reqs:Object.assign({},pub.reqs||{}),ev:{}};
    if(me.me&&me.me.name)raw.staff[P.s]=me.me;else delete raw.staff[P.s];
    Object.keys(me.mew||{}).forEach(w=>{raw.weeks[w]={src:'plan',pub:true,cells:{[P.s]:me.mew[w]}};});
    Object.keys(AR.w).forEach(w=>{const c=Object.assign({},AR.w[w].cells);if((me.mew||{})[w])c[P.s]=me.mew[w];raw.weeks[w]={src:'plan',pub:true,cells:c};});
    Object.keys(AR.staff||{}).forEach(id=>{if(!raw.staff[id]&&AR.staff[id]&&AR.staff[id].name)raw.staff[id]=AR.staff[id];});
    Object.keys(pub.weeks||{}).forEach(w=>{raw.weeks[w]=pub.weeks[w];});
    const out=me.out||{};Object.keys(out.reqs||{}).forEach(id=>{if(!raw.reqs[id])raw.reqs[id]=out.reqs[id];});Object.keys(out.del||{}).forEach(id=>{delete raw.reqs[id];});
    Object.keys(this.pending).forEach(kk=>setPath(raw,kk.split('/'),this.pending[kk]));
    this.applyDb(normDb(raw));this.setState({pLoaded:true,lastSync:Date.now(),sync:Object.keys(this.pending).length?'pending':'ok'});}
  /* --- yönetici tarafı: personel aynaları (pub/<anahtar>, portal/<pin>) --- */
  canMirror(){return !!this.cfg.on&&!isV2(this.portal)&&(!this.portal||(!!this.mg&&!this.portal.preview))&&this.state.lastSync>0;}
  queueMirror(ms){if(isV2(this.portal))return;clearTimeout(this.mt);this.mt=setTimeout(()=>this.mirror(),ms||2500);}
  buildMirror(){const db=this.db,all=Object.values(db.staff),pubK=(db.meta||{}).pub;if(!pubK)return null;
    const CUR=wkStart(TODAY),lo=addD(CUR,-28),hi=addD(CUR,35),M={},VWc={},VW=w=>VWc[w]||(VWc[w]=weekView(db,w,all));
    const cellOut=c=>!c||!c.raw||c.type==='pre'||c.type==='empty'?null:Object.assign({raw:c.raw,loc:c.loc},c.shOv?{sh:c.shift}:{},c.loc2?{sp:{loc:c.loc2,t:c.at}}:{},c.note?{note:c.note}:{},c.gor?{gor:true}:{});
    const wks=Object.keys(db.weeks).filter(w=>{const v=VW(w);return v.kind==='import'||(v.kind==='plan'&&v.pub);});
    const st={};all.forEach(s=>{if(s.status==='left'&&!(s.exit&&s.exit.d>=lo))return;st[s.id]={name:s.name,key:s.key||norm(s.name),role:s.role,home:s.home,start:s.start,status:s.status,exit:s.exit?{d:s.exit.d}:null,no:s.no||null,ord:s.ord||0};});
    const pw={};wks.filter(w=>w>=lo&&w<=hi).forEach(w=>{const v=VW(w),cells={};Object.keys(v.cells).forEach(id=>{if(st[id])cells[id]=v.cells[id].map(cellOut);});pw[w]={src:'plan',pub:true,cells};});
    const rq={};Object.values(db.reqs).forEach(r=>{if(r.to>=lo&&(!r.who||st[r.who]))rq[r.id]=r;});
    M['pub/'+pubK+'/staff']=st;M['pub/'+pubK+'/weeks']=pw;M['pub/'+pubK+'/reqs']=rq;
    /* arşiv: −4 haftadan eski ekip çizelgesi ayrı anahtarda (pub/<pubh>), hafta hafta; personel yalnızca baktığı haftayı indirir */
    const hk=(db.meta||{}).pubh;
    if(hk){const idx={},hs={};
      wks.filter(w=>w<lo).forEach(w=>{const v=VW(w),cells={};Object.keys(v.cells).forEach(id=>{const s=db.staff[id];if(!s)return;const row=v.cells[id].map(cellOut);if(!row.some(Boolean))return;cells[id]=row;
          if(!st[id])hs[id]={name:s.name,key:s.key||norm(s.name),role:s.role,home:s.home,start:s.start,status:s.status,exit:s.exit?{d:s.exit.d}:null,ord:s.ord||0};});
        if(Object.keys(cells).length){M['pub/'+hk+'/w/'+w]={src:'plan',pub:true,cells};idx[w]=1;}});
      M['pub/'+hk+'/idx']=idx;M['pub/'+hk+'/staff']=hs;M['pub/'+pubK+'/hk']=hk;}
    all.forEach(s=>{if(!s.pin||s.status==='left')return;const mew={};wks.forEach(w=>{const c=VW(w).cells[s.id];if(c&&(w<lo||w>hi))mew[w]=c.map(cellOut);});M['portal/'+s.pin+'/me']=s;M['portal/'+s.pin+'/mew']=mew;});
    return M;}
  async mirror(){if(!this.canMirror()||this.mirBusy)return;
    {const mt=this.db.meta||{};if(!mt.pub||(!mt.pubh&&!this.portal)){if(this.portal)return;this.commit(d=>{const m=d.meta||{};d.meta=Object.assign({},m,m.pub?{}:{pub:rnd(24)},m.pubh?{}:{pubh:rnd(24)});return d;});return;}}
    const M=this.buildMirror();if(!M)return;const prev=this.mirPrev||{},body={},cur={};
    /* arşiv haftaları büyük: bu cihaz aynı içeriği daha önce gönderdiyse yeniden göndermez (özetler cihazda saklanır) */
    const hk=(this.db.meta||{}).pubh||'',ah=loadJ(LS_ARCH,null),aOld=ah&&ah.k===hk?ah.h||{}:{},aNew={},aPre=hk?'pub/'+hk+'/':'';
    Object.keys(M).forEach(k=>{const j=JSON.stringify(M[k]);cur[k]=j;if(aPre&&k.indexOf(aPre)===0){const h=h32(j);aNew[k]=h;if(aOld[k]===h)return;}if(prev[k]!==j)body[k]=M[k];});
    const now=Array.from(new Set(Object.keys(M).filter(k=>k.indexOf('portal/')===0).map(k=>k.split('/')[1])));
    (loadJ('turno.mir.v1',[])||[]).forEach(p=>{if(now.indexOf(p)<0)body['portal/'+p]=null;});
    if(!Object.keys(body).length)return;this.mirBusy=true;
    try{const c=this.cfg,r=await fetch(c.url.replace(/\/+$/,'')+'/'+cQ(c),{method:'PATCH',body:JSON.stringify(body)});if(!r.ok)throw new Error('HTTP '+r.status);
      this.mirPrev=cur;try{localStorage.setItem('turno.mir.v1',JSON.stringify(now));if(hk)localStorage.setItem(LS_ARCH,JSON.stringify({k:hk,h:aNew}));}catch(e){}if(this.state.mirErr)this.setState({mirErr:''});}
    catch(e){const t=/401|403/.test(String(e&&e.message))?'rules':'net';if(this.state.mirErr!==t)this.setState({mirErr:t});clearTimeout(this.mt);this.mt=setTimeout(()=>this.mirror(),60000);}
    finally{this.mirBusy=false;}}
  async pollOut(){if(!this.canMirror()||this.polling||this.state.mirErr==='rules')return;this.polling=true;
    try{const c=this.cfg,u=c.url.replace(/\/+$/,''),okD=d=>/^\d{4}-\d{2}-\d{2}$/.test(d||''),okId=x=>/^[A-Za-z0-9_-]{1,40}$/.test(x),S=(x,n)=>String(x==null?'':x).slice(0,n);
      for(const s of Object.values(this.db.staff).filter(x=>x.pin&&x.status!=='left')){let o=null;
        try{const r=await fetch(u+'/portal/'+encodeURIComponent(s.pin)+'/out'+cQ(c));if(!r.ok)continue;o=await r.json();}catch(e){break;}
        if(!o||typeof o!=='object')continue;const clr={};
        this.commit(d=>{
          Object.keys(o.reqs||{}).forEach(id=>{const r=o.reqs[id];clr['out/reqs/'+id]=null;if(!r||!okId(id)||!okD(r.from)||!okD(r.to))return;const ex=d.reqs[id];if(ex&&(ex.who!==s.id||ex.status!=='bekliyor'))return;
            const kind=['izin','vardiya','not'].indexOf(r.kind)>=0?r.kind:'not';
            d.reqs[id]={id,who:s.id,src:'portal',from:r.from,to:r.to<r.from?r.from:r.to,kind,code:kind==='izin'?S(r.code,12):'',val:kind==='vardiya'?S(r.val,11):'',loc:LOC[r.loc]?r.loc:'',text:S(r.text,300),status:kind==='not'?'not':'bekliyor',by:s.name+' · portal',at:+r.at||Date.now()};});
          Object.keys(o.del||{}).forEach(id=>{clr['out/del/'+id]=null;const ex=d.reqs[id];if(ex&&ex.who===s.id&&ex.status==='bekliyor')delete d.reqs[id];});
          Object.keys(o.ev||{}).forEach(id=>{clr['out/ev/'+id]=null;const e=o.ev[id];if(!e||!okId(id))return;d.ev=Object.assign({},d.ev,{[id]:{at:+e.at||Date.now(),t:S(e.t,120),b:S(e.b,400),by:s.name}});});
          return d;});
        if(Object.keys(clr).length){clearTimeout(this.mt);await this.mirror();try{await fetch(u+'/portal/'+encodeURIComponent(s.pin)+cQ(c),{method:'PATCH',body:JSON.stringify(clr)});}catch(e){}}}
    }finally{this.polling=false;}}
  async rotate(){const c=this.cfg;if(!c.on||this.portal||this.rotating)return;
    if(this.state.mirErr==='rules'){this.flash('Önce veritabanı kuralları güncellenmeli');return;}
    if(Object.keys(this.pending).length){this.flash('Gönderilmeyi bekleyen değişiklik var · birazdan tekrar deneyin');return;}
    this.rotating=true;const u=c.url.replace(/\/+$/,''),old=this.db,oldPub=(old.meta||{}).pub,oldPubh=(old.meta||{}).pubh,oldPins=Object.values(old.staff).map(s=>s.pin).filter(Boolean);
    const nd=JSON.parse(JSON.stringify(old));Object.values(nd.staff).forEach(s=>{if(s.pin)s.pin=mkPin();});nd.meta=Object.assign({},nd.meta,{pub:rnd(24),pubh:rnd(24)});
    const nc=Object.assign({},c,{team:rnd(24)});this.closeStream();clearTimeout(this.mt);this.setState({sync:'connecting',rotAsk:false});
    try{let r=await fetch(cBase(nc)+cQ(nc),{method:'PUT',body:JSON.stringify(nd)});if(!r.ok)throw new Error('HTTP '+r.status);
      const body={['teams/'+c.team]:{moved:Date.now()}};if(oldPub)body['pub/'+oldPub]=null;if(oldPubh)body['pub/'+oldPubh]=null;oldPins.forEach(p=>{body['portal/'+p]=null;});
      r=await fetch(u+'/'+cQ(c),{method:'PATCH',body:JSON.stringify(body)});if(!r.ok)throw new Error('HTTP '+r.status);
      this.mirPrev={};try{localStorage.removeItem('turno.mir.v1');localStorage.removeItem(LS_ARCH);}catch(e){}this.pending={};this.applyDb(normDb(nd));this.saveCfg(Object.assign(nc,{on:true}));
      this.setState(s=>({sync:'ok',lastSync:Date.now(),rotDone:true,cfgForm:Object.assign({},s.cfgForm,{team:nc.team})}));this.openStream();this.queueMirror(300);this.flash('Ekip kodu ve tüm bağlantılar yenilendi');}
    catch(e){this.setState({sync:'error',syncErr:errTxt(e)});this.flash('Yenilenemedi · '+errTxt(e));this.openStream();}
    finally{this.rotating=false;}}
  copyRules(){const A=NA();if(navigator.clipboard)navigator.clipboard.writeText(RULES).then(()=>this.flash('Kurallar kopyalandı'),()=>{if(A&&A.shareText)A.shareText(RULES);});else if(A&&A.shareText)A.shareText(RULES);}
  remote(path,data,isPatch){
    if(!path.split('/').filter(Boolean).length&&!isPatch&&data&&data.moved&&!data.staff){this.closeStream();if(this.portal){this.applyDb(normDb({}));this.setState({pLoaded:true});}else{this.saveCfg(Object.assign({},this.cfg,{on:false}));this.setState({sync:'off'});this.flash('Ekip kodu yenilendi · Ayarlar’dan yeni bağlantı kodunu girin');}return;}
    let raw=JSON.parse(JSON.stringify(this.db));const segs=path.split('/').filter(Boolean);
    if(!segs.length){if(isPatch)Object.keys(data||{}).forEach(k=>setPath(raw,k.split('/'),data[k]));else raw=data&&typeof data==='object'?data:{};}
    else if(isPatch)Object.keys(data||{}).forEach(k=>setPath(raw,segs.concat(k.split('/')),data[k]));
    else setPath(raw,segs,data);
    Object.keys(this.pending).forEach(k=>setPath(raw,k.split('/'),this.pending[k]));
    const d=normDb(raw);
    if(!this.portal&&!segs.length&&!isPatch&&!Object.keys(d.staff).length&&Object.keys(this.db.staff).length){this.pending=Object.assign(diffDb({},this.db),this.pending);this.flush();return;}
    this.applyDb(d);setTimeout(()=>this.checkDigest(),1500);this.setState({pLoaded:true,lastSync:Date.now(),sync:Object.keys(this.pending).length?'pending':'ok'});this.queueMirror(3000);if(!this.polled){this.polled=true;setTimeout(()=>this.pollOut(),5000);}}
  async flush(){const c=this.cfg;if(!c.on||this.flushing)return;const keys=Object.keys(this.pending);if(!keys.length)return;
    this.flushing=true;const body={};keys.forEach(k=>body[k]=this.pending[k]);
    const V2=isV2(this.portal);let wire=body,url=V2?null:cBase(c)+cQ(c);
    if(V2){wire={};keys.forEach(k=>{const v=body[k];if(k.indexOf('reqs/')===0){wire['out/'+k]=v;if(v==null)wire['out/del/'+k.slice(5)]=true;}else if(k.indexOf('ev/')===0)wire['out/'+k]=v;});url=this.portal.u.replace(/\/+$/,'')+'/portal/'+encodeURIComponent(this.portal.c)+'.json';}
    try{const r=await fetch(url,{method:'PATCH',body:JSON.stringify(wire)});if(!r.ok)throw new Error('HTTP '+r.status);
      keys.forEach(k=>{if(JSON.stringify(this.pending[k])===JSON.stringify(body[k]))delete this.pending[k];});this.persist();
      this.setState({sync:'ok',lastSync:Date.now(),syncErr:''});}
    catch(e){this.setState({sync:navigator.onLine===false?'offline':'error',syncErr:errTxt(e)});clearTimeout(this.ft);this.ft=setTimeout(()=>this.flush(),20000);}
    finally{this.flushing=false;if(Object.keys(this.pending).length&&this.state.sync==='ok')setTimeout(()=>this.flush(),300);}}
  async cloudConnect(){const f=this.state.cfgForm;let url=(f.url||'').trim(),team=(f.team||'').trim().replace(/[.#$\[\]\/]/g,'-');
    if(!url||!team){this.flash('Veritabanı adresi ve ekip kodu gerekli');return;}
    if(!/^https?:\/\//.test(url))url='https://'+url;
    const cfg=Object.assign({},this.cfg,{url,team,secret:(f.secret||'').trim(),user:(f.user||'').trim()});
    this.closeStream();this.setState({sync:'connecting',syncErr:''});
    try{const r=await fetch(cBase(cfg)+cQ(cfg));if(!r.ok)throw new Error('HTTP '+r.status);const remote=await r.json();if(remote&&remote.moved&&!remote.staff)throw new Error('Bu ekip kodu yenilendi; yeni bağlantı kodunu kullanın');
      if(remote&&remote.staff&&Object.keys(remote.staff).length){this.pending={};this.applyDb(normDb(remote));this.flash('Ekip verisi indirildi');}
      else{const p=await fetch(cBase(cfg)+cQ(cfg),{method:'PUT',body:JSON.stringify(this.db)});if(!p.ok)throw new Error('HTTP '+p.status);this.pending={};this.persist();this.flash('Veriler buluta yüklendi · ekip hazır');}
      this.saveCfg(Object.assign(cfg,{on:true}));this.setState({sync:'ok',lastSync:Date.now(),cfgForm:Object.assign({},f,{url,team})});this.openStream();
    }catch(e){this.setState({sync:this.cfg.on?'error':'off',syncErr:errTxt(e)});this.flash('Bağlanılamadı · '+errTxt(e));if(this.cfg.on)this.openStream();}}
  cloudOff(){this.closeStream();this.saveCfg(Object.assign({},this.cfg,{on:false}));this.setState({sync:'off'});this.flash('Bulut bağlantısı kapatıldı · veriler bu cihazda kaldı');}
  shareCode(){const c=this.cfg;if(!c.on)return;const code='TURNO1|'+c.url+'|'+c.team+'|'+(c.secret||'');
    const text='Turno ekip bağlantı kodu:\n'+code+'\n\nTurno > Ayarlar > Bağlantı kodu alanına yapıştırıp Bağlan’a dokunun.';const A=NA();
    if(A&&A.shareText){A.shareText(text);return;}
    if(navigator.share){navigator.share({text}).catch(()=>{});return;}
    if(navigator.clipboard)navigator.clipboard.writeText(code).then(()=>this.flash('Kod kopyalandı'),()=>{});}
  onCode(v){const p=String(v||'').trim().split('|');const o={code:v};if(p[0]==='TURNO1'&&p.length>=3){o.url=p[1];o.team=p[2];o.secret=p[3]||'';}
    this.setState(s=>({cfgForm:Object.assign({},s.cfgForm,o)}));if(o.url)this.flash('Kod okundu · Bağlan’a dokunun');}
  toggleNotif(k){const n=Object.assign({},this.cfg.notif);n[k]=n[k]===false;this.saveCfg(Object.assign({},this.cfg,{notif:n}));this.queueRem();}
  backupExport(){const txt=JSON.stringify(this.db,null,1),name='turno-yedek-'+TODAY+'.json',A=NA();
    if(A&&A.exportText){A.exportText(name,'application/json',txt);return;}
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();a.remove();this.flash(name+' indirildi');}
  async onJson(e){const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;
    try{const d=normDb(JSON.parse(await f.text()));if(!Object.keys(d.staff).length)throw new Error('Yedekte personel yok.');
      if(!window.confirm('Mevcut veriler yedektekiyle değiştirilsin mi?'+(this.cfg.on?' Ekipteki herkes için geçerli olur.':'')))return;
      this.commit(()=>d,'Yedek geri yüklendi · '+Object.keys(d.staff).length+' personel');}catch(err){this.flash('Yedek okunamadı · '+(err.message||err));}}
  async onFile(e){const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;
    this.setState({tab:'import',step:1,parseErr:'',parsingFile:f.name});
    try{const sheets=await readXlsx(f);const res=sheets.map(parseGrid).filter(r=>r&&r.rows.length);
      if(!res.length)throw new Error('Çizelge bulunamadı. “Günler” satırında 7 günlük tarih ve altında personel satırları olmalı.');
      res.sort((a,b)=>a.w<b.w?1:-1);this.setState({parsed:Object.assign(res[0],{file:f.name}),step:2});}
    catch(err){this.setState({step:0,parseErr:String(err.message||err)});}}
  applyImport(){const P=this.state.parsed;if(!P)return;const all=Object.values(this.db.staff);const SC=scanRows(P.rows,all,P.w,this.db.dismissed);
    this.commit(d=>{d.weeks[P.w]={src:'import',pub:true,file:P.file,sheet:P.sheet,at:Date.now(),by:this.cfg.user||'',rows:P.rows};return d;});
    const V=weekView(this.db,P.w,Object.values(this.db.staff));let fm=0;Object.keys(V.cells).forEach(id=>V.cells[id].forEach(c=>{if(c)fm+=c.ot;}));
    this.setState({step:3,done:{w:P.w,title:SC.matched.length+' personelin vardiyası, '+sa(fm)+' fazla mesai ve izin kodları hanelere yazıldı.'},parsed:null});
    this.flash(SC.matched.length+' personelin hanesine yazıldı');}
  pdfHtml(R){const h=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
    return '<!doctype html><html><head><meta charset="utf-8"><title>'+h(R.fileBase)+'</title><style>@page{size:A4 landscape;margin:12mm}*{box-sizing:border-box}body{margin:0;background:#fff;color:#201e1d;font-family:Archivo,Arial,Helvetica,sans-serif;font-size:9.5pt}h1{font-size:17pt;margin:0 0 2pt;letter-spacing:-.01em}.k{color:#ae1800;font-size:8pt;text-transform:uppercase;letter-spacing:.1em;margin:0 0 4pt}.m{color:#605d5d;margin:0 0 10pt}.s{display:flex;gap:28pt;padding:8pt 0;margin:0 0 10pt;border-top:2px solid #201e1d;border-bottom:2px solid #201e1d}.s b{display:block;font-size:13pt}table{width:100%;border-collapse:collapse}th{text-align:left;font-size:7.5pt;text-transform:uppercase;letter-spacing:.06em;border-bottom:2px solid #201e1d;padding:4pt}td{border-bottom:1px solid #bab6b6;padding:4pt;vertical-align:top}td.r{color:#ae1800;font-weight:700}.f{margin-top:10pt;color:#7d7979;font-size:7.5pt}</style></head><body><p class="k">Turno · '+h(R.perTxt)+'</p><h1>'+h(R.title)+'</h1><p class="m">'+h(R.note)+'</p><div class="s">'+R.summary.map(s=>'<div>'+h(s.k)+'<b>'+h(s.v)+'</b></div>').join('')+'</div><table><thead><tr><th>Kayıt</th><th>Detay</th>'+R.cols.map(c=>'<th>'+h(c)+'</th>').join('')+'</tr></thead><tbody>'+R.rows.map(r=>'<tr><td><b>'+h(r.title)+'</b></td><td>'+h(r.sub)+'</td>'+r.vals.map((v,i)=>'<td'+(r.hi&&r.hi[i]?' class="r"':'')+'>'+h(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table><p class="f">Oluşturma '+fdt(Date.now())+(this.cfg.user?' · '+h(this.cfg.user):'')+'</p></body></html>';}
  async printDoc(R){const imgs=await this.makePdf(R,true);
    return '<!doctype html><html><head><meta charset="utf-8"><title>'+R.fileBase+'</title><style>@page{size:A4 landscape;margin:0}html,body{margin:0;padding:0;background:#fff}img{display:block;width:297mm;height:210mm;page-break-after:always;break-after:page}img:last-child{page-break-after:auto;break-after:auto}</style></head><body>'+imgs.map(u=>'<img src="'+u+'">').join('')+'</body></html>';}
  shareText(R){return R.title+'\n'+R.perTxt+'\n\n'+R.summary.map(s=>'• '+s.k+': '+s.v).join('\n');}
  dl(u,name){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([u],{type:'application/pdf'}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);}
  async makePdf(R,asImgs){try{await document.fonts.ready;}catch(e){}
    const W=1754,H=1240,M=72,FF='Archivo, Arial, Helvetica, sans-serif',INKH='#201e1d',REDH='#ae1800',GR='#605d5d',LN='#bab6b6';
    const pages=[];let x,y=0;
    const np=()=>{const cv=document.createElement('canvas');cv.width=W;cv.height=H;x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);pages.push(cv);y=M;
      x.font='400 18px '+FF;x.fillStyle=GR;x.fillText('Turno · '+R.title,M,H-40);x.textAlign='right';x.fillText('Sayfa '+pages.length,W-M,H-40);x.textAlign='left';};
    const need=h=>{if(y+h>H-90)np();};
    const fit=(s,w)=>{s=String(s);if(x.measureText(s).width<=w)return s;while(s.length>1&&x.measureText(s+'…').width>w)s=s.slice(0,-1);return s+'…';};
    const wrap=(s,w)=>{const out=[];let cur='';String(s||'').split(' ').forEach(wd=>{const n=cur?cur+' '+wd:wd;if(x.measureText(n).width>w&&cur){out.push(cur);cur=wd;}else cur=n;});if(cur)out.push(cur);return out;};
    const rule=h=>{x.fillStyle=INKH;x.fillRect(M,y,W-2*M,h);y+=h;};
    const right=(s,yy)=>{x.textAlign='right';x.fillText(s,W-M,yy);x.textAlign='left';};
    np();
    x.font='700 20px '+FF;x.fillStyle=REDH;x.fillText(('Turno · '+R.perTxt).toLocaleUpperCase('tr'),M,y+20);y+=52;
    x.font='800 46px '+FF;x.fillStyle=INKH;wrap(R.title,W-2*M).forEach(l=>{x.fillText(l,M,y+40);y+=54;});
    x.font='400 22px '+FF;x.fillStyle=GR;wrap(R.note,W-2*M).forEach(l=>{x.fillText(l,M,y+24);y+=32;});y+=16;
    rule(3);const sw=(W-2*M)/Math.max(1,R.summary.length);
    R.summary.forEach((s,i)=>{const sx=M+i*sw;x.font='400 20px '+FF;x.fillStyle=GR;x.fillText(fit(s.k,sw-24),sx,y+34);x.font='800 36px '+FF;x.fillStyle=INKH;x.fillText(fit(s.v,sw-24),sx,y+78);});
    y+=100;rule(3);y+=32;
    R.sections.forEach(sc=>{need(100);x.font='800 28px '+FF;x.fillStyle=INKH;x.fillText(sc.title,M,y+28);x.font='400 20px '+FF;x.fillStyle=GR;right(sc.sub,y+28);y+=46;
      const LW=380,VW=360,BW=W-2*M-LW-VW-24;
      sc.bars.forEach(b=>{need(40);x.font='600 22px '+FF;x.fillStyle=INKH;x.fillText(fit(b.label,LW-20),M,y+26);x.fillStyle='#e7e5e5';x.fillRect(M+LW,y+9,BW,22);x.fillStyle=b.bg;x.fillRect(M+LW,y+9,BW*parseFloat(b.w)/100,22);x.font='400 22px '+FF;x.fillStyle=GR;right(fit(b.v,VW),y+26);y+=40;});
      sc.days.forEach(dy=>{need(48);x.fillStyle=LN;x.fillRect(M,y,W-2*M,1);x.font='600 22px '+FF;x.fillStyle=INKH;x.fillText(dy.label,M,y+32);x.font='400 18px '+FF;x.fillStyle=GR;x.fillText(dy.v,M+150,y+32);
        let cx=M+260;x.font='700 20px '+FF;dy.chips.forEach(ch=>{const tw=x.measureText(ch.t).width+20;if(cx+tw>W-M){cx=M+260;y+=40;need(48);}x.fillStyle=ch.bg;x.fillRect(cx,y+8,tw,32);x.fillStyle=ch.fg;x.fillText(ch.t,cx+10,y+31);cx+=tw+8;});y+=46;});
      y+=28;});
    need(140);x.font='800 28px '+FF;x.fillStyle=INKH;x.fillText(R.listLabel,M,y+28);x.font='400 20px '+FF;x.fillStyle=GR;right(R.count,y+28);y+=48;
    const c0=380,cw=(W-2*M-c0)/Math.max(1,R.cols.length);
    const head=()=>{x.font='700 18px '+FF;x.fillStyle=INKH;x.fillText('KAYIT',M+8,y+24);R.cols.forEach((c,i)=>x.fillText(fit(String(c).toLocaleUpperCase('tr'),cw-16),M+c0+i*cw+8,y+24));y+=36;rule(3);};
    head();
    R.rows.forEach(r=>{if(y+64>H-90){np();head();}
      x.font='700 22px '+FF;x.fillStyle=INKH;x.fillText(fit(r.title,c0-16),M+8,y+30);x.font='400 18px '+FF;x.fillStyle=GR;x.fillText(fit(r.sub,c0-16),M+8,y+54);
      r.cells.forEach((c,i)=>{const cx=M+c0+i*cw;if(c.key){x.fillStyle=c.hx.bg;x.fillRect(cx+2,y+6,cw-4,52);}x.font='600 21px '+FF;x.fillStyle=c.key?c.hx.fg:(c.hi?REDH:INKH);x.fillText(fit(c.v,cw-16),cx+8,y+40);});
      y+=64;x.fillStyle=LN;x.fillRect(M,y-1,W-2*M,1);});
    if(R.warns&&R.warns.length){y+=24;need(80);x.font='800 28px '+FF;x.fillStyle=REDH;x.fillText('Uyarılar',M,y+28);y+=48;
      R.warns.forEach(w=>{x.font='400 22px '+FF;const ls=wrap(w.name+' '+w.text,W-2*M-40);need(ls.length*32+12);x.fillStyle=REDH;x.fillRect(M,y+8,8,8+ (ls.length-1)*32);
        ls.forEach((l,i)=>{x.fillStyle=INKH;x.font=(i===0?'400 ':'400 ')+'22px '+FF;x.fillText(l,M+28,y+24);y+=32;});y+=10;});}
    y+=16;need(30);x.font='400 18px '+FF;x.fillStyle=GR;x.fillText('Oluşturma '+fdt(Date.now())+(this.cfg.user?' · '+this.cfg.user:''),M,y+20);
    if(asImgs)return pages.map(cv=>cv.toDataURL('image/jpeg',0.9));
    const enc=new TextEncoder(),parts=[],offs=[];let len=0;
    const push=d=>{const b=typeof d==='string'?enc.encode(d):d;parts.push(b);len+=b.length;};
    const obj=(n,f)=>{offs[n]=len;push(n+' 0 obj\n');f();push('\nendobj\n');};
    const N=pages.length,kids=[];for(let i=0;i<N;i++)kids.push((3+i*3)+' 0 R');
    push('%PDF-1.4\n');
    obj(1,()=>push('<< /Type /Catalog /Pages 2 0 R >>'));
    obj(2,()=>push('<< /Type /Pages /Kids ['+kids.join(' ')+'] /Count '+N+' >>'));
    pages.forEach((cv,i)=>{const p=3+i*3,ds=cv.toDataURL('image/jpeg',0.86),bin=atob(ds.slice(ds.indexOf(',')+1)),jpg=new Uint8Array(bin.length);for(let k=0;k<bin.length;k++)jpg[k]=bin.charCodeAt(k);
      const cs='q 842 0 0 595 0 0 cm /Im0 Do Q';
      obj(p,()=>push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /XObject << /Im0 '+(p+2)+' 0 R >> >> /Contents '+(p+1)+' 0 R >>'));
      obj(p+1,()=>push('<< /Length '+cs.length+' >>\nstream\n'+cs+'\nendstream'));
      obj(p+2,()=>{push('<< /Type /XObject /Subtype /Image /Width '+W+' /Height '+H+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.length+' >>\nstream\n');push(jpg);push('\nendstream');});});
    const tot=3+N*3,xr=len;let s='xref\n0 '+tot+'\n0000000000 65535 f \n';for(let n=1;n<tot;n++)s+=String(offs[n]).padStart(10,'0')+' 00000 n \n';
    push(s+'trailer\n<< /Size '+tot+' /Root 1 0 R >>\nstartxref\n'+xr+'\n%%EOF');
    const out=new Uint8Array(len);let o=0;parts.forEach(b=>{out.set(b,o);o+=b.length;});return out;}
  async exportPdf(){const R=this._R;if(!R||R.empty)return;const A=NA(),name=R.fileBase+'.pdf';
    try{
      if(A&&A.openPdfB64){this.flash('PDF hazırlanıyor…');A.openPdfB64(name,b64(await this.makePdf(R)));return;}
      if(A&&A.sharePdfB64){this.flash('PDF hazır · “PDF görüntüleyici” veya “Drive” ile açın');A.sharePdfB64(name,b64(await this.makePdf(R)),'');return;}
      const u=URL.createObjectURL(new Blob([await this.makePdf(R)],{type:'application/pdf'}));const fr=document.createElement('iframe');fr.style.cssText='position:fixed;width:0;height:0;border:0;right:0;bottom:0';fr.src=u;
      fr.onload=()=>{try{fr.contentWindow.focus();fr.contentWindow.print();}catch(e){window.open(u,'_blank');}setTimeout(()=>{fr.remove();URL.revokeObjectURL(u);},60000);};document.body.appendChild(fr);
    }catch(e){this.flash('PDF oluşturulamadı');}}
  async sharePdf(){const R=this._R;if(!R||R.empty)return;const A=NA(),name=R.fileBase+'.pdf',text=this.shareText(R);
    try{
      if(A&&A.sharePdfB64){this.flash('PDF hazırlanıyor…');A.sharePdfB64(name,b64(await this.makePdf(R)),text);return;}
      if(A&&A.sharePdf){A.sharePdf(name,this.pdfHtml(R),text);this.flash('PDF hazırlanıyor…');return;}
      if(A&&A.shareText){A.shareText(text);return;}
      const u=await this.makePdf(R),f=new File([u],name,{type:'application/pdf'});
      if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:R.title,text});}catch(e){}return;}
      this.dl(u,name);window.open('https://wa.me/?text='+encodeURIComponent(text),'_blank');this.flash('PDF indirildi · WhatsApp’ta sohbete ekleyin');
    }catch(e){this.flash('PDF oluşturulamadı');}}
  buildReport(C,E,VW,all){
    const st=this.state,rp=st.rp;const Y0=+TODAY.slice(0,4)-1,wks0=Object.keys(this.db.weeks).sort()[0],one0=all.find(s=>s.id===rp.who),A0=one0?one0.start:(wks0&&wks0<TODAY?wks0:TODAY.slice(0,4)+'-01-01');
    const CUR=wkStart(TODAY),NXT=addD(CUR,7),mS=TODAY.slice(0,8)+'01',mE=addD(addM(mS,1),-1),pS=addM(mS,-1),pE=addD(mS,-1);
    const per={hafta:[CUR,addD(CUR,6),'Haftalık · '+wkLabel(CUR)],sonraki:[NXT,addD(NXT,6),'Haftalık · '+wkLabel(NXT)],ay:[mS,mE,'Aylık · '+MONL[+mS.slice(5,7)-1]+' '+mS.slice(0,4)],gecenay:[pS,pE,'Aylık · '+MONL[+pS.slice(5,7)-1]+' '+pS.slice(0,4)],
      yil:[TODAY.slice(0,4)+'-01-01',TODAY,'Yıllık · '+TODAY.slice(0,4)+' (bugüne kadar)'],gecenyil:[Y0+'-01-01',Y0+'-12-31','Yıllık · '+Y0],tum:[A0,TODAY,(one0?'İşe girişten beri · ':'Tüm kayıtlar · ')+fd(A0)+' – bugün'],
      ozel:(()=>{let f=rp.from||CUR,e=rp.to||addD(CUR,6);if(e<f){const x=f;f=e;e=x;}if(diff(e,f)>1100)e=addD(f,1100);return [f,e,'Özel · '+fd(f)+' – '+fd(e)];})()}[rp.per];
    const [a,b,perTxt]=per;const inR=d=>d>=a&&d<=b;
    const cellAt=(id,d)=>{const v=VW(wkStart(d)),x=v.cells[id],c=x?x[dow(d)]:null;return c&&c.type!=='pre'&&c.type!=='empty'?c:null;};
    const one=all.find(s=>s.id===rp.who);
    const emp=(s,d)=>s.start<=d&&!(s.status==='left'&&s.exit&&s.exit.d<d);
    const staff=all.filter(s=>s.start<=b&&!(s.status==='left'&&s.exit&&s.exit.d<a));
    const list=one?[one]:staff.filter(s=>rp.who==='all'||rp.who==='loc:'+s.home);
    const scope=one?one.name:rp.who==='all'?'Tüm personel':LOC[rp.who.slice(4)].n;
    const days=[];for(let d=a;d<=b;d=addD(d,1))days.push({d,i:dow(d)});
    const loaded=list.some(s=>days.some(x=>cellAt(s.id,x.d)));
    const draft=Array.from(new Set(days.map(x=>wkStart(x.d)))).some(w=>{const v=VW(w);return v.kind==='plan'&&!v.pub;});
    let note='Bakiyeler '+fd(TODAY)+' itibarıyla.'+(draft?' Taslak plan haftaları vardiyada görünür; fazla mesai ve izinler plan yayınlanınca hanelere yazılır.':'');
    let cols=[],rows=[],summary=[];const warns=[];const K=rp.kind;const gun=x=>nf(Math.round(x/DAY*10)/10)+' g · '+sa(x);const sub=s=>s.role+' · '+LOC[s.home].s;
    const isLv=c=>['yillik','eoff','rapor'].includes(c.type);
    if(K==='vardiya'){
      if(!loaded){note='Bu dönem için vardiya yok. Çizelge yükleyin veya Çizelge sekmesinden planlayın.';}
      else if(one){cols=['Vardiya','Lokasyon','Net saat','Mesai','Manuel'];
        rows=days.filter(x=>cellAt(one.id,x.d)).map(({d,i})=>{const c=cellAt(one.id,d),adj=one.adj[d]||0;return {d,title:DN[i]+' '+fd(d),sub:c.type==='work'?c.shift:c.desc,vals:[c.short,c.type==='work'?locLbl(c):'—',c.h?sa(c.h):'—',c.ot?'+'+sa(c.ot):'—',adj?(adj>0?'+':'−')+sa(Math.abs(adj)):'—'],hi:[0,offHome(c,one.home),0,c.ot>0,!!adj],keys:[c.type==='work'?c.short:null]};});
        const ws=days.map(x=>cellAt(one.id,x.d)).filter(Boolean);
        {const lc=[],oc=[];days.forEach(x=>{const c=cellAt(one.id,x.d);if(!c||c.type!=='work')return;if(offHome(c,one.home))lc.push(DN[x.i]+' '+locLbl(c));if(c.ot>0)oc.push(DN[x.i]+' +'+sa(c.ot));});
          if(lc.length)warns.push({name:one.name,text:'dikkat, vardiyanda farklı lokasyon var: '+lc.join(', ')+'.'});
          if(oc.length)warns.push({name:one.name,text:'dikkat, fazla mesaili çalıştığın günler var: '+oc.join(', ')+'.'});}
        summary=[{k:'Çalışılan gün',v:ws.filter(c=>c.type==='work').length},{k:'Net saat',v:sa(sum(ws,c=>c.h))},{k:'Fazla mesai',v:sa(sum(ws,c=>c.ot))},{k:'İzin / OFF',v:ws.filter(c=>c.type!=='work').length+' gün'}];}
      else{const L2=list.filter(s=>days.some(x=>cellAt(s.id,x.d)));
        if(days.length<=7){cols=days.map(x=>DN[x.i]+' '+(+x.d.slice(8))).concat(['Net toplam','Fazla mesai']);
          rows=L2.map(s=>{const cs=days.map(x=>cellAt(s.id,x.d)),ot=sum(cs.filter(Boolean),c=>c.ot||0);return {title:s.name,sub:sub(s),vals:cs.map(c=>c?c.short+(offHome(c,s.home)?' · '+locLbl(c):''):'—').concat([sa(sum(cs.filter(Boolean),c=>c.h)),ot?'+'+sa(ot):'—']),hi:cs.map(c=>!!c&&(c.ot>0||(offHome(c,s.home)))).concat([0,ot>0]),keys:cs.map(c=>c&&c.type==='work'?c.short:null)};});}
        else{cols=['Çalışılan','Net saat','Fazla mesai','OFF','İzin günü','Başka otel'];
          rows=L2.map(s=>{const cs=days.map(x=>cellAt(s.id,x.d)).filter(Boolean);const ot=sum(cs,c=>c.ot);return {title:s.name,sub:sub(s),vals:[cs.filter(c=>c.type==='work').length+' gün',sa(sum(cs,c=>c.h)),ot?'+'+sa(ot):'—',cs.filter(c=>c.type==='off').length+' gün',cs.filter(isLv).length+' gün',cs.filter(c=>offHome(c,s.home)).length+' gün'],hi:[0,0,ot>0,0,0,0]};});}
        L2.forEach(s=>{const lc=[],oc=[];days.forEach(x=>{const c=cellAt(s.id,x.d);if(!c||c.type!=='work')return;if(offHome(c,s.home))lc.push(DN[x.i]+' '+locLbl(c));if(c.ot>0)oc.push(DN[x.i]+' +'+sa(c.ot));});
          if(lc.length)warns.push({name:s.name,text:'dikkat, vardiyanda farklı lokasyon var: '+lc.join(', ')+'.'});
          if(oc.length)warns.push({name:s.name,text:'dikkat, fazla mesaili çalıştığın günler var: '+oc.join(', ')+'.'});});
        const allc=L2.flatMap(s=>days.map(x=>cellAt(s.id,x.d)).filter(Boolean));
        summary=[{k:'Personel',v:L2.length},{k:'Net saat',v:sa(sum(allc,c=>c.h))},{k:'Fazla mesai',v:sa(sum(allc,c=>c.ot))},{k:'İzin / OFF',v:allc.filter(c=>c.type!=='work').length+' gün'}];}
    }
    if(K==='mesai'){
      if(one){const e=E[one.id],c=C[one.id];cols=['Tür','Saat','Durum'];const X=[];
        e.fm.filter(r=>inR(r.d)).forEach(r=>{const ex=EXP(r.d)<=TODAY;X.push({d:r.d,title:fd(r.d),sub:r.src+(r.note?' · '+r.note:''),vals:['Fazla mesai','+'+sa(r.h),ex?fd(EXP(r.d))+' · 1:1,5’e geçti (×1,5)':'1:1 · '+fd(EXP(r.d))+'’e kadar'],hi:[0,0,0]});});
        e.use.filter(u=>inR(u.d)).forEach(u=>X.push({d:u.d,title:fd(u.d),sub:u.src+(u.note?' · '+u.note:''),vals:[u.src==='Erken çıkış'?'Erken çıkış':(u.note||'').startsWith('Eksik')?'Eksik çalışma':'E-OFF','−'+sa(u.h),'1:1,5 → 1:1 → eksi'],hi:[0,0,0]}));
        e.debt.filter(u=>inR(u.d)).forEach(u=>X.push({d:u.d,title:fd(u.d),sub:u.src+(u.note?' · '+u.note:''),vals:['Devir borç','−'+sa(u.h),'1:1 eksi'],hi:[0,1,1]}));
        rows=X.sort((x,y)=>-byD(x,y));
        summary=[{k:'Dönemde eklenen',v:sa(sum(e.fm.filter(r=>inR(r.d)),r=>r.h))},{k:'1:1,5',v:sg(c.p15)},{k:'1:1',v:sg(c.b11)},{k:'Toplam bakiye',v:sg(c.net)}];}
      else{cols=['Dönem +','E-OFF / eksik','Devir borç','1:1,5','1:1','Toplam'];
        rows=list.map(s=>{const e=E[s.id],c=C[s.id],plus=sum(e.fm.filter(r=>inR(r.d)),r=>r.h),up=sum(e.use.filter(u=>inR(u.d)),u=>u.h),dp=sum(e.debt.filter(u=>inR(u.d)),u=>u.h);
          return {title:s.name,sub:sub(s),vals:[plus?'+'+sa(plus):'—',up?'−'+sa(up):'—',dp?'−'+sa(dp):'—',sg(c.p15),sg(c.b11),sg(c.net)],hi:[plus>0,0,dp>0,0,c.b11<0,c.net<0]};});
        summary=[{k:'Personel',v:list.length},{k:'Dönemde eklenen',v:sa(sum(list,s=>sum(E[s.id].fm.filter(r=>inR(r.d)),r=>r.h)))},{k:'Artı bakiyeler',v:sg(sum(list,s=>Math.max(0,C[s.id].net)))},{k:'Eksi bakiyeler',v:sg(sum(list,s=>Math.min(0,C[s.id].net)))}];}
    }
    if(K==='izin'){
      if(one){const e=E[one.id],c=C[one.id];cols=['Tür','Miktar','Kaynak'];const X=[];
        e.yl.filter(y=>inR(y.d)).forEach(y=>X.push({d:y.d,title:fd(y.d),sub:'Yıllık izin'+(y.note?' · '+y.note:''),vals:['Y-İZİN',y.days?'−'+y.days+' gün':'düşülmedi',y.src],hi:[0,y.days>0,0]}));
        (c.hw||[]).filter(h=>inR(h.d)).forEach(h=>X.push({d:h.d,title:h.rt?fd(h.d):wkShort(h.w),sub:h.rt?'Resmi tatile denk gelen H-OFF':'Kullanılmayan hafta tatili',vals:[h.rt?'R-TATİL':'H-OFF yok','1 gün',hwTxt((e.hwx||{})[h.k||h.w])||'Açık'],hi:[0,!(e.hwx||{})[h.k||h.w],0]}));
        e.use.filter(u=>inR(u.d)&&u.src!=='Erken çıkış'&&!(u.note||'').startsWith('Eksik')).forEach(u=>X.push({d:u.d,title:fd(u.d),sub:'Fazla mesai izni',vals:['E-OFF','−'+sa(u.h),u.src],hi:[0,0,0]}));
        e.debt.filter(u=>inR(u.d)).forEach(u=>X.push({d:u.d,title:fd(u.d),sub:'Devir borç',vals:['Devir borç','−'+sa(u.h),u.src],hi:[0,1,0]}));
        c.rapP.filter(p=>inR(p.from)||inR(p.to)).forEach(p=>X.push({d:p.from,title:p.n>1?fd(p.from)+' – '+fd(p.to):fd(p.from),sub:'Raporlu · izinden düşmez',vals:['RAPOR',p.n+' gün',p.src],hi:[0,0,0]}));
        days.forEach(x=>{const cx=cellAt(one.id,x.d);if(cx&&cx.type==='off')X.push({d:x.d,title:fd(x.d),sub:cx.rt?'Resmi tatil · H-OFF sayıldı':'Haftalık izin',vals:[cx.rt?'R-TATİL':'H-OFF','1 gün','Çizelge'],hi:[0,0,0]});});
        rows=X.sort((x,y)=>-byD(x,y));
        {const tot=c.left+c.net/DAY;summary=[{k:tot<-0.05?'Genel · izin borcu':'Genel · izin hakkı',v:(tot>0.05?'+':tot<-0.05?'−':'')+gn(tot)},{k:'Yıllık izin',v:c.left>0?c.left+' gün var':c.left<0?gn(c.left)+' fazla kullanıldı':'Kalan yok'},{k:'Fazla mesai izni',v:sg(c.net)},{k:'Dönemde yıllık izin',v:sum(e.yl.filter(y=>inR(y.d)),y=>y.days)+' gün'},{k:'Dönemde E-OFF',v:e.use.filter(u=>inR(u.d)&&u.note==='E-OFF').length+' gün'},{k:'Dönemde raporlu',v:c.rapD.filter(inR).length+' gün'}];}
        note='Artı (+) izin hakkı, eksi (−) izin borcu demektir · 1 gün = 7,5 sa · raporlu günler izinden düşmez. '+note;}
      else{cols=['Dönemde Y-İZİN','Dönemde E-OFF','Yıllık izin kalan','Fazla mesai izni','Genel ≈ gün','Kull. hafta tatili','Raporlu'];
        rows=list.map(s=>{const c=C[s.id],hn=c.hw.filter(h=>inR(h.d)).length,rn=c.rapD.filter(inR).length;return {title:s.name,sub:sub(s),vals:[(n=>n?n+' gün':'—')(sum(E[s.id].yl.filter(y=>inR(y.d)),y=>y.days)),(n=>n?n+' gün':'—')(E[s.id].use.filter(u=>inR(u.d)&&u.note==='E-OFF').length),c.left+' gün',sg(c.net),(t=>(t>0.05?'+':t<-0.05?'−':'')+gn(t))(c.left+c.net/DAY),hn?hn+' gün':'—',rn?rn+' gün':'—'],hi:[0,0,c.left<0,c.net<0,c.left+c.net/DAY<0,hn>0,0]};});
        note='Artı (+) izin hakkı, eksi (−) izin borcu demektir · 1 gün = 7,5 sa · raporlu günler izinden düşmez. '+note;
        summary=[{k:'Personel',v:list.length},{k:'Dönemde yıllık izin',v:sum(list,s=>sum(E[s.id].yl.filter(y=>inR(y.d)),y=>y.days))+' gün'},{k:'Kalan yıllık · toplam',v:sum(list,s=>C[s.id].left)+' gün'},{k:'Dönemde raporlu',v:sum(list,s=>C[s.id].rapD.filter(inR).length)+' gün'},{k:'Deneme süresinde',v:list.filter(s=>C[s.id].inProb).length+' kişi'}];}
    }
    const sections=[],INKH='#201e1d',NEU='#7d7979';
    const OLV='#56663A',SBG={'#201e1d':'var(--color-text)','#7d7979':'var(--muted)','#ae1800':'var(--tc)','#56663A':'var(--ol)'};
    const bars=its=>{const mx=Math.max(1,...its.map(o=>o.n));return its.map(o=>Object.assign({w:Math.max(2,Math.round(100*o.n/mx))+'%',sbg:SBG[o.bg]||o.bg},o));};
    const long=days.length>62,bk=d=>long?d.slice(0,7):wkStart(d),bkL=k=>long?MON[+k.slice(5,7)-1]+' '+k.slice(0,4):wkShort(k),bkTxt=long?'aylara göre':'haftalara göre';
    const sec=(title,sub,o)=>sections.push(Object.assign({title,sub:sub||'',bars:[],days:[]},o));
    const ppl=one?[one]:list,wcs=[];ppl.forEach(s=>days.forEach(x=>{const c=cellAt(s.id,x.d);if(c)wcs.push({s,d:x.d,c});}));
    const work=wcs.filter(o=>o.c.type==='work'),rest=wcs.filter(o=>o.c.type!=='work');
    const grp=(arr,kf)=>{const g={};arr.forEach(o=>{const k=kf(o);g[k]=g[k]||{n:0,h:0,ot:0};g[k].n++;g[k].h+=o.c.h||0;g[k].ot+=o.c.ot||0;});return g;};
    if(false){
      const g=grp(work,o=>o.c.short),ks=Object.keys(g).sort((x,y)=>g[y].n-g[x].n);
      if(ks.length)sec('Vardiya saatlerine göre',work.length+' vardiya',{bars:bars(ks.map(k=>Object.assign({label:k,n:g[k].n,v:g[k].n+' vardiya · '+sa(g[k].h)},SHC(k))))});
      const lg=grp(work,o=>o.c.loc),lk=Object.keys(lg).sort((x,y)=>lg[y].n-lg[x].n);
      if(lk.length)sec('Lokasyona göre',lk.length+' lokasyon',{bars:bars(lk.map(k=>({label:LOC[k].n,n:lg[k].n,v:lg[k].n+' gün · '+sa(lg[k].h),bg:INKH,fg:'#fff'})))});
      const rg=grp(rest,o=>o.c.short),rk=Object.keys(rg).sort((x,y)=>rg[y].n-rg[x].n);
      if(rk.length)sec('İzin ve OFF günleri',rest.length+' gün',{bars:bars(rk.map(k=>({label:k,n:rg[k].n,v:rg[k].n+' gün',bg:NEU,fg:'#fff'})))});
      if(!one&&days.length<=31){const dl=days.map(x=>{const g2={};let n=0;ppl.forEach(s=>{const c=cellAt(s.id,x.d);if(c&&c.type==='work'){g2[c.short]=(g2[c.short]||0)+1;n++;}});
          return {label:DN[x.i]+' '+fd(x.d).slice(0,5),v:n+' kişi',chips:Object.keys(g2).sort().map(k=>Object.assign({t:k+' · '+g2[k]},SHC(k)))};}).filter(r=>r.chips.length);
        if(dl.length)sec('Günlük kadro','Gün ve saate göre kişi sayısı',{days:dl});}
      if(!one){const pp=list.map(s=>{const h=sum(work.filter(o=>o.s===s),o=>o.c.h||0);return {label:s.name,n:h,v:sa(h),bg:INKH,fg:'#fff'};}).filter(o=>o.n>0).sort((x,y)=>y.n-x.n);
        if(pp.length>1)sec('Kişi başı net saat','Ortalama '+sa(sum(pp,o=>o.n)/pp.length),{bars:bars(pp)});}
    }
    if(K==='mesai'){
      if(!one){const pp=list.map(s=>{const h=sum(E[s.id].fm.filter(r=>inR(r.d)),r=>r.h);return {label:s.name,n:h,v:'+'+sa(h),bg:OLV,fg:'#fff'};}).filter(o=>o.n>0).sort((x,y)=>y.n-x.n).slice(0,12);
        if(pp.length)sec('Dönemde en çok fazla mesai',pp.length+' kişi',{bars:bars(pp)});
        const lg={};list.forEach(s=>{const k=s.home;lg[k]=lg[k]||{a:0,b:0};lg[k].a+=C[s.id].alacak;lg[k].b+=C[s.id].borc;});
        const lk=Object.keys(lg).filter(k=>lg[k].a||lg[k].b);
        if(lk.length)sec('Lokasyona göre bakiye','Alacak / borç',{bars:bars(lk.map(k=>({label:LOC[k].n,n:lg[k].a,v:sa(lg[k].a)+' alacak · '+neg(lg[k].b)+' borç',bg:INKH,fg:'#fff'})))});}
      else{const wk={};E[one.id].fm.filter(r=>inR(r.d)).forEach(r=>{const w=wkStart(r.d);wk[w]=(wk[w]||0)+r.h;});const wl=Object.keys(wk).sort();
        if(wl.length)sec('Haftalara göre fazla mesai',wl.length+' hafta',{bars:bars(wl.map(w=>({label:wkShort(w),n:wk[w],v:'+'+sa(wk[w]),bg:OLV,fg:'#fff'})))});}
    }
    if(K==='izin'){
      const rg=grp(rest,o=>o.c.short),rk=Object.keys(rg).sort((x,y)=>rg[y].n-rg[x].n);
      if(rk.length)sec('Dönemde izin türleri',rest.length+' gün',{bars:bars(rk.map(k=>({label:k,n:rg[k].n,v:rg[k].n+' gün',bg:NEU,fg:'#fff'})))});
      if(!one){const pp=list.map(s=>({label:s.name,n:Math.max(0,C[s.id].left),v:C[s.id].left+' gün kaldı',bg:INKH,fg:'#fff'})).sort((x,y)=>y.n-x.n);
        if(pp.length)sec('Kalan yıllık izin','Çoktan aza',{bars:bars(pp)});
        const ng=list.map(s=>({label:s.name,n:-(C[s.id].left+C[s.id].net/DAY)})).filter(o=>o.n>0.05).sort((x,y)=>y.n-x.n).map(o=>Object.assign(o,{v:'−'+gn(o.n),bg:'#ae1800',fg:'#fff'}));
        if(ng.length)sec('Ekside olanlar','Yıllık izin + fazla mesai, gün',{bars:bars(ng)});}
      const ym={};list.forEach(s=>E[s.id].yl.filter(y=>inR(y.d)&&y.days).forEach(y=>{const k=bk(y.d);ym[k]=(ym[k]||0)+y.days;}));const yk=Object.keys(ym).sort();
      if(yk.length)sec('Yıllık izin kullanımı',bkTxt,{bars:bars(yk.map(k=>({label:bkL(k),n:ym[k],v:ym[k]+' gün',bg:OLV,fg:'#fff'})))});
      const em={};list.forEach(s=>E[s.id].use.filter(u=>inR(u.d)&&u.note==='E-OFF').forEach(u=>{const k=bk(u.d);em[k]=(em[k]||0)+1;}));const ek=Object.keys(em).sort();
      if(ek.length)sec('E-OFF kullanımı',bkTxt,{bars:bars(ek.map(k=>({label:bkL(k),n:em[k],v:em[k]+' gün',bg:NEU,fg:'#fff'})))});
    }
    if(K==='kadro'){
      const B={},BS={};work.forEach(o=>{const k=bk(o.d);(B[k]=B[k]||new Set()).add(o.s.id);});
      days.forEach(x=>{const k=bk(x.d);if(!BS[k])BS[k]=x.d;});
      const ks=Object.keys(BS).sort(),cnt=k=>B[k]?B[k].size:0,byL=k=>Object.keys(LOC).map(L=>({L,n:list.filter(s=>B[k]&&B[k].has(s.id)&&s.home===L).length})).filter(o=>o.n).map(o=>LOC[o.L].s+' '+o.n).join(' · ');
      const its=ks.map(k=>{const n=cnt(k);if(n)return {label:bkL(k),n,v:n+' kişi'+(one?'':' · '+byL(k)),bg:OLV,fg:'#fff'};const e=list.filter(s=>emp(s,BS[k]>TODAY?TODAY:BS[k])).length;return {label:bkL(k),n:e,v:e+' kişi kadroda · çizelge yok',bg:NEU,fg:'#fff'};});
      if(its.length&&!one)sec('Çalışan sayısı',bkTxt,{bars:bars(its)});
      const eA=list.filter(s=>emp(s,a)).length,eB=list.filter(s=>emp(s,b>TODAY?TODAY:b)).length,inn=list.filter(s=>inR(s.start)),out=list.filter(s=>s.status==='left'&&s.exit&&inR(s.exit.d));
      const mxk=ks.slice().sort((x,y)=>cnt(y)-cnt(x))[0];
      summary=[{k:'Dönem başı kadro',v:eA+' kişi'},{k:'Dönem sonu kadro',v:eB+' kişi'},{k:'İşe giren',v:inn.length+' kişi'},{k:'Ayrılan',v:out.length+' kişi'}].concat(mxk&&cnt(mxk)?[{k:'En kalabalık · '+bkL(mxk),v:cnt(mxk)+' kişi'}]:[]);
      cols=['Giriş','Çıkış','Çalışılan gün','İzin / OFF','Durum'];
      rows=list.map(s=>{const wd=work.filter(o=>o.s===s).length,rd=rest.filter(o=>o.s===s).length,lf=s.status==='left';return {d:s.start,title:s.name,sub:sub(s),vals:[fd(s.start),lf&&s.exit?fd(s.exit.d):'—',wd?wd+' gün':'—',rd?rd+' gün':'—',lf?'Ayrıldı'+(s.exit&&s.exit.reason?' · '+s.exit.reason:''):'Çalışıyor'],hi:[inR(s.start),lf&&s.exit&&inR(s.exit.d),0,0,lf]};});
      note='Çalışan sayısı: o dönemde çizelgede en az bir vardiyası olan kişiler. Ayrılan personel dahildir. '+note;
    }
    const kindTxt={vardiya:'Vardiya çizelgesi',mesai:'Fazla mesai',izin:'İzin durumu',kadro:'Kadro'}[K];
    const slug=x=>norm(x).replace(/Ç/g,'C').replace(/Ğ/g,'G').replace(/Ö/g,'O').replace(/Ş/g,'S').replace(/Ü/g,'U').replace(/[^A-Z0-9]+/g,'-').toLowerCase().replace(/^-|-$/g,'');
    return {warns,hasWarns:warns.length>0,title:kindTxt+' · '+scope,perTxt,note,summary,cols,
      sections,rows:rows.map(r=>Object.assign({},r,{cells:r.vals.map((v,i)=>{const key=r.keys&&r.keys[i],hi=!!(r.hi&&r.hi[i]);if(key){const k=SHC(key);return {k:cols[i],v:String(v),key,hi,hx:k,bg:k.bg,c:k.fg,kc:k.fg};}return {k:cols[i],v:String(v),key:null,hi,bg:'var(--color-bg)',c:hi?RED:INK,kc:'var(--color-neutral-700)'};})})),
      empty:!rows.length,count:rows.length+' satır',listLabel:one?'Günlük kayıtlar':'Personel listesi',
      fileBase:K==='vardiya'?(()=>{const f=x=>{const t=D(x);return ('0'+t.getUTCDate()).slice(-2)+' '+MON[t.getUTCMonth()];},ya=a.slice(0,4),yb=b.slice(0,4);return f(a)+(ya!==yb?' '+ya:'')+'-'+f(b)+' '+yb+' vardiya çizelgesi'+(one?' - '+one.name:'');})():slug(kindTxt)+'_'+slug(scope)+'_'+a+'_'+b};
  }
  setTime(which,v){this.setState(s=>{const fm=Object.assign({},s.form,{[which]:v});fm[s.sheet==='assign'?'time':'val']=toRaw(fm.ms||'12:00',fm.me||'00:00');return {form:fm};});}
  setManual(){this.setState(s=>{const fm=Object.assign({},s.form,{manual:true});fm.ms=fm.ms||'12:00';fm.me=fm.me||'00:00';fm[s.sheet==='assign'?'time':'val']=toRaw(fm.ms,fm.me);return {form:fm};});}
  setPlan(w,fn,msg){this.commit(d=>{const W=d.weeks[w]&&d.weeks[w].src!=='import'?d.weeks[w]:{src:'plan',pub:false,cells:{}};const cells={};Object.keys(W.cells||{}).forEach(k=>cells[k]=arr7(W.cells[k]));
    W.cells=fn(cells);W.src='plan';const any=Object.keys(W.cells).some(k=>W.cells[k].some(Boolean));if(!any&&!W.pub)delete d.weeks[w];else d.weeks[w]=W;return d;},msg);}
  st(raw,loc,sh,sp,x){const r=normRaw(raw);if(!r)return null;const o=Object.assign({raw:r,loc:loc||null,sh:sh||null},sp?{sp}:{});const n=x&&String(x.note||'').trim();if(n)o.note=n;if(x&&x.gor&&parseCell(r).type==='work')o.gor=true;return o;}
  setGor(){this.setState(s=>{const f=s.form,on=!f.gor,fm=Object.assign({},f,{gor:on});if(on){const pc=parseCell(f.val),p=pc.type==='work'?pc.raw.split('-'):null;fm.manual=true;fm.ms=p?p[0]:(f.ms||'09:00');const e=p?p[1]:(f.me||'18:00');fm.me=e==='24:00'?'00:00':e;fm.val=toRaw(fm.ms,fm.me);}return {form:fm};});}
  editDays(w,id,map,msg){const W0=this.db.weeks[w];
    if(W0&&W0.src==='import'){this.commit(d=>{const W=d.weeks[w];const ov=Object.assign({},W.ov||{}),o=Object.assign({},ov[id]||{});Object.keys(map).forEach(i=>{if(map[i]==='reset')delete o[i];else o[i]=map[i]||{raw:''};});ov[id]=o;W.ov=ov;return d;},msg);return;}
    this.setPlan(w,cells=>{const a=(cells[id]||Array(7).fill(null)).slice();Object.keys(map).forEach(i=>{a[+i]=map[i]==='reset'?null:map[i];});cells[id]=a;return cells;},msg);}
  swapDays(){const f=this.state.form,s=this.db.staff[f.id],i=f.days[0],j=f.days[1],cs=weekView(this.db,f.w,[s]).cells[f.id]||[];
    const toSt=c=>c&&c.raw&&c.type!=='pre'?this.st(c.raw,c.loc,c.shOv?c.shift:null,c.loc2?{t:c.at,loc:c.loc2}:null,c):null;
    this.editDays(f.w,f.id,{[i]:toSt(cs[j]),[j]:toSt(cs[i])},s.name+' · '+DN[i]+' ↔ '+DN[j]+' takas edildi');this.setState({sheet:null});}
  openCell(id,i,wArg){if(!this.guard('plan',id))return;const w=wArg||this.state.wk,s=this.db.staff[id];if(s&&s.start&&wkDates(w)[i]<s.start){this.flash('İşe giriş '+fd(s.start)+' · bu gün kapalı');return;}const c=(weekView(this.db,w,[s]).cells[id]||[])[i];const wk=c&&c.type==='work',man=wk&&PRESETS.indexOf(c.raw)<0;
    this.setState({sheet:'cell',form:{w,id,i,days:[i],val:c?c.raw:'',loc:wk?c.loc:s.home,manual:man,ms:man?c.raw.split('-')[0]:'',me:man?(c.raw.split('-')[1]==='24:00'?'00:00':c.raw.split('-')[1]):'',sh:wk&&c.shOv?c.shift:'',spOn:!!(wk&&c.loc2),spT:wk&&c.loc2?c.at:'',spL:wk&&c.loc2?c.loc2:'',gor:!!(c&&c.gor),note:c&&c.note||''}});}
  openAssign(L,sh,i){if(!this.guard('plan',null,L))return;this.setState({sheet:'assign',form:{w:this.state.wk,L,sh,i,time:SH_PRE[sh][0],sel:{},q:'',manual:false}});}
  openHire(r,w){if(!this.guard('hire',null,r.sec))return;const cs=r.c.map(parseCell);const fi=Math.max(0,cs.findIndex(c=>c.type==='work'));
    this.setState({sheet:'hire',form:{w,row:r,name:pretty(r.name),rawKey:r.key,role:pretty(r.role),home:r.sec,start:wkDates(w)[fi],ap:0}});}
  openExit(id,w){if(!this.guard('exit',id))return;this.setState({sheet:'exit',form:{id,w:w||'',d:w?addD(w,-1):TODAY,reason:'',fromSheet:!!w}});}
  setReq(id,o){this.commit(d=>{if(d.reqs[id])d.reqs[id]=Object.assign({},d.reqs[id],o);return d;});}
  staffLink(id,renew){const c=this.cfg;if(!c.on){this.flash('Önce Ayarlar > Ekip bulutu bağlantısını kurun');return;}
    const s=this.db.staff[id];if(!s)return;let pin=s.pin,pub=(this.db.meta||{}).pub;const yet=!!(s.perm&&s.perm.on);
    if(!yet&&this.state.mirErr==='rules'){this.flash('Güvenli bağlantı için veritabanı kuralları güncellenmeli · Ayarlar › Güvenlik');return;}
    if(!pin||renew||pin.length<20||!pub){if(!pin||renew||pin.length<20)pin=mkPin();pub=pub||rnd(24);this.commit(d=>{d.staff[id]=Object.assign({},d.staff[id],{pin});d.meta=Object.assign({},d.meta,{pub});return d;},renew?'Eski bağlantı iptal edildi':'');this.queueMirror(200);}
    const base=/github\.io$/.test(location.hostname)?location.origin+location.pathname:PORTAL_BASE;
    const url=base+'#p='+b64e(JSON.stringify(yet?{u:c.url,t:c.team,k:c.secret||'',s:id,c:pin}:{u:c.url,s:id,c:pin,p:pub}));
    const text=s.name.split(' ')[0]+', Turno personel bağlantın:\n'+url+'\n\nBu bağlantıdan vardiyanı görebilir, izin ve çalışma saati talebi gönderebilirsin.';
    const A=NA();if(A&&A.shareText){A.shareText(text);return;}
    if(navigator.share){navigator.share({text}).catch(()=>{});return;}
    if(navigator.clipboard)navigator.clipboard.writeText(url).then(()=>this.flash('Bağlantı kopyalandı'),()=>{});}
  guard(k,sid,L){const m=this.mg;if(!m)return true;const P=m.perm;if(!P[k]){this.flash('Bu işlem için yetkiniz yok');return false;}
    const loc=L||(sid&&this.db.staff[sid]?this.db.staff[sid].home:null);if(loc&&!(P.locs||[]).includes(loc)){this.flash(LOC[loc].s+' için yetkiniz yok');return false;}return true;}
  actor(){if(this.mg)return this.mg.name;if(this.portal){const s=this.db.staff[this.portal.s];return s?s.name:'Personel';}return this.cfg.user||'Yönetici';}
  async sendMail(subj,body,force){if(!force){const id='e'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
    this.commit(d=>{d.ev=Object.assign({},d.ev,{[id]:{at:Date.now(),t:subj,b:body,by:this.actor()}});return d;});}
    const m=this.db.meta||{};if(!force&&m.mailOn===false)return false;return this._oldMail(subj,body);}
  async _oldMail(subj,body){const m=this.db.meta||{},to=m.mail||OWNER_MAIL;
    try{const r=await fetch('https://formsubmit.co/ajax/'+encodeURIComponent(to),{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},
      body:JSON.stringify({_subject:'Turno · '+subj,_template:'box',_captcha:'false','Konu':subj,'Ayrıntı':body,'Gönderen':this.actor(),'Zaman':new Date().toLocaleString('tr-TR'),'Uygulama':PORTAL_BASE})});return r.ok;}catch(e){return false;}}
  mgMail(subj,body){if(this.mg||this.portal)this.sendMail(subj,body);}
  checkDigest(){this.checkEv();this._oldDigest();}
  checkEv(){if(this.portal)return;const ev=this.db.ev||{},seen=loadJ('turno.evseen.v1',null);const ids=Object.keys(ev);
    if(seen==null){try{localStorage.setItem('turno.evseen.v1',JSON.stringify(ids));}catch(e){}return;}
    const nw=ids.filter(k=>seen.indexOf(k)<0).sort((a,b)=>ev[a].at-ev[b].at);if(!nw.length)return;
    try{localStorage.setItem('turno.evseen.v1',JSON.stringify(ids));}catch(e){}
    const last=ev[nw[nw.length-1]];this.flash(last.t+(nw.length>1?' · +'+(nw.length-1)+' bildirim':''));
    if(!NA()&&typeof Notification!=='undefined'&&Notification.permission==='granted'&&this.cfg.notif.ekip!==false)nw.slice(-3).forEach(k=>{try{new Notification('Turno · '+ev[k].t,{body:ev[k].b});}catch(e){}});
    this.queueRem();}
  _oldDigest(){const m=this.db.meta||{};if(m.mailOn===false||m.digest===TODAY||new Date().getHours()<8)return;if(this.portal&&!this.mg)return;if(!Object.keys(this.db.staff).length)return;
    const reqs=Object.values(this.db.reqs).filter(r=>r.status==='bekliyor'&&r.to>=TODAY),subs=Object.keys(this.db.weeks).filter(w=>{const W=this.db.weeks[w];return W.sub&&!W.pub&&w>=wkStart(TODAY);});
    this.commit(d=>{d.meta=Object.assign({},d.meta,{digest:TODAY});return d;});
    if(!reqs.length&&!subs.length)return;
    const nm=id=>(this.db.staff[id]||{}).name||'?';
    const lines=[];if(subs.length)lines.push('Son onay bekleyen planlar: '+subs.map(w=>wkLabel(w)+' ('+this.db.weeks[w].sub.by+')').join(', '));
    if(reqs.length)lines.push(reqs.length+' bekleyen talep:\n'+reqs.slice(0,30).map(r=>'• '+nm(r.who)+' · '+fd(r.from)+(r.to!==r.from?'–'+fd(r.to):'')+' · '+(r.kind==='izin'?r.code:r.val)).join('\n'));
    this._oldMail('Günlük özet · '+fd(TODAY),lines.join('\n\n'));}
  setPerm(id,fn){const was=!!((this.db.staff[id]||{}).perm||{}).on;this.commit(d=>{const s=d.staff[id];const p=Object.assign({on:false,locs:[s.home]},s.perm||{});d.staff[id]=Object.assign({},s,{perm:fn(p)});return d;});const is=!!((this.db.staff[id]||{}).perm||{}).on;if(was!==is)this.flash(is?'Yetki verildi · bağlantısını yeniden paylaşın':'Yetki kaldırıldı · bağlantısını yenileyip yeniden paylaşın');}
  submitPlan(w){if(!this.guard('submit'))return;const W0=this.db.weeks[w];if(W0&&W0.pub){this.flash('Bu plan zaten yayında');return;}
    this.commit(d=>{const W=d.weeks[w]||{src:'plan',cells:{}};W.src='plan';W.sub={by:this.mg.name,at:Date.now()};d.weeks[w]=W;return d;},'Plan son onaya gönderildi');
    this.sendMail('Plan son onay bekliyor · '+wkLabel(w),this.mg.name+' '+wkLabel(w)+' vardiya planını hazırladı ve son onayınıza gönderdi. Uygulamada Çizelge › '+wkLabel(w)+' haftasını açıp "Onayla ve yayınla" deyin.');}
  approveReq(id){const r=this.db.reqs[id];if(!r)return;if(!this.guard('req',r.who))return;if(this.mg){this.setReq(id,{okBy:this.mg.name});this.sendMail('Talep onaylandı · '+((this.db.staff[r.who]||{}).name||''),this.mg.name+' onayladı: '+fd(r.from)+(r.to!==r.from?'–'+fd(r.to):'')+' · '+(r.kind==='izin'?r.code:r.val)+(r.text?' · '+r.text:''));}if(r.kind!=='not'&&this.db.staff[r.who])this.applyReq(id);else{this.setReq(id,{status:'onay'});this.flash('Talep onaylandı');}if(this.state.sheet==='reqAct')this.setState({sheet:null});}
  rejectReq(id){const r=this.db.reqs[id];if(!r||!this.guard('req',r.who))return;if(this.mg)this.sendMail('Talep reddedildi · '+((this.db.staff[r.who]||{}).name||''),this.mg.name+' reddetti: '+fd(r.from)+' · '+(r.kind==='izin'?r.code:r.val));this.setReq(id,{status:'red'});this.flash('Talep reddedildi');if(this.state.sheet==='reqAct')this.setState({sheet:null});}
  openReqAct(id){this.setState({sheet:'reqAct',form:{rid:id}});}
  openReqDay(d){const P=this.portal;this.setState({sheet:'req',form:{who:P?P.s:'',kind:'izin',from:d,to:d,code:'H-OFF',val:'08:00-16:00',loc:'',text:'',manual:false}});}
  portalExit(){try{localStorage.removeItem(LS_PORTAL);}catch(e){}location.hash='';location.reload();}
  delReq(id){this.commit(d=>{delete d.reqs[id];return d;},'Talep silindi');}
  openReq(who){const t=addD(TODAY,1);this.setState({sheet:'req',form:{who:who||'',kind:'izin',from:t,to:t,code:'H-OFF',val:'08:00-16:00',loc:'',text:'',manual:false}});}
  reqDates(r){const out=[];for(let d=r.from,k=0;d<=r.to&&k<62;d=addD(d,1),k++)out.push(d);return out;}
  applyReq(id){const r=this.db.reqs[id],s=r&&this.db.staff[r.who];if(!s)return;
    const ds=this.reqDates(r);
    this.commit(d=>{ds.forEach(dt=>{const w=wkStart(dt),i=dow(dt),v=r.kind==='izin'?this.st(r.code,s.home):this.st(r.val,r.loc||s.home);const W=d.weeks[w]||{src:'plan',pub:false,cells:{}};
      if(W.src==='import'){W.ov=Object.assign({},W.ov||{});W.ov[s.id]=Object.assign({},W.ov[s.id]||{},{[i]:v||{raw:''}});}
      else{W.cells=W.cells||{};const a=arr7(W.cells[s.id]);a[i]=v;W.cells[s.id]=a;}d.weeks[w]=W;});d.reqs[id]=Object.assign({},r,{status:'onay',applied:true});return d;},s.name+' · talep plana uygulandı ('+ds.length+' gün)');}
  dismiss(id,w){this.commit(d=>{d.dismissed[w]=Object.assign({},d.dismissed[w],{[id]:true});return d;},'Ayrılmadı olarak işaretlendi');if(this.state.sheet==='exit')this.setState({sheet:null});}
  copyPrev(w){const all=Object.values(this.db.staff),pv=weekView(this.db,addD(w,-7),all);
    this.setPlan(w,cells=>{Object.keys(pv.cells).forEach(id=>{if(this.db.staff[id].status==='left')return;cells[id]=pv.cells[id].map(c=>c&&(c.type==='work'||c.type==='off'&&!c.rt)?this.st(c.raw,c.loc):null);});return cells;},wkLabel(addD(w,-7))+' vardiyaları kopyalandı (izin kodları hariç)');}
  updStaff(id,fn,msg){this.commit(d=>{d.staff[id]=fn(d.staff[id]);return d;},msg);}
  openHwx(id,w,lbl){if(!this.guard('rec',id))return;const x=((this.db.staff[id]||{}).hwx||{})[w]||{};this.setState({sheet:'hwx',form:{id,w,lbl:lbl||'',r:x.r||'',t:x.t||'',ud:x.ud||'',had:!!x.r}});}
  undoHwx(){const f=this.state.form||{};if(!f.id||!this.guard('rec',f.id))return;this.updStaff(f.id,s=>{const h=Object.assign({},s.hwx);delete h[f.w];s.hwx=h;return s;},'Hafta yeniden açıldı');this.setState({sheet:null});}
  openRec(id,k,i){const r=(this.db.staff[id][k]||[])[i];if(!r)return;this.setState({sheet:'rec',form:{k,i,d:r.d,n:String(k==='yl'||k==='rap'?r.days:r.h),note:r.note||'',confirmDel:false}});}
  recAdj(s,r,k,sign){const v=k==='fm'&&r.src==='Manuel'?r.h:k==='use'&&r.src==='Erken çıkış'?-r.h:0;if(!v)return;s.adj=Object.assign({},s.adj);s.adj[r.d]=r2((s.adj[r.d]||0)+sign*v);if(!s.adj[r.d])delete s.adj[r.d];}
  delRec(){const st=this.state,f=st.form,id=st.staffId;if(!f.confirmDel){this.setState({form:Object.assign({},f,{confirmDel:true})});return;}
    this.updStaff(id,s=>{const a=(s[f.k]||[]).slice(),r=a[f.i];if(!r)return s;this.recAdj(s,r,f.k,-1);a.splice(f.i,1);s[f.k]=a;return s;},'Kayıt silindi');this.setState({sheet:null});}
  save(){
    const st=this.state,f=st.form,id=st.staffId;
    if(st.sheet==='assign'){const ids=Object.keys(f.sel).filter(k=>f.sel[k]);if(!ids.length)return;
      this.setPlan(f.w,cells=>{ids.forEach(pid=>{const a=(cells[pid]||Array(7).fill(null)).slice();a[f.i]=this.st(f.time,f.L,f.L==='spa'?null:f.sh,null,{note:f.note});cells[pid]=a;});return cells;},ids.length+' kişi '+DN[f.i]+' '+f.sh+' vardiyasına atandı');
      this.setState({sheet:null});return;}
    if(st.sheet==='cell'){const s=this.db.staff[f.id],days=f.days&&f.days.length?f.days:[f.i],isW=f.val&&parseCell(f.val).type==='work',sp=isW&&f.spOn&&f.spL&&f.spL!==f.loc&&spOk(f.val,f.spT)?{t:f.spT,loc:f.spL}:null,v=f.val?this.st(f.val,isW?f.loc:s.home,f.loc==='spa'?null:f.sh,sp,{gor:isW&&f.gor,note:f.note}):null,m={};days.forEach(i=>m[i]=v);
      this.editDays(f.w,f.id,m,s.name+' · '+days.slice().sort().map(i=>DN[i]).join(', ')+' güncellendi');
      this.setState({sheet:null});return;}
    const all=Object.values(this.db.staff);
    if(st.sheet==='newStaff'||st.sheet==='hire'){const hire=st.sheet==='hire';const nm=(f.name||'').trim().replace(/\s+/g,' ');const key=hire?f.rawKey:norm(nm);
      if(!nm||!f.start||all.some(s=>s.key===key&&s.status!=='left'))return;
      if(!this.guard('hire',null,f.home))return;this.mgMail('İşe giriş · '+nm,nm+' · '+((f.role||'').trim()||'Görev girilmemiş')+' · '+LOC[f.home].n+' · başlangıç '+fd(f.start));
      const nid='p'+Date.now().toString(36);
      const ns={id:nid,birth:f.birth||'',name:nm,key,role:(f.role||'').trim()||'Görev girilmemiş',home:f.home,start:f.start,ap:0,ord:Date.now(),fm:[],use:[],debt:[],yl:[],adj:{},status:'active',exit:null};
      if(!hire){if(f.kalan!==''&&f.kalan!=null){ns.ap=calc(ns).earned-(+f.kalan);ns.annualSet={d:TODAY,n:+f.kalan,note:'Kayıtta devir'};}
        if(+f.alacak>0)ns.fm.push({d:TODAY,h:+f.alacak,src:'Devir',note:'Kayıtta devir'});
        if(+f.borc>0)ns.debt.push({d:TODAY,h:+f.borc,src:'Devir',note:'Kayıtta devir'});}
      this.commit(d=>{d.staff[nid]=ns;return d;},hire?nm+' işe alındı · giriş '+fd(f.start):nm+' eklendi');
      this.setState(s=>({sheet:null,tab:hire?s.tab:'personel',staffId:hire?s.staffId:nid}));return;}
    if(st.sheet==='exit'){const s=this.db.staff[f.id];if(!f.d||!f.reason)return;const c=this._C[s.id];
      const snap={left:c.left,p11:c.p11,p15:c.p15,borc:c.borc,net:c.net,years:c.years,months:c.months};
      this.mgMail('İşten çıkış · '+s.name,s.name+' · son gün '+fd(f.d)+' · '+f.reason+' · kalan izin '+c.left+' gün · net '+sa(c.net));
      this.commit(d=>{d.staff[f.id]=Object.assign({},d.staff[f.id],{status:'left',exit:{d:f.d,reason:f.reason,snap}});
        Object.keys(d.weeks).forEach(w=>{const W=d.weeks[w];if(W.src!=='import'&&w>=wkStart(f.d)&&W.cells&&W.cells[f.id]){const a=arr7(W.cells[f.id]);wkDates(w).forEach((dt,i)=>{if(dt>f.d)a[i]=null;});W.cells[f.id]=a;}});return d;},s.name+' için çıkış yapıldı · '+fd(f.d));
      this.setState({sheet:null});return;}
    if(st.sheet==='reqAct'){this.approveReq(f.rid);return;}
    if(st.sheet==='req'){if(!f.from||f.from<=TODAY||f.to<f.from)return;const rid='r'+Date.now().toString(36);
      this.commit(d=>{d.reqs[rid]={id:rid,who:this.portal?this.portal.s:f.who,src:this.portal?'portal':'',from:f.from,to:f.to,kind:f.kind,code:f.kind==='izin'?f.code:'',val:f.kind==='vardiya'?f.val:'',loc:f.kind==='vardiya'?f.loc:(f.who?'':f.loc||''),text:(f.text||'').trim(),status:f.kind==='not'?'not':'bekliyor',by:this.portal?((this.db.staff[this.portal.s]||{}).name||'')+' · portal':this.cfg.user||'',at:Date.now()};return d;},f.kind==='not'?'Not eklendi':'Talep eklendi · onay bekliyor');
      if(this.portal&&!this.mg&&f.kind!=='not')this.sendMail('Yeni talep · '+this.actor(),fd(f.from)+(f.to!==f.from?'–'+fd(f.to):'')+' · '+(f.kind==='izin'?f.code:f.val)+(f.text?' · '+f.text:''));
      this.setState({sheet:null});return;}
    if(st.sheet==='rec'){const n=r2(+String(f.n).replace(',','.')||0);if(!f.d||!(n>0))return;
      this.updStaff(id,s=>{const a=(s[f.k]||[]).slice(),r=a[f.i];if(!r)return s;this.recAdj(s,r,f.k,-1);const nr=Object.assign({},r,{d:f.d,note:f.note||undefined});if(f.k==='yl'||f.k==='rap')nr.days=Math.round(n);else nr.h=n;a[f.i]=nr;s[f.k]=a;this.recAdj(s,nr,f.k,1);return s;},'Kayıt düzeltildi');
      this.setState({sheet:null});return;}
    if(st.sheet==='hwx'){if(!f.r||(f.r==='diger'&&!(f.t||'').trim())||!this.guard('rec',f.id))return;
      this.updStaff(f.id,s=>{const h=Object.assign({},s.hwx);h[f.w]=Object.assign({r:f.r,at:TODAY,by:this.mg?this.mg.name:'Yönetici'},(f.t||'').trim()?{t:(f.t||'').trim()}:{},f.r==='kullanildi'&&f.ud?{ud:f.ud}:{});s.hwx=h;return s;},'H-OFF kapatıldı · '+HWR[f.r]);
      this.setState({sheet:null});return;}
    if(st.sheet==='carry'){const n=+f.n||0,e=this._E[id];
      this.updStaff(id,s=>{if(f.type==='alacak')s.fm.push({d:f.d,h:n,src:'Devir',note:f.note});else if(f.type==='borc')s.debt.push({d:f.d,h:n,src:'Devir',note:f.note||'Geçmiş borç'});else if(f.mode==='used')s.yl.push({d:f.d,days:n,src:'Devir'+(f.note?' · '+f.note:'')});else{const c=calc(e);s.ap=c.earned-n-sum(e.yl,l=>l.days);s.annualSet={d:f.d,n,note:f.note};}return s;},
        f.type==='alacak'?'+'+sa(n)+' devir alacak eklendi':f.type==='borc'?sa(n)+' devir borç eklendi':f.mode==='kalan'?'Kalan yıllık izin '+n+' gün olarak ayarlandı':n+' gün kullanılmış izin eklendi');
      this.setState({sheet:null});return;}
    if(st.sheet==='manual'){
      this.updStaff(id,s=>{if(f.type==='fm')s.fm.push({d:f.d,h:f.h,src:'Manuel',note:f.note});else s.use.push({d:f.d,h:f.h,src:'Erken çıkış',note:f.note});s.adj=Object.assign({},s.adj);s.adj[f.d]=(s.adj[f.d]||0)+(f.type==='fm'?f.h:-f.h);return s;},(f.type==='fm'?'+':'−')+sa(f.h)+' · '+fd(f.d)+' kaydedildi');
    }else if(st.sheet==='leave'){
      this.updStaff(id,s=>{if(f.type==='yillik')s.yl.push({d:f.d,days:f.n,src:'Manuel'});else if(f.type==='rapor'){s.rap=(s.rap||[]).concat([{d:f.d,days:f.n}]);}else s.use.push({d:f.d,h:f.n,src:'İzin girişi',note:'E-OFF'});return s;},f.type==='yillik'?f.n+' gün yıllık izin düşüldü':f.type==='rapor'?'Raporlu · '+f.n+' gün kaydedildi':'E-OFF · '+sa(f.n)+' düşüldü');
    }else if(st.sheet==='start'){
      if(!f.start)return;const nn=Math.max(0,Math.floor(+f.no||0));
      this.commit(d=>{const s=d.staff[id];s.start=f.start;s.birth=f.birth||'';
        const L=Object.values(d.staff).filter(x=>x.id!==id&&x.status!=='left'&&x.no).sort((a,b)=>a.no-b.no);
        if(nn&&s.status!=='left')L.splice(Math.min(nn,L.length+1)-1,0,s);else s.no=null;
        Object.values(d.staff).forEach(x=>{if(x.status==='left')x.no=null;});L.forEach((x,i)=>{x.no=i+1;});return d;},'Bilgiler güncellendi');
    }
    this.setState({sheet:null});
  }
  renderVals(){try{const v=this._renderVals();this._lastGood=v;if(this._fatal){this._fatal=null;}return v;}catch(e){console.error('Turno render',e);this._fatal=(e&&e.message||String(e))+' · '+((e&&e.stack||'').split('\n')[1]||'').trim().slice(0,120);
    const fb=Object.assign({},this._lastGood||{},{fatal:true,fatalMsg:this._fatal,fatalHome:()=>{this._fatal=null;this.setState({tab:'pano',staffId:null,form:null,sheet:null,view:'hafta'});},fatalReload:()=>{try{location.reload();}catch(_){}}});return fb;}}
  _renderVals(){
    const st=this.state,P=this.props,warn=P.expiryWarnDays??30,db=st.db,cfg=st.cfg;
    const CUR=wkStart(TODAY),NXT=addD(CUR,7),ti=dow(TODAY);
    const all=Object.values(db.staff).sort((a,b)=>(!a.no)-(!b.no)||(a.no||0)-(b.no||0)||a.name.localeCompare(b.name,'tr'));
    const staff=all.filter(s=>s.status!=='left');
    const VWc={},VW=w=>VWc[w]||(VWc[w]=weekView(db,w,all));
    const DV=derive(db,all,VW),E={},C={};
    all.forEach(s=>{const x=DV[s.id];E[s.id]=Object.assign({},s,{fm:s.fm.concat(x.fm),use:s.use.concat(x.use),debt:s.debt.concat(x.debt),yl:s.yl.concat(x.yl),hw:x.hw,rp:x.rp});C[s.id]=calc(E[s.id]);});
    this._C=C;this._E=E;
    const go=t=>()=>this.setState({tab:t,staffId:null,sheet:null});
    const open=id=>()=>this.setState({tab:'personel',staffId:id});
    const A='var(--color-accent)',T=INK,BG='var(--color-bg)';
    const seg=on=>({bg:on?'var(--ol)':'var(--chip)',fg:on?'var(--on-ol)':T});
    const MIN=Object.assign({ortunc:1,elia:1,spa:1},this.cfg.minSh||{});
    const th=this.cfg.theme||'auto';try{document.documentElement.style.colorScheme=th==='light'?'light':th==='dark'?'dark':'light dark';}catch(e){}
    const ME=this.portal?db.staff[this.portal.s]:null;
    const MG=ME&&ME.status!=='left'&&(this.portal.preview||ME.pin===this.portal.c)&&!isV2(this.portal)&&ME.perm&&ME.perm.on?ME.perm:null;
    this.mg=MG?{id:ME.id,name:ME.name,perm:MG}:null;const can=k=>!MG||!!MG[k];
    const isDetail=st.tab==='personel'&&!!st.staffId;
    const cur=isDetail?all.find(s=>s.id===st.staffId):(this.portal&&!MG?all.find(s=>s.id===this.portal.s)||null:null);
    const reqs=Object.values(db.reqs);
    const editable=w=>{const W=db.weeks[w];return !W||W.src!=='import';};
    const reqsFor=(id,d)=>reqs.filter(r=>r.who===id&&r.status!=='red'&&d>=r.from&&d<=r.to);
    const reqLabel=r=>r.kind==='izin'?r.code:r.kind==='vardiya'?parseCell(r.val).short+(r.loc?' '+LOC[r.loc].s:''):'Not';
    const reqTxt=(id,d)=>{const r=reqsFor(id,d)[0];return r?'Talep · '+reqLabel(r)+(r.status==='bekliyor'?' (bekliyor)':''):'';};
    const pendFor=(id,d)=>reqs.find(r=>r.who===id&&r.status==='bekliyor'&&r.kind!=='not'&&d>=r.from&&d<=r.to);
    const reqShort=r=>r.kind==='izin'?r.code:parseCell(r.val).short;
    const rangeTxt=r=>{const n=diff(r.to,r.from)+1;return DN[dow(r.from)]+' '+fs(r.from)+(n>1?' – '+DN[dow(r.to)]+' '+fs(r.to)+' · '+n+' gün':'');};
    const reqItem=r=>{const s=all.find(x=>x.id===r.who),pc=r.kind==='vardiya'?parseCell(r.val):null,inPlan=this.reqDates(r).some(d=>editable(wkStart(d)));
      const what=r.kind==='izin'?r.code+' · '+parseCell(r.code).desc:r.kind==='vardiya'?pc.short+' · net '+sa(pc.h)+(r.loc?' · '+LOC[r.loc].s:''):'';
      return {name:s?s.name:'Genel not',sub:(s?s.role+' · '+LOC[s.home].s:(r.loc?LOC[r.loc].n:'Tüm lokasyonlar'))+(r.by?' · '+r.by:''),kindTag:{izin:'İZİN TALEBİ',vardiya:'VARDİYA TALEBİ',not:'NOT'}[r.kind],kindC:r.kind==='not'?'tag-neutral':'tag-outline',kTg:tgc(r.kind==='not'?'tag-neutral':'tag-outline'),sTg:tgc(r.status==='bekliyor'?'tag-accent':'tag-neutral'),
        hasStatus:r.kind!=='not',statusTag:r.applied?'Plana uygulandı':{bekliyor:'Bekliyor',onay:'Onaylandı',red:'Reddedildi'}[r.status],statusC:r.status==='bekliyor'?'tag-accent':'tag-neutral',
        line:rangeTxt(r)+(what?' · '+what:''),text:r.text,pending:r.status==='bekliyor',canApply:!!s&&r.kind!=='not'&&inPlan&&!r.applied&&r.status!=='red',
        approve:()=>this.approveReq(r.id),reject:()=>this.rejectReq(r.id),apply:()=>this.applyReq(r.id),del:()=>this.delReq(r.id)};};
    const pendR=reqs.filter(r=>r.status==='bekliyor'&&r.to>=TODAY).sort((x,y)=>x.from<y.from?-1:1),pendingN=pendR.length;
    const hr0=new Date().getHours(),hello=(hr0<6?'İyi geceler':hr0<12?'Günaydın':hr0<18?'İyi günler':'İyi akşamlar')+(MG?', '+ME.name.split(' ')[0]:this.cfg.user?', '+this.cfg.user:'');
    const hdr={pano:{kicker:DNL[ti]+', '+(+TODAY.slice(8))+' '+MONL[+TODAY.slice(5,7)-1]+' · '+isoWeek(TODAY)+'. hafta',title:hello},talep:{kicker:'İzin · vardiya · not',title:'Talepler'},more:{kicker:'Rapor · yükleme · ayarlar',title:'Daha fazla'},ciz:{kicker:isoWeek(st.wk)+'. hafta · 3 lokasyon',title:'Vardiya çizelgesi'},personel:{kicker:staff.length+' aktif personel',title:'Personel'},import:{kicker:'Excel · .xlsx',title:'Çizelge yükle'},rapor:{kicker:'Haftalık · Aylık · PDF',title:'Raporlar'},ayar:{kicker:'Bulut · Bildirim · Yedek',title:'Ayarlar'},notlar:{kicker:'Not · görevli · talep arşivi',title:'Vardiya notları'}}[st.tab];
    if(cur)Object.assign(hdr,{kicker:(cur.status==='left'?'Ayrıldı · ':'')+cur.role+' · '+LOC[cur.home].n,title:cur.name});
    const tabK=['rapor','import','ayar','notlar'].includes(st.tab)?'more':st.tab,tc={},tb={};['pano','ciz','personel','talep','more'].forEach(k=>{tc[k]=tabK===k?'var(--ol-ink)':'var(--muted)';tb[k]=tabK===k?'var(--ol-soft)':'transparent';});

    const curV=VW(CUR),imported=curV.kind==='import'||(curV.kind==='plan'&&curV.pub);
    const todayLocs=Object.keys(LOC).map(L=>{const w=staff.map(s=>curV.cells[s.id]&&curV.cells[s.id][ti]).filter(c=>atL(c,L));
      const br=L==='spa'?'Tek vardiya':LOC[L].sh.map(x=>x[0]+' '+w.filter(c=>c.shift===x).length).join(' · ');
      return {name:LOC[L].s,count:w.length,breakdown:br,go:()=>this.setState({tab:'ciz',wk:CUR,loc:L,day:ti,view:'gun'})};});
    const weekFm=sum(staff,s=>sum(DV[s.id].fm.filter(r=>r.d>=CUR&&r.d<=addD(CUR,6)),r=>r.h));
    const stats=[
      {label:'Deneme süresinde',value:staff.filter(s=>C[s.id].inProb).length+' kişi'},
      {label:'Bu hafta fazla mesai',value:imported?sa(weekFm):'—'},
      {label:'Artı bakiye · 1:1,5 / 1:1',value:sg(sum(staff,s=>C[s.id].p15))+' / '+sg(sum(staff,s=>Math.max(0,C[s.id].b11)))},
      {label:'Eksi bakiye · '+staff.filter(s=>C[s.id].borc>0).length+' kişi',value:sg(-sum(staff,s=>C[s.id].borc))}];
    const impW=Object.keys(db.weeks).filter(w=>db.weeks[w].src==='import').sort();
    const LW=impW.filter(w=>w<=NXT).pop();
    const SC=LW&&LW>=addD(CUR,-7)?scanRows(db.weeks[LW].rows,all,LW,db.dismissed):{matched:[],hires:[],missing:[]};
    const alerts=[];
    SC.hires.forEach(x=>alerts.push({tag:'YENİ İSİM',tagc:'tag-accent',name:pretty(x.r.name),text:wkLabel(LW)+' çizelgesinde vardiyası var, personel kaydı yok. İşe giriş bilgilerini girin.',value:'İşe al',u:-10,open:()=>this.openHire(x.r,LW)}));
    let DQ=[];try{DQ=dataCheck(this.db);}catch(e){console.warn('dataCheck',e);}this._DQ=DQ;if(DQ.length&&!this.portal)alerts.push({tag:'VERİ',tagc:'tag-accent',name:'Veri kontrolü',text:DQ.length+' hatalı kayıt bulundu. Ayarlar → Veri kontrolü.',value:DQ.length+' kayıt',u:-11,open:()=>this.setState({tab:'ayar'})});
    SC.missing.forEach(s=>alerts.push({tag:'ÇİZELGEDE YOK',tagc:'tag-accent',name:s.name,text:wkLabel(LW)+' çizelgesinde yer almıyor. İşten ayrıldı mı?',value:'Kontrol',u:-9,open:()=>this.openExit(s.id,LW)}));
    if(pendingN)alerts.push({tag:'TALEP',tagc:'tag-outline',name:'Gelecek günler',text:pendingN+' izin / vardiya talebi onay bekliyor.',value:pendingN+' adet',u:-8,open:()=>this.setState({tab:'ciz',wk:wkStart(pendR[0].from<TODAY?TODAY:pendR[0].from),view:'talep',staffId:null})});
    staff.forEach(s=>{const c=C[s.id],o=open(s.id);
      if(c.inProb&&c.probLeft<=30)alerts.push({tag:'DENEME SÜRESİ',tagc:'tag-accent',name:s.name,text:'Deneme süresi '+fd(c.probEnd)+' tarihinde bitiyor.',value:c.probLeft+' gün',u:c.probLeft,open:o});
      c.act.filter(r=>r.left>0&&diff(r.exp,TODAY)<=warn).forEach(r=>alerts.push({tag:'DENKLEŞTİRME',tagc:'tag-outline',name:s.name,text:fd(r.d)+' tarihli +'+sa(r.left)+' mesai '+fd(r.exp)+' tarihinde 4 ayı dolduruyor; kullanılmazsa ×1,5 ile 1:1,5 bakiyesine geçer.',value:diff(r.exp,TODAY)+' gün',u:diff(r.exp,TODAY),open:o}));
      if(c.expLeft>0)alerts.push({tag:'SÜRE DIŞI',tagc:'tag-accent',name:s.name,text:sa(c.expLeft)+' mesai 4 ayı geçti; ×1,5 ile 1:1,5 bakiyesine yazıldı.',value:sg(c.p15),u:-1,open:o});
      if(c.hwDue>0)alerts.push({tag:'HAFTA TATİLİ',tagc:'tag-accent',name:s.name,text:c.hwDue+' haftada H-OFF yazılmamış ve kapatılmamış. Personel sayfasındaki “Haftalık off takibi”nden işaretleyip sebebini yazın.',value:c.hwDue+' gün',u:3,open:o});
      if(c.borc>0)alerts.push({tag:'EKSİ BAKİYE',tagc:'tag-neutral',name:s.name,text:'1:1 bakiyesi eksiye düştü. Yeni fazla mesai önce bu eksiyi kapatır.',value:sg(-c.borc),u:40,open:o});
      if(c.nextIn<=30)alerts.push({tag:'İZİN HAKKI',tagc:'tag-neutral',name:s.name,text:fd(c.next)+' itibarıyla '+(c.years+1)+'. yıl dolar; +'+c.nextEnt+' gün yıllık izin eklenir.',value:c.nextIn+' gün',u:c.nextIn+2,open:o});});
    Object.keys(db.weeks).filter(w=>{const W=db.weeks[w];return W.sub&&!W.pub&&w>=CUR;}).forEach(w=>alerts.push({tag:'SON ONAY',tagc:'tag-accent',name:'Vardiya planı · '+wkLabel(w),text:db.weeks[w].sub.by+(MG?' son onaya gönderdi. Yönetici onayı bekleniyor.':' hazırladı ve son onayınıza gönderdi.'),value:MG?'Bekliyor':'Onayla',u:-11,open:()=>this.setState({tab:'ciz',wk:w,view:'hafta',staffId:null})}));
    [TODAY,addD(TODAY,1)].forEach((d,k)=>{const v=VW(wkStart(d));staff.forEach(s=>{const c=(v.cells[s.id]||[])[dow(d)];if(c&&(c.note||c.gor))alerts.push({tag:c.gor?'GÖREVLİ':'VARDİYA NOTU',tagc:'tag-outline',name:s.name,text:(k?'Yarın':'Bugün')+' · '+c.short+(c.gor?' · otel dışında görevli':'')+(c.note?' · '+c.note:''),value:k?'Yarın':'Bugün',u:-7+k*0.5,open:()=>this.setState({tab:'ciz',wk:wkStart(d),day:dow(d),view:'gun',staffId:null})});});});
    alerts.sort((a,b)=>a.u-b.u);
    alerts.forEach(a=>{a.tg=tgc(a.tagc);a.isW=a.tagc==='tag-accent';a.isI=a.tagc==='tag-outline';a.isN=!a.isW&&!a.isI;if(a.tag==='TALEP')a.open=()=>this.setState({tab:'talep',staffId:null});});
    const cel=[];staff.forEach(s=>{if(s.birth&&/^\d{4}-\d{2}-\d{2}$/.test(s.birth)){const n=nextOcc(s.birth.slice(5)),k=diff(n,TODAY);if(k<=30)cel.push({k,d:n,s,b:true,sub:(+n.slice(0,4)-+s.birth.slice(0,4))+' yaşına giriyor'});}
      if(s.start&&s.start<TODAY){const n=nextOcc(s.start.slice(5)),y=+n.slice(0,4)-+s.start.slice(0,4),k=diff(n,TODAY);if(y>=1&&k<=30)cel.push({k,d:n,s,b:false,sub:y+'. iş yılı doluyor'});}});
    cel.sort((x,y)=>x.k-y.k);
    const celebs=cel.map(x=>({av:AV(x.s.name),name:x.s.name,isB:x.b,isA:!x.b,kind:x.b?'Doğum günü':'İş yıldönümü',sub:x.sub,when:x.k===0?'Bugün':x.k===1?'Yarın':x.k+' gün',date:DN[dow(x.d)]+' '+fs(x.d),wbg:x.k===0?'var(--tc)':'var(--chip)',wfg:x.k===0?'var(--on-tc)':'var(--ink)',open:open(x.s.id)}));
    const noBirth=staff.filter(s=>!s.birth).length;
    const gaps=[];[CUR,NXT].forEach(w=>{const v=VW(w);if(v.kind==='none'||(v.kind==='plan'&&!Object.keys(v.cells).length))return;wkDates(w).forEach((dt,i)=>{if(dt<TODAY)return;Object.keys(LOC).forEach(L=>{LOC[L].sh.forEach(sh=>{
      const n=staff.filter(s=>{const c=v.cells[s.id]&&v.cells[s.id][i];return atL(c,L)&&(L==='spa'||c.shift===sh);}).length;
      if(n<MIN[L])gaps.push({title:LOC[L].s+' · '+sh,date:DN[i]+' '+fs(dt),txt:n+' / '+MIN[L]+' kişi',zero:n===0,go:()=>this.setState({tab:'ciz',wk:w,loc:L,day:i,view:'gun',staffId:null})});});});});});

    const PP=this.portal,pt={ok:false,loading:false,invalid:false,weeks:[],days:[],reqs:[],noReqs:true,exit:()=>this.portalExit(),newReq:()=>this.openReqDay(addD(TODAY,1)),
      sync:{connecting:'Bağlanıyor…',ok:'Güncel',pending:'Gönderiliyor…',offline:'Çevrimdışı · bağlanınca gönderilir',retry:'Yeniden bağlanıyor…',error:'Bağlantı hatası'}[st.sync]||''};
    if(PP){const me=db.staff[PP.s];pt.loading=!me&&!st.pLoaded;pt.invalid=!pt.loading&&(!me||(!PP.preview&&me.pin!==PP.c)||me.status==='left');pt.ok=!pt.loading&&!pt.invalid;
      pt.kicker=me?me.role+' · '+LOC[me.home].n:'Personel portalı';pt.title=me?'Merhaba, '+me.name.split(' ')[0]:'Turno';pt.ini=me?AV(me.name).ini:'T';
      if(pt.ok){const pw=st.wk;const ptab=st.pTab||'haftam';
        pt.nav={};['haftam','ciz','talep','bakiye'].forEach(k=>{pt.nav[k]={d:ptab===k?'var(--ol)':'transparent',c:ptab===k?'var(--ol-ink)':'var(--muted)',b:ptab===k?'var(--ol-soft)':'transparent',go:()=>this.setState({pTab:k,sheet:null})};});
        pt.tHaftam=ptab==='haftam';pt.tCiz=ptab==='ciz';pt.tTalep=ptab==='talep';pt.tBakiye=ptab==='bakiye';pt.showWeeks=ptab!=='bakiye';
        /* geçmiş: personel kendi işe giriş haftasına kadar geri gidebilir */
        const minW0=wkStart(me.start||Object.keys(db.weeks).sort()[0]||CUR),minW=minW0>CUR?CUR:minW0,maxW=addD(CUR,21),isPast=pw<CUR;
        const wChip=(w,l)=>({btn:true,label:l,go:()=>this.setState({wk:w}),bg:pw===w?'var(--ol)':'transparent',fg:pw===w?'var(--on-ol)':'var(--ink)',sh:pw===w?'0 6px 10px -7px rgba(60,70,30,.8)':'inset 0 0 0 1.5px var(--line)'});
        const wArrow=(l,w,ok)=>({btn:true,label:l,go:()=>{if(ok)this.setState({wk:w});},bg:'transparent',fg:ok?'var(--ink)':'var(--line)',sh:'inset 0 0 0 1.5px var(--line)'});
        pt.weeks=(isPast?[wArrow('‹',addD(pw,-7),pw>minW),wChip(pw,pw===addD(CUR,-7)?'Geçen hafta':wkShort(pw)),wArrow('›',addD(pw,7),true),{date:true}]:CUR>minW?[wArrow('‹ Geçmiş',addD(CUR,-7),true),{date:true}]:[]).concat([[CUR,'Bu hafta'],[NXT,'Gelecek hafta'],[addD(CUR,14),'2 hafta sonra'],[addD(CUR,21),'3 hafta sonra']].map(([w,l])=>wChip(w,l)));
        pt.hasPast=CUR>minW;pt.jumpIso=pw;pt.jumpMin=minW;pt.jumpMax=addD(maxW,6);
        pt.jump=e=>{const v=e&&e.target?e.target.value:'';if(!/^\d{4}-\d{2}-\d{2}$/.test(v))return;const w=wkStart(v);this.setState({wk:w<minW?minW:w>maxW?maxW:w});};
        pt.jumpOpen=e=>{try{e.currentTarget.showPicker();}catch(_){}};
        const v=VW(pw),vis=v.kind==='import'||(v.kind==='plan'&&v.pub),cs=v.cells[me.id]||[];
        pt.wkLabel=wkLabel(pw);pt.unpub=!vis;
        const wcs=vis?cs.filter(c=>c&&c.type==='work'):[];pt.wkSum=vis?(wcs.length?wcs.length+' gün çalışma · '+sa(sum(wcs,c=>c.h)):'Bu hafta vardiya yok'):isPast?'Bu hafta için kayıtlı çizelge yok':'Yönetici planı yayınlayınca vardiyaların burada görünür';
        pt.days=wkDates(pw).map((d,i)=>{const c=vis?cs[i]:null,on=c&&c.type!=='empty',k=c&&c.type==='work'?SHC(c.short):null;
          const my=reqs.filter(r=>r.who===me.id&&r.kind!=='not'&&d>=r.from&&d<=r.to).sort((a,b)=>(b.at||0)-(a.at||0))[0],pend=my&&my.status==='bekliyor',red=my&&my.status==='red';
          const td=d===TODAY,ps=d<TODAY;
          return {dn:DNL[i]+(td?' · Bugün':''),dnS:DN[i],num:+d.slice(8),dBg:td?'var(--tc)':'var(--chip)',dFg:td?'var(--on-tc)':ps?'var(--muted)':'var(--ink)',nFg:ps?'var(--muted)':'var(--ink)',rowBg:td?'var(--tc-soft)':'transparent',cur:d>TODAY?'pointer':'default',date:fs(d),mark:'',val:on?c.short:'—',sub:c&&c.type==='work'?LOC[c.loc].s+' · '+sa(c.h):on?(c.desc||''):(isPast?'Kayıt yok':vis?'Atanmadı':'Plan yayınlanmadı'),
            vbg:k?k.bg:on?'var(--chip2)':'var(--chip)',vfg:k?k.fg:'var(--ink)',hasReq:!!my,
            reqTxt:my?(pend?'Talebin: ':red?'Reddedildi: ':'Onaylandı: ')+reqShort(my):'',rbg:pend?'var(--tc)':red?'var(--chip)':'var(--ol-soft)',rfg:pend?'var(--on-tc)':red?'var(--muted)':'var(--ol-ink)',
            past:d<=TODAY,go:()=>{if(d>TODAY)this.openReqDay(d);}};});
        {/* yeni ana ekran: bugünkü vardiya, hafta şeridi, bakiye kutuları */
          const PILL={day:['linear-gradient(180deg,#667747,#4b5a31)','#fff'],eve:['linear-gradient(180deg,#c0764d,#c8542b)','#fff'],night:['linear-gradient(180deg,#4d546a,#2e3344)','#fff'],off:['var(--chip2)','var(--muted)'],yillik:['linear-gradient(180deg,#e2683f,#c4471f)','#fff'],eoff:['var(--sand)','var(--sand-ink)'],rapor:['var(--ol-soft)','var(--ol-ink)'],none:['transparent','var(--muted)']},PTX={off:'H-OFF',yillik:'Y-İZİN',eoff:'E-OFF',rapor:'RAPOR'};
          const real=c=>c&&c.type!=='empty'&&c.type!=='pre'?c:null,isVis=v0=>v0.kind==='import'||(v0.kind==='plan'&&v0.pub);
          pt.days.forEach((x,i)=>{const dd=wkDates(pw)[i],c=real(vis?cs[i]:null),k=!c?'none':c.type==='work'?(c.shift==='Akşam'?'eve':c.shift==='Gece'?'night':'day'):(PILL[c.type]?c.type:'off'),td=dd===TODAY,P=PILL[k],long=!!c&&c.type==='work'&&c.short.length>5;
            Object.assign(x,{pDn:DN[i],pBg:td?'var(--card)':P[0],pFg:td?'var(--ink)':P[1],pT1:!c?'—':c.type==='work'?(long?c.a+'–':c.short):(c.rt?'R-TATİL':PTX[c.type]||c.short),pT2:long?c.b:'',pLoc:c&&c.type==='work'&&offHome(c,me.home)?ab(c.loc):'',
              pSh:td?'0 0 0 2.5px #6fbf73,0 10px 20px -12px rgba(40,30,10,.5)':k==='none'?'inset 0 0 0 1.5px var(--line)':k==='off'||k==='eoff'||k==='rapor'?'none':'0 10px 18px -12px rgba(40,30,10,.65)',pGlow:td?'tGlow 2.8s ease-in-out infinite':'none',pDelay:(0.1+i*0.045).toFixed(3)+'s',
              pDot:!x.hasReq?'transparent':x.reqTxt.indexOf('Talebin')===0?'#F2B84B':x.reqTxt.indexOf('Onay')===0?'#6fbf73':'var(--muted)'});});
          const tv=VW(CUR),h0=real(isVis(tv)?(tv.cells[me.id]||[])[dow(TODAY)]:null),tm=addD(TODAY,1),mv=VW(wkStart(tm)),h1=real(isVis(mv)?(mv.cells[me.id]||[])[dow(tm)]:null),isW=!!h0&&h0.type==='work';
          const OFFT={off:'Hafta tatili',eoff:'Mesai izni',yillik:'Yıllık izin',rapor:'Raporlu'},OFFS={off:'İyi dinlenmeler',eoff:'Fazla mesai iznindesin · iyi dinlenmeler',yillik:'İyi tatiller',rapor:'Geçmiş olsun'};
          pt.hero={label:isW?'Bugünkü vardiyan':'Bugün',big:isW?h0.short:h0?(h0.rt?'Resmi tatil':OFFT[h0.type]||h0.short):isVis(tv)?'Vardiya yok':'Plan bekleniyor',size:isW?(h0.short.length>5?'46px':'68px'):'38px',isWork:isW,noWork:!isW,loc:isW?(h0.loc2?locLbl(h0):LOC[h0.loc].n):'',
            sub:isW?sa(h0.h)+' · '+h0.shift+(h0.ot>0?' · +'+sa(h0.ot)+' mesai':''):h0?(h0.rt?'İyi tatiller · iyi dinlenmeler':OFFS[h0.type]||''):isVis(tv)?'Bugün için vardiya atanmadı':'Yönetici planı yayınlayınca burada görünür',
            tmr:'Yarın · '+(h1?(h1.type==='work'?h1.short+(offHome(h1,me.home)?' · '+locLbl(h1):''):(h1.rt?'Resmi tatil':OFFT[h1.type]||h1.short)):isVis(mv)?'vardiya yok':'plan bekleniyor')};
          pt.goBal=MG?()=>this.setState({tab:'personel',staffId:me.id,det:false}):()=>this.setState({pTab:'bakiye',sheet:null});pt.wkTitle=pw===CUR?'Bu hafta':pw===addD(CUR,7)?'Gelecek hafta':pw===addD(CUR,-7)?'Geçen hafta':wkLabel(pw);pt.wkRange=wkShort(pw);
          const cM=C[me.id],yE=entY(me,Math.max(1,cM.years)),fr=Math.max(0,Math.min(1,cM.left/yE));
          pt.yl={v:(cM.left<0?'−':'')+Math.abs(cM.left),c:cM.left<0?'var(--tc)':'var(--ink)',txt:cM.left>0?'kullanılabilir':cM.left<0?'fazla kullanıldı':'kalan izin yok',dash:(fr*163.4).toFixed(1)+' 163.4',ringC:cM.left<0?'var(--tc)':'var(--ol)'};
          pt.fm={v:(cM.net>0.004?'+':cM.net<-0.004?'−':'')+nf(Math.abs(cM.net)),c:sgc(cM.net),txt:cM.net>0.004?'≈ '+gn(cM.net/DAY)+' alacak':cM.net<-0.004?'≈ '+gn(cM.net/DAY)+' borç':'alacak / borç yok',bg:cM.net>0.004?'linear-gradient(140deg,var(--card) 25%,var(--ol-soft))':cM.net<-0.004?'linear-gradient(140deg,var(--card) 25%,var(--tc-soft))':'var(--card)'};}
        const sn=o=>{const p=o.name.split(' ');return p[0]+(p.length>1?' '+p[p.length-1][0]+'.':'');};
        const others=d=>reqs.filter(r=>r.who&&r.who!==me.id&&r.kind!=='not'&&r.status!=='red'&&d>=r.from&&d<=r.to&&db.staff[r.who]).sort((a,b)=>(a.status==='onay'?0:1)-(b.status==='onay'?0:1));
        pt.isMine=st.pView==='ben';pt.isEkip=st.pView!=='ben';
        pt.views=[['ekip','Ekip talepleri'],['ben','Taleplerim']].map(([k,l])=>Object.assign({label:l,go:()=>this.setState({pView:k})},seg((st.pView||'ekip')===k)));
        pt.days.forEach((x,i)=>{const n=others(wkDates(pw)[i]).length;if(n)x.sub+=' · ekipte '+n+' talep';});
        pt.team=wkDates(pw).map((d,i)=>{const o=others(d),td=d===TODAY;return {dn:DNL[i]+' · '+fs(d),cnt:o.length?o.length+' talep':'Talep yok',dBg:td?'var(--tc)':'var(--chip)',dFg:td?'var(--on-tc)':'var(--ink)',dnS:DN[i],num:+d.slice(8),has:o.length>0,
          rows:o.map(r=>{const s2=db.staff[r.who],ok=r.status==='onay';return {name:sn(s2),sub:s2.role+' · '+LOC[s2.home].s,val:reqShort(r),st:ok?'Onaylı':'Bekliyor',sbg:ok?'var(--ol-soft)':'var(--tc)',sfg:ok?'var(--ol-ink)':'var(--on-tc)'};})};});
        const mine=reqs.filter(r=>r.who===me.id&&r.to>=addD(TODAY,-14)).sort((a,b)=>a.from<b.from?1:-1);
        pt.reqs=mine.map(r=>{const it=reqItem(r),pend=r.status==='bekliyor';const rg=r.from===r.to?fs(r.from):r.from.slice(0,7)===r.to.slice(0,7)?(+r.from.slice(8))+'–'+fs(r.to):fs(r.from)+' – '+fs(r.to);return {short:(r.kind==='not'?'Not':reqShort(r))+' · '+rg,line:it.line,kind:it.kindTag,status:it.statusTag||'Not',pend,sbg:pend?'var(--tc)':r.status==='red'?'var(--chip)':'var(--ol-soft)',sfg:pend?'var(--on-tc)':r.status==='red'?'var(--muted)':'var(--ol-ink)',text:r.text,hasText:!!r.text,del:()=>this.delReq(r.id)};});
        pt.noReqs=!mine.length;pt.reqs3=pt.reqs.slice(0,3).map(r=>Object.assign({},r,{pb:r.pend?'light-dark(#F8E6C2,#4a3a18)':r.sbg,pf:r.pend?'light-dark(#8a5a00,#f2c66d)':r.sfg}));pt.moreReqs=pt.reqs.length>3;pt.goReqs=MG?()=>this.setState({tab:'talep',staffId:null,sheet:null}):()=>this.setState({pTab:'talep',pView:'ben',sheet:null});}}
    hdr.tcol='inherit';if(MG&&pt.ok&&pt.hero&&st.tab==='pano'&&!cur){hdr.kicker=pt.kicker;hdr.title=pt.title;hdr.tcol='var(--ol)';}
    const lk={has:!!(cur&&cur.pin),tag:cur&&cur.pin?'Aktif':'Yok',bg:cur&&cur.pin?'var(--ol-soft)':'var(--chip)',fg:cur&&cur.pin?'var(--ol-ink)':'var(--muted)',
      info:cfg.on?'Personel bu bağlantıyla kendi vardiyasını görür, izin ve çalışma saati talebi gönderir. Talepler siz onaylayana kadar çizelgede kırmızı görünür.':'Bağlantı oluşturmak için önce Daha fazla › Ayarlar › Ekip bulutu bağlantısını kurun.',
      shareLabel:cur&&cur.pin?'Bağlantıyı paylaş':'Bağlantı oluştur',share:()=>cur&&this.staffLink(cur.id),renew:()=>cur&&this.staffLink(cur.id,true)};
    const locTabs=[['all','Tümü'],['ortunc','Ortunç'],['elia','Elia'],['spa','Spa']].map(([k,l])=>Object.assign({label:l,go:()=>this.setState({loc:k})},seg(st.loc===k)));
    const wk=st.wk,WD=wkDates(wk),V=VW(wk),isPlan=V.kind!=='import',day=Math.min(6,Math.max(0,st.day));
    const wstaff=all.filter(s=>s.status!=='left'||(s.exit&&s.exit.d>=WD[0]&&s.start<=WD[6]));
    const VS={};
    const preC=(s,i)=>s.start&&WD[i]<s.start?Object.assign({},PRE,{loc:s.home}):null;
    if(isPlan)wstaff.forEach(s=>{if(s.start&&s.start>WD[6])return;VS[s.id]=(V.cells[s.id]||Array(7).fill(null)).map((c,i)=>preC(s,i)||c||Object.assign({},EMPTYC,{loc:s.home}));});
    else wstaff.forEach(s=>{if(V.cells[s.id])VS[s.id]=V.cells[s.id].map(c=>c||Object.assign({},EMPTYC,{loc:s.home}));});
    const showGrid=V.kind!=='none'||wk>=CUR||!!st.forcePlan[wk];
    const pv=VW(addD(wk,-7)),noPrev=!Object.keys(pv.cells).length;
    const rowGo=id=>()=>this.openCell(id,day);
    const dayStrip=WD.map((d,i)=>({dn:DN[i],num:+d.slice(8),mark:d===TODAY?'Bugün':'',bg:day===i?A:'transparent',fg:day===i?BG:T,hfg:d===TODAY?RED:T,go:()=>this.setState({day:i})}));
    const locs=st.loc==='all'?Object.keys(LOC):[st.loc];
    const dayGroups=[];
    if(showGrid)locs.forEach(L=>{
      const pre=st.loc==='all'?LOC[L].s+' · ':'';
      const working=wstaff.filter(s=>VS[s.id]).map(s=>({s,c:VS[s.id][day]})).filter(x=>atL(x.c,L)&&!x.c.gor);
      LOC[L].sh.forEach(sh=>{const rows=working.filter(x=>L==='spa'||x.c.shift===sh).sort((a,b)=>a.c.s-b.c.s);
        dayGroups.push({title:pre+sh,sub:SH_H[sh]+' · '+rows.length+' kişi'+(rows.length<MIN[L]?' · en az '+MIN[L]+' gerekli':''),low:rows.length<MIN[L],empty:!rows.length,canAdd:isPlan,add:()=>this.openAssign(L,sh,day),rows:rows.map(({s,c})=>{const adj=s.adj[WD[day]]||0;const k=SHC(c.short);return {name:s.name,role:s.role,time:partT(c,L),tbg:k.bg,tfg:k.fg,moved:L!==s.home||!!c.loc2,movedTxt:c.loc2?'Gün içinde: '+LOC[c.loc].s+' '+c.p1+' · '+LOC[c.loc2].s+' '+c.p2:LOC[s.home].s+' → '+LOC[c.loc].s,ot:c.ot>0,otTxt:'+'+sa(c.ot)+' mesai',adj:!!adj,adjTxt:(adj>0?'+':'−')+sa(Math.abs(adj))+' manuel',open:rowGo(s.id),sid:s.id};})});});
      const off=wstaff.filter(s=>s.home===L&&VS[s.id]&&!['work','empty','pre'].includes(VS[s.id][day].type));
      if(off.length)dayGroups.push({title:pre+'İzinli / OFF',sub:off.length+' kişi',empty:false,rows:off.map(s=>{const c=VS[s.id][day];return {name:s.name,role:c.desc,time:c.short,moved:false,ot:false,adj:false,open:rowGo(s.id),sid:s.id};})});
      const gorL=wstaff.filter(s=>s.home===L&&VS[s.id]&&VS[s.id][day].gor);
      if(gorL.length)dayGroups.push({title:pre+'Görevli · otel dışında',sub:gorL.length+' kişi · kadroya sayılmaz',empty:false,rows:gorL.map(s=>{const c=VS[s.id][day];return {name:s.name,role:c.note||s.role,time:c.short,tbg:'var(--tc)',tfg:'var(--on-tc)',moved:false,ot:c.ot>0,otTxt:'+'+sa(c.ot)+' mesai',adj:false,open:rowGo(s.id),sid:s.id};})});
      const away=wstaff.filter(s=>s.home===L&&VS[s.id]&&VS[s.id][day].type==='work'&&!VS[s.id][day].gor&&!atL(VS[s.id][day],L));
      if(away.length)dayGroups.push({title:pre+'Başka lokasyonda',sub:away.length+' kişi',empty:false,rows:away.map(s=>{const c=VS[s.id][day];return {name:s.name,role:s.role,time:c.short,moved:true,movedTxt:LOC[L].s+' → '+locLbl(c),ot:false,adj:false,open:rowGo(s.id),sid:s.id};})});
      const una=isPlan?wstaff.filter(s=>s.home===L&&VS[s.id]&&VS[s.id][day].type==='empty'):[];
      if(una.length)dayGroups.push({title:pre+'Atanmamış',sub:una.length+' kişi · dokunarak atayın',empty:false,rows:una.map(s=>({name:s.name,role:s.role,time:'+',moved:false,ot:false,adj:false,open:rowGo(s.id),sid:s.id}))});
    });
    dayGroups.forEach(g=>g.rows.forEach(r=>{if(!r.tbg){r.tbg='transparent';r.tfg='inherit';}const cn=VS[r.sid]&&VS[r.sid][day];r.hasNote=!!(cn&&cn.note&&!cn.gor);const t=reqTxt(r.sid,WD[day]);r.req=!!t;r.reqTxt=t;const pr=pendFor(r.sid,WD[day]);if(pr){r.tbg='var(--tc)';r.tfg='var(--on-tc)';r.time=reqShort(pr);r.open=()=>this.openReqAct(pr.id);}}));
    const dayNotes=reqs.filter(r=>!r.who&&r.kind==='not'&&WD[day]>=r.from&&WD[day]<=r.to&&(st.loc==='all'||!r.loc||r.loc===st.loc)).map(r=>({text:(r.loc?LOC[r.loc].s+' · ':'')+r.text}));
    wstaff.forEach(s=>{const c=VS[s.id]&&VS[s.id][day];if(!c||!(c.note||c.gor))return;if(st.loc!=='all'&&s.home!==st.loc&&!atL(c,st.loc))return;dayNotes.push({text:s.name+' · '+(c.gor?'Görevli, otel dışında '+c.short:c.short)+(c.note?' · '+c.note:'')});});
    const weekRows=wstaff.filter(s=>VS[s.id]&&(st.loc==='all'||s.home===st.loc||VS[s.id].some(c=>atL(c,st.loc)))).map(s=>{const cs=VS[s.id];const parts=s.name.split(' ');
      return {name:parts[0]+(parts.length>1?' '+parts[parts.length-1][0]+'.':''),total:(s.status==='left'?'Ayrıldı · ':'')+(st.loc!=='all'&&s.home!==st.loc?LOC[s.home].s+' · ':'')+sa(sum(cs,c=>c.h))+((n=>n>0?' · +'+nf(n):n<0?' · −'+nf(-n):'')(r2(sum(cs,c=>c.ot||0)-sum(cs,c=>c.type==='work'?c.eks||0:0)))),cells:cs.map((c,i)=>Object.assign(cellView(c,s.home),c.type==='empty'?{l1:'+',l2:''}:{},{go:c.type==='pre'?()=>this.flash('İşe giriş '+fd(s.start)+' · bu gün kapalı'):()=>this.openCell(s.id,i),rq:reqsFor(s.id,WD[i]).length?'var(--tc)':'transparent',ed:c.edited?'var(--ol)':'transparent'},(pr=>pr?{bg:'var(--tc)',fg:'var(--on-tc)',l1:reqShort(pr),l2:'talep',locTxt:'',lb:'transparent',pb:'0',otTxt:'',ob:'transparent',pt:'0',mark:'transparent',otm:'transparent',rq:'var(--on-tc)',go:()=>this.openReqAct(pr.id)}:{})(pendFor(s.id,WD[i])))),open:open(s.id),sid:s.id};});
    if(PP&&pt.ok){const meId=PP.s,vis=V.kind==='import'||(V.kind==='plan'&&V.pub),noop=()=>{};
      /* güvenli bağlantıda eski haftanın ekip çizelgesi arşivden gelir; gelene kadar yalnızca kendi kaydı vardır */
      const AR=this.arch,arOld=isV2(PP)&&wk<CUR&&!(AR&&AR.w[wk]),ownOnly=arOld&&vis&&Object.keys(db.staff).length>1&&Object.keys(V.cells).every(id=>id===meId);
      const meS=db.staff[meId],arS=pt.tCiz&&(ownOnly||(arOld&&!vis&&AR&&AR.idx[wk]))?this.archNeed(wk,meS&&meS.start?wkStart(meS.start):''):'';
      pt.cizHidden=!vis||ownOnly;pt.cizShow=vis&&!ownOnly;pt.cizMsg=arS==='yukleniyor'?'Ekip çizelgesi yükleniyor…':ownOnly?'Bu haftanın ekip çizelgesi şu an açılamıyor. Kendi vardiyaların “Haftam” sekmesinde.':wk<CUR?'Bu hafta için kayıtlı çizelge yok.':'Bu haftanın planı henüz yayınlanmadı.';
      const fx=(sid,d)=>sid===meId&&d>TODAY?()=>this.openReqDay(d):noop;
      pt.dayGroups=vis?dayGroups.filter(g=>!/Atanmamış$/.test(g.title)).map(g=>Object.assign({},g,{canAdd:false,rows:g.rows.map(r=>Object.assign({},r,{open:fx(r.sid,WD[day]),rb:r.sid===meId?'var(--ol-soft)':'transparent'}))})):[];
      pt.weekRows=vis?weekRows.slice().sort((a,b)=>(b.sid===meId)-(a.sid===meId)).map(w=>Object.assign({},w,{open:noop,rb:w.sid===meId?'var(--ol-soft)':'transparent',cells:w.cells.map((c,i)=>Object.assign({},c,c.l1==='+'?{l1:'',l2:''}:{},{go:fx(w.sid,WD[i])}))})):[];}
    const shSeen={};wstaff.forEach(s=>(VS[s.id]||[]).forEach(c=>{if(c&&c.type==='work')shSeen[c.short]=(shSeen[c.short]||0)+1;}));
    const shLegend=Object.keys(shSeen).sort((a,b)=>shSeen[b]-shSeen[a]).map(k=>Object.assign({label:k,n:shSeen[k]},SHC(k)));
    const wWork=wstaff.filter(s=>VS[s.id]&&VS[s.id].some(c=>c&&c.type==='work')),wLeft=wstaff.filter(s=>s.status==='left').length;
    const wkHead=wWork.length?wWork.length+' kişi '+(wk<CUR?'çalıştı':wk===CUR?'çalışıyor':'planlı')+' · '+Object.keys(LOC).map(L=>LOC[L].s+' '+wWork.filter(s=>s.home===L).length).join(' · ')+(wLeft?' · '+wLeft+' ayrılan dahil':''):wstaff.filter(s=>s.start<=WD[6]).length+' kişi kadroda · bu hafta çizelge yok';
    if(st.tab==='ciz'&&!cur&&wWork.length)hdr.kicker=isoWeek(wk)+'. hafta · '+wWork.length+' kişi';
    const wkNav={label:wkLabel(wk),sub:(V.kind==='import'?'Yüklendi'+(V.W.file?' · '+V.W.file:''):V.kind==='plan'?'Plan · '+(V.pub?'yayında':'taslak'):'Çizelge yok')+(wk===CUR?' · bu hafta':wk===NXT?' · gelecek hafta':'')};
    const toWk=w=>this.setState({wk:w,day:w===CUR?ti:0});

    const ntQ=(st.ntq||'').trim().toLocaleLowerCase('tr'),ntF=st.ntf||'all';let NT=[];
    if(st.tab==='notlar'){
      Object.keys(db.weeks).forEach(w=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(w))return;const v=VW(w),ds=wkDates(w);Object.keys(v.cells).forEach(id=>{const s=db.staff[id];(v.cells[id]||[]).forEach((c,i)=>{if(c&&(c.note||c.gor))NT.push({d:ds[i],k:c.gor?'gor':'not',tag:c.gor?'GÖREVLİ':'VARDİYA NOTU',name:s?s.name:'—',line:DN[i]+' '+fd(ds[i])+' · '+c.short+(c.type==='work'&&!c.gor&&LOC[c.loc]?' · '+LOC[c.loc].s:''),text:c.note||'',go:()=>this.setState({tab:'ciz',wk:w,day:i,view:'gun',staffId:null})});});});});
      reqs.forEach(r=>{const s=all.find(x=>x.id===r.who);NT.push({d:r.from,k:r.kind==='not'?'not':'talep',tag:{izin:'İZİN TALEBİ',vardiya:'VARDİYA TALEBİ',not:'GENEL NOT'}[r.kind]||'TALEP',name:s?s.name:(r.loc&&LOC[r.loc]?LOC[r.loc].n:'Tüm lokasyonlar'),line:fd(r.from)+(r.to!==r.from?'–'+fd(r.to):'')+(r.kind!=='not'?' · '+reqLabel(r)+' · '+({bekliyor:'Bekliyor',onay:'Onaylandı',red:'Reddedildi'}[r.status]||''):'')+(r.by?' · '+r.by:''),text:r.text||'',go:()=>this.setState({tab:'talep',staffId:null})});});
      all.forEach(s=>['fm','use','debt','yl','rap'].forEach(k=>(s[k]||[]).forEach(r=>{if(r&&r.note&&r.d)NT.push({d:r.d,k:'kayit',tag:'KAYIT NOTU',name:s.name,line:fd(r.d)+' · '+DQK[k],text:r.note,go:open(s.id)});})));
      NT=NT.filter(x=>(ntF==='all'||x.k===ntF)&&(!ntQ||(x.name+' '+x.line+' '+x.text+' '+x.tag).toLocaleLowerCase('tr').includes(ntQ))).sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:0);
      NT.forEach(x=>{const g=x.k==='gor';x.tbg=g?'var(--tc)':x.k==='talep'?'var(--ol-soft)':'var(--chip)';x.tfg=g?'var(--on-tc)':x.k==='talep'?'var(--ol-ink)':T;});}
    const nt={q:st.ntq||'',onQ:e=>this.setState({ntq:e.target.value}),filters:[['all','Tümü'],['not','Notlar'],['gor','Görevli'],['talep','Talepler'],['kayit','Kayıt notları']].map(([k,l])=>Object.assign({label:l,go:()=>this.setState({ntf:k})},seg(ntF===k))),items:NT.slice(0,150),empty:!NT.length,count:NT.length+' kayıt · yeniden eskiye',hasMore:NT.length>150,more:'İlk 150 kayıt gösteriliyor. Aramayı daraltın.'};
    const rqAll=reqs.filter(r=>r.to>=TODAY&&(st.loc==='all'||(r.who?(all.find(x=>x.id===r.who)||{}).home===st.loc:(!r.loc||r.loc===st.loc))));
    const rqF=st.rqf==='all'?rqAll:rqAll.filter(r=>st.rqf==='not'?r.kind==='not':r.status===st.rqf);
    const rqG={};rqF.slice().sort((x,y)=>x.from<y.from?-1:1).forEach(r=>{const k=wkStart(r.from);(rqG[k]=rqG[k]||[]).push(r);});
    const rq={summary:pendingN+' bekleyen · '+rqAll.length+' kayıt',hasPending:pendingN>0,pendingTxt:pendingN+' talep onay bekliyor →',empty:!rqF.length,
      filters:[['all','Tümü'],['bekliyor','Bekleyen'],['onay','Onaylı'],['not','Notlar']].map(([k,l])=>Object.assign({label:l,go:()=>this.setState({rqf:k})},seg(st.rqf===k))),
      groups:Object.keys(rqG).sort().map(k=>({title:fs(k)+' – '+fs(addD(k,6)),sub:(k===wk?'Görüntülenen hafta · ':'')+rqG[k].length+' kayıt',items:rqG[k].map(reqItem)}))};
    const qn=norm(st.q||'');
    const staffRows=staff.filter(s=>(st.loc==='all'||s.home===st.loc)&&(!qn||s.key.includes(qn))).map(s=>{const c=C[s.id];
      return {av:AV(s.name),name:s.name,hasNo:!!s.no,noTxt:s.no?'#'+s.no:'',noneTag:!s.no,sub:s.role+' · '+LOC[s.home].s+' · izin '+c.left+' g',inProb:c.inProb,probTxt:c.notStarted?'Başlıyor · '+c.startIn+' g':'Deneme · '+c.probLeft+' g',fmTxt:'Saat '+sg(c.net),open:open(s.id)};});
    const leftRows=all.filter(s=>s.status==='left'&&(!qn||s.key.includes(qn))).map(s=>({av:AV(s.name),name:s.name,sub:s.role+' · '+LOC[s.home].s+' · çıkış '+fd(s.exit.d)+' · '+s.exit.reason,open:open(s.id)}));

    let d={fmWarn:[],fmRecs:[],week:[],ledger:[],exitRows:[],reqs:[]};
    if(cur){const c=C[cur.id],e=E[cur.id];
      const fmWarn=[];
      c.act.filter(r=>r.left>0&&diff(r.exp,TODAY)<=warn).forEach(r=>fmWarn.push({text:sa(r.left)+' alacak '+fd(r.exp)+' tarihinde 4 ayı dolduruyor ('+diff(r.exp,TODAY)+' gün). Kullanılmazsa 1:1,5 oranına geçer.'}));
      if(c.borc>0)fmWarn.push({text:'1:1 bakiyesi eksiye düştü ('+sg(-c.borc)+'). Yeni fazla mesai önce bu eksiyi kapatır, sonra bakiye artıya çıkar.'});
      const fmRecs=c.recs.slice().reverse().map(r=>{const ex=r.conv,bal=ex?r.left15:r.left;
        const st0=(r.paid>0?sa(r.paid)+' borca mahsup · ':'')+(ex?(r.c11>0?fd(r.exp)+' tarihinde 1:1,5’e geçti · '+sa(r.c11)+' × 1,5 = '+sa(r.c15)+(r.left15<r.c15?' · '+sa(r.c15-r.left15)+' kullanıldı':''):'4 ay dolmadan kullanıldı'):(r.left<=0?'Kullanıldı':'1:1 · '+fd(r.exp)+' tarihine kadar · '+diff(r.exp,TODAY)+' gün'));
        return {date:fd(r.d),h:(ex&&r.c11>0?'kalan '+sa(bal)+' · ':(bal<r.h&&!ex?'kalan '+sa(bal)+' / ':''))+'+'+sa(r.h),status:st0,sc:ex&&r.left15>0?RED:(bal<=0?'var(--color-neutral-600)':T)};});
      const L=[];
      if(cur.annualSet)L.push({d:cur.annualSet.d,title:'Yıllık izin devri',sub:fd(cur.annualSet.d)+' · kalan '+cur.annualSet.n+' gün olarak ayarlandı'+(cur.annualSet.note?' · '+cur.annualSet.note:''),amt:cur.annualSet.n+' gün',c:T});
      const nS=k=>(cur[k]||[]).length,ED=(k,i,o)=>i<nS(k)?Object.assign(o,{canEdit:true,go:()=>this.openRec(cur.id,k,i),cur:'pointer',icBg:'var(--chip)'}):Object.assign(o,{canEdit:false,sub:o.sub+' · çizelgeden',cur:'default',icBg:'transparent'});
      e.fm.forEach((r,i)=>L.push(ED('fm',i,{d:r.d,title:r.src==='Devir'?'Devir alacak':r.src==='Manuel'?'Manuel fazla mesai':'Fazla mesai',sub:fd(r.d)+' · '+r.src+(r.note?' · '+r.note:''),amt:'+'+sa(r.h),c:T})));
      c.recs.filter(r=>r.conv&&r.c11>0).forEach(r=>L.push({d:r.exp,title:'4 ay doldu · 1:1,5’e geçti',sub:fd(r.d)+' tarihli mesai · '+sa(r.c11)+' × 1,5',amt:'+'+sa(r.c15)+' (1:1,5)',c:T,canEdit:false,cur:'default',icBg:'transparent'}));
      e.use.forEach((u,i)=>L.push(ED('use',i,{d:u.d,title:u.src==='Erken çıkış'?'Erken çıkış':(u.note||'').startsWith('Eksik')?'Eksik çalışma':'Fazla mesai izni (E-OFF)',sub:fd(u.d)+' · '+u.src+(u.note&&u.note!=='E-OFF'?' · '+u.note:'')+(u.src==='Erken çıkış'?'':' · önce 1:1,5, sonra 1:1'),amt:'−'+sa(u.h),c:RED})));
      e.debt.forEach((u,i)=>L.push(ED('debt',i,{d:u.d,title:'Devir borç',sub:fd(u.d)+' · '+u.src+(u.note?' · '+u.note:'')+' · 1:1 havuzuna eksi',amt:'−'+sa(u.h),c:RED})));
      e.yl.forEach((y,i)=>L.push(ED('yl',i,{d:y.d,title:String(y.src).indexOf('Devir')===0?'Devir · kullanılmış yıllık izin':'Yıllık izin',sub:fd(y.d)+' · '+y.src+(y.note?' · '+y.note:''),amt:y.days?'−'+y.days+' gün':'0 gün',c:y.days?RED:T})));
      (cur.rap||[]).forEach((r,i)=>{const to=addD(r.d,(+r.days||1)-1);L.push(ED('rap',i,{d:r.d,title:'Raporlu',sub:(r.days>1?fd(r.d)+' – '+fd(to):fd(r.d))+' · Rapor girişi'+(r.note?' · '+r.note:'')+' · izinden düşmez',amt:r.days+' gün',c:T}));});
      (e.rp||[]).slice().sort(byD).reduce((P,r)=>{const p=P[P.length-1];if(p&&addD(p.to,1)===r.d&&p.src===r.src){p.to=r.d;p.n++;}else P.push({from:r.d,to:r.d,n:1,src:r.src});return P;},[]).forEach(p=>L.push({d:p.from,title:'Raporlu',sub:(p.n>1?fd(p.from)+' – '+fd(p.to):fd(p.from))+' · '+p.src+' · izinden düşmez · çizelgeden',amt:p.n+' gün',c:T,canEdit:false,cur:'default',icBg:'transparent'}));
      c.hw.forEach(h=>L.push({d:h.d,title:h.rt?'Resmi tatile denk gelen H-OFF':'Kullanılmayan hafta tatili',sub:(h.rt?fd(h.d)+' · R-TATİL':wkShort(h.w)+' · H-OFF yok')+' · '+(hwTxt((cur.hwx||{})[h.k||h.w])||'açık'),amt:'1 gün',c:(cur.hwx||{})[h.k||h.w]?T:RED,canEdit:false,cur:'default',icBg:'transparent'}));
      L.forEach(o=>{if(o.cur==null){o.canEdit=false;o.cur='default';o.icBg='transparent';}});
      L.sort((a,b)=>-byD(a,b));
      const CW=wkDates(CUR),cs=curV.cells[cur.id],isLeft=cur.status==='left';
      const snap=isLeft&&cur.exit.snap?Object.assign({},c,cur.exit.snap):c;
      d={av:AV(cur.name),birthF:cur.birth?fd(cur.birth)+(cur.status!=='left'?' · '+(+nextOcc(cur.birth.slice(5)).slice(0,4)-+cur.birth.slice(0,4)-1)+' yaş':''):'Eklenmedi',role:cur.role,locName:LOC[cur.home].n,startF:fd(cur.start),noF:cur.no?'#'+cur.no:'—',tenure:tenure(c),inProb:c.inProb,probLeft:c.probLeft,probPct:c.probPct+'%',probEndF:fd(c.probEnd),probTag:c.notStarted?'Başlamadı · '+fd(cur.start)+' tarihinde başlar':c.inProb?'Devam ediyor':'Tamamlandı',probTagC:c.inProb?'tag-accent':'tag-neutral',
        earned:c.earned,used:c.used,leftA:c.left,leftC:c.left<0?RED:T,
        ...(()=>{const st=this.state,fg=c.net/DAY,u11=r2(c.e11-c.b11),u15=r2(c.e15-c.p15),hwN=c.hwDue,tot=r2(c.left+fg+hwN),tg=k=>()=>this.setState({[k]:!this.state[k]}),
            inE=r=>r&&(!cur.start||r.d>=cur.start)&&(!cur.exit||!cur.exit.d||r.d<=cur.exit.d),Y=(e.yl||[]).filter(inE).slice().sort(byD),per=[];
          for(let k=1;k<=c.years+1;k++){const from=addM(cur.start,12*(k-1)),end=addM(cur.start,12*k),to=addD(end,-1),done=k<=c.years,inn=Y.filter(y=>y.d>=from&&y.d<end),G=[];
            inn.forEach(y=>{const g=G[G.length-1],one=(+y.days||0)===1;if(g&&one&&g.one&&addD(g.to,1)===y.d&&g.src===y.src){g.to=y.d;g.n++;}else G.push({from:y.d,to:addD(y.d,Math.max(1,+y.days||1)-1),n:+y.days||0,one,src:y.src});});
            const un=sum(inn,y=>+y.days||0);
            if(isLeft&&!done&&cur.exit&&cur.exit.d<from)break;
            per.push({title:k+'. yıl',range:fd(from)+' – '+fd(to),hak:done?'+'+entY(cur,k)+' gün hak':'Devam ediyor · '+fd(end)+' tarihinde +'+entY(cur,k)+' gün',hakC:done?'var(--ol-ink)':'var(--muted)',usedTxt:un?un+' gün kullanıldı':'Kullanım yok',
              items:G.map(g=>({label:g.from===g.to?fd(g.from):fd(g.from)+' – '+fd(g.to),src:String(g.src||'').indexOf('Çizelge')>=0||String(g.src||'').indexOf('Excel')>=0?'Çizelgeden':(g.src||''),n:g.n+' gün'})),hasItems:G.length>0});}
          per.reverse();
          const ap=+cur.ap||0,apTxt=ap>0?'Devir · önceden kullanılmış sayılan '+ap+' gün'+(cur.annualSet?' ('+fd(cur.annualSet.d)+')':''):ap<0?'Devir · +'+(-ap)+' gün eklendi'+(cur.annualSet?' ('+fd(cur.annualSet.d)+')':''):'';
          return {det:!!st.det,detTxt:st.det?'Tüm hareketleri gizle':'Tüm hareketleri göster',detRot:st.det?'rotate(180deg)':'none',
            ovSince:fd(cur.start)+' · '+tenure(c),
            fmEarn:sa(r2(c.e11+c.e15)),fmEarn11:sa(c.e11),fmEarn15:sa(c.e15),fmUse:sa(c.given),fmUse11:sa(u11),fmUse15:sa(u15),
            fmLeft:sg(c.net),fmLeftC:sgc(c.net),fmLeft11:sg(c.b11),fmLeft11C:sgc(c.b11),fmLeft15:sg(c.p15),fmLeft15C:sgc(c.p15),fmLeftBg:c.net<-0.004?'var(--tc-soft)':c.net>0.004?'var(--ol-soft)':'var(--chip)',
            fmDays:c.net>0.004?'≈ '+gn(fg)+' alacak izin':c.net<-0.004?'≈ '+gn(fg)+' fazla kullanılmış':'Alacak saat yok',
            fmOpen:!!st.fmOpen,fmTog:tg('fmOpen'),fmTogTxt:st.fmOpen?'Mesai kayıtlarını gizle':'Mesai kayıtlarını göster',fmRot:st.fmOpen?'rotate(180deg)':'none',
            hwList:!!st.hwList,hwTog:tg('hwList'),hwTogTxt:st.hwList?'Listeyi kapat':'Listeyi aç',hwRot:st.hwList?'rotate(180deg)':'none',hwBig:hwN+' gün',hwBigC:hwN?'var(--tc)':'var(--ol-ink)',
            ylEarned:c.earned+' gün',ylUsed:c.used+' gün',ylLeft:(c.left<0?'−':'')+gn(c.left),ylLeftC:sgc(c.left),ylNext:'Sonraki hak ediş '+fd(c.next)+' · +'+c.nextEnt+' gün ('+c.nextIn+' gün sonra)',
            ylOpen:!!st.ylOpen,ylTog:tg('ylOpen'),ylTogTxt:st.ylOpen?'Yıllara göre gizle':'Yıllara göre göster',ylRot:st.ylOpen?'rotate(180deg)':'none',ylPer:per,ylAp:apTxt,hasYlAp:!!apTxt,
            totRows:[{k:'Yıllık izin',s:'kalan gün',v:(c.left<0?'−':'')+gn(c.left),c:sgc(c.left)},{k:'Alacak saat',s:sg(c.net)+' ÷ 7,5',v:(fg<-0.004?'−':'')+gn(fg),c:sgc(c.net)},{k:'Alacak H-OFF',s:'kapatılmamış',v:gn(hwN),c:hwN?'var(--ol-ink)':'var(--muted)'}],
            tot:(tot<0?'−':'')+gn(tot),totC:sgc(tot),totBg:tot<-0.05?'var(--tc-soft)':'var(--ol-soft)'};})(),
        annualNote:(c.years===0?'Henüz 1 yıl dolmadı. İlk hak ediş ':c.years+' yıl tamamlandı. Sonraki hak ediş ')+fd(c.next)+' · +'+c.nextEnt+' gün ('+c.nextIn+' gün sonra). Kullanılmayan izin devreder. Yıllık izin hafta tatilini (H-OFF) içermez; ayrı tutulur.'+(()=>{const a=ageAt(cur.birth,c.next);return a!=null&&(a<=18||a>=50)?' Yaş kuralı: en az 20 gün.':'';})(),
        hasRap:c.rapN>0,rapN:c.rapN+' gün',rapYear:c.rapYear+' gün',rapRows:c.rapP.slice().reverse().map(p=>({label:p.n>1?fd(p.from)+' – '+fd(p.to):fd(p.from),src:p.src,n:p.n+' gün'})),
        ...(()=>{const X=cur.hwx||{},cn=!this.portal||!!this.mg,lst=c.hw.slice().sort((a,b)=>a.d<b.d?1:-1).map(h=>{const K=h.k||h.w,x=X[K],e6=addD(h.w,6),lb=h.rt?DN[dow(h.d)]+' '+fs(h.d)+' '+h.d.slice(0,4):fs(h.w)+' – '+fs(e6)+' '+e6.slice(0,4);return {w:K,label:lb,open:!x,sub:x?hwTxt(x)+(x.by?' · '+x.by:'')+(x.at?' · '+fd(x.at):''):h.rt?'Resmi tatile denk geldi · +1 H-OFF':'H-OFF yazılmamış',sc:x?'var(--muted)':'var(--tc)',bx:x?'var(--ol)':'var(--card)',bd:x?'var(--ol)':'var(--line-strong, #b9b2a3)',ck:!!x,op:x?'0.62':'1',cur:cn?'pointer':'default',go:()=>{if(cn)this.openHwx(cur.id,K,lb);}};}),opn=lst.filter(r=>r.open),cls=lst.filter(r=>!r.open),all2=!!this.state.hwAll;
          return {hasHw:lst.length>0,hwOpen:opn.length,hwOpenTxt:opn.length?opn.length+' açık':'Hepsi kapandı',hwOpenC:opn.length?'var(--tc)':'var(--ol)',hwOpenBg:opn.length?'var(--tc-soft)':'var(--ol-soft)',hwRows:opn.concat(all2?cls:[]),hwCls:cls.length,hwHasCls:cls.length>0,hwClsTxt:all2?'Kapatılanları gizle':'Kapatılanları göster ('+cls.length+')',hwCanTick:cn,hwNote:cn?'H-OFF yazılmayan haftalar ve resmi tatile (R-TATİL) denk gelen H-OFF’lar. Kutucuğa dokunup sebebini yazın (ödendi / kullanıldı / diğer); kapanan hafta açık sayıdan düşer. İzinlere karışmaz.':'H-OFF yazılmayan haftalar ve resmi tatile denk gelen H-OFF’lar. Kapatma işlemini yöneticin yapar.'};})(),
        p11:sg(c.b11),p11C:sgc(c.b11),p15:sg(c.p15),p15C:sgc(c.p15),borc:neg(c.borc),borcC:c.borc>0?RED:T,net:sg(c.net),netC:sgc(c.net),netBg:c.net<-0.004?'var(--tc-soft)':c.net>0.004?'var(--ol-soft)':'var(--chip)',netTxt:c.net<-0.004?'Eksi bakiye · personel aleyhine. Yeni fazla mesai önce bu eksiyi kapatır.':c.net>0.004?'Artı bakiye · personel lehine (kullanabileceği saat)':'Bakiye sıfır',fmWarn,fmRecs,noRecs:!fmRecs.length,
        left:isLeft,active:!isLeft,exitTxt:isLeft?fd(cur.exit.d)+' · '+cur.exit.reason:'',exitRows:isLeft?exitRows(snap,cur):[],
        hasWeek:!!cs,week:cs?cs.map((x0,i)=>{const x=x0||Object.assign({},EMPTYC,{loc:cur.home}),v=cellView(x,cur.home),a=cur.adj[CW[i]]||0;return Object.assign(v,{dn:DN[i]+' '+(+CW[i].slice(8)),note:a?(a>0?'+':'−')+nf(Math.abs(a)):(v.mark!=='transparent'?LOC[x.loc].s:'')});}):[],
        ledger:L,noLedger:!L.length,hasEditable:L.some(o=>o.canEdit),reqs:reqs.filter(r=>r.who===cur.id&&r.to>=TODAY).sort((x,y)=>x.from<y.from?-1:1).map(reqItem)};d.noReqs=!d.reqs.length;}

    const f=st.form,cc=cur?C[cur.id]:null;
    const isManual=st.sheet==='manual',isLeave=st.sheet==='leave',isStart=st.sheet==='start';
    const isAssign=st.sheet==='assign',isCell=st.sheet==='cell',isNew=st.sheet==='newStaff',isHire=st.sheet==='hire',isExit=st.sheet==='exit',isPF=isNew||isHire;
    let preview={label:'',value:'',warn:''},amtLabel='',amtTxt='',stepv=1,minv=1,maxv=24,key='h',saveDisabled=false,saveLabel='Kaydet';
    if(isManual&&cc){amtLabel='Saat';amtTxt=sa(f.h);stepv=0.5;minv=0.5;maxv=12;
      if(f.type==='fm')preview={label:'Bakiye (net)',value:sa(cc.net)+' → '+sa(cc.net+f.h),warn:cc.borc>0?'Önce '+sa(Math.min(cc.borc,f.h))+' borç kapanır'+(f.h>cc.borc?', kalan '+sa(f.h-cc.borc)+' alacağa yazılır.':'.'):'4 ay içinde kullanılmazsa 1:1,5 oranına geçer.'};
      else{const after=cc.alacak-f.h;preview={label:'Alacak (toplam)',value:sa(cc.alacak)+' → '+sa(Math.max(0,after)),warn:after<0?sa(-after)+' alacakla karşılanmıyor; borca yazılır.':'Alacak saatlerinden düşülür.'};}}
    if(isLeave&&cc){key='n';const rp=f.type==='rapor',y=f.type==='yillik'||rp;amtLabel=rp?'Rapordaki gün sayısı':y?'Gün':'Saat';amtTxt=y?f.n+' gün':sa(f.n);stepv=y?1:0.5;minv=y?1:0.5;maxv=rp?180:y?30:60;
      if(rp){preview={label:'Raporlu',value:fd(f.d)+(f.n>1?' – '+fd(addD(f.d,f.n-1)):'')+' · '+f.n+' gün',warn:'Yıllık izinden, E-OFF’tan ve saat bakiyesinden düşmez.'};}
      else if(y){const after=cc.left-f.n;preview={label:'Kalan yıllık izin',value:cc.left+' → '+after+' gün',warn:after<0?'Bakiye yetersiz; eksi bakiye olarak kaydedilir.':''};}
      else{const sp=eoffSplit(cc.p15,cc.p11,f.n);preview={label:'E-OFF mahsup',value:[sp.from15?'1:1,5 −'+sa(sp.from15):'',sp.from11?'1:1 −'+sa(sp.from11):'',sp.debt?'1:1 eksi −'+sa(sp.debt):''].filter(Boolean).join(' · '),warn:sp.debt?sa(sp.debt)+' havuzlarla karşılanmıyor; 1:1 havuzuna eksi yazılır. Eksi bakiye ×1,5 olmaz, süre aşımına uğramaz; yeni fazla mesai önce bunu kapatır.':''};}}
    if(isStart&&f.start){const pe=addM(f.start,2);preview={label:'Deneme süresi bitişi',value:fd(pe),warn:diff(pe,TODAY)>0?diff(pe,TODAY)+' gün kaldı':''};}
    const isRec=st.sheet==='rec',rec={kind:'',dateLabel:'Tarih',amtLabel:'',step:1,delLabel:'',delBg:'',delFg:''};
    if(isRec&&cur&&E[cur.id]){const k=f.k,r=(cur[k]||[])[f.i]||{},isD=k==='yl'||k==='rap',n=r2(+String(f.n).replace(',','.')||0);
      rec.kind=k==='fm'?(r.src==='Devir'?'Devir alacak':r.src==='Manuel'?'Manuel fazla mesai':'Fazla mesai')+' · 1:1 havuzu':k==='use'?(r.src==='Erken çıkış'?'Erken çıkış · alacaktan düşer':'E-OFF · fazla mesai izni'):k==='debt'?'Devir borç · 1:1 eksi':k==='yl'?'Yıllık izin':'Raporlu · izinden düşmez';
      rec.dateLabel=k==='rap'?'Rapor başlangıç tarihi':'Tarih';rec.amtLabel=k==='rap'?'Rapordaki gün sayısı':isD?'Gün':'Saat';rec.step=isD?1:0.5;
      rec.delLabel=f.confirmDel?'Silmek için tekrar dokunun':'Kaydı sil';rec.delBg=f.confirmDel?'var(--tc)':'var(--chip)';rec.delFg=f.confirmDel?'var(--on-ol)':'var(--tc)';
      const E0=E[cur.id],mk=del=>{const a=E0[k].slice();if(del)a.splice(f.i,1);else a[f.i]=Object.assign({},a[f.i],isD?{d:f.d,days:Math.round(n)}:{d:f.d,h:n});return calc(Object.assign({},E0,{[k]:a}));};
      const c0=C[cur.id],c1=mk(f.confirmDel);
      preview=k==='yl'?{label:'Kalan yıllık izin',value:c0.left+' → '+c1.left+' gün',warn:''}:k==='rap'?{label:'Raporlu toplam',value:c0.rapN+' → '+c1.rapN+' gün',warn:''}:{label:'Bakiye (net)',value:sa(c0.net)+' → '+sa(c1.net),warn:''};
      if(f.confirmDel)preview.warn='Bu kayıt kalıcı olarak silinecek.';else if(!(n>0))preview.warn='Miktar 0’dan büyük olmalı; kaydı kaldırmak için “Kaydı sil”i kullanın.';}
    let sh={kicker:cur?cur.name:'',title:isManual?'Saat ekle / düş':isLeave?'İzin kullandır':isRec?'Kaydı düzenle':'Kişisel bilgiler'};
    const setF=o=>this.setState(s=>({form:Object.assign({},s.form,o)}));
    const asg={presets:[],people:[],selCount:0},cellUI={locs:[],presets:[],codes:[],shifts:[]},nw={locs:[],roles:[]},hire={info:'',days:[]},ex={info:'',rows:[],reasons:[],canDismiss:false};
    if(isAssign){const pc=parseCell(f.time),FD=wkDates(f.w),FV=VW(f.w);
      asg.presets=SH_PRE[f.sh].map(t=>{const c=parseCell(t);return Object.assign({label:c.short,sub:sa(c.h)+(c.ot?' · +'+nf(c.ot):''),go:()=>setF({time:t,manual:false})},seg(!f.manual&&f.time===t));});
      const aq=norm(f.q||'');
      asg.people=staff.filter(s=>!aq||s.key.includes(aq)||!!f.sel[s.id]).slice().sort((x,y)=>(y.home===f.L)-(x.home===f.L)).map(s=>{const c=(FV.cells[s.id]||[])[f.i];const on=!!f.sel[s.id];
        const rt=reqTxt(s.id,FD[f.i]);return {name:s.name,sub:s.role+' · '+LOC[s.home].s+(s.home!==f.L?' · başka otel':'')+(rt?' · '+rt:''),now:c?(c.type==='work'?c.short+' '+locLbl(c):c.short):'Boş',nc:c?T:'var(--color-neutral-500)',box:on?A:'transparent',toggle:()=>setF({sel:Object.assign({},f.sel,{[s.id]:!on})})};});
      asg.none=!asg.people.length;const ids=Object.keys(f.sel).filter(k=>f.sel[k]);asg.selCount=ids.length;const chg=ids.filter(k=>(FV.cells[k]||[])[f.i]).length;
      preview={label:DN[f.i]+' '+fs(FD[f.i]),value:ids.length+' kişi · '+pc.short,warn:[chg?chg+' kişinin mevcut ataması değişecek.':'',pc.ot?sa(pc.h)+' net: kişi başı +'+sa(pc.ot)+' fazla mesai.':''].filter(Boolean).join(' ')};
      sh={kicker:'Plan · '+DN[f.i]+' '+fs(FD[f.i]),title:LOC[f.L].s+' · '+f.sh+' vardiyası'};saveDisabled=!ids.length;}
    if(isCell){const s=all.find(x=>x.id===f.id),FD=wkDates(f.w);
      cellUI.locs=Object.keys(LOC).map(L=>Object.assign({label:LOC[L].s,go:()=>setF({loc:L})},seg(f.loc===L)));
      cellUI.presets=PRESETS.map(t=>{const c=parseCell(t);return Object.assign({label:c.short,sub:sa(c.h)+(c.ot?' · +'+nf(c.ot):''),go:()=>setF({val:t,manual:false})},seg(!f.manual&&f.val===t));});
      cellUI.codes=CODES.concat(['']).map(t=>Object.assign({label:t||'Boş',sub:t?parseCell(t).desc:'Atamayı kaldır',go:()=>setF({val:t,manual:false,gor:false})},seg(!f.manual&&f.val===t)));
      const cr=reqsFor(f.id,FD[f.i])[0];cellUI.hasReq=!!cr;
      if(cr){cellUI.reqTxt=(cr.kind==='not'?'Not':'Talep')+' · '+reqLabel(cr)+(cr.text?' · '+cr.text:'')+(cr.status==='bekliyor'?' (bekliyor)':'');
        cellUI.useReq=()=>{if(cr.kind==='izin')setF({val:cr.code,manual:false});else if(cr.kind==='vardiya'){const man=PRESETS.indexOf(cr.val)<0,p=cr.val.split('-');setF({val:cr.val,loc:cr.loc||s.home,manual:man,ms:p[0],me:p[1]==='24:00'?'00:00':p[1]});}};}
      const CV=weekView(this.db,f.w,[s]).cells[f.id]||[],sel=f.days&&f.days.length?f.days:[f.i];
      cellUI.days=FD.map((dd,i)=>{const c=CV[i],on=sel.indexOf(i)>=0;return Object.assign({dn:DN[i],num:+dd.slice(8),code:c?(c.type==='work'?c.a+'–'+c.b:c.type==='empty'?'+':c.short):'—',ed:c&&c.edited?(on?BG:A):'transparent',go:()=>this.setState(st2=>{const cur2=st2.form.days&&st2.form.days.length?st2.form.days:[st2.form.i];let nd=cur2.indexOf(i)>=0?cur2.filter(x=>x!==i):cur2.concat([i]);if(!nd.length)nd=[i];return {form:Object.assign({},st2.form,{days:nd,i:nd[0]})};})},seg(on));});
      cellUI.dayHint=sel.length>1?sel.length+' gün seçili · seçim hepsine uygulanır':'birden fazla gün seçebilirsiniz';
      cellUI.canSwap=sel.length===2;if(cellUI.canSwap){const a2=sel.slice().sort();cellUI.swapTxt=DN[a2[0]]+' ↔ '+DN[a2[1]]+' günlerini takas et';cellUI.swap=()=>this.swapDays();}
      cellUI.isImp=!!(this.db.weeks[f.w]&&this.db.weeks[f.w].src==='import');cellUI.canReset=cellUI.isImp&&sel.some(i=>CV[i]&&CV[i].edited);
      cellUI.reset=()=>{const m={};sel.forEach(i=>m[i]='reset');this.editDays(f.w,f.id,m,s.name+' · orijinal çizelgeye dönüldü');this.setState({sheet:null});};
      const cw=f.val&&parseCell(f.val).type==='work';cellUI.showSh=!!cw&&f.loc!=='spa';
      cellUI.canSplit=!!cw;cellUI.spOn=!!(cw&&f.spOn);{const sg=seg(!!f.spOn);cellUI.spBg=sg.bg;cellUI.spFg=sg.fg;}
      cellUI.togSplit=()=>{const p=normRaw(f.val).split('-');let t=f.spT;if(!t||!spOk(f.val,t)){const s0=tmin(p[0]),e0=tmin(p[1]),sp0=((e0-s0+1440)%1440)||1440,m0=(s0+Math.round(sp0/120)*60)%1440;t=('0'+Math.floor(m0/60)).slice(-2)+':'+('0'+m0%60).slice(-2);}setF({spOn:!f.spOn,spT:t,spL:f.spL&&f.spL!==f.loc?f.spL:Object.keys(LOC).find(L=>L!==f.loc)});};
      cellUI.spT=f.spT||'';cellUI.onSpT=e=>setF({spT:e.target.value});
      cellUI.spLocs=Object.keys(LOC).filter(L=>L!==f.loc).map(L=>Object.assign({label:LOC[L].s,go:()=>setF({spL:L})},seg(f.spL===L)));
      if(cellUI.spOn){const p=normRaw(f.val).split('-'),ok=spOk(f.val,f.spT)&&f.spL&&f.spL!==f.loc;cellUI.spInfo=ok?LOC[f.loc].s+' '+p[0]+'–'+f.spT+' · '+LOC[f.spL].s+' '+f.spT+'–'+p[1]+'. Saat ve mesai tek vardiya olarak hesaplanır, mola bir kez düşer.':'Geçiş saati '+p[0]+' ile '+p[1]+' arasında olmalı; ikinci lokasyon ilkinden farklı olmalı.';cellUI.spErr=!ok;}else{cellUI.spInfo='';cellUI.spErr=false;}
      cellUI.locLabel=cellUI.spOn?'İlk lokasyon':'Lokasyon';
      cellUI.shifts=[['','Otomatik']].concat(LOC[f.loc].sh.map(x=>[x,x])).map(([k,l])=>Object.assign({label:l,go:()=>setF({sh:k})},seg((f.sh||'')===k)));
      const c=f.val?parseCell(f.val):null;
      preview={label:'Seçim',value:c?(c.type==='work'?c.short+' · '+LOC[f.loc].s:c.desc):'Boş',warn:[c&&c.type==='work'&&f.loc!==s.home?LOC[s.home].s+' personeli bu gün '+LOC[f.loc].n+'’de çalışacak.':'',c&&c.ot?'+'+sa(c.ot)+' fazla mesai.':''].filter(Boolean).join(' ')};
      sh={kicker:s.name+' · '+s.role,title:sel.length>1?sel.length+' gün · '+sel.slice().sort().map(i=>DN[i]).join(', '):DN[f.i]+' '+fs(FD[f.i])};saveLabel=sel.length>1?sel.length+' güne uygula':'Kaydet';}
    if(isPF){nw.locs=Object.keys(LOC).map(L=>Object.assign({label:LOC[L].n,go:()=>setF({home:L})},seg(f.home===L)));
      nw.roles=Array.from(new Set(staff.map(s=>s.role).filter(r=>r!=='Görev girilmemiş'))).map(r=>Object.assign({label:r,go:()=>setF({role:r})},seg(f.role===r)));
      const nm=(f.name||'').trim(),k=isHire?f.rawKey:norm(nm),dup=!!nm&&all.some(s=>s.key===k&&s.status!=='left'),pe=f.start?addM(f.start,2):'';
      const w=[!nm?'Ad soyad gerekli.':dup?'Bu isim zaten kayıtlı.':''];
      if(isHire&&f.row){const HD=wkDates(f.w),cs=f.row.c.map(parseCell);
        const before=cs.filter((c,i)=>HD[i]<f.start&&c.type==='work').length;
        hire.days=HD.map((dd,i)=>Object.assign({dn:DN[i],num:+dd.slice(8),code:cs[i]?(cs[i].type==='empty'?'':cs[i].short):'',go:()=>setF({start:dd})},seg(f.start===dd)));
        hire.info=LOC[f.row.sec].n+' bloğunda '+cs.filter(c=>c.type==='work').length+' vardiya ile geçiyor ('+wkLabel(f.w)+'), personel kaydı yok. Kişi geldiği gün işe başlatılır; isim çizelgedeki yazımla eşleşir.';
        if(before)w.push('İşe giriş öncesindeki '+before+' vardiya sayılmaz, hanesine yazılmaz.');
        sh={kicker:'Yeni isim algılandı',title:'İşe al'};saveLabel='İşe al ve haneye yaz';}
      else sh={kicker:'Personel',title:'Yeni personel'};
      preview={label:'Deneme süresi bitişi',value:pe?fd(pe):'—',warn:w.filter(Boolean).join(' ')};
      saveDisabled=!nm||dup||!f.start;}
    if(isExit){const s=all.find(x=>x.id===f.id),c=C[s.id];
      ex.rows=exitRows(c,s);ex.canDismiss=!!f.fromSheet;ex.dismiss=()=>this.dismiss(s.id,f.w);
      ex.reasons=REASONS.map(r=>Object.assign({label:r,go:()=>setF({reason:r})},seg(f.reason===r)));
      ex.info=(f.fromSheet?wkLabel(f.w)+' çizelgesinde yer almıyor. ':'')+(c.inProb?'Deneme süresi içinde ('+c.probLeft+' gün kalmıştı). ':'')+'Bakiyeler '+fd(TODAY)+' itibarıyla hesaplandı; çıkışla birlikte kayıt arşivlenir.';
      preview={label:'Son çalışma günü',value:f.d?fd(f.d):'—',warn:!f.reason?'Çıkış nedenini seçin.':''};
      sh={kicker:s.name+' · '+s.role,title:'İşten çıkış'};saveDisabled=!f.d||!f.reason;saveLabel='Çıkışı onayla';}
    const isReq=st.sheet==='req';
    const tm={on:!!f.manual&&(isAssign||isCell||(isReq&&f.kind==='vardiya')),ms:f.ms||'12:00',me:f.me||'00:00',info:'',setManual:()=>this.setManual(),onMs:e=>this.setTime('ms',e.target.value),onMe:e=>this.setTime('me',e.target.value)};
    Object.assign(tm,seg(!!f.manual&&!f.gor));tm.gor=!!f.gor;tm.gBg=f.gor?'var(--tc)':'var(--chip)';tm.gFg=f.gor?'var(--on-tc)':T;tm.setGor=()=>this.setGor();
    if(tm.on){const pc=parseCell(isAssign?f.time:f.val);if(pc.type==='work')tm.info='Süre '+nf(pc.span)+' sa · mola 0,5 sa · net '+sa(pc.h)+(pc.ot?' · +'+sa(pc.ot)+' fazla mesai':'')+(isAssign?' · '+f.sh+' grubunda görünür':'')+(pc.span>16?' · süreyi kontrol edin':'');}
    const rqf={whoOpts:[],kinds:[],codes:[],presets:[],locs:[],isIzin:false,isVardiya:false,textLabel:'Not'};
    if(isReq){const s=all.find(x=>x.id===f.who);rqf.isIzin=f.kind==='izin';rqf.isVardiya=f.kind==='vardiya';rqf.textLabel=f.kind==='not'?'Not metni':'Açıklama (isteğe bağlı)';
      rqf.whoOpts=staff.map(x=>({id:x.id,name:x.name+' · '+LOC[x.home].s}));
      rqf.kinds=[['izin','İzin talebi'],['vardiya','Vardiya / saat'],['not','Not']].map(([k,l])=>Object.assign({label:l,go:()=>setF({kind:k})},seg(f.kind===k)));
      rqf.codes=CODES.filter(c=>c!=='R-TATİL').map(c=>Object.assign({label:c,sub:parseCell(c).desc,go:()=>setF({code:c})},seg(f.code===c)));
      rqf.presets=PRESETS.map(t=>{const c=parseCell(t);return Object.assign({label:c.short,sub:sa(c.h)+(c.ot?' +'+nf(c.ot):''),go:()=>setF({val:t,manual:false})},seg(!f.manual&&f.val===t));});
      rqf.locs=[['','Kendi']].concat(Object.keys(LOC).map(L=>[L,LOC[L].s])).map(([k,l])=>Object.assign({label:l,go:()=>setF({loc:k})},seg((f.loc||'')===k)));
      const n=f.from&&f.to&&f.to>=f.from?diff(f.to,f.from)+1:0,w=[];
      if(!f.from||f.from<=TODAY)w.push('Gelecek bir tarih seçin.');
      if(f.from&&f.to&&f.to<f.from)w.push('Bitiş başlangıçtan önce olamaz.');
      if(f.kind!=='not'&&!s)w.push('Personel seçin.');
      if(f.kind==='not'&&!(f.text||'').trim())w.push('Not metni yazın.');
      if(s&&f.kind==='izin'&&f.code==='Y-İZİN'&&n)w.push('Kalan yıllık izin '+C[s.id].left+' gün, talep '+n+' gün. Yıllık izin hafta tatilini içermez; o haftanın H-OFF’u ayrı tutulur.');
      if(s&&f.kind==='izin'&&f.code==='RAPOR'&&n)w.push('Raporlu '+n+' gün; hiçbir izinden düşmez.');
      if(s&&n){const cl=this.reqDates({from:f.from,to:f.to}).filter(dt=>{const v=VW(wkStart(dt));return v.kind==='plan'&&v.cells[s.id]&&v.cells[s.id][dow(dt)];}).length;if(cl)w.push(cl+' gün plandaki mevcut atamayla çakışıyor.');}
      if(n&&f.kind!=='not'){const ov=reqs.filter(r=>r.who&&r.who!==f.who&&r.kind==='izin'&&r.status!=='red'&&r.from<=f.to&&r.to>=f.from);if(ov.length)w.push('Bu tarihlerde başka izinler var: '+ov.map(r=>{const o=all.find(x=>x.id===r.who);return (o?o.name.split(' ')[0]:'?')+' '+r.code+(r.status==='onay'?' (onaylı)':' (bekliyor)');}).join(', ')+'.');}
      preview={label:'Tarih',value:n?rangeTxt({from:f.from,to:f.to}):'—',warn:w.join(' ')};
      sh={kicker:s?s.name:'Gelecek günler',title:'Talep / not ekle'};
      saveDisabled=!f.from||f.from<=TODAY||!f.to||f.to<f.from||(f.kind!=='not'&&!s)||(f.kind==='not'&&!(f.text||'').trim());}
    const isReqAct=st.sheet==='reqAct';let ra={};
    if(isReqAct){const r=db.reqs[f.rid];if(r){ra=reqItem(r);const cw=VW(wkStart(r.from)).cells[r.who],cc2=cw&&cw[dow(r.from)];
      ra.curTxt=cc2&&cc2.type!=='empty'?'Çizelgede şu an: '+cc2.short+(cc2.type==='work'?' · '+LOC[cc2.loc].s:''):'Çizelgede bu gün henüz boş.';ra.editCell=()=>this.openCell(r.who,dow(r.from),wkStart(r.from));
      sh={kicker:ra.name,title:'Talep onayı'};saveLabel=r.kind==='not'?'Okundu':'Onayla · plana işle';saveDisabled=r.status!=='bekliyor';preview={label:'',value:'',warn:''};}}
    const isHwx=st.sheet==='hwx',hwx={reasons:[],isUsed:false,canUndo:false,ph:''};
    if(isHwx){const s=db.staff[f.id];hwx.reasons=[['odendi','Ödendi'],['kullanildi','Kullanıldı'],['diger','Diğer']].map(([k,l])=>Object.assign({label:l,go:()=>setF({r:k})},seg(f.r===k)));hwx.isUsed=f.r==='kullanildi';hwx.canUndo=!!f.had;
      hwx.ph=f.r==='odendi'?'Örn. Ağustos 2023 bordrosu':f.r==='kullanildi'?'Örn. sonraki haftaya eklendi':'Sebebi yazın';
      sh={kicker:s?s.name:'',title:'H-OFF · '+f.lbl};saveLabel='Kapat · hesaptan düş';saveDisabled=!f.r||(f.r==='diger'&&!(f.t||'').trim());
      preview={label:'Açık H-OFF',value:s?(()=>{const n=calc(E[s.id]).hwDue,was=!!((s.hwx||{})[f.w]);return was?n+' gün':n+' → '+Math.max(0,n-1)+' gün';})():'',warn:f.r==='diger'&&!(f.t||'').trim()?'“Diğer” için sebep yazın.':''};}
    const isCarry=st.sheet==='carry',carry={types:[],modes:[],isY:false,dateLabel:'',amtLabel:''};
    if(isCarry&&cc){const n=+f.n||0,e=E[cur.id];carry.isY=f.type==='yillik';
      carry.types=[['alacak','Alacak (saat)'],['borc','Borç (saat)'],['yillik','Yıllık izin']].map(([k,l])=>Object.assign({label:l,go:()=>setF({type:k,n:k==='yillik'?'':7.5})},seg(f.type===k)));
      carry.modes=[['kalan','Kalan gün (devir)'],['used','Kullanılmış gün']].map(([k,l])=>Object.assign({label:l,go:()=>setF({mode:k})},seg(f.mode===k)));
      carry.dateLabel=f.type==='alacak'?'Mesainin yapıldığı tarih · 4 ay bu tarihten sayılır':f.type==='borc'?'Borç tarihi':'Kayıt tarihi';
      carry.amtLabel=f.type==='yillik'?(f.mode==='kalan'?'Devreden kalan izin (gün)':'Kullanılmış izin (gün)'):'Saat';
      const sim=Object.assign({},e,{fm:e.fm.slice(),debt:e.debt.slice(),yl:e.yl.slice()});
      if(f.type==='alacak')sim.fm.push({d:f.d,h:n});else if(f.type==='borc')sim.debt.push({d:f.d,h:n});else if(f.mode==='used')sim.yl.push({d:f.d,days:n});else sim.ap=cc.earned-n-sum(e.yl,l=>l.days);
      const sc=calc(sim);
      if(f.type==='yillik')preview={label:'Kalan yıllık izin',value:cc.left+' → '+sc.left+' gün',warn:f.mode==='kalan'?'Hak edilen '+cc.earned+' gün; kullanılan '+(cc.earned-n)+' gün olarak ayarlanır.':''};
      else preview={label:'Bakiye (net)',value:sa(cc.net)+' → '+sa(sc.net),warn:f.type==='alacak'&&f.d?(EXP(f.d)<=TODAY?'4 aylık süre dolmuş: 1:1,5 olarak hesaplanır (×1,5 = '+sa(n*1.5)+').':'Denkleştirme bitişi '+fd(EXP(f.d))+'.'):(cc.alacak>0?'Mevcut alacaktan düşülür; yetmezse bakiye eksiye iner.':'Bakiye eksiye iner; fazla mesai yapıldıkça kapanır.')};
      if(f.d&&f.d>TODAY)preview.warn='Bugün veya geçmiş bir tarih seçin.';
      sh={kicker:cur.name,title:'Geçmiş bakiye · devir'};
      saveDisabled=!f.d||f.d>TODAY||f.n===''||n<0||(!(f.type==='yillik'&&f.mode==='kalan')&&n<=0);}
    const leaveTypes=[['yillik','Y-İZİN · yıllık izin'],['eoff','E-OFF · fazla mesai izni'],['rapor','RAPOR · raporlu']].map(([k,l])=>Object.assign({label:l,go:()=>setF({type:k,n:k==='eoff'?DAY:1})},seg(f.type===k)));
    const dateChips=wkDates(CUR).map((dd,i)=>Object.assign({dn:DN[i],num:+dd.slice(8),go:()=>setF({d:dd})},seg(f.d===dd)));

    const rv={changes:[],writes:[],stats:[],hires:[],missing:[]};
    if(st.parsed){const PR=st.parsed,SP=scanRows(PR.rows,all,PR.w,db.dismissed),PD=PR.dates;let fmT=0;
      const PW=db.weeks[addD(PR.w,-7)],prevRows=PW&&PW.src==='import'?PW.rows:null;
      SP.matched.forEach(({r,s,i})=>{const cs=r.c.map((c,j)=>PD[j]<s.start?PRE:parseCell(c));
        const mv=r.at.map((a,j)=>a&&a!==s.home&&cs[j].type==='work'?j:-1).filter(j=>j>=0);
        if(mv.length)rv.changes.push({name:s.name,text:LOC[s.home].n+' → '+LOC[r.at[mv[0]]].n+' · '+DN[mv[0]]+(mv.length>1?'–'+DN[mv[mv.length-1]]:'')+' ('+mv.length+' gün). Lokasyon satırından algılandı.'});
        if(prevRows){const pi=prevRows.findIndex(x=>x.key===r.key);if(pi>=0&&pi!==i)rv.changes.push({name:s.name,text:'Çizelge sırası '+(pi+1)+' → '+(i+1)+'. İsimle eşleştirildi.'});}
        const preN=r.c.filter((c,j)=>PD[j]<s.start&&parseCell(c).type==='work').length;
        if(preN)rv.changes.push({name:s.name,text:'İşe giriş '+fd(s.start)+'; öncesindeki '+preN+' vardiya sayılmadı.'});
        const ot=sum(cs,c=>c.ot),otd=cs.map((c,j)=>c.ot?DN[j]:null).filter(Boolean);fmT+=ot;
        if(ot)rv.writes.push({name:s.name,why:'Fazla mesai · '+otd.join(', ')+' (7,5 sa üzeri)',amt:'+'+sa(ot),c:T});
        {const ek=sum(cs,c=>c.type==='work'?c.eks||0:0),ekd=cs.map((c,j)=>c.type==='work'&&c.eks?DN[j]:null).filter(Boolean);if(ek)rv.writes.push({name:s.name,why:'Eksik çalışma · '+ekd.join(', ')+' (7,5 sa altı) → 1:1,5, sonra 1:1',amt:'−'+sa(ek),c:T});}
        [['yillik','Y-İZİN',1,' gün'],['eoff','E-OFF → 1:1,5, sonra 1:1',DAY,' sa']].forEach(([t,l,m,u])=>{const n=cs.filter(c=>c.type===t).length;if(n)rv.writes.push({name:s.name,why:l+' · '+n+' gün',amt:'−'+nf(n*m)+u,c:RED});});});
      rv.hires=SP.hires.map(x=>{const cs=x.r.c.map(parseCell),fi=cs.findIndex(c=>c.type==='work');return {name:pretty(x.r.name),text:LOC[x.r.sec].n+(x.r.role?' · '+pretty(x.r.role):'')+(fi>=0?' · ilk vardiya '+DN[fi]+' '+fs(PD[fi]):'')+' · '+cs.filter(c=>c.type==='work').length+' vardiya',go:()=>this.openHire(x.r,PR.w)};});
      rv.missing=SP.missing.map(s=>{const c=C[s.id];return {name:s.name,text:s.role+' · '+LOC[s.home].s+' · kalan izin '+c.left+' gün · saat bakiyesi '+sg(c.net),exit:()=>this.openExit(s.id,PR.w),keep:()=>this.dismiss(s.id,PR.w)};});
      rv.hasHires=rv.hires.length>0;rv.hasMissing=rv.missing.length>0;rv.hasChanges=rv.changes.length>0;
      rv.stats=[{k:'Eşleşen',v:SP.matched.length},{k:'Fazla mesai',v:sa(fmT)},{k:'Yeni isim',v:SP.hires.length},{k:'Çizelgede yok',v:SP.missing.length}];
      const keysM=new Set(SP.matched.map(x=>x.r.key)),emp=PR.rows.filter(r=>r.blank&&!keysM.has(r.key)).map(r=>pretty(r.name));
      rv.emptyCount=emp.length;rv.emptyNames=emp.join(', ');rv.hasEmpty=emp.length>0;
      rv.file=PR.file;rv.wkLabel=wkLabel(PR.w);rv.blocks=(PR.blocks.length?PR.blocks.join(' · ')+' bloklarından okundu':'Sayfa okundu')+' · sayfa: '+PR.sheet;
      const OW=db.weeks[PR.w];rv.overwrite=OW?(OW.src==='import'?'Bu hafta '+fdt(OW.at)+' tarihinde yüklenmişti ('+(OW.file||'çizelge')+'). Yeni dosya eskisinin yerine geçer.':'Bu hafta için uygulamada plan var; çizelge planın yerine geçer.'):'';}
    const recent=impW.slice().reverse().slice(0,5).map(w=>{const W=db.weeks[w];return {file:W.file||'Çizelge',sub:wkLabel(w)+(W.by?' · '+W.by:'')+(W.at?' · '+fdt(W.at):''),go:()=>this.setState({tab:'ciz',wk:w,day:w===CUR?ti:0,view:'hafta'})};});

    const R=this.buildReport(C,E,VW,all);this._R=R;const rp=st.rp;
    const setRp=o=>this.setState(s=>({rp:Object.assign({},s.rp,o)}));
    const pn=Object.keys(this.pending).length,bad=['offline','error'].includes(st.sync);
    const syncTxt=!cfg.on?'Bulut kapalı · yalnızca bu cihaz':({connecting:'Buluta bağlanıyor…',ok:pn?pn+' değişiklik gönderiliyor':'Bulut · senkron',pending:pn+' değişiklik gönderiliyor',offline:'Çevrimdışı · '+pn+' değişiklik bekliyor',retry:'Bulut · yeniden bağlanıyor',error:'Bulut bağlantı sorunu'}[st.sync]||'Bulut');
    const Nt=NA(),hasNative=!!(Nt&&Nt.setReminders);let perm=true;try{perm=!hasNative||!Nt.notificationsAllowed||Nt.notificationsAllowed();}catch(e){}
    const nOn=cfg.notif||{};
    const sq=norm(st.search||'');
    const sStaff=sq?all.filter(s=>s.key.includes(sq)||norm(s.role).includes(sq)).slice(0,12).map(s=>({av:AV(s.name),name:s.name,sub:s.role+' · '+LOC[s.home].s+(s.status==='left'?' · ayrıldı':''),go:()=>this.setState({search:null,tab:'personel',staffId:s.id,sheet:null})})):[];
    const sDays=[];if(sq)[CUR,NXT].forEach(w=>wkDates(w).forEach((dt,i)=>{if(norm(DNL[i]).startsWith(sq)||String(+dt.slice(8))===sq||norm(fs(dt)).includes(sq))sDays.push({name:DNL[i]+' '+fs(dt),sub:(w===CUR?'Bu hafta':'Gelecek hafta')+(dt===TODAY?' · bugün':''),go:()=>this.setState({search:null,tab:'ciz',wk:w,day:i,view:'gun',staffId:null})});}));
    const cfF=st.cfgForm,setCf=o=>this.setState(s=>({cfgForm:Object.assign({},s.cfgForm,o)}));
    const OUT={
      todayTxt:DNL[ti]+', '+(+TODAY.slice(8))+' '+MONL[+TODAY.slice(5,7)-1]+' '+TODAY.slice(0,4)+' · '+isoWeek(TODAY)+'. hafta',curWkLabel:wkLabel(CUR),
      syncTxt,syncC:bad&&cfg.on?RED:'var(--color-neutral-700)',syncWarn:cfg.on&&bad,gearBg:st.tab==='ayar'?T:'transparent',gearFg:st.tab==='ayar'?BG:T,goAyar:go('ayar'),isAyar:st.tab==='ayar',
      todayIso:TODAY,minFuture:addD(TODAY,1),fileRef:this.fileRef,jsonRef:this.jsonRef,onFile:e=>this.onFile(e),onJson:e=>this.onJson(e),
      isPlan,showGrid,noGrid:!showGrid,wkLabel:wkLabel(wk),wkNav,wkPrev:()=>toWk(addD(wk,-7)),wkNext:()=>toWk(addD(wk,7)),wkToday:()=>toWk(CUR),wkHead,wkIso:wk,onWkJump:e=>{const v=e.target.value;if(/^\d{4}-\d{2}-\d{2}$/.test(v))this.setState({wk:wkStart(v),day:dow(v)});},
      startPlan:()=>this.setState(s=>({forcePlan:Object.assign({},s.forcePlan,{[wk]:true})})),noPrev,
      planInfo:{filled:sum(wstaff,s=>(V.cells[s.id]||[]).filter(Boolean).length),total:wstaff.length*7,people:wstaff.filter(s=>(V.cells[s.id]||[]).some(Boolean)).length,tag:V.pub?'Yayında':'Taslak',tg:tgc(V.pub?'tag-neutral':'tag-accent'),tagc:V.pub?'tag-neutral':'tag-accent',pubLabel:V.pub?'Yayında · değişiklikler hanelere işlenir':'Planı yayınla ve hanelere yaz'},
      copyPrev:()=>this.copyPrev(wk),clearPlan:()=>this.setPlan(wk,()=>({}),'Plan temizlendi'),
      publishPlan:()=>{if(MG){this.submitPlan(wk);return;}if(V.pub)return;this.commit(d=>{const W=d.weeks[wk]||{src:'plan',cells:{}};W.pub=true;W.src='plan';d.weeks[wk]=W;return d;},'Plan yayınlandı · mesai ve izinler hanelere yazıldı');},
      isAssign,isCell,isNew,isHire,isExit,isPF,asg,cellUI,nw,hire,ex,saveDisabled,saveLabel,
      openNew:()=>this.setState({tab:st.tab==='personel'||st.tab==='pano'?st.tab:'personel',sheet:'newStaff',form:{birth:'',name:'',role:'',home:st.loc!=='all'?st.loc:'ortunc',start:TODAY,ap:0,kalan:'',alacak:'',borc:''}}),
      isReq,rqf,rq,dayNotes,isTalepView:st.view==='talep',vTalep:seg(st.view==='talep'),setTalep:()=>this.setState({tab:'talep',staffId:null}),
      openReqNew:()=>this.openReq(''),openReqCur:()=>cur&&this.openReq(cur.id),
      onReqWho:e=>setF({who:e.target.value}),onReqFrom:e=>{const v=e.target.value;this.setState(S=>({form:Object.assign({},S.form,{from:v,to:!S.form.to||S.form.to<v?v:S.form.to})}));},onReqTo:e=>setF({to:e.target.value}),onReqText:e=>setF({text:e.target.value}),
      tm,onAsgQ:e=>setF({q:e.target.value}),
      isHwx,hwx,undoHwx:()=>this.undoHwx(),onHwT:e=>setF({t:e.target.value}),onHwD:e=>setF({ud:e.target.value}),toggleHwAll:()=>this.setState({hwAll:!this.state.hwAll}),
      isCarry,carry,openCarry:()=>this.setState({sheet:'carry',form:{type:'alacak',mode:'kalan',d:addD(TODAY,-1),n:7.5,note:''}}),onN:e=>setF({n:e.target.value}),
      onNKalan:e=>setF({kalan:e.target.value}),onNAlacak:e=>setF({alacak:e.target.value}),onNBorc:e=>setF({borc:e.target.value}),
      toggleDet:()=>this.setState({det:!this.state.det}),openExitCur:()=>cur&&this.openExit(cur.id,''),
      onNName:e=>setF({name:e.target.value}),onNRole:e=>setF({role:e.target.value}),onNAp:e=>setF({ap:e.target.value}),
      isRapor:st.tab==='rapor',goRapor:go('rapor'),R,rpWho:rp.who,onWho:e=>setRp({who:e.target.value}),
      whoOpts:all.map(s=>({id:s.id,name:s.name+(s.status==='left'?' (ayrıldı)':'')})),
      perOpts:[['hafta','Bu hafta',wkShort(CUR)],['sonraki','Gelecek hafta',wkShort(NXT)],['ay','Bu ay',MONL[+TODAY.slice(5,7)-1]],['gecenay','Geçen ay',MONL[(+TODAY.slice(5,7)+10)%12]],['yil','Bu yıl',TODAY.slice(0,4)],['gecenyil','Geçen yıl',String(+TODAY.slice(0,4)-1)],['tum','Tümü','İlk kayıttan beri'],['ozel','Özel aralık',rp.from&&rp.to?fs(rp.from)+' – '+fs(rp.to):'Tarih seçin']].map(([k,l,sb])=>Object.assign({label:l,sub:sb,go:()=>setRp({per:k})},seg(rp.per===k))),
      kindOpts:[['vardiya','Vardiya'],['mesai','Mesai'],['izin','İzin'],['kadro','Kadro']].map(([k,l])=>Object.assign({label:l,go:()=>setRp({kind:k})},seg(rp.kind===k))),
      exportPdf:()=>this.exportPdf(),sharePdf:()=>this.sharePdf(),
      rpOzel:rp.per==='ozel',rpFrom:rp.from||CUR,rpTo:rp.to||addD(CUR,6),onFrom:e=>setRp({from:e.target.value,to:rp.to||addD(CUR,6)}),onTo:e=>setRp({to:e.target.value,from:rp.from||CUR}),
      openReport:()=>this.setState(s=>({tab:'rapor',staffId:null,rp:Object.assign({},s.rp,{who:s.staffId})})),
      hdr,tc,tb,isDetail,isPano:st.tab==='pano',isCiz:st.tab==='ciz',isList:st.tab==='personel'&&!st.staffId,isImport:st.tab==='import',
      imported,notImported:!imported,todayLocs,stats,alerts,alertCount:alerts.length+' kayıt',
      locTabs,isDayView:st.view==='gun',isWeekView:st.view==='hafta',vGun:seg(st.view==='gun'),vHafta:seg(st.view==='hafta'),
      setGun:()=>this.setState({view:'gun'}),setHafta:()=>this.setState({view:'hafta'}),dayStrip,dayGroups,weekRows,shLegend,
      q:st.q,onQ:e=>this.setState({q:e.target.value}),staffRows,noStaff:!staffRows.length,leftRows,hasLeft:leftRows.length>0,leftCount:leftRows.length,d:Object.assign(d,{probTg:tgc(d.probTagC)}),
      back:()=>this.setState({staffId:null}),
      goPano:go('pano'),goCiz:()=>this.setState({tab:'ciz',staffId:null,sheet:null}),goPersonel:go('personel'),goImport:()=>this.setState({tab:'import',staffId:null,step:st.step===1||st.step===2?st.step:0}),
      step0:st.step===0,step1:st.step===1,step2:st.step===2,step3:st.step===3,parsingFile:st.parsingFile,parseErr:st.parseErr,recent,hasRecent:recent.length>0,
      pickFile:()=>{this.setState({parseErr:''});this.fileRef.current&&this.fileRef.current.click();},rv,
      applyImport:()=>this.applyImport(),cancelImport:()=>this.setState({step:0,parsed:null}),reimport:()=>this.setState({step:0,parsed:null}),
      doneTitle:st.done?st.done.title:'',doneWk:st.done?wkLabel(st.done.w):'',goDoneWk:()=>st.done&&this.setState({tab:'ciz',wk:st.done.w,day:st.done.w===CUR?ti:0}),
      rules:[{k:'Tarih',v:'Hafta, “Günler” satırındaki tarihlerden okunur (Pzt–Paz).'},{k:'7,5 sa',v:'1 günlük çalışma periyodu: 7,5 sa çalışma + 0,5 sa yemek ve dinlenme molası. 08–16 vardiyası 7,5 sa net sayılır; üzeri fazla mesaidir.'},{k:'4 ay',v:'Fazla mesai 1:1 alacak olarak yazılır. 4 ay (120 gün) dolduğu gün kullanılmayan saat ×1,5 ile 1:1,5 hanesine geçer (1 sa → 1,5 sa). İzin kullanımı her zaman 1:1 düşülür; mesainin yapıldığı gün kayıtta kalır.'},{k:'H-OFF',v:'Haftalık izin (hafta tatili), Pzt–Paz haftasında 1 gün. H-OFF yazılmayan her hafta “Haftalık off takibi”ne açık olarak düşer; izinlere ve saat havuzlarına karışmaz. Kutucuk işaretlenip sebebi (ödendi / kullanıldı / diğer) yazılınca açık sayıdan düşer. Eski “OFF” kodu H-OFF okunur.'},{k:'R-TATİL',v:'Resmi tatil ya da dini bayram günü. Eksik gün sayılmaz; yıllık izinden ve saatten düşmez. Haftada ayrıca H-OFF varsa (örn. Salı H-OFF, Çarşamba R-TATİL) yalnızca resmi tatildir. Haftada H-OFF yoksa hafta tatili resmi tatile denk gelmiş sayılır ve “Haftalık off takibi”ne +1 gün H-OFF alacağı açılır. Çizelgede “RT”, “BAYRAM” ya da “RESMİ TATİL” de yazılabilir.'},{k:'Y-İZİN',v:'Yıllık izinden 1 gün düşer. Yıllık izin hafta tatilini içermez: tamamı izinle geçen haftada da H-OFF ayrıca açık yazılır.'},{k:'RAPOR',v:'Raporlu gün. Hiçbir izinden ve saat bakiyesinden düşmez; raporlarda ayrı izlenir.'},{k:'E-OFF',v:'Fazla mesai izni, 7,5 sa düşer: önce 1:1,5, sonra 1:1 havuzundan. Yetmezse 1:1’e eksi yazılır. Eski B-OFF / A-OFF kodları E-OFF okunur.'},{k:'Yeni isim',v:'Kaydı olmayan isim için işe alım uyarısı çıkar; işe giriş günü seçilir, öncesindeki vardiyalar sayılmaz.'},{k:'Eksik isim',v:'Kayıtlı olup çizelgede olmayan personel için “işten ayrıldı mı?” sorulur.'},{k:'Lokasyon',v:'İsmin altındaki lokasyon satırı (Elia, Ortunç, Spa) o gün çalışılan yeri belirler; boşsa kişinin kendi lokasyonu sayılır.'}],
      toast:st.toast,sheetOpen:!!st.sheet&&(!!cur||isAssign||isCell||isNew||isHire||isExit||isReq||isReqAct),closeSheet:()=>this.setState({sheet:null}),sh,isManual,isLeave,isStart,isRec,rec,delRec:()=>this.delRec(),needsDate:isManual||isLeave,
      openManual:()=>this.setState({sheet:'manual',form:{type:'fm',d:TODAY,h:1,note:''}}),
      openLeave:()=>this.setState({sheet:'leave',form:{type:'yillik',d:TODAY,n:1}}),
      openWeekEdit:()=>{if(cur){this.setState({wk:CUR});this.openCell(cur.id,dow(TODAY),CUR);}},
      openStart:()=>this.setState({sheet:'start',form:{start:cur?cur.start:'',birth:cur?cur.birth||'':'',no:cur&&cur.no?String(cur.no):''}}),onNo:e=>setF({no:e.target.value.replace(/\D/g,'')}),noMax:staff.length,onBirth:e=>setF({birth:e.target.value}),
      mt:{fm:seg(f.type==='fm'),erken:seg(f.type==='erken')},setFm:()=>setF({type:'fm'}),setErken:()=>setF({type:'erken'}),
      leaveTypes,dateChips,form:f,onDate:e=>setF({d:e.target.value}),onNote:e=>setF({note:e.target.value}),onStart:e=>setF({start:e.target.value}),
      amtLabel,amtTxt,inc:()=>setF({[key]:Math.min(maxv,(f[key]||0)+stepv)}),dec:()=>setF({[key]:Math.max(minv,(f[key]||0)-stepv)}),
      isReqAct,ra,pt,lk,isPortal:!!PP&&!MG,isOwner:!PP||!!MG,notPortal:!PP||!!MG,
      preview,saveSheet:()=>this.save(),
      cfgForm:cfF,onCfgUser:e=>{const v=e.target.value;setCf({user:v});this.saveCfg(Object.assign({},this.cfg,{user:v.trim()}));},onCfgUrl:e=>setCf({url:e.target.value}),onCfgTeam:e=>setCf({team:e.target.value}),onCfgSecret:e=>setCf({secret:e.target.value}),onCfgCode:e=>this.onCode(e.target.value),
      cloud:{on:!!cfg.on,tag:!cfg.on?'Kapalı':({connecting:'Bağlanıyor',ok:'Bağlı',pending:'Gönderiliyor',offline:'Çevrimdışı',retry:'Yeniden bağlanıyor',error:'Hata'}[st.sync]||'Bağlı'),tagc:!cfg.on?'tag-neutral':bad?'tag-accent':'tag-outline',tg:tgc(!cfg.on?'tag-neutral':bad?'tag-accent':'tag-outline'),
        info:cfg.on?'Ekip “'+cfg.team+'” · son eşitleme '+(st.lastSync?fdt(st.lastSync):'—')+(pn?' · '+pn+' değişiklik sırada':'')+(st.syncErr&&bad?' · '+st.syncErr:''):'Bağlanınca ekipteki tüm telefonlar aynı veriyi görür ve değişiklikler anında herkese gider. İlk bağlanan cihaz kendi verisini buluta yükler; sonrakiler buluttan indirir.',
        connectLabel:cfg.on?'Yeniden bağlan':'Bağlan',err:!cfg.on&&st.syncErr?st.syncErr:''},
      cloudConnect:()=>this.cloudConnect(),cloudOff:()=>this.cloudOff(),cloudShare:()=>this.shareCode(),
      a2hs:(()=>{const fl=loadJ('turno.a2hs.v1',null),can=!!this.bip;/* 1: kuruldu (kaldırılırsa tarayıcı yeniden kurulabilir der → kart geri gelir), 2: kullanıcı kapattı */
        const on=!!PP&&!PP.preview&&!NA()&&!STANDALONE()&&(fl==null||(fl===1&&can))&&(MG?st.tab==='pano':pt.ok&&pt.tHaftam);
        return {show:on,can,noCan:!can,txt:can?'Tek dokunuşla ana ekranına ekle; uygulama gibi tam ekran açılır.':IOS?'Safari’de alttaki Paylaş simgesine dokun, sonra “Ana Ekrana Ekle”yi seç. Turno uygulama gibi tam ekran açılır.':'Tarayıcı menüsünü (⋮) aç, “Ana ekrana ekle” ya da “Uygulamayı yükle”yi seç. Turno uygulama gibi tam ekran açılır.',go:()=>this.a2hsGo(),close:()=>this.a2hsClose()};})(),
      sec:(()=>{const er=st.mirErr==='rules',old=staff.filter(s=>s.pin&&s.pin.length<20&&!(s.perm&&s.perm.on)).length,yn=staff.filter(s=>s.perm&&s.perm.on).length;
        return {show:!PP&&!!cfg.on,bad:er,ok:!er,tag:er?'Kurallar bekliyor':'Açık',tg:tgc(er?'tag-accent':'tag-outline'),
          txt:er?'Veritabanı kuralları henüz güncellenmedi. Güncellenene kadar yeni personel bağlantısı oluşturulamaz; mevcut düzen çalışmaya devam eder.':'Personel bağlantılarında ekip kodu yok: her personel yalnızca kendi kaydını ve yayınlanmış çizelgeyi görür. Yetkili kullanıcıların ('+yn+' kişi) bağlantısı tam erişimlidir.',
          hasOld:old>0,oldTxt:old+' personelin bağlantısı eski tip. Personel detayından bağlantısını yeniden paylaşın ya da aşağıdan hepsini yenileyin.',
          ask:!!st.rotAsk,noAsk:!st.rotAsk,done:!!st.rotDone,askGo:()=>this.setState({rotAsk:true}),askNo:()=>this.setState({rotAsk:false}),go:()=>this.rotate(),copy:()=>this.copyRules()};})(),
      nt:{needPerm:hasNative&&!perm,noNative:!hasNative,askPerm:()=>{try{Nt.requestNotifications();}catch(e){}},
        items:[['talep','Bekleyen talepler','Her gün 09:30 · onay bekleyen talep varsa'],['yarin','Yarınki vardiya listesi','Her gün 18:00 · lokasyon ve vardiyaya göre'],['izin','Yıllık izin','Çıkış / dönüş akşam 18:00 · yeni hak ediş 7 gün önce'],['dogum','Doğum günleri','Bir gün önce 18:00 ve günü 09:00'],['ekip','Ekip hareketleri','Yeni talep, yetkili onayı, işe giriş / çıkış, son onay bekleyen plan']].map(([k,l,sb])=>({label:l,sub:sb,box:nOn[k]!==false?A:'transparent',kx:nOn[k]!==false?'21px':'3px',go:()=>this.toggleNotif(k)}))},
      backupExport:()=>this.backupExport(),backupImport:()=>this.jsonRef.current&&this.jsonRef.current.click(),
      hello,celebs,hasCelebs:celebs.length>0,birthHint:noBirth?noBirth+' personelin doğum günü girilmemiş. Personel detayında “Düzenle” ile ekleyin.':'',gaps:gaps.slice(0,12),hasGaps:gaps.length>0,gapCount:gaps.length+' vardiya',
      weekCounts:WD.map((d2,i)=>({n:staff.filter(s=>VS[s.id]&&VS[s.id][i]&&VS[s.id][i].type==='work'&&!VS[s.id][i].gor&&(st.loc==='all'||VS[s.id][i].loc===st.loc)).length})),
      isTalepTab:st.tab==='talep',isMore:st.tab==='more',isSub:['rapor','import','ayar','notlar'].includes(st.tab),isNotlar:st.tab==='notlar',goNotlar:go('notlar'),nt,goMore:go('more'),goTalep:go('talep'),pendN:pendingN,hasPend:pendingN>0,
      dq:(()=>{const L=this._DQ||[];return {n:L.length,ok:!L.length,has:L.length>0,txt:L.length?L.length+' hatalı kayıt. Hesaplamalarda zaten yok sayılıyor; düzelt deyince kalıcı olarak temizlenir.':'Tüm kayıtlar tutarlı. Son tarama: '+fd(TODAY),list:L.slice(0,40).map(x=>({name:x.name,text:x.text,tag:x.fixable?'Silinecek':'Elle düzeltin',open:()=>this.setState({tab:'personel',staffId:x.sid})})),more:L.length>40?'+'+(L.length-40)+' kayıt daha':'',hasMore:L.length>40,fixAll:()=>{if(!this.guard('plan'))return;const n=L.filter(x=>x.fixable).length;if(!n)return;this.commit(d=>dataFix(d,dataCheck(d)),n+' hatalı kayıt temizlendi');}};})(),
      kadro:Object.keys(LOC).map(L=>({name:LOC[L].n,v:MIN[L],dec:()=>this.setMin(L,-1),inc:()=>this.setMin(L,1)})),
      themeOpts:[['auto','Otomatik'],['light','Açık'],['dark','Koyu']].map(([k,l])=>Object.assign({label:l,go:()=>this.saveCfg(Object.assign({},this.cfg,{theme:k}))},seg(th===k))),
      searchOpen:st.search!=null,searchQ:st.search||'',openSearch:()=>this.setState({search:''}),closeSearch:()=>this.setState({search:null}),onSearch:e=>this.setState({search:e.target.value}),
      sStaff,sDays,hasS:sStaff.length>0,hasD:sDays.length>0,noAlerts:!alerts.length,sNone:!!sq&&!sStaff.length&&!sDays.length,sEmpty:!sq,
      appInfo:'Turno '+APP_VER+' · '+all.length+' personel kaydı · '+Object.keys(db.weeks).length+' hafta',
      isTrueOwner:!PP,isMgr:!!MG,mgMe:!!MG&&pt.ok&&!!pt.hero,mgPano:!!MG&&pt.ok&&!!pt.hero&&st.tab==='pano'&&!cur,canBal:can('bal'),canDet:can('bal')&&!!st.det,canRep:can('rep'),canPlan:can('plan'),mgExit:()=>this.portalExit(),
      mgInfo:MG?'Yetkili kullanıcı · '+(MG.locs||[]).map(L=>LOC[L].s).join(', '):'',
      mailUI:{to:(db.meta||{}).mail||OWNER_MAIL,on:(db.meta||{}).mailOn!==false,tag:(db.meta||{}).mailOn!==false?'Açık':'Kapalı',tg:tgc((db.meta||{}).mailOn!==false?'tag-accent':'tag-neutral'),
        onTo:e=>{const v=e.target.value.trim();this.commit(d=>{d.meta=Object.assign({},d.meta,{mail:v});return d;});},
        toggle:()=>this.commit(d=>{d.meta=Object.assign({},d.meta,{mailOn:(d.meta||{}).mailOn===false});return d;}),
        test:async()=>{const ok=await this.sendMail('Test maili','Turno mail bildirimleri çalışıyor. İlk mailde FormSubmit’ten gelen "Activate Form" linkine bir kez tıklamanız gerekir.',true);this.flash(ok?'Gönderildi · gelen kutunuzu kontrol edin':'Gönderilemedi · internet bağlantısını kontrol edin');}},
      yt:(()=>{if(!cur||PP)return {};const p=Object.assign({on:false,locs:[cur.home]},cur.perm||{});
        return {on:!!p.on,tag:p.on?'Yetkili':'Personel',tg:tgc(p.on?'tag-accent':'tag-neutral'),toggleLabel:p.on?'Yetkiyi kaldır':'Yetkili kullanıcı yap',
          toggle:()=>this.setPerm(cur.id,x=>Object.assign(x,{on:!x.on},x.on?{}:{req:x.req!==false,plan:x.plan!==false,submit:x.submit!==false,hire:x.hire!==false,exit:x.exit!==false,rec:x.rec!==false,rep:x.rep!==false,bal:x.bal!==false})),
          locs:Object.keys(LOC).map(L=>Object.assign({label:LOC[L].s,go:()=>this.setPerm(cur.id,x=>{const s=new Set(x.locs||[]);s.has(L)?s.delete(L):s.add(L);x.locs=[...s];return x;})},seg((p.locs||[]).includes(L)))),
          perms:PERMS.map(([k,l])=>({label:l,on:!!p[k],mk:p[k]?'var(--ol)':'var(--chip2)',kx:p[k]?'21px':'3px',go:()=>this.setPerm(cur.id,x=>Object.assign(x,{[k]:!x[k]}))})),
          linkHint:cur.pin?'Yetki, '+cur.name.split(' ')[0]+'’in mevcut personel linkine eklenir; yeni link gerekmez.':'Önce yukarıdan personel bağlantısı oluşturup '+cur.name.split(' ')[0]+'’e gönderin.'};})()
    };
    if(MG){const gw=(k,fn,sid)=>(...a)=>{if(this.guard(k,typeof sid==='function'?sid():sid))return fn&&fn(...a);};const O=OUT;
      ['copyPrev','clearPlan','startPlan','pickFile'].forEach(k=>O[k]=gw('plan',O[k]));
      O.openNew=gw('hire',O.openNew);
      ['openManual','openLeave','openCarry','openStart'].forEach(k=>O[k]=gw('rec',O[k],()=>cur&&cur.id));
      O.openWeekEdit=gw('plan',O.openWeekEdit,()=>cur&&cur.id);
      O.goRapor=gw('rep',O.goRapor);O.openReport=gw('rep',O.openReport);
      O.goAyar=()=>{};O.goImport=gw('plan',O.goImport);
      if(V.kind==='plan'||isPlan)O.planInfo=Object.assign({},O.planInfo,{pubLabel:V.pub?'Yayında':V.W&&V.W.sub?'Son onay bekleniyor · '+V.W.sub.by:'Son onaya gönder'});}
    else if(!PP&&V.W&&V.W.sub&&!V.pub)OUT.planInfo=Object.assign({},OUT.planInfo,{pubLabel:'Onayla ve yayınla · '+V.W.sub.by+' hazırladı'});
    return OUT;
  }
}

