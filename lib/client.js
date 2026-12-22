window.__ModuleLoader__.load({ id: "palimpsest", factory: (require) => {
var module = { exports: {} }; var exports = module.exports;
var Da=Object.create;var bt=Object.defineProperty;var Ra=Object.getOwnPropertyDescriptor;var La=Object.getOwnPropertyNames;var Pa=Object.getPrototypeOf,Ea=Object.prototype.hasOwnProperty;var Ta=(n,t)=>{for(var i in t)bt(n,i,{get:t[i],enumerable:!0})},Ht=(n,t,i,r)=>{if(t&&typeof t=="object"||typeof t=="function")for(let p of La(t))!Ea.call(n,p)&&p!==i&&bt(n,p,{get:()=>t[p],enumerable:!(r=Ra(t,p))||r.enumerable});return n};var Ba=(n,t,i)=>(i=n!=null?Da(Pa(n)):{},Ht(t||!n||!n.__esModule?bt(i,"default",{value:n,enumerable:!0}):i,n)),Fa=n=>Ht(bt({},"__esModule",{value:!0}),n);var Ao={};Ta(Ao,{apply:()=>Io,inject:()=>Mo,name:()=>Co});module.exports=Fa(Ao);var ci=require("react");var f=Ba(require("react"),1),Na=require("react-dom");function Xt(n){let t=String(n||"").startsWith("/")?String(n):`/${n}`;try{let i=typeof globalThis<"u"&&(globalThis.__PALIMPSEST_BASE_URL__||globalThis.__DSH_BASE_PATH__||globalThis.location?.__basePath)||"",r=String(i||"").trim().replace(/\/+$/,"");if(r&&r!=="/")return`${r}${t}`}catch{}return t}function Gt(n,t){if(n?.name==="AbortError")return n;let i=String(n?.message||n||"");if(n instanceof TypeError||/failed to fetch|networkerror|load failed/i.test(i)){let r=new Error(`${t}\u7F51\u7EDC\u8BF7\u6C42\u4E2D\u65AD\uFF08${i||"Failed to fetch"}\uFF09\u3002\u53EF\u80FD\u539F\u56E0\uFF1A\u8BF7\u6C42\u8017\u65F6\u8FC7\u957F\u5BFC\u81F4\u8FDE\u63A5\u65AD\u5F00\u3001\u5BBF\u4E3B\u670D\u52A1\u91CD\u542F\u3001\u4EE3\u7406\u8D85\u65F6\u6216\u63D2\u4EF6\u8DEF\u5F84\u672A\u6B63\u786E\u6302\u8F7D\u3002`);return r.code="NETWORK_FETCH_FAILED",r.cause=n,r}return n}async function F(n,t={},i={}){let r=i.signal||i.timeoutMs?new AbortController:null,p=()=>r?.abort();i.signal?.addEventListener("abort",p,{once:!0}),i.signal?.aborted&&p();let c=i.timeoutMs?setTimeout(p,i.timeoutMs):null;try{let b;try{b=await fetch(Xt("/api/palimpsest/rpc"),{method:"POST",signal:r?.signal,headers:{"Content-Type":"application/json"},credentials:"same-origin",body:JSON.stringify({method:n,params:t})})}catch(v){throw Gt(v,`\u8BF7\u6C42 ${n} \u5931\u8D25\uFF1A`)}let I=await b.text(),x=null;try{x=I?JSON.parse(I):null}catch{throw new Error(`\u8BF7\u6C42 ${n} \u5931\u8D25\uFF08HTTP ${b.status}\uFF0C\u670D\u52A1\u8FD4\u56DE\u4E86\u975E JSON \u54CD\u5E94\uFF09`)}if(!b.ok||!x?.ok){let v=new Error(x?.error||`\u8BF7\u6C42 ${n} \u5931\u8D25\uFF08HTTP ${b.status}\uFF09`);throw v.code=x?.code||"",v}return x.result}finally{clearTimeout(c),i.signal?.removeEventListener("abort",p)}}async function qt(n,{bodyId:t="",signal:i}={}){let r={"Content-Type":"application/octet-stream","X-Palimpsest-Filename":encodeURIComponent(n.name||"export.zip")};t&&(r["X-Palimpsest-Body-Id"]=t);let p;try{p=await fetch(Xt("/api/palimpsest/upload"),{method:"POST",headers:r,credentials:"same-origin",body:n,signal:i})}catch(I){throw Gt(I,"\u4E0A\u4F20\u6587\u4EF6\u5931\u8D25\uFF1A")}let c=await p.text(),b=null;try{b=c?JSON.parse(c):null}catch{throw new Error(`\u4E0A\u4F20\u6587\u4EF6\u5931\u8D25\uFF08HTTP ${p.status}\uFF0C\u670D\u52A1\u8FD4\u56DE\u4E86\u975E JSON \u54CD\u5E94\uFF09`)}if(!p.ok||!b?.ok)throw new Error(b?.error||`\u4E0A\u4F20\u6587\u4EF6\u5931\u8D25\uFF08HTTP ${p.status}\uFF09`);return b.result}var X=require("react"),aa=require("react-dom");function Ut({jobId:n,request:t,onUpdate:i,onConnectionChange:r=()=>{},onMissing:p=()=>{},intervalMs:c=800,maxRetryMs:b=5e3,schedule:I=setTimeout,unschedule:x=clearTimeout}){let v=!1,w=!1,u=null,m=null,C=0,A=!1,D=async()=>{if(v)return;if(w){A=!0;return}w=!0,m=new AbortController;let d=!1;try{let $=await t(n,m.signal);if(v)return;C=0,r({connected:!0}),i($),d=!["running","paused"].includes($.status)}catch($){if(v)return;$?.code==="IMPORT_JOB_NOT_FOUND"||/未找到对应的导入任务/.test($?.message||"")?(d=!0,p($)):(C+=1,r({connected:!1,failures:C,error:$}))}finally{if(w=!1,d&&(v=!0),!v&&!d){let $=A?0:C?Math.min(b,c*2**Math.min(C,3)):c;A=!1,u=I(D,$)}}};return u=I(D,0),{refresh(){if(!v){if(u!==null&&x(u),u=null,w){A=!0;return}D()}},stop(){v=!0,u!==null&&x(u),m?.abort()}}}var ln=require("react");var Ne=require("react/jsx-runtime"),Wa=n=>({user:"\u7528\u6237",assistant:"\u52A9\u624B",system:"\u7CFB\u7EDF",tool:"\u5DE5\u5177",legacy:"\u5386\u53F2\u6863\u6848"})[n]||"\u539F\u6587",ja=n=>({reading:"\u8BFB\u53D6\u4E2D",waiting:"\u7B49\u5F85\u5B50\u7A97\u53E3",complete:"\u5DF2\u5B8C\u6210",failed:"\u5F85\u91CD\u8BD5"})[n]||"\u53C2\u8003\u7A97\u53E3";function Vt(n,t){return`${n.segmentIndex?`\u4E3B\u7A97\u53E3 ${n.segmentIndex}/${n.totalSegments||n.segmentIndex}`:`\u53C2\u8003\u7A97\u53E3 ${t+1}`}${n.splitPath?` \xB7 \u5B50\u7A97\u53E3 ${n.splitPath}`:""} \xB7 ${Number(n.totalChars||0).toLocaleString()} \u5B57\u7B26 \xB7 ${ja(n.state)}`}function At(n){if(!n)return"";let t=new Date(n);return Number.isNaN(t.getTime())?"":t.toLocaleString("zh-CN")}function zt({job:n,onHide:t}){let[i,r]=(0,ln.useState)(!0),[p,c]=(0,ln.useState)(""),[b,I]=(0,ln.useState)({id:"",offset:0}),[x,v]=(0,ln.useState)(null),[w,u]=(0,ln.useState)(!1),[m,C]=(0,ln.useState)(""),[A,D]=(0,ln.useState)(0),d=(0,ln.useRef)(null),$=n.previewDocuments||n.currentDocuments||[],L=new Map;for(let B of $){let T=B.conversationId||B.id;L.has(T)||L.set(T,[]),L.get(T).push(B)}let y=i?n.currentDocumentId||$[0]?.id||"":p,P=b.id===y?b.offset:0,O=$.find(B=>B.id===y),Y=x?.id===y&&x.offset===P?x:null,S=Y||(i?x:null);(0,ln.useEffect)(()=>{if(C(""),!n.id||!y){u(!1);return}let B=!0,T=new AbortController;return u(!0),F("import:previewJobDocument",{jobId:n.id,documentId:y,offset:P},{signal:T.signal,timeoutMs:15e3}).then(pe=>{B&&v(pe)}).catch(pe=>{B&&C(pe.name==="AbortError"?"\u8BFB\u53D6\u539F\u6587\u8D85\u65F6\u6216\u8FDE\u63A5\u4E2D\u65AD\uFF0C\u8BF7\u91CD\u8BD5\u3002":pe.message||"\u8BFB\u53D6\u539F\u6587\u5931\u8D25")}).finally(()=>{B&&u(!1)}),()=>{B=!1,T.abort()}},[n.id,y,P,A]),(0,ln.useEffect)(()=>{d.current&&(d.current.scrollTop=0)},[Y]);let h=B=>I({id:y,offset:B}),N=!i&&y&&!O;return(0,Ne.jsxs)("aside",{className:"plm-imp-run-preview","aria-label":"\u6B63\u5728\u5206\u6790\u7684\u804A\u5929\u539F\u6587",children:[(0,Ne.jsxs)("div",{className:"plm-import-preview-heading",children:[(0,Ne.jsxs)("div",{children:[(0,Ne.jsx)("strong",{children:"\u5206\u6790\u539F\u6587"}),(0,Ne.jsxs)("div",{className:"plm-field-hint",children:[n.sourceConversationCount||L.size," \u4E2A\u4F1A\u8BDD",n.sourceWindowCount?` \xB7 ${n.sourceWindowCount} \u4E2A\u4E3B\u7A97\u53E3`:""," \xB7 \u6309\u539F\u6587\u8303\u56F4\u5206\u6BB5\u663E\u793A"]})]}),(0,Ne.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm plm-btn-subtle",onClick:t,"aria-label":"\u6536\u8D77\u5206\u6790\u539F\u6587",children:"\u6536\u8D77"})]}),(0,Ne.jsxs)("label",{className:"plm-import-preview-follow",children:[(0,Ne.jsx)("input",{type:"checkbox",checked:i,onChange:B=>{r(B.target.checked),B.target.checked||c(y),I({id:"",offset:0})}}),"\u8DDF\u968F\u5F53\u524D\u5206\u6790"]}),y&&(0,Ne.jsxs)("label",{className:"plm-field",children:[(0,Ne.jsxs)("span",{className:"plm-field-label",children:["\u539F\u6587\u7A97\u53E3",$.length>1?`\uFF08${$.length} \u4E2A\u53EF\u67E5\u770B\u5206\u6BB5\uFF09`:""]}),(0,Ne.jsxs)("select",{className:"plm-input","aria-label":"\u9009\u62E9\u5206\u6790\u539F\u6587",value:y,onChange:B=>{r(!1),c(B.target.value),I({id:"",offset:0})},children:[[...L.values()].map((B,T)=>(0,Ne.jsx)("optgroup",{label:`${B[0].title} \xB7 \u4F1A\u8BDD ${T+1}`,children:B.map((pe,Se)=>(0,Ne.jsx)("option",{value:pe.id,children:Vt(pe,Se)},pe.id))},B[0].conversationId||B[0].id)),N&&(0,Ne.jsx)("option",{value:y,children:Y?.title||"\u5DF2\u9009\u62E9\u7684\u804A\u5929\u7A97\u53E3"})]})]}),(0,Ne.jsxs)("div",{className:"plm-import-preview-content",ref:d,"aria-busy":w,tabIndex:0,"aria-label":"\u804A\u5929\u539F\u6587\u5185\u5BB9",children:[!y&&(0,Ne.jsx)("div",{className:"plm-import-preview-empty",role:"status",children:"\u5F53\u524D\u9636\u6BB5\u5C1A\u672A\u63D0\u4F9B\u539F\u6587\uFF0C\u5F00\u59CB\u8BFB\u53D6\u540E\u4F1A\u81EA\u52A8\u663E\u793A\u3002"}),w&&!S&&(0,Ne.jsx)("div",{className:"plm-import-preview-empty",role:"status",children:"\u6B63\u5728\u8BFB\u53D6\u804A\u5929\u539F\u6587\u2026"}),m&&(0,Ne.jsxs)("div",{className:"plm-import-preview-empty",role:"status",children:[(0,Ne.jsx)("p",{children:m}),(0,Ne.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>D(B=>B+1),children:"\u91CD\u8BD5\u8BFB\u53D6"})]}),S&&(0,Ne.jsxs)(Ne.Fragment,{children:[(0,Ne.jsxs)("div",{className:"plm-import-preview-meta",children:[S.title,(0,Ne.jsx)("br",{}),Vt({...S,state:O?.state},$.findIndex(B=>B.id===S.id)),(0,Ne.jsx)("br",{}),At(S.startTime),S.endTime&&S.endTime!==S.startTime?` \u2014 ${At(S.endTime)}`:"",(0,Ne.jsx)("br",{}),S.messageCount," \u6761\u6D88\u606F\u7247\u6BB5 \xB7 ",S.totalChars.toLocaleString()," \u5B57\u7B26"]}),S.sample.map((B,T)=>(0,Ne.jsxs)("article",{className:"plm-import-preview-message",children:[(0,Ne.jsxs)("div",{className:"plm-import-preview-message-meta",children:[(0,Ne.jsx)("strong",{children:Wa(B.role)}),(0,Ne.jsx)("span",{children:At(B.timestamp)}),(0,Ne.jsx)("span",{className:B.ownership==="context"?"plm-import-preview-context":"",children:B.ownership==="context"?"\u4EC5\u4F5C\u4E0A\u4E0B\u6587":"\u4E3B\u5206\u6790\u8303\u56F4"})]}),(0,Ne.jsx)("div",{className:"plm-import-preview-text",children:B.text})]},`${B.messageId}-${B.rangeStart}-${T}`)),!S.sample.length&&(0,Ne.jsx)("div",{className:"plm-import-preview-empty",children:"\u5F53\u524D\u7A97\u53E3\u6CA1\u6709\u6587\u672C\u5185\u5BB9\u3002"})]})]}),S&&(0,Ne.jsxs)("div",{className:"plm-import-preview-pagination",children:[(0,Ne.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",disabled:!Y||Y.offset===0,onClick:()=>h(Y.previousOffset),children:"\u4E0A\u4E00\u9875"}),(0,Ne.jsxs)("span",{"aria-live":"polite",children:[S.totalChars?S.offset+1:0,"\u2013",S.end," / ",S.totalChars]}),(0,Ne.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",disabled:!Y||Y.nextOffset===null,onClick:()=>h(Y.nextOffset),children:"\u4E0B\u4E00\u9875"})]})]})}var Cn=require("react"),Ie=require("react/jsx-runtime");function Oa(n){if(!n)return"\u672A\u77E5\u65F6\u95F4";let t=new Date(n);return Number.isNaN(t.getTime())?"\u672A\u77E5\u65F6\u95F4":t.toLocaleString("zh-CN")}function Ha(n){return n.stalled?"\u7591\u4F3C\u5361\u4F4F":n.status==="running"?"\u8FDB\u884C\u4E2D":n.status==="paused"?"\u5DF2\u6682\u505C":n.status==="done"?"\u5DF2\u5B8C\u6210":n.status==="cancelled"?"\u5DF2\u53D6\u6D88 \xB7 \u53EF\u7EE7\u7EED":n.status==="error"?"\u5931\u8D25 \xB7 \u53EF\u7EE7\u7EED":"\u53EF\u7EE7\u7EED"}function $t({records:n,loading:t,error:i,busyId:r,onRefresh:p,onOpen:c,onDelete:b}){let[I,x]=(0,Cn.useState)(()=>new Set),[v,w]=(0,Cn.useState)([]),[u,m]=(0,Cn.useState)(!0),C=(0,Cn.useMemo)(()=>n.filter(y=>I.has(y.id)),[n,I]),A=n.filter(y=>v.includes(y.id)),D=n.length>0&&n.slice(0,50).every(y=>I.has(y.id));(0,Cn.useEffect)(()=>{x(y=>new Set([...y].filter(P=>n.some(O=>O.id===P))))},[n]);let d=()=>{x(D?new Set:new Set(n.slice(0,50).map(y=>y.id)))},$=y=>{r||!y.length||(m(!0),w(y))},L=async()=>{if(!v.length||r)return;let y=v;w([]),await b(y,{purge:u,force:A.some(P=>["running","paused"].includes(P.status))}),x(P=>new Set([...P].filter(O=>!y.includes(O))))};return(0,Ie.jsxs)("section",{className:"plm-import-history","aria-label":"\u6700\u8FD1\u5206\u6790",children:[(0,Ie.jsxs)("div",{className:"plm-import-history-heading",children:[(0,Ie.jsxs)("div",{children:[(0,Ie.jsxs)("div",{className:"plm-imp-h2",children:["\u6700\u8FD1\u5206\u6790",n.length>0?`\uFF08${n.length}\uFF09`:""]}),(0,Ie.jsx)("div",{className:"plm-imp-meta",children:"\u7EE7\u7EED\u4E0A\u6B21\u8FDB\u5EA6\u6216\u67E5\u770B\u6210\u679C\uFF0C\u5DF2\u5B8C\u6210\u5206\u6BB5\u81EA\u52A8\u590D\u7528"})]}),(0,Ie.jsxs)("div",{className:"plm-import-history-tools",children:[n.length>0&&(0,Ie.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",disabled:!!r,onClick:d,children:D?"\u53D6\u6D88\u5168\u9009":"\u5168\u9009"}),C.length>0&&(0,Ie.jsxs)("button",{type:"button",className:"plm-btn plm-btn-sm plm-btn-danger-quiet",disabled:!!r,onClick:()=>$(C.map(y=>y.id)),children:["\u5220\u9664\u6240\u9009\uFF08",C.length,"\uFF09"]}),(0,Ie.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",disabled:t||!!r,onClick:p,children:t?"\u67E5\u627E\u4E2D\u2026":"\u5237\u65B0"})]})]}),i&&(0,Ie.jsx)("div",{className:"plm-imp-meta",style:{color:"var(--plm-danger)"},role:"status",children:i}),!t&&!i&&!n.length&&(0,Ie.jsx)("div",{className:"plm-import-history-empty",children:"\u6682\u65E0\u6700\u8FD1\u5206\u6790\u8BB0\u5F55\uFF0C\u4E0A\u4F20\u65B0\u6587\u4EF6\u540E\u4F1A\u81EA\u52A8\u51FA\u73B0\u5728\u8FD9\u91CC\u3002"}),n.length>0&&(0,Ie.jsx)("div",{className:"plm-import-history-list",role:"list","aria-label":"\u5206\u6790\u8BB0\u5F55",children:n.slice(0,50).map(y=>{let P=v.includes(y.id),O=["running","paused"].includes(y.status),Y=y.sourceWindowIds?.length||y.total||0;return(0,Ie.jsxs)("div",{className:"plm-import-history-card",role:"listitem",children:[(0,Ie.jsxs)("div",{className:"plm-import-history-main",children:[(0,Ie.jsx)("input",{"aria-label":`\u9009\u62E9${y.sourceName||"\u5206\u6790\u8BB0\u5F55"}`,type:"checkbox",checked:I.has(y.id),onChange:S=>x(h=>{let N=new Set(h);return S.target.checked?N.add(y.id):N.delete(y.id),N})}),(0,Ie.jsxs)("div",{className:"plm-import-history-info",children:[(0,Ie.jsx)("div",{className:"plm-import-history-title",title:y.sourceName||"\u804A\u5929\u8BB0\u5F55\u5206\u6790",children:y.sourceName||"\u804A\u5929\u8BB0\u5F55\u5206\u6790"}),(0,Ie.jsxs)("div",{className:"plm-import-history-sub",children:[(0,Ie.jsxs)("span",{className:"plm-import-history-status",children:[(0,Ie.jsx)("i",{className:y.status==="done"?"complete":O?"active":"idle","aria-hidden":"true"}),Ha(y)]}),(0,Ie.jsx)("span",{children:"\xB7"}),(0,Ie.jsxs)("span",{children:[y.archivedSegments||0,"/",Y," \u7A97\u53E3"]}),(0,Ie.jsx)("span",{children:"\xB7"}),(0,Ie.jsx)("span",{children:Oa(y.updatedAt||y.createdAt)})]})]})]}),(0,Ie.jsx)("div",{className:"plm-import-history-actions",children:P&&v[0]!==y.id?(0,Ie.jsx)("span",{className:"plm-imp-meta",children:"\u5C06\u4E00\u5E76\u5220\u9664"}):P?(0,Ie.jsxs)(Ie.Fragment,{children:[(0,Ie.jsxs)("label",{className:"plm-import-purge-option",children:[(0,Ie.jsx)("input",{type:"checkbox",checked:u,onChange:S=>m(S.target.checked)}),"\u6E05\u9664\u7F13\u5B58"]}),(0,Ie.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm plm-btn-danger-quiet",disabled:!!r,onClick:L,children:O?"\u53D6\u6D88\u5E76\u5220\u9664":"\u786E\u8BA4\u5220\u9664"}),(0,Ie.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>w([]),children:"\u4FDD\u7559"})]}):(0,Ie.jsxs)(Ie.Fragment,{children:[(0,Ie.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm plm-btn-primary",disabled:!!r,onClick:()=>c(y),children:r===y.id?"\u5904\u7406\u4E2D\u2026":O?"\u67E5\u770B\u8FDB\u5EA6":"\u6253\u5F00"}),(0,Ie.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm plm-btn-danger-quiet",disabled:!!r,onClick:()=>$([y.id]),"aria-label":`\u5220\u9664${y.sourceName||"\u5206\u6790\u8BB0\u5F55"}`,children:O?"\u53D6\u6D88":"\u5220\u9664"})]})})]},y.id)})})]})}var Mn=require("react");function Yt(){let n=(0,Mn.useRef)(!0),t=(0,Mn.useRef)(new Set),i=(0,Mn.useRef)(new Map);return(0,Mn.useEffect)(()=>(n.current=!0,()=>{n.current=!1;for(let r of t.current)r.abort();t.current.clear(),i.current.clear()}),[]),(0,Mn.useCallback)(async(r,p)=>{if(!n.current||i.current.has(r))return;let c=new AbortController;i.current.set(r,c),t.current.add(c);try{return await p({signal:c.signal,isCurrent:()=>n.current&&!c.signal.aborted})}finally{t.current.delete(c),i.current.get(r)===c&&i.current.delete(r)}},[])}var _t=new Set,xt=new Map,ot=new Set,yt=new Map,lt={defaultMode:"body",defaultBodyId:"default",defaultMergePolicy:"auto",bodies:[]},it="",Jt=!1;function Xa(n,t){return!n||!t?n!==t:n.mode!==t.mode||n.locked!==t.locked||n.bodyId!==t.bodyId||n.bodyName!==t.bodyName||n.lastRecall?.at!==t.lastRecall?.at||n.lastRecall?.hitsCount!==t.lastRecall?.hitsCount||n.lastRecall?.factsCount!==t.lastRecall?.factsCount}function rt(){for(let n of _t)try{n()}catch{}}function wt(n){return _t.add(n),()=>_t.delete(n)}function Dt(n,t){let i=String(n||"__default__"),r=t?!ot.has(i):ot.has(i);t?ot.add(i):ot.delete(i),r&&rt()}function Kt(n){return ot.has(String(n||"__default__"))}function kt(){return lt}function st(){return it||lt.defaultBodyId||lt.bodies[0]?.id||"default"}function _n(n){n&&(it=n,rt())}function Qt(n){return xt.get(String(n||"__default__"))||null}async function cn({signal:n}={}){let t=await F("bodies:list",{},{signal:n});return lt=t,Jt=!0,(!it||!t.bodies.some(i=>i.id===it))&&(it=t.defaultBodyId||t.bodies[0]?.id||"default"),rt(),t}async function Zt(){return Jt?lt:cn()}async function Dn(n,{signal:t}={}){let i=String(n||"__default__"),r=xt.get(i),p=await F("session:getState",{sessionId:i},{signal:t});return t?.aborted||(xt.set(i,p),Xa(r,p)&&rt()),p}function ea(n){if(!n)return()=>{};let t=String(n),i=yt.get(t);if(!i){let r=new AbortController;i={refs:0,controller:r,timer:setInterval(()=>{typeof document<"u"&&document.visibilityState==="hidden"||Dn(t,{signal:r.signal}).catch(()=>{})},4e3)},yt.set(t,i)}return i.refs+=1,()=>{let r=yt.get(t);r&&(r.refs-=1,r.refs<=0&&(clearInterval(r.timer),r.controller?.abort(),yt.delete(t)))}}async function na(n,t){let i=String(n||"__default__"),r=await F("session:setState",{sessionId:i,...t});return xt.set(i,r),rt(),r}var l=require("react/jsx-runtime");function Rt(n){if(!n)return"\u672A\u77E5\u65F6\u95F4";let t=new Date(n);if(Number.isNaN(t.getTime()))return"\u672A\u77E5\u65F6\u95F4";let i=r=>String(r).padStart(2,"0");return`${t.getFullYear()}-${i(t.getMonth()+1)}-${i(t.getDate())}`}function ta(n){return n==="deepseek-v3-zip"?"DeepSeek \u5B98\u65B9\u5BFC\u51FA v3":n==="archive-zip"?"ZIP \u5BFC\u51FA\u5305":n==="json"?"JSON \u5BFC\u51FA":n==="text"?"\u6587\u672C\u804A\u5929\u8BB0\u5F55":""}function Nt({initialBodyId:n="",onClose:t,onCompleted:i}){let[r,p]=(0,X.useState)(1),[c,b]=(0,X.useState)(()=>kt().bodies||[]),[I,x]=(0,X.useState)(()=>n||st()),[v,w]=(0,X.useState)([]),[u,m]=(0,X.useState)("~/Palimpsest-Imports"),[C,A]=(0,X.useState)("~/Palimpsest-Imports/memory-archive"),[D,d]=(0,X.useState)("~/Palimpsest-Imports/memory-archive"),[$,L]=(0,X.useState)(null),[y,P]=(0,X.useState)(!1),[O,Y]=(0,X.useState)(!1),[S,h]=(0,X.useState)(!1),[N,B]=(0,X.useState)("existing"),[T,pe]=(0,X.useState)(""),[Se,be]=(0,X.useState)(""),[de,me]=(0,X.useState)(!1),[te,ve]=(0,X.useState)(!1),[re,$e]=(0,X.useState)(!1),[E,J]=(0,X.useState)(!1),K=(0,X.useRef)(!1),z=(0,X.useRef)(0),he=(0,X.useRef)(t),Te=(0,X.useRef)(i);he.current=t,Te.current=i;let[Ce,Me]=(0,X.useState)(""),[g,H]=(0,X.useState)(""),[G,le]=(0,X.useState)(""),[ue,ce]=(0,X.useState)(""),[ye,Le]=(0,X.useState)(""),[xe,Pe]=(0,X.useState)([]),[fe,Xe]=(0,X.useState)(!1),[_,Q]=(0,X.useState)(""),[V,Fe]=(0,X.useState)(!1),[Z,se]=(0,X.useState)(!1),[q,ee]=(0,X.useState)("default"),[U,_e]=(0,X.useState)(()=>new Set),[Ae,Ge]=(0,X.useState)(""),[Be,Ee]=(0,X.useState)(null),[en,Oe]=(0,X.useState)(!1),[we,We]=(0,X.useState)({}),[Ve,Ye]=(0,X.useState)({available:!0,options:[],defaultSelection:null}),[qe,rn]=(0,X.useState)("__default__"),[s,De]=(0,X.useState)(null),[xn,ke]=(0,X.useState)(""),[mt,wn]=(0,X.useState)(""),[Jn,Kn]=(0,X.useState)(!0),[Ct,Pn]=(0,X.useState)([]),[ut,Qn]=(0,X.useState)(!1),[ft,fn]=(0,X.useState)(""),[En,sn]=(0,X.useState)(""),[tn,pn]=(0,X.useState)(""),gn=(0,X.useRef)(null),je=Yt(),mn=(0,X.useRef)(""),In=(0,X.useRef)(""),[kn,Nn]=(0,X.useState)(""),An=(0,X.useCallback)(()=>{if(s?.status==="running"||s?.status==="paused"){Nn(s.status==="paused"?"\u4EFB\u52A1\u5DF2\u6682\u505C\u3002\u5173\u95ED\u7A97\u53E3\u540E\u4ECD\u53EF\u4ECE\u6700\u8FD1\u5206\u6790\u7EE7\u7EED\u5904\u7406\u3002":"\u4EFB\u52A1\u4F1A\u5728\u540E\u53F0\u7EE7\u7EED\u8FD0\u884C\u3002");return}if(fe||S||te){Nn(fe?"\u6B63\u5728\u8BFB\u53D6\u6765\u6E90\u3002\u5173\u95ED\u7A97\u53E3\u4F1A\u505C\u6B62\u672C\u6B21\u8BFB\u53D6\u3002":"\u5F53\u524D\u64CD\u4F5C\u4ECD\u5728\u8FDB\u884C\uFF0C\u5173\u95ED\u7A97\u53E3\u4F1A\u4E2D\u6B62\u672A\u5B8C\u6210\u7684\u8BF7\u6C42\u3002");return}he.current?.()},[s?.status,fe,S,te]),nn=()=>je("history",async({signal:o,isCurrent:k})=>{Qn(!0),fn("");try{let M=await F("import:listAnalyses",{},{signal:o,timeoutMs:2e4});k()&&Pn(M.analyses||[])}catch(M){k()&&fn(M.message||"\u8BFB\u53D6\u6700\u8FD1\u5206\u6790\u5931\u8D25")}finally{k()&&Qn(!1)}});(0,X.useEffect)(()=>{nn()},[]),(0,X.useEffect)(()=>{ke("")},[r]);let gt=o=>je(`history-open:${o.id}`,async({signal:k,isCurrent:M})=>{if(!(En||te)){sn(o.id),ke(""),wn("");try{let j=await F("import:openAnalysis",{analysisId:o.id},{signal:k,timeoutMs:2e4});if(!M())return;j.bodyId&&x(j.bodyId),j.archiveDir&&d(j.archiveDir),rn(j.modelOverride?.provider&&j.modelOverride?.model?`${j.modelOverride.provider}::${j.modelOverride.model}`:"__default__"),pn(o.id),P(!0),De(j),Kn(!0),p(3),j.status==="done"&&Te.current?.(j.result)}catch(j){M()&&ke(j.message||"\u6253\u5F00\u5206\u6790\u8BB0\u5F55\u5931\u8D25")}finally{M()&&sn("")}}}),an=(o,{purge:k=!1,force:M=!1}={})=>je("history-delete",async({signal:j,isCurrent:ae})=>{if(!(!o.length||En||te)){sn(o[0]),fn("");try{if(await F("import:deleteAnalysis",{analysisIds:o,purge:k,force:M},{signal:j,timeoutMs:3e4}),!ae())return;Pn(ze=>ze.filter(R=>!o.includes(R.id))),o.includes(tn)&&(In.current="",pn(""),P(!1),De(null),p(1)),nn()}catch(ze){ae()&&fn(ze?.message||"\u5220\u9664\u5206\u6790\u8BB0\u5F55\u5931\u8D25")}finally{ae()&&sn("")}}});(0,X.useEffect)(()=>{je("initial-load",async({signal:o,isCurrent:k})=>{let[M,j,ae]=await Promise.allSettled([cn({signal:o}),F("curator:listModels",{},{signal:o}),F("import:listWorkspaces",{},{signal:o})]);if(k()){if(M.status==="fulfilled"){let ze=M.value,R=ze.bodies||[];b(R),R.length>0&&(!I||!R.some(He=>He.id===I))&&x(ze.defaultBodyId||R[0].id)}if(j.status==="fulfilled"&&Ye(j.value),ae.status==="fulfilled"){let ze=ae.value,R=ze?.workspaces||[],He=ze?.defaultImportDir||"~/Palimpsest-Imports",Qe=ze?.defaultArchiveDir||`${He}/memory-archive`;if(w(R),m(He),A(Qe),d(Qe),be(He),Y(!!ze?.canPickDirectory),Qe){let bn=await F("import:inspectArchive",{archiveDir:Qe},{signal:o}).catch(()=>null);k()&&bn?.exists&&bn?.completedSegments>0&&L(bn)}let Je=bn=>String(bn||"").trim().replace(/\/+$/,""),Ke="";try{Ke=Je(window.localStorage?.getItem("palimpsest:lastWorkspaceCwd")||"")}catch{}let It=Ke?R.find(bn=>Je(bn.path)===Ke):null,Ot=It||R.find(bn=>bn.exists!==!1)||R[0];It?.path?(B("existing"),pe(It.path)):Ke?(B("custom"),be(Ke)):Ot?.path?(B("existing"),pe(Ot.path)):(B("custom"),pe(He))}else B("custom"),pe("~/Palimpsest-Imports"),be("~/Palimpsest-Imports")}})},[]),(0,X.useEffect)(()=>{let o=k=>{k.key==="Escape"&&(k.preventDefault(),An())};return document.addEventListener("keydown",o,!0),()=>document.removeEventListener("keydown",o,!0)},[An]);let hn=s?.id||"",Tn=s?.status||"";(0,X.useEffect)(()=>{hn&&(In.current=hn)},[hn]),(0,X.useEffect)(()=>{if(!hn||!["running","paused"].includes(Tn))return;let o=Ut({jobId:hn,request:(k,M)=>F("import:getJob",{jobId:k},{signal:M,timeoutMs:15e3}),onUpdate:k=>{let M=mn.current;mn.current=k.status,De(k),(k.status!=="running"||!k.pauseRequested)&&J(!1),["running","paused"].includes(k.status)||$e(!1),k.status==="done"&&Te.current?.(k.result),["done","error","cancelled"].includes(k.status)&&["running","paused"].includes(M)&&nn()},onConnectionChange:({connected:k,error:M})=>wn(k?"":M?.message||"\u8FDE\u63A5\u6682\u65F6\u4E2D\u65AD"),onMissing:()=>{wn(""),ke("\u540E\u53F0\u4EFB\u52A1\u5DF2\u91CD\u542F\uFF0C\u5DF2\u5B58\u6863\u7684\u5206\u6790\u6210\u679C\u4ECD\u4FDD\u7559\uFF1B\u53EF\u7EE7\u7EED\u5904\u7406\u6216\u91CD\u65B0\u8BFB\u53D6\u5B58\u6863\u3002"),De(k=>k&&{...k,status:"error",error:"\u540E\u53F0\u4EFB\u52A1\u5DF2\u91CD\u542F"}),$e(!1),J(!1)}});return gn.current=o,()=>{o.stop(),gn.current===o&&(gn.current=null)}},[hn,Tn]);let Bn=()=>je("parse",async({signal:o,isCurrent:k})=>{if(!fe){ke(""),Xe(!0);try{let M=await F("import:listDshSessions",{bodyId:I||void 0},{signal:o});if(!k())return;let j=M.sessions||[];if(j.length===0){ke("\u5F53\u524D\u8F6F\u4EF6\u91CC\u8FD8\u6CA1\u6709\u53EF\u8BFB\u53D6\u7684\u5386\u53F2\u5BF9\u8BDD\uFF0C\u53EF\u4EE5\u76F4\u63A5\u4E0A\u4F20\u804A\u5929\u8BB0\u5F55\u538B\u7F29\u5305\u3002");return}H(""),P(!1),pn(""),In.current="",De(null),le("\u672C\u673A\u5DF2\u6709\u5386\u53F2\u5BF9\u8BDD"),Pe(j),_e(new Set),We({}),Ge(""),Ee(null),p(2)}catch(M){k()&&ke(M.message)}finally{k()&&Xe(!1)}}}),Fn=o=>{In.current="",P(!1),pn(""),H(o.batchId),le(o.filename),ce(o.format||""),Pe(o.conversations||[]),_e(new Set),We({}),Q(""),Fe(!1),De(null),Ge(""),Ee(null),se(!1),ee("default"),p(2)},Wn=o=>je("parse",async({signal:k,isCurrent:M})=>{if(!fe&&o){if(o.size>1024*1024*1024){ke("\u6240\u9009\u6587\u4EF6\u8D85\u8FC7 1GB \u4E0A\u9650\uFF0C\u8BF7\u68C0\u67E5\u6587\u4EF6\u540E\u91CD\u8BD5");return}ke(""),Xe(!0);try{let j=await qt(o,{bodyId:I||"",signal:k});if(!M())return;Fn(j)}catch(j){M()&&ke(j.message)}finally{M()&&Xe(!1)}}}),Zn=()=>je("parse",async({signal:o,isCurrent:k})=>{if(fe)return;let M=ye.trim();if(M){ke(""),Xe(!0);try{let j=await F("import:parseLocalPath",{bodyId:I||void 0,filePath:M},{signal:o});if(!k())return;Fn(j)}catch(j){k()&&ke(j.message)}finally{k()&&Xe(!1)}}}),et=o=>{let k=++z.current;return Ge(o.id),Oe(!0),Ee(null),ke(""),je(`preview:${k}`,async({signal:M,isCurrent:j})=>{try{let ae=await F("import:previewConversation",{batchId:g||void 0,conversationId:g?o.id:void 0,sessionId:g?void 0:o.id},{signal:M});if(!j()||k!==z.current)return;Ee(ae),ae&&o.lazy&&Pe(ze=>ze.map(R=>R.id===o.id?{...R,title:ae.title||R.title,messageCount:ae.messageCount??R.messageCount,totalChars:ae.totalChars??R.totalChars,estimatedChunks:ae.estimatedChunks??R.estimatedChunks,attachmentCount:ae.attachmentCount??R.attachmentCount,isLong:ae.isLong??R.isLong,preview:ae.preview||R.preview,lazy:!1}:R))}catch(ae){if(!j()||k!==z.current)return;ke(ae.message)}finally{j()&&k===z.current&&Oe(!1)}})},nt=(0,X.useMemo)(()=>xe.some(o=>o.pinned),[xe]),jn=(0,X.useMemo)(()=>{let o=_.trim().toLowerCase(),k=xe.filter(M=>V&&M.alreadyImported||Z&&!M.pinned?!1:o?String(M.title||"").toLowerCase().includes(o)||String(M.preview||"").toLowerCase().includes(o):!0);return q==="recent"?[...k].sort((M,j)=>String(j.updatedAt||j.createdAt).localeCompare(String(M.updatedAt||M.createdAt))):q==="messages"?[...k].sort((M,j)=>(j.messageCount||0)-(M.messageCount||0)):k},[xe,_,V,Z,q]),ht=o=>{_e(k=>{let M=new Set(k);return M.has(o)?M.delete(o):M.add(o),M})},dn=(0,X.useMemo)(()=>xe.filter(o=>U.has(o.id)),[xe,U]),On=N==="custom"?Se.trim()||u:T||v[0]?.path||u,zn=o=>({extractMemory:c.length>0,saveToDsh:!!o,bindToBody:c.length>0}),Hn=o=>we[o]||zn(!!g),Xn=(o,k)=>{We(M=>{let j=M[o]||zn(!!g);return{...M,[o]:{...j,...k}}})},Gn=o=>{We(k=>{let M={...k};for(let j of dn){let ae=M[j.id]||zn(!!g);M[j.id]=typeof o=="function"?{...ae,...o(ae)}:{...ae,...o}}return M})},Ue=(0,X.useMemo)(()=>{let o=0,k=0,M=!1,j=0,ae=0,ze=0;for(let R of dn){let He=we[R.id]||zn(!!g);He.extractMemory&&!R.archived&&c.length>0&&(o+=1,Number(R.estimatedChunks)>0&&(k+=Number(R.estimatedChunks),M=!0)),g&&He.saveToDsh&&(j+=1,He.bindToBody&&c.length>0?ze+=1:ae+=1)}return{extractCount:o,extractSegments:k,hasKnownExtractSegments:M,saveDshCount:j,statelessCount:ae,bindBodyCount:ze}},[dn,we,g,c.length]),Re=(0,X.useMemo)(()=>dn.reduce((o,k)=>o+(Number(k.estimatedChunks)>0?Number(k.estimatedChunks):0),0),[dn]),ge=o=>{s?.status==="running"||te||_e(k=>{let M=new Set(k);return M.delete(o),M.size===0&&p(2),M})},oe=s?.status==="running"||s?.status==="paused",vn=()=>{if(qe==="__default__")return null;let[o,k]=qe.split("::");return o&&k?{provider:o,model:k}:null},on=(o=!1)=>je("job-start",async({signal:k,isCurrent:M})=>{if(te||oe&&!o)return;ke(""),ve(!0),$e(!1),J(!1);let j=vn(),ae=dn.map(ze=>{let R=Hn(ze.id);return{id:ze.id,extractMemory:!!(R.extractMemory&&c.length>0),saveToDsh:!!(g&&R.saveToDsh),bindToBody:!!(R.bindToBody&&c.length>0)}});try{if(On)try{window.localStorage?.setItem("palimpsest:lastWorkspaceCwd",String(On).replace(/\/+$/,""))}catch{}let ze=await F("import:startExtract",{bodyId:I||void 0,resumeJobId:s?.id||In.current||void 0,batchId:g||void 0,conversationIds:g?[...U]:void 0,dshSessionIds:g?void 0:[...U],sessionPlans:ae,extractToMemory:Ue.extractCount>0,saveToDshSessions:Ue.saveDshCount>0,workspaceCwd:On||void 0,archiveDir:D.trim()||C,modelOverride:j},{signal:k});if(!M())return;wn(""),De(ze),ze.status==="done"&&(Te.current?.(ze.result),nn())}catch(ze){M()&&ke(ze.message)}finally{M()&&ve(!1)}}),Sn=()=>je("job-pause",async({signal:o,isCurrent:k})=>{if(!(!s?.id||s.status!=="running"||E||s.pauseRequested)){J(!0);try{let M=await F("import:pauseJob",{jobId:s.id},{signal:o});if(!k())return;De(M),["done","error","cancelled"].includes(M.status)&&nn()}catch(M){k()&&(ke(M?.message||"\u6682\u505C\u4EFB\u52A1\u5931\u8D25"),J(!1))}}}),vt=()=>je("job-resume",async({signal:o,isCurrent:k})=>{if(!(!s?.id||s.status!=="paused"||E)){J(!0);try{let M=await F("import:resumeJob",{jobId:s.id},{signal:o});if(!k())return;De(M)}catch(M){if(!k())return;ke(M?.message||"\u6062\u590D\u4EFB\u52A1\u5931\u8D25"),(M?.code==="IMPORT_JOB_LOST"||M?.code==="IMPORT_JOB_NOT_FOUND")&&De(j=>j&&{...j,status:"error",error:M.message})}finally{k()&&J(!1)}}}),$n=()=>je("job-cancel",async({signal:o,isCurrent:k})=>{if(!(!s?.id||!oe||re)){$e(!0);try{let M=await F("import:cancelJob",{jobId:s.id},{signal:o});if(!k())return;De(M),["done","error","cancelled"].includes(M.status)&&nn()}catch(M){k()&&(ke(M?.message||"\u53D6\u6D88\u4EFB\u52A1\u5931\u8D25"),$e(!1))}}}),tt=()=>je("job-retry-stalled",async({signal:o,isCurrent:k})=>{if(!(!s?.id||!s.stalled||re||te)){$e(!0),ke("");try{let M=await F("import:cancelJob",{jobId:s.id},{signal:o});if(!k())return;if(De(M),$e(!1),tn){ve(!0);let j=await F("import:continueAnalysis",{analysisId:tn,bodyId:I||void 0,modelOverride:vn()},{signal:o});if(!k())return;De(j),j.status==="done"&&nn()}else if(y){ve(!0);let j=await F("import:commitArchive",{bodyId:I||void 0,archiveDir:s.archiveDir||D||C,resumeJobId:s.id,modelOverride:vn()},{signal:o});if(!k())return;De(j),j.status==="done"&&nn()}else return await on(!0)}catch(M){k()&&ke(M?.message||"\u91CD\u8BD5\u5F53\u524D\u6B65\u9AA4\u5931\u8D25")}finally{k()&&($e(!1),ve(!1))}}}),qn=(o="")=>je("archive-inspect",async({signal:k,isCurrent:M})=>{let j=String(o||D||C).trim();if(j){ke("");try{let ae=await F("import:inspectArchive",{archiveDir:j},{signal:k});if(!M())return;L(ae),(!ae?.exists||!ae?.completedSegments)&&ke("\u8BE5\u6587\u4EF6\u5939\u4E2D\u5C1A\u672A\u627E\u5230\u5DF2\u5B58\u6863\u7684\u5206\u6BB5\u5206\u6790\u6570\u636E\uFF08segments/seg-*.json\uFF09")}catch(ae){M()&&ke(ae?.message||"\u626B\u63CF\u5B58\u6863\u76EE\u5F55\u5931\u8D25")}}}),Mt=()=>je("analysis-continue",async({signal:o,isCurrent:k})=>{if(!(!tn||te||oe)){ve(!0),ke(""),wn("");try{let M=await F("import:continueAnalysis",{analysisId:tn,bodyId:I||void 0,modelOverride:vn()},{signal:o});if(!k())return;De(M),M.status==="done"&&(Te.current?.(M.result),nn())}catch(M){k()&&ke(M.message||"\u6062\u590D\u5206\u6790\u5931\u8D25")}finally{k()&&ve(!1)}}}),at=(o="")=>je("archive-commit",async({signal:k,isCurrent:M})=>{if(tn&&y)return Mt();let j=String(o||s?.archiveDir||D||C).trim();if(!(!j||te)){ke(""),ve(!0);try{if(s?.id&&s.status==="paused"&&(await F("import:cancelJob",{jobId:s.id},{signal:k}).catch(()=>{}),!M()))return;P(!0),p(3);let ae=await F("import:commitArchive",{bodyId:I||void 0,archiveDir:j,resumeJobId:y&&s?.id||void 0,modelOverride:vn()},{signal:k});if(!M())return;wn(""),De(ae),ae.status==="done"&&(Te.current?.(ae.result),nn())}catch(ae){M()&&ke(ae?.message||"\u4ECE\u5B58\u6863\u5BFC\u5165\u8BB0\u5FC6\u5931\u8D25")}finally{M()&&ve(!1)}}}),a=(o=!1)=>je("directory-pick-archive",async({signal:k,isCurrent:M})=>{if(!(S||oe)){ke(""),h(!0);try{let j=await F("import:pickDirectory",{prompt:"\u9009\u62E9\u8BB0\u5FC6\u5206\u6790\u5B9E\u65F6\u5B58\u6863\u6587\u4EF6\u5939"},{signal:k});if(!M())return;if(j?.path){let ae=String(j.path);d(ae),o&&await qn(ae)}}catch(j){M()&&ke(j?.message||"\u65E0\u6CD5\u6253\u5F00\u7CFB\u7EDF\u6587\u4EF6\u5939\u9009\u62E9\u7A97\u53E3\uFF0C\u8BF7\u76F4\u63A5\u8F93\u5165\u6587\u4EF6\u5939\u8DEF\u5F84")}finally{M()&&h(!1)}}}),W=()=>je("directory-pick-workspace",async({signal:o,isCurrent:k})=>{if(!(S||oe)){ke(""),h(!0);try{let M=await F("import:pickDirectory",{prompt:"\u9009\u62E9\u5BFC\u5165\u5BF9\u8BDD\u7684\u76EE\u6807\u6587\u4EF6\u5939"},{signal:o});if(!k())return;if(M?.path){let j=String(M.path).trim().replace(/\/+$/,"")||"/";try{window.localStorage?.setItem("palimpsest:lastWorkspaceCwd",j)}catch{}let ae=v.find(ze=>String(ze.path||"").trim().replace(/\/+$/,"")===j);ae?(B("existing"),pe(ae.path)):(B("custom"),be(j))}}catch(M){k()&&ke(M?.message||"\u65E0\u6CD5\u6253\u5F00\u7CFB\u7EDF\u6587\u4EF6\u5939\u9009\u62E9\u7A97\u53E3\uFF0C\u8BF7\u76F4\u63A5\u8F93\u5165\u6587\u4EF6\u5939\u8DEF\u5F84")}finally{k()&&h(!1)}}}),ne=s&&Number.isFinite(s.current)&&s.total>0?Math.max(0,Math.min(s.status==="done"?100:99,Math.round(s.current/s.total*100))):0;return typeof document>"u"?null:(0,aa.createPortal)((0,l.jsx)("div",{className:"plm-modal-backdrop",onMouseDown:o=>{K.current=o.target===o.currentTarget},onClick:o=>{r===1&&K.current&&o.target===o.currentTarget&&An(),K.current=!1},children:(0,l.jsxs)("div",{className:`plm-modal plm-modal-wide plm-imp ${r===3&&s&&Jn?"plm-modal-analysis":""}`,role:"dialog","aria-modal":"true","aria-labelledby":"plm-import-modal-title",onMouseDown:o=>o.stopPropagation(),onClick:o=>o.stopPropagation(),children:[(0,l.jsxs)("div",{className:"plm-modal-head",children:[(0,l.jsxs)("div",{className:"plm-modal-head-row",children:[(0,l.jsx)("span",{className:"plm-modal-title",id:"plm-import-modal-title",children:"\u5BFC\u5165\u804A\u5929\u8BB0\u5F55"}),(0,l.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:An,children:"\u5173\u95ED"})]}),(0,l.jsx)("div",{className:"plm-steps",children:[[1,"\u9009\u62E9\u6765\u6E90"],[2,"\u6311\u9009\u5BF9\u8BDD"],[3,"\u5206\u6790\u4E0E\u5BFC\u5165"]].map(([o,k])=>(0,l.jsxs)("span",{className:`plm-step-item ${r===o?"active":r>o?"done":""}`,children:[(0,l.jsx)("span",{className:"plm-step-num",children:String(o).padStart(2,"0")}),(0,l.jsx)("span",{children:k})]},o))})]}),(0,l.jsxs)("div",{className:"plm-modal-body",style:{minHeight:420},children:[kn&&(0,l.jsxs)("div",{className:"plm-imp-close-prompt",role:"alertdialog","aria-live":"polite",children:[(0,l.jsx)("span",{children:kn}),(0,l.jsxs)("div",{children:[(0,l.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>Nn(""),children:"\u7EE7\u7EED\u7559\u5728\u7A97\u53E3"}),(0,l.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm plm-btn-primary",onClick:()=>{Nn(""),he.current?.()},children:"\u5173\u95ED\u7A97\u53E3"})]})]}),xn&&(0,l.jsxs)("div",{className:"plm-danger-box plm-imp-error",role:"alert",children:[xn,(0,l.jsx)("button",{type:"button","aria-label":"\u5173\u95ED\u9519\u8BEF\u63D0\u793A",onClick:()=>ke(""),children:"\u5173\u95ED"})]}),r===1&&(0,l.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:18,flex:1},children:[(0,l.jsxs)("label",{className:`plm-dropzone ${de?"drag-active":""}`,onDragOver:o=>{o.preventDefault(),o.stopPropagation(),fe||me(!0)},onDragLeave:o=>{o.preventDefault(),o.stopPropagation(),me(!1)},onDrop:o=>{if(o.preventDefault(),o.stopPropagation(),me(!1),fe)return;let k=o.dataTransfer?.files?.[0];k&&Wn(k)},children:[(0,l.jsx)("input",{type:"file",accept:".zip,.json,.md,.txt",disabled:fe,onChange:o=>{let k=o.target.files?.[0];o.target.value="",Wn(k)}}),(0,l.jsx)("span",{className:"plm-imp-drop-icon","aria-hidden":"true",children:(0,l.jsxs)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,l.jsx)("path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"}),(0,l.jsx)("polyline",{points:"17 8 12 3 7 8"}),(0,l.jsx)("line",{x1:"12",y1:"3",x2:"12",y2:"15"})]})}),(0,l.jsx)("div",{className:"plm-imp-drop-title",children:fe?"\u6B63\u5728\u8BFB\u53D6\u5E76\u5EFA\u7ACB\u4F1A\u8BDD\u7D22\u5F15\u2026":de?"\u677E\u5F00\u9F20\u6807\u5F00\u59CB\u8BFB\u53D6":"\u62D6\u62FD\u6216\u70B9\u51FB\u9009\u62E9\u804A\u5929\u8BB0\u5F55\u6587\u4EF6"}),(0,l.jsxs)("div",{className:"plm-imp-drop-formats",children:[(0,l.jsx)("span",{className:"plm-imp-format-chip",children:"DeepSeek .zip"}),(0,l.jsx)("span",{className:"plm-imp-format-chip",children:"ChatGPT .json"}),(0,l.jsx)("span",{className:"plm-imp-format-chip",children:"Markdown"}),(0,l.jsx)("span",{className:"plm-imp-format-chip",children:"TXT"})]}),(0,l.jsx)("div",{className:"plm-imp-drop-hint",children:"\u4EC5\u5EFA\u7ACB\u76EE\u5F55\u7D22\u5F15\uFF0C\u4E0B\u4E00\u6B65\u53EF\u9010\u6761\u9884\u89C8\u5E76\u6309\u9700\u52FE\u9009\uFF0C\u4E0D\u4F1A\u76F4\u63A5\u5168\u91CF\u5199\u5165"})]}),(0,l.jsxs)("div",{className:"plm-imp-alt-sources",children:[(0,l.jsxs)("div",{className:"plm-imp-alt-bar",children:[(0,l.jsxs)("button",{type:"button",className:"plm-imp-alt-btn",disabled:fe,onClick:Bn,children:[(0,l.jsx)("strong",{children:"\u4ECE\u672C\u673A\u5DF2\u6709\u5BF9\u8BDD\u6311\u9009"}),(0,l.jsx)("span",{children:fe?"\u6B63\u5728\u8BFB\u53D6\u2026":"\u6D4F\u89C8\u5386\u53F2\u4F1A\u8BDD\u8865\u5145\u63D0\u53D6"})]}),(0,l.jsxs)("button",{type:"button",className:`plm-imp-alt-btn ${Ce==="local"?"is-active":""}`,onClick:()=>Me(o=>o==="local"?"":"local"),children:[(0,l.jsx)("strong",{children:"\u8BFB\u53D6\u672C\u673A\u6587\u4EF6\u8DEF\u5F84"}),(0,l.jsx)("span",{children:"100MB+ \u5927\u5305\u96F6\u62F7\u8D1D\u76F4\u8BFB"})]}),c.length>0&&(0,l.jsxs)("button",{type:"button",className:`plm-imp-alt-btn ${Ce==="archive"?"is-active":""}`,onClick:()=>Me(o=>o==="archive"?"":"archive"),children:[(0,l.jsx)("strong",{children:"\u4ECE\u5B58\u6863\u6587\u4EF6\u5939\u6062\u590D"}),(0,l.jsx)("span",{children:"\u76F4\u63A5\u5F52\u5E76\u5DF2\u5206\u6790\u7684\u5206\u6BB5\u6210\u679C"})]})]}),Ce==="local"&&(0,l.jsxs)("div",{className:"plm-imp-alt-drawer",children:[(0,l.jsx)("div",{className:"plm-imp-h2",children:"\u8F93\u5165\u672C\u673A\u5BFC\u51FA\u6587\u4EF6\u8DEF\u5F84"}),(0,l.jsxs)("div",{style:{display:"flex",gap:8},children:[(0,l.jsx)("input",{className:"plm-input",style:{flex:1},placeholder:"\u4F8B\u5982 ~/Desktop/deepseek_data-2026-12-09.zip",disabled:fe,value:ye,onChange:o=>Le(o.target.value),onKeyDown:o=>{o.key==="Enter"&&ye.trim()&&!fe&&Zn()},autoFocus:!0}),(0,l.jsx)("button",{type:"button",className:"plm-btn plm-btn-primary plm-btn-sm",style:{flexShrink:0},disabled:fe||!ye.trim(),onClick:Zn,children:fe?"\u8BFB\u53D6\u4E2D\u2026":"\u8BFB\u53D6\u76EE\u5F55"})]})]}),Ce==="archive"&&c.length>0&&(0,l.jsxs)("div",{className:"plm-imp-alt-drawer",children:[(0,l.jsxs)("div",{children:[(0,l.jsx)("div",{className:"plm-imp-h2",children:"\u4ECE\u5B9E\u65F6\u5206\u6790\u5B58\u6863\u6587\u4EF6\u5939\u6062\u590D\u5BFC\u5165"}),(0,l.jsx)("div",{className:"plm-imp-meta",style:{marginTop:2},children:"\u82E5\u4E0A\u6B21\u5206\u6790\u4E2D\u9014\u6682\u505C\u6216\u9000\u51FA\uFF0C\u53EF\u76F4\u63A5\u626B\u63CF\u5B58\u6863\u5E76\u5C06\u5DF2\u5B8C\u6210\u5206\u6BB5\u4E00\u952E\u5F52\u5E76\u5199\u5165\u8BB0\u5FC6\u5E93\u3002"})]}),(0,l.jsxs)("div",{style:{display:"flex",gap:8,alignItems:"center"},children:[(0,l.jsx)("input",{className:"plm-input",style:{flex:1},placeholder:C,disabled:fe||S||te,value:D,onChange:o=>{d(o.target.value),L(null)}}),O&&(0,l.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",style:{flexShrink:0},disabled:fe||S||te,onClick:()=>a(!0),children:S?"\u7B49\u5F85\u9009\u62E9\u2026":"\u9009\u62E9\u76EE\u5F55\u2026"}),(0,l.jsx)("button",{type:"button",className:"plm-btn plm-btn-primary plm-btn-sm",style:{flexShrink:0},disabled:fe||te||!D.trim(),onClick:()=>qn(),children:"\u626B\u63CF\u5B58\u6863"})]}),$?.exists&&$.completedSegments>0&&(0,l.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:10,paddingTop:6,borderTop:"1px solid var(--plm-hairline)",flexWrap:"wrap"},children:[(0,l.jsxs)("div",{className:"plm-imp-body",children:["\u5DF2\u53D1\u73B0 ",(0,l.jsx)("strong",{children:$.completedSegments})," \u4E2A\u5DF2\u5B8C\u6210\u5206\u6BB5\uFF08",$.conversationsCount," \u6761\u5BF9\u8BDD\uFF09"]}),(0,l.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:8},children:[(0,l.jsx)("select",{className:"plm-input",style:{width:"auto",minWidth:110,padding:"4px 8px",fontSize:12},value:I,disabled:te,onChange:o=>x(o.target.value),children:c.map(o=>(0,l.jsx)("option",{value:o.id,children:o.name},o.id))}),(0,l.jsx)("button",{type:"button",className:"plm-btn plm-btn-primary plm-btn-sm",disabled:te,onClick:()=>at($.archiveDir),children:"\u76F4\u63A5\u5BFC\u5165\u8BB0\u5FC6"})]})]})]})]}),(0,l.jsx)($t,{records:Ct,loading:ut,error:ft,busyId:En||(te?"submitting":""),onRefresh:nn,onOpen:gt,onDelete:an})]}),r===2&&(0,l.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:14,flex:1,minHeight:0},children:[(0,l.jsxs)("div",{className:"plm-imp-filter-bar",children:[(0,l.jsxs)("div",{className:"plm-imp-filter-left",children:[(0,l.jsx)("input",{className:"plm-input",style:{flex:1,minWidth:180},placeholder:`\u5728\u300C${G}\u300D\u5171 ${xe.length} \u6761\u5BF9\u8BDD\u4E2D\u641C\u7D22\u2026`,value:_,onChange:o=>Q(o.target.value)}),ta(ue)&&(0,l.jsx)("span",{className:"plm-pill plm-pill-info",children:ta(ue)})]}),(0,l.jsxs)("div",{className:"plm-imp-filter-right",children:[(0,l.jsxs)("label",{className:"plm-imp-meta",style:{display:"inline-flex",alignItems:"center",gap:5,color:"var(--plm-fg-2)",whiteSpace:"nowrap",cursor:"pointer"},children:[(0,l.jsx)("input",{type:"checkbox",checked:V,onChange:o=>Fe(o.target.checked)}),"\u9690\u85CF\u5DF2\u63D0\u53D6"]}),nt&&(0,l.jsxs)("label",{className:"plm-imp-meta",style:{display:"inline-flex",alignItems:"center",gap:5,color:"var(--plm-fg-2)",whiteSpace:"nowrap",cursor:"pointer"},children:[(0,l.jsx)("input",{type:"checkbox",checked:Z,onChange:o=>se(o.target.checked)}),"\u4EC5\u770B\u7F6E\u9876"]}),(0,l.jsxs)("select",{className:"plm-select",style:{width:"auto",fontSize:12,padding:"4px 8px"},value:q,onChange:o=>ee(o.target.value),children:[(0,l.jsx)("option",{value:"default",children:"\u9ED8\u8BA4\u6392\u5E8F"}),(0,l.jsx)("option",{value:"recent",children:"\u6700\u8FD1\u66F4\u65B0"}),(0,l.jsx)("option",{value:"messages",children:"\u6D88\u606F\u6700\u591A"})]}),(0,l.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>_e(new Set(jn.map(o=>o.id))),children:"\u5168\u9009"}),(0,l.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>_e(new Set),children:"\u6E05\u7A7A"})]})]}),(0,l.jsxs)("div",{className:"plm-import-grid",children:[(0,l.jsx)("div",{className:"plm-import-list",children:jn.length===0?(0,l.jsx)("div",{style:{color:"var(--plm-fg-3)",padding:32,textAlign:"center",fontSize:13},children:"\u6CA1\u6709\u7B26\u5408\u6761\u4EF6\u7684\u5BF9\u8BDD"}):jn.map(o=>{let k=U.has(o.id);return(0,l.jsxs)("div",{className:`plm-import-row ${Ae===o.id?"active":""}`,onClick:()=>et(o),children:[(0,l.jsx)("input",{type:"checkbox",style:{marginTop:4},checked:k,onClick:M=>M.stopPropagation(),onChange:()=>ht(o.id)}),(0,l.jsxs)("div",{style:{flex:1,minWidth:0},children:[(0,l.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:6},children:[(0,l.jsx)("span",{style:{fontWeight:500,fontSize:13.2,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},children:o.title}),o.pinned&&(0,l.jsx)("span",{className:"plm-pill",children:"\u7F6E\u9876"}),o.archived&&(0,l.jsx)("span",{className:"plm-pill",children:"\u5DF2\u5F52\u6863"}),o.alreadyImported&&(0,l.jsx)("span",{className:"plm-pill",children:"\u5DF2\u63D0\u53D6"}),o.isLong&&Number(o.estimatedChunks)>0&&(0,l.jsxs)("span",{className:"plm-pill plm-pill-info",children:["\u7EA6 ",o.estimatedChunks," \u6BB5"]})]}),(0,l.jsxs)("div",{style:{fontSize:11.8,color:"var(--plm-fg-3)",marginTop:2,fontVariantNumeric:"tabular-nums"},children:[Rt(o.updatedAt||o.createdAt),Number(o.messageCount)>0?` \xB7 ${o.messageCount} \u6761\u6D88\u606F`:"",o.totalChars?` \xB7 \u7EA6 ${Math.max(1,Math.round(o.totalChars/1e3))}k \u5B57`:"",o.attachmentCount>0?` \xB7 ${o.attachmentCount} \u4E2A\u9644\u4EF6`:""]})]})]},o.id)})}),(0,l.jsx)("div",{className:"plm-imp-src-preview",children:Ae?en?(0,l.jsx)("div",{style:{color:"var(--plm-fg-3)",padding:40,textAlign:"center",fontSize:13},children:"\u52A0\u8F7D\u9884\u89C8\u4E2D\u2026"}):Be?(0,l.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:10},children:[(0,l.jsxs)("div",{style:{paddingBottom:10,borderBottom:"1px solid var(--plm-hairline)"},children:[(0,l.jsx)("div",{style:{fontWeight:600,fontSize:14},children:Be.title}),(0,l.jsxs)("div",{style:{fontSize:11.8,color:"var(--plm-fg-3)",marginTop:3},children:["\u5171 ",Be.messageCount," \u6761\u6709\u6548\u6D88\u606F \xB7 ",Rt(Be.createdAt)," \u2014 ",Rt(Be.updatedAt),Be.totalChars?` \xB7 \u7EA6 ${Math.max(1,Math.round(Be.totalChars/1e3))}k \u5B57`:"",Be.attachmentCount>0?` \xB7 ${Be.attachmentCount} \u4E2A\u9644\u4EF6`:""]})]}),(Be.sample||[]).map((o,k)=>(0,l.jsxs)("div",{className:`plm-preview-msg ${o.role}`,children:[o.role!=="system"&&(0,l.jsx)("div",{style:{fontSize:11,color:"var(--plm-fg-3)",marginBottom:3,fontWeight:500},children:o.role==="user"?"\u6211":"AI"}),(0,l.jsxs)("div",{style:{whiteSpace:"pre-wrap",fontSize:12.5,lineHeight:1.65},children:[String(o.text||"").slice(0,320),String(o.text||"").length>320?"\u2026":""]})]},k))]}):null:(0,l.jsx)("div",{style:{color:"var(--plm-fg-3)",padding:40,textAlign:"center",fontSize:12.8,lineHeight:1.75},children:"\u70B9\u51FB\u5DE6\u4FA7\u5BF9\u8BDD\u5373\u53EF\u6309\u9700\u89E3\u538B\u9884\u89C8\u5185\u5BB9"})})]}),(0,l.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",paddingTop:12,borderTop:"1px solid var(--plm-hairline)"},children:[(0,l.jsx)("button",{className:"plm-btn",onClick:()=>p(1),children:"\u2190 \u4E0A\u4E00\u6B65"}),(0,l.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:14},children:[(0,l.jsxs)("span",{style:{fontSize:12.5,color:"var(--plm-fg-2)",fontVariantNumeric:"tabular-nums"},children:["\u5DF2\u9009 ",(0,l.jsx)("strong",{children:U.size})," / ",xe.length," \u6761",U.size>0&&Re>0&&` \xB7 \u7EA6 ${Re} \u6BB5`]}),(0,l.jsx)("button",{className:"plm-btn plm-btn-primary",disabled:U.size===0,onClick:()=>{De(null),ke(""),p(3)},children:"\u4E0B\u4E00\u6B65"})]})]})]}),r===3&&(0,l.jsxs)("div",{className:"plm-import-analysis-layout",children:[(0,l.jsxs)("div",{className:"plm-import-analysis-main",style:{display:"flex",flexDirection:"column",gap:14,flex:1,minHeight:0},children:[(0,l.jsxs)("details",{className:"plm-import-configuration",open:!s,children:[(0,l.jsx)("summary",{hidden:!s,children:"\u5904\u7406\u914D\u7F6E\u4E0E\u6240\u9009\u8BB0\u5F55"}),(0,l.jsxs)("div",{className:"plm-import-configuration-content",children:[!y&&(0,l.jsxs)("div",{className:"plm-surface-block",style:{display:"flex",flexDirection:"column",gap:10},children:[(0,l.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:10,flexWrap:"wrap"},children:[(0,l.jsxs)("div",{children:[(0,l.jsxs)("div",{style:{fontSize:13.8,fontWeight:600},children:["\u9010\u6761\u5206\u914D\u5904\u7406\u65B9\u5F0F\uFF08\u5171 ",dn.length," \u6761\uFF09"]}),(0,l.jsxs)("div",{style:{fontSize:12,color:"var(--plm-fg-3)",marginTop:2,fontVariantNumeric:"tabular-nums"},children:["\u63D0\u53D6\u8BB0\u5FC6 ",Ue.extractCount," \u6761",Ue.extractCount>0&&Ue.hasKnownExtractSegments?`\uFF08\u7EA6 ${Ue.extractSegments} \u6BB5\uFF09`:"",g?` \xB7 \u5BFC\u5165\u5DE6\u4FA7\u5BF9\u8BDD ${Ue.saveDshCount} \u6761`:"",Ue.statelessCount>0?` \xB7 \u5176\u4E2D\u72EC\u7ACB\u65E0\u8BB0\u5FC6 ${Ue.statelessCount} \u6761`:""]})]}),(0,l.jsxs)("div",{style:{display:"flex",gap:6,flexWrap:"wrap"},children:[c.length>0&&(0,l.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",disabled:oe,onClick:()=>Gn({extractMemory:!0,bindToBody:!0}),children:"\u5168\u90E8\u63D0\u53D6\u8BB0\u5FC6"}),g&&(0,l.jsxs)(l.Fragment,{children:[(0,l.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",disabled:oe,onClick:()=>Gn({extractMemory:!1,saveToDsh:!0,bindToBody:!1}),children:"\u5168\u90E8\u4EC5\u5BFC\u5165\uFF08\u4E0D\u63D0\u53D6 \xB7 \u72EC\u7ACB\u65E0\u8BB0\u5FC6\uFF09"}),(0,l.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",disabled:oe,onClick:()=>Gn({saveToDsh:!0,bindToBody:!1}),children:"\u5168\u90E8\u72EC\u7ACB\u4E8E\u8BB0\u5FC6\u4F53"})]})]})]}),(0,l.jsx)("div",{className:"plm-plan-list",children:dn.map(o=>{let k=Hn(o.id),M=oe||te;return(0,l.jsxs)("div",{className:"plm-plan-row",children:[(0,l.jsxs)("div",{style:{minWidth:0,flex:1},children:[(0,l.jsx)("div",{style:{fontSize:12.8,fontWeight:500,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},children:o.title}),(Number(o.messageCount)>0||Number(o.estimatedChunks)>0||o.archived)&&(0,l.jsx)("div",{style:{fontSize:11.4,color:"var(--plm-fg-3)",fontVariantNumeric:"tabular-nums"},children:[Number(o.messageCount)>0?`${o.messageCount} \u6761\u6D88\u606F`:"",Number(o.estimatedChunks)>0?`\u7EA6 ${o.estimatedChunks} \u6BB5`:"",o.archived?"\u5DF2\u5F52\u6863\uFF08\u4E0D\u53C2\u4E0E\u63D0\u53D6\uFF09":""].filter(Boolean).join(" \xB7 ")})]}),(0,l.jsxs)("div",{className:"plm-plan-toggles",children:[(0,l.jsxs)("label",{className:"plm-plan-toggle",title:o.archived?"\u5DF2\u5F52\u6863\u4F1A\u8BDD\u4E0D\u53C2\u4E0E\u8BB0\u5FC6\u5206\u6790\u63D0\u53D6":"\u5173\u95ED\u5219\u4E0D\u8C03\u7528\u6574\u7406 AI \u5206\u6790\u63D0\u53D6\u8BB0\u5FC6",children:[(0,l.jsx)("input",{type:"checkbox",checked:!!(k.extractMemory&&!o.archived&&c.length>0),disabled:M||c.length===0||!!o.archived,onChange:j=>Xn(o.id,{extractMemory:j.target.checked})}),(0,l.jsx)("span",{children:"\u63D0\u53D6\u8BB0\u5FC6"})]}),g&&(0,l.jsxs)("label",{className:"plm-plan-toggle",title:"\u5199\u5165\u5DE6\u4FA7\u5DE5\u4F5C\u533A\u5386\u53F2\u5BF9\u8BDD\u5217\u8868",children:[(0,l.jsx)("input",{type:"checkbox",checked:!!k.saveToDsh,disabled:M,onChange:j=>Xn(o.id,{saveToDsh:j.target.checked})}),(0,l.jsx)("span",{children:"\u5BFC\u5165\u5DE6\u4FA7\u5BF9\u8BDD"})]}),g&&k.saveToDsh&&(0,l.jsxs)("label",{className:"plm-plan-toggle",title:"\u52FE\u9009\u540E\u8BE5\u5DE6\u4FA7\u4F1A\u8BDD\u5C06\u5904\u4E8E\u65E0\u8BB0\u5FC6\u5DE5\u4F5C\u6A21\u5F0F\uFF0C\u5B8C\u5168\u72EC\u7ACB\u4E8E\u4EFB\u4F55\u8BB0\u5FC6\u4F53",children:[(0,l.jsx)("input",{type:"checkbox",checked:!k.bindToBody||c.length===0,disabled:M||c.length===0,onChange:j=>Xn(o.id,{bindToBody:!j.target.checked})}),(0,l.jsx)("span",{children:"\u72EC\u7ACB\u4E8E\u8BB0\u5FC6\u4F53"})]}),(0,l.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",style:{padding:"2px 6px",minWidth:0,lineHeight:1.2},title:"\u4ECE\u672C\u6B21\u5BFC\u5165\u5217\u8868\u79FB\u9664",disabled:M,onClick:()=>ge(o.id),children:"\xD7"})]})]},o.id)})})]}),(Ue.extractCount>0||Ue.bindBodyCount>0||y)&&c.length>0&&(0,l.jsxs)("div",{className:"plm-surface-block",style:{display:"flex",flexDirection:"column",gap:10},children:[(0,l.jsxs)("div",{style:{display:"grid",gridTemplateColumns:Ue.extractCount>0||y?"1fr 1fr":"1fr",gap:14},children:[(0,l.jsxs)("label",{className:"plm-field",children:[(0,l.jsx)("span",{className:"plm-field-label",children:"\u76EE\u6807\u8BB0\u5FC6 AI"}),(0,l.jsx)("select",{className:"plm-select",style:{background:"var(--plm-elevated)"},disabled:oe||te,value:I,onChange:o=>x(o.target.value),children:c.map(o=>(0,l.jsxs)("option",{value:o.id,children:[o.name,o.isDefault?"\uFF08\u9ED8\u8BA4\uFF09":""]},o.id))})]}),(Ue.extractCount>0||y)&&(0,l.jsxs)("label",{className:"plm-field",children:[(0,l.jsx)("span",{className:"plm-field-label",children:"\u6574\u7406\u6A21\u578B\uFF08\u65E0\u8BB0\u5FC6\uFF09"}),(0,l.jsxs)("select",{className:"plm-select",style:{background:"var(--plm-elevated)"},disabled:oe||te,value:qe,onChange:o=>rn(o.target.value),children:[(0,l.jsx)("option",{value:"__default__",children:Ve.defaultSelection?`\u9ED8\u8BA4\uFF08${Ve.defaultSelection.model}\uFF09`:"\u5F53\u524D\u9ED8\u8BA4\u6A21\u578B"}),qe!=="__default__"&&!(Ve.options||[]).some(o=>`${o.provider}::${o.model}`===qe)&&(0,l.jsx)("option",{value:qe,children:"\u4E0A\u6B21\u4F7F\u7528\u7684\u6A21\u578B\uFF08\u5F53\u524D\u672A\u5217\u51FA\uFF09"}),(Ve.options||[]).filter(o=>!o.isDefault||`${o.provider}::${o.model}`===qe).map(o=>(0,l.jsx)("option",{value:`${o.provider}::${o.model}`,children:o.label},`${o.provider}::${o.model}`))]})]})]}),Ue.extractCount>0&&Ve.available===!1&&(0,l.jsx)("div",{style:{fontSize:12,color:"var(--plm-danger)"},children:"\u5F53\u524D\u672A\u68C0\u6D4B\u5230\u53EF\u7528\u6574\u7406\u6A21\u578B\uFF0C\u8BF7\u5148\u5728 DeepSeek Harness \u8BBE\u7F6E\u4E2D\u914D\u7F6E\u6A21\u578B\uFF0C\u6216\u53D6\u6D88\u300C\u63D0\u53D6\u8BB0\u5FC6\u300D\u4EC5\u5BFC\u5165\u4E3A\u5DE6\u4FA7\u5BF9\u8BDD\u3002"}),(Ue.extractCount>0||y)&&(0,l.jsxs)("div",{className:"plm-field",style:{paddingTop:4},children:[(0,l.jsx)("span",{className:"plm-field-label",children:"\u5B9E\u65F6\u5206\u6790\u5B58\u6863\u6587\u4EF6\u5939\uFF08\u6BCF\u5B8C\u6210 1 \u6BB5\u5373\u843D\u76D8\uFF0C\u9632\u5931\u8D25\u4E22\u5931 \xB7 \u4E0B\u6B21\u81EA\u52A8\u7EED\u4F20\uFF09"}),(0,l.jsxs)("div",{style:{display:"flex",gap:8,alignItems:"center"},children:[(0,l.jsx)("input",{className:"plm-input",style:{flex:1,background:"var(--plm-elevated)"},disabled:oe||S||te,placeholder:C,value:D,onChange:o=>d(o.target.value)}),O&&(0,l.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",style:{flexShrink:0},disabled:oe||S||te,onClick:()=>a(!1),children:S?"\u7B49\u5F85\u9009\u62E9\u2026":"\u9009\u62E9\u6587\u4EF6\u5939\u2026"})]}),(0,l.jsxs)("div",{className:"plm-field-hint",children:["\u5206\u6790\u8FC7\u7A0B\u4F1A\u5B9E\u65F6\u5728\u8BE5\u76EE\u5F55\u751F\u6210\u53EF\u8BFB\u8BB0\u5F55 ",(0,l.jsx)("code",{children:"live-analysis.md"})," \u4E0E\u5206\u6BB5\u6570\u636E ",(0,l.jsx)("code",{children:"segments/"}),"\uFF1B\u968F\u65F6\u53EF\u6682\u505C\u3001\u7EE7\u7EED\u6216\u76F4\u63A5\u5BFC\u5165\u5DF2\u5B8C\u6210\u7684\u8FDB\u5EA6\u3002"]})]})]}),g&&Ue.saveDshCount>0&&(0,l.jsxs)("div",{className:"plm-surface-block",style:{display:"flex",flexDirection:"column",gap:10},children:[(0,l.jsxs)("div",{className:"plm-field",children:[(0,l.jsx)("span",{className:"plm-field-label",children:"\u5DE6\u4FA7\u5386\u53F2\u5BF9\u8BDD\u4FDD\u5B58\u5230\u7684\u6587\u4EF6\u5939\uFF08\u5DE5\u4F5C\u533A\uFF09"}),(0,l.jsxs)("div",{style:{display:"flex",gap:8,alignItems:"center"},children:[(0,l.jsxs)("select",{className:"plm-select",style:{flex:1,background:"var(--plm-elevated)"},disabled:s?.status==="running"||S,value:N==="custom"?"__custom__":T,onChange:o=>{if(o.target.value==="__custom__")B("custom");else{B("existing"),pe(o.target.value);try{window.localStorage?.setItem("palimpsest:lastWorkspaceCwd",String(o.target.value).replace(/\/+$/,""))}catch{}}},children:[v.map(o=>(0,l.jsxs)("option",{value:o.path,children:[o.title," (",o.path,")",o.exists===!1?" [\u6587\u4EF6\u5939\u5DF2\u79FB\u52A8\uFF0C\u5C06\u81EA\u52A8\u91CD\u5EFA]":""]},o.id||o.path)),(0,l.jsx)("option",{value:"__custom__",children:"+ \u81EA\u5B9A\u4E49\u6587\u4EF6\u5939\u8DEF\u5F84\uFF08\u4E0D\u5B58\u5728\u65F6\u81EA\u52A8\u521B\u5EFA\u5E76\u6CE8\u518C\u5DE5\u4F5C\u533A\uFF09"})]}),O&&(0,l.jsx)("button",{type:"button",className:"plm-btn plm-btn-subtle",style:{flexShrink:0,background:"var(--plm-elevated)"},disabled:s?.status==="running"||S,onClick:W,children:S?"\u7B49\u5F85\u9009\u62E9\u2026":"\u9009\u62E9\u6587\u4EF6\u5939\u2026"})]})]}),N==="custom"&&(0,l.jsxs)("div",{className:"plm-field",children:[(0,l.jsx)("span",{className:"plm-field-label",children:"\u81EA\u5B9A\u4E49\u76EE\u6807\u6587\u4EF6\u5939\u8DEF\u5F84"}),(0,l.jsxs)("div",{style:{display:"flex",gap:8,alignItems:"center"},children:[(0,l.jsx)("input",{className:"plm-input",style:{flex:1,background:"var(--plm-elevated)"},disabled:s?.status==="running"||S,placeholder:u,value:Se,onChange:o=>be(o.target.value)}),O&&(0,l.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",style:{flexShrink:0},disabled:s?.status==="running"||S,onClick:W,children:"\u6D4F\u89C8\u2026"})]})]}),(0,l.jsx)("div",{className:"plm-field-hint",children:"\u76EE\u6807\u6587\u4EF6\u5939\u4E0D\u5B58\u5728\u65F6\u4F1A\u81EA\u52A8\u521B\u5EFA\uFF0C\u5E76\u81EA\u52A8\u6CE8\u518C\u4E3A\u5DE6\u4FA7\u5DE5\u4F5C\u533A\u4EE5\u4FBF\u7ACB\u5373\u67E5\u770B\u5BFC\u5165\u7684\u5386\u53F2\u5BF9\u8BDD\u3002"})]})]})]}),s&&(0,l.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:10,paddingTop:4},children:[(0,l.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"baseline",fontSize:13},children:[(0,l.jsx)("span",{style:{fontWeight:600},children:s.status==="running"?s.stalled?"\u7591\u4F3C\u5361\u4F4F":s.pauseRequested?"\u6B63\u5728\u5B8C\u6210\u5F53\u524D\u6B65\u9AA4\u540E\u6682\u505C\u2026":"\u6B63\u5728\u5904\u7406":s.status==="paused"?"\u5DF2\u6682\u505C\uFF08\u6210\u679C\u5DF2\u5B9E\u65F6\u5B58\u6863\uFF09":s.status==="done"?"\u5904\u7406\u5B8C\u6210":s.status==="cancelled"?"\u5DF2\u53D6\u6D88":"\u5904\u7406\u4E2D\u65AD"}),(0,l.jsxs)("span",{style:{fontSize:12,color:"var(--plm-fg-3)",fontVariantNumeric:"tabular-nums"},children:[s.archivedSegments>0?`\u5DF2\u5B9E\u65F6\u5B58\u6863 ${s.archivedSegments} \u6BB5 \xB7 `:"",ne,"%"]})]}),(0,l.jsx)("progress",{className:"plm-imp-progress",max:"100",value:ne,"aria-label":"\u5BFC\u5165\u4EFB\u52A1\u8FDB\u5EA6"}),(0,l.jsx)("div",{style:{fontSize:12.5,color:s.status==="error"?"var(--plm-danger)":"var(--plm-fg-2)"},children:s.message}),s.status==="error"&&s.failureDetails&&(0,l.jsxs)("div",{className:"plm-import-phase-count",role:"note",children:[s.failureDetails.code&&(0,l.jsxs)("span",{children:["\u8BCA\u65AD\u7801 ",s.failureDetails.code]}),s.failureDetails.stage&&(0,l.jsxs)("span",{children:["\u9636\u6BB5 ",s.failureDetails.stage]}),s.failureDetails.failedWindowCount>0&&(0,l.jsxs)("span",{children:["\u5F85\u91CD\u8BD5\u7A97\u53E3 ",s.failureDetails.failedWindowCount]}),s.failureDetails.extraction&&(0,l.jsxs)("span",{children:["\u7A97\u53E3 ",s.failureDetails.extraction.segmentIndex,"/",s.failureDetails.extraction.totalSegments,s.failureDetails.extraction.splitPath?` \xB7 \u5B50\u7A97\u53E3 ${s.failureDetails.extraction.splitPath}`:""," \xB7 ","\u6A21\u578B\u8BF7\u6C42 ",s.failureDetails.extraction.requests,"/",s.failureDetails.extraction.maxRequests," \xB7 ","\u5DF2\u8BFB ",Number(s.failureDetails.extraction.completedChars).toLocaleString(),"/",Number(s.failureDetails.extraction.totalChars).toLocaleString()," \u5B57\u7B26"]}),s.failureDetails.audit&&(0,l.jsxs)("span",{children:["\u8BC1\u636E\u6838\u5BF9 ",s.failureDetails.audit.completedPages," \u9875 \xB7 \u8BF7\u6C42 ",s.failureDetails.audit.requests,"/",s.failureDetails.audit.maxRequests,s.failureDetails.audit.splitPath?` \xB7 \u5206\u9875 ${s.failureDetails.audit.splitPath}`:""]}),s.failureDetails.identity&&(0,l.jsxs)("span",{children:["\u8EAB\u4EFD\u5F52\u5E76 ",s.failureDetails.identity.uniqueMentions," \u4E2A\u63D0\u53CA \xB7 \u5019\u9009 ",s.failureDetails.identity.candidatePairs," \u5BF9 \xB7 \u8BF7\u6C42 ",s.failureDetails.identity.modelRequests," \u6B21"]})]}),Number.isFinite(s.phaseTotal)&&s.phaseTotal>0&&(0,l.jsxs)("div",{className:"plm-import-phase-count",children:["\u672C\u9636\u6BB5 ",s.phaseCurrent||0," / ",s.phaseTotal]}),s.status==="running"&&s.extraction&&(0,l.jsxs)("div",{className:"plm-import-phase-count",role:"status",children:["\u4E3B\u7A97\u53E3 ",s.extraction.segmentIndex||1,"/",s.extraction.totalSegments||1,s.extraction.splitPath?` \xB7 \u5B50\u7A97\u53E3 ${s.extraction.splitPath}`:""," \xB7 \u5DF2\u5B8C\u6210 ",Number(s.extraction.completedChars||0).toLocaleString(),"/",Number(s.extraction.totalChars||0).toLocaleString()," \u4E2A\u539F\u6587\u5B57\u7B26 \xB7 \u6A21\u578B\u8BF7\u6C42 ",s.extraction.requests,"/",s.extraction.maxRequests,s.extraction.reason?` \xB7 ${s.extraction.reason}`:""]}),s.windowReview&&(0,l.jsxs)("div",{className:"plm-import-phase-count",role:"status",children:["\u7A97\u53E3\u521D\u5BA1 \xB7 \u5DF2\u5206\u7C7B ",s.windowReview.classifiedEntities," \u4E2A\u5BF9\u8C61 \xB7 \u5171\u4EAB\u5019\u9009 ",s.windowReview.sharedCandidates," \u4E2A"]}),s.documentReview&&(0,l.jsxs)("div",{className:"plm-import-phase-count",role:"status",children:["\u6587\u6863\u7EC8\u5BA1 \xB7 \u6587\u6863 ",s.documentReview.checkedDocuments," \u4EFD \xB7 \u94FE\u63A5 ",s.documentReview.checkedLinks," \u6761 \xB7 \u5DF2\u4FEE\u590D ",s.documentReview.repairedLinks," \u5904"]}),s.identity?.grounding&&(0,l.jsxs)("div",{className:"plm-import-phase-count",role:"status",children:["\u539F\u6587\u5B9A\u4F4D ",s.identity.grounding.sourceWindows," \u4E2A\u7A97\u53E3 \xB7 \u8BF7\u6C42 ",s.identity.grounding.requests," \u6B21 \xB7 \u8865\u56DE ",s.identity.grounding.repairedObservations," \u6761\u4F9D\u636E"]}),s.identity&&Number.isFinite(s.identity.uniqueMentions)&&(0,l.jsxs)("div",{className:"plm-import-phase-count",role:"status",children:["\u63D0\u53CA ",s.identity.uniqueMentions??s.identity.originalObservations??"\u2014"," \xB7 \u8BC1\u636E\u5019\u9009 ",s.identity.candidatePairs||0," \xB7 \u5F85\u8865\u539F\u6587 ",s.identity.pendingSources||0," \xB7 \u5DF2\u590D\u7528 ",s.identity.cachedPairs||0," \xB7 \u6A21\u578B\u8BF7\u6C42 ",s.identity.modelRequests||0,s.identity.directoryBatches>0?` \xB7 \u5168\u5C40\u8865\u6F0F ${s.identity.directoryBatches} \u6279`:""]}),s.status==="running"&&s.audit&&(0,l.jsxs)("div",{className:"plm-import-phase-count",role:"status",children:[s.audit.reason||"\u6B63\u5728\u6838\u5BF9\u8BC1\u636E\u9875",s.audit.splitPath?` \xB7 \u8865\u5145\u5206\u9875 ${s.audit.splitPath}`:""," \xB7 \u5DF2\u5B8C\u6210 ",s.audit.completedPages," \u9875 \xB7 \u6A21\u578B\u8BF7\u6C42 ",s.audit.requests,"/",s.audit.maxRequests]}),s.status==="running"&&s.activity?.startedAt&&(0,l.jsxs)("div",{className:"plm-import-phase-count",children:["\u5F53\u524D\u6A21\u578B\u8BF7\u6C42\u5DF2\u8FDB\u884C ",Math.max(0,Math.floor((Date.now()-s.activity.startedAt)/1e3))," \u79D2 \xB7 \u5DF2\u63A5\u6536 ",Number(s.activity.receivedChars||0).toLocaleString()," \u5B57\u7B26"]}),mt&&(0,l.jsxs)("div",{className:"plm-import-connection",role:"status",children:[(0,l.jsx)("span",{children:"\u8FDE\u63A5\u6682\u65F6\u4E2D\u65AD\uFF0C\u6B63\u5728\u91CD\u65B0\u83B7\u53D6\u540C\u4E00\u4EFB\u52A1\u7684\u8FDB\u5EA6\u3002\u5DF2\u5B8C\u6210\u6210\u679C\u4FDD\u7559\u3002"}),(0,l.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>gn.current?.refresh(),children:"\u91CD\u65B0\u8FDE\u63A5"})]}),!Jn&&(0,l.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm plm-btn-subtle","aria-expanded":"false",onClick:()=>Kn(!0),children:"\u663E\u793A\u5206\u6790\u539F\u6587"}),s.archiveDir&&(0,l.jsxs)("div",{style:{fontSize:11.5,color:"var(--plm-fg-3)",wordBreak:"break-all"},children:["\u5B9E\u65F6\u5B58\u6863\u76EE\u5F55\uFF1A",s.archiveDir]}),(s.status==="paused"||s.status==="error"||s.status==="cancelled")&&s.archivedSegments>0&&c.length>0&&(0,l.jsx)("div",{style:{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap",paddingTop:2},children:(0,l.jsxs)("button",{type:"button",className:"plm-btn plm-btn-sm plm-btn-subtle",disabled:te,onClick:()=>at(s.archiveDir),children:["\u76F4\u63A5\u5C06\u5DF2\u5B58\u6863\u7684 ",s.archivedSegments," \u6BB5\u6210\u679C\u5BFC\u5165\u8BB0\u5FC6"]})}),s.status==="done"&&s.result&&(0,l.jsxs)("div",{style:{paddingTop:10,borderTop:"1px solid var(--plm-hairline)",display:"flex",flexDirection:"column",gap:6},children:[(0,l.jsx)("div",{style:{fontSize:13.5,lineHeight:1.65},children:s.result.summary}),(0,l.jsxs)("div",{style:{fontSize:12,color:"var(--plm-fg-3)",display:"flex",gap:16,flexWrap:"wrap",fontVariantNumeric:"tabular-nums"},children:[s.result.importedDshCount>0&&(0,l.jsxs)("span",{children:["\u5DF2\u5BFC\u5165\u5DE6\u4FA7\u5BF9\u8BDD ",s.result.importedDshCount," \u6761",s.result.importedStatelessCount>0?`\uFF08\u72EC\u7ACB\u65E0\u8BB0\u5FC6 ${s.result.importedStatelessCount} \u6761\uFF09`:""]}),s.result.reusedDshCount>0&&(0,l.jsxs)("span",{children:["\u5DF2\u590D\u7528\u5DE6\u4FA7\u5BF9\u8BDD ",s.result.reusedDshCount," \u6761"]}),s.result.targetWorkspaceCwd&&(0,l.jsxs)("span",{children:["\u76EE\u6807\u6587\u4EF6\u5939\uFF1A",s.result.targetWorkspaceCwd]}),s.result.episodesWritten>0&&(0,l.jsxs)("span",{children:["\u5BA2\u89C2\u60C5\u666F ",s.result.episodesWritten," \u6761"]}),s.result.timelineUpdated&&(0,l.jsx)("span",{children:"\u5DF2\u66F4\u65B0\u5B8C\u6574\u65F6\u95F4\u8F74"}),s.result.classifiedFilesWritten>0&&(0,l.jsxs)("span",{children:["\u5206\u7C7B\u68C0\u7D22\u6863 ",s.result.classifiedFilesWritten," \u7BC7"]}),s.result.writtenFiles?.length>0&&(0,l.jsxs)("span",{children:["\u66F4\u65B0\u8BB0\u5FC6 ",s.result.writtenFiles.length," \u7BC7"]}),s.result.factsWritten>0&&(0,l.jsxs)("span",{children:["\u6574\u5408\u4E8B\u5B9E ",s.result.factsWritten," \u6761"]}),s.result.openLoopsWritten>0&&(0,l.jsxs)("span",{children:["\u672A\u5B8C\u6302\u5FF5 ",s.result.openLoopsWritten," \u6761"]}),s.result.momentsExtracted>0&&(0,l.jsxs)("span",{children:["\u76F8\u5904\u9ED8\u5951 ",s.result.momentsExtracted," \u6761"]}),s.result.initialPersonaWritten&&(0,l.jsx)("span",{children:"\u5DF2\u521D\u59CB\u5316\u521D\u671F\u6027\u683C"}),s.result.archivedSnapshots?.length>0&&(0,l.jsxs)("span",{children:["\u65E7\u6838\u5FC3/\u4EBA\u8BBE\u5F52\u6863 ",s.result.archivedSnapshots.length," \u4EFD"]}),s.result.resumedSegments>0&&(0,l.jsxs)("span",{children:["\u65AD\u70B9\u7EED\u4F20 ",s.result.resumedSegments," \u6BB5"]}),s.result.concurrencyUsed>1&&(0,l.jsxs)("span",{children:["\u9759\u9ED8\u5E76\u53D1 \xD7",s.result.concurrencyUsed]}),s.result.auditedWindows>0&&(0,l.jsxs)("span",{children:["\u539F\u6587\u6838\u5BF9 ",s.result.auditedWindows," \u7A97\u53E3"]}),s.result.documentReview&&(0,l.jsxs)("span",{children:["\u7EC8\u5BA1 ",s.result.documentReview.checkedDocuments," \u4EFD\u6587\u6863 \xB7 \u4FEE\u590D ",s.result.documentReview.repairedLinks," \u5904\u94FE\u63A5"]}),s.result.identityStats&&(0,l.jsxs)("span",{children:["\u8EAB\u4EFD\u6838\u5BF9 ",s.result.identityStats.modelRequests," \u6B21 \xB7 \u590D\u7528 ",s.result.identityStats.cachedPairs," \u5BF9"]}),s.result.unresolvedCount>0&&(0,l.jsxs)("span",{children:["\u5F85\u786E\u8BA4 ",s.result.unresolvedCount," \u9879"]}),s.result.legacyWindows>0&&(0,l.jsxs)("span",{children:["\u65E7\u5B58\u6863\u7F3A\u5C11\u539F\u6587 ",s.result.legacyWindows," \u7A97\u53E3"]}),s.result.skippedSegments>0&&(0,l.jsxs)("span",{children:["\u8DF3\u8FC7\u5F02\u5E38\u5206\u6BB5 ",s.result.skippedSegments," \u6BB5"]}),s.result.unattachedCount>0&&(0,l.jsxs)("span",{style:{color:"var(--plm-danger)"},children:[s.result.unattachedCount," \u6761\u672A\u80FD\u6302\u8F7D\u5230\u5DE5\u4F5C\u533A\uFF08\u8BF7\u68C0\u67E5\u76EE\u5F55\u6743\u9650\uFF09"]})]})]})]}),(0,l.jsxs)("div",{style:{marginTop:"auto",display:"flex",justifyContent:"space-between",alignItems:"center",paddingTop:14,borderTop:"1px solid var(--plm-hairline)"},children:[(0,l.jsx)("button",{className:"plm-btn",disabled:oe||te,onClick:()=>{y?(P(!1),pn(""),De(null),p(1)):p(2)},children:y?"\u2190 \u8FD4\u56DE\u7B2C\u4E00\u6B65":"\u2190 \u8FD4\u56DE\u4FEE\u6539"}),(0,l.jsxs)("div",{style:{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"},children:[s?.status==="running"&&(0,l.jsx)("button",{type:"button",className:"plm-btn",disabled:E||s.pauseRequested||re,onClick:Sn,children:s.pauseRequested||E?"\u7B49\u5F85\u5F53\u524D\u6B65\u9AA4\u5B8C\u6210\u2026":"\u6682\u505C\u5206\u6790"}),s?.status==="paused"&&(0,l.jsx)("button",{type:"button",className:"plm-btn plm-btn-primary",disabled:E||re,onClick:vt,children:E?"\u6B63\u5728\u6062\u590D\u2026":"\u7EE7\u7EED\u5206\u6790"}),oe&&(0,l.jsx)("button",{type:"button",className:"plm-btn",disabled:re,onClick:s.stalled?tt:$n,children:re?"\u6B63\u5728\u53D6\u6D88\u2026":s.stalled?"\u53D6\u6D88\u5E76\u91CD\u8BD5\u5F53\u524D\u6B65\u9AA4":"\u53D6\u6D88\u4EFB\u52A1"}),s?.status==="done"?(0,l.jsx)("button",{className:"plm-btn plm-btn-primary",onClick:t,children:"\u5B8C\u6210"}):s?.status==="paused"?null:y?(0,l.jsx)("button",{type:"button",className:"plm-btn plm-btn-primary",disabled:oe||te||S,onClick:()=>at(s?.archiveDir||D),children:oe||te?"\u6B63\u5728\u5904\u7406\u2026":"\u7EE7\u7EED\u5904\u7406\uFF08\u81EA\u52A8\u7EED\u4F20\uFF09"}):(0,l.jsx)("button",{className:"plm-btn plm-btn-primary",disabled:oe||te||S||Ue.extractCount===0&&Ue.saveDshCount===0,onClick:on,children:s?.status==="running"||te?"\u6B63\u5728\u5904\u7406\u2026":s?.status==="error"||s?.status==="cancelled"?"\u7EE7\u7EED\u5904\u7406\uFF08\u81EA\u52A8\u7EED\u4F20\uFF09":"\u5F00\u59CB\u5904\u7406"})]})]})]}),s&&Jn&&(0,l.jsx)(zt,{job:s,onHide:()=>Kn(!1)})]})]})]})}),document.body)}function oa(){let[n,t]=(0,X.useState)(!1);return(0,l.jsxs)(l.Fragment,{children:[(0,l.jsxs)("button",{type:"button",className:"plm-dsh-sidebar-action",onClick:()=>t(!0),title:"\u5BFC\u5165\u804A\u5929\u8BB0\u5F55\uFF08\u652F\u6301\u6311\u9009\u7279\u5B9A\u5BF9\u8BDD\u5E76\u63D0\u53D6\u4E3A\u8BB0\u5FC6\uFF09",children:[(0,l.jsxs)("svg",{width:"15",height:"15",viewBox:"0 0 16 16",fill:"none",stroke:"currentColor",strokeWidth:"1.4",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[(0,l.jsx)("path",{d:"M8 2.5v7.5"}),(0,l.jsx)("path",{d:"M5.2 7.2L8 10l2.8-2.8"}),(0,l.jsx)("path",{d:"M2.5 11.5v1a1 1 0 001 1h9a1 1 0 001-1v-1"})]}),(0,l.jsx)("span",{children:"\u5BFC\u5165\u5BF9\u8BDD"})]}),n&&(0,l.jsx)(Nt,{onClose:()=>t(!1)})]})}var dt=["ASSETS","ARCHIVE","PROJECTS","REFERENCE","HUMAN","PERSONA","MEMORY","SYSTEM","CORE","SKILLS"],Ga=Math.PI*(3-Math.sqrt(5)),qa=Math.PI*2/3,Lt=54,pt=48,Ua=34,la=32,ra=24,Pt=["core","skill","external"];function Va(n=0){let t=Math.max(0,Number(n)||0);return t>=1e4?17.5:t>=5e3?13.5:t>=2e3?11:8.5}function Ya(n={}){return n.kind==="aggregate"?Math.min(26,12+Math.log2(Math.max(1,Number(n.aggregateCount)||1)+1)*1.35):Va(n.chars)}function Ja(n){let t=2166136261;for(let i of String(n))t^=i.codePointAt(0),t=Math.imul(t,16777619);return(t>>>0)/4294967295*Math.PI*2}function Ka(n,t){let i=dt.indexOf(n),r=dt.indexOf(t);return i>=0&&r>=0?i-r:i>=0?-1:r>=0?1:n.localeCompare(t)}function Qa(n,t,i,r){let p=[...r].sort((A,D)=>String(A.id).localeCompare(String(D.id))),c=Ja(t),b=p.map((A,D)=>{let d=i==="core"&&D<3,$=i==="core"?Lt*.68+(d?0:Lt*Math.sqrt(Math.ceil((D-2)/3))):Lt*Math.sqrt(D),L=d?c+D*qa:c+D*Ga;return{node:A,x:Math.cos(L)*$,y:Math.sin(L)*$*.9,radius:Ya(A)}}),I=b.reduce((A,D)=>({minX:Math.min(A.minX,D.x-D.radius),maxX:Math.max(A.maxX,D.x+D.radius),minY:Math.min(A.minY,D.y-D.radius),maxY:Math.max(A.maxY,D.y+D.radius)}),{minX:1/0,maxX:-1/0,minY:1/0,maxY:-1/0}),{minX:x,maxX:v,minY:w,maxY:u}=I,m={x:(x+v)/2,y:(w+u)/2};return{id:n,name:t,tier:i,points:b,cloudCenter:m,isCoreGroup:i==="core",z:i==="core"?48:i==="skill"?20:0,width:Math.max(104,v-x+Ua*2),height:Math.max(92,u-w+la+ra)}}function Et(n,t){return{minX:t.x-n.width/2,maxX:t.x+n.width/2,minY:t.y-n.height/2,maxY:t.y+n.height/2}}function Za(n,t){return n.minX<t.maxX+pt&&n.maxX+pt>t.minX&&n.minY<t.maxY+pt&&n.maxY+pt>t.minY}function ia(n){return Math.max(Math.hypot(n.minX,n.minY),Math.hypot(n.minX,n.maxY),Math.hypot(n.maxX,n.minY),Math.hypot(n.maxX,n.maxY))}function eo(n){let t=new Map,i=[],p=n.find(I=>I.tier==="core")||n.find(I=>I.name==="MEMORY")||[...n].sort((I,x)=>x.points.length-I.points.length)[0];if(p){let I={x:0,y:0};t.set(p.id,I),i.push(Et(p,I))}let c=i.length?ia(i[0]):0,b=0;for(let I of Pt){let x=n.filter(m=>m.tier===I&&m!==p);if(x.length===0)continue;let v=c+Math.max(...x.map(m=>Math.hypot(m.width/2,m.height/2)))+pt,w=Math.PI*2/x.length,u=-Math.PI/2+b%2*w*.5;for(let m=0;m<x.length;m+=1){let C=x[m],A=u+m*w,D=Math.max(24,Math.min(C.width,C.height)*.16),d=v,$,L;do if($={x:Math.cos(A)*d,y:Math.sin(A)*d},L=Et(C,$),i.some(y=>Za(L,y)))d+=D;else break;while(!0);t.set(C.id,$),i.push(L)}c=Math.max(...i.map(ia)),b+=1}return t}function un(n,t,i,r,p){if(!p)return{x:n,y:t};let c=n-r.x,b=t-r.y,I=-13*Math.PI/180,x=Math.cos(I),v=Math.sin(I),w=c*x-b*v,u=(c*v+b*x)*.74;return{x:r.x+w,y:r.y+u-i}}function sa(n=[],t=new Map,i=!1){let r=[],p=new Map;for(let h of n){let N=h.tier==="core"?"core":h.tier==="skill"?"skill":"external";if(N==="core"){r.push(h);continue}let B=h.group||"OTHER",T=`${N}:${B}`;p.has(T)||p.set(T,{id:T,name:B,tier:N,nodes:[]}),p.get(T).nodes.push(h)}let c=[...p.values()];r.length>0&&c.push({id:"core-nucleus",name:"CORE",tier:"core",nodes:r});let b=new Set(c.filter(h=>h.tier!=="core").filter((h,N,B)=>B.some((T,pe)=>pe!==N&&T.name===h.name)).map(h=>h.name)),I=c.sort((h,N)=>Pt.indexOf(h.tier)-Pt.indexOf(N.tier)||Ka(h.name,N.name)).map(h=>{let N=h.tier==="core"?"CORE":b.has(h.name)?`${h.name} / ${h.tier==="skill"?"SKILL":"EXT"}`:h.name;return Qa(h.id,N,h.tier,h.nodes)});if(I.length===0)return{nodeMap:new Map,boxes:[],bounds:{x:-40,y:-40,w:400,h:340}};let x=eo(I),v=[],w=[];for(let h of I){let N=x.get(h.id),B=Et(h,N),T=(la-ra)/2;v.push({id:h.id,name:h.name,tier:h.tier,nodeIds:h.points.map(({node:pe})=>pe.id),isCoreGroup:h.isCoreGroup,z:h.z,...B});for(let pe of h.points){let Se=t.get(pe.node.path);w.push({...pe.node,rawX:N.x+pe.x-h.cloudCenter.x,rawY:N.y+pe.y-h.cloudCenter.y+T,z:h.z,r:pe.radius,limit:Se?.limit||null,bodyChars:Se?.bodyChars??pe.node.chars,limitUsageRatio:Se?.limitUsageRatio??0,overLimit:!!Se?.overLimit})}}let u=Math.min(...v.map(h=>h.minX)),m=Math.max(...v.map(h=>h.maxX)),C=Math.min(...v.map(h=>h.minY)),A=Math.max(...v.map(h=>h.maxY)),D={x:(u+m)/2,y:(C+A)/2},d=new Map,$=1/0,L=1/0,y=-1/0,P=-1/0,O=(h,N=0)=>{$=Math.min($,h.x-N),L=Math.min(L,h.y-N),y=Math.max(y,h.x+N),P=Math.max(P,h.y+N)},Y=v.map(h=>{let N=[un(h.minX,h.minY,h.z,D,i),un(h.maxX,h.minY,h.z,D,i),un(h.maxX,h.maxY,h.z,D,i),un(h.minX,h.maxY,h.z,D,i)],B=[un(h.minX,h.minY,0,D,i),un(h.maxX,h.minY,0,D,i),un(h.maxX,h.maxY,0,D,i),un(h.minX,h.maxY,0,D,i)];return N.forEach(T=>O(T,14)),B.forEach(T=>O(T,10)),{...h,corners:N,groundCorners:B,points:N.map(T=>`${T.x.toFixed(1)},${T.y.toFixed(1)}`).join(" "),groundPoints:B.map(T=>`${T.x.toFixed(1)},${T.y.toFixed(1)}`).join(" "),labelPos:{x:N[0].x+18,y:N[0].y+24}}});for(let h of w){let N=un(h.rawX,h.rawY,h.z,D,i),B=un(h.rawX,h.rawY,0,D,i);O(N,h.r+22),O(B,h.r+10),d.set(h.id,{...h,x:N.x,y:N.y,gx:B.x,gy:B.y})}let S=46;return{nodeMap:d,boxes:Y,bounds:{x:$-S,y:L-S,w:Math.max(400,y-$+S*2),h:Math.max(340,P-L+S*2)}}}function no(n,t=0,i=800){let r=t===1?16:t===2?Math.max(1,i):1;return Math.max(-600,Math.min(600,(Number(n)||0)*r))}function pa(n,t=0,i=800){return Math.exp(-no(n,t,i)*.0012)}var Bt=["core","skill","external"];function ma(n={}){return String(n?.path||n?.id||"").replace(/\\/g,"/").replace(/^\/+/,"").split("/").filter(Boolean)}function ua(n=[]){let t=n.map(r=>`${r.path||r.id}:${String(r.description||"").slice(0,24)}`).sort().join("|"),i=2166136261;for(let r=0;r<t.length;r+=1)i^=t.charCodeAt(r),i=Math.imul(i,16777619);return(i>>>0).toString(36)}function da(n=[],t="\u96F6\u6563\u8BB0\u5FC6"){let i=new Set(n.map(c=>{let b=ma(c);return b.length>=2?b[b.length-2]:""}).filter(Boolean));if(i.size===1)return`${[...i][0]}/`;let r=n.map(c=>String(c.description||"").trim()).find(Boolean);return r?r.replace(/[#*`\[\]()]/g,"").trim().slice(0,8)||t:(n.map(c=>String(c.label||"").trim()).find(Boolean)||t).slice(0,8)}function to(n=[],t=[]){if(n.length<3)return{clusters:[],singles:n};let i=new Set(n.map(w=>w.id)),r=new Map(n.map(w=>[w.id,w])),p=new Map(n.map(w=>[w.id,new Set]));for(let w of t)i.has(w.source)&&i.has(w.target)&&w.source!==w.target&&(p.get(w.source).add(w.target),p.get(w.target).add(w.source));let c=new Set,b=[],I=[];for(let w of n){if(c.has(w.id))continue;let u=[],m=[w.id];for(c.add(w.id);m.length>0;){let C=m.pop();u.push(r.get(C));for(let A of p.get(C)||[])c.has(A)||(c.add(A),m.push(A))}u.length>=3?b.push(u.sort(Rn)):I.push(...u)}let x=new Map,v=[];for(let w of I){let u=ma(w),m=u.length>=2?u.slice(0,Math.min(2,u.length-1)).join("/"):"";m?(x.has(m)||x.set(m,[]),x.get(m).push(w)):v.push(w)}for(let[,w]of[...x.entries()].sort((u,m)=>u[0].localeCompare(m[0])))w.length>=3?b.push(w.sort(Rn)):v.push(...w);return{clusters:b,singles:v}}function ca(n){return Bt.includes(n?.tier)?n.tier:"external"}function Rn(n,t){return String(n.id).localeCompare(String(t.id))}function ao(n,t){return Bt.indexOf(n.tier)-Bt.indexOf(t.tier)||String(n.group).localeCompare(String(t.group))}function Un(n,t,i){return`aggregate:${n}:${t}:${encodeURIComponent(String(i))}`}function Vn({id:n,label:t,tier:i,group:r,children:p,members:c=[],kind:b="aggregate",depth:I=0}){let x=c.length?c:p.map(m=>m.node).filter(Boolean),v=c.length||p.reduce((m,C)=>m+(C.aggregateCount||1),0),w=c.reduce((m,C)=>m+(Number(C.chars)||0),0)||p.reduce((m,C)=>m+(Number(C.aggregateChars??C.chars)||0),0),u=c.slice(0,12).map(m=>({path:m.path||m.id,label:m.label||m.path||m.id,description:m.description||""}));return{id:n,path:"",label:t,description:`${v.toLocaleString()} \u7BC7\u76F8\u5173\u96F6\u6563\u8BB0\u5FC6\uFF0C\u70B9\u51FB\u5C55\u5F00\u67E5\u770B`,tier:i,group:r,chars:w,aggregateChars:w,aggregateCount:v,aggregateKind:b,clusterHash:c.length?ua(c):n,memberItems:u,kind:"aggregate",isMarkdown:!1,inDegree:0,outDegree:0,depth:I}}function Tt(n,t){let i=[...n].sort(Rn),r=Math.min(t,Math.ceil(i.length/t)),p=Math.ceil(i.length/r),c=[];for(let b=0;b<i.length;b+=p)c.push(i.slice(b,b+p));return c}function fa(n={}){let t=Array.isArray(n?.nodes)?n.nodes:[],i=Array.isArray(n?.edges)?n.edges:[],r=new Map,p=new Map,c=new Map,b=new Set,I=[],x=new Map,v=[];for(let d of t){r.set(d.id,d);let $=ca(d);if($==="core"){v.push(d);continue}let L=String(d.group||"OTHER"),y=`${$}\0${L}`;x.has(y)||x.set(y,{tier:$,group:L,nodes:[]}),x.get(y).nodes.push(d)}let w=v.sort((d,$)=>{let L=(Number(d.inDegree)||0)+(Number(d.outDegree)||0);return(Number($.inDegree)||0)+(Number($.outDegree)||0)-L||Rn(d,$)}),u=w.slice(0,6);for(let d of u)I.push(d.id),c.set(d.id,[d.id]);if(w.length>6){let d=w.slice(6).sort(Rn),$=Un("core","core","satellites"),L=Vn({id:$,label:"\u6838\u5FC3\u536B\u661F",tier:"core",group:"CORE",children:[],members:d,kind:"core"});r.set($,L),b.add($),I.push($);let y=(P,O,Y,S,h=[$])=>{if(O.length<=36){p.set(P,O.map(T=>T.id));for(let T of O)c.set(T.id,[...h,T.id]);return}let N=Tt(O,36),B=[];N.forEach((T,pe)=>{let Se=Un("cluster","core",`${S}:${Y}:${pe+1}`),be=Vn({id:Se,label:`\u6838\u5FC3\u7C07 ${String(pe+1).padStart(2,"0")}`,tier:"core",group:"CORE",children:[],members:T,kind:"cluster",depth:Y});r.set(Se,be),b.add(Se),B.push(Se);for(let de of T)c.set(de.id,[...h,Se,de.id]);y(Se,T,Y+1,`${S}:${pe+1}`,[...h,Se])}),p.set(P,B)};y($,d,1,"core")}let m=[...x.values()].map(d=>({...d,nodes:d.nodes.sort(Rn)})).sort(ao),C=new Map;for(let d of i)C.set(d.source,(C.get(d.source)||0)+1),C.set(d.target,(C.get(d.target)||0)+1);let A=d=>ca(d)==="core"||(Number(d.chars)||0)>=2500||(C.get(d.id)||0)>=4;if(t.length<=60){for(let d of m)for(let $ of d.nodes)I.push($.id),c.set($.id,[$.id]);return{roots:I,itemById:r,childrenById:p,pathByNodeId:c,aggregateIds:b,sourceNodes:t,sourceEdges:i}}if(t.length<=1500){let d=($,L,y,P,O)=>{if(L.length<=36){p.set($,L.map(h=>h.id));for(let h of L)c.set(h.id,[...O,h.id]);return}let Y=Tt(L,36),S=[];Y.forEach((h,N)=>{let B=N+1,T=Un("cluster",L[0]?.tier||"external",`${P}:${B}`),pe=Vn({id:T,label:da(h,`${P.split("/").pop()||"\u788E\u7247"} #${B}`),tier:L[0]?.tier||"external",group:L[0]?.group||"OTHER",children:[],members:h,kind:"cluster",depth:y});r.set(T,pe),b.add(T),S.push(T);for(let Se of h)c.set(Se.id,[...O,T,Se.id]);d(T,h,y+1,`${P}:${B}`,[...O,T])}),p.set($,S)};for(let $ of m){let L=[],y=[];for(let S of $.nodes)A(S)?L.push(S):y.push(S);L.sort((S,h)=>{let N=(Number(S.chars)||0)+(C.get(S.id)||0)*800;return(Number(h.chars)||0)+(C.get(h.id)||0)*800-N||Rn(S,h)});let P=L.slice(0,14);L.length>14&&y.push(...L.slice(14));for(let S of P)I.push(S.id),c.set(S.id,[S.id]);if(y.length<10){for(let S of y)I.push(S.id),c.set(S.id,[S.id]);continue}let{clusters:O,singles:Y}=to(y,i);for(let S of Y)I.push(S.id),c.set(S.id,[S.id]);O.forEach((S,h)=>{let N=Un("scattered",$.tier,`${$.group}:${h+1}:${ua(S)}`),B=Vn({id:N,label:da(S,`${$.group} \u788E\u7247`),tier:$.tier,group:$.group,children:[],members:S,kind:"group",depth:1});r.set(N,B),b.add(N),I.push(N);for(let T of S)c.set(T.id,[N,T.id]);d(N,S,1,`${$.group}:${h+1}`,[N])})}return{roots:I,itemById:r,childrenById:p,pathByNodeId:c,aggregateIds:b,sourceNodes:t,sourceEdges:i}}let D=16;for(let d of m){if(d.nodes.length<=D){for(let P of d.nodes)I.push(P.id),c.set(P.id,[P.id]);continue}let $=Un("group",d.tier,d.group),L=Vn({id:$,label:d.group,tier:d.tier,group:d.group,children:[],members:d.nodes,kind:"group"});r.set($,L),b.add($),I.push($);let y=(P,O,Y,S,h=[$])=>{if(O.length<=36){p.set(P,O.map(T=>T.id));for(let T of O)c.set(T.id,[...h,T.id]);return}let N=Tt(O,36),B=[];N.forEach((T,pe)=>{let Se=pe+1,be=Un("cluster",d.tier,`${d.group}:${S}:${Se}`),de=Vn({id:be,label:`${d.group} #${String(Se).padStart(2,"0")}`,tier:d.tier,group:d.group,children:[],members:T,kind:"cluster",depth:Y});r.set(be,de),b.add(be),B.push(be);for(let me of T)c.set(me.id,[...h,be,me.id]);y(be,T,Y+1,`${S}:${Se}`,[...h,be])}),p.set(P,B)};for(let P of d.nodes)c.set(P.id,[$,P.id]);y($,d.nodes,1,"cluster")}return{roots:I,itemById:r,childrenById:p,pathByNodeId:c,aggregateIds:b,sourceNodes:t,sourceEdges:i}}function oo(n,t=[]){let i=[...n.roots],r=[];for(let p of t){if(!n.aggregateIds.has(p)||!i.includes(p))break;r.push(p);let c=n.childrenById.get(p)||[],b=i.indexOf(p);i.splice(b,1,...c)}return r}function ga(n,t,i=[]){let r=oo(t,i),p=[...t.roots];for(let u of r){let m=p.indexOf(u);if(m<0)break;p.splice(m,1,...t.childrenById.get(u)||[])}let c=new Set(p),b=new Map;for(let u of t.sourceNodes){let m=t.pathByNodeId.get(u.id)||[u.id],C=m[0];for(let A of r){let D=m.indexOf(A);if(D<0)break;C=m[D+1]||A}c.has(C)&&b.set(u.id,C)}let I=new Map;for(let u of t.sourceEdges){let m=b.get(u.source),C=b.get(u.target);if(!m||!C||m===C)continue;let A=u.kind||"link",D=`${m}\0${C}\0${A}`,d=I.get(D)||{source:m,target:C,kind:A,label:u.label||"",count:0};d.count+=Number(u.weight)>0?Number(u.weight):1,I.set(D,d)}let x=[...I.values()].sort((u,m)=>m.count-u.count||u.source.localeCompare(m.source)||u.target.localeCompare(m.target)).slice(0,480).map(u=>({...u,weight:u.count})),v=p.map(u=>t.itemById.get(u)).filter(Boolean),w=[{id:"",label:"\u661F\u56FE\u603B\u89C8"},...r.map(u=>({id:u,label:t.itemById.get(u)?.label||"\u672A\u547D\u540D\u533A\u57DF"}))];return{nodes:v,edges:x,expandedPath:r,breadcrumbs:w,visibleNodeCount:v.length,visibleEdgeCount:x.length}}var io=`#version 300 es
precision highp float;
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`,lo=`#version 300 es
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
`;function ha(n,t,i){let r=n.createShader(t);return r?(n.shaderSource(r,i),n.compileShader(r),n.getShaderParameter(r,n.COMPILE_STATUS)?r:(n.deleteShader(r),null)):null}function ro(n){let t=n.getContext("webgl2",{alpha:!0,antialias:!0,premultipliedAlpha:!1,powerPreference:"default"});if(!t)return null;let i=ha(t,t.VERTEX_SHADER,io),r=ha(t,t.FRAGMENT_SHADER,lo);if(!i||!r)return null;let p=t.createProgram();if(t.attachShader(p,i),t.attachShader(p,r),t.linkProgram(p),!t.getProgramParameter(p,t.LINK_STATUS))return t.deleteProgram(p),null;let c=t.createVertexArray(),b=t.createBuffer();t.bindVertexArray(c),t.bindBuffer(t.ARRAY_BUFFER,b),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),t.STATIC_DRAW);let I=t.getAttribLocation(p,"a_pos");t.enableVertexAttribArray(I),t.vertexAttribPointer(I,2,t.FLOAT,!1,0,0),t.bindVertexArray(null);let x={res:t.getUniformLocation(p,"u_res"),time:t.getUniformLocation(p,"u_time"),dark:t.getUniformLocation(p,"u_dark"),count:t.getUniformLocation(p,"u_count"),p0:t.getUniformLocation(p,"u_p0[0]"),p1:t.getUniformLocation(p,"u_p1[0]"),meta:t.getUniformLocation(p,"u_meta[0]"),geo:t.getUniformLocation(p,"u_geo[0]"),waveCount:t.getUniformLocation(p,"u_waveCount"),wavePos:t.getUniformLocation(p,"u_wavePos[0]"),waveMeta:t.getUniformLocation(p,"u_waveMeta[0]"),ambientPos:t.getUniformLocation(p,"u_ambientPos"),ambientCol:t.getUniformLocation(p,"u_ambientCol")},v=new Float32Array(16),w=new Float32Array(16),u=new Float32Array(32),m=new Float32Array(32),C=new Float32Array(8),A=new Float32Array(8);return{type:"webgl2",clear(){t.viewport(0,0,n.width,n.height),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT)},draw(D,d,$,L,y,P){let O=Math.min(8,D.length),Y=Math.min(2,d.length),S=$&&$.alpha>.004;if(t.viewport(0,0,n.width,n.height),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT),!(O===0&&Y===0&&!S)){for(let h=0;h<O;h++){let N=D[h];v[h*2]=N.p0.x,v[h*2+1]=N.p0.y,w[h*2]=N.p1.x,w[h*2+1]=N.p1.y,u[h*4]=N.head,u[h*4+1]=N.decay,u[h*4+2]=N.refract,u[h*4+3]=N.seed,m[h*4]=Math.max(.6,N.p0.k||N.p1.k||1),m[h*4+1]=N.p0.r||0,m[h*4+2]=N.p1.r||0}for(let h=0;h<Y;h++){let N=d[h];C[h*4]=N.x,C[h*4+1]=N.y,C[h*4+2]=N.r,C[h*4+3]=N.angle,A[h*4]=N.t,A[h*4+1]=N.alpha,A[h*4+2]=N.k,A[h*4+3]=N.weight}t.useProgram(p),t.bindVertexArray(c),t.enable(t.BLEND),y?t.blendFunc(t.SRC_ALPHA,t.ONE):t.blendFunc(t.SRC_ALPHA,t.ONE_MINUS_SRC_ALPHA),t.uniform2f(x.res,n.width/P,n.height/P),t.uniform1f(x.time,L),t.uniform1f(x.dark,y?1:0),t.uniform1i(x.count,O),t.uniform2fv(x.p0,v),t.uniform2fv(x.p1,w),t.uniform4fv(x.meta,u),t.uniform4fv(x.geo,m),t.uniform1i(x.waveCount,Y),t.uniform4fv(x.wavePos,C),t.uniform4fv(x.waveMeta,A),S?(t.uniform4f(x.ambientPos,$.x,$.y,$.radius,$.alpha),t.uniform3f(x.ambientCol,$.r,$.g,$.b)):(t.uniform4f(x.ambientPos,0,0,0,0),t.uniform3f(x.ambientCol,0,0,0)),t.drawArrays(t.TRIANGLE_STRIP,0,4),t.bindVertexArray(null)}},dispose(){t.deleteBuffer(b),t.deleteVertexArray(c),t.deleteProgram(p),t.deleteShader(i),t.deleteShader(r)}}}function so(n){let t=n.getContext("2d",{alpha:!0});return t?{type:"canvas2d",clear(){t.clearRect(0,0,n.width,n.height)},draw(i,r,p,c,b,I){if(t.clearRect(0,0,n.width,n.height),!(i.length===0&&r.length===0)){t.save(),t.scale(I,I),t.globalCompositeOperation=b?"lighter":"source-over",t.lineCap="round";for(let x=0;x<i.length;x++){let v=i[x],w=v.p1.x-v.p0.x,u=v.p1.y-v.p0.y,m=Math.hypot(w,u);if(m<10)continue;let C=v.p0.x+w*v.head,A=v.p0.y+u*v.head,D=-u/m*(v.seed>=0?1:-1),d=w/m*(v.seed>=0?1:-1),$=Math.max(.6,v.p0.k||1),L=(.25+v.refract*1.35)*$,y=v.decay*(b?.85:.6);t.beginPath(),t.moveTo(v.p0.x+D*L,v.p0.y+d*L),t.lineTo(C+D*L,A+d*L),t.strokeStyle=b?`rgba(224, 214, 202, ${(y*.34*v.refract).toFixed(3)})`:`rgba(148, 144, 140, ${(y*.42*v.refract).toFixed(3)})`,t.lineWidth=(.5+v.refract*.5)*$,t.stroke(),t.beginPath(),t.moveTo(v.p0.x-D*L*.85,v.p0.y-d*L*.85),t.lineTo(C-D*L*.85,A-d*L*.85),t.strokeStyle=b?`rgba(170, 198, 232, ${(y*.34*v.refract).toFixed(3)})`:`rgba(82, 118, 178, ${(y*.42*v.refract).toFixed(3)})`,t.lineWidth=(.45+v.refract*.45)*$,t.stroke(),t.beginPath(),t.moveTo(v.p0.x,v.p0.y),t.lineTo(C,A),t.strokeStyle=b?`rgba(242, 246, 252, ${(y*.78).toFixed(3)})`:`rgba(88, 110, 148, ${(y*.76).toFixed(3)})`,t.lineWidth=.85*$,t.stroke()}if(typeof t.arc=="function")for(let x=0;x<r.length;x++){let v=r[x],w=v.alpha*v.weight*(b?.82:.72),u=(.45+v.t*.85)*v.k;t.beginPath(),t.arc(v.x,v.y,Math.max(1,v.r-u),0,Math.PI*2),t.strokeStyle=b?`rgba(224, 214, 202, ${(w*.42).toFixed(3)})`:`rgba(148, 144, 140, ${(w*.45).toFixed(3)})`,t.lineWidth=1*v.k,t.stroke(),t.beginPath(),t.arc(v.x,v.y,v.r,0,Math.PI*2),t.strokeStyle=b?`rgba(242, 246, 252, ${(w*.8).toFixed(3)})`:`rgba(88, 110, 148, ${(w*.76).toFixed(3)})`,t.lineWidth=1.15*v.k,t.stroke(),t.beginPath(),t.arc(v.x,v.y,v.r+u,0,Math.PI*2),t.strokeStyle=b?`rgba(170, 198, 232, ${(w*.44).toFixed(3)})`:`rgba(82, 118, 178, ${(w*.48).toFixed(3)})`,t.lineWidth=1*v.k,t.stroke()}t.restore()}},dispose(){}}:null}function va(n){let t=Math.max(0,Math.min(1,n));if(t<=.26){let r=t/.26;return 1-.14*(r*r)}let i=(t-.26)/.74;return .86*Math.pow(.5+.5*Math.cos(i*Math.PI),1.35)}var po=1-Math.exp(-3.4);function co(n){let t=Math.max(0,Math.min(1,n));return(1-Math.exp(-3.4*t))/po*.8+t*.2}function ba(n,{onWavesFrame:t=null}={}){let i=ro(n)||so(n);if(!i)return{resize(){},spawnCascade(){},spawnWave(){},setFocusNode(){},setHoverEdges(){},pulseFromNode(){},clear(){},dispose(){}};let r=Math.min(window.devicePixelRatio||1,2),p=0,c=0,b=1,I=!1,x=[],v=[],w=new Map,u=[],m=0,C=0,A=null,D="",d="external",$=null,L=null,y=0,P=0,O=(de,me)=>{r=Math.min(window.devicePixelRatio||1,2);let te=Math.max(1,Math.round(de*r)),ve=Math.max(1,Math.round(me*r));(n.width!==te||n.height!==ve)&&(n.width=te,n.height=ve)},Y=()=>{p||(c=performance.now(),p=requestAnimationFrame(be))},S=(de,me="external",te=null)=>{D=de||"",D?(d=me||"external",$=te||$,P=1,Y()):(P=0,(y>.006||x.length>0||v.length>0)&&Y())},h=({nodeId:de,resolveNode:me,angle:te=0,intensity:ve=.98,radiusScale:re=1.42})=>{if(!de||!me)return;let $e=performance.now(),E=w.get(de)||0;$e-E<950||(w.set(de,$e),v.length>=2&&v.shift(),v.push({nodeId:de,resolveNode:me,angle:te,intensity:ve,weight:1,muteFactor:1,isPrimary:!0,radiusScale:re,startTime:$e,chargeMs:95,durationMs:1480}),Y())},N=({srcId:de,dstId:me,resolveNode:te,intensity:ve=.88,hop:re=0,maxHops:$e=2,nextHopPicker:E=null,onArrive:J=null,spawnArrivalWave:K=!0,delayMs:z=0,travelMs:he=165,lingerMs:Te=1480})=>{x.length>=8&&x.shift();let Me=(b%2===0?1:-1)*(.17+b++*.3183%.82);x.push({srcId:de,dstId:me,resolveNode:te,intensity:ve,hop:re,maxHops:$e,nextHopPicker:E,onArrive:J,spawnArrivalWave:K,arrived:!1,muteFactor:1,seed:Me,startTime:performance.now()+z,travelMs:he,lingerMs:Te,cascaded:!1}),Y()},B=({srcId:de,dstId:me,resolveNode:te,nextHopPicker:ve,maxHops:re=2,intensity:$e=.86,onArrive:E=null})=>{N({srcId:de,dstId:me,resolveNode:te,intensity:$e,hop:0,maxHops:re,nextHopPicker:ve,onArrive:E,delayMs:0,travelMs:145+Math.round(Math.random()*50),lingerMs:1380+Math.round(Math.random()*300)})},T=({nodeId:de,neighborIds:me,resolveNode:te,onArrive:ve})=>{if(de&&te&&h({nodeId:de,resolveNode:te,angle:-Math.PI*.35,intensity:.92,radiusScale:1.72}),!me||me.length===0)return;me.slice(0,5).forEach(($e,E)=>{N({srcId:de,dstId:$e,resolveNode:te,intensity:.86,hop:0,maxHops:0,onArrive:ve,spawnArrivalWave:E<2,delayMs:E*42,travelMs:145+Math.round(Math.random()*40),lingerMs:1320+Math.round(Math.random()*260)})})},pe=(de,me,te)=>{if(A=te||null,!de||!me||me.length===0){C=0,m>.008&&Y();return}u=me.slice(0,4).map((re,$e)=>({srcId:de,dstId:re,seed:($e%2===0?1:-1)*(.21+$e*.19)})),C=1,Y()},Se=()=>{x.length=0,v.length=0,w.clear(),u=[],m=0,C=0,D="",y=0,P=0,L=null,p&&(cancelAnimationFrame(p),p=0),I&&(I=!1,t?.([])),i.clear()},be=de=>{let me=Math.min(48,Math.max(4,de-c));c=de,m+=(C-m)*Math.min(1,me*.011),C===0&&m<.006&&(m=0,u=[]),y+=(P-y)*Math.min(1,me*(P>y?.008:.005)),P===0&&y<.004&&(y=0,L=null);let te=[];for(let K=x.length-1;K>=0;K--){let z=x[K];if(de<z.startTime)continue;let he=!D||z.srcId===D||z.dstId===D,Te=he?1:0;if(z.muteFactor+=(Te-z.muteFactor)*Math.min(1,me*.018),!he&&z.muteFactor<.015){x.splice(K,1);continue}let Ce=de-z.startTime,Me=z.resolveNode(z.srcId),g=z.resolveNode(z.dstId);if(!Me||!g){x.splice(K,1);continue}if(!z.arrived&&Ce>=z.travelMs&&(z.arrived=!0,he)){if(z.spawnArrivalWave!==!1&&z.hop===0){let Pe=Math.atan2(g.y-Me.y,g.x-Me.x);h({nodeId:z.dstId,resolveNode:z.resolveNode,angle:Pe,intensity:Math.min(1,z.intensity*1.1),radiusScale:1.42})}z.onArrive?.(z.dstId,g)}let H=z.travelMs+z.lingerMs;if(Ce>=H){x.splice(K,1);continue}let G=Math.min(1,Ce/z.travelMs),le=1-Math.pow(1-G,3.6),ue=Ce<=z.travelMs?0:Math.min(1,(Ce-z.travelMs)/z.lingerMs),ce=Math.min(1,G/.16),ye=va(ue),Le=z.intensity*ce*ye*z.muteFactor,xe=Ce<=z.travelMs*.45?.05:Math.min(1,Math.pow((Ce-z.travelMs*.45)/(z.lingerMs*.52),.72));te.push({p0:Me,p1:g,head:le,decay:Le,refract:xe,seed:z.seed}),!z.cascaded&&G>=.94&&(z.cascaded=!0,he&&z.hop<z.maxHops&&typeof z.nextHopPicker=="function"&&(z.nextHopPicker(z.dstId,z.srcId,z.hop+1)||[]).slice(0,z.hop===0?2:1).forEach((Xe,_)=>{N({srcId:z.dstId,dstId:Xe,resolveNode:z.resolveNode,intensity:z.intensity*(.72-_*.14),hop:z.hop+1,maxHops:z.maxHops,nextHopPicker:z.nextHopPicker,onArrive:z.onArrive,delayMs:35+_*75,travelMs:155+Math.round(Math.random()*40),lingerMs:1320+Math.round(Math.random()*260)})}))}if(m>.006&&u.length>0&&A&&te.length<8){let K=.78+.22*Math.sin(de*.0028);for(let z=0;z<u.length&&te.length<8;z++){let he=u[z],Te=A(he.srcId),Ce=A(he.dstId);!Te||!Ce||te.push({p0:Te,p1:Ce,head:1,decay:m*.22*K,refract:.42+.12*Math.sin(de*.002+z),seed:he.seed})}}let ve=[],re=[];for(let K=v.length-1;K>=0;K--){let z=v[K];if(de<z.startTime)continue;let he=de-z.startTime,Te=z.chargeMs||95,Ce=Te+z.durationMs;if(he>=Ce){v.splice(K,1);continue}let Me=z.resolveNode(z.nodeId);if(!Me){v.splice(K,1);continue}let g=!D||z.nodeId===D||u.some(fe=>fe.dstId===z.nodeId);if(z.muteFactor+=((g?1:0)-z.muteFactor)*Math.min(1,me*.018),!g&&z.muteFactor<.015){v.splice(K,1);continue}let H=Math.max(.6,Me.k||1),G=Math.max(6*H,Me.r||8*H);if(he<Te){let fe=he/Te;re.push({originNodeId:z.nodeId,x:Me.x,y:Me.y,r:0,baseR:G,thickness:G*.55,k:H,t:0,chargeT:fe,strength:z.intensity*z.muteFactor});continue}let le=(he-Te)/z.durationMs,ce=Math.max(G*z.radiusScale,9.5*H)*co(le),ye=G*(.42-.22*Math.pow(le,.7)),Le=Math.min(1,le/.06),xe=va(le),Pe=z.intensity*Le*xe*z.muteFactor;ve.push({x:Me.x,y:Me.y,r:ce,angle:z.angle,t:le,alpha:Pe,k:H,weight:z.weight}),z.isPrimary&&Pe>.025&&re.push({originNodeId:z.nodeId,x:Me.x,y:Me.y,r:ce,baseR:G,thickness:ye,k:H,t:le,chargeT:1,strength:Pe})}re.length>0?(I=!0,t?.(re)):I&&(I=!1,t?.([]));let $e=null;if(y>.004){if(D&&$){let K=$(D);K&&(L=K)}if(L){let z=!!(document.body?.hasAttribute("data-ds-dark-theme")||document.documentElement?.getAttribute("data-theme")==="dark")?d==="core"?{r:.24,g:.5,b:.98}:d==="skill"?{r:.96,g:.7,b:.28}:{r:.78,g:.88,b:1}:d==="core"?{r:.1,g:.32,b:.82}:d==="skill"?{r:.86,g:.48,b:.12}:{r:.14,g:.44,b:.62};$e={x:L.x,y:L.y,radius:195,alpha:y,...z}}}if(!(x.length>0||v.length>0||m>.006||y>.004)){p=0,i.clear();return}let J=!!(document.body?.hasAttribute("data-ds-dark-theme")||document.documentElement?.getAttribute("data-theme")==="dark");i.draw(te,ve,$e,de*.001,J,r),p=requestAnimationFrame(be)};return{backendType:i.type,resize:O,spawnCascade:B,spawnWave:h,setFocusNode:S,setHoverEdges:pe,pulseFromNode:T,clear:Se,dispose(){Se(),i.dispose()}}}var e=require("react/jsx-runtime"),mo=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],Ln=null;function uo(){if(Ln!==null)return Ln;if(typeof document>"u")return Ln="","";try{let t=document.createElement("canvas");t.width=256,t.height=256;let i=t.getContext("2d");if(!i)return Ln="","";let r=i.createImageData(256,256),p=r.data,c=256*.5;for(let b=0;b<256;b++)for(let I=0;I<256;I++){let x=(I+.5-c)/c,v=(b+.5-c)/c,w=Math.hypot(x,v),u=128,m=128;if(w>.42&&w<.96){let A=(w-.42)/.54,D=Math.sin(A*Math.PI),d=Math.sin(A*Math.PI*2)*D*Math.sqrt(D),$=x/w,L=v/w;u=Math.max(0,Math.min(255,Math.round(128+$*d*126))),m=Math.max(0,Math.min(255,Math.round(128+L*d*126)))}let C=(b*256+I)*4;p[C]=u,p[C+1]=m,p[C+2]=128,p[C+3]=255}return i.putImageData(r,0,0),Ln=t.toDataURL("image/png"),Ln}catch{return Ln="",""}}function fo(n){return n==="core"?"var(--memory-scene-core-accent)":n==="skill"?"var(--memory-scene-skill-accent)":"var(--memory-scene-external-accent)"}function ya(n,t=!1){return t?"var(--memory-scene-aggregate-fill)":n==="core"?"var(--memory-scene-core-fill)":n==="skill"?"var(--memory-scene-skill-fill)":"var(--memory-scene-external-fill)"}function xa(n=0){let t=Math.max(0,Number(n)||0);return t>=1e4?`${(t/1e3).toFixed(0)}k`:t>=1e3?`${(t/1e3).toFixed(1)}k`:String(t)}function go({graph:n,layout:t,highlightedPaths:i=[],selectedNodeId:r="",matchingNodeIds:p=new Set,bloomKey:c="root",onSelectNode:b,onOpenFile:I,onBackgroundClick:x,graphControlsRef:v}){let[w,u]=(0,f.useState)(1),[m,C]=(0,f.useState)({x:0,y:0}),[A,D]=(0,f.useState)(null),d=(0,f.useRef)(null),$=(0,f.useRef)(null),L=(0,f.useRef)(null),y=(0,f.useRef)(null),P=(0,f.useRef)(null),O=(0,f.useRef)(null),Y=(0,f.useRef)(new Map),S=(0,f.useRef)(null),h=(0,f.useRef)(null),N=(0,f.useRef)([]),B=(0,f.useRef)(new Set),T=(0,f.useRef)(!1),pe=(0,f.useMemo)(()=>uo(),[]),Se=(0,f.useRef)(new Map),be=(0,f.useRef)(new Map),de=(0,f.useRef)(null),me=(0,f.useRef)({edges:[],layout:null,highlightSet:new Set,adjacency:new Map}),te=(0,f.useMemo)(()=>new Set(i||[]),[i]),ve=n?.edges||[],re=(0,f.useMemo)(()=>`${c}::${[...t.nodeMap.keys()].sort().join(",")}`,[c,t]),$e=(0,f.useRef)(t);$e.current=t;let E=(0,f.useMemo)(()=>{let g=new Map;for(let H of ve)g.has(H.source)||g.set(H.source,[]),g.has(H.target)||g.set(H.target,[]),g.get(H.source).push(H.target),g.get(H.target).push(H.source);return g},[ve]),J=(0,f.useMemo)(()=>g=>{let H=L.current,G=y.current,le=me.current.layout;if(!H||!G||!le?.nodeMap)return null;let ue=le.nodeMap.get(g),ce=be.current.get(g)||ue;if(!ce)return null;let ye=H.getScreenCTM(),Le=G.getBoundingClientRect();return!ye||!Le.width||!Le.height?null:{x:ce.x*ye.a+ye.e-Le.left,y:ce.y*ye.d+ye.f-Le.top,k:ye.a,r:((ce?.r||ue?.r||6)+1)*ye.a}},[]);(0,f.useEffect)(()=>{O.current=A},[A]),(0,f.useEffect)(()=>{me.current={edges:ve,layout:t,highlightSet:te,adjacency:E}},[ve,t,te,E]),(0,f.useEffect)(()=>{let g=P.current;if(!g)return;if(!A){g.setFocusNode("","external",null),g.setHoverEdges("",[],J);return}let H=E.get(A)||[],G=t.nodeMap.get(A);g.setFocusNode(A,G?.tier||"external",J),g.setHoverEdges(A,H,J)},[A,E,t,J]),(0,f.useLayoutEffect)(()=>{let g=$e.current,H=typeof window<"u"&&window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches,G=[...g.nodeMap.values()];if(G.length===0)return;if(H){be.current.clear(),G.forEach(Z=>be.current.set(Z.id,{x:Z.x,y:Z.y,scale:1})),de.current=null,T.current=!1;return}let le=g.bounds.x+g.bounds.w/2,ue=g.bounds.y+g.bounds.h/2,ce=de.current||{x:le,y:ue};de.current=null;let ye=Math.max(120,Math.hypot(g.bounds.w,g.bounds.h)*.5),Le=performance.now(),xe=G.map(Z=>{let se=Z.tier==="core"?.14:.36,q=Z.x+(ce.x-Z.x)*se,ee=Z.y+(ce.y-Z.y)*se,U=Z.tier==="core"?0:Math.min(1,Math.hypot(Z.x-ce.x,Z.y-ce.y)/ye);return{id:Z.id,tx:Z.x,ty:Z.y,x:q,y:ee,vx:0,vy:0,scale:Z.tier==="core"?.88:.72,vScale:0,delayMs:Math.round(U*135)}}),Pe=new Map(xe.map(Z=>[Z.id,Z])),fe=185,Xe=23,_=0,Q=Le;T.current=!0;let V=(Z=!1)=>{for(let q=0;q<xe.length;q++){let ee=xe[q];be.current.set(ee.id,{x:ee.x,y:ee.y,scale:ee.scale});let U=Y.current.get(ee.id);U&&U.setAttribute("transform",Z||ee.scale===1&&ee.x===ee.tx&&ee.y===ee.ty?`translate(${ee.tx.toFixed(1)}, ${ee.ty.toFixed(1)})`:`translate(${ee.x.toFixed(2)}, ${ee.y.toFixed(2)}) scale(${ee.scale.toFixed(3)})`)}let se=me.current.edges||[];for(let q=0;q<se.length;q++){let ee=Se.current.get(q);if(!ee)continue;let U=Pe.get(se[q].source),_e=Pe.get(se[q].target);U&&_e&&(ee.setAttribute("x1",U.x.toFixed(1)),ee.setAttribute("y1",U.y.toFixed(1)),ee.setAttribute("x2",_e.x.toFixed(1)),ee.setAttribute("y2",_e.y.toFixed(1)))}};V(!1);let Fe=Z=>{let se=Math.min(.032,Math.max(.004,(Z-Q)/1e3));Q=Z;let q=!1;for(let ee=0;ee<xe.length;ee++){let U=xe[ee];if(Z-Le<U.delayMs){q=!0;continue}let _e=(U.tx-U.x)*fe-U.vx*Xe,Ae=(U.ty-U.y)*fe-U.vy*Xe,Ge=(1-U.scale)*(fe*1.1)-U.vScale*(Xe*.95);U.vx+=_e*se,U.vy+=Ae*se,U.x+=U.vx*se,U.y+=U.vy*se,U.vScale+=Ge*se,U.scale+=U.vScale*se,Math.abs(U.tx-U.x)<.2&&Math.abs(U.ty-U.y)<.2&&Math.abs(U.vx)<.5&&Math.abs(U.vy)<.5&&Math.abs(1-U.scale)<.004?(U.x=U.tx,U.y=U.ty,U.scale=1):q=!0}V(!q),q?_=requestAnimationFrame(Fe):(_=0,T.current=!1)};return _=requestAnimationFrame(Fe),()=>{_&&cancelAnimationFrame(_),T.current=!1}},[re]),(0,f.useEffect)(()=>{let g=y.current,H=$.current;if(!g||!H)return;let G=typeof window<"u"&&window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches,le=()=>{let Q=me.current.layout;for(let V of B.current){let Fe=Y.current.get(V);if(Fe&&(Fe.style.filter="",!T.current)){let Z=be.current.get(V)||Q?.nodeMap?.get(V);Z&&Fe.setAttribute("transform",`translate(${Z.x.toFixed(1)}, ${Z.y.toFixed(1)})`)}}B.current.clear()},ue=Q=>{let V=S.current;if(!V||G)return;let Fe=2;for(;N.current.length<Fe&&typeof V.ownerDocument?.createElement=="function";){let se=V.ownerDocument.createElement("span");se.className="plm-lens-ring",se.setAttribute("aria-hidden","true"),se.style.opacity="0",V.appendChild(se),N.current.push(se)}let Z=(Q||[]).filter(se=>se&&se.r>.5&&se.strength>.03);for(let se=0;se<N.current.length;se++){let q=N.current[se],ee=Z[se];if(!ee){q.style.opacity!=="0"&&(q.style.opacity="0",q.style.width="0px",q.style.height="0px");continue}let U=Math.max(8,(ee.thickness||ee.baseR*.38)*1.35),_e=Math.max(10,ee.r+U*.58),Ae=Math.max(0,ee.r-U*.65),Ge=_e*2,Be;if(Ae<=1.2)Be="radial-gradient(circle, #000 0%, #000 58%, transparent 100%)";else{let Ee=Math.max(0,Math.min(88,Ae/_e*100)).toFixed(1),en=Math.max(Number(Ee)+3,Math.min(94,(Ae+_e)*.5/_e*100)).toFixed(1);Be=`radial-gradient(circle, transparent ${Ee}%, #000 ${en}%, transparent 100%)`}q.style.left=`${ee.x.toFixed(1)}px`,q.style.top=`${ee.y.toFixed(1)}px`,q.style.width=`${Ge.toFixed(1)}px`,q.style.height=`${Ge.toFixed(1)}px`,q.style.maskImage=Be,q.style.webkitMaskImage=Be,q.style.opacity=`${Math.min(1,ee.strength*1.15).toFixed(3)}`}},ye=ba(g,{onWavesFrame:Q=>{if(ue(Q),G||!Q||Q.length===0){B.current.size>0&&le();return}let V=me.current.layout;if(!V?.nodeMap)return;let Fe=new Set;for(let[Z,se]of V.nodeMap.entries()){let q=Y.current.get(Z);if(!q)continue;let ee=J(Z);if(!ee)continue;let U=0,_e=0,Ae=0,Ge=0,Be=1,Ee=0,en=!1;for(let Oe=0;Oe<Q.length;Oe++){let we=Q[Oe];if(we.originNodeId===Z){if(we.t===0&&we.chargeT>0){let De=Math.sin(we.chargeT*Math.PI*.5);Be=1-.085*De,Ee=De*.32,en=!0}else if(we.t>0&&we.t<.38){let De=we.t/.38;Be=1+.1*(Math.sin(De*Math.PI*1.12)*Math.pow(1-De,1.2))-.085*Math.pow(1-Math.min(1,De*4),2),Ee=Math.pow(1-De,1.6)*.42,en=!0}continue}if(we.r<=.5)continue;let We=ee.x-we.x,Ve=ee.y-we.y,Ye=Math.hypot(We,Ve);if(Ye<4)continue;let qe=Math.max(12,12.5*we.k),rn=Ye-we.r;if(Math.abs(rn)>qe*2.3)continue;let s=Math.exp(-((rn/qe)**2))*we.strength;if(s>.03){let De=We/Ye,xn=Ve/Ye,ke=4.2*s/Math.max(.6,ee.k||1);U+=De*ke,_e+=xn*ke,s>Ae&&(Ae=s,Ge=Math.atan2(xn,De)*180/Math.PI)}}if(Ae>.03||en){Fe.add(Z);let Oe=be.current.get(Z)||se;if(!T.current)if(Ae>.03){let we=1+.11*Ae,We=1-.06*Ae;q.setAttribute("transform",`translate(${(Oe.x+U).toFixed(2)}, ${(Oe.y+_e).toFixed(2)}) rotate(${Ge.toFixed(1)}) scale(${we.toFixed(3)}, ${We.toFixed(3)}) rotate(${(-Ge).toFixed(1)})`)}else q.setAttribute("transform",`translate(${Oe.x.toFixed(1)}, ${Oe.y.toFixed(1)}) scale(${Be.toFixed(3)})`);if(Ae>.12){let we=(1.4*Ae).toFixed(2),We=Math.min(.45,Ae*.52).toFixed(2);q.style.filter=`drop-shadow(${-we}px 0 0.9px rgba(226, 218, 206, ${We})) drop-shadow(${we}px 0 0.9px rgba(154, 190, 236, ${We}))`}else Ee>.04?q.style.filter=`brightness(${(1+Ee*.75).toFixed(2)})`:q.style.filter&&(q.style.filter="")}}for(let Z of B.current){if(Fe.has(Z))continue;let se=Y.current.get(Z);if(se&&(se.style.filter="",!T.current)){let q=be.current.get(Z)||V.nodeMap.get(Z);q&&se.setAttribute("transform",`translate(${q.x.toFixed(1)}, ${q.y.toFixed(1)})`)}}B.current=Fe}});P.current=ye,h.current=null;let Le=()=>{let Q=H.getBoundingClientRect();Q.width>0&&Q.height>0&&ye.resize(Q.width,Q.height)};Le();let xe=null;typeof ResizeObserver<"u"&&(xe=new ResizeObserver(Le),xe.observe(H));let Pe=0,fe=[],Xe=()=>{if(G||document.visibilityState==="hidden"||d.current||O.current)return;let{edges:Q,layout:V,highlightSet:Fe,adjacency:Z}=me.current;if(!Q||Q.length===0||!V?.nodeMap)return;let se=Q.filter(we=>V.nodeMap.has(we.source)&&V.nodeMap.has(we.target));if(se.length===0)return;let q=se.filter(we=>{let We=`${we.source}->${we.target}`,Ve=`${we.target}->${we.source}`;return!fe.includes(We)&&!fe.includes(Ve)}),ee=q.length>0?q:se,U=ee.filter(we=>{let We=V.nodeMap.get(we.source),Ve=V.nodeMap.get(we.target);return We?.tier==="core"||Ve?.tier==="core"||Fe.has(We?.path)||Fe.has(Ve?.path)}),_e=U.length>0&&Math.random()<.22?U:ee,Ae=_e[Math.floor(Math.random()*_e.length)],Ge=Math.random()<.5,Be=Ge?Ae.target:Ae.source,Ee=Ge?Ae.source:Ae.target;fe.push(`${Be}->${Ee}`),fe.length>5&&fe.shift();let en=Math.random(),Oe=se.length<5?en<.5?0:1:en<.35?0:en<.8?1:2;ye.spawnCascade({srcId:Be,dstId:Ee,resolveNode:J,maxHops:Oe,intensity:.82+Math.random()*.14,onArrive:h.current,nextHopPicker:(we,We)=>{let Ve=(Z.get(we)||[]).filter(qe=>qe!==We&&V.nodeMap.has(qe));if(Ve.length<=1)return Ve;let Ye=[...Ve];for(let qe=Ye.length-1;qe>0;qe--){let rn=Math.floor(Math.random()*(qe+1));[Ye[qe],Ye[rn]]=[Ye[rn],Ye[qe]]}return Ye.slice(0,Math.random()<.38?2:1)}})},_=Q=>{Pe=window.setTimeout(()=>{Xe();let V=Math.random()<.34?1100+Math.round(Math.random()*850):2700+Math.round(Math.random()*1700);_(V)},Q)};return G||_(480),()=>{window.clearTimeout(Pe),xe?.disconnect(),ye.dispose(),le(),N.current.forEach(Q=>Q.remove()),N.current=[],P.current=null,h.current=null}},[J]),(0,f.useEffect)(()=>{P.current?.clear?.()},[c]);let K=(0,f.useMemo)(()=>{let g=A||r;if(!g)return null;let H=new Set([g]);for(let G of ve)G.source===g&&H.add(G.target),G.target===g&&H.add(G.source);return H},[A,r,ve]),z=A?t.nodeMap.get(A):null,he=(0,f.useMemo)(()=>{let g=t.bounds,H=g.w/w,G=g.h/w,le=g.x+g.w/2-m.x,ue=g.y+g.h/2-m.y;return`${le-H/2} ${ue-G/2} ${H} ${G}`},[t.bounds,w,m]);(0,f.useEffect)(()=>{u(1),C({x:0,y:0})},[re]),(0,f.useEffect)(()=>{let g=$.current;if(!g)return;let H=G=>{G.preventDefault(),G.stopPropagation();let le=pa(G.deltaY,G.deltaMode,g.clientHeight);u(ue=>Math.max(.45,Math.min(2.6,Number((ue*le).toFixed(3)))))};return g.addEventListener("wheel",H,{capture:!0,passive:!1}),()=>g.removeEventListener("wheel",H,!0)},[]),(0,f.useEffect)(()=>{let g=r?t.nodeMap.get(r):null;g&&C({x:t.bounds.x+t.bounds.w/2-g.x,y:t.bounds.y+t.bounds.h/2-g.y})},[r,t]),(0,f.useEffect)(()=>{if(v)return v.current={fit:()=>{u(1),C({x:0,y:0})},zoomIn:()=>u(g=>Math.min(2.6,+(g*1.2).toFixed(2))),zoomOut:()=>u(g=>Math.max(.45,+(g/1.2).toFixed(2))),reset:()=>{u(1),C({x:0,y:0})}},()=>{v.current=null}},[v]);let Te=(0,f.useMemo)(()=>t.boxes.filter(g=>!g.isCoreGroup),[t.boxes]),Ce=(0,f.useMemo)(()=>t.boxes.filter(g=>g.isCoreGroup),[t.boxes]),Me=(0,f.useMemo)(()=>{let g=H=>{if(!H.length)return 0;let G=[...H].sort((le,ue)=>le-ue);return G[Math.floor(G.length/2)]};return["core","skill","external"].flatMap(H=>{let G=t.boxes.filter(ce=>ce.tier===H);if(G.length===0)return[];let le=G.map(ce=>H!=="core"?Math.hypot((ce.minX+ce.maxX)/2,(ce.minY+ce.maxY)/2):Math.max(Math.hypot(ce.minX,ce.minY),Math.hypot(ce.minX,ce.maxY),Math.hypot(ce.maxX,ce.minY),Math.hypot(ce.maxX,ce.maxY))+28),ue=g(le);return ue>24?[{tier:H,radius:ue}]:[]})},[t.boxes]);return(0,e.jsxs)("div",{ref:$,className:"plm-graph-wrap memory-graph-renderer",children:[(0,e.jsxs)("div",{className:"plm-graph-stage",children:[(0,e.jsxs)("svg",{ref:L,className:"plm-graph-svg",viewBox:he,preserveAspectRatio:"xMidYMid meet",onPointerDown:g=>{if(g.target.closest("g[data-node]"))return;let H=g.currentTarget.getScreenCTM()?.a||1;d.current={x:g.clientX,y:g.clientY,panX:m.x,panY:m.y,scale:H,moved:!1},g.currentTarget.setPointerCapture(g.pointerId)},onPointerMove:g=>{if(!d.current)return;let H=g.clientX-d.current.x,G=g.clientY-d.current.y;!d.current.moved&&Math.hypot(H,G)>5&&(d.current.moved=!0),d.current.moved&&C({x:d.current.panX+H/d.current.scale,y:d.current.panY+G/d.current.scale})},onPointerUp:g=>{let H=d.current?.moved;d.current=null,!H&&!g.target.closest("g[data-node]")&&x?.()},onPointerLeave:()=>{d.current=null},onPointerCancel:()=>{d.current=null},children:[pe&&(0,e.jsx)("defs",{children:(0,e.jsxs)("filter",{id:"plm-wave-lens",x:"0%",y:"0%",width:"100%",height:"100%",colorInterpolationFilters:"sRGB",children:[(0,e.jsx)("feImage",{href:pe,result:"lensMap",preserveAspectRatio:"none"}),(0,e.jsx)("feDisplacementMap",{in:"SourceGraphic",in2:"lensMap",scale:"20",xChannelSelector:"R",yChannelSelector:"G"})]})}),(0,e.jsxs)("g",{children:[[...Te,...Ce].map((g,H)=>(0,e.jsxs)("g",{className:"plm-graph-region-group",style:{animationDelay:`${Math.min(H*28,120)}ms`},children:[(0,e.jsx)("rect",{className:"memory-graph-region",x:g.minX,y:g.minY,width:Math.max(24,g.maxX-g.minX),height:Math.max(24,g.maxY-g.minY),rx:"2",fill:"none",stroke:(g.isCoreGroup,"var(--memory-scene-boundary)"),strokeWidth:"1"}),(0,e.jsx)("text",{x:g.minX+6,y:g.minY-8,fill:"var(--memory-scene-fg-dim)",fontSize:"11.5",fontWeight:"700",letterSpacing:"0.06em",children:g.name})]},`plate-${g.name}`)),(0,e.jsx)("g",{className:"plm-graph-edges-layer",children:ve.map((g,H)=>{let G=t.nodeMap.get(g.source),le=t.nodeMap.get(g.target);if(!G||!le)return null;let ue=A||r,ce=!!(ue&&(g.source===ue||g.target===ue)),ye=!!(ue&&!ce),Le=T.current?be.current.get(g.source):null,xe=T.current?be.current.get(g.target):null;return(0,e.jsx)("line",{ref:Pe=>{Pe?Se.current.set(H,Pe):Se.current.delete(H)},x1:(Le?Le.x:G.x).toFixed(1),y1:(Le?Le.y:G.y).toFixed(1),x2:(xe?xe.x:le.x).toFixed(1),y2:(xe?xe.y:le.y).toFixed(1),stroke:ce?"var(--memory-scene-accent)":"var(--memory-scene-fg-dim)",strokeWidth:ce?1.2:.85,strokeOpacity:ye?.05:ce?.45:.2,strokeLinecap:"round",pointerEvents:"none",style:{transition:"stroke 260ms cubic-bezier(0.22, 1, 0.36, 1), stroke-opacity 260ms cubic-bezier(0.22, 1, 0.36, 1), stroke-width 260ms cubic-bezier(0.22, 1, 0.36, 1)"}},H)})}),[...t.nodeMap.values()].map(g=>{let H=A===g.id,G=te.has(g.path),le=r===g.id,ue=p.has(g.id),ce=K&&!K.has(g.id)&&!ue&&!G,ye=String(g.label||g.path||"\u672A\u547D\u540D"),Le=g.kind==="aggregate",xe=ye.length>10?`${ye.slice(0,9)}\u2026`:ye,Pe=()=>{Le&&(de.current={x:g.x,y:g.y}),b?.(g.id)},fe=T.current?be.current.get(g.id):null,Xe=fe?`translate(${fe.x.toFixed(2)}, ${fe.y.toFixed(2)}) scale(${(fe.scale??1).toFixed(3)})`:`translate(${g.x.toFixed(1)}, ${g.y.toFixed(1)})`;return(0,e.jsxs)("g",{ref:_=>{_?Y.current.set(g.id,_):Y.current.delete(g.id)},"data-node":g.id,"data-selection-state":le?"selected":H?"hover":"idle",transform:Xe,role:"button",tabIndex:0,"aria-label":Le?`${ye}\uFF0C\u5305\u542B ${g.aggregateCount} \u6761\u8BB0\u5FC6`:`${ye}\uFF0C${g.path||""}`,"aria-pressed":le,style:{cursor:"pointer",opacity:ce?.22:1,transition:"opacity 260ms cubic-bezier(0.22, 1, 0.36, 1)"},onMouseEnter:()=>D(g.id),onMouseLeave:()=>D(null),onFocus:()=>D(g.id),onBlur:()=>D(null),onKeyDown:_=>{(_.key==="Enter"||_.key===" ")&&(_.preventDefault(),Pe())},onClick:Pe,onDoubleClick:_=>{_.stopPropagation(),!Le&&g.path&&I?.(g.path)},children:[(0,e.jsx)("title",{children:Le?`${ye} \xB7 ${g.aggregateCount} \u6761\u8BB0\u5FC6\uFF08\u70B9\u51FB\u5C55\u5F00\uFF09`:`${ye} \xB7 ${g.path||""}\uFF08\u53CC\u51FB\u6253\u5F00\uFF09`}),(0,e.jsx)("circle",{r:Math.max(g.r+6,16),fill:"transparent",pointerEvents:"all"}),G&&(0,e.jsx)("circle",{r:g.r+4.5,fill:"none",stroke:"var(--memory-scene-accent)",strokeWidth:"1.25",opacity:"0.78"}),(H||le)&&(0,e.jsx)("circle",{r:g.r+(Le?6:4),fill:"none",stroke:fo(g.tier),strokeWidth:"1.15",opacity:"0.72"}),Le?(0,e.jsxs)("g",{className:"plm-agg-capsule",children:[(0,e.jsx)("circle",{r:g.r+3.4,fill:"none",stroke:le||H||ue?"var(--memory-scene-accent)":"var(--memory-scene-ring)",strokeWidth:"0.9",strokeOpacity:le||H||ue?.78:.42,style:{transition:"stroke 220ms ease, stroke-opacity 220ms ease"}}),[0,120,240].map(_=>{let Q=(_-45)*Math.PI/180,V=g.r+3.4;return(0,e.jsx)("circle",{cx:(Math.cos(Q)*V).toFixed(2),cy:(Math.sin(Q)*V).toFixed(2),r:"1.35",fill:le||H||ue?"var(--memory-scene-accent)":"var(--memory-scene-fg-muted)",opacity:le||H||ue?.95:.72,pointerEvents:"none"},_)}),(0,e.jsx)("circle",{r:g.r,fill:ya(g.tier,!0),stroke:le||ue?"var(--memory-scene-accent)":"var(--memory-scene-ring)",strokeWidth:le||ue?1.8:1.15,style:{transition:"stroke 220ms ease, stroke-width 220ms ease"}}),(0,e.jsx)("text",{y:"3.3",textAnchor:"middle",fill:"var(--memory-scene-fg)",fontSize:"8.5",fontWeight:"700",fontFamily:"var(--plm-mono)",pointerEvents:"none",children:xa(g.aggregateCount)})]}):(0,e.jsx)("circle",{r:g.r,fill:ya(g.tier,!1),stroke:le||ue?"var(--memory-scene-accent)":"var(--memory-scene-ring)",strokeWidth:le||ue?2:1,style:{transition:"stroke 220ms ease, stroke-width 220ms ease"}}),(0,e.jsx)("text",{y:g.r+(Le?14.5:12),textAnchor:"middle",fill:H||G||le||ue?"var(--memory-scene-fg)":"var(--memory-scene-fg-muted)",fontWeight:H||G||le?"600":"400",fontSize:"9",pointerEvents:"none",children:xe})]},g.id)})]},c)]}),(0,e.jsx)("div",{ref:S,className:"plm-arrival-overlay","aria-hidden":"true"}),(0,e.jsx)("canvas",{ref:y,className:"plm-prismatic-canvas","aria-hidden":"true"})]}),z&&(0,e.jsxs)("div",{className:"plm-hover-card","data-visualization":"hover-readout",children:[(0,e.jsx)("div",{className:"plm-hover-card-path",children:z.path||z.group}),(0,e.jsx)("div",{className:"plm-hover-card-title",children:z.label||z.path||"\u8BB0\u5FC6\u533A\u57DF"}),z.description&&(0,e.jsx)("div",{style:{color:"var(--plm-topo-ink-2)",fontSize:11,marginBottom:3},children:z.description}),(0,e.jsx)("div",{className:"plm-hover-card-meta",children:z.kind==="aggregate"?`${xa(z.aggregateCount)} \u7BC7\u8BB0\u5FC6 \xB7 \u70B9\u51FB\u4E0B\u94BB`:`${z.tier==="core"?"\u6838\u5FC3\u8BB0\u5FC6":z.tier==="skill"?"\u6280\u80FD":"\u5916\u90E8\u8BB0\u5FC6"} \xB7 ${z.bodyChars??z.chars} \u5B57${z.limit?` / ${z.limit}`:""} \xB7 \u53CC\u51FB\u6253\u5F00`})]}),(0,e.jsxs)("div",{className:"plm-letta-legend","aria-label":"\u56FE\u8C31\u56FE\u4F8B",children:[(0,e.jsxs)("div",{className:"plm-letta-legend-col",children:[(0,e.jsx)("div",{className:"plm-letta-legend-head",children:"\u8282\u70B9"}),(0,e.jsxs)("div",{className:"plm-letta-legend-row",children:[(0,e.jsx)("span",{className:"plm-letta-dot-slot",children:(0,e.jsx)("i",{className:"plm-letta-dot",style:{width:10,height:10,background:"var(--memory-scene-core-fill)"}})}),(0,e.jsx)("span",{children:"\u6838\u5FC3"})]}),(0,e.jsxs)("div",{className:"plm-letta-legend-row",children:[(0,e.jsx)("span",{className:"plm-letta-dot-slot",children:(0,e.jsx)("i",{className:"plm-letta-dot",style:{width:10,height:10,background:"var(--memory-scene-external-fill)"}})}),(0,e.jsx)("span",{children:"\u5916\u90E8"})]}),(0,e.jsxs)("div",{className:"plm-letta-legend-row",children:[(0,e.jsx)("span",{className:"plm-letta-dot-slot",children:(0,e.jsx)("i",{className:"plm-letta-dot",style:{width:10,height:10,background:"var(--memory-scene-skill-fill)"}})}),(0,e.jsx)("span",{children:"\u6280\u80FD"})]})]}),(0,e.jsxs)("div",{className:"plm-letta-legend-col",children:[(0,e.jsx)("div",{className:"plm-letta-legend-head",children:"\u6587\u4EF6\u957F\u5EA6"}),(0,e.jsxs)("div",{className:"plm-letta-legend-row",children:[(0,e.jsx)("span",{className:"plm-letta-dot-slot",children:(0,e.jsx)("i",{className:"plm-letta-dot",style:{width:18,height:18,background:"var(--memory-scene-external-fill)"}})}),(0,e.jsx)("span",{children:"10k"})]}),(0,e.jsxs)("div",{className:"plm-letta-legend-row",children:[(0,e.jsx)("span",{className:"plm-letta-dot-slot",children:(0,e.jsx)("i",{className:"plm-letta-dot",style:{width:14,height:14,background:"var(--memory-scene-external-fill)"}})}),(0,e.jsx)("span",{children:"5k"})]}),(0,e.jsxs)("div",{className:"plm-letta-legend-row",children:[(0,e.jsx)("span",{className:"plm-letta-dot-slot",children:(0,e.jsx)("i",{className:"plm-letta-dot",style:{width:10,height:10,background:"var(--memory-scene-external-fill)"}})}),(0,e.jsx)("span",{children:"0k"})]})]}),(0,e.jsxs)("div",{className:"plm-letta-legend-col",children:[(0,e.jsx)("div",{className:"plm-letta-legend-head",children:"\u5730\u56FE"}),(0,e.jsxs)("div",{className:"plm-letta-legend-row",children:[(0,e.jsx)("span",{className:"plm-letta-line-sample"}),(0,e.jsx)("span",{children:"\u5F15\u7528"})]}),(0,e.jsxs)("div",{className:"plm-letta-legend-row",children:[(0,e.jsx)("span",{className:"plm-letta-box-sample"}),(0,e.jsx)("span",{children:"\u5206\u7EC4"})]})]})]}),(0,e.jsxs)("div",{className:"plm-letta-zoom",role:"group","aria-label":"\u56FE\u8C31\u7F29\u653E",children:[(0,e.jsx)("button",{type:"button",title:"\u653E\u5927",onClick:()=>v?.current?.zoomIn?.(),children:"+"}),(0,e.jsx)("button",{type:"button",title:"\u7F29\u5C0F",onClick:()=>v?.current?.zoomOut?.(),children:"\u2212"}),(0,e.jsx)("button",{type:"button",className:"is-small-txt",title:"\u9002\u914D\u753B\u5E03",onClick:()=>v?.current?.fit?.(),children:"FIT"})]})]})}function ho({bodyId:n,graph:t,files:i,highlightedPaths:r,externalFocusPath:p="",loadError:c,loading:b,onRetry:I,onOpenFile:x}){let[v,w]=(0,f.useState)(""),[u,m]=(0,f.useState)("all"),[C,A]=(0,f.useState)([]),[D,d]=(0,f.useState)(""),[$,L]=(0,f.useState)({}),y=(0,f.useRef)(null),P=(0,f.useMemo)(()=>[...new Set((t?.nodes||[]).map(J=>J.group||"OTHER"))].sort((J,K)=>{let z=dt.indexOf(J),he=dt.indexOf(K);return z>=0&&he>=0?z-he:z>=0?-1:he>=0?1:J.localeCompare(K)}),[t]),O=(0,f.useMemo)(()=>{let E=(t?.nodes||[]).filter(z=>u==="all"||(z.group||"OTHER")===u),J=new Set(E.map(z=>z.id)),K=(t?.edges||[]).filter(z=>J.has(z.source)&&J.has(z.target));return{nodes:E,edges:K}},[t,u]),Y=(0,f.useMemo)(()=>fa(O),[O]),S=(0,f.useMemo)(()=>ga(O,Y,C),[O,Y,C]),h=(0,f.useMemo)(()=>S.nodes.filter(J=>J.kind==="aggregate"&&Array.isArray(J.memberItems)&&J.memberItems.length>0).map(J=>`${J.id}:${J.clusterHash||""}`).join("|"),[S.nodes]);(0,f.useEffect)(()=>{if(!n||!h)return;let E=S.nodes.filter(K=>K.kind==="aggregate"&&Array.isArray(K.memberItems)&&K.memberItems.length>0).filter(K=>!$[K.clusterHash||K.id]).map(K=>({id:K.id,hash:K.clusterHash||K.id,group:K.group,items:K.memberItems}));if(E.length===0)return;let J=!0;return F("memory:summarizeClusters",{bodyId:n,clusters:E}).then(K=>{!J||!K?.summaries||L(z=>{let he={...z};for(let Te of E){let Ce=K.summaries[Te.id];Ce?.label&&(he[Te.hash]=Ce)}return he})}).catch(()=>{}),()=>{J=!1}},[n,h]);let N=(0,f.useMemo)(()=>({...S,nodes:S.nodes.map(E=>{if(E.kind!=="aggregate")return E;let J=$[E.clusterHash||E.id];return J?{...E,label:J.label||E.label,description:J.summary||E.description}:E})}),[S,$]),B=(0,f.useMemo)(()=>new Map(i.map(E=>[E.path,E])),[i]),T=(0,f.useMemo)(()=>sa(N.nodes,B),[N,B]),pe=(0,f.useMemo)(()=>p?[...new Set([...r||[],p])]:r,[r,p]),Se=v.trim().toLocaleLowerCase(),be=(0,f.useMemo)(()=>Se?O.nodes.filter(E=>[E.label,E.path,E.description].some(J=>String(J||"").toLocaleLowerCase().includes(Se))):[],[Se,O]),de=(0,f.useMemo)(()=>new Set(be.map(E=>E.id)),[be]),me=O.nodes.find(E=>E.id===D)||null;(0,f.useEffect)(()=>{let E=N.expandedPath;(E.length!==C.length||E.some((J,K)=>J!==C[K]))&&A(E)},[C,N]),(0,f.useEffect)(()=>{D&&!O.nodes.some(E=>E.id===D)&&d("")},[D,O]);let te=E=>{E&&(A(Y.pathByNodeId.get(E.id)?.slice(0,-1)||[]),d(E.id))},ve=E=>{if(Y.aggregateIds.has(E)){A([...N.expandedPath,E]),d("");return}d(E)},re=E=>{w(E);let J=E.trim().toLocaleLowerCase();if(!J){d(""),A([]);return}let K=O.nodes.find(z=>[z.label,z.path,z.description].some(he=>String(he||"").toLocaleLowerCase().includes(J)));K?te(K):(d(""),A([]))},$e=E=>{A(N.expandedPath.slice(0,E)),d("")};return(0,e.jsx)("div",{className:"plm-pane memory-graph-pane","data-visualization":"graph-console",children:(0,e.jsxs)("div",{className:"memory-graph-surface","data-visualization":"view-stage",children:[(0,e.jsx)("div",{className:"plm-canvas-float-top",children:(0,e.jsxs)("div",{className:"plm-canvas-float-group",children:[(0,e.jsx)("input",{type:"search",className:"plm-float-input",value:v,onChange:E=>re(E.target.value),placeholder:"\u641C\u7D22\u8BB0\u5FC6\u8282\u70B9\u2026","aria-label":"\u641C\u7D22\u8BB0\u5FC6\u8282\u70B9"}),(0,e.jsxs)("select",{className:"plm-float-select",value:u,onChange:E=>{m(E.target.value),A([]),d("")},"aria-label":"\u6309\u5206\u7C7B\u7B5B\u9009\u56FE\u8C31",children:[(0,e.jsx)("option",{value:"all",children:"\u5168\u90E8\u5206\u7C7B"}),P.map(E=>(0,e.jsx)("option",{value:E,children:E},E))]}),me&&(0,e.jsxs)("button",{type:"button",className:"plm-btn plm-btn-sm",style:{height:28,background:"color-mix(in srgb, var(--memory-scene-canvas) 92%, transparent)"},onClick:()=>x(me.path),children:["\u6253\u5F00 ",me.label||me.path]})]})}),N.breadcrumbs.length>1&&(0,e.jsx)("nav",{className:"plm-float-crumb-bar","aria-label":"\u56FE\u8C31\u5C42\u7EA7",children:N.breadcrumbs.map((E,J)=>(0,e.jsxs)(f.default.Fragment,{children:[J>0&&(0,e.jsx)("span",{"aria-hidden":"true",children:"/"}),(0,e.jsx)("button",{type:"button",className:J===N.breadcrumbs.length-1?"is-current":"",onClick:()=>$e(J),children:E.label})]},E.id||"overview"))}),O.nodes.length===0?(0,e.jsxs)("div",{className:"memory-graph-empty",role:c?"alert":"status",children:[(0,e.jsx)("strong",{children:b?"\u6B63\u5728\u52A0\u8F7D\u8BB0\u5FC6\u56FE\u8C31":c?"\u56FE\u8C31\u52A0\u8F7D\u5931\u8D25":"\u8FD8\u6CA1\u6709\u53EF\u5C55\u793A\u7684\u8BB0\u5FC6"}),(0,e.jsx)("span",{children:b?"\u6B63\u5728\u6574\u7406\u8282\u70B9\u4E0E\u6700\u8FD1\u66F4\u6539\u2026":c||"\u6DFB\u52A0\u6216\u5BFC\u5165\u8BB0\u5FC6\u540E\uFF0C\u5206\u7C7B\u56FE\u8C31\u4F1A\u663E\u793A\u5728\u8FD9\u91CC\u3002"}),!b&&c&&(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:I,children:"\u91CD\u8BD5"})]}):(0,e.jsx)(go,{graph:N,layout:T,highlightedPaths:pe,matchingNodeIds:de,selectedNodeId:D,bloomKey:`${u}:${N.expandedPath.join("/")||"root"}`,onSelectNode:ve,onOpenFile:x,onBackgroundClick:()=>{N.expandedPath.length>0?$e(N.expandedPath.length-1):D&&d("")},graphControlsRef:y})]})})}function ct(n=""){let t=String(n||"").replace(/\\/g,"/").split("/"),i=[];for(let r of t)!r||r==="."||(r===".."?i.length>0&&i.pop():i.push(r));return i.join("/")}function St(n="",t="",i=null){let r=String(n||"").trim(),p=r.indexOf("#"),c=(p>=0?r.slice(0,p):r).trim(),b=p>=0?r.slice(p+1):"";if(!c)return{resolved:"",exists:!1,tier:"external",anchor:b};let I=ct(t),x=I.includes("/")?I.slice(0,I.lastIndexOf("/")):"",v=c.startsWith("/")?ct(c.slice(1)):ct(x?`${x}/${c}`:c),w=ct(c.replace(/^\.?\//,"")),u=[v];if(v.endsWith(".md")||u.push(`${v}.md`),w&&w!==v&&(u.push(w),w.endsWith(".md")||u.push(`${w}.md`)),i&&i.size>0)for(let m of u){let C=i.get(m);if(C)return{resolved:C.path,exists:!0,tier:C.tier||"external",anchor:b}}return{resolved:v||w,exists:!1,tier:"external",anchor:b}}function vo(n=""){let t=String(n||"").match(/@@\s+-\d+(?:,\d+)?\s+\+(\d+)(?:,\d+)?\s+@@/);if(!t)return String(n||"").trim();let i=Number(t[1]||1);return i<=1?"File start":`${i-1} unmodified lines`}function bo(n,t,i,r){let p=String(n??""),c=/(\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)|\[\[([^\]]+)\]\]|\*\*[^*]+\*\*)/g,b=[],I=0,x,v=0;for(;(x=c.exec(p))!==null;){x.index>I&&b.push(p.slice(I,x.index));let w=x[0];if(w.startsWith("**"))b.push((0,e.jsx)("span",{className:"plm-diff-bold",children:w},v++));else if(x[4]){let[u]=x[4].split("|"),m=St(u,t,i),C=`plm-diff-link ${m.exists?m.tier==="core"?"is-core":"":"is-missing"}`;b.push((0,e.jsx)("button",{type:"button",className:C,title:m.exists?`\u8DF3\u8F6C\u5230 ${m.resolved}`:`\u672A\u627E\u5230\u8BB0\u5FC6\u6587\u4EF6\uFF1A${m.resolved}`,onClick:A=>{A.stopPropagation(),m.resolved&&r?.(m.resolved)},children:w},v++))}else{let u=x[3];if(/^(https?:|mailto:)/i.test(u))b.push(w);else{let m=St(u,t,i),C=`plm-diff-link ${m.exists?m.tier==="core"?"is-core":"":"is-missing"}`;b.push((0,e.jsx)("button",{type:"button",className:C,title:m.exists?`\u8DF3\u8F6C\u5230 ${m.resolved}`:`\u672A\u627E\u5230\u8BB0\u5FC6\u6587\u4EF6\uFF1A${m.resolved}`,onClick:A=>{A.stopPropagation(),m.resolved&&r?.(m.resolved)},children:w},v++))}}I=x.index+w.length}return I===0?p:(I<p.length&&b.push(p.slice(I)),b)}function yo(n={}){let t=String(n.message||"").toLowerCase();return t.startsWith("dream")||t.includes("reflection")||t.includes("\u68A6\u5883")?{key:"dream",label:"Dreaming",cls:"is-dream"}:t.startsWith("scribe")||t.includes("\u6F5C\u610F\u8BC6")||t.includes("\u5FAE\u6C89\u6DC0")?{key:"scribe",label:"Scribe",cls:"is-scribe"}:t.startsWith("import")||t.includes("\u5BFC\u5165")||t.includes("\u5F52\u5E76")?{key:"import",label:"Import",cls:"is-import"}:t.startsWith("rollback")||t.includes("\u6062\u590D")||t.includes("\u56DE\u6EDA")?{key:"rollback",label:"Rollback",cls:"is-rollback"}:{key:"manual",label:"Manual",cls:""}}function xo({files:n=[],fileMetaMap:t=null,expandedFiles:i,toggleFileExpand:r,onOpenFile:p,onRollbackFile:c,rollbackHash:b,rollingBack:I,setRollingBack:x,onQuickFeedback:v}){let[w,u]=(0,f.useState)(""),[m,C]=(0,f.useState)(""),[A,D]=(0,f.useState)(!1);return(n||[]).map(d=>{let $=i.has(d.path),L=w===d.path;return(0,e.jsxs)("div",{className:"plm-diff-item",children:[(0,e.jsxs)("div",{className:"plm-diff-item-head",onClick:()=>r(d.path),children:[(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:7,minWidth:0,flex:1},children:[(0,e.jsx)("span",{style:{fontSize:10,color:"var(--plm-topo-ink-3)",width:10,flexShrink:0},children:$?"\u25BE":"\u25B8"}),(0,e.jsx)("span",{className:"plm-diff-path",title:d.path,children:d.path})]}),(0,e.jsxs)("div",{className:"plm-diff-head-actions",children:[(0,e.jsxs)("span",{style:{display:"inline-flex",gap:5,marginRight:4,fontSize:11,fontFamily:"var(--plm-mono)",fontVariantNumeric:"tabular-nums"},children:[d.additions>0&&(0,e.jsxs)("span",{style:{color:"var(--plm-topo-ok)"},children:["+",d.additions]}),d.deletions>0&&(0,e.jsxs)("span",{style:{color:"var(--plm-topo-alert)"},children:["\u2212",d.deletions]})]}),p&&(0,e.jsx)("button",{type:"button",className:"plm-diff-act-btn",title:"\u6253\u5F00\u5E76\u7F16\u8F91\u6B64\u6587\u4EF6","aria-label":"\u7F16\u8F91\u6587\u4EF6",onClick:y=>{y.stopPropagation(),p(d.path)},children:(0,e.jsxs)("svg",{width:"13",height:"13",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,e.jsx)("path",{d:"M12 20h9"}),(0,e.jsx)("path",{d:"M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"})]})}),d.status!=="deleted"&&c&&b&&(0,e.jsx)("button",{type:"button",className:"plm-diff-act-btn",title:I===d.path?"\u6B63\u5728\u6062\u590D\u2026":"\u56DE\u6EDA\u6B64\u6587\u4EF6\u5230\u5F53\u524D\u7248\u672C","aria-label":"\u56DE\u6EDA\u6B64\u6587\u4EF6",disabled:I===d.path,onClick:async y=>{y.stopPropagation(),x(d.path);try{await c(d.path,b)}finally{x("")}},children:(0,e.jsxs)("svg",{width:"13",height:"13",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,e.jsx)("path",{d:"M3 7v6h6"}),(0,e.jsx)("path",{d:"M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"})]})}),v&&(0,e.jsx)("button",{type:"button",className:`plm-diff-act-btn ${L?"is-active":""}`,title:"\u9488\u5BF9\u6B64\u6539\u52A8\u8BB0\u5F55\u4E00\u6761\u77EB\u6B63\u89C4\u5219","aria-label":"\u8BB0\u5F55\u77EB\u6B63\u89C4\u5219",onClick:y=>{y.stopPropagation(),u(L?"":d.path),C("")},children:(0,e.jsx)("svg",{width:"13",height:"13",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round",children:(0,e.jsx)("path",{d:"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"})})})]})]}),L&&(0,e.jsxs)("form",{className:"plm-inline-correct",onSubmit:async y=>{if(y.preventDefault(),!!m.trim()){D(!0);try{await v(m.trim(),`\u6587\u4EF6 ${d.path}`),C(""),u("")}finally{D(!1)}}},children:[(0,e.jsx)("input",{placeholder:`\u6307\u51FA ${d.path} \u54EA\u91CC\u5199\u504F\u4E86\uFF0C\u6C89\u6DC0\u4E3A\u77EB\u6B63\u89C4\u5219\u2026`,value:m,onChange:y=>C(y.target.value),autoFocus:!0}),(0,e.jsx)("button",{type:"submit",className:"plm-btn plm-btn-primary plm-btn-sm",disabled:A||!m.trim(),children:A?"\u4FDD\u5B58\u2026":"\u8BB0\u5165\u89C4\u5219"})]}),$&&(0,e.jsx)("div",{className:"plm-diff-body",children:(d.lines||[]).slice(0,180).map((y,P)=>(0,e.jsx)("div",{className:`plm-diff-line ${y.type}`,children:y.type==="hunk"?(0,e.jsx)("span",{children:vo(y.text)}):(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("span",{className:"plm-ln",children:y.newNum??y.oldNum??""}),(0,e.jsx)("span",{style:{flex:1,minWidth:0},children:bo(y.text,d.path,t,p)})]})},P))})]},d.path)})}function wa(n){return xo(n)}function wo({bodyId:n,history:t,fileMetaMap:i=null,dreams:r=[],pendingAudits:p=[],feedbackList:c=[],overLimitFiles:b=[],onRefresh:I,onOpenFile:x,onRollbackFile:v,onCommitFilesChange:w,onApproveDream:u,onRejectDream:m,onRunDream:C,onApplyAudit:A,onRejectAudit:D,onAddFeedback:d,onDeleteFeedback:$,onOpenAuditModal:L}){let y=t?.commits||[],P=(0,f.useMemo)(()=>r.filter(_=>_.status==="pending_review"),[r]),[O,Y]=(0,f.useState)("history"),[S,h]=(0,f.useState)(""),[N,B]=(0,f.useState)(y[0]?.hash||""),[T,pe]=(0,f.useState)(null),[Se,be]=(0,f.useState)(()=>new Set),[de,me]=(0,f.useState)(""),[te,ve]=(0,f.useState)(!1),[re,$e]=(0,f.useState)(0),[E,J]=(0,f.useState)("idle"),[K,z]=(0,f.useState)(""),[he,Te]=(0,f.useState)(()=>new Set),[Ce,Me]=(0,f.useState)(""),[g,H]=(0,f.useState)(""),[G,le]=(0,f.useState)(!1),ue=(0,f.useMemo)(()=>S?y.filter(_=>String(_.date||_.isoDate||"").startsWith(S)):y,[y,S]);(0,f.useEffect)(()=>{let _=ue.length>0?ue:y;_.length>0&&(!N||!_.some(Q=>Q.hash===N))?B(_[0].hash):_.length===0&&(B(""),pe(null),J("idle"),O==="history"&&w?.([]))},[y,ue,N,O]),(0,f.useEffect)(()=>{if(P.length>0&&(!K||!P.some(_=>_.id===K))){z(P[0].id);let _=P[0]?.files?.[0]?.path;Te(_?new Set([_]):new Set)}else P.length===0&&z("")},[P,K]);let ce=P.find(_=>_.id===K)||P[0]||null;(0,f.useEffect)(()=>{if(O==="pending"){let _=(ce?.files||[]).map(Q=>Q.path);w?.(_)}else if(O==="history"){let _=(T?.files||[]).map(Q=>Q.path);w?.(_)}else w?.([])},[O,ce,T]),(0,f.useEffect)(()=>{if(!N)return;let _=!0;return pe(null),J("loading"),F("memory:commitDiff",{bodyId:n,hash:N}).then(Q=>{if(!_)return;pe(Q),J("ready"),ve(!1);let V=(Q?.files||[]).map(Z=>Z.path);O==="history"&&w?.(V);let Fe=V[0];be(Fe?new Set([Fe]):new Set)}).catch(()=>{_&&(pe(null),J("error"),be(new Set),O==="history"&&w?.([]))}),()=>{_=!1}},[n,N,re]);let ye=_=>{be(Q=>{let V=new Set(Q);return V.has(_)?V.delete(_):V.add(_),V})},Le=_=>{Te(Q=>{let V=new Set(Q);return V.has(_)?V.delete(_):V.add(_),V})},xe=()=>{let _=T?.hash||T?.shortHash;if(_)try{navigator.clipboard?.writeText(_),ve(!0),setTimeout(()=>ve(!1),1600)}catch{}},Pe=(0,f.useMemo)(()=>{let _=t?.heatmap?.cells||[],Q=[],V=[];for(let Z of _)Z.dow===0&&V.length>0&&(Q.push(V),V=[]),V.push(Z);V.length>0&&Q.push(V);let Fe=-1;return Q.map(Z=>{let se=Z[0]?.month,q=se!==void 0&&se!==Fe;return q&&(Fe=se),{cells:Z,label:q?mo[se]:""}})},[t]),fe=T?yo(T):null,Xe=P.length+p.length+b.length;return(0,e.jsxs)("div",{className:"plm-deck-pane",children:[(0,e.jsxs)("div",{className:"plm-deck-tabs",children:[(0,e.jsxs)("div",{className:"plm-deck-tab-group",role:"tablist","aria-label":"\u8BB0\u5FC6\u6F14\u5316\u4E0E\u77EB\u6B63",children:[(0,e.jsx)("button",{type:"button",role:"tab","aria-selected":O==="history",className:`plm-deck-tab ${O==="history"?"is-active":""}`,onClick:()=>Y("history"),children:(0,e.jsx)("span",{children:"\u6700\u8FD1\u7684\u5185\u5B58\u66F4\u6539"})}),(0,e.jsxs)("button",{type:"button",role:"tab","aria-selected":O==="pending",className:`plm-deck-tab ${O==="pending"?"is-active":""}`,onClick:()=>Y("pending"),children:[(0,e.jsx)("span",{children:"\u5F85\u5BA1\u77EB\u6B63"}),Xe>0&&(0,e.jsx)("span",{className:"plm-deck-count is-alert",children:Xe})]}),(0,e.jsxs)("button",{type:"button",role:"tab","aria-selected":O==="rules",className:`plm-deck-tab ${O==="rules"?"is-active":""}`,onClick:()=>Y("rules"),children:[(0,e.jsx)("span",{children:"\u77EB\u6B63\u89C4\u5219"}),c.length>0&&(0,e.jsx)("span",{className:"plm-deck-count",children:c.length})]})]}),(0,e.jsx)("button",{type:"button",className:"plm-deck-icon-btn",onClick:I,title:"\u5237\u65B0\u6F14\u5316\u8BB0\u5F55","aria-label":"\u5237\u65B0",children:(0,e.jsxs)("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,e.jsx)("path",{d:"M21 12a9 9 0 1 1-2.64-6.36"}),(0,e.jsx)("polyline",{points:"21 3 21 9 15 9"})]})})]}),(0,e.jsxs)("div",{className:"plm-deck-body",children:[O==="history"&&(0,e.jsxs)(e.Fragment,{children:[P.length>0&&(0,e.jsxs)("div",{className:"plm-pending-banner",children:[(0,e.jsxs)("span",{children:["\u68C0\u6D4B\u5230 ",(0,e.jsx)("strong",{children:P.length})," \u6761\u68A6\u5883\u5F85\u5BA1\u53D8\u66F4\u7B49\u5F85\u786E\u8BA4"]}),(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>Y("pending"),children:"\u524D\u5F80\u5BA1\u6838 Diff \u2192"})]}),(0,e.jsxs)("div",{className:"plm-deck-heatmap",children:[(()=>{let se=Math.max(380,30+Pe.length*14+4),q=116,ee=["var(--plm-heat-0)","var(--plm-heat-1)","var(--plm-heat-2)","var(--plm-heat-3)","var(--plm-heat-4)"];return(0,e.jsxs)("svg",{className:"plm-heatmap-svg",viewBox:`0 0 ${se} ${q}`,role:"img","aria-label":"\u8FD1 6 \u4E2A\u6708\u8BB0\u5FC6\u6F14\u5316\u70ED\u529B\u56FE",children:[Pe.map((U,_e)=>U.label?(0,e.jsx)("text",{x:30+_e*14,y:11,fontSize:"10",fill:"var(--plm-topo-ink-2)",children:U.label},`m-${_e}`):null),[[1,"Mon"],[3,"Wed"],[5,"Fri"]].map(([U,_e])=>(0,e.jsx)("text",{x:25,y:16+U*14+9,textAnchor:"end",fontSize:"10",fill:"var(--plm-topo-ink-2)",children:_e},_e)),Pe.map((U,_e)=>U.cells.map(Ae=>{let Ge=Number.isInteger(Ae.dow)?Ae.dow:0,Be=S===Ae.date;return(0,e.jsx)("rect",{x:30+_e*14,y:16+Ge*14,width:11,height:11,rx:"2",fill:ee[Math.max(0,Math.min(4,Ae.level||0))],stroke:Be?"var(--plm-topo-ink)":"none",strokeWidth:Be?1.4:0,className:Ae.count>0?"is-clickable":void 0,onClick:()=>{Ae.count>0&&h(Ee=>Ee===Ae.date?"":Ae.date)},children:(0,e.jsx)("title",{children:`${Ae.date}\uFF1A${Ae.count} \u6B21\u8BB0\u5FC6\u66F4\u6539`})},Ae.date)}))]})})(),(0,e.jsxs)("div",{className:"plm-heatmap-foot",children:[(0,e.jsx)("span",{children:S?(0,e.jsxs)(e.Fragment,{children:["\u5DF2\u7B5B\u9009 ",S," ",(0,e.jsx)("button",{type:"button",style:{border:0,background:"none",color:"var(--plm-topo-amber)",cursor:"pointer",padding:0,fontSize:11},onClick:()=>h(""),children:"\u6E05\u9664"})]}):`${t?.totalLast6Months??y.length} changes in the last 6 months`}),(0,e.jsxs)("span",{className:"plm-heatmap-scale",children:[(0,e.jsx)("span",{children:"Less"}),(0,e.jsx)("span",{className:"plm-heatmap-swatch",style:{background:"var(--plm-heat-0)"}}),(0,e.jsx)("span",{className:"plm-heatmap-swatch",style:{background:"var(--plm-heat-1)"}}),(0,e.jsx)("span",{className:"plm-heatmap-swatch",style:{background:"var(--plm-heat-2)"}}),(0,e.jsx)("span",{className:"plm-heatmap-swatch",style:{background:"var(--plm-heat-3)"}}),(0,e.jsx)("span",{className:"plm-heatmap-swatch",style:{background:"var(--plm-heat-4)"}}),(0,e.jsx)("span",{children:"More"})]})]})]}),(0,e.jsxs)("div",{className:"plm-history-split",children:[(0,e.jsx)("div",{className:"plm-commits",children:ue.length===0?(0,e.jsx)("div",{style:{fontSize:12,color:"var(--plm-topo-ink-3)",padding:"14px 8px"},children:S?`${S} \u6682\u65E0\u63D0\u4EA4\u8BB0\u5F55`:"\u6682\u65E0\u6F14\u5316\u8BB0\u5F55"}):ue.map(_=>{let Q=N===_.hash;return(0,e.jsxs)("button",{type:"button",className:`plm-commit-row ${Q?"active":""}`,onClick:()=>B(_.hash),children:[(0,e.jsx)("span",{className:"plm-commit-dot-wrap","aria-hidden":"true",children:Q?(0,e.jsx)("span",{className:"plm-commit-bullseye"}):(0,e.jsx)("span",{className:"plm-commit-idle-dot"})}),(0,e.jsxs)("div",{className:"plm-commit-content",children:[(0,e.jsx)("div",{className:"plm-commit-msg",style:{fontWeight:Q?500:400},children:_.message}),(0,e.jsx)("div",{className:"plm-commit-meta",children:(0,e.jsx)("span",{children:_.relativeTime})})]})]},_.hash)})}),(0,e.jsx)("div",{className:"plm-diff-pane",children:T?(0,e.jsxs)(e.Fragment,{children:[(0,e.jsxs)("div",{className:"plm-diff-meta",children:[(0,e.jsxs)("div",{style:{minWidth:0},children:[(0,e.jsx)("div",{style:{fontWeight:600,fontSize:12.5,lineHeight:1.4},children:T.message}),(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:6,marginTop:4,flexWrap:"wrap"},children:[fe&&(0,e.jsx)("span",{className:`plm-src-badge ${fe.cls}`,children:fe.label}),(0,e.jsxs)("span",{style:{fontSize:11,color:"var(--plm-topo-ink-3)",fontFamily:"var(--plm-mono)"},children:[T.relativeTime," \xB7 ",(T.files||[]).length," files"]})]})]}),(0,e.jsx)("button",{type:"button",className:"plm-copy-hash-btn",onClick:xe,title:"\u590D\u5236\u63D0\u4EA4\u7248\u672C\u53F7",children:(0,e.jsx)("span",{children:te?"COPIED":T.shortHash})})]}),(0,e.jsx)(wa,{files:T.files||[],fileMetaMap:i,expandedFiles:Se,toggleFileExpand:ye,onOpenFile:x,onRollbackFile:v,rollbackHash:T.hash,rollingBack:de,setRollingBack:me,onQuickFeedback:d})]}):E==="loading"?(0,e.jsx)("div",{className:"memory-history-message",role:"status",children:"\u6B63\u5728\u8BFB\u53D6\u5DEE\u5F02\u8BE6\u60C5\u2026"}):E==="error"?(0,e.jsxs)("div",{className:"memory-history-message",role:"alert",children:[(0,e.jsx)("span",{children:"\u5DEE\u5F02\u8BFB\u53D6\u5931\u8D25\u3002"}),(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>$e(_=>_+1),children:"\u91CD\u8BD5"})]}):(0,e.jsx)("div",{className:"memory-history-message",children:"\u9009\u62E9\u4E00\u6761\u63D0\u4EA4\u8BB0\u5F55\u67E5\u770B\u6587\u4EF6\u5DEE\u5F02\u3002"})})]})]}),O==="pending"&&(0,e.jsxs)("div",{className:"plm-review-panel",children:[(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8},children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"plm-imp-h2",children:"\u5F85\u5BA1\u6838\u53D8\u66F4\u6536\u4EF6\u7BB1"}),(0,e.jsx)("div",{className:"plm-view-meta",children:"\u786E\u8BA4\u65E0\u8BEF\u540E\u6279\u51C6\u5408\u5E76\uFF0C\u9A73\u56DE\u5C06\u81EA\u52A8\u6E05\u7406\u9694\u79BB\u6C99\u7BB1"})]}),C&&(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",disabled:Ce==="__run__",onClick:async()=>{Me("__run__");try{await C()}finally{Me("")}},children:Ce==="__run__"?"\u6574\u7406\u4E2D\u2026":"\u8FD0\u884C\u6DF1\u5EA6\u6574\u7406"})]}),P.length===0&&p.length===0&&b.length===0&&(0,e.jsx)("div",{style:{padding:"20px 14px",borderRadius:8,background:"var(--plm-topo-bg)",border:"1px dashed var(--plm-topo-line)",fontSize:12.5,color:"var(--plm-topo-ink-3)"},children:"\u5F53\u524D\u6CA1\u6709\u5F85\u5BA1\u6838\u7684\u6574\u7406\u53D8\u66F4\u6216\u8D85\u9650\u6587\u4EF6\u3002"}),p.length>0&&(0,e.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:8},children:[(0,e.jsxs)("div",{className:"plm-view-meta",style:{fontWeight:600,color:"var(--plm-topo-ink-2)"},children:["\u5F85\u5BA1\u6838\u7684\u4EBA\u8BBE\u4FEE\u590D\uFF08",p.length,"\uFF09"]}),p.map(_=>{let Q=(_.proposedUpdates||[]).map(V=>V.path);return(0,e.jsxs)("div",{className:"plm-review-card",children:[(0,e.jsxs)("div",{className:"plm-review-card-head",children:[(0,e.jsxs)("div",{style:{minWidth:0},children:[(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:6},children:[(0,e.jsx)("span",{className:"plm-src-badge is-import",children:"\u65E0\u8BB0\u5FC6\u5BA1\u8BA1"}),(0,e.jsxs)("span",{className:"plm-view-meta",children:[Q.length," \u4EFD\u6587\u4EF6\u4FEE\u8BA2"]})]}),(0,e.jsx)("div",{style:{fontSize:13,fontWeight:600,marginTop:4},children:_.summary})]}),(0,e.jsxs)("div",{className:"plm-review-actions",children:[(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",disabled:Ce===_.id,onClick:async()=>{Me(_.id);try{await D?.(_.id)}finally{Me("")}},children:"\u9A73\u56DE"}),(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-primary plm-btn-sm",disabled:Ce===_.id||Q.length===0,onClick:async()=>{Me(_.id);try{await A?.(_.id,Q)}finally{Me("")}},children:Ce===_.id?"\u5E94\u7528\u4E2D\u2026":"\u91C7\u7EB3\u63D0\u6848"})]})]}),(_.proposedUpdates||[]).slice(0,4).map((V,Fe)=>(0,e.jsxs)("div",{className:"plm-view-meta",style:{display:"flex",justifyContent:"space-between",gap:8},children:[(0,e.jsx)("button",{type:"button",style:{border:0,background:"none",padding:0,color:"var(--plm-topo-cyan)",fontFamily:"var(--plm-mono)",cursor:"pointer",textAlign:"left",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},onClick:()=>x?.(V.path),children:V.path}),(0,e.jsxs)("span",{children:["+",V.addedLines?.length||0," / \u2212",V.removedLines?.length||0]})]},Fe)),L&&(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",style:{alignSelf:"flex-start"},onClick:L,children:"\u67E5\u770B\u5B8C\u6574\u56E0\u679C\u94FE\u4E0E\u9010\u6587\u4EF6\u52FE\u9009 \u2192"})]},_.id)})]}),P.length>0&&P.map(_=>{let Q=ce?.id===_.id;return(0,e.jsxs)("div",{className:"plm-review-card",onClick:()=>z(_.id),children:[(0,e.jsxs)("div",{className:"plm-review-card-head",children:[(0,e.jsxs)("div",{style:{minWidth:0},children:[(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:6},children:[(0,e.jsx)("span",{className:"plm-src-badge is-dream",children:"PENDING DREAM"}),(0,e.jsxs)("span",{style:{fontSize:10.5,fontFamily:"var(--plm-mono)",color:"var(--plm-topo-ink-3)"},children:[(_.files||[]).length," \u4E2A\u6587\u4EF6\u53D8\u66F4"]})]}),(0,e.jsx)("div",{style:{fontSize:12.5,fontWeight:600,marginTop:4},children:_.summary||_.id})]}),(0,e.jsxs)("div",{className:"plm-review-actions",children:[(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-danger plm-btn-sm",disabled:Ce===_.id,onClick:async V=>{V.stopPropagation(),Me(_.id);try{await m?.(_.id)}finally{Me("")}},children:"\u9A73\u56DE"}),(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-primary plm-btn-sm",disabled:Ce===_.id,onClick:async V=>{V.stopPropagation(),Me(_.id);try{await u?.(_.id)}finally{Me("")}},children:Ce===_.id?"\u5408\u5E76\u4E2D\u2026":"\u6279\u51C6\u5408\u5E76"})]})]}),Q&&(_.files||[]).length>0&&(0,e.jsx)("div",{style:{display:"flex",flexDirection:"column",gap:8,marginTop:4},children:(0,e.jsx)(wa,{files:_.files,fileMetaMap:i,expandedFiles:he,toggleFileExpand:Le,onOpenFile:x,onQuickFeedback:d})})]},_.id)}),b.length>0&&(0,e.jsxs)("div",{style:{borderTop:"1px solid var(--plm-topo-line)",paddingTop:10},children:[(0,e.jsxs)("div",{style:{fontSize:12,fontWeight:600,color:"var(--plm-topo-amber)",marginBottom:8},children:["\u5BB9\u91CF\u8D85\u9650\u5F85\u7CBE\u7B80\uFF08",b.length,"\uFF09"]}),(0,e.jsx)("div",{style:{display:"flex",flexDirection:"column",gap:6},children:b.map(_=>(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8,padding:"6px 9px",border:"1px solid var(--plm-topo-line)",background:"var(--plm-topo-bg)"},children:[(0,e.jsxs)("div",{style:{minWidth:0},children:[(0,e.jsx)("div",{className:"plm-diff-path",children:_.path}),(0,e.jsxs)("div",{style:{fontSize:10.5,fontFamily:"var(--plm-mono)",color:"var(--plm-topo-alert)"},children:[_.bodyChars??_.chars," / ",_.limit," \u5B57"]})]}),(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>x?.(_.path),children:"\u53BB\u7CBE\u7B80"})]},_.path))})]})]}),O==="rules"&&(0,e.jsxs)("div",{className:"plm-review-panel",children:[(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8},children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{style:{fontSize:12.5,fontWeight:600},children:"\u8BB0\u5FC6\u77EB\u6B63\u53CD\u9988\uFF08Curator Rules\uFF09"}),(0,e.jsx)("div",{style:{fontSize:11,color:"var(--plm-topo-ink-3)"},children:"\u8BB0\u5F55 AI \u5199\u504F\u3001\u8FC7\u5EA6\u56FA\u5316\u6216\u8BED\u6C14\u751F\u786C\u7684\u7EBF\u7D22\uFF0C\u4F9B\u65E0\u8BB0\u5FC6\u5DE5\u4F5C\u6A21\u578B\u53CD\u67E5\u6839\u56E0"})]}),L&&(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-primary plm-btn-sm",onClick:L,children:"\u524D\u5F80\u4EBA\u8BBE\u4FEE\u590D"})]}),(0,e.jsxs)("form",{style:{display:"flex",gap:6},onSubmit:async _=>{if(_.preventDefault(),!!g.trim()){le(!0);try{await d?.(g.trim(),"\u624B\u52A8\u6DFB\u52A0\u77EB\u6B63\u89C4\u5219"),H("")}finally{le(!1)}}},children:[(0,e.jsx)("input",{className:"plm-input",style:{padding:"6px 9px",fontSize:12},placeholder:"\u4F8B\u5982\uFF1A\u4E0D\u8981\u628A\u968F\u53E3\u5410\u69FD\u7684\u77ED\u671F\u60C5\u7EEA\u5199\u8FDB\u957F\u671F\u4EBA\u8BBE\u2026",value:g,onChange:_=>H(_.target.value)}),(0,e.jsx)("button",{type:"submit",className:"plm-btn plm-btn-sm",disabled:G||!g.trim(),children:G?"\u5199\u5165\u2026":"\u6DFB\u52A0"})]}),c.length===0?(0,e.jsx)("div",{style:{padding:"18px 12px",border:"1px dashed var(--plm-topo-line)",fontSize:12,color:"var(--plm-topo-ink-3)"},children:"\u6682\u65E0\u5F85\u5904\u7406\u7684\u77EB\u6B63\u89C4\u5219\u3002\u4F60\u4E5F\u53EF\u4EE5\u5728\u300C\u5386\u53F2\u6F14\u5316\u300D\u7684\u4EFB\u610F\u6587\u4EF6 Diff \u53F3\u4E0A\u89D2\u70B9\u51FB\u300C\u77EB\u6B63\u300D\u76F4\u63A5\u7ED1\u5B9A\u7EBF\u7D22\u3002"}):(0,e.jsx)("div",{style:{display:"flex",flexDirection:"column",gap:6},children:c.map(_=>(0,e.jsxs)("div",{style:{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:10,padding:"8px 10px",border:"1px solid var(--plm-topo-line)",background:"var(--plm-topo-bg)"},children:[(0,e.jsxs)("div",{style:{minWidth:0,fontSize:12.2},children:[(0,e.jsx)("div",{children:_.issue}),_.context&&(0,e.jsxs)("div",{style:{fontSize:10.5,fontFamily:"var(--plm-mono)",color:"var(--plm-topo-ink-3)",marginTop:3},children:["CTX // ",_.context]})]}),(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>$?.(_.id),children:"\u79FB\u9664"})]},_.id))})]})]})]})}function Yn(n,t=null){let i=[],r=/(\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)|\[\[([^\]]+)\]\]|`[^`]+`|\*\*[^*]+\*\*)/g,p=0,c,b=0,I=t?.resolvedByHref||null,x=t?.resolvedByTarget||null;for(;(c=r.exec(n))!==null;){c.index>p&&i.push(n.slice(p,c.index));let v=c[0];if(c[2]!==void 0&&c[3]!==void 0){let w=c[2],u=c[3];if(/^(https?:|mailto:)/i.test(u))i.push((0,e.jsxs)("a",{className:"plm-md-link is-external",href:u,target:"_blank",rel:"noreferrer noopener",title:u,children:[w," \u2197"]},b++));else{let m=St(u,t?.currentPath,t?.fileMetaMap),C=I?.get(u)||x?.get(m.resolved)||null,A=C?!!C.exists:m.exists,D=C?.target||m.resolved,d=C?.anchor??m.anchor,$=C?.tier||m.tier,L=C?.kind||(A?$:"broken"),y=C?.color||"",P=C?.description||"",O=`plm-md-link ${A?$==="core"?"is-core":"":"is-missing"}`,Y=y?{"--plm-link-accent":y}:void 0,S=A?`[${String(L).toUpperCase()}] ${D}${d?`#${d}`:""}${P?` \u2014 ${P}`:""}`:`\u6B7B\u94FE / \u672A\u627E\u5230\u76EE\u6807\u6587\u4EF6\uFF1A${D||u}`,h=D&&w!==D&&!w.includes("/");i.push((0,e.jsxs)("button",{type:"button",className:O,style:Y,title:S,onClick:()=>t?.onNavigateLink?.(u,{resolved:D,exists:A,tier:$,kind:L,anchor:d}),children:[L&&L!=="other"&&A&&(0,e.jsx)("span",{className:"plm-md-link-kind",children:L}),(0,e.jsx)("span",{children:w}),h&&(0,e.jsxs)("span",{className:"plm-md-link-path",children:["(",D,d?`#${d}`:"",")"]})]},b++))}}else if(c[4]!==void 0){let[w,u]=c[4].split("|"),m=(u||w||"").trim(),C=St(w,t?.currentPath,t?.fileMetaMap),A=x?.get(C.resolved)||null,D=A?!!A.exists:C.exists,d=A?.target||C.resolved,$=A?.tier||C.tier,L=A?.color||"",y=`plm-md-link ${D?$==="core"?"is-core":"":"is-missing"}`,P=L?{"--plm-link-accent":L}:void 0;i.push((0,e.jsx)("button",{type:"button",className:y,style:P,title:D?`\u8DF3\u8F6C\u5230\u8BB0\u5FC6\u6587\u4EF6\uFF1A${d}`:`\u672A\u627E\u5230\u76EE\u6807\u8BB0\u5FC6\u6587\u4EF6\uFF1A${d||w}`,onClick:()=>t?.onNavigateLink?.(w,{resolved:d,exists:D,tier:$,anchor:C.anchor}),children:m},b++))}else v.startsWith("`")?i.push((0,e.jsx)("code",{children:v.slice(1,-1)},b++)):v.startsWith("**")&&i.push((0,e.jsx)("strong",{children:v.slice(2,-2)},b++));p=c.index+v.length}return p<n.length&&i.push(n.slice(p)),i}function ka({text:n,currentPath:t="",fileMetaMap:i=null,resolvedLinks:r=[],activeAnchor:p=null,onNavigateLink:c=null}){let b=(0,f.useRef)(null),I=(0,f.useMemo)(()=>{let u=new Map,m=new Map;for(let C of r||[])C?.href&&u.set(C.href,C),C?.target&&m.set(C.target,C);return{currentPath:t,fileMetaMap:i,resolvedByHref:u,resolvedByTarget:m,onNavigateLink:c}},[t,i,r,c]);(0,f.useEffect)(()=>{if(!p?.anchor||!b.current)return;let u=b.current.querySelector('[data-anchor-hit="true"]');u&&u.scrollIntoView({behavior:"smooth",block:"center"})},[p,n]);let x=(0,f.useMemo)(()=>{let u=String(n||""),m="",C=u.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);C&&(m=C[1].trim(),u=u.slice(C[0].length));let A=u.split(/\r?\n/),D=[];m&&D.push({type:"fm",text:m});let d=0;for(;d<A.length;){let $=A[d];if($.trim().startsWith("```")){let P=[];for(d++;d<A.length&&!A[d].trim().startsWith("```");)P.push(A[d]),d++;d++,D.push({type:"code",text:P.join(`
`)});continue}if(!$.trim()){d++;continue}let L=$.match(/^(#{1,3})\s+(.*)$/);if(L){D.push({type:`h${L[1].length}`,text:L[2]}),d++;continue}if($.trim().startsWith("> ")){let P=[];for(;d<A.length&&A[d].trim().startsWith("> ");)P.push(A[d].trim().slice(2)),d++;D.push({type:"quote",text:P.join(`
`)});continue}if(/^\s*[-*]\s+/.test($)){let P=[];for(;d<A.length&&/^\s*[-*]\s+/.test(A[d]);)P.push(A[d].replace(/^\s*[-*]\s+/,"")),d++;D.push({type:"ul",items:P});continue}let y=[];for(;d<A.length&&A[d].trim()&&!/^(#{1,3})\s+/.test(A[d])&&!A[d].trim().startsWith("```")&&!A[d].trim().startsWith("> ")&&!/^\s*[-*]\s+/.test(A[d]);)y.push(A[d]),d++;D.push({type:"p",text:y.join(" ")})}return D},[n]),v=String(p?.anchor||"").trim().toLowerCase(),w=u=>v?(u.type==="ul"?(u.items||[]).join(`
`):String(u.text||"")).toLowerCase().includes(v):!1;return(0,e.jsx)("div",{ref:b,className:"plm-md-preview",children:x.map((u,m)=>{let A=w(u)?{"data-anchor-hit":"true",className:"plm-md-anchor-hit"}:{};return u.type==="fm"?(0,e.jsx)("div",{className:"plm-fm-box",children:u.text},m):u.type==="h1"?(0,e.jsx)("h1",{...A,children:Yn(u.text,I)},m):u.type==="h2"?(0,e.jsx)("h2",{...A,children:Yn(u.text,I)},m):u.type==="h3"?(0,e.jsx)("h3",{...A,children:Yn(u.text,I)},m):u.type==="code"?(0,e.jsx)("pre",{...A,children:(0,e.jsx)("code",{children:u.text})},m):u.type==="quote"?(0,e.jsx)("blockquote",{...A,children:Yn(u.text,I)},m):u.type==="ul"?(0,e.jsx)("ul",{...A,children:u.items.map((D,d)=>(0,e.jsx)("li",{children:Yn(D,I)},d))},m):(0,e.jsx)("p",{...A,children:Yn(u.text,I)},m)})})}function ko({anchorEl:n,bodies:t,activeBodyId:i,onSelect:r,onOpenManage:p,onClose:c}){let[b,I]=(0,f.useState)({top:0,left:0});return(0,f.useEffect)(()=>{if(!n)return;let x=n.getBoundingClientRect();I({top:x.bottom+8,left:Math.max(12,x.left)})},[n]),(0,f.useEffect)(()=>{let x=w=>{n&&n.contains(w.target)||w.target.closest(".plm-dsh-popover")||c?.()},v=w=>{w.key==="Escape"&&c?.()};return document.addEventListener("mousedown",x),document.addEventListener("keydown",v),()=>{document.removeEventListener("mousedown",x),document.removeEventListener("keydown",v)}},[n,c]),typeof document>"u"?null:(0,Na.createPortal)((0,e.jsxs)("div",{className:"plm-dsh-popover",style:{top:b.top,left:b.left,width:280},children:[(0,e.jsx)("div",{className:"plm-dsh-pop-section",children:"\u5207\u6362\u8BB0\u5FC6 AI\uFF08\u5404\u81EA\u8BB0\u5FC6\u5B8C\u5168\u72EC\u7ACB\uFF09"}),(0,e.jsx)("div",{className:"plm-dsh-pop-list",children:t.map(x=>{let v=x.id===i;return(0,e.jsxs)("button",{type:"button",className:`plm-dsh-pop-item ${v?"active":""}`,onClick:()=>{r(x.id),c()},children:[(0,e.jsx)("span",{className:"plm-dsh-dot",style:{background:x.color||"#2563eb"}}),(0,e.jsxs)("span",{className:"plm-dsh-pop-item-main",children:[(0,e.jsxs)("span",{className:"plm-dsh-pop-item-title",children:[(0,e.jsx)("span",{children:x.name}),x.isDefault&&(0,e.jsx)("span",{className:"plm-dsh-mini-badge",children:"\u9ED8\u8BA4"})]}),typeof x.filesCount=="number"&&(0,e.jsxs)("span",{className:"plm-dsh-pop-item-desc",children:[x.filesCount," \u7BC7\u8BB0\u5FC6"]})]}),v&&(0,e.jsx)("span",{className:"plm-dsh-check",children:"\u2713"})]},x.id)})}),(0,e.jsx)("div",{className:"plm-dsh-pop-divider"}),(0,e.jsx)("button",{type:"button",className:"plm-dsh-pop-footer-btn",onClick:()=>{c(),p("create")},children:"+ \u65B0\u5EFA\u8BB0\u5FC6 AI"}),(0,e.jsx)("button",{type:"button",className:"plm-dsh-pop-footer-btn",onClick:()=>{c(),p("list")},children:"\u7BA1\u7406\u6240\u6709\u8BB0\u5FC6 AI\u2026"})]}),document.body)}function Ft(){let[n,t]=(0,f.useState)(()=>st()),[i,r]=(0,f.useState)(null),[p,c]=(0,f.useState)([]),[b,I]=(0,f.useState)("graph"),[x,v]=(0,f.useState)([]),[w,u]=(0,f.useState)({nodes:[],edges:[]}),[m,C]=(0,f.useState)(!0),[A,D]=(0,f.useState)({commits:[],heatmap:{cells:[]}}),[d,$]=(0,f.useState)([]),[L,y]=(0,f.useState)([]),[P,O]=(0,f.useState)([]),[Y,S]=(0,f.useState)(""),[h,N]=(0,f.useState)(""),B=(0,f.useRef)(null),[T,pe]=(0,f.useState)(!1),[Se,be]=(0,f.useState)(!1),[de,me]=(0,f.useState)([]),[te,ve]=(0,f.useState)({paths:[],kind:"idle",at:0}),[re,$e]=(0,f.useState)(""),[E,J]=(0,f.useState)([]),[K,z]=(0,f.useState)([]),[he,Te]=(0,f.useState)(null),[Ce,Me]=(0,f.useState)(!1),[g,H]=(0,f.useState)("drawer"),[G,le]=(0,f.useState)(""),[ue,ce]=(0,f.useState)(""),[ye,Le]=(0,f.useState)(""),[xe,Pe]=(0,f.useState)("preview"),[fe,Xe]=(0,f.useState)(""),[_,Q]=(0,f.useState)(!1),[V,Fe]=(0,f.useState)(""),[Z,se]=(0,f.useState)(null),[q,ee]=(0,f.useState)(""),U=(0,f.useRef)(!1),[_e,Ae]=(0,f.useState)("list"),[Ge,Be]=(0,f.useState)("audit"),[Ee,en]=(0,f.useState)(null),[Oe,we]=(0,f.useState)(null),[We,Ve]=(0,f.useState)([]),[Ye,qe]=(0,f.useState)([]),[rn,s]=(0,f.useState)(""),[De,xn]=(0,f.useState)("__default__"),[ke,mt]=(0,f.useState)(""),[wn,Jn]=(0,f.useState)(""),[Kn,Ct]=(0,f.useState)({}),[Pn,ut]=(0,f.useState)({available:!0,options:[],defaultSelection:null}),[Qn,ft]=(0,f.useState)([]),[fn,En]=(0,f.useState)(()=>new Set),[sn,tn]=(0,f.useState)(null),pn=(0,f.useRef)(null),gn=(0,f.useRef)(!0),je=(0,f.useRef)(""),mn=()=>{pn.current&&(clearTimeout(pn.current),pn.current=null)};(0,f.useEffect)(()=>(gn.current=!0,()=>{gn.current=!1,je.current="",mn()}),[]),(0,f.useEffect)(()=>{je.current="",mn(),tn(null),ge(!1)},[n]);let[In,kn]=(0,f.useState)(""),[Nn,An]=(0,f.useState)(""),[nn,gt]=(0,f.useState)(""),[an,hn]=(0,f.useState)(null),[Tn,Bn]=(0,f.useState)(0),[Fn,Wn]=(0,f.useState)(!1),[Zn,et]=(0,f.useState)(""),[nt,jn]=(0,f.useState)(""),[ht,dn]=(0,f.useState)(""),[On,zn]=(0,f.useState)(""),[Hn,Xn]=(0,f.useState)(""),[Gn,Ue]=(0,f.useState)(""),[Re,ge]=(0,f.useState)(!1);(0,f.useEffect)(()=>{if(!h)return;let a=setTimeout(()=>N(""),4200);return()=>clearTimeout(a)},[h]),(0,f.useEffect)(()=>wt(()=>{let a=st();a&&a!==n&&t(a)}),[n]);let oe=async(a=n)=>{S(""),C(!0);try{let ne=await F("status",{bodyId:a||void 0});if(r(ne),c(ne.bodies||[]),ne.empty||!ne.bodyId){v([]),u({nodes:[],edges:[]}),D({commits:[],heatmap:{cells:[]}}),$([]),y([]),O([]),Ve([]),qe([]),$e(""),le(""),ce("");return}ne.bodyId!==n&&(t(ne.bodyId),_n(ne.bodyId));let[o,k,M,j,ae,ze,R,He]=await Promise.all([F("memory:list",{bodyId:ne.bodyId}),F("memory:graph",{bodyId:ne.bodyId}),F("memory:history",{bodyId:ne.bodyId,limit:80}),F("facts:list",{bodyId:ne.bodyId,status:"all",limit:150}),F("openLoops:list",{bodyId:ne.bodyId,status:"open",limit:10}).catch(()=>[]),F("dream:list",{bodyId:ne.bodyId}),F("curator:listFeedback",{bodyId:ne.bodyId}).catch(()=>[]),F("curator:listReports",{bodyId:ne.bodyId}).catch(()=>[])]);v(o),u(k),D(M),$(j),y(ae||[]),O(ze),Ve(R||[]),qe(He||[]);let Qe=re&&o.some(Je=>Je.path===re&&Je.isMarkdown);if(!Qe&&o.length>0){let Je=o.find(Ke=>Ke.isMarkdown);Je&&on(Je.path,!1,ne.bodyId)}else Qe&&on(re,!1,ne.bodyId)}catch(W){S(W.message)}finally{C(!1)}};(0,f.useEffect)(()=>{$e(""),J([]),z([]),Te(null),Me(!1),se(null),me([]),ve({paths:[],kind:"idle",at:0}),oe(n)},[n]),(0,f.useEffect)(()=>{if(!n||b!=="graph")return;let a=!0,W=()=>{typeof document<"u"&&document.visibilityState==="hidden"||F("memory:activity",{bodyId:n}).then(o=>{a&&o&&ve(o)}).catch(()=>{})};W();let ne=setInterval(W,3500);return()=>{a=!1,clearInterval(ne)}},[n,b]);let vn=(0,f.useMemo)(()=>new Map((x||[]).map(a=>[a.path,a])),[x]);(0,f.useEffect)(()=>{if(!Ce)return;let a=W=>{W.key==="Escape"&&Me(!1)};return window.addEventListener("keydown",a),()=>window.removeEventListener("keydown",a)},[Ce]);let on=async(a,W=!0,ne=n,o={})=>{let k=String(a||""),M=k.indexOf("#"),j=M>=0?k.slice(0,M):k,ae=o.anchor??(M>=0?k.slice(M+1):""),ze=ct(j);if(ze){o.pushHistory&&re&&re!==ze&&J(R=>[...R.slice(-19),re]),$e(ze),o.inPlace?(Pe(o.initialView||"preview"),Me(!0)):W&&(Me(!1),I("files"));try{let R=await F("memory:read",{bodyId:ne,path:ze,anchor:ae||void 0});le(R.raw),ce(R.raw),z(Array.isArray(R.resolvedLinks)?R.resolvedLinks:[]),Te(ae?{anchor:ae,anchorLine:R.anchorLine||null}:null)}catch{o.fromLink&&S(`\u672A\u627E\u5230\u76EE\u6807\u8BB0\u5FC6\u6587\u4EF6\uFF1A${ze}`)}}},Sn=(a,W={})=>b==="files"?on(a,!1,n,{pushHistory:!0,...W}):on(a,!1,n,{inPlace:!0,pushHistory:Ce,...W}),vt=async(a,W=null)=>{let ne=Ce||b!=="files";try{let o=await F("memory:resolveLink",{bodyId:n,fromPath:re,href:a});if(o?.external)return;if(!o?.exists||!o?.target){S(`\u6B7B\u94FE / \u76EE\u6807\u8BB0\u5FC6\u6587\u4EF6\u4E0D\u5B58\u5728\uFF1A${o?.target||W?.resolved||a}`);return}if(o.target===re&&o.anchor){Te({anchor:o.anchor,anchorLine:o.anchorLine||null});return}await on(o.target,!ne,n,{inPlace:ne,pushHistory:!0,fromLink:!0,anchor:o.anchor||""})}catch{let o=W?.resolved;if(!o||!W?.exists){S(`\u76EE\u6807\u8BB0\u5FC6\u6587\u4EF6\u4E0D\u5B58\u5728\uFF1A${o||a}`);return}await on(o,!ne,n,{inPlace:ne,pushHistory:!0,fromLink:!0,anchor:W?.anchor||""})}},$n=()=>{hn(null),Bn(0),Wn(!1),et("")},tt=(a="list")=>{$n(),kn(""),Ae(a),ee("bodies")},qn=P.filter(a=>a.status==="pending_review"),Mt=i?.color||"#2563eb",at=!!(i?.empty||i&&p.length===0);return(0,e.jsxs)("div",{className:"plm-root",children:[at?(0,e.jsxs)("div",{className:"plm-empty-hero",children:[(0,e.jsx)("h2",{children:"\u8FD8\u6CA1\u6709\u8BB0\u5FC6 AI"}),(0,e.jsx)("p",{children:"\u6BCF\u4E2A\u8BB0\u5FC6 AI \u62E5\u6709\u72EC\u7ACB\u7684\u8BB0\u5FC6\u6587\u4EF6\u5939\u4E0E\u6F14\u5316\u5386\u53F2\u3002\u521B\u5EFA\u4E00\u4E2A\u65B0\u7684\u8BB0\u5FC6 AI\uFF0C\u6216\u76F4\u63A5\u63A5\u5165\u672C\u5730\u5DF2\u6709\u7684\u8BB0\u5FC6\u76EE\u5F55\u3002"}),(0,e.jsxs)("div",{style:{display:"flex",gap:10},children:[(0,e.jsx)("button",{className:"plm-btn plm-btn-primary",onClick:()=>tt("create"),children:"\u521B\u5EFA\u7B2C\u4E00\u4E2A\u8BB0\u5FC6 AI"}),(0,e.jsx)("button",{className:"plm-btn plm-btn-subtle",onClick:()=>tt("mount"),children:"\u63A5\u5165\u672C\u5730\u76EE\u5F55"})]})]}):(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("header",{className:"plm-page-header",children:(0,e.jsxs)("div",{className:"plm-page-top",children:[(0,e.jsxs)("div",{className:"plm-identity",children:[(0,e.jsxs)("button",{ref:B,type:"button",className:"plm-body-switcher",onClick:()=>pe(a=>!a),title:"\u5207\u6362\u6216\u7BA1\u7406\u8BB0\u5FC6 AI",children:[(0,e.jsx)("span",{className:"plm-dsh-dot",style:{width:8,height:8,background:Mt}}),(0,e.jsx)("h1",{className:"plm-page-title",children:i?.agentName||"\u9ED8\u8BA4\u8BB0\u5FC6\u52A9\u624B"}),(0,e.jsx)("svg",{className:"plm-switcher-caret",width:"13",height:"13",viewBox:"0 0 16 16",fill:"none",stroke:"currentColor",strokeWidth:"1.6",strokeLinecap:"round",strokeLinejoin:"round",children:(0,e.jsx)("path",{d:"M4.5 6.5L8 10l3.5-3.5"})})]}),(0,e.jsxs)("div",{className:"plm-page-meta",children:[(0,e.jsxs)("span",{children:[i?.filesCount||0," \u7BC7\u8BB0\u5FC6"]}),(0,e.jsx)("span",{children:"\xB7"}),(0,e.jsxs)("span",{children:[i?.factsStats?.active||0," \u6761\u4E8B\u5B9E"]})]})]}),(0,e.jsxs)("div",{className:"plm-page-actions",children:[(0,e.jsxs)("button",{type:"button",className:`plm-header-limit-chip ${i?.overLimitCount>0?"is-warn":""}`,onClick:()=>be(a=>!a),title:"\u67E5\u770B\u5404\u8BB0\u5FC6\u6587\u4EF6\u5B57\u6570\u4E0A\u9650",children:[(0,e.jsx)("span",{children:"Memory limits"}),i?.overLimitCount>0&&(0,e.jsxs)("strong",{children:["(",i.overLimitCount,")"]})]}),(0,e.jsx)("nav",{className:"plm-seg-tabs","aria-label":"\u8BB0\u5FC6\u89C6\u56FE",children:[["graph","\u56FE\u8C31"],["files","\u6587\u4EF6"],["facts","\u4E8B\u5B9E"],["recall","\u641C\u7D22"]].map(([a,W])=>(0,e.jsx)("button",{type:"button",className:`plm-seg-tab ${b===a?"active":""}`,onClick:()=>I(a),children:W},a))}),(0,e.jsxs)("button",{type:"button",className:"plm-header-limit-chip",onClick:async()=>{Be("history"),ee("organize"),F("curator:listModels").then(ut).catch(()=>{}),F("import:listDshSessions",{bodyId:n}).then(a=>ft((a.sessions||[]).slice(0,12))).catch(()=>{}),F("memory:lint",{bodyId:n}).then(we).catch(()=>{})},children:[(We.length>0||qn.length>0||Ye.some(a=>a.status==="pending_review"))&&(0,e.jsx)("span",{className:"plm-badge-dot"}),(0,e.jsx)("span",{children:"\u6574\u7406"})]}),(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-primary plm-btn-sm",onClick:()=>ee("import"),children:"\u5BFC\u5165"})]})]})}),T&&(0,e.jsx)(ko,{anchorEl:B.current,bodies:p,activeBodyId:n,onSelect:a=>{t(a),_n(a)},onOpenManage:a=>tt(a),onClose:()=>pe(!1)}),Se&&(0,e.jsxs)("div",{className:"plm-memory-limits-drawer",role:"dialog","aria-label":"Memory limits",children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10},children:[(0,e.jsx)("strong",{style:{fontSize:12,fontFamily:"var(--plm-mono)",letterSpacing:"0.06em"},children:"MEMORY LIMITS"}),(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>be(!1),children:"\u5173\u95ED"})]}),(0,e.jsx)("div",{style:{display:"flex",flexDirection:"column",gap:8},children:x.filter(a=>a.limit).length===0?(0,e.jsx)("div",{style:{fontSize:12,color:"var(--plm-topo-ink-3)"},children:"\u5F53\u524D\u6682\u65E0\u5E26\u5B57\u6570\u4E0A\u9650\u7684\u6838\u5FC3\u8BB0\u5FC6\u5757\u3002"}):x.filter(a=>a.limit).sort((a,W)=>(W.limitUsageRatio||0)-(a.limitUsageRatio||0)).map(a=>(0,e.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:4},children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:8,fontSize:11.5,fontFamily:"var(--plm-mono)"},children:[(0,e.jsx)("button",{type:"button",style:{background:"none",border:0,padding:0,color:"var(--plm-topo-ink)",cursor:"pointer",textAlign:"left",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},onClick:()=>{be(!1),Sn(a.path)},children:a.path}),(0,e.jsxs)("span",{style:{color:a.overLimit?"var(--plm-topo-alert)":"var(--plm-topo-ink-3)",flexShrink:0},children:[a.bodyChars??a.chars," / ",a.limit]})]}),(0,e.jsx)("div",{className:"plm-cap-bar",children:(0,e.jsx)("div",{className:`plm-cap-fill ${a.overLimit?"over":(a.limitUsageRatio||0)>=.85?"warn":""}`,style:{width:`${Math.min(100,Math.round((a.limitUsageRatio||0)*100))}%`}})})]},a.path))})]}),(0,e.jsxs)("main",{className:"plm-stage",style:{position:"relative"},children:[b==="graph"&&(0,e.jsxs)("div",{className:"plm-overview-grid","data-visualization-layout":"primary",children:[(0,e.jsx)(ho,{bodyId:n,graph:w,files:x,highlightedPaths:de,externalFocusPath:Ce?re:"",loadError:Y,loading:m,onRetry:()=>oe(n),onOpenFile:a=>Sn(a)}),(0,e.jsx)(wo,{bodyId:n,history:A,fileMetaMap:vn,dreams:P,pendingAudits:Ye.filter(a=>a.status==="pending_review"),feedbackList:We,overLimitFiles:x.filter(a=>a.overLimit),onRefresh:()=>oe(n),onOpenFile:a=>Sn(a),onCommitFilesChange:me,onRollbackFile:async(a,W)=>{let ne=await F("memory:rollbackFile",{bodyId:n,path:a,hash:W});N(`\u5DF2\u6062\u590D ${a} \u81F3\u7248\u672C ${ne.restoredFrom}`),await oe(n)},onApproveDream:async a=>{await F("dream:approve",{bodyId:n,runId:a}),N("\u5DF2\u6279\u51C6\u5E76\u5408\u5E76\u68A6\u5883\u6574\u7406\u53D8\u66F4"),await oe(n)},onRejectDream:async a=>{await F("dream:reject",{bodyId:n,runId:a}),N("\u5DF2\u9A73\u56DE\u5E76\u6E05\u7406\u8BE5\u68A6\u5883\u6C99\u7BB1"),await oe(n)},onRunDream:async()=>{await F("dream:run",{bodyId:n,forceLintOnly:!1,mergePolicy:"review"}),N("AI \u6DF1\u5EA6\u6574\u7406\u5B8C\u6210\uFF0C\u8BF7\u5BA1\u9605\u5F85\u786E\u8BA4\u53D8\u66F4"),await oe(n)},onApplyAudit:async(a,W)=>{await F("curator:applyAuditReport",{bodyId:n,reportId:a,selectedPaths:W}),N(`\u5DF2\u91C7\u7EB3 ${W.length} \u4EFD\u6587\u4EF6\u7684\u6839\u56E0\u677E\u7ED1\u65B9\u6848`),await oe(n)},onRejectAudit:async a=>{await F("curator:rejectAuditReport",{bodyId:n,reportId:a}),N("\u5DF2\u9A73\u56DE\u8BE5\u6839\u56E0\u8BCA\u65AD\u63D0\u6848"),await oe(n)},onAddFeedback:async(a,W)=>{await F("curator:addFeedback",{bodyId:n,issue:a,context:W}),N("\u5DF2\u8BB0\u5165\u8BB0\u5FC6\u77EB\u6B63\u89C4\u5219"),await oe(n)},onDeleteFeedback:async a=>{await F("curator:deleteFeedback",{bodyId:n,id:a}),N("\u5DF2\u79FB\u9664\u8BE5\u77EB\u6B63\u89C4\u5219"),await oe(n)},onOpenAuditModal:()=>{Be("audit"),ee("organize"),F("curator:listModels").then(ut).catch(()=>{}),F("import:listDshSessions",{bodyId:n}).then(a=>ft((a.sessions||[]).slice(0,12))).catch(()=>{})}})]}),b==="files"&&(0,e.jsxs)("div",{className:"plm-files-layout",children:[(0,e.jsxs)("div",{className:"plm-files-sidebar",children:[(0,e.jsxs)("div",{style:{display:"flex",gap:6},children:[(0,e.jsx)("input",{className:"plm-input",style:{padding:"7px 10px",fontSize:12.5},placeholder:"\u7B5B\u9009\u6587\u4EF6\u2026",value:ye,onChange:a=>Le(a.target.value)}),(0,e.jsx)("button",{className:"plm-btn plm-btn-subtle",style:{padding:"0 11px",flexShrink:0},onClick:()=>Q(a=>!a),title:"\u65B0\u5EFA\u8BB0\u5FC6\u6587\u4EF6",children:"+"})]}),_&&(0,e.jsxs)("form",{style:{display:"flex",gap:6},onSubmit:async a=>{a.preventDefault();let W=fe.trim().replace(/^\/+/,"");if(!W)return;W.endsWith(".md")||(W+=".md");let ne=W.split("/").pop().replace(/\.md$/,""),o=`---
description: ${ne}
---

# ${ne}

`;ge(!0);try{await F("memory:write",{bodyId:n,path:W,content:o,commitMessage:`memory: \u65B0\u5EFA ${W}`}),Xe(""),Q(!1),Pe("edit"),await oe(n),await on(W,!1,n)}finally{ge(!1)}},children:[(0,e.jsx)("input",{className:"plm-input",style:{padding:"6px 9px",fontSize:12.2},placeholder:"\u5982 reference/notes.md",value:fe,onChange:a=>Xe(a.target.value),autoFocus:!0}),(0,e.jsx)("button",{className:"plm-btn plm-btn-primary plm-btn-sm",type:"submit",disabled:Re,children:"\u521B\u5EFA"})]}),(0,e.jsx)("div",{className:"plm-file-list",children:x.filter(a=>a.isMarkdown).filter(a=>!ye.trim()||a.path.toLowerCase().includes(ye.toLowerCase())||(a.description||"").toLowerCase().includes(ye.toLowerCase())).map(a=>(0,e.jsxs)("button",{type:"button",className:`plm-file-row ${re===a.path?"active":""}`,onClick:()=>on(a.path,!1),children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:6},children:[(0,e.jsx)("span",{style:{fontFamily:"var(--plm-mono)",fontSize:12.2,fontWeight:re===a.path?600:400,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},children:a.path}),a.tier==="core"&&(0,e.jsx)("span",{className:"plm-pill plm-pill-info",children:"\u6838\u5FC3"})]}),a.description&&(0,e.jsx)("div",{style:{fontSize:11.5,color:"var(--plm-fg-3)",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",marginTop:2},children:a.description}),a.limit&&(0,e.jsxs)("div",{style:{marginTop:5},children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",fontSize:10.5,color:a.overLimit?"var(--plm-danger)":"var(--plm-fg-3)",fontVariantNumeric:"tabular-nums"},children:[(0,e.jsx)("span",{children:"\u5B57\u6570"}),(0,e.jsxs)("span",{children:[a.bodyChars??a.chars," / ",a.limit]})]}),(0,e.jsx)("div",{className:"plm-cap-bar",children:(0,e.jsx)("div",{className:`plm-cap-fill ${a.overLimit?"over":(a.limitUsageRatio||0)>=.85?"warn":""}`,style:{width:`${Math.min(100,Math.round((a.limitUsageRatio||0)*100))}%`}})})]})]},a.path))})]}),(0,e.jsxs)("div",{className:"plm-file-reader",children:[(0,e.jsxs)("div",{className:"plm-file-toolbar",children:[(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:8,minWidth:0},children:[E.length>0&&(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",title:`\u8FD4\u56DE ${E[E.length-1]}`,onClick:()=>{let a=E[E.length-1];J(W=>W.slice(0,-1)),a&&on(a,!1)},children:"\u2190 \u8FD4\u56DE"}),(0,e.jsx)("span",{style:{fontFamily:"var(--plm-mono)",fontWeight:600,fontSize:13,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},children:re||"\u672A\u9009\u62E9\u6587\u4EF6"}),he?.anchor&&(0,e.jsxs)("span",{className:"plm-src-badge is-import",title:"\u5DF2\u5B9A\u4F4D\u951A\u70B9",children:["#",he.anchor,he.anchorLine?` \xB7 L${he.anchorLine}`:""]})]}),(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:6},children:[(0,e.jsx)("button",{className:`plm-btn plm-btn-sm ${xe==="preview"?"plm-btn-subtle":""}`,onClick:()=>Pe("preview"),children:"\u9605\u8BFB"}),(0,e.jsx)("button",{className:`plm-btn plm-btn-sm ${xe==="edit"?"plm-btn-subtle":""}`,onClick:()=>Pe("edit"),children:"\u7F16\u8F91"}),xe==="edit"&&(0,e.jsx)("button",{className:"plm-btn plm-btn-primary plm-btn-sm",disabled:G===ue||Re,onClick:async()=>{ge(!0);try{await F("memory:write",{bodyId:n,path:re,content:G,commitMessage:`memory: \u66F4\u65B0 ${re}`}),ce(G),N(`\u5DF2\u4FDD\u5B58 ${re}`),await oe(n)}finally{ge(!1)}},children:Re?"\u4FDD\u5B58\u4E2D\u2026":"\u4FDD\u5B58"})]})]}),xe==="preview"?(0,e.jsx)(ka,{text:G,currentPath:re,fileMetaMap:vn,resolvedLinks:K,activeAnchor:he,onNavigateLink:vt}):(0,e.jsx)("textarea",{className:"plm-textarea plm-textarea-mono",style:{flex:1,borderRadius:0,padding:"18px 4px",resize:"none"},value:G,onChange:a=>le(a.target.value)})]})]}),b==="facts"&&(0,e.jsxs)("div",{className:"plm-reading-col",children:[(0,e.jsxs)("div",{className:"plm-section-head",style:{paddingBottom:14,borderBottom:"1px solid var(--plm-hairline)",marginBottom:4},children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"plm-section-title",children:"\u5173\u952E\u4E8B\u5B9E\u4E0E\u65F6\u95F4\u6F14\u8FDB"}),(0,e.jsx)("div",{className:"plm-section-meta",style:{marginTop:2},children:"\u968F\u7740\u5BF9\u8BDD\u4E0E\u5BFC\u5165\u81EA\u52A8\u79EF\u7D2F\uFF0C\u65E7\u4E8B\u5B9E\u88AB\u65B0\u4E8B\u5B9E\u66F4\u65B0\u65F6\u4FDD\u7559\u5386\u53F2\u8109\u7EDC"})]}),(0,e.jsx)("button",{className:"plm-btn plm-btn-subtle plm-btn-sm",onClick:async()=>{await F("facts:extractHeuristic",{bodyId:n}),N("\u5DF2\u91CD\u65B0\u626B\u63CF\u5E76\u6574\u7406\u5173\u952E\u4E8B\u5B9E"),oe(n)},children:"\u4ECE\u73B0\u6709\u6587\u4EF6\u6574\u7406"})]}),L.length>0&&(0,e.jsxs)("div",{style:{marginBottom:18,paddingBottom:14,borderBottom:"1px solid var(--plm-hairline)"},children:[(0,e.jsxs)("div",{style:{fontSize:13,fontWeight:600,marginBottom:8,color:"var(--plm-fg-1)"},children:["\u8FD1\u671F\u672A\u5B8C\u6302\u5FF5\uFF08",L.length,"\uFF09"]}),(0,e.jsx)("div",{className:"plm-rule-list",children:L.map(a=>(0,e.jsxs)("div",{className:"plm-rule-item",style:{padding:"8px 0"},children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10},children:[(0,e.jsxs)("div",{style:{fontSize:13.5,fontWeight:500},children:[a.topic,a.tone?(0,e.jsxs)("span",{style:{color:"var(--plm-fg-3)",fontWeight:400},children:[" \xB7 ",a.tone]}):null]}),(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-subtle plm-btn-sm",onClick:async()=>{await F("openLoops:close",{bodyId:n,id:a.id,status:"closed"}),N(`\u5DF2\u95ED\u73AF\u6302\u5FF5\uFF1A${a.topic}`),oe(n)},children:"\u6807\u8BB0\u5DF2\u7ED3\u675F"})]}),(0,e.jsx)("div",{style:{fontSize:12.8,color:"var(--plm-fg-2)",lineHeight:1.6},children:a.context})]},a.id))})]}),i?.lastScribe?.deltaSummary&&(0,e.jsxs)("div",{style:{fontSize:12.2,color:"var(--plm-fg-3)",marginBottom:12},children:["\u6700\u8FD1\u6F5C\u610F\u8BC6\u6C89\u6DC0\uFF1A",i.lastScribe.deltaSummary]}),d.length===0?(0,e.jsx)("div",{style:{color:"var(--plm-fg-3)",padding:"56px 0",fontSize:13.5},children:"\u6682\u65E0\u5173\u952E\u4E8B\u5B9E\u3002\u5F00\u59CB\u5BF9\u8BDD\u6216\u5BFC\u5165\u804A\u5929\u8BB0\u5F55\u540E\uFF0C\u91CD\u8981\u4FE1\u606F\u4F1A\u81EA\u52A8\u6C89\u6DC0\u5728\u8FD9\u91CC\u3002"}):(0,e.jsx)("div",{className:"plm-rule-list",children:d.map(a=>(0,e.jsxs)("div",{className:"plm-rule-item",style:{opacity:a.status==="superseded"?.5:1},children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"baseline",gap:12,flexWrap:"wrap"},children:[(0,e.jsxs)("div",{style:{display:"flex",gap:8,alignItems:"center"},children:[(0,e.jsx)("span",{style:{fontSize:11.5,color:a.status==="active"?"var(--plm-success)":"var(--plm-fg-3)"},children:a.status==="active"?"\u25CF":"\u25CB"}),(0,e.jsx)("strong",{style:{fontSize:14},children:a.subject}),(0,e.jsx)("span",{style:{color:"var(--plm-fg-3)"},children:"\xB7"}),(0,e.jsx)("span",{style:{color:"var(--plm-fg-2)",fontSize:13.5},children:a.predicate})]}),(0,e.jsxs)("span",{style:{fontSize:11.5,color:"var(--plm-fg-3)",fontFamily:"var(--plm-mono)"},children:[a.valid_from||a.recorded_at?.slice(0,10),a.valid_to?` \u2192 ${a.valid_to}`:" \u2192 \u81F3\u4ECA"]})]}),(0,e.jsx)("div",{style:{fontSize:13.5,lineHeight:1.7,paddingLeft:18,textDecoration:a.status==="superseded"?"line-through":"none"},children:a.object}),(0,e.jsx)("div",{style:{fontSize:11.8,paddingLeft:18},children:(0,e.jsxs)("button",{type:"button",className:"plm-btn plm-btn-sm",style:{padding:"0 2px",color:"var(--plm-fg-3)",fontFamily:"var(--plm-mono)",fontSize:11.5},onClick:()=>Sn(String(a.source_path||"").split("#")[0]),children:["\u6765\u6E90\uFF1A",a.source_path]})})]},a.id))})]}),b==="recall"&&(0,e.jsxs)("div",{className:"plm-reading-col",style:{display:"flex",flexDirection:"column",gap:20},children:[(0,e.jsxs)("form",{style:{display:"flex",gap:10,flexShrink:0},onSubmit:async a=>{a.preventDefault(),V.trim()&&se(await F("memory:search",{bodyId:n,query:V,topK:8}))},children:[(0,e.jsx)("input",{className:"plm-input",placeholder:`\u641C\u7D22\u300C${i?.agentName||"\u5F53\u524D\u8BB0\u5FC6 AI"}\u300D\u8BB0\u5F97\u7684\u5185\u5BB9\u2026`,value:V,onChange:a=>Fe(a.target.value)}),(0,e.jsx)("button",{className:"plm-btn plm-btn-primary",type:"submit",children:"\u641C\u7D22"})]}),Z?(0,e.jsxs)("div",{children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",paddingBottom:12,borderBottom:"1px solid var(--plm-hairline)",fontSize:12.2,color:"var(--plm-fg-3)",fontVariantNumeric:"tabular-nums"},children:[(0,e.jsxs)("span",{children:["\u627E\u5230 ",Z.results?.length||0," \u6761\u76F8\u5173\u7247\u6BB5"]}),(0,e.jsxs)("span",{style:{fontFamily:"var(--plm-mono)"},children:[Z.debug?.elapsedMs," ms"]})]}),(0,e.jsx)("div",{className:"plm-rule-list",children:(Z.results||[]).map((a,W)=>(0,e.jsxs)("div",{className:"plm-rule-item",children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12},children:[(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap"},children:[(0,e.jsx)("span",{style:{fontFamily:"var(--plm-mono)",fontSize:11.5,color:"var(--plm-fg-3)"},children:String(W+1).padStart(2,"0")}),(0,e.jsx)("strong",{style:{fontFamily:"var(--plm-mono)",fontSize:12.8},children:a.path}),(0,e.jsxs)("span",{style:{fontSize:11.5,color:"var(--plm-fg-3)",fontFamily:"var(--plm-mono)"},children:["L",a.lineStart,"\u2013",a.lineEnd]}),(0,e.jsx)("span",{style:{fontSize:11.5,color:"var(--plm-fg-3)"},children:[a.ftsRank&&"\u5173\u952E\u8BCD",a.vecRank&&"\u8BED\u4E49",a.pprRank&&"\u5173\u8054"].filter(Boolean).join(" \xB7 ")})]}),(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>Sn(a.path),children:"\u67E5\u770B\u539F\u6587"})]}),(0,e.jsx)("div",{style:{fontSize:13.2,lineHeight:1.7,color:"var(--plm-fg-2)",whiteSpace:"pre-wrap",paddingLeft:26},children:a.snippet})]},W))})]}):(0,e.jsx)("div",{style:{color:"var(--plm-fg-3)",padding:"44px 0",fontSize:13.5},children:"\u8F93\u5165\u5173\u952E\u8BCD\u6216\u95EE\u9898\uFF0C\u68C0\u7D22\u5F53\u524D\u8BB0\u5FC6 AI \u8BB0\u5F97\u7684\u76F8\u5173\u7247\u6BB5\u3002"})]}),Ce&&re&&(0,e.jsx)("div",{className:`plm-qv-overlay ${g==="modal"?"is-modal":""}`,onClick:a=>{g==="modal"&&a.target===a.currentTarget&&Me(!1)},children:(0,e.jsxs)("div",{className:`plm-qv-panel ${g==="modal"?"is-modal":"is-drawer"}`,role:"dialog","aria-label":`\u9605\u8BFB ${re}`,onClick:a=>a.stopPropagation(),children:[(0,e.jsxs)("div",{className:"plm-qv-head",children:[(0,e.jsxs)("div",{className:"plm-qv-title-row",children:[E.length>0&&(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",title:`\u8FD4\u56DE ${E[E.length-1]}`,onClick:()=>{let a=E[E.length-1];J(W=>W.slice(0,-1)),a&&on(a,!1,n,{inPlace:!0})},children:"\u2190 \u8FD4\u56DE"}),(0,e.jsx)("span",{className:"plm-qv-path",title:re,children:re}),he?.anchor&&(0,e.jsxs)("span",{className:"plm-src-badge is-import",children:["#",he.anchor,he.anchorLine?` \xB7 L${he.anchorLine}`:""]})]}),(0,e.jsxs)("div",{className:"plm-qv-actions",children:[(0,e.jsx)("button",{type:"button",className:`plm-btn plm-btn-sm ${xe==="preview"?"plm-btn-subtle":""}`,onClick:()=>Pe("preview"),children:"\u9605\u8BFB"}),(0,e.jsx)("button",{type:"button",className:`plm-btn plm-btn-sm ${xe==="edit"?"plm-btn-subtle":""}`,onClick:()=>Pe("edit"),children:"\u7F16\u8F91"}),xe==="edit"&&(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-primary plm-btn-sm",disabled:G===ue||Re,onClick:async()=>{ge(!0);try{await F("memory:write",{bodyId:n,path:re,content:G,commitMessage:`memory: \u66F4\u65B0 ${re}`}),ce(G),N(`\u5DF2\u4FDD\u5B58 ${re}`),await oe(n)}finally{ge(!1)}},children:Re?"\u4FDD\u5B58\u4E2D\u2026":"\u4FDD\u5B58"}),(0,e.jsx)("button",{type:"button",className:"plm-diff-act-btn",title:g==="modal"?"\u5207\u56DE\u53F3\u4FA7\u62BD\u5C49\uFF08\u4E0E\u56FE\u8C31\u5E76\u6392\uFF09":"\u653E\u5927\u4E3A\u5C45\u4E2D\u5BBD\u5E45\u5F39\u7A97","aria-label":g==="modal"?"\u5207\u56DE\u53F3\u4FA7\u62BD\u5C49":"\u653E\u5927\u4E3A\u5C45\u4E2D\u5F39\u7A97",onClick:()=>H(a=>a==="modal"?"drawer":"modal"),children:g==="modal"?(0,e.jsxs)("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,e.jsx)("rect",{x:"3",y:"3",width:"18",height:"18",rx:"2"}),(0,e.jsx)("line",{x1:"12",y1:"3",x2:"12",y2:"21"})]}):(0,e.jsxs)("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,e.jsx)("polyline",{points:"15 3 21 3 21 9"}),(0,e.jsx)("polyline",{points:"9 21 3 21 3 15"}),(0,e.jsx)("line",{x1:"21",y1:"3",x2:"14",y2:"10"}),(0,e.jsx)("line",{x1:"3",y1:"21",x2:"10",y2:"14"})]})}),(0,e.jsx)("button",{type:"button",className:"plm-diff-act-btn",title:"\u5728\u5B8C\u6574\u6587\u4EF6\u9875\u6253\u5F00","aria-label":"\u5728\u5B8C\u6574\u6587\u4EF6\u9875\u6253\u5F00",onClick:()=>{Me(!1),I("files")},children:(0,e.jsxs)("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,e.jsx)("path",{d:"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"}),(0,e.jsx)("polyline",{points:"15 3 21 3 21 9"}),(0,e.jsx)("line",{x1:"10",y1:"14",x2:"21",y2:"3"})]})}),(0,e.jsx)("button",{type:"button",className:"plm-diff-act-btn",title:"\u5173\u95ED (Esc)","aria-label":"\u5173\u95ED\u9605\u8BFB\u7A97\u53E3",onClick:()=>Me(!1),children:"\u2715"})]})]}),(0,e.jsx)("div",{className:"plm-qv-body",children:xe==="preview"?(0,e.jsx)(ka,{text:G,currentPath:re,fileMetaMap:vn,resolvedLinks:K,activeAnchor:he,onNavigateLink:vt}):(0,e.jsx)("textarea",{className:"plm-qv-editor",value:G,onChange:a=>le(a.target.value)})})]})})]})]}),(h||Y)&&(0,e.jsxs)("div",{className:`plm-toast ${Y?"is-error":""}`,role:"status",children:[(0,e.jsx)("span",{style:{flex:1},children:Y||h}),(0,e.jsx)("button",{type:"button",className:"plm-toast-close",onClick:()=>{N(""),S("")},children:"\u2715"})]}),q==="import"&&(0,e.jsx)(Nt,{initialBodyId:n,onClose:()=>ee(""),onCompleted:()=>oe(n)}),(q==="organize"||q==="bodies")&&(0,e.jsx)("div",{className:"plm-modal-backdrop",onMouseDown:a=>{U.current=a.target===a.currentTarget},onClick:a=>{U.current&&a.target===a.currentTarget&&ee(""),U.current=!1},children:(0,e.jsxs)("div",{className:`plm-modal plm-org-modal ${q==="organize"?"plm-modal-wide":""}`,onMouseDown:a=>a.stopPropagation(),onClick:a=>a.stopPropagation(),onKeyDown:a=>a.stopPropagation(),children:[(0,e.jsxs)("div",{className:"plm-modal-head",children:[(0,e.jsxs)("div",{className:"plm-modal-head-row",children:[(0,e.jsx)("span",{className:"plm-modal-title",children:q==="organize"?"\u6574\u7406\u8BB0\u5FC6":"\u7BA1\u7406\u8BB0\u5FC6 AI"}),(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>ee(""),children:"\u5173\u95ED"})]}),q==="organize"&&(0,e.jsx)("div",{className:"plm-tabs",children:[["history",`\u6574\u7406${qn.length>0?` (${qn.length})`:""}`],["audit",`\u4EBA\u8BBE\u4FEE\u590D${Ye.some(a=>a.status==="pending_review")?" \xB7 \u5F85\u5BA1":We.length>0?` (${We.length})`:""}`],["lint","\u7EF4\u62A4"]].map(([a,W])=>(0,e.jsx)("button",{className:`plm-tab ${Ge===a?"active":""}`,onClick:()=>Be(a),children:W},a))}),q==="bodies"&&(0,e.jsx)("div",{className:"plm-tabs",children:[["list",`\u5DF2\u6709 AI (${p.length})`],["create","\u65B0\u5EFA AI"],["mount","\u63A5\u5165\u672C\u5730\u76EE\u5F55"]].map(([a,W])=>(0,e.jsx)("button",{className:`plm-tab ${_e===a?"active":""}`,onClick:()=>{$n(),kn(""),Ae(a)},children:W},a))})]}),(0,e.jsxs)("div",{className:"plm-modal-body",children:[q==="organize"&&Y&&(0,e.jsxs)("div",{style:{padding:"10px 12px",borderRadius:8,background:"rgba(220, 38, 38, 0.08)",border:"1px solid rgba(220, 38, 38, 0.28)",color:"var(--plm-danger)",fontSize:12.5,lineHeight:1.6,display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:8},children:[(0,e.jsx)("span",{style:{flex:1},children:Y}),(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>S(""),children:"\u5173\u95ED"})]}),q==="organize"&&!Y&&h&&(0,e.jsxs)("div",{style:{padding:"10px 12px",borderRadius:8,background:"var(--plm-surface)",border:"1px solid var(--plm-hairline)",color:"var(--plm-fg-1)",fontSize:12.5,lineHeight:1.6,display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:8},children:[(0,e.jsx)("span",{style:{flex:1},children:h}),(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>N(""),children:"\u5173\u95ED"})]}),q==="organize"&&Ge==="audit"&&(0,e.jsxs)(e.Fragment,{children:[(0,e.jsxs)("div",{className:"plm-org-card",children:[(0,e.jsx)("div",{className:"plm-imp-h2",children:"\u4EBA\u8BBE\u4FEE\u590D"}),(0,e.jsxs)("div",{className:"plm-view-meta",children:["\u6838\u5BF9\u539F\u53E5\u540E\u81EA\u52A8\u4FEE\u590D\uFF0C\u652F\u6301\u64A4\u9500\u3002\u672A\u786E\u8BA4\u7684\u6539\u52A8\u7559\u5F85\u5BA1\u6838\u3002",i?.settings?.personaAuditThreshold?`\u7D2F\u8BA1 ${i.settings.personaAuditThreshold} \u6761\u53CD\u9988\u81EA\u52A8\u8FD0\u884C\u3002`:"\u5F53\u524D\u4EC5\u624B\u52A8\u8FD0\u884C\u3002"]}),(0,e.jsxs)("label",{className:"plm-field",children:[(0,e.jsx)("span",{className:"plm-field-label",children:"\u95EE\u9898\u63CF\u8FF0\uFF08\u53EF\u9009\uFF09"}),(0,e.jsx)("textarea",{className:"plm-textarea",rows:3,placeholder:"\u7559\u7A7A\u81EA\u52A8\u6392\u67E5\uFF0C\u6216\u63CF\u8FF0\u5177\u4F53\u95EE\u9898",value:rn,onChange:a=>s(a.target.value)})]}),We.length>0&&(0,e.jsxs)("details",{style:{fontSize:12.5,color:"var(--plm-fg-2)"},children:[(0,e.jsxs)("summary",{style:{cursor:"pointer",fontWeight:500},children:["\u5F85\u5904\u7406\u53CD\u9988 \xB7 ",We.length]}),(0,e.jsx)("div",{className:"plm-rule-list",style:{marginTop:8},children:We.map(a=>(0,e.jsxs)("div",{className:"plm-rule-item",style:{flexDirection:"row",justifyContent:"space-between",alignItems:"flex-start",padding:"8px 0",gap:10},children:[(0,e.jsxs)("div",{className:"plm-view-body",style:{flex:1},children:[(0,e.jsx)("div",{children:a.issue}),a.context&&(0,e.jsxs)("div",{className:"plm-view-meta",style:{marginTop:2},children:["\u8BED\u5883\uFF1A",a.context]}),a.evidenceSnapshot?.turns?.length>0&&(0,e.jsxs)("details",{className:"plm-view-meta",style:{marginTop:4},children:[(0,e.jsxs)("summary",{style:{cursor:"pointer"},children:["\u6848\u53D1\u73B0\u573A\u8BC1\u636E\uFF08",a.evidenceSnapshot.turns.length," \u6761\u539F\u8BDD",a.evidenceSnapshot.recalledPaths?.length?` \xB7 \u53EC\u56DE ${a.evidenceSnapshot.recalledPaths.length} \u4EFD\u8BB0\u5FC6`:"","\uFF09"]}),(0,e.jsxs)("div",{style:{marginTop:4,padding:"6px 8px",borderRadius:6,background:"var(--plm-bg)",display:"flex",flexDirection:"column",gap:3},children:[a.evidenceSnapshot.turns.map((W,ne)=>(0,e.jsxs)("div",{style:{fontSize:11.5,lineHeight:1.5},children:[(0,e.jsxs)("strong",{children:[W.role==="user"?"\u7528\u6237":"AI","\uFF1A"]}),W.text]},ne)),a.evidenceSnapshot.recalledPaths?.length>0&&(0,e.jsxs)("div",{style:{fontSize:11,fontFamily:"var(--plm-mono)",marginTop:2},children:["\u53EC\u56DE\uFF1A",a.evidenceSnapshot.recalledPaths.join(", ")]})]})]})]}),(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:async()=>{await F("curator:deleteFeedback",{bodyId:n,id:a.id}),oe(n)},children:"\u79FB\u9664"})]},a.id))})]}),(0,e.jsxs)("details",{className:"plm-org-fold",children:[(0,e.jsx)("summary",{children:"\u4FEE\u590D\u8BBE\u7F6E\u4E0E\u53C2\u8003\u5BF9\u8BDD"}),(0,e.jsxs)("div",{className:"plm-org-options",children:[(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:10,fontSize:12.5,color:"var(--plm-fg-2)"},children:[(0,e.jsx)("span",{children:"\u7D2F\u8BA1\u53CD\u9988\u540E\u81EA\u52A8\u4FEE\u590D \xB7 0 \u5173\u95ED"}),(0,e.jsx)("input",{type:"number",min:0,max:20,className:"plm-input",style:{width:72,padding:"4px 8px",textAlign:"center"},defaultValue:i?.settings?.personaAuditThreshold??3,onBlur:async a=>{let W=Math.max(0,Math.min(20,Math.floor(Number(a.target.value)||0)));if(W!==(i?.settings?.personaAuditThreshold??3))try{await F("settings:update",{personaAuditThreshold:W}),N(W>0?`\u5DF2\u8BBE\u7F6E\u6512\u6EE1 ${W} \u6761\u53CD\u9988\u81EA\u52A8\u4FEE\u590D`:"\u5DF2\u5173\u95ED\u81EA\u52A8\u6839\u56E0\u8BCA\u65AD\uFF0C\u4EC5\u4FDD\u7559\u624B\u52A8\u89E6\u53D1"),await oe(n)}catch(ne){S(ne.message)}}},`threshold-${i?.settings?.personaAuditThreshold??3}`)]}),Qn.length>0&&(0,e.jsxs)("details",{style:{fontSize:12.5,color:"var(--plm-fg-2)"},children:[(0,e.jsxs)("summary",{style:{cursor:"pointer"},children:["\u9644\u52A0\u6700\u8FD1\u5BF9\u8BDD\u4F9B\u5BF9\u7167\u5206\u6790\uFF08\u5DF2\u9009 ",fn.size," \u6761\uFF0C\u6700\u591A 3 \u6761\uFF09"]}),(0,e.jsx)("div",{style:{marginTop:10,display:"flex",flexDirection:"column",gap:4,maxHeight:150,overflowY:"auto"},children:Qn.map(a=>{let W=fn.has(a.id);return(0,e.jsxs)("label",{style:{display:"flex",alignItems:"center",gap:8,padding:"4px 6px",cursor:"pointer"},children:[(0,e.jsx)("input",{type:"checkbox",checked:W,disabled:!W&&fn.size>=3,onChange:()=>{En(ne=>{let o=new Set(ne);return o.has(a.id)?o.delete(a.id):o.size<3&&o.add(a.id),o})}}),(0,e.jsx)("span",{style:{overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},children:a.title})]},a.id)})})]}),(0,e.jsxs)("label",{style:{display:"inline-flex",alignItems:"center",gap:8,fontSize:12.5,color:"var(--plm-fg-2)"},children:[(0,e.jsx)("span",{children:"\u5DE5\u4F5C\u6A21\u578B"}),(0,e.jsxs)("select",{className:"plm-select",style:{width:"auto",padding:"6px 10px"},value:De,onChange:a=>xn(a.target.value),children:[(0,e.jsx)("option",{value:"__default__",children:Pn.defaultSelection?`\u9ED8\u8BA4\uFF08${Pn.defaultSelection.model}\uFF09`:"\u5F53\u524D\u9ED8\u8BA4\u6A21\u578B"}),(Pn.options||[]).filter(a=>!a.isDefault).map(a=>(0,e.jsx)("option",{value:`${a.provider}::${a.model}`,children:a.label},`${a.provider}::${a.model}`))]})]})]})]}),(0,e.jsxs)("div",{style:{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"},children:[(0,e.jsx)("button",{className:"plm-btn plm-btn-primary",disabled:Re||sn?.status==="running",onClick:async()=>{mn(),ge(!0),S(""),N("");try{let a=null;if(De!=="__default__"){let[k,M]=De.split("::");k&&M&&(a={provider:k,model:M})}let{jobId:W}=await F("curator:startAudit",{bodyId:n,userNote:rn,dshSessionIds:[...fn],modelOverride:a,applyMode:"repair"}),ne=n;je.current=W,tn({jobId:W,status:"running",stage:"preparing",pages:0,requests:0,maxRequests:40,message:"\u6B63\u5728\u6536\u96C6\u5F85\u6392\u67E5\u6587\u6863\u4E0E\u53CD\u9988\u8BC1\u636E\u2026"});let o=async()=>{try{let k=await F("curator:auditJobStatus",{jobId:W});if(!gn.current||je.current!==W)return;if(tn(k),k.status==="running"){pn.current=setTimeout(o,1500);return}if(je.current="",mn(),ge(!1),k.status==="completed"&&k.report){let M=k.report;s(""),En(new Set),N((M.pagination?`\u5DF2\u68C0\u67E5 ${M.pagination.pages} \u9875\uFF0C`:"")+`\u5DF2\u4FEE\u590D ${M.repairs?.length||0} \u4EFD\u6587\u4EF6\uFF0C${M.proposedUpdates?.length||0} \u4EFD\u5F85\u5BA1\u6838`),await oe(ne)}else k.status==="cancelled"?N("\u5DF2\u53D6\u6D88\u8BCA\u65AD\u4EFB\u52A1"):k.status==="error"&&S(k.error||"\u8BCA\u65AD\u5931\u8D25")}catch(k){if(!gn.current||je.current!==W)return;je.current="",mn(),ge(!1),tn(null),S(k.message)}};pn.current=setTimeout(o,1e3)}catch(a){mn(),tn(null),S(a.message),ge(!1)}},children:sn?.status==="running"?"\u6B63\u5728\u8BCA\u65AD\u5E76\u4FEE\u590D\u2026":Re?"\u6B63\u5728\u63D0\u4EA4\u2026":"\u81EA\u52A8\u8BCA\u65AD\u5E76\u4FEE\u590D"}),sn?.status==="running"&&(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:async()=>{try{let a=await F("curator:cancelAudit",{jobId:sn.jobId});a&&typeof a=="object"&&(tn(a),a.status!=="running"&&(je.current="",mn(),ge(!1)))}catch(a){S(a.message)}},children:"\u53D6\u6D88\u8BCA\u65AD"})]}),sn?.status==="running"&&(0,e.jsx)("div",{style:{fontSize:12,color:"var(--plm-fg-2)",marginTop:6},children:sn.message||"\u6B63\u5728\u6267\u884C\u65E0\u8BB0\u5FC6\u6839\u56E0\u8BCA\u65AD\u2026"})]}),Ye.length>0&&(0,e.jsxs)("div",{style:{borderTop:"1px solid var(--plm-hairline)",paddingTop:16},children:[(0,e.jsx)("div",{className:"plm-field-label",style:{marginBottom:8},children:"\u6700\u8FD1\u4FEE\u590D"}),(0,e.jsx)("div",{className:"plm-rule-list",children:Ye.slice(0,6).map(a=>{let W=a.status==="pending_review",ne=a.undoneAt?"\u81EA\u52A8\u4FEE\u590D\u5DF2\u64A4\u9500":W?"\u5F85\u5BA1\u9605":a.status==="applied"?"\u5DF2\u4FEE\u590D":a.status==="rejected"?"\u5DF2\u9A73\u56DE":a.status==="no_changes"?"\u672A\u751F\u6210\u4FEE\u6539":"\u5DF2\u5E94\u7528",o=R=>R==="delete"||R==="remove"?"\u79FB\u9664":R==="soften"?"\u8F6F\u5316":R==="reframe"?"\u91CD\u5851":R==="demote"?"\u4E0B\u6C89":R==="create"?"\u65B0\u5EFA":"\u91CD\u7EC4",k=R=>R==="create"?"\u65B0\u5EFA":R==="patch"?"\u7CBE\u51C6\u5C40\u90E8\u4FEE\u8BA2":"\u6574\u4F53\u91CD\u6784",M=new Set(Kn[a.id]||[]),j=(a.proposedUpdates||[]).map(R=>R.path),ae=j.filter(R=>!M.has(R)),ze=R=>({rigid_rule:"\u50F5\u786C\u6307\u4EE4",rule_conflict:"\u89C4\u5219\u51B2\u7A81",stale_label:"\u8FC7\u65F6\u6807\u7B7E",example_bias:"\u793A\u4F8B\u504F\u7F6E",prompt_interaction:"\u6846\u67B6\u53E0\u52A0"})[R]||"";return(0,e.jsxs)("details",{className:"plm-org-fold",open:W||void 0,children:[(0,e.jsxs)("summary",{children:[(0,e.jsx)("span",{className:"plm-pill",children:ne})," ",a.repairs?.length>0?`\u81EA\u52A8\u4FEE\u590D ${a.repairs.length} \u4EFD\u6587\u4EF6`:a.summary?.slice(0,42),(0,e.jsx)("small",{children:a.createdAt?.slice(0,10)})]}),(0,e.jsxs)("div",{className:"plm-org-options",children:[(0,e.jsx)("div",{children:a.summary}),a.repairs?.map(R=>(0,e.jsxs)("div",{className:"plm-org-change",children:[(0,e.jsx)("strong",{children:R.path}),R.edits.map((He,Qe)=>(0,e.jsxs)("div",{children:[(0,e.jsx)("del",{children:He.oldString}),(0,e.jsx)("ins",{children:He.newString||"\u5DF2\u79FB\u9664"})]},Qe))]},R.path)),a.repairId&&!a.undoneAt&&(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",disabled:Re,onClick:async()=>{ge(!0);try{await F("curator:undoRepair",{bodyId:n,reportId:a.id}),N("\u5DF2\u6062\u590D\u81EA\u52A8\u4FEE\u590D\u524D\u7684\u6587\u4EF6"),await oe(n)}catch(R){S(R.message)}finally{ge(!1)}},children:"\u64A4\u9500\u672C\u6B21\u81EA\u52A8\u4FEE\u590D"}),a.guardrail&&!a.guardrail.passed&&(0,e.jsxs)("div",{style:{fontSize:12,color:"var(--plm-danger)",padding:"6px 10px",borderRadius:6,background:"var(--plm-surface)"},children:["\u53CD\u7981\u4EE4\u5B88\u536B\u63D0\u793A\uFF1A",a.guardrail.warnings.join("\uFF1B")]}),(0,e.jsxs)("details",{children:[(0,e.jsxs)("summary",{children:["\u6392\u67E5\u8303\u56F4 \xB7 ",(a.inspectedFiles||[]).length," \u4EFD\u6587\u6863"]}),(a.inspectedFiles||[]).join("\u3001")]}),a.diagnostic&&(0,e.jsx)("p",{children:a.diagnostic}),(a.rootCauses||[]).map((R,He)=>(0,e.jsxs)("div",{style:{fontSize:12.5,color:"var(--plm-fg-2)",padding:"6px 10px",borderRadius:8,background:"var(--plm-surface)"},children:[(0,e.jsxs)("span",{style:{fontFamily:"var(--plm-mono)",fontSize:11.5,color:"var(--plm-fg-3)"},children:[R.file,R.lineRange?` (${R.lineRange})`:""]})," ",R.verified&&(0,e.jsx)("span",{className:"plm-pill",style:{fontSize:10.5,marginRight:4},children:"\u539F\u6587\u5DF2\u6838\u9A8C"}),ze(R.causeCategory)&&(0,e.jsx)("span",{className:"plm-pill",style:{fontSize:10.5,marginRight:4},children:ze(R.causeCategory)}),(R.exactQuote||R.quote)&&(0,e.jsxs)("span",{children:["\u300C",R.exactQuote||R.quote,"\u300D\u2014 "]}),(0,e.jsx)("span",{children:R.causalChain||R.reason}),R.verified&&!a.repairs?.some(Qe=>Qe.path===R.file)&&(W||a.status==="no_changes")&&a.trigger!=="manual_quote"&&(0,e.jsxs)("details",{children:[(0,e.jsx)("summary",{children:"\u624B\u52A8\u4FEE\u590D\u8FD9\u53E5\u539F\u6587"}),(0,e.jsxs)("form",{onSubmit:async Qe=>{Qe.preventDefault();let Je=new FormData(Qe.currentTarget).get("replacement");ge(!0);try{await F("curator:repairQuote",{bodyId:n,reportId:a.id,causeIndex:He,replacement:Je}),N("\u5DF2\u751F\u6210\u72EC\u7ACB\u7684\u5355\u53E5\u4FEE\u590D\u63D0\u6848\u3002\u6838\u5BF9\u5DEE\u5F02\u540E\u91C7\u7EB3\uFF0C\u540C\u4E00\u6587\u4EF6\u7684\u65E7\u63D0\u6848\u5C06\u5931\u6548\u3002"),await oe(n)}catch(Ke){S(Ke.message)}finally{ge(!1)}},children:[(0,e.jsx)("textarea",{className:"plm-input",name:"replacement",required:!0,maxLength:4e3,defaultValue:R.exactQuote,rows:4}),(0,e.jsx)("button",{disabled:Re,className:"plm-btn plm-btn-sm",children:"\u9884\u89C8\u5355\u53E5\u4FEE\u590D"})]})]})]},He)),(a.changes||[]).length>0&&(0,e.jsx)("div",{style:{display:"flex",gap:6,flexWrap:"wrap",marginTop:2},children:a.changes.map((R,He)=>(0,e.jsxs)("span",{className:"plm-pill",children:[o(R.type)," \xB7 ",R.file,"\uFF1A",R.explanation]},He))}),W&&(a.proposedUpdates||[]).length>0&&(0,e.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:6,marginTop:4},children:[a.inspectedExtraFiles?.length>0&&(0,e.jsxs)("div",{style:{fontSize:11.5,color:"var(--plm-fg-3)"},children:["\u672C\u6B21\u5BA1\u8BA1\u989D\u5916\u8DE8\u6587\u4EF6\u53D6\u8BC1\uFF1A",a.inspectedExtraFiles.join("\u3001")]}),a.proposedUpdates.map((R,He)=>{let Qe=!M.has(R.path);return(0,e.jsxs)("details",{open:He===0,style:{fontSize:12,background:"var(--plm-surface)",padding:"8px 10px",borderRadius:8,opacity:Qe?1:.55},children:[(0,e.jsxs)("summary",{style:{cursor:"pointer",display:"flex",alignItems:"center",gap:6,flexWrap:"wrap"},children:[(0,e.jsx)("input",{type:"checkbox",checked:Qe,onClick:Je=>Je.stopPropagation(),onChange:()=>{Ct(Je=>{let Ke=new Set(Je[a.id]||[]);return Ke.has(R.path)?Ke.delete(R.path):Ke.add(R.path),{...Je,[a.id]:[...Ke]}})}}),R.fileRole&&(0,e.jsx)("span",{className:"plm-pill",style:{fontSize:10.5},children:R.fileRole}),(0,e.jsx)("span",{className:"plm-pill",style:{fontSize:10.5},children:k(R.action)}),(0,e.jsx)("span",{style:{fontFamily:"var(--plm-mono)",fontWeight:600},children:R.path}),(0,e.jsxs)("span",{style:{color:"var(--plm-fg-3)"},children:["\uFF08",R.charDelta>=0?`+${R.charDelta}`:R.charDelta," \u5B57\u7B26 \xB7 \u5220 ",R.removedLines?.length||0," / \u589E ",R.addedLines?.length||0," \u884C\uFF09"]})]}),R.reason&&(0,e.jsxs)("div",{style:{marginTop:6,fontSize:12,color:"var(--plm-fg-2)"},children:["\u539F\u56E0\uFF1A",R.reason]}),(0,e.jsxs)("div",{style:{marginTop:6,display:"flex",flexDirection:"column",gap:2,fontFamily:"var(--plm-mono)",fontSize:11.5},children:[(R.removedLines||[]).slice(0,12).map((Je,Ke)=>(0,e.jsxs)("div",{style:{color:"#dc2626"},children:["- ",Je]},`r-${Ke}`)),(R.addedLines||[]).slice(0,12).map((Je,Ke)=>(0,e.jsxs)("div",{style:{color:"#15803d"},children:["+ ",Je]},`a-${Ke}`))]})]},He)}),(0,e.jsxs)("div",{style:{display:"flex",gap:8,justifyContent:"flex-end",marginTop:4},children:[(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",disabled:Re,onClick:async()=>{ge(!0);try{await F("curator:rejectAuditReport",{bodyId:n,reportId:a.id}),N("\u5DF2\u9A73\u56DE\u8BE5\u6839\u56E0\u8BCA\u65AD\u63D0\u6848"),await oe(n)}catch(R){S(R.message)}finally{ge(!1)}},children:"\u9A73\u56DE"}),(0,e.jsxs)("button",{className:"plm-btn plm-btn-primary plm-btn-sm",disabled:Re||ae.length===0,onClick:async()=>{ge(!0);try{await F("curator:applyAuditReport",{bodyId:n,reportId:a.id,selectedPaths:ae}),N(`\u5DF2\u5199\u5165\u5E76\u6838\u9A8C ${ae.length} \u4EFD\u6587\u4EF6\uFF0C\u4E0B\u8F6E\u5BF9\u8BDD\u5237\u65B0\u8BB0\u5FC6`),await oe(n)}catch(R){S(R.message)}finally{ge(!1)}},children:["\u91C7\u7EB3\u6240\u9009\uFF08",ae.length,"/",j.length,"\uFF09"]})]})]})]})]},a.id)})})]})]}),q==="organize"&&Ge==="lint"&&(0,e.jsxs)(e.Fragment,{children:[(0,e.jsxs)("div",{className:"plm-org-card",children:[(0,e.jsx)("div",{className:"plm-imp-h2",children:"\u6309\u4E3B\u9898\u6574\u7406\u8BB0\u5FC6"}),(0,e.jsx)("p",{children:"\u6BCF\u6279\u6700\u591A 20 \u4EFD\uFF0C\u4F18\u5148\u5408\u5E76\u788E\u7247\u3002\u4FDD\u7559\u539F\u6587\uFF0C\u786E\u8BA4\u540E\u5199\u5165\u3002"}),(0,e.jsx)("button",{className:"plm-btn plm-btn-primary",disabled:Re,onClick:async()=>{ge(!0),S("");try{let a=Ee?.bodyId===n?Ee.next:0,W=await F("curator:organize",{bodyId:n,offset:a});en({...W,bodyId:n})}catch(a){S(a.message)}finally{ge(!1)}},children:Ee?.bodyId===n&&Ee?.next?"\u8DF3\u8FC7\u672C\u6279\uFF0C\u9884\u89C8\u4E0B\u4E00\u6279":"\u751F\u6210\u6574\u7406\u9884\u89C8"}),Ee&&Ee.bodyId===n&&(0,e.jsxs)(e.Fragment,{children:[(0,e.jsxs)("p",{children:["\u672C\u6279\u68C0\u67E5 ",Ee.scanned," \u4EFD\uFF0C\u7B26\u5408\u6761\u4EF6\u5171 ",Ee.total," \u4EFD\u3002",Ee.changes.length?"\u8BF7\u6838\u5BF9\u4E0B\u5217\u66F4\u6539":"\u672C\u6279\u65E0\u9700\u8C03\u6574"]}),Ee.changes.map(a=>(0,e.jsxs)("details",{children:[(0,e.jsxs)("summary",{children:[a.path," \xB7 ",a.redirect?"\u5408\u5E76\u540E\u79FB\u9664\uFF0C\u94FE\u63A5\u8F6C\u5411 "+a.redirect:"\u66F4\u65B0"]}),(0,e.jsxs)("pre",{style:{whiteSpace:"pre-wrap"},children:["\u539F\u6587",`
`,a.before]}),a.after&&(0,e.jsxs)("pre",{style:{whiteSpace:"pre-wrap"},children:["\u6574\u7406\u540E",`
`,a.after]})]},a.path)),!!Ee.changes.length&&(0,e.jsxs)("button",{className:"plm-btn",disabled:Re,onClick:async()=>{ge(!0),S("");try{await F("curator:applyOrganization",{bodyId:n,id:Ee.id}),en(null),N("\u8BB0\u5FC6\u5DF2\u6574\u7406\u5E76\u5907\u4EFD"),we(await F("memory:lint",{bodyId:n})),await oe(n)}catch(a){S(a.message)}finally{ge(!1)}},children:["\u786E\u8BA4\u5E94\u7528\u672C\u6279 ",Ee.changes.length," \u9879\u66F4\u6539"]}),(0,e.jsx)("button",{className:"plm-btn",disabled:Re,onClick:()=>en(null),children:"\u53D6\u6D88\u9884\u89C8"})]})]}),Oe?(0,e.jsxs)("div",{className:"plm-org-card",children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12},children:[(0,e.jsxs)("div",{children:[(0,e.jsxs)("div",{className:"plm-imp-h2",children:["\u8BB0\u5FC6\u5E93\u5065\u5EB7\u8BC4\u5206\uFF1A",Oe.score," / 100"]}),(0,e.jsx)("div",{className:"plm-view-meta",style:{marginTop:2},children:Oe.issues.length===0?"\u5168\u90E8\u8BB0\u5FC6\u6587\u4EF6\u7ED3\u6784\u4E0E\u94FE\u63A5\u89C4\u8303\u826F\u597D":`\u68C0\u6D4B\u5230 ${Oe.issues.length} \u9879\u53EF\u4F18\u5316\u9879`})]}),(0,e.jsxs)("div",{style:{display:"flex",gap:8},children:[(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",disabled:Re,onClick:async()=>{we(await F("memory:lint",{bodyId:n}))},children:"\u91CD\u65B0\u68C0\u67E5"}),Oe.issues.some(a=>a.fixable)&&(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-primary plm-btn-sm",disabled:Re,onClick:async()=>{let a=await F("memory:autoFixLint",{bodyId:n});we(a.after),N("\u5DF2\u81EA\u52A8\u4FEE\u590D\u683C\u5F0F\u95EE\u9898"),oe(n)},children:"\u4E00\u952E\u81EA\u52A8\u4FEE\u590D"})]})]}),(0,e.jsx)("div",{className:"plm-health-bar",children:(0,e.jsx)("div",{className:`plm-health-fill ${Oe.score<60?"is-danger":Oe.score<85?"is-warn":""}`,style:{width:`${Math.max(4,Math.min(100,Oe.score))}%`}})}),Oe.issues.length>0&&(0,e.jsx)("div",{className:"plm-rule-list",children:Oe.issues.map(a=>(0,e.jsxs)("div",{className:"plm-rule-item",style:{fontSize:13,padding:"9px 0",flexDirection:"row",justifyContent:"space-between",alignItems:"center",gap:10},children:[(0,e.jsx)("span",{className:"plm-view-body",children:a.message}),(0,e.jsxs)("div",{style:{display:"inline-flex",alignItems:"center",gap:6,flexShrink:0},children:[a.path&&(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>{ee(""),Sn(a.path)},children:"\u67E5\u770B"}),(0,e.jsx)("span",{className:"plm-pill",style:{fontSize:11},children:a.fixable?"\u53EF\u81EA\u52A8\u4FEE\u590D":"\u9700\u624B\u52A8\u5904\u7406"})]})]},a.id))})]}):(0,e.jsx)("div",{className:"plm-view-meta",style:{padding:"20px 0"},children:"\u6B63\u5728\u68C0\u67E5\u8BB0\u5FC6\u683C\u5F0F\u2026"}),(0,e.jsxs)("details",{className:"plm-org-fold",children:[(0,e.jsx)("summary",{children:"\u804A\u5929\u9884\u53D6\u4E0E\u68C0\u7D22\u7D22\u5F15"}),(0,e.jsxs)("div",{className:"plm-org-options",children:[(0,e.jsxs)("div",{className:"plm-org-card",children:[(0,e.jsx)("div",{className:"plm-imp-h2",children:"\u804A\u5929\u8BB0\u5FC6\u9884\u53D6 \xB7 \u5168\u5C40"}),(0,e.jsxs)("p",{children:[i?.settings?.autoPrefetch===!1?"\u5F53\u524D\u5DF2\u5173\u95ED":"\u5F53\u524D\u5DF2\u5F00\u542F"," \xB7 \u6700\u591A ",i?.settings?.prefetchTopK," \u4E2A\u7247\u6BB5\uFF0C\u9884\u7B97 ",i?.settings?.prefetchTokenBudget," tokens\u3002\u8FD9\u662F\u81EA\u52A8\u9884\u53D6\u4E0A\u9650\u3002\u6A21\u578B\u53EF\u53E6\u5916\u4E3B\u52A8\u641C\u7D22\u548C\u7FFB\u9875\u3002\u6839\u636E\u6A21\u578B\u4E0A\u4E0B\u6587\u5BB9\u91CF\u9009\u62E9\uFF0C\u7ED9\u5BF9\u8BDD\u4E0E\u56DE\u7B54\u7559\u51FA\u7A7A\u95F4\u3002"]}),(0,e.jsx)("div",{style:{display:"flex",flexWrap:"wrap",gap:8},children:[[5,1500],[10,3600],[16,6e3],[48,24e3],[96,48e3],[192,96e3],[0,0]].map(([a,W])=>(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",disabled:Re,onClick:async()=>{ge(!0);try{await F("settings:update",a?{autoPrefetch:!0,prefetchTopK:a,prefetchTokenBudget:W}:{autoPrefetch:!1}),await oe(n),N(a?"\u5DF2\u66F4\u65B0\u5168\u5C40\u804A\u5929\u8BB0\u5FC6\u9884\u53D6":"\u5DF2\u5173\u95ED\u5168\u5C40\u804A\u5929\u8BB0\u5FC6\u9884\u53D6")}catch(ne){S(ne.message)}finally{ge(!1)}},children:a?a+" \u4E2A\u7247\u6BB5 \xB7 "+W+" tokens":"\u5173\u95ED\u9884\u53D6"},a))})]}),(0,e.jsxs)("div",{className:"plm-org-card",style:{flexDirection:"row",alignItems:"center",justifyContent:"space-between",gap:16},children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"plm-imp-h2",children:"\u6DF7\u5408\u68C0\u7D22\u7D22\u5F15\u7EF4\u62A4"}),(0,e.jsx)("div",{className:"plm-view-meta",style:{marginTop:2},children:"\u82E5\u624B\u52A8\u4FEE\u6539\u4E86\u672C\u5730 Markdown \u76EE\u5F55\u6216\u68C0\u7D22\u547D\u4E2D\u5F02\u5E38\uFF0C\u53EF\u5168\u91CF\u91CD\u5EFA SQLite FTS5 \u4E0E\u56FE\u8C31\u5173\u8054\u7D22\u5F15\u3002"})]}),(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",style:{flexShrink:0},disabled:Re,onClick:async()=>{ge(!0);try{await F("memory:rebuildIndex",{bodyId:n}),N("\u5DF2\u5B8C\u6210\u6DF7\u5408\u68C0\u7D22\u7D22\u5F15\u91CD\u5EFA"),await oe(n)}catch(a){S(a.message)}finally{ge(!1)}},children:Re?"\u91CD\u5EFA\u4E2D\u2026":"\u91CD\u5EFA\u68C0\u7D22\u7D22\u5F15"})]})]})]})]}),q==="organize"&&Ge==="history"&&(0,e.jsxs)(e.Fragment,{children:[(0,e.jsxs)("div",{className:"plm-org-card",children:[(0,e.jsxs)("div",{className:"plm-view-body",children:[(0,e.jsx)("strong",{children:"\u6574\u7406\u8FD1\u671F\u5BF9\u8BDD"})," \xB7 \u63D0\u53D6\u4E8B\u5B9E\u3001\u8865\u5168\u5173\u8054\u3001\u5F52\u6863\u8FC7\u65F6\u4E8B\u4EF6\uFF0C\u786E\u8BA4\u540E\u5199\u5165\u3002"]}),(0,e.jsx)("input",{className:"plm-input",placeholder:"\u6574\u7406\u91CD\u70B9\uFF08\u53EF\u9009\uFF09",value:ke,onChange:a=>mt(a.target.value),disabled:Re}),(0,e.jsxs)("div",{style:{display:"flex",gap:8,justifyContent:"flex-end",flexWrap:"wrap"},children:[(0,e.jsx)("button",{className:"plm-btn plm-btn-subtle plm-btn-sm",disabled:Re,onClick:async()=>{ge(!0),S("");try{await F("dream:run",{bodyId:n,forceLintOnly:!0,mergePolicy:"auto"}),N("\u5DF2\u5B8C\u6210\u79BB\u7EBF\u683C\u5F0F\u89C4\u8303\u6574\u7406"),await oe(n)}catch(a){S(a.message)}finally{ge(!1)}},children:"\u4EC5\u6574\u7406\u683C\u5F0F"}),(0,e.jsx)("button",{className:"plm-btn plm-btn-primary plm-btn-sm",disabled:Re,onClick:async()=>{ge(!0),S("");try{let a=null;if(De!=="__default__"){let[ne,o]=De.split("::");ne&&o&&(a={provider:ne,model:o})}let W=await F("dream:run",{bodyId:n,forceLintOnly:!1,mergePolicy:"review",focusPrompt:ke.trim(),modelOverride:a});mt(""),N(W.status==="pending_review"?"AI \u6DF1\u5EA6\u6574\u7406\u5DF2\u751F\u6210\u5F85\u786E\u8BA4\u53D8\u66F4\uFF0C\u8BF7\u5C55\u5F00 Diff \u5BA1\u9605":`AI \u6DF1\u5EA6\u6574\u7406\u5B8C\u6210\uFF1A${W.summary||W.status}`),await oe(n)}catch(a){S(a.message)}finally{ge(!1)}},children:Re?"AI \u6DF1\u5EA6\u6574\u7406\u4E2D\u2026":"\u8FD0\u884C AI \u6DF1\u5EA6\u6574\u7406"})]})]}),P.length===0?(0,e.jsx)("div",{style:{color:"var(--plm-fg-3)",padding:"28px 0",fontSize:13},children:"\u6682\u65E0\u6574\u7406\u8BB0\u5F55\u3002"}):(0,e.jsx)("div",{className:"plm-rule-list",children:P.map(a=>{let W=wn===a.id;return(0,e.jsxs)("div",{className:"plm-rule-item",style:{gap:6},children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10,flexWrap:"wrap"},children:[(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap"},children:[(0,e.jsx)("strong",{style:{fontSize:13.5},children:a.summary||a.id}),(0,e.jsx)("span",{className:"plm-pill",children:a.status==="merged"?"\u5DF2\u5408\u5E76":a.status==="pending_review"?"\u5F85\u786E\u8BA4":a.status==="no_changes"?"\u65E0\u9700\u53D8\u66F4":a.status}),(0,e.jsx)("span",{className:"plm-pill",style:{fontSize:11},children:a.trigger==="lint_only"?"\u683C\u5F0F\u89C4\u8303":"AI \u6DF1\u5EA6\u6574\u7406"})]}),(0,e.jsxs)("div",{style:{display:"flex",gap:6},children:[(a.files?.length>0||a.factChanges?.length>0)&&(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>Jn(W?"":a.id),children:W?"\u6536\u8D77\u53D8\u66F4":`\u67E5\u770B\u53D8\u66F4 (${a.files?.length||0})`}),a.status==="pending_review"&&(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("button",{className:"plm-btn plm-btn-danger plm-btn-sm",onClick:async()=>{await F("dream:reject",{bodyId:n,runId:a.id}),oe(n)},children:"\u653E\u5F03"}),(0,e.jsx)("button",{className:"plm-btn plm-btn-primary plm-btn-sm",onClick:async()=>{await F("dream:approve",{bodyId:n,runId:a.id}),oe(n)},children:"\u5E94\u7528"})]})]})]}),(0,e.jsxs)("div",{style:{fontSize:12,color:"var(--plm-fg-3)"},children:["\u66F4\u65B0 ",a.files?.length||0," \u7BC7\u8BB0\u5FC6",a.factChanges?.length>0?` \xB7 \u65F6\u5E8F\u4E8B\u5B9E\u53D8\u66F4 ${a.factChanges.length} \u6761`:"",a.finishedAt?` \xB7 ${a.finishedAt.slice(0,16).replace("T"," ")}`:""]}),W&&(0,e.jsx)("div",{style:{marginTop:4,display:"flex",flexDirection:"column",gap:6},children:(a.files||[]).map((ne,o)=>(0,e.jsxs)("div",{style:{background:"var(--plm-surface)",borderRadius:8,padding:"8px 10px",fontFamily:"var(--plm-mono)",fontSize:11.5},children:[(0,e.jsxs)("div",{style:{fontWeight:600,marginBottom:4},children:[ne.path," (+",ne.additions||0," / -",ne.deletions||0,")"]}),(ne.hunks||[]).slice(0,3).flatMap(k=>k.lines||[]).slice(0,20).map((k,M)=>(0,e.jsxs)("div",{style:{color:k.type==="add"?"#15803d":k.type==="del"?"#dc2626":"var(--plm-fg-3)"},children:[k.type==="add"?"+":k.type==="del"?"-":" "," ",k.content]},M))]},o))})]},a.id)})})]}),q==="bodies"&&_e==="list"&&(0,e.jsxs)(e.Fragment,{children:[an&&Tn>0&&(0,e.jsxs)("div",{className:"plm-danger-box",children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center"},children:[(0,e.jsx)("strong",{style:{fontSize:14.5,color:"var(--plm-danger)"},children:Tn===1?`\u786E\u8BA4\u5220\u9664\u300C${an.name}\u300D\uFF1F\uFF08\u7B2C 1/2 \u6B65\uFF09`:`\u6700\u7EC8\u786E\u8BA4\uFF1A\u8F93\u5165\u540D\u79F0\u4EE5\u5220\u9664\u300C${an.name}\u300D\uFF08\u7B2C 2/2 \u6B65\uFF09`}),(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:$n,children:"\u53D6\u6D88"})]}),Tn===1?(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("div",{style:{fontSize:12.5,color:"var(--plm-fg-2)",fontFamily:"var(--plm-mono)",wordBreak:"break-all"},children:an.memoryDir}),an.mounted?(0,e.jsx)("div",{style:{fontSize:12.2,color:"var(--plm-fg-2)"},children:"\u8BE5\u76EE\u5F55\u4E3A\u5916\u90E8\u63A5\u5165\uFF0C\u4EC5\u4ECE\u5217\u8868\u79FB\u9664\uFF0C\u4E0D\u4F1A\u5220\u9664\u78C1\u76D8\u4E0A\u7684\u539F\u59CB\u6587\u4EF6\u5939\u3002"}):(0,e.jsxs)("label",{style:{display:"inline-flex",alignItems:"center",gap:8,fontSize:13,cursor:"pointer"},children:[(0,e.jsx)("input",{type:"checkbox",checked:Fn,onChange:a=>Wn(a.target.checked)}),(0,e.jsx)("span",{children:"\u540C\u65F6\u6C38\u4E45\u5220\u9664\u78C1\u76D8\u4E0A\u7684\u8BB0\u5FC6\u6587\u4EF6\u4E0E\u5386\u53F2\uFF08\u4E0D\u53EF\u6062\u590D\uFF09"})]}),(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"flex-end",gap:8},children:[(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:$n,children:"\u4FDD\u7559"}),(0,e.jsx)("button",{className:"plm-btn plm-btn-danger-solid plm-btn-sm",onClick:()=>Bn(2),children:"\u4E0B\u4E00\u6B65\u786E\u8BA4"})]})]}):(0,e.jsxs)(e.Fragment,{children:[(0,e.jsxs)("div",{style:{fontSize:13,color:"var(--plm-fg)",lineHeight:1.6},children:["\u8BF7\u8F93\u5165\u5B8C\u6574\u7684\u540D\u79F0 ",(0,e.jsx)("strong",{children:an.name})," \u5B8C\u6210\u5220\u9664",Fn?"\uFF08\u5C06\u540C\u65F6\u5220\u9664\u672C\u5730\u6587\u4EF6\uFF09":"\uFF08\u4FDD\u7559\u672C\u5730\u6587\u4EF6\uFF09","\uFF1A"]}),(0,e.jsx)("input",{className:"plm-input",style:{background:"var(--plm-bg)"},placeholder:`\u8F93\u5165\uFF1A${an.name}`,value:Zn,onChange:a=>et(a.target.value),autoFocus:!0}),(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"flex-end",gap:8},children:[(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>Bn(1),children:"\u4E0A\u4E00\u6B65"}),(0,e.jsx)("button",{className:"plm-btn plm-btn-danger-solid plm-btn-sm",disabled:Re||Zn.trim()!==an.name,onClick:async()=>{ge(!0);try{let a=await F("bodies:delete",{bodyId:an.id,deleteFiles:Fn}),W=an.name;$n(),await cn();let ne=an.id===n?a.defaultBodyId||"":n;t(ne),_n(ne),N(`\u5DF2\u5220\u9664\u300C${W}\u300D${a.filesDeleted?"\uFF08\u5DF2\u6E05\u7406\u78C1\u76D8\u6587\u4EF6\uFF09":"\uFF08\u5DF2\u4FDD\u7559\u672C\u5730\u6587\u4EF6\uFF09"}`),await oe(ne)}catch(a){S(a.message)}finally{ge(!1)}},children:Re?"\u5220\u9664\u4E2D\u2026":"\u6C38\u4E45\u5220\u9664"})]})]})]}),p.length===0?(0,e.jsx)("div",{style:{padding:"32px 0",color:"var(--plm-fg-3)",fontSize:13.5},children:"\u6682\u65E0\u8BB0\u5FC6 AI\uFF0C\u5207\u6362\u5230\u300C\u65B0\u5EFA AI\u300D\u521B\u5EFA\u4E00\u4E2A\u3002"}):(0,e.jsx)("div",{className:"plm-rule-list",children:p.map(a=>{let W=In===a.id,ne=a.id===n;return(0,e.jsx)("div",{className:"plm-rule-item",children:W?(0,e.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:10},children:[(0,e.jsxs)("div",{style:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10},children:[(0,e.jsx)("input",{className:"plm-input",placeholder:"\u540D\u79F0\uFF08\u5982\uFF1A\u6893\u6E05\u3001\u5DE5\u4F5C\u642D\u6863\uFF09",value:Nn,onChange:o=>An(o.target.value),autoFocus:!0}),(0,e.jsx)("input",{className:"plm-input",placeholder:"\u4E00\u53E5\u8BDD\u7B80\u4ECB\uFF08\u53EF\u9009\uFF09",value:nn,onChange:o=>gt(o.target.value)})]}),(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"flex-end",gap:6},children:[(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>kn(""),children:"\u53D6\u6D88"}),(0,e.jsx)("button",{className:"plm-btn plm-btn-primary plm-btn-sm",disabled:Re||!Nn.trim(),onClick:async()=>{ge(!0);try{await F("bodies:update",{bodyId:a.id,name:Nn.trim(),tagline:nn.trim()}),kn(""),await cn(),await oe(n)}finally{ge(!1)}},children:"\u4FDD\u5B58"})]})]}):(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:16},children:[(0,e.jsxs)("div",{style:{minWidth:0},children:[(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:8,fontWeight:600,fontSize:14},children:[(0,e.jsx)("span",{className:"plm-dsh-dot",style:{background:a.color||"#2563eb"}}),(0,e.jsx)("span",{children:a.name}),a.isDefault&&(0,e.jsx)("span",{className:"plm-pill plm-pill-ok",children:"\u9ED8\u8BA4"}),a.mounted&&(0,e.jsx)("span",{className:"plm-pill",children:"\u5916\u90E8\u76EE\u5F55"})]}),a.tagline&&(0,e.jsx)("div",{style:{fontSize:12.5,color:"var(--plm-fg-2)",marginTop:3},children:a.tagline}),(0,e.jsx)("div",{style:{fontSize:11.5,color:"var(--plm-fg-3)",fontFamily:"var(--plm-mono)",marginTop:3,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},children:a.memoryDir})]}),(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:2,flexShrink:0},children:[!ne&&(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>{t(a.id),_n(a.id),ee("")},children:"\u5207\u6362"}),(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>{kn(a.id),An(a.name||""),gt(a.tagline||"")},children:"\u6539\u540D"}),!a.isDefault&&(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",disabled:Re,onClick:async()=>{ge(!0);try{await F("bodies:update",{bodyId:a.id,setAsDefault:!0}),await cn(),await oe(n)}finally{ge(!1)}},children:"\u8BBE\u4E3A\u9ED8\u8BA4"}),(0,e.jsx)("button",{className:"plm-btn plm-btn-danger plm-btn-sm",disabled:Re,onClick:()=>{hn(a),Bn(1),Wn(!1),et("")},children:"\u5220\u9664"})]})]})},a.id)})})]}),q==="bodies"&&_e==="create"&&(0,e.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:16},children:[(0,e.jsxs)("label",{className:"plm-field",children:[(0,e.jsx)("span",{className:"plm-field-label",children:"\u540D\u79F0"}),(0,e.jsx)("input",{className:"plm-input",placeholder:"\u7ED9 TA \u8D77\u4E2A\u540D\u5B57\uFF0C\u5982\uFF1A\u6893\u6E05\u3001\u5DE5\u4F5C\u642D\u6863",value:nt,onChange:a=>jn(a.target.value),autoFocus:!0})]}),(0,e.jsxs)("label",{className:"plm-field",children:[(0,e.jsx)("span",{className:"plm-field-label",children:"\u4E00\u53E5\u8BDD\u7B80\u4ECB\uFF08\u53EF\u9009\uFF09"}),(0,e.jsx)("input",{className:"plm-input",placeholder:"\u4EC5\u7528\u4E8E\u5C55\u793A\u533A\u5206\uFF0C\u53EF\u7559\u7A7A",value:ht,onChange:a=>dn(a.target.value)})]}),(0,e.jsxs)("label",{className:"plm-field",children:[(0,e.jsx)("span",{className:"plm-field-label",children:"\u6027\u683C\u4E0E\u6C9F\u901A\u98CE\u683C\uFF08\u53EF\u9009\uFF09"}),(0,e.jsx)("textarea",{className:"plm-textarea",rows:4,placeholder:"\u7559\u7A7A\u5219\u4E0D\u9884\u8BBE\u4EFB\u4F55\u6027\u683C\u9650\u5236\uFF0C\u5B8C\u5168\u4ECE\u65E5\u5E38\u5BF9\u8BDD\u4E2D\u81EA\u7136\u5F62\u6210",value:On,onChange:a=>zn(a.target.value)}),(0,e.jsx)("span",{className:"plm-field-hint",children:"\u521B\u5EFA\u540E\u4F1A\u521D\u59CB\u5316\u5E72\u51C0\u7684\u76EE\u5F55\u6846\u67B6\uFF08MEMORY.md\u3001\u7A7A\u767D persona.md \u4E0E human.md\uFF09\uFF0C\u521D\u59CB\u4E8B\u5B9E\u4E3A 0 \u6761\u3002"})]}),(0,e.jsx)("div",{style:{display:"flex",justifyContent:"flex-end",paddingTop:4},children:(0,e.jsx)("button",{className:"plm-btn plm-btn-primary",disabled:Re||!nt.trim(),onClick:async()=>{ge(!0);try{let a=await F("bodies:create",{name:nt.trim(),tagline:ht.trim(),personaPrompt:On.trim()});jn(""),dn(""),zn(""),await cn(),t(a.bodyId),_n(a.bodyId),ee(""),N(`\u5DF2\u521B\u5EFA\u300C${a.agentName}\u300D`)}catch(a){S(a.message)}finally{ge(!1)}},children:Re?"\u521B\u5EFA\u4E2D\u2026":"\u521B\u5EFA\u8BB0\u5FC6 AI"})})]}),q==="bodies"&&_e==="mount"&&(0,e.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:16},children:[(0,e.jsxs)("label",{className:"plm-field",children:[(0,e.jsx)("span",{className:"plm-field-label",children:"\u672C\u5730\u8BB0\u5FC6\u76EE\u5F55\u8DEF\u5F84"}),(0,e.jsx)("input",{className:"plm-input",placeholder:"\u4F8B\u5982\uFF1A~/Desktop/my-memory",value:Hn,onChange:a=>Xn(a.target.value),autoFocus:!0}),(0,e.jsx)("span",{className:"plm-field-hint",children:"\u76F4\u63A5\u63A5\u5165\u672C\u5730\u5DF2\u6709\u7684\u8BB0\u5FC6\u6587\u4EF6\u5939\uFF0C\u4FDD\u7559\u539F\u6709\u7684 Markdown \u6587\u4EF6\u4E0E\u5168\u90E8 Git \u6F14\u5316\u5386\u53F2\u3002"})]}),(0,e.jsxs)("label",{className:"plm-field",children:[(0,e.jsx)("span",{className:"plm-field-label",children:"\u663E\u793A\u540D\u79F0\uFF08\u53EF\u9009\uFF09"}),(0,e.jsx)("input",{className:"plm-input",placeholder:"\u7559\u7A7A\u5219\u81EA\u52A8\u4ECE persona.md \u8BC6\u522B",value:Gn,onChange:a=>Ue(a.target.value)})]}),(0,e.jsx)("div",{style:{display:"flex",justifyContent:"flex-end",paddingTop:4},children:(0,e.jsx)("button",{className:"plm-btn plm-btn-primary",disabled:Re||!Hn.trim(),onClick:async()=>{ge(!0);try{let a=await F("bodies:mount",{path:Hn.trim(),name:Gn.trim()});Xn(""),Ue(""),await cn(),t(a.bodyId),_n(a.bodyId),ee(""),N(`\u5DF2\u63A5\u5165\u672C\u5730\u8BB0\u5FC6\u5E93\u300C${a.agentName}\u300D`)}catch(a){S(a.message)}finally{ge(!1)}},children:Re?"\u63A5\u5165\u4E2D\u2026":"\u63A5\u5165\u76EE\u5F55"})})]})]})]})})]})}var Ze=require("react"),Sa=require("react-dom");var ie=require("react/jsx-runtime");function Wt(n){let[,t]=(0,Ze.useState)(0);(0,Ze.useEffect)(()=>{let c=wt(()=>t(I=>I+1));Zt().catch(()=>{}),n&&Dn(n).catch(()=>{});let b=n?ea(n):()=>{};return()=>{b(),c()}},[n]);let i=kt(),r=i.bodies.find(c=>c.id===i.defaultBodyId)||i.bodies[0];return{state:Qt(n)||{sessionId:n||"__default__",mode:i.defaultMode||"body",locked:!1,bodyId:r?.id||null,bodyName:r?.name||"\u9ED8\u8BA4\u8BB0\u5FC6\u52A9\u624B",bodyColor:r?.color||"#2563eb",lastRecall:null},bodies:i.bodies||[],heroActive:Kt(n)}}function No(){return(0,ie.jsx)("svg",{width:"11",height:"11",viewBox:"0 0 12 12",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:(0,ie.jsx)("path",{d:"M3 4.5L6 7.5L9 4.5"})})}function Ca({anchorEl:n,placement:t="down",onClose:i,children:r}){let[p,c]=(0,Ze.useState)(null),b=(0,Ze.useRef)(null);return(0,Ze.useEffect)(()=>{if(!n)return;let I=()=>{let w=n.getBoundingClientRect(),u=264,m=t==="down-right"?w.right-u:w.left;m=Math.max(10,Math.min(window.innerWidth-u-10,m)),c(t==="up"?{left:m,bottom:Math.max(10,window.innerHeight-w.top+8),top:"auto"}:{left:m,top:Math.min(window.innerHeight-160,w.bottom+8),bottom:"auto"})};I(),window.addEventListener("resize",I);let x=w=>{n.contains(w.target)||b.current&&b.current.contains(w.target)||i?.()},v=w=>{w.key==="Escape"&&i?.()};return document.addEventListener("mousedown",x),document.addEventListener("keydown",v),()=>{window.removeEventListener("resize",I),document.removeEventListener("mousedown",x),document.removeEventListener("keydown",v)}},[n,t,i]),!p||typeof document>"u"?null:(0,Sa.createPortal)((0,ie.jsx)("div",{ref:b,className:"plm-dsh-popover",style:{left:p.left,top:p.top,bottom:p.bottom},children:r}),document.body)}function Ma({sessionId:n}){let{state:t,bodies:i}=Wt(n),[r,p]=(0,Ze.useState)(!1),[c,b]=(0,Ze.useState)(!1),[I,x]=(0,Ze.useState)(""),v=(0,Ze.useRef)(null);(0,Ze.useEffect)(()=>(Dt(n,!0),()=>Dt(n,!1)),[n]);let w=async m=>{b(!0),x("");try{await na(n,m),p(!1)}catch(C){x(C?.message||"\u5F53\u524D\u5BF9\u8BDD\u5DF2\u9501\u5B9A\uFF0C\u65E0\u6CD5\u5207\u6362"),Dn(n).catch(()=>{})}finally{b(!1)}},u=t.mode==="body"?t.bodyName||"\u8BB0\u5FC6\u52A9\u624B":"\u65E0\u8BB0\u5FC6";return t.locked?(0,ie.jsxs)("span",{className:`plm-dsh-readonly ${t.mode==="stateless"?"is-stateless":""}`,title:"\u5BF9\u8BDD\u5DF2\u5F00\u59CB\uFF0C\u5982\u9700\u5207\u6362\u8BF7\u65B0\u5EFA\u5BF9\u8BDD",children:[(0,ie.jsx)("span",{className:`plm-dsh-dot ${t.mode==="stateless"?"stateless":""}`,style:t.mode==="body"?{background:t.bodyColor||"#2563eb"}:void 0}),(0,ie.jsx)("span",{children:u})]}):(0,ie.jsxs)(ie.Fragment,{children:[(0,ie.jsxs)("button",{ref:v,type:"button",className:`plm-dsh-trigger plm-dsh-trigger-hero ${t.mode==="stateless"?"is-stateless":""}`,onClick:()=>{x(""),cn().catch(()=>{}),Dn(n).catch(()=>{}),p(m=>!m)},title:"\u5F00\u59CB\u5BF9\u8BDD\u524D\u53EF\u9009\u62E9\u8BB0\u5FC6 AI \u6216\u65E0\u8BB0\u5FC6",children:[(0,ie.jsx)("span",{className:`plm-dsh-dot ${t.mode==="stateless"?"stateless":""}`,style:t.mode==="body"?{background:t.bodyColor||"#2563eb"}:void 0}),(0,ie.jsx)("span",{children:u}),(0,ie.jsx)(No,{})]}),r&&(0,ie.jsxs)(Ca,{anchorEl:v.current,placement:"down",onClose:()=>p(!1),children:[(0,ie.jsxs)("div",{className:"plm-dsh-pop-head",children:[(0,ie.jsx)("span",{children:"\u9009\u62E9\u8BB0\u5FC6"}),(0,ie.jsx)("span",{className:"plm-dsh-pop-sub",children:"\u5F00\u59CB\u5BF9\u8BDD\u540E\u9501\u5B9A"})]}),I&&(0,ie.jsx)("div",{className:"plm-dsh-pop-err",children:I}),(0,ie.jsx)("div",{className:"plm-dsh-pop-list",children:i.map(m=>{let C=t.mode==="body"&&t.bodyId===m.id;return(0,ie.jsxs)("button",{type:"button",disabled:c,className:`plm-dsh-pop-item ${C?"active":""}`,onClick:()=>w({mode:"body",bodyId:m.id}),children:[(0,ie.jsx)("span",{className:"plm-dsh-dot",style:{background:m.color||"#2563eb"}}),(0,ie.jsxs)("span",{className:"plm-dsh-pop-item-main",children:[(0,ie.jsxs)("span",{className:"plm-dsh-pop-item-title",children:[m.name,m.isDefault&&(0,ie.jsx)("span",{className:"plm-dsh-mini-badge",children:"\u9ED8\u8BA4"})]}),m.tagline&&(0,ie.jsx)("span",{className:"plm-dsh-pop-item-desc",children:m.tagline})]}),C&&(0,ie.jsx)("span",{className:"plm-dsh-check",children:"\u2713"})]},m.id)})}),(0,ie.jsx)("div",{className:"plm-dsh-pop-divider"}),(0,ie.jsxs)("button",{type:"button",disabled:c,className:`plm-dsh-pop-item ${t.mode==="stateless"?"active":""}`,onClick:()=>w({mode:"stateless"}),children:[(0,ie.jsx)("span",{className:"plm-dsh-dot stateless"}),(0,ie.jsxs)("span",{className:"plm-dsh-pop-item-main",children:[(0,ie.jsx)("span",{className:"plm-dsh-pop-item-title",children:"\u65E0\u8BB0\u5FC6"}),(0,ie.jsx)("span",{className:"plm-dsh-pop-item-desc",children:"\u7EAF\u5BF9\u8BDD\uFF0C\u4E0D\u8BFB\u53D6\u4E5F\u4E0D\u8BB0\u5F55\u8BB0\u5FC6"})]}),t.mode==="stateless"&&(0,ie.jsx)("span",{className:"plm-dsh-check",children:"\u2713"})]})]})]})}function Ia({sessionId:n}){let{state:t,heroActive:i}=Wt(n);if(i&&!t.locked)return null;let r=t.mode==="body"?t.bodyName||"\u8BB0\u5FC6\u52A9\u624B":"\u65E0\u8BB0\u5FC6";return(0,ie.jsxs)("span",{className:`plm-dsh-readonly ${t.mode==="stateless"?"is-stateless":""}`,title:t.mode==="body"?`\u5F53\u524D\u7531\u300C${r}\u300D\u966A\u4F34\u8BB0\u5FC6\uFF0C\u5982\u9700\u5207\u6362\u8BF7\u65B0\u5EFA\u5BF9\u8BDD`:"\u5F53\u524D\u4E3A\u65E0\u8BB0\u5FC6\u5BF9\u8BDD\uFF0C\u5982\u9700\u542F\u7528\u8BB0\u5FC6\u8BF7\u65B0\u5EFA\u5BF9\u8BDD",children:[(0,ie.jsx)("span",{className:`plm-dsh-dot ${t.mode==="stateless"?"stateless":""}`,style:t.mode==="body"?{background:t.bodyColor||"#2563eb"}:void 0}),(0,ie.jsx)("span",{children:r})]})}function Aa({sessionId:n}){let{state:t}=Wt(n),[i,r]=(0,Ze.useState)(!1),p=(0,Ze.useRef)(null);if((0,Ze.useEffect)(()=>{!i||!n||Dn(n).catch(()=>{})},[i,n]),t.mode!=="body")return null;let c=(t.lastRecall?.hitsCount||0)+(t.lastRecall?.factsCount||0);return c===0&&!i?null:(0,ie.jsxs)(ie.Fragment,{children:[(0,ie.jsxs)("button",{ref:p,type:"button",className:"plm-dsh-header-pill",onClick:()=>{n&&Dn(n).catch(()=>{}),r(b=>!b)},title:"\u67E5\u770B\u672C\u8F6E\u60F3\u8D77\u7684\u8BB0\u5FC6",children:[(0,ie.jsx)("span",{className:"plm-dsh-dot",style:{background:t.bodyColor||"#2563eb"}}),(0,ie.jsxs)("span",{children:["\u60F3\u8D77 ",c," \u6761\u8BB0\u5FC6"]})]}),i&&(0,ie.jsxs)(Ca,{anchorEl:p.current,placement:"down-right",onClose:()=>r(!1),children:[(0,ie.jsx)("div",{className:"plm-dsh-pop-head",children:(0,ie.jsxs)("span",{style:{display:"inline-flex",alignItems:"center",gap:6},children:[(0,ie.jsx)("span",{className:"plm-dsh-dot",style:{background:t.bodyColor||"#2563eb"}}),t.bodyName," \xB7 \u672C\u8F6E\u8BB0\u5FC6"]})}),(0,ie.jsxs)("div",{className:"plm-dsh-recall-list",children:[(t.lastRecall?.facts||[]).map(b=>(0,ie.jsxs)("div",{className:"plm-dsh-recall-card",children:[(0,ie.jsxs)("div",{className:"plm-dsh-recall-path",children:["\u4E8B\u5B9E \xB7 ",b.subject," \xB7 ",b.predicate]}),(0,ie.jsx)("div",{className:"plm-dsh-recall-snippet",children:b.object})]},b.id)),(t.lastRecall?.results||[]).map((b,I)=>(0,ie.jsxs)("div",{className:"plm-dsh-recall-card",children:[(0,ie.jsxs)("div",{className:"plm-dsh-recall-path",children:[b.linkedVia==="summary->fact"?"\u5173\u8054\u4E8B\u5B9E \xB7 ":b.linkedVia==="fact->summary"?"\u5173\u7CFB\u603B\u7ED3 \xB7 ":"",b.path," (L",b.lineStart,"-",b.lineEnd,")",b.tone?` \xB7 ${b.tone}`:""]}),(0,ie.jsx)("div",{className:"plm-dsh-recall-snippet",children:String(b.snippet||"").slice(0,110)})]},`${b.path}:${b.lineStart}:${I}`))]})]})]})}var za=`/* Palimpsest \xB7 \u745E\u58EB\u73B0\u4EE3\u4E3B\u4E49\u6781\u7B80\u6392\u7248\u7CFB\u7EDF\uFF08\u514B\u5236\u7559\u767D\u3001\u53BB\u6846\u5316\u8272\u9762\u5C42\u7EA7\u30018px \u7A7A\u95F4\u7F51\u683C\u3001\u96F6 AI \u7D2B\uFF09 */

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
`;var yn=require("react/jsx-runtime"),$a="palimpsest-memory",jt="palimpsest",_a={zh:{panel:"\u8BB0\u5FC6",title:"\u8BB0\u5FC6"},en:{panel:"Memory",title:"Memory"}};function So(){return(0,yn.jsxs)("svg",{width:"16",height:"16",viewBox:"0 0 16 16",fill:"none",stroke:"currentColor",strokeWidth:"1.4",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[(0,yn.jsx)("rect",{x:"3",y:"2.2",width:"10",height:"11.6",rx:"2"}),(0,yn.jsx)("path",{d:"M5.5 5.6h5"}),(0,yn.jsx)("path",{d:"M5.5 8.2h3.6"}),(0,yn.jsx)("circle",{cx:"6.2",cy:"11",r:"0.9",fill:"currentColor",stroke:"none"}),(0,yn.jsx)("circle",{cx:"9.8",cy:"11",r:"0.9",fill:"currentColor",stroke:"none"}),(0,yn.jsx)("path",{d:"M7.1 11h1.8"})]})}var Co="palimpsest-ui",Mo=["slots","locale"];function Io(n){let t=i=>_a.zh[i]||i;n.locale&&typeof n.locale.register=="function"&&(n.effect(()=>n.locale.register(jt,_a),"palimpsest: locale"),typeof n.locale.bind=="function"&&(t=n.locale.bind(jt))),n.effect(()=>{if(typeof document>"u")return()=>{};let i=document.createElement("style");return i.dataset.palimpsestStyle="true",i.textContent=za,document.head.appendChild(i),()=>i.remove()},"palimpsest: styles"),n.effect(()=>{let i=n.locale?{locale:jt}:{},r=[];return r.push(n.slots.inject("main",()=>n.slots.register({name:"main",key:$a,...i},Ft))),r.push(n.slots.inject("sidebar.panellist",()=>n.slots.register({name:"sidebar.panellist",id:$a,order:15,label:()=>t("panel"),...i},So))),r.push(n.slots.inject("conversation.hero.options",()=>n.slots.register({name:"conversation.hero.options",id:"palimpsest-hero-mode",order:10,inject:p=>({sessionId:p}),...i},Ma))),r.push(n.slots.inject("conversation.input.left",()=>n.slots.register({name:"conversation.input.left",id:"palimpsest-composer-mode",order:20,inject:p=>({sessionId:p}),...i},Ia))),r.push(n.slots.inject("conversation.session.header.utilities",()=>n.slots.register({name:"conversation.session.header.utilities",id:"palimpsest-header-recall",order:-10,inject:p=>({sessionId:p}),...i},Aa))),r.push(n.slots.inject("sidebar.session.action",()=>n.slots.register({name:"sidebar.session.action",id:"palimpsest-selective-import",order:20,...i},oa))),()=>{for(let p=r.length-1;p>=0;p-=1)r[p]?.()}},"palimpsest: slots")}

return module.exports; } });
//# sourceMappingURL=client.js.map
