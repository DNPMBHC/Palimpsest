window.__ModuleLoader__.load({ id: "palimpsest", factory: (require) => {
var module = { exports: {} }; var exports = module.exports;
var Po=Object.defineProperty;var Id=Object.getOwnPropertyDescriptor;var Pd=Object.getOwnPropertyNames;var Nd=Object.prototype.hasOwnProperty;var Ld=(i,e)=>{for(var t in e)Po(i,t,{get:e[t],enumerable:!0})},Dd=(i,e,t,n)=>{if(e&&typeof e=="object"||typeof e=="function")for(let s of Pd(e))!Nd.call(i,s)&&s!==t&&Po(i,s,{get:()=>e[s],enumerable:!(n=Id(e,s))||n.enumerable});return i};var Ud=i=>Dd(Po({},"__esModule",{value:!0}),i);var sx={};Ld(sx,{apply:()=>ix,inject:()=>nx,name:()=>tx});module.exports=Ud(sx);var Ky=require("react");var be=require("react"),bd=require("react-dom");async function nt(i,e={}){let n=await(await fetch("/api/palimpsest/rpc",{method:"POST",headers:{"Content-Type":"application/json"},credentials:"same-origin",body:JSON.stringify({method:i,params:e})})).json();if(!n.ok)throw new Error(n.error||`\u8BF7\u6C42 ${i} \u5931\u8D25`);return n.result}var gt=require("react"),gc=require("react-dom");var No=new Set,Lo=new Map,Rs=new Set,Ps={defaultMode:"body",defaultBodyId:"default",defaultMergePolicy:"auto",bodies:[]},Is="",dc=!1;function Ns(){for(let i of No)try{i()}catch{}}function Tr(i){return No.add(i),()=>No.delete(i)}function Do(i,e){let t=String(i||"__default__"),n=e?!Rs.has(t):Rs.has(t);e?Rs.add(t):Rs.delete(t),n&&Ns()}function uc(i){return Rs.has(String(i||"__default__"))}function Ar(){return Ps}function Ls(){return Is||Ps.defaultBodyId||Ps.bodies[0]?.id||"default"}function Ui(i){i&&(Is=i,Ns())}function pc(i){return Lo.get(String(i||"__default__"))||null}async function Un(){let i=await nt("bodies:list");return Ps=i,dc=!0,(!Is||!i.bodies.some(e=>e.id===Is))&&(Is=i.defaultBodyId||i.bodies[0]?.id||"default"),Ns(),i}async function fc(){return dc?Ps:Un()}async function qi(i){let e=String(i||"__default__"),t=await nt("session:getState",{sessionId:e});return Lo.set(e,t),Ns(),t}async function mc(i,e){let t=String(i||"__default__"),n=await nt("session:setState",{sessionId:t,...e});return Lo.set(t,n),Ns(),n}var oe=require("react/jsx-runtime");function Fd(i){let e=new Uint8Array(i),t="",n=32768;for(let s=0;s<e.length;s+=n)t+=String.fromCharCode(...e.subarray(s,s+n));return btoa(t)}function Uo(i){if(!i)return"\u672A\u77E5\u65F6\u95F4";let e=new Date(i);if(Number.isNaN(e.getTime()))return"\u672A\u77E5\u65F6\u95F4";let t=n=>String(n).padStart(2,"0");return`${e.getFullYear()}-${t(e.getMonth()+1)}-${t(e.getDate())}`}function Cr({initialBodyId:i="",onClose:e,onCompleted:t}){let[n,s]=(0,gt.useState)(1),[r,a]=(0,gt.useState)(()=>Ar().bodies||[]),[o,c]=(0,gt.useState)(()=>i||Ls()),[l,h]=(0,gt.useState)([]),[p,d]=(0,gt.useState)(""),[u,x]=(0,gt.useState)(""),[E,g]=(0,gt.useState)(""),[m,y]=(0,gt.useState)([]),[A,v]=(0,gt.useState)(!1),[T,b]=(0,gt.useState)(""),[f,w]=(0,gt.useState)(!1),[I,P]=(0,gt.useState)(()=>new Set),[F,B]=(0,gt.useState)(""),[q,N]=(0,gt.useState)(null),[R,z]=(0,gt.useState)(!1),[H,ie]=(0,gt.useState)(!0),[Y,ee]=(0,gt.useState)(!1),[j,Te]=(0,gt.useState)({available:!0,options:[],defaultSelection:null}),[Fe,K]=(0,gt.useState)("__default__"),[ae,we]=(0,gt.useState)(null),[ge,re]=(0,gt.useState)("");(0,gt.useEffect)(()=>{Un().then(Z=>{let _e=Z.bodies||[];a(_e),_e.length===0?(ie(!1),ee(!0)):(!o||!_e.some(ot=>ot.id===o))&&c(Z.defaultBodyId||_e[0].id)}).catch(()=>{}),nt("curator:listModels").then(Te).catch(()=>{}),nt("import:listWorkspaces").then(Z=>{let _e=Z?.workspaces||[];h(_e),_e[0]?.path&&d(_e[0].path)}).catch(()=>{})},[]),(0,gt.useEffect)(()=>{let Z=_e=>{_e.key==="Escape"&&ae?.status!=="running"&&e?.()};return document.addEventListener("keydown",Z),()=>document.removeEventListener("keydown",Z)},[ae,e]),(0,gt.useEffect)(()=>{if(!ae||ae.status!=="running")return;let Z=setInterval(async()=>{try{let _e=await nt("import:getJob",{jobId:ae.id});we(_e),_e.status==="done"&&t?.(_e.result)}catch(_e){re(_e.message)}},800);return()=>clearInterval(Z)},[ae,t]);let he=async()=>{re(""),v(!0);try{let _e=(await nt("import:listDshSessions",{bodyId:o||void 0})).sessions||[];if(_e.length===0){re("\u5F53\u524D\u8F6F\u4EF6\u91CC\u8FD8\u6CA1\u6709\u53EF\u8BFB\u53D6\u7684\u5386\u53F2\u5BF9\u8BDD\uFF0C\u53EF\u4EE5\u76F4\u63A5\u4E0A\u4F20\u804A\u5929\u8BB0\u5F55\u538B\u7F29\u5305\u3002");return}x(""),g("\u672C\u673A\u5DF2\u6709\u5386\u53F2\u5BF9\u8BDD"),y(_e),P(new Set),B(""),N(null),ee(!1),s(2)}catch(Z){re(Z.message)}finally{v(!1)}},$e=async Z=>{if(Z){re(""),v(!0);try{let _e=await Z.arrayBuffer(),ot=Fd(_e),Et=await nt("import:parseUpload",{bodyId:o||void 0,filename:Z.name,base64:ot});x(Et.batchId),g(Et.filename),y(Et.conversations||[]),P(new Set),B(""),N(null),s(2)}catch(_e){re(_e.message)}finally{v(!1)}}},ke=async Z=>{B(Z.id),z(!0),N(null);try{let _e=await nt("import:previewConversation",{batchId:u||void 0,conversationId:u?Z.id:void 0,sessionId:u?void 0:Z.id});N(_e)}catch(_e){re(_e.message)}finally{z(!1)}},it=(0,gt.useMemo)(()=>{let Z=T.trim().toLowerCase();return m.filter(_e=>f&&_e.alreadyImported?!1:Z?String(_e.title||"").toLowerCase().includes(Z)||String(_e.preview||"").toLowerCase().includes(Z):!0)},[m,T,f]),Ve=Z=>{P(_e=>{let ot=new Set(_e);return ot.has(Z)?ot.delete(Z):ot.add(Z),ot})},De=(0,gt.useMemo)(()=>m.filter(Z=>I.has(Z.id)),[m,I]),wt=(0,gt.useMemo)(()=>De.reduce((Z,_e)=>Z+(_e.estimatedChunks||1),0),[De]),bt=async()=>{re("");let Z=null;if(Fe!=="__default__"){let[_e,ot]=Fe.split("::");_e&&ot&&(Z={provider:_e,model:ot})}try{let _e=await nt("import:startExtract",{bodyId:o||void 0,batchId:u||void 0,conversationIds:u?[...I]:void 0,dshSessionIds:u?void 0:[...I],extractToMemory:H,saveToDshSessions:!!(u&&Y),workspaceCwd:p||void 0,modelOverride:Z});we(_e)}catch(_e){re(_e.message)}},qe=ae&&ae.total>0?Math.min(100,Math.round(ae.current/ae.total*100)):0;return typeof document>"u"?null:(0,gc.createPortal)((0,oe.jsx)("div",{className:"plm-modal-backdrop",onClick:()=>ae?.status!=="running"&&e?.(),children:(0,oe.jsxs)("div",{className:"plm-modal plm-modal-wide",onClick:Z=>Z.stopPropagation(),children:[(0,oe.jsxs)("div",{className:"plm-modal-head",children:[(0,oe.jsxs)("div",{className:"plm-modal-head-row",children:[(0,oe.jsx)("span",{className:"plm-modal-title",children:"\u5BFC\u5165\u804A\u5929\u8BB0\u5F55"}),(0,oe.jsx)("button",{className:"plm-btn plm-btn-sm",disabled:ae?.status==="running",onClick:e,children:"\u5173\u95ED"})]}),(0,oe.jsx)("div",{className:"plm-steps",style:{paddingBottom:14,borderBottom:"1px solid var(--plm-hairline)"},children:[[1,"\u9009\u62E9\u6765\u6E90"],[2,"\u6311\u9009\u5BF9\u8BDD"],[3,"\u5BFC\u5165\u4E0E\u63D0\u53D6"]].map(([Z,_e])=>(0,oe.jsxs)("span",{className:`plm-step-item ${n===Z?"active":n>Z?"done":""}`,children:[(0,oe.jsx)("span",{className:"plm-step-num",children:n>Z?"\u2713":Z}),(0,oe.jsx)("span",{children:_e})]},Z))})]}),(0,oe.jsxs)("div",{className:"plm-modal-body",style:{minHeight:420},children:[ge&&(0,oe.jsx)("div",{className:"plm-danger-box",style:{padding:"10px 14px",color:"var(--plm-danger)",fontSize:12.8},children:ge}),n===1&&(0,oe.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:20,flex:1},children:[(0,oe.jsxs)("label",{className:"plm-dropzone",children:[(0,oe.jsx)("input",{type:"file",accept:".zip,.json,.md,.txt",style:{display:"none"},disabled:A,onChange:Z=>$e(Z.target.files?.[0])}),(0,oe.jsx)("div",{style:{fontSize:15,fontWeight:600,color:"var(--plm-fg)"},children:A?"\u6B63\u5728\u8BFB\u53D6\u538B\u7F29\u5305\u76EE\u5F55\u2026":"\u9009\u62E9\u804A\u5929\u8BB0\u5F55\u6587\u4EF6"}),(0,oe.jsx)("div",{style:{fontSize:12.5,color:"var(--plm-fg-2)",marginTop:6},children:"\u652F\u6301 DeepSeek \u7F51\u9875\u7248 .zip \u538B\u7F29\u5305\u3001ChatGPT \u5BFC\u51FA\u6587\u4EF6\uFF0C\u4EE5\u53CA Markdown / TXT"}),(0,oe.jsx)("div",{style:{fontSize:12,color:"var(--plm-fg-3)",marginTop:4},children:"\u4E0B\u4E00\u6B65\u53EF\u4EE5\u9010\u6761\u9884\u89C8\u5E76\u6311\u9009\uFF0C\u4E0D\u4F1A\u76F4\u63A5\u5168\u91CF\u5BFC\u5165"})]}),(0,oe.jsxs)("div",{className:"plm-surface-block",style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:20},children:[(0,oe.jsxs)("div",{children:[(0,oe.jsx)("div",{style:{fontSize:14,fontWeight:600},children:"\u4ECE\u672C\u673A\u5DF2\u6709\u5BF9\u8BDD\u4E2D\u6311\u9009"}),(0,oe.jsx)("div",{style:{fontSize:12.5,color:"var(--plm-fg-2)",marginTop:3},children:"\u6D4F\u89C8 DeepSeek Harness \u5DF2\u4FDD\u5B58\u7684\u5386\u53F2\u5BF9\u8BDD\uFF0C\u9009\u62E9\u7279\u5B9A\u51E0\u6BB5\u8865\u5145\u63D0\u53D6\u8BB0\u5FC6\u3002"})]}),(0,oe.jsx)("button",{className:"plm-btn plm-btn-subtle",style:{flexShrink:0,background:"var(--plm-elevated)"},disabled:A,onClick:he,children:A?"\u8BFB\u53D6\u4E2D\u2026":"\u6D4F\u89C8\u5BF9\u8BDD"})]})]}),n===2&&(0,oe.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:14,flex:1,minHeight:0},children:[(0,oe.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,flexWrap:"wrap"},children:[(0,oe.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:12,flex:1,minWidth:240},children:[(0,oe.jsx)("input",{className:"plm-input",placeholder:`\u5728\u300C${E}\u300D\u5171 ${m.length} \u6761\u5BF9\u8BDD\u4E2D\u641C\u7D22\u2026`,value:T,onChange:Z=>b(Z.target.value)}),(0,oe.jsxs)("label",{style:{display:"inline-flex",alignItems:"center",gap:6,fontSize:12.5,color:"var(--plm-fg-2)",whiteSpace:"nowrap",cursor:"pointer"},children:[(0,oe.jsx)("input",{type:"checkbox",checked:f,onChange:Z=>w(Z.target.checked)}),"\u9690\u85CF\u5DF2\u63D0\u53D6"]})]}),(0,oe.jsxs)("div",{style:{display:"flex",gap:4},children:[(0,oe.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>P(new Set(it.map(Z=>Z.id))),children:"\u5168\u9009"}),(0,oe.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>P(new Set),children:"\u6E05\u7A7A"})]})]}),(0,oe.jsxs)("div",{className:"plm-import-grid",children:[(0,oe.jsx)("div",{className:"plm-import-list",children:it.length===0?(0,oe.jsx)("div",{style:{color:"var(--plm-fg-3)",padding:32,textAlign:"center",fontSize:13},children:"\u6CA1\u6709\u7B26\u5408\u6761\u4EF6\u7684\u5BF9\u8BDD"}):it.map(Z=>{let _e=I.has(Z.id);return(0,oe.jsxs)("div",{className:`plm-import-row ${F===Z.id?"active":""}`,onClick:()=>ke(Z),children:[(0,oe.jsx)("input",{type:"checkbox",style:{marginTop:4},checked:_e,onClick:ot=>ot.stopPropagation(),onChange:()=>Ve(Z.id)}),(0,oe.jsxs)("div",{style:{flex:1,minWidth:0},children:[(0,oe.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:6},children:[(0,oe.jsx)("span",{style:{fontWeight:500,fontSize:13.2,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},children:Z.title}),Z.alreadyImported&&(0,oe.jsx)("span",{className:"plm-pill",children:"\u5DF2\u63D0\u53D6"}),Z.isLong&&(0,oe.jsxs)("span",{className:"plm-pill plm-pill-info",children:[Z.estimatedChunks," \u6BB5"]})]}),(0,oe.jsxs)("div",{style:{fontSize:11.8,color:"var(--plm-fg-3)",marginTop:2,fontVariantNumeric:"tabular-nums"},children:[Uo(Z.updatedAt||Z.createdAt)," \xB7 ",Z.messageCount," \u6761\u6D88\u606F",Z.totalChars?` \xB7 \u7EA6 ${Math.max(1,Math.round(Z.totalChars/1e3))}k \u5B57`:""]})]})]},Z.id)})}),(0,oe.jsx)("div",{className:"plm-import-preview",children:F?R?(0,oe.jsx)("div",{style:{color:"var(--plm-fg-3)",padding:40,textAlign:"center",fontSize:13},children:"\u52A0\u8F7D\u9884\u89C8\u4E2D\u2026"}):q?(0,oe.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:10},children:[(0,oe.jsxs)("div",{style:{paddingBottom:10,borderBottom:"1px solid var(--plm-hairline)"},children:[(0,oe.jsx)("div",{style:{fontWeight:600,fontSize:14},children:q.title}),(0,oe.jsxs)("div",{style:{fontSize:11.8,color:"var(--plm-fg-3)",marginTop:3},children:["\u5171 ",q.messageCount," \u6761\u6D88\u606F \xB7 ",Uo(q.createdAt)," \u2014 ",Uo(q.updatedAt)]})]}),(q.sample||[]).map((Z,_e)=>(0,oe.jsxs)("div",{className:`plm-preview-msg ${Z.role}`,children:[Z.role!=="system"&&(0,oe.jsx)("div",{style:{fontSize:11,color:"var(--plm-fg-3)",marginBottom:3,fontWeight:500},children:Z.role==="user"?"\u6211":"AI"}),(0,oe.jsxs)("div",{style:{whiteSpace:"pre-wrap",fontSize:12.5,lineHeight:1.65},children:[String(Z.text||"").slice(0,320),String(Z.text||"").length>320?"\u2026":""]})]},_e))]}):null:(0,oe.jsx)("div",{style:{color:"var(--plm-fg-3)",padding:40,textAlign:"center",fontSize:12.8,lineHeight:1.75},children:"\u70B9\u51FB\u5DE6\u4FA7\u5BF9\u8BDD\u5373\u53EF\u9884\u89C8\u5185\u5BB9"})})]}),(0,oe.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",paddingTop:12,borderTop:"1px solid var(--plm-hairline)"},children:[(0,oe.jsx)("button",{className:"plm-btn",onClick:()=>s(1),children:"\u2190 \u4E0A\u4E00\u6B65"}),(0,oe.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:14},children:[(0,oe.jsxs)("span",{style:{fontSize:12.5,color:"var(--plm-fg-2)",fontVariantNumeric:"tabular-nums"},children:["\u5DF2\u9009 ",(0,oe.jsx)("strong",{children:I.size})," \u6761",I.size>0&&` \xB7 \u7EA6 ${wt} \u6BB5`]}),(0,oe.jsx)("button",{className:"plm-btn plm-btn-primary",disabled:I.size===0,onClick:()=>{we(null),re(""),s(3)},children:"\u4E0B\u4E00\u6B65"})]})]})]}),n===3&&(0,oe.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:18,flex:1},children:[(0,oe.jsxs)("div",{className:"plm-surface-block",style:{display:"flex",flexDirection:"column",gap:14},children:[(0,oe.jsxs)("label",{style:{display:"inline-flex",alignItems:"center",gap:10,fontWeight:600,fontSize:14,cursor:r.length>0?"pointer":"not-allowed"},children:[(0,oe.jsx)("input",{type:"checkbox",checked:H,disabled:ae?.status==="running"||r.length===0,onChange:Z=>ie(Z.target.checked)}),(0,oe.jsx)("span",{children:r.length>0?`\u5206\u6790\u9009\u4E2D\u7684 ${De.length} \u6761\u5BF9\u8BDD\u5E76\u5199\u5165\u8BB0\u5FC6\uFF08\u7EA6 ${wt} \u6BB5\uFF09`:"\u6682\u65E0\u53EF\u7528\u7684\u8BB0\u5FC6 AI\uFF08\u8BF7\u5148\u65B0\u5EFA\u4E00\u4E2A\u8BB0\u5FC6 AI\uFF09"})]}),H&&r.length>0&&(0,oe.jsxs)("div",{style:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14,paddingLeft:24},children:[(0,oe.jsxs)("label",{className:"plm-field",children:[(0,oe.jsx)("span",{className:"plm-field-label",children:"\u76EE\u6807\u8BB0\u5FC6 AI"}),(0,oe.jsx)("select",{className:"plm-select",style:{background:"var(--plm-elevated)"},disabled:ae?.status==="running",value:o,onChange:Z=>c(Z.target.value),children:r.map(Z=>(0,oe.jsxs)("option",{value:Z.id,children:[Z.name,Z.isDefault?"\uFF08\u9ED8\u8BA4\uFF09":""]},Z.id))})]}),(0,oe.jsxs)("label",{className:"plm-field",children:[(0,oe.jsx)("span",{className:"plm-field-label",children:"\u6574\u7406\u6A21\u578B\uFF08\u65E0\u8BB0\u5FC6\uFF09"}),(0,oe.jsxs)("select",{className:"plm-select",style:{background:"var(--plm-elevated)"},disabled:ae?.status==="running",value:Fe,onChange:Z=>K(Z.target.value),children:[(0,oe.jsx)("option",{value:"__default__",children:j.defaultSelection?`\u9ED8\u8BA4\uFF08${j.defaultSelection.model}\uFF09`:"\u5F53\u524D\u9ED8\u8BA4\u6A21\u578B"}),(j.options||[]).filter(Z=>!Z.isDefault).map(Z=>(0,oe.jsx)("option",{value:`${Z.provider}::${Z.model}`,children:Z.label},`${Z.provider}::${Z.model}`))]})]})]})]}),u&&(0,oe.jsxs)("div",{className:"plm-surface-block",style:{display:"flex",flexDirection:"column",gap:12},children:[(0,oe.jsxs)("label",{style:{display:"inline-flex",alignItems:"center",gap:10,fontWeight:500,fontSize:13.5,cursor:l.length>0?"pointer":"not-allowed"},children:[(0,oe.jsx)("input",{type:"checkbox",checked:Y,disabled:ae?.status==="running"||l.length===0,onChange:Z=>ee(Z.target.checked)}),(0,oe.jsxs)("span",{children:["\u540C\u65F6\u5C06\u52FE\u9009\u7684 ",De.length," \u6761\u5BF9\u8BDD\u4FDD\u5B58\u5230\u5DE6\u4FA7\u5386\u53F2\u5BF9\u8BDD\u5217\u8868"]})]}),Y&&l.length>0&&(0,oe.jsxs)("label",{className:"plm-field",style:{maxWidth:360,paddingLeft:24},children:[(0,oe.jsx)("span",{className:"plm-field-label",children:"\u4FDD\u5B58\u5230\u7684\u5DE5\u4F5C\u533A"}),(0,oe.jsx)("select",{className:"plm-select",style:{background:"var(--plm-elevated)"},disabled:ae?.status==="running",value:p,onChange:Z=>d(Z.target.value),children:l.map(Z=>(0,oe.jsxs)("option",{value:Z.path,children:[Z.title," (",Z.path,")"]},Z.id||Z.path))})]})]}),ae&&(0,oe.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:10,paddingTop:4},children:[(0,oe.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"baseline",fontSize:13},children:[(0,oe.jsx)("span",{style:{fontWeight:600},children:ae.status==="running"?"\u6B63\u5728\u5904\u7406":ae.status==="done"?"\u5904\u7406\u5B8C\u6210":"\u5904\u7406\u4E2D\u65AD"}),(0,oe.jsxs)("span",{style:{fontSize:12,color:"var(--plm-fg-3)",fontVariantNumeric:"tabular-nums"},children:[qe,"%"]})]}),(0,oe.jsx)("div",{className:"plm-progress-track",children:(0,oe.jsx)("div",{className:"plm-progress-fill",style:{width:`${qe}%`}})}),(0,oe.jsx)("div",{style:{fontSize:12.5,color:ae.status==="error"?"var(--plm-danger)":"var(--plm-fg-2)"},children:ae.message}),ae.status==="done"&&ae.result&&(0,oe.jsxs)("div",{style:{paddingTop:10,borderTop:"1px solid var(--plm-hairline)",display:"flex",flexDirection:"column",gap:6},children:[(0,oe.jsx)("div",{style:{fontSize:13.5,lineHeight:1.65},children:ae.result.summary}),(0,oe.jsxs)("div",{style:{fontSize:12,color:"var(--plm-fg-3)",display:"flex",gap:16,flexWrap:"wrap",fontVariantNumeric:"tabular-nums"},children:[ae.result.importedDshCount>0&&(0,oe.jsxs)("span",{children:["\u5DF2\u5BFC\u5165\u5DE6\u4FA7\u5BF9\u8BDD ",ae.result.importedDshCount," \u6761"]}),ae.result.writtenFiles?.length>0&&(0,oe.jsxs)("span",{children:["\u66F4\u65B0\u8BB0\u5FC6 ",ae.result.writtenFiles.length," \u7BC7"]}),ae.result.factsWritten>0&&(0,oe.jsxs)("span",{children:["\u65B0\u589E\u4E8B\u5B9E ",ae.result.factsWritten," \u6761"]}),ae.result.momentsExtracted>0&&(0,oe.jsxs)("span",{children:["\u76F8\u5904\u9ED8\u5951 ",ae.result.momentsExtracted," \u6761"]})]})]})]}),(0,oe.jsxs)("div",{style:{marginTop:"auto",display:"flex",justifyContent:"space-between",alignItems:"center",paddingTop:14,borderTop:"1px solid var(--plm-hairline)"},children:[(0,oe.jsx)("button",{className:"plm-btn",disabled:ae?.status==="running",onClick:()=>s(2),children:"\u2190 \u8FD4\u56DE\u4FEE\u6539"}),ae?.status==="done"?(0,oe.jsx)("button",{className:"plm-btn plm-btn-primary",onClick:e,children:"\u5B8C\u6210"}):(0,oe.jsx)("button",{className:"plm-btn plm-btn-primary",disabled:ae?.status==="running"||!H&&!Y,onClick:bt,children:ae?.status==="running"?"\u6B63\u5728\u5904\u7406\u2026":"\u5F00\u59CB\u5904\u7406"})]})]})]})]})}),document.body)}function xc(){let[i,e]=(0,gt.useState)(!1);return(0,oe.jsxs)(oe.Fragment,{children:[(0,oe.jsxs)("button",{type:"button",className:"plm-dsh-sidebar-action",onClick:()=>e(!0),title:"\u5BFC\u5165\u804A\u5929\u8BB0\u5F55\uFF08\u652F\u6301\u6311\u9009\u7279\u5B9A\u5BF9\u8BDD\u5E76\u63D0\u53D6\u4E3A\u8BB0\u5FC6\uFF09",children:[(0,oe.jsxs)("svg",{width:"15",height:"15",viewBox:"0 0 16 16",fill:"none",stroke:"currentColor",strokeWidth:"1.4",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[(0,oe.jsx)("path",{d:"M8 2.5v7.5"}),(0,oe.jsx)("path",{d:"M5.2 7.2L8 10l2.8-2.8"}),(0,oe.jsx)("path",{d:"M2.5 11.5v1a1 1 0 001 1h9a1 1 0 001-1v-1"})]}),(0,oe.jsx)("span",{children:"\u5BFC\u5165\u5BF9\u8BDD"})]}),i&&(0,oe.jsx)(Cr,{onClose:()=>e(!1)})]})}var pt=require("react");var Ii={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},Pi={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},$c=0,ul=1,Zc=2;var pr=1,Jc=2,ys=3,qn=0,gn=1,Ln=2,Hi=0,bs=1,pl=2,fl=3,ml=4,Kc=5;var Gi=100,jc=101,Qc=102,eh=103,th=104,nh=200,ih=201,sh=202,rh=203,gl=204,xl=205,ah=206,oh=207,lh=208,ch=209,hh=210,dh=211,uh=212,ph=213,fh=214,sa=0,ra=1,aa=2,cs=3,oa=4,la=5,ca=6,ha=7,_l=0,mh=1,gh=2,$n=0,vl=1,yl=2,bl=3,Ml=4,Sl=5,wl=6,El=7;var Tl=300,Vi=301,Ms=302,Oa=303,Ba=304,hs=1e3,Pn=1001,da=1002,Qt=1003,xh=1004;var fr=1005;var fn=1006,ka=1007;var di=1008;var Rn=1009,Al=1010,Cl=1011,Ss=1012,za=1013,zn=1014,Hn=1015,Gn=1016,Ha=1017,Ga=1018,Wi=1020,Rl=35902,Il=35899,Pl=1021,Nl=1022,Vn=1023,ai=1026,ui=1027,Ll=1028,Va=1029,Ni=1030,Wa=1031;var Xa=1033,mr=33776,gr=33777,xr=33778,_r=33779,Ya=35840,qa=35841,$a=35842,Za=35843,Ja=36196,Ka=37492,ja=37496,Qa=37488,eo=37489,vr=37490,to=37491,no=37808,io=37809,so=37810,ro=37811,ao=37812,oo=37813,lo=37814,co=37815,ho=37816,uo=37817,po=37818,fo=37819,mo=37820,go=37821,xo=36492,_o=36494,vo=36495,yo=36283,bo=36284,yr=36285,Mo=36286;var Hs=2300,ua=2301,na=2302,sl=2303,rl=2400,al=2401,ol=2402;var _h=3200;var Dl=0,vh=1,pi="",Mn="srgb",Gs="srgb-linear",Vs="linear",vt="srgb";var ia=7680;var yh=519,bh=512,Mh=513,Sh=514,Ul=515,wh=516,Eh=517,Fl=518,Ol=519,Th=35044;var Bl="300 es",Nn=2e3,Ws=2001;function Od(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Bd(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function Xs(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Ah(){let i=Xs("canvas");return i.style.display="block",i}var _c={},ds=null;function kl(...i){let e="THREE."+i.shift();ds?ds("log",e,...i):console.log(e,...i)}function Ch(i){let e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function We(...i){i=Ch(i);let e="THREE."+i.shift();if(ds)ds("warn",e,...i);else{let t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function Ke(...i){i=Ch(i);let e="THREE."+i.shift();if(ds)ds("error",e,...i);else{let t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function ks(...i){let e=i.join(" ");e in _c||(_c[e]=!0,We(...i))}function Rh(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var Ih={[sa]:sa,[aa]:ca,[oa]:oa,[cs]:la,[ra]:ra,[ca]:aa,[ha]:ha,[la]:cs},kn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},ln=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],vc=1234567,os=Math.PI/180,us=180/Math.PI;function ws(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(ln[i&255]+ln[i>>8&255]+ln[i>>16&255]+ln[i>>24&255]+"-"+ln[e&255]+ln[e>>8&255]+"-"+ln[e>>16&15|64]+ln[e>>24&255]+"-"+ln[t&63|128]+ln[t>>8&255]+"-"+ln[t>>16&255]+ln[t>>24&255]+ln[n&255]+ln[n>>8&255]+ln[n>>16&255]+ln[n>>24&255]).toLowerCase()}function rt(i,e,t){return Math.max(e,Math.min(t,i))}function zl(i,e){return(i%e+e)%e}function kd(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function zd(i,e,t){return i!==e?(t-i)/(e-i):0}function zs(i,e,t){return(1-t)*i+t*e}function Hd(i,e,t,n){return zs(i,e,1-Math.exp(-t*n))}function Gd(i,e=1){return e-Math.abs(zl(i,e*2)-e)}function Vd(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function Wd(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function Xd(i,e){return i+Math.floor(Math.random()*(e-i+1))}function Yd(i,e){return i+Math.random()*(e-i)}function qd(i){return i*(.5-Math.random())}function $d(i){i!==void 0&&(vc=i);let e=vc+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function Zd(i){return i*os}function Jd(i){return i*us}function Kd(i){return i>0&&Number.isInteger(i)&&2**Math.round(Math.log2(i))===i}function jd(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function Hl(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Qd(i,e,t,n,s){let r=Math.cos,a=Math.sin,o=r(t/2),c=a(t/2),l=r((e+n)/2),h=a((e+n)/2),p=r((e-n)/2),d=a((e-n)/2),u=r((n-e)/2),x=a((n-e)/2);switch(s){case"XYX":i.set(o*h,c*p,c*d,o*l);break;case"YZY":i.set(c*d,o*h,c*p,o*l);break;case"ZXZ":i.set(c*p,c*d,o*h,o*l);break;case"XZX":i.set(o*h,c*x,c*u,o*l);break;case"YXY":i.set(c*u,o*h,c*x,o*l);break;case"ZYZ":i.set(c*x,c*u,o*h,o*l);break;default:We("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Gl(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Ph(i,e){if(e.constructor===Float32Array)return i;let t=Gl(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/t,-1)}function Nh(i,e){if(e.constructor===Float32Array)return i;let t=Gl(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*t)}var Vl={DEG2RAD:os,RAD2DEG:us,generateUUID:ws,clamp:rt,euclideanModulo:zl,mapLinear:kd,inverseLerp:zd,lerp:zs,damp:Hd,pingpong:Gd,smoothstep:Vd,smootherstep:Wd,randInt:Xd,randFloat:Yd,randFloatSpread:qd,seededRandom:$d,degToRad:Zd,radToDeg:Jd,isPowerOfTwo:Kd,ceilPowerOfTwo:jd,floorPowerOfTwo:Hl,setQuaternionFromProperEuler:Qd,normalize:Nh,denormalize:Ph},Ye=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=rt(this.x,e.x,t.x),this.y=rt(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=rt(this.x,e,t),this.y=rt(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(rt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(rt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},En=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let c=n[s+0],l=n[s+1],h=n[s+2],p=n[s+3],d=r[a+0],u=r[a+1],x=r[a+2],E=r[a+3];if(p!==E||c!==d||l!==u||h!==x){let g=c*d+l*u+h*x+p*E;g<0&&(d=-d,u=-u,x=-x,E=-E,g=-g);let m=1-o;if(g<.9995){let y=Math.acos(g),A=Math.sin(y);m=Math.sin(m*y)/A,o=Math.sin(o*y)/A,c=c*m+d*o,l=l*m+u*o,h=h*m+x*o,p=p*m+E*o}else{c=c*m+d*o,l=l*m+u*o,h=h*m+x*o,p=p*m+E*o;let y=1/Math.sqrt(c*c+l*l+h*h+p*p);c*=y,l*=y,h*=y,p*=y}}e[t]=c,e[t+1]=l,e[t+2]=h,e[t+3]=p}static multiplyQuaternionsFlat(e,t,n,s,r,a){let o=n[s],c=n[s+1],l=n[s+2],h=n[s+3],p=r[a],d=r[a+1],u=r[a+2],x=r[a+3];return e[t]=o*x+h*p+c*u-l*d,e[t+1]=c*x+h*d+l*p-o*u,e[t+2]=l*x+h*u+o*d-c*p,e[t+3]=h*x-o*p-c*d-l*u,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,c=Math.sin,l=o(n/2),h=o(s/2),p=o(r/2),d=c(n/2),u=c(s/2),x=c(r/2);switch(a){case"XYZ":this._x=d*h*p+l*u*x,this._y=l*u*p-d*h*x,this._z=l*h*x+d*u*p,this._w=l*h*p-d*u*x;break;case"YXZ":this._x=d*h*p+l*u*x,this._y=l*u*p-d*h*x,this._z=l*h*x-d*u*p,this._w=l*h*p+d*u*x;break;case"ZXY":this._x=d*h*p-l*u*x,this._y=l*u*p+d*h*x,this._z=l*h*x+d*u*p,this._w=l*h*p-d*u*x;break;case"ZYX":this._x=d*h*p-l*u*x,this._y=l*u*p+d*h*x,this._z=l*h*x-d*u*p,this._w=l*h*p+d*u*x;break;case"YZX":this._x=d*h*p+l*u*x,this._y=l*u*p+d*h*x,this._z=l*h*x-d*u*p,this._w=l*h*p-d*u*x;break;case"XZY":this._x=d*h*p-l*u*x,this._y=l*u*p-d*h*x,this._z=l*h*x+d*u*p,this._w=l*h*p+d*u*x;break;default:We("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],c=t[9],l=t[2],h=t[6],p=t[10],d=n+o+p;if(d>0){let u=.5/Math.sqrt(d+1);this._w=.25/u,this._x=(h-c)*u,this._y=(r-l)*u,this._z=(a-s)*u}else if(n>o&&n>p){let u=2*Math.sqrt(1+n-o-p);this._w=(h-c)/u,this._x=.25*u,this._y=(s+a)/u,this._z=(r+l)/u}else if(o>p){let u=2*Math.sqrt(1+o-n-p);this._w=(r-l)/u,this._x=(s+a)/u,this._y=.25*u,this._z=(c+h)/u}else{let u=2*Math.sqrt(1+p-n-o);this._w=(a-s)/u,this._x=(r+l)/u,this._y=(c+h)/u,this._z=.25*u}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(rt(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,c=t._y,l=t._z,h=t._w;return this._x=n*h+a*o+s*l-r*c,this._y=s*h+a*c+r*o-n*l,this._z=r*h+a*l+n*c-s*o,this._w=a*h-n*o-s*c-r*l,this._onChangeCallback(),this}slerp(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let c=1-t;if(o<.9995){let l=Math.acos(o),h=Math.sin(l);c=Math.sin(c*l)/h,t=Math.sin(t*l)/h,this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+a*t,this._onChangeCallback()}else this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},U=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(yc.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(yc.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,c=e.w,l=2*(a*s-o*n),h=2*(o*t-r*s),p=2*(r*n-a*t);return this.x=t+c*l+a*p-o*h,this.y=n+c*h+o*l-r*p,this.z=s+c*p+r*h-a*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=rt(this.x,e.x,t.x),this.y=rt(this.y,e.y,t.y),this.z=rt(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=rt(this.x,e,t),this.y=rt(this.y,e,t),this.z=rt(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(rt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,c=t.z;return this.x=s*c-r*o,this.y=r*a-n*c,this.z=n*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Fo.copy(this).projectOnVector(e),this.sub(Fo)}reflect(e){return this.sub(Fo.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(rt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Fo=new U,yc=new En,tt=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,s,r,a,o,c,l){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,c,l)}set(e,t,n,s,r,a,o,c,l){let h=this.elements;return h[0]=e,h[1]=s,h[2]=o,h[3]=t,h[4]=r,h[5]=c,h[6]=n,h[7]=a,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],c=n[6],l=n[1],h=n[4],p=n[7],d=n[2],u=n[5],x=n[8],E=s[0],g=s[3],m=s[6],y=s[1],A=s[4],v=s[7],T=s[2],b=s[5],f=s[8];return r[0]=a*E+o*y+c*T,r[3]=a*g+o*A+c*b,r[6]=a*m+o*v+c*f,r[1]=l*E+h*y+p*T,r[4]=l*g+h*A+p*b,r[7]=l*m+h*v+p*f,r[2]=d*E+u*y+x*T,r[5]=d*g+u*A+x*b,r[8]=d*m+u*v+x*f,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8];return t*a*h-t*o*l-n*r*h+n*o*c+s*r*l-s*a*c}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8],p=h*a-o*l,d=o*c-h*r,u=l*r-a*c,x=t*p+n*d+s*u;if(x===0)return this.set(0,0,0,0,0,0,0,0,0);let E=1/x;return e[0]=p*E,e[1]=(s*l-h*n)*E,e[2]=(o*n-s*a)*E,e[3]=d*E,e[4]=(h*t-s*c)*E,e[5]=(s*r-o*t)*E,e[6]=u*E,e[7]=(n*c-l*t)*E,e[8]=(a*t-n*r)*E,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*a+l*o)+a+e,-s*l,s*c,-s*(-l*a+c*o)+o+t,0,0,1),this}scale(e,t){return ks("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Oo.makeScale(e,t)),this}rotate(e){return ks("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Oo.makeRotation(-e)),this}translate(e,t){return ks("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Oo.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Oo=new tt,bc=new tt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Mc=new tt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function eu(){let i={enabled:!0,workingColorSpace:Gs,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===vt&&(s.r=ri(s.r),s.g=ri(s.g),s.b=ri(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===vt&&(s.r=ls(s.r),s.g=ls(s.g),s.b=ls(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===pi?Vs:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Gs]:{primaries:e,whitePoint:n,transfer:Vs,toXYZ:bc,fromXYZ:Mc,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Mn},outputColorSpaceConfig:{drawingBufferColorSpace:Mn}},[Mn]:{primaries:e,whitePoint:n,transfer:vt,toXYZ:bc,fromXYZ:Mc,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Mn}}}),i}var ht=eu();function ri(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function ls(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var $i,pa=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{$i===void 0&&($i=Xs("canvas")),$i.width=e.width,$i.height=e.height;let s=$i.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=$i}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Xs("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=ri(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(ri(t[n]/255)*255):t[n]=ri(t[n]);return{data:t,width:e.width,height:e.height}}else return We("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},tu=0,ps=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:tu++}),this.uuid=ws(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Bo(s[a].image)):r.push(Bo(s[a]))}else r=Bo(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function Bo(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?pa.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(We("Texture: Unable to serialize Texture."),{})}var nu=0,ko=new U,mn=class i extends kn{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=Pn,s=Pn,r=fn,a=di,o=Vn,c=Rn,l=i.DEFAULT_ANISOTROPY,h=pi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:nu++}),this.uuid=ws(),this.name="",this.source=new ps(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new Ye(0,0),this.repeat=new Ye(1,1),this.center=new Ye(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new tt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(ko).x}get height(){return this.source.getSize(ko).y}get depth(){return this.source.getSize(ko).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){We(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){We(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Tl)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case hs:e.x=e.x-Math.floor(e.x);break;case Pn:e.x=e.x<0?0:1;break;case da:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case hs:e.y=e.y-Math.floor(e.y);break;case Pn:e.y=e.y<0?0:1;break;case da:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};mn.DEFAULT_IMAGE=null;mn.DEFAULT_MAPPING=Tl;mn.DEFAULT_ANISOTROPY=1;var kt=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,s=1){this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,c=e.elements,l=c[0],h=c[4],p=c[8],d=c[1],u=c[5],x=c[9],E=c[2],g=c[6],m=c[10];if(Math.abs(h-d)<.01&&Math.abs(p-E)<.01&&Math.abs(x-g)<.01){if(Math.abs(h+d)<.1&&Math.abs(p+E)<.1&&Math.abs(x+g)<.1&&Math.abs(l+u+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let A=(l+1)/2,v=(u+1)/2,T=(m+1)/2,b=(h+d)/4,f=(p+E)/4,w=(x+g)/4;return A>v&&A>T?A<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(A),s=b/n,r=f/n):v>T?v<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(v),n=b/s,r=w/s):T<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(T),n=f/r,s=w/r),this.set(n,s,r,t),this}let y=Math.sqrt((g-x)*(g-x)+(p-E)*(p-E)+(d-h)*(d-h));return Math.abs(y)<.001&&(y=1),this.x=(g-x)/y,this.y=(p-E)/y,this.z=(d-h)/y,this.w=Math.acos((l+u+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=rt(this.x,e.x,t.x),this.y=rt(this.y,e.y,t.y),this.z=rt(this.z,e.z,t.z),this.w=rt(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=rt(this.x,e,t),this.y=rt(this.y,e,t),this.z=rt(this.z,e,t),this.w=rt(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(rt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},fa=class extends kn{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:fn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new kt(0,0,e,t),this.scissorTest=!1,this.viewport=new kt(0,0,e,t),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new mn({width:e,height:t,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:fn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new ps(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Tn=class extends fa{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Ys=class extends mn{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Qt,this.minFilter=Qt,this.wrapR=Pn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var ma=class extends mn{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Qt,this.minFilter=Qt,this.wrapR=Pn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var Rt=class i{static{this.prototype.isMatrix4=!0}constructor(e,t,n,s,r,a,o,c,l,h,p,d,u,x,E,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,c,l,h,p,d,u,x,E,g)}set(e,t,n,s,r,a,o,c,l,h,p,d,u,x,E,g){let m=this.elements;return m[0]=e,m[4]=t,m[8]=n,m[12]=s,m[1]=r,m[5]=a,m[9]=o,m[13]=c,m[2]=l,m[6]=h,m[10]=p,m[14]=d,m[3]=u,m[7]=x,m[11]=E,m[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,s=1/Zi.setFromMatrixColumn(e,0).length(),r=1/Zi.setFromMatrixColumn(e,1).length(),a=1/Zi.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),c=Math.cos(s),l=Math.sin(s),h=Math.cos(r),p=Math.sin(r);if(e.order==="XYZ"){let d=a*h,u=a*p,x=o*h,E=o*p;t[0]=c*h,t[4]=-c*p,t[8]=l,t[1]=u+x*l,t[5]=d-E*l,t[9]=-o*c,t[2]=E-d*l,t[6]=x+u*l,t[10]=a*c}else if(e.order==="YXZ"){let d=c*h,u=c*p,x=l*h,E=l*p;t[0]=d+E*o,t[4]=x*o-u,t[8]=a*l,t[1]=a*p,t[5]=a*h,t[9]=-o,t[2]=u*o-x,t[6]=E+d*o,t[10]=a*c}else if(e.order==="ZXY"){let d=c*h,u=c*p,x=l*h,E=l*p;t[0]=d-E*o,t[4]=-a*p,t[8]=x+u*o,t[1]=u+x*o,t[5]=a*h,t[9]=E-d*o,t[2]=-a*l,t[6]=o,t[10]=a*c}else if(e.order==="ZYX"){let d=a*h,u=a*p,x=o*h,E=o*p;t[0]=c*h,t[4]=x*l-u,t[8]=d*l+E,t[1]=c*p,t[5]=E*l+d,t[9]=u*l-x,t[2]=-l,t[6]=o*c,t[10]=a*c}else if(e.order==="YZX"){let d=a*c,u=a*l,x=o*c,E=o*l;t[0]=c*h,t[4]=E-d*p,t[8]=x*p+u,t[1]=p,t[5]=a*h,t[9]=-o*h,t[2]=-l*h,t[6]=u*p+x,t[10]=d-E*p}else if(e.order==="XZY"){let d=a*c,u=a*l,x=o*c,E=o*l;t[0]=c*h,t[4]=-p,t[8]=l*h,t[1]=d*p+E,t[5]=a*h,t[9]=u*p-x,t[2]=x*p-u,t[6]=o*h,t[10]=E*p+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(iu,e,su)}lookAt(e,t,n){let s=this.elements;return yn.subVectors(e,t),yn.lengthSq()===0&&(yn.z=1),yn.normalize(),xi.crossVectors(n,yn),xi.lengthSq()===0&&(Math.abs(n.z)===1?yn.x+=1e-4:yn.z+=1e-4,yn.normalize(),xi.crossVectors(n,yn)),xi.normalize(),Rr.crossVectors(yn,xi),s[0]=xi.x,s[4]=Rr.x,s[8]=yn.x,s[1]=xi.y,s[5]=Rr.y,s[9]=yn.y,s[2]=xi.z,s[6]=Rr.z,s[10]=yn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],c=n[8],l=n[12],h=n[1],p=n[5],d=n[9],u=n[13],x=n[2],E=n[6],g=n[10],m=n[14],y=n[3],A=n[7],v=n[11],T=n[15],b=s[0],f=s[4],w=s[8],I=s[12],P=s[1],F=s[5],B=s[9],q=s[13],N=s[2],R=s[6],z=s[10],H=s[14],ie=s[3],Y=s[7],ee=s[11],j=s[15];return r[0]=a*b+o*P+c*N+l*ie,r[4]=a*f+o*F+c*R+l*Y,r[8]=a*w+o*B+c*z+l*ee,r[12]=a*I+o*q+c*H+l*j,r[1]=h*b+p*P+d*N+u*ie,r[5]=h*f+p*F+d*R+u*Y,r[9]=h*w+p*B+d*z+u*ee,r[13]=h*I+p*q+d*H+u*j,r[2]=x*b+E*P+g*N+m*ie,r[6]=x*f+E*F+g*R+m*Y,r[10]=x*w+E*B+g*z+m*ee,r[14]=x*I+E*q+g*H+m*j,r[3]=y*b+A*P+v*N+T*ie,r[7]=y*f+A*F+v*R+T*Y,r[11]=y*w+A*B+v*z+T*ee,r[15]=y*I+A*q+v*H+T*j,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],c=e[9],l=e[13],h=e[2],p=e[6],d=e[10],u=e[14],x=e[3],E=e[7],g=e[11],m=e[15],y=c*u-l*d,A=o*u-l*p,v=o*d-c*p,T=a*u-l*h,b=a*d-c*h,f=a*p-o*h;return t*(E*y-g*A+m*v)-n*(x*y-g*T+m*b)+s*(x*A-E*T+m*f)-r*(x*v-E*b+g*f)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[1],a=e[5],o=e[9],c=e[2],l=e[6],h=e[10];return t*(a*h-o*l)-n*(r*h-o*c)+s*(r*l-a*c)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8],p=e[9],d=e[10],u=e[11],x=e[12],E=e[13],g=e[14],m=e[15],y=t*o-n*a,A=t*c-s*a,v=t*l-r*a,T=n*c-s*o,b=n*l-r*o,f=s*l-r*c,w=h*E-p*x,I=h*g-d*x,P=h*m-u*x,F=p*g-d*E,B=p*m-u*E,q=d*m-u*g,N=y*q-A*B+v*F+T*P-b*I+f*w;if(N===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let R=1/N;return e[0]=(o*q-c*B+l*F)*R,e[1]=(s*B-n*q-r*F)*R,e[2]=(E*f-g*b+m*T)*R,e[3]=(d*b-p*f-u*T)*R,e[4]=(c*P-a*q-l*I)*R,e[5]=(t*q-s*P+r*I)*R,e[6]=(g*v-x*f-m*A)*R,e[7]=(h*f-d*v+u*A)*R,e[8]=(a*B-o*P+l*w)*R,e[9]=(n*P-t*B-r*w)*R,e[10]=(x*b-E*v+m*y)*R,e[11]=(p*v-h*b-u*y)*R,e[12]=(o*I-a*F-c*w)*R,e[13]=(t*F-n*I+s*w)*R,e[14]=(E*A-x*T-g*y)*R,e[15]=(h*T-p*A+d*y)*R,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,c=e.z,l=r*a,h=r*o;return this.set(l*a+n,l*o-s*c,l*c+s*o,0,l*o+s*c,h*o+n,h*c-s*a,0,l*c-s*o,h*c+s*a,r*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,a=t._y,o=t._z,c=t._w,l=r+r,h=a+a,p=o+o,d=r*l,u=r*h,x=r*p,E=a*h,g=a*p,m=o*p,y=c*l,A=c*h,v=c*p,T=n.x,b=n.y,f=n.z;return s[0]=(1-(E+m))*T,s[1]=(u+v)*T,s[2]=(x-A)*T,s[3]=0,s[4]=(u-v)*b,s[5]=(1-(d+m))*b,s[6]=(g+y)*b,s[7]=0,s[8]=(x+A)*f,s[9]=(g-y)*f,s[10]=(1-(d+E))*f,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let a=Zi.set(s[0],s[1],s[2]).length(),o=Zi.set(s[4],s[5],s[6]).length(),c=Zi.set(s[8],s[9],s[10]).length();r<0&&(a=-a),Fn.copy(this);let l=1/a,h=1/o,p=1/c;return Fn.elements[0]*=l,Fn.elements[1]*=l,Fn.elements[2]*=l,Fn.elements[4]*=h,Fn.elements[5]*=h,Fn.elements[6]*=h,Fn.elements[8]*=p,Fn.elements[9]*=p,Fn.elements[10]*=p,t.setFromRotationMatrix(Fn),n.x=a,n.y=o,n.z=c,this}makePerspective(e,t,n,s,r,a,o=Nn,c=!1){let l=this.elements,h=2*r/(t-e),p=2*r/(n-s),d=(t+e)/(t-e),u=(n+s)/(n-s),x,E;if(c)x=r/(a-r),E=a*r/(a-r);else if(o===Nn)x=-(a+r)/(a-r),E=-2*a*r/(a-r);else if(o===Ws)x=-a/(a-r),E=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=h,l[4]=0,l[8]=d,l[12]=0,l[1]=0,l[5]=p,l[9]=u,l[13]=0,l[2]=0,l[6]=0,l[10]=x,l[14]=E,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=Nn,c=!1){let l=this.elements,h=2/(t-e),p=2/(n-s),d=-(t+e)/(t-e),u=-(n+s)/(n-s),x,E;if(c)x=1/(a-r),E=a/(a-r);else if(o===Nn)x=-2/(a-r),E=-(a+r)/(a-r);else if(o===Ws)x=-1/(a-r),E=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=h,l[4]=0,l[8]=0,l[12]=d,l[1]=0,l[5]=p,l[9]=0,l[13]=u,l[2]=0,l[6]=0,l[10]=x,l[14]=E,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Zi=new U,Fn=new Rt,iu=new U(0,0,0),su=new U(1,1,1),xi=new U,Rr=new U,yn=new U,Sc=new Rt,wc=new En,Mi=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],c=s[1],l=s[5],h=s[9],p=s[2],d=s[6],u=s[10];switch(t){case"XYZ":this._y=Math.asin(rt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,u),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,l),this._z=0);break;case"YXZ":this._x=Math.asin(-rt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,u),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-p,r),this._z=0);break;case"ZXY":this._x=Math.asin(rt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-p,u),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-rt(p,-1,1)),Math.abs(p)<.9999999?(this._x=Math.atan2(d,u),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(rt(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-p,r)):(this._x=0,this._y=Math.atan2(o,u));break;case"XZY":this._z=Math.asin(-rt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,l),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,u),this._y=0);break;default:We("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Sc.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Sc,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return wc.setFromEuler(this),this.setFromQuaternion(wc,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Mi.DEFAULT_ORDER="XYZ";var fs=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},ru=0,Ec=new U,Ji=new En,Qn=new Rt,Ir=new U,Ds=new U,au=new U,ou=new En,Tc=new U(1,0,0),Ac=new U(0,1,0),Cc=new U(0,0,1),Rc={type:"added"},lu={type:"removed"},Ki={type:"childadded",child:null},zo={type:"childremoved",child:null},xn=class i extends kn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:ru++}),this.uuid=ws(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new U,t=new Mi,n=new En,s=new U(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Rt},normalMatrix:{value:new tt}}),this.matrix=new Rt,this.matrixWorld=new Rt,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new fs,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Ji.setFromAxisAngle(e,t),this.quaternion.multiply(Ji),this}rotateOnWorldAxis(e,t){return Ji.setFromAxisAngle(e,t),this.quaternion.premultiply(Ji),this}rotateX(e){return this.rotateOnAxis(Tc,e)}rotateY(e){return this.rotateOnAxis(Ac,e)}rotateZ(e){return this.rotateOnAxis(Cc,e)}translateOnAxis(e,t){return Ec.copy(e).applyQuaternion(this.quaternion),this.position.add(Ec.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Tc,e)}translateY(e){return this.translateOnAxis(Ac,e)}translateZ(e){return this.translateOnAxis(Cc,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Qn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Ir.copy(e):Ir.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Ds.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Qn.lookAt(Ds,Ir,this.up):Qn.lookAt(Ir,Ds,this.up),this.quaternion.setFromRotationMatrix(Qn),s&&(Qn.extractRotation(s.matrixWorld),Ji.setFromRotationMatrix(Qn),this.quaternion.premultiply(Ji.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(Ke("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Rc),Ki.child=e,this.dispatchEvent(Ki),Ki.child=null):Ke("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(lu),zo.child=e,this.dispatchEvent(zo),zo.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Qn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Qn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Qn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Rc),Ki.child=e,this.dispatchEvent(Ki),Ki.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ds,e,au),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ds,ou,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*s,r[13]+=n-r[1]*t-r[5]*n-r[9]*s,r[14]+=s-r[2]*t-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let p=c[l];r(e.shapes,p)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(r(e.materials,this.material[c]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];s.animations.push(r(e.animations,c))}}if(t){let o=a(e.geometries),c=a(e.materials),l=a(e.textures),h=a(e.images),p=a(e.shapes),d=a(e.skeletons),u=a(e.animations),x=a(e.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),p.length>0&&(n.shapes=p),d.length>0&&(n.skeletons=d),u.length>0&&(n.animations=u),x.length>0&&(n.nodes=x)}return n.object=s,n;function a(o){let c=[];for(let l in o){let h=o[l];delete h.metadata,c.push(h)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};xn.DEFAULT_UP=new U(0,1,0);xn.DEFAULT_MATRIX_AUTO_UPDATE=!0;xn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var rn=class extends xn{constructor(){super(),this.isGroup=!0,this.type="Group"}},cu={type:"move"},ms=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new rn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new rn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new U,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new U),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new rn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new U,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new U,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null,o=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){a=!0;for(let E of e.hand.values()){let g=t.getJointPose(E,n),m=this._getHandJoint(l,E);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.quaternion,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}let h=l.joints["index-finger-tip"],p=l.joints["thumb-tip"],d=h.position.distanceTo(p.position),u=.02,x=.005;l.inputState.pinching&&d>u+x?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&d<=u-x&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.quaternion,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(cu)))}return o!==null&&(o.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new rn;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Lh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},_i={h:0,s:0,l:0},Pr={h:0,s:0,l:0};function Ho(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var ut=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Mn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,ht.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=ht.workingColorSpace){return this.r=e,this.g=t,this.b=n,ht.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=ht.workingColorSpace){if(e=zl(e,1),t=rt(t,0,1),n=rt(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=Ho(a,r,e+1/3),this.g=Ho(a,r,e),this.b=Ho(a,r,e-1/3)}return ht.colorSpaceToWorking(this,s),this}setStyle(e,t=Mn){function n(r){r!==void 0&&parseFloat(r)<1&&We("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:We("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);We("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Mn){let n=Lh[e.toLowerCase()];return n!==void 0?this.setHex(n,t):We("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=ri(e.r),this.g=ri(e.g),this.b=ri(e.b),this}copyLinearToSRGB(e){return this.r=ls(e.r),this.g=ls(e.g),this.b=ls(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Mn){return ht.workingToColorSpace(cn.copy(this),e),Math.round(rt(cn.r*255,0,255))*65536+Math.round(rt(cn.g*255,0,255))*256+Math.round(rt(cn.b*255,0,255))}getHexString(e=Mn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=ht.workingColorSpace){ht.workingToColorSpace(cn.copy(this),t);let n=cn.r,s=cn.g,r=cn.b,a=Math.max(n,s,r),o=Math.min(n,s,r),c,l,h=(o+a)/2;if(o===a)c=0,l=0;else{let p=a-o;switch(l=h<=.5?p/(a+o):p/(2-a-o),a){case n:c=(s-r)/p+(s<r?6:0);break;case s:c=(r-n)/p+2;break;case r:c=(n-s)/p+4;break}c/=6}return e.h=c,e.s=l,e.l=h,e}getRGB(e,t=ht.workingColorSpace){return ht.workingToColorSpace(cn.copy(this),t),e.r=cn.r,e.g=cn.g,e.b=cn.b,e}getStyle(e=Mn){ht.workingToColorSpace(cn.copy(this),e);let t=cn.r,n=cn.g,s=cn.b;return e!==Mn?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(_i),this.setHSL(_i.h+e,_i.s+t,_i.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(_i),e.getHSL(Pr);let n=zs(_i.h,Pr.h,t),s=zs(_i.s,Pr.s,t),r=zs(_i.l,Pr.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},cn=new ut;ut.NAMES=Lh;var qs=class extends xn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Mi,this.environmentIntensity=1,this.environmentRotation=new Mi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},On=new U,ei=new U,Go=new U,ti=new U,ji=new U,Qi=new U,Ic=new U,Vo=new U,Wo=new U,Xo=new U,Yo=new kt,qo=new kt,$o=new kt,si=class i{constructor(e=new U,t=new U,n=new U){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),On.subVectors(e,t),s.cross(On);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){On.subVectors(s,t),ei.subVectors(n,t),Go.subVectors(e,t);let a=On.dot(On),o=On.dot(ei),c=On.dot(Go),l=ei.dot(ei),h=ei.dot(Go),p=a*l-o*o;if(p===0)return r.set(0,0,0),null;let d=1/p,u=(l*c-o*h)*d,x=(a*h-o*c)*d;return r.set(1-u-x,x,u)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,ti)===null?!1:ti.x>=0&&ti.y>=0&&ti.x+ti.y<=1}static getInterpolation(e,t,n,s,r,a,o,c){return this.getBarycoord(e,t,n,s,ti)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,ti.x),c.addScaledVector(a,ti.y),c.addScaledVector(o,ti.z),c)}static getInterpolatedAttribute(e,t,n,s,r,a){return Yo.setScalar(0),qo.setScalar(0),$o.setScalar(0),Yo.fromBufferAttribute(e,t),qo.fromBufferAttribute(e,n),$o.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(Yo,r.x),a.addScaledVector(qo,r.y),a.addScaledVector($o,r.z),a}static isFrontFacing(e,t,n,s){return On.subVectors(n,t),ei.subVectors(e,t),On.cross(ei).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return On.subVectors(this.c,this.b),ei.subVectors(this.a,this.b),On.cross(ei).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,a,o;ji.subVectors(s,n),Qi.subVectors(r,n),Vo.subVectors(e,n);let c=ji.dot(Vo),l=Qi.dot(Vo);if(c<=0&&l<=0)return t.copy(n);Wo.subVectors(e,s);let h=ji.dot(Wo),p=Qi.dot(Wo);if(h>=0&&p<=h)return t.copy(s);let d=c*p-h*l;if(d<=0&&c>=0&&h<=0&&c-h>0)return a=c/(c-h),t.copy(n).addScaledVector(ji,a);Xo.subVectors(e,r);let u=ji.dot(Xo),x=Qi.dot(Xo);if(x>=0&&u<=x)return t.copy(r);let E=u*l-c*x;if(E<=0&&l>=0&&x<=0)return o=l/(l-x),t.copy(n).addScaledVector(Qi,o);let g=h*x-u*p;if(g<=0&&p-h>=0&&u-x>=0)return Ic.subVectors(r,s),o=(p-h)/(p-h+(u-x)),t.copy(s).addScaledVector(Ic,o);let m=1/(g+E+d);return a=E*m,o=d*m,t.copy(n).addScaledVector(ji,a).addScaledVector(Qi,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Si=class{constructor(e=new U(1/0,1/0,1/0),t=new U(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Bn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Bn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Bn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Bn):Bn.fromBufferAttribute(r,a),Bn.applyMatrix4(e.matrixWorld),this.expandByPoint(Bn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Nr.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Nr.copy(n.boundingBox)),Nr.applyMatrix4(e.matrixWorld),this.union(Nr)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Bn),Bn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Us),Lr.subVectors(this.max,Us),es.subVectors(e.a,Us),ts.subVectors(e.b,Us),ns.subVectors(e.c,Us),vi.subVectors(ts,es),yi.subVectors(ns,ts),Fi.subVectors(es,ns);let t=[0,-vi.z,vi.y,0,-yi.z,yi.y,0,-Fi.z,Fi.y,vi.z,0,-vi.x,yi.z,0,-yi.x,Fi.z,0,-Fi.x,-vi.y,vi.x,0,-yi.y,yi.x,0,-Fi.y,Fi.x,0];return!Zo(t,es,ts,ns,Lr)||(t=[1,0,0,0,1,0,0,0,1],!Zo(t,es,ts,ns,Lr))?!1:(Dr.crossVectors(vi,yi),t=[Dr.x,Dr.y,Dr.z],Zo(t,es,ts,ns,Lr))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Bn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Bn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(ni[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),ni[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),ni[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),ni[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),ni[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),ni[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),ni[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),ni[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(ni),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},ni=[new U,new U,new U,new U,new U,new U,new U,new U],Bn=new U,Nr=new Si,es=new U,ts=new U,ns=new U,vi=new U,yi=new U,Fi=new U,Us=new U,Lr=new U,Dr=new U,Oi=new U;function Zo(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){Oi.fromArray(i,r);let o=s.x*Math.abs(Oi.x)+s.y*Math.abs(Oi.y)+s.z*Math.abs(Oi.z),c=e.dot(Oi),l=t.dot(Oi),h=n.dot(Oi);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>o)return!1}return!0}var Wt=new U,Ur=new Ye,hu=0,wn=class extends kn{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:hu++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Th,this.updateRanges=[],this.gpuType=Hn,this.version=0,this._normalizationScale=e!==void 0?Gl(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Ur.fromBufferAttribute(this,t),Ur.applyMatrix3(e),this.setXY(t,Ur.x,Ur.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Wt.fromBufferAttribute(this,t),Wt.applyMatrix3(e),this.setXYZ(t,Wt.x,Wt.y,Wt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Wt.fromBufferAttribute(this,t),Wt.applyMatrix4(e),this.setXYZ(t,Wt.x,Wt.y,Wt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Wt.fromBufferAttribute(this,t),Wt.applyNormalMatrix(e),this.setXYZ(t,Wt.x,Wt.y,Wt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Wt.fromBufferAttribute(this,t),Wt.transformDirection(e),this.setXYZ(t,Wt.x,Wt.y,Wt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Ph(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Nh(e,this.array)}};var $s=class extends wn{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var Zs=class extends wn{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var At=class extends wn{constructor(e,t,n){super(new Float32Array(e),t,n)}},du=new Si,Fs=new U,Jo=new U,wi=class{constructor(e=new U,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):du.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Fs.subVectors(e,this.center);let t=Fs.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Fs,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Jo.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Fs.copy(e.center).add(Jo)),this.expandByPoint(Fs.copy(e.center).sub(Jo))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},uu=0,In=new Rt,Ko=new xn,is=new U,bn=new Si,Os=new Si,jt=new U,St=class i extends kn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:uu++}),this.uuid=ws(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Od(e)?Zs:$s)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new tt().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return In.makeRotationFromQuaternion(e),this.applyMatrix4(In),this}rotateX(e){return In.makeRotationX(e),this.applyMatrix4(In),this}rotateY(e){return In.makeRotationY(e),this.applyMatrix4(In),this}rotateZ(e){return In.makeRotationZ(e),this.applyMatrix4(In),this}translate(e,t,n){return In.makeTranslation(e,t,n),this.applyMatrix4(In),this}scale(e,t,n){return In.makeScale(e,t,n),this.applyMatrix4(In),this}lookAt(e){return Ko.lookAt(e),Ko.updateMatrix(),this.applyMatrix4(Ko.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(is).negate(),this.translate(is.x,is.y,is.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new At(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&We("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Si);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Ke("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new U(-1/0,-1/0,-1/0),new U(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];bn.setFromBufferAttribute(r),this.morphTargetsRelative?(jt.addVectors(this.boundingBox.min,bn.min),this.boundingBox.expandByPoint(jt),jt.addVectors(this.boundingBox.max,bn.max),this.boundingBox.expandByPoint(jt)):(this.boundingBox.expandByPoint(bn.min),this.boundingBox.expandByPoint(bn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Ke('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new wi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Ke("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new U,1/0);return}if(e){let n=this.boundingSphere.center;if(bn.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];Os.setFromBufferAttribute(o),this.morphTargetsRelative?(jt.addVectors(bn.min,Os.min),bn.expandByPoint(jt),jt.addVectors(bn.max,Os.max),bn.expandByPoint(jt)):(bn.expandByPoint(Os.min),bn.expandByPoint(Os.max))}bn.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)jt.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(jt));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],c=this.morphTargetsRelative;for(let l=0,h=o.count;l<h;l++)jt.fromBufferAttribute(o,l),c&&(is.fromBufferAttribute(e,l),jt.add(is)),s=Math.max(s,n.distanceToSquared(jt))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Ke('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){Ke("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new wn(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],c=[],l=new Uint8Array(n.count);for(let I=0;I<n.count;I++)o[I]=new U,c[I]=new U;let h=new U,p=new U,d=new U,u=new Ye,x=new Ye,E=new Ye,g=new U,m=new U;function y(I,P,F){l[I]=l[P]=l[F]=1,h.fromBufferAttribute(n,I),p.fromBufferAttribute(n,P),d.fromBufferAttribute(n,F),u.fromBufferAttribute(r,I),x.fromBufferAttribute(r,P),E.fromBufferAttribute(r,F),p.sub(h),d.sub(h),x.sub(u),E.sub(u);let B=1/(x.x*E.y-E.x*x.y);isFinite(B)&&(g.copy(p).multiplyScalar(E.y).addScaledVector(d,-x.y).multiplyScalar(B),m.copy(d).multiplyScalar(x.x).addScaledVector(p,-E.x).multiplyScalar(B),o[I].add(g),o[P].add(g),o[F].add(g),c[I].add(m),c[P].add(m),c[F].add(m))}let A=this.groups;A.length===0&&(A=[{start:0,count:e.count}]);for(let I=0,P=A.length;I<P;++I){let F=A[I],B=F.start,q=F.count;for(let N=B,R=B+q;N<R;N+=3)y(e.getX(N+0),e.getX(N+1),e.getX(N+2))}let v=new U,T=new U,b=new U,f=new U;function w(I){b.fromBufferAttribute(s,I),f.copy(b);let P=o[I];v.copy(P),v.sub(b.multiplyScalar(b.dot(P))).normalize(),T.crossVectors(f,P);let B=T.dot(c[I])<0?-1:1;a.setXYZW(I,v.x,v.y,v.z,B)}for(let I=0,P=n.count;I<P;++I)l[I]&&w(I);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new wn(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,u=n.count;d<u;d++)n.setXYZ(d,0,0,0);let s=new U,r=new U,a=new U,o=new U,c=new U,l=new U,h=new U,p=new U;if(e)for(let d=0,u=e.count;d<u;d+=3){let x=e.getX(d+0),E=e.getX(d+1),g=e.getX(d+2);s.fromBufferAttribute(t,x),r.fromBufferAttribute(t,E),a.fromBufferAttribute(t,g),h.subVectors(a,r),p.subVectors(s,r),h.cross(p),o.fromBufferAttribute(n,x),c.fromBufferAttribute(n,E),l.fromBufferAttribute(n,g),o.add(h),c.add(h),l.add(h),n.setXYZ(x,o.x,o.y,o.z),n.setXYZ(E,c.x,c.y,c.z),n.setXYZ(g,l.x,l.y,l.z)}else for(let d=0,u=t.count;d<u;d+=3)s.fromBufferAttribute(t,d+0),r.fromBufferAttribute(t,d+1),a.fromBufferAttribute(t,d+2),h.subVectors(a,r),p.subVectors(s,r),h.cross(p),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)jt.fromBufferAttribute(e,t),jt.normalize(),e.setXYZ(t,jt.x,jt.y,jt.z)}toNonIndexed(){function e(o,c){let l=o.array,h=o.itemSize,p=o.normalized,d=new l.constructor(c.length*h),u=0,x=0;for(let E=0,g=c.length;E<g;E++){o.isInterleavedBufferAttribute?u=c[E]*o.data.stride+o.offset:u=c[E]*h;for(let m=0;m<h;m++)d[x++]=l[u++]}return new wn(d,h,p)}if(this.index===null)return We("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let o in s){let c=s[o],l=e(c,n);t.setAttribute(o,l)}let r=this.morphAttributes;for(let o in r){let c=[],l=r[o];for(let h=0,p=l.length;h<p;h++){let d=l[h],u=e(d,n);c.push(u)}t.morphAttributes[o]=c}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,c=a.length;o<c;o++){let l=a[o];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let l=n[c];e.data.attributes[c]=l.toJSON(e.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let p=0,d=l.length;p<d;p++){let u=l[p];h.push(u.toJSON(e.data))}h.length>0&&(s[c]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let l in s){let h=s[l];this.setAttribute(l,h.clone(t))}let r=e.morphAttributes;for(let l in r){let h=[],p=r[l];for(let d=0,u=p.length;d<u;d++)h.push(p[d].clone(t));this.morphAttributes[l]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let l=0,h=a.length;l<h;l++){let p=a[l];this.addGroup(p.start,p.count,p.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var jo=new U,pu=new U,fu=new tt,Sn=class{constructor(e=new U(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=jo.subVectors(n,t).cross(pu.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let s=e.delta(jo),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(s,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||fu.getNormalMatrix(e),s=this.coplanarPoint(jo).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},mu=0,oi=class extends kn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:mu++}),this.uuid=ws(),this.name="",this.type="Material",this.blending=bs,this.side=qn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=gl,this.blendDst=xl,this.blendEquation=Gi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ut(0,0,0),this.blendAlpha=0,this.depthFunc=cs,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=yh,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ia,this.stencilZFail=ia,this.stencilZPass=ia,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){We(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){We(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let c=r[o];delete c.metadata,a.push(c)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new ut().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new Sn().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Ye().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Ye().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}};var ii=new U,Qo=new U,Fr=new U,Or=new U,li=class{constructor(e=new U,t=new U(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,ii)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=ii.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(ii.copy(this.origin).addScaledVector(this.direction,t),ii.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Qo.copy(e).add(t).multiplyScalar(.5),Fr.copy(t).sub(e).normalize(),Or.copy(this.origin).sub(Qo);let r=e.distanceTo(t)*.5,a=-this.direction.dot(Fr),o=Or.dot(this.direction),c=-Or.dot(Fr),l=Or.lengthSq(),h=Math.abs(1-a*a),p,d,u,x;if(h>0)if(p=a*c-o,d=a*o-c,x=r*h,p>=0)if(d>=-x)if(d<=x){let E=1/h;p*=E,d*=E,u=p*(p+a*d+2*o)+d*(a*p+d+2*c)+l}else d=r,p=Math.max(0,-(a*d+o)),u=-p*p+d*(d+2*c)+l;else d=-r,p=Math.max(0,-(a*d+o)),u=-p*p+d*(d+2*c)+l;else d<=-x?(p=Math.max(0,-(-a*r+o)),d=p>0?-r:Math.min(Math.max(-r,-c),r),u=-p*p+d*(d+2*c)+l):d<=x?(p=0,d=Math.min(Math.max(-r,-c),r),u=d*(d+2*c)+l):(p=Math.max(0,-(a*r+o)),d=p>0?r:Math.min(Math.max(-r,-c),r),u=-p*p+d*(d+2*c)+l);else d=a>0?-r:r,p=Math.max(0,-(a*d+o)),u=-p*p+d*(d+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,p),s&&s.copy(Qo).addScaledVector(Fr,d),u}intersectSphere(e,t){if(e.radius<0)return null;ii.subVectors(e.center,this.origin);let n=ii.dot(this.direction),s=ii.dot(ii)-n*n,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,c=n+a;return c<0?null:o<0?this.at(c,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,c,l=1/this.direction.x,h=1/this.direction.y,p=1/this.direction.z,d=this.origin;return l>=0?(n=(e.min.x-d.x)*l,s=(e.max.x-d.x)*l):(n=(e.max.x-d.x)*l,s=(e.min.x-d.x)*l),h>=0?(r=(e.min.y-d.y)*h,a=(e.max.y-d.y)*h):(r=(e.max.y-d.y)*h,a=(e.min.y-d.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),p>=0?(o=(e.min.z-d.z)*p,c=(e.max.z-d.z)*p):(o=(e.max.z-d.z)*p,c=(e.min.z-d.z)*p),n>c||o>s)||((o>n||n!==n)&&(n=o),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,ii)!==null}intersectTriangle(e,t,n,s,r){let a=this.origin,o=this.direction,c=o.x,l=o.y,h=o.z,p=e.x-a.x,d=e.y-a.y,u=e.z-a.z,x=t.x-a.x,E=t.y-a.y,g=t.z-a.z,m=n.x-a.x,y=n.y-a.y,A=n.z-a.z,v=Math.abs(c),T=Math.abs(l),b=Math.abs(h),f,w,I,P,F,B,q,N,R,z,H,ie;if(v>=T&&v>=b?(I=c,B=p,R=x,ie=m,c>=0?(f=l,w=h,P=d,F=u,q=E,N=g,z=y,H=A):(f=h,w=l,P=u,F=d,q=g,N=E,z=A,H=y)):T>=b?(I=l,B=d,R=E,ie=y,l>=0?(f=h,w=c,P=u,F=p,q=g,N=x,z=A,H=m):(f=c,w=h,P=p,F=u,q=x,N=g,z=m,H=A)):(I=h,B=u,R=g,ie=A,h>=0?(f=c,w=l,P=p,F=d,q=x,N=E,z=m,H=y):(f=l,w=c,P=d,F=p,q=E,N=x,z=y,H=m)),I===0)return null;let Y=f/I,ee=w/I,j=1/I,Te=P-Y*B,Fe=F-ee*B,K=q-Y*R,ae=N-ee*R,we=z-Y*ie,ge=H-ee*ie,re=we*ae-ge*K,he=Te*ge-Fe*we,$e=K*Fe-ae*Te;if(s){if(re<0||he<0||$e<0)return null}else if((re<0||he<0||$e<0)&&(re>0||he>0||$e>0))return null;let ke=re+he+$e;if(ke===0)return null;let it=j*(re*B+he*R+$e*ie);return(ke>0?it<0:it>0)?null:this.at(it/ke,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Ei=class extends oi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new ut(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Mi,this.combine=_l,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Pc=new Rt,Bi=new li,Br=new wi,Nc=new U,kr=new U,zr=new U,Hr=new U,el=new U,Gr=new U,Lc=new U,Vr=new U,_n=class extends xn{constructor(e=new St,t=new Ei){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let o=this.morphTargetInfluences;if(r&&o){Gr.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let h=o[c],p=r[c];h!==0&&(el.fromBufferAttribute(p,e),a?Gr.addScaledVector(el,h):Gr.addScaledVector(el.sub(t),h))}t.add(Gr)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Br.copy(n.boundingSphere),Br.applyMatrix4(r),Bi.copy(e.ray).recast(e.near),!(Br.containsPoint(Bi.origin)===!1&&(Bi.intersectSphere(Br,Nc)===null||Bi.origin.distanceToSquared(Nc)>(e.far-e.near)**2))&&(Pc.copy(r).invert(),Bi.copy(e.ray).applyMatrix4(Pc),!(n.boundingBox!==null&&Bi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Bi)))}_computeIntersections(e,t,n){let s,r=this.geometry,a=this.material,o=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,p=r.attributes.normal,d=r.groups,u=r.drawRange;if(o!==null)if(Array.isArray(a))for(let x=0,E=d.length;x<E;x++){let g=d[x],m=a[g.materialIndex],y=Math.max(g.start,u.start),A=Math.min(o.count,Math.min(g.start+g.count,u.start+u.count));for(let v=y,T=A;v<T;v+=3){let b=o.getX(v),f=o.getX(v+1),w=o.getX(v+2);s=Wr(this,m,e,n,l,h,p,b,f,w),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let x=Math.max(0,u.start),E=Math.min(o.count,u.start+u.count);for(let g=x,m=E;g<m;g+=3){let y=o.getX(g),A=o.getX(g+1),v=o.getX(g+2);s=Wr(this,a,e,n,l,h,p,y,A,v),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(a))for(let x=0,E=d.length;x<E;x++){let g=d[x],m=a[g.materialIndex],y=Math.max(g.start,u.start),A=Math.min(c.count,Math.min(g.start+g.count,u.start+u.count));for(let v=y,T=A;v<T;v+=3){let b=v,f=v+1,w=v+2;s=Wr(this,m,e,n,l,h,p,b,f,w),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let x=Math.max(0,u.start),E=Math.min(c.count,u.start+u.count);for(let g=x,m=E;g<m;g+=3){let y=g,A=g+1,v=g+2;s=Wr(this,a,e,n,l,h,p,y,A,v),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}}};function gu(i,e,t,n,s,r,a,o){let c;if(e.side===gn?c=n.intersectTriangle(a,r,s,!0,o):c=n.intersectTriangle(s,r,a,e.side===qn,o),c===null)return null;Vr.copy(o),Vr.applyMatrix4(i.matrixWorld);let l=t.ray.origin.distanceTo(Vr);return l<t.near||l>t.far?null:{distance:l,point:Vr.clone(),object:i}}function Wr(i,e,t,n,s,r,a,o,c,l){i.getVertexPosition(o,kr),i.getVertexPosition(c,zr),i.getVertexPosition(l,Hr);let h=gu(i,e,t,n,kr,zr,Hr,Lc);if(h){let p=new U;si.getBarycoord(Lc,kr,zr,Hr,p),s&&(h.uv=si.getInterpolatedAttribute(s,o,c,l,p,new Ye)),r&&(h.uv1=si.getInterpolatedAttribute(r,o,c,l,p,new Ye)),a&&(h.normal=si.getInterpolatedAttribute(a,o,c,l,p,new U),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let d={a:o,b:c,c:l,normal:new U,materialIndex:0};si.getNormal(kr,zr,Hr,d.normal),h.face=d,h.barycoord=p}return h}var ga=class extends mn{constructor(e=null,t=1,n=1,s,r,a,o,c,l=Qt,h=Qt,p,d){super(null,a,o,c,l,h,s,r,p,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var ki=new wi,xu=new Ye(.5,.5),Xr=new U,zi=class{constructor(e=new Sn,t=new Sn,n=new Sn,s=new Sn,r=new Sn,a=new Sn){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Nn,n=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],c=r[2],l=r[3],h=r[4],p=r[5],d=r[6],u=r[7],x=r[8],E=r[9],g=r[10],m=r[11],y=r[12],A=r[13],v=r[14],T=r[15];if(s[0].setComponents(l-a,u-h,m-x,T-y).normalize(),s[1].setComponents(l+a,u+h,m+x,T+y).normalize(),s[2].setComponents(l+o,u+p,m+E,T+A).normalize(),s[3].setComponents(l-o,u-p,m-E,T-A).normalize(),n)s[4].setComponents(c,d,g,v).normalize(),s[5].setComponents(l-c,u-d,m-g,T-v).normalize();else if(s[4].setComponents(l-c,u-d,m-g,T-v).normalize(),t===Nn)s[5].setComponents(l+c,u+d,m+g,T+v).normalize();else if(t===Ws)s[5].setComponents(c,d,g,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),ki.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),ki.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(ki)}intersectsSprite(e){ki.center.set(0,0,0);let t=xu.distanceTo(e.center);return ki.radius=.7071067811865476+t,ki.applyMatrix4(e.matrixWorld),this.intersectsSphere(ki)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(Xr.x=s.normal.x>0?e.max.x:e.min.x,Xr.y=s.normal.y>0?e.max.y:e.min.y,Xr.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Xr)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Dc=new Rt,xa=class i{constructor(){this.coordinateSystem=Nn,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let s=0;s<t.length;s++){let r=t[s];Dc.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new zi),n[s].setFromProjectionMatrix(Dc,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new zi),t[s].copy(n[s]);return this._count=e._count,this}clone(){return new i().copy(this)}};var Gt=class extends oi{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new ut(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},_a=new U,va=new U,Uc=new Rt,Bs=new li,Yr=new wi,tl=new U,Fc=new U,An=class extends xn{constructor(e=new St,t=new Gt){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)_a.fromBufferAttribute(t,s-1),va.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=_a.distanceTo(va);e.setAttribute("lineDistance",new At(n,1))}else We("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Yr.copy(n.boundingSphere),Yr.applyMatrix4(s),Yr.radius+=r,e.ray.intersectsSphere(Yr)===!1)return;Uc.copy(s).invert(),Bs.copy(e.ray).applyMatrix4(Uc);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=this.isLineSegments?2:1,h=n.index,d=n.attributes.position;if(h!==null){let u=Math.max(0,a.start),x=Math.min(h.count,a.start+a.count);for(let E=u,g=x-1;E<g;E+=l){let m=h.getX(E),y=h.getX(E+1),A=qr(this,e,Bs,c,m,y,E);A&&t.push(A)}if(this.isLineLoop){let E=h.getX(x-1),g=h.getX(u),m=qr(this,e,Bs,c,E,g,x-1);m&&t.push(m)}}else{let u=Math.max(0,a.start),x=Math.min(d.count,a.start+a.count);for(let E=u,g=x-1;E<g;E+=l){let m=qr(this,e,Bs,c,E,E+1,E);m&&t.push(m)}if(this.isLineLoop){let E=qr(this,e,Bs,c,x-1,u,x-1);E&&t.push(E)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function qr(i,e,t,n,s,r,a){let o=i.geometry.attributes.position;if(_a.fromBufferAttribute(o,s),va.fromBufferAttribute(o,r),t.distanceSqToSegment(_a,va,tl,Fc)>n)return;tl.applyMatrix4(i.matrixWorld);let l=e.ray.origin.distanceTo(tl);if(!(l<e.near||l>e.far))return{distance:l,point:Fc.clone().applyMatrix4(i.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:i}}var Oc=new U,Bc=new U,ci=class extends An{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)Oc.fromBufferAttribute(t,s),Bc.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+Oc.distanceTo(Bc);e.setAttribute("lineDistance",new At(n,1))}else We("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var gs=class extends oi{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new ut(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},kc=new Rt,ll=new li,$r=new wi,Zr=new U,Js=class extends xn{constructor(e=new St,t=new gs){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),$r.copy(n.boundingSphere),$r.applyMatrix4(s),$r.radius+=r,e.ray.intersectsSphere($r)===!1)return;kc.copy(s).invert(),ll.copy(e.ray).applyMatrix4(kc);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=n.index,p=n.attributes.position;if(l!==null){let d=Math.max(0,a.start),u=Math.min(l.count,a.start+a.count);for(let x=d,E=u;x<E;x++){let g=l.getX(x);Zr.fromBufferAttribute(p,g),zc(Zr,g,c,s,e,t,this)}}else{let d=Math.max(0,a.start),u=Math.min(p.count,a.start+a.count);for(let x=d,E=u;x<E;x++)Zr.fromBufferAttribute(p,x),zc(Zr,x,c,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function zc(i,e,t,n,s,r,a){let o=ll.distanceSqToPoint(i);if(o<t){let c=new U;ll.closestPointToPoint(i,c),c.applyMatrix4(n);let l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(o),point:c,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var Ks=class extends mn{constructor(e=[],t=Vi,n,s,r,a,o,c,l,h){super(e,t,n,s,r,a,o,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},js=class extends mn{constructor(e,t,n,s,r,a,o,c,l){super(e,t,n,s,r,a,o,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}};var hi=class extends mn{constructor(e,t,n=zn,s,r,a,o=Qt,c=Qt,l,h=ai,p=1){if(h!==ai&&h!==ui)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:e,height:t,depth:p};super(d,s,r,a,o,c,h,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new ps(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Qs=class extends hi{constructor(e,t=zn,n=Vi,s,r,a=Qt,o=Qt,c,l=ai){let h={width:e,height:e,depth:1},p=[h,h,h,h,h,h];super(e,e,t,n,s,r,a,o,c,l),this.image=p,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},er=class extends mn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Ti=class i extends St{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let c=[],l=[],h=[],p=[],d=0,u=0;x("z","y","x",-1,-1,n,t,e,a,r,0),x("z","y","x",1,-1,n,t,-e,a,r,1),x("x","z","y",1,1,e,n,t,s,a,2),x("x","z","y",1,-1,e,n,-t,s,a,3),x("x","y","z",1,-1,e,t,n,s,r,4),x("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new At(l,3)),this.setAttribute("normal",new At(h,3)),this.setAttribute("uv",new At(p,2));function x(E,g,m,y,A,v,T,b,f,w,I){let P=v/f,F=T/w,B=v/2,q=T/2,N=b/2,R=f+1,z=w+1,H=0,ie=0,Y=new U;for(let ee=0;ee<z;ee++){let j=ee*F-q;for(let Te=0;Te<R;Te++){let Fe=Te*P-B;Y[E]=Fe*y,Y[g]=j*A,Y[m]=N,l.push(Y.x,Y.y,Y.z),Y[E]=0,Y[g]=0,Y[m]=b>0?1:-1,h.push(Y.x,Y.y,Y.z),p.push(Te/f),p.push(1-ee/w),H+=1}}for(let ee=0;ee<w;ee++)for(let j=0;j<f;j++){let Te=d+j+R*ee,Fe=d+j+R*(ee+1),K=d+(j+1)+R*(ee+1),ae=d+(j+1)+R*ee;c.push(Te,Fe,ae),c.push(Fe,K,ae),ie+=6}o.addGroup(u,ie,I),u+=ie,d+=H}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var tr=class i extends St{constructor(e=1,t=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:s},t=Math.max(3,t);let r=[],a=[],o=[],c=[],l=new U,h=new Ye;a.push(0,0,0),o.push(0,0,1),c.push(.5,.5);for(let p=0,d=3;p<=t;p++,d+=3){let u=n+p/t*s;l.x=e*Math.cos(u),l.y=e*Math.sin(u),a.push(l.x,l.y,l.z),o.push(0,0,1),h.x=(a[d]/e+1)/2,h.y=(a[d+1]/e+1)/2,c.push(h.x,h.y)}for(let p=1;p<=t;p++)r.push(p,p+1,0);this.setIndex(r),this.setAttribute("position",new At(a,3)),this.setAttribute("normal",new At(o,3)),this.setAttribute("uv",new At(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.segments,e.thetaStart,e.thetaLength)}},nr=class i extends St{constructor(e=1,t=1,n=1,s=32,r=1,a=!1,o=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:c};let l=this;s=Math.floor(s),r=Math.floor(r);let h=[],p=[],d=[],u=[],x=0,E=[],g=n/2,m=0;y(),a===!1&&(e>0&&A(!0),t>0&&A(!1)),this.setIndex(h),this.setAttribute("position",new At(p,3)),this.setAttribute("normal",new At(d,3)),this.setAttribute("uv",new At(u,2));function y(){let v=new U,T=new U,b=0,f=(t-e)/n;for(let w=0;w<=r;w++){let I=[],P=w/r,F=P*(t-e)+e;for(let B=0;B<=s;B++){let q=B/s,N=q*c+o,R=Math.sin(N),z=Math.cos(N);T.x=F*R,T.y=-P*n+g,T.z=F*z,p.push(T.x,T.y,T.z),v.set(R,f,z).normalize(),d.push(v.x,v.y,v.z),u.push(q,1-P),I.push(x++)}E.push(I)}for(let w=0;w<s;w++)for(let I=0;I<r;I++){let P=E[I][w],F=E[I+1][w],B=E[I+1][w+1],q=E[I][w+1];(e>0||I!==0)&&(h.push(P,F,q),b+=3),(t>0||I!==r-1)&&(h.push(F,B,q),b+=3)}l.addGroup(m,b,0),m+=b}function A(v){let T=x,b=new Ye,f=new U,w=0,I=v===!0?e:t,P=v===!0?1:-1;for(let B=1;B<=s;B++)p.push(0,g*P,0),d.push(0,P,0),u.push(.5,.5),x++;let F=x;for(let B=0;B<=s;B++){let N=B/s*c+o,R=Math.cos(N),z=Math.sin(N);f.x=I*z,f.y=g*P,f.z=I*R,p.push(f.x,f.y,f.z),d.push(0,P,0),b.x=R*.5+.5,b.y=z*.5*P+.5,u.push(b.x,b.y),x++}for(let B=0;B<s;B++){let q=T+B,N=F+B;v===!0?h.push(N,N+1,q):h.push(N+1,N,q),w+=3}l.addGroup(m,w,v===!0?1:2),m+=w}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var ya=class i extends St{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};let r=[],a=[];o(s),l(n),h(),this.setAttribute("position",new At(r,3)),this.setAttribute("normal",new At(r.slice(),3)),this.setAttribute("uv",new At(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(y){let A=new U,v=new U,T=new U;for(let b=0;b<t.length;b+=3)u(t[b+0],A),u(t[b+1],v),u(t[b+2],T),c(A,v,T,y)}function c(y,A,v,T){let b=T+1,f=[];for(let w=0;w<=b;w++){f[w]=[];let I=y.clone().lerp(v,w/b),P=A.clone().lerp(v,w/b),F=b-w;for(let B=0;B<=F;B++)B===0&&w===b?f[w][B]=I:f[w][B]=I.clone().lerp(P,B/F)}for(let w=0;w<b;w++)for(let I=0;I<2*(b-w)-1;I++){let P=Math.floor(I/2);I%2===0?(d(f[w][P+1]),d(f[w+1][P]),d(f[w][P])):(d(f[w][P+1]),d(f[w+1][P+1]),d(f[w+1][P]))}}function l(y){let A=new U;for(let v=0;v<r.length;v+=3)A.x=r[v+0],A.y=r[v+1],A.z=r[v+2],A.normalize().multiplyScalar(y),r[v+0]=A.x,r[v+1]=A.y,r[v+2]=A.z}function h(){let y=new U;for(let A=0;A<r.length;A+=3){y.x=r[A+0],y.y=r[A+1],y.z=r[A+2];let v=g(y)/2/Math.PI+.5,T=m(y)/Math.PI+.5;a.push(v,1-T)}x(),p()}function p(){for(let y=0;y<a.length;y+=6){let A=a[y+0],v=a[y+2],T=a[y+4],b=Math.max(A,v,T),f=Math.min(A,v,T);b>.9&&f<.1&&(A<.2&&(a[y+0]+=1),v<.2&&(a[y+2]+=1),T<.2&&(a[y+4]+=1))}}function d(y){r.push(y.x,y.y,y.z)}function u(y,A){let v=y*3;A.x=e[v+0],A.y=e[v+1],A.z=e[v+2]}function x(){let y=new U,A=new U,v=new U,T=new U,b=new Ye,f=new Ye,w=new Ye;for(let I=0,P=0;I<r.length;I+=9,P+=6){y.set(r[I+0],r[I+1],r[I+2]),A.set(r[I+3],r[I+4],r[I+5]),v.set(r[I+6],r[I+7],r[I+8]),b.set(a[P+0],a[P+1]),f.set(a[P+2],a[P+3]),w.set(a[P+4],a[P+5]),T.copy(y).add(A).add(v).divideScalar(3);let F=g(T);E(b,P+0,y,F),E(f,P+2,A,F),E(w,P+4,v,F)}}function E(y,A,v,T){T<0&&y.x===1&&(a[A]=y.x-1),v.x===0&&v.z===0&&(a[A]=T/2/Math.PI+.5)}function g(y){return Math.atan2(y.z,-y.x)}function m(y){return Math.atan2(-y.y,Math.sqrt(y.x*y.x+y.z*y.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.vertices,e.indices,e.radius,e.detail)}};var Jr=new U,Kr=new U,nl=new U,jr=new si,xs=class extends St{constructor(e=null,t=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:e,thresholdAngle:t},e!==null){let s=Math.pow(10,4),r=Math.cos(os*t),a=e.getIndex(),o=e.getAttribute("position"),c=a?a.count:o.count,l=[0,0,0],h=["a","b","c"],p=new Array(3),d=new Map,u=[];for(let x=0;x<c;x+=3){a?(l[0]=a.getX(x),l[1]=a.getX(x+1),l[2]=a.getX(x+2)):(l[0]=x,l[1]=x+1,l[2]=x+2);let{a:E,b:g,c:m}=jr;if(E.fromBufferAttribute(o,l[0]),g.fromBufferAttribute(o,l[1]),m.fromBufferAttribute(o,l[2]),jr.getNormal(nl),p[0]=`${Math.round(E.x*s)},${Math.round(E.y*s)},${Math.round(E.z*s)}`,p[1]=`${Math.round(g.x*s)},${Math.round(g.y*s)},${Math.round(g.z*s)}`,p[2]=`${Math.round(m.x*s)},${Math.round(m.y*s)},${Math.round(m.z*s)}`,!(p[0]===p[1]||p[1]===p[2]||p[2]===p[0]))for(let y=0;y<3;y++){let A=(y+1)%3,v=p[y],T=p[A],b=jr[h[y]],f=jr[h[A]],w=`${v}_${T}`,I=`${T}_${v}`,P=d.get(I);P?(nl.dot(P.normal)<=r&&(u.push(b.x,b.y,b.z),u.push(f.x,f.y,f.z)),d.set(I,null)):d.has(w)||d.set(w,{index0:l[y],index1:l[A],normal:nl.clone()})}}for(let x of d.values())if(x){let{index0:E,index1:g}=x;Jr.fromBufferAttribute(o,E),Kr.fromBufferAttribute(o,g),u.push(Jr.x,Jr.y,Jr.z),u.push(Kr.x,Kr.y,Kr.z)}this.setAttribute("position",new At(u,3))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}},ba=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){We("Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,s=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),s=0,r=n.length,a;t?a=t:a=e*n[r-1];let o=0,c=r-1,l;for(;o<=c;)if(s=Math.floor(o+(c-o)/2),l=n[s]-a,l<0)o=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,n[s]===a)return s/(r-1);let h=n[s],d=n[s+1]-h,u=(a-h)/d;return(s+u)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),c=t||(a.isVector2?new Ye:new U);return c.copy(o).sub(a).normalize(),c}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new U,s=[],r=[],a=[],o=new U,c=new Rt;for(let u=0;u<=e;u++){let x=u/e;s[u]=this.getTangentAt(x,new U)}r[0]=new U,a[0]=new U;let l=Number.MAX_VALUE,h=Math.abs(s[0].x),p=Math.abs(s[0].y),d=Math.abs(s[0].z);h<=l&&(l=h,n.set(1,0,0)),p<=l&&(l=p,n.set(0,1,0)),d<=l&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let u=1;u<=e;u++){if(r[u]=r[u-1].clone(),a[u]=a[u-1].clone(),o.crossVectors(s[u-1],s[u]),o.length()>Number.EPSILON){o.normalize();let x=Math.acos(rt(s[u-1].dot(s[u]),-1,1));r[u].applyMatrix4(c.makeRotationAxis(o,x))}a[u].crossVectors(s[u],r[u])}if(t===!0){let u=Math.acos(rt(r[0].dot(r[e]),-1,1));u/=e,s[0].dot(o.crossVectors(r[0],r[e]))>0&&(u=-u);for(let x=1;x<=e;x++)r[x].applyMatrix4(c.makeRotationAxis(s[x],u*x)),a[x].crossVectors(s[x],r[x])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}};function _u(i,e){let t=1-i;return t*t*e}function vu(i,e){return 2*(1-i)*i*e}function yu(i,e){return i*i*e}function il(i,e,t,n){return _u(i,e)+vu(i,t)+yu(i,n)}var ir=class extends ba{constructor(e=new U,t=new U,n=new U){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new U){let n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(il(e,s.x,r.x,a.x),il(e,s.y,r.y,a.y),il(e,s.z,r.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}};var sr=class i extends ya{constructor(e=1,t=0){let n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,s,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}},rr=class i extends St{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(n),c=Math.floor(s),l=o+1,h=c+1,p=e/o,d=t/c,u=[],x=[],E=[],g=[];for(let m=0;m<h;m++){let y=m*d-a;for(let A=0;A<l;A++){let v=A*p-r;x.push(v,-y,0),E.push(0,0,1),g.push(A/o),g.push(1-m/c)}}for(let m=0;m<c;m++)for(let y=0;y<o;y++){let A=y+l*m,v=y+l*(m+1),T=y+1+l*(m+1),b=y+1+l*m;u.push(A,v,b),u.push(v,T,b)}this.setIndex(u),this.setAttribute("position",new At(x,3)),this.setAttribute("normal",new At(E,3)),this.setAttribute("uv",new At(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}};var ar=class i extends St{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let c=Math.min(a+o,Math.PI),l=0,h=[],p=new U,d=new U,u=[],x=[],E=[],g=[];for(let m=0;m<=n;m++){let y=[],A=m/n,v=a+A*o,T=e*Math.cos(v),b=Math.sqrt(e*e-T*T),f=0;m===0&&a===0?f=.5/t:m===n&&c===Math.PI&&(f=-.5/t);for(let w=0;w<=t;w++){let I=w/t,P=s+I*r;p.x=-b*Math.cos(P),p.y=T,p.z=b*Math.sin(P),x.push(p.x,p.y,p.z),d.copy(p).normalize(),E.push(d.x,d.y,d.z),g.push(I+f,1-A),y.push(l++)}h.push(y)}for(let m=0;m<n;m++)for(let y=0;y<t;y++){let A=h[m][y+1],v=h[m][y],T=h[m+1][y],b=h[m+1][y+1];(m!==0||a>0)&&u.push(A,v,b),(m!==n-1||c<Math.PI)&&u.push(v,T,b)}this.setIndex(u),this.setAttribute("position",new At(x,3)),this.setAttribute("normal",new At(E,3)),this.setAttribute("uv",new At(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};function Xi(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];if(Hc(s))s.isRenderTargetTexture?(We("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone();else if(Array.isArray(s))if(Hc(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();e[t][n]=r}else e[t][n]=s.slice();else e[t][n]=s}}return e}function hn(i){let e={};for(let t=0;t<i.length;t++){let n=Xi(i[t]);for(let s in n)e[s]=n[s]}return e}function Hc(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function bu(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Wl(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:ht.workingColorSpace}var Dh={clone:Xi,merge:hn},Mu=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Su=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Yn=class extends oi{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Mu,this.fragmentShader=Su,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Xi(e.uniforms),this.uniformsGroups=bu(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let s=e.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=t[s.value]||null;break;case"c":this.uniforms[n].value=new ut().setHex(s.value);break;case"v2":this.uniforms[n].value=new Ye().fromArray(s.value);break;case"v3":this.uniforms[n].value=new U().fromArray(s.value);break;case"v4":this.uniforms[n].value=new kt().fromArray(s.value);break;case"m3":this.uniforms[n].value=new tt().fromArray(s.value);break;case"m4":this.uniforms[n].value=new Rt().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Ma=class extends Yn{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var Sa=class extends oi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=_h,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},wa=class extends oi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};var or=class extends Gt{constructor(e){super(),this.isLineDashedMaterial=!0,this.type="LineDashedMaterial",this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(e)}copy(e){return super.copy(e),this.scale=e.scale,this.dashSize=e.dashSize,this.gapSize=e.gapSize,this}};function ss(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function Qr(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var Ai=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let a;t:{i:if(!(e<s)){for(let o=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=t[++n],e<s)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(n=2,r=o);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=t[--n-1],e>=r)break e}a=n,n=0;break t}break n}for(;n<a;){let o=n+a>>>1;e<t[o]?a=o:n=o+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=n[r+a];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Ea=class extends Ai{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:rl,endingEnd:rl}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],c=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case al:r=e,o=2*t-n;break;case ol:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=n}if(c===void 0)switch(this.getSettings_().endingEnd){case al:a=e,c=2*n-t;break;case ol:a=1,c=n+s[1]-s[0];break;default:a=e-1,c=t}let l=(n-t)*.5,h=this.valueSize;this._weightPrev=l/(t-o),this._weightNext=l/(c-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,h=this._offsetPrev,p=this._offsetNext,d=this._weightPrev,u=this._weightNext,x=(n-t)/(s-t),E=x*x,g=E*x,m=-d*g+2*d*E-d*x,y=(1+d)*g+(-1.5-2*d)*E+(-.5+d)*x+1,A=(-1-u)*g+(1.5+u)*E+.5*x,v=u*g-u*E;for(let T=0;T!==o;++T)r[T]=m*a[h+T]+y*a[l+T]+A*a[c+T]+v*a[p+T];return r}},Ta=class extends Ai{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,h=(n-t)/(s-t),p=1-h;for(let d=0;d!==o;++d)r[d]=a[l+d]*p+a[c+d]*h;return r}},Aa=class extends Ai{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},Ca=class extends Ai{interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,h=this.inTangents,p=this.outTangents;if(!h||!p){let x=(n-t)/(s-t),E=1-x;for(let g=0;g!==o;++g)r[g]=a[l+g]*E+a[c+g]*x;return r}let d=o*2,u=e-1;for(let x=0;x!==o;++x){let E=a[l+x],g=a[c+x],m=u*d+x*2,y=p[m],A=p[m+1],v=e*d+x*2,T=h[v],b=h[v+1],f=Eu(n,t,y,T,s);r[x]=Uh(f,E,A,b,g)}return r}};function Uh(i,e,t,n,s){let r=1-i;return r*r*r*e+3*r*r*i*t+3*r*i*i*n+i*i*i*s}function wu(i,e,t,n,s){let r=1-i;return 3*r*r*(t-e)+6*r*i*(n-t)+3*i*i*(s-n)}function Eu(i,e,t,n,s){let r=(i-e)/(s-e);for(let a=0;a<8;a++){let o=Uh(r,e,t,n,s)-i;if(Math.abs(o)<1e-10)break;let c=wu(r,e,t,n,s);if(Math.abs(c)<1e-10)break;r=Math.max(0,Math.min(1,r-o/c))}return r}var Cn=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=ss(t,this.TimeBufferType),this.values=ss(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:ss(e.times,Array),values:ss(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s),Qr(e.settings)&&(n.settings={inTangents:ss(e.settings.inTangents,Array),outTangents:ss(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Aa(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Ta(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Ea(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Ca(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case Hs:t=this.InterpolantFactoryMethodDiscrete;break;case ua:t=this.InterpolantFactoryMethodLinear;break;case na:t=this.InterpolantFactoryMethodSmooth;break;case sl:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return We("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Hs;case this.InterpolantFactoryMethodLinear:return ua;case this.InterpolantFactoryMethodSmooth:return na;case this.InterpolantFactoryMethodBezier:return sl}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e;Qr(this.settings)&&(Gc(this.settings.inTangents,e),Gc(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e;Qr(this.settings)&&(Vc(this.settings.inTangents,e),Vc(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<e;)++r;for(;a!==-1&&n[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(Ke("KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(Ke("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let c=n[o];if(typeof c=="number"&&isNaN(c)){Ke("KeyframeTrack: Time is not a valid number.",this,o,c),e=!1;break}if(a!==null&&a>c){Ke("KeyframeTrack: Out of order keys.",this,o,c,a),e=!1;break}a=c}if(s!==void 0&&Bd(s))for(let o=0,c=s.length;o!==c;++o){let l=s[o];if(isNaN(l)){Ke("KeyframeTrack: Value is not a valid number.",this,o,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===na,r=e.length-1,a=1;for(let o=1;o<r;++o){let c=!1,l=e[o],h=e[o+1];if(l!==h&&(o!==1||l!==e[0]))if(s)c=!0;else{let p=o*n,d=p-n,u=p+n;for(let x=0;x!==n;++x){let E=t[p+x];if(E!==t[d+x]||E!==t[u+x]){c=!0;break}}}if(c){if(o!==a){e[a]=e[o];let p=o*n,d=a*n;for(let u=0;u!==n;++u)t[d+u]=t[p+u]}++a}}if(r>0){e[a]=e[r];for(let o=r*n,c=a*n,l=0;l!==n;++l)t[c+l]=t[o+l];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,Qr(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function Gc(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]+=e}function Vc(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]*=e}Cn.prototype.ValueTypeName="";Cn.prototype.TimeBufferType=Float32Array;Cn.prototype.ValueBufferType=Float32Array;Cn.prototype.DefaultInterpolation=ua;var Ci=class extends Cn{constructor(e,t,n){super(e,t,n)}};Ci.prototype.ValueTypeName="bool";Ci.prototype.ValueBufferType=Array;Ci.prototype.DefaultInterpolation=Hs;Ci.prototype.InterpolantFactoryMethodLinear=void 0;Ci.prototype.InterpolantFactoryMethodSmooth=void 0;var Ra=class extends Cn{constructor(e,t,n,s){super(e,t,n,s)}};Ra.prototype.ValueTypeName="color";var Ia=class extends Cn{constructor(e,t,n,s){super(e,t,n,s)}};Ia.prototype.ValueTypeName="number";var Pa=class extends Ai{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=(n-t)/(s-t),l=e*o;for(let h=l+o;l!==h;l+=4)En.slerpFlat(r,0,a,l-o,a,l,c);return r}},lr=class extends Cn{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new Pa(this.times,this.values,this.getValueSize(),e)}};lr.prototype.ValueTypeName="quaternion";lr.prototype.InterpolantFactoryMethodSmooth=void 0;var Ri=class extends Cn{constructor(e,t,n){super(e,t,n)}};Ri.prototype.ValueTypeName="string";Ri.prototype.ValueBufferType=Array;Ri.prototype.DefaultInterpolation=Hs;Ri.prototype.InterpolantFactoryMethodLinear=void 0;Ri.prototype.InterpolantFactoryMethodSmooth=void 0;var Na=class extends Cn{constructor(e,t,n,s){super(e,t,n,s)}};Na.prototype.ValueTypeName="vector";var La=class{constructor(e,t,n){let s=this,r=!1,a=0,o=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,p){return l.push(h,p),this},this.removeHandler=function(h){let p=l.indexOf(h);return p!==-1&&l.splice(p,2),this},this.getHandler=function(h){for(let p=0,d=l.length;p<d;p+=2){let u=l[p],x=l[p+1];if(u.global&&(u.lastIndex=0),u.test(h))return x}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Fh=new La,Da=class{constructor(e){this.manager=e!==void 0?e:Fh,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};Da.DEFAULT_MATERIAL_NAME="__DEFAULT";var ea=new U,ta=new En,Xn=new U,cr=class extends xn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Rt,this.projectionMatrix=new Rt,this.projectionMatrixInverse=new Rt,this.coordinateSystem=Nn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(ea,ta,Xn),Xn.x===1&&Xn.y===1&&Xn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ea,ta,Xn.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(ea,ta,Xn),Xn.x===1&&Xn.y===1&&Xn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ea,ta,Xn.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},bi=new U,Wc=new Ye,Xc=new Ye,pn=class extends cr{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=us*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(os*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return us*2*Math.atan(Math.tan(os*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){bi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(bi.x,bi.y).multiplyScalar(-e/bi.z),bi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(bi.x,bi.y).multiplyScalar(-e/bi.z)}getViewSize(e,t){return this.getViewBounds(e,Wc,Xc),t.subVectors(Xc,Wc)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(os*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let c=a.fullWidth,l=a.fullHeight;r+=a.offsetX*s/c,t-=a.offsetY*n/l,s*=a.width/c,n*=a.height/l}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}};var Ua=class extends cr{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,a=n+e,o=s+t,c=s-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,a=r+l*this.view.width,o-=h*this.view.offsetY,c=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}};var rs=-90,as=1,_s=class extends xn{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new pn(rs,as,e,t);s.layers=this.layers,this.add(s);let r=new pn(rs,as,e,t);r.layers=this.layers,this.add(r);let a=new pn(rs,as,e,t);a.layers=this.layers,this.add(a);let o=new pn(rs,as,e,t);o.layers=this.layers,this.add(o);let c=new pn(rs,as,e,t);c.layers=this.layers,this.add(c);let l=new pn(rs,as,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,c]=t;for(let l of t)this.remove(l);if(e===Nn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===Ws)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,c,l,h]=this.children,p=e.getRenderTarget(),d=e.getActiveCubeFace(),u=e.getActiveMipmapLevel(),x=e.xr.enabled;e.xr.enabled=!1;let E=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let g=!1;e.isWebGLRenderer===!0?g=e.state.buffers.depth.getReversed():g=e.reversedDepthBuffer,e.setRenderTarget(n,0,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),e.setRenderTarget(n,4,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),n.texture.mipmapsAutoUpdate=E,e.setRenderTarget(n,5,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(p,d,u),e.xr.enabled=x,n.texture.needsPMREMUpdate=!0}},Fa=class extends pn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}};var Xl="\\[\\]\\.:\\/",Tu=new RegExp("["+Xl+"]","g"),Yl="[^"+Xl+"]",Au="[^"+Xl.replace("\\.","")+"]",Cu=/((?:WC+[\/:])*)/.source.replace("WC",Yl),Ru=/(WCOD+)?/.source.replace("WCOD",Au),Iu=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Yl),Pu=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Yl),Nu=new RegExp("^"+Cu+Ru+Iu+Pu+"$"),Lu=["material","materials","bones","map"],cl=class{constructor(e,t,n){let s=n||Nt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Nt=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Tu,"")}static parseTrackName(e){let t=Nu.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Lu.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let c=n(o.children);if(c)return c}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){We("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=t.objectIndex;switch(n){case"materials":if(!e.material){Ke("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){Ke("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){Ke("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===l){l=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){Ke("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){Ke("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){Ke("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(l!==void 0){if(e[l]===void 0){Ke("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let a=e[s];if(a===void 0){let l=t.nodeName;Ke("PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){Ke("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){Ke("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(c=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Nt.Composite=cl;Nt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Nt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Nt.prototype.GetterByBindingType=[Nt.prototype._getValue_direct,Nt.prototype._getValue_array,Nt.prototype._getValue_arrayElement,Nt.prototype._getValue_toArray];Nt.prototype.SetterByBindingTypeAndVersioning=[[Nt.prototype._setValue_direct,Nt.prototype._setValue_direct_setNeedsUpdate,Nt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Nt.prototype._setValue_array,Nt.prototype._setValue_array_setNeedsUpdate,Nt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Nt.prototype._setValue_arrayElement,Nt.prototype._setValue_arrayElement_setNeedsUpdate,Nt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Nt.prototype._setValue_fromArray,Nt.prototype._setValue_fromArray_setNeedsUpdate,Nt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var px=new Float32Array(1);var Yc=new Rt,hr=class{constructor(e,t,n=0,s=1/0){this.ray=new li(e,t),this.near=n,this.far=s,this.camera=null,this.layers=new fs,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):Ke("Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Yc.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Yc),this}intersectObject(e,t=!0,n=[]){return hl(e,this,n,t),n.sort(qc),n}intersectObjects(e,t=!0,n=[]){for(let s=0,r=e.length;s<r;s++)hl(e[s],this,n,t);return n.sort(qc),n}};function qc(i,e){return i.distance-e.distance}function hl(i,e,t,n){let s=!0;if(i.layers.test(e.layers)&&i.raycast(e,t)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let a=0,o=r.length;a<o;a++)hl(r[a],e,t,!0)}}var dr=class{constructor(e=!0){this.autoStart=e,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1,We("Clock: This module has been deprecated. Please use THREE.Timer instead.")}start(){this.startTime=performance.now(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let e=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){let t=performance.now();e=(t-this.oldTime)/1e3,this.oldTime=t,this.elapsedTime+=e}return e}},vs=class{constructor(e=1,t=0,n=0){this.radius=e,this.phi=t,this.theta=n}set(e,t,n){return this.radius=e,this.phi=t,this.theta=n,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=rt(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,n){return this.radius=Math.sqrt(e*e+t*t+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,n),this.phi=Math.acos(rt(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};var dl=class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=n,r[3]=s,this}};var ur=class extends kn{constructor(e,t=null){super(),this.object=e,this.domElement=t,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(e){this.domElement!==null&&this.disconnect(),this.domElement=e}disconnect(){}dispose(){}update(){}};function ql(i,e,t,n){let s=Du(n);switch(t){case Pl:return i*e;case Ll:return i*e/s.components*s.byteLength;case Va:return i*e/s.components*s.byteLength;case Ni:return i*e*2/s.components*s.byteLength;case Wa:return i*e*2/s.components*s.byteLength;case Nl:return i*e*3/s.components*s.byteLength;case Vn:return i*e*4/s.components*s.byteLength;case Xa:return i*e*4/s.components*s.byteLength;case mr:case gr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case xr:case _r:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case qa:case Za:return Math.max(i,16)*Math.max(e,8)/4;case Ya:case $a:return Math.max(i,8)*Math.max(e,8)/2;case Ja:case Ka:case Qa:case eo:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case ja:case vr:case to:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case no:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case io:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case so:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case ro:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case ao:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case oo:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case lo:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case co:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case ho:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case uo:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case po:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case fo:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case mo:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case go:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case xo:case _o:case vo:return Math.ceil(i/4)*Math.ceil(e/4)*16;case yo:case bo:return Math.ceil(i/4)*Math.ceil(e/4)*8;case yr:case Mo:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Du(i){switch(i){case Rn:case Al:return{byteLength:1,components:1};case Ss:case Cl:case Gn:return{byteLength:2,components:1};case Ha:case Ga:return{byteLength:2,components:4};case zn:case za:case Hn:return{byteLength:4,components:1};case Rl:case Il:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?We("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function sd(){let i=null,e=!1,t=null,n=null;function s(r,a){n=i.requestAnimationFrame(s),t(r,a)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function Fu(i){let e=new WeakMap;function t(o,c){let l=o.array,h=o.usage,p=l.byteLength,d=i.createBuffer();i.bindBuffer(c,d),i.bufferData(c,l,h),o.onUploadCallback();let u;if(l instanceof Float32Array)u=i.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)u=i.HALF_FLOAT;else if(l instanceof Uint16Array)o.isFloat16BufferAttribute?u=i.HALF_FLOAT:u=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)u=i.SHORT;else if(l instanceof Uint32Array)u=i.UNSIGNED_INT;else if(l instanceof Int32Array)u=i.INT;else if(l instanceof Int8Array)u=i.BYTE;else if(l instanceof Uint8Array)u=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)u=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:d,type:u,bytesPerElement:l.BYTES_PER_ELEMENT,version:o.version,size:p}}function n(o,c,l){let h=c.array,p=c.updateRanges;if(i.bindBuffer(l,o),p.length===0)i.bufferSubData(l,0,h);else{p.sort((u,x)=>u.start-x.start);let d=0;for(let u=1;u<p.length;u++){let x=p[d],E=p[u];E.start<=x.start+x.count+1?x.count=Math.max(x.count,E.start+E.count-x.start):(++d,p[d]=E)}p.length=d+1;for(let u=0,x=p.length;u<x;u++){let E=p[u];i.bufferSubData(l,E.start*h.BYTES_PER_ELEMENT,h,E.start,E.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let c=e.get(o);c&&(i.deleteBuffer(c.buffer),e.delete(o))}function a(o,c){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=e.get(o);(!h||h.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let l=e.get(o);if(l===void 0)e.set(o,t(o,c));else if(l.version<o.version){if(l.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,o,c),l.version=o.version}}return{get:s,remove:r,update:a}}var Ou=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Bu=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,ku=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,zu=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Hu=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Gu=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Vu=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Wu=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Xu=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,Yu=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,qu=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,$u=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Zu=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Ju=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Ku=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,ju=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Qu=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,ep=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,tp=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,np=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,ip=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,sp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,rp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,ap=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,op=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,lp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,cp=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,hp=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,dp=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,up="gl_FragColor = linearToOutputTexel( gl_FragColor );",pp=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,fp=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,mp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,gp=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,xp=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,_p=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,vp=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,yp=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,bp=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Mp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Sp=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,wp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Ep=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Tp=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Ap=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,Cp=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,Rp=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Ip=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Pp=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Np=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Lp=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Dp=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Up=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Fp=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Op=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Bp=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,kp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,zp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Hp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Gp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Vp=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Wp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Xp=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Yp=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,qp=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,$p=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Zp=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Jp=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Kp=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,jp=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Qp=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,ef=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,tf=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,nf=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,sf=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,rf=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,af=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,of=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,lf=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,cf=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,hf=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,df=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,uf=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,pf=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,ff=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,mf=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,gf=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,xf=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,_f=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,vf=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,yf=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,bf=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Mf=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Sf=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,wf=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Ef=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Tf=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Af=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Cf=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Rf=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,If=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Pf=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Nf=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Lf=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Df=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Uf=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Ff=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Of=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Bf=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,kf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,zf=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Hf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Gf=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Vf=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Wf=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Xf=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Yf=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,qf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,$f=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Zf=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Jf=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Kf=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,jf=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Qf=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,em=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,tm=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,nm=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,im=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,sm=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,rm=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,am=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,om=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,lm=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,cm=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,hm=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,dm=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,um=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,pm=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,fm=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,mm=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,gm=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,at={alphahash_fragment:Ou,alphahash_pars_fragment:Bu,alphamap_fragment:ku,alphamap_pars_fragment:zu,alphatest_fragment:Hu,alphatest_pars_fragment:Gu,aomap_fragment:Vu,aomap_pars_fragment:Wu,batching_pars_vertex:Xu,batching_vertex:Yu,begin_vertex:qu,beginnormal_vertex:$u,bsdfs:Zu,iridescence_fragment:Ju,bumpmap_pars_fragment:Ku,clipping_planes_fragment:ju,clipping_planes_pars_fragment:Qu,clipping_planes_pars_vertex:ep,clipping_planes_vertex:tp,color_fragment:np,color_pars_fragment:ip,color_pars_vertex:sp,color_vertex:rp,common:ap,defaultnormal_vertex:op,displacementmap_pars_vertex:lp,displacementmap_vertex:cp,emissivemap_fragment:hp,emissivemap_pars_fragment:dp,colorspace_fragment:up,colorspace_pars_fragment:pp,envmap_fragment:fp,envmap_common_pars_fragment:mp,envmap_pars_fragment:gp,envmap_pars_vertex:xp,envmap_physical_pars_fragment:Cp,envmap_vertex:_p,fog_vertex:vp,fog_pars_vertex:yp,fog_fragment:bp,fog_pars_fragment:Mp,gradientmap_pars_fragment:Sp,lightmap_pars_fragment:wp,lights_lambert_fragment:Ep,lights_lambert_pars_fragment:Tp,lights_pars_begin:Ap,lights_toon_fragment:Rp,lights_toon_pars_fragment:Ip,lights_phong_fragment:Pp,lights_phong_pars_fragment:Np,lights_physical_fragment:Lp,lights_physical_pars_fragment:Dp,lights_fragment_begin:Up,lights_fragment_maps:Fp,lights_fragment_end:Op,lightprobes_pars_fragment:Bp,logdepthbuf_fragment:kp,logdepthbuf_pars_fragment:zp,logdepthbuf_pars_vertex:Hp,logdepthbuf_vertex:Gp,map_fragment:Vp,map_pars_fragment:Wp,map_particle_fragment:Xp,map_particle_pars_fragment:Yp,metalnessmap_fragment:qp,metalnessmap_pars_fragment:$p,morphinstance_vertex:Zp,morphcolor_vertex:Jp,morphnormal_vertex:Kp,morphtarget_pars_vertex:jp,morphtarget_vertex:Qp,normal_fragment_begin:ef,normal_fragment_maps:tf,normal_pars_fragment:nf,normal_pars_vertex:sf,normal_vertex:rf,normalmap_pars_fragment:af,clearcoat_normal_fragment_begin:of,clearcoat_normal_fragment_maps:lf,clearcoat_pars_fragment:cf,iridescence_pars_fragment:hf,opaque_fragment:df,packing:uf,premultiplied_alpha_fragment:pf,project_vertex:ff,dithering_fragment:mf,dithering_pars_fragment:gf,roughnessmap_fragment:xf,roughnessmap_pars_fragment:_f,shadowmap_pars_fragment:vf,shadowmap_pars_vertex:yf,shadowmap_vertex:bf,shadowmask_pars_fragment:Mf,skinbase_vertex:Sf,skinning_pars_vertex:wf,skinning_vertex:Ef,skinnormal_vertex:Tf,specularmap_fragment:Af,specularmap_pars_fragment:Cf,tonemapping_fragment:Rf,tonemapping_pars_fragment:If,transmission_fragment:Pf,transmission_pars_fragment:Nf,uv_pars_fragment:Lf,uv_pars_vertex:Df,uv_vertex:Uf,worldpos_vertex:Ff,background_vert:Of,background_frag:Bf,backgroundCube_vert:kf,backgroundCube_frag:zf,cube_vert:Hf,cube_frag:Gf,depth_vert:Vf,depth_frag:Wf,distance_vert:Xf,distance_frag:Yf,equirect_vert:qf,equirect_frag:$f,linedashed_vert:Zf,linedashed_frag:Jf,meshbasic_vert:Kf,meshbasic_frag:jf,meshlambert_vert:Qf,meshlambert_frag:em,meshmatcap_vert:tm,meshmatcap_frag:nm,meshnormal_vert:im,meshnormal_frag:sm,meshphong_vert:rm,meshphong_frag:am,meshphysical_vert:om,meshphysical_frag:lm,meshtoon_vert:cm,meshtoon_frag:hm,points_vert:dm,points_frag:um,shadow_vert:pm,shadow_frag:fm,sprite_vert:mm,sprite_frag:gm},Re={common:{diffuse:{value:new ut(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new tt},alphaMap:{value:null},alphaMapTransform:{value:new tt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new tt}},envmap:{envMap:{value:null},envMapRotation:{value:new tt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new tt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new tt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new tt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new tt},normalScale:{value:new Ye(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new tt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new tt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new tt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new tt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ut(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new ut(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new tt},alphaTest:{value:0},uvTransform:{value:new tt}},sprite:{diffuse:{value:new ut(16777215)},opacity:{value:1},center:{value:new Ye(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new tt},alphaMap:{value:null},alphaMapTransform:{value:new tt},alphaTest:{value:0}}},Jn={basic:{uniforms:hn([Re.common,Re.specularmap,Re.envmap,Re.aomap,Re.lightmap,Re.fog]),vertexShader:at.meshbasic_vert,fragmentShader:at.meshbasic_frag},lambert:{uniforms:hn([Re.common,Re.specularmap,Re.envmap,Re.aomap,Re.lightmap,Re.emissivemap,Re.bumpmap,Re.normalmap,Re.displacementmap,Re.fog,Re.lights,{emissive:{value:new ut(0)},envMapIntensity:{value:1}}]),vertexShader:at.meshlambert_vert,fragmentShader:at.meshlambert_frag},phong:{uniforms:hn([Re.common,Re.specularmap,Re.envmap,Re.aomap,Re.lightmap,Re.emissivemap,Re.bumpmap,Re.normalmap,Re.displacementmap,Re.fog,Re.lights,{emissive:{value:new ut(0)},specular:{value:new ut(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:at.meshphong_vert,fragmentShader:at.meshphong_frag},standard:{uniforms:hn([Re.common,Re.envmap,Re.aomap,Re.lightmap,Re.emissivemap,Re.bumpmap,Re.normalmap,Re.displacementmap,Re.roughnessmap,Re.metalnessmap,Re.fog,Re.lights,{emissive:{value:new ut(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:at.meshphysical_vert,fragmentShader:at.meshphysical_frag},toon:{uniforms:hn([Re.common,Re.aomap,Re.lightmap,Re.emissivemap,Re.bumpmap,Re.normalmap,Re.displacementmap,Re.gradientmap,Re.fog,Re.lights,{emissive:{value:new ut(0)}}]),vertexShader:at.meshtoon_vert,fragmentShader:at.meshtoon_frag},matcap:{uniforms:hn([Re.common,Re.bumpmap,Re.normalmap,Re.displacementmap,Re.fog,{matcap:{value:null}}]),vertexShader:at.meshmatcap_vert,fragmentShader:at.meshmatcap_frag},points:{uniforms:hn([Re.points,Re.fog]),vertexShader:at.points_vert,fragmentShader:at.points_frag},dashed:{uniforms:hn([Re.common,Re.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:at.linedashed_vert,fragmentShader:at.linedashed_frag},depth:{uniforms:hn([Re.common,Re.displacementmap]),vertexShader:at.depth_vert,fragmentShader:at.depth_frag},normal:{uniforms:hn([Re.common,Re.bumpmap,Re.normalmap,Re.displacementmap,{opacity:{value:1}}]),vertexShader:at.meshnormal_vert,fragmentShader:at.meshnormal_frag},sprite:{uniforms:hn([Re.sprite,Re.fog]),vertexShader:at.sprite_vert,fragmentShader:at.sprite_frag},background:{uniforms:{uvTransform:{value:new tt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:at.background_vert,fragmentShader:at.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new tt}},vertexShader:at.backgroundCube_vert,fragmentShader:at.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:at.cube_vert,fragmentShader:at.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:at.equirect_vert,fragmentShader:at.equirect_frag},distance:{uniforms:hn([Re.common,Re.displacementmap,{referencePosition:{value:new U},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:at.distance_vert,fragmentShader:at.distance_frag},shadow:{uniforms:hn([Re.lights,Re.fog,{color:{value:new ut(0)},opacity:{value:1}}]),vertexShader:at.shadow_vert,fragmentShader:at.shadow_frag}};Jn.physical={uniforms:hn([Jn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new tt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new tt},clearcoatNormalScale:{value:new Ye(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new tt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new tt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new tt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new tt},sheen:{value:0},sheenColor:{value:new ut(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new tt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new tt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new tt},transmissionSamplerSize:{value:new Ye},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new tt},attenuationDistance:{value:0},attenuationColor:{value:new ut(0)},specularColor:{value:new ut(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new tt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new tt},anisotropyVector:{value:new Ye},anisotropyMap:{value:null},anisotropyMapTransform:{value:new tt}}]),vertexShader:at.meshphysical_vert,fragmentShader:at.meshphysical_frag};var So={r:0,b:0,g:0},xm=new Rt,rd=new tt;rd.set(-1,0,0,0,1,0,0,0,1);function _m(i,e,t,n,s,r){let a=new ut(0),o=s===!0?0:1,c,l,h=null,p=0,d=null;function u(y){let A=y.isScene===!0?y.background:null;if(A&&A.isTexture){let v=y.backgroundBlurriness>0;A=e.get(A,v)}return A}function x(y){let A=!1,v=u(y);v===null?g(a,o):v&&v.isColor&&(g(v,1),A=!0);let T=i.xr.getEnvironmentBlendMode();T==="additive"?t.buffers.color.setClear(0,0,0,1,r):T==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(i.autoClear||A)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function E(y,A){let v=u(A);v&&v.isCubeTexture?(l===void 0&&(l=new _n(new Ti(1,1,1),new Yn({name:"BackgroundCubeMaterial",uniforms:Xi(Jn.backgroundCube.uniforms),vertexShader:Jn.backgroundCube.vertexShader,fragmentShader:Jn.backgroundCube.fragmentShader,side:gn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(T,b,f){this.matrixWorld.copyPosition(f.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(l)),l.material.uniforms.envMap.value=v,l.material.uniforms.backgroundBlurriness.value=A.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=A.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(xm.makeRotationFromEuler(A.backgroundRotation)).transpose(),v.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(rd),l.material.toneMapped=ht.getTransfer(v.colorSpace)!==vt,(h!==v||p!==v.version||d!==i.toneMapping)&&(l.material.needsUpdate=!0,h=v,p=v.version,d=i.toneMapping),l.layers.enableAll(),y.unshift(l,l.geometry,l.material,0,0,null)):v&&v.isTexture&&(c===void 0&&(c=new _n(new rr(2,2),new Yn({name:"BackgroundMaterial",uniforms:Xi(Jn.background.uniforms),vertexShader:Jn.background.vertexShader,fragmentShader:Jn.background.fragmentShader,side:qn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(c)),c.material.uniforms.t2D.value=v,c.material.uniforms.backgroundIntensity.value=A.backgroundIntensity,c.material.toneMapped=ht.getTransfer(v.colorSpace)!==vt,v.matrixAutoUpdate===!0&&v.updateMatrix(),c.material.uniforms.uvTransform.value.copy(v.matrix),(h!==v||p!==v.version||d!==i.toneMapping)&&(c.material.needsUpdate=!0,h=v,p=v.version,d=i.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null))}function g(y,A){y.getRGB(So,Wl(i)),t.buffers.color.setClear(So.r,So.g,So.b,A,r)}function m(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return a},setClearColor:function(y,A=1){a.set(y),o=A,g(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(y){o=y,g(a,o)},render:x,addToRenderList:E,dispose:m}}function vm(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null),r=s,a=!1;function o(F,B,q,N,R){let z=!1,H=p(F,N,q,B);r!==H&&(r=H,l(r.object)),z=u(F,N,q,R),z&&x(F,N,q,R),R!==null&&e.update(R,i.ELEMENT_ARRAY_BUFFER),(z||a)&&(a=!1,v(F,B,q,N),R!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(R).buffer))}function c(){return i.createVertexArray()}function l(F){return i.bindVertexArray(F)}function h(F){return i.deleteVertexArray(F)}function p(F,B,q,N){let R=N.wireframe===!0,z=n[B.id];z===void 0&&(z={},n[B.id]=z);let H=F.isInstancedMesh===!0?F.id:0,ie=z[H];ie===void 0&&(ie={},z[H]=ie);let Y=ie[q.id];Y===void 0&&(Y={},ie[q.id]=Y);let ee=Y[R];return ee===void 0&&(ee=d(c()),Y[R]=ee),ee}function d(F){let B=[],q=[],N=[];for(let R=0;R<t;R++)B[R]=0,q[R]=0,N[R]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:B,enabledAttributes:q,attributeDivisors:N,object:F,attributes:{},index:null}}function u(F,B,q,N){let R=r.attributes,z=B.attributes,H=0,ie=q.getAttributes();for(let Y in ie)if(ie[Y].location>=0){let j=R[Y],Te=z[Y];if(Te===void 0&&(Y==="instanceMatrix"&&F.instanceMatrix&&(Te=F.instanceMatrix),Y==="instanceColor"&&F.instanceColor&&(Te=F.instanceColor)),j===void 0||j.attribute!==Te||Te&&j.data!==Te.data)return!0;H++}return r.attributesNum!==H||r.index!==N}function x(F,B,q,N){let R={},z=B.attributes,H=0,ie=q.getAttributes();for(let Y in ie)if(ie[Y].location>=0){let j=z[Y];j===void 0&&(Y==="instanceMatrix"&&F.instanceMatrix&&(j=F.instanceMatrix),Y==="instanceColor"&&F.instanceColor&&(j=F.instanceColor));let Te={};Te.attribute=j,j&&j.data&&(Te.data=j.data),R[Y]=Te,H++}r.attributes=R,r.attributesNum=H,r.index=N}function E(){let F=r.newAttributes;for(let B=0,q=F.length;B<q;B++)F[B]=0}function g(F){m(F,0)}function m(F,B){let q=r.newAttributes,N=r.enabledAttributes,R=r.attributeDivisors;q[F]=1,N[F]===0&&(i.enableVertexAttribArray(F),N[F]=1),R[F]!==B&&(i.vertexAttribDivisor(F,B),R[F]=B)}function y(){let F=r.newAttributes,B=r.enabledAttributes;for(let q=0,N=B.length;q<N;q++)B[q]!==F[q]&&(i.disableVertexAttribArray(q),B[q]=0)}function A(F,B,q,N,R,z,H){H===!0?i.vertexAttribIPointer(F,B,q,R,z):i.vertexAttribPointer(F,B,q,N,R,z)}function v(F,B,q,N){E();let R=N.attributes,z=q.getAttributes(),H=B.defaultAttributeValues;for(let ie in z){let Y=z[ie];if(Y.location>=0){let ee=R[ie];if(ee===void 0&&(ie==="instanceMatrix"&&F.instanceMatrix&&(ee=F.instanceMatrix),ie==="instanceColor"&&F.instanceColor&&(ee=F.instanceColor)),ee!==void 0){let j=ee.normalized,Te=ee.itemSize,Fe=e.get(ee);if(Fe===void 0)continue;let K=Fe.buffer,ae=Fe.type,we=Fe.bytesPerElement,ge=ae===i.INT||ae===i.UNSIGNED_INT||ee.gpuType===za;if(ee.isInterleavedBufferAttribute){let re=ee.data,he=re.isInterleavedBuffer===!0?re.stride:re.itemSize,$e=ee.offset;if(re.isInstancedInterleavedBuffer||re.isInstancedBufferAttribute){for(let ke=0;ke<Y.locationSize;ke++)m(Y.location+ke,re.meshPerAttribute);F.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=re.meshPerAttribute*re.count)}else for(let ke=0;ke<Y.locationSize;ke++)g(Y.location+ke);i.bindBuffer(i.ARRAY_BUFFER,K);for(let ke=0;ke<Y.locationSize;ke++)A(Y.location+ke,Te/Y.locationSize,ae,j,he*we,($e+Te/Y.locationSize*ke)*we,ge)}else{if(ee.isInstancedBufferAttribute){for(let re=0;re<Y.locationSize;re++)m(Y.location+re,ee.meshPerAttribute);F.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=ee.meshPerAttribute*ee.count)}else for(let re=0;re<Y.locationSize;re++)g(Y.location+re);i.bindBuffer(i.ARRAY_BUFFER,K);for(let re=0;re<Y.locationSize;re++)A(Y.location+re,Te/Y.locationSize,ae,j,Te*we,Te/Y.locationSize*re*we,ge)}}else if(H!==void 0){let j=H[ie];if(j!==void 0)switch(j.length){case 2:i.vertexAttrib2fv(Y.location,j);break;case 3:i.vertexAttrib3fv(Y.location,j);break;case 4:i.vertexAttrib4fv(Y.location,j);break;default:i.vertexAttrib1fv(Y.location,j)}}}}y()}function T(){I();for(let F in n){let B=n[F];for(let q in B){let N=B[q];for(let R in N){let z=N[R];for(let H in z)h(z[H].object),delete z[H];delete N[R]}}delete n[F]}}function b(F){if(n[F.id]===void 0)return;let B=n[F.id];for(let q in B){let N=B[q];for(let R in N){let z=N[R];for(let H in z)h(z[H].object),delete z[H];delete N[R]}}delete n[F.id]}function f(F){for(let B in n){let q=n[B];for(let N in q){let R=q[N];if(R[F.id]===void 0)continue;let z=R[F.id];for(let H in z)h(z[H].object),delete z[H];delete R[F.id]}}}function w(F){for(let B in n){let q=n[B],N=F.isInstancedMesh===!0?F.id:0,R=q[N];if(R!==void 0){for(let z in R){let H=R[z];for(let ie in H)h(H[ie].object),delete H[ie];delete R[z]}delete q[N],Object.keys(q).length===0&&delete n[B]}}}function I(){P(),a=!0,r!==s&&(r=s,l(r.object))}function P(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:I,resetDefaultState:P,dispose:T,releaseStatesOfGeometry:b,releaseStatesOfObject:w,releaseStatesOfProgram:f,initAttributes:E,enableAttribute:g,disableUnusedAttributes:y}}function ym(i,e,t){let n;function s(c){n=c}function r(c,l){i.drawArrays(n,c,l),t.update(l,n,1)}function a(c,l,h){h!==0&&(i.drawArraysInstanced(n,c,l,h),t.update(l,n,h))}function o(c,l,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,l,0,h);let d=0;for(let u=0;u<h;u++)d+=l[u];t.update(d,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function bm(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let f=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(f.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(f){return!(f!==Vn&&n.convert(f)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(f){let w=f===Gn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(f!==Rn&&f!==Hn&&!w&&n.convert(f)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function c(f){if(f==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";f="mediump"}return f==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp",h=c(l);h!==l&&(We("WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);let p=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),d=t.logarithmicDepthBuffer===!0&&p===!1;t.reversedDepthBuffer===!0&&p===!1&&We("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&p===!0&&We("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let u=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),E=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),m=i.getParameter(i.MAX_VERTEX_ATTRIBS),y=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),A=i.getParameter(i.MAX_VARYING_VECTORS),v=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),T=i.getParameter(i.MAX_SAMPLES),b=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:d,reversedDepthBuffer:p,maxTextures:u,maxVertexTextures:x,maxTextureSize:E,maxCubemapSize:g,maxAttributes:m,maxVertexUniforms:y,maxVaryings:A,maxFragmentUniforms:v,maxSamples:T,samples:b}}function Mm(i){let e=this,t=null,n=0,s=!1,r=!1,a=new Sn,o=new tt,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(p,d){let u=p.length!==0||d||n!==0||s;return s=d,n=p.length,u},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(p,d){t=h(p,d,0)},this.setState=function(p,d,u){let x=p.clippingPlanes,E=p.clipIntersection,g=p.clipShadows,m=i.get(p);if(!s||x===null||x.length===0||r&&!g)r?h(null):l();else{let y=r?0:n,A=y*4,v=m.clippingState||null;c.value=v,v=h(x,d,A,u);for(let T=0;T!==A;++T)v[T]=t[T];m.clippingState=v,this.numIntersection=E?this.numPlanes:0,this.numPlanes+=y}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(p,d,u,x){let E=p!==null?p.length:0,g=null;if(E!==0){if(g=c.value,x!==!0||g===null){let m=u+E*4,y=d.matrixWorldInverse;o.getNormalMatrix(y),(g===null||g.length<m)&&(g=new Float32Array(m));for(let A=0,v=u;A!==E;++A,v+=4)a.copy(p[A]).applyMatrix4(y,o),a.normal.toArray(g,v),g[v+3]=a.constant}c.value=g,c.needsUpdate=!0}return e.numPlanes=E,e.numIntersection=0,g}}var Sr=class extends Tn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new Ks(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Ti(5,5,5),r=new Yn({name:"CubemapFromEquirect",uniforms:Xi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:gn,blending:Hi});r.uniforms.tEquirect.value=t;let a=new _n(s,r),o=t.minFilter;return t.minFilter===di&&(t.minFilter=fn),new _s(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}},Oh=256,Sm=3,wm=20,ad=256,od=16,Em=3,Tm=new U,Am=new ut,Eo=class i{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new _s(1,10,null),this._boxMesh=new _n(new Ti(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,s=100,r={}){let{size:a=256,position:o=Tm}=r,c=this._renderer;this._setSize(a);let l=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);let p=c.autoClear,d=c.autoClearColor,u=c.autoClearDepth,x=c.autoClearStencil,E=e.background;c.autoClear=!0,c.autoClearColor=!0,c.autoClearDepth=!0,c.autoClearStencil=!0,E===null&&(e.background=c.getClearColor(Am));let g=new _s(n,s,h);return g.position.copy(o),g.update(c,e),c.autoClear=p,c.autoClearColor=d,c.autoClearDepth=u,c.autoClearStencil=x,e.background=E,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(l,t)),this._applyPMREM(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=zh(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=kh(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Oh,Hl(e))}_fromTexture(e,t){e.mapping===Vi||e.mapping===Ms?this._setSize(e.image.length===0?Oh:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=Bh(e,!1,!1),n=Math.log2(e)-Sm;for(let s=0;s<=n;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Bh(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=e,r.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===Vi||e.mapping===Ms?(this._cubemapMaterial===null&&(this._cubemapMaterial=zh()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=kh()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=Cm(),this._integrationMaterial=Rm());let t=this._cubeSize,n=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/od);for(let a=0;a<=n;a++){let o=i.lodToRoughness(a,n);if(a>n-Em)r.roughness.value=o,this._renderCube(e,a,this._integrationMaterial);else{let c=o>0?Math.log2(t)+.5*Math.log2(6/(ad*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=c,this._renderCube(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Im());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._renderCube(e,0,n),s.envMap.value=e.texture,this._renderCube(r,0,n)}};function Bh(i,e,t){return new Sr(i,{minFilter:di,generateMipmaps:e,type:Gn,colorSpace:Gs,depthBuffer:t})}function wr(i,e,t){return new Yn({name:i,uniforms:e,vertexShader:at.cube_vert,fragmentShader:t,side:gn,blending:Hi,depthTest:!1,depthWrite:!1})}function Cm(){return wr("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${ad}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Rm(){return wr("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:od}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Im(){return wr("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${wm}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function kh(){return wr("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function zh(){return wr("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function Pm(i){let e=new WeakMap,t=new WeakMap,n=null;function s(d,u=!1){return d==null?null:u?a(d):r(d)}function r(d){if(d&&d.isTexture){let u=d.mapping;if(u===Oa||u===Ba)if(e.has(d)){let x=e.get(d).texture;return o(x,d.mapping)}else{let x=d.image;if(x&&x.height>0){let E=new Sr(x.height);return E.fromEquirectangularTexture(i,d),e.set(d,E),d.addEventListener("dispose",l),o(E.texture,d.mapping)}else return null}}return d}function a(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){let u=d.mapping,x=u===Oa||u===Ba,E=u===Vi||u===Ms;if(x||E){let g=t.get(d),m=g!==void 0?g.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==m)return n===null&&(n=new Eo(i)),g=x?n.fromEquirectangular(d,g):n.fromCubemap(d,g),g.texture.pmremVersion=d.pmremVersion,t.set(d,g),g.texture;if(g!==void 0)return g.texture;{let y=d.image;return x&&y&&y.height>0||E&&y&&c(y)?(n===null&&(n=new Eo(i)),g=x?n.fromEquirectangular(d):n.fromCubemap(d),g.texture.pmremVersion=d.pmremVersion,t.set(d,g),d.addEventListener("dispose",h),g.texture):null}}}return d}function o(d,u){return u===Oa?d.mapping=Vi:u===Ba&&(d.mapping=Ms),d}function c(d){let u=0,x=6;for(let E=0;E<x;E++)d[E]!==void 0&&u++;return u===x}function l(d){let u=d.target;u.removeEventListener("dispose",l);let x=e.get(u);x!==void 0&&(e.delete(u),x.dispose())}function h(d){let u=d.target;u.removeEventListener("dispose",h);let x=t.get(u);x!==void 0&&(t.delete(u),x.dispose())}function p(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:p}}function Nm(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&ks("WebGLRenderer: "+n+" extension not supported."),s}}}function Lm(i,e,t,n){let s={},r=new WeakMap,a=new FinalizationRegistry(x=>delete s[x]);function o(x){c(x.target)}function c(x){x.index!==null&&e.remove(x.index);for(let g in x.attributes)e.remove(x.attributes[g]);x.removeEventListener("dispose",o),delete s[x.id],a.unregister(x);let E=r.get(x);E&&(e.remove(E),r.delete(x)),n.releaseStatesOfGeometry(x),x.isInstancedBufferGeometry===!0&&delete x._maxInstanceCount,t.memory.geometries--}function l(x,E){return s[E.id]!==void 0||(E.addEventListener("dispose",o),s[E.id]=new WeakRef(E),a.register(E,E.id,E),t.memory.geometries++),E}function h(x){let E=x.attributes;for(let g in E)e.update(E[g],i.ARRAY_BUFFER)}function p(x){let E=x.index,g=x.attributes.position,m=0;if(g===void 0)return;let y=E!==null?E.array.length:g.array.length/3-1,A=g.count>=65535?Zs:$s,v=new A(Math.ceil(y/3)*6,1),T=v.array;if(E!==null){let f=E.array;m=E.version;for(let w=0,I=0;w<y;w+=3){let P=f[w+0],F=f[w+1],B=f[w+2];T[I++]=P,T[I++]=F,T[I++]=F,T[I++]=B,T[I++]=B,T[I++]=P}}else{m=g.version;for(let f=0,w=0;f<y;f+=3){let I=f+0,P=f+1,F=f+2;T[w++]=I,T[w++]=P,T[w++]=P,T[w++]=F,T[w++]=F,T[w++]=I}}v.version=m;let b=r.get(x);b&&e.remove(b),r.set(x,v)}function d(x){let E=r.get(x);if(E){let g=x.index;g!==null&&E.version<g.version&&p(x)}else p(x);return r.get(x)}function u(){for(let x in s){let E=s[x].deref();E!==void 0&&c(E)}}return{get:l,update:h,getWireframeAttribute:d,dispose:u}}function Dm(i,e,t){let n;function s(p){n=p}let r,a;function o(p){r=p.type,a=p.bytesPerElement}function c(p,d){i.drawElements(n,d,r,p*a),t.update(d,n,1)}function l(p,d,u){u!==0&&(i.drawElementsInstanced(n,d,r,p*a,u),t.update(d,n,u))}function h(p,d,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,p,0,u);let E=0;for(let g=0;g<u;g++)E+=d[g];t.update(E,n,1)}this.setMode=s,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=h}function Um(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:Ke("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function Fm(i,e,t){let n=new WeakMap,s=new kt;function r(a,o,c){let l=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,p=h!==void 0?h.length:0,d=n.get(o);if(d===void 0||d.count!==p){let I=function(){f.dispose(),n.delete(o),o.removeEventListener("dispose",I)};d!==void 0&&d.texture.dispose();let u=o.morphAttributes.position!==void 0,x=o.morphAttributes.normal!==void 0,E=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],m=o.morphAttributes.normal||[],y=o.morphAttributes.color||[],A=0;u===!0&&(A=1),x===!0&&(A=2),E===!0&&(A=3);let v=o.attributes.position.count*A,T=1;v>e.maxTextureSize&&(T=Math.ceil(v/e.maxTextureSize),v=e.maxTextureSize);let b=new Float32Array(v*T*4*p),f=new Ys(b,v,T,p);f.type=Hn,f.needsUpdate=!0;let w=A*4;for(let P=0;P<p;P++){let F=g[P],B=m[P],q=y[P],N=v*T*4*P;for(let R=0;R<F.count;R++){let z=R*w;u===!0&&(s.fromBufferAttribute(F,R),b[N+z+0]=s.x,b[N+z+1]=s.y,b[N+z+2]=s.z,b[N+z+3]=0),x===!0&&(s.fromBufferAttribute(B,R),b[N+z+4]=s.x,b[N+z+5]=s.y,b[N+z+6]=s.z,b[N+z+7]=0),E===!0&&(s.fromBufferAttribute(q,R),b[N+z+8]=s.x,b[N+z+9]=s.y,b[N+z+10]=s.z,b[N+z+11]=q.itemSize===4?s.w:1)}}d={count:p,texture:f,size:new Ye(v,T)},n.set(o,d),o.addEventListener("dispose",I)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let u=0;for(let E=0;E<l.length;E++)u+=l[E];let x=o.morphTargetsRelative?1:1-u;c.getUniforms().setValue(i,"morphTargetBaseInfluence",x),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",d.texture,t),c.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function Om(i,e,t,n,s){let r=new WeakMap;function a(l){let h=s.render.frame,p=l.geometry,d=e.get(l,p);if(r.get(d)!==h&&(e.update(d),r.set(d,h)),l.isInstancedMesh&&(l.hasEventListener("dispose",c)===!1&&l.addEventListener("dispose",c),r.get(l)!==h&&(t.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,i.ARRAY_BUFFER),r.set(l,h))),l.isSkinnedMesh){let u=l.skeleton;r.get(u)!==h&&(u.update(),r.set(u,h))}return d}function o(){r=new WeakMap}function c(l){let h=l.target;h.removeEventListener("dispose",c),n.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:a,dispose:o}}var Bm={[vl]:"LINEAR_TONE_MAPPING",[yl]:"REINHARD_TONE_MAPPING",[bl]:"CINEON_TONE_MAPPING",[Ml]:"ACES_FILMIC_TONE_MAPPING",[wl]:"AGX_TONE_MAPPING",[El]:"NEUTRAL_TONE_MAPPING",[Sl]:"CUSTOM_TONE_MAPPING"};function km(i,e,t,n,s,r){let a=new Tn(e,t,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,c=null,l=null,h=new St;h.setAttribute("position",new At([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new At([0,2,0,0,2,0],2));let p=new Ma({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),d=new _n(h,p),u=new Ua(-1,1,1,-1,0,1),x=null,E=null,g=!1,m,y=null,A=[],v=!1;this.setSize=function(T,b){a.setSize(T,b),o!==null&&o.setSize(T,b),c!==null&&c.setSize(T,b);for(let f=0;f<A.length;f++){let w=A[f];w.setSize&&w.setSize(T,b)}},this.setEffects=function(T){A=T,v=A.length>0&&A[0].isRenderPass===!0;let b=a.width,f=a.height;A.length>0&&o===null&&(o=new Tn(b,f,{type:Gn,depthBuffer:!1,stencilBuffer:!1}),c=new Tn(b,f,{type:Gn,depthBuffer:!1,stencilBuffer:!1}));let w=s===!0&&A.some(I=>I.needsDepthTexture===!0);w!==(a.depthTexture!==null)&&(w===!0&&l===null&&(l=new hi(b,f),r===!0&&(l.format=ui,l.type=Wi)),a.dispose(),a.depthTexture=w?l:null,a.resolveDepthBuffer=w,a.storeMultisampledDepthBuffer=w);for(let I=0;I<A.length;I++){let P=A[I];P.setSize&&P.setSize(b,f),w&&P.needsDepthTexture===!0&&P.setDepthTexture&&P.setDepthTexture(l)}},this.begin=function(T,b){if(g||T.toneMapping===$n&&A.length===0)return!1;if(y=b,b!==null){let f=b.width,w=b.height;(a.width!==f||a.height!==w)&&this.setSize(f,w)}return v===!1&&T.setRenderTarget(a),m=T.toneMapping,T.toneMapping=$n,!0},this.hasRenderPass=function(){return v},this.end=function(T,b){T.toneMapping=m,g=!0;let f=a,w=o;for(let I=0;I<A.length;I++){let P=A[I];P.enabled!==!1&&(P.render(T,w,f,b),P.needsSwap!==!1&&(f=w,w=w===o?c:o))}if(x!==T.outputColorSpace||E!==T.toneMapping){x=T.outputColorSpace,E=T.toneMapping,p.defines={},ht.getTransfer(x)===vt&&(p.defines.SRGB_TRANSFER="");let I=Bm[E];I&&(p.defines[I]=""),p.needsUpdate=!0}p.uniforms.tDiffuse.value=f.texture,T.setRenderTarget(y),T.render(d,u),y=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),c!==null&&c.dispose(),h.dispose(),p.dispose()}}var ld=new mn,cd=new hi(1,1),hd=new Qs(1),dd=new Ys,ud=new ma,pd=new Ks,Hh=[],Gh=[],Vh=new Float32Array(16),Wh=new Float32Array(9),Xh=new Float32Array(4);function Ts(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=Hh[s];if(r===void 0&&(r=new Float32Array(s),Hh[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function Xt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Yt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function Ao(i,e){let t=Gh[e];t===void 0&&(t=new Int32Array(e),Gh[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function zm(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function Hm(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Xt(t,e))return;i.uniform2fv(this.addr,e),Yt(t,e)}}function Gm(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Xt(t,e))return;i.uniform3fv(this.addr,e),Yt(t,e)}}function Vm(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Xt(t,e))return;i.uniform4fv(this.addr,e),Yt(t,e)}}function Wm(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Xt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Yt(t,e)}else{if(Xt(t,n))return;Xh.set(n),i.uniformMatrix2fv(this.addr,!1,Xh),Yt(t,n)}}function Xm(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Xt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Yt(t,e)}else{if(Xt(t,n))return;Wh.set(n),i.uniformMatrix3fv(this.addr,!1,Wh),Yt(t,n)}}function Ym(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Xt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Yt(t,e)}else{if(Xt(t,n))return;Vh.set(n),i.uniformMatrix4fv(this.addr,!1,Vh),Yt(t,n)}}function qm(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function $m(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Xt(t,e))return;i.uniform2iv(this.addr,e),Yt(t,e)}}function Zm(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Xt(t,e))return;i.uniform3iv(this.addr,e),Yt(t,e)}}function Jm(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Xt(t,e))return;i.uniform4iv(this.addr,e),Yt(t,e)}}function Km(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function jm(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Xt(t,e))return;i.uniform2uiv(this.addr,e),Yt(t,e)}}function Qm(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Xt(t,e))return;i.uniform3uiv(this.addr,e),Yt(t,e)}}function eg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Xt(t,e))return;i.uniform4uiv(this.addr,e),Yt(t,e)}}function Co(i){return i.version===0&&(i.compareFunction=Ol,i.needsUpdate=!0),i}function tg(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=Co(cd):r=ld,t.setTexture2D(e||r,s)}function ng(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||ud,s)}function ig(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=Co(hd):r=pd,t.setTextureCube(e||r,s)}function sg(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||dd,s)}function rg(i){switch(i){case 5126:return zm;case 35664:return Hm;case 35665:return Gm;case 35666:return Vm;case 35674:return Wm;case 35675:return Xm;case 35676:return Ym;case 5124:case 35670:return qm;case 35667:case 35671:return $m;case 35668:case 35672:return Zm;case 35669:case 35673:return Jm;case 5125:return Km;case 36294:return jm;case 36295:return Qm;case 36296:return eg;case 35678:case 36198:case 36298:case 36306:case 35682:return tg;case 35679:case 36299:case 36307:return ng;case 35680:case 36300:case 36308:case 36293:return ig;case 36289:case 36303:case 36311:case 36292:return sg}}function ag(i,e){i.uniform1fv(this.addr,e)}function og(i,e){let t=Ts(e,this.size,2);i.uniform2fv(this.addr,t)}function lg(i,e){let t=Ts(e,this.size,3);i.uniform3fv(this.addr,t)}function cg(i,e){let t=Ts(e,this.size,4);i.uniform4fv(this.addr,t)}function hg(i,e){let t=Ts(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function dg(i,e){let t=Ts(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function ug(i,e){let t=Ts(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function pg(i,e){i.uniform1iv(this.addr,e)}function fg(i,e){i.uniform2iv(this.addr,e)}function mg(i,e){i.uniform3iv(this.addr,e)}function gg(i,e){i.uniform4iv(this.addr,e)}function xg(i,e){i.uniform1uiv(this.addr,e)}function _g(i,e){i.uniform2uiv(this.addr,e)}function vg(i,e){i.uniform3uiv(this.addr,e)}function yg(i,e){i.uniform4uiv(this.addr,e)}function bg(i,e,t){let n=this.cache,s=e.length,r=Ao(t,s);Xt(n,r)||(i.uniform1iv(this.addr,r),Yt(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=Co(cd):a=ld;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function Mg(i,e,t){let n=this.cache,s=e.length,r=Ao(t,s);Xt(n,r)||(i.uniform1iv(this.addr,r),Yt(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||ud,r[a])}function Sg(i,e,t){let n=this.cache,s=e.length,r=Ao(t,s);Xt(n,r)||(i.uniform1iv(this.addr,r),Yt(n,r));let a;this.type===i.SAMPLER_CUBE_SHADOW?a=Co(hd):a=pd;for(let o=0;o!==s;++o)t.setTextureCube(e[o]||a,r[o])}function wg(i,e,t){let n=this.cache,s=e.length,r=Ao(t,s);Xt(n,r)||(i.uniform1iv(this.addr,r),Yt(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||dd,r[a])}function Eg(i){switch(i){case 5126:return ag;case 35664:return og;case 35665:return lg;case 35666:return cg;case 35674:return hg;case 35675:return dg;case 35676:return ug;case 5124:case 35670:return pg;case 35667:case 35671:return fg;case 35668:case 35672:return mg;case 35669:case 35673:return gg;case 5125:return xg;case 36294:return _g;case 36295:return vg;case 36296:return yg;case 35678:case 36198:case 36298:case 36306:case 35682:return bg;case 35679:case 36299:case 36307:return Mg;case 35680:case 36300:case 36308:case 36293:return Sg;case 36289:case 36303:case 36311:case 36292:return wg}}var Jl=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=rg(t.type)}},Kl=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Eg(t.type)}},jl=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],n)}}},$l=/(\w+)(\])?(\[|\.)?/g;function Yh(i,e){i.seq.push(e),i.map[e.id]=e}function Tg(i,e,t){let n=i.name,s=n.length;for($l.lastIndex=0;;){let r=$l.exec(n),a=$l.lastIndex,o=r[1],c=r[2]==="]",l=r[3];if(c&&(o=o|0),l===void 0||l==="["&&a+2===s){Yh(t,l===void 0?new Jl(o,i,e):new Kl(o,i,e));break}else{let p=t.map[o];p===void 0&&(p=new jl(o),Yh(t,p)),t=p}}}var Es=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=e.getActiveUniform(t,a),c=e.getUniformLocation(t,o.name);Tg(o,c,this)}let s=[],r=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],c=n[o.id];c.needsUpdate!==!1&&o.setValue(e,c.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&n.push(a)}return n}};function qh(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var Ag=37297,Cg=0;function Rg(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}var $h=new tt;function Ig(i){ht._getMatrix($h,ht.workingColorSpace,i);let e=`mat3( ${$h.elements.map(t=>t.toFixed(4))} )`;switch(ht.getTransfer(i)){case Vs:return[e,"LinearTransferOETF"];case vt:return[e,"sRGBTransferOETF"];default:return We("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function Zh(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+Rg(i.getShaderSource(e),o)}else return r}function Pg(i,e){let t=Ig(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var Ng={[vl]:"Linear",[yl]:"Reinhard",[bl]:"Cineon",[Ml]:"ACESFilmic",[wl]:"AgX",[El]:"Neutral",[Sl]:"Custom"};function Lg(i,e){let t=Ng[e];return t===void 0?(We("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var wo=new U;function Dg(){ht.getLuminanceCoefficients(wo);let i=wo.x.toFixed(4),e=wo.y.toFixed(4),t=wo.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Ug(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Mr).join(`
`)}function Fg(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function Og(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function Mr(i){return i!==""}function Jh(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function Kh(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var Bg=/^[ \t]*#include +<([\w\d./]+)>/gm;function Ql(i){return i.replace(Bg,kg)}function kg(i,e){let t=at[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return Ql(t)}var zg=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function jh(i){return i.replace(zg,Hg)}function Hg(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Qh(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var Gg={[pr]:"SHADOWMAP_TYPE_PCF",[ys]:"SHADOWMAP_TYPE_VSM"};function Vg(i){return Gg[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var Wg={[Ms]:"ENVMAP_MODE_REFRACTION"};function Xg(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":Wg[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var Yg={[_l]:"ENVMAP_BLENDING_MULTIPLY",[mh]:"ENVMAP_BLENDING_MIX",[gh]:"ENVMAP_BLENDING_ADD"};function qg(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":Yg[i.combine]||"ENVMAP_BLENDING_NONE"}function $g(i,e,t,n){let s=i.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,c=Vg(t),l=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=Xg(t),p=qg(t),d=Ug(t),u=Fg(r),x=s.createProgram(),E,g,m=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(E=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,u].filter(Mr).join(`
`),E.length>0&&(E+=`
`),g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,u].filter(Mr).join(`
`),g.length>0&&(g+=`
`)):(E=[Qh(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,u,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Mr).join(`
`),g=[Qh(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,u,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+h:"",t.envMap?"#define "+p:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==$n?"#define TONE_MAPPING":"",t.toneMapping!==$n?at.tonemapping_pars_fragment:"",t.toneMapping!==$n?Lg("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",at.colorspace_pars_fragment,Pg("linearToOutputTexel",t.outputColorSpace),Dg(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Mr).join(`
`)),a=Ql(a),a=Jh(a,t),a=Kh(a,t),o=Ql(o),o=Jh(o,t),o=Kh(o,t),a=jh(a),o=jh(o),t.isRawShaderMaterial!==!0&&(m=`#version 300 es
`,E=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+E,g=["#define varying in",t.glslVersion===Bl?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Bl?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let y=m+E+a,A=m+g+o,v=qh(s,s.VERTEX_SHADER,y),T=qh(s,s.FRAGMENT_SHADER,A);s.attachShader(x,v),s.attachShader(x,T),t.index0AttributeName!==void 0?s.bindAttribLocation(x,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function b(P){if(i.debug.checkShaderErrors){let F=s.getProgramInfoLog(x)||"",B=s.getShaderInfoLog(v)||"",q=s.getShaderInfoLog(T)||"",N=F.trim(),R=B.trim(),z=q.trim(),H=!0,ie=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(H=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,x,v,T);else{let Y=Zh(s,v,"vertex"),ee=Zh(s,T,"fragment");Ke("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+N+`
`+Y+`
`+ee)}else N!==""?We("WebGLProgram: Program Info Log:",N):(R===""||z==="")&&(ie=!1);ie&&(P.diagnostics={runnable:H,programLog:N,vertexShader:{log:R,prefix:E},fragmentShader:{log:z,prefix:g}})}s.deleteShader(v),s.deleteShader(T),f=new Es(s,x),w=Og(s,x)}let f;this.getUniforms=function(){return f===void 0&&b(this),f};let w;this.getAttributes=function(){return w===void 0&&b(this),w};let I=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return I===!1&&(I=s.getProgramParameter(x,Ag)),I},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Cg++,this.cacheKey=e,this.usedTimes=1,this.program=x,this.vertexShader=v,this.fragmentShader=T,this}var Zg=0,ec=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new tc(e),t.set(e,n)),n}},tc=class{constructor(e){this.id=Zg++,this.code=e,this.usedTimes=0}};function Jg(i){return i===Ni||i===vr||i===yr}function Kg(i,e,t,n,s,r){let a=new fs,o=new ec,c=new Set,l=[],h=new Map,p=n.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function u(f){return c.add(f),f===0?"uv":`uv${f}`}function x(f,w,I,P,F,B){let q=P.fog,N=F.geometry,R=f.isMeshStandardMaterial||f.isMeshLambertMaterial||f.isMeshPhongMaterial?P.environment:null,z=f.isMeshStandardMaterial||f.isMeshLambertMaterial&&!f.envMap||f.isMeshPhongMaterial&&!f.envMap,H=e.get(f.envMap||R,z),ie=d[f.type],Y=n.precision;f.precision!==null&&(Y=n.getMaxPrecision(f.precision),Y!==f.precision&&We("WebGLProgram.getParameters:",f.precision,"not supported, using",Y,"instead."));let ee=N.morphAttributes.position||N.morphAttributes.normal||N.morphAttributes.color,j=ee!==void 0?ee.length:0,Te=0;N.morphAttributes.position!==void 0&&(Te=1),N.morphAttributes.normal!==void 0&&(Te=2),N.morphAttributes.color!==void 0&&(Te=3);let Fe,K,ae,we;if(ie){let Se=Jn[ie];Fe=Se.vertexShader,K=Se.fragmentShader}else{Fe=f.vertexShader,K=f.fragmentShader;let Se=o.getVertexShaderStage(f),dt=o.getFragmentShaderStage(f);o.update(f,Se,dt),ae=Se.id,we=dt.id}let ge=i.getRenderTarget(),re=i.state.buffers.depth.getReversed(),he=F.isInstancedMesh===!0,$e=F.isBatchedMesh===!0,ke=!!f.map,it=!!f.matcap,Ve=!!H,De=Ve&&H.isPMREMTexture===!0,wt=!!f.aoMap,bt=!!f.lightMap,qe=!!f.bumpMap&&f.wireframe===!1,Z=!!f.normalMap,_e=!!f.displacementMap,ot=!!f.emissiveMap,Et=!!f.metalnessMap,$t=!!f.roughnessMap,Zt=f.anisotropy>0,k=f.clearcoat>0,en=f.diffuseRoughness>0,yt=f.dispersion>0,_t=f.retroreflectivity>0,Me=f.iridescence>0,Mt=f.sheen>0,Ge=f.transmission>0,Ze=Zt&&!!f.anisotropyMap,C=k&&!!f.clearcoatMap,M=k&&!!f.clearcoatNormalMap,W=k&&!!f.clearcoatRoughnessMap,le=en&&!!f.diffuseRoughnessMap,se=Me&&!!f.iridescenceMap,fe=Me&&!!f.iridescenceThicknessMap,ve=Mt&&!!f.sheenColorMap,J=Mt&&!!f.sheenRoughnessMap,te=!!f.specularMap,ce=!!f.specularColorMap,D=!!f.specularIntensityMap,ne=Ge&&!!f.transmissionMap,$=Ge&&!!f.thicknessMap,me=!!f.gradientMap,ue=!!f.alphaMap,pe=f.alphaTest>0,Le=!!f.alphaHash,Je=!!f.extensions,de=$n;f.toneMapped&&(ge===null||ge.isXRRenderTarget===!0)&&(de=i.toneMapping);let ze=De?H.isCompressedCubeTexture?H.image[0].mipmaps:H.mipmaps:null,je={shaderID:ie,shaderType:f.type,shaderName:f.name,vertexShader:Fe,fragmentShader:K,defines:f.defines,customVertexShaderID:ae,customFragmentShaderID:we,isRawShaderMaterial:f.isRawShaderMaterial===!0,glslVersion:f.glslVersion,precision:Y,batching:$e,batchingColor:$e&&F._colorsTexture!==null,instancing:he,instancingColor:he&&F.instanceColor!==null,instancingMorph:he&&F.morphTexture!==null,outputColorSpace:ge===null?i.outputColorSpace:ge.isXRRenderTarget===!0?ge.texture.colorSpace:ht.workingColorSpace,alphaToCoverage:!!f.alphaToCoverage,map:ke,matcap:it,envMap:Ve,envMapMode:Ve&&H.mapping,envMapPMREM:De,envMapMaxLod:De?ze.length-1:null,envMapSize:De?ze[0].width:null,aoMap:wt,lightMap:bt,bumpMap:qe,normalMap:Z,displacementMap:_e,emissiveMap:ot,normalMapObjectSpace:Z&&f.normalMapType===vh,normalMapTangentSpace:Z&&f.normalMapType===Dl,packedNormalMap:Z&&f.normalMapType===Dl&&Jg(f.normalMap.format),metalnessMap:Et,roughnessMap:$t,anisotropy:Zt,anisotropyMap:Ze,clearcoat:k,clearcoatMap:C,clearcoatNormalMap:M,clearcoatRoughnessMap:W,diffuseRoughness:en,diffuseRoughnessMap:le,dispersion:yt,retroreflection:_t,iridescence:Me,iridescenceMap:se,iridescenceThicknessMap:fe,sheen:Mt,sheenColorMap:ve,sheenRoughnessMap:J,specularMap:te,specularColorMap:ce,specularIntensityMap:D,transmission:Ge,transmissionMap:ne,thicknessMap:$,gradientMap:me,opaque:f.transparent===!1&&f.blending===bs&&f.alphaToCoverage===!1,alphaMap:ue,alphaTest:pe,alphaHash:Le,combine:f.combine,mapUv:ke&&u(f.map.channel),aoMapUv:wt&&u(f.aoMap.channel),lightMapUv:bt&&u(f.lightMap.channel),bumpMapUv:qe&&u(f.bumpMap.channel),normalMapUv:Z&&u(f.normalMap.channel),displacementMapUv:_e&&u(f.displacementMap.channel),emissiveMapUv:ot&&u(f.emissiveMap.channel),metalnessMapUv:Et&&u(f.metalnessMap.channel),roughnessMapUv:$t&&u(f.roughnessMap.channel),anisotropyMapUv:Ze&&u(f.anisotropyMap.channel),clearcoatMapUv:C&&u(f.clearcoatMap.channel),clearcoatNormalMapUv:M&&u(f.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:W&&u(f.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:le&&u(f.diffuseRoughnessMap.channel),iridescenceMapUv:se&&u(f.iridescenceMap.channel),iridescenceThicknessMapUv:fe&&u(f.iridescenceThicknessMap.channel),sheenColorMapUv:ve&&u(f.sheenColorMap.channel),sheenRoughnessMapUv:J&&u(f.sheenRoughnessMap.channel),specularMapUv:te&&u(f.specularMap.channel),specularColorMapUv:ce&&u(f.specularColorMap.channel),specularIntensityMapUv:D&&u(f.specularIntensityMap.channel),transmissionMapUv:ne&&u(f.transmissionMap.channel),thicknessMapUv:$&&u(f.thicknessMap.channel),alphaMapUv:ue&&u(f.alphaMap.channel),vertexTangents:!!N.attributes.tangent&&(Z||Zt),vertexNormals:!!N.attributes.normal,vertexColors:f.vertexColors,vertexAlphas:f.vertexColors===!0&&!!N.attributes.color&&N.attributes.color.itemSize===4,pointsUvs:F.isPoints===!0&&!!N.attributes.uv&&(ke||ue),fog:!!q,useFog:f.fog===!0,fogExp2:!!q&&q.isFogExp2,flatShading:f.wireframe===!1&&(f.flatShading===!0||N.attributes.normal===void 0&&Z===!1&&(f.isMeshLambertMaterial||f.isMeshPhongMaterial||f.isMeshStandardMaterial||f.isMeshPhysicalMaterial)),sizeAttenuation:f.sizeAttenuation===!0,logarithmicDepthBuffer:p,reversedDepthBuffer:re,skinning:F.isSkinnedMesh===!0,hasPositionAttribute:N.attributes.position!==void 0,morphTargets:N.morphAttributes.position!==void 0,morphNormals:N.morphAttributes.normal!==void 0,morphColors:N.morphAttributes.color!==void 0,morphTargetsCount:j,morphTextureStride:Te,numSunLights:w.sun.length,numDirLights:w.directional.length,numPointLights:w.point.length,numSpotLights:w.spot.length,numSpotLightMaps:w.spotLightMap.length,numRectAreaLights:w.rectArea.length,numHemiLights:w.hemi.length,numSunLightShadows:w.sunShadowMap.length,numDirLightShadows:w.directionalShadowMap.length,numPointLightShadows:w.pointShadowMap.length,numSpotLightShadows:w.spotShadowMap.length,numSpotLightShadowsWithMaps:w.numSpotLightShadowsWithMaps,numLightProbes:w.numLightProbes,numLightProbeGrids:B.filter(Se=>Se.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:f.dithering,shadowMapEnabled:i.shadowMap.enabled&&I.length>0,shadowMapType:i.shadowMap.type,toneMapping:de,decodeVideoTexture:ke&&f.map.isVideoTexture===!0&&ht.getTransfer(f.map.colorSpace)===vt,decodeVideoTextureEmissive:ot&&f.emissiveMap.isVideoTexture===!0&&ht.getTransfer(f.emissiveMap.colorSpace)===vt,premultipliedAlpha:f.premultipliedAlpha,doubleSided:f.side===Ln,flipSided:f.side===gn,useDepthPacking:f.depthPacking>=0,depthPacking:f.depthPacking||0,index0AttributeName:f.index0AttributeName,extensionClipCullDistance:Je&&f.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Je&&f.extensions.multiDraw===!0||$e)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:f.customProgramCacheKey()};return je.vertexUv1s=c.has(1),je.vertexUv2s=c.has(2),je.vertexUv3s=c.has(3),c.clear(),je}function E(f){let w=[];if(f.shaderID?w.push(f.shaderID):(w.push(f.customVertexShaderID),w.push(f.customFragmentShaderID)),f.defines!==void 0)for(let I in f.defines)w.push(I),w.push(f.defines[I]);return f.isRawShaderMaterial===!1&&(g(w,f),m(w,f),w.push(i.outputColorSpace)),w.push(f.customProgramCacheKey),w.join()}function g(f,w){f.push(w.precision),f.push(w.outputColorSpace),f.push(w.envMapMode),f.push(w.envMapPMREM),f.push(w.envMapMaxLod),f.push(w.envMapSize),f.push(w.mapUv),f.push(w.alphaMapUv),f.push(w.lightMapUv),f.push(w.aoMapUv),f.push(w.bumpMapUv),f.push(w.normalMapUv),f.push(w.displacementMapUv),f.push(w.emissiveMapUv),f.push(w.metalnessMapUv),f.push(w.roughnessMapUv),f.push(w.anisotropyMapUv),f.push(w.clearcoatMapUv),f.push(w.clearcoatNormalMapUv),f.push(w.clearcoatRoughnessMapUv),f.push(w.diffuseRoughnessMapUv),f.push(w.iridescenceMapUv),f.push(w.iridescenceThicknessMapUv),f.push(w.sheenColorMapUv),f.push(w.sheenRoughnessMapUv),f.push(w.specularMapUv),f.push(w.specularColorMapUv),f.push(w.specularIntensityMapUv),f.push(w.transmissionMapUv),f.push(w.thicknessMapUv),f.push(w.combine),f.push(w.fogExp2),f.push(w.sizeAttenuation),f.push(w.morphTargetsCount),f.push(w.numSunLights),f.push(w.numDirLights),f.push(w.numPointLights),f.push(w.numSpotLights),f.push(w.numSpotLightMaps),f.push(w.numHemiLights),f.push(w.numRectAreaLights),f.push(w.numSunLightShadows),f.push(w.numDirLightShadows),f.push(w.numPointLightShadows),f.push(w.numSpotLightShadows),f.push(w.numSpotLightShadowsWithMaps),f.push(w.numLightProbes),f.push(w.numLightProbeGrids),f.push(w.shadowMapType),f.push(w.toneMapping),f.push(w.numClippingPlanes),f.push(w.numClipIntersection),f.push(w.depthPacking)}function m(f,w){a.disableAll(),w.instancing&&a.enable(0),w.instancingColor&&a.enable(1),w.instancingMorph&&a.enable(2),w.matcap&&a.enable(3),w.envMap&&a.enable(4),w.normalMapObjectSpace&&a.enable(5),w.normalMapTangentSpace&&a.enable(6),w.clearcoat&&a.enable(7),w.iridescence&&a.enable(8),w.alphaTest&&a.enable(9),w.vertexColors&&a.enable(10),w.vertexAlphas&&a.enable(11),w.vertexUv1s&&a.enable(12),w.vertexUv2s&&a.enable(13),w.vertexUv3s&&a.enable(14),w.vertexTangents&&a.enable(15),w.anisotropy&&a.enable(16),w.alphaHash&&a.enable(17),w.batching&&a.enable(18),w.dispersion&&a.enable(19),w.retroreflection&&a.enable(24),w.diffuseRoughness&&a.enable(25),w.batchingColor&&a.enable(20),w.gradientMap&&a.enable(21),w.packedNormalMap&&a.enable(22),w.vertexNormals&&a.enable(23),f.push(a.mask),a.disableAll(),w.fog&&a.enable(0),w.useFog&&a.enable(1),w.flatShading&&a.enable(2),w.logarithmicDepthBuffer&&a.enable(3),w.reversedDepthBuffer&&a.enable(4),w.skinning&&a.enable(5),w.morphTargets&&a.enable(6),w.morphNormals&&a.enable(7),w.morphColors&&a.enable(8),w.premultipliedAlpha&&a.enable(9),w.shadowMapEnabled&&a.enable(10),w.doubleSided&&a.enable(11),w.flipSided&&a.enable(12),w.useDepthPacking&&a.enable(13),w.dithering&&a.enable(14),w.transmission&&a.enable(15),w.sheen&&a.enable(16),w.opaque&&a.enable(17),w.pointsUvs&&a.enable(18),w.decodeVideoTexture&&a.enable(19),w.decodeVideoTextureEmissive&&a.enable(20),w.alphaToCoverage&&a.enable(21),w.numLightProbeGrids>0&&a.enable(22),w.hasPositionAttribute&&a.enable(23),f.push(a.mask)}function y(f){let w=d[f.type],I;if(w){let P=Jn[w];I=Dh.clone(P.uniforms)}else I=f.uniforms;return I}function A(f,w){let I=h.get(w);return I!==void 0?++I.usedTimes:(I=new $g(i,w,f,s),l.push(I),h.set(w,I)),I}function v(f){if(--f.usedTimes===0){let w=l.indexOf(f);l[w]=l[l.length-1],l.pop(),h.delete(f.cacheKey),f.destroy()}}function T(f){o.remove(f)}function b(){o.dispose()}return{getParameters:x,getProgramCacheKey:E,getUniforms:y,acquireProgram:A,releaseProgram:v,releaseShaderCache:T,programs:l,dispose:b}}function jg(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,c){i.get(a)[o]=c}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function Qg(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function ed(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function td(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(d){let u=0;return d.isInstancedMesh&&(u+=2),d.isSkinnedMesh&&(u+=1),u}function o(d,u,x,E,g,m){let y=i[e];return y===void 0?(y={id:d.id,object:d,geometry:u,material:x,materialVariant:a(d),groupOrder:E,renderOrder:d.renderOrder,z:g,group:m},i[e]=y):(y.id=d.id,y.object=d,y.geometry=u,y.material=x,y.materialVariant=a(d),y.groupOrder=E,y.renderOrder=d.renderOrder,y.z=g,y.group=m),e++,y}function c(d,u,x,E,g,m,y){y.reversedDepth===!0&&(g=-g);let A=o(d,u,x,E,g,m);x.transmission>0?n.push(A):x.transparent===!0?s.push(A):t.push(A)}function l(d,u,x,E,g,m){let y=o(d,u,x,E,g,m);x.transmission>0?n.unshift(y):x.transparent===!0?s.unshift(y):t.unshift(y)}function h(d,u){t.length>1&&t.sort(d||Qg),n.length>1&&n.sort(u||ed),s.length>1&&s.sort(u||ed)}function p(){for(let d=e,u=i.length;d<u;d++){let x=i[d];if(x.id===null)break;x.id=null,x.object=null,x.geometry=null,x.material=null,x.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:c,unshift:l,finish:p,sort:h}}function e0(){let i=new WeakMap;function e(n,s){let r=i.get(n),a;return r===void 0?(a=new td,i.set(n,[a])):s>=r.length?(a=new td,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function t0(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new U,color:new ut};break;case"SpotLight":t={position:new U,direction:new U,color:new ut,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new U,color:new ut,distance:0,decay:0};break;case"HemisphereLight":t={direction:new U,skyColor:new ut,groundColor:new ut};break;case"RectAreaLight":t={color:new ut,position:new U,halfWidth:new U,halfHeight:new U};break}return i[e.id]=t,t}}}function n0(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ye};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ye};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ye,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var i0=0;function s0(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function r0(i){let e=new t0,t=n0(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new U);let s=new U,r=new Rt,a=new Rt;function o(l){let h=0,p=0,d=0;for(let B=0;B<9;B++)n.probe[B].set(0,0,0);let u=0,x=0,E=0,g=0,m=0,y=0,A=0,v=0,T=0,b=0,f=0,w=0,I=0,P=0;l.sort(s0);for(let B=0,q=l.length;B<q;B++){let N=l[B],R=N.color,z=N.intensity,H=N.distance,ie=null;if(N.shadow&&N.shadow.map&&(N.shadow.map.texture.format===Ni?ie=N.shadow.map.texture:ie=N.shadow.map.depthTexture||N.shadow.map.texture),N.isAmbientLight)h+=R.r*z,p+=R.g*z,d+=R.b*z;else if(N.isLightProbe){for(let Y=0;Y<9;Y++)n.probe[Y].addScaledVector(N.sh.coefficients[Y],z);P++}else if(N.isSunLight){let Y=e.get(N);if(Y.color.copy(N.color).multiplyScalar(N.intensity),N.castShadow){let ee=N.shadow,j=t.get(N);j.shadowIntensity=ee.intensity,j.shadowBias=ee.bias,j.shadowNormalBias=ee.normalBias,j.shadowRadius=ee.radius,j.shadowMapSize.copy(ee.mapSize).multiply(ee.getFrameExtents()),n.sunShadow[x]=j,n.sunShadowMap[x]=ie;let Te=ee.getViewportCount();for(let Fe=0;Fe<Te;Fe++)n.sunShadowMatrix[E+Fe]=ee.getMatrix(Fe),n.sunShadowCascade[E+Fe]=ee._cascadeData[Fe];E+=Te,x++}n.sun[u]=Y,u++}else if(N.isDirectionalLight){let Y=e.get(N);if(Y.color.copy(N.color).multiplyScalar(N.intensity),N.castShadow){let ee=N.shadow,j=t.get(N);j.shadowIntensity=ee.intensity,j.shadowBias=ee.bias,j.shadowNormalBias=ee.normalBias,j.shadowRadius=ee.radius,j.shadowMapSize=ee.mapSize,n.directionalShadow[g]=j,n.directionalShadowMap[g]=ie,n.directionalShadowMatrix[g]=N.shadow.matrix,T++}n.directional[g]=Y,g++}else if(N.isSpotLight){let Y=e.get(N);Y.position.setFromMatrixPosition(N.matrixWorld),Y.color.copy(R).multiplyScalar(z),Y.distance=H,Y.coneCos=Math.cos(N.angle),Y.penumbraCos=Math.cos(N.angle*(1-N.penumbra)),Y.decay=N.decay,n.spot[y]=Y;let ee=N.shadow;if(N.map&&(n.spotLightMap[w]=N.map,w++,ee.updateMatrices(N),N.castShadow&&I++),n.spotLightMatrix[y]=ee.matrix,N.castShadow){let j=t.get(N);j.shadowIntensity=ee.intensity,j.shadowBias=ee.bias,j.shadowNormalBias=ee.normalBias,j.shadowRadius=ee.radius,j.shadowMapSize=ee.mapSize,n.spotShadow[y]=j,n.spotShadowMap[y]=ie,f++}y++}else if(N.isRectAreaLight){let Y=e.get(N);Y.color.copy(R).multiplyScalar(z),Y.halfWidth.set(N.width*.5,0,0),Y.halfHeight.set(0,N.height*.5,0),n.rectArea[A]=Y,A++}else if(N.isPointLight){let Y=e.get(N);if(Y.color.copy(N.color).multiplyScalar(N.intensity),Y.distance=N.distance,Y.decay=N.decay,N.castShadow){let ee=N.shadow,j=t.get(N);j.shadowIntensity=ee.intensity,j.shadowBias=ee.bias,j.shadowNormalBias=ee.normalBias,j.shadowRadius=ee.radius,j.shadowMapSize=ee.mapSize,j.shadowCameraNear=ee.camera.near,j.shadowCameraFar=ee.camera.far,n.pointShadow[m]=j,n.pointShadowMap[m]=ie,n.pointShadowMatrix[m]=N.shadow.matrix,b++}n.point[m]=Y,m++}else if(N.isHemisphereLight){let Y=e.get(N);Y.skyColor.copy(N.color).multiplyScalar(z),Y.groundColor.copy(N.groundColor).multiplyScalar(z),n.hemi[v]=Y,v++}}A>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Re.LTC_FLOAT_1,n.rectAreaLTC2=Re.LTC_FLOAT_2):(n.rectAreaLTC1=Re.LTC_HALF_1,n.rectAreaLTC2=Re.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=p,n.ambient[2]=d;let F=n.hash;(F.sunLength!==u||F.directionalLength!==g||F.pointLength!==m||F.spotLength!==y||F.rectAreaLength!==A||F.hemiLength!==v||F.numSunShadows!==x||F.numDirectionalShadows!==T||F.numPointShadows!==b||F.numSpotShadows!==f||F.numSpotMaps!==w||F.numLightProbes!==P)&&(n.sun.length=u,n.directional.length=g,n.spot.length=y,n.rectArea.length=A,n.point.length=m,n.hemi.length=v,n.sunShadow.length=x,n.sunShadowMap.length=x,n.sunShadowMatrix.length=E,n.sunShadowCascade.length=E,n.directionalShadow.length=T,n.directionalShadowMap.length=T,n.directionalShadowMatrix.length=T,n.pointShadow.length=b,n.pointShadowMap.length=b,n.pointShadowMatrix.length=b,n.spotShadow.length=f,n.spotShadowMap.length=f,n.spotLightMatrix.length=f+w-I,n.spotLightMap.length=w,n.numSpotLightShadowsWithMaps=I,n.numLightProbes=P,F.sunLength=u,F.directionalLength=g,F.pointLength=m,F.spotLength=y,F.rectAreaLength=A,F.hemiLength=v,F.numSunShadows=x,F.numDirectionalShadows=T,F.numPointShadows=b,F.numSpotShadows=f,F.numSpotMaps=w,F.numLightProbes=P,n.version=i0++)}function c(l,h){let p=0,d=0,u=0,x=0,E=0,g=0,m=h.matrixWorldInverse;for(let y=0,A=l.length;y<A;y++){let v=l[y];if(v.isSunLight){let T=n.sun[p];T.direction.setFromMatrixPosition(v.matrixWorld),T.direction.transformDirection(m),p++}else if(v.isDirectionalLight){let T=n.directional[d];T.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),T.direction.sub(s),T.direction.transformDirection(m),d++}else if(v.isSpotLight){let T=n.spot[x];T.position.setFromMatrixPosition(v.matrixWorld),T.position.applyMatrix4(m),T.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),T.direction.sub(s),T.direction.transformDirection(m),x++}else if(v.isRectAreaLight){let T=n.rectArea[E];T.position.setFromMatrixPosition(v.matrixWorld),T.position.applyMatrix4(m),a.identity(),r.copy(v.matrixWorld),r.premultiply(m),a.extractRotation(r),T.halfWidth.set(v.width*.5,0,0),T.halfHeight.set(0,v.height*.5,0),T.halfWidth.applyMatrix4(a),T.halfHeight.applyMatrix4(a),E++}else if(v.isPointLight){let T=n.point[u];T.position.setFromMatrixPosition(v.matrixWorld),T.position.applyMatrix4(m),u++}else if(v.isHemisphereLight){let T=n.hemi[g];T.direction.setFromMatrixPosition(v.matrixWorld),T.direction.transformDirection(m),g++}}}return{setup:o,setupView:c,state:n}}function nd(i){let e=new r0(i),t=[],n=[],s=[];function r(p){h.camera=p,t.length=0,n.length=0,s.length=0}function a(p){p.isLightProbeGrid?s.push(p):t.push(p)}function o(p){n.push(p)}function c(){e.setup(t),s.sort((p,d)=>p.priority-d.priority||p.id-d.id)}function l(p){e.setupView(t,p)}let h={lightsArray:t,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:c,setupLightsView:l,pushLight:a,pushShadow:o}}function a0(i){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new nd(i),e.set(s,[o])):r>=a.length?(o=new nd(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}var o0=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,l0=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,c0=[new U(1,0,0),new U(-1,0,0),new U(0,1,0),new U(0,-1,0),new U(0,0,1),new U(0,0,-1)],h0=[new U(0,-1,0),new U(0,-1,0),new U(0,0,1),new U(0,0,-1),new U(0,-1,0),new U(0,-1,0)],id=new Rt,br=new U,Zl=new U;function d0(i,e,t){let n=new zi,s=new Ye,r=new Ye,a=new kt,o=new Sa,c=new wa,l={},h=t.maxTextureSize,p={[qn]:gn,[gn]:qn,[Ln]:Ln},d=new Yn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ye},radius:{value:4}},vertexShader:o0,fragmentShader:l0}),u=d.clone();u.defines.HORIZONTAL_PASS=1;let x=new St;x.setAttribute("position",new wn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let E=new _n(x,d),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=pr;let m=this.type;this.render=function(b,f,w){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||b.length===0)return;this.type===Jc&&(We("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=pr);let I=i.getRenderTarget(),P=i.getActiveCubeFace(),F=i.getActiveMipmapLevel(),B=i.state;B.setBlending(Hi),B.buffers.depth.getReversed()===!0?B.buffers.color.setClear(0,0,0,0):B.buffers.color.setClear(1,1,1,1),B.buffers.depth.setTest(!0),B.setScissorTest(!1);let q=m!==this.type;q&&f.traverse(function(N){N.material&&(Array.isArray(N.material)?N.material.forEach(R=>R.needsUpdate=!0):N.material.needsUpdate=!0)});for(let N=0,R=b.length;N<R;N++){let z=b[N],H=z.shadow;if(H===void 0){We("WebGLShadowMap:",z,"has no shadow.");continue}if(H.autoUpdate===!1&&H.needsUpdate===!1)continue;s.copy(H.mapSize);let ie=H.getFrameExtents();s.multiply(ie),r.copy(H.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/ie.x),s.x=r.x*ie.x,H.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/ie.y),s.y=r.y*ie.y,H.mapSize.y=r.y));let Y=i.state.buffers.depth.getReversed();if(H.camera._reversedDepth=Y,H.map===null||q===!0){if(H.map!==null&&(H.map.depthTexture!==null&&(H.map.depthTexture.dispose(),H.map.depthTexture=null),H.map.dispose()),this.type===ys){if(z.isPointLight){We("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}H.map=new Tn(s.x,s.y,{format:Ni,type:Gn,minFilter:fn,magFilter:fn,generateMipmaps:!1}),H.map.texture.name=z.name+".shadowMap",H.map.depthTexture=new hi(s.x,s.y,Hn),H.map.depthTexture.name=z.name+".shadowMapDepth",H.map.depthTexture.format=ai,H.map.depthTexture.compareFunction=null,H.map.depthTexture.minFilter=Qt,H.map.depthTexture.magFilter=Qt}else z.isPointLight?(H.map=new Sr(s.x),H.map.depthTexture=new Qs(s.x,zn)):(H.map=new Tn(s.x,s.y),H.map.depthTexture=new hi(s.x,s.y,zn)),H.map.depthTexture.name=z.name+".shadowMap",H.map.depthTexture.format=ai,this.type===pr?(H.map.depthTexture.compareFunction=Y?Fl:Ul,H.map.depthTexture.minFilter=fn,H.map.depthTexture.magFilter=fn):(H.map.depthTexture.compareFunction=null,H.map.depthTexture.minFilter=Qt,H.map.depthTexture.magFilter=Qt);H.camera.updateProjectionMatrix()}H.map.isWebGLCubeRenderTarget!==!0&&(H.map.width!==s.x||H.map.height!==s.y)&&H.map.setSize(s.x,s.y);let ee=H.map.isWebGLCubeRenderTarget?6:H.getViewportCount();z.isPointLight!==!0&&H.updateMatrices(z,w);let j=(H.camera.layers.mask&4294967294)!==0?H.camera.layers:w.layers;for(let Te=0;Te<ee;Te++){let Fe=H.getCamera(Te);if(z.isPointLight){let K=H.camera,ae=H.matrix,we=z.distance||K.far;we!==K.far&&(K.far=we,K.updateProjectionMatrix()),br.setFromMatrixPosition(z.matrixWorld),K.position.copy(br),Zl.copy(K.position),Zl.add(c0[Te]),K.up.copy(h0[Te]),K.lookAt(Zl),K.updateMatrixWorld(),ae.makeTranslation(-br.x,-br.y,-br.z),id.multiplyMatrices(K.projectionMatrix,K.matrixWorldInverse),H._frustum.setFromProjectionMatrix(id,K.coordinateSystem,K.reversedDepth)}if(H.map.isWebGLCubeRenderTarget)i.setRenderTarget(H.map,Te),i.clear();else{Te===0&&(i.setRenderTarget(H.map),i.clear());let K=H.getViewport(Te);a.set(r.x*K.x,r.y*K.y,r.x*K.z,r.y*K.w),B.viewport(a)}n=H.getFrustum(Te),v(f,w,Fe,z,j,this.type)}H.isPointLightShadow!==!0&&this.type===ys&&y(H,w),H.needsUpdate=!1}m=this.type,g.needsUpdate=!1,i.setRenderTarget(I,P,F)};function y(b,f){let w=e.update(E);d.defines.VSM_SAMPLES!==b.blurSamples&&(d.defines.VSM_SAMPLES=b.blurSamples,u.defines.VSM_SAMPLES=b.blurSamples,d.needsUpdate=!0,u.needsUpdate=!0),b.mapPass===null?b.mapPass=new Tn(s.x,s.y,{format:Ni,type:Gn}):(b.mapPass.width!==b.map.width||b.mapPass.height!==b.map.height)&&b.mapPass.setSize(b.map.width,b.map.height),d.uniforms.shadow_pass.value=b.map.depthTexture,d.uniforms.resolution.value.set(b.map.width,b.map.height),d.uniforms.radius.value=b.radius,i.setRenderTarget(b.mapPass),i.clear(),i.renderBufferDirect(f,null,w,d,E,null),u.uniforms.shadow_pass.value=b.mapPass.texture,u.uniforms.resolution.value.set(b.map.width,b.map.height),u.uniforms.radius.value=b.radius,i.setRenderTarget(b.map),i.clear(),i.renderBufferDirect(f,null,w,u,E,null)}function A(b,f,w,I){let P=null,F=w.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(F!==void 0)P=F;else if(P=w.isPointLight===!0?c:o,i.localClippingEnabled&&f.clipShadows===!0&&Array.isArray(f.clippingPlanes)&&f.clippingPlanes.length!==0||f.displacementMap&&f.displacementScale!==0||f.alphaMap&&f.alphaTest>0||f.map&&f.alphaTest>0||f.alphaToCoverage===!0){let B=P.uuid,q=f.uuid,N=l[B];N===void 0&&(N={},l[B]=N);let R=N[q];R===void 0&&(R=P.clone(),N[q]=R,f.addEventListener("dispose",T)),P=R}if(P.visible=f.visible,P.wireframe=f.wireframe,I===ys?P.side=f.shadowSide!==null?f.shadowSide:f.side:P.side=f.shadowSide!==null?f.shadowSide:p[f.side],P.alphaMap=f.alphaMap,P.alphaTest=f.alphaToCoverage===!0?.5:f.alphaTest,P.map=f.map,P.clipShadows=f.clipShadows,P.clippingPlanes=f.clippingPlanes,P.clipIntersection=f.clipIntersection,P.displacementMap=f.displacementMap,P.displacementScale=f.displacementScale,P.displacementBias=f.displacementBias,P.wireframeLinewidth=f.wireframeLinewidth,P.linewidth=f.linewidth,w.isPointLight===!0&&P.isMeshDistanceMaterial===!0){let B=i.properties.get(P);B.light=w}return P}function v(b,f,w,I,P,F){if(b.visible===!1)return;if(b.layers.test(P)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&F===ys)&&(!b.frustumCulled||b.intersectsFrustum(n))){b.modelViewMatrix.multiplyMatrices(w.matrixWorldInverse,b.matrixWorld);let N=e.update(b),R=b.material;if(Array.isArray(R)){let z=N.groups;for(let H=0,ie=z.length;H<ie;H++){let Y=z[H],ee=R[Y.materialIndex];if(ee&&ee.visible){let j=A(b,ee,I,F);b.onBeforeShadow(i,b,f,w,N,j,Y),i.renderBufferDirect(w,null,N,j,b,Y),b.onAfterShadow(i,b,f,w,N,j,Y)}}}else if(R.visible){let z=A(b,R,I,F);b.onBeforeShadow(i,b,f,w,N,z,null),i.renderBufferDirect(w,null,N,z,b,null),b.onAfterShadow(i,b,f,w,N,z,null)}}let q=b.children;for(let N=0,R=q.length;N<R;N++)v(q[N],f,w,I,P,F)}function T(b){b.target.removeEventListener("dispose",T);for(let w in l){let I=l[w],P=b.target.uuid;P in I&&(I[P].dispose(),delete I[P])}}}function u0(i,e){function t(){let D=!1,ne=new kt,$=null,me=new kt(0,0,0,0);return{setMask:function(ue){$!==ue&&!D&&(i.colorMask(ue,ue,ue,ue),$=ue)},setLocked:function(ue){D=ue},setClear:function(ue,pe,Le,Je,de){de===!0&&(ue*=Je,pe*=Je,Le*=Je),ne.set(ue,pe,Le,Je),me.equals(ne)===!1&&(i.clearColor(ue,pe,Le,Je),me.copy(ne))},reset:function(){D=!1,$=null,me.set(-1,0,0,0)}}}function n(){let D=!1,ne=!1,$=null,me=null,ue=null;return{setReversed:function(pe){if(ne!==pe){let Le=e.get("EXT_clip_control");pe?Le.clipControlEXT(Le.LOWER_LEFT_EXT,Le.ZERO_TO_ONE_EXT):Le.clipControlEXT(Le.LOWER_LEFT_EXT,Le.NEGATIVE_ONE_TO_ONE_EXT),ne=pe;let Je=ue;ue=null,this.setClear(Je)}},getReversed:function(){return ne},setTest:function(pe){pe?re(i.DEPTH_TEST):he(i.DEPTH_TEST)},setMask:function(pe){$!==pe&&!D&&(i.depthMask(pe),$=pe)},setFunc:function(pe){if(ne&&(pe=Ih[pe]),me!==pe){switch(pe){case sa:i.depthFunc(i.NEVER);break;case ra:i.depthFunc(i.ALWAYS);break;case aa:i.depthFunc(i.LESS);break;case cs:i.depthFunc(i.LEQUAL);break;case oa:i.depthFunc(i.EQUAL);break;case la:i.depthFunc(i.GEQUAL);break;case ca:i.depthFunc(i.GREATER);break;case ha:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}me=pe}},setLocked:function(pe){D=pe},setClear:function(pe){ue!==pe&&(ue=pe,ne&&(pe=1-pe),i.clearDepth(pe))},reset:function(){D=!1,$=null,me=null,ue=null,ne=!1}}}function s(){let D=!1,ne=null,$=null,me=null,ue=null,pe=null,Le=null,Je=null,de=null;return{setTest:function(ze){D||(ze?re(i.STENCIL_TEST):he(i.STENCIL_TEST))},setMask:function(ze){ne!==ze&&!D&&(i.stencilMask(ze),ne=ze)},setFunc:function(ze,je,Se){($!==ze||me!==je||ue!==Se)&&(i.stencilFunc(ze,je,Se),$=ze,me=je,ue=Se)},setOp:function(ze,je,Se){(pe!==ze||Le!==je||Je!==Se)&&(i.stencilOp(ze,je,Se),pe=ze,Le=je,Je=Se)},setLocked:function(ze){D=ze},setClear:function(ze){de!==ze&&(i.clearStencil(ze),de=ze)},reset:function(){D=!1,ne=null,$=null,me=null,ue=null,pe=null,Le=null,Je=null,de=null}}}let r=new t,a=new n,o=new s,c={},l=new WeakMap,h={},p={},d={},u=new WeakMap,x=[],E=null,g=!1,m=null,y=null,A=null,v=null,T=null,b=null,f=null,w=new ut(0,0,0),I=0,P=!1,F=null,B=null,q=null,N=null,R=null,z=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),H=!1,ie=0,Y=i.getParameter(i.VERSION);Y.indexOf("WebGL")!==-1?(ie=parseFloat(/^WebGL (\d)/.exec(Y)[1]),H=ie>=1):Y.indexOf("OpenGL ES")!==-1&&(ie=parseFloat(/^OpenGL ES (\d)/.exec(Y)[1]),H=ie>=2);let ee=null,j={},Te=i.getParameter(i.SCISSOR_BOX),Fe=i.getParameter(i.VIEWPORT),K=new kt().fromArray(Te),ae=new kt().fromArray(Fe);function we(D,ne,$,me){let ue=new Uint8Array(4),pe=i.createTexture();i.bindTexture(D,pe),i.texParameteri(D,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(D,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Le=0;Le<$;Le++)D===i.TEXTURE_3D||D===i.TEXTURE_2D_ARRAY?i.texImage3D(ne,0,i.RGBA,1,1,me,0,i.RGBA,i.UNSIGNED_BYTE,ue):i.texImage2D(ne+Le,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,ue);return pe}let ge={};ge[i.TEXTURE_2D]=we(i.TEXTURE_2D,i.TEXTURE_2D,1),ge[i.TEXTURE_CUBE_MAP]=we(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),ge[i.TEXTURE_2D_ARRAY]=we(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),ge[i.TEXTURE_3D]=we(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),re(i.DEPTH_TEST),a.setFunc(cs),qe(!1),Z(ul),re(i.CULL_FACE),wt(Hi);function re(D){h[D]!==!0&&(i.enable(D),h[D]=!0)}function he(D){h[D]!==!1&&(i.disable(D),h[D]=!1)}function $e(D,ne){return d[D]!==ne?(i.bindFramebuffer(D,ne),d[D]=ne,D===i.DRAW_FRAMEBUFFER&&(d[i.FRAMEBUFFER]=ne),D===i.FRAMEBUFFER&&(d[i.DRAW_FRAMEBUFFER]=ne),!0):!1}function ke(D,ne){let $=x,me=!1;if(D){$=u.get(ne),$===void 0&&($=[],u.set(ne,$));let ue=D.textures;if($.length!==ue.length||$[0]!==i.COLOR_ATTACHMENT0){for(let pe=0,Le=ue.length;pe<Le;pe++)$[pe]=i.COLOR_ATTACHMENT0+pe;$.length=ue.length,me=!0}}else $[0]!==i.BACK&&($[0]=i.BACK,me=!0);me&&i.drawBuffers($)}function it(D){return E!==D?(i.useProgram(D),E=D,!0):!1}let Ve={[Gi]:i.FUNC_ADD,[jc]:i.FUNC_SUBTRACT,[Qc]:i.FUNC_REVERSE_SUBTRACT};Ve[eh]=i.MIN,Ve[th]=i.MAX;let De={[nh]:i.ZERO,[ih]:i.ONE,[sh]:i.SRC_COLOR,[gl]:i.SRC_ALPHA,[hh]:i.SRC_ALPHA_SATURATE,[lh]:i.DST_COLOR,[ah]:i.DST_ALPHA,[rh]:i.ONE_MINUS_SRC_COLOR,[xl]:i.ONE_MINUS_SRC_ALPHA,[ch]:i.ONE_MINUS_DST_COLOR,[oh]:i.ONE_MINUS_DST_ALPHA,[dh]:i.CONSTANT_COLOR,[uh]:i.ONE_MINUS_CONSTANT_COLOR,[ph]:i.CONSTANT_ALPHA,[fh]:i.ONE_MINUS_CONSTANT_ALPHA};function wt(D,ne,$,me,ue,pe,Le,Je,de,ze){if(D===Hi){g===!0&&(he(i.BLEND),g=!1);return}if(g===!1&&(re(i.BLEND),g=!0),D!==Kc){if(D!==m||ze!==P){if((y!==Gi||T!==Gi)&&(i.blendEquation(i.FUNC_ADD),y=Gi,T=Gi),ze)switch(D){case bs:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case pl:i.blendFunc(i.ONE,i.ONE);break;case fl:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case ml:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:Ke("WebGLState: Invalid blending: ",D);break}else switch(D){case bs:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case pl:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case fl:Ke("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case ml:Ke("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Ke("WebGLState: Invalid blending: ",D);break}A=null,v=null,b=null,f=null,w.set(0,0,0),I=0,m=D,P=ze}return}ue=ue||ne,pe=pe||$,Le=Le||me,(ne!==y||ue!==T)&&(i.blendEquationSeparate(Ve[ne],Ve[ue]),y=ne,T=ue),($!==A||me!==v||pe!==b||Le!==f)&&(i.blendFuncSeparate(De[$],De[me],De[pe],De[Le]),A=$,v=me,b=pe,f=Le),(Je.equals(w)===!1||de!==I)&&(i.blendColor(Je.r,Je.g,Je.b,de),w.copy(Je),I=de),m=D,P=!1}function bt(D,ne){D.side===Ln?he(i.CULL_FACE):re(i.CULL_FACE);let $=D.side===gn;ne&&($=!$),qe($),D.blending===bs&&D.transparent===!1?wt(Hi):wt(D.blending,D.blendEquation,D.blendSrc,D.blendDst,D.blendEquationAlpha,D.blendSrcAlpha,D.blendDstAlpha,D.blendColor,D.blendAlpha,D.premultipliedAlpha),a.setFunc(D.depthFunc),a.setTest(D.depthTest),a.setMask(D.depthWrite),r.setMask(D.colorWrite);let me=D.stencilWrite;o.setTest(me),me&&(o.setMask(D.stencilWriteMask),o.setFunc(D.stencilFunc,D.stencilRef,D.stencilFuncMask),o.setOp(D.stencilFail,D.stencilZFail,D.stencilZPass)),ot(D.polygonOffset,D.polygonOffsetFactor,D.polygonOffsetUnits),D.alphaToCoverage===!0?re(i.SAMPLE_ALPHA_TO_COVERAGE):he(i.SAMPLE_ALPHA_TO_COVERAGE)}function qe(D){F!==D&&(D?i.frontFace(i.CW):i.frontFace(i.CCW),F=D)}function Z(D){D!==$c?(re(i.CULL_FACE),D!==B&&(D===ul?i.cullFace(i.BACK):D===Zc?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):he(i.CULL_FACE),B=D}function _e(D){D!==q&&(H&&i.lineWidth(D),q=D)}function ot(D,ne,$){D?(re(i.POLYGON_OFFSET_FILL),(N!==ne||R!==$)&&(N=ne,R=$,a.getReversed()&&(ne=-ne,$=-$),i.polygonOffset(ne,$))):he(i.POLYGON_OFFSET_FILL)}function Et(D){D?re(i.SCISSOR_TEST):he(i.SCISSOR_TEST)}function $t(D){D===void 0&&(D=i.TEXTURE0+z-1),ee!==D&&(i.activeTexture(D),ee=D)}function Zt(D,ne,$){$===void 0&&(ee===null?$=i.TEXTURE0+z-1:$=ee);let me=j[$];me===void 0&&(me={type:void 0,texture:void 0},j[$]=me),(me.type!==D||me.texture!==ne)&&(ee!==$&&(i.activeTexture($),ee=$),i.bindTexture(D,ne||ge[D]),me.type=D,me.texture=ne)}function k(){let D=j[ee];D!==void 0&&D.type!==void 0&&(i.bindTexture(D.type,null),D.type=void 0,D.texture=void 0)}function en(){try{i.compressedTexImage2D(...arguments)}catch(D){Ke("WebGLState:",D)}}function yt(){try{i.compressedTexImage3D(...arguments)}catch(D){Ke("WebGLState:",D)}}function _t(){try{i.texSubImage2D(...arguments)}catch(D){Ke("WebGLState:",D)}}function Me(){try{i.texSubImage3D(...arguments)}catch(D){Ke("WebGLState:",D)}}function Mt(){try{i.compressedTexSubImage2D(...arguments)}catch(D){Ke("WebGLState:",D)}}function Ge(){try{i.compressedTexSubImage3D(...arguments)}catch(D){Ke("WebGLState:",D)}}function Ze(){try{i.texStorage2D(...arguments)}catch(D){Ke("WebGLState:",D)}}function C(){try{i.texStorage3D(...arguments)}catch(D){Ke("WebGLState:",D)}}function M(){try{i.texImage2D(...arguments)}catch(D){Ke("WebGLState:",D)}}function W(){try{i.texImage3D(...arguments)}catch(D){Ke("WebGLState:",D)}}function le(D){return p[D]!==void 0?p[D]:i.getParameter(D)}function se(D,ne){p[D]!==ne&&(i.pixelStorei(D,ne),p[D]=ne)}function fe(D){K.equals(D)===!1&&(i.scissor(D.x,D.y,D.z,D.w),K.copy(D))}function ve(D){ae.equals(D)===!1&&(i.viewport(D.x,D.y,D.z,D.w),ae.copy(D))}function J(D,ne){let $=l.get(ne);$===void 0&&($=new WeakMap,l.set(ne,$));let me=$.get(D);me===void 0&&(me=i.getUniformBlockIndex(ne,D.name),i.uniformBlockBinding(ne,me,me),$.set(D,me))}function te(D,ne,$){let ue=l.get(ne).get(D);c[ue]!==$&&(i.bindBufferBase(i.UNIFORM_BUFFER,ue,$),c[ue]=$)}function ce(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},p={},ee=null,j={},d={},c={},u=new WeakMap,x=[],E=null,g=!1,m=null,y=null,A=null,v=null,T=null,b=null,f=null,w=new ut(0,0,0),I=0,P=!1,F=null,B=null,q=null,N=null,R=null,K.set(0,0,i.canvas.width,i.canvas.height),ae.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:re,disable:he,bindFramebuffer:$e,drawBuffers:ke,useProgram:it,setBlending:wt,setMaterial:bt,setFlipSided:qe,setCullFace:Z,setLineWidth:_e,setPolygonOffset:ot,setScissorTest:Et,activeTexture:$t,bindTexture:Zt,unbindTexture:k,compressedTexImage2D:en,compressedTexImage3D:yt,texImage2D:M,texImage3D:W,pixelStorei:se,getParameter:le,updateUBOMapping:J,uniformBlockBinding:te,texStorage2D:Ze,texStorage3D:C,texSubImage2D:_t,texSubImage3D:Me,compressedTexSubImage2D:Mt,compressedTexSubImage3D:Ge,scissor:fe,viewport:ve,reset:ce}}function p0(i,e,t,n,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Ye,h=new WeakMap,p=new Set,d,u=new WeakMap,x=new Set,E=new FinalizationRegistry(C=>x.delete(C)),g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(C,M){return g?new OffscreenCanvas(C,M):Xs("canvas")}function y(C,M,W){let le=1,se=Ze(C);if((se.width>W||se.height>W)&&(le=W/Math.max(se.width,se.height)),le<1)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){let fe=Math.floor(le*se.width),ve=Math.floor(le*se.height);d===void 0&&(d=m(fe,ve));let J=M?m(fe,ve):d;return J.width=fe,J.height=ve,J.getContext("2d").drawImage(C,0,0,fe,ve),We("WebGLRenderer: Texture has been resized from ("+se.width+"x"+se.height+") to ("+fe+"x"+ve+")."),J}else return"data"in C&&We("WebGLRenderer: Image in DataTexture is too big ("+se.width+"x"+se.height+")."),C;return C}function A(C){return C.generateMipmaps}function v(C){i.generateMipmap(C)}function T(C){return C.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:C.isWebGL3DRenderTarget?i.TEXTURE_3D:C.isWebGLArrayRenderTarget||C.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function b(C,M,W,le,se,fe=!1){if(C!==null){if(i[C]!==void 0)return i[C];We("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let ve;le&&(ve=e.get("EXT_texture_norm16"),ve||We("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let J=M;if(M===i.RED&&(W===i.FLOAT&&(J=i.R32F),W===i.HALF_FLOAT&&(J=i.R16F),W===i.UNSIGNED_BYTE&&(J=i.R8),W===i.UNSIGNED_SHORT&&ve&&(J=ve.R16_EXT),W===i.SHORT&&ve&&(J=ve.R16_SNORM_EXT)),M===i.RED_INTEGER&&(W===i.UNSIGNED_BYTE&&(J=i.R8UI),W===i.UNSIGNED_SHORT&&(J=i.R16UI),W===i.UNSIGNED_INT&&(J=i.R32UI),W===i.BYTE&&(J=i.R8I),W===i.SHORT&&(J=i.R16I),W===i.INT&&(J=i.R32I)),M===i.RG&&(W===i.FLOAT&&(J=i.RG32F),W===i.HALF_FLOAT&&(J=i.RG16F),W===i.UNSIGNED_BYTE&&(J=i.RG8),W===i.UNSIGNED_SHORT&&ve&&(J=ve.RG16_EXT),W===i.SHORT&&ve&&(J=ve.RG16_SNORM_EXT)),M===i.RG_INTEGER&&(W===i.UNSIGNED_BYTE&&(J=i.RG8UI),W===i.UNSIGNED_SHORT&&(J=i.RG16UI),W===i.UNSIGNED_INT&&(J=i.RG32UI),W===i.BYTE&&(J=i.RG8I),W===i.SHORT&&(J=i.RG16I),W===i.INT&&(J=i.RG32I)),M===i.RGB_INTEGER&&(W===i.UNSIGNED_BYTE&&(J=i.RGB8UI),W===i.UNSIGNED_SHORT&&(J=i.RGB16UI),W===i.UNSIGNED_INT&&(J=i.RGB32UI),W===i.BYTE&&(J=i.RGB8I),W===i.SHORT&&(J=i.RGB16I),W===i.INT&&(J=i.RGB32I)),M===i.RGBA_INTEGER&&(W===i.UNSIGNED_BYTE&&(J=i.RGBA8UI),W===i.UNSIGNED_SHORT&&(J=i.RGBA16UI),W===i.UNSIGNED_INT&&(J=i.RGBA32UI),W===i.BYTE&&(J=i.RGBA8I),W===i.SHORT&&(J=i.RGBA16I),W===i.INT&&(J=i.RGBA32I)),M===i.RGB&&(W===i.UNSIGNED_SHORT&&ve&&(J=ve.RGB16_EXT),W===i.SHORT&&ve&&(J=ve.RGB16_SNORM_EXT),W===i.UNSIGNED_INT_5_9_9_9_REV&&(J=i.RGB9_E5),W===i.UNSIGNED_INT_10F_11F_11F_REV&&(J=i.R11F_G11F_B10F)),M===i.RGBA){let te=fe?Vs:ht.getTransfer(se);W===i.FLOAT&&(J=i.RGBA32F),W===i.HALF_FLOAT&&(J=i.RGBA16F),W===i.UNSIGNED_BYTE&&(J=te===vt?i.SRGB8_ALPHA8:i.RGBA8),W===i.UNSIGNED_SHORT&&ve&&(J=ve.RGBA16_EXT),W===i.SHORT&&ve&&(J=ve.RGBA16_SNORM_EXT),W===i.UNSIGNED_SHORT_4_4_4_4&&(J=i.RGBA4),W===i.UNSIGNED_SHORT_5_5_5_1&&(J=i.RGB5_A1)}return(J===i.R16F||J===i.R32F||J===i.RG16F||J===i.RG32F||J===i.RGBA16F||J===i.RGBA32F)&&e.get("EXT_color_buffer_float"),J}function f(C,M){let W;return C?M===null||M===zn||M===Wi?W=i.DEPTH24_STENCIL8:M===Hn?W=i.DEPTH32F_STENCIL8:M===Ss&&(W=i.DEPTH24_STENCIL8,We("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):M===null||M===zn||M===Wi?W=i.DEPTH_COMPONENT24:M===Hn?W=i.DEPTH_COMPONENT32F:M===Ss&&(W=i.DEPTH_COMPONENT16),W}function w(C,M){return A(C)===!0||C.isFramebufferTexture&&C.minFilter!==Qt&&C.minFilter!==fn?Math.log2(Math.max(M.width,M.height))+1:C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?M.mipmaps.length:1}function I(C){let M=new WeakRef(C);n.get(C).__ref=M,x.add(M),E.register(C,M,M)}function P(C){let M=n.get(C).__ref;M!==void 0&&(x.delete(M),E.unregister(M))}function F(C){q(C.target)}function B(C){N(C.target)}function q(C){C.removeEventListener("dispose",F),P(C),z(C),C.isVideoTexture&&h.delete(C),C.isHTMLTexture&&p.delete(C)}function N(C){C.removeEventListener("dispose",B),P(C),ie(C)}function R(){for(let C of x){let M=C.deref();M!==void 0&&(M.isRenderTarget===!0?N(M):q(M))}x.clear(),p.clear()}function z(C){let M=n.get(C);if(M.__webglInit===void 0)return;let W=C.source,le=u.get(W);if(le){let se=le[M.__cacheKey];se.usedTimes--,se.usedTimes===0&&H(C),Object.keys(le).length===0&&u.delete(W)}n.remove(C)}function H(C){let M=n.get(C);i.deleteTexture(M.__webglTexture);let W=C.source,le=u.get(W);delete le[M.__cacheKey],a.memory.textures--}function ie(C){let M=n.get(C);M.__depthDisposeCallback&&M.__depthDisposeCallback();let W=C.depthTexture;if(W&&W.renderTarget===C&&q(W),C.isWebGLCubeRenderTarget)for(let se=0;se<6;se++){if(Array.isArray(M.__webglFramebuffer[se]))for(let fe=0;fe<M.__webglFramebuffer[se].length;fe++)i.deleteFramebuffer(M.__webglFramebuffer[se][fe]);else i.deleteFramebuffer(M.__webglFramebuffer[se]);M.__webglDepthbuffer&&i.deleteRenderbuffer(M.__webglDepthbuffer[se])}else{if(Array.isArray(M.__webglFramebuffer))for(let se=0;se<M.__webglFramebuffer.length;se++)i.deleteFramebuffer(M.__webglFramebuffer[se]);else i.deleteFramebuffer(M.__webglFramebuffer);if(M.__webglDepthbuffer&&i.deleteRenderbuffer(M.__webglDepthbuffer),M.__webglMultisampledFramebuffer&&i.deleteFramebuffer(M.__webglMultisampledFramebuffer),M.__webglColorRenderbuffer)for(let se=0;se<M.__webglColorRenderbuffer.length;se++)M.__webglColorRenderbuffer[se]&&i.deleteRenderbuffer(M.__webglColorRenderbuffer[se]);M.__webglDepthRenderbuffer&&i.deleteRenderbuffer(M.__webglDepthRenderbuffer)}let le=C.textures;for(let se=0,fe=le.length;se<fe;se++){let ve=n.get(le[se]);ve.__webglTexture&&(i.deleteTexture(ve.__webglTexture),a.memory.textures--),n.remove(le[se])}n.remove(C)}let Y=0;function ee(){Y=0}function j(){return Y}function Te(C){Y=C}function Fe(){let C=Y;return C>=s.maxTextures&&We("WebGLTextures: Trying to use "+(C+1)+" texture units while this GPU supports only "+s.maxTextures),Y+=1,C}function K(C){let M=[];return M.push(C.wrapS),M.push(C.wrapT),M.push(C.wrapR||0),M.push(C.magFilter),M.push(C.minFilter),M.push(C.anisotropy),M.push(C.internalFormat),M.push(C.format),M.push(C.type),M.push(C.generateMipmaps),M.push(C.mipmapsAutoUpdate),M.push(C.premultiplyAlpha),M.push(C.flipY),M.push(C.unpackAlignment),M.push(C.colorSpace),M.join()}function ae(C,M){let W=n.get(C);if(C.isVideoTexture&&Mt(C),C.isRenderTargetTexture===!1&&C.isExternalTexture!==!0&&C.version>0&&W.__version!==C.version){let le=C.image;if(le===null)We("WebGLRenderer: Texture marked for update but no image data found.");else if(le.complete===!1)We("WebGLRenderer: Texture marked for update but image is incomplete");else{bt(W,C,M);return}}else C.isExternalTexture&&(W.__webglTexture=C.sourceTexture?C.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,W.__webglTexture,i.TEXTURE0+M)}function we(C,M){let W=n.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&W.__version!==C.version){bt(W,C,M);return}else C.isExternalTexture&&(W.__webglTexture=C.sourceTexture?C.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,W.__webglTexture,i.TEXTURE0+M)}function ge(C,M){let W=n.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&W.__version!==C.version){bt(W,C,M);return}t.bindTexture(i.TEXTURE_3D,W.__webglTexture,i.TEXTURE0+M)}function re(C,M){let W=n.get(C);if(C.version>0&&W.__version!==C.version){qe(W,C,M);return}t.bindTexture(i.TEXTURE_CUBE_MAP,W.__webglTexture,i.TEXTURE0+M)}let he={[hs]:i.REPEAT,[Pn]:i.CLAMP_TO_EDGE,[da]:i.MIRRORED_REPEAT},$e={[Qt]:i.NEAREST,[xh]:i.NEAREST_MIPMAP_NEAREST,[fr]:i.NEAREST_MIPMAP_LINEAR,[fn]:i.LINEAR,[ka]:i.LINEAR_MIPMAP_NEAREST,[di]:i.LINEAR_MIPMAP_LINEAR},ke={[bh]:i.NEVER,[Ol]:i.ALWAYS,[Mh]:i.LESS,[Ul]:i.LEQUAL,[Sh]:i.EQUAL,[Fl]:i.GEQUAL,[wh]:i.GREATER,[Eh]:i.NOTEQUAL};function it(C,M){if(M.type===Hn&&e.has("OES_texture_float_linear")===!1&&(M.magFilter===fn||M.magFilter===ka||M.magFilter===fr||M.magFilter===di||M.minFilter===fn||M.minFilter===ka||M.minFilter===fr||M.minFilter===di)&&We("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(C,i.TEXTURE_WRAP_S,he[M.wrapS]),i.texParameteri(C,i.TEXTURE_WRAP_T,he[M.wrapT]),(C===i.TEXTURE_3D||C===i.TEXTURE_2D_ARRAY)&&i.texParameteri(C,i.TEXTURE_WRAP_R,he[M.wrapR]),i.texParameteri(C,i.TEXTURE_MAG_FILTER,$e[M.magFilter]),i.texParameteri(C,i.TEXTURE_MIN_FILTER,$e[M.minFilter]),M.compareFunction&&(i.texParameteri(C,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(C,i.TEXTURE_COMPARE_FUNC,ke[M.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(M.magFilter===Qt||M.minFilter!==fr&&M.minFilter!==di||M.type===Hn&&e.has("OES_texture_float_linear")===!1)return;if(M.anisotropy>1||n.get(M).__currentAnisotropy){let W=e.get("EXT_texture_filter_anisotropic");i.texParameterf(C,W.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(M.anisotropy,s.getMaxAnisotropy())),n.get(M).__currentAnisotropy=M.anisotropy}}}function Ve(C,M){let W=!1;C.__webglInit===void 0&&(C.__webglInit=!0,M.addEventListener("dispose",F),I(M));let le=M.source,se=u.get(le);se===void 0&&(se={},u.set(le,se));let fe=K(M);if(fe!==C.__cacheKey){se[fe]===void 0&&(se[fe]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,W=!0),se[fe].usedTimes++;let ve=se[C.__cacheKey];ve!==void 0&&(se[C.__cacheKey].usedTimes--,ve.usedTimes===0&&H(M)),C.__cacheKey=fe,C.__webglTexture=se[fe].texture}return W}function De(C,M,W){return Math.floor(Math.floor(C/W)/M)}function wt(C,M,W,le){let fe=C.updateRanges;if(fe.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,M.width,M.height,W,le,M.data);else{fe.sort((D,ne)=>D.start-ne.start);let ve=0;for(let D=1;D<fe.length;D++){let ne=fe[ve],$=fe[D],me=ne.start+ne.count,ue=De($.start,M.width,4),pe=De(ne.start,M.width,4);$.start<=me+1&&ue===pe&&De($.start+$.count-1,M.width,4)===ue?ne.count=Math.max(ne.count,$.start+$.count-ne.start):(++ve,fe[ve]=$)}fe.length=ve+1;let J=t.getParameter(i.UNPACK_ROW_LENGTH),te=t.getParameter(i.UNPACK_SKIP_PIXELS),ce=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,M.width);for(let D=0,ne=fe.length;D<ne;D++){let $=fe[D],me=Math.floor($.start/4),ue=Math.ceil($.count/4),pe=me%M.width,Le=Math.floor(me/M.width),Je=ue,de=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,pe),t.pixelStorei(i.UNPACK_SKIP_ROWS,Le),t.texSubImage2D(i.TEXTURE_2D,0,pe,Le,Je,de,W,le,M.data)}C.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,J),t.pixelStorei(i.UNPACK_SKIP_PIXELS,te),t.pixelStorei(i.UNPACK_SKIP_ROWS,ce)}}function bt(C,M,W){let le=i.TEXTURE_2D;(M.isDataArrayTexture||M.isCompressedArrayTexture)&&(le=i.TEXTURE_2D_ARRAY),M.isData3DTexture&&(le=i.TEXTURE_3D);let se=Ve(C,M),fe=M.source;t.bindTexture(le,C.__webglTexture,i.TEXTURE0+W);let ve=n.get(fe);if(fe.version!==ve.__version||se===!0){if(t.activeTexture(i.TEXTURE0+W),(typeof ImageBitmap<"u"&&M.image instanceof ImageBitmap)===!1){let de=ht.getPrimaries(ht.workingColorSpace),ze=M.colorSpace===pi?null:ht.getPrimaries(M.colorSpace),je=M.colorSpace===pi||de===ze?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,M.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,je)}t.pixelStorei(i.UNPACK_ALIGNMENT,M.unpackAlignment);let te=y(M.image,!1,s.maxTextureSize);te=Ge(M,te);let ce=r.convert(M.format,M.colorSpace),D=r.convert(M.type),ne=b(M.internalFormat,ce,D,M.normalized,M.colorSpace,M.isVideoTexture);it(le,M);let $,me=M.mipmaps,ue=M.isVideoTexture!==!0,pe=ve.__version===void 0||se===!0,Le=fe.dataReady,Je=w(M,te);if(M.isDepthTexture)ne=f(M.format===ui,M.type),pe&&(ue?t.texStorage2D(i.TEXTURE_2D,1,ne,te.width,te.height):t.texImage2D(i.TEXTURE_2D,0,ne,te.width,te.height,0,ce,D,null));else if(M.isDataTexture)if(me.length>0){ue&&pe&&t.texStorage2D(i.TEXTURE_2D,Je,ne,me[0].width,me[0].height);for(let de=0,ze=me.length;de<ze;de++)$=me[de],ue?Le&&t.texSubImage2D(i.TEXTURE_2D,de,0,0,$.width,$.height,ce,D,$.data):t.texImage2D(i.TEXTURE_2D,de,ne,$.width,$.height,0,ce,D,$.data);M.generateMipmaps=!1}else ue?(pe&&t.texStorage2D(i.TEXTURE_2D,Je,ne,te.width,te.height),Le&&wt(M,te,ce,D)):t.texImage2D(i.TEXTURE_2D,0,ne,te.width,te.height,0,ce,D,te.data);else if(M.isCompressedTexture)if(M.isCompressedArrayTexture){ue&&pe&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Je,ne,me[0].width,me[0].height,te.depth);for(let de=0,ze=me.length;de<ze;de++)if($=me[de],M.format!==Vn)if(ce!==null)if(ue){if(Le)if(M.layerUpdates.size>0){let je=ql($.width,$.height,M.format,M.type);for(let Se of M.layerUpdates){let dt=$.data.subarray(Se*je/$.data.BYTES_PER_ELEMENT,(Se+1)*je/$.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,de,0,0,Se,$.width,$.height,1,ce,dt)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,de,0,0,0,$.width,$.height,te.depth,ce,$.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,de,ne,$.width,$.height,te.depth,0,$.data,0,0);else We("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ue?Le&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,de,0,0,0,$.width,$.height,te.depth,ce,D,$.data):t.texImage3D(i.TEXTURE_2D_ARRAY,de,ne,$.width,$.height,te.depth,0,ce,D,$.data);M.layerUpdates.size>0&&M.clearLayerUpdates()}else{ue&&pe&&t.texStorage2D(i.TEXTURE_2D,Je,ne,me[0].width,me[0].height);for(let de=0,ze=me.length;de<ze;de++)$=me[de],M.format!==Vn?ce!==null?ue?Le&&t.compressedTexSubImage2D(i.TEXTURE_2D,de,0,0,$.width,$.height,ce,$.data):t.compressedTexImage2D(i.TEXTURE_2D,de,ne,$.width,$.height,0,$.data):We("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ue?Le&&t.texSubImage2D(i.TEXTURE_2D,de,0,0,$.width,$.height,ce,D,$.data):t.texImage2D(i.TEXTURE_2D,de,ne,$.width,$.height,0,ce,D,$.data)}else if(M.isDataArrayTexture)if(ue){if(pe&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Je,ne,te.width,te.height,te.depth),Le)if(M.layerUpdates.size>0){let de=ql(te.width,te.height,M.format,M.type);for(let ze of M.layerUpdates){let je=te.data.subarray(ze*de/te.data.BYTES_PER_ELEMENT,(ze+1)*de/te.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,ze,te.width,te.height,1,ce,D,je)}M.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,te.width,te.height,te.depth,ce,D,te.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,ne,te.width,te.height,te.depth,0,ce,D,te.data);else if(M.isData3DTexture)ue?(pe&&t.texStorage3D(i.TEXTURE_3D,Je,ne,te.width,te.height,te.depth),Le&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,te.width,te.height,te.depth,ce,D,te.data)):t.texImage3D(i.TEXTURE_3D,0,ne,te.width,te.height,te.depth,0,ce,D,te.data);else if(M.isFramebufferTexture){if(pe)if(ue)t.texStorage2D(i.TEXTURE_2D,Je,ne,te.width,te.height);else{let de=te.width,ze=te.height;for(let je=0;je<Je;je++)t.texImage2D(i.TEXTURE_2D,je,ne,de,ze,0,ce,D,null),de>>=1,ze>>=1}}else if(M.isHTMLTexture){if("texElementImage2D"in i){let de=i.canvas;if(de.hasAttribute("layoutsubtree")||de.setAttribute("layoutsubtree","true"),te.parentNode!==de){de.appendChild(te),p.add(M),de.onpaint=ze=>{let je=ze.changedElements;for(let Se of p)je.includes(Se.image)&&(Se.needsUpdate=!0)},de.requestPaint();return}if(i.texElementImage2D.length===3)i.texElementImage2D(i.TEXTURE_2D,i.RGBA8,te);else{let je=i.RGBA,Se=i.RGBA,dt=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,0,je,Se,dt,te)}i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(me.length>0){if(ue&&pe){let de=Ze(me[0]);t.texStorage2D(i.TEXTURE_2D,Je,ne,de.width,de.height)}for(let de=0,ze=me.length;de<ze;de++)$=me[de],ue?Le&&t.texSubImage2D(i.TEXTURE_2D,de,0,0,ce,D,$):t.texImage2D(i.TEXTURE_2D,de,ne,ce,D,$);M.generateMipmaps=!1}else if(ue){if(pe){let de=Ze(te);t.texStorage2D(i.TEXTURE_2D,Je,ne,de.width,de.height)}Le&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,ce,D,te)}else t.texImage2D(i.TEXTURE_2D,0,ne,ce,D,te);A(M)&&M.mipmapsAutoUpdate===!0&&v(le),ve.__version=fe.version,M.onUpdate&&M.onUpdate(M)}C.__version=M.version}function qe(C,M,W){if(M.image.length!==6)return;let le=Ve(C,M),se=M.source;t.bindTexture(i.TEXTURE_CUBE_MAP,C.__webglTexture,i.TEXTURE0+W);let fe=n.get(se);if(se.version!==fe.__version||le===!0){t.activeTexture(i.TEXTURE0+W);let ve=ht.getPrimaries(ht.workingColorSpace),J=M.colorSpace===pi?null:ht.getPrimaries(M.colorSpace),te=M.colorSpace===pi||ve===J?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,M.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,M.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,te);let ce=M.isCompressedTexture||M.image[0].isCompressedTexture,D=M.image[0]&&M.image[0].isDataTexture,ne=[];for(let Se=0;Se<6;Se++)!ce&&!D?ne[Se]=y(M.image[Se],!0,s.maxCubemapSize):ne[Se]=D?M.image[Se].image:M.image[Se],ne[Se]=Ge(M,ne[Se]);let $=ne[0],me=r.convert(M.format,M.colorSpace),ue=r.convert(M.type),pe=b(M.internalFormat,me,ue,M.normalized,M.colorSpace),Le=M.isVideoTexture!==!0,Je=fe.__version===void 0||le===!0,de=se.dataReady,ze=w(M,$);it(i.TEXTURE_CUBE_MAP,M);let je;if(M.isDepthTexture){if(pe=f(M.format===ui,M.type),Je)if(Le)t.texStorage2D(i.TEXTURE_CUBE_MAP,1,pe,$.width,$.height);else for(let Se=0;Se<6;Se++)t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,0,pe,$.width,$.height,0,me,ue,null)}else if(ce){Le&&Je&&t.texStorage2D(i.TEXTURE_CUBE_MAP,ze,pe,$.width,$.height);for(let Se=0;Se<6;Se++){je=ne[Se].mipmaps;for(let dt=0;dt<je.length;dt++){let It=je[dt];M.format!==Vn?me!==null?Le?de&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,dt,0,0,It.width,It.height,me,It.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,dt,pe,It.width,It.height,0,It.data):We("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Le?de&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,dt,0,0,It.width,It.height,me,ue,It.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,dt,pe,It.width,It.height,0,me,ue,It.data)}}}else{if(je=M.mipmaps,Le&&Je){je.length>0&&ze++;let Se=Ze(ne[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,ze,pe,Se.width,Se.height)}for(let Se=0;Se<6;Se++)if(D){Le?de&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,0,0,0,ne[Se].width,ne[Se].height,me,ue,ne[Se].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,0,pe,ne[Se].width,ne[Se].height,0,me,ue,ne[Se].data);for(let dt=0;dt<je.length;dt++){let Pt=je[dt].image[Se].image;Le?de&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,dt+1,0,0,Pt.width,Pt.height,me,ue,Pt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,dt+1,pe,Pt.width,Pt.height,0,me,ue,Pt.data)}}else{Le?de&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,0,0,0,me,ue,ne[Se]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,0,pe,me,ue,ne[Se]);for(let dt=0;dt<je.length;dt++){let It=je[dt];Le?de&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,dt+1,0,0,me,ue,It.image[Se]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Se,dt+1,pe,me,ue,It.image[Se])}}}A(M)&&M.mipmapsAutoUpdate===!0&&v(i.TEXTURE_CUBE_MAP),fe.__version=se.version,M.onUpdate&&M.onUpdate(M)}C.__version=M.version}function Z(C,M,W,le,se,fe){let ve=r.convert(W.format,W.colorSpace),J=r.convert(W.type),te=b(W.internalFormat,ve,J,W.normalized,W.colorSpace),ce=n.get(M),D=n.get(W);if(D.__renderTarget=M,!ce.__hasExternalTextures){let ne=Math.max(1,M.width>>fe),$=Math.max(1,M.height>>fe);se===i.TEXTURE_3D||se===i.TEXTURE_2D_ARRAY?t.texImage3D(se,fe,te,ne,$,M.depth,0,ve,J,null):t.texImage2D(se,fe,te,ne,$,0,ve,J,null)}t.bindFramebuffer(i.FRAMEBUFFER,C),Me(M)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,le,se,D.__webglTexture,0,_t(M)):(se===i.TEXTURE_2D||se>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&se<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,le,se,D.__webglTexture,fe),t.bindFramebuffer(i.FRAMEBUFFER,null)}function _e(C,M,W){if(i.bindRenderbuffer(i.RENDERBUFFER,C),M.depthBuffer){let le=M.depthTexture,se=le&&le.isDepthTexture?le.type:null,fe=f(M.stencilBuffer,se),ve=M.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;Me(M)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,_t(M),fe,M.width,M.height):W?i.renderbufferStorageMultisample(i.RENDERBUFFER,_t(M),fe,M.width,M.height):i.renderbufferStorage(i.RENDERBUFFER,fe,M.width,M.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,ve,i.RENDERBUFFER,C)}else{let le=M.textures;for(let se=0;se<le.length;se++){let fe=le[se],ve=r.convert(fe.format,fe.colorSpace),J=r.convert(fe.type),te=b(fe.internalFormat,ve,J,fe.normalized,fe.colorSpace);Me(M)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,_t(M),te,M.width,M.height):W?i.renderbufferStorageMultisample(i.RENDERBUFFER,_t(M),te,M.width,M.height):i.renderbufferStorage(i.RENDERBUFFER,te,M.width,M.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function ot(C,M,W){let le=M.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,C),!(M.depthTexture&&M.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let se=n.get(M.depthTexture);se.__renderTarget=M;let fe=le?M.depthTexture.image[0]:M.depthTexture.image;(!se.__webglTexture||fe.width!==M.width||fe.height!==M.height)&&(fe.width=M.width,fe.height=M.height,M.depthTexture.needsUpdate=!0),le?re(M.depthTexture,0):ae(M.depthTexture,0);let ve=se.__webglTexture,J=_t(M),te=le?i.TEXTURE_CUBE_MAP_POSITIVE_X+W:i.TEXTURE_2D,ce=M.depthTexture.format===ui?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(M.depthTexture.format===ai)Me(M)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ce,te,ve,0,J):i.framebufferTexture2D(i.FRAMEBUFFER,ce,te,ve,0);else if(M.depthTexture.format===ui)Me(M)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ce,te,ve,0,J):i.framebufferTexture2D(i.FRAMEBUFFER,ce,te,ve,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Et(C){let M=n.get(C),W=C.isWebGLCubeRenderTarget===!0;if(M.__boundDepthTexture!==C.depthTexture){let le=C.depthTexture;if(M.__depthDisposeCallback&&M.__depthDisposeCallback(),le){let se=()=>{delete M.__boundDepthTexture,delete M.__depthDisposeCallback,le.removeEventListener("dispose",se)};le.addEventListener("dispose",se),M.__depthDisposeCallback=se}M.__boundDepthTexture=le}if(C.depthTexture&&!M.__autoAllocateDepthBuffer)if(W)for(let le=0;le<6;le++)ot(M.__webglFramebuffer[le],C,le);else C.texture.mipmaps.length>0?ot(M.__webglFramebuffer[0],C,0):ot(M.__webglFramebuffer,C,0);else if(W){M.__webglDepthbuffer=[];for(let le=0;le<6;le++)if(t.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer[le]),M.__webglDepthbuffer[le]===void 0)M.__webglDepthbuffer[le]=i.createRenderbuffer(),_e(M.__webglDepthbuffer[le],C,!1);else{let se=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,fe=M.__webglDepthbuffer[le];i.bindRenderbuffer(i.RENDERBUFFER,fe),i.framebufferRenderbuffer(i.FRAMEBUFFER,se,i.RENDERBUFFER,fe)}}else if(C.texture.mipmaps.length>0?t.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer),M.__webglDepthbuffer===void 0)M.__webglDepthbuffer=i.createRenderbuffer(),_e(M.__webglDepthbuffer,C,!1);else{let se=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,fe=M.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,fe),i.framebufferRenderbuffer(i.FRAMEBUFFER,se,i.RENDERBUFFER,fe)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function $t(C,M,W){let le=n.get(C);M!==void 0&&Z(le.__webglFramebuffer,C,C.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),W!==void 0&&Et(C)}function Zt(C){let M=C.texture,W=n.get(C),le=n.get(M);C.addEventListener("dispose",B),I(C);let se=C.textures,fe=C.isWebGLCubeRenderTarget===!0,ve=se.length>1;if(ve||(le.__webglTexture===void 0&&(le.__webglTexture=i.createTexture()),le.__version=M.version,a.memory.textures++),fe){W.__webglFramebuffer=[];for(let J=0;J<6;J++)if(M.mipmaps.length>0){W.__webglFramebuffer[J]=[];for(let te=0;te<M.mipmaps.length;te++)W.__webglFramebuffer[J][te]=i.createFramebuffer()}else W.__webglFramebuffer[J]=i.createFramebuffer()}else{if(M.mipmaps.length>0){W.__webglFramebuffer=[];for(let J=0;J<M.mipmaps.length;J++)W.__webglFramebuffer[J]=i.createFramebuffer()}else W.__webglFramebuffer=i.createFramebuffer();if(ve)for(let J=0,te=se.length;J<te;J++){let ce=n.get(se[J]);ce.__webglTexture===void 0&&(ce.__webglTexture=i.createTexture(),a.memory.textures++)}if(C.samples>0&&Me(C)===!1){W.__webglMultisampledFramebuffer=i.createFramebuffer(),W.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,W.__webglMultisampledFramebuffer);for(let J=0;J<se.length;J++){let te=se[J];W.__webglColorRenderbuffer[J]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,W.__webglColorRenderbuffer[J]);let ce=r.convert(te.format,te.colorSpace),D=r.convert(te.type),ne=b(te.internalFormat,ce,D,te.normalized,te.colorSpace,C.isXRRenderTarget===!0),$=_t(C);i.renderbufferStorageMultisample(i.RENDERBUFFER,$,ne,C.width,C.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+J,i.RENDERBUFFER,W.__webglColorRenderbuffer[J])}i.bindRenderbuffer(i.RENDERBUFFER,null),C.depthBuffer&&(W.__webglDepthRenderbuffer=i.createRenderbuffer(),_e(W.__webglDepthRenderbuffer,C,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(fe){t.bindTexture(i.TEXTURE_CUBE_MAP,le.__webglTexture),it(i.TEXTURE_CUBE_MAP,M);for(let J=0;J<6;J++)if(M.mipmaps.length>0)for(let te=0;te<M.mipmaps.length;te++)Z(W.__webglFramebuffer[J][te],C,M,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+J,te);else Z(W.__webglFramebuffer[J],C,M,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0);A(M)?v(i.TEXTURE_CUBE_MAP):M.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,M.mipmaps.length-1),t.unbindTexture()}else if(ve){for(let J=0,te=se.length;J<te;J++){let ce=se[J],D=n.get(ce),ne=i.TEXTURE_2D;(C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(ne=C.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(ne,D.__webglTexture),it(ne,ce),Z(W.__webglFramebuffer,C,ce,i.COLOR_ATTACHMENT0+J,ne,0),A(ce)&&v(ne)}t.unbindTexture()}else{let J=i.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(J=C.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(J,le.__webglTexture),it(J,M),M.mipmaps.length>0)for(let te=0;te<M.mipmaps.length;te++)Z(W.__webglFramebuffer[te],C,M,i.COLOR_ATTACHMENT0,J,te);else Z(W.__webglFramebuffer,C,M,i.COLOR_ATTACHMENT0,J,0);A(M)?v(J):M.mipmaps.length>0&&i.texParameteri(J,i.TEXTURE_MAX_LEVEL,M.mipmaps.length-1),t.unbindTexture()}C.depthBuffer&&Et(C)}function k(C){let M=C.textures;for(let W=0,le=M.length;W<le;W++){let se=M[W];if(A(se)&&se.mipmapsAutoUpdate===!0){let fe=T(C),ve=n.get(se).__webglTexture;t.bindTexture(fe,ve),v(fe),t.unbindTexture()}}}let en=[];function yt(C){if(C.samples>0){if(Me(C)===!1){let M=C.textures,W=C.width,le=C.height,se=i.COLOR_BUFFER_BIT,fe=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ve=n.get(C),J=M.length>1;if(J)for(let ce=0;ce<M.length;ce++)t.bindFramebuffer(i.FRAMEBUFFER,ve.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ce,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,ve.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ce,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,ve.__webglMultisampledFramebuffer),C.texture.mipmaps.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ve.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ve.__webglFramebuffer);for(let ce=0;ce<M.length;ce++){if(C.resolveDepthBuffer&&(C.depthBuffer&&(se|=i.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&(se|=i.STENCIL_BUFFER_BIT)),J){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,ve.__webglColorRenderbuffer[ce]);let D=n.get(M[ce]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,D,0)}i.blitFramebuffer(0,0,W,le,0,0,W,le,se,i.NEAREST),c===!0&&(en.length=0,en.push(i.COLOR_ATTACHMENT0+ce),C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&en.push(fe),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,en))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),J)for(let ce=0;ce<M.length;ce++){t.bindFramebuffer(i.FRAMEBUFFER,ve.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ce,i.RENDERBUFFER,ve.__webglColorRenderbuffer[ce]);let D=n.get(M[ce]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,ve.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ce,i.TEXTURE_2D,D,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ve.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&c){let M=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[M])}}}function _t(C){return Math.min(s.maxSamples,C.samples)}function Me(C){let M=n.get(C);return C.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&M.__useRenderToTexture!==!1}function Mt(C){let M=a.render.frame;h.get(C)!==M&&(h.set(C,M),C.update())}function Ge(C,M){let W=C.colorSpace,le=C.format,se=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||W!==Gs&&W!==pi&&(ht.getTransfer(W)===vt?(le!==Vn||se!==Rn)&&We("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Ke("WebGLTextures: Unsupported texture color space:",W)),M}function Ze(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(l.width=C.naturalWidth||C.width,l.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(l.width=C.displayWidth,l.height=C.displayHeight):(l.width=C.width,l.height=C.height),l}this.allocateTextureUnit=Fe,this.resetTextureUnits=ee,this.getTextureUnits=j,this.setTextureUnits=Te,this.setTexture2D=ae,this.setTexture2DArray=we,this.setTexture3D=ge,this.setTextureCube=re,this.rebindTextures=$t,this.setupRenderTarget=Zt,this.updateRenderTargetMipmap=k,this.updateMultisampleRenderTarget=yt,this.setupDepthRenderbuffer=Et,this.setupFrameBufferTexture=Z,this.useMultisampledRTT=Me,this.dispose=R}function f0(i,e){function t(n,s=pi){let r,a=ht.getTransfer(s);if(n===Rn)return i.UNSIGNED_BYTE;if(n===Ha)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Ga)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Rl)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Il)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Al)return i.BYTE;if(n===Cl)return i.SHORT;if(n===Ss)return i.UNSIGNED_SHORT;if(n===za)return i.INT;if(n===zn)return i.UNSIGNED_INT;if(n===Hn)return i.FLOAT;if(n===Gn)return i.HALF_FLOAT;if(n===Pl)return i.ALPHA;if(n===Nl)return i.RGB;if(n===Vn)return i.RGBA;if(n===ai)return i.DEPTH_COMPONENT;if(n===ui)return i.DEPTH_STENCIL;if(n===Ll)return i.RED;if(n===Va)return i.RED_INTEGER;if(n===Ni)return i.RG;if(n===Wa)return i.RG_INTEGER;if(n===Xa)return i.RGBA_INTEGER;if(n===mr||n===gr||n===xr||n===_r)if(a===vt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===mr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===gr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===xr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===_r)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===mr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===gr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===xr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===_r)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Ya||n===qa||n===$a||n===Za)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Ya)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===qa)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===$a)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Za)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Ja||n===Ka||n===ja||n===Qa||n===eo||n===vr||n===to)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Ja||n===Ka)return a===vt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===ja)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Qa)return r.COMPRESSED_R11_EAC;if(n===eo)return r.COMPRESSED_SIGNED_R11_EAC;if(n===vr)return r.COMPRESSED_RG11_EAC;if(n===to)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===no||n===io||n===so||n===ro||n===ao||n===oo||n===lo||n===co||n===ho||n===uo||n===po||n===fo||n===mo||n===go)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===no)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===io)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===so)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===ro)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===ao)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===oo)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===lo)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===co)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===ho)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===uo)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===po)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===fo)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===mo)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===go)return a===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===xo||n===_o||n===vo)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===xo)return a===vt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===_o)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===vo)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===yo||n===bo||n===yr||n===Mo)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===yo)return r.COMPRESSED_RED_RGTC1_EXT;if(n===bo)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===yr)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Mo)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Wi?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var m0=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,g0=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,nc=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new er(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Yn({vertexShader:m0,fragmentShader:g0,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new _n(new rr(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},ic=class extends kn{constructor(e,t){super();let n=this,s=null,r=1,a=null,o="local-floor",c=1,l=null,h=null,p=null,d=null,u=null,x=null,E=typeof XRWebGLBinding<"u",g=new nc,m={},y=t.getContextAttributes(),A=null,v=null,T=[],b=[],f=new Ye,w=null,I=null,P=new pn;P.viewport=new kt;let F=new pn;F.viewport=new kt;let B=[P,F],q=new Fa,N=null,R=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(K){let ae=T[K];return ae===void 0&&(ae=new ms,T[K]=ae),ae.getTargetRaySpace()},this.getControllerGrip=function(K){let ae=T[K];return ae===void 0&&(ae=new ms,T[K]=ae),ae.getGripSpace()},this.getHand=function(K){let ae=T[K];return ae===void 0&&(ae=new ms,T[K]=ae),ae.getHandSpace()};function z(K){let ae=b.indexOf(K.inputSource);if(ae===-1)return;let we=T[ae];we!==void 0&&(we.update(K.inputSource,K.frame,l||a),we.dispatchEvent({type:K.type,data:K.inputSource}))}function H(){s.removeEventListener("select",z),s.removeEventListener("selectstart",z),s.removeEventListener("selectend",z),s.removeEventListener("squeeze",z),s.removeEventListener("squeezestart",z),s.removeEventListener("squeezeend",z),s.removeEventListener("end",H),s.removeEventListener("inputsourceschange",ie);for(let K=0;K<T.length;K++){let ae=b[K];ae!==null&&(b[K]=null,T[K].disconnect(ae))}N=null,R=null,g.reset();for(let K in m)delete m[K];if(e.setRenderTarget(A),u=null,d=null,p=null,s=null,v=null,Fe.stop(),n.isPresenting=!1,e.setPixelRatio(w),e.setSize(f.width,f.height,!1),I!==null){let K=I.camera;K.fov=I.fov,K.zoom=I.zoom,K.updateProjectionMatrix(),I=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(K){r=K,n.isPresenting===!0&&We("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(K){o=K,n.isPresenting===!0&&We("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(K){l=K},this.getBaseLayer=function(){return d!==null?d:u},this.getBinding=function(){return p===null&&E&&(p=new XRWebGLBinding(s,t)),p},this.getFrame=function(){return x},this.getSession=function(){return s},this.setSession=async function(K){if(s=K,s!==null){if(A=e.getRenderTarget(),s.addEventListener("select",z),s.addEventListener("selectstart",z),s.addEventListener("selectend",z),s.addEventListener("squeeze",z),s.addEventListener("squeezestart",z),s.addEventListener("squeezeend",z),s.addEventListener("end",H),s.addEventListener("inputsourceschange",ie),y.xrCompatible!==!0&&await t.makeXRCompatible(),w=e.getPixelRatio(),e.getSize(f),E&&"createProjectionLayer"in XRWebGLBinding.prototype){let we=null,ge=null,re=null;y.depth&&(re=y.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,we=y.stencil?ui:ai,ge=y.stencil?Wi:zn);let he={colorFormat:t.RGBA8,depthFormat:re,scaleFactor:r};p=this.getBinding(),d=p.createProjectionLayer(he),s.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),v=new Tn(d.textureWidth,d.textureHeight,{format:Vn,type:Rn,depthTexture:new hi(d.textureWidth,d.textureHeight,ge,void 0,void 0,void 0,void 0,void 0,void 0,we),stencilBuffer:y.stencil,colorSpace:e.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let we={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};u=new XRWebGLLayer(s,t,we),s.updateRenderState({baseLayer:u}),e.setPixelRatio(1),e.setSize(u.framebufferWidth,u.framebufferHeight,!1),v=new Tn(u.framebufferWidth,u.framebufferHeight,{format:Vn,type:Rn,colorSpace:e.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}v.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await s.requestReferenceSpace(o),Fe.setContext(s),Fe.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function ie(K){for(let ae=0;ae<K.removed.length;ae++){let we=K.removed[ae],ge=b.indexOf(we);ge>=0&&(b[ge]=null,T[ge].disconnect(we))}for(let ae=0;ae<K.added.length;ae++){let we=K.added[ae],ge=b.indexOf(we);if(ge===-1){for(let he=0;he<T.length;he++)if(he>=b.length){b.push(we),ge=he;break}else if(b[he]===null){b[he]=we,ge=he;break}if(ge===-1)break}let re=T[ge];re&&re.connect(we)}}function Y(K,ae){ae===null?K.matrixWorld.copy(K.matrix):K.matrixWorld.multiplyMatrices(ae.matrixWorld,K.matrix),K.matrixWorldInverse.copy(K.matrixWorld).invert()}this.updateCamera=function(K){if(s===null)return;let ae=K.near,we=K.far;g.texture!==null&&(g.depthNear>0&&(ae=g.depthNear),g.depthFar>0&&(we=g.depthFar)),q.near=F.near=P.near=ae,q.far=F.far=P.far=we,(N!==q.near||R!==q.far)&&(s.updateRenderState({depthNear:q.near,depthFar:q.far}),N=q.near,R=q.far),q.layers.mask=K.layers.mask|6,P.layers.mask=q.layers.mask&-5,F.layers.mask=q.layers.mask&-3;let ge=K.parent,re=q.cameras;Y(q,ge);for(let he=0;he<re.length;he++)Y(re[he],ge);q.projectionMatrix.copy(P.projectionMatrix),q.projectionMatrixInverse.copy(P.projectionMatrixInverse),I===null&&K.isPerspectiveCamera&&(I={camera:K,fov:K.fov,zoom:K.zoom}),ee(K,q,ge)};function ee(K,ae,we){we===null?K.matrix.copy(ae.matrixWorld):(K.matrix.copy(we.matrixWorld),K.matrix.invert(),K.matrix.multiply(ae.matrixWorld)),K.matrix.decompose(K.position,K.quaternion,K.scale),K.updateMatrixWorld(!0),K.projectionMatrix.copy(ae.projectionMatrix),K.projectionMatrixInverse.copy(ae.projectionMatrixInverse),K.isPerspectiveCamera&&(K.fov=us*2*Math.atan(1/K.projectionMatrix.elements[5]),K.zoom=1)}this.getCamera=function(){return q},this.getFoveation=function(){if(!(d===null&&u===null))return c},this.setFoveation=function(K){c=K,d!==null&&(d.fixedFoveation=K),u!==null&&u.fixedFoveation!==void 0&&(u.fixedFoveation=K)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(q)},this.getCameraTexture=function(K){return m[K]};let j=null;function Te(K,ae){if(h=ae.getViewerPose(l||a),x=ae,h!==null){let we=h.views;u!==null&&(e.setRenderTargetFramebuffer(v,u.framebuffer),e.setRenderTarget(v));let ge=!1;we.length!==q.cameras.length&&(q.cameras.length=0,ge=!0);for(let ke=0;ke<we.length;ke++){let it=we[ke],Ve=null;if(u!==null)Ve=u.getViewport(it);else{let wt=p.getViewSubImage(d,it);Ve=wt.viewport,ke===0&&(e.setRenderTargetTextures(v,wt.colorTexture,wt.depthStencilTexture),e.setRenderTarget(v))}let De=B[ke];De===void 0&&(De=new pn,De.layers.enable(ke),De.viewport=new kt,B[ke]=De),De.matrix.fromArray(it.transform.matrix),De.matrix.decompose(De.position,De.quaternion,De.scale),De.projectionMatrix.fromArray(it.projectionMatrix),De.projectionMatrixInverse.copy(De.projectionMatrix).invert(),De.viewport.set(Ve.x,Ve.y,Ve.width,Ve.height),ke===0&&(q.matrix.copy(De.matrix),q.matrix.decompose(q.position,q.quaternion,q.scale)),ge===!0&&q.cameras.push(De)}let re=s.enabledFeatures;if(re&&re.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&E){p=n.getBinding();let ke=p.getDepthInformation(we[0]);ke&&ke.isValid&&ke.texture&&g.init(ke,s.renderState)}if(re&&re.includes("camera-access")&&E){e.state.unbindTexture(),p=n.getBinding();for(let ke=0;ke<we.length;ke++){let it=we[ke].camera;if(it){let Ve=m[it];Ve||(Ve=new er,m[it]=Ve);let De=p.getCameraImage(it);Ve.sourceTexture=De}}}}for(let we=0;we<T.length;we++){let ge=b[we],re=T[we];ge!==null&&re!==void 0&&re.update(ge,ae,l||a)}j&&j(K,ae),ae.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ae}),x=null}let Fe=new sd;Fe.setAnimationLoop(Te),this.setAnimationLoop=function(K){j=K},this.dispose=function(){}}},x0=new Rt,fd=new tt;fd.set(-1,0,0,0,1,0,0,0,1);function _0(i,e){function t(g,m){g.matrixAutoUpdate===!0&&g.updateMatrix(),m.value.copy(g.matrix)}function n(g,m){m.color.getRGB(g.fogColor.value,Wl(i)),m.isFog?(g.fogNear.value=m.near,g.fogFar.value=m.far):m.isFogExp2&&(g.fogDensity.value=m.density)}function s(g,m,y,A,v){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?r(g,m):m.isMeshLambertMaterial?(r(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(r(g,m),p(g,m)):m.isMeshPhongMaterial?(r(g,m),h(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(r(g,m),d(g,m),m.isMeshPhysicalMaterial&&u(g,m,v)):m.isMeshMatcapMaterial?(r(g,m),x(g,m)):m.isMeshDepthMaterial?r(g,m):m.isMeshDistanceMaterial?(r(g,m),E(g,m)):m.isMeshNormalMaterial?r(g,m):m.isLineBasicMaterial?(a(g,m),m.isLineDashedMaterial&&o(g,m)):m.isPointsMaterial?c(g,m,y,A):m.isSpriteMaterial?l(g,m):m.isShadowMaterial?(g.color.value.copy(m.color),g.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(g,m){g.opacity.value=m.opacity,m.color&&g.diffuse.value.copy(m.color),m.emissive&&g.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(g.map.value=m.map,t(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.bumpMap&&(g.bumpMap.value=m.bumpMap,t(m.bumpMap,g.bumpMapTransform),g.bumpScale.value=m.bumpScale,m.side===gn&&(g.bumpScale.value*=-1)),m.normalMap&&(g.normalMap.value=m.normalMap,t(m.normalMap,g.normalMapTransform),g.normalScale.value.copy(m.normalScale),m.side===gn&&g.normalScale.value.negate()),m.displacementMap&&(g.displacementMap.value=m.displacementMap,t(m.displacementMap,g.displacementMapTransform),g.displacementScale.value=m.displacementScale,g.displacementBias.value=m.displacementBias),m.emissiveMap&&(g.emissiveMap.value=m.emissiveMap,t(m.emissiveMap,g.emissiveMapTransform)),m.specularMap&&(g.specularMap.value=m.specularMap,t(m.specularMap,g.specularMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest);let y=e.get(m),A=y.envMap,v=y.envMapRotation;A&&(g.envMap.value=A,g.envMapRotation.value.setFromMatrix4(x0.makeRotationFromEuler(v)).transpose(),A.isCubeTexture&&A.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(fd),g.reflectivity.value=m.reflectivity,g.ior.value=m.ior,g.refractionRatio.value=m.refractionRatio),m.lightMap&&(g.lightMap.value=m.lightMap,g.lightMapIntensity.value=m.lightMapIntensity,t(m.lightMap,g.lightMapTransform)),m.aoMap&&(g.aoMap.value=m.aoMap,g.aoMapIntensity.value=m.aoMapIntensity,t(m.aoMap,g.aoMapTransform))}function a(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,m.map&&(g.map.value=m.map,t(m.map,g.mapTransform))}function o(g,m){g.dashSize.value=m.dashSize,g.totalSize.value=m.dashSize+m.gapSize,g.scale.value=m.scale}function c(g,m,y,A){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.size.value=m.size*y,g.scale.value=A*.5,m.map&&(g.map.value=m.map,t(m.map,g.uvTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function l(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.rotation.value=m.rotation,m.map&&(g.map.value=m.map,t(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function h(g,m){g.specular.value.copy(m.specular),g.shininess.value=Math.max(m.shininess,1e-4)}function p(g,m){m.gradientMap&&(g.gradientMap.value=m.gradientMap)}function d(g,m){g.metalness.value=m.metalness,m.metalnessMap&&(g.metalnessMap.value=m.metalnessMap,t(m.metalnessMap,g.metalnessMapTransform)),g.roughness.value=m.roughness,m.roughnessMap&&(g.roughnessMap.value=m.roughnessMap,t(m.roughnessMap,g.roughnessMapTransform)),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)}function u(g,m,y){g.ior.value=m.ior,m.diffuseRoughness>0&&(g.diffuseRoughness.value=m.diffuseRoughness,m.diffuseRoughnessMap&&(g.diffuseRoughnessMap.value=m.diffuseRoughnessMap,t(m.diffuseRoughnessMap,g.diffuseRoughnessMapTransform))),m.sheen>0&&(g.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),g.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(g.sheenColorMap.value=m.sheenColorMap,t(m.sheenColorMap,g.sheenColorMapTransform)),m.sheenRoughnessMap&&(g.sheenRoughnessMap.value=m.sheenRoughnessMap,t(m.sheenRoughnessMap,g.sheenRoughnessMapTransform))),m.clearcoat>0&&(g.clearcoat.value=m.clearcoat,g.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(g.clearcoatMap.value=m.clearcoatMap,t(m.clearcoatMap,g.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,t(m.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(g.clearcoatNormalMap.value=m.clearcoatNormalMap,t(m.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===gn&&g.clearcoatNormalScale.value.negate())),m.dispersion>0&&(g.dispersion.value=m.dispersion),m.retroreflectivity>0&&(g.retroreflectivity.value=m.retroreflectivity),m.iridescence>0&&(g.iridescence.value=m.iridescence,g.iridescenceIOR.value=m.iridescenceIOR,g.iridescenceThicknessMinimum.value=m.iridescenceThicknessMinimum,g.iridescenceThicknessMaximum.value=m.iridescenceThicknessMaximum,m.iridescenceMap&&(g.iridescenceMap.value=m.iridescenceMap,t(m.iridescenceMap,g.iridescenceMapTransform)),m.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=m.iridescenceThicknessMap,t(m.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),m.transmission>0&&(g.transmission.value=m.transmission,g.transmissionSamplerMap.value=y.texture,g.transmissionSamplerSize.value.set(y.width,y.height),m.transmissionMap&&(g.transmissionMap.value=m.transmissionMap,t(m.transmissionMap,g.transmissionMapTransform)),g.thickness.value=m.thickness,m.thicknessMap&&(g.thicknessMap.value=m.thicknessMap,t(m.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=m.attenuationDistance,g.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(g.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(g.anisotropyMap.value=m.anisotropyMap,t(m.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=m.specularIntensity,g.specularColor.value.copy(m.specularColor),m.specularColorMap&&(g.specularColorMap.value=m.specularColorMap,t(m.specularColorMap,g.specularColorMapTransform)),m.specularIntensityMap&&(g.specularIntensityMap.value=m.specularIntensityMap,t(m.specularIntensityMap,g.specularIntensityMapTransform))}function x(g,m){m.matcap&&(g.matcap.value=m.matcap)}function E(g,m){let y=e.get(m).light;g.referencePosition.value.setFromMatrixPosition(y.matrixWorld),g.nearDistance.value=y.shadow.camera.near,g.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function v0(i,e,t,n){let s={},r={};function a(y,A){let v=A.program;n.uniformBlockBinding(y,v,s[y.id])}function o(y,A){let v=s[y.id];v===void 0&&(x(y),v=c(y),s[y.id]=v,y.addEventListener("dispose",g));let T=A.program;n.updateUBOMapping(y,T);let b=e.render.frame;r[y.id]!==b&&(l(y),r[y.id]=b)}function c(y){let A=i.createBuffer(),v=y.__size,T=y.usage;return i.bindBuffer(i.UNIFORM_BUFFER,A),i.bufferData(i.UNIFORM_BUFFER,v,T),i.bindBuffer(i.UNIFORM_BUFFER,null),A}function l(y){let A=s[y.id],v=y.uniforms,T=y.__cache;i.bindBuffer(i.UNIFORM_BUFFER,A);for(let b=0,f=v.length;b<f;b++){let w=v[b];if(Array.isArray(w))for(let I=0,P=w.length;I<P;I++)h(w[I],b,I,T);else h(w,b,0,T)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(y,A,v,T){if(d(y,A,v,T)===!0){let b=y.__offset,f=y.value;if(Array.isArray(f)){let w=0;for(let I=0;I<f.length;I++){let P=f[I],F=E(P,!0);p(P,y.__data,w),w+=F.storage/Float32Array.BYTES_PER_ELEMENT}}else p(f,y.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,b,y.__data)}}function p(y,A,v){typeof y=="number"||typeof y=="boolean"?A[v]=y:y.isMatrix3?(A[v]=y.elements[0],A[v+1]=y.elements[1],A[v+2]=y.elements[2],A[v+3]=0,A[v+4]=y.elements[3],A[v+5]=y.elements[4],A[v+6]=y.elements[5],A[v+7]=0,A[v+8]=y.elements[6],A[v+9]=y.elements[7],A[v+10]=y.elements[8],A[v+11]=0):ArrayBuffer.isView(y)?A.set(y.subarray(0,A.length-v),v):y.toArray(A,v)}function d(y,A,v,T){let b=y.value,f=A+"_"+v;if(Array.isArray(b)){T[f]===void 0&&(T[f]=[]);let w=T[f],I=!1;for(let P=0;P<b.length;P++)u(b[P],w,P)===!0&&(I=!0);return I}return u(b,T,f)}function u(y,A,v){if(A[v]===void 0)return typeof y=="number"||typeof y=="boolean"?A[v]=y:ArrayBuffer.isView(y)?A[v]=y.slice():A[v]=y.clone(),!0;{let T=A[v];if(typeof y=="number"||typeof y=="boolean"){if(T!==y)return A[v]=y,!0}else{if(ArrayBuffer.isView(y))return!0;if(T.equals(y)===!1)return T.copy(y),!0}}return!1}function x(y){let A=y.uniforms,v=0,T=16;for(let f=0,w=A.length;f<w;f++){let I=Array.isArray(A[f])?A[f]:[A[f]];for(let P=0,F=I.length;P<F;P++){let B=I[P],q=Array.isArray(B.value)?B.value:[B.value],N=Array.isArray(A[f])||Array.isArray(B.value),R=v;for(let H=0,ie=q.length;H<ie;H++){let Y=q[H],ee=E(Y,N),j=v%T,Te=j%ee.boundary,Fe=j+Te;v+=Te,Fe!==0&&T-Fe<ee.storage&&(v+=T-Fe),H===0&&(R=v),v+=ee.storage}let z=B.type==="int"?Int32Array:B.type==="uint"?Uint32Array:Float32Array;B.__data=new z((v-R)/Float32Array.BYTES_PER_ELEMENT),B.__offset=R}}let b=v%T;return b>0&&(v+=T-b),y.__size=v,y.__cache={},this}function E(y,A){let v={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(v.boundary=4,v.storage=4):y.isVector2?(v.boundary=8,v.storage=8):y.isVector3||y.isColor?(v.boundary=16,v.storage=12):y.isVector4?(v.boundary=16,v.storage=16):y.isMatrix3?(v.boundary=16,v.storage=48):y.isMatrix4?(v.boundary=16,v.storage=64):y.isTexture?We("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(y)?(v.boundary=16,v.storage=y.byteLength):We("WebGLRenderer: Unsupported uniform value type.",y),A===!0&&(v.boundary=16,v.storage=Math.ceil(v.storage/16)*16),v}function g(y){let A=y.target;A.removeEventListener("dispose",g),i.deleteBuffer(s[A.id]),delete s[A.id],delete r[A.id]}function m(){for(let y in s)i.deleteBuffer(s[y]);s={},r={}}return{bind:a,update:o,dispose:m}}var y0=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Zn=null;function b0(){return Zn===null&&(Zn=new ga(y0,16,16,Ni,Gn),Zn.name="DFG_LUT",Zn.minFilter=fn,Zn.magFilter=fn,Zn.wrapS=Pn,Zn.wrapT=Pn,Zn.generateMipmaps=!1,Zn.needsUpdate=!0),Zn}var To=class{constructor(e={}){let{canvas:t=Ah(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:p=!1,reversedDepthBuffer:d=!1,outputBufferType:u=Rn}=e;this.isWebGLRenderer=!0;let x;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");x=n.getContextAttributes().alpha}else x=a;let E=u,g=new Set([Xa,Wa,Va]),m=new Set([Rn,zn,Ss,Wi,Ha,Ga]),y=new Uint32Array(4),A=new Int32Array(4),v={textures:[],min:[],max:[],resolution:[]},T=null,b=null,f=[],w=[],I=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=$n,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let P=this,F=!1,B=null,q=null,N=null,R=null;this._outputColorSpace=Mn;let z=0,H=0,ie=null,Y=-1,ee=null,j=new kt,Te=new kt,Fe=null,K=new ut(0),ae=0,we=t.width,ge=t.height,re=1,he=null,$e=null,ke=new kt(0,0,we,ge),it=new kt(0,0,we,ge),Ve=!1,De=new zi,wt=new xa,bt=!1,qe=!1,Z=new Rt,_e=new U,ot=new kt,Et={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},$t=!1;function Zt(){return ie===null?re:1}let k=n;function en(S,O){return t.getContext(S,O)}let yt,_t,Me,Mt,Ge,Ze,C,M,W,le,se,fe,ve,J,te,ce,D,ne,$,me,ue,pe,Le;try{let S={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:p};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"187"}`),t.addEventListener("webglcontextlost",ze,!1),t.addEventListener("webglcontextrestored",je,!1),t.addEventListener("webglcontextcreationerror",Se,!1),k===null){let O="webgl2";if(k=en(O,S),k===null)throw en(O)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Je()}catch(S){throw t.removeEventListener("webglcontextlost",ze,!1),t.removeEventListener("webglcontextrestored",je,!1),t.removeEventListener("webglcontextcreationerror",Se,!1),Ke("WebGLRenderer: "+S.message),S}function Je(){yt=new Nm(k),yt.init(),ue=new f0(k,yt),_t=new bm(k,yt,e,ue),Me=new u0(k,yt),_t.reversedDepthBuffer&&d&&Me.buffers.depth.setReversed(!0),q=k.createFramebuffer(),N=k.createFramebuffer(),R=k.createFramebuffer(),Mt=new Um(k),Ge=new jg,Ze=new p0(k,yt,Me,Ge,_t,ue,Mt),C=new Pm(P),M=new Fu(k),pe=new vm(k,M),W=new Lm(k,M,Mt,pe),le=new Om(k,W,M,pe,Mt),ne=new Fm(k,_t,Ze),te=new Mm(Ge),se=new Kg(P,C,yt,_t,pe,te),fe=new _0(P,Ge),ve=new e0,J=new a0(yt),D=new _m(P,C,Me,le,x,c),ce=new d0(P,le,_t),Le=new v0(k,Mt,_t,Me),$=new ym(k,yt,Mt),me=new Dm(k,yt,Mt),Mt.programs=se.programs,P.capabilities=_t,P.extensions=yt,P.properties=Ge,P.renderLists=ve,P.shadowMap=ce,P.state=Me,P.info=Mt}E!==Rn&&(I=new km(E,t.width,t.height,o,s,r));let de=new ic(P,k);this.xr=de,this.getContext=function(){return k},this.getContextAttributes=function(){return k.getContextAttributes()},this.forceContextLoss=function(){let S=yt.get("WEBGL_lose_context");S&&S.loseContext()},this.forceContextRestore=function(){let S=yt.get("WEBGL_lose_context");S&&S.restoreContext()},this.getPixelRatio=function(){return re},this.setPixelRatio=function(S){S!==void 0&&(re=S,this.setSize(we,ge,!1))},this.getSize=function(S){return S.set(we,ge)},this.setSize=function(S,O,X=!0){if(de.isPresenting){We("WebGLRenderer: Can't change size while VR device is presenting.");return}we=S,ge=O,t.width=Math.floor(S*re),t.height=Math.floor(O*re),X===!0&&(t.style.width=S+"px",t.style.height=O+"px"),I!==null&&I.setSize(t.width,t.height),this.setViewport(0,0,S,O)},this.getDrawingBufferSize=function(S){return S.set(we*re,ge*re).floor()},this.setDrawingBufferSize=function(S,O,X){we=S,ge=O,re=X,t.width=Math.floor(S*X),t.height=Math.floor(O*X),this.setViewport(0,0,S,O)},this.setEffects=function(S){if(E===Rn){Ke("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(S){for(let O=0;O<S.length;O++)if(S[O].isOutputPass===!0){We("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}I.setEffects(S||[])},this.getCurrentViewport=function(S){return S.copy(j)},this.getViewport=function(S){return S.copy(ke)},this.setViewport=function(S,O,X,G){S.isVector4?ke.set(S.x,S.y,S.z,S.w):ke.set(S,O,X,G),Me.viewport(j.copy(ke).multiplyScalar(Zt()).round())},this.getScissor=function(S){return S.copy(it)},this.setScissor=function(S,O,X,G){S.isVector4?it.set(S.x,S.y,S.z,S.w):it.set(S,O,X,G),Me.scissor(Te.copy(it).multiplyScalar(Zt()).round())},this.getScissorTest=function(){return Ve},this.setScissorTest=function(S){Me.setScissorTest(Ve=S)},this.setOpaqueSort=function(S){he=S},this.setTransparentSort=function(S){$e=S},this.getClearColor=function(S){return S.copy(D.getClearColor())},this.setClearColor=function(){D.setClearColor(...arguments)},this.getClearAlpha=function(){return D.getClearAlpha()},this.setClearAlpha=function(){D.setClearAlpha(...arguments)},this.clear=function(S=!0,O=!0,X=!0){let G=0;if(S){let V=!1;if(ie!==null){let xe=ie.texture.format;V=g.has(xe)}if(V){let xe=ie.texture.type,Ne=m.has(xe),ye=D.getClearColor(),Ce=D.getClearAlpha(),Be=ye.r,Qe=ye.g,st=ye.b;Ne?(y[0]=Be,y[1]=Qe,y[2]=st,y[3]=Ce,k.clearBufferuiv(k.COLOR,0,y)):(A[0]=Be,A[1]=Qe,A[2]=st,A[3]=Ce,k.clearBufferiv(k.COLOR,0,A))}else G|=k.COLOR_BUFFER_BIT}O&&(G|=k.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),X&&(G|=k.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),G!==0&&k.clear(G)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(S){S.setRenderer(this),B=S},this.dispose=function(){t.removeEventListener("webglcontextlost",ze,!1),t.removeEventListener("webglcontextrestored",je,!1),t.removeEventListener("webglcontextcreationerror",Se,!1),D.dispose(),ve.dispose(),J.dispose(),Ze.dispose(),Ge.dispose(),C.dispose(),le.dispose(),W.dispose(),pe.dispose(),Le.dispose(),se.dispose(),de.dispose(),de.removeEventListener("sessionstart",Lt),de.removeEventListener("sessionend",Q),Ie.stop()};function ze(S){S.preventDefault(),kl("WebGLRenderer: Context Lost."),F=!0}function je(){kl("WebGLRenderer: Context Restored."),F=!1;let S=Mt.autoReset,O=ce.enabled,X=ce.autoUpdate,G=ce.needsUpdate,V=ce.type;Je(),Mt.autoReset=S,ce.enabled=O,ce.autoUpdate=X,ce.needsUpdate=G,ce.type=V}function Se(S){Ke("WebGLRenderer: A WebGL context could not be created. Reason: ",S.statusMessage)}function dt(S){let O=S.target;O.removeEventListener("dispose",dt),It(O)}function It(S){Pt(S),Ge.remove(S)}function Pt(S){let O=Ge.get(S).programs;O!==void 0&&(O.forEach(function(X){se.releaseProgram(X)}),S.isShaderMaterial&&se.releaseShaderCache(S))}this.renderBufferDirect=function(S,O,X,G,V,xe){O===null&&(O=Et);let Ne=V.isMesh&&V.matrixWorld.determinantAffine()<0,ye=Ft(S,O,X,G,V);Me.setMaterial(G,Ne);let Ce=X.index,Be=1;if(G.wireframe===!0){if(Ce=W.getWireframeAttribute(X),Ce===void 0)return;Be=2}let Qe=X.drawRange,st=X.attributes.position,Ue=Qe.start*Be,ct=(Qe.start+Qe.count)*Be;xe!==null&&(Ue=Math.max(Ue,xe.start*Be),ct=Math.min(ct,(xe.start+xe.count)*Be)),Ce!==null?(Ue=Math.max(Ue,0),ct=Math.min(ct,Ce.count)):st!=null&&(Ue=Math.max(Ue,0),ct=Math.min(ct,st.count));let Vt=ct-Ue;if(Vt<0||Vt===1/0)return;pe.setup(V,G,ye,X,Ce);let Ct,Tt=$;if(Ce!==null&&(Ct=M.get(Ce),Tt=me,Tt.setIndex(Ct)),V.isMesh)G.wireframe===!0?(Me.setLineWidth(G.wireframeLinewidth*Zt()),Tt.setMode(k.LINES)):Tt.setMode(k.TRIANGLES);else if(V.isLine){let an=G.linewidth;an===void 0&&(an=1),Me.setLineWidth(an*Zt()),V.isLineSegments?Tt.setMode(k.LINES):V.isLineLoop?Tt.setMode(k.LINE_LOOP):Tt.setMode(k.LINE_STRIP)}else V.isPoints?Tt.setMode(k.POINTS):V.isSprite&&Tt.setMode(k.TRIANGLES);if(V.isBatchedMesh)if(yt.get("WEBGL_multi_draw"))Tt.renderMultiDraw(V._multiDrawStarts,V._multiDrawCounts,V._multiDrawCount);else{let an=V._multiDrawStarts,Oe=V._multiDrawCounts,un=V._multiDrawCount,mt=Ce?M.get(Ce).bytesPerElement:1,Li=Ge.get(G).currentProgram.getUniforms();for(let on=0;on<un;on++)Li.setValue(k,"_gl_DrawID",on),Tt.render(an[on]/mt,Oe[on])}else if(V.isInstancedMesh)Tt.renderInstances(Ue,Vt,V.count);else if(X.isInstancedBufferGeometry){let an=X._maxInstanceCount!==void 0?X._maxInstanceCount:1/0,Oe=Math.min(X.instanceCount,an);Tt.renderInstances(Ue,Vt,Oe)}else Tt.render(Ue,Vt)};function Wn(S,O,X,G){B!==null&&S.isNodeMaterial&&B.setObject(G,S),bt===!0&&te.setState(S,X,!1),S.transparent===!0&&S.side===Ln&&S.forceSinglePass===!1?(S.side=gn,S.needsUpdate=!0,He(S,O,G),S.side=qn,S.needsUpdate=!0,He(S,O,G),S.side=Ln):He(S,O,G)}this.compile=function(S,O,X=null){X===null&&(X=S),B!==null&&B.renderStart(S,O,X),b=J.get(X),b.init(O),w.push(b),X.traverseVisible(function(V){V.isLight&&V.layers.test(O.layers)&&(b.pushLight(V),V.castShadow&&b.pushShadow(V))}),S!==X&&S.traverseVisible(function(V){V.isLight&&V.layers.test(O.layers)&&(b.pushLight(V),V.castShadow&&b.pushShadow(V))}),b.setupLights(),B!==null&&B.updateLights(b.state.lightsArray),qe=this.localClippingEnabled,bt=te.init(this.clippingPlanes,qe),bt===!0&&te.setGlobalState(this.clippingPlanes,O),B!==null&&ce.render(b.state.shadowsArray,X,O);let G=new Set;return S.traverse(function(V){if(!(V.isMesh||V.isPoints||V.isLine||V.isSprite))return;let xe=V.material;if(xe)if(Array.isArray(xe))for(let Ne=0;Ne<xe.length;Ne++){let ye=xe[Ne];Wn(ye,X,O,V),G.add(ye)}else Wn(xe,X,O,V),G.add(xe)}),b=w.pop(),B!==null&&B.renderEnd(),G},this.compileAsync=function(S,O,X=null){let G=this.compile(S,O,X);return new Promise(V=>{function xe(){if(G.forEach(function(Ne){let Ce=Ge.get(Ne).currentProgram;(Ce===void 0||Ce.isReady())&&G.delete(Ne)}),G.size===0){V(S);return}setTimeout(xe,10)}yt.get("KHR_parallel_shader_compile")!==null?xe():setTimeout(xe,10)})};let mi=null;function zt(S){mi&&mi(S)}function Lt(){Ie.stop()}function Q(){Ie.start()}let Ie=new sd;Ie.setAnimationLoop(zt),typeof self<"u"&&Ie.setContext(self),this.setAnimationLoop=function(S){mi=S,de.setAnimationLoop(S),S===null?Ie.stop():Ie.start()},de.addEventListener("sessionstart",Lt),de.addEventListener("sessionend",Q),this.render=function(S,O){if(O!==void 0&&O.isCamera!==!0){Ke("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(F===!0)return;B!==null&&B.renderStart(S,O);let X=de.enabled===!0&&de.isPresenting===!0,G=I!==null&&(ie===null||X)&&I.begin(P,ie);if(S.matrixWorldAutoUpdate===!0&&S.updateMatrixWorld(),O.parent===null&&O.matrixWorldAutoUpdate===!0&&O.updateMatrixWorld(),de.enabled===!0&&de.isPresenting===!0&&(I===null||I.isCompositing()===!1)&&(de.cameraAutoUpdate===!0&&de.updateCamera(O),O=de.getCamera()),S.isScene===!0&&S.onBeforeRender(P,S,O,ie),b=J.get(S,w.length),b.init(O),b.state.textureUnits=Ze.getTextureUnits(),w.push(b),Z.multiplyMatrices(O.projectionMatrix,O.matrixWorldInverse),O.isArrayCamera?wt.setFromArrayCamera(O):De.setFromProjectionMatrix(Z,Nn,O.reversedDepth),qe=this.localClippingEnabled,bt=te.init(this.clippingPlanes,qe),T=ve.get(S,f.length),T.init(),f.push(T),this.info.render.frame++,de.enabled===!0&&de.isPresenting===!0){let Ne=P.xr.getDepthSensingMesh();Ne!==null&&lt(Ne,O,-1/0,P.sortObjects)}lt(S,O,0,P.sortObjects),T.finish(),B!==null&&B.updateLights(b.state.lightsArray),P.sortObjects===!0&&T.sort(he,$e),$t=de.enabled===!1||de.isPresenting===!1||de.hasDepthSensing()===!1,$t&&D.addToRenderList(T,S),this.info.autoReset===!0&&this.info.reset(),bt===!0&&te.beginShadows();let V=b.state.shadowsArray;if(ce.render(V,S,O),bt===!0&&te.endShadows(),(G&&I.hasRenderPass())===!1){let Ne=T.opaque,ye=T.transmissive;if(b.setupLights(),O.isArrayCamera){let Ce=O.cameras;if(ye.length>0)for(let Be=0,Qe=Ce.length;Be<Qe;Be++){let st=Ce[Be];Dt(Ne,ye,S,st)}$t&&D.render(S);for(let Be=0,Qe=Ce.length;Be<Qe;Be++){let st=Ce[Be];et(T,S,st,st.viewport)}}else ye.length>0&&Dt(Ne,ye,S,O),$t&&D.render(S),et(T,S,O)}ie!==null&&H===0&&(Ze.updateMultisampleRenderTarget(ie),Ze.updateRenderTargetMipmap(ie)),G&&I.end(P),S.isScene===!0&&S.onAfterRender(P,S,O),pe.resetDefaultState(),Y=-1,ee=null,w.pop(),w.length>0?(b=w[w.length-1],Ze.setTextureUnits(b.state.textureUnits),bt===!0&&te.setGlobalState(P.clippingPlanes,b.state.camera)):b=null,f.pop(),f.length>0?T=f[f.length-1]:T=null,B!==null&&B.renderEnd()};function lt(S,O,X,G){if(S.visible===!1)return;if(S.layers.test(O.layers)){if(S.isGroup)X=S.renderOrder;else if(S.isLOD)S.autoUpdate===!0&&S.update(O);else if(S.isLight)b.pushLight(S),S.castShadow&&b.pushShadow(S);else if(S.isSprite){let Ne=O.isArrayCamera?wt:De;if(!S.frustumCulled||S.intersectsFrustum(Ne)){G&&ot.setFromMatrixPosition(S.matrixWorld).applyMatrix4(Z);let ye=le.update(S),Ce=S.material;Ce.visible&&T.push(S,ye,Ce,X,ot.z,null,O)}}else if(S.isMesh||S.isLine||S.isPoints){let Ne=O.isArrayCamera?wt:De;if(!S.frustumCulled||S.intersectsFrustum(Ne)){let ye=le.update(S),Ce=S.material;if(G&&(S.boundingSphere!==void 0?(S.boundingSphere===null&&S.computeBoundingSphere(),ot.copy(S.boundingSphere.center)):(ye.boundingSphere===null&&ye.computeBoundingSphere(),ot.copy(ye.boundingSphere.center)),ot.applyMatrix4(S.matrixWorld).applyMatrix4(Z)),Array.isArray(Ce)){let Be=ye.groups;for(let Qe=0,st=Be.length;Qe<st;Qe++){let Ue=Be[Qe],ct=Ce[Ue.materialIndex];ct&&ct.visible&&T.push(S,ye,ct,X,ot.z,Ue,O)}}else Ce.visible&&T.push(S,ye,Ce,X,ot.z,null,O)}}}let xe=S.children;for(let Ne=0,ye=xe.length;Ne<ye;Ne++)lt(xe[Ne],O,X,G)}function et(S,O,X,G){let{opaque:V,transmissive:xe,transparent:Ne}=S;b.setupLightsView(X),bt===!0&&te.setGlobalState(P.clippingPlanes,X),G&&Me.viewport(j.copy(G)),V.length>0&&Ut(V,O,X),xe.length>0&&Ut(xe,O,X),Ne.length>0&&Ut(Ne,O,X),Me.buffers.depth.setTest(!0),Me.buffers.depth.setMask(!0),Me.buffers.color.setMask(!0),Me.setPolygonOffset(!1)}function Dt(S,O,X,G){if((X.isScene===!0?X.overrideMaterial:null)!==null)return;if(b.state.transmissionRenderTarget[G.id]===void 0){let Ue=yt.has("EXT_color_buffer_half_float")||yt.has("EXT_color_buffer_float");b.state.transmissionRenderTarget[G.id]=new Tn(1,1,{generateMipmaps:!0,type:Ue?Gn:Rn,minFilter:di,samples:Math.max(4,_t.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:ht.workingColorSpace})}let xe=b.state.transmissionRenderTarget[G.id],Ne=G.viewport||j;xe.setSize(Ne.z*P.transmissionResolutionScale,Ne.w*P.transmissionResolutionScale);let ye=P.getRenderTarget(),Ce=P.getActiveCubeFace(),Be=P.getActiveMipmapLevel();P.setRenderTarget(xe),P.getClearColor(K),ae=P.getClearAlpha(),ae<1&&P.setClearColor(16777215,.5),P.clear(),$t&&D.render(X);let Qe=P.toneMapping;P.toneMapping=$n;let st=G.viewport;if(G.viewport!==void 0&&(G.viewport=void 0),b.setupLightsView(G),bt===!0&&te.setGlobalState(P.clippingPlanes,G),Ut(S,X,G),Ze.updateMultisampleRenderTarget(xe),Ze.updateRenderTargetMipmap(xe),yt.has("WEBGL_multisampled_render_to_texture")===!1){let Ue=!1;for(let ct=0,Vt=O.length;ct<Vt;ct++){let Ct=O[ct],{object:Tt,geometry:an,material:Oe,group:un}=Ct;if(Oe.side===Ln&&Tt.layers.test(G.layers)){let mt=Oe.side;Oe.side=gn,Oe.needsUpdate=!0,Ht(Tt,X,G,an,Oe,un),Oe.side=mt,Oe.needsUpdate=!0,Ue=!0}}Ue===!0&&(Ze.updateMultisampleRenderTarget(xe),Ze.updateRenderTargetMipmap(xe))}P.setRenderTarget(ye,Ce,Be),P.setClearColor(K,ae),st!==void 0&&(G.viewport=st),P.toneMapping=Qe}function Ut(S,O,X){let G=O.isScene===!0?O.overrideMaterial:null;for(let V=0,xe=S.length;V<xe;V++){let Ne=S[V],{object:ye,geometry:Ce,group:Be}=Ne,Qe=Ne.material;Qe.allowOverride===!0&&G!==null&&(Qe=G),ye.layers.test(X.layers)&&Ht(ye,O,X,Ce,Qe,Be)}}function Ht(S,O,X,G,V,xe){B!==null&&V.isNodeMaterial&&B.setObject(S,V),S.onBeforeRender(P,O,X,G,V,xe),S.modelViewMatrix.multiplyMatrices(X.matrixWorldInverse,S.matrixWorld),S.normalMatrix.getNormalMatrix(S.modelViewMatrix),V.onBeforeRender(P,O,X,G,S,xe),V.transparent===!0&&V.side===Ln&&V.forceSinglePass===!1?(V.side=gn,V.needsUpdate=!0,P.renderBufferDirect(X,O,G,V,S,xe),V.side=qn,V.needsUpdate=!0,P.renderBufferDirect(X,O,G,V,S,xe),V.side=Ln):P.renderBufferDirect(X,O,G,V,S,xe),S.onAfterRender(P,O,X,G,V,xe)}function L(S){let O=0;for(let X of S)X.texture!==null&&O++;return O}function He(S,O,X){O.isScene!==!0&&(O=Et);let G=Ge.get(S),V=b.state.lights,xe=b.state.shadowsArray,Ne=V.state.version,ye=se.getParameters(S,V.state,xe,O,X,b.state.lightProbeGridArray),Ce=se.getProgramCacheKey(ye),Be=G.programs;G.environment=S.isMeshStandardMaterial||S.isMeshLambertMaterial||S.isMeshPhongMaterial?O.environment:null,G.fog=O.fog;let Qe=S.isMeshStandardMaterial||S.isMeshLambertMaterial&&!S.envMap||S.isMeshPhongMaterial&&!S.envMap;G.envMap=C.get(S.envMap||G.environment,Qe),G.envMapRotation=G.environment!==null&&S.envMap===null?O.environmentRotation:S.envMapRotation,Be===void 0&&(S.addEventListener("dispose",dt),Be=new Map,G.programs=Be,G.programVariants=new Map);let st=Be.get(Ce);if(st!==void 0){if(G.currentProgram===st&&G.lightsStateVersion===Ne)return tn(S,ye),st}else ye.uniforms=se.getUniforms(S),B!==null&&S.isNodeMaterial&&B.build(S,X,ye),S.onBeforeCompile(ye,P),st=se.acquireProgram(ye,Ce),Be.set(Ce,st),G.uniforms=ye.uniforms;let Ue=G.uniforms;return(!S.isShaderMaterial&&!S.isRawShaderMaterial||S.clipping===!0)&&(Ue.clippingPlanes=te.uniform),tn(S,ye),G.needsLights=Jt(S),G.lightsStateVersion=Ne,G.needsLights&&(Ue.ambientLightColor.value=V.state.ambient,Ue.lightProbe.value=V.state.probe,Ue.sunLights.value=V.state.sun,Ue.sunLightShadows.value=V.state.sunShadow,Ue.directionalLights.value=V.state.directional,Ue.directionalLightShadows.value=V.state.directionalShadow,Ue.spotLights.value=V.state.spot,Ue.spotLightShadows.value=V.state.spotShadow,Ue.rectAreaLights.value=V.state.rectArea,Ue.ltc_1.value=V.state.rectAreaLTC1,Ue.ltc_2.value=V.state.rectAreaLTC2,Ue.pointLights.value=V.state.point,Ue.pointLightShadows.value=V.state.pointShadow,Ue.hemisphereLights.value=V.state.hemi,Ue.sunShadowMatrix.value=V.state.sunShadowMatrix,Ue.sunShadowCascade.value=V.state.sunShadowCascade,Ue.directionalShadowMatrix.value=V.state.directionalShadowMatrix,Ue.spotLightMatrix.value=V.state.spotLightMatrix,Ue.spotLightMap.value=V.state.spotLightMap,Ue.pointShadowMatrix.value=V.state.pointShadowMatrix),G.numLightProbeGrids=L(b.state.lightProbeGridArray),G.currentProgram=st,G.uniformsList=null,st}function Ee(S,O,X,G,V){let xe=Ge.get(S),Ne=xe.currentProgram.id+","+G+","+V,ye=xe.programVariants.get(Ne);return ye===void 0?(ye=He(S,O,X),xe.programVariants.set(Ne,ye)):(xe.currentProgram=ye,xe.uniformsList=null,xe.outputColorSpace=G,xe.toneMapping=V),ye}function Pe(S){if(S.uniformsList===null){let O=S.currentProgram.getUniforms();S.uniformsList=Es.seqWithValue(O.seq,S.uniforms)}return S.uniformsList}function tn(S,O){let X=Ge.get(S);X.outputColorSpace=O.outputColorSpace,X.batching=O.batching,X.batchingColor=O.batchingColor,X.instancing=O.instancing,X.instancingColor=O.instancingColor,X.instancingMorph=O.instancingMorph,X.skinning=O.skinning,X.morphTargets=O.morphTargets,X.morphNormals=O.morphNormals,X.morphColors=O.morphColors,X.morphTargetsCount=O.morphTargetsCount,X.numClippingPlanes=O.numClippingPlanes,X.numIntersection=O.numClipIntersection,X.vertexAlphas=O.vertexAlphas,X.vertexTangents=O.vertexTangents,X.toneMapping=O.toneMapping}function Ft(S,O,X,G,V){O.isScene!==!0&&(O=Et),Ze.resetTextureUnits();let xe=O.fog,Ne=G.isMeshStandardMaterial||G.isMeshLambertMaterial||G.isMeshPhongMaterial?O.environment:null,ye=ie===null?P.outputColorSpace:ie.isXRRenderTarget===!0?ie.texture.colorSpace:ht.workingColorSpace,Ce=G.isMeshStandardMaterial||G.isMeshLambertMaterial&&!G.envMap||G.isMeshPhongMaterial&&!G.envMap,Be=C.get(G.envMap||Ne,Ce),Qe=G.vertexColors===!0&&!!X.attributes.color&&X.attributes.color.itemSize===4,st=!!X.attributes.tangent&&(!!G.normalMap||G.anisotropy>0),Ue=!!X.morphAttributes.position,ct=!!X.morphAttributes.normal,Vt=!!X.morphAttributes.color,Ct=$n;G.toneMapped&&(ie===null||ie.isXRRenderTarget===!0)&&(Ct=P.toneMapping);let Tt=X.morphAttributes.position||X.morphAttributes.normal||X.morphAttributes.color,an=Tt!==void 0?Tt.length:0,Oe=Ge.get(G),un=b.state.lights;if(bt===!0&&(qe===!0||S!==ee)){let Bt=S===ee&&G.id===Y;te.setState(G,S,Bt)}let mt=!1,Li=!1;G.version===Oe.__version?Oe.needsLights&&Oe.lightsStateVersion!==un.state.version||V.isBatchedMesh&&Oe.batching===!1||!V.isBatchedMesh&&Oe.batching===!0||V.isBatchedMesh&&Oe.batchingColor===!0&&V._colorsTexture===null||V.isBatchedMesh&&Oe.batchingColor===!1&&V._colorsTexture!==null||V.isInstancedMesh&&Oe.instancing===!1||!V.isInstancedMesh&&Oe.instancing===!0||V.isSkinnedMesh&&Oe.skinning===!1||!V.isSkinnedMesh&&Oe.skinning===!0||V.isInstancedMesh&&Oe.instancingColor===!0&&V.instanceColor===null||V.isInstancedMesh&&Oe.instancingColor===!1&&V.instanceColor!==null||V.isInstancedMesh&&Oe.instancingMorph===!0&&V.morphTexture===null||V.isInstancedMesh&&Oe.instancingMorph===!1&&V.morphTexture!==null||Oe.envMap!==Be||G.fog===!0&&Oe.fog!==xe||Oe.numClippingPlanes!==void 0&&(Oe.numClippingPlanes!==te.numPlanes||Oe.numIntersection!==te.numIntersection)||Oe.vertexAlphas!==Qe||Oe.vertexTangents!==st||Oe.morphTargets!==Ue||Oe.morphNormals!==ct||Oe.morphColors!==Vt||Oe.morphTargetsCount!==an||Oe.numLightProbeGrids!==L(b.state.lightProbeGridArray)?mt=!0:(Oe.outputColorSpace!==ye||Oe.toneMapping!==Ct)&&(Li=!0):(mt=!0,Oe.__version=G.version);let on=Oe.currentProgram;(mt===!0||Li===!0)&&(on=Li===!0?Ee(G,O,V,ye,Ct):He(G,O,V),B&&G.isNodeMaterial&&B.onUpdateProgram(G,on,Oe));let Er=!1,gi=!1,Di=!1,ft=on.getUniforms(),sn=Oe.uniforms;if(Me.useProgram(on.program)&&(Er=!0,gi=!0,Di=!0),G.id!==Y&&(Y=G.id,gi=!0),Er||ee!==S){Me.buffers.depth.getReversed()&&S.reversedDepth!==!0&&(S._reversedDepth=!0,S.updateProjectionMatrix()),ft.setValue(k,"projectionMatrix",S.projectionMatrix),ft.setValue(k,"viewMatrix",S.matrixWorldInverse);let Kt=ft.map.cameraPosition;Kt!==void 0&&Kt.setValue(k,_e.setFromMatrixPosition(S.matrixWorld)),_t.logarithmicDepthBuffer&&ft.setValue(k,"logDepthBufFC",2/(Math.log(S.far+1)/Math.LN2)),(G.isMeshPhongMaterial||G.isMeshToonMaterial||G.isMeshLambertMaterial||G.isMeshBasicMaterial||G.isMeshStandardMaterial||G.isShaderMaterial)&&ft.setValue(k,"isOrthographic",S.isOrthographicCamera===!0),ee!==S&&(ee=S,gi=!0,Di=!0)}if(Oe.needsLights&&(un.state.sunShadowMap.length>0&&ft.setValue(k,"sunShadowMap",un.state.sunShadowMap,Ze),un.state.directionalShadowMap.length>0&&ft.setValue(k,"directionalShadowMap",un.state.directionalShadowMap,Ze),un.state.spotShadowMap.length>0&&ft.setValue(k,"spotShadowMap",un.state.spotShadowMap,Ze),un.state.pointShadowMap.length>0&&ft.setValue(k,"pointShadowMap",un.state.pointShadowMap,Ze)),V.isSkinnedMesh){ft.setOptional(k,V,"bindMatrix"),ft.setOptional(k,V,"bindMatrixInverse");let Bt=V.skeleton;Bt&&(Bt.boneTexture===null&&Bt.computeBoneTexture(),ft.setValue(k,"boneTexture",Bt.boneTexture,Ze))}V.isBatchedMesh&&(ft.setOptional(k,V,"batchingTexture"),ft.setValue(k,"batchingTexture",V._matricesTexture,Ze),ft.setOptional(k,V,"batchingIdTexture"),ft.setValue(k,"batchingIdTexture",V._indirectTexture,Ze),ft.setOptional(k,V,"batchingColorTexture"),V._colorsTexture!==null&&ft.setValue(k,"batchingColorTexture",V._colorsTexture,Ze));let Dn=X.morphAttributes;if((Dn.position!==void 0||Dn.normal!==void 0||Dn.color!==void 0)&&ne.update(V,X,on),(gi||Oe.receiveShadow!==V.receiveShadow)&&(Oe.receiveShadow=V.receiveShadow,ft.setValue(k,"receiveShadow",V.receiveShadow)),(G.isMeshStandardMaterial||G.isMeshLambertMaterial||G.isMeshPhongMaterial)&&G.envMap===null&&O.environment!==null&&(sn.envMapIntensity.value=O.environmentIntensity),sn.dfgLUT!==void 0&&(sn.dfgLUT.value=b0()),gi){if(ft.setValue(k,"toneMappingExposure",P.toneMappingExposure),Oe.needsLights&&nn(sn,Di),xe&&G.fog===!0&&fe.refreshFogUniforms(sn,xe),fe.refreshMaterialUniforms(sn,G,re,ge,b.state.transmissionRenderTarget[S.id]),Oe.needsLights&&Oe.numLightProbeGrids>0){let Bt=v,Kt=0;for(let jn of b.state.lightProbeGridArray)jn.texture!==null&&(Bt.textures[Kt]=jn.texture,Bt.min[Kt]=jn.boundingBox.min,Bt.max[Kt]=jn.boundingBox.max,Bt.resolution[Kt]=jn.resolution,Kt++);for(let jn in Bt)Bt[jn].length=Kt;sn.probesSH.value=Bt.textures,sn.probesMin.value=Bt.min,sn.probesMax.value=Bt.max,sn.probesResolution.value=Bt.resolution}Es.upload(k,Pe(Oe),sn,Ze)}if(G.isShaderMaterial&&G.uniformsNeedUpdate===!0&&(Es.upload(k,Pe(Oe),sn,Ze),G.uniformsNeedUpdate=!1),G.isSpriteMaterial&&ft.setValue(k,"center",V.center),ft.setValue(k,"modelViewMatrix",V.modelViewMatrix),ft.setValue(k,"normalMatrix",V.normalMatrix),ft.setValue(k,"modelMatrix",V.matrixWorld),G.uniformsGroups!==void 0){let Bt=G.uniformsGroups;for(let Kt=0,jn=Bt.length;Kt<jn;Kt++){let hc=Bt[Kt];Le.update(hc,on),Le.bind(hc,on)}}return on}function nn(S,O){S.ambientLightColor.needsUpdate=O,S.lightProbe.needsUpdate=O,S.sunLights.needsUpdate=O,S.sunLightShadows.needsUpdate=O,S.directionalLights.needsUpdate=O,S.directionalLightShadows.needsUpdate=O,S.pointLights.needsUpdate=O,S.pointLightShadows.needsUpdate=O,S.spotLights.needsUpdate=O,S.spotLightShadows.needsUpdate=O,S.rectAreaLights.needsUpdate=O,S.hemisphereLights.needsUpdate=O}function Jt(S){return S.isMeshLambertMaterial||S.isMeshToonMaterial||S.isMeshPhongMaterial||S.isMeshStandardMaterial||S.isShadowMaterial||S.isShaderMaterial&&S.lights===!0}this.getActiveCubeFace=function(){return z},this.getActiveMipmapLevel=function(){return H},this.getRenderTarget=function(){return ie},this.setRenderTargetTextures=function(S,O,X){let G=Ge.get(S);G.__autoAllocateDepthBuffer=S.resolveDepthBuffer===!1,G.__autoAllocateDepthBuffer===!1&&(G.__useRenderToTexture=!1),Ge.get(S.texture).__webglTexture=O,Ge.get(S.depthTexture).__webglTexture=G.__autoAllocateDepthBuffer?void 0:X,G.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(S,O){let X=Ge.get(S);X.__webglFramebuffer=O,X.__useDefaultFramebuffer=O===void 0},this.setRenderTarget=function(S,O=0,X=0){ie=S,z=O,H=X;let G=null,V=!1,xe=!1;if(S){let ye=Ge.get(S);if(ye.__useDefaultFramebuffer!==void 0){Me.bindFramebuffer(k.FRAMEBUFFER,ye.__webglFramebuffer),j.copy(S.viewport),Te.copy(S.scissor),Fe=S.scissorTest,Me.viewport(j),Me.scissor(Te),Me.setScissorTest(Fe),Y=-1;return}else if(ye.__webglFramebuffer===void 0)Ze.setupRenderTarget(S);else if(ye.__hasExternalTextures)Ze.rebindTextures(S,Ge.get(S.texture).__webglTexture,Ge.get(S.depthTexture).__webglTexture);else if(S.depthBuffer){let Qe=S.depthTexture;if(ye.__boundDepthTexture!==Qe){if(Qe!==null&&Ge.has(Qe)&&(S.width!==Qe.image.width||S.height!==Qe.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Ze.setupDepthRenderbuffer(S)}}let Ce=S.texture;(Ce.isData3DTexture||Ce.isDataArrayTexture||Ce.isCompressedArrayTexture)&&(xe=!0);let Be=Ge.get(S).__webglFramebuffer;S.isWebGLCubeRenderTarget?(Array.isArray(Be[O])?G=Be[O][X]:G=Be[O],V=!0):S.samples>0&&Ze.useMultisampledRTT(S)===!1?G=Ge.get(S).__webglMultisampledFramebuffer:Array.isArray(Be)?G=Be[X]:G=Be,j.copy(S.viewport),Te.copy(S.scissor),Fe=S.scissorTest}else j.copy(ke).multiplyScalar(re).floor(),Te.copy(it).multiplyScalar(re).floor(),Fe=Ve;if(X!==0&&(G=q),Me.bindFramebuffer(k.FRAMEBUFFER,G)&&Me.drawBuffers(S,G),Me.viewport(j),Me.scissor(Te),Me.setScissorTest(Fe),V){let ye=Ge.get(S.texture);k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_CUBE_MAP_POSITIVE_X+O,ye.__webglTexture,X)}else if(xe){let ye=O;for(let Ce=0;Ce<S.textures.length;Ce++){let Be=Ge.get(S.textures[Ce]);k.framebufferTextureLayer(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0+Ce,Be.__webglTexture,X,ye)}}else if(S!==null&&X!==0){let ye=Ge.get(S.texture);k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,ye.__webglTexture,X)}Y=-1};function Ot(S){let O=Ge.get(S);return(O.__readFormat!==S.format||O.__readType!==S.type)&&(O.__readFormat=S.format,O.__readType=S.type,O.__formatReadable=_t.textureFormatReadable(S.format),O.__typeReadable=_t.textureTypeReadable(S.type)),O}this.readRenderTargetPixels=function(S,O,X,G,V,xe,Ne,ye=0){if(!(S&&S.isWebGLRenderTarget)){Ke("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ce=Ge.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&Ne!==void 0&&(Ce=Ce[Ne],Array.isArray(Ce)&&(Ce=Ce[0])),Ce){Me.bindFramebuffer(k.FRAMEBUFFER,Ce);try{let Be=S.textures[ye],Qe=Be.format,st=Be.type;S.textures.length>1&&k.readBuffer(k.COLOR_ATTACHMENT0+ye);let Ue=Ot(Be);if(Ue.__formatReadable===!1){Ke("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Ue.__typeReadable===!1){Ke("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}O>=0&&O<=S.width-G&&X>=0&&X<=S.height-V&&k.readPixels(O,X,G,V,ue.convert(Qe),ue.convert(st),xe)}finally{let Be=ie!==null?Ge.get(ie).__webglFramebuffer:null;Me.bindFramebuffer(k.FRAMEBUFFER,Be)}}},this.readRenderTargetPixelsAsync=async function(S,O,X,G,V,xe,Ne,ye=0){if(!(S&&S.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ce=Ge.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&Ne!==void 0&&(Ce=Ce[Ne],Array.isArray(Ce)&&(Ce=Ce[0])),Ce)if(O>=0&&O<=S.width-G&&X>=0&&X<=S.height-V){Me.bindFramebuffer(k.FRAMEBUFFER,Ce);let Be=S.textures[ye],Qe=Be.format,st=Be.type;S.textures.length>1&&k.readBuffer(k.COLOR_ATTACHMENT0+ye);let Ue=Ot(Be);if(Ue.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Ue.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let ct=k.createBuffer();k.bindBuffer(k.PIXEL_PACK_BUFFER,ct),k.bufferData(k.PIXEL_PACK_BUFFER,xe.byteLength,k.STREAM_READ),k.readPixels(O,X,G,V,ue.convert(Qe),ue.convert(st),0),k.bindBuffer(k.PIXEL_PACK_BUFFER,null);let Vt=ie!==null?Ge.get(ie).__webglFramebuffer:null;Me.bindFramebuffer(k.FRAMEBUFFER,Vt);let Ct=k.fenceSync(k.SYNC_GPU_COMMANDS_COMPLETE,0);return k.flush(),await Rh(k,Ct,4),k.bindBuffer(k.PIXEL_PACK_BUFFER,ct),k.getBufferSubData(k.PIXEL_PACK_BUFFER,0,xe),k.bindBuffer(k.PIXEL_PACK_BUFFER,null),k.deleteBuffer(ct),k.deleteSync(Ct),xe}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(S,O=null,X=0){let G=Math.pow(2,-X),V=Math.floor(S.image.width*G),xe=Math.floor(S.image.height*G),Ne=O!==null?O.x:0,ye=O!==null?O.y:0;Ze.setTexture2D(S,0),k.copyTexSubImage2D(k.TEXTURE_2D,X,0,0,Ne,ye,V,xe),Me.unbindTexture()},this.copyTextureToTexture=function(S,O,X=null,G=null,V=0,xe=0){let Ne,ye,Ce,Be,Qe,st,Ue,ct,Vt,Ct=S.isCompressedTexture?S.mipmaps[xe]:S.image;if(X!==null)Ne=X.max.x-X.min.x,ye=X.max.y-X.min.y,Ce=X.isBox3?X.max.z-X.min.z:1,Be=X.min.x,Qe=X.min.y,st=X.isBox3?X.min.z:0;else{let ft=Math.pow(2,-V);Ne=Math.floor(Ct.width*ft),ye=Math.floor(Ct.height*ft),S.isDataArrayTexture?Ce=Ct.depth:S.isData3DTexture?Ce=Math.floor(Ct.depth*ft):Ce=1,Be=0,Qe=0,st=0}G!==null?(Ue=G.x,ct=G.y,Vt=G.z):(Ue=0,ct=0,Vt=0);let Tt=ue.convert(O.format),an=ue.convert(O.type),Oe;O.isData3DTexture?(Ze.setTexture3D(O,0),Oe=k.TEXTURE_3D):O.isDataArrayTexture||O.isCompressedArrayTexture?(Ze.setTexture2DArray(O,0),Oe=k.TEXTURE_2D_ARRAY):(Ze.setTexture2D(O,0),Oe=k.TEXTURE_2D),Me.activeTexture(k.TEXTURE0),Me.pixelStorei(k.UNPACK_FLIP_Y_WEBGL,O.flipY),Me.pixelStorei(k.UNPACK_PREMULTIPLY_ALPHA_WEBGL,O.premultiplyAlpha),Me.pixelStorei(k.UNPACK_ALIGNMENT,O.unpackAlignment);let un=Me.getParameter(k.UNPACK_ROW_LENGTH),mt=Me.getParameter(k.UNPACK_IMAGE_HEIGHT),Li=Me.getParameter(k.UNPACK_SKIP_PIXELS),on=Me.getParameter(k.UNPACK_SKIP_ROWS),Er=Me.getParameter(k.UNPACK_SKIP_IMAGES);Me.pixelStorei(k.UNPACK_ROW_LENGTH,Ct.width),Me.pixelStorei(k.UNPACK_IMAGE_HEIGHT,Ct.height),Me.pixelStorei(k.UNPACK_SKIP_PIXELS,Be),Me.pixelStorei(k.UNPACK_SKIP_ROWS,Qe),Me.pixelStorei(k.UNPACK_SKIP_IMAGES,st);let gi=S.isDataArrayTexture||S.isData3DTexture,Di=O.isDataArrayTexture||O.isData3DTexture;if(S.isDepthTexture){let ft=Ge.get(S),sn=Ge.get(O),Dn=Ge.get(ft.__renderTarget),Bt=Ge.get(sn.__renderTarget);Me.bindFramebuffer(k.READ_FRAMEBUFFER,Dn.__webglFramebuffer),Me.bindFramebuffer(k.DRAW_FRAMEBUFFER,Bt.__webglFramebuffer);for(let Kt=0;Kt<Ce;Kt++)gi&&(k.framebufferTextureLayer(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,Ge.get(S).__webglTexture,V,st+Kt),k.framebufferTextureLayer(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,Ge.get(O).__webglTexture,xe,Vt+Kt)),k.blitFramebuffer(Be,Qe,Be+Ne,Qe+ye,Ue,ct,Ue+Ne,ct+ye,k.DEPTH_BUFFER_BIT,k.NEAREST);Me.bindFramebuffer(k.READ_FRAMEBUFFER,null),Me.bindFramebuffer(k.DRAW_FRAMEBUFFER,null)}else if(V!==0||S.isRenderTargetTexture||Ge.has(S)){let ft=Ge.get(S),sn=Ge.get(O);Me.bindFramebuffer(k.READ_FRAMEBUFFER,N),Me.bindFramebuffer(k.DRAW_FRAMEBUFFER,R);for(let Dn=0;Dn<Ce;Dn++)gi?k.framebufferTextureLayer(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,ft.__webglTexture,V,st+Dn):k.framebufferTexture2D(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,ft.__webglTexture,V),Di?k.framebufferTextureLayer(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,sn.__webglTexture,xe,Vt+Dn):k.framebufferTexture2D(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,sn.__webglTexture,xe),V!==0?k.blitFramebuffer(Be,Qe,Be+Ne,Qe+ye,Ue,ct,Ue+Ne,ct+ye,k.COLOR_BUFFER_BIT,k.NEAREST):Di?k.copyTexSubImage3D(Oe,xe,Ue,ct,Vt+Dn,Be,Qe,Ne,ye):k.copyTexSubImage2D(Oe,xe,Ue,ct,Be,Qe,Ne,ye);Me.bindFramebuffer(k.READ_FRAMEBUFFER,null),Me.bindFramebuffer(k.DRAW_FRAMEBUFFER,null)}else Di?S.isDataTexture||S.isData3DTexture?k.texSubImage3D(Oe,xe,Ue,ct,Vt,Ne,ye,Ce,Tt,an,Ct.data):O.isCompressedArrayTexture?k.compressedTexSubImage3D(Oe,xe,Ue,ct,Vt,Ne,ye,Ce,Tt,Ct.data):k.texSubImage3D(Oe,xe,Ue,ct,Vt,Ne,ye,Ce,Tt,an,Ct):S.isDataTexture?k.texSubImage2D(k.TEXTURE_2D,xe,Ue,ct,Ne,ye,Tt,an,Ct.data):S.isCompressedTexture?k.compressedTexSubImage2D(k.TEXTURE_2D,xe,Ue,ct,Ct.width,Ct.height,Tt,Ct.data):k.texSubImage2D(k.TEXTURE_2D,xe,Ue,ct,Ne,ye,Tt,an,Ct);Me.pixelStorei(k.UNPACK_ROW_LENGTH,un),Me.pixelStorei(k.UNPACK_IMAGE_HEIGHT,mt),Me.pixelStorei(k.UNPACK_SKIP_PIXELS,Li),Me.pixelStorei(k.UNPACK_SKIP_ROWS,on),Me.pixelStorei(k.UNPACK_SKIP_IMAGES,Er),xe===0&&O.generateMipmaps===!0&&O.mipmapsAutoUpdate===!0&&k.generateMipmap(Oe),Me.unbindTexture()},this.initRenderTarget=function(S){Ge.get(S).__webglFramebuffer===void 0&&Ze.setupRenderTarget(S)},this.initTexture=function(S){S.isCubeTexture?Ze.setTextureCube(S,0):S.isData3DTexture?Ze.setTexture3D(S,0):S.isDataArrayTexture||S.isCompressedArrayTexture?Ze.setTexture2DArray(S,0):Ze.setTexture2D(S,0),Me.unbindTexture()},this.resetState=function(){z=0,H=0,ie=null,Me.reset(),pe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Nn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=ht._getDrawingBufferColorSpace(e),t.unpackColorSpace=ht._getUnpackColorSpace()}};var md={type:"change"},rc={type:"start"},xd={type:"end"},Ro=new li,gd=new Sn,S0=Math.cos(70*Vl.DEG2RAD),qt=new U,vn=2*Math.PI,xt={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},sc=1e-6,Io=class extends ur{constructor(e,t=null){super(e,t),this.state=xt.NONE,this.target=new U,this.cursor=new U,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:Ii.ROTATE,MIDDLE:Ii.DOLLY,RIGHT:Ii.PAN},this.touches={ONE:Pi.ROTATE,TWO:Pi.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle="auto",this._domElementKeyEvents=null,this._lastPosition=new U,this._lastQuaternion=new En,this._lastTargetPosition=new U,this._quat=new En().setFromUnitVectors(e.up,new U(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new vs,this._sphericalDelta=new vs,this._scale=1,this._panOffset=new U,this._rotateStart=new Ye,this._rotateEnd=new Ye,this._rotateDelta=new Ye,this._panStart=new Ye,this._panEnd=new Ye,this._panDelta=new Ye,this._dollyStart=new Ye,this._dollyEnd=new Ye,this._dollyDelta=new Ye,this._dollyDirection=new U,this._mouse=new Ye,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=E0.bind(this),this._onPointerDown=w0.bind(this),this._onPointerUp=T0.bind(this),this._onContextMenu=L0.bind(this),this._onMouseWheel=R0.bind(this),this._onKeyDown=I0.bind(this),this._onTouchStart=P0.bind(this),this._onTouchMove=N0.bind(this),this._onMouseDown=A0.bind(this),this._onMouseMove=C0.bind(this),this._interceptControlDown=D0.bind(this),this._interceptControlUp=U0.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}set cursorStyle(e){this._cursorStyle=e,e==="grab"?this.domElement.style.cursor="grab":this.domElement.style.cursor="auto"}get cursorStyle(){return this._cursorStyle}connect(e){super.connect(e),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.ownerDocument.addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.state=xt.NONE,this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.ownerDocument.removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{capture:!0}),this._controlActive=!1,this._pointers.length=0,this._pointerPositions={},this.domElement.style.touchAction="",this.domElement.style.cursor="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(e){e.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=e}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(md),this.update(),this.state=xt.NONE}pan(e,t){this._pan(e,t),this.update()}dollyIn(e){this._dollyIn(e),this.update()}dollyOut(e){this._dollyOut(e),this.update()}rotateLeft(e){this._rotateLeft(e),this.update()}rotateUp(e){this._rotateUp(e),this.update()}update(e=null){let t=this.object.position;qt.copy(t).sub(this.target),qt.applyQuaternion(this._quat),this._spherical.setFromVector3(qt),this.autoRotate&&this.state===xt.NONE&&this._rotateLeft(this._getAutoRotationAngle(e)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,s=this.maxAzimuthAngle;isFinite(n)&&isFinite(s)&&(n<-Math.PI?n+=vn:n>Math.PI&&(n-=vn),s<-Math.PI?s+=vn:s>Math.PI&&(s-=vn),n<=s?this._spherical.theta=Math.max(n,Math.min(s,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+s)/2?Math.max(n,this._spherical.theta):Math.min(s,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let a=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=a!=this._spherical.radius}if(qt.setFromSpherical(this._spherical),qt.applyQuaternion(this._quatInverse),t.copy(this.target).add(qt),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let a=null;if(this.object.isPerspectiveCamera){let o=qt.length();a=this._clampDistance(o*this._scale);let c=o-a;this.object.position.addScaledVector(this._dollyDirection,c),this.object.updateMatrixWorld(),r=!!c}else if(this.object.isOrthographicCamera){let o=new U(this._mouse.x,this._mouse.y,0);o.unproject(this.object);let c=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=c!==this.object.zoom;let l=new U(this._mouse.x,this._mouse.y,0);l.unproject(this.object),this.object.position.sub(l).add(o),this.object.updateMatrixWorld(),a=qt.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;a!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(a).add(this.object.position):(Ro.origin.copy(this.object.position),Ro.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(Ro.direction))<S0?this.object.lookAt(this.target):(gd.setFromNormalAndCoplanarPoint(this.object.up,this.target),Ro.intersectPlane(gd,this.target))))}else if(this.object.isOrthographicCamera){let a=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),a!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>sc||8*(1-this._lastQuaternion.dot(this.object.quaternion))>sc||this._lastTargetPosition.distanceToSquared(this.target)>sc?(this.dispatchEvent(md),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(e){return e!==null?vn/60*this.autoRotateSpeed*e:vn/60/60*this.autoRotateSpeed}_getZoomScale(e){let t=Math.abs(e*.01);return Math.pow(.95,this.zoomSpeed*t)}_rotateLeft(e){this._sphericalDelta.theta-=e}_rotateUp(e){this._sphericalDelta.phi-=e}_panLeft(e,t){qt.setFromMatrixColumn(t,0),qt.multiplyScalar(-e),this._panOffset.add(qt)}_panUp(e,t){this.screenSpacePanning===!0?qt.setFromMatrixColumn(t,1):(qt.setFromMatrixColumn(t,0),qt.crossVectors(this.object.up,qt)),qt.multiplyScalar(e),this._panOffset.add(qt)}_pan(e,t){let n=this.domElement;if(this.object.isPerspectiveCamera){let s=this.object.position;qt.copy(s).sub(this.target);let r=qt.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*e*r/n.clientHeight,this.object.matrix),this._panUp(2*t*r/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(e*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(t*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(e,t){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let n=this.domElement.getBoundingClientRect(),s=e-n.left,r=t-n.top,a=n.width,o=n.height;this._mouse.x=s/a*2-1,this._mouse.y=-(r/o)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(e){return Math.max(this.minDistance,Math.min(this.maxDistance,e))}_handleMouseDownRotate(e){this._rotateStart.set(e.clientX,e.clientY)}_handleMouseDownDolly(e){this._updateZoomParameters(e.clientX,e.clientY),this._dollyStart.set(e.clientX,e.clientY)}_handleMouseDownPan(e){this._panStart.set(e.clientX,e.clientY)}_handleMouseMoveRotate(e){this._rotateEnd.set(e.clientX,e.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(vn*this._rotateDelta.x/t.clientHeight),this._rotateUp(vn*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(e){this._dollyEnd.set(e.clientX,e.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.zoomToCursor&&(this._performCursorZoom=!0,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()),this.update()}_handleMouseMovePan(e){this._panEnd.set(e.clientX,e.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(e){this._updateZoomParameters(e.clientX,e.clientY),e.deltaY<0?this._dollyIn(this._getZoomScale(e.deltaY)):e.deltaY>0&&this._dollyOut(this._getZoomScale(e.deltaY)),this.update()}_handleKeyDown(e){let t=!1;switch(e.code){case this.keys.UP:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(vn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),t=!0;break;case this.keys.BOTTOM:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(-vn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),t=!0;break;case this.keys.LEFT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(vn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),t=!0;break;case this.keys.RIGHT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(-vn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),t=!0;break}t&&(e.preventDefault(),this.update())}_handleTouchStartRotate(e){if(this._pointers.length===1)this._rotateStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._rotateStart.set(n,s)}}_handleTouchStartPan(e){if(this._pointers.length===1)this._panStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._panStart.set(n,s)}}_handleTouchStartDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,s=e.pageY-t.y,r=Math.sqrt(n*n+s*s);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enablePan&&this._handleTouchStartPan(e)}_handleTouchStartDollyRotate(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enableRotate&&this._handleTouchStartRotate(e)}_handleTouchMoveRotate(e){if(this._pointers.length==1)this._rotateEnd.set(e.pageX,e.pageY);else{let n=this._getSecondPointerPosition(e),s=.5*(e.pageX+n.x),r=.5*(e.pageY+n.y);this._rotateEnd.set(s,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(vn*this._rotateDelta.x/t.clientHeight),this._rotateUp(vn*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(e){if(this._pointers.length===1)this._panEnd.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._panEnd.set(n,s)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,s=e.pageY-t.y,r=Math.sqrt(n*n+s*s);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let a=(e.pageX+t.x)*.5,o=(e.pageY+t.y)*.5;this._updateZoomParameters(a,o)}_handleTouchMoveDollyPan(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enablePan&&this._handleTouchMovePan(e)}_handleTouchMoveDollyRotate(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enableRotate&&this._handleTouchMoveRotate(e)}_addPointer(e){this._pointers.push(e.pointerId)}_removePointer(e){delete this._pointerPositions[e.pointerId];for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId){this._pointers.splice(t,1);return}}_isTrackingPointer(e){for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId)return!0;return!1}_trackPointer(e){let t=this._pointerPositions[e.pointerId];t===void 0&&(t=new Ye,this._pointerPositions[e.pointerId]=t),t.set(e.pageX,e.pageY)}_getSecondPointerPosition(e){let t=e.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[t]}_customWheelEvent(e){let t=e.deltaMode,n={clientX:e.clientX,clientY:e.clientY,deltaY:e.deltaY};switch(t){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100;break}return e.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}};function w0(i){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(i.pointerId),this.domElement.ownerDocument.addEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(i)&&(this._addPointer(i),i.pointerType==="touch"?this._onTouchStart(i):this._onMouseDown(i),this._cursorStyle==="grab"&&(this.domElement.style.cursor="grabbing")))}function E0(i){this.enabled!==!1&&(i.pointerType==="touch"?this._onTouchMove(i):this._onMouseMove(i))}function T0(i){switch(this._removePointer(i),this._pointers.length){case 0:this.domElement.releasePointerCapture(i.pointerId),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(xd),this.state=xt.NONE,this._cursorStyle==="grab"&&(this.domElement.style.cursor="grab");break;case 1:let e=this._pointers[0],t=this._pointerPositions[e];this._onTouchStart({pointerId:e,pageX:t.x,pageY:t.y});break}}function A0(i){let e;switch(i.button){case 0:e=this.mouseButtons.LEFT;break;case 1:e=this.mouseButtons.MIDDLE;break;case 2:e=this.mouseButtons.RIGHT;break;default:e=-1}switch(e){case Ii.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(i),this.state=xt.DOLLY;break;case Ii.ROTATE:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=xt.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=xt.ROTATE}break;case Ii.PAN:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=xt.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=xt.PAN}break;default:this.state=xt.NONE}this.state!==xt.NONE&&this.dispatchEvent(rc)}function C0(i){switch(this.state){case xt.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(i);break;case xt.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(i);break;case xt.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(i);break}}function R0(i){this.enabled===!1||this.enableZoom===!1||this.state!==xt.NONE||(i.preventDefault(),this.dispatchEvent(rc),this._handleMouseWheel(this._customWheelEvent(i)),this.dispatchEvent(xd))}function I0(i){this.enabled!==!1&&this._handleKeyDown(i)}function P0(i){switch(this._trackPointer(i),this._pointers.length){case 1:switch(this.touches.ONE){case Pi.ROTATE:if(this.enableRotate===!1){this.state=xt.NONE;break}this._handleTouchStartRotate(i),this.state=xt.TOUCH_ROTATE;break;case Pi.PAN:if(this.enablePan===!1){this.state=xt.NONE;break}this._handleTouchStartPan(i),this.state=xt.TOUCH_PAN;break;default:this.state=xt.NONE}break;case 2:switch(this.touches.TWO){case Pi.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(i),this.state=xt.TOUCH_DOLLY_PAN;break;case Pi.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(i),this.state=xt.TOUCH_DOLLY_ROTATE;break;default:this.state=xt.NONE}break;default:this.state=xt.NONE}this.state!==xt.NONE&&this.dispatchEvent(rc)}function N0(i){switch(this._trackPointer(i),this.state){case xt.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(i),this.update();break;case xt.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(i),this.update();break;case xt.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(i),this.update();break;case xt.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(i),this.update();break;default:this.state=xt.NONE}}function L0(i){this.enabled!==!1&&i.preventDefault()}function D0(i){i.key==="Control"&&(this._controlActive=!0,this.domElement.ownerDocument.addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function U0(i){i.key==="Control"&&(this._controlActive=!1,this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}var Ae=require("react/jsx-runtime"),F0={MEMORY:{r:0,az:0,elev:.14},PERSONA:{r:22,az:-.58,elev:.38},HUMAN:{r:22,az:2.38,elev:-.24},CORE:{r:22,az:1.05,elev:.25},SYSTEM:{r:25,az:-2.05,elev:.12},PROJECTS:{r:48,az:-2.28,elev:.2},REFERENCE:{r:52,az:.42,elev:-.15},SKILLS:{r:56,az:-.88,elev:-.32},ASSETS:{r:60,az:1.82,elev:.3},ARCHIVE:{r:78,az:2.48,elev:.16}};function Yi(i=""){let e=2166136261;for(let t=0;t<i.length;t+=1)e^=i.charCodeAt(t),e=Math.imul(e,16777619);return(e>>>0)/4294967295}function O0(i=0,e="external"){let t=Math.max(0,Number(i)||0),n=e==="core"?1.12:1;return t>=1e4?3.4*n:t>=5e3?2.65*n:t>=2e3?2.15*n:1.75*n}function _d(){return typeof document>"u"?!1:document.body?.hasAttribute("data-ds-dark-theme")||document.documentElement?.getAttribute("data-theme")==="dark"}function B0(i="",e={}){let t=String(i||"");t=t.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/,""),t=t.replace(/```[\s\S]*?```/g," "),t=t.replace(/\[([^\]]+)\]\([^)]+\)/g,"$1"),t=t.replace(/[*_`>#]/g," ");let n=[];for(let o of t.split(/\r?\n/)){let c=o.replace(/^\s*[-*•\d.]+\s*/,"").replace(/\s+/g," ").trim();if(c.length>=2){let l=c.split(/[。！？；;]+/).map(h=>h.trim()).filter(h=>h.length>=2);for(let h of l)n.push(h.length>34?`${h.slice(0,32)}\u2026`:h)}}let r=[`${(e.path||"MEMORY").toUpperCase()} \xB7 ${e.tier==="core"?"CORE":"ARCHIVE"}`,e.description||e.label||"PALIMPSEST",`${e.bodyChars??e.chars??0} CHARS`,"LONG-TERM MEMORY","CONTINUOUS CONTEXT",e.path||"MEMORY.md"].filter(Boolean),a=[...new Set(n)];if(a.length===0)return r;for(;a.length<7;)a.push(r[a.length%r.length]);return a.slice(0,28)}function k0(i,{darkMode:e,accent:t=!1,fontSize:n=34,repeat:s=2}){let o=document.createElement("canvas");o.width=2048,o.height=112;let c=o.getContext("2d");c.clearRect(0,0,2048,112);let l="   /   ",h=i.join(l);h.trim()||(h="PALIMPSEST \xB7 MEMORY");let p="";for(let x=0;x<s;x+=1)p+=(x?l:"")+h;c.font=`500 ${n}px "SF Mono", "PingFang SC", -apple-system, BlinkMacSystemFont, monospace`,c.textBaseline="middle";let d=p;for(;c.measureText(d).width<2048*1.15;)d+=l+h;c.strokeStyle=e?"rgba(255,255,255,0.12)":"rgba(17,19,24,0.1)",c.lineWidth=1,c.beginPath(),c.moveTo(0,14),c.lineTo(2048,14),c.moveTo(0,98),c.lineTo(2048,98),c.stroke(),t?c.fillStyle=e?"#60a5fa":"#2563eb":c.fillStyle=e?"#eceff4":"#151821",c.fillText(d,0,112/2+1);let u=new js(o);return u.wrapS=hs,u.wrapT=Pn,u.anisotropy=4,u.needsUpdate=!0,u}function z0({rawText:i,node:e,darkMode:t,palette:n}){let s=new rn,r=[],a=10.5,o=new ar(a*.965,36,28),c=new Ei({color:n.occlusionBg,polygonOffset:!0,polygonOffsetFactor:2,polygonOffsetUnits:2}),l=new _n(o,c);s.add(l),r.push(o,c);let h=new rn,p=new Gt({color:n.wireColor,transparent:!0,opacity:t?.24:.22});r.push(p);for(let v of[-42,0,42]){let T=v*Math.PI/180,b=Math.cos(T)*a*.985,f=Math.sin(T)*a*.985,w=[];for(let P=0;P<=72;P+=1){let F=P/72*Math.PI*2;w.push(new U(Math.cos(F)*b,f,Math.sin(F)*b))}let I=new St().setFromPoints(w);h.add(new An(I,p)),r.push(I)}for(let v=0;v<4;v+=1){let T=v/4*Math.PI,b=[];for(let w=0;w<=72;w+=1){let I=w/72*Math.PI*2;b.push(new U(Math.cos(I)*Math.cos(T)*a*.985,Math.sin(I)*a*.985,Math.cos(I)*Math.sin(T)*a*.985))}let f=new St().setFromPoints(b);h.add(new An(f,p)),r.push(f)}s.add(h);let d=B0(i,e),u=[{type:"lat",lat:0,radius:a*1.03,height:2.35,speed:.12,fontSize:38,accent:e.tier==="core",opacity:.96},{type:"lat",lat:24,radius:a*.94,height:1.9,speed:-.09,fontSize:32,accent:!1,opacity:.84},{type:"lat",lat:-24,radius:a*.94,height:1.9,speed:.085,fontSize:32,accent:!1,opacity:.84},{type:"lat",lat:47,radius:a*.72,height:1.55,speed:.11,fontSize:28,accent:!1,opacity:.66},{type:"lat",lat:-47,radius:a*.72,height:1.55,speed:-.1,fontSize:28,accent:!1,opacity:.66},{type:"orbit",radius:a*1.42,height:1.85,tiltX:.42,tiltZ:.24,speed:-.14,fontSize:30,accent:!0,opacity:.9},{type:"orbit",radius:a*1.66,height:1.5,tiltX:-.34,tiltZ:-.38,speed:.095,fontSize:26,accent:!1,opacity:.62}],x=[];u.forEach((v,T)=>{let b=[];for(let F=0;F<4;F+=1)b.push(d[(T*3+F)%d.length]);let f=k0(b,{darkMode:t,accent:v.accent,fontSize:v.fontSize,repeat:2}),w=new nr(v.radius,v.radius,v.height,72,1,!0),I=new Ei({map:f,transparent:!0,opacity:v.opacity,side:qn,depthWrite:!1}),P=new _n(w,I);if(v.type==="lat"){let F=Math.sin(v.lat*Math.PI/180)*a*1.01;P.position.y=F,s.add(P),x.push({mesh:P,speed:v.speed})}else{let F=new rn;F.rotation.x=v.tiltX,F.rotation.z=v.tiltZ,F.add(P);let B=[];for(let R=0;R<=84;R+=1){let z=R/84*Math.PI*2;B.push(new U(Math.cos(z)*(v.radius+.35),0,Math.sin(z)*(v.radius+.35)))}let q=new St().setFromPoints(B),N=new Gt({color:v.accent?n.accentColor:n.wireColor,transparent:!0,opacity:v.accent?.48:.24});F.add(new An(q,N)),s.add(F),x.push({mesh:P,speed:v.speed}),r.push(q,N)}r.push(f,w,I)});let E=a*1.24,g=[];for(let v=0;v<48;v+=1){let T=v/48*Math.PI*2,b=v%6===0?.65:.28;g.push(new U(Math.cos(T)*E,0,Math.sin(T)*E),new U(Math.cos(T)*(E+b),0,Math.sin(T)*(E+b)))}let m=new St().setFromPoints(g),y=new Gt({color:n.wireColor,transparent:!0,opacity:.35}),A=new ci(m,y);return s.add(A),r.push(m,y),{group:s,cageGroup:h,rotatingBands:x,dispose(){for(let v of r)v.dispose?.()}}}function H0(i=[],e=new Map){let t=new Map;for(let o of i){let c=o.group||"OTHER";t.has(c)||t.set(c,[]),t.get(c).push(o)}let n=[],s=new Map,r=[],a=0;for(let[o,c]of t.entries()){let l=F0[o]||{r:58+a%2*14,az:a++*1.37+.6,elev:(a%3-1)*.22},h=c.length,p=[];c.forEach((y,A)=>{let v=e.get(y.path),T=O0(y.chars,y.tier),b=0,f=0,w=0;if(o==="MEMORY"&&h===1)b=0,f=3,w=0;else if(h===1)b=Math.cos(l.az)*Math.cos(l.elev)*l.r,f=Math.sin(l.elev)*l.r,w=Math.sin(l.az)*Math.cos(l.elev)*l.r;else{let P=2.39996323,F=Math.min(22,6.8+Math.sqrt(h)*4.5),B=Yi(y.path),q=F*(.35+.65*Math.sqrt((A+.5)/h)),N=A*P+B*.7,R=(A/Math.max(1,h-1)-.5)*1.05,z=Math.cos(l.az)*Math.cos(l.elev)*l.r,H=Math.sin(l.elev)*l.r,ie=Math.sin(l.az)*Math.cos(l.elev)*l.r;b=z+Math.cos(N)*Math.cos(R)*q,f=H+Math.sin(R)*q*.78,w=ie+Math.sin(N)*Math.cos(R)*q}let I={...y,x:b,y:f,z:w,radius:T,limit:v?.limit||null,bodyChars:v?.bodyChars??y.chars,limitUsageRatio:v?.limitUsageRatio??0,overLimit:!!v?.overLimit};n.push(I),p.push(I),s.set(I.id,I)});let d=1/0,u=-1/0,x=1/0,E=-1/0,g=1/0,m=-1/0;for(let y of p)d=Math.min(d,y.x-y.radius-3.5),u=Math.max(u,y.x+y.radius+3.5),x=Math.min(x,y.y-y.radius-3.5),E=Math.max(E,y.y+y.radius+3.5),g=Math.min(g,y.z-y.radius-3.5),m=Math.max(m,y.z+y.radius+3.5);r.push({name:o,cx:(d+u)/2,cy:(x+E)/2,cz:(g+m)/2,w:Math.max(11,u-d),h:Math.max(11,E-x),d:Math.max(11,m-g),topY:E})}return{nodes:n,byId:s,groupBounds:r}}function G0(i){return i?{isDark:!0,occlusionBg:1118741,wireColor:5396582,groupBoxColor:3817291,orbitColor:3488326,orbitOpacity:.24,dustColor:10265519,dustOpacity:.28,coreFill:3101931,coreFillDim:1977176,coreStroke:7048447,extFill:7107199,extFillLit:15659510,extStroke:10134194,skillFill:14261030,skillStroke:16107625,accentColor:5013247,edgeBase:4541271,edgeBaseOpacity:.34,edgeDimOpacity:.08,edgeActiveOpacity:.92,capTrack:3357255,capOk:6333946,capWarn:16096779,capOver:16281969}:{isDark:!1,occlusionBg:16316923,wireColor:9147301,groupBoxColor:13357791,orbitColor:12107983,orbitOpacity:.34,dustColor:6583435,dustOpacity:.18,coreFill:2450411,coreFillDim:9680120,coreStroke:1920728,extFill:8160404,extFillLit:1514017,extStroke:4147030,skillFill:14251782,skillStroke:11817737,accentColor:2450411,edgeBase:10923967,edgeBaseOpacity:.42,edgeDimOpacity:.1,edgeActiveOpacity:.92,capTrack:14212841,capOk:2450411,capWarn:14251782,capOver:14427686}}function As(i,e,t){let n=[];for(let r=0;r<=e;r+=1){let a=r/e*Math.PI*2;n.push(new U(Math.cos(a)*i,Math.sin(a)*i,0))}let s=new St().setFromPoints(n);return{line:new An(s,t),geo:s}}function V0(i,e){let t=i*1.48,n=i*.45,s=[new U(-t,t-n,0),new U(-t,t,0),new U(-t,t,0),new U(-t+n,t,0),new U(t-n,t,0),new U(t,t,0),new U(t,t,0),new U(t,t-n,0),new U(t,-t+n,0),new U(t,-t,0),new U(t,-t,0),new U(t-n,-t,0),new U(-t+n,-t,0),new U(-t,-t,0),new U(-t,-t,0),new U(-t,-t+n,0)],r=new St().setFromPoints(s);return{line:new ci(r,e),geo:r}}function ac({bodyId:i="",graph:e,files:t=[],factsCount:n=0,highlightedPaths:s=[],activityPaths:r=[],activityKind:a="idle",onOpenFile:o,onSwitchTo2D:c}){let l=(0,pt.useRef)(null),h=(0,pt.useRef)(null),p=(0,pt.useRef)(null),d=(0,pt.useRef)(null),u=(0,pt.useRef)(null),x=(0,pt.useRef)(null),E=(0,pt.useRef)(null),g=(0,pt.useRef)(null),m=(0,pt.useRef)(null),y=(0,pt.useRef)(null),A=(0,pt.useRef)(null),v=(0,pt.useRef)(new Set),T=(0,pt.useRef)(new Set),b=(0,pt.useRef)(null),[f,w]=(0,pt.useState)(()=>_d()),[I,P]=(0,pt.useState)(!0),F=(0,pt.useRef)(!0),[B,q]=(0,pt.useState)(null),[N,R]=(0,pt.useState)(null),[z,H]=(0,pt.useState)(!1),[ie,Y]=(0,pt.useState)(!1);(0,pt.useEffect)(()=>{F.current=I,u.current&&!A.current&&(u.current.autoRotate=I)},[I]),(0,pt.useEffect)(()=>{if(typeof MutationObserver>"u"||typeof document>"u")return;let ge=()=>w(_d()),re=new MutationObserver(ge);return re.observe(document.documentElement,{attributes:!0,attributeFilter:["data-theme"]}),document.body&&re.observe(document.body,{attributes:!0,attributeFilter:["data-ds-dark-theme"]}),()=>re.disconnect()},[]),(0,pt.useEffect)(()=>{let ge=re=>{re.key==="Escape"&&A.current&&m.current?.()};return window.addEventListener("keydown",ge),()=>window.removeEventListener("keydown",ge)},[]);let ee=(0,pt.useMemo)(()=>{let ge=new Map;for(let re of t)ge.set(re.path,re);return ge},[t]),j=(0,pt.useMemo)(()=>H0(e?.nodes||[],ee),[e,ee]),Te=e?.edges||[];(0,pt.useEffect)(()=>{T.current=new Set(r||[]),v.current=new Set([...r||[],...s||[]])},[r,s]);let Fe=(0,pt.useMemo)(()=>{let ge=j.nodes.filter(he=>he.tier==="core").length,re=j.nodes.length-ge;return{core:ge,ext:re,edges:Te.length}},[j.nodes,Te.length]),K=(0,pt.useMemo)(()=>{if(!N)return 0;let ge=new Set;for(let re of Te)re.source===N.id&&ge.add(re.target),re.target===N.id&&ge.add(re.source);return ge.size},[N,Te]);(0,pt.useEffect)(()=>{let ge=l.current;if(!ge||typeof window>"u")return;let re=!!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches,he=G0(f),$e;try{$e=new To({antialias:!0,alpha:!0,powerPreference:"high-performance"})}catch{Y(!0),c?.();return}let ke=Math.max(200,ge.clientWidth),it=Math.max(200,ge.clientHeight);$e.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),$e.setSize(ke,it),$e.setClearColor(0,0),ge.innerHTML="",ge.appendChild($e.domElement);let Ve=new qs,De=new pn(26,ke/it,.5,1400),wt=j.nodes.length<=5?155:235,bt=new U(24,68,wt);De.position.copy(bt),x.current=De;let qe=new Io(De,$e.domElement);qe.enableDamping=!0,qe.dampingFactor=.065,qe.rotateSpeed=.65,qe.zoomSpeed=.85,qe.panSpeed=.6,qe.minDistance=24,qe.maxDistance=420,qe.autoRotate=!re&&F.current,qe.autoRotateSpeed=.26,qe.target.set(0,2,0),u.current=qe;let Z=null,_e=null,ot=()=>{_e&&(Ve.remove(_e.holder),_e.instance.dispose(),_e=null,b.current=null)},Et=()=>{!A.current&&!_e||(A.current=null,R(null),H(!1),_e&&(_e.closing=!0),Z={pos:bt.clone(),target:new U(0,2,0),speed:.09},qe.minDistance=24,qe.maxDistance=420,qe.autoRotate=!re&&F.current)};m.current=Et,E.current=()=>{A.current?Et():Z={pos:bt.clone(),target:new U(0,2,0),speed:.1}};let $t=0,Zt=async Q=>{if(!Q)return;let Ie=++$t;A.current=Q.id,R(Q),H(!0),ot();let lt=new U(Q.x,Q.y,Q.z),et=De.position.clone().sub(qe.target);et.lengthSq()<.01&&et.set(.2,.25,1),et.normalize(),Z={pos:lt.clone().addScaledVector(et,68),target:lt,speed:.095},qe.minDistance=36,qe.maxDistance=160,qe.autoRotate=!1;let Ut="";try{Q.isMarkdown&&(Ut=(await nt("memory:read",{bodyId:i||void 0,path:Q.path}))?.raw||"")}catch{Ut=""}if(Ie!==$t||A.current!==Q.id)return;H(!1);let Ht=z0({rawText:Ut,node:Q,darkMode:f,palette:he}),L=new rn;L.position.set(Q.x,Q.y,Q.z),L.scale.setScalar(.08),L.add(Ht.group),Ve.add(L),_e={nodeId:Q.id,holder:L,instance:Ht,progress:.08,closing:!1},b.current=_e};g.current=Zt;let k=new rn,en=new Gt({color:he.orbitColor,transparent:!0,opacity:he.orbitOpacity});for(let Q of[22,52,80]){let Ie=[];for(let lt=0;lt<=96;lt+=1){let et=lt/96*Math.PI*2;Ie.push(new U(Math.cos(et)*Q,0,Math.sin(et)*Q))}k.add(new An(new St().setFromPoints(Ie),en))}let yt=new Gt({color:he.orbitColor,transparent:!0,opacity:he.orbitOpacity*.65});k.add(new ci(new St().setFromPoints([new U(-88,0,0),new U(88,0,0),new U(0,0,-88),new U(0,0,88)]),yt));let _t=new Gt({color:he.groupBoxColor,transparent:!0,opacity:f?.42:.55});for(let Q of j.groupBounds){let Ie=new Ti(Q.w,Q.h,Q.d),lt=new xs(Ie),et=new ci(lt,_t);et.position.set(Q.cx,Q.cy,Q.cz),k.add(et),Ie.dispose()}Ve.add(k);let Me=180,Mt=new Float32Array(Me*3);for(let Q=0;Q<Me;Q+=1){let Ie=Yi(`du-${Q}`),lt=Yi(`dv-${Q}`),et=Yi(`dw-${Q}`),Dt=Ie*Math.PI*2,Ut=Math.acos(2*lt-1),Ht=60+et*130;Mt[Q*3]=Ht*Math.sin(Ut)*Math.cos(Dt),Mt[Q*3+1]=Ht*Math.cos(Ut)*.62,Mt[Q*3+2]=Ht*Math.sin(Ut)*Math.sin(Dt)}let Ge=new St;Ge.setAttribute("position",new wn(Mt,3));let Ze=new gs({color:he.dustColor,size:1.15,transparent:!0,opacity:he.dustOpacity,depthWrite:!1}),C=new Js(Ge,Ze);Ve.add(C);let M=new tr(1,36),W=new sr(1,0),le=new xs(W),se=[],fe=new Map;for(let Q of j.nodes){let Ie=new rn;Ie.position.set(Q.x,Q.y,Q.z);let lt=Q.tier==="core",et=Q.tier==="skill",Dt=new rn;Ie.add(Dt);let Ut=new Ei({color:lt?he.coreFill:et?he.skillFill:he.extFill,transparent:!0,opacity:1,side:Ln}),Ht=new _n(M,Ut);Ht.scale.setScalar(Q.radius),Ht.userData={nodeId:Q.id,node:Q},Dt.add(Ht),se.push(Ht);let L=new Gt({color:lt?he.coreStroke:et?he.skillStroke:he.extStroke,transparent:!0,opacity:lt?.92:.65}),He=As(Q.radius*1.03,44,L);Dt.add(He.line);let Ee=new Gt({color:he.accentColor,transparent:!0,opacity:0}),Pe=As(Q.radius*1.24,48,Ee),tn=As(Q.radius*1.4,48,Ee);Dt.add(Pe.line),Dt.add(tn.line);let Ft=new Gt({color:he.accentColor,transparent:!0,opacity:0}),nn=V0(Q.radius,Ft);Dt.add(nn.line);let Jt=new Gt({color:he.accentColor,transparent:!0,opacity:0}),Ot=As(Q.radius*1.15,48,Jt);Ot.line.visible=!1,Dt.add(Ot.line);let S=null;if(lt){S=new rn;let O=new Gt({color:he.coreStroke,transparent:!0,opacity:.42}),X=As(Q.radius*1.52,56,O);X.line.rotation.x=Math.PI*.36;let G=As(Q.radius*1.52,56,O);if(G.line.rotation.y=Math.PI*.34,G.line.rotation.x=-Math.PI*.2,S.add(X.line,G.line),Q.limit&&Q.limit>0){let V=Math.max(.05,Math.min(1,Q.limitUsageRatio||0)),xe=Q.radius*1.78,Ne=[],ye=Math.max(8,Math.round(48*V));for(let st=0;st<=ye;st+=1){let Ue=st/ye*Math.PI*2*V;Ne.push(new U(Math.cos(Ue)*xe,Math.sin(Ue)*xe,0))}let Ce=Q.overLimit?he.capOver:V>=.85?he.capWarn:he.capOk,Be=new Gt({color:Ce,transparent:!0,opacity:.9}),Qe=new An(new St().setFromPoints(Ne),Be);Qe.rotation.x=Math.PI*.42,S.add(Qe)}Ie.add(S)}else if(et){S=new rn;let O=new Gt({color:he.skillStroke,transparent:!0,opacity:.72}),X=new ci(le,O);X.scale.setScalar(Q.radius*1.45),S.add(X),Ie.add(S)}Ve.add(Ie),fe.set(Q.id,{node:Q,group:Ie,billboard:Dt,discMesh:Ht,fillMat:Ut,strokeMat:L,hlRingMat:Ee,bracketMat:Ft,waveRing:Ot.line,waveMat:Jt,armillaryGroup:S,phase:Yi(Q.path)*Math.PI*2})}let ve=[],J=new Map,te=44,ce=10;for(let Q of Te){let Ie=j.byId.get(Q.source),lt=j.byId.get(Q.target);if(!Ie||!lt)continue;J.has(Q.source)||J.set(Q.source,new Set),J.has(Q.target)||J.set(Q.target,new Set),J.get(Q.source).add(Q.target),J.get(Q.target).add(Q.source);let et=new U(Ie.x,Ie.y,Ie.z),Dt=new U(lt.x,lt.y,lt.z),Ut=new U().addVectors(et,Dt).multiplyScalar(.5),Ht=et.distanceTo(Dt);Ut.y+=Math.min(14,Ht*.12);let L=new ir(et,Ut,Dt),He=L.getPoints(te),Ee=new St().setFromPoints(He),Pe=Q.kind==="index",tn=Pe?new or({color:he.edgeBase,transparent:!0,opacity:he.edgeBaseOpacity*.85,dashSize:1.8,gapSize:1.6}):new Gt({color:he.edgeBase,transparent:!0,opacity:he.edgeBaseOpacity}),Ft=new An(Ee,tn);Pe&&Ft.computeLineDistances(),Ve.add(Ft);let nn=new Float32Array(ce*3),Jt=new St;Jt.setAttribute("position",new wn(nn,3));let Ot=new Gt({color:f?14412542:1920728,transparent:!0,opacity:0}),S=new An(Jt,Ot);S.visible=!1,Ve.add(S),ve.push({edge:Q,sourcePath:Ie.path,targetPath:lt.path,curve:L,line:Ft,mat:tn,pulseLine:S,pulseGeo:Jt,pulseMat:Ot,speed:.34+Yi(`${Q.source}-${Q.target}`)*.14,offset:Yi(`${Q.target}-${Q.source}`)})}let D=h.current,ne=new Map;if(D){D.innerHTML="";for(let Q of j.nodes){let Ie=document.createElement("div");Ie.className=`plm-3d-label ${Q.tier==="core"?"is-core":""}`,Ie.textContent=Q.label.length>16?`${Q.label.slice(0,14)}\u2026`:Q.label,D.appendChild(Ie),ne.set(Q.id,Ie)}}let $=p.current,me=new Map;if($){$.innerHTML="";for(let Q of j.groupBounds){let Ie=document.createElement("div");Ie.className="plm-3d-group-tag",Ie.textContent=Q.name,$.appendChild(Ie),me.set(Q.name,{el:Ie,gb:Q})}}let ue=new hr,pe=new Ye(-99,-99),Le=null,Je=!1,de=Q=>{let Ie=$e.domElement.getBoundingClientRect();pe.x=(Q.clientX-Ie.left)/Math.max(1,Ie.width)*2-1,pe.y=-((Q.clientY-Ie.top)/Math.max(1,Ie.height))*2+1},ze=Q=>{Le={x:Q.clientX,y:Q.clientY},Je=!0,Z=null,qe.autoRotate=!1},je=Q=>{if(de(Q),Je)return;ue.setFromCamera(pe,De);let lt=ue.intersectObjects(se,!1)[0]?.object?.userData?.node||null,et=lt?lt.id:null;et!==y.current&&(y.current=et,q(lt),$e.domElement.style.cursor=lt?"pointer":"grab",A.current||(qe.autoRotate=!re&&F.current&&!lt))},Se=Q=>{if(Je=!1,!Le)return;let Ie=Math.hypot(Q.clientX-Le.x,Q.clientY-Le.y);if(Le=null,Ie<5){de(Q),ue.setFromCamera(pe,De);let et=ue.intersectObjects(se,!1)[0]?.object?.userData?.node||null;et?A.current===et.id||Zt(et):A.current&&Et()}!y.current&&!A.current&&(qe.autoRotate=!re&&F.current)},dt=()=>{Je=!1,y.current=null,q(null),A.current||(qe.autoRotate=!re&&F.current)};$e.domElement.addEventListener("pointerdown",ze),$e.domElement.addEventListener("pointermove",je),$e.domElement.addEventListener("pointerup",Se),$e.domElement.addEventListener("pointerleave",dt);let It=new ResizeObserver(()=>{if(!ge)return;let Q=Math.max(200,ge.clientWidth),Ie=Math.max(200,ge.clientHeight);De.aspect=Q/Ie,De.updateProjectionMatrix(),$e.setSize(Q,Ie)});It.observe(ge);let Pt=new U,Wn=new U,mi=new dr,zt=0,Lt=()=>{zt=requestAnimationFrame(Lt);let Q=mi.getElapsedTime();if(Z&&(De.position.lerp(Z.pos,Z.speed),qe.target.lerp(Z.target,Z.speed),De.position.distanceTo(Z.pos)<.25&&qe.target.distanceTo(Z.target)<.25&&(Z=null)),qe.update(),d.current){let Ee=Math.round((qe.getAzimuthalAngle()*180/Math.PI+360)%360),Pe=Math.round(qe.getPolarAngle()*180/Math.PI);d.current.textContent=`AZ ${String(Ee).padStart(3,"0")}\xB0 \xB7 EL ${String(Pe).padStart(2,"0")}\xB0`}if(_e){let Ee=_e.closing?.01:1;if(_e.progress+=(Ee-_e.progress)*.12,_e.holder.scale.setScalar(Math.max(.01,_e.progress)),!re){_e.instance.cageGroup.rotation.y=Q*.04;for(let Pe of _e.instance.rotatingBands)Pe.mesh.rotation.y=Q*Pe.speed}_e.closing&&_e.progress<.04&&ot()}re||(C.rotation.y=Q*.008);let Ie=A.current,et=y.current||Ie,Dt=et?J.get(et):null,Ut=v.current,Ht=T.current,L=$e.domElement.clientWidth,He=$e.domElement.clientHeight;k.visible=!Ie;for(let[Ee,Pe]of fe.entries()){Pe.billboard.quaternion.copy(De.quaternion),Pe.armillaryGroup&&!re&&(Pe.armillaryGroup.rotation.y=Q*.22+Pe.phase);let tn=Ie===Ee&&_e&&!_e.closing,Ft=et===Ee,nn=!!(Dt&&Dt.has(Ee)),Jt=!!(et&&!Ft&&!nn),Ot=Ht.has(Pe.node.path),S=Ut.has(Pe.node.path);Pe.group.visible=!tn;let O=Pe.node.tier==="core",X=Pe.node.tier==="skill";O?Pe.fillMat.color.setHex(Jt?he.coreFillDim:he.coreFill):X?Pe.fillMat.color.setHex(he.skillFill):Pe.fillMat.color.setHex(Ft||nn||Ot?he.extFillLit:he.extFill);let G=Ie?nn?.65:.08:Jt?.24:1;if(Pe.fillMat.opacity+=(G-Pe.fillMat.opacity)*.16,Pe.strokeMat.opacity=Jt?.12:Ft||nn?.95:.65,Pe.hlRingMat.opacity=Ft||Ot?.96:nn?.35:0,Pe.bracketMat.opacity=Ft||Ot?.82:0,(S||Ot)&&!Ie&&!re){Pe.waveRing.visible=!0;let xe=(Q*(Ot?.6:.42)+Pe.phase*.2)%1;Pe.waveRing.scale.setScalar(1+xe*1.45),Pe.waveMat.opacity=(1-xe)*(Ot?.72:.45)}else Pe.waveRing.visible=!1;let V=ne.get(Ee);if(V)if(!(!tn&&(Ft||nn||Ot||!et&&(O||S||j.nodes.length<=10)))||Jt)V.style.opacity="0";else if(Pt.copy(Pe.group.position),Pt.y-=Pe.node.radius+1.85,Pt.project(De),Pt.z>1||Pt.z<-1)V.style.opacity="0";else{let Ne=(Pt.x*.5+.5)*L,ye=(-Pt.y*.5+.5)*He;V.style.transform=`translate3d(${Ne.toFixed(1)}px, ${ye.toFixed(1)}px, 0) translate(-50%, 0)`,V.style.opacity=Ft||nn||Ot?"1":"0.82",V.classList.toggle("is-active",Ft||Ot)}}for(let{el:Ee,gb:Pe}of me.values())if(Ie)Ee.style.opacity="0";else if(Pt.set(Pe.cx,Pe.topY+2.2,Pe.cz),Pt.project(De),Pt.z>1||Pt.z<-1)Ee.style.opacity="0";else{let tn=(Pt.x*.5+.5)*L,Ft=(-Pt.y*.5+.5)*He;Ee.style.transform=`translate3d(${tn.toFixed(1)}px, ${Ft.toFixed(1)}px, 0) translate(-50%, -100%)`,Ee.style.opacity=et?"0.32":"0.72"}for(let Ee of ve){let Pe=!!(et&&(Ee.edge.source===et||Ee.edge.target===et)),tn=!!(et&&!Pe),Ft=Ut.has(Ee.sourcePath)||Ut.has(Ee.targetPath),nn=(Pe||Ft)&&!re;if(Pe?(Ee.mat.color.setHex(he.accentColor),Ee.mat.opacity=Ie?.58:he.edgeActiveOpacity):Ft&&!tn&&!Ie?(Ee.mat.color.setHex(he.accentColor),Ee.mat.opacity=.62):(Ee.mat.color.setHex(he.edgeBase),Ee.mat.opacity=Ie?.04:tn?he.edgeDimOpacity:he.edgeBaseOpacity),nn){Ee.pulseLine.visible=!0;let Jt=(Q*Ee.speed+Ee.offset)%1,Ot=.16,S=Ee.pulseGeo.attributes.position;for(let X=0;X<ce;X+=1){let G=Math.max(0,Math.min(1,Jt-X/(ce-1)*Ot));Ee.curve.getPoint(G,Wn),S.setXYZ(X,Wn.x,Wn.y,Wn.z)}S.needsUpdate=!0;let O=Math.sin(Jt*Math.PI);Ee.pulseMat.opacity=O*(Pe?.96:.7)}else Ee.pulseLine.visible=!1}$e.render(Ve,De)};return Lt(),()=>{cancelAnimationFrame(zt),It.disconnect(),ot(),$e.domElement.removeEventListener("pointerdown",ze),$e.domElement.removeEventListener("pointermove",je),$e.domElement.removeEventListener("pointerup",Se),$e.domElement.removeEventListener("pointerleave",dt),qe.dispose(),Ve.traverse(Q=>{Q.geometry&&Q.geometry.dispose(),Q.material&&(Array.isArray(Q.material)?Q.material.forEach(Ie=>Ie.dispose()):Q.material.dispose())}),M.dispose(),W.dispose(),le.dispose(),$e.dispose()}},[i,j,Te,f,c]);let ae=ge=>{let re=x.current,he=u.current;if(!re||!he)return;let $e=re.position.clone().sub(he.target),Ve=Math.max(N?36:24,Math.min(N?160:420,$e.length()*ge));$e.setLength(Ve),re.position.copy(he.target).add($e)};if(ie)return null;let we=a==="recall"?"\u5BF9\u8BDD\u8C03\u7528":a==="search"?"\u68C0\u7D22\u547D\u4E2D":a==="write"?"\u6C89\u6DC0\u5199\u5165":a==="read"?"\u8BFB\u53D6\u8BB0\u5FC6":"";return(0,Ae.jsxs)("div",{className:`plm-space3d-wrap ${f?"is-dark":"is-light"}`,children:[(0,Ae.jsx)("div",{ref:l,className:"plm-space3d-canvas"}),(0,Ae.jsx)("div",{ref:p,className:"plm-3d-label-layer","aria-hidden":"true"}),(0,Ae.jsx)("div",{ref:h,className:"plm-3d-label-layer","aria-hidden":"true"}),(0,Ae.jsx)("span",{className:"plm-reg-mark is-tl","aria-hidden":"true",children:"+"}),(0,Ae.jsx)("span",{className:"plm-reg-mark is-tr","aria-hidden":"true",children:"+"}),(0,Ae.jsx)("span",{className:"plm-reg-mark is-bl","aria-hidden":"true",children:"+"}),(0,Ae.jsx)("span",{className:"plm-reg-mark is-br","aria-hidden":"true",children:"+"}),(0,Ae.jsxs)("div",{className:"plm-arch-hud",children:[(0,Ae.jsx)("span",{className:"plm-arch-hud-dot"}),(0,Ae.jsx)("span",{className:"plm-arch-hud-tag",children:N?`\u5B57\u7B26\u661F\u7403 \xB7 ${N.label}`:"\u5E73\u9762\u7ACB\u4F53\u661F\u56FE"}),(0,Ae.jsx)("span",{children:"\xB7"}),(0,Ae.jsxs)("span",{children:["\u6838\u5FC3 ",Fe.core]}),(0,Ae.jsxs)("span",{children:["\u5916\u90E8 ",Fe.ext]}),(0,Ae.jsxs)("span",{children:["\u5173\u8054 ",Fe.edges]}),(0,Ae.jsxs)("span",{children:["\u4E8B\u5B9E ",n]}),r.length>0&&we&&!N&&(0,Ae.jsxs)(Ae.Fragment,{children:[(0,Ae.jsx)("span",{children:"\xB7"}),(0,Ae.jsxs)("span",{style:{color:"var(--plm-primary)"},children:[we," ",r.length]})]})]}),(0,Ae.jsx)("div",{ref:d,className:"plm-angle-hud","aria-hidden":"true",children:"AZ 000\xB0 \xB7 EL 72\xB0"}),B&&!N&&(0,Ae.jsxs)("div",{className:"plm-tooltip",children:[(0,Ae.jsx)("div",{style:{fontWeight:600,fontFamily:"var(--plm-mono)",fontSize:12},children:B.path}),B.description&&(0,Ae.jsx)("div",{style:{color:"var(--plm-fg-2)",marginTop:3},children:B.description}),(0,Ae.jsxs)("div",{style:{color:"var(--plm-fg-3)",marginTop:5,fontSize:11,fontVariantNumeric:"tabular-nums"},children:[B.tier==="core"?"\u6838\u5FC3\u8BB0\u5FC6":B.tier==="skill"?"\u6280\u80FD\u6A21\u5757":"\u5916\u90E8\u8BB0\u5FC6"," \xB7 ",B.bodyChars??B.chars," \u5B57",B.limit?` / ${B.limit} (${Math.round((B.limitUsageRatio||0)*100)}%)`:""]}),(0,Ae.jsx)("div",{style:{color:"var(--plm-primary)",marginTop:4,fontSize:10.5},children:"\u70B9\u51FB\u63A8\u8FD1\u5C55\u5F00\u5B57\u7B26\u661F\u7403 \u2192"})]}),N?(0,Ae.jsxs)("div",{className:"plm-planet-bar",children:[(0,Ae.jsxs)("div",{style:{minWidth:0},children:[(0,Ae.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:8},children:[(0,Ae.jsx)("span",{style:{fontFamily:"var(--plm-mono)",fontSize:12.5,fontWeight:600},children:N.path}),z&&(0,Ae.jsx)("span",{style:{fontSize:11,color:"var(--plm-fg-3)"},children:"\u7F16\u7EC7\u5B57\u7B26\u4E2D\u2026"})]}),(0,Ae.jsxs)("div",{style:{fontSize:11.2,color:"var(--plm-fg-3)",marginTop:2,fontVariantNumeric:"tabular-nums"},children:[N.bodyChars??N.chars," \u5B57 \xB7 ",K," \u7BC7\u5173\u8054\u8BB0\u5FC6 \xB7 \u62D6\u62FD 360\xB0 \u73AF\u89C6\u5B57\u7B26\u661F\u7403"]})]}),(0,Ae.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:6,flexShrink:0},children:[N.isMarkdown&&(0,Ae.jsx)("button",{type:"button",className:"plm-btn plm-btn-primary plm-btn-sm",onClick:()=>o?.(N.path),children:"\u9605\u8BFB\u5168\u6587"}),(0,Ae.jsx)("button",{type:"button",className:"plm-btn plm-btn-subtle plm-btn-sm",onClick:()=>m.current?.(),children:"\u8FD4\u56DE\u661F\u56FE (Esc)"})]})]}):(0,Ae.jsxs)("div",{className:"plm-legend-glass",children:[(0,Ae.jsxs)("div",{className:"plm-legend-col",children:[(0,Ae.jsx)("span",{className:"plm-legend-head",children:"\u8282\u70B9"}),(0,Ae.jsxs)("span",{className:"plm-legend-item",children:[(0,Ae.jsxs)("svg",{width:"14",height:"14",viewBox:"0 0 14 14",children:[(0,Ae.jsx)("circle",{cx:"7",cy:"7",r:"4.2",fill:"var(--plm-primary)"}),(0,Ae.jsx)("circle",{cx:"7",cy:"7",r:"6.1",fill:"none",stroke:"var(--plm-primary)",strokeWidth:"1",opacity:"0.55"})]}),"\u6838\u5FC3"]}),(0,Ae.jsxs)("span",{className:"plm-legend-item",children:[(0,Ae.jsx)("svg",{width:"14",height:"14",viewBox:"0 0 14 14",children:(0,Ae.jsx)("circle",{cx:"7",cy:"7",r:"4.2",fill:"var(--plm-node-ext)"})}),"\u5916\u90E8"]}),(0,Ae.jsxs)("span",{className:"plm-legend-item",children:[(0,Ae.jsx)("svg",{width:"14",height:"14",viewBox:"0 0 14 14",children:(0,Ae.jsx)("circle",{cx:"7",cy:"7",r:"4.2",fill:"var(--plm-node-skill)"})}),"\u6280\u80FD"]})]}),(0,Ae.jsxs)("div",{className:"plm-legend-col",children:[(0,Ae.jsx)("span",{className:"plm-legend-head",children:"\u6587\u4EF6\u957F\u5EA6"}),(0,Ae.jsxs)("span",{className:"plm-legend-item",children:[(0,Ae.jsx)("svg",{width:"16",height:"16",viewBox:"0 0 16 16",children:(0,Ae.jsx)("circle",{cx:"8",cy:"8",r:"6.6",fill:"var(--plm-node-ext)",opacity:"0.85"})}),"10k"]}),(0,Ae.jsxs)("span",{className:"plm-legend-item",children:[(0,Ae.jsx)("svg",{width:"16",height:"14",viewBox:"0 0 16 14",children:(0,Ae.jsx)("circle",{cx:"8",cy:"7",r:"4.8",fill:"var(--plm-node-ext)",opacity:"0.85"})}),"5k"]}),(0,Ae.jsxs)("span",{className:"plm-legend-item",children:[(0,Ae.jsx)("svg",{width:"16",height:"12",viewBox:"0 0 16 12",children:(0,Ae.jsx)("circle",{cx:"8",cy:"6",r:"3.1",fill:"var(--plm-node-ext)",opacity:"0.85"})}),"0k"]})]}),(0,Ae.jsxs)("div",{className:"plm-legend-col",children:[(0,Ae.jsx)("span",{className:"plm-legend-head",children:"\u5730\u56FE"}),(0,Ae.jsxs)("span",{className:"plm-legend-item",children:[(0,Ae.jsx)("svg",{width:"18",height:"10",viewBox:"0 0 18 10",children:(0,Ae.jsx)("line",{x1:"1",y1:"5",x2:"17",y2:"5",stroke:"var(--plm-primary)",strokeWidth:"1.2"})}),"\u5173\u8054"]}),(0,Ae.jsxs)("span",{className:"plm-legend-item",children:[(0,Ae.jsx)("svg",{width:"18",height:"10",viewBox:"0 0 18 10",children:(0,Ae.jsx)("line",{x1:"1",y1:"5",x2:"17",y2:"5",stroke:"var(--plm-fg-3)",strokeWidth:"1.2",strokeDasharray:"3 2.5"})}),"\u7D22\u5F15"]}),(0,Ae.jsxs)("span",{className:"plm-legend-item",children:[(0,Ae.jsx)("svg",{width:"18",height:"12",viewBox:"0 0 18 12",children:(0,Ae.jsx)("rect",{x:"1.5",y:"1.5",width:"15",height:"9",fill:"none",stroke:"var(--plm-group-stroke)",strokeWidth:"1.2"})}),"\u5206\u7EC4"]})]})]}),(0,Ae.jsxs)("div",{className:"plm-zoom-stack",children:[(0,Ae.jsx)("button",{type:"button",className:"plm-zoom-btn is-mode",onClick:()=>c?.(),title:"\u5207\u6362\u4E3A 2D \u5E73\u9762\u84DD\u56FE\u89C6\u56FE",children:"3D"}),!N&&(0,Ae.jsx)("button",{type:"button",className:"plm-zoom-btn",style:{fontSize:11.5,color:I?"var(--plm-primary)":"var(--plm-fg-3)"},onClick:()=>P(ge=>!ge),title:I?"\u6682\u505C\u7F13\u6162\u81EA\u8F6C":"\u5F00\u542F\u7F13\u6162\u81EA\u8F6C",children:I?"\u23F8":"\u25B6"}),(0,Ae.jsx)("button",{type:"button",className:"plm-zoom-btn",onClick:()=>ae(.82),title:"\u62C9\u8FD1",children:"+"}),(0,Ae.jsx)("button",{type:"button",className:"plm-zoom-btn",onClick:()=>ae(1.22),title:"\u62C9\u8FDC",children:"\u2212"}),(0,Ae.jsx)("button",{type:"button",className:"plm-zoom-btn",onClick:()=>E.current?.(),title:N?"\u8FD4\u56DE\u661F\u56FE":"\u91CD\u7F6E\u89C6\u89D2",children:"\u2316"})]})]})}var _=require("react/jsx-runtime"),vd=["ASSETS","ARCHIVE","PROJECTS","REFERENCE","HUMAN","PERSONA","MEMORY","SYSTEM","CORE","SKILLS"],W0=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],yd=48;function X0(i=0){let e=Math.max(0,Number(i)||0);return e>=1e4?17.5:e>=5e3?13.5:e>=2e3?11:8.5}function Y0(i){return i==="core"?"url(#plm-grad-core)":i==="skill"?"url(#plm-grad-skill)":"url(#plm-grad-ext)"}function q0(i){return i==="core"?"var(--plm-primary)":i==="skill"?"var(--plm-node-skill)":"var(--plm-node-ext)"}function Kn(i,e,t,n,s){if(!s)return{x:i,y:e};let r=i-n.x,a=e-n.y,o=-13*Math.PI/180,c=Math.cos(o),l=Math.sin(o),h=r*c-a*l,p=(r*l+a*c)*.74;return{x:n.x+h,y:n.y+p-t}}function $0(i=[],e=new Map,t=!0){let n=new Map;for(let b of i){let f=b.group||"OTHER";n.has(f)||n.set(f,[]),n.get(f).push(b)}let s=[...n.keys()].sort((b,f)=>{let w=vd.indexOf(b),I=vd.indexOf(f);return w>=0&&I>=0?w-I:w>=0?-1:I>=0?1:b.localeCompare(f)}),r={ASSETS:{cx:160,cy:70},ARCHIVE:{cx:210,cy:170},PROJECTS:{cx:115,cy:365},REFERENCE:{cx:315,cy:405},HUMAN:{cx:235,cy:565},MEMORY:{cx:470,cy:325},PERSONA:{cx:500,cy:175},SYSTEM:{cx:390,cy:230},CORE:{cx:340,cy:130},SKILLS:{cx:520,cy:485}},a=[],o=[],c=0;for(let b of s){let f=n.get(b),w=r[b]||{cx:540+c%2*165,cy:170+Math.floor(c++/2)*190},I=f.length,P=I===1?1:I<=4?2:3,F=I<=2?84:78,B=I<=2?74:70,q=Math.ceil(I/P),N=Math.max(1,P-1)*F,R=Math.max(1,q-1)*B,z=1/0,H=-1/0,ie=1/0,Y=-1/0,ee=!0;f.forEach((j,Te)=>{let Fe=Te%P,K=Math.floor(Te/P),ae=I>2&&K%2===1?14:0,we=w.cx-N/2+Fe*F+ae,ge=w.cy-R/2+K*B,re=X0(j.chars),he=e.get(j.path);j.tier!=="core"&&(ee=!1),a.push({...j,rawX:we,rawY:ge,z:j.tier==="core"?yd:0,r:re,limit:he?.limit||null,bodyChars:he?.bodyChars??j.chars,limitUsageRatio:he?.limitUsageRatio??0,overLimit:!!he?.overLimit}),z=Math.min(z,we-re-30),H=Math.max(H,we+re+30),ie=Math.min(ie,ge-re-26),Y=Math.max(Y,ge+re+34)}),o.push({name:b,isCoreGroup:ee,z:ee?yd:0,minX:z,maxX:H,minY:ie,maxY:Y})}let l=1/0,h=-1/0,p=1/0,d=-1/0;for(let b of o)l=Math.min(l,b.minX),h=Math.max(h,b.maxX),p=Math.min(p,b.minY),d=Math.max(d,b.maxY);let u=Number.isFinite(l)?{x:(l+h)/2,y:(p+d)/2}:{x:300,y:260},x=new Map,E=1/0,g=1/0,m=-1/0,y=-1/0,A=(b,f=0)=>{E=Math.min(E,b.x-f),m=Math.max(m,b.x+f),g=Math.min(g,b.y-f),y=Math.max(y,b.y+f)},v=o.map(b=>{let f=[Kn(b.minX,b.minY,b.z,u,t),Kn(b.maxX,b.minY,b.z,u,t),Kn(b.maxX,b.maxY,b.z,u,t),Kn(b.minX,b.maxY,b.z,u,t)],w=[Kn(b.minX,b.minY,0,u,t),Kn(b.maxX,b.minY,0,u,t),Kn(b.maxX,b.maxY,0,u,t),Kn(b.minX,b.maxY,0,u,t)];return f.forEach(I=>A(I,16)),w.forEach(I=>A(I,12)),{...b,corners:f,groundCorners:w,points:f.map(I=>`${I.x.toFixed(1)},${I.y.toFixed(1)}`).join(" "),groundPoints:w.map(I=>`${I.x.toFixed(1)},${I.y.toFixed(1)}`).join(" "),labelPos:{x:f[0].x+2,y:f[0].y-9}}});for(let b of a){let f=Kn(b.rawX,b.rawY,b.z,u,t),w=Kn(b.rawX,b.rawY,0,u,t);A(f,b.r+24),A(w,b.r+12),x.set(b.id,{...b,x:f.x,y:f.y,gx:w.x,gy:w.y})}Number.isFinite(E)||(E=0,g=0,m=560,y=440);let T=54;return{nodeMap:x,boxes:v,bounds:{x:E-T,y:g-T,w:Math.max(400,m-E+T*2),h:Math.max(340,y-g+T*2)}}}function Z0({graph:i,files:e=[],factsCount:t=0,highlightedPaths:n=[],onOpenFile:s,onSwitchTo3D:r}){let[a,o]=(0,be.useState)("flat"),[c,l]=(0,be.useState)(1),[h,p]=(0,be.useState)({x:0,y:0}),[d,u]=(0,be.useState)({rx:0,ry:0}),[x,E]=(0,be.useState)(null),g=(0,be.useRef)(null),m=(0,be.useRef)(null),y=a==="spatial",A=(0,be.useMemo)(()=>{let R=new Map;for(let z of e)R.set(z.path,z);return R},[e]),v=(0,be.useMemo)(()=>new Set(n||[]),[n]),T=(0,be.useMemo)(()=>$0(i?.nodes||[],A,y),[i,A,y]),b=i?.edges||[],f=(0,be.useMemo)(()=>{let R=[...T.nodeMap.values()],z=R.filter(Y=>Y.tier==="core"),H=R.filter(Y=>Y.tier!=="core"),ie=R.filter(Y=>v.has(Y.path)).length;return{core:z.length,ext:H.length,edges:b.length,touched:ie}},[T.nodeMap,b,v]),w=(0,be.useMemo)(()=>{if(!x)return null;let R=new Set([x]);for(let z of b)z.source===x&&R.add(z.target),z.target===x&&R.add(z.source);return R},[x,b]),I=x?T.nodeMap.get(x):null,P=(0,be.useMemo)(()=>{let R=T.bounds,z=R.w/c,H=R.h/c,ie=R.x+R.w/2-h.x,Y=R.y+R.h/2-h.y;return`${ie-z/2} ${Y-H/2} ${z} ${H}`},[T.bounds,c,h]),F=(0,be.useMemo)(()=>T.boxes.filter(R=>!R.isCoreGroup),[T.boxes]),B=(0,be.useMemo)(()=>T.boxes.filter(R=>R.isCoreGroup),[T.boxes]),q=(0,be.useMemo)(()=>[...T.nodeMap.values()].sort((R,z)=>R.z-z.z||R.y-z.y),[T.nodeMap]);return(0,_.jsxs)("div",{ref:m,className:"plm-graph-wrap",onMouseMove:R=>{if(!y||g.current||!m.current)return;let z=m.current.getBoundingClientRect(),H=(R.clientX-z.left)/Math.max(1,z.width)-.5,ie=(R.clientY-z.top)/Math.max(1,z.height)-.5;u({rx:Number((-ie*4.2).toFixed(2)),ry:Number((H*5.2).toFixed(2))})},onMouseLeave:()=>u({rx:0,ry:0}),children:[(0,_.jsxs)("div",{className:"plm-arch-hud",children:[(0,_.jsx)("span",{className:"plm-arch-hud-dot"}),(0,_.jsx)("span",{className:"plm-arch-hud-tag",children:y?"2.5D \u53E0\u4E66\u7A7A\u95F4":"2D \u5E73\u9762\u84DD\u56FE"}),(0,_.jsx)("span",{children:"\xB7"}),(0,_.jsxs)("span",{children:["\u6838\u5FC3 ",f.core]}),(0,_.jsxs)("span",{children:["\u5916\u90E8 ",f.ext]}),(0,_.jsxs)("span",{children:["\u5F15\u7528 ",f.edges]}),(0,_.jsxs)("span",{children:["\u4E8B\u5B9E ",t]}),f.touched>0&&(0,_.jsxs)(_.Fragment,{children:[(0,_.jsx)("span",{children:"\xB7"}),(0,_.jsxs)("span",{style:{color:"var(--plm-primary)"},children:["\u8054\u52A8 ",f.touched]})]})]}),(0,_.jsx)("div",{className:"plm-graph-stage",style:{transform:y?`rotateX(${d.rx}deg) rotateY(${d.ry}deg)`:"none"},children:(0,_.jsxs)("svg",{className:"plm-graph-svg",viewBox:P,preserveAspectRatio:"xMidYMid meet",onPointerDown:R=>{R.target.closest("g[data-node]")||(g.current={x:R.clientX,y:R.clientY,panX:h.x,panY:h.y},u({rx:0,ry:0}))},onPointerMove:R=>{g.current&&p({x:g.current.panX+(R.clientX-g.current.x)/c,y:g.current.panY+(R.clientY-g.current.y)/c})},onPointerUp:()=>{g.current=null},onPointerLeave:()=>{g.current=null},onWheel:R=>{R.preventDefault(),l(z=>Math.max(.45,Math.min(2.6,Number((z*(R.deltaY<0?1.12:.89)).toFixed(3)))))},children:[(0,_.jsxs)("defs",{children:[(0,_.jsxs)("radialGradient",{id:"plm-grad-core",cx:"35%",cy:"30%",r:"70%",children:[(0,_.jsx)("stop",{offset:"0%",stopColor:"var(--plm-node-core-hi)"}),(0,_.jsx)("stop",{offset:"100%",stopColor:"var(--plm-primary)"})]}),(0,_.jsxs)("radialGradient",{id:"plm-grad-ext",cx:"35%",cy:"30%",r:"70%",children:[(0,_.jsx)("stop",{offset:"0%",stopColor:"var(--plm-node-ext-hi)"}),(0,_.jsx)("stop",{offset:"100%",stopColor:"var(--plm-node-ext)"})]}),(0,_.jsxs)("radialGradient",{id:"plm-grad-skill",cx:"35%",cy:"30%",r:"70%",children:[(0,_.jsx)("stop",{offset:"0%",stopColor:"var(--plm-node-skill-hi)"}),(0,_.jsx)("stop",{offset:"100%",stopColor:"var(--plm-node-skill)"})]})]}),F.map(R=>(0,_.jsxs)("g",{children:[(0,_.jsx)("polygon",{points:R.points,fill:"var(--plm-group-tint)",stroke:"var(--plm-group-stroke)",strokeWidth:"1"}),(0,_.jsx)("text",{x:R.labelPos.x,y:R.labelPos.y,fill:"var(--plm-fg-3)",fontSize:"10.5",fontWeight:"600",letterSpacing:"0.08em",children:R.name})]},`ext-${R.name}`)),y&&B.map(R=>(0,_.jsxs)("g",{opacity:"0.55",children:[(0,_.jsx)("polygon",{points:R.groundPoints,fill:"none",stroke:"var(--plm-group-stroke)",strokeWidth:"0.9",strokeDasharray:"3 4"}),[0,1,2,3].map(z=>(0,_.jsx)("line",{x1:R.groundCorners[z].x,y1:R.groundCorners[z].y,x2:R.corners[z].x,y2:R.corners[z].y,stroke:"var(--plm-core-plate-stroke)",strokeWidth:"0.7",strokeDasharray:"2 3",opacity:"0.45"},z))]},`core-ground-${R.name}`)),B.map(R=>(0,_.jsxs)("g",{children:[(0,_.jsx)("polygon",{points:R.points,fill:y?"var(--plm-core-plate-fill)":"var(--plm-group-tint)",stroke:y?"var(--plm-core-plate-stroke)":"var(--plm-group-stroke)",strokeWidth:"1"}),(0,_.jsx)("text",{x:R.labelPos.x,y:R.labelPos.y,fill:y?"var(--plm-primary)":"var(--plm-fg-3)",fontSize:"10.5",fontWeight:"600",letterSpacing:"0.08em",opacity:y?.9:1,children:R.name})]},`core-plate-${R.name}`)),b.map((R,z)=>{let H=T.nodeMap.get(R.source),ie=T.nodeMap.get(R.target);if(!H||!ie)return null;let Y=x&&(R.source===x||R.target===x),ee=x&&!Y,j=H.z!==ie.z,Te=(H.x+ie.x)/2,Fe=(H.y+ie.y)/2,K=Math.hypot(ie.x-H.x,ie.y-H.y),ae=y?Math.min(44,(j?26:12)+K*.06):0,we=y?`M ${H.x.toFixed(1)} ${H.y.toFixed(1)} Q ${Te.toFixed(1)} ${(Fe-ae).toFixed(1)} ${ie.x.toFixed(1)} ${ie.y.toFixed(1)}`:`M ${H.x.toFixed(1)} ${H.y.toFixed(1)} L ${ie.x.toFixed(1)} ${ie.y.toFixed(1)}`;return(0,_.jsxs)("g",{children:[(0,_.jsx)("path",{d:we,fill:"none",stroke:Y?"var(--plm-primary)":"var(--plm-border-strong)",strokeWidth:Y?1.7:1,strokeOpacity:ee?.1:Y?.72:.42,strokeDasharray:R.kind==="index"?"3 3":void 0}),Y&&(0,_.jsx)("path",{d:we,fill:"none",stroke:"var(--plm-primary)",strokeWidth:"2.1",strokeLinecap:"round",className:"plm-edge-pulse"})]},z)}),y&&q.map(R=>{let z=w&&!w.has(R.id);return(0,_.jsxs)("g",{style:{opacity:z?.14:1,transition:"opacity 160ms ease"},children:[(0,_.jsx)("ellipse",{cx:R.gx,cy:R.gy+(R.z===0?R.r*.65:2),rx:R.r*(R.z>0?.86:.92),ry:R.r*.36,fill:"var(--plm-ground-shadow)"}),R.z>0&&(0,_.jsx)("line",{x1:R.gx,y1:R.gy,x2:R.x,y2:R.y+R.r,stroke:"var(--plm-primary)",strokeWidth:"0.9",strokeDasharray:"2 3",opacity:"0.38"})]},`shadow-${R.id}`)}),q.map(R=>{let z=x===R.id,H=v.has(R.path),ie=w&&!w.has(R.id),Y=R.label.length>14?`${R.label.slice(0,12)}\u2026`:R.label,ee=!!(R.limit&&R.limit>0),j=R.r+4.5,Te=2*Math.PI*j,Fe=Math.max(.03,Math.min(1,R.limitUsageRatio||0)),K=R.overLimit?"var(--plm-danger)":Fe>=.85?"var(--plm-warning)":"var(--plm-primary)";return(0,_.jsx)("g",{"data-node":R.id,transform:`translate(${R.x.toFixed(1)}, ${R.y.toFixed(1)})`,style:{cursor:"pointer",opacity:ie?.18:1,transition:"opacity 160ms ease"},onMouseEnter:()=>E(R.id),onMouseLeave:()=>E(null),onClick:()=>R.isMarkdown&&s?.(R.path),children:(0,_.jsxs)("g",{className:y&&R.tier==="core"?"plm-core-bob":void 0,children:[H&&(0,_.jsx)("circle",{r:R.r+2,fill:"none",stroke:"var(--plm-primary)",strokeWidth:"1.5",className:"plm-node-ping-ring"}),(z||H)&&(0,_.jsx)("circle",{r:R.r+(z?7:5),fill:q0(R.tier),opacity:z?.18:.11}),ee&&(0,_.jsxs)("g",{transform:"rotate(-90)",children:[(0,_.jsx)("circle",{r:j,fill:"none",stroke:"var(--plm-group-stroke)",strokeWidth:"1.4",opacity:"0.55"}),(0,_.jsx)("circle",{r:j,fill:"none",stroke:K,strokeWidth:"1.8",strokeLinecap:"round",strokeDasharray:`${(Te*Fe).toFixed(1)} ${Te.toFixed(1)}`,opacity:"0.88"})]}),(0,_.jsx)("circle",{r:R.r,fill:Y0(R.tier),stroke:"var(--plm-node-ring)",strokeWidth:"1.4"}),(0,_.jsx)("text",{y:R.r+(ee?17:14),textAnchor:"middle",fill:z||H?"var(--plm-fg)":"var(--plm-fg-2)",fontWeight:z||H?"600":"400",fontSize:"10",fontFamily:"var(--plm-mono)",children:Y})]})},R.id)})]})}),I&&(0,_.jsxs)("div",{className:"plm-tooltip",children:[(0,_.jsx)("div",{style:{fontWeight:600,fontFamily:"var(--plm-mono)",fontSize:12},children:I.path}),I.description&&(0,_.jsx)("div",{style:{color:"var(--plm-fg-2)",marginTop:3},children:I.description}),(0,_.jsxs)("div",{style:{color:"var(--plm-fg-3)",marginTop:5,fontSize:11,fontVariantNumeric:"tabular-nums"},children:[I.tier==="core"?"\u6838\u5FC3\u5E38\u9A7B\u5C42 (Z+)":I.tier==="skill"?"\u6280\u80FD\u6A21\u5757":"\u5916\u90E8\u77E5\u8BC6\u5C42"," \xB7 ",I.bodyChars??I.chars," \u5B57",I.limit?` / ${I.limit} \u4E0A\u9650 (${Math.round((I.limitUsageRatio||0)*100)}%)`:""]})]}),(0,_.jsxs)("div",{className:"plm-legend-glass",children:[(0,_.jsxs)("div",{className:"plm-legend-col",children:[(0,_.jsx)("span",{className:"plm-legend-head",children:"\u8282\u70B9"}),(0,_.jsxs)("span",{className:"plm-legend-item",children:[(0,_.jsxs)("svg",{width:"14",height:"14",viewBox:"0 0 14 14",children:[(0,_.jsx)("circle",{cx:"7",cy:"7",r:"4.5",fill:"var(--plm-primary)"}),(0,_.jsx)("circle",{cx:"7",cy:"7",r:"6.3",fill:"none",stroke:"var(--plm-primary)",strokeWidth:"1",opacity:"0.55"})]}),"\u6838\u5FC3"]}),(0,_.jsxs)("span",{className:"plm-legend-item",children:[(0,_.jsx)("svg",{width:"14",height:"14",viewBox:"0 0 14 14",children:(0,_.jsx)("circle",{cx:"7",cy:"7",r:"4.5",fill:"var(--plm-node-ext)"})}),"\u5916\u90E8"]}),(0,_.jsxs)("span",{className:"plm-legend-item",children:[(0,_.jsx)("svg",{width:"14",height:"14",viewBox:"0 0 14 14",children:(0,_.jsx)("circle",{cx:"7",cy:"7",r:"4.5",fill:"var(--plm-node-skill)"})}),"\u6280\u80FD"]})]}),(0,_.jsxs)("div",{className:"plm-legend-col",children:[(0,_.jsx)("span",{className:"plm-legend-head",children:"\u6587\u4EF6\u957F\u5EA6"}),(0,_.jsxs)("span",{className:"plm-legend-item",children:[(0,_.jsx)("svg",{width:"16",height:"16",viewBox:"0 0 16 16",children:(0,_.jsx)("circle",{cx:"8",cy:"8",r:"7",fill:"var(--plm-node-ext)",opacity:"0.85"})}),"10k"]}),(0,_.jsxs)("span",{className:"plm-legend-item",children:[(0,_.jsx)("svg",{width:"16",height:"14",viewBox:"0 0 16 14",children:(0,_.jsx)("circle",{cx:"8",cy:"7",r:"5",fill:"var(--plm-node-ext)",opacity:"0.85"})}),"5k"]}),(0,_.jsxs)("span",{className:"plm-legend-item",children:[(0,_.jsx)("svg",{width:"16",height:"12",viewBox:"0 0 16 12",children:(0,_.jsx)("circle",{cx:"8",cy:"6",r:"3.2",fill:"var(--plm-node-ext)",opacity:"0.85"})}),"0k"]})]}),(0,_.jsxs)("div",{className:"plm-legend-col",children:[(0,_.jsx)("span",{className:"plm-legend-head",children:"\u5730\u56FE"}),(0,_.jsxs)("span",{className:"plm-legend-item",children:[(0,_.jsx)("svg",{width:"18",height:"10",viewBox:"0 0 18 10",children:(0,_.jsx)("path",{d:"M1 7 Q9 1 17 7",fill:"none",stroke:"var(--plm-fg-2)",strokeWidth:"1.2"})}),"\u5F15\u7528"]}),(0,_.jsxs)("span",{className:"plm-legend-item",children:[(0,_.jsx)("svg",{width:"18",height:"10",viewBox:"0 0 18 10",children:(0,_.jsx)("line",{x1:"1",y1:"5",x2:"17",y2:"5",stroke:"var(--plm-fg-3)",strokeWidth:"1.2",strokeDasharray:"3 2.5"})}),"\u7D22\u5F15"]}),(0,_.jsxs)("span",{className:"plm-legend-item",children:[(0,_.jsx)("svg",{width:"18",height:"12",viewBox:"0 0 18 12",children:(0,_.jsx)("rect",{x:"1.5",y:"1.5",width:"15",height:"9",fill:"none",stroke:"var(--plm-group-stroke)",strokeWidth:"1.2"})}),"\u5206\u7EC4"]})]})]}),(0,_.jsxs)("div",{className:"plm-zoom-stack",children:[r&&(0,_.jsx)("button",{type:"button",className:"plm-zoom-btn is-mode",onClick:()=>r(),title:"\u5207\u6362\u56DE 3D \u661F\u8FB0\u7A7A\u95F4\u89C6\u56FE",children:"2D"}),(0,_.jsx)("button",{className:"plm-zoom-btn",onClick:()=>l(R=>Math.min(2.6,+(R*1.2).toFixed(2))),title:"\u653E\u5927",children:"+"}),(0,_.jsx)("button",{className:"plm-zoom-btn",onClick:()=>l(R=>Math.max(.45,+(R/1.2).toFixed(2))),title:"\u7F29\u5C0F",children:"\u2212"}),(0,_.jsx)("button",{className:"plm-zoom-btn",onClick:()=>{l(1),p({x:0,y:0}),u({rx:0,ry:0})},title:"\u91CD\u7F6E\u89C6\u91CE",children:"\u2316"})]})]})}function J0({bodyId:i,history:e,onRefresh:t,onOpenFile:n,onRollbackFile:s,onCommitFilesChange:r}){let a=e?.commits||[],[o,c]=(0,be.useState)(a[0]?.hash||""),[l,h]=(0,be.useState)(null),[p,d]=(0,be.useState)(()=>new Set),[u,x]=(0,be.useState)(""),[E,g]=(0,be.useState)(!1);(0,be.useEffect)(()=>{a.length>0&&(!o||!a.some(v=>v.hash===o))?c(a[0].hash):a.length===0&&(c(""),h(null),r?.([]))},[a,o]),(0,be.useEffect)(()=>{o&&nt("memory:commitDiff",{bodyId:i,hash:o}).then(v=>{h(v),g(!1);let T=(v?.files||[]).map(f=>f.path);r?.(T);let b=T[0];d(b?new Set([b]):new Set)}).catch(()=>{h(null),d(new Set),r?.([])})},[i,o]);let m=v=>{d(T=>{let b=new Set(T);return b.has(v)?b.delete(v):b.add(v),b})},y=()=>{let v=l?.hash||l?.shortHash;if(v)try{navigator.clipboard?.writeText(v),g(!0),setTimeout(()=>g(!1),1600)}catch{}},A=(0,be.useMemo)(()=>{let v=e?.heatmap?.cells||[],T=[],b=[];for(let w of v)w.dow===0&&b.length>0&&(T.push(b),b=[]),b.push(w);b.length>0&&T.push(b);let f=-1;return T.map(w=>{let I=w[0]?.month,P=I!==void 0&&I!==f;return P&&(f=I),{cells:w,label:P?W0[I]:""}})},[e]);return(0,_.jsxs)("div",{className:"plm-history-root",children:[(0,_.jsxs)("div",{className:"plm-heatmap-section",children:[(0,_.jsxs)("div",{className:"plm-section-head",children:[(0,_.jsx)("span",{className:"plm-section-title",children:"\u6700\u8FD1\u8BB0\u5FC6\u6F14\u5316"}),(0,_.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:t,children:"\u5237\u65B0"})]}),(0,_.jsxs)("div",{className:"plm-heatmap-grid",children:[(0,_.jsx)("div",{className:"plm-heatmap-days","aria-hidden":"true",children:["","Mon","","Wed","","Fri",""].map((v,T)=>(0,_.jsx)("span",{className:"plm-heatmap-day-label",children:v},T))}),(0,_.jsx)("div",{style:{display:"flex",gap:3},children:A.map((v,T)=>(0,_.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:3},children:[(0,_.jsx)("span",{style:{height:14,fontSize:10,color:"var(--plm-fg-3)",fontFamily:"var(--plm-mono)",whiteSpace:"nowrap"},children:v.label}),v.cells.map(b=>(0,_.jsx)("div",{className:`plm-heatmap-cell l${b.level}`,title:`${b.date}\uFF1A${b.count} \u6B21\u6F14\u5316`},b.date))]},T))})]}),(0,_.jsxs)("div",{className:"plm-heatmap-foot",children:[(0,_.jsxs)("span",{children:["\u8FC7\u53BB 6 \u4E2A\u6708\u5171 ",e?.totalLast6Months??a.length," \u6B21\u6F14\u5316"]}),(0,_.jsxs)("span",{className:"plm-heatmap-scale",children:[(0,_.jsx)("span",{children:"\u5C11"}),(0,_.jsx)("span",{className:"plm-heatmap-cell"}),(0,_.jsx)("span",{className:"plm-heatmap-cell l1"}),(0,_.jsx)("span",{className:"plm-heatmap-cell l2"}),(0,_.jsx)("span",{className:"plm-heatmap-cell l3"}),(0,_.jsx)("span",{className:"plm-heatmap-cell l4"}),(0,_.jsx)("span",{children:"\u591A"})]})]})]}),(0,_.jsxs)("div",{className:"plm-history-split",children:[(0,_.jsx)("div",{className:"plm-commits",children:a.length===0?(0,_.jsx)("div",{style:{fontSize:12.5,color:"var(--plm-fg-3)",padding:"12px 4px"},children:"\u6682\u65E0\u5386\u53F2\u8BB0\u5F55"}):a.map(v=>(0,_.jsxs)("button",{className:`plm-commit-row ${o===v.hash?"active":""}`,onClick:()=>c(v.hash),children:[(0,_.jsx)("div",{style:{fontSize:12.5,fontWeight:o===v.hash?600:500,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},children:v.message}),(0,_.jsx)("div",{style:{fontSize:11,color:"var(--plm-fg-3)"},children:v.relativeTime})]},v.hash))}),(0,_.jsx)("div",{className:"plm-diff-pane",children:l?(0,_.jsxs)(_.Fragment,{children:[(0,_.jsxs)("div",{className:"plm-diff-meta",children:[(0,_.jsxs)("div",{style:{minWidth:0},children:[(0,_.jsx)("div",{style:{fontWeight:600,fontSize:13.5,lineHeight:1.4},children:l.message}),(0,_.jsxs)("div",{style:{fontSize:11.8,color:"var(--plm-fg-3)",marginTop:2},children:[l.author," \xB7 ",l.relativeTime," \xB7 ",(l.files||[]).length," \u4E2A\u6587\u4EF6"]})]}),(0,_.jsxs)("button",{type:"button",className:"plm-copy-hash-btn",onClick:y,title:"\u590D\u5236\u63D0\u4EA4\u7248\u672C\u53F7",children:[(0,_.jsx)("span",{children:E?"\u5DF2\u590D\u5236":l.shortHash}),(0,_.jsx)("svg",{width:"12",height:"12",viewBox:"0 0 16 16",fill:"none",stroke:"currentColor",strokeWidth:"1.4",strokeLinecap:"round",strokeLinejoin:"round",children:E?(0,_.jsx)("path",{d:"M3.5 8.5L6.5 11.5L12.5 4.5"}):(0,_.jsxs)(_.Fragment,{children:[(0,_.jsx)("rect",{x:"5.5",y:"5.5",width:"8",height:"8",rx:"1.5"}),(0,_.jsx)("path",{d:"M10.5 5.5V3.5a1 1 0 00-1-1h-6a1 1 0 00-1 1v6a1 1 0 001 1h2"})]})})]})]}),(l.files||[]).map(v=>{let T=p.has(v.path);return(0,_.jsxs)("div",{className:"plm-diff-item",children:[(0,_.jsxs)("div",{className:"plm-diff-item-head",onClick:()=>m(v.path),children:[(0,_.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:8,minWidth:0},children:[(0,_.jsx)("span",{style:{fontSize:10,color:"var(--plm-fg-3)",width:10,flexShrink:0},children:T?"\u25BE":"\u25B8"}),(0,_.jsx)("span",{className:"plm-diff-path",children:v.path})]}),(0,_.jsxs)("div",{style:{display:"inline-flex",alignItems:"center",gap:8,flexShrink:0,fontSize:11.5,fontVariantNumeric:"tabular-nums"},children:[v.additions>0&&(0,_.jsxs)("span",{style:{color:"var(--plm-success)"},children:["+",v.additions]}),v.deletions>0&&(0,_.jsxs)("span",{style:{color:"var(--plm-danger)"},children:["\u2212",v.deletions]}),(0,_.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",style:{padding:"2px 6px",fontSize:11},onClick:b=>{b.stopPropagation(),n?.(v.path)},children:"\u67E5\u770B"}),v.status!=="deleted"&&s&&(0,_.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",style:{padding:"2px 6px",fontSize:11},disabled:u===v.path,onClick:async b=>{b.stopPropagation(),x(v.path);try{await s(v.path,l.hash)}finally{x("")}},children:u===v.path?"\u6062\u590D\u4E2D\u2026":"\u6062\u590D"})]})]}),T&&(0,_.jsx)("div",{className:"plm-diff-body",children:v.lines.slice(0,160).map((b,f)=>(0,_.jsx)("div",{className:`plm-diff-line ${b.type}`,children:b.type==="hunk"?(0,_.jsx)("span",{children:b.text}):(0,_.jsxs)(_.Fragment,{children:[(0,_.jsx)("span",{className:"plm-ln",children:b.oldNum??""}),(0,_.jsx)("span",{className:"plm-ln",children:b.newNum??""}),(0,_.jsx)("span",{style:{width:14,textAlign:"center",flexShrink:0},children:b.type==="add"?"+":b.type==="del"?"\u2212":" "}),(0,_.jsx)("span",{style:{flex:1,minWidth:0},children:b.text})]})},f))})]},v.path)})]}):(0,_.jsx)("div",{style:{fontSize:12.5,color:"var(--plm-fg-3)",padding:"20px 0"},children:"\u9009\u62E9\u5DE6\u4FA7\u4EFB\u610F\u4E00\u6761\u8BB0\u5F55\u67E5\u770B\u53D8\u52A8\u660E\u7EC6"})})]})]})}function Cs(i){let e=[],t=/(`[^`]+`|\*\*[^*]+\*\*)/g,n=0,s,r=0;for(;(s=t.exec(i))!==null;){s.index>n&&e.push(i.slice(n,s.index));let a=s[0];a.startsWith("`")?e.push((0,_.jsx)("code",{children:a.slice(1,-1)},r++)):a.startsWith("**")&&e.push((0,_.jsx)("strong",{children:a.slice(2,-2)},r++)),n=s.index+a.length}return n<i.length&&e.push(i.slice(n)),e}function K0({text:i}){let e=(0,be.useMemo)(()=>{let t=String(i||""),n="",s=t.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);s&&(n=s[1].trim(),t=t.slice(s[0].length));let r=t.split(/\r?\n/),a=[];n&&a.push({type:"fm",text:n});let o=0;for(;o<r.length;){let c=r[o];if(c.trim().startsWith("```")){let p=[];for(o++;o<r.length&&!r[o].trim().startsWith("```");)p.push(r[o]),o++;o++,a.push({type:"code",text:p.join(`
`)});continue}if(!c.trim()){o++;continue}let l=c.match(/^(#{1,3})\s+(.*)$/);if(l){a.push({type:`h${l[1].length}`,text:l[2]}),o++;continue}if(c.trim().startsWith("> ")){let p=[];for(;o<r.length&&r[o].trim().startsWith("> ");)p.push(r[o].trim().slice(2)),o++;a.push({type:"quote",text:p.join(`
`)});continue}if(/^\s*[-*]\s+/.test(c)){let p=[];for(;o<r.length&&/^\s*[-*]\s+/.test(r[o]);)p.push(r[o].replace(/^\s*[-*]\s+/,"")),o++;a.push({type:"ul",items:p});continue}let h=[];for(;o<r.length&&r[o].trim()&&!/^(#{1,3})\s+/.test(r[o])&&!r[o].trim().startsWith("```")&&!r[o].trim().startsWith("> ")&&!/^\s*[-*]\s+/.test(r[o]);)h.push(r[o]),o++;a.push({type:"p",text:h.join(" ")})}return a},[i]);return(0,_.jsx)("div",{className:"plm-md-preview",children:e.map((t,n)=>t.type==="fm"?(0,_.jsx)("div",{className:"plm-fm-box",children:t.text},n):t.type==="h1"?(0,_.jsx)("h1",{children:Cs(t.text)},n):t.type==="h2"?(0,_.jsx)("h2",{children:Cs(t.text)},n):t.type==="h3"?(0,_.jsx)("h3",{children:Cs(t.text)},n):t.type==="code"?(0,_.jsx)("pre",{children:(0,_.jsx)("code",{children:t.text})},n):t.type==="quote"?(0,_.jsx)("blockquote",{children:Cs(t.text)},n):t.type==="ul"?(0,_.jsx)("ul",{children:t.items.map((s,r)=>(0,_.jsx)("li",{children:Cs(s)},r))},n):(0,_.jsx)("p",{children:Cs(t.text)},n))})}function j0({anchorEl:i,bodies:e,activeBodyId:t,onSelect:n,onOpenManage:s,onClose:r}){let[a,o]=(0,be.useState)({top:0,left:0});return(0,be.useEffect)(()=>{if(!i)return;let c=i.getBoundingClientRect();o({top:c.bottom+8,left:Math.max(12,c.left)})},[i]),(0,be.useEffect)(()=>{let c=h=>{i&&i.contains(h.target)||h.target.closest(".plm-dsh-popover")||r?.()},l=h=>{h.key==="Escape"&&r?.()};return document.addEventListener("mousedown",c),document.addEventListener("keydown",l),()=>{document.removeEventListener("mousedown",c),document.removeEventListener("keydown",l)}},[i,r]),typeof document>"u"?null:(0,bd.createPortal)((0,_.jsxs)("div",{className:"plm-dsh-popover",style:{top:a.top,left:a.left,width:280},children:[(0,_.jsx)("div",{className:"plm-dsh-pop-section",children:"\u5207\u6362\u8BB0\u5FC6 AI\uFF08\u5404\u81EA\u8BB0\u5FC6\u5B8C\u5168\u72EC\u7ACB\uFF09"}),(0,_.jsx)("div",{className:"plm-dsh-pop-list",children:e.map(c=>{let l=c.id===t;return(0,_.jsxs)("button",{type:"button",className:`plm-dsh-pop-item ${l?"active":""}`,onClick:()=>{n(c.id),r()},children:[(0,_.jsx)("span",{className:"plm-dsh-dot",style:{background:c.color||"#2563eb"}}),(0,_.jsxs)("span",{className:"plm-dsh-pop-item-main",children:[(0,_.jsxs)("span",{className:"plm-dsh-pop-item-title",children:[(0,_.jsx)("span",{children:c.name}),c.isDefault&&(0,_.jsx)("span",{className:"plm-dsh-mini-badge",children:"\u9ED8\u8BA4"})]}),typeof c.filesCount=="number"&&(0,_.jsxs)("span",{className:"plm-dsh-pop-item-desc",children:[c.filesCount," \u7BC7\u8BB0\u5FC6"]})]}),l&&(0,_.jsx)("span",{className:"plm-dsh-check",children:"\u2713"})]},c.id)})}),(0,_.jsx)("div",{className:"plm-dsh-pop-divider"}),(0,_.jsx)("button",{type:"button",className:"plm-dsh-pop-footer-btn",onClick:()=>{r(),s("create")},children:"+ \u65B0\u5EFA\u8BB0\u5FC6 AI"}),(0,_.jsx)("button",{type:"button",className:"plm-dsh-pop-footer-btn",onClick:()=>{r(),s("list")},children:"\u7BA1\u7406\u6240\u6709\u8BB0\u5FC6 AI\u2026"})]}),document.body)}function oc(){let[i,e]=(0,be.useState)(()=>Ls()),[t,n]=(0,be.useState)(null),[s,r]=(0,be.useState)([]),[a,o]=(0,be.useState)("graph"),[c,l]=(0,be.useState)([]),[h,p]=(0,be.useState)({nodes:[],edges:[]}),[d,u]=(0,be.useState)({commits:[],heatmap:{cells:[]}}),[x,E]=(0,be.useState)([]),[g,m]=(0,be.useState)([]),[y,A]=(0,be.useState)(""),[v,T]=(0,be.useState)(""),b=(0,be.useRef)(null),[f,w]=(0,be.useState)(!1),[I,P]=(0,be.useState)("3d"),[F,B]=(0,be.useState)([]),[q,N]=(0,be.useState)({paths:[],kind:"idle",at:0}),[R,z]=(0,be.useState)(""),[H,ie]=(0,be.useState)(""),[Y,ee]=(0,be.useState)(""),[j,Te]=(0,be.useState)(""),[Fe,K]=(0,be.useState)("preview"),[ae,we]=(0,be.useState)(""),[ge,re]=(0,be.useState)(!1),[he,$e]=(0,be.useState)(""),[ke,it]=(0,be.useState)(null),[Ve,De]=(0,be.useState)(""),[wt,bt]=(0,be.useState)("list"),[qe,Z]=(0,be.useState)("audit"),[_e,ot]=(0,be.useState)(null),[Et,$t]=(0,be.useState)([]),[Zt,k]=(0,be.useState)([]),[en,yt]=(0,be.useState)(""),[_t,Me]=(0,be.useState)("__default__"),[Mt,Ge]=(0,be.useState)({available:!0,options:[],defaultSelection:null}),[Ze,C]=(0,be.useState)([]),[M,W]=(0,be.useState)(()=>new Set),[le,se]=(0,be.useState)(""),[fe,ve]=(0,be.useState)(""),[J,te]=(0,be.useState)(""),[ce,D]=(0,be.useState)(null),[ne,$]=(0,be.useState)(0),[me,ue]=(0,be.useState)(!1),[pe,Le]=(0,be.useState)(""),[Je,de]=(0,be.useState)(""),[ze,je]=(0,be.useState)(""),[Se,dt]=(0,be.useState)(""),[It,Pt]=(0,be.useState)(""),[Wn,mi]=(0,be.useState)(""),[zt,Lt]=(0,be.useState)(!1);(0,be.useEffect)(()=>{if(!v)return;let L=setTimeout(()=>T(""),4200);return()=>clearTimeout(L)},[v]),(0,be.useEffect)(()=>Tr(()=>{let L=Ls();L&&L!==i&&e(L)}),[i]);let Q=async(L=i)=>{A("");try{let Ee=await nt("status",{bodyId:L||void 0});if(n(Ee),r(Ee.bodies||[]),Ee.empty||!Ee.bodyId){l([]),p({nodes:[],edges:[]}),u({commits:[],heatmap:{cells:[]}}),E([]),m([]),$t([]),k([]),z(""),ie(""),ee("");return}Ee.bodyId!==i&&(e(Ee.bodyId),Ui(Ee.bodyId));let[Pe,tn,Ft,nn,Jt,Ot,S]=await Promise.all([nt("memory:list",{bodyId:Ee.bodyId}),nt("memory:graph",{bodyId:Ee.bodyId}),nt("memory:history",{bodyId:Ee.bodyId,limit:80}),nt("facts:list",{bodyId:Ee.bodyId,status:"all",limit:150}),nt("dream:list",{bodyId:Ee.bodyId}),nt("curator:listFeedback",{bodyId:Ee.bodyId}).catch(()=>[]),nt("curator:listReports",{bodyId:Ee.bodyId}).catch(()=>[])]);l(Pe),p(tn),u(Ft),E(nn),m(Jt),$t(Ot||[]),k(S||[]);let O=R&&Pe.some(X=>X.path===R&&X.isMarkdown);if(!O&&Pe.length>0){let X=Pe.find(G=>G.isMarkdown);X&&Ie(X.path,!1,Ee.bodyId)}else O&&Ie(R,!1,Ee.bodyId)}catch(He){A(He.message)}};(0,be.useEffect)(()=>{z(""),it(null),B([]),N({paths:[],kind:"idle",at:0}),Q(i)},[i]),(0,be.useEffect)(()=>{if(!i||a!=="graph")return;let L=!0,He=()=>{typeof document<"u"&&document.visibilityState==="hidden"||nt("memory:activity",{bodyId:i}).then(Pe=>{L&&Pe&&N(Pe)}).catch(()=>{})};He();let Ee=setInterval(He,3500);return()=>{L=!1,clearInterval(Ee)}},[i,a]);let Ie=async(L,He=!0,Ee=i)=>{z(L),He&&o("files");try{let Pe=await nt("memory:read",{bodyId:Ee,path:L});ie(Pe.raw),ee(Pe.raw)}catch{}},lt=()=>{D(null),$(0),ue(!1),Le("")},et=(L="list")=>{lt(),se(""),bt(L),De("bodies")},Dt=g.filter(L=>L.status==="pending_review"),Ut=t?.color||"#2563eb",Ht=!!(t?.empty||t&&s.length===0);return(0,_.jsxs)("div",{className:"plm-root",children:[Ht?(0,_.jsxs)("div",{className:"plm-empty-hero",children:[(0,_.jsx)("h2",{children:"\u8FD8\u6CA1\u6709\u8BB0\u5FC6 AI"}),(0,_.jsx)("p",{children:"\u6BCF\u4E2A\u8BB0\u5FC6 AI \u62E5\u6709\u72EC\u7ACB\u7684\u8BB0\u5FC6\u6587\u4EF6\u5939\u4E0E\u6F14\u5316\u5386\u53F2\u3002\u521B\u5EFA\u4E00\u4E2A\u65B0\u7684\u8BB0\u5FC6 AI\uFF0C\u6216\u76F4\u63A5\u63A5\u5165\u672C\u5730\u5DF2\u6709\u7684\u8BB0\u5FC6\u76EE\u5F55\u3002"}),(0,_.jsxs)("div",{style:{display:"flex",gap:10},children:[(0,_.jsx)("button",{className:"plm-btn plm-btn-primary",onClick:()=>et("create"),children:"\u521B\u5EFA\u7B2C\u4E00\u4E2A\u8BB0\u5FC6 AI"}),(0,_.jsx)("button",{className:"plm-btn plm-btn-subtle",onClick:()=>et("mount"),children:"\u63A5\u5165\u672C\u5730\u76EE\u5F55"})]})]}):(0,_.jsxs)(_.Fragment,{children:[(0,_.jsxs)("header",{className:"plm-page-header",children:[(0,_.jsxs)("div",{className:"plm-page-top",children:[(0,_.jsxs)("div",{className:"plm-identity",children:[(0,_.jsx)("div",{children:(0,_.jsxs)("button",{ref:b,type:"button",className:"plm-body-switcher",onClick:()=>w(L=>!L),title:"\u5207\u6362\u6216\u7BA1\u7406\u8BB0\u5FC6 AI",children:[(0,_.jsx)("span",{className:"plm-dsh-dot",style:{width:9,height:9,background:Ut}}),(0,_.jsx)("h1",{className:"plm-page-title",children:t?.agentName||"\u9ED8\u8BA4\u8BB0\u5FC6\u52A9\u624B"}),(0,_.jsx)("svg",{className:"plm-switcher-caret",width:"14",height:"14",viewBox:"0 0 16 16",fill:"none",stroke:"currentColor",strokeWidth:"1.6",strokeLinecap:"round",strokeLinejoin:"round",children:(0,_.jsx)("path",{d:"M4.5 6.5L8 10l3.5-3.5"})})]})}),(0,_.jsxs)("div",{className:"plm-page-meta",children:[(0,_.jsxs)("span",{children:[t?.filesCount||0," \u7BC7\u8BB0\u5FC6"]}),(0,_.jsx)("span",{children:"\xB7"}),(0,_.jsxs)("span",{children:[t?.factsStats?.active||0," \u6761\u4E8B\u5B9E"]}),t?.overLimitCount>0&&(0,_.jsxs)(_.Fragment,{children:[(0,_.jsx)("span",{children:"\xB7"}),(0,_.jsxs)("span",{style:{color:"var(--plm-warning)"},children:[t.overLimitCount," \u7BC7\u5F85\u7CBE\u7B80"]})]}),t?.tagline&&(0,_.jsxs)(_.Fragment,{children:[(0,_.jsx)("span",{children:"\xB7"}),(0,_.jsx)("span",{style:{color:"var(--plm-fg-2)"},children:t.tagline})]})]})]}),(0,_.jsxs)("div",{className:"plm-page-actions",children:[(0,_.jsx)("button",{className:"plm-btn",onClick:()=>et("list"),children:"\u7BA1\u7406 AI"}),(0,_.jsxs)("button",{className:"plm-btn",onClick:async()=>{Z("audit"),De("organize"),nt("curator:listModels").then(Ge).catch(()=>{}),nt("import:listDshSessions",{bodyId:i}).then(L=>C((L.sessions||[]).slice(0,12))).catch(()=>{}),nt("memory:lint",{bodyId:i}).then(ot).catch(()=>{})},children:[(Et.length>0||Dt.length>0)&&(0,_.jsx)("span",{className:"plm-badge-dot"}),(0,_.jsx)("span",{children:"\u6574\u7406"})]}),(0,_.jsx)("button",{className:"plm-btn plm-btn-primary",onClick:()=>De("import"),children:"\u5BFC\u5165\u804A\u5929\u8BB0\u5F55"})]})]}),(0,_.jsx)("nav",{className:"plm-tabs","aria-label":"\u8BB0\u5FC6\u89C6\u56FE",children:[["graph","\u603B\u89C8"],["files","\u8BB0\u5FC6\u6587\u4EF6"],["facts","\u5173\u952E\u4E8B\u5B9E"],["recall","\u641C\u7D22"]].map(([L,He])=>(0,_.jsx)("button",{type:"button",className:`plm-tab ${a===L?"active":""}`,onClick:()=>o(L),children:He},L))})]}),f&&(0,_.jsx)(j0,{anchorEl:b.current,bodies:s,activeBodyId:i,onSelect:L=>{e(L),Ui(L)},onOpenManage:L=>et(L),onClose:()=>w(!1)}),(0,_.jsxs)("main",{className:"plm-stage",children:[a==="graph"&&(0,_.jsxs)("div",{className:"plm-overview-grid",children:[(0,_.jsx)("div",{className:"plm-pane",children:I==="3d"?(0,_.jsx)(ac,{bodyId:i,graph:h,files:c,factsCount:t?.factsStats?.active||0,highlightedPaths:F,activityPaths:q?.paths||[],activityKind:q?.kind||"idle",onOpenFile:L=>Ie(L,!0),onSwitchTo2D:()=>P("2d")}):(0,_.jsx)(Z0,{graph:h,files:c,factsCount:t?.factsStats?.active||0,highlightedPaths:F,onOpenFile:L=>Ie(L,!0),onSwitchTo3D:()=>P("3d")})}),(0,_.jsx)("div",{className:"plm-pane",children:(0,_.jsx)(J0,{bodyId:i,history:d,onRefresh:()=>Q(i),onOpenFile:L=>Ie(L,!0),onCommitFilesChange:B,onRollbackFile:async(L,He)=>{let Ee=await nt("memory:rollbackFile",{bodyId:i,path:L,hash:He});T(`\u5DF2\u6062\u590D ${L} \u81F3\u7248\u672C ${Ee.restoredFrom}`),await Q(i)}})})]}),a==="files"&&(0,_.jsxs)("div",{className:"plm-files-layout",children:[(0,_.jsxs)("div",{className:"plm-files-sidebar",children:[(0,_.jsxs)("div",{style:{display:"flex",gap:6},children:[(0,_.jsx)("input",{className:"plm-input",style:{padding:"7px 10px",fontSize:12.5},placeholder:"\u7B5B\u9009\u6587\u4EF6\u2026",value:j,onChange:L=>Te(L.target.value)}),(0,_.jsx)("button",{className:"plm-btn plm-btn-subtle",style:{padding:"0 11px",flexShrink:0},onClick:()=>re(L=>!L),title:"\u65B0\u5EFA\u8BB0\u5FC6\u6587\u4EF6",children:"+"})]}),ge&&(0,_.jsxs)("form",{style:{display:"flex",gap:6},onSubmit:async L=>{L.preventDefault();let He=ae.trim().replace(/^\/+/,"");if(!He)return;He.endsWith(".md")||(He+=".md");let Ee=He.split("/").pop().replace(/\.md$/,""),Pe=`---
description: ${Ee}
---

# ${Ee}

`;Lt(!0);try{await nt("memory:write",{bodyId:i,path:He,content:Pe,commitMessage:`memory: \u65B0\u5EFA ${He}`}),we(""),re(!1),K("edit"),await Q(i),await Ie(He,!1,i)}finally{Lt(!1)}},children:[(0,_.jsx)("input",{className:"plm-input",style:{padding:"6px 9px",fontSize:12.2},placeholder:"\u5982 reference/notes.md",value:ae,onChange:L=>we(L.target.value),autoFocus:!0}),(0,_.jsx)("button",{className:"plm-btn plm-btn-primary plm-btn-sm",type:"submit",disabled:zt,children:"\u521B\u5EFA"})]}),(0,_.jsx)("div",{className:"plm-file-list",children:c.filter(L=>L.isMarkdown).filter(L=>!j.trim()||L.path.toLowerCase().includes(j.toLowerCase())||(L.description||"").toLowerCase().includes(j.toLowerCase())).map(L=>(0,_.jsxs)("button",{type:"button",className:`plm-file-row ${R===L.path?"active":""}`,onClick:()=>Ie(L.path,!1),children:[(0,_.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:6},children:[(0,_.jsx)("span",{style:{fontFamily:"var(--plm-mono)",fontSize:12.2,fontWeight:R===L.path?600:400,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},children:L.path}),L.tier==="core"&&(0,_.jsx)("span",{className:"plm-pill plm-pill-info",children:"\u6838\u5FC3"})]}),L.description&&(0,_.jsx)("div",{style:{fontSize:11.5,color:"var(--plm-fg-3)",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",marginTop:2},children:L.description}),L.limit&&(0,_.jsxs)("div",{style:{marginTop:5},children:[(0,_.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",fontSize:10.5,color:L.overLimit?"var(--plm-danger)":"var(--plm-fg-3)",fontVariantNumeric:"tabular-nums"},children:[(0,_.jsx)("span",{children:"\u5B57\u6570"}),(0,_.jsxs)("span",{children:[L.bodyChars??L.chars," / ",L.limit]})]}),(0,_.jsx)("div",{className:"plm-cap-bar",children:(0,_.jsx)("div",{className:`plm-cap-fill ${L.overLimit?"over":(L.limitUsageRatio||0)>=.85?"warn":""}`,style:{width:`${Math.min(100,Math.round((L.limitUsageRatio||0)*100))}%`}})})]})]},L.path))})]}),(0,_.jsxs)("div",{className:"plm-file-reader",children:[(0,_.jsxs)("div",{className:"plm-file-toolbar",children:[(0,_.jsx)("span",{style:{fontFamily:"var(--plm-mono)",fontWeight:600,fontSize:13},children:R||"\u672A\u9009\u62E9\u6587\u4EF6"}),(0,_.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:6},children:[(0,_.jsx)("button",{className:`plm-btn plm-btn-sm ${Fe==="preview"?"plm-btn-subtle":""}`,onClick:()=>K("preview"),children:"\u9605\u8BFB"}),(0,_.jsx)("button",{className:`plm-btn plm-btn-sm ${Fe==="edit"?"plm-btn-subtle":""}`,onClick:()=>K("edit"),children:"\u7F16\u8F91"}),Fe==="edit"&&(0,_.jsx)("button",{className:"plm-btn plm-btn-primary plm-btn-sm",disabled:H===Y||zt,onClick:async()=>{Lt(!0);try{await nt("memory:write",{bodyId:i,path:R,content:H,commitMessage:`memory: \u66F4\u65B0 ${R}`}),ee(H),T(`\u5DF2\u4FDD\u5B58 ${R}`),await Q(i)}finally{Lt(!1)}},children:zt?"\u4FDD\u5B58\u4E2D\u2026":"\u4FDD\u5B58"})]})]}),Fe==="preview"?(0,_.jsx)(K0,{text:H}):(0,_.jsx)("textarea",{className:"plm-textarea plm-textarea-mono",style:{flex:1,borderRadius:0,padding:"18px 4px",resize:"none"},value:H,onChange:L=>ie(L.target.value)})]})]}),a==="facts"&&(0,_.jsxs)("div",{className:"plm-reading-col",children:[(0,_.jsxs)("div",{className:"plm-section-head",style:{paddingBottom:14,borderBottom:"1px solid var(--plm-hairline)",marginBottom:4},children:[(0,_.jsxs)("div",{children:[(0,_.jsx)("div",{className:"plm-section-title",children:"\u5173\u952E\u4E8B\u5B9E\u4E0E\u65F6\u95F4\u6F14\u8FDB"}),(0,_.jsx)("div",{className:"plm-section-meta",style:{marginTop:2},children:"\u968F\u7740\u5BF9\u8BDD\u4E0E\u5BFC\u5165\u81EA\u52A8\u79EF\u7D2F\uFF0C\u65E7\u4E8B\u5B9E\u88AB\u65B0\u4E8B\u5B9E\u66F4\u65B0\u65F6\u4FDD\u7559\u5386\u53F2\u8109\u7EDC"})]}),(0,_.jsx)("button",{className:"plm-btn plm-btn-subtle plm-btn-sm",onClick:async()=>{await nt("facts:extractHeuristic",{bodyId:i}),T("\u5DF2\u91CD\u65B0\u626B\u63CF\u5E76\u6574\u7406\u5173\u952E\u4E8B\u5B9E"),Q(i)},children:"\u4ECE\u73B0\u6709\u6587\u4EF6\u6574\u7406"})]}),x.length===0?(0,_.jsx)("div",{style:{color:"var(--plm-fg-3)",padding:"56px 0",fontSize:13.5},children:"\u6682\u65E0\u5173\u952E\u4E8B\u5B9E\u3002\u5F00\u59CB\u5BF9\u8BDD\u6216\u5BFC\u5165\u804A\u5929\u8BB0\u5F55\u540E\uFF0C\u91CD\u8981\u4FE1\u606F\u4F1A\u81EA\u52A8\u6C89\u6DC0\u5728\u8FD9\u91CC\u3002"}):(0,_.jsx)("div",{className:"plm-rule-list",children:x.map(L=>(0,_.jsxs)("div",{className:"plm-rule-item",style:{opacity:L.status==="superseded"?.5:1},children:[(0,_.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"baseline",gap:12,flexWrap:"wrap"},children:[(0,_.jsxs)("div",{style:{display:"flex",gap:8,alignItems:"center"},children:[(0,_.jsx)("span",{style:{fontSize:11.5,color:L.status==="active"?"var(--plm-success)":"var(--plm-fg-3)"},children:L.status==="active"?"\u25CF":"\u25CB"}),(0,_.jsx)("strong",{style:{fontSize:14},children:L.subject}),(0,_.jsx)("span",{style:{color:"var(--plm-fg-3)"},children:"\xB7"}),(0,_.jsx)("span",{style:{color:"var(--plm-fg-2)",fontSize:13.5},children:L.predicate})]}),(0,_.jsxs)("span",{style:{fontSize:11.5,color:"var(--plm-fg-3)",fontFamily:"var(--plm-mono)"},children:[L.valid_from||L.recorded_at?.slice(0,10),L.valid_to?` \u2192 ${L.valid_to}`:" \u2192 \u81F3\u4ECA"]})]}),(0,_.jsx)("div",{style:{fontSize:13.5,lineHeight:1.7,paddingLeft:18,textDecoration:L.status==="superseded"?"line-through":"none"},children:L.object}),(0,_.jsx)("div",{style:{fontSize:11.8,paddingLeft:18},children:(0,_.jsxs)("button",{type:"button",className:"plm-btn plm-btn-sm",style:{padding:"0 2px",color:"var(--plm-fg-3)",fontFamily:"var(--plm-mono)",fontSize:11.5},onClick:()=>Ie(L.source_path,!0),children:["\u6765\u6E90\uFF1A",L.source_path]})})]},L.id))})]}),a==="recall"&&(0,_.jsxs)("div",{className:"plm-reading-col",style:{display:"flex",flexDirection:"column",gap:20},children:[(0,_.jsxs)("form",{style:{display:"flex",gap:10,flexShrink:0},onSubmit:async L=>{L.preventDefault(),he.trim()&&it(await nt("memory:search",{bodyId:i,query:he,topK:8}))},children:[(0,_.jsx)("input",{className:"plm-input",placeholder:`\u641C\u7D22\u300C${t?.agentName||"\u5F53\u524D\u8BB0\u5FC6 AI"}\u300D\u8BB0\u5F97\u7684\u5185\u5BB9\u2026`,value:he,onChange:L=>$e(L.target.value)}),(0,_.jsx)("button",{className:"plm-btn plm-btn-primary",type:"submit",children:"\u641C\u7D22"})]}),ke?(0,_.jsxs)("div",{children:[(0,_.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",paddingBottom:12,borderBottom:"1px solid var(--plm-hairline)",fontSize:12.2,color:"var(--plm-fg-3)",fontVariantNumeric:"tabular-nums"},children:[(0,_.jsxs)("span",{children:["\u627E\u5230 ",ke.results?.length||0," \u6761\u76F8\u5173\u7247\u6BB5"]}),(0,_.jsxs)("span",{style:{fontFamily:"var(--plm-mono)"},children:[ke.debug?.elapsedMs," ms"]})]}),(0,_.jsx)("div",{className:"plm-rule-list",children:(ke.results||[]).map((L,He)=>(0,_.jsxs)("div",{className:"plm-rule-item",children:[(0,_.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12},children:[(0,_.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap"},children:[(0,_.jsx)("span",{style:{fontFamily:"var(--plm-mono)",fontSize:11.5,color:"var(--plm-fg-3)"},children:String(He+1).padStart(2,"0")}),(0,_.jsx)("strong",{style:{fontFamily:"var(--plm-mono)",fontSize:12.8},children:L.path}),(0,_.jsxs)("span",{style:{fontSize:11.5,color:"var(--plm-fg-3)",fontFamily:"var(--plm-mono)"},children:["L",L.lineStart,"\u2013",L.lineEnd]}),(0,_.jsx)("span",{style:{fontSize:11.5,color:"var(--plm-fg-3)"},children:[L.ftsRank&&"\u5173\u952E\u8BCD",L.vecRank&&"\u8BED\u4E49",L.pprRank&&"\u5173\u8054"].filter(Boolean).join(" \xB7 ")})]}),(0,_.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>Ie(L.path,!0),children:"\u67E5\u770B\u539F\u6587"})]}),(0,_.jsx)("div",{style:{fontSize:13.2,lineHeight:1.7,color:"var(--plm-fg-2)",whiteSpace:"pre-wrap",paddingLeft:26},children:L.snippet})]},He))})]}):(0,_.jsx)("div",{style:{color:"var(--plm-fg-3)",padding:"44px 0",fontSize:13.5},children:"\u8F93\u5165\u5173\u952E\u8BCD\u6216\u95EE\u9898\uFF0C\u68C0\u7D22\u5F53\u524D\u8BB0\u5FC6 AI \u8BB0\u5F97\u7684\u76F8\u5173\u7247\u6BB5\u3002"})]})]})]}),(v||y)&&(0,_.jsxs)("div",{className:`plm-toast ${y?"is-error":""}`,role:"status",children:[(0,_.jsx)("span",{style:{flex:1},children:y||v}),(0,_.jsx)("button",{type:"button",className:"plm-toast-close",onClick:()=>{T(""),A("")},children:"\u2715"})]}),Ve==="import"&&(0,_.jsx)(Cr,{initialBodyId:i,onClose:()=>De(""),onCompleted:()=>Q(i)}),(Ve==="organize"||Ve==="bodies")&&(0,_.jsx)("div",{className:"plm-modal-backdrop",onClick:()=>De(""),children:(0,_.jsxs)("div",{className:`plm-modal ${Ve==="organize"?"plm-modal-wide":""}`,onClick:L=>L.stopPropagation(),children:[(0,_.jsxs)("div",{className:"plm-modal-head",children:[(0,_.jsxs)("div",{className:"plm-modal-head-row",children:[(0,_.jsx)("span",{className:"plm-modal-title",children:Ve==="organize"?"\u6574\u7406\u8BB0\u5FC6":"\u7BA1\u7406\u8BB0\u5FC6 AI"}),(0,_.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>De(""),children:"\u5173\u95ED"})]}),Ve==="organize"&&(0,_.jsx)("div",{className:"plm-tabs",children:[["audit",`\u4EBA\u8BBE\u677E\u7ED1${Et.length>0?` (${Et.length})`:""}`],["lint","\u683C\u5F0F\u68C0\u67E5"],["history","\u6574\u7406\u5386\u53F2"]].map(([L,He])=>(0,_.jsx)("button",{className:`plm-tab ${qe===L?"active":""}`,onClick:()=>Z(L),children:He},L))}),Ve==="bodies"&&(0,_.jsx)("div",{className:"plm-tabs",children:[["list",`\u5DF2\u6709 AI (${s.length})`],["create","\u65B0\u5EFA AI"],["mount","\u63A5\u5165\u672C\u5730\u76EE\u5F55"]].map(([L,He])=>(0,_.jsx)("button",{className:`plm-tab ${wt===L?"active":""}`,onClick:()=>{lt(),se(""),bt(L)},children:He},L))})]}),(0,_.jsxs)("div",{className:"plm-modal-body",children:[Ve==="organize"&&qe==="audit"&&(0,_.jsxs)(_.Fragment,{children:[(0,_.jsxs)("div",{className:"plm-surface-block",style:{fontSize:13,color:"var(--plm-fg-2)",lineHeight:1.7},children:["\u7531\u65E0\u8BB0\u5FC6\u7684\u5BA2\u89C2\u5DE5\u4F5C\u6A21\u578B\u68C0\u67E5\u5F53\u524D\u4EBA\u8BBE\u4E0E\u8BB0\u5FC6\uFF1A\u4E0D\u53EA\u662F\u8BB0\u4E0B\u201C\u4F60\u4E0D\u559C\u6B22\u4EC0\u4E48\u201D\uFF0C\u800C\u662F\u53CD\u5411\u6392\u67E5",(0,_.jsx)("strong",{children:"\u4E3A\u4EC0\u4E48 TA \u4F1A\u90A3\u6837\u8BF4\u8BDD"}),"\uFF0C\u79FB\u9664\u6216\u8F6F\u5316\u8FC7\u65F6\u3001\u50F5\u786C\u7684\u89C4\u5219\u3002"]}),Et.length>0&&(0,_.jsxs)("div",{className:"plm-field",children:[(0,_.jsxs)("span",{className:"plm-field-label",children:["\u5F85\u5904\u7406\u7684\u53CD\u9988\u7EBF\u7D22\uFF08",Et.length,"\uFF09"]}),(0,_.jsx)("div",{className:"plm-rule-list",children:Et.map(L=>(0,_.jsxs)("div",{className:"plm-rule-item",style:{flexDirection:"row",justifyContent:"space-between",alignItems:"flex-start",padding:"10px 0"},children:[(0,_.jsxs)("div",{style:{fontSize:13},children:[(0,_.jsx)("div",{children:L.issue}),L.context&&(0,_.jsxs)("div",{style:{fontSize:12,color:"var(--plm-fg-3)",marginTop:2},children:["\u8BED\u5883\uFF1A",L.context]})]}),(0,_.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:async()=>{await nt("curator:deleteFeedback",{bodyId:i,id:L.id}),Q(i)},children:"\u79FB\u9664"})]},L.id))})]}),(0,_.jsxs)("label",{className:"plm-field",children:[(0,_.jsx)("span",{className:"plm-field-label",children:"\u89C9\u5F97 TA \u6700\u8FD1\u54EA\u91CC\u8BF4\u8BDD\u522B\u626D\u6216\u4E0D\u8212\u670D\uFF1F\uFF08\u53EF\u9009\uFF0C\u7559\u7A7A\u4E5F\u4F1A\u4E3B\u52A8\u6392\u67E5\u50F5\u786C\u89C4\u5219\uFF09"}),(0,_.jsx)("textarea",{className:"plm-textarea",rows:3,placeholder:"\u4F8B\u5982\uFF1A\u6700\u8FD1\u804A\u65E5\u5E38\u65F6\u592A\u7231\u7ED9\u5EFA\u8BAE\u548C\u8BF4\u6559\u4E86\uFF0C\u6216\u8005\u8BED\u6C14\u592A\u7AEF\u7740\u4E0D\u591F\u81EA\u7136\u2026",value:en,onChange:L=>yt(L.target.value)})]}),Ze.length>0&&(0,_.jsxs)("details",{style:{fontSize:12.5,color:"var(--plm-fg-2)"},children:[(0,_.jsxs)("summary",{style:{cursor:"pointer"},children:["\u9644\u52A0\u6700\u8FD1\u5BF9\u8BDD\u4F9B\u5BF9\u7167\u5206\u6790\uFF08\u5DF2\u9009 ",M.size," \u6761\uFF0C\u6700\u591A 3 \u6761\uFF09"]}),(0,_.jsx)("div",{style:{marginTop:10,display:"flex",flexDirection:"column",gap:4,maxHeight:150,overflowY:"auto"},children:Ze.map(L=>{let He=M.has(L.id);return(0,_.jsxs)("label",{style:{display:"flex",alignItems:"center",gap:8,padding:"4px 6px",cursor:"pointer"},children:[(0,_.jsx)("input",{type:"checkbox",checked:He,disabled:!He&&M.size>=3,onChange:()=>{W(Ee=>{let Pe=new Set(Ee);return Pe.has(L.id)?Pe.delete(L.id):Pe.size<3&&Pe.add(L.id),Pe})}}),(0,_.jsx)("span",{style:{overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},children:L.title})]},L.id)})})]}),(0,_.jsxs)("div",{style:{display:"flex",gap:12,alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",paddingTop:4},children:[(0,_.jsxs)("label",{style:{display:"inline-flex",alignItems:"center",gap:8,fontSize:12.5,color:"var(--plm-fg-2)"},children:[(0,_.jsx)("span",{children:"\u5DE5\u4F5C\u6A21\u578B"}),(0,_.jsxs)("select",{className:"plm-select",style:{width:"auto",padding:"6px 10px"},value:_t,onChange:L=>Me(L.target.value),children:[(0,_.jsx)("option",{value:"__default__",children:Mt.defaultSelection?`\u9ED8\u8BA4\uFF08${Mt.defaultSelection.model}\uFF09`:"\u5F53\u524D\u9ED8\u8BA4\u6A21\u578B"}),(Mt.options||[]).filter(L=>!L.isDefault).map(L=>(0,_.jsx)("option",{value:`${L.provider}::${L.model}`,children:L.label},`${L.provider}::${L.model}`))]})]}),(0,_.jsx)("button",{className:"plm-btn plm-btn-primary",disabled:zt,onClick:async()=>{Lt(!0),A("");try{let L=null;if(_t!=="__default__"){let[Ee,Pe]=_t.split("::");Ee&&Pe&&(L={provider:Ee,model:Pe})}let He=await nt("curator:runAudit",{bodyId:i,userNote:en,dshSessionIds:[...M],modelOverride:L});yt(""),W(new Set),T(`\u6574\u7406\u5B8C\u6210\uFF1A${He.summary}`),await Q(i)}catch(L){A(L.message)}finally{Lt(!1)}},children:zt?"\u6B63\u5728\u6392\u67E5\u6839\u56E0\u2026":"\u5206\u6790\u6839\u56E0\u5E76\u4F18\u5316"})]}),Zt.length>0&&(0,_.jsxs)("div",{style:{borderTop:"1px solid var(--plm-hairline)",paddingTop:16},children:[(0,_.jsx)("div",{className:"plm-field-label",style:{marginBottom:8},children:"\u6700\u8FD1\u8BCA\u65AD\u62A5\u544A"}),(0,_.jsx)("div",{className:"plm-rule-list",children:Zt.slice(0,6).map(L=>(0,_.jsxs)("div",{className:"plm-rule-item",children:[(0,_.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"baseline",gap:10},children:[(0,_.jsx)("strong",{style:{fontSize:13.5},children:L.summary}),(0,_.jsx)("span",{style:{fontSize:11.5,color:"var(--plm-fg-3)",fontFamily:"var(--plm-mono)",flexShrink:0},children:L.createdAt?.slice(0,10)})]}),(L.rootCauses||[]).map((He,Ee)=>(0,_.jsxs)("div",{style:{fontSize:12.5,color:"var(--plm-fg-2)",padding:"6px 10px",borderRadius:8,background:"var(--plm-surface)"},children:[(0,_.jsx)("span",{style:{fontFamily:"var(--plm-mono)",fontSize:11.5,color:"var(--plm-fg-3)"},children:He.file})," ",He.quote&&(0,_.jsxs)("span",{children:["\u300C",He.quote,"\u300D\u2014 "]}),(0,_.jsx)("span",{children:He.reason})]},Ee)),(L.changes||[]).length>0&&(0,_.jsx)("div",{style:{display:"flex",gap:6,flexWrap:"wrap",marginTop:2},children:L.changes.map((He,Ee)=>(0,_.jsxs)("span",{className:"plm-pill",children:[He.type==="remove"?"\u79FB\u9664":He.type==="soften"?"\u8F6F\u5316":"\u91CD\u7EC4"," \xB7 ",He.file,"\uFF1A",He.explanation]},Ee))})]},L.id))})]})]}),Ve==="organize"&&qe==="lint"&&(0,_.jsx)(_.Fragment,{children:_e?(0,_.jsxs)(_.Fragment,{children:[(0,_.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center"},children:[(0,_.jsxs)("span",{style:{fontSize:14.5,fontWeight:600},children:["\u5065\u5EB7\u8BC4\u5206\uFF1A",_e.score," / 100"]}),_e.issues.some(L=>L.fixable)&&(0,_.jsx)("button",{className:"plm-btn plm-btn-primary plm-btn-sm",onClick:async()=>{let L=await nt("memory:autoFixLint",{bodyId:i});ot(L.after),T("\u5DF2\u81EA\u52A8\u4FEE\u590D\u683C\u5F0F\u95EE\u9898"),Q(i)},children:"\u4E00\u952E\u81EA\u52A8\u4FEE\u590D"})]}),_e.issues.length===0?(0,_.jsx)("div",{style:{color:"var(--plm-success)",fontSize:13.5,padding:"12px 0"},children:"\u5168\u90E8\u8BB0\u5FC6\u6587\u4EF6\u683C\u5F0F\u826F\u597D\uFF0C\u65E0\u9700\u4FEE\u590D\u3002"}):(0,_.jsx)("div",{className:"plm-rule-list",children:_e.issues.map(L=>(0,_.jsx)("div",{className:"plm-rule-item",style:{fontSize:13,padding:"10px 0"},children:L.message},L.id))})]}):(0,_.jsx)("div",{style:{color:"var(--plm-fg-3)",padding:"20px 0"},children:"\u6B63\u5728\u68C0\u67E5\u8BB0\u5FC6\u683C\u5F0F\u2026"})}),Ve==="organize"&&qe==="history"&&(0,_.jsxs)(_.Fragment,{children:[(0,_.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12},children:[(0,_.jsx)("span",{style:{color:"var(--plm-fg-2)",fontSize:13},children:"\u79BB\u7EBF\u683C\u5F0F\u89C4\u8303\u6574\u7406\uFF0C\u6240\u6709\u6539\u52A8\u4FDD\u5B58\u5728\u5386\u53F2\u4E2D\u53EF\u968F\u65F6\u6062\u590D"}),(0,_.jsx)("button",{className:"plm-btn plm-btn-subtle plm-btn-sm",disabled:zt,onClick:async()=>{Lt(!0);try{await nt("dream:run",{bodyId:i,forceLintOnly:!0,mergePolicy:"auto"}),await Q(i)}finally{Lt(!1)}},children:zt?"\u6574\u7406\u4E2D\u2026":"\u8FD0\u884C\u4E00\u6B21\u6574\u7406"})]}),g.length===0?(0,_.jsx)("div",{style:{color:"var(--plm-fg-3)",padding:"28px 0",fontSize:13},children:"\u6682\u65E0\u6574\u7406\u8BB0\u5F55\u3002"}):(0,_.jsx)("div",{className:"plm-rule-list",children:g.map(L=>(0,_.jsxs)("div",{className:"plm-rule-item",children:[(0,_.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10},children:[(0,_.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:8},children:[(0,_.jsx)("strong",{style:{fontSize:13.5},children:L.summary||L.id}),(0,_.jsx)("span",{className:"plm-pill",children:L.status==="merged"?"\u5DF2\u6574\u7406":L.status==="pending_review"?"\u5F85\u786E\u8BA4":L.status==="no_changes"?"\u65E0\u9700\u53D8\u66F4":L.status})]}),L.status==="pending_review"&&(0,_.jsxs)("div",{style:{display:"flex",gap:6},children:[(0,_.jsx)("button",{className:"plm-btn plm-btn-danger plm-btn-sm",onClick:async()=>{await nt("dream:reject",{bodyId:i,runId:L.id}),Q(i)},children:"\u653E\u5F03"}),(0,_.jsx)("button",{className:"plm-btn plm-btn-primary plm-btn-sm",onClick:async()=>{await nt("dream:approve",{bodyId:i,runId:L.id}),Q(i)},children:"\u5E94\u7528"})]})]}),(0,_.jsxs)("div",{style:{fontSize:12,color:"var(--plm-fg-3)"},children:["\u66F4\u65B0 ",L.files?.length||0," \u7BC7\u8BB0\u5FC6"]})]},L.id))})]}),Ve==="bodies"&&wt==="list"&&(0,_.jsxs)(_.Fragment,{children:[ce&&ne>0&&(0,_.jsxs)("div",{className:"plm-danger-box",children:[(0,_.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center"},children:[(0,_.jsx)("strong",{style:{fontSize:14.5,color:"var(--plm-danger)"},children:ne===1?`\u786E\u8BA4\u5220\u9664\u300C${ce.name}\u300D\uFF1F\uFF08\u7B2C 1/2 \u6B65\uFF09`:`\u6700\u7EC8\u786E\u8BA4\uFF1A\u8F93\u5165\u540D\u79F0\u4EE5\u5220\u9664\u300C${ce.name}\u300D\uFF08\u7B2C 2/2 \u6B65\uFF09`}),(0,_.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:lt,children:"\u53D6\u6D88"})]}),ne===1?(0,_.jsxs)(_.Fragment,{children:[(0,_.jsx)("div",{style:{fontSize:12.5,color:"var(--plm-fg-2)",fontFamily:"var(--plm-mono)",wordBreak:"break-all"},children:ce.memoryDir}),ce.mounted?(0,_.jsx)("div",{style:{fontSize:12.2,color:"var(--plm-fg-2)"},children:"\u8BE5\u76EE\u5F55\u4E3A\u5916\u90E8\u63A5\u5165\uFF0C\u4EC5\u4ECE\u5217\u8868\u79FB\u9664\uFF0C\u4E0D\u4F1A\u5220\u9664\u78C1\u76D8\u4E0A\u7684\u539F\u59CB\u6587\u4EF6\u5939\u3002"}):(0,_.jsxs)("label",{style:{display:"inline-flex",alignItems:"center",gap:8,fontSize:13,cursor:"pointer"},children:[(0,_.jsx)("input",{type:"checkbox",checked:me,onChange:L=>ue(L.target.checked)}),(0,_.jsx)("span",{children:"\u540C\u65F6\u6C38\u4E45\u5220\u9664\u78C1\u76D8\u4E0A\u7684\u8BB0\u5FC6\u6587\u4EF6\u4E0E\u5386\u53F2\uFF08\u4E0D\u53EF\u6062\u590D\uFF09"})]}),(0,_.jsxs)("div",{style:{display:"flex",justifyContent:"flex-end",gap:8},children:[(0,_.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:lt,children:"\u4FDD\u7559"}),(0,_.jsx)("button",{className:"plm-btn plm-btn-danger-solid plm-btn-sm",onClick:()=>$(2),children:"\u4E0B\u4E00\u6B65\u786E\u8BA4"})]})]}):(0,_.jsxs)(_.Fragment,{children:[(0,_.jsxs)("div",{style:{fontSize:13,color:"var(--plm-fg)",lineHeight:1.6},children:["\u8BF7\u8F93\u5165\u5B8C\u6574\u7684\u540D\u79F0 ",(0,_.jsx)("strong",{children:ce.name})," \u5B8C\u6210\u5220\u9664",me?"\uFF08\u5C06\u540C\u65F6\u5220\u9664\u672C\u5730\u6587\u4EF6\uFF09":"\uFF08\u4FDD\u7559\u672C\u5730\u6587\u4EF6\uFF09","\uFF1A"]}),(0,_.jsx)("input",{className:"plm-input",style:{background:"var(--plm-bg)"},placeholder:`\u8F93\u5165\uFF1A${ce.name}`,value:pe,onChange:L=>Le(L.target.value),autoFocus:!0}),(0,_.jsxs)("div",{style:{display:"flex",justifyContent:"flex-end",gap:8},children:[(0,_.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>$(1),children:"\u4E0A\u4E00\u6B65"}),(0,_.jsx)("button",{className:"plm-btn plm-btn-danger-solid plm-btn-sm",disabled:zt||pe.trim()!==ce.name,onClick:async()=>{Lt(!0);try{let L=await nt("bodies:delete",{bodyId:ce.id,deleteFiles:me}),He=ce.name;lt(),await Un();let Ee=ce.id===i?L.defaultBodyId||"":i;e(Ee),Ui(Ee),T(`\u5DF2\u5220\u9664\u300C${He}\u300D${L.filesDeleted?"\uFF08\u5DF2\u6E05\u7406\u78C1\u76D8\u6587\u4EF6\uFF09":"\uFF08\u5DF2\u4FDD\u7559\u672C\u5730\u6587\u4EF6\uFF09"}`),await Q(Ee)}catch(L){A(L.message)}finally{Lt(!1)}},children:zt?"\u5220\u9664\u4E2D\u2026":"\u6C38\u4E45\u5220\u9664"})]})]})]}),s.length===0?(0,_.jsx)("div",{style:{padding:"32px 0",color:"var(--plm-fg-3)",fontSize:13.5},children:"\u6682\u65E0\u8BB0\u5FC6 AI\uFF0C\u5207\u6362\u5230\u300C\u65B0\u5EFA AI\u300D\u521B\u5EFA\u4E00\u4E2A\u3002"}):(0,_.jsx)("div",{className:"plm-rule-list",children:s.map(L=>{let He=le===L.id,Ee=L.id===i;return(0,_.jsx)("div",{className:"plm-rule-item",children:He?(0,_.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:10},children:[(0,_.jsxs)("div",{style:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10},children:[(0,_.jsx)("input",{className:"plm-input",placeholder:"\u540D\u79F0\uFF08\u5982\uFF1A\u6893\u6E05\u3001\u5DE5\u4F5C\u642D\u6863\uFF09",value:fe,onChange:Pe=>ve(Pe.target.value),autoFocus:!0}),(0,_.jsx)("input",{className:"plm-input",placeholder:"\u4E00\u53E5\u8BDD\u7B80\u4ECB\uFF08\u53EF\u9009\uFF09",value:J,onChange:Pe=>te(Pe.target.value)})]}),(0,_.jsxs)("div",{style:{display:"flex",justifyContent:"flex-end",gap:6},children:[(0,_.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>se(""),children:"\u53D6\u6D88"}),(0,_.jsx)("button",{className:"plm-btn plm-btn-primary plm-btn-sm",disabled:zt||!fe.trim(),onClick:async()=>{Lt(!0);try{await nt("bodies:update",{bodyId:L.id,name:fe.trim(),tagline:J.trim()}),se(""),await Un(),await Q(i)}finally{Lt(!1)}},children:"\u4FDD\u5B58"})]})]}):(0,_.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:16},children:[(0,_.jsxs)("div",{style:{minWidth:0},children:[(0,_.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:8,fontWeight:600,fontSize:14},children:[(0,_.jsx)("span",{className:"plm-dsh-dot",style:{background:L.color||"#2563eb"}}),(0,_.jsx)("span",{children:L.name}),L.isDefault&&(0,_.jsx)("span",{className:"plm-pill plm-pill-ok",children:"\u9ED8\u8BA4"}),L.mounted&&(0,_.jsx)("span",{className:"plm-pill",children:"\u5916\u90E8\u76EE\u5F55"})]}),L.tagline&&(0,_.jsx)("div",{style:{fontSize:12.5,color:"var(--plm-fg-2)",marginTop:3},children:L.tagline}),(0,_.jsx)("div",{style:{fontSize:11.5,color:"var(--plm-fg-3)",fontFamily:"var(--plm-mono)",marginTop:3,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},children:L.memoryDir})]}),(0,_.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:2,flexShrink:0},children:[!Ee&&(0,_.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>{e(L.id),Ui(L.id),De("")},children:"\u5207\u6362"}),(0,_.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>{se(L.id),ve(L.name||""),te(L.tagline||"")},children:"\u6539\u540D"}),!L.isDefault&&(0,_.jsx)("button",{className:"plm-btn plm-btn-sm",disabled:zt,onClick:async()=>{Lt(!0);try{await nt("bodies:update",{bodyId:L.id,setAsDefault:!0}),await Un(),await Q(i)}finally{Lt(!1)}},children:"\u8BBE\u4E3A\u9ED8\u8BA4"}),(0,_.jsx)("button",{className:"plm-btn plm-btn-danger plm-btn-sm",disabled:zt,onClick:()=>{D(L),$(1),ue(!1),Le("")},children:"\u5220\u9664"})]})]})},L.id)})})]}),Ve==="bodies"&&wt==="create"&&(0,_.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:16},children:[(0,_.jsxs)("label",{className:"plm-field",children:[(0,_.jsx)("span",{className:"plm-field-label",children:"\u540D\u79F0"}),(0,_.jsx)("input",{className:"plm-input",placeholder:"\u7ED9 TA \u8D77\u4E2A\u540D\u5B57\uFF0C\u5982\uFF1A\u6893\u6E05\u3001\u5DE5\u4F5C\u642D\u6863",value:Je,onChange:L=>de(L.target.value),autoFocus:!0})]}),(0,_.jsxs)("label",{className:"plm-field",children:[(0,_.jsx)("span",{className:"plm-field-label",children:"\u4E00\u53E5\u8BDD\u7B80\u4ECB\uFF08\u53EF\u9009\uFF09"}),(0,_.jsx)("input",{className:"plm-input",placeholder:"\u4EC5\u7528\u4E8E\u5C55\u793A\u533A\u5206\uFF0C\u53EF\u7559\u7A7A",value:ze,onChange:L=>je(L.target.value)})]}),(0,_.jsxs)("label",{className:"plm-field",children:[(0,_.jsx)("span",{className:"plm-field-label",children:"\u6027\u683C\u4E0E\u6C9F\u901A\u98CE\u683C\uFF08\u53EF\u9009\uFF09"}),(0,_.jsx)("textarea",{className:"plm-textarea",rows:4,placeholder:"\u7559\u7A7A\u5219\u4E0D\u9884\u8BBE\u4EFB\u4F55\u6027\u683C\u9650\u5236\uFF0C\u5B8C\u5168\u4ECE\u65E5\u5E38\u5BF9\u8BDD\u4E2D\u81EA\u7136\u5F62\u6210",value:Se,onChange:L=>dt(L.target.value)}),(0,_.jsx)("span",{className:"plm-field-hint",children:"\u521B\u5EFA\u540E\u4F1A\u521D\u59CB\u5316\u5E72\u51C0\u7684\u76EE\u5F55\u6846\u67B6\uFF08MEMORY.md\u3001\u7A7A\u767D persona.md \u4E0E human.md\uFF09\uFF0C\u521D\u59CB\u4E8B\u5B9E\u4E3A 0 \u6761\u3002"})]}),(0,_.jsx)("div",{style:{display:"flex",justifyContent:"flex-end",paddingTop:4},children:(0,_.jsx)("button",{className:"plm-btn plm-btn-primary",disabled:zt||!Je.trim(),onClick:async()=>{Lt(!0);try{let L=await nt("bodies:create",{name:Je.trim(),tagline:ze.trim(),personaPrompt:Se.trim()});de(""),je(""),dt(""),await Un(),e(L.bodyId),Ui(L.bodyId),De(""),T(`\u5DF2\u521B\u5EFA\u300C${L.agentName}\u300D`)}catch(L){A(L.message)}finally{Lt(!1)}},children:zt?"\u521B\u5EFA\u4E2D\u2026":"\u521B\u5EFA\u8BB0\u5FC6 AI"})})]}),Ve==="bodies"&&wt==="mount"&&(0,_.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:16},children:[(0,_.jsxs)("label",{className:"plm-field",children:[(0,_.jsx)("span",{className:"plm-field-label",children:"\u672C\u5730\u8BB0\u5FC6\u76EE\u5F55\u8DEF\u5F84"}),(0,_.jsx)("input",{className:"plm-input",placeholder:"\u4F8B\u5982\uFF1A~/Desktop/my-memory",value:It,onChange:L=>Pt(L.target.value),autoFocus:!0}),(0,_.jsx)("span",{className:"plm-field-hint",children:"\u76F4\u63A5\u63A5\u5165\u672C\u5730\u5DF2\u6709\u7684\u8BB0\u5FC6\u6587\u4EF6\u5939\uFF0C\u4FDD\u7559\u539F\u6709\u7684 Markdown \u6587\u4EF6\u4E0E\u5168\u90E8 Git \u6F14\u5316\u5386\u53F2\u3002"})]}),(0,_.jsxs)("label",{className:"plm-field",children:[(0,_.jsx)("span",{className:"plm-field-label",children:"\u663E\u793A\u540D\u79F0\uFF08\u53EF\u9009\uFF09"}),(0,_.jsx)("input",{className:"plm-input",placeholder:"\u7559\u7A7A\u5219\u81EA\u52A8\u4ECE persona.md \u8BC6\u522B",value:Wn,onChange:L=>mi(L.target.value)})]}),(0,_.jsx)("div",{style:{display:"flex",justifyContent:"flex-end",paddingTop:4},children:(0,_.jsx)("button",{className:"plm-btn plm-btn-primary",disabled:zt||!It.trim(),onClick:async()=>{Lt(!0);try{let L=await nt("bodies:mount",{path:It.trim(),name:Wn.trim()});Pt(""),mi(""),await Un(),e(L.bodyId),Ui(L.bodyId),De(""),T(`\u5DF2\u63A5\u5165\u672C\u5730\u8BB0\u5FC6\u5E93\u300C${L.agentName}\u300D`)}catch(L){A(L.message)}finally{Lt(!1)}},children:zt?"\u63A5\u5165\u4E2D\u2026":"\u63A5\u5165\u76EE\u5F55"})})]})]})]})})]})}var dn=require("react"),Md=require("react-dom");var Xe=require("react/jsx-runtime");function lc(i){let[,e]=(0,dn.useState)(0);(0,dn.useEffect)(()=>{let r=Tr(()=>e(a=>a+1));return fc().catch(()=>{}),i&&qi(i).catch(()=>{}),r},[i]);let t=Ar(),n=t.bodies.find(r=>r.id===t.defaultBodyId)||t.bodies[0];return{state:pc(i)||{sessionId:i||"__default__",mode:t.defaultMode||"body",locked:!1,bodyId:n?.id||null,bodyName:n?.name||"\u9ED8\u8BA4\u8BB0\u5FC6\u52A9\u624B",bodyColor:n?.color||"#2563eb",lastRecall:null},bodies:t.bodies||[],heroActive:uc(i)}}function Q0(){return(0,Xe.jsx)("svg",{width:"11",height:"11",viewBox:"0 0 12 12",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:(0,Xe.jsx)("path",{d:"M3 4.5L6 7.5L9 4.5"})})}function Sd({anchorEl:i,placement:e="down",onClose:t,children:n}){let[s,r]=(0,dn.useState)(null),a=(0,dn.useRef)(null);return(0,dn.useEffect)(()=>{if(!i)return;let o=()=>{let h=i.getBoundingClientRect(),p=264,d=e==="down-right"?h.right-p:h.left;d=Math.max(10,Math.min(window.innerWidth-p-10,d)),r(e==="up"?{left:d,bottom:Math.max(10,window.innerHeight-h.top+8),top:"auto"}:{left:d,top:Math.min(window.innerHeight-160,h.bottom+8),bottom:"auto"})};o(),window.addEventListener("resize",o);let c=h=>{i.contains(h.target)||a.current&&a.current.contains(h.target)||t?.()},l=h=>{h.key==="Escape"&&t?.()};return document.addEventListener("mousedown",c),document.addEventListener("keydown",l),()=>{window.removeEventListener("resize",o),document.removeEventListener("mousedown",c),document.removeEventListener("keydown",l)}},[i,e,t]),!s||typeof document>"u"?null:(0,Md.createPortal)((0,Xe.jsx)("div",{ref:a,className:"plm-dsh-popover",style:{left:s.left,top:s.top,bottom:s.bottom},children:n}),document.body)}function wd({sessionId:i}){let{state:e,bodies:t}=lc(i),[n,s]=(0,dn.useState)(!1),[r,a]=(0,dn.useState)(!1),[o,c]=(0,dn.useState)(""),l=(0,dn.useRef)(null);(0,dn.useEffect)(()=>(Do(i,!0),()=>Do(i,!1)),[i]);let h=async d=>{a(!0),c("");try{await mc(i,d),s(!1)}catch(u){c(u?.message||"\u5F53\u524D\u5BF9\u8BDD\u5DF2\u9501\u5B9A\uFF0C\u65E0\u6CD5\u5207\u6362"),qi(i).catch(()=>{})}finally{a(!1)}},p=e.mode==="body"?e.bodyName||"\u8BB0\u5FC6\u52A9\u624B":"\u65E0\u8BB0\u5FC6";return e.locked?(0,Xe.jsxs)("span",{className:`plm-dsh-readonly ${e.mode==="stateless"?"is-stateless":""}`,title:"\u5BF9\u8BDD\u5DF2\u5F00\u59CB\uFF0C\u5982\u9700\u5207\u6362\u8BF7\u65B0\u5EFA\u5BF9\u8BDD",children:[(0,Xe.jsx)("span",{className:`plm-dsh-dot ${e.mode==="stateless"?"stateless":""}`,style:e.mode==="body"?{background:e.bodyColor||"#2563eb"}:void 0}),(0,Xe.jsx)("span",{children:p})]}):(0,Xe.jsxs)(Xe.Fragment,{children:[(0,Xe.jsxs)("button",{ref:l,type:"button",className:`plm-dsh-trigger plm-dsh-trigger-hero ${e.mode==="stateless"?"is-stateless":""}`,onClick:()=>{c(""),Un().catch(()=>{}),qi(i).catch(()=>{}),s(d=>!d)},title:"\u5F00\u59CB\u5BF9\u8BDD\u524D\u53EF\u9009\u62E9\u8BB0\u5FC6 AI \u6216\u65E0\u8BB0\u5FC6",children:[(0,Xe.jsx)("span",{className:`plm-dsh-dot ${e.mode==="stateless"?"stateless":""}`,style:e.mode==="body"?{background:e.bodyColor||"#2563eb"}:void 0}),(0,Xe.jsx)("span",{children:p}),(0,Xe.jsx)(Q0,{})]}),n&&(0,Xe.jsxs)(Sd,{anchorEl:l.current,placement:"down",onClose:()=>s(!1),children:[(0,Xe.jsxs)("div",{className:"plm-dsh-pop-head",children:[(0,Xe.jsx)("span",{children:"\u9009\u62E9\u8BB0\u5FC6"}),(0,Xe.jsx)("span",{className:"plm-dsh-pop-sub",children:"\u5F00\u59CB\u5BF9\u8BDD\u540E\u9501\u5B9A"})]}),o&&(0,Xe.jsx)("div",{className:"plm-dsh-pop-err",children:o}),(0,Xe.jsx)("div",{className:"plm-dsh-pop-list",children:t.map(d=>{let u=e.mode==="body"&&e.bodyId===d.id;return(0,Xe.jsxs)("button",{type:"button",disabled:r,className:`plm-dsh-pop-item ${u?"active":""}`,onClick:()=>h({mode:"body",bodyId:d.id}),children:[(0,Xe.jsx)("span",{className:"plm-dsh-dot",style:{background:d.color||"#2563eb"}}),(0,Xe.jsxs)("span",{className:"plm-dsh-pop-item-main",children:[(0,Xe.jsxs)("span",{className:"plm-dsh-pop-item-title",children:[d.name,d.isDefault&&(0,Xe.jsx)("span",{className:"plm-dsh-mini-badge",children:"\u9ED8\u8BA4"})]}),d.tagline&&(0,Xe.jsx)("span",{className:"plm-dsh-pop-item-desc",children:d.tagline})]}),u&&(0,Xe.jsx)("span",{className:"plm-dsh-check",children:"\u2713"})]},d.id)})}),(0,Xe.jsx)("div",{className:"plm-dsh-pop-divider"}),(0,Xe.jsxs)("button",{type:"button",disabled:r,className:`plm-dsh-pop-item ${e.mode==="stateless"?"active":""}`,onClick:()=>h({mode:"stateless"}),children:[(0,Xe.jsx)("span",{className:"plm-dsh-dot stateless"}),(0,Xe.jsxs)("span",{className:"plm-dsh-pop-item-main",children:[(0,Xe.jsx)("span",{className:"plm-dsh-pop-item-title",children:"\u65E0\u8BB0\u5FC6"}),(0,Xe.jsx)("span",{className:"plm-dsh-pop-item-desc",children:"\u7EAF\u5BF9\u8BDD\uFF0C\u4E0D\u8BFB\u53D6\u4E5F\u4E0D\u8BB0\u5F55\u8BB0\u5FC6"})]}),e.mode==="stateless"&&(0,Xe.jsx)("span",{className:"plm-dsh-check",children:"\u2713"})]})]})]})}function Ed({sessionId:i}){let{state:e,heroActive:t}=lc(i);if(t&&!e.locked)return null;let n=e.mode==="body"?e.bodyName||"\u8BB0\u5FC6\u52A9\u624B":"\u65E0\u8BB0\u5FC6";return(0,Xe.jsxs)("span",{className:`plm-dsh-readonly ${e.mode==="stateless"?"is-stateless":""}`,title:e.mode==="body"?`\u5F53\u524D\u7531\u300C${n}\u300D\u966A\u4F34\u8BB0\u5FC6\uFF0C\u5982\u9700\u5207\u6362\u8BF7\u65B0\u5EFA\u5BF9\u8BDD`:"\u5F53\u524D\u4E3A\u65E0\u8BB0\u5FC6\u5BF9\u8BDD\uFF0C\u5982\u9700\u542F\u7528\u8BB0\u5FC6\u8BF7\u65B0\u5EFA\u5BF9\u8BDD",children:[(0,Xe.jsx)("span",{className:`plm-dsh-dot ${e.mode==="stateless"?"stateless":""}`,style:e.mode==="body"?{background:e.bodyColor||"#2563eb"}:void 0}),(0,Xe.jsx)("span",{children:n})]})}function Td({sessionId:i}){let{state:e}=lc(i),[t,n]=(0,dn.useState)(!1),s=(0,dn.useRef)(null);if((0,dn.useEffect)(()=>{!t||!i||qi(i).catch(()=>{})},[t,i]),e.mode!=="body")return null;let r=(e.lastRecall?.hitsCount||0)+(e.lastRecall?.factsCount||0);return r===0&&!t?null:(0,Xe.jsxs)(Xe.Fragment,{children:[(0,Xe.jsxs)("button",{ref:s,type:"button",className:"plm-dsh-header-pill",onClick:()=>{i&&qi(i).catch(()=>{}),n(a=>!a)},title:"\u67E5\u770B\u672C\u8F6E\u60F3\u8D77\u7684\u8BB0\u5FC6",children:[(0,Xe.jsx)("span",{className:"plm-dsh-dot",style:{background:e.bodyColor||"#2563eb"}}),(0,Xe.jsxs)("span",{children:["\u60F3\u8D77 ",r," \u6761\u8BB0\u5FC6"]})]}),t&&(0,Xe.jsxs)(Sd,{anchorEl:s.current,placement:"down-right",onClose:()=>n(!1),children:[(0,Xe.jsx)("div",{className:"plm-dsh-pop-head",children:(0,Xe.jsxs)("span",{style:{display:"inline-flex",alignItems:"center",gap:6},children:[(0,Xe.jsx)("span",{className:"plm-dsh-dot",style:{background:e.bodyColor||"#2563eb"}}),e.bodyName," \xB7 \u672C\u8F6E\u8BB0\u5FC6"]})}),(0,Xe.jsxs)("div",{className:"plm-dsh-recall-list",children:[(e.lastRecall?.facts||[]).map(a=>(0,Xe.jsxs)("div",{className:"plm-dsh-recall-card",children:[(0,Xe.jsxs)("div",{className:"plm-dsh-recall-path",children:["\u4E8B\u5B9E \xB7 ",a.subject," \xB7 ",a.predicate]}),(0,Xe.jsx)("div",{className:"plm-dsh-recall-snippet",children:a.object})]},a.id)),(e.lastRecall?.results||[]).map((a,o)=>(0,Xe.jsxs)("div",{className:"plm-dsh-recall-card",children:[(0,Xe.jsxs)("div",{className:"plm-dsh-recall-path",children:[a.path," (L",a.lineStart,"-",a.lineEnd,")"]}),(0,Xe.jsx)("div",{className:"plm-dsh-recall-snippet",children:String(a.snippet||"").slice(0,110)})]},`${a.path}:${a.lineStart}:${o}`))]})]})]})}var Ad=`/* Palimpsest \xB7 \u745E\u58EB\u73B0\u4EE3\u4E3B\u4E49\u6781\u7B80\u6392\u7248\u7CFB\u7EDF\uFF08\u514B\u5236\u7559\u767D\u3001\u53BB\u6846\u5316\u8272\u9762\u5C42\u7EA7\u30018px \u7A7A\u95F4\u7F51\u683C\u3001\u96F6 AI \u7D2B\uFF09 */

.plm-root,
.plm-modal-backdrop,
.plm-dsh-popover {
  --plm-bg: var(--dsw-alias-bg-base, #ffffff);
  --plm-surface: var(--dsw-alias-bg-subtle, #f6f7f8);
  --plm-canvas: var(--dsw-alias-bg-subtle, #fafbfc);
  --plm-dot: rgba(15, 23, 42, 0.14);
  --plm-group-tint: rgba(15, 23, 42, 0.022);
  --plm-group-stroke: rgba(15, 23, 42, 0.13);
  --plm-core-plate-fill: rgba(37, 99, 235, 0.055);
  --plm-core-plate-stroke: rgba(37, 99, 235, 0.24);
  --plm-ground-shadow: rgba(15, 23, 42, 0.12);
  --plm-node-ext: #334155;
  --plm-node-ext-hi: #64748b;
  --plm-node-core-hi: #60a5fa;
  --plm-node-skill: #d97706;
  --plm-node-skill-hi: #fbbf24;
  --plm-node-ring: rgba(255, 255, 255, 0.85);
  --plm-elevated: var(--dsw-alias-bg-elevated, #ffffff);
  --plm-hover: var(--dsw-alias-interactive-bg-hover, rgba(15, 23, 42, 0.045));
  --plm-hairline: var(--dsw-alias-border-l2, rgba(15, 23, 42, 0.075));
  --plm-border: var(--dsw-alias-border-l2, rgba(15, 23, 42, 0.1));
  --plm-border-strong: var(--dsw-alias-border-l3, rgba(15, 23, 42, 0.18));

  --plm-fg: var(--dsw-alias-label-primary, #111318);
  --plm-fg-2: var(--dsw-alias-label-secondary, #5a6070);
  --plm-fg-3: var(--dsw-alias-label-tertiary, #9096a5);

  --plm-primary: var(--dsw-alias-state-business-primary, #2563eb);
  --plm-primary-soft: rgba(37, 99, 235, 0.08);
  --plm-success: #15803d;
  --plm-success-soft: rgba(22, 163, 74, 0.09);
  --plm-warning: #b45309;
  --plm-warning-soft: rgba(217, 119, 6, 0.1);
  --plm-danger: #c81e1e;
  --plm-danger-soft: rgba(220, 38, 38, 0.07);

  --plm-heat-0: rgba(15, 23, 42, 0.06);
  --plm-heat-1: rgba(37, 99, 235, 0.24);
  --plm-heat-2: rgba(37, 99, 235, 0.46);
  --plm-heat-3: rgba(37, 99, 235, 0.72);
  --plm-heat-4: rgba(29, 78, 216, 0.96);

  --plm-diff-add-bg: rgba(22, 163, 74, 0.09);
  --plm-diff-add-fg: #166534;
  --plm-diff-del-bg: rgba(220, 38, 38, 0.08);
  --plm-diff-del-fg: #991b1b;

  --plm-mono: "SF Mono", ui-monospace, Menlo, Monaco, Consolas, monospace;
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Helvetica Neue", sans-serif;
  color: var(--plm-fg);
  font-size: 13.5px;
  line-height: 1.65;
  -webkit-font-smoothing: antialiased;
}

body[data-ds-dark-theme] .plm-root,
body[data-ds-dark-theme] .plm-modal-backdrop,
body[data-ds-dark-theme] .plm-dsh-popover,
:root[data-theme="dark"] .plm-root,
:root[data-theme="dark"] .plm-modal-backdrop,
:root[data-theme="dark"] .plm-dsh-popover {
  --plm-bg: var(--dsw-alias-bg-base, #141518);
  --plm-surface: var(--dsw-alias-bg-subtle, #1b1c20);
  --plm-canvas: #111216;
  --plm-dot: rgba(255, 255, 255, 0.12);
  --plm-group-tint: rgba(255, 255, 255, 0.024);
  --plm-group-stroke: rgba(255, 255, 255, 0.14);
  --plm-core-plate-fill: rgba(96, 165, 250, 0.08);
  --plm-core-plate-stroke: rgba(96, 165, 250, 0.34);
  --plm-ground-shadow: rgba(0, 0, 0, 0.45);
  --plm-node-ext: #d4d8e2;
  --plm-node-ext-hi: #ffffff;
  --plm-node-core-hi: #93c5fd;
  --plm-node-skill: #f59e0b;
  --plm-node-skill-hi: #fde68a;
  --plm-node-ring: rgba(255, 255, 255, 0.42);
  --plm-elevated: var(--dsw-alias-bg-elevated, #202227);
  --plm-hover: var(--dsw-alias-interactive-bg-hover, rgba(255, 255, 255, 0.06));
  --plm-hairline: var(--dsw-alias-border-l2, rgba(255, 255, 255, 0.08));
  --plm-border: var(--dsw-alias-border-l2, rgba(255, 255, 255, 0.11));
  --plm-border-strong: var(--dsw-alias-border-l3, rgba(255, 255, 255, 0.18));

  --plm-fg: var(--dsw-alias-label-primary, #eef0f4);
  --plm-fg-2: var(--dsw-alias-label-secondary, #9ea4b2);
  --plm-fg-3: var(--dsw-alias-label-tertiary, #686e7d);

  --plm-primary: var(--dsw-alias-state-business-primary, #60a5fa);
  --plm-primary-soft: rgba(96, 165, 250, 0.14);
  --plm-success: #4ade80;
  --plm-danger: #f87171;
  --plm-danger-soft: rgba(248, 113, 113, 0.11);

  --plm-heat-0: rgba(255, 255, 255, 0.07);
  --plm-diff-add-bg: rgba(34, 197, 94, 0.12);
  --plm-diff-add-fg: #86efac;
  --plm-diff-del-bg: rgba(239, 68, 68, 0.12);
  --plm-diff-del-fg: #fca5a5;
}

.plm-root {
  height: 100%;
  width: 100%;
  display: flex;
  flex-direction: column;
  background: var(--plm-bg);
  padding-top: var(--dsh-frame-top-clearance, 0px);
  box-sizing: border-box;
  overflow: hidden;
  position: relative;
}

.plm-root *,
.plm-modal-backdrop *,
.plm-dsh-popover * {
  box-sizing: border-box;
}

/* === 1. \u5355\u5C42\u514B\u5236\u9875\u5934 + \u65E0\u6846\u4E0B\u5212\u7EBF\u4E3B\u5BFC\u822A === */
.plm-page-header {
  padding: 28px 36px 0;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.plm-page-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24px;
  flex-wrap: wrap;
}

.plm-identity {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.plm-body-switcher {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 2px 8px 2px 0;
  margin-left: -2px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--plm-fg);
  cursor: pointer;
  text-align: left;
  font-family: inherit;
  transition: background 120ms ease;
}

.plm-body-switcher:hover {
  background: var(--plm-hover);
  padding-left: 8px;
  margin-left: -8px;
}

.plm-page-title {
  font-size: 24px;
  font-weight: 650;
  letter-spacing: -0.028em;
  line-height: 1.2;
  margin: 0;
}

.plm-switcher-caret {
  color: var(--plm-fg-3);
  transition: transform 140ms ease, color 120ms ease;
  flex-shrink: 0;
}

.plm-body-switcher:hover .plm-switcher-caret {
  color: var(--plm-fg-2);
}

.plm-page-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12.5px;
  color: var(--plm-fg-3);
  font-variant-numeric: tabular-nums;
  flex-wrap: wrap;
}

.plm-page-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-top: 2px;
  flex-shrink: 0;
}

/* \u65E0\u6846\u4E0B\u5212\u7EBF Tab \u680F */
.plm-tabs {
  display: flex;
  align-items: center;
  gap: 24px;
  border-bottom: 1px solid var(--plm-hairline);
}

.plm-tab {
  position: relative;
  border: none;
  background: transparent;
  padding: 0 0 11px;
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 500;
  color: var(--plm-fg-3);
  cursor: pointer;
  transition: color 120ms ease;
  white-space: nowrap;
}

.plm-tab:hover {
  color: var(--plm-fg);
}

.plm-tab.active {
  color: var(--plm-fg);
  font-weight: 600;
}

.plm-tab.active::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 2px;
  background: var(--plm-fg);
  border-radius: 2px;
}

/* === 2. \u514B\u5236\u6309\u94AE\u4F53\u7CFB\uFF08\u9ED8\u8BA4\u65E0\u6846\uFF0C\u4E3B\u64CD\u4F5C\u552F\u4E00\u9AD8\u5BF9\u6BD4\uFF09 === */
.plm-btn {
  border: none;
  background: transparent;
  color: var(--plm-fg-2);
  border-radius: 8px;
  padding: 7px 12px;
  font-family: inherit;
  font-size: 13px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  cursor: pointer;
  white-space: nowrap;
  transition: background 120ms ease, color 120ms ease, opacity 120ms ease;
}

.plm-btn:hover:not(:disabled) {
  background: var(--plm-hover);
  color: var(--plm-fg);
}

.plm-btn:disabled {
  opacity: 0.38;
  cursor: not-allowed;
}

.plm-btn-subtle {
  background: var(--plm-surface);
  color: var(--plm-fg);
}

.plm-btn-subtle:hover:not(:disabled) {
  background: var(--plm-hover);
}

.plm-btn-primary {
  background: var(--plm-fg);
  color: var(--plm-bg);
  padding: 7px 15px;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.14);
}

.plm-btn-primary:hover:not(:disabled) {
  background: var(--plm-fg);
  color: var(--plm-bg);
  opacity: 0.86;
}

.plm-btn-danger {
  color: var(--plm-danger);
  background: transparent;
}

.plm-btn-danger:hover:not(:disabled) {
  background: var(--plm-danger-soft);
  color: var(--plm-danger);
}

.plm-btn-danger-solid {
  background: var(--plm-danger);
  color: #ffffff;
  padding: 7px 15px;
}

.plm-btn-danger-solid:hover:not(:disabled) {
  background: var(--plm-danger);
  color: #ffffff;
  opacity: 0.9;
}

.plm-btn-sm {
  padding: 4px 9px;
  font-size: 12px;
  border-radius: 6px;
}

.plm-badge-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--plm-primary);
  display: inline-block;
}

/* === 3. \u8F93\u5165\u63A7\u4EF6\uFF08\u8272\u9762\u4F18\u5148\uFF0C\u805A\u7126\u663E\u8272\uFF09 === */
.plm-input,
.plm-textarea,
.plm-select {
  width: 100%;
  background: var(--plm-surface);
  color: var(--plm-fg);
  border: 1px solid transparent;
  border-radius: 9px;
  padding: 9px 12px;
  font-family: inherit;
  font-size: 13.2px;
  line-height: 1.5;
  outline: none;
  transition: background 120ms ease, border-color 120ms ease;
}

.plm-input:focus,
.plm-textarea:focus,
.plm-select:focus {
  background: var(--plm-bg);
  border-color: var(--plm-border-strong);
}

.plm-input::placeholder,
.plm-textarea::placeholder {
  color: var(--plm-fg-3);
}

.plm-textarea {
  font-family: inherit;
  resize: vertical;
  line-height: 1.65;
}

.plm-textarea-mono {
  font-family: var(--plm-mono);
  font-size: 12.6px;
  line-height: 1.68;
  background: var(--plm-bg);
}

/* === 4. \u4E3B\u5185\u5BB9\u5DE5\u4F5C\u533A\uFF0836px \u5BBD\u7559\u767D\uFF09 === */
.plm-stage {
  flex: 1;
  min-height: 0;
  padding: 24px 36px 28px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  overflow: hidden;
}

.plm-overview-grid {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(0, 1.08fr) minmax(0, 1fr);
  gap: 32px;
  overflow: hidden;
}

.plm-pane {
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* === 5. 2.5D \u53E0\u4E66\u7ACB\u4F53\u7A7A\u95F4\u56FE\u8C31 + \u7CBE\u5BC6\u5FAE\u52A8\u6548 + \u56FE\u5F62\u5316\u6BDB\u73BB\u7483\u6D6E\u5C42 === */
@keyframes plm-edge-flow {
  from { stroke-dashoffset: 32; }
  to { stroke-dashoffset: 0; }
}

@keyframes plm-node-ping {
  0% {
    transform: scale(1);
    opacity: 0.65;
  }
  100% {
    transform: scale(2.15);
    opacity: 0;
  }
}

@keyframes plm-core-float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-2.4px); }
}

.plm-graph-wrap {
  position: relative;
  flex: 1;
  min-height: 0;
  background-color: var(--plm-canvas);
  background-image: radial-gradient(var(--plm-dot) 1.2px, transparent 1.2px);
  background-size: 20px 20px;
  border-radius: 14px;
  box-shadow: inset 0 0 0 1px var(--plm-hairline);
  overflow: hidden;
  user-select: none;
  perspective: 1200px;
}

/* Three.js \u4E09\u6E32\u4E8C\u5E73\u9762\u5316\u7ACB\u4F53\u661F\u56FE & \u5B57\u7B26\u661F\u7403\u5BB9\u5668\uFF08\u7EAF\u54D1\u5149\u9ED1\u767D\u7070\u7EB8\u9762 + \u6781\u7EC6 20px \u70B9\u9635\uFF0C\u4E0E\u9690\u7EBF\u5185\u6838\u4E25\u4E1D\u5408\u7F1D\uFF09 */
.plm-space3d-wrap {
  position: relative;
  flex: 1;
  min-height: 0;
  border-radius: 14px;
  box-shadow: inset 0 0 0 1px var(--plm-hairline);
  overflow: hidden;
  user-select: none;
}

.plm-space3d-wrap.is-dark {
  background-color: #111215;
  background-image: radial-gradient(rgba(255, 255, 255, 0.085) 1px, transparent 1px);
  background-size: 20px 20px;
}

.plm-space3d-wrap.is-light {
  background-color: #f8f9fb;
  background-image: radial-gradient(rgba(15, 23, 42, 0.1) 1px, transparent 1px);
  background-size: 20px 20px;
}

.plm-space3d-canvas {
  width: 100%;
  height: 100%;
  display: block;
}

.plm-space3d-canvas canvas {
  display: block;
  width: 100% !important;
  height: 100% !important;
  outline: none;
}

.plm-3d-label-layer {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  z-index: 1;
}

.plm-3d-label {
  position: absolute;
  top: 0;
  left: 0;
  font-family: var(--plm-mono);
  font-size: 10.5px;
  line-height: 1;
  letter-spacing: 0.01em;
  color: var(--plm-fg-2);
  white-space: nowrap;
  padding: 2px 6px;
  border-radius: 4px;
  background: color-mix(in srgb, var(--plm-bg) 56%, transparent);
  opacity: 0;
  will-change: transform, opacity;
  transition: color 140ms ease, background 140ms ease;
}

.plm-3d-label.is-core {
  color: var(--plm-fg);
  font-weight: 500;
}

.plm-3d-label.is-active {
  color: var(--plm-primary);
  font-weight: 600;
  background: color-mix(in srgb, var(--plm-elevated) 86%, transparent);
}

.plm-3d-group-tag {
  position: absolute;
  top: 0;
  left: 0;
  font-family: var(--plm-mono);
  font-size: 9.8px;
  font-weight: 600;
  letter-spacing: 0.11em;
  color: var(--plm-fg-3);
  white-space: nowrap;
  opacity: 0;
  will-change: transform, opacity;
}

/* \u745E\u58EB\u6D77\u62A5\u56DB\u89D2\u6781\u7EC6\u5341\u5B57\u5957\u51C6\u6807 */
.plm-reg-mark {
  position: absolute;
  font-family: var(--plm-mono);
  font-size: 11px;
  line-height: 1;
  color: var(--plm-fg-3);
  opacity: 0.35;
  pointer-events: none;
  z-index: 2;
}
.plm-reg-mark.is-tl { top: 8px; left: 8px; }
.plm-reg-mark.is-tr { top: 8px; right: 8px; }
.plm-reg-mark.is-bl { bottom: 8px; left: 8px; }
.plm-reg-mark.is-br { bottom: 8px; right: 8px; }

/* \u53F3\u4E0A\u89D2\u5B9E\u65F6\u7A7A\u95F4\u89D2\u5EA6\u5FAE\u8BFB\u6570 */
.plm-angle-hud {
  position: absolute;
  top: 14px;
  right: 22px;
  font-family: var(--plm-mono);
  font-size: 10.5px;
  letter-spacing: 0.05em;
  color: var(--plm-fg-3);
  font-variant-numeric: tabular-nums;
  pointer-events: none;
  z-index: 2;
}

/* \u7279\u5199\u5B57\u7B26\u661F\u7403\u5E95\u90E8\u6781\u7B80\u745E\u58EB\u89C4\u683C\u680F */
.plm-planet-bar {
  position: absolute;
  left: 16px;
  right: 60px;
  bottom: 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 10px 14px;
  border-radius: 11px;
  background: color-mix(in srgb, var(--plm-elevated) 88%, transparent);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.09), inset 0 0 0 1px var(--plm-hairline);
  z-index: 3;
}

.plm-graph-stage {
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1);
  will-change: transform;
}

.plm-graph-svg {
  width: 100%;
  height: 100%;
  display: block;
  cursor: grab;
}

.plm-graph-svg:active {
  cursor: grabbing;
}

.plm-edge-pulse {
  stroke-dasharray: 5 11;
  animation: plm-edge-flow 1.35s linear infinite;
}

.plm-node-ping-ring {
  transform-box: fill-box;
  transform-origin: center;
  animation: plm-node-ping 1.8s cubic-bezier(0.22, 1, 0.36, 1) infinite;
}

.plm-core-bob {
  animation: plm-core-float 4.8s ease-in-out infinite;
}

@media (prefers-reduced-motion: reduce) {
  .plm-edge-pulse,
  .plm-node-ping-ring,
  .plm-core-bob {
    animation: none;
  }
  .plm-graph-stage {
    transition: none;
  }
}

/* \u5DE6\u4E0A\u89D2\u6781\u7B80\u67B6\u6784\u72B6\u6001\u5FAE\u6761\uFF08\u5168\u90E8\u4E3A\u771F\u5B9E\u5B9E\u65F6\u6307\u6807\uFF09 */
.plm-arch-hud {
  position: absolute;
  top: 12px;
  left: 14px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 4px 10px;
  border-radius: 99px;
  background: color-mix(in srgb, var(--plm-elevated) 78%, transparent);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  box-shadow: inset 0 0 0 1px var(--plm-hairline);
  font-family: var(--plm-mono);
  font-size: 11px;
  color: var(--plm-fg-3);
  font-variant-numeric: tabular-nums;
  pointer-events: none;
  z-index: 2;
}

.plm-arch-hud-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--plm-primary);
}

.plm-arch-hud-tag {
  color: var(--plm-fg-2);
  font-weight: 500;
}

.plm-legend-glass {
  position: absolute;
  left: 14px;
  bottom: 14px;
  background: color-mix(in srgb, var(--plm-elevated) 86%, transparent);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.08), inset 0 0 0 1px var(--plm-hairline);
  border-radius: 11px;
  padding: 10px 14px;
  display: grid;
  grid-template-columns: repeat(3, auto);
  gap: 18px;
  font-size: 11px;
  line-height: 1.45;
  color: var(--plm-fg-2);
  z-index: 2;
}

.plm-legend-col {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.plm-legend-head {
  font-size: 10px;
  font-weight: 500;
  color: var(--plm-fg-3);
  letter-spacing: 0.04em;
  margin-bottom: 1px;
}

.plm-legend-item {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-variant-numeric: tabular-nums;
}

.plm-zoom-stack {
  position: absolute;
  right: 14px;
  bottom: 14px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 3px;
  border-radius: 10px;
  background: color-mix(in srgb, var(--plm-elevated) 88%, transparent);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.08), inset 0 0 0 1px var(--plm-hairline);
  z-index: 2;
}

.plm-zoom-btn {
  min-width: 30px;
  height: 28px;
  padding: 0 5px;
  border: none;
  border-radius: 7px;
  background: transparent;
  color: var(--plm-fg-2);
  cursor: pointer;
  font-size: 14px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background 110ms ease, color 110ms ease;
}

.plm-zoom-btn:hover {
  background: var(--plm-hover);
  color: var(--plm-fg);
}

.plm-zoom-btn.is-mode {
  font-family: var(--plm-mono);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--plm-primary);
  background: var(--plm-primary-soft);
  margin-bottom: 2px;
}

.plm-zoom-btn.is-mode:hover {
  background: var(--plm-primary-soft);
  opacity: 0.88;
}

.plm-tooltip {
  position: absolute;
  top: 44px;
  left: 14px;
  max-width: 290px;
  background: color-mix(in srgb, var(--plm-elevated) 95%, transparent);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-radius: 11px;
  padding: 10px 13px;
  font-size: 12px;
  pointer-events: none;
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.14), inset 0 0 0 1px var(--plm-hairline);
  z-index: 3;
}

/* === 6. \u6F14\u5316\u70ED\u529B\u56FE\uFF08\u542B Mon/Wed/Fri \u661F\u671F\u8F74 + 5 \u7EA7\u8272\u9636\uFF09 + \u53CC\u5708\u65F6\u95F4\u7EBF + \u624B\u98CE\u7434\u65E0\u6846 Diff === */
.plm-history-root {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 18px;
  overflow: hidden;
}

.plm-section-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.plm-section-title {
  font-size: 14.5px;
  font-weight: 600;
  letter-spacing: -0.015em;
  color: var(--plm-fg);
}

.plm-section-meta {
  font-size: 12px;
  color: var(--plm-fg-3);
  font-variant-numeric: tabular-nums;
}

.plm-heatmap-section {
  flex-shrink: 0;
}

.plm-heatmap-grid {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  overflow-x: auto;
  padding-bottom: 2px;
}

.plm-heatmap-days {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding-top: 17px;
  flex-shrink: 0;
}

.plm-heatmap-day-label {
  height: 11px;
  line-height: 11px;
  font-size: 10px;
  color: var(--plm-fg-3);
  font-family: var(--plm-mono);
  text-align: right;
  width: 24px;
}

.plm-heatmap-cell {
  width: 11px;
  height: 11px;
  border-radius: 2.5px;
  background: var(--plm-heat-0);
}
.plm-heatmap-cell.l1 { background: var(--plm-heat-1); }
.plm-heatmap-cell.l2 { background: var(--plm-heat-2); }
.plm-heatmap-cell.l3 { background: var(--plm-heat-3); }
.plm-heatmap-cell.l4 { background: var(--plm-heat-4); }

.plm-heatmap-foot {
  margin-top: 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 11.5px;
  color: var(--plm-fg-3);
  font-variant-numeric: tabular-nums;
}

.plm-heatmap-scale {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.plm-history-split {
  flex: 1;
  min-height: 0;
  display: flex;
  gap: 18px;
  border-top: 1px solid var(--plm-hairline);
  padding-top: 16px;
  overflow: hidden;
}

.plm-commits {
  width: 204px;
  flex-shrink: 0;
  overflow-y: auto;
  padding-right: 10px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.plm-commit-row {
  position: relative;
  width: 100%;
  border: none;
  background: transparent;
  color: var(--plm-fg-2);
  border-radius: 8px;
  padding: 9px 10px 9px 28px;
  text-align: left;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex-shrink: 0;
  transition: background 110ms ease, color 110ms ease;
}

.plm-commit-row::before {
  content: "";
  position: absolute;
  left: 13px;
  top: 0;
  bottom: 0;
  width: 1px;
  background: var(--plm-hairline);
}

.plm-commit-row:first-child::before {
  top: 17px;
}

.plm-commit-row:last-child::before {
  bottom: calc(100% - 17px);
}

.plm-commit-row:only-child::before {
  display: none;
}

.plm-commit-row::after {
  content: "";
  position: absolute;
  left: 10px;
  top: 14px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--plm-border-strong);
  transition: background 140ms ease, box-shadow 140ms ease, transform 140ms ease;
}

.plm-commit-row:hover {
  background: var(--plm-hover);
  color: var(--plm-fg);
}

.plm-commit-row.active {
  background: var(--plm-surface);
  color: var(--plm-fg);
}

/* \u539F\u7248\u7EA7\u53CC\u5708\u9776\u5FC3\u9009\u4E2D\u6307\u793A\u70B9\uFF08\u5916\u73AF + \u9542\u7A7A\u5708 + \u5B9E\u5FC3\u5706\u5FC3\uFF09 */
.plm-commit-row.active::after {
  background: var(--plm-primary);
  box-shadow: 0 0 0 2.5px var(--plm-surface), 0 0 0 4px var(--plm-primary);
  transform: scale(0.95);
}

.plm-copy-hash-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  border: none;
  background: transparent;
  color: var(--plm-fg-3);
  font-family: var(--plm-mono);
  font-size: 11.2px;
  padding: 2px 6px;
  border-radius: 6px;
  cursor: pointer;
  flex-shrink: 0;
  transition: background 110ms ease, color 110ms ease;
}

.plm-copy-hash-btn:hover {
  background: var(--plm-hover);
  color: var(--plm-fg);
}

.plm-diff-pane {
  flex: 1;
  min-width: 0;
  min-height: 0;
  overflow-y: auto;
  padding-left: 20px;
  border-left: 1px solid var(--plm-hairline);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.plm-diff-meta {
  flex-shrink: 0;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--plm-hairline);
}

/* \u5173\u952E\u4FEE\u590D\uFF1Aflex-shrink: 0 \u5F7B\u5E95\u675C\u7EDD\u5B50\u9879\u88AB\u7EB5\u5411\u538B\u7F29\u906E\u6321\u6587\u5B57 */
.plm-diff-item {
  flex-shrink: 0;
  border-radius: 10px;
  background: var(--plm-surface);
  overflow: hidden;
}

.plm-diff-item-head {
  width: 100%;
  border: none;
  background: transparent;
  color: var(--plm-fg);
  padding: 9px 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  cursor: pointer;
  font-family: inherit;
  text-align: left;
  transition: background 110ms ease;
}

.plm-diff-item-head:hover {
  background: var(--plm-hover);
}

.plm-diff-path {
  font-family: var(--plm-mono);
  font-size: 12px;
  font-weight: 500;
  color: var(--plm-fg);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.plm-diff-body {
  border-top: 1px solid var(--plm-hairline);
  background: var(--plm-bg);
  padding: 4px 0;
}

.plm-diff-line {
  display: flex;
  font-family: var(--plm-mono);
  font-size: 11.5px;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
  padding-right: 12px;
}
.plm-diff-line.add { background: var(--plm-diff-add-bg); color: var(--plm-diff-add-fg); }
.plm-diff-line.del { background: var(--plm-diff-del-bg); color: var(--plm-diff-del-fg); }
.plm-diff-line.hunk { color: var(--plm-fg-3); padding: 3px 12px; font-size: 11px; }

.plm-ln {
  width: 30px;
  flex-shrink: 0;
  text-align: right;
  padding-right: 6px;
  color: var(--plm-fg-3);
  user-select: none;
}

/* === 7. \u8BB0\u5FC6\u6587\u4EF6\u89C6\u56FE\uFF08\u6781\u7B80\u5DE6\u53F3\u5206\u680F\uFF09 === */
.plm-files-layout {
  flex: 1;
  min-height: 0;
  display: flex;
  gap: 28px;
  overflow: hidden;
}

.plm-files-sidebar {
  width: 248px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 0;
  overflow: hidden;
}

.plm-file-list {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.plm-file-row {
  width: 100%;
  border: none;
  border-radius: 9px;
  padding: 9px 11px;
  background: transparent;
  color: var(--plm-fg-2);
  text-align: left;
  cursor: pointer;
  flex-shrink: 0;
  transition: background 110ms ease, color 110ms ease;
}

.plm-file-row:hover {
  background: var(--plm-hover);
  color: var(--plm-fg);
}

.plm-file-row.active {
  background: var(--plm-surface);
  color: var(--plm-fg);
}

.plm-file-reader {
  flex: 1;
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  border-left: 1px solid var(--plm-hairline);
  padding-left: 28px;
  overflow: hidden;
}

.plm-file-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--plm-hairline);
  flex-shrink: 0;
}

/* \u8212\u9002 Markdown \u9605\u8BFB\u6392\u7248 */
.plm-md-preview {
  flex: 1;
  overflow-y: auto;
  padding: 20px 8px 40px 0;
  max-width: 720px;
  color: var(--plm-fg);
  font-size: 14px;
  line-height: 1.78;
}
.plm-md-preview h1 {
  font-size: 20px;
  font-weight: 650;
  letter-spacing: -0.025em;
  margin: 0 0 16px;
}
.plm-md-preview h2 {
  font-size: 15.5px;
  font-weight: 600;
  margin: 24px 0 8px;
}
.plm-md-preview h3 {
  font-size: 14px;
  font-weight: 600;
  margin: 18px 0 6px;
  color: var(--plm-fg-2);
}
.plm-md-preview p {
  margin: 0 0 12px;
}
.plm-md-preview ul,
.plm-md-preview ol {
  margin: 6px 0 14px;
  padding-left: 20px;
}
.plm-md-preview li {
  margin: 5px 0;
}
.plm-md-preview code {
  font-family: var(--plm-mono);
  font-size: 12.2px;
  background: var(--plm-surface);
  padding: 1px 6px;
  border-radius: 5px;
}
.plm-md-preview pre {
  font-family: var(--plm-mono);
  font-size: 12.2px;
  line-height: 1.6;
  background: var(--plm-surface);
  border-radius: 10px;
  padding: 14px 16px;
  overflow-x: auto;
  margin: 12px 0 16px;
}
.plm-md-preview pre code {
  background: none;
  padding: 0;
}
.plm-md-preview blockquote {
  margin: 12px 0;
  padding: 4px 16px;
  border-left: 2px solid var(--plm-border-strong);
  color: var(--plm-fg-2);
}
.plm-fm-box {
  font-family: var(--plm-mono);
  font-size: 11.5px;
  color: var(--plm-fg-3);
  background: var(--plm-surface);
  border-radius: 8px;
  padding: 10px 14px;
  margin-bottom: 20px;
  white-space: pre-wrap;
}

/* \u6838\u5FC3\u5757\u5BB9\u91CF\u6761 */
.plm-cap-bar {
  height: 2px;
  width: 100%;
  border-radius: 99px;
  background: var(--plm-hairline);
  margin-top: 6px;
  overflow: hidden;
}
.plm-cap-fill {
  height: 100%;
  border-radius: 99px;
  background: var(--plm-fg-3);
  transition: width 180ms ease;
}
.plm-cap-fill.warn { background: var(--plm-warning); }
.plm-cap-fill.over { background: var(--plm-danger); }

/* === 8. \u7EB8\u9762\u9605\u8BFB\u5BB9\u5668\uFF08\u5173\u952E\u4E8B\u5B9E / \u641C\u7D22\uFF09 === */
.plm-reading-col {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  max-width: 840px;
  width: 100%;
  padding-right: 12px;
}

.plm-rule-list {
  display: flex;
  flex-direction: column;
}

.plm-rule-item {
  padding: 16px 0;
  border-bottom: 1px solid var(--plm-hairline);
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.plm-rule-item:last-child {
  border-bottom: none;
}

/* \u8F7B\u6807\u7B7E\uFF08\u65E0\u8FB9\u6846\u3001\u7EAF\u8272\u9762\uFF09 */
.plm-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 500;
  padding: 1px 7px;
  border-radius: 99px;
  background: var(--plm-surface);
  color: var(--plm-fg-2);
}
.plm-pill-ok { background: var(--plm-success-soft); color: var(--plm-success); }
.plm-pill-info { background: var(--plm-primary-soft); color: var(--plm-primary); }

/* === 9. \u745E\u58EB\u7A7A\u6001\u5F15\u5BFC === */
.plm-empty-hero {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  max-width: 500px;
  margin: 0 auto;
  padding: 40px 24px;
}
.plm-empty-hero h2 {
  font-size: 22px;
  font-weight: 650;
  letter-spacing: -0.025em;
  margin: 0 0 10px;
}
.plm-empty-hero p {
  font-size: 13.5px;
  color: var(--plm-fg-2);
  line-height: 1.75;
  margin: 0 0 24px;
}

/* === 10. \u8F7B\u91CF\u53F3\u4E0B\u89D2\u6D6E\u52A8 Toast === */
.plm-toast {
  position: fixed;
  right: 28px;
  bottom: 24px;
  z-index: 1200;
  max-width: 420px;
  padding: 10px 16px;
  border-radius: 10px;
  background: var(--plm-fg);
  color: var(--plm-bg);
  font-size: 12.8px;
  line-height: 1.5;
  display: flex;
  align-items: center;
  gap: 12px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.18);
}
.plm-toast.is-error {
  background: var(--plm-danger);
  color: #ffffff;
}
.plm-toast-close {
  border: none;
  background: transparent;
  color: inherit;
  opacity: 0.72;
  cursor: pointer;
  font-size: 12px;
  padding: 0 2px;
  flex-shrink: 0;
}
.plm-toast-close:hover {
  opacity: 1;
}

/* === 11. \u6781\u7B80\u6A21\u6001\u5F39\u7A97\uFF08\u5BBD\u88D5\u7559\u767D\u3001\u65E0\u6846\u5206 Tab\uFF09 === */
.plm-modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.36);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
  padding: 24px;
}

.plm-modal {
  width: 100%;
  max-width: 620px;
  max-height: 84vh;
  background: var(--plm-elevated);
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.22);
}

.plm-modal-wide {
  max-width: 820px;
  max-height: 86vh;
}

.plm-modal-head {
  padding: 22px 28px 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
  flex-shrink: 0;
}

.plm-modal-head-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.plm-modal-title {
  font-size: 17px;
  font-weight: 650;
  letter-spacing: -0.02em;
}

.plm-modal-body {
  padding: 22px 28px 28px;
  overflow-y: auto;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.plm-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.plm-field-label {
  font-size: 12.5px;
  font-weight: 500;
  color: var(--plm-fg-2);
}

.plm-field-hint {
  font-size: 12px;
  color: var(--plm-fg-3);
  line-height: 1.6;
}

.plm-danger-box {
  background: var(--plm-danger-soft);
  border-radius: 12px;
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* \u5BFC\u5165\u5411\u5BFC\u4E13\u7528\uFF08\u53BB\u6846\u5316\u3001\u6E05\u6B65\u9AA4\uFF09 */
.plm-steps {
  display: inline-flex;
  align-items: center;
  gap: 18px;
}
.plm-step-item {
  font-size: 12.5px;
  color: var(--plm-fg-3);
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.plm-step-item.active {
  color: var(--plm-fg);
  font-weight: 600;
}
.plm-step-item.done {
  color: var(--plm-fg-2);
}
.plm-step-num {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--plm-surface);
  color: var(--plm-fg-3);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.plm-step-item.active .plm-step-num {
  background: var(--plm-fg);
  color: var(--plm-bg);
}
.plm-step-item.done .plm-step-num {
  background: var(--plm-success-soft);
  color: var(--plm-success);
}

.plm-dropzone {
  min-height: 168px;
  border: 1.5px dashed var(--plm-border-strong);
  border-radius: 14px;
  background: var(--plm-surface);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 28px;
  cursor: pointer;
  transition: border-color 140ms ease, background 140ms ease;
}
.plm-dropzone:hover {
  border-color: var(--plm-fg-2);
  background: var(--plm-hover);
}

.plm-surface-block {
  background: var(--plm-surface);
  border-radius: 12px;
  padding: 16px 18px;
}

.plm-import-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
  gap: 18px;
  flex: 1;
  min-height: 300px;
  max-height: 420px;
  overflow: hidden;
}
.plm-import-list {
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding-right: 6px;
}
.plm-import-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 9px 10px;
  border-radius: 9px;
  cursor: pointer;
  flex-shrink: 0;
  transition: background 110ms ease;
}
.plm-import-row:hover {
  background: var(--plm-hover);
}
.plm-import-row.active {
  background: var(--plm-surface);
}
.plm-import-preview {
  overflow-y: auto;
  border-radius: 12px;
  padding: 16px;
  background: var(--plm-surface);
}
.plm-preview-msg {
  padding: 10px 12px;
  border-radius: 9px;
  background: var(--plm-elevated);
}
.plm-preview-msg.system {
  background: transparent;
  color: var(--plm-fg-3);
  text-align: center;
  padding: 4px 0;
}

.plm-progress-track {
  width: 100%;
  height: 4px;
  border-radius: 99px;
  background: var(--plm-hairline);
  overflow: hidden;
}
.plm-progress-fill {
  height: 100%;
  border-radius: 99px;
  background: var(--plm-fg);
  transition: width 260ms ease;
}

/* === 12. DeepSeek Harness \u4FA7\u8FB9\u680F\u539F\u751F\u5BF9\u9F50\u5BFC\u5165\u6309\u94AE === */
.plm-dsh-sidebar-action {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  height: 32px;
  padding: 0 10px;
  border-radius: 8px;
  border: none;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #5a6070);
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", sans-serif;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  text-align: left;
  white-space: nowrap;
  transition: background 120ms ease, color 120ms ease;
}
.plm-dsh-sidebar-action:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.05));
  color: var(--dsw-alias-label-primary, #111318);
}

/* === 13. DeepSeek Harness \u5BF9\u8BDD\u754C\u9762\u539F\u751F\u63D2\u69FD\uFF08Portal \u6D6E\u5C42 + \u4E2D\u6027\u6781\u7B80\u80F6\u56CA\uFF09 === */
.plm-dsh-trigger {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 28px;
  padding: 0 9px;
  border-radius: 7px;
  border: none;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #5a6070);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: background 120ms ease, color 120ms ease;
}
.plm-dsh-trigger:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.05));
  color: var(--dsw-alias-label-primary, #17191f);
}
.plm-dsh-trigger.is-stateless {
  color: var(--dsw-alias-label-tertiary, #8c92a2);
}
.plm-dsh-trigger-hero {
  height: 26px;
  font-size: 13px;
}

.plm-dsh-header-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 26px;
  padding: 0 10px;
  border-radius: 99px;
  border: none;
  background: var(--dsw-alias-bg-subtle, rgba(15, 23, 42, 0.045));
  color: var(--dsw-alias-label-primary, #17191f);
  font-family: inherit;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: background 120ms ease;
}
.plm-dsh-header-pill:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.07));
}
.plm-dsh-pill-count {
  font-size: 11px;
  padding: 0 5px;
  border-radius: 99px;
  background: var(--dsw-alias-border-l2, rgba(15, 23, 42, 0.08));
  color: var(--dsw-alias-label-secondary, #5a6070);
  font-variant-numeric: tabular-nums;
}

.plm-dsh-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
  background: #2563eb;
}
.plm-dsh-dot.stateless {
  background: transparent;
  border: 1.5px solid var(--dsw-alias-label-tertiary, #8c92a2);
}

.plm-dsh-popover {
  position: fixed;
  z-index: 9999;
  width: 272px;
  background: var(--dsw-alias-bg-elevated, #ffffff);
  color: var(--dsw-alias-label-primary, #17191f);
  border: 1px solid var(--dsw-alias-border-l2, rgba(15, 23, 42, 0.09));
  border-radius: 12px;
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.13);
  padding: 6px;
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", sans-serif;
  font-size: 12.5px;
  line-height: 1.45;
  box-sizing: border-box;
}
body[data-ds-dark-theme] .plm-dsh-popover,
:root[data-theme="dark"] .plm-dsh-popover {
  background: var(--dsw-alias-bg-elevated, #212227);
  color: var(--dsw-alias-label-primary, #eceef2);
  border-color: var(--dsw-alias-border-l2, rgba(255, 255, 255, 0.1));
  box-shadow: 0 16px 38px rgba(0, 0, 0, 0.48);
}

.plm-dsh-pop-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 5px 8px 6px;
  font-weight: 600;
  font-size: 12.5px;
}
.plm-dsh-pop-sub {
  font-weight: 400;
  font-size: 11px;
  color: var(--dsw-alias-label-tertiary, #8c92a2);
}
.plm-dsh-pop-section {
  font-size: 11px;
  color: var(--dsw-alias-label-tertiary, #8c92a2);
  padding: 4px 8px 3px;
}
.plm-dsh-pop-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
  max-height: 220px;
  overflow-y: auto;
}
.plm-dsh-pop-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 7px 9px;
  border-radius: 8px;
  border: none;
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
  font-family: inherit;
  transition: background 110ms ease;
}
.plm-dsh-pop-item:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(128, 134, 150, 0.1));
}
.plm-dsh-pop-item.active {
  background: var(--dsw-alias-bg-subtle, rgba(128, 134, 150, 0.12));
}
.plm-dsh-pop-item-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.plm-dsh-pop-item-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12.8px;
  font-weight: 500;
}
.plm-dsh-pop-item-desc {
  font-size: 11px;
  color: var(--dsw-alias-label-tertiary, #8c92a2);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.plm-dsh-mini-badge {
  font-size: 10px;
  padding: 0 5px;
  border-radius: 4px;
  background: var(--dsw-alias-border-l2, rgba(128, 134, 150, 0.14));
  color: var(--dsw-alias-label-secondary, #5a6070);
  font-weight: 500;
}
.plm-dsh-check {
  font-size: 12px;
  font-weight: 600;
  color: var(--dsw-alias-state-business-primary, #2563eb);
}
.plm-dsh-pop-divider {
  height: 1px;
  background: var(--dsw-alias-border-l2, rgba(128, 134, 150, 0.14));
  margin: 5px 6px;
}
.plm-dsh-pop-footer-btn {
  width: 100%;
  border: none;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #5a6070);
  text-align: left;
  padding: 7px 9px;
  border-radius: 7px;
  font-size: 12.2px;
  font-family: inherit;
  cursor: pointer;
}
.plm-dsh-pop-footer-btn:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(128, 134, 150, 0.1));
  color: var(--dsw-alias-label-primary, #17191f);
}

.plm-dsh-recall-empty {
  padding: 12px 8px;
  font-size: 12px;
  color: var(--dsw-alias-label-tertiary, #8c92a2);
  line-height: 1.55;
}
.plm-dsh-recall-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-height: 260px;
  overflow-y: auto;
  padding: 2px;
}
.plm-dsh-recall-card {
  padding: 8px 10px;
  border-radius: 8px;
  background: var(--dsw-alias-bg-subtle, rgba(128, 134, 150, 0.08));
}
.plm-dsh-recall-path {
  font-family: "SF Mono", ui-monospace, Menlo, monospace;
  font-size: 11px;
  font-weight: 600;
  color: var(--dsw-alias-label-secondary, #5a6070);
  margin-bottom: 3px;
}
.plm-dsh-recall-snippet {
  font-size: 11.8px;
  color: var(--dsw-alias-label-primary, #17191f);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.plm-dsh-readonly {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 26px;
  padding: 0 8px;
  border-radius: 7px;
  color: var(--dsw-alias-label-secondary, #5a6070);
  font-family: inherit;
  font-size: 12.2px;
  font-weight: 500;
  white-space: nowrap;
  user-select: none;
  cursor: default;
}
.plm-dsh-readonly.is-stateless {
  color: var(--dsw-alias-label-tertiary, #8c92a2);
}
.plm-dsh-pop-err {
  margin: 4px 6px 6px;
  padding: 6px 8px;
  border-radius: 7px;
  background: rgba(220, 38, 38, 0.1);
  color: #dc2626;
  font-size: 11.5px;
}

@media (max-width: 920px) {
  .plm-page-header {
    padding: 20px 20px 0;
  }
  .plm-stage {
    padding: 18px 20px 22px;
  }
  .plm-overview-grid {
    grid-template-columns: 1fr;
    overflow-y: auto;
  }
  .plm-import-grid {
    grid-template-columns: 1fr;
  }
}
`;var fi=require("react/jsx-runtime"),Cd="palimpsest-memory",cc="palimpsest",Rd={zh:{panel:"\u8BB0\u5FC6",title:"\u8BB0\u5FC6"},en:{panel:"Memory",title:"Memory"}};function ex(){return(0,fi.jsxs)("svg",{width:"16",height:"16",viewBox:"0 0 16 16",fill:"none",stroke:"currentColor",strokeWidth:"1.4",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[(0,fi.jsx)("rect",{x:"3",y:"2.2",width:"10",height:"11.6",rx:"2"}),(0,fi.jsx)("path",{d:"M5.5 5.6h5"}),(0,fi.jsx)("path",{d:"M5.5 8.2h3.6"}),(0,fi.jsx)("circle",{cx:"6.2",cy:"11",r:"0.9",fill:"currentColor",stroke:"none"}),(0,fi.jsx)("circle",{cx:"9.8",cy:"11",r:"0.9",fill:"currentColor",stroke:"none"}),(0,fi.jsx)("path",{d:"M7.1 11h1.8"})]})}var tx="palimpsest-ui",nx=["slots","locale"];function ix(i){let e=t=>Rd.zh[t]||t;i.locale&&typeof i.locale.register=="function"&&(i.effect(()=>i.locale.register(cc,Rd),"palimpsest: locale"),typeof i.locale.bind=="function"&&(e=i.locale.bind(cc))),i.effect(()=>{if(typeof document>"u")return()=>{};let t=document.createElement("style");return t.dataset.palimpsestStyle="true",t.textContent=Ad,document.head.appendChild(t),()=>t.remove()},"palimpsest: styles"),i.effect(()=>{let t=i.locale?{locale:cc}:{},n=[];return n.push(i.slots.inject("main",()=>i.slots.register({name:"main",key:Cd,...t},oc))),n.push(i.slots.inject("sidebar.panellist",()=>i.slots.register({name:"sidebar.panellist",id:Cd,order:15,label:()=>e("panel"),...t},ex))),n.push(i.slots.inject("conversation.hero.options",()=>i.slots.register({name:"conversation.hero.options",id:"palimpsest-hero-mode",order:10,inject:s=>({sessionId:s}),...t},wd))),n.push(i.slots.inject("conversation.input.left",()=>i.slots.register({name:"conversation.input.left",id:"palimpsest-composer-mode",order:20,inject:s=>({sessionId:s}),...t},Ed))),n.push(i.slots.inject("conversation.session.header.utilities",()=>i.slots.register({name:"conversation.session.header.utilities",id:"palimpsest-header-recall",order:-10,inject:s=>({sessionId:s}),...t},Td))),n.push(i.slots.inject("sidebar.session.action",()=>i.slots.register({name:"sidebar.session.action",id:"palimpsest-selective-import",order:20,...t},xc))),()=>{for(let s=n.length-1;s>=0;s-=1)n[s]?.()}},"palimpsest: slots")}
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/

return module.exports; } });
//# sourceMappingURL=client.js.map
