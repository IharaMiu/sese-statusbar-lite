// 隔离预览只挂载实际视觉面板；宿主、存储和 AI 都是固定样例，不连接真实酒馆。
import { build } from 'esbuild';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { fakeModules } from '../tests/visual-host-fixture.mjs';
const root = fileURLToPath(new URL('../', import.meta.url));
const out = path.join(root, '.test-output/visual-preview');
const paired = process.argv.includes('--ledger');
await mkdir(out, { recursive: true });
const result = await build({ absWorkingDir: root, stdin: { contents: `
import { mountVisualPanel } from './src/visual/panel';
import { baseCSS } from './src/unified-statusbar/styles/base';
const css=document.createElement('style');css.textContent=baseCSS;document.head.prepend(css);
mountVisualPanel(document.getElementById('visual'),{actorKey:'character:沈砚',name:'沈砚',gender:'男',age:'25岁',appearance:'黑色短发，灰色眼睛',identity:'调查员'});
const mode=new URLSearchParams(location.search).get('view');
if(mode==='items'){for(const d of document.querySelectorAll('.ub-visual details'))d.open=d.querySelector('summary')?.textContent==='穿搭与物品状态';}
if(mode==='analysis'){const all=[...document.querySelectorAll('.ub-visual details')];for(const d of all)d.open=d.querySelector('summary')?.textContent.startsWith('从原文整理');}
window.__visualPreviewOnly=true;
document.body.dataset.layout=JSON.stringify({viewport:innerWidth,scroll:document.documentElement.scrollWidth,overflow:[...document.querySelectorAll('main,section,header,fieldset,.vv-tools,p,button')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).map(e=>({tag:e.tagName,cls:e.className,width:e.getBoundingClientRect().width,min:getComputedStyle(e).minWidth,display:getComputedStyle(e).display})).slice(0,12)});
`, resolveDir: root, loader: 'ts' }, bundle: true, write: false, format: 'iife', platform: 'browser', plugins: [{ name: 'preview-host', setup(b) {
  b.onResolve({ filter: /.*/ }, args => { const name = args.path.split('/').at(-1).replace(/\.ts$/, '');return Object.hasOwn(fakeModules,name)?{path:name,namespace:'fixture'}:undefined; });
  b.onLoad({ filter: /.*/, namespace:'fixture' }, args=>({contents:fakeModules[args.path],loader:'js'}));
} }] });
await writeFile(path.join(out,'panel.js'),result.outputFiles[0].text);
const cell = value=>({value,source:'manual',evidence:'',floor:12});
const profile={actorKey:'character:沈砚',displayName:'沈砚',currentOutfit:{slots:{上装:'wi_shirt'},accessories:[]},outfitPoolIds:[],randomOutfitIds:[],autoRandomEnabled:false};
const f={chatKey:'preview',ready:true,refill:false,persistOk:true,features:{'visual.archive':{schema:1,records:{'character:沈砚':{actorKey:'character:沈砚',name:'沈砚',enabled:true,style:'universal',revision:1,fields:{overview:{姓名:cell('沈砚'),种族:cell('人类'),实际年龄:cell('25岁'),所属势力:cell('市立调查局'),身份背景:cell('调查员'),当前具体位置:cell('旧书店 · 二楼'),整体打扮与当前概况:cell('脱下淋湿的外套，留在书店里等雨停。')},beauty:{发色发质:cell('黑色短发'),虹膜与瞳孔:cell('灰色眼睛')}},items:{wi_coat:{itemId:'wi_coat',state:'placed',location:'椅背',condition:'淋湿'}}}}}},writes:[],projections:[],stopped:[],activityEnded:0,requests:[],context:{chat:[{id:'preview',mes:'沈砚把淋湿的灰色外套搭到椅背上。',is_user:false}],eventTypes:{MESSAGE_SWIPED:'swiped',MESSAGE_EDITED:'edited',MESSAGE_UPDATED:'updated',GENERATION_STARTED:'started'}},wardrobe:{schema:2,items:[{id:'wi_coat',name:'灰色长外套',category:'外套',description:'灰色羊毛长外套，窄领，深灰纽扣。'},{id:'wi_shirt',name:'白色衬衫',category:'上装',description:'棉质白色衬衫。'}],outfits:[],actorProfiles:{'character:沈砚':profile}}};
const ledgerScript = paired ? `
const fixture=globalThis.__visualFixture;
fixture.ledgerData={protocol:1,ready:true,autoFillLinked:true,writeProtected:false,revision:1,archive:structuredClone(fixture.features['visual.archive']),instances:[
{actorKey:'character:沈砚',instanceId:'preview-coat',catalogItemId:'wi_coat',name:'灰色长外套',category:'外套',state:'placed',location:'椅背',condition:'淋湿',description:'灰色羊毛长外套，窄领，深灰纽扣。'},
{actorKey:'character:沈砚',instanceId:'preview-shirt',catalogItemId:'wi_shirt',name:'白色衬衫',category:'上装',state:'worn',location:'身上',condition:'完好',description:'棉质白色衬衫。'}],profiles:{'character:沈砚':{managed:true,full:false,config:{}}}};
fixture.ledgerData.archive.records['character:沈砚'].items={};
globalThis.SeseLedgerAPI={visual:{protocol:1,read(){return structuredClone({...fixture.ledgerData,token:'preview-ledger-'+fixture.ledgerData.revision})},async writeActor(a){const r=fixture.ledgerData.archive.records[a.actorKey];for(const e of a.edits){r.fields[e.group]||={};if(e.value)r.fields[e.group][e.field]={value:e.value,source:e.source,evidence:e.evidence,floor:12};else delete r.fields[e.group][e.field]}r.enabled=a.enabled;r.style=a.style;fixture.ledgerData.revision++;return {ok:true}},async writeItem(a){const old=fixture.ledgerData.instances.find(i=>i.instanceId===a.item.instanceId);if(old)Object.assign(old,a.item);else fixture.ledgerData.instances.push({...a.item,actorKey:a.actorKey});fixture.ledgerData.revision++;return {ok:true}},previewImport(a){return{token:a.token,changes:0,conflicts:[]}},async importLegacy(){return{ok:true}}}};
` : '';
await writeFile(path.join(out,'index.html'),`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>瑟瑟 · 外观详情隔离预览</title><style>
body{margin:0;background:#ebe8e2;font-family:"Microsoft YaHei",sans-serif;color:#2a3030}main{width:min(820px,100%);margin:24px auto;background:#fffdf8;padding:22px;border-radius:16px;box-sizing:border-box}.preview-label{color:#6a6c67;font-size:13px;margin:0 0 16px}.char-hub-tabs{display:flex;gap:12px;overflow:auto;padding:12px 0;margin-bottom:12px;border-bottom:1px solid #ddd}.char-hub-tabs span{white-space:nowrap;color:#74766e}.char-hub-tabs .active{color:#456a5c;font-weight:bold}.char-hub-popup{max-height:none!important;overflow:visible!important;--hub-ink:#2a3030;--hub-muted:#75786f;--hub-line:#d9ddd4;--hub-bg:#fffdf8;--hub-soft:#eaf0e8;--hub-accent:#456a5c}@media(max-width:600px){main{margin:0;padding:16px;border-radius:0;min-height:100vh}}
</style><main class="char-hub-popup char-hub-theme-ancient"><p class="preview-label">瑟瑟状态栏 · ${paired ? '台账联动' : '独立模式'}隔离预览</p><nav class="char-hub-tabs"><span>人物档案</span><span class="active">外观详情</span><span>关系与经历</span><span>性格变化</span></nav><div id="visual"></div></main><script>globalThis.__visualFixture=${JSON.stringify(f)};globalThis.__visualFixture.context.eventSource={on(){},off(){}};globalThis.__visualFixture.helper={generateRaw:async()=>{throw new Error('隔离预览不调用 AI')}};${ledgerScript}</script><script src="panel.js"></script></html>`);
console.log(path.join(out,'index.html'));
