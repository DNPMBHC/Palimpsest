window.__ModuleLoader__.load({ id: "palimpsest", factory: (require) => {
var module = { exports: {} }; var exports = module.exports;
var Io=Object.defineProperty;var Ld=Object.getOwnPropertyDescriptor;var Dd=Object.getOwnPropertyNames;var Ud=Object.prototype.hasOwnProperty;var Fd=(i,e)=>{for(var t in e)Io(i,t,{get:e[t],enumerable:!0})},Od=(i,e,t,n)=>{if(e&&typeof e=="object"||typeof e=="function")for(let s of Dd(e))!Ud.call(i,s)&&s!==t&&Io(i,s,{get:()=>e[s],enumerable:!(n=Ld(e,s))||n.enumerable});return i};var Bd=i=>Od(Io({},"__esModule",{value:!0}),i);var ax={};Fd(ax,{apply:()=>rx,inject:()=>sx,name:()=>ix});module.exports=Bd(ax);var Qy=require("react");var Me=require("react"),wd=require("react-dom");async function ot(i,e={}){let n=await(await fetch("/api/palimpsest/rpc",{method:"POST",headers:{"Content-Type":"application/json"},credentials:"same-origin",body:JSON.stringify({method:i,params:e})})).json();if(!n.ok)throw new Error(n.error||`\u8BF7\u6C42 ${i} \u5931\u8D25`);return n.result}var bt=require("react"),xc=require("react-dom");var No=new Set,Lo=new Map,Cs=new Set,Ps={defaultMode:"body",defaultBodyId:"default",defaultMergePolicy:"auto",bodies:[]},Rs="",uc=!1;function Is(){for(let i of No)try{i()}catch{}}function Tr(i){return No.add(i),()=>No.delete(i)}function Do(i,e){let t=String(i||"__default__"),n=e?!Cs.has(t):Cs.has(t);e?Cs.add(t):Cs.delete(t),n&&Is()}function pc(i){return Cs.has(String(i||"__default__"))}function Ar(){return Ps}function Ns(){return Rs||Ps.defaultBodyId||Ps.bodies[0]?.id||"default"}function Di(i){i&&(Rs=i,Is())}function fc(i){return Lo.get(String(i||"__default__"))||null}async function Un(){let i=await ot("bodies:list");return Ps=i,uc=!0,(!Rs||!i.bodies.some(e=>e.id===Rs))&&(Rs=i.defaultBodyId||i.bodies[0]?.id||"default"),Is(),i}async function mc(){return uc?Ps:Un()}async function Yi(i){let e=String(i||"__default__"),t=await ot("session:getState",{sessionId:e});return Lo.set(e,t),Is(),t}async function gc(i,e){let t=String(i||"__default__"),n=await ot("session:setState",{sessionId:t,...e});return Lo.set(t,n),Is(),n}var ae=require("react/jsx-runtime");function kd(i){let e=new Uint8Array(i),t="",n=32768;for(let s=0;s<e.length;s+=n)t+=String.fromCharCode(...e.subarray(s,s+n));return btoa(t)}function Uo(i){if(!i)return"\u672A\u77E5\u65F6\u95F4";let e=new Date(i);if(Number.isNaN(e.getTime()))return"\u672A\u77E5\u65F6\u95F4";let t=n=>String(n).padStart(2,"0");return`${e.getFullYear()}-${t(e.getMonth()+1)}-${t(e.getDate())}`}function Cr({initialBodyId:i="",onClose:e,onCompleted:t}){let[n,s]=(0,bt.useState)(1),[r,a]=(0,bt.useState)(()=>Ar().bodies||[]),[o,c]=(0,bt.useState)(()=>i||Ns()),[l,h]=(0,bt.useState)([]),[p,d]=(0,bt.useState)(""),[u,v]=(0,bt.useState)(""),[E,g]=(0,bt.useState)(""),[f,_]=(0,bt.useState)([]),[A,y]=(0,bt.useState)(!1),[T,b]=(0,bt.useState)(""),[m,w]=(0,bt.useState)(!1),[P,I]=(0,bt.useState)(()=>new Set),[O,k]=(0,bt.useState)(""),[X,U]=(0,bt.useState)(null),[R,G]=(0,bt.useState)(!1),[V,te]=(0,bt.useState)(!0),[q,Q]=(0,bt.useState)(!1),[ie,Re]=(0,bt.useState)({available:!0,options:[],defaultSelection:null}),[Le,Z]=(0,bt.useState)("__default__"),[se,Te]=(0,bt.useState)(null),[Oe,pe]=(0,bt.useState)("");(0,bt.useEffect)(()=>{Un().then(K=>{let le=K.bodies||[];a(le),le.length===0?(te(!1),Q(!0)):(!o||!le.some(st=>st.id===o))&&c(K.defaultBodyId||le[0].id)}).catch(()=>{}),ot("curator:listModels").then(Re).catch(()=>{}),ot("import:listWorkspaces").then(K=>{let le=K?.workspaces||[];h(le),le[0]?.path&&d(le[0].path)}).catch(()=>{})},[]),(0,bt.useEffect)(()=>{let K=le=>{le.key==="Escape"&&se?.status!=="running"&&e?.()};return document.addEventListener("keydown",K),()=>document.removeEventListener("keydown",K)},[se,e]),(0,bt.useEffect)(()=>{if(!se||se.status!=="running")return;let K=setInterval(async()=>{try{let le=await ot("import:getJob",{jobId:se.id});Te(le),le.status==="done"&&t?.(le.result)}catch(le){pe(le.message)}},800);return()=>clearInterval(K)},[se,t]);let ye=async()=>{pe(""),y(!0);try{let le=(await ot("import:listDshSessions",{bodyId:o||void 0})).sessions||[];if(le.length===0){pe("\u5F53\u524D\u8F6F\u4EF6\u91CC\u8FD8\u6CA1\u6709\u53EF\u8BFB\u53D6\u7684\u5386\u53F2\u5BF9\u8BDD\uFF0C\u53EF\u4EE5\u76F4\u63A5\u4E0A\u4F20\u804A\u5929\u8BB0\u5F55\u538B\u7F29\u5305\u3002");return}v(""),g("\u672C\u673A\u5DF2\u6709\u5386\u53F2\u5BF9\u8BDD"),_(le),I(new Set),k(""),U(null),Q(!1),s(2)}catch(K){pe(K.message)}finally{y(!1)}},He=async K=>{if(K){pe(""),y(!0);try{let le=await K.arrayBuffer(),st=kd(le),Tt=await ot("import:parseUpload",{bodyId:o||void 0,filename:K.name,base64:st});v(Tt.batchId),g(Tt.filename),_(Tt.conversations||[]),I(new Set),k(""),U(null),s(2)}catch(le){pe(le.message)}finally{y(!1)}}},oe=async K=>{k(K.id),G(!0),U(null);try{let le=await ot("import:previewConversation",{batchId:u||void 0,conversationId:u?K.id:void 0,sessionId:u?void 0:K.id});U(le)}catch(le){pe(le.message)}finally{G(!1)}},Ae=(0,bt.useMemo)(()=>{let K=T.trim().toLowerCase();return f.filter(le=>m&&le.alreadyImported?!1:K?String(le.title||"").toLowerCase().includes(K)||String(le.preview||"").toLowerCase().includes(K):!0)},[f,T,m]),Ke=K=>{I(le=>{let st=new Set(le);return st.has(K)?st.delete(K):st.add(K),st})},We=(0,bt.useMemo)(()=>f.filter(K=>P.has(K.id)),[f,P]),ut=(0,bt.useMemo)(()=>We.reduce((K,le)=>K+(le.estimatedChunks||1),0),[We]),lt=async()=>{pe("");let K=null;if(Le!=="__default__"){let[le,st]=Le.split("::");le&&st&&(K={provider:le,model:st})}try{let le=await ot("import:startExtract",{bodyId:o||void 0,batchId:u||void 0,conversationIds:u?[...P]:void 0,dshSessionIds:u?void 0:[...P],extractToMemory:V,saveToDshSessions:!!(u&&q),workspaceCwd:p||void 0,modelOverride:K});Te(le)}catch(le){pe(le.message)}},Ft=se&&se.total>0?Math.min(100,Math.round(se.current/se.total*100)):0;return typeof document>"u"?null:(0,xc.createPortal)((0,ae.jsx)("div",{className:"plm-modal-backdrop",onClick:()=>se?.status!=="running"&&e?.(),children:(0,ae.jsxs)("div",{className:"plm-modal plm-modal-wide",onClick:K=>K.stopPropagation(),children:[(0,ae.jsxs)("div",{className:"plm-modal-head",children:[(0,ae.jsxs)("div",{className:"plm-modal-head-row",children:[(0,ae.jsx)("span",{className:"plm-modal-title",children:"\u5BFC\u5165\u804A\u5929\u8BB0\u5F55"}),(0,ae.jsx)("button",{className:"plm-btn plm-btn-sm",disabled:se?.status==="running",onClick:e,children:"\u5173\u95ED"})]}),(0,ae.jsx)("div",{className:"plm-steps",style:{paddingBottom:14,borderBottom:"1px solid var(--plm-hairline)"},children:[[1,"\u9009\u62E9\u6765\u6E90"],[2,"\u6311\u9009\u5BF9\u8BDD"],[3,"\u5BFC\u5165\u4E0E\u63D0\u53D6"]].map(([K,le])=>(0,ae.jsxs)("span",{className:`plm-step-item ${n===K?"active":n>K?"done":""}`,children:[(0,ae.jsx)("span",{className:"plm-step-num",children:n>K?"\u2713":K}),(0,ae.jsx)("span",{children:le})]},K))})]}),(0,ae.jsxs)("div",{className:"plm-modal-body",style:{minHeight:420},children:[Oe&&(0,ae.jsx)("div",{className:"plm-danger-box",style:{padding:"10px 14px",color:"var(--plm-danger)",fontSize:12.8},children:Oe}),n===1&&(0,ae.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:20,flex:1},children:[(0,ae.jsxs)("label",{className:"plm-dropzone",children:[(0,ae.jsx)("input",{type:"file",accept:".zip,.json,.md,.txt",style:{display:"none"},disabled:A,onChange:K=>He(K.target.files?.[0])}),(0,ae.jsx)("div",{style:{fontSize:15,fontWeight:600,color:"var(--plm-fg)"},children:A?"\u6B63\u5728\u8BFB\u53D6\u538B\u7F29\u5305\u76EE\u5F55\u2026":"\u9009\u62E9\u804A\u5929\u8BB0\u5F55\u6587\u4EF6"}),(0,ae.jsx)("div",{style:{fontSize:12.5,color:"var(--plm-fg-2)",marginTop:6},children:"\u652F\u6301 DeepSeek \u7F51\u9875\u7248 .zip \u538B\u7F29\u5305\u3001ChatGPT \u5BFC\u51FA\u6587\u4EF6\uFF0C\u4EE5\u53CA Markdown / TXT"}),(0,ae.jsx)("div",{style:{fontSize:12,color:"var(--plm-fg-3)",marginTop:4},children:"\u4E0B\u4E00\u6B65\u53EF\u4EE5\u9010\u6761\u9884\u89C8\u5E76\u6311\u9009\uFF0C\u4E0D\u4F1A\u76F4\u63A5\u5168\u91CF\u5BFC\u5165"})]}),(0,ae.jsxs)("div",{className:"plm-surface-block",style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:20},children:[(0,ae.jsxs)("div",{children:[(0,ae.jsx)("div",{style:{fontSize:14,fontWeight:600},children:"\u4ECE\u672C\u673A\u5DF2\u6709\u5BF9\u8BDD\u4E2D\u6311\u9009"}),(0,ae.jsx)("div",{style:{fontSize:12.5,color:"var(--plm-fg-2)",marginTop:3},children:"\u6D4F\u89C8 DeepSeek Harness \u5DF2\u4FDD\u5B58\u7684\u5386\u53F2\u5BF9\u8BDD\uFF0C\u9009\u62E9\u7279\u5B9A\u51E0\u6BB5\u8865\u5145\u63D0\u53D6\u8BB0\u5FC6\u3002"})]}),(0,ae.jsx)("button",{className:"plm-btn plm-btn-subtle",style:{flexShrink:0,background:"var(--plm-elevated)"},disabled:A,onClick:ye,children:A?"\u8BFB\u53D6\u4E2D\u2026":"\u6D4F\u89C8\u5BF9\u8BDD"})]})]}),n===2&&(0,ae.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:14,flex:1,minHeight:0},children:[(0,ae.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,flexWrap:"wrap"},children:[(0,ae.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:12,flex:1,minWidth:240},children:[(0,ae.jsx)("input",{className:"plm-input",placeholder:`\u5728\u300C${E}\u300D\u5171 ${f.length} \u6761\u5BF9\u8BDD\u4E2D\u641C\u7D22\u2026`,value:T,onChange:K=>b(K.target.value)}),(0,ae.jsxs)("label",{style:{display:"inline-flex",alignItems:"center",gap:6,fontSize:12.5,color:"var(--plm-fg-2)",whiteSpace:"nowrap",cursor:"pointer"},children:[(0,ae.jsx)("input",{type:"checkbox",checked:m,onChange:K=>w(K.target.checked)}),"\u9690\u85CF\u5DF2\u63D0\u53D6"]})]}),(0,ae.jsxs)("div",{style:{display:"flex",gap:4},children:[(0,ae.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>I(new Set(Ae.map(K=>K.id))),children:"\u5168\u9009"}),(0,ae.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>I(new Set),children:"\u6E05\u7A7A"})]})]}),(0,ae.jsxs)("div",{className:"plm-import-grid",children:[(0,ae.jsx)("div",{className:"plm-import-list",children:Ae.length===0?(0,ae.jsx)("div",{style:{color:"var(--plm-fg-3)",padding:32,textAlign:"center",fontSize:13},children:"\u6CA1\u6709\u7B26\u5408\u6761\u4EF6\u7684\u5BF9\u8BDD"}):Ae.map(K=>{let le=P.has(K.id);return(0,ae.jsxs)("div",{className:`plm-import-row ${O===K.id?"active":""}`,onClick:()=>oe(K),children:[(0,ae.jsx)("input",{type:"checkbox",style:{marginTop:4},checked:le,onClick:st=>st.stopPropagation(),onChange:()=>Ke(K.id)}),(0,ae.jsxs)("div",{style:{flex:1,minWidth:0},children:[(0,ae.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:6},children:[(0,ae.jsx)("span",{style:{fontWeight:500,fontSize:13.2,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},children:K.title}),K.alreadyImported&&(0,ae.jsx)("span",{className:"plm-pill",children:"\u5DF2\u63D0\u53D6"}),K.isLong&&(0,ae.jsxs)("span",{className:"plm-pill plm-pill-info",children:[K.estimatedChunks," \u6BB5"]})]}),(0,ae.jsxs)("div",{style:{fontSize:11.8,color:"var(--plm-fg-3)",marginTop:2,fontVariantNumeric:"tabular-nums"},children:[Uo(K.updatedAt||K.createdAt)," \xB7 ",K.messageCount," \u6761\u6D88\u606F",K.totalChars?` \xB7 \u7EA6 ${Math.max(1,Math.round(K.totalChars/1e3))}k \u5B57`:""]})]})]},K.id)})}),(0,ae.jsx)("div",{className:"plm-import-preview",children:O?R?(0,ae.jsx)("div",{style:{color:"var(--plm-fg-3)",padding:40,textAlign:"center",fontSize:13},children:"\u52A0\u8F7D\u9884\u89C8\u4E2D\u2026"}):X?(0,ae.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:10},children:[(0,ae.jsxs)("div",{style:{paddingBottom:10,borderBottom:"1px solid var(--plm-hairline)"},children:[(0,ae.jsx)("div",{style:{fontWeight:600,fontSize:14},children:X.title}),(0,ae.jsxs)("div",{style:{fontSize:11.8,color:"var(--plm-fg-3)",marginTop:3},children:["\u5171 ",X.messageCount," \u6761\u6D88\u606F \xB7 ",Uo(X.createdAt)," \u2014 ",Uo(X.updatedAt)]})]}),(X.sample||[]).map((K,le)=>(0,ae.jsxs)("div",{className:`plm-preview-msg ${K.role}`,children:[K.role!=="system"&&(0,ae.jsx)("div",{style:{fontSize:11,color:"var(--plm-fg-3)",marginBottom:3,fontWeight:500},children:K.role==="user"?"\u6211":"AI"}),(0,ae.jsxs)("div",{style:{whiteSpace:"pre-wrap",fontSize:12.5,lineHeight:1.65},children:[String(K.text||"").slice(0,320),String(K.text||"").length>320?"\u2026":""]})]},le))]}):null:(0,ae.jsx)("div",{style:{color:"var(--plm-fg-3)",padding:40,textAlign:"center",fontSize:12.8,lineHeight:1.75},children:"\u70B9\u51FB\u5DE6\u4FA7\u5BF9\u8BDD\u5373\u53EF\u9884\u89C8\u5185\u5BB9"})})]}),(0,ae.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",paddingTop:12,borderTop:"1px solid var(--plm-hairline)"},children:[(0,ae.jsx)("button",{className:"plm-btn",onClick:()=>s(1),children:"\u2190 \u4E0A\u4E00\u6B65"}),(0,ae.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:14},children:[(0,ae.jsxs)("span",{style:{fontSize:12.5,color:"var(--plm-fg-2)",fontVariantNumeric:"tabular-nums"},children:["\u5DF2\u9009 ",(0,ae.jsx)("strong",{children:P.size})," \u6761",P.size>0&&` \xB7 \u7EA6 ${ut} \u6BB5`]}),(0,ae.jsx)("button",{className:"plm-btn plm-btn-primary",disabled:P.size===0,onClick:()=>{Te(null),pe(""),s(3)},children:"\u4E0B\u4E00\u6B65"})]})]})]}),n===3&&(0,ae.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:18,flex:1},children:[(0,ae.jsxs)("div",{className:"plm-surface-block",style:{display:"flex",flexDirection:"column",gap:14},children:[(0,ae.jsxs)("label",{style:{display:"inline-flex",alignItems:"center",gap:10,fontWeight:600,fontSize:14,cursor:r.length>0?"pointer":"not-allowed"},children:[(0,ae.jsx)("input",{type:"checkbox",checked:V,disabled:se?.status==="running"||r.length===0,onChange:K=>te(K.target.checked)}),(0,ae.jsx)("span",{children:r.length>0?`\u5206\u6790\u9009\u4E2D\u7684 ${We.length} \u6761\u5BF9\u8BDD\u5E76\u5199\u5165\u8BB0\u5FC6\uFF08\u7EA6 ${ut} \u6BB5\uFF09`:"\u6682\u65E0\u53EF\u7528\u7684\u8BB0\u5FC6 AI\uFF08\u8BF7\u5148\u65B0\u5EFA\u4E00\u4E2A\u8BB0\u5FC6 AI\uFF09"})]}),V&&r.length>0&&(0,ae.jsxs)("div",{style:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14,paddingLeft:24},children:[(0,ae.jsxs)("label",{className:"plm-field",children:[(0,ae.jsx)("span",{className:"plm-field-label",children:"\u76EE\u6807\u8BB0\u5FC6 AI"}),(0,ae.jsx)("select",{className:"plm-select",style:{background:"var(--plm-elevated)"},disabled:se?.status==="running",value:o,onChange:K=>c(K.target.value),children:r.map(K=>(0,ae.jsxs)("option",{value:K.id,children:[K.name,K.isDefault?"\uFF08\u9ED8\u8BA4\uFF09":""]},K.id))})]}),(0,ae.jsxs)("label",{className:"plm-field",children:[(0,ae.jsx)("span",{className:"plm-field-label",children:"\u6574\u7406\u6A21\u578B\uFF08\u65E0\u8BB0\u5FC6\uFF09"}),(0,ae.jsxs)("select",{className:"plm-select",style:{background:"var(--plm-elevated)"},disabled:se?.status==="running",value:Le,onChange:K=>Z(K.target.value),children:[(0,ae.jsx)("option",{value:"__default__",children:ie.defaultSelection?`\u9ED8\u8BA4\uFF08${ie.defaultSelection.model}\uFF09`:"\u5F53\u524D\u9ED8\u8BA4\u6A21\u578B"}),(ie.options||[]).filter(K=>!K.isDefault).map(K=>(0,ae.jsx)("option",{value:`${K.provider}::${K.model}`,children:K.label},`${K.provider}::${K.model}`))]})]})]})]}),u&&(0,ae.jsxs)("div",{className:"plm-surface-block",style:{display:"flex",flexDirection:"column",gap:12},children:[(0,ae.jsxs)("label",{style:{display:"inline-flex",alignItems:"center",gap:10,fontWeight:500,fontSize:13.5,cursor:l.length>0?"pointer":"not-allowed"},children:[(0,ae.jsx)("input",{type:"checkbox",checked:q,disabled:se?.status==="running"||l.length===0,onChange:K=>Q(K.target.checked)}),(0,ae.jsxs)("span",{children:["\u540C\u65F6\u5C06\u52FE\u9009\u7684 ",We.length," \u6761\u5BF9\u8BDD\u4FDD\u5B58\u5230\u5DE6\u4FA7\u5386\u53F2\u5BF9\u8BDD\u5217\u8868"]})]}),q&&l.length>0&&(0,ae.jsxs)("label",{className:"plm-field",style:{maxWidth:360,paddingLeft:24},children:[(0,ae.jsx)("span",{className:"plm-field-label",children:"\u4FDD\u5B58\u5230\u7684\u5DE5\u4F5C\u533A"}),(0,ae.jsx)("select",{className:"plm-select",style:{background:"var(--plm-elevated)"},disabled:se?.status==="running",value:p,onChange:K=>d(K.target.value),children:l.map(K=>(0,ae.jsxs)("option",{value:K.path,children:[K.title," (",K.path,")"]},K.id||K.path))})]})]}),se&&(0,ae.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:10,paddingTop:4},children:[(0,ae.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"baseline",fontSize:13},children:[(0,ae.jsx)("span",{style:{fontWeight:600},children:se.status==="running"?"\u6B63\u5728\u5904\u7406":se.status==="done"?"\u5904\u7406\u5B8C\u6210":"\u5904\u7406\u4E2D\u65AD"}),(0,ae.jsxs)("span",{style:{fontSize:12,color:"var(--plm-fg-3)",fontVariantNumeric:"tabular-nums"},children:[Ft,"%"]})]}),(0,ae.jsx)("div",{className:"plm-progress-track",children:(0,ae.jsx)("div",{className:"plm-progress-fill",style:{width:`${Ft}%`}})}),(0,ae.jsx)("div",{style:{fontSize:12.5,color:se.status==="error"?"var(--plm-danger)":"var(--plm-fg-2)"},children:se.message}),se.status==="done"&&se.result&&(0,ae.jsxs)("div",{style:{paddingTop:10,borderTop:"1px solid var(--plm-hairline)",display:"flex",flexDirection:"column",gap:6},children:[(0,ae.jsx)("div",{style:{fontSize:13.5,lineHeight:1.65},children:se.result.summary}),(0,ae.jsxs)("div",{style:{fontSize:12,color:"var(--plm-fg-3)",display:"flex",gap:16,flexWrap:"wrap",fontVariantNumeric:"tabular-nums"},children:[se.result.importedDshCount>0&&(0,ae.jsxs)("span",{children:["\u5DF2\u5BFC\u5165\u5DE6\u4FA7\u5BF9\u8BDD ",se.result.importedDshCount," \u6761"]}),se.result.writtenFiles?.length>0&&(0,ae.jsxs)("span",{children:["\u66F4\u65B0\u8BB0\u5FC6 ",se.result.writtenFiles.length," \u7BC7"]}),se.result.factsWritten>0&&(0,ae.jsxs)("span",{children:["\u65B0\u589E\u4E8B\u5B9E ",se.result.factsWritten," \u6761"]}),se.result.momentsExtracted>0&&(0,ae.jsxs)("span",{children:["\u76F8\u5904\u9ED8\u5951 ",se.result.momentsExtracted," \u6761"]})]})]})]}),(0,ae.jsxs)("div",{style:{marginTop:"auto",display:"flex",justifyContent:"space-between",alignItems:"center",paddingTop:14,borderTop:"1px solid var(--plm-hairline)"},children:[(0,ae.jsx)("button",{className:"plm-btn",disabled:se?.status==="running",onClick:()=>s(2),children:"\u2190 \u8FD4\u56DE\u4FEE\u6539"}),se?.status==="done"?(0,ae.jsx)("button",{className:"plm-btn plm-btn-primary",onClick:e,children:"\u5B8C\u6210"}):(0,ae.jsx)("button",{className:"plm-btn plm-btn-primary",disabled:se?.status==="running"||!V&&!q,onClick:lt,children:se?.status==="running"?"\u6B63\u5728\u5904\u7406\u2026":"\u5F00\u59CB\u5904\u7406"})]})]})]})]})}),document.body)}function vc(){let[i,e]=(0,bt.useState)(!1);return(0,ae.jsxs)(ae.Fragment,{children:[(0,ae.jsxs)("button",{type:"button",className:"plm-dsh-sidebar-action",onClick:()=>e(!0),title:"\u5BFC\u5165\u804A\u5929\u8BB0\u5F55\uFF08\u652F\u6301\u6311\u9009\u7279\u5B9A\u5BF9\u8BDD\u5E76\u63D0\u53D6\u4E3A\u8BB0\u5FC6\uFF09",children:[(0,ae.jsxs)("svg",{width:"15",height:"15",viewBox:"0 0 16 16",fill:"none",stroke:"currentColor",strokeWidth:"1.4",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[(0,ae.jsx)("path",{d:"M8 2.5v7.5"}),(0,ae.jsx)("path",{d:"M5.2 7.2L8 10l2.8-2.8"}),(0,ae.jsx)("path",{d:"M2.5 11.5v1a1 1 0 001 1h9a1 1 0 001-1v-1"})]}),(0,ae.jsx)("span",{children:"\u5BFC\u5165\u5BF9\u8BDD"})]}),i&&(0,ae.jsx)(Cr,{onClose:()=>e(!1)})]})}var gt=require("react");var Ri={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},Pi={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},Zc=0,ul=1,Jc=2;var pr=1,Kc=2,_s=3,Yn=0,un=1,Tn=2,zi=0,ys=1,pl=2,fl=3,ml=4,jc=5;var Hi=100,Qc=101,eh=102,th=103,nh=104,ih=200,sh=201,rh=202,ah=203,gl=204,xl=205,oh=206,lh=207,ch=208,hh=209,dh=210,uh=211,ph=212,fh=213,mh=214,sa=0,ra=1,aa=2,ls=3,oa=4,la=5,ca=6,ha=7,vl=0,gh=1,xh=2,qn=0,_l=1,yl=2,bl=3,Ml=4,Sl=5,wl=6,El=7;var Tl=300,Gi=301,bs=302,Oa=303,Ba=304,cs=1e3,Nn=1001,da=1002,Kt=1003,vh=1004;var fr=1005;var cn=1006,ka=1007;var di=1008;var An=1009,Al=1010,Cl=1011,Ms=1012,za=1013,zn=1014,Hn=1015,Gn=1016,Ha=1017,Ga=1018,Vi=1020,Rl=35902,Pl=35899,Il=1021,Nl=1022,Vn=1023,ai=1026,ui=1027,Ll=1028,Va=1029,Ii=1030,Wa=1031;var Xa=1033,mr=33776,gr=33777,xr=33778,vr=33779,Ya=35840,qa=35841,$a=35842,Za=35843,Ja=36196,Ka=37492,ja=37496,Qa=37488,eo=37489,_r=37490,to=37491,no=37808,io=37809,so=37810,ro=37811,ao=37812,oo=37813,lo=37814,co=37815,ho=37816,uo=37817,po=37818,fo=37819,mo=37820,go=37821,xo=36492,vo=36494,_o=36495,yo=36283,bo=36284,yr=36285,Mo=36286;var zs=2300,ua=2301,na=2302,sl=2303,rl=2400,al=2401,ol=2402;var _h=3200;var Dl=0,yh=1,pi="",_n="srgb",Hs="srgb-linear",Gs="linear",Et="srgb";var ia=7680;var bh=519,Mh=512,Sh=513,wh=514,Ul=515,Eh=516,Th=517,Fl=518,Ol=519,Ah=35044;var Bl="300 es",Ln=2e3,Vs=2001;function zd(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Hd(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function Ws(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Ch(){let i=Ws("canvas");return i.style.display="block",i}var _c={},hs=null;function kl(...i){let e="THREE."+i.shift();hs?hs("log",e,...i):console.log(e,...i)}function Rh(i){let e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Ye(...i){i=Rh(i);let e="THREE."+i.shift();if(hs)hs("warn",e,...i);else{let t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function it(...i){i=Rh(i);let e="THREE."+i.shift();if(hs)hs("error",e,...i);else{let t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function Bs(...i){let e=i.join(" ");e in _c||(_c[e]=!0,Ye(...i))}function Ph(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var Ih={[sa]:sa,[aa]:ca,[oa]:oa,[ls]:la,[ra]:ra,[ca]:aa,[ha]:ha,[la]:ls},kn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},nn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],yc=1234567,as=Math.PI/180,ds=180/Math.PI;function Ss(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(nn[i&255]+nn[i>>8&255]+nn[i>>16&255]+nn[i>>24&255]+"-"+nn[e&255]+nn[e>>8&255]+"-"+nn[e>>16&15|64]+nn[e>>24&255]+"-"+nn[t&63|128]+nn[t>>8&255]+"-"+nn[t>>16&255]+nn[t>>24&255]+nn[n&255]+nn[n>>8&255]+nn[n>>16&255]+nn[n>>24&255]).toLowerCase()}function ht(i,e,t){return Math.max(e,Math.min(t,i))}function zl(i,e){return(i%e+e)%e}function Gd(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function Vd(i,e,t){return i!==e?(t-i)/(e-i):0}function ks(i,e,t){return(1-t)*i+t*e}function Wd(i,e,t,n){return ks(i,e,1-Math.exp(-t*n))}function Xd(i,e=1){return e-Math.abs(zl(i,e*2)-e)}function Yd(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function qd(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function $d(i,e){return i+Math.floor(Math.random()*(e-i+1))}function Zd(i,e){return i+Math.random()*(e-i)}function Jd(i){return i*(.5-Math.random())}function Kd(i){i!==void 0&&(yc=i);let e=yc+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function jd(i){return i*as}function Qd(i){return i*ds}function eu(i){return i>0&&Number.isInteger(i)&&2**Math.round(Math.log2(i))===i}function tu(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function Hl(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function nu(i,e,t,n,s){let r=Math.cos,a=Math.sin,o=r(t/2),c=a(t/2),l=r((e+n)/2),h=a((e+n)/2),p=r((e-n)/2),d=a((e-n)/2),u=r((n-e)/2),v=a((n-e)/2);switch(s){case"XYX":i.set(o*h,c*p,c*d,o*l);break;case"YZY":i.set(c*d,o*h,c*p,o*l);break;case"ZXZ":i.set(c*p,c*d,o*h,o*l);break;case"XZX":i.set(o*h,c*v,c*u,o*l);break;case"YXY":i.set(c*u,o*h,c*v,o*l);break;case"ZYZ":i.set(c*v,c*u,o*h,o*l);break;default:Ye("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Gl(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Nh(i,e){if(e.constructor===Float32Array)return i;let t=Gl(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/t,-1)}function Lh(i,e){if(e.constructor===Float32Array)return i;let t=Gl(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*t)}var Vl={DEG2RAD:as,RAD2DEG:ds,generateUUID:Ss,clamp:ht,euclideanModulo:zl,mapLinear:Gd,inverseLerp:Vd,lerp:ks,damp:Wd,pingpong:Xd,smoothstep:Yd,smootherstep:qd,randInt:$d,randFloat:Zd,randFloatSpread:Jd,seededRandom:Kd,degToRad:jd,radToDeg:Qd,isPowerOfTwo:eu,ceilPowerOfTwo:tu,floorPowerOfTwo:Hl,setQuaternionFromProperEuler:nu,normalize:Lh,denormalize:Nh},Ze=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=ht(this.x,e.x,t.x),this.y=ht(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=ht(this.x,e,t),this.y=ht(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ht(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(ht(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Mn=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let c=n[s+0],l=n[s+1],h=n[s+2],p=n[s+3],d=r[a+0],u=r[a+1],v=r[a+2],E=r[a+3];if(p!==E||c!==d||l!==u||h!==v){let g=c*d+l*u+h*v+p*E;g<0&&(d=-d,u=-u,v=-v,E=-E,g=-g);let f=1-o;if(g<.9995){let _=Math.acos(g),A=Math.sin(_);f=Math.sin(f*_)/A,o=Math.sin(o*_)/A,c=c*f+d*o,l=l*f+u*o,h=h*f+v*o,p=p*f+E*o}else{c=c*f+d*o,l=l*f+u*o,h=h*f+v*o,p=p*f+E*o;let _=1/Math.sqrt(c*c+l*l+h*h+p*p);c*=_,l*=_,h*=_,p*=_}}e[t]=c,e[t+1]=l,e[t+2]=h,e[t+3]=p}static multiplyQuaternionsFlat(e,t,n,s,r,a){let o=n[s],c=n[s+1],l=n[s+2],h=n[s+3],p=r[a],d=r[a+1],u=r[a+2],v=r[a+3];return e[t]=o*v+h*p+c*u-l*d,e[t+1]=c*v+h*d+l*p-o*u,e[t+2]=l*v+h*u+o*d-c*p,e[t+3]=h*v-o*p-c*d-l*u,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,c=Math.sin,l=o(n/2),h=o(s/2),p=o(r/2),d=c(n/2),u=c(s/2),v=c(r/2);switch(a){case"XYZ":this._x=d*h*p+l*u*v,this._y=l*u*p-d*h*v,this._z=l*h*v+d*u*p,this._w=l*h*p-d*u*v;break;case"YXZ":this._x=d*h*p+l*u*v,this._y=l*u*p-d*h*v,this._z=l*h*v-d*u*p,this._w=l*h*p+d*u*v;break;case"ZXY":this._x=d*h*p-l*u*v,this._y=l*u*p+d*h*v,this._z=l*h*v+d*u*p,this._w=l*h*p-d*u*v;break;case"ZYX":this._x=d*h*p-l*u*v,this._y=l*u*p+d*h*v,this._z=l*h*v-d*u*p,this._w=l*h*p+d*u*v;break;case"YZX":this._x=d*h*p+l*u*v,this._y=l*u*p+d*h*v,this._z=l*h*v-d*u*p,this._w=l*h*p-d*u*v;break;case"XZY":this._x=d*h*p-l*u*v,this._y=l*u*p-d*h*v,this._z=l*h*v+d*u*p,this._w=l*h*p+d*u*v;break;default:Ye("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],c=t[9],l=t[2],h=t[6],p=t[10],d=n+o+p;if(d>0){let u=.5/Math.sqrt(d+1);this._w=.25/u,this._x=(h-c)*u,this._y=(r-l)*u,this._z=(a-s)*u}else if(n>o&&n>p){let u=2*Math.sqrt(1+n-o-p);this._w=(h-c)/u,this._x=.25*u,this._y=(s+a)/u,this._z=(r+l)/u}else if(o>p){let u=2*Math.sqrt(1+o-n-p);this._w=(r-l)/u,this._x=(s+a)/u,this._y=.25*u,this._z=(c+h)/u}else{let u=2*Math.sqrt(1+p-n-o);this._w=(a-s)/u,this._x=(r+l)/u,this._y=(c+h)/u,this._z=.25*u}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(ht(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,c=t._y,l=t._z,h=t._w;return this._x=n*h+a*o+s*l-r*c,this._y=s*h+a*c+r*o-n*l,this._z=r*h+a*l+n*c-s*o,this._w=a*h-n*o-s*c-r*l,this._onChangeCallback(),this}slerp(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let c=1-t;if(o<.9995){let l=Math.acos(o),h=Math.sin(l);c=Math.sin(c*l)/h,t=Math.sin(t*l)/h,this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+a*t,this._onChangeCallback()}else this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},F=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(bc.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(bc.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,c=e.w,l=2*(a*s-o*n),h=2*(o*t-r*s),p=2*(r*n-a*t);return this.x=t+c*l+a*p-o*h,this.y=n+c*h+o*l-r*p,this.z=s+c*p+r*h-a*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=ht(this.x,e.x,t.x),this.y=ht(this.y,e.y,t.y),this.z=ht(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=ht(this.x,e,t),this.y=ht(this.y,e,t),this.z=ht(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ht(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,c=t.z;return this.x=s*c-r*o,this.y=r*a-n*c,this.z=n*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Fo.copy(this).projectOnVector(e),this.sub(Fo)}reflect(e){return this.sub(Fo.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(ht(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Fo=new F,bc=new Mn,rt=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,s,r,a,o,c,l){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,c,l)}set(e,t,n,s,r,a,o,c,l){let h=this.elements;return h[0]=e,h[1]=s,h[2]=o,h[3]=t,h[4]=r,h[5]=c,h[6]=n,h[7]=a,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],c=n[6],l=n[1],h=n[4],p=n[7],d=n[2],u=n[5],v=n[8],E=s[0],g=s[3],f=s[6],_=s[1],A=s[4],y=s[7],T=s[2],b=s[5],m=s[8];return r[0]=a*E+o*_+c*T,r[3]=a*g+o*A+c*b,r[6]=a*f+o*y+c*m,r[1]=l*E+h*_+p*T,r[4]=l*g+h*A+p*b,r[7]=l*f+h*y+p*m,r[2]=d*E+u*_+v*T,r[5]=d*g+u*A+v*b,r[8]=d*f+u*y+v*m,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8];return t*a*h-t*o*l-n*r*h+n*o*c+s*r*l-s*a*c}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8],p=h*a-o*l,d=o*c-h*r,u=l*r-a*c,v=t*p+n*d+s*u;if(v===0)return this.set(0,0,0,0,0,0,0,0,0);let E=1/v;return e[0]=p*E,e[1]=(s*l-h*n)*E,e[2]=(o*n-s*a)*E,e[3]=d*E,e[4]=(h*t-s*c)*E,e[5]=(s*r-o*t)*E,e[6]=u*E,e[7]=(n*c-l*t)*E,e[8]=(a*t-n*r)*E,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*a+l*o)+a+e,-s*l,s*c,-s*(-l*a+c*o)+o+t,0,0,1),this}scale(e,t){return Bs("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Oo.makeScale(e,t)),this}rotate(e){return Bs("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Oo.makeRotation(-e)),this}translate(e,t){return Bs("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Oo.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Oo=new rt,Mc=new rt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Sc=new rt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function iu(){let i={enabled:!0,workingColorSpace:Hs,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===Et&&(s.r=ri(s.r),s.g=ri(s.g),s.b=ri(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Et&&(s.r=os(s.r),s.g=os(s.g),s.b=os(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===pi?Gs:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Hs]:{primaries:e,whitePoint:n,transfer:Gs,toXYZ:Mc,fromXYZ:Sc,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:_n},outputColorSpaceConfig:{drawingBufferColorSpace:_n}},[_n]:{primaries:e,whitePoint:n,transfer:Et,toXYZ:Mc,fromXYZ:Sc,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:_n}}}),i}var pt=iu();function ri(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function os(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var qi,pa=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{qi===void 0&&(qi=Ws("canvas")),qi.width=e.width,qi.height=e.height;let s=qi.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=qi}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Ws("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=ri(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(ri(t[n]/255)*255):t[n]=ri(t[n]);return{data:t,width:e.width,height:e.height}}else return Ye("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},su=0,us=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:su++}),this.uuid=Ss(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Bo(s[a].image)):r.push(Bo(s[a]))}else r=Bo(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function Bo(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?pa.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Ye("Texture: Unable to serialize Texture."),{})}var ru=0,ko=new F,hn=class i extends kn{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=Nn,s=Nn,r=cn,a=di,o=Vn,c=An,l=i.DEFAULT_ANISOTROPY,h=pi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:ru++}),this.uuid=Ss(),this.name="",this.source=new us(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new Ze(0,0),this.repeat=new Ze(1,1),this.center=new Ze(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new rt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(ko).x}get height(){return this.source.getSize(ko).y}get depth(){return this.source.getSize(ko).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){Ye(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Ye(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Tl)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case cs:e.x=e.x-Math.floor(e.x);break;case Nn:e.x=e.x<0?0:1;break;case da:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case cs:e.y=e.y-Math.floor(e.y);break;case Nn:e.y=e.y<0?0:1;break;case da:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};hn.DEFAULT_IMAGE=null;hn.DEFAULT_MAPPING=Tl;hn.DEFAULT_ANISOTROPY=1;var Bt=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,s=1){this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,c=e.elements,l=c[0],h=c[4],p=c[8],d=c[1],u=c[5],v=c[9],E=c[2],g=c[6],f=c[10];if(Math.abs(h-d)<.01&&Math.abs(p-E)<.01&&Math.abs(v-g)<.01){if(Math.abs(h+d)<.1&&Math.abs(p+E)<.1&&Math.abs(v+g)<.1&&Math.abs(l+u+f-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let A=(l+1)/2,y=(u+1)/2,T=(f+1)/2,b=(h+d)/4,m=(p+E)/4,w=(v+g)/4;return A>y&&A>T?A<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(A),s=b/n,r=m/n):y>T?y<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(y),n=b/s,r=w/s):T<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(T),n=m/r,s=w/r),this.set(n,s,r,t),this}let _=Math.sqrt((g-v)*(g-v)+(p-E)*(p-E)+(d-h)*(d-h));return Math.abs(_)<.001&&(_=1),this.x=(g-v)/_,this.y=(p-E)/_,this.z=(d-h)/_,this.w=Math.acos((l+u+f-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=ht(this.x,e.x,t.x),this.y=ht(this.y,e.y,t.y),this.z=ht(this.z,e.z,t.z),this.w=ht(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=ht(this.x,e,t),this.y=ht(this.y,e,t),this.z=ht(this.z,e,t),this.w=ht(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ht(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},fa=class extends kn{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:cn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Bt(0,0,e,t),this.scissorTest=!1,this.viewport=new Bt(0,0,e,t),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new hn({width:e,height:t,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:cn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new us(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Sn=class extends fa{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Xs=class extends hn{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Kt,this.minFilter=Kt,this.wrapR=Nn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var ma=class extends hn{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Kt,this.minFilter=Kt,this.wrapR=Nn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var Nt=class i{static{this.prototype.isMatrix4=!0}constructor(e,t,n,s,r,a,o,c,l,h,p,d,u,v,E,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,c,l,h,p,d,u,v,E,g)}set(e,t,n,s,r,a,o,c,l,h,p,d,u,v,E,g){let f=this.elements;return f[0]=e,f[4]=t,f[8]=n,f[12]=s,f[1]=r,f[5]=a,f[9]=o,f[13]=c,f[2]=l,f[6]=h,f[10]=p,f[14]=d,f[3]=u,f[7]=v,f[11]=E,f[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,s=1/$i.setFromMatrixColumn(e,0).length(),r=1/$i.setFromMatrixColumn(e,1).length(),a=1/$i.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),c=Math.cos(s),l=Math.sin(s),h=Math.cos(r),p=Math.sin(r);if(e.order==="XYZ"){let d=a*h,u=a*p,v=o*h,E=o*p;t[0]=c*h,t[4]=-c*p,t[8]=l,t[1]=u+v*l,t[5]=d-E*l,t[9]=-o*c,t[2]=E-d*l,t[6]=v+u*l,t[10]=a*c}else if(e.order==="YXZ"){let d=c*h,u=c*p,v=l*h,E=l*p;t[0]=d+E*o,t[4]=v*o-u,t[8]=a*l,t[1]=a*p,t[5]=a*h,t[9]=-o,t[2]=u*o-v,t[6]=E+d*o,t[10]=a*c}else if(e.order==="ZXY"){let d=c*h,u=c*p,v=l*h,E=l*p;t[0]=d-E*o,t[4]=-a*p,t[8]=v+u*o,t[1]=u+v*o,t[5]=a*h,t[9]=E-d*o,t[2]=-a*l,t[6]=o,t[10]=a*c}else if(e.order==="ZYX"){let d=a*h,u=a*p,v=o*h,E=o*p;t[0]=c*h,t[4]=v*l-u,t[8]=d*l+E,t[1]=c*p,t[5]=E*l+d,t[9]=u*l-v,t[2]=-l,t[6]=o*c,t[10]=a*c}else if(e.order==="YZX"){let d=a*c,u=a*l,v=o*c,E=o*l;t[0]=c*h,t[4]=E-d*p,t[8]=v*p+u,t[1]=p,t[5]=a*h,t[9]=-o*h,t[2]=-l*h,t[6]=u*p+v,t[10]=d-E*p}else if(e.order==="XZY"){let d=a*c,u=a*l,v=o*c,E=o*l;t[0]=c*h,t[4]=-p,t[8]=l*h,t[1]=d*p+E,t[5]=a*h,t[9]=u*p-v,t[2]=v*p-u,t[6]=o*h,t[10]=E*p+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(au,e,ou)}lookAt(e,t,n){let s=this.elements;return xn.subVectors(e,t),xn.lengthSq()===0&&(xn.z=1),xn.normalize(),xi.crossVectors(n,xn),xi.lengthSq()===0&&(Math.abs(n.z)===1?xn.x+=1e-4:xn.z+=1e-4,xn.normalize(),xi.crossVectors(n,xn)),xi.normalize(),Rr.crossVectors(xn,xi),s[0]=xi.x,s[4]=Rr.x,s[8]=xn.x,s[1]=xi.y,s[5]=Rr.y,s[9]=xn.y,s[2]=xi.z,s[6]=Rr.z,s[10]=xn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],c=n[8],l=n[12],h=n[1],p=n[5],d=n[9],u=n[13],v=n[2],E=n[6],g=n[10],f=n[14],_=n[3],A=n[7],y=n[11],T=n[15],b=s[0],m=s[4],w=s[8],P=s[12],I=s[1],O=s[5],k=s[9],X=s[13],U=s[2],R=s[6],G=s[10],V=s[14],te=s[3],q=s[7],Q=s[11],ie=s[15];return r[0]=a*b+o*I+c*U+l*te,r[4]=a*m+o*O+c*R+l*q,r[8]=a*w+o*k+c*G+l*Q,r[12]=a*P+o*X+c*V+l*ie,r[1]=h*b+p*I+d*U+u*te,r[5]=h*m+p*O+d*R+u*q,r[9]=h*w+p*k+d*G+u*Q,r[13]=h*P+p*X+d*V+u*ie,r[2]=v*b+E*I+g*U+f*te,r[6]=v*m+E*O+g*R+f*q,r[10]=v*w+E*k+g*G+f*Q,r[14]=v*P+E*X+g*V+f*ie,r[3]=_*b+A*I+y*U+T*te,r[7]=_*m+A*O+y*R+T*q,r[11]=_*w+A*k+y*G+T*Q,r[15]=_*P+A*X+y*V+T*ie,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],c=e[9],l=e[13],h=e[2],p=e[6],d=e[10],u=e[14],v=e[3],E=e[7],g=e[11],f=e[15],_=c*u-l*d,A=o*u-l*p,y=o*d-c*p,T=a*u-l*h,b=a*d-c*h,m=a*p-o*h;return t*(E*_-g*A+f*y)-n*(v*_-g*T+f*b)+s*(v*A-E*T+f*m)-r*(v*y-E*b+g*m)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[1],a=e[5],o=e[9],c=e[2],l=e[6],h=e[10];return t*(a*h-o*l)-n*(r*h-o*c)+s*(r*l-a*c)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8],p=e[9],d=e[10],u=e[11],v=e[12],E=e[13],g=e[14],f=e[15],_=t*o-n*a,A=t*c-s*a,y=t*l-r*a,T=n*c-s*o,b=n*l-r*o,m=s*l-r*c,w=h*E-p*v,P=h*g-d*v,I=h*f-u*v,O=p*g-d*E,k=p*f-u*E,X=d*f-u*g,U=_*X-A*k+y*O+T*I-b*P+m*w;if(U===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let R=1/U;return e[0]=(o*X-c*k+l*O)*R,e[1]=(s*k-n*X-r*O)*R,e[2]=(E*m-g*b+f*T)*R,e[3]=(d*b-p*m-u*T)*R,e[4]=(c*I-a*X-l*P)*R,e[5]=(t*X-s*I+r*P)*R,e[6]=(g*y-v*m-f*A)*R,e[7]=(h*m-d*y+u*A)*R,e[8]=(a*k-o*I+l*w)*R,e[9]=(n*I-t*k-r*w)*R,e[10]=(v*b-E*y+f*_)*R,e[11]=(p*y-h*b-u*_)*R,e[12]=(o*P-a*O-c*w)*R,e[13]=(t*O-n*P+s*w)*R,e[14]=(E*A-v*T-g*_)*R,e[15]=(h*T-p*A+d*_)*R,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,c=e.z,l=r*a,h=r*o;return this.set(l*a+n,l*o-s*c,l*c+s*o,0,l*o+s*c,h*o+n,h*c-s*a,0,l*c-s*o,h*c+s*a,r*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,a=t._y,o=t._z,c=t._w,l=r+r,h=a+a,p=o+o,d=r*l,u=r*h,v=r*p,E=a*h,g=a*p,f=o*p,_=c*l,A=c*h,y=c*p,T=n.x,b=n.y,m=n.z;return s[0]=(1-(E+f))*T,s[1]=(u+y)*T,s[2]=(v-A)*T,s[3]=0,s[4]=(u-y)*b,s[5]=(1-(d+f))*b,s[6]=(g+_)*b,s[7]=0,s[8]=(v+A)*m,s[9]=(g-_)*m,s[10]=(1-(d+E))*m,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let a=$i.set(s[0],s[1],s[2]).length(),o=$i.set(s[4],s[5],s[6]).length(),c=$i.set(s[8],s[9],s[10]).length();r<0&&(a=-a),Fn.copy(this);let l=1/a,h=1/o,p=1/c;return Fn.elements[0]*=l,Fn.elements[1]*=l,Fn.elements[2]*=l,Fn.elements[4]*=h,Fn.elements[5]*=h,Fn.elements[6]*=h,Fn.elements[8]*=p,Fn.elements[9]*=p,Fn.elements[10]*=p,t.setFromRotationMatrix(Fn),n.x=a,n.y=o,n.z=c,this}makePerspective(e,t,n,s,r,a,o=Ln,c=!1){let l=this.elements,h=2*r/(t-e),p=2*r/(n-s),d=(t+e)/(t-e),u=(n+s)/(n-s),v,E;if(c)v=r/(a-r),E=a*r/(a-r);else if(o===Ln)v=-(a+r)/(a-r),E=-2*a*r/(a-r);else if(o===Vs)v=-a/(a-r),E=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=h,l[4]=0,l[8]=d,l[12]=0,l[1]=0,l[5]=p,l[9]=u,l[13]=0,l[2]=0,l[6]=0,l[10]=v,l[14]=E,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=Ln,c=!1){let l=this.elements,h=2/(t-e),p=2/(n-s),d=-(t+e)/(t-e),u=-(n+s)/(n-s),v,E;if(c)v=1/(a-r),E=a/(a-r);else if(o===Ln)v=-2/(a-r),E=-(a+r)/(a-r);else if(o===Vs)v=-1/(a-r),E=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=h,l[4]=0,l[8]=0,l[12]=d,l[1]=0,l[5]=p,l[9]=0,l[13]=u,l[2]=0,l[6]=0,l[10]=v,l[14]=E,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},$i=new F,Fn=new Nt,au=new F(0,0,0),ou=new F(1,1,1),xi=new F,Rr=new F,xn=new F,wc=new Nt,Ec=new Mn,Mi=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],c=s[1],l=s[5],h=s[9],p=s[2],d=s[6],u=s[10];switch(t){case"XYZ":this._y=Math.asin(ht(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,u),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,l),this._z=0);break;case"YXZ":this._x=Math.asin(-ht(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,u),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-p,r),this._z=0);break;case"ZXY":this._x=Math.asin(ht(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-p,u),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-ht(p,-1,1)),Math.abs(p)<.9999999?(this._x=Math.atan2(d,u),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(ht(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-p,r)):(this._x=0,this._y=Math.atan2(o,u));break;case"XZY":this._z=Math.asin(-ht(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,l),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,u),this._y=0);break;default:Ye("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return wc.makeRotationFromQuaternion(e),this.setFromRotationMatrix(wc,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Ec.setFromEuler(this),this.setFromQuaternion(Ec,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Mi.DEFAULT_ORDER="XYZ";var ps=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},lu=0,Tc=new F,Zi=new Mn,Qn=new Nt,Pr=new F,Ls=new F,cu=new F,hu=new Mn,Ac=new F(1,0,0),Cc=new F(0,1,0),Rc=new F(0,0,1),Pc={type:"added"},du={type:"removed"},Ji={type:"childadded",child:null},zo={type:"childremoved",child:null},fn=class i extends kn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:lu++}),this.uuid=Ss(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new F,t=new Mi,n=new Mn,s=new F(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Nt},normalMatrix:{value:new rt}}),this.matrix=new Nt,this.matrixWorld=new Nt,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ps,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Zi.setFromAxisAngle(e,t),this.quaternion.multiply(Zi),this}rotateOnWorldAxis(e,t){return Zi.setFromAxisAngle(e,t),this.quaternion.premultiply(Zi),this}rotateX(e){return this.rotateOnAxis(Ac,e)}rotateY(e){return this.rotateOnAxis(Cc,e)}rotateZ(e){return this.rotateOnAxis(Rc,e)}translateOnAxis(e,t){return Tc.copy(e).applyQuaternion(this.quaternion),this.position.add(Tc.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Ac,e)}translateY(e){return this.translateOnAxis(Cc,e)}translateZ(e){return this.translateOnAxis(Rc,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Qn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Pr.copy(e):Pr.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Ls.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Qn.lookAt(Ls,Pr,this.up):Qn.lookAt(Pr,Ls,this.up),this.quaternion.setFromRotationMatrix(Qn),s&&(Qn.extractRotation(s.matrixWorld),Zi.setFromRotationMatrix(Qn),this.quaternion.premultiply(Zi.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(it("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Pc),Ji.child=e,this.dispatchEvent(Ji),Ji.child=null):it("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(du),zo.child=e,this.dispatchEvent(zo),zo.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Qn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Qn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Qn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Pc),Ji.child=e,this.dispatchEvent(Ji),Ji.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ls,e,cu),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ls,hu,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*s,r[13]+=n-r[1]*t-r[5]*n-r[9]*s,r[14]+=s-r[2]*t-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let p=c[l];r(e.shapes,p)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(r(e.materials,this.material[c]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];s.animations.push(r(e.animations,c))}}if(t){let o=a(e.geometries),c=a(e.materials),l=a(e.textures),h=a(e.images),p=a(e.shapes),d=a(e.skeletons),u=a(e.animations),v=a(e.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),p.length>0&&(n.shapes=p),d.length>0&&(n.skeletons=d),u.length>0&&(n.animations=u),v.length>0&&(n.nodes=v)}return n.object=s,n;function a(o){let c=[];for(let l in o){let h=o[l];delete h.metadata,c.push(h)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};fn.DEFAULT_UP=new F(0,1,0);fn.DEFAULT_MATRIX_AUTO_UPDATE=!0;fn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Qt=class extends fn{constructor(){super(),this.isGroup=!0,this.type="Group"}},uu={type:"move"},fs=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Qt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Qt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new F,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new F),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Qt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new F,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new F,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null,o=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){a=!0;for(let E of e.hand.values()){let g=t.getJointPose(E,n),f=this._getHandJoint(l,E);g!==null&&(f.matrix.fromArray(g.transform.matrix),f.matrix.decompose(f.position,f.quaternion,f.scale),f.matrixWorldNeedsUpdate=!0,f.jointRadius=g.radius),f.visible=g!==null}let h=l.joints["index-finger-tip"],p=l.joints["thumb-tip"],d=h.position.distanceTo(p.position),u=.02,v=.005;l.inputState.pinching&&d>u+v?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&d<=u-v&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.quaternion,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(uu)))}return o!==null&&(o.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Qt;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Dh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},vi={h:0,s:0,l:0},Ir={h:0,s:0,l:0};function Ho(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var mt=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=_n){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,pt.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=pt.workingColorSpace){return this.r=e,this.g=t,this.b=n,pt.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=pt.workingColorSpace){if(e=zl(e,1),t=ht(t,0,1),n=ht(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=Ho(a,r,e+1/3),this.g=Ho(a,r,e),this.b=Ho(a,r,e-1/3)}return pt.colorSpaceToWorking(this,s),this}setStyle(e,t=_n){function n(r){r!==void 0&&parseFloat(r)<1&&Ye("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Ye("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);Ye("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=_n){let n=Dh[e.toLowerCase()];return n!==void 0?this.setHex(n,t):Ye("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=ri(e.r),this.g=ri(e.g),this.b=ri(e.b),this}copyLinearToSRGB(e){return this.r=os(e.r),this.g=os(e.g),this.b=os(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=_n){return pt.workingToColorSpace(sn.copy(this),e),Math.round(ht(sn.r*255,0,255))*65536+Math.round(ht(sn.g*255,0,255))*256+Math.round(ht(sn.b*255,0,255))}getHexString(e=_n){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=pt.workingColorSpace){pt.workingToColorSpace(sn.copy(this),t);let n=sn.r,s=sn.g,r=sn.b,a=Math.max(n,s,r),o=Math.min(n,s,r),c,l,h=(o+a)/2;if(o===a)c=0,l=0;else{let p=a-o;switch(l=h<=.5?p/(a+o):p/(2-a-o),a){case n:c=(s-r)/p+(s<r?6:0);break;case s:c=(r-n)/p+2;break;case r:c=(n-s)/p+4;break}c/=6}return e.h=c,e.s=l,e.l=h,e}getRGB(e,t=pt.workingColorSpace){return pt.workingToColorSpace(sn.copy(this),t),e.r=sn.r,e.g=sn.g,e.b=sn.b,e}getStyle(e=_n){pt.workingToColorSpace(sn.copy(this),e);let t=sn.r,n=sn.g,s=sn.b;return e!==_n?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(vi),this.setHSL(vi.h+e,vi.s+t,vi.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(vi),e.getHSL(Ir);let n=ks(vi.h,Ir.h,t),s=ks(vi.s,Ir.s,t),r=ks(vi.l,Ir.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},sn=new mt;mt.NAMES=Dh;var Ys=class extends fn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Mi,this.environmentIntensity=1,this.environmentRotation=new Mi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},On=new F,ei=new F,Go=new F,ti=new F,Ki=new F,ji=new F,Ic=new F,Vo=new F,Wo=new F,Xo=new F,Yo=new Bt,qo=new Bt,$o=new Bt,si=class i{constructor(e=new F,t=new F,n=new F){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),On.subVectors(e,t),s.cross(On);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){On.subVectors(s,t),ei.subVectors(n,t),Go.subVectors(e,t);let a=On.dot(On),o=On.dot(ei),c=On.dot(Go),l=ei.dot(ei),h=ei.dot(Go),p=a*l-o*o;if(p===0)return r.set(0,0,0),null;let d=1/p,u=(l*c-o*h)*d,v=(a*h-o*c)*d;return r.set(1-u-v,v,u)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,ti)===null?!1:ti.x>=0&&ti.y>=0&&ti.x+ti.y<=1}static getInterpolation(e,t,n,s,r,a,o,c){return this.getBarycoord(e,t,n,s,ti)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,ti.x),c.addScaledVector(a,ti.y),c.addScaledVector(o,ti.z),c)}static getInterpolatedAttribute(e,t,n,s,r,a){return Yo.setScalar(0),qo.setScalar(0),$o.setScalar(0),Yo.fromBufferAttribute(e,t),qo.fromBufferAttribute(e,n),$o.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(Yo,r.x),a.addScaledVector(qo,r.y),a.addScaledVector($o,r.z),a}static isFrontFacing(e,t,n,s){return On.subVectors(n,t),ei.subVectors(e,t),On.cross(ei).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return On.subVectors(this.c,this.b),ei.subVectors(this.a,this.b),On.cross(ei).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,a,o;Ki.subVectors(s,n),ji.subVectors(r,n),Vo.subVectors(e,n);let c=Ki.dot(Vo),l=ji.dot(Vo);if(c<=0&&l<=0)return t.copy(n);Wo.subVectors(e,s);let h=Ki.dot(Wo),p=ji.dot(Wo);if(h>=0&&p<=h)return t.copy(s);let d=c*p-h*l;if(d<=0&&c>=0&&h<=0&&c-h>0)return a=c/(c-h),t.copy(n).addScaledVector(Ki,a);Xo.subVectors(e,r);let u=Ki.dot(Xo),v=ji.dot(Xo);if(v>=0&&u<=v)return t.copy(r);let E=u*l-c*v;if(E<=0&&l>=0&&v<=0)return o=l/(l-v),t.copy(n).addScaledVector(ji,o);let g=h*v-u*p;if(g<=0&&p-h>=0&&u-v>=0)return Ic.subVectors(r,s),o=(p-h)/(p-h+(u-v)),t.copy(s).addScaledVector(Ic,o);let f=1/(g+E+d);return a=E*f,o=d*f,t.copy(n).addScaledVector(Ki,a).addScaledVector(ji,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Si=class{constructor(e=new F(1/0,1/0,1/0),t=new F(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Bn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Bn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Bn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Bn):Bn.fromBufferAttribute(r,a),Bn.applyMatrix4(e.matrixWorld),this.expandByPoint(Bn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Nr.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Nr.copy(n.boundingBox)),Nr.applyMatrix4(e.matrixWorld),this.union(Nr)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Bn),Bn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Ds),Lr.subVectors(this.max,Ds),Qi.subVectors(e.a,Ds),es.subVectors(e.b,Ds),ts.subVectors(e.c,Ds),_i.subVectors(es,Qi),yi.subVectors(ts,es),Ui.subVectors(Qi,ts);let t=[0,-_i.z,_i.y,0,-yi.z,yi.y,0,-Ui.z,Ui.y,_i.z,0,-_i.x,yi.z,0,-yi.x,Ui.z,0,-Ui.x,-_i.y,_i.x,0,-yi.y,yi.x,0,-Ui.y,Ui.x,0];return!Zo(t,Qi,es,ts,Lr)||(t=[1,0,0,0,1,0,0,0,1],!Zo(t,Qi,es,ts,Lr))?!1:(Dr.crossVectors(_i,yi),t=[Dr.x,Dr.y,Dr.z],Zo(t,Qi,es,ts,Lr))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Bn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Bn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(ni[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),ni[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),ni[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),ni[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),ni[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),ni[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),ni[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),ni[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(ni),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},ni=[new F,new F,new F,new F,new F,new F,new F,new F],Bn=new F,Nr=new Si,Qi=new F,es=new F,ts=new F,_i=new F,yi=new F,Ui=new F,Ds=new F,Lr=new F,Dr=new F,Fi=new F;function Zo(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){Fi.fromArray(i,r);let o=s.x*Math.abs(Fi.x)+s.y*Math.abs(Fi.y)+s.z*Math.abs(Fi.z),c=e.dot(Fi),l=t.dot(Fi),h=n.dot(Fi);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>o)return!1}return!0}var Gt=new F,Ur=new Ze,pu=0,bn=class extends kn{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:pu++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Ah,this.updateRanges=[],this.gpuType=Hn,this.version=0,this._normalizationScale=e!==void 0?Gl(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Ur.fromBufferAttribute(this,t),Ur.applyMatrix3(e),this.setXY(t,Ur.x,Ur.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Gt.fromBufferAttribute(this,t),Gt.applyMatrix3(e),this.setXYZ(t,Gt.x,Gt.y,Gt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Gt.fromBufferAttribute(this,t),Gt.applyMatrix4(e),this.setXYZ(t,Gt.x,Gt.y,Gt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Gt.fromBufferAttribute(this,t),Gt.applyNormalMatrix(e),this.setXYZ(t,Gt.x,Gt.y,Gt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Gt.fromBufferAttribute(this,t),Gt.transformDirection(e),this.setXYZ(t,Gt.x,Gt.y,Gt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Nh(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Lh(e,this.array)}};var qs=class extends bn{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var $s=class extends bn{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var Rt=class extends bn{constructor(e,t,n){super(new Float32Array(e),t,n)}},fu=new Si,Us=new F,Jo=new F,wi=class{constructor(e=new F,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):fu.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Us.subVectors(e,this.center);let t=Us.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Us,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Jo.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Us.copy(e.center).add(Jo)),this.expandByPoint(Us.copy(e.center).sub(Jo))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},mu=0,In=new Nt,Ko=new fn,ns=new F,vn=new Si,Fs=new Si,Jt=new F,At=class i extends kn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:mu++}),this.uuid=Ss(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(zd(e)?$s:qs)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new rt().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return In.makeRotationFromQuaternion(e),this.applyMatrix4(In),this}rotateX(e){return In.makeRotationX(e),this.applyMatrix4(In),this}rotateY(e){return In.makeRotationY(e),this.applyMatrix4(In),this}rotateZ(e){return In.makeRotationZ(e),this.applyMatrix4(In),this}translate(e,t,n){return In.makeTranslation(e,t,n),this.applyMatrix4(In),this}scale(e,t,n){return In.makeScale(e,t,n),this.applyMatrix4(In),this}lookAt(e){return Ko.lookAt(e),Ko.updateMatrix(),this.applyMatrix4(Ko.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ns).negate(),this.translate(ns.x,ns.y,ns.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Rt(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&Ye("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Si);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){it("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new F(-1/0,-1/0,-1/0),new F(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];vn.setFromBufferAttribute(r),this.morphTargetsRelative?(Jt.addVectors(this.boundingBox.min,vn.min),this.boundingBox.expandByPoint(Jt),Jt.addVectors(this.boundingBox.max,vn.max),this.boundingBox.expandByPoint(Jt)):(this.boundingBox.expandByPoint(vn.min),this.boundingBox.expandByPoint(vn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&it('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new wi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){it("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new F,1/0);return}if(e){let n=this.boundingSphere.center;if(vn.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];Fs.setFromBufferAttribute(o),this.morphTargetsRelative?(Jt.addVectors(vn.min,Fs.min),vn.expandByPoint(Jt),Jt.addVectors(vn.max,Fs.max),vn.expandByPoint(Jt)):(vn.expandByPoint(Fs.min),vn.expandByPoint(Fs.max))}vn.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)Jt.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(Jt));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],c=this.morphTargetsRelative;for(let l=0,h=o.count;l<h;l++)Jt.fromBufferAttribute(o,l),c&&(ns.fromBufferAttribute(e,l),Jt.add(ns)),s=Math.max(s,n.distanceToSquared(Jt))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&it('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){it("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new bn(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],c=[],l=new Uint8Array(n.count);for(let P=0;P<n.count;P++)o[P]=new F,c[P]=new F;let h=new F,p=new F,d=new F,u=new Ze,v=new Ze,E=new Ze,g=new F,f=new F;function _(P,I,O){l[P]=l[I]=l[O]=1,h.fromBufferAttribute(n,P),p.fromBufferAttribute(n,I),d.fromBufferAttribute(n,O),u.fromBufferAttribute(r,P),v.fromBufferAttribute(r,I),E.fromBufferAttribute(r,O),p.sub(h),d.sub(h),v.sub(u),E.sub(u);let k=1/(v.x*E.y-E.x*v.y);isFinite(k)&&(g.copy(p).multiplyScalar(E.y).addScaledVector(d,-v.y).multiplyScalar(k),f.copy(d).multiplyScalar(v.x).addScaledVector(p,-E.x).multiplyScalar(k),o[P].add(g),o[I].add(g),o[O].add(g),c[P].add(f),c[I].add(f),c[O].add(f))}let A=this.groups;A.length===0&&(A=[{start:0,count:e.count}]);for(let P=0,I=A.length;P<I;++P){let O=A[P],k=O.start,X=O.count;for(let U=k,R=k+X;U<R;U+=3)_(e.getX(U+0),e.getX(U+1),e.getX(U+2))}let y=new F,T=new F,b=new F,m=new F;function w(P){b.fromBufferAttribute(s,P),m.copy(b);let I=o[P];y.copy(I),y.sub(b.multiplyScalar(b.dot(I))).normalize(),T.crossVectors(m,I);let k=T.dot(c[P])<0?-1:1;a.setXYZW(P,y.x,y.y,y.z,k)}for(let P=0,I=n.count;P<I;++P)l[P]&&w(P);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new bn(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,u=n.count;d<u;d++)n.setXYZ(d,0,0,0);let s=new F,r=new F,a=new F,o=new F,c=new F,l=new F,h=new F,p=new F;if(e)for(let d=0,u=e.count;d<u;d+=3){let v=e.getX(d+0),E=e.getX(d+1),g=e.getX(d+2);s.fromBufferAttribute(t,v),r.fromBufferAttribute(t,E),a.fromBufferAttribute(t,g),h.subVectors(a,r),p.subVectors(s,r),h.cross(p),o.fromBufferAttribute(n,v),c.fromBufferAttribute(n,E),l.fromBufferAttribute(n,g),o.add(h),c.add(h),l.add(h),n.setXYZ(v,o.x,o.y,o.z),n.setXYZ(E,c.x,c.y,c.z),n.setXYZ(g,l.x,l.y,l.z)}else for(let d=0,u=t.count;d<u;d+=3)s.fromBufferAttribute(t,d+0),r.fromBufferAttribute(t,d+1),a.fromBufferAttribute(t,d+2),h.subVectors(a,r),p.subVectors(s,r),h.cross(p),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Jt.fromBufferAttribute(e,t),Jt.normalize(),e.setXYZ(t,Jt.x,Jt.y,Jt.z)}toNonIndexed(){function e(o,c){let l=o.array,h=o.itemSize,p=o.normalized,d=new l.constructor(c.length*h),u=0,v=0;for(let E=0,g=c.length;E<g;E++){o.isInterleavedBufferAttribute?u=c[E]*o.data.stride+o.offset:u=c[E]*h;for(let f=0;f<h;f++)d[v++]=l[u++]}return new bn(d,h,p)}if(this.index===null)return Ye("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let o in s){let c=s[o],l=e(c,n);t.setAttribute(o,l)}let r=this.morphAttributes;for(let o in r){let c=[],l=r[o];for(let h=0,p=l.length;h<p;h++){let d=l[h],u=e(d,n);c.push(u)}t.morphAttributes[o]=c}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,c=a.length;o<c;o++){let l=a[o];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let l=n[c];e.data.attributes[c]=l.toJSON(e.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let p=0,d=l.length;p<d;p++){let u=l[p];h.push(u.toJSON(e.data))}h.length>0&&(s[c]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let l in s){let h=s[l];this.setAttribute(l,h.clone(t))}let r=e.morphAttributes;for(let l in r){let h=[],p=r[l];for(let d=0,u=p.length;d<u;d++)h.push(p[d].clone(t));this.morphAttributes[l]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let l=0,h=a.length;l<h;l++){let p=a[l];this.addGroup(p.start,p.count,p.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var jo=new F,gu=new F,xu=new rt,yn=class{constructor(e=new F(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=jo.subVectors(n,t).cross(gu.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let s=e.delta(jo),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(s,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||xu.getNormalMatrix(e),s=this.coplanarPoint(jo).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},vu=0,oi=class extends kn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:vu++}),this.uuid=Ss(),this.name="",this.type="Material",this.blending=ys,this.side=Yn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=gl,this.blendDst=xl,this.blendEquation=Hi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new mt(0,0,0),this.blendAlpha=0,this.depthFunc=ls,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=bh,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ia,this.stencilZFail=ia,this.stencilZPass=ia,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){Ye(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Ye(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let c=r[o];delete c.metadata,a.push(c)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new mt().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new yn().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Ze().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Ze().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}};var ii=new F,Qo=new F,Fr=new F,Or=new F,li=class{constructor(e=new F,t=new F(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,ii)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=ii.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(ii.copy(this.origin).addScaledVector(this.direction,t),ii.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Qo.copy(e).add(t).multiplyScalar(.5),Fr.copy(t).sub(e).normalize(),Or.copy(this.origin).sub(Qo);let r=e.distanceTo(t)*.5,a=-this.direction.dot(Fr),o=Or.dot(this.direction),c=-Or.dot(Fr),l=Or.lengthSq(),h=Math.abs(1-a*a),p,d,u,v;if(h>0)if(p=a*c-o,d=a*o-c,v=r*h,p>=0)if(d>=-v)if(d<=v){let E=1/h;p*=E,d*=E,u=p*(p+a*d+2*o)+d*(a*p+d+2*c)+l}else d=r,p=Math.max(0,-(a*d+o)),u=-p*p+d*(d+2*c)+l;else d=-r,p=Math.max(0,-(a*d+o)),u=-p*p+d*(d+2*c)+l;else d<=-v?(p=Math.max(0,-(-a*r+o)),d=p>0?-r:Math.min(Math.max(-r,-c),r),u=-p*p+d*(d+2*c)+l):d<=v?(p=0,d=Math.min(Math.max(-r,-c),r),u=d*(d+2*c)+l):(p=Math.max(0,-(a*r+o)),d=p>0?r:Math.min(Math.max(-r,-c),r),u=-p*p+d*(d+2*c)+l);else d=a>0?-r:r,p=Math.max(0,-(a*d+o)),u=-p*p+d*(d+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,p),s&&s.copy(Qo).addScaledVector(Fr,d),u}intersectSphere(e,t){if(e.radius<0)return null;ii.subVectors(e.center,this.origin);let n=ii.dot(this.direction),s=ii.dot(ii)-n*n,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,c=n+a;return c<0?null:o<0?this.at(c,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,c,l=1/this.direction.x,h=1/this.direction.y,p=1/this.direction.z,d=this.origin;return l>=0?(n=(e.min.x-d.x)*l,s=(e.max.x-d.x)*l):(n=(e.max.x-d.x)*l,s=(e.min.x-d.x)*l),h>=0?(r=(e.min.y-d.y)*h,a=(e.max.y-d.y)*h):(r=(e.max.y-d.y)*h,a=(e.min.y-d.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),p>=0?(o=(e.min.z-d.z)*p,c=(e.max.z-d.z)*p):(o=(e.max.z-d.z)*p,c=(e.min.z-d.z)*p),n>c||o>s)||((o>n||n!==n)&&(n=o),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,ii)!==null}intersectTriangle(e,t,n,s,r){let a=this.origin,o=this.direction,c=o.x,l=o.y,h=o.z,p=e.x-a.x,d=e.y-a.y,u=e.z-a.z,v=t.x-a.x,E=t.y-a.y,g=t.z-a.z,f=n.x-a.x,_=n.y-a.y,A=n.z-a.z,y=Math.abs(c),T=Math.abs(l),b=Math.abs(h),m,w,P,I,O,k,X,U,R,G,V,te;if(y>=T&&y>=b?(P=c,k=p,R=v,te=f,c>=0?(m=l,w=h,I=d,O=u,X=E,U=g,G=_,V=A):(m=h,w=l,I=u,O=d,X=g,U=E,G=A,V=_)):T>=b?(P=l,k=d,R=E,te=_,l>=0?(m=h,w=c,I=u,O=p,X=g,U=v,G=A,V=f):(m=c,w=h,I=p,O=u,X=v,U=g,G=f,V=A)):(P=h,k=u,R=g,te=A,h>=0?(m=c,w=l,I=p,O=d,X=v,U=E,G=f,V=_):(m=l,w=c,I=d,O=p,X=E,U=v,G=_,V=f)),P===0)return null;let q=m/P,Q=w/P,ie=1/P,Re=I-q*k,Le=O-Q*k,Z=X-q*R,se=U-Q*R,Te=G-q*te,Oe=V-Q*te,pe=Te*se-Oe*Z,ye=Re*Oe-Le*Te,He=Z*Le-se*Re;if(s){if(pe<0||ye<0||He<0)return null}else if((pe<0||ye<0||He<0)&&(pe>0||ye>0||He>0))return null;let oe=pe+ye+He;if(oe===0)return null;let Ae=ie*(pe*k+ye*R+He*te);return(oe>0?Ae<0:Ae>0)?null:this.at(Ae/oe,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ci=class extends oi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new mt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Mi,this.combine=vl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Nc=new Nt,Oi=new li,Br=new wi,Lc=new F,kr=new F,zr=new F,Hr=new F,el=new F,Gr=new F,Dc=new F,Vr=new F,dn=class extends fn{constructor(e=new At,t=new ci){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let o=this.morphTargetInfluences;if(r&&o){Gr.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let h=o[c],p=r[c];h!==0&&(el.fromBufferAttribute(p,e),a?Gr.addScaledVector(el,h):Gr.addScaledVector(el.sub(t),h))}t.add(Gr)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Br.copy(n.boundingSphere),Br.applyMatrix4(r),Oi.copy(e.ray).recast(e.near),!(Br.containsPoint(Oi.origin)===!1&&(Oi.intersectSphere(Br,Lc)===null||Oi.origin.distanceToSquared(Lc)>(e.far-e.near)**2))&&(Nc.copy(r).invert(),Oi.copy(e.ray).applyMatrix4(Nc),!(n.boundingBox!==null&&Oi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Oi)))}_computeIntersections(e,t,n){let s,r=this.geometry,a=this.material,o=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,p=r.attributes.normal,d=r.groups,u=r.drawRange;if(o!==null)if(Array.isArray(a))for(let v=0,E=d.length;v<E;v++){let g=d[v],f=a[g.materialIndex],_=Math.max(g.start,u.start),A=Math.min(o.count,Math.min(g.start+g.count,u.start+u.count));for(let y=_,T=A;y<T;y+=3){let b=o.getX(y),m=o.getX(y+1),w=o.getX(y+2);s=Wr(this,f,e,n,l,h,p,b,m,w),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let v=Math.max(0,u.start),E=Math.min(o.count,u.start+u.count);for(let g=v,f=E;g<f;g+=3){let _=o.getX(g),A=o.getX(g+1),y=o.getX(g+2);s=Wr(this,a,e,n,l,h,p,_,A,y),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(a))for(let v=0,E=d.length;v<E;v++){let g=d[v],f=a[g.materialIndex],_=Math.max(g.start,u.start),A=Math.min(c.count,Math.min(g.start+g.count,u.start+u.count));for(let y=_,T=A;y<T;y+=3){let b=y,m=y+1,w=y+2;s=Wr(this,f,e,n,l,h,p,b,m,w),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let v=Math.max(0,u.start),E=Math.min(c.count,u.start+u.count);for(let g=v,f=E;g<f;g+=3){let _=g,A=g+1,y=g+2;s=Wr(this,a,e,n,l,h,p,_,A,y),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}}};function _u(i,e,t,n,s,r,a,o){let c;if(e.side===un?c=n.intersectTriangle(a,r,s,!0,o):c=n.intersectTriangle(s,r,a,e.side===Yn,o),c===null)return null;Vr.copy(o),Vr.applyMatrix4(i.matrixWorld);let l=t.ray.origin.distanceTo(Vr);return l<t.near||l>t.far?null:{distance:l,point:Vr.clone(),object:i}}function Wr(i,e,t,n,s,r,a,o,c,l){i.getVertexPosition(o,kr),i.getVertexPosition(c,zr),i.getVertexPosition(l,Hr);let h=_u(i,e,t,n,kr,zr,Hr,Dc);if(h){let p=new F;si.getBarycoord(Dc,kr,zr,Hr,p),s&&(h.uv=si.getInterpolatedAttribute(s,o,c,l,p,new Ze)),r&&(h.uv1=si.getInterpolatedAttribute(r,o,c,l,p,new Ze)),a&&(h.normal=si.getInterpolatedAttribute(a,o,c,l,p,new F),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let d={a:o,b:c,c:l,normal:new F,materialIndex:0};si.getNormal(kr,zr,Hr,d.normal),h.face=d,h.barycoord=p}return h}var ga=class extends hn{constructor(e=null,t=1,n=1,s,r,a,o,c,l=Kt,h=Kt,p,d){super(null,a,o,c,l,h,s,r,p,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Bi=new wi,yu=new Ze(.5,.5),Xr=new F,ki=class{constructor(e=new yn,t=new yn,n=new yn,s=new yn,r=new yn,a=new yn){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Ln,n=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],c=r[2],l=r[3],h=r[4],p=r[5],d=r[6],u=r[7],v=r[8],E=r[9],g=r[10],f=r[11],_=r[12],A=r[13],y=r[14],T=r[15];if(s[0].setComponents(l-a,u-h,f-v,T-_).normalize(),s[1].setComponents(l+a,u+h,f+v,T+_).normalize(),s[2].setComponents(l+o,u+p,f+E,T+A).normalize(),s[3].setComponents(l-o,u-p,f-E,T-A).normalize(),n)s[4].setComponents(c,d,g,y).normalize(),s[5].setComponents(l-c,u-d,f-g,T-y).normalize();else if(s[4].setComponents(l-c,u-d,f-g,T-y).normalize(),t===Ln)s[5].setComponents(l+c,u+d,f+g,T+y).normalize();else if(t===Vs)s[5].setComponents(c,d,g,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Bi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Bi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Bi)}intersectsSprite(e){Bi.center.set(0,0,0);let t=yu.distanceTo(e.center);return Bi.radius=.7071067811865476+t,Bi.applyMatrix4(e.matrixWorld),this.intersectsSphere(Bi)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(Xr.x=s.normal.x>0?e.max.x:e.min.x,Xr.y=s.normal.y>0?e.max.y:e.min.y,Xr.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Xr)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Uc=new Nt,xa=class i{constructor(){this.coordinateSystem=Ln,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let s=0;s<t.length;s++){let r=t[s];Uc.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new ki),n[s].setFromProjectionMatrix(Uc,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new ki),t[s].copy(n[s]);return this._count=e._count,this}clone(){return new i().copy(this)}};var Vt=class extends oi{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new mt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},va=new F,_a=new F,Fc=new Nt,Os=new li,Yr=new wi,tl=new F,Oc=new F,wn=class extends fn{constructor(e=new At,t=new Vt){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)va.fromBufferAttribute(t,s-1),_a.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=va.distanceTo(_a);e.setAttribute("lineDistance",new Rt(n,1))}else Ye("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Yr.copy(n.boundingSphere),Yr.applyMatrix4(s),Yr.radius+=r,e.ray.intersectsSphere(Yr)===!1)return;Fc.copy(s).invert(),Os.copy(e.ray).applyMatrix4(Fc);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=this.isLineSegments?2:1,h=n.index,d=n.attributes.position;if(h!==null){let u=Math.max(0,a.start),v=Math.min(h.count,a.start+a.count);for(let E=u,g=v-1;E<g;E+=l){let f=h.getX(E),_=h.getX(E+1),A=qr(this,e,Os,c,f,_,E);A&&t.push(A)}if(this.isLineLoop){let E=h.getX(v-1),g=h.getX(u),f=qr(this,e,Os,c,E,g,v-1);f&&t.push(f)}}else{let u=Math.max(0,a.start),v=Math.min(d.count,a.start+a.count);for(let E=u,g=v-1;E<g;E+=l){let f=qr(this,e,Os,c,E,E+1,E);f&&t.push(f)}if(this.isLineLoop){let E=qr(this,e,Os,c,v-1,u,v-1);E&&t.push(E)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function qr(i,e,t,n,s,r,a){let o=i.geometry.attributes.position;if(va.fromBufferAttribute(o,s),_a.fromBufferAttribute(o,r),t.distanceSqToSegment(va,_a,tl,Oc)>n)return;tl.applyMatrix4(i.matrixWorld);let l=e.ray.origin.distanceTo(tl);if(!(l<e.near||l>e.far))return{distance:l,point:Oc.clone().applyMatrix4(i.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:i}}var Bc=new F,kc=new F,Ei=class extends wn{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)Bc.fromBufferAttribute(t,s),kc.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+Bc.distanceTo(kc);e.setAttribute("lineDistance",new Rt(n,1))}else Ye("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var ms=class extends oi{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new mt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},zc=new Nt,ll=new li,$r=new wi,Zr=new F,Zs=class extends fn{constructor(e=new At,t=new ms){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),$r.copy(n.boundingSphere),$r.applyMatrix4(s),$r.radius+=r,e.ray.intersectsSphere($r)===!1)return;zc.copy(s).invert(),ll.copy(e.ray).applyMatrix4(zc);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=n.index,p=n.attributes.position;if(l!==null){let d=Math.max(0,a.start),u=Math.min(l.count,a.start+a.count);for(let v=d,E=u;v<E;v++){let g=l.getX(v);Zr.fromBufferAttribute(p,g),Hc(Zr,g,c,s,e,t,this)}}else{let d=Math.max(0,a.start),u=Math.min(p.count,a.start+a.count);for(let v=d,E=u;v<E;v++)Zr.fromBufferAttribute(p,v),Hc(Zr,v,c,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Hc(i,e,t,n,s,r,a){let o=ll.distanceSqToPoint(i);if(o<t){let c=new F;ll.closestPointToPoint(i,c),c.applyMatrix4(n);let l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(o),point:c,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var Js=class extends hn{constructor(e=[],t=Gi,n,s,r,a,o,c,l,h){super(e,t,n,s,r,a,o,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Ks=class extends hn{constructor(e,t,n,s,r,a,o,c,l){super(e,t,n,s,r,a,o,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}};var hi=class extends hn{constructor(e,t,n=zn,s,r,a,o=Kt,c=Kt,l,h=ai,p=1){if(h!==ai&&h!==ui)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:e,height:t,depth:p};super(d,s,r,a,o,c,h,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new us(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},js=class extends hi{constructor(e,t=zn,n=Gi,s,r,a=Kt,o=Kt,c,l=ai){let h={width:e,height:e,depth:1},p=[h,h,h,h,h,h];super(e,e,t,n,s,r,a,o,c,l),this.image=p,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Qs=class extends hn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},gs=class i extends At{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let c=[],l=[],h=[],p=[],d=0,u=0;v("z","y","x",-1,-1,n,t,e,a,r,0),v("z","y","x",1,-1,n,t,-e,a,r,1),v("x","z","y",1,1,e,n,t,s,a,2),v("x","z","y",1,-1,e,n,-t,s,a,3),v("x","y","z",1,-1,e,t,n,s,r,4),v("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new Rt(l,3)),this.setAttribute("normal",new Rt(h,3)),this.setAttribute("uv",new Rt(p,2));function v(E,g,f,_,A,y,T,b,m,w,P){let I=y/m,O=T/w,k=y/2,X=T/2,U=b/2,R=m+1,G=w+1,V=0,te=0,q=new F;for(let Q=0;Q<G;Q++){let ie=Q*O-X;for(let Re=0;Re<R;Re++){let Le=Re*I-k;q[E]=Le*_,q[g]=ie*A,q[f]=U,l.push(q.x,q.y,q.z),q[E]=0,q[g]=0,q[f]=b>0?1:-1,h.push(q.x,q.y,q.z),p.push(Re/m),p.push(1-Q/w),V+=1}}for(let Q=0;Q<w;Q++)for(let ie=0;ie<m;ie++){let Re=d+ie+R*Q,Le=d+ie+R*(Q+1),Z=d+(ie+1)+R*(Q+1),se=d+(ie+1)+R*Q;c.push(Re,Le,se),c.push(Le,Z,se),te+=6}o.addGroup(u,te,P),u+=te,d+=V}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var er=class i extends At{constructor(e=1,t=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:s},t=Math.max(3,t);let r=[],a=[],o=[],c=[],l=new F,h=new Ze;a.push(0,0,0),o.push(0,0,1),c.push(.5,.5);for(let p=0,d=3;p<=t;p++,d+=3){let u=n+p/t*s;l.x=e*Math.cos(u),l.y=e*Math.sin(u),a.push(l.x,l.y,l.z),o.push(0,0,1),h.x=(a[d]/e+1)/2,h.y=(a[d+1]/e+1)/2,c.push(h.x,h.y)}for(let p=1;p<=t;p++)r.push(p,p+1,0);this.setIndex(r),this.setAttribute("position",new Rt(a,3)),this.setAttribute("normal",new Rt(o,3)),this.setAttribute("uv",new Rt(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.segments,e.thetaStart,e.thetaLength)}},tr=class i extends At{constructor(e=1,t=1,n=1,s=32,r=1,a=!1,o=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:c};let l=this;s=Math.floor(s),r=Math.floor(r);let h=[],p=[],d=[],u=[],v=0,E=[],g=n/2,f=0;_(),a===!1&&(e>0&&A(!0),t>0&&A(!1)),this.setIndex(h),this.setAttribute("position",new Rt(p,3)),this.setAttribute("normal",new Rt(d,3)),this.setAttribute("uv",new Rt(u,2));function _(){let y=new F,T=new F,b=0,m=(t-e)/n;for(let w=0;w<=r;w++){let P=[],I=w/r,O=I*(t-e)+e;for(let k=0;k<=s;k++){let X=k/s,U=X*c+o,R=Math.sin(U),G=Math.cos(U);T.x=O*R,T.y=-I*n+g,T.z=O*G,p.push(T.x,T.y,T.z),y.set(R,m,G).normalize(),d.push(y.x,y.y,y.z),u.push(X,1-I),P.push(v++)}E.push(P)}for(let w=0;w<s;w++)for(let P=0;P<r;P++){let I=E[P][w],O=E[P+1][w],k=E[P+1][w+1],X=E[P][w+1];(e>0||P!==0)&&(h.push(I,O,X),b+=3),(t>0||P!==r-1)&&(h.push(O,k,X),b+=3)}l.addGroup(f,b,0),f+=b}function A(y){let T=v,b=new Ze,m=new F,w=0,P=y===!0?e:t,I=y===!0?1:-1;for(let k=1;k<=s;k++)p.push(0,g*I,0),d.push(0,I,0),u.push(.5,.5),v++;let O=v;for(let k=0;k<=s;k++){let U=k/s*c+o,R=Math.cos(U),G=Math.sin(U);m.x=P*G,m.y=g*I,m.z=P*R,p.push(m.x,m.y,m.z),d.push(0,I,0),b.x=R*.5+.5,b.y=G*.5*I+.5,u.push(b.x,b.y),v++}for(let k=0;k<s;k++){let X=T+k,U=O+k;y===!0?h.push(U,U+1,X):h.push(U+1,U,X),w+=3}l.addGroup(f,w,y===!0?1:2),f+=w}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var ya=class i extends At{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};let r=[],a=[];o(s),l(n),h(),this.setAttribute("position",new Rt(r,3)),this.setAttribute("normal",new Rt(r.slice(),3)),this.setAttribute("uv",new Rt(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(_){let A=new F,y=new F,T=new F;for(let b=0;b<t.length;b+=3)u(t[b+0],A),u(t[b+1],y),u(t[b+2],T),c(A,y,T,_)}function c(_,A,y,T){let b=T+1,m=[];for(let w=0;w<=b;w++){m[w]=[];let P=_.clone().lerp(y,w/b),I=A.clone().lerp(y,w/b),O=b-w;for(let k=0;k<=O;k++)k===0&&w===b?m[w][k]=P:m[w][k]=P.clone().lerp(I,k/O)}for(let w=0;w<b;w++)for(let P=0;P<2*(b-w)-1;P++){let I=Math.floor(P/2);P%2===0?(d(m[w][I+1]),d(m[w+1][I]),d(m[w][I])):(d(m[w][I+1]),d(m[w+1][I+1]),d(m[w+1][I]))}}function l(_){let A=new F;for(let y=0;y<r.length;y+=3)A.x=r[y+0],A.y=r[y+1],A.z=r[y+2],A.normalize().multiplyScalar(_),r[y+0]=A.x,r[y+1]=A.y,r[y+2]=A.z}function h(){let _=new F;for(let A=0;A<r.length;A+=3){_.x=r[A+0],_.y=r[A+1],_.z=r[A+2];let y=g(_)/2/Math.PI+.5,T=f(_)/Math.PI+.5;a.push(y,1-T)}v(),p()}function p(){for(let _=0;_<a.length;_+=6){let A=a[_+0],y=a[_+2],T=a[_+4],b=Math.max(A,y,T),m=Math.min(A,y,T);b>.9&&m<.1&&(A<.2&&(a[_+0]+=1),y<.2&&(a[_+2]+=1),T<.2&&(a[_+4]+=1))}}function d(_){r.push(_.x,_.y,_.z)}function u(_,A){let y=_*3;A.x=e[y+0],A.y=e[y+1],A.z=e[y+2]}function v(){let _=new F,A=new F,y=new F,T=new F,b=new Ze,m=new Ze,w=new Ze;for(let P=0,I=0;P<r.length;P+=9,I+=6){_.set(r[P+0],r[P+1],r[P+2]),A.set(r[P+3],r[P+4],r[P+5]),y.set(r[P+6],r[P+7],r[P+8]),b.set(a[I+0],a[I+1]),m.set(a[I+2],a[I+3]),w.set(a[I+4],a[I+5]),T.copy(_).add(A).add(y).divideScalar(3);let O=g(T);E(b,I+0,_,O),E(m,I+2,A,O),E(w,I+4,y,O)}}function E(_,A,y,T){T<0&&_.x===1&&(a[A]=_.x-1),y.x===0&&y.z===0&&(a[A]=T/2/Math.PI+.5)}function g(_){return Math.atan2(_.z,-_.x)}function f(_){return Math.atan2(-_.y,Math.sqrt(_.x*_.x+_.z*_.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.vertices,e.indices,e.radius,e.detail)}};var Jr=new F,Kr=new F,nl=new F,jr=new si,nr=class extends At{constructor(e=null,t=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:e,thresholdAngle:t},e!==null){let s=Math.pow(10,4),r=Math.cos(as*t),a=e.getIndex(),o=e.getAttribute("position"),c=a?a.count:o.count,l=[0,0,0],h=["a","b","c"],p=new Array(3),d=new Map,u=[];for(let v=0;v<c;v+=3){a?(l[0]=a.getX(v),l[1]=a.getX(v+1),l[2]=a.getX(v+2)):(l[0]=v,l[1]=v+1,l[2]=v+2);let{a:E,b:g,c:f}=jr;if(E.fromBufferAttribute(o,l[0]),g.fromBufferAttribute(o,l[1]),f.fromBufferAttribute(o,l[2]),jr.getNormal(nl),p[0]=`${Math.round(E.x*s)},${Math.round(E.y*s)},${Math.round(E.z*s)}`,p[1]=`${Math.round(g.x*s)},${Math.round(g.y*s)},${Math.round(g.z*s)}`,p[2]=`${Math.round(f.x*s)},${Math.round(f.y*s)},${Math.round(f.z*s)}`,!(p[0]===p[1]||p[1]===p[2]||p[2]===p[0]))for(let _=0;_<3;_++){let A=(_+1)%3,y=p[_],T=p[A],b=jr[h[_]],m=jr[h[A]],w=`${y}_${T}`,P=`${T}_${y}`,I=d.get(P);I?(nl.dot(I.normal)<=r&&(u.push(b.x,b.y,b.z),u.push(m.x,m.y,m.z)),d.set(P,null)):d.has(w)||d.set(w,{index0:l[_],index1:l[A],normal:nl.clone()})}}for(let v of d.values())if(v){let{index0:E,index1:g}=v;Jr.fromBufferAttribute(o,E),Kr.fromBufferAttribute(o,g),u.push(Jr.x,Jr.y,Jr.z),u.push(Kr.x,Kr.y,Kr.z)}this.setAttribute("position",new Rt(u,3))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}},ba=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Ye("Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,s=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),s=0,r=n.length,a;t?a=t:a=e*n[r-1];let o=0,c=r-1,l;for(;o<=c;)if(s=Math.floor(o+(c-o)/2),l=n[s]-a,l<0)o=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,n[s]===a)return s/(r-1);let h=n[s],d=n[s+1]-h,u=(a-h)/d;return(s+u)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),c=t||(a.isVector2?new Ze:new F);return c.copy(o).sub(a).normalize(),c}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new F,s=[],r=[],a=[],o=new F,c=new Nt;for(let u=0;u<=e;u++){let v=u/e;s[u]=this.getTangentAt(v,new F)}r[0]=new F,a[0]=new F;let l=Number.MAX_VALUE,h=Math.abs(s[0].x),p=Math.abs(s[0].y),d=Math.abs(s[0].z);h<=l&&(l=h,n.set(1,0,0)),p<=l&&(l=p,n.set(0,1,0)),d<=l&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let u=1;u<=e;u++){if(r[u]=r[u-1].clone(),a[u]=a[u-1].clone(),o.crossVectors(s[u-1],s[u]),o.length()>Number.EPSILON){o.normalize();let v=Math.acos(ht(s[u-1].dot(s[u]),-1,1));r[u].applyMatrix4(c.makeRotationAxis(o,v))}a[u].crossVectors(s[u],r[u])}if(t===!0){let u=Math.acos(ht(r[0].dot(r[e]),-1,1));u/=e,s[0].dot(o.crossVectors(r[0],r[e]))>0&&(u=-u);for(let v=1;v<=e;v++)r[v].applyMatrix4(c.makeRotationAxis(s[v],u*v)),a[v].crossVectors(s[v],r[v])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}};function bu(i,e){let t=1-i;return t*t*e}function Mu(i,e){return 2*(1-i)*i*e}function Su(i,e){return i*i*e}function il(i,e,t,n){return bu(i,e)+Mu(i,t)+Su(i,n)}var ir=class extends ba{constructor(e=new F,t=new F,n=new F){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new F){let n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(il(e,s.x,r.x,a.x),il(e,s.y,r.y,a.y),il(e,s.z,r.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}};var sr=class i extends ya{constructor(e=1,t=0){let n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,s,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}},rr=class i extends At{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(n),c=Math.floor(s),l=o+1,h=c+1,p=e/o,d=t/c,u=[],v=[],E=[],g=[];for(let f=0;f<h;f++){let _=f*d-a;for(let A=0;A<l;A++){let y=A*p-r;v.push(y,-_,0),E.push(0,0,1),g.push(A/o),g.push(1-f/c)}}for(let f=0;f<c;f++)for(let _=0;_<o;_++){let A=_+l*f,y=_+l*(f+1),T=_+1+l*(f+1),b=_+1+l*f;u.push(A,y,b),u.push(y,T,b)}this.setIndex(u),this.setAttribute("position",new Rt(v,3)),this.setAttribute("normal",new Rt(E,3)),this.setAttribute("uv",new Rt(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}};var ar=class i extends At{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let c=Math.min(a+o,Math.PI),l=0,h=[],p=new F,d=new F,u=[],v=[],E=[],g=[];for(let f=0;f<=n;f++){let _=[],A=f/n,y=a+A*o,T=e*Math.cos(y),b=Math.sqrt(e*e-T*T),m=0;f===0&&a===0?m=.5/t:f===n&&c===Math.PI&&(m=-.5/t);for(let w=0;w<=t;w++){let P=w/t,I=s+P*r;p.x=-b*Math.cos(I),p.y=T,p.z=b*Math.sin(I),v.push(p.x,p.y,p.z),d.copy(p).normalize(),E.push(d.x,d.y,d.z),g.push(P+m,1-A),_.push(l++)}h.push(_)}for(let f=0;f<n;f++)for(let _=0;_<t;_++){let A=h[f][_+1],y=h[f][_],T=h[f+1][_],b=h[f+1][_+1];(f!==0||a>0)&&u.push(A,y,b),(f!==n-1||c<Math.PI)&&u.push(y,T,b)}this.setIndex(u),this.setAttribute("position",new Rt(v,3)),this.setAttribute("normal",new Rt(E,3)),this.setAttribute("uv",new Rt(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};function Wi(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];if(Gc(s))s.isRenderTargetTexture?(Ye("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone();else if(Array.isArray(s))if(Gc(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();e[t][n]=r}else e[t][n]=s.slice();else e[t][n]=s}}return e}function rn(i){let e={};for(let t=0;t<i.length;t++){let n=Wi(i[t]);for(let s in n)e[s]=n[s]}return e}function Gc(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function wu(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Wl(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:pt.workingColorSpace}var Uh={clone:Wi,merge:rn},Eu=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Tu=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Xn=class extends oi{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Eu,this.fragmentShader=Tu,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Wi(e.uniforms),this.uniformsGroups=wu(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let s=e.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=t[s.value]||null;break;case"c":this.uniforms[n].value=new mt().setHex(s.value);break;case"v2":this.uniforms[n].value=new Ze().fromArray(s.value);break;case"v3":this.uniforms[n].value=new F().fromArray(s.value);break;case"v4":this.uniforms[n].value=new Bt().fromArray(s.value);break;case"m3":this.uniforms[n].value=new rt().fromArray(s.value);break;case"m4":this.uniforms[n].value=new Nt().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Ma=class extends Xn{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var Sa=class extends oi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=_h,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},wa=class extends oi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};var or=class extends Vt{constructor(e){super(),this.isLineDashedMaterial=!0,this.type="LineDashedMaterial",this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(e)}copy(e){return super.copy(e),this.scale=e.scale,this.dashSize=e.dashSize,this.gapSize=e.gapSize,this}};function is(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function Qr(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var Ti=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let a;t:{i:if(!(e<s)){for(let o=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=t[++n],e<s)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(n=2,r=o);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=t[--n-1],e>=r)break e}a=n,n=0;break t}break n}for(;n<a;){let o=n+a>>>1;e<t[o]?a=o:n=o+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=n[r+a];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Ea=class extends Ti{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:rl,endingEnd:rl}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],c=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case al:r=e,o=2*t-n;break;case ol:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=n}if(c===void 0)switch(this.getSettings_().endingEnd){case al:a=e,c=2*n-t;break;case ol:a=1,c=n+s[1]-s[0];break;default:a=e-1,c=t}let l=(n-t)*.5,h=this.valueSize;this._weightPrev=l/(t-o),this._weightNext=l/(c-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,h=this._offsetPrev,p=this._offsetNext,d=this._weightPrev,u=this._weightNext,v=(n-t)/(s-t),E=v*v,g=E*v,f=-d*g+2*d*E-d*v,_=(1+d)*g+(-1.5-2*d)*E+(-.5+d)*v+1,A=(-1-u)*g+(1.5+u)*E+.5*v,y=u*g-u*E;for(let T=0;T!==o;++T)r[T]=f*a[h+T]+_*a[l+T]+A*a[c+T]+y*a[p+T];return r}},Ta=class extends Ti{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,h=(n-t)/(s-t),p=1-h;for(let d=0;d!==o;++d)r[d]=a[l+d]*p+a[c+d]*h;return r}},Aa=class extends Ti{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},Ca=class extends Ti{interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,h=this.inTangents,p=this.outTangents;if(!h||!p){let v=(n-t)/(s-t),E=1-v;for(let g=0;g!==o;++g)r[g]=a[l+g]*E+a[c+g]*v;return r}let d=o*2,u=e-1;for(let v=0;v!==o;++v){let E=a[l+v],g=a[c+v],f=u*d+v*2,_=p[f],A=p[f+1],y=e*d+v*2,T=h[y],b=h[y+1],m=Cu(n,t,_,T,s);r[v]=Fh(m,E,A,b,g)}return r}};function Fh(i,e,t,n,s){let r=1-i;return r*r*r*e+3*r*r*i*t+3*r*i*i*n+i*i*i*s}function Au(i,e,t,n,s){let r=1-i;return 3*r*r*(t-e)+6*r*i*(n-t)+3*i*i*(s-n)}function Cu(i,e,t,n,s){let r=(i-e)/(s-e);for(let a=0;a<8;a++){let o=Fh(r,e,t,n,s)-i;if(Math.abs(o)<1e-10)break;let c=Au(r,e,t,n,s);if(Math.abs(c)<1e-10)break;r=Math.max(0,Math.min(1,r-o/c))}return r}var En=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=is(t,this.TimeBufferType),this.values=is(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:is(e.times,Array),values:is(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s),Qr(e.settings)&&(n.settings={inTangents:is(e.settings.inTangents,Array),outTangents:is(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Aa(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Ta(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Ea(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Ca(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case zs:t=this.InterpolantFactoryMethodDiscrete;break;case ua:t=this.InterpolantFactoryMethodLinear;break;case na:t=this.InterpolantFactoryMethodSmooth;break;case sl:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Ye("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return zs;case this.InterpolantFactoryMethodLinear:return ua;case this.InterpolantFactoryMethodSmooth:return na;case this.InterpolantFactoryMethodBezier:return sl}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e;Qr(this.settings)&&(Vc(this.settings.inTangents,e),Vc(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e;Qr(this.settings)&&(Wc(this.settings.inTangents,e),Wc(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<e;)++r;for(;a!==-1&&n[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(it("KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(it("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let c=n[o];if(typeof c=="number"&&isNaN(c)){it("KeyframeTrack: Time is not a valid number.",this,o,c),e=!1;break}if(a!==null&&a>c){it("KeyframeTrack: Out of order keys.",this,o,c,a),e=!1;break}a=c}if(s!==void 0&&Hd(s))for(let o=0,c=s.length;o!==c;++o){let l=s[o];if(isNaN(l)){it("KeyframeTrack: Value is not a valid number.",this,o,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===na,r=e.length-1,a=1;for(let o=1;o<r;++o){let c=!1,l=e[o],h=e[o+1];if(l!==h&&(o!==1||l!==e[0]))if(s)c=!0;else{let p=o*n,d=p-n,u=p+n;for(let v=0;v!==n;++v){let E=t[p+v];if(E!==t[d+v]||E!==t[u+v]){c=!0;break}}}if(c){if(o!==a){e[a]=e[o];let p=o*n,d=a*n;for(let u=0;u!==n;++u)t[d+u]=t[p+u]}++a}}if(r>0){e[a]=e[r];for(let o=r*n,c=a*n,l=0;l!==n;++l)t[c+l]=t[o+l];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,Qr(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function Vc(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]+=e}function Wc(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]*=e}En.prototype.ValueTypeName="";En.prototype.TimeBufferType=Float32Array;En.prototype.ValueBufferType=Float32Array;En.prototype.DefaultInterpolation=ua;var Ai=class extends En{constructor(e,t,n){super(e,t,n)}};Ai.prototype.ValueTypeName="bool";Ai.prototype.ValueBufferType=Array;Ai.prototype.DefaultInterpolation=zs;Ai.prototype.InterpolantFactoryMethodLinear=void 0;Ai.prototype.InterpolantFactoryMethodSmooth=void 0;var Ra=class extends En{constructor(e,t,n,s){super(e,t,n,s)}};Ra.prototype.ValueTypeName="color";var Pa=class extends En{constructor(e,t,n,s){super(e,t,n,s)}};Pa.prototype.ValueTypeName="number";var Ia=class extends Ti{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=(n-t)/(s-t),l=e*o;for(let h=l+o;l!==h;l+=4)Mn.slerpFlat(r,0,a,l-o,a,l,c);return r}},lr=class extends En{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new Ia(this.times,this.values,this.getValueSize(),e)}};lr.prototype.ValueTypeName="quaternion";lr.prototype.InterpolantFactoryMethodSmooth=void 0;var Ci=class extends En{constructor(e,t,n){super(e,t,n)}};Ci.prototype.ValueTypeName="string";Ci.prototype.ValueBufferType=Array;Ci.prototype.DefaultInterpolation=zs;Ci.prototype.InterpolantFactoryMethodLinear=void 0;Ci.prototype.InterpolantFactoryMethodSmooth=void 0;var Na=class extends En{constructor(e,t,n,s){super(e,t,n,s)}};Na.prototype.ValueTypeName="vector";var La=class{constructor(e,t,n){let s=this,r=!1,a=0,o=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,p){return l.push(h,p),this},this.removeHandler=function(h){let p=l.indexOf(h);return p!==-1&&l.splice(p,2),this},this.getHandler=function(h){for(let p=0,d=l.length;p<d;p+=2){let u=l[p],v=l[p+1];if(u.global&&(u.lastIndex=0),u.test(h))return v}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Oh=new La,Da=class{constructor(e){this.manager=e!==void 0?e:Oh,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};Da.DEFAULT_MATERIAL_NAME="__DEFAULT";var ea=new F,ta=new Mn,Wn=new F,cr=class extends fn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Nt,this.projectionMatrix=new Nt,this.projectionMatrixInverse=new Nt,this.coordinateSystem=Ln,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(ea,ta,Wn),Wn.x===1&&Wn.y===1&&Wn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ea,ta,Wn.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(ea,ta,Wn),Wn.x===1&&Wn.y===1&&Wn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ea,ta,Wn.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},bi=new F,Xc=new Ze,Yc=new Ze,ln=class extends cr{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=ds*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(as*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return ds*2*Math.atan(Math.tan(as*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){bi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(bi.x,bi.y).multiplyScalar(-e/bi.z),bi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(bi.x,bi.y).multiplyScalar(-e/bi.z)}getViewSize(e,t){return this.getViewBounds(e,Xc,Yc),t.subVectors(Yc,Xc)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(as*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let c=a.fullWidth,l=a.fullHeight;r+=a.offsetX*s/c,t-=a.offsetY*n/l,s*=a.width/c,n*=a.height/l}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}};var Ua=class extends cr{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,a=n+e,o=s+t,c=s-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,a=r+l*this.view.width,o-=h*this.view.offsetY,c=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}};var ss=-90,rs=1,xs=class extends fn{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new ln(ss,rs,e,t);s.layers=this.layers,this.add(s);let r=new ln(ss,rs,e,t);r.layers=this.layers,this.add(r);let a=new ln(ss,rs,e,t);a.layers=this.layers,this.add(a);let o=new ln(ss,rs,e,t);o.layers=this.layers,this.add(o);let c=new ln(ss,rs,e,t);c.layers=this.layers,this.add(c);let l=new ln(ss,rs,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,c]=t;for(let l of t)this.remove(l);if(e===Ln)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===Vs)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,c,l,h]=this.children,p=e.getRenderTarget(),d=e.getActiveCubeFace(),u=e.getActiveMipmapLevel(),v=e.xr.enabled;e.xr.enabled=!1;let E=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let g=!1;e.isWebGLRenderer===!0?g=e.state.buffers.depth.getReversed():g=e.reversedDepthBuffer,e.setRenderTarget(n,0,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),e.setRenderTarget(n,4,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),n.texture.mipmapsAutoUpdate=E,e.setRenderTarget(n,5,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(p,d,u),e.xr.enabled=v,n.texture.needsPMREMUpdate=!0}},Fa=class extends ln{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}};var Xl="\\[\\]\\.:\\/",Ru=new RegExp("["+Xl+"]","g"),Yl="[^"+Xl+"]",Pu="[^"+Xl.replace("\\.","")+"]",Iu=/((?:WC+[\/:])*)/.source.replace("WC",Yl),Nu=/(WCOD+)?/.source.replace("WCOD",Pu),Lu=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Yl),Du=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Yl),Uu=new RegExp("^"+Iu+Nu+Lu+Du+"$"),Fu=["material","materials","bones","map"],cl=class{constructor(e,t,n){let s=n||Ut.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Ut=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Ru,"")}static parseTrackName(e){let t=Uu.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Fu.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let c=n(o.children);if(c)return c}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Ye("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=t.objectIndex;switch(n){case"materials":if(!e.material){it("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){it("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){it("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===l){l=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){it("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){it("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){it("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(l!==void 0){if(e[l]===void 0){it("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let a=e[s];if(a===void 0){let l=t.nodeName;it("PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){it("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){it("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(c=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Ut.Composite=cl;Ut.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Ut.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Ut.prototype.GetterByBindingType=[Ut.prototype._getValue_direct,Ut.prototype._getValue_array,Ut.prototype._getValue_arrayElement,Ut.prototype._getValue_toArray];Ut.prototype.SetterByBindingTypeAndVersioning=[[Ut.prototype._setValue_direct,Ut.prototype._setValue_direct_setNeedsUpdate,Ut.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ut.prototype._setValue_array,Ut.prototype._setValue_array_setNeedsUpdate,Ut.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ut.prototype._setValue_arrayElement,Ut.prototype._setValue_arrayElement_setNeedsUpdate,Ut.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ut.prototype._setValue_fromArray,Ut.prototype._setValue_fromArray_setNeedsUpdate,Ut.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var mx=new Float32Array(1);var qc=new Nt,hr=class{constructor(e,t,n=0,s=1/0){this.ray=new li(e,t),this.near=n,this.far=s,this.camera=null,this.layers=new ps,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):it("Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return qc.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(qc),this}intersectObject(e,t=!0,n=[]){return hl(e,this,n,t),n.sort($c),n}intersectObjects(e,t=!0,n=[]){for(let s=0,r=e.length;s<r;s++)hl(e[s],this,n,t);return n.sort($c),n}};function $c(i,e){return i.distance-e.distance}function hl(i,e,t,n){let s=!0;if(i.layers.test(e.layers)&&i.raycast(e,t)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let a=0,o=r.length;a<o;a++)hl(r[a],e,t,!0)}}var dr=class{constructor(e=!0){this.autoStart=e,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1,Ye("Clock: This module has been deprecated. Please use THREE.Timer instead.")}start(){this.startTime=performance.now(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let e=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){let t=performance.now();e=(t-this.oldTime)/1e3,this.oldTime=t,this.elapsedTime+=e}return e}},vs=class{constructor(e=1,t=0,n=0){this.radius=e,this.phi=t,this.theta=n}set(e,t,n){return this.radius=e,this.phi=t,this.theta=n,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=ht(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,n){return this.radius=Math.sqrt(e*e+t*t+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,n),this.phi=Math.acos(ht(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};var dl=class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=n,r[3]=s,this}};var ur=class extends kn{constructor(e,t=null){super(),this.object=e,this.domElement=t,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(e){this.domElement!==null&&this.disconnect(),this.domElement=e}disconnect(){}dispose(){}update(){}};function ql(i,e,t,n){let s=Ou(n);switch(t){case Il:return i*e;case Ll:return i*e/s.components*s.byteLength;case Va:return i*e/s.components*s.byteLength;case Ii:return i*e*2/s.components*s.byteLength;case Wa:return i*e*2/s.components*s.byteLength;case Nl:return i*e*3/s.components*s.byteLength;case Vn:return i*e*4/s.components*s.byteLength;case Xa:return i*e*4/s.components*s.byteLength;case mr:case gr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case xr:case vr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case qa:case Za:return Math.max(i,16)*Math.max(e,8)/4;case Ya:case $a:return Math.max(i,8)*Math.max(e,8)/2;case Ja:case Ka:case Qa:case eo:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case ja:case _r:case to:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case no:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case io:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case so:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case ro:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case ao:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case oo:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case lo:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case co:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case ho:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case uo:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case po:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case fo:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case mo:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case go:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case xo:case vo:case _o:return Math.ceil(i/4)*Math.ceil(e/4)*16;case yo:case bo:return Math.ceil(i/4)*Math.ceil(e/4)*8;case yr:case Mo:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Ou(i){switch(i){case An:case Al:return{byteLength:1,components:1};case Ms:case Cl:case Gn:return{byteLength:2,components:1};case Ha:case Ga:return{byteLength:2,components:4};case zn:case za:case Hn:return{byteLength:4,components:1};case Rl:case Pl:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?Ye("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function rd(){let i=null,e=!1,t=null,n=null;function s(r,a){n=i.requestAnimationFrame(s),t(r,a)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function ku(i){let e=new WeakMap;function t(o,c){let l=o.array,h=o.usage,p=l.byteLength,d=i.createBuffer();i.bindBuffer(c,d),i.bufferData(c,l,h),o.onUploadCallback();let u;if(l instanceof Float32Array)u=i.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)u=i.HALF_FLOAT;else if(l instanceof Uint16Array)o.isFloat16BufferAttribute?u=i.HALF_FLOAT:u=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)u=i.SHORT;else if(l instanceof Uint32Array)u=i.UNSIGNED_INT;else if(l instanceof Int32Array)u=i.INT;else if(l instanceof Int8Array)u=i.BYTE;else if(l instanceof Uint8Array)u=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)u=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:d,type:u,bytesPerElement:l.BYTES_PER_ELEMENT,version:o.version,size:p}}function n(o,c,l){let h=c.array,p=c.updateRanges;if(i.bindBuffer(l,o),p.length===0)i.bufferSubData(l,0,h);else{p.sort((u,v)=>u.start-v.start);let d=0;for(let u=1;u<p.length;u++){let v=p[d],E=p[u];E.start<=v.start+v.count+1?v.count=Math.max(v.count,E.start+E.count-v.start):(++d,p[d]=E)}p.length=d+1;for(let u=0,v=p.length;u<v;u++){let E=p[u];i.bufferSubData(l,E.start*h.BYTES_PER_ELEMENT,h,E.start,E.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let c=e.get(o);c&&(i.deleteBuffer(c.buffer),e.delete(o))}function a(o,c){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=e.get(o);(!h||h.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let l=e.get(o);if(l===void 0)e.set(o,t(o,c));else if(l.version<o.version){if(l.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,o,c),l.version=o.version}}return{get:s,remove:r,update:a}}var zu=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Hu=`#ifdef USE_ALPHAHASH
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
#endif`,Gu=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Vu=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Wu=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Xu=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Yu=`#ifdef USE_AOMAP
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
#endif`,qu=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,$u=`#ifdef USE_BATCHING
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
#endif`,Zu=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Ju=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Ku=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,ju=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Qu=`#ifdef USE_IRIDESCENCE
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
#endif`,ep=`#ifdef USE_BUMPMAP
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
#endif`,tp=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,np=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,ip=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,sp=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,rp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,ap=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,op=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,lp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,cp=`#define PI 3.141592653589793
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
} // validated`,hp=`vec3 transformedNormal = objectNormal;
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
#endif`,dp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,up=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,pp=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,fp=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,mp="gl_FragColor = linearToOutputTexel( gl_FragColor );",gp=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,xp=`#ifdef USE_ENVMAP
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
#endif`,vp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,_p=`#ifdef USE_ENVMAP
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
#endif`,yp=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,bp=`#ifdef USE_ENVMAP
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
#endif`,Mp=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Sp=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,wp=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Ep=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Tp=`#ifdef USE_GRADIENTMAP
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
}`,Ap=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Cp=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Rp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Pp=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,Ip=`#ifdef USE_ENVMAP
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
#endif`,Np=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Lp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Dp=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Up=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Fp=`PhysicalMaterial material;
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
#endif`,Op=`uniform sampler2D dfgLUT;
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
}`,Bp=`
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
#endif`,kp=`#if defined( RE_IndirectDiffuse )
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
#endif`,zp=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Hp=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,Gp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Vp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Wp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Xp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Yp=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,qp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,$p=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Zp=`#if defined( USE_POINTS_UV )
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
#endif`,Jp=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Kp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,jp=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Qp=`#if defined( USE_MORPHCOLORS )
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
#endif`,ef=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,tf=`#ifdef USE_MORPHTARGETS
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
#endif`,nf=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,sf=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,rf=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,af=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,of=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,lf=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,cf=`#ifdef USE_NORMALMAP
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
#endif`,hf=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,df=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,uf=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,pf=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,ff=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,mf=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,gf=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,xf=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,vf=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,_f=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,yf=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,bf=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Mf=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Sf=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,wf=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Ef=`float getShadowMask() {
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
}`,Tf=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Af=`#ifdef USE_SKINNING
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
#endif`,Cf=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Rf=`#ifdef USE_SKINNING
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
#endif`,Pf=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,If=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Nf=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Lf=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Df=`#ifdef USE_TRANSMISSION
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
#endif`,Uf=`#ifdef USE_TRANSMISSION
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
#endif`,Ff=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Of=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Bf=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,kf=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,zf=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Hf=`uniform sampler2D t2D;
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
}`,Gf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Vf=`uniform float backgroundBlurriness;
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
}`,Wf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Xf=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Yf=`#include <common>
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
}`,qf=`#if DEPTH_PACKING == 3200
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
}`,$f=`#define DISTANCE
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
}`,Zf=`#define DISTANCE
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
}`,Jf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Kf=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,jf=`uniform float scale;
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
}`,Qf=`uniform vec3 diffuse;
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
}`,em=`#include <common>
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
}`,tm=`uniform vec3 diffuse;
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
}`,nm=`#define LAMBERT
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
}`,im=`#define LAMBERT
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
}`,sm=`#define MATCAP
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
}`,rm=`#define MATCAP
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
}`,am=`#define NORMAL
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
}`,om=`#define NORMAL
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
}`,lm=`#define PHONG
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
}`,cm=`#define PHONG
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
}`,hm=`#define STANDARD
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
}`,dm=`#define STANDARD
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
}`,um=`#define TOON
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
}`,pm=`#define TOON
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
}`,fm=`uniform float size;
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
}`,mm=`uniform vec3 diffuse;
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
}`,gm=`#include <common>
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
}`,xm=`uniform vec3 color;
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
}`,vm=`uniform float rotation;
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
}`,_m=`uniform vec3 diffuse;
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
}`,dt={alphahash_fragment:zu,alphahash_pars_fragment:Hu,alphamap_fragment:Gu,alphamap_pars_fragment:Vu,alphatest_fragment:Wu,alphatest_pars_fragment:Xu,aomap_fragment:Yu,aomap_pars_fragment:qu,batching_pars_vertex:$u,batching_vertex:Zu,begin_vertex:Ju,beginnormal_vertex:Ku,bsdfs:ju,iridescence_fragment:Qu,bumpmap_pars_fragment:ep,clipping_planes_fragment:tp,clipping_planes_pars_fragment:np,clipping_planes_pars_vertex:ip,clipping_planes_vertex:sp,color_fragment:rp,color_pars_fragment:ap,color_pars_vertex:op,color_vertex:lp,common:cp,defaultnormal_vertex:hp,displacementmap_pars_vertex:dp,displacementmap_vertex:up,emissivemap_fragment:pp,emissivemap_pars_fragment:fp,colorspace_fragment:mp,colorspace_pars_fragment:gp,envmap_fragment:xp,envmap_common_pars_fragment:vp,envmap_pars_fragment:_p,envmap_pars_vertex:yp,envmap_physical_pars_fragment:Ip,envmap_vertex:bp,fog_vertex:Mp,fog_pars_vertex:Sp,fog_fragment:wp,fog_pars_fragment:Ep,gradientmap_pars_fragment:Tp,lightmap_pars_fragment:Ap,lights_lambert_fragment:Cp,lights_lambert_pars_fragment:Rp,lights_pars_begin:Pp,lights_toon_fragment:Np,lights_toon_pars_fragment:Lp,lights_phong_fragment:Dp,lights_phong_pars_fragment:Up,lights_physical_fragment:Fp,lights_physical_pars_fragment:Op,lights_fragment_begin:Bp,lights_fragment_maps:kp,lights_fragment_end:zp,lightprobes_pars_fragment:Hp,logdepthbuf_fragment:Gp,logdepthbuf_pars_fragment:Vp,logdepthbuf_pars_vertex:Wp,logdepthbuf_vertex:Xp,map_fragment:Yp,map_pars_fragment:qp,map_particle_fragment:$p,map_particle_pars_fragment:Zp,metalnessmap_fragment:Jp,metalnessmap_pars_fragment:Kp,morphinstance_vertex:jp,morphcolor_vertex:Qp,morphnormal_vertex:ef,morphtarget_pars_vertex:tf,morphtarget_vertex:nf,normal_fragment_begin:sf,normal_fragment_maps:rf,normal_pars_fragment:af,normal_pars_vertex:of,normal_vertex:lf,normalmap_pars_fragment:cf,clearcoat_normal_fragment_begin:hf,clearcoat_normal_fragment_maps:df,clearcoat_pars_fragment:uf,iridescence_pars_fragment:pf,opaque_fragment:ff,packing:mf,premultiplied_alpha_fragment:gf,project_vertex:xf,dithering_fragment:vf,dithering_pars_fragment:_f,roughnessmap_fragment:yf,roughnessmap_pars_fragment:bf,shadowmap_pars_fragment:Mf,shadowmap_pars_vertex:Sf,shadowmap_vertex:wf,shadowmask_pars_fragment:Ef,skinbase_vertex:Tf,skinning_pars_vertex:Af,skinning_vertex:Cf,skinnormal_vertex:Rf,specularmap_fragment:Pf,specularmap_pars_fragment:If,tonemapping_fragment:Nf,tonemapping_pars_fragment:Lf,transmission_fragment:Df,transmission_pars_fragment:Uf,uv_pars_fragment:Ff,uv_pars_vertex:Of,uv_vertex:Bf,worldpos_vertex:kf,background_vert:zf,background_frag:Hf,backgroundCube_vert:Gf,backgroundCube_frag:Vf,cube_vert:Wf,cube_frag:Xf,depth_vert:Yf,depth_frag:qf,distance_vert:$f,distance_frag:Zf,equirect_vert:Jf,equirect_frag:Kf,linedashed_vert:jf,linedashed_frag:Qf,meshbasic_vert:em,meshbasic_frag:tm,meshlambert_vert:nm,meshlambert_frag:im,meshmatcap_vert:sm,meshmatcap_frag:rm,meshnormal_vert:am,meshnormal_frag:om,meshphong_vert:lm,meshphong_frag:cm,meshphysical_vert:hm,meshphysical_frag:dm,meshtoon_vert:um,meshtoon_frag:pm,points_vert:fm,points_frag:mm,shadow_vert:gm,shadow_frag:xm,sprite_vert:vm,sprite_frag:_m},Ce={common:{diffuse:{value:new mt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new rt},alphaMap:{value:null},alphaMapTransform:{value:new rt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new rt}},envmap:{envMap:{value:null},envMapRotation:{value:new rt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new rt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new rt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new rt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new rt},normalScale:{value:new Ze(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new rt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new rt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new rt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new rt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new mt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new mt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new rt},alphaTest:{value:0},uvTransform:{value:new rt}},sprite:{diffuse:{value:new mt(16777215)},opacity:{value:1},center:{value:new Ze(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new rt},alphaMap:{value:null},alphaMapTransform:{value:new rt},alphaTest:{value:0}}},Zn={basic:{uniforms:rn([Ce.common,Ce.specularmap,Ce.envmap,Ce.aomap,Ce.lightmap,Ce.fog]),vertexShader:dt.meshbasic_vert,fragmentShader:dt.meshbasic_frag},lambert:{uniforms:rn([Ce.common,Ce.specularmap,Ce.envmap,Ce.aomap,Ce.lightmap,Ce.emissivemap,Ce.bumpmap,Ce.normalmap,Ce.displacementmap,Ce.fog,Ce.lights,{emissive:{value:new mt(0)},envMapIntensity:{value:1}}]),vertexShader:dt.meshlambert_vert,fragmentShader:dt.meshlambert_frag},phong:{uniforms:rn([Ce.common,Ce.specularmap,Ce.envmap,Ce.aomap,Ce.lightmap,Ce.emissivemap,Ce.bumpmap,Ce.normalmap,Ce.displacementmap,Ce.fog,Ce.lights,{emissive:{value:new mt(0)},specular:{value:new mt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:dt.meshphong_vert,fragmentShader:dt.meshphong_frag},standard:{uniforms:rn([Ce.common,Ce.envmap,Ce.aomap,Ce.lightmap,Ce.emissivemap,Ce.bumpmap,Ce.normalmap,Ce.displacementmap,Ce.roughnessmap,Ce.metalnessmap,Ce.fog,Ce.lights,{emissive:{value:new mt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:dt.meshphysical_vert,fragmentShader:dt.meshphysical_frag},toon:{uniforms:rn([Ce.common,Ce.aomap,Ce.lightmap,Ce.emissivemap,Ce.bumpmap,Ce.normalmap,Ce.displacementmap,Ce.gradientmap,Ce.fog,Ce.lights,{emissive:{value:new mt(0)}}]),vertexShader:dt.meshtoon_vert,fragmentShader:dt.meshtoon_frag},matcap:{uniforms:rn([Ce.common,Ce.bumpmap,Ce.normalmap,Ce.displacementmap,Ce.fog,{matcap:{value:null}}]),vertexShader:dt.meshmatcap_vert,fragmentShader:dt.meshmatcap_frag},points:{uniforms:rn([Ce.points,Ce.fog]),vertexShader:dt.points_vert,fragmentShader:dt.points_frag},dashed:{uniforms:rn([Ce.common,Ce.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:dt.linedashed_vert,fragmentShader:dt.linedashed_frag},depth:{uniforms:rn([Ce.common,Ce.displacementmap]),vertexShader:dt.depth_vert,fragmentShader:dt.depth_frag},normal:{uniforms:rn([Ce.common,Ce.bumpmap,Ce.normalmap,Ce.displacementmap,{opacity:{value:1}}]),vertexShader:dt.meshnormal_vert,fragmentShader:dt.meshnormal_frag},sprite:{uniforms:rn([Ce.sprite,Ce.fog]),vertexShader:dt.sprite_vert,fragmentShader:dt.sprite_frag},background:{uniforms:{uvTransform:{value:new rt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:dt.background_vert,fragmentShader:dt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new rt}},vertexShader:dt.backgroundCube_vert,fragmentShader:dt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:dt.cube_vert,fragmentShader:dt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:dt.equirect_vert,fragmentShader:dt.equirect_frag},distance:{uniforms:rn([Ce.common,Ce.displacementmap,{referencePosition:{value:new F},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:dt.distance_vert,fragmentShader:dt.distance_frag},shadow:{uniforms:rn([Ce.lights,Ce.fog,{color:{value:new mt(0)},opacity:{value:1}}]),vertexShader:dt.shadow_vert,fragmentShader:dt.shadow_frag}};Zn.physical={uniforms:rn([Zn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new rt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new rt},clearcoatNormalScale:{value:new Ze(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new rt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new rt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new rt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new rt},sheen:{value:0},sheenColor:{value:new mt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new rt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new rt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new rt},transmissionSamplerSize:{value:new Ze},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new rt},attenuationDistance:{value:0},attenuationColor:{value:new mt(0)},specularColor:{value:new mt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new rt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new rt},anisotropyVector:{value:new Ze},anisotropyMap:{value:null},anisotropyMapTransform:{value:new rt}}]),vertexShader:dt.meshphysical_vert,fragmentShader:dt.meshphysical_frag};var So={r:0,b:0,g:0},ym=new Nt,ad=new rt;ad.set(-1,0,0,0,1,0,0,0,1);function bm(i,e,t,n,s,r){let a=new mt(0),o=s===!0?0:1,c,l,h=null,p=0,d=null;function u(_){let A=_.isScene===!0?_.background:null;if(A&&A.isTexture){let y=_.backgroundBlurriness>0;A=e.get(A,y)}return A}function v(_){let A=!1,y=u(_);y===null?g(a,o):y&&y.isColor&&(g(y,1),A=!0);let T=i.xr.getEnvironmentBlendMode();T==="additive"?t.buffers.color.setClear(0,0,0,1,r):T==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(i.autoClear||A)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function E(_,A){let y=u(A);y&&y.isCubeTexture?(l===void 0&&(l=new dn(new gs(1,1,1),new Xn({name:"BackgroundCubeMaterial",uniforms:Wi(Zn.backgroundCube.uniforms),vertexShader:Zn.backgroundCube.vertexShader,fragmentShader:Zn.backgroundCube.fragmentShader,side:un,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(T,b,m){this.matrixWorld.copyPosition(m.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(l)),l.material.uniforms.envMap.value=y,l.material.uniforms.backgroundBlurriness.value=A.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=A.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(ym.makeRotationFromEuler(A.backgroundRotation)).transpose(),y.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(ad),l.material.toneMapped=pt.getTransfer(y.colorSpace)!==Et,(h!==y||p!==y.version||d!==i.toneMapping)&&(l.material.needsUpdate=!0,h=y,p=y.version,d=i.toneMapping),l.layers.enableAll(),_.unshift(l,l.geometry,l.material,0,0,null)):y&&y.isTexture&&(c===void 0&&(c=new dn(new rr(2,2),new Xn({name:"BackgroundMaterial",uniforms:Wi(Zn.background.uniforms),vertexShader:Zn.background.vertexShader,fragmentShader:Zn.background.fragmentShader,side:Yn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(c)),c.material.uniforms.t2D.value=y,c.material.uniforms.backgroundIntensity.value=A.backgroundIntensity,c.material.toneMapped=pt.getTransfer(y.colorSpace)!==Et,y.matrixAutoUpdate===!0&&y.updateMatrix(),c.material.uniforms.uvTransform.value.copy(y.matrix),(h!==y||p!==y.version||d!==i.toneMapping)&&(c.material.needsUpdate=!0,h=y,p=y.version,d=i.toneMapping),c.layers.enableAll(),_.unshift(c,c.geometry,c.material,0,0,null))}function g(_,A){_.getRGB(So,Wl(i)),t.buffers.color.setClear(So.r,So.g,So.b,A,r)}function f(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return a},setClearColor:function(_,A=1){a.set(_),o=A,g(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(_){o=_,g(a,o)},render:v,addToRenderList:E,dispose:f}}function Mm(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null),r=s,a=!1;function o(O,k,X,U,R){let G=!1,V=p(O,U,X,k);r!==V&&(r=V,l(r.object)),G=u(O,U,X,R),G&&v(O,U,X,R),R!==null&&e.update(R,i.ELEMENT_ARRAY_BUFFER),(G||a)&&(a=!1,y(O,k,X,U),R!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(R).buffer))}function c(){return i.createVertexArray()}function l(O){return i.bindVertexArray(O)}function h(O){return i.deleteVertexArray(O)}function p(O,k,X,U){let R=U.wireframe===!0,G=n[k.id];G===void 0&&(G={},n[k.id]=G);let V=O.isInstancedMesh===!0?O.id:0,te=G[V];te===void 0&&(te={},G[V]=te);let q=te[X.id];q===void 0&&(q={},te[X.id]=q);let Q=q[R];return Q===void 0&&(Q=d(c()),q[R]=Q),Q}function d(O){let k=[],X=[],U=[];for(let R=0;R<t;R++)k[R]=0,X[R]=0,U[R]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:k,enabledAttributes:X,attributeDivisors:U,object:O,attributes:{},index:null}}function u(O,k,X,U){let R=r.attributes,G=k.attributes,V=0,te=X.getAttributes();for(let q in te)if(te[q].location>=0){let ie=R[q],Re=G[q];if(Re===void 0&&(q==="instanceMatrix"&&O.instanceMatrix&&(Re=O.instanceMatrix),q==="instanceColor"&&O.instanceColor&&(Re=O.instanceColor)),ie===void 0||ie.attribute!==Re||Re&&ie.data!==Re.data)return!0;V++}return r.attributesNum!==V||r.index!==U}function v(O,k,X,U){let R={},G=k.attributes,V=0,te=X.getAttributes();for(let q in te)if(te[q].location>=0){let ie=G[q];ie===void 0&&(q==="instanceMatrix"&&O.instanceMatrix&&(ie=O.instanceMatrix),q==="instanceColor"&&O.instanceColor&&(ie=O.instanceColor));let Re={};Re.attribute=ie,ie&&ie.data&&(Re.data=ie.data),R[q]=Re,V++}r.attributes=R,r.attributesNum=V,r.index=U}function E(){let O=r.newAttributes;for(let k=0,X=O.length;k<X;k++)O[k]=0}function g(O){f(O,0)}function f(O,k){let X=r.newAttributes,U=r.enabledAttributes,R=r.attributeDivisors;X[O]=1,U[O]===0&&(i.enableVertexAttribArray(O),U[O]=1),R[O]!==k&&(i.vertexAttribDivisor(O,k),R[O]=k)}function _(){let O=r.newAttributes,k=r.enabledAttributes;for(let X=0,U=k.length;X<U;X++)k[X]!==O[X]&&(i.disableVertexAttribArray(X),k[X]=0)}function A(O,k,X,U,R,G,V){V===!0?i.vertexAttribIPointer(O,k,X,R,G):i.vertexAttribPointer(O,k,X,U,R,G)}function y(O,k,X,U){E();let R=U.attributes,G=X.getAttributes(),V=k.defaultAttributeValues;for(let te in G){let q=G[te];if(q.location>=0){let Q=R[te];if(Q===void 0&&(te==="instanceMatrix"&&O.instanceMatrix&&(Q=O.instanceMatrix),te==="instanceColor"&&O.instanceColor&&(Q=O.instanceColor)),Q!==void 0){let ie=Q.normalized,Re=Q.itemSize,Le=e.get(Q);if(Le===void 0)continue;let Z=Le.buffer,se=Le.type,Te=Le.bytesPerElement,Oe=se===i.INT||se===i.UNSIGNED_INT||Q.gpuType===za;if(Q.isInterleavedBufferAttribute){let pe=Q.data,ye=pe.isInterleavedBuffer===!0?pe.stride:pe.itemSize,He=Q.offset;if(pe.isInstancedInterleavedBuffer||pe.isInstancedBufferAttribute){for(let oe=0;oe<q.locationSize;oe++)f(q.location+oe,pe.meshPerAttribute);O.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=pe.meshPerAttribute*pe.count)}else for(let oe=0;oe<q.locationSize;oe++)g(q.location+oe);i.bindBuffer(i.ARRAY_BUFFER,Z);for(let oe=0;oe<q.locationSize;oe++)A(q.location+oe,Re/q.locationSize,se,ie,ye*Te,(He+Re/q.locationSize*oe)*Te,Oe)}else{if(Q.isInstancedBufferAttribute){for(let pe=0;pe<q.locationSize;pe++)f(q.location+pe,Q.meshPerAttribute);O.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=Q.meshPerAttribute*Q.count)}else for(let pe=0;pe<q.locationSize;pe++)g(q.location+pe);i.bindBuffer(i.ARRAY_BUFFER,Z);for(let pe=0;pe<q.locationSize;pe++)A(q.location+pe,Re/q.locationSize,se,ie,Re*Te,Re/q.locationSize*pe*Te,Oe)}}else if(V!==void 0){let ie=V[te];if(ie!==void 0)switch(ie.length){case 2:i.vertexAttrib2fv(q.location,ie);break;case 3:i.vertexAttrib3fv(q.location,ie);break;case 4:i.vertexAttrib4fv(q.location,ie);break;default:i.vertexAttrib1fv(q.location,ie)}}}}_()}function T(){P();for(let O in n){let k=n[O];for(let X in k){let U=k[X];for(let R in U){let G=U[R];for(let V in G)h(G[V].object),delete G[V];delete U[R]}}delete n[O]}}function b(O){if(n[O.id]===void 0)return;let k=n[O.id];for(let X in k){let U=k[X];for(let R in U){let G=U[R];for(let V in G)h(G[V].object),delete G[V];delete U[R]}}delete n[O.id]}function m(O){for(let k in n){let X=n[k];for(let U in X){let R=X[U];if(R[O.id]===void 0)continue;let G=R[O.id];for(let V in G)h(G[V].object),delete G[V];delete R[O.id]}}}function w(O){for(let k in n){let X=n[k],U=O.isInstancedMesh===!0?O.id:0,R=X[U];if(R!==void 0){for(let G in R){let V=R[G];for(let te in V)h(V[te].object),delete V[te];delete R[G]}delete X[U],Object.keys(X).length===0&&delete n[k]}}}function P(){I(),a=!0,r!==s&&(r=s,l(r.object))}function I(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:P,resetDefaultState:I,dispose:T,releaseStatesOfGeometry:b,releaseStatesOfObject:w,releaseStatesOfProgram:m,initAttributes:E,enableAttribute:g,disableUnusedAttributes:_}}function Sm(i,e,t){let n;function s(c){n=c}function r(c,l){i.drawArrays(n,c,l),t.update(l,n,1)}function a(c,l,h){h!==0&&(i.drawArraysInstanced(n,c,l,h),t.update(l,n,h))}function o(c,l,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,l,0,h);let d=0;for(let u=0;u<h;u++)d+=l[u];t.update(d,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function wm(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let m=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(m.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(m){return!(m!==Vn&&n.convert(m)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(m){let w=m===Gn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(m!==An&&m!==Hn&&!w&&n.convert(m)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function c(m){if(m==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";m="mediump"}return m==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp",h=c(l);h!==l&&(Ye("WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);let p=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),d=t.logarithmicDepthBuffer===!0&&p===!1;t.reversedDepthBuffer===!0&&p===!1&&Ye("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&p===!0&&Ye("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let u=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),v=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),E=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),f=i.getParameter(i.MAX_VERTEX_ATTRIBS),_=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),A=i.getParameter(i.MAX_VARYING_VECTORS),y=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),T=i.getParameter(i.MAX_SAMPLES),b=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:d,reversedDepthBuffer:p,maxTextures:u,maxVertexTextures:v,maxTextureSize:E,maxCubemapSize:g,maxAttributes:f,maxVertexUniforms:_,maxVaryings:A,maxFragmentUniforms:y,maxSamples:T,samples:b}}function Em(i){let e=this,t=null,n=0,s=!1,r=!1,a=new yn,o=new rt,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(p,d){let u=p.length!==0||d||n!==0||s;return s=d,n=p.length,u},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(p,d){t=h(p,d,0)},this.setState=function(p,d,u){let v=p.clippingPlanes,E=p.clipIntersection,g=p.clipShadows,f=i.get(p);if(!s||v===null||v.length===0||r&&!g)r?h(null):l();else{let _=r?0:n,A=_*4,y=f.clippingState||null;c.value=y,y=h(v,d,A,u);for(let T=0;T!==A;++T)y[T]=t[T];f.clippingState=y,this.numIntersection=E?this.numPlanes:0,this.numPlanes+=_}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(p,d,u,v){let E=p!==null?p.length:0,g=null;if(E!==0){if(g=c.value,v!==!0||g===null){let f=u+E*4,_=d.matrixWorldInverse;o.getNormalMatrix(_),(g===null||g.length<f)&&(g=new Float32Array(f));for(let A=0,y=u;A!==E;++A,y+=4)a.copy(p[A]).applyMatrix4(_,o),a.normal.toArray(g,y),g[y+3]=a.constant}c.value=g,c.needsUpdate=!0}return e.numPlanes=E,e.numIntersection=0,g}}var Sr=class extends Sn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new Js(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new gs(5,5,5),r=new Xn({name:"CubemapFromEquirect",uniforms:Wi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:un,blending:zi});r.uniforms.tEquirect.value=t;let a=new dn(s,r),o=t.minFilter;return t.minFilter===di&&(t.minFilter=cn),new xs(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}},Bh=256,Tm=3,Am=20,od=256,ld=16,Cm=3,Rm=new F,Pm=new mt,Eo=class i{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new xs(1,10,null),this._boxMesh=new dn(new gs(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,s=100,r={}){let{size:a=256,position:o=Rm}=r,c=this._renderer;this._setSize(a);let l=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);let p=c.autoClear,d=c.autoClearColor,u=c.autoClearDepth,v=c.autoClearStencil,E=e.background;c.autoClear=!0,c.autoClearColor=!0,c.autoClearDepth=!0,c.autoClearStencil=!0,E===null&&(e.background=c.getClearColor(Pm));let g=new xs(n,s,h);return g.position.copy(o),g.update(c,e),c.autoClear=p,c.autoClearColor=d,c.autoClearDepth=u,c.autoClearStencil=v,e.background=E,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(l,t)),this._applyPMREM(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Hh(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=zh(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Bh,Hl(e))}_fromTexture(e,t){e.mapping===Gi||e.mapping===bs?this._setSize(e.image.length===0?Bh:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=kh(e,!1,!1),n=Math.log2(e)-Tm;for(let s=0;s<=n;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=kh(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=e,r.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===Gi||e.mapping===bs?(this._cubemapMaterial===null&&(this._cubemapMaterial=Hh()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=zh()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=Im(),this._integrationMaterial=Nm());let t=this._cubeSize,n=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/ld);for(let a=0;a<=n;a++){let o=i.lodToRoughness(a,n);if(a>n-Cm)r.roughness.value=o,this._renderCube(e,a,this._integrationMaterial);else{let c=o>0?Math.log2(t)+.5*Math.log2(6/(od*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=c,this._renderCube(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Lm());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._renderCube(e,0,n),s.envMap.value=e.texture,this._renderCube(r,0,n)}};function kh(i,e,t){return new Sr(i,{minFilter:di,generateMipmaps:e,type:Gn,colorSpace:Hs,depthBuffer:t})}function wr(i,e,t){return new Xn({name:i,uniforms:e,vertexShader:dt.cube_vert,fragmentShader:t,side:un,blending:zi,depthTest:!1,depthWrite:!1})}function Im(){return wr("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${od}u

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
	`)}function Nm(){return wr("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:ld}},`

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
	`)}function Lm(){return wr("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Am}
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
	`)}function zh(){return wr("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function Hh(){return wr("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function Dm(i){let e=new WeakMap,t=new WeakMap,n=null;function s(d,u=!1){return d==null?null:u?a(d):r(d)}function r(d){if(d&&d.isTexture){let u=d.mapping;if(u===Oa||u===Ba)if(e.has(d)){let v=e.get(d).texture;return o(v,d.mapping)}else{let v=d.image;if(v&&v.height>0){let E=new Sr(v.height);return E.fromEquirectangularTexture(i,d),e.set(d,E),d.addEventListener("dispose",l),o(E.texture,d.mapping)}else return null}}return d}function a(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){let u=d.mapping,v=u===Oa||u===Ba,E=u===Gi||u===bs;if(v||E){let g=t.get(d),f=g!==void 0?g.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==f)return n===null&&(n=new Eo(i)),g=v?n.fromEquirectangular(d,g):n.fromCubemap(d,g),g.texture.pmremVersion=d.pmremVersion,t.set(d,g),g.texture;if(g!==void 0)return g.texture;{let _=d.image;return v&&_&&_.height>0||E&&_&&c(_)?(n===null&&(n=new Eo(i)),g=v?n.fromEquirectangular(d):n.fromCubemap(d),g.texture.pmremVersion=d.pmremVersion,t.set(d,g),d.addEventListener("dispose",h),g.texture):null}}}return d}function o(d,u){return u===Oa?d.mapping=Gi:u===Ba&&(d.mapping=bs),d}function c(d){let u=0,v=6;for(let E=0;E<v;E++)d[E]!==void 0&&u++;return u===v}function l(d){let u=d.target;u.removeEventListener("dispose",l);let v=e.get(u);v!==void 0&&(e.delete(u),v.dispose())}function h(d){let u=d.target;u.removeEventListener("dispose",h);let v=t.get(u);v!==void 0&&(t.delete(u),v.dispose())}function p(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:p}}function Um(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&Bs("WebGLRenderer: "+n+" extension not supported."),s}}}function Fm(i,e,t,n){let s={},r=new WeakMap,a=new FinalizationRegistry(v=>delete s[v]);function o(v){c(v.target)}function c(v){v.index!==null&&e.remove(v.index);for(let g in v.attributes)e.remove(v.attributes[g]);v.removeEventListener("dispose",o),delete s[v.id],a.unregister(v);let E=r.get(v);E&&(e.remove(E),r.delete(v)),n.releaseStatesOfGeometry(v),v.isInstancedBufferGeometry===!0&&delete v._maxInstanceCount,t.memory.geometries--}function l(v,E){return s[E.id]!==void 0||(E.addEventListener("dispose",o),s[E.id]=new WeakRef(E),a.register(E,E.id,E),t.memory.geometries++),E}function h(v){let E=v.attributes;for(let g in E)e.update(E[g],i.ARRAY_BUFFER)}function p(v){let E=v.index,g=v.attributes.position,f=0;if(g===void 0)return;let _=E!==null?E.array.length:g.array.length/3-1,A=g.count>=65535?$s:qs,y=new A(Math.ceil(_/3)*6,1),T=y.array;if(E!==null){let m=E.array;f=E.version;for(let w=0,P=0;w<_;w+=3){let I=m[w+0],O=m[w+1],k=m[w+2];T[P++]=I,T[P++]=O,T[P++]=O,T[P++]=k,T[P++]=k,T[P++]=I}}else{f=g.version;for(let m=0,w=0;m<_;m+=3){let P=m+0,I=m+1,O=m+2;T[w++]=P,T[w++]=I,T[w++]=I,T[w++]=O,T[w++]=O,T[w++]=P}}y.version=f;let b=r.get(v);b&&e.remove(b),r.set(v,y)}function d(v){let E=r.get(v);if(E){let g=v.index;g!==null&&E.version<g.version&&p(v)}else p(v);return r.get(v)}function u(){for(let v in s){let E=s[v].deref();E!==void 0&&c(E)}}return{get:l,update:h,getWireframeAttribute:d,dispose:u}}function Om(i,e,t){let n;function s(p){n=p}let r,a;function o(p){r=p.type,a=p.bytesPerElement}function c(p,d){i.drawElements(n,d,r,p*a),t.update(d,n,1)}function l(p,d,u){u!==0&&(i.drawElementsInstanced(n,d,r,p*a,u),t.update(d,n,u))}function h(p,d,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,p,0,u);let E=0;for(let g=0;g<u;g++)E+=d[g];t.update(E,n,1)}this.setMode=s,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=h}function Bm(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:it("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function km(i,e,t){let n=new WeakMap,s=new Bt;function r(a,o,c){let l=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,p=h!==void 0?h.length:0,d=n.get(o);if(d===void 0||d.count!==p){let P=function(){m.dispose(),n.delete(o),o.removeEventListener("dispose",P)};d!==void 0&&d.texture.dispose();let u=o.morphAttributes.position!==void 0,v=o.morphAttributes.normal!==void 0,E=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],f=o.morphAttributes.normal||[],_=o.morphAttributes.color||[],A=0;u===!0&&(A=1),v===!0&&(A=2),E===!0&&(A=3);let y=o.attributes.position.count*A,T=1;y>e.maxTextureSize&&(T=Math.ceil(y/e.maxTextureSize),y=e.maxTextureSize);let b=new Float32Array(y*T*4*p),m=new Xs(b,y,T,p);m.type=Hn,m.needsUpdate=!0;let w=A*4;for(let I=0;I<p;I++){let O=g[I],k=f[I],X=_[I],U=y*T*4*I;for(let R=0;R<O.count;R++){let G=R*w;u===!0&&(s.fromBufferAttribute(O,R),b[U+G+0]=s.x,b[U+G+1]=s.y,b[U+G+2]=s.z,b[U+G+3]=0),v===!0&&(s.fromBufferAttribute(k,R),b[U+G+4]=s.x,b[U+G+5]=s.y,b[U+G+6]=s.z,b[U+G+7]=0),E===!0&&(s.fromBufferAttribute(X,R),b[U+G+8]=s.x,b[U+G+9]=s.y,b[U+G+10]=s.z,b[U+G+11]=X.itemSize===4?s.w:1)}}d={count:p,texture:m,size:new Ze(y,T)},n.set(o,d),o.addEventListener("dispose",P)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let u=0;for(let E=0;E<l.length;E++)u+=l[E];let v=o.morphTargetsRelative?1:1-u;c.getUniforms().setValue(i,"morphTargetBaseInfluence",v),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",d.texture,t),c.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function zm(i,e,t,n,s){let r=new WeakMap;function a(l){let h=s.render.frame,p=l.geometry,d=e.get(l,p);if(r.get(d)!==h&&(e.update(d),r.set(d,h)),l.isInstancedMesh&&(l.hasEventListener("dispose",c)===!1&&l.addEventListener("dispose",c),r.get(l)!==h&&(t.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,i.ARRAY_BUFFER),r.set(l,h))),l.isSkinnedMesh){let u=l.skeleton;r.get(u)!==h&&(u.update(),r.set(u,h))}return d}function o(){r=new WeakMap}function c(l){let h=l.target;h.removeEventListener("dispose",c),n.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:a,dispose:o}}var Hm={[_l]:"LINEAR_TONE_MAPPING",[yl]:"REINHARD_TONE_MAPPING",[bl]:"CINEON_TONE_MAPPING",[Ml]:"ACES_FILMIC_TONE_MAPPING",[wl]:"AGX_TONE_MAPPING",[El]:"NEUTRAL_TONE_MAPPING",[Sl]:"CUSTOM_TONE_MAPPING"};function Gm(i,e,t,n,s,r){let a=new Sn(e,t,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,c=null,l=null,h=new At;h.setAttribute("position",new Rt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new Rt([0,2,0,0,2,0],2));let p=new Ma({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),d=new dn(h,p),u=new Ua(-1,1,1,-1,0,1),v=null,E=null,g=!1,f,_=null,A=[],y=!1;this.setSize=function(T,b){a.setSize(T,b),o!==null&&o.setSize(T,b),c!==null&&c.setSize(T,b);for(let m=0;m<A.length;m++){let w=A[m];w.setSize&&w.setSize(T,b)}},this.setEffects=function(T){A=T,y=A.length>0&&A[0].isRenderPass===!0;let b=a.width,m=a.height;A.length>0&&o===null&&(o=new Sn(b,m,{type:Gn,depthBuffer:!1,stencilBuffer:!1}),c=new Sn(b,m,{type:Gn,depthBuffer:!1,stencilBuffer:!1}));let w=s===!0&&A.some(P=>P.needsDepthTexture===!0);w!==(a.depthTexture!==null)&&(w===!0&&l===null&&(l=new hi(b,m),r===!0&&(l.format=ui,l.type=Vi)),a.dispose(),a.depthTexture=w?l:null,a.resolveDepthBuffer=w,a.storeMultisampledDepthBuffer=w);for(let P=0;P<A.length;P++){let I=A[P];I.setSize&&I.setSize(b,m),w&&I.needsDepthTexture===!0&&I.setDepthTexture&&I.setDepthTexture(l)}},this.begin=function(T,b){if(g||T.toneMapping===qn&&A.length===0)return!1;if(_=b,b!==null){let m=b.width,w=b.height;(a.width!==m||a.height!==w)&&this.setSize(m,w)}return y===!1&&T.setRenderTarget(a),f=T.toneMapping,T.toneMapping=qn,!0},this.hasRenderPass=function(){return y},this.end=function(T,b){T.toneMapping=f,g=!0;let m=a,w=o;for(let P=0;P<A.length;P++){let I=A[P];I.enabled!==!1&&(I.render(T,w,m,b),I.needsSwap!==!1&&(m=w,w=w===o?c:o))}if(v!==T.outputColorSpace||E!==T.toneMapping){v=T.outputColorSpace,E=T.toneMapping,p.defines={},pt.getTransfer(v)===Et&&(p.defines.SRGB_TRANSFER="");let P=Hm[E];P&&(p.defines[P]=""),p.needsUpdate=!0}p.uniforms.tDiffuse.value=m.texture,T.setRenderTarget(_),T.render(d,u),_=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),c!==null&&c.dispose(),h.dispose(),p.dispose()}}var cd=new hn,hd=new hi(1,1),dd=new js(1),ud=new Xs,pd=new ma,fd=new Js,Gh=[],Vh=[],Wh=new Float32Array(16),Xh=new Float32Array(9),Yh=new Float32Array(4);function Es(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=Gh[s];if(r===void 0&&(r=new Float32Array(s),Gh[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function Yt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function qt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function Ao(i,e){let t=Vh[e];t===void 0&&(t=new Int32Array(e),Vh[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function Vm(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function Wm(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Yt(t,e))return;i.uniform2fv(this.addr,e),qt(t,e)}}function Xm(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Yt(t,e))return;i.uniform3fv(this.addr,e),qt(t,e)}}function Ym(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Yt(t,e))return;i.uniform4fv(this.addr,e),qt(t,e)}}function qm(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Yt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),qt(t,e)}else{if(Yt(t,n))return;Yh.set(n),i.uniformMatrix2fv(this.addr,!1,Yh),qt(t,n)}}function $m(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Yt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),qt(t,e)}else{if(Yt(t,n))return;Xh.set(n),i.uniformMatrix3fv(this.addr,!1,Xh),qt(t,n)}}function Zm(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Yt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),qt(t,e)}else{if(Yt(t,n))return;Wh.set(n),i.uniformMatrix4fv(this.addr,!1,Wh),qt(t,n)}}function Jm(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function Km(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Yt(t,e))return;i.uniform2iv(this.addr,e),qt(t,e)}}function jm(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Yt(t,e))return;i.uniform3iv(this.addr,e),qt(t,e)}}function Qm(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Yt(t,e))return;i.uniform4iv(this.addr,e),qt(t,e)}}function eg(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function tg(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Yt(t,e))return;i.uniform2uiv(this.addr,e),qt(t,e)}}function ng(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Yt(t,e))return;i.uniform3uiv(this.addr,e),qt(t,e)}}function ig(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Yt(t,e))return;i.uniform4uiv(this.addr,e),qt(t,e)}}function Co(i){return i.version===0&&(i.compareFunction=Ol,i.needsUpdate=!0),i}function sg(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=Co(hd):r=cd,t.setTexture2D(e||r,s)}function rg(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||pd,s)}function ag(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=Co(dd):r=fd,t.setTextureCube(e||r,s)}function og(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||ud,s)}function lg(i){switch(i){case 5126:return Vm;case 35664:return Wm;case 35665:return Xm;case 35666:return Ym;case 35674:return qm;case 35675:return $m;case 35676:return Zm;case 5124:case 35670:return Jm;case 35667:case 35671:return Km;case 35668:case 35672:return jm;case 35669:case 35673:return Qm;case 5125:return eg;case 36294:return tg;case 36295:return ng;case 36296:return ig;case 35678:case 36198:case 36298:case 36306:case 35682:return sg;case 35679:case 36299:case 36307:return rg;case 35680:case 36300:case 36308:case 36293:return ag;case 36289:case 36303:case 36311:case 36292:return og}}function cg(i,e){i.uniform1fv(this.addr,e)}function hg(i,e){let t=Es(e,this.size,2);i.uniform2fv(this.addr,t)}function dg(i,e){let t=Es(e,this.size,3);i.uniform3fv(this.addr,t)}function ug(i,e){let t=Es(e,this.size,4);i.uniform4fv(this.addr,t)}function pg(i,e){let t=Es(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function fg(i,e){let t=Es(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function mg(i,e){let t=Es(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function gg(i,e){i.uniform1iv(this.addr,e)}function xg(i,e){i.uniform2iv(this.addr,e)}function vg(i,e){i.uniform3iv(this.addr,e)}function _g(i,e){i.uniform4iv(this.addr,e)}function yg(i,e){i.uniform1uiv(this.addr,e)}function bg(i,e){i.uniform2uiv(this.addr,e)}function Mg(i,e){i.uniform3uiv(this.addr,e)}function Sg(i,e){i.uniform4uiv(this.addr,e)}function wg(i,e,t){let n=this.cache,s=e.length,r=Ao(t,s);Yt(n,r)||(i.uniform1iv(this.addr,r),qt(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=Co(hd):a=cd;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function Eg(i,e,t){let n=this.cache,s=e.length,r=Ao(t,s);Yt(n,r)||(i.uniform1iv(this.addr,r),qt(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||pd,r[a])}function Tg(i,e,t){let n=this.cache,s=e.length,r=Ao(t,s);Yt(n,r)||(i.uniform1iv(this.addr,r),qt(n,r));let a;this.type===i.SAMPLER_CUBE_SHADOW?a=Co(dd):a=fd;for(let o=0;o!==s;++o)t.setTextureCube(e[o]||a,r[o])}function Ag(i,e,t){let n=this.cache,s=e.length,r=Ao(t,s);Yt(n,r)||(i.uniform1iv(this.addr,r),qt(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||ud,r[a])}function Cg(i){switch(i){case 5126:return cg;case 35664:return hg;case 35665:return dg;case 35666:return ug;case 35674:return pg;case 35675:return fg;case 35676:return mg;case 5124:case 35670:return gg;case 35667:case 35671:return xg;case 35668:case 35672:return vg;case 35669:case 35673:return _g;case 5125:return yg;case 36294:return bg;case 36295:return Mg;case 36296:return Sg;case 35678:case 36198:case 36298:case 36306:case 35682:return wg;case 35679:case 36299:case 36307:return Eg;case 35680:case 36300:case 36308:case 36293:return Tg;case 36289:case 36303:case 36311:case 36292:return Ag}}var Jl=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=lg(t.type)}},Kl=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Cg(t.type)}},jl=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],n)}}},$l=/(\w+)(\])?(\[|\.)?/g;function qh(i,e){i.seq.push(e),i.map[e.id]=e}function Rg(i,e,t){let n=i.name,s=n.length;for($l.lastIndex=0;;){let r=$l.exec(n),a=$l.lastIndex,o=r[1],c=r[2]==="]",l=r[3];if(c&&(o=o|0),l===void 0||l==="["&&a+2===s){qh(t,l===void 0?new Jl(o,i,e):new Kl(o,i,e));break}else{let p=t.map[o];p===void 0&&(p=new jl(o),qh(t,p)),t=p}}}var ws=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=e.getActiveUniform(t,a),c=e.getUniformLocation(t,o.name);Rg(o,c,this)}let s=[],r=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],c=n[o.id];c.needsUpdate!==!1&&o.setValue(e,c.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&n.push(a)}return n}};function $h(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var Pg=37297,Ig=0;function Ng(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}var Zh=new rt;function Lg(i){pt._getMatrix(Zh,pt.workingColorSpace,i);let e=`mat3( ${Zh.elements.map(t=>t.toFixed(4))} )`;switch(pt.getTransfer(i)){case Gs:return[e,"LinearTransferOETF"];case Et:return[e,"sRGBTransferOETF"];default:return Ye("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function Jh(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+Ng(i.getShaderSource(e),o)}else return r}function Dg(i,e){let t=Lg(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var Ug={[_l]:"Linear",[yl]:"Reinhard",[bl]:"Cineon",[Ml]:"ACESFilmic",[wl]:"AgX",[El]:"Neutral",[Sl]:"Custom"};function Fg(i,e){let t=Ug[e];return t===void 0?(Ye("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var wo=new F;function Og(){pt.getLuminanceCoefficients(wo);let i=wo.x.toFixed(4),e=wo.y.toFixed(4),t=wo.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Bg(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Mr).join(`
`)}function kg(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function zg(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function Mr(i){return i!==""}function Kh(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function jh(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var Hg=/^[ \t]*#include +<([\w\d./]+)>/gm;function Ql(i){return i.replace(Hg,Gg)}function Gg(i,e){let t=dt[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return Ql(t)}var Vg=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Qh(i){return i.replace(Vg,Wg)}function Wg(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function ed(i){let e=`precision ${i.precision} float;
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
#define LOW_PRECISION`),e}var Xg={[pr]:"SHADOWMAP_TYPE_PCF",[_s]:"SHADOWMAP_TYPE_VSM"};function Yg(i){return Xg[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var qg={[bs]:"ENVMAP_MODE_REFRACTION"};function $g(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":qg[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var Zg={[vl]:"ENVMAP_BLENDING_MULTIPLY",[gh]:"ENVMAP_BLENDING_MIX",[xh]:"ENVMAP_BLENDING_ADD"};function Jg(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":Zg[i.combine]||"ENVMAP_BLENDING_NONE"}function Kg(i,e,t,n){let s=i.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,c=Yg(t),l=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=$g(t),p=Jg(t),d=Bg(t),u=kg(r),v=s.createProgram(),E,g,f=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(E=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,u].filter(Mr).join(`
`),E.length>0&&(E+=`
`),g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,u].filter(Mr).join(`
`),g.length>0&&(g+=`
`)):(E=[ed(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,u,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Mr).join(`
`),g=[ed(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,u,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+h:"",t.envMap?"#define "+p:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==qn?"#define TONE_MAPPING":"",t.toneMapping!==qn?dt.tonemapping_pars_fragment:"",t.toneMapping!==qn?Fg("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",dt.colorspace_pars_fragment,Dg("linearToOutputTexel",t.outputColorSpace),Og(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Mr).join(`
`)),a=Ql(a),a=Kh(a,t),a=jh(a,t),o=Ql(o),o=Kh(o,t),o=jh(o,t),a=Qh(a),o=Qh(o),t.isRawShaderMaterial!==!0&&(f=`#version 300 es
`,E=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+E,g=["#define varying in",t.glslVersion===Bl?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Bl?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let _=f+E+a,A=f+g+o,y=$h(s,s.VERTEX_SHADER,_),T=$h(s,s.FRAGMENT_SHADER,A);s.attachShader(v,y),s.attachShader(v,T),t.index0AttributeName!==void 0?s.bindAttribLocation(v,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(v,0,"position"),s.linkProgram(v);function b(I){if(i.debug.checkShaderErrors){let O=s.getProgramInfoLog(v)||"",k=s.getShaderInfoLog(y)||"",X=s.getShaderInfoLog(T)||"",U=O.trim(),R=k.trim(),G=X.trim(),V=!0,te=!0;if(s.getProgramParameter(v,s.LINK_STATUS)===!1)if(V=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,v,y,T);else{let q=Jh(s,y,"vertex"),Q=Jh(s,T,"fragment");it("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(v,s.VALIDATE_STATUS)+`

Material Name: `+I.name+`
Material Type: `+I.type+`

Program Info Log: `+U+`
`+q+`
`+Q)}else U!==""?Ye("WebGLProgram: Program Info Log:",U):(R===""||G==="")&&(te=!1);te&&(I.diagnostics={runnable:V,programLog:U,vertexShader:{log:R,prefix:E},fragmentShader:{log:G,prefix:g}})}s.deleteShader(y),s.deleteShader(T),m=new ws(s,v),w=zg(s,v)}let m;this.getUniforms=function(){return m===void 0&&b(this),m};let w;this.getAttributes=function(){return w===void 0&&b(this),w};let P=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return P===!1&&(P=s.getProgramParameter(v,Pg)),P},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(v),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Ig++,this.cacheKey=e,this.usedTimes=1,this.program=v,this.vertexShader=y,this.fragmentShader=T,this}var jg=0,ec=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new tc(e),t.set(e,n)),n}},tc=class{constructor(e){this.id=jg++,this.code=e,this.usedTimes=0}};function Qg(i){return i===Ii||i===_r||i===yr}function e0(i,e,t,n,s,r){let a=new ps,o=new ec,c=new Set,l=[],h=new Map,p=n.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function u(m){return c.add(m),m===0?"uv":`uv${m}`}function v(m,w,P,I,O,k){let X=I.fog,U=O.geometry,R=m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial?I.environment:null,G=m.isMeshStandardMaterial||m.isMeshLambertMaterial&&!m.envMap||m.isMeshPhongMaterial&&!m.envMap,V=e.get(m.envMap||R,G),te=d[m.type],q=n.precision;m.precision!==null&&(q=n.getMaxPrecision(m.precision),q!==m.precision&&Ye("WebGLProgram.getParameters:",m.precision,"not supported, using",q,"instead."));let Q=U.morphAttributes.position||U.morphAttributes.normal||U.morphAttributes.color,ie=Q!==void 0?Q.length:0,Re=0;U.morphAttributes.position!==void 0&&(Re=1),U.morphAttributes.normal!==void 0&&(Re=2),U.morphAttributes.color!==void 0&&(Re=3);let Le,Z,se,Te;if(te){let we=Zn[te];Le=we.vertexShader,Z=we.fragmentShader}else{Le=m.vertexShader,Z=m.fragmentShader;let we=o.getVertexShaderStage(m),ft=o.getFragmentShaderStage(m);o.update(m,we,ft),se=we.id,Te=ft.id}let Oe=i.getRenderTarget(),pe=i.state.buffers.depth.getReversed(),ye=O.isInstancedMesh===!0,He=O.isBatchedMesh===!0,oe=!!m.map,Ae=!!m.matcap,Ke=!!V,We=Ke&&V.isPMREMTexture===!0,ut=!!m.aoMap,lt=!!m.lightMap,Ft=!!m.bumpMap&&m.wireframe===!1,K=!!m.normalMap,le=!!m.displacementMap,st=!!m.emissiveMap,Tt=!!m.metalnessMap,nt=!!m.roughnessMap,Wt=m.anisotropy>0,B=m.clearcoat>0,Xt=m.diffuseRoughness>0,_t=m.dispersion>0,St=m.retroreflectivity>0,be=m.iridescence>0,Lt=m.sheen>0,Xe=m.transmission>0,Je=Wt&&!!m.anisotropyMap,C=B&&!!m.clearcoatMap,S=B&&!!m.clearcoatNormalMap,Y=B&&!!m.clearcoatRoughnessMap,ce=Xt&&!!m.diffuseRoughnessMap,ne=be&&!!m.iridescenceMap,ge=be&&!!m.iridescenceThicknessMap,_e=Lt&&!!m.sheenColorMap,J=Lt&&!!m.sheenRoughnessMap,j=!!m.specularMap,ue=!!m.specularColorMap,D=!!m.specularIntensityMap,ee=Xe&&!!m.transmissionMap,$=Xe&&!!m.thicknessMap,xe=!!m.gradientMap,me=!!m.alphaMap,ve=m.alphaTest>0,Fe=!!m.alphaHash,Qe=!!m.extensions,he=qn;m.toneMapped&&(Oe===null||Oe.isXRRenderTarget===!0)&&(he=i.toneMapping);let Be=We?V.isCompressedCubeTexture?V.image[0].mipmaps:V.mipmaps:null,et={shaderID:te,shaderType:m.type,shaderName:m.name,vertexShader:Le,fragmentShader:Z,defines:m.defines,customVertexShaderID:se,customFragmentShaderID:Te,isRawShaderMaterial:m.isRawShaderMaterial===!0,glslVersion:m.glslVersion,precision:q,batching:He,batchingColor:He&&O._colorsTexture!==null,instancing:ye,instancingColor:ye&&O.instanceColor!==null,instancingMorph:ye&&O.morphTexture!==null,outputColorSpace:Oe===null?i.outputColorSpace:Oe.isXRRenderTarget===!0?Oe.texture.colorSpace:pt.workingColorSpace,alphaToCoverage:!!m.alphaToCoverage,map:oe,matcap:Ae,envMap:Ke,envMapMode:Ke&&V.mapping,envMapPMREM:We,envMapMaxLod:We?Be.length-1:null,envMapSize:We?Be[0].width:null,aoMap:ut,lightMap:lt,bumpMap:Ft,normalMap:K,displacementMap:le,emissiveMap:st,normalMapObjectSpace:K&&m.normalMapType===yh,normalMapTangentSpace:K&&m.normalMapType===Dl,packedNormalMap:K&&m.normalMapType===Dl&&Qg(m.normalMap.format),metalnessMap:Tt,roughnessMap:nt,anisotropy:Wt,anisotropyMap:Je,clearcoat:B,clearcoatMap:C,clearcoatNormalMap:S,clearcoatRoughnessMap:Y,diffuseRoughness:Xt,diffuseRoughnessMap:ce,dispersion:_t,retroreflection:St,iridescence:be,iridescenceMap:ne,iridescenceThicknessMap:ge,sheen:Lt,sheenColorMap:_e,sheenRoughnessMap:J,specularMap:j,specularColorMap:ue,specularIntensityMap:D,transmission:Xe,transmissionMap:ee,thicknessMap:$,gradientMap:xe,opaque:m.transparent===!1&&m.blending===ys&&m.alphaToCoverage===!1,alphaMap:me,alphaTest:ve,alphaHash:Fe,combine:m.combine,mapUv:oe&&u(m.map.channel),aoMapUv:ut&&u(m.aoMap.channel),lightMapUv:lt&&u(m.lightMap.channel),bumpMapUv:Ft&&u(m.bumpMap.channel),normalMapUv:K&&u(m.normalMap.channel),displacementMapUv:le&&u(m.displacementMap.channel),emissiveMapUv:st&&u(m.emissiveMap.channel),metalnessMapUv:Tt&&u(m.metalnessMap.channel),roughnessMapUv:nt&&u(m.roughnessMap.channel),anisotropyMapUv:Je&&u(m.anisotropyMap.channel),clearcoatMapUv:C&&u(m.clearcoatMap.channel),clearcoatNormalMapUv:S&&u(m.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Y&&u(m.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ce&&u(m.diffuseRoughnessMap.channel),iridescenceMapUv:ne&&u(m.iridescenceMap.channel),iridescenceThicknessMapUv:ge&&u(m.iridescenceThicknessMap.channel),sheenColorMapUv:_e&&u(m.sheenColorMap.channel),sheenRoughnessMapUv:J&&u(m.sheenRoughnessMap.channel),specularMapUv:j&&u(m.specularMap.channel),specularColorMapUv:ue&&u(m.specularColorMap.channel),specularIntensityMapUv:D&&u(m.specularIntensityMap.channel),transmissionMapUv:ee&&u(m.transmissionMap.channel),thicknessMapUv:$&&u(m.thicknessMap.channel),alphaMapUv:me&&u(m.alphaMap.channel),vertexTangents:!!U.attributes.tangent&&(K||Wt),vertexNormals:!!U.attributes.normal,vertexColors:m.vertexColors,vertexAlphas:m.vertexColors===!0&&!!U.attributes.color&&U.attributes.color.itemSize===4,pointsUvs:O.isPoints===!0&&!!U.attributes.uv&&(oe||me),fog:!!X,useFog:m.fog===!0,fogExp2:!!X&&X.isFogExp2,flatShading:m.wireframe===!1&&(m.flatShading===!0||U.attributes.normal===void 0&&K===!1&&(m.isMeshLambertMaterial||m.isMeshPhongMaterial||m.isMeshStandardMaterial||m.isMeshPhysicalMaterial)),sizeAttenuation:m.sizeAttenuation===!0,logarithmicDepthBuffer:p,reversedDepthBuffer:pe,skinning:O.isSkinnedMesh===!0,hasPositionAttribute:U.attributes.position!==void 0,morphTargets:U.morphAttributes.position!==void 0,morphNormals:U.morphAttributes.normal!==void 0,morphColors:U.morphAttributes.color!==void 0,morphTargetsCount:ie,morphTextureStride:Re,numSunLights:w.sun.length,numDirLights:w.directional.length,numPointLights:w.point.length,numSpotLights:w.spot.length,numSpotLightMaps:w.spotLightMap.length,numRectAreaLights:w.rectArea.length,numHemiLights:w.hemi.length,numSunLightShadows:w.sunShadowMap.length,numDirLightShadows:w.directionalShadowMap.length,numPointLightShadows:w.pointShadowMap.length,numSpotLightShadows:w.spotShadowMap.length,numSpotLightShadowsWithMaps:w.numSpotLightShadowsWithMaps,numLightProbes:w.numLightProbes,numLightProbeGrids:k.filter(we=>we.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:m.dithering,shadowMapEnabled:i.shadowMap.enabled&&P.length>0,shadowMapType:i.shadowMap.type,toneMapping:he,decodeVideoTexture:oe&&m.map.isVideoTexture===!0&&pt.getTransfer(m.map.colorSpace)===Et,decodeVideoTextureEmissive:st&&m.emissiveMap.isVideoTexture===!0&&pt.getTransfer(m.emissiveMap.colorSpace)===Et,premultipliedAlpha:m.premultipliedAlpha,doubleSided:m.side===Tn,flipSided:m.side===un,useDepthPacking:m.depthPacking>=0,depthPacking:m.depthPacking||0,index0AttributeName:m.index0AttributeName,extensionClipCullDistance:Qe&&m.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Qe&&m.extensions.multiDraw===!0||He)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:m.customProgramCacheKey()};return et.vertexUv1s=c.has(1),et.vertexUv2s=c.has(2),et.vertexUv3s=c.has(3),c.clear(),et}function E(m){let w=[];if(m.shaderID?w.push(m.shaderID):(w.push(m.customVertexShaderID),w.push(m.customFragmentShaderID)),m.defines!==void 0)for(let P in m.defines)w.push(P),w.push(m.defines[P]);return m.isRawShaderMaterial===!1&&(g(w,m),f(w,m),w.push(i.outputColorSpace)),w.push(m.customProgramCacheKey),w.join()}function g(m,w){m.push(w.precision),m.push(w.outputColorSpace),m.push(w.envMapMode),m.push(w.envMapPMREM),m.push(w.envMapMaxLod),m.push(w.envMapSize),m.push(w.mapUv),m.push(w.alphaMapUv),m.push(w.lightMapUv),m.push(w.aoMapUv),m.push(w.bumpMapUv),m.push(w.normalMapUv),m.push(w.displacementMapUv),m.push(w.emissiveMapUv),m.push(w.metalnessMapUv),m.push(w.roughnessMapUv),m.push(w.anisotropyMapUv),m.push(w.clearcoatMapUv),m.push(w.clearcoatNormalMapUv),m.push(w.clearcoatRoughnessMapUv),m.push(w.diffuseRoughnessMapUv),m.push(w.iridescenceMapUv),m.push(w.iridescenceThicknessMapUv),m.push(w.sheenColorMapUv),m.push(w.sheenRoughnessMapUv),m.push(w.specularMapUv),m.push(w.specularColorMapUv),m.push(w.specularIntensityMapUv),m.push(w.transmissionMapUv),m.push(w.thicknessMapUv),m.push(w.combine),m.push(w.fogExp2),m.push(w.sizeAttenuation),m.push(w.morphTargetsCount),m.push(w.numSunLights),m.push(w.numDirLights),m.push(w.numPointLights),m.push(w.numSpotLights),m.push(w.numSpotLightMaps),m.push(w.numHemiLights),m.push(w.numRectAreaLights),m.push(w.numSunLightShadows),m.push(w.numDirLightShadows),m.push(w.numPointLightShadows),m.push(w.numSpotLightShadows),m.push(w.numSpotLightShadowsWithMaps),m.push(w.numLightProbes),m.push(w.numLightProbeGrids),m.push(w.shadowMapType),m.push(w.toneMapping),m.push(w.numClippingPlanes),m.push(w.numClipIntersection),m.push(w.depthPacking)}function f(m,w){a.disableAll(),w.instancing&&a.enable(0),w.instancingColor&&a.enable(1),w.instancingMorph&&a.enable(2),w.matcap&&a.enable(3),w.envMap&&a.enable(4),w.normalMapObjectSpace&&a.enable(5),w.normalMapTangentSpace&&a.enable(6),w.clearcoat&&a.enable(7),w.iridescence&&a.enable(8),w.alphaTest&&a.enable(9),w.vertexColors&&a.enable(10),w.vertexAlphas&&a.enable(11),w.vertexUv1s&&a.enable(12),w.vertexUv2s&&a.enable(13),w.vertexUv3s&&a.enable(14),w.vertexTangents&&a.enable(15),w.anisotropy&&a.enable(16),w.alphaHash&&a.enable(17),w.batching&&a.enable(18),w.dispersion&&a.enable(19),w.retroreflection&&a.enable(24),w.diffuseRoughness&&a.enable(25),w.batchingColor&&a.enable(20),w.gradientMap&&a.enable(21),w.packedNormalMap&&a.enable(22),w.vertexNormals&&a.enable(23),m.push(a.mask),a.disableAll(),w.fog&&a.enable(0),w.useFog&&a.enable(1),w.flatShading&&a.enable(2),w.logarithmicDepthBuffer&&a.enable(3),w.reversedDepthBuffer&&a.enable(4),w.skinning&&a.enable(5),w.morphTargets&&a.enable(6),w.morphNormals&&a.enable(7),w.morphColors&&a.enable(8),w.premultipliedAlpha&&a.enable(9),w.shadowMapEnabled&&a.enable(10),w.doubleSided&&a.enable(11),w.flipSided&&a.enable(12),w.useDepthPacking&&a.enable(13),w.dithering&&a.enable(14),w.transmission&&a.enable(15),w.sheen&&a.enable(16),w.opaque&&a.enable(17),w.pointsUvs&&a.enable(18),w.decodeVideoTexture&&a.enable(19),w.decodeVideoTextureEmissive&&a.enable(20),w.alphaToCoverage&&a.enable(21),w.numLightProbeGrids>0&&a.enable(22),w.hasPositionAttribute&&a.enable(23),m.push(a.mask)}function _(m){let w=d[m.type],P;if(w){let I=Zn[w];P=Uh.clone(I.uniforms)}else P=m.uniforms;return P}function A(m,w){let P=h.get(w);return P!==void 0?++P.usedTimes:(P=new Kg(i,w,m,s),l.push(P),h.set(w,P)),P}function y(m){if(--m.usedTimes===0){let w=l.indexOf(m);l[w]=l[l.length-1],l.pop(),h.delete(m.cacheKey),m.destroy()}}function T(m){o.remove(m)}function b(){o.dispose()}return{getParameters:v,getProgramCacheKey:E,getUniforms:_,acquireProgram:A,releaseProgram:y,releaseShaderCache:T,programs:l,dispose:b}}function t0(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,c){i.get(a)[o]=c}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function n0(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function td(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function nd(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(d){let u=0;return d.isInstancedMesh&&(u+=2),d.isSkinnedMesh&&(u+=1),u}function o(d,u,v,E,g,f){let _=i[e];return _===void 0?(_={id:d.id,object:d,geometry:u,material:v,materialVariant:a(d),groupOrder:E,renderOrder:d.renderOrder,z:g,group:f},i[e]=_):(_.id=d.id,_.object=d,_.geometry=u,_.material=v,_.materialVariant=a(d),_.groupOrder=E,_.renderOrder=d.renderOrder,_.z=g,_.group=f),e++,_}function c(d,u,v,E,g,f,_){_.reversedDepth===!0&&(g=-g);let A=o(d,u,v,E,g,f);v.transmission>0?n.push(A):v.transparent===!0?s.push(A):t.push(A)}function l(d,u,v,E,g,f){let _=o(d,u,v,E,g,f);v.transmission>0?n.unshift(_):v.transparent===!0?s.unshift(_):t.unshift(_)}function h(d,u){t.length>1&&t.sort(d||n0),n.length>1&&n.sort(u||td),s.length>1&&s.sort(u||td)}function p(){for(let d=e,u=i.length;d<u;d++){let v=i[d];if(v.id===null)break;v.id=null,v.object=null,v.geometry=null,v.material=null,v.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:c,unshift:l,finish:p,sort:h}}function i0(){let i=new WeakMap;function e(n,s){let r=i.get(n),a;return r===void 0?(a=new nd,i.set(n,[a])):s>=r.length?(a=new nd,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function s0(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new F,color:new mt};break;case"SpotLight":t={position:new F,direction:new F,color:new mt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new F,color:new mt,distance:0,decay:0};break;case"HemisphereLight":t={direction:new F,skyColor:new mt,groundColor:new mt};break;case"RectAreaLight":t={color:new mt,position:new F,halfWidth:new F,halfHeight:new F};break}return i[e.id]=t,t}}}function r0(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ze};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ze};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ze,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var a0=0;function o0(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function l0(i){let e=new s0,t=r0(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new F);let s=new F,r=new Nt,a=new Nt;function o(l){let h=0,p=0,d=0;for(let k=0;k<9;k++)n.probe[k].set(0,0,0);let u=0,v=0,E=0,g=0,f=0,_=0,A=0,y=0,T=0,b=0,m=0,w=0,P=0,I=0;l.sort(o0);for(let k=0,X=l.length;k<X;k++){let U=l[k],R=U.color,G=U.intensity,V=U.distance,te=null;if(U.shadow&&U.shadow.map&&(U.shadow.map.texture.format===Ii?te=U.shadow.map.texture:te=U.shadow.map.depthTexture||U.shadow.map.texture),U.isAmbientLight)h+=R.r*G,p+=R.g*G,d+=R.b*G;else if(U.isLightProbe){for(let q=0;q<9;q++)n.probe[q].addScaledVector(U.sh.coefficients[q],G);I++}else if(U.isSunLight){let q=e.get(U);if(q.color.copy(U.color).multiplyScalar(U.intensity),U.castShadow){let Q=U.shadow,ie=t.get(U);ie.shadowIntensity=Q.intensity,ie.shadowBias=Q.bias,ie.shadowNormalBias=Q.normalBias,ie.shadowRadius=Q.radius,ie.shadowMapSize.copy(Q.mapSize).multiply(Q.getFrameExtents()),n.sunShadow[v]=ie,n.sunShadowMap[v]=te;let Re=Q.getViewportCount();for(let Le=0;Le<Re;Le++)n.sunShadowMatrix[E+Le]=Q.getMatrix(Le),n.sunShadowCascade[E+Le]=Q._cascadeData[Le];E+=Re,v++}n.sun[u]=q,u++}else if(U.isDirectionalLight){let q=e.get(U);if(q.color.copy(U.color).multiplyScalar(U.intensity),U.castShadow){let Q=U.shadow,ie=t.get(U);ie.shadowIntensity=Q.intensity,ie.shadowBias=Q.bias,ie.shadowNormalBias=Q.normalBias,ie.shadowRadius=Q.radius,ie.shadowMapSize=Q.mapSize,n.directionalShadow[g]=ie,n.directionalShadowMap[g]=te,n.directionalShadowMatrix[g]=U.shadow.matrix,T++}n.directional[g]=q,g++}else if(U.isSpotLight){let q=e.get(U);q.position.setFromMatrixPosition(U.matrixWorld),q.color.copy(R).multiplyScalar(G),q.distance=V,q.coneCos=Math.cos(U.angle),q.penumbraCos=Math.cos(U.angle*(1-U.penumbra)),q.decay=U.decay,n.spot[_]=q;let Q=U.shadow;if(U.map&&(n.spotLightMap[w]=U.map,w++,Q.updateMatrices(U),U.castShadow&&P++),n.spotLightMatrix[_]=Q.matrix,U.castShadow){let ie=t.get(U);ie.shadowIntensity=Q.intensity,ie.shadowBias=Q.bias,ie.shadowNormalBias=Q.normalBias,ie.shadowRadius=Q.radius,ie.shadowMapSize=Q.mapSize,n.spotShadow[_]=ie,n.spotShadowMap[_]=te,m++}_++}else if(U.isRectAreaLight){let q=e.get(U);q.color.copy(R).multiplyScalar(G),q.halfWidth.set(U.width*.5,0,0),q.halfHeight.set(0,U.height*.5,0),n.rectArea[A]=q,A++}else if(U.isPointLight){let q=e.get(U);if(q.color.copy(U.color).multiplyScalar(U.intensity),q.distance=U.distance,q.decay=U.decay,U.castShadow){let Q=U.shadow,ie=t.get(U);ie.shadowIntensity=Q.intensity,ie.shadowBias=Q.bias,ie.shadowNormalBias=Q.normalBias,ie.shadowRadius=Q.radius,ie.shadowMapSize=Q.mapSize,ie.shadowCameraNear=Q.camera.near,ie.shadowCameraFar=Q.camera.far,n.pointShadow[f]=ie,n.pointShadowMap[f]=te,n.pointShadowMatrix[f]=U.shadow.matrix,b++}n.point[f]=q,f++}else if(U.isHemisphereLight){let q=e.get(U);q.skyColor.copy(U.color).multiplyScalar(G),q.groundColor.copy(U.groundColor).multiplyScalar(G),n.hemi[y]=q,y++}}A>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Ce.LTC_FLOAT_1,n.rectAreaLTC2=Ce.LTC_FLOAT_2):(n.rectAreaLTC1=Ce.LTC_HALF_1,n.rectAreaLTC2=Ce.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=p,n.ambient[2]=d;let O=n.hash;(O.sunLength!==u||O.directionalLength!==g||O.pointLength!==f||O.spotLength!==_||O.rectAreaLength!==A||O.hemiLength!==y||O.numSunShadows!==v||O.numDirectionalShadows!==T||O.numPointShadows!==b||O.numSpotShadows!==m||O.numSpotMaps!==w||O.numLightProbes!==I)&&(n.sun.length=u,n.directional.length=g,n.spot.length=_,n.rectArea.length=A,n.point.length=f,n.hemi.length=y,n.sunShadow.length=v,n.sunShadowMap.length=v,n.sunShadowMatrix.length=E,n.sunShadowCascade.length=E,n.directionalShadow.length=T,n.directionalShadowMap.length=T,n.directionalShadowMatrix.length=T,n.pointShadow.length=b,n.pointShadowMap.length=b,n.pointShadowMatrix.length=b,n.spotShadow.length=m,n.spotShadowMap.length=m,n.spotLightMatrix.length=m+w-P,n.spotLightMap.length=w,n.numSpotLightShadowsWithMaps=P,n.numLightProbes=I,O.sunLength=u,O.directionalLength=g,O.pointLength=f,O.spotLength=_,O.rectAreaLength=A,O.hemiLength=y,O.numSunShadows=v,O.numDirectionalShadows=T,O.numPointShadows=b,O.numSpotShadows=m,O.numSpotMaps=w,O.numLightProbes=I,n.version=a0++)}function c(l,h){let p=0,d=0,u=0,v=0,E=0,g=0,f=h.matrixWorldInverse;for(let _=0,A=l.length;_<A;_++){let y=l[_];if(y.isSunLight){let T=n.sun[p];T.direction.setFromMatrixPosition(y.matrixWorld),T.direction.transformDirection(f),p++}else if(y.isDirectionalLight){let T=n.directional[d];T.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),T.direction.sub(s),T.direction.transformDirection(f),d++}else if(y.isSpotLight){let T=n.spot[v];T.position.setFromMatrixPosition(y.matrixWorld),T.position.applyMatrix4(f),T.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),T.direction.sub(s),T.direction.transformDirection(f),v++}else if(y.isRectAreaLight){let T=n.rectArea[E];T.position.setFromMatrixPosition(y.matrixWorld),T.position.applyMatrix4(f),a.identity(),r.copy(y.matrixWorld),r.premultiply(f),a.extractRotation(r),T.halfWidth.set(y.width*.5,0,0),T.halfHeight.set(0,y.height*.5,0),T.halfWidth.applyMatrix4(a),T.halfHeight.applyMatrix4(a),E++}else if(y.isPointLight){let T=n.point[u];T.position.setFromMatrixPosition(y.matrixWorld),T.position.applyMatrix4(f),u++}else if(y.isHemisphereLight){let T=n.hemi[g];T.direction.setFromMatrixPosition(y.matrixWorld),T.direction.transformDirection(f),g++}}}return{setup:o,setupView:c,state:n}}function id(i){let e=new l0(i),t=[],n=[],s=[];function r(p){h.camera=p,t.length=0,n.length=0,s.length=0}function a(p){p.isLightProbeGrid?s.push(p):t.push(p)}function o(p){n.push(p)}function c(){e.setup(t),s.sort((p,d)=>p.priority-d.priority||p.id-d.id)}function l(p){e.setupView(t,p)}let h={lightsArray:t,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:c,setupLightsView:l,pushLight:a,pushShadow:o}}function c0(i){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new id(i),e.set(s,[o])):r>=a.length?(o=new id(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}var h0=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,d0=`uniform sampler2D shadow_pass;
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
}`,u0=[new F(1,0,0),new F(-1,0,0),new F(0,1,0),new F(0,-1,0),new F(0,0,1),new F(0,0,-1)],p0=[new F(0,-1,0),new F(0,-1,0),new F(0,0,1),new F(0,0,-1),new F(0,-1,0),new F(0,-1,0)],sd=new Nt,br=new F,Zl=new F;function f0(i,e,t){let n=new ki,s=new Ze,r=new Ze,a=new Bt,o=new Sa,c=new wa,l={},h=t.maxTextureSize,p={[Yn]:un,[un]:Yn,[Tn]:Tn},d=new Xn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ze},radius:{value:4}},vertexShader:h0,fragmentShader:d0}),u=d.clone();u.defines.HORIZONTAL_PASS=1;let v=new At;v.setAttribute("position",new bn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let E=new dn(v,d),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=pr;let f=this.type;this.render=function(b,m,w){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||b.length===0)return;this.type===Kc&&(Ye("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=pr);let P=i.getRenderTarget(),I=i.getActiveCubeFace(),O=i.getActiveMipmapLevel(),k=i.state;k.setBlending(zi),k.buffers.depth.getReversed()===!0?k.buffers.color.setClear(0,0,0,0):k.buffers.color.setClear(1,1,1,1),k.buffers.depth.setTest(!0),k.setScissorTest(!1);let X=f!==this.type;X&&m.traverse(function(U){U.material&&(Array.isArray(U.material)?U.material.forEach(R=>R.needsUpdate=!0):U.material.needsUpdate=!0)});for(let U=0,R=b.length;U<R;U++){let G=b[U],V=G.shadow;if(V===void 0){Ye("WebGLShadowMap:",G,"has no shadow.");continue}if(V.autoUpdate===!1&&V.needsUpdate===!1)continue;s.copy(V.mapSize);let te=V.getFrameExtents();s.multiply(te),r.copy(V.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/te.x),s.x=r.x*te.x,V.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/te.y),s.y=r.y*te.y,V.mapSize.y=r.y));let q=i.state.buffers.depth.getReversed();if(V.camera._reversedDepth=q,V.map===null||X===!0){if(V.map!==null&&(V.map.depthTexture!==null&&(V.map.depthTexture.dispose(),V.map.depthTexture=null),V.map.dispose()),this.type===_s){if(G.isPointLight){Ye("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}V.map=new Sn(s.x,s.y,{format:Ii,type:Gn,minFilter:cn,magFilter:cn,generateMipmaps:!1}),V.map.texture.name=G.name+".shadowMap",V.map.depthTexture=new hi(s.x,s.y,Hn),V.map.depthTexture.name=G.name+".shadowMapDepth",V.map.depthTexture.format=ai,V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=Kt,V.map.depthTexture.magFilter=Kt}else G.isPointLight?(V.map=new Sr(s.x),V.map.depthTexture=new js(s.x,zn)):(V.map=new Sn(s.x,s.y),V.map.depthTexture=new hi(s.x,s.y,zn)),V.map.depthTexture.name=G.name+".shadowMap",V.map.depthTexture.format=ai,this.type===pr?(V.map.depthTexture.compareFunction=q?Fl:Ul,V.map.depthTexture.minFilter=cn,V.map.depthTexture.magFilter=cn):(V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=Kt,V.map.depthTexture.magFilter=Kt);V.camera.updateProjectionMatrix()}V.map.isWebGLCubeRenderTarget!==!0&&(V.map.width!==s.x||V.map.height!==s.y)&&V.map.setSize(s.x,s.y);let Q=V.map.isWebGLCubeRenderTarget?6:V.getViewportCount();G.isPointLight!==!0&&V.updateMatrices(G,w);let ie=(V.camera.layers.mask&4294967294)!==0?V.camera.layers:w.layers;for(let Re=0;Re<Q;Re++){let Le=V.getCamera(Re);if(G.isPointLight){let Z=V.camera,se=V.matrix,Te=G.distance||Z.far;Te!==Z.far&&(Z.far=Te,Z.updateProjectionMatrix()),br.setFromMatrixPosition(G.matrixWorld),Z.position.copy(br),Zl.copy(Z.position),Zl.add(u0[Re]),Z.up.copy(p0[Re]),Z.lookAt(Zl),Z.updateMatrixWorld(),se.makeTranslation(-br.x,-br.y,-br.z),sd.multiplyMatrices(Z.projectionMatrix,Z.matrixWorldInverse),V._frustum.setFromProjectionMatrix(sd,Z.coordinateSystem,Z.reversedDepth)}if(V.map.isWebGLCubeRenderTarget)i.setRenderTarget(V.map,Re),i.clear();else{Re===0&&(i.setRenderTarget(V.map),i.clear());let Z=V.getViewport(Re);a.set(r.x*Z.x,r.y*Z.y,r.x*Z.z,r.y*Z.w),k.viewport(a)}n=V.getFrustum(Re),y(m,w,Le,G,ie,this.type)}V.isPointLightShadow!==!0&&this.type===_s&&_(V,w),V.needsUpdate=!1}f=this.type,g.needsUpdate=!1,i.setRenderTarget(P,I,O)};function _(b,m){let w=e.update(E);d.defines.VSM_SAMPLES!==b.blurSamples&&(d.defines.VSM_SAMPLES=b.blurSamples,u.defines.VSM_SAMPLES=b.blurSamples,d.needsUpdate=!0,u.needsUpdate=!0),b.mapPass===null?b.mapPass=new Sn(s.x,s.y,{format:Ii,type:Gn}):(b.mapPass.width!==b.map.width||b.mapPass.height!==b.map.height)&&b.mapPass.setSize(b.map.width,b.map.height),d.uniforms.shadow_pass.value=b.map.depthTexture,d.uniforms.resolution.value.set(b.map.width,b.map.height),d.uniforms.radius.value=b.radius,i.setRenderTarget(b.mapPass),i.clear(),i.renderBufferDirect(m,null,w,d,E,null),u.uniforms.shadow_pass.value=b.mapPass.texture,u.uniforms.resolution.value.set(b.map.width,b.map.height),u.uniforms.radius.value=b.radius,i.setRenderTarget(b.map),i.clear(),i.renderBufferDirect(m,null,w,u,E,null)}function A(b,m,w,P){let I=null,O=w.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(O!==void 0)I=O;else if(I=w.isPointLight===!0?c:o,i.localClippingEnabled&&m.clipShadows===!0&&Array.isArray(m.clippingPlanes)&&m.clippingPlanes.length!==0||m.displacementMap&&m.displacementScale!==0||m.alphaMap&&m.alphaTest>0||m.map&&m.alphaTest>0||m.alphaToCoverage===!0){let k=I.uuid,X=m.uuid,U=l[k];U===void 0&&(U={},l[k]=U);let R=U[X];R===void 0&&(R=I.clone(),U[X]=R,m.addEventListener("dispose",T)),I=R}if(I.visible=m.visible,I.wireframe=m.wireframe,P===_s?I.side=m.shadowSide!==null?m.shadowSide:m.side:I.side=m.shadowSide!==null?m.shadowSide:p[m.side],I.alphaMap=m.alphaMap,I.alphaTest=m.alphaToCoverage===!0?.5:m.alphaTest,I.map=m.map,I.clipShadows=m.clipShadows,I.clippingPlanes=m.clippingPlanes,I.clipIntersection=m.clipIntersection,I.displacementMap=m.displacementMap,I.displacementScale=m.displacementScale,I.displacementBias=m.displacementBias,I.wireframeLinewidth=m.wireframeLinewidth,I.linewidth=m.linewidth,w.isPointLight===!0&&I.isMeshDistanceMaterial===!0){let k=i.properties.get(I);k.light=w}return I}function y(b,m,w,P,I,O){if(b.visible===!1)return;if(b.layers.test(I)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&O===_s)&&(!b.frustumCulled||b.intersectsFrustum(n))){b.modelViewMatrix.multiplyMatrices(w.matrixWorldInverse,b.matrixWorld);let U=e.update(b),R=b.material;if(Array.isArray(R)){let G=U.groups;for(let V=0,te=G.length;V<te;V++){let q=G[V],Q=R[q.materialIndex];if(Q&&Q.visible){let ie=A(b,Q,P,O);b.onBeforeShadow(i,b,m,w,U,ie,q),i.renderBufferDirect(w,null,U,ie,b,q),b.onAfterShadow(i,b,m,w,U,ie,q)}}}else if(R.visible){let G=A(b,R,P,O);b.onBeforeShadow(i,b,m,w,U,G,null),i.renderBufferDirect(w,null,U,G,b,null),b.onAfterShadow(i,b,m,w,U,G,null)}}let X=b.children;for(let U=0,R=X.length;U<R;U++)y(X[U],m,w,P,I,O)}function T(b){b.target.removeEventListener("dispose",T);for(let w in l){let P=l[w],I=b.target.uuid;I in P&&(P[I].dispose(),delete P[I])}}}function m0(i,e){function t(){let D=!1,ee=new Bt,$=null,xe=new Bt(0,0,0,0);return{setMask:function(me){$!==me&&!D&&(i.colorMask(me,me,me,me),$=me)},setLocked:function(me){D=me},setClear:function(me,ve,Fe,Qe,he){he===!0&&(me*=Qe,ve*=Qe,Fe*=Qe),ee.set(me,ve,Fe,Qe),xe.equals(ee)===!1&&(i.clearColor(me,ve,Fe,Qe),xe.copy(ee))},reset:function(){D=!1,$=null,xe.set(-1,0,0,0)}}}function n(){let D=!1,ee=!1,$=null,xe=null,me=null;return{setReversed:function(ve){if(ee!==ve){let Fe=e.get("EXT_clip_control");ve?Fe.clipControlEXT(Fe.LOWER_LEFT_EXT,Fe.ZERO_TO_ONE_EXT):Fe.clipControlEXT(Fe.LOWER_LEFT_EXT,Fe.NEGATIVE_ONE_TO_ONE_EXT),ee=ve;let Qe=me;me=null,this.setClear(Qe)}},getReversed:function(){return ee},setTest:function(ve){ve?pe(i.DEPTH_TEST):ye(i.DEPTH_TEST)},setMask:function(ve){$!==ve&&!D&&(i.depthMask(ve),$=ve)},setFunc:function(ve){if(ee&&(ve=Ih[ve]),xe!==ve){switch(ve){case sa:i.depthFunc(i.NEVER);break;case ra:i.depthFunc(i.ALWAYS);break;case aa:i.depthFunc(i.LESS);break;case ls:i.depthFunc(i.LEQUAL);break;case oa:i.depthFunc(i.EQUAL);break;case la:i.depthFunc(i.GEQUAL);break;case ca:i.depthFunc(i.GREATER);break;case ha:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}xe=ve}},setLocked:function(ve){D=ve},setClear:function(ve){me!==ve&&(me=ve,ee&&(ve=1-ve),i.clearDepth(ve))},reset:function(){D=!1,$=null,xe=null,me=null,ee=!1}}}function s(){let D=!1,ee=null,$=null,xe=null,me=null,ve=null,Fe=null,Qe=null,he=null;return{setTest:function(Be){D||(Be?pe(i.STENCIL_TEST):ye(i.STENCIL_TEST))},setMask:function(Be){ee!==Be&&!D&&(i.stencilMask(Be),ee=Be)},setFunc:function(Be,et,we){($!==Be||xe!==et||me!==we)&&(i.stencilFunc(Be,et,we),$=Be,xe=et,me=we)},setOp:function(Be,et,we){(ve!==Be||Fe!==et||Qe!==we)&&(i.stencilOp(Be,et,we),ve=Be,Fe=et,Qe=we)},setLocked:function(Be){D=Be},setClear:function(Be){he!==Be&&(i.clearStencil(Be),he=Be)},reset:function(){D=!1,ee=null,$=null,xe=null,me=null,ve=null,Fe=null,Qe=null,he=null}}}let r=new t,a=new n,o=new s,c={},l=new WeakMap,h={},p={},d={},u=new WeakMap,v=[],E=null,g=!1,f=null,_=null,A=null,y=null,T=null,b=null,m=null,w=new mt(0,0,0),P=0,I=!1,O=null,k=null,X=null,U=null,R=null,G=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),V=!1,te=0,q=i.getParameter(i.VERSION);q.indexOf("WebGL")!==-1?(te=parseFloat(/^WebGL (\d)/.exec(q)[1]),V=te>=1):q.indexOf("OpenGL ES")!==-1&&(te=parseFloat(/^OpenGL ES (\d)/.exec(q)[1]),V=te>=2);let Q=null,ie={},Re=i.getParameter(i.SCISSOR_BOX),Le=i.getParameter(i.VIEWPORT),Z=new Bt().fromArray(Re),se=new Bt().fromArray(Le);function Te(D,ee,$,xe){let me=new Uint8Array(4),ve=i.createTexture();i.bindTexture(D,ve),i.texParameteri(D,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(D,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Fe=0;Fe<$;Fe++)D===i.TEXTURE_3D||D===i.TEXTURE_2D_ARRAY?i.texImage3D(ee,0,i.RGBA,1,1,xe,0,i.RGBA,i.UNSIGNED_BYTE,me):i.texImage2D(ee+Fe,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,me);return ve}let Oe={};Oe[i.TEXTURE_2D]=Te(i.TEXTURE_2D,i.TEXTURE_2D,1),Oe[i.TEXTURE_CUBE_MAP]=Te(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Oe[i.TEXTURE_2D_ARRAY]=Te(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Oe[i.TEXTURE_3D]=Te(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),pe(i.DEPTH_TEST),a.setFunc(ls),Ft(!1),K(ul),pe(i.CULL_FACE),ut(zi);function pe(D){h[D]!==!0&&(i.enable(D),h[D]=!0)}function ye(D){h[D]!==!1&&(i.disable(D),h[D]=!1)}function He(D,ee){return d[D]!==ee?(i.bindFramebuffer(D,ee),d[D]=ee,D===i.DRAW_FRAMEBUFFER&&(d[i.FRAMEBUFFER]=ee),D===i.FRAMEBUFFER&&(d[i.DRAW_FRAMEBUFFER]=ee),!0):!1}function oe(D,ee){let $=v,xe=!1;if(D){$=u.get(ee),$===void 0&&($=[],u.set(ee,$));let me=D.textures;if($.length!==me.length||$[0]!==i.COLOR_ATTACHMENT0){for(let ve=0,Fe=me.length;ve<Fe;ve++)$[ve]=i.COLOR_ATTACHMENT0+ve;$.length=me.length,xe=!0}}else $[0]!==i.BACK&&($[0]=i.BACK,xe=!0);xe&&i.drawBuffers($)}function Ae(D){return E!==D?(i.useProgram(D),E=D,!0):!1}let Ke={[Hi]:i.FUNC_ADD,[Qc]:i.FUNC_SUBTRACT,[eh]:i.FUNC_REVERSE_SUBTRACT};Ke[th]=i.MIN,Ke[nh]=i.MAX;let We={[ih]:i.ZERO,[sh]:i.ONE,[rh]:i.SRC_COLOR,[gl]:i.SRC_ALPHA,[dh]:i.SRC_ALPHA_SATURATE,[ch]:i.DST_COLOR,[oh]:i.DST_ALPHA,[ah]:i.ONE_MINUS_SRC_COLOR,[xl]:i.ONE_MINUS_SRC_ALPHA,[hh]:i.ONE_MINUS_DST_COLOR,[lh]:i.ONE_MINUS_DST_ALPHA,[uh]:i.CONSTANT_COLOR,[ph]:i.ONE_MINUS_CONSTANT_COLOR,[fh]:i.CONSTANT_ALPHA,[mh]:i.ONE_MINUS_CONSTANT_ALPHA};function ut(D,ee,$,xe,me,ve,Fe,Qe,he,Be){if(D===zi){g===!0&&(ye(i.BLEND),g=!1);return}if(g===!1&&(pe(i.BLEND),g=!0),D!==jc){if(D!==f||Be!==I){if((_!==Hi||T!==Hi)&&(i.blendEquation(i.FUNC_ADD),_=Hi,T=Hi),Be)switch(D){case ys:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case pl:i.blendFunc(i.ONE,i.ONE);break;case fl:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case ml:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:it("WebGLState: Invalid blending: ",D);break}else switch(D){case ys:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case pl:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case fl:it("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case ml:it("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:it("WebGLState: Invalid blending: ",D);break}A=null,y=null,b=null,m=null,w.set(0,0,0),P=0,f=D,I=Be}return}me=me||ee,ve=ve||$,Fe=Fe||xe,(ee!==_||me!==T)&&(i.blendEquationSeparate(Ke[ee],Ke[me]),_=ee,T=me),($!==A||xe!==y||ve!==b||Fe!==m)&&(i.blendFuncSeparate(We[$],We[xe],We[ve],We[Fe]),A=$,y=xe,b=ve,m=Fe),(Qe.equals(w)===!1||he!==P)&&(i.blendColor(Qe.r,Qe.g,Qe.b,he),w.copy(Qe),P=he),f=D,I=!1}function lt(D,ee){D.side===Tn?ye(i.CULL_FACE):pe(i.CULL_FACE);let $=D.side===un;ee&&($=!$),Ft($),D.blending===ys&&D.transparent===!1?ut(zi):ut(D.blending,D.blendEquation,D.blendSrc,D.blendDst,D.blendEquationAlpha,D.blendSrcAlpha,D.blendDstAlpha,D.blendColor,D.blendAlpha,D.premultipliedAlpha),a.setFunc(D.depthFunc),a.setTest(D.depthTest),a.setMask(D.depthWrite),r.setMask(D.colorWrite);let xe=D.stencilWrite;o.setTest(xe),xe&&(o.setMask(D.stencilWriteMask),o.setFunc(D.stencilFunc,D.stencilRef,D.stencilFuncMask),o.setOp(D.stencilFail,D.stencilZFail,D.stencilZPass)),st(D.polygonOffset,D.polygonOffsetFactor,D.polygonOffsetUnits),D.alphaToCoverage===!0?pe(i.SAMPLE_ALPHA_TO_COVERAGE):ye(i.SAMPLE_ALPHA_TO_COVERAGE)}function Ft(D){O!==D&&(D?i.frontFace(i.CW):i.frontFace(i.CCW),O=D)}function K(D){D!==Zc?(pe(i.CULL_FACE),D!==k&&(D===ul?i.cullFace(i.BACK):D===Jc?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):ye(i.CULL_FACE),k=D}function le(D){D!==X&&(V&&i.lineWidth(D),X=D)}function st(D,ee,$){D?(pe(i.POLYGON_OFFSET_FILL),(U!==ee||R!==$)&&(U=ee,R=$,a.getReversed()&&(ee=-ee,$=-$),i.polygonOffset(ee,$))):ye(i.POLYGON_OFFSET_FILL)}function Tt(D){D?pe(i.SCISSOR_TEST):ye(i.SCISSOR_TEST)}function nt(D){D===void 0&&(D=i.TEXTURE0+G-1),Q!==D&&(i.activeTexture(D),Q=D)}function Wt(D,ee,$){$===void 0&&(Q===null?$=i.TEXTURE0+G-1:$=Q);let xe=ie[$];xe===void 0&&(xe={type:void 0,texture:void 0},ie[$]=xe),(xe.type!==D||xe.texture!==ee)&&(Q!==$&&(i.activeTexture($),Q=$),i.bindTexture(D,ee||Oe[D]),xe.type=D,xe.texture=ee)}function B(){let D=ie[Q];D!==void 0&&D.type!==void 0&&(i.bindTexture(D.type,null),D.type=void 0,D.texture=void 0)}function Xt(){try{i.compressedTexImage2D(...arguments)}catch(D){it("WebGLState:",D)}}function _t(){try{i.compressedTexImage3D(...arguments)}catch(D){it("WebGLState:",D)}}function St(){try{i.texSubImage2D(...arguments)}catch(D){it("WebGLState:",D)}}function be(){try{i.texSubImage3D(...arguments)}catch(D){it("WebGLState:",D)}}function Lt(){try{i.compressedTexSubImage2D(...arguments)}catch(D){it("WebGLState:",D)}}function Xe(){try{i.compressedTexSubImage3D(...arguments)}catch(D){it("WebGLState:",D)}}function Je(){try{i.texStorage2D(...arguments)}catch(D){it("WebGLState:",D)}}function C(){try{i.texStorage3D(...arguments)}catch(D){it("WebGLState:",D)}}function S(){try{i.texImage2D(...arguments)}catch(D){it("WebGLState:",D)}}function Y(){try{i.texImage3D(...arguments)}catch(D){it("WebGLState:",D)}}function ce(D){return p[D]!==void 0?p[D]:i.getParameter(D)}function ne(D,ee){p[D]!==ee&&(i.pixelStorei(D,ee),p[D]=ee)}function ge(D){Z.equals(D)===!1&&(i.scissor(D.x,D.y,D.z,D.w),Z.copy(D))}function _e(D){se.equals(D)===!1&&(i.viewport(D.x,D.y,D.z,D.w),se.copy(D))}function J(D,ee){let $=l.get(ee);$===void 0&&($=new WeakMap,l.set(ee,$));let xe=$.get(D);xe===void 0&&(xe=i.getUniformBlockIndex(ee,D.name),i.uniformBlockBinding(ee,xe,xe),$.set(D,xe))}function j(D,ee,$){let me=l.get(ee).get(D);c[me]!==$&&(i.bindBufferBase(i.UNIFORM_BUFFER,me,$),c[me]=$)}function ue(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},p={},Q=null,ie={},d={},c={},u=new WeakMap,v=[],E=null,g=!1,f=null,_=null,A=null,y=null,T=null,b=null,m=null,w=new mt(0,0,0),P=0,I=!1,O=null,k=null,X=null,U=null,R=null,Z.set(0,0,i.canvas.width,i.canvas.height),se.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:pe,disable:ye,bindFramebuffer:He,drawBuffers:oe,useProgram:Ae,setBlending:ut,setMaterial:lt,setFlipSided:Ft,setCullFace:K,setLineWidth:le,setPolygonOffset:st,setScissorTest:Tt,activeTexture:nt,bindTexture:Wt,unbindTexture:B,compressedTexImage2D:Xt,compressedTexImage3D:_t,texImage2D:S,texImage3D:Y,pixelStorei:ne,getParameter:ce,updateUBOMapping:J,uniformBlockBinding:j,texStorage2D:Je,texStorage3D:C,texSubImage2D:St,texSubImage3D:be,compressedTexSubImage2D:Lt,compressedTexSubImage3D:Xe,scissor:ge,viewport:_e,reset:ue}}function g0(i,e,t,n,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Ze,h=new WeakMap,p=new Set,d,u=new WeakMap,v=new Set,E=new FinalizationRegistry(C=>v.delete(C)),g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function f(C,S){return g?new OffscreenCanvas(C,S):Ws("canvas")}function _(C,S,Y){let ce=1,ne=Je(C);if((ne.width>Y||ne.height>Y)&&(ce=Y/Math.max(ne.width,ne.height)),ce<1)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){let ge=Math.floor(ce*ne.width),_e=Math.floor(ce*ne.height);d===void 0&&(d=f(ge,_e));let J=S?f(ge,_e):d;return J.width=ge,J.height=_e,J.getContext("2d").drawImage(C,0,0,ge,_e),Ye("WebGLRenderer: Texture has been resized from ("+ne.width+"x"+ne.height+") to ("+ge+"x"+_e+")."),J}else return"data"in C&&Ye("WebGLRenderer: Image in DataTexture is too big ("+ne.width+"x"+ne.height+")."),C;return C}function A(C){return C.generateMipmaps}function y(C){i.generateMipmap(C)}function T(C){return C.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:C.isWebGL3DRenderTarget?i.TEXTURE_3D:C.isWebGLArrayRenderTarget||C.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function b(C,S,Y,ce,ne,ge=!1){if(C!==null){if(i[C]!==void 0)return i[C];Ye("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let _e;ce&&(_e=e.get("EXT_texture_norm16"),_e||Ye("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let J=S;if(S===i.RED&&(Y===i.FLOAT&&(J=i.R32F),Y===i.HALF_FLOAT&&(J=i.R16F),Y===i.UNSIGNED_BYTE&&(J=i.R8),Y===i.UNSIGNED_SHORT&&_e&&(J=_e.R16_EXT),Y===i.SHORT&&_e&&(J=_e.R16_SNORM_EXT)),S===i.RED_INTEGER&&(Y===i.UNSIGNED_BYTE&&(J=i.R8UI),Y===i.UNSIGNED_SHORT&&(J=i.R16UI),Y===i.UNSIGNED_INT&&(J=i.R32UI),Y===i.BYTE&&(J=i.R8I),Y===i.SHORT&&(J=i.R16I),Y===i.INT&&(J=i.R32I)),S===i.RG&&(Y===i.FLOAT&&(J=i.RG32F),Y===i.HALF_FLOAT&&(J=i.RG16F),Y===i.UNSIGNED_BYTE&&(J=i.RG8),Y===i.UNSIGNED_SHORT&&_e&&(J=_e.RG16_EXT),Y===i.SHORT&&_e&&(J=_e.RG16_SNORM_EXT)),S===i.RG_INTEGER&&(Y===i.UNSIGNED_BYTE&&(J=i.RG8UI),Y===i.UNSIGNED_SHORT&&(J=i.RG16UI),Y===i.UNSIGNED_INT&&(J=i.RG32UI),Y===i.BYTE&&(J=i.RG8I),Y===i.SHORT&&(J=i.RG16I),Y===i.INT&&(J=i.RG32I)),S===i.RGB_INTEGER&&(Y===i.UNSIGNED_BYTE&&(J=i.RGB8UI),Y===i.UNSIGNED_SHORT&&(J=i.RGB16UI),Y===i.UNSIGNED_INT&&(J=i.RGB32UI),Y===i.BYTE&&(J=i.RGB8I),Y===i.SHORT&&(J=i.RGB16I),Y===i.INT&&(J=i.RGB32I)),S===i.RGBA_INTEGER&&(Y===i.UNSIGNED_BYTE&&(J=i.RGBA8UI),Y===i.UNSIGNED_SHORT&&(J=i.RGBA16UI),Y===i.UNSIGNED_INT&&(J=i.RGBA32UI),Y===i.BYTE&&(J=i.RGBA8I),Y===i.SHORT&&(J=i.RGBA16I),Y===i.INT&&(J=i.RGBA32I)),S===i.RGB&&(Y===i.UNSIGNED_SHORT&&_e&&(J=_e.RGB16_EXT),Y===i.SHORT&&_e&&(J=_e.RGB16_SNORM_EXT),Y===i.UNSIGNED_INT_5_9_9_9_REV&&(J=i.RGB9_E5),Y===i.UNSIGNED_INT_10F_11F_11F_REV&&(J=i.R11F_G11F_B10F)),S===i.RGBA){let j=ge?Gs:pt.getTransfer(ne);Y===i.FLOAT&&(J=i.RGBA32F),Y===i.HALF_FLOAT&&(J=i.RGBA16F),Y===i.UNSIGNED_BYTE&&(J=j===Et?i.SRGB8_ALPHA8:i.RGBA8),Y===i.UNSIGNED_SHORT&&_e&&(J=_e.RGBA16_EXT),Y===i.SHORT&&_e&&(J=_e.RGBA16_SNORM_EXT),Y===i.UNSIGNED_SHORT_4_4_4_4&&(J=i.RGBA4),Y===i.UNSIGNED_SHORT_5_5_5_1&&(J=i.RGB5_A1)}return(J===i.R16F||J===i.R32F||J===i.RG16F||J===i.RG32F||J===i.RGBA16F||J===i.RGBA32F)&&e.get("EXT_color_buffer_float"),J}function m(C,S){let Y;return C?S===null||S===zn||S===Vi?Y=i.DEPTH24_STENCIL8:S===Hn?Y=i.DEPTH32F_STENCIL8:S===Ms&&(Y=i.DEPTH24_STENCIL8,Ye("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):S===null||S===zn||S===Vi?Y=i.DEPTH_COMPONENT24:S===Hn?Y=i.DEPTH_COMPONENT32F:S===Ms&&(Y=i.DEPTH_COMPONENT16),Y}function w(C,S){return A(C)===!0||C.isFramebufferTexture&&C.minFilter!==Kt&&C.minFilter!==cn?Math.log2(Math.max(S.width,S.height))+1:C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?S.mipmaps.length:1}function P(C){let S=new WeakRef(C);n.get(C).__ref=S,v.add(S),E.register(C,S,S)}function I(C){let S=n.get(C).__ref;S!==void 0&&(v.delete(S),E.unregister(S))}function O(C){X(C.target)}function k(C){U(C.target)}function X(C){C.removeEventListener("dispose",O),I(C),G(C),C.isVideoTexture&&h.delete(C),C.isHTMLTexture&&p.delete(C)}function U(C){C.removeEventListener("dispose",k),I(C),te(C)}function R(){for(let C of v){let S=C.deref();S!==void 0&&(S.isRenderTarget===!0?U(S):X(S))}v.clear(),p.clear()}function G(C){let S=n.get(C);if(S.__webglInit===void 0)return;let Y=C.source,ce=u.get(Y);if(ce){let ne=ce[S.__cacheKey];ne.usedTimes--,ne.usedTimes===0&&V(C),Object.keys(ce).length===0&&u.delete(Y)}n.remove(C)}function V(C){let S=n.get(C);i.deleteTexture(S.__webglTexture);let Y=C.source,ce=u.get(Y);delete ce[S.__cacheKey],a.memory.textures--}function te(C){let S=n.get(C);S.__depthDisposeCallback&&S.__depthDisposeCallback();let Y=C.depthTexture;if(Y&&Y.renderTarget===C&&X(Y),C.isWebGLCubeRenderTarget)for(let ne=0;ne<6;ne++){if(Array.isArray(S.__webglFramebuffer[ne]))for(let ge=0;ge<S.__webglFramebuffer[ne].length;ge++)i.deleteFramebuffer(S.__webglFramebuffer[ne][ge]);else i.deleteFramebuffer(S.__webglFramebuffer[ne]);S.__webglDepthbuffer&&i.deleteRenderbuffer(S.__webglDepthbuffer[ne])}else{if(Array.isArray(S.__webglFramebuffer))for(let ne=0;ne<S.__webglFramebuffer.length;ne++)i.deleteFramebuffer(S.__webglFramebuffer[ne]);else i.deleteFramebuffer(S.__webglFramebuffer);if(S.__webglDepthbuffer&&i.deleteRenderbuffer(S.__webglDepthbuffer),S.__webglMultisampledFramebuffer&&i.deleteFramebuffer(S.__webglMultisampledFramebuffer),S.__webglColorRenderbuffer)for(let ne=0;ne<S.__webglColorRenderbuffer.length;ne++)S.__webglColorRenderbuffer[ne]&&i.deleteRenderbuffer(S.__webglColorRenderbuffer[ne]);S.__webglDepthRenderbuffer&&i.deleteRenderbuffer(S.__webglDepthRenderbuffer)}let ce=C.textures;for(let ne=0,ge=ce.length;ne<ge;ne++){let _e=n.get(ce[ne]);_e.__webglTexture&&(i.deleteTexture(_e.__webglTexture),a.memory.textures--),n.remove(ce[ne])}n.remove(C)}let q=0;function Q(){q=0}function ie(){return q}function Re(C){q=C}function Le(){let C=q;return C>=s.maxTextures&&Ye("WebGLTextures: Trying to use "+(C+1)+" texture units while this GPU supports only "+s.maxTextures),q+=1,C}function Z(C){let S=[];return S.push(C.wrapS),S.push(C.wrapT),S.push(C.wrapR||0),S.push(C.magFilter),S.push(C.minFilter),S.push(C.anisotropy),S.push(C.internalFormat),S.push(C.format),S.push(C.type),S.push(C.generateMipmaps),S.push(C.mipmapsAutoUpdate),S.push(C.premultiplyAlpha),S.push(C.flipY),S.push(C.unpackAlignment),S.push(C.colorSpace),S.join()}function se(C,S){let Y=n.get(C);if(C.isVideoTexture&&Lt(C),C.isRenderTargetTexture===!1&&C.isExternalTexture!==!0&&C.version>0&&Y.__version!==C.version){let ce=C.image;if(ce===null)Ye("WebGLRenderer: Texture marked for update but no image data found.");else if(ce.complete===!1)Ye("WebGLRenderer: Texture marked for update but image is incomplete");else{lt(Y,C,S);return}}else C.isExternalTexture&&(Y.__webglTexture=C.sourceTexture?C.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,Y.__webglTexture,i.TEXTURE0+S)}function Te(C,S){let Y=n.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&Y.__version!==C.version){lt(Y,C,S);return}else C.isExternalTexture&&(Y.__webglTexture=C.sourceTexture?C.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,Y.__webglTexture,i.TEXTURE0+S)}function Oe(C,S){let Y=n.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&Y.__version!==C.version){lt(Y,C,S);return}t.bindTexture(i.TEXTURE_3D,Y.__webglTexture,i.TEXTURE0+S)}function pe(C,S){let Y=n.get(C);if(C.version>0&&Y.__version!==C.version){Ft(Y,C,S);return}t.bindTexture(i.TEXTURE_CUBE_MAP,Y.__webglTexture,i.TEXTURE0+S)}let ye={[cs]:i.REPEAT,[Nn]:i.CLAMP_TO_EDGE,[da]:i.MIRRORED_REPEAT},He={[Kt]:i.NEAREST,[vh]:i.NEAREST_MIPMAP_NEAREST,[fr]:i.NEAREST_MIPMAP_LINEAR,[cn]:i.LINEAR,[ka]:i.LINEAR_MIPMAP_NEAREST,[di]:i.LINEAR_MIPMAP_LINEAR},oe={[Mh]:i.NEVER,[Ol]:i.ALWAYS,[Sh]:i.LESS,[Ul]:i.LEQUAL,[wh]:i.EQUAL,[Fl]:i.GEQUAL,[Eh]:i.GREATER,[Th]:i.NOTEQUAL};function Ae(C,S){if(S.type===Hn&&e.has("OES_texture_float_linear")===!1&&(S.magFilter===cn||S.magFilter===ka||S.magFilter===fr||S.magFilter===di||S.minFilter===cn||S.minFilter===ka||S.minFilter===fr||S.minFilter===di)&&Ye("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(C,i.TEXTURE_WRAP_S,ye[S.wrapS]),i.texParameteri(C,i.TEXTURE_WRAP_T,ye[S.wrapT]),(C===i.TEXTURE_3D||C===i.TEXTURE_2D_ARRAY)&&i.texParameteri(C,i.TEXTURE_WRAP_R,ye[S.wrapR]),i.texParameteri(C,i.TEXTURE_MAG_FILTER,He[S.magFilter]),i.texParameteri(C,i.TEXTURE_MIN_FILTER,He[S.minFilter]),S.compareFunction&&(i.texParameteri(C,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(C,i.TEXTURE_COMPARE_FUNC,oe[S.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(S.magFilter===Kt||S.minFilter!==fr&&S.minFilter!==di||S.type===Hn&&e.has("OES_texture_float_linear")===!1)return;if(S.anisotropy>1||n.get(S).__currentAnisotropy){let Y=e.get("EXT_texture_filter_anisotropic");i.texParameterf(C,Y.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,s.getMaxAnisotropy())),n.get(S).__currentAnisotropy=S.anisotropy}}}function Ke(C,S){let Y=!1;C.__webglInit===void 0&&(C.__webglInit=!0,S.addEventListener("dispose",O),P(S));let ce=S.source,ne=u.get(ce);ne===void 0&&(ne={},u.set(ce,ne));let ge=Z(S);if(ge!==C.__cacheKey){ne[ge]===void 0&&(ne[ge]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,Y=!0),ne[ge].usedTimes++;let _e=ne[C.__cacheKey];_e!==void 0&&(ne[C.__cacheKey].usedTimes--,_e.usedTimes===0&&V(S)),C.__cacheKey=ge,C.__webglTexture=ne[ge].texture}return Y}function We(C,S,Y){return Math.floor(Math.floor(C/Y)/S)}function ut(C,S,Y,ce){let ge=C.updateRanges;if(ge.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,S.width,S.height,Y,ce,S.data);else{ge.sort((D,ee)=>D.start-ee.start);let _e=0;for(let D=1;D<ge.length;D++){let ee=ge[_e],$=ge[D],xe=ee.start+ee.count,me=We($.start,S.width,4),ve=We(ee.start,S.width,4);$.start<=xe+1&&me===ve&&We($.start+$.count-1,S.width,4)===me?ee.count=Math.max(ee.count,$.start+$.count-ee.start):(++_e,ge[_e]=$)}ge.length=_e+1;let J=t.getParameter(i.UNPACK_ROW_LENGTH),j=t.getParameter(i.UNPACK_SKIP_PIXELS),ue=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,S.width);for(let D=0,ee=ge.length;D<ee;D++){let $=ge[D],xe=Math.floor($.start/4),me=Math.ceil($.count/4),ve=xe%S.width,Fe=Math.floor(xe/S.width),Qe=me,he=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,ve),t.pixelStorei(i.UNPACK_SKIP_ROWS,Fe),t.texSubImage2D(i.TEXTURE_2D,0,ve,Fe,Qe,he,Y,ce,S.data)}C.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,J),t.pixelStorei(i.UNPACK_SKIP_PIXELS,j),t.pixelStorei(i.UNPACK_SKIP_ROWS,ue)}}function lt(C,S,Y){let ce=i.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&(ce=i.TEXTURE_2D_ARRAY),S.isData3DTexture&&(ce=i.TEXTURE_3D);let ne=Ke(C,S),ge=S.source;t.bindTexture(ce,C.__webglTexture,i.TEXTURE0+Y);let _e=n.get(ge);if(ge.version!==_e.__version||ne===!0){if(t.activeTexture(i.TEXTURE0+Y),(typeof ImageBitmap<"u"&&S.image instanceof ImageBitmap)===!1){let he=pt.getPrimaries(pt.workingColorSpace),Be=S.colorSpace===pi?null:pt.getPrimaries(S.colorSpace),et=S.colorSpace===pi||he===Be?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,S.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,et)}t.pixelStorei(i.UNPACK_ALIGNMENT,S.unpackAlignment);let j=_(S.image,!1,s.maxTextureSize);j=Xe(S,j);let ue=r.convert(S.format,S.colorSpace),D=r.convert(S.type),ee=b(S.internalFormat,ue,D,S.normalized,S.colorSpace,S.isVideoTexture);Ae(ce,S);let $,xe=S.mipmaps,me=S.isVideoTexture!==!0,ve=_e.__version===void 0||ne===!0,Fe=ge.dataReady,Qe=w(S,j);if(S.isDepthTexture)ee=m(S.format===ui,S.type),ve&&(me?t.texStorage2D(i.TEXTURE_2D,1,ee,j.width,j.height):t.texImage2D(i.TEXTURE_2D,0,ee,j.width,j.height,0,ue,D,null));else if(S.isDataTexture)if(xe.length>0){me&&ve&&t.texStorage2D(i.TEXTURE_2D,Qe,ee,xe[0].width,xe[0].height);for(let he=0,Be=xe.length;he<Be;he++)$=xe[he],me?Fe&&t.texSubImage2D(i.TEXTURE_2D,he,0,0,$.width,$.height,ue,D,$.data):t.texImage2D(i.TEXTURE_2D,he,ee,$.width,$.height,0,ue,D,$.data);S.generateMipmaps=!1}else me?(ve&&t.texStorage2D(i.TEXTURE_2D,Qe,ee,j.width,j.height),Fe&&ut(S,j,ue,D)):t.texImage2D(i.TEXTURE_2D,0,ee,j.width,j.height,0,ue,D,j.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){me&&ve&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Qe,ee,xe[0].width,xe[0].height,j.depth);for(let he=0,Be=xe.length;he<Be;he++)if($=xe[he],S.format!==Vn)if(ue!==null)if(me){if(Fe)if(S.layerUpdates.size>0){let et=ql($.width,$.height,S.format,S.type);for(let we of S.layerUpdates){let ft=$.data.subarray(we*et/$.data.BYTES_PER_ELEMENT,(we+1)*et/$.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,he,0,0,we,$.width,$.height,1,ue,ft)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,he,0,0,0,$.width,$.height,j.depth,ue,$.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,he,ee,$.width,$.height,j.depth,0,$.data,0,0);else Ye("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else me?Fe&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,he,0,0,0,$.width,$.height,j.depth,ue,D,$.data):t.texImage3D(i.TEXTURE_2D_ARRAY,he,ee,$.width,$.height,j.depth,0,ue,D,$.data);S.layerUpdates.size>0&&S.clearLayerUpdates()}else{me&&ve&&t.texStorage2D(i.TEXTURE_2D,Qe,ee,xe[0].width,xe[0].height);for(let he=0,Be=xe.length;he<Be;he++)$=xe[he],S.format!==Vn?ue!==null?me?Fe&&t.compressedTexSubImage2D(i.TEXTURE_2D,he,0,0,$.width,$.height,ue,$.data):t.compressedTexImage2D(i.TEXTURE_2D,he,ee,$.width,$.height,0,$.data):Ye("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):me?Fe&&t.texSubImage2D(i.TEXTURE_2D,he,0,0,$.width,$.height,ue,D,$.data):t.texImage2D(i.TEXTURE_2D,he,ee,$.width,$.height,0,ue,D,$.data)}else if(S.isDataArrayTexture)if(me){if(ve&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Qe,ee,j.width,j.height,j.depth),Fe)if(S.layerUpdates.size>0){let he=ql(j.width,j.height,S.format,S.type);for(let Be of S.layerUpdates){let et=j.data.subarray(Be*he/j.data.BYTES_PER_ELEMENT,(Be+1)*he/j.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Be,j.width,j.height,1,ue,D,et)}S.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,j.width,j.height,j.depth,ue,D,j.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,ee,j.width,j.height,j.depth,0,ue,D,j.data);else if(S.isData3DTexture)me?(ve&&t.texStorage3D(i.TEXTURE_3D,Qe,ee,j.width,j.height,j.depth),Fe&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,j.width,j.height,j.depth,ue,D,j.data)):t.texImage3D(i.TEXTURE_3D,0,ee,j.width,j.height,j.depth,0,ue,D,j.data);else if(S.isFramebufferTexture){if(ve)if(me)t.texStorage2D(i.TEXTURE_2D,Qe,ee,j.width,j.height);else{let he=j.width,Be=j.height;for(let et=0;et<Qe;et++)t.texImage2D(i.TEXTURE_2D,et,ee,he,Be,0,ue,D,null),he>>=1,Be>>=1}}else if(S.isHTMLTexture){if("texElementImage2D"in i){let he=i.canvas;if(he.hasAttribute("layoutsubtree")||he.setAttribute("layoutsubtree","true"),j.parentNode!==he){he.appendChild(j),p.add(S),he.onpaint=Be=>{let et=Be.changedElements;for(let we of p)et.includes(we.image)&&(we.needsUpdate=!0)},he.requestPaint();return}if(i.texElementImage2D.length===3)i.texElementImage2D(i.TEXTURE_2D,i.RGBA8,j);else{let et=i.RGBA,we=i.RGBA,ft=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,0,et,we,ft,j)}i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(xe.length>0){if(me&&ve){let he=Je(xe[0]);t.texStorage2D(i.TEXTURE_2D,Qe,ee,he.width,he.height)}for(let he=0,Be=xe.length;he<Be;he++)$=xe[he],me?Fe&&t.texSubImage2D(i.TEXTURE_2D,he,0,0,ue,D,$):t.texImage2D(i.TEXTURE_2D,he,ee,ue,D,$);S.generateMipmaps=!1}else if(me){if(ve){let he=Je(j);t.texStorage2D(i.TEXTURE_2D,Qe,ee,he.width,he.height)}Fe&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,ue,D,j)}else t.texImage2D(i.TEXTURE_2D,0,ee,ue,D,j);A(S)&&S.mipmapsAutoUpdate===!0&&y(ce),_e.__version=ge.version,S.onUpdate&&S.onUpdate(S)}C.__version=S.version}function Ft(C,S,Y){if(S.image.length!==6)return;let ce=Ke(C,S),ne=S.source;t.bindTexture(i.TEXTURE_CUBE_MAP,C.__webglTexture,i.TEXTURE0+Y);let ge=n.get(ne);if(ne.version!==ge.__version||ce===!0){t.activeTexture(i.TEXTURE0+Y);let _e=pt.getPrimaries(pt.workingColorSpace),J=S.colorSpace===pi?null:pt.getPrimaries(S.colorSpace),j=S.colorSpace===pi||_e===J?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,S.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,S.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,j);let ue=S.isCompressedTexture||S.image[0].isCompressedTexture,D=S.image[0]&&S.image[0].isDataTexture,ee=[];for(let we=0;we<6;we++)!ue&&!D?ee[we]=_(S.image[we],!0,s.maxCubemapSize):ee[we]=D?S.image[we].image:S.image[we],ee[we]=Xe(S,ee[we]);let $=ee[0],xe=r.convert(S.format,S.colorSpace),me=r.convert(S.type),ve=b(S.internalFormat,xe,me,S.normalized,S.colorSpace),Fe=S.isVideoTexture!==!0,Qe=ge.__version===void 0||ce===!0,he=ne.dataReady,Be=w(S,$);Ae(i.TEXTURE_CUBE_MAP,S);let et;if(S.isDepthTexture){if(ve=m(S.format===ui,S.type),Qe)if(Fe)t.texStorage2D(i.TEXTURE_CUBE_MAP,1,ve,$.width,$.height);else for(let we=0;we<6;we++)t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,0,ve,$.width,$.height,0,xe,me,null)}else if(ue){Fe&&Qe&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Be,ve,$.width,$.height);for(let we=0;we<6;we++){et=ee[we].mipmaps;for(let ft=0;ft<et.length;ft++){let Dt=et[ft];S.format!==Vn?xe!==null?Fe?he&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,ft,0,0,Dt.width,Dt.height,xe,Dt.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,ft,ve,Dt.width,Dt.height,0,Dt.data):Ye("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Fe?he&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,ft,0,0,Dt.width,Dt.height,xe,me,Dt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,ft,ve,Dt.width,Dt.height,0,xe,me,Dt.data)}}}else{if(et=S.mipmaps,Fe&&Qe){et.length>0&&Be++;let we=Je(ee[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Be,ve,we.width,we.height)}for(let we=0;we<6;we++)if(D){Fe?he&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,0,0,0,ee[we].width,ee[we].height,xe,me,ee[we].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,0,ve,ee[we].width,ee[we].height,0,xe,me,ee[we].data);for(let ft=0;ft<et.length;ft++){let pn=et[ft].image[we].image;Fe?he&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,ft+1,0,0,pn.width,pn.height,xe,me,pn.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,ft+1,ve,pn.width,pn.height,0,xe,me,pn.data)}}else{Fe?he&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,0,0,0,xe,me,ee[we]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,0,ve,xe,me,ee[we]);for(let ft=0;ft<et.length;ft++){let Dt=et[ft];Fe?he&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,ft+1,0,0,xe,me,Dt.image[we]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,ft+1,ve,xe,me,Dt.image[we])}}}A(S)&&S.mipmapsAutoUpdate===!0&&y(i.TEXTURE_CUBE_MAP),ge.__version=ne.version,S.onUpdate&&S.onUpdate(S)}C.__version=S.version}function K(C,S,Y,ce,ne,ge){let _e=r.convert(Y.format,Y.colorSpace),J=r.convert(Y.type),j=b(Y.internalFormat,_e,J,Y.normalized,Y.colorSpace),ue=n.get(S),D=n.get(Y);if(D.__renderTarget=S,!ue.__hasExternalTextures){let ee=Math.max(1,S.width>>ge),$=Math.max(1,S.height>>ge);ne===i.TEXTURE_3D||ne===i.TEXTURE_2D_ARRAY?t.texImage3D(ne,ge,j,ee,$,S.depth,0,_e,J,null):t.texImage2D(ne,ge,j,ee,$,0,_e,J,null)}t.bindFramebuffer(i.FRAMEBUFFER,C),be(S)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ce,ne,D.__webglTexture,0,St(S)):(ne===i.TEXTURE_2D||ne>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&ne<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,ce,ne,D.__webglTexture,ge),t.bindFramebuffer(i.FRAMEBUFFER,null)}function le(C,S,Y){if(i.bindRenderbuffer(i.RENDERBUFFER,C),S.depthBuffer){let ce=S.depthTexture,ne=ce&&ce.isDepthTexture?ce.type:null,ge=m(S.stencilBuffer,ne),_e=S.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;be(S)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,St(S),ge,S.width,S.height):Y?i.renderbufferStorageMultisample(i.RENDERBUFFER,St(S),ge,S.width,S.height):i.renderbufferStorage(i.RENDERBUFFER,ge,S.width,S.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,_e,i.RENDERBUFFER,C)}else{let ce=S.textures;for(let ne=0;ne<ce.length;ne++){let ge=ce[ne],_e=r.convert(ge.format,ge.colorSpace),J=r.convert(ge.type),j=b(ge.internalFormat,_e,J,ge.normalized,ge.colorSpace);be(S)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,St(S),j,S.width,S.height):Y?i.renderbufferStorageMultisample(i.RENDERBUFFER,St(S),j,S.width,S.height):i.renderbufferStorage(i.RENDERBUFFER,j,S.width,S.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function st(C,S,Y){let ce=S.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,C),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let ne=n.get(S.depthTexture);ne.__renderTarget=S;let ge=ce?S.depthTexture.image[0]:S.depthTexture.image;(!ne.__webglTexture||ge.width!==S.width||ge.height!==S.height)&&(ge.width=S.width,ge.height=S.height,S.depthTexture.needsUpdate=!0),ce?pe(S.depthTexture,0):se(S.depthTexture,0);let _e=ne.__webglTexture,J=St(S),j=ce?i.TEXTURE_CUBE_MAP_POSITIVE_X+Y:i.TEXTURE_2D,ue=S.depthTexture.format===ui?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(S.depthTexture.format===ai)be(S)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ue,j,_e,0,J):i.framebufferTexture2D(i.FRAMEBUFFER,ue,j,_e,0);else if(S.depthTexture.format===ui)be(S)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ue,j,_e,0,J):i.framebufferTexture2D(i.FRAMEBUFFER,ue,j,_e,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Tt(C){let S=n.get(C),Y=C.isWebGLCubeRenderTarget===!0;if(S.__boundDepthTexture!==C.depthTexture){let ce=C.depthTexture;if(S.__depthDisposeCallback&&S.__depthDisposeCallback(),ce){let ne=()=>{delete S.__boundDepthTexture,delete S.__depthDisposeCallback,ce.removeEventListener("dispose",ne)};ce.addEventListener("dispose",ne),S.__depthDisposeCallback=ne}S.__boundDepthTexture=ce}if(C.depthTexture&&!S.__autoAllocateDepthBuffer)if(Y)for(let ce=0;ce<6;ce++)st(S.__webglFramebuffer[ce],C,ce);else C.texture.mipmaps.length>0?st(S.__webglFramebuffer[0],C,0):st(S.__webglFramebuffer,C,0);else if(Y){S.__webglDepthbuffer=[];for(let ce=0;ce<6;ce++)if(t.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer[ce]),S.__webglDepthbuffer[ce]===void 0)S.__webglDepthbuffer[ce]=i.createRenderbuffer(),le(S.__webglDepthbuffer[ce],C,!1);else{let ne=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ge=S.__webglDepthbuffer[ce];i.bindRenderbuffer(i.RENDERBUFFER,ge),i.framebufferRenderbuffer(i.FRAMEBUFFER,ne,i.RENDERBUFFER,ge)}}else if(C.texture.mipmaps.length>0?t.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer===void 0)S.__webglDepthbuffer=i.createRenderbuffer(),le(S.__webglDepthbuffer,C,!1);else{let ne=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ge=S.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,ge),i.framebufferRenderbuffer(i.FRAMEBUFFER,ne,i.RENDERBUFFER,ge)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function nt(C,S,Y){let ce=n.get(C);S!==void 0&&K(ce.__webglFramebuffer,C,C.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),Y!==void 0&&Tt(C)}function Wt(C){let S=C.texture,Y=n.get(C),ce=n.get(S);C.addEventListener("dispose",k),P(C);let ne=C.textures,ge=C.isWebGLCubeRenderTarget===!0,_e=ne.length>1;if(_e||(ce.__webglTexture===void 0&&(ce.__webglTexture=i.createTexture()),ce.__version=S.version,a.memory.textures++),ge){Y.__webglFramebuffer=[];for(let J=0;J<6;J++)if(S.mipmaps.length>0){Y.__webglFramebuffer[J]=[];for(let j=0;j<S.mipmaps.length;j++)Y.__webglFramebuffer[J][j]=i.createFramebuffer()}else Y.__webglFramebuffer[J]=i.createFramebuffer()}else{if(S.mipmaps.length>0){Y.__webglFramebuffer=[];for(let J=0;J<S.mipmaps.length;J++)Y.__webglFramebuffer[J]=i.createFramebuffer()}else Y.__webglFramebuffer=i.createFramebuffer();if(_e)for(let J=0,j=ne.length;J<j;J++){let ue=n.get(ne[J]);ue.__webglTexture===void 0&&(ue.__webglTexture=i.createTexture(),a.memory.textures++)}if(C.samples>0&&be(C)===!1){Y.__webglMultisampledFramebuffer=i.createFramebuffer(),Y.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,Y.__webglMultisampledFramebuffer);for(let J=0;J<ne.length;J++){let j=ne[J];Y.__webglColorRenderbuffer[J]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,Y.__webglColorRenderbuffer[J]);let ue=r.convert(j.format,j.colorSpace),D=r.convert(j.type),ee=b(j.internalFormat,ue,D,j.normalized,j.colorSpace,C.isXRRenderTarget===!0),$=St(C);i.renderbufferStorageMultisample(i.RENDERBUFFER,$,ee,C.width,C.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+J,i.RENDERBUFFER,Y.__webglColorRenderbuffer[J])}i.bindRenderbuffer(i.RENDERBUFFER,null),C.depthBuffer&&(Y.__webglDepthRenderbuffer=i.createRenderbuffer(),le(Y.__webglDepthRenderbuffer,C,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(ge){t.bindTexture(i.TEXTURE_CUBE_MAP,ce.__webglTexture),Ae(i.TEXTURE_CUBE_MAP,S);for(let J=0;J<6;J++)if(S.mipmaps.length>0)for(let j=0;j<S.mipmaps.length;j++)K(Y.__webglFramebuffer[J][j],C,S,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+J,j);else K(Y.__webglFramebuffer[J],C,S,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0);A(S)?y(i.TEXTURE_CUBE_MAP):S.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,S.mipmaps.length-1),t.unbindTexture()}else if(_e){for(let J=0,j=ne.length;J<j;J++){let ue=ne[J],D=n.get(ue),ee=i.TEXTURE_2D;(C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(ee=C.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(ee,D.__webglTexture),Ae(ee,ue),K(Y.__webglFramebuffer,C,ue,i.COLOR_ATTACHMENT0+J,ee,0),A(ue)&&y(ee)}t.unbindTexture()}else{let J=i.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(J=C.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(J,ce.__webglTexture),Ae(J,S),S.mipmaps.length>0)for(let j=0;j<S.mipmaps.length;j++)K(Y.__webglFramebuffer[j],C,S,i.COLOR_ATTACHMENT0,J,j);else K(Y.__webglFramebuffer,C,S,i.COLOR_ATTACHMENT0,J,0);A(S)?y(J):S.mipmaps.length>0&&i.texParameteri(J,i.TEXTURE_MAX_LEVEL,S.mipmaps.length-1),t.unbindTexture()}C.depthBuffer&&Tt(C)}function B(C){let S=C.textures;for(let Y=0,ce=S.length;Y<ce;Y++){let ne=S[Y];if(A(ne)&&ne.mipmapsAutoUpdate===!0){let ge=T(C),_e=n.get(ne).__webglTexture;t.bindTexture(ge,_e),y(ge),t.unbindTexture()}}}let Xt=[];function _t(C){if(C.samples>0){if(be(C)===!1){let S=C.textures,Y=C.width,ce=C.height,ne=i.COLOR_BUFFER_BIT,ge=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,_e=n.get(C),J=S.length>1;if(J)for(let ue=0;ue<S.length;ue++)t.bindFramebuffer(i.FRAMEBUFFER,_e.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ue,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,_e.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ue,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,_e.__webglMultisampledFramebuffer),C.texture.mipmaps.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,_e.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,_e.__webglFramebuffer);for(let ue=0;ue<S.length;ue++){if(C.resolveDepthBuffer&&(C.depthBuffer&&(ne|=i.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&(ne|=i.STENCIL_BUFFER_BIT)),J){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,_e.__webglColorRenderbuffer[ue]);let D=n.get(S[ue]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,D,0)}i.blitFramebuffer(0,0,Y,ce,0,0,Y,ce,ne,i.NEAREST),c===!0&&(Xt.length=0,Xt.push(i.COLOR_ATTACHMENT0+ue),C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&Xt.push(ge),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Xt))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),J)for(let ue=0;ue<S.length;ue++){t.bindFramebuffer(i.FRAMEBUFFER,_e.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ue,i.RENDERBUFFER,_e.__webglColorRenderbuffer[ue]);let D=n.get(S[ue]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,_e.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ue,i.TEXTURE_2D,D,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,_e.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&c){let S=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[S])}}}function St(C){return Math.min(s.maxSamples,C.samples)}function be(C){let S=n.get(C);return C.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function Lt(C){let S=a.render.frame;h.get(C)!==S&&(h.set(C,S),C.update())}function Xe(C,S){let Y=C.colorSpace,ce=C.format,ne=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||Y!==Hs&&Y!==pi&&(pt.getTransfer(Y)===Et?(ce!==Vn||ne!==An)&&Ye("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):it("WebGLTextures: Unsupported texture color space:",Y)),S}function Je(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(l.width=C.naturalWidth||C.width,l.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(l.width=C.displayWidth,l.height=C.displayHeight):(l.width=C.width,l.height=C.height),l}this.allocateTextureUnit=Le,this.resetTextureUnits=Q,this.getTextureUnits=ie,this.setTextureUnits=Re,this.setTexture2D=se,this.setTexture2DArray=Te,this.setTexture3D=Oe,this.setTextureCube=pe,this.rebindTextures=nt,this.setupRenderTarget=Wt,this.updateRenderTargetMipmap=B,this.updateMultisampleRenderTarget=_t,this.setupDepthRenderbuffer=Tt,this.setupFrameBufferTexture=K,this.useMultisampledRTT=be,this.dispose=R}function x0(i,e){function t(n,s=pi){let r,a=pt.getTransfer(s);if(n===An)return i.UNSIGNED_BYTE;if(n===Ha)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Ga)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Rl)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Pl)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Al)return i.BYTE;if(n===Cl)return i.SHORT;if(n===Ms)return i.UNSIGNED_SHORT;if(n===za)return i.INT;if(n===zn)return i.UNSIGNED_INT;if(n===Hn)return i.FLOAT;if(n===Gn)return i.HALF_FLOAT;if(n===Il)return i.ALPHA;if(n===Nl)return i.RGB;if(n===Vn)return i.RGBA;if(n===ai)return i.DEPTH_COMPONENT;if(n===ui)return i.DEPTH_STENCIL;if(n===Ll)return i.RED;if(n===Va)return i.RED_INTEGER;if(n===Ii)return i.RG;if(n===Wa)return i.RG_INTEGER;if(n===Xa)return i.RGBA_INTEGER;if(n===mr||n===gr||n===xr||n===vr)if(a===Et)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===mr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===gr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===xr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===vr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===mr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===gr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===xr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===vr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Ya||n===qa||n===$a||n===Za)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Ya)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===qa)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===$a)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Za)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Ja||n===Ka||n===ja||n===Qa||n===eo||n===_r||n===to)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Ja||n===Ka)return a===Et?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===ja)return a===Et?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Qa)return r.COMPRESSED_R11_EAC;if(n===eo)return r.COMPRESSED_SIGNED_R11_EAC;if(n===_r)return r.COMPRESSED_RG11_EAC;if(n===to)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===no||n===io||n===so||n===ro||n===ao||n===oo||n===lo||n===co||n===ho||n===uo||n===po||n===fo||n===mo||n===go)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===no)return a===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===io)return a===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===so)return a===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===ro)return a===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===ao)return a===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===oo)return a===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===lo)return a===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===co)return a===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===ho)return a===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===uo)return a===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===po)return a===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===fo)return a===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===mo)return a===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===go)return a===Et?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===xo||n===vo||n===_o)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===xo)return a===Et?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===vo)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===_o)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===yo||n===bo||n===yr||n===Mo)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===yo)return r.COMPRESSED_RED_RGTC1_EXT;if(n===bo)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===yr)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Mo)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Vi?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var v0=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,_0=`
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

}`,nc=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Qs(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Xn({vertexShader:v0,fragmentShader:_0,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new dn(new rr(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},ic=class extends kn{constructor(e,t){super();let n=this,s=null,r=1,a=null,o="local-floor",c=1,l=null,h=null,p=null,d=null,u=null,v=null,E=typeof XRWebGLBinding<"u",g=new nc,f={},_=t.getContextAttributes(),A=null,y=null,T=[],b=[],m=new Ze,w=null,P=null,I=new ln;I.viewport=new Bt;let O=new ln;O.viewport=new Bt;let k=[I,O],X=new Fa,U=null,R=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Z){let se=T[Z];return se===void 0&&(se=new fs,T[Z]=se),se.getTargetRaySpace()},this.getControllerGrip=function(Z){let se=T[Z];return se===void 0&&(se=new fs,T[Z]=se),se.getGripSpace()},this.getHand=function(Z){let se=T[Z];return se===void 0&&(se=new fs,T[Z]=se),se.getHandSpace()};function G(Z){let se=b.indexOf(Z.inputSource);if(se===-1)return;let Te=T[se];Te!==void 0&&(Te.update(Z.inputSource,Z.frame,l||a),Te.dispatchEvent({type:Z.type,data:Z.inputSource}))}function V(){s.removeEventListener("select",G),s.removeEventListener("selectstart",G),s.removeEventListener("selectend",G),s.removeEventListener("squeeze",G),s.removeEventListener("squeezestart",G),s.removeEventListener("squeezeend",G),s.removeEventListener("end",V),s.removeEventListener("inputsourceschange",te);for(let Z=0;Z<T.length;Z++){let se=b[Z];se!==null&&(b[Z]=null,T[Z].disconnect(se))}U=null,R=null,g.reset();for(let Z in f)delete f[Z];if(e.setRenderTarget(A),u=null,d=null,p=null,s=null,y=null,Le.stop(),n.isPresenting=!1,e.setPixelRatio(w),e.setSize(m.width,m.height,!1),P!==null){let Z=P.camera;Z.fov=P.fov,Z.zoom=P.zoom,Z.updateProjectionMatrix(),P=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Z){r=Z,n.isPresenting===!0&&Ye("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Z){o=Z,n.isPresenting===!0&&Ye("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(Z){l=Z},this.getBaseLayer=function(){return d!==null?d:u},this.getBinding=function(){return p===null&&E&&(p=new XRWebGLBinding(s,t)),p},this.getFrame=function(){return v},this.getSession=function(){return s},this.setSession=async function(Z){if(s=Z,s!==null){if(A=e.getRenderTarget(),s.addEventListener("select",G),s.addEventListener("selectstart",G),s.addEventListener("selectend",G),s.addEventListener("squeeze",G),s.addEventListener("squeezestart",G),s.addEventListener("squeezeend",G),s.addEventListener("end",V),s.addEventListener("inputsourceschange",te),_.xrCompatible!==!0&&await t.makeXRCompatible(),w=e.getPixelRatio(),e.getSize(m),E&&"createProjectionLayer"in XRWebGLBinding.prototype){let Te=null,Oe=null,pe=null;_.depth&&(pe=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Te=_.stencil?ui:ai,Oe=_.stencil?Vi:zn);let ye={colorFormat:t.RGBA8,depthFormat:pe,scaleFactor:r};p=this.getBinding(),d=p.createProjectionLayer(ye),s.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new Sn(d.textureWidth,d.textureHeight,{format:Vn,type:An,depthTexture:new hi(d.textureWidth,d.textureHeight,Oe,void 0,void 0,void 0,void 0,void 0,void 0,Te),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let Te={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:r};u=new XRWebGLLayer(s,t,Te),s.updateRenderState({baseLayer:u}),e.setPixelRatio(1),e.setSize(u.framebufferWidth,u.framebufferHeight,!1),y=new Sn(u.framebufferWidth,u.framebufferHeight,{format:Vn,type:An,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await s.requestReferenceSpace(o),Le.setContext(s),Le.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function te(Z){for(let se=0;se<Z.removed.length;se++){let Te=Z.removed[se],Oe=b.indexOf(Te);Oe>=0&&(b[Oe]=null,T[Oe].disconnect(Te))}for(let se=0;se<Z.added.length;se++){let Te=Z.added[se],Oe=b.indexOf(Te);if(Oe===-1){for(let ye=0;ye<T.length;ye++)if(ye>=b.length){b.push(Te),Oe=ye;break}else if(b[ye]===null){b[ye]=Te,Oe=ye;break}if(Oe===-1)break}let pe=T[Oe];pe&&pe.connect(Te)}}function q(Z,se){se===null?Z.matrixWorld.copy(Z.matrix):Z.matrixWorld.multiplyMatrices(se.matrixWorld,Z.matrix),Z.matrixWorldInverse.copy(Z.matrixWorld).invert()}this.updateCamera=function(Z){if(s===null)return;let se=Z.near,Te=Z.far;g.texture!==null&&(g.depthNear>0&&(se=g.depthNear),g.depthFar>0&&(Te=g.depthFar)),X.near=O.near=I.near=se,X.far=O.far=I.far=Te,(U!==X.near||R!==X.far)&&(s.updateRenderState({depthNear:X.near,depthFar:X.far}),U=X.near,R=X.far),X.layers.mask=Z.layers.mask|6,I.layers.mask=X.layers.mask&-5,O.layers.mask=X.layers.mask&-3;let Oe=Z.parent,pe=X.cameras;q(X,Oe);for(let ye=0;ye<pe.length;ye++)q(pe[ye],Oe);X.projectionMatrix.copy(I.projectionMatrix),X.projectionMatrixInverse.copy(I.projectionMatrixInverse),P===null&&Z.isPerspectiveCamera&&(P={camera:Z,fov:Z.fov,zoom:Z.zoom}),Q(Z,X,Oe)};function Q(Z,se,Te){Te===null?Z.matrix.copy(se.matrixWorld):(Z.matrix.copy(Te.matrixWorld),Z.matrix.invert(),Z.matrix.multiply(se.matrixWorld)),Z.matrix.decompose(Z.position,Z.quaternion,Z.scale),Z.updateMatrixWorld(!0),Z.projectionMatrix.copy(se.projectionMatrix),Z.projectionMatrixInverse.copy(se.projectionMatrixInverse),Z.isPerspectiveCamera&&(Z.fov=ds*2*Math.atan(1/Z.projectionMatrix.elements[5]),Z.zoom=1)}this.getCamera=function(){return X},this.getFoveation=function(){if(!(d===null&&u===null))return c},this.setFoveation=function(Z){c=Z,d!==null&&(d.fixedFoveation=Z),u!==null&&u.fixedFoveation!==void 0&&(u.fixedFoveation=Z)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(X)},this.getCameraTexture=function(Z){return f[Z]};let ie=null;function Re(Z,se){if(h=se.getViewerPose(l||a),v=se,h!==null){let Te=h.views;u!==null&&(e.setRenderTargetFramebuffer(y,u.framebuffer),e.setRenderTarget(y));let Oe=!1;Te.length!==X.cameras.length&&(X.cameras.length=0,Oe=!0);for(let oe=0;oe<Te.length;oe++){let Ae=Te[oe],Ke=null;if(u!==null)Ke=u.getViewport(Ae);else{let ut=p.getViewSubImage(d,Ae);Ke=ut.viewport,oe===0&&(e.setRenderTargetTextures(y,ut.colorTexture,ut.depthStencilTexture),e.setRenderTarget(y))}let We=k[oe];We===void 0&&(We=new ln,We.layers.enable(oe),We.viewport=new Bt,k[oe]=We),We.matrix.fromArray(Ae.transform.matrix),We.matrix.decompose(We.position,We.quaternion,We.scale),We.projectionMatrix.fromArray(Ae.projectionMatrix),We.projectionMatrixInverse.copy(We.projectionMatrix).invert(),We.viewport.set(Ke.x,Ke.y,Ke.width,Ke.height),oe===0&&(X.matrix.copy(We.matrix),X.matrix.decompose(X.position,X.quaternion,X.scale)),Oe===!0&&X.cameras.push(We)}let pe=s.enabledFeatures;if(pe&&pe.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&E){p=n.getBinding();let oe=p.getDepthInformation(Te[0]);oe&&oe.isValid&&oe.texture&&g.init(oe,s.renderState)}if(pe&&pe.includes("camera-access")&&E){e.state.unbindTexture(),p=n.getBinding();for(let oe=0;oe<Te.length;oe++){let Ae=Te[oe].camera;if(Ae){let Ke=f[Ae];Ke||(Ke=new Qs,f[Ae]=Ke);let We=p.getCameraImage(Ae);Ke.sourceTexture=We}}}}for(let Te=0;Te<T.length;Te++){let Oe=b[Te],pe=T[Te];Oe!==null&&pe!==void 0&&pe.update(Oe,se,l||a)}ie&&ie(Z,se),se.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:se}),v=null}let Le=new rd;Le.setAnimationLoop(Re),this.setAnimationLoop=function(Z){ie=Z},this.dispose=function(){}}},y0=new Nt,md=new rt;md.set(-1,0,0,0,1,0,0,0,1);function b0(i,e){function t(g,f){g.matrixAutoUpdate===!0&&g.updateMatrix(),f.value.copy(g.matrix)}function n(g,f){f.color.getRGB(g.fogColor.value,Wl(i)),f.isFog?(g.fogNear.value=f.near,g.fogFar.value=f.far):f.isFogExp2&&(g.fogDensity.value=f.density)}function s(g,f,_,A,y){f.isNodeMaterial?f.uniformsNeedUpdate=!1:f.isMeshBasicMaterial?r(g,f):f.isMeshLambertMaterial?(r(g,f),f.envMap&&(g.envMapIntensity.value=f.envMapIntensity)):f.isMeshToonMaterial?(r(g,f),p(g,f)):f.isMeshPhongMaterial?(r(g,f),h(g,f),f.envMap&&(g.envMapIntensity.value=f.envMapIntensity)):f.isMeshStandardMaterial?(r(g,f),d(g,f),f.isMeshPhysicalMaterial&&u(g,f,y)):f.isMeshMatcapMaterial?(r(g,f),v(g,f)):f.isMeshDepthMaterial?r(g,f):f.isMeshDistanceMaterial?(r(g,f),E(g,f)):f.isMeshNormalMaterial?r(g,f):f.isLineBasicMaterial?(a(g,f),f.isLineDashedMaterial&&o(g,f)):f.isPointsMaterial?c(g,f,_,A):f.isSpriteMaterial?l(g,f):f.isShadowMaterial?(g.color.value.copy(f.color),g.opacity.value=f.opacity):f.isShaderMaterial&&(f.uniformsNeedUpdate=!1)}function r(g,f){g.opacity.value=f.opacity,f.color&&g.diffuse.value.copy(f.color),f.emissive&&g.emissive.value.copy(f.emissive).multiplyScalar(f.emissiveIntensity),f.map&&(g.map.value=f.map,t(f.map,g.mapTransform)),f.alphaMap&&(g.alphaMap.value=f.alphaMap,t(f.alphaMap,g.alphaMapTransform)),f.bumpMap&&(g.bumpMap.value=f.bumpMap,t(f.bumpMap,g.bumpMapTransform),g.bumpScale.value=f.bumpScale,f.side===un&&(g.bumpScale.value*=-1)),f.normalMap&&(g.normalMap.value=f.normalMap,t(f.normalMap,g.normalMapTransform),g.normalScale.value.copy(f.normalScale),f.side===un&&g.normalScale.value.negate()),f.displacementMap&&(g.displacementMap.value=f.displacementMap,t(f.displacementMap,g.displacementMapTransform),g.displacementScale.value=f.displacementScale,g.displacementBias.value=f.displacementBias),f.emissiveMap&&(g.emissiveMap.value=f.emissiveMap,t(f.emissiveMap,g.emissiveMapTransform)),f.specularMap&&(g.specularMap.value=f.specularMap,t(f.specularMap,g.specularMapTransform)),f.alphaTest>0&&(g.alphaTest.value=f.alphaTest);let _=e.get(f),A=_.envMap,y=_.envMapRotation;A&&(g.envMap.value=A,g.envMapRotation.value.setFromMatrix4(y0.makeRotationFromEuler(y)).transpose(),A.isCubeTexture&&A.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(md),g.reflectivity.value=f.reflectivity,g.ior.value=f.ior,g.refractionRatio.value=f.refractionRatio),f.lightMap&&(g.lightMap.value=f.lightMap,g.lightMapIntensity.value=f.lightMapIntensity,t(f.lightMap,g.lightMapTransform)),f.aoMap&&(g.aoMap.value=f.aoMap,g.aoMapIntensity.value=f.aoMapIntensity,t(f.aoMap,g.aoMapTransform))}function a(g,f){g.diffuse.value.copy(f.color),g.opacity.value=f.opacity,f.map&&(g.map.value=f.map,t(f.map,g.mapTransform))}function o(g,f){g.dashSize.value=f.dashSize,g.totalSize.value=f.dashSize+f.gapSize,g.scale.value=f.scale}function c(g,f,_,A){g.diffuse.value.copy(f.color),g.opacity.value=f.opacity,g.size.value=f.size*_,g.scale.value=A*.5,f.map&&(g.map.value=f.map,t(f.map,g.uvTransform)),f.alphaMap&&(g.alphaMap.value=f.alphaMap,t(f.alphaMap,g.alphaMapTransform)),f.alphaTest>0&&(g.alphaTest.value=f.alphaTest)}function l(g,f){g.diffuse.value.copy(f.color),g.opacity.value=f.opacity,g.rotation.value=f.rotation,f.map&&(g.map.value=f.map,t(f.map,g.mapTransform)),f.alphaMap&&(g.alphaMap.value=f.alphaMap,t(f.alphaMap,g.alphaMapTransform)),f.alphaTest>0&&(g.alphaTest.value=f.alphaTest)}function h(g,f){g.specular.value.copy(f.specular),g.shininess.value=Math.max(f.shininess,1e-4)}function p(g,f){f.gradientMap&&(g.gradientMap.value=f.gradientMap)}function d(g,f){g.metalness.value=f.metalness,f.metalnessMap&&(g.metalnessMap.value=f.metalnessMap,t(f.metalnessMap,g.metalnessMapTransform)),g.roughness.value=f.roughness,f.roughnessMap&&(g.roughnessMap.value=f.roughnessMap,t(f.roughnessMap,g.roughnessMapTransform)),f.envMap&&(g.envMapIntensity.value=f.envMapIntensity)}function u(g,f,_){g.ior.value=f.ior,f.diffuseRoughness>0&&(g.diffuseRoughness.value=f.diffuseRoughness,f.diffuseRoughnessMap&&(g.diffuseRoughnessMap.value=f.diffuseRoughnessMap,t(f.diffuseRoughnessMap,g.diffuseRoughnessMapTransform))),f.sheen>0&&(g.sheenColor.value.copy(f.sheenColor).multiplyScalar(f.sheen),g.sheenRoughness.value=f.sheenRoughness,f.sheenColorMap&&(g.sheenColorMap.value=f.sheenColorMap,t(f.sheenColorMap,g.sheenColorMapTransform)),f.sheenRoughnessMap&&(g.sheenRoughnessMap.value=f.sheenRoughnessMap,t(f.sheenRoughnessMap,g.sheenRoughnessMapTransform))),f.clearcoat>0&&(g.clearcoat.value=f.clearcoat,g.clearcoatRoughness.value=f.clearcoatRoughness,f.clearcoatMap&&(g.clearcoatMap.value=f.clearcoatMap,t(f.clearcoatMap,g.clearcoatMapTransform)),f.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=f.clearcoatRoughnessMap,t(f.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),f.clearcoatNormalMap&&(g.clearcoatNormalMap.value=f.clearcoatNormalMap,t(f.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(f.clearcoatNormalScale),f.side===un&&g.clearcoatNormalScale.value.negate())),f.dispersion>0&&(g.dispersion.value=f.dispersion),f.retroreflectivity>0&&(g.retroreflectivity.value=f.retroreflectivity),f.iridescence>0&&(g.iridescence.value=f.iridescence,g.iridescenceIOR.value=f.iridescenceIOR,g.iridescenceThicknessMinimum.value=f.iridescenceThicknessMinimum,g.iridescenceThicknessMaximum.value=f.iridescenceThicknessMaximum,f.iridescenceMap&&(g.iridescenceMap.value=f.iridescenceMap,t(f.iridescenceMap,g.iridescenceMapTransform)),f.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=f.iridescenceThicknessMap,t(f.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),f.transmission>0&&(g.transmission.value=f.transmission,g.transmissionSamplerMap.value=_.texture,g.transmissionSamplerSize.value.set(_.width,_.height),f.transmissionMap&&(g.transmissionMap.value=f.transmissionMap,t(f.transmissionMap,g.transmissionMapTransform)),g.thickness.value=f.thickness,f.thicknessMap&&(g.thicknessMap.value=f.thicknessMap,t(f.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=f.attenuationDistance,g.attenuationColor.value.copy(f.attenuationColor)),f.anisotropy>0&&(g.anisotropyVector.value.set(f.anisotropy*Math.cos(f.anisotropyRotation),f.anisotropy*Math.sin(f.anisotropyRotation)),f.anisotropyMap&&(g.anisotropyMap.value=f.anisotropyMap,t(f.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=f.specularIntensity,g.specularColor.value.copy(f.specularColor),f.specularColorMap&&(g.specularColorMap.value=f.specularColorMap,t(f.specularColorMap,g.specularColorMapTransform)),f.specularIntensityMap&&(g.specularIntensityMap.value=f.specularIntensityMap,t(f.specularIntensityMap,g.specularIntensityMapTransform))}function v(g,f){f.matcap&&(g.matcap.value=f.matcap)}function E(g,f){let _=e.get(f).light;g.referencePosition.value.setFromMatrixPosition(_.matrixWorld),g.nearDistance.value=_.shadow.camera.near,g.farDistance.value=_.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function M0(i,e,t,n){let s={},r={};function a(_,A){let y=A.program;n.uniformBlockBinding(_,y,s[_.id])}function o(_,A){let y=s[_.id];y===void 0&&(v(_),y=c(_),s[_.id]=y,_.addEventListener("dispose",g));let T=A.program;n.updateUBOMapping(_,T);let b=e.render.frame;r[_.id]!==b&&(l(_),r[_.id]=b)}function c(_){let A=i.createBuffer(),y=_.__size,T=_.usage;return i.bindBuffer(i.UNIFORM_BUFFER,A),i.bufferData(i.UNIFORM_BUFFER,y,T),i.bindBuffer(i.UNIFORM_BUFFER,null),A}function l(_){let A=s[_.id],y=_.uniforms,T=_.__cache;i.bindBuffer(i.UNIFORM_BUFFER,A);for(let b=0,m=y.length;b<m;b++){let w=y[b];if(Array.isArray(w))for(let P=0,I=w.length;P<I;P++)h(w[P],b,P,T);else h(w,b,0,T)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(_,A,y,T){if(d(_,A,y,T)===!0){let b=_.__offset,m=_.value;if(Array.isArray(m)){let w=0;for(let P=0;P<m.length;P++){let I=m[P],O=E(I,!0);p(I,_.__data,w),w+=O.storage/Float32Array.BYTES_PER_ELEMENT}}else p(m,_.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,b,_.__data)}}function p(_,A,y){typeof _=="number"||typeof _=="boolean"?A[y]=_:_.isMatrix3?(A[y]=_.elements[0],A[y+1]=_.elements[1],A[y+2]=_.elements[2],A[y+3]=0,A[y+4]=_.elements[3],A[y+5]=_.elements[4],A[y+6]=_.elements[5],A[y+7]=0,A[y+8]=_.elements[6],A[y+9]=_.elements[7],A[y+10]=_.elements[8],A[y+11]=0):ArrayBuffer.isView(_)?A.set(_.subarray(0,A.length-y),y):_.toArray(A,y)}function d(_,A,y,T){let b=_.value,m=A+"_"+y;if(Array.isArray(b)){T[m]===void 0&&(T[m]=[]);let w=T[m],P=!1;for(let I=0;I<b.length;I++)u(b[I],w,I)===!0&&(P=!0);return P}return u(b,T,m)}function u(_,A,y){if(A[y]===void 0)return typeof _=="number"||typeof _=="boolean"?A[y]=_:ArrayBuffer.isView(_)?A[y]=_.slice():A[y]=_.clone(),!0;{let T=A[y];if(typeof _=="number"||typeof _=="boolean"){if(T!==_)return A[y]=_,!0}else{if(ArrayBuffer.isView(_))return!0;if(T.equals(_)===!1)return T.copy(_),!0}}return!1}function v(_){let A=_.uniforms,y=0,T=16;for(let m=0,w=A.length;m<w;m++){let P=Array.isArray(A[m])?A[m]:[A[m]];for(let I=0,O=P.length;I<O;I++){let k=P[I],X=Array.isArray(k.value)?k.value:[k.value],U=Array.isArray(A[m])||Array.isArray(k.value),R=y;for(let V=0,te=X.length;V<te;V++){let q=X[V],Q=E(q,U),ie=y%T,Re=ie%Q.boundary,Le=ie+Re;y+=Re,Le!==0&&T-Le<Q.storage&&(y+=T-Le),V===0&&(R=y),y+=Q.storage}let G=k.type==="int"?Int32Array:k.type==="uint"?Uint32Array:Float32Array;k.__data=new G((y-R)/Float32Array.BYTES_PER_ELEMENT),k.__offset=R}}let b=y%T;return b>0&&(y+=T-b),_.__size=y,_.__cache={},this}function E(_,A){let y={boundary:0,storage:0};return typeof _=="number"||typeof _=="boolean"?(y.boundary=4,y.storage=4):_.isVector2?(y.boundary=8,y.storage=8):_.isVector3||_.isColor?(y.boundary=16,y.storage=12):_.isVector4?(y.boundary=16,y.storage=16):_.isMatrix3?(y.boundary=16,y.storage=48):_.isMatrix4?(y.boundary=16,y.storage=64):_.isTexture?Ye("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(_)?(y.boundary=16,y.storage=_.byteLength):Ye("WebGLRenderer: Unsupported uniform value type.",_),A===!0&&(y.boundary=16,y.storage=Math.ceil(y.storage/16)*16),y}function g(_){let A=_.target;A.removeEventListener("dispose",g),i.deleteBuffer(s[A.id]),delete s[A.id],delete r[A.id]}function f(){for(let _ in s)i.deleteBuffer(s[_]);s={},r={}}return{bind:a,update:o,dispose:f}}var S0=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),$n=null;function w0(){return $n===null&&($n=new ga(S0,16,16,Ii,Gn),$n.name="DFG_LUT",$n.minFilter=cn,$n.magFilter=cn,$n.wrapS=Nn,$n.wrapT=Nn,$n.generateMipmaps=!1,$n.needsUpdate=!0),$n}var To=class{constructor(e={}){let{canvas:t=Ch(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:p=!1,reversedDepthBuffer:d=!1,outputBufferType:u=An}=e;this.isWebGLRenderer=!0;let v;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");v=n.getContextAttributes().alpha}else v=a;let E=u,g=new Set([Xa,Wa,Va]),f=new Set([An,zn,Ms,Vi,Ha,Ga]),_=new Uint32Array(4),A=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[]},T=null,b=null,m=[],w=[],P=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=qn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let I=this,O=!1,k=null,X=null,U=null,R=null;this._outputColorSpace=_n;let G=0,V=0,te=null,q=-1,Q=null,ie=new Bt,Re=new Bt,Le=null,Z=new mt(0),se=0,Te=t.width,Oe=t.height,pe=1,ye=null,He=null,oe=new Bt(0,0,Te,Oe),Ae=new Bt(0,0,Te,Oe),Ke=!1,We=new ki,ut=new xa,lt=!1,Ft=!1,K=new Nt,le=new F,st=new Bt,Tt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},nt=!1;function Wt(){return te===null?pe:1}let B=n;function Xt(M,L){return t.getContext(M,L)}let _t,St,be,Lt,Xe,Je,C,S,Y,ce,ne,ge,_e,J,j,ue,D,ee,$,xe,me,ve,Fe;try{let M={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:p};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"187"}`),t.addEventListener("webglcontextlost",Be,!1),t.addEventListener("webglcontextrestored",et,!1),t.addEventListener("webglcontextcreationerror",we,!1),B===null){let L="webgl2";if(B=Xt(L,M),B===null)throw Xt(L)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Qe()}catch(M){throw t.removeEventListener("webglcontextlost",Be,!1),t.removeEventListener("webglcontextrestored",et,!1),t.removeEventListener("webglcontextcreationerror",we,!1),it("WebGLRenderer: "+M.message),M}function Qe(){_t=new Um(B),_t.init(),me=new x0(B,_t),St=new wm(B,_t,e,me),be=new m0(B,_t),St.reversedDepthBuffer&&d&&be.buffers.depth.setReversed(!0),X=B.createFramebuffer(),U=B.createFramebuffer(),R=B.createFramebuffer(),Lt=new Bm(B),Xe=new t0,Je=new g0(B,_t,be,Xe,St,me,Lt),C=new Dm(I),S=new ku(B),ve=new Mm(B,S),Y=new Fm(B,S,Lt,ve),ce=new zm(B,Y,S,ve,Lt),ee=new km(B,St,Je),j=new Em(Xe),ne=new e0(I,C,_t,St,ve,j),ge=new b0(I,Xe),_e=new i0,J=new c0(_t),D=new bm(I,C,be,ce,v,c),ue=new f0(I,ce,St),Fe=new M0(B,Lt,St,be),$=new Sm(B,_t,Lt),xe=new Om(B,_t,Lt),Lt.programs=ne.programs,I.capabilities=St,I.extensions=_t,I.properties=Xe,I.renderLists=_e,I.shadowMap=ue,I.state=be,I.info=Lt}E!==An&&(P=new Gm(E,t.width,t.height,o,s,r));let he=new ic(I,B);this.xr=he,this.getContext=function(){return B},this.getContextAttributes=function(){return B.getContextAttributes()},this.forceContextLoss=function(){let M=_t.get("WEBGL_lose_context");M&&M.loseContext()},this.forceContextRestore=function(){let M=_t.get("WEBGL_lose_context");M&&M.restoreContext()},this.getPixelRatio=function(){return pe},this.setPixelRatio=function(M){M!==void 0&&(pe=M,this.setSize(Te,Oe,!1))},this.getSize=function(M){return M.set(Te,Oe)},this.setSize=function(M,L,H=!0){if(he.isPresenting){Ye("WebGLRenderer: Can't change size while VR device is presenting.");return}Te=M,Oe=L,t.width=Math.floor(M*pe),t.height=Math.floor(L*pe),H===!0&&(t.style.width=M+"px",t.style.height=L+"px"),P!==null&&P.setSize(t.width,t.height),this.setViewport(0,0,M,L)},this.getDrawingBufferSize=function(M){return M.set(Te*pe,Oe*pe).floor()},this.setDrawingBufferSize=function(M,L,H){Te=M,Oe=L,pe=H,t.width=Math.floor(M*H),t.height=Math.floor(L*H),this.setViewport(0,0,M,L)},this.setEffects=function(M){if(E===An){it("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(M){for(let L=0;L<M.length;L++)if(M[L].isOutputPass===!0){Ye("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}P.setEffects(M||[])},this.getCurrentViewport=function(M){return M.copy(ie)},this.getViewport=function(M){return M.copy(oe)},this.setViewport=function(M,L,H,z){M.isVector4?oe.set(M.x,M.y,M.z,M.w):oe.set(M,L,H,z),be.viewport(ie.copy(oe).multiplyScalar(Wt()).round())},this.getScissor=function(M){return M.copy(Ae)},this.setScissor=function(M,L,H,z){M.isVector4?Ae.set(M.x,M.y,M.z,M.w):Ae.set(M,L,H,z),be.scissor(Re.copy(Ae).multiplyScalar(Wt()).round())},this.getScissorTest=function(){return Ke},this.setScissorTest=function(M){be.setScissorTest(Ke=M)},this.setOpaqueSort=function(M){ye=M},this.setTransparentSort=function(M){He=M},this.getClearColor=function(M){return M.copy(D.getClearColor())},this.setClearColor=function(){D.setClearColor(...arguments)},this.getClearAlpha=function(){return D.getClearAlpha()},this.setClearAlpha=function(){D.setClearAlpha(...arguments)},this.clear=function(M=!0,L=!0,H=!0){let z=0;if(M){let W=!1;if(te!==null){let de=te.texture.format;W=g.has(de)}if(W){let de=te.texture.type,Pe=f.has(de),fe=D.getClearColor(),Se=D.getClearAlpha(),Ue=fe.r,$e=fe.g,tt=fe.b;Pe?(_[0]=Ue,_[1]=$e,_[2]=tt,_[3]=Se,B.clearBufferuiv(B.COLOR,0,_)):(A[0]=Ue,A[1]=$e,A[2]=tt,A[3]=Se,B.clearBufferiv(B.COLOR,0,A))}else z|=B.COLOR_BUFFER_BIT}L&&(z|=B.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),H&&(z|=B.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),z!==0&&B.clear(z)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(M){M.setRenderer(this),k=M},this.dispose=function(){t.removeEventListener("webglcontextlost",Be,!1),t.removeEventListener("webglcontextrestored",et,!1),t.removeEventListener("webglcontextcreationerror",we,!1),D.dispose(),_e.dispose(),J.dispose(),Je.dispose(),Xe.dispose(),C.dispose(),ce.dispose(),Y.dispose(),ve.dispose(),Fe.dispose(),ne.dispose(),he.dispose(),he.removeEventListener("sessionstart",Pt),he.removeEventListener("sessionend",zt),Ht.stop()};function Be(M){M.preventDefault(),kl("WebGLRenderer: Context Lost."),O=!0}function et(){kl("WebGLRenderer: Context Restored."),O=!1;let M=Lt.autoReset,L=ue.enabled,H=ue.autoUpdate,z=ue.needsUpdate,W=ue.type;Qe(),Lt.autoReset=M,ue.enabled=L,ue.autoUpdate=H,ue.needsUpdate=z,ue.type=W}function we(M){it("WebGLRenderer: A WebGL context could not be created. Reason: ",M.statusMessage)}function ft(M){let L=M.target;L.removeEventListener("dispose",ft),Dt(L)}function Dt(M){pn(M),Xe.remove(M)}function pn(M){let L=Xe.get(M).programs;L!==void 0&&(L.forEach(function(H){ne.releaseProgram(H)}),M.isShaderMaterial&&ne.releaseShaderCache(M))}this.renderBufferDirect=function(M,L,H,z,W,de){L===null&&(L=Tt);let Pe=W.isMesh&&W.matrixWorld.determinantAffine()<0,fe=Pn(M,L,H,z,W);be.setMaterial(z,Pe);let Se=H.index,Ue=1;if(z.wireframe===!0){if(Se=Y.getWireframeAttribute(H),Se===void 0)return;Ue=2}let $e=H.drawRange,tt=H.attributes.position,Ie=$e.start*Ue,je=($e.start+$e.count)*Ue;de!==null&&(Ie=Math.max(Ie,de.start*Ue),je=Math.min(je,(de.start+de.count)*Ue)),Se!==null?(Ie=Math.max(Ie,0),je=Math.min(je,Se.count)):tt!=null&&(Ie=Math.max(Ie,0),je=Math.min(je,tt.count));let kt=je-Ie;if(kt<0||kt===1/0)return;ve.setup(W,z,fe,H,Se);let It,Ct=$;if(Se!==null&&(It=S.get(Se),Ct=xe,Ct.setIndex(It)),W.isMesh)z.wireframe===!0?(be.setLineWidth(z.wireframeLinewidth*Wt()),Ct.setMode(B.LINES)):Ct.setMode(B.TRIANGLES);else if(W.isLine){let en=z.linewidth;en===void 0&&(en=1),be.setLineWidth(en*Wt()),W.isLineSegments?Ct.setMode(B.LINES):W.isLineLoop?Ct.setMode(B.LINE_LOOP):Ct.setMode(B.LINE_STRIP)}else W.isPoints?Ct.setMode(B.POINTS):W.isSprite&&Ct.setMode(B.TRIANGLES);if(W.isBatchedMesh)if(_t.get("WEBGL_multi_draw"))Ct.renderMultiDraw(W._multiDrawStarts,W._multiDrawCounts,W._multiDrawCount);else{let en=W._multiDrawStarts,ke=W._multiDrawCounts,on=W._multiDrawCount,yt=Se?S.get(Se).bytesPerElement:1,Ni=Xe.get(z).currentProgram.getUniforms();for(let tn=0;tn<on;tn++)Ni.setValue(B,"_gl_DrawID",tn),Ct.render(en[tn]/yt,ke[tn])}else if(W.isInstancedMesh)Ct.renderInstances(Ie,kt,W.count);else if(H.isInstancedBufferGeometry){let en=H._maxInstanceCount!==void 0?H._maxInstanceCount:1/0,ke=Math.min(H.instanceCount,en);Ct.renderInstances(Ie,kt,ke)}else Ct.render(Ie,kt)};function mi(M,L,H,z){k!==null&&M.isNodeMaterial&&k.setObject(z,M),lt===!0&&j.setState(M,H,!1),M.transparent===!0&&M.side===Tn&&M.forceSinglePass===!1?(M.side=un,M.needsUpdate=!0,Ne(M,L,z),M.side=Yn,M.needsUpdate=!0,Ne(M,L,z),M.side=Tn):Ne(M,L,z)}this.compile=function(M,L,H=null){H===null&&(H=M),k!==null&&k.renderStart(M,L,H),b=J.get(H),b.init(L),w.push(b),H.traverseVisible(function(W){W.isLight&&W.layers.test(L.layers)&&(b.pushLight(W),W.castShadow&&b.pushShadow(W))}),M!==H&&M.traverseVisible(function(W){W.isLight&&W.layers.test(L.layers)&&(b.pushLight(W),W.castShadow&&b.pushShadow(W))}),b.setupLights(),k!==null&&k.updateLights(b.state.lightsArray),Ft=this.localClippingEnabled,lt=j.init(this.clippingPlanes,Ft),lt===!0&&j.setGlobalState(this.clippingPlanes,L),k!==null&&ue.render(b.state.shadowsArray,H,L);let z=new Set;return M.traverse(function(W){if(!(W.isMesh||W.isPoints||W.isLine||W.isSprite))return;let de=W.material;if(de)if(Array.isArray(de))for(let Pe=0;Pe<de.length;Pe++){let fe=de[Pe];mi(fe,H,L,W),z.add(fe)}else mi(de,H,L,W),z.add(de)}),b=w.pop(),k!==null&&k.renderEnd(),z},this.compileAsync=function(M,L,H=null){let z=this.compile(M,L,H);return new Promise(W=>{function de(){if(z.forEach(function(Pe){let Se=Xe.get(Pe).currentProgram;(Se===void 0||Se.isReady())&&z.delete(Pe)}),z.size===0){W(M);return}setTimeout(de,10)}_t.get("KHR_parallel_shader_compile")!==null?de():setTimeout(de,10)})};let Kn=null;function wt(M){Kn&&Kn(M)}function Pt(){Ht.stop()}function zt(){Ht.start()}let Ht=new rd;Ht.setAnimationLoop(wt),typeof self<"u"&&Ht.setContext(self),this.setAnimationLoop=function(M){Kn=M,he.setAnimationLoop(M),M===null?Ht.stop():Ht.start()},he.addEventListener("sessionstart",Pt),he.addEventListener("sessionend",zt),this.render=function(M,L){if(L!==void 0&&L.isCamera!==!0){it("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(O===!0)return;k!==null&&k.renderStart(M,L);let H=he.enabled===!0&&he.isPresenting===!0,z=P!==null&&(te===null||H)&&P.begin(I,te);if(M.matrixWorldAutoUpdate===!0&&M.updateMatrixWorld(),L.parent===null&&L.matrixWorldAutoUpdate===!0&&L.updateMatrixWorld(),he.enabled===!0&&he.isPresenting===!0&&(P===null||P.isCompositing()===!1)&&(he.cameraAutoUpdate===!0&&he.updateCamera(L),L=he.getCamera()),M.isScene===!0&&M.onBeforeRender(I,M,L,te),b=J.get(M,w.length),b.init(L),b.state.textureUnits=Je.getTextureUnits(),w.push(b),K.multiplyMatrices(L.projectionMatrix,L.matrixWorldInverse),L.isArrayCamera?ut.setFromArrayCamera(L):We.setFromProjectionMatrix(K,Ln,L.reversedDepth),Ft=this.localClippingEnabled,lt=j.init(this.clippingPlanes,Ft),T=_e.get(M,m.length),T.init(),m.push(T),this.info.render.frame++,he.enabled===!0&&he.isPresenting===!0){let Pe=I.xr.getDepthSensingMesh();Pe!==null&&Cn(Pe,L,-1/0,I.sortObjects)}Cn(M,L,0,I.sortObjects),T.finish(),k!==null&&k.updateLights(b.state.lightsArray),I.sortObjects===!0&&T.sort(ye,He),nt=he.enabled===!1||he.isPresenting===!1||he.hasDepthSensing()===!1,nt&&D.addToRenderList(T,M),this.info.autoReset===!0&&this.info.reset(),lt===!0&&j.beginShadows();let W=b.state.shadowsArray;if(ue.render(W,M,L),lt===!0&&j.endShadows(),(z&&P.hasRenderPass())===!1){let Pe=T.opaque,fe=T.transmissive;if(b.setupLights(),L.isArrayCamera){let Se=L.cameras;if(fe.length>0)for(let Ue=0,$e=Se.length;Ue<$e;Ue++){let tt=Se[Ue];Ge(Pe,fe,M,tt)}nt&&D.render(M);for(let Ue=0,$e=Se.length;Ue<$e;Ue++){let tt=Se[Ue];re(T,M,tt,tt.viewport)}}else fe.length>0&&Ge(Pe,fe,M,L),nt&&D.render(M),re(T,M,L)}te!==null&&V===0&&(Je.updateMultisampleRenderTarget(te),Je.updateRenderTargetMipmap(te)),z&&P.end(I),M.isScene===!0&&M.onAfterRender(I,M,L),ve.resetDefaultState(),q=-1,Q=null,w.pop(),w.length>0?(b=w[w.length-1],Je.setTextureUnits(b.state.textureUnits),lt===!0&&j.setGlobalState(I.clippingPlanes,b.state.camera)):b=null,m.pop(),m.length>0?T=m[m.length-1]:T=null,k!==null&&k.renderEnd()};function Cn(M,L,H,z){if(M.visible===!1)return;if(M.layers.test(L.layers)){if(M.isGroup)H=M.renderOrder;else if(M.isLOD)M.autoUpdate===!0&&M.update(L);else if(M.isLight)b.pushLight(M),M.castShadow&&b.pushShadow(M);else if(M.isSprite){let Pe=L.isArrayCamera?ut:We;if(!M.frustumCulled||M.intersectsFrustum(Pe)){z&&st.setFromMatrixPosition(M.matrixWorld).applyMatrix4(K);let fe=ce.update(M),Se=M.material;Se.visible&&T.push(M,fe,Se,H,st.z,null,L)}}else if(M.isMesh||M.isLine||M.isPoints){let Pe=L.isArrayCamera?ut:We;if(!M.frustumCulled||M.intersectsFrustum(Pe)){let fe=ce.update(M),Se=M.material;if(z&&(M.boundingSphere!==void 0?(M.boundingSphere===null&&M.computeBoundingSphere(),st.copy(M.boundingSphere.center)):(fe.boundingSphere===null&&fe.computeBoundingSphere(),st.copy(fe.boundingSphere.center)),st.applyMatrix4(M.matrixWorld).applyMatrix4(K)),Array.isArray(Se)){let Ue=fe.groups;for(let $e=0,tt=Ue.length;$e<tt;$e++){let Ie=Ue[$e],je=Se[Ie.materialIndex];je&&je.visible&&T.push(M,fe,je,H,st.z,Ie,L)}}else Se.visible&&T.push(M,fe,Se,H,st.z,null,L)}}}let de=M.children;for(let Pe=0,fe=de.length;Pe<fe;Pe++)Cn(de[Pe],L,H,z)}function re(M,L,H,z){let{opaque:W,transmissive:de,transparent:Pe}=M;b.setupLightsView(H),lt===!0&&j.setGlobalState(I.clippingPlanes,H),z&&be.viewport(ie.copy(z)),W.length>0&&at(W,L,H),de.length>0&&at(de,L,H),Pe.length>0&&at(Pe,L,H),be.buffers.depth.setTest(!0),be.buffers.depth.setMask(!0),be.buffers.color.setMask(!0),be.setPolygonOffset(!1)}function Ge(M,L,H,z){if((H.isScene===!0?H.overrideMaterial:null)!==null)return;if(b.state.transmissionRenderTarget[z.id]===void 0){let Ie=_t.has("EXT_color_buffer_half_float")||_t.has("EXT_color_buffer_float");b.state.transmissionRenderTarget[z.id]=new Sn(1,1,{generateMipmaps:!0,type:Ie?Gn:An,minFilter:di,samples:Math.max(4,St.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:pt.workingColorSpace})}let de=b.state.transmissionRenderTarget[z.id],Pe=z.viewport||ie;de.setSize(Pe.z*I.transmissionResolutionScale,Pe.w*I.transmissionResolutionScale);let fe=I.getRenderTarget(),Se=I.getActiveCubeFace(),Ue=I.getActiveMipmapLevel();I.setRenderTarget(de),I.getClearColor(Z),se=I.getClearAlpha(),se<1&&I.setClearColor(16777215,.5),I.clear(),nt&&D.render(H);let $e=I.toneMapping;I.toneMapping=qn;let tt=z.viewport;if(z.viewport!==void 0&&(z.viewport=void 0),b.setupLightsView(z),lt===!0&&j.setGlobalState(I.clippingPlanes,z),at(M,H,z),Je.updateMultisampleRenderTarget(de),Je.updateRenderTargetMipmap(de),_t.has("WEBGL_multisampled_render_to_texture")===!1){let Ie=!1;for(let je=0,kt=L.length;je<kt;je++){let It=L[je],{object:Ct,geometry:en,material:ke,group:on}=It;if(ke.side===Tn&&Ct.layers.test(z.layers)){let yt=ke.side;ke.side=un,ke.needsUpdate=!0,vt(Ct,H,z,en,ke,on),ke.side=yt,ke.needsUpdate=!0,Ie=!0}}Ie===!0&&(Je.updateMultisampleRenderTarget(de),Je.updateRenderTargetMipmap(de))}I.setRenderTarget(fe,Se,Ue),I.setClearColor(Z,se),tt!==void 0&&(z.viewport=tt),I.toneMapping=$e}function at(M,L,H){let z=L.isScene===!0?L.overrideMaterial:null;for(let W=0,de=M.length;W<de;W++){let Pe=M[W],{object:fe,geometry:Se,group:Ue}=Pe,$e=Pe.material;$e.allowOverride===!0&&z!==null&&($e=z),fe.layers.test(H.layers)&&vt(fe,L,H,Se,$e,Ue)}}function vt(M,L,H,z,W,de){k!==null&&W.isNodeMaterial&&k.setObject(M,W),M.onBeforeRender(I,L,H,z,W,de),M.modelViewMatrix.multiplyMatrices(H.matrixWorldInverse,M.matrixWorld),M.normalMatrix.getNormalMatrix(M.modelViewMatrix),W.onBeforeRender(I,L,H,z,M,de),W.transparent===!0&&W.side===Tn&&W.forceSinglePass===!1?(W.side=un,W.needsUpdate=!0,I.renderBufferDirect(H,L,z,W,M,de),W.side=Yn,W.needsUpdate=!0,I.renderBufferDirect(H,L,z,W,M,de),W.side=Tn):I.renderBufferDirect(H,L,z,W,M,de),M.onAfterRender(I,L,H,z,W,de)}function N(M){let L=0;for(let H of M)H.texture!==null&&L++;return L}function Ne(M,L,H){L.isScene!==!0&&(L=Tt);let z=Xe.get(M),W=b.state.lights,de=b.state.shadowsArray,Pe=W.state.version,fe=ne.getParameters(M,W.state,de,L,H,b.state.lightProbeGridArray),Se=ne.getProgramCacheKey(fe),Ue=z.programs;z.environment=M.isMeshStandardMaterial||M.isMeshLambertMaterial||M.isMeshPhongMaterial?L.environment:null,z.fog=L.fog;let $e=M.isMeshStandardMaterial||M.isMeshLambertMaterial&&!M.envMap||M.isMeshPhongMaterial&&!M.envMap;z.envMap=C.get(M.envMap||z.environment,$e),z.envMapRotation=z.environment!==null&&M.envMap===null?L.environmentRotation:M.envMapRotation,Ue===void 0&&(M.addEventListener("dispose",ft),Ue=new Map,z.programs=Ue,z.programVariants=new Map);let tt=Ue.get(Se);if(tt!==void 0){if(z.currentProgram===tt&&z.lightsStateVersion===Pe)return Rn(M,fe),tt}else fe.uniforms=ne.getUniforms(M),k!==null&&M.isNodeMaterial&&k.build(M,H,fe),M.onBeforeCompile(fe,I),tt=ne.acquireProgram(fe,Se),Ue.set(Se,tt),z.uniforms=fe.uniforms;let Ie=z.uniforms;return(!M.isShaderMaterial&&!M.isRawShaderMaterial||M.clipping===!0)&&(Ie.clippingPlanes=j.uniform),Rn(M,fe),z.needsLights=De(M),z.lightsStateVersion=Pe,z.needsLights&&(Ie.ambientLightColor.value=W.state.ambient,Ie.lightProbe.value=W.state.probe,Ie.sunLights.value=W.state.sun,Ie.sunLightShadows.value=W.state.sunShadow,Ie.directionalLights.value=W.state.directional,Ie.directionalLightShadows.value=W.state.directionalShadow,Ie.spotLights.value=W.state.spot,Ie.spotLightShadows.value=W.state.spotShadow,Ie.rectAreaLights.value=W.state.rectArea,Ie.ltc_1.value=W.state.rectAreaLTC1,Ie.ltc_2.value=W.state.rectAreaLTC2,Ie.pointLights.value=W.state.point,Ie.pointLightShadows.value=W.state.pointShadow,Ie.hemisphereLights.value=W.state.hemi,Ie.sunShadowMatrix.value=W.state.sunShadowMatrix,Ie.sunShadowCascade.value=W.state.sunShadowCascade,Ie.directionalShadowMatrix.value=W.state.directionalShadowMatrix,Ie.spotLightMatrix.value=W.state.spotLightMatrix,Ie.spotLightMap.value=W.state.spotLightMap,Ie.pointShadowMatrix.value=W.state.pointShadowMatrix),z.numLightProbeGrids=N(b.state.lightProbeGridArray),z.currentProgram=tt,z.uniformsList=null,tt}function ze(M,L,H,z,W){let de=Xe.get(M),Pe=de.currentProgram.id+","+z+","+W,fe=de.programVariants.get(Pe);return fe===void 0?(fe=Ne(M,L,H),de.programVariants.set(Pe,fe)):(de.currentProgram=fe,de.uniformsList=null,de.outputColorSpace=z,de.toneMapping=W),fe}function ct(M){if(M.uniformsList===null){let L=M.currentProgram.getUniforms();M.uniformsList=ws.seqWithValue(L.seq,M.uniforms)}return M.uniformsList}function Rn(M,L){let H=Xe.get(M);H.outputColorSpace=L.outputColorSpace,H.batching=L.batching,H.batchingColor=L.batchingColor,H.instancing=L.instancing,H.instancingColor=L.instancingColor,H.instancingMorph=L.instancingMorph,H.skinning=L.skinning,H.morphTargets=L.morphTargets,H.morphNormals=L.morphNormals,H.morphColors=L.morphColors,H.morphTargetsCount=L.morphTargetsCount,H.numClippingPlanes=L.numClippingPlanes,H.numIntersection=L.numClipIntersection,H.vertexAlphas=L.vertexAlphas,H.vertexTangents=L.vertexTangents,H.toneMapping=L.toneMapping}function Pn(M,L,H,z,W){L.isScene!==!0&&(L=Tt),Je.resetTextureUnits();let de=L.fog,Pe=z.isMeshStandardMaterial||z.isMeshLambertMaterial||z.isMeshPhongMaterial?L.environment:null,fe=te===null?I.outputColorSpace:te.isXRRenderTarget===!0?te.texture.colorSpace:pt.workingColorSpace,Se=z.isMeshStandardMaterial||z.isMeshLambertMaterial&&!z.envMap||z.isMeshPhongMaterial&&!z.envMap,Ue=C.get(z.envMap||Pe,Se),$e=z.vertexColors===!0&&!!H.attributes.color&&H.attributes.color.itemSize===4,tt=!!H.attributes.tangent&&(!!z.normalMap||z.anisotropy>0),Ie=!!H.morphAttributes.position,je=!!H.morphAttributes.normal,kt=!!H.morphAttributes.color,It=qn;z.toneMapped&&(te===null||te.isXRRenderTarget===!0)&&(It=I.toneMapping);let Ct=H.morphAttributes.position||H.morphAttributes.normal||H.morphAttributes.color,en=Ct!==void 0?Ct.length:0,ke=Xe.get(z),on=b.state.lights;if(lt===!0&&(Ft===!0||M!==Q)){let Ot=M===Q&&z.id===q;j.setState(z,M,Ot)}let yt=!1,Ni=!1;z.version===ke.__version?ke.needsLights&&ke.lightsStateVersion!==on.state.version||W.isBatchedMesh&&ke.batching===!1||!W.isBatchedMesh&&ke.batching===!0||W.isBatchedMesh&&ke.batchingColor===!0&&W._colorsTexture===null||W.isBatchedMesh&&ke.batchingColor===!1&&W._colorsTexture!==null||W.isInstancedMesh&&ke.instancing===!1||!W.isInstancedMesh&&ke.instancing===!0||W.isSkinnedMesh&&ke.skinning===!1||!W.isSkinnedMesh&&ke.skinning===!0||W.isInstancedMesh&&ke.instancingColor===!0&&W.instanceColor===null||W.isInstancedMesh&&ke.instancingColor===!1&&W.instanceColor!==null||W.isInstancedMesh&&ke.instancingMorph===!0&&W.morphTexture===null||W.isInstancedMesh&&ke.instancingMorph===!1&&W.morphTexture!==null||ke.envMap!==Ue||z.fog===!0&&ke.fog!==de||ke.numClippingPlanes!==void 0&&(ke.numClippingPlanes!==j.numPlanes||ke.numIntersection!==j.numIntersection)||ke.vertexAlphas!==$e||ke.vertexTangents!==tt||ke.morphTargets!==Ie||ke.morphNormals!==je||ke.morphColors!==kt||ke.morphTargetsCount!==en||ke.numLightProbeGrids!==N(b.state.lightProbeGridArray)?yt=!0:(ke.outputColorSpace!==fe||ke.toneMapping!==It)&&(Ni=!0):(yt=!0,ke.__version=z.version);let tn=ke.currentProgram;(yt===!0||Ni===!0)&&(tn=Ni===!0?ze(z,L,W,fe,It):Ne(z,L,W),k&&z.isNodeMaterial&&k.onUpdateProgram(z,tn,ke));let Er=!1,gi=!1,Li=!1,xt=tn.getUniforms(),jt=ke.uniforms;if(be.useProgram(tn.program)&&(Er=!0,gi=!0,Li=!0),z.id!==q&&(q=z.id,gi=!0),Er||Q!==M){be.buffers.depth.getReversed()&&M.reversedDepth!==!0&&(M._reversedDepth=!0,M.updateProjectionMatrix()),xt.setValue(B,"projectionMatrix",M.projectionMatrix),xt.setValue(B,"viewMatrix",M.matrixWorldInverse);let Zt=xt.map.cameraPosition;Zt!==void 0&&Zt.setValue(B,le.setFromMatrixPosition(M.matrixWorld)),St.logarithmicDepthBuffer&&xt.setValue(B,"logDepthBufFC",2/(Math.log(M.far+1)/Math.LN2)),(z.isMeshPhongMaterial||z.isMeshToonMaterial||z.isMeshLambertMaterial||z.isMeshBasicMaterial||z.isMeshStandardMaterial||z.isShaderMaterial)&&xt.setValue(B,"isOrthographic",M.isOrthographicCamera===!0),Q!==M&&(Q=M,gi=!0,Li=!0)}if(ke.needsLights&&(on.state.sunShadowMap.length>0&&xt.setValue(B,"sunShadowMap",on.state.sunShadowMap,Je),on.state.directionalShadowMap.length>0&&xt.setValue(B,"directionalShadowMap",on.state.directionalShadowMap,Je),on.state.spotShadowMap.length>0&&xt.setValue(B,"spotShadowMap",on.state.spotShadowMap,Je),on.state.pointShadowMap.length>0&&xt.setValue(B,"pointShadowMap",on.state.pointShadowMap,Je)),W.isSkinnedMesh){xt.setOptional(B,W,"bindMatrix"),xt.setOptional(B,W,"bindMatrixInverse");let Ot=W.skeleton;Ot&&(Ot.boneTexture===null&&Ot.computeBoneTexture(),xt.setValue(B,"boneTexture",Ot.boneTexture,Je))}W.isBatchedMesh&&(xt.setOptional(B,W,"batchingTexture"),xt.setValue(B,"batchingTexture",W._matricesTexture,Je),xt.setOptional(B,W,"batchingIdTexture"),xt.setValue(B,"batchingIdTexture",W._indirectTexture,Je),xt.setOptional(B,W,"batchingColorTexture"),W._colorsTexture!==null&&xt.setValue(B,"batchingColorTexture",W._colorsTexture,Je));let Dn=H.morphAttributes;if((Dn.position!==void 0||Dn.normal!==void 0||Dn.color!==void 0)&&ee.update(W,H,tn),(gi||ke.receiveShadow!==W.receiveShadow)&&(ke.receiveShadow=W.receiveShadow,xt.setValue(B,"receiveShadow",W.receiveShadow)),(z.isMeshStandardMaterial||z.isMeshLambertMaterial||z.isMeshPhongMaterial)&&z.envMap===null&&L.environment!==null&&(jt.envMapIntensity.value=L.environmentIntensity),jt.dfgLUT!==void 0&&(jt.dfgLUT.value=w0()),gi){if(xt.setValue(B,"toneMappingExposure",I.toneMappingExposure),ke.needsLights&&gn(jt,Li),de&&z.fog===!0&&ge.refreshFogUniforms(jt,de),ge.refreshMaterialUniforms(jt,z,pe,Oe,b.state.transmissionRenderTarget[M.id]),ke.needsLights&&ke.numLightProbeGrids>0){let Ot=y,Zt=0;for(let jn of b.state.lightProbeGridArray)jn.texture!==null&&(Ot.textures[Zt]=jn.texture,Ot.min[Zt]=jn.boundingBox.min,Ot.max[Zt]=jn.boundingBox.max,Ot.resolution[Zt]=jn.resolution,Zt++);for(let jn in Ot)Ot[jn].length=Zt;jt.probesSH.value=Ot.textures,jt.probesMin.value=Ot.min,jt.probesMax.value=Ot.max,jt.probesResolution.value=Ot.resolution}ws.upload(B,ct(ke),jt,Je)}if(z.isShaderMaterial&&z.uniformsNeedUpdate===!0&&(ws.upload(B,ct(ke),jt,Je),z.uniformsNeedUpdate=!1),z.isSpriteMaterial&&xt.setValue(B,"center",W.center),xt.setValue(B,"modelViewMatrix",W.modelViewMatrix),xt.setValue(B,"normalMatrix",W.normalMatrix),xt.setValue(B,"modelMatrix",W.matrixWorld),z.uniformsGroups!==void 0){let Ot=z.uniformsGroups;for(let Zt=0,jn=Ot.length;Zt<jn;Zt++){let dc=Ot[Zt];Fe.update(dc,tn),Fe.bind(dc,tn)}}return tn}function gn(M,L){M.ambientLightColor.needsUpdate=L,M.lightProbe.needsUpdate=L,M.sunLights.needsUpdate=L,M.sunLightShadows.needsUpdate=L,M.directionalLights.needsUpdate=L,M.directionalLightShadows.needsUpdate=L,M.pointLights.needsUpdate=L,M.pointLightShadows.needsUpdate=L,M.spotLights.needsUpdate=L,M.spotLightShadows.needsUpdate=L,M.rectAreaLights.needsUpdate=L,M.hemisphereLights.needsUpdate=L}function De(M){return M.isMeshLambertMaterial||M.isMeshToonMaterial||M.isMeshPhongMaterial||M.isMeshStandardMaterial||M.isShadowMaterial||M.isShaderMaterial&&M.lights===!0}this.getActiveCubeFace=function(){return G},this.getActiveMipmapLevel=function(){return V},this.getRenderTarget=function(){return te},this.setRenderTargetTextures=function(M,L,H){let z=Xe.get(M);z.__autoAllocateDepthBuffer=M.resolveDepthBuffer===!1,z.__autoAllocateDepthBuffer===!1&&(z.__useRenderToTexture=!1),Xe.get(M.texture).__webglTexture=L,Xe.get(M.depthTexture).__webglTexture=z.__autoAllocateDepthBuffer?void 0:H,z.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(M,L){let H=Xe.get(M);H.__webglFramebuffer=L,H.__useDefaultFramebuffer=L===void 0},this.setRenderTarget=function(M,L=0,H=0){te=M,G=L,V=H;let z=null,W=!1,de=!1;if(M){let fe=Xe.get(M);if(fe.__useDefaultFramebuffer!==void 0){be.bindFramebuffer(B.FRAMEBUFFER,fe.__webglFramebuffer),ie.copy(M.viewport),Re.copy(M.scissor),Le=M.scissorTest,be.viewport(ie),be.scissor(Re),be.setScissorTest(Le),q=-1;return}else if(fe.__webglFramebuffer===void 0)Je.setupRenderTarget(M);else if(fe.__hasExternalTextures)Je.rebindTextures(M,Xe.get(M.texture).__webglTexture,Xe.get(M.depthTexture).__webglTexture);else if(M.depthBuffer){let $e=M.depthTexture;if(fe.__boundDepthTexture!==$e){if($e!==null&&Xe.has($e)&&(M.width!==$e.image.width||M.height!==$e.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Je.setupDepthRenderbuffer(M)}}let Se=M.texture;(Se.isData3DTexture||Se.isDataArrayTexture||Se.isCompressedArrayTexture)&&(de=!0);let Ue=Xe.get(M).__webglFramebuffer;M.isWebGLCubeRenderTarget?(Array.isArray(Ue[L])?z=Ue[L][H]:z=Ue[L],W=!0):M.samples>0&&Je.useMultisampledRTT(M)===!1?z=Xe.get(M).__webglMultisampledFramebuffer:Array.isArray(Ue)?z=Ue[H]:z=Ue,ie.copy(M.viewport),Re.copy(M.scissor),Le=M.scissorTest}else ie.copy(oe).multiplyScalar(pe).floor(),Re.copy(Ae).multiplyScalar(pe).floor(),Le=Ke;if(H!==0&&(z=X),be.bindFramebuffer(B.FRAMEBUFFER,z)&&be.drawBuffers(M,z),be.viewport(ie),be.scissor(Re),be.setScissorTest(Le),W){let fe=Xe.get(M.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_CUBE_MAP_POSITIVE_X+L,fe.__webglTexture,H)}else if(de){let fe=L;for(let Se=0;Se<M.textures.length;Se++){let Ue=Xe.get(M.textures[Se]);B.framebufferTextureLayer(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0+Se,Ue.__webglTexture,H,fe)}}else if(M!==null&&H!==0){let fe=Xe.get(M.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,fe.__webglTexture,H)}q=-1};function Ve(M){let L=Xe.get(M);return(L.__readFormat!==M.format||L.__readType!==M.type)&&(L.__readFormat=M.format,L.__readType=M.type,L.__formatReadable=St.textureFormatReadable(M.format),L.__typeReadable=St.textureTypeReadable(M.type)),L}this.readRenderTargetPixels=function(M,L,H,z,W,de,Pe,fe=0){if(!(M&&M.isWebGLRenderTarget)){it("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Se=Xe.get(M).__webglFramebuffer;if(M.isWebGLCubeRenderTarget&&Pe!==void 0&&(Se=Se[Pe],Array.isArray(Se)&&(Se=Se[0])),Se){be.bindFramebuffer(B.FRAMEBUFFER,Se);try{let Ue=M.textures[fe],$e=Ue.format,tt=Ue.type;M.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+fe);let Ie=Ve(Ue);if(Ie.__formatReadable===!1){it("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Ie.__typeReadable===!1){it("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}L>=0&&L<=M.width-z&&H>=0&&H<=M.height-W&&B.readPixels(L,H,z,W,me.convert($e),me.convert(tt),de)}finally{let Ue=te!==null?Xe.get(te).__webglFramebuffer:null;be.bindFramebuffer(B.FRAMEBUFFER,Ue)}}},this.readRenderTargetPixelsAsync=async function(M,L,H,z,W,de,Pe,fe=0){if(!(M&&M.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Se=Xe.get(M).__webglFramebuffer;if(M.isWebGLCubeRenderTarget&&Pe!==void 0&&(Se=Se[Pe],Array.isArray(Se)&&(Se=Se[0])),Se)if(L>=0&&L<=M.width-z&&H>=0&&H<=M.height-W){be.bindFramebuffer(B.FRAMEBUFFER,Se);let Ue=M.textures[fe],$e=Ue.format,tt=Ue.type;M.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+fe);let Ie=Ve(Ue);if(Ie.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Ie.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let je=B.createBuffer();B.bindBuffer(B.PIXEL_PACK_BUFFER,je),B.bufferData(B.PIXEL_PACK_BUFFER,de.byteLength,B.STREAM_READ),B.readPixels(L,H,z,W,me.convert($e),me.convert(tt),0),B.bindBuffer(B.PIXEL_PACK_BUFFER,null);let kt=te!==null?Xe.get(te).__webglFramebuffer:null;be.bindFramebuffer(B.FRAMEBUFFER,kt);let It=B.fenceSync(B.SYNC_GPU_COMMANDS_COMPLETE,0);return B.flush(),await Ph(B,It,4),B.bindBuffer(B.PIXEL_PACK_BUFFER,je),B.getBufferSubData(B.PIXEL_PACK_BUFFER,0,de),B.bindBuffer(B.PIXEL_PACK_BUFFER,null),B.deleteBuffer(je),B.deleteSync(It),de}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(M,L=null,H=0){let z=Math.pow(2,-H),W=Math.floor(M.image.width*z),de=Math.floor(M.image.height*z),Pe=L!==null?L.x:0,fe=L!==null?L.y:0;Je.setTexture2D(M,0),B.copyTexSubImage2D(B.TEXTURE_2D,H,0,0,Pe,fe,W,de),be.unbindTexture()},this.copyTextureToTexture=function(M,L,H=null,z=null,W=0,de=0){let Pe,fe,Se,Ue,$e,tt,Ie,je,kt,It=M.isCompressedTexture?M.mipmaps[de]:M.image;if(H!==null)Pe=H.max.x-H.min.x,fe=H.max.y-H.min.y,Se=H.isBox3?H.max.z-H.min.z:1,Ue=H.min.x,$e=H.min.y,tt=H.isBox3?H.min.z:0;else{let xt=Math.pow(2,-W);Pe=Math.floor(It.width*xt),fe=Math.floor(It.height*xt),M.isDataArrayTexture?Se=It.depth:M.isData3DTexture?Se=Math.floor(It.depth*xt):Se=1,Ue=0,$e=0,tt=0}z!==null?(Ie=z.x,je=z.y,kt=z.z):(Ie=0,je=0,kt=0);let Ct=me.convert(L.format),en=me.convert(L.type),ke;L.isData3DTexture?(Je.setTexture3D(L,0),ke=B.TEXTURE_3D):L.isDataArrayTexture||L.isCompressedArrayTexture?(Je.setTexture2DArray(L,0),ke=B.TEXTURE_2D_ARRAY):(Je.setTexture2D(L,0),ke=B.TEXTURE_2D),be.activeTexture(B.TEXTURE0),be.pixelStorei(B.UNPACK_FLIP_Y_WEBGL,L.flipY),be.pixelStorei(B.UNPACK_PREMULTIPLY_ALPHA_WEBGL,L.premultiplyAlpha),be.pixelStorei(B.UNPACK_ALIGNMENT,L.unpackAlignment);let on=be.getParameter(B.UNPACK_ROW_LENGTH),yt=be.getParameter(B.UNPACK_IMAGE_HEIGHT),Ni=be.getParameter(B.UNPACK_SKIP_PIXELS),tn=be.getParameter(B.UNPACK_SKIP_ROWS),Er=be.getParameter(B.UNPACK_SKIP_IMAGES);be.pixelStorei(B.UNPACK_ROW_LENGTH,It.width),be.pixelStorei(B.UNPACK_IMAGE_HEIGHT,It.height),be.pixelStorei(B.UNPACK_SKIP_PIXELS,Ue),be.pixelStorei(B.UNPACK_SKIP_ROWS,$e),be.pixelStorei(B.UNPACK_SKIP_IMAGES,tt);let gi=M.isDataArrayTexture||M.isData3DTexture,Li=L.isDataArrayTexture||L.isData3DTexture;if(M.isDepthTexture){let xt=Xe.get(M),jt=Xe.get(L),Dn=Xe.get(xt.__renderTarget),Ot=Xe.get(jt.__renderTarget);be.bindFramebuffer(B.READ_FRAMEBUFFER,Dn.__webglFramebuffer),be.bindFramebuffer(B.DRAW_FRAMEBUFFER,Ot.__webglFramebuffer);for(let Zt=0;Zt<Se;Zt++)gi&&(B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,Xe.get(M).__webglTexture,W,tt+Zt),B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,Xe.get(L).__webglTexture,de,kt+Zt)),B.blitFramebuffer(Ue,$e,Ue+Pe,$e+fe,Ie,je,Ie+Pe,je+fe,B.DEPTH_BUFFER_BIT,B.NEAREST);be.bindFramebuffer(B.READ_FRAMEBUFFER,null),be.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else if(W!==0||M.isRenderTargetTexture||Xe.has(M)){let xt=Xe.get(M),jt=Xe.get(L);be.bindFramebuffer(B.READ_FRAMEBUFFER,U),be.bindFramebuffer(B.DRAW_FRAMEBUFFER,R);for(let Dn=0;Dn<Se;Dn++)gi?B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,xt.__webglTexture,W,tt+Dn):B.framebufferTexture2D(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,xt.__webglTexture,W),Li?B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,jt.__webglTexture,de,kt+Dn):B.framebufferTexture2D(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,jt.__webglTexture,de),W!==0?B.blitFramebuffer(Ue,$e,Ue+Pe,$e+fe,Ie,je,Ie+Pe,je+fe,B.COLOR_BUFFER_BIT,B.NEAREST):Li?B.copyTexSubImage3D(ke,de,Ie,je,kt+Dn,Ue,$e,Pe,fe):B.copyTexSubImage2D(ke,de,Ie,je,Ue,$e,Pe,fe);be.bindFramebuffer(B.READ_FRAMEBUFFER,null),be.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else Li?M.isDataTexture||M.isData3DTexture?B.texSubImage3D(ke,de,Ie,je,kt,Pe,fe,Se,Ct,en,It.data):L.isCompressedArrayTexture?B.compressedTexSubImage3D(ke,de,Ie,je,kt,Pe,fe,Se,Ct,It.data):B.texSubImage3D(ke,de,Ie,je,kt,Pe,fe,Se,Ct,en,It):M.isDataTexture?B.texSubImage2D(B.TEXTURE_2D,de,Ie,je,Pe,fe,Ct,en,It.data):M.isCompressedTexture?B.compressedTexSubImage2D(B.TEXTURE_2D,de,Ie,je,It.width,It.height,Ct,It.data):B.texSubImage2D(B.TEXTURE_2D,de,Ie,je,Pe,fe,Ct,en,It);be.pixelStorei(B.UNPACK_ROW_LENGTH,on),be.pixelStorei(B.UNPACK_IMAGE_HEIGHT,yt),be.pixelStorei(B.UNPACK_SKIP_PIXELS,Ni),be.pixelStorei(B.UNPACK_SKIP_ROWS,tn),be.pixelStorei(B.UNPACK_SKIP_IMAGES,Er),de===0&&L.generateMipmaps===!0&&L.mipmapsAutoUpdate===!0&&B.generateMipmap(ke),be.unbindTexture()},this.initRenderTarget=function(M){Xe.get(M).__webglFramebuffer===void 0&&Je.setupRenderTarget(M)},this.initTexture=function(M){M.isCubeTexture?Je.setTextureCube(M,0):M.isData3DTexture?Je.setTexture3D(M,0):M.isDataArrayTexture||M.isCompressedArrayTexture?Je.setTexture2DArray(M,0):Je.setTexture2D(M,0),be.unbindTexture()},this.resetState=function(){G=0,V=0,te=null,be.reset(),ve.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Ln}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=pt._getDrawingBufferColorSpace(e),t.unpackColorSpace=pt._getUnpackColorSpace()}};var gd={type:"change"},rc={type:"start"},vd={type:"end"},Ro=new li,xd=new yn,T0=Math.cos(70*Vl.DEG2RAD),$t=new F,mn=2*Math.PI,Mt={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},sc=1e-6,Po=class extends ur{constructor(e,t=null){super(e,t),this.state=Mt.NONE,this.target=new F,this.cursor=new F,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:Ri.ROTATE,MIDDLE:Ri.DOLLY,RIGHT:Ri.PAN},this.touches={ONE:Pi.ROTATE,TWO:Pi.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle="auto",this._domElementKeyEvents=null,this._lastPosition=new F,this._lastQuaternion=new Mn,this._lastTargetPosition=new F,this._quat=new Mn().setFromUnitVectors(e.up,new F(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new vs,this._sphericalDelta=new vs,this._scale=1,this._panOffset=new F,this._rotateStart=new Ze,this._rotateEnd=new Ze,this._rotateDelta=new Ze,this._panStart=new Ze,this._panEnd=new Ze,this._panDelta=new Ze,this._dollyStart=new Ze,this._dollyEnd=new Ze,this._dollyDelta=new Ze,this._dollyDirection=new F,this._mouse=new Ze,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=C0.bind(this),this._onPointerDown=A0.bind(this),this._onPointerUp=R0.bind(this),this._onContextMenu=F0.bind(this),this._onMouseWheel=N0.bind(this),this._onKeyDown=L0.bind(this),this._onTouchStart=D0.bind(this),this._onTouchMove=U0.bind(this),this._onMouseDown=P0.bind(this),this._onMouseMove=I0.bind(this),this._interceptControlDown=O0.bind(this),this._interceptControlUp=B0.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}set cursorStyle(e){this._cursorStyle=e,e==="grab"?this.domElement.style.cursor="grab":this.domElement.style.cursor="auto"}get cursorStyle(){return this._cursorStyle}connect(e){super.connect(e),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.ownerDocument.addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.state=Mt.NONE,this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.ownerDocument.removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{capture:!0}),this._controlActive=!1,this._pointers.length=0,this._pointerPositions={},this.domElement.style.touchAction="",this.domElement.style.cursor="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(e){e.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=e}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(gd),this.update(),this.state=Mt.NONE}pan(e,t){this._pan(e,t),this.update()}dollyIn(e){this._dollyIn(e),this.update()}dollyOut(e){this._dollyOut(e),this.update()}rotateLeft(e){this._rotateLeft(e),this.update()}rotateUp(e){this._rotateUp(e),this.update()}update(e=null){let t=this.object.position;$t.copy(t).sub(this.target),$t.applyQuaternion(this._quat),this._spherical.setFromVector3($t),this.autoRotate&&this.state===Mt.NONE&&this._rotateLeft(this._getAutoRotationAngle(e)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,s=this.maxAzimuthAngle;isFinite(n)&&isFinite(s)&&(n<-Math.PI?n+=mn:n>Math.PI&&(n-=mn),s<-Math.PI?s+=mn:s>Math.PI&&(s-=mn),n<=s?this._spherical.theta=Math.max(n,Math.min(s,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+s)/2?Math.max(n,this._spherical.theta):Math.min(s,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let a=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=a!=this._spherical.radius}if($t.setFromSpherical(this._spherical),$t.applyQuaternion(this._quatInverse),t.copy(this.target).add($t),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let a=null;if(this.object.isPerspectiveCamera){let o=$t.length();a=this._clampDistance(o*this._scale);let c=o-a;this.object.position.addScaledVector(this._dollyDirection,c),this.object.updateMatrixWorld(),r=!!c}else if(this.object.isOrthographicCamera){let o=new F(this._mouse.x,this._mouse.y,0);o.unproject(this.object);let c=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=c!==this.object.zoom;let l=new F(this._mouse.x,this._mouse.y,0);l.unproject(this.object),this.object.position.sub(l).add(o),this.object.updateMatrixWorld(),a=$t.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;a!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(a).add(this.object.position):(Ro.origin.copy(this.object.position),Ro.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(Ro.direction))<T0?this.object.lookAt(this.target):(xd.setFromNormalAndCoplanarPoint(this.object.up,this.target),Ro.intersectPlane(xd,this.target))))}else if(this.object.isOrthographicCamera){let a=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),a!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>sc||8*(1-this._lastQuaternion.dot(this.object.quaternion))>sc||this._lastTargetPosition.distanceToSquared(this.target)>sc?(this.dispatchEvent(gd),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(e){return e!==null?mn/60*this.autoRotateSpeed*e:mn/60/60*this.autoRotateSpeed}_getZoomScale(e){let t=Math.abs(e*.01);return Math.pow(.95,this.zoomSpeed*t)}_rotateLeft(e){this._sphericalDelta.theta-=e}_rotateUp(e){this._sphericalDelta.phi-=e}_panLeft(e,t){$t.setFromMatrixColumn(t,0),$t.multiplyScalar(-e),this._panOffset.add($t)}_panUp(e,t){this.screenSpacePanning===!0?$t.setFromMatrixColumn(t,1):($t.setFromMatrixColumn(t,0),$t.crossVectors(this.object.up,$t)),$t.multiplyScalar(e),this._panOffset.add($t)}_pan(e,t){let n=this.domElement;if(this.object.isPerspectiveCamera){let s=this.object.position;$t.copy(s).sub(this.target);let r=$t.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*e*r/n.clientHeight,this.object.matrix),this._panUp(2*t*r/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(e*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(t*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(e,t){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let n=this.domElement.getBoundingClientRect(),s=e-n.left,r=t-n.top,a=n.width,o=n.height;this._mouse.x=s/a*2-1,this._mouse.y=-(r/o)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(e){return Math.max(this.minDistance,Math.min(this.maxDistance,e))}_handleMouseDownRotate(e){this._rotateStart.set(e.clientX,e.clientY)}_handleMouseDownDolly(e){this._updateZoomParameters(e.clientX,e.clientY),this._dollyStart.set(e.clientX,e.clientY)}_handleMouseDownPan(e){this._panStart.set(e.clientX,e.clientY)}_handleMouseMoveRotate(e){this._rotateEnd.set(e.clientX,e.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(mn*this._rotateDelta.x/t.clientHeight),this._rotateUp(mn*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(e){this._dollyEnd.set(e.clientX,e.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.zoomToCursor&&(this._performCursorZoom=!0,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()),this.update()}_handleMouseMovePan(e){this._panEnd.set(e.clientX,e.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(e){this._updateZoomParameters(e.clientX,e.clientY),e.deltaY<0?this._dollyIn(this._getZoomScale(e.deltaY)):e.deltaY>0&&this._dollyOut(this._getZoomScale(e.deltaY)),this.update()}_handleKeyDown(e){let t=!1;switch(e.code){case this.keys.UP:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(mn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),t=!0;break;case this.keys.BOTTOM:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(-mn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),t=!0;break;case this.keys.LEFT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(mn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),t=!0;break;case this.keys.RIGHT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(-mn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),t=!0;break}t&&(e.preventDefault(),this.update())}_handleTouchStartRotate(e){if(this._pointers.length===1)this._rotateStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._rotateStart.set(n,s)}}_handleTouchStartPan(e){if(this._pointers.length===1)this._panStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._panStart.set(n,s)}}_handleTouchStartDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,s=e.pageY-t.y,r=Math.sqrt(n*n+s*s);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enablePan&&this._handleTouchStartPan(e)}_handleTouchStartDollyRotate(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enableRotate&&this._handleTouchStartRotate(e)}_handleTouchMoveRotate(e){if(this._pointers.length==1)this._rotateEnd.set(e.pageX,e.pageY);else{let n=this._getSecondPointerPosition(e),s=.5*(e.pageX+n.x),r=.5*(e.pageY+n.y);this._rotateEnd.set(s,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(mn*this._rotateDelta.x/t.clientHeight),this._rotateUp(mn*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(e){if(this._pointers.length===1)this._panEnd.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._panEnd.set(n,s)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,s=e.pageY-t.y,r=Math.sqrt(n*n+s*s);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let a=(e.pageX+t.x)*.5,o=(e.pageY+t.y)*.5;this._updateZoomParameters(a,o)}_handleTouchMoveDollyPan(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enablePan&&this._handleTouchMovePan(e)}_handleTouchMoveDollyRotate(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enableRotate&&this._handleTouchMoveRotate(e)}_addPointer(e){this._pointers.push(e.pointerId)}_removePointer(e){delete this._pointerPositions[e.pointerId];for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId){this._pointers.splice(t,1);return}}_isTrackingPointer(e){for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId)return!0;return!1}_trackPointer(e){let t=this._pointerPositions[e.pointerId];t===void 0&&(t=new Ze,this._pointerPositions[e.pointerId]=t),t.set(e.pageX,e.pageY)}_getSecondPointerPosition(e){let t=e.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[t]}_customWheelEvent(e){let t=e.deltaMode,n={clientX:e.clientX,clientY:e.clientY,deltaY:e.deltaY};switch(t){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100;break}return e.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}};function A0(i){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(i.pointerId),this.domElement.ownerDocument.addEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(i)&&(this._addPointer(i),i.pointerType==="touch"?this._onTouchStart(i):this._onMouseDown(i),this._cursorStyle==="grab"&&(this.domElement.style.cursor="grabbing")))}function C0(i){this.enabled!==!1&&(i.pointerType==="touch"?this._onTouchMove(i):this._onMouseMove(i))}function R0(i){switch(this._removePointer(i),this._pointers.length){case 0:this.domElement.releasePointerCapture(i.pointerId),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(vd),this.state=Mt.NONE,this._cursorStyle==="grab"&&(this.domElement.style.cursor="grab");break;case 1:let e=this._pointers[0],t=this._pointerPositions[e];this._onTouchStart({pointerId:e,pageX:t.x,pageY:t.y});break}}function P0(i){let e;switch(i.button){case 0:e=this.mouseButtons.LEFT;break;case 1:e=this.mouseButtons.MIDDLE;break;case 2:e=this.mouseButtons.RIGHT;break;default:e=-1}switch(e){case Ri.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(i),this.state=Mt.DOLLY;break;case Ri.ROTATE:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=Mt.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=Mt.ROTATE}break;case Ri.PAN:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=Mt.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=Mt.PAN}break;default:this.state=Mt.NONE}this.state!==Mt.NONE&&this.dispatchEvent(rc)}function I0(i){switch(this.state){case Mt.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(i);break;case Mt.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(i);break;case Mt.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(i);break}}function N0(i){this.enabled===!1||this.enableZoom===!1||this.state!==Mt.NONE||(i.preventDefault(),this.dispatchEvent(rc),this._handleMouseWheel(this._customWheelEvent(i)),this.dispatchEvent(vd))}function L0(i){this.enabled!==!1&&this._handleKeyDown(i)}function D0(i){switch(this._trackPointer(i),this._pointers.length){case 1:switch(this.touches.ONE){case Pi.ROTATE:if(this.enableRotate===!1){this.state=Mt.NONE;break}this._handleTouchStartRotate(i),this.state=Mt.TOUCH_ROTATE;break;case Pi.PAN:if(this.enablePan===!1){this.state=Mt.NONE;break}this._handleTouchStartPan(i),this.state=Mt.TOUCH_PAN;break;default:this.state=Mt.NONE}break;case 2:switch(this.touches.TWO){case Pi.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(i),this.state=Mt.TOUCH_DOLLY_PAN;break;case Pi.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(i),this.state=Mt.TOUCH_DOLLY_ROTATE;break;default:this.state=Mt.NONE}break;default:this.state=Mt.NONE}this.state!==Mt.NONE&&this.dispatchEvent(rc)}function U0(i){switch(this._trackPointer(i),this.state){case Mt.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(i),this.update();break;case Mt.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(i),this.update();break;case Mt.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(i),this.update();break;case Mt.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(i),this.update();break;default:this.state=Mt.NONE}}function F0(i){this.enabled!==!1&&i.preventDefault()}function O0(i){i.key==="Control"&&(this._controlActive=!0,this.domElement.ownerDocument.addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function B0(i){i.key==="Control"&&(this._controlActive=!1,this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}var Ee=require("react/jsx-runtime"),k0={MEMORY:{r:0,az:0,elev:.14,code:"00",title:"INDEX"},PERSONA:{r:22,az:-.55,elev:.34,code:"01",title:"PERSONA"},HUMAN:{r:22,az:2.38,elev:-.22,code:"02",title:"HUMAN"},CORE:{r:22,az:1.05,elev:.22,code:"01",title:"CORE"},SYSTEM:{r:25,az:-2.05,elev:.12,code:"02",title:"SYSTEM"},PROJECTS:{r:48,az:-2.28,elev:.18,code:"03",title:"PROJECTS"},REFERENCE:{r:52,az:.44,elev:-.14,code:"04",title:"REFERENCE"},SKILLS:{r:56,az:-.86,elev:-.28,code:"05",title:"SKILLS"},ASSETS:{r:60,az:1.82,elev:.26,code:"06",title:"ASSETS"},ARCHIVE:{r:78,az:2.48,elev:.14,code:"07",title:"ARCHIVE"}};function z0(i){let e=Math.max(0,Math.min(1,i));return e<.5?4*e*e*e:1-Math.pow(-2*e+2,3)/2}function ac(i){let e=Math.max(0,Math.min(1,i));return 1-Math.pow(1-e,4)}function Xi(i=""){let e=2166136261;for(let t=0;t<i.length;t+=1)e^=i.charCodeAt(t),e=Math.imul(e,16777619);return(e>>>0)/4294967295}function H0(i=0,e="external"){let t=Math.max(0,Number(i)||0),n=e==="core"?1.12:1;return t>=1e4?3.35*n:t>=5e3?2.65*n:t>=2e3?2.15*n:1.72*n}function _d(){return typeof document>"u"?!1:document.body?.hasAttribute("data-ds-dark-theme")||document.documentElement?.getAttribute("data-theme")==="dark"}function yd(i="",e={}){let t=String(i||"");t=t.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/,""),t=t.replace(/```[\s\S]*?```/g," "),t=t.replace(/\[([^\]]+)\]\([^)]+\)/g,"$1"),t=t.replace(/[*_`>#]/g," ");let n=[];for(let o of t.split(/\r?\n/)){let c=o.replace(/^\s*[-*•\d.]+\s*/,"").replace(/\s+/g," ").trim();if(c.length>=2){let l=c.split(/[。！？；;]+/).map(h=>h.trim()).filter(h=>h.length>=2);for(let h of l)n.push(h.length>34?`${h.slice(0,32)}\u2026`:h)}}let r=[`${(e.path||"MEMORY").toUpperCase()} \xB7 ${e.tier==="core"?"CORE":"NODE"}`,e.description||e.label||"PALIMPSEST",`${e.bodyChars??e.chars??0} CHARS`,"CONTINUOUS MEMORY","SWISS SPATIAL INDEX",e.path||"MEMORY.md"].filter(Boolean),a=[...new Set(n)];if(a.length===0)return r;for(;a.length<7;)a.push(r[a.length%r.length]);return a.slice(0,28)}function bd(i,{darkMode:e,accentDivider:t=!1,fontSize:n=34,repeat:s=2}){let o=document.createElement("canvas");o.width=2048,o.height=112;let c=o.getContext("2d");c.clearRect(0,0,2048,112),c.font=`500 ${n}px "SF Mono", "PingFang SC", -apple-system, BlinkMacSystemFont, monospace`,c.textBaseline="middle",c.strokeStyle=e?"rgba(255,255,255,0.11)":"rgba(17,19,24,0.09)",c.lineWidth=1,c.beginPath(),c.moveTo(0,14),c.lineTo(2048,14),c.moveTo(0,98),c.lineTo(2048,98),c.stroke();let l=e?"#eceff4":"#14161b",h=t?e?"#60a5fa":"#2563eb":e?"rgba(255,255,255,0.34)":"rgba(17,19,24,0.32)",p=[];for(let f=0;f<s;f+=1)for(let _ of i)p.push(_);p.length||p.push("PALIMPSEST");let d=12,u=0,v="  /  ",E=c.measureText(v).width;for(;d<2048*1.15&&u<40;){let f=p[u%p.length];c.fillStyle=l,c.fillText(f,d,112/2+1),d+=c.measureText(f).width,c.fillStyle=h,c.fillText(v,d,112/2+1),d+=E,u+=1}let g=new Ks(o);return g.wrapS=cs,g.wrapT=Nn,g.anisotropy=4,g.needsUpdate=!0,g}function G0({rawText:i,node:e,darkMode:t,palette:n}){let s=new Qt,r=[],a=10.6,o=new ar(a*.965,36,28),c=new ci({color:n.occlusionBg,polygonOffset:!0,polygonOffsetFactor:2,polygonOffsetUnits:2});s.add(new dn(o,c)),r.push(o,c);let l=new Qt,h=new Vt({color:n.wireColor,transparent:!0,opacity:t?.24:.2});r.push(h);for(let _ of[-42,0,42]){let A=_*Math.PI/180,y=Math.cos(A)*a*.985,T=Math.sin(A)*a*.985,b=[];for(let w=0;w<=72;w+=1){let P=w/72*Math.PI*2;b.push(new F(Math.cos(P)*y,T,Math.sin(P)*y))}let m=new At().setFromPoints(b);l.add(new wn(m,h)),r.push(m)}for(let _=0;_<4;_+=1){let A=_/4*Math.PI,y=[];for(let b=0;b<=72;b+=1){let m=b/72*Math.PI*2;y.push(new F(Math.cos(m)*Math.cos(A)*a*.985,Math.sin(m)*a*.985,Math.cos(m)*Math.sin(A)*a*.985))}let T=new At().setFromPoints(y);l.add(new wn(T,h)),r.push(T)}s.add(l);let p=[{type:"lat",lat:0,radius:a*1.03,height:2.35,speed:.11,fontSize:38,accentDivider:!0,targetOp:.96,delay:.18},{type:"lat",lat:24,radius:a*.94,height:1.9,speed:-.085,fontSize:32,accentDivider:!1,targetOp:.84,delay:.25},{type:"lat",lat:-24,radius:a*.94,height:1.9,speed:.08,fontSize:32,accentDivider:!1,targetOp:.84,delay:.3},{type:"lat",lat:47,radius:a*.72,height:1.55,speed:.1,fontSize:28,accentDivider:!1,targetOp:.64,delay:.36},{type:"lat",lat:-47,radius:a*.72,height:1.55,speed:-.095,fontSize:28,accentDivider:!1,targetOp:.64,delay:.42},{type:"orbit",radius:a*1.44,height:1.85,tiltX:.4,tiltZ:.22,speed:-.13,fontSize:30,accentDivider:!0,targetOp:.9,delay:.46},{type:"orbit",radius:a*1.68,height:1.5,tiltX:-.32,tiltZ:-.36,speed:.09,fontSize:26,accentDivider:!1,targetOp:.6,delay:.54}],d=[],u=yd(i,e);p.forEach((_,A)=>{let y=[];for(let I=0;I<4;I+=1)y.push(u[(A*3+I)%u.length]);let T=bd(y,{darkMode:t,accentDivider:_.accentDivider,fontSize:_.fontSize,repeat:2}),b=new tr(_.radius,_.radius,_.height,72,1,!0),m=new ci({map:T,transparent:!0,opacity:0,side:Yn,depthWrite:!1}),w=new dn(b,m),P=w;if(_.type==="lat")w.position.y=Math.sin(_.lat*Math.PI/180)*a*1.01,s.add(w);else{P=new Qt,P.rotation.x=_.tiltX,P.rotation.z=_.tiltZ,P.add(w);let I=[];for(let X=0;X<=84;X+=1){let U=X/84*Math.PI*2;I.push(new F(Math.cos(U)*(_.radius+.36),0,Math.sin(U)*(_.radius+.36)))}let O=new At().setFromPoints(I),k=new Vt({color:_.accentDivider?n.accentColor:n.wireColor,transparent:!0,opacity:_.accentDivider?.42:.22});P.add(new wn(O,k)),s.add(P),r.push(O,k)}d.push({mesh:w,holder:P,mat:m,cfg:_,tex:T}),r.push(b,m)});let v=a*1.24,E=[];for(let _=0;_<48;_+=1){let A=_/48*Math.PI*2,y=_%6===0?.65:.28;E.push(new F(Math.cos(A)*v,0,Math.sin(A)*v),new F(Math.cos(A)*(v+y),0,Math.sin(A)*(v+y)))}let g=new At().setFromPoints(E),f=new Vt({color:n.wireColor,transparent:!0,opacity:.34});return s.add(new Ei(g,f)),r.push(g,f),{group:s,cageGroup:l,rotatingBands:d,updateText(_){let A=yd(_,e);d.forEach((y,T)=>{let b=[];for(let P=0;P<4;P+=1)b.push(A[(T*3+P)%A.length]);let m=bd(b,{darkMode:t,accentDivider:y.cfg.accentDivider,fontSize:y.cfg.fontSize,repeat:2}),w=y.tex;y.tex=m,y.mat.map=m,y.mat.needsUpdate=!0,w?.dispose()})},dispose(){for(let _ of d)_.tex?.dispose();for(let _ of r)_.dispose?.()}}}function V0(i=[],e=new Map){let t=new Map;for(let o of i){let c=o.group||"OTHER";t.has(c)||t.set(c,[]),t.get(c).push(o)}let n=[],s=new Map,r=[],a=0;for(let[o,c]of t.entries()){let l=k0[o]||{r:58+a%2*14,az:a++*1.37+.6,elev:(a%3-1)*.22,code:String(8+a).padStart(2,"0"),title:o},h=c.length,p=[];c.forEach((d,u)=>{let v=e.get(d.path),E=H0(d.chars,d.tier),g=0,f=0,_=0;if(o==="MEMORY"&&h===1)g=0,f=3,_=0;else if(h===1)g=Math.cos(l.az)*Math.cos(l.elev)*l.r,f=Math.sin(l.elev)*l.r,_=Math.sin(l.az)*Math.cos(l.elev)*l.r;else{let y=2.39996323,T=Math.min(22,6.8+Math.sqrt(h)*4.5),b=Xi(d.path),m=T*(.35+.65*Math.sqrt((u+.5)/h)),w=u*y+b*.7,P=(u/Math.max(1,h-1)-.5)*1.02,I=Math.cos(l.az)*Math.cos(l.elev)*l.r,O=Math.sin(l.elev)*l.r,k=Math.sin(l.az)*Math.cos(l.elev)*l.r;g=I+Math.cos(w)*Math.cos(P)*m,f=O+Math.sin(P)*m*.76,_=k+Math.sin(w)*Math.cos(P)*m}let A={...d,x:g,y:f,z:_,radius:E,limit:v?.limit||null,bodyChars:v?.bodyChars??d.chars,limitUsageRatio:v?.limitUsageRatio??0,overLimit:!!v?.overLimit};n.push(A),p.push(A),s.set(A.id,A)}),r.push({name:o,code:l.code||"08",title:l.title||o,nodeIds:p.map(d=>d.id),count:p.length})}return{nodes:n,byId:s,groupClusters:r}}function W0(i){return i?{isDark:!0,occlusionBg:1118741,wireColor:5660011,orbitColor:3488583,orbitOpacity:.22,dustColor:10265519,dustOpacity:.24,coreFill:15659510,coreFillDim:4146255,coreStroke:10199986,extFill:6186355,extFillLit:16054010,extStroke:9278885,skillFill:2500914,skillStroke:10134194,skillDot:15051068,accentColor:5013247,edgeBase:4409685,edgeBaseOpacity:.34,edgeDimOpacity:.07,edgeActiveOpacity:.9,capOk:5013247,capWarn:14261030,capOver:15026253}:{isDark:!1,occlusionBg:16316923,wireColor:9410472,orbitColor:12765654,orbitOpacity:.34,dustColor:6583435,dustOpacity:.16,coreFill:1316379,coreFillDim:10923708,coreStroke:4936546,extFill:9015712,extFillLit:1316379,extStroke:5857648,skillFill:15659252,skillStroke:4936546,skillDot:13206034,accentColor:2450411,edgeBase:11581639,edgeBaseOpacity:.42,edgeDimOpacity:.09,edgeActiveOpacity:.9,capOk:2450411,capWarn:11817737,capOver:13114910}}function Ts(i,e,t){let n=[];for(let r=0;r<=e;r+=1){let a=r/e*Math.PI*2;n.push(new F(Math.cos(a)*i,Math.sin(a)*i,0))}let s=new At().setFromPoints(n);return{line:new wn(s,t),geo:s}}function X0(i,e){let t=i*1.5,n=i*.46,s=[new F(-t,t-n,0),new F(-t,t,0),new F(-t,t,0),new F(-t+n,t,0),new F(t-n,t,0),new F(t,t,0),new F(t,t,0),new F(t,t-n,0),new F(t,-t+n,0),new F(t,-t,0),new F(t,-t,0),new F(t-n,-t,0),new F(-t+n,-t,0),new F(-t,-t,0),new F(-t,-t,0),new F(-t,-t+n,0)],r=new At().setFromPoints(s);return{line:new Ei(r,e),geo:r}}function oc({bodyId:i="",graph:e,files:t=[],factsCount:n=0,highlightedPaths:s=[],activityPaths:r=[],activityKind:a="idle",onOpenFile:o,onSwitchTo2D:c}){let l=(0,gt.useRef)(null),h=(0,gt.useRef)(null),p=(0,gt.useRef)(null),d=(0,gt.useRef)(null),u=(0,gt.useRef)(null),v=(0,gt.useRef)(null),E=(0,gt.useRef)(null),g=(0,gt.useRef)(null),f=(0,gt.useRef)(i),_=(0,gt.useRef)(o),A=(0,gt.useRef)(c);f.current=i,_.current=o,A.current=c;let y=(0,gt.useRef)(null),T=(0,gt.useRef)(null),b=(0,gt.useRef)(new Set),m=(0,gt.useRef)(new Set),[w,P]=(0,gt.useState)(()=>_d()),[I,O]=(0,gt.useState)(!0),k=(0,gt.useRef)(!0),[X,U]=(0,gt.useState)(null),[R,G]=(0,gt.useState)(null),[V,te]=(0,gt.useState)(!1),[q,Q]=(0,gt.useState)(!1);(0,gt.useEffect)(()=>{k.current=I,u.current&&!T.current&&(u.current.autoRotate=I)},[I]),(0,gt.useEffect)(()=>{if(typeof MutationObserver>"u"||typeof document>"u")return;let ye=()=>P(_d()),He=new MutationObserver(ye);return He.observe(document.documentElement,{attributes:!0,attributeFilter:["data-theme"]}),document.body&&He.observe(document.body,{attributes:!0,attributeFilter:["data-ds-dark-theme"]}),()=>He.disconnect()},[]),(0,gt.useEffect)(()=>{let ye=He=>{He.key==="Escape"&&T.current&&g.current?.()};return window.addEventListener("keydown",ye),()=>window.removeEventListener("keydown",ye)},[]);let ie=(0,gt.useMemo)(()=>{let ye=new Map((t||[]).map(Ae=>[Ae.path,Ae])),He=(e?.nodes||[]).map(Ae=>{let Ke=ye.get(Ae.path);return`${Ae.id}|${Ae.path}|${Ae.chars}|${Ae.tier}|${Ae.group}|${Ke?.limit||0}|${Math.round((Ke?.limitUsageRatio||0)*100)}`}).sort().join(";"),oe=(e?.edges||[]).map(Ae=>`${Ae.source}->${Ae.target}|${Ae.kind}`).sort().join(";");return`${i}::${He}::${oe}`},[i,e,t]),Re=(0,gt.useMemo)(()=>{let ye=new Map;for(let He of t||[])ye.set(He.path,He);return{layout:V0(e?.nodes||[],ye),edges:e?.edges||[]}},[ie]),{layout:Le,edges:Z}=Re;(0,gt.useEffect)(()=>{m.current=new Set(r||[]),b.current=new Set([...r||[],...s||[]])},[r,s]);let se=(0,gt.useMemo)(()=>{let ye=Le.nodes.filter(oe=>oe.tier==="core").length,He=Le.nodes.length-ye;return{core:ye,ext:He,edges:Z.length}},[Le.nodes,Z.length]),Te=(0,gt.useMemo)(()=>{if(!R)return 0;let ye=new Set;for(let He of Z)He.source===R.id&&ye.add(He.target),He.target===R.id&&ye.add(He.source);return ye.size},[R,Z]);(0,gt.useEffect)(()=>{let ye=l.current;if(!ye||typeof window>"u")return;let He=!!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches,oe=W0(w),Ae;try{Ae=new To({antialias:!0,alpha:!0,powerPreference:"high-performance"})}catch{Q(!0),A.current?.();return}let Ke=Math.max(200,ye.clientWidth),We=Math.max(200,ye.clientHeight);Ae.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),Ae.setSize(Ke,We),Ae.setClearColor(0,0),ye.innerHTML="",ye.appendChild(Ae.domElement);let ut=new Ys,lt=new ln(26,Ke/We,.5,1400),Ft=Le.nodes.length<=5?152:228,K=new F(38,78,Ft);lt.position.copy(K),v.current=lt;let le=new Po(lt,Ae.domElement);le.enableDamping=!0,le.dampingFactor=.055,le.rotateSpeed=.62,le.zoomSpeed=.85,le.panSpeed=.58,le.minDistance=26,le.maxDistance=400,le.minPolarAngle=Math.PI*.24,le.maxPolarAngle=Math.PI*.65,le.autoRotate=!He&&k.current,le.autoRotateSpeed=.22,le.target.set(0,2,0),u.current=le;let st=null,Tt=null,nt=null,Wt=()=>{nt&&(ut.remove(nt.holder),nt.instance.dispose(),nt=null)},B=(re,Ge,at=680)=>{st={startAt:performance.now(),duration:He?1:at,fromPos:lt.position.clone(),toPos:re.clone(),fromTarget:le.target.clone(),toTarget:Ge.clone()}},Xt=()=>{if(!T.current&&!nt)return;T.current=null,G(null),te(!1),nt&&(nt.opening=!1,nt.startAt=performance.now(),nt.fromT=nt.t,nt.duration=560);let re=Tt?.pos||K,Ge=Tt?.target||new F(0,2,0);B(re,Ge,620),le.minDistance=26,le.maxDistance=400,le.minPolarAngle=Math.PI*.24,le.maxPolarAngle=Math.PI*.65,le.autoRotate=!He&&k.current};g.current=Xt,E.current=()=>{T.current?Xt():(Tt=null,B(K,new F(0,2,0),600))};let _t=0,St=re=>{if(!re)return;let Ge=++_t;T.current||(Tt={pos:lt.position.clone(),target:le.target.clone()}),T.current=re.id,G(re),Wt();let at=G0({rawText:"",node:re,darkMode:w,palette:oe}),vt=new Qt;vt.position.set(re.x,re.y,re.z),vt.scale.setScalar(.01),vt.add(at.group),ut.add(vt),nt={nodeId:re.id,holder:vt,instance:at,opening:!0,startAt:performance.now(),fromT:0,duration:680,t:0};let N=new F(re.x,re.y,re.z),Ne=lt.position.clone().sub(le.target);Ne.lengthSq()<.01&&Ne.set(.2,.28,1),Ne.normalize(),Ne.y=Math.max(.14,Math.min(.42,Ne.y)),Ne.normalize();let ze=N.clone().addScaledVector(Ne,66);B(ze,N,680),le.minDistance=38,le.maxDistance=150,le.minPolarAngle=Math.PI*.26,le.maxPolarAngle=Math.PI*.68,le.autoRotate=!1,re.isMarkdown&&(te(!0),ot("memory:read",{bodyId:f.current||void 0,path:re.path}).then(ct=>{Ge!==_t||!nt||nt.nodeId!==re.id||ct?.raw&&nt.instance.updateText(ct.raw)}).catch(()=>{}).finally(()=>{Ge===_t&&te(!1)}))},be=new Qt,Lt=new Vt({color:oe.orbitColor,transparent:!0,opacity:oe.orbitOpacity});for(let re of[22,52,80]){let Ge=[];for(let at=0;at<=96;at+=1){let vt=at/96*Math.PI*2;Ge.push(new F(Math.cos(vt)*re,0,Math.sin(vt)*re))}be.add(new wn(new At().setFromPoints(Ge),Lt))}let Xe=new Vt({color:oe.orbitColor,transparent:!0,opacity:oe.orbitOpacity*.6});be.add(new Ei(new At().setFromPoints([new F(-88,0,0),new F(88,0,0),new F(0,0,-88),new F(0,0,88)]),Xe)),ut.add(be);let Je=160,C=new Float32Array(Je*3);for(let re=0;re<Je;re+=1){let Ge=Xi(`du-${re}`),at=Xi(`dv-${re}`),vt=Xi(`dw-${re}`),N=Ge*Math.PI*2,Ne=Math.acos(2*at-1),ze=60+vt*130;C[re*3]=ze*Math.sin(Ne)*Math.cos(N),C[re*3+1]=ze*Math.cos(Ne)*.6,C[re*3+2]=ze*Math.sin(Ne)*Math.sin(N)}let S=new At;S.setAttribute("position",new bn(C,3));let Y=new ms({color:oe.dustColor,size:1.1,transparent:!0,opacity:oe.dustOpacity,depthWrite:!1}),ce=new Zs(S,Y);ut.add(ce);let ne=new er(1,36),ge=new sr(1,0),_e=new nr(ge),J=[],j=new Map;for(let re of Le.nodes){let Ge=new Qt;Ge.position.set(re.x,re.y,re.z);let at=re.tier==="core",vt=re.tier==="skill",N=new Qt;Ge.add(N);let Ne=new ci({color:at?oe.coreFill:vt?oe.skillFill:oe.extFill,transparent:!0,opacity:1,side:Tn}),ze=new dn(ne,Ne);ze.scale.setScalar(re.radius),ze.userData={nodeId:re.id,node:re},N.add(ze),J.push(ze);let ct=null;if(at||vt){ct=new ci({color:at?oe.accentColor:oe.skillDot,transparent:!0,opacity:.95,side:Tn});let L=new dn(ne,ct);L.scale.setScalar(Math.max(.55,re.radius*.28)),L.position.z=.05,N.add(L)}let Rn=new Vt({color:at?oe.coreStroke:vt?oe.skillStroke:oe.extStroke,transparent:!0,opacity:at?.85:.58});N.add(Ts(re.radius*1.03,44,Rn).line);let Pn=new Vt({color:oe.accentColor,transparent:!0,opacity:0});N.add(Ts(re.radius*1.24,48,Pn).line),N.add(Ts(re.radius*1.4,48,Pn).line);let gn=new Vt({color:oe.accentColor,transparent:!0,opacity:0});N.add(X0(re.radius,gn).line);let De=new Vt({color:oe.accentColor,transparent:!0,opacity:0}),Ve=Ts(re.radius*1.15,48,De);Ve.line.visible=!1,N.add(Ve.line);let M=null;if(at){M=new Qt;let L=new Vt({color:oe.coreStroke,transparent:!0,opacity:.36}),H=Ts(re.radius*1.52,56,L);H.line.rotation.x=Math.PI*.36;let z=Ts(re.radius*1.52,56,L);if(z.line.rotation.y=Math.PI*.34,z.line.rotation.x=-Math.PI*.2,M.add(H.line,z.line),re.limit&&re.limit>0){let W=Math.max(.06,Math.min(1,re.limitUsageRatio||0)),de=re.radius*1.78,Pe=[],fe=Math.max(8,Math.round(48*W));for(let tt=0;tt<=fe;tt+=1){let Ie=tt/fe*Math.PI*2*W;Pe.push(new F(Math.cos(Ie)*de,Math.sin(Ie)*de,0))}let Se=re.overLimit?oe.capOver:W>=.85?oe.capWarn:oe.capOk,Ue=new Vt({color:Se,transparent:!0,opacity:.88}),$e=new wn(new At().setFromPoints(Pe),Ue);$e.rotation.x=Math.PI*.42,M.add($e)}Ge.add(M)}else if(vt){M=new Qt;let L=new Vt({color:oe.skillStroke,transparent:!0,opacity:.65}),H=new Ei(_e,L);H.scale.setScalar(re.radius*1.45),M.add(H),Ge.add(M)}ut.add(Ge),j.set(re.id,{node:re,group:Ge,billboard:N,discMesh:ze,fillMat:Ne,accentDotMat:ct,strokeMat:Rn,hlRingMat:Pn,bracketMat:gn,waveRing:Ve.line,waveMat:De,armillaryGroup:M,phase:Xi(re.path)*Math.PI*2})}let ue=[],D=new Map,ee=44,$=10;for(let re of Z){let Ge=Le.byId.get(re.source),at=Le.byId.get(re.target);if(!Ge||!at)continue;D.has(re.source)||D.set(re.source,new Set),D.has(re.target)||D.set(re.target,new Set),D.get(re.source).add(re.target),D.get(re.target).add(re.source);let vt=new F(Ge.x,Ge.y,Ge.z),N=new F(at.x,at.y,at.z),Ne=new F().addVectors(vt,N).multiplyScalar(.5),ze=vt.distanceTo(N);Ne.y+=Math.min(14,ze*.12);let ct=new ir(vt,Ne,N),Rn=ct.getPoints(ee),Pn=new At().setFromPoints(Rn),gn=re.kind==="index",De=gn?new or({color:oe.edgeBase,transparent:!0,opacity:oe.edgeBaseOpacity*.85,dashSize:1.8,gapSize:1.6}):new Vt({color:oe.edgeBase,transparent:!0,opacity:oe.edgeBaseOpacity}),Ve=new wn(Pn,De);gn&&Ve.computeLineDistances(),ut.add(Ve);let M=new Float32Array($*3),L=new At;L.setAttribute("position",new bn(M,3));let H=new Vt({color:w?14412542:1920728,transparent:!0,opacity:0}),z=new wn(L,H);z.visible=!1,ut.add(z),ue.push({edge:re,sourcePath:Ge.path,targetPath:at.path,curve:ct,line:Ve,mat:De,pulseLine:z,pulseGeo:L,pulseMat:H,speed:.34+Xi(`${re.source}-${re.target}`)*.14,offset:Xi(`${re.target}-${re.source}`)})}let xe=p.current,me=[];if(xe){xe.innerHTML="";for(let re of Le.groupClusters){let Ge=document.createElement("div");Ge.className="plm-vf-box",Ge.innerHTML=`
          <span class="plm-vf-corner tl"></span>
          <span class="plm-vf-corner tr"></span>
          <span class="plm-vf-corner bl"></span>
          <span class="plm-vf-corner br"></span>
          <span class="plm-vf-head"><span class="plm-vf-code">${re.code}</span><span>${re.title}</span></span>
          <span class="plm-vf-count">${String(re.count).padStart(2,"0")}</span>
        `,xe.appendChild(Ge),me.push({cluster:re,el:Ge,smooth:null})}}let ve=h.current,Fe=new Map;if(ve){ve.innerHTML="";for(let re of Le.nodes){let Ge=document.createElement("div");Ge.className=`plm-3d-label ${re.tier==="core"?"is-core":""}`,Ge.textContent=re.label.length>16?`${re.label.slice(0,14)}\u2026`:re.label,ve.appendChild(Ge),Fe.set(re.id,Ge)}}let Qe=new hr,he=new Ze(-99,-99),Be=null,et=!1,we=re=>{let Ge=Ae.domElement.getBoundingClientRect();he.x=(re.clientX-Ge.left)/Math.max(1,Ge.width)*2-1,he.y=-((re.clientY-Ge.top)/Math.max(1,Ge.height))*2+1},ft=re=>{Be={x:re.clientX,y:re.clientY},et=!0,st=null,le.autoRotate=!1},Dt=re=>{if(we(re),et)return;Qe.setFromCamera(he,lt);let at=Qe.intersectObjects(J,!1)[0]?.object?.userData?.node||null,vt=at?at.id:null;vt!==y.current&&(y.current=vt,U(at),Ae.domElement.style.cursor=at?"pointer":"grab",T.current||(le.autoRotate=!He&&k.current&&!at))},pn=re=>{if(et=!1,!Be)return;let Ge=Math.hypot(re.clientX-Be.x,re.clientY-Be.y);if(Be=null,Ge<5){we(re),Qe.setFromCamera(he,lt);let vt=Qe.intersectObjects(J,!1)[0]?.object?.userData?.node||null;vt?T.current!==vt.id&&St(vt):T.current&&Xt()}!y.current&&!T.current&&(le.autoRotate=!He&&k.current)},mi=()=>{et=!1,y.current=null,U(null),T.current||(le.autoRotate=!He&&k.current)};Ae.domElement.addEventListener("pointerdown",ft),Ae.domElement.addEventListener("pointermove",Dt),Ae.domElement.addEventListener("pointerup",pn),Ae.domElement.addEventListener("pointerleave",mi);let Kn=new ResizeObserver(()=>{if(!ye)return;let re=Math.max(200,ye.clientWidth),Ge=Math.max(200,ye.clientHeight);lt.aspect=re/Ge,lt.updateProjectionMatrix(),Ae.setSize(re,Ge)});Kn.observe(ye);let wt=new F,Pt=new F,zt=new dr,Ht=0,Cn=()=>{Ht=requestAnimationFrame(Cn);let re=performance.now(),Ge=zt.getElapsedTime();if(st){let De=(re-st.startAt)/st.duration,Ve=z0(De);lt.position.lerpVectors(st.fromPos,st.toPos,Ve),le.target.lerpVectors(st.fromTarget,st.toTarget,Ve),De>=1&&(st=null)}if(le.update(),d.current){let De=Math.round((le.getAzimuthalAngle()*180/Math.PI+360)%360),Ve=Math.round(le.getPolarAngle()*180/Math.PI);d.current.textContent=`AZ ${String(De).padStart(3,"0")}\xB0 \xB7 EL ${String(Ve).padStart(2,"0")}\xB0`}if(nt){let De=Math.min(1,(re-nt.startAt)/nt.duration),Ve=ac(De),M=nt.opening?nt.fromT+(1-nt.fromT)*Ve:nt.fromT*(1-Ve);nt.t=M;let L=Math.max(.01,ac(Math.min(1,M/.6)));nt.holder.scale.setScalar(L),He||(nt.instance.cageGroup.rotation.y=Ge*.036);for(let H of nt.instance.rotatingBands){let z=Math.max(0,Math.min(1,(M-H.cfg.delay)/(1-H.cfg.delay)));H.mat.opacity=ac(z)*H.cfg.targetOp,He||(H.mesh.rotation.y=Ge*H.cfg.speed)}!nt.opening&&De>=1&&Wt()}He||(ce.rotation.y=Ge*.007);let at=T.current,N=y.current||at,Ne=N?D.get(N):null,ze=b.current,ct=m.current,Rn=Ae.domElement.clientWidth,Pn=Ae.domElement.clientHeight;be.visible=!(nt&&nt.t>.35);let gn=new Map;for(let[De,Ve]of j.entries()){Ve.billboard.quaternion.copy(lt.quaternion),Ve.armillaryGroup&&!He&&(Ve.armillaryGroup.rotation.y=Ge*.2+Ve.phase);let M=!!(nt&&nt.nodeId===De),L=M?Math.max(0,1-nt.t*3.2):1,H=N===De,z=!!(Ne&&Ne.has(De)),W=!!(N&&!H&&!z),de=ct.has(Ve.node.path),Pe=ze.has(Ve.node.path);Ve.group.visible=L>.02;let fe=Ve.node.tier==="core",Se=Ve.node.tier==="skill";fe?Ve.fillMat.color.setHex(W?oe.coreFillDim:oe.coreFill):Se?Ve.fillMat.color.setHex(oe.skillFill):Ve.fillMat.color.setHex(H||z||de?oe.extFillLit:oe.extFill);let $e=(at?z?.62:.06:W?.22:1)*L;if(Ve.fillMat.opacity+=($e-Ve.fillMat.opacity)*.18,Ve.accentDotMat&&(Ve.accentDotMat.opacity=$e*.95),Ve.strokeMat.opacity=(W?.12:H||z?.92:.6)*L,Ve.hlRingMat.opacity=(H||de?.92:z?.32:0)*L,Ve.bracketMat.opacity=(H||de?.85:0)*L,(Pe||de)&&!at&&!He){Ve.waveRing.visible=!0;let Ie=(Ge*(de?.58:.4)+Ve.phase*.2)%1;Ve.waveRing.scale.setScalar(1+Ie*1.45),Ve.waveMat.opacity=(1-Ie)*(de?.7:.42)}else Ve.waveRing.visible=!1;if(wt.copy(Ve.group.position),wt.project(lt),wt.z>=-1&&wt.z<=1){let Ie=(wt.x*.5+.5)*Rn,je=(-wt.y*.5+.5)*Pn;gn.set(De,{sx:Ie,sy:je,rPx:Math.max(10,Ve.node.radius*5.2)})}let tt=Fe.get(De);if(tt)if(!(!M&&(H||z||de||!N&&(fe||Pe||Le.nodes.length<=10)))||W||!gn.has(De))tt.style.opacity="0";else{wt.copy(Ve.group.position),wt.y-=Ve.node.radius+1.85,wt.project(lt);let je=(wt.x*.5+.5)*Rn,kt=(-wt.y*.5+.5)*Pn;tt.style.transform=`translate3d(${je.toFixed(1)}px, ${kt.toFixed(1)}px, 0) translate(-50%, 0)`,tt.style.opacity=H||z||de?"1":"0.82",tt.classList.toggle("is-active",H||de)}}for(let De of me){if(at){De.el.style.opacity="0";continue}let Ve=1/0,M=-1/0,L=1/0,H=-1/0,z=0;for(let Ie of De.cluster.nodeIds){let je=gn.get(Ie);je&&(z+=1,Ve=Math.min(Ve,je.sx-je.rPx),M=Math.max(M,je.sx+je.rPx),L=Math.min(L,je.sy-je.rPx),H=Math.max(H,je.sy+je.rPx))}if(z===0){De.el.style.opacity="0";continue}let W=De.cluster.count===1?20:18,de=22,Pe=18,fe=Ve-W,Se=L-de,Ue=Math.max(72,M-Ve+W*2),$e=Math.max(58,H-L+de+Pe);De.smooth?(De.smooth.x+=(fe-De.smooth.x)*.24,De.smooth.y+=(Se-De.smooth.y)*.24,De.smooth.w+=(Ue-De.smooth.w)*.24,De.smooth.h+=($e-De.smooth.h)*.24):De.smooth={x:fe,y:Se,w:Ue,h:$e};let tt=!!(N&&De.cluster.nodeIds.includes(N));De.el.style.transform=`translate3d(${De.smooth.x.toFixed(1)}px, ${De.smooth.y.toFixed(1)}px, 0)`,De.el.style.width=`${De.smooth.w.toFixed(1)}px`,De.el.style.height=`${De.smooth.h.toFixed(1)}px`,De.el.style.opacity=N?tt?"0.96":"0.24":"0.78",De.el.classList.toggle("is-active",tt)}for(let De of ue){let Ve=!!(N&&(De.edge.source===N||De.edge.target===N)),M=!!(N&&!Ve),L=ze.has(De.sourcePath)||ze.has(De.targetPath),H=(Ve||L)&&!He;if(Ve?(De.mat.color.setHex(oe.accentColor),De.mat.opacity=at?.52:oe.edgeActiveOpacity):L&&!M&&!at?(De.mat.color.setHex(oe.accentColor),De.mat.opacity=.58):(De.mat.color.setHex(oe.edgeBase),De.mat.opacity=at?.035:M?oe.edgeDimOpacity:oe.edgeBaseOpacity),H){De.pulseLine.visible=!0;let z=(Ge*De.speed+De.offset)%1,W=.16,de=De.pulseGeo.attributes.position;for(let fe=0;fe<$;fe+=1){let Se=Math.max(0,Math.min(1,z-fe/($-1)*W));De.curve.getPoint(Se,Pt),de.setXYZ(fe,Pt.x,Pt.y,Pt.z)}de.needsUpdate=!0;let Pe=Math.sin(z*Math.PI);De.pulseMat.opacity=Pe*(Ve?.96:.68)}else De.pulseLine.visible=!1}Ae.render(ut,lt)};return Cn(),()=>{cancelAnimationFrame(Ht),Kn.disconnect(),Wt(),Ae.domElement.removeEventListener("pointerdown",ft),Ae.domElement.removeEventListener("pointermove",Dt),Ae.domElement.removeEventListener("pointerup",pn),Ae.domElement.removeEventListener("pointerleave",mi),le.dispose(),ut.traverse(re=>{re.geometry&&re.geometry.dispose(),re.material&&(Array.isArray(re.material)?re.material.forEach(Ge=>Ge.dispose()):re.material.dispose())}),ne.dispose(),ge.dispose(),_e.dispose(),Ae.dispose()}},[ie,w]);let Oe=ye=>{let He=v.current,oe=u.current;if(!He||!oe)return;let Ae=He.position.clone().sub(oe.target),ut=Math.max(R?38:26,Math.min(R?150:400,Ae.length()*ye));Ae.setLength(ut),He.position.copy(oe.target).add(Ae)};if(q)return null;let pe=a==="recall"?"\u5BF9\u8BDD\u8C03\u7528":a==="search"?"\u68C0\u7D22\u547D\u4E2D":a==="write"?"\u6C89\u6DC0\u5199\u5165":a==="read"?"\u8BFB\u53D6\u8BB0\u5FC6":"";return(0,Ee.jsxs)("div",{className:`plm-space3d-wrap ${w?"is-dark":"is-light"}`,children:[(0,Ee.jsx)("div",{ref:l,className:"plm-space3d-canvas"}),(0,Ee.jsx)("div",{ref:p,className:"plm-3d-label-layer","aria-hidden":"true"}),(0,Ee.jsx)("div",{ref:h,className:"plm-3d-label-layer","aria-hidden":"true"}),(0,Ee.jsx)("span",{className:"plm-reg-mark is-tl","aria-hidden":"true",children:"+"}),(0,Ee.jsx)("span",{className:"plm-reg-mark is-tr","aria-hidden":"true",children:"+"}),(0,Ee.jsx)("span",{className:"plm-reg-mark is-bl","aria-hidden":"true",children:"+"}),(0,Ee.jsx)("span",{className:"plm-reg-mark is-br","aria-hidden":"true",children:"+"}),(0,Ee.jsxs)("div",{className:"plm-arch-hud",children:[(0,Ee.jsx)("span",{className:"plm-arch-hud-dot"}),(0,Ee.jsx)("span",{className:"plm-arch-hud-tag",children:R?`\u5B57\u7B26\u661F\u7403 \xB7 ${R.label}`:"\u7A7A\u95F4\u661F\u56FE"}),(0,Ee.jsx)("span",{children:"\xB7"}),(0,Ee.jsxs)("span",{children:["\u6838\u5FC3 ",se.core]}),(0,Ee.jsxs)("span",{children:["\u5916\u90E8 ",se.ext]}),(0,Ee.jsxs)("span",{children:["\u5173\u8054 ",se.edges]}),(0,Ee.jsxs)("span",{children:["\u4E8B\u5B9E ",n]}),r.length>0&&pe&&!R&&(0,Ee.jsxs)(Ee.Fragment,{children:[(0,Ee.jsx)("span",{children:"\xB7"}),(0,Ee.jsxs)("span",{style:{color:"var(--plm-primary)"},children:[pe," ",r.length]})]})]}),(0,Ee.jsx)("div",{ref:d,className:"plm-angle-hud","aria-hidden":"true",children:"AZ 000\xB0 \xB7 EL 70\xB0"}),X&&!R&&(0,Ee.jsxs)("div",{className:"plm-tooltip",children:[(0,Ee.jsx)("div",{style:{fontWeight:600,fontFamily:"var(--plm-mono)",fontSize:12},children:X.path}),X.description&&(0,Ee.jsx)("div",{style:{color:"var(--plm-fg-2)",marginTop:3},children:X.description}),(0,Ee.jsxs)("div",{style:{color:"var(--plm-fg-3)",marginTop:5,fontSize:11,fontVariantNumeric:"tabular-nums"},children:[X.tier==="core"?"\u6838\u5FC3\u8BB0\u5FC6":X.tier==="skill"?"\u6280\u80FD\u6A21\u5757":"\u5916\u90E8\u8BB0\u5FC6"," \xB7 ",X.bodyChars??X.chars," \u5B57",X.limit?` / ${X.limit} (${Math.round((X.limitUsageRatio||0)*100)}%)`:""]}),(0,Ee.jsx)("div",{style:{color:"var(--plm-fg-2)",marginTop:4,fontSize:10.5},children:"\u70B9\u51FB\u63A8\u8FD1\u5C55\u5F00\u5B57\u7B26\u661F\u7403 \u2192"})]}),R?(0,Ee.jsxs)("div",{className:"plm-planet-bar",children:[(0,Ee.jsxs)("div",{style:{minWidth:0},children:[(0,Ee.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:8},children:[(0,Ee.jsx)("span",{style:{fontFamily:"var(--plm-mono)",fontSize:12.5,fontWeight:600},children:R.path}),V&&(0,Ee.jsx)("span",{style:{fontSize:11,color:"var(--plm-fg-3)"},children:"\u8F7D\u5165\u5168\u6587\u2026"})]}),(0,Ee.jsxs)("div",{style:{fontSize:11.2,color:"var(--plm-fg-3)",marginTop:2,fontVariantNumeric:"tabular-nums"},children:[R.bodyChars??R.chars," \u5B57 \xB7 ",Te," \u7BC7\u5173\u8054\u8BB0\u5FC6 \xB7 \u62D6\u62FD 360\xB0 \u73AF\u89C6"]})]}),(0,Ee.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:6,flexShrink:0},children:[R.isMarkdown&&(0,Ee.jsx)("button",{type:"button",className:"plm-btn plm-btn-primary plm-btn-sm",onClick:()=>_.current?.(R.path),children:"\u9605\u8BFB\u5168\u6587"}),(0,Ee.jsx)("button",{type:"button",className:"plm-btn plm-btn-subtle plm-btn-sm",onClick:()=>g.current?.(),children:"\u8FD4\u56DE\u661F\u56FE (Esc)"})]})]}):(0,Ee.jsxs)("div",{className:"plm-legend-glass",children:[(0,Ee.jsxs)("div",{className:"plm-legend-col",children:[(0,Ee.jsx)("span",{className:"plm-legend-head",children:"\u8282\u70B9"}),(0,Ee.jsxs)("span",{className:"plm-legend-item",children:[(0,Ee.jsxs)("svg",{width:"14",height:"14",viewBox:"0 0 14 14",children:[(0,Ee.jsx)("circle",{cx:"7",cy:"7",r:"4.6",fill:"var(--plm-fg)"}),(0,Ee.jsx)("circle",{cx:"7",cy:"7",r:"1.5",fill:"var(--plm-primary)"})]}),"\u6838\u5FC3"]}),(0,Ee.jsxs)("span",{className:"plm-legend-item",children:[(0,Ee.jsx)("svg",{width:"14",height:"14",viewBox:"0 0 14 14",children:(0,Ee.jsx)("circle",{cx:"7",cy:"7",r:"4.2",fill:"var(--plm-fg-3)"})}),"\u5916\u90E8"]}),(0,Ee.jsxs)("span",{className:"plm-legend-item",children:[(0,Ee.jsxs)("svg",{width:"14",height:"14",viewBox:"0 0 14 14",children:[(0,Ee.jsx)("polygon",{points:"7,2 12,7 7,12 2,7",fill:"none",stroke:"var(--plm-fg-2)",strokeWidth:"1.1"}),(0,Ee.jsx)("circle",{cx:"7",cy:"7",r:"1.4",fill:"var(--plm-node-skill)"})]}),"\u6280\u80FD"]})]}),(0,Ee.jsxs)("div",{className:"plm-legend-col",children:[(0,Ee.jsx)("span",{className:"plm-legend-head",children:"\u6587\u4EF6\u957F\u5EA6"}),(0,Ee.jsxs)("span",{className:"plm-legend-item",children:[(0,Ee.jsx)("svg",{width:"16",height:"16",viewBox:"0 0 16 16",children:(0,Ee.jsx)("circle",{cx:"8",cy:"8",r:"6.4",fill:"var(--plm-fg-3)",opacity:"0.78"})}),"10k"]}),(0,Ee.jsxs)("span",{className:"plm-legend-item",children:[(0,Ee.jsx)("svg",{width:"16",height:"14",viewBox:"0 0 16 14",children:(0,Ee.jsx)("circle",{cx:"8",cy:"7",r:"4.6",fill:"var(--plm-fg-3)",opacity:"0.78"})}),"5k"]}),(0,Ee.jsxs)("span",{className:"plm-legend-item",children:[(0,Ee.jsx)("svg",{width:"16",height:"12",viewBox:"0 0 16 12",children:(0,Ee.jsx)("circle",{cx:"8",cy:"6",r:"3.0",fill:"var(--plm-fg-3)",opacity:"0.78"})}),"0k"]})]}),(0,Ee.jsxs)("div",{className:"plm-legend-col",children:[(0,Ee.jsx)("span",{className:"plm-legend-head",children:"\u89C6\u56FE"}),(0,Ee.jsxs)("span",{className:"plm-legend-item",children:[(0,Ee.jsx)("svg",{width:"18",height:"10",viewBox:"0 0 18 10",children:(0,Ee.jsx)("line",{x1:"1",y1:"5",x2:"17",y2:"5",stroke:"var(--plm-primary)",strokeWidth:"1.2"})}),"\u5173\u8054"]}),(0,Ee.jsxs)("span",{className:"plm-legend-item",children:[(0,Ee.jsx)("svg",{width:"18",height:"10",viewBox:"0 0 18 10",children:(0,Ee.jsx)("line",{x1:"1",y1:"5",x2:"17",y2:"5",stroke:"var(--plm-fg-3)",strokeWidth:"1.1",strokeDasharray:"3 2.5"})}),"\u7D22\u5F15"]}),(0,Ee.jsxs)("span",{className:"plm-legend-item",children:[(0,Ee.jsx)("svg",{width:"18",height:"12",viewBox:"0 0 18 12",children:(0,Ee.jsx)("path",{d:"M2 5V2h3M13 2h3v3M16 7v3h-3M5 10H2V7",fill:"none",stroke:"var(--plm-fg-2)",strokeWidth:"1.1"})}),"\u8BC6\u522B\u6846"]})]})]}),(0,Ee.jsxs)("div",{className:"plm-zoom-stack",children:[(0,Ee.jsx)("button",{type:"button",className:"plm-zoom-btn is-mode",onClick:()=>A.current?.(),title:"\u5207\u6362\u4E3A 2D \u5E73\u9762\u84DD\u56FE\u89C6\u56FE",children:"3D"}),!R&&(0,Ee.jsx)("button",{type:"button",className:"plm-zoom-btn",style:{fontSize:11,color:I?"var(--plm-fg)":"var(--plm-fg-3)"},onClick:()=>O(ye=>!ye),title:I?"\u6682\u505C\u7F13\u6162\u81EA\u8F6C":"\u5F00\u542F\u7F13\u6162\u81EA\u8F6C",children:I?"\u23F8":"\u25B6"}),(0,Ee.jsx)("button",{type:"button",className:"plm-zoom-btn",onClick:()=>Oe(.82),title:"\u62C9\u8FD1",children:"+"}),(0,Ee.jsx)("button",{type:"button",className:"plm-zoom-btn",onClick:()=>Oe(1.22),title:"\u62C9\u8FDC",children:"\u2212"}),(0,Ee.jsx)("button",{type:"button",className:"plm-zoom-btn",onClick:()=>E.current?.(),title:R?"\u8FD4\u56DE\u661F\u56FE":"\u91CD\u7F6E\u89C6\u89D2",children:"\u2316"})]})]})}var x=require("react/jsx-runtime"),Md=["ASSETS","ARCHIVE","PROJECTS","REFERENCE","HUMAN","PERSONA","MEMORY","SYSTEM","CORE","SKILLS"],Y0=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],Sd=48;function q0(i=0){let e=Math.max(0,Number(i)||0);return e>=1e4?17.5:e>=5e3?13.5:e>=2e3?11:8.5}function $0(i){return i==="core"?"url(#plm-grad-core)":i==="skill"?"url(#plm-grad-skill)":"url(#plm-grad-ext)"}function Z0(i){return i==="core"?"var(--plm-primary)":i==="skill"?"var(--plm-node-skill)":"var(--plm-node-ext)"}function Jn(i,e,t,n,s){if(!s)return{x:i,y:e};let r=i-n.x,a=e-n.y,o=-13*Math.PI/180,c=Math.cos(o),l=Math.sin(o),h=r*c-a*l,p=(r*l+a*c)*.74;return{x:n.x+h,y:n.y+p-t}}function J0(i=[],e=new Map,t=!0){let n=new Map;for(let b of i){let m=b.group||"OTHER";n.has(m)||n.set(m,[]),n.get(m).push(b)}let s=[...n.keys()].sort((b,m)=>{let w=Md.indexOf(b),P=Md.indexOf(m);return w>=0&&P>=0?w-P:w>=0?-1:P>=0?1:b.localeCompare(m)}),r={ASSETS:{cx:160,cy:70},ARCHIVE:{cx:210,cy:170},PROJECTS:{cx:115,cy:365},REFERENCE:{cx:315,cy:405},HUMAN:{cx:235,cy:565},MEMORY:{cx:470,cy:325},PERSONA:{cx:500,cy:175},SYSTEM:{cx:390,cy:230},CORE:{cx:340,cy:130},SKILLS:{cx:520,cy:485}},a=[],o=[],c=0;for(let b of s){let m=n.get(b),w=r[b]||{cx:540+c%2*165,cy:170+Math.floor(c++/2)*190},P=m.length,I=P===1?1:P<=4?2:3,O=P<=2?84:78,k=P<=2?74:70,X=Math.ceil(P/I),U=Math.max(1,I-1)*O,R=Math.max(1,X-1)*k,G=1/0,V=-1/0,te=1/0,q=-1/0,Q=!0;m.forEach((ie,Re)=>{let Le=Re%I,Z=Math.floor(Re/I),se=P>2&&Z%2===1?14:0,Te=w.cx-U/2+Le*O+se,Oe=w.cy-R/2+Z*k,pe=q0(ie.chars),ye=e.get(ie.path);ie.tier!=="core"&&(Q=!1),a.push({...ie,rawX:Te,rawY:Oe,z:ie.tier==="core"?Sd:0,r:pe,limit:ye?.limit||null,bodyChars:ye?.bodyChars??ie.chars,limitUsageRatio:ye?.limitUsageRatio??0,overLimit:!!ye?.overLimit}),G=Math.min(G,Te-pe-30),V=Math.max(V,Te+pe+30),te=Math.min(te,Oe-pe-26),q=Math.max(q,Oe+pe+34)}),o.push({name:b,isCoreGroup:Q,z:Q?Sd:0,minX:G,maxX:V,minY:te,maxY:q})}let l=1/0,h=-1/0,p=1/0,d=-1/0;for(let b of o)l=Math.min(l,b.minX),h=Math.max(h,b.maxX),p=Math.min(p,b.minY),d=Math.max(d,b.maxY);let u=Number.isFinite(l)?{x:(l+h)/2,y:(p+d)/2}:{x:300,y:260},v=new Map,E=1/0,g=1/0,f=-1/0,_=-1/0,A=(b,m=0)=>{E=Math.min(E,b.x-m),f=Math.max(f,b.x+m),g=Math.min(g,b.y-m),_=Math.max(_,b.y+m)},y=o.map(b=>{let m=[Jn(b.minX,b.minY,b.z,u,t),Jn(b.maxX,b.minY,b.z,u,t),Jn(b.maxX,b.maxY,b.z,u,t),Jn(b.minX,b.maxY,b.z,u,t)],w=[Jn(b.minX,b.minY,0,u,t),Jn(b.maxX,b.minY,0,u,t),Jn(b.maxX,b.maxY,0,u,t),Jn(b.minX,b.maxY,0,u,t)];return m.forEach(P=>A(P,16)),w.forEach(P=>A(P,12)),{...b,corners:m,groundCorners:w,points:m.map(P=>`${P.x.toFixed(1)},${P.y.toFixed(1)}`).join(" "),groundPoints:w.map(P=>`${P.x.toFixed(1)},${P.y.toFixed(1)}`).join(" "),labelPos:{x:m[0].x+2,y:m[0].y-9}}});for(let b of a){let m=Jn(b.rawX,b.rawY,b.z,u,t),w=Jn(b.rawX,b.rawY,0,u,t);A(m,b.r+24),A(w,b.r+12),v.set(b.id,{...b,x:m.x,y:m.y,gx:w.x,gy:w.y})}Number.isFinite(E)||(E=0,g=0,f=560,_=440);let T=54;return{nodeMap:v,boxes:y,bounds:{x:E-T,y:g-T,w:Math.max(400,f-E+T*2),h:Math.max(340,_-g+T*2)}}}function K0({graph:i,files:e=[],factsCount:t=0,highlightedPaths:n=[],onOpenFile:s,onSwitchTo3D:r}){let[a,o]=(0,Me.useState)("flat"),[c,l]=(0,Me.useState)(1),[h,p]=(0,Me.useState)({x:0,y:0}),[d,u]=(0,Me.useState)({rx:0,ry:0}),[v,E]=(0,Me.useState)(null),g=(0,Me.useRef)(null),f=(0,Me.useRef)(null),_=a==="spatial",A=(0,Me.useMemo)(()=>{let R=new Map;for(let G of e)R.set(G.path,G);return R},[e]),y=(0,Me.useMemo)(()=>new Set(n||[]),[n]),T=(0,Me.useMemo)(()=>J0(i?.nodes||[],A,_),[i,A,_]),b=i?.edges||[],m=(0,Me.useMemo)(()=>{let R=[...T.nodeMap.values()],G=R.filter(q=>q.tier==="core"),V=R.filter(q=>q.tier!=="core"),te=R.filter(q=>y.has(q.path)).length;return{core:G.length,ext:V.length,edges:b.length,touched:te}},[T.nodeMap,b,y]),w=(0,Me.useMemo)(()=>{if(!v)return null;let R=new Set([v]);for(let G of b)G.source===v&&R.add(G.target),G.target===v&&R.add(G.source);return R},[v,b]),P=v?T.nodeMap.get(v):null,I=(0,Me.useMemo)(()=>{let R=T.bounds,G=R.w/c,V=R.h/c,te=R.x+R.w/2-h.x,q=R.y+R.h/2-h.y;return`${te-G/2} ${q-V/2} ${G} ${V}`},[T.bounds,c,h]),O=(0,Me.useMemo)(()=>T.boxes.filter(R=>!R.isCoreGroup),[T.boxes]),k=(0,Me.useMemo)(()=>T.boxes.filter(R=>R.isCoreGroup),[T.boxes]),X=(0,Me.useMemo)(()=>[...T.nodeMap.values()].sort((R,G)=>R.z-G.z||R.y-G.y),[T.nodeMap]);return(0,x.jsxs)("div",{ref:f,className:"plm-graph-wrap",onMouseMove:R=>{if(!_||g.current||!f.current)return;let G=f.current.getBoundingClientRect(),V=(R.clientX-G.left)/Math.max(1,G.width)-.5,te=(R.clientY-G.top)/Math.max(1,G.height)-.5;u({rx:Number((-te*4.2).toFixed(2)),ry:Number((V*5.2).toFixed(2))})},onMouseLeave:()=>u({rx:0,ry:0}),children:[(0,x.jsxs)("div",{className:"plm-arch-hud",children:[(0,x.jsx)("span",{className:"plm-arch-hud-dot"}),(0,x.jsx)("span",{className:"plm-arch-hud-tag",children:_?"2.5D \u53E0\u4E66\u7A7A\u95F4":"2D \u5E73\u9762\u84DD\u56FE"}),(0,x.jsx)("span",{children:"\xB7"}),(0,x.jsxs)("span",{children:["\u6838\u5FC3 ",m.core]}),(0,x.jsxs)("span",{children:["\u5916\u90E8 ",m.ext]}),(0,x.jsxs)("span",{children:["\u5F15\u7528 ",m.edges]}),(0,x.jsxs)("span",{children:["\u4E8B\u5B9E ",t]}),m.touched>0&&(0,x.jsxs)(x.Fragment,{children:[(0,x.jsx)("span",{children:"\xB7"}),(0,x.jsxs)("span",{style:{color:"var(--plm-primary)"},children:["\u8054\u52A8 ",m.touched]})]})]}),(0,x.jsx)("div",{className:"plm-graph-stage",style:{transform:_?`rotateX(${d.rx}deg) rotateY(${d.ry}deg)`:"none"},children:(0,x.jsxs)("svg",{className:"plm-graph-svg",viewBox:I,preserveAspectRatio:"xMidYMid meet",onPointerDown:R=>{R.target.closest("g[data-node]")||(g.current={x:R.clientX,y:R.clientY,panX:h.x,panY:h.y},u({rx:0,ry:0}))},onPointerMove:R=>{g.current&&p({x:g.current.panX+(R.clientX-g.current.x)/c,y:g.current.panY+(R.clientY-g.current.y)/c})},onPointerUp:()=>{g.current=null},onPointerLeave:()=>{g.current=null},onWheel:R=>{R.preventDefault(),l(G=>Math.max(.45,Math.min(2.6,Number((G*(R.deltaY<0?1.12:.89)).toFixed(3)))))},children:[(0,x.jsxs)("defs",{children:[(0,x.jsxs)("radialGradient",{id:"plm-grad-core",cx:"35%",cy:"30%",r:"70%",children:[(0,x.jsx)("stop",{offset:"0%",stopColor:"var(--plm-node-core-hi)"}),(0,x.jsx)("stop",{offset:"100%",stopColor:"var(--plm-primary)"})]}),(0,x.jsxs)("radialGradient",{id:"plm-grad-ext",cx:"35%",cy:"30%",r:"70%",children:[(0,x.jsx)("stop",{offset:"0%",stopColor:"var(--plm-node-ext-hi)"}),(0,x.jsx)("stop",{offset:"100%",stopColor:"var(--plm-node-ext)"})]}),(0,x.jsxs)("radialGradient",{id:"plm-grad-skill",cx:"35%",cy:"30%",r:"70%",children:[(0,x.jsx)("stop",{offset:"0%",stopColor:"var(--plm-node-skill-hi)"}),(0,x.jsx)("stop",{offset:"100%",stopColor:"var(--plm-node-skill)"})]})]}),O.map(R=>(0,x.jsxs)("g",{children:[(0,x.jsx)("polygon",{points:R.points,fill:"var(--plm-group-tint)",stroke:"var(--plm-group-stroke)",strokeWidth:"1"}),(0,x.jsx)("text",{x:R.labelPos.x,y:R.labelPos.y,fill:"var(--plm-fg-3)",fontSize:"10.5",fontWeight:"600",letterSpacing:"0.08em",children:R.name})]},`ext-${R.name}`)),_&&k.map(R=>(0,x.jsxs)("g",{opacity:"0.55",children:[(0,x.jsx)("polygon",{points:R.groundPoints,fill:"none",stroke:"var(--plm-group-stroke)",strokeWidth:"0.9",strokeDasharray:"3 4"}),[0,1,2,3].map(G=>(0,x.jsx)("line",{x1:R.groundCorners[G].x,y1:R.groundCorners[G].y,x2:R.corners[G].x,y2:R.corners[G].y,stroke:"var(--plm-core-plate-stroke)",strokeWidth:"0.7",strokeDasharray:"2 3",opacity:"0.45"},G))]},`core-ground-${R.name}`)),k.map(R=>(0,x.jsxs)("g",{children:[(0,x.jsx)("polygon",{points:R.points,fill:_?"var(--plm-core-plate-fill)":"var(--plm-group-tint)",stroke:_?"var(--plm-core-plate-stroke)":"var(--plm-group-stroke)",strokeWidth:"1"}),(0,x.jsx)("text",{x:R.labelPos.x,y:R.labelPos.y,fill:_?"var(--plm-primary)":"var(--plm-fg-3)",fontSize:"10.5",fontWeight:"600",letterSpacing:"0.08em",opacity:_?.9:1,children:R.name})]},`core-plate-${R.name}`)),b.map((R,G)=>{let V=T.nodeMap.get(R.source),te=T.nodeMap.get(R.target);if(!V||!te)return null;let q=v&&(R.source===v||R.target===v),Q=v&&!q,ie=V.z!==te.z,Re=(V.x+te.x)/2,Le=(V.y+te.y)/2,Z=Math.hypot(te.x-V.x,te.y-V.y),se=_?Math.min(44,(ie?26:12)+Z*.06):0,Te=_?`M ${V.x.toFixed(1)} ${V.y.toFixed(1)} Q ${Re.toFixed(1)} ${(Le-se).toFixed(1)} ${te.x.toFixed(1)} ${te.y.toFixed(1)}`:`M ${V.x.toFixed(1)} ${V.y.toFixed(1)} L ${te.x.toFixed(1)} ${te.y.toFixed(1)}`;return(0,x.jsxs)("g",{children:[(0,x.jsx)("path",{d:Te,fill:"none",stroke:q?"var(--plm-primary)":"var(--plm-border-strong)",strokeWidth:q?1.7:1,strokeOpacity:Q?.1:q?.72:.42,strokeDasharray:R.kind==="index"?"3 3":void 0}),q&&(0,x.jsx)("path",{d:Te,fill:"none",stroke:"var(--plm-primary)",strokeWidth:"2.1",strokeLinecap:"round",className:"plm-edge-pulse"})]},G)}),_&&X.map(R=>{let G=w&&!w.has(R.id);return(0,x.jsxs)("g",{style:{opacity:G?.14:1,transition:"opacity 160ms ease"},children:[(0,x.jsx)("ellipse",{cx:R.gx,cy:R.gy+(R.z===0?R.r*.65:2),rx:R.r*(R.z>0?.86:.92),ry:R.r*.36,fill:"var(--plm-ground-shadow)"}),R.z>0&&(0,x.jsx)("line",{x1:R.gx,y1:R.gy,x2:R.x,y2:R.y+R.r,stroke:"var(--plm-primary)",strokeWidth:"0.9",strokeDasharray:"2 3",opacity:"0.38"})]},`shadow-${R.id}`)}),X.map(R=>{let G=v===R.id,V=y.has(R.path),te=w&&!w.has(R.id),q=R.label.length>14?`${R.label.slice(0,12)}\u2026`:R.label,Q=!!(R.limit&&R.limit>0),ie=R.r+4.5,Re=2*Math.PI*ie,Le=Math.max(.03,Math.min(1,R.limitUsageRatio||0)),Z=R.overLimit?"var(--plm-danger)":Le>=.85?"var(--plm-warning)":"var(--plm-primary)";return(0,x.jsx)("g",{"data-node":R.id,transform:`translate(${R.x.toFixed(1)}, ${R.y.toFixed(1)})`,style:{cursor:"pointer",opacity:te?.18:1,transition:"opacity 160ms ease"},onMouseEnter:()=>E(R.id),onMouseLeave:()=>E(null),onClick:()=>R.isMarkdown&&s?.(R.path),children:(0,x.jsxs)("g",{className:_&&R.tier==="core"?"plm-core-bob":void 0,children:[V&&(0,x.jsx)("circle",{r:R.r+2,fill:"none",stroke:"var(--plm-primary)",strokeWidth:"1.5",className:"plm-node-ping-ring"}),(G||V)&&(0,x.jsx)("circle",{r:R.r+(G?7:5),fill:Z0(R.tier),opacity:G?.18:.11}),Q&&(0,x.jsxs)("g",{transform:"rotate(-90)",children:[(0,x.jsx)("circle",{r:ie,fill:"none",stroke:"var(--plm-group-stroke)",strokeWidth:"1.4",opacity:"0.55"}),(0,x.jsx)("circle",{r:ie,fill:"none",stroke:Z,strokeWidth:"1.8",strokeLinecap:"round",strokeDasharray:`${(Re*Le).toFixed(1)} ${Re.toFixed(1)}`,opacity:"0.88"})]}),(0,x.jsx)("circle",{r:R.r,fill:$0(R.tier),stroke:"var(--plm-node-ring)",strokeWidth:"1.4"}),(0,x.jsx)("text",{y:R.r+(Q?17:14),textAnchor:"middle",fill:G||V?"var(--plm-fg)":"var(--plm-fg-2)",fontWeight:G||V?"600":"400",fontSize:"10",fontFamily:"var(--plm-mono)",children:q})]})},R.id)})]})}),P&&(0,x.jsxs)("div",{className:"plm-tooltip",children:[(0,x.jsx)("div",{style:{fontWeight:600,fontFamily:"var(--plm-mono)",fontSize:12},children:P.path}),P.description&&(0,x.jsx)("div",{style:{color:"var(--plm-fg-2)",marginTop:3},children:P.description}),(0,x.jsxs)("div",{style:{color:"var(--plm-fg-3)",marginTop:5,fontSize:11,fontVariantNumeric:"tabular-nums"},children:[P.tier==="core"?"\u6838\u5FC3\u5E38\u9A7B\u5C42 (Z+)":P.tier==="skill"?"\u6280\u80FD\u6A21\u5757":"\u5916\u90E8\u77E5\u8BC6\u5C42"," \xB7 ",P.bodyChars??P.chars," \u5B57",P.limit?` / ${P.limit} \u4E0A\u9650 (${Math.round((P.limitUsageRatio||0)*100)}%)`:""]})]}),(0,x.jsxs)("div",{className:"plm-legend-glass",children:[(0,x.jsxs)("div",{className:"plm-legend-col",children:[(0,x.jsx)("span",{className:"plm-legend-head",children:"\u8282\u70B9"}),(0,x.jsxs)("span",{className:"plm-legend-item",children:[(0,x.jsxs)("svg",{width:"14",height:"14",viewBox:"0 0 14 14",children:[(0,x.jsx)("circle",{cx:"7",cy:"7",r:"4.5",fill:"var(--plm-primary)"}),(0,x.jsx)("circle",{cx:"7",cy:"7",r:"6.3",fill:"none",stroke:"var(--plm-primary)",strokeWidth:"1",opacity:"0.55"})]}),"\u6838\u5FC3"]}),(0,x.jsxs)("span",{className:"plm-legend-item",children:[(0,x.jsx)("svg",{width:"14",height:"14",viewBox:"0 0 14 14",children:(0,x.jsx)("circle",{cx:"7",cy:"7",r:"4.5",fill:"var(--plm-node-ext)"})}),"\u5916\u90E8"]}),(0,x.jsxs)("span",{className:"plm-legend-item",children:[(0,x.jsx)("svg",{width:"14",height:"14",viewBox:"0 0 14 14",children:(0,x.jsx)("circle",{cx:"7",cy:"7",r:"4.5",fill:"var(--plm-node-skill)"})}),"\u6280\u80FD"]})]}),(0,x.jsxs)("div",{className:"plm-legend-col",children:[(0,x.jsx)("span",{className:"plm-legend-head",children:"\u6587\u4EF6\u957F\u5EA6"}),(0,x.jsxs)("span",{className:"plm-legend-item",children:[(0,x.jsx)("svg",{width:"16",height:"16",viewBox:"0 0 16 16",children:(0,x.jsx)("circle",{cx:"8",cy:"8",r:"7",fill:"var(--plm-node-ext)",opacity:"0.85"})}),"10k"]}),(0,x.jsxs)("span",{className:"plm-legend-item",children:[(0,x.jsx)("svg",{width:"16",height:"14",viewBox:"0 0 16 14",children:(0,x.jsx)("circle",{cx:"8",cy:"7",r:"5",fill:"var(--plm-node-ext)",opacity:"0.85"})}),"5k"]}),(0,x.jsxs)("span",{className:"plm-legend-item",children:[(0,x.jsx)("svg",{width:"16",height:"12",viewBox:"0 0 16 12",children:(0,x.jsx)("circle",{cx:"8",cy:"6",r:"3.2",fill:"var(--plm-node-ext)",opacity:"0.85"})}),"0k"]})]}),(0,x.jsxs)("div",{className:"plm-legend-col",children:[(0,x.jsx)("span",{className:"plm-legend-head",children:"\u5730\u56FE"}),(0,x.jsxs)("span",{className:"plm-legend-item",children:[(0,x.jsx)("svg",{width:"18",height:"10",viewBox:"0 0 18 10",children:(0,x.jsx)("path",{d:"M1 7 Q9 1 17 7",fill:"none",stroke:"var(--plm-fg-2)",strokeWidth:"1.2"})}),"\u5F15\u7528"]}),(0,x.jsxs)("span",{className:"plm-legend-item",children:[(0,x.jsx)("svg",{width:"18",height:"10",viewBox:"0 0 18 10",children:(0,x.jsx)("line",{x1:"1",y1:"5",x2:"17",y2:"5",stroke:"var(--plm-fg-3)",strokeWidth:"1.2",strokeDasharray:"3 2.5"})}),"\u7D22\u5F15"]}),(0,x.jsxs)("span",{className:"plm-legend-item",children:[(0,x.jsx)("svg",{width:"18",height:"12",viewBox:"0 0 18 12",children:(0,x.jsx)("rect",{x:"1.5",y:"1.5",width:"15",height:"9",fill:"none",stroke:"var(--plm-group-stroke)",strokeWidth:"1.2"})}),"\u5206\u7EC4"]})]})]}),(0,x.jsxs)("div",{className:"plm-zoom-stack",children:[r&&(0,x.jsx)("button",{type:"button",className:"plm-zoom-btn is-mode",onClick:()=>r(),title:"\u5207\u6362\u56DE 3D \u661F\u8FB0\u7A7A\u95F4\u89C6\u56FE",children:"2D"}),(0,x.jsx)("button",{className:"plm-zoom-btn",onClick:()=>l(R=>Math.min(2.6,+(R*1.2).toFixed(2))),title:"\u653E\u5927",children:"+"}),(0,x.jsx)("button",{className:"plm-zoom-btn",onClick:()=>l(R=>Math.max(.45,+(R/1.2).toFixed(2))),title:"\u7F29\u5C0F",children:"\u2212"}),(0,x.jsx)("button",{className:"plm-zoom-btn",onClick:()=>{l(1),p({x:0,y:0}),u({rx:0,ry:0})},title:"\u91CD\u7F6E\u89C6\u91CE",children:"\u2316"})]})]})}function j0({bodyId:i,history:e,onRefresh:t,onOpenFile:n,onRollbackFile:s,onCommitFilesChange:r}){let a=e?.commits||[],[o,c]=(0,Me.useState)(a[0]?.hash||""),[l,h]=(0,Me.useState)(null),[p,d]=(0,Me.useState)(()=>new Set),[u,v]=(0,Me.useState)(""),[E,g]=(0,Me.useState)(!1);(0,Me.useEffect)(()=>{a.length>0&&(!o||!a.some(y=>y.hash===o))?c(a[0].hash):a.length===0&&(c(""),h(null),r?.([]))},[a,o]),(0,Me.useEffect)(()=>{o&&ot("memory:commitDiff",{bodyId:i,hash:o}).then(y=>{h(y),g(!1);let T=(y?.files||[]).map(m=>m.path);r?.(T);let b=T[0];d(b?new Set([b]):new Set)}).catch(()=>{h(null),d(new Set),r?.([])})},[i,o]);let f=y=>{d(T=>{let b=new Set(T);return b.has(y)?b.delete(y):b.add(y),b})},_=()=>{let y=l?.hash||l?.shortHash;if(y)try{navigator.clipboard?.writeText(y),g(!0),setTimeout(()=>g(!1),1600)}catch{}},A=(0,Me.useMemo)(()=>{let y=e?.heatmap?.cells||[],T=[],b=[];for(let w of y)w.dow===0&&b.length>0&&(T.push(b),b=[]),b.push(w);b.length>0&&T.push(b);let m=-1;return T.map(w=>{let P=w[0]?.month,I=P!==void 0&&P!==m;return I&&(m=P),{cells:w,label:I?Y0[P]:""}})},[e]);return(0,x.jsxs)("div",{className:"plm-history-root",children:[(0,x.jsxs)("div",{className:"plm-heatmap-section",children:[(0,x.jsxs)("div",{className:"plm-stat-row",children:[(0,x.jsxs)("div",{className:"plm-stat-group",children:[(0,x.jsx)("span",{className:"plm-stat-big",children:e?.totalLast6Months??a.length}),(0,x.jsx)("span",{className:"plm-stat-caption",children:"\u8FD1 6 \u4E2A\u6708\u8BB0\u5FC6\u6F14\u5316"})]}),(0,x.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:t,children:"\u5237\u65B0"})]}),(0,x.jsxs)("div",{className:"plm-heatmap-grid",children:[(0,x.jsx)("div",{className:"plm-heatmap-days","aria-hidden":"true",children:["","Mon","","Wed","","Fri",""].map((y,T)=>(0,x.jsx)("span",{className:"plm-heatmap-day-label",children:y},T))}),(0,x.jsx)("div",{style:{display:"flex",gap:3},children:A.map((y,T)=>(0,x.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:3},children:[(0,x.jsx)("span",{style:{height:14,fontSize:10,color:"var(--plm-fg-3)",fontFamily:"var(--plm-mono)",whiteSpace:"nowrap"},children:y.label}),y.cells.map(b=>(0,x.jsx)("div",{className:`plm-heatmap-cell l${b.level}`,title:`${b.date}\uFF1A${b.count} \u6B21\u6F14\u5316`},b.date))]},T))})]}),(0,x.jsxs)("div",{className:"plm-heatmap-foot",children:[(0,x.jsx)("span",{children:"\u6D3B\u8DC3\u5206\u5E03"}),(0,x.jsxs)("span",{className:"plm-heatmap-scale",children:[(0,x.jsx)("span",{children:"\u5C11"}),(0,x.jsx)("span",{className:"plm-heatmap-cell"}),(0,x.jsx)("span",{className:"plm-heatmap-cell l1"}),(0,x.jsx)("span",{className:"plm-heatmap-cell l2"}),(0,x.jsx)("span",{className:"plm-heatmap-cell l3"}),(0,x.jsx)("span",{className:"plm-heatmap-cell l4"}),(0,x.jsx)("span",{children:"\u591A"})]})]})]}),(0,x.jsxs)("div",{className:"plm-history-split",children:[(0,x.jsx)("div",{className:"plm-commits",children:a.length===0?(0,x.jsx)("div",{style:{fontSize:12.5,color:"var(--plm-fg-3)",padding:"12px 4px"},children:"\u6682\u65E0\u5386\u53F2\u8BB0\u5F55"}):a.map(y=>(0,x.jsxs)("button",{className:`plm-commit-row ${o===y.hash?"active":""}`,onClick:()=>c(y.hash),children:[(0,x.jsx)("div",{style:{fontSize:12.5,fontWeight:o===y.hash?600:500,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},children:y.message}),(0,x.jsx)("div",{style:{fontSize:11,color:"var(--plm-fg-3)"},children:y.relativeTime})]},y.hash))}),(0,x.jsx)("div",{className:"plm-diff-pane",children:l?(0,x.jsxs)(x.Fragment,{children:[(0,x.jsxs)("div",{className:"plm-diff-meta",children:[(0,x.jsxs)("div",{style:{minWidth:0},children:[(0,x.jsx)("div",{style:{fontWeight:600,fontSize:13.5,lineHeight:1.4},children:l.message}),(0,x.jsxs)("div",{style:{fontSize:11.8,color:"var(--plm-fg-3)",marginTop:2},children:[l.author," \xB7 ",l.relativeTime," \xB7 ",(l.files||[]).length," \u4E2A\u6587\u4EF6"]})]}),(0,x.jsxs)("button",{type:"button",className:"plm-copy-hash-btn",onClick:_,title:"\u590D\u5236\u63D0\u4EA4\u7248\u672C\u53F7",children:[(0,x.jsx)("span",{children:E?"\u5DF2\u590D\u5236":l.shortHash}),(0,x.jsx)("svg",{width:"12",height:"12",viewBox:"0 0 16 16",fill:"none",stroke:"currentColor",strokeWidth:"1.4",strokeLinecap:"round",strokeLinejoin:"round",children:E?(0,x.jsx)("path",{d:"M3.5 8.5L6.5 11.5L12.5 4.5"}):(0,x.jsxs)(x.Fragment,{children:[(0,x.jsx)("rect",{x:"5.5",y:"5.5",width:"8",height:"8",rx:"1.5"}),(0,x.jsx)("path",{d:"M10.5 5.5V3.5a1 1 0 00-1-1h-6a1 1 0 00-1 1v6a1 1 0 001 1h2"})]})})]})]}),(l.files||[]).map(y=>{let T=p.has(y.path);return(0,x.jsxs)("div",{className:"plm-diff-item",children:[(0,x.jsxs)("div",{className:"plm-diff-item-head",onClick:()=>f(y.path),children:[(0,x.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:8,minWidth:0},children:[(0,x.jsx)("span",{style:{fontSize:10,color:"var(--plm-fg-3)",width:10,flexShrink:0},children:T?"\u25BE":"\u25B8"}),(0,x.jsx)("span",{className:"plm-diff-path",children:y.path})]}),(0,x.jsxs)("div",{style:{display:"inline-flex",alignItems:"center",gap:8,flexShrink:0,fontSize:11.5,fontVariantNumeric:"tabular-nums"},children:[y.additions>0&&(0,x.jsxs)("span",{style:{color:"var(--plm-success)"},children:["+",y.additions]}),y.deletions>0&&(0,x.jsxs)("span",{style:{color:"var(--plm-danger)"},children:["\u2212",y.deletions]}),(0,x.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",style:{padding:"2px 6px",fontSize:11},onClick:b=>{b.stopPropagation(),n?.(y.path)},children:"\u67E5\u770B"}),y.status!=="deleted"&&s&&(0,x.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",style:{padding:"2px 6px",fontSize:11},disabled:u===y.path,onClick:async b=>{b.stopPropagation(),v(y.path);try{await s(y.path,l.hash)}finally{v("")}},children:u===y.path?"\u6062\u590D\u4E2D\u2026":"\u6062\u590D"})]})]}),T&&(0,x.jsx)("div",{className:"plm-diff-body",children:y.lines.slice(0,160).map((b,m)=>(0,x.jsx)("div",{className:`plm-diff-line ${b.type}`,children:b.type==="hunk"?(0,x.jsx)("span",{children:b.text}):(0,x.jsxs)(x.Fragment,{children:[(0,x.jsx)("span",{className:"plm-ln",children:b.oldNum??""}),(0,x.jsx)("span",{className:"plm-ln",children:b.newNum??""}),(0,x.jsx)("span",{style:{width:14,textAlign:"center",flexShrink:0},children:b.type==="add"?"+":b.type==="del"?"\u2212":" "}),(0,x.jsx)("span",{style:{flex:1,minWidth:0},children:b.text})]})},m))})]},y.path)})]}):(0,x.jsx)("div",{style:{fontSize:12.5,color:"var(--plm-fg-3)",padding:"20px 0"},children:"\u9009\u62E9\u5DE6\u4FA7\u4EFB\u610F\u4E00\u6761\u8BB0\u5F55\u67E5\u770B\u53D8\u52A8\u660E\u7EC6"})})]})]})}function As(i){let e=[],t=/(`[^`]+`|\*\*[^*]+\*\*)/g,n=0,s,r=0;for(;(s=t.exec(i))!==null;){s.index>n&&e.push(i.slice(n,s.index));let a=s[0];a.startsWith("`")?e.push((0,x.jsx)("code",{children:a.slice(1,-1)},r++)):a.startsWith("**")&&e.push((0,x.jsx)("strong",{children:a.slice(2,-2)},r++)),n=s.index+a.length}return n<i.length&&e.push(i.slice(n)),e}function Q0({text:i}){let e=(0,Me.useMemo)(()=>{let t=String(i||""),n="",s=t.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);s&&(n=s[1].trim(),t=t.slice(s[0].length));let r=t.split(/\r?\n/),a=[];n&&a.push({type:"fm",text:n});let o=0;for(;o<r.length;){let c=r[o];if(c.trim().startsWith("```")){let p=[];for(o++;o<r.length&&!r[o].trim().startsWith("```");)p.push(r[o]),o++;o++,a.push({type:"code",text:p.join(`
`)});continue}if(!c.trim()){o++;continue}let l=c.match(/^(#{1,3})\s+(.*)$/);if(l){a.push({type:`h${l[1].length}`,text:l[2]}),o++;continue}if(c.trim().startsWith("> ")){let p=[];for(;o<r.length&&r[o].trim().startsWith("> ");)p.push(r[o].trim().slice(2)),o++;a.push({type:"quote",text:p.join(`
`)});continue}if(/^\s*[-*]\s+/.test(c)){let p=[];for(;o<r.length&&/^\s*[-*]\s+/.test(r[o]);)p.push(r[o].replace(/^\s*[-*]\s+/,"")),o++;a.push({type:"ul",items:p});continue}let h=[];for(;o<r.length&&r[o].trim()&&!/^(#{1,3})\s+/.test(r[o])&&!r[o].trim().startsWith("```")&&!r[o].trim().startsWith("> ")&&!/^\s*[-*]\s+/.test(r[o]);)h.push(r[o]),o++;a.push({type:"p",text:h.join(" ")})}return a},[i]);return(0,x.jsx)("div",{className:"plm-md-preview",children:e.map((t,n)=>t.type==="fm"?(0,x.jsx)("div",{className:"plm-fm-box",children:t.text},n):t.type==="h1"?(0,x.jsx)("h1",{children:As(t.text)},n):t.type==="h2"?(0,x.jsx)("h2",{children:As(t.text)},n):t.type==="h3"?(0,x.jsx)("h3",{children:As(t.text)},n):t.type==="code"?(0,x.jsx)("pre",{children:(0,x.jsx)("code",{children:t.text})},n):t.type==="quote"?(0,x.jsx)("blockquote",{children:As(t.text)},n):t.type==="ul"?(0,x.jsx)("ul",{children:t.items.map((s,r)=>(0,x.jsx)("li",{children:As(s)},r))},n):(0,x.jsx)("p",{children:As(t.text)},n))})}function ex({anchorEl:i,bodies:e,activeBodyId:t,onSelect:n,onOpenManage:s,onClose:r}){let[a,o]=(0,Me.useState)({top:0,left:0});return(0,Me.useEffect)(()=>{if(!i)return;let c=i.getBoundingClientRect();o({top:c.bottom+8,left:Math.max(12,c.left)})},[i]),(0,Me.useEffect)(()=>{let c=h=>{i&&i.contains(h.target)||h.target.closest(".plm-dsh-popover")||r?.()},l=h=>{h.key==="Escape"&&r?.()};return document.addEventListener("mousedown",c),document.addEventListener("keydown",l),()=>{document.removeEventListener("mousedown",c),document.removeEventListener("keydown",l)}},[i,r]),typeof document>"u"?null:(0,wd.createPortal)((0,x.jsxs)("div",{className:"plm-dsh-popover",style:{top:a.top,left:a.left,width:280},children:[(0,x.jsx)("div",{className:"plm-dsh-pop-section",children:"\u5207\u6362\u8BB0\u5FC6 AI\uFF08\u5404\u81EA\u8BB0\u5FC6\u5B8C\u5168\u72EC\u7ACB\uFF09"}),(0,x.jsx)("div",{className:"plm-dsh-pop-list",children:e.map(c=>{let l=c.id===t;return(0,x.jsxs)("button",{type:"button",className:`plm-dsh-pop-item ${l?"active":""}`,onClick:()=>{n(c.id),r()},children:[(0,x.jsx)("span",{className:"plm-dsh-dot",style:{background:c.color||"#2563eb"}}),(0,x.jsxs)("span",{className:"plm-dsh-pop-item-main",children:[(0,x.jsxs)("span",{className:"plm-dsh-pop-item-title",children:[(0,x.jsx)("span",{children:c.name}),c.isDefault&&(0,x.jsx)("span",{className:"plm-dsh-mini-badge",children:"\u9ED8\u8BA4"})]}),typeof c.filesCount=="number"&&(0,x.jsxs)("span",{className:"plm-dsh-pop-item-desc",children:[c.filesCount," \u7BC7\u8BB0\u5FC6"]})]}),l&&(0,x.jsx)("span",{className:"plm-dsh-check",children:"\u2713"})]},c.id)})}),(0,x.jsx)("div",{className:"plm-dsh-pop-divider"}),(0,x.jsx)("button",{type:"button",className:"plm-dsh-pop-footer-btn",onClick:()=>{r(),s("create")},children:"+ \u65B0\u5EFA\u8BB0\u5FC6 AI"}),(0,x.jsx)("button",{type:"button",className:"plm-dsh-pop-footer-btn",onClick:()=>{r(),s("list")},children:"\u7BA1\u7406\u6240\u6709\u8BB0\u5FC6 AI\u2026"})]}),document.body)}function lc(){let[i,e]=(0,Me.useState)(()=>Ns()),[t,n]=(0,Me.useState)(null),[s,r]=(0,Me.useState)([]),[a,o]=(0,Me.useState)("graph"),[c,l]=(0,Me.useState)([]),[h,p]=(0,Me.useState)({nodes:[],edges:[]}),[d,u]=(0,Me.useState)({commits:[],heatmap:{cells:[]}}),[v,E]=(0,Me.useState)([]),[g,f]=(0,Me.useState)([]),[_,A]=(0,Me.useState)(""),[y,T]=(0,Me.useState)(""),b=(0,Me.useRef)(null),[m,w]=(0,Me.useState)(!1),[P,I]=(0,Me.useState)("3d"),[O,k]=(0,Me.useState)([]),[X,U]=(0,Me.useState)({paths:[],kind:"idle",at:0}),[R,G]=(0,Me.useState)(""),[V,te]=(0,Me.useState)(""),[q,Q]=(0,Me.useState)(""),[ie,Re]=(0,Me.useState)(""),[Le,Z]=(0,Me.useState)("preview"),[se,Te]=(0,Me.useState)(""),[Oe,pe]=(0,Me.useState)(!1),[ye,He]=(0,Me.useState)(""),[oe,Ae]=(0,Me.useState)(null),[Ke,We]=(0,Me.useState)(""),[ut,lt]=(0,Me.useState)("list"),[Ft,K]=(0,Me.useState)("audit"),[le,st]=(0,Me.useState)(null),[Tt,nt]=(0,Me.useState)([]),[Wt,B]=(0,Me.useState)([]),[Xt,_t]=(0,Me.useState)(""),[St,be]=(0,Me.useState)("__default__"),[Lt,Xe]=(0,Me.useState)({available:!0,options:[],defaultSelection:null}),[Je,C]=(0,Me.useState)([]),[S,Y]=(0,Me.useState)(()=>new Set),[ce,ne]=(0,Me.useState)(""),[ge,_e]=(0,Me.useState)(""),[J,j]=(0,Me.useState)(""),[ue,D]=(0,Me.useState)(null),[ee,$]=(0,Me.useState)(0),[xe,me]=(0,Me.useState)(!1),[ve,Fe]=(0,Me.useState)(""),[Qe,he]=(0,Me.useState)(""),[Be,et]=(0,Me.useState)(""),[we,ft]=(0,Me.useState)(""),[Dt,pn]=(0,Me.useState)(""),[mi,Kn]=(0,Me.useState)(""),[wt,Pt]=(0,Me.useState)(!1);(0,Me.useEffect)(()=>{if(!y)return;let N=setTimeout(()=>T(""),4200);return()=>clearTimeout(N)},[y]),(0,Me.useEffect)(()=>Tr(()=>{let N=Ns();N&&N!==i&&e(N)}),[i]);let zt=async(N=i)=>{A("");try{let ze=await ot("status",{bodyId:N||void 0});if(n(ze),r(ze.bodies||[]),ze.empty||!ze.bodyId){l([]),p({nodes:[],edges:[]}),u({commits:[],heatmap:{cells:[]}}),E([]),f([]),nt([]),B([]),G(""),te(""),Q("");return}ze.bodyId!==i&&(e(ze.bodyId),Di(ze.bodyId));let[ct,Rn,Pn,gn,De,Ve,M]=await Promise.all([ot("memory:list",{bodyId:ze.bodyId}),ot("memory:graph",{bodyId:ze.bodyId}),ot("memory:history",{bodyId:ze.bodyId,limit:80}),ot("facts:list",{bodyId:ze.bodyId,status:"all",limit:150}),ot("dream:list",{bodyId:ze.bodyId}),ot("curator:listFeedback",{bodyId:ze.bodyId}).catch(()=>[]),ot("curator:listReports",{bodyId:ze.bodyId}).catch(()=>[])]);l(ct),p(Rn),u(Pn),E(gn),f(De),nt(Ve||[]),B(M||[]);let L=R&&ct.some(H=>H.path===R&&H.isMarkdown);if(!L&&ct.length>0){let H=ct.find(z=>z.isMarkdown);H&&Ht(H.path,!1,ze.bodyId)}else L&&Ht(R,!1,ze.bodyId)}catch(Ne){A(Ne.message)}};(0,Me.useEffect)(()=>{G(""),Ae(null),k([]),U({paths:[],kind:"idle",at:0}),zt(i)},[i]),(0,Me.useEffect)(()=>{if(!i||a!=="graph")return;let N=!0,Ne=()=>{typeof document<"u"&&document.visibilityState==="hidden"||ot("memory:activity",{bodyId:i}).then(ct=>{N&&ct&&U(ct)}).catch(()=>{})};Ne();let ze=setInterval(Ne,3500);return()=>{N=!1,clearInterval(ze)}},[i,a]);let Ht=async(N,Ne=!0,ze=i)=>{G(N),Ne&&o("files");try{let ct=await ot("memory:read",{bodyId:ze,path:N});te(ct.raw),Q(ct.raw)}catch{}},Cn=()=>{D(null),$(0),me(!1),Fe("")},re=(N="list")=>{Cn(),ne(""),lt(N),We("bodies")},Ge=g.filter(N=>N.status==="pending_review"),at=t?.color||"#2563eb",vt=!!(t?.empty||t&&s.length===0);return(0,x.jsxs)("div",{className:"plm-root",children:[vt?(0,x.jsxs)("div",{className:"plm-empty-hero",children:[(0,x.jsx)("h2",{children:"\u8FD8\u6CA1\u6709\u8BB0\u5FC6 AI"}),(0,x.jsx)("p",{children:"\u6BCF\u4E2A\u8BB0\u5FC6 AI \u62E5\u6709\u72EC\u7ACB\u7684\u8BB0\u5FC6\u6587\u4EF6\u5939\u4E0E\u6F14\u5316\u5386\u53F2\u3002\u521B\u5EFA\u4E00\u4E2A\u65B0\u7684\u8BB0\u5FC6 AI\uFF0C\u6216\u76F4\u63A5\u63A5\u5165\u672C\u5730\u5DF2\u6709\u7684\u8BB0\u5FC6\u76EE\u5F55\u3002"}),(0,x.jsxs)("div",{style:{display:"flex",gap:10},children:[(0,x.jsx)("button",{className:"plm-btn plm-btn-primary",onClick:()=>re("create"),children:"\u521B\u5EFA\u7B2C\u4E00\u4E2A\u8BB0\u5FC6 AI"}),(0,x.jsx)("button",{className:"plm-btn plm-btn-subtle",onClick:()=>re("mount"),children:"\u63A5\u5165\u672C\u5730\u76EE\u5F55"})]})]}):(0,x.jsxs)(x.Fragment,{children:[(0,x.jsxs)("header",{className:"plm-page-header",children:[(0,x.jsxs)("div",{className:"plm-page-top",children:[(0,x.jsxs)("div",{className:"plm-identity",children:[(0,x.jsx)("div",{children:(0,x.jsxs)("button",{ref:b,type:"button",className:"plm-body-switcher",onClick:()=>w(N=>!N),title:"\u5207\u6362\u6216\u7BA1\u7406\u8BB0\u5FC6 AI",children:[(0,x.jsx)("span",{className:"plm-dsh-dot",style:{width:9,height:9,background:at}}),(0,x.jsx)("h1",{className:"plm-page-title",children:t?.agentName||"\u9ED8\u8BA4\u8BB0\u5FC6\u52A9\u624B"}),(0,x.jsx)("svg",{className:"plm-switcher-caret",width:"14",height:"14",viewBox:"0 0 16 16",fill:"none",stroke:"currentColor",strokeWidth:"1.6",strokeLinecap:"round",strokeLinejoin:"round",children:(0,x.jsx)("path",{d:"M4.5 6.5L8 10l3.5-3.5"})})]})}),(0,x.jsxs)("div",{className:"plm-page-meta",children:[(0,x.jsxs)("span",{children:[t?.filesCount||0," \u7BC7\u8BB0\u5FC6"]}),(0,x.jsx)("span",{children:"\xB7"}),(0,x.jsxs)("span",{children:[t?.factsStats?.active||0," \u6761\u4E8B\u5B9E"]}),t?.overLimitCount>0&&(0,x.jsxs)(x.Fragment,{children:[(0,x.jsx)("span",{children:"\xB7"}),(0,x.jsxs)("span",{style:{color:"var(--plm-warning)"},children:[t.overLimitCount," \u7BC7\u5F85\u7CBE\u7B80"]})]}),t?.tagline&&(0,x.jsxs)(x.Fragment,{children:[(0,x.jsx)("span",{children:"\xB7"}),(0,x.jsx)("span",{style:{color:"var(--plm-fg-2)"},children:t.tagline})]})]})]}),(0,x.jsxs)("div",{className:"plm-page-actions",children:[(0,x.jsx)("button",{className:"plm-btn",onClick:()=>re("list"),children:"\u7BA1\u7406 AI"}),(0,x.jsxs)("button",{className:"plm-btn",onClick:async()=>{K("audit"),We("organize"),ot("curator:listModels").then(Xe).catch(()=>{}),ot("import:listDshSessions",{bodyId:i}).then(N=>C((N.sessions||[]).slice(0,12))).catch(()=>{}),ot("memory:lint",{bodyId:i}).then(st).catch(()=>{})},children:[(Tt.length>0||Ge.length>0)&&(0,x.jsx)("span",{className:"plm-badge-dot"}),(0,x.jsx)("span",{children:"\u6574\u7406"})]}),(0,x.jsx)("button",{className:"plm-btn plm-btn-primary",onClick:()=>We("import"),children:"\u5BFC\u5165\u804A\u5929\u8BB0\u5F55"})]})]}),(0,x.jsx)("nav",{className:"plm-tabs","aria-label":"\u8BB0\u5FC6\u89C6\u56FE",children:[["graph","\u603B\u89C8"],["files","\u8BB0\u5FC6\u6587\u4EF6"],["facts","\u5173\u952E\u4E8B\u5B9E"],["recall","\u641C\u7D22"]].map(([N,Ne])=>(0,x.jsx)("button",{type:"button",className:`plm-tab ${a===N?"active":""}`,onClick:()=>o(N),children:Ne},N))})]}),m&&(0,x.jsx)(ex,{anchorEl:b.current,bodies:s,activeBodyId:i,onSelect:N=>{e(N),Di(N)},onOpenManage:N=>re(N),onClose:()=>w(!1)}),(0,x.jsxs)("main",{className:"plm-stage",children:[a==="graph"&&(0,x.jsxs)("div",{className:"plm-overview-grid",children:[(0,x.jsx)("div",{className:"plm-pane",children:P==="3d"?(0,x.jsx)(oc,{bodyId:i,graph:h,files:c,factsCount:t?.factsStats?.active||0,highlightedPaths:O,activityPaths:X?.paths||[],activityKind:X?.kind||"idle",onOpenFile:N=>Ht(N,!0),onSwitchTo2D:()=>I("2d")}):(0,x.jsx)(K0,{graph:h,files:c,factsCount:t?.factsStats?.active||0,highlightedPaths:O,onOpenFile:N=>Ht(N,!0),onSwitchTo3D:()=>I("3d")})}),(0,x.jsx)("div",{className:"plm-pane",children:(0,x.jsx)(j0,{bodyId:i,history:d,onRefresh:()=>zt(i),onOpenFile:N=>Ht(N,!0),onCommitFilesChange:k,onRollbackFile:async(N,Ne)=>{let ze=await ot("memory:rollbackFile",{bodyId:i,path:N,hash:Ne});T(`\u5DF2\u6062\u590D ${N} \u81F3\u7248\u672C ${ze.restoredFrom}`),await zt(i)}})})]}),a==="files"&&(0,x.jsxs)("div",{className:"plm-files-layout",children:[(0,x.jsxs)("div",{className:"plm-files-sidebar",children:[(0,x.jsxs)("div",{style:{display:"flex",gap:6},children:[(0,x.jsx)("input",{className:"plm-input",style:{padding:"7px 10px",fontSize:12.5},placeholder:"\u7B5B\u9009\u6587\u4EF6\u2026",value:ie,onChange:N=>Re(N.target.value)}),(0,x.jsx)("button",{className:"plm-btn plm-btn-subtle",style:{padding:"0 11px",flexShrink:0},onClick:()=>pe(N=>!N),title:"\u65B0\u5EFA\u8BB0\u5FC6\u6587\u4EF6",children:"+"})]}),Oe&&(0,x.jsxs)("form",{style:{display:"flex",gap:6},onSubmit:async N=>{N.preventDefault();let Ne=se.trim().replace(/^\/+/,"");if(!Ne)return;Ne.endsWith(".md")||(Ne+=".md");let ze=Ne.split("/").pop().replace(/\.md$/,""),ct=`---
description: ${ze}
---

# ${ze}

`;Pt(!0);try{await ot("memory:write",{bodyId:i,path:Ne,content:ct,commitMessage:`memory: \u65B0\u5EFA ${Ne}`}),Te(""),pe(!1),Z("edit"),await zt(i),await Ht(Ne,!1,i)}finally{Pt(!1)}},children:[(0,x.jsx)("input",{className:"plm-input",style:{padding:"6px 9px",fontSize:12.2},placeholder:"\u5982 reference/notes.md",value:se,onChange:N=>Te(N.target.value),autoFocus:!0}),(0,x.jsx)("button",{className:"plm-btn plm-btn-primary plm-btn-sm",type:"submit",disabled:wt,children:"\u521B\u5EFA"})]}),(0,x.jsx)("div",{className:"plm-file-list",children:c.filter(N=>N.isMarkdown).filter(N=>!ie.trim()||N.path.toLowerCase().includes(ie.toLowerCase())||(N.description||"").toLowerCase().includes(ie.toLowerCase())).map(N=>(0,x.jsxs)("button",{type:"button",className:`plm-file-row ${R===N.path?"active":""}`,onClick:()=>Ht(N.path,!1),children:[(0,x.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:6},children:[(0,x.jsx)("span",{style:{fontFamily:"var(--plm-mono)",fontSize:12.2,fontWeight:R===N.path?600:400,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},children:N.path}),N.tier==="core"&&(0,x.jsx)("span",{className:"plm-pill plm-pill-info",children:"\u6838\u5FC3"})]}),N.description&&(0,x.jsx)("div",{style:{fontSize:11.5,color:"var(--plm-fg-3)",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",marginTop:2},children:N.description}),N.limit&&(0,x.jsxs)("div",{style:{marginTop:5},children:[(0,x.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",fontSize:10.5,color:N.overLimit?"var(--plm-danger)":"var(--plm-fg-3)",fontVariantNumeric:"tabular-nums"},children:[(0,x.jsx)("span",{children:"\u5B57\u6570"}),(0,x.jsxs)("span",{children:[N.bodyChars??N.chars," / ",N.limit]})]}),(0,x.jsx)("div",{className:"plm-cap-bar",children:(0,x.jsx)("div",{className:`plm-cap-fill ${N.overLimit?"over":(N.limitUsageRatio||0)>=.85?"warn":""}`,style:{width:`${Math.min(100,Math.round((N.limitUsageRatio||0)*100))}%`}})})]})]},N.path))})]}),(0,x.jsxs)("div",{className:"plm-file-reader",children:[(0,x.jsxs)("div",{className:"plm-file-toolbar",children:[(0,x.jsx)("span",{style:{fontFamily:"var(--plm-mono)",fontWeight:600,fontSize:13},children:R||"\u672A\u9009\u62E9\u6587\u4EF6"}),(0,x.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:6},children:[(0,x.jsx)("button",{className:`plm-btn plm-btn-sm ${Le==="preview"?"plm-btn-subtle":""}`,onClick:()=>Z("preview"),children:"\u9605\u8BFB"}),(0,x.jsx)("button",{className:`plm-btn plm-btn-sm ${Le==="edit"?"plm-btn-subtle":""}`,onClick:()=>Z("edit"),children:"\u7F16\u8F91"}),Le==="edit"&&(0,x.jsx)("button",{className:"plm-btn plm-btn-primary plm-btn-sm",disabled:V===q||wt,onClick:async()=>{Pt(!0);try{await ot("memory:write",{bodyId:i,path:R,content:V,commitMessage:`memory: \u66F4\u65B0 ${R}`}),Q(V),T(`\u5DF2\u4FDD\u5B58 ${R}`),await zt(i)}finally{Pt(!1)}},children:wt?"\u4FDD\u5B58\u4E2D\u2026":"\u4FDD\u5B58"})]})]}),Le==="preview"?(0,x.jsx)(Q0,{text:V}):(0,x.jsx)("textarea",{className:"plm-textarea plm-textarea-mono",style:{flex:1,borderRadius:0,padding:"18px 4px",resize:"none"},value:V,onChange:N=>te(N.target.value)})]})]}),a==="facts"&&(0,x.jsxs)("div",{className:"plm-reading-col",children:[(0,x.jsxs)("div",{className:"plm-section-head",style:{paddingBottom:14,borderBottom:"1px solid var(--plm-hairline)",marginBottom:4},children:[(0,x.jsxs)("div",{children:[(0,x.jsx)("div",{className:"plm-section-title",children:"\u5173\u952E\u4E8B\u5B9E\u4E0E\u65F6\u95F4\u6F14\u8FDB"}),(0,x.jsx)("div",{className:"plm-section-meta",style:{marginTop:2},children:"\u968F\u7740\u5BF9\u8BDD\u4E0E\u5BFC\u5165\u81EA\u52A8\u79EF\u7D2F\uFF0C\u65E7\u4E8B\u5B9E\u88AB\u65B0\u4E8B\u5B9E\u66F4\u65B0\u65F6\u4FDD\u7559\u5386\u53F2\u8109\u7EDC"})]}),(0,x.jsx)("button",{className:"plm-btn plm-btn-subtle plm-btn-sm",onClick:async()=>{await ot("facts:extractHeuristic",{bodyId:i}),T("\u5DF2\u91CD\u65B0\u626B\u63CF\u5E76\u6574\u7406\u5173\u952E\u4E8B\u5B9E"),zt(i)},children:"\u4ECE\u73B0\u6709\u6587\u4EF6\u6574\u7406"})]}),v.length===0?(0,x.jsx)("div",{style:{color:"var(--plm-fg-3)",padding:"56px 0",fontSize:13.5},children:"\u6682\u65E0\u5173\u952E\u4E8B\u5B9E\u3002\u5F00\u59CB\u5BF9\u8BDD\u6216\u5BFC\u5165\u804A\u5929\u8BB0\u5F55\u540E\uFF0C\u91CD\u8981\u4FE1\u606F\u4F1A\u81EA\u52A8\u6C89\u6DC0\u5728\u8FD9\u91CC\u3002"}):(0,x.jsx)("div",{className:"plm-rule-list",children:v.map(N=>(0,x.jsxs)("div",{className:"plm-rule-item",style:{opacity:N.status==="superseded"?.5:1},children:[(0,x.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"baseline",gap:12,flexWrap:"wrap"},children:[(0,x.jsxs)("div",{style:{display:"flex",gap:8,alignItems:"center"},children:[(0,x.jsx)("span",{style:{fontSize:11.5,color:N.status==="active"?"var(--plm-success)":"var(--plm-fg-3)"},children:N.status==="active"?"\u25CF":"\u25CB"}),(0,x.jsx)("strong",{style:{fontSize:14},children:N.subject}),(0,x.jsx)("span",{style:{color:"var(--plm-fg-3)"},children:"\xB7"}),(0,x.jsx)("span",{style:{color:"var(--plm-fg-2)",fontSize:13.5},children:N.predicate})]}),(0,x.jsxs)("span",{style:{fontSize:11.5,color:"var(--plm-fg-3)",fontFamily:"var(--plm-mono)"},children:[N.valid_from||N.recorded_at?.slice(0,10),N.valid_to?` \u2192 ${N.valid_to}`:" \u2192 \u81F3\u4ECA"]})]}),(0,x.jsx)("div",{style:{fontSize:13.5,lineHeight:1.7,paddingLeft:18,textDecoration:N.status==="superseded"?"line-through":"none"},children:N.object}),(0,x.jsx)("div",{style:{fontSize:11.8,paddingLeft:18},children:(0,x.jsxs)("button",{type:"button",className:"plm-btn plm-btn-sm",style:{padding:"0 2px",color:"var(--plm-fg-3)",fontFamily:"var(--plm-mono)",fontSize:11.5},onClick:()=>Ht(N.source_path,!0),children:["\u6765\u6E90\uFF1A",N.source_path]})})]},N.id))})]}),a==="recall"&&(0,x.jsxs)("div",{className:"plm-reading-col",style:{display:"flex",flexDirection:"column",gap:20},children:[(0,x.jsxs)("form",{style:{display:"flex",gap:10,flexShrink:0},onSubmit:async N=>{N.preventDefault(),ye.trim()&&Ae(await ot("memory:search",{bodyId:i,query:ye,topK:8}))},children:[(0,x.jsx)("input",{className:"plm-input",placeholder:`\u641C\u7D22\u300C${t?.agentName||"\u5F53\u524D\u8BB0\u5FC6 AI"}\u300D\u8BB0\u5F97\u7684\u5185\u5BB9\u2026`,value:ye,onChange:N=>He(N.target.value)}),(0,x.jsx)("button",{className:"plm-btn plm-btn-primary",type:"submit",children:"\u641C\u7D22"})]}),oe?(0,x.jsxs)("div",{children:[(0,x.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",paddingBottom:12,borderBottom:"1px solid var(--plm-hairline)",fontSize:12.2,color:"var(--plm-fg-3)",fontVariantNumeric:"tabular-nums"},children:[(0,x.jsxs)("span",{children:["\u627E\u5230 ",oe.results?.length||0," \u6761\u76F8\u5173\u7247\u6BB5"]}),(0,x.jsxs)("span",{style:{fontFamily:"var(--plm-mono)"},children:[oe.debug?.elapsedMs," ms"]})]}),(0,x.jsx)("div",{className:"plm-rule-list",children:(oe.results||[]).map((N,Ne)=>(0,x.jsxs)("div",{className:"plm-rule-item",children:[(0,x.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12},children:[(0,x.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap"},children:[(0,x.jsx)("span",{style:{fontFamily:"var(--plm-mono)",fontSize:11.5,color:"var(--plm-fg-3)"},children:String(Ne+1).padStart(2,"0")}),(0,x.jsx)("strong",{style:{fontFamily:"var(--plm-mono)",fontSize:12.8},children:N.path}),(0,x.jsxs)("span",{style:{fontSize:11.5,color:"var(--plm-fg-3)",fontFamily:"var(--plm-mono)"},children:["L",N.lineStart,"\u2013",N.lineEnd]}),(0,x.jsx)("span",{style:{fontSize:11.5,color:"var(--plm-fg-3)"},children:[N.ftsRank&&"\u5173\u952E\u8BCD",N.vecRank&&"\u8BED\u4E49",N.pprRank&&"\u5173\u8054"].filter(Boolean).join(" \xB7 ")})]}),(0,x.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>Ht(N.path,!0),children:"\u67E5\u770B\u539F\u6587"})]}),(0,x.jsx)("div",{style:{fontSize:13.2,lineHeight:1.7,color:"var(--plm-fg-2)",whiteSpace:"pre-wrap",paddingLeft:26},children:N.snippet})]},Ne))})]}):(0,x.jsx)("div",{style:{color:"var(--plm-fg-3)",padding:"44px 0",fontSize:13.5},children:"\u8F93\u5165\u5173\u952E\u8BCD\u6216\u95EE\u9898\uFF0C\u68C0\u7D22\u5F53\u524D\u8BB0\u5FC6 AI \u8BB0\u5F97\u7684\u76F8\u5173\u7247\u6BB5\u3002"})]})]})]}),(y||_)&&(0,x.jsxs)("div",{className:`plm-toast ${_?"is-error":""}`,role:"status",children:[(0,x.jsx)("span",{style:{flex:1},children:_||y}),(0,x.jsx)("button",{type:"button",className:"plm-toast-close",onClick:()=>{T(""),A("")},children:"\u2715"})]}),Ke==="import"&&(0,x.jsx)(Cr,{initialBodyId:i,onClose:()=>We(""),onCompleted:()=>zt(i)}),(Ke==="organize"||Ke==="bodies")&&(0,x.jsx)("div",{className:"plm-modal-backdrop",onClick:()=>We(""),children:(0,x.jsxs)("div",{className:`plm-modal ${Ke==="organize"?"plm-modal-wide":""}`,onClick:N=>N.stopPropagation(),children:[(0,x.jsxs)("div",{className:"plm-modal-head",children:[(0,x.jsxs)("div",{className:"plm-modal-head-row",children:[(0,x.jsx)("span",{className:"plm-modal-title",children:Ke==="organize"?"\u6574\u7406\u8BB0\u5FC6":"\u7BA1\u7406\u8BB0\u5FC6 AI"}),(0,x.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>We(""),children:"\u5173\u95ED"})]}),Ke==="organize"&&(0,x.jsx)("div",{className:"plm-tabs",children:[["audit",`\u4EBA\u8BBE\u677E\u7ED1${Tt.length>0?` (${Tt.length})`:""}`],["lint","\u683C\u5F0F\u68C0\u67E5"],["history","\u6574\u7406\u5386\u53F2"]].map(([N,Ne])=>(0,x.jsx)("button",{className:`plm-tab ${Ft===N?"active":""}`,onClick:()=>K(N),children:Ne},N))}),Ke==="bodies"&&(0,x.jsx)("div",{className:"plm-tabs",children:[["list",`\u5DF2\u6709 AI (${s.length})`],["create","\u65B0\u5EFA AI"],["mount","\u63A5\u5165\u672C\u5730\u76EE\u5F55"]].map(([N,Ne])=>(0,x.jsx)("button",{className:`plm-tab ${ut===N?"active":""}`,onClick:()=>{Cn(),ne(""),lt(N)},children:Ne},N))})]}),(0,x.jsxs)("div",{className:"plm-modal-body",children:[Ke==="organize"&&Ft==="audit"&&(0,x.jsxs)(x.Fragment,{children:[(0,x.jsxs)("div",{className:"plm-surface-block",style:{fontSize:13,color:"var(--plm-fg-2)",lineHeight:1.7},children:["\u7531\u65E0\u8BB0\u5FC6\u7684\u5BA2\u89C2\u5DE5\u4F5C\u6A21\u578B\u68C0\u67E5\u5F53\u524D\u4EBA\u8BBE\u4E0E\u8BB0\u5FC6\uFF1A\u4E0D\u53EA\u662F\u8BB0\u4E0B\u201C\u4F60\u4E0D\u559C\u6B22\u4EC0\u4E48\u201D\uFF0C\u800C\u662F\u53CD\u5411\u6392\u67E5",(0,x.jsx)("strong",{children:"\u4E3A\u4EC0\u4E48 TA \u4F1A\u90A3\u6837\u8BF4\u8BDD"}),"\uFF0C\u79FB\u9664\u6216\u8F6F\u5316\u8FC7\u65F6\u3001\u50F5\u786C\u7684\u89C4\u5219\u3002"]}),Tt.length>0&&(0,x.jsxs)("div",{className:"plm-field",children:[(0,x.jsxs)("span",{className:"plm-field-label",children:["\u5F85\u5904\u7406\u7684\u53CD\u9988\u7EBF\u7D22\uFF08",Tt.length,"\uFF09"]}),(0,x.jsx)("div",{className:"plm-rule-list",children:Tt.map(N=>(0,x.jsxs)("div",{className:"plm-rule-item",style:{flexDirection:"row",justifyContent:"space-between",alignItems:"flex-start",padding:"10px 0"},children:[(0,x.jsxs)("div",{style:{fontSize:13},children:[(0,x.jsx)("div",{children:N.issue}),N.context&&(0,x.jsxs)("div",{style:{fontSize:12,color:"var(--plm-fg-3)",marginTop:2},children:["\u8BED\u5883\uFF1A",N.context]})]}),(0,x.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:async()=>{await ot("curator:deleteFeedback",{bodyId:i,id:N.id}),zt(i)},children:"\u79FB\u9664"})]},N.id))})]}),(0,x.jsxs)("label",{className:"plm-field",children:[(0,x.jsx)("span",{className:"plm-field-label",children:"\u89C9\u5F97 TA \u6700\u8FD1\u54EA\u91CC\u8BF4\u8BDD\u522B\u626D\u6216\u4E0D\u8212\u670D\uFF1F\uFF08\u53EF\u9009\uFF0C\u7559\u7A7A\u4E5F\u4F1A\u4E3B\u52A8\u6392\u67E5\u50F5\u786C\u89C4\u5219\uFF09"}),(0,x.jsx)("textarea",{className:"plm-textarea",rows:3,placeholder:"\u4F8B\u5982\uFF1A\u6700\u8FD1\u804A\u65E5\u5E38\u65F6\u592A\u7231\u7ED9\u5EFA\u8BAE\u548C\u8BF4\u6559\u4E86\uFF0C\u6216\u8005\u8BED\u6C14\u592A\u7AEF\u7740\u4E0D\u591F\u81EA\u7136\u2026",value:Xt,onChange:N=>_t(N.target.value)})]}),Je.length>0&&(0,x.jsxs)("details",{style:{fontSize:12.5,color:"var(--plm-fg-2)"},children:[(0,x.jsxs)("summary",{style:{cursor:"pointer"},children:["\u9644\u52A0\u6700\u8FD1\u5BF9\u8BDD\u4F9B\u5BF9\u7167\u5206\u6790\uFF08\u5DF2\u9009 ",S.size," \u6761\uFF0C\u6700\u591A 3 \u6761\uFF09"]}),(0,x.jsx)("div",{style:{marginTop:10,display:"flex",flexDirection:"column",gap:4,maxHeight:150,overflowY:"auto"},children:Je.map(N=>{let Ne=S.has(N.id);return(0,x.jsxs)("label",{style:{display:"flex",alignItems:"center",gap:8,padding:"4px 6px",cursor:"pointer"},children:[(0,x.jsx)("input",{type:"checkbox",checked:Ne,disabled:!Ne&&S.size>=3,onChange:()=>{Y(ze=>{let ct=new Set(ze);return ct.has(N.id)?ct.delete(N.id):ct.size<3&&ct.add(N.id),ct})}}),(0,x.jsx)("span",{style:{overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},children:N.title})]},N.id)})})]}),(0,x.jsxs)("div",{style:{display:"flex",gap:12,alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",paddingTop:4},children:[(0,x.jsxs)("label",{style:{display:"inline-flex",alignItems:"center",gap:8,fontSize:12.5,color:"var(--plm-fg-2)"},children:[(0,x.jsx)("span",{children:"\u5DE5\u4F5C\u6A21\u578B"}),(0,x.jsxs)("select",{className:"plm-select",style:{width:"auto",padding:"6px 10px"},value:St,onChange:N=>be(N.target.value),children:[(0,x.jsx)("option",{value:"__default__",children:Lt.defaultSelection?`\u9ED8\u8BA4\uFF08${Lt.defaultSelection.model}\uFF09`:"\u5F53\u524D\u9ED8\u8BA4\u6A21\u578B"}),(Lt.options||[]).filter(N=>!N.isDefault).map(N=>(0,x.jsx)("option",{value:`${N.provider}::${N.model}`,children:N.label},`${N.provider}::${N.model}`))]})]}),(0,x.jsx)("button",{className:"plm-btn plm-btn-primary",disabled:wt,onClick:async()=>{Pt(!0),A("");try{let N=null;if(St!=="__default__"){let[ze,ct]=St.split("::");ze&&ct&&(N={provider:ze,model:ct})}let Ne=await ot("curator:runAudit",{bodyId:i,userNote:Xt,dshSessionIds:[...S],modelOverride:N});_t(""),Y(new Set),T(`\u6574\u7406\u5B8C\u6210\uFF1A${Ne.summary}`),await zt(i)}catch(N){A(N.message)}finally{Pt(!1)}},children:wt?"\u6B63\u5728\u6392\u67E5\u6839\u56E0\u2026":"\u5206\u6790\u6839\u56E0\u5E76\u4F18\u5316"})]}),Wt.length>0&&(0,x.jsxs)("div",{style:{borderTop:"1px solid var(--plm-hairline)",paddingTop:16},children:[(0,x.jsx)("div",{className:"plm-field-label",style:{marginBottom:8},children:"\u6700\u8FD1\u8BCA\u65AD\u62A5\u544A"}),(0,x.jsx)("div",{className:"plm-rule-list",children:Wt.slice(0,6).map(N=>(0,x.jsxs)("div",{className:"plm-rule-item",children:[(0,x.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"baseline",gap:10},children:[(0,x.jsx)("strong",{style:{fontSize:13.5},children:N.summary}),(0,x.jsx)("span",{style:{fontSize:11.5,color:"var(--plm-fg-3)",fontFamily:"var(--plm-mono)",flexShrink:0},children:N.createdAt?.slice(0,10)})]}),(N.rootCauses||[]).map((Ne,ze)=>(0,x.jsxs)("div",{style:{fontSize:12.5,color:"var(--plm-fg-2)",padding:"6px 10px",borderRadius:8,background:"var(--plm-surface)"},children:[(0,x.jsx)("span",{style:{fontFamily:"var(--plm-mono)",fontSize:11.5,color:"var(--plm-fg-3)"},children:Ne.file})," ",Ne.quote&&(0,x.jsxs)("span",{children:["\u300C",Ne.quote,"\u300D\u2014 "]}),(0,x.jsx)("span",{children:Ne.reason})]},ze)),(N.changes||[]).length>0&&(0,x.jsx)("div",{style:{display:"flex",gap:6,flexWrap:"wrap",marginTop:2},children:N.changes.map((Ne,ze)=>(0,x.jsxs)("span",{className:"plm-pill",children:[Ne.type==="remove"?"\u79FB\u9664":Ne.type==="soften"?"\u8F6F\u5316":"\u91CD\u7EC4"," \xB7 ",Ne.file,"\uFF1A",Ne.explanation]},ze))})]},N.id))})]})]}),Ke==="organize"&&Ft==="lint"&&(0,x.jsx)(x.Fragment,{children:le?(0,x.jsxs)(x.Fragment,{children:[(0,x.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center"},children:[(0,x.jsxs)("span",{style:{fontSize:14.5,fontWeight:600},children:["\u5065\u5EB7\u8BC4\u5206\uFF1A",le.score," / 100"]}),le.issues.some(N=>N.fixable)&&(0,x.jsx)("button",{className:"plm-btn plm-btn-primary plm-btn-sm",onClick:async()=>{let N=await ot("memory:autoFixLint",{bodyId:i});st(N.after),T("\u5DF2\u81EA\u52A8\u4FEE\u590D\u683C\u5F0F\u95EE\u9898"),zt(i)},children:"\u4E00\u952E\u81EA\u52A8\u4FEE\u590D"})]}),le.issues.length===0?(0,x.jsx)("div",{style:{color:"var(--plm-success)",fontSize:13.5,padding:"12px 0"},children:"\u5168\u90E8\u8BB0\u5FC6\u6587\u4EF6\u683C\u5F0F\u826F\u597D\uFF0C\u65E0\u9700\u4FEE\u590D\u3002"}):(0,x.jsx)("div",{className:"plm-rule-list",children:le.issues.map(N=>(0,x.jsx)("div",{className:"plm-rule-item",style:{fontSize:13,padding:"10px 0"},children:N.message},N.id))})]}):(0,x.jsx)("div",{style:{color:"var(--plm-fg-3)",padding:"20px 0"},children:"\u6B63\u5728\u68C0\u67E5\u8BB0\u5FC6\u683C\u5F0F\u2026"})}),Ke==="organize"&&Ft==="history"&&(0,x.jsxs)(x.Fragment,{children:[(0,x.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12},children:[(0,x.jsx)("span",{style:{color:"var(--plm-fg-2)",fontSize:13},children:"\u79BB\u7EBF\u683C\u5F0F\u89C4\u8303\u6574\u7406\uFF0C\u6240\u6709\u6539\u52A8\u4FDD\u5B58\u5728\u5386\u53F2\u4E2D\u53EF\u968F\u65F6\u6062\u590D"}),(0,x.jsx)("button",{className:"plm-btn plm-btn-subtle plm-btn-sm",disabled:wt,onClick:async()=>{Pt(!0);try{await ot("dream:run",{bodyId:i,forceLintOnly:!0,mergePolicy:"auto"}),await zt(i)}finally{Pt(!1)}},children:wt?"\u6574\u7406\u4E2D\u2026":"\u8FD0\u884C\u4E00\u6B21\u6574\u7406"})]}),g.length===0?(0,x.jsx)("div",{style:{color:"var(--plm-fg-3)",padding:"28px 0",fontSize:13},children:"\u6682\u65E0\u6574\u7406\u8BB0\u5F55\u3002"}):(0,x.jsx)("div",{className:"plm-rule-list",children:g.map(N=>(0,x.jsxs)("div",{className:"plm-rule-item",children:[(0,x.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10},children:[(0,x.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:8},children:[(0,x.jsx)("strong",{style:{fontSize:13.5},children:N.summary||N.id}),(0,x.jsx)("span",{className:"plm-pill",children:N.status==="merged"?"\u5DF2\u6574\u7406":N.status==="pending_review"?"\u5F85\u786E\u8BA4":N.status==="no_changes"?"\u65E0\u9700\u53D8\u66F4":N.status})]}),N.status==="pending_review"&&(0,x.jsxs)("div",{style:{display:"flex",gap:6},children:[(0,x.jsx)("button",{className:"plm-btn plm-btn-danger plm-btn-sm",onClick:async()=>{await ot("dream:reject",{bodyId:i,runId:N.id}),zt(i)},children:"\u653E\u5F03"}),(0,x.jsx)("button",{className:"plm-btn plm-btn-primary plm-btn-sm",onClick:async()=>{await ot("dream:approve",{bodyId:i,runId:N.id}),zt(i)},children:"\u5E94\u7528"})]})]}),(0,x.jsxs)("div",{style:{fontSize:12,color:"var(--plm-fg-3)"},children:["\u66F4\u65B0 ",N.files?.length||0," \u7BC7\u8BB0\u5FC6"]})]},N.id))})]}),Ke==="bodies"&&ut==="list"&&(0,x.jsxs)(x.Fragment,{children:[ue&&ee>0&&(0,x.jsxs)("div",{className:"plm-danger-box",children:[(0,x.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center"},children:[(0,x.jsx)("strong",{style:{fontSize:14.5,color:"var(--plm-danger)"},children:ee===1?`\u786E\u8BA4\u5220\u9664\u300C${ue.name}\u300D\uFF1F\uFF08\u7B2C 1/2 \u6B65\uFF09`:`\u6700\u7EC8\u786E\u8BA4\uFF1A\u8F93\u5165\u540D\u79F0\u4EE5\u5220\u9664\u300C${ue.name}\u300D\uFF08\u7B2C 2/2 \u6B65\uFF09`}),(0,x.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:Cn,children:"\u53D6\u6D88"})]}),ee===1?(0,x.jsxs)(x.Fragment,{children:[(0,x.jsx)("div",{style:{fontSize:12.5,color:"var(--plm-fg-2)",fontFamily:"var(--plm-mono)",wordBreak:"break-all"},children:ue.memoryDir}),ue.mounted?(0,x.jsx)("div",{style:{fontSize:12.2,color:"var(--plm-fg-2)"},children:"\u8BE5\u76EE\u5F55\u4E3A\u5916\u90E8\u63A5\u5165\uFF0C\u4EC5\u4ECE\u5217\u8868\u79FB\u9664\uFF0C\u4E0D\u4F1A\u5220\u9664\u78C1\u76D8\u4E0A\u7684\u539F\u59CB\u6587\u4EF6\u5939\u3002"}):(0,x.jsxs)("label",{style:{display:"inline-flex",alignItems:"center",gap:8,fontSize:13,cursor:"pointer"},children:[(0,x.jsx)("input",{type:"checkbox",checked:xe,onChange:N=>me(N.target.checked)}),(0,x.jsx)("span",{children:"\u540C\u65F6\u6C38\u4E45\u5220\u9664\u78C1\u76D8\u4E0A\u7684\u8BB0\u5FC6\u6587\u4EF6\u4E0E\u5386\u53F2\uFF08\u4E0D\u53EF\u6062\u590D\uFF09"})]}),(0,x.jsxs)("div",{style:{display:"flex",justifyContent:"flex-end",gap:8},children:[(0,x.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:Cn,children:"\u4FDD\u7559"}),(0,x.jsx)("button",{className:"plm-btn plm-btn-danger-solid plm-btn-sm",onClick:()=>$(2),children:"\u4E0B\u4E00\u6B65\u786E\u8BA4"})]})]}):(0,x.jsxs)(x.Fragment,{children:[(0,x.jsxs)("div",{style:{fontSize:13,color:"var(--plm-fg)",lineHeight:1.6},children:["\u8BF7\u8F93\u5165\u5B8C\u6574\u7684\u540D\u79F0 ",(0,x.jsx)("strong",{children:ue.name})," \u5B8C\u6210\u5220\u9664",xe?"\uFF08\u5C06\u540C\u65F6\u5220\u9664\u672C\u5730\u6587\u4EF6\uFF09":"\uFF08\u4FDD\u7559\u672C\u5730\u6587\u4EF6\uFF09","\uFF1A"]}),(0,x.jsx)("input",{className:"plm-input",style:{background:"var(--plm-bg)"},placeholder:`\u8F93\u5165\uFF1A${ue.name}`,value:ve,onChange:N=>Fe(N.target.value),autoFocus:!0}),(0,x.jsxs)("div",{style:{display:"flex",justifyContent:"flex-end",gap:8},children:[(0,x.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>$(1),children:"\u4E0A\u4E00\u6B65"}),(0,x.jsx)("button",{className:"plm-btn plm-btn-danger-solid plm-btn-sm",disabled:wt||ve.trim()!==ue.name,onClick:async()=>{Pt(!0);try{let N=await ot("bodies:delete",{bodyId:ue.id,deleteFiles:xe}),Ne=ue.name;Cn(),await Un();let ze=ue.id===i?N.defaultBodyId||"":i;e(ze),Di(ze),T(`\u5DF2\u5220\u9664\u300C${Ne}\u300D${N.filesDeleted?"\uFF08\u5DF2\u6E05\u7406\u78C1\u76D8\u6587\u4EF6\uFF09":"\uFF08\u5DF2\u4FDD\u7559\u672C\u5730\u6587\u4EF6\uFF09"}`),await zt(ze)}catch(N){A(N.message)}finally{Pt(!1)}},children:wt?"\u5220\u9664\u4E2D\u2026":"\u6C38\u4E45\u5220\u9664"})]})]})]}),s.length===0?(0,x.jsx)("div",{style:{padding:"32px 0",color:"var(--plm-fg-3)",fontSize:13.5},children:"\u6682\u65E0\u8BB0\u5FC6 AI\uFF0C\u5207\u6362\u5230\u300C\u65B0\u5EFA AI\u300D\u521B\u5EFA\u4E00\u4E2A\u3002"}):(0,x.jsx)("div",{className:"plm-rule-list",children:s.map(N=>{let Ne=ce===N.id,ze=N.id===i;return(0,x.jsx)("div",{className:"plm-rule-item",children:Ne?(0,x.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:10},children:[(0,x.jsxs)("div",{style:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10},children:[(0,x.jsx)("input",{className:"plm-input",placeholder:"\u540D\u79F0\uFF08\u5982\uFF1A\u6893\u6E05\u3001\u5DE5\u4F5C\u642D\u6863\uFF09",value:ge,onChange:ct=>_e(ct.target.value),autoFocus:!0}),(0,x.jsx)("input",{className:"plm-input",placeholder:"\u4E00\u53E5\u8BDD\u7B80\u4ECB\uFF08\u53EF\u9009\uFF09",value:J,onChange:ct=>j(ct.target.value)})]}),(0,x.jsxs)("div",{style:{display:"flex",justifyContent:"flex-end",gap:6},children:[(0,x.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>ne(""),children:"\u53D6\u6D88"}),(0,x.jsx)("button",{className:"plm-btn plm-btn-primary plm-btn-sm",disabled:wt||!ge.trim(),onClick:async()=>{Pt(!0);try{await ot("bodies:update",{bodyId:N.id,name:ge.trim(),tagline:J.trim()}),ne(""),await Un(),await zt(i)}finally{Pt(!1)}},children:"\u4FDD\u5B58"})]})]}):(0,x.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:16},children:[(0,x.jsxs)("div",{style:{minWidth:0},children:[(0,x.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:8,fontWeight:600,fontSize:14},children:[(0,x.jsx)("span",{className:"plm-dsh-dot",style:{background:N.color||"#2563eb"}}),(0,x.jsx)("span",{children:N.name}),N.isDefault&&(0,x.jsx)("span",{className:"plm-pill plm-pill-ok",children:"\u9ED8\u8BA4"}),N.mounted&&(0,x.jsx)("span",{className:"plm-pill",children:"\u5916\u90E8\u76EE\u5F55"})]}),N.tagline&&(0,x.jsx)("div",{style:{fontSize:12.5,color:"var(--plm-fg-2)",marginTop:3},children:N.tagline}),(0,x.jsx)("div",{style:{fontSize:11.5,color:"var(--plm-fg-3)",fontFamily:"var(--plm-mono)",marginTop:3,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},children:N.memoryDir})]}),(0,x.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:2,flexShrink:0},children:[!ze&&(0,x.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>{e(N.id),Di(N.id),We("")},children:"\u5207\u6362"}),(0,x.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>{ne(N.id),_e(N.name||""),j(N.tagline||"")},children:"\u6539\u540D"}),!N.isDefault&&(0,x.jsx)("button",{className:"plm-btn plm-btn-sm",disabled:wt,onClick:async()=>{Pt(!0);try{await ot("bodies:update",{bodyId:N.id,setAsDefault:!0}),await Un(),await zt(i)}finally{Pt(!1)}},children:"\u8BBE\u4E3A\u9ED8\u8BA4"}),(0,x.jsx)("button",{className:"plm-btn plm-btn-danger plm-btn-sm",disabled:wt,onClick:()=>{D(N),$(1),me(!1),Fe("")},children:"\u5220\u9664"})]})]})},N.id)})})]}),Ke==="bodies"&&ut==="create"&&(0,x.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:16},children:[(0,x.jsxs)("label",{className:"plm-field",children:[(0,x.jsx)("span",{className:"plm-field-label",children:"\u540D\u79F0"}),(0,x.jsx)("input",{className:"plm-input",placeholder:"\u7ED9 TA \u8D77\u4E2A\u540D\u5B57\uFF0C\u5982\uFF1A\u6893\u6E05\u3001\u5DE5\u4F5C\u642D\u6863",value:Qe,onChange:N=>he(N.target.value),autoFocus:!0})]}),(0,x.jsxs)("label",{className:"plm-field",children:[(0,x.jsx)("span",{className:"plm-field-label",children:"\u4E00\u53E5\u8BDD\u7B80\u4ECB\uFF08\u53EF\u9009\uFF09"}),(0,x.jsx)("input",{className:"plm-input",placeholder:"\u4EC5\u7528\u4E8E\u5C55\u793A\u533A\u5206\uFF0C\u53EF\u7559\u7A7A",value:Be,onChange:N=>et(N.target.value)})]}),(0,x.jsxs)("label",{className:"plm-field",children:[(0,x.jsx)("span",{className:"plm-field-label",children:"\u6027\u683C\u4E0E\u6C9F\u901A\u98CE\u683C\uFF08\u53EF\u9009\uFF09"}),(0,x.jsx)("textarea",{className:"plm-textarea",rows:4,placeholder:"\u7559\u7A7A\u5219\u4E0D\u9884\u8BBE\u4EFB\u4F55\u6027\u683C\u9650\u5236\uFF0C\u5B8C\u5168\u4ECE\u65E5\u5E38\u5BF9\u8BDD\u4E2D\u81EA\u7136\u5F62\u6210",value:we,onChange:N=>ft(N.target.value)}),(0,x.jsx)("span",{className:"plm-field-hint",children:"\u521B\u5EFA\u540E\u4F1A\u521D\u59CB\u5316\u5E72\u51C0\u7684\u76EE\u5F55\u6846\u67B6\uFF08MEMORY.md\u3001\u7A7A\u767D persona.md \u4E0E human.md\uFF09\uFF0C\u521D\u59CB\u4E8B\u5B9E\u4E3A 0 \u6761\u3002"})]}),(0,x.jsx)("div",{style:{display:"flex",justifyContent:"flex-end",paddingTop:4},children:(0,x.jsx)("button",{className:"plm-btn plm-btn-primary",disabled:wt||!Qe.trim(),onClick:async()=>{Pt(!0);try{let N=await ot("bodies:create",{name:Qe.trim(),tagline:Be.trim(),personaPrompt:we.trim()});he(""),et(""),ft(""),await Un(),e(N.bodyId),Di(N.bodyId),We(""),T(`\u5DF2\u521B\u5EFA\u300C${N.agentName}\u300D`)}catch(N){A(N.message)}finally{Pt(!1)}},children:wt?"\u521B\u5EFA\u4E2D\u2026":"\u521B\u5EFA\u8BB0\u5FC6 AI"})})]}),Ke==="bodies"&&ut==="mount"&&(0,x.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:16},children:[(0,x.jsxs)("label",{className:"plm-field",children:[(0,x.jsx)("span",{className:"plm-field-label",children:"\u672C\u5730\u8BB0\u5FC6\u76EE\u5F55\u8DEF\u5F84"}),(0,x.jsx)("input",{className:"plm-input",placeholder:"\u4F8B\u5982\uFF1A~/Desktop/my-memory",value:Dt,onChange:N=>pn(N.target.value),autoFocus:!0}),(0,x.jsx)("span",{className:"plm-field-hint",children:"\u76F4\u63A5\u63A5\u5165\u672C\u5730\u5DF2\u6709\u7684\u8BB0\u5FC6\u6587\u4EF6\u5939\uFF0C\u4FDD\u7559\u539F\u6709\u7684 Markdown \u6587\u4EF6\u4E0E\u5168\u90E8 Git \u6F14\u5316\u5386\u53F2\u3002"})]}),(0,x.jsxs)("label",{className:"plm-field",children:[(0,x.jsx)("span",{className:"plm-field-label",children:"\u663E\u793A\u540D\u79F0\uFF08\u53EF\u9009\uFF09"}),(0,x.jsx)("input",{className:"plm-input",placeholder:"\u7559\u7A7A\u5219\u81EA\u52A8\u4ECE persona.md \u8BC6\u522B",value:mi,onChange:N=>Kn(N.target.value)})]}),(0,x.jsx)("div",{style:{display:"flex",justifyContent:"flex-end",paddingTop:4},children:(0,x.jsx)("button",{className:"plm-btn plm-btn-primary",disabled:wt||!Dt.trim(),onClick:async()=>{Pt(!0);try{let N=await ot("bodies:mount",{path:Dt.trim(),name:mi.trim()});pn(""),Kn(""),await Un(),e(N.bodyId),Di(N.bodyId),We(""),T(`\u5DF2\u63A5\u5165\u672C\u5730\u8BB0\u5FC6\u5E93\u300C${N.agentName}\u300D`)}catch(N){A(N.message)}finally{Pt(!1)}},children:wt?"\u63A5\u5165\u4E2D\u2026":"\u63A5\u5165\u76EE\u5F55"})})]})]})]})})]})}var an=require("react"),Ed=require("react-dom");var qe=require("react/jsx-runtime");function cc(i){let[,e]=(0,an.useState)(0);(0,an.useEffect)(()=>{let r=Tr(()=>e(a=>a+1));return mc().catch(()=>{}),i&&Yi(i).catch(()=>{}),r},[i]);let t=Ar(),n=t.bodies.find(r=>r.id===t.defaultBodyId)||t.bodies[0];return{state:fc(i)||{sessionId:i||"__default__",mode:t.defaultMode||"body",locked:!1,bodyId:n?.id||null,bodyName:n?.name||"\u9ED8\u8BA4\u8BB0\u5FC6\u52A9\u624B",bodyColor:n?.color||"#2563eb",lastRecall:null},bodies:t.bodies||[],heroActive:pc(i)}}function tx(){return(0,qe.jsx)("svg",{width:"11",height:"11",viewBox:"0 0 12 12",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:(0,qe.jsx)("path",{d:"M3 4.5L6 7.5L9 4.5"})})}function Td({anchorEl:i,placement:e="down",onClose:t,children:n}){let[s,r]=(0,an.useState)(null),a=(0,an.useRef)(null);return(0,an.useEffect)(()=>{if(!i)return;let o=()=>{let h=i.getBoundingClientRect(),p=264,d=e==="down-right"?h.right-p:h.left;d=Math.max(10,Math.min(window.innerWidth-p-10,d)),r(e==="up"?{left:d,bottom:Math.max(10,window.innerHeight-h.top+8),top:"auto"}:{left:d,top:Math.min(window.innerHeight-160,h.bottom+8),bottom:"auto"})};o(),window.addEventListener("resize",o);let c=h=>{i.contains(h.target)||a.current&&a.current.contains(h.target)||t?.()},l=h=>{h.key==="Escape"&&t?.()};return document.addEventListener("mousedown",c),document.addEventListener("keydown",l),()=>{window.removeEventListener("resize",o),document.removeEventListener("mousedown",c),document.removeEventListener("keydown",l)}},[i,e,t]),!s||typeof document>"u"?null:(0,Ed.createPortal)((0,qe.jsx)("div",{ref:a,className:"plm-dsh-popover",style:{left:s.left,top:s.top,bottom:s.bottom},children:n}),document.body)}function Ad({sessionId:i}){let{state:e,bodies:t}=cc(i),[n,s]=(0,an.useState)(!1),[r,a]=(0,an.useState)(!1),[o,c]=(0,an.useState)(""),l=(0,an.useRef)(null);(0,an.useEffect)(()=>(Do(i,!0),()=>Do(i,!1)),[i]);let h=async d=>{a(!0),c("");try{await gc(i,d),s(!1)}catch(u){c(u?.message||"\u5F53\u524D\u5BF9\u8BDD\u5DF2\u9501\u5B9A\uFF0C\u65E0\u6CD5\u5207\u6362"),Yi(i).catch(()=>{})}finally{a(!1)}},p=e.mode==="body"?e.bodyName||"\u8BB0\u5FC6\u52A9\u624B":"\u65E0\u8BB0\u5FC6";return e.locked?(0,qe.jsxs)("span",{className:`plm-dsh-readonly ${e.mode==="stateless"?"is-stateless":""}`,title:"\u5BF9\u8BDD\u5DF2\u5F00\u59CB\uFF0C\u5982\u9700\u5207\u6362\u8BF7\u65B0\u5EFA\u5BF9\u8BDD",children:[(0,qe.jsx)("span",{className:`plm-dsh-dot ${e.mode==="stateless"?"stateless":""}`,style:e.mode==="body"?{background:e.bodyColor||"#2563eb"}:void 0}),(0,qe.jsx)("span",{children:p})]}):(0,qe.jsxs)(qe.Fragment,{children:[(0,qe.jsxs)("button",{ref:l,type:"button",className:`plm-dsh-trigger plm-dsh-trigger-hero ${e.mode==="stateless"?"is-stateless":""}`,onClick:()=>{c(""),Un().catch(()=>{}),Yi(i).catch(()=>{}),s(d=>!d)},title:"\u5F00\u59CB\u5BF9\u8BDD\u524D\u53EF\u9009\u62E9\u8BB0\u5FC6 AI \u6216\u65E0\u8BB0\u5FC6",children:[(0,qe.jsx)("span",{className:`plm-dsh-dot ${e.mode==="stateless"?"stateless":""}`,style:e.mode==="body"?{background:e.bodyColor||"#2563eb"}:void 0}),(0,qe.jsx)("span",{children:p}),(0,qe.jsx)(tx,{})]}),n&&(0,qe.jsxs)(Td,{anchorEl:l.current,placement:"down",onClose:()=>s(!1),children:[(0,qe.jsxs)("div",{className:"plm-dsh-pop-head",children:[(0,qe.jsx)("span",{children:"\u9009\u62E9\u8BB0\u5FC6"}),(0,qe.jsx)("span",{className:"plm-dsh-pop-sub",children:"\u5F00\u59CB\u5BF9\u8BDD\u540E\u9501\u5B9A"})]}),o&&(0,qe.jsx)("div",{className:"plm-dsh-pop-err",children:o}),(0,qe.jsx)("div",{className:"plm-dsh-pop-list",children:t.map(d=>{let u=e.mode==="body"&&e.bodyId===d.id;return(0,qe.jsxs)("button",{type:"button",disabled:r,className:`plm-dsh-pop-item ${u?"active":""}`,onClick:()=>h({mode:"body",bodyId:d.id}),children:[(0,qe.jsx)("span",{className:"plm-dsh-dot",style:{background:d.color||"#2563eb"}}),(0,qe.jsxs)("span",{className:"plm-dsh-pop-item-main",children:[(0,qe.jsxs)("span",{className:"plm-dsh-pop-item-title",children:[d.name,d.isDefault&&(0,qe.jsx)("span",{className:"plm-dsh-mini-badge",children:"\u9ED8\u8BA4"})]}),d.tagline&&(0,qe.jsx)("span",{className:"plm-dsh-pop-item-desc",children:d.tagline})]}),u&&(0,qe.jsx)("span",{className:"plm-dsh-check",children:"\u2713"})]},d.id)})}),(0,qe.jsx)("div",{className:"plm-dsh-pop-divider"}),(0,qe.jsxs)("button",{type:"button",disabled:r,className:`plm-dsh-pop-item ${e.mode==="stateless"?"active":""}`,onClick:()=>h({mode:"stateless"}),children:[(0,qe.jsx)("span",{className:"plm-dsh-dot stateless"}),(0,qe.jsxs)("span",{className:"plm-dsh-pop-item-main",children:[(0,qe.jsx)("span",{className:"plm-dsh-pop-item-title",children:"\u65E0\u8BB0\u5FC6"}),(0,qe.jsx)("span",{className:"plm-dsh-pop-item-desc",children:"\u7EAF\u5BF9\u8BDD\uFF0C\u4E0D\u8BFB\u53D6\u4E5F\u4E0D\u8BB0\u5F55\u8BB0\u5FC6"})]}),e.mode==="stateless"&&(0,qe.jsx)("span",{className:"plm-dsh-check",children:"\u2713"})]})]})]})}function Cd({sessionId:i}){let{state:e,heroActive:t}=cc(i);if(t&&!e.locked)return null;let n=e.mode==="body"?e.bodyName||"\u8BB0\u5FC6\u52A9\u624B":"\u65E0\u8BB0\u5FC6";return(0,qe.jsxs)("span",{className:`plm-dsh-readonly ${e.mode==="stateless"?"is-stateless":""}`,title:e.mode==="body"?`\u5F53\u524D\u7531\u300C${n}\u300D\u966A\u4F34\u8BB0\u5FC6\uFF0C\u5982\u9700\u5207\u6362\u8BF7\u65B0\u5EFA\u5BF9\u8BDD`:"\u5F53\u524D\u4E3A\u65E0\u8BB0\u5FC6\u5BF9\u8BDD\uFF0C\u5982\u9700\u542F\u7528\u8BB0\u5FC6\u8BF7\u65B0\u5EFA\u5BF9\u8BDD",children:[(0,qe.jsx)("span",{className:`plm-dsh-dot ${e.mode==="stateless"?"stateless":""}`,style:e.mode==="body"?{background:e.bodyColor||"#2563eb"}:void 0}),(0,qe.jsx)("span",{children:n})]})}function Rd({sessionId:i}){let{state:e}=cc(i),[t,n]=(0,an.useState)(!1),s=(0,an.useRef)(null);if((0,an.useEffect)(()=>{!t||!i||Yi(i).catch(()=>{})},[t,i]),e.mode!=="body")return null;let r=(e.lastRecall?.hitsCount||0)+(e.lastRecall?.factsCount||0);return r===0&&!t?null:(0,qe.jsxs)(qe.Fragment,{children:[(0,qe.jsxs)("button",{ref:s,type:"button",className:"plm-dsh-header-pill",onClick:()=>{i&&Yi(i).catch(()=>{}),n(a=>!a)},title:"\u67E5\u770B\u672C\u8F6E\u60F3\u8D77\u7684\u8BB0\u5FC6",children:[(0,qe.jsx)("span",{className:"plm-dsh-dot",style:{background:e.bodyColor||"#2563eb"}}),(0,qe.jsxs)("span",{children:["\u60F3\u8D77 ",r," \u6761\u8BB0\u5FC6"]})]}),t&&(0,qe.jsxs)(Td,{anchorEl:s.current,placement:"down-right",onClose:()=>n(!1),children:[(0,qe.jsx)("div",{className:"plm-dsh-pop-head",children:(0,qe.jsxs)("span",{style:{display:"inline-flex",alignItems:"center",gap:6},children:[(0,qe.jsx)("span",{className:"plm-dsh-dot",style:{background:e.bodyColor||"#2563eb"}}),e.bodyName," \xB7 \u672C\u8F6E\u8BB0\u5FC6"]})}),(0,qe.jsxs)("div",{className:"plm-dsh-recall-list",children:[(e.lastRecall?.facts||[]).map(a=>(0,qe.jsxs)("div",{className:"plm-dsh-recall-card",children:[(0,qe.jsxs)("div",{className:"plm-dsh-recall-path",children:["\u4E8B\u5B9E \xB7 ",a.subject," \xB7 ",a.predicate]}),(0,qe.jsx)("div",{className:"plm-dsh-recall-snippet",children:a.object})]},a.id)),(e.lastRecall?.results||[]).map((a,o)=>(0,qe.jsxs)("div",{className:"plm-dsh-recall-card",children:[(0,qe.jsxs)("div",{className:"plm-dsh-recall-path",children:[a.path," (L",a.lineStart,"-",a.lineEnd,")"]}),(0,qe.jsx)("div",{className:"plm-dsh-recall-snippet",children:String(a.snippet||"").slice(0,110)})]},`${a.path}:${a.lineStart}:${o}`))]})]})]})}var Pd=`/* Palimpsest \xB7 \u745E\u58EB\u73B0\u4EE3\u4E3B\u4E49\u6781\u7B80\u6392\u7248\u7CFB\u7EDF\uFF08\u514B\u5236\u7559\u767D\u3001\u53BB\u6846\u5316\u8272\u9762\u5C42\u7EA7\u30018px \u7A7A\u95F4\u7F51\u683C\u3001\u96F6 AI \u7D2B\uFF09 */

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

  --plm-heat-0: rgba(15, 23, 42, 0.055);
  --plm-heat-1: rgba(15, 23, 42, 0.2);
  --plm-heat-2: rgba(15, 23, 42, 0.42);
  --plm-heat-3: rgba(15, 23, 42, 0.68);
  --plm-heat-4: #111318;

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

  --plm-heat-0: rgba(255, 255, 255, 0.06);
  --plm-heat-1: rgba(255, 255, 255, 0.2);
  --plm-heat-2: rgba(255, 255, 255, 0.42);
  --plm-heat-3: rgba(255, 255, 255, 0.7);
  --plm-heat-4: #f2f4f8;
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
  font-size: 28px;
  font-weight: 700;
  letter-spacing: -0.034em;
  line-height: 1.14;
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
  grid-template-columns: minmax(0, 1.38fr) minmax(0, 0.92fr);
  gap: 36px;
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

/* 2D \u5E73\u9762\u5149\u5B66\u8BC6\u522B\u6846\uFF08\u5B9E\u65F6\u8FFD\u8E2A 3D \u661F\u56E2\uFF0C\u72EC\u521B\u5E73\u9762 \xD7 \u7A7A\u95F4\u5C42\u6B21\u8FA8\u8BC6\u5EA6\uFF09 */
.plm-vf-box {
  position: absolute;
  top: 0;
  left: 0;
  pointer-events: none;
  opacity: 0;
  will-change: transform, width, height, opacity;
  transition: opacity 220ms ease;
}

.plm-vf-corner {
  position: absolute;
  width: 8px;
  height: 8px;
  border-color: var(--plm-group-stroke);
  border-style: solid;
  border-width: 0;
  transition: border-color 180ms ease;
}
.plm-vf-corner.tl { top: 0; left: 0; border-top-width: 1px; border-left-width: 1px; }
.plm-vf-corner.tr { top: 0; right: 0; border-top-width: 1px; border-right-width: 1px; }
.plm-vf-corner.bl { bottom: 0; left: 0; border-bottom-width: 1px; border-left-width: 1px; }
.plm-vf-corner.br { bottom: 0; right: 0; border-bottom-width: 1px; border-right-width: 1px; }

.plm-vf-box.is-active .plm-vf-corner {
  border-color: var(--plm-primary);
}

.plm-vf-head {
  position: absolute;
  top: -15px;
  left: 0;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-family: var(--plm-mono);
  font-size: 9.5px;
  font-weight: 500;
  letter-spacing: 0.1em;
  color: var(--plm-fg-3);
  white-space: nowrap;
}

.plm-vf-code {
  color: var(--plm-fg-2);
  font-weight: 600;
}

.plm-vf-box.is-active .plm-vf-head,
.plm-vf-box.is-active .plm-vf-code {
  color: var(--plm-fg);
}

.plm-vf-count {
  position: absolute;
  right: 4px;
  bottom: 2px;
  font-family: var(--plm-mono);
  font-size: 9px;
  color: var(--plm-fg-3);
  opacity: 0.65;
  font-variant-numeric: tabular-nums;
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
  color: var(--plm-bg);
  background: var(--plm-fg);
  margin-bottom: 2px;
}

.plm-zoom-btn.is-mode:hover {
  background: var(--plm-fg);
  color: var(--plm-bg);
  opacity: 0.85;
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

/* \u745E\u58EB\u73B0\u4EE3\u4E3B\u4E49\u5927\u6570\u5B57\u53CD\u5DEE\u6307\u6807\uFF08\u70ED\u529B\u56FE\u9876\u90E8\uFF09 */
.plm-stat-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.plm-stat-group {
  display: flex;
  align-items: baseline;
  gap: 10px;
}

.plm-stat-big {
  font-family: var(--plm-mono);
  font-size: 24px;
  font-weight: 650;
  letter-spacing: -0.03em;
  line-height: 1;
  color: var(--plm-fg);
  font-variant-numeric: tabular-nums;
}

.plm-stat-caption {
  font-size: 11.8px;
  color: var(--plm-fg-3);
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

/* \u8F7B\u6807\u7B7E\uFF08\u4E25\u5B88\u9ED1\u767D\u7070\u89C4\u8303\uFF0C\u9760\u5B57\u91CD\u4E0E\u660E\u5EA6\u5206\u5C42\uFF0C\u4E0D\u6EE5\u7528\u5F69\u8272\u5E95\uFF09 */
.plm-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 500;
  padding: 1px 7px;
  border-radius: 5px;
  background: var(--plm-surface);
  color: var(--plm-fg-2);
}
.plm-pill-ok {
  background: var(--plm-fg);
  color: var(--plm-bg);
}
.plm-pill-info {
  background: var(--plm-surface);
  color: var(--plm-fg);
  box-shadow: inset 0 0 0 1px var(--plm-border);
}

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
`;var fi=require("react/jsx-runtime"),Id="palimpsest-memory",hc="palimpsest",Nd={zh:{panel:"\u8BB0\u5FC6",title:"\u8BB0\u5FC6"},en:{panel:"Memory",title:"Memory"}};function nx(){return(0,fi.jsxs)("svg",{width:"16",height:"16",viewBox:"0 0 16 16",fill:"none",stroke:"currentColor",strokeWidth:"1.4",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[(0,fi.jsx)("rect",{x:"3",y:"2.2",width:"10",height:"11.6",rx:"2"}),(0,fi.jsx)("path",{d:"M5.5 5.6h5"}),(0,fi.jsx)("path",{d:"M5.5 8.2h3.6"}),(0,fi.jsx)("circle",{cx:"6.2",cy:"11",r:"0.9",fill:"currentColor",stroke:"none"}),(0,fi.jsx)("circle",{cx:"9.8",cy:"11",r:"0.9",fill:"currentColor",stroke:"none"}),(0,fi.jsx)("path",{d:"M7.1 11h1.8"})]})}var ix="palimpsest-ui",sx=["slots","locale"];function rx(i){let e=t=>Nd.zh[t]||t;i.locale&&typeof i.locale.register=="function"&&(i.effect(()=>i.locale.register(hc,Nd),"palimpsest: locale"),typeof i.locale.bind=="function"&&(e=i.locale.bind(hc))),i.effect(()=>{if(typeof document>"u")return()=>{};let t=document.createElement("style");return t.dataset.palimpsestStyle="true",t.textContent=Pd,document.head.appendChild(t),()=>t.remove()},"palimpsest: styles"),i.effect(()=>{let t=i.locale?{locale:hc}:{},n=[];return n.push(i.slots.inject("main",()=>i.slots.register({name:"main",key:Id,...t},lc))),n.push(i.slots.inject("sidebar.panellist",()=>i.slots.register({name:"sidebar.panellist",id:Id,order:15,label:()=>e("panel"),...t},nx))),n.push(i.slots.inject("conversation.hero.options",()=>i.slots.register({name:"conversation.hero.options",id:"palimpsest-hero-mode",order:10,inject:s=>({sessionId:s}),...t},Ad))),n.push(i.slots.inject("conversation.input.left",()=>i.slots.register({name:"conversation.input.left",id:"palimpsest-composer-mode",order:20,inject:s=>({sessionId:s}),...t},Cd))),n.push(i.slots.inject("conversation.session.header.utilities",()=>i.slots.register({name:"conversation.session.header.utilities",id:"palimpsest-header-recall",order:-10,inject:s=>({sessionId:s}),...t},Rd))),n.push(i.slots.inject("sidebar.session.action",()=>i.slots.register({name:"sidebar.session.action",id:"palimpsest-selective-import",order:20,...t},vc))),()=>{for(let s=n.length-1;s>=0;s-=1)n[s]?.()}},"palimpsest: slots")}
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
