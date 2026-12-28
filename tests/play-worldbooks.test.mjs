import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { readFile } from 'node:fs/promises';
import { JSDOM } from 'jsdom';
const raw = JSON.parse(await readFile(new URL('../src/plays/worldbook-plays.json', import.meta.url), 'utf8'));
const stubs = {
  'config-store': `export const getConfig=()=>globalThis.playFixture.config;export const setConfig=(k,v)=>{globalThis.playFixture.writes++;globalThis.playFixture.config[k]=v;};`,
  constants: `export const playTypes=[{key:'体位',label:'体位'},{key:'multi',label:'多人体位'},{key:'serve',label:'侍奉'},{key:'scene',label:'场景'},{key:'extra',label:'附加玩法'}];export const STANDARD_RECURSION={prevent_incoming:true,prevent_outgoing:true,delay_until:null};`,
  'play-state-store': `export const readSelectedPlayNames=()=>globalThis.playFixture.selected;export const readSelectedPlays=()=>[];export const writeSelectedPlays=()=>true,clearPlayState=()=>{};`,
  env: `export const getToastr=()=>null;`,
  icons: `export const ubIcon=()=>'';`,
  'zip-store': `export const triggerBlobDownload=()=>{};`,
  'confirm-dialog': `export const showConfirmDialog=async()=>true;`,
  'html-builder': `export const syncDarkClass=()=>{},syncDarkClassMinimal=()=>{},closePanelOverlay=()=>{},guardGhostClick=()=>false,markPopupShown=()=>{},refreshPlayChipsUI=()=>{};`,
  'popup-manager': `export const showPlayImagePopup=()=>{};`,
  'play-images': `export const getPlayImages=()=>({}),getPlayImageList=()=>[];`,
  'wb-position': `export const dsCachePos=x=>x,registerManagedWbEntry=()=>{};`,
  'worldbook-projection-events': `export const requestWorldbookProjection=()=>{};`,
};
async function load(entry) {
  const r = await build({ entryPoints: [entry], bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', plugins: [{ name: 'play-host', setup(b) {
    b.onResolve({ filter: /.*/ }, a => { const name=a.path.split('/').at(-1); if(name in stubs)return {path:name,namespace:'host'}; });
    b.onLoad({ filter: /.*/, namespace: 'host' }, a=>({contents:stubs[a.path],loader:'js'}));
  } }] });
  return import('data:text/javascript;base64,'+Buffer.from(r.outputFiles[0].text).toString('base64'));
}
const data = await load('src/plays/data.ts');
const library = await load('src/unified-statusbar/core/play-library.ts');
const projection = await load('src/unified-statusbar/core/play-worldbook.ts');
const selector = await load('src/unified-statusbar/renderers/play-selector-popup.ts');
function fixture() { globalThis.window={};globalThis.playFixture={config:{nsfwPlayLibrary:{}},selected:[],writes:0};return playFixture; }

test('25份来源758条，排除选择器25条、待排除34条、同名6条，保留693条原文',()=>{
  assert.equal(raw.sources.length,25);assert.equal(raw.categories.length,25);assert.equal(raw.plays.length,693);
  assert.equal(raw.receipt.sourceEntries,758);assert.equal(raw.receipt.selectors,25);
  assert.equal(raw.receipt.excluded.length,34);assert.equal(raw.receipt.duplicateEntries.length,6);
  assert.equal(new Set(raw.plays.map(x=>x.name)).size,693);
  for(const p of raw.plays){ assert(raw.categories.includes(p.category));assert(p.content.trim());assert(p.sources.length);assert(!/自动选择器|铜矿/.test(p.name)); }
  assert(raw.sources.every(s=>/^[a-f0-9]{64}$/.test(s.sha256)));
});

test('无外部底库时直接可见693条和25个分类，读取不改配置、不自动选中',()=>{
  const f=fixture(); assert.equal(library.listVisiblePlays().length,693);
  const categories=library.listCategories();for(const name of raw.categories)assert(categories.some(c=>c.key===name&&c.count>0));
  assert.deepEqual(library.getSelectedPlays(),[]);assert.equal(f.writes,0);assert.deepEqual(f.config.nsfwPlayLibrary,{});
  const cat=raw.categories[0];assert.equal(library.filterPlays(library.listVisiblePlays(),{category:cat},new Set()).length,raw.plays.filter(p=>p.category===cat).length);
});

test('旧同名底库和标记保留，自定义同名优先且只显示一次，原配置不丢',()=>{
  const f=fixture(),p=raw.plays[0];const base={plays:[{...p,content:'旧版本内容'}],markers:{positionStart:'HEAD',positionEnd:'TAIL',itemHead:'ITEM-HEAD',itemTail:'ITEM-TAIL'}};
  const before=structuredClone(base);window.__ub_play_data=base;
  assert.equal(data.readBundledPlayData().plays.length,693);assert.equal(data.readBundledPlayData().plays[0].content,'旧版本内容');assert.deepEqual(base,before);
  f.config.nsfwPlayLibrary={customCategories:[p.category,'我的分类'],customPlays:[{name:p.name,category:'我的分类',content:'我的原内容'}],favorites:[p.name],hiddenBuiltinPlays:[],hiddenBuiltinCategories:[]};
  const matches=library.listVisiblePlays().filter(x=>x.name===p.name);assert.equal(matches.length,1);assert(matches[0].custom);assert.equal(library.findPlayAnywhere(p.name).content,'我的原内容');
  assert.equal(library.listCategories().filter(x=>x.key===p.category).length,1);assert(library.isFavorite(p.name));assert.equal(f.writes,0);
  assert.equal(projection.getPlayData().markers.itemHead,'ITEM-HEAD');
});

test('新分类可隐藏恢复，单项隐藏和收藏可用，导出后仍可识别分类',()=>{
  fixture();const p=raw.plays[0];library.setBuiltinCategoryHidden(p.category,true);
  assert(!library.listVisiblePlays().some(x=>x.category===p.category));library.setBuiltinCategoryHidden(p.category,false);
  library.hideBuiltinPlay(p.name);assert(!library.listVisiblePlays().some(x=>x.name===p.name));library.restoreBuiltinPlay(p.name);
  library.toggleFavorite(p.name);assert(library.isFavorite(p.name));
  const parsed=library.parsePlayLibraryImport(JSON.stringify({format:'ub-play-library',version:1,categories:raw.categories,plays:raw.plays}));assert.equal(parsed.plays.length,693);
  assert.equal(library.previewPlayImport(parsed).playsToAdd,0);
});

test('实际投影只放选中条目，保持顺序与自定义修改，清空后撤去且不改其他世界书',()=>{
  const f=fixture();const [a,b]=raw.plays;f.selected=[b.name,a.name];
  const selected=library.getSelectedPlays();assert.deepEqual(selected.map(x=>x.name),[b.name,a.name]);
  const entries=[{uid:22,name:'别的条目',content:'保留'}];const input={data:projection.getPlayData(),position:'before_character_definition',depth:2};
  assert(projection.reconcilePlayWorldbookEntries(entries,selected,input));assert.equal(entries.length,2);
  assert.equal(entries[1].content,['',b.content,a.content,''].join('\n'));assert.equal(entries[0].content,'保留');
  assert(!projection.reconcilePlayWorldbookEntries(entries,selected,input));
  assert(projection.reconcilePlayWorldbookEntries(entries,[],input));assert.equal(entries.length,1);
});

test('真实选择器显示693条和来源分类，管理页可隐藏并恢复新增分类',async()=>{
  fixture();const dom=new JSDOM('<div id="panelOverlay"></div>');globalThis.window=dom.window;globalThis.document=dom.window.document;
  globalThis.requestAnimationFrame=fn=>fn();
  try {
    selector.showPlaySelectorPopup('ios');
    const overlay=document.getElementById('panelOverlay');
    assert(overlay.querySelector('[data-cat="全部"]').textContent.includes('693'));
    const category=raw.categories[0];assert([...overlay.querySelectorAll('[data-cat]')].some(el=>el.dataset.cat===category));
    overlay.querySelector('#pspMgmt').click();
    assert(overlay.textContent.includes('内置 30'));
    const hide=[...overlay.querySelectorAll('[data-hide-cat]')].find(el=>el.dataset.hideCat===category);hide.click();
    await new Promise(resolve=>setTimeout(resolve,0));
    const restore=[...overlay.querySelectorAll('[data-restore-cat]')].find(el=>el.dataset.restoreCat===category);assert(restore);restore.click();
    await new Promise(resolve=>setTimeout(resolve,0));
    assert([...overlay.querySelectorAll('[data-hide-cat]')].some(el=>el.dataset.hideCat===category));
  } finally {dom.window.close();delete globalThis.document;delete globalThis.requestAnimationFrame;}
});
