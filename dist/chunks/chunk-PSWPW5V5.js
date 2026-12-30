import{a as Z,d as Q}from"./chunk-7JJI76YI.js";import{G as Pt,r as Tt}from"./chunk-NFJG37R7.js";import{a as J}from"./chunk-WVRVK274.js";import{a as U,b as q,d as D,e as Y}from"./chunk-WI3NEI7A.js";import{a as Dt,b as Nt,d as kt,e as Mt,f as ct,j as Bt}from"./chunk-P5VAG6UG.js";import{Qa as Rt,Ya as Xt}from"./chunk-GTX674ZB.js";import{ca as W,da as G,ga as V,l as B,s as z,t as O,v as It,xa as At,y as j}from"./chunk-B6G5TDBW.js";import{K as F,P as H,U as K,fa as L,ga as lt,h as st,j as _t,ja as $,k as at,o as Et}from"./chunk-LNSRJWLH.js";import{sb as k}from"./chunk-6EDYZ6GX.js";import{b as N,e as A}from"./chunk-S2XPWBVP.js";import{H as Ct,t as wt,w,x as T,y as St}from"./chunk-DBXVIRHG.js";import{O as C,R as E,Z as M}from"./chunk-PU4WCAXP.js";import{a as c}from"./chunk-BOBZSG5M.js";var Jt=/<\s*[Aa][Pp][Pp]\s*>([^<]*(?:<(?!\/?\s*[Aa][Pp][Pp]\s*>)[^<]*)*)<\s*\/\s*[Aa][Pp][Pp]\s*>/gi;function P(t){let e=[],i;for(;(i=Jt.exec(t))!==null;)e.push(i[1].trim());return e.length?e.reduce((r,n)=>n.length>r.length?n:r,e[0]):null}function pt(t){let e=[];if(!t)return e;let r=t.replace(/\r\n/g,`
`).replace(/\r/g,`
`).split("【");for(let n=1;n<r.length;n++){let o=r[n],s=o.indexOf("】");if(s===-1)continue;let a=o.substring(0,s).trim(),d=o.substring(s+1).replace(/^\n+/,"").replace(/\s+$/,"");a&&d&&e.push({name:a,content:d})}return e}function zt(t){if(typeof t!="string")return null;let e=t.match(/<\s*[Dd][Ii][Ff][Ff]\s*>([\s\S]*?)<\s*\/\s*[Dd][Ii][Ff][Ff]\s*>/),i=t.match(/<\s*[Nn][Ee][Ww]\s*>([\s\S]*?)<\s*\/\s*[Nn][Ee][Ww]\s*>/);return!e&&!i?null:{diff:e?e[1].trim():"",neu:i?i[1].trim():""}}var Zt=new Set(["主要性爱名单","性爱名单","性伴名单","最常使用体位","常用体位","体位","性爱场所分布","场所分布","场所"]),Qt=(()=>{let t=new Map;for(let[e,i]of Object.entries(Dt))for(let r of i)t.set(r,e);return t})();function dt(t){return Qt.get(t)}function Ot(t,e,i){let r=pt(t),n=[],o=new Map,s=l=>l.list==="base"?r[l.idx]:n[l.idx],a=(l,g,u)=>{n.push({name:l,content:g}),o.set(u,{list:"append",idx:n.length-1})};r.forEach((l,g)=>{let u=dt(l.name);u&&!o.has(u)&&o.set(u,{list:"base",idx:g}),o.has(l.name)||o.set(l.name,{list:"base",idx:g})});for(let l of pt(e)){let g=dt(l.name)||l.name,u=o.get(g);u?s(u).content=l.content:a(l.name,l.content,g)}for(let l of pt(i)){let g=dt(l.name)||l.name,u=o.get(g);if(!u){a(l.name,l.content,g);continue}let f=s(u);f.content=Zt.has(l.name)?l.content:f.content+`
`+l.content}return`<APP>
`+[...r,...n].map(l=>"【"+l.name+"】"+l.content).join(`
`)+`
</APP>`}var te={bg:"#f8f4ec",card:"#fefcf7",cardAlt:"#f0ebe0",text:"#2c2416",textSub:"#6b5e4a",textMuted:"#988870",red:"#b5362e",redDark:"#8b1a12",redGlow:"rgba(181,54,46,0.08)",gold:"#8b6d30",goldPale:"rgba(139,109,48,0.08)",border:"#d8cfb8",divider:"#e8e0cc",barBg:"#e8dcc8",barFill:"#b5362e",tagBg:"rgba(181,54,46,0.06)",tagBorder:"rgba(181,54,46,0.16)",tagText:"#8b1a12",charmBg:"rgba(139,109,48,0.08)",charmBorder:"rgba(139,109,48,0.20)",charmText:"#7a5a20",lostBg:"rgba(181,54,46,0.08)",lostBorder:"rgba(181,54,46,0.25)",lostText:"#b5362e",pureBg:"rgba(90,130,90,0.08)",pureBorder:"rgba(90,130,90,0.20)",pureText:"#5a825a",tableStripe:"rgba(0,0,0,0.02)",ageYoung:"#5a905a",agePrime:"#8b6d30",ageMature:"#c07830",ageSenior:"#b5362e",heroBgFrom:"#f0ebe0",heroBgTo:"#f8f4ec",font:"'Noto Serif SC','Noto Serif CJK SC','Source Han Serif SC','Songti SC','STSong','SimSun','NSimSun','LXGW WenKai','Kaiti SC','STKaiti','KaiTi','楷体','Noto Serif CJK SC','Songti SC',serif",fontMono:"'SF Mono','Cascadia Code','Consolas',monospace",popupShadow:"0 4px 32px rgba(0,0,0,0.12)"},ee={bg:"#1b1b1d",card:"#222225",cardAlt:"#27272a",text:"#e0dcd0",textSub:"#a09888",textMuted:"#9a8a78",red:"#c41e3a",redDark:"#9a1628",redGlow:"rgba(196,30,58,0.10)",gold:"#c9a050",goldPale:"rgba(201,160,80,0.10)",border:"#333235",divider:"#2a2a2d",barBg:"#2a2a2e",barFill:"#c41e3a",tagBg:"rgba(196,30,58,0.06)",tagBorder:"rgba(196,30,58,0.16)",tagText:"#d47078",charmBg:"rgba(201,160,80,0.08)",charmBorder:"rgba(201,160,80,0.20)",charmText:"#d4b868",lostBg:"rgba(196,30,58,0.10)",lostBorder:"rgba(196,30,58,0.30)",lostText:"#e04858",pureBg:"rgba(90,130,90,0.08)",pureBorder:"rgba(90,130,90,0.20)",pureText:"#7aaa7a",tableStripe:"rgba(255,255,255,0.015)",ageYoung:"#7aaa7a",agePrime:"#c9a050",ageMature:"#d4783a",ageSenior:"#c41e3a",heroBgFrom:"#1e1e21",heroBgTo:"#1b1b1d",font:"'Noto Serif SC','Noto Serif CJK SC','Source Han Serif SC','Songti SC','STSong','SimSun','NSimSun','LXGW WenKai','Kaiti SC','STKaiti','KaiTi','楷体','Noto Serif CJK SC','Songti SC',serif",fontMono:"'SF Mono','Cascadia Code','Consolas',monospace",popupShadow:"0 8px 48px rgba(0,0,0,0.5)"};function ie(t){var e=parseInt(t,10);return isNaN(e)?"":e<=18?"var(--iv-age-young)":e<=25?"var(--iv-age-prime)":e<=30?"var(--iv-age-mature)":"var(--iv-age-senior)"}function re(t){return t<=25?"var(--iv-ring-low)":t<=50?"var(--iv-ring-mid)":t<=75?"var(--iv-ring-high)":"var(--iv-ring-top)"}function Ft(t){return t.replace(/(\d+(?:\.\d+)?)/g,"<b>$1</b>")}function tt(t){if(!t)return!1;var e=String(t).match(/\d+(?:\.\d+)?/);return!!(e&&parseFloat(e[0])>0)}function jt(t){var e="";return e+="--iv-bg:"+t.bg+";",e+="--iv-card:"+t.card+";",e+="--iv-card-alt:"+t.cardAlt+";",e+="--iv-text:"+t.text+";",e+="--iv-text-sub:"+t.textSub+";",e+="--iv-text-muted:"+t.textMuted+";",e+="--iv-red:"+t.red+";",e+="--iv-red-dark:"+t.redDark+";",e+="--iv-red-glow:"+t.redGlow+";",e+="--iv-gold:"+t.gold+";",e+="--iv-gold-pale:"+t.goldPale+";",e+="--iv-border:"+t.border+";",e+="--iv-divider:"+t.divider+";",e+="--iv-bar-bg:"+t.barBg+";",e+="--iv-bar-fill:"+t.barFill+";",e+="--iv-tag-bg:"+t.tagBg+";",e+="--iv-tag-border:"+t.tagBorder+";",e+="--iv-tag-text:"+t.tagText+";",e+="--iv-charm-bg:"+t.charmBg+";",e+="--iv-charm-border:"+t.charmBorder+";",e+="--iv-charm-text:"+t.charmText+";",e+="--iv-lost-bg:"+t.lostBg+";",e+="--iv-lost-border:"+t.lostBorder+";",e+="--iv-lost-text:"+t.lostText+";",e+="--iv-pure-bg:"+t.pureBg+";",e+="--iv-pure-border:"+t.pureBorder+";",e+="--iv-pure-text:"+t.pureText+";",e+="--iv-table-stripe:"+t.tableStripe+";",e+="--iv-age-young:"+t.ageYoung+";",e+="--iv-age-prime:"+t.agePrime+";",e+="--iv-age-mature:"+t.ageMature+";",e+="--iv-age-senior:"+t.ageSenior+";",e+="--iv-hero-from:"+t.heroBgFrom+";",e+="--iv-hero-to:"+t.heroBgTo+";",e+="--iv-font:"+t.font+";",e+="--iv-font-mono:"+t.fontMono+";",e+="--iv-popup-shadow:"+t.popupShadow+";",e+="--iv-ring-low:#c41e3a;",e+="--iv-ring-mid:#d4783a;",e+="--iv-ring-high:#c9a050;",e+="--iv-ring-top:#7aaa7a;",e}function ne(){var t="";return t+=".iv-wrap{"+jt(te)+"}",t+=".dark .iv-wrap{"+jt(ee)+"}",t+=".iv-popup{display:flex;flex-direction:column;max-width:860px;width:100%;max-height:88vh;background:var(--iv-bg);border:1px solid var(--iv-border);box-shadow:var(--iv-popup-shadow);overflow:hidden;box-sizing:border-box;}",t+=".iv-popup-body{flex:1;overflow-y:auto;overflow-x:hidden;}",t+=".iv-popup-body::-webkit-scrollbar{width:4px;}",t+=".iv-popup-body::-webkit-scrollbar-track{background:transparent;}",t+=".iv-popup-body::-webkit-scrollbar-thumb{background:var(--iv-divider);}",t+=".iv-popup-body::-webkit-scrollbar-thumb:hover{background:var(--iv-border);}",t+=".iv-top-bar{display:flex;align-items:center;justify-content:space-between;padding:14px 22px;border-bottom:2px solid var(--iv-border);background:var(--iv-card-alt);flex-shrink:0;position:sticky;top:0;z-index:5;}",t+=".iv-top-bar .iv-name{font-family:var(--iv-font);font-size:15px;font-weight:700;color:var(--iv-text);letter-spacing:3px;}",t+=".iv-top-bar .iv-btns{display:flex;gap:8px;align-items:center;}",t+=".iv-top-btn{font-family:var(--iv-font);font-size:10.5px;letter-spacing:2px;padding:5px 14px;cursor:pointer;transition:all 0.2s;background:transparent;border:1px solid var(--iv-border);color:var(--iv-text-sub);white-space:nowrap;}",t+=".iv-top-btn:hover{border-color:var(--iv-red);color:var(--iv-red);background:var(--iv-red-glow);}",t+=".iv-top-close{width:26px;height:26px;display:flex;align-items:center;justify-content:center;background:transparent;border:1px solid var(--iv-border);color:var(--iv-text-muted);font-size:14px;cursor:pointer;transition:all 0.2s;flex-shrink:0;line-height:1;padding:0;}",t+=".iv-top-close:hover{border-color:var(--iv-red);color:var(--iv-red);background:var(--iv-red-glow);}",t+=".iv-wrap{font-family:var(--iv-font);background:var(--iv-bg);color:var(--iv-text);line-height:1.7;font-size:13px;}",t+=".iv-wrap *{margin:0;padding:0;box-sizing:border-box;}",t+=".iv-wrap b{color:var(--iv-red);font-weight:700;}",t+=".iv-hero{position:relative;text-align:center;padding:32px 24px 20px;background:linear-gradient(180deg,var(--iv-hero-from) 0%,var(--iv-hero-to) 100%);border-bottom:1px solid var(--iv-border);}",t+='.iv-hero::before{content:"";position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,transparent,var(--iv-red),transparent);}',t+='.iv-hero::after{content:"";position:absolute;top:8px;left:16px;width:12px;height:12px;border-left:1px solid var(--iv-border);border-top:1px solid var(--iv-border);}',t+=".iv-hero-corner{position:absolute;top:8px;right:16px;width:12px;height:12px;border-right:1px solid var(--iv-border);border-top:1px solid var(--iv-border);}",t+=".iv-hero-top{display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:wrap;margin-bottom:6px;}",t+=".iv-hero-name{font-size:26px;font-weight:700;letter-spacing:6px;color:var(--iv-text);}",t+=".iv-hero-grade{display:inline-flex;align-items:center;justify-content:center;min-width:58px;height:32px;padding:0 14px;font-size:16px;font-weight:800;letter-spacing:6px;color:#fff;background:var(--iv-red);transform:rotate(-1.5deg);box-shadow:2px 2px 0 var(--iv-red-dark);}",t+=".iv-hero-rank{font-size:11px;color:var(--iv-text-muted);letter-spacing:3px;margin-top:2px;}",t+=".iv-hero-desc{font-size:12.5px;color:var(--iv-text-sub);line-height:1.85;max-width:680px;margin:12px auto 0;text-align:left;font-style:italic;padding:12px 16px;border-left:3px solid var(--iv-red);background:var(--iv-card);}",t+=".iv-sec-title{font-size:10px;font-weight:600;letter-spacing:4px;color:var(--iv-red);text-transform:uppercase;padding:22px 22px 8px;margin-bottom:6px;border-bottom:1px solid var(--iv-divider);display:flex;align-items:center;gap:10px;}",t+=".iv-sec-title em{font-style:normal;color:var(--iv-text-muted);font-weight:400;font-size:9px;letter-spacing:2px;margin-left:auto;}",t+=".iv-sec{margin:0 20px 12px;padding:18px 20px;background:var(--iv-card);border:1px solid var(--iv-border);}",t+=".iv-basic-row{display:flex;gap:20px;align-items:baseline;flex-wrap:wrap;margin-bottom:8px;}",t+=".iv-basic-row .lbl{color:var(--iv-text-muted);font-size:10.5px;letter-spacing:1.5px;text-transform:uppercase;margin-right:6px;}",t+=".iv-basic-body{font-size:12.5px;color:var(--iv-text-sub);line-height:1.75;}",t+=".iv-style-row{display:flex;gap:14px;}",t+=".iv-style-col{flex:1;min-width:0;}",t+=".iv-style-col h4{font-size:9.5px;text-transform:uppercase;letter-spacing:2.5px;color:var(--iv-red);margin-bottom:8px;padding-bottom:6px;border-bottom:1px solid var(--iv-divider);}",t+=".iv-style-col p{font-size:12px;color:var(--iv-text-sub);line-height:1.75;}",t+=".iv-score{margin-bottom:9px;}",t+=".iv-score-row{display:flex;align-items:center;gap:10px;}",t+=".iv-score-lbl{font-size:11px;color:var(--iv-text-muted);min-width:72px;text-align:right;letter-spacing:1px;}",t+=".iv-score-bar{flex:1;height:6px;background:var(--iv-bar-bg);overflow:hidden;}",t+=".iv-score-fill{height:100%;background:var(--iv-bar-fill);transition:width 0.6s ease;}",t+=".iv-score-num{font-size:13px;font-weight:800;color:var(--iv-red);min-width:46px;font-family:var(--iv-font-mono);}",t+=".iv-score-desc{font-size:10.5px;color:var(--iv-text-muted);margin-left:82px;margin-top:2px;line-height:1.5;}",t+=".iv-tags{display:flex;flex-wrap:wrap;gap:5px;}",t+=".iv-tag{display:inline-block;padding:3px 10px;font-size:10.5px;letter-spacing:1px;background:var(--iv-tag-bg);border:1px solid var(--iv-tag-border);color:var(--iv-tag-text);}",t+=".iv-tag.charm{background:var(--iv-charm-bg);border:1px solid var(--iv-charm-border);color:var(--iv-charm-text);}",t+=".iv-pure-ring-wrap{text-align:center;}",t+=".iv-pure-ring{display:inline-flex;align-items:center;justify-content:center;width:90px;height:90px;border-radius:50%;font-size:24px;font-weight:800;font-family:var(--iv-font-mono);position:relative;border-width:3px;border-style:solid;}",t+=".iv-pure-lbl{font-size:9px;color:var(--iv-text-muted);margin-top:6px;letter-spacing:3px;text-transform:uppercase;}",t+=".iv-pure-info{display:flex;flex-direction:column;gap:10px;}",t+=".iv-pure-info-row{font-size:12.5px;}",t+=".iv-pure-info-row .lbl{color:var(--iv-text-muted);letter-spacing:1.5px;font-size:10.5px;text-transform:uppercase;margin-right:8px;}",t+=".iv-pure-info-row .val{color:var(--iv-text);font-weight:500;}",t+=".iv-pd-list{display:flex;flex-direction:column;gap:1px;margin-top:4px;}",t+=".iv-pd-row{display:flex;align-items:center;gap:10px;padding:6px 10px;font-size:12px;}",t+=".iv-pd-row:nth-child(even){background:var(--iv-table-stripe);}",t+=".iv-pd-name{color:var(--iv-text);font-weight:500;min-width:80px;}",t+=".iv-pd-data{color:var(--iv-text-sub);font-size:11px;flex:1;}",t+=".iv-badge{display:inline-block;padding:2px 10px;font-size:9.5px;font-weight:700;letter-spacing:2px;text-transform:uppercase;}",t+=".iv-badge.lost{background:var(--iv-lost-bg);color:var(--iv-lost-text);border:1px solid var(--iv-lost-border);}",t+=".iv-badge.pure{background:var(--iv-pure-bg);color:var(--iv-pure-text);border:1px solid var(--iv-pure-border);}",t+=".iv-stat-cards{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:14px;}",t+=".iv-stat-card{flex:1;min-width:110px;text-align:center;padding:18px 10px 14px;background:var(--iv-card-alt);border:1px solid var(--iv-border);}",t+=".iv-stat-num{font-size:30px;font-weight:800;color:var(--iv-red);line-height:1;font-family:var(--iv-font-mono);}",t+=".iv-stat-lbl{font-size:9px;color:var(--iv-text-muted);letter-spacing:3px;text-transform:uppercase;margin-top:6px;}",t+=".iv-tbl{width:100%;border-collapse:collapse;font-size:11.5px;}",t+=".iv-tbl th{text-align:left;font-weight:500;color:var(--iv-text-muted);font-size:9.5px;text-transform:uppercase;letter-spacing:2px;padding:6px 10px;border-bottom:2px solid var(--iv-divider);}",t+=".iv-tbl td{padding:5px 10px;border-bottom:1px solid var(--iv-divider);color:var(--iv-text-sub);}",t+=".iv-tbl tr:nth-child(even) td{background:var(--iv-table-stripe);}",t+=".iv-dev-row{display:flex;gap:12px;padding:10px 0;border-bottom:1px solid var(--iv-divider);align-items:flex-start;}",t+=".iv-dev-row:last-child{border-bottom:none;}",t+=".iv-dev-label{font-size:10.5px;font-weight:600;letter-spacing:2px;color:var(--iv-red);text-transform:uppercase;min-width:80px;flex-shrink:0;padding-top:2px;}",t+=".iv-dev-body{font-size:12px;color:var(--iv-text-sub);line-height:1.75;flex:1;}",t+=".iv-exp-wrap{border-left:2px solid var(--iv-border);margin-left:10px;padding-left:18px;}",t+=".iv-exp-item{margin-bottom:16px;position:relative;}",t+=".iv-exp-item:last-child{margin-bottom:0;}",t+=".iv-exp-item h4{font-size:10.5px;letter-spacing:2.5px;color:var(--iv-red);text-transform:uppercase;margin-bottom:4px;}",t+=".iv-exp-item p{font-size:12px;color:var(--iv-text-sub);line-height:1.75;}",t+='.iv-exp-item::before{content:"";position:absolute;left:-24px;top:6px;width:8px;height:8px;background:var(--iv-red);border-radius:50%;}',t+=".iv-rev-list{display:flex;flex-direction:column;gap:4px;margin-top:6px;}",t+=".iv-rev{font-size:12px;color:var(--iv-text-sub);line-height:1.65;padding:8px 12px;border-left:2px solid var(--iv-divider);background:var(--iv-card-alt);}",t+=".iv-rev strong{color:var(--iv-text);}",t+=".iv-rev .qt{color:var(--iv-gold);}",t+=".iv-rank-pro{color:var(--iv-pure-text);font-weight:600;}",t+=".iv-rank-con{color:var(--iv-lost-text);font-weight:600;}",t+="@media(max-width:600px){.iv-style-row{flex-direction:column;}.iv-stat-cards{flex-direction:column;}.iv-dev-label{min-width:60px;}}",t}function oe(t){var e='<div class="iv-hero">';return e+='<div class="iv-hero-corner"></div>',e+='<div class="iv-hero-top">',e+='<span class="iv-hero-name">'+c(t.name||"—")+"</span>",t.grade&&(e+='<span class="iv-hero-grade">'+c(t.grade)+"</span>"),e+="</div>",t.globalRank&&(e+='<div class="iv-hero-rank">'+c(t.globalRank)+"</div>"),t.description&&(e+='<div class="iv-hero-desc">'+c(t.description)+"</div>"),e+="</div>",e}function se(t){var e='<div class="iv-sec-title">基本档案<em>BASIC PROFILE</em></div>';if(e+='<div class="iv-sec">',t.sex||t.age){var i=parseInt(t.age,10),r=isNaN(i)?t.age:String(i),n=ie(t.age);e+='<div class="iv-basic-row">',t.sex&&(e+='<span><span class="lbl">性别</span><span style="color:var(--iv-text);font-weight:500;">'+c(t.sex)+"</span></span>"),t.age&&(e+='<span><span class="lbl">年龄</span><span style="color:'+n+';font-weight:700;font-family:var(--iv-font-mono);">'+c(r)+"</span></span>"),e+="</div>"}return t.body&&(e+='<div class="iv-basic-body">'+Ft(c(t.body))+"</div>"),e+="</div>",e}function ae(t){if(!t.dailyClothes&&!t.privateClothes&&!t.makeup)return"";var e='<div class="iv-sec-title">外貌风格<em>STYLE DOSSIER</em></div>';e+='<div class="iv-sec"><div class="iv-style-row">';for(var i=[{t:"日常着装",c:t.dailyClothes},{t:"私密衣着",c:t.privateClothes},{t:"妆容风格",c:t.makeup}],r=0;r<i.length;r++)i[r].c&&(e+='<div class="iv-style-col"><h4>'+c(i[r].t)+"</h4><p>"+c(i[r].c)+"</p></div>");return e+="</div></div>",e}function vt(t,e){var i='<div class="iv-score">';return i+='<div class="iv-score-row">',i+='<span class="iv-score-lbl">'+c(t)+"</span>",i+='<div class="iv-score-bar"><div class="iv-score-fill" style="width:'+e.score+'%"></div></div>',i+='<span class="iv-score-num">'+e.score+"/100</span>",i+="</div>",e.desc&&(i+='<div class="iv-score-desc">'+c(e.desc)+"</div>"),i+="</div>",i}function gt(t,e){for(var i='<div class="iv-tags">',r=0;r<t.length;r++)i+='<span class="iv-tag'+(e?" "+e:"")+'">#'+c(t[r])+"</span>";return i+="</div>",i}function le(t){var e='<div class="iv-sec-title">心理性向<em>PSYCH EVALUATION</em></div>';return e+='<div class="iv-sec">',t.orientation&&(e+='<div style="margin-bottom:12px;font-size:12.5px;"><span style="color:var(--iv-text-muted);">性取向</span>　<span style="color:var(--iv-text);font-weight:500;">'+c(t.orientation)+"</span></div>"),t.shameIndex&&(e+=vt("羞耻指数",t.shameIndex)),t.confidenceIndex&&(e+=vt("性自信指数",t.confidenceIndex)),t.opennessIndex&&(e+=vt("性开放度",t.opennessIndex)),t.coreFetishes.length>0&&(e+='<div style="margin-top:12px;"><span style="font-size:10px;color:var(--iv-text-muted);letter-spacing:3px;text-transform:uppercase;">核心性癖</span>',e+='<div style="margin-top:6px;">'+gt(t.coreFetishes,"")+"</div></div>"),e+="</div>",e}function ce(t){var e='<div class="iv-sec-title">纯洁档案<em>PURITY RECORD</em></div>';e+='<div class="iv-sec">';var i=t.purityScore.match(/(\d+)/),r=i?parseInt(i[1],10):0,n=re(r);if(e+='<div class="iv-style-row" style="align-items:center;">',e+='<div style="flex:0 0 auto;padding-right:24px;">',e+='<div class="iv-pure-ring-wrap">',e+='<div class="iv-pure-ring" style="border-color:'+n+";color:"+n+';">'+r+"%</div>",e+='<div class="iv-pure-lbl">纯洁评分</div>',e+="</div></div>",e+='<div class="iv-pure-info">',t.isVirgin&&(e+='<div class="iv-pure-info-row"><span class="lbl">贞洁状态</span><span class="val">'+c(t.isVirgin)+"</span></div>"),t.defloration&&t.defloration!=="无"?e+='<div class="iv-pure-info-row"><span class="lbl">初夜记录</span><span class="val" style="color:var(--iv-text-sub);font-weight:400;">'+c(t.defloration)+"</span></div>":t.defloration==="无"&&(e+='<div class="iv-pure-info-row"><span class="lbl">初夜记录</span><span class="val" style="color:var(--iv-text-muted);">尚无</span></div>'),e+="</div></div>",t.purityDetails){e+='<div style="margin-top:16px;font-size:9px;color:var(--iv-text-muted);letter-spacing:3px;text-transform:uppercase;margin-bottom:6px;">部位纯洁明细</div>',e+='<div class="iv-pd-list">';for(var o=t.purityDetails.split(/[-\n]/).map(function(h){return h.trim()}).filter(Boolean),s=0;s<o.length;s++){var a=o[s],d=a.indexOf("已失")>=0,p=a.search(/[：:]/),l="",g="";if(p>=0){l=a.substring(0,p).trim();var u=a.substring(p+1).trim(),f=u.match(/[已未]失\s*[（(]([^)）]+)[)）]/);f&&(g=f[1])}else l=a;e+='<div class="iv-pd-row">',e+='<span class="iv-pd-name">'+c(l)+"</span>",e+='<span class="iv-badge '+(d?"lost":"pure")+'">'+(d?"已失":"未失")+"</span>",e+='<span class="iv-pd-data">'+(g?c(g):"")+"</span>",e+="</div>"}e+="</div>"}return e+="</div>",e}function pe(t){var e='<div class="iv-sec-title">性爱统计<em>SEXUAL STATISTICS</em></div>';if(e+='<div class="iv-sec">',e+='<div class="iv-stat-cards">',t.sexCount&&(e+='<div class="iv-stat-card"><div class="iv-stat-num">'+c(Nt(t.sexCount)||t.sexCount)+'</div><div class="iv-stat-lbl">总次数</div></div>'),(t.partnerCount||t.partnerGenderRatio)&&(e+='<div class="iv-stat-card"><div class="iv-stat-num">'+c(kt(t.partnerCount,t.partnerGenderRatio))+'</div><div class="iv-stat-lbl">人数</div>'+Mt(t.partnerGenderRatio,t.partnerCount)+"</div>"),t.frequency&&(e+='<div class="iv-stat-card"><div style="font-size:15px;font-weight:700;color:var(--iv-red);">'+c(t.frequency)+'</div><div class="iv-stat-lbl">频率</div></div>'),e+="</div>",t.partnerList.length>0){e+='<div style="margin-top:12px;"><span style="font-size:9px;color:var(--iv-text-muted);letter-spacing:3px;text-transform:uppercase;">性伴名单</span>',e+='<table class="iv-tbl" style="margin-top:4px;"><thead><tr><th>姓名</th><th>身份</th><th>关系</th><th>强迫</th><th>占比</th></tr></thead><tbody>';for(var i=0;i<t.partnerList.length;i++){var r=t.partnerList[i];e+="<tr><td>"+c(r.name)+"</td><td>"+c(r.identity)+"</td><td>"+c(r.relationship)+"</td><td>"+c(r.forced)+"</td><td>"+c(r.percentage)+"</td></tr>"}e+="</tbody></table></div>"}var n=["#b5362e","#8b6d30","#4a9a74","#c08040","#5a90b0","#8a6ab0","#9a6040","#6a8090"];return t.positionItems.length>0&&(e+='<div style="margin-top:14px;padding-top:12px;border-top:1px solid rgba(128,128,128,0.08)"><span style="font-size:9px;color:var(--iv-text-muted);letter-spacing:3px;text-transform:uppercase">常用体位</span>'+ct(t.positionItems,n,90,.42)+"</div>"),t.locationItems.length>0&&(e+='<div style="margin-top:10px;padding-top:10px;border-top:1px solid rgba(128,128,128,0.08)"><span style="font-size:9px;color:var(--iv-text-muted);letter-spacing:3px;text-transform:uppercase">场所分布</span>'+ct(t.locationItems,n,90,.42)+"</div>"),e+="</div>",e}function de(t){for(var e=[["口部开发",t.devMouth],["手部开发",t.devHand],["足部开发",t.devFoot],["乳部开发",t.devBreast],["阳具开发",t.devPenis],["阴部开发",t.devVagina],["肛部开发",t.devAnal]],i=[],r=0;r<e.length;r++){var n=e[r][1];n&&n!=="不适用"&&i.push(e[r])}if(i.length===0)return"";var o='<div class="iv-sec-title">开发状态<em>DEVELOPMENT STATUS</em></div>';o+='<div class="iv-sec">';for(var r=0;r<i.length;r++)o+='<div class="iv-dev-row">',o+='<span class="iv-dev-label">'+c(i[r][0])+"</span>",o+='<span class="iv-dev-body">'+Ft(c(i[r][1]))+"</span>",o+="</div>";return o+="</div>",o}function ve(t){if(!tt(t.pregnancy)&&!tt(t.impregnate))return"";var e='<div class="iv-sec-title">生育记录<em>REPRODUCTION</em></div>';return e+='<div class="iv-sec">',tt(t.pregnancy)&&(e+='<div style="margin-bottom:8px;font-size:12.5px;"><span style="color:var(--iv-text-muted);">孕产记录</span>　<span style="color:var(--iv-text);font-weight:600;">'+c(t.pregnancy)+"</span></div>",t.pregnancyDetails&&t.pregnancyDetails!=="无"&&(e+='<div style="font-size:12px;color:var(--iv-text-sub);line-height:1.75;margin-bottom:10px;">'+c(t.pregnancyDetails)+"</div>")),tt(t.impregnate)&&(e+='<div style="margin-bottom:8px;font-size:12.5px;"><span style="color:var(--iv-text-muted);">使人怀孕</span>　<span style="color:var(--iv-text);font-weight:600;">'+c(t.impregnate)+"</span></div>",t.impregnateDetails&&t.impregnateDetails!=="无"&&(e+='<div style="font-size:12px;color:var(--iv-text-sub);line-height:1.75;">'+c(t.impregnateDetails)+"</div>")),e+="</div>",e}function ge(t){if(!t.mastCount&&!t.mastFreq&&!t.mastFirst&&!t.mastWay)return"";var e='<div class="iv-sec-title">自慰档案<em>MASTURBATION</em></div>';return e+='<div class="iv-sec">',t.mastCount&&t.mastCount!=="无"&&(e+='<div style="margin-bottom:4px;font-size:12.5px;"><span style="color:var(--iv-text-muted);">总计</span>　<span style="color:var(--iv-text);font-weight:600;">'+c(t.mastCount)+"</span></div>"),t.mastFreq&&t.mastFreq!=="无"&&(e+='<div style="margin-bottom:12px;font-size:12.5px;"><span style="color:var(--iv-text-muted);">频率</span>　<span style="color:var(--iv-text);font-weight:600;">'+c(t.mastFreq)+"</span></div>"),e+='<div class="iv-exp-wrap">',t.mastFirst&&t.mastFirst!=="无"&&(e+='<div class="iv-exp-item"><h4>第一次自慰</h4><p>'+c(t.mastFirst)+"</p></div>"),t.mastWay&&t.mastWay!=="无"&&(e+='<div class="iv-exp-item"><h4>常用方式</h4><p>'+c(t.mastWay)+"</p></div>"),e+="</div></div>",e}function ue(t){if(!t.firstExp&&!t.lastExp&&!t.bestExp)return"";var e='<div class="iv-sec-title">性经历档案<em>EXPERIENCE</em></div>';e+='<div class="iv-sec"><div class="iv-exp-wrap">';for(var i=[["初体验",t.firstExp],["最近一次",t.lastExp],["最爽一次",t.bestExp]],r=0;r<i.length;r++){var n=i[r][1];n&&n!=="无"&&n!=="暂无数据"&&(e+='<div class="iv-exp-item"><h4>'+c(i[r][0])+"</h4><p>"+c(n)+"</p></div>")}return e+="</div></div>",e}function me(t){var e='<div class="iv-sec-title">综合评估<em>ASSESSMENT</em></div>';if(e+='<div class="iv-sec">',t.charmTypes.length>0&&(e+='<div style="margin-bottom:10px;"><span style="font-size:9px;color:var(--iv-text-muted);letter-spacing:3px;text-transform:uppercase;">魅力类型</span>',e+='<div style="margin-top:5px;">'+gt(t.charmTypes,"charm")+"</div></div>"),t.pornTags.length>0&&(e+='<div style="margin-bottom:12px;"><span style="font-size:9px;color:var(--iv-text-muted);letter-spacing:3px;text-transform:uppercase;">色情分类</span>',e+='<div style="margin-top:5px;">'+gt(t.pornTags,"")+"</div></div>"),t.rankAdvantages&&(e+='<div style="margin-bottom:6px;font-size:12px;line-height:1.7;">',e+='<span class="iv-rank-pro">▲ 排名优势</span><br>',e+='<span style="color:var(--iv-text-sub);">'+c(t.rankAdvantages)+"</span></div>"),t.rankDisadvantages&&(e+='<div style="margin-bottom:12px;font-size:12px;line-height:1.7;">',e+='<span class="iv-rank-con">▼ 排名劣势</span><br>',e+='<span style="color:var(--iv-text-sub);">'+c(t.rankDisadvantages)+"</span></div>"),t.bestPart&&(e+='<div style="margin-bottom:8px;font-size:12.5px;"><span style="color:var(--iv-text-muted);">最具吸引力部位</span>　<span style="color:var(--iv-text);font-weight:500;">'+c(t.bestPart)+"</span></div>"),t.voice&&(e+='<div style="margin-bottom:12px;font-size:12.5px;"><span style="color:var(--iv-text-muted);">声音档案</span><div style="color:var(--iv-text-sub);margin-top:4px;line-height:1.7;">'+c(t.voice).replace(/\n/g,"<br>")+"</div></div>"),t.reviews){e+='<div style="margin-top:8px;"><span style="font-size:9px;color:var(--iv-text-muted);letter-spacing:3px;text-transform:uppercase;">流言</span>',e+='<div class="iv-rev-list" style="margin-top:6px;">';for(var i=t.reviews.split(/[-\n]/).map(function(d){return d.trim()}).filter(Boolean),r=0;r<i.length;r++){var n=i[r],o=n.search(/[：:]/);if(o>0){var s=n.substring(0,o).trim(),a=n.substring(o+1).trim();e+='<div class="iv-rev"><strong>'+c(s)+'</strong>：<span class="qt">「</span>'+c(a)+'<span class="qt">」</span></div>'}else e+='<div class="iv-rev"><span class="qt">「</span>'+c(n)+'<span class="qt">」</span></div>'}e+="</div></div>"}return t.protagonistNote&&(e+=`<div style="margin-top:10px;padding:8px 12px;background:var(--iv-card-alt);border-left:3px solid var(--iv-red);font-size:13px;font-family:'Noto Sans SC','PingFang SC','Microsoft YaHei',sans-serif;color:var(--iv-text-sub);line-height:1.6">`+c(t.protagonistNote)+"</div>"),t.characterSelfNote&&(e+=`<div style="margin-top:8px;padding:8px 12px;background:var(--iv-card-alt);border-left:3px solid var(--iv-gold);font-size:13px;font-family:'Noto Sans SC','PingFang SC','Microsoft YaHei',sans-serif;color:var(--iv-text-sub);line-height:1.6">`+c(t.characterSelfNote)+"</div>"),e+="</div>",e}function Ht(t,e,i){var r=ne(),n="";n+=oe(t),n+=se(t),n+=ae(t),n+=le(t),n+=ce(t),n+=pe(t),n+=ve(t),n+=de(t),n+=ge(t),n+=ue(t),n+=me(t);var o='<div class="iv-top-bar"><span class="iv-name">'+c(e)+'</span><div class="iv-btns"><button class="iv-top-btn" id="investigationRegenerateBtn" data-name="'+c(e)+'"'+(i?" disabled":"")+">"+(i?"调查中...":"再次生成")+'</button><button class="iv-top-btn" id="investigationDeleteBtn" data-name="'+c(e)+'">清除全部档案</button><button class="iv-top-close" id="panelClose">&times;</button></div></div>';return"<style>"+r+'</style><div class="iv-popup"><div class="iv-popup-body"><div class="iv-wrap">'+o+n+"</div></div></div>"}var ut=new Set,mt="investigation";function Lt(t){return Array.isArray(t)?t.filter(e=>e&&typeof e.content=="string").map(e=>({content:e.content,timestamp:typeof e.timestamp=="string"?e.timestamp:"",...e.parsedData!==void 0?{parsedData:e.parsedData}:{}})):[]}async function et(t){let e=C(mt,{});return Lt(e[t])}async function xt(t,e){let i=C(mt,{});return i[t]=Lt(e),E(mt,i)}function fe(){try{return L()||""}catch{return""}}async function ht(t){return await et(t)}async function xe(t,e){let i=await et(t),r=fe()||new Date().toLocaleString("zh-CN");i.push({content:e,timestamp:r}),await xt(t,i);try{window.__ubEmitAchievement?.("investigation_done",{})}catch{}try{window.__ubEmitAchievement?.("action-on-date",{action:"investigation_done"})}catch{}}async function fi(t,e){let i=await et(t);if(e===void 0)i.length=0;else if(e>=0&&e<i.length)i.splice(e,1);else{A()?.warning("该条档案已不存在（列表可能已刷新），未做任何改动。","大调查");return}await xt(t,i)}async function xi(t,e,i){let r=await et(t);e<0||e>=r.length||(r[e]={content:i,timestamp:r[e].timestamp},await xt(t,r))}async function hi(t){return(await ht(t)).length>0}var he=`
---

## 接续往期调查（本轮特殊设定）

本轮为「接续调查」——已提供该角色一份往期档案作为基线（见下方【往期档案基线】）。本轮**不输出完整档案**，而是输出增量两部分，由系统合并到基线上生成新档案：

1. <DIFF>……</DIFF>：仅列出相对基线**发生变化或需更新**的字段，每项格式为【字段名】新值（给出该字段完整新值，替换基线对应字段）。包括：
   - 数值/状态字段演进（纯洁值、性爱次数、性伴人数、对象男女比、各项指数、开发度、自慰次数、品级、排名、最近/最佳经历、评语、备注等）；
   - 百分比列表字段（性伴名单、常用体位、常用场所）若分布变化，**整列替换**为新完整列表（百分比重新归一）；
   - 关联字段必须一并输出（如纯洁值变化则纯洁度明细同步；性爱次数变化则性伴名单/频率/体位等同步），保持档案内部自洽。
2. <NEW>……</NEW>：仅列出基线中**不存在的新增条目**，每项格式为【字段名】新条目，系统将**追加**到基线对应列表。仅用于纯 additive 列表（评语、性癖、魅力类型、色情标签、纯洁度明细等）；百分比列表不得用 NEW 追加（须走 DIFF 整列替换）。

要求：
- 结合当前剧情进展与角色状态变化演进基线，数值字段反映当前状态——不复制基线、不无视基线、不重述未变字段。
- 字段名沿用基线档案的【字段名】写法。
- 不要在 DIFF/NEW 中重 emit 未变化字段（本轮目的即省 token）。
- 仍须遵循上述全部描写与格式要求。
`;function be(t){return`【往期档案基线（接续调查基线，供增量更新，非本轮正文）】

=== 往期档案 ｜ `+(t.timestamp||"时间未记录")+` ===
`+t.content.trim()}async function ye(t){return`**请严格按照以下格式输出完整的大调查报告，不要添加任何额外内容或自由发挥格式。**
在输入"大调查app"或"打开大调查app"后，本轮严格不推进剧情内容，专注描写大调查app显示的数据

核心规则：大调查app的显示与使用是面向屏幕前的使用者（即"你"）的上帝视角工具。你必须绝对禁止描写剧情推进、角色反应或任何叙事性内容，专注于详细、完整地呈现app所显示的数据。

---

## 描写哲学

你的输出是一份具有强烈感官冲击的机密档案。每一段描述文字都必须遵循以下原则：

1. **感官优先**：每个身体部位的描述必须同时包含视觉（颜色/形状/光泽）、触觉（温度/湿度/质感）、嗅觉（气息类型/浓淡）等维度。
2. **状态对比**：任何部位的描述必须涵盖「日常状态」与「发情/开发后状态」的视觉对比变化。如：乳头的颜色从日常的色泽变为兴奋时的充血深色，乳房从自然垂坠变为饱满挺翘。
3. **镜头语言**：使用电影镜头式的描写视角——先用广角勾勒整体，再用特写聚焦关键细节，引导读者想象正在透过镜头窥视。
4. **禁忌感**：档案本身是「不应存在的机密」，阅读者正在偷窥不应被知晓的私密数据。这种窥视的背德感应渗透到每一句话中。

---

## 大调查App核心定义

大调查app是一款神秘数据查询工具，其核心功能是查询指定角色的全部真实性经验、性经历、身体数据、外表风格及深层心理特质。

**性别适配原则**：大调查app支持对男/女角色的查询。AI 必须先判断角色性别，再根据性别选用对应的字段和描述模板：
- **女性角色**：使用全部女性专属字段（阴部开发、阴道相关数据、子宫相关数据、怀孕/生产记录等）。
- **男性角色**：使用全部男性专属字段（阳具开发、阴茎相关数据、睾丸相关数据、使人怀孕记录等）。跳过不适用字段（阴部开发、子宫相关数据、怀孕/生产记录等）。

---

## 大调查App功能详解

### 1. 使用触发与权限
- 查询对象：根据输入要求查询指定角色。
- 神秘力量：大调查app的力量是不可被阻挡、绝对真实的。无论角色有何种能力、防护或隐秘，数据均能被完整获取。
- 色情感：确保查询报告的色情感（包括未经人事的青春感和各类反差感）

### 2. 查询数据展示结构
每次启动查询后，必须按以下结构完整输出所有要素

**核心规则：AI 必须严格遵守以下格式，每次输出保持一致，不得使用任何 Markdown 语法。**
---
## 格式强制规则（必须遵守）

1. **所有字段** 使用 \`【字段名】内容\` 格式。字段名用中文全角方括号 \`【】\` 包裹，后直接跟内容（可选的冒号 \`：\` 也接受）。
2. **禁止使用任何 Markdown 语法**：禁止 \`**粗体**\`、\`*斜体*\`、\`### 标题\`、反引号、\`~~删除线~~\`、\`---\` 分隔线、代码块等。
3. **多行内容**：字段内容可以跨多行，直到遇到下一个 \`【字段名】\` 或两个连续换行为止。
4. **列表项**：每行一条，以 \`- \` 开头。
5. **标签**：使用 \`#标签名\` 格式，空格分隔。
6. **进度条**：使用格式 \`XX/100 —— 说明文字\`（XX为0-100的数字）。
7. **身体部位数据**：第一行为数据统计行（包含次数、人数等量化数据）。⚠️ **铁律**：第一行统计数据必须独占一行，只包含数字统计信息（如"口交X次，让对方射精X次"），后续描述文字必须从下一行开始。**绝对禁止**将统计数据与描述文字放在同一行或同一段落中！两者之间必须有换行符分隔。否则会导致解析崩溃！
正确格式（✓）：
【口部开发】口交X次，让对方射精X次
描述文字从第二行开始，描写唇形变化、口腔敏感度……
错误格式（✗）：
【口部开发】口交X次，让对方射精X次。描述文字……（绝对禁止这种同一行的写法！）
8. **百分比格式**：体位和场所的每条数据后需标注百分比，格式为「名称（约XX%）」，各条目用顿号或逗号分隔，百分比之和应为100%。
9. **不要输出** \`====================================\` 等装饰性分隔线。
10. **不要输出** \`机密档案\` 等标题装饰。
11. **性别专属字段**：根据角色性别输出对应字段。女性输出阴部开发、子宫相关数据、怀孕/生产记录；男性输出阳具开发、使人怀孕记录；

---

## 报告内容模板

请严格按照以下字段顺序输出。每个字段都必须出现，如无相关信息则填「无」或「未开发」。若字段对当前性别不适用，填「不适用」并整体跳过该模块。

### 【基础档案】
【姓名】角色全名
【性别】男/女
【年龄】数字岁（可带一位小数，如18.5岁）
【特写】人物背景和形象的详细文字描述。现说明人物身份背景和特点，然后捕捉最具代表性的形象（应使用独立于当前剧情的角色代表性形象），包含面部特征、气质、表情、着装风格、妆容、背景元素及暗示的角色特质等。
【身材数据】身高XXcm，体重XXkg。
女性：三围XX-XX-XXcm，罩杯X。
男性：阴茎勃起长度XXcm，疲软长度XXcm，龟头直径XXcm，睾丸体积XX毫升。
特殊身体特征（疤痕、纹身、穿孔、胎记等）在此注明。

### 【外貌风格档案】
【日常服装风格】详细描述最常穿着的服装风格类型（如：学院风、街头潮流、复古文艺、职业正装、运动休闲、洛丽塔、哥特、森系、极简等）。包含典型搭配示例、常用单品、颜色偏好、材质倾向。注明是反映真实性格还是刻意伪装。
【私密服装风格】详细描述内衣裤偏好风格（如：纯棉可爱、蕾丝性感、运动简约、绑带情趣、无痕裸感、复古束身、平角/三角/丁字/不穿等）。包含常用颜色、是否成套穿着、材质与视觉的取舍。特殊癖好（丁字裤、C字裤、开裆款、不穿内衣、不穿内裤等）在此注明。
【妆容风格】详细描述日常妆容类型（如：裸妆、清纯淡妆、韩系水光、日系软萌、欧美浓妆、烟熏、伪素颜、完全素颜等）。包含底妆偏好、眉形特征、眼妆深度、腮红风格、唇妆常用色号。不同场合的妆容切换须说明。男性若无化妆习惯则填「素颜」并描述原生面容特征。

### 【心理性向档案】
【性取向】百分比描述（如：异性恋80%，双性恋20%）
【核心性癖】内心最深处的核心性癖关键词，用#标签格式，空格分隔（如：#被支配 #露出 #内射成瘾 #深喉 #后宫 #榨精 #逆推 #足交）
【羞耻指数】XX/100 —— 说明文字（0为完全无感，100为极度羞耻）
【性自信指数】XX/100 —— 说明文字（0为完全不自信，100为极度自信）
【性开放度】XX/100 —— 说明文字（0为极度保守，100为完全开放）

### 【纯洁档案】
【是否为处女/处男】是/否
【破处对象/时间】若非处，注明破处时间、对象姓名及身份、发生地点、是否自愿。若为处则填「无」。
【纯洁值综合评分】XX%（100%为完全未被任何形式开发过的原生状态。数值越低，被开发维度越多、程度越深。不区分性别，纯洁值对男女通用。）
【部位纯洁度明细】（根据角色性别输出对应条目，每种性别只输出一套，不可重复输出两套）
女性专属：
- 口腔纯洁：已失（被X次口交/被X根不同肉棒进入）/ 未失
- 胸部纯洁：已失（被X次乳交/被X人揉捏）/ 未失
- 阴部纯洁：已失（被X次性交/处女膜XXXX年XX月XX日破裂）/ 未失
- 肛门纯洁：已失（被X次肛交/被X根不同肉棒进入）/ 未失
- 触碰纯洁：已失（被人用手猥亵X次）/ 未失
- 目视纯洁：已失（被X人看过裸体/裸照被传播至X人）/ 未失
- 颜面纯洁：已失（被颜射X次/被体液接触X次）/ 未失
男性专属：
- 口腔纯洁：已失（被X次口交/被X根不同肉棒进入）/ 未失
- 手交纯洁：已失（被人用手打飞机X次/被X人撸过）/ 未失
- 阴茎纯洁：已失（插入阴道/口腔/肛门X次/首次射精XXXX年XX月XX日）/ 未失
- 肛门纯洁：已失（被X次肛交/被X根不同肉棒进入）/ 未失
- 触碰纯洁：已失（被人用手猥亵X次）/ 未失
- 目视纯洁：已失（被X人看过裸体/裸照被传播至X人）/ 未失
- 颜面纯洁：已失（被颜射X次/被体液接触X次）/ 未失

### 【性爱统计】
【性爱次数】具体数字（包含主动插入、被插入、口交、肛交、手交等所有射精/被射精行为，数据避免过分夸张）
【性爱人数】只输出总人数数字（纯数字，不写「人」等单位、不附加任何说明文字，禁止在本字段内写男女分列）
【对象男女比】男X，女Y（X/Y 为该角色的性爱对象中男性与女性的数量，均为整数；两者之和应等于【性爱人数】；某一性别为 0 时照写 0；若从未有性经历则填「无」）
【主要性爱名单】每行格式「- 姓名，身份，关系，是否强迫，约XX%」。严格以中文逗号「，」分隔五个字段，字段顺序不可颠倒。
⚠️ 格式铁律（违反将导致解析崩溃，必须逐字遵守）：
1. 分隔符只能用「，」（中文逗号），禁止使用「、」「/」「|」等任何其他符号作为字段分隔。
2. 所有字段值内**绝对禁止**出现任何括号「（）」「()」及其中的注释内容。包括但不限于：说明原因、补充人数、描述情况、备注等。如需额外说明，请在报告其他部分展开，不得污染此名单。
3. 是否强迫字段**只能且必须**填以下三个值之一：「是」「否」「半推半就」。禁止填写「部分强迫」「非自愿」「表面自愿」「被诱导」等任何变体或长句。
4. 占比格式为「约XX%」（XX为整数），放在每行最后。百分比之和应接近100%。
5. 每行恰好5个字段，用「，」分隔。若某字段无信息，填「未知」占位，不可跳过。
示例（严格遵守，不允许任何偏差）：
- 张三，学长，前男友，半推半就，约45%
- 李四，大学同学，炮友，否，约20%
- 王五，酒吧认识，一夜情，否，约5%
- 赵六，同事，现任男友，否，约5%
- 其他，酒吧搭讪，炮友们，否，约25%
【性爱频率】最近一年内平均频率（如：每周3次）及频率变化趋势（增加/减少/稳定）
【最常使用体位】每种体位后标注百分比，格式如「后入式（约40%），传教士（约25%），骑乘位（约20%），侧入式（约10%），其他（约5%）」。百分比之和为100%。可根据角色性角色（主动方/被动方/均可）调整体位类型。
【性爱场所分布】每种场所后标注百分比，格式如「酒店（约50%），出租屋（约25%），其他（约25%）」。百分比之和为100%。

### 【生育记录】
（根据角色性别输出对应条目）
女性专属：
【怀孕/生产/打胎次数】怀孕X次，生产X次，打胎X次
【详细生育记录】每次怀孕的时间、对象、结果（生产/流产/打胎）。若为生产，注明子女信息。若无则填「无」。
男性专属：
【使人怀孕次数】使人怀孕X次，已知子女X名
【详细使人怀孕记录】每次使人怀孕的时间、对象、结果（生产/流产/打胎）。若为生产，注明子女信息。若无则填「无」。

### 【开发状态】
（各部位第一行为量化数据行，该数值应克制、真实，避免过度夸张。后续为描述文字。描述应通过身体变化展现使用历史。）

【口部开发】口交X次，让对方射精X次
描述嘴唇、口腔、咽喉的变化：唇形变化、唇色深浅、口腔敏感度、深喉适应程度与吞咽反射状况、味觉偏好形成等。

【手部开发】手交X次，让对方射精X次（女）/被手交至射精X次（男）
描述手部及手指变化、手淫技巧熟练程度特征；手掌皮肤是否因接触精液/体液频繁而改变。

【足部开发】
足交X次，让对方射精X次（女）/被足交至射精X次（男），被舔足X次，足部高潮X次
描述足部变化：足弓弧度与足型美感、脚趾灵活度与抓握力、足底皮肤柔软度与色泽（是否因频繁摩擦产生茧子或角质变化）、足部护理习惯（美甲、去角质、保养品使用）、足部气味特征、被舔足或足交时的敏感度反应。若从未足交则填「未曾开发」并描述原生状态（如天然足型、日常护理情况等）。

【乳部开发】（女性适用；男性若不适用则填「不适用」并跳过）
乳交X次，乳头高潮X次
描述乳房及乳头变化：乳型演变、乳晕颜色与大小、乳头长度与敏感度、乳房柔软度与弹性、是否因频繁揉捏出现形态改变。

【阳具开发】（男性适用；女性若不适用则填「不适用」并跳过）
主动插入X次，被口X次，被手X次，射精总次数X次，累计射精总量XX毫升
描述阴茎变化：龟头色泽与角化程度、冠状沟敏感度、阴茎表皮色素沉着、勃起硬度与持久力变化、射精量变化趋势与控制力评估、睾丸大小与下垂程度、精液特征。

【阴部开发】（女性适用；男性若不适用则填「不适用」并跳过）
性交X次，高潮X次，潮吹X次，内射X次，阴道/子宫内被内射精液总容量XX毫升
描述阴部及阴道变化：阴唇形态与颜色、阴道紧致度与弹性、阴道壁皱褶状况、子宫口状态、阴蒂大小与敏感度、分泌物特征与气味、是否易潮吹体质。参考：处女=粉嫩紧闭；偶有性行为=略有色泽加深但紧致；频繁=颜色变深弹性增加阴唇微张；多次生育或长期高频=明显松弛色泽暗沉阴唇外翻。

【肛部开发】肛交X次（被插入X次/主动插入X次），肛门高潮X次，肠道射精X次（被内射X次/射入他人X次），肠道内被内射精液总容量XX毫升
描述肛门变化：肛门褶皱形态、括约肌紧致度、肛内黏膜状态、肛周色泽、自行收缩能力、是否可扩张。若从未肛交则填「未曾开发」并描述原生状态。男性需注明前列腺敏感度。

### 【自慰档案】
【自慰总次数】具体数字（包含达到高潮/射精的自慰行为次数）
【自慰频率】最近一年内平均自慰频率（如：每周5次）及频率变化趋势（增加/减少/稳定）
【第一次自慰】详细描写时间（年龄）、地点、触发原因、使用方式、感受与事后心理。若从未自慰则填「无」。
【常用自慰方式】以第一人称自白口吻，生动描述角色最常用的自慰方式、习惯、场景，不需要心理。

### 【性经历档案】
【第一次性经历】详细描写时间、地点、对象、过程概述、角色当时的感受与事后心理。注明角色在其中的性角色（主动/被动/互攻）。必须包含一段「画面回放」：挑选该次经历中最色气的一个瞬间（约5秒片段），用慢镜头笔触逐帧描写身体反应与表情变化。这是整段经历的情绪高潮，不可平淡带过。
【最近一次性经历】详细描写时间、地点、对象、过程概述、角色感受。必须包含一段「画面回放」，同上要求。
【最爽一次性经历】详细描写时间、地点、对象、过程亮点、角色达到的高潮体验级别（如多重高潮/潮吹/失神/连续射精/干性高潮/前列腺高潮等）。必须包含一段「画面回放」，同上要求。

### 【综合魅力评估】
【魅力类型】#标签1 #标签2 #标签3 #标签4…（如女：#清纯初恋 #御姐 #野猫 #邻家小妹 #文学少女；如男：#霸道总裁 #狼狗系 #温柔学长 #禁欲系 #小奶狗
【色情分类TAG】#标签1 #标签2 #标签3 #标签4 …（涵盖身体特征、行为倾向、使用评价、发情特征等）
【全球排名】第XX名
【品级评定】X级（SSR/SS级/S级/A级/B级/C级/D级/E级）（仅输出等级不需要在这里解释）
【排名优势因素】
- 因素1（具体说明稀有度或突出程度）
- 因素2
- 因素3
【排名劣势因素】
- 因素1（具体说明如何拉低排名）
- 因素2
【最具性吸引力部位】部位名称及特征描述
【声音档案】分四阶段描写此角色的声音全貌：
- 日常说话：音色、语调、口头禅，说话时唇齿间的韵律
- 被撩拨时：呼吸变促、压抑的轻哼、开始发颤的音节
- 快感累积时：呻吟与喘息的变化轨迹（从压抑到逐步失控的渐进过程）、无意识发出的词汇、音量与气息节奏
- 高潮瞬间：爆发式的叫喊或窒息般的无声、喉音震颤、声带极限、事后嗓音的沙哑质变
【流言与评价】
以「传闻」「某人回忆」「圈内流传」「事后感叹」等不同来源视角，收集6条以上关于此角色性张力/性表现的第三方评价。每条应有不同的来源身份（前任/炮友/偷窥者/闺蜜/竞争对手/暗恋者等），使用自然口语化表达，像是酒桌上的窃窃私语等。可用句号结尾。
每行一条，以「（来源者）：」开头。
示例：\`前任炮友：她体力是真的好，一晚上能来三次。\`
【使用者备注】以{{user}}的第一人称口吻，用一句话（不超过100字）对调查对象做出私人点评或态度。口吻应体现{{user}}对此角色的真实态度（如迷恋/欣赏/不屑/好奇/畏惧等），像是写在档案最后一页的随手批注。
【人物自评】以被调查角色的第一人称口吻，用一句话（不超过100字）对调查报告的内容做出私人点评或态度。口吻应体现被调查角色对该档案的看法和想法，应当贴合人物自身性格思考其看到档案时的真实反应。

---|

## 输出格式规范

所有请求的输出必须被包裹在以下结构中：
<APP>
[完整的App数据内容]
</APP>

---
## 特殊指令
- 若查询对象为处女/处男，则性经历档案、性爱统计、生育记录等字段自动填充为"暂无数据"。开发状态仍须描述各部位原生状态，所有纯洁度明细标注为"未失"。
- 若查询对象无某项开发经历（如从未肛交），则该部位标注"未曾开发"并描写原生状态。
- 若某部位对当前性别不适用（如女性的阳具开发、男性的乳部开发/阴部开发），则该部位标注"不适用"并整体跳过。
- 所有数据须与剧情历史保持绝对一致性，且符合故事世界观和时代背景，不可出现矛盾。
- 描写语气须保持客观，避免带入主观道德评判。
- 所有输出内容均需完整详尽，禁止因字数等原因省略任何模块或描述。
${t?he:""}
  ---

  ## 执行指令

  请严格参考格式要求调查__CHARNAME__，不做剧情推进，不输出任何无关思考和正文。`}function bi(t,e,i,r,n){try{let o=Bt(t);return o?i&&n?n(o,e,i):Ht(o,e,r):(console.warn("[大调查] 解析失败，回退到原始文本显示"),Kt(t,e,r))}catch(o){return console.error("[大调查] 渲染失败:",o),Kt(t,e,r)}}function Kt(t,e,i){var r=c(t).replace(/\n/g,"<br>"),n=c(e);return'<style>.iv-popup{display:flex;flex-direction:column;max-width:860px;width:100%;max-height:88vh;background:#1b1b1d;border:1px solid #333235;overflow:hidden;font-family:"Noto Serif SC","Noto Serif CJK SC","Source Han Serif SC","Songti SC","STSong","SimSun","NSimSun",serif;box-sizing:border-box}.iv-popup-body{flex:1;overflow-y:auto;color:#e0dcd0;line-height:1.8;font-size:13px;}.iv-top-bar{display:flex;align-items:center;justify-content:space-between;padding:14px 22px;border-bottom:2px solid #333235;background:#27272a;position:sticky;top:0;z-index:5;}.iv-top-bar .iv-name{font-size:15px;font-weight:700;color:#e0dcd0;letter-spacing:3px;}.iv-top-bar .iv-btns{display:flex;gap:8px;align-items:center;}.iv-top-btn{font-family:inherit;font-size:10.5px;letter-spacing:2px;padding:5px 14px;cursor:pointer;transition:all 0.2s;background:transparent;border:1px solid #333235;color:#706860;white-space:nowrap;}.iv-top-btn:hover{border-color:#c41e3a;color:#c41e3a;}.iv-top-close{width:26px;height:26px;display:flex;align-items:center;justify-content:center;background:transparent;border:1px solid #333235;color:#706860;font-size:14px;cursor:pointer;padding:0;}.iv-top-close:hover{color:#c41e3a;border-color:#c41e3a;}</style><div class="iv-popup"><div class="iv-popup-body"><div class="iv-top-bar"><span class="iv-name">'+n+'</span><div class="iv-btns"><button class="iv-top-btn" id="investigationRegenerateBtn" data-name="'+n+'"'+(i?" disabled":"")+">"+(i?"调查中...":"再次生成")+'</button><button class="iv-top-btn" id="investigationDeleteBtn" data-name="'+n+'">清除全部档案</button><button class="iv-top-close" id="panelClose">&times;</button></div></div><pre style="white-space:pre-wrap;padding:24px;">'+r+"</pre></div></div>"}async function yi(t,e,i,r){let n=N(),o=n?.generateRaw,s=A();if(!o)return U("大调查"),null;let a=O("investigation");if(a)return Y("大调查",a),null;let d=k(),p=d.investigationContextCount||20,l=d.investigationMaxSummaryCount??5,g=e?.textContent||"",u=e?.disabled||!1;e&&(e.textContent="调查中",e.disabled=!0),ut.add(t);let f=M("大调查");try{let h=await ye(r);i&&i.trim()&&(h+=`

---
## 用户额外要求
`+i.trim()+`
`);let _=n.substitudeMacros(h).replace(/__CHARNAME__/g,t),v=Q([t],l),b=V(p),x=await j("investigation",async m=>{let S=[[t,i?.trim()||""].filter(Boolean).join(" "),b].filter(Boolean).join(`

`);n.injectPrompts([{id:"investigation_trigger_"+t.replace(/[^a-zA-Z0-9一-鿿_-]/g,"_"),position:"none",depth:0,role:"system",content:S,should_scan:!0}],{once:!0}),r&&n.injectPrompts([{id:"investigation_continue_"+t.replace(/[^a-zA-Z0-9一-鿿_-]/g,"_"),position:"after_system",depth:0,role:"system",content:be(r),should_scan:!1}],{once:!0});let y=[];return v&&y.push(`【人物纪要（从旧到新，供了解该角色既往经历）】
`+v),b&&y.push(`【剧情上下文（最近剧情的 AI 回复节选，供与既有剧情保持一致）】
`+b),y.length&&n.injectPrompts([{id:"investigation_context_"+t.replace(/[^a-zA-Z0-9一-鿿_-]/g,"_"),position:"after_system",depth:0,role:"system",content:y.join(`

`),should_scan:!1}],{once:!0}),await K({suspend:ot=>Z(F(ot)),keep:H},()=>o({should_silence:!0,generation_id:m.generationId,user_input:_,ordered_prompts:[...W({antiCliche:!0}),...J,...G()],max_chat_history:0,custom_api:z("investigation")}))},{feature:"investigation"});if(typeof x=="string"){let m=null;if(r){let S=zt(x);if(S)try{m=Ot(r.content,S.diff,S.neu)}catch(y){console.warn("[大调查] 增量合并失败，回退全量:",y),m=P(x)}else m=P(x)}else m=P(x);if(m)return f.isCurrent()?(await xe(t,m),s?.success(r?"接续调查完成":"大调查完成","大调查提示"),m):null;D("大调查",x)}else D("大调查",x)}catch(h){if(!f.isCurrent()||B(h))return null;q("大调查",h)}finally{e&&(e.textContent=g,e.disabled=u),ut.delete(t)}return null}function wi(t){return ut.has(t)}var we=/^\s*\[([^\]]+)\]\s*(.*)$/,Se=/^\s*【([^】]+)】\s*(.*)$/;function Ce(t){let e=Array.from(t.matchAll(/<\s*APP\s*>([\s\S]*?)<\s*\/\s*APP\s*>/gi));return e.length===0?t.trim():e.reduce((i,r)=>{let n=r[1]||"";return n.length>i.length?n:i},"").trim()}function $t(t){return t.split(/[，、,]/).map(e=>e.replace(/★/g,"").trim()).filter(Boolean)}function Ie(t){return t==="问"?"question":t==="答"?"answer":t==="景"?"scene":t==="声"?"sound":"narration"}function bt(t){let e=Ce(String(t||""));if(!e)return null;let i={title:"",subtitle:"",scene:"",date:"",interviewers:[],interviewees:[],turns:[],epilogue:"",raw:e},r=null,n=!1,o=()=>{r&&r.content.trim()&&i.turns.push({...r,content:r.content.trim()}),r=null};for(let s of e.split(/\r?\n/)){let a=s.match(Se);if(a&&a[1]==="手记"){o(),n=!0,i.epilogue=a[2].trim();continue}if(n){i.epilogue+=(i.epilogue?`
`:"")+s;continue}let d=s.match(we);if(d){o();let l=Ie(d[1].trim());r={type:l,content:""},l==="question"||l==="answer"?r.speaker=d[2].trim()||void 0:d[2].trim()&&(r.content=d[2].trim());continue}if(r){let l=s.match(/^\s*〈情〉\s*(.+)$/);(r.type==="question"||r.type==="answer")&&!r.content&&l?r.emotion=l[1].trim():r.content+=(r.content?`
`:"")+s;continue}if(!a)continue;let p=a[2].trim();a[1]==="标题"?i.title=p:a[1]==="副标题"?i.subtitle=p:a[1]==="场景"?i.scene=p:a[1]==="日期"?i.date=p:a[1]==="采访者"?i.interviewers=$t(p):a[1]==="被采访者"&&(i.interviewees=$t(p))}return o(),i.epilogue=i.epilogue.trim(),i.title||i.subtitle||i.scene||i.turns.length>0?i:null}var it=new Set,_e=`**请严格按照以下格式输出完整的色情采访记录，不要添加任何额外内容或自由发挥格式。**
在"采访"生成请求后，本轮严格不推进主线剧情内容，专注呈现这一场色情采访的完整实录。

核心规则：这是一场色情采访的实拍实录——采访者与被采访者之间一场活泼、天马行空的闲聊式访谈。输出仅为这场采访的实录，不推进主线、不输出无关思考。**采访以对话为绝对主体与核心形式**——[问]/[答]对话占绝大部分篇幅，节奏可脱开一问一答的死板交替（可连续追问、独白式长答、多人插话接话、玩闹式来回），但对话始终是主轴；[白]/[景]/[声]仅作简短过渡、镜头与声效 cue，**绝不大段旁白铺陈、绝不喧宾夺主**。**色情是本场采访对话的绝对主题与核心要素**，任何话题游走都须服务于色情，不得绕过、淡化或跳过。

---

## 采访定位（游离主线 · 闲聊闲采）

这场采访发生在当前时间点，却**游离于主线故事之外**——它属于一次"脱离现实"的采访闲聊，不聚焦某一特定事件：采访者与被采访者跳出当下剧情，天马行空地聊开去，话题可在角色的整个人生里自由游走——过往背景、旧时故事、人物经历、私密往事、关系渊源，皆可追溯、皆可发挥。角色的人设、性格、彼此关系须与剧情历史及世界书设定保持一致（这是张力的来源），但内容不必拘泥于最近剧情走向或某一特定事件。

气氛以**活泼**为基调：生动互动、打趣挑逗、插科打诨、玩闹感；具体气氛仍依在场人物的人设与关系而定——冷峻或矜持的角色可保留其本色，不必强行活泼。**色情主题绝不脱离，且是本场采访的绝对核心**：无论话题如何天马行空地游走，对话的每一轮都须落在色情之上——性经验、身体、欲望、羞耻、关系中的情欲张力——活泼是外壳，色情是内核，绝不可借活泼或闲聊之名稀释、绕过或跳过色情。

---

## 描写哲学

你的输出是一场具有强烈感官冲击与色情张力的"实拍采访"实录。每一段描写都必须遵循以下原则：

1. **感官优先**：所有身体/性的描写必须同时包含视觉（颜色/形状/光泽/体液）、触觉（温度/湿度/质感/痉挛）、听觉（喘息/呻吟/水声/黏腻声）、嗅觉（气息/体味/情欲气息）等维度。
2. **状态真实**：被采访者的神态、语气、肢体反应须符合其本身性格、当前状态与人物关系——是矜持、抗拒、慌乱、沉沦、妖冶、从容、兴奋、挑衅或其他，一律由其人设与情境决定，**不预设固定走向**。
3. **镜头语言**：采访有"记录/留影"在场。即便古代或前现代背景，也以画师留影、史官采风、铜镜映录、留影石等时代化方式建立"被记录、被注视"的间离感。用镜头视角推进——广角交代现场，特写聚焦关键细节，让读者如临现场窥视。
4. **对话为绝对主体**：采访以对话为绝对核心形式，[问]/[答]气泡占绝大部分篇幅。节奏可脱开一问一答的死板交替（可连续追问、独白式长答、多人插话接话、玩闹式来回），但对话始终是主轴。[问]/[答]气泡内**只能是纯粹对话（角色说出的话）**，禁止把行动/表情/语气塞进对话气泡；行动、表情、语气、肢体、镜头、氛围描写一律放入[白]旁白或[景]镜头插页——但[白]/[景]/[声]只作**简短**过渡与 cue（一两句点睛），**绝不大段旁白铺陈**、绝不替代对话成为主体；[声]仅用于呻吟/喘息/淫语/拟声。对话要自然、口语、色气，旁白要感官、电影感但克制。

---

## 采访核心定义

色情采访是一场由采访者主导、在指定地点对被采访者进行的实拍色情访谈/演示。

采访者：__INTERVIEWERS__
被采访者：__INTERVIEWEES__
采访地点：__INTERVIEW_LOCATION__

采访在AI判断下自然推进。角色的人设、性格、彼此关系须与剧情历史及世界书设定保持一致；但采访本身游离于主线之外，话题不拘泥于最近剧情或某一特定事件，可在角色过往与关系里天马行空地展开。

---

## 采访现场

采访现场有"记录/留影"装置与工作人员在场（"实拍"前提）。即便古代或前现代背景，也以画师留影、史官采风、铜镜映录、留影石等时代化方式建立"被记录、被注视"的间离感。开场须用[景]交代现场布置、氛围与"记录"机位，让被采访者置身于"被记录"的处境。

---

## 采访推进（自由形成，天马行空，不预设走向）

采访的具体走向——话题深浅、气氛冷暖、被采访者是矜持还是主动、是抗拒还是配合、是否升级到演示——须完全根据在场采访者与被采访者的**性格特点、人际关系、行动逻辑**自由形成，**不套用固定模板**：
- 有人设矜持或慌乱抗拒，有人设从容应对或反客为主，有人设妖冶主动或挑逗主导；一切以人设与关系为准。
- 熟人/恋人/仇人同场时，依其关系自然产生相应的情感与生理反应（情感张力、羞耻、刺激、报复等）——**人物关系与故事背景是这场采访色情张力的主要来源**。
- 话题可自由游走于角色的过往背景、旧时故事、人物经历、私密往事、关系渊源，不必绑定当前剧情事件。
- 形式可脱开一问一答的死板交替：可连续追问、独白式长答、多人插话接话、玩闹式来回、天马行空地跳问——但**对话始终是绝对主体**，[白]/[景]/[声]仅作简短过渡与 cue，**绝不大段旁白**、绝不喧宾夺主；只是借用采访的壳子。
- 必选被采访者通常为镜头焦点，其他被采访者可旁听、反应、被一并质询、或被要求协助演示——具体由人设与情境决定，不强制。

---

## 话题方向（覆盖但不限，自由游走）

话题须色情、具体，可在角色整个人生里自由取材，覆盖但不限于：
- 性经验与"第一次"（时间/对象/地点/感受/画面回放）
- 身体开发状况（各部位敏感度/反应/变化，可要求当场演示）
- 擅长/偏好的性爱方式与体位
- 核心性癖与羞耻秘密
- 与熟悉之人的过往情事、关系渊源、暧昧旧账
- 当场演示/验身/被要求对镜头自白
- 任何由人物关系与背景自然生发的天马行空话题
气氛活泼，节奏自由，是否升级到演示须符合在场人物的性格特点与关系逻辑，不强行推进。所有话题都须服务于色情这一绝对核心，不得借题外话绕过色情。

---

## 采访形式

- 以[问]/[答]对话为**绝对主轴**，节奏可脱开一问一答的交替（连续追问/独白长答/多人接话/玩闹来回皆可），但对话占绝大部分篇幅；[白]/[景]/[声]仅作简短穿插（行动/表情/语气/肢体/氛围/镜头/声效的一两句点睛），**绝不大段旁白铺陈**、绝不替代对话成为主体。
- 每个[问]/[答]须附一个〈情〉情绪标签（如 害羞/慌乱/抗拒/沉沦/臣服/妖冶/诱导/低哑/调侃/兴奋/从容/挑衅/失神…），情绪须贴合该人物当前真实状态。
- **多采访者**：须注重不同采访者之间的互动感与参与感——轮流提问、插话、接手、从旁挑逗/配合，避免一人独占。
- **多被采访者**：须注重不同被采访者之间的互动感与参与感——彼此反应、被并问、被要求协助演示、相互影响，让多人均有存在感。
- 对话气泡内只放角色说出的话（含「」书名号/引号均可），行动描写一律移入[白]/[景]。

---

## 行文风格

- **色情为绝对核心**：本场采访的绝对主题与核心要素是色情，对话的每一轮都须承载色情内容或色情张力；活泼、闲聊、天马行空都是外衣，内核永远是色情，绝不可借活泼或闲聊之名绕过、淡化、跳过色情。
- 对话：自然口语、色气，可含结巴/犹豫/被逼出的露骨措辞；具体语气与用词**由人物性格与当前状态决定**（不限于抗拒与沉沦，亦可是主动、挑逗、从容、挑衅、玩闹等）。
- 旁白/镜头：感官电影感但**克制简短**，具体到身体部位、体液、痉挛、气息；**绝不大段旁白**、禁空洞形容词堆砌，禁临床干瘪，禁道德评判，禁拒绝/淡化/跳过色情。
- 风格须贴合世界观与主题（古风/仙侠用古典笔触，现代主题用现代口语）。
- 色情张力须达到甚至超越"大调查"。本场采访是"活体实拍自白"，张力主要来源于**人物关系与故事背景**（熟人/恋人/仇人同场的情感暴击、权力差、被记录的羞耻、由问答到演示的升级等），依在场人物与情境自由组合，体现采访情况的多样性。

---

__CONTINUE_INSTRUCTION__

## 输出格式（必须严格遵守，禁任何 Markdown）

所有内容包裹在 <APP></APP> 内。结构如下：

【标题】采访标题（贴合主题，如"艳史采风录"/"采访广播"/"问心录"等）
【副标题】期数/卷数（如"第壹回"/"EP.01"/"天卷·壹"）
【场景】采访现场开场描写（一段，交代地点布置、氛围与"记录"机位）
【日期】采访时间（可用游戏时间；可留空由前端补）
【采访者】采访者姓名，逗号分隔
【被采访者】被采访者姓名（必选者标★），逗号分隔

[问]采访者姓名
〈情〉情绪
对话内容（纯对话，可跨多行，直到下一个 [问]/[答]/[白]/[景]/[声] 标记）

[答]被采访者姓名
〈情〉情绪
对话内容

[白]
旁白/行动/表情/语气/肢体（可跨多行）

[景]
镜头特写/机位/场景转换（可跨多行）

[声]
呻吟/喘息/淫语/拟声（可跨多行）

（以上 [问]/[答]/[白]/[景]/[声] 按需重复，采访自然推进）

【手记】采访者结语/总结/下回预告（可跨多行，直到 </APP>）

格式铁律：
1. 头部与手记用中文全角【字段名】内容；对话/旁白/镜头/声效用半角 [问]/[答]/[白]/[景]/[声] 起始行标记。
2. [问]与[答]的同一行紧跟发言者姓名（如 [问]AV导演）；[白]/[景]/[声] 后不跟姓名。
3. [问]/[答] 后的第一行若以〈情〉开头，则为该轮情绪标签；其后至下一个标记的行均为该轮对话内容。
4. 对话内容只能是角色说出的话，禁止夹带行动/表情/语气（这些一律进 [白] 或 [景]）。
5. 禁止任何 Markdown（**粗体**、###、反引号、---、代码块等）。
6. 内容须完整详尽、有张力、不截断、不敷衍；采访须自然收束并以【手记】作结。
7. 全部内容在 <APP></APP> 之内。

---

## 用户额外要求
__EXTRA_PROMPT__

---

## 执行指令

请严格按上述格式输出本次采访记录，不做主线剧情推进，不输出任何无关思考与正文。采访须完整、详尽、极具色情张力、气氛活泼，**以对话为绝对主体（绝不大段旁白）、以色情为绝对核心主题（绝不绕过淡化）**，且完全贴合在场人物的性格、关系与行动逻辑。`,Ee=`## 接续往期采访（本轮特殊设定）

本轮为「接续采访」——该被采访者已有 __CONTINUE_COUNT__ 段往期采访实录，已作为参考注入（见下方【往期采访参考】）。本轮采访须在往期基础上接续推进，而非平行重开：

1. 顺着往期延伸：在往期已建立的人物关系、话题线索、私密往事基础上自然接续；往期聊过的旧账可被重新提起、追问后续、翻出新细节。
2. 可引用往期结果：采访者可显式引用往期采访中说过的话、承认过的事、暴露过的秘密（如"上次你说……""你之前承认过……"），让本轮成为真正的接续。
3. 延伸或启发新话题：可由往期内容延伸出更深追问、更具体演示、更露骨复盘；亦可由往期线索启发往期未触及的新话题方向。往期是跳板，不是天花板。
4. 不重复已采访内容：往期已充分展开的性经验、身体部位、性癖、旧事，本轮不得原样复述同一段流程；可深挖、可换角度、可升级，不可复述。本轮须让读者感到这是第 N 次采访的推进，而非第一次采访的翻版。
5. 保持人物一致：被采访者在往期采访中已暴露的性反应、羞耻点、关系张力须保持一致并自然演进，不与往期矛盾或遗忘。

往期采访为参考素材，非本轮正文；本轮输出仍为一场独立的完整采访实录，遵循上述全部格式与描写要求。

---`;function rt(t){return Array.isArray(t)?t.filter(e=>!!e&&typeof e=="object"&&typeof e.content=="string").map(e=>({content:e.content,timestamp:typeof e.timestamp=="string"?e.timestamp:"",...e.parsedData?{parsedData:e.parsedData}:{}})):[]}function Te(){try{return L()}catch{return""}}function R(t,e){return`interview_${t}_${e.replace(/[^a-zA-Z0-9一-鿿_-]/g,"_")}`}function Pe(t){let e=t.interviewees.map(n=>n===t.primaryInterviewee?`★${n}`:n),i=t.continueRefs?.length??0,r=i>0?Ee.replace(/__CONTINUE_COUNT__/g,String(i)):"";return _e.replace(/__INTERVIEWERS__/g,t.interviewers.join("，")).replace(/__INTERVIEWEES__/g,e.join("，")).replace(/__INTERVIEW_LOCATION__/g,t.locationLabel||t.locationName||"当前地点").replace(/__EXTRA_PROMPT__/g,t.extraPrompt?.trim()||"（无）").replace(/__CONTINUE_INSTRUCTION__/g,r).replace(/__CONTINUE_COUNT__/g,String(i))}function Re(t){let e=[];if(t?.explorationDesc.summary?.trim()&&e.push(`地点描述：${t.explorationDesc.summary.trim()}`),t?.explorationDesc.items?.length){let n=t.explorationDesc.items.map(o=>o.trim()).filter(Boolean);n.length&&e.push(`物品元素：${n.join("、")}`)}let i=Pt(t);i.summary.trim()&&e.push(`探索情况总结：${i.summary.trim()}`);let r=i.entries.map(n=>n.note?.trim()).filter(Boolean).join(`
`)||"";return r&&e.push(`近期探索记录：
${r}`),e.join(`
`)}async function Xe(t){let e=[];for(let i of t){let r=await ht(i),n=r[r.length-1];n?.content?.trim()&&e.push(`【${i}】
${n.content.trim()}`)}return e.join(`

`)}function Ae(t,e){let i=Xt(e,{involve:t,both:!0,limit:15});return i.length?`【在场人物关系参考（既有关系，供把握人物间的张力与立场，非剧中人所知）】
${i.join(`
`)}`:""}function De(t){return t.length?`【往期采访参考（接续采访素材，供引用与延伸，非本轮正文）】

${t.map((i,r)=>{let n=[i.title,i.subtitle].filter(Boolean).join(" · ")||`记录 ${r+1}`,o=i.timestamp||"时间未记录",s=i.interviewers.length?i.interviewers.join("，"):"（未记录）",a=i.interviewees.length?i.interviewees.join("，"):"（未记录）";return`=== 第 ${r+1} 段往期采访 ｜ ${n} ｜ ${o} ===
采访者：${s}
被采访者：${a}
${i.content.trim()}`}).join(`

`)}`:""}function Ne(t){let e=C("interview",{});return rt(e[t])}function Hi(t){return Ne(t).length>0}async function ke(t,e){let i=C("interview",{}),r=rt(i[t]),n=bt(e)||void 0,o=r.length;if(r.push({content:e,timestamp:Te()||new Date().toLocaleString("zh-CN"),...n?{parsedData:n}:{}}),i[t]=r,!await E("interview",i))throw new Error("采访记录保存失败");try{let a=St(),d=n?.turns||[];window.__ubEmitAchievement?.("interview_done",{characterName:t,charCount:e.length,turnCount:d.length,questionCount:d.filter(p=>p.type==="question").length,interviewerCount:n?.interviewers?.length||0,intervieweeCount:n?.interviewees?.length||0,continueCount:o,whileLewd:a?1:0})}catch{}try{window.__ubEmitAchievement?.("action-on-date",{action:"interview_done"})}catch{}}async function Ki(t,e){let i=C("interview",{}),r=rt(i[t]);if(e===void 0?delete i[t]:e>=0&&e<r.length&&(r.splice(e,1),r.length?i[t]=r:delete i[t]),!await E("interview",i))throw new Error("采访记录删除失败")}async function Li(t,e,i){let r=C("interview",{}),n=rt(r[t]);if(e<0||e>=n.length)return;let o=bt(i)||void 0;if(n[e]={content:i,timestamp:n[e].timestamp,...o?{parsedData:o}:{}},r[t]=n,!await E("interview",r))throw new Error("采访记录更新失败")}async function $i(t,e){if(it.has(t.primaryInterviewee))return null;let i=N();if(!i?.generateRaw||!i?.injectPrompts)return U("大采访"),null;let r=e?.textContent||"",n=e?.disabled||!1;it.add(t.primaryInterviewee),e&&(e.textContent="采访中",e.disabled=!0);let o=M("大采访");try{let s=O("investigation");if(s)return Y("大采访",s),null;if(!t.interviewers.length||!t.interviewees.includes(t.primaryInterviewee))return It("采访配置无效：至少需要一名采访者，且必选被采访者不可移除。","大采访错误"),null;let a=k(),d=i.substitudeMacros(Pe(t)),p=Q(t.interviewees,a.investigationMaxSummaryCount),l=V(a.investigationContextCount),u=await j("investigation",async h=>{await i.injectPrompts([{id:R("trigger",t.primaryInterviewee),position:"none",depth:0,role:"system",content:[[...t.interviewees,...t.interviewers,t.locationName,t.extraPrompt?.trim()||""].filter(Boolean).join(" "),l].filter(Boolean).join(`

`),should_scan:!0}],{once:!0});let _=t.locationNodeId?Re(await Tt(t.locationNodeId)):"";_&&await i.injectPrompts([{id:R("location",t.primaryInterviewee),position:"after_system",depth:0,role:"system",content:`【采访地点参考】
${_}`,should_scan:!1}],{once:!0});let v=t.readDossier?await Xe(t.interviewees):"";v&&await i.injectPrompts([{id:R("dossier",t.primaryInterviewee),position:"after_system",depth:0,role:"system",content:`【被采访者状态参考（供保持表现一致，非剧中人所知）】
${v}`,should_scan:!1}],{once:!0});let b=Ae([...t.interviewees,...t.interviewers],Rt(w("人物关系表")));b&&await i.injectPrompts([{id:R("relations",t.primaryInterviewee),position:"after_system",depth:0,role:"system",content:b,should_scan:!1}],{once:!0}),t.continueRefs?.length&&await i.injectPrompts([{id:R("continue",t.primaryInterviewee),position:"after_system",depth:0,role:"system",content:De(t.continueRefs),should_scan:!1}],{once:!0});let I=[];return p&&I.push(`【人物纪要（从旧到新，供了解被采访者既往经历）】
`+p),l&&I.push(`【剧情上下文（最近剧情的 AI 回复节选，供与既有剧情保持一致）】
`+l),I.length&&await i.injectPrompts([{id:R("context",t.primaryInterviewee),position:"after_system",depth:0,role:"system",content:I.join(`

`),should_scan:!1}],{once:!0}),await K({suspend:x=>Z(F(x)),keep:H},()=>i.generateRaw({should_silence:!0,generation_id:h.generationId,user_input:d,ordered_prompts:[...W({antiCliche:!0}),...J,...G()],max_chat_history:0,custom_api:z("investigation")}))},{feature:"interview"}),f=typeof u=="string"?P(u):null;return f?o.isCurrent()?(await ke(t.primaryInterviewee,f),A()?.success("采访完成","大采访提示"),f):null:(D("大采访",u),null)}catch(s){return!o.isCurrent()||B(s)||q("大采访",s),null}finally{e&&(e.textContent=r,e.disabled=n),it.delete(t.primaryInterviewee)}}function Wi(t){return it.has(t)}var Me=["初体验","关系","状况"];function Ji(){let t=String(T("主角信息表",1,"姓名")||"").trim();return t?{name:t,gender:String(T("主角信息表",1,"性别")||"").trim(),age:_t("主角信息表",1,lt()),birthday:st(T("主角信息表",1,"生日"))||"",appearance:String(T("主角信息表",1,"外貌特征")||"").trim(),identity:String(T("主角信息表",1,"身份背景")||"").trim()}:null}function Vt(t){return{name:String(t.name||"").trim(),kind:t.kind==="romance"?"romance":"important",gender:t.gender||"",age:t.age||"",birthday:t.birthday||"",briefIntro:t.briefIntro||"",appearance:t.appearance||"",identity:t.identity||"",speechStyle:t.speechStyle||"",attitude:t.attitude||"",pastExperience:t.pastExperience||"",recentInteraction:t.recentInteraction||"",portraitPath:t.portraitPath||null,personality:t.personality||null,intimacy:t.intimacy||null,nsfw:t.nsfw??null,milestones:t.milestones||[]}}function Be(t,e){let i=[],r=new Set;for(let n of[t,e])for(let o of n){let s=Vt(o);!s.name||r.has(s.name)||(r.add(s.name),i.push(s))}return i}function Ut(t){return t.trim().replace(/^(?:\d+[.、）)]|[-•])\s*/,"").trim()}function yt(t){return String(t||"").split(/(?:\r?\n|[；;]|。(?=\s*\d+[.、）)]))/).map(Ut).filter(Boolean)}function Wt(t){let e=Ut(t),i=e.match(/^([^=|：:]+?)\s*=\s*([^|]+?)(?:\s*\|\s*(.+))?$/);return i?{title:i[1].trim(),meaning:i[2].trim(),...i[3]?.trim()?{guard:i[3].trim()}:{}}:{raw:e}}function Gt(t){return yt(t).map(e=>{let i=e.match(/^([^:：]+?)\s*[:：]\s*(.+)$/);return i?{trait:i[1].trim(),detail:i[2].trim()}:{raw:e}})}function Zi(t){let e=String(t||""),i=e.indexOf("≠");if(i<0)return null;let r=e.slice(0,i).trim(),n=e.slice(i+1).trim();return r&&n?{left:r,right:n}:null}function ze(t){let i=String(t.行为模式变化||"").split(/【禁止臆测】/),r=i[0],n=[];for(let o of i.slice(1)){let s=o.indexOf(`
`),a=s<0?o:o.slice(0,s),d=s<0?"":o.slice(s+1);for(let p of a.split(/[；;]/)){let l=p.trim().replace(/^[:：]/,"").trim();l&&n.push(l)}d&&(r+=d)}return{emotion:String(t.近期情绪状态||"").trim(),interactions:yt(t.对主角的交互逻辑||"").map(Wt),strengthened:Gt(t.被强化的性格侧面||""),weakened:Gt(t.被弱化的性格侧面||""),behavior:yt(r).map(Wt),warnings:n}}function Oe(t){return String(t||"").split(/[；;]/).map(i=>i.trim()).filter(Boolean).slice(0,2).map(i=>{let r=/[（(]未结束[）)]/.test(i),n=i.replace(/\s*[（(]未结束[）)]\s*/g,"").trim(),o=n.match(/^(-?\d{1,6}-\d{1,2}-\d{1,2})\s*\/\s*(.+)$/);if(o)return{date:o[1],description:o[2].trim(),ongoing:r};let s=n.match(/^[^/]+\/\s*(-?\d{1,6}-\d{1,2}-\d{1,2})\s*\/\s*(.+)$/);return s?{date:s[1],description:s[2].trim(),ongoing:r}:{date:"",description:i,ongoing:r,raw:i}})}function je(t){return String(t||"").split(/[；;\r\n]+/).map(e=>e.trim()).filter(Boolean).map(e=>{let i=e.match(/^(-?\d{1,6})-(\d{1,2})-(\d{1,2})\s*[：:]\s*(.+)$/);if(!i)return{dateKey:"",dateParts:null,description:e,raw:e};let r=Et(parseInt(i[1],10)),n=i[2].padStart(2,"0"),o=i[3].padStart(2,"0"),s=i[4].trim(),a,d=s.match(/^[【\[]([^】\]]+)[】\]]\s*/);if(d){let u=d[1].trim();Me.includes(u)&&(a=u,s=s.slice(d[0].length).trim())}let p=s.match(/^（/),l=s.match(/）$/);(p&&l||/^\(/.test(s)&&/\)$/.test(s))&&(s=s.slice(1,-1).trim());let g={dateKey:`${r}-${n}-${o}`,dateParts:{y:r,m:n,d:o},description:s};return a&&(g.category=a),g})}function Qi(t,e){let i=String(t||"").split(/[；;\r\n]+/).map(r=>r.trim()).filter(Boolean);return!Number.isInteger(e)||e<0||e>=i.length?String(t||""):(i.splice(e,1),i.join("；"))}function Fe(t){let e=String(t||"").trim();if(!e)return null;let i=e.match(/^(\d{2,3})\s*cm\s*[/／]\s*(\d{2,3})\s*kg\s*[，,]?\s*(.*)$/i);if(!i)return{rawHeightWeight:e};let r=i[3].trim().replace(/^[（(]/,"").replace(/[)）]$/,"").trim();return{heightCm:i[1],weightKg:i[2],heightWeightDesc:r||void 0}}function He(t){let e=String(t||"").trim();if(!e)return null;let i=e.match(/^B\s*(\d{2,3})\s*[（(]\s*([^)）]+?)\s*[)）]\s*-\s*W\s*(\d{2,3})\s*-\s*H\s*(\d{2,3})\s*[，,]?\s*(.*)$/i);if(!i)return{rawMeasurements:e};let r=i[5].trim().replace(/^[（(]/,"").replace(/[)）]$/,"").trim();return{bust:i[1],cup:i[2].trim(),waist:i[3],hip:i[4],measurementsDesc:r||void 0}}function Ke(t,e){let i=String(t.调教值??"").trim(),r=null;if(i&&/^\d+$/.test(i)){let n=parseInt(i,10);n>=0&&n<=1e3&&(r=n)}return{vitals:Fe(t["身高/体重"]||""),measurements:He(t["三围/罩杯"]||""),bodyFeatures:String(t.身材与特异性征||"").trim(),eroticDisposition:String(t.性爱接受度和XP倾向||"").trim(),experienceLevel:String(t.性经验程度||"").trim(),genitalsStatus:String(t[e]||"").trim(),analStatus:String(t.后庭状态||"").trim(),lactationStatus:String(t["泌乳/体液状态"]||"").trim(),voiceStyle:String(t.床上淫语风格||"").trim(),trainingValue:r,addressProtagonist:String(t.对主角的称呼||"").trim()}}function X(t){if(!t?.content?.length)return[];let e=t.content[0].map(i=>String(i||"").trim());return t.content.slice(1).map(i=>Object.fromEntries(e.map((r,n)=>[r,String(i[n]||"")])))}function tr(){let t=new Set;for(let e of["重要角色表","恋爱对象表"])for(let i of X(w(e))){let r=String(i.姓名||"").trim();r&&t.add(r)}return Array.from(t)}function nt(t,e,i){let r=String(t.姓名||"").trim(),n=String(t.生日||"").trim(),o=st(n)||"",s=o?at(o,i):at(n||String(t.年龄||""),i);return Vt({name:r,kind:e,gender:t.性别||"",age:s,birthday:o,briefIntro:t.一句话介绍||"",appearance:t.外貌特征||"",identity:t.身份||"",speechStyle:t.语言风格和口癖||"",attitude:t.对主角态度||"",pastExperience:t.过往经历||"",recentInteraction:t.最近亲密互动||"",portraitPath:r?At(r):null})}function er(){let t=lt(),e=w("恋爱对象表"),i=w("重要角色表"),r=!!e&&!!i&&(e===i||e.uid===i.uid),n=X(i),o=r?n.filter(v=>String(v.角色定位||"").includes("恋爱")).map(v=>nt(v,"romance",t)):X(e).map(v=>nt(v,"romance",t)),s=r?n.filter(v=>!String(v.角色定位||"").includes("恋爱")).map(v=>nt(v,"important",t)):n.map(v=>nt(v,"important",t)),a=w("人物性格偏移表"),p=!a||a===i||a.uid===i?.uid?new Map:new Map(X(a).map(v=>[String(v.姓名||"").trim(),v])),l=w("NSFW信息表"),g=new Map(X(l).map(v=>[String(v.姓名||"").trim(),v])),u=w("角色里程碑表"),h=!u||u===i||u.uid===i?.uid?new Map(n.map(v=>[String(v.姓名||"").trim(),v])):new Map(X(u).map(v=>[String(v.姓名||"").trim(),v])),_=wt();return Be(o,s).map(v=>{let b=p.get(v.name),I=n.find(ot=>String(ot.姓名||"").trim()===v.name),x=String(I?.性格偏移与交互逻辑||"").trim(),m=g.get(v.name),S=String(m?.性爱次数||"").trim(),y=String(m?.最近性行为||"").trim();return{...v,personality:b?ze(b):x?{recentMood:"",interactionLogic:x,strengthened:[],weakened:[],behaviorShift:""}:null,intimacy:S||y?{sexCount:S,records:Oe(y)}:null,nsfw:m?Ke(m,_):null,milestones:je(String(h.get(v.name)?.里程碑事件||""))}})}function Le(t,e){let i=o=>{let s=/^(-?\d{1,6})-(\d{2})-(\d{2})$/.exec(o);if(!s)return null;let a=Number(s[1]);return(Date.UTC(a+400,Number(s[2])-1,Number(s[3]))-Date.UTC(400,0,1))/864e5},r=i(t),n=i(e);return r===null||n===null?0:Math.abs(n-r)}function ir(t){let e=new Map,i=[],r=new Set,n="",o="",s=0;for(let d of t)for(let p of d.milestones){s++,r.add(d.name);let l={name:d.name,kind:d.kind,description:p.description,dateKey:p.dateKey,dateParts:p.dateParts,...p.category?{category:p.category}:{},...p.raw?{raw:p.raw}:{}};if(!p.dateParts){i.push(l);continue}let g=e.get(p.dateKey);g||(g={dateKey:p.dateKey,dateParts:p.dateParts,events:[]},e.set(p.dateKey,g)),g.events.push(l),(!n||$(p.dateKey,n)<0)&&(n=p.dateKey),(!o||$(p.dateKey,o)>0)&&(o=p.dateKey)}let a=[...e.values()].sort((d,p)=>$(d.dateKey,p.dateKey));return{days:a,undated:i,characterCount:r.size,eventCount:s,spanDays:a.length>1?Le(n,o):0}}var $e={一:1,二:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10,十一:11,十二:12,十三:13,十四:14,十五:15,十六:16,十七:17,十八:18,十九:19,二十:20,二十一:21,二十二:22,二十三:23,二十四:24,二十五:25,二十六:26,二十七:27,二十八:28,二十九:29,三十:30,三十一:31};function qt(t){return/^\d+$/.test(t)?parseInt(t,10):$e[t]}var Yt=/(?:【|［)?(?:(\d{1,6})年)?\s*(\d{1,2}|[一二三四五六七八九十]{1,3})月(\d{1,2}|[一二三四五六七八九十]{1,3})日(?:】|］)?|(\d{4,6})-(\d{1,2})-(\d{1,2})/g;function We(t){let e=[];Yt.lastIndex=0;let i;for(;(i=Yt.exec(t))!==null;){let r,n,o;i[4]!==void 0?(r=i[4],n=parseInt(i[5],10),o=parseInt(i[6],10)):(i[1]!==void 0&&(r=i[1]),n=qt(i[2]),o=qt(i[3])),!(n===void 0||o===void 0)&&e.push({index:i.index,rawLen:i[0].length,year:r,month:n,day:o})}return e}function Ge(t,e,i){return(t!==void 0?t+"年":"")+e+"月"+i+"日"}function Ve(t){return(t.year!==void 0?parseInt(t.year,10)+"|":"")+t.month+"|"+t.day}function nr(t){if(!t||!t.trim())return{intro:"",days:[]};let e=We(t);if(e.length===0)return{intro:t.trim(),days:[]};let i=e[0],r=t.slice(0,i.index).trim(),n=[];for(let d=0;d<e.length;d++){let p=e[d],l=p.index+p.rawLen,g=d+1<e.length?e[d+1].index:t.length,u=t.slice(l,g).replace(/^[\s：:，,。.；;、]+/,"").trim();n.push({mm:p,text:u})}let o=[],s=new Map;for(let d of n){let p=Ve(d.mm);s.has(p)||(s.set(p,{dateLabel:Ge(d.mm.year,d.mm.month,d.mm.day),entries:[]}),o.push(p)),s.get(p).entries.push(d.text)}let a=o.map(d=>s.get(d));return{intro:r,days:a}}function ar(){let t=Ct({tableName:"纪要表",columns:["row_id","编码索引","时间跨度","概览","纪要","重要对话"],orderBy:{column:"row_id",direction:"ASC"}});return t===null?null:t.map(e=>({row_id:Number(e.row_id),code_index:String(e.编码索引??""),time_span:String(e.时间跨度??""),summary:String(e.概览??""),chronicle_text:String(e.纪要??""),key_dialogue:String(e.重要对话??"")}))}export{ht as a,fi as b,xi as c,hi as d,bi as e,yi as f,wi as g,bt as h,Re as i,Ne as j,Hi as k,Ki as l,Li as m,$i as n,Wi as o,Ji as p,Zi as q,je as r,Qi as s,tr as t,er as u,ir as v,nr as w,ar as x};
