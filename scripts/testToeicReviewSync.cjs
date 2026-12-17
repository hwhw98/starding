const {createReviewState}=require('../public/toeic-review-sync.js');
const assert=require('node:assert/strict');
class Storage{constructor(){this.m=new Map()}getItem(k){return this.m.has(k)?this.m.get(k):null}setItem(k,v){this.m.set(k,v)}}
const db=new Map(),keyOf=x=>JSON.stringify([x.word,x.d,x.p,x.kind,x.sentence]);
const word=w=>({word:w,d:0,p:0,kind:'passage',sentence:'Example with '+w+'.',createdAt:Date.now()});
const remote={async apply(user,ops){let table=db.get(user)||new Map();db.set(user,table);for(const op of ops){let key=keyOf(op.item);if(op.type==='import'&&table.has(key))continue;table.set(key,{item:op.item,deleted:op.type==='delete'})}},async load(user){return [...(db.get(user)||new Map()).values()].filter(x=>!x.deleted).map(x=>x.item)}};
const seen=[];
function device(storage,customRemote=remote){return createReviewState({storage,remote:customRemote,normalize:x=>x&&typeof x.word==='string'?x:null,keyOf,onItems(){},onStatus(s){seen.push(s.code)},requestLater(){}})}
function list(c){return c.current().map(x=>x.word).sort()}
(async()=>{
 const a=new Storage(),b=new Storage();a.setItem('reading14review_v1',JSON.stringify([word('monument')]));b.setItem('reading14review_v1',JSON.stringify([word('unduly')]));
 const pc=device(a),mobile=device(b);
 pc.setIdentity('same');await pc.sync();mobile.setIdentity('same');await mobile.sync();await pc.sync();
 assert.deepEqual(list(pc),['monument','unduly']);assert.deepEqual(list(mobile),['monument','unduly']);
 pc.refreshLocal();pc.replace(pc.current().filter(x=>x.word!=='monument'));await pc.sync();await mobile.sync();
 assert.deepEqual(list(mobile),['unduly']);
 const old=new Storage();old.setItem('reading14review_v1',JSON.stringify([word('monument')]));
 const stale=device(old);stale.setIdentity('same');await stale.sync();assert.deepEqual(list(stale),['unduly']);
 // Offline add must survive reload and later sync.
 const failing={...remote,apply:async()=>{throw Error('offline')}};
 const offline=device(b,failing);offline.setIdentity('same');offline.replace([...offline.current(),word('appeals')]);await offline.sync();
 assert.ok(seen.includes('error'));const reopened=device(b);reopened.setIdentity('same');await reopened.sync();await pc.sync();
 assert.deepEqual(list(pc),['appeals','unduly']);
 // Switch user: don't migrate previous user's account list.
 reopened.setIdentity('other');await reopened.sync();assert.deepEqual(list(reopened),[]);reopened.setIdentity(null);assert.deepEqual(list(reopened),[]);
 reopened.setIdentity('same');await reopened.sync();assert.deepEqual(list(reopened),['appeals','unduly']);
 // A newer mutation during an in-flight save isn't erased by the prior response.
 let resolveApply,started=false;const remoteDelayed={...remote,apply:async(u,ops)=>{if(!started){started=true;await new Promise(r=>resolveApply=r)}return remote.apply(u,ops)}};
 const c=device(new Storage(),remoteDelayed);c.setIdentity('same');await c.sync();c.replace([...c.current(),word('booking')]);const p=c.sync();await Promise.resolve();c.replace(c.current().filter(x=>x.word!=='booking'));resolveApply();await p;await pc.sync();assert.deepEqual(list(pc),['appeals','unduly']);
 console.log('PASS: cross-device merge, deletion, stale import, offline retry, account isolation, in-flight mutation');
})().catch(e=>{console.error(e);process.exitCode=1});
