const assert=require('node:assert/strict'), vm=require('node:vm'), fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8');
const ids=new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));
class El{
 constructor(id){this.id=id;this.style={};this.children=[];this.handlers={};this.value='';this.textContent='';this.clientWidth=350;this.scrollWidth=100;this.className='';this.classList={add:(...x)=>x.forEach(k=>this._s.add(k)),remove:(...x)=>x.forEach(k=>this._s.delete(k)),contains:(x)=>this._s.has(x),toggle:(x,v)=>{v===undefined?v=!this._s.has(x):v;v?this._s.add(x):this._s.delete(x)}};this._s=new Set();}
 addEventListener(name,fn){(this.handlers[name]||=[]).push(fn)} appendChild(el){this.children.push(el);return el} append(...x){this.children.push(...x)} replaceChildren(...x){this.children=x} setAttribute(k,v){this[k]=v} getAttribute(k){return this[k]} querySelector(){return new El()} querySelectorAll(){return []} focus(){} getBoundingClientRect(){return {width:350,left:0,right:350,top:0,bottom:400}} 
}
const dom=Object.fromEntries([...ids].map(id=>[id,new El(id)]));
const local=new Map(),storage={getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,v)};
const document={getElementById:id=>dom[id]||null,body:new El('body'),documentElement:new El(),createElement:()=>new El(),addEventListener(){},querySelectorAll(){return []},querySelector(){return new El()},visibilityState:'visible'};
const context={console,document,localStorage:storage,window:null,navigator:{onLine:false},location:{protocol:'http:',href:'http://test.local'},getComputedStyle:()=>({fontSize:'40px',paddingLeft:'0',paddingRight:'0'}),setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},Date,Math,JSON,Number,Array,Object,String,Promise,AbortController,TextEncoder,Uint8Array,confirm:()=>true,addEventListener(){},crypto:require('node:crypto').webcrypto,fetch:async()=>{throw new Error('test network not configured')},EventSource:class{addEventListener(){}close(){}}};
context.window=context;vm.createContext(context);
let code=html.split('<script>').pop().split('</script>')[0];
code=code.replace(/\}\)\(\);\s*$/,`globalThis.test={
 fresh,normalize,applyEvent,rebuild,rolloverAt,commitParent,resolveHomework,action,canParent,cleanState,signIn,syncCycle,readSecure,showLogin,clearParent,secureParentGate,submitLocalPin,showLocalPin,lockOnLeave,beginAnonymous,refreshPair,showPair,refreshPairAdmin,changeApproval,
 allowSetup(){pinSetupAllowed=true;},getUnlocked(){return parentUnlocked;},
 setState(v){S=v;S.applied=S.applied||{};S.pendingHomework=S.pendingHomework||{};},
 getState(){return S;},setDoc(v){secureDoc=v;stateEtag='etag';},
 setAuth(v){baseAuth=v;},setParent(v){parentAuth=v;},setLegacy(v){sync.code=v;},setSecureDoc(v){secureDoc=v;},setStateEtag(v){stateEtag=v;},getAuth(){return {baseAuth,parentAuth};},setNetLive(){lastLive=Date.now();netState='live';},
 getQueue(){return queue;},setQueue(v){queue=v;},getNet(){return netState;}
 };})();`);
vm.runInContext(code,context,{filename:'index-inline.js'});
const t=context.test;context.navigator.onLine=true;assert.ok(t);assert.equal(dom.ver.textContent,'V3.14');
const now=Date.now(),a=t.fresh();a.kids[0].dayLeft=30*60000;a.kids[0].tot.dayLeft=30*60000;a.kids[0].factor=1;
function e(kind,at,options={}){return {kind,kid:0,at,localAt:at,device:'test',runId:'',duration:0,offline:false,...options}}
t.setState(structuredClone(a));t.applyEvent(e('screenStart',now),'start');t.applyEvent(e('screenStop',now+60000,{runId:'start'}),'stop');assert.equal(t.getState().kids[0].dayLeft,29*60000);
t.applyEvent(e('screenStop',now+60000,{runId:'start'}),'stop');assert.equal(t.getState().kids[0].dayLeft,29*60000,'dedupe');
t.applyEvent(e('hwStart',now+60000),'hstart');t.applyEvent(e('hwStop',now+121000,{runId:'hstart'}),'hstop');assert.equal(t.getState().kids[0].devoirs,61000,'online credit uses server time');
t.setState(structuredClone(a));t.applyEvent(e('hwStart',now,{offline:true}),'o-start');t.applyEvent(e('hwStop',now+120000,{offline:true,runId:'o-start'}),'o-stop');assert.equal(t.getState().kids[0].devoirs,0);assert.equal(t.getState().pendingHomework['o-stop'].duration,120000);
t.setState(structuredClone(a));t.applyEvent(e('hwStart',now,{localAt:now-86400000}),'bad-start');t.applyEvent(e('hwStop',now+1000,{runId:'bad-start',localAt:now+86400000}),'bad-stop');assert.equal(t.getState().kids[0].devoirs,1000,'claimed clock cannot inflate online credit');
t.setState(structuredClone(a));t.setAuth({uid:'child',role:'child',refreshToken:'test'});t.setNetLive();t.setDoc({state:a,events:{}});assert.equal(t.commitParent(()=>t.getState().kids[0].bonus=999999),false);assert.equal(t.getState().kids[0].bonus,0);
t.setState(structuredClone(a));t.applyEvent(e('hwStart',now),'hstart');t.applyEvent(e('hwStop',now+120000,{runId:'hstart',offline:true}),'hstop');assert.equal(t.getState().kids[0].devoirs,0);assert.equal(t.getState().pendingHomework.hstop.duration,120000);
t.setState(structuredClone(a));t.applyEvent(e('screenStart',now),'sstart');t.applyEvent(e('screenStop',now+60000,{runId:'wrong'}),'wrong');assert.ok(t.getState().kids[0].running);
t.setState(structuredClone(a));t.applyEvent(e('forgot',now,{duration:120000}),'forgot');assert.equal(t.getState().kids[0].dayLeft,28*60000);
t.setDoc({state:a,events:{first:e('hwStart',now),second:e('hwStop',now+60000,{runId:'first'})}});t.setQueue([]);t.rebuild();assert.equal(t.getState().kids[0].devoirs,60000);
t.rebuild();assert.equal(t.getState().kids[0].devoirs,60000,'repeat read does not double credit');
t.setDoc({state:a,events:{}});t.setQueue([{id:'qstart',event:e('hwStart',now,{offline:true})},{id:'qstop',event:e('hwStop',now+60000,{offline:true,runId:'qstart'})}]);t.rebuild();assert.equal(t.getState().kids[0].devoirs,0);assert.ok(t.getState().pendingHomework.qstop);
let migrated=t.normalize({...structuredClone(a),pin:'1234'});assert.ok(!('pin' in migrated));
console.log('PASS: startup, migration sans PIN, chronos, idempotence, droits parent, temps serveur, devoirs hors ligne, oubli, file locale.');

const networkTest=(async()=>{
 let legacy={...structuredClone(a),pin:'9999'},dbState=null,events={},etag=0,clock=now;
 const response=(status,data,tag)=>({ok:status<300,status,json:async()=>structuredClone(data),headers:{get:()=>tag}});
 context.fetch=async (url,opts={})=>{
  const u=new URL(url),p=u.pathname,m=opts.method||'GET',parent=u.searchParams.get('auth')==='parent-token';
  if(u.host==='identitytoolkit.googleapis.com'){
   const data=JSON.parse(opts.body),role=data.email.includes('parent')?'parent':'child';
   return response(200,{localId:role,idToken:role+'-token',refreshToken:role+'-refresh',expiresIn:'3600'});
  }
  if(p==='/tempsEcranParentAccess.json')return response(parent?200:403,null);
  if(p==='/tempsEcranPairRequests.json'||p==='/tempsEcranApprovedDevices.json')return response(parent?200:403,null);
  if(p==='/legacy-key.json')return response(parent?200:403,legacy);
  if(p==='/tempsEcranSecureV1.json')return response(200,{state:dbState,events});
  if(p==='/tempsEcranSecureV1/state.json'){
   if(m==='PUT'){if(!parent)return response(403,null);if(opts.headers['If-Match']!==String(etag))return response(412,null);dbState=JSON.parse(opts.body);etag++;}
   return response(200,dbState,String(etag));
  }
  if(p==='/tempsEcranSecureV1/events.json'){
   if(m==='PATCH'){for(let id of Object.keys(JSON.parse(opts.body)))delete events[id];}
   return response(200,events);
  }
  if(p.startsWith('/tempsEcranSecureV1/events/')){
   const id=p.split('/').pop().replace('.json','');
   if(m==='PUT'){if(events[id])return response(403,null);events[id]=JSON.parse(opts.body);events[id].at=++clock;}
   return response(200,events[id]||null);
  }
  throw new Error('Unmocked URL '+p);
 };
 const par=await t.signIn('parent@test.example','test');assert.equal(par.role,'parent');
 t.setAuth(par);t.setParent(null);t.setLegacy('legacy-key');t.setSecureDoc(null);t.setQueue([]);
 await t.syncCycle();assert.ok(dbState);assert.ok(!('pin' in dbState));assert.equal(t.getState().kids[0].name,a.kids[0].name);
 const child=await t.signIn('child@test.example','test');assert.equal(child.role,'child');
 t.setAuth(child);await t.syncCycle();assert.equal(t.canParent(),false);
 const start=Date.now()-120000,stop=start+60000;
 t.setQueue([{id:'offline-start',event:e('hwStart',start,{offline:true})},{id:'offline-stop',event:e('hwStop',stop,{offline:true,runId:'offline-start'})}]);
 await t.syncCycle();assert.equal(t.getQueue().length,0);assert.equal(t.getState().kids[0].devoirs,0);assert.ok(t.getState().pendingHomework['offline-stop']);
 t.setParent(par);await t.syncCycle();assert.equal(t.canParent(),true);
 t.resolveHomework('offline-stop',true);
 // Await the asynchronous write, refresh, and subsequent sync cycle.
 for(let i=0;i<30;i++)await new Promise(r=>setImmediate(r));
 assert.equal(dbState.kids[0].devoirs,60000,'parent approval credits the exact offline duration');
 assert.ok(!dbState.pendingHomework['offline-stop']);assert.ok(dbState.applied['offline-stop']);
 t.clearParent();assert.equal(t.getAuth().parentAuth,null);assert.equal(t.getAuth().baseAuth.role,'child');
 console.log('PASS: mocked Firebase login, legacy migration, offline upload/approval, snapshot, temporary parent logout.');
})().catch(e=>{console.error(e);process.exitCode=1;});

const pinTest=(async()=>{
 await networkTest;
 const parent={uid:'parent-pin',role:'parent',idToken:'parent-token',refreshToken:'parent-refresh',expires:Date.now()+3600000};
 t.setParent(null);t.setAuth(parent);t.setNetLive();
 assert.equal(t.canParent(),false,'remembered parent locked on startup');
 t.secureParentGate();assert.equal(dom.authTitle.textContent,'Vérification du compte parent');
 t.allowSetup();t.showLocalPin('setup');dom.localPinInput.value='7391';dom.localPinConfirm.value='7391';await t.submitLocalPin();
 assert.equal(t.getUnlocked(),true);assert.equal(t.canParent(),true);
 const stored=local.get('tempsEcran_local_pin_v1');assert.ok(stored);assert.ok(!stored.includes('7391'),'no plaintext PIN');
 t.clearParent();assert.equal(t.canParent(),false);t.secureParentGate();
 assert.ok(dom.localPinModal.classList.contains('open'));assert.equal(dom.localPinTitle.textContent,'Code parent');
 dom.localPinInput.value='1111';await t.submitLocalPin();assert.equal(t.canParent(),false);
 dom.localPinInput.value='7391';await t.submitLocalPin();assert.equal(t.canParent(),true);
 t.lockOnLeave();assert.equal(t.canParent(),false,'background relocks');
 t.secureParentGate();for(let i=0;i<5;i++){dom.localPinInput.value='0000';await t.submitLocalPin();}
 dom.localPinInput.value='7391';await t.submitLocalPin();assert.equal(t.canParent(),false,'throttle blocks further attempts');
 console.log('PASS: setup, hashed local PIN, wrong/right PIN, lock on close and background, throttling.');
})().catch(e=>{console.error(e);process.exitCode=1;});

;(async()=>{
 await pinTest;
 let dbState={...structuredClone(a),schema:1,rev:1,applied:{},pendingHomework:{}},events={},requests={},approved={},calls=[];
 const response=(status,data,tag)=>({ok:status<300,status,json:async()=>structuredClone(data),headers:{get:()=>tag}});
 const anonUid='anonymous-device-test';
 context.fetch=async (url,opts={})=>{
  const u=new URL(url),p=u.pathname,m=opts.method||'GET',token=u.searchParams.get('auth');
  const parent=token==='parent-token',anon=token==='anon-token';
  calls.push(p);
  if(p.endsWith('accounts:signUp'))return response(200,{localId:anonUid,idToken:'anon-token',refreshToken:'anon-refresh',expiresIn:'3600'});
  if(p==='/tempsEcranPairRequests.json')return response(parent?200:403,requests);
  if(p==='/tempsEcranApprovedDevices.json')return response(parent?200:403,approved);
  if(p.startsWith('/tempsEcranPairRequests/')){
   let uid=p.split('/').pop().replace('.json','');
   if(m==='PUT'){if(!anon||uid!==anonUid||approved[uid])return response(403,null);requests[uid]={...JSON.parse(opts.body),at:Date.now()};}
   if(m==='DELETE'){if(!parent)return response(403,null);delete requests[uid];return response(200,null);}
   return response(parent||anon&&uid===anonUid?200:403,requests[uid]||null);
  }
  if(p.startsWith('/tempsEcranApprovedDevices/')){
   let uid=p.split('/').pop().replace('.json','');
   if(m==='PUT'){if(!parent||!requests[uid])return response(403,null);approved[uid]={...JSON.parse(opts.body),at:Date.now()};}
   if(m==='DELETE'){if(!parent)return response(403,null);delete approved[uid];return response(200,null);}
   return response(parent||anon&&uid===anonUid?200:403,approved[uid]||null);
  }
  if(p.startsWith('/tempsEcranSecureV1')){
   if(!parent&&!(anon&&approved[anonUid]?.active))return response(403,null);
   if(p==='/tempsEcranSecureV1/state.json')return response(200,dbState,'etag');
   if(p==='/tempsEcranSecureV1/events.json')return response(200,events);
   if(p.startsWith('/tempsEcranSecureV1/events/')){
    let id=p.split('/').pop().replace('.json','');
    if(m==='PUT')events[id]={...JSON.parse(opts.body),at:Date.now()};
    return response(200,events[id]||null);
   }
  }
  throw new Error('Unmocked '+p);
 };
 const par={uid:'parent-pin',role:'parent',idToken:'parent-token',refreshToken:'parent-refresh',expires:Date.now()+3600000};
 t.clearParent();t.setParent(null);t.setAuth(par);let n=calls.length;await t.beginAnonymous();
 assert.equal(calls.length,n,'adult session left untouched');assert.equal(t.getAuth().baseAuth.uid,'parent-pin');
 t.setAuth(null);t.setSecureDoc(null);t.setQueue([]);
 await t.beginAnonymous();assert.equal(t.getAuth().baseAuth.anonymous,true);assert.equal(t.getAuth().baseAuth.approved,false);
 assert.match(requests[anonUid].code,/^[0-9]{6}$/);assert.equal(dom.pairCode.textContent,requests[anonUid].code);
 assert.ok(!calls.includes('/tempsEcranSecureV1/state.json'),'no read attempt before approval');
 t.action('screenStart',0);assert.equal(t.getQueue().length,0);
 t.setParent(par);t.setNetLive();dom.parentModal.classList.add('open');await t.refreshPairAdmin();
 await t.changeApproval(anonUid,requests[anonUid],true);assert.equal(approved[anonUid].active,true);assert.ok(!requests[anonUid]);
 t.clearParent();t.showPair();await t.refreshPair(false);
 for(let i=0;i<30;i++)await new Promise(r=>setImmediate(r));
 assert.equal(t.getAuth().baseAuth.approved,true);assert.equal(t.getAuth().baseAuth.role,'child');assert.ok(calls.includes('/tempsEcranSecureV1/state.json'));
 t.setParent(par);t.setNetLive();dom.parentModal.classList.add('open');await t.changeApproval(anonUid,approved[anonUid],false);assert.ok(!approved[anonUid]);
 t.clearParent();await t.syncCycle();for(let i=0;i<30;i++)await new Promise(r=>setImmediate(r));
 assert.equal(t.getAuth().baseAuth.approved,false);
 console.log('PASS: anonymous signup, no family read before approval, parent pairing, child sync, revocation, adult session unchanged.');
})().catch(e=>{console.error(e);process.exitCode=1;});
