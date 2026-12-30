import { wardrobeStore } from '../unified-statusbar/core/wardrobe-store';
import { UB_EVENT } from '../unified-statusbar/core/events';
import { getCurrentStoryChatKey } from '../unified-statusbar/core/story-floor-store';
import { isRefillMode } from '../unified-statusbar/core/refill-mode';
import { analyzeVisualRecord } from './ai';
import { getVisualRecord, saveVisualDraft, saveVisualItem, visualScope, visualRecordIsCurrent, originalAvsIsActive, visualStorageReady } from './service';
import { GROUP_LABELS, ITEM_STATES, VISUAL_GROUPS, currentVisualItems, isCurrentField, isEphemeralVisualField, blankRecord, type ItemState, type VisualEdit, type VisualGroup, type VisualRecord, type VisualStyle } from './model';
import { sillyTavernContext } from '../unified-statusbar/core/env';
import { visualStyles } from './styles';

function el<K extends keyof HTMLElementTagNameMap>(tag: K, content = '', cls = ''): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag); if (content) node.textContent = content; if (cls) node.className = cls; return node;
}
function button(label: string, action: () => void): HTMLButtonElement { const b = el('button', label); b.type = 'button'; b.addEventListener('click', action); return b; }
const errorText = (e: unknown): string => e instanceof Error ? e.message : String(e);
const sourceName = { manual: '手动设定', story: '原文记录', design: '补充设计' };
export interface VisualPanelPerson { actorKey: string; name: string; appearance?: string; gender?: string; age?: string; identity?: string; }

export function mountVisualPanel(host: HTMLElement, person: VisualPanelPerson): () => void {
  let disposed = false, dirty = false, busy = false, stale = false, editing = false, scope = '', record: VisualRecord;
  let generation: AbortController | null = null;
  const life = new AbortController();
  let status: HTMLElement, editor: HTMLFieldSetElement, enabled: HTMLInputElement, style: HTMLSelectElement;
  const inputs = new Map<string, HTMLTextAreaElement>();
  const notices: string[] = [];
  const updateStatus = (message: string): void => { status.textContent = message; };
  const readEdits = (): VisualEdit[] => {
    const result: VisualEdit[] = [];
    for (const [key, input] of inputs) {
      const [group, field] = key.split('\u241e') as [VisualGroup, string];
      if (input.value.trim() !== (record.fields[group]?.[field]?.value || '')) result.push({ group, field, value: input.value.trim(), source: 'manual', evidence: '' });
    }
    return result;
  };
  const checkCurrent = (): boolean => {
    if (disposed || !host.isConnected) return false;
    if (stale || visualScope(person.actorKey) !== scope || !visualStorageReady() || isRefillMode()) {
      stale = true; editor.disabled = true; generation?.abort(); updateStatus('聊天、楼层或人物资料已变化。请重新打开此人物的外观详情；未保存的草稿不会写入。'); return false;
    }
    return true;
  };
  const run = async (operation: () => Promise<void>): Promise<void> => {
    if (busy || !checkCurrent()) return;
    busy = true; editor.disabled = true;
    try { await operation(); }
    catch (e) { if (!disposed) updateStatus(errorText(e)); }
    finally { busy = false; if (!disposed && !stale) editor.disabled = false; }
  };
  const save = async (edits: VisualEdit[]): Promise<void> => {
    const owner = getCurrentStoryChatKey();
    await saveVisualDraft({ ...person, scope, edits, enabled: enabled.checked, style: style.value as VisualStyle });
    if (disposed || owner !== getCurrentStoryChatKey() || !host.isConnected) return;
    dirty = false; notices.push('外观档案已保存。'); render();
  };
  function render(): void {
    if (disposed) return;
    record = getVisualRecord(person.actorKey, person.name);
    const incompatible = !visualRecordIsCurrent(record);
    if (incompatible) record = blankRecord(person.actorKey, person.name);
    scope = visualScope(person.actorKey); stale = false; inputs.clear();
    const wardrobe = wardrobeStore.load();
    const root = el('section', '', `ub-visual${editing ? ' vv-editing' : ''}`); root.setAttribute('aria-label', `${person.name}的外观详情`);
    const css = el('style'); css.textContent = visualStyles; root.append(css);
    const head = el('header'), count = Object.values(record.fields).reduce((n, g) => n + Object.keys(g || {}).length, 0);
    const editToggle = button(editing ? '结束编辑' : '编辑详情', () => { editing = !editing; root.classList.toggle('vv-editing', editing); editToggle.textContent = editing ? '结束编辑' : '编辑详情'; });
    editToggle.setAttribute('aria-pressed', String(editing));
    editToggle.addEventListener('click', () => editToggle.setAttribute('aria-pressed', String(editing)));
    head.append(el('h3', `${person.name} · 外观详情`), el('span', `${count} / 59 项`, 'vv-note'), editToggle); root.append(head);
    status = el('p', notices.pop() || '', 'vv-status'); status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite'); root.append(status);
    if (incompatible) status.textContent = '已切换到另一条回复，旧档案已暂停用于立绘与插图，本页从空白重新整理。衣柜本身不随切回复回退，请先核对当前穿搭。切回原回复仍可查看尚未覆盖的原档案。';
    if (originalAvsIsActive()) status.textContent = '检测到旧 AVS Core 正在运行，融合档案暂不用于立绘与插图。请停用旧 Core 并刷新后再启用。';
    editor = el('fieldset'); editor.style.cssText = 'border:0;padding:0;margin:0;min-width:0'; root.append(editor);
    const tools = el('div', '', 'vv-tools'), enableLabel = el('label');
    enabled = el('input'); enabled.type = 'checkbox'; enabled.checked = record.enabled;
    enableLabel.append(enabled, el('span', '供立绘与插图使用')); tools.append(enableLabel);
    const styleLabel = el('label', '设计风格'); style = el('select'); style.setAttribute('aria-label', '设计风格');
    for (const [v, label] of [['universal', '通用 · 所有人物'], ['avs', 'AVS 美学 · 可选']]) { const o = el('option', label); o.value = v; style.append(o); }
    style.value = record.style; styleLabel.append(style); tools.append(styleLabel); editor.append(tools);
    editor.append(el('p', '档案由你手动更新，位置与姿态只用于记录当轮。衣柜穿戴优先，备用套装不会自动穿上。', 'vv-note'));
    const styleNote = el('p', '', 'vv-note');
    const updateStyleNote = () => { styleNote.textContent = style.value === 'avs' ? 'AVS 美学只用于主动补充设计：保留其女性、年龄、体型与鞋袜偏好；已有事实和所有人物的建档资格保持不变。' : ''; };
    style.addEventListener('change', updateStyleNote); updateStyleNote(); editor.append(styleNote);
    for (const group of Object.keys(VISUAL_GROUPS) as VisualGroup[]) {
      const details = el('details'); details.open = group === 'overview';
      const filled = Object.keys(record.fields[group] || {}).length;
      details.append(el('summary', `${GROUP_LABELS[group]}　${filled} / ${VISUAL_GROUPS[group].length}`));
      const grid = el('div', '', 'vv-grid');
      for (const field of VISUAL_GROUPS[group]) {
        const label = el('label'), title = el('span', '', 'vv-field-name'), cell = record.fields[group]?.[field];
        title.append(el('span', field), el('span', isCurrentField(group, field) ? '当前状态' : '固定特征', 'vv-meta'));
        const input = el('textarea', '', 'vv-field-input'); input.rows = 3; input.maxLength = 1600; input.value = cell?.value || ''; input.setAttribute('aria-label', field);
        if (field === '姓名') { input.value = person.name; input.readOnly = true; }
        label.dataset.vvEmpty = String(!cell && field !== '姓名');
        const readValue = el('p', input.value || '尚未记录', 'vv-read-value');
        input.addEventListener('input', () => { readValue.textContent = input.value || '尚未记录'; label.dataset.vvEmpty = String(!input.value && field !== '姓名'); });
        inputs.set(`${group}\u241e${field}`, input); label.append(title, input, readValue);
        const historical = cell && isEphemeralVisualField(group, field) && cell.floor < (sillyTavernContext()?.chat || []).findLastIndex((m: any) => m && !m.is_user && !m.is_system);
        if (cell) label.append(el('small', `${sourceName[cell.source]}${cell.floor >= 0 ? ` · 第 ${cell.floor} 楼` : ''}${historical ? ' · 历史快照，不再注入' : ''}`));
        if (cell?.evidence) label.append(el('p', cell.evidence, 'vv-evidence'));
        grid.append(label);
      }
      details.append(grid); editor.append(details);
      if (!filled && group !== 'overview') details.append(el('p', '尚未记录。可编辑详情，或从原文整理。', 'vv-empty'));
    }
    const footer = el('div', '', 'vv-footer'), saveButton = button('保存外观详情', () => { void run(() => save(readEdits())); }); saveButton.className = 'vv-save';
    footer.append(saveButton); editor.append(footer);
    const material = el('details'); material.append(el('summary', '从原文整理 · 预览后保存'));
    const sourceLabel = el('label', '素材'), source = el('textarea'); source.rows = 5; source.maxLength = 18000; source.placeholder = '可粘贴原文；留空时读取最近5条剧情。'; source.setAttribute('aria-label', '外观分析素材'); sourceLabel.append(source);
    const reqLabel = el('label', '补充要求'), req = el('textarea'); req.rows = 2; req.maxLength = 2000; req.placeholder = '例如：只整理已经写明的内容；或明确要求设计尚未确定的发型。'; req.setAttribute('aria-label', '外观补充要求'); reqLabel.append(req);
    const preview = el('div'), aiTools = el('div', '', 'vv-footer');
    const analyze = button('分析一次', () => {
      if (dirty) { updateStatus('请先保存外观详情中的改动，再进行分析。'); return; }
      void run(async () => {
        generation?.abort(); generation = new AbortController(); cancel.hidden = false; updateStatus('正在分析。此次调用人物立绘的文字 API 配置，返回后由你选择保存哪些项。');
        try {
          const rows = await analyzeVisualRecord({ record, scope, style: style.value as VisualStyle, source: source.value, requirements: req.value,
            baseline: JSON.stringify({ 姓名: person.name, 性别: person.gender || '', 年龄: person.age || '', 外貌特征: person.appearance || '', 身份背景: person.identity || '' }), signal: generation.signal });
          if (disposed || !host.isConnected || !checkCurrent()) return;
          preview.replaceChildren(); const chosen: Array<{ edit: VisualEdit; box: HTMLInputElement }> = [];
          for (const e of rows) {
            const card = el('div', '', 'vv-preview'), label = el('label'), box = el('input'); box.type = 'checkbox'; box.checked = false;
            label.append(box, el('b', `${GROUP_LABELS[e.group]} / ${e.field} · ${sourceName[e.source]}`));
            const before = record.fields[e.group]?.[e.field]?.value || '尚未记录', diff = el('p', '', 'vv-diff'); diff.append(el('s', before), el('br'), el('span', e.value));
            card.append(label, diff, el('p', e.evidence, 'vv-evidence')); preview.append(card); chosen.push({ edit: e, box });
          }
          if (rows.length) preview.append(button('保存勾选项', () => { if (dirty) { updateStatus('请先保存手动修改，再重新分析，避免覆盖草稿。'); return; } const selected = chosen.filter(x => x.box.checked).map(x => x.edit); if (!selected.length) { updateStatus('请先勾选需要保存的项目。'); return; } void run(() => save(selected)); }));
          updateStatus(rows.length ? `分析得到 ${rows.length} 项建议，尚未写入档案。请逐项检查后勾选保存。` : '没有发现需要新增或修正的项目。');
        } finally { cancel.hidden = true; generation = null; }
      });
    });
    const cancel = button('停止分析', () => generation?.abort()); cancel.hidden = true;
    // 停止按钮放在 fieldset 外，分析时仍能使用。
    root.append(cancel); aiTools.append(analyze); material.append(sourceLabel, reqLabel, aiTools, preview); editor.append(material);
    const inventory = el('details'); inventory.append(el('summary', '穿搭与物品状态'));
    inventory.append(el('p', '复用衣柜单品。改变穿戴会同时更新衣柜，并关闭此人物的自动随机换装。', 'vv-note'));
    const tracked = currentVisualItems(record, wardrobe), itemIds = new Set(tracked.map(x => x.itemId));
    const addTools = el('div', '', 'vv-tools'), picker = el('select'); picker.setAttribute('aria-label', '选择衣柜物品');
    const prompt = el('option', '从衣柜选一件物品'); prompt.value = ''; picker.append(prompt);
    for (const item of wardrobe.items.filter(x => !itemIds.has(x.id))) { const o = el('option', `${item.category} · ${item.name}`); o.value = item.id; picker.append(o); }
    const displayItem = (itemId: string): void => {
      const item = wardrobe.items.find(x => x.id === itemId); if (!item) return;
      const current = tracked.find(x => x.itemId === itemId) || { itemId, state: 'stored' as const, location: '', condition: '' };
      const row = el('div', '', 'vv-item'), controls = el('div', '', 'vv-item-controls'); row.append(el('h4', item.name));
      const stateLabel = el('label', '穿戴状态'), state = el('select'); for (const [v, label] of Object.entries(ITEM_STATES)) { const o = el('option', label); o.value = v; state.append(o); } state.value = current.state; stateLabel.append(state);
      const locLabel = el('label', '具体位置'), location = el('input'); location.type = 'text'; location.maxLength = 160; location.value = current.location; location.placeholder = '例如：椅背、背包'; locLabel.append(location);
      const conditionLabel = el('label', '物品状况'), condition = el('input'); condition.type = 'text'; condition.maxLength = 160; condition.value = current.condition; condition.placeholder = '例如：完好、淋湿、破损'; conditionLabel.append(condition);
      state.addEventListener('change', () => { if (location.value === current.location) { if (state.value === 'worn') location.value = '身上'; else if (current.state === 'worn') location.value = ''; } });
      controls.append(stateLabel, locLabel, conditionLabel); row.append(controls);
      row.append(button('保存这件物品的状态', () => {
        if (dirty) { updateStatus('请先保存外观详情中的改动，再操作物品。'); return; }
        void run(async () => { const owner = getCurrentStoryChatKey(); await saveVisualItem(person.actorKey, person.name, scope, { itemId, state: state.value as ItemState, location: location.value, condition: condition.value }); if (!disposed && owner === getCurrentStoryChatKey() && host.isConnected) { notices.push('物品状态与衣柜穿搭已一并保存。'); render(); } });
      })); inventory.append(row);
    };
    addTools.append(picker, button('添加到本页', () => { if (!picker.value || itemIds.has(picker.value)) return; itemIds.add(picker.value); displayItem(picker.value); picker.selectedOptions[0]?.remove(); picker.value = ''; })); inventory.append(addTools);
    for (const item of tracked) displayItem(item.itemId);
    if (!wardrobe.items.length) inventory.append(el('p', '衣柜中还没有单品，请先在衣柜添加。', 'vv-note'));
    editor.append(inventory);
    editor.addEventListener('input', e => { const target = e.target as HTMLElement; if ([...inputs.values()].includes(target as HTMLTextAreaElement) || target === enabled || target === style) dirty = true; });
    host.replaceChildren(root);
    editor.disabled = !visualStorageReady() || isRefillMode();
    if (editor.disabled) updateStatus('聊天存储尚未就绪或正处于重填模式，请稍后重新打开。');
  }
  render();
  window.addEventListener(UB_EVENT.storyStateInvalidated, () => { if (!busy && !disposed && host.isConnected) checkCurrent(); }, { signal: life.signal });
  window.addEventListener(UB_EVENT.storyCacheChanged, () => { if (!busy && !disposed && host.isConnected) checkCurrent(); }, { signal: life.signal });
  return () => { disposed = true; life.abort(); generation?.abort(); };
}
