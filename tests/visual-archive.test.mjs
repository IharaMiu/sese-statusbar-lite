import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { JSDOM } from 'jsdom';

import { fakeModules } from './visual-host-fixture.mjs';
async function moduleAt(entry) {
  const result = await build({ entryPoints: [entry], bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', plugins: [{ name: 'explicit-host-fixture', setup(b) {
    b.onResolve({ filter: /.*/ }, args => {
      const name = args.path.split('/').at(-1).replace(/\.ts$/, '');
      return Object.hasOwn(fakeModules, name) ? { path: name, namespace: 'fixture' } : undefined;
    });
    b.onLoad({ filter: /.*/, namespace: 'fixture' }, args => ({ contents: fakeModules[args.path], loader: 'js' }));
  } }] });
  return import('data:text/javascript;base64,' + Buffer.from(result.outputFiles[0].text).toString('base64'));
}
const model = await moduleAt('src/visual/model.ts');
const service = await moduleAt('src/visual/service.ts');
const ai = await moduleAt('src/visual/ai.ts');
const projection = await moduleAt('src/visual/projection.ts');
const panel = await moduleAt('src/visual/panel.ts');
const lifecycle = await moduleAt('src/visual/lifecycle.ts');
const portrait = await moduleAt('src/unified-statusbar/core/portrait-prompts.ts');
const journal = await moduleAt('src/unified-statusbar/core/story-domain-store.ts');
const deletion = await moduleAt('src/unified-statusbar/core/story-deletion-transaction.ts');
const anchors = await moduleAt('src/unified-statusbar/core/external-story-store.ts');
const key = 'character:rin';
function fixture() {
  const events = new Map();
  const f = { chatKey: 'chat-one', ready: true, refill: false, persistOk: true, features: {}, writes: [], projections: [], stopped: [], activityEnded: 0, cells: { 姓名: 'Rin', 性别: '男', 外貌特征: '黑发', 当前穿搭: '旧外套' },
    context: { chat: [{ id: 'a', mes: 'Rin 穿着灰色外套，黑发。', is_user: false }], eventTypes: Object.fromEntries(['MESSAGE_SWIPED','MESSAGE_EDITED','MESSAGE_UPDATED','MESSAGE_SWIPE_DELETED','GENERATION_STARTED'].map(k=>[k,k])), eventSource: {
      on(e,fn){if(!events.has(e))events.set(e,new Set());events.get(e).add(fn)},off(e,fn){events.get(e)?.delete(fn)},async emit(e){for(const fn of events.get(e)||[])await fn()},
    } },
    wardrobe: { schema: 2, items: [{ id: 'wi_coat', name: '灰色外套', category: '外套', description: '灰色长外套' }, { id: 'wi_shirt', name: '白衬衣', category: '上装', description: '棉质白衬衣' }], outfits: [], actorProfiles: { [key]: { actorKey: key, displayName: 'Rin', currentOutfit: { slots: { 外套: 'wi_coat', 上装: 'wi_shirt' }, accessories: [] }, outfitPoolIds: [], randomOutfitIds: [], autoRandomEnabled: true, sourceOutfitId: 'wo_old' } } },
    helper: { generateRaw: async request=>{ f.requests.push(request); return JSON.stringify({changes:[{group:'beauty',field:'发色发质',value:'黑发',source:'story',evidence:'黑发'}]}); } }, requests: [], events };
  globalThis.__visualFixture = f; return f;
}
function savedRecord(f) {
  const r = model.blankRecord(key, 'Rin'); r.enabled = true; r.origin = model.visualOrigin(f.context.chat);
  f.features[model.VISUAL_KEY] = {schema:1,records:{[key]:r}}; return r;
}
const edit = (field,value,group='beauty') => ({group,field,value,source:'manual',evidence:''});

test('59项字段可供所有人物使用，默认通用；不执行附件原有准入限制',()=>{
  assert.equal(Object.values(model.VISUAL_GROUPS).flat().length,59);
  const r=model.blankRecord('character:老船长','老船长');assert.equal(r.style,'universal');
  assert(model.validActor(r.actorKey));assert.equal(r.enabled,false);
  assert(!ai.visualAnalysisPrompt('universal').includes('沙漏或梨型'));
  assert(ai.visualAnalysisPrompt('avs').includes('沙漏或梨型'));
});
test('更改临时发型不改写固定发色；空白只清除指定字段',()=>{
  let r=model.applyVisualEdits(model.blankRecord(key,'Rin'),[edit('发色发质','黑发'),edit('具体发型','束发')],1);
  r=model.applyVisualEdits(r,[edit('具体发型','披发')],2);
  assert.equal(r.fields.beauty['发色发质'].value,'黑发');assert.equal(r.fields.beauty['具体发型'].value,'披发');
  r=model.applyVisualEdits(r,[edit('具体发型','')],3);assert(!r.fields.beauty['具体发型']);assert(r.fields.beauty['发色发质']);
  assert.throws(()=>model.applyVisualEdits(r,[edit('__proto__','bad')],3));
  assert.throws(()=>model.applyVisualEdits(r,[edit('姓名','另一个人','overview')],3));
});
test('物品放到椅背时只从当前穿搭移除；目录及别人的穿搭不变',()=>{
  const f=fixture(), r=savedRecord(f), before=structuredClone(f.wardrobe);
  const p=model.planVisualItemChange(r,f.wardrobe,{itemId:'wi_coat',state:'placed',location:'椅背',condition:'淋湿'});
  assert(!p.profiles[key].currentOutfit.slots['外套']);assert.equal(p.profiles[key].currentOutfit.slots['上装'],'wi_shirt');
  assert.equal(p.profiles[key].autoRandomEnabled,false);assert(!p.profiles[key].sourceOutfitId);assert.deepEqual(f.wardrobe,before);
  const ctx=model.buildVisualContext(p.record,{...f.wardrobe,actorProfiles:p.profiles});assert(ctx.includes('放在别处，位置：椅背'));assert(ctx.includes('白衬衣：正在穿戴'));
});
test('从旧套装换到同槽位新单品时，旧物不再被标记为穿戴',()=>{
  const f=fixture(),r=savedRecord(f);r.items.wi_coat={itemId:'wi_coat',state:'worn',location:'',condition:''};
  f.wardrobe.items.push({id:'wi_new',name:'新外套',category:'外套',description:'新款'});
  const p=model.planVisualItemChange(r,f.wardrobe,{itemId:'wi_new',state:'worn',location:'',condition:''});
  const items=model.currentVisualItems(p.record,{...f.wardrobe,actorProfiles:p.profiles});
  assert.equal(items.find(i=>i.itemId==='wi_coat').state,'stored');assert.equal(items.find(i=>i.itemId==='wi_new').state,'worn');
});
test('档案和衣柜穿戴在一次写入中保存；失败不发布穿搭缓存或世界书',async()=>{
  const f=fixture();savedRecord(f);
  await service.saveVisualItem(key,'Rin',service.visualScope(key),{itemId:'wi_coat',state:'held',location:'左手',condition:'完好'});
  assert.equal(f.writes.length,1);assert.deepEqual(Object.keys(f.writes[0]).sort(),['visual.archive','wardrobe.profiles']);
  assert(!f.features['wardrobe.profiles'][key].currentOutfit.slots['外套']);
  const f2=fixture();savedRecord(f2);f2.persistOk=false;
  await assert.rejects(service.saveVisualItem(key,'Rin',service.visualScope(key),{itemId:'wi_coat',state:'lost',location:'',condition:''}),/尚未确认/);
  assert.equal(f2.wardrobe.actorProfiles[key].currentOutfit.slots['外套'],'wi_coat');assert.deepEqual(f2.projections,[]);
});
test('旧草稿不能写入切换后的聊天、回复或新版本；重填时不写',async()=>{
  for(const change of [f=>f.chatKey='other',f=>f.context.chat[0].mes='另一条回复',f=>f.refill=true,f=>f.features[model.VISUAL_KEY].records[key].revision++]){
    const f=fixture();savedRecord(f);const scope=service.visualScope(key);change(f);
    await assert.rejects(service.saveVisualDraft({actorKey:key,name:'Rin',scope,edits:[edit('发色发质','白发')],enabled:true,style:'universal'}));assert.equal(f.writes.length,0);
  }
});
test('旧AVS核心同时运行时不叠加视觉注入，也不接受启用操作',async()=>{
  const f=fixture();savedRecord(f);const old=globalThis.window;globalThis.window={__AVS_V4_BRIDGE__:{runtime:{}},parent:{}};
  try {assert.equal(service.visualPortraitContext(key,'Rin'),'');await assert.rejects(service.saveVisualDraft({actorKey:key,name:'Rin',scope:service.visualScope(key),edits:[],enabled:true,style:'universal'}),/旧 AVS Core/);assert.equal(f.writes.length,0);}finally{globalThis.window=old;}
});
test('切换回复或编辑旧正文时暂停旧档案；新回合及稳定日期变化不误伤',()=>{
  const f=fixture(),r=savedRecord(f);r.fields={beauty:{发色发质:{value:'黑发',source:'manual',evidence:'',floor:0}}};
  f.context.chat.push({mes:'新的回合',is_user:false});assert(service.visualPortraitContext(key,'Rin').includes('黑发'));
  f.context.chat[0].send_date='new-date';assert(service.visualRecordIsCurrent(r));
  f.context.chat[0].swipes=['Rin 穿着灰色外套，黑发。','Rin 穿着蓝衣。'];f.context.chat[0].swipe_id=1;
  assert.equal(service.visualPortraitContext(key,'Rin'),'');assert.equal(service.visualOwnsClothing(key),false);
  f.context.chat[0].swipe_id=0;assert(service.visualRecordIsCurrent(r));
});
test('新回合不继续注入旧位置与姿态，固定外貌和穿搭仍保留',()=>{
  const f=fixture(),r=savedRecord(f);r.fields={overview:{当前具体位置:{value:'旧书店',source:'manual',evidence:'',floor:0}},scene:{当前活动:{value:'坐在椅子上',source:'manual',evidence:'',floor:0}},beauty:{发色发质:{value:'黑发',source:'manual',evidence:'',floor:0}}};
  assert(service.visualPortraitContext(key,'Rin').includes('旧书店'));
  f.context.chat.push({mes:'Rin 走到了车站。',is_user:false});const context=service.visualPortraitContext(key,'Rin');
  assert(!context.includes('旧书店'));assert(!context.includes('坐在椅子上'));assert(context.includes('黑发'));assert(context.includes('灰色外套：正在穿戴'));
  assert.equal(f.features[model.VISUAL_KEY].records[key].fields.scene['当前活动'].value,'坐在椅子上');
});
test('世界书按人物姓名触发，关闭后清理；保留其他条目和原uid且重复同步零改动',()=>{
  const f=fixture(),r=savedRecord(f);const other={uid:7,name:'用户自己的条目',content:'不要动',extra:{x:1}}, entries=[structuredClone(other)];
  assert(projection.reconcileVisualEntries(entries,f.features[model.VISUAL_KEY],f.wardrobe));assert.deepEqual(entries[0],other);assert.equal(entries[1].strategy.type,'selective');
  entries[1].uid=99;entries[1].unknown='keep';entries[1].strategy.scan_depth='same_as_global';entries[1].strategy.keys_secondary={logic:'and_any',keys:[]};
  assert.equal(projection.reconcileVisualEntries(entries,f.features[model.VISUAL_KEY],f.wardrobe),false);
  r.fields={scene:{当前活动:{value:'站立',source:'manual',evidence:'',floor:0}}};assert(projection.reconcileVisualEntries(entries,f.features[model.VISUAL_KEY],f.wardrobe));assert.equal(entries[1].uid,99);assert.equal(entries[1].unknown,'keep');
  r.enabled=false;assert(projection.reconcileVisualEntries(entries,f.features[model.VISUAL_KEY],f.wardrobe));assert.deepEqual(entries,[other]);
});
test('分析一次只发一个请求，结果只作为建议；编造证据、无授权设计和坏JSON被拒绝',async()=>{
  const f=fixture(),record=savedRecord(f), args={record,scope:service.visualScope(key),style:'universal',source:'Rin 是黑发。',requirements:'',signal:new AbortController().signal};
  const changes=await ai.analyzeVisualRecord(args);assert.equal(changes.length,1);assert.equal(f.requests.length,1);assert.equal(f.writes.length,0);assert.equal(f.activityEnded,1);
  assert.equal(f.requests[0].max_chat_history,0);assert.equal(f.requests[0].ordered_prompts.length,2);
  for(const bad of ['not-json',JSON.stringify({changes:[{group:'beauty',field:'发色发质',value:'白发',source:'story',evidence:'不存在的引文'}]}),JSON.stringify({changes:[{group:'beauty',field:'发色发质',value:'白发',source:'design',evidence:'设计'}]})]){f.helper.generateRaw=async()=>bad;await assert.rejects(ai.analyzeVisualRecord(args));}
  assert.equal(f.writes.length,0);
});
test('分析期间切聊天或取消时丢弃迟到结果，不写档案',async()=>{
  for(const cancel of [false,true]){
    const f=fixture(),record=savedRecord(f);let resolve;f.helper.generateRaw=()=>new Promise(r=>resolve=r);const controller=new AbortController();
    const pending=ai.analyzeVisualRecord({record,scope:service.visualScope(key),style:'universal',source:'黑发',requirements:'',signal:controller.signal});
    const rejected=assert.rejects(pending);if(cancel)controller.abort();else f.chatKey='changed';resolve('{"changes":[]}');await rejected;assert.equal(f.writes.length,0);
  }
});
test('立绘使用物品位置；部分替换保留其他穿搭，全部替换不带旧衣',async()=>{
  const f=fixture();savedRecord(f);await service.saveVisualItem(key,'Rin',service.visualScope(key),{itemId:'wi_coat',state:'placed',location:'椅背',condition:'淋湿'});
  const args={npc:'Rin',loverRow:1,presenceRow:1,importantRow:-1,nsfwRow:-1,contextCount:0,composeMode:'tags',preset:'halfbody',theme:'default',extraPrompt:'',includeStatus:true,includeEmotion:true,includeFanwork:false,includeProtagonist:false};
  const normal=portrait.buildPortraitPrompt(args);assert(normal.userInput.includes('放在别处，位置：椅背'));assert(normal.userInput.includes('白衬衣：正在穿戴'));assert(!normal.userInput.includes('【当前穿搭】\n旧外套'));
  const override={mode:'partial',items:[{id:'new',category:'外套',name:'蓝外套',description:'蓝色'}]};
  assert(portrait.buildPortraitPrompt({...args,clothingOverride:override}).userInput.includes('白衬衣：正在穿戴'));
  const full=portrait.buildPortraitPrompt({...args,clothingOverride:{...override,mode:'full'}});assert(!full.userInput.includes('椅背'));assert(!full.userInput.includes('白衬衣：正在穿戴'));assert(full.userInput.includes('蓝外套'));
});
test('复用真实删除事务：删掉第二楼同时恢复上一楼外观和穿搭，保留User楼',async()=>{
  const f=fixture(),r=savedRecord(f), before=structuredClone(f.wardrobe.actorProfiles);
  f.context.chat=[{id:'ai0',mes:'穿外套',is_user:false},{id:'user1',mes:'把外套放下',is_user:true},{id:'ai2',mes:'外套搭到椅背',is_user:false}];
  const [firstAnchor,secondAnchor]=anchors.activeStoryAnchors(f.context.chat);
  const p=model.planVisualItemChange(r,f.wardrobe,{itemId:'wi_coat',state:'placed',location:'椅背',condition:''});
  const core={baseline:{},entries:[{anchor:firstAnchor,revision:1,sets:{[model.VISUAL_KEY]:{schema:1,records:{[key]:r}},'wardrobe.profiles':before}},{anchor:secondAnchor,revision:2,sets:{[model.VISUAL_KEY]:{schema:1,records:{[key]:p.record}},'wardrobe.profiles':p.profiles}}]};
  const map={baseline:{},entries:[]};
  const domain=value=>({exportJournal:()=>structuredClone(value),replaceJournal:async next=>{value=structuredClone(next);return{ok:true,confirmed:true}}});
  const coreStore=domain(core),mapStore=domain(map), recovery=new Map();
  f.context.chat.pop();assert.equal(f.context.chat.at(-1).is_user,true);
  const result=await deletion.runStoryDeletionTransaction({storageId:'test',coordinator:{setBarrier(){},cancelDeleted(){},async flush(){}},stores:{core:coreStore,map:mapStore},survivingAnchors:new Set(anchors.allRetainedAnchors(f.context.chat)),invalidate(){},mapGc(){},recoveryStorage:{getItem:k=>recovery.get(k)??null,setItem:(k,v)=>recovery.set(k,v),removeItem:k=>recovery.delete(k)}});
  assert(result.ok);const restored=journal.replayStoryDomainJournal(coreStore.exportJournal());assert.equal(restored['wardrobe.profiles'][key].currentOutfit.slots['外套'],'wi_coat');assert.deepEqual(restored[model.VISUAL_KEY].records[key].items,{});
});
test('UI安全显示、可编辑保存，资料变化后阻止旧面板继续保存',async()=>{
  const f=fixture();savedRecord(f);const dom=new JSDOM('<!doctype html><div id="visual"></div>',{pretendToBeVisual:true});
  const old={window:globalThis.window,document:globalThis.document,AbortController:globalThis.AbortController};Object.assign(globalThis,{window:dom.window,document:dom.window.document,AbortController:dom.window.AbortController});
  try {
    const host=document.getElementById('visual'),dispose=panel.mountVisualPanel(host,{actorKey:key,name:'Rin',gender:'男',appearance:'黑发'});
    assert.equal(host.querySelectorAll('textarea[aria-label]').length,61);assert.equal(host.querySelector('select[aria-label="设计风格"]').value,'universal');
    [...host.querySelectorAll('button')].find(b=>b.textContent==='编辑详情').click();
    const input=host.querySelector('textarea[aria-label="发色发质"]');input.value='<img src=x onerror=alert(1)>';input.dispatchEvent(new dom.window.Event('input',{bubbles:true}));
    [...host.querySelectorAll('button')].find(b=>b.textContent==='保存外观详情').click();await new Promise(r=>setTimeout(r,10));
    assert.equal(f.features[model.VISUAL_KEY].records[key].fields.beauty['发色发质'].value,'<img src=x onerror=alert(1)>');assert.equal(host.querySelectorAll('img').length,0);
    f.chatKey='changed';dom.window.dispatchEvent(new dom.window.Event(UB_STORY_INVALIDATED));assert(host.querySelector('fieldset').disabled);dispose();
  }finally{Object.assign(globalThis,old);dom.window.close();}
});
const UB_STORY_INVALIDATED='ub-story-state-invalidated';
test('原生回复事件监听幂等注册、触发清理投影并可全部解绑',async()=>{
  const f=fixture(),dom=new JSDOM();const old=globalThis.window;globalThis.window=dom.window;
  try{lifecycle.initVisualLifecycle();lifecycle.initVisualLifecycle();assert.equal(f.events.get('MESSAGE_SWIPED').size,1);await f.context.eventSource.emit('MESSAGE_SWIPED');assert(f.projections.includes('visual-archive'));dom.window.__ub_visual_lifecycle.dispose();assert.equal(f.events.get('MESSAGE_SWIPED').size,0);}finally{globalThis.window=old;dom.window.close();}
});
