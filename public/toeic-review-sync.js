/* Account-scoped offline cache and per-item outbox. No credentials are stored here. */
(function(root){
  'use strict';
  const BASE='reading14review_v1', OWNER=BASE+':legacy-owner', GUEST=BASE+':guest-v2';
  const CHANNEL='allcerty-toeic-review-v1';
  function createReviewState({storage,remote,normalize,keyOf,onItems,onStatus,requestLater}){
    let uid=null,identityKnown=false,epoch=0,running=false,queued=false;
    let state={items:[],pending:{}},storageOK=true;
    const id=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
    const accountKey=u=>BASE+':account:'+u;
    function get(k,fallback){try{return JSON.parse(storage.getItem(k)||'null')??fallback}catch{return fallback}}
    function put(k,value){try{const json=JSON.stringify(value);storage.setItem(k,json);if(storage.getItem(k)!==json)throw Error('write failed');return true}catch{return false}}
    function normalizeItems(items){
      const map=new Map();
      for(const raw of Array.isArray(items)?items:[]){
        const item=normalize(raw);if(item)map.set(keyOf(item),item);
      }
      return [...map.values()];
    }
    function readAccount(user){
      const saved=get(accountKey(user),{}),pending={};
      for(const op of Object.values(saved?.pending||{})){
        const item=normalize(op?.item);
        if(item&&['import','save','delete'].includes(op.type)&&typeof op.id==='string')
          pending[keyOf(item)]={id:op.id,type:op.type,item};
      }
      return {items:normalizeItems(saved?.items),pending};
    }
    function guestKey(){return get(OWNER,null)?GUEST:BASE}
    function readGuest(){return {items:normalizeItems(get(guestKey(),[])),pending:{}}}
    function persist(){
      storageOK=uid?put(accountKey(uid),state):put(guestKey(),state.items);
      return storageOK;
    }
    function publish(){onItems(state.items.slice(),storageOK)}
    function status(code,error=''){onStatus({code,error,authenticated:!!uid,pending:Object.keys(state.pending).length,storageOK})}
    function pending(type,item){state.pending[keyOf(item)]={id:id(),type,item}}
    function mergeItems(base,ops){
      const map=new Map(base.map(x=>[keyOf(x),x]));
      for(const op of Object.values(ops)){
        const k=keyOf(op.item);
        if(op.type==='delete')map.delete(k);else map.set(k,op.item);
      }
      return [...map.values()];
    }
    function migrateGuest(){
      // The pre-sync list belongs to the first account that signs in on this device.
      // Never transfer an account's cache into another account.
      const owner=get(OWNER,null);
      const old=owner?[]:normalizeItems(get(BASE,[]));
      const guest=normalizeItems(get(GUEST,[]));
      const existing=new Set(state.items.map(keyOf));
      for(const x of [...old,...guest]){
        const k=keyOf(x);
        if(!existing.has(k)&&!state.pending[k]){pending('import',x);existing.add(k);state.items.push(x)}
      }
      // Keep the original list as a backup, and claim it only after the outbox is durable.
      if(persist()){
        if(!owner)put(OWNER,uid);
        if(guest.length)put(GUEST,[]);
      }
    }
    function setIdentity(user){
      user=typeof user==='string'&&user?user:null;
      if(identityKnown&&uid===user){if(uid)requestLater();return}
      const first=!identityKnown,priorStorageOK=storageOK;
      identityKnown=true;epoch++;uid=user;
      if(uid){
        const before=state.items;
        state=readAccount(uid);
        migrateGuest();
        // If local storage was blocked during the initial guest session, preserve in-memory items.
        if(first&&!priorStorageOK){
          const keys=new Set(state.items.map(keyOf));
          for(const x of before)if(!keys.has(keyOf(x))){pending('import',x);state.items.push(x);keys.add(keyOf(x))}
          persist();
        }
        status('syncing');publish();requestLater();
      }else{state=readGuest();status('guest');publish()}
    }
    function refreshLocal(){
      if(storageOK)state=uid?readAccount(uid):readGuest();
      return state.items.slice();
    }
    function replace(items){
      const next=normalizeItems(items);
      if(uid){
        const previous=new Map(state.items.map(x=>[keyOf(x),x]));
        const incoming=new Map(next.map(x=>[keyOf(x),x]));
        for(const [k,x] of incoming)if(!previous.has(k))pending('save',x);
        for(const [k,x] of previous)if(!incoming.has(k))pending('delete',x);
      }
      state.items=next;const ok=persist();
      if(uid){status('pending');requestLater()}
      else status(identityKnown?'guest':'connecting');
      return ok;
    }
    async function sync(){
      if(!uid)return;
      if(running){queued=true;return}
      running=true;
      const user=uid,generation=epoch;
      const current=()=>epoch===generation&&uid===user;
      status('syncing');
      try{
        // Send operations, never replace the entire remote list.
        // A mutation made while a request is in flight retains a newer outbox id.
        for(;;){
          const entries=Object.entries(state.pending).slice(0,100);
          if(!entries.length||!current())break;
          await remote.apply(user,entries.map(([,op])=>op));
          if(!current())return;
          for(const [k,op] of entries)if(state.pending[k]?.id===op.id)delete state.pending[k];
          persist();
        }
        if(!current())return;
        const items=normalizeItems(await remote.load(user));
        if(!current())return;
        state.items=mergeItems(items,state.pending);
        persist();publish();status(Object.keys(state.pending).length?'pending':'synced');
      }catch(error){
        if(current()){status('error',error?.code||error?.message||'sync failed');publish()}
      }finally{
        running=false;
        if(queued){queued=false;requestLater()}
      }
    }
    function storageChanged(k){
      if(k!== (uid?accountKey(uid):guestKey()))return;
      if(storageOK){refreshLocal();publish();if(uid&&Object.keys(state.pending).length)requestLater()}
    }
    state=readGuest();status('connecting');
    return {setIdentity,refreshLocal,replace,sync,storageChanged,current:()=>state.items.slice(),connectionError:()=>status(identityKnown&&uid?'error':'unavailable'),get storageOK(){return storageOK}};
  }

  function connect(options){
    const iframe=document.createElement('iframe');
    iframe.hidden=true;iframe.referrerPolicy='same-origin';iframe.title='복습 계정 연결';iframe.setAttribute('aria-hidden','true');
    const calls=new Map();
    let counter=0,timer=null,connected=false;
    function message(method,userId,ops){
      return new Promise((resolve,reject)=>{
        const id=String(++counter);
        const timeout=setTimeout(()=>{calls.delete(id);reject(Error('연결 시간이 초과됐어요.'))},25000);
        calls.set(id,{resolve,reject,timeout});
        iframe.contentWindow.postMessage({channel:CHANNEL,type:'request',id,method,userId,ops},location.origin);
      });
    }
    const remote={load:u=>message('load',u),apply:(u,ops)=>message('apply',u,ops)};
    let controller;
    const requestLater=()=>{if(timer===null)timer=setTimeout(()=>{timer=null;controller.sync()},250)};
    let storage;try{storage=window.localStorage}catch{storage={getItem(){throw Error('storage unavailable')},setItem(){throw Error('storage unavailable')}}}
    controller=createReviewState({...options,storage,remote,requestLater});
    window.addEventListener('message',e=>{
      const m=e.data;
      if(e.origin!==location.origin||e.source!==iframe.contentWindow||m?.channel!==CHANNEL)return;
      if(m.type==='identity'){connected=true;controller.setIdentity(m.userId)}
      if(m.type==='connection-error')controller.connectionError();
      if(m.type==='response'){
        const call=calls.get(m.id);if(!call)return;
        clearTimeout(call.timeout);calls.delete(m.id);
        if(m.ok)call.resolve(m.data);else call.reject(Object.assign(Error(m.error),{code:m.code}));
      }
    });
    function requestIdentity(){
      iframe.contentWindow?.postMessage({channel:CHANNEL,type:'request',method:'identity'},location.origin);
    }
    iframe.addEventListener('load',requestIdentity);
    iframe.src='/toeic-review-bridge.html?v=2';document.body.appendChild(iframe);
    setTimeout(()=>{if(!connected)controller.connectionError()},12000);
    window.addEventListener('storage',e=>controller.storageChanged(e.key));
    window.addEventListener('online',()=>{requestIdentity();requestLater()});
    window.addEventListener('focus',()=>{requestIdentity();requestLater()});
    document.addEventListener('visibilitychange',()=>{if(!document.hidden){requestIdentity();requestLater()}});
    setInterval(()=>{if(!document.hidden){if(!connected)requestIdentity();requestLater()}},25000);
    controller.refresh=()=>{requestIdentity();requestLater()};
    return controller;
  }
  if(typeof module==='object'&&module.exports)module.exports={createReviewState};
  else root.ToeicReviewSync={connect};
})(typeof globalThis!=='undefined'?globalThis:this);
