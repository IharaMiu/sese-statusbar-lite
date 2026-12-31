import{D as ze,a as Ce,b as A,c as H,d as I,e as j,f as q,g as f,h as $,i as u,j as h,k as Te,l as $e,m as _,o as X,p as Me,q as Le,r as Oe,s as Ae,t as Ee,u as He,v as _e,w as Z}from"./chunk-5RWKD5OC.js";import{A as ke,C as Se,e as D,f as T,g as F,h as xe,r as ve,t as ye,v as we}from"./chunk-QEYYGYAN.js";import{a as B}from"./chunk-HU7DWV6M.js";import{Ia as be,Ja as he,La as me,Oa as ge,Pa as fe,c as g}from"./chunk-JZ7ZH47U.js";import"./chunk-FRCE6KCF.js";import"./chunk-TLQG5C4U.js";import{ga as J,ka as se,la as de,ma as pe,na as le,oa as ue}from"./chunk-HQYK6GFD.js";import"./chunk-C4IEU6CM.js";import{lb as N}from"./chunk-PAGHQL7E.js";import"./chunk-S2XPWBVP.js";import"./chunk-BPAOTAJJ.js";import{w as ce,x as ie}from"./chunk-CRYZ35NE.js";import"./chunk-PU4WCAXP.js";import"./chunk-Z7OW6A7A.js";import"./chunk-EGDA7I4T.js";import"./chunk-3HOKKUOI.js";import"./chunk-CEC6YKAZ.js";import"./chunk-PSFJFJR5.js";import{a as p}from"./chunk-BOBZSG5M.js";function Qe(a,e){let t=ce(a);if(a==="NSFW信息表"&&(!t||!t.content||t.content.length<=1)&&(e==="性爱次数"||e==="调教值")){let d=0;for(let i of Me()){let c=e==="性爱次数"?i.sexCount:i.trainScore;c>d&&(d=c)}return d}if(!t||!t.content)return 0;let n=t.content[0].indexOf(e);if(n===-1)return 0;let o=0;for(let d=1;d<t.content.length;d++){let i=X(t.content[d][n]);i>o&&(o=i)}return o}function y(a,e){return(e>0?Math.min(a,e):0)+"/"+e}function Ne(a,e,t){switch(e){case">=":return a>=t;case">":return a>t;case"<=":return a<=t;case"<":return a<t;default:return a===t}}function Je(a,e,t){switch(e){case">":return a>t;case"<=":return a<=t;case"<":return a<t;case"==":return a===t;default:return a>=t}}function Y(a){switch(a.type){case"calendar-event":case"daily-action":case"window-action":case"real-clock":case"session-duration":case"streak-window":return!0;case"compound":return a.conditions.some(e=>Y(e));default:return!1}}function Xe(a){let e=J();if(!e)return!1;let t=le(e);if(!t)return!1;switch(a.match){case"date":return t===a.date;case"anniversary":return t===a.anniversary;case"range":return a.range?se(t,a.range):!1;case"season":return de(t)===a.season;case"weekday":return a.weekday?a.weekday.includes(ue(e)):!1}return!1}function De(a){switch(a.type){case"numeric-threshold":{let e=a,t=X(ie(e.table,e.row,e.col));return{text:y(t,e.value),complete:Ne(t,e.op,e.value)}}case"numeric-any-row":{let e=a,t=Qe(e.table,e.col);return{text:y(t,e.value),complete:Ne(t,e.op,e.value)}}case"counter-rows":{let e=a,t=Le(e.table,e.filter);return{text:y(t,e.value),complete:Je(t,e.op,e.value)}}case"collection":{let e=a,t=Oe(e.table,e.col);return{text:y(t,e.value),complete:t>=e.value}}case"enum-state":{let e=a,t=Ae(e.table,e.col,e.value);return{text:t?"1/1":"0/1",complete:t}}case"age-range-rows":{let e=a,t=Ee(e.table,e.col,e.min,e.max);return{text:y(t,e.value),complete:t>=e.value}}case"cross-table-numeric":{let e=a,t=He(e);return{text:y(t,e.value),complete:t>=e.value}}case"counter-store":{let e=a,t=F(e.counter);return{text:y(t,e.value),complete:t>=e.value}}case"snapshot-delta":{let e=a,t=Z[e.getter],r=typeof t=="function"?t():0,n=F(e.counter)+Math.max(0,r-xe(e.counter));return{text:y(n,e.value),complete:n>=e.value}}case"chat-snapshot-delta":{let e=a,t=F(e.counter);return{text:y(t,e.value),complete:t>=e.value}}case"individuals-delta":{let e=a,t=_e(e.presenceTable,e.presenceNameCol,e.numTable,e.nameCol,e.numCol),r=Object.keys(t);if(r.length<e.presenceMin)return{text:"0/1",complete:!1};let n=0;for(let d of r){let i=t[d],c=ve(e.counter,d);c!=null&&i-c>=e.minDelta&&n++}let o=n>=e.minIncreased;return{text:o?"1/1":"0/1",complete:o}}case"feature-event":return{text:"等待触发",complete:!1};case"streak-window":{let e=a,t=ye(e.event);if(!t)return{text:"0/"+e.value+" · 待触发",complete:!1};let n=Date.now()-t.lastTs<=e.window,o=n?t.count:0,d=n&&o>=e.value;return{text:o+"/"+e.value+" · "+(n?"窗口内":"超窗"),complete:d}}case"session-duration":{let e=a,t=we(),r=Date.now(),n=t>0?(r-t)/6e4:0,o=Math.floor(n);return{text:y(o,e.minutes),complete:n>=e.minutes}}case"meta":{let e=a,t=0,r=0;if(e.depIds&&e.depIds.length){t+=e.depIds.length;for(let o of e.depIds)T(o)&&r++}if(e.matchCat){let o=A().filter(d=>d.cat===e.matchCat&&!d.hidden&&!d.id.startsWith("_"));t+=o.length;for(let d of o)T(d.id)&&r++}let n=t===0||r===t;return{text:t>0?r+"/"+t:"0/0",complete:n}}case"compound":{let e=a,t=e.conditions.length,r=0;for(let n of e.conditions)De(n).complete&&r++;return{text:t>0?r+"/"+t:"0/0",complete:t===0||r===t}}case"calendar-event":{let t=Xe(a);return{text:t?"1/1":"0/1",complete:t}}case"daily-action":{let e=a,t=J();if(!t)return{text:"0/"+(e.value??1),complete:!1};let r=ke(e.action),n=r&&r.date===t?r.count:0,o=e.value??1;return{text:y(n,o),complete:n>=o}}case"window-action":{let e=a,t=Se(e.action),r=pe(),n=t&&r&&t.windowId===r?t.count:0;return{text:y(n,e.value)+" · 本季",complete:n>=e.value}}case"real-clock":{let e=a,t=I(),r=!e.weekday||e.weekday.length===0||e.weekday.includes(t.weekday);return r&&j(t.hour,e.from,e.to)?{text:"1/1",complete:!0}:{text:"此刻 "+t.hhmm+(r?"":" · 不在限定日"),complete:!1}}case"tier-at-least":{let e=a,t=_(),r=Math.round(t.completion*100),n=$e(e.tier);return{text:r+"% / "+n+"%",complete:t.tier+1>=e.tier}}case"current-value":{let e=a,t=Z[e.getter],r=typeof t=="function"?t():0;return{text:y(r,e.value),complete:r>=e.value}}default:return{text:"",complete:!1}}}function ee(a){try{return De(a.observe)}catch{return{text:"",complete:!1}}}function Ze(a,e){return a==="original"?"center":e}var W='"Noto Serif SC","Source Han Serif SC","Songti SC","STSong","SimSun",serif',Ie='"Noto Sans SC","PingFang SC","Microsoft YaHei","Hiragino Sans GB",system-ui,sans-serif';function K(){try{if(window.parent&&window.parent.document)return window.parent.document}catch{}return document}function Pe(a){return $(H(a.id))}var ea=`
#ub-ach-notify-stack{
  position:fixed; top:12px; z-index:100002;
  display:flex; flex-direction:column; gap:10px;
  pointer-events:none;
  font-family:${Ie};
}
#ub-ach-notify-stack.ub-an-align-left{left:12px;right:auto;align-items:flex-start;}
#ub-ach-notify-stack.ub-an-align-center{left:50%;right:auto;transform:translateX(-50%);align-items:center;}
#ub-ach-notify-stack.ub-an-align-right{right:12px;left:auto;align-items:flex-end;}
#ub-ach-notify-stack .ub-an-card{pointer-events:auto;}

/* ===== 卡片基底 ===== */
.ub-an-card{position:relative;border-radius:14px;padding:18px 20px;font-family:${Ie};overflow:hidden;cursor:pointer;transition:filter .18s ease,box-shadow .18s ease;}
.ub-an-card:hover{filter:brightness(1.06);}
.ub-an-card .ub-an-close{position:absolute;top:10px;right:12px;width:20px;height:20px;border:none;background:transparent;color:currentColor;opacity:.45;cursor:pointer;font-size:15px;line-height:1;display:flex;align-items:center;justify-content:center;border-radius:5px;z-index:3;padding:0;}
.ub-an-card .ub-an-close:hover{opacity:1;background:rgba(255,255,255,.1);}
.ub-an-card .ub-an-head .ub-an-cup,.ub-an-card .ub-an-name .ub-an-cup{margin-right:7px;}

/* ===== r3 传说 ===== */
.ub-an-card.r3{
  width:320px;
  background:linear-gradient(160deg,#2a200a 0%,#15110a 60%,#100c06 100%);
  box-shadow:0 0 0 1px ${u(3,.35)},0 4px 18px rgba(0,0,0,.4),0 0 26px rgba(255,180,0,.42),0 0 64px rgba(255,150,0,.22),inset 0 1px 0 rgba(255,225,150,.12);
  color:#fdf6e3;
}
.ub-an-card.r3::before{content:"";position:absolute;inset:0;border-radius:inherit;padding:1.5px;background:linear-gradient(135deg,#ffe580,${f[3]} 30%,#ffa500 70%,#ffd84d);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;pointer-events:none;}
.ub-an-card.r3::after{content:"";position:absolute;left:24px;right:24px;top:0;height:1px;background:linear-gradient(90deg,transparent,${u(3,.7)},transparent);}
.ub-an-card.r3:hover{box-shadow:0 0 0 1px ${u(3,.45)},0 5px 20px rgba(0,0,0,.45),0 0 34px rgba(255,180,0,.5),0 0 76px rgba(255,150,0,.28),inset 0 1px 0 rgba(255,225,150,.16);}
.ub-an-card.r3 .ub-an-head{font-family:${W};font-size:13.5px;letter-spacing:.28em;font-weight:600;margin-bottom:12px;background:linear-gradient(95deg,#ffe580,${f[3]},#ffb347);-webkit-background-clip:text;background-clip:text;color:transparent;}
.ub-an-card.r3 .ub-an-name{font-family:${W};font-size:24px;font-weight:700;line-height:1.25;margin-bottom:10px;color:#fdf6e3;}
.ub-an-card.r3 .ub-an-quote{font-size:13.5px;line-height:1.62;color:#e6d6ac;margin-bottom:12px;}
.ub-an-card.r3 .ub-an-quote .ub-an-qm{color:${u(3,.55)};}
.ub-an-card.r3 .ub-an-meta{display:flex;align-items:center;justify-content:space-between;gap:12px;}
.ub-an-card.r3 .ub-an-cat{font-size:12px;letter-spacing:.14em;color:#b5a374;}
.ub-an-card.r3 .ub-an-rating{font-size:13px;letter-spacing:.08em;color:#ffd84d;}
.ub-an-card.r3 .ub-an-her{font-family:${W};font-size:11.5px;color:rgba(230,214,172,.7);margin-top:10px;letter-spacing:.1em;}
.ub-an-card.r3 .ub-an-goto{position:absolute;right:14px;bottom:12px;font-size:11.5px;color:rgba(255,216,77,.75);letter-spacing:.06em;cursor:pointer;z-index:3;padding:2px 4px;border-radius:4px;}
.ub-an-card.r3 .ub-an-goto:hover{color:#ffd84d;background:${u(3,.12)};}

/* ===== r2 史诗 ===== */
.ub-an-card.r2{
  width:280px;
  background:linear-gradient(160deg,#1f1535 0%,#140c22 100%);
  box-shadow:0 0 0 1px ${u(2,.3)},0 4px 14px rgba(0,0,0,.36),0 0 20px ${u(2,.4)},inset 0 1px 0 rgba(200,150,255,.1);
  color:#f2ecfa;
}
.ub-an-card.r2::before{content:"";position:absolute;inset:0;border-radius:inherit;padding:1.5px;background:linear-gradient(135deg,#c084fc,${f[2]} 45%,#5a189a);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;pointer-events:none;}
.ub-an-card.r2:hover{box-shadow:0 0 0 1px ${u(2,.4)},0 5px 16px rgba(0,0,0,.4),0 0 26px ${u(2,.5)};}
.ub-an-card.r2 .ub-an-head{font-size:16px;font-weight:600;margin-bottom:8px;}
.ub-an-card.r2 .ub-an-head .ub-an-tag{background:linear-gradient(95deg,#c084fc,${f[2]});-webkit-background-clip:text;background-clip:text;color:transparent;margin-right:4px;}
.ub-an-card.r2 .ub-an-quote{font-size:13px;line-height:1.62;color:#cfc3e0;margin-bottom:9px;}
.ub-an-card.r2 .ub-an-quote .ub-an-qm{color:${u(2,.6)};}
.ub-an-card.r2 .ub-an-cat{font-size:11.5px;letter-spacing:.14em;color:#a896c4;}
/* 段位勋章落款行较长，避开右下角「成就簿 →」跳转热区 */
.ub-an-card.r2 .ub-an-cat.ub-an-tier-cat{padding-right:64px;}
.ub-an-card.r2 .ub-an-goto{position:absolute;right:12px;bottom:10px;font-size:11.5px;color:rgba(192,132,252,.75);letter-spacing:.06em;cursor:pointer;z-index:3;padding:2px 4px;border-radius:4px;}
.ub-an-card.r2 .ub-an-goto:hover{color:#c084fc;background:${u(2,.14)};}
.ub-an-card.r2 .ub-an-close{color:#cfc3e0;}

/* ===== r1 罕见 ===== */
.ub-an-card.r1{
  width:260px;padding:14px 16px;border-radius:10px;
  background:linear-gradient(160deg,#131a2b 0%,#0c111c 100%);
  box-shadow:0 0 0 1px ${u(1,.4)},0 3px 12px rgba(0,0,0,.34),0 0 14px ${u(1,.18)};
  color:#e6ecf7;
}
.ub-an-card.r1::before{content:"";position:absolute;left:0;top:10px;bottom:10px;width:3px;border-radius:2px;background:${f[1]};}
.ub-an-card.r1 .ub-an-head{font-size:14.5px;font-weight:600;margin-bottom:5px;}
.ub-an-card.r1 .ub-an-head .ub-an-tag{color:${f[1]};margin-right:4px;}
.ub-an-card.r1 .ub-an-quote{font-size:12px;line-height:1.6;color:#a9b6cc;}
.ub-an-card.r1 .ub-an-quote .ub-an-qm{color:${u(1,.55)};}
.ub-an-card.r1 .ub-an-close{color:#a9b6cc;top:8px;right:10px;}

/* ===== r0 常见 ===== */
.ub-an-card.r0{
  width:220px;padding:11px 14px;border-radius:8px;
  background:#1c1c22;box-shadow:0 0 0 1px ${u(0,.28)},0 2px 8px rgba(0,0,0,.3);
  color:#c8c8d0;
}
.ub-an-card.r0:hover{filter:brightness(1.08);box-shadow:0 0 0 1px ${u(0,.4)},0 3px 10px rgba(0,0,0,.36);}
.ub-an-card.r0 .ub-an-head{font-size:13.5px;font-weight:500;margin-bottom:4px;color:#d2d2da;}
.ub-an-card.r0 .ub-an-head .ub-an-tag{color:${f[0]};margin-right:6px;}
.ub-an-card.r0 .ub-an-quote{font-size:11.5px;line-height:1.55;color:#888894;}
.ub-an-card.r0 .ub-an-quote .ub-an-qm{color:${u(0,.5)};}
.ub-an-card.r0 .ub-an-close{color:#888894;top:7px;right:9px;width:16px;height:16px;font-size:13px;}

/* ===== 汇总卡（同批 ≥5，按本批最高 rarity 定档）===== */
.ub-an-card.ub-an-summary{width:300px;padding:16px 18px;}
.ub-an-card.ub-an-summary .ub-an-s-title{font-size:15.5px;font-weight:600;margin-bottom:4px;}
.ub-an-card.ub-an-summary .ub-an-s-title .ub-an-tag{background:linear-gradient(95deg,#c084fc,${f[2]});-webkit-background-clip:text;background-clip:text;color:transparent;margin-right:4px;}
.ub-an-card.ub-an-summary .ub-an-s-sub{font-size:12px;color:#a896c4;letter-spacing:.1em;margin-bottom:10px;}
.ub-an-card.ub-an-summary ul{list-style:none;padding:0;margin:0;}
.ub-an-card.ub-an-summary li{font-size:12.5px;line-height:1.55;color:#cfc3e0;padding:5px 0;border-top:1px solid ${u(2,.15)};}
.ub-an-card.ub-an-summary li:first-child{border-top:none;}
.ub-an-card.ub-an-summary li b{color:#f2ecfa;font-weight:600;margin-right:4px;}
.ub-an-card.ub-an-summary li .ub-an-qm{color:${u(2,.55)};}
/* 汇总卡按最高 rarity 取色：r3 金 / r2 紫（默认）/ r1 蓝 / r0 灰，复用各档已定义配色 */
.ub-an-card.ub-an-summary.r3 .ub-an-s-title .ub-an-tag{background:linear-gradient(95deg,#ffe580,${f[3]},#ffb347);-webkit-background-clip:text;background-clip:text;color:transparent;}
.ub-an-card.ub-an-summary.r3 .ub-an-s-sub{color:#b5a374;}
.ub-an-card.ub-an-summary.r3 li{color:#e6d6ac;border-top-color:${u(3,.15)};}
.ub-an-card.ub-an-summary.r3 li b{color:#fdf6e3;}
.ub-an-card.ub-an-summary.r1 .ub-an-s-sub{color:#a9b6cc;}
.ub-an-card.ub-an-summary.r1 li{color:#a9b6cc;border-top-color:${u(1,.15)};}
.ub-an-card.ub-an-summary.r1 li b{color:#e6ecf7;}
.ub-an-card.ub-an-summary.r0 .ub-an-s-sub{color:#888894;}
.ub-an-card.ub-an-summary.r0 li{color:#888894;border-top-color:${u(0,.15)};}
.ub-an-card.ub-an-summary.r0 li b{color:#d2d2da;}

/* ===== r3 粒子 & 边框金光流转 & 入场 ===== */
.ub-an-particles{position:absolute;left:50%;top:42%;width:0;height:0;pointer-events:none;z-index:2;}
.ub-an-particles .ub-an-pt{position:absolute;left:0;top:0;width:5px;height:5px;border-radius:50%;background:radial-gradient(circle,#fff3c0,${f[3]} 40%,rgba(255,165,0,0) 75%);opacity:0;}
.ub-an-card.r3.ub-an-burst .ub-an-particles .ub-an-pt{animation:ub-an-burst 2s cubic-bezier(.18,.7,.3,1) forwards;}
@keyframes ub-an-burst{0%{transform:translate(0,0) scale(.2);opacity:0;}12%{opacity:1;}100%{transform:translate(var(--tx),var(--ty)) scale(1);opacity:0;}}
.ub-an-card.r3 .ub-an-shimmer{position:absolute;inset:-2px;border-radius:inherit;pointer-events:none;z-index:0;background:conic-gradient(from 0deg,transparent 0deg,${u(3,.25)} 40deg,transparent 80deg,transparent 360deg);animation:ub-an-spin 6s linear infinite;mask:radial-gradient(farthest-side,transparent calc(100% - 3px),#000 calc(100% - 3px));-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 3px),#000 calc(100% - 3px));}
@keyframes ub-an-spin{to{transform:rotate(360deg);}}
.ub-an-card.r3.ub-an-burst{animation:ub-an-pop .5s cubic-bezier(.2,.8,.3,1) both;}
@keyframes ub-an-pop{0%{transform:scale(.82);opacity:0;}60%{opacity:1;}100%{transform:scale(1);opacity:1;}}
.ub-an-card.r2.ub-an-enter{animation:ub-an-slide-y .45s ease-out both;}
@keyframes ub-an-slide-y{from{transform:translateY(-14px);opacity:0;}to{transform:translateY(0);opacity:1;}}
.ub-an-card.r1.ub-an-enter{animation:ub-an-slide-x .4s ease-out both;}
@keyframes ub-an-slide-x{from{transform:translateX(22px);opacity:0;}to{transform:translateX(0);opacity:1;}}
.ub-an-card.r0.ub-an-enter{animation:ub-an-fadein .35s ease-out both;}
.ub-an-card.ub-an-summary.ub-an-enter{animation:ub-an-slide-y .45s ease-out both;}
@keyframes ub-an-fadein{from{opacity:0;}to{opacity:1;}}

/* ===== r3 6 主题风格微调（稀有度配色跨主题统一，主题只改风格）===== */
.ub-an-theme-ancient .ub-an-card.r3{background:linear-gradient(160deg,#2a1410 0%,#1a0e0a 100%);font-family:${W};border-radius:10px;}
.ub-an-theme-ancient .ub-an-card.r3::before{background:linear-gradient(135deg,#d4a017,#b8860b 45%,#8b6914);}
.ub-an-theme-ancient .ub-an-card.r3::after{background:linear-gradient(90deg,transparent,rgba(212,160,23,.6),transparent);}
.ub-an-theme-ancient .ub-an-card.r3 .ub-an-head{background:linear-gradient(95deg,#f0d080,#d4a017);-webkit-background-clip:text;background-clip:text;color:transparent;}
.ub-an-theme-flirtatious .ub-an-card.r3{border-radius:20px;background:linear-gradient(160deg,#2a1a35 0%,#1a1028 100%);box-shadow:0 0 0 1px ${u(3,.3)},0 4px 18px rgba(0,0,0,.4),0 0 22px rgba(255,120,200,.3),0 0 40px rgba(255,165,0,.25);}
.ub-an-theme-flirtatious .ub-an-card.r3::before{background:linear-gradient(135deg,#ffd1ec,${f[3]} 50%,#ff8fcf);}
.ub-an-theme-minimal .ub-an-card.r3{background:rgba(20,18,12,.55);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);border-radius:8px;box-shadow:0 0 0 1px ${u(3,.4)},0 4px 14px rgba(0,0,0,.34),0 0 18px rgba(255,180,0,.18);}
.ub-an-theme-minimal .ub-an-card.r3::before{background:linear-gradient(135deg,${u(3,.6)},rgba(255,165,0,.3));}
.ub-an-theme-sweet .ub-an-card.r3{border-radius:18px;box-shadow:0 0 0 1px ${u(3,.3)},0 6px 22px rgba(200,160,180,.18),0 0 22px rgba(255,181,201,.22),0 0 40px rgba(255,165,0,.2);}
.ub-an-theme-xianxia .ub-an-card.r3{box-shadow:0 0 0 1px ${u(3,.3)},0 4px 18px rgba(0,0,0,.4),0 0 22px rgba(182,226,206,.28),0 0 48px rgba(255,165,0,.2);}
.ub-an-theme-xianxia .ub-an-card.r3::before{background:linear-gradient(135deg,#b6e2ce,${f[3]} 50%,#c8a850);}
.ub-an-theme-bridge .ub-an-card.r3{border-radius:6px;box-shadow:0 0 0 1px ${u(3,.3)},0 4px 18px rgba(0,0,0,.4),0 0 22px rgba(119,229,224,.3),0 0 40px rgba(255,189,90,.2);}
.ub-an-theme-bridge .ub-an-card.r3::before{background:linear-gradient(135deg,#77e5e0,${f[3]} 60%,#ffbd5a);}
.ub-an-theme-bridge .ub-an-card.r3 .ub-an-shimmer{animation:none;opacity:.38;background:linear-gradient(120deg,transparent,rgba(119,229,224,.22),transparent);}
.ub-an-theme-ios .ub-an-card.r3{border-radius:18px;background:rgba(28,28,30,.78);backdrop-filter:blur(20px) saturate(1.8);-webkit-backdrop-filter:blur(20px) saturate(1.8);box-shadow:0 0 0 1px ${u(3,.45)},0 12px 36px rgba(0,0,0,.32);}
.ub-an-theme-ios .ub-an-card.r3::before{background:linear-gradient(135deg,#ffe580,${f[3]} 55%,#ff9f0a);}
.ub-an-theme-ios .ub-an-card.r3 .ub-an-shimmer{animation-duration:8s;opacity:.3;}
.ub-an-theme-tavern .ub-an-card{
  border-radius:10px;
  border:1px solid var(--SmartThemeBorderColor,rgba(255,255,255,.16));
  background:color-mix(in srgb,var(--SmartThemeChatTintColor,#232630) 94%,#181a20);
  color:var(--SmartThemeBodyColor,#e8eaed);
  font-family:var(--SmartThemeFontFamily,system-ui,-apple-system,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif);
  box-shadow:0 8px 24px var(--SmartThemeShadowColor,rgba(0,0,0,.4));
}
.ub-an-theme-tavern .ub-an-card.r3::before{background:linear-gradient(135deg,var(--SmartThemeQuoteColor,#e09f5a),${f[3]} 55%,#c87838);}

@media (prefers-reduced-motion: reduce){
  .ub-an-card.r3 .ub-an-shimmer,.ub-an-card.r3.ub-an-burst,.ub-an-card.r3.ub-an-burst .ub-an-particles .ub-an-pt,
  .ub-an-card.r2.ub-an-enter,.ub-an-card.r1.ub-an-enter,.ub-an-card.r0.ub-an-enter,.ub-an-card.ub-an-summary.ub-an-enter{
    animation:none !important;
  }
}

/* ===== 移动端视口纪律 ===== */
@media (max-width: 599px){
  #ub-ach-notify-stack{width:calc(100% - 24px);box-sizing:border-box;}
  #ub-ach-notify-stack.ub-an-align-center{left:12px;right:12px;width:auto;transform:none;align-items:center;}
  #ub-ach-notify-stack .ub-an-card.r3{width:min(320px,100%);}
  #ub-ach-notify-stack .ub-an-card.r2,#ub-ach-notify-stack .ub-an-card.ub-an-summary{width:min(280px,100%);}
  #ub-ach-notify-stack .ub-an-card.r1{width:min(260px,100%);}
  #ub-ach-notify-stack .ub-an-card.r0{width:min(220px,100%);}
}
`,qe=!1;function aa(){if(qe)return;let a=K();B("ub-ach-notify-css",ea,a),qe=!0}function ta(a,e){let t=a.getElementById("ub-ach-notify-stack");return t||(t=a.createElement("div"),t.id="ub-ach-notify-stack",a.body.appendChild(t)),t.classList.remove("ub-an-align-left","ub-an-align-center","ub-an-align-right"),t.classList.add("ub-an-align-"+e),t.classList.remove("ub-an-theme-tavern","ub-an-theme-ancient","ub-an-theme-flirtatious","ub-an-theme-minimal","ub-an-theme-sweet","ub-an-theme-xianxia","ub-an-theme-bridge","ub-an-theme-ios"),t}function ra(a,e){a.classList.add("ub-an-theme-"+e)}function na(a,e){let t=a.querySelector(".ub-an-particles");if(t){t.innerHTML="";for(let r=0;r<e;r++){let n=a.ownerDocument.createElement("span");n.className="ub-an-pt";let o=Math.PI*2*r/e+(Math.random()-.5)*.4,d=60+Math.random()*50,i=3+Math.random()*4;n.style.setProperty("--tx",(Math.cos(o)*d).toFixed(1)+"px"),n.style.setProperty("--ty",(Math.sin(o)*d).toFixed(1)+"px"),n.style.width=i+"px",n.style.height=i+"px",n.style.animationDelay=(Math.random()*.12).toFixed(2)+"s",t.appendChild(n)}}}function P(a){if(!a.isConnected)return;let e=a.parentElement;a.remove(),e&&e.id==="ub-ach-notify-stack"&&e.childElementCount===0&&e.remove()}function oa(a,e){let t=K(),r=H(a.id),n=Pe(a),o=r?r.name:a.name,d=r?r.趣评:"",i=r?r.cat:a.cat,c=r&&r.observe&&r.observe.type==="tier-at-least"?r.observe.tier:0,s=c?"— 段位 · 第 "+c+" 档 · 收藏度 "+Math.round(_().completion*100)+"%":"— "+p(i),l=c?"段位晋升":"",b=t.createElement("div");b.className="ub-an-card r"+n+(n===3?" ub-an-burst":" ub-an-enter");let k=t.createElement("button");if(k.className="ub-an-close",k.setAttribute("aria-label","关闭"),k.innerHTML=g("close"),b.appendChild(k),n===3){let S=t.createElement("span");S.className="ub-an-shimmer",b.appendChild(S);let O=t.createElement("div");O.className="ub-an-particles",b.appendChild(O),b.insertAdjacentHTML("beforeend",'<div class="ub-an-head">✦ ✦ &nbsp;'+(l||"传说成就")+'&nbsp; ✦ ✦</div><div class="ub-an-name"><span class="ub-an-cup">'+g("trophy")+"</span>"+p(o)+'</div><div class="ub-an-quote"><span class="ub-an-qm">«</span>'+p(d)+'<span class="ub-an-qm">»</span></div><div class="ub-an-meta"><span class="ub-an-cat">'+s+'</span><span class="ub-an-rating"><span class="ub-an-stars">★★★★★</span> &nbsp;'+(c?"段位":"传说")+'</span></div><div class="ub-an-her">— 她记</div><span class="ub-an-goto">成就簿 →</span>'),na(b,14)}else n===2?b.insertAdjacentHTML("beforeend",'<div class="ub-an-head"><span class="ub-an-tag">★ '+(l||"史诗")+'</span> · <span class="ub-an-cup">'+g("trophy")+"</span>"+p(o)+'</div><div class="ub-an-quote"><span class="ub-an-qm">«</span>'+p(d)+'<span class="ub-an-qm">»</span></div><div class="ub-an-cat'+(c?" ub-an-tier-cat":"")+'">'+s+'</div><span class="ub-an-goto">成就簿 →</span>'):n===1?b.insertAdjacentHTML("beforeend",'<div class="ub-an-head"><span class="ub-an-tag">◆ '+(l||"罕见")+'</span> · <span class="ub-an-cup">'+g("trophy")+"</span>"+p(o)+'</div><div class="ub-an-quote"><span class="ub-an-qm">«</span>'+p(d)+'<span class="ub-an-qm">»</span></div>'+(c?'<div class="ub-an-cat">'+s+"</div>":"")):b.insertAdjacentHTML("beforeend",'<div class="ub-an-head"><span class="ub-an-tag">'+(c?"✦ "+l:g("check"))+"</span>"+p(o)+'</div><div class="ub-an-quote"><span class="ub-an-qm">«</span>'+p(d)+'<span class="ub-an-qm">»</span></div>'+(c?'<div class="ub-an-cat">'+s+"</div>":""));return b.addEventListener("click",function(S){let O=S.target;if(O.closest(".ub-an-close")){S.stopPropagation(),P(b);return}if(O.closest(".ub-an-goto")){S.stopPropagation();try{e()}catch{}P(b);return}P(b)}),b}function ca(a,e){let t=K(),r=t.createElement("div");r.className="ub-an-card ub-an-summary r"+e+" ub-an-enter";let n=t.createElement("button");n.className="ub-an-close",n.setAttribute("aria-label","关闭"),n.innerHTML=g("close"),r.appendChild(n);let o=q[e]||"常见",d=e===3?"✦ 传说 ":e===2?"★ 史诗 ":e===1?"◆ 罕见 ":g("check")+" ",i="";for(let c of a){let s=H(c.id),l=s?s.name:c.name,b=s?s.趣评:"";i+="<li><b>"+p(l)+'</b> <span class="ub-an-qm">«</span>'+p(b)+'<span class="ub-an-qm">»</span></li>'}return r.insertAdjacentHTML("beforeend",'<div class="ub-an-s-title"><span class="ub-an-tag">'+d+"</span>一次性解锁 "+a.length+' 项成就</div><div class="ub-an-s-sub">— 本批最高稀有度 · '+o+"</div><ul>"+i+"</ul>"),r.addEventListener("click",function(c){if(c.target.closest(".ub-an-close")){c.stopPropagation(),P(r);return}P(r)}),r}function Re(a,e,t){if(!a||a.length===0)return;aa();let r=K(),n=N(),o=Ze(n.notifyEffect,n.notifyAlign),d=ta(r,o);ra(d,e);let i=r.createDocumentFragment();if(a.length>=5){let c=0;for(let s of a){let l=Pe(s);l>c&&(c=l)}i.appendChild(ca(a,c))}else for(let c=a.length-1;c>=0;c--)i.appendChild(oa(a[c],t));d.insertBefore(i,d.firstChild)}var ae="var(--card,var(--sweet-card,var(--jade-surface-1,var(--bg-color,rgba(255,255,255,.04)))))",M="var(--accent,var(--sweet-pink,var(--jade-deep,var(--text,#888))))",U="var(--text,var(--sweet-text,var(--text-color,#111)))",m="var(--text-muted,var(--sweet-text-muted,var(--secondary-text,#999)))",E="var(--divider,var(--sweet-border,var(--border-color,rgba(128,128,128,.18))))",ia=`
.ach-stat{display:flex;align-items:center;gap:10px;padding:8px 10px;font-size:13px;color:${U};flex-wrap:wrap;}
.ach-stat-num{font-weight:700;white-space:nowrap;}
.ach-stat-pts{font-size:11px;color:${m};white-space:nowrap;font-variant-numeric:tabular-nums;}
.ach-stat-today{font-size:10.5px;font-weight:600;color:${M};background:color-mix(in srgb,${M} 12%,transparent);border-radius:8px;padding:1px 7px;white-space:nowrap;}
.ach-tier-label{color:${m};white-space:nowrap;font-size:12px;}
.ach-tier-bar{flex:1;min-width:40px;height:4px;border-radius:2px;background:${E};overflow:hidden;}
.ach-tier-bar-fill{display:block;height:100%;background:${M};transition:width .4s;width:0%;}
.ach-tier-pct{font-size:11px;color:${m};min-width:28px;text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums;}
/* F34 搜索框（第九轮）：按名字/条件说明过滤；隐藏成就与未解锁趣评不入搜索（防剧透） */
.ach-search{display:flex;align-items:center;gap:6px;margin:0 10px 6px;padding:6px 9px;border:1px solid ${E};border-radius:8px;background:${ae};}
.ach-search .ub-ic{width:14px;height:14px;opacity:.55;flex:none;}
.ach-search input{flex:1;min-width:0;border:none;outline:none;background:transparent;color:inherit;font:inherit;font-size:12.5px;padding:1px 0;}
.ach-search input::placeholder{color:${m};opacity:.8;}
.ach-search-clear{font-size:13px;line-height:1;opacity:.5;cursor:pointer;padding:0 2px;}
.ach-search-clear:hover{opacity:1;}
.ach-tabs{display:flex;flex-wrap:wrap;gap:4px;padding:4px 10px 8px;border-bottom:1px solid ${E};}
.ach-tab{position:relative;font-size:12px;padding:3px 9px 6px;border-radius:10px;cursor:pointer;border:1px solid transparent;background:transparent;color:${m};}
.ach-tab[data-active="1"]{background:${M};color:${ae};border-color:transparent;}
/* F34 分类进度：标签下 2px 细条（完成度）+ 全通 ✦ 高亮 */
.ach-tab-bar{position:absolute;left:8px;right:8px;bottom:2px;height:2px;border-radius:1px;background:${E};overflow:hidden;}
.ach-tab-bar>i{display:block;height:100%;border-radius:1px;background:${M};}
.ach-tab[data-full="1"]{color:${M};}
.ach-tab[data-full="1"] .ach-tab-bar>i{background:${M};}
.ach-tab-detail{display:flex;justify-content:space-between;gap:8px;padding:2px 12px 6px;font-size:11px;color:${m};}
.ach-tab-detail b{font-weight:600;color:${U};}
.ach-empty{text-align:center;color:${m};padding:24px 0;font-size:13px;}
/* F23 触控热区：分类 chip 触屏放大（成簇排列不做透明命中桥，防抢相邻分类命中） */
@media (hover:none) and (pointer:coarse){
  .ach-tabs{gap:6px;padding:6px 10px 10px}
  .ach-tab{padding:8px 13px 10px;font-size:13px}
}
.ach-list{padding:6px 10px 14px;max-height:60vh;overflow-y:auto;}
.ach-sentinel{text-align:center;color:${m};font-size:11px;padding:10px 0 4px;}
.ach-card{padding:10px;margin:6px 0;border:1px solid ${E};border-radius:8px;background:${ae};}
.ach-card.locked{opacity:.62;}
.ach-card.hidden-ach .ach-name{color:${m};}
.ach-row{display:flex;align-items:baseline;justify-content:space-between;gap:8px;}
.ach-name{font-weight:600;font-size:14px;color:${U};min-width:0;}
/* ※ 右侧信息组（分类/档位/稀有度）贴在一起靠右（用户拍板布局口径） */
.ach-meta{display:inline-flex;align-items:baseline;gap:5px;flex:none;white-space:nowrap;}
.ach-cat{font-size:11px;color:${m};white-space:nowrap;}
/* U19 稀有度：色条 + 名牌（四档色板与解锁弹卡同一来源：core/achievement-rarity.ts） */
.ach-card.ach-r0{border-left:3px solid ${h(0,"8c")};}
.ach-card.ach-r1{border-left:3px solid ${h(1,"bf")};}
.ach-card.ach-r2{border-left:3px solid ${h(2,"cc")};}
.ach-card.ach-r3{border-left:3px solid ${h(3,"ff")};}
.ach-card.locked.ach-r0{border-left-color:${h(0,"59")};}
.ach-card.locked.ach-r1{border-left-color:${h(1,"66")};}
.ach-card.locked.ach-r2{border-left-color:${h(2,"6b")};}
.ach-card.locked.ach-r3{border-left-color:${h(3,"73")};}
.ach-rar{font-size:10px;font-weight:600;border-radius:8px;padding:1px 6px;white-space:nowrap;letter-spacing:.03em;}
.ach-rar.r0{color:${h(0,"ff")};background:${h(0,"1f")};}
.ach-rar.r1{color:${h(1,"ff")};background:${h(1,"1f")};}
.ach-rar.r2{color:${h(2,"ff")};background:${h(2,"1f")};}
.ach-rar.r3{color:#a97c00;background:${h(3,"29")};}
.panel-overlay.dark .ach-rar.r3,body[data-ub-dark="1"].dark-mode .ach-rar.r3{color:#ffd84d;background:${h(3,"2e")};}
/* L12 段位勋章：档位签 */
.ach-tier-chip{font-size:10px;font-weight:700;letter-spacing:.06em;color:#fff;background:linear-gradient(120deg,#b98c1e,#e0a615);border-radius:7px;padding:1px 6px;white-space:nowrap;}
.ach-card.locked .ach-tier-chip{filter:saturate(.4) opacity(.75);}
.ach-intro{font-size:12px;color:${m};margin:3px 0 0;}
.ach-flavor{font-size:12px;font-style:italic;color:${M};margin:3px 0 0;}
.ach-foot{font-size:11px;color:${m};margin:4px 0 0;display:flex;justify-content:space-between;gap:8px;}
.ach-prog{color:${m};}
.ach-time{color:${m};}
/* F34 近期按日期分组（今天/昨天/更早） */
.ach-group{display:flex;align-items:center;gap:8px;font-size:11px;color:${m};margin:8px 0 2px;letter-spacing:.06em;}
.ach-group::after{content:'';flex:1;height:1px;background:${E};}
.ach-tl-item{position:relative;padding:8px 6px 8px 12px;border-bottom:1px dashed ${E};}
.ach-tl-item.ach-r0::before,.ach-tl-item.ach-r1::before,.ach-tl-item.ach-r2::before,.ach-tl-item.ach-r3::before{content:'';position:absolute;left:0;top:9px;bottom:9px;width:3px;border-radius:2px;}
.ach-tl-item.ach-r0::before{background:${h(0,"8c")};}
.ach-tl-item.ach-r1::before{background:${h(1,"bf")};}
.ach-tl-item.ach-r2::before{background:${h(2,"cc")};}
.ach-tl-item.ach-r3::before{background:${h(3,"ff")};}
.ach-tl-name{font-weight:600;font-size:13px;margin:1px 0;color:${U};}
.ach-tl-intro{font-size:12px;color:${m};margin:1px 0 0;}
.ach-tl-info{font-size:11px;color:${m};margin:2px 0 0;}

/* === §3.3 B 装饰 · 5 主题各显招牌（按 .ach-popup.ach-theme-{x} 作用域，纯静态 CSS）=== */
/* 古风 ancient：卷轴 + 朱印 */
.ach-popup.ach-theme-ancient .ach-card{border-top:3px solid var(--roller,#8b6e4e);border-radius:2px;background-image:repeating-linear-gradient(0deg,transparent,transparent 2px,var(--paper-stain,rgba(139,110,78,0.04)) 2px,var(--paper-stain,rgba(139,110,78,0.04)) 3px);box-shadow:1px 1px 0 var(--accent-soft,#e8c8b8);}
.ach-popup.ach-theme-ancient .ach-name{font-family:var(--ub-font-reading);font-weight:600;letter-spacing:2px;}
.ach-popup.ach-theme-ancient .ach-cat{transform:rotate(-2deg);border:1.5px solid var(--accent,#b5362e);background:var(--accent-bg-faint,rgba(181,54,46,0.06));padding:1px 6px;box-shadow:1px 1px 0 var(--accent-soft,#e8c8b8);}
.ach-popup.ach-theme-ancient .ach-flavor{background:var(--ink-light,rgba(44,24,16,0.06));border-left:3px solid var(--accent,#b5362e);padding:2px 8px;}
.ach-popup.ach-theme-ancient .ach-flavor::before{content:'评';display:inline-block;width:20px;height:20px;line-height:20px;text-align:center;font-size:12px;font-style:normal;color:#f5f0e6;background:var(--accent,#b5362e);border:1.5px solid var(--accent-soft,#e8c8b8);margin-right:6px;vertical-align:middle;letter-spacing:0;}
.panel-overlay.dark .ach-popup.ach-theme-ancient .ach-flavor::before{color:#1a1612;}

/* 瑟瑟 flirtatious：霓虹 */
.ach-popup.ach-theme-flirtatious .ach-card{border-radius:12px;box-shadow:0 0 16px var(--accent-glow,rgba(208,96,160,0.10)),0 2px 12px rgba(0,0,0,.4);}
.ach-popup.ach-theme-flirtatious .ach-name{font-family:'Noto Serif SC','Noto Serif CJK SC','Source Han Serif SC','Songti SC','STSong','SimSun','NSimSun',serif;font-weight:600;color:var(--accent-deep,#b04878);letter-spacing:1px;}
.ach-popup.ach-theme-flirtatious .ach-cat{border-radius:10px;background:var(--accent-bg-faint,rgba(208,96,160,0.08));box-shadow:0 0 8px var(--accent-glow,rgba(208,96,160,0.10));padding:1px 6px;}
.ach-popup.ach-theme-flirtatious .ach-flavor{background:linear-gradient(135deg,var(--accent-bg-faint,rgba(208,96,160,0.08)),var(--lust-bg,rgba(144,80,192,0.06)));border-left:3px solid var(--accent,#d060a0);border-radius:8px;padding:2px 8px;}

/* 萦绕 minimal：极简克制 */
.ach-popup.ach-theme-minimal .ach-card{border-top:1px solid var(--text-color,#111);border-radius:2px;}
.ach-popup.ach-theme-minimal .ach-name{font-family:'Noto Serif SC','Noto Serif CJK SC','Source Han Serif SC','Songti SC','STSong','SimSun','NSimSun',serif;font-weight:700;letter-spacing:1px;}
.ach-popup.ach-theme-minimal .ach-cat{text-transform:uppercase;letter-spacing:2px;font-family:'Inter',system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;}
.ach-popup.ach-theme-minimal .ach-flavor{font-family:'Playfair Display',Georgia,'Times New Roman','Noto Serif SC','Noto Serif CJK SC','Source Han Serif SC','Songti SC','STSong','SimSun','NSimSun',serif;border-left:1px solid var(--border-color,#e0e0e0);}

/* 甜恋 sweet：糖果（§3.0 严重① 白底重灾修复，深色 --sweet-card:#241c28）*/
.ach-popup.ach-theme-sweet .ach-card{border-radius:18px;background:linear-gradient(135deg,var(--sweet-card,#ffffff),var(--sweet-bubble,#fff0f5));box-shadow:0 2px 16px rgba(200,160,180,.12);}
.ach-popup.ach-theme-sweet .ach-name{font-family:'ZCOOL KuaiLe','Microsoft YaHei','PingFang SC','Heiti SC','Noto Sans SC','Noto Sans CJK SC','Source Han Sans SC','PingFang SC','Microsoft YaHei','Heiti SC','WenQuanYi Micro Hei',sans-serif;letter-spacing:1px;}
.ach-popup.ach-theme-sweet .ach-cat{border-radius:12px;background:var(--sweet-pink-light,#ffe0ea);border:1px solid var(--sweet-border,#f0d8e0);padding:1px 8px;}
.ach-popup.ach-theme-sweet .ach-flavor{background:var(--sweet-bubble,#fff0f5);border-left:3px solid var(--sweet-pink,#ff8fab);border-radius:12px;padding:2px 8px;}
.ach-popup.ach-theme-sweet .ach-flavor::before{content:'♡';display:inline-block;font-size:13px;font-style:normal;color:var(--sweet-pink,#ff8fab);margin-right:5px;vertical-align:middle;}

/* 云海仙踪 xianxia：玉金 */
.ach-popup.ach-theme-xianxia .ach-card{border-top:2px solid var(--gold,#b89848);box-shadow:0 0 0 1px var(--gold-pale,rgba(200,170,100,0.18)),0 4px 16px rgba(60,90,70,.08);background:linear-gradient(175deg,var(--jade-surface-1,#f4faf6),var(--jade-surface-2,#e8f2ec));}
.ach-popup.ach-theme-xianxia .ach-name{font-family:var(--ub-font-reading);font-weight:600;letter-spacing:2px;text-shadow:0 1px 0 var(--gold-wash,rgba(210,180,110,0.08));}
.ach-popup.ach-theme-xianxia .ach-cat{transform:rotate(-2deg);color:var(--cinnabar-deep,#983028);border:1px solid var(--cinnabar,#c05048);background:var(--cinnabar-light,rgba(200,100,80,0.12));padding:1px 6px;}
.ach-popup.ach-theme-xianxia .ach-flavor{background:var(--jade-surface-2,#e8f2ec);border-left:3px solid var(--jade,#8ab8a0);padding:2px 8px;}
.ach-popup.ach-theme-xianxia .ach-flavor::before{content:'玉';display:inline-block;width:20px;height:20px;line-height:20px;text-align:center;font-size:12px;font-style:normal;color:#f4faf6;background:var(--jade-deep,#5a9078);border:1px solid var(--gold,#b89848);margin-right:6px;vertical-align:middle;letter-spacing:0;}
.panel-overlay.dark .ach-popup.ach-theme-xianxia .ach-flavor::before{color:#19241e;}

/* 酒馆原生 tavern：SmartTheme Bento 卡片 */
.ach-popup.ach-theme-tavern{border-radius:12px;font-family:var(--SmartThemeFontFamily,system-ui,-apple-system,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif);}
.ach-popup.ach-theme-tavern .ach-card{border-radius:10px;border:1px solid var(--ub-border,var(--SmartThemeBorderColor,rgba(255,255,255,.16)));background:var(--ub-surface-elevated,color-mix(in srgb,var(--SmartThemeChatTintColor,#232630) 94%,#181a20));box-shadow:none;}
.ach-popup.ach-theme-tavern .ach-cat{border-radius:999px;border:1px solid var(--ub-border,var(--SmartThemeBorderColor,rgba(255,255,255,.16)));background:rgba(128,128,128,.12);padding:1px 7px;}
.ach-popup.ach-theme-tavern .ach-flavor{background:rgba(128,128,128,.1);border-left:3px solid var(--SmartThemeQuoteColor,#e09f5a);border-radius:0 8px 8px 0;padding:3px 9px;}
.ach-popup.ach-theme-tavern .ach-tab[data-active="1"]{background:var(--SmartThemeQuoteColor,#e09f5a);color:#1a1816;}

/* 灵动玻璃：系统字体 + 圆角分组卡（配色走 --card/--text/--accent token 链自动跟随） */
.ach-popup.ach-theme-ios{border-radius:20px;font-family:var(--ios-font,-apple-system,BlinkMacSystemFont,'PingFang SC','Microsoft YaHei UI',sans-serif);}
.ach-popup.ach-theme-ios .panel-popup-title{letter-spacing:-.2px;font-weight:700;}
.ach-popup.ach-theme-ios .ach-card{border-radius:14px;border-top:none;box-shadow:0 0 0 1px var(--ios-sep,rgba(60,60,67,.12));transition:transform .15s var(--ios-ease-spring,cubic-bezier(.32,1.18,.35,1));}
.ach-popup.ach-theme-ios .ach-card:hover{transform:scale(1.01);}
.ach-popup.ach-theme-ios .ach-cat{border-radius:999px;background:var(--ios-tint,rgba(0,122,255,.1));padding:1px 8px;}
.ach-popup.ach-theme-ios .ach-rar{border-radius:999px;}
.ach-popup.ach-theme-ios .ach-flavor{background:var(--ios-fill,rgba(120,120,128,.1));border-left:3px solid var(--accent,#007aff);border-radius:0 10px 10px 0;padding:2px 10px;}
.ach-popup.ach-theme-ios .ach-tab{border-radius:999px;font-weight:600;}
.ach-popup.ach-theme-ios .ach-tab[data-active="1"]{background:var(--accent,#007aff);color:#fff;}
.ach-popup.ach-theme-ios .ach-tier-bar{border-radius:3px;}
.ach-popup.ach-theme-ios .ach-tier-bar-fill{border-radius:3px;}

/* 深空舰桥：授勋与履历终端 */
.ach-popup.ach-theme-bridge.bridge-module-achievements{border-radius:0;border:1px solid var(--bridge-line-strong,#23758a);background:var(--bridge-panel,#eef3f5);font-family:var(--bridge-font-ui,'Microsoft YaHei','PingFang SC',sans-serif);}
.ach-popup.ach-theme-bridge .panel-popup-head{background:linear-gradient(90deg,var(--bridge-panel-alt,#dde8eb),var(--bridge-panel,#eef3f5));border-bottom:1px solid var(--bridge-line-strong,#23758a);}
.ach-popup.ach-theme-bridge .panel-popup-title{letter-spacing:2px;}
.ach-popup.ach-theme-bridge .panel-popup-title::after{content:' / COMMENDATION LOG';font-size:9px;font-weight:500;color:var(--bridge-text-muted,#62757c);letter-spacing:1.3px;}
.ach-popup.ach-theme-bridge .ach-stat{background:var(--bridge-screen,#152b32);color:var(--bridge-screen-text,#8eeaff);border-bottom:1px solid var(--bridge-line-strong,#23758a);font-family:var(--bridge-font-data,'Consolas',monospace);}
.ach-popup.ach-theme-bridge .ach-stat-pts{color:var(--bridge-screen-text,#8eeaff);opacity:.75;}
.ach-popup.ach-theme-bridge .ach-stat-today{color:var(--bridge-screen,#152b32);background:var(--bridge-screen-text,#8eeaff);}
.ach-popup.ach-theme-bridge .ach-tier-bar{height:6px;border-radius:0;background:rgba(142,234,255,.16);}
.ach-popup.ach-theme-bridge .ach-tier-bar-fill{background:var(--bridge-screen-text,#8eeaff);}
.ach-popup.ach-theme-bridge .ach-tabs{gap:0;padding:0 10px;background:var(--bridge-panel-inset,#d5e1e5);}
.ach-popup.ach-theme-bridge .ach-tab{min-height:34px;border-radius:0;border-right:1px solid var(--bridge-line,#91a5ad);letter-spacing:.5px;padding-bottom:6px;}
.ach-popup.ach-theme-bridge .ach-tab:first-child{border-left:1px solid var(--bridge-line,#91a5ad);}
.ach-popup.ach-theme-bridge .ach-tab[data-active="1"]{background:var(--bridge-signal,#0a7189);color:var(--bridge-signal-contrast,#fff);}
.ach-popup.ach-theme-bridge .ach-tab-bar{left:6px;right:6px;bottom:4px;background:rgba(65,92,101,.25);}
.ach-popup.ach-theme-bridge .ach-tab-bar>i{background:var(--bridge-signal,#0a7189);}
.ach-popup.ach-theme-bridge .ach-tab[data-active="1"] .ach-tab-bar>i{background:var(--bridge-signal-contrast,#fff);}
.ach-popup.ach-theme-bridge .ach-tab-detail{background:var(--bridge-panel-inset,#d5e1e5);border-bottom:1px solid var(--bridge-line-strong,#23758a);font-family:var(--bridge-font-data,'Consolas',monospace);}
.ach-popup.ach-theme-bridge .ach-search{background:var(--bridge-panel,#eef3f5);border-color:var(--bridge-line,#91a5ad);}
.ach-popup.ach-theme-bridge .ach-search input{color:var(--bridge-text,#1d3a41);font-family:var(--bridge-font-data,'Consolas',monospace);}
.ach-popup.ach-theme-bridge .ach-list{background:linear-gradient(rgba(35,117,138,.035) 1px,transparent 1px);background-size:100% 22px;}
.ach-popup.ach-theme-bridge .ach-group{font-family:var(--bridge-font-data,'Consolas',monospace);}
.ach-popup.ach-theme-bridge .ach-card{position:relative;border-radius:0;border:1px solid var(--bridge-line,#91a5ad);border-left:3px solid var(--bridge-signal,#0a7189);background:var(--bridge-panel,#eef3f5);box-shadow:2px 2px 0 var(--bridge-shadow-soft,rgba(65,92,101,.16));}
.ach-popup.ach-theme-bridge .ach-card::before{content:'LOG';position:absolute;top:5px;right:7px;font:9px/1 var(--bridge-font-data,'Consolas',monospace);color:var(--bridge-text-muted,#62757c);letter-spacing:1px;}
.ach-popup.ach-theme-bridge .ach-name{font-family:var(--bridge-font-data,'Consolas',monospace);letter-spacing:.8px;color:var(--bridge-signal,#0a7189);}
.ach-popup.ach-theme-bridge .ach-cat{padding:1px 5px;border:1px solid var(--bridge-line,#91a5ad);font-family:var(--bridge-font-data,'Consolas',monospace);letter-spacing:1px;}
.ach-popup.ach-theme-bridge .ach-rar{border-radius:0;font-family:var(--bridge-font-data,'Consolas',monospace);letter-spacing:.6px;}
.ach-popup.ach-theme-bridge .ach-flavor{padding:3px 7px;border-left:2px solid var(--bridge-warn,#b47a16);background:var(--bridge-panel-alt,#dde8eb);font-style:normal;}
.ach-popup.ach-theme-bridge .ach-card.locked{opacity:1;border-left-color:var(--bridge-line,#91a5ad);filter:saturate(.45);}
.ach-popup.ach-theme-bridge .ach-card.locked .ach-name{color:var(--bridge-text-muted,#62757c);}
.ach-popup.ach-theme-bridge .ach-card.hidden-ach{opacity:.48;filter:grayscale(1);}
.ach-popup.ach-theme-bridge .ach-card.ach-bridge-new{animation:ach-bridge-edge .58s ease-out 1;}
@keyframes ach-bridge-edge{0%{box-shadow:inset 0 0 0 2px var(--bridge-warn,#b47a16),0 0 22px rgba(180,122,22,.7)}100%{box-shadow:2px 2px 0 var(--bridge-shadow-soft,rgba(65,92,101,.16));}}
@media(max-width:599px){.ach-popup.ach-theme-bridge.bridge-module-achievements{width:100%;height:calc(100vh - var(--ub-ol-pad-total,80px));height:calc(100dvh - var(--ub-ol-pad-total,80px));max-width:none;max-height:none;border-left:0;border-right:0}.ach-popup.ach-theme-bridge .ach-list{max-height:none;flex:1}.ach-popup.ach-theme-bridge .panel-popup-body{display:flex;flex-direction:column;min-height:0}}
@media(prefers-reduced-motion:reduce){.ach-popup.ach-theme-bridge .ach-card.ach-bridge-new{animation:none;box-shadow:inset 3px 0 0 var(--bridge-warn,#b47a16)}}
/* L10 抬头问候（现实时段，随标题下方一行小字） */
.ach-greet{display:block;font-size:10.5px;font-weight:400;color:${m};margin-top:2px;letter-spacing:.02em;}

/* minimal 深色由 body.dark-mode 继承（syncDarkClassMinimal），其余 4 主题深色 token 已在 .panel-overlay.dark 下重定义，B 装饰引用自动跟随。 */
`;function je(){B("ub-achievement-css",ia)}function Be(a){let e=/(\d{4,6})[-年](\d{1,2})[-月](\d{1,2})/.exec(a||"");return e?e[1].padStart(6,"0")+"-"+e[2].padStart(2,"0")+"-"+e[3].padStart(2,"0"):a||""}var Fe=[{from:23,to:5,text:"这个点还不睡呀……算了，姐姐陪你一会儿。"},{from:5,to:9,text:"早呀。今天也来翻小本子了？"},{from:9,to:12,text:"上午好。慢慢看，不着急。"},{from:12,to:14,text:"到饭点了哦，别一边吃一边看，噎着人家可不负责。"},{from:14,to:18,text:"下午好呀，今天翻到哪一页了？"},{from:18,to:23,text:"晚上好。今天也辛苦啦——来看看都记了些什么吧。"}];function sa(){try{let{hour:a}=I();for(let e of Fe)if(j(a,e.from,e.to))return e.text}catch{}return Fe[4].text}function da(){try{let{dateKey:a}=I(),e=0;for(let t of D().log)t.ts&&t.ts.startsWith(a)&&e++;return e}catch{return 0}}var Ye=20;function pa(a){let e=$(a);return'<span class="ach-rar r'+e+'">'+q[e]+"</span>"}function te(a,e){let t=[];return a.observe&&a.observe.type==="tier-at-least"?t.push('<span class="ach-tier-chip">第 '+a.observe.tier+" 档</span>"):t.push('<span class="ach-cat">'+p(e?"隐藏":a.cat)+"</span>"),e||t.push(pa(a)),'<span class="ach-meta">'+t.join("")+"</span>"}function la(a,e){let t=T(a.id),r=!!a.hidden,n=r&&!t?"":" ach-r"+$(a);if(t){let i=D(),c=i.unlockedAt[a.id]||"",s=i.unlockedCard[a.id]||"",l=s?g("check")+" 解锁自 "+p(s)+" · "+p(c||"—"):g("check")+" 解锁 · "+p(c||"—");return'<div class="ach-card'+n+'" data-ach-id="'+p(a.id)+'"><div class="ach-row"><span class="ach-name">✦ '+p(a.name)+"</span>"+te(a,!1)+'</div><div class="ach-intro">'+p(a.intro)+'</div><div class="ach-flavor">«'+p(a.趣评)+'»</div><div class="ach-foot"><span class="ach-prog">'+l+"</span></div></div>"}if(r)return'<div class="ach-card locked hidden-ach" data-ach-id="'+p(a.id)+'"><div class="ach-row"><span class="ach-name">✦ ???</span>'+te(a,!0)+'</div><div class="ach-intro">??? 偶然触发</div><div class="ach-foot"><span class="ach-prog">'+g("lock")+" 未解锁</span></div></div>";let o=ee(a);e&&Y(a.observe)&&o.complete&&e.push(a);let d=o.text;return'<div class="ach-card locked'+n+'" data-ach-id="'+p(a.id)+'"><div class="ach-row"><span class="ach-name">✦ '+p(a.name)+"</span>"+te(a,!1)+'</div><div class="ach-intro">'+p(a.intro)+'</div><div class="ach-foot"><span class="ach-prog">'+(d?"⬢ "+d:g("lock")+" 未解锁")+"</span></div></div>"}var We=40,L=null,G="全部",C=0,z=null,v=[],x="",w=null;function oe(a){return(a==="全部"?A():A().filter(t=>t.cat===a)).filter(t=>!t.id.startsWith("_"))}function ua(a){let e=a.trim().toLowerCase();return e?A().filter(t=>!t.id.startsWith("_")&&!t.hidden&&(t.name.toLowerCase().includes(e)||(t.intro||"").toLowerCase().includes(e))):[]}function ba(a){return x?ua(x):oe(a)}function ha(a){return oe(a).filter(e=>!T(e.id)&&!e.hidden&&Y(e.observe)&&ee(e).complete)}function re(a,e,t){return a.slice(e,t).map(r=>la(r)).join("")}var ma='<div class="ach-sentinel" id="achSentinel">↓ 下滑加载更多</div>';function ne(a){if(!z||!z.size)return;let e=[...z];Ke(a,e);for(let t of e)a.querySelector('.ach-card[data-ach-id="'+CSS.escape(t)+'"]')&&z.delete(t)}function ga(){try{window.__ubEmitAchievement?.("ach_book_bottom",{})}catch{}}function fa(a){let e=a.querySelector("#achSentinel");if(!e||typeof IntersectionObserver>"u"){a.innerHTML=re(v,0,v.length),C=v.length,ne(a);return}L=new IntersectionObserver(t=>{if(!t.some(n=>n.isIntersecting))return;if(C>=v.length){L?.disconnect();return}let r=Math.min(C+We,v.length);e.insertAdjacentHTML("beforebegin",re(v,C,r)),C=r,ne(a),r>=v.length&&(e.remove(),L?.disconnect(),G==="全部"&&!x&&ga())},{root:a,rootMargin:"240px 0px"}),L.observe(e)}function xa(){let e=D().log.slice().sort((i,c)=>Be(i.ts)<Be(c.ts)?1:-1).slice(0,Ye);if(e.length===0)return'<div class="ach-empty">还没有记录呢。去折腾点什么吧——姐姐的笔早就准备好了。</div>';let t="",r="";try{let i=new Date,c=l=>(l<10?"0":"")+l;t=i.getFullYear()+"-"+c(i.getMonth()+1)+"-"+c(i.getDate());let s=new Date(i.getTime()-864e5);r=s.getFullYear()+"-"+c(s.getMonth()+1)+"-"+c(s.getDate())}catch{}let n=e.map(i=>{let c=(i.ts||"").slice(0,10);return{e:i,group:c===t?"今天":c===r?"昨天":"更早"}}),o="",d="";for(let i=0;i<n.length;i++){let{e:c,group:s}=n[i];if(s!==d){let V=0;for(let Q=i;Q<n.length&&n[Q].group===s;Q++)V++;o+='<div class="ach-group">'+s+" · "+V+" 条</div>",d=s}let l=H(c.id),b=l&&!l.hidden?" ach-r"+$(l):"",k=l?l.intro:"",S=c.card||"",O=S?g("check")+" 解锁自 "+p(S)+" · "+p(c.ts||"—"):g("check")+" 解锁 · "+p(c.ts||"—");o+='<div class="ach-tl-item'+b+'"><div class="ach-tl-name">✦ '+p(c.name)+(l&&!l.hidden?'<span class="ach-rar r'+$(l)+'">'+q[$(l)]+"</span>":"")+"</div>"+(k?'<div class="ach-tl-intro">'+p(k)+"</div>":"")+'<div class="ach-tl-info">'+O+"</div></div>"}return o}function Ke(a,e){let t=a.querySelector(".ach-theme-bridge");if(t)for(let r of e){let n=t.querySelector('.ach-card[data-ach-id="'+CSS.escape(r)+'"]');n&&(n.classList.add("ach-bridge-new"),n.addEventListener("animationend",()=>n.classList.remove("ach-bridge-new"),{once:!0}))}}function va(){let a=_(),e=0,t=0;for(let o of A())o.id.startsWith("_")||(e++,T(o.id)&&t++);let r=da(),n="";return a.totalPoints>0&&(n='<span class="ach-tier-label">第'+(a.tier+1)+"档 · "+Te[a.tier]+'</span><span class="ach-tier-bar"><span class="ach-tier-bar-fill" style="width:'+a.tierPct+'%;"></span></span><span class="ach-tier-pct">'+a.tierPct+"%</span>"),'<div class="ach-stat"><span class="ach-stat-num">'+g("medal")+" "+t+"/"+e+'</span><span class="ach-stat-pts">· '+a.unlockedPoints+" / "+a.totalPoints+" 分</span>"+(r>0?'<span class="ach-stat-today">今日 +'+r+"</span>":"")+n+"</div>"}var R=null;function Ue(){if(R)return R;let a=new Map;for(let e of["全部","养成","剧情","收集","功能","纪事","称号","隐藏"]){let t=oe(e),r=0;for(let n of t)T(n.id)&&r++;a.set(e,{got:r,total:t.length})}return R=a,a}function Ge(a){let e=["近期","全部","养成","剧情","收集","功能","纪事","称号","隐藏"],t=Ue(),r="";for(let n of e){let o=t.get(n),d=o&&o.total>0?Math.round(o.got/o.total*100):0,i=!!o&&o.total>0&&o.got>=o.total;r+='<button class="ach-tab" data-tab="'+n+'"'+(n===a?' data-active="1"':"")+(i?' data-full="1"':"")+">"+(i?"✦ ":"")+n+(o?'<span class="ach-tab-bar"><i style="width:'+d+'%"></i></span>':"")+"</button>"}return r}function ya(a){return'<div class="ach-tabs">'+Ge(a)+'</div><div class="ach-tab-detail" id="achTabDetail">'+Ve(a)+"</div>"}function Ve(a){if(x){let t=v.length;return"<span>搜索「"+p(x)+"」· 找到 <b>"+t+"</b> 条</span><span>清空即可回到分类</span>"}if(a==="近期")return"<span>最近 "+Ye+" 条解锁记录</span><span>按最新在前</span>";let e=Ue().get(a);return e?"<span>"+p(a)+" · 已解锁 <b>"+e.got+"/"+e.total+"</b></span><span>"+(a==="全部"?"按编目顺序":"该分类条目")+"</span>":""}function wa(a){Ce(),je();let e=document.getElementById("panelOverlay"),t=a==="minimal";D(),L?.disconnect(),L=null,z=null,x="",R=null,w&&(clearTimeout(w),w=null);let r='<div class="panel-popup ach-popup ach-theme-'+a+" ub-popup--l"+(a==="bridge"?" bridge-window bridge-module-achievements":"")+'">';r+='<div class="panel-popup-head"><div class="panel-popup-title">成就簿<span class="ach-greet">'+p(sa())+'</span></div><button class="panel-popup-close" id="panelClose">&times;</button></div>',r+='<div class="panel-popup-body">',r+=va(),r+='<div class="ach-search">'+g("search")+'<input id="achSearch" type="text" autocomplete="off" placeholder="找成就：名字或条件…" aria-label="搜索成就"><span class="ach-search-clear" id="achSearchClear" role="button" tabindex="0" aria-label="清空搜索">×</span></div>',r+=ya("全部"),r+='<div class="ach-list" id="achList"></div>',r+="</div></div>",t?he(e):be(e),e.innerHTML=r,fe(),e.classList.add("show");try{let s=window;s.__ubEmitAchievement?.("ach_book_open",{}),s.__ubEmitAchievement?.("action-on-date",{action:"ach_book_open"})}catch{}let n=e.querySelector("#achList"),o=e.querySelector("#achTabDetail"),d=e.querySelector("#achSearch"),i=s=>{if(L?.disconnect(),L=null,G=s,v=ba(s),o&&(o.innerHTML=Ve(s)),!!n){if(s==="近期"&&!x){n.innerHTML=xa();return}if(v.length===0){n.innerHTML=x?'<div class="ach-empty">没找到呢。是名字记错了，还是它还没发生呀？</div>':'<div class="ach-empty">该分类暂无成就</div>';return}C=Math.min(We,v.length),n.innerHTML=re(v,0,C)+(v.length>C?ma:""),ne(n),v.length>C&&fa(n)}};i("全部");let c=ha("全部");if(c.length){try{ze(c)}catch{}z=new Set(c.map(l=>l.id)),R=null;let s=e.querySelector(".ach-tabs");s&&(s.innerHTML=Ge("全部")),i("全部")}d&&d.addEventListener("input",()=>{w&&clearTimeout(w),w=setTimeout(()=>{w=null;let s=d.value.trim();s!==x&&(x=s,i(G))},120)}),e.onclick=function(s){if(s.target===e||s.target.id==="panelClose"){if(ge())return;me(e);return}if(s.target.closest("#achSearchClear")){let b=e.querySelector("#achSearch");b&&(b.value=""),w&&(clearTimeout(w),w=null),x&&(x="",i(G));return}let l=s.target.closest(".ach-tab");if(l){let b=l.dataset.tab||"全部";if(e.querySelectorAll(".ach-tab").forEach(k=>k.removeAttribute("data-active")),l.setAttribute("data-active","1"),x){x="",w&&(clearTimeout(w),w=null);let k=e.querySelector("#achSearch");k&&(k.value="")}i(b)}}}function Ja(a){if(!a||a.length===0)return;let e=!1;try{let r=window.parent;e=r&&r.document?r.document.hidden:document.hidden}catch{e=document.hidden}if(e)return;je(),Ke(document,a.map(r=>r.id));let t=N().style;Re(a,t,()=>wa(N().style))}export{Ja as onAchievementUnlocks,wa as showAchievementPopup};
