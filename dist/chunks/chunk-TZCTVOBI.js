import{a as _}from"./chunk-4U7PAMNS.js";import{a as L,b as O}from"./chunk-WVRVK274.js";import{a as j,b as B,d as y,e as G}from"./chunk-IRQNL2PP.js";import{L as Y,R as I,S as $,W as N,da as k,ea as E,ha as K}from"./chunk-TLQG5C4U.js";import{$ as U,A as q,B as W,U as b,W as x,Z as X,_ as F,aa as z,fa as S,ga as Q,ia as V,ja as Z,u as J,z as P}from"./chunk-HQYK6GFD.js";import{lb as R}from"./chunk-PAGHQL7E.js";import{b as H,e as D}from"./chunk-S2XPWBVP.js";import{w as A,x as T}from"./chunk-CRYZ35NE.js";import{Z as v}from"./chunk-PU4WCAXP.js";var C=new Set;function et(){try{let e=["重要角色表","恋爱对象表"],t=[];for(let r of e){let n=A(r);if(n&&n.content&&n.content.length>1)for(let d=1;d<n.content.length;d++){let g=T(r,d,"姓名")||"";g&&g.trim()&&t.push(g.trim())}}let s=Math.min(3,t.length),o=[],l=[...t];for(let r=0;r<s;r++){let n=Math.floor(Math.random()*l.length);o.push(l[n]),l.splice(n,1)}return o}catch{return[]}}async function nt(){let e=S(),t=V(e),s=e;t&&(s=t.fullText||`${t.dateKey} ${t.weekday}`,!s.includes("周")&&t.weekday&&(s=`${t.dateKey} ${t.weekday}`));let o=t&&t.dateKey.startsWith("-")?`
注意：当前世界观年份为负数（公元前），事件日期请使用带负号的 ISO 格式，如 -0500-03-12。`:"",{future:l}=await F(),r=x(l.calendar),n=[t?P(t.dateKey):"",t?q(t.dateKey,void 0,14):""].filter(Boolean),d=n.length?`
- 近期节假日参考（编排未来事件时请贴合节日氛围，避免违和）：
  ${n.join(`
  `)}`:"",g="";try{let a=A("备忘录");if(a&&a.content&&a.content.length>1){let c=[];for(let i=1;i<a.content.length;i++){let w=T("备忘录",i,"约定时间")||"";if(w&&/-?\d{1,6}-\d{1,2}-\d{1,2}/.test(w)){let M=T("备忘录",i,"备忘标题")||"";M&&c.push(M)}}c.length>0&&(g=`备忘录中已有以下事件，请不要重复：
`+c.map(i=>`  - ${i}`).join(`
`))}}catch{}let p=`你是一个世界事件生成器。根据当前故事世界观和时代背景以及上下文，生成要求内容：

- 当前时间：${s}${o}${d}

【生成要求】
生成两部分内容，天气和日历事件，依次包裹在<weather>和<calendar>标签对中，天气和日历事件要求如下：
1.天气
- 格式为“大类:描述”
- 大类仅从以下选择：常见：[晴、多云、阴、雨] 罕见：[雪、雾、沙尘、冰雹、台风] 选择天气时考虑当前季节和出现概率
- 描述为10-30字感官描述（程度、温度、风速等，避免具体化数字，采用偏向感官的描述），
- 天气描述全天情况，不要针对当前时刻
- 示例：雨:大雨时停时下，温度偏低，风吹的撑不住伞

2、日历事件（10-15个，覆盖未来15天）
事件分类：
-世界事件【总共1-4条，全局性事件】
这类事件是世界观设定的一部分，所有角色都会受到影响，id以world开头，如“world_1”
-大型事件【总共1-4条，区域性/社会性事件】
这类事件是剧情中的重要事件，主角和多个重要角色都会参与或受影响，不宜过于频繁。id以major开头，如"major_2"
-角色事件【总共1-7条，与特定角色相关的事件】
这类事件是与某个角色强相关的计划或动向，比如角色打算做的事、安排好的行程、预定出现的场合等，基于世界观和角色人设的合理推测。id以char开头，如”char_3”
具体每个事件的必备内容参考示例。
注意，日历是计划而非预言：角色事件只描述”谁打算/计划在何时何地做什么”，是尚未发生、尚未确定结果的安排，绝不写出结果、结局或事后状态（不得出现”已……””结果……””最终……””导致了……”等表述）。也不要替角色拍板他必然会做什么，只给出主角可以去介入、验证或偶遇的动向线索，把发展与结果留给主角在剧情中揭示。

要求：
-根据故事背景和上下文内容，设计按剧情可能发生的事件，创建一些符合世界观的额外事件
-加上之前已存在事件，总事件数为10-15个，可安排最近15天内的事项，最远跨度不超过15天，优先安排本周事件
-今日明日必须有事件，今日事件不可发生在当前时间点之前。
-不更新在原有日历和备忘录中已有体现的事件。
-每次更新时先参考前面十五天已更新的内容，在此数量和内容基础上增量更新。确保更新后总数绝不超过15个，如果原来数量已足够，可以不新增。宁缺毋滥。只体现增量内容即可。`,m=`

【示例】
<weather>
大类:描述
</weather>

<calendar>
- id: "world_{{序号}}"
  date: {{日期，格式: YYYY-MM-DD}}
  title: {{事件标题，如: 春节、圣诞节、世界读书日}}
  description: {{事件描述，约20-50字}}

- id: "major_{{序号}}"
  date: {{日期，格式: YYYY-MM-DD}}
  startTime: "{{开始时间，和结束时间成对出现，格式: HH:MM，可选}}"
  endTime: "{{结束时间，格式: HH:MM，可选}}"
  title: {{事件标题，如: 学校运动会、夏日祭、音乐节}}
  description: {{事件描述，约30-80字}}
  location: {{事件地点}}
  participants: {{参与者，如: 全校师生、社区居民}}

- id: "char_{{序号}}"
  date: {{日期，格式: YYYY-MM-DD}}
  time: "{{时间，格式: HH:MM，可选}}"
  title: {{事件标题，如: XXX生日、某某计划去某处、某某预定的行程等，只写计划/动向，不写结果}}
  description: {{事件描述，约20-50字}}
  character: {{关联角色姓名}}
  location: {{地点，可选}}
</calendar>`,h=`
除天气、日历以外，不输出其他正文、思考、或者任何无关内容！`,u=p;u+=m,u+=h;let f=u;if(r.length>0){let a=r.filter(c=>Z(c.date,Q()||"0000-00-00")>=0).map(c=>`  - [${c.date}] ${c.title}`).join(`
`);a&&(f+=`

【前面十五天已更新的内容（在此基础上增量更新，只输出新增/变更事件）】
`+a)}return g&&(f+=`

【`+g+"】"),f}function rt(e){let t="",s="",o=e.match(/<weather>([\s\S]*?)<\/weather>/i);if(o){let n=o[1].replace(/\r\n/g,`
`).replace(/\r/g,`
`).trim().split(`
`).map(d=>d.trim()).filter(Boolean);n.length>0&&(t=n[0])}let l=e.match(/<calendar>([\s\S]*?)<\/calendar>/i);return l&&(s=l[1].trim()),!t&&!s?null:{weatherText:t,calendarText:s}}async function yt(e,t,s=0){let o=H(),l=o?.generateRaw,r=D();if(!l)return j("日历"),null;let n=$("calendar");if(n)return G("日历生成",n),null;let d="calendar_gen";if(C.has(d))return r?.warning("日历正在生成中，请稍候","日历"),null;let p=R().calendarContextCount||10,m=e?.disabled||!1;e&&_(e,!0,"生成中..."),C.add(d);let h=v("日历");try{let u=await nt();t&&t.trim()&&(u+=`

---
## 用户额外要求
`+t.trim()+`
`);let f=u;typeof o.substitudeMacros=="function"&&(f=o.substitudeMacros(u));let c=await N("calendar",async i=>(O(o,{triggerId:"calendar_gen_trigger",contextId:"calendar_gen_context",storyContext:K(p),extraPrompt:t,charNames:et()}),await b({},()=>l({should_silence:!0,generation_id:i.generationId,user_input:f,ordered_prompts:[...k({antiCliche:!0}),...L,...E()],max_chat_history:0,custom_api:I("calendar")}))),{feature:"calendar"});if(!h.isCurrent())return null;if(typeof c=="string"){let i=rt(c);if(i){i.weatherText&&await U(i.weatherText),i.calendarText&&await z(i.calendarText);try{window.__ubEmitAchievement?.("calendar_generated",{})}catch{}let w=x(i.calendarText).length;return w>0?r?.success(`日历更新完毕，${w} 个事件`,"日历提示"):y("日历",c,{level:"warning",title:"日历提示",suffix:"事件已保存但解析到 0 条"}),{calendarEvents:x(i.calendarText)}}else y("日历",c)}else y("日历",c)}catch(u){if(!h.isCurrent()||Y(u))return null;B("日历",u)}finally{e&&(_(e,!1,""),e.disabled=m),C.delete(d)}return null}async function Ct(e){let t=H(),s=t?.generateRaw,o=D();if(!s)return j("节假日"),null;let l=$("calendar");if(l)return G("节假日生成",l),null;let r="holiday_gen";if(C.has(r))return o?.warning("正在定制本世界节假日，请稍候","节假日"),null;let d=R().calendarContextCount||10,g=e?.disabled||!1;e&&_(e,!0,"定制中..."),C.add(r);let p=v("节假日");try{let h=`你是一个世界观历法与节庆设计师。请根据当前角色卡、世界书与剧情背景（现代都市/中式古代/西幻奇幻/玄幻修仙/科幻/架空等），设计 6 到 12 个贴合该世界观的年度固定节假日、祭典或重要周期节点。

- 当前剧情时间参考：${S()||"未指定"}

【严格输出格式】
仅输出一个包裹在 <holidays> 与 </holidays> 标签之间的 JSON 数组，禁止任何多余解释：
<holidays>
[
  { "name": "节日名称", "month": 1, "day": 15, "durationDays": 1, "recurring": true, "vibe": "15-35字氛围与习俗简述" }
]
</holidays>
要求：
1. month 取 1-12，day 取 1-28/30/31，durationDays 取 1-7；
2. 名称简洁有画面感，避免套用与世界观明显违和的现实节日；
3. vibe 描述该节日的氛围、习俗或对角色行动的隐性影响。`;typeof t.substitudeMacros=="function"&&(h=t.substitudeMacros(h));let f=await N("calendar",async a=>(O(t,{triggerId:"calendar_holiday_trigger",contextId:"calendar_holiday_context",storyContext:K(d),charNames:et()}),await b({},()=>s({should_silence:!0,generation_id:a.generationId,user_input:h,ordered_prompts:[...k({antiCliche:!1}),...L,...E()],max_chat_history:0,custom_api:I("calendar")}))),{feature:"calendar"});if(!p.isCurrent())return null;if(typeof f=="string"){let a=W(f);if(a.length>0)return await J({schema:1,preset:"custom",items:a}),await X(),o?.success(`已定制 ${a.length} 个本世界节假日`,"节假日"),a;y("节假日",f,{level:"warning",title:"节假日提示",suffix:"未解析到有效节日 JSON"})}else y("节假日",f)}catch(m){if(!p.isCurrent()||Y(m))return null;B("节假日",m)}finally{e&&(_(e,!1,""),e.disabled=g),C.delete(r)}return null}export{yt as a,Ct as b};
