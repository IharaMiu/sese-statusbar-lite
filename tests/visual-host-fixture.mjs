export const fakeModules = {
  'story-floor-store': `export const getCurrentStoryChatKey=()=>globalThis.__visualFixture.chatKey;
    export const isStoryStorageReady=()=>globalThis.__visualFixture.ready;
    export const writeStoryFeature=(k,v)=>writeStoryFeatures({[k]:v});
    export const readStoryFeature=(k,f)=>structuredClone(globalThis.__visualFixture.features[k]??f);
    export const writeStoryFeatures=async(updates)=>{const f=globalThis.__visualFixture;f.writes.push(structuredClone(updates));if(f.persistWait)await f.persistWait;if(!f.persistOk)return false;Object.assign(f.features,structuredClone(updates));return true;};`,
  'wardrobe-store': `const locks=new Map();export const WARDROBE_PROFILES_STORY_KEY='wardrobe.profiles';
    export const setWardrobeProfileAuthority=()=>{};
    export const normalizeWardrobeState=s=>s;
    export const wardrobeStore={load:()=>{const f=globalThis.__visualFixture;return structuredClone({...f.wardrobe,actorProfiles:f.features['wardrobe.profiles']??f.wardrobe.actorProfiles});},adoptExternal:s=>{globalThis.__visualFixture.wardrobe=structuredClone(s);}};
    export async function withWardrobeMutationLock(k,fn){const prev=locks.get(k)||Promise.resolve();let release;const next=new Promise(r=>release=r);locks.set(k,next);await prev;try{return await fn();}finally{release();if(locks.get(k)===next)locks.delete(k);}}`,
  'worldbook-projection-events': `export const requestWorldbookProjection=(id)=>globalThis.__visualFixture.projections.push(id);`,
  'worldbook-projection-runtime': `export const requestExternalWorldbookProjectionAsync=async(id)=>{globalThis.__visualFixture.projections.push(id);return true;};
    export const registerExternalWorldbookProjection=()=>true;`,
  'env': `export const sillyTavernContext=()=>globalThis.__visualFixture.context;
    export const getToastr=()=>null;
    export const getTavernHelper=()=>globalThis.__visualFixture.helper;
    export const makeGenerationId=()=> 'visual-test';export const stopGenerationById=id=>globalThis.__visualFixture.stopped.push(id);`,
  'refill-mode': `export const isRefillMode=()=>globalThis.__visualFixture.refill;`,
  'wb-position': `export const dsCachePos=x=>x;export const registerManagedWbEntry=()=>{};`,
  'constants': `export const STANDARD_RECURSION={prevent_incoming:true,prevent_outgoing:true,delay_until:null};`,
  'api-config': `export const getCustomApiConfig=()=>undefined;export const validateCustomApiConfig=()=>null;`,
  'ai-activity': `export const beginAiActivity=()=>({end(){globalThis.__visualFixture.activityEnded++}});`,
  'chat-context': `export const getCleanChatHistory=()=>globalThis.__visualFixture.context.chat.map(x=>x.mes).join(String.fromCharCode(10));`,
  'map-system': `export const getCleanChatHistory=()=>globalThis.__visualFixture.context.chat.map(x=>x.mes).join(String.fromCharCode(10));`,
  'context-strip': `export const stripWithContextConfig=x=>x;`,
  'data-manager': `export const getCellByHeader=(table,row,column)=>globalThis.__visualFixture.cells[column]||'';
    export const findRowByColumn=()=>-1;`,
  'runtime': `export const buildPortraitIntimateSummary=()=>'';
    export const getPortraitIntimateTags=()=>[];`,
  'birthday': `export const readCharAgeText=()=> '25';`,
  'calendar-core': `export const getTodayDateKey=()=> '2026-11-01';`,
};
