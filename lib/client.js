window.__ModuleLoader__.load({ id: "palimpsest", factory: (require) => {
var module = { exports: {} }; var exports = module.exports;
var va=Object.create;var it=Object.defineProperty;var ya=Object.getOwnPropertyDescriptor;var xa=Object.getOwnPropertyNames;var wa=Object.getPrototypeOf,ka=Object.prototype.hasOwnProperty;var Na=(n,a)=>{for(var s in a)it(n,s,{get:a[s],enumerable:!0})},Ot=(n,a,s,p)=>{if(a&&typeof a=="object"||typeof a=="function")for(let c of xa(a))!ka.call(n,c)&&c!==s&&it(n,c,{get:()=>a[c],enumerable:!(p=ya(a,c))||p.enumerable});return n};var Sa=(n,a,s)=>(s=n!=null?va(wa(n)):{},Ot(a||!n||!n.__esModule?it(s,"default",{value:n,enumerable:!0}):s,n)),Ca=n=>Ot(it({},"__esModule",{value:!0}),n);var po={};Na(po,{apply:()=>ro,inject:()=>so,name:()=>lo});module.exports=Ca(po);var Yo=require("react");var h=Sa(require("react"),1),ra=require("react-dom");async function E(n,a={},s={}){let p=s.signal||s.timeoutMs?new AbortController:null,c=()=>p?.abort();s.signal?.addEventListener("abort",c,{once:!0}),s.signal?.aborted&&c();let g=s.timeoutMs?setTimeout(c,s.timeoutMs):null;try{let y=await fetch("/api/palimpsest/rpc",{method:"POST",signal:p?.signal,headers:{"Content-Type":"application/json"},credentials:"same-origin",body:JSON.stringify({method:n,params:a})}),x=await y.text(),C=null;try{C=x?JSON.parse(x):null}catch{throw new Error(`\u8BF7\u6C42 ${n} \u5931\u8D25\uFF08HTTP ${y.status}\uFF0C\u670D\u52A1\u8FD4\u56DE\u4E86\u975E JSON \u54CD\u5E94\uFF09`)}if(!y.ok||!C?.ok){let I=new Error(C?.error||`\u8BF7\u6C42 ${n} \u5931\u8D25\uFF08HTTP ${y.status}\uFF09`);throw I.code=C?.code||"",I}return C.result}finally{clearTimeout(g),s.signal?.removeEventListener("abort",c)}}async function Wt(n,{bodyId:a="",signal:s}={}){let p={"Content-Type":"application/octet-stream","X-Palimpsest-Filename":encodeURIComponent(n.name||"export.zip")};a&&(p["X-Palimpsest-Body-Id"]=a);let c=await fetch("/api/palimpsest/upload",{method:"POST",headers:p,credentials:"same-origin",body:n,signal:s}),g=await c.text(),y=null;try{y=g?JSON.parse(g):null}catch{throw new Error(`\u4E0A\u4F20\u6587\u4EF6\u5931\u8D25\uFF08HTTP ${c.status}\uFF0C\u670D\u52A1\u8FD4\u56DE\u4E86\u975E JSON \u54CD\u5E94\uFF09`)}if(!c.ok||!y?.ok)throw new Error(y?.error||`\u4E0A\u4F20\u6587\u4EF6\u5931\u8D25\uFF08HTTP ${c.status}\uFF09`);return y.result}var A=require("react"),Kt=require("react-dom");function Ft({jobId:n,request:a,onUpdate:s,onConnectionChange:p=()=>{},onMissing:c=()=>{},intervalMs:g=800,maxRetryMs:y=5e3,schedule:x=setTimeout,unschedule:C=clearTimeout}){let I=!1,$=!1,u=null,f=null,M=0,m=!1,b=async()=>{if(I)return;if($){m=!0;return}$=!0,f=new AbortController;let v=!1;try{let S=await a(n,f.signal);if(I)return;M=0,p({connected:!0}),s(S),v=!["running","paused"].includes(S.status)}catch(S){if(I)return;S?.code==="IMPORT_JOB_NOT_FOUND"||/未找到对应的导入任务/.test(S?.message||"")?(v=!0,c(S)):(M+=1,p({connected:!1,failures:M,error:S}))}finally{if($=!1,v&&(I=!0),!I&&!v){let S=m?0:M?Math.min(y,g*2**Math.min(M,3)):g;m=!1,u=x(b,S)}}};return u=x(b,0),{refresh(){if(!I){if(u!==null&&C(u),u=null,$){m=!0;return}b()}},stop(){I=!0,u!==null&&C(u),f?.abort()}}}var Te=require("react");var J=require("react/jsx-runtime"),Ia=n=>({user:"\u7528\u6237",assistant:"\u52A9\u624B",system:"\u7CFB\u7EDF",tool:"\u5DE5\u5177",legacy:"\u5386\u53F2\u6863\u6848"})[n]||"\u539F\u6587",za=n=>({reading:"\u8BFB\u53D6\u4E2D",waiting:"\u7B49\u5F85\u5B50\u7A97\u53E3",complete:"\u5DF2\u5B8C\u6210",failed:"\u5F85\u91CD\u8BD5"})[n]||"\u53C2\u8003\u7A97\u53E3";function jt(n,a){return`${n.segmentIndex?`\u4E3B\u7A97\u53E3 ${n.segmentIndex}/${n.totalSegments||n.segmentIndex}`:`\u53C2\u8003\u7A97\u53E3 ${a+1}`}${n.splitPath?` \xB7 \u5B50\u7A97\u53E3 ${n.splitPath}`:""} \xB7 ${Number(n.totalChars||0).toLocaleString()} \u5B57\u7B26 \xB7 ${za(n.state)}`}function yt(n){if(!n)return"";let a=new Date(n);return Number.isNaN(a.getTime())?"":a.toLocaleString("zh-CN")}function xt({job:n,onHide:a}){let[s,p]=(0,Te.useState)(!0),[c,g]=(0,Te.useState)(""),[y,x]=(0,Te.useState)({id:"",offset:0}),[C,I]=(0,Te.useState)(null),[$,u]=(0,Te.useState)(!1),[f,M]=(0,Te.useState)(""),[m,b]=(0,Te.useState)(0),v=(0,Te.useRef)(null),S=n.previewDocuments||n.currentDocuments||[],D=new Map;for(let z of S){let B=z.conversationId||z.id;D.has(B)||D.set(B,[]),D.get(B).push(z)}let d=s?n.currentDocumentId||S[0]?.id||"":c,R=y.id===d?y.offset:0,Y=S.find(z=>z.id===d),O=C?.id===d&&C.offset===R?C:null,T=O||(s?C:null);(0,Te.useEffect)(()=>{if(M(""),!n.id||!d){u(!1);return}let z=!0,B=new AbortController;return u(!0),E("import:previewJobDocument",{jobId:n.id,documentId:d,offset:R},{signal:B.signal,timeoutMs:15e3}).then(W=>{z&&I(W)}).catch(W=>{z&&M(W.name==="AbortError"?"\u8BFB\u53D6\u539F\u6587\u8D85\u65F6\u6216\u8FDE\u63A5\u4E2D\u65AD\uFF0C\u8BF7\u91CD\u8BD5\u3002":W.message||"\u8BFB\u53D6\u539F\u6587\u5931\u8D25")}).finally(()=>{z&&u(!1)}),()=>{z=!1,B.abort()}},[n.id,d,R,m]),(0,Te.useEffect)(()=>{v.current&&(v.current.scrollTop=0)},[O]);let l=z=>x({id:d,offset:z}),N=!s&&d&&!Y;return(0,J.jsxs)("aside",{className:"plm-imp-run-preview","aria-label":"\u6B63\u5728\u5206\u6790\u7684\u804A\u5929\u539F\u6587",children:[(0,J.jsxs)("div",{className:"plm-import-preview-heading",children:[(0,J.jsxs)("div",{children:[(0,J.jsx)("strong",{children:"\u5206\u6790\u539F\u6587"}),(0,J.jsxs)("div",{className:"plm-field-hint",children:[n.sourceConversationCount||D.size," \u4E2A\u4F1A\u8BDD",n.sourceWindowCount?` \xB7 ${n.sourceWindowCount} \u4E2A\u4E3B\u7A97\u53E3`:""," \xB7 \u6309\u539F\u6587\u8303\u56F4\u5206\u6BB5\u663E\u793A"]})]}),(0,J.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm plm-btn-subtle",onClick:a,"aria-label":"\u6536\u8D77\u5206\u6790\u539F\u6587",children:"\u6536\u8D77"})]}),(0,J.jsxs)("label",{className:"plm-import-preview-follow",children:[(0,J.jsx)("input",{type:"checkbox",checked:s,onChange:z=>{p(z.target.checked),z.target.checked||g(d),x({id:"",offset:0})}}),"\u8DDF\u968F\u5F53\u524D\u5206\u6790"]}),d&&(0,J.jsxs)("label",{className:"plm-field",children:[(0,J.jsxs)("span",{className:"plm-field-label",children:["\u539F\u6587\u7A97\u53E3",S.length>1?`\uFF08${S.length} \u4E2A\u53EF\u67E5\u770B\u5206\u6BB5\uFF09`:""]}),(0,J.jsxs)("select",{className:"plm-input","aria-label":"\u9009\u62E9\u5206\u6790\u539F\u6587",value:d,onChange:z=>{p(!1),g(z.target.value),x({id:"",offset:0})},children:[[...D.values()].map((z,B)=>(0,J.jsx)("optgroup",{label:`${z[0].title} \xB7 \u4F1A\u8BDD ${B+1}`,children:z.map((W,V)=>(0,J.jsx)("option",{value:W.id,children:jt(W,V)},W.id))},z[0].conversationId||z[0].id)),N&&(0,J.jsx)("option",{value:d,children:O?.title||"\u5DF2\u9009\u62E9\u7684\u804A\u5929\u7A97\u53E3"})]})]}),(0,J.jsxs)("div",{className:"plm-import-preview-content",ref:v,"aria-busy":$,tabIndex:0,"aria-label":"\u804A\u5929\u539F\u6587\u5185\u5BB9",children:[!d&&(0,J.jsx)("div",{className:"plm-import-preview-empty",role:"status",children:"\u5F53\u524D\u9636\u6BB5\u5C1A\u672A\u63D0\u4F9B\u539F\u6587\uFF0C\u5F00\u59CB\u8BFB\u53D6\u540E\u4F1A\u81EA\u52A8\u663E\u793A\u3002"}),$&&!T&&(0,J.jsx)("div",{className:"plm-import-preview-empty",role:"status",children:"\u6B63\u5728\u8BFB\u53D6\u804A\u5929\u539F\u6587\u2026"}),f&&(0,J.jsxs)("div",{className:"plm-import-preview-empty",role:"status",children:[(0,J.jsx)("p",{children:f}),(0,J.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>b(z=>z+1),children:"\u91CD\u8BD5\u8BFB\u53D6"})]}),T&&(0,J.jsxs)(J.Fragment,{children:[(0,J.jsxs)("div",{className:"plm-import-preview-meta",children:[T.title,(0,J.jsx)("br",{}),jt({...T,state:Y?.state},S.findIndex(z=>z.id===T.id)),(0,J.jsx)("br",{}),yt(T.startTime),T.endTime&&T.endTime!==T.startTime?` \u2014 ${yt(T.endTime)}`:"",(0,J.jsx)("br",{}),T.messageCount," \u6761\u6D88\u606F\u7247\u6BB5 \xB7 ",T.totalChars.toLocaleString()," \u5B57\u7B26"]}),T.sample.map((z,B)=>(0,J.jsxs)("article",{className:"plm-import-preview-message",children:[(0,J.jsxs)("div",{className:"plm-import-preview-message-meta",children:[(0,J.jsx)("strong",{children:Ia(z.role)}),(0,J.jsx)("span",{children:yt(z.timestamp)}),(0,J.jsx)("span",{className:z.ownership==="context"?"plm-import-preview-context":"",children:z.ownership==="context"?"\u4EC5\u4F5C\u4E0A\u4E0B\u6587":"\u4E3B\u5206\u6790\u8303\u56F4"})]}),(0,J.jsx)("div",{className:"plm-import-preview-text",children:z.text})]},`${z.messageId}-${z.rangeStart}-${B}`)),!T.sample.length&&(0,J.jsx)("div",{className:"plm-import-preview-empty",children:"\u5F53\u524D\u7A97\u53E3\u6CA1\u6709\u6587\u672C\u5185\u5BB9\u3002"})]})]}),T&&(0,J.jsxs)("div",{className:"plm-import-preview-pagination",children:[(0,J.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",disabled:!O||O.offset===0,onClick:()=>l(O.previousOffset),children:"\u4E0A\u4E00\u9875"}),(0,J.jsxs)("span",{"aria-live":"polite",children:[T.totalChars?T.offset+1:0,"\u2013",T.end," / ",T.totalChars]}),(0,J.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",disabled:!O||O.nextOffset===null,onClick:()=>l(O.nextOffset),children:"\u4E0B\u4E00\u9875"})]})]})}var Ve=require("react"),q=require("react/jsx-runtime");function Ma(n){if(!n)return"\u672A\u77E5\u65F6\u95F4";let a=new Date(n);return Number.isNaN(a.getTime())?"\u672A\u77E5\u65F6\u95F4":a.toLocaleString("zh-CN")}function Da(n){return n.stalled?"\u7591\u4F3C\u5361\u4F4F":n.status==="running"?"\u8FDB\u884C\u4E2D":n.status==="paused"?"\u5DF2\u6682\u505C":n.status==="done"?"\u5DF2\u5B8C\u6210":n.status==="cancelled"?"\u5DF2\u53D6\u6D88 \xB7 \u53EF\u7EE7\u7EED":n.status==="error"?"\u5931\u8D25 \xB7 \u53EF\u7EE7\u7EED":"\u53EF\u7EE7\u7EED"}function wt({records:n,loading:a,error:s,busyId:p,onRefresh:c,onOpen:g,onDelete:y}){let[x,C]=(0,Ve.useState)(()=>new Set),[I,$]=(0,Ve.useState)([]),[u,f]=(0,Ve.useState)(!1),[M,m]=(0,Ve.useState)(0),b=(0,Ve.useMemo)(()=>n.filter(d=>x.has(d.id)),[n,x]),v=n.filter(d=>I.includes(d.id));(0,Ve.useEffect)(()=>{C(d=>new Set([...d].filter(R=>n.some(Y=>Y.id===R))))},[n]),(0,Ve.useEffect)(()=>{if(!I.length){m(0);return}m(3);let d=setInterval(()=>m(Y=>Math.max(0,Y-1)),1e3),R=setTimeout(()=>$([]),3e3);return()=>{clearInterval(d),clearTimeout(R)}},[I]);let S=d=>{p||(f(!1),$(d))},D=async()=>{if(M>0||!I.length)return;let d=I;$([]),await y(d,{purge:u,force:v.some(R=>["running","paused"].includes(R.status))}),C(R=>new Set([...R].filter(Y=>!d.includes(Y)))),f(!1)};return(0,q.jsxs)("section",{className:"plm-import-history","aria-label":"\u6700\u8FD1\u5206\u6790",children:[(0,q.jsxs)("div",{className:"plm-import-history-heading",children:[(0,q.jsxs)("div",{children:[(0,q.jsx)("strong",{children:"\u6700\u8FD1\u5206\u6790"}),(0,q.jsx)("div",{className:"plm-field-hint",children:"\u6253\u5F00\u4E0A\u6B21\u8FDB\u5EA6\u6216\u6210\u679C\uFF0C\u5DF2\u5B8C\u6210\u7A97\u53E3\u4F1A\u81EA\u52A8\u590D\u7528\u3002"})]}),(0,q.jsxs)("div",{className:"plm-import-history-tools",children:[b.length>0&&(0,q.jsxs)("button",{type:"button",className:"plm-btn plm-btn-sm",disabled:!!p,onClick:()=>S(b.map(d=>d.id)),children:["\u5220\u9664\u6240\u9009\uFF08",b.length,"\uFF09"]}),(0,q.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",disabled:a||!!p,onClick:c,children:a?"\u67E5\u627E\u4E2D\u2026":"\u5237\u65B0\u8BB0\u5F55"})]})]}),s&&(0,q.jsx)("div",{className:"plm-field-hint",role:"status",children:s}),!a&&!s&&!n.length&&(0,q.jsx)("div",{className:"plm-field-hint",children:"\u6682\u65E0\u5206\u6790\u8BB0\u5F55\uFF1B\u4E5F\u53EF\u5728\u4E0B\u65B9\u9009\u62E9\u5DF2\u6709\u5B58\u6863\u6587\u4EF6\u5939\u3002"}),n.length>0&&(0,q.jsxs)("div",{className:"plm-import-history-table",role:"table","aria-label":"\u5206\u6790\u8BB0\u5F55",children:[(0,q.jsxs)("div",{className:"plm-import-history-table-head",role:"row",children:[(0,q.jsx)("span",{role:"columnheader",children:(0,q.jsx)("input",{"aria-label":"\u5168\u9009\u5206\u6790\u8BB0\u5F55",type:"checkbox",checked:n.length>0&&x.size===n.length,onChange:d=>C(d.target.checked?new Set(n.map(R=>R.id)):new Set)})}),(0,q.jsx)("span",{role:"columnheader",children:"\u540D\u79F0"}),(0,q.jsx)("span",{role:"columnheader",children:"\u65F6\u95F4"}),(0,q.jsx)("span",{role:"columnheader",children:"\u7A97\u53E3 n/m"}),(0,q.jsx)("span",{role:"columnheader",children:"\u72B6\u6001"}),(0,q.jsx)("span",{role:"columnheader",children:"\u64CD\u4F5C"})]}),n.slice(0,50).map(d=>{let R=I.includes(d.id),Y=["running","paused"].includes(d.status);return(0,q.jsxs)("div",{className:"plm-import-history-row",role:"row",children:[(0,q.jsx)("span",{role:"cell",children:(0,q.jsx)("input",{"aria-label":`\u9009\u62E9${d.sourceName||"\u5206\u6790\u8BB0\u5F55"}`,type:"checkbox",checked:x.has(d.id),onChange:O=>C(T=>{let l=new Set(T);return O.target.checked?l.add(d.id):l.delete(d.id),l})})}),(0,q.jsx)("span",{role:"cell",className:"plm-import-history-title",title:d.sourceName||"\u804A\u5929\u8BB0\u5F55\u5206\u6790",children:d.sourceName||"\u804A\u5929\u8BB0\u5F55\u5206\u6790"}),(0,q.jsx)("span",{role:"cell",className:"plm-import-history-cell",children:Ma(d.updatedAt||d.createdAt)}),(0,q.jsxs)("span",{role:"cell",className:"plm-import-history-cell",children:[d.archivedSegments||0,"/",d.sourceWindowIds?.length||d.total||0]}),(0,q.jsxs)("span",{role:"cell",className:"plm-import-history-status",children:[(0,q.jsx)("i",{className:d.status==="done"?"complete":Y?"active":"idle","aria-hidden":"true"}),Da(d)]}),(0,q.jsx)("span",{role:"cell",className:"plm-import-history-actions",children:R&&I[0]!==d.id?(0,q.jsx)("span",{className:"plm-import-history-cell",children:"\u5C06\u4E00\u5E76\u5220\u9664"}):R?(0,q.jsxs)(q.Fragment,{children:[(0,q.jsxs)("label",{className:"plm-import-purge-option",children:[(0,q.jsx)("input",{type:"checkbox",checked:u,onChange:O=>f(O.target.checked)}),"\u540C\u65F6\u6E05\u9664\u5206\u6790\u7F13\u5B58"]}),(0,q.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm plm-btn-danger-quiet",disabled:M>0||!!p,onClick:D,children:M?`\u786E\u8BA4\uFF08${M}\uFF09`:Y?"\u53D6\u6D88\u5E76\u5220\u9664":"\u786E\u8BA4\u5220\u9664"}),(0,q.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>$([]),children:"\u4FDD\u7559"})]}):(0,q.jsxs)(q.Fragment,{children:[Y&&(0,q.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",disabled:!!p,onClick:()=>S([d.id]),children:"\u53D6\u6D88\u5E76\u5220\u9664"}),(0,q.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm plm-btn-primary",disabled:!!p,onClick:()=>g(d),children:p===d.id?"\u5904\u7406\u4E2D\u2026":Y?"\u67E5\u770B\u8FDB\u5EA6":"\u6253\u5F00\u5206\u6790"}),!Y&&(0,q.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm plm-btn-danger-quiet",disabled:!!p,onClick:()=>S([d.id]),"aria-label":`\u5220\u9664${d.sourceName||"\u5206\u6790\u8BB0\u5F55"}`,children:"\u5220\u9664"})]})})]},d.id)})]})]})}var gn=require("react");function Ht(){let n=(0,gn.useRef)(!0),a=(0,gn.useRef)(new Set),s=(0,gn.useRef)(new Map);return(0,gn.useEffect)(()=>(n.current=!0,()=>{n.current=!1;for(let p of a.current)p.abort();a.current.clear(),s.current.clear()}),[]),(0,gn.useCallback)(async(p,c)=>{if(!n.current||s.current.has(p))return;let g=new AbortController;s.current.set(p,g),a.current.add(g);try{return await c({signal:g.signal,isCurrent:()=>n.current&&!g.signal.aborted})}finally{a.current.delete(g),s.current.get(p)===g&&s.current.delete(p)}},[])}var kt=new Set,st=new Map,jn=new Set,lt=new Map,Xn={defaultMode:"body",defaultBodyId:"default",defaultMergePolicy:"auto",bodies:[]},Hn="",Xt=!1;function $a(n,a){return!n||!a?n!==a:n.mode!==a.mode||n.locked!==a.locked||n.bodyId!==a.bodyId||n.bodyName!==a.bodyName||n.lastRecall?.at!==a.lastRecall?.at||n.lastRecall?.hitsCount!==a.lastRecall?.hitsCount||n.lastRecall?.factsCount!==a.lastRecall?.factsCount}function Yn(){for(let n of kt)try{n()}catch{}}function rt(n){return kt.add(n),()=>kt.delete(n)}function Nt(n,a){let s=String(n||"__default__"),p=a?!jn.has(s):jn.has(s);a?jn.add(s):jn.delete(s),p&&Yn()}function Yt(n){return jn.has(String(n||"__default__"))}function pt(){return Xn}function Gn(){return Hn||Xn.defaultBodyId||Xn.bodies[0]?.id||"default"}function Nn(n){n&&(Hn=n,Yn())}function Gt(n){return st.get(String(n||"__default__"))||null}async function je({signal:n}={}){let a=await E("bodies:list",{},{signal:n});return Xn=a,Xt=!0,(!Hn||!a.bodies.some(s=>s.id===Hn))&&(Hn=a.defaultBodyId||a.bodies[0]?.id||"default"),Yn(),a}async function qt(){return Xt?Xn:je()}async function Sn(n){let a=String(n||"__default__"),s=st.get(a),p=await E("session:getState",{sessionId:a});return st.set(a,p),$a(s,p)&&Yn(),p}function Vt(n){if(!n)return()=>{};let a=String(n),s=lt.get(a);return s||(s={refs:0,timer:setInterval(()=>{typeof document<"u"&&document.visibilityState==="hidden"||Sn(a).catch(()=>{})},4e3)},lt.set(a,s)),s.refs+=1,()=>{let p=lt.get(a);p&&(p.refs-=1,p.refs<=0&&(clearInterval(p.timer),lt.delete(a)))}}async function Jt(n,a){let s=String(n||"__default__"),p=await E("session:setState",{sessionId:s,...a});return st.set(s,p),Yn(),p}var o=require("react/jsx-runtime");function St(n){if(!n)return"\u672A\u77E5\u65F6\u95F4";let a=new Date(n);if(Number.isNaN(a.getTime()))return"\u672A\u77E5\u65F6\u95F4";let s=p=>String(p).padStart(2,"0");return`${a.getFullYear()}-${s(a.getMonth()+1)}-${s(a.getDate())}`}function Ut(n){return n==="deepseek-v3-zip"?"DeepSeek \u5B98\u65B9\u5BFC\u51FA v3":n==="archive-zip"?"ZIP \u5BFC\u51FA\u5305":n==="json"?"JSON \u5BFC\u51FA":n==="text"?"\u6587\u672C\u804A\u5929\u8BB0\u5F55":""}function dt({initialBodyId:n="",onClose:a,onCompleted:s}){let[p,c]=(0,A.useState)(1),[g,y]=(0,A.useState)(()=>pt().bodies||[]),[x,C]=(0,A.useState)(()=>n||Gn()),[I,$]=(0,A.useState)([]),[u,f]=(0,A.useState)("~/Palimpsest-Imports"),[M,m]=(0,A.useState)("~/Palimpsest-Imports/memory-archive"),[b,v]=(0,A.useState)("~/Palimpsest-Imports/memory-archive"),[S,D]=(0,A.useState)(null),[d,R]=(0,A.useState)(!1),[Y,O]=(0,A.useState)(!1),[T,l]=(0,A.useState)(!1),[N,z]=(0,A.useState)("existing"),[B,W]=(0,A.useState)(""),[V,_]=(0,A.useState)(""),[K,fe]=(0,A.useState)(!1),[X,ce]=(0,A.useState)(!1),[te,ye]=(0,A.useState)(!1),[xe,Re]=(0,A.useState)(!1),an=(0,A.useRef)(!1),Pe=(0,A.useRef)(0),we=(0,A.useRef)(a),Ne=(0,A.useRef)(s);we.current=a,Ne.current=s;let[ae,Ue]=(0,A.useState)(""),[Cn,Ee]=(0,A.useState)(""),[We,Ln]=(0,A.useState)(""),[Fe,hn]=(0,A.useState)(""),[Se,He]=(0,A.useState)([]),[se,L]=(0,A.useState)(!1),[Q,ne]=(0,A.useState)(""),[Ce,De]=(0,A.useState)(!1),[re,ve]=(0,A.useState)(!1),[Xe,$e]=(0,A.useState)("default"),[he,de]=(0,A.useState)(()=>new Set),[on,Ae]=(0,A.useState)(""),[Ie,_e]=(0,A.useState)(null),[Un,Rn]=(0,A.useState)(!1),[In,bn]=(0,A.useState)({}),[ln,Pn]=(0,A.useState)({available:!0,options:[],defaultSelection:null}),[Ke,zn]=(0,A.useState)("__default__"),[r,ue]=(0,A.useState)(null),[Bn,U]=(0,A.useState)(""),[Kn,sn]=(0,A.useState)(""),[Qe,vn]=(0,A.useState)(!0),[Qn,Tn]=(0,A.useState)([]),[Zn,Le]=(0,A.useState)(!1),[et,rn]=(0,A.useState)(""),[pn,dn]=(0,A.useState)(""),[Ye,mn]=(0,A.useState)(""),cn=(0,A.useRef)(null),me=Ht(),En=(0,A.useRef)(""),un=(0,A.useRef)(""),[An,yn]=(0,A.useState)(""),xn=(0,A.useCallback)(()=>{if(r?.status==="running"||r?.status==="paused"){yn(r.status==="paused"?"\u4EFB\u52A1\u5DF2\u6682\u505C\u3002\u5173\u95ED\u7A97\u53E3\u540E\u4ECD\u53EF\u4ECE\u6700\u8FD1\u5206\u6790\u7EE7\u7EED\u5904\u7406\u3002":"\u4EFB\u52A1\u4F1A\u5728\u540E\u53F0\u7EE7\u7EED\u8FD0\u884C\u3002");return}if(se||T||X){yn(se?"\u6B63\u5728\u8BFB\u53D6\u6765\u6E90\u3002\u5173\u95ED\u7A97\u53E3\u4F1A\u505C\u6B62\u672C\u6B21\u8BFB\u53D6\u3002":"\u5F53\u524D\u64CD\u4F5C\u4ECD\u5728\u8FDB\u884C\uFF0C\u5173\u95ED\u7A97\u53E3\u4F1A\u4E2D\u6B62\u672A\u5B8C\u6210\u7684\u8BF7\u6C42\u3002");return}we.current?.()},[r?.status,se,T,X]),ze=()=>me("history",async({signal:i,isCurrent:w})=>{Le(!0),rn("");try{let k=await E("import:listAnalyses",{},{signal:i,timeoutMs:2e4});w()&&Tn(k.analyses||[])}catch(k){w()&&rn(k.message||"\u8BFB\u53D6\u6700\u8FD1\u5206\u6790\u5931\u8D25")}finally{w()&&Le(!1)}});(0,A.useEffect)(()=>{ze()},[]),(0,A.useEffect)(()=>{U("")},[p]);let nt=i=>me(`history-open:${i.id}`,async({signal:w,isCurrent:k})=>{if(!(pn||X)){dn(i.id),U(""),sn("");try{let P=await E("import:openAnalysis",{analysisId:i.id},{signal:w,timeoutMs:2e4});if(!k())return;P.bodyId&&C(P.bodyId),P.archiveDir&&v(P.archiveDir),zn(P.modelOverride?.provider&&P.modelOverride?.model?`${P.modelOverride.provider}::${P.modelOverride.model}`:"__default__"),mn(i.id),R(!0),ue(P),vn(!0),c(3),P.status==="done"&&Ne.current?.(P.result)}catch(P){k()&&U(P.message||"\u6253\u5F00\u5206\u6790\u8BB0\u5F55\u5931\u8D25")}finally{k()&&dn("")}}}),tt=(i,{purge:w=!1,force:k=!1}={})=>me("history-delete",async({signal:P,isCurrent:G})=>{if(!(!i.length||pn||X)){dn(i[0]),rn("");try{if(await E("import:deleteAnalysis",{analysisIds:i,purge:w,force:k},{signal:P,timeoutMs:3e4}),!G())return;Tn(oe=>oe.filter(Z=>!i.includes(Z.id))),i.includes(Ye)&&(un.current="",mn(""),R(!1),ue(null),c(1)),ze()}catch(oe){G()&&rn(oe?.message||"\u5220\u9664\u5206\u6790\u8BB0\u5F55\u5931\u8D25")}finally{G()&&dn("")}}});(0,A.useEffect)(()=>{me("initial-load",async({signal:i,isCurrent:w})=>{let[k,P,G]=await Promise.allSettled([je({signal:i}),E("curator:listModels",{},{signal:i}),E("import:listWorkspaces",{},{signal:i})]);if(w()){if(k.status==="fulfilled"){let oe=k.value,Z=oe.bodies||[];y(Z),Z.length>0&&(!x||!Z.some(qe=>qe.id===x))&&C(oe.defaultBodyId||Z[0].id)}if(P.status==="fulfilled"&&Pn(P.value),G.status==="fulfilled"){let oe=G.value,Z=oe?.workspaces||[],qe=oe?.defaultImportDir||"~/Palimpsest-Imports",ot=oe?.defaultArchiveDir||`${qe}/memory-archive`;if($(Z),f(qe),m(ot),v(ot),_(qe),O(!!oe?.canPickDirectory),ot){let nn=await E("import:inspectArchive",{archiveDir:ot},{signal:i}).catch(()=>null);w()&&nn?.exists&&nn?.completedSegments>0&&D(nn)}let At=nn=>String(nn||"").trim().replace(/\/+$/,""),Fn="";try{Fn=At(window.localStorage?.getItem("palimpsest:lastWorkspaceCwd")||"")}catch{}let vt=Fn?Z.find(nn=>At(nn.path)===Fn):null,_t=vt||Z.find(nn=>nn.exists!==!1)||Z[0];vt?.path?(z("existing"),W(vt.path)):Fn?(z("custom"),_(Fn)):_t?.path?(z("existing"),W(_t.path)):(z("custom"),W(qe))}else z("custom"),W("~/Palimpsest-Imports"),_("~/Palimpsest-Imports")}})},[]),(0,A.useEffect)(()=>{let i=w=>{w.key==="Escape"&&(w.preventDefault(),xn())};return document.addEventListener("keydown",i,!0),()=>document.removeEventListener("keydown",i,!0)},[xn]);let Ze=r?.id||"",be=r?.status||"";(0,A.useEffect)(()=>{Ze&&(un.current=Ze)},[Ze]),(0,A.useEffect)(()=>{if(!Ze||!["running","paused"].includes(be))return;let i=Ft({jobId:Ze,request:(w,k)=>E("import:getJob",{jobId:w},{signal:k,timeoutMs:15e3}),onUpdate:w=>{let k=En.current;En.current=w.status,ue(w),(w.status!=="running"||!w.pauseRequested)&&Re(!1),["running","paused"].includes(w.status)||ye(!1),w.status==="done"&&Ne.current?.(w.result),["done","error","cancelled"].includes(w.status)&&["running","paused"].includes(k)&&ze()},onConnectionChange:({connected:w,error:k})=>sn(w?"":k?.message||"\u8FDE\u63A5\u6682\u65F6\u4E2D\u65AD"),onMissing:()=>{sn(""),U("\u540E\u53F0\u4EFB\u52A1\u5DF2\u91CD\u542F\uFF0C\u5DF2\u5B58\u6863\u7684\u5206\u6790\u6210\u679C\u4ECD\u4FDD\u7559\uFF1B\u53EF\u7EE7\u7EED\u5904\u7406\u6216\u91CD\u65B0\u8BFB\u53D6\u5B58\u6863\u3002"),ue(w=>w&&{...w,status:"error",error:"\u540E\u53F0\u4EFB\u52A1\u5DF2\u91CD\u542F"}),ye(!1),Re(!1)}});return cn.current=i,()=>{i.stop(),cn.current===i&&(cn.current=null)}},[Ze,be]);let ge=()=>me("parse",async({signal:i,isCurrent:w})=>{if(!se){U(""),L(!0);try{let k=await E("import:listDshSessions",{bodyId:x||void 0},{signal:i});if(!w())return;let P=k.sessions||[];if(P.length===0){U("\u5F53\u524D\u8F6F\u4EF6\u91CC\u8FD8\u6CA1\u6709\u53EF\u8BFB\u53D6\u7684\u5386\u53F2\u5BF9\u8BDD\uFF0C\u53EF\u4EE5\u76F4\u63A5\u4E0A\u4F20\u804A\u5929\u8BB0\u5F55\u538B\u7F29\u5305\u3002");return}Ue(""),R(!1),mn(""),un.current="",ue(null),Ee("\u672C\u673A\u5DF2\u6709\u5386\u53F2\u5BF9\u8BDD"),He(P),de(new Set),bn({}),Ae(""),_e(null),c(2)}catch(k){w()&&U(k.message)}finally{w()&&L(!1)}}}),ie=i=>{un.current="",R(!1),mn(""),Ue(i.batchId),Ee(i.filename),Ln(i.format||""),He(i.conversations||[]),de(new Set),bn({}),ne(""),De(!1),ue(null),Ae(""),_e(null),ve(!1),$e("default"),c(2)},_n=i=>me("parse",async({signal:w,isCurrent:k})=>{if(!se&&i){if(i.size>1024*1024*1024){U("\u6240\u9009\u6587\u4EF6\u8D85\u8FC7 1GB \u4E0A\u9650\uFF0C\u8BF7\u68C0\u67E5\u6587\u4EF6\u540E\u91CD\u8BD5");return}U(""),L(!0);try{let P=await Wt(i,{bodyId:x||"",signal:w});if(!k())return;ie(P)}catch(P){k()&&U(P.message)}finally{k()&&L(!1)}}}),Me=()=>me("parse",async({signal:i,isCurrent:w})=>{if(se)return;let k=Fe.trim();if(k){U(""),L(!0);try{let P=await E("import:parseLocalPath",{bodyId:x||void 0,filePath:k},{signal:i});if(!w())return;ie(P)}catch(P){w()&&U(P.message)}finally{w()&&L(!1)}}}),ut=i=>{let w=++Pe.current;return Ae(i.id),Rn(!0),_e(null),U(""),me(`preview:${w}`,async({signal:k,isCurrent:P})=>{try{let G=await E("import:previewConversation",{batchId:ae||void 0,conversationId:ae?i.id:void 0,sessionId:ae?void 0:i.id},{signal:k});if(!P()||w!==Pe.current)return;_e(G),G&&i.lazy&&He(oe=>oe.map(Z=>Z.id===i.id?{...Z,title:G.title||Z.title,messageCount:G.messageCount??Z.messageCount,totalChars:G.totalChars??Z.totalChars,estimatedChunks:G.estimatedChunks??Z.estimatedChunks,attachmentCount:G.attachmentCount??Z.attachmentCount,isLong:G.isLong??Z.isLong,preview:G.preview||Z.preview,lazy:!1}:Z))}catch(G){if(!P()||w!==Pe.current)return;U(G.message)}finally{P()&&w===Pe.current&&Rn(!1)}})},wn=(0,A.useMemo)(()=>Se.some(i=>i.pinned),[Se]),fn=(0,A.useMemo)(()=>{let i=Q.trim().toLowerCase(),w=Se.filter(k=>Ce&&k.alreadyImported||re&&!k.pinned?!1:i?String(k.title||"").toLowerCase().includes(i)||String(k.preview||"").toLowerCase().includes(i):!0);return Xe==="recent"?[...w].sort((k,P)=>String(P.updatedAt||P.createdAt).localeCompare(String(k.updatedAt||k.createdAt))):Xe==="messages"?[...w].sort((k,P)=>(P.messageCount||0)-(k.messageCount||0)):w},[Se,Q,Ce,re,Xe]),ft=i=>{de(w=>{let k=new Set(w);return k.has(i)?k.delete(i):k.add(i),k})},Ge=(0,A.useMemo)(()=>Se.filter(i=>he.has(i.id)),[Se,he]),On=N==="custom"?V.trim()||u:B||I[0]?.path||u,t=i=>({extractMemory:g.length>0,saveToDsh:!!i,bindToBody:g.length>0}),j=i=>In[i]||t(!!ae),F=(i,w)=>{bn(k=>{let P=k[i]||t(!!ae);return{...k,[i]:{...P,...w}}})},ee=i=>{bn(w=>{let k={...w};for(let P of Ge){let G=k[P.id]||t(!!ae);k[P.id]=typeof i=="function"?{...G,...i(G)}:{...G,...i}}return k})},le=(0,A.useMemo)(()=>{let i=0,w=0,k=!1,P=0,G=0,oe=0;for(let Z of Ge){let qe=In[Z.id]||t(!!ae);qe.extractMemory&&!Z.archived&&g.length>0&&(i+=1,Number(Z.estimatedChunks)>0&&(w+=Number(Z.estimatedChunks),k=!0)),ae&&qe.saveToDsh&&(P+=1,qe.bindToBody&&g.length>0?oe+=1:G+=1)}return{extractCount:i,extractSegments:w,hasKnownExtractSegments:k,saveDshCount:P,statelessCount:G,bindBodyCount:oe}},[Ge,In,ae,g.length]),en=(0,A.useMemo)(()=>Ge.reduce((i,w)=>i+(Number(w.estimatedChunks)>0?Number(w.estimatedChunks):0),0),[Ge]),Wn=i=>{r?.status==="running"||X||de(w=>{let k=new Set(w);return k.delete(i),k.size===0&&c(2),k})},pe=r?.status==="running"||r?.status==="paused",Be=()=>{if(Ke==="__default__")return null;let[i,w]=Ke.split("::");return i&&w?{provider:i,model:w}:null},Oe=(i=!1)=>me("job-start",async({signal:w,isCurrent:k})=>{if(X||pe&&!i)return;U(""),ce(!0),ye(!1),Re(!1);let P=Be(),G=Ge.map(oe=>{let Z=j(oe.id);return{id:oe.id,extractMemory:!!(Z.extractMemory&&g.length>0),saveToDsh:!!(ae&&Z.saveToDsh),bindToBody:!!(Z.bindToBody&&g.length>0)}});try{if(On)try{window.localStorage?.setItem("palimpsest:lastWorkspaceCwd",String(On).replace(/\/+$/,""))}catch{}let oe=await E("import:startExtract",{bodyId:x||void 0,resumeJobId:r?.id||un.current||void 0,batchId:ae||void 0,conversationIds:ae?[...he]:void 0,dshSessionIds:ae?void 0:[...he],sessionPlans:G,extractToMemory:le.extractCount>0,saveToDshSessions:le.saveDshCount>0,workspaceCwd:On||void 0,archiveDir:b.trim()||M,modelOverride:P},{signal:w});if(!k())return;sn(""),ue(oe),oe.status==="done"&&(Ne.current?.(oe.result),ze())}catch(oe){k()&&U(oe.message)}finally{k()&&ce(!1)}}),gt=()=>me("job-pause",async({signal:i,isCurrent:w})=>{if(!(!r?.id||r.status!=="running"||xe||r.pauseRequested)){Re(!0);try{let k=await E("import:pauseJob",{jobId:r.id},{signal:i});if(!w())return;ue(k),["done","error","cancelled"].includes(k.status)&&ze()}catch(k){w()&&(U(k?.message||"\u6682\u505C\u4EFB\u52A1\u5931\u8D25"),Re(!1))}}}),at=()=>me("job-resume",async({signal:i,isCurrent:w})=>{if(!(!r?.id||r.status!=="paused"||xe)){Re(!0);try{let k=await E("import:resumeJob",{jobId:r.id},{signal:i});if(!w())return;ue(k)}catch(k){if(!w())return;U(k?.message||"\u6062\u590D\u4EFB\u52A1\u5931\u8D25"),(k?.code==="IMPORT_JOB_LOST"||k?.code==="IMPORT_JOB_NOT_FOUND")&&ue(P=>P&&{...P,status:"error",error:k.message})}finally{w()&&Re(!1)}}}),kn=()=>me("job-cancel",async({signal:i,isCurrent:w})=>{if(!(!r?.id||!pe||te)){ye(!0);try{let k=await E("import:cancelJob",{jobId:r.id},{signal:i});if(!w())return;ue(k),["done","error","cancelled"].includes(k.status)&&ze()}catch(k){w()&&(U(k?.message||"\u53D6\u6D88\u4EFB\u52A1\u5931\u8D25"),ye(!1))}}}),ht=()=>me("job-retry-stalled",async({signal:i,isCurrent:w})=>{if(!(!r?.id||!r.stalled||te||X)){ye(!0),U("");try{let k=await E("import:cancelJob",{jobId:r.id},{signal:i});if(!w())return;if(ue(k),ye(!1),Ye){ce(!0);let P=await E("import:continueAnalysis",{analysisId:Ye,bodyId:x||void 0,modelOverride:Be()},{signal:i});if(!w())return;ue(P),P.status==="done"&&ze()}else if(d){ce(!0);let P=await E("import:commitArchive",{bodyId:x||void 0,archiveDir:r.archiveDir||b||M,resumeJobId:r.id,modelOverride:Be()},{signal:i});if(!w())return;ue(P),P.status==="done"&&ze()}else return await Oe(!0)}catch(k){w()&&U(k?.message||"\u91CD\u8BD5\u5F53\u524D\u6B65\u9AA4\u5931\u8D25")}finally{w()&&(ye(!1),ce(!1))}}}),Pt=(i="")=>me("archive-inspect",async({signal:w,isCurrent:k})=>{let P=String(i||b||M).trim();if(P){U("");try{let G=await E("import:inspectArchive",{archiveDir:P},{signal:w});if(!k())return;D(G),(!G?.exists||!G?.completedSegments)&&U("\u8BE5\u6587\u4EF6\u5939\u4E2D\u5C1A\u672A\u627E\u5230\u5DF2\u5B58\u6863\u7684\u5206\u6BB5\u5206\u6790\u6570\u636E\uFF08segments/seg-*.json\uFF09")}catch(G){k()&&U(G?.message||"\u626B\u63CF\u5B58\u6863\u76EE\u5F55\u5931\u8D25")}}}),ba=()=>me("analysis-continue",async({signal:i,isCurrent:w})=>{if(!(!Ye||X||pe)){ce(!0),U(""),sn("");try{let k=await E("import:continueAnalysis",{analysisId:Ye,bodyId:x||void 0,modelOverride:Be()},{signal:i});if(!w())return;ue(k),k.status==="done"&&(Ne.current?.(k.result),ze())}catch(k){w()&&U(k.message||"\u6062\u590D\u5206\u6790\u5931\u8D25")}finally{w()&&ce(!1)}}}),bt=(i="")=>me("archive-commit",async({signal:w,isCurrent:k})=>{if(Ye&&d)return ba();let P=String(i||r?.archiveDir||b||M).trim();if(!(!P||X)){U(""),ce(!0);try{if(r?.id&&r.status==="paused"&&(await E("import:cancelJob",{jobId:r.id},{signal:w}).catch(()=>{}),!k()))return;R(!0),c(3);let G=await E("import:commitArchive",{bodyId:x||void 0,archiveDir:P,resumeJobId:d&&r?.id||void 0,modelOverride:Be()},{signal:w});if(!k())return;sn(""),ue(G),G.status==="done"&&(Ne.current?.(G.result),ze())}catch(G){k()&&U(G?.message||"\u4ECE\u5B58\u6863\u5BFC\u5165\u8BB0\u5FC6\u5931\u8D25")}finally{k()&&ce(!1)}}}),Bt=(i=!1)=>me("directory-pick-archive",async({signal:w,isCurrent:k})=>{if(!(T||pe)){U(""),l(!0);try{let P=await E("import:pickDirectory",{prompt:"\u9009\u62E9\u8BB0\u5FC6\u5206\u6790\u5B9E\u65F6\u5B58\u6863\u6587\u4EF6\u5939"},{signal:w});if(!k())return;if(P?.path){let G=String(P.path);v(G),i&&await Pt(G)}}catch(P){k()&&U(P?.message||"\u65E0\u6CD5\u6253\u5F00\u7CFB\u7EDF\u6587\u4EF6\u5939\u9009\u62E9\u7A97\u53E3\uFF0C\u8BF7\u76F4\u63A5\u8F93\u5165\u6587\u4EF6\u5939\u8DEF\u5F84")}finally{k()&&l(!1)}}}),Tt=()=>me("directory-pick-workspace",async({signal:i,isCurrent:w})=>{if(!(T||pe)){U(""),l(!0);try{let k=await E("import:pickDirectory",{prompt:"\u9009\u62E9\u5BFC\u5165\u5BF9\u8BDD\u7684\u76EE\u6807\u6587\u4EF6\u5939"},{signal:i});if(!w())return;if(k?.path){let P=String(k.path).trim().replace(/\/+$/,"")||"/";try{window.localStorage?.setItem("palimpsest:lastWorkspaceCwd",P)}catch{}let G=I.find(oe=>String(oe.path||"").trim().replace(/\/+$/,"")===P);G?(z("existing"),W(G.path)):(z("custom"),_(P))}}catch(k){w()&&U(k?.message||"\u65E0\u6CD5\u6253\u5F00\u7CFB\u7EDF\u6587\u4EF6\u5939\u9009\u62E9\u7A97\u53E3\uFF0C\u8BF7\u76F4\u63A5\u8F93\u5165\u6587\u4EF6\u5939\u8DEF\u5F84")}finally{w()&&l(!1)}}}),Et=r&&Number.isFinite(r.current)&&r.total>0?Math.max(0,Math.min(r.status==="done"?100:99,Math.round(r.current/r.total*100))):0;return typeof document>"u"?null:(0,Kt.createPortal)((0,o.jsx)("div",{className:"plm-modal-backdrop",onMouseDown:i=>{an.current=i.target===i.currentTarget},onClick:i=>{p===1&&an.current&&i.target===i.currentTarget&&xn(),an.current=!1},children:(0,o.jsxs)("div",{className:`plm-modal plm-modal-wide plm-imp ${p===3&&r&&Qe?"plm-modal-analysis":""}`,role:"dialog","aria-modal":"true","aria-labelledby":"plm-import-modal-title",onMouseDown:i=>i.stopPropagation(),onClick:i=>i.stopPropagation(),children:[(0,o.jsxs)("div",{className:"plm-modal-head",children:[(0,o.jsxs)("div",{className:"plm-modal-head-row",children:[(0,o.jsx)("span",{className:"plm-modal-title",id:"plm-import-modal-title",children:"\u5BFC\u5165\u804A\u5929\u8BB0\u5F55"}),(0,o.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:xn,children:"\u5173\u95ED"})]}),(0,o.jsx)("div",{className:"plm-steps",children:[[1,"\u9009\u62E9\u6765\u6E90"],[2,"\u6311\u9009\u5BF9\u8BDD"],[3,"\u5206\u6790\u4E0E\u5BFC\u5165"]].map(([i,w])=>(0,o.jsxs)("span",{className:`plm-step-item ${p===i?"active":p>i?"done":""}`,children:[(0,o.jsx)("span",{className:"plm-step-num",children:String(i).padStart(2,"0")}),(0,o.jsx)("span",{children:w})]},i))})]}),(0,o.jsxs)("div",{className:"plm-modal-body",style:{minHeight:420},children:[An&&(0,o.jsxs)("div",{className:"plm-imp-close-prompt",role:"alertdialog","aria-live":"polite",children:[(0,o.jsx)("span",{children:An}),(0,o.jsxs)("div",{children:[(0,o.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>yn(""),children:"\u7EE7\u7EED\u7559\u5728\u7A97\u53E3"}),(0,o.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm plm-btn-primary",onClick:()=>{yn(""),we.current?.()},children:"\u5173\u95ED\u7A97\u53E3"})]})]}),Bn&&(0,o.jsxs)("div",{className:"plm-danger-box plm-imp-error",role:"alert",children:[Bn,(0,o.jsx)("button",{type:"button","aria-label":"\u5173\u95ED\u9519\u8BEF\u63D0\u793A",onClick:()=>U(""),children:"\u5173\u95ED"})]}),p===1&&(0,o.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:16,flex:1},children:[(0,o.jsx)(wt,{records:Qn,loading:Zn,error:et,busyId:pn||(X?"submitting":""),onRefresh:ze,onOpen:nt,onDelete:tt}),(0,o.jsxs)("label",{className:`plm-dropzone ${K?"drag-active":""}`,onDragOver:i=>{i.preventDefault(),i.stopPropagation(),se||fe(!0)},onDragLeave:i=>{i.preventDefault(),i.stopPropagation(),fe(!1)},onDrop:i=>{if(i.preventDefault(),i.stopPropagation(),fe(!1),se)return;let w=i.dataTransfer?.files?.[0];w&&_n(w)},children:[(0,o.jsx)("input",{type:"file",accept:".zip,.json,.md,.txt",disabled:se,onChange:i=>{let w=i.target.files?.[0];i.target.value="",_n(w)}}),(0,o.jsx)("div",{className:"plm-imp-drop-title",children:se?"\u6B63\u5728\u6D41\u5F0F\u4E0A\u4F20\u5E76\u5EFA\u7ACB\u4F1A\u8BDD\u7D22\u5F15\u2026":K?"\u677E\u5F00\u9F20\u6807\u5F00\u59CB\u8BFB\u53D6\u6587\u4EF6":"\u70B9\u51FB\u6216\u62D6\u62FD\u804A\u5929\u8BB0\u5F55\u6587\u4EF6\u5230\u6B64\u5904"}),(0,o.jsx)("div",{className:"plm-imp-drop-copy",children:"\u652F\u6301 DeepSeek \u7F51\u9875\u7248\u5B98\u65B9 .zip \u538B\u7F29\u5305\uFF08v3/v2/v1\uFF0C\u542B 100MB+ \u5927\u5305\uFF09\u3001ChatGPT \u5BFC\u51FA\u6587\u4EF6\uFF0C\u4EE5\u53CA Markdown / TXT"}),(0,o.jsx)("div",{className:"plm-imp-drop-hint",children:"\u4EC5\u8BFB\u53D6\u76EE\u5F55\u7D22\u5F15\uFF0C\u4E0B\u4E00\u6B65\u53EF\u9010\u6761\u9884\u89C8\u5E76\u6309\u9700\u52FE\u9009\uFF0C\u4E0D\u4F1A\u5168\u91CF\u5BFC\u5165"})]}),(0,o.jsxs)("div",{className:"plm-surface-block",style:{display:"flex",flexDirection:"column",gap:10},children:[(0,o.jsx)("div",{style:{fontSize:13.5,fontWeight:600},children:"\u6216\u76F4\u63A5\u8BFB\u53D6\u672C\u673A\u5BFC\u51FA\u6587\u4EF6\u8DEF\u5F84\uFF08\u5927\u538B\u7F29\u5305\u96F6\u62F7\u8D1D\u76F4\u8BFB\uFF09"}),(0,o.jsxs)("div",{style:{display:"flex",gap:8},children:[(0,o.jsx)("input",{className:"plm-input",style:{flex:1},placeholder:"\u4F8B\u5982 ~/Desktop/deepseek_data-2026-12-09.zip",disabled:se,value:Fe,onChange:i=>hn(i.target.value),onKeyDown:i=>{i.key==="Enter"&&Fe.trim()&&!se&&Me()}}),(0,o.jsx)("button",{className:"plm-btn plm-btn-subtle",style:{flexShrink:0,background:"var(--plm-elevated)"},disabled:se||!Fe.trim(),onClick:Me,children:se?"\u8BFB\u53D6\u4E2D\u2026":"\u8BFB\u53D6\u76EE\u5F55"})]})]}),(0,o.jsxs)("div",{className:"plm-surface-block",style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:20},children:[(0,o.jsxs)("div",{children:[(0,o.jsx)("div",{style:{fontSize:14,fontWeight:600},children:"\u4ECE\u672C\u673A\u5DF2\u6709\u5BF9\u8BDD\u4E2D\u6311\u9009"}),(0,o.jsx)("div",{style:{fontSize:12.5,color:"var(--plm-fg-2)",marginTop:3},children:"\u6D4F\u89C8 DeepSeek Harness \u5DF2\u4FDD\u5B58\u7684\u5386\u53F2\u5BF9\u8BDD\uFF0C\u9009\u62E9\u7279\u5B9A\u51E0\u6BB5\u8865\u5145\u63D0\u53D6\u8BB0\u5FC6\u3002"})]}),(0,o.jsx)("button",{className:"plm-btn plm-btn-subtle",style:{flexShrink:0,background:"var(--plm-elevated)"},disabled:se,onClick:ge,children:se?"\u8BFB\u53D6\u4E2D\u2026":"\u6D4F\u89C8\u5BF9\u8BDD"})]}),g.length>0&&(0,o.jsxs)("div",{className:"plm-surface-block",style:{display:"flex",flexDirection:"column",gap:10},children:[(0,o.jsxs)("div",{children:[(0,o.jsx)("div",{style:{fontSize:13.5,fontWeight:600},children:"\u6216\u4ECE\u5B9E\u65F6\u5206\u6790\u5B58\u6863\u6587\u4EF6\u5939\u76F4\u63A5\u6062\u590D\u5BFC\u5165\u8BB0\u5FC6"}),(0,o.jsx)("div",{style:{fontSize:12,color:"var(--plm-fg-3)",marginTop:2},children:"\u82E5\u4E4B\u524D\u5206\u6790\u4E2D\u9014\u6682\u505C\u3001\u5931\u8D25\u6216\u9000\u51FA\uFF0C\u53EF\u76F4\u63A5\u5C06\u5DF2\u5B58\u6863\u7684\u5206\u6BB5\u6210\u679C\u4E00\u952E\u5F52\u5E76\u5199\u5165\u8BB0\u5FC6\u5E93\uFF0C\u65E0\u9700\u91CD\u8DD1\u3002"})]}),(0,o.jsxs)("div",{style:{display:"flex",gap:8,alignItems:"center"},children:[(0,o.jsx)("input",{className:"plm-input",style:{flex:1},placeholder:M,disabled:se||T||X,value:b,onChange:i=>{v(i.target.value),D(null)}}),Y&&(0,o.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",style:{flexShrink:0},disabled:se||T||X,onClick:()=>Bt(!0),children:T?"\u7B49\u5F85\u9009\u62E9\u2026":"\u9009\u62E9\u6587\u4EF6\u5939\u2026"}),(0,o.jsx)("button",{type:"button",className:"plm-btn plm-btn-subtle",style:{flexShrink:0,background:"var(--plm-elevated)"},disabled:se||X||!b.trim(),onClick:()=>Pt(),children:"\u626B\u63CF\u5B58\u6863"})]}),S?.exists&&S.completedSegments>0&&(0,o.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:10,paddingTop:4,flexWrap:"wrap"},children:[(0,o.jsxs)("div",{style:{fontSize:12.5,color:"var(--plm-fg-2)"},children:["\u5DF2\u53D1\u73B0 ",(0,o.jsx)("strong",{children:S.completedSegments})," \u4E2A\u5DF2\u5B8C\u6210\u5206\u6BB5\uFF08\u6D89\u53CA ",S.conversationsCount," \u6761\u5BF9\u8BDD\uFF09"]}),(0,o.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:8},children:[g.length>0&&(0,o.jsx)("select",{className:"plm-input",style:{width:"auto",minWidth:110,padding:"4px 8px",fontSize:12},value:x,disabled:X,onChange:i=>C(i.target.value),children:g.map(i=>(0,o.jsx)("option",{value:i.id,children:i.name},i.id))}),(0,o.jsx)("button",{type:"button",className:"plm-btn plm-btn-primary plm-btn-sm",disabled:X,onClick:()=>bt(S.archiveDir),children:"\u76F4\u63A5\u5BFC\u5165\u8BB0\u5FC6"})]})]})]})]}),p===2&&(0,o.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:14,flex:1,minHeight:0},children:[(0,o.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:10,flexWrap:"wrap"},children:[(0,o.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:10,flex:1,minWidth:240,flexWrap:"wrap"},children:[(0,o.jsx)("input",{className:"plm-input",style:{flex:1,minWidth:180},placeholder:`\u5728\u300C${Cn}\u300D\u5171 ${Se.length} \u6761\u5BF9\u8BDD\u4E2D\u641C\u7D22\u2026`,value:Q,onChange:i=>ne(i.target.value)}),Ut(We)&&(0,o.jsx)("span",{className:"plm-pill plm-pill-info",children:Ut(We)}),(0,o.jsxs)("label",{style:{display:"inline-flex",alignItems:"center",gap:5,fontSize:12.5,color:"var(--plm-fg-2)",whiteSpace:"nowrap",cursor:"pointer"},children:[(0,o.jsx)("input",{type:"checkbox",checked:Ce,onChange:i=>De(i.target.checked)}),"\u9690\u85CF\u5DF2\u63D0\u53D6"]}),wn&&(0,o.jsxs)("label",{style:{display:"inline-flex",alignItems:"center",gap:5,fontSize:12.5,color:"var(--plm-fg-2)",whiteSpace:"nowrap",cursor:"pointer"},children:[(0,o.jsx)("input",{type:"checkbox",checked:re,onChange:i=>ve(i.target.checked)}),"\u4EC5\u770B\u7F6E\u9876"]}),(0,o.jsxs)("select",{className:"plm-select",style:{width:"auto",fontSize:12.2,padding:"4px 8px"},value:Xe,onChange:i=>$e(i.target.value),children:[(0,o.jsx)("option",{value:"default",children:"\u9ED8\u8BA4\u6392\u5E8F"}),(0,o.jsx)("option",{value:"recent",children:"\u6700\u8FD1\u66F4\u65B0"}),(0,o.jsx)("option",{value:"messages",children:"\u6D88\u606F\u6700\u591A"})]})]}),(0,o.jsxs)("div",{style:{display:"flex",gap:4},children:[(0,o.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>de(new Set(fn.map(i=>i.id))),children:"\u5168\u9009\u5F53\u524D\u7B5B\u9009"}),(0,o.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>de(new Set),children:"\u6E05\u7A7A"})]})]}),(0,o.jsxs)("div",{className:"plm-import-grid",children:[(0,o.jsx)("div",{className:"plm-import-list",children:fn.length===0?(0,o.jsx)("div",{style:{color:"var(--plm-fg-3)",padding:32,textAlign:"center",fontSize:13},children:"\u6CA1\u6709\u7B26\u5408\u6761\u4EF6\u7684\u5BF9\u8BDD"}):fn.map(i=>{let w=he.has(i.id);return(0,o.jsxs)("div",{className:`plm-import-row ${on===i.id?"active":""}`,onClick:()=>ut(i),children:[(0,o.jsx)("input",{type:"checkbox",style:{marginTop:4},checked:w,onClick:k=>k.stopPropagation(),onChange:()=>ft(i.id)}),(0,o.jsxs)("div",{style:{flex:1,minWidth:0},children:[(0,o.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:6},children:[(0,o.jsx)("span",{style:{fontWeight:500,fontSize:13.2,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},children:i.title}),i.pinned&&(0,o.jsx)("span",{className:"plm-pill",children:"\u7F6E\u9876"}),i.archived&&(0,o.jsx)("span",{className:"plm-pill",children:"\u5DF2\u5F52\u6863"}),i.alreadyImported&&(0,o.jsx)("span",{className:"plm-pill",children:"\u5DF2\u63D0\u53D6"}),i.isLong&&Number(i.estimatedChunks)>0&&(0,o.jsxs)("span",{className:"plm-pill plm-pill-info",children:["\u7EA6 ",i.estimatedChunks," \u6BB5"]})]}),(0,o.jsxs)("div",{style:{fontSize:11.8,color:"var(--plm-fg-3)",marginTop:2,fontVariantNumeric:"tabular-nums"},children:[St(i.updatedAt||i.createdAt),Number(i.messageCount)>0?` \xB7 ${i.messageCount} \u6761\u6D88\u606F`:"",i.totalChars?` \xB7 \u7EA6 ${Math.max(1,Math.round(i.totalChars/1e3))}k \u5B57`:"",i.attachmentCount>0?` \xB7 ${i.attachmentCount} \u4E2A\u9644\u4EF6`:""]})]})]},i.id)})}),(0,o.jsx)("div",{className:"plm-imp-src-preview",children:on?Un?(0,o.jsx)("div",{style:{color:"var(--plm-fg-3)",padding:40,textAlign:"center",fontSize:13},children:"\u52A0\u8F7D\u9884\u89C8\u4E2D\u2026"}):Ie?(0,o.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:10},children:[(0,o.jsxs)("div",{style:{paddingBottom:10,borderBottom:"1px solid var(--plm-hairline)"},children:[(0,o.jsx)("div",{style:{fontWeight:600,fontSize:14},children:Ie.title}),(0,o.jsxs)("div",{style:{fontSize:11.8,color:"var(--plm-fg-3)",marginTop:3},children:["\u5171 ",Ie.messageCount," \u6761\u6709\u6548\u6D88\u606F \xB7 ",St(Ie.createdAt)," \u2014 ",St(Ie.updatedAt),Ie.totalChars?` \xB7 \u7EA6 ${Math.max(1,Math.round(Ie.totalChars/1e3))}k \u5B57`:"",Ie.attachmentCount>0?` \xB7 ${Ie.attachmentCount} \u4E2A\u9644\u4EF6`:""]})]}),(Ie.sample||[]).map((i,w)=>(0,o.jsxs)("div",{className:`plm-preview-msg ${i.role}`,children:[i.role!=="system"&&(0,o.jsx)("div",{style:{fontSize:11,color:"var(--plm-fg-3)",marginBottom:3,fontWeight:500},children:i.role==="user"?"\u6211":"AI"}),(0,o.jsxs)("div",{style:{whiteSpace:"pre-wrap",fontSize:12.5,lineHeight:1.65},children:[String(i.text||"").slice(0,320),String(i.text||"").length>320?"\u2026":""]})]},w))]}):null:(0,o.jsx)("div",{style:{color:"var(--plm-fg-3)",padding:40,textAlign:"center",fontSize:12.8,lineHeight:1.75},children:"\u70B9\u51FB\u5DE6\u4FA7\u5BF9\u8BDD\u5373\u53EF\u6309\u9700\u89E3\u538B\u9884\u89C8\u5185\u5BB9"})})]}),(0,o.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",paddingTop:12,borderTop:"1px solid var(--plm-hairline)"},children:[(0,o.jsx)("button",{className:"plm-btn",onClick:()=>c(1),children:"\u2190 \u4E0A\u4E00\u6B65"}),(0,o.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:14},children:[(0,o.jsxs)("span",{style:{fontSize:12.5,color:"var(--plm-fg-2)",fontVariantNumeric:"tabular-nums"},children:["\u5DF2\u9009 ",(0,o.jsx)("strong",{children:he.size})," / ",Se.length," \u6761",he.size>0&&en>0&&` \xB7 \u7EA6 ${en} \u6BB5`]}),(0,o.jsx)("button",{className:"plm-btn plm-btn-primary",disabled:he.size===0,onClick:()=>{ue(null),U(""),c(3)},children:"\u4E0B\u4E00\u6B65"})]})]})]}),p===3&&(0,o.jsxs)("div",{className:"plm-import-analysis-layout",children:[(0,o.jsxs)("div",{className:"plm-import-analysis-main",style:{display:"flex",flexDirection:"column",gap:14,flex:1,minHeight:0},children:[(0,o.jsxs)("details",{className:"plm-import-configuration",open:!r,children:[(0,o.jsx)("summary",{hidden:!r,children:"\u5904\u7406\u914D\u7F6E\u4E0E\u6240\u9009\u8BB0\u5F55"}),(0,o.jsxs)("div",{className:"plm-import-configuration-content",children:[!d&&(0,o.jsxs)("div",{className:"plm-surface-block",style:{display:"flex",flexDirection:"column",gap:10},children:[(0,o.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:10,flexWrap:"wrap"},children:[(0,o.jsxs)("div",{children:[(0,o.jsxs)("div",{style:{fontSize:13.8,fontWeight:600},children:["\u9010\u6761\u5206\u914D\u5904\u7406\u65B9\u5F0F\uFF08\u5171 ",Ge.length," \u6761\uFF09"]}),(0,o.jsxs)("div",{style:{fontSize:12,color:"var(--plm-fg-3)",marginTop:2,fontVariantNumeric:"tabular-nums"},children:["\u63D0\u53D6\u8BB0\u5FC6 ",le.extractCount," \u6761",le.extractCount>0&&le.hasKnownExtractSegments?`\uFF08\u7EA6 ${le.extractSegments} \u6BB5\uFF09`:"",ae?` \xB7 \u5BFC\u5165\u5DE6\u4FA7\u5BF9\u8BDD ${le.saveDshCount} \u6761`:"",le.statelessCount>0?` \xB7 \u5176\u4E2D\u72EC\u7ACB\u65E0\u8BB0\u5FC6 ${le.statelessCount} \u6761`:""]})]}),(0,o.jsxs)("div",{style:{display:"flex",gap:6,flexWrap:"wrap"},children:[g.length>0&&(0,o.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",disabled:pe,onClick:()=>ee({extractMemory:!0,bindToBody:!0}),children:"\u5168\u90E8\u63D0\u53D6\u8BB0\u5FC6"}),ae&&(0,o.jsxs)(o.Fragment,{children:[(0,o.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",disabled:pe,onClick:()=>ee({extractMemory:!1,saveToDsh:!0,bindToBody:!1}),children:"\u5168\u90E8\u4EC5\u5BFC\u5165\uFF08\u4E0D\u63D0\u53D6 \xB7 \u72EC\u7ACB\u65E0\u8BB0\u5FC6\uFF09"}),(0,o.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",disabled:pe,onClick:()=>ee({saveToDsh:!0,bindToBody:!1}),children:"\u5168\u90E8\u72EC\u7ACB\u4E8E\u8BB0\u5FC6\u4F53"})]})]})]}),(0,o.jsx)("div",{className:"plm-plan-list",children:Ge.map(i=>{let w=j(i.id),k=pe||X;return(0,o.jsxs)("div",{className:"plm-plan-row",children:[(0,o.jsxs)("div",{style:{minWidth:0,flex:1},children:[(0,o.jsx)("div",{style:{fontSize:12.8,fontWeight:500,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},children:i.title}),(Number(i.messageCount)>0||Number(i.estimatedChunks)>0||i.archived)&&(0,o.jsx)("div",{style:{fontSize:11.4,color:"var(--plm-fg-3)",fontVariantNumeric:"tabular-nums"},children:[Number(i.messageCount)>0?`${i.messageCount} \u6761\u6D88\u606F`:"",Number(i.estimatedChunks)>0?`\u7EA6 ${i.estimatedChunks} \u6BB5`:"",i.archived?"\u5DF2\u5F52\u6863\uFF08\u4E0D\u53C2\u4E0E\u63D0\u53D6\uFF09":""].filter(Boolean).join(" \xB7 ")})]}),(0,o.jsxs)("div",{className:"plm-plan-toggles",children:[(0,o.jsxs)("label",{className:"plm-plan-toggle",title:i.archived?"\u5DF2\u5F52\u6863\u4F1A\u8BDD\u4E0D\u53C2\u4E0E\u8BB0\u5FC6\u5206\u6790\u63D0\u53D6":"\u5173\u95ED\u5219\u4E0D\u8C03\u7528\u6574\u7406 AI \u5206\u6790\u63D0\u53D6\u8BB0\u5FC6",children:[(0,o.jsx)("input",{type:"checkbox",checked:!!(w.extractMemory&&!i.archived&&g.length>0),disabled:k||g.length===0||!!i.archived,onChange:P=>F(i.id,{extractMemory:P.target.checked})}),(0,o.jsx)("span",{children:"\u63D0\u53D6\u8BB0\u5FC6"})]}),ae&&(0,o.jsxs)("label",{className:"plm-plan-toggle",title:"\u5199\u5165\u5DE6\u4FA7\u5DE5\u4F5C\u533A\u5386\u53F2\u5BF9\u8BDD\u5217\u8868",children:[(0,o.jsx)("input",{type:"checkbox",checked:!!w.saveToDsh,disabled:k,onChange:P=>F(i.id,{saveToDsh:P.target.checked})}),(0,o.jsx)("span",{children:"\u5BFC\u5165\u5DE6\u4FA7\u5BF9\u8BDD"})]}),ae&&w.saveToDsh&&(0,o.jsxs)("label",{className:"plm-plan-toggle",title:"\u52FE\u9009\u540E\u8BE5\u5DE6\u4FA7\u4F1A\u8BDD\u5C06\u5904\u4E8E\u65E0\u8BB0\u5FC6\u5DE5\u4F5C\u6A21\u5F0F\uFF0C\u5B8C\u5168\u72EC\u7ACB\u4E8E\u4EFB\u4F55\u8BB0\u5FC6\u4F53",children:[(0,o.jsx)("input",{type:"checkbox",checked:!w.bindToBody||g.length===0,disabled:k||g.length===0,onChange:P=>F(i.id,{bindToBody:!P.target.checked})}),(0,o.jsx)("span",{children:"\u72EC\u7ACB\u4E8E\u8BB0\u5FC6\u4F53"})]}),(0,o.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",style:{padding:"2px 6px",minWidth:0,lineHeight:1.2},title:"\u4ECE\u672C\u6B21\u5BFC\u5165\u5217\u8868\u79FB\u9664",disabled:k,onClick:()=>Wn(i.id),children:"\xD7"})]})]},i.id)})})]}),(le.extractCount>0||le.bindBodyCount>0||d)&&g.length>0&&(0,o.jsxs)("div",{className:"plm-surface-block",style:{display:"flex",flexDirection:"column",gap:10},children:[(0,o.jsxs)("div",{style:{display:"grid",gridTemplateColumns:le.extractCount>0||d?"1fr 1fr":"1fr",gap:14},children:[(0,o.jsxs)("label",{className:"plm-field",children:[(0,o.jsx)("span",{className:"plm-field-label",children:"\u76EE\u6807\u8BB0\u5FC6 AI"}),(0,o.jsx)("select",{className:"plm-select",style:{background:"var(--plm-elevated)"},disabled:pe||X,value:x,onChange:i=>C(i.target.value),children:g.map(i=>(0,o.jsxs)("option",{value:i.id,children:[i.name,i.isDefault?"\uFF08\u9ED8\u8BA4\uFF09":""]},i.id))})]}),(le.extractCount>0||d)&&(0,o.jsxs)("label",{className:"plm-field",children:[(0,o.jsx)("span",{className:"plm-field-label",children:"\u6574\u7406\u6A21\u578B\uFF08\u65E0\u8BB0\u5FC6\uFF09"}),(0,o.jsxs)("select",{className:"plm-select",style:{background:"var(--plm-elevated)"},disabled:pe||X,value:Ke,onChange:i=>zn(i.target.value),children:[(0,o.jsx)("option",{value:"__default__",children:ln.defaultSelection?`\u9ED8\u8BA4\uFF08${ln.defaultSelection.model}\uFF09`:"\u5F53\u524D\u9ED8\u8BA4\u6A21\u578B"}),Ke!=="__default__"&&!(ln.options||[]).some(i=>`${i.provider}::${i.model}`===Ke)&&(0,o.jsx)("option",{value:Ke,children:"\u4E0A\u6B21\u4F7F\u7528\u7684\u6A21\u578B\uFF08\u5F53\u524D\u672A\u5217\u51FA\uFF09"}),(ln.options||[]).filter(i=>!i.isDefault||`${i.provider}::${i.model}`===Ke).map(i=>(0,o.jsx)("option",{value:`${i.provider}::${i.model}`,children:i.label},`${i.provider}::${i.model}`))]})]})]}),le.extractCount>0&&ln.available===!1&&(0,o.jsx)("div",{style:{fontSize:12,color:"var(--plm-danger)"},children:"\u5F53\u524D\u672A\u68C0\u6D4B\u5230\u53EF\u7528\u6574\u7406\u6A21\u578B\uFF0C\u8BF7\u5148\u5728 DeepSeek Harness \u8BBE\u7F6E\u4E2D\u914D\u7F6E\u6A21\u578B\uFF0C\u6216\u53D6\u6D88\u300C\u63D0\u53D6\u8BB0\u5FC6\u300D\u4EC5\u5BFC\u5165\u4E3A\u5DE6\u4FA7\u5BF9\u8BDD\u3002"}),(le.extractCount>0||d)&&(0,o.jsxs)("div",{className:"plm-field",style:{paddingTop:4},children:[(0,o.jsx)("span",{className:"plm-field-label",children:"\u5B9E\u65F6\u5206\u6790\u5B58\u6863\u6587\u4EF6\u5939\uFF08\u6BCF\u5B8C\u6210 1 \u6BB5\u5373\u843D\u76D8\uFF0C\u9632\u5931\u8D25\u4E22\u5931 \xB7 \u4E0B\u6B21\u81EA\u52A8\u7EED\u4F20\uFF09"}),(0,o.jsxs)("div",{style:{display:"flex",gap:8,alignItems:"center"},children:[(0,o.jsx)("input",{className:"plm-input",style:{flex:1,background:"var(--plm-elevated)"},disabled:pe||T||X,placeholder:M,value:b,onChange:i=>v(i.target.value)}),Y&&(0,o.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",style:{flexShrink:0},disabled:pe||T||X,onClick:()=>Bt(!1),children:T?"\u7B49\u5F85\u9009\u62E9\u2026":"\u9009\u62E9\u6587\u4EF6\u5939\u2026"})]}),(0,o.jsxs)("div",{className:"plm-field-hint",children:["\u5206\u6790\u8FC7\u7A0B\u4F1A\u5B9E\u65F6\u5728\u8BE5\u76EE\u5F55\u751F\u6210\u53EF\u8BFB\u8BB0\u5F55 ",(0,o.jsx)("code",{children:"live-analysis.md"})," \u4E0E\u5206\u6BB5\u6570\u636E ",(0,o.jsx)("code",{children:"segments/"}),"\uFF1B\u968F\u65F6\u53EF\u6682\u505C\u3001\u7EE7\u7EED\u6216\u76F4\u63A5\u5BFC\u5165\u5DF2\u5B8C\u6210\u7684\u8FDB\u5EA6\u3002"]})]})]}),ae&&le.saveDshCount>0&&(0,o.jsxs)("div",{className:"plm-surface-block",style:{display:"flex",flexDirection:"column",gap:10},children:[(0,o.jsxs)("div",{className:"plm-field",children:[(0,o.jsx)("span",{className:"plm-field-label",children:"\u5DE6\u4FA7\u5386\u53F2\u5BF9\u8BDD\u4FDD\u5B58\u5230\u7684\u6587\u4EF6\u5939\uFF08\u5DE5\u4F5C\u533A\uFF09"}),(0,o.jsxs)("div",{style:{display:"flex",gap:8,alignItems:"center"},children:[(0,o.jsxs)("select",{className:"plm-select",style:{flex:1,background:"var(--plm-elevated)"},disabled:r?.status==="running"||T,value:N==="custom"?"__custom__":B,onChange:i=>{if(i.target.value==="__custom__")z("custom");else{z("existing"),W(i.target.value);try{window.localStorage?.setItem("palimpsest:lastWorkspaceCwd",String(i.target.value).replace(/\/+$/,""))}catch{}}},children:[I.map(i=>(0,o.jsxs)("option",{value:i.path,children:[i.title," (",i.path,")",i.exists===!1?" [\u6587\u4EF6\u5939\u5DF2\u79FB\u52A8\uFF0C\u5C06\u81EA\u52A8\u91CD\u5EFA]":""]},i.id||i.path)),(0,o.jsx)("option",{value:"__custom__",children:"+ \u81EA\u5B9A\u4E49\u6587\u4EF6\u5939\u8DEF\u5F84\uFF08\u4E0D\u5B58\u5728\u65F6\u81EA\u52A8\u521B\u5EFA\u5E76\u6CE8\u518C\u5DE5\u4F5C\u533A\uFF09"})]}),Y&&(0,o.jsx)("button",{type:"button",className:"plm-btn plm-btn-subtle",style:{flexShrink:0,background:"var(--plm-elevated)"},disabled:r?.status==="running"||T,onClick:Tt,children:T?"\u7B49\u5F85\u9009\u62E9\u2026":"\u9009\u62E9\u6587\u4EF6\u5939\u2026"})]})]}),N==="custom"&&(0,o.jsxs)("div",{className:"plm-field",children:[(0,o.jsx)("span",{className:"plm-field-label",children:"\u81EA\u5B9A\u4E49\u76EE\u6807\u6587\u4EF6\u5939\u8DEF\u5F84"}),(0,o.jsxs)("div",{style:{display:"flex",gap:8,alignItems:"center"},children:[(0,o.jsx)("input",{className:"plm-input",style:{flex:1,background:"var(--plm-elevated)"},disabled:r?.status==="running"||T,placeholder:u,value:V,onChange:i=>_(i.target.value)}),Y&&(0,o.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",style:{flexShrink:0},disabled:r?.status==="running"||T,onClick:Tt,children:"\u6D4F\u89C8\u2026"})]})]}),(0,o.jsx)("div",{className:"plm-field-hint",children:"\u76EE\u6807\u6587\u4EF6\u5939\u4E0D\u5B58\u5728\u65F6\u4F1A\u81EA\u52A8\u521B\u5EFA\uFF0C\u5E76\u81EA\u52A8\u6CE8\u518C\u4E3A\u5DE6\u4FA7\u5DE5\u4F5C\u533A\u4EE5\u4FBF\u7ACB\u5373\u67E5\u770B\u5BFC\u5165\u7684\u5386\u53F2\u5BF9\u8BDD\u3002"})]})]})]}),r&&(0,o.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:10,paddingTop:4},children:[(0,o.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"baseline",fontSize:13},children:[(0,o.jsx)("span",{style:{fontWeight:600},children:r.status==="running"?r.stalled?"\u7591\u4F3C\u5361\u4F4F":r.pauseRequested?"\u6B63\u5728\u5B8C\u6210\u5F53\u524D\u6B65\u9AA4\u540E\u6682\u505C\u2026":"\u6B63\u5728\u5904\u7406":r.status==="paused"?"\u5DF2\u6682\u505C\uFF08\u6210\u679C\u5DF2\u5B9E\u65F6\u5B58\u6863\uFF09":r.status==="done"?"\u5904\u7406\u5B8C\u6210":r.status==="cancelled"?"\u5DF2\u53D6\u6D88":"\u5904\u7406\u4E2D\u65AD"}),(0,o.jsxs)("span",{style:{fontSize:12,color:"var(--plm-fg-3)",fontVariantNumeric:"tabular-nums"},children:[r.archivedSegments>0?`\u5DF2\u5B9E\u65F6\u5B58\u6863 ${r.archivedSegments} \u6BB5 \xB7 `:"",Et,"%"]})]}),(0,o.jsx)("progress",{className:"plm-imp-progress",max:"100",value:Et,"aria-label":"\u5BFC\u5165\u4EFB\u52A1\u8FDB\u5EA6"}),(0,o.jsx)("div",{style:{fontSize:12.5,color:r.status==="error"?"var(--plm-danger)":"var(--plm-fg-2)"},children:r.message}),r.status==="error"&&r.failureDetails&&(0,o.jsxs)("div",{className:"plm-import-phase-count",role:"note",children:[r.failureDetails.code&&(0,o.jsxs)("span",{children:["\u8BCA\u65AD\u7801 ",r.failureDetails.code]}),r.failureDetails.stage&&(0,o.jsxs)("span",{children:["\u9636\u6BB5 ",r.failureDetails.stage]}),r.failureDetails.failedWindowCount>0&&(0,o.jsxs)("span",{children:["\u5F85\u91CD\u8BD5\u7A97\u53E3 ",r.failureDetails.failedWindowCount]}),r.failureDetails.extraction&&(0,o.jsxs)("span",{children:["\u7A97\u53E3 ",r.failureDetails.extraction.segmentIndex,"/",r.failureDetails.extraction.totalSegments,r.failureDetails.extraction.splitPath?` \xB7 \u5B50\u7A97\u53E3 ${r.failureDetails.extraction.splitPath}`:""," \xB7 ","\u6A21\u578B\u8BF7\u6C42 ",r.failureDetails.extraction.requests,"/",r.failureDetails.extraction.maxRequests," \xB7 ","\u5DF2\u8BFB ",Number(r.failureDetails.extraction.completedChars).toLocaleString(),"/",Number(r.failureDetails.extraction.totalChars).toLocaleString()," \u5B57\u7B26"]}),r.failureDetails.audit&&(0,o.jsxs)("span",{children:["\u8BC1\u636E\u6838\u5BF9 ",r.failureDetails.audit.completedPages," \u9875 \xB7 \u8BF7\u6C42 ",r.failureDetails.audit.requests,"/",r.failureDetails.audit.maxRequests,r.failureDetails.audit.splitPath?` \xB7 \u5206\u9875 ${r.failureDetails.audit.splitPath}`:""]}),r.failureDetails.identity&&(0,o.jsxs)("span",{children:["\u8EAB\u4EFD\u5F52\u5E76 ",r.failureDetails.identity.uniqueMentions," \u4E2A\u63D0\u53CA \xB7 \u5019\u9009 ",r.failureDetails.identity.candidatePairs," \u5BF9 \xB7 \u8BF7\u6C42 ",r.failureDetails.identity.modelRequests," \u6B21"]})]}),Number.isFinite(r.phaseTotal)&&r.phaseTotal>0&&(0,o.jsxs)("div",{className:"plm-import-phase-count",children:["\u672C\u9636\u6BB5 ",r.phaseCurrent||0," / ",r.phaseTotal]}),r.status==="running"&&r.extraction&&(0,o.jsxs)("div",{className:"plm-import-phase-count",role:"status",children:["\u4E3B\u7A97\u53E3 ",r.extraction.segmentIndex||1,"/",r.extraction.totalSegments||1,r.extraction.splitPath?` \xB7 \u5B50\u7A97\u53E3 ${r.extraction.splitPath}`:""," \xB7 \u5DF2\u5B8C\u6210 ",Number(r.extraction.completedChars||0).toLocaleString(),"/",Number(r.extraction.totalChars||0).toLocaleString()," \u4E2A\u539F\u6587\u5B57\u7B26 \xB7 \u6A21\u578B\u8BF7\u6C42 ",r.extraction.requests,"/",r.extraction.maxRequests,r.extraction.reason?` \xB7 ${r.extraction.reason}`:""]}),r.windowReview&&(0,o.jsxs)("div",{className:"plm-import-phase-count",role:"status",children:["\u7A97\u53E3\u521D\u5BA1 \xB7 \u5DF2\u5206\u7C7B ",r.windowReview.classifiedEntities," \u4E2A\u5BF9\u8C61 \xB7 \u5171\u4EAB\u5019\u9009 ",r.windowReview.sharedCandidates," \u4E2A"]}),r.documentReview&&(0,o.jsxs)("div",{className:"plm-import-phase-count",role:"status",children:["\u6587\u6863\u7EC8\u5BA1 \xB7 \u6587\u6863 ",r.documentReview.checkedDocuments," \u4EFD \xB7 \u94FE\u63A5 ",r.documentReview.checkedLinks," \u6761 \xB7 \u5DF2\u4FEE\u590D ",r.documentReview.repairedLinks," \u5904"]}),r.identity?.grounding&&(0,o.jsxs)("div",{className:"plm-import-phase-count",role:"status",children:["\u539F\u6587\u5B9A\u4F4D ",r.identity.grounding.sourceWindows," \u4E2A\u7A97\u53E3 \xB7 \u8BF7\u6C42 ",r.identity.grounding.requests," \u6B21 \xB7 \u8865\u56DE ",r.identity.grounding.repairedObservations," \u6761\u4F9D\u636E"]}),r.identity&&Number.isFinite(r.identity.uniqueMentions)&&(0,o.jsxs)("div",{className:"plm-import-phase-count",role:"status",children:["\u63D0\u53CA ",r.identity.uniqueMentions??r.identity.originalObservations??"\u2014"," \xB7 \u8BC1\u636E\u5019\u9009 ",r.identity.candidatePairs||0," \xB7 \u5F85\u8865\u539F\u6587 ",r.identity.pendingSources||0," \xB7 \u5DF2\u590D\u7528 ",r.identity.cachedPairs||0," \xB7 \u6A21\u578B\u8BF7\u6C42 ",r.identity.modelRequests||0,r.identity.directoryBatches>0?` \xB7 \u5168\u5C40\u8865\u6F0F ${r.identity.directoryBatches} \u6279`:""]}),r.status==="running"&&r.audit&&(0,o.jsxs)("div",{className:"plm-import-phase-count",role:"status",children:[r.audit.reason||"\u6B63\u5728\u6838\u5BF9\u8BC1\u636E\u9875",r.audit.splitPath?` \xB7 \u8865\u5145\u5206\u9875 ${r.audit.splitPath}`:""," \xB7 \u5DF2\u5B8C\u6210 ",r.audit.completedPages," \u9875 \xB7 \u6A21\u578B\u8BF7\u6C42 ",r.audit.requests,"/",r.audit.maxRequests]}),r.status==="running"&&r.activity?.startedAt&&(0,o.jsxs)("div",{className:"plm-import-phase-count",children:["\u5F53\u524D\u6A21\u578B\u8BF7\u6C42\u5DF2\u8FDB\u884C ",Math.max(0,Math.floor((Date.now()-r.activity.startedAt)/1e3))," \u79D2 \xB7 \u5DF2\u63A5\u6536 ",Number(r.activity.receivedChars||0).toLocaleString()," \u5B57\u7B26"]}),Kn&&(0,o.jsxs)("div",{className:"plm-import-connection",role:"status",children:[(0,o.jsx)("span",{children:"\u8FDE\u63A5\u6682\u65F6\u4E2D\u65AD\uFF0C\u6B63\u5728\u91CD\u65B0\u83B7\u53D6\u540C\u4E00\u4EFB\u52A1\u7684\u8FDB\u5EA6\u3002\u5DF2\u5B8C\u6210\u6210\u679C\u4FDD\u7559\u3002"}),(0,o.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>cn.current?.refresh(),children:"\u91CD\u65B0\u8FDE\u63A5"})]}),!Qe&&(0,o.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm plm-btn-subtle","aria-expanded":"false",onClick:()=>vn(!0),children:"\u663E\u793A\u5206\u6790\u539F\u6587"}),r.archiveDir&&(0,o.jsxs)("div",{style:{fontSize:11.5,color:"var(--plm-fg-3)",wordBreak:"break-all"},children:["\u5B9E\u65F6\u5B58\u6863\u76EE\u5F55\uFF1A",r.archiveDir]}),(r.status==="paused"||r.status==="error"||r.status==="cancelled")&&r.archivedSegments>0&&g.length>0&&(0,o.jsx)("div",{style:{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap",paddingTop:2},children:(0,o.jsxs)("button",{type:"button",className:"plm-btn plm-btn-sm plm-btn-subtle",disabled:X,onClick:()=>bt(r.archiveDir),children:["\u76F4\u63A5\u5C06\u5DF2\u5B58\u6863\u7684 ",r.archivedSegments," \u6BB5\u6210\u679C\u5BFC\u5165\u8BB0\u5FC6"]})}),r.status==="done"&&r.result&&(0,o.jsxs)("div",{style:{paddingTop:10,borderTop:"1px solid var(--plm-hairline)",display:"flex",flexDirection:"column",gap:6},children:[(0,o.jsx)("div",{style:{fontSize:13.5,lineHeight:1.65},children:r.result.summary}),(0,o.jsxs)("div",{style:{fontSize:12,color:"var(--plm-fg-3)",display:"flex",gap:16,flexWrap:"wrap",fontVariantNumeric:"tabular-nums"},children:[r.result.importedDshCount>0&&(0,o.jsxs)("span",{children:["\u5DF2\u5BFC\u5165\u5DE6\u4FA7\u5BF9\u8BDD ",r.result.importedDshCount," \u6761",r.result.importedStatelessCount>0?`\uFF08\u72EC\u7ACB\u65E0\u8BB0\u5FC6 ${r.result.importedStatelessCount} \u6761\uFF09`:""]}),r.result.reusedDshCount>0&&(0,o.jsxs)("span",{children:["\u5DF2\u590D\u7528\u5DE6\u4FA7\u5BF9\u8BDD ",r.result.reusedDshCount," \u6761"]}),r.result.targetWorkspaceCwd&&(0,o.jsxs)("span",{children:["\u76EE\u6807\u6587\u4EF6\u5939\uFF1A",r.result.targetWorkspaceCwd]}),r.result.episodesWritten>0&&(0,o.jsxs)("span",{children:["\u5BA2\u89C2\u60C5\u666F ",r.result.episodesWritten," \u6761"]}),r.result.timelineUpdated&&(0,o.jsx)("span",{children:"\u5DF2\u66F4\u65B0\u5B8C\u6574\u65F6\u95F4\u8F74"}),r.result.classifiedFilesWritten>0&&(0,o.jsxs)("span",{children:["\u5206\u7C7B\u68C0\u7D22\u6863 ",r.result.classifiedFilesWritten," \u7BC7"]}),r.result.writtenFiles?.length>0&&(0,o.jsxs)("span",{children:["\u66F4\u65B0\u8BB0\u5FC6 ",r.result.writtenFiles.length," \u7BC7"]}),r.result.factsWritten>0&&(0,o.jsxs)("span",{children:["\u6574\u5408\u4E8B\u5B9E ",r.result.factsWritten," \u6761"]}),r.result.openLoopsWritten>0&&(0,o.jsxs)("span",{children:["\u672A\u5B8C\u6302\u5FF5 ",r.result.openLoopsWritten," \u6761"]}),r.result.momentsExtracted>0&&(0,o.jsxs)("span",{children:["\u76F8\u5904\u9ED8\u5951 ",r.result.momentsExtracted," \u6761"]}),r.result.initialPersonaWritten&&(0,o.jsx)("span",{children:"\u5DF2\u521D\u59CB\u5316\u521D\u671F\u6027\u683C"}),r.result.archivedSnapshots?.length>0&&(0,o.jsxs)("span",{children:["\u65E7\u6838\u5FC3/\u4EBA\u8BBE\u5F52\u6863 ",r.result.archivedSnapshots.length," \u4EFD"]}),r.result.resumedSegments>0&&(0,o.jsxs)("span",{children:["\u65AD\u70B9\u7EED\u4F20 ",r.result.resumedSegments," \u6BB5"]}),r.result.concurrencyUsed>1&&(0,o.jsxs)("span",{children:["\u9759\u9ED8\u5E76\u53D1 \xD7",r.result.concurrencyUsed]}),r.result.auditedWindows>0&&(0,o.jsxs)("span",{children:["\u539F\u6587\u6838\u5BF9 ",r.result.auditedWindows," \u7A97\u53E3"]}),r.result.documentReview&&(0,o.jsxs)("span",{children:["\u7EC8\u5BA1 ",r.result.documentReview.checkedDocuments," \u4EFD\u6587\u6863 \xB7 \u4FEE\u590D ",r.result.documentReview.repairedLinks," \u5904\u94FE\u63A5"]}),r.result.identityStats&&(0,o.jsxs)("span",{children:["\u8EAB\u4EFD\u6838\u5BF9 ",r.result.identityStats.modelRequests," \u6B21 \xB7 \u590D\u7528 ",r.result.identityStats.cachedPairs," \u5BF9"]}),r.result.unresolvedCount>0&&(0,o.jsxs)("span",{children:["\u5F85\u786E\u8BA4 ",r.result.unresolvedCount," \u9879"]}),r.result.legacyWindows>0&&(0,o.jsxs)("span",{children:["\u65E7\u5B58\u6863\u7F3A\u5C11\u539F\u6587 ",r.result.legacyWindows," \u7A97\u53E3"]}),r.result.skippedSegments>0&&(0,o.jsxs)("span",{children:["\u8DF3\u8FC7\u5F02\u5E38\u5206\u6BB5 ",r.result.skippedSegments," \u6BB5"]}),r.result.unattachedCount>0&&(0,o.jsxs)("span",{style:{color:"var(--plm-danger)"},children:[r.result.unattachedCount," \u6761\u672A\u80FD\u6302\u8F7D\u5230\u5DE5\u4F5C\u533A\uFF08\u8BF7\u68C0\u67E5\u76EE\u5F55\u6743\u9650\uFF09"]})]})]})]}),(0,o.jsxs)("div",{style:{marginTop:"auto",display:"flex",justifyContent:"space-between",alignItems:"center",paddingTop:14,borderTop:"1px solid var(--plm-hairline)"},children:[(0,o.jsx)("button",{className:"plm-btn",disabled:pe||X,onClick:()=>{d?(R(!1),mn(""),ue(null),c(1)):c(2)},children:d?"\u2190 \u8FD4\u56DE\u7B2C\u4E00\u6B65":"\u2190 \u8FD4\u56DE\u4FEE\u6539"}),(0,o.jsxs)("div",{style:{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"},children:[r?.status==="running"&&(0,o.jsx)("button",{type:"button",className:"plm-btn",disabled:xe||r.pauseRequested||te,onClick:gt,children:r.pauseRequested||xe?"\u7B49\u5F85\u5F53\u524D\u6B65\u9AA4\u5B8C\u6210\u2026":"\u6682\u505C\u5206\u6790"}),r?.status==="paused"&&(0,o.jsx)("button",{type:"button",className:"plm-btn plm-btn-primary",disabled:xe||te,onClick:at,children:xe?"\u6B63\u5728\u6062\u590D\u2026":"\u7EE7\u7EED\u5206\u6790"}),pe&&(0,o.jsx)("button",{type:"button",className:"plm-btn",disabled:te,onClick:r.stalled?ht:kn,children:te?"\u6B63\u5728\u53D6\u6D88\u2026":r.stalled?"\u53D6\u6D88\u5E76\u91CD\u8BD5\u5F53\u524D\u6B65\u9AA4":"\u53D6\u6D88\u4EFB\u52A1"}),r?.status==="done"?(0,o.jsx)("button",{className:"plm-btn plm-btn-primary",onClick:a,children:"\u5B8C\u6210"}):r?.status==="paused"?null:d?(0,o.jsx)("button",{type:"button",className:"plm-btn plm-btn-primary",disabled:pe||X||T,onClick:()=>bt(r?.archiveDir||b),children:pe||X?"\u6B63\u5728\u5904\u7406\u2026":"\u7EE7\u7EED\u5904\u7406\uFF08\u81EA\u52A8\u7EED\u4F20\uFF09"}):(0,o.jsx)("button",{className:"plm-btn plm-btn-primary",disabled:pe||X||T||le.extractCount===0&&le.saveDshCount===0,onClick:Oe,children:r?.status==="running"||X?"\u6B63\u5728\u5904\u7406\u2026":r?.status==="error"||r?.status==="cancelled"?"\u7EE7\u7EED\u5904\u7406\uFF08\u81EA\u52A8\u7EED\u4F20\uFF09":"\u5F00\u59CB\u5904\u7406"})]})]})]}),r&&Qe&&(0,o.jsx)(xt,{job:r,onHide:()=>vn(!1)})]})]})]})}),document.body)}function Qt(){let[n,a]=(0,A.useState)(!1);return(0,o.jsxs)(o.Fragment,{children:[(0,o.jsxs)("button",{type:"button",className:"plm-dsh-sidebar-action",onClick:()=>a(!0),title:"\u5BFC\u5165\u804A\u5929\u8BB0\u5F55\uFF08\u652F\u6301\u6311\u9009\u7279\u5B9A\u5BF9\u8BDD\u5E76\u63D0\u53D6\u4E3A\u8BB0\u5FC6\uFF09",children:[(0,o.jsxs)("svg",{width:"15",height:"15",viewBox:"0 0 16 16",fill:"none",stroke:"currentColor",strokeWidth:"1.4",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[(0,o.jsx)("path",{d:"M8 2.5v7.5"}),(0,o.jsx)("path",{d:"M5.2 7.2L8 10l2.8-2.8"}),(0,o.jsx)("path",{d:"M2.5 11.5v1a1 1 0 001 1h9a1 1 0 001-1v-1"})]}),(0,o.jsx)("span",{children:"\u5BFC\u5165\u5BF9\u8BDD"})]}),n&&(0,o.jsx)(dt,{onClose:()=>a(!1)})]})}var Vn=["ASSETS","ARCHIVE","PROJECTS","REFERENCE","HUMAN","PERSONA","MEMORY","SYSTEM","CORE","SKILLS"],La=Math.PI*(3-Math.sqrt(5)),Ra=Math.PI*2/3,Ct=54,qn=48,Pa=34,ea=32,na=24,It=["core","skill","external"];function Ba(n=0){let a=Math.max(0,Number(n)||0);return a>=1e4?17.5:a>=5e3?13.5:a>=2e3?11:8.5}function Ta(n={}){return n.kind==="aggregate"?Math.min(26,12+Math.log2(Math.max(1,Number(n.aggregateCount)||1)+1)*1.35):Ba(n.chars)}function Ea(n){let a=2166136261;for(let s of String(n))a^=s.codePointAt(0),a=Math.imul(a,16777619);return(a>>>0)/4294967295*Math.PI*2}function Aa(n,a){let s=Vn.indexOf(n),p=Vn.indexOf(a);return s>=0&&p>=0?s-p:s>=0?-1:p>=0?1:n.localeCompare(a)}function _a(n,a,s,p){let c=[...p].sort((m,b)=>String(m.id).localeCompare(String(b.id))),g=Ea(a),y=c.map((m,b)=>{let v=s==="core"&&b<3,S=s==="core"?Ct*.68+(v?0:Ct*Math.sqrt(Math.ceil((b-2)/3))):Ct*Math.sqrt(b),D=v?g+b*Ra:g+b*La;return{node:m,x:Math.cos(D)*S,y:Math.sin(D)*S*.9,radius:Ta(m)}}),x=y.reduce((m,b)=>({minX:Math.min(m.minX,b.x-b.radius),maxX:Math.max(m.maxX,b.x+b.radius),minY:Math.min(m.minY,b.y-b.radius),maxY:Math.max(m.maxY,b.y+b.radius)}),{minX:1/0,maxX:-1/0,minY:1/0,maxY:-1/0}),{minX:C,maxX:I,minY:$,maxY:u}=x,f={x:(C+I)/2,y:($+u)/2};return{id:n,name:a,tier:s,points:y,cloudCenter:f,isCoreGroup:s==="core",z:s==="core"?48:s==="skill"?20:0,width:Math.max(104,I-C+Pa*2),height:Math.max(92,u-$+ea+na)}}function zt(n,a){return{minX:a.x-n.width/2,maxX:a.x+n.width/2,minY:a.y-n.height/2,maxY:a.y+n.height/2}}function Oa(n,a){return n.minX<a.maxX+qn&&n.maxX+qn>a.minX&&n.minY<a.maxY+qn&&n.maxY+qn>a.minY}function Zt(n){return Math.max(Math.hypot(n.minX,n.minY),Math.hypot(n.minX,n.maxY),Math.hypot(n.maxX,n.minY),Math.hypot(n.maxX,n.maxY))}function Wa(n){let a=new Map,s=[],c=n.find(x=>x.tier==="core")||n.find(x=>x.name==="MEMORY")||[...n].sort((x,C)=>C.points.length-x.points.length)[0];if(c){let x={x:0,y:0};a.set(c.id,x),s.push(zt(c,x))}let g=s.length?Zt(s[0]):0,y=0;for(let x of It){let C=n.filter(f=>f.tier===x&&f!==c);if(C.length===0)continue;let I=g+Math.max(...C.map(f=>Math.hypot(f.width/2,f.height/2)))+qn,$=Math.PI*2/C.length,u=-Math.PI/2+y%2*$*.5;for(let f=0;f<C.length;f+=1){let M=C[f],m=u+f*$,b=Math.max(24,Math.min(M.width,M.height)*.16),v=I,S,D;do if(S={x:Math.cos(m)*v,y:Math.sin(m)*v},D=zt(M,S),s.some(d=>Oa(D,d)))v+=b;else break;while(!0);a.set(M.id,S),s.push(D)}g=Math.max(...s.map(Zt)),y+=1}return a}function Je(n,a,s,p,c){if(!c)return{x:n,y:a};let g=n-p.x,y=a-p.y,x=-13*Math.PI/180,C=Math.cos(x),I=Math.sin(x),$=g*C-y*I,u=(g*I+y*C)*.74;return{x:p.x+$,y:p.y+u-s}}function ta(n=[],a=new Map,s=!1){let p=[],c=new Map;for(let l of n){let N=l.tier==="core"?"core":l.tier==="skill"?"skill":"external";if(N==="core"){p.push(l);continue}let z=l.group||"OTHER",B=`${N}:${z}`;c.has(B)||c.set(B,{id:B,name:z,tier:N,nodes:[]}),c.get(B).nodes.push(l)}let g=[...c.values()];p.length>0&&g.push({id:"core-nucleus",name:"CORE",tier:"core",nodes:p});let y=new Set(g.filter(l=>l.tier!=="core").filter((l,N,z)=>z.some((B,W)=>W!==N&&B.name===l.name)).map(l=>l.name)),x=g.sort((l,N)=>It.indexOf(l.tier)-It.indexOf(N.tier)||Aa(l.name,N.name)).map(l=>{let N=l.tier==="core"?"CORE":y.has(l.name)?`${l.name} / ${l.tier==="skill"?"SKILL":"EXT"}`:l.name;return _a(l.id,N,l.tier,l.nodes)});if(x.length===0)return{nodeMap:new Map,boxes:[],bounds:{x:-40,y:-40,w:400,h:340}};let C=Wa(x),I=[],$=[];for(let l of x){let N=C.get(l.id),z=zt(l,N),B=(ea-na)/2;I.push({id:l.id,name:l.name,tier:l.tier,nodeIds:l.points.map(({node:W})=>W.id),isCoreGroup:l.isCoreGroup,z:l.z,...z});for(let W of l.points){let V=a.get(W.node.path);$.push({...W.node,rawX:N.x+W.x-l.cloudCenter.x,rawY:N.y+W.y-l.cloudCenter.y+B,z:l.z,r:W.radius,limit:V?.limit||null,bodyChars:V?.bodyChars??W.node.chars,limitUsageRatio:V?.limitUsageRatio??0,overLimit:!!V?.overLimit})}}let u=Math.min(...I.map(l=>l.minX)),f=Math.max(...I.map(l=>l.maxX)),M=Math.min(...I.map(l=>l.minY)),m=Math.max(...I.map(l=>l.maxY)),b={x:(u+f)/2,y:(M+m)/2},v=new Map,S=1/0,D=1/0,d=-1/0,R=-1/0,Y=(l,N=0)=>{S=Math.min(S,l.x-N),D=Math.min(D,l.y-N),d=Math.max(d,l.x+N),R=Math.max(R,l.y+N)},O=I.map(l=>{let N=[Je(l.minX,l.minY,l.z,b,s),Je(l.maxX,l.minY,l.z,b,s),Je(l.maxX,l.maxY,l.z,b,s),Je(l.minX,l.maxY,l.z,b,s)],z=[Je(l.minX,l.minY,0,b,s),Je(l.maxX,l.minY,0,b,s),Je(l.maxX,l.maxY,0,b,s),Je(l.minX,l.maxY,0,b,s)];return N.forEach(B=>Y(B,14)),z.forEach(B=>Y(B,10)),{...l,corners:N,groundCorners:z,points:N.map(B=>`${B.x.toFixed(1)},${B.y.toFixed(1)}`).join(" "),groundPoints:z.map(B=>`${B.x.toFixed(1)},${B.y.toFixed(1)}`).join(" "),labelPos:{x:N[0].x+18,y:N[0].y+24}}});for(let l of $){let N=Je(l.rawX,l.rawY,l.z,b,s),z=Je(l.rawX,l.rawY,0,b,s);Y(N,l.r+22),Y(z,l.r+10),v.set(l.id,{...l,x:N.x,y:N.y,gx:z.x,gy:z.y})}let T=46;return{nodeMap:v,boxes:O,bounds:{x:S-T,y:D-T,w:Math.max(400,d-S+T*2),h:Math.max(340,R-D+T*2)}}}function Fa(n,a=0,s=800){let p=a===1?16:a===2?Math.max(1,s):1;return Math.max(-600,Math.min(600,(Number(n)||0)*p))}function aa(n,a=0,s=800){return Math.exp(-Fa(n,a,s)*.0012)}var Dt=["core","skill","external"];function ja(n={}){return String(n?.path||n?.id||"").replace(/\\/g,"/").replace(/^\/+/,"").split("/").filter(Boolean)}function Ha(n){return Dt.includes(n?.tier)?n.tier:"external"}function mt(n,a){return String(n.id).localeCompare(String(a.id))}function Xa(n,a){return Dt.indexOf(n.tier)-Dt.indexOf(a.tier)||String(n.group).localeCompare(String(a.group))}function Mn(n,a,s){return`aggregate:${n}:${a}:${encodeURIComponent(String(s))}`}function Dn({id:n,label:a,tier:s,group:p,children:c,members:g=[],kind:y="aggregate",depth:x=0}){let C=g.length?g:c.map(u=>u.node).filter(Boolean),I=g.length||c.reduce((u,f)=>u+(f.aggregateCount||1),0),$=g.reduce((u,f)=>u+(Number(f.chars)||0),0)||c.reduce((u,f)=>u+(Number(f.aggregateChars??f.chars)||0),0);return{id:n,path:"",label:a,description:`${I.toLocaleString()} \u4E2A\u5173\u8054\u8BB0\u5FC6\uFF0C\u9010\u7EA7\u5C55\u5F00\u67E5\u770B`,tier:s,group:p,chars:$,aggregateChars:$,aggregateCount:I,aggregateKind:y,kind:"aggregate",isMarkdown:!1,inDegree:0,outDegree:0,depth:x}}function Mt(n,a){let s=[...n].sort(mt),p=Math.min(a,Math.ceil(s.length/a)),c=Math.ceil(s.length/p),g=[];for(let y=0;y<s.length;y+=c)g.push(s.slice(y,y+c));return g}function oa(n={}){let a=Array.isArray(n?.nodes)?n.nodes:[],s=Array.isArray(n?.edges)?n.edges:[],p=new Map,c=new Map,g=new Map,y=new Set,x=[],C=new Map,I=[];for(let m of a){p.set(m.id,m);let b=Ha(m);if(b==="core"){I.push(m);continue}let v=String(m.group||"OTHER"),S=`${b}\0${v}`;C.has(S)||C.set(S,{tier:b,group:v,nodes:[]}),C.get(S).nodes.push(m)}let $=I.sort((m,b)=>{let v=(Number(m.inDegree)||0)+(Number(m.outDegree)||0);return(Number(b.inDegree)||0)+(Number(b.outDegree)||0)-v||mt(m,b)}),u=$.slice(0,6);for(let m of u)x.push(m.id),g.set(m.id,[m.id]);if($.length>6){let m=$.slice(6).sort(mt),b=Mn("core","core","satellites"),v=Dn({id:b,label:"\u6838\u5FC3\u536B\u661F",tier:"core",group:"CORE",children:[],members:m,kind:"core"});p.set(b,v),y.add(b),x.push(b);let S=(D,d,R,Y,O=[b])=>{if(d.length<=36){c.set(D,d.map(N=>N.id));for(let N of d)g.set(N.id,[...O,N.id]);return}let T=Mt(d,36),l=[];T.forEach((N,z)=>{let B=Mn("cluster","core",`${Y}:${R}:${z+1}`),W=Dn({id:B,label:`\u6838\u5FC3\u7C07 ${String(z+1).padStart(2,"0")}`,tier:"core",group:"CORE",children:[],members:N,kind:"cluster",depth:R});p.set(B,W),y.add(B),l.push(B);for(let V of N)g.set(V.id,[...O,B,V.id]);S(B,N,R+1,`${Y}:${z+1}`,[...O,B])}),c.set(D,l)};S(b,m,1,"core")}let f=[...C.values()].map(m=>({...m,nodes:m.nodes.sort(mt)})).sort(Xa);if(a.length<=120){for(let m of f)for(let b of m.nodes)x.push(b.id),g.set(b.id,[b.id]);return{roots:x,itemById:p,childrenById:c,pathByNodeId:g,aggregateIds:y,sourceNodes:a,sourceEdges:s}}if(a.length<=400){let m=(b,v,S,D,d)=>{if(v.length<=36){c.set(b,v.map(O=>O.id));for(let O of v)g.set(O.id,[...d,O.id]);return}let R=Mt(v,36),Y=[];R.forEach((O,T)=>{let l=T+1,N=Mn("cluster",v[0]?.tier||"external",`${D}:${l}`),z=Dn({id:N,label:`${D.split("/").pop()||"\u5206\u7EC4"} #${String(l).padStart(2,"0")}`,tier:v[0]?.tier||"external",group:v[0]?.group||"OTHER",children:[],members:O,kind:"cluster",depth:S});p.set(N,z),y.add(N),Y.push(N);for(let B of O)g.set(B.id,[...d,N,B.id]);m(N,O,S+1,`${D}:${l}`,[...d,N])}),c.set(b,Y)};for(let b of f){let v=[],S=new Map;for(let D of b.nodes){let d=ja(D);if(d.length<=1)v.push(D);else if(d.length===2){let R=d[0];S.has(R)||S.set(R,{depth:2,nodes:[]}),S.get(R).nodes.push(D)}else{let R=d.slice(0,2).join("/");S.has(R)||S.set(R,{depth:3,nodes:[]}),S.get(R).nodes.push(D)}}for(let D of v)x.push(D.id),g.set(D.id,[D.id]);for(let[D,d]of[...S.entries()].sort((R,Y)=>R[0].localeCompare(Y[0]))){let R=d.depth===2?24:12;if(d.nodes.length<=R){for(let l of d.nodes)x.push(l.id),g.set(l.id,[l.id]);continue}let Y=D.split("/").pop()||D,O=Mn("dir",b.tier,`${b.group}:${D}`),T=Dn({id:O,label:`${Y}/`,tier:b.tier,group:b.group,children:[],members:d.nodes,kind:"group",depth:d.depth-1});p.set(O,T),y.add(O),x.push(O);for(let l of d.nodes)g.set(l.id,[O,l.id]);m(O,d.nodes,1,D,[O])}}return{roots:x,itemById:p,childrenById:c,pathByNodeId:g,aggregateIds:y,sourceNodes:a,sourceEdges:s}}let M=16;for(let m of f){if(m.nodes.length<=M){for(let D of m.nodes)x.push(D.id),g.set(D.id,[D.id]);continue}let b=Mn("group",m.tier,m.group),v=Dn({id:b,label:m.group,tier:m.tier,group:m.group,children:[],members:m.nodes,kind:"group"});p.set(b,v),y.add(b),x.push(b);let S=(D,d,R,Y,O=[b])=>{if(d.length<=36){c.set(D,d.map(N=>N.id));for(let N of d)g.set(N.id,[...O,N.id]);return}let T=Mt(d,36),l=[];T.forEach((N,z)=>{let B=z+1,W=Mn("cluster",m.tier,`${m.group}:${Y}:${B}`),V=Dn({id:W,label:`${m.group} #${String(B).padStart(2,"0")}`,tier:m.tier,group:m.group,children:[],members:N,kind:"cluster",depth:R});p.set(W,V),y.add(W),l.push(W);for(let _ of N)g.set(_.id,[...O,W,_.id]);S(W,N,R+1,`${Y}:${B}`,[...O,W])}),c.set(D,l)};for(let D of m.nodes)g.set(D.id,[b,D.id]);S(b,m.nodes,1,"cluster")}return{roots:x,itemById:p,childrenById:c,pathByNodeId:g,aggregateIds:y,sourceNodes:a,sourceEdges:s}}function Ya(n,a=[]){let s=[...n.roots],p=[];for(let c of a){if(!n.aggregateIds.has(c)||!s.includes(c))break;p.push(c);let g=n.childrenById.get(c)||[],y=s.indexOf(c);s.splice(y,1,...g)}return p}function ia(n,a,s=[]){let p=Ya(a,s),c=[...a.roots];for(let u of p){let f=c.indexOf(u);if(f<0)break;c.splice(f,1,...a.childrenById.get(u)||[])}let g=new Set(c),y=new Map;for(let u of a.sourceNodes){let f=a.pathByNodeId.get(u.id)||[u.id],M=f[0];for(let m of p){let b=f.indexOf(m);if(b<0)break;M=f[b+1]||m}g.has(M)&&y.set(u.id,M)}let x=new Map;for(let u of a.sourceEdges){let f=y.get(u.source),M=y.get(u.target);if(!f||!M||f===M)continue;let m=u.kind||"link",b=`${f}\0${M}\0${m}`,v=x.get(b)||{source:f,target:M,kind:m,label:u.label||"",count:0};v.count+=Number(u.weight)>0?Number(u.weight):1,x.set(b,v)}let C=[...x.values()].sort((u,f)=>f.count-u.count||u.source.localeCompare(f.source)||u.target.localeCompare(f.target)).slice(0,480).map(u=>({...u,weight:u.count})),I=c.map(u=>a.itemById.get(u)).filter(Boolean),$=[{id:"",label:"\u661F\u56FE\u603B\u89C8"},...p.map(u=>({id:u,label:a.itemById.get(u)?.label||"\u672A\u547D\u540D\u533A\u57DF"}))];return{nodes:I,edges:C,expandedPath:p,breadcrumbs:$,visibleNodeCount:I.length,visibleEdgeCount:C.length}}var e=require("react/jsx-runtime"),Ga=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];function qa(n){return n==="core"?"var(--memory-scene-core-accent)":n==="skill"?"var(--memory-scene-skill-accent)":"var(--memory-scene-external-accent)"}function Va(n,a=!1){return a?"var(--memory-scene-aggregate-fill)":n==="core"?"var(--memory-scene-core-fill)":n==="skill"?"var(--memory-scene-skill-fill)":"var(--memory-scene-external-fill)"}function la(n=0){let a=Math.max(0,Number(n)||0);return a>=1e4?`${(a/1e3).toFixed(0)}k`:a>=1e3?`${(a/1e3).toFixed(1)}k`:String(a)}function Ja({graph:n,layout:a,highlightedPaths:s=[],selectedNodeId:p="",matchingNodeIds:c=new Set,onSelectNode:g,onOpenFile:y,graphControlsRef:x}){let[C,I]=(0,h.useState)(1),[$,u]=(0,h.useState)({x:0,y:0}),[f,M]=(0,h.useState)(null),m=(0,h.useRef)(null),b=(0,h.useRef)(null),v=(0,h.useMemo)(()=>new Set(s||[]),[s]),S=n?.edges||[],D=(0,h.useMemo)(()=>{let l=f||p;if(!l)return null;let N=new Set([l]);for(let z of S)z.source===l&&N.add(z.target),z.target===l&&N.add(z.source);return N},[f,p,S]),d=f?a.nodeMap.get(f):null,R=(0,h.useMemo)(()=>{let l=a.bounds,N=l.w/C,z=l.h/C,B=l.x+l.w/2-$.x,W=l.y+l.h/2-$.y;return`${B-N/2} ${W-z/2} ${N} ${z}`},[a.bounds,C,$]);(0,h.useEffect)(()=>{I(1),u({x:0,y:0})},[a]),(0,h.useEffect)(()=>{let l=b.current;if(!l)return;let N=z=>{z.preventDefault(),z.stopPropagation();let B=aa(z.deltaY,z.deltaMode,l.clientHeight);I(W=>Math.max(.45,Math.min(2.6,Number((W*B).toFixed(3)))))};return l.addEventListener("wheel",N,{capture:!0,passive:!1}),()=>l.removeEventListener("wheel",N,!0)},[]),(0,h.useEffect)(()=>{let l=p?a.nodeMap.get(p):null;l&&u({x:a.bounds.x+a.bounds.w/2-l.x,y:a.bounds.y+a.bounds.h/2-l.y})},[p,a]),(0,h.useEffect)(()=>{if(x)return x.current={fit:()=>{I(1),u({x:0,y:0})},zoomIn:()=>I(l=>Math.min(2.6,+(l*1.2).toFixed(2))),zoomOut:()=>I(l=>Math.max(.45,+(l/1.2).toFixed(2))),reset:()=>{I(1),u({x:0,y:0})}},()=>{x.current=null}},[x]);let Y=(0,h.useMemo)(()=>a.boxes.filter(l=>!l.isCoreGroup),[a.boxes]),O=(0,h.useMemo)(()=>a.boxes.filter(l=>l.isCoreGroup),[a.boxes]),T=(0,h.useMemo)(()=>{let l=N=>{if(!N.length)return 0;let z=[...N].sort((B,W)=>B-W);return z[Math.floor(z.length/2)]};return["core","skill","external"].flatMap(N=>{let z=a.boxes.filter(V=>V.tier===N);if(z.length===0)return[];let B=z.map(V=>N!=="core"?Math.hypot((V.minX+V.maxX)/2,(V.minY+V.maxY)/2):Math.max(Math.hypot(V.minX,V.minY),Math.hypot(V.minX,V.maxY),Math.hypot(V.maxX,V.minY),Math.hypot(V.maxX,V.maxY))+28),W=l(B);return W>24?[{tier:N,radius:W}]:[]})},[a.boxes]);return(0,e.jsxs)("div",{ref:b,className:"plm-graph-wrap memory-graph-renderer",children:[(0,e.jsx)("div",{className:"plm-graph-stage",children:(0,e.jsxs)("svg",{className:"plm-graph-svg",viewBox:R,preserveAspectRatio:"xMidYMid meet",onPointerDown:l=>{if(l.target.closest("g[data-node]"))return;let N=l.currentTarget.getScreenCTM()?.a||1;m.current={x:l.clientX,y:l.clientY,panX:$.x,panY:$.y,scale:N},l.currentTarget.setPointerCapture(l.pointerId)},onPointerMove:l=>{m.current&&u({x:m.current.panX+(l.clientX-m.current.x)/m.current.scale,y:m.current.panY+(l.clientY-m.current.y)/m.current.scale})},onPointerUp:()=>{m.current=null},onPointerLeave:()=>{m.current=null},onPointerCancel:()=>{m.current=null},children:[[...Y,...O].map(l=>(0,e.jsxs)("g",{children:[(0,e.jsx)("rect",{className:"memory-graph-region",x:l.minX,y:l.minY,width:Math.max(24,l.maxX-l.minX),height:Math.max(24,l.maxY-l.minY),rx:"2",fill:"none",stroke:(l.isCoreGroup,"var(--memory-scene-boundary)"),strokeWidth:"1"}),(0,e.jsx)("text",{x:l.minX+6,y:l.minY-8,fill:"var(--memory-scene-fg-dim)",fontSize:"11.5",fontWeight:"700",letterSpacing:"0.06em",children:l.name})]},`plate-${l.name}`)),S.map((l,N)=>{let z=a.nodeMap.get(l.source),B=a.nodeMap.get(l.target);if(!z||!B)return null;let W=f||p,V=!!(W&&(l.source===W||l.target===W)),_=!!(W&&!V);return(0,e.jsx)("line",{x1:z.x.toFixed(1),y1:z.y.toFixed(1),x2:B.x.toFixed(1),y2:B.y.toFixed(1),stroke:V?"var(--memory-scene-accent)":"var(--memory-scene-fg-dim)",strokeWidth:V?1.4:.85,strokeOpacity:_?.06:V?.72:.22,strokeLinecap:"round",pointerEvents:"none",style:{transition:"stroke 260ms cubic-bezier(0.22, 1, 0.36, 1), stroke-opacity 260ms cubic-bezier(0.22, 1, 0.36, 1), stroke-width 260ms cubic-bezier(0.22, 1, 0.36, 1)"}},N)}),[...a.nodeMap.values()].map(l=>{let N=f===l.id,z=v.has(l.path),B=p===l.id,W=c.has(l.id),V=D&&!D.has(l.id)&&!W&&!z,_=String(l.label||l.path||"\u672A\u547D\u540D"),K=l.kind==="aggregate",fe=_.length>10?`${_.slice(0,9)}\u2026`:_;return(0,e.jsxs)("g",{"data-node":l.id,"data-selection-state":B?"selected":N?"hover":"idle",transform:`translate(${l.x.toFixed(1)}, ${l.y.toFixed(1)})`,role:"button",tabIndex:0,"aria-label":K?`${_}\uFF0C\u5305\u542B ${l.aggregateCount} \u6761\u8BB0\u5FC6`:`${_}\uFF0C${l.path||""}`,"aria-pressed":B,style:{cursor:"pointer",opacity:V?.22:1,transition:"opacity 260ms cubic-bezier(0.22, 1, 0.36, 1)"},onMouseEnter:()=>M(l.id),onMouseLeave:()=>M(null),onFocus:()=>M(l.id),onBlur:()=>M(null),onKeyDown:X=>{(X.key==="Enter"||X.key===" ")&&(X.preventDefault(),g?.(l.id))},onClick:()=>g?.(l.id),onDoubleClick:X=>{X.stopPropagation(),!K&&l.path&&y?.(l.path)},children:[(0,e.jsx)("title",{children:K?`${_} \xB7 ${l.aggregateCount} \u6761\u8BB0\u5FC6\uFF08\u70B9\u51FB\u5C55\u5F00\uFF09`:`${_} \xB7 ${l.path||""}\uFF08\u53CC\u51FB\u6253\u5F00\uFF09`}),(0,e.jsx)("circle",{r:Math.max(l.r+6,16),fill:"transparent",pointerEvents:"all"}),z&&(0,e.jsx)("circle",{r:l.r+4,fill:"none",stroke:"var(--memory-scene-accent)",strokeWidth:"1.5",className:"plm-node-ping-ring"}),(N||B)&&(0,e.jsx)("circle",{r:l.r+4,fill:"none",stroke:qa(l.tier),strokeWidth:"1.2",opacity:"0.72"}),(0,e.jsx)("circle",{r:l.r,fill:Va(l.tier,K),stroke:B||W?"var(--memory-scene-accent)":"var(--memory-scene-ring)",strokeWidth:B||W?2:1,strokeDasharray:K?"3 2":void 0,style:{transition:"stroke 220ms ease, stroke-width 220ms ease"}}),K&&(0,e.jsx)("text",{y:"3.5",textAnchor:"middle",fill:"var(--memory-scene-fg)",fontSize:"8.5",fontWeight:"700",fontFamily:"var(--plm-mono)",pointerEvents:"none",children:la(l.aggregateCount)}),(0,e.jsx)("text",{y:l.r+12,textAnchor:"middle",fill:N||z||B||W?"var(--memory-scene-fg)":"var(--memory-scene-fg-muted)",fontWeight:N||z||B?"600":"400",fontSize:"9",pointerEvents:"none",children:fe})]},l.id)})]})}),d&&(0,e.jsxs)("div",{className:"plm-hover-card","data-visualization":"hover-readout",children:[(0,e.jsx)("div",{className:"plm-hover-card-path",children:d.path||d.group}),(0,e.jsx)("div",{className:"plm-hover-card-title",children:d.label||d.path||"\u8BB0\u5FC6\u533A\u57DF"}),d.description&&(0,e.jsx)("div",{style:{color:"var(--plm-topo-ink-2)",fontSize:11,marginBottom:3},children:d.description}),(0,e.jsx)("div",{className:"plm-hover-card-meta",children:d.kind==="aggregate"?`${la(d.aggregateCount)} \u7BC7\u8BB0\u5FC6 \xB7 \u70B9\u51FB\u4E0B\u94BB`:`${d.tier==="core"?"\u6838\u5FC3\u8BB0\u5FC6":d.tier==="skill"?"\u6280\u80FD":"\u5916\u90E8\u8BB0\u5FC6"} \xB7 ${d.bodyChars??d.chars} \u5B57${d.limit?` / ${d.limit}`:""} \xB7 \u53CC\u51FB\u6253\u5F00`})]}),(0,e.jsxs)("div",{className:"plm-letta-legend","aria-label":"\u56FE\u8C31\u56FE\u4F8B",children:[(0,e.jsxs)("div",{className:"plm-letta-legend-col",children:[(0,e.jsx)("div",{className:"plm-letta-legend-head",children:"\u8282\u70B9"}),(0,e.jsxs)("div",{className:"plm-letta-legend-row",children:[(0,e.jsx)("span",{className:"plm-letta-dot-slot",children:(0,e.jsx)("i",{className:"plm-letta-dot",style:{width:10,height:10,background:"var(--memory-scene-core-fill)"}})}),(0,e.jsx)("span",{children:"\u6838\u5FC3"})]}),(0,e.jsxs)("div",{className:"plm-letta-legend-row",children:[(0,e.jsx)("span",{className:"plm-letta-dot-slot",children:(0,e.jsx)("i",{className:"plm-letta-dot",style:{width:10,height:10,background:"var(--memory-scene-external-fill)"}})}),(0,e.jsx)("span",{children:"\u5916\u90E8"})]}),(0,e.jsxs)("div",{className:"plm-letta-legend-row",children:[(0,e.jsx)("span",{className:"plm-letta-dot-slot",children:(0,e.jsx)("i",{className:"plm-letta-dot",style:{width:10,height:10,background:"var(--memory-scene-skill-fill)"}})}),(0,e.jsx)("span",{children:"\u6280\u80FD"})]})]}),(0,e.jsxs)("div",{className:"plm-letta-legend-col",children:[(0,e.jsx)("div",{className:"plm-letta-legend-head",children:"\u6587\u4EF6\u957F\u5EA6"}),(0,e.jsxs)("div",{className:"plm-letta-legend-row",children:[(0,e.jsx)("span",{className:"plm-letta-dot-slot",children:(0,e.jsx)("i",{className:"plm-letta-dot",style:{width:18,height:18,background:"var(--memory-scene-external-fill)"}})}),(0,e.jsx)("span",{children:"10k"})]}),(0,e.jsxs)("div",{className:"plm-letta-legend-row",children:[(0,e.jsx)("span",{className:"plm-letta-dot-slot",children:(0,e.jsx)("i",{className:"plm-letta-dot",style:{width:14,height:14,background:"var(--memory-scene-external-fill)"}})}),(0,e.jsx)("span",{children:"5k"})]}),(0,e.jsxs)("div",{className:"plm-letta-legend-row",children:[(0,e.jsx)("span",{className:"plm-letta-dot-slot",children:(0,e.jsx)("i",{className:"plm-letta-dot",style:{width:10,height:10,background:"var(--memory-scene-external-fill)"}})}),(0,e.jsx)("span",{children:"0k"})]})]}),(0,e.jsxs)("div",{className:"plm-letta-legend-col",children:[(0,e.jsx)("div",{className:"plm-letta-legend-head",children:"\u5730\u56FE"}),(0,e.jsxs)("div",{className:"plm-letta-legend-row",children:[(0,e.jsx)("span",{className:"plm-letta-line-sample"}),(0,e.jsx)("span",{children:"\u5F15\u7528"})]}),(0,e.jsxs)("div",{className:"plm-letta-legend-row",children:[(0,e.jsx)("span",{className:"plm-letta-box-sample"}),(0,e.jsx)("span",{children:"\u5206\u7EC4"})]})]})]}),(0,e.jsxs)("div",{className:"plm-letta-zoom",role:"group","aria-label":"\u56FE\u8C31\u7F29\u653E",children:[(0,e.jsx)("button",{type:"button",title:"\u653E\u5927",onClick:()=>x?.current?.zoomIn?.(),children:"+"}),(0,e.jsx)("button",{type:"button",title:"\u7F29\u5C0F",onClick:()=>x?.current?.zoomOut?.(),children:"\u2212"}),(0,e.jsx)("button",{type:"button",className:"is-small-txt",title:"\u9002\u914D\u753B\u5E03",onClick:()=>x?.current?.fit?.(),children:"FIT"})]})]})}function Ua({graph:n,files:a,highlightedPaths:s,loadError:p,loading:c,onRetry:g,onOpenFile:y}){let[x,C]=(0,h.useState)(""),[I,$]=(0,h.useState)("all"),[u,f]=(0,h.useState)([]),[M,m]=(0,h.useState)(""),b=(0,h.useRef)(null),v=(0,h.useMemo)(()=>[...new Set((n?.nodes||[]).map(K=>K.group||"OTHER"))].sort((K,fe)=>{let X=Vn.indexOf(K),ce=Vn.indexOf(fe);return X>=0&&ce>=0?X-ce:X>=0?-1:ce>=0?1:K.localeCompare(fe)}),[n]),S=(0,h.useMemo)(()=>{let _=(n?.nodes||[]).filter(X=>I==="all"||(X.group||"OTHER")===I),K=new Set(_.map(X=>X.id)),fe=(n?.edges||[]).filter(X=>K.has(X.source)&&K.has(X.target));return{nodes:_,edges:fe}},[n,I]),D=(0,h.useMemo)(()=>oa(S),[S]),d=(0,h.useMemo)(()=>ia(S,D,u),[S,D,u]),R=(0,h.useMemo)(()=>new Map(a.map(_=>[_.path,_])),[a]),Y=(0,h.useMemo)(()=>ta(d.nodes,R),[d,R]),O=x.trim().toLocaleLowerCase(),T=(0,h.useMemo)(()=>O?S.nodes.filter(_=>[_.label,_.path,_.description].some(K=>String(K||"").toLocaleLowerCase().includes(O))):[],[O,S]),l=(0,h.useMemo)(()=>new Set(T.map(_=>_.id)),[T]),N=S.nodes.find(_=>_.id===M)||null;(0,h.useEffect)(()=>{let _=d.expandedPath;(_.length!==u.length||_.some((K,fe)=>K!==u[fe]))&&f(_)},[u,d]),(0,h.useEffect)(()=>{M&&!S.nodes.some(_=>_.id===M)&&m("")},[M,S]);let z=_=>{_&&(f(D.pathByNodeId.get(_.id)?.slice(0,-1)||[]),m(_.id))},B=_=>{if(D.aggregateIds.has(_)){f([...d.expandedPath,_]),m("");return}m(_)},W=_=>{C(_);let K=_.trim().toLocaleLowerCase();if(!K){m(""),f([]);return}let fe=S.nodes.find(X=>[X.label,X.path,X.description].some(ce=>String(ce||"").toLocaleLowerCase().includes(K)));fe?z(fe):(m(""),f([]))},V=_=>{f(d.expandedPath.slice(0,_)),m("")};return(0,e.jsx)("div",{className:"plm-pane memory-graph-pane","data-visualization":"graph-console",children:(0,e.jsxs)("div",{className:"memory-graph-surface","data-visualization":"view-stage",children:[(0,e.jsx)("div",{className:"plm-canvas-float-top",children:(0,e.jsxs)("div",{className:"plm-canvas-float-group",children:[(0,e.jsx)("input",{type:"search",className:"plm-float-input",value:x,onChange:_=>W(_.target.value),placeholder:"\u641C\u7D22\u8BB0\u5FC6\u8282\u70B9\u2026","aria-label":"\u641C\u7D22\u8BB0\u5FC6\u8282\u70B9"}),(0,e.jsxs)("select",{className:"plm-float-select",value:I,onChange:_=>{$(_.target.value),f([]),m("")},"aria-label":"\u6309\u5206\u7C7B\u7B5B\u9009\u56FE\u8C31",children:[(0,e.jsx)("option",{value:"all",children:"\u5168\u90E8\u5206\u7C7B"}),v.map(_=>(0,e.jsx)("option",{value:_,children:_},_))]}),N&&(0,e.jsxs)("button",{type:"button",className:"plm-btn plm-btn-sm",style:{height:28,background:"color-mix(in srgb, var(--memory-scene-canvas) 92%, transparent)"},onClick:()=>y(N.path),children:["\u6253\u5F00 ",N.label||N.path]})]})}),d.breadcrumbs.length>1&&(0,e.jsx)("nav",{className:"plm-float-crumb-bar","aria-label":"\u56FE\u8C31\u5C42\u7EA7",children:d.breadcrumbs.map((_,K)=>(0,e.jsxs)(h.default.Fragment,{children:[K>0&&(0,e.jsx)("span",{"aria-hidden":"true",children:"/"}),(0,e.jsx)("button",{type:"button",className:K===d.breadcrumbs.length-1?"is-current":"",onClick:()=>V(K),children:_.label})]},_.id||"overview"))}),S.nodes.length===0?(0,e.jsxs)("div",{className:"memory-graph-empty",role:p?"alert":"status",children:[(0,e.jsx)("strong",{children:c?"\u6B63\u5728\u52A0\u8F7D\u8BB0\u5FC6\u56FE\u8C31":p?"\u56FE\u8C31\u52A0\u8F7D\u5931\u8D25":"\u8FD8\u6CA1\u6709\u53EF\u5C55\u793A\u7684\u8BB0\u5FC6"}),(0,e.jsx)("span",{children:c?"\u6B63\u5728\u6574\u7406\u8282\u70B9\u4E0E\u6700\u8FD1\u66F4\u6539\u2026":p||"\u6DFB\u52A0\u6216\u5BFC\u5165\u8BB0\u5FC6\u540E\uFF0C\u5206\u7C7B\u56FE\u8C31\u4F1A\u663E\u793A\u5728\u8FD9\u91CC\u3002"}),!c&&p&&(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:g,children:"\u91CD\u8BD5"})]}):(0,e.jsx)(Ja,{graph:d,layout:Y,highlightedPaths:s,matchingNodeIds:l,selectedNodeId:M,onSelectNode:B,onOpenFile:y,graphControlsRef:b})]})})}function Jn(n=""){let a=String(n||"").replace(/\\/g,"/").split("/"),s=[];for(let p of a)!p||p==="."||(p===".."?s.length>0&&s.pop():s.push(p));return s.join("/")}function ct(n="",a="",s=null){let p=String(n||"").trim(),c=p.indexOf("#"),g=(c>=0?p.slice(0,c):p).trim(),y=c>=0?p.slice(c+1):"";if(!g)return{resolved:"",exists:!1,tier:"external",anchor:y};let x=Jn(a),C=x.includes("/")?x.slice(0,x.lastIndexOf("/")):"",I=g.startsWith("/")?Jn(g.slice(1)):Jn(C?`${C}/${g}`:g),$=Jn(g.replace(/^\.?\//,"")),u=[I];if(I.endsWith(".md")||u.push(`${I}.md`),$&&$!==I&&(u.push($),$.endsWith(".md")||u.push(`${$}.md`)),s&&s.size>0)for(let f of u){let M=s.get(f);if(M)return{resolved:M.path,exists:!0,tier:M.tier||"external",anchor:y}}return{resolved:I||$,exists:!1,tier:"external",anchor:y}}function Ka(n=""){let a=String(n||"").match(/@@\s+-\d+(?:,\d+)?\s+\+(\d+)(?:,\d+)?\s+@@/);if(!a)return String(n||"").trim();let s=Number(a[1]||1);return s<=1?"File start":`${s-1} unmodified lines`}function Qa(n,a,s,p){let c=String(n??""),g=/(\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)|\[\[([^\]]+)\]\]|\*\*[^*]+\*\*)/g,y=[],x=0,C,I=0;for(;(C=g.exec(c))!==null;){C.index>x&&y.push(c.slice(x,C.index));let $=C[0];if($.startsWith("**"))y.push((0,e.jsx)("span",{className:"plm-diff-bold",children:$},I++));else if(C[4]){let[u]=C[4].split("|"),f=ct(u,a,s),M=`plm-diff-link ${f.exists?f.tier==="core"?"is-core":"":"is-missing"}`;y.push((0,e.jsx)("button",{type:"button",className:M,title:f.exists?`\u8DF3\u8F6C\u5230 ${f.resolved}`:`\u672A\u627E\u5230\u8BB0\u5FC6\u6587\u4EF6\uFF1A${f.resolved}`,onClick:m=>{m.stopPropagation(),f.resolved&&p?.(f.resolved)},children:$},I++))}else{let u=C[3];if(/^(https?:|mailto:)/i.test(u))y.push($);else{let f=ct(u,a,s),M=`plm-diff-link ${f.exists?f.tier==="core"?"is-core":"":"is-missing"}`;y.push((0,e.jsx)("button",{type:"button",className:M,title:f.exists?`\u8DF3\u8F6C\u5230 ${f.resolved}`:`\u672A\u627E\u5230\u8BB0\u5FC6\u6587\u4EF6\uFF1A${f.resolved}`,onClick:m=>{m.stopPropagation(),f.resolved&&p?.(f.resolved)},children:$},I++))}}x=C.index+$.length}return x===0?c:(x<c.length&&y.push(c.slice(x)),y)}function Za(n={}){let a=String(n.message||"").toLowerCase();return a.startsWith("dream")||a.includes("reflection")||a.includes("\u68A6\u5883")?{key:"dream",label:"Dreaming",cls:"is-dream"}:a.startsWith("scribe")||a.includes("\u6F5C\u610F\u8BC6")||a.includes("\u5FAE\u6C89\u6DC0")?{key:"scribe",label:"Scribe",cls:"is-scribe"}:a.startsWith("import")||a.includes("\u5BFC\u5165")||a.includes("\u5F52\u5E76")?{key:"import",label:"Import",cls:"is-import"}:a.startsWith("rollback")||a.includes("\u6062\u590D")||a.includes("\u56DE\u6EDA")?{key:"rollback",label:"Rollback",cls:"is-rollback"}:{key:"manual",label:"Manual",cls:""}}function eo({files:n=[],fileMetaMap:a=null,expandedFiles:s,toggleFileExpand:p,onOpenFile:c,onRollbackFile:g,rollbackHash:y,rollingBack:x,setRollingBack:C,onQuickFeedback:I}){let[$,u]=(0,h.useState)(""),[f,M]=(0,h.useState)(""),[m,b]=(0,h.useState)(!1);return(n||[]).map(v=>{let S=s.has(v.path),D=$===v.path;return(0,e.jsxs)("div",{className:"plm-diff-item",children:[(0,e.jsxs)("div",{className:"plm-diff-item-head",onClick:()=>p(v.path),children:[(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:7,minWidth:0,flex:1},children:[(0,e.jsx)("span",{style:{fontSize:10,color:"var(--plm-topo-ink-3)",width:10,flexShrink:0},children:S?"\u25BE":"\u25B8"}),(0,e.jsx)("span",{className:"plm-diff-path",title:v.path,children:v.path})]}),(0,e.jsxs)("div",{className:"plm-diff-head-actions",children:[(0,e.jsxs)("span",{style:{display:"inline-flex",gap:5,marginRight:4,fontSize:11,fontFamily:"var(--plm-mono)",fontVariantNumeric:"tabular-nums"},children:[v.additions>0&&(0,e.jsxs)("span",{style:{color:"var(--plm-topo-ok)"},children:["+",v.additions]}),v.deletions>0&&(0,e.jsxs)("span",{style:{color:"var(--plm-topo-alert)"},children:["\u2212",v.deletions]})]}),c&&(0,e.jsx)("button",{type:"button",className:"plm-diff-act-btn",title:"\u6253\u5F00\u5E76\u7F16\u8F91\u6B64\u6587\u4EF6","aria-label":"\u7F16\u8F91\u6587\u4EF6",onClick:d=>{d.stopPropagation(),c(v.path)},children:(0,e.jsxs)("svg",{width:"13",height:"13",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,e.jsx)("path",{d:"M12 20h9"}),(0,e.jsx)("path",{d:"M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"})]})}),v.status!=="deleted"&&g&&y&&(0,e.jsx)("button",{type:"button",className:"plm-diff-act-btn",title:x===v.path?"\u6B63\u5728\u6062\u590D\u2026":"\u56DE\u6EDA\u6B64\u6587\u4EF6\u5230\u5F53\u524D\u7248\u672C","aria-label":"\u56DE\u6EDA\u6B64\u6587\u4EF6",disabled:x===v.path,onClick:async d=>{d.stopPropagation(),C(v.path);try{await g(v.path,y)}finally{C("")}},children:(0,e.jsxs)("svg",{width:"13",height:"13",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,e.jsx)("path",{d:"M3 7v6h6"}),(0,e.jsx)("path",{d:"M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"})]})}),I&&(0,e.jsx)("button",{type:"button",className:`plm-diff-act-btn ${D?"is-active":""}`,title:"\u9488\u5BF9\u6B64\u6539\u52A8\u8BB0\u5F55\u4E00\u6761\u77EB\u6B63\u89C4\u5219","aria-label":"\u8BB0\u5F55\u77EB\u6B63\u89C4\u5219",onClick:d=>{d.stopPropagation(),u(D?"":v.path),M("")},children:(0,e.jsx)("svg",{width:"13",height:"13",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round",children:(0,e.jsx)("path",{d:"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"})})})]})]}),D&&(0,e.jsxs)("form",{className:"plm-inline-correct",onSubmit:async d=>{if(d.preventDefault(),!!f.trim()){b(!0);try{await I(f.trim(),`\u6587\u4EF6 ${v.path}`),M(""),u("")}finally{b(!1)}}},children:[(0,e.jsx)("input",{placeholder:`\u6307\u51FA ${v.path} \u54EA\u91CC\u5199\u504F\u4E86\uFF0C\u6C89\u6DC0\u4E3A\u77EB\u6B63\u89C4\u5219\u2026`,value:f,onChange:d=>M(d.target.value),autoFocus:!0}),(0,e.jsx)("button",{type:"submit",className:"plm-btn plm-btn-primary plm-btn-sm",disabled:m||!f.trim(),children:m?"\u4FDD\u5B58\u2026":"\u8BB0\u5165\u89C4\u5219"})]}),S&&(0,e.jsx)("div",{className:"plm-diff-body",children:(v.lines||[]).slice(0,180).map((d,R)=>(0,e.jsx)("div",{className:`plm-diff-line ${d.type}`,children:d.type==="hunk"?(0,e.jsx)("span",{children:Ka(d.text)}):(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("span",{className:"plm-ln",children:d.newNum??d.oldNum??""}),(0,e.jsx)("span",{style:{flex:1,minWidth:0},children:Qa(d.text,v.path,a,c)})]})},R))})]},v.path)})}function sa(n){return eo(n)}function no({bodyId:n,history:a,fileMetaMap:s=null,dreams:p=[],feedbackList:c=[],overLimitFiles:g=[],onRefresh:y,onOpenFile:x,onRollbackFile:C,onCommitFilesChange:I,onApproveDream:$,onRejectDream:u,onRunDream:f,onAddFeedback:M,onDeleteFeedback:m,onOpenAuditModal:b}){let v=a?.commits||[],S=(0,h.useMemo)(()=>p.filter(L=>L.status==="pending_review"),[p]),[D,d]=(0,h.useState)("history"),[R,Y]=(0,h.useState)(""),[O,T]=(0,h.useState)(v[0]?.hash||""),[l,N]=(0,h.useState)(null),[z,B]=(0,h.useState)(()=>new Set),[W,V]=(0,h.useState)(""),[_,K]=(0,h.useState)(!1),[fe,X]=(0,h.useState)(0),[ce,te]=(0,h.useState)("idle"),[ye,xe]=(0,h.useState)(""),[Re,an]=(0,h.useState)(()=>new Set),[Pe,we]=(0,h.useState)(""),[Ne,ae]=(0,h.useState)(""),[Ue,Cn]=(0,h.useState)(!1),Ee=(0,h.useMemo)(()=>R?v.filter(L=>String(L.date||L.isoDate||"").startsWith(R)):v,[v,R]);(0,h.useEffect)(()=>{let L=Ee.length>0?Ee:v;L.length>0&&(!O||!L.some(Q=>Q.hash===O))?T(L[0].hash):L.length===0&&(T(""),N(null),te("idle"),D==="history"&&I?.([]))},[v,Ee,O,D]),(0,h.useEffect)(()=>{if(S.length>0&&(!ye||!S.some(L=>L.id===ye))){xe(S[0].id);let L=S[0]?.files?.[0]?.path;an(L?new Set([L]):new Set)}else S.length===0&&xe("")},[S,ye]);let We=S.find(L=>L.id===ye)||S[0]||null;(0,h.useEffect)(()=>{if(D==="pending"){let L=(We?.files||[]).map(Q=>Q.path);I?.(L)}else if(D==="history"){let L=(l?.files||[]).map(Q=>Q.path);I?.(L)}else I?.([])},[D,We,l]),(0,h.useEffect)(()=>{if(!O)return;let L=!0;return N(null),te("loading"),E("memory:commitDiff",{bodyId:n,hash:O}).then(Q=>{if(!L)return;N(Q),te("ready"),K(!1);let ne=(Q?.files||[]).map(De=>De.path);D==="history"&&I?.(ne);let Ce=ne[0];B(Ce?new Set([Ce]):new Set)}).catch(()=>{L&&(N(null),te("error"),B(new Set),D==="history"&&I?.([]))}),()=>{L=!1}},[n,O,fe]);let Ln=L=>{B(Q=>{let ne=new Set(Q);return ne.has(L)?ne.delete(L):ne.add(L),ne})},Fe=L=>{an(Q=>{let ne=new Set(Q);return ne.has(L)?ne.delete(L):ne.add(L),ne})},hn=()=>{let L=l?.hash||l?.shortHash;if(L)try{navigator.clipboard?.writeText(L),K(!0),setTimeout(()=>K(!1),1600)}catch{}},Se=(0,h.useMemo)(()=>{let L=a?.heatmap?.cells||[],Q=[],ne=[];for(let De of L)De.dow===0&&ne.length>0&&(Q.push(ne),ne=[]),ne.push(De);ne.length>0&&Q.push(ne);let Ce=-1;return Q.map(De=>{let re=De[0]?.month,ve=re!==void 0&&re!==Ce;return ve&&(Ce=re),{cells:De,label:ve?Ga[re]:""}})},[a]),He=l?Za(l):null,se=S.length+g.length;return(0,e.jsxs)("div",{className:"plm-deck-pane",children:[(0,e.jsxs)("div",{className:"plm-deck-tabs",children:[(0,e.jsxs)("div",{className:"plm-deck-tab-group",role:"tablist","aria-label":"\u8BB0\u5FC6\u6F14\u5316\u4E0E\u77EB\u6B63",children:[(0,e.jsx)("button",{type:"button",role:"tab","aria-selected":D==="history",className:`plm-deck-tab ${D==="history"?"is-active":""}`,onClick:()=>d("history"),children:(0,e.jsx)("span",{children:"\u6700\u8FD1\u7684\u5185\u5B58\u66F4\u6539"})}),(0,e.jsxs)("button",{type:"button",role:"tab","aria-selected":D==="pending",className:`plm-deck-tab ${D==="pending"?"is-active":""}`,onClick:()=>d("pending"),children:[(0,e.jsx)("span",{children:"\u5F85\u5BA1\u77EB\u6B63"}),se>0&&(0,e.jsx)("span",{className:"plm-deck-count is-alert",children:se})]}),(0,e.jsxs)("button",{type:"button",role:"tab","aria-selected":D==="rules",className:`plm-deck-tab ${D==="rules"?"is-active":""}`,onClick:()=>d("rules"),children:[(0,e.jsx)("span",{children:"\u77EB\u6B63\u89C4\u5219"}),c.length>0&&(0,e.jsx)("span",{className:"plm-deck-count",children:c.length})]})]}),(0,e.jsx)("button",{type:"button",className:"plm-deck-icon-btn",onClick:y,title:"\u5237\u65B0\u6F14\u5316\u8BB0\u5F55","aria-label":"\u5237\u65B0",children:(0,e.jsxs)("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,e.jsx)("path",{d:"M21 12a9 9 0 1 1-2.64-6.36"}),(0,e.jsx)("polyline",{points:"21 3 21 9 15 9"})]})})]}),(0,e.jsxs)("div",{className:"plm-deck-body",children:[D==="history"&&(0,e.jsxs)(e.Fragment,{children:[S.length>0&&(0,e.jsxs)("div",{className:"plm-pending-banner",children:[(0,e.jsxs)("span",{children:["\u68C0\u6D4B\u5230 ",(0,e.jsx)("strong",{children:S.length})," \u6761\u68A6\u5883\u5F85\u5BA1\u53D8\u66F4\u7B49\u5F85\u786E\u8BA4"]}),(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>d("pending"),children:"\u524D\u5F80\u5BA1\u6838 Diff \u2192"})]}),(0,e.jsxs)("div",{className:"plm-deck-heatmap",children:[(()=>{let re=Math.max(380,30+Se.length*14+4),ve=116,Xe=["var(--plm-heat-0)","var(--plm-heat-1)","var(--plm-heat-2)","var(--plm-heat-3)","var(--plm-heat-4)"];return(0,e.jsxs)("svg",{className:"plm-heatmap-svg",viewBox:`0 0 ${re} ${ve}`,role:"img","aria-label":"\u8FD1 6 \u4E2A\u6708\u8BB0\u5FC6\u6F14\u5316\u70ED\u529B\u56FE",children:[Se.map(($e,he)=>$e.label?(0,e.jsx)("text",{x:30+he*14,y:11,fontSize:"10",fill:"var(--plm-topo-ink-2)",children:$e.label},`m-${he}`):null),[[1,"Mon"],[3,"Wed"],[5,"Fri"]].map(([$e,he])=>(0,e.jsx)("text",{x:25,y:16+$e*14+9,textAnchor:"end",fontSize:"10",fill:"var(--plm-topo-ink-2)",children:he},he)),Se.map(($e,he)=>$e.cells.map(de=>{let on=Number.isInteger(de.dow)?de.dow:0,Ae=R===de.date;return(0,e.jsx)("rect",{x:30+he*14,y:16+on*14,width:11,height:11,rx:"2",fill:Xe[Math.max(0,Math.min(4,de.level||0))],stroke:Ae?"var(--plm-topo-ink)":"none",strokeWidth:Ae?1.4:0,className:de.count>0?"is-clickable":void 0,onClick:()=>{de.count>0&&Y(Ie=>Ie===de.date?"":de.date)},children:(0,e.jsx)("title",{children:`${de.date}\uFF1A${de.count} \u6B21\u8BB0\u5FC6\u66F4\u6539`})},de.date)}))]})})(),(0,e.jsxs)("div",{className:"plm-heatmap-foot",children:[(0,e.jsx)("span",{children:R?(0,e.jsxs)(e.Fragment,{children:["\u5DF2\u7B5B\u9009 ",R," ",(0,e.jsx)("button",{type:"button",style:{border:0,background:"none",color:"var(--plm-topo-amber)",cursor:"pointer",padding:0,fontSize:11},onClick:()=>Y(""),children:"\u6E05\u9664"})]}):`${a?.totalLast6Months??v.length} changes in the last 6 months`}),(0,e.jsxs)("span",{className:"plm-heatmap-scale",children:[(0,e.jsx)("span",{children:"Less"}),(0,e.jsx)("span",{className:"plm-heatmap-swatch",style:{background:"var(--plm-heat-0)"}}),(0,e.jsx)("span",{className:"plm-heatmap-swatch",style:{background:"var(--plm-heat-1)"}}),(0,e.jsx)("span",{className:"plm-heatmap-swatch",style:{background:"var(--plm-heat-2)"}}),(0,e.jsx)("span",{className:"plm-heatmap-swatch",style:{background:"var(--plm-heat-3)"}}),(0,e.jsx)("span",{className:"plm-heatmap-swatch",style:{background:"var(--plm-heat-4)"}}),(0,e.jsx)("span",{children:"More"})]})]})]}),(0,e.jsxs)("div",{className:"plm-history-split",children:[(0,e.jsx)("div",{className:"plm-commits",children:Ee.length===0?(0,e.jsx)("div",{style:{fontSize:12,color:"var(--plm-topo-ink-3)",padding:"14px 8px"},children:R?`${R} \u6682\u65E0\u63D0\u4EA4\u8BB0\u5F55`:"\u6682\u65E0\u6F14\u5316\u8BB0\u5F55"}):Ee.map(L=>{let Q=O===L.hash;return(0,e.jsxs)("button",{type:"button",className:`plm-commit-row ${Q?"active":""}`,onClick:()=>T(L.hash),children:[(0,e.jsx)("span",{className:"plm-commit-dot-wrap","aria-hidden":"true",children:Q?(0,e.jsx)("span",{className:"plm-commit-bullseye"}):(0,e.jsx)("span",{className:"plm-commit-idle-dot"})}),(0,e.jsxs)("div",{className:"plm-commit-content",children:[(0,e.jsx)("div",{className:"plm-commit-msg",style:{fontWeight:Q?500:400},children:L.message}),(0,e.jsx)("div",{className:"plm-commit-meta",children:(0,e.jsx)("span",{children:L.relativeTime})})]})]},L.hash)})}),(0,e.jsx)("div",{className:"plm-diff-pane",children:l?(0,e.jsxs)(e.Fragment,{children:[(0,e.jsxs)("div",{className:"plm-diff-meta",children:[(0,e.jsxs)("div",{style:{minWidth:0},children:[(0,e.jsx)("div",{style:{fontWeight:600,fontSize:12.5,lineHeight:1.4},children:l.message}),(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:6,marginTop:4,flexWrap:"wrap"},children:[He&&(0,e.jsx)("span",{className:`plm-src-badge ${He.cls}`,children:He.label}),(0,e.jsxs)("span",{style:{fontSize:11,color:"var(--plm-topo-ink-3)",fontFamily:"var(--plm-mono)"},children:[l.relativeTime," \xB7 ",(l.files||[]).length," files"]})]})]}),(0,e.jsx)("button",{type:"button",className:"plm-copy-hash-btn",onClick:hn,title:"\u590D\u5236\u63D0\u4EA4\u7248\u672C\u53F7",children:(0,e.jsx)("span",{children:_?"COPIED":l.shortHash})})]}),(0,e.jsx)(sa,{files:l.files||[],fileMetaMap:s,expandedFiles:z,toggleFileExpand:Ln,onOpenFile:x,onRollbackFile:C,rollbackHash:l.hash,rollingBack:W,setRollingBack:V,onQuickFeedback:M})]}):ce==="loading"?(0,e.jsx)("div",{className:"memory-history-message",role:"status",children:"\u6B63\u5728\u8BFB\u53D6\u5DEE\u5F02\u8BE6\u60C5\u2026"}):ce==="error"?(0,e.jsxs)("div",{className:"memory-history-message",role:"alert",children:[(0,e.jsx)("span",{children:"\u5DEE\u5F02\u8BFB\u53D6\u5931\u8D25\u3002"}),(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>X(L=>L+1),children:"\u91CD\u8BD5"})]}):(0,e.jsx)("div",{className:"memory-history-message",children:"\u9009\u62E9\u4E00\u6761\u63D0\u4EA4\u8BB0\u5F55\u67E5\u770B\u6587\u4EF6\u5DEE\u5F02\u3002"})})]})]}),D==="pending"&&(0,e.jsxs)("div",{className:"plm-review-panel",children:[(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8},children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{style:{fontSize:12.5,fontWeight:600},children:"\u5F85\u5BA1\u6838\u7684\u8BB0\u5FC6\u6574\u7406\uFF08Worktree PR\uFF09"}),(0,e.jsx)("div",{style:{fontSize:11,color:"var(--plm-topo-ink-3)",fontFamily:"var(--plm-mono)"},children:"APPROVE TO MERGE // REJECT TO DISCARD SANDBOX"})]}),f&&(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",disabled:Pe==="__run__",onClick:async()=>{we("__run__");try{await f()}finally{we("")}},children:Pe==="__run__"?"\u6574\u7406\u4E2D\u2026":"\u89E6\u53D1\u4E00\u6B21\u6574\u7406"})]}),S.length===0?(0,e.jsx)("div",{style:{padding:"18px 12px",border:"1px dashed var(--plm-topo-line)",fontSize:12,color:"var(--plm-topo-ink-3)"},children:"\u5F53\u524D\u6CA1\u6709\u5F85\u5BA1\u6838\u7684\u68A6\u5883\u6574\u7406 PR\u3002\u6240\u6709\u79BB\u7EBF\u53CD\u601D\u4E0E\u89C4\u8303\u6574\u7406\u5747\u5DF2\u843D\u76D8\uFF0C\u53EF\u5728\u300C\u5386\u53F2\u6F14\u5316\u300D\u4E2D\u8FFD\u6EAF\u3002"}):S.map(L=>{let Q=We?.id===L.id;return(0,e.jsxs)("div",{className:"plm-review-card",onClick:()=>xe(L.id),children:[(0,e.jsxs)("div",{className:"plm-review-card-head",children:[(0,e.jsxs)("div",{style:{minWidth:0},children:[(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:6},children:[(0,e.jsx)("span",{className:"plm-src-badge is-dream",children:"PENDING DREAM"}),(0,e.jsxs)("span",{style:{fontSize:10.5,fontFamily:"var(--plm-mono)",color:"var(--plm-topo-ink-3)"},children:[(L.files||[]).length," \u4E2A\u6587\u4EF6\u53D8\u66F4"]})]}),(0,e.jsx)("div",{style:{fontSize:12.5,fontWeight:600,marginTop:4},children:L.summary||L.id})]}),(0,e.jsxs)("div",{className:"plm-review-actions",children:[(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-danger plm-btn-sm",disabled:Pe===L.id,onClick:async ne=>{ne.stopPropagation(),we(L.id);try{await u?.(L.id)}finally{we("")}},children:"\u9A73\u56DE"}),(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-primary plm-btn-sm",disabled:Pe===L.id,onClick:async ne=>{ne.stopPropagation(),we(L.id);try{await $?.(L.id)}finally{we("")}},children:Pe===L.id?"\u5408\u5E76\u4E2D\u2026":"\u6279\u51C6\u5408\u5E76"})]})]}),Q&&(L.files||[]).length>0&&(0,e.jsx)("div",{style:{display:"flex",flexDirection:"column",gap:8,marginTop:4},children:(0,e.jsx)(sa,{files:L.files,fileMetaMap:s,expandedFiles:Re,toggleFileExpand:Fe,onOpenFile:x,onQuickFeedback:M})})]},L.id)}),g.length>0&&(0,e.jsxs)("div",{style:{borderTop:"1px solid var(--plm-topo-line)",paddingTop:10},children:[(0,e.jsxs)("div",{style:{fontSize:12,fontWeight:600,color:"var(--plm-topo-amber)",marginBottom:8},children:["\u5BB9\u91CF\u8D85\u9650\u5F85\u7CBE\u7B80\uFF08",g.length,"\uFF09"]}),(0,e.jsx)("div",{style:{display:"flex",flexDirection:"column",gap:6},children:g.map(L=>(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8,padding:"6px 9px",border:"1px solid var(--plm-topo-line)",background:"var(--plm-topo-bg)"},children:[(0,e.jsxs)("div",{style:{minWidth:0},children:[(0,e.jsx)("div",{className:"plm-diff-path",children:L.path}),(0,e.jsxs)("div",{style:{fontSize:10.5,fontFamily:"var(--plm-mono)",color:"var(--plm-topo-alert)"},children:[L.bodyChars??L.chars," / ",L.limit," \u5B57"]})]}),(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>x?.(L.path),children:"\u53BB\u7CBE\u7B80"})]},L.path))})]})]}),D==="rules"&&(0,e.jsxs)("div",{className:"plm-review-panel",children:[(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8},children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{style:{fontSize:12.5,fontWeight:600},children:"\u8BB0\u5FC6\u77EB\u6B63\u53CD\u9988\uFF08Curator Rules\uFF09"}),(0,e.jsx)("div",{style:{fontSize:11,color:"var(--plm-topo-ink-3)"},children:"\u8BB0\u5F55 AI \u5199\u504F\u3001\u8FC7\u5EA6\u56FA\u5316\u6216\u8BED\u6C14\u751F\u786C\u7684\u7EBF\u7D22\uFF0C\u4F9B\u65E0\u8BB0\u5FC6\u5DE5\u4F5C\u6A21\u578B\u53CD\u67E5\u6839\u56E0"})]}),b&&(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-primary plm-btn-sm",onClick:b,children:"\u6267\u884C\u6839\u56E0\u8BCA\u65AD"})]}),(0,e.jsxs)("form",{style:{display:"flex",gap:6},onSubmit:async L=>{if(L.preventDefault(),!!Ne.trim()){Cn(!0);try{await M?.(Ne.trim(),"\u624B\u52A8\u6DFB\u52A0\u77EB\u6B63\u89C4\u5219"),ae("")}finally{Cn(!1)}}},children:[(0,e.jsx)("input",{className:"plm-input",style:{padding:"6px 9px",fontSize:12},placeholder:"\u4F8B\u5982\uFF1A\u4E0D\u8981\u628A\u968F\u53E3\u5410\u69FD\u7684\u77ED\u671F\u60C5\u7EEA\u5199\u8FDB\u957F\u671F\u4EBA\u8BBE\u2026",value:Ne,onChange:L=>ae(L.target.value)}),(0,e.jsx)("button",{type:"submit",className:"plm-btn plm-btn-sm",disabled:Ue||!Ne.trim(),children:Ue?"\u5199\u5165\u2026":"\u6DFB\u52A0"})]}),c.length===0?(0,e.jsx)("div",{style:{padding:"18px 12px",border:"1px dashed var(--plm-topo-line)",fontSize:12,color:"var(--plm-topo-ink-3)"},children:"\u6682\u65E0\u5F85\u5904\u7406\u7684\u77EB\u6B63\u89C4\u5219\u3002\u4F60\u4E5F\u53EF\u4EE5\u5728\u300C\u5386\u53F2\u6F14\u5316\u300D\u7684\u4EFB\u610F\u6587\u4EF6 Diff \u53F3\u4E0A\u89D2\u70B9\u51FB\u300C\u77EB\u6B63\u300D\u76F4\u63A5\u7ED1\u5B9A\u7EBF\u7D22\u3002"}):(0,e.jsx)("div",{style:{display:"flex",flexDirection:"column",gap:6},children:c.map(L=>(0,e.jsxs)("div",{style:{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:10,padding:"8px 10px",border:"1px solid var(--plm-topo-line)",background:"var(--plm-topo-bg)"},children:[(0,e.jsxs)("div",{style:{minWidth:0,fontSize:12.2},children:[(0,e.jsx)("div",{children:L.issue}),L.context&&(0,e.jsxs)("div",{style:{fontSize:10.5,fontFamily:"var(--plm-mono)",color:"var(--plm-topo-ink-3)",marginTop:3},children:["CTX // ",L.context]})]}),(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>m?.(L.id),children:"\u79FB\u9664"})]},L.id))})]})]})]})}function $n(n,a=null){let s=[],p=/(\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)|\[\[([^\]]+)\]\]|`[^`]+`|\*\*[^*]+\*\*)/g,c=0,g,y=0,x=a?.resolvedByHref||null,C=a?.resolvedByTarget||null;for(;(g=p.exec(n))!==null;){g.index>c&&s.push(n.slice(c,g.index));let I=g[0];if(g[2]!==void 0&&g[3]!==void 0){let $=g[2],u=g[3];if(/^(https?:|mailto:)/i.test(u))s.push((0,e.jsxs)("a",{className:"plm-md-link is-external",href:u,target:"_blank",rel:"noreferrer noopener",title:u,children:[$," \u2197"]},y++));else{let f=ct(u,a?.currentPath,a?.fileMetaMap),M=x?.get(u)||C?.get(f.resolved)||null,m=M?!!M.exists:f.exists,b=M?.target||f.resolved,v=M?.anchor??f.anchor,S=M?.tier||f.tier,D=M?.kind||(m?S:"broken"),d=M?.color||"",R=M?.description||"",Y=`plm-md-link ${m?S==="core"?"is-core":"":"is-missing"}`,O=d?{"--plm-link-accent":d}:void 0,T=m?`[${String(D).toUpperCase()}] ${b}${v?`#${v}`:""}${R?` \u2014 ${R}`:""}`:`\u6B7B\u94FE / \u672A\u627E\u5230\u76EE\u6807\u6587\u4EF6\uFF1A${b||u}`,l=b&&$!==b&&!$.includes("/");s.push((0,e.jsxs)("button",{type:"button",className:Y,style:O,title:T,onClick:()=>a?.onNavigateLink?.(u,{resolved:b,exists:m,tier:S,kind:D,anchor:v}),children:[D&&D!=="other"&&m&&(0,e.jsx)("span",{className:"plm-md-link-kind",children:D}),(0,e.jsx)("span",{children:$}),l&&(0,e.jsxs)("span",{className:"plm-md-link-path",children:["(",b,v?`#${v}`:"",")"]})]},y++))}}else if(g[4]!==void 0){let[$,u]=g[4].split("|"),f=(u||$||"").trim(),M=ct($,a?.currentPath,a?.fileMetaMap),m=C?.get(M.resolved)||null,b=m?!!m.exists:M.exists,v=m?.target||M.resolved,S=m?.tier||M.tier,D=m?.color||"",d=`plm-md-link ${b?S==="core"?"is-core":"":"is-missing"}`,R=D?{"--plm-link-accent":D}:void 0;s.push((0,e.jsx)("button",{type:"button",className:d,style:R,title:b?`\u8DF3\u8F6C\u5230\u8BB0\u5FC6\u6587\u4EF6\uFF1A${v}`:`\u672A\u627E\u5230\u76EE\u6807\u8BB0\u5FC6\u6587\u4EF6\uFF1A${v||$}`,onClick:()=>a?.onNavigateLink?.($,{resolved:v,exists:b,tier:S,anchor:M.anchor}),children:f},y++))}else I.startsWith("`")?s.push((0,e.jsx)("code",{children:I.slice(1,-1)},y++)):I.startsWith("**")&&s.push((0,e.jsx)("strong",{children:I.slice(2,-2)},y++));c=g.index+I.length}return c<n.length&&s.push(n.slice(c)),s}function to({text:n,currentPath:a="",fileMetaMap:s=null,resolvedLinks:p=[],activeAnchor:c=null,onNavigateLink:g=null}){let y=(0,h.useRef)(null),x=(0,h.useMemo)(()=>{let u=new Map,f=new Map;for(let M of p||[])M?.href&&u.set(M.href,M),M?.target&&f.set(M.target,M);return{currentPath:a,fileMetaMap:s,resolvedByHref:u,resolvedByTarget:f,onNavigateLink:g}},[a,s,p,g]);(0,h.useEffect)(()=>{if(!c?.anchor||!y.current)return;let u=y.current.querySelector('[data-anchor-hit="true"]');u&&u.scrollIntoView({behavior:"smooth",block:"center"})},[c,n]);let C=(0,h.useMemo)(()=>{let u=String(n||""),f="",M=u.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);M&&(f=M[1].trim(),u=u.slice(M[0].length));let m=u.split(/\r?\n/),b=[];f&&b.push({type:"fm",text:f});let v=0;for(;v<m.length;){let S=m[v];if(S.trim().startsWith("```")){let R=[];for(v++;v<m.length&&!m[v].trim().startsWith("```");)R.push(m[v]),v++;v++,b.push({type:"code",text:R.join(`
`)});continue}if(!S.trim()){v++;continue}let D=S.match(/^(#{1,3})\s+(.*)$/);if(D){b.push({type:`h${D[1].length}`,text:D[2]}),v++;continue}if(S.trim().startsWith("> ")){let R=[];for(;v<m.length&&m[v].trim().startsWith("> ");)R.push(m[v].trim().slice(2)),v++;b.push({type:"quote",text:R.join(`
`)});continue}if(/^\s*[-*]\s+/.test(S)){let R=[];for(;v<m.length&&/^\s*[-*]\s+/.test(m[v]);)R.push(m[v].replace(/^\s*[-*]\s+/,"")),v++;b.push({type:"ul",items:R});continue}let d=[];for(;v<m.length&&m[v].trim()&&!/^(#{1,3})\s+/.test(m[v])&&!m[v].trim().startsWith("```")&&!m[v].trim().startsWith("> ")&&!/^\s*[-*]\s+/.test(m[v]);)d.push(m[v]),v++;b.push({type:"p",text:d.join(" ")})}return b},[n]),I=String(c?.anchor||"").trim().toLowerCase(),$=u=>I?(u.type==="ul"?(u.items||[]).join(`
`):String(u.text||"")).toLowerCase().includes(I):!1;return(0,e.jsx)("div",{ref:y,className:"plm-md-preview",children:C.map((u,f)=>{let m=$(u)?{"data-anchor-hit":"true",className:"plm-md-anchor-hit"}:{};return u.type==="fm"?(0,e.jsx)("div",{className:"plm-fm-box",children:u.text},f):u.type==="h1"?(0,e.jsx)("h1",{...m,children:$n(u.text,x)},f):u.type==="h2"?(0,e.jsx)("h2",{...m,children:$n(u.text,x)},f):u.type==="h3"?(0,e.jsx)("h3",{...m,children:$n(u.text,x)},f):u.type==="code"?(0,e.jsx)("pre",{...m,children:(0,e.jsx)("code",{children:u.text})},f):u.type==="quote"?(0,e.jsx)("blockquote",{...m,children:$n(u.text,x)},f):u.type==="ul"?(0,e.jsx)("ul",{...m,children:u.items.map((b,v)=>(0,e.jsx)("li",{children:$n(b,x)},v))},f):(0,e.jsx)("p",{...m,children:$n(u.text,x)},f)})})}function ao({anchorEl:n,bodies:a,activeBodyId:s,onSelect:p,onOpenManage:c,onClose:g}){let[y,x]=(0,h.useState)({top:0,left:0});return(0,h.useEffect)(()=>{if(!n)return;let C=n.getBoundingClientRect();x({top:C.bottom+8,left:Math.max(12,C.left)})},[n]),(0,h.useEffect)(()=>{let C=$=>{n&&n.contains($.target)||$.target.closest(".plm-dsh-popover")||g?.()},I=$=>{$.key==="Escape"&&g?.()};return document.addEventListener("mousedown",C),document.addEventListener("keydown",I),()=>{document.removeEventListener("mousedown",C),document.removeEventListener("keydown",I)}},[n,g]),typeof document>"u"?null:(0,ra.createPortal)((0,e.jsxs)("div",{className:"plm-dsh-popover",style:{top:y.top,left:y.left,width:280},children:[(0,e.jsx)("div",{className:"plm-dsh-pop-section",children:"\u5207\u6362\u8BB0\u5FC6 AI\uFF08\u5404\u81EA\u8BB0\u5FC6\u5B8C\u5168\u72EC\u7ACB\uFF09"}),(0,e.jsx)("div",{className:"plm-dsh-pop-list",children:a.map(C=>{let I=C.id===s;return(0,e.jsxs)("button",{type:"button",className:`plm-dsh-pop-item ${I?"active":""}`,onClick:()=>{p(C.id),g()},children:[(0,e.jsx)("span",{className:"plm-dsh-dot",style:{background:C.color||"#2563eb"}}),(0,e.jsxs)("span",{className:"plm-dsh-pop-item-main",children:[(0,e.jsxs)("span",{className:"plm-dsh-pop-item-title",children:[(0,e.jsx)("span",{children:C.name}),C.isDefault&&(0,e.jsx)("span",{className:"plm-dsh-mini-badge",children:"\u9ED8\u8BA4"})]}),typeof C.filesCount=="number"&&(0,e.jsxs)("span",{className:"plm-dsh-pop-item-desc",children:[C.filesCount," \u7BC7\u8BB0\u5FC6"]})]}),I&&(0,e.jsx)("span",{className:"plm-dsh-check",children:"\u2713"})]},C.id)})}),(0,e.jsx)("div",{className:"plm-dsh-pop-divider"}),(0,e.jsx)("button",{type:"button",className:"plm-dsh-pop-footer-btn",onClick:()=>{g(),c("create")},children:"+ \u65B0\u5EFA\u8BB0\u5FC6 AI"}),(0,e.jsx)("button",{type:"button",className:"plm-dsh-pop-footer-btn",onClick:()=>{g(),c("list")},children:"\u7BA1\u7406\u6240\u6709\u8BB0\u5FC6 AI\u2026"})]}),document.body)}function $t(){let[n,a]=(0,h.useState)(()=>Gn()),[s,p]=(0,h.useState)(null),[c,g]=(0,h.useState)([]),[y,x]=(0,h.useState)("graph"),[C,I]=(0,h.useState)([]),[$,u]=(0,h.useState)({nodes:[],edges:[]}),[f,M]=(0,h.useState)(!0),[m,b]=(0,h.useState)({commits:[],heatmap:{cells:[]}}),[v,S]=(0,h.useState)([]),[D,d]=(0,h.useState)([]),[R,Y]=(0,h.useState)([]),[O,T]=(0,h.useState)(""),[l,N]=(0,h.useState)(""),z=(0,h.useRef)(null),[B,W]=(0,h.useState)(!1),[V,_]=(0,h.useState)(!1),[K,fe]=(0,h.useState)([]),[X,ce]=(0,h.useState)({paths:[],kind:"idle",at:0}),[te,ye]=(0,h.useState)(""),[xe,Re]=(0,h.useState)([]),[an,Pe]=(0,h.useState)([]),[we,Ne]=(0,h.useState)(null),[ae,Ue]=(0,h.useState)(""),[Cn,Ee]=(0,h.useState)(""),[We,Ln]=(0,h.useState)(""),[Fe,hn]=(0,h.useState)("preview"),[Se,He]=(0,h.useState)(""),[se,L]=(0,h.useState)(!1),[Q,ne]=(0,h.useState)(""),[Ce,De]=(0,h.useState)(null),[re,ve]=(0,h.useState)(""),Xe=(0,h.useRef)(!1),[$e,he]=(0,h.useState)("list"),[de,on]=(0,h.useState)("audit"),[Ae,Ie]=(0,h.useState)(null),[_e,Un]=(0,h.useState)([]),[Rn,In]=(0,h.useState)([]),[bn,ln]=(0,h.useState)(""),[Pn,Ke]=(0,h.useState)("__default__"),[zn,r]=(0,h.useState)({available:!0,options:[],defaultSelection:null}),[ue,Bn]=(0,h.useState)([]),[U,Kn]=(0,h.useState)(()=>new Set),[sn,Qe]=(0,h.useState)(""),[vn,Qn]=(0,h.useState)(""),[Tn,Zn]=(0,h.useState)(""),[Le,et]=(0,h.useState)(null),[rn,pn]=(0,h.useState)(0),[dn,Ye]=(0,h.useState)(!1),[mn,cn]=(0,h.useState)(""),[me,En]=(0,h.useState)(""),[un,An]=(0,h.useState)(""),[yn,xn]=(0,h.useState)(""),[ze,nt]=(0,h.useState)(""),[tt,Ze]=(0,h.useState)(""),[be,ge]=(0,h.useState)(!1);(0,h.useEffect)(()=>{if(!l)return;let t=setTimeout(()=>N(""),4200);return()=>clearTimeout(t)},[l]),(0,h.useEffect)(()=>rt(()=>{let t=Gn();t&&t!==n&&a(t)}),[n]);let ie=async(t=n)=>{T(""),M(!0);try{let F=await E("status",{bodyId:t||void 0});if(p(F),g(F.bodies||[]),F.empty||!F.bodyId){I([]),u({nodes:[],edges:[]}),b({commits:[],heatmap:{cells:[]}}),S([]),d([]),Y([]),Un([]),In([]),ye(""),Ue(""),Ee("");return}F.bodyId!==n&&(a(F.bodyId),Nn(F.bodyId));let[ee,le,en,Wn,pe,Be,Oe,gt]=await Promise.all([E("memory:list",{bodyId:F.bodyId}),E("memory:graph",{bodyId:F.bodyId}),E("memory:history",{bodyId:F.bodyId,limit:80}),E("facts:list",{bodyId:F.bodyId,status:"all",limit:150}),E("openLoops:list",{bodyId:F.bodyId,status:"open",limit:10}).catch(()=>[]),E("dream:list",{bodyId:F.bodyId}),E("curator:listFeedback",{bodyId:F.bodyId}).catch(()=>[]),E("curator:listReports",{bodyId:F.bodyId}).catch(()=>[])]);I(ee),u(le),b(en),S(Wn),d(pe||[]),Y(Be),Un(Oe||[]),In(gt||[]);let at=te&&ee.some(kn=>kn.path===te&&kn.isMarkdown);if(!at&&ee.length>0){let kn=ee.find(ht=>ht.isMarkdown);kn&&Me(kn.path,!1,F.bodyId)}else at&&Me(te,!1,F.bodyId)}catch(j){T(j.message)}finally{M(!1)}};(0,h.useEffect)(()=>{ye(""),Re([]),Pe([]),Ne(null),De(null),fe([]),ce({paths:[],kind:"idle",at:0}),ie(n)},[n]),(0,h.useEffect)(()=>{if(!n||y!=="graph")return;let t=!0,j=()=>{typeof document<"u"&&document.visibilityState==="hidden"||E("memory:activity",{bodyId:n}).then(ee=>{t&&ee&&ce(ee)}).catch(()=>{})};j();let F=setInterval(j,3500);return()=>{t=!1,clearInterval(F)}},[n,y]);let _n=(0,h.useMemo)(()=>new Map((C||[]).map(t=>[t.path,t])),[C]),Me=async(t,j=!0,F=n,ee={})=>{let le=String(t||""),en=le.indexOf("#"),Wn=en>=0?le.slice(0,en):le,pe=ee.anchor??(en>=0?le.slice(en+1):""),Be=Jn(Wn);if(Be){ee.pushHistory&&te&&te!==Be&&Re(Oe=>[...Oe.slice(-19),te]),ye(Be),j&&x("files");try{let Oe=await E("memory:read",{bodyId:F,path:Be,anchor:pe||void 0});Ue(Oe.raw),Ee(Oe.raw),Pe(Array.isArray(Oe.resolvedLinks)?Oe.resolvedLinks:[]),Ne(pe?{anchor:pe,anchorLine:Oe.anchorLine||null}:null)}catch{ee.fromLink&&T(`\u672A\u627E\u5230\u76EE\u6807\u8BB0\u5FC6\u6587\u4EF6\uFF1A${Be}`)}}},ut=async(t,j=null)=>{try{let F=await E("memory:resolveLink",{bodyId:n,fromPath:te,href:t});if(F?.external)return;if(!F?.exists||!F?.target){T(`\u6B7B\u94FE / \u76EE\u6807\u8BB0\u5FC6\u6587\u4EF6\u4E0D\u5B58\u5728\uFF1A${F?.target||j?.resolved||t}`);return}if(F.target===te&&F.anchor){Ne({anchor:F.anchor,anchorLine:F.anchorLine||null});return}await Me(F.target,!0,n,{pushHistory:!0,fromLink:!0,anchor:F.anchor||""})}catch{let F=j?.resolved;if(!F||!j?.exists){T(`\u76EE\u6807\u8BB0\u5FC6\u6587\u4EF6\u4E0D\u5B58\u5728\uFF1A${F||t}`);return}await Me(F,!0,n,{pushHistory:!0,fromLink:!0,anchor:j?.anchor||""})}},wn=()=>{et(null),pn(0),Ye(!1),cn("")},fn=(t="list")=>{wn(),Qe(""),he(t),ve("bodies")},ft=R.filter(t=>t.status==="pending_review"),Ge=s?.color||"#2563eb",On=!!(s?.empty||s&&c.length===0);return(0,e.jsxs)("div",{className:"plm-root",children:[On?(0,e.jsxs)("div",{className:"plm-empty-hero",children:[(0,e.jsx)("h2",{children:"\u8FD8\u6CA1\u6709\u8BB0\u5FC6 AI"}),(0,e.jsx)("p",{children:"\u6BCF\u4E2A\u8BB0\u5FC6 AI \u62E5\u6709\u72EC\u7ACB\u7684\u8BB0\u5FC6\u6587\u4EF6\u5939\u4E0E\u6F14\u5316\u5386\u53F2\u3002\u521B\u5EFA\u4E00\u4E2A\u65B0\u7684\u8BB0\u5FC6 AI\uFF0C\u6216\u76F4\u63A5\u63A5\u5165\u672C\u5730\u5DF2\u6709\u7684\u8BB0\u5FC6\u76EE\u5F55\u3002"}),(0,e.jsxs)("div",{style:{display:"flex",gap:10},children:[(0,e.jsx)("button",{className:"plm-btn plm-btn-primary",onClick:()=>fn("create"),children:"\u521B\u5EFA\u7B2C\u4E00\u4E2A\u8BB0\u5FC6 AI"}),(0,e.jsx)("button",{className:"plm-btn plm-btn-subtle",onClick:()=>fn("mount"),children:"\u63A5\u5165\u672C\u5730\u76EE\u5F55"})]})]}):(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("header",{className:"plm-page-header",children:(0,e.jsxs)("div",{className:"plm-page-top",children:[(0,e.jsxs)("div",{className:"plm-identity",children:[(0,e.jsxs)("button",{ref:z,type:"button",className:"plm-body-switcher",onClick:()=>W(t=>!t),title:"\u5207\u6362\u6216\u7BA1\u7406\u8BB0\u5FC6 AI",children:[(0,e.jsx)("span",{className:"plm-dsh-dot",style:{width:8,height:8,background:Ge}}),(0,e.jsx)("h1",{className:"plm-page-title",children:s?.agentName||"\u9ED8\u8BA4\u8BB0\u5FC6\u52A9\u624B"}),(0,e.jsx)("svg",{className:"plm-switcher-caret",width:"13",height:"13",viewBox:"0 0 16 16",fill:"none",stroke:"currentColor",strokeWidth:"1.6",strokeLinecap:"round",strokeLinejoin:"round",children:(0,e.jsx)("path",{d:"M4.5 6.5L8 10l3.5-3.5"})})]}),(0,e.jsxs)("div",{className:"plm-page-meta",children:[(0,e.jsxs)("span",{children:[s?.filesCount||0," \u7BC7\u8BB0\u5FC6"]}),(0,e.jsx)("span",{children:"\xB7"}),(0,e.jsxs)("span",{children:[s?.factsStats?.active||0," \u6761\u4E8B\u5B9E"]})]})]}),(0,e.jsxs)("div",{className:"plm-page-actions",children:[(0,e.jsxs)("button",{type:"button",className:`plm-header-limit-chip ${s?.overLimitCount>0?"is-warn":""}`,onClick:()=>_(t=>!t),title:"\u67E5\u770B\u5404\u8BB0\u5FC6\u6587\u4EF6\u5B57\u6570\u4E0A\u9650",children:[(0,e.jsx)("span",{children:"Memory limits"}),s?.overLimitCount>0&&(0,e.jsxs)("strong",{children:["(",s.overLimitCount,")"]})]}),(0,e.jsx)("nav",{className:"plm-seg-tabs","aria-label":"\u8BB0\u5FC6\u89C6\u56FE",children:[["graph","\u56FE\u8C31"],["files","\u6587\u4EF6"],["facts","\u4E8B\u5B9E"],["recall","\u641C\u7D22"]].map(([t,j])=>(0,e.jsx)("button",{type:"button",className:`plm-seg-tab ${y===t?"active":""}`,onClick:()=>x(t),children:j},t))}),(0,e.jsx)("button",{type:"button",className:"plm-header-limit-chip",onClick:()=>fn("list"),children:"\u7BA1\u7406 AI"}),(0,e.jsxs)("button",{type:"button",className:"plm-header-limit-chip",onClick:async()=>{on("audit"),ve("organize"),E("curator:listModels").then(r).catch(()=>{}),E("import:listDshSessions",{bodyId:n}).then(t=>Bn((t.sessions||[]).slice(0,12))).catch(()=>{}),E("memory:lint",{bodyId:n}).then(Ie).catch(()=>{})},children:[(_e.length>0||ft.length>0)&&(0,e.jsx)("span",{className:"plm-badge-dot"}),(0,e.jsx)("span",{children:"\u6574\u7406"})]}),(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-primary plm-btn-sm",onClick:()=>ve("import"),children:"\u5BFC\u5165"})]})]})}),B&&(0,e.jsx)(ao,{anchorEl:z.current,bodies:c,activeBodyId:n,onSelect:t=>{a(t),Nn(t)},onOpenManage:t=>fn(t),onClose:()=>W(!1)}),V&&(0,e.jsxs)("div",{className:"plm-memory-limits-drawer",role:"dialog","aria-label":"Memory limits",children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10},children:[(0,e.jsx)("strong",{style:{fontSize:12,fontFamily:"var(--plm-mono)",letterSpacing:"0.06em"},children:"MEMORY LIMITS"}),(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>_(!1),children:"\u5173\u95ED"})]}),(0,e.jsx)("div",{style:{display:"flex",flexDirection:"column",gap:8},children:C.filter(t=>t.limit).length===0?(0,e.jsx)("div",{style:{fontSize:12,color:"var(--plm-topo-ink-3)"},children:"\u5F53\u524D\u6682\u65E0\u5E26\u5B57\u6570\u4E0A\u9650\u7684\u6838\u5FC3\u8BB0\u5FC6\u5757\u3002"}):C.filter(t=>t.limit).sort((t,j)=>(j.limitUsageRatio||0)-(t.limitUsageRatio||0)).map(t=>(0,e.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:4},children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:8,fontSize:11.5,fontFamily:"var(--plm-mono)"},children:[(0,e.jsx)("button",{type:"button",style:{background:"none",border:0,padding:0,color:"var(--plm-topo-ink)",cursor:"pointer",textAlign:"left",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},onClick:()=>{_(!1),Me(t.path,!0)},children:t.path}),(0,e.jsxs)("span",{style:{color:t.overLimit?"var(--plm-topo-alert)":"var(--plm-topo-ink-3)",flexShrink:0},children:[t.bodyChars??t.chars," / ",t.limit]})]}),(0,e.jsx)("div",{className:"plm-cap-bar",children:(0,e.jsx)("div",{className:`plm-cap-fill ${t.overLimit?"over":(t.limitUsageRatio||0)>=.85?"warn":""}`,style:{width:`${Math.min(100,Math.round((t.limitUsageRatio||0)*100))}%`}})})]},t.path))})]}),(0,e.jsxs)("main",{className:"plm-stage",children:[y==="graph"&&(0,e.jsxs)("div",{className:"plm-overview-grid","data-visualization-layout":"primary",children:[(0,e.jsx)(Ua,{graph:$,files:C,highlightedPaths:K,loadError:O,loading:f,onRetry:()=>ie(n),onOpenFile:t=>Me(t,!0)}),(0,e.jsx)(no,{bodyId:n,history:m,fileMetaMap:_n,dreams:R,feedbackList:_e,overLimitFiles:C.filter(t=>t.overLimit),onRefresh:()=>ie(n),onOpenFile:t=>Me(t,!0),onCommitFilesChange:fe,onRollbackFile:async(t,j)=>{let F=await E("memory:rollbackFile",{bodyId:n,path:t,hash:j});N(`\u5DF2\u6062\u590D ${t} \u81F3\u7248\u672C ${F.restoredFrom}`),await ie(n)},onApproveDream:async t=>{await E("dream:approve",{bodyId:n,runId:t}),N("\u5DF2\u6279\u51C6\u5E76\u5408\u5E76\u68A6\u5883\u6574\u7406\u53D8\u66F4"),await ie(n)},onRejectDream:async t=>{await E("dream:reject",{bodyId:n,runId:t}),N("\u5DF2\u9A73\u56DE\u5E76\u6E05\u7406\u8BE5\u68A6\u5883\u6C99\u7BB1"),await ie(n)},onRunDream:async()=>{await E("dream:run",{bodyId:n,forceLintOnly:!0,mergePolicy:"manual"}),N("\u5DF2\u751F\u6210\u65B0\u7684\u5F85\u5BA1\u6574\u7406\u7ED3\u679C"),await ie(n)},onAddFeedback:async(t,j)=>{await E("curator:addFeedback",{bodyId:n,issue:t,context:j}),N("\u5DF2\u8BB0\u5165\u8BB0\u5FC6\u77EB\u6B63\u89C4\u5219"),await ie(n)},onDeleteFeedback:async t=>{await E("curator:deleteFeedback",{bodyId:n,id:t}),N("\u5DF2\u79FB\u9664\u8BE5\u77EB\u6B63\u89C4\u5219"),await ie(n)},onOpenAuditModal:()=>{on("audit"),ve("organize"),E("curator:listModels").then(r).catch(()=>{}),E("import:listDshSessions",{bodyId:n}).then(t=>Bn((t.sessions||[]).slice(0,12))).catch(()=>{})}})]}),y==="files"&&(0,e.jsxs)("div",{className:"plm-files-layout",children:[(0,e.jsxs)("div",{className:"plm-files-sidebar",children:[(0,e.jsxs)("div",{style:{display:"flex",gap:6},children:[(0,e.jsx)("input",{className:"plm-input",style:{padding:"7px 10px",fontSize:12.5},placeholder:"\u7B5B\u9009\u6587\u4EF6\u2026",value:We,onChange:t=>Ln(t.target.value)}),(0,e.jsx)("button",{className:"plm-btn plm-btn-subtle",style:{padding:"0 11px",flexShrink:0},onClick:()=>L(t=>!t),title:"\u65B0\u5EFA\u8BB0\u5FC6\u6587\u4EF6",children:"+"})]}),se&&(0,e.jsxs)("form",{style:{display:"flex",gap:6},onSubmit:async t=>{t.preventDefault();let j=Se.trim().replace(/^\/+/,"");if(!j)return;j.endsWith(".md")||(j+=".md");let F=j.split("/").pop().replace(/\.md$/,""),ee=`---
description: ${F}
---

# ${F}

`;ge(!0);try{await E("memory:write",{bodyId:n,path:j,content:ee,commitMessage:`memory: \u65B0\u5EFA ${j}`}),He(""),L(!1),hn("edit"),await ie(n),await Me(j,!1,n)}finally{ge(!1)}},children:[(0,e.jsx)("input",{className:"plm-input",style:{padding:"6px 9px",fontSize:12.2},placeholder:"\u5982 reference/notes.md",value:Se,onChange:t=>He(t.target.value),autoFocus:!0}),(0,e.jsx)("button",{className:"plm-btn plm-btn-primary plm-btn-sm",type:"submit",disabled:be,children:"\u521B\u5EFA"})]}),(0,e.jsx)("div",{className:"plm-file-list",children:C.filter(t=>t.isMarkdown).filter(t=>!We.trim()||t.path.toLowerCase().includes(We.toLowerCase())||(t.description||"").toLowerCase().includes(We.toLowerCase())).map(t=>(0,e.jsxs)("button",{type:"button",className:`plm-file-row ${te===t.path?"active":""}`,onClick:()=>Me(t.path,!1),children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:6},children:[(0,e.jsx)("span",{style:{fontFamily:"var(--plm-mono)",fontSize:12.2,fontWeight:te===t.path?600:400,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},children:t.path}),t.tier==="core"&&(0,e.jsx)("span",{className:"plm-pill plm-pill-info",children:"\u6838\u5FC3"})]}),t.description&&(0,e.jsx)("div",{style:{fontSize:11.5,color:"var(--plm-fg-3)",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",marginTop:2},children:t.description}),t.limit&&(0,e.jsxs)("div",{style:{marginTop:5},children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",fontSize:10.5,color:t.overLimit?"var(--plm-danger)":"var(--plm-fg-3)",fontVariantNumeric:"tabular-nums"},children:[(0,e.jsx)("span",{children:"\u5B57\u6570"}),(0,e.jsxs)("span",{children:[t.bodyChars??t.chars," / ",t.limit]})]}),(0,e.jsx)("div",{className:"plm-cap-bar",children:(0,e.jsx)("div",{className:`plm-cap-fill ${t.overLimit?"over":(t.limitUsageRatio||0)>=.85?"warn":""}`,style:{width:`${Math.min(100,Math.round((t.limitUsageRatio||0)*100))}%`}})})]})]},t.path))})]}),(0,e.jsxs)("div",{className:"plm-file-reader",children:[(0,e.jsxs)("div",{className:"plm-file-toolbar",children:[(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:8,minWidth:0},children:[xe.length>0&&(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",title:`\u8FD4\u56DE ${xe[xe.length-1]}`,onClick:()=>{let t=xe[xe.length-1];Re(j=>j.slice(0,-1)),t&&Me(t,!1)},children:"\u2190 \u8FD4\u56DE"}),(0,e.jsx)("span",{style:{fontFamily:"var(--plm-mono)",fontWeight:600,fontSize:13,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},children:te||"\u672A\u9009\u62E9\u6587\u4EF6"}),we?.anchor&&(0,e.jsxs)("span",{className:"plm-src-badge is-import",title:"\u5DF2\u5B9A\u4F4D\u951A\u70B9",children:["#",we.anchor,we.anchorLine?` \xB7 L${we.anchorLine}`:""]})]}),(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:6},children:[(0,e.jsx)("button",{className:`plm-btn plm-btn-sm ${Fe==="preview"?"plm-btn-subtle":""}`,onClick:()=>hn("preview"),children:"\u9605\u8BFB"}),(0,e.jsx)("button",{className:`plm-btn plm-btn-sm ${Fe==="edit"?"plm-btn-subtle":""}`,onClick:()=>hn("edit"),children:"\u7F16\u8F91"}),Fe==="edit"&&(0,e.jsx)("button",{className:"plm-btn plm-btn-primary plm-btn-sm",disabled:ae===Cn||be,onClick:async()=>{ge(!0);try{await E("memory:write",{bodyId:n,path:te,content:ae,commitMessage:`memory: \u66F4\u65B0 ${te}`}),Ee(ae),N(`\u5DF2\u4FDD\u5B58 ${te}`),await ie(n)}finally{ge(!1)}},children:be?"\u4FDD\u5B58\u4E2D\u2026":"\u4FDD\u5B58"})]})]}),Fe==="preview"?(0,e.jsx)(to,{text:ae,currentPath:te,fileMetaMap:_n,resolvedLinks:an,activeAnchor:we,onNavigateLink:ut}):(0,e.jsx)("textarea",{className:"plm-textarea plm-textarea-mono",style:{flex:1,borderRadius:0,padding:"18px 4px",resize:"none"},value:ae,onChange:t=>Ue(t.target.value)})]})]}),y==="facts"&&(0,e.jsxs)("div",{className:"plm-reading-col",children:[(0,e.jsxs)("div",{className:"plm-section-head",style:{paddingBottom:14,borderBottom:"1px solid var(--plm-hairline)",marginBottom:4},children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"plm-section-title",children:"\u5173\u952E\u4E8B\u5B9E\u4E0E\u65F6\u95F4\u6F14\u8FDB"}),(0,e.jsx)("div",{className:"plm-section-meta",style:{marginTop:2},children:"\u968F\u7740\u5BF9\u8BDD\u4E0E\u5BFC\u5165\u81EA\u52A8\u79EF\u7D2F\uFF0C\u65E7\u4E8B\u5B9E\u88AB\u65B0\u4E8B\u5B9E\u66F4\u65B0\u65F6\u4FDD\u7559\u5386\u53F2\u8109\u7EDC"})]}),(0,e.jsx)("button",{className:"plm-btn plm-btn-subtle plm-btn-sm",onClick:async()=>{await E("facts:extractHeuristic",{bodyId:n}),N("\u5DF2\u91CD\u65B0\u626B\u63CF\u5E76\u6574\u7406\u5173\u952E\u4E8B\u5B9E"),ie(n)},children:"\u4ECE\u73B0\u6709\u6587\u4EF6\u6574\u7406"})]}),D.length>0&&(0,e.jsxs)("div",{style:{marginBottom:18,paddingBottom:14,borderBottom:"1px solid var(--plm-hairline)"},children:[(0,e.jsxs)("div",{style:{fontSize:13,fontWeight:600,marginBottom:8,color:"var(--plm-fg-1)"},children:["\u8FD1\u671F\u672A\u5B8C\u6302\u5FF5\uFF08",D.length,"\uFF09"]}),(0,e.jsx)("div",{className:"plm-rule-list",children:D.map(t=>(0,e.jsxs)("div",{className:"plm-rule-item",style:{padding:"8px 0"},children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10},children:[(0,e.jsxs)("div",{style:{fontSize:13.5,fontWeight:500},children:[t.topic,t.tone?(0,e.jsxs)("span",{style:{color:"var(--plm-fg-3)",fontWeight:400},children:[" \xB7 ",t.tone]}):null]}),(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-subtle plm-btn-sm",onClick:async()=>{await E("openLoops:close",{bodyId:n,id:t.id,status:"closed"}),N(`\u5DF2\u95ED\u73AF\u6302\u5FF5\uFF1A${t.topic}`),ie(n)},children:"\u6807\u8BB0\u5DF2\u7ED3\u675F"})]}),(0,e.jsx)("div",{style:{fontSize:12.8,color:"var(--plm-fg-2)",lineHeight:1.6},children:t.context})]},t.id))})]}),s?.lastScribe?.deltaSummary&&(0,e.jsxs)("div",{style:{fontSize:12.2,color:"var(--plm-fg-3)",marginBottom:12},children:["\u6700\u8FD1\u6F5C\u610F\u8BC6\u6C89\u6DC0\uFF1A",s.lastScribe.deltaSummary]}),v.length===0?(0,e.jsx)("div",{style:{color:"var(--plm-fg-3)",padding:"56px 0",fontSize:13.5},children:"\u6682\u65E0\u5173\u952E\u4E8B\u5B9E\u3002\u5F00\u59CB\u5BF9\u8BDD\u6216\u5BFC\u5165\u804A\u5929\u8BB0\u5F55\u540E\uFF0C\u91CD\u8981\u4FE1\u606F\u4F1A\u81EA\u52A8\u6C89\u6DC0\u5728\u8FD9\u91CC\u3002"}):(0,e.jsx)("div",{className:"plm-rule-list",children:v.map(t=>(0,e.jsxs)("div",{className:"plm-rule-item",style:{opacity:t.status==="superseded"?.5:1},children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"baseline",gap:12,flexWrap:"wrap"},children:[(0,e.jsxs)("div",{style:{display:"flex",gap:8,alignItems:"center"},children:[(0,e.jsx)("span",{style:{fontSize:11.5,color:t.status==="active"?"var(--plm-success)":"var(--plm-fg-3)"},children:t.status==="active"?"\u25CF":"\u25CB"}),(0,e.jsx)("strong",{style:{fontSize:14},children:t.subject}),(0,e.jsx)("span",{style:{color:"var(--plm-fg-3)"},children:"\xB7"}),(0,e.jsx)("span",{style:{color:"var(--plm-fg-2)",fontSize:13.5},children:t.predicate})]}),(0,e.jsxs)("span",{style:{fontSize:11.5,color:"var(--plm-fg-3)",fontFamily:"var(--plm-mono)"},children:[t.valid_from||t.recorded_at?.slice(0,10),t.valid_to?` \u2192 ${t.valid_to}`:" \u2192 \u81F3\u4ECA"]})]}),(0,e.jsx)("div",{style:{fontSize:13.5,lineHeight:1.7,paddingLeft:18,textDecoration:t.status==="superseded"?"line-through":"none"},children:t.object}),(0,e.jsx)("div",{style:{fontSize:11.8,paddingLeft:18},children:(0,e.jsxs)("button",{type:"button",className:"plm-btn plm-btn-sm",style:{padding:"0 2px",color:"var(--plm-fg-3)",fontFamily:"var(--plm-mono)",fontSize:11.5},onClick:()=>Me(String(t.source_path||"").split("#")[0],!0),children:["\u6765\u6E90\uFF1A",t.source_path]})})]},t.id))})]}),y==="recall"&&(0,e.jsxs)("div",{className:"plm-reading-col",style:{display:"flex",flexDirection:"column",gap:20},children:[(0,e.jsxs)("form",{style:{display:"flex",gap:10,flexShrink:0},onSubmit:async t=>{t.preventDefault(),Q.trim()&&De(await E("memory:search",{bodyId:n,query:Q,topK:8}))},children:[(0,e.jsx)("input",{className:"plm-input",placeholder:`\u641C\u7D22\u300C${s?.agentName||"\u5F53\u524D\u8BB0\u5FC6 AI"}\u300D\u8BB0\u5F97\u7684\u5185\u5BB9\u2026`,value:Q,onChange:t=>ne(t.target.value)}),(0,e.jsx)("button",{className:"plm-btn plm-btn-primary",type:"submit",children:"\u641C\u7D22"})]}),Ce?(0,e.jsxs)("div",{children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",paddingBottom:12,borderBottom:"1px solid var(--plm-hairline)",fontSize:12.2,color:"var(--plm-fg-3)",fontVariantNumeric:"tabular-nums"},children:[(0,e.jsxs)("span",{children:["\u627E\u5230 ",Ce.results?.length||0," \u6761\u76F8\u5173\u7247\u6BB5"]}),(0,e.jsxs)("span",{style:{fontFamily:"var(--plm-mono)"},children:[Ce.debug?.elapsedMs," ms"]})]}),(0,e.jsx)("div",{className:"plm-rule-list",children:(Ce.results||[]).map((t,j)=>(0,e.jsxs)("div",{className:"plm-rule-item",children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12},children:[(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap"},children:[(0,e.jsx)("span",{style:{fontFamily:"var(--plm-mono)",fontSize:11.5,color:"var(--plm-fg-3)"},children:String(j+1).padStart(2,"0")}),(0,e.jsx)("strong",{style:{fontFamily:"var(--plm-mono)",fontSize:12.8},children:t.path}),(0,e.jsxs)("span",{style:{fontSize:11.5,color:"var(--plm-fg-3)",fontFamily:"var(--plm-mono)"},children:["L",t.lineStart,"\u2013",t.lineEnd]}),(0,e.jsx)("span",{style:{fontSize:11.5,color:"var(--plm-fg-3)"},children:[t.ftsRank&&"\u5173\u952E\u8BCD",t.vecRank&&"\u8BED\u4E49",t.pprRank&&"\u5173\u8054"].filter(Boolean).join(" \xB7 ")})]}),(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>Me(t.path,!0),children:"\u67E5\u770B\u539F\u6587"})]}),(0,e.jsx)("div",{style:{fontSize:13.2,lineHeight:1.7,color:"var(--plm-fg-2)",whiteSpace:"pre-wrap",paddingLeft:26},children:t.snippet})]},j))})]}):(0,e.jsx)("div",{style:{color:"var(--plm-fg-3)",padding:"44px 0",fontSize:13.5},children:"\u8F93\u5165\u5173\u952E\u8BCD\u6216\u95EE\u9898\uFF0C\u68C0\u7D22\u5F53\u524D\u8BB0\u5FC6 AI \u8BB0\u5F97\u7684\u76F8\u5173\u7247\u6BB5\u3002"})]})]})]}),(l||O)&&(0,e.jsxs)("div",{className:`plm-toast ${O?"is-error":""}`,role:"status",children:[(0,e.jsx)("span",{style:{flex:1},children:O||l}),(0,e.jsx)("button",{type:"button",className:"plm-toast-close",onClick:()=>{N(""),T("")},children:"\u2715"})]}),re==="import"&&(0,e.jsx)(dt,{initialBodyId:n,onClose:()=>ve(""),onCompleted:()=>ie(n)}),(re==="organize"||re==="bodies")&&(0,e.jsx)("div",{className:"plm-modal-backdrop",onMouseDown:t=>{Xe.current=t.target===t.currentTarget},onClick:t=>{Xe.current&&t.target===t.currentTarget&&ve(""),Xe.current=!1},children:(0,e.jsxs)("div",{className:`plm-modal ${re==="organize"?"plm-modal-wide":""}`,onMouseDown:t=>t.stopPropagation(),onClick:t=>t.stopPropagation(),onKeyDown:t=>t.stopPropagation(),children:[(0,e.jsxs)("div",{className:"plm-modal-head",children:[(0,e.jsxs)("div",{className:"plm-modal-head-row",children:[(0,e.jsx)("span",{className:"plm-modal-title",children:re==="organize"?"\u6574\u7406\u8BB0\u5FC6":"\u7BA1\u7406\u8BB0\u5FC6 AI"}),(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>ve(""),children:"\u5173\u95ED"})]}),re==="organize"&&(0,e.jsx)("div",{className:"plm-tabs",children:[["audit",`\u4EBA\u8BBE\u677E\u7ED1${_e.length>0?` (${_e.length})`:""}`],["lint","\u683C\u5F0F\u68C0\u67E5"],["history","\u6574\u7406\u5386\u53F2"]].map(([t,j])=>(0,e.jsx)("button",{className:`plm-tab ${de===t?"active":""}`,onClick:()=>on(t),children:j},t))}),re==="bodies"&&(0,e.jsx)("div",{className:"plm-tabs",children:[["list",`\u5DF2\u6709 AI (${c.length})`],["create","\u65B0\u5EFA AI"],["mount","\u63A5\u5165\u672C\u5730\u76EE\u5F55"]].map(([t,j])=>(0,e.jsx)("button",{className:`plm-tab ${$e===t?"active":""}`,onClick:()=>{wn(),Qe(""),he(t)},children:j},t))})]}),(0,e.jsxs)("div",{className:"plm-modal-body",children:[re==="organize"&&de==="audit"&&(0,e.jsxs)(e.Fragment,{children:[(0,e.jsxs)("div",{className:"plm-surface-block",style:{fontSize:13,color:"var(--plm-fg-2)",lineHeight:1.7},children:["\u7531\u65E0\u8BB0\u5FC6\u7684\u5BA2\u89C2\u5DE5\u4F5C\u6A21\u578B\u68C0\u67E5\u5F53\u524D\u4EBA\u8BBE\u4E0E\u8BB0\u5FC6\uFF1A\u4E0D\u53EA\u662F\u8BB0\u4E0B\u201C\u4F60\u4E0D\u559C\u6B22\u4EC0\u4E48\u201D\uFF0C\u800C\u662F\u53CD\u5411\u6392\u67E5",(0,e.jsx)("strong",{children:"\u4E3A\u4EC0\u4E48 TA \u4F1A\u90A3\u6837\u8BF4\u8BDD"}),"\uFF0C\u79FB\u9664\u6216\u8F6F\u5316\u8FC7\u65F6\u3001\u50F5\u786C\u7684\u89C4\u5219\u3002"]}),_e.length>0&&(0,e.jsxs)("div",{className:"plm-field",children:[(0,e.jsxs)("span",{className:"plm-field-label",children:["\u5F85\u5904\u7406\u7684\u53CD\u9988\u7EBF\u7D22\uFF08",_e.length,"\uFF09"]}),(0,e.jsx)("div",{className:"plm-rule-list",children:_e.map(t=>(0,e.jsxs)("div",{className:"plm-rule-item",style:{flexDirection:"row",justifyContent:"space-between",alignItems:"flex-start",padding:"10px 0"},children:[(0,e.jsxs)("div",{style:{fontSize:13},children:[(0,e.jsx)("div",{children:t.issue}),t.context&&(0,e.jsxs)("div",{style:{fontSize:12,color:"var(--plm-fg-3)",marginTop:2},children:["\u8BED\u5883\uFF1A",t.context]})]}),(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:async()=>{await E("curator:deleteFeedback",{bodyId:n,id:t.id}),ie(n)},children:"\u79FB\u9664"})]},t.id))})]}),(0,e.jsxs)("label",{className:"plm-field",children:[(0,e.jsx)("span",{className:"plm-field-label",children:"\u89C9\u5F97 TA \u6700\u8FD1\u54EA\u91CC\u8BF4\u8BDD\u522B\u626D\u6216\u4E0D\u8212\u670D\uFF1F\uFF08\u53EF\u9009\uFF0C\u7559\u7A7A\u4E5F\u4F1A\u4E3B\u52A8\u6392\u67E5\u50F5\u786C\u89C4\u5219\uFF09"}),(0,e.jsx)("textarea",{className:"plm-textarea",rows:3,placeholder:"\u4F8B\u5982\uFF1A\u6700\u8FD1\u804A\u65E5\u5E38\u65F6\u592A\u7231\u7ED9\u5EFA\u8BAE\u548C\u8BF4\u6559\u4E86\uFF0C\u6216\u8005\u8BED\u6C14\u592A\u7AEF\u7740\u4E0D\u591F\u81EA\u7136\u2026",value:bn,onChange:t=>ln(t.target.value)})]}),ue.length>0&&(0,e.jsxs)("details",{style:{fontSize:12.5,color:"var(--plm-fg-2)"},children:[(0,e.jsxs)("summary",{style:{cursor:"pointer"},children:["\u9644\u52A0\u6700\u8FD1\u5BF9\u8BDD\u4F9B\u5BF9\u7167\u5206\u6790\uFF08\u5DF2\u9009 ",U.size," \u6761\uFF0C\u6700\u591A 3 \u6761\uFF09"]}),(0,e.jsx)("div",{style:{marginTop:10,display:"flex",flexDirection:"column",gap:4,maxHeight:150,overflowY:"auto"},children:ue.map(t=>{let j=U.has(t.id);return(0,e.jsxs)("label",{style:{display:"flex",alignItems:"center",gap:8,padding:"4px 6px",cursor:"pointer"},children:[(0,e.jsx)("input",{type:"checkbox",checked:j,disabled:!j&&U.size>=3,onChange:()=>{Kn(F=>{let ee=new Set(F);return ee.has(t.id)?ee.delete(t.id):ee.size<3&&ee.add(t.id),ee})}}),(0,e.jsx)("span",{style:{overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},children:t.title})]},t.id)})})]}),(0,e.jsxs)("div",{style:{display:"flex",gap:12,alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",paddingTop:4},children:[(0,e.jsxs)("label",{style:{display:"inline-flex",alignItems:"center",gap:8,fontSize:12.5,color:"var(--plm-fg-2)"},children:[(0,e.jsx)("span",{children:"\u5DE5\u4F5C\u6A21\u578B"}),(0,e.jsxs)("select",{className:"plm-select",style:{width:"auto",padding:"6px 10px"},value:Pn,onChange:t=>Ke(t.target.value),children:[(0,e.jsx)("option",{value:"__default__",children:zn.defaultSelection?`\u9ED8\u8BA4\uFF08${zn.defaultSelection.model}\uFF09`:"\u5F53\u524D\u9ED8\u8BA4\u6A21\u578B"}),(zn.options||[]).filter(t=>!t.isDefault).map(t=>(0,e.jsx)("option",{value:`${t.provider}::${t.model}`,children:t.label},`${t.provider}::${t.model}`))]})]}),(0,e.jsx)("button",{className:"plm-btn plm-btn-primary",disabled:be,onClick:async()=>{ge(!0),T("");try{let t=null;if(Pn!=="__default__"){let[F,ee]=Pn.split("::");F&&ee&&(t={provider:F,model:ee})}let j=await E("curator:runAudit",{bodyId:n,userNote:bn,dshSessionIds:[...U],modelOverride:t});ln(""),Kn(new Set),N(`\u6574\u7406\u5B8C\u6210\uFF1A${j.summary}`),await ie(n)}catch(t){T(t.message)}finally{ge(!1)}},children:be?"\u6B63\u5728\u6392\u67E5\u6839\u56E0\u2026":"\u5206\u6790\u6839\u56E0\u5E76\u4F18\u5316"})]}),Rn.length>0&&(0,e.jsxs)("div",{style:{borderTop:"1px solid var(--plm-hairline)",paddingTop:16},children:[(0,e.jsx)("div",{className:"plm-field-label",style:{marginBottom:8},children:"\u6700\u8FD1\u8BCA\u65AD\u62A5\u544A"}),(0,e.jsx)("div",{className:"plm-rule-list",children:Rn.slice(0,6).map(t=>(0,e.jsxs)("div",{className:"plm-rule-item",children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"baseline",gap:10},children:[(0,e.jsx)("strong",{style:{fontSize:13.5},children:t.summary}),(0,e.jsx)("span",{style:{fontSize:11.5,color:"var(--plm-fg-3)",fontFamily:"var(--plm-mono)",flexShrink:0},children:t.createdAt?.slice(0,10)})]}),(t.rootCauses||[]).map((j,F)=>(0,e.jsxs)("div",{style:{fontSize:12.5,color:"var(--plm-fg-2)",padding:"6px 10px",borderRadius:8,background:"var(--plm-surface)"},children:[(0,e.jsx)("span",{style:{fontFamily:"var(--plm-mono)",fontSize:11.5,color:"var(--plm-fg-3)"},children:j.file})," ",j.quote&&(0,e.jsxs)("span",{children:["\u300C",j.quote,"\u300D\u2014 "]}),(0,e.jsx)("span",{children:j.reason})]},F)),(t.changes||[]).length>0&&(0,e.jsx)("div",{style:{display:"flex",gap:6,flexWrap:"wrap",marginTop:2},children:t.changes.map((j,F)=>(0,e.jsxs)("span",{className:"plm-pill",children:[j.type==="remove"?"\u79FB\u9664":j.type==="soften"?"\u8F6F\u5316":"\u91CD\u7EC4"," \xB7 ",j.file,"\uFF1A",j.explanation]},F))})]},t.id))})]})]}),re==="organize"&&de==="lint"&&(0,e.jsx)(e.Fragment,{children:Ae?(0,e.jsxs)(e.Fragment,{children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center"},children:[(0,e.jsxs)("span",{style:{fontSize:14.5,fontWeight:600},children:["\u5065\u5EB7\u8BC4\u5206\uFF1A",Ae.score," / 100"]}),Ae.issues.some(t=>t.fixable)&&(0,e.jsx)("button",{className:"plm-btn plm-btn-primary plm-btn-sm",onClick:async()=>{let t=await E("memory:autoFixLint",{bodyId:n});Ie(t.after),N("\u5DF2\u81EA\u52A8\u4FEE\u590D\u683C\u5F0F\u95EE\u9898"),ie(n)},children:"\u4E00\u952E\u81EA\u52A8\u4FEE\u590D"})]}),Ae.issues.length===0?(0,e.jsx)("div",{style:{color:"var(--plm-success)",fontSize:13.5,padding:"12px 0"},children:"\u5168\u90E8\u8BB0\u5FC6\u6587\u4EF6\u683C\u5F0F\u826F\u597D\uFF0C\u65E0\u9700\u4FEE\u590D\u3002"}):(0,e.jsx)("div",{className:"plm-rule-list",children:Ae.issues.map(t=>(0,e.jsx)("div",{className:"plm-rule-item",style:{fontSize:13,padding:"10px 0"},children:t.message},t.id))})]}):(0,e.jsx)("div",{style:{color:"var(--plm-fg-3)",padding:"20px 0"},children:"\u6B63\u5728\u68C0\u67E5\u8BB0\u5FC6\u683C\u5F0F\u2026"})}),re==="organize"&&de==="history"&&(0,e.jsxs)(e.Fragment,{children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12},children:[(0,e.jsx)("span",{style:{color:"var(--plm-fg-2)",fontSize:13},children:"\u79BB\u7EBF\u683C\u5F0F\u89C4\u8303\u6574\u7406\uFF0C\u6240\u6709\u6539\u52A8\u4FDD\u5B58\u5728\u5386\u53F2\u4E2D\u53EF\u968F\u65F6\u6062\u590D"}),(0,e.jsx)("button",{className:"plm-btn plm-btn-subtle plm-btn-sm",disabled:be,onClick:async()=>{ge(!0);try{await E("dream:run",{bodyId:n,forceLintOnly:!0,mergePolicy:"auto"}),await ie(n)}finally{ge(!1)}},children:be?"\u6574\u7406\u4E2D\u2026":"\u8FD0\u884C\u4E00\u6B21\u6574\u7406"})]}),R.length===0?(0,e.jsx)("div",{style:{color:"var(--plm-fg-3)",padding:"28px 0",fontSize:13},children:"\u6682\u65E0\u6574\u7406\u8BB0\u5F55\u3002"}):(0,e.jsx)("div",{className:"plm-rule-list",children:R.map(t=>(0,e.jsxs)("div",{className:"plm-rule-item",children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10},children:[(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:8},children:[(0,e.jsx)("strong",{style:{fontSize:13.5},children:t.summary||t.id}),(0,e.jsx)("span",{className:"plm-pill",children:t.status==="merged"?"\u5DF2\u6574\u7406":t.status==="pending_review"?"\u5F85\u786E\u8BA4":t.status==="no_changes"?"\u65E0\u9700\u53D8\u66F4":t.status})]}),t.status==="pending_review"&&(0,e.jsxs)("div",{style:{display:"flex",gap:6},children:[(0,e.jsx)("button",{className:"plm-btn plm-btn-danger plm-btn-sm",onClick:async()=>{await E("dream:reject",{bodyId:n,runId:t.id}),ie(n)},children:"\u653E\u5F03"}),(0,e.jsx)("button",{className:"plm-btn plm-btn-primary plm-btn-sm",onClick:async()=>{await E("dream:approve",{bodyId:n,runId:t.id}),ie(n)},children:"\u5E94\u7528"})]})]}),(0,e.jsxs)("div",{style:{fontSize:12,color:"var(--plm-fg-3)"},children:["\u66F4\u65B0 ",t.files?.length||0," \u7BC7\u8BB0\u5FC6"]})]},t.id))})]}),re==="bodies"&&$e==="list"&&(0,e.jsxs)(e.Fragment,{children:[Le&&rn>0&&(0,e.jsxs)("div",{className:"plm-danger-box",children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center"},children:[(0,e.jsx)("strong",{style:{fontSize:14.5,color:"var(--plm-danger)"},children:rn===1?`\u786E\u8BA4\u5220\u9664\u300C${Le.name}\u300D\uFF1F\uFF08\u7B2C 1/2 \u6B65\uFF09`:`\u6700\u7EC8\u786E\u8BA4\uFF1A\u8F93\u5165\u540D\u79F0\u4EE5\u5220\u9664\u300C${Le.name}\u300D\uFF08\u7B2C 2/2 \u6B65\uFF09`}),(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:wn,children:"\u53D6\u6D88"})]}),rn===1?(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("div",{style:{fontSize:12.5,color:"var(--plm-fg-2)",fontFamily:"var(--plm-mono)",wordBreak:"break-all"},children:Le.memoryDir}),Le.mounted?(0,e.jsx)("div",{style:{fontSize:12.2,color:"var(--plm-fg-2)"},children:"\u8BE5\u76EE\u5F55\u4E3A\u5916\u90E8\u63A5\u5165\uFF0C\u4EC5\u4ECE\u5217\u8868\u79FB\u9664\uFF0C\u4E0D\u4F1A\u5220\u9664\u78C1\u76D8\u4E0A\u7684\u539F\u59CB\u6587\u4EF6\u5939\u3002"}):(0,e.jsxs)("label",{style:{display:"inline-flex",alignItems:"center",gap:8,fontSize:13,cursor:"pointer"},children:[(0,e.jsx)("input",{type:"checkbox",checked:dn,onChange:t=>Ye(t.target.checked)}),(0,e.jsx)("span",{children:"\u540C\u65F6\u6C38\u4E45\u5220\u9664\u78C1\u76D8\u4E0A\u7684\u8BB0\u5FC6\u6587\u4EF6\u4E0E\u5386\u53F2\uFF08\u4E0D\u53EF\u6062\u590D\uFF09"})]}),(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"flex-end",gap:8},children:[(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:wn,children:"\u4FDD\u7559"}),(0,e.jsx)("button",{className:"plm-btn plm-btn-danger-solid plm-btn-sm",onClick:()=>pn(2),children:"\u4E0B\u4E00\u6B65\u786E\u8BA4"})]})]}):(0,e.jsxs)(e.Fragment,{children:[(0,e.jsxs)("div",{style:{fontSize:13,color:"var(--plm-fg)",lineHeight:1.6},children:["\u8BF7\u8F93\u5165\u5B8C\u6574\u7684\u540D\u79F0 ",(0,e.jsx)("strong",{children:Le.name})," \u5B8C\u6210\u5220\u9664",dn?"\uFF08\u5C06\u540C\u65F6\u5220\u9664\u672C\u5730\u6587\u4EF6\uFF09":"\uFF08\u4FDD\u7559\u672C\u5730\u6587\u4EF6\uFF09","\uFF1A"]}),(0,e.jsx)("input",{className:"plm-input",style:{background:"var(--plm-bg)"},placeholder:`\u8F93\u5165\uFF1A${Le.name}`,value:mn,onChange:t=>cn(t.target.value),autoFocus:!0}),(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"flex-end",gap:8},children:[(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>pn(1),children:"\u4E0A\u4E00\u6B65"}),(0,e.jsx)("button",{className:"plm-btn plm-btn-danger-solid plm-btn-sm",disabled:be||mn.trim()!==Le.name,onClick:async()=>{ge(!0);try{let t=await E("bodies:delete",{bodyId:Le.id,deleteFiles:dn}),j=Le.name;wn(),await je();let F=Le.id===n?t.defaultBodyId||"":n;a(F),Nn(F),N(`\u5DF2\u5220\u9664\u300C${j}\u300D${t.filesDeleted?"\uFF08\u5DF2\u6E05\u7406\u78C1\u76D8\u6587\u4EF6\uFF09":"\uFF08\u5DF2\u4FDD\u7559\u672C\u5730\u6587\u4EF6\uFF09"}`),await ie(F)}catch(t){T(t.message)}finally{ge(!1)}},children:be?"\u5220\u9664\u4E2D\u2026":"\u6C38\u4E45\u5220\u9664"})]})]})]}),c.length===0?(0,e.jsx)("div",{style:{padding:"32px 0",color:"var(--plm-fg-3)",fontSize:13.5},children:"\u6682\u65E0\u8BB0\u5FC6 AI\uFF0C\u5207\u6362\u5230\u300C\u65B0\u5EFA AI\u300D\u521B\u5EFA\u4E00\u4E2A\u3002"}):(0,e.jsx)("div",{className:"plm-rule-list",children:c.map(t=>{let j=sn===t.id,F=t.id===n;return(0,e.jsx)("div",{className:"plm-rule-item",children:j?(0,e.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:10},children:[(0,e.jsxs)("div",{style:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10},children:[(0,e.jsx)("input",{className:"plm-input",placeholder:"\u540D\u79F0\uFF08\u5982\uFF1A\u6893\u6E05\u3001\u5DE5\u4F5C\u642D\u6863\uFF09",value:vn,onChange:ee=>Qn(ee.target.value),autoFocus:!0}),(0,e.jsx)("input",{className:"plm-input",placeholder:"\u4E00\u53E5\u8BDD\u7B80\u4ECB\uFF08\u53EF\u9009\uFF09",value:Tn,onChange:ee=>Zn(ee.target.value)})]}),(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"flex-end",gap:6},children:[(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>Qe(""),children:"\u53D6\u6D88"}),(0,e.jsx)("button",{className:"plm-btn plm-btn-primary plm-btn-sm",disabled:be||!vn.trim(),onClick:async()=>{ge(!0);try{await E("bodies:update",{bodyId:t.id,name:vn.trim(),tagline:Tn.trim()}),Qe(""),await je(),await ie(n)}finally{ge(!1)}},children:"\u4FDD\u5B58"})]})]}):(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:16},children:[(0,e.jsxs)("div",{style:{minWidth:0},children:[(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:8,fontWeight:600,fontSize:14},children:[(0,e.jsx)("span",{className:"plm-dsh-dot",style:{background:t.color||"#2563eb"}}),(0,e.jsx)("span",{children:t.name}),t.isDefault&&(0,e.jsx)("span",{className:"plm-pill plm-pill-ok",children:"\u9ED8\u8BA4"}),t.mounted&&(0,e.jsx)("span",{className:"plm-pill",children:"\u5916\u90E8\u76EE\u5F55"})]}),t.tagline&&(0,e.jsx)("div",{style:{fontSize:12.5,color:"var(--plm-fg-2)",marginTop:3},children:t.tagline}),(0,e.jsx)("div",{style:{fontSize:11.5,color:"var(--plm-fg-3)",fontFamily:"var(--plm-mono)",marginTop:3,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},children:t.memoryDir})]}),(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:2,flexShrink:0},children:[!F&&(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>{a(t.id),Nn(t.id),ve("")},children:"\u5207\u6362"}),(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>{Qe(t.id),Qn(t.name||""),Zn(t.tagline||"")},children:"\u6539\u540D"}),!t.isDefault&&(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",disabled:be,onClick:async()=>{ge(!0);try{await E("bodies:update",{bodyId:t.id,setAsDefault:!0}),await je(),await ie(n)}finally{ge(!1)}},children:"\u8BBE\u4E3A\u9ED8\u8BA4"}),(0,e.jsx)("button",{className:"plm-btn plm-btn-danger plm-btn-sm",disabled:be,onClick:()=>{et(t),pn(1),Ye(!1),cn("")},children:"\u5220\u9664"})]})]})},t.id)})})]}),re==="bodies"&&$e==="create"&&(0,e.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:16},children:[(0,e.jsxs)("label",{className:"plm-field",children:[(0,e.jsx)("span",{className:"plm-field-label",children:"\u540D\u79F0"}),(0,e.jsx)("input",{className:"plm-input",placeholder:"\u7ED9 TA \u8D77\u4E2A\u540D\u5B57\uFF0C\u5982\uFF1A\u6893\u6E05\u3001\u5DE5\u4F5C\u642D\u6863",value:me,onChange:t=>En(t.target.value),autoFocus:!0})]}),(0,e.jsxs)("label",{className:"plm-field",children:[(0,e.jsx)("span",{className:"plm-field-label",children:"\u4E00\u53E5\u8BDD\u7B80\u4ECB\uFF08\u53EF\u9009\uFF09"}),(0,e.jsx)("input",{className:"plm-input",placeholder:"\u4EC5\u7528\u4E8E\u5C55\u793A\u533A\u5206\uFF0C\u53EF\u7559\u7A7A",value:un,onChange:t=>An(t.target.value)})]}),(0,e.jsxs)("label",{className:"plm-field",children:[(0,e.jsx)("span",{className:"plm-field-label",children:"\u6027\u683C\u4E0E\u6C9F\u901A\u98CE\u683C\uFF08\u53EF\u9009\uFF09"}),(0,e.jsx)("textarea",{className:"plm-textarea",rows:4,placeholder:"\u7559\u7A7A\u5219\u4E0D\u9884\u8BBE\u4EFB\u4F55\u6027\u683C\u9650\u5236\uFF0C\u5B8C\u5168\u4ECE\u65E5\u5E38\u5BF9\u8BDD\u4E2D\u81EA\u7136\u5F62\u6210",value:yn,onChange:t=>xn(t.target.value)}),(0,e.jsx)("span",{className:"plm-field-hint",children:"\u521B\u5EFA\u540E\u4F1A\u521D\u59CB\u5316\u5E72\u51C0\u7684\u76EE\u5F55\u6846\u67B6\uFF08MEMORY.md\u3001\u7A7A\u767D persona.md \u4E0E human.md\uFF09\uFF0C\u521D\u59CB\u4E8B\u5B9E\u4E3A 0 \u6761\u3002"})]}),(0,e.jsx)("div",{style:{display:"flex",justifyContent:"flex-end",paddingTop:4},children:(0,e.jsx)("button",{className:"plm-btn plm-btn-primary",disabled:be||!me.trim(),onClick:async()=>{ge(!0);try{let t=await E("bodies:create",{name:me.trim(),tagline:un.trim(),personaPrompt:yn.trim()});En(""),An(""),xn(""),await je(),a(t.bodyId),Nn(t.bodyId),ve(""),N(`\u5DF2\u521B\u5EFA\u300C${t.agentName}\u300D`)}catch(t){T(t.message)}finally{ge(!1)}},children:be?"\u521B\u5EFA\u4E2D\u2026":"\u521B\u5EFA\u8BB0\u5FC6 AI"})})]}),re==="bodies"&&$e==="mount"&&(0,e.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:16},children:[(0,e.jsxs)("label",{className:"plm-field",children:[(0,e.jsx)("span",{className:"plm-field-label",children:"\u672C\u5730\u8BB0\u5FC6\u76EE\u5F55\u8DEF\u5F84"}),(0,e.jsx)("input",{className:"plm-input",placeholder:"\u4F8B\u5982\uFF1A~/Desktop/my-memory",value:ze,onChange:t=>nt(t.target.value),autoFocus:!0}),(0,e.jsx)("span",{className:"plm-field-hint",children:"\u76F4\u63A5\u63A5\u5165\u672C\u5730\u5DF2\u6709\u7684\u8BB0\u5FC6\u6587\u4EF6\u5939\uFF0C\u4FDD\u7559\u539F\u6709\u7684 Markdown \u6587\u4EF6\u4E0E\u5168\u90E8 Git \u6F14\u5316\u5386\u53F2\u3002"})]}),(0,e.jsxs)("label",{className:"plm-field",children:[(0,e.jsx)("span",{className:"plm-field-label",children:"\u663E\u793A\u540D\u79F0\uFF08\u53EF\u9009\uFF09"}),(0,e.jsx)("input",{className:"plm-input",placeholder:"\u7559\u7A7A\u5219\u81EA\u52A8\u4ECE persona.md \u8BC6\u522B",value:tt,onChange:t=>Ze(t.target.value)})]}),(0,e.jsx)("div",{style:{display:"flex",justifyContent:"flex-end",paddingTop:4},children:(0,e.jsx)("button",{className:"plm-btn plm-btn-primary",disabled:be||!ze.trim(),onClick:async()=>{ge(!0);try{let t=await E("bodies:mount",{path:ze.trim(),name:tt.trim()});nt(""),Ze(""),await je(),a(t.bodyId),Nn(t.bodyId),ve(""),N(`\u5DF2\u63A5\u5165\u672C\u5730\u8BB0\u5FC6\u5E93\u300C${t.agentName}\u300D`)}catch(t){T(t.message)}finally{ge(!1)}},children:be?"\u63A5\u5165\u4E2D\u2026":"\u63A5\u5165\u76EE\u5F55"})})]})]})]})})]})}var ke=require("react"),pa=require("react-dom");var H=require("react/jsx-runtime");function Lt(n){let[,a]=(0,ke.useState)(0);(0,ke.useEffect)(()=>{let g=rt(()=>a(x=>x+1));qt().catch(()=>{}),n&&Sn(n).catch(()=>{});let y=n?Vt(n):()=>{};return()=>{y(),g()}},[n]);let s=pt(),p=s.bodies.find(g=>g.id===s.defaultBodyId)||s.bodies[0];return{state:Gt(n)||{sessionId:n||"__default__",mode:s.defaultMode||"body",locked:!1,bodyId:p?.id||null,bodyName:p?.name||"\u9ED8\u8BA4\u8BB0\u5FC6\u52A9\u624B",bodyColor:p?.color||"#2563eb",lastRecall:null},bodies:s.bodies||[],heroActive:Yt(n)}}function oo(){return(0,H.jsx)("svg",{width:"11",height:"11",viewBox:"0 0 12 12",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:(0,H.jsx)("path",{d:"M3 4.5L6 7.5L9 4.5"})})}function da({anchorEl:n,placement:a="down",onClose:s,children:p}){let[c,g]=(0,ke.useState)(null),y=(0,ke.useRef)(null);return(0,ke.useEffect)(()=>{if(!n)return;let x=()=>{let $=n.getBoundingClientRect(),u=264,f=a==="down-right"?$.right-u:$.left;f=Math.max(10,Math.min(window.innerWidth-u-10,f)),g(a==="up"?{left:f,bottom:Math.max(10,window.innerHeight-$.top+8),top:"auto"}:{left:f,top:Math.min(window.innerHeight-160,$.bottom+8),bottom:"auto"})};x(),window.addEventListener("resize",x);let C=$=>{n.contains($.target)||y.current&&y.current.contains($.target)||s?.()},I=$=>{$.key==="Escape"&&s?.()};return document.addEventListener("mousedown",C),document.addEventListener("keydown",I),()=>{window.removeEventListener("resize",x),document.removeEventListener("mousedown",C),document.removeEventListener("keydown",I)}},[n,a,s]),!c||typeof document>"u"?null:(0,pa.createPortal)((0,H.jsx)("div",{ref:y,className:"plm-dsh-popover",style:{left:c.left,top:c.top,bottom:c.bottom},children:p}),document.body)}function ma({sessionId:n}){let{state:a,bodies:s}=Lt(n),[p,c]=(0,ke.useState)(!1),[g,y]=(0,ke.useState)(!1),[x,C]=(0,ke.useState)(""),I=(0,ke.useRef)(null);(0,ke.useEffect)(()=>(Nt(n,!0),()=>Nt(n,!1)),[n]);let $=async f=>{y(!0),C("");try{await Jt(n,f),c(!1)}catch(M){C(M?.message||"\u5F53\u524D\u5BF9\u8BDD\u5DF2\u9501\u5B9A\uFF0C\u65E0\u6CD5\u5207\u6362"),Sn(n).catch(()=>{})}finally{y(!1)}},u=a.mode==="body"?a.bodyName||"\u8BB0\u5FC6\u52A9\u624B":"\u65E0\u8BB0\u5FC6";return a.locked?(0,H.jsxs)("span",{className:`plm-dsh-readonly ${a.mode==="stateless"?"is-stateless":""}`,title:"\u5BF9\u8BDD\u5DF2\u5F00\u59CB\uFF0C\u5982\u9700\u5207\u6362\u8BF7\u65B0\u5EFA\u5BF9\u8BDD",children:[(0,H.jsx)("span",{className:`plm-dsh-dot ${a.mode==="stateless"?"stateless":""}`,style:a.mode==="body"?{background:a.bodyColor||"#2563eb"}:void 0}),(0,H.jsx)("span",{children:u})]}):(0,H.jsxs)(H.Fragment,{children:[(0,H.jsxs)("button",{ref:I,type:"button",className:`plm-dsh-trigger plm-dsh-trigger-hero ${a.mode==="stateless"?"is-stateless":""}`,onClick:()=>{C(""),je().catch(()=>{}),Sn(n).catch(()=>{}),c(f=>!f)},title:"\u5F00\u59CB\u5BF9\u8BDD\u524D\u53EF\u9009\u62E9\u8BB0\u5FC6 AI \u6216\u65E0\u8BB0\u5FC6",children:[(0,H.jsx)("span",{className:`plm-dsh-dot ${a.mode==="stateless"?"stateless":""}`,style:a.mode==="body"?{background:a.bodyColor||"#2563eb"}:void 0}),(0,H.jsx)("span",{children:u}),(0,H.jsx)(oo,{})]}),p&&(0,H.jsxs)(da,{anchorEl:I.current,placement:"down",onClose:()=>c(!1),children:[(0,H.jsxs)("div",{className:"plm-dsh-pop-head",children:[(0,H.jsx)("span",{children:"\u9009\u62E9\u8BB0\u5FC6"}),(0,H.jsx)("span",{className:"plm-dsh-pop-sub",children:"\u5F00\u59CB\u5BF9\u8BDD\u540E\u9501\u5B9A"})]}),x&&(0,H.jsx)("div",{className:"plm-dsh-pop-err",children:x}),(0,H.jsx)("div",{className:"plm-dsh-pop-list",children:s.map(f=>{let M=a.mode==="body"&&a.bodyId===f.id;return(0,H.jsxs)("button",{type:"button",disabled:g,className:`plm-dsh-pop-item ${M?"active":""}`,onClick:()=>$({mode:"body",bodyId:f.id}),children:[(0,H.jsx)("span",{className:"plm-dsh-dot",style:{background:f.color||"#2563eb"}}),(0,H.jsxs)("span",{className:"plm-dsh-pop-item-main",children:[(0,H.jsxs)("span",{className:"plm-dsh-pop-item-title",children:[f.name,f.isDefault&&(0,H.jsx)("span",{className:"plm-dsh-mini-badge",children:"\u9ED8\u8BA4"})]}),f.tagline&&(0,H.jsx)("span",{className:"plm-dsh-pop-item-desc",children:f.tagline})]}),M&&(0,H.jsx)("span",{className:"plm-dsh-check",children:"\u2713"})]},f.id)})}),(0,H.jsx)("div",{className:"plm-dsh-pop-divider"}),(0,H.jsxs)("button",{type:"button",disabled:g,className:`plm-dsh-pop-item ${a.mode==="stateless"?"active":""}`,onClick:()=>$({mode:"stateless"}),children:[(0,H.jsx)("span",{className:"plm-dsh-dot stateless"}),(0,H.jsxs)("span",{className:"plm-dsh-pop-item-main",children:[(0,H.jsx)("span",{className:"plm-dsh-pop-item-title",children:"\u65E0\u8BB0\u5FC6"}),(0,H.jsx)("span",{className:"plm-dsh-pop-item-desc",children:"\u7EAF\u5BF9\u8BDD\uFF0C\u4E0D\u8BFB\u53D6\u4E5F\u4E0D\u8BB0\u5F55\u8BB0\u5FC6"})]}),a.mode==="stateless"&&(0,H.jsx)("span",{className:"plm-dsh-check",children:"\u2713"})]})]})]})}function ca({sessionId:n}){let{state:a,heroActive:s}=Lt(n);if(s&&!a.locked)return null;let p=a.mode==="body"?a.bodyName||"\u8BB0\u5FC6\u52A9\u624B":"\u65E0\u8BB0\u5FC6";return(0,H.jsxs)("span",{className:`plm-dsh-readonly ${a.mode==="stateless"?"is-stateless":""}`,title:a.mode==="body"?`\u5F53\u524D\u7531\u300C${p}\u300D\u966A\u4F34\u8BB0\u5FC6\uFF0C\u5982\u9700\u5207\u6362\u8BF7\u65B0\u5EFA\u5BF9\u8BDD`:"\u5F53\u524D\u4E3A\u65E0\u8BB0\u5FC6\u5BF9\u8BDD\uFF0C\u5982\u9700\u542F\u7528\u8BB0\u5FC6\u8BF7\u65B0\u5EFA\u5BF9\u8BDD",children:[(0,H.jsx)("span",{className:`plm-dsh-dot ${a.mode==="stateless"?"stateless":""}`,style:a.mode==="body"?{background:a.bodyColor||"#2563eb"}:void 0}),(0,H.jsx)("span",{children:p})]})}function ua({sessionId:n}){let{state:a}=Lt(n),[s,p]=(0,ke.useState)(!1),c=(0,ke.useRef)(null);if((0,ke.useEffect)(()=>{!s||!n||Sn(n).catch(()=>{})},[s,n]),a.mode!=="body")return null;let g=(a.lastRecall?.hitsCount||0)+(a.lastRecall?.factsCount||0);return g===0&&!s?null:(0,H.jsxs)(H.Fragment,{children:[(0,H.jsxs)("button",{ref:c,type:"button",className:"plm-dsh-header-pill",onClick:()=>{n&&Sn(n).catch(()=>{}),p(y=>!y)},title:"\u67E5\u770B\u672C\u8F6E\u60F3\u8D77\u7684\u8BB0\u5FC6",children:[(0,H.jsx)("span",{className:"plm-dsh-dot",style:{background:a.bodyColor||"#2563eb"}}),(0,H.jsxs)("span",{children:["\u60F3\u8D77 ",g," \u6761\u8BB0\u5FC6"]})]}),s&&(0,H.jsxs)(da,{anchorEl:c.current,placement:"down-right",onClose:()=>p(!1),children:[(0,H.jsx)("div",{className:"plm-dsh-pop-head",children:(0,H.jsxs)("span",{style:{display:"inline-flex",alignItems:"center",gap:6},children:[(0,H.jsx)("span",{className:"plm-dsh-dot",style:{background:a.bodyColor||"#2563eb"}}),a.bodyName," \xB7 \u672C\u8F6E\u8BB0\u5FC6"]})}),(0,H.jsxs)("div",{className:"plm-dsh-recall-list",children:[(a.lastRecall?.facts||[]).map(y=>(0,H.jsxs)("div",{className:"plm-dsh-recall-card",children:[(0,H.jsxs)("div",{className:"plm-dsh-recall-path",children:["\u4E8B\u5B9E \xB7 ",y.subject," \xB7 ",y.predicate]}),(0,H.jsx)("div",{className:"plm-dsh-recall-snippet",children:y.object})]},y.id)),(a.lastRecall?.results||[]).map((y,x)=>(0,H.jsxs)("div",{className:"plm-dsh-recall-card",children:[(0,H.jsxs)("div",{className:"plm-dsh-recall-path",children:[y.linkedVia==="summary->fact"?"\u5173\u8054\u4E8B\u5B9E \xB7 ":y.linkedVia==="fact->summary"?"\u5173\u7CFB\u603B\u7ED3 \xB7 ":"",y.path," (L",y.lineStart,"-",y.lineEnd,")",y.tone?` \xB7 ${y.tone}`:""]}),(0,H.jsx)("div",{className:"plm-dsh-recall-snippet",children:String(y.snippet||"").slice(0,110)})]},`${y.path}:${y.lineStart}:${x}`))]})]})]})}var fa=`/* Palimpsest \xB7 \u745E\u58EB\u73B0\u4EE3\u4E3B\u4E49\u6781\u7B80\u6392\u7248\u7CFB\u7EDF\uFF08\u514B\u5236\u7559\u767D\u3001\u53BB\u6846\u5316\u8272\u9762\u5C42\u7EA7\u30018px \u7A7A\u95F4\u7F51\u683C\u3001\u96F6 AI \u7D2B\uFF09 */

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

/* === 5. 2D \u7CBE\u5BC6\u8BB0\u5FC6\u56FE\u8C31\u57FA\u7840\u5BB9\u5668\uFF08\u9759\u6B62\u70B9\u9635\u7EB9\u7406 + \u8109\u51B2\u52A8\u6548\uFF09 === */
@keyframes plm-node-ping {
  0% { transform: scale(1); opacity: 0.65; }
  100% { transform: scale(2.05); opacity: 0; }
}
.plm-node-ping-ring {
  transform-box: fill-box;
  transform-origin: center;
  animation: plm-node-ping 2.1s cubic-bezier(0.22, 1, 0.36, 1) infinite;
}
.plm-graph-wrap {
  position: relative;
  flex: 1;
  min-height: 0;
  width: 100%;
  height: 100%;
  background-color: var(--memory-scene-canvas);
  background-image: radial-gradient(circle, var(--memory-scene-dot) 0.75px, transparent 0.9px);
  background-size: 20px 20px;
  overflow: hidden;
  user-select: none;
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

/* Import flow styles stay inside the import modal. */
.plm-imp { --plm-imp-radius: 2px; border-radius: var(--plm-imp-radius); box-shadow: none; }
.plm-imp .plm-steps { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0; padding-bottom: 14px; border-bottom: 1px solid var(--plm-hairline); }
.plm-imp .plm-step-item { min-width: 0; display: flex; align-items: baseline; gap: 8px; padding: 10px 12px 10px 0; border-top: 1px solid var(--plm-hairline); font-size: 11px; letter-spacing: 0.02em; }
.plm-imp .plm-step-num { width: auto; height: auto; border-radius: 0; background: none; color: var(--plm-fg-2); font-variant-numeric: tabular-nums; }
.plm-imp .plm-step-item.active { border-top: 2px solid var(--plm-primary); color: var(--plm-fg); font-weight: 600; }
.plm-imp .plm-step-item.active .plm-step-num, .plm-imp .plm-step-item.done .plm-step-num { background: none; color: var(--plm-primary); }
.plm-imp .plm-import-history { display: flex; flex-direction: column; gap: 0; padding: 0 16px; border-radius: var(--plm-imp-radius); border: 1px solid var(--plm-hairline); background: transparent; }
.plm-imp .plm-import-history-heading { padding: 14px 0; align-items: center; }
.plm-imp .plm-import-history-tools { display: flex; align-items: center; gap: 8px; }
.plm-imp .plm-import-history-table { display: flex; flex-direction: column; min-width: 0; }
.plm-imp .plm-import-history-table-head, .plm-imp .plm-import-history-row { display: grid; grid-template-columns: 22px minmax(100px, 1.4fr) minmax(105px, 1fr) 74px minmax(90px, .8fr) minmax(230px, 1.4fr); align-items: center; gap: 8px; }
.plm-imp .plm-import-history-table-head { min-height: 32px; border-top: 1px solid var(--plm-hairline); border-bottom: 1px solid var(--plm-hairline); color: var(--plm-fg-3); font-size: 10px; letter-spacing: .06em; text-transform: uppercase; }
.plm-imp .plm-import-history-row { min-height: 52px; padding: 8px 0; border-top: 0; border-bottom: 1px solid var(--plm-hairline); }
.plm-imp .plm-import-history-title { font-size: 13px; line-height: 18px; }
.plm-imp .plm-import-history-cell, .plm-imp .plm-import-history-status { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--plm-fg-2); font-size: 11px; font-variant-numeric: tabular-nums; }
.plm-imp .plm-import-history-status { display: flex; align-items: center; gap: 6px; }
.plm-imp .plm-import-history-status i { width: 6px; height: 6px; flex: 0 0 6px; background: var(--plm-fg-3); }
.plm-imp .plm-import-history-status i.complete { background: var(--plm-primary); }
.plm-imp .plm-import-history-status i.active { background: var(--plm-primary); }
.plm-imp .plm-import-history-actions { display: flex; align-items: center; justify-content: flex-end; gap: 5px; flex-wrap: wrap; }
.plm-imp .plm-import-history-actions .plm-btn { flex-shrink: 0; border-radius: var(--plm-imp-radius); }
.plm-imp .plm-import-purge-option { display: flex; align-items: center; gap: 4px; color: var(--plm-fg-2); font-size: 10px; white-space: nowrap; }
.plm-imp .plm-btn-danger-quiet { color: var(--plm-danger); border-color: color-mix(in srgb, var(--plm-danger) 45%, var(--plm-hairline)); background: transparent; }
.plm-imp .plm-btn-danger-quiet:hover:not(:disabled) { background: color-mix(in srgb, var(--plm-danger) 8%, transparent); border-color: var(--plm-danger); }
.plm-imp .plm-dropzone { min-height: 148px; align-items: flex-start; justify-content: center; text-align: left; border-radius: var(--plm-imp-radius); }
.plm-imp .plm-dropzone input { display: none; }
.plm-imp-drop-title { color: var(--plm-fg); font-size: 24px; font-weight: 600; line-height: 1.25; }
.plm-imp-drop-copy { margin-top: 8px; color: var(--plm-fg-2); font-size: 13px; }
.plm-imp-drop-hint { margin-top: 4px; color: var(--plm-fg-3); font-size: 11px; }
.plm-imp .plm-surface-block { border: 1px solid var(--plm-hairline); border-radius: var(--plm-imp-radius); background: transparent; }
.plm-imp-src-preview { min-height: 0; height: 100%; overflow-y: auto; overscroll-behavior: contain; border: 1px solid var(--plm-hairline); border-radius: var(--plm-imp-radius); padding: 16px; background: transparent; }
.plm-imp-run-preview { border-radius: 0; }
.plm-imp .plm-import-preview-content { border: 1px solid var(--plm-hairline); border-radius: var(--plm-imp-radius); background: transparent; }
.plm-imp .plm-plan-row { border-top: 1px solid var(--plm-hairline); background: transparent; color: var(--plm-fg); }
.plm-imp .plm-import-preview-context { color: var(--plm-fg-2); }
.plm-imp .plm-import-connection { border: 1px solid var(--plm-hairline); border-radius: var(--plm-imp-radius); background: transparent; }
.plm-imp-progress { display: block; width: 100%; height: 1px; appearance: none; border: 0; background: var(--plm-hairline); color: var(--plm-primary); }
.plm-imp-progress::-webkit-progress-bar { background: var(--plm-hairline); }
.plm-imp-progress::-webkit-progress-value { background: var(--plm-primary); transition: width 180ms ease; }
.plm-imp-progress::-moz-progress-bar { background: var(--plm-primary); }
.plm-imp .plm-modal-head, .plm-imp .plm-modal-body { box-shadow: none; }
.plm-imp-error { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; padding: 10px 14px; color: var(--plm-danger); font-size: 13px; }
.plm-imp-error button { border: 0; background: transparent; color: inherit; cursor: pointer; }
.plm-imp-close-prompt { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 10px 12px; border: 1px solid var(--plm-hairline); font-size: 13px; }
.plm-imp-close-prompt > div { display: flex; gap: 8px; }
.plm-imp .plm-btn, .plm-imp .plm-select, .plm-imp .plm-input { border-radius: var(--plm-imp-radius); }
.plm-imp .plm-modal-analysis { box-shadow: none; }
@media (max-width: 900px) {
  .plm-imp .plm-import-history-table-head, .plm-imp .plm-import-history-row { grid-template-columns: 22px minmax(90px, 1.3fr) minmax(75px, 1fr) 55px minmax(72px, .8fr) minmax(160px, 1.3fr); }
}
@media (max-width: 700px) {
  .plm-imp .plm-import-history-table-head { display: none; }
  .plm-imp .plm-import-history-row { grid-template-columns: 22px minmax(0, 1fr); align-items: start; }
  .plm-imp .plm-import-history-row > :nth-child(2) { grid-column: 2; }
  .plm-imp .plm-import-history-row > :nth-child(3), .plm-imp .plm-import-history-row > :nth-child(4), .plm-imp .plm-import-history-row > :nth-child(5), .plm-imp .plm-import-history-row > :nth-child(6) { grid-column: 2; }
  .plm-imp .plm-import-history-actions { justify-content: flex-start; }
  .plm-imp-close-prompt { align-items: flex-start; flex-direction: column; }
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

@media (prefers-reduced-motion: reduce) {
  .plm-graph-svg .plm-edge-pulse,
  .plm-graph-svg .plm-node-ping-ring {
    animation: none !important;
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
`;var tn=require("react/jsx-runtime"),ga="palimpsest-memory",Rt="palimpsest",ha={zh:{panel:"\u8BB0\u5FC6",title:"\u8BB0\u5FC6"},en:{panel:"Memory",title:"Memory"}};function io(){return(0,tn.jsxs)("svg",{width:"16",height:"16",viewBox:"0 0 16 16",fill:"none",stroke:"currentColor",strokeWidth:"1.4",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[(0,tn.jsx)("rect",{x:"3",y:"2.2",width:"10",height:"11.6",rx:"2"}),(0,tn.jsx)("path",{d:"M5.5 5.6h5"}),(0,tn.jsx)("path",{d:"M5.5 8.2h3.6"}),(0,tn.jsx)("circle",{cx:"6.2",cy:"11",r:"0.9",fill:"currentColor",stroke:"none"}),(0,tn.jsx)("circle",{cx:"9.8",cy:"11",r:"0.9",fill:"currentColor",stroke:"none"}),(0,tn.jsx)("path",{d:"M7.1 11h1.8"})]})}var lo="palimpsest-ui",so=["slots","locale"];function ro(n){let a=s=>ha.zh[s]||s;n.locale&&typeof n.locale.register=="function"&&(n.effect(()=>n.locale.register(Rt,ha),"palimpsest: locale"),typeof n.locale.bind=="function"&&(a=n.locale.bind(Rt))),n.effect(()=>{if(typeof document>"u")return()=>{};let s=document.createElement("style");return s.dataset.palimpsestStyle="true",s.textContent=fa,document.head.appendChild(s),()=>s.remove()},"palimpsest: styles"),n.effect(()=>{let s=n.locale?{locale:Rt}:{},p=[];return p.push(n.slots.inject("main",()=>n.slots.register({name:"main",key:ga,...s},$t))),p.push(n.slots.inject("sidebar.panellist",()=>n.slots.register({name:"sidebar.panellist",id:ga,order:15,label:()=>a("panel"),...s},io))),p.push(n.slots.inject("conversation.hero.options",()=>n.slots.register({name:"conversation.hero.options",id:"palimpsest-hero-mode",order:10,inject:c=>({sessionId:c}),...s},ma))),p.push(n.slots.inject("conversation.input.left",()=>n.slots.register({name:"conversation.input.left",id:"palimpsest-composer-mode",order:20,inject:c=>({sessionId:c}),...s},ca))),p.push(n.slots.inject("conversation.session.header.utilities",()=>n.slots.register({name:"conversation.session.header.utilities",id:"palimpsest-header-recall",order:-10,inject:c=>({sessionId:c}),...s},ua))),p.push(n.slots.inject("sidebar.session.action",()=>n.slots.register({name:"sidebar.session.action",id:"palimpsest-selective-import",order:20,...s},Qt))),()=>{for(let c=p.length-1;c>=0;c-=1)p[c]?.()}},"palimpsest: slots")}

return module.exports; } });
//# sourceMappingURL=client.js.map
