import{h as I,j as R,t as P}from"./chunk-FLTD2X3G.js";import"./chunk-WUQYLPCQ.js";import"./chunk-QMFSEDNI.js";import"./chunk-BHOLTSTJ.js";import"./chunk-3RG3TBYB.js";import{b as C}from"./chunk-JGEG7JYK.js";import{a as T}from"./chunk-DMREWB6K.js";import{Eb as w,Hb as k,Kb as h,Lb as D,Za as m}from"./chunk-GTX674ZB.js";import"./chunk-FRCE6KCF.js";import"./chunk-B6G5TDBW.js";import"./chunk-LNSRJWLH.js";import"./chunk-ZRW275W5.js";import{sb as y}from"./chunk-6EDYZ6GX.js";import{e as c}from"./chunk-S2XPWBVP.js";import"./chunk-BPAOTAJJ.js";import{v as O}from"./chunk-DBXVIRHG.js";import"./chunk-PU4WCAXP.js";import"./chunk-Z7OW6A7A.js";import"./chunk-EGDA7I4T.js";import"./chunk-3HOKKUOI.js";import"./chunk-CEC6YKAZ.js";import"./chunk-PSFJFJR5.js";import{a as d}from"./chunk-BOBZSG5M.js";function x(i){i.style.zIndex="",k(i)}function L(i){let e=i.filter(r=>r.case===1);return e.length?`<details class="ub-repair-case"><summary>${m("check")} 一致（${e.length}）——全数据保留</summary><div class="ub-repair-case-body">${e.map(r=>`<div class="ub-repair-row">${d(r.currentName)} · 保留 ${r.migratedRowCount??0} 行</div>`).join("")}</div></details>`:""}function E(i){let e=i.filter(r=>r.case===2);return e.length?`<details class="ub-repair-case" open><summary>${m("warning")} 列调整（${e.length}）——保留可用数据</summary><div class="ub-repair-case-body">${e.map(r=>{let a=r.cols;return`<div class="ub-repair-row ub-repair-c2">
        <div class="ub-repair-name">${d(r.standardName)} · 保留 ${r.migratedRowCount??0} 行 · 丢弃 ${a.dropped.length} 列内容</div>
        <div class="ub-repair-cols">
          ${a.missing.length?`<span class="ub-repair-col add">+ ${d(a.missing.join(", "))}</span>`:""}
          ${a.dropped.length?`<span class="ub-repair-col drop">− ${d(a.dropped.join(", "))}</span>`:""}
          ${a.aliases&&a.aliases.length?a.aliases.map(([u,f])=>`<span class="ub-repair-col alias">⇄ ${d(u)} → ${d(f)}</span>`).join(""):""}
        </div></div>`}).join("")}</div></details>`:""}function M(i){let e=i.filter(r=>r.case===3);return e.length?`<details class="ub-repair-case" open><summary>${m("plus")} 多余表（${e.length}）——由你决定去留</summary>
    <div class="ub-repair-case-body">
      <div class="ub-repair-bulk"><button class="ub-repair-bulk-btn" id="ubDbRepairKeepAll">全部保留</button><button class="ub-repair-bulk-btn" id="ubDbRepairDelAll">全部删除</button></div>
      ${e.map(r=>`<div class="ub-repair-row ub-repair-c3" data-sheet-key="${d(r.sheetKey)}"><span class="ub-repair-name">${d(r.currentName)}</span><span class="ub-repair-sp"></span><button class="ub-repair-toggle ${r.keep?"on":"off"}" data-sheet-key="${d(r.sheetKey)}">${r.keep?"保留":"删除"}</button></div>`).join("")}
    </div></details>`:""}function j(i){let e=i.filter(r=>r.case===4);return e.length?`<details class="ub-repair-case"><summary>🆕 待建空表（${e.length}）</summary><div class="ub-repair-case-body">${e.map(r=>`<div class="ub-repair-row">${d(r.standardName)}</div>`).join("")}</div></details>`:""}function z(i){let e=i.lengthOverflow;return e.rowCount?`<details class="ub-repair-case ub-repair-length" open>
    <summary>${m("warning")} 字数超限（共 ${e.rowCount} 行）——修复时将自动截断</summary>
    <div class="ub-repair-case-body">${e.items.map(r=>`<div class="ub-repair-row">${d(r.sheetName)} / ${d(r.columnName)}：${r.rowCount} 行</div>`).join("")}</div>
  </details>`:'<div class="ub-repair-length-none">字数超限：无</div>'}function Q(i,e=I){let r=document.getElementById("panelOverlay");if(!r)return;let a=i.summary,u=!1,f="未导出备份，确认修复",p=()=>{let s=document.getElementById("ubDbRepairConfirm");s&&(s.textContent=u?"确认修复":"未导出备份，确认修复")},v=y().style==="bridge"?" bridge-window bridge-module-db-repair":"";r.innerHTML=`<div class="panel-popup ub-repair-popup${v}" id="ubDbRepairOverlay">
    <style scoped>
      #ubDbRepairOverlay{max-width:560px;margin:8px auto;border:1px solid var(--divider,var(--sweet-border,#e0e0e0));border-radius:10px;overflow:hidden;background:var(--card,var(--sweet-card,var(--jade-surface-1,#fff)));max-height:88vh;max-height:88dvh;display:flex;flex-direction:column}
      #ubDbRepairOverlay .ub-repair-head{display:flex;align-items:center;gap:6px;padding:10px 12px;background:var(--text,var(--sweet-text,#111));color:var(--card,var(--sweet-card,var(--jade-surface-1,#fff)))}
      #ubDbRepairOverlay .ub-repair-title{font-size:14px;font-weight:600;flex:1}
      #ubDbRepairOverlay .ub-repair-warn{margin:8px 10px;padding:8px 10px;background:rgba(229,57,53,.12);border:1px solid #e53935;border-radius:6px;color:#e53935;font-size:11px;line-height:1.5}
      #ubDbRepairOverlay .ub-repair-tools{display:flex;gap:8px;padding:0 10px 4px}
      #ubDbRepairOverlay .ub-repair-backup{font-size:11px;padding:5px 10px;border:1px solid var(--divider,var(--sweet-border,#e0e0e0));border-radius:6px;cursor:pointer;background:var(--card,var(--sweet-card,var(--jade-surface-1,#fff)));color:var(--text,var(--sweet-text,#111))}
      #ubDbRepairOverlay .ub-repair-backup:disabled{opacity:.5;cursor:default}
      #ubDbRepairOverlay .ub-repair-summary{font-size:11px;color:var(--text-muted,var(--sweet-text-muted,#999));padding:4px 12px 6px}
      #ubDbRepairOverlay .ub-repair-body{padding:0 10px 8px;overflow:auto;flex:1}
      #ubDbRepairOverlay .ub-repair-length-none{padding:5px 2px;font-size:11px;color:var(--text-muted,var(--sweet-text-muted,#999))}
      #ubDbRepairOverlay .ub-repair-case{border:1px solid var(--divider,var(--sweet-border,#e0e0e0));border-radius:6px;margin:6px 0}
      #ubDbRepairOverlay .ub-repair-case summary{padding:6px 10px;font-size:12px;font-weight:600;cursor:pointer;color:var(--text,var(--sweet-text,#111))}
      #ubDbRepairOverlay .ub-repair-case-body{padding:4px 10px 8px}
      #ubDbRepairOverlay .ub-repair-row{display:flex;align-items:center;gap:6px;padding:4px 2px;font-size:11px;color:var(--text,var(--sweet-text,#111));border-bottom:1px dashed var(--divider,var(--sweet-border,#e0e0e0))}
      #ubDbRepairOverlay .ub-repair-row.ub-repair-c2{flex-direction:column;align-items:stretch;gap:4px}
      #ubDbRepairOverlay .ub-repair-row.ub-repair-c2 .ub-repair-name{flex:none}
      #ubDbRepairOverlay .ub-repair-col.alias{color:#3a5a7a}
      #ubDbRepairOverlay .ub-repair-row:last-child{border-bottom:none}
      #ubDbRepairOverlay .ub-repair-sp{flex:1}
      #ubDbRepairOverlay .ub-repair-name{flex:1}
      #ubDbRepairOverlay .ub-repair-cols{display:flex;gap:8px;flex-wrap:wrap;font-size:10px}
      #ubDbRepairOverlay .ub-repair-col.add{color:#2e7d32}#ubDbRepairOverlay .ub-repair-col.drop{color:#e53935}
      #ubDbRepairOverlay .ub-repair-alias{font-size:10px;color:var(--text-muted,var(--sweet-text-muted,#999))}
      #ubDbRepairOverlay .ub-repair-bulk{display:flex;gap:8px;margin-bottom:4px}
      #ubDbRepairOverlay .ub-repair-bulk-btn{font-size:11px;padding:3px 10px;border:1px solid var(--divider,var(--sweet-border,#e0e0e0));border-radius:5px;cursor:pointer;background:var(--card,var(--sweet-card,var(--jade-surface-1,#fff)));color:var(--text,var(--sweet-text,#111))}
      #ubDbRepairOverlay .ub-repair-toggle{font-size:11px;padding:3px 10px;border-radius:5px;cursor:pointer;border:1px solid}
      #ubDbRepairOverlay .ub-repair-toggle.on{background:#2e7d32;color:#fff;border-color:#2e7d32}
      #ubDbRepairOverlay .ub-repair-toggle.off{background:#e53935;color:#fff;border-color:#e53935}
      /* 深色：alias 深蓝/add 深绿/drop 深红在深色底对比不足，提亮 */
      #ubDbRepairOverlay.dark .ub-repair-col.alias{color:#5a8aaa}
      #ubDbRepairOverlay.dark .ub-repair-col.add{color:#4caf50}
      #ubDbRepairOverlay.dark .ub-repair-col.drop{color:#ef5350}
      #ubDbRepairOverlay .ub-repair-foot{display:flex;gap:8px;justify-content:flex-end;padding:8px 12px;border-top:1px solid var(--divider,var(--sweet-border,#e0e0e0))}
      #ubDbRepairOverlay .ub-repair-btn{font-size:12px;padding:6px 16px;border-radius:6px;cursor:pointer;border:1px solid var(--divider,var(--sweet-border,#e0e0e0));background:var(--card,var(--sweet-card,var(--jade-surface-1,#fff)));color:var(--text,var(--sweet-text,#111))}
      #ubDbRepairOverlay #ubDbRepairConfirm{background:#e53935;color:#fff;border-color:#e53935}
    </style>
    <div class="ub-repair-head"><span class="ub-repair-title">数据库模板修复 · ${d(e.subtitle)}</span><button class="settings-popup-close" id="panelClose" style="color:inherit;background:transparent;border:none;font-size:18px;cursor:pointer">×</button></div>
    <div class="ub-repair-warn">${m("warning")} 此操作将覆盖当前对话数据库，不可撤销。建议先导出备份。</div>
    <div class="ub-repair-tools"><button class="ub-repair-backup" id="ubDbRepairBackup">${m("download")} 先导出备份</button></div>
    <div class="ub-repair-summary">检测 ${i.sheets.length} 张表 · 一致 ${a.case1} · 列调整 ${a.case2} · 多余 ${a.case3} · 待建 ${a.case4} · 保留 ${a.rowsKept} 行 · 丢弃 ${a.droppedColumnCount} 列内容 · 字数超限 ${i.lengthOverflow.rowCount?i.lengthOverflow.rowCount+" 行":"无"}</div>
    <div class="ub-repair-body">
      ${z(i)}
      ${L(i.sheets)}
      ${E(i.sheets)}
      ${M(i.sheets)}
      ${j(i.sheets)}
    </div>
    <div class="ub-repair-foot"><button class="ub-repair-btn" id="ubDbRepairCancel">取消</button><button class="ub-repair-btn" id="ubDbRepairConfirm">${f}</button></div>
  </div>`,w(r),D(),r.style.zIndex="10003",r.classList.add("show");let l=i;r.onclick=async s=>{if(s.target===r||s.target.id==="panelClose"){if(h())return;x(r);return}let o=s.target;if(o.closest("#ubDbRepairCancel")||o.id==="ubDbRepairCancel"){x(r);return}if(o.closest("#ubDbRepairBackup")||o.id==="ubDbRepairBackup"){let t=O();if(t&&typeof t.exportJsonData=="function")try{await t.exportJsonData(),o.closest("#ubDbRepairBackup").disabled=!0,o.closest("#ubDbRepairBackup").textContent="已导出备份",u=!0,p()}catch(n){c()?.warning("导出失败："+String(n))}else try{let n=t?.exportTableAsJson?t.exportTableAsJson():null;if(!n){c()?.warning("导出失败：无数据");return}let g=new window.Blob([JSON.stringify(n)],{type:"application/json"});C(g,"统一状态栏-数据库备份.json"),o.closest("#ubDbRepairBackup").disabled=!0,o.closest("#ubDbRepairBackup").textContent="已导出备份",u=!0,p()}catch(n){c()?.warning("导出失败："+String(n))}return}if(o.closest("#ubDbRepairKeepAll")||o.id==="ubDbRepairKeepAll"){l.sheets.filter(t=>t.case===3).forEach(t=>t.keep=!0),r.querySelectorAll(".ub-repair-toggle").forEach(t=>{t.classList.add("on"),t.classList.remove("off"),t.textContent="保留"});return}if(o.closest("#ubDbRepairDelAll")||o.id==="ubDbRepairDelAll"){l.sheets.filter(t=>t.case===3).forEach(t=>t.keep=!1),r.querySelectorAll(".ub-repair-toggle").forEach(t=>{t.classList.remove("on"),t.classList.add("off"),t.textContent="删除"});return}let b=o.closest(".ub-repair-toggle");if(b){let t=b.getAttribute("data-sheet-key")||"",n=l.sheets.find(g=>g.sheetKey===t&&g.case===3);n&&(n.keep=!n.keep,b.classList.toggle("on",n.keep),b.classList.toggle("off",!n.keep),b.textContent=n.keep?"保留":"删除");return}if(o.closest("#ubDbRepairConfirm")||o.id==="ubDbRepairConfirm"){let t=document.getElementById("ubDbRepairConfirm");t&&(t.disabled=!0,t.textContent="修复中…");let n=await P(l,e,T);if(n.ok){let g=n.truncation?.rowCount||0;c()?.success(g>0?`数据库已对齐 ${e.subtitle}，已自动截断 ${g} 行超限数据`:`数据库已对齐 ${e.subtitle}`,"数据库模板修复"),n.warnings&&n.warnings.length>0&&c()?.warning(n.warnings.join("；"),"数据库模板修复 · 插件告警"),x(r);let $=document.getElementById("tab-tables");$&&($.innerHTML="")}else c()?.error(n.error||"修复失败","数据库模板修复"),t&&(t.disabled=!1,p());return}}}function G(i){let e=document.getElementById("panelOverlay");if(!e)return;let r=!1,a=!1,u=y().style==="bridge"?" bridge-window bridge-module-db-repair":"";e.innerHTML=`<div class="panel-popup ub-repair-popup${u}" id="ubTplPresetOverlay">
    <style scoped>
      #ubTplPresetOverlay{max-width:460px;margin:8px auto;border:1px solid var(--divider,var(--sweet-border,#e0e0e0));border-radius:10px;overflow:hidden;background:var(--card,var(--sweet-card,var(--jade-surface-1,#fff)));max-height:88vh;max-height:88dvh;display:flex;flex-direction:column}
      #ubTplPresetOverlay .ub-repair-head{display:flex;align-items:center;gap:6px;padding:10px 12px;background:var(--text,var(--sweet-text,#111));color:var(--card,var(--sweet-card,var(--jade-surface-1,#fff)))}
      #ubTplPresetOverlay .ub-repair-title{font-size:14px;font-weight:600;flex:1}
      #ubTplPresetOverlay .ub-import-body{padding:12px;display:flex;flex-direction:column;gap:12px;overflow:auto;flex:1}
      #ubTplPresetOverlay .ub-imp-label{font-size:12px;font-weight:600;color:var(--text,var(--sweet-text,#111));margin-bottom:6px}
      #ubTplPresetOverlay .ub-imp-seg{display:inline-flex;border:1px solid var(--divider,var(--sweet-border,#e0e0e0));border-radius:6px;overflow:hidden;width:100%}
      #ubTplPresetOverlay .ub-imp-btn{flex:1;font-size:11px;padding:6px 8px;border:none;line-height:1.5;cursor:pointer;background:var(--card,var(--sweet-card,var(--jade-surface-1,#fff)));color:var(--text,var(--sweet-text,#111));border-right:1px solid var(--divider,var(--sweet-border,#e0e0e0))}
      #ubTplPresetOverlay .ub-imp-btn:last-child{border-right:none}
      #ubTplPresetOverlay .ub-imp-btn.active{background:var(--text,var(--sweet-text,#111));color:var(--card,var(--sweet-card,var(--jade-surface-1,#fff)));font-weight:600}
      #ubTplPresetOverlay .ub-imp-desc{font-size:10px;color:var(--text-muted,var(--sweet-text-muted,#999));margin-top:4px;line-height:1.5}
      #ubTplPresetOverlay .ub-imp-note{font-size:11px;color:var(--text-muted,var(--sweet-text-muted,#999));line-height:1.5;padding:8px 10px;border:1px dashed var(--divider,var(--sweet-border,#e0e0e0));border-radius:6px}
      #ubTplPresetOverlay .ub-repair-btn{font-size:12px;padding:6px 16px;border-radius:6px;cursor:pointer;border:1px solid var(--divider,var(--sweet-border,#e0e0e0));background:var(--card,var(--sweet-card,var(--jade-surface-1,#fff)));color:var(--text,var(--sweet-text,#111))}
      #ubTplPresetOverlay .ub-repair-btn:disabled{opacity:.5;cursor:default}
      #ubTplPresetOverlay #ubTplPresetConfirm{background:#2e7d32;color:#fff;border-color:#2e7d32}
      #ubTplPresetOverlay .ub-repair-foot{display:flex;gap:8px;justify-content:flex-end;padding:8px 12px;border-top:1px solid var(--divider,var(--sweet-border,#e0e0e0))}
    </style>
    <div class="ub-repair-head"><span class="ub-repair-title">模板导入为全局预设</span><button class="settings-popup-close" id="panelClose" style="color:inherit;background:transparent;border:none;font-size:18px;cursor:pointer">×</button></div>
    <div class="ub-import-body">
      <div>
        <div class="ub-imp-label">表格分组</div>
        <div class="ub-imp-seg">
          <button class="ub-imp-btn${r?"":" active"}" data-grouped="0">非分组版</button>
          <button class="ub-imp-btn${r?" active":""}" data-grouped="1">分组版</button>
        </div>
        <div class="ub-imp-desc">非分组版：全部 13 张表统一默认同组（-1），按同一节奏单次请求更新。分组版：角色与关系 4 表（主角信息/重要角色表/在场角色表/人物关系表）归分组 2、其余 9 张世界与剧情表归分组 1，按不同节奏更新。</div>
      </div>
      <div>
        <div class="ub-imp-label">兼容版本</div>
        <div class="ub-imp-seg">
          <button class="ub-imp-btn${a?"":" active"}" data-nofilter="0">标准版</button>
          <button class="ub-imp-btn${a?" active":""}" data-nofilter="1">8.9.2以下适配版</button>
        </div>
        <div class="ub-imp-desc">标准版带 SQL 过滤模板（备忘录/地点/人物关系表，仅定制版和 8.8.2 以上插件支持）。适配版清空这些表的发送模板（回退为整表发送），兼容老版本插件；不确定时选这个。</div>
      </div>
      <div class="ub-imp-note">仅把所选模板存为数据库「全局模板预设」并设为当前默认，<b>不影响当前对话的任何数据</b>，也不改动状态栏设置。新开对话才会使用新模板。</div>
    </div>
    <div class="ub-repair-foot"><button class="ub-repair-btn" id="ubTplPresetCancel">取消</button><button class="ub-repair-btn" id="ubTplPresetConfirm">导入</button></div>
  </div>`,w(e),D(),e.style.zIndex="10003",e.classList.add("show");let f=()=>{e.querySelectorAll(".ub-imp-btn[data-grouped]").forEach(p=>p.classList.toggle("active",p.getAttribute("data-grouped")===(r?"1":"0"))),e.querySelectorAll(".ub-imp-btn[data-nofilter]").forEach(p=>p.classList.toggle("active",p.getAttribute("data-nofilter")===(a?"1":"0")))};e.onclick=p=>{if(p.target===e||p.target.id==="panelClose"){if(h())return;x(e);return}let v=p.target,l=v.closest(".ub-imp-btn[data-grouped]");if(l){r=l.getAttribute("data-grouped")==="1",f();return}let s=v.closest(".ub-imp-btn[data-nofilter]");if(s){a=s.getAttribute("data-nofilter")==="1",f();return}if(v.closest("#ubTplPresetCancel")||v.id==="ubTplPresetCancel"){x(e);return}if(v.closest("#ubTplPresetConfirm")||v.id==="ubTplPresetConfirm"){let o=`${r?"分组版":"非分组版"}${a?" · 无角色过滤":" · 标准版"}`;x(e),i({grouped:r,noFilter:a},o);return}}}function U(i){let e=document.getElementById("panelOverlay");if(!e)return;let r=y().style==="bridge"?" bridge-window bridge-module-db-repair":"";e.innerHTML=`<div class="panel-popup ub-repair-popup${r}" id="ubDbImportOverlay">
    <style scoped>
      #ubDbImportOverlay{max-width:460px;margin:8px auto;border:1px solid var(--divider,var(--sweet-border,#e0e0e0));border-radius:10px;overflow:hidden;background:var(--card,var(--sweet-card,var(--jade-surface-1,#fff)));max-height:88vh;max-height:88dvh;display:flex;flex-direction:column}
      #ubDbImportOverlay .ub-repair-head{display:flex;align-items:center;gap:6px;padding:10px 12px;background:var(--text,var(--sweet-text,#111));color:var(--card,var(--sweet-card,var(--jade-surface-1,#fff)))}
      #ubDbImportOverlay .ub-repair-title{font-size:14px;font-weight:600;flex:1}
      #ubDbImportOverlay .ub-repair-warn{margin:8px 10px;padding:8px 10px;background:rgba(229,57,53,.12);border:1px solid #e53935;border-radius:6px;color:#e53935;font-size:11px;line-height:1.5}
      #ubDbImportOverlay .ub-repair-body{padding:10px 12px;overflow:auto;flex:1;display:flex;flex-direction:column;gap:10px}
      #ubDbImportOverlay .ub-import-section{border:1px solid var(--divider,var(--sweet-border,#e0e0e0));border-radius:8px;padding:10px}
      #ubDbImportOverlay .ub-import-label{font-size:12px;font-weight:600;color:var(--text,var(--sweet-text,#111));margin-bottom:6px}
      #ubDbImportOverlay .ub-import-hint{font-size:11px;color:var(--text-muted,var(--sweet-text-muted,#999));margin-top:4px}
      #ubDbImportOverlay .ub-import-row{display:flex;gap:6px;align-items:center}
      #ubDbImportOverlay select{flex:1;font-size:11px;padding:4px 6px;border:1px solid var(--divider,var(--sweet-border,#e0e0e0));border-radius:6px;background:var(--card,var(--sweet-card,var(--jade-surface-1,#fff)));color:var(--text,var(--sweet-text,#111))}
      #ubDbImportOverlay .ub-repair-btn{font-size:12px;padding:6px 12px;border-radius:6px;cursor:pointer;border:1px solid var(--divider,var(--sweet-border,#e0e0e0));background:var(--card,var(--sweet-card,var(--jade-surface-1,#fff)));color:var(--text,var(--sweet-text,#111))}
      #ubDbImportOverlay .ub-repair-btn:disabled{opacity:.5;cursor:default}
      #ubDbImportOverlay .ub-repair-foot{display:flex;gap:8px;justify-content:flex-end;padding:8px 12px;border-top:1px solid var(--divider,var(--sweet-border,#e0e0e0))}
    </style>
    <div class="ub-repair-head"><span class="ub-repair-title">导入模板修复 · 选择模板来源</span><button class="settings-popup-close" id="panelClose" style="color:inherit;background:transparent;border:none;font-size:18px;cursor:pointer">×</button></div>
    <div class="ub-repair-warn">${m("warning")} 导入的模板将作为本次修复的"标准"，覆盖当前对话数据库。请确认来源可信（ORM/SQL 模板可执行，勿导入陌生来源）。</div>
    <div class="ub-repair-body">
      <div class="ub-import-section">
        <div class="ub-import-label">方式一：选择本地 JSON 文件</div>
        <div class="ub-import-row"><button class="ub-repair-btn" id="ubImportFile">${m("folder")} 选择文件…</button></div>
        <div class="ub-import-hint">数据库模板导出的 .json（chatSheets 结构）。</div>
        <input type="file" id="ubImportFileInput" accept=".json,application/json" style="display:none">
      </div>
      <div class="ub-import-section">
        <div class="ub-import-label">方式二：从已有模板预设选择</div>
        <div class="ub-import-row">
          <select id="ubImportPreset"></select>
          <button class="ub-repair-btn" id="ubImportPresetConfirm">使用该预设</button>
        </div>
        <div class="ub-import-hint">来自数据库插件全局模板预设库。</div>
      </div>
    </div>
    <div class="ub-repair-foot"><button class="ub-repair-btn" id="ubImportCancel">取消</button></div>
  </div>`;let a=O(),u=e.querySelector("#ubImportPreset"),f=e.querySelector("#ubImportPresetConfirm"),p=a&&typeof a.getTemplatePresetNames=="function"?a.getTemplatePresetNames()||[]:null;if(!p||!p.length)u&&(u.innerHTML='<option value="">（无可用的全局预设）</option>',u.disabled=!0),f&&(f.disabled=!0);else for(let l of p){let s=document.createElement("option");s.value=String(l),s.textContent=String(l),u?.appendChild(s)}w(e),D(),e.style.zIndex="10003",e.classList.add("show");let v=(l,s)=>{x(e),i(l,s)};e.onclick=l=>{if(l.target===e||l.target.id==="panelClose"){if(h())return;x(e);return}let s=l.target;if(s.closest("#ubImportCancel")||s.id==="ubImportCancel"){x(e);return}if(s.closest("#ubImportFile")||s.id==="ubImportFile"){e.querySelector("#ubImportFileInput")?.click();return}if(s.closest("#ubImportPresetConfirm")||s.id==="ubImportPresetConfirm"){let o=u?.value||"";if(!o){c()?.warning("请先选择一个预设");return}let b=a&&typeof a.getTableTemplate=="function"?a.getTableTemplate({scope:"global",presetName:o}):null;if(!b){c()?.error("读取预设失败："+o);return}let t=R(b);if(!t.ok){c()?.error(t.error||"预设不是合法模板");return}v(b,`导入模板：${o}`);return}},e.querySelector("#ubImportFileInput")?.addEventListener("change",async l=>{let s=l.target.files?.[0];if(s)try{let o=await s.text(),b=JSON.parse(o),t=R(b);if(!t.ok){c()?.error(t.error||"文件不是合法模板");return}v(b,`导入模板：${s.name.replace(/\.json$/i,"")}`)}catch(o){c()?.error("读取/解析文件失败："+String(o?.message||o))}})}export{U as showDbImportChooserPopup,Q as showDbRepairPopup,G as showTemplateImportPresetPopup};
