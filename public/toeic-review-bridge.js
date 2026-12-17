(function(){
'use strict';
// Public client key only. Account access is enforced by database RLS.
const supabase = window.supabase.createClient("https://rudjuoczjqadasgzogzk.supabase.co", "sb_publishable_EOIgmtPmvtEvTtgiiufqPQ_LNGN6oUT", {
 auth: { persistSession:true, autoRefreshToken:true, detectSessionInUrl:false }
});

const TABLE = 'toeic_review_items';
const CHANNEL = 'allcerty-toeic-review-v1';
const keyOf = x => JSON.stringify([x.word, x.d, x.p ?? null, x.kind, x.sentence]);
async function hashKey(item) {
  const digest = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(keyOf(item)));
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2,'0')).join('');
}
function validItem(x) {
  return x && typeof x.word === 'string' && /^[a-z]+(?:[ '-][a-z]+)*$/.test(x.word) &&
    x.word.length <= 100 && Number.isInteger(x.d) && x.d >= 0 && x.d < 14 &&
    (x.kind === 'group' && x.p == null || x.kind === 'passage' &&
      Number.isInteger(x.p) && x.p >= 0 && x.p < 8) &&
    typeof x.sentence === 'string' && x.sentence.trim() && x.sentence.length <= 3000 &&
    Number.isSafeInteger(x.createdAt) && x.createdAt > 0;
}
async function toRow(userId, op) {
  const x = op.item;
  if (!validItem(x) || !['import','save','delete'].includes(op.type)) throw Error('Invalid review item');
  return {
    user_id: userId, review_id: await hashKey(x), word: x.word,
    day_index: x.d, passage_index: x.p ?? null, kind: x.kind, sentence: x.sentence,
    created_at_ms: x.createdAt, deleted: op.type === 'delete'
  };
}
function fromRow(x) {
  return {word:x.word,d:x.day_index,p:x.passage_index,kind:x.kind,
    sentence:x.sentence,createdAt:Number(x.created_at_ms)};
}
async function loadItems(userId) {
  const result = [];
  // The API has a row limit; page by stable primary-key order.
  for (let start = 0;; start += 500) {
    const { data, error } = await supabase.from(TABLE)
      .select('word,day_index,passage_index,kind,sentence,created_at_ms')
      .eq('user_id',userId).eq('deleted',false).order('review_id').range(start,start+499);
    if (error) throw error;
    result.push(...data.map(fromRow));
    if (data.length < 500) return result;
  }
}
async function applyItems(userId, ops) {
  if (!Array.isArray(ops) || ops.length > 100) throw Error('Invalid review batch');
  const rows = await Promise.all(ops.map(op => toRow(userId,op)));
  const imports = rows.filter((_,i) => ops[i].type === 'import');
  const changes = rows.filter((_,i) => ops[i].type !== 'import');
  // Import is insert-only: a tombstone wins against a stale first-device import.
  if (imports.length) {
    const { error } = await supabase.from(TABLE).upsert(imports,
      {onConflict:'user_id,review_id',ignoreDuplicates:true});
    if (error) throw error;
  }
  if (changes.length) {
    const { error } = await supabase.from(TABLE).upsert(changes,
      {onConflict:'user_id,review_id'});
    if (error) throw error;
  }
}
function startToeicReviewBridge() {
  if (window.parent === window || !document.referrer) return;
  const ref = new URL(document.referrer);
  if (ref.origin !== window.location.origin || ref.pathname !== '/toeic.html') return;
  const send = message => window.parent.postMessage({channel:CHANNEL,...message},window.location.origin);
  const publish = session => send({type:'identity',userId:session?.user?.id || null});
  supabase.auth.onAuthStateChange((_event,session) => publish(session));
  async function readSession() {
    const {data,error} = await supabase.auth.getSession();
    if (error) throw error;
    return data.session;
  }
  window.addEventListener('message',async event => {
    const m = event.data;
    if(event.origin !== window.location.origin || event.source !== window.parent ||
      !m || m.channel !== CHANNEL || m.type !== 'request') return;
    try {
      const session = await readSession();
      if (m.method === 'identity') { publish(session); return; }
      const userId = session?.user?.id;
      if (!userId || m.userId !== userId) throw Error('로그인 상태가 변경됐어요.');
      let data = null;
      if (m.method === 'load') data = await loadItems(userId);
      else if (m.method === 'apply') await applyItems(userId,m.ops);
      else throw Error('Unknown request');
      send({type:'response',id:m.id,ok:true,data});
    } catch(error) {
      send({type:'response',id:m.id,ok:false,code:error?.code||'',error:error?.message||'동기화 실패'});
    }
  });
  readSession().then(publish).catch(() => send({type:'connection-error'}));
}

startToeicReviewBridge();

})();
