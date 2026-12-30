var c=["world_info_before","persona_description","char_description","char_personality","scenario","world_info_after","dialogue_examples","chat_history","user_input"];function p(n,e){if(typeof n?.injectPrompts!="function")return;let{triggerId:r,contextId:s,storyContext:t,extraPrompt:i,charNames:o}=e;(o.length>0||t)&&n.injectPrompts([{id:r,position:"none",depth:0,role:"system",content:[o.join(" "),i?.trim()||"",t].filter(Boolean).join(`

`),should_scan:!0}],{once:!0}),t&&n.injectPrompts([{id:s,position:"after_system",depth:0,role:"system",content:`【剧情上下文（最近剧情的 AI 回复节选，供与既有剧情保持一致）】
`+t,should_scan:!1}],{once:!0})}export{c as a,p as b};
