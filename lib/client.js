window.__ModuleLoader__.load({ id: "palimpsest", factory: (require) => {
var module = { exports: {} }; var exports = module.exports;
var $a=Object.create;var vt=Object.defineProperty;var Da=Object.getOwnPropertyDescriptor;var La=Object.getOwnPropertyNames;var Ra=Object.getPrototypeOf,_a=Object.prototype.hasOwnProperty;var Pa=(n,t)=>{for(var l in t)vt(n,l,{get:t[l],enumerable:!0})},Ht=(n,t,l,s)=>{if(t&&typeof t=="object"||typeof t=="function")for(let d of La(t))!_a.call(n,d)&&d!==l&&vt(n,d,{get:()=>t[d],enumerable:!(s=Da(t,d))||s.enumerable});return n};var Ea=(n,t,l)=>(l=n!=null?$a(Ra(n)):{},Ht(t||!n||!n.__esModule?vt(l,"default",{value:n,enumerable:!0}):l,n)),Ta=n=>Ht(vt({},"__esModule",{value:!0}),n);var Mo={};Pa(Mo,{apply:()=>Co,inject:()=>So,name:()=>No});module.exports=Ta(Mo);var pi=require("react");var h=Ea(require("react"),1),wa=require("react-dom");async function F(n,t={},l={}){let s=l.signal||l.timeoutMs?new AbortController:null,d=()=>s?.abort();l.signal?.addEventListener("abort",d,{once:!0}),l.signal?.aborted&&d();let m=l.timeoutMs?setTimeout(d,l.timeoutMs):null;try{let b=await fetch("/api/palimpsest/rpc",{method:"POST",signal:s?.signal,headers:{"Content-Type":"application/json"},credentials:"same-origin",body:JSON.stringify({method:n,params:t})}),C=await b.text(),x=null;try{x=C?JSON.parse(C):null}catch{throw new Error(`\u8BF7\u6C42 ${n} \u5931\u8D25\uFF08HTTP ${b.status}\uFF0C\u670D\u52A1\u8FD4\u56DE\u4E86\u975E JSON \u54CD\u5E94\uFF09`)}if(!b.ok||!x?.ok){let v=new Error(x?.error||`\u8BF7\u6C42 ${n} \u5931\u8D25\uFF08HTTP ${b.status}\uFF09`);throw v.code=x?.code||"",v}return x.result}finally{clearTimeout(m),l.signal?.removeEventListener("abort",d)}}async function Xt(n,{bodyId:t="",signal:l}={}){let s={"Content-Type":"application/octet-stream","X-Palimpsest-Filename":encodeURIComponent(n.name||"export.zip")};t&&(s["X-Palimpsest-Body-Id"]=t);let d=await fetch("/api/palimpsest/upload",{method:"POST",headers:s,credentials:"same-origin",body:n,signal:l}),m=await d.text(),b=null;try{b=m?JSON.parse(m):null}catch{throw new Error(`\u4E0A\u4F20\u6587\u4EF6\u5931\u8D25\uFF08HTTP ${d.status}\uFF0C\u670D\u52A1\u8FD4\u56DE\u4E86\u975E JSON \u54CD\u5E94\uFF09`)}if(!d.ok||!b?.ok)throw new Error(b?.error||`\u4E0A\u4F20\u6587\u4EF6\u5931\u8D25\uFF08HTTP ${d.status}\uFF09`);return b.result}var H=require("react"),na=require("react-dom");function Gt({jobId:n,request:t,onUpdate:l,onConnectionChange:s=()=>{},onMissing:d=()=>{},intervalMs:m=800,maxRetryMs:b=5e3,schedule:C=setTimeout,unschedule:x=clearTimeout}){let v=!1,w=!1,u=null,c=null,N=0,I=!1,L=async()=>{if(v)return;if(w){I=!0;return}w=!0,c=new AbortController;let p=!1;try{let $=await t(n,c.signal);if(v)return;N=0,s({connected:!0}),l($),p=!["running","paused"].includes($.status)}catch($){if(v)return;$?.code==="IMPORT_JOB_NOT_FOUND"||/未找到对应的导入任务/.test($?.message||"")?(p=!0,d($)):(N+=1,s({connected:!1,failures:N,error:$}))}finally{if(w=!1,p&&(v=!0),!v&&!p){let $=I?0:N?Math.min(b,m*2**Math.min(N,3)):m;I=!1,u=C(L,$)}}};return u=C(L,0),{refresh(){if(!v){if(u!==null&&x(u),u=null,w){I=!0;return}L()}},stop(){v=!0,u!==null&&x(u),c?.abort()}}}var rn=require("react");var ke=require("react/jsx-runtime"),Ba=n=>({user:"\u7528\u6237",assistant:"\u52A9\u624B",system:"\u7CFB\u7EDF",tool:"\u5DE5\u5177",legacy:"\u5386\u53F2\u6863\u6848"})[n]||"\u539F\u6587",Fa=n=>({reading:"\u8BFB\u53D6\u4E2D",waiting:"\u7B49\u5F85\u5B50\u7A97\u53E3",complete:"\u5DF2\u5B8C\u6210",failed:"\u5F85\u91CD\u8BD5"})[n]||"\u53C2\u8003\u7A97\u53E3";function qt(n,t){return`${n.segmentIndex?`\u4E3B\u7A97\u53E3 ${n.segmentIndex}/${n.totalSegments||n.segmentIndex}`:`\u53C2\u8003\u7A97\u53E3 ${t+1}`}${n.splitPath?` \xB7 \u5B50\u7A97\u53E3 ${n.splitPath}`:""} \xB7 ${Number(n.totalChars||0).toLocaleString()} \u5B57\u7B26 \xB7 ${Fa(n.state)}`}function It(n){if(!n)return"";let t=new Date(n);return Number.isNaN(t.getTime())?"":t.toLocaleString("zh-CN")}function zt({job:n,onHide:t}){let[l,s]=(0,rn.useState)(!0),[d,m]=(0,rn.useState)(""),[b,C]=(0,rn.useState)({id:"",offset:0}),[x,v]=(0,rn.useState)(null),[w,u]=(0,rn.useState)(!1),[c,N]=(0,rn.useState)(""),[I,L]=(0,rn.useState)(0),p=(0,rn.useRef)(null),$=n.previewDocuments||n.currentDocuments||[],R=new Map;for(let B of $){let T=B.conversationId||B.id;R.has(T)||R.set(T,[]),R.get(T).push(B)}let y=l?n.currentDocumentId||$[0]?.id||"":d,P=b.id===y?b.offset:0,j=$.find(B=>B.id===y),V=x?.id===y&&x.offset===P?x:null,S=V||(l?x:null);(0,rn.useEffect)(()=>{if(N(""),!n.id||!y){u(!1);return}let B=!0,T=new AbortController;return u(!0),F("import:previewJobDocument",{jobId:n.id,documentId:y,offset:P},{signal:T.signal,timeoutMs:15e3}).then(se=>{B&&v(se)}).catch(se=>{B&&N(se.name==="AbortError"?"\u8BFB\u53D6\u539F\u6587\u8D85\u65F6\u6216\u8FDE\u63A5\u4E2D\u65AD\uFF0C\u8BF7\u91CD\u8BD5\u3002":se.message||"\u8BFB\u53D6\u539F\u6587\u5931\u8D25")}).finally(()=>{B&&u(!1)}),()=>{B=!1,T.abort()}},[n.id,y,P,I]),(0,rn.useEffect)(()=>{p.current&&(p.current.scrollTop=0)},[V]);let g=B=>C({id:y,offset:B}),k=!l&&y&&!j;return(0,ke.jsxs)("aside",{className:"plm-imp-run-preview","aria-label":"\u6B63\u5728\u5206\u6790\u7684\u804A\u5929\u539F\u6587",children:[(0,ke.jsxs)("div",{className:"plm-import-preview-heading",children:[(0,ke.jsxs)("div",{children:[(0,ke.jsx)("strong",{children:"\u5206\u6790\u539F\u6587"}),(0,ke.jsxs)("div",{className:"plm-field-hint",children:[n.sourceConversationCount||R.size," \u4E2A\u4F1A\u8BDD",n.sourceWindowCount?` \xB7 ${n.sourceWindowCount} \u4E2A\u4E3B\u7A97\u53E3`:""," \xB7 \u6309\u539F\u6587\u8303\u56F4\u5206\u6BB5\u663E\u793A"]})]}),(0,ke.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm plm-btn-subtle",onClick:t,"aria-label":"\u6536\u8D77\u5206\u6790\u539F\u6587",children:"\u6536\u8D77"})]}),(0,ke.jsxs)("label",{className:"plm-import-preview-follow",children:[(0,ke.jsx)("input",{type:"checkbox",checked:l,onChange:B=>{s(B.target.checked),B.target.checked||m(y),C({id:"",offset:0})}}),"\u8DDF\u968F\u5F53\u524D\u5206\u6790"]}),y&&(0,ke.jsxs)("label",{className:"plm-field",children:[(0,ke.jsxs)("span",{className:"plm-field-label",children:["\u539F\u6587\u7A97\u53E3",$.length>1?`\uFF08${$.length} \u4E2A\u53EF\u67E5\u770B\u5206\u6BB5\uFF09`:""]}),(0,ke.jsxs)("select",{className:"plm-input","aria-label":"\u9009\u62E9\u5206\u6790\u539F\u6587",value:y,onChange:B=>{s(!1),m(B.target.value),C({id:"",offset:0})},children:[[...R.values()].map((B,T)=>(0,ke.jsx)("optgroup",{label:`${B[0].title} \xB7 \u4F1A\u8BDD ${T+1}`,children:B.map((se,Ne)=>(0,ke.jsx)("option",{value:se.id,children:qt(se,Ne)},se.id))},B[0].conversationId||B[0].id)),k&&(0,ke.jsx)("option",{value:y,children:V?.title||"\u5DF2\u9009\u62E9\u7684\u804A\u5929\u7A97\u53E3"})]})]}),(0,ke.jsxs)("div",{className:"plm-import-preview-content",ref:p,"aria-busy":w,tabIndex:0,"aria-label":"\u804A\u5929\u539F\u6587\u5185\u5BB9",children:[!y&&(0,ke.jsx)("div",{className:"plm-import-preview-empty",role:"status",children:"\u5F53\u524D\u9636\u6BB5\u5C1A\u672A\u63D0\u4F9B\u539F\u6587\uFF0C\u5F00\u59CB\u8BFB\u53D6\u540E\u4F1A\u81EA\u52A8\u663E\u793A\u3002"}),w&&!S&&(0,ke.jsx)("div",{className:"plm-import-preview-empty",role:"status",children:"\u6B63\u5728\u8BFB\u53D6\u804A\u5929\u539F\u6587\u2026"}),c&&(0,ke.jsxs)("div",{className:"plm-import-preview-empty",role:"status",children:[(0,ke.jsx)("p",{children:c}),(0,ke.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>L(B=>B+1),children:"\u91CD\u8BD5\u8BFB\u53D6"})]}),S&&(0,ke.jsxs)(ke.Fragment,{children:[(0,ke.jsxs)("div",{className:"plm-import-preview-meta",children:[S.title,(0,ke.jsx)("br",{}),qt({...S,state:j?.state},$.findIndex(B=>B.id===S.id)),(0,ke.jsx)("br",{}),It(S.startTime),S.endTime&&S.endTime!==S.startTime?` \u2014 ${It(S.endTime)}`:"",(0,ke.jsx)("br",{}),S.messageCount," \u6761\u6D88\u606F\u7247\u6BB5 \xB7 ",S.totalChars.toLocaleString()," \u5B57\u7B26"]}),S.sample.map((B,T)=>(0,ke.jsxs)("article",{className:"plm-import-preview-message",children:[(0,ke.jsxs)("div",{className:"plm-import-preview-message-meta",children:[(0,ke.jsx)("strong",{children:Ba(B.role)}),(0,ke.jsx)("span",{children:It(B.timestamp)}),(0,ke.jsx)("span",{className:B.ownership==="context"?"plm-import-preview-context":"",children:B.ownership==="context"?"\u4EC5\u4F5C\u4E0A\u4E0B\u6587":"\u4E3B\u5206\u6790\u8303\u56F4"})]}),(0,ke.jsx)("div",{className:"plm-import-preview-text",children:B.text})]},`${B.messageId}-${B.rangeStart}-${T}`)),!S.sample.length&&(0,ke.jsx)("div",{className:"plm-import-preview-empty",children:"\u5F53\u524D\u7A97\u53E3\u6CA1\u6709\u6587\u672C\u5185\u5BB9\u3002"})]})]}),S&&(0,ke.jsxs)("div",{className:"plm-import-preview-pagination",children:[(0,ke.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",disabled:!V||V.offset===0,onClick:()=>g(V.previousOffset),children:"\u4E0A\u4E00\u9875"}),(0,ke.jsxs)("span",{"aria-live":"polite",children:[S.totalChars?S.offset+1:0,"\u2013",S.end," / ",S.totalChars]}),(0,ke.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",disabled:!V||V.nextOffset===null,onClick:()=>g(V.nextOffset),children:"\u4E0B\u4E00\u9875"})]})]})}var Cn=require("react"),Me=require("react/jsx-runtime");function Wa(n){if(!n)return"\u672A\u77E5\u65F6\u95F4";let t=new Date(n);return Number.isNaN(t.getTime())?"\u672A\u77E5\u65F6\u95F4":t.toLocaleString("zh-CN")}function ja(n){return n.stalled?"\u7591\u4F3C\u5361\u4F4F":n.status==="running"?"\u8FDB\u884C\u4E2D":n.status==="paused"?"\u5DF2\u6682\u505C":n.status==="done"?"\u5DF2\u5B8C\u6210":n.status==="cancelled"?"\u5DF2\u53D6\u6D88 \xB7 \u53EF\u7EE7\u7EED":n.status==="error"?"\u5931\u8D25 \xB7 \u53EF\u7EE7\u7EED":"\u53EF\u7EE7\u7EED"}function At({records:n,loading:t,error:l,busyId:s,onRefresh:d,onOpen:m,onDelete:b}){let[C,x]=(0,Cn.useState)(()=>new Set),[v,w]=(0,Cn.useState)([]),[u,c]=(0,Cn.useState)(!0),N=(0,Cn.useMemo)(()=>n.filter(y=>C.has(y.id)),[n,C]),I=n.filter(y=>v.includes(y.id)),L=n.length>0&&n.slice(0,50).every(y=>C.has(y.id));(0,Cn.useEffect)(()=>{x(y=>new Set([...y].filter(P=>n.some(j=>j.id===P))))},[n]);let p=()=>{x(L?new Set:new Set(n.slice(0,50).map(y=>y.id)))},$=y=>{s||!y.length||(c(!0),w(y))},R=async()=>{if(!v.length||s)return;let y=v;w([]),await b(y,{purge:u,force:I.some(P=>["running","paused"].includes(P.status))}),x(P=>new Set([...P].filter(j=>!y.includes(j))))};return(0,Me.jsxs)("section",{className:"plm-import-history","aria-label":"\u6700\u8FD1\u5206\u6790",children:[(0,Me.jsxs)("div",{className:"plm-import-history-heading",children:[(0,Me.jsxs)("div",{children:[(0,Me.jsxs)("div",{className:"plm-imp-h2",children:["\u6700\u8FD1\u5206\u6790",n.length>0?`\uFF08${n.length}\uFF09`:""]}),(0,Me.jsx)("div",{className:"plm-imp-meta",children:"\u7EE7\u7EED\u4E0A\u6B21\u8FDB\u5EA6\u6216\u67E5\u770B\u6210\u679C\uFF0C\u5DF2\u5B8C\u6210\u5206\u6BB5\u81EA\u52A8\u590D\u7528"})]}),(0,Me.jsxs)("div",{className:"plm-import-history-tools",children:[n.length>0&&(0,Me.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",disabled:!!s,onClick:p,children:L?"\u53D6\u6D88\u5168\u9009":"\u5168\u9009"}),N.length>0&&(0,Me.jsxs)("button",{type:"button",className:"plm-btn plm-btn-sm plm-btn-danger-quiet",disabled:!!s,onClick:()=>$(N.map(y=>y.id)),children:["\u5220\u9664\u6240\u9009\uFF08",N.length,"\uFF09"]}),(0,Me.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",disabled:t||!!s,onClick:d,children:t?"\u67E5\u627E\u4E2D\u2026":"\u5237\u65B0"})]})]}),l&&(0,Me.jsx)("div",{className:"plm-imp-meta",style:{color:"var(--plm-danger)"},role:"status",children:l}),!t&&!l&&!n.length&&(0,Me.jsx)("div",{className:"plm-import-history-empty",children:"\u6682\u65E0\u6700\u8FD1\u5206\u6790\u8BB0\u5F55\uFF0C\u4E0A\u4F20\u65B0\u6587\u4EF6\u540E\u4F1A\u81EA\u52A8\u51FA\u73B0\u5728\u8FD9\u91CC\u3002"}),n.length>0&&(0,Me.jsx)("div",{className:"plm-import-history-list",role:"list","aria-label":"\u5206\u6790\u8BB0\u5F55",children:n.slice(0,50).map(y=>{let P=v.includes(y.id),j=["running","paused"].includes(y.status),V=y.sourceWindowIds?.length||y.total||0;return(0,Me.jsxs)("div",{className:"plm-import-history-card",role:"listitem",children:[(0,Me.jsxs)("div",{className:"plm-import-history-main",children:[(0,Me.jsx)("input",{"aria-label":`\u9009\u62E9${y.sourceName||"\u5206\u6790\u8BB0\u5F55"}`,type:"checkbox",checked:C.has(y.id),onChange:S=>x(g=>{let k=new Set(g);return S.target.checked?k.add(y.id):k.delete(y.id),k})}),(0,Me.jsxs)("div",{className:"plm-import-history-info",children:[(0,Me.jsx)("div",{className:"plm-import-history-title",title:y.sourceName||"\u804A\u5929\u8BB0\u5F55\u5206\u6790",children:y.sourceName||"\u804A\u5929\u8BB0\u5F55\u5206\u6790"}),(0,Me.jsxs)("div",{className:"plm-import-history-sub",children:[(0,Me.jsxs)("span",{className:"plm-import-history-status",children:[(0,Me.jsx)("i",{className:y.status==="done"?"complete":j?"active":"idle","aria-hidden":"true"}),ja(y)]}),(0,Me.jsx)("span",{children:"\xB7"}),(0,Me.jsxs)("span",{children:[y.archivedSegments||0,"/",V," \u7A97\u53E3"]}),(0,Me.jsx)("span",{children:"\xB7"}),(0,Me.jsx)("span",{children:Wa(y.updatedAt||y.createdAt)})]})]})]}),(0,Me.jsx)("div",{className:"plm-import-history-actions",children:P&&v[0]!==y.id?(0,Me.jsx)("span",{className:"plm-imp-meta",children:"\u5C06\u4E00\u5E76\u5220\u9664"}):P?(0,Me.jsxs)(Me.Fragment,{children:[(0,Me.jsxs)("label",{className:"plm-import-purge-option",children:[(0,Me.jsx)("input",{type:"checkbox",checked:u,onChange:S=>c(S.target.checked)}),"\u6E05\u9664\u7F13\u5B58"]}),(0,Me.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm plm-btn-danger-quiet",disabled:!!s,onClick:R,children:j?"\u53D6\u6D88\u5E76\u5220\u9664":"\u786E\u8BA4\u5220\u9664"}),(0,Me.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>w([]),children:"\u4FDD\u7559"})]}):(0,Me.jsxs)(Me.Fragment,{children:[(0,Me.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm plm-btn-primary",disabled:!!s,onClick:()=>m(y),children:s===y.id?"\u5904\u7406\u4E2D\u2026":j?"\u67E5\u770B\u8FDB\u5EA6":"\u6253\u5F00"}),(0,Me.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm plm-btn-danger-quiet",disabled:!!s,onClick:()=>$([y.id]),"aria-label":`\u5220\u9664${y.sourceName||"\u5206\u6790\u8BB0\u5F55"}`,children:j?"\u53D6\u6D88":"\u5220\u9664"})]})})]},y.id)})})]})}var Mn=require("react");function Ut(){let n=(0,Mn.useRef)(!0),t=(0,Mn.useRef)(new Set),l=(0,Mn.useRef)(new Map);return(0,Mn.useEffect)(()=>(n.current=!0,()=>{n.current=!1;for(let s of t.current)s.abort();t.current.clear(),l.current.clear()}),[]),(0,Mn.useCallback)(async(s,d)=>{if(!n.current||l.current.has(s))return;let m=new AbortController;l.current.set(s,m),t.current.add(m);try{return await d({signal:m.signal,isCurrent:()=>n.current&&!m.signal.aborted})}finally{t.current.delete(m),l.current.get(s)===m&&l.current.delete(s)}},[])}var $t=new Set,yt=new Map,et=new Set,bt=new Map,tt={defaultMode:"body",defaultBodyId:"default",defaultMergePolicy:"auto",bodies:[]},nt="",Vt=!1;function Oa(n,t){return!n||!t?n!==t:n.mode!==t.mode||n.locked!==t.locked||n.bodyId!==t.bodyId||n.bodyName!==t.bodyName||n.lastRecall?.at!==t.lastRecall?.at||n.lastRecall?.hitsCount!==t.lastRecall?.hitsCount||n.lastRecall?.factsCount!==t.lastRecall?.factsCount}function at(){for(let n of $t)try{n()}catch{}}function xt(n){return $t.add(n),()=>$t.delete(n)}function Dt(n,t){let l=String(n||"__default__"),s=t?!et.has(l):et.has(l);t?et.add(l):et.delete(l),s&&at()}function Yt(n){return et.has(String(n||"__default__"))}function wt(){return tt}function ot(){return nt||tt.defaultBodyId||tt.bodies[0]?.id||"default"}function $n(n){n&&(nt=n,at())}function Jt(n){return yt.get(String(n||"__default__"))||null}async function mn({signal:n}={}){let t=await F("bodies:list",{},{signal:n});return tt=t,Vt=!0,(!nt||!t.bodies.some(l=>l.id===nt))&&(nt=t.defaultBodyId||t.bodies[0]?.id||"default"),at(),t}async function Kt(){return Vt?tt:mn()}async function Dn(n){let t=String(n||"__default__"),l=yt.get(t),s=await F("session:getState",{sessionId:t});return yt.set(t,s),Oa(l,s)&&at(),s}function Qt(n){if(!n)return()=>{};let t=String(n),l=bt.get(t);return l||(l={refs:0,timer:setInterval(()=>{typeof document<"u"&&document.visibilityState==="hidden"||Dn(t).catch(()=>{})},4e3)},bt.set(t,l)),l.refs+=1,()=>{let s=bt.get(t);s&&(s.refs-=1,s.refs<=0&&(clearInterval(s.timer),bt.delete(t)))}}async function Zt(n,t){let l=String(n||"__default__"),s=await F("session:setState",{sessionId:l,...t});return yt.set(l,s),at(),s}var i=require("react/jsx-runtime");function Lt(n){if(!n)return"\u672A\u77E5\u65F6\u95F4";let t=new Date(n);if(Number.isNaN(t.getTime()))return"\u672A\u77E5\u65F6\u95F4";let l=s=>String(s).padStart(2,"0");return`${t.getFullYear()}-${l(t.getMonth()+1)}-${l(t.getDate())}`}function ea(n){return n==="deepseek-v3-zip"?"DeepSeek \u5B98\u65B9\u5BFC\u51FA v3":n==="archive-zip"?"ZIP \u5BFC\u51FA\u5305":n==="json"?"JSON \u5BFC\u51FA":n==="text"?"\u6587\u672C\u804A\u5929\u8BB0\u5F55":""}function kt({initialBodyId:n="",onClose:t,onCompleted:l}){let[s,d]=(0,H.useState)(1),[m,b]=(0,H.useState)(()=>wt().bodies||[]),[C,x]=(0,H.useState)(()=>n||ot()),[v,w]=(0,H.useState)([]),[u,c]=(0,H.useState)("~/Palimpsest-Imports"),[N,I]=(0,H.useState)("~/Palimpsest-Imports/memory-archive"),[L,p]=(0,H.useState)("~/Palimpsest-Imports/memory-archive"),[$,R]=(0,H.useState)(null),[y,P]=(0,H.useState)(!1),[j,V]=(0,H.useState)(!1),[S,g]=(0,H.useState)(!1),[k,B]=(0,H.useState)("existing"),[T,se]=(0,H.useState)(""),[Ne,ve]=(0,H.useState)(""),[pe,me]=(0,H.useState)(!1),[ne,he]=(0,H.useState)(!1),[le,Ae]=(0,H.useState)(!1),[E,Y]=(0,H.useState)(!1),J=(0,H.useRef)(!1),A=(0,H.useRef)(0),fe=(0,H.useRef)(t),Te=(0,H.useRef)(l);fe.current=t,Te.current=l;let[Se,Ce]=(0,H.useState)(""),[f,O]=(0,H.useState)(""),[X,oe]=(0,H.useState)(""),[ce,de]=(0,H.useState)(""),[be,Re]=(0,H.useState)(""),[ye,_e]=(0,H.useState)([]),[ue,Xe]=(0,H.useState)(!1),[D,K]=(0,H.useState)(""),[U,Fe]=(0,H.useState)(!1),[Q,re]=(0,H.useState)(!1),[G,Z]=(0,H.useState)("default"),[q,$e]=(0,H.useState)(()=>new Set),[Ie,Ge]=(0,H.useState)(""),[Be,Pe]=(0,H.useState)(null),[en,He]=(0,H.useState)(!1),[xe,We]=(0,H.useState)({}),[Ye,Je]=(0,H.useState)({available:!0,options:[],defaultSelection:null}),[qe,pn]=(0,H.useState)("__default__"),[r,Le]=(0,H.useState)(null),[kn,we]=(0,H.useState)(""),[st,Nn]=(0,H.useState)(""),[On,Hn]=(0,H.useState)(!0),[St,_n]=(0,H.useState)([]),[pt,Xn]=(0,H.useState)(!1),[dt,gn]=(0,H.useState)(""),[Pn,En]=(0,H.useState)(""),[sn,hn]=(0,H.useState)(""),In=(0,H.useRef)(null),Ve=Ut(),Gn=(0,H.useRef)(""),Qe=(0,H.useRef)(""),[qn,Sn]=(0,H.useState)(""),vn=(0,H.useCallback)(()=>{if(r?.status==="running"||r?.status==="paused"){Sn(r.status==="paused"?"\u4EFB\u52A1\u5DF2\u6682\u505C\u3002\u5173\u95ED\u7A97\u53E3\u540E\u4ECD\u53EF\u4ECE\u6700\u8FD1\u5206\u6790\u7EE7\u7EED\u5904\u7406\u3002":"\u4EFB\u52A1\u4F1A\u5728\u540E\u53F0\u7EE7\u7EED\u8FD0\u884C\u3002");return}if(ue||S||ne){Sn(ue?"\u6B63\u5728\u8BFB\u53D6\u6765\u6E90\u3002\u5173\u95ED\u7A97\u53E3\u4F1A\u505C\u6B62\u672C\u6B21\u8BFB\u53D6\u3002":"\u5F53\u524D\u64CD\u4F5C\u4ECD\u5728\u8FDB\u884C\uFF0C\u5173\u95ED\u7A97\u53E3\u4F1A\u4E2D\u6B62\u672A\u5B8C\u6210\u7684\u8BF7\u6C42\u3002");return}fe.current?.()},[r?.status,ue,S,ne]),nn=()=>Ve("history",async({signal:o,isCurrent:M})=>{Xn(!0),gn("");try{let z=await F("import:listAnalyses",{},{signal:o,timeoutMs:2e4});M()&&_n(z.analyses||[])}catch(z){M()&&gn(z.message||"\u8BFB\u53D6\u6700\u8FD1\u5206\u6790\u5931\u8D25")}finally{M()&&Xn(!1)}});(0,H.useEffect)(()=>{nn()},[]),(0,H.useEffect)(()=>{we("")},[s]);let Un=o=>Ve(`history-open:${o.id}`,async({signal:M,isCurrent:z})=>{if(!(Pn||ne)){En(o.id),we(""),Nn("");try{let _=await F("import:openAnalysis",{analysisId:o.id},{signal:M,timeoutMs:2e4});if(!z())return;_.bodyId&&x(_.bodyId),_.archiveDir&&p(_.archiveDir),pn(_.modelOverride?.provider&&_.modelOverride?.model?`${_.modelOverride.provider}::${_.modelOverride.model}`:"__default__"),hn(o.id),P(!0),Le(_),Hn(!0),d(3),_.status==="done"&&Te.current?.(_.result)}catch(_){z()&&we(_.message||"\u6253\u5F00\u5206\u6790\u8BB0\u5F55\u5931\u8D25")}finally{z()&&En("")}}}),mt=(o,{purge:M=!1,force:z=!1}={})=>Ve("history-delete",async({signal:_,isCurrent:te})=>{if(!(!o.length||Pn||ne)){En(o[0]),gn("");try{if(await F("import:deleteAnalysis",{analysisIds:o,purge:M,force:z},{signal:_,timeoutMs:3e4}),!te())return;_n(je=>je.filter(Ee=>!o.includes(Ee.id))),o.includes(sn)&&(Qe.current="",hn(""),P(!1),Le(null),d(1)),nn()}catch(je){te()&&gn(je?.message||"\u5220\u9664\u5206\u6790\u8BB0\u5F55\u5931\u8D25")}finally{te()&&En("")}}});(0,H.useEffect)(()=>{Ve("initial-load",async({signal:o,isCurrent:M})=>{let[z,_,te]=await Promise.allSettled([mn({signal:o}),F("curator:listModels",{},{signal:o}),F("import:listWorkspaces",{},{signal:o})]);if(M()){if(z.status==="fulfilled"){let je=z.value,Ee=je.bodies||[];b(Ee),Ee.length>0&&(!C||!Ee.some(un=>un.id===C))&&x(je.defaultBodyId||Ee[0].id)}if(_.status==="fulfilled"&&Je(_.value),te.status==="fulfilled"){let je=te.value,Ee=je?.workspaces||[],un=je?.defaultImportDir||"~/Palimpsest-Imports",ht=je?.defaultArchiveDir||`${un}/memory-archive`;if(w(Ee),c(un),I(ht),p(ht),ve(un),V(!!je?.canPickDirectory),ht){let xn=await F("import:inspectArchive",{archiveDir:ht},{signal:o}).catch(()=>null);M()&&xn?.exists&&xn?.completedSegments>0&&R(xn)}let jt=xn=>String(xn||"").trim().replace(/\/+$/,""),Zn="";try{Zn=jt(window.localStorage?.getItem("palimpsest:lastWorkspaceCwd")||"")}catch{}let Mt=Zn?Ee.find(xn=>jt(xn.path)===Zn):null,Ot=Mt||Ee.find(xn=>xn.exists!==!1)||Ee[0];Mt?.path?(B("existing"),se(Mt.path)):Zn?(B("custom"),ve(Zn)):Ot?.path?(B("existing"),se(Ot.path)):(B("custom"),se(un))}else B("custom"),se("~/Palimpsest-Imports"),ve("~/Palimpsest-Imports")}})},[]),(0,H.useEffect)(()=>{let o=M=>{M.key==="Escape"&&(M.preventDefault(),vn())};return document.addEventListener("keydown",o,!0),()=>document.removeEventListener("keydown",o,!0)},[vn]);let cn=r?.id||"",Tn=r?.status||"";(0,H.useEffect)(()=>{cn&&(Qe.current=cn)},[cn]),(0,H.useEffect)(()=>{if(!cn||!["running","paused"].includes(Tn))return;let o=Gt({jobId:cn,request:(M,z)=>F("import:getJob",{jobId:M},{signal:z,timeoutMs:15e3}),onUpdate:M=>{let z=Gn.current;Gn.current=M.status,Le(M),(M.status!=="running"||!M.pauseRequested)&&Y(!1),["running","paused"].includes(M.status)||Ae(!1),M.status==="done"&&Te.current?.(M.result),["done","error","cancelled"].includes(M.status)&&["running","paused"].includes(z)&&nn()},onConnectionChange:({connected:M,error:z})=>Nn(M?"":z?.message||"\u8FDE\u63A5\u6682\u65F6\u4E2D\u65AD"),onMissing:()=>{Nn(""),we("\u540E\u53F0\u4EFB\u52A1\u5DF2\u91CD\u542F\uFF0C\u5DF2\u5B58\u6863\u7684\u5206\u6790\u6210\u679C\u4ECD\u4FDD\u7559\uFF1B\u53EF\u7EE7\u7EED\u5904\u7406\u6216\u91CD\u65B0\u8BFB\u53D6\u5B58\u6863\u3002"),Le(M=>M&&{...M,status:"error",error:"\u540E\u53F0\u4EFB\u52A1\u5DF2\u91CD\u542F"}),Ae(!1),Y(!1)}});return In.current=o,()=>{o.stop(),In.current===o&&(In.current=null)}},[cn,Tn]);let ct=()=>Ve("parse",async({signal:o,isCurrent:M})=>{if(!ue){we(""),Xe(!0);try{let z=await F("import:listDshSessions",{bodyId:C||void 0},{signal:o});if(!M())return;let _=z.sessions||[];if(_.length===0){we("\u5F53\u524D\u8F6F\u4EF6\u91CC\u8FD8\u6CA1\u6709\u53EF\u8BFB\u53D6\u7684\u5386\u53F2\u5BF9\u8BDD\uFF0C\u53EF\u4EE5\u76F4\u63A5\u4E0A\u4F20\u804A\u5929\u8BB0\u5F55\u538B\u7F29\u5305\u3002");return}O(""),P(!1),hn(""),Qe.current="",Le(null),oe("\u672C\u673A\u5DF2\u6709\u5386\u53F2\u5BF9\u8BDD"),_e(_),$e(new Set),We({}),Ge(""),Pe(null),d(2)}catch(z){M()&&we(z.message)}finally{M()&&Xe(!1)}}}),Vn=o=>{Qe.current="",P(!1),hn(""),O(o.batchId),oe(o.filename),de(o.format||""),_e(o.conversations||[]),$e(new Set),We({}),K(""),Fe(!1),Le(null),Ge(""),Pe(null),re(!1),Z("default"),d(2)},Yn=o=>Ve("parse",async({signal:M,isCurrent:z})=>{if(!ue&&o){if(o.size>1024*1024*1024){we("\u6240\u9009\u6587\u4EF6\u8D85\u8FC7 1GB \u4E0A\u9650\uFF0C\u8BF7\u68C0\u67E5\u6587\u4EF6\u540E\u91CD\u8BD5");return}we(""),Xe(!0);try{let _=await Xt(o,{bodyId:C||"",signal:M});if(!z())return;Vn(_)}catch(_){z()&&we(_.message)}finally{z()&&Xe(!1)}}}),Jn=()=>Ve("parse",async({signal:o,isCurrent:M})=>{if(ue)return;let z=be.trim();if(z){we(""),Xe(!0);try{let _=await F("import:parseLocalPath",{bodyId:C||void 0,filePath:z},{signal:o});if(!M())return;Vn(_)}catch(_){M()&&we(_.message)}finally{M()&&Xe(!1)}}}),ut=o=>{let M=++A.current;return Ge(o.id),He(!0),Pe(null),we(""),Ve(`preview:${M}`,async({signal:z,isCurrent:_})=>{try{let te=await F("import:previewConversation",{batchId:f||void 0,conversationId:f?o.id:void 0,sessionId:f?void 0:o.id},{signal:z});if(!_()||M!==A.current)return;Pe(te),te&&o.lazy&&_e(je=>je.map(Ee=>Ee.id===o.id?{...Ee,title:te.title||Ee.title,messageCount:te.messageCount??Ee.messageCount,totalChars:te.totalChars??Ee.totalChars,estimatedChunks:te.estimatedChunks??Ee.estimatedChunks,attachmentCount:te.attachmentCount??Ee.attachmentCount,isLong:te.isLong??Ee.isLong,preview:te.preview||Ee.preview,lazy:!1}:Ee))}catch(te){if(!_()||M!==A.current)return;we(te.message)}finally{_()&&M===A.current&&He(!1)}})},Kn=(0,H.useMemo)(()=>ye.some(o=>o.pinned),[ye]),Bn=(0,H.useMemo)(()=>{let o=D.trim().toLowerCase(),M=ye.filter(z=>U&&z.alreadyImported||Q&&!z.pinned?!1:o?String(z.title||"").toLowerCase().includes(o)||String(z.preview||"").toLowerCase().includes(o):!0);return G==="recent"?[...M].sort((z,_)=>String(_.updatedAt||_.createdAt).localeCompare(String(z.updatedAt||z.createdAt))):G==="messages"?[...M].sort((z,_)=>(_.messageCount||0)-(z.messageCount||0)):M},[ye,D,U,Q,G]),ft=o=>{$e(M=>{let z=new Set(M);return z.has(o)?z.delete(o):z.add(o),z})},dn=(0,H.useMemo)(()=>ye.filter(o=>q.has(o.id)),[ye,q]),De=k==="custom"?Ne.trim()||u:T||v[0]?.path||u,ge=o=>({extractMemory:m.length>0,saveToDsh:!!o,bindToBody:m.length>0}),ze=o=>xe[o]||ge(!!f),zn=(o,M)=>{We(z=>{let _=z[o]||ge(!!f);return{...z,[o]:{..._,...M}}})},an=o=>{We(M=>{let z={...M};for(let _ of dn){let te=z[_.id]||ge(!!f);z[_.id]=typeof o=="function"?{...te,...o(te)}:{...te,...o}}return z})},Oe=(0,H.useMemo)(()=>{let o=0,M=0,z=!1,_=0,te=0,je=0;for(let Ee of dn){let un=xe[Ee.id]||ge(!!f);un.extractMemory&&!Ee.archived&&m.length>0&&(o+=1,Number(Ee.estimatedChunks)>0&&(M+=Number(Ee.estimatedChunks),z=!0)),f&&un.saveToDsh&&(_+=1,un.bindToBody&&m.length>0?je+=1:te+=1)}return{extractCount:o,extractSegments:M,hasKnownExtractSegments:z,saveDshCount:_,statelessCount:te,bindBodyCount:je}},[dn,xe,f,m.length]),Qn=(0,H.useMemo)(()=>dn.reduce((o,M)=>o+(Number(M.estimatedChunks)>0?Number(M.estimatedChunks):0),0),[dn]),An=o=>{r?.status==="running"||ne||$e(M=>{let z=new Set(M);return z.delete(o),z.size===0&&d(2),z})},Ue=r?.status==="running"||r?.status==="paused",bn=()=>{if(qe==="__default__")return null;let[o,M]=qe.split("::");return o&&M?{provider:o,model:M}:null},gt=(o=!1)=>Ve("job-start",async({signal:M,isCurrent:z})=>{if(ne||Ue&&!o)return;we(""),he(!0),Ae(!1),Y(!1);let _=bn(),te=dn.map(je=>{let Ee=ze(je.id);return{id:je.id,extractMemory:!!(Ee.extractMemory&&m.length>0),saveToDsh:!!(f&&Ee.saveToDsh),bindToBody:!!(Ee.bindToBody&&m.length>0)}});try{if(De)try{window.localStorage?.setItem("palimpsest:lastWorkspaceCwd",String(De).replace(/\/+$/,""))}catch{}let je=await F("import:startExtract",{bodyId:C||void 0,resumeJobId:r?.id||Qe.current||void 0,batchId:f||void 0,conversationIds:f?[...q]:void 0,dshSessionIds:f?void 0:[...q],sessionPlans:te,extractToMemory:Oe.extractCount>0,saveToDshSessions:Oe.saveDshCount>0,workspaceCwd:De||void 0,archiveDir:L.trim()||N,modelOverride:_},{signal:M});if(!z())return;Nn(""),Le(je),je.status==="done"&&(Te.current?.(je.result),nn())}catch(je){z()&&we(je.message)}finally{z()&&he(!1)}}),Ct=()=>Ve("job-pause",async({signal:o,isCurrent:M})=>{if(!(!r?.id||r.status!=="running"||E||r.pauseRequested)){Y(!0);try{let z=await F("import:pauseJob",{jobId:r.id},{signal:o});if(!M())return;Le(z),["done","error","cancelled"].includes(z.status)&&nn()}catch(z){M()&&(we(z?.message||"\u6682\u505C\u4EFB\u52A1\u5931\u8D25"),Y(!1))}}}),a=()=>Ve("job-resume",async({signal:o,isCurrent:M})=>{if(!(!r?.id||r.status!=="paused"||E)){Y(!0);try{let z=await F("import:resumeJob",{jobId:r.id},{signal:o});if(!M())return;Le(z)}catch(z){if(!M())return;we(z?.message||"\u6062\u590D\u4EFB\u52A1\u5931\u8D25"),(z?.code==="IMPORT_JOB_LOST"||z?.code==="IMPORT_JOB_NOT_FOUND")&&Le(_=>_&&{..._,status:"error",error:z.message})}finally{M()&&Y(!1)}}}),W=()=>Ve("job-cancel",async({signal:o,isCurrent:M})=>{if(!(!r?.id||!Ue||le)){Ae(!0);try{let z=await F("import:cancelJob",{jobId:r.id},{signal:o});if(!M())return;Le(z),["done","error","cancelled"].includes(z.status)&&nn()}catch(z){M()&&(we(z?.message||"\u53D6\u6D88\u4EFB\u52A1\u5931\u8D25"),Ae(!1))}}}),ee=()=>Ve("job-retry-stalled",async({signal:o,isCurrent:M})=>{if(!(!r?.id||!r.stalled||le||ne)){Ae(!0),we("");try{let z=await F("import:cancelJob",{jobId:r.id},{signal:o});if(!M())return;if(Le(z),Ae(!1),sn){he(!0);let _=await F("import:continueAnalysis",{analysisId:sn,bodyId:C||void 0,modelOverride:bn()},{signal:o});if(!M())return;Le(_),_.status==="done"&&nn()}else if(y){he(!0);let _=await F("import:commitArchive",{bodyId:C||void 0,archiveDir:r.archiveDir||L||N,resumeJobId:r.id,modelOverride:bn()},{signal:o});if(!M())return;Le(_),_.status==="done"&&nn()}else return await gt(!0)}catch(z){M()&&we(z?.message||"\u91CD\u8BD5\u5F53\u524D\u6B65\u9AA4\u5931\u8D25")}finally{M()&&(Ae(!1),he(!1))}}}),ie=(o="")=>Ve("archive-inspect",async({signal:M,isCurrent:z})=>{let _=String(o||L||N).trim();if(_){we("");try{let te=await F("import:inspectArchive",{archiveDir:_},{signal:M});if(!z())return;R(te),(!te?.exists||!te?.completedSegments)&&we("\u8BE5\u6587\u4EF6\u5939\u4E2D\u5C1A\u672A\u627E\u5230\u5DF2\u5B58\u6863\u7684\u5206\u6BB5\u5206\u6790\u6570\u636E\uFF08segments/seg-*.json\uFF09")}catch(te){z()&&we(te?.message||"\u626B\u63CF\u5B58\u6863\u76EE\u5F55\u5931\u8D25")}}}),Ke=()=>Ve("analysis-continue",async({signal:o,isCurrent:M})=>{if(!(!sn||ne||Ue)){he(!0),we(""),Nn("");try{let z=await F("import:continueAnalysis",{analysisId:sn,bodyId:C||void 0,modelOverride:bn()},{signal:o});if(!M())return;Le(z),z.status==="done"&&(Te.current?.(z.result),nn())}catch(z){M()&&we(z.message||"\u6062\u590D\u5206\u6790\u5931\u8D25")}finally{M()&&he(!1)}}}),tn=(o="")=>Ve("archive-commit",async({signal:M,isCurrent:z})=>{if(sn&&y)return Ke();let _=String(o||r?.archiveDir||L||N).trim();if(!(!_||ne)){we(""),he(!0);try{if(r?.id&&r.status==="paused"&&(await F("import:cancelJob",{jobId:r.id},{signal:M}).catch(()=>{}),!z()))return;P(!0),d(3);let te=await F("import:commitArchive",{bodyId:C||void 0,archiveDir:_,resumeJobId:y&&r?.id||void 0,modelOverride:bn()},{signal:M});if(!z())return;Nn(""),Le(te),te.status==="done"&&(Te.current?.(te.result),nn())}catch(te){z()&&we(te?.message||"\u4ECE\u5B58\u6863\u5BFC\u5165\u8BB0\u5FC6\u5931\u8D25")}finally{z()&&he(!1)}}}),yn=(o=!1)=>Ve("directory-pick-archive",async({signal:M,isCurrent:z})=>{if(!(S||Ue)){we(""),g(!0);try{let _=await F("import:pickDirectory",{prompt:"\u9009\u62E9\u8BB0\u5FC6\u5206\u6790\u5B9E\u65F6\u5B58\u6863\u6587\u4EF6\u5939"},{signal:M});if(!z())return;if(_?.path){let te=String(_.path);p(te),o&&await ie(te)}}catch(_){z()&&we(_?.message||"\u65E0\u6CD5\u6253\u5F00\u7CFB\u7EDF\u6587\u4EF6\u5939\u9009\u62E9\u7A97\u53E3\uFF0C\u8BF7\u76F4\u63A5\u8F93\u5165\u6587\u4EF6\u5939\u8DEF\u5F84")}finally{z()&&g(!1)}}}),on=()=>Ve("directory-pick-workspace",async({signal:o,isCurrent:M})=>{if(!(S||Ue)){we(""),g(!0);try{let z=await F("import:pickDirectory",{prompt:"\u9009\u62E9\u5BFC\u5165\u5BF9\u8BDD\u7684\u76EE\u6807\u6587\u4EF6\u5939"},{signal:o});if(!M())return;if(z?.path){let _=String(z.path).trim().replace(/\/+$/,"")||"/";try{window.localStorage?.setItem("palimpsest:lastWorkspaceCwd",_)}catch{}let te=v.find(je=>String(je.path||"").trim().replace(/\/+$/,"")===_);te?(B("existing"),se(te.path)):(B("custom"),ve(_))}}catch(z){M()&&we(z?.message||"\u65E0\u6CD5\u6253\u5F00\u7CFB\u7EDF\u6587\u4EF6\u5939\u9009\u62E9\u7A97\u53E3\uFF0C\u8BF7\u76F4\u63A5\u8F93\u5165\u6587\u4EF6\u5939\u8DEF\u5F84")}finally{M()&&g(!1)}}}),ln=r&&Number.isFinite(r.current)&&r.total>0?Math.max(0,Math.min(r.status==="done"?100:99,Math.round(r.current/r.total*100))):0;return typeof document>"u"?null:(0,na.createPortal)((0,i.jsx)("div",{className:"plm-modal-backdrop",onMouseDown:o=>{J.current=o.target===o.currentTarget},onClick:o=>{s===1&&J.current&&o.target===o.currentTarget&&vn(),J.current=!1},children:(0,i.jsxs)("div",{className:`plm-modal plm-modal-wide plm-imp ${s===3&&r&&On?"plm-modal-analysis":""}`,role:"dialog","aria-modal":"true","aria-labelledby":"plm-import-modal-title",onMouseDown:o=>o.stopPropagation(),onClick:o=>o.stopPropagation(),children:[(0,i.jsxs)("div",{className:"plm-modal-head",children:[(0,i.jsxs)("div",{className:"plm-modal-head-row",children:[(0,i.jsx)("span",{className:"plm-modal-title",id:"plm-import-modal-title",children:"\u5BFC\u5165\u804A\u5929\u8BB0\u5F55"}),(0,i.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:vn,children:"\u5173\u95ED"})]}),(0,i.jsx)("div",{className:"plm-steps",children:[[1,"\u9009\u62E9\u6765\u6E90"],[2,"\u6311\u9009\u5BF9\u8BDD"],[3,"\u5206\u6790\u4E0E\u5BFC\u5165"]].map(([o,M])=>(0,i.jsxs)("span",{className:`plm-step-item ${s===o?"active":s>o?"done":""}`,children:[(0,i.jsx)("span",{className:"plm-step-num",children:String(o).padStart(2,"0")}),(0,i.jsx)("span",{children:M})]},o))})]}),(0,i.jsxs)("div",{className:"plm-modal-body",style:{minHeight:420},children:[qn&&(0,i.jsxs)("div",{className:"plm-imp-close-prompt",role:"alertdialog","aria-live":"polite",children:[(0,i.jsx)("span",{children:qn}),(0,i.jsxs)("div",{children:[(0,i.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>Sn(""),children:"\u7EE7\u7EED\u7559\u5728\u7A97\u53E3"}),(0,i.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm plm-btn-primary",onClick:()=>{Sn(""),fe.current?.()},children:"\u5173\u95ED\u7A97\u53E3"})]})]}),kn&&(0,i.jsxs)("div",{className:"plm-danger-box plm-imp-error",role:"alert",children:[kn,(0,i.jsx)("button",{type:"button","aria-label":"\u5173\u95ED\u9519\u8BEF\u63D0\u793A",onClick:()=>we(""),children:"\u5173\u95ED"})]}),s===1&&(0,i.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:18,flex:1},children:[(0,i.jsxs)("label",{className:`plm-dropzone ${pe?"drag-active":""}`,onDragOver:o=>{o.preventDefault(),o.stopPropagation(),ue||me(!0)},onDragLeave:o=>{o.preventDefault(),o.stopPropagation(),me(!1)},onDrop:o=>{if(o.preventDefault(),o.stopPropagation(),me(!1),ue)return;let M=o.dataTransfer?.files?.[0];M&&Yn(M)},children:[(0,i.jsx)("input",{type:"file",accept:".zip,.json,.md,.txt",disabled:ue,onChange:o=>{let M=o.target.files?.[0];o.target.value="",Yn(M)}}),(0,i.jsx)("span",{className:"plm-imp-drop-icon","aria-hidden":"true",children:(0,i.jsxs)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,i.jsx)("path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"}),(0,i.jsx)("polyline",{points:"17 8 12 3 7 8"}),(0,i.jsx)("line",{x1:"12",y1:"3",x2:"12",y2:"15"})]})}),(0,i.jsx)("div",{className:"plm-imp-drop-title",children:ue?"\u6B63\u5728\u8BFB\u53D6\u5E76\u5EFA\u7ACB\u4F1A\u8BDD\u7D22\u5F15\u2026":pe?"\u677E\u5F00\u9F20\u6807\u5F00\u59CB\u8BFB\u53D6":"\u62D6\u62FD\u6216\u70B9\u51FB\u9009\u62E9\u804A\u5929\u8BB0\u5F55\u6587\u4EF6"}),(0,i.jsxs)("div",{className:"plm-imp-drop-formats",children:[(0,i.jsx)("span",{className:"plm-imp-format-chip",children:"DeepSeek .zip"}),(0,i.jsx)("span",{className:"plm-imp-format-chip",children:"ChatGPT .json"}),(0,i.jsx)("span",{className:"plm-imp-format-chip",children:"Markdown"}),(0,i.jsx)("span",{className:"plm-imp-format-chip",children:"TXT"})]}),(0,i.jsx)("div",{className:"plm-imp-drop-hint",children:"\u4EC5\u5EFA\u7ACB\u76EE\u5F55\u7D22\u5F15\uFF0C\u4E0B\u4E00\u6B65\u53EF\u9010\u6761\u9884\u89C8\u5E76\u6309\u9700\u52FE\u9009\uFF0C\u4E0D\u4F1A\u76F4\u63A5\u5168\u91CF\u5199\u5165"})]}),(0,i.jsxs)("div",{className:"plm-imp-alt-sources",children:[(0,i.jsxs)("div",{className:"plm-imp-alt-bar",children:[(0,i.jsxs)("button",{type:"button",className:"plm-imp-alt-btn",disabled:ue,onClick:ct,children:[(0,i.jsx)("strong",{children:"\u4ECE\u672C\u673A\u5DF2\u6709\u5BF9\u8BDD\u6311\u9009"}),(0,i.jsx)("span",{children:ue?"\u6B63\u5728\u8BFB\u53D6\u2026":"\u6D4F\u89C8\u5386\u53F2\u4F1A\u8BDD\u8865\u5145\u63D0\u53D6"})]}),(0,i.jsxs)("button",{type:"button",className:`plm-imp-alt-btn ${Se==="local"?"is-active":""}`,onClick:()=>Ce(o=>o==="local"?"":"local"),children:[(0,i.jsx)("strong",{children:"\u8BFB\u53D6\u672C\u673A\u6587\u4EF6\u8DEF\u5F84"}),(0,i.jsx)("span",{children:"100MB+ \u5927\u5305\u96F6\u62F7\u8D1D\u76F4\u8BFB"})]}),m.length>0&&(0,i.jsxs)("button",{type:"button",className:`plm-imp-alt-btn ${Se==="archive"?"is-active":""}`,onClick:()=>Ce(o=>o==="archive"?"":"archive"),children:[(0,i.jsx)("strong",{children:"\u4ECE\u5B58\u6863\u6587\u4EF6\u5939\u6062\u590D"}),(0,i.jsx)("span",{children:"\u76F4\u63A5\u5F52\u5E76\u5DF2\u5206\u6790\u7684\u5206\u6BB5\u6210\u679C"})]})]}),Se==="local"&&(0,i.jsxs)("div",{className:"plm-imp-alt-drawer",children:[(0,i.jsx)("div",{className:"plm-imp-h2",children:"\u8F93\u5165\u672C\u673A\u5BFC\u51FA\u6587\u4EF6\u8DEF\u5F84"}),(0,i.jsxs)("div",{style:{display:"flex",gap:8},children:[(0,i.jsx)("input",{className:"plm-input",style:{flex:1},placeholder:"\u4F8B\u5982 ~/Desktop/deepseek_data-2026-12-09.zip",disabled:ue,value:be,onChange:o=>Re(o.target.value),onKeyDown:o=>{o.key==="Enter"&&be.trim()&&!ue&&Jn()},autoFocus:!0}),(0,i.jsx)("button",{type:"button",className:"plm-btn plm-btn-primary plm-btn-sm",style:{flexShrink:0},disabled:ue||!be.trim(),onClick:Jn,children:ue?"\u8BFB\u53D6\u4E2D\u2026":"\u8BFB\u53D6\u76EE\u5F55"})]})]}),Se==="archive"&&m.length>0&&(0,i.jsxs)("div",{className:"plm-imp-alt-drawer",children:[(0,i.jsxs)("div",{children:[(0,i.jsx)("div",{className:"plm-imp-h2",children:"\u4ECE\u5B9E\u65F6\u5206\u6790\u5B58\u6863\u6587\u4EF6\u5939\u6062\u590D\u5BFC\u5165"}),(0,i.jsx)("div",{className:"plm-imp-meta",style:{marginTop:2},children:"\u82E5\u4E0A\u6B21\u5206\u6790\u4E2D\u9014\u6682\u505C\u6216\u9000\u51FA\uFF0C\u53EF\u76F4\u63A5\u626B\u63CF\u5B58\u6863\u5E76\u5C06\u5DF2\u5B8C\u6210\u5206\u6BB5\u4E00\u952E\u5F52\u5E76\u5199\u5165\u8BB0\u5FC6\u5E93\u3002"})]}),(0,i.jsxs)("div",{style:{display:"flex",gap:8,alignItems:"center"},children:[(0,i.jsx)("input",{className:"plm-input",style:{flex:1},placeholder:N,disabled:ue||S||ne,value:L,onChange:o=>{p(o.target.value),R(null)}}),j&&(0,i.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",style:{flexShrink:0},disabled:ue||S||ne,onClick:()=>yn(!0),children:S?"\u7B49\u5F85\u9009\u62E9\u2026":"\u9009\u62E9\u76EE\u5F55\u2026"}),(0,i.jsx)("button",{type:"button",className:"plm-btn plm-btn-primary plm-btn-sm",style:{flexShrink:0},disabled:ue||ne||!L.trim(),onClick:()=>ie(),children:"\u626B\u63CF\u5B58\u6863"})]}),$?.exists&&$.completedSegments>0&&(0,i.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:10,paddingTop:6,borderTop:"1px solid var(--plm-hairline)",flexWrap:"wrap"},children:[(0,i.jsxs)("div",{className:"plm-imp-body",children:["\u5DF2\u53D1\u73B0 ",(0,i.jsx)("strong",{children:$.completedSegments})," \u4E2A\u5DF2\u5B8C\u6210\u5206\u6BB5\uFF08",$.conversationsCount," \u6761\u5BF9\u8BDD\uFF09"]}),(0,i.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:8},children:[(0,i.jsx)("select",{className:"plm-input",style:{width:"auto",minWidth:110,padding:"4px 8px",fontSize:12},value:C,disabled:ne,onChange:o=>x(o.target.value),children:m.map(o=>(0,i.jsx)("option",{value:o.id,children:o.name},o.id))}),(0,i.jsx)("button",{type:"button",className:"plm-btn plm-btn-primary plm-btn-sm",disabled:ne,onClick:()=>tn($.archiveDir),children:"\u76F4\u63A5\u5BFC\u5165\u8BB0\u5FC6"})]})]})]})]}),(0,i.jsx)(At,{records:St,loading:pt,error:dt,busyId:Pn||(ne?"submitting":""),onRefresh:nn,onOpen:Un,onDelete:mt})]}),s===2&&(0,i.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:14,flex:1,minHeight:0},children:[(0,i.jsxs)("div",{className:"plm-imp-filter-bar",children:[(0,i.jsxs)("div",{className:"plm-imp-filter-left",children:[(0,i.jsx)("input",{className:"plm-input",style:{flex:1,minWidth:180},placeholder:`\u5728\u300C${X}\u300D\u5171 ${ye.length} \u6761\u5BF9\u8BDD\u4E2D\u641C\u7D22\u2026`,value:D,onChange:o=>K(o.target.value)}),ea(ce)&&(0,i.jsx)("span",{className:"plm-pill plm-pill-info",children:ea(ce)})]}),(0,i.jsxs)("div",{className:"plm-imp-filter-right",children:[(0,i.jsxs)("label",{className:"plm-imp-meta",style:{display:"inline-flex",alignItems:"center",gap:5,color:"var(--plm-fg-2)",whiteSpace:"nowrap",cursor:"pointer"},children:[(0,i.jsx)("input",{type:"checkbox",checked:U,onChange:o=>Fe(o.target.checked)}),"\u9690\u85CF\u5DF2\u63D0\u53D6"]}),Kn&&(0,i.jsxs)("label",{className:"plm-imp-meta",style:{display:"inline-flex",alignItems:"center",gap:5,color:"var(--plm-fg-2)",whiteSpace:"nowrap",cursor:"pointer"},children:[(0,i.jsx)("input",{type:"checkbox",checked:Q,onChange:o=>re(o.target.checked)}),"\u4EC5\u770B\u7F6E\u9876"]}),(0,i.jsxs)("select",{className:"plm-select",style:{width:"auto",fontSize:12,padding:"4px 8px"},value:G,onChange:o=>Z(o.target.value),children:[(0,i.jsx)("option",{value:"default",children:"\u9ED8\u8BA4\u6392\u5E8F"}),(0,i.jsx)("option",{value:"recent",children:"\u6700\u8FD1\u66F4\u65B0"}),(0,i.jsx)("option",{value:"messages",children:"\u6D88\u606F\u6700\u591A"})]}),(0,i.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>$e(new Set(Bn.map(o=>o.id))),children:"\u5168\u9009"}),(0,i.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>$e(new Set),children:"\u6E05\u7A7A"})]})]}),(0,i.jsxs)("div",{className:"plm-import-grid",children:[(0,i.jsx)("div",{className:"plm-import-list",children:Bn.length===0?(0,i.jsx)("div",{style:{color:"var(--plm-fg-3)",padding:32,textAlign:"center",fontSize:13},children:"\u6CA1\u6709\u7B26\u5408\u6761\u4EF6\u7684\u5BF9\u8BDD"}):Bn.map(o=>{let M=q.has(o.id);return(0,i.jsxs)("div",{className:`plm-import-row ${Ie===o.id?"active":""}`,onClick:()=>ut(o),children:[(0,i.jsx)("input",{type:"checkbox",style:{marginTop:4},checked:M,onClick:z=>z.stopPropagation(),onChange:()=>ft(o.id)}),(0,i.jsxs)("div",{style:{flex:1,minWidth:0},children:[(0,i.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:6},children:[(0,i.jsx)("span",{style:{fontWeight:500,fontSize:13.2,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},children:o.title}),o.pinned&&(0,i.jsx)("span",{className:"plm-pill",children:"\u7F6E\u9876"}),o.archived&&(0,i.jsx)("span",{className:"plm-pill",children:"\u5DF2\u5F52\u6863"}),o.alreadyImported&&(0,i.jsx)("span",{className:"plm-pill",children:"\u5DF2\u63D0\u53D6"}),o.isLong&&Number(o.estimatedChunks)>0&&(0,i.jsxs)("span",{className:"plm-pill plm-pill-info",children:["\u7EA6 ",o.estimatedChunks," \u6BB5"]})]}),(0,i.jsxs)("div",{style:{fontSize:11.8,color:"var(--plm-fg-3)",marginTop:2,fontVariantNumeric:"tabular-nums"},children:[Lt(o.updatedAt||o.createdAt),Number(o.messageCount)>0?` \xB7 ${o.messageCount} \u6761\u6D88\u606F`:"",o.totalChars?` \xB7 \u7EA6 ${Math.max(1,Math.round(o.totalChars/1e3))}k \u5B57`:"",o.attachmentCount>0?` \xB7 ${o.attachmentCount} \u4E2A\u9644\u4EF6`:""]})]})]},o.id)})}),(0,i.jsx)("div",{className:"plm-imp-src-preview",children:Ie?en?(0,i.jsx)("div",{style:{color:"var(--plm-fg-3)",padding:40,textAlign:"center",fontSize:13},children:"\u52A0\u8F7D\u9884\u89C8\u4E2D\u2026"}):Be?(0,i.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:10},children:[(0,i.jsxs)("div",{style:{paddingBottom:10,borderBottom:"1px solid var(--plm-hairline)"},children:[(0,i.jsx)("div",{style:{fontWeight:600,fontSize:14},children:Be.title}),(0,i.jsxs)("div",{style:{fontSize:11.8,color:"var(--plm-fg-3)",marginTop:3},children:["\u5171 ",Be.messageCount," \u6761\u6709\u6548\u6D88\u606F \xB7 ",Lt(Be.createdAt)," \u2014 ",Lt(Be.updatedAt),Be.totalChars?` \xB7 \u7EA6 ${Math.max(1,Math.round(Be.totalChars/1e3))}k \u5B57`:"",Be.attachmentCount>0?` \xB7 ${Be.attachmentCount} \u4E2A\u9644\u4EF6`:""]})]}),(Be.sample||[]).map((o,M)=>(0,i.jsxs)("div",{className:`plm-preview-msg ${o.role}`,children:[o.role!=="system"&&(0,i.jsx)("div",{style:{fontSize:11,color:"var(--plm-fg-3)",marginBottom:3,fontWeight:500},children:o.role==="user"?"\u6211":"AI"}),(0,i.jsxs)("div",{style:{whiteSpace:"pre-wrap",fontSize:12.5,lineHeight:1.65},children:[String(o.text||"").slice(0,320),String(o.text||"").length>320?"\u2026":""]})]},M))]}):null:(0,i.jsx)("div",{style:{color:"var(--plm-fg-3)",padding:40,textAlign:"center",fontSize:12.8,lineHeight:1.75},children:"\u70B9\u51FB\u5DE6\u4FA7\u5BF9\u8BDD\u5373\u53EF\u6309\u9700\u89E3\u538B\u9884\u89C8\u5185\u5BB9"})})]}),(0,i.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",paddingTop:12,borderTop:"1px solid var(--plm-hairline)"},children:[(0,i.jsx)("button",{className:"plm-btn",onClick:()=>d(1),children:"\u2190 \u4E0A\u4E00\u6B65"}),(0,i.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:14},children:[(0,i.jsxs)("span",{style:{fontSize:12.5,color:"var(--plm-fg-2)",fontVariantNumeric:"tabular-nums"},children:["\u5DF2\u9009 ",(0,i.jsx)("strong",{children:q.size})," / ",ye.length," \u6761",q.size>0&&Qn>0&&` \xB7 \u7EA6 ${Qn} \u6BB5`]}),(0,i.jsx)("button",{className:"plm-btn plm-btn-primary",disabled:q.size===0,onClick:()=>{Le(null),we(""),d(3)},children:"\u4E0B\u4E00\u6B65"})]})]})]}),s===3&&(0,i.jsxs)("div",{className:"plm-import-analysis-layout",children:[(0,i.jsxs)("div",{className:"plm-import-analysis-main",style:{display:"flex",flexDirection:"column",gap:14,flex:1,minHeight:0},children:[(0,i.jsxs)("details",{className:"plm-import-configuration",open:!r,children:[(0,i.jsx)("summary",{hidden:!r,children:"\u5904\u7406\u914D\u7F6E\u4E0E\u6240\u9009\u8BB0\u5F55"}),(0,i.jsxs)("div",{className:"plm-import-configuration-content",children:[!y&&(0,i.jsxs)("div",{className:"plm-surface-block",style:{display:"flex",flexDirection:"column",gap:10},children:[(0,i.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:10,flexWrap:"wrap"},children:[(0,i.jsxs)("div",{children:[(0,i.jsxs)("div",{style:{fontSize:13.8,fontWeight:600},children:["\u9010\u6761\u5206\u914D\u5904\u7406\u65B9\u5F0F\uFF08\u5171 ",dn.length," \u6761\uFF09"]}),(0,i.jsxs)("div",{style:{fontSize:12,color:"var(--plm-fg-3)",marginTop:2,fontVariantNumeric:"tabular-nums"},children:["\u63D0\u53D6\u8BB0\u5FC6 ",Oe.extractCount," \u6761",Oe.extractCount>0&&Oe.hasKnownExtractSegments?`\uFF08\u7EA6 ${Oe.extractSegments} \u6BB5\uFF09`:"",f?` \xB7 \u5BFC\u5165\u5DE6\u4FA7\u5BF9\u8BDD ${Oe.saveDshCount} \u6761`:"",Oe.statelessCount>0?` \xB7 \u5176\u4E2D\u72EC\u7ACB\u65E0\u8BB0\u5FC6 ${Oe.statelessCount} \u6761`:""]})]}),(0,i.jsxs)("div",{style:{display:"flex",gap:6,flexWrap:"wrap"},children:[m.length>0&&(0,i.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",disabled:Ue,onClick:()=>an({extractMemory:!0,bindToBody:!0}),children:"\u5168\u90E8\u63D0\u53D6\u8BB0\u5FC6"}),f&&(0,i.jsxs)(i.Fragment,{children:[(0,i.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",disabled:Ue,onClick:()=>an({extractMemory:!1,saveToDsh:!0,bindToBody:!1}),children:"\u5168\u90E8\u4EC5\u5BFC\u5165\uFF08\u4E0D\u63D0\u53D6 \xB7 \u72EC\u7ACB\u65E0\u8BB0\u5FC6\uFF09"}),(0,i.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",disabled:Ue,onClick:()=>an({saveToDsh:!0,bindToBody:!1}),children:"\u5168\u90E8\u72EC\u7ACB\u4E8E\u8BB0\u5FC6\u4F53"})]})]})]}),(0,i.jsx)("div",{className:"plm-plan-list",children:dn.map(o=>{let M=ze(o.id),z=Ue||ne;return(0,i.jsxs)("div",{className:"plm-plan-row",children:[(0,i.jsxs)("div",{style:{minWidth:0,flex:1},children:[(0,i.jsx)("div",{style:{fontSize:12.8,fontWeight:500,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},children:o.title}),(Number(o.messageCount)>0||Number(o.estimatedChunks)>0||o.archived)&&(0,i.jsx)("div",{style:{fontSize:11.4,color:"var(--plm-fg-3)",fontVariantNumeric:"tabular-nums"},children:[Number(o.messageCount)>0?`${o.messageCount} \u6761\u6D88\u606F`:"",Number(o.estimatedChunks)>0?`\u7EA6 ${o.estimatedChunks} \u6BB5`:"",o.archived?"\u5DF2\u5F52\u6863\uFF08\u4E0D\u53C2\u4E0E\u63D0\u53D6\uFF09":""].filter(Boolean).join(" \xB7 ")})]}),(0,i.jsxs)("div",{className:"plm-plan-toggles",children:[(0,i.jsxs)("label",{className:"plm-plan-toggle",title:o.archived?"\u5DF2\u5F52\u6863\u4F1A\u8BDD\u4E0D\u53C2\u4E0E\u8BB0\u5FC6\u5206\u6790\u63D0\u53D6":"\u5173\u95ED\u5219\u4E0D\u8C03\u7528\u6574\u7406 AI \u5206\u6790\u63D0\u53D6\u8BB0\u5FC6",children:[(0,i.jsx)("input",{type:"checkbox",checked:!!(M.extractMemory&&!o.archived&&m.length>0),disabled:z||m.length===0||!!o.archived,onChange:_=>zn(o.id,{extractMemory:_.target.checked})}),(0,i.jsx)("span",{children:"\u63D0\u53D6\u8BB0\u5FC6"})]}),f&&(0,i.jsxs)("label",{className:"plm-plan-toggle",title:"\u5199\u5165\u5DE6\u4FA7\u5DE5\u4F5C\u533A\u5386\u53F2\u5BF9\u8BDD\u5217\u8868",children:[(0,i.jsx)("input",{type:"checkbox",checked:!!M.saveToDsh,disabled:z,onChange:_=>zn(o.id,{saveToDsh:_.target.checked})}),(0,i.jsx)("span",{children:"\u5BFC\u5165\u5DE6\u4FA7\u5BF9\u8BDD"})]}),f&&M.saveToDsh&&(0,i.jsxs)("label",{className:"plm-plan-toggle",title:"\u52FE\u9009\u540E\u8BE5\u5DE6\u4FA7\u4F1A\u8BDD\u5C06\u5904\u4E8E\u65E0\u8BB0\u5FC6\u5DE5\u4F5C\u6A21\u5F0F\uFF0C\u5B8C\u5168\u72EC\u7ACB\u4E8E\u4EFB\u4F55\u8BB0\u5FC6\u4F53",children:[(0,i.jsx)("input",{type:"checkbox",checked:!M.bindToBody||m.length===0,disabled:z||m.length===0,onChange:_=>zn(o.id,{bindToBody:!_.target.checked})}),(0,i.jsx)("span",{children:"\u72EC\u7ACB\u4E8E\u8BB0\u5FC6\u4F53"})]}),(0,i.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",style:{padding:"2px 6px",minWidth:0,lineHeight:1.2},title:"\u4ECE\u672C\u6B21\u5BFC\u5165\u5217\u8868\u79FB\u9664",disabled:z,onClick:()=>An(o.id),children:"\xD7"})]})]},o.id)})})]}),(Oe.extractCount>0||Oe.bindBodyCount>0||y)&&m.length>0&&(0,i.jsxs)("div",{className:"plm-surface-block",style:{display:"flex",flexDirection:"column",gap:10},children:[(0,i.jsxs)("div",{style:{display:"grid",gridTemplateColumns:Oe.extractCount>0||y?"1fr 1fr":"1fr",gap:14},children:[(0,i.jsxs)("label",{className:"plm-field",children:[(0,i.jsx)("span",{className:"plm-field-label",children:"\u76EE\u6807\u8BB0\u5FC6 AI"}),(0,i.jsx)("select",{className:"plm-select",style:{background:"var(--plm-elevated)"},disabled:Ue||ne,value:C,onChange:o=>x(o.target.value),children:m.map(o=>(0,i.jsxs)("option",{value:o.id,children:[o.name,o.isDefault?"\uFF08\u9ED8\u8BA4\uFF09":""]},o.id))})]}),(Oe.extractCount>0||y)&&(0,i.jsxs)("label",{className:"plm-field",children:[(0,i.jsx)("span",{className:"plm-field-label",children:"\u6574\u7406\u6A21\u578B\uFF08\u65E0\u8BB0\u5FC6\uFF09"}),(0,i.jsxs)("select",{className:"plm-select",style:{background:"var(--plm-elevated)"},disabled:Ue||ne,value:qe,onChange:o=>pn(o.target.value),children:[(0,i.jsx)("option",{value:"__default__",children:Ye.defaultSelection?`\u9ED8\u8BA4\uFF08${Ye.defaultSelection.model}\uFF09`:"\u5F53\u524D\u9ED8\u8BA4\u6A21\u578B"}),qe!=="__default__"&&!(Ye.options||[]).some(o=>`${o.provider}::${o.model}`===qe)&&(0,i.jsx)("option",{value:qe,children:"\u4E0A\u6B21\u4F7F\u7528\u7684\u6A21\u578B\uFF08\u5F53\u524D\u672A\u5217\u51FA\uFF09"}),(Ye.options||[]).filter(o=>!o.isDefault||`${o.provider}::${o.model}`===qe).map(o=>(0,i.jsx)("option",{value:`${o.provider}::${o.model}`,children:o.label},`${o.provider}::${o.model}`))]})]})]}),Oe.extractCount>0&&Ye.available===!1&&(0,i.jsx)("div",{style:{fontSize:12,color:"var(--plm-danger)"},children:"\u5F53\u524D\u672A\u68C0\u6D4B\u5230\u53EF\u7528\u6574\u7406\u6A21\u578B\uFF0C\u8BF7\u5148\u5728 DeepSeek Harness \u8BBE\u7F6E\u4E2D\u914D\u7F6E\u6A21\u578B\uFF0C\u6216\u53D6\u6D88\u300C\u63D0\u53D6\u8BB0\u5FC6\u300D\u4EC5\u5BFC\u5165\u4E3A\u5DE6\u4FA7\u5BF9\u8BDD\u3002"}),(Oe.extractCount>0||y)&&(0,i.jsxs)("div",{className:"plm-field",style:{paddingTop:4},children:[(0,i.jsx)("span",{className:"plm-field-label",children:"\u5B9E\u65F6\u5206\u6790\u5B58\u6863\u6587\u4EF6\u5939\uFF08\u6BCF\u5B8C\u6210 1 \u6BB5\u5373\u843D\u76D8\uFF0C\u9632\u5931\u8D25\u4E22\u5931 \xB7 \u4E0B\u6B21\u81EA\u52A8\u7EED\u4F20\uFF09"}),(0,i.jsxs)("div",{style:{display:"flex",gap:8,alignItems:"center"},children:[(0,i.jsx)("input",{className:"plm-input",style:{flex:1,background:"var(--plm-elevated)"},disabled:Ue||S||ne,placeholder:N,value:L,onChange:o=>p(o.target.value)}),j&&(0,i.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",style:{flexShrink:0},disabled:Ue||S||ne,onClick:()=>yn(!1),children:S?"\u7B49\u5F85\u9009\u62E9\u2026":"\u9009\u62E9\u6587\u4EF6\u5939\u2026"})]}),(0,i.jsxs)("div",{className:"plm-field-hint",children:["\u5206\u6790\u8FC7\u7A0B\u4F1A\u5B9E\u65F6\u5728\u8BE5\u76EE\u5F55\u751F\u6210\u53EF\u8BFB\u8BB0\u5F55 ",(0,i.jsx)("code",{children:"live-analysis.md"})," \u4E0E\u5206\u6BB5\u6570\u636E ",(0,i.jsx)("code",{children:"segments/"}),"\uFF1B\u968F\u65F6\u53EF\u6682\u505C\u3001\u7EE7\u7EED\u6216\u76F4\u63A5\u5BFC\u5165\u5DF2\u5B8C\u6210\u7684\u8FDB\u5EA6\u3002"]})]})]}),f&&Oe.saveDshCount>0&&(0,i.jsxs)("div",{className:"plm-surface-block",style:{display:"flex",flexDirection:"column",gap:10},children:[(0,i.jsxs)("div",{className:"plm-field",children:[(0,i.jsx)("span",{className:"plm-field-label",children:"\u5DE6\u4FA7\u5386\u53F2\u5BF9\u8BDD\u4FDD\u5B58\u5230\u7684\u6587\u4EF6\u5939\uFF08\u5DE5\u4F5C\u533A\uFF09"}),(0,i.jsxs)("div",{style:{display:"flex",gap:8,alignItems:"center"},children:[(0,i.jsxs)("select",{className:"plm-select",style:{flex:1,background:"var(--plm-elevated)"},disabled:r?.status==="running"||S,value:k==="custom"?"__custom__":T,onChange:o=>{if(o.target.value==="__custom__")B("custom");else{B("existing"),se(o.target.value);try{window.localStorage?.setItem("palimpsest:lastWorkspaceCwd",String(o.target.value).replace(/\/+$/,""))}catch{}}},children:[v.map(o=>(0,i.jsxs)("option",{value:o.path,children:[o.title," (",o.path,")",o.exists===!1?" [\u6587\u4EF6\u5939\u5DF2\u79FB\u52A8\uFF0C\u5C06\u81EA\u52A8\u91CD\u5EFA]":""]},o.id||o.path)),(0,i.jsx)("option",{value:"__custom__",children:"+ \u81EA\u5B9A\u4E49\u6587\u4EF6\u5939\u8DEF\u5F84\uFF08\u4E0D\u5B58\u5728\u65F6\u81EA\u52A8\u521B\u5EFA\u5E76\u6CE8\u518C\u5DE5\u4F5C\u533A\uFF09"})]}),j&&(0,i.jsx)("button",{type:"button",className:"plm-btn plm-btn-subtle",style:{flexShrink:0,background:"var(--plm-elevated)"},disabled:r?.status==="running"||S,onClick:on,children:S?"\u7B49\u5F85\u9009\u62E9\u2026":"\u9009\u62E9\u6587\u4EF6\u5939\u2026"})]})]}),k==="custom"&&(0,i.jsxs)("div",{className:"plm-field",children:[(0,i.jsx)("span",{className:"plm-field-label",children:"\u81EA\u5B9A\u4E49\u76EE\u6807\u6587\u4EF6\u5939\u8DEF\u5F84"}),(0,i.jsxs)("div",{style:{display:"flex",gap:8,alignItems:"center"},children:[(0,i.jsx)("input",{className:"plm-input",style:{flex:1,background:"var(--plm-elevated)"},disabled:r?.status==="running"||S,placeholder:u,value:Ne,onChange:o=>ve(o.target.value)}),j&&(0,i.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",style:{flexShrink:0},disabled:r?.status==="running"||S,onClick:on,children:"\u6D4F\u89C8\u2026"})]})]}),(0,i.jsx)("div",{className:"plm-field-hint",children:"\u76EE\u6807\u6587\u4EF6\u5939\u4E0D\u5B58\u5728\u65F6\u4F1A\u81EA\u52A8\u521B\u5EFA\uFF0C\u5E76\u81EA\u52A8\u6CE8\u518C\u4E3A\u5DE6\u4FA7\u5DE5\u4F5C\u533A\u4EE5\u4FBF\u7ACB\u5373\u67E5\u770B\u5BFC\u5165\u7684\u5386\u53F2\u5BF9\u8BDD\u3002"})]})]})]}),r&&(0,i.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:10,paddingTop:4},children:[(0,i.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"baseline",fontSize:13},children:[(0,i.jsx)("span",{style:{fontWeight:600},children:r.status==="running"?r.stalled?"\u7591\u4F3C\u5361\u4F4F":r.pauseRequested?"\u6B63\u5728\u5B8C\u6210\u5F53\u524D\u6B65\u9AA4\u540E\u6682\u505C\u2026":"\u6B63\u5728\u5904\u7406":r.status==="paused"?"\u5DF2\u6682\u505C\uFF08\u6210\u679C\u5DF2\u5B9E\u65F6\u5B58\u6863\uFF09":r.status==="done"?"\u5904\u7406\u5B8C\u6210":r.status==="cancelled"?"\u5DF2\u53D6\u6D88":"\u5904\u7406\u4E2D\u65AD"}),(0,i.jsxs)("span",{style:{fontSize:12,color:"var(--plm-fg-3)",fontVariantNumeric:"tabular-nums"},children:[r.archivedSegments>0?`\u5DF2\u5B9E\u65F6\u5B58\u6863 ${r.archivedSegments} \u6BB5 \xB7 `:"",ln,"%"]})]}),(0,i.jsx)("progress",{className:"plm-imp-progress",max:"100",value:ln,"aria-label":"\u5BFC\u5165\u4EFB\u52A1\u8FDB\u5EA6"}),(0,i.jsx)("div",{style:{fontSize:12.5,color:r.status==="error"?"var(--plm-danger)":"var(--plm-fg-2)"},children:r.message}),r.status==="error"&&r.failureDetails&&(0,i.jsxs)("div",{className:"plm-import-phase-count",role:"note",children:[r.failureDetails.code&&(0,i.jsxs)("span",{children:["\u8BCA\u65AD\u7801 ",r.failureDetails.code]}),r.failureDetails.stage&&(0,i.jsxs)("span",{children:["\u9636\u6BB5 ",r.failureDetails.stage]}),r.failureDetails.failedWindowCount>0&&(0,i.jsxs)("span",{children:["\u5F85\u91CD\u8BD5\u7A97\u53E3 ",r.failureDetails.failedWindowCount]}),r.failureDetails.extraction&&(0,i.jsxs)("span",{children:["\u7A97\u53E3 ",r.failureDetails.extraction.segmentIndex,"/",r.failureDetails.extraction.totalSegments,r.failureDetails.extraction.splitPath?` \xB7 \u5B50\u7A97\u53E3 ${r.failureDetails.extraction.splitPath}`:""," \xB7 ","\u6A21\u578B\u8BF7\u6C42 ",r.failureDetails.extraction.requests,"/",r.failureDetails.extraction.maxRequests," \xB7 ","\u5DF2\u8BFB ",Number(r.failureDetails.extraction.completedChars).toLocaleString(),"/",Number(r.failureDetails.extraction.totalChars).toLocaleString()," \u5B57\u7B26"]}),r.failureDetails.audit&&(0,i.jsxs)("span",{children:["\u8BC1\u636E\u6838\u5BF9 ",r.failureDetails.audit.completedPages," \u9875 \xB7 \u8BF7\u6C42 ",r.failureDetails.audit.requests,"/",r.failureDetails.audit.maxRequests,r.failureDetails.audit.splitPath?` \xB7 \u5206\u9875 ${r.failureDetails.audit.splitPath}`:""]}),r.failureDetails.identity&&(0,i.jsxs)("span",{children:["\u8EAB\u4EFD\u5F52\u5E76 ",r.failureDetails.identity.uniqueMentions," \u4E2A\u63D0\u53CA \xB7 \u5019\u9009 ",r.failureDetails.identity.candidatePairs," \u5BF9 \xB7 \u8BF7\u6C42 ",r.failureDetails.identity.modelRequests," \u6B21"]})]}),Number.isFinite(r.phaseTotal)&&r.phaseTotal>0&&(0,i.jsxs)("div",{className:"plm-import-phase-count",children:["\u672C\u9636\u6BB5 ",r.phaseCurrent||0," / ",r.phaseTotal]}),r.status==="running"&&r.extraction&&(0,i.jsxs)("div",{className:"plm-import-phase-count",role:"status",children:["\u4E3B\u7A97\u53E3 ",r.extraction.segmentIndex||1,"/",r.extraction.totalSegments||1,r.extraction.splitPath?` \xB7 \u5B50\u7A97\u53E3 ${r.extraction.splitPath}`:""," \xB7 \u5DF2\u5B8C\u6210 ",Number(r.extraction.completedChars||0).toLocaleString(),"/",Number(r.extraction.totalChars||0).toLocaleString()," \u4E2A\u539F\u6587\u5B57\u7B26 \xB7 \u6A21\u578B\u8BF7\u6C42 ",r.extraction.requests,"/",r.extraction.maxRequests,r.extraction.reason?` \xB7 ${r.extraction.reason}`:""]}),r.windowReview&&(0,i.jsxs)("div",{className:"plm-import-phase-count",role:"status",children:["\u7A97\u53E3\u521D\u5BA1 \xB7 \u5DF2\u5206\u7C7B ",r.windowReview.classifiedEntities," \u4E2A\u5BF9\u8C61 \xB7 \u5171\u4EAB\u5019\u9009 ",r.windowReview.sharedCandidates," \u4E2A"]}),r.documentReview&&(0,i.jsxs)("div",{className:"plm-import-phase-count",role:"status",children:["\u6587\u6863\u7EC8\u5BA1 \xB7 \u6587\u6863 ",r.documentReview.checkedDocuments," \u4EFD \xB7 \u94FE\u63A5 ",r.documentReview.checkedLinks," \u6761 \xB7 \u5DF2\u4FEE\u590D ",r.documentReview.repairedLinks," \u5904"]}),r.identity?.grounding&&(0,i.jsxs)("div",{className:"plm-import-phase-count",role:"status",children:["\u539F\u6587\u5B9A\u4F4D ",r.identity.grounding.sourceWindows," \u4E2A\u7A97\u53E3 \xB7 \u8BF7\u6C42 ",r.identity.grounding.requests," \u6B21 \xB7 \u8865\u56DE ",r.identity.grounding.repairedObservations," \u6761\u4F9D\u636E"]}),r.identity&&Number.isFinite(r.identity.uniqueMentions)&&(0,i.jsxs)("div",{className:"plm-import-phase-count",role:"status",children:["\u63D0\u53CA ",r.identity.uniqueMentions??r.identity.originalObservations??"\u2014"," \xB7 \u8BC1\u636E\u5019\u9009 ",r.identity.candidatePairs||0," \xB7 \u5F85\u8865\u539F\u6587 ",r.identity.pendingSources||0," \xB7 \u5DF2\u590D\u7528 ",r.identity.cachedPairs||0," \xB7 \u6A21\u578B\u8BF7\u6C42 ",r.identity.modelRequests||0,r.identity.directoryBatches>0?` \xB7 \u5168\u5C40\u8865\u6F0F ${r.identity.directoryBatches} \u6279`:""]}),r.status==="running"&&r.audit&&(0,i.jsxs)("div",{className:"plm-import-phase-count",role:"status",children:[r.audit.reason||"\u6B63\u5728\u6838\u5BF9\u8BC1\u636E\u9875",r.audit.splitPath?` \xB7 \u8865\u5145\u5206\u9875 ${r.audit.splitPath}`:""," \xB7 \u5DF2\u5B8C\u6210 ",r.audit.completedPages," \u9875 \xB7 \u6A21\u578B\u8BF7\u6C42 ",r.audit.requests,"/",r.audit.maxRequests]}),r.status==="running"&&r.activity?.startedAt&&(0,i.jsxs)("div",{className:"plm-import-phase-count",children:["\u5F53\u524D\u6A21\u578B\u8BF7\u6C42\u5DF2\u8FDB\u884C ",Math.max(0,Math.floor((Date.now()-r.activity.startedAt)/1e3))," \u79D2 \xB7 \u5DF2\u63A5\u6536 ",Number(r.activity.receivedChars||0).toLocaleString()," \u5B57\u7B26"]}),st&&(0,i.jsxs)("div",{className:"plm-import-connection",role:"status",children:[(0,i.jsx)("span",{children:"\u8FDE\u63A5\u6682\u65F6\u4E2D\u65AD\uFF0C\u6B63\u5728\u91CD\u65B0\u83B7\u53D6\u540C\u4E00\u4EFB\u52A1\u7684\u8FDB\u5EA6\u3002\u5DF2\u5B8C\u6210\u6210\u679C\u4FDD\u7559\u3002"}),(0,i.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>In.current?.refresh(),children:"\u91CD\u65B0\u8FDE\u63A5"})]}),!On&&(0,i.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm plm-btn-subtle","aria-expanded":"false",onClick:()=>Hn(!0),children:"\u663E\u793A\u5206\u6790\u539F\u6587"}),r.archiveDir&&(0,i.jsxs)("div",{style:{fontSize:11.5,color:"var(--plm-fg-3)",wordBreak:"break-all"},children:["\u5B9E\u65F6\u5B58\u6863\u76EE\u5F55\uFF1A",r.archiveDir]}),(r.status==="paused"||r.status==="error"||r.status==="cancelled")&&r.archivedSegments>0&&m.length>0&&(0,i.jsx)("div",{style:{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap",paddingTop:2},children:(0,i.jsxs)("button",{type:"button",className:"plm-btn plm-btn-sm plm-btn-subtle",disabled:ne,onClick:()=>tn(r.archiveDir),children:["\u76F4\u63A5\u5C06\u5DF2\u5B58\u6863\u7684 ",r.archivedSegments," \u6BB5\u6210\u679C\u5BFC\u5165\u8BB0\u5FC6"]})}),r.status==="done"&&r.result&&(0,i.jsxs)("div",{style:{paddingTop:10,borderTop:"1px solid var(--plm-hairline)",display:"flex",flexDirection:"column",gap:6},children:[(0,i.jsx)("div",{style:{fontSize:13.5,lineHeight:1.65},children:r.result.summary}),(0,i.jsxs)("div",{style:{fontSize:12,color:"var(--plm-fg-3)",display:"flex",gap:16,flexWrap:"wrap",fontVariantNumeric:"tabular-nums"},children:[r.result.importedDshCount>0&&(0,i.jsxs)("span",{children:["\u5DF2\u5BFC\u5165\u5DE6\u4FA7\u5BF9\u8BDD ",r.result.importedDshCount," \u6761",r.result.importedStatelessCount>0?`\uFF08\u72EC\u7ACB\u65E0\u8BB0\u5FC6 ${r.result.importedStatelessCount} \u6761\uFF09`:""]}),r.result.reusedDshCount>0&&(0,i.jsxs)("span",{children:["\u5DF2\u590D\u7528\u5DE6\u4FA7\u5BF9\u8BDD ",r.result.reusedDshCount," \u6761"]}),r.result.targetWorkspaceCwd&&(0,i.jsxs)("span",{children:["\u76EE\u6807\u6587\u4EF6\u5939\uFF1A",r.result.targetWorkspaceCwd]}),r.result.episodesWritten>0&&(0,i.jsxs)("span",{children:["\u5BA2\u89C2\u60C5\u666F ",r.result.episodesWritten," \u6761"]}),r.result.timelineUpdated&&(0,i.jsx)("span",{children:"\u5DF2\u66F4\u65B0\u5B8C\u6574\u65F6\u95F4\u8F74"}),r.result.classifiedFilesWritten>0&&(0,i.jsxs)("span",{children:["\u5206\u7C7B\u68C0\u7D22\u6863 ",r.result.classifiedFilesWritten," \u7BC7"]}),r.result.writtenFiles?.length>0&&(0,i.jsxs)("span",{children:["\u66F4\u65B0\u8BB0\u5FC6 ",r.result.writtenFiles.length," \u7BC7"]}),r.result.factsWritten>0&&(0,i.jsxs)("span",{children:["\u6574\u5408\u4E8B\u5B9E ",r.result.factsWritten," \u6761"]}),r.result.openLoopsWritten>0&&(0,i.jsxs)("span",{children:["\u672A\u5B8C\u6302\u5FF5 ",r.result.openLoopsWritten," \u6761"]}),r.result.momentsExtracted>0&&(0,i.jsxs)("span",{children:["\u76F8\u5904\u9ED8\u5951 ",r.result.momentsExtracted," \u6761"]}),r.result.initialPersonaWritten&&(0,i.jsx)("span",{children:"\u5DF2\u521D\u59CB\u5316\u521D\u671F\u6027\u683C"}),r.result.archivedSnapshots?.length>0&&(0,i.jsxs)("span",{children:["\u65E7\u6838\u5FC3/\u4EBA\u8BBE\u5F52\u6863 ",r.result.archivedSnapshots.length," \u4EFD"]}),r.result.resumedSegments>0&&(0,i.jsxs)("span",{children:["\u65AD\u70B9\u7EED\u4F20 ",r.result.resumedSegments," \u6BB5"]}),r.result.concurrencyUsed>1&&(0,i.jsxs)("span",{children:["\u9759\u9ED8\u5E76\u53D1 \xD7",r.result.concurrencyUsed]}),r.result.auditedWindows>0&&(0,i.jsxs)("span",{children:["\u539F\u6587\u6838\u5BF9 ",r.result.auditedWindows," \u7A97\u53E3"]}),r.result.documentReview&&(0,i.jsxs)("span",{children:["\u7EC8\u5BA1 ",r.result.documentReview.checkedDocuments," \u4EFD\u6587\u6863 \xB7 \u4FEE\u590D ",r.result.documentReview.repairedLinks," \u5904\u94FE\u63A5"]}),r.result.identityStats&&(0,i.jsxs)("span",{children:["\u8EAB\u4EFD\u6838\u5BF9 ",r.result.identityStats.modelRequests," \u6B21 \xB7 \u590D\u7528 ",r.result.identityStats.cachedPairs," \u5BF9"]}),r.result.unresolvedCount>0&&(0,i.jsxs)("span",{children:["\u5F85\u786E\u8BA4 ",r.result.unresolvedCount," \u9879"]}),r.result.legacyWindows>0&&(0,i.jsxs)("span",{children:["\u65E7\u5B58\u6863\u7F3A\u5C11\u539F\u6587 ",r.result.legacyWindows," \u7A97\u53E3"]}),r.result.skippedSegments>0&&(0,i.jsxs)("span",{children:["\u8DF3\u8FC7\u5F02\u5E38\u5206\u6BB5 ",r.result.skippedSegments," \u6BB5"]}),r.result.unattachedCount>0&&(0,i.jsxs)("span",{style:{color:"var(--plm-danger)"},children:[r.result.unattachedCount," \u6761\u672A\u80FD\u6302\u8F7D\u5230\u5DE5\u4F5C\u533A\uFF08\u8BF7\u68C0\u67E5\u76EE\u5F55\u6743\u9650\uFF09"]})]})]})]}),(0,i.jsxs)("div",{style:{marginTop:"auto",display:"flex",justifyContent:"space-between",alignItems:"center",paddingTop:14,borderTop:"1px solid var(--plm-hairline)"},children:[(0,i.jsx)("button",{className:"plm-btn",disabled:Ue||ne,onClick:()=>{y?(P(!1),hn(""),Le(null),d(1)):d(2)},children:y?"\u2190 \u8FD4\u56DE\u7B2C\u4E00\u6B65":"\u2190 \u8FD4\u56DE\u4FEE\u6539"}),(0,i.jsxs)("div",{style:{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"},children:[r?.status==="running"&&(0,i.jsx)("button",{type:"button",className:"plm-btn",disabled:E||r.pauseRequested||le,onClick:Ct,children:r.pauseRequested||E?"\u7B49\u5F85\u5F53\u524D\u6B65\u9AA4\u5B8C\u6210\u2026":"\u6682\u505C\u5206\u6790"}),r?.status==="paused"&&(0,i.jsx)("button",{type:"button",className:"plm-btn plm-btn-primary",disabled:E||le,onClick:a,children:E?"\u6B63\u5728\u6062\u590D\u2026":"\u7EE7\u7EED\u5206\u6790"}),Ue&&(0,i.jsx)("button",{type:"button",className:"plm-btn",disabled:le,onClick:r.stalled?ee:W,children:le?"\u6B63\u5728\u53D6\u6D88\u2026":r.stalled?"\u53D6\u6D88\u5E76\u91CD\u8BD5\u5F53\u524D\u6B65\u9AA4":"\u53D6\u6D88\u4EFB\u52A1"}),r?.status==="done"?(0,i.jsx)("button",{className:"plm-btn plm-btn-primary",onClick:t,children:"\u5B8C\u6210"}):r?.status==="paused"?null:y?(0,i.jsx)("button",{type:"button",className:"plm-btn plm-btn-primary",disabled:Ue||ne||S,onClick:()=>tn(r?.archiveDir||L),children:Ue||ne?"\u6B63\u5728\u5904\u7406\u2026":"\u7EE7\u7EED\u5904\u7406\uFF08\u81EA\u52A8\u7EED\u4F20\uFF09"}):(0,i.jsx)("button",{className:"plm-btn plm-btn-primary",disabled:Ue||ne||S||Oe.extractCount===0&&Oe.saveDshCount===0,onClick:gt,children:r?.status==="running"||ne?"\u6B63\u5728\u5904\u7406\u2026":r?.status==="error"||r?.status==="cancelled"?"\u7EE7\u7EED\u5904\u7406\uFF08\u81EA\u52A8\u7EED\u4F20\uFF09":"\u5F00\u59CB\u5904\u7406"})]})]})]}),r&&On&&(0,i.jsx)(zt,{job:r,onHide:()=>Hn(!1)})]})]})]})}),document.body)}function ta(){let[n,t]=(0,H.useState)(!1);return(0,i.jsxs)(i.Fragment,{children:[(0,i.jsxs)("button",{type:"button",className:"plm-dsh-sidebar-action",onClick:()=>t(!0),title:"\u5BFC\u5165\u804A\u5929\u8BB0\u5F55\uFF08\u652F\u6301\u6311\u9009\u7279\u5B9A\u5BF9\u8BDD\u5E76\u63D0\u53D6\u4E3A\u8BB0\u5FC6\uFF09",children:[(0,i.jsxs)("svg",{width:"15",height:"15",viewBox:"0 0 16 16",fill:"none",stroke:"currentColor",strokeWidth:"1.4",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[(0,i.jsx)("path",{d:"M8 2.5v7.5"}),(0,i.jsx)("path",{d:"M5.2 7.2L8 10l2.8-2.8"}),(0,i.jsx)("path",{d:"M2.5 11.5v1a1 1 0 001 1h9a1 1 0 001-1v-1"})]}),(0,i.jsx)("span",{children:"\u5BFC\u5165\u5BF9\u8BDD"})]}),n&&(0,i.jsx)(kt,{onClose:()=>t(!1)})]})}var lt=["ASSETS","ARCHIVE","PROJECTS","REFERENCE","HUMAN","PERSONA","MEMORY","SYSTEM","CORE","SKILLS"],Ha=Math.PI*(3-Math.sqrt(5)),Xa=Math.PI*2/3,Rt=54,it=48,Ga=34,oa=32,ia=24,_t=["core","skill","external"];function qa(n=0){let t=Math.max(0,Number(n)||0);return t>=1e4?17.5:t>=5e3?13.5:t>=2e3?11:8.5}function Ua(n={}){return n.kind==="aggregate"?Math.min(26,12+Math.log2(Math.max(1,Number(n.aggregateCount)||1)+1)*1.35):qa(n.chars)}function Va(n){let t=2166136261;for(let l of String(n))t^=l.codePointAt(0),t=Math.imul(t,16777619);return(t>>>0)/4294967295*Math.PI*2}function Ya(n,t){let l=lt.indexOf(n),s=lt.indexOf(t);return l>=0&&s>=0?l-s:l>=0?-1:s>=0?1:n.localeCompare(t)}function Ja(n,t,l,s){let d=[...s].sort((I,L)=>String(I.id).localeCompare(String(L.id))),m=Va(t),b=d.map((I,L)=>{let p=l==="core"&&L<3,$=l==="core"?Rt*.68+(p?0:Rt*Math.sqrt(Math.ceil((L-2)/3))):Rt*Math.sqrt(L),R=p?m+L*Xa:m+L*Ha;return{node:I,x:Math.cos(R)*$,y:Math.sin(R)*$*.9,radius:Ua(I)}}),C=b.reduce((I,L)=>({minX:Math.min(I.minX,L.x-L.radius),maxX:Math.max(I.maxX,L.x+L.radius),minY:Math.min(I.minY,L.y-L.radius),maxY:Math.max(I.maxY,L.y+L.radius)}),{minX:1/0,maxX:-1/0,minY:1/0,maxY:-1/0}),{minX:x,maxX:v,minY:w,maxY:u}=C,c={x:(x+v)/2,y:(w+u)/2};return{id:n,name:t,tier:l,points:b,cloudCenter:c,isCoreGroup:l==="core",z:l==="core"?48:l==="skill"?20:0,width:Math.max(104,v-x+Ga*2),height:Math.max(92,u-w+oa+ia)}}function Pt(n,t){return{minX:t.x-n.width/2,maxX:t.x+n.width/2,minY:t.y-n.height/2,maxY:t.y+n.height/2}}function Ka(n,t){return n.minX<t.maxX+it&&n.maxX+it>t.minX&&n.minY<t.maxY+it&&n.maxY+it>t.minY}function aa(n){return Math.max(Math.hypot(n.minX,n.minY),Math.hypot(n.minX,n.maxY),Math.hypot(n.maxX,n.minY),Math.hypot(n.maxX,n.maxY))}function Qa(n){let t=new Map,l=[],d=n.find(C=>C.tier==="core")||n.find(C=>C.name==="MEMORY")||[...n].sort((C,x)=>x.points.length-C.points.length)[0];if(d){let C={x:0,y:0};t.set(d.id,C),l.push(Pt(d,C))}let m=l.length?aa(l[0]):0,b=0;for(let C of _t){let x=n.filter(c=>c.tier===C&&c!==d);if(x.length===0)continue;let v=m+Math.max(...x.map(c=>Math.hypot(c.width/2,c.height/2)))+it,w=Math.PI*2/x.length,u=-Math.PI/2+b%2*w*.5;for(let c=0;c<x.length;c+=1){let N=x[c],I=u+c*w,L=Math.max(24,Math.min(N.width,N.height)*.16),p=v,$,R;do if($={x:Math.cos(I)*p,y:Math.sin(I)*p},R=Pt(N,$),l.some(y=>Ka(R,y)))p+=L;else break;while(!0);t.set(N.id,$),l.push(R)}m=Math.max(...l.map(aa)),b+=1}return t}function fn(n,t,l,s,d){if(!d)return{x:n,y:t};let m=n-s.x,b=t-s.y,C=-13*Math.PI/180,x=Math.cos(C),v=Math.sin(C),w=m*x-b*v,u=(m*v+b*x)*.74;return{x:s.x+w,y:s.y+u-l}}function la(n=[],t=new Map,l=!1){let s=[],d=new Map;for(let g of n){let k=g.tier==="core"?"core":g.tier==="skill"?"skill":"external";if(k==="core"){s.push(g);continue}let B=g.group||"OTHER",T=`${k}:${B}`;d.has(T)||d.set(T,{id:T,name:B,tier:k,nodes:[]}),d.get(T).nodes.push(g)}let m=[...d.values()];s.length>0&&m.push({id:"core-nucleus",name:"CORE",tier:"core",nodes:s});let b=new Set(m.filter(g=>g.tier!=="core").filter((g,k,B)=>B.some((T,se)=>se!==k&&T.name===g.name)).map(g=>g.name)),C=m.sort((g,k)=>_t.indexOf(g.tier)-_t.indexOf(k.tier)||Ya(g.name,k.name)).map(g=>{let k=g.tier==="core"?"CORE":b.has(g.name)?`${g.name} / ${g.tier==="skill"?"SKILL":"EXT"}`:g.name;return Ja(g.id,k,g.tier,g.nodes)});if(C.length===0)return{nodeMap:new Map,boxes:[],bounds:{x:-40,y:-40,w:400,h:340}};let x=Qa(C),v=[],w=[];for(let g of C){let k=x.get(g.id),B=Pt(g,k),T=(oa-ia)/2;v.push({id:g.id,name:g.name,tier:g.tier,nodeIds:g.points.map(({node:se})=>se.id),isCoreGroup:g.isCoreGroup,z:g.z,...B});for(let se of g.points){let Ne=t.get(se.node.path);w.push({...se.node,rawX:k.x+se.x-g.cloudCenter.x,rawY:k.y+se.y-g.cloudCenter.y+T,z:g.z,r:se.radius,limit:Ne?.limit||null,bodyChars:Ne?.bodyChars??se.node.chars,limitUsageRatio:Ne?.limitUsageRatio??0,overLimit:!!Ne?.overLimit})}}let u=Math.min(...v.map(g=>g.minX)),c=Math.max(...v.map(g=>g.maxX)),N=Math.min(...v.map(g=>g.minY)),I=Math.max(...v.map(g=>g.maxY)),L={x:(u+c)/2,y:(N+I)/2},p=new Map,$=1/0,R=1/0,y=-1/0,P=-1/0,j=(g,k=0)=>{$=Math.min($,g.x-k),R=Math.min(R,g.y-k),y=Math.max(y,g.x+k),P=Math.max(P,g.y+k)},V=v.map(g=>{let k=[fn(g.minX,g.minY,g.z,L,l),fn(g.maxX,g.minY,g.z,L,l),fn(g.maxX,g.maxY,g.z,L,l),fn(g.minX,g.maxY,g.z,L,l)],B=[fn(g.minX,g.minY,0,L,l),fn(g.maxX,g.minY,0,L,l),fn(g.maxX,g.maxY,0,L,l),fn(g.minX,g.maxY,0,L,l)];return k.forEach(T=>j(T,14)),B.forEach(T=>j(T,10)),{...g,corners:k,groundCorners:B,points:k.map(T=>`${T.x.toFixed(1)},${T.y.toFixed(1)}`).join(" "),groundPoints:B.map(T=>`${T.x.toFixed(1)},${T.y.toFixed(1)}`).join(" "),labelPos:{x:k[0].x+18,y:k[0].y+24}}});for(let g of w){let k=fn(g.rawX,g.rawY,g.z,L,l),B=fn(g.rawX,g.rawY,0,L,l);j(k,g.r+22),j(B,g.r+10),p.set(g.id,{...g,x:k.x,y:k.y,gx:B.x,gy:B.y})}let S=46;return{nodeMap:p,boxes:V,bounds:{x:$-S,y:R-S,w:Math.max(400,y-$+S*2),h:Math.max(340,P-R+S*2)}}}function Za(n,t=0,l=800){let s=t===1?16:t===2?Math.max(1,l):1;return Math.max(-600,Math.min(600,(Number(n)||0)*s))}function ra(n,t=0,l=800){return Math.exp(-Za(n,t,l)*.0012)}var Tt=["core","skill","external"];function da(n={}){return String(n?.path||n?.id||"").replace(/\\/g,"/").replace(/^\/+/,"").split("/").filter(Boolean)}function ma(n=[]){let t=n.map(s=>`${s.path||s.id}:${String(s.description||"").slice(0,24)}`).sort().join("|"),l=2166136261;for(let s=0;s<t.length;s+=1)l^=t.charCodeAt(s),l=Math.imul(l,16777619);return(l>>>0).toString(36)}function sa(n=[],t="\u96F6\u6563\u8BB0\u5FC6"){let l=new Set(n.map(m=>{let b=da(m);return b.length>=2?b[b.length-2]:""}).filter(Boolean));if(l.size===1)return`${[...l][0]}/`;let s=n.map(m=>String(m.description||"").trim()).find(Boolean);return s?s.replace(/[#*`\[\]()]/g,"").trim().slice(0,8)||t:(n.map(m=>String(m.label||"").trim()).find(Boolean)||t).slice(0,8)}function eo(n=[],t=[]){if(n.length<3)return{clusters:[],singles:n};let l=new Set(n.map(w=>w.id)),s=new Map(n.map(w=>[w.id,w])),d=new Map(n.map(w=>[w.id,new Set]));for(let w of t)l.has(w.source)&&l.has(w.target)&&w.source!==w.target&&(d.get(w.source).add(w.target),d.get(w.target).add(w.source));let m=new Set,b=[],C=[];for(let w of n){if(m.has(w.id))continue;let u=[],c=[w.id];for(m.add(w.id);c.length>0;){let N=c.pop();u.push(s.get(N));for(let I of d.get(N)||[])m.has(I)||(m.add(I),c.push(I))}u.length>=3?b.push(u.sort(Ln)):C.push(...u)}let x=new Map,v=[];for(let w of C){let u=da(w),c=u.length>=2?u.slice(0,Math.min(2,u.length-1)).join("/"):"";c?(x.has(c)||x.set(c,[]),x.get(c).push(w)):v.push(w)}for(let[,w]of[...x.entries()].sort((u,c)=>u[0].localeCompare(c[0])))w.length>=3?b.push(w.sort(Ln)):v.push(...w);return{clusters:b,singles:v}}function pa(n){return Tt.includes(n?.tier)?n.tier:"external"}function Ln(n,t){return String(n.id).localeCompare(String(t.id))}function no(n,t){return Tt.indexOf(n.tier)-Tt.indexOf(t.tier)||String(n.group).localeCompare(String(t.group))}function Fn(n,t,l){return`aggregate:${n}:${t}:${encodeURIComponent(String(l))}`}function Wn({id:n,label:t,tier:l,group:s,children:d,members:m=[],kind:b="aggregate",depth:C=0}){let x=m.length?m:d.map(c=>c.node).filter(Boolean),v=m.length||d.reduce((c,N)=>c+(N.aggregateCount||1),0),w=m.reduce((c,N)=>c+(Number(N.chars)||0),0)||d.reduce((c,N)=>c+(Number(N.aggregateChars??N.chars)||0),0),u=m.slice(0,12).map(c=>({path:c.path||c.id,label:c.label||c.path||c.id,description:c.description||""}));return{id:n,path:"",label:t,description:`${v.toLocaleString()} \u7BC7\u76F8\u5173\u96F6\u6563\u8BB0\u5FC6\uFF0C\u70B9\u51FB\u5C55\u5F00\u67E5\u770B`,tier:l,group:s,chars:w,aggregateChars:w,aggregateCount:v,aggregateKind:b,clusterHash:m.length?ma(m):n,memberItems:u,kind:"aggregate",isMarkdown:!1,inDegree:0,outDegree:0,depth:C}}function Et(n,t){let l=[...n].sort(Ln),s=Math.min(t,Math.ceil(l.length/t)),d=Math.ceil(l.length/s),m=[];for(let b=0;b<l.length;b+=d)m.push(l.slice(b,b+d));return m}function ca(n={}){let t=Array.isArray(n?.nodes)?n.nodes:[],l=Array.isArray(n?.edges)?n.edges:[],s=new Map,d=new Map,m=new Map,b=new Set,C=[],x=new Map,v=[];for(let p of t){s.set(p.id,p);let $=pa(p);if($==="core"){v.push(p);continue}let R=String(p.group||"OTHER"),y=`${$}\0${R}`;x.has(y)||x.set(y,{tier:$,group:R,nodes:[]}),x.get(y).nodes.push(p)}let w=v.sort((p,$)=>{let R=(Number(p.inDegree)||0)+(Number(p.outDegree)||0);return(Number($.inDegree)||0)+(Number($.outDegree)||0)-R||Ln(p,$)}),u=w.slice(0,6);for(let p of u)C.push(p.id),m.set(p.id,[p.id]);if(w.length>6){let p=w.slice(6).sort(Ln),$=Fn("core","core","satellites"),R=Wn({id:$,label:"\u6838\u5FC3\u536B\u661F",tier:"core",group:"CORE",children:[],members:p,kind:"core"});s.set($,R),b.add($),C.push($);let y=(P,j,V,S,g=[$])=>{if(j.length<=36){d.set(P,j.map(T=>T.id));for(let T of j)m.set(T.id,[...g,T.id]);return}let k=Et(j,36),B=[];k.forEach((T,se)=>{let Ne=Fn("cluster","core",`${S}:${V}:${se+1}`),ve=Wn({id:Ne,label:`\u6838\u5FC3\u7C07 ${String(se+1).padStart(2,"0")}`,tier:"core",group:"CORE",children:[],members:T,kind:"cluster",depth:V});s.set(Ne,ve),b.add(Ne),B.push(Ne);for(let pe of T)m.set(pe.id,[...g,Ne,pe.id]);y(Ne,T,V+1,`${S}:${se+1}`,[...g,Ne])}),d.set(P,B)};y($,p,1,"core")}let c=[...x.values()].map(p=>({...p,nodes:p.nodes.sort(Ln)})).sort(no),N=new Map;for(let p of l)N.set(p.source,(N.get(p.source)||0)+1),N.set(p.target,(N.get(p.target)||0)+1);let I=p=>pa(p)==="core"||(Number(p.chars)||0)>=2500||(N.get(p.id)||0)>=4;if(t.length<=60){for(let p of c)for(let $ of p.nodes)C.push($.id),m.set($.id,[$.id]);return{roots:C,itemById:s,childrenById:d,pathByNodeId:m,aggregateIds:b,sourceNodes:t,sourceEdges:l}}if(t.length<=1500){let p=($,R,y,P,j)=>{if(R.length<=36){d.set($,R.map(g=>g.id));for(let g of R)m.set(g.id,[...j,g.id]);return}let V=Et(R,36),S=[];V.forEach((g,k)=>{let B=k+1,T=Fn("cluster",R[0]?.tier||"external",`${P}:${B}`),se=Wn({id:T,label:sa(g,`${P.split("/").pop()||"\u788E\u7247"} #${B}`),tier:R[0]?.tier||"external",group:R[0]?.group||"OTHER",children:[],members:g,kind:"cluster",depth:y});s.set(T,se),b.add(T),S.push(T);for(let Ne of g)m.set(Ne.id,[...j,T,Ne.id]);p(T,g,y+1,`${P}:${B}`,[...j,T])}),d.set($,S)};for(let $ of c){let R=[],y=[];for(let S of $.nodes)I(S)?R.push(S):y.push(S);R.sort((S,g)=>{let k=(Number(S.chars)||0)+(N.get(S.id)||0)*800;return(Number(g.chars)||0)+(N.get(g.id)||0)*800-k||Ln(S,g)});let P=R.slice(0,14);R.length>14&&y.push(...R.slice(14));for(let S of P)C.push(S.id),m.set(S.id,[S.id]);if(y.length<10){for(let S of y)C.push(S.id),m.set(S.id,[S.id]);continue}let{clusters:j,singles:V}=eo(y,l);for(let S of V)C.push(S.id),m.set(S.id,[S.id]);j.forEach((S,g)=>{let k=Fn("scattered",$.tier,`${$.group}:${g+1}:${ma(S)}`),B=Wn({id:k,label:sa(S,`${$.group} \u788E\u7247`),tier:$.tier,group:$.group,children:[],members:S,kind:"group",depth:1});s.set(k,B),b.add(k),C.push(k);for(let T of S)m.set(T.id,[k,T.id]);p(k,S,1,`${$.group}:${g+1}`,[k])})}return{roots:C,itemById:s,childrenById:d,pathByNodeId:m,aggregateIds:b,sourceNodes:t,sourceEdges:l}}let L=16;for(let p of c){if(p.nodes.length<=L){for(let P of p.nodes)C.push(P.id),m.set(P.id,[P.id]);continue}let $=Fn("group",p.tier,p.group),R=Wn({id:$,label:p.group,tier:p.tier,group:p.group,children:[],members:p.nodes,kind:"group"});s.set($,R),b.add($),C.push($);let y=(P,j,V,S,g=[$])=>{if(j.length<=36){d.set(P,j.map(T=>T.id));for(let T of j)m.set(T.id,[...g,T.id]);return}let k=Et(j,36),B=[];k.forEach((T,se)=>{let Ne=se+1,ve=Fn("cluster",p.tier,`${p.group}:${S}:${Ne}`),pe=Wn({id:ve,label:`${p.group} #${String(Ne).padStart(2,"0")}`,tier:p.tier,group:p.group,children:[],members:T,kind:"cluster",depth:V});s.set(ve,pe),b.add(ve),B.push(ve);for(let me of T)m.set(me.id,[...g,ve,me.id]);y(ve,T,V+1,`${S}:${Ne}`,[...g,ve])}),d.set(P,B)};for(let P of p.nodes)m.set(P.id,[$,P.id]);y($,p.nodes,1,"cluster")}return{roots:C,itemById:s,childrenById:d,pathByNodeId:m,aggregateIds:b,sourceNodes:t,sourceEdges:l}}function to(n,t=[]){let l=[...n.roots],s=[];for(let d of t){if(!n.aggregateIds.has(d)||!l.includes(d))break;s.push(d);let m=n.childrenById.get(d)||[],b=l.indexOf(d);l.splice(b,1,...m)}return s}function ua(n,t,l=[]){let s=to(t,l),d=[...t.roots];for(let u of s){let c=d.indexOf(u);if(c<0)break;d.splice(c,1,...t.childrenById.get(u)||[])}let m=new Set(d),b=new Map;for(let u of t.sourceNodes){let c=t.pathByNodeId.get(u.id)||[u.id],N=c[0];for(let I of s){let L=c.indexOf(I);if(L<0)break;N=c[L+1]||I}m.has(N)&&b.set(u.id,N)}let C=new Map;for(let u of t.sourceEdges){let c=b.get(u.source),N=b.get(u.target);if(!c||!N||c===N)continue;let I=u.kind||"link",L=`${c}\0${N}\0${I}`,p=C.get(L)||{source:c,target:N,kind:I,label:u.label||"",count:0};p.count+=Number(u.weight)>0?Number(u.weight):1,C.set(L,p)}let x=[...C.values()].sort((u,c)=>c.count-u.count||u.source.localeCompare(c.source)||u.target.localeCompare(c.target)).slice(0,480).map(u=>({...u,weight:u.count})),v=d.map(u=>t.itemById.get(u)).filter(Boolean),w=[{id:"",label:"\u661F\u56FE\u603B\u89C8"},...s.map(u=>({id:u,label:t.itemById.get(u)?.label||"\u672A\u547D\u540D\u533A\u57DF"}))];return{nodes:v,edges:x,expandedPath:s,breadcrumbs:w,visibleNodeCount:v.length,visibleEdgeCount:x.length}}var ao=`#version 300 es
precision highp float;
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`,oo=`#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 outColor;

uniform vec2 u_res;
uniform float u_time;
uniform float u_dark;
uniform int u_count;
uniform vec2 u_p0[8];
uniform vec2 u_p1[8];
// u_meta: x = head(0..1 \u6781\u901F\u8D2F\u901A\u8FDB\u5EA6), y = decay(0..1 \u4EAE\u5EA6\u4F59\u6656\u5305\u7EDC), z = refract(0..1 \u8272\u6563\u5F20\u5F00\u5EA6), w = seed
uniform vec4 u_meta[8];
// u_geo: x = k(\u6BCF SVG \u5355\u4F4D\u5C4F\u5E55\u50CF\u7D20), y = \u8D77\u70B9\u8BB0\u5FC6\u7403\u5C4F\u5E55\u534A\u5F84, z = \u7EC8\u70B9\u8BB0\u5FC6\u7403\u5C4F\u5E55\u534A\u5F84
uniform vec4 u_geo[8];

// \u5706\u5F62\u68F1\u955C\u8272\u6563\u5149\u6CE2\u901A\u9053
uniform int u_waveCount;
// u_wavePos: xy = \u6CE2\u5FC3\u5C4F\u5E55 CSS \u5750\u6807, z = \u5F53\u524D\u6CE2\u73AF\u534A\u5F84(px), w = \u5165\u5C04\u5149\u675F\u65B9\u5411\u89D2(rad)
uniform vec4 u_wavePos[2];
// u_waveMeta: x = \u8FDB\u5EA6 t(0..1), y = \u5F3A\u5EA6 alpha(0..1), z = \u7F29\u653E\u7CFB\u6570 k, w = \u73AF\u6743\u91CD(\u4E3B\u6CE2 1.0 / \u6B21\u7EA7\u4F59\u6CE2 0.55)
uniform vec4 u_waveMeta[2];

// \u6697\u623F\u73AF\u5883\u5149\u6F2B\u53CD\u5C04\u901A\u9053\uFF08\u968F\u60AC\u505C\u8282\u70B9\u4E0E\u6D3B\u8DC3\u5149\u6548\u67D4\u548C\u547C\u5E94\u80CC\u666F\u8272\u8C03\uFF09
// u_ambientPos: xy = \u60AC\u505C\u7403\u4F53\u5C4F\u5E55\u5750\u6807, z = \u5F25\u6563\u534A\u5F84, w = \u5F53\u524D\u73AF\u5883\u5149\u5F3A\u5EA6(0..1)
uniform vec4 u_ambientPos;
uniform vec3 u_ambientCol;

// \u5B89\u5168\u9AD8\u65AF\u8870\u51CF\uFF08\u907F\u514D GLSL \u4E2D pow(\u8D1F\u6570) \u672A\u5B9A\u4E49\uFF09
float gauss(float x) { return exp(-x * x); }

// 5 \u6CE2\u957F\u4F4E\u9971\u548C\u5149\u5B66\u73BB\u7483\u6743\u91CD \u2014 \u6DF1\u8272\u6A21\u5F0F\uFF08\u65B9\u6848 A\uFF1A\u6708\u5149\u6C34\u94F6\u94F6\u767D\u4E3A\u4E3B\uFF0C\u8FB9\u7F18\u4EC5\u900F\u4E00\u4E1D\u6781\u514B\u5236\u7684\u94C2\u91D1\u6696\u94F6\u4E0E\u51B0\u5DDD\u96FE\u84DD\uFF0C\u96F6 AI \u7D2B\uFF09
vec3 spectralDark(int j) {
  if (j == 0) return vec3(0.24, 0.21, 0.18);   // \u03BB = -1.0 \u6781\u6DE1\u94C2\u91D1\u6696\u94F6
  if (j == 1) return vec3(0.22, 0.21, 0.20);   // \u03BB = -0.5 \u6708\u5149\u67D4\u767D
  if (j == 2) return vec3(0.20, 0.21, 0.22);   // \u03BB =  0.0 \u7EAF\u51C0\u6C34\u94F6\u767D
  if (j == 3) return vec3(0.17, 0.20, 0.24);   // \u03BB = +0.5 \u51B0\u96FE\u51B7\u94F6
  return vec3(0.14, 0.18, 0.25);               // \u03BB = +1.0 \u6781\u6DE1\u51B0\u5DDD\u96FE\u84DD
}

// 5 \u6CE2\u957F\u4F4E\u9971\u548C\u5149\u5B66\u73BB\u7483\u8272\u677F \u2014 \u4EAE\u8272\u6A21\u5F0F\uFF08\u65B9\u6848 A\uFF1A\u6E05\u900F\u51B0\u94F6\u7070 + \u6781\u6DE1\u96FE\u84DD\u73BB\u7483\u6298\u5C04\uFF0C\u4E0D\u53D1\u9ED1\u3001\u4E0D\u82B1\u54E8\u3001\u96F6 AI \u7D2B\uFF09
vec3 spectralLight(int j) {
  if (j == 0) return vec3(0.58, 0.56, 0.54);   // \u03BB = -1.0 \u6696\u96FE\u94C2\u91D1\u7070
  if (j == 1) return vec3(0.50, 0.53, 0.58);   // \u03BB = -0.5 \u6D45\u96FE\u94F6\u7070
  if (j == 2) return vec3(0.42, 0.48, 0.58);   // \u03BB =  0.0 \u6E05\u900F\u51B0\u94F6
  if (j == 3) return vec3(0.32, 0.45, 0.66);   // \u03BB = +0.5 \u6DE1\u94A2\u96FE\u84DD
  return vec3(0.26, 0.42, 0.72);               // \u03BB = +1.0 \u6E05\u96C5\u6D45\u94B4\u84DD
}

// \u7EDF\u4E00\u7269\u7406\u591A\u5149\u8C31\u91C7\u6837\u5668\uFF08\u65B9\u6848 A\uFF1A\u6DB2\u6001\u767D\u819C\u6C34\u94F6\u73BB\u7483\u8D28\u611F\uFF0C\u514B\u5236\u3001\u7EAF\u51C0\u3001\u6C38\u4E0D\u8FDD\u548C\uFF09
vec4 sampleSpectralField(float d, float sigma, float baseWarp, float dispAmt, float isDark) {
  vec3 colSum = vec3(0.0);
  float valSum = 0.0;
  float maxVal = 0.0;
  for (int j = 0; j < 5; j++) {
    float lam = float(j) * 0.5 - 1.0;
    float sampleD = d - baseWarp * (1.0 + 0.30 * lam) + dispAmt * lam;
    float v = gauss(sampleD / sigma) + 0.26 * gauss(sampleD / (sigma * 2.35));
    colSum += (isDark > 0.5 ? spectralDark(j) : spectralLight(j)) * v;
    valSum += v;
    maxVal = max(maxVal, v);
  }
  if (isDark > 0.5) {
    return vec4(colSum, max(colSum.r, max(colSum.g, colSum.b)));
  }
  // \u4EAE\u8272\u6A21\u5F0F\uFF1A\u6E05\u900F\u51B0\u94F6\u73BB\u7483\u82AF + \u8FB9\u7F18\u6781\u6DE1\u96FE\u84DD/\u94C2\u91D1\u6298\u5C04\uFF0C\u5E72\u51C0\u67D4\u548C
  vec3 glassCol = colSum / max(0.0001, valSum);
  float overlap = smoothstep(2.0, 4.8, valSum);
  vec3 silverCore = vec3(0.30, 0.40, 0.58);
  vec3 finalLightCol = mix(glassCol, silverCore, overlap * 0.42) + vec3(0.18, 0.20, 0.22) * (overlap * overlap);
  float lightEnergy = clamp(valSum * 0.30 + maxVal * 0.28, 0.0, 1.25);
  return vec4(clamp(finalLightCol, 0.0, 1.0), lightEnergy);
}

// \u8FDE\u7EED\u5E73\u6ED1 2D \u6D41\u4F53\u6298\u5C04\u573A\uFF08\u6A21\u62DF\u6DB2\u6001\u73BB\u7483\u8868\u9762\u5FAE\u98A4\u66F2\u7387\uFF09
float liquidWave(vec2 p, float t, float seed) {
  float a = sin(p.x * 1.15 + t * 1.45 + seed * 6.2831) * cos(p.y * 0.95 - t * 1.1 + seed * 3.7);
  float b = sin((p.x * 0.72 - p.y * 1.28) * 1.65 - t * 1.85 + seed * 11.3) * 0.55;
  float c = cos((p.x * 1.48 + p.y * 0.64) * 2.3 + t * 2.15 + seed * 19.1) * 0.28;
  return (a + b + c) / 1.83;
}

void main() {
  // \u5C4F\u5E55 CSS \u50CF\u7D20\u5750\u6807\uFF08\u5DE6\u4E0A\u89D2\u4E3A\u539F\u70B9\uFF0C\u4E0E SVG \u5C4F\u5E55\u5750\u6807\u4E25\u4E1D\u5408\u7F1D\uFF09
  vec2 px = vec2(v_uv.x * u_res.x, (1.0 - v_uv.y) * u_res.y);

  vec3 totalCol = vec3(0.0);
  float totalAlpha = 0.0;
  vec3 lightAccumCol = vec3(0.0);
  float lightAccumW = 0.0;

  // =========================================================================
  // 0. \u6697\u623F / \u767D\u7EB8\u73AF\u5883\u5149\u6F2B\u53CD\u5C04\uFF08\u6781\u514B\u5236\u6D53\u5EA6\uFF0C\u8BA9\u80CC\u666F\u968F\u60AC\u505C\u4E0E\u8109\u51B2\u6E29\u67D4\u547C\u5438\uFF09
  // =========================================================================
  if (u_ambientPos.w > 0.004 && u_ambientPos.z > 10.0) {
    float ad = length(px - u_ambientPos.xy) / u_ambientPos.z;
    float aGlow = gauss(ad) * u_ambientPos.w * mix(0.042, 0.068, u_dark);
    if (u_dark > 0.5) {
      totalCol += u_ambientCol * aGlow;
      totalAlpha += aGlow;
    } else {
      lightAccumCol += u_ambientCol * aGlow;
      lightAccumW += aGlow;
    }
  }

  // =========================================================================
  // 1. \u6CBF\u771F\u5B9E\u8FDE\u63A5\u7EBF\u7684\u6781\u901F\u5149\u5B66\u8109\u51B2\uFF08\u7D27\u81F4\u3001\u4E0E\u8BB0\u5FC6\u7403/\u8FDE\u7EBF\u7B49\u6BD4\uFF09
  // =========================================================================
  for (int i = 0; i < 8; i++) {
    if (i >= u_count) break;

    vec4 meta = u_meta[i];
    float head = meta.x;
    float decay = meta.y;
    float refract = meta.z;
    float seed = meta.w;
    if (decay <= 0.004 || head <= 0.004) continue;

    vec4 geo = u_geo[i];
    float k = geo.x;
    float r0 = geo.y;
    float r1 = geo.z;

    vec2 p0 = u_p0[i];
    vec2 p1 = u_p1[i];
    vec2 ab = p1 - p0;
    float len = length(ab);
    if (len < r0 + r1 + 4.0) continue;

    vec2 dir = ab / len;
    float sideSign = seed >= 0.0 ? 1.0 : -1.0;
    vec2 perp = vec2(-dir.y, dir.x) * sideSign;

    vec2 rel = px - p0;
    float along = dot(rel, dir);
    float signedD = dot(rel, perp);

    // \u6781\u8F7B\u7684\u52A8\u6548\u73AF\u5883\u6F2B\u53CD\u5C04\uFF08\u5149\u675F\u4E0E\u5149\u73AF\u91C7\u7528\u5B8C\u5168\u4E00\u81F4\u7684\u73AF\u5883\u8272\u6E29\uFF09
    vec2 midPt = (p0 + p1) * 0.5;
    float ambR = max(130.0, len * 1.15);
    float ambDist = length(px - midPt) / ambR;
    if (ambDist < 2.2) {
      float ambG = gauss(ambDist) * decay * mix(0.022, 0.034, u_dark);
      vec3 ambTint = u_dark > 0.5
        ? vec3(0.72, 0.80, 0.92)
        : vec3(0.38, 0.48, 0.64);
      if (u_dark > 0.5) {
        totalCol += ambTint * ambG;
        totalAlpha += ambG * 0.8;
      } else {
        lightAccumCol += ambTint * ambG;
        lightAccumW += ambG * 0.8;
      }
    }

    // \u5149\u675F\u4F53\u91CF\u6309\u4E24\u7AEF\u8BB0\u5FC6\u7403\u5E73\u5747\u534A\u5F84 rAvg \u7B49\u6BD4\u6536\u7EC6\uFF08\u7EA4\u5DE7\u5982\u5149\u7EA4\uFF09
    float rAvg = max(4.5 * k, (r0 + r1) * 0.5);
    float maxReach = rAvg * 0.68;
    if (along < 0.0 || along > len || abs(signedD) > maxReach) continue;

    // \u5149\u53EA\u5728\u4E24\u9897\u8BB0\u5FC6\u7403\u4E4B\u95F4\u7684\u53EF\u89C1\u7EBF\u6BB5\u4E0A\u4F20\u8F93\uFF0C\u7403\u4F53\u5185\u90E8\u4E0D\u88AB\u7CCA\u76D6
    float d0 = length(px - p0);
    float d1 = length(px - p1);
    float ballMask = smoothstep(r0 + 0.5, r0 + 2.2, d0) * smoothstep(r1 + 0.5, r1 + 2.2, d1);
    if (ballMask <= 0.003) continue;

    float headDist = len * head - along;
    float headMask = smoothstep(-0.22 * rAvg, 0.38 * rAvg, headDist);
    float frontBoost = gauss(headDist / (0.52 * rAvg)) * (1.0 - smoothstep(0.9, 1.0, head));
    float lineMask = headMask * ballMask;
    if (lineMask <= 0.003) continue;

    // \u6DB2\u6001\u73BB\u7483\u6D41\u52A8\u6298\u5C04\u573A\uFF1A\u968F\u4F59\u6656\u63A8\u79FB\uFF0C\u5149\u675F\u672C\u8EAB\u5F00\u59CB\u5FAE\u5FAE\u626D\u66F2\u5E76\u6309\u6CE2\u957F\u5206\u88C2\u8272\u6563
    vec2 glassCoord = vec2(along / rAvg * 1.25, signedD / rAvg * 3.8);
    float w1 = liquidWave(glassCoord, u_time, abs(seed));
    float w2 = liquidWave(glassCoord * 1.9 + vec2(3.1, -1.7), u_time * 1.2, abs(seed) + 0.43);
    float caustic = 0.88 + 0.24 * (0.5 + 0.5 * w2);

    float sigma = mix(0.048, 0.075, 1.0 - refract) * rAvg;
    float baseWarp = (w1 * 0.068 + w2 * 0.032) * refract * rAvg;
    // \u514B\u5236\u6E29\u548C\u7684\u6DB2\u6001\u73BB\u7483\u8272\u6563\u6BD4\uFF08disp / sigma = 1.65\uFF09\uFF0C\u4EC5\u5728\u8FB9\u7F18\u4F3C\u6709\u82E5\u65E0\u5730\u6D41\u8F6C\u94C2\u91D1\u4E0E\u51B0\u96FE\u84DD
    float dispAmt = smoothstep(0.04, 0.68, refract) * (sigma * 1.65) * (0.78 + 0.44 * abs(w1));

    vec4 sp = sampleSpectralField(signedD, sigma, baseWarp, dispAmt, u_dark);
    if (u_dark > 0.5) {
      vec3 pulseCol = sp.rgb * (2.15 + frontBoost * 1.55) * caustic;
      float gain = decay * lineMask * 1.12;
      totalCol += pulseCol * gain;
      totalAlpha += clamp(max(pulseCol.r, max(pulseCol.g, pulseCol.b)) * gain, 0.0, 1.0);
    } else {
      float w = clamp(sp.a * decay * lineMask * (0.92 + frontBoost * 0.35) * caustic, 0.0, 0.92);
      lightAccumCol += sp.rgb * w;
      lightAccumW += w;
    }
  }

  // =========================================================================
  // 2. \u7403\u4F53\u5706\u5F62\u5149\u6CE2\uFF08\u8C03\u7528\u5B8C\u5168\u76F8\u540C\u7684 5 \u6CE2\u957F\u7269\u7406\u8272\u6563\u91C7\u6837\u5668\uFF0C\u786E\u4FDD\u4E0E\u5149\u675F\u8272\u8C03 100% \u7EDF\u4E00\uFF09
  // =========================================================================
  for (int i = 0; i < 2; i++) {
    if (i >= u_waveCount) break;

    vec4 wp = u_wavePos[i];
    vec4 wm = u_waveMeta[i];
    float t = wm.x;
    float wAlpha = wm.y;
    float k = wm.z;
    float weight = wm.w;
    if (wAlpha <= 0.004 || wp.z < 0.5) continue;

    vec2 rel = px - wp.xy;
    float d = length(rel);
    float ringR = wp.z;

    // \u4E0E\u5149\u675F\u5B8C\u5168\u4E00\u81F4\u7684\u73AF\u5883\u53CD\u5149\u8272\u6E29
    float wAmbR = max(85.0, ringR * 3.8);
    if (d < wAmbR * 2.0) {
      float wAmbG = gauss(d / wAmbR) * wAlpha * weight * mix(0.022, 0.034, u_dark);
      vec3 wAmbCol = u_dark > 0.5
        ? vec3(0.72, 0.80, 0.92)
        : vec3(0.38, 0.48, 0.64);
      if (u_dark > 0.5) {
        totalCol += wAmbCol * wAmbG;
        totalAlpha += wAmbG * 0.8;
      } else {
        lightAccumCol += wAmbCol * wAmbG;
        lightAccumW += wAmbG * 0.8;
      }
    }

    float bandLimit = 9.0 * k;
    if (abs(d - ringR) > bandLimit) continue;

    float theta = atan(rel.y, rel.x);
    float relAngle = theta - wp.w;

    // 100% \u7EDD\u5BF9\u6570\u5B66\u6B63\u5706\u8F6E\u5ED3\uFF08\u96F6\u89D2\u5411\u5F84\u5411\u7578\u53D8\uFF09
    float arcA = 0.5 + 0.5 * cos(relAngle);
    float arcB = 0.5 + 0.5 * cos(relAngle - 2.75);
    float directionalRim = 0.66 + 0.34 * (0.60 * arcA * arcA + 0.40 * arcB * arcB);

    // \u7D27\u51D1\u9510\u5229\u7684\u5B8C\u7F8E\u6B63\u5706\u6C34\u94F6\u73BB\u7483\u73AF + \u6781\u514B\u5236\u7684\u94C2\u91D1/\u51B0\u96FE\u84DD\u6298\u5C04\u8FB9\u7F18
    float sharp = mix(0.56, 0.90, pow(t, 0.75)) * k;
    float ringDisp = smoothstep(0.04, 0.52, t) * (sharp * 1.65);

    vec4 wsp = sampleSpectralField(d - ringR, sharp, 0.0, ringDisp, u_dark);
    if (u_dark > 0.5) {
      vec3 wCol = wsp.rgb * (2.25 * weight);
      float gain = wAlpha * directionalRim * 1.12;
      totalCol += wCol * gain;
      totalAlpha += clamp(max(wCol.r, max(wCol.g, wCol.b)) * gain, 0.0, 1.0);
    } else {
      float w = clamp(wsp.a * wAlpha * directionalRim * weight * 0.92, 0.0, 0.88);
      lightAccumCol += wsp.rgb * w;
      lightAccumW += w;
    }
  }

  if (u_dark > 0.5) {
    totalCol = totalCol / (vec3(1.0) + totalCol * 0.16);
    outColor = vec4(totalCol, clamp(totalAlpha, 0.0, 1.0));
  } else {
    vec3 finalCol = lightAccumW > 0.001 ? (lightAccumCol / lightAccumW) : vec3(0.0);
    outColor = vec4(finalCol, clamp(lightAccumW, 0.0, 0.90));
  }
}
`;function fa(n,t,l){let s=n.createShader(t);return s?(n.shaderSource(s,l),n.compileShader(s),n.getShaderParameter(s,n.COMPILE_STATUS)?s:(n.deleteShader(s),null)):null}function io(n){let t=n.getContext("webgl2",{alpha:!0,antialias:!0,premultipliedAlpha:!1,powerPreference:"default"});if(!t)return null;let l=fa(t,t.VERTEX_SHADER,ao),s=fa(t,t.FRAGMENT_SHADER,oo);if(!l||!s)return null;let d=t.createProgram();if(t.attachShader(d,l),t.attachShader(d,s),t.linkProgram(d),!t.getProgramParameter(d,t.LINK_STATUS))return t.deleteProgram(d),null;let m=t.createVertexArray(),b=t.createBuffer();t.bindVertexArray(m),t.bindBuffer(t.ARRAY_BUFFER,b),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),t.STATIC_DRAW);let C=t.getAttribLocation(d,"a_pos");t.enableVertexAttribArray(C),t.vertexAttribPointer(C,2,t.FLOAT,!1,0,0),t.bindVertexArray(null);let x={res:t.getUniformLocation(d,"u_res"),time:t.getUniformLocation(d,"u_time"),dark:t.getUniformLocation(d,"u_dark"),count:t.getUniformLocation(d,"u_count"),p0:t.getUniformLocation(d,"u_p0[0]"),p1:t.getUniformLocation(d,"u_p1[0]"),meta:t.getUniformLocation(d,"u_meta[0]"),geo:t.getUniformLocation(d,"u_geo[0]"),waveCount:t.getUniformLocation(d,"u_waveCount"),wavePos:t.getUniformLocation(d,"u_wavePos[0]"),waveMeta:t.getUniformLocation(d,"u_waveMeta[0]"),ambientPos:t.getUniformLocation(d,"u_ambientPos"),ambientCol:t.getUniformLocation(d,"u_ambientCol")},v=new Float32Array(16),w=new Float32Array(16),u=new Float32Array(32),c=new Float32Array(32),N=new Float32Array(8),I=new Float32Array(8);return{type:"webgl2",clear(){t.viewport(0,0,n.width,n.height),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT)},draw(L,p,$,R,y,P){let j=Math.min(8,L.length),V=Math.min(2,p.length),S=$&&$.alpha>.004;if(t.viewport(0,0,n.width,n.height),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT),!(j===0&&V===0&&!S)){for(let g=0;g<j;g++){let k=L[g];v[g*2]=k.p0.x,v[g*2+1]=k.p0.y,w[g*2]=k.p1.x,w[g*2+1]=k.p1.y,u[g*4]=k.head,u[g*4+1]=k.decay,u[g*4+2]=k.refract,u[g*4+3]=k.seed,c[g*4]=Math.max(.6,k.p0.k||k.p1.k||1),c[g*4+1]=k.p0.r||0,c[g*4+2]=k.p1.r||0}for(let g=0;g<V;g++){let k=p[g];N[g*4]=k.x,N[g*4+1]=k.y,N[g*4+2]=k.r,N[g*4+3]=k.angle,I[g*4]=k.t,I[g*4+1]=k.alpha,I[g*4+2]=k.k,I[g*4+3]=k.weight}t.useProgram(d),t.bindVertexArray(m),t.enable(t.BLEND),y?t.blendFunc(t.SRC_ALPHA,t.ONE):t.blendFunc(t.SRC_ALPHA,t.ONE_MINUS_SRC_ALPHA),t.uniform2f(x.res,n.width/P,n.height/P),t.uniform1f(x.time,R),t.uniform1f(x.dark,y?1:0),t.uniform1i(x.count,j),t.uniform2fv(x.p0,v),t.uniform2fv(x.p1,w),t.uniform4fv(x.meta,u),t.uniform4fv(x.geo,c),t.uniform1i(x.waveCount,V),t.uniform4fv(x.wavePos,N),t.uniform4fv(x.waveMeta,I),S?(t.uniform4f(x.ambientPos,$.x,$.y,$.radius,$.alpha),t.uniform3f(x.ambientCol,$.r,$.g,$.b)):(t.uniform4f(x.ambientPos,0,0,0,0),t.uniform3f(x.ambientCol,0,0,0)),t.drawArrays(t.TRIANGLE_STRIP,0,4),t.bindVertexArray(null)}},dispose(){t.deleteBuffer(b),t.deleteVertexArray(m),t.deleteProgram(d),t.deleteShader(l),t.deleteShader(s)}}}function lo(n){let t=n.getContext("2d",{alpha:!0});return t?{type:"canvas2d",clear(){t.clearRect(0,0,n.width,n.height)},draw(l,s,d,m,b,C){if(t.clearRect(0,0,n.width,n.height),!(l.length===0&&s.length===0)){t.save(),t.scale(C,C),t.globalCompositeOperation=b?"lighter":"source-over",t.lineCap="round";for(let x=0;x<l.length;x++){let v=l[x],w=v.p1.x-v.p0.x,u=v.p1.y-v.p0.y,c=Math.hypot(w,u);if(c<10)continue;let N=v.p0.x+w*v.head,I=v.p0.y+u*v.head,L=-u/c*(v.seed>=0?1:-1),p=w/c*(v.seed>=0?1:-1),$=Math.max(.6,v.p0.k||1),R=(.25+v.refract*1.35)*$,y=v.decay*(b?.85:.6);t.beginPath(),t.moveTo(v.p0.x+L*R,v.p0.y+p*R),t.lineTo(N+L*R,I+p*R),t.strokeStyle=b?`rgba(224, 214, 202, ${(y*.34*v.refract).toFixed(3)})`:`rgba(148, 144, 140, ${(y*.42*v.refract).toFixed(3)})`,t.lineWidth=(.5+v.refract*.5)*$,t.stroke(),t.beginPath(),t.moveTo(v.p0.x-L*R*.85,v.p0.y-p*R*.85),t.lineTo(N-L*R*.85,I-p*R*.85),t.strokeStyle=b?`rgba(170, 198, 232, ${(y*.34*v.refract).toFixed(3)})`:`rgba(82, 118, 178, ${(y*.42*v.refract).toFixed(3)})`,t.lineWidth=(.45+v.refract*.45)*$,t.stroke(),t.beginPath(),t.moveTo(v.p0.x,v.p0.y),t.lineTo(N,I),t.strokeStyle=b?`rgba(242, 246, 252, ${(y*.78).toFixed(3)})`:`rgba(88, 110, 148, ${(y*.76).toFixed(3)})`,t.lineWidth=.85*$,t.stroke()}if(typeof t.arc=="function")for(let x=0;x<s.length;x++){let v=s[x],w=v.alpha*v.weight*(b?.82:.72),u=(.45+v.t*.85)*v.k;t.beginPath(),t.arc(v.x,v.y,Math.max(1,v.r-u),0,Math.PI*2),t.strokeStyle=b?`rgba(224, 214, 202, ${(w*.42).toFixed(3)})`:`rgba(148, 144, 140, ${(w*.45).toFixed(3)})`,t.lineWidth=1*v.k,t.stroke(),t.beginPath(),t.arc(v.x,v.y,v.r,0,Math.PI*2),t.strokeStyle=b?`rgba(242, 246, 252, ${(w*.8).toFixed(3)})`:`rgba(88, 110, 148, ${(w*.76).toFixed(3)})`,t.lineWidth=1.15*v.k,t.stroke(),t.beginPath(),t.arc(v.x,v.y,v.r+u,0,Math.PI*2),t.strokeStyle=b?`rgba(170, 198, 232, ${(w*.44).toFixed(3)})`:`rgba(82, 118, 178, ${(w*.48).toFixed(3)})`,t.lineWidth=1*v.k,t.stroke()}t.restore()}},dispose(){}}:null}function ga(n){let t=Math.max(0,Math.min(1,n));if(t<=.26){let s=t/.26;return 1-.14*(s*s)}let l=(t-.26)/.74;return .86*Math.pow(.5+.5*Math.cos(l*Math.PI),1.35)}var ro=1-Math.exp(-3.4);function so(n){let t=Math.max(0,Math.min(1,n));return(1-Math.exp(-3.4*t))/ro*.8+t*.2}function ha(n,{onWavesFrame:t=null}={}){let l=io(n)||lo(n);if(!l)return{resize(){},spawnCascade(){},spawnWave(){},setFocusNode(){},setHoverEdges(){},pulseFromNode(){},clear(){},dispose(){}};let s=Math.min(window.devicePixelRatio||1,2),d=0,m=0,b=1,C=!1,x=[],v=[],w=new Map,u=[],c=0,N=0,I=null,L="",p="external",$=null,R=null,y=0,P=0,j=(pe,me)=>{s=Math.min(window.devicePixelRatio||1,2);let ne=Math.max(1,Math.round(pe*s)),he=Math.max(1,Math.round(me*s));(n.width!==ne||n.height!==he)&&(n.width=ne,n.height=he)},V=()=>{d||(m=performance.now(),d=requestAnimationFrame(ve))},S=(pe,me="external",ne=null)=>{L=pe||"",L?(p=me||"external",$=ne||$,P=1,V()):(P=0,(y>.006||x.length>0||v.length>0)&&V())},g=({nodeId:pe,resolveNode:me,angle:ne=0,intensity:he=.98,radiusScale:le=1.42})=>{if(!pe||!me)return;let Ae=performance.now(),E=w.get(pe)||0;Ae-E<950||(w.set(pe,Ae),v.length>=2&&v.shift(),v.push({nodeId:pe,resolveNode:me,angle:ne,intensity:he,weight:1,muteFactor:1,isPrimary:!0,radiusScale:le,startTime:Ae,chargeMs:95,durationMs:1480}),V())},k=({srcId:pe,dstId:me,resolveNode:ne,intensity:he=.88,hop:le=0,maxHops:Ae=2,nextHopPicker:E=null,onArrive:Y=null,spawnArrivalWave:J=!0,delayMs:A=0,travelMs:fe=165,lingerMs:Te=1480})=>{x.length>=8&&x.shift();let Ce=(b%2===0?1:-1)*(.17+b++*.3183%.82);x.push({srcId:pe,dstId:me,resolveNode:ne,intensity:he,hop:le,maxHops:Ae,nextHopPicker:E,onArrive:Y,spawnArrivalWave:J,arrived:!1,muteFactor:1,seed:Ce,startTime:performance.now()+A,travelMs:fe,lingerMs:Te,cascaded:!1}),V()},B=({srcId:pe,dstId:me,resolveNode:ne,nextHopPicker:he,maxHops:le=2,intensity:Ae=.86,onArrive:E=null})=>{k({srcId:pe,dstId:me,resolveNode:ne,intensity:Ae,hop:0,maxHops:le,nextHopPicker:he,onArrive:E,delayMs:0,travelMs:145+Math.round(Math.random()*50),lingerMs:1380+Math.round(Math.random()*300)})},T=({nodeId:pe,neighborIds:me,resolveNode:ne,onArrive:he})=>{if(pe&&ne&&g({nodeId:pe,resolveNode:ne,angle:-Math.PI*.35,intensity:.92,radiusScale:1.72}),!me||me.length===0)return;me.slice(0,5).forEach((Ae,E)=>{k({srcId:pe,dstId:Ae,resolveNode:ne,intensity:.86,hop:0,maxHops:0,onArrive:he,spawnArrivalWave:E<2,delayMs:E*42,travelMs:145+Math.round(Math.random()*40),lingerMs:1320+Math.round(Math.random()*260)})})},se=(pe,me,ne)=>{if(I=ne||null,!pe||!me||me.length===0){N=0,c>.008&&V();return}u=me.slice(0,4).map((le,Ae)=>({srcId:pe,dstId:le,seed:(Ae%2===0?1:-1)*(.21+Ae*.19)})),N=1,V()},Ne=()=>{x.length=0,v.length=0,w.clear(),u=[],c=0,N=0,L="",y=0,P=0,R=null,d&&(cancelAnimationFrame(d),d=0),C&&(C=!1,t?.([])),l.clear()},ve=pe=>{let me=Math.min(48,Math.max(4,pe-m));m=pe,c+=(N-c)*Math.min(1,me*.011),N===0&&c<.006&&(c=0,u=[]),y+=(P-y)*Math.min(1,me*(P>y?.008:.005)),P===0&&y<.004&&(y=0,R=null);let ne=[];for(let J=x.length-1;J>=0;J--){let A=x[J];if(pe<A.startTime)continue;let fe=!L||A.srcId===L||A.dstId===L,Te=fe?1:0;if(A.muteFactor+=(Te-A.muteFactor)*Math.min(1,me*.018),!fe&&A.muteFactor<.015){x.splice(J,1);continue}let Se=pe-A.startTime,Ce=A.resolveNode(A.srcId),f=A.resolveNode(A.dstId);if(!Ce||!f){x.splice(J,1);continue}if(!A.arrived&&Se>=A.travelMs&&(A.arrived=!0,fe)){if(A.spawnArrivalWave!==!1&&A.hop===0){let _e=Math.atan2(f.y-Ce.y,f.x-Ce.x);g({nodeId:A.dstId,resolveNode:A.resolveNode,angle:_e,intensity:Math.min(1,A.intensity*1.1),radiusScale:1.42})}A.onArrive?.(A.dstId,f)}let O=A.travelMs+A.lingerMs;if(Se>=O){x.splice(J,1);continue}let X=Math.min(1,Se/A.travelMs),oe=1-Math.pow(1-X,3.6),ce=Se<=A.travelMs?0:Math.min(1,(Se-A.travelMs)/A.lingerMs),de=Math.min(1,X/.16),be=ga(ce),Re=A.intensity*de*be*A.muteFactor,ye=Se<=A.travelMs*.45?.05:Math.min(1,Math.pow((Se-A.travelMs*.45)/(A.lingerMs*.52),.72));ne.push({p0:Ce,p1:f,head:oe,decay:Re,refract:ye,seed:A.seed}),!A.cascaded&&X>=.94&&(A.cascaded=!0,fe&&A.hop<A.maxHops&&typeof A.nextHopPicker=="function"&&(A.nextHopPicker(A.dstId,A.srcId,A.hop+1)||[]).slice(0,A.hop===0?2:1).forEach((Xe,D)=>{k({srcId:A.dstId,dstId:Xe,resolveNode:A.resolveNode,intensity:A.intensity*(.72-D*.14),hop:A.hop+1,maxHops:A.maxHops,nextHopPicker:A.nextHopPicker,onArrive:A.onArrive,delayMs:35+D*75,travelMs:155+Math.round(Math.random()*40),lingerMs:1320+Math.round(Math.random()*260)})}))}if(c>.006&&u.length>0&&I&&ne.length<8){let J=.78+.22*Math.sin(pe*.0028);for(let A=0;A<u.length&&ne.length<8;A++){let fe=u[A],Te=I(fe.srcId),Se=I(fe.dstId);!Te||!Se||ne.push({p0:Te,p1:Se,head:1,decay:c*.22*J,refract:.42+.12*Math.sin(pe*.002+A),seed:fe.seed})}}let he=[],le=[];for(let J=v.length-1;J>=0;J--){let A=v[J];if(pe<A.startTime)continue;let fe=pe-A.startTime,Te=A.chargeMs||95,Se=Te+A.durationMs;if(fe>=Se){v.splice(J,1);continue}let Ce=A.resolveNode(A.nodeId);if(!Ce){v.splice(J,1);continue}let f=!L||A.nodeId===L||u.some(ue=>ue.dstId===A.nodeId);if(A.muteFactor+=((f?1:0)-A.muteFactor)*Math.min(1,me*.018),!f&&A.muteFactor<.015){v.splice(J,1);continue}let O=Math.max(.6,Ce.k||1),X=Math.max(6*O,Ce.r||8*O);if(fe<Te){let ue=fe/Te;le.push({originNodeId:A.nodeId,x:Ce.x,y:Ce.y,r:0,baseR:X,thickness:X*.55,k:O,t:0,chargeT:ue,strength:A.intensity*A.muteFactor});continue}let oe=(fe-Te)/A.durationMs,de=Math.max(X*A.radiusScale,9.5*O)*so(oe),be=X*(.42-.22*Math.pow(oe,.7)),Re=Math.min(1,oe/.06),ye=ga(oe),_e=A.intensity*Re*ye*A.muteFactor;he.push({x:Ce.x,y:Ce.y,r:de,angle:A.angle,t:oe,alpha:_e,k:O,weight:A.weight}),A.isPrimary&&_e>.025&&le.push({originNodeId:A.nodeId,x:Ce.x,y:Ce.y,r:de,baseR:X,thickness:be,k:O,t:oe,chargeT:1,strength:_e})}le.length>0?(C=!0,t?.(le)):C&&(C=!1,t?.([]));let Ae=null;if(y>.004){if(L&&$){let J=$(L);J&&(R=J)}if(R){let A=!!(document.body?.hasAttribute("data-ds-dark-theme")||document.documentElement?.getAttribute("data-theme")==="dark")?p==="core"?{r:.24,g:.5,b:.98}:p==="skill"?{r:.96,g:.7,b:.28}:{r:.78,g:.88,b:1}:p==="core"?{r:.1,g:.32,b:.82}:p==="skill"?{r:.86,g:.48,b:.12}:{r:.14,g:.44,b:.62};Ae={x:R.x,y:R.y,radius:195,alpha:y,...A}}}if(!(x.length>0||v.length>0||c>.006||y>.004)){d=0,l.clear();return}let Y=!!(document.body?.hasAttribute("data-ds-dark-theme")||document.documentElement?.getAttribute("data-theme")==="dark");l.draw(ne,he,Ae,pe*.001,Y,s),d=requestAnimationFrame(ve)};return{backendType:l.type,resize:j,spawnCascade:B,spawnWave:g,setFocusNode:S,setHoverEdges:se,pulseFromNode:T,clear:Ne,dispose(){Ne(),l.dispose()}}}var e=require("react/jsx-runtime"),po=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],Rn=null;function mo(){if(Rn!==null)return Rn;if(typeof document>"u")return Rn="","";try{let t=document.createElement("canvas");t.width=256,t.height=256;let l=t.getContext("2d");if(!l)return Rn="","";let s=l.createImageData(256,256),d=s.data,m=256*.5;for(let b=0;b<256;b++)for(let C=0;C<256;C++){let x=(C+.5-m)/m,v=(b+.5-m)/m,w=Math.hypot(x,v),u=128,c=128;if(w>.42&&w<.96){let I=(w-.42)/.54,L=Math.sin(I*Math.PI),p=Math.sin(I*Math.PI*2)*L*Math.sqrt(L),$=x/w,R=v/w;u=Math.max(0,Math.min(255,Math.round(128+$*p*126))),c=Math.max(0,Math.min(255,Math.round(128+R*p*126)))}let N=(b*256+C)*4;d[N]=u,d[N+1]=c,d[N+2]=128,d[N+3]=255}return l.putImageData(s,0,0),Rn=t.toDataURL("image/png"),Rn}catch{return Rn="",""}}function co(n){return n==="core"?"var(--memory-scene-core-accent)":n==="skill"?"var(--memory-scene-skill-accent)":"var(--memory-scene-external-accent)"}function va(n,t=!1){return t?"var(--memory-scene-aggregate-fill)":n==="core"?"var(--memory-scene-core-fill)":n==="skill"?"var(--memory-scene-skill-fill)":"var(--memory-scene-external-fill)"}function ba(n=0){let t=Math.max(0,Number(n)||0);return t>=1e4?`${(t/1e3).toFixed(0)}k`:t>=1e3?`${(t/1e3).toFixed(1)}k`:String(t)}function uo({graph:n,layout:t,highlightedPaths:l=[],selectedNodeId:s="",matchingNodeIds:d=new Set,bloomKey:m="root",onSelectNode:b,onOpenFile:C,onBackgroundClick:x,graphControlsRef:v}){let[w,u]=(0,h.useState)(1),[c,N]=(0,h.useState)({x:0,y:0}),[I,L]=(0,h.useState)(null),p=(0,h.useRef)(null),$=(0,h.useRef)(null),R=(0,h.useRef)(null),y=(0,h.useRef)(null),P=(0,h.useRef)(null),j=(0,h.useRef)(null),V=(0,h.useRef)(new Map),S=(0,h.useRef)(null),g=(0,h.useRef)(null),k=(0,h.useRef)([]),B=(0,h.useRef)(new Set),T=(0,h.useRef)(!1),se=(0,h.useMemo)(()=>mo(),[]),Ne=(0,h.useRef)(new Map),ve=(0,h.useRef)(new Map),pe=(0,h.useRef)(null),me=(0,h.useRef)({edges:[],layout:null,highlightSet:new Set,adjacency:new Map}),ne=(0,h.useMemo)(()=>new Set(l||[]),[l]),he=n?.edges||[],le=(0,h.useMemo)(()=>`${m}::${[...t.nodeMap.keys()].sort().join(",")}`,[m,t]),Ae=(0,h.useRef)(t);Ae.current=t;let E=(0,h.useMemo)(()=>{let f=new Map;for(let O of he)f.has(O.source)||f.set(O.source,[]),f.has(O.target)||f.set(O.target,[]),f.get(O.source).push(O.target),f.get(O.target).push(O.source);return f},[he]),Y=(0,h.useMemo)(()=>f=>{let O=R.current,X=y.current,oe=me.current.layout;if(!O||!X||!oe?.nodeMap)return null;let ce=oe.nodeMap.get(f),de=ve.current.get(f)||ce;if(!de)return null;let be=O.getScreenCTM(),Re=X.getBoundingClientRect();return!be||!Re.width||!Re.height?null:{x:de.x*be.a+be.e-Re.left,y:de.y*be.d+be.f-Re.top,k:be.a,r:((de?.r||ce?.r||6)+1)*be.a}},[]);(0,h.useEffect)(()=>{j.current=I},[I]),(0,h.useEffect)(()=>{me.current={edges:he,layout:t,highlightSet:ne,adjacency:E}},[he,t,ne,E]),(0,h.useEffect)(()=>{let f=P.current;if(!f)return;if(!I){f.setFocusNode("","external",null),f.setHoverEdges("",[],Y);return}let O=E.get(I)||[],X=t.nodeMap.get(I);f.setFocusNode(I,X?.tier||"external",Y),f.setHoverEdges(I,O,Y)},[I,E,t,Y]),(0,h.useLayoutEffect)(()=>{let f=Ae.current,O=typeof window<"u"&&window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches,X=[...f.nodeMap.values()];if(X.length===0)return;if(O){ve.current.clear(),X.forEach(Q=>ve.current.set(Q.id,{x:Q.x,y:Q.y,scale:1})),pe.current=null,T.current=!1;return}let oe=f.bounds.x+f.bounds.w/2,ce=f.bounds.y+f.bounds.h/2,de=pe.current||{x:oe,y:ce};pe.current=null;let be=Math.max(120,Math.hypot(f.bounds.w,f.bounds.h)*.5),Re=performance.now(),ye=X.map(Q=>{let re=Q.tier==="core"?.14:.36,G=Q.x+(de.x-Q.x)*re,Z=Q.y+(de.y-Q.y)*re,q=Q.tier==="core"?0:Math.min(1,Math.hypot(Q.x-de.x,Q.y-de.y)/be);return{id:Q.id,tx:Q.x,ty:Q.y,x:G,y:Z,vx:0,vy:0,scale:Q.tier==="core"?.88:.72,vScale:0,delayMs:Math.round(q*135)}}),_e=new Map(ye.map(Q=>[Q.id,Q])),ue=185,Xe=23,D=0,K=Re;T.current=!0;let U=(Q=!1)=>{for(let G=0;G<ye.length;G++){let Z=ye[G];ve.current.set(Z.id,{x:Z.x,y:Z.y,scale:Z.scale});let q=V.current.get(Z.id);q&&q.setAttribute("transform",Q||Z.scale===1&&Z.x===Z.tx&&Z.y===Z.ty?`translate(${Z.tx.toFixed(1)}, ${Z.ty.toFixed(1)})`:`translate(${Z.x.toFixed(2)}, ${Z.y.toFixed(2)}) scale(${Z.scale.toFixed(3)})`)}let re=me.current.edges||[];for(let G=0;G<re.length;G++){let Z=Ne.current.get(G);if(!Z)continue;let q=_e.get(re[G].source),$e=_e.get(re[G].target);q&&$e&&(Z.setAttribute("x1",q.x.toFixed(1)),Z.setAttribute("y1",q.y.toFixed(1)),Z.setAttribute("x2",$e.x.toFixed(1)),Z.setAttribute("y2",$e.y.toFixed(1)))}};U(!1);let Fe=Q=>{let re=Math.min(.032,Math.max(.004,(Q-K)/1e3));K=Q;let G=!1;for(let Z=0;Z<ye.length;Z++){let q=ye[Z];if(Q-Re<q.delayMs){G=!0;continue}let $e=(q.tx-q.x)*ue-q.vx*Xe,Ie=(q.ty-q.y)*ue-q.vy*Xe,Ge=(1-q.scale)*(ue*1.1)-q.vScale*(Xe*.95);q.vx+=$e*re,q.vy+=Ie*re,q.x+=q.vx*re,q.y+=q.vy*re,q.vScale+=Ge*re,q.scale+=q.vScale*re,Math.abs(q.tx-q.x)<.2&&Math.abs(q.ty-q.y)<.2&&Math.abs(q.vx)<.5&&Math.abs(q.vy)<.5&&Math.abs(1-q.scale)<.004?(q.x=q.tx,q.y=q.ty,q.scale=1):G=!0}U(!G),G?D=requestAnimationFrame(Fe):(D=0,T.current=!1)};return D=requestAnimationFrame(Fe),()=>{D&&cancelAnimationFrame(D),T.current=!1}},[le]),(0,h.useEffect)(()=>{let f=y.current,O=$.current;if(!f||!O)return;let X=typeof window<"u"&&window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches,oe=()=>{let K=me.current.layout;for(let U of B.current){let Fe=V.current.get(U);if(Fe&&(Fe.style.filter="",!T.current)){let Q=ve.current.get(U)||K?.nodeMap?.get(U);Q&&Fe.setAttribute("transform",`translate(${Q.x.toFixed(1)}, ${Q.y.toFixed(1)})`)}}B.current.clear()},ce=K=>{let U=S.current;if(!U||X)return;let Fe=2;for(;k.current.length<Fe&&typeof U.ownerDocument?.createElement=="function";){let re=U.ownerDocument.createElement("span");re.className="plm-lens-ring",re.setAttribute("aria-hidden","true"),re.style.opacity="0",U.appendChild(re),k.current.push(re)}let Q=(K||[]).filter(re=>re&&re.r>.5&&re.strength>.03);for(let re=0;re<k.current.length;re++){let G=k.current[re],Z=Q[re];if(!Z){G.style.opacity!=="0"&&(G.style.opacity="0",G.style.width="0px",G.style.height="0px");continue}let q=Math.max(8,(Z.thickness||Z.baseR*.38)*1.35),$e=Math.max(10,Z.r+q*.58),Ie=Math.max(0,Z.r-q*.65),Ge=$e*2,Be;if(Ie<=1.2)Be="radial-gradient(circle, #000 0%, #000 58%, transparent 100%)";else{let Pe=Math.max(0,Math.min(88,Ie/$e*100)).toFixed(1),en=Math.max(Number(Pe)+3,Math.min(94,(Ie+$e)*.5/$e*100)).toFixed(1);Be=`radial-gradient(circle, transparent ${Pe}%, #000 ${en}%, transparent 100%)`}G.style.left=`${Z.x.toFixed(1)}px`,G.style.top=`${Z.y.toFixed(1)}px`,G.style.width=`${Ge.toFixed(1)}px`,G.style.height=`${Ge.toFixed(1)}px`,G.style.maskImage=Be,G.style.webkitMaskImage=Be,G.style.opacity=`${Math.min(1,Z.strength*1.15).toFixed(3)}`}},be=ha(f,{onWavesFrame:K=>{if(ce(K),X||!K||K.length===0){B.current.size>0&&oe();return}let U=me.current.layout;if(!U?.nodeMap)return;let Fe=new Set;for(let[Q,re]of U.nodeMap.entries()){let G=V.current.get(Q);if(!G)continue;let Z=Y(Q);if(!Z)continue;let q=0,$e=0,Ie=0,Ge=0,Be=1,Pe=0,en=!1;for(let He=0;He<K.length;He++){let xe=K[He];if(xe.originNodeId===Q){if(xe.t===0&&xe.chargeT>0){let Le=Math.sin(xe.chargeT*Math.PI*.5);Be=1-.085*Le,Pe=Le*.32,en=!0}else if(xe.t>0&&xe.t<.38){let Le=xe.t/.38;Be=1+.1*(Math.sin(Le*Math.PI*1.12)*Math.pow(1-Le,1.2))-.085*Math.pow(1-Math.min(1,Le*4),2),Pe=Math.pow(1-Le,1.6)*.42,en=!0}continue}if(xe.r<=.5)continue;let We=Z.x-xe.x,Ye=Z.y-xe.y,Je=Math.hypot(We,Ye);if(Je<4)continue;let qe=Math.max(12,12.5*xe.k),pn=Je-xe.r;if(Math.abs(pn)>qe*2.3)continue;let r=Math.exp(-((pn/qe)**2))*xe.strength;if(r>.03){let Le=We/Je,kn=Ye/Je,we=4.2*r/Math.max(.6,Z.k||1);q+=Le*we,$e+=kn*we,r>Ie&&(Ie=r,Ge=Math.atan2(kn,Le)*180/Math.PI)}}if(Ie>.03||en){Fe.add(Q);let He=ve.current.get(Q)||re;if(!T.current)if(Ie>.03){let xe=1+.11*Ie,We=1-.06*Ie;G.setAttribute("transform",`translate(${(He.x+q).toFixed(2)}, ${(He.y+$e).toFixed(2)}) rotate(${Ge.toFixed(1)}) scale(${xe.toFixed(3)}, ${We.toFixed(3)}) rotate(${(-Ge).toFixed(1)})`)}else G.setAttribute("transform",`translate(${He.x.toFixed(1)}, ${He.y.toFixed(1)}) scale(${Be.toFixed(3)})`);if(Ie>.12){let xe=(1.4*Ie).toFixed(2),We=Math.min(.45,Ie*.52).toFixed(2);G.style.filter=`drop-shadow(${-xe}px 0 0.9px rgba(226, 218, 206, ${We})) drop-shadow(${xe}px 0 0.9px rgba(154, 190, 236, ${We}))`}else Pe>.04?G.style.filter=`brightness(${(1+Pe*.75).toFixed(2)})`:G.style.filter&&(G.style.filter="")}}for(let Q of B.current){if(Fe.has(Q))continue;let re=V.current.get(Q);if(re&&(re.style.filter="",!T.current)){let G=ve.current.get(Q)||U.nodeMap.get(Q);G&&re.setAttribute("transform",`translate(${G.x.toFixed(1)}, ${G.y.toFixed(1)})`)}}B.current=Fe}});P.current=be,g.current=null;let Re=()=>{let K=O.getBoundingClientRect();K.width>0&&K.height>0&&be.resize(K.width,K.height)};Re();let ye=null;typeof ResizeObserver<"u"&&(ye=new ResizeObserver(Re),ye.observe(O));let _e=0,ue=[],Xe=()=>{if(X||document.visibilityState==="hidden"||p.current||j.current)return;let{edges:K,layout:U,highlightSet:Fe,adjacency:Q}=me.current;if(!K||K.length===0||!U?.nodeMap)return;let re=K.filter(xe=>U.nodeMap.has(xe.source)&&U.nodeMap.has(xe.target));if(re.length===0)return;let G=re.filter(xe=>{let We=`${xe.source}->${xe.target}`,Ye=`${xe.target}->${xe.source}`;return!ue.includes(We)&&!ue.includes(Ye)}),Z=G.length>0?G:re,q=Z.filter(xe=>{let We=U.nodeMap.get(xe.source),Ye=U.nodeMap.get(xe.target);return We?.tier==="core"||Ye?.tier==="core"||Fe.has(We?.path)||Fe.has(Ye?.path)}),$e=q.length>0&&Math.random()<.22?q:Z,Ie=$e[Math.floor(Math.random()*$e.length)],Ge=Math.random()<.5,Be=Ge?Ie.target:Ie.source,Pe=Ge?Ie.source:Ie.target;ue.push(`${Be}->${Pe}`),ue.length>5&&ue.shift();let en=Math.random(),He=re.length<5?en<.5?0:1:en<.35?0:en<.8?1:2;be.spawnCascade({srcId:Be,dstId:Pe,resolveNode:Y,maxHops:He,intensity:.82+Math.random()*.14,onArrive:g.current,nextHopPicker:(xe,We)=>{let Ye=(Q.get(xe)||[]).filter(qe=>qe!==We&&U.nodeMap.has(qe));if(Ye.length<=1)return Ye;let Je=[...Ye];for(let qe=Je.length-1;qe>0;qe--){let pn=Math.floor(Math.random()*(qe+1));[Je[qe],Je[pn]]=[Je[pn],Je[qe]]}return Je.slice(0,Math.random()<.38?2:1)}})},D=K=>{_e=window.setTimeout(()=>{Xe();let U=Math.random()<.34?1100+Math.round(Math.random()*850):2700+Math.round(Math.random()*1700);D(U)},K)};return X||D(480),()=>{window.clearTimeout(_e),ye?.disconnect(),be.dispose(),oe(),k.current.forEach(K=>K.remove()),k.current=[],P.current=null,g.current=null}},[Y]),(0,h.useEffect)(()=>{P.current?.clear?.()},[m]);let J=(0,h.useMemo)(()=>{let f=I||s;if(!f)return null;let O=new Set([f]);for(let X of he)X.source===f&&O.add(X.target),X.target===f&&O.add(X.source);return O},[I,s,he]),A=I?t.nodeMap.get(I):null,fe=(0,h.useMemo)(()=>{let f=t.bounds,O=f.w/w,X=f.h/w,oe=f.x+f.w/2-c.x,ce=f.y+f.h/2-c.y;return`${oe-O/2} ${ce-X/2} ${O} ${X}`},[t.bounds,w,c]);(0,h.useEffect)(()=>{u(1),N({x:0,y:0})},[le]),(0,h.useEffect)(()=>{let f=$.current;if(!f)return;let O=X=>{X.preventDefault(),X.stopPropagation();let oe=ra(X.deltaY,X.deltaMode,f.clientHeight);u(ce=>Math.max(.45,Math.min(2.6,Number((ce*oe).toFixed(3)))))};return f.addEventListener("wheel",O,{capture:!0,passive:!1}),()=>f.removeEventListener("wheel",O,!0)},[]),(0,h.useEffect)(()=>{let f=s?t.nodeMap.get(s):null;f&&N({x:t.bounds.x+t.bounds.w/2-f.x,y:t.bounds.y+t.bounds.h/2-f.y})},[s,t]),(0,h.useEffect)(()=>{if(v)return v.current={fit:()=>{u(1),N({x:0,y:0})},zoomIn:()=>u(f=>Math.min(2.6,+(f*1.2).toFixed(2))),zoomOut:()=>u(f=>Math.max(.45,+(f/1.2).toFixed(2))),reset:()=>{u(1),N({x:0,y:0})}},()=>{v.current=null}},[v]);let Te=(0,h.useMemo)(()=>t.boxes.filter(f=>!f.isCoreGroup),[t.boxes]),Se=(0,h.useMemo)(()=>t.boxes.filter(f=>f.isCoreGroup),[t.boxes]),Ce=(0,h.useMemo)(()=>{let f=O=>{if(!O.length)return 0;let X=[...O].sort((oe,ce)=>oe-ce);return X[Math.floor(X.length/2)]};return["core","skill","external"].flatMap(O=>{let X=t.boxes.filter(de=>de.tier===O);if(X.length===0)return[];let oe=X.map(de=>O!=="core"?Math.hypot((de.minX+de.maxX)/2,(de.minY+de.maxY)/2):Math.max(Math.hypot(de.minX,de.minY),Math.hypot(de.minX,de.maxY),Math.hypot(de.maxX,de.minY),Math.hypot(de.maxX,de.maxY))+28),ce=f(oe);return ce>24?[{tier:O,radius:ce}]:[]})},[t.boxes]);return(0,e.jsxs)("div",{ref:$,className:"plm-graph-wrap memory-graph-renderer",children:[(0,e.jsxs)("div",{className:"plm-graph-stage",children:[(0,e.jsxs)("svg",{ref:R,className:"plm-graph-svg",viewBox:fe,preserveAspectRatio:"xMidYMid meet",onPointerDown:f=>{if(f.target.closest("g[data-node]"))return;let O=f.currentTarget.getScreenCTM()?.a||1;p.current={x:f.clientX,y:f.clientY,panX:c.x,panY:c.y,scale:O,moved:!1},f.currentTarget.setPointerCapture(f.pointerId)},onPointerMove:f=>{if(!p.current)return;let O=f.clientX-p.current.x,X=f.clientY-p.current.y;!p.current.moved&&Math.hypot(O,X)>5&&(p.current.moved=!0),p.current.moved&&N({x:p.current.panX+O/p.current.scale,y:p.current.panY+X/p.current.scale})},onPointerUp:f=>{let O=p.current?.moved;p.current=null,!O&&!f.target.closest("g[data-node]")&&x?.()},onPointerLeave:()=>{p.current=null},onPointerCancel:()=>{p.current=null},children:[se&&(0,e.jsx)("defs",{children:(0,e.jsxs)("filter",{id:"plm-wave-lens",x:"0%",y:"0%",width:"100%",height:"100%",colorInterpolationFilters:"sRGB",children:[(0,e.jsx)("feImage",{href:se,result:"lensMap",preserveAspectRatio:"none"}),(0,e.jsx)("feDisplacementMap",{in:"SourceGraphic",in2:"lensMap",scale:"20",xChannelSelector:"R",yChannelSelector:"G"})]})}),(0,e.jsxs)("g",{children:[[...Te,...Se].map((f,O)=>(0,e.jsxs)("g",{className:"plm-graph-region-group",style:{animationDelay:`${Math.min(O*28,120)}ms`},children:[(0,e.jsx)("rect",{className:"memory-graph-region",x:f.minX,y:f.minY,width:Math.max(24,f.maxX-f.minX),height:Math.max(24,f.maxY-f.minY),rx:"2",fill:"none",stroke:(f.isCoreGroup,"var(--memory-scene-boundary)"),strokeWidth:"1"}),(0,e.jsx)("text",{x:f.minX+6,y:f.minY-8,fill:"var(--memory-scene-fg-dim)",fontSize:"11.5",fontWeight:"700",letterSpacing:"0.06em",children:f.name})]},`plate-${f.name}`)),(0,e.jsx)("g",{className:"plm-graph-edges-layer",children:he.map((f,O)=>{let X=t.nodeMap.get(f.source),oe=t.nodeMap.get(f.target);if(!X||!oe)return null;let ce=I||s,de=!!(ce&&(f.source===ce||f.target===ce)),be=!!(ce&&!de),Re=T.current?ve.current.get(f.source):null,ye=T.current?ve.current.get(f.target):null;return(0,e.jsx)("line",{ref:_e=>{_e?Ne.current.set(O,_e):Ne.current.delete(O)},x1:(Re?Re.x:X.x).toFixed(1),y1:(Re?Re.y:X.y).toFixed(1),x2:(ye?ye.x:oe.x).toFixed(1),y2:(ye?ye.y:oe.y).toFixed(1),stroke:de?"var(--memory-scene-accent)":"var(--memory-scene-fg-dim)",strokeWidth:de?1.2:.85,strokeOpacity:be?.05:de?.45:.2,strokeLinecap:"round",pointerEvents:"none",style:{transition:"stroke 260ms cubic-bezier(0.22, 1, 0.36, 1), stroke-opacity 260ms cubic-bezier(0.22, 1, 0.36, 1), stroke-width 260ms cubic-bezier(0.22, 1, 0.36, 1)"}},O)})}),[...t.nodeMap.values()].map(f=>{let O=I===f.id,X=ne.has(f.path),oe=s===f.id,ce=d.has(f.id),de=J&&!J.has(f.id)&&!ce&&!X,be=String(f.label||f.path||"\u672A\u547D\u540D"),Re=f.kind==="aggregate",ye=be.length>10?`${be.slice(0,9)}\u2026`:be,_e=()=>{Re&&(pe.current={x:f.x,y:f.y}),b?.(f.id)},ue=T.current?ve.current.get(f.id):null,Xe=ue?`translate(${ue.x.toFixed(2)}, ${ue.y.toFixed(2)}) scale(${(ue.scale??1).toFixed(3)})`:`translate(${f.x.toFixed(1)}, ${f.y.toFixed(1)})`;return(0,e.jsxs)("g",{ref:D=>{D?V.current.set(f.id,D):V.current.delete(f.id)},"data-node":f.id,"data-selection-state":oe?"selected":O?"hover":"idle",transform:Xe,role:"button",tabIndex:0,"aria-label":Re?`${be}\uFF0C\u5305\u542B ${f.aggregateCount} \u6761\u8BB0\u5FC6`:`${be}\uFF0C${f.path||""}`,"aria-pressed":oe,style:{cursor:"pointer",opacity:de?.22:1,transition:"opacity 260ms cubic-bezier(0.22, 1, 0.36, 1)"},onMouseEnter:()=>L(f.id),onMouseLeave:()=>L(null),onFocus:()=>L(f.id),onBlur:()=>L(null),onKeyDown:D=>{(D.key==="Enter"||D.key===" ")&&(D.preventDefault(),_e())},onClick:_e,onDoubleClick:D=>{D.stopPropagation(),!Re&&f.path&&C?.(f.path)},children:[(0,e.jsx)("title",{children:Re?`${be} \xB7 ${f.aggregateCount} \u6761\u8BB0\u5FC6\uFF08\u70B9\u51FB\u5C55\u5F00\uFF09`:`${be} \xB7 ${f.path||""}\uFF08\u53CC\u51FB\u6253\u5F00\uFF09`}),(0,e.jsx)("circle",{r:Math.max(f.r+6,16),fill:"transparent",pointerEvents:"all"}),X&&(0,e.jsx)("circle",{r:f.r+4.5,fill:"none",stroke:"var(--memory-scene-accent)",strokeWidth:"1.25",opacity:"0.78"}),(O||oe)&&(0,e.jsx)("circle",{r:f.r+(Re?6:4),fill:"none",stroke:co(f.tier),strokeWidth:"1.15",opacity:"0.72"}),Re?(0,e.jsxs)("g",{className:"plm-agg-capsule",children:[(0,e.jsx)("circle",{r:f.r+3.4,fill:"none",stroke:oe||O||ce?"var(--memory-scene-accent)":"var(--memory-scene-ring)",strokeWidth:"0.9",strokeOpacity:oe||O||ce?.78:.42,style:{transition:"stroke 220ms ease, stroke-opacity 220ms ease"}}),[0,120,240].map(D=>{let K=(D-45)*Math.PI/180,U=f.r+3.4;return(0,e.jsx)("circle",{cx:(Math.cos(K)*U).toFixed(2),cy:(Math.sin(K)*U).toFixed(2),r:"1.35",fill:oe||O||ce?"var(--memory-scene-accent)":"var(--memory-scene-fg-muted)",opacity:oe||O||ce?.95:.72,pointerEvents:"none"},D)}),(0,e.jsx)("circle",{r:f.r,fill:va(f.tier,!0),stroke:oe||ce?"var(--memory-scene-accent)":"var(--memory-scene-ring)",strokeWidth:oe||ce?1.8:1.15,style:{transition:"stroke 220ms ease, stroke-width 220ms ease"}}),(0,e.jsx)("text",{y:"3.3",textAnchor:"middle",fill:"var(--memory-scene-fg)",fontSize:"8.5",fontWeight:"700",fontFamily:"var(--plm-mono)",pointerEvents:"none",children:ba(f.aggregateCount)})]}):(0,e.jsx)("circle",{r:f.r,fill:va(f.tier,!1),stroke:oe||ce?"var(--memory-scene-accent)":"var(--memory-scene-ring)",strokeWidth:oe||ce?2:1,style:{transition:"stroke 220ms ease, stroke-width 220ms ease"}}),(0,e.jsx)("text",{y:f.r+(Re?14.5:12),textAnchor:"middle",fill:O||X||oe||ce?"var(--memory-scene-fg)":"var(--memory-scene-fg-muted)",fontWeight:O||X||oe?"600":"400",fontSize:"9",pointerEvents:"none",children:ye})]},f.id)})]},m)]}),(0,e.jsx)("div",{ref:S,className:"plm-arrival-overlay","aria-hidden":"true"}),(0,e.jsx)("canvas",{ref:y,className:"plm-prismatic-canvas","aria-hidden":"true"})]}),A&&(0,e.jsxs)("div",{className:"plm-hover-card","data-visualization":"hover-readout",children:[(0,e.jsx)("div",{className:"plm-hover-card-path",children:A.path||A.group}),(0,e.jsx)("div",{className:"plm-hover-card-title",children:A.label||A.path||"\u8BB0\u5FC6\u533A\u57DF"}),A.description&&(0,e.jsx)("div",{style:{color:"var(--plm-topo-ink-2)",fontSize:11,marginBottom:3},children:A.description}),(0,e.jsx)("div",{className:"plm-hover-card-meta",children:A.kind==="aggregate"?`${ba(A.aggregateCount)} \u7BC7\u8BB0\u5FC6 \xB7 \u70B9\u51FB\u4E0B\u94BB`:`${A.tier==="core"?"\u6838\u5FC3\u8BB0\u5FC6":A.tier==="skill"?"\u6280\u80FD":"\u5916\u90E8\u8BB0\u5FC6"} \xB7 ${A.bodyChars??A.chars} \u5B57${A.limit?` / ${A.limit}`:""} \xB7 \u53CC\u51FB\u6253\u5F00`})]}),(0,e.jsxs)("div",{className:"plm-letta-legend","aria-label":"\u56FE\u8C31\u56FE\u4F8B",children:[(0,e.jsxs)("div",{className:"plm-letta-legend-col",children:[(0,e.jsx)("div",{className:"plm-letta-legend-head",children:"\u8282\u70B9"}),(0,e.jsxs)("div",{className:"plm-letta-legend-row",children:[(0,e.jsx)("span",{className:"plm-letta-dot-slot",children:(0,e.jsx)("i",{className:"plm-letta-dot",style:{width:10,height:10,background:"var(--memory-scene-core-fill)"}})}),(0,e.jsx)("span",{children:"\u6838\u5FC3"})]}),(0,e.jsxs)("div",{className:"plm-letta-legend-row",children:[(0,e.jsx)("span",{className:"plm-letta-dot-slot",children:(0,e.jsx)("i",{className:"plm-letta-dot",style:{width:10,height:10,background:"var(--memory-scene-external-fill)"}})}),(0,e.jsx)("span",{children:"\u5916\u90E8"})]}),(0,e.jsxs)("div",{className:"plm-letta-legend-row",children:[(0,e.jsx)("span",{className:"plm-letta-dot-slot",children:(0,e.jsx)("i",{className:"plm-letta-dot",style:{width:10,height:10,background:"var(--memory-scene-skill-fill)"}})}),(0,e.jsx)("span",{children:"\u6280\u80FD"})]})]}),(0,e.jsxs)("div",{className:"plm-letta-legend-col",children:[(0,e.jsx)("div",{className:"plm-letta-legend-head",children:"\u6587\u4EF6\u957F\u5EA6"}),(0,e.jsxs)("div",{className:"plm-letta-legend-row",children:[(0,e.jsx)("span",{className:"plm-letta-dot-slot",children:(0,e.jsx)("i",{className:"plm-letta-dot",style:{width:18,height:18,background:"var(--memory-scene-external-fill)"}})}),(0,e.jsx)("span",{children:"10k"})]}),(0,e.jsxs)("div",{className:"plm-letta-legend-row",children:[(0,e.jsx)("span",{className:"plm-letta-dot-slot",children:(0,e.jsx)("i",{className:"plm-letta-dot",style:{width:14,height:14,background:"var(--memory-scene-external-fill)"}})}),(0,e.jsx)("span",{children:"5k"})]}),(0,e.jsxs)("div",{className:"plm-letta-legend-row",children:[(0,e.jsx)("span",{className:"plm-letta-dot-slot",children:(0,e.jsx)("i",{className:"plm-letta-dot",style:{width:10,height:10,background:"var(--memory-scene-external-fill)"}})}),(0,e.jsx)("span",{children:"0k"})]})]}),(0,e.jsxs)("div",{className:"plm-letta-legend-col",children:[(0,e.jsx)("div",{className:"plm-letta-legend-head",children:"\u5730\u56FE"}),(0,e.jsxs)("div",{className:"plm-letta-legend-row",children:[(0,e.jsx)("span",{className:"plm-letta-line-sample"}),(0,e.jsx)("span",{children:"\u5F15\u7528"})]}),(0,e.jsxs)("div",{className:"plm-letta-legend-row",children:[(0,e.jsx)("span",{className:"plm-letta-box-sample"}),(0,e.jsx)("span",{children:"\u5206\u7EC4"})]})]})]}),(0,e.jsxs)("div",{className:"plm-letta-zoom",role:"group","aria-label":"\u56FE\u8C31\u7F29\u653E",children:[(0,e.jsx)("button",{type:"button",title:"\u653E\u5927",onClick:()=>v?.current?.zoomIn?.(),children:"+"}),(0,e.jsx)("button",{type:"button",title:"\u7F29\u5C0F",onClick:()=>v?.current?.zoomOut?.(),children:"\u2212"}),(0,e.jsx)("button",{type:"button",className:"is-small-txt",title:"\u9002\u914D\u753B\u5E03",onClick:()=>v?.current?.fit?.(),children:"FIT"})]})]})}function fo({bodyId:n,graph:t,files:l,highlightedPaths:s,externalFocusPath:d="",loadError:m,loading:b,onRetry:C,onOpenFile:x}){let[v,w]=(0,h.useState)(""),[u,c]=(0,h.useState)("all"),[N,I]=(0,h.useState)([]),[L,p]=(0,h.useState)(""),[$,R]=(0,h.useState)({}),y=(0,h.useRef)(null),P=(0,h.useMemo)(()=>[...new Set((t?.nodes||[]).map(Y=>Y.group||"OTHER"))].sort((Y,J)=>{let A=lt.indexOf(Y),fe=lt.indexOf(J);return A>=0&&fe>=0?A-fe:A>=0?-1:fe>=0?1:Y.localeCompare(J)}),[t]),j=(0,h.useMemo)(()=>{let E=(t?.nodes||[]).filter(A=>u==="all"||(A.group||"OTHER")===u),Y=new Set(E.map(A=>A.id)),J=(t?.edges||[]).filter(A=>Y.has(A.source)&&Y.has(A.target));return{nodes:E,edges:J}},[t,u]),V=(0,h.useMemo)(()=>ca(j),[j]),S=(0,h.useMemo)(()=>ua(j,V,N),[j,V,N]),g=(0,h.useMemo)(()=>S.nodes.filter(Y=>Y.kind==="aggregate"&&Array.isArray(Y.memberItems)&&Y.memberItems.length>0).map(Y=>`${Y.id}:${Y.clusterHash||""}`).join("|"),[S.nodes]);(0,h.useEffect)(()=>{if(!n||!g)return;let E=S.nodes.filter(J=>J.kind==="aggregate"&&Array.isArray(J.memberItems)&&J.memberItems.length>0).filter(J=>!$[J.clusterHash||J.id]).map(J=>({id:J.id,hash:J.clusterHash||J.id,group:J.group,items:J.memberItems}));if(E.length===0)return;let Y=!0;return F("memory:summarizeClusters",{bodyId:n,clusters:E}).then(J=>{!Y||!J?.summaries||R(A=>{let fe={...A};for(let Te of E){let Se=J.summaries[Te.id];Se?.label&&(fe[Te.hash]=Se)}return fe})}).catch(()=>{}),()=>{Y=!1}},[n,g]);let k=(0,h.useMemo)(()=>({...S,nodes:S.nodes.map(E=>{if(E.kind!=="aggregate")return E;let Y=$[E.clusterHash||E.id];return Y?{...E,label:Y.label||E.label,description:Y.summary||E.description}:E})}),[S,$]),B=(0,h.useMemo)(()=>new Map(l.map(E=>[E.path,E])),[l]),T=(0,h.useMemo)(()=>la(k.nodes,B),[k,B]),se=(0,h.useMemo)(()=>d?[...new Set([...s||[],d])]:s,[s,d]),Ne=v.trim().toLocaleLowerCase(),ve=(0,h.useMemo)(()=>Ne?j.nodes.filter(E=>[E.label,E.path,E.description].some(Y=>String(Y||"").toLocaleLowerCase().includes(Ne))):[],[Ne,j]),pe=(0,h.useMemo)(()=>new Set(ve.map(E=>E.id)),[ve]),me=j.nodes.find(E=>E.id===L)||null;(0,h.useEffect)(()=>{let E=k.expandedPath;(E.length!==N.length||E.some((Y,J)=>Y!==N[J]))&&I(E)},[N,k]),(0,h.useEffect)(()=>{L&&!j.nodes.some(E=>E.id===L)&&p("")},[L,j]);let ne=E=>{E&&(I(V.pathByNodeId.get(E.id)?.slice(0,-1)||[]),p(E.id))},he=E=>{if(V.aggregateIds.has(E)){I([...k.expandedPath,E]),p("");return}p(E)},le=E=>{w(E);let Y=E.trim().toLocaleLowerCase();if(!Y){p(""),I([]);return}let J=j.nodes.find(A=>[A.label,A.path,A.description].some(fe=>String(fe||"").toLocaleLowerCase().includes(Y)));J?ne(J):(p(""),I([]))},Ae=E=>{I(k.expandedPath.slice(0,E)),p("")};return(0,e.jsx)("div",{className:"plm-pane memory-graph-pane","data-visualization":"graph-console",children:(0,e.jsxs)("div",{className:"memory-graph-surface","data-visualization":"view-stage",children:[(0,e.jsx)("div",{className:"plm-canvas-float-top",children:(0,e.jsxs)("div",{className:"plm-canvas-float-group",children:[(0,e.jsx)("input",{type:"search",className:"plm-float-input",value:v,onChange:E=>le(E.target.value),placeholder:"\u641C\u7D22\u8BB0\u5FC6\u8282\u70B9\u2026","aria-label":"\u641C\u7D22\u8BB0\u5FC6\u8282\u70B9"}),(0,e.jsxs)("select",{className:"plm-float-select",value:u,onChange:E=>{c(E.target.value),I([]),p("")},"aria-label":"\u6309\u5206\u7C7B\u7B5B\u9009\u56FE\u8C31",children:[(0,e.jsx)("option",{value:"all",children:"\u5168\u90E8\u5206\u7C7B"}),P.map(E=>(0,e.jsx)("option",{value:E,children:E},E))]}),me&&(0,e.jsxs)("button",{type:"button",className:"plm-btn plm-btn-sm",style:{height:28,background:"color-mix(in srgb, var(--memory-scene-canvas) 92%, transparent)"},onClick:()=>x(me.path),children:["\u6253\u5F00 ",me.label||me.path]})]})}),k.breadcrumbs.length>1&&(0,e.jsx)("nav",{className:"plm-float-crumb-bar","aria-label":"\u56FE\u8C31\u5C42\u7EA7",children:k.breadcrumbs.map((E,Y)=>(0,e.jsxs)(h.default.Fragment,{children:[Y>0&&(0,e.jsx)("span",{"aria-hidden":"true",children:"/"}),(0,e.jsx)("button",{type:"button",className:Y===k.breadcrumbs.length-1?"is-current":"",onClick:()=>Ae(Y),children:E.label})]},E.id||"overview"))}),j.nodes.length===0?(0,e.jsxs)("div",{className:"memory-graph-empty",role:m?"alert":"status",children:[(0,e.jsx)("strong",{children:b?"\u6B63\u5728\u52A0\u8F7D\u8BB0\u5FC6\u56FE\u8C31":m?"\u56FE\u8C31\u52A0\u8F7D\u5931\u8D25":"\u8FD8\u6CA1\u6709\u53EF\u5C55\u793A\u7684\u8BB0\u5FC6"}),(0,e.jsx)("span",{children:b?"\u6B63\u5728\u6574\u7406\u8282\u70B9\u4E0E\u6700\u8FD1\u66F4\u6539\u2026":m||"\u6DFB\u52A0\u6216\u5BFC\u5165\u8BB0\u5FC6\u540E\uFF0C\u5206\u7C7B\u56FE\u8C31\u4F1A\u663E\u793A\u5728\u8FD9\u91CC\u3002"}),!b&&m&&(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:C,children:"\u91CD\u8BD5"})]}):(0,e.jsx)(uo,{graph:k,layout:T,highlightedPaths:se,matchingNodeIds:pe,selectedNodeId:L,bloomKey:`${u}:${k.expandedPath.join("/")||"root"}`,onSelectNode:he,onOpenFile:x,onBackgroundClick:()=>{k.expandedPath.length>0?Ae(k.expandedPath.length-1):L&&p("")},graphControlsRef:y})]})})}function rt(n=""){let t=String(n||"").replace(/\\/g,"/").split("/"),l=[];for(let s of t)!s||s==="."||(s===".."?l.length>0&&l.pop():l.push(s));return l.join("/")}function Nt(n="",t="",l=null){let s=String(n||"").trim(),d=s.indexOf("#"),m=(d>=0?s.slice(0,d):s).trim(),b=d>=0?s.slice(d+1):"";if(!m)return{resolved:"",exists:!1,tier:"external",anchor:b};let C=rt(t),x=C.includes("/")?C.slice(0,C.lastIndexOf("/")):"",v=m.startsWith("/")?rt(m.slice(1)):rt(x?`${x}/${m}`:m),w=rt(m.replace(/^\.?\//,"")),u=[v];if(v.endsWith(".md")||u.push(`${v}.md`),w&&w!==v&&(u.push(w),w.endsWith(".md")||u.push(`${w}.md`)),l&&l.size>0)for(let c of u){let N=l.get(c);if(N)return{resolved:N.path,exists:!0,tier:N.tier||"external",anchor:b}}return{resolved:v||w,exists:!1,tier:"external",anchor:b}}function go(n=""){let t=String(n||"").match(/@@\s+-\d+(?:,\d+)?\s+\+(\d+)(?:,\d+)?\s+@@/);if(!t)return String(n||"").trim();let l=Number(t[1]||1);return l<=1?"File start":`${l-1} unmodified lines`}function ho(n,t,l,s){let d=String(n??""),m=/(\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)|\[\[([^\]]+)\]\]|\*\*[^*]+\*\*)/g,b=[],C=0,x,v=0;for(;(x=m.exec(d))!==null;){x.index>C&&b.push(d.slice(C,x.index));let w=x[0];if(w.startsWith("**"))b.push((0,e.jsx)("span",{className:"plm-diff-bold",children:w},v++));else if(x[4]){let[u]=x[4].split("|"),c=Nt(u,t,l),N=`plm-diff-link ${c.exists?c.tier==="core"?"is-core":"":"is-missing"}`;b.push((0,e.jsx)("button",{type:"button",className:N,title:c.exists?`\u8DF3\u8F6C\u5230 ${c.resolved}`:`\u672A\u627E\u5230\u8BB0\u5FC6\u6587\u4EF6\uFF1A${c.resolved}`,onClick:I=>{I.stopPropagation(),c.resolved&&s?.(c.resolved)},children:w},v++))}else{let u=x[3];if(/^(https?:|mailto:)/i.test(u))b.push(w);else{let c=Nt(u,t,l),N=`plm-diff-link ${c.exists?c.tier==="core"?"is-core":"":"is-missing"}`;b.push((0,e.jsx)("button",{type:"button",className:N,title:c.exists?`\u8DF3\u8F6C\u5230 ${c.resolved}`:`\u672A\u627E\u5230\u8BB0\u5FC6\u6587\u4EF6\uFF1A${c.resolved}`,onClick:I=>{I.stopPropagation(),c.resolved&&s?.(c.resolved)},children:w},v++))}}C=x.index+w.length}return C===0?d:(C<d.length&&b.push(d.slice(C)),b)}function vo(n={}){let t=String(n.message||"").toLowerCase();return t.startsWith("dream")||t.includes("reflection")||t.includes("\u68A6\u5883")?{key:"dream",label:"Dreaming",cls:"is-dream"}:t.startsWith("scribe")||t.includes("\u6F5C\u610F\u8BC6")||t.includes("\u5FAE\u6C89\u6DC0")?{key:"scribe",label:"Scribe",cls:"is-scribe"}:t.startsWith("import")||t.includes("\u5BFC\u5165")||t.includes("\u5F52\u5E76")?{key:"import",label:"Import",cls:"is-import"}:t.startsWith("rollback")||t.includes("\u6062\u590D")||t.includes("\u56DE\u6EDA")?{key:"rollback",label:"Rollback",cls:"is-rollback"}:{key:"manual",label:"Manual",cls:""}}function bo({files:n=[],fileMetaMap:t=null,expandedFiles:l,toggleFileExpand:s,onOpenFile:d,onRollbackFile:m,rollbackHash:b,rollingBack:C,setRollingBack:x,onQuickFeedback:v}){let[w,u]=(0,h.useState)(""),[c,N]=(0,h.useState)(""),[I,L]=(0,h.useState)(!1);return(n||[]).map(p=>{let $=l.has(p.path),R=w===p.path;return(0,e.jsxs)("div",{className:"plm-diff-item",children:[(0,e.jsxs)("div",{className:"plm-diff-item-head",onClick:()=>s(p.path),children:[(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:7,minWidth:0,flex:1},children:[(0,e.jsx)("span",{style:{fontSize:10,color:"var(--plm-topo-ink-3)",width:10,flexShrink:0},children:$?"\u25BE":"\u25B8"}),(0,e.jsx)("span",{className:"plm-diff-path",title:p.path,children:p.path})]}),(0,e.jsxs)("div",{className:"plm-diff-head-actions",children:[(0,e.jsxs)("span",{style:{display:"inline-flex",gap:5,marginRight:4,fontSize:11,fontFamily:"var(--plm-mono)",fontVariantNumeric:"tabular-nums"},children:[p.additions>0&&(0,e.jsxs)("span",{style:{color:"var(--plm-topo-ok)"},children:["+",p.additions]}),p.deletions>0&&(0,e.jsxs)("span",{style:{color:"var(--plm-topo-alert)"},children:["\u2212",p.deletions]})]}),d&&(0,e.jsx)("button",{type:"button",className:"plm-diff-act-btn",title:"\u6253\u5F00\u5E76\u7F16\u8F91\u6B64\u6587\u4EF6","aria-label":"\u7F16\u8F91\u6587\u4EF6",onClick:y=>{y.stopPropagation(),d(p.path)},children:(0,e.jsxs)("svg",{width:"13",height:"13",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,e.jsx)("path",{d:"M12 20h9"}),(0,e.jsx)("path",{d:"M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"})]})}),p.status!=="deleted"&&m&&b&&(0,e.jsx)("button",{type:"button",className:"plm-diff-act-btn",title:C===p.path?"\u6B63\u5728\u6062\u590D\u2026":"\u56DE\u6EDA\u6B64\u6587\u4EF6\u5230\u5F53\u524D\u7248\u672C","aria-label":"\u56DE\u6EDA\u6B64\u6587\u4EF6",disabled:C===p.path,onClick:async y=>{y.stopPropagation(),x(p.path);try{await m(p.path,b)}finally{x("")}},children:(0,e.jsxs)("svg",{width:"13",height:"13",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,e.jsx)("path",{d:"M3 7v6h6"}),(0,e.jsx)("path",{d:"M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"})]})}),v&&(0,e.jsx)("button",{type:"button",className:`plm-diff-act-btn ${R?"is-active":""}`,title:"\u9488\u5BF9\u6B64\u6539\u52A8\u8BB0\u5F55\u4E00\u6761\u77EB\u6B63\u89C4\u5219","aria-label":"\u8BB0\u5F55\u77EB\u6B63\u89C4\u5219",onClick:y=>{y.stopPropagation(),u(R?"":p.path),N("")},children:(0,e.jsx)("svg",{width:"13",height:"13",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round",children:(0,e.jsx)("path",{d:"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"})})})]})]}),R&&(0,e.jsxs)("form",{className:"plm-inline-correct",onSubmit:async y=>{if(y.preventDefault(),!!c.trim()){L(!0);try{await v(c.trim(),`\u6587\u4EF6 ${p.path}`),N(""),u("")}finally{L(!1)}}},children:[(0,e.jsx)("input",{placeholder:`\u6307\u51FA ${p.path} \u54EA\u91CC\u5199\u504F\u4E86\uFF0C\u6C89\u6DC0\u4E3A\u77EB\u6B63\u89C4\u5219\u2026`,value:c,onChange:y=>N(y.target.value),autoFocus:!0}),(0,e.jsx)("button",{type:"submit",className:"plm-btn plm-btn-primary plm-btn-sm",disabled:I||!c.trim(),children:I?"\u4FDD\u5B58\u2026":"\u8BB0\u5165\u89C4\u5219"})]}),$&&(0,e.jsx)("div",{className:"plm-diff-body",children:(p.lines||[]).slice(0,180).map((y,P)=>(0,e.jsx)("div",{className:`plm-diff-line ${y.type}`,children:y.type==="hunk"?(0,e.jsx)("span",{children:go(y.text)}):(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("span",{className:"plm-ln",children:y.newNum??y.oldNum??""}),(0,e.jsx)("span",{style:{flex:1,minWidth:0},children:ho(y.text,p.path,t,d)})]})},P))})]},p.path)})}function ya(n){return bo(n)}function yo({bodyId:n,history:t,fileMetaMap:l=null,dreams:s=[],pendingAudits:d=[],feedbackList:m=[],overLimitFiles:b=[],onRefresh:C,onOpenFile:x,onRollbackFile:v,onCommitFilesChange:w,onApproveDream:u,onRejectDream:c,onRunDream:N,onApplyAudit:I,onRejectAudit:L,onAddFeedback:p,onDeleteFeedback:$,onOpenAuditModal:R}){let y=t?.commits||[],P=(0,h.useMemo)(()=>s.filter(D=>D.status==="pending_review"),[s]),[j,V]=(0,h.useState)("history"),[S,g]=(0,h.useState)(""),[k,B]=(0,h.useState)(y[0]?.hash||""),[T,se]=(0,h.useState)(null),[Ne,ve]=(0,h.useState)(()=>new Set),[pe,me]=(0,h.useState)(""),[ne,he]=(0,h.useState)(!1),[le,Ae]=(0,h.useState)(0),[E,Y]=(0,h.useState)("idle"),[J,A]=(0,h.useState)(""),[fe,Te]=(0,h.useState)(()=>new Set),[Se,Ce]=(0,h.useState)(""),[f,O]=(0,h.useState)(""),[X,oe]=(0,h.useState)(!1),ce=(0,h.useMemo)(()=>S?y.filter(D=>String(D.date||D.isoDate||"").startsWith(S)):y,[y,S]);(0,h.useEffect)(()=>{let D=ce.length>0?ce:y;D.length>0&&(!k||!D.some(K=>K.hash===k))?B(D[0].hash):D.length===0&&(B(""),se(null),Y("idle"),j==="history"&&w?.([]))},[y,ce,k,j]),(0,h.useEffect)(()=>{if(P.length>0&&(!J||!P.some(D=>D.id===J))){A(P[0].id);let D=P[0]?.files?.[0]?.path;Te(D?new Set([D]):new Set)}else P.length===0&&A("")},[P,J]);let de=P.find(D=>D.id===J)||P[0]||null;(0,h.useEffect)(()=>{if(j==="pending"){let D=(de?.files||[]).map(K=>K.path);w?.(D)}else if(j==="history"){let D=(T?.files||[]).map(K=>K.path);w?.(D)}else w?.([])},[j,de,T]),(0,h.useEffect)(()=>{if(!k)return;let D=!0;return se(null),Y("loading"),F("memory:commitDiff",{bodyId:n,hash:k}).then(K=>{if(!D)return;se(K),Y("ready"),he(!1);let U=(K?.files||[]).map(Q=>Q.path);j==="history"&&w?.(U);let Fe=U[0];ve(Fe?new Set([Fe]):new Set)}).catch(()=>{D&&(se(null),Y("error"),ve(new Set),j==="history"&&w?.([]))}),()=>{D=!1}},[n,k,le]);let be=D=>{ve(K=>{let U=new Set(K);return U.has(D)?U.delete(D):U.add(D),U})},Re=D=>{Te(K=>{let U=new Set(K);return U.has(D)?U.delete(D):U.add(D),U})},ye=()=>{let D=T?.hash||T?.shortHash;if(D)try{navigator.clipboard?.writeText(D),he(!0),setTimeout(()=>he(!1),1600)}catch{}},_e=(0,h.useMemo)(()=>{let D=t?.heatmap?.cells||[],K=[],U=[];for(let Q of D)Q.dow===0&&U.length>0&&(K.push(U),U=[]),U.push(Q);U.length>0&&K.push(U);let Fe=-1;return K.map(Q=>{let re=Q[0]?.month,G=re!==void 0&&re!==Fe;return G&&(Fe=re),{cells:Q,label:G?po[re]:""}})},[t]),ue=T?vo(T):null,Xe=P.length+d.length+b.length;return(0,e.jsxs)("div",{className:"plm-deck-pane",children:[(0,e.jsxs)("div",{className:"plm-deck-tabs",children:[(0,e.jsxs)("div",{className:"plm-deck-tab-group",role:"tablist","aria-label":"\u8BB0\u5FC6\u6F14\u5316\u4E0E\u77EB\u6B63",children:[(0,e.jsx)("button",{type:"button",role:"tab","aria-selected":j==="history",className:`plm-deck-tab ${j==="history"?"is-active":""}`,onClick:()=>V("history"),children:(0,e.jsx)("span",{children:"\u6700\u8FD1\u7684\u5185\u5B58\u66F4\u6539"})}),(0,e.jsxs)("button",{type:"button",role:"tab","aria-selected":j==="pending",className:`plm-deck-tab ${j==="pending"?"is-active":""}`,onClick:()=>V("pending"),children:[(0,e.jsx)("span",{children:"\u5F85\u5BA1\u77EB\u6B63"}),Xe>0&&(0,e.jsx)("span",{className:"plm-deck-count is-alert",children:Xe})]}),(0,e.jsxs)("button",{type:"button",role:"tab","aria-selected":j==="rules",className:`plm-deck-tab ${j==="rules"?"is-active":""}`,onClick:()=>V("rules"),children:[(0,e.jsx)("span",{children:"\u77EB\u6B63\u89C4\u5219"}),m.length>0&&(0,e.jsx)("span",{className:"plm-deck-count",children:m.length})]})]}),(0,e.jsx)("button",{type:"button",className:"plm-deck-icon-btn",onClick:C,title:"\u5237\u65B0\u6F14\u5316\u8BB0\u5F55","aria-label":"\u5237\u65B0",children:(0,e.jsxs)("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,e.jsx)("path",{d:"M21 12a9 9 0 1 1-2.64-6.36"}),(0,e.jsx)("polyline",{points:"21 3 21 9 15 9"})]})})]}),(0,e.jsxs)("div",{className:"plm-deck-body",children:[j==="history"&&(0,e.jsxs)(e.Fragment,{children:[P.length>0&&(0,e.jsxs)("div",{className:"plm-pending-banner",children:[(0,e.jsxs)("span",{children:["\u68C0\u6D4B\u5230 ",(0,e.jsx)("strong",{children:P.length})," \u6761\u68A6\u5883\u5F85\u5BA1\u53D8\u66F4\u7B49\u5F85\u786E\u8BA4"]}),(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>V("pending"),children:"\u524D\u5F80\u5BA1\u6838 Diff \u2192"})]}),(0,e.jsxs)("div",{className:"plm-deck-heatmap",children:[(()=>{let re=Math.max(380,30+_e.length*14+4),G=116,Z=["var(--plm-heat-0)","var(--plm-heat-1)","var(--plm-heat-2)","var(--plm-heat-3)","var(--plm-heat-4)"];return(0,e.jsxs)("svg",{className:"plm-heatmap-svg",viewBox:`0 0 ${re} ${G}`,role:"img","aria-label":"\u8FD1 6 \u4E2A\u6708\u8BB0\u5FC6\u6F14\u5316\u70ED\u529B\u56FE",children:[_e.map((q,$e)=>q.label?(0,e.jsx)("text",{x:30+$e*14,y:11,fontSize:"10",fill:"var(--plm-topo-ink-2)",children:q.label},`m-${$e}`):null),[[1,"Mon"],[3,"Wed"],[5,"Fri"]].map(([q,$e])=>(0,e.jsx)("text",{x:25,y:16+q*14+9,textAnchor:"end",fontSize:"10",fill:"var(--plm-topo-ink-2)",children:$e},$e)),_e.map((q,$e)=>q.cells.map(Ie=>{let Ge=Number.isInteger(Ie.dow)?Ie.dow:0,Be=S===Ie.date;return(0,e.jsx)("rect",{x:30+$e*14,y:16+Ge*14,width:11,height:11,rx:"2",fill:Z[Math.max(0,Math.min(4,Ie.level||0))],stroke:Be?"var(--plm-topo-ink)":"none",strokeWidth:Be?1.4:0,className:Ie.count>0?"is-clickable":void 0,onClick:()=>{Ie.count>0&&g(Pe=>Pe===Ie.date?"":Ie.date)},children:(0,e.jsx)("title",{children:`${Ie.date}\uFF1A${Ie.count} \u6B21\u8BB0\u5FC6\u66F4\u6539`})},Ie.date)}))]})})(),(0,e.jsxs)("div",{className:"plm-heatmap-foot",children:[(0,e.jsx)("span",{children:S?(0,e.jsxs)(e.Fragment,{children:["\u5DF2\u7B5B\u9009 ",S," ",(0,e.jsx)("button",{type:"button",style:{border:0,background:"none",color:"var(--plm-topo-amber)",cursor:"pointer",padding:0,fontSize:11},onClick:()=>g(""),children:"\u6E05\u9664"})]}):`${t?.totalLast6Months??y.length} changes in the last 6 months`}),(0,e.jsxs)("span",{className:"plm-heatmap-scale",children:[(0,e.jsx)("span",{children:"Less"}),(0,e.jsx)("span",{className:"plm-heatmap-swatch",style:{background:"var(--plm-heat-0)"}}),(0,e.jsx)("span",{className:"plm-heatmap-swatch",style:{background:"var(--plm-heat-1)"}}),(0,e.jsx)("span",{className:"plm-heatmap-swatch",style:{background:"var(--plm-heat-2)"}}),(0,e.jsx)("span",{className:"plm-heatmap-swatch",style:{background:"var(--plm-heat-3)"}}),(0,e.jsx)("span",{className:"plm-heatmap-swatch",style:{background:"var(--plm-heat-4)"}}),(0,e.jsx)("span",{children:"More"})]})]})]}),(0,e.jsxs)("div",{className:"plm-history-split",children:[(0,e.jsx)("div",{className:"plm-commits",children:ce.length===0?(0,e.jsx)("div",{style:{fontSize:12,color:"var(--plm-topo-ink-3)",padding:"14px 8px"},children:S?`${S} \u6682\u65E0\u63D0\u4EA4\u8BB0\u5F55`:"\u6682\u65E0\u6F14\u5316\u8BB0\u5F55"}):ce.map(D=>{let K=k===D.hash;return(0,e.jsxs)("button",{type:"button",className:`plm-commit-row ${K?"active":""}`,onClick:()=>B(D.hash),children:[(0,e.jsx)("span",{className:"plm-commit-dot-wrap","aria-hidden":"true",children:K?(0,e.jsx)("span",{className:"plm-commit-bullseye"}):(0,e.jsx)("span",{className:"plm-commit-idle-dot"})}),(0,e.jsxs)("div",{className:"plm-commit-content",children:[(0,e.jsx)("div",{className:"plm-commit-msg",style:{fontWeight:K?500:400},children:D.message}),(0,e.jsx)("div",{className:"plm-commit-meta",children:(0,e.jsx)("span",{children:D.relativeTime})})]})]},D.hash)})}),(0,e.jsx)("div",{className:"plm-diff-pane",children:T?(0,e.jsxs)(e.Fragment,{children:[(0,e.jsxs)("div",{className:"plm-diff-meta",children:[(0,e.jsxs)("div",{style:{minWidth:0},children:[(0,e.jsx)("div",{style:{fontWeight:600,fontSize:12.5,lineHeight:1.4},children:T.message}),(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:6,marginTop:4,flexWrap:"wrap"},children:[ue&&(0,e.jsx)("span",{className:`plm-src-badge ${ue.cls}`,children:ue.label}),(0,e.jsxs)("span",{style:{fontSize:11,color:"var(--plm-topo-ink-3)",fontFamily:"var(--plm-mono)"},children:[T.relativeTime," \xB7 ",(T.files||[]).length," files"]})]})]}),(0,e.jsx)("button",{type:"button",className:"plm-copy-hash-btn",onClick:ye,title:"\u590D\u5236\u63D0\u4EA4\u7248\u672C\u53F7",children:(0,e.jsx)("span",{children:ne?"COPIED":T.shortHash})})]}),(0,e.jsx)(ya,{files:T.files||[],fileMetaMap:l,expandedFiles:Ne,toggleFileExpand:be,onOpenFile:x,onRollbackFile:v,rollbackHash:T.hash,rollingBack:pe,setRollingBack:me,onQuickFeedback:p})]}):E==="loading"?(0,e.jsx)("div",{className:"memory-history-message",role:"status",children:"\u6B63\u5728\u8BFB\u53D6\u5DEE\u5F02\u8BE6\u60C5\u2026"}):E==="error"?(0,e.jsxs)("div",{className:"memory-history-message",role:"alert",children:[(0,e.jsx)("span",{children:"\u5DEE\u5F02\u8BFB\u53D6\u5931\u8D25\u3002"}),(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>Ae(D=>D+1),children:"\u91CD\u8BD5"})]}):(0,e.jsx)("div",{className:"memory-history-message",children:"\u9009\u62E9\u4E00\u6761\u63D0\u4EA4\u8BB0\u5F55\u67E5\u770B\u6587\u4EF6\u5DEE\u5F02\u3002"})})]})]}),j==="pending"&&(0,e.jsxs)("div",{className:"plm-review-panel",children:[(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8},children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"plm-imp-h2",children:"\u5F85\u5BA1\u6838\u53D8\u66F4\u6536\u4EF6\u7BB1"}),(0,e.jsx)("div",{className:"plm-view-meta",children:"\u786E\u8BA4\u65E0\u8BEF\u540E\u6279\u51C6\u5408\u5E76\uFF0C\u9A73\u56DE\u5C06\u81EA\u52A8\u6E05\u7406\u9694\u79BB\u6C99\u7BB1"})]}),N&&(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",disabled:Se==="__run__",onClick:async()=>{Ce("__run__");try{await N()}finally{Ce("")}},children:Se==="__run__"?"\u6574\u7406\u4E2D\u2026":"\u8FD0\u884C\u6DF1\u5EA6\u6574\u7406"})]}),P.length===0&&d.length===0&&b.length===0&&(0,e.jsx)("div",{style:{padding:"20px 14px",borderRadius:8,background:"var(--plm-topo-bg)",border:"1px dashed var(--plm-topo-line)",fontSize:12.5,color:"var(--plm-topo-ink-3)"},children:"\u5F53\u524D\u6CA1\u6709\u5F85\u5BA1\u6838\u7684\u6574\u7406\u53D8\u66F4\u6216\u8D85\u9650\u6587\u4EF6\u3002"}),d.length>0&&(0,e.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:8},children:[(0,e.jsxs)("div",{className:"plm-view-meta",style:{fontWeight:600,color:"var(--plm-topo-ink-2)"},children:["\u5F85\u5BA1\u6838\u7684\u4EBA\u8BBE\u4FEE\u590D\uFF08",d.length,"\uFF09"]}),d.map(D=>{let K=(D.proposedUpdates||[]).map(U=>U.path);return(0,e.jsxs)("div",{className:"plm-review-card",children:[(0,e.jsxs)("div",{className:"plm-review-card-head",children:[(0,e.jsxs)("div",{style:{minWidth:0},children:[(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:6},children:[(0,e.jsx)("span",{className:"plm-src-badge is-import",children:"\u65E0\u8BB0\u5FC6\u5BA1\u8BA1"}),(0,e.jsxs)("span",{className:"plm-view-meta",children:[K.length," \u4EFD\u6587\u4EF6\u4FEE\u8BA2"]})]}),(0,e.jsx)("div",{style:{fontSize:13,fontWeight:600,marginTop:4},children:D.summary})]}),(0,e.jsxs)("div",{className:"plm-review-actions",children:[(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",disabled:Se===D.id,onClick:async()=>{Ce(D.id);try{await L?.(D.id)}finally{Ce("")}},children:"\u9A73\u56DE"}),(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-primary plm-btn-sm",disabled:Se===D.id||K.length===0,onClick:async()=>{Ce(D.id);try{await I?.(D.id,K)}finally{Ce("")}},children:Se===D.id?"\u5E94\u7528\u4E2D\u2026":"\u91C7\u7EB3\u63D0\u6848"})]})]}),(D.proposedUpdates||[]).slice(0,4).map((U,Fe)=>(0,e.jsxs)("div",{className:"plm-view-meta",style:{display:"flex",justifyContent:"space-between",gap:8},children:[(0,e.jsx)("button",{type:"button",style:{border:0,background:"none",padding:0,color:"var(--plm-topo-cyan)",fontFamily:"var(--plm-mono)",cursor:"pointer",textAlign:"left",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},onClick:()=>x?.(U.path),children:U.path}),(0,e.jsxs)("span",{children:["+",U.addedLines?.length||0," / \u2212",U.removedLines?.length||0]})]},Fe)),R&&(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",style:{alignSelf:"flex-start"},onClick:R,children:"\u67E5\u770B\u5B8C\u6574\u56E0\u679C\u94FE\u4E0E\u9010\u6587\u4EF6\u52FE\u9009 \u2192"})]},D.id)})]}),P.length>0&&P.map(D=>{let K=de?.id===D.id;return(0,e.jsxs)("div",{className:"plm-review-card",onClick:()=>A(D.id),children:[(0,e.jsxs)("div",{className:"plm-review-card-head",children:[(0,e.jsxs)("div",{style:{minWidth:0},children:[(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:6},children:[(0,e.jsx)("span",{className:"plm-src-badge is-dream",children:"PENDING DREAM"}),(0,e.jsxs)("span",{style:{fontSize:10.5,fontFamily:"var(--plm-mono)",color:"var(--plm-topo-ink-3)"},children:[(D.files||[]).length," \u4E2A\u6587\u4EF6\u53D8\u66F4"]})]}),(0,e.jsx)("div",{style:{fontSize:12.5,fontWeight:600,marginTop:4},children:D.summary||D.id})]}),(0,e.jsxs)("div",{className:"plm-review-actions",children:[(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-danger plm-btn-sm",disabled:Se===D.id,onClick:async U=>{U.stopPropagation(),Ce(D.id);try{await c?.(D.id)}finally{Ce("")}},children:"\u9A73\u56DE"}),(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-primary plm-btn-sm",disabled:Se===D.id,onClick:async U=>{U.stopPropagation(),Ce(D.id);try{await u?.(D.id)}finally{Ce("")}},children:Se===D.id?"\u5408\u5E76\u4E2D\u2026":"\u6279\u51C6\u5408\u5E76"})]})]}),K&&(D.files||[]).length>0&&(0,e.jsx)("div",{style:{display:"flex",flexDirection:"column",gap:8,marginTop:4},children:(0,e.jsx)(ya,{files:D.files,fileMetaMap:l,expandedFiles:fe,toggleFileExpand:Re,onOpenFile:x,onQuickFeedback:p})})]},D.id)}),b.length>0&&(0,e.jsxs)("div",{style:{borderTop:"1px solid var(--plm-topo-line)",paddingTop:10},children:[(0,e.jsxs)("div",{style:{fontSize:12,fontWeight:600,color:"var(--plm-topo-amber)",marginBottom:8},children:["\u5BB9\u91CF\u8D85\u9650\u5F85\u7CBE\u7B80\uFF08",b.length,"\uFF09"]}),(0,e.jsx)("div",{style:{display:"flex",flexDirection:"column",gap:6},children:b.map(D=>(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8,padding:"6px 9px",border:"1px solid var(--plm-topo-line)",background:"var(--plm-topo-bg)"},children:[(0,e.jsxs)("div",{style:{minWidth:0},children:[(0,e.jsx)("div",{className:"plm-diff-path",children:D.path}),(0,e.jsxs)("div",{style:{fontSize:10.5,fontFamily:"var(--plm-mono)",color:"var(--plm-topo-alert)"},children:[D.bodyChars??D.chars," / ",D.limit," \u5B57"]})]}),(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>x?.(D.path),children:"\u53BB\u7CBE\u7B80"})]},D.path))})]})]}),j==="rules"&&(0,e.jsxs)("div",{className:"plm-review-panel",children:[(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8},children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{style:{fontSize:12.5,fontWeight:600},children:"\u8BB0\u5FC6\u77EB\u6B63\u53CD\u9988\uFF08Curator Rules\uFF09"}),(0,e.jsx)("div",{style:{fontSize:11,color:"var(--plm-topo-ink-3)"},children:"\u8BB0\u5F55 AI \u5199\u504F\u3001\u8FC7\u5EA6\u56FA\u5316\u6216\u8BED\u6C14\u751F\u786C\u7684\u7EBF\u7D22\uFF0C\u4F9B\u65E0\u8BB0\u5FC6\u5DE5\u4F5C\u6A21\u578B\u53CD\u67E5\u6839\u56E0"})]}),R&&(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-primary plm-btn-sm",onClick:R,children:"\u524D\u5F80\u4EBA\u8BBE\u4FEE\u590D"})]}),(0,e.jsxs)("form",{style:{display:"flex",gap:6},onSubmit:async D=>{if(D.preventDefault(),!!f.trim()){oe(!0);try{await p?.(f.trim(),"\u624B\u52A8\u6DFB\u52A0\u77EB\u6B63\u89C4\u5219"),O("")}finally{oe(!1)}}},children:[(0,e.jsx)("input",{className:"plm-input",style:{padding:"6px 9px",fontSize:12},placeholder:"\u4F8B\u5982\uFF1A\u4E0D\u8981\u628A\u968F\u53E3\u5410\u69FD\u7684\u77ED\u671F\u60C5\u7EEA\u5199\u8FDB\u957F\u671F\u4EBA\u8BBE\u2026",value:f,onChange:D=>O(D.target.value)}),(0,e.jsx)("button",{type:"submit",className:"plm-btn plm-btn-sm",disabled:X||!f.trim(),children:X?"\u5199\u5165\u2026":"\u6DFB\u52A0"})]}),m.length===0?(0,e.jsx)("div",{style:{padding:"18px 12px",border:"1px dashed var(--plm-topo-line)",fontSize:12,color:"var(--plm-topo-ink-3)"},children:"\u6682\u65E0\u5F85\u5904\u7406\u7684\u77EB\u6B63\u89C4\u5219\u3002\u4F60\u4E5F\u53EF\u4EE5\u5728\u300C\u5386\u53F2\u6F14\u5316\u300D\u7684\u4EFB\u610F\u6587\u4EF6 Diff \u53F3\u4E0A\u89D2\u70B9\u51FB\u300C\u77EB\u6B63\u300D\u76F4\u63A5\u7ED1\u5B9A\u7EBF\u7D22\u3002"}):(0,e.jsx)("div",{style:{display:"flex",flexDirection:"column",gap:6},children:m.map(D=>(0,e.jsxs)("div",{style:{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:10,padding:"8px 10px",border:"1px solid var(--plm-topo-line)",background:"var(--plm-topo-bg)"},children:[(0,e.jsxs)("div",{style:{minWidth:0,fontSize:12.2},children:[(0,e.jsx)("div",{children:D.issue}),D.context&&(0,e.jsxs)("div",{style:{fontSize:10.5,fontFamily:"var(--plm-mono)",color:"var(--plm-topo-ink-3)",marginTop:3},children:["CTX // ",D.context]})]}),(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>$?.(D.id),children:"\u79FB\u9664"})]},D.id))})]})]})]})}function jn(n,t=null){let l=[],s=/(\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)|\[\[([^\]]+)\]\]|`[^`]+`|\*\*[^*]+\*\*)/g,d=0,m,b=0,C=t?.resolvedByHref||null,x=t?.resolvedByTarget||null;for(;(m=s.exec(n))!==null;){m.index>d&&l.push(n.slice(d,m.index));let v=m[0];if(m[2]!==void 0&&m[3]!==void 0){let w=m[2],u=m[3];if(/^(https?:|mailto:)/i.test(u))l.push((0,e.jsxs)("a",{className:"plm-md-link is-external",href:u,target:"_blank",rel:"noreferrer noopener",title:u,children:[w," \u2197"]},b++));else{let c=Nt(u,t?.currentPath,t?.fileMetaMap),N=C?.get(u)||x?.get(c.resolved)||null,I=N?!!N.exists:c.exists,L=N?.target||c.resolved,p=N?.anchor??c.anchor,$=N?.tier||c.tier,R=N?.kind||(I?$:"broken"),y=N?.color||"",P=N?.description||"",j=`plm-md-link ${I?$==="core"?"is-core":"":"is-missing"}`,V=y?{"--plm-link-accent":y}:void 0,S=I?`[${String(R).toUpperCase()}] ${L}${p?`#${p}`:""}${P?` \u2014 ${P}`:""}`:`\u6B7B\u94FE / \u672A\u627E\u5230\u76EE\u6807\u6587\u4EF6\uFF1A${L||u}`,g=L&&w!==L&&!w.includes("/");l.push((0,e.jsxs)("button",{type:"button",className:j,style:V,title:S,onClick:()=>t?.onNavigateLink?.(u,{resolved:L,exists:I,tier:$,kind:R,anchor:p}),children:[R&&R!=="other"&&I&&(0,e.jsx)("span",{className:"plm-md-link-kind",children:R}),(0,e.jsx)("span",{children:w}),g&&(0,e.jsxs)("span",{className:"plm-md-link-path",children:["(",L,p?`#${p}`:"",")"]})]},b++))}}else if(m[4]!==void 0){let[w,u]=m[4].split("|"),c=(u||w||"").trim(),N=Nt(w,t?.currentPath,t?.fileMetaMap),I=x?.get(N.resolved)||null,L=I?!!I.exists:N.exists,p=I?.target||N.resolved,$=I?.tier||N.tier,R=I?.color||"",y=`plm-md-link ${L?$==="core"?"is-core":"":"is-missing"}`,P=R?{"--plm-link-accent":R}:void 0;l.push((0,e.jsx)("button",{type:"button",className:y,style:P,title:L?`\u8DF3\u8F6C\u5230\u8BB0\u5FC6\u6587\u4EF6\uFF1A${p}`:`\u672A\u627E\u5230\u76EE\u6807\u8BB0\u5FC6\u6587\u4EF6\uFF1A${p||w}`,onClick:()=>t?.onNavigateLink?.(w,{resolved:p,exists:L,tier:$,anchor:N.anchor}),children:c},b++))}else v.startsWith("`")?l.push((0,e.jsx)("code",{children:v.slice(1,-1)},b++)):v.startsWith("**")&&l.push((0,e.jsx)("strong",{children:v.slice(2,-2)},b++));d=m.index+v.length}return d<n.length&&l.push(n.slice(d)),l}function xa({text:n,currentPath:t="",fileMetaMap:l=null,resolvedLinks:s=[],activeAnchor:d=null,onNavigateLink:m=null}){let b=(0,h.useRef)(null),C=(0,h.useMemo)(()=>{let u=new Map,c=new Map;for(let N of s||[])N?.href&&u.set(N.href,N),N?.target&&c.set(N.target,N);return{currentPath:t,fileMetaMap:l,resolvedByHref:u,resolvedByTarget:c,onNavigateLink:m}},[t,l,s,m]);(0,h.useEffect)(()=>{if(!d?.anchor||!b.current)return;let u=b.current.querySelector('[data-anchor-hit="true"]');u&&u.scrollIntoView({behavior:"smooth",block:"center"})},[d,n]);let x=(0,h.useMemo)(()=>{let u=String(n||""),c="",N=u.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);N&&(c=N[1].trim(),u=u.slice(N[0].length));let I=u.split(/\r?\n/),L=[];c&&L.push({type:"fm",text:c});let p=0;for(;p<I.length;){let $=I[p];if($.trim().startsWith("```")){let P=[];for(p++;p<I.length&&!I[p].trim().startsWith("```");)P.push(I[p]),p++;p++,L.push({type:"code",text:P.join(`
`)});continue}if(!$.trim()){p++;continue}let R=$.match(/^(#{1,3})\s+(.*)$/);if(R){L.push({type:`h${R[1].length}`,text:R[2]}),p++;continue}if($.trim().startsWith("> ")){let P=[];for(;p<I.length&&I[p].trim().startsWith("> ");)P.push(I[p].trim().slice(2)),p++;L.push({type:"quote",text:P.join(`
`)});continue}if(/^\s*[-*]\s+/.test($)){let P=[];for(;p<I.length&&/^\s*[-*]\s+/.test(I[p]);)P.push(I[p].replace(/^\s*[-*]\s+/,"")),p++;L.push({type:"ul",items:P});continue}let y=[];for(;p<I.length&&I[p].trim()&&!/^(#{1,3})\s+/.test(I[p])&&!I[p].trim().startsWith("```")&&!I[p].trim().startsWith("> ")&&!/^\s*[-*]\s+/.test(I[p]);)y.push(I[p]),p++;L.push({type:"p",text:y.join(" ")})}return L},[n]),v=String(d?.anchor||"").trim().toLowerCase(),w=u=>v?(u.type==="ul"?(u.items||[]).join(`
`):String(u.text||"")).toLowerCase().includes(v):!1;return(0,e.jsx)("div",{ref:b,className:"plm-md-preview",children:x.map((u,c)=>{let I=w(u)?{"data-anchor-hit":"true",className:"plm-md-anchor-hit"}:{};return u.type==="fm"?(0,e.jsx)("div",{className:"plm-fm-box",children:u.text},c):u.type==="h1"?(0,e.jsx)("h1",{...I,children:jn(u.text,C)},c):u.type==="h2"?(0,e.jsx)("h2",{...I,children:jn(u.text,C)},c):u.type==="h3"?(0,e.jsx)("h3",{...I,children:jn(u.text,C)},c):u.type==="code"?(0,e.jsx)("pre",{...I,children:(0,e.jsx)("code",{children:u.text})},c):u.type==="quote"?(0,e.jsx)("blockquote",{...I,children:jn(u.text,C)},c):u.type==="ul"?(0,e.jsx)("ul",{...I,children:u.items.map((L,p)=>(0,e.jsx)("li",{children:jn(L,C)},p))},c):(0,e.jsx)("p",{...I,children:jn(u.text,C)},c)})})}function xo({anchorEl:n,bodies:t,activeBodyId:l,onSelect:s,onOpenManage:d,onClose:m}){let[b,C]=(0,h.useState)({top:0,left:0});return(0,h.useEffect)(()=>{if(!n)return;let x=n.getBoundingClientRect();C({top:x.bottom+8,left:Math.max(12,x.left)})},[n]),(0,h.useEffect)(()=>{let x=w=>{n&&n.contains(w.target)||w.target.closest(".plm-dsh-popover")||m?.()},v=w=>{w.key==="Escape"&&m?.()};return document.addEventListener("mousedown",x),document.addEventListener("keydown",v),()=>{document.removeEventListener("mousedown",x),document.removeEventListener("keydown",v)}},[n,m]),typeof document>"u"?null:(0,wa.createPortal)((0,e.jsxs)("div",{className:"plm-dsh-popover",style:{top:b.top,left:b.left,width:280},children:[(0,e.jsx)("div",{className:"plm-dsh-pop-section",children:"\u5207\u6362\u8BB0\u5FC6 AI\uFF08\u5404\u81EA\u8BB0\u5FC6\u5B8C\u5168\u72EC\u7ACB\uFF09"}),(0,e.jsx)("div",{className:"plm-dsh-pop-list",children:t.map(x=>{let v=x.id===l;return(0,e.jsxs)("button",{type:"button",className:`plm-dsh-pop-item ${v?"active":""}`,onClick:()=>{s(x.id),m()},children:[(0,e.jsx)("span",{className:"plm-dsh-dot",style:{background:x.color||"#2563eb"}}),(0,e.jsxs)("span",{className:"plm-dsh-pop-item-main",children:[(0,e.jsxs)("span",{className:"plm-dsh-pop-item-title",children:[(0,e.jsx)("span",{children:x.name}),x.isDefault&&(0,e.jsx)("span",{className:"plm-dsh-mini-badge",children:"\u9ED8\u8BA4"})]}),typeof x.filesCount=="number"&&(0,e.jsxs)("span",{className:"plm-dsh-pop-item-desc",children:[x.filesCount," \u7BC7\u8BB0\u5FC6"]})]}),v&&(0,e.jsx)("span",{className:"plm-dsh-check",children:"\u2713"})]},x.id)})}),(0,e.jsx)("div",{className:"plm-dsh-pop-divider"}),(0,e.jsx)("button",{type:"button",className:"plm-dsh-pop-footer-btn",onClick:()=>{m(),d("create")},children:"+ \u65B0\u5EFA\u8BB0\u5FC6 AI"}),(0,e.jsx)("button",{type:"button",className:"plm-dsh-pop-footer-btn",onClick:()=>{m(),d("list")},children:"\u7BA1\u7406\u6240\u6709\u8BB0\u5FC6 AI\u2026"})]}),document.body)}function Bt(){let[n,t]=(0,h.useState)(()=>ot()),[l,s]=(0,h.useState)(null),[d,m]=(0,h.useState)([]),[b,C]=(0,h.useState)("graph"),[x,v]=(0,h.useState)([]),[w,u]=(0,h.useState)({nodes:[],edges:[]}),[c,N]=(0,h.useState)(!0),[I,L]=(0,h.useState)({commits:[],heatmap:{cells:[]}}),[p,$]=(0,h.useState)([]),[R,y]=(0,h.useState)([]),[P,j]=(0,h.useState)([]),[V,S]=(0,h.useState)(""),[g,k]=(0,h.useState)(""),B=(0,h.useRef)(null),[T,se]=(0,h.useState)(!1),[Ne,ve]=(0,h.useState)(!1),[pe,me]=(0,h.useState)([]),[ne,he]=(0,h.useState)({paths:[],kind:"idle",at:0}),[le,Ae]=(0,h.useState)(""),[E,Y]=(0,h.useState)([]),[J,A]=(0,h.useState)([]),[fe,Te]=(0,h.useState)(null),[Se,Ce]=(0,h.useState)(!1),[f,O]=(0,h.useState)("drawer"),[X,oe]=(0,h.useState)(""),[ce,de]=(0,h.useState)(""),[be,Re]=(0,h.useState)(""),[ye,_e]=(0,h.useState)("preview"),[ue,Xe]=(0,h.useState)(""),[D,K]=(0,h.useState)(!1),[U,Fe]=(0,h.useState)(""),[Q,re]=(0,h.useState)(null),[G,Z]=(0,h.useState)(""),q=(0,h.useRef)(!1),[$e,Ie]=(0,h.useState)("list"),[Ge,Be]=(0,h.useState)("audit"),[Pe,en]=(0,h.useState)(null),[He,xe]=(0,h.useState)(null),[We,Ye]=(0,h.useState)([]),[Je,qe]=(0,h.useState)([]),[pn,r]=(0,h.useState)(""),[Le,kn]=(0,h.useState)("__default__"),[we,st]=(0,h.useState)(""),[Nn,On]=(0,h.useState)(""),[Hn,St]=(0,h.useState)({}),[_n,pt]=(0,h.useState)({available:!0,options:[],defaultSelection:null}),[Xn,dt]=(0,h.useState)([]),[gn,Pn]=(0,h.useState)(()=>new Set),[En,sn]=(0,h.useState)(""),[hn,In]=(0,h.useState)(""),[Ve,Gn]=(0,h.useState)(""),[Qe,qn]=(0,h.useState)(null),[Sn,vn]=(0,h.useState)(0),[nn,Un]=(0,h.useState)(!1),[mt,cn]=(0,h.useState)(""),[Tn,ct]=(0,h.useState)(""),[Vn,Yn]=(0,h.useState)(""),[Jn,ut]=(0,h.useState)(""),[Kn,Bn]=(0,h.useState)(""),[ft,dn]=(0,h.useState)(""),[De,ge]=(0,h.useState)(!1);(0,h.useEffect)(()=>{if(!g)return;let a=setTimeout(()=>k(""),4200);return()=>clearTimeout(a)},[g]),(0,h.useEffect)(()=>xt(()=>{let a=ot();a&&a!==n&&t(a)}),[n]);let ze=async(a=n)=>{S(""),N(!0);try{let ee=await F("status",{bodyId:a||void 0});if(s(ee),m(ee.bodies||[]),ee.empty||!ee.bodyId){v([]),u({nodes:[],edges:[]}),L({commits:[],heatmap:{cells:[]}}),$([]),y([]),j([]),Ye([]),qe([]),Ae(""),oe(""),de("");return}ee.bodyId!==n&&(t(ee.bodyId),$n(ee.bodyId));let[ie,Ke,tn,yn,on,ln,o,M]=await Promise.all([F("memory:list",{bodyId:ee.bodyId}),F("memory:graph",{bodyId:ee.bodyId}),F("memory:history",{bodyId:ee.bodyId,limit:80}),F("facts:list",{bodyId:ee.bodyId,status:"all",limit:150}),F("openLoops:list",{bodyId:ee.bodyId,status:"open",limit:10}).catch(()=>[]),F("dream:list",{bodyId:ee.bodyId}),F("curator:listFeedback",{bodyId:ee.bodyId}).catch(()=>[]),F("curator:listReports",{bodyId:ee.bodyId}).catch(()=>[])]);v(ie),u(Ke),L(tn),$(yn),y(on||[]),j(ln),Ye(o||[]),qe(M||[]);let z=le&&ie.some(_=>_.path===le&&_.isMarkdown);if(!z&&ie.length>0){let _=ie.find(te=>te.isMarkdown);_&&an(_.path,!1,ee.bodyId)}else z&&an(le,!1,ee.bodyId)}catch(W){S(W.message)}finally{N(!1)}};(0,h.useEffect)(()=>{Ae(""),Y([]),A([]),Te(null),Ce(!1),re(null),me([]),he({paths:[],kind:"idle",at:0}),ze(n)},[n]),(0,h.useEffect)(()=>{if(!n||b!=="graph")return;let a=!0,W=()=>{typeof document<"u"&&document.visibilityState==="hidden"||F("memory:activity",{bodyId:n}).then(ie=>{a&&ie&&he(ie)}).catch(()=>{})};W();let ee=setInterval(W,3500);return()=>{a=!1,clearInterval(ee)}},[n,b]);let zn=(0,h.useMemo)(()=>new Map((x||[]).map(a=>[a.path,a])),[x]);(0,h.useEffect)(()=>{if(!Se)return;let a=W=>{W.key==="Escape"&&Ce(!1)};return window.addEventListener("keydown",a),()=>window.removeEventListener("keydown",a)},[Se]);let an=async(a,W=!0,ee=n,ie={})=>{let Ke=String(a||""),tn=Ke.indexOf("#"),yn=tn>=0?Ke.slice(0,tn):Ke,on=ie.anchor??(tn>=0?Ke.slice(tn+1):""),ln=rt(yn);if(ln){ie.pushHistory&&le&&le!==ln&&Y(o=>[...o.slice(-19),le]),Ae(ln),ie.inPlace?(_e(ie.initialView||"preview"),Ce(!0)):W&&(Ce(!1),C("files"));try{let o=await F("memory:read",{bodyId:ee,path:ln,anchor:on||void 0});oe(o.raw),de(o.raw),A(Array.isArray(o.resolvedLinks)?o.resolvedLinks:[]),Te(on?{anchor:on,anchorLine:o.anchorLine||null}:null)}catch{ie.fromLink&&S(`\u672A\u627E\u5230\u76EE\u6807\u8BB0\u5FC6\u6587\u4EF6\uFF1A${ln}`)}}},Oe=(a,W={})=>b==="files"?an(a,!1,n,{pushHistory:!0,...W}):an(a,!1,n,{inPlace:!0,pushHistory:Se,...W}),Qn=async(a,W=null)=>{let ee=Se||b!=="files";try{let ie=await F("memory:resolveLink",{bodyId:n,fromPath:le,href:a});if(ie?.external)return;if(!ie?.exists||!ie?.target){S(`\u6B7B\u94FE / \u76EE\u6807\u8BB0\u5FC6\u6587\u4EF6\u4E0D\u5B58\u5728\uFF1A${ie?.target||W?.resolved||a}`);return}if(ie.target===le&&ie.anchor){Te({anchor:ie.anchor,anchorLine:ie.anchorLine||null});return}await an(ie.target,!ee,n,{inPlace:ee,pushHistory:!0,fromLink:!0,anchor:ie.anchor||""})}catch{let ie=W?.resolved;if(!ie||!W?.exists){S(`\u76EE\u6807\u8BB0\u5FC6\u6587\u4EF6\u4E0D\u5B58\u5728\uFF1A${ie||a}`);return}await an(ie,!ee,n,{inPlace:ee,pushHistory:!0,fromLink:!0,anchor:W?.anchor||""})}},An=()=>{qn(null),vn(0),Un(!1),cn("")},Ue=(a="list")=>{An(),sn(""),Ie(a),Z("bodies")},bn=P.filter(a=>a.status==="pending_review"),gt=l?.color||"#2563eb",Ct=!!(l?.empty||l&&d.length===0);return(0,e.jsxs)("div",{className:"plm-root",children:[Ct?(0,e.jsxs)("div",{className:"plm-empty-hero",children:[(0,e.jsx)("h2",{children:"\u8FD8\u6CA1\u6709\u8BB0\u5FC6 AI"}),(0,e.jsx)("p",{children:"\u6BCF\u4E2A\u8BB0\u5FC6 AI \u62E5\u6709\u72EC\u7ACB\u7684\u8BB0\u5FC6\u6587\u4EF6\u5939\u4E0E\u6F14\u5316\u5386\u53F2\u3002\u521B\u5EFA\u4E00\u4E2A\u65B0\u7684\u8BB0\u5FC6 AI\uFF0C\u6216\u76F4\u63A5\u63A5\u5165\u672C\u5730\u5DF2\u6709\u7684\u8BB0\u5FC6\u76EE\u5F55\u3002"}),(0,e.jsxs)("div",{style:{display:"flex",gap:10},children:[(0,e.jsx)("button",{className:"plm-btn plm-btn-primary",onClick:()=>Ue("create"),children:"\u521B\u5EFA\u7B2C\u4E00\u4E2A\u8BB0\u5FC6 AI"}),(0,e.jsx)("button",{className:"plm-btn plm-btn-subtle",onClick:()=>Ue("mount"),children:"\u63A5\u5165\u672C\u5730\u76EE\u5F55"})]})]}):(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("header",{className:"plm-page-header",children:(0,e.jsxs)("div",{className:"plm-page-top",children:[(0,e.jsxs)("div",{className:"plm-identity",children:[(0,e.jsxs)("button",{ref:B,type:"button",className:"plm-body-switcher",onClick:()=>se(a=>!a),title:"\u5207\u6362\u6216\u7BA1\u7406\u8BB0\u5FC6 AI",children:[(0,e.jsx)("span",{className:"plm-dsh-dot",style:{width:8,height:8,background:gt}}),(0,e.jsx)("h1",{className:"plm-page-title",children:l?.agentName||"\u9ED8\u8BA4\u8BB0\u5FC6\u52A9\u624B"}),(0,e.jsx)("svg",{className:"plm-switcher-caret",width:"13",height:"13",viewBox:"0 0 16 16",fill:"none",stroke:"currentColor",strokeWidth:"1.6",strokeLinecap:"round",strokeLinejoin:"round",children:(0,e.jsx)("path",{d:"M4.5 6.5L8 10l3.5-3.5"})})]}),(0,e.jsxs)("div",{className:"plm-page-meta",children:[(0,e.jsxs)("span",{children:[l?.filesCount||0," \u7BC7\u8BB0\u5FC6"]}),(0,e.jsx)("span",{children:"\xB7"}),(0,e.jsxs)("span",{children:[l?.factsStats?.active||0," \u6761\u4E8B\u5B9E"]})]})]}),(0,e.jsxs)("div",{className:"plm-page-actions",children:[(0,e.jsxs)("button",{type:"button",className:`plm-header-limit-chip ${l?.overLimitCount>0?"is-warn":""}`,onClick:()=>ve(a=>!a),title:"\u67E5\u770B\u5404\u8BB0\u5FC6\u6587\u4EF6\u5B57\u6570\u4E0A\u9650",children:[(0,e.jsx)("span",{children:"Memory limits"}),l?.overLimitCount>0&&(0,e.jsxs)("strong",{children:["(",l.overLimitCount,")"]})]}),(0,e.jsx)("nav",{className:"plm-seg-tabs","aria-label":"\u8BB0\u5FC6\u89C6\u56FE",children:[["graph","\u56FE\u8C31"],["files","\u6587\u4EF6"],["facts","\u4E8B\u5B9E"],["recall","\u641C\u7D22"]].map(([a,W])=>(0,e.jsx)("button",{type:"button",className:`plm-seg-tab ${b===a?"active":""}`,onClick:()=>C(a),children:W},a))}),(0,e.jsxs)("button",{type:"button",className:"plm-header-limit-chip",onClick:async()=>{Be("history"),Z("organize"),F("curator:listModels").then(pt).catch(()=>{}),F("import:listDshSessions",{bodyId:n}).then(a=>dt((a.sessions||[]).slice(0,12))).catch(()=>{}),F("memory:lint",{bodyId:n}).then(xe).catch(()=>{})},children:[(We.length>0||bn.length>0||Je.some(a=>a.status==="pending_review"))&&(0,e.jsx)("span",{className:"plm-badge-dot"}),(0,e.jsx)("span",{children:"\u6574\u7406"})]}),(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-primary plm-btn-sm",onClick:()=>Z("import"),children:"\u5BFC\u5165"})]})]})}),T&&(0,e.jsx)(xo,{anchorEl:B.current,bodies:d,activeBodyId:n,onSelect:a=>{t(a),$n(a)},onOpenManage:a=>Ue(a),onClose:()=>se(!1)}),Ne&&(0,e.jsxs)("div",{className:"plm-memory-limits-drawer",role:"dialog","aria-label":"Memory limits",children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10},children:[(0,e.jsx)("strong",{style:{fontSize:12,fontFamily:"var(--plm-mono)",letterSpacing:"0.06em"},children:"MEMORY LIMITS"}),(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>ve(!1),children:"\u5173\u95ED"})]}),(0,e.jsx)("div",{style:{display:"flex",flexDirection:"column",gap:8},children:x.filter(a=>a.limit).length===0?(0,e.jsx)("div",{style:{fontSize:12,color:"var(--plm-topo-ink-3)"},children:"\u5F53\u524D\u6682\u65E0\u5E26\u5B57\u6570\u4E0A\u9650\u7684\u6838\u5FC3\u8BB0\u5FC6\u5757\u3002"}):x.filter(a=>a.limit).sort((a,W)=>(W.limitUsageRatio||0)-(a.limitUsageRatio||0)).map(a=>(0,e.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:4},children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:8,fontSize:11.5,fontFamily:"var(--plm-mono)"},children:[(0,e.jsx)("button",{type:"button",style:{background:"none",border:0,padding:0,color:"var(--plm-topo-ink)",cursor:"pointer",textAlign:"left",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},onClick:()=>{ve(!1),Oe(a.path)},children:a.path}),(0,e.jsxs)("span",{style:{color:a.overLimit?"var(--plm-topo-alert)":"var(--plm-topo-ink-3)",flexShrink:0},children:[a.bodyChars??a.chars," / ",a.limit]})]}),(0,e.jsx)("div",{className:"plm-cap-bar",children:(0,e.jsx)("div",{className:`plm-cap-fill ${a.overLimit?"over":(a.limitUsageRatio||0)>=.85?"warn":""}`,style:{width:`${Math.min(100,Math.round((a.limitUsageRatio||0)*100))}%`}})})]},a.path))})]}),(0,e.jsxs)("main",{className:"plm-stage",style:{position:"relative"},children:[b==="graph"&&(0,e.jsxs)("div",{className:"plm-overview-grid","data-visualization-layout":"primary",children:[(0,e.jsx)(fo,{bodyId:n,graph:w,files:x,highlightedPaths:pe,externalFocusPath:Se?le:"",loadError:V,loading:c,onRetry:()=>ze(n),onOpenFile:a=>Oe(a)}),(0,e.jsx)(yo,{bodyId:n,history:I,fileMetaMap:zn,dreams:P,pendingAudits:Je.filter(a=>a.status==="pending_review"),feedbackList:We,overLimitFiles:x.filter(a=>a.overLimit),onRefresh:()=>ze(n),onOpenFile:a=>Oe(a),onCommitFilesChange:me,onRollbackFile:async(a,W)=>{let ee=await F("memory:rollbackFile",{bodyId:n,path:a,hash:W});k(`\u5DF2\u6062\u590D ${a} \u81F3\u7248\u672C ${ee.restoredFrom}`),await ze(n)},onApproveDream:async a=>{await F("dream:approve",{bodyId:n,runId:a}),k("\u5DF2\u6279\u51C6\u5E76\u5408\u5E76\u68A6\u5883\u6574\u7406\u53D8\u66F4"),await ze(n)},onRejectDream:async a=>{await F("dream:reject",{bodyId:n,runId:a}),k("\u5DF2\u9A73\u56DE\u5E76\u6E05\u7406\u8BE5\u68A6\u5883\u6C99\u7BB1"),await ze(n)},onRunDream:async()=>{await F("dream:run",{bodyId:n,forceLintOnly:!1,mergePolicy:"review"}),k("AI \u6DF1\u5EA6\u6574\u7406\u5B8C\u6210\uFF0C\u8BF7\u5BA1\u9605\u5F85\u786E\u8BA4\u53D8\u66F4"),await ze(n)},onApplyAudit:async(a,W)=>{await F("curator:applyAuditReport",{bodyId:n,reportId:a,selectedPaths:W}),k(`\u5DF2\u91C7\u7EB3 ${W.length} \u4EFD\u6587\u4EF6\u7684\u6839\u56E0\u677E\u7ED1\u65B9\u6848`),await ze(n)},onRejectAudit:async a=>{await F("curator:rejectAuditReport",{bodyId:n,reportId:a}),k("\u5DF2\u9A73\u56DE\u8BE5\u6839\u56E0\u8BCA\u65AD\u63D0\u6848"),await ze(n)},onAddFeedback:async(a,W)=>{await F("curator:addFeedback",{bodyId:n,issue:a,context:W}),k("\u5DF2\u8BB0\u5165\u8BB0\u5FC6\u77EB\u6B63\u89C4\u5219"),await ze(n)},onDeleteFeedback:async a=>{await F("curator:deleteFeedback",{bodyId:n,id:a}),k("\u5DF2\u79FB\u9664\u8BE5\u77EB\u6B63\u89C4\u5219"),await ze(n)},onOpenAuditModal:()=>{Be("audit"),Z("organize"),F("curator:listModels").then(pt).catch(()=>{}),F("import:listDshSessions",{bodyId:n}).then(a=>dt((a.sessions||[]).slice(0,12))).catch(()=>{})}})]}),b==="files"&&(0,e.jsxs)("div",{className:"plm-files-layout",children:[(0,e.jsxs)("div",{className:"plm-files-sidebar",children:[(0,e.jsxs)("div",{style:{display:"flex",gap:6},children:[(0,e.jsx)("input",{className:"plm-input",style:{padding:"7px 10px",fontSize:12.5},placeholder:"\u7B5B\u9009\u6587\u4EF6\u2026",value:be,onChange:a=>Re(a.target.value)}),(0,e.jsx)("button",{className:"plm-btn plm-btn-subtle",style:{padding:"0 11px",flexShrink:0},onClick:()=>K(a=>!a),title:"\u65B0\u5EFA\u8BB0\u5FC6\u6587\u4EF6",children:"+"})]}),D&&(0,e.jsxs)("form",{style:{display:"flex",gap:6},onSubmit:async a=>{a.preventDefault();let W=ue.trim().replace(/^\/+/,"");if(!W)return;W.endsWith(".md")||(W+=".md");let ee=W.split("/").pop().replace(/\.md$/,""),ie=`---
description: ${ee}
---

# ${ee}

`;ge(!0);try{await F("memory:write",{bodyId:n,path:W,content:ie,commitMessage:`memory: \u65B0\u5EFA ${W}`}),Xe(""),K(!1),_e("edit"),await ze(n),await an(W,!1,n)}finally{ge(!1)}},children:[(0,e.jsx)("input",{className:"plm-input",style:{padding:"6px 9px",fontSize:12.2},placeholder:"\u5982 reference/notes.md",value:ue,onChange:a=>Xe(a.target.value),autoFocus:!0}),(0,e.jsx)("button",{className:"plm-btn plm-btn-primary plm-btn-sm",type:"submit",disabled:De,children:"\u521B\u5EFA"})]}),(0,e.jsx)("div",{className:"plm-file-list",children:x.filter(a=>a.isMarkdown).filter(a=>!be.trim()||a.path.toLowerCase().includes(be.toLowerCase())||(a.description||"").toLowerCase().includes(be.toLowerCase())).map(a=>(0,e.jsxs)("button",{type:"button",className:`plm-file-row ${le===a.path?"active":""}`,onClick:()=>an(a.path,!1),children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:6},children:[(0,e.jsx)("span",{style:{fontFamily:"var(--plm-mono)",fontSize:12.2,fontWeight:le===a.path?600:400,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},children:a.path}),a.tier==="core"&&(0,e.jsx)("span",{className:"plm-pill plm-pill-info",children:"\u6838\u5FC3"})]}),a.description&&(0,e.jsx)("div",{style:{fontSize:11.5,color:"var(--plm-fg-3)",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",marginTop:2},children:a.description}),a.limit&&(0,e.jsxs)("div",{style:{marginTop:5},children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",fontSize:10.5,color:a.overLimit?"var(--plm-danger)":"var(--plm-fg-3)",fontVariantNumeric:"tabular-nums"},children:[(0,e.jsx)("span",{children:"\u5B57\u6570"}),(0,e.jsxs)("span",{children:[a.bodyChars??a.chars," / ",a.limit]})]}),(0,e.jsx)("div",{className:"plm-cap-bar",children:(0,e.jsx)("div",{className:`plm-cap-fill ${a.overLimit?"over":(a.limitUsageRatio||0)>=.85?"warn":""}`,style:{width:`${Math.min(100,Math.round((a.limitUsageRatio||0)*100))}%`}})})]})]},a.path))})]}),(0,e.jsxs)("div",{className:"plm-file-reader",children:[(0,e.jsxs)("div",{className:"plm-file-toolbar",children:[(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:8,minWidth:0},children:[E.length>0&&(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",title:`\u8FD4\u56DE ${E[E.length-1]}`,onClick:()=>{let a=E[E.length-1];Y(W=>W.slice(0,-1)),a&&an(a,!1)},children:"\u2190 \u8FD4\u56DE"}),(0,e.jsx)("span",{style:{fontFamily:"var(--plm-mono)",fontWeight:600,fontSize:13,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},children:le||"\u672A\u9009\u62E9\u6587\u4EF6"}),fe?.anchor&&(0,e.jsxs)("span",{className:"plm-src-badge is-import",title:"\u5DF2\u5B9A\u4F4D\u951A\u70B9",children:["#",fe.anchor,fe.anchorLine?` \xB7 L${fe.anchorLine}`:""]})]}),(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:6},children:[(0,e.jsx)("button",{className:`plm-btn plm-btn-sm ${ye==="preview"?"plm-btn-subtle":""}`,onClick:()=>_e("preview"),children:"\u9605\u8BFB"}),(0,e.jsx)("button",{className:`plm-btn plm-btn-sm ${ye==="edit"?"plm-btn-subtle":""}`,onClick:()=>_e("edit"),children:"\u7F16\u8F91"}),ye==="edit"&&(0,e.jsx)("button",{className:"plm-btn plm-btn-primary plm-btn-sm",disabled:X===ce||De,onClick:async()=>{ge(!0);try{await F("memory:write",{bodyId:n,path:le,content:X,commitMessage:`memory: \u66F4\u65B0 ${le}`}),de(X),k(`\u5DF2\u4FDD\u5B58 ${le}`),await ze(n)}finally{ge(!1)}},children:De?"\u4FDD\u5B58\u4E2D\u2026":"\u4FDD\u5B58"})]})]}),ye==="preview"?(0,e.jsx)(xa,{text:X,currentPath:le,fileMetaMap:zn,resolvedLinks:J,activeAnchor:fe,onNavigateLink:Qn}):(0,e.jsx)("textarea",{className:"plm-textarea plm-textarea-mono",style:{flex:1,borderRadius:0,padding:"18px 4px",resize:"none"},value:X,onChange:a=>oe(a.target.value)})]})]}),b==="facts"&&(0,e.jsxs)("div",{className:"plm-reading-col",children:[(0,e.jsxs)("div",{className:"plm-section-head",style:{paddingBottom:14,borderBottom:"1px solid var(--plm-hairline)",marginBottom:4},children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"plm-section-title",children:"\u5173\u952E\u4E8B\u5B9E\u4E0E\u65F6\u95F4\u6F14\u8FDB"}),(0,e.jsx)("div",{className:"plm-section-meta",style:{marginTop:2},children:"\u968F\u7740\u5BF9\u8BDD\u4E0E\u5BFC\u5165\u81EA\u52A8\u79EF\u7D2F\uFF0C\u65E7\u4E8B\u5B9E\u88AB\u65B0\u4E8B\u5B9E\u66F4\u65B0\u65F6\u4FDD\u7559\u5386\u53F2\u8109\u7EDC"})]}),(0,e.jsx)("button",{className:"plm-btn plm-btn-subtle plm-btn-sm",onClick:async()=>{await F("facts:extractHeuristic",{bodyId:n}),k("\u5DF2\u91CD\u65B0\u626B\u63CF\u5E76\u6574\u7406\u5173\u952E\u4E8B\u5B9E"),ze(n)},children:"\u4ECE\u73B0\u6709\u6587\u4EF6\u6574\u7406"})]}),R.length>0&&(0,e.jsxs)("div",{style:{marginBottom:18,paddingBottom:14,borderBottom:"1px solid var(--plm-hairline)"},children:[(0,e.jsxs)("div",{style:{fontSize:13,fontWeight:600,marginBottom:8,color:"var(--plm-fg-1)"},children:["\u8FD1\u671F\u672A\u5B8C\u6302\u5FF5\uFF08",R.length,"\uFF09"]}),(0,e.jsx)("div",{className:"plm-rule-list",children:R.map(a=>(0,e.jsxs)("div",{className:"plm-rule-item",style:{padding:"8px 0"},children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10},children:[(0,e.jsxs)("div",{style:{fontSize:13.5,fontWeight:500},children:[a.topic,a.tone?(0,e.jsxs)("span",{style:{color:"var(--plm-fg-3)",fontWeight:400},children:[" \xB7 ",a.tone]}):null]}),(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-subtle plm-btn-sm",onClick:async()=>{await F("openLoops:close",{bodyId:n,id:a.id,status:"closed"}),k(`\u5DF2\u95ED\u73AF\u6302\u5FF5\uFF1A${a.topic}`),ze(n)},children:"\u6807\u8BB0\u5DF2\u7ED3\u675F"})]}),(0,e.jsx)("div",{style:{fontSize:12.8,color:"var(--plm-fg-2)",lineHeight:1.6},children:a.context})]},a.id))})]}),l?.lastScribe?.deltaSummary&&(0,e.jsxs)("div",{style:{fontSize:12.2,color:"var(--plm-fg-3)",marginBottom:12},children:["\u6700\u8FD1\u6F5C\u610F\u8BC6\u6C89\u6DC0\uFF1A",l.lastScribe.deltaSummary]}),p.length===0?(0,e.jsx)("div",{style:{color:"var(--plm-fg-3)",padding:"56px 0",fontSize:13.5},children:"\u6682\u65E0\u5173\u952E\u4E8B\u5B9E\u3002\u5F00\u59CB\u5BF9\u8BDD\u6216\u5BFC\u5165\u804A\u5929\u8BB0\u5F55\u540E\uFF0C\u91CD\u8981\u4FE1\u606F\u4F1A\u81EA\u52A8\u6C89\u6DC0\u5728\u8FD9\u91CC\u3002"}):(0,e.jsx)("div",{className:"plm-rule-list",children:p.map(a=>(0,e.jsxs)("div",{className:"plm-rule-item",style:{opacity:a.status==="superseded"?.5:1},children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"baseline",gap:12,flexWrap:"wrap"},children:[(0,e.jsxs)("div",{style:{display:"flex",gap:8,alignItems:"center"},children:[(0,e.jsx)("span",{style:{fontSize:11.5,color:a.status==="active"?"var(--plm-success)":"var(--plm-fg-3)"},children:a.status==="active"?"\u25CF":"\u25CB"}),(0,e.jsx)("strong",{style:{fontSize:14},children:a.subject}),(0,e.jsx)("span",{style:{color:"var(--plm-fg-3)"},children:"\xB7"}),(0,e.jsx)("span",{style:{color:"var(--plm-fg-2)",fontSize:13.5},children:a.predicate})]}),(0,e.jsxs)("span",{style:{fontSize:11.5,color:"var(--plm-fg-3)",fontFamily:"var(--plm-mono)"},children:[a.valid_from||a.recorded_at?.slice(0,10),a.valid_to?` \u2192 ${a.valid_to}`:" \u2192 \u81F3\u4ECA"]})]}),(0,e.jsx)("div",{style:{fontSize:13.5,lineHeight:1.7,paddingLeft:18,textDecoration:a.status==="superseded"?"line-through":"none"},children:a.object}),(0,e.jsx)("div",{style:{fontSize:11.8,paddingLeft:18},children:(0,e.jsxs)("button",{type:"button",className:"plm-btn plm-btn-sm",style:{padding:"0 2px",color:"var(--plm-fg-3)",fontFamily:"var(--plm-mono)",fontSize:11.5},onClick:()=>Oe(String(a.source_path||"").split("#")[0]),children:["\u6765\u6E90\uFF1A",a.source_path]})})]},a.id))})]}),b==="recall"&&(0,e.jsxs)("div",{className:"plm-reading-col",style:{display:"flex",flexDirection:"column",gap:20},children:[(0,e.jsxs)("form",{style:{display:"flex",gap:10,flexShrink:0},onSubmit:async a=>{a.preventDefault(),U.trim()&&re(await F("memory:search",{bodyId:n,query:U,topK:8}))},children:[(0,e.jsx)("input",{className:"plm-input",placeholder:`\u641C\u7D22\u300C${l?.agentName||"\u5F53\u524D\u8BB0\u5FC6 AI"}\u300D\u8BB0\u5F97\u7684\u5185\u5BB9\u2026`,value:U,onChange:a=>Fe(a.target.value)}),(0,e.jsx)("button",{className:"plm-btn plm-btn-primary",type:"submit",children:"\u641C\u7D22"})]}),Q?(0,e.jsxs)("div",{children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",paddingBottom:12,borderBottom:"1px solid var(--plm-hairline)",fontSize:12.2,color:"var(--plm-fg-3)",fontVariantNumeric:"tabular-nums"},children:[(0,e.jsxs)("span",{children:["\u627E\u5230 ",Q.results?.length||0," \u6761\u76F8\u5173\u7247\u6BB5"]}),(0,e.jsxs)("span",{style:{fontFamily:"var(--plm-mono)"},children:[Q.debug?.elapsedMs," ms"]})]}),(0,e.jsx)("div",{className:"plm-rule-list",children:(Q.results||[]).map((a,W)=>(0,e.jsxs)("div",{className:"plm-rule-item",children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12},children:[(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap"},children:[(0,e.jsx)("span",{style:{fontFamily:"var(--plm-mono)",fontSize:11.5,color:"var(--plm-fg-3)"},children:String(W+1).padStart(2,"0")}),(0,e.jsx)("strong",{style:{fontFamily:"var(--plm-mono)",fontSize:12.8},children:a.path}),(0,e.jsxs)("span",{style:{fontSize:11.5,color:"var(--plm-fg-3)",fontFamily:"var(--plm-mono)"},children:["L",a.lineStart,"\u2013",a.lineEnd]}),(0,e.jsx)("span",{style:{fontSize:11.5,color:"var(--plm-fg-3)"},children:[a.ftsRank&&"\u5173\u952E\u8BCD",a.vecRank&&"\u8BED\u4E49",a.pprRank&&"\u5173\u8054"].filter(Boolean).join(" \xB7 ")})]}),(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>Oe(a.path),children:"\u67E5\u770B\u539F\u6587"})]}),(0,e.jsx)("div",{style:{fontSize:13.2,lineHeight:1.7,color:"var(--plm-fg-2)",whiteSpace:"pre-wrap",paddingLeft:26},children:a.snippet})]},W))})]}):(0,e.jsx)("div",{style:{color:"var(--plm-fg-3)",padding:"44px 0",fontSize:13.5},children:"\u8F93\u5165\u5173\u952E\u8BCD\u6216\u95EE\u9898\uFF0C\u68C0\u7D22\u5F53\u524D\u8BB0\u5FC6 AI \u8BB0\u5F97\u7684\u76F8\u5173\u7247\u6BB5\u3002"})]}),Se&&le&&(0,e.jsx)("div",{className:`plm-qv-overlay ${f==="modal"?"is-modal":""}`,onClick:a=>{f==="modal"&&a.target===a.currentTarget&&Ce(!1)},children:(0,e.jsxs)("div",{className:`plm-qv-panel ${f==="modal"?"is-modal":"is-drawer"}`,role:"dialog","aria-label":`\u9605\u8BFB ${le}`,onClick:a=>a.stopPropagation(),children:[(0,e.jsxs)("div",{className:"plm-qv-head",children:[(0,e.jsxs)("div",{className:"plm-qv-title-row",children:[E.length>0&&(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",title:`\u8FD4\u56DE ${E[E.length-1]}`,onClick:()=>{let a=E[E.length-1];Y(W=>W.slice(0,-1)),a&&an(a,!1,n,{inPlace:!0})},children:"\u2190 \u8FD4\u56DE"}),(0,e.jsx)("span",{className:"plm-qv-path",title:le,children:le}),fe?.anchor&&(0,e.jsxs)("span",{className:"plm-src-badge is-import",children:["#",fe.anchor,fe.anchorLine?` \xB7 L${fe.anchorLine}`:""]})]}),(0,e.jsxs)("div",{className:"plm-qv-actions",children:[(0,e.jsx)("button",{type:"button",className:`plm-btn plm-btn-sm ${ye==="preview"?"plm-btn-subtle":""}`,onClick:()=>_e("preview"),children:"\u9605\u8BFB"}),(0,e.jsx)("button",{type:"button",className:`plm-btn plm-btn-sm ${ye==="edit"?"plm-btn-subtle":""}`,onClick:()=>_e("edit"),children:"\u7F16\u8F91"}),ye==="edit"&&(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-primary plm-btn-sm",disabled:X===ce||De,onClick:async()=>{ge(!0);try{await F("memory:write",{bodyId:n,path:le,content:X,commitMessage:`memory: \u66F4\u65B0 ${le}`}),de(X),k(`\u5DF2\u4FDD\u5B58 ${le}`),await ze(n)}finally{ge(!1)}},children:De?"\u4FDD\u5B58\u4E2D\u2026":"\u4FDD\u5B58"}),(0,e.jsx)("button",{type:"button",className:"plm-diff-act-btn",title:f==="modal"?"\u5207\u56DE\u53F3\u4FA7\u62BD\u5C49\uFF08\u4E0E\u56FE\u8C31\u5E76\u6392\uFF09":"\u653E\u5927\u4E3A\u5C45\u4E2D\u5BBD\u5E45\u5F39\u7A97","aria-label":f==="modal"?"\u5207\u56DE\u53F3\u4FA7\u62BD\u5C49":"\u653E\u5927\u4E3A\u5C45\u4E2D\u5F39\u7A97",onClick:()=>O(a=>a==="modal"?"drawer":"modal"),children:f==="modal"?(0,e.jsxs)("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,e.jsx)("rect",{x:"3",y:"3",width:"18",height:"18",rx:"2"}),(0,e.jsx)("line",{x1:"12",y1:"3",x2:"12",y2:"21"})]}):(0,e.jsxs)("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,e.jsx)("polyline",{points:"15 3 21 3 21 9"}),(0,e.jsx)("polyline",{points:"9 21 3 21 3 15"}),(0,e.jsx)("line",{x1:"21",y1:"3",x2:"14",y2:"10"}),(0,e.jsx)("line",{x1:"3",y1:"21",x2:"10",y2:"14"})]})}),(0,e.jsx)("button",{type:"button",className:"plm-diff-act-btn",title:"\u5728\u5B8C\u6574\u6587\u4EF6\u9875\u6253\u5F00","aria-label":"\u5728\u5B8C\u6574\u6587\u4EF6\u9875\u6253\u5F00",onClick:()=>{Ce(!1),C("files")},children:(0,e.jsxs)("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,e.jsx)("path",{d:"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"}),(0,e.jsx)("polyline",{points:"15 3 21 3 21 9"}),(0,e.jsx)("line",{x1:"10",y1:"14",x2:"21",y2:"3"})]})}),(0,e.jsx)("button",{type:"button",className:"plm-diff-act-btn",title:"\u5173\u95ED (Esc)","aria-label":"\u5173\u95ED\u9605\u8BFB\u7A97\u53E3",onClick:()=>Ce(!1),children:"\u2715"})]})]}),(0,e.jsx)("div",{className:"plm-qv-body",children:ye==="preview"?(0,e.jsx)(xa,{text:X,currentPath:le,fileMetaMap:zn,resolvedLinks:J,activeAnchor:fe,onNavigateLink:Qn}):(0,e.jsx)("textarea",{className:"plm-qv-editor",value:X,onChange:a=>oe(a.target.value)})})]})})]})]}),(g||V)&&(0,e.jsxs)("div",{className:`plm-toast ${V?"is-error":""}`,role:"status",children:[(0,e.jsx)("span",{style:{flex:1},children:V||g}),(0,e.jsx)("button",{type:"button",className:"plm-toast-close",onClick:()=>{k(""),S("")},children:"\u2715"})]}),G==="import"&&(0,e.jsx)(kt,{initialBodyId:n,onClose:()=>Z(""),onCompleted:()=>ze(n)}),(G==="organize"||G==="bodies")&&(0,e.jsx)("div",{className:"plm-modal-backdrop",onMouseDown:a=>{q.current=a.target===a.currentTarget},onClick:a=>{q.current&&a.target===a.currentTarget&&Z(""),q.current=!1},children:(0,e.jsxs)("div",{className:`plm-modal plm-org-modal ${G==="organize"?"plm-modal-wide":""}`,onMouseDown:a=>a.stopPropagation(),onClick:a=>a.stopPropagation(),onKeyDown:a=>a.stopPropagation(),children:[(0,e.jsxs)("div",{className:"plm-modal-head",children:[(0,e.jsxs)("div",{className:"plm-modal-head-row",children:[(0,e.jsx)("span",{className:"plm-modal-title",children:G==="organize"?"\u6574\u7406\u8BB0\u5FC6":"\u7BA1\u7406\u8BB0\u5FC6 AI"}),(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>Z(""),children:"\u5173\u95ED"})]}),G==="organize"&&(0,e.jsx)("div",{className:"plm-tabs",children:[["history",`\u6574\u7406${bn.length>0?` (${bn.length})`:""}`],["audit",`\u4EBA\u8BBE\u4FEE\u590D${Je.some(a=>a.status==="pending_review")?" \xB7 \u5F85\u5BA1":We.length>0?` (${We.length})`:""}`],["lint","\u7EF4\u62A4"]].map(([a,W])=>(0,e.jsx)("button",{className:`plm-tab ${Ge===a?"active":""}`,onClick:()=>Be(a),children:W},a))}),G==="bodies"&&(0,e.jsx)("div",{className:"plm-tabs",children:[["list",`\u5DF2\u6709 AI (${d.length})`],["create","\u65B0\u5EFA AI"],["mount","\u63A5\u5165\u672C\u5730\u76EE\u5F55"]].map(([a,W])=>(0,e.jsx)("button",{className:`plm-tab ${$e===a?"active":""}`,onClick:()=>{An(),sn(""),Ie(a)},children:W},a))})]}),(0,e.jsxs)("div",{className:"plm-modal-body",children:[G==="organize"&&V&&(0,e.jsxs)("div",{style:{padding:"10px 12px",borderRadius:8,background:"rgba(220, 38, 38, 0.08)",border:"1px solid rgba(220, 38, 38, 0.28)",color:"var(--plm-danger)",fontSize:12.5,lineHeight:1.6,display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:8},children:[(0,e.jsx)("span",{style:{flex:1},children:V}),(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>S(""),children:"\u5173\u95ED"})]}),G==="organize"&&!V&&g&&(0,e.jsxs)("div",{style:{padding:"10px 12px",borderRadius:8,background:"var(--plm-surface)",border:"1px solid var(--plm-hairline)",color:"var(--plm-fg-1)",fontSize:12.5,lineHeight:1.6,display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:8},children:[(0,e.jsx)("span",{style:{flex:1},children:g}),(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>k(""),children:"\u5173\u95ED"})]}),G==="organize"&&Ge==="audit"&&(0,e.jsxs)(e.Fragment,{children:[(0,e.jsxs)("div",{className:"plm-org-card",children:[(0,e.jsx)("div",{className:"plm-imp-h2",children:"\u4EBA\u8BBE\u4FEE\u590D"}),(0,e.jsxs)("div",{className:"plm-view-meta",children:["\u6838\u5BF9\u539F\u53E5\u540E\u81EA\u52A8\u4FEE\u590D\uFF0C\u652F\u6301\u64A4\u9500\u3002\u672A\u786E\u8BA4\u7684\u6539\u52A8\u7559\u5F85\u5BA1\u6838\u3002",l?.settings?.personaAuditThreshold?`\u7D2F\u8BA1 ${l.settings.personaAuditThreshold} \u6761\u53CD\u9988\u81EA\u52A8\u8FD0\u884C\u3002`:"\u5F53\u524D\u4EC5\u624B\u52A8\u8FD0\u884C\u3002"]}),(0,e.jsxs)("label",{className:"plm-field",children:[(0,e.jsx)("span",{className:"plm-field-label",children:"\u95EE\u9898\u63CF\u8FF0\uFF08\u53EF\u9009\uFF09"}),(0,e.jsx)("textarea",{className:"plm-textarea",rows:3,placeholder:"\u7559\u7A7A\u81EA\u52A8\u6392\u67E5\uFF0C\u6216\u63CF\u8FF0\u5177\u4F53\u95EE\u9898",value:pn,onChange:a=>r(a.target.value)})]}),We.length>0&&(0,e.jsxs)("details",{style:{fontSize:12.5,color:"var(--plm-fg-2)"},children:[(0,e.jsxs)("summary",{style:{cursor:"pointer",fontWeight:500},children:["\u5F85\u5904\u7406\u53CD\u9988 \xB7 ",We.length]}),(0,e.jsx)("div",{className:"plm-rule-list",style:{marginTop:8},children:We.map(a=>(0,e.jsxs)("div",{className:"plm-rule-item",style:{flexDirection:"row",justifyContent:"space-between",alignItems:"flex-start",padding:"8px 0",gap:10},children:[(0,e.jsxs)("div",{className:"plm-view-body",style:{flex:1},children:[(0,e.jsx)("div",{children:a.issue}),a.context&&(0,e.jsxs)("div",{className:"plm-view-meta",style:{marginTop:2},children:["\u8BED\u5883\uFF1A",a.context]}),a.evidenceSnapshot?.turns?.length>0&&(0,e.jsxs)("details",{className:"plm-view-meta",style:{marginTop:4},children:[(0,e.jsxs)("summary",{style:{cursor:"pointer"},children:["\u6848\u53D1\u73B0\u573A\u8BC1\u636E\uFF08",a.evidenceSnapshot.turns.length," \u6761\u539F\u8BDD",a.evidenceSnapshot.recalledPaths?.length?` \xB7 \u53EC\u56DE ${a.evidenceSnapshot.recalledPaths.length} \u4EFD\u8BB0\u5FC6`:"","\uFF09"]}),(0,e.jsxs)("div",{style:{marginTop:4,padding:"6px 8px",borderRadius:6,background:"var(--plm-bg)",display:"flex",flexDirection:"column",gap:3},children:[a.evidenceSnapshot.turns.map((W,ee)=>(0,e.jsxs)("div",{style:{fontSize:11.5,lineHeight:1.5},children:[(0,e.jsxs)("strong",{children:[W.role==="user"?"\u7528\u6237":"AI","\uFF1A"]}),W.text]},ee)),a.evidenceSnapshot.recalledPaths?.length>0&&(0,e.jsxs)("div",{style:{fontSize:11,fontFamily:"var(--plm-mono)",marginTop:2},children:["\u53EC\u56DE\uFF1A",a.evidenceSnapshot.recalledPaths.join(", ")]})]})]})]}),(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:async()=>{await F("curator:deleteFeedback",{bodyId:n,id:a.id}),ze(n)},children:"\u79FB\u9664"})]},a.id))})]}),(0,e.jsxs)("details",{className:"plm-org-fold",children:[(0,e.jsx)("summary",{children:"\u4FEE\u590D\u8BBE\u7F6E\u4E0E\u53C2\u8003\u5BF9\u8BDD"}),(0,e.jsxs)("div",{className:"plm-org-options",children:[(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:10,fontSize:12.5,color:"var(--plm-fg-2)"},children:[(0,e.jsx)("span",{children:"\u7D2F\u8BA1\u53CD\u9988\u540E\u81EA\u52A8\u4FEE\u590D \xB7 0 \u5173\u95ED"}),(0,e.jsx)("input",{type:"number",min:0,max:20,className:"plm-input",style:{width:72,padding:"4px 8px",textAlign:"center"},defaultValue:l?.settings?.personaAuditThreshold??3,onBlur:async a=>{let W=Math.max(0,Math.min(20,Math.floor(Number(a.target.value)||0)));if(W!==(l?.settings?.personaAuditThreshold??3))try{await F("settings:update",{personaAuditThreshold:W}),k(W>0?`\u5DF2\u8BBE\u7F6E\u6512\u6EE1 ${W} \u6761\u53CD\u9988\u81EA\u52A8\u4FEE\u590D`:"\u5DF2\u5173\u95ED\u81EA\u52A8\u6839\u56E0\u8BCA\u65AD\uFF0C\u4EC5\u4FDD\u7559\u624B\u52A8\u89E6\u53D1"),await ze(n)}catch(ee){S(ee.message)}}},`threshold-${l?.settings?.personaAuditThreshold??3}`)]}),Xn.length>0&&(0,e.jsxs)("details",{style:{fontSize:12.5,color:"var(--plm-fg-2)"},children:[(0,e.jsxs)("summary",{style:{cursor:"pointer"},children:["\u9644\u52A0\u6700\u8FD1\u5BF9\u8BDD\u4F9B\u5BF9\u7167\u5206\u6790\uFF08\u5DF2\u9009 ",gn.size," \u6761\uFF0C\u6700\u591A 3 \u6761\uFF09"]}),(0,e.jsx)("div",{style:{marginTop:10,display:"flex",flexDirection:"column",gap:4,maxHeight:150,overflowY:"auto"},children:Xn.map(a=>{let W=gn.has(a.id);return(0,e.jsxs)("label",{style:{display:"flex",alignItems:"center",gap:8,padding:"4px 6px",cursor:"pointer"},children:[(0,e.jsx)("input",{type:"checkbox",checked:W,disabled:!W&&gn.size>=3,onChange:()=>{Pn(ee=>{let ie=new Set(ee);return ie.has(a.id)?ie.delete(a.id):ie.size<3&&ie.add(a.id),ie})}}),(0,e.jsx)("span",{style:{overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},children:a.title})]},a.id)})})]}),(0,e.jsxs)("label",{style:{display:"inline-flex",alignItems:"center",gap:8,fontSize:12.5,color:"var(--plm-fg-2)"},children:[(0,e.jsx)("span",{children:"\u5DE5\u4F5C\u6A21\u578B"}),(0,e.jsxs)("select",{className:"plm-select",style:{width:"auto",padding:"6px 10px"},value:Le,onChange:a=>kn(a.target.value),children:[(0,e.jsx)("option",{value:"__default__",children:_n.defaultSelection?`\u9ED8\u8BA4\uFF08${_n.defaultSelection.model}\uFF09`:"\u5F53\u524D\u9ED8\u8BA4\u6A21\u578B"}),(_n.options||[]).filter(a=>!a.isDefault).map(a=>(0,e.jsx)("option",{value:`${a.provider}::${a.model}`,children:a.label},`${a.provider}::${a.model}`))]})]})]})]}),(0,e.jsx)("button",{className:"plm-btn plm-btn-primary",disabled:De,onClick:async()=>{ge(!0),S("");try{let a=null;if(Le!=="__default__"){let[ee,ie]=Le.split("::");ee&&ie&&(a={provider:ee,model:ie})}let W=await F("curator:runAudit",{bodyId:n,userNote:pn,dshSessionIds:[...gn],modelOverride:a,applyMode:"repair"});r(""),Pn(new Set),k((W.pagination?`\u5DF2\u68C0\u67E5 ${W.pagination.pages} \u9875\uFF0C`:"")+`\u5DF2\u4FEE\u590D ${W.repairs?.length||0} \u4EFD\u6587\u4EF6\uFF0C${W.proposedUpdates?.length||0} \u4EFD\u5F85\u5BA1\u6838`),await ze(n)}catch(a){S(a.message)}finally{ge(!1)}},children:De?"\u6B63\u5728\u8BCA\u65AD\u5E76\u4FEE\u590D\u2026":"\u81EA\u52A8\u8BCA\u65AD\u5E76\u4FEE\u590D"})]}),Je.length>0&&(0,e.jsxs)("div",{style:{borderTop:"1px solid var(--plm-hairline)",paddingTop:16},children:[(0,e.jsx)("div",{className:"plm-field-label",style:{marginBottom:8},children:"\u6700\u8FD1\u4FEE\u590D"}),(0,e.jsx)("div",{className:"plm-rule-list",children:Je.slice(0,6).map(a=>{let W=a.status==="pending_review",ee=a.undoneAt?"\u81EA\u52A8\u4FEE\u590D\u5DF2\u64A4\u9500":W?"\u5F85\u5BA1\u9605":a.status==="applied"?"\u5DF2\u4FEE\u590D":a.status==="rejected"?"\u5DF2\u9A73\u56DE":a.status==="no_changes"?"\u672A\u751F\u6210\u4FEE\u6539":"\u5DF2\u5E94\u7528",ie=o=>o==="delete"||o==="remove"?"\u79FB\u9664":o==="soften"?"\u8F6F\u5316":o==="reframe"?"\u91CD\u5851":o==="demote"?"\u4E0B\u6C89":o==="create"?"\u65B0\u5EFA":"\u91CD\u7EC4",Ke=o=>o==="create"?"\u65B0\u5EFA":o==="patch"?"\u7CBE\u51C6\u5C40\u90E8\u4FEE\u8BA2":"\u6574\u4F53\u91CD\u6784",tn=new Set(Hn[a.id]||[]),yn=(a.proposedUpdates||[]).map(o=>o.path),on=yn.filter(o=>!tn.has(o)),ln=o=>({rigid_rule:"\u50F5\u786C\u6307\u4EE4",rule_conflict:"\u89C4\u5219\u51B2\u7A81",stale_label:"\u8FC7\u65F6\u6807\u7B7E",example_bias:"\u793A\u4F8B\u504F\u7F6E",prompt_interaction:"\u6846\u67B6\u53E0\u52A0"})[o]||"";return(0,e.jsxs)("details",{className:"plm-org-fold",open:W||void 0,children:[(0,e.jsxs)("summary",{children:[(0,e.jsx)("span",{className:"plm-pill",children:ee})," ",a.repairs?.length>0?`\u81EA\u52A8\u4FEE\u590D ${a.repairs.length} \u4EFD\u6587\u4EF6`:a.summary?.slice(0,42),(0,e.jsx)("small",{children:a.createdAt?.slice(0,10)})]}),(0,e.jsxs)("div",{className:"plm-org-options",children:[(0,e.jsx)("div",{children:a.summary}),a.repairs?.map(o=>(0,e.jsxs)("div",{className:"plm-org-change",children:[(0,e.jsx)("strong",{children:o.path}),o.edits.map((M,z)=>(0,e.jsxs)("div",{children:[(0,e.jsx)("del",{children:M.oldString}),(0,e.jsx)("ins",{children:M.newString||"\u5DF2\u79FB\u9664"})]},z))]},o.path)),a.repairId&&!a.undoneAt&&(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",disabled:De,onClick:async()=>{ge(!0);try{await F("curator:undoRepair",{bodyId:n,reportId:a.id}),k("\u5DF2\u6062\u590D\u81EA\u52A8\u4FEE\u590D\u524D\u7684\u6587\u4EF6"),await ze(n)}catch(o){S(o.message)}finally{ge(!1)}},children:"\u64A4\u9500\u672C\u6B21\u81EA\u52A8\u4FEE\u590D"}),a.guardrail&&!a.guardrail.passed&&(0,e.jsxs)("div",{style:{fontSize:12,color:"var(--plm-danger)",padding:"6px 10px",borderRadius:6,background:"var(--plm-surface)"},children:["\u53CD\u7981\u4EE4\u5B88\u536B\u63D0\u793A\uFF1A",a.guardrail.warnings.join("\uFF1B")]}),(0,e.jsxs)("details",{children:[(0,e.jsxs)("summary",{children:["\u6392\u67E5\u8303\u56F4 \xB7 ",(a.inspectedFiles||[]).length," \u4EFD\u6587\u6863"]}),(a.inspectedFiles||[]).join("\u3001")]}),a.diagnostic&&(0,e.jsx)("p",{children:a.diagnostic}),(a.rootCauses||[]).map((o,M)=>(0,e.jsxs)("div",{style:{fontSize:12.5,color:"var(--plm-fg-2)",padding:"6px 10px",borderRadius:8,background:"var(--plm-surface)"},children:[(0,e.jsxs)("span",{style:{fontFamily:"var(--plm-mono)",fontSize:11.5,color:"var(--plm-fg-3)"},children:[o.file,o.lineRange?` (${o.lineRange})`:""]})," ",o.verified&&(0,e.jsx)("span",{className:"plm-pill",style:{fontSize:10.5,marginRight:4},children:"\u539F\u6587\u5DF2\u6838\u9A8C"}),ln(o.causeCategory)&&(0,e.jsx)("span",{className:"plm-pill",style:{fontSize:10.5,marginRight:4},children:ln(o.causeCategory)}),(o.exactQuote||o.quote)&&(0,e.jsxs)("span",{children:["\u300C",o.exactQuote||o.quote,"\u300D\u2014 "]}),(0,e.jsx)("span",{children:o.causalChain||o.reason}),o.verified&&!a.repairs?.some(z=>z.path===o.file)&&(W||a.status==="no_changes")&&a.trigger!=="manual_quote"&&(0,e.jsxs)("details",{children:[(0,e.jsx)("summary",{children:"\u624B\u52A8\u4FEE\u590D\u8FD9\u53E5\u539F\u6587"}),(0,e.jsxs)("form",{onSubmit:async z=>{z.preventDefault();let _=new FormData(z.currentTarget).get("replacement");ge(!0);try{await F("curator:repairQuote",{bodyId:n,reportId:a.id,causeIndex:M,replacement:_}),k("\u5DF2\u751F\u6210\u72EC\u7ACB\u7684\u5355\u53E5\u4FEE\u590D\u63D0\u6848\u3002\u6838\u5BF9\u5DEE\u5F02\u540E\u91C7\u7EB3\uFF0C\u540C\u4E00\u6587\u4EF6\u7684\u65E7\u63D0\u6848\u5C06\u5931\u6548\u3002"),await ze(n)}catch(te){S(te.message)}finally{ge(!1)}},children:[(0,e.jsx)("textarea",{className:"plm-input",name:"replacement",required:!0,maxLength:4e3,defaultValue:o.exactQuote,rows:4}),(0,e.jsx)("button",{disabled:De,className:"plm-btn plm-btn-sm",children:"\u9884\u89C8\u5355\u53E5\u4FEE\u590D"})]})]})]},M)),(a.changes||[]).length>0&&(0,e.jsx)("div",{style:{display:"flex",gap:6,flexWrap:"wrap",marginTop:2},children:a.changes.map((o,M)=>(0,e.jsxs)("span",{className:"plm-pill",children:[ie(o.type)," \xB7 ",o.file,"\uFF1A",o.explanation]},M))}),W&&(a.proposedUpdates||[]).length>0&&(0,e.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:6,marginTop:4},children:[a.inspectedExtraFiles?.length>0&&(0,e.jsxs)("div",{style:{fontSize:11.5,color:"var(--plm-fg-3)"},children:["\u672C\u6B21\u5BA1\u8BA1\u989D\u5916\u8DE8\u6587\u4EF6\u53D6\u8BC1\uFF1A",a.inspectedExtraFiles.join("\u3001")]}),a.proposedUpdates.map((o,M)=>{let z=!tn.has(o.path);return(0,e.jsxs)("details",{open:M===0,style:{fontSize:12,background:"var(--plm-surface)",padding:"8px 10px",borderRadius:8,opacity:z?1:.55},children:[(0,e.jsxs)("summary",{style:{cursor:"pointer",display:"flex",alignItems:"center",gap:6,flexWrap:"wrap"},children:[(0,e.jsx)("input",{type:"checkbox",checked:z,onClick:_=>_.stopPropagation(),onChange:()=>{St(_=>{let te=new Set(_[a.id]||[]);return te.has(o.path)?te.delete(o.path):te.add(o.path),{..._,[a.id]:[...te]}})}}),o.fileRole&&(0,e.jsx)("span",{className:"plm-pill",style:{fontSize:10.5},children:o.fileRole}),(0,e.jsx)("span",{className:"plm-pill",style:{fontSize:10.5},children:Ke(o.action)}),(0,e.jsx)("span",{style:{fontFamily:"var(--plm-mono)",fontWeight:600},children:o.path}),(0,e.jsxs)("span",{style:{color:"var(--plm-fg-3)"},children:["\uFF08",o.charDelta>=0?`+${o.charDelta}`:o.charDelta," \u5B57\u7B26 \xB7 \u5220 ",o.removedLines?.length||0," / \u589E ",o.addedLines?.length||0," \u884C\uFF09"]})]}),o.reason&&(0,e.jsxs)("div",{style:{marginTop:6,fontSize:12,color:"var(--plm-fg-2)"},children:["\u539F\u56E0\uFF1A",o.reason]}),(0,e.jsxs)("div",{style:{marginTop:6,display:"flex",flexDirection:"column",gap:2,fontFamily:"var(--plm-mono)",fontSize:11.5},children:[(o.removedLines||[]).slice(0,12).map((_,te)=>(0,e.jsxs)("div",{style:{color:"#dc2626"},children:["- ",_]},`r-${te}`)),(o.addedLines||[]).slice(0,12).map((_,te)=>(0,e.jsxs)("div",{style:{color:"#15803d"},children:["+ ",_]},`a-${te}`))]})]},M)}),(0,e.jsxs)("div",{style:{display:"flex",gap:8,justifyContent:"flex-end",marginTop:4},children:[(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",disabled:De,onClick:async()=>{ge(!0);try{await F("curator:rejectAuditReport",{bodyId:n,reportId:a.id}),k("\u5DF2\u9A73\u56DE\u8BE5\u6839\u56E0\u8BCA\u65AD\u63D0\u6848"),await ze(n)}catch(o){S(o.message)}finally{ge(!1)}},children:"\u9A73\u56DE"}),(0,e.jsxs)("button",{className:"plm-btn plm-btn-primary plm-btn-sm",disabled:De||on.length===0,onClick:async()=>{ge(!0);try{await F("curator:applyAuditReport",{bodyId:n,reportId:a.id,selectedPaths:on}),k(`\u5DF2\u5199\u5165\u5E76\u6838\u9A8C ${on.length} \u4EFD\u6587\u4EF6\uFF0C\u4E0B\u8F6E\u5BF9\u8BDD\u5237\u65B0\u8BB0\u5FC6`),await ze(n)}catch(o){S(o.message)}finally{ge(!1)}},children:["\u91C7\u7EB3\u6240\u9009\uFF08",on.length,"/",yn.length,"\uFF09"]})]})]})]})]},a.id)})})]})]}),G==="organize"&&Ge==="lint"&&(0,e.jsxs)(e.Fragment,{children:[(0,e.jsxs)("div",{className:"plm-org-card",children:[(0,e.jsx)("div",{className:"plm-imp-h2",children:"\u6309\u4E3B\u9898\u6574\u7406\u8BB0\u5FC6"}),(0,e.jsx)("p",{children:"\u6BCF\u6279\u6700\u591A 20 \u4EFD\uFF0C\u4F18\u5148\u5408\u5E76\u788E\u7247\u3002\u4FDD\u7559\u539F\u6587\uFF0C\u786E\u8BA4\u540E\u5199\u5165\u3002"}),(0,e.jsx)("button",{className:"plm-btn plm-btn-primary",disabled:De,onClick:async()=>{ge(!0),S("");try{let a=Pe?.bodyId===n?Pe.next:0,W=await F("curator:organize",{bodyId:n,offset:a});en({...W,bodyId:n})}catch(a){S(a.message)}finally{ge(!1)}},children:Pe?.bodyId===n&&Pe?.next?"\u8DF3\u8FC7\u672C\u6279\uFF0C\u9884\u89C8\u4E0B\u4E00\u6279":"\u751F\u6210\u6574\u7406\u9884\u89C8"}),Pe&&Pe.bodyId===n&&(0,e.jsxs)(e.Fragment,{children:[(0,e.jsxs)("p",{children:["\u672C\u6279\u68C0\u67E5 ",Pe.scanned," \u4EFD\uFF0C\u7B26\u5408\u6761\u4EF6\u5171 ",Pe.total," \u4EFD\u3002",Pe.changes.length?"\u8BF7\u6838\u5BF9\u4E0B\u5217\u66F4\u6539":"\u672C\u6279\u65E0\u9700\u8C03\u6574"]}),Pe.changes.map(a=>(0,e.jsxs)("details",{children:[(0,e.jsxs)("summary",{children:[a.path," \xB7 ",a.redirect?"\u5408\u5E76\u540E\u79FB\u9664\uFF0C\u94FE\u63A5\u8F6C\u5411 "+a.redirect:"\u66F4\u65B0"]}),(0,e.jsxs)("pre",{style:{whiteSpace:"pre-wrap"},children:["\u539F\u6587",`
`,a.before]}),a.after&&(0,e.jsxs)("pre",{style:{whiteSpace:"pre-wrap"},children:["\u6574\u7406\u540E",`
`,a.after]})]},a.path)),!!Pe.changes.length&&(0,e.jsxs)("button",{className:"plm-btn",disabled:De,onClick:async()=>{ge(!0),S("");try{await F("curator:applyOrganization",{bodyId:n,id:Pe.id}),en(null),k("\u8BB0\u5FC6\u5DF2\u6574\u7406\u5E76\u5907\u4EFD"),xe(await F("memory:lint",{bodyId:n})),await ze(n)}catch(a){S(a.message)}finally{ge(!1)}},children:["\u786E\u8BA4\u5E94\u7528\u672C\u6279 ",Pe.changes.length," \u9879\u66F4\u6539"]}),(0,e.jsx)("button",{className:"plm-btn",disabled:De,onClick:()=>en(null),children:"\u53D6\u6D88\u9884\u89C8"})]})]}),He?(0,e.jsxs)("div",{className:"plm-org-card",children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12},children:[(0,e.jsxs)("div",{children:[(0,e.jsxs)("div",{className:"plm-imp-h2",children:["\u8BB0\u5FC6\u5E93\u5065\u5EB7\u8BC4\u5206\uFF1A",He.score," / 100"]}),(0,e.jsx)("div",{className:"plm-view-meta",style:{marginTop:2},children:He.issues.length===0?"\u5168\u90E8\u8BB0\u5FC6\u6587\u4EF6\u7ED3\u6784\u4E0E\u94FE\u63A5\u89C4\u8303\u826F\u597D":`\u68C0\u6D4B\u5230 ${He.issues.length} \u9879\u53EF\u4F18\u5316\u9879`})]}),(0,e.jsxs)("div",{style:{display:"flex",gap:8},children:[(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",disabled:De,onClick:async()=>{xe(await F("memory:lint",{bodyId:n}))},children:"\u91CD\u65B0\u68C0\u67E5"}),He.issues.some(a=>a.fixable)&&(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-primary plm-btn-sm",disabled:De,onClick:async()=>{let a=await F("memory:autoFixLint",{bodyId:n});xe(a.after),k("\u5DF2\u81EA\u52A8\u4FEE\u590D\u683C\u5F0F\u95EE\u9898"),ze(n)},children:"\u4E00\u952E\u81EA\u52A8\u4FEE\u590D"})]})]}),(0,e.jsx)("div",{className:"plm-health-bar",children:(0,e.jsx)("div",{className:`plm-health-fill ${He.score<60?"is-danger":He.score<85?"is-warn":""}`,style:{width:`${Math.max(4,Math.min(100,He.score))}%`}})}),He.issues.length>0&&(0,e.jsx)("div",{className:"plm-rule-list",children:He.issues.map(a=>(0,e.jsxs)("div",{className:"plm-rule-item",style:{fontSize:13,padding:"9px 0",flexDirection:"row",justifyContent:"space-between",alignItems:"center",gap:10},children:[(0,e.jsx)("span",{className:"plm-view-body",children:a.message}),(0,e.jsxs)("div",{style:{display:"inline-flex",alignItems:"center",gap:6,flexShrink:0},children:[a.path&&(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>{Z(""),Oe(a.path)},children:"\u67E5\u770B"}),(0,e.jsx)("span",{className:"plm-pill",style:{fontSize:11},children:a.fixable?"\u53EF\u81EA\u52A8\u4FEE\u590D":"\u9700\u624B\u52A8\u5904\u7406"})]})]},a.id))})]}):(0,e.jsx)("div",{className:"plm-view-meta",style:{padding:"20px 0"},children:"\u6B63\u5728\u68C0\u67E5\u8BB0\u5FC6\u683C\u5F0F\u2026"}),(0,e.jsxs)("details",{className:"plm-org-fold",children:[(0,e.jsx)("summary",{children:"\u804A\u5929\u9884\u53D6\u4E0E\u68C0\u7D22\u7D22\u5F15"}),(0,e.jsxs)("div",{className:"plm-org-options",children:[(0,e.jsxs)("div",{className:"plm-org-card",children:[(0,e.jsx)("div",{className:"plm-imp-h2",children:"\u804A\u5929\u8BB0\u5FC6\u9884\u53D6 \xB7 \u5168\u5C40"}),(0,e.jsxs)("p",{children:[l?.settings?.autoPrefetch===!1?"\u5F53\u524D\u5DF2\u5173\u95ED":"\u5F53\u524D\u5DF2\u5F00\u542F"," \xB7 \u6700\u591A ",l?.settings?.prefetchTopK," \u4E2A\u7247\u6BB5\uFF0C\u9884\u7B97 ",l?.settings?.prefetchTokenBudget," tokens\u3002\u8FD9\u662F\u81EA\u52A8\u9884\u53D6\u4E0A\u9650\u3002\u6A21\u578B\u53EF\u53E6\u5916\u4E3B\u52A8\u641C\u7D22\u548C\u7FFB\u9875\u3002\u6839\u636E\u6A21\u578B\u4E0A\u4E0B\u6587\u5BB9\u91CF\u9009\u62E9\uFF0C\u7ED9\u5BF9\u8BDD\u4E0E\u56DE\u7B54\u7559\u51FA\u7A7A\u95F4\u3002"]}),(0,e.jsx)("div",{style:{display:"flex",flexWrap:"wrap",gap:8},children:[[5,1500],[10,3600],[16,6e3],[48,24e3],[96,48e3],[192,96e3],[0,0]].map(([a,W])=>(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",disabled:De,onClick:async()=>{ge(!0);try{await F("settings:update",a?{autoPrefetch:!0,prefetchTopK:a,prefetchTokenBudget:W}:{autoPrefetch:!1}),await ze(n),k(a?"\u5DF2\u66F4\u65B0\u5168\u5C40\u804A\u5929\u8BB0\u5FC6\u9884\u53D6":"\u5DF2\u5173\u95ED\u5168\u5C40\u804A\u5929\u8BB0\u5FC6\u9884\u53D6")}catch(ee){S(ee.message)}finally{ge(!1)}},children:a?a+" \u4E2A\u7247\u6BB5 \xB7 "+W+" tokens":"\u5173\u95ED\u9884\u53D6"},a))})]}),(0,e.jsxs)("div",{className:"plm-org-card",style:{flexDirection:"row",alignItems:"center",justifyContent:"space-between",gap:16},children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"plm-imp-h2",children:"\u6DF7\u5408\u68C0\u7D22\u7D22\u5F15\u7EF4\u62A4"}),(0,e.jsx)("div",{className:"plm-view-meta",style:{marginTop:2},children:"\u82E5\u624B\u52A8\u4FEE\u6539\u4E86\u672C\u5730 Markdown \u76EE\u5F55\u6216\u68C0\u7D22\u547D\u4E2D\u5F02\u5E38\uFF0C\u53EF\u5168\u91CF\u91CD\u5EFA SQLite FTS5 \u4E0E\u56FE\u8C31\u5173\u8054\u7D22\u5F15\u3002"})]}),(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",style:{flexShrink:0},disabled:De,onClick:async()=>{ge(!0);try{await F("memory:rebuildIndex",{bodyId:n}),k("\u5DF2\u5B8C\u6210\u6DF7\u5408\u68C0\u7D22\u7D22\u5F15\u91CD\u5EFA"),await ze(n)}catch(a){S(a.message)}finally{ge(!1)}},children:De?"\u91CD\u5EFA\u4E2D\u2026":"\u91CD\u5EFA\u68C0\u7D22\u7D22\u5F15"})]})]})]})]}),G==="organize"&&Ge==="history"&&(0,e.jsxs)(e.Fragment,{children:[(0,e.jsxs)("div",{className:"plm-org-card",children:[(0,e.jsxs)("div",{className:"plm-view-body",children:[(0,e.jsx)("strong",{children:"\u6574\u7406\u8FD1\u671F\u5BF9\u8BDD"})," \xB7 \u63D0\u53D6\u4E8B\u5B9E\u3001\u8865\u5168\u5173\u8054\u3001\u5F52\u6863\u8FC7\u65F6\u4E8B\u4EF6\uFF0C\u786E\u8BA4\u540E\u5199\u5165\u3002"]}),(0,e.jsx)("input",{className:"plm-input",placeholder:"\u6574\u7406\u91CD\u70B9\uFF08\u53EF\u9009\uFF09",value:we,onChange:a=>st(a.target.value),disabled:De}),(0,e.jsxs)("div",{style:{display:"flex",gap:8,justifyContent:"flex-end",flexWrap:"wrap"},children:[(0,e.jsx)("button",{className:"plm-btn plm-btn-subtle plm-btn-sm",disabled:De,onClick:async()=>{ge(!0),S("");try{await F("dream:run",{bodyId:n,forceLintOnly:!0,mergePolicy:"auto"}),k("\u5DF2\u5B8C\u6210\u79BB\u7EBF\u683C\u5F0F\u89C4\u8303\u6574\u7406"),await ze(n)}catch(a){S(a.message)}finally{ge(!1)}},children:"\u4EC5\u6574\u7406\u683C\u5F0F"}),(0,e.jsx)("button",{className:"plm-btn plm-btn-primary plm-btn-sm",disabled:De,onClick:async()=>{ge(!0),S("");try{let a=null;if(Le!=="__default__"){let[ee,ie]=Le.split("::");ee&&ie&&(a={provider:ee,model:ie})}let W=await F("dream:run",{bodyId:n,forceLintOnly:!1,mergePolicy:"review",focusPrompt:we.trim(),modelOverride:a});st(""),k(W.status==="pending_review"?"AI \u6DF1\u5EA6\u6574\u7406\u5DF2\u751F\u6210\u5F85\u786E\u8BA4\u53D8\u66F4\uFF0C\u8BF7\u5C55\u5F00 Diff \u5BA1\u9605":`AI \u6DF1\u5EA6\u6574\u7406\u5B8C\u6210\uFF1A${W.summary||W.status}`),await ze(n)}catch(a){S(a.message)}finally{ge(!1)}},children:De?"AI \u6DF1\u5EA6\u6574\u7406\u4E2D\u2026":"\u8FD0\u884C AI \u6DF1\u5EA6\u6574\u7406"})]})]}),P.length===0?(0,e.jsx)("div",{style:{color:"var(--plm-fg-3)",padding:"28px 0",fontSize:13},children:"\u6682\u65E0\u6574\u7406\u8BB0\u5F55\u3002"}):(0,e.jsx)("div",{className:"plm-rule-list",children:P.map(a=>{let W=Nn===a.id;return(0,e.jsxs)("div",{className:"plm-rule-item",style:{gap:6},children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10,flexWrap:"wrap"},children:[(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap"},children:[(0,e.jsx)("strong",{style:{fontSize:13.5},children:a.summary||a.id}),(0,e.jsx)("span",{className:"plm-pill",children:a.status==="merged"?"\u5DF2\u5408\u5E76":a.status==="pending_review"?"\u5F85\u786E\u8BA4":a.status==="no_changes"?"\u65E0\u9700\u53D8\u66F4":a.status}),(0,e.jsx)("span",{className:"plm-pill",style:{fontSize:11},children:a.trigger==="lint_only"?"\u683C\u5F0F\u89C4\u8303":"AI \u6DF1\u5EA6\u6574\u7406"})]}),(0,e.jsxs)("div",{style:{display:"flex",gap:6},children:[(a.files?.length>0||a.factChanges?.length>0)&&(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>On(W?"":a.id),children:W?"\u6536\u8D77\u53D8\u66F4":`\u67E5\u770B\u53D8\u66F4 (${a.files?.length||0})`}),a.status==="pending_review"&&(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("button",{className:"plm-btn plm-btn-danger plm-btn-sm",onClick:async()=>{await F("dream:reject",{bodyId:n,runId:a.id}),ze(n)},children:"\u653E\u5F03"}),(0,e.jsx)("button",{className:"plm-btn plm-btn-primary plm-btn-sm",onClick:async()=>{await F("dream:approve",{bodyId:n,runId:a.id}),ze(n)},children:"\u5E94\u7528"})]})]})]}),(0,e.jsxs)("div",{style:{fontSize:12,color:"var(--plm-fg-3)"},children:["\u66F4\u65B0 ",a.files?.length||0," \u7BC7\u8BB0\u5FC6",a.factChanges?.length>0?` \xB7 \u65F6\u5E8F\u4E8B\u5B9E\u53D8\u66F4 ${a.factChanges.length} \u6761`:"",a.finishedAt?` \xB7 ${a.finishedAt.slice(0,16).replace("T"," ")}`:""]}),W&&(0,e.jsx)("div",{style:{marginTop:4,display:"flex",flexDirection:"column",gap:6},children:(a.files||[]).map((ee,ie)=>(0,e.jsxs)("div",{style:{background:"var(--plm-surface)",borderRadius:8,padding:"8px 10px",fontFamily:"var(--plm-mono)",fontSize:11.5},children:[(0,e.jsxs)("div",{style:{fontWeight:600,marginBottom:4},children:[ee.path," (+",ee.additions||0," / -",ee.deletions||0,")"]}),(ee.hunks||[]).slice(0,3).flatMap(Ke=>Ke.lines||[]).slice(0,20).map((Ke,tn)=>(0,e.jsxs)("div",{style:{color:Ke.type==="add"?"#15803d":Ke.type==="del"?"#dc2626":"var(--plm-fg-3)"},children:[Ke.type==="add"?"+":Ke.type==="del"?"-":" "," ",Ke.content]},tn))]},ie))})]},a.id)})})]}),G==="bodies"&&$e==="list"&&(0,e.jsxs)(e.Fragment,{children:[Qe&&Sn>0&&(0,e.jsxs)("div",{className:"plm-danger-box",children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center"},children:[(0,e.jsx)("strong",{style:{fontSize:14.5,color:"var(--plm-danger)"},children:Sn===1?`\u786E\u8BA4\u5220\u9664\u300C${Qe.name}\u300D\uFF1F\uFF08\u7B2C 1/2 \u6B65\uFF09`:`\u6700\u7EC8\u786E\u8BA4\uFF1A\u8F93\u5165\u540D\u79F0\u4EE5\u5220\u9664\u300C${Qe.name}\u300D\uFF08\u7B2C 2/2 \u6B65\uFF09`}),(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:An,children:"\u53D6\u6D88"})]}),Sn===1?(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("div",{style:{fontSize:12.5,color:"var(--plm-fg-2)",fontFamily:"var(--plm-mono)",wordBreak:"break-all"},children:Qe.memoryDir}),Qe.mounted?(0,e.jsx)("div",{style:{fontSize:12.2,color:"var(--plm-fg-2)"},children:"\u8BE5\u76EE\u5F55\u4E3A\u5916\u90E8\u63A5\u5165\uFF0C\u4EC5\u4ECE\u5217\u8868\u79FB\u9664\uFF0C\u4E0D\u4F1A\u5220\u9664\u78C1\u76D8\u4E0A\u7684\u539F\u59CB\u6587\u4EF6\u5939\u3002"}):(0,e.jsxs)("label",{style:{display:"inline-flex",alignItems:"center",gap:8,fontSize:13,cursor:"pointer"},children:[(0,e.jsx)("input",{type:"checkbox",checked:nn,onChange:a=>Un(a.target.checked)}),(0,e.jsx)("span",{children:"\u540C\u65F6\u6C38\u4E45\u5220\u9664\u78C1\u76D8\u4E0A\u7684\u8BB0\u5FC6\u6587\u4EF6\u4E0E\u5386\u53F2\uFF08\u4E0D\u53EF\u6062\u590D\uFF09"})]}),(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"flex-end",gap:8},children:[(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:An,children:"\u4FDD\u7559"}),(0,e.jsx)("button",{className:"plm-btn plm-btn-danger-solid plm-btn-sm",onClick:()=>vn(2),children:"\u4E0B\u4E00\u6B65\u786E\u8BA4"})]})]}):(0,e.jsxs)(e.Fragment,{children:[(0,e.jsxs)("div",{style:{fontSize:13,color:"var(--plm-fg)",lineHeight:1.6},children:["\u8BF7\u8F93\u5165\u5B8C\u6574\u7684\u540D\u79F0 ",(0,e.jsx)("strong",{children:Qe.name})," \u5B8C\u6210\u5220\u9664",nn?"\uFF08\u5C06\u540C\u65F6\u5220\u9664\u672C\u5730\u6587\u4EF6\uFF09":"\uFF08\u4FDD\u7559\u672C\u5730\u6587\u4EF6\uFF09","\uFF1A"]}),(0,e.jsx)("input",{className:"plm-input",style:{background:"var(--plm-bg)"},placeholder:`\u8F93\u5165\uFF1A${Qe.name}`,value:mt,onChange:a=>cn(a.target.value),autoFocus:!0}),(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"flex-end",gap:8},children:[(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>vn(1),children:"\u4E0A\u4E00\u6B65"}),(0,e.jsx)("button",{className:"plm-btn plm-btn-danger-solid plm-btn-sm",disabled:De||mt.trim()!==Qe.name,onClick:async()=>{ge(!0);try{let a=await F("bodies:delete",{bodyId:Qe.id,deleteFiles:nn}),W=Qe.name;An(),await mn();let ee=Qe.id===n?a.defaultBodyId||"":n;t(ee),$n(ee),k(`\u5DF2\u5220\u9664\u300C${W}\u300D${a.filesDeleted?"\uFF08\u5DF2\u6E05\u7406\u78C1\u76D8\u6587\u4EF6\uFF09":"\uFF08\u5DF2\u4FDD\u7559\u672C\u5730\u6587\u4EF6\uFF09"}`),await ze(ee)}catch(a){S(a.message)}finally{ge(!1)}},children:De?"\u5220\u9664\u4E2D\u2026":"\u6C38\u4E45\u5220\u9664"})]})]})]}),d.length===0?(0,e.jsx)("div",{style:{padding:"32px 0",color:"var(--plm-fg-3)",fontSize:13.5},children:"\u6682\u65E0\u8BB0\u5FC6 AI\uFF0C\u5207\u6362\u5230\u300C\u65B0\u5EFA AI\u300D\u521B\u5EFA\u4E00\u4E2A\u3002"}):(0,e.jsx)("div",{className:"plm-rule-list",children:d.map(a=>{let W=En===a.id,ee=a.id===n;return(0,e.jsx)("div",{className:"plm-rule-item",children:W?(0,e.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:10},children:[(0,e.jsxs)("div",{style:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10},children:[(0,e.jsx)("input",{className:"plm-input",placeholder:"\u540D\u79F0\uFF08\u5982\uFF1A\u6893\u6E05\u3001\u5DE5\u4F5C\u642D\u6863\uFF09",value:hn,onChange:ie=>In(ie.target.value),autoFocus:!0}),(0,e.jsx)("input",{className:"plm-input",placeholder:"\u4E00\u53E5\u8BDD\u7B80\u4ECB\uFF08\u53EF\u9009\uFF09",value:Ve,onChange:ie=>Gn(ie.target.value)})]}),(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"flex-end",gap:6},children:[(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>sn(""),children:"\u53D6\u6D88"}),(0,e.jsx)("button",{className:"plm-btn plm-btn-primary plm-btn-sm",disabled:De||!hn.trim(),onClick:async()=>{ge(!0);try{await F("bodies:update",{bodyId:a.id,name:hn.trim(),tagline:Ve.trim()}),sn(""),await mn(),await ze(n)}finally{ge(!1)}},children:"\u4FDD\u5B58"})]})]}):(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:16},children:[(0,e.jsxs)("div",{style:{minWidth:0},children:[(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:8,fontWeight:600,fontSize:14},children:[(0,e.jsx)("span",{className:"plm-dsh-dot",style:{background:a.color||"#2563eb"}}),(0,e.jsx)("span",{children:a.name}),a.isDefault&&(0,e.jsx)("span",{className:"plm-pill plm-pill-ok",children:"\u9ED8\u8BA4"}),a.mounted&&(0,e.jsx)("span",{className:"plm-pill",children:"\u5916\u90E8\u76EE\u5F55"})]}),a.tagline&&(0,e.jsx)("div",{style:{fontSize:12.5,color:"var(--plm-fg-2)",marginTop:3},children:a.tagline}),(0,e.jsx)("div",{style:{fontSize:11.5,color:"var(--plm-fg-3)",fontFamily:"var(--plm-mono)",marginTop:3,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},children:a.memoryDir})]}),(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:2,flexShrink:0},children:[!ee&&(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>{t(a.id),$n(a.id),Z("")},children:"\u5207\u6362"}),(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>{sn(a.id),In(a.name||""),Gn(a.tagline||"")},children:"\u6539\u540D"}),!a.isDefault&&(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",disabled:De,onClick:async()=>{ge(!0);try{await F("bodies:update",{bodyId:a.id,setAsDefault:!0}),await mn(),await ze(n)}finally{ge(!1)}},children:"\u8BBE\u4E3A\u9ED8\u8BA4"}),(0,e.jsx)("button",{className:"plm-btn plm-btn-danger plm-btn-sm",disabled:De,onClick:()=>{qn(a),vn(1),Un(!1),cn("")},children:"\u5220\u9664"})]})]})},a.id)})})]}),G==="bodies"&&$e==="create"&&(0,e.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:16},children:[(0,e.jsxs)("label",{className:"plm-field",children:[(0,e.jsx)("span",{className:"plm-field-label",children:"\u540D\u79F0"}),(0,e.jsx)("input",{className:"plm-input",placeholder:"\u7ED9 TA \u8D77\u4E2A\u540D\u5B57\uFF0C\u5982\uFF1A\u6893\u6E05\u3001\u5DE5\u4F5C\u642D\u6863",value:Tn,onChange:a=>ct(a.target.value),autoFocus:!0})]}),(0,e.jsxs)("label",{className:"plm-field",children:[(0,e.jsx)("span",{className:"plm-field-label",children:"\u4E00\u53E5\u8BDD\u7B80\u4ECB\uFF08\u53EF\u9009\uFF09"}),(0,e.jsx)("input",{className:"plm-input",placeholder:"\u4EC5\u7528\u4E8E\u5C55\u793A\u533A\u5206\uFF0C\u53EF\u7559\u7A7A",value:Vn,onChange:a=>Yn(a.target.value)})]}),(0,e.jsxs)("label",{className:"plm-field",children:[(0,e.jsx)("span",{className:"plm-field-label",children:"\u6027\u683C\u4E0E\u6C9F\u901A\u98CE\u683C\uFF08\u53EF\u9009\uFF09"}),(0,e.jsx)("textarea",{className:"plm-textarea",rows:4,placeholder:"\u7559\u7A7A\u5219\u4E0D\u9884\u8BBE\u4EFB\u4F55\u6027\u683C\u9650\u5236\uFF0C\u5B8C\u5168\u4ECE\u65E5\u5E38\u5BF9\u8BDD\u4E2D\u81EA\u7136\u5F62\u6210",value:Jn,onChange:a=>ut(a.target.value)}),(0,e.jsx)("span",{className:"plm-field-hint",children:"\u521B\u5EFA\u540E\u4F1A\u521D\u59CB\u5316\u5E72\u51C0\u7684\u76EE\u5F55\u6846\u67B6\uFF08MEMORY.md\u3001\u7A7A\u767D persona.md \u4E0E human.md\uFF09\uFF0C\u521D\u59CB\u4E8B\u5B9E\u4E3A 0 \u6761\u3002"})]}),(0,e.jsx)("div",{style:{display:"flex",justifyContent:"flex-end",paddingTop:4},children:(0,e.jsx)("button",{className:"plm-btn plm-btn-primary",disabled:De||!Tn.trim(),onClick:async()=>{ge(!0);try{let a=await F("bodies:create",{name:Tn.trim(),tagline:Vn.trim(),personaPrompt:Jn.trim()});ct(""),Yn(""),ut(""),await mn(),t(a.bodyId),$n(a.bodyId),Z(""),k(`\u5DF2\u521B\u5EFA\u300C${a.agentName}\u300D`)}catch(a){S(a.message)}finally{ge(!1)}},children:De?"\u521B\u5EFA\u4E2D\u2026":"\u521B\u5EFA\u8BB0\u5FC6 AI"})})]}),G==="bodies"&&$e==="mount"&&(0,e.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:16},children:[(0,e.jsxs)("label",{className:"plm-field",children:[(0,e.jsx)("span",{className:"plm-field-label",children:"\u672C\u5730\u8BB0\u5FC6\u76EE\u5F55\u8DEF\u5F84"}),(0,e.jsx)("input",{className:"plm-input",placeholder:"\u4F8B\u5982\uFF1A~/Desktop/my-memory",value:Kn,onChange:a=>Bn(a.target.value),autoFocus:!0}),(0,e.jsx)("span",{className:"plm-field-hint",children:"\u76F4\u63A5\u63A5\u5165\u672C\u5730\u5DF2\u6709\u7684\u8BB0\u5FC6\u6587\u4EF6\u5939\uFF0C\u4FDD\u7559\u539F\u6709\u7684 Markdown \u6587\u4EF6\u4E0E\u5168\u90E8 Git \u6F14\u5316\u5386\u53F2\u3002"})]}),(0,e.jsxs)("label",{className:"plm-field",children:[(0,e.jsx)("span",{className:"plm-field-label",children:"\u663E\u793A\u540D\u79F0\uFF08\u53EF\u9009\uFF09"}),(0,e.jsx)("input",{className:"plm-input",placeholder:"\u7559\u7A7A\u5219\u81EA\u52A8\u4ECE persona.md \u8BC6\u522B",value:ft,onChange:a=>dn(a.target.value)})]}),(0,e.jsx)("div",{style:{display:"flex",justifyContent:"flex-end",paddingTop:4},children:(0,e.jsx)("button",{className:"plm-btn plm-btn-primary",disabled:De||!Kn.trim(),onClick:async()=>{ge(!0);try{let a=await F("bodies:mount",{path:Kn.trim(),name:ft.trim()});Bn(""),dn(""),await mn(),t(a.bodyId),$n(a.bodyId),Z(""),k(`\u5DF2\u63A5\u5165\u672C\u5730\u8BB0\u5FC6\u5E93\u300C${a.agentName}\u300D`)}catch(a){S(a.message)}finally{ge(!1)}},children:De?"\u63A5\u5165\u4E2D\u2026":"\u63A5\u5165\u76EE\u5F55"})})]})]})]})})]})}var Ze=require("react"),ka=require("react-dom");var ae=require("react/jsx-runtime");function Ft(n){let[,t]=(0,Ze.useState)(0);(0,Ze.useEffect)(()=>{let m=xt(()=>t(C=>C+1));Kt().catch(()=>{}),n&&Dn(n).catch(()=>{});let b=n?Qt(n):()=>{};return()=>{b(),m()}},[n]);let l=wt(),s=l.bodies.find(m=>m.id===l.defaultBodyId)||l.bodies[0];return{state:Jt(n)||{sessionId:n||"__default__",mode:l.defaultMode||"body",locked:!1,bodyId:s?.id||null,bodyName:s?.name||"\u9ED8\u8BA4\u8BB0\u5FC6\u52A9\u624B",bodyColor:s?.color||"#2563eb",lastRecall:null},bodies:l.bodies||[],heroActive:Yt(n)}}function wo(){return(0,ae.jsx)("svg",{width:"11",height:"11",viewBox:"0 0 12 12",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:(0,ae.jsx)("path",{d:"M3 4.5L6 7.5L9 4.5"})})}function Na({anchorEl:n,placement:t="down",onClose:l,children:s}){let[d,m]=(0,Ze.useState)(null),b=(0,Ze.useRef)(null);return(0,Ze.useEffect)(()=>{if(!n)return;let C=()=>{let w=n.getBoundingClientRect(),u=264,c=t==="down-right"?w.right-u:w.left;c=Math.max(10,Math.min(window.innerWidth-u-10,c)),m(t==="up"?{left:c,bottom:Math.max(10,window.innerHeight-w.top+8),top:"auto"}:{left:c,top:Math.min(window.innerHeight-160,w.bottom+8),bottom:"auto"})};C(),window.addEventListener("resize",C);let x=w=>{n.contains(w.target)||b.current&&b.current.contains(w.target)||l?.()},v=w=>{w.key==="Escape"&&l?.()};return document.addEventListener("mousedown",x),document.addEventListener("keydown",v),()=>{window.removeEventListener("resize",C),document.removeEventListener("mousedown",x),document.removeEventListener("keydown",v)}},[n,t,l]),!d||typeof document>"u"?null:(0,ka.createPortal)((0,ae.jsx)("div",{ref:b,className:"plm-dsh-popover",style:{left:d.left,top:d.top,bottom:d.bottom},children:s}),document.body)}function Sa({sessionId:n}){let{state:t,bodies:l}=Ft(n),[s,d]=(0,Ze.useState)(!1),[m,b]=(0,Ze.useState)(!1),[C,x]=(0,Ze.useState)(""),v=(0,Ze.useRef)(null);(0,Ze.useEffect)(()=>(Dt(n,!0),()=>Dt(n,!1)),[n]);let w=async c=>{b(!0),x("");try{await Zt(n,c),d(!1)}catch(N){x(N?.message||"\u5F53\u524D\u5BF9\u8BDD\u5DF2\u9501\u5B9A\uFF0C\u65E0\u6CD5\u5207\u6362"),Dn(n).catch(()=>{})}finally{b(!1)}},u=t.mode==="body"?t.bodyName||"\u8BB0\u5FC6\u52A9\u624B":"\u65E0\u8BB0\u5FC6";return t.locked?(0,ae.jsxs)("span",{className:`plm-dsh-readonly ${t.mode==="stateless"?"is-stateless":""}`,title:"\u5BF9\u8BDD\u5DF2\u5F00\u59CB\uFF0C\u5982\u9700\u5207\u6362\u8BF7\u65B0\u5EFA\u5BF9\u8BDD",children:[(0,ae.jsx)("span",{className:`plm-dsh-dot ${t.mode==="stateless"?"stateless":""}`,style:t.mode==="body"?{background:t.bodyColor||"#2563eb"}:void 0}),(0,ae.jsx)("span",{children:u})]}):(0,ae.jsxs)(ae.Fragment,{children:[(0,ae.jsxs)("button",{ref:v,type:"button",className:`plm-dsh-trigger plm-dsh-trigger-hero ${t.mode==="stateless"?"is-stateless":""}`,onClick:()=>{x(""),mn().catch(()=>{}),Dn(n).catch(()=>{}),d(c=>!c)},title:"\u5F00\u59CB\u5BF9\u8BDD\u524D\u53EF\u9009\u62E9\u8BB0\u5FC6 AI \u6216\u65E0\u8BB0\u5FC6",children:[(0,ae.jsx)("span",{className:`plm-dsh-dot ${t.mode==="stateless"?"stateless":""}`,style:t.mode==="body"?{background:t.bodyColor||"#2563eb"}:void 0}),(0,ae.jsx)("span",{children:u}),(0,ae.jsx)(wo,{})]}),s&&(0,ae.jsxs)(Na,{anchorEl:v.current,placement:"down",onClose:()=>d(!1),children:[(0,ae.jsxs)("div",{className:"plm-dsh-pop-head",children:[(0,ae.jsx)("span",{children:"\u9009\u62E9\u8BB0\u5FC6"}),(0,ae.jsx)("span",{className:"plm-dsh-pop-sub",children:"\u5F00\u59CB\u5BF9\u8BDD\u540E\u9501\u5B9A"})]}),C&&(0,ae.jsx)("div",{className:"plm-dsh-pop-err",children:C}),(0,ae.jsx)("div",{className:"plm-dsh-pop-list",children:l.map(c=>{let N=t.mode==="body"&&t.bodyId===c.id;return(0,ae.jsxs)("button",{type:"button",disabled:m,className:`plm-dsh-pop-item ${N?"active":""}`,onClick:()=>w({mode:"body",bodyId:c.id}),children:[(0,ae.jsx)("span",{className:"plm-dsh-dot",style:{background:c.color||"#2563eb"}}),(0,ae.jsxs)("span",{className:"plm-dsh-pop-item-main",children:[(0,ae.jsxs)("span",{className:"plm-dsh-pop-item-title",children:[c.name,c.isDefault&&(0,ae.jsx)("span",{className:"plm-dsh-mini-badge",children:"\u9ED8\u8BA4"})]}),c.tagline&&(0,ae.jsx)("span",{className:"plm-dsh-pop-item-desc",children:c.tagline})]}),N&&(0,ae.jsx)("span",{className:"plm-dsh-check",children:"\u2713"})]},c.id)})}),(0,ae.jsx)("div",{className:"plm-dsh-pop-divider"}),(0,ae.jsxs)("button",{type:"button",disabled:m,className:`plm-dsh-pop-item ${t.mode==="stateless"?"active":""}`,onClick:()=>w({mode:"stateless"}),children:[(0,ae.jsx)("span",{className:"plm-dsh-dot stateless"}),(0,ae.jsxs)("span",{className:"plm-dsh-pop-item-main",children:[(0,ae.jsx)("span",{className:"plm-dsh-pop-item-title",children:"\u65E0\u8BB0\u5FC6"}),(0,ae.jsx)("span",{className:"plm-dsh-pop-item-desc",children:"\u7EAF\u5BF9\u8BDD\uFF0C\u4E0D\u8BFB\u53D6\u4E5F\u4E0D\u8BB0\u5F55\u8BB0\u5FC6"})]}),t.mode==="stateless"&&(0,ae.jsx)("span",{className:"plm-dsh-check",children:"\u2713"})]})]})]})}function Ca({sessionId:n}){let{state:t,heroActive:l}=Ft(n);if(l&&!t.locked)return null;let s=t.mode==="body"?t.bodyName||"\u8BB0\u5FC6\u52A9\u624B":"\u65E0\u8BB0\u5FC6";return(0,ae.jsxs)("span",{className:`plm-dsh-readonly ${t.mode==="stateless"?"is-stateless":""}`,title:t.mode==="body"?`\u5F53\u524D\u7531\u300C${s}\u300D\u966A\u4F34\u8BB0\u5FC6\uFF0C\u5982\u9700\u5207\u6362\u8BF7\u65B0\u5EFA\u5BF9\u8BDD`:"\u5F53\u524D\u4E3A\u65E0\u8BB0\u5FC6\u5BF9\u8BDD\uFF0C\u5982\u9700\u542F\u7528\u8BB0\u5FC6\u8BF7\u65B0\u5EFA\u5BF9\u8BDD",children:[(0,ae.jsx)("span",{className:`plm-dsh-dot ${t.mode==="stateless"?"stateless":""}`,style:t.mode==="body"?{background:t.bodyColor||"#2563eb"}:void 0}),(0,ae.jsx)("span",{children:s})]})}function Ma({sessionId:n}){let{state:t}=Ft(n),[l,s]=(0,Ze.useState)(!1),d=(0,Ze.useRef)(null);if((0,Ze.useEffect)(()=>{!l||!n||Dn(n).catch(()=>{})},[l,n]),t.mode!=="body")return null;let m=(t.lastRecall?.hitsCount||0)+(t.lastRecall?.factsCount||0);return m===0&&!l?null:(0,ae.jsxs)(ae.Fragment,{children:[(0,ae.jsxs)("button",{ref:d,type:"button",className:"plm-dsh-header-pill",onClick:()=>{n&&Dn(n).catch(()=>{}),s(b=>!b)},title:"\u67E5\u770B\u672C\u8F6E\u60F3\u8D77\u7684\u8BB0\u5FC6",children:[(0,ae.jsx)("span",{className:"plm-dsh-dot",style:{background:t.bodyColor||"#2563eb"}}),(0,ae.jsxs)("span",{children:["\u60F3\u8D77 ",m," \u6761\u8BB0\u5FC6"]})]}),l&&(0,ae.jsxs)(Na,{anchorEl:d.current,placement:"down-right",onClose:()=>s(!1),children:[(0,ae.jsx)("div",{className:"plm-dsh-pop-head",children:(0,ae.jsxs)("span",{style:{display:"inline-flex",alignItems:"center",gap:6},children:[(0,ae.jsx)("span",{className:"plm-dsh-dot",style:{background:t.bodyColor||"#2563eb"}}),t.bodyName," \xB7 \u672C\u8F6E\u8BB0\u5FC6"]})}),(0,ae.jsxs)("div",{className:"plm-dsh-recall-list",children:[(t.lastRecall?.facts||[]).map(b=>(0,ae.jsxs)("div",{className:"plm-dsh-recall-card",children:[(0,ae.jsxs)("div",{className:"plm-dsh-recall-path",children:["\u4E8B\u5B9E \xB7 ",b.subject," \xB7 ",b.predicate]}),(0,ae.jsx)("div",{className:"plm-dsh-recall-snippet",children:b.object})]},b.id)),(t.lastRecall?.results||[]).map((b,C)=>(0,ae.jsxs)("div",{className:"plm-dsh-recall-card",children:[(0,ae.jsxs)("div",{className:"plm-dsh-recall-path",children:[b.linkedVia==="summary->fact"?"\u5173\u8054\u4E8B\u5B9E \xB7 ":b.linkedVia==="fact->summary"?"\u5173\u7CFB\u603B\u7ED3 \xB7 ":"",b.path," (L",b.lineStart,"-",b.lineEnd,")",b.tone?` \xB7 ${b.tone}`:""]}),(0,ae.jsx)("div",{className:"plm-dsh-recall-snippet",children:String(b.snippet||"").slice(0,110)})]},`${b.path}:${b.lineStart}:${C}`))]})]})]})}var Ia=`/* Palimpsest \xB7 \u745E\u58EB\u73B0\u4EE3\u4E3B\u4E49\u6781\u7B80\u6392\u7248\u7CFB\u7EDF\uFF08\u514B\u5236\u7559\u767D\u3001\u53BB\u6846\u5316\u8272\u9762\u5C42\u7EA7\u30018px \u7A7A\u95F4\u7F51\u683C\u3001\u96F6 AI \u7D2B\uFF09 */

.plm-root,
.plm-modal-backdrop,
.plm-dsh-popover {
  --plm-bg: var(--dsw-alias-bg-base, #ffffff);
  --plm-surface: var(--dsw-alias-bg-subtle, #f6f7f8);
  --plm-canvas: var(--dsw-alias-bg-subtle, #fafbfc);
  --plm-dot: rgba(15, 23, 42, 0.14);
  --plm-star-dot: rgba(15, 23, 42, 0.2);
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
  --plm-star-dot: rgba(255, 255, 255, 0.22);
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
  container: memory-workspace / inline-size;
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

/* === 5. 2D \u7CBE\u5BC6\u8BB0\u5FC6\u56FE\u8C31\u57FA\u7840\u5BB9\u5668\uFF08\u6E29\u6DA6\u6697\u623F\u5F84\u5411\u5E95\u8272 + \u9759\u6B62\u70B9\u9635\u7EB9\u7406 + \u5149\u5B66\u52A8\u6548\u5C42\uFF09 === */
.plm-graph-wrap {
  position: relative;
  flex: 1;
  min-height: 0;
  width: 100%;
  height: 100%;
  background-color: var(--memory-scene-canvas);
  background-image:
    radial-gradient(circle, var(--memory-scene-dot) 0.72px, transparent 0.88px),
    radial-gradient(ellipse 76% 68% at 50% 46%, rgba(255, 255, 255, 0.45) 0%, rgba(235, 240, 248, 0.35) 58%, rgba(226, 232, 242, 0.5) 100%);
  background-size: 20px 20px, 100% 100%;
  overflow: hidden;
  user-select: none;
}
body[data-ds-dark-theme] .plm-graph-wrap,
[data-theme="dark"] .plm-graph-wrap {
  background-color: #0e1015;
  background-image:
    radial-gradient(circle, rgba(226, 234, 248, 0.11) 0.72px, transparent 0.88px),
    radial-gradient(ellipse 74% 66% at 50% 46%, #161a24 0%, #11141c 56%, #0d0f14 100%);
  background-size: 20px 20px, 100% 100%;
}
.plm-graph-stage {
  position: absolute;
  inset: 0;
}
.plm-graph-svg {
  display: block;
  width: 100%;
  height: 100%;
  cursor: grab;
}
.plm-graph-svg:active { cursor: grabbing; }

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
  overscroll-behavior: contain;
  flex: 1;
  min-height: 0;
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
.plm-dropzone:hover,
.plm-dropzone.drag-active {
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
  grid-template-rows: minmax(0, 1fr);
  gap: 18px;
  flex: 1;
  min-height: 280px;
  height: min(440px, calc(86vh - 270px));
  overflow: hidden;
}
.plm-import-list {
  min-height: 0;
  height: 100%;
  overflow-y: auto;
  overscroll-behavior: contain;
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
.plm-imp-src-preview {
  min-height: 0;
  height: 100%;
  overflow-y: auto;
  overscroll-behavior: contain;
  border-radius: 12px;
  padding: 16px;
  background: var(--plm-surface);
}
.plm-plan-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-height: 220px;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding-right: 4px;
}
.plm-plan-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 10px;
  border-radius: 8px;
  background: var(--plm-elevated);
  border: 1px solid var(--plm-hairline);
  flex-shrink: 0;
}
.plm-plan-toggles {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
  flex-wrap: wrap;
}
.plm-plan-toggle {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: var(--plm-fg-2);
  white-space: nowrap;
  cursor: pointer;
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

/* \u5206\u6790\u8FDB\u5EA6\u4E0E\u539F\u6587\u4F7F\u7528\u72EC\u7ACB\u6EDA\u52A8\u533A\u57DF\u3002 */
.plm-modal-analysis { max-width: 1160px; height: min(86vh, 860px); }
.plm-modal-analysis .plm-modal-body { overflow: hidden; min-height: 0 !important; }
.plm-import-analysis-layout { display: flex; flex: 1; gap: 24px; min-height: 0; }
.plm-import-analysis-main { min-width: 0; overflow-y: auto; overscroll-behavior: contain; }
.plm-imp-run-preview { flex: 0 0 340px; min-width: 0; min-height: 0; display: flex; flex-direction: column; gap: 12px; padding-left: 20px; border-left: 1px solid var(--plm-hairline); }
.plm-import-preview-heading { display: flex; justify-content: space-between; align-items: start; gap: 12px; }
.plm-import-preview-heading strong { font-size: 14px; }
.plm-import-preview-follow { display: flex; gap: 8px; align-items: center; font-size: 12px; color: var(--plm-fg-2); cursor: pointer; }
.plm-import-preview-follow input { accent-color: var(--plm-primary); }
.plm-import-preview-content { min-height: 0; flex: 1; overflow-y: auto; overscroll-behavior: contain; padding: 14px; background: var(--plm-surface); border-radius: 10px; }
.plm-import-preview-meta { color: var(--plm-fg-2); font-size: 11px; padding-bottom: 14px; }
.plm-import-preview-empty { font-size: 12px; color: var(--plm-fg-2); padding: 12px 0; }
.plm-import-preview-message + .plm-import-preview-message { margin-top: 20px; padding-top: 14px; border-top: 1px solid var(--plm-hairline); }
.plm-import-preview-message-meta { display: flex; flex-wrap: wrap; gap: 4px 8px; font-size: 10.5px; color: var(--plm-fg-2); margin-bottom: 8px; }
.plm-import-preview-context { color: var(--plm-warning); }
.plm-import-preview-text { white-space: pre-wrap; overflow-wrap: anywhere; font-size: 12px; line-height: 1.8; }
.plm-import-preview-pagination { display: flex; justify-content: space-between; align-items: center; gap: 6px; font-size: 11px; color: var(--plm-fg-2); font-variant-numeric: tabular-nums; }
.plm-import-phase-count { font-size: 12px; color: var(--plm-fg-2); font-variant-numeric: tabular-nums; }
.plm-import-connection { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px; padding: 10px 12px; border-radius: 8px; background: var(--plm-warning-soft); color: var(--plm-fg-2); font-size: 12px; }
@media (max-width: 800px) {
  .plm-modal-analysis .plm-modal-body { overflow-y: auto; }
  .plm-import-analysis-layout { flex-direction: column; }
  .plm-import-analysis-main { overflow: visible; flex: none !important; }
  .plm-imp-run-preview { flex: none; height: 380px; padding: 16px 0 0; border-left: 0; border-top: 1px solid var(--plm-hairline); }
}
@media (max-width: 480px) {
  .plm-modal-backdrop { padding: 12px; }
  .plm-modal-analysis .plm-modal-head { padding: 18px 16px 0; }
  .plm-modal-analysis .plm-modal-body { padding: 18px 16px; }
}

.plm-import-configuration summary { font-size: 12px; color: var(--plm-fg-2); cursor: pointer; padding: 8px 0; }
.plm-import-configuration summary[hidden] { display: none; }
.plm-import-configuration-content { display: flex; flex-direction: column; gap: 14px; }

/* ============================================================================
 * \u5BFC\u5165\u5411\u5BFC\uFF08Letta \u6781\u51C0\u89C6\u89C9\u8BED\u8A00\uFF1A4 \u7EA7\u6392\u7248\u9636\u68AF / \u5355\u8F74\u9605\u8BFB\u987A\u5E8F / \u6E10\u8FDB\u62AB\u9732 / \u96F6 AI \u7D2B\uFF09
 * L1 \u5F39\u7A97\u4E3B\u6807\u9898: 16px/600 | L2 \u533A\u5757\u6807\u9898: 14px/600 | L3 \u6B63\u6587: 13px/450 | L4 \u5143\u4FE1\u606F: 11.5px/400
 * ============================================================================ */
.plm-imp {
  --plm-imp-radius: 10px;
  --plm-imp-card-radius: 8px;
  --plm-imp-ctrl-radius: 5px;
  --plm-imp-accent: #2552eb;
  --plm-imp-accent-soft: rgba(37, 82, 235, 0.08);
  border-radius: var(--plm-imp-radius);
  border: 1px solid var(--plm-border);
  background: var(--plm-bg);
  box-shadow: 0 22px 60px rgba(0, 0, 0, 0.22);
  overflow: hidden;
}

body[data-ds-dark-theme] .plm-imp,
:root[data-theme="dark"] .plm-imp {
  --plm-imp-accent: #3b66f5;
  --plm-imp-accent-soft: rgba(59, 102, 245, 0.14);
  background: #141619;
  border-color: rgba(255, 255, 255, 0.1);
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.56);
}

.plm-imp .plm-modal-head {
  padding: 18px 24px 0;
  border-bottom: 1px solid var(--plm-hairline);
  background: transparent;
  box-shadow: none;
}

.plm-imp .plm-modal-title {
  font-size: 16px;
  font-weight: 600;
  letter-spacing: -0.015em;
  line-height: 1.3;
}

.plm-imp .plm-modal-body {
  padding: 20px 24px 22px;
  gap: 18px;
  box-shadow: none;
}

/* \u9876\u90E8\u6781\u7B80\u4E09\u6B65\u5F15\u5BFC\u6761 */
.plm-imp .plm-steps {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  padding: 12px 0 0;
  border-bottom: 0;
}

.plm-imp .plm-step-item {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 0 0 11px;
  border-top: 0;
  border-bottom: 2px solid transparent;
  color: var(--plm-fg-3);
  font-size: 12.5px;
  font-weight: 500;
  transition: color 140ms ease, border-color 140ms ease;
}

.plm-imp .plm-step-num {
  width: 18px;
  height: 18px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--plm-hover);
  color: var(--plm-fg-3);
  font: 10.5px/1 var(--plm-mono);
  font-variant-numeric: tabular-nums;
}

.plm-imp .plm-step-item.active {
  border-bottom-color: var(--plm-imp-accent);
  color: var(--plm-fg);
  font-weight: 600;
}

.plm-imp .plm-step-item.active .plm-step-num {
  background: var(--plm-imp-accent);
  color: #ffffff;
}

.plm-imp .plm-step-item.done {
  color: var(--plm-fg-2);
}

.plm-imp .plm-step-item.done .plm-step-num {
  background: var(--plm-imp-accent-soft);
  color: var(--plm-imp-accent);
}

/* 4 \u7EA7\u6807\u51C6\u6587\u5B57\u9636\u68AF */
.plm-imp-h2 {
  font-size: 14px;
  font-weight: 600;
  line-height: 1.4;
  color: var(--plm-fg);
}

.plm-imp-body {
  font-size: 13px;
  line-height: 1.55;
  color: var(--plm-fg-2);
}

.plm-imp-meta {
  font-size: 11.5px;
  line-height: 1.45;
  color: var(--plm-fg-3);
  font-variant-numeric: tabular-nums;
}

/* Step 1 \u7B2C\u4E00\u89C6\u7EBF\u843D\u70B9\uFF1A\u4E3B\u62D6\u62FD\u4E0A\u4F20 Hero */
.plm-imp .plm-dropzone {
  min-height: 158px;
  padding: 26px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 8px;
  border: 1.5px dashed var(--plm-border-strong);
  border-radius: var(--plm-imp-card-radius);
  background: var(--plm-surface);
  cursor: pointer;
  transition: border-color 150ms ease, background 150ms ease;
}

.plm-imp .plm-dropzone:hover,
.plm-imp .plm-dropzone.drag-active {
  border-color: var(--plm-imp-accent);
  background: var(--plm-imp-accent-soft);
}

.plm-imp .plm-dropzone input {
  display: none;
}

.plm-imp-drop-icon {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--plm-imp-accent-soft);
  color: var(--plm-imp-accent);
  margin-bottom: 2px;
}

.plm-imp-drop-title {
  color: var(--plm-fg);
  font-size: 15px;
  font-weight: 600;
  line-height: 1.35;
}

.plm-imp-drop-formats {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 2px;
}

.plm-imp-format-chip {
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--plm-bg);
  border: 1px solid var(--plm-hairline);
  color: var(--plm-fg-2);
  font: 11px/1.3 var(--plm-mono);
}

.plm-imp-drop-hint {
  margin-top: 2px;
  color: var(--plm-fg-3);
  font-size: 11.5px;
}

/* Step 1 \u7B2C\u4E8C\u89C6\u7EBF\u843D\u70B9\uFF1A\u6B21\u7EA7\u6765\u6E90\u8F7B\u91CF\u6298\u53E0\u5207\u6362\u680F */
.plm-imp-alt-sources {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.plm-imp-alt-bar {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.plm-imp-alt-btn {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  padding: 10px 12px;
  border: 1px solid var(--plm-hairline);
  border-radius: var(--plm-imp-card-radius);
  background: transparent;
  color: var(--plm-fg);
  text-align: left;
  cursor: pointer;
  transition: border-color 140ms ease, background 140ms ease;
}

.plm-imp-alt-btn:hover {
  border-color: var(--plm-border-strong);
  background: var(--plm-hover);
}

.plm-imp-alt-btn.is-active {
  border-color: var(--plm-imp-accent);
  background: var(--plm-imp-accent-soft);
}

.plm-imp-alt-btn strong {
  font-size: 13px;
  font-weight: 500;
  color: var(--plm-fg);
}

.plm-imp-alt-btn span {
  font-size: 11.5px;
  color: var(--plm-fg-3);
}

.plm-imp-alt-drawer {
  padding: 14px 16px;
  border: 1px solid var(--plm-hairline);
  border-radius: var(--plm-imp-card-radius);
  background: var(--plm-surface);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

/* Step 1 \u7B2C\u4E09\u89C6\u7EBF\u843D\u70B9\uFF1A\u6700\u8FD1\u5206\u6790\u8BB0\u5F55\uFF08\u53BB\u62E5\u6324\u786C\u8868\u683C\uFF0C\u6539\u7528\u547C\u5438\u611F\u5361\u7247\u5217\u8868\uFF09 */
.plm-imp .plm-import-history {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 4px;
  border: 0;
  background: transparent;
}

.plm-imp .plm-import-history-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 0;
}

.plm-imp .plm-import-history-tools {
  display: flex;
  align-items: center;
  gap: 6px;
}

.plm-imp .plm-import-history-empty {
  padding: 10px 12px;
  border-radius: var(--plm-imp-card-radius);
  background: var(--plm-surface);
  color: var(--plm-fg-3);
  font-size: 12px;
}

.plm-imp .plm-import-history-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.plm-imp .plm-import-history-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 12px;
  border: 1px solid var(--plm-hairline);
  border-radius: var(--plm-imp-card-radius);
  background: var(--plm-bg);
  transition: border-color 120ms ease, background 120ms ease;
}

.plm-imp .plm-import-history-card:hover {
  border-color: var(--plm-border-strong);
  background: var(--plm-surface);
}

.plm-imp .plm-import-history-main {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  flex: 1;
}

.plm-imp .plm-import-history-info {
  min-width: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.plm-imp .plm-import-history-title {
  font-size: 13px;
  font-weight: 500;
  color: var(--plm-fg);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.plm-imp .plm-import-history-sub {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 11.5px;
  color: var(--plm-fg-3);
  font-variant-numeric: tabular-nums;
}

.plm-imp .plm-import-history-status {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--plm-fg-2);
}

.plm-imp .plm-import-history-status i {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: var(--plm-fg-3);
}

.plm-imp .plm-import-history-status i.complete { background: var(--plm-success); }
.plm-imp .plm-import-history-status i.active { background: var(--plm-imp-accent); }

.plm-imp .plm-import-history-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.plm-imp .plm-import-purge-option {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--plm-fg-2);
  font-size: 11.5px;
  white-space: nowrap;
}

.plm-imp .plm-btn-danger-quiet {
  color: var(--plm-danger);
  border-color: color-mix(in srgb, var(--plm-danger) 40%, var(--plm-hairline));
  background: transparent;
}

.plm-imp .plm-btn-danger-quiet:hover:not(:disabled) {
  background: color-mix(in srgb, var(--plm-danger) 10%, transparent);
  border-color: var(--plm-danger);
}

/* Step 2 & Step 3 \u901A\u7528\u5361\u7247\u3001\u7B5B\u9009\u680F\u4E0E\u9884\u89C8\u533A */
.plm-imp-filter-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.plm-imp-filter-left {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1 1 280px;
  min-width: 0;
}

.plm-imp-filter-right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.plm-imp .plm-surface-block {
  padding: 14px 16px;
  border: 1px solid var(--plm-hairline);
  border-radius: var(--plm-imp-card-radius);
  background: var(--plm-surface);
}

.plm-imp-src-preview {
  min-height: 0;
  height: 100%;
  overflow-y: auto;
  overscroll-behavior: contain;
  border: 1px solid var(--plm-hairline);
  border-radius: var(--plm-imp-card-radius);
  padding: 16px 18px;
  background: var(--plm-surface);
}

.plm-imp .plm-import-list {
  border: 1px solid var(--plm-hairline);
  border-radius: var(--plm-imp-card-radius);
  background: var(--plm-bg);
  padding: 4px;
}

.plm-imp .plm-import-row {
  padding: 10px 10px;
  border-radius: 6px;
  gap: 10px;
}

.plm-imp .plm-preview-msg {
  padding: 10px 12px;
  border-radius: 7px;
  background: var(--plm-bg);
  border: 1px solid var(--plm-hairline);
}

.plm-imp .plm-preview-msg.user {
  border-left: 2.5px solid var(--plm-imp-accent);
}

.plm-imp-run-preview {
  border-radius: var(--plm-imp-card-radius);
}

.plm-imp .plm-import-preview-content {
  border: 1px solid var(--plm-hairline);
  border-radius: var(--plm-imp-card-radius);
  background: var(--plm-bg);
}

.plm-imp .plm-plan-row {
  border-top: 1px solid var(--plm-hairline);
  background: transparent;
  color: var(--plm-fg);
  padding: 9px 2px;
}

.plm-imp .plm-import-preview-context {
  color: var(--plm-fg-3);
}

.plm-imp .plm-import-connection {
  border: 1px solid var(--plm-hairline);
  border-radius: var(--plm-imp-card-radius);
  background: var(--plm-surface);
}

.plm-imp-progress {
  display: block;
  width: 100%;
  height: 4px;
  border-radius: 999px;
  overflow: hidden;
  appearance: none;
  border: 0;
  background: var(--plm-hairline);
  color: var(--plm-imp-accent);
}

.plm-imp-progress::-webkit-progress-bar {
  background: var(--plm-hairline);
  border-radius: 999px;
}

.plm-imp-progress::-webkit-progress-value {
  background: var(--plm-imp-accent);
  border-radius: 999px;
  transition: width 220ms ease;
}

.plm-imp-progress::-moz-progress-bar {
  background: var(--plm-imp-accent);
  border-radius: 999px;
}

.plm-imp-error {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 14px;
  border-radius: var(--plm-imp-card-radius);
  color: var(--plm-danger);
  font-size: 13px;
}

.plm-imp-error button {
  border: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;
}

.plm-imp-close-prompt {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  border: 1px solid var(--plm-border-strong);
  border-radius: var(--plm-imp-card-radius);
  background: var(--plm-surface);
  font-size: 13px;
}

.plm-imp-close-prompt > div {
  display: flex;
  gap: 8px;
}

.plm-imp .plm-btn,
.plm-imp .plm-select,
.plm-imp .plm-input {
  border-radius: var(--plm-imp-ctrl-radius);
}

@media (max-width: 720px) {
  .plm-imp-alt-bar {
    grid-template-columns: 1fr;
  }
  .plm-imp .plm-import-history-card {
    flex-direction: column;
    align-items: flex-start;
  }
  .plm-imp .plm-import-history-actions {
    width: 100%;
    justify-content: flex-end;
  }
  .plm-imp-close-prompt {
    align-items: flex-start;
    flex-direction: column;
  }
}

/* ============================================================================
 * Palimpsest \xB7 Letta \u7CBE\u5BC6\u6697\u5BA4/\u7EB8\u767D\u754C\u9762 \xD7 \u83B1\u8335\u7B49\u9AD8\u7EBF 3D \u6C99\u76D8\u89C6\u89C9\u7CFB\u7EDF
 * \u4E25\u683C\u9075\u5FAA\u96F6 AI \u7D2B\u7EA6\u675F\uFF1B\u6838\u5FC3\u8282\u70B9\u4E0E\u70ED\u529B\u56FE\u91C7\u7528\u514B\u5236\u94B4\u84DD\uFF08#2552eb / #3b66f5\uFF09
 * ============================================================================ */

/* 1. \u53CC\u4E3B\u9898\u7EDF\u4E00\u8BBE\u8BA1\u4EE4\u724C\uFF08\u6D45\u8272\u7EAF\u51C0\u7EB8\u767D / \u6DF1\u8272\u7EAF\u6B63\u77F3\u58A8\u9ED1\uFF0C\u4E0E Letta \u4E00\u81F4\u7684\u524D\u666F\u80CC\u666F\u5C42\u6B21\uFF09 */
.plm-root {
  --plm-topo-bg: #ffffff;
  --plm-topo-surface: #f7f8fa;
  --plm-topo-panel: #ffffff;
  --plm-topo-grid: rgba(15, 23, 42, 0.055);
  --plm-topo-line: rgba(15, 23, 42, 0.095);
  --plm-topo-line-strong: rgba(15, 23, 42, 0.2);
  --plm-topo-ink: #14161a;
  --plm-topo-ink-2: #525866;
  --plm-topo-ink-3: #868e9c;
  --plm-topo-amber: #2552eb;
  --plm-topo-amber-soft: rgba(37, 82, 235, 0.1);
  --plm-topo-cyan: #0b7499;
  --plm-topo-cyan-soft: rgba(11, 116, 153, 0.1);
  --plm-topo-alert: #dc2626;
  --plm-topo-alert-soft: rgba(220, 38, 38, 0.1);
  --plm-topo-ok: #16a34a;
  --plm-topo-ok-soft: rgba(22, 163, 74, 0.1);

  --memory-scene-canvas: #fafbfc;
  --memory-scene-dot: rgba(15, 23, 42, 0.15);
  --memory-scene-accent: #2552eb;
  --memory-scene-secondary: #0b7499;
  --memory-scene-fg: #14161a;
  --memory-scene-fg-muted: #525866;
  --memory-scene-fg-dim: #7c8594;
  --memory-scene-fill: transparent;
  --memory-scene-boundary: rgba(103, 116, 133, 0.32);
  --memory-scene-core-fill: #2552eb;
  --memory-scene-core-accent: #2552eb;
  --memory-scene-skill-fill: #e0a726;
  --memory-scene-skill-accent: #d49617;
  --memory-scene-external-fill: #cbd2db;
  --memory-scene-external-accent: #64748b;
  --memory-scene-aggregate-fill: #e2e8f0;
  --memory-scene-ring: rgba(255, 255, 255, 0.92);

  --plm-heat-0: #eef1f5;
  --plm-heat-1: #bfd4fe;
  --plm-heat-2: #7fa7fc;
  --plm-heat-3: #4376f6;
  --plm-heat-4: #1d4ed8;
}

body[data-ds-dark-theme] .plm-root,
:root[data-theme="dark"] .plm-root {
  --plm-bg: #111214;
  --plm-surface: #181a1e;
  --plm-topo-bg: #111214;
  --plm-topo-surface: #181a1f;
  --plm-topo-panel: #141619;
  --plm-topo-grid: rgba(255, 255, 255, 0.045);
  --plm-topo-line: rgba(255, 255, 255, 0.09);
  --plm-topo-line-strong: rgba(255, 255, 255, 0.2);
  --plm-topo-ink: #eceff4;
  --plm-topo-ink-2: #9ba3b0;
  --plm-topo-ink-3: #68707d;
  --plm-topo-amber: #3b66f5;
  --plm-topo-amber-soft: rgba(59, 102, 245, 0.16);
  --plm-topo-cyan: #38bdf8;
  --plm-topo-cyan-soft: rgba(56, 189, 248, 0.14);
  --plm-topo-alert: #f87171;
  --plm-topo-alert-soft: rgba(248, 113, 113, 0.14);
  --plm-topo-ok: #34d399;
  --plm-topo-ok-soft: rgba(52, 211, 153, 0.14);

  --memory-scene-canvas: #121316;
  --memory-scene-dot: rgba(255, 255, 255, 0.14);
  --memory-scene-accent: #3b66f5;
  --memory-scene-secondary: #38bdf8;
  --memory-scene-fg: #eceff4;
  --memory-scene-fg-muted: #9ba3b0;
  --memory-scene-fg-dim: #6c7482;
  --memory-scene-fill: transparent;
  --memory-scene-boundary: rgba(103, 116, 133, 0.36);
  --memory-scene-core-fill: #3b66f5;
  --memory-scene-core-accent: #6085ff;
  --memory-scene-skill-fill: #efc15d;
  --memory-scene-skill-accent: #f4ce76;
  --memory-scene-external-fill: #d7dbe0;
  --memory-scene-external-accent: #d7dbe0;
  --memory-scene-aggregate-fill: #272b33;
  --memory-scene-ring: rgba(255, 255, 255, 0.86);

  --plm-heat-0: #1e2128;
  --plm-heat-1: #1e3366;
  --plm-heat-2: #284b9e;
  --plm-heat-3: #3460d6;
  --plm-heat-4: #5b86ff;
}

/* 2. Letta \u98CE\u683C\u5355\u884C\u8F7B\u91CF\u9876\u680F + \u5206\u6BB5\u80F6\u56CA\u5207\u6362\u5668 */
.plm-page-header {
  padding: 8px 20px;
  border-bottom: 1px solid var(--plm-topo-line);
  background: var(--plm-topo-bg);
}

.plm-page-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 0;
  min-height: 32px;
}

.plm-identity {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.plm-page-title {
  font-size: 14.5px;
  font-weight: 600;
  letter-spacing: -0.01em;
}

.plm-page-meta {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--plm-mono);
  font-size: 11px;
  color: var(--plm-topo-ink-3);
  white-space: nowrap;
}

.plm-page-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.plm-header-limit-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 28px;
  padding: 0 10px;
  border: 0;
  border-radius: 4px;
  background: var(--plm-hover);
  color: var(--plm-topo-ink);
  font-size: 12px;
  font-weight: 400;
  cursor: pointer;
  transition: background 140ms ease, color 140ms ease;
}

.plm-header-limit-chip:hover {
  background: var(--plm-topo-line-strong);
}

.plm-header-limit-chip.is-warn {
  background: var(--plm-topo-alert-soft);
  color: var(--plm-topo-alert);
}

.plm-seg-tabs {
  display: inline-flex;
  align-items: center;
  gap: 1px;
  padding: 2px;
  border: 1px solid var(--plm-topo-line);
  border-radius: 5px;
  background: var(--plm-topo-bg);
}

.plm-seg-tab {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 24px;
  padding: 0 9px;
  border: 0;
  border-radius: 3.5px;
  background: transparent;
  color: var(--plm-topo-ink-2);
  font-size: 12px;
  font-weight: 400;
  cursor: pointer;
  white-space: nowrap;
  transition: background 140ms ease, color 140ms ease;
}

.plm-seg-tab:hover {
  color: var(--plm-topo-ink);
  background: var(--plm-hover);
}

.plm-seg-tab.active {
  color: var(--plm-topo-ink);
  background: var(--plm-topo-surface);
  box-shadow: inset 0 0 0 1px var(--plm-topo-line);
  font-weight: 500;
}

.plm-stage {
  padding: 12px 20px 16px;
  background: var(--plm-topo-bg);
}

.plm-overview-grid,
[data-visualization-layout="primary"] {
  display: grid;
  grid-template-columns: minmax(0, 1.32fr) minmax(420px, 1fr);
  align-items: stretch;
  gap: 14px;
  height: 100%;
  min-height: 0;
}

[data-visualization-layout="primary"] > * {
  min-width: 0;
  min-height: 0;
}

/* 3. \u5DE6\u4FA7\u56FE\u8C31\u5BB9\u5668\uFF08Letta \u6781\u51C0 8px \u5706\u89D2\u7EC6\u6846 + \u60AC\u6D6E\u5FAE\u63A7\u4EF6\uFF09 */
[data-visualization="graph-console"] {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  min-width: 0;
  color: var(--memory-scene-fg);
}

.memory-graph-surface,
[data-visualization="view-stage"] {
  position: relative;
  isolation: isolate;
  flex: 1 1 auto;
  min-height: 460px;
  display: flex;
  overflow: hidden;
  border: 1px solid var(--plm-topo-line);
  border-radius: 8px;
  background: var(--memory-scene-canvas);
}

[data-visualization="view-stage"] > * {
  position: relative;
  z-index: 1;
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
}

/* \u753B\u5E03\u9876\u90E8\u60AC\u6D6E\u8F7B\u91CF\u641C\u7D22/\u7B5B\u9009/3D\u5207\u6362\u5FAE\u6761\uFF08\u4E0D\u6324\u5360\u4E3B\u753B\u9762\uFF09 */
.plm-canvas-float-top {
  position: absolute;
  top: 10px;
  left: 10px;
  right: 10px;
  z-index: 6;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  pointer-events: none;
}

.plm-canvas-float-group {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  pointer-events: auto;
  max-width: 100%;
}

.plm-float-input,
.plm-float-select {
  height: 28px;
  padding: 0 9px;
  border: 1px solid var(--plm-topo-line);
  border-radius: 5px;
  background: color-mix(in srgb, var(--memory-scene-canvas) 88%, transparent);
  backdrop-filter: blur(8px);
  color: var(--plm-topo-ink);
  font-size: 12px;
  outline: none;
  transition: border-color 140ms ease;
}

.plm-float-input {
  width: 168px;
}

.plm-float-input:focus,
.plm-float-select:focus {
  border-color: var(--memory-scene-accent);
}

.plm-float-input::placeholder {
  color: var(--plm-topo-ink-3);
}

.plm-float-pill-switch {
  display: inline-flex;
  padding: 2px;
  border: 1px solid var(--plm-topo-line);
  border-radius: 5px;
  background: color-mix(in srgb, var(--memory-scene-canvas) 88%, transparent);
  backdrop-filter: blur(8px);
}

.plm-float-pill-switch button {
  height: 22px;
  padding: 0 9px;
  border: 0;
  border-radius: 3px;
  background: transparent;
  color: var(--plm-topo-ink-2);
  font: 11px/1 var(--plm-mono);
  cursor: pointer;
}

.plm-float-pill-switch button.is-active {
  background: var(--plm-topo-surface);
  color: var(--plm-topo-ink);
  box-shadow: inset 0 0 0 1px var(--plm-topo-line);
  font-weight: 600;
}

.plm-float-crumb-bar {
  position: absolute;
  top: 44px;
  left: 10px;
  z-index: 6;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 8px;
  border: 1px solid var(--plm-topo-line);
  border-radius: 5px;
  background: color-mix(in srgb, var(--memory-scene-canvas) 90%, transparent);
  backdrop-filter: blur(8px);
  font: 11px/1.2 var(--plm-mono);
  color: var(--plm-topo-ink-3);
}

.plm-float-crumb-bar button {
  border: 0;
  background: transparent;
  color: var(--plm-topo-ink-2);
  font: inherit;
  cursor: pointer;
  padding: 1px 4px;
  border-radius: 3px;
}

.plm-float-crumb-bar button:hover,
.plm-float-crumb-bar button.is-current {
  color: var(--plm-topo-ink);
  background: var(--plm-hover);
}

/* Letta \u540C\u6B3E\u5DE6\u4E0B\u89D2\u4E09\u5217\u6BD4\u4F8B\u56FE\u4F8B\uFF08\u8282\u70B9 | \u6587\u4EF6\u957F\u5EA6 10k\xB75k\xB70k | \u5730\u56FE \u5F15\u7528\xB7\u5206\u7EC4\uFF09 */
.plm-letta-legend {
  position: absolute;
  left: 12px;
  bottom: 12px;
  z-index: 5;
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 9px 12px;
  border: 1px solid var(--plm-topo-line);
  border-radius: 6px;
  background: color-mix(in srgb, var(--memory-scene-canvas) 90%, transparent);
  backdrop-filter: blur(10px);
  color: var(--plm-topo-ink-2);
  font-size: 10.5px;
  line-height: 1.3;
  pointer-events: none;
}

.plm-letta-legend-col {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.plm-letta-legend-head {
  color: var(--plm-topo-ink);
  font-weight: 500;
  font-size: 10.5px;
  margin-bottom: 1px;
}

.plm-letta-legend-row {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
}

.plm-letta-dot-slot {
  width: 20px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.plm-letta-dot {
  border-radius: 999px;
  border: 1px solid var(--memory-scene-ring);
  display: inline-block;
  flex-shrink: 0;
  box-sizing: border-box;
}

.plm-letta-line-sample {
  width: 22px;
  height: 0;
  border-top: 1px solid var(--memory-scene-fg-dim);
}

.plm-letta-box-sample {
  width: 18px;
  height: 11px;
  border: 1px solid var(--memory-scene-boundary);
  border-radius: 2px;
}

/* \u53F3\u4E0B\u89D2 Letta \u6781\u7B80\u7F29\u653E\u6309\u94AE\u6808 */
.plm-letta-zoom {
  position: absolute;
  right: 12px;
  bottom: 12px;
  z-index: 5;
  display: flex;
  flex-direction: column;
  border: 1px solid var(--plm-topo-line);
  border-radius: 6px;
  background: color-mix(in srgb, var(--memory-scene-canvas) 92%, transparent);
  backdrop-filter: blur(8px);
  overflow: hidden;
}

.plm-letta-zoom button {
  width: 30px;
  height: 28px;
  border: 0;
  border-bottom: 1px solid var(--plm-topo-line);
  background: transparent;
  color: var(--plm-topo-ink-2);
  font: 13px/1 var(--plm-mono);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background 120ms ease, color 120ms ease;
}

.plm-letta-zoom button:last-child {
  border-bottom: 0;
}

.plm-letta-zoom button:hover,
.plm-letta-zoom button.is-active {
  background: var(--plm-hover);
  color: var(--plm-topo-ink);
}

.plm-letta-zoom button.is-small-txt {
  font-size: 9.5px;
  font-weight: 600;
}

/* 3D \u4E16\u754C\u5BB9\u5668 */
[data-visualization="world-shell"] {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: transparent;
}

[data-visualization="world-canvas"] {
  position: absolute;
  inset: 0;
  z-index: 1;
}

[data-visualization="world-canvas"] canvas {
  display: block;
  width: 100%;
  height: 100%;
}

[data-visualization="cluster-overlay"],
[data-visualization="node-overlay"] {
  position: absolute;
  inset: 0;
  z-index: 3;
  overflow: hidden;
  pointer-events: none;
}

.plm-space3d-wrap {
  position: relative;
  width: 100%;
  height: 100%;
  background-image: radial-gradient(circle, var(--memory-scene-boundary) 0.6px, transparent 0.85px);
  background-size: 20px 20px;
}

.plm-space3d-wrap .plm-3d-label {
  position: absolute;
  top: 0;
  left: 0;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  max-width: 164px;
  padding: 2px 6px;
  border: 1px solid transparent;
  border-radius: 3px;
  background: color-mix(in srgb, var(--memory-scene-canvas) 78%, transparent);
  color: var(--memory-scene-fg-muted);
  font: 10px/1.25 var(--plm-mono);
  white-space: nowrap;
  pointer-events: auto;
  cursor: pointer;
  transition: opacity 180ms ease, color 140ms ease, border-color 140ms ease;
}

.plm-space3d-wrap .plm-3d-label:hover,
.plm-space3d-wrap .plm-3d-label.is-active {
  color: var(--memory-scene-fg);
  border-color: var(--memory-scene-accent);
  background: color-mix(in srgb, var(--memory-scene-canvas) 95%, transparent);
  z-index: 9;
}

.plm-space3d-wrap .plm-3d-label.is-highlighted {
  color: var(--memory-scene-fg);
  border-color: var(--memory-scene-secondary);
}

.plm-space3d-wrap .plm-3d-label.is-dimmed {
  opacity: 0 !important;
  pointer-events: none;
}

.plm-3d-label-title {
  overflow: hidden;
  text-overflow: ellipsis;
}

.plm-3d-label-count {
  color: var(--memory-scene-accent);
  font-size: 9px;
  font-weight: 600;
}

.plm-sector-tag {
  position: absolute;
  top: 0;
  left: 0;
  color: var(--memory-scene-fg-dim);
  font: 700 10.5px/1 var(--plm-mono);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  pointer-events: none;
  white-space: nowrap;
}

.plm-hover-card {
  position: absolute;
  top: 48px;
  left: 12px;
  z-index: 6;
  max-width: 260px;
  padding: 8px 10px;
  border: 1px solid var(--plm-topo-line);
  border-radius: 6px;
  background: color-mix(in srgb, var(--memory-scene-canvas) 94%, transparent);
  backdrop-filter: blur(10px);
  color: var(--plm-topo-ink);
  font-size: 11.5px;
  pointer-events: none;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.14);
}

.plm-hover-card-path {
  font-family: var(--plm-mono);
  font-size: 10px;
  color: var(--memory-scene-accent);
  margin-bottom: 2px;
}

.plm-hover-card-title {
  font-weight: 600;
  font-size: 12.5px;
  margin-bottom: 2px;
}

.plm-hover-card-meta {
  font-family: var(--plm-mono);
  font-size: 10px;
  color: var(--plm-topo-ink-3);
}

.memory-graph-empty {
  width: 100%;
  min-height: 300px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 24px;
  color: var(--plm-topo-ink-2);
  text-align: center;
  font-size: 12.5px;
}

.memory-graph-visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
}

/* 4. \u53F3\u4FA7\u300C\u6700\u8FD1\u7684\u5185\u5B58\u66F4\u6539 \xD7 \u5F85\u5BA1\u77EB\u6B63\u300D\u9762\u677F\uFF081:1 \u5BF9\u6807 Letta \u89C6\u89C9\u5BC6\u5EA6\u4E0E\u7559\u767D\uFF09 */
.plm-deck-pane {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  border: 1px solid var(--plm-topo-line);
  border-radius: 8px;
  background: var(--plm-topo-panel);
  overflow: hidden;
}

.plm-deck-tabs {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 12px;
  border-bottom: 1px solid var(--plm-topo-line);
  background: var(--plm-topo-panel);
}

.plm-deck-tab-group {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.plm-deck-tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 26px;
  padding: 0 9px;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--plm-topo-ink-2);
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  transition: background 120ms ease, color 120ms ease;
}

.plm-deck-tab:hover {
  color: var(--plm-topo-ink);
  background: var(--plm-hover);
}

.plm-deck-tab.is-active {
  color: var(--plm-topo-ink);
  background: var(--plm-topo-surface);
  font-weight: 600;
}

.plm-deck-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 17px;
  height: 16px;
  padding: 0 5px;
  border-radius: 999px;
  background: var(--plm-hover);
  color: var(--plm-topo-ink-2);
  font: 10px/1 var(--plm-mono);
}

.plm-deck-count.is-alert {
  background: var(--plm-topo-amber);
  color: #ffffff;
  font-weight: 600;
}

.plm-deck-icon-btn {
  width: 26px;
  height: 26px;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--plm-topo-ink-3);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background 120ms ease, color 120ms ease;
}

.plm-deck-icon-btn:hover {
  background: var(--plm-hover);
  color: var(--plm-topo-ink);
}

.plm-deck-body {
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* \u7EAF SVG 26 \u5468\u7D27\u51D1\u70ED\u529B\u56FE\u533A\uFF08\u5BF9\u6807 Letta \u9876\u90E8\uFF09 */
.plm-deck-heatmap {
  flex: 0 0 auto;
  padding: 8px 14px 10px;
  border-bottom: 1px solid var(--plm-topo-line);
  background: var(--plm-topo-panel);
}

.plm-heatmap-svg {
  width: 100%;
  height: auto;
  display: block;
  user-select: none;
  overflow: visible;
}

.plm-heatmap-svg rect.is-clickable {
  cursor: pointer;
}

.plm-heatmap-svg rect.is-clickable:hover {
  stroke: var(--plm-topo-ink);
  stroke-width: 1;
}

.plm-heatmap-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 6px;
  font-size: 11px;
  color: var(--plm-topo-ink-3);
}

.plm-heatmap-scale {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 10.5px;
}

.plm-heatmap-swatch {
  width: 10px;
  height: 10px;
  border-radius: 2px;
  display: inline-block;
}

.plm-pending-banner {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 7px 14px;
  border-bottom: 1px solid var(--plm-topo-line);
  background: var(--plm-topo-amber-soft);
  color: var(--plm-topo-ink);
  font-size: 12px;
}

.plm-pending-banner strong {
  color: var(--plm-topo-amber);
  font-family: var(--plm-mono);
}

/* \u4E0B\u534A\u90E8\u5206\uFF1ALetta \u5DE6\u53F3\u5206\u680F\uFF08\u8D2F\u901A\u65F6\u95F4\u8F74 34% + \u53F3\u4FA7 Diff 100% \u5403\u6EE1\u5269\u4F59\u7A7A\u95F4\uFF09 */
.plm-history-split {
  flex: 1 1 auto;
  min-height: 0;
  width: 100%;
  display: grid;
  grid-template-columns: minmax(152px, 34%) minmax(0, 1fr);
  overflow: hidden;
}

.plm-commits {
  position: relative;
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  border-right: 1px solid var(--plm-topo-line);
  background: var(--plm-topo-panel);
  padding: 6px;
  gap: 1px;
}

.plm-commit-row {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
  padding: 8px 10px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--plm-topo-ink-2);
  text-align: left;
  cursor: pointer;
  overflow: hidden;
  transition: background 120ms ease, color 120ms ease;
}

/* \u8D2F\u901A\u5782\u76F4\u65F6\u95F4\u8F74\u7EC6\u7EBF\uFF08\u7A7F\u8FC7\u6240\u6709\u8282\u70B9\u5706\u5FC3\uFF09 */
.plm-commit-row::before {
  content: "";
  position: absolute;
  left: 16.5px;
  top: 0;
  bottom: 0;
  width: 1px;
  background: var(--plm-topo-line);
  pointer-events: none;
}

.plm-commit-row:first-child::before {
  top: 15px;
}

.plm-commit-row:last-child::before {
  bottom: calc(100% - 15px);
}

.plm-commit-row:hover {
  background: var(--plm-hover);
  color: var(--plm-topo-ink);
}

.plm-commit-row.active {
  background: var(--plm-topo-surface);
  color: var(--plm-topo-ink);
}

/* Letta \u540C\u6B3E\u53CC\u5708\u9776\u5FC3\u9009\u4E2D\u6307\u793A\u70B9\uFF08\u4E25\u683C\u538B\u5728\u8D2F\u901A\u7AD6\u8F74\u4E0A\uFF09 */
.plm-commit-dot-wrap {
  position: relative;
  z-index: 1;
  width: 14px;
  height: 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-top: 1px;
}

.plm-commit-bullseye {
  width: 13px;
  height: 13px;
  border-radius: 999px;
  background: rgba(239, 68, 68, 0.22);
  border: 1px solid rgba(239, 68, 68, 0.55);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.plm-commit-bullseye::after {
  content: "";
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: #ef4444;
}

.plm-commit-idle-dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: var(--plm-topo-line-strong);
  box-shadow: 0 0 0 2px var(--plm-topo-panel);
}

.plm-commit-content {
  min-width: 0;
  flex: 1 1 0%;
  display: flex;
  flex-direction: column;
  gap: 2px;
  overflow: hidden;
}

.plm-commit-msg {
  font-size: 12px;
  line-height: 1.38;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.plm-commit-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: var(--plm-topo-ink-3);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* \u6765\u6E90\u5FBD\u7AE0 */
.plm-src-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11.5px;
  font-weight: 500;
  color: var(--plm-topo-ink-2);
  white-space: nowrap;
}

.plm-src-badge.is-dream { color: var(--plm-topo-ok); }
.plm-src-badge.is-scribe { color: var(--plm-topo-cyan); }
.plm-src-badge.is-import { color: var(--plm-topo-amber); }
.plm-src-badge.is-rollback { color: var(--plm-topo-alert); }

.plm-diff-pane {
  display: flex;
  flex-direction: column;
  width: 100%;
  box-sizing: border-box;
  min-width: 0;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 12px 14px;
  gap: 12px;
  background: var(--plm-topo-panel);
}

.plm-diff-meta {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--plm-topo-line);
}

.plm-copy-hash-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 6px;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--plm-topo-ink-3);
  font: 11.5px/1.2 var(--plm-mono);
  cursor: pointer;
  flex-shrink: 0;
}

.plm-copy-hash-btn:hover {
  background: var(--plm-hover);
  color: var(--plm-topo-ink);
}

.plm-diff-item {
  border: 1px solid var(--plm-topo-line);
  border-radius: 6px;
  background: var(--plm-topo-bg);
  overflow: hidden;
  flex-shrink: 0;
}

.plm-diff-item-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 11px;
  background: var(--plm-topo-surface);
  border-bottom: 1px solid var(--plm-topo-line);
  cursor: pointer;
}

.plm-diff-path {
  font: 12px/1.35 var(--plm-mono);
  font-weight: 600;
  color: var(--plm-topo-ink);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.plm-diff-head-actions {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.plm-diff-act-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--plm-topo-ink-3);
  cursor: pointer;
  transition: background 120ms ease, color 120ms ease;
}

.plm-diff-act-btn:hover,
.plm-diff-act-btn.is-active {
  background: var(--plm-hover);
  color: var(--plm-topo-ink);
}

.plm-diff-body {
  font: 12px/1.65 var(--plm-mono);
  overflow-x: auto;
  padding: 4px 0;
}

.plm-diff-line {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 1.5px 12px 1.5px 10px;
  border-left: 2.5px solid transparent;
  white-space: pre-wrap;
  overflow-wrap: break-word;
  word-break: normal;
}

.plm-diff-line.add {
  background: var(--plm-diff-add-bg);
  color: var(--plm-diff-add-fg);
  border-left-color: var(--plm-topo-ok);
}

.plm-diff-line.del {
  background: var(--plm-diff-del-bg);
  color: var(--plm-diff-del-fg);
  border-left-color: var(--plm-topo-alert);
}

.plm-diff-line.hunk {
  background: var(--plm-topo-surface);
  color: var(--plm-topo-ink-3);
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", sans-serif;
  font-size: 11.5px;
  padding: 5px 12px;
  border-left: 0;
  border-top: 1px solid var(--plm-topo-line);
  border-bottom: 1px solid var(--plm-topo-line);
}

.plm-ln {
  min-width: 30px;
  text-align: right;
  color: var(--plm-topo-ink-3);
  opacity: 0.65;
  white-space: nowrap;
  user-select: none;
  flex-shrink: 0;
  font-variant-numeric: tabular-nums;
}

.plm-diff-bold {
  color: #eab308;
  font-weight: 600;
}

body:not([data-ds-dark-theme]) .plm-diff-bold {
  color: #b45309;
}

/* \u5FEB\u901F\u5185\u8054\u77EB\u6B63\u53CD\u9988\u8F93\u5165\u6846 */
.plm-inline-correct {
  display: flex;
  gap: 6px;
  padding: 7px 10px;
  border-top: 1px solid var(--plm-topo-line);
  background: var(--plm-topo-panel);
}

.plm-inline-correct input {
  flex: 1;
  min-width: 0;
  height: 28px;
  padding: 0 9px;
  border: 1px solid var(--plm-topo-line);
  border-radius: 4px;
  background: var(--plm-topo-bg);
  color: var(--plm-topo-ink);
  font-size: 12px;
  outline: none;
}

.plm-inline-correct input:focus {
  border-color: var(--plm-topo-amber);
}

/* \u5F85\u5BA1\u77EB\u6B63\u4E0E\u77EB\u6B63\u89C4\u5219\u9762\u677F */
.plm-review-panel {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.plm-review-card {
  border: 1px solid var(--plm-topo-line);
  border-left: 2.5px solid var(--plm-topo-amber);
  border-radius: 6px;
  background: var(--plm-topo-bg);
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.plm-review-card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.plm-review-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.plm-memory-limits-drawer {
  position: absolute;
  top: 48px;
  right: 20px;
  z-index: 30;
  width: 340px;
  max-height: 420px;
  overflow-y: auto;
  border: 1px solid var(--plm-topo-line);
  border-radius: 8px;
  background: var(--plm-topo-panel);
  padding: 12px 14px;
  box-shadow: 0 14px 34px rgba(0, 0, 0, 0.24);
}

/* \u54CD\u5E94\u5F0F\u9002\u914D */
@media (max-width: 1120px) {
  .plm-overview-grid,
  [data-visualization-layout="primary"] {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: minmax(460px, 56vh) minmax(420px, 58vh);
    overflow-y: auto;
  }
}

@media (max-width: 680px) {
  .plm-history-split {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: 160px minmax(0, 1fr);
  }
  .plm-commits {
    border-right: 0;
    border-bottom: 1px solid var(--plm-topo-line);
  }
}

.memory-graph-renderer {
  overscroll-behavior: contain;
  touch-action: none;
}

/* 6. \u8BB0\u5FC6\u6587\u4EF6\u5185\u8054\u94FE\u63A5\u4E0E Diff \u94FE\u63A5\u8272\u5F69\u7CFB\u7EDF\uFF08\u83B1\u8335\u6D4B\u7ED8\u9752 / \u6838\u5FC3\u7425\u73C0 / \u6B7B\u94FE\u544A\u8B66\uFF09 */
.plm-md-link {
  --plm-link-accent: var(--plm-topo-cyan);
  display: inline;
  padding: 0 3px;
  margin: 0 1px;
  border: 0;
  border-bottom: 1px solid color-mix(in srgb, var(--plm-link-accent) 55%, transparent);
  border-radius: 1px;
  background: color-mix(in srgb, var(--plm-link-accent) 10%, transparent);
  color: var(--plm-link-accent);
  font: inherit;
  font-weight: 500;
  text-decoration: none;
  cursor: pointer;
  transition: background 120ms ease, border-color 120ms ease, color 120ms ease;
}

.plm-md-link:hover {
  background: color-mix(in srgb, var(--plm-link-accent) 18%, transparent);
  border-bottom-color: var(--plm-link-accent);
}

body[data-ds-dark-theme] .plm-md-link,
:root[data-theme="dark"] .plm-md-link {
  color: color-mix(in srgb, var(--plm-link-accent) 72%, #ffffff);
  background: color-mix(in srgb, var(--plm-link-accent) 16%, transparent);
  border-bottom-color: color-mix(in srgb, var(--plm-link-accent) 68%, #ffffff);
}

.plm-md-link-kind {
  display: inline-block;
  margin-right: 4px;
  padding: 0 3px;
  border: 1px solid color-mix(in srgb, currentColor 40%, transparent);
  border-radius: 1px;
  font-family: var(--plm-mono);
  font-size: 0.72em;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  vertical-align: 1px;
  opacity: 0.85;
}

.plm-md-anchor-hit {
  background: var(--plm-topo-amber-soft);
  border-left: 2px solid var(--plm-topo-amber);
  padding-left: 8px;
  border-radius: 1px;
}

/* 7. \u65B9\u6848 C\uFF1A\u539F\u4F4D\u6587\u4EF6\u9605\u8BFB\u62BD\u5C49\uFF08\u9ED8\u8BA4\u53F3\u4FA7\u6ED1\u51FA\u4E0D\u906E\u56FE\u8C31\uFF09+ \u4E00\u952E\u5207\u6362\u5C45\u4E2D\u5BBD\u5E45\u5F39\u7A97 */
.plm-qv-overlay {
  position: absolute;
  inset: 0;
  z-index: 40;
  pointer-events: none;
  display: flex;
  justify-content: flex-end;
  align-items: stretch;
}

.plm-qv-overlay.is-modal {
  position: fixed;
  z-index: 95;
  pointer-events: auto;
  justify-content: center;
  align-items: center;
  padding: 24px;
  background: rgba(8, 10, 14, 0.56);
  backdrop-filter: blur(4px);
}

.plm-qv-panel {
  pointer-events: auto;
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  background: var(--plm-topo-panel);
  border: 1px solid var(--plm-topo-line);
  color: var(--plm-topo-ink);
  overflow: hidden;
  transition: width 180ms ease, max-width 180ms ease, border-radius 180ms ease;
}

.plm-qv-panel.is-drawer {
  width: min(560px, 47%);
  height: 100%;
  border-right: 0;
  border-top: 0;
  border-bottom: 0;
  border-left: 1px solid var(--plm-topo-line-strong);
  box-shadow: -12px 0 36px rgba(0, 0, 0, 0.24);
}

.plm-qv-panel.is-modal {
  width: min(820px, 92vw);
  height: min(84vh, 760px);
  border-radius: 10px;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.42);
}

.plm-qv-head {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 11px 16px;
  border-bottom: 1px solid var(--plm-topo-line);
  background: var(--plm-topo-bg);
}

.plm-qv-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  flex: 1;
}

.plm-qv-path {
  font: 600 13px/1.3 var(--plm-mono);
  color: var(--plm-topo-ink);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.plm-qv-actions {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.plm-qv-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 18px 22px 24px;
  display: flex;
  flex-direction: column;
}

.plm-qv-editor {
  flex: 1 1 auto;
  width: 100%;
  min-height: 360px;
  border: 0;
  outline: none;
  resize: none;
  background: transparent;
  color: var(--plm-topo-ink);
  font: 12.5px/1.7 var(--plm-mono);
}

@media (max-width: 960px) {
  .plm-qv-panel.is-drawer {
    width: min(560px, 88%);
  }
}

/* 8. \u6574\u7406\u8BB0\u5FC6 / \u7BA1\u7406 AI \u5F39\u7A97\u4E0E\u5B50\u89C6\u56FE\u7EDF\u4E00 4 \u7EA7\u6587\u5B57\u6392\u7248\u7CFB\u7EDF */
.plm-org-modal {
  border-radius: 10px;
  border: 1px solid var(--plm-border);
  background: var(--plm-bg);
  box-shadow: 0 22px 60px rgba(0, 0, 0, 0.24);
  overflow: hidden;
}

body[data-ds-dark-theme] .plm-org-modal,
:root[data-theme="dark"] .plm-org-modal {
  background: #141619;
  border-color: rgba(255, 255, 255, 0.1);
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.56);
}

.plm-org-modal .plm-modal-head {
  padding: 18px 24px 0;
  border-bottom: 1px solid var(--plm-hairline);
}

.plm-org-modal .plm-modal-title {
  font-size: 16px;
  font-weight: 600;
  letter-spacing: -0.015em;
}

.plm-org-modal .plm-modal-body {
  padding: 20px 24px 24px;
  gap: 16px;
}

.plm-org-card {
  padding: 14px 16px;
  border: 1px solid var(--plm-hairline);
  border-radius: 8px;
  background: var(--plm-surface);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.plm-org-report {
  padding: 14px 16px;
  border: 1px solid var(--plm-hairline);
  border-radius: 8px;
  background: var(--plm-bg);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.plm-org-report.is-pending {
  border-left: 2.5px solid var(--plm-topo-amber, #3b66f5);
}

.plm-org-quote {
  padding: 8px 11px;
  border-radius: 6px;
  background: var(--plm-surface);
  border-left: 2px solid var(--plm-border-strong);
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--plm-fg-2);
}

.plm-org-diff-box {
  border: 1px solid var(--plm-hairline);
  border-radius: 6px;
  background: var(--plm-surface);
  overflow: hidden;
}

.plm-org-diff-head {
  padding: 8px 11px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  cursor: pointer;
  font-size: 12.5px;
}

.plm-org-diff-lines {
  padding: 6px 11px 8px;
  border-top: 1px solid var(--plm-hairline);
  background: var(--plm-bg);
  font: 11.5px/1.6 var(--plm-mono);
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.plm-health-bar {
  width: 100%;
  height: 5px;
  border-radius: 999px;
  background: var(--plm-hairline);
  overflow: hidden;
}

.plm-health-fill {
  height: 100%;
  border-radius: 999px;
  background: var(--plm-success);
  transition: width 220ms ease;
}

.plm-health-fill.is-warn { background: var(--plm-warning); }
.plm-health-fill.is-danger { background: var(--plm-danger); }

/* \u5B50\u89C6\u56FE\u7EDF\u4E00 4 \u7EA7\u6587\u5B57\u5C42\u7EA7 */
.plm-view-h2 {
  font-size: 15px;
  font-weight: 600;
  line-height: 1.35;
  color: var(--plm-fg);
}

.plm-view-body {
  font-size: 13px;
  line-height: 1.65;
  color: var(--plm-fg-2);
}

.plm-view-meta {
  font-size: 11.5px;
  line-height: 1.45;
  color: var(--plm-fg-3);
  font-variant-numeric: tabular-nums;
}

/* 9. GPU \u5408\u6210\u5C42\u52A8\u6548\uFF1A\u56FE\u8C31\u7EFD\u653E\u3001WebGL2 \u5149\u8C31\u6563\u5C04\u53E0\u5C42\u3001\u62BD\u5C49/\u5F39\u7A97\u8FC7\u6E21 */
.plm-prismatic-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 3;
}

@keyframes plm-region-bloom {
  0% {
    opacity: 0;
    transform: scale(0.96);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes plm-edge-bloom {
  0% {
    opacity: 0;
  }
  100% {
    opacity: 1;
  }
}

@keyframes plm-drawer-in {
  0% {
    opacity: 0;
    transform: translate3d(28px, 0, 0);
  }
  100% {
    opacity: 1;
    transform: translate3d(0, 0, 0);
  }
}

@keyframes plm-modal-in {
  0% {
    opacity: 0;
    transform: scale(0.96) translate3d(0, 8px, 0);
  }
  100% {
    opacity: 1;
    transform: scale(1) translate3d(0, 0, 0);
  }
}

.plm-graph-svg g[data-node]:focus {
  outline: none;
}

.plm-graph-svg g[data-node]:focus-visible circle:first-of-type {
  stroke: var(--memory-scene-accent);
  stroke-width: 1.5;
}

.plm-graph-region-group {
  transform-box: fill-box;
  transform-origin: center;
  animation: plm-region-bloom 320ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.plm-graph-edges-layer {
  animation: plm-edge-bloom 360ms ease-out 60ms both;
}

.plm-qv-panel.is-drawer {
  animation: plm-drawer-in 240ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.plm-qv-panel.is-modal {
  animation: plm-modal-in 220ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

@media (prefers-reduced-motion: reduce) {
  .plm-graph-region-group,
  .plm-graph-edges-layer,
  .plm-qv-panel.is-drawer,
  .plm-qv-panel.is-modal {
    animation: none !important;
  }
}

.plm-md-link.is-core {
  color: var(--plm-topo-amber);
  background: color-mix(in srgb, var(--plm-topo-amber) 9%, transparent);
  border-bottom-color: color-mix(in srgb, var(--plm-topo-amber) 58%, transparent);
}

.plm-md-link.is-core:hover {
  background: var(--plm-topo-amber-soft);
  border-bottom-color: var(--plm-topo-amber);
}

.plm-md-link.is-missing {
  color: var(--plm-topo-alert);
  background: color-mix(in srgb, var(--plm-topo-alert) 7%, transparent);
  border-bottom: 1px dashed color-mix(in srgb, var(--plm-topo-alert) 65%, transparent);
}

.plm-md-link.is-external {
  color: var(--plm-primary);
  background: transparent;
  border-bottom: 1px solid color-mix(in srgb, var(--plm-primary) 45%, transparent);
}

.plm-md-link-path {
  margin-left: 4px;
  font-family: var(--plm-mono);
  font-size: 0.85em;
  opacity: 0.72;
}

.plm-diff-link {
  display: inline;
  padding: 0 2px;
  border: 0;
  border-bottom: 1px solid currentColor;
  background: transparent;
  color: var(--plm-topo-cyan);
  font: inherit;
  cursor: pointer;
  text-align: left;
}

.plm-diff-link.is-core {
  color: var(--plm-topo-amber);
}

.plm-diff-link.is-missing {
  color: var(--plm-topo-alert);
  border-bottom-style: dashed;
}

.plm-diff-link:hover {
  background: color-mix(in srgb, currentColor 14%, transparent);
}

/* \u63A5\u6536\u8282\u70B9\u7684\u5C4F\u5E55\u7A7A\u95F4\u6DB2\u6001\u73BB\u7483\u900F\u955C\u5C42\uFF08z-index: 2\uFF0C\u4F4D\u4E8E SVG \u4E4B\u4E0A\u3001WebGL2 \u68F1\u955C\u5F69\u5149\u4E4B\u4E0B\uFF0C\u53EA\u626D\u66F2\u53CD\u8272\u5E95\u5C42\u56FE\u6848\u4E0D\u6C61\u67D3\u5F69\u8272\u5149\u73AF\uFF09 */
.plm-arrival-overlay {
  position: absolute;
  inset: 0;
  z-index: 2;
  overflow: hidden;
  pointer-events: none;
}
.plm-lens-ring {
  position: absolute;
  display: block;
  border-radius: 50%;
  clip-path: circle(50% at 50% 50%);
  transform: translate(-50%, -50%);
  /* \u7EAF\u51C0\u6DB2\u6001\u73BB\u7483\u51F8\u900F\u955C\u6298\u5C04\u626D\u66F2\uFF08\u79FB\u9664\u53CD\u8272\uFF0C\u4E13\u6CE8\u901A\u900F\u6C34\u6CE2\u653E\u5927\u4E0E\u62C9\u626F\u8D28\u611F\uFF09 */
  backdrop-filter: url(#plm-wave-lens) contrast(1.06) saturate(1.18);
  -webkit-backdrop-filter: url(#plm-wave-lens) contrast(1.06) saturate(1.18);
  will-change: width, height, opacity;
  pointer-events: none;
}
@media (prefers-reduced-motion: reduce) {
  .plm-lens-ring { display: none !important; }
}

.plm-org-modal .plm-org-fold {
  padding: 10px 0;
  border-top: 1px solid var(--plm-hairline);
  font-size: 13px;
  line-height: 1.6;
  overflow-wrap: anywhere;
}
.plm-org-modal .plm-org-fold > summary { cursor: pointer; font-weight: 500; }
.plm-org-fold > summary small { float: right; color: var(--plm-fg-3); font-weight: 400; }
.plm-org-options { display: grid; gap: 12px; margin-top: 12px; min-width: 0; }
.plm-org-options .plm-select { max-width: 100%; min-width: 0; }
.plm-org-change { padding: 10px; border-radius: 8px; background: var(--plm-surface); }
.plm-org-change :is(del, ins) { display: block; white-space: pre-wrap; }
.plm-org-change del { color: var(--plm-fg-3); }
.plm-org-change ins { text-decoration: none; border-left: 2px solid currentColor; padding-left: 8px; }
.plm-org-modal .plm-org-card p { font-size: 13px; margin: 0; color: var(--plm-fg-2); }
`;var wn=require("react/jsx-runtime"),za="palimpsest-memory",Wt="palimpsest",Aa={zh:{panel:"\u8BB0\u5FC6",title:"\u8BB0\u5FC6"},en:{panel:"Memory",title:"Memory"}};function ko(){return(0,wn.jsxs)("svg",{width:"16",height:"16",viewBox:"0 0 16 16",fill:"none",stroke:"currentColor",strokeWidth:"1.4",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[(0,wn.jsx)("rect",{x:"3",y:"2.2",width:"10",height:"11.6",rx:"2"}),(0,wn.jsx)("path",{d:"M5.5 5.6h5"}),(0,wn.jsx)("path",{d:"M5.5 8.2h3.6"}),(0,wn.jsx)("circle",{cx:"6.2",cy:"11",r:"0.9",fill:"currentColor",stroke:"none"}),(0,wn.jsx)("circle",{cx:"9.8",cy:"11",r:"0.9",fill:"currentColor",stroke:"none"}),(0,wn.jsx)("path",{d:"M7.1 11h1.8"})]})}var No="palimpsest-ui",So=["slots","locale"];function Co(n){let t=l=>Aa.zh[l]||l;n.locale&&typeof n.locale.register=="function"&&(n.effect(()=>n.locale.register(Wt,Aa),"palimpsest: locale"),typeof n.locale.bind=="function"&&(t=n.locale.bind(Wt))),n.effect(()=>{if(typeof document>"u")return()=>{};let l=document.createElement("style");return l.dataset.palimpsestStyle="true",l.textContent=Ia,document.head.appendChild(l),()=>l.remove()},"palimpsest: styles"),n.effect(()=>{let l=n.locale?{locale:Wt}:{},s=[];return s.push(n.slots.inject("main",()=>n.slots.register({name:"main",key:za,...l},Bt))),s.push(n.slots.inject("sidebar.panellist",()=>n.slots.register({name:"sidebar.panellist",id:za,order:15,label:()=>t("panel"),...l},ko))),s.push(n.slots.inject("conversation.hero.options",()=>n.slots.register({name:"conversation.hero.options",id:"palimpsest-hero-mode",order:10,inject:d=>({sessionId:d}),...l},Sa))),s.push(n.slots.inject("conversation.input.left",()=>n.slots.register({name:"conversation.input.left",id:"palimpsest-composer-mode",order:20,inject:d=>({sessionId:d}),...l},Ca))),s.push(n.slots.inject("conversation.session.header.utilities",()=>n.slots.register({name:"conversation.session.header.utilities",id:"palimpsest-header-recall",order:-10,inject:d=>({sessionId:d}),...l},Ma))),s.push(n.slots.inject("sidebar.session.action",()=>n.slots.register({name:"sidebar.session.action",id:"palimpsest-selective-import",order:20,...l},ta))),()=>{for(let d=s.length-1;d>=0;d-=1)s[d]?.()}},"palimpsest: slots")}

return module.exports; } });
//# sourceMappingURL=client.js.map
