window.__ModuleLoader__.load({ id: "palimpsest", factory: (require) => {
var module = { exports: {} }; var exports = module.exports;
var Ia=Object.create;var vt=Object.defineProperty;var za=Object.getOwnPropertyDescriptor;var Da=Object.getOwnPropertyNames;var La=Object.getPrototypeOf,$a=Object.prototype.hasOwnProperty;var Ra=(n,t)=>{for(var l in t)vt(n,l,{get:t[l],enumerable:!0})},jt=(n,t,l,p)=>{if(t&&typeof t=="object"||typeof t=="function")for(let m of Da(t))!$a.call(n,m)&&m!==l&&vt(n,m,{get:()=>t[m],enumerable:!(p=za(t,m))||p.enumerable});return n};var Aa=(n,t,l)=>(l=n!=null?Ia(La(n)):{},jt(t||!n||!n.__esModule?vt(l,"default",{value:n,enumerable:!0}):l,n)),_a=n=>jt(vt({},"__esModule",{value:!0}),n);var wo={};Ra(wo,{apply:()=>xo,inject:()=>yo,name:()=>bo});module.exports=_a(wo);var oi=require("react");var h=Aa(require("react"),1),ba=require("react-dom");async function F(n,t={},l={}){let p=l.signal||l.timeoutMs?new AbortController:null,m=()=>p?.abort();l.signal?.addEventListener("abort",m,{once:!0}),l.signal?.aborted&&m();let c=l.timeoutMs?setTimeout(m,l.timeoutMs):null;try{let v=await fetch("/api/palimpsest/rpc",{method:"POST",signal:p?.signal,headers:{"Content-Type":"application/json"},credentials:"same-origin",body:JSON.stringify({method:n,params:t})}),x=await v.text(),w=null;try{w=x?JSON.parse(x):null}catch{throw new Error(`\u8BF7\u6C42 ${n} \u5931\u8D25\uFF08HTTP ${v.status}\uFF0C\u670D\u52A1\u8FD4\u56DE\u4E86\u975E JSON \u54CD\u5E94\uFF09`)}if(!v.ok||!w?.ok){let D=new Error(w?.error||`\u8BF7\u6C42 ${n} \u5931\u8D25\uFF08HTTP ${v.status}\uFF09`);throw D.code=w?.code||"",D}return w.result}finally{clearTimeout(c),l.signal?.removeEventListener("abort",m)}}async function Ht(n,{bodyId:t="",signal:l}={}){let p={"Content-Type":"application/octet-stream","X-Palimpsest-Filename":encodeURIComponent(n.name||"export.zip")};t&&(p["X-Palimpsest-Body-Id"]=t);let m=await fetch("/api/palimpsest/upload",{method:"POST",headers:p,credentials:"same-origin",body:n,signal:l}),c=await m.text(),v=null;try{v=c?JSON.parse(c):null}catch{throw new Error(`\u4E0A\u4F20\u6587\u4EF6\u5931\u8D25\uFF08HTTP ${m.status}\uFF0C\u670D\u52A1\u8FD4\u56DE\u4E86\u975E JSON \u54CD\u5E94\uFF09`)}if(!m.ok||!v?.ok)throw new Error(v?.error||`\u4E0A\u4F20\u6587\u4EF6\u5931\u8D25\uFF08HTTP ${m.status}\uFF09`);return v.result}var j=require("react"),ea=require("react-dom");function Xt({jobId:n,request:t,onUpdate:l,onConnectionChange:p=()=>{},onMissing:m=()=>{},intervalMs:c=800,maxRetryMs:v=5e3,schedule:x=setTimeout,unschedule:w=clearTimeout}){let D=!1,k=!1,g=null,f=null,C=0,I=!1,R=async()=>{if(D)return;if(k){I=!0;return}k=!0,f=new AbortController;let d=!1;try{let z=await t(n,f.signal);if(D)return;C=0,p({connected:!0}),l(z),d=!["running","paused"].includes(z.status)}catch(z){if(D)return;z?.code==="IMPORT_JOB_NOT_FOUND"||/未找到对应的导入任务/.test(z?.message||"")?(d=!0,m(z)):(C+=1,p({connected:!1,failures:C,error:z}))}finally{if(k=!1,d&&(D=!0),!D&&!d){let z=I?0:C?Math.min(v,c*2**Math.min(C,3)):c;I=!1,g=x(R,z)}}};return g=x(R,0),{refresh(){if(!D){if(g!==null&&w(g),g=null,k){I=!0;return}R()}},stop(){D=!0,g!==null&&w(g),f?.abort()}}}var Qe=require("react");var se=require("react/jsx-runtime"),Pa=n=>({user:"\u7528\u6237",assistant:"\u52A9\u624B",system:"\u7CFB\u7EDF",tool:"\u5DE5\u5177",legacy:"\u5386\u53F2\u6863\u6848"})[n]||"\u539F\u6587",Ea=n=>({reading:"\u8BFB\u53D6\u4E2D",waiting:"\u7B49\u5F85\u5B50\u7A97\u53E3",complete:"\u5DF2\u5B8C\u6210",failed:"\u5F85\u91CD\u8BD5"})[n]||"\u53C2\u8003\u7A97\u53E3";function qt(n,t){return`${n.segmentIndex?`\u4E3B\u7A97\u53E3 ${n.segmentIndex}/${n.totalSegments||n.segmentIndex}`:`\u53C2\u8003\u7A97\u53E3 ${t+1}`}${n.splitPath?` \xB7 \u5B50\u7A97\u53E3 ${n.splitPath}`:""} \xB7 ${Number(n.totalChars||0).toLocaleString()} \u5B57\u7B26 \xB7 ${Ea(n.state)}`}function Mt(n){if(!n)return"";let t=new Date(n);return Number.isNaN(t.getTime())?"":t.toLocaleString("zh-CN")}function It({job:n,onHide:t}){let[l,p]=(0,Qe.useState)(!0),[m,c]=(0,Qe.useState)(""),[v,x]=(0,Qe.useState)({id:"",offset:0}),[w,D]=(0,Qe.useState)(null),[k,g]=(0,Qe.useState)(!1),[f,C]=(0,Qe.useState)(""),[I,R]=(0,Qe.useState)(0),d=(0,Qe.useRef)(null),z=n.previewDocuments||n.currentDocuments||[],P=new Map;for(let _ of z){let T=_.conversationId||_.id;P.has(T)||P.set(T,[]),P.get(T).push(_)}let u=l?n.currentDocumentId||z[0]?.id||"":m,A=v.id===u?v.offset:0,E=z.find(_=>_.id===u),q=w?.id===u&&w.offset===A?w:null,N=q||(l?w:null);(0,Qe.useEffect)(()=>{if(C(""),!n.id||!u){g(!1);return}let _=!0,T=new AbortController;return g(!0),F("import:previewJobDocument",{jobId:n.id,documentId:u,offset:A},{signal:T.signal,timeoutMs:15e3}).then(G=>{_&&D(G)}).catch(G=>{_&&C(G.name==="AbortError"?"\u8BFB\u53D6\u539F\u6587\u8D85\u65F6\u6216\u8FDE\u63A5\u4E2D\u65AD\uFF0C\u8BF7\u91CD\u8BD5\u3002":G.message||"\u8BFB\u53D6\u539F\u6587\u5931\u8D25")}).finally(()=>{_&&g(!1)}),()=>{_=!1,T.abort()}},[n.id,u,A,I]),(0,Qe.useEffect)(()=>{d.current&&(d.current.scrollTop=0)},[q]);let b=_=>x({id:u,offset:_}),y=!l&&u&&!E;return(0,se.jsxs)("aside",{className:"plm-imp-run-preview","aria-label":"\u6B63\u5728\u5206\u6790\u7684\u804A\u5929\u539F\u6587",children:[(0,se.jsxs)("div",{className:"plm-import-preview-heading",children:[(0,se.jsxs)("div",{children:[(0,se.jsx)("strong",{children:"\u5206\u6790\u539F\u6587"}),(0,se.jsxs)("div",{className:"plm-field-hint",children:[n.sourceConversationCount||P.size," \u4E2A\u4F1A\u8BDD",n.sourceWindowCount?` \xB7 ${n.sourceWindowCount} \u4E2A\u4E3B\u7A97\u53E3`:""," \xB7 \u6309\u539F\u6587\u8303\u56F4\u5206\u6BB5\u663E\u793A"]})]}),(0,se.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm plm-btn-subtle",onClick:t,"aria-label":"\u6536\u8D77\u5206\u6790\u539F\u6587",children:"\u6536\u8D77"})]}),(0,se.jsxs)("label",{className:"plm-import-preview-follow",children:[(0,se.jsx)("input",{type:"checkbox",checked:l,onChange:_=>{p(_.target.checked),_.target.checked||c(u),x({id:"",offset:0})}}),"\u8DDF\u968F\u5F53\u524D\u5206\u6790"]}),u&&(0,se.jsxs)("label",{className:"plm-field",children:[(0,se.jsxs)("span",{className:"plm-field-label",children:["\u539F\u6587\u7A97\u53E3",z.length>1?`\uFF08${z.length} \u4E2A\u53EF\u67E5\u770B\u5206\u6BB5\uFF09`:""]}),(0,se.jsxs)("select",{className:"plm-input","aria-label":"\u9009\u62E9\u5206\u6790\u539F\u6587",value:u,onChange:_=>{p(!1),c(_.target.value),x({id:"",offset:0})},children:[[...P.values()].map((_,T)=>(0,se.jsx)("optgroup",{label:`${_[0].title} \xB7 \u4F1A\u8BDD ${T+1}`,children:_.map((G,oe)=>(0,se.jsx)("option",{value:G.id,children:qt(G,oe)},G.id))},_[0].conversationId||_[0].id)),y&&(0,se.jsx)("option",{value:u,children:q?.title||"\u5DF2\u9009\u62E9\u7684\u804A\u5929\u7A97\u53E3"})]})]}),(0,se.jsxs)("div",{className:"plm-import-preview-content",ref:d,"aria-busy":k,tabIndex:0,"aria-label":"\u804A\u5929\u539F\u6587\u5185\u5BB9",children:[!u&&(0,se.jsx)("div",{className:"plm-import-preview-empty",role:"status",children:"\u5F53\u524D\u9636\u6BB5\u5C1A\u672A\u63D0\u4F9B\u539F\u6587\uFF0C\u5F00\u59CB\u8BFB\u53D6\u540E\u4F1A\u81EA\u52A8\u663E\u793A\u3002"}),k&&!N&&(0,se.jsx)("div",{className:"plm-import-preview-empty",role:"status",children:"\u6B63\u5728\u8BFB\u53D6\u804A\u5929\u539F\u6587\u2026"}),f&&(0,se.jsxs)("div",{className:"plm-import-preview-empty",role:"status",children:[(0,se.jsx)("p",{children:f}),(0,se.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>R(_=>_+1),children:"\u91CD\u8BD5\u8BFB\u53D6"})]}),N&&(0,se.jsxs)(se.Fragment,{children:[(0,se.jsxs)("div",{className:"plm-import-preview-meta",children:[N.title,(0,se.jsx)("br",{}),qt({...N,state:E?.state},z.findIndex(_=>_.id===N.id)),(0,se.jsx)("br",{}),Mt(N.startTime),N.endTime&&N.endTime!==N.startTime?` \u2014 ${Mt(N.endTime)}`:"",(0,se.jsx)("br",{}),N.messageCount," \u6761\u6D88\u606F\u7247\u6BB5 \xB7 ",N.totalChars.toLocaleString()," \u5B57\u7B26"]}),N.sample.map((_,T)=>(0,se.jsxs)("article",{className:"plm-import-preview-message",children:[(0,se.jsxs)("div",{className:"plm-import-preview-message-meta",children:[(0,se.jsx)("strong",{children:Pa(_.role)}),(0,se.jsx)("span",{children:Mt(_.timestamp)}),(0,se.jsx)("span",{className:_.ownership==="context"?"plm-import-preview-context":"",children:_.ownership==="context"?"\u4EC5\u4F5C\u4E0A\u4E0B\u6587":"\u4E3B\u5206\u6790\u8303\u56F4"})]}),(0,se.jsx)("div",{className:"plm-import-preview-text",children:_.text})]},`${_.messageId}-${_.rangeStart}-${T}`)),!N.sample.length&&(0,se.jsx)("div",{className:"plm-import-preview-empty",children:"\u5F53\u524D\u7A97\u53E3\u6CA1\u6709\u6587\u672C\u5185\u5BB9\u3002"})]})]}),N&&(0,se.jsxs)("div",{className:"plm-import-preview-pagination",children:[(0,se.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",disabled:!q||q.offset===0,onClick:()=>b(q.previousOffset),children:"\u4E0A\u4E00\u9875"}),(0,se.jsxs)("span",{"aria-live":"polite",children:[N.totalChars?N.offset+1:0,"\u2013",N.end," / ",N.totalChars]}),(0,se.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",disabled:!q||q.nextOffset===null,onClick:()=>b(q.nextOffset),children:"\u4E0B\u4E00\u9875"})]})]})}var Sn=require("react"),me=require("react/jsx-runtime");function Ta(n){if(!n)return"\u672A\u77E5\u65F6\u95F4";let t=new Date(n);return Number.isNaN(t.getTime())?"\u672A\u77E5\u65F6\u95F4":t.toLocaleString("zh-CN")}function Ba(n){return n.stalled?"\u7591\u4F3C\u5361\u4F4F":n.status==="running"?"\u8FDB\u884C\u4E2D":n.status==="paused"?"\u5DF2\u6682\u505C":n.status==="done"?"\u5DF2\u5B8C\u6210":n.status==="cancelled"?"\u5DF2\u53D6\u6D88 \xB7 \u53EF\u7EE7\u7EED":n.status==="error"?"\u5931\u8D25 \xB7 \u53EF\u7EE7\u7EED":"\u53EF\u7EE7\u7EED"}function zt({records:n,loading:t,error:l,busyId:p,onRefresh:m,onOpen:c,onDelete:v}){let[x,w]=(0,Sn.useState)(()=>new Set),[D,k]=(0,Sn.useState)([]),[g,f]=(0,Sn.useState)(!0),C=(0,Sn.useMemo)(()=>n.filter(u=>x.has(u.id)),[n,x]),I=n.filter(u=>D.includes(u.id)),R=n.length>0&&n.slice(0,50).every(u=>x.has(u.id));(0,Sn.useEffect)(()=>{w(u=>new Set([...u].filter(A=>n.some(E=>E.id===A))))},[n]);let d=()=>{w(R?new Set:new Set(n.slice(0,50).map(u=>u.id)))},z=u=>{p||!u.length||(f(!0),k(u))},P=async()=>{if(!D.length||p)return;let u=D;k([]),await v(u,{purge:g,force:I.some(A=>["running","paused"].includes(A.status))}),w(A=>new Set([...A].filter(E=>!u.includes(E))))};return(0,me.jsxs)("section",{className:"plm-import-history","aria-label":"\u6700\u8FD1\u5206\u6790",children:[(0,me.jsxs)("div",{className:"plm-import-history-heading",children:[(0,me.jsxs)("div",{children:[(0,me.jsxs)("div",{className:"plm-imp-h2",children:["\u6700\u8FD1\u5206\u6790",n.length>0?`\uFF08${n.length}\uFF09`:""]}),(0,me.jsx)("div",{className:"plm-imp-meta",children:"\u7EE7\u7EED\u4E0A\u6B21\u8FDB\u5EA6\u6216\u67E5\u770B\u6210\u679C\uFF0C\u5DF2\u5B8C\u6210\u5206\u6BB5\u81EA\u52A8\u590D\u7528"})]}),(0,me.jsxs)("div",{className:"plm-import-history-tools",children:[n.length>0&&(0,me.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",disabled:!!p,onClick:d,children:R?"\u53D6\u6D88\u5168\u9009":"\u5168\u9009"}),C.length>0&&(0,me.jsxs)("button",{type:"button",className:"plm-btn plm-btn-sm plm-btn-danger-quiet",disabled:!!p,onClick:()=>z(C.map(u=>u.id)),children:["\u5220\u9664\u6240\u9009\uFF08",C.length,"\uFF09"]}),(0,me.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",disabled:t||!!p,onClick:m,children:t?"\u67E5\u627E\u4E2D\u2026":"\u5237\u65B0"})]})]}),l&&(0,me.jsx)("div",{className:"plm-imp-meta",style:{color:"var(--plm-danger)"},role:"status",children:l}),!t&&!l&&!n.length&&(0,me.jsx)("div",{className:"plm-import-history-empty",children:"\u6682\u65E0\u6700\u8FD1\u5206\u6790\u8BB0\u5F55\uFF0C\u4E0A\u4F20\u65B0\u6587\u4EF6\u540E\u4F1A\u81EA\u52A8\u51FA\u73B0\u5728\u8FD9\u91CC\u3002"}),n.length>0&&(0,me.jsx)("div",{className:"plm-import-history-list",role:"list","aria-label":"\u5206\u6790\u8BB0\u5F55",children:n.slice(0,50).map(u=>{let A=D.includes(u.id),E=["running","paused"].includes(u.status),q=u.sourceWindowIds?.length||u.total||0;return(0,me.jsxs)("div",{className:"plm-import-history-card",role:"listitem",children:[(0,me.jsxs)("div",{className:"plm-import-history-main",children:[(0,me.jsx)("input",{"aria-label":`\u9009\u62E9${u.sourceName||"\u5206\u6790\u8BB0\u5F55"}`,type:"checkbox",checked:x.has(u.id),onChange:N=>w(b=>{let y=new Set(b);return N.target.checked?y.add(u.id):y.delete(u.id),y})}),(0,me.jsxs)("div",{className:"plm-import-history-info",children:[(0,me.jsx)("div",{className:"plm-import-history-title",title:u.sourceName||"\u804A\u5929\u8BB0\u5F55\u5206\u6790",children:u.sourceName||"\u804A\u5929\u8BB0\u5F55\u5206\u6790"}),(0,me.jsxs)("div",{className:"plm-import-history-sub",children:[(0,me.jsxs)("span",{className:"plm-import-history-status",children:[(0,me.jsx)("i",{className:u.status==="done"?"complete":E?"active":"idle","aria-hidden":"true"}),Ba(u)]}),(0,me.jsx)("span",{children:"\xB7"}),(0,me.jsxs)("span",{children:[u.archivedSegments||0,"/",q," \u7A97\u53E3"]}),(0,me.jsx)("span",{children:"\xB7"}),(0,me.jsx)("span",{children:Ta(u.updatedAt||u.createdAt)})]})]})]}),(0,me.jsx)("div",{className:"plm-import-history-actions",children:A&&D[0]!==u.id?(0,me.jsx)("span",{className:"plm-imp-meta",children:"\u5C06\u4E00\u5E76\u5220\u9664"}):A?(0,me.jsxs)(me.Fragment,{children:[(0,me.jsxs)("label",{className:"plm-import-purge-option",children:[(0,me.jsx)("input",{type:"checkbox",checked:g,onChange:N=>f(N.target.checked)}),"\u6E05\u9664\u7F13\u5B58"]}),(0,me.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm plm-btn-danger-quiet",disabled:!!p,onClick:P,children:E?"\u53D6\u6D88\u5E76\u5220\u9664":"\u786E\u8BA4\u5220\u9664"}),(0,me.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>k([]),children:"\u4FDD\u7559"})]}):(0,me.jsxs)(me.Fragment,{children:[(0,me.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm plm-btn-primary",disabled:!!p,onClick:()=>c(u),children:p===u.id?"\u5904\u7406\u4E2D\u2026":E?"\u67E5\u770B\u8FDB\u5EA6":"\u6253\u5F00"}),(0,me.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm plm-btn-danger-quiet",disabled:!!p,onClick:()=>z([u.id]),"aria-label":`\u5220\u9664${u.sourceName||"\u5206\u6790\u8BB0\u5F55"}`,children:E?"\u53D6\u6D88":"\u5220\u9664"})]})})]},u.id)})})]})}var Cn=require("react");function Gt(){let n=(0,Cn.useRef)(!0),t=(0,Cn.useRef)(new Set),l=(0,Cn.useRef)(new Map);return(0,Cn.useEffect)(()=>(n.current=!0,()=>{n.current=!1;for(let p of t.current)p.abort();t.current.clear(),l.current.clear()}),[]),(0,Cn.useCallback)(async(p,m)=>{if(!n.current||l.current.has(p))return;let c=new AbortController;l.current.set(p,c),t.current.add(c);try{return await m({signal:c.signal,isCurrent:()=>n.current&&!c.signal.aborted})}finally{t.current.delete(c),l.current.get(p)===c&&l.current.delete(p)}},[])}var Dt=new Set,yt=new Map,nt=new Set,bt=new Map,at={defaultMode:"body",defaultBodyId:"default",defaultMergePolicy:"auto",bodies:[]},tt="",Ut=!1;function Fa(n,t){return!n||!t?n!==t:n.mode!==t.mode||n.locked!==t.locked||n.bodyId!==t.bodyId||n.bodyName!==t.bodyName||n.lastRecall?.at!==t.lastRecall?.at||n.lastRecall?.hitsCount!==t.lastRecall?.hitsCount||n.lastRecall?.factsCount!==t.lastRecall?.factsCount}function ot(){for(let n of Dt)try{n()}catch{}}function xt(n){return Dt.add(n),()=>Dt.delete(n)}function Lt(n,t){let l=String(n||"__default__"),p=t?!nt.has(l):nt.has(l);t?nt.add(l):nt.delete(l),p&&ot()}function Yt(n){return nt.has(String(n||"__default__"))}function wt(){return at}function it(){return tt||at.defaultBodyId||at.bodies[0]?.id||"default"}function $n(n){n&&(tt=n,ot())}function Vt(n){return yt.get(String(n||"__default__"))||null}async function en({signal:n}={}){let t=await F("bodies:list",{},{signal:n});return at=t,Ut=!0,(!tt||!t.bodies.some(l=>l.id===tt))&&(tt=t.defaultBodyId||t.bodies[0]?.id||"default"),ot(),t}async function Jt(){return Ut?at:en()}async function Rn(n){let t=String(n||"__default__"),l=yt.get(t),p=await F("session:getState",{sessionId:t});return yt.set(t,p),Fa(l,p)&&ot(),p}function Kt(n){if(!n)return()=>{};let t=String(n),l=bt.get(t);return l||(l={refs:0,timer:setInterval(()=>{typeof document<"u"&&document.visibilityState==="hidden"||Rn(t).catch(()=>{})},4e3)},bt.set(t,l)),l.refs+=1,()=>{let p=bt.get(t);p&&(p.refs-=1,p.refs<=0&&(clearInterval(p.timer),bt.delete(t)))}}async function Qt(n,t){let l=String(n||"__default__"),p=await F("session:setState",{sessionId:l,...t});return yt.set(l,p),ot(),p}var o=require("react/jsx-runtime");function $t(n){if(!n)return"\u672A\u77E5\u65F6\u95F4";let t=new Date(n);if(Number.isNaN(t.getTime()))return"\u672A\u77E5\u65F6\u95F4";let l=p=>String(p).padStart(2,"0");return`${t.getFullYear()}-${l(t.getMonth()+1)}-${l(t.getDate())}`}function Zt(n){return n==="deepseek-v3-zip"?"DeepSeek \u5B98\u65B9\u5BFC\u51FA v3":n==="archive-zip"?"ZIP \u5BFC\u51FA\u5305":n==="json"?"JSON \u5BFC\u51FA":n==="text"?"\u6587\u672C\u804A\u5929\u8BB0\u5F55":""}function kt({initialBodyId:n="",onClose:t,onCompleted:l}){let[p,m]=(0,j.useState)(1),[c,v]=(0,j.useState)(()=>wt().bodies||[]),[x,w]=(0,j.useState)(()=>n||it()),[D,k]=(0,j.useState)([]),[g,f]=(0,j.useState)("~/Palimpsest-Imports"),[C,I]=(0,j.useState)("~/Palimpsest-Imports/memory-archive"),[R,d]=(0,j.useState)("~/Palimpsest-Imports/memory-archive"),[z,P]=(0,j.useState)(null),[u,A]=(0,j.useState)(!1),[E,q]=(0,j.useState)(!1),[N,b]=(0,j.useState)(!1),[y,_]=(0,j.useState)("existing"),[T,G]=(0,j.useState)(""),[oe,re]=(0,j.useState)(""),[Ee,ve]=(0,j.useState)(!1),[ge,ze]=(0,j.useState)(!1),[pe,Re]=(0,j.useState)(!1),[r,L]=(0,j.useState)(!1),B=(0,j.useRef)(!1),U=(0,j.useRef)(0),V=(0,j.useRef)(t),Q=(0,j.useRef)(l);V.current=t,Q.current=l;let[Z,ae]=(0,j.useState)(""),[ce,Fe]=(0,j.useState)(""),[de,Ie]=(0,j.useState)(""),[We,Ge]=(0,j.useState)(""),[le,Te]=(0,j.useState)(""),[be,ye]=(0,j.useState)([]),[ie,X]=(0,j.useState)(!1),[$,ee]=(0,j.useState)(""),[ne,De]=(0,j.useState)(!1),[Se,Le]=(0,j.useState)(!1),[ke,Xe]=(0,j.useState)("default"),[_e,Pe]=(0,j.useState)(()=>new Set),[Oe,nn]=(0,j.useState)(""),[je,He]=(0,j.useState)(null),[Hn,tn]=(0,j.useState)(!1),[_n,an]=(0,j.useState)({}),[gn,pt]=(0,j.useState)({available:!0,options:[],defaultSelection:null}),[on,hn]=(0,j.useState)("__default__"),[s,$e]=(0,j.useState)(null),[Xn,fe]=(0,j.useState)(""),[St,vn]=(0,j.useState)(""),[qn,Mn]=(0,j.useState)(!0),[dt,Gn]=(0,j.useState)([]),[mt,In]=(0,j.useState)(!1),[ct,Pn]=(0,j.useState)(""),[pn,bn]=(0,j.useState)(""),[dn,yn]=(0,j.useState)(""),zn=(0,j.useRef)(null),we=Gt(),Un=(0,j.useRef)(""),mn=(0,j.useRef)(""),[Dn,xn]=(0,j.useState)(""),wn=(0,j.useCallback)(()=>{if(s?.status==="running"||s?.status==="paused"){xn(s.status==="paused"?"\u4EFB\u52A1\u5DF2\u6682\u505C\u3002\u5173\u95ED\u7A97\u53E3\u540E\u4ECD\u53EF\u4ECE\u6700\u8FD1\u5206\u6790\u7EE7\u7EED\u5904\u7406\u3002":"\u4EFB\u52A1\u4F1A\u5728\u540E\u53F0\u7EE7\u7EED\u8FD0\u884C\u3002");return}if(ie||N||ge){xn(ie?"\u6B63\u5728\u8BFB\u53D6\u6765\u6E90\u3002\u5173\u95ED\u7A97\u53E3\u4F1A\u505C\u6B62\u672C\u6B21\u8BFB\u53D6\u3002":"\u5F53\u524D\u64CD\u4F5C\u4ECD\u5728\u8FDB\u884C\uFF0C\u5173\u95ED\u7A97\u53E3\u4F1A\u4E2D\u6B62\u672A\u5B8C\u6210\u7684\u8BF7\u6C42\u3002");return}V.current?.()},[s?.status,ie,N,ge]),Ue=()=>we("history",async({signal:i,isCurrent:S})=>{In(!0),Pn("");try{let M=await F("import:listAnalyses",{},{signal:i,timeoutMs:2e4});S()&&Gn(M.analyses||[])}catch(M){S()&&Pn(M.message||"\u8BFB\u53D6\u6700\u8FD1\u5206\u6790\u5931\u8D25")}finally{S()&&In(!1)}});(0,j.useEffect)(()=>{Ue()},[]),(0,j.useEffect)(()=>{fe("")},[p]);let Yn=i=>we(`history-open:${i.id}`,async({signal:S,isCurrent:M})=>{if(!(pn||ge)){bn(i.id),fe(""),vn("");try{let O=await F("import:openAnalysis",{analysisId:i.id},{signal:S,timeoutMs:2e4});if(!M())return;O.bodyId&&w(O.bodyId),O.archiveDir&&d(O.archiveDir),hn(O.modelOverride?.provider&&O.modelOverride?.model?`${O.modelOverride.provider}::${O.modelOverride.model}`:"__default__"),yn(i.id),A(!0),$e(O),Mn(!0),m(3),O.status==="done"&&Q.current?.(O.result)}catch(O){M()&&fe(O.message||"\u6253\u5F00\u5206\u6790\u8BB0\u5F55\u5931\u8D25")}finally{M()&&bn("")}}}),Vn=(i,{purge:S=!1,force:M=!1}={})=>we("history-delete",async({signal:O,isCurrent:te})=>{if(!(!i.length||pn||ge)){bn(i[0]),Pn("");try{if(await F("import:deleteAnalysis",{analysisIds:i,purge:S,force:M},{signal:O,timeoutMs:3e4}),!te())return;Gn(Ce=>Ce.filter(xe=>!i.includes(xe.id))),i.includes(dn)&&(mn.current="",yn(""),A(!1),$e(null),m(1)),Ue()}catch(Ce){te()&&Pn(Ce?.message||"\u5220\u9664\u5206\u6790\u8BB0\u5F55\u5931\u8D25")}finally{te()&&bn("")}}});(0,j.useEffect)(()=>{we("initial-load",async({signal:i,isCurrent:S})=>{let[M,O,te]=await Promise.allSettled([en({signal:i}),F("curator:listModels",{},{signal:i}),F("import:listWorkspaces",{},{signal:i})]);if(S()){if(M.status==="fulfilled"){let Ce=M.value,xe=Ce.bodies||[];v(xe),xe.length>0&&(!x||!xe.some(sn=>sn.id===x))&&w(Ce.defaultBodyId||xe[0].id)}if(O.status==="fulfilled"&&pt(O.value),te.status==="fulfilled"){let Ce=te.value,xe=Ce?.workspaces||[],sn=Ce?.defaultImportDir||"~/Palimpsest-Imports",ht=Ce?.defaultArchiveDir||`${sn}/memory-archive`;if(k(xe),f(sn),I(ht),d(ht),re(sn),q(!!Ce?.canPickDirectory),ht){let un=await F("import:inspectArchive",{archiveDir:ht},{signal:i}).catch(()=>null);S()&&un?.exists&&un?.completedSegments>0&&P(un)}let Wt=un=>String(un||"").trim().replace(/\/+$/,""),et="";try{et=Wt(window.localStorage?.getItem("palimpsest:lastWorkspaceCwd")||"")}catch{}let Ct=et?xe.find(un=>Wt(un.path)===et):null,Ot=Ct||xe.find(un=>un.exists!==!1)||xe[0];Ct?.path?(_("existing"),G(Ct.path)):et?(_("custom"),re(et)):Ot?.path?(_("existing"),G(Ot.path)):(_("custom"),G(sn))}else _("custom"),G("~/Palimpsest-Imports"),re("~/Palimpsest-Imports")}})},[]),(0,j.useEffect)(()=>{let i=S=>{S.key==="Escape"&&(S.preventDefault(),wn())};return document.addEventListener("keydown",i,!0),()=>document.removeEventListener("keydown",i,!0)},[wn]);let cn=s?.id||"",Jn=s?.status||"";(0,j.useEffect)(()=>{cn&&(mn.current=cn)},[cn]),(0,j.useEffect)(()=>{if(!cn||!["running","paused"].includes(Jn))return;let i=Xt({jobId:cn,request:(S,M)=>F("import:getJob",{jobId:S},{signal:M,timeoutMs:15e3}),onUpdate:S=>{let M=Un.current;Un.current=S.status,$e(S),(S.status!=="running"||!S.pauseRequested)&&L(!1),["running","paused"].includes(S.status)||Re(!1),S.status==="done"&&Q.current?.(S.result),["done","error","cancelled"].includes(S.status)&&["running","paused"].includes(M)&&Ue()},onConnectionChange:({connected:S,error:M})=>vn(S?"":M?.message||"\u8FDE\u63A5\u6682\u65F6\u4E2D\u65AD"),onMissing:()=>{vn(""),fe("\u540E\u53F0\u4EFB\u52A1\u5DF2\u91CD\u542F\uFF0C\u5DF2\u5B58\u6863\u7684\u5206\u6790\u6210\u679C\u4ECD\u4FDD\u7559\uFF1B\u53EF\u7EE7\u7EED\u5904\u7406\u6216\u91CD\u65B0\u8BFB\u53D6\u5B58\u6863\u3002"),$e(S=>S&&{...S,status:"error",error:"\u540E\u53F0\u4EFB\u52A1\u5DF2\u91CD\u542F"}),Re(!1),L(!1)}});return zn.current=i,()=>{i.stop(),zn.current===i&&(zn.current=null)}},[cn,Jn]);let ut=()=>we("parse",async({signal:i,isCurrent:S})=>{if(!ie){fe(""),X(!0);try{let M=await F("import:listDshSessions",{bodyId:x||void 0},{signal:i});if(!S())return;let O=M.sessions||[];if(O.length===0){fe("\u5F53\u524D\u8F6F\u4EF6\u91CC\u8FD8\u6CA1\u6709\u53EF\u8BFB\u53D6\u7684\u5386\u53F2\u5BF9\u8BDD\uFF0C\u53EF\u4EE5\u76F4\u63A5\u4E0A\u4F20\u804A\u5929\u8BB0\u5F55\u538B\u7F29\u5305\u3002");return}Fe(""),A(!1),yn(""),mn.current="",$e(null),Ie("\u672C\u673A\u5DF2\u6709\u5386\u53F2\u5BF9\u8BDD"),ye(O),Pe(new Set),an({}),nn(""),He(null),m(2)}catch(M){S()&&fe(M.message)}finally{S()&&X(!1)}}}),Kn=i=>{mn.current="",A(!1),yn(""),Fe(i.batchId),Ie(i.filename),Ge(i.format||""),ye(i.conversations||[]),Pe(new Set),an({}),ee(""),De(!1),$e(null),nn(""),He(null),Le(!1),Xe("default"),m(2)},Qn=i=>we("parse",async({signal:S,isCurrent:M})=>{if(!ie&&i){if(i.size>1024*1024*1024){fe("\u6240\u9009\u6587\u4EF6\u8D85\u8FC7 1GB \u4E0A\u9650\uFF0C\u8BF7\u68C0\u67E5\u6587\u4EF6\u540E\u91CD\u8BD5");return}fe(""),X(!0);try{let O=await Ht(i,{bodyId:x||"",signal:S});if(!M())return;Kn(O)}catch(O){M()&&fe(O.message)}finally{M()&&X(!1)}}}),En=()=>we("parse",async({signal:i,isCurrent:S})=>{if(ie)return;let M=le.trim();if(M){fe(""),X(!0);try{let O=await F("import:parseLocalPath",{bodyId:x||void 0,filePath:M},{signal:i});if(!S())return;Kn(O)}catch(O){S()&&fe(O.message)}finally{S()&&X(!1)}}}),ft=i=>{let S=++U.current;return nn(i.id),tn(!0),He(null),fe(""),we(`preview:${S}`,async({signal:M,isCurrent:O})=>{try{let te=await F("import:previewConversation",{batchId:ce||void 0,conversationId:ce?i.id:void 0,sessionId:ce?void 0:i.id},{signal:M});if(!O()||S!==U.current)return;He(te),te&&i.lazy&&ye(Ce=>Ce.map(xe=>xe.id===i.id?{...xe,title:te.title||xe.title,messageCount:te.messageCount??xe.messageCount,totalChars:te.totalChars??xe.totalChars,estimatedChunks:te.estimatedChunks??xe.estimatedChunks,attachmentCount:te.attachmentCount??xe.attachmentCount,isLong:te.isLong??xe.isLong,preview:te.preview||xe.preview,lazy:!1}:xe))}catch(te){if(!O()||S!==U.current)return;fe(te.message)}finally{O()&&S===U.current&&tn(!1)}})},gt=(0,j.useMemo)(()=>be.some(i=>i.pinned),[be]),Tn=(0,j.useMemo)(()=>{let i=$.trim().toLowerCase(),S=be.filter(M=>ne&&M.alreadyImported||Se&&!M.pinned?!1:i?String(M.title||"").toLowerCase().includes(i)||String(M.preview||"").toLowerCase().includes(i):!0);return ke==="recent"?[...S].sort((M,O)=>String(O.updatedAt||O.createdAt).localeCompare(String(M.updatedAt||M.createdAt))):ke==="messages"?[...S].sort((M,O)=>(O.messageCount||0)-(M.messageCount||0)):S},[be,$,ne,Se,ke]),Ne=i=>{Pe(S=>{let M=new Set(S);return M.has(i)?M.delete(i):M.add(i),M})},ue=(0,j.useMemo)(()=>be.filter(i=>_e.has(i.id)),[be,_e]),he=y==="custom"?oe.trim()||g:T||D[0]?.path||g,kn=i=>({extractMemory:c.length>0,saveToDsh:!!i,bindToBody:c.length>0}),Je=i=>_n[i]||kn(!!ce),ln=(i,S)=>{an(M=>{let O=M[i]||kn(!!ce);return{...M,[i]:{...O,...S}}})},Bn=i=>{an(S=>{let M={...S};for(let O of ue){let te=M[O.id]||kn(!!ce);M[O.id]=typeof i=="function"?{...te,...i(te)}:{...te,...i}}return M})},Me=(0,j.useMemo)(()=>{let i=0,S=0,M=!1,O=0,te=0,Ce=0;for(let xe of ue){let sn=_n[xe.id]||kn(!!ce);sn.extractMemory&&!xe.archived&&c.length>0&&(i+=1,Number(xe.estimatedChunks)>0&&(S+=Number(xe.estimatedChunks),M=!0)),ce&&sn.saveToDsh&&(O+=1,sn.bindToBody&&c.length>0?Ce+=1:te+=1)}return{extractCount:i,extractSegments:S,hasKnownExtractSegments:M,saveDshCount:O,statelessCount:te,bindBodyCount:Ce}},[ue,_n,ce,c.length]),Fn=(0,j.useMemo)(()=>ue.reduce((i,S)=>i+(Number(S.estimatedChunks)>0?Number(S.estimatedChunks):0),0),[ue]),Zn=i=>{s?.status==="running"||ge||Pe(S=>{let M=new Set(S);return M.delete(i),M.size===0&&m(2),M})},Ae=s?.status==="running"||s?.status==="paused",Ln=()=>{if(on==="__default__")return null;let[i,S]=on.split("::");return i&&S?{provider:i,model:S}:null},a=(i=!1)=>we("job-start",async({signal:S,isCurrent:M})=>{if(ge||Ae&&!i)return;fe(""),ze(!0),Re(!1),L(!1);let O=Ln(),te=ue.map(Ce=>{let xe=Je(Ce.id);return{id:Ce.id,extractMemory:!!(xe.extractMemory&&c.length>0),saveToDsh:!!(ce&&xe.saveToDsh),bindToBody:!!(xe.bindToBody&&c.length>0)}});try{if(he)try{window.localStorage?.setItem("palimpsest:lastWorkspaceCwd",String(he).replace(/\/+$/,""))}catch{}let Ce=await F("import:startExtract",{bodyId:x||void 0,resumeJobId:s?.id||mn.current||void 0,batchId:ce||void 0,conversationIds:ce?[..._e]:void 0,dshSessionIds:ce?void 0:[..._e],sessionPlans:te,extractToMemory:Me.extractCount>0,saveToDshSessions:Me.saveDshCount>0,workspaceCwd:he||void 0,archiveDir:R.trim()||C,modelOverride:O},{signal:S});if(!M())return;vn(""),$e(Ce),Ce.status==="done"&&(Q.current?.(Ce.result),Ue())}catch(Ce){M()&&fe(Ce.message)}finally{M()&&ze(!1)}}),W=()=>we("job-pause",async({signal:i,isCurrent:S})=>{if(!(!s?.id||s.status!=="running"||r||s.pauseRequested)){L(!0);try{let M=await F("import:pauseJob",{jobId:s.id},{signal:i});if(!S())return;$e(M),["done","error","cancelled"].includes(M.status)&&Ue()}catch(M){S()&&(fe(M?.message||"\u6682\u505C\u4EFB\u52A1\u5931\u8D25"),L(!1))}}}),Y=()=>we("job-resume",async({signal:i,isCurrent:S})=>{if(!(!s?.id||s.status!=="paused"||r)){L(!0);try{let M=await F("import:resumeJob",{jobId:s.id},{signal:i});if(!S())return;$e(M)}catch(M){if(!S())return;fe(M?.message||"\u6062\u590D\u4EFB\u52A1\u5931\u8D25"),(M?.code==="IMPORT_JOB_LOST"||M?.code==="IMPORT_JOB_NOT_FOUND")&&$e(O=>O&&{...O,status:"error",error:M.message})}finally{S()&&L(!1)}}}),K=()=>we("job-cancel",async({signal:i,isCurrent:S})=>{if(!(!s?.id||!Ae||pe)){Re(!0);try{let M=await F("import:cancelJob",{jobId:s.id},{signal:i});if(!S())return;$e(M),["done","error","cancelled"].includes(M.status)&&Ue()}catch(M){S()&&(fe(M?.message||"\u53D6\u6D88\u4EFB\u52A1\u5931\u8D25"),Re(!1))}}}),Be=()=>we("job-retry-stalled",async({signal:i,isCurrent:S})=>{if(!(!s?.id||!s.stalled||pe||ge)){Re(!0),fe("");try{let M=await F("import:cancelJob",{jobId:s.id},{signal:i});if(!S())return;if($e(M),Re(!1),dn){ze(!0);let O=await F("import:continueAnalysis",{analysisId:dn,bodyId:x||void 0,modelOverride:Ln()},{signal:i});if(!S())return;$e(O),O.status==="done"&&Ue()}else if(u){ze(!0);let O=await F("import:commitArchive",{bodyId:x||void 0,archiveDir:s.archiveDir||R||C,resumeJobId:s.id,modelOverride:Ln()},{signal:i});if(!S())return;$e(O),O.status==="done"&&Ue()}else return await a(!0)}catch(M){S()&&fe(M?.message||"\u91CD\u8BD5\u5F53\u524D\u6B65\u9AA4\u5931\u8D25")}finally{S()&&(Re(!1),ze(!1))}}}),Ye=(i="")=>we("archive-inspect",async({signal:S,isCurrent:M})=>{let O=String(i||R||C).trim();if(O){fe("");try{let te=await F("import:inspectArchive",{archiveDir:O},{signal:S});if(!M())return;P(te),(!te?.exists||!te?.completedSegments)&&fe("\u8BE5\u6587\u4EF6\u5939\u4E2D\u5C1A\u672A\u627E\u5230\u5DF2\u5B58\u6863\u7684\u5206\u6BB5\u5206\u6790\u6570\u636E\uFF08segments/seg-*.json\uFF09")}catch(te){M()&&fe(te?.message||"\u626B\u63CF\u5B58\u6863\u76EE\u5F55\u5931\u8D25")}}}),Nn=()=>we("analysis-continue",async({signal:i,isCurrent:S})=>{if(!(!dn||ge||Ae)){ze(!0),fe(""),vn("");try{let M=await F("import:continueAnalysis",{analysisId:dn,bodyId:x||void 0,modelOverride:Ln()},{signal:i});if(!S())return;$e(M),M.status==="done"&&(Q.current?.(M.result),Ue())}catch(M){S()&&fe(M.message||"\u6062\u590D\u5206\u6790\u5931\u8D25")}finally{S()&&ze(!1)}}}),Ve=(i="")=>we("archive-commit",async({signal:S,isCurrent:M})=>{if(dn&&u)return Nn();let O=String(i||s?.archiveDir||R||C).trim();if(!(!O||ge)){fe(""),ze(!0);try{if(s?.id&&s.status==="paused"&&(await F("import:cancelJob",{jobId:s.id},{signal:S}).catch(()=>{}),!M()))return;A(!0),m(3);let te=await F("import:commitArchive",{bodyId:x||void 0,archiveDir:O,resumeJobId:u&&s?.id||void 0,modelOverride:Ln()},{signal:S});if(!M())return;vn(""),$e(te),te.status==="done"&&(Q.current?.(te.result),Ue())}catch(te){M()&&fe(te?.message||"\u4ECE\u5B58\u6863\u5BFC\u5165\u8BB0\u5FC6\u5931\u8D25")}finally{M()&&ze(!1)}}}),Ke=(i=!1)=>we("directory-pick-archive",async({signal:S,isCurrent:M})=>{if(!(N||Ae)){fe(""),b(!0);try{let O=await F("import:pickDirectory",{prompt:"\u9009\u62E9\u8BB0\u5FC6\u5206\u6790\u5B9E\u65F6\u5B58\u6863\u6587\u4EF6\u5939"},{signal:S});if(!M())return;if(O?.path){let te=String(O.path);d(te),i&&await Ye(te)}}catch(O){M()&&fe(O?.message||"\u65E0\u6CD5\u6253\u5F00\u7CFB\u7EDF\u6587\u4EF6\u5939\u9009\u62E9\u7A97\u53E3\uFF0C\u8BF7\u76F4\u63A5\u8F93\u5165\u6587\u4EF6\u5939\u8DEF\u5F84")}finally{M()&&b(!1)}}}),H=()=>we("directory-pick-workspace",async({signal:i,isCurrent:S})=>{if(!(N||Ae)){fe(""),b(!0);try{let M=await F("import:pickDirectory",{prompt:"\u9009\u62E9\u5BFC\u5165\u5BF9\u8BDD\u7684\u76EE\u6807\u6587\u4EF6\u5939"},{signal:i});if(!S())return;if(M?.path){let O=String(M.path).trim().replace(/\/+$/,"")||"/";try{window.localStorage?.setItem("palimpsest:lastWorkspaceCwd",O)}catch{}let te=D.find(Ce=>String(Ce.path||"").trim().replace(/\/+$/,"")===O);te?(_("existing"),G(te.path)):(_("custom"),re(O))}}catch(M){S()&&fe(M?.message||"\u65E0\u6CD5\u6253\u5F00\u7CFB\u7EDF\u6587\u4EF6\u5939\u9009\u62E9\u7A97\u53E3\uFF0C\u8BF7\u76F4\u63A5\u8F93\u5165\u6587\u4EF6\u5939\u8DEF\u5F84")}finally{S()&&b(!1)}}}),Ze=s&&Number.isFinite(s.current)&&s.total>0?Math.max(0,Math.min(s.status==="done"?100:99,Math.round(s.current/s.total*100))):0;return typeof document>"u"?null:(0,ea.createPortal)((0,o.jsx)("div",{className:"plm-modal-backdrop",onMouseDown:i=>{B.current=i.target===i.currentTarget},onClick:i=>{p===1&&B.current&&i.target===i.currentTarget&&wn(),B.current=!1},children:(0,o.jsxs)("div",{className:`plm-modal plm-modal-wide plm-imp ${p===3&&s&&qn?"plm-modal-analysis":""}`,role:"dialog","aria-modal":"true","aria-labelledby":"plm-import-modal-title",onMouseDown:i=>i.stopPropagation(),onClick:i=>i.stopPropagation(),children:[(0,o.jsxs)("div",{className:"plm-modal-head",children:[(0,o.jsxs)("div",{className:"plm-modal-head-row",children:[(0,o.jsx)("span",{className:"plm-modal-title",id:"plm-import-modal-title",children:"\u5BFC\u5165\u804A\u5929\u8BB0\u5F55"}),(0,o.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:wn,children:"\u5173\u95ED"})]}),(0,o.jsx)("div",{className:"plm-steps",children:[[1,"\u9009\u62E9\u6765\u6E90"],[2,"\u6311\u9009\u5BF9\u8BDD"],[3,"\u5206\u6790\u4E0E\u5BFC\u5165"]].map(([i,S])=>(0,o.jsxs)("span",{className:`plm-step-item ${p===i?"active":p>i?"done":""}`,children:[(0,o.jsx)("span",{className:"plm-step-num",children:String(i).padStart(2,"0")}),(0,o.jsx)("span",{children:S})]},i))})]}),(0,o.jsxs)("div",{className:"plm-modal-body",style:{minHeight:420},children:[Dn&&(0,o.jsxs)("div",{className:"plm-imp-close-prompt",role:"alertdialog","aria-live":"polite",children:[(0,o.jsx)("span",{children:Dn}),(0,o.jsxs)("div",{children:[(0,o.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>xn(""),children:"\u7EE7\u7EED\u7559\u5728\u7A97\u53E3"}),(0,o.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm plm-btn-primary",onClick:()=>{xn(""),V.current?.()},children:"\u5173\u95ED\u7A97\u53E3"})]})]}),Xn&&(0,o.jsxs)("div",{className:"plm-danger-box plm-imp-error",role:"alert",children:[Xn,(0,o.jsx)("button",{type:"button","aria-label":"\u5173\u95ED\u9519\u8BEF\u63D0\u793A",onClick:()=>fe(""),children:"\u5173\u95ED"})]}),p===1&&(0,o.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:18,flex:1},children:[(0,o.jsxs)("label",{className:`plm-dropzone ${Ee?"drag-active":""}`,onDragOver:i=>{i.preventDefault(),i.stopPropagation(),ie||ve(!0)},onDragLeave:i=>{i.preventDefault(),i.stopPropagation(),ve(!1)},onDrop:i=>{if(i.preventDefault(),i.stopPropagation(),ve(!1),ie)return;let S=i.dataTransfer?.files?.[0];S&&Qn(S)},children:[(0,o.jsx)("input",{type:"file",accept:".zip,.json,.md,.txt",disabled:ie,onChange:i=>{let S=i.target.files?.[0];i.target.value="",Qn(S)}}),(0,o.jsx)("span",{className:"plm-imp-drop-icon","aria-hidden":"true",children:(0,o.jsxs)("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,o.jsx)("path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"}),(0,o.jsx)("polyline",{points:"17 8 12 3 7 8"}),(0,o.jsx)("line",{x1:"12",y1:"3",x2:"12",y2:"15"})]})}),(0,o.jsx)("div",{className:"plm-imp-drop-title",children:ie?"\u6B63\u5728\u8BFB\u53D6\u5E76\u5EFA\u7ACB\u4F1A\u8BDD\u7D22\u5F15\u2026":Ee?"\u677E\u5F00\u9F20\u6807\u5F00\u59CB\u8BFB\u53D6":"\u62D6\u62FD\u6216\u70B9\u51FB\u9009\u62E9\u804A\u5929\u8BB0\u5F55\u6587\u4EF6"}),(0,o.jsxs)("div",{className:"plm-imp-drop-formats",children:[(0,o.jsx)("span",{className:"plm-imp-format-chip",children:"DeepSeek .zip"}),(0,o.jsx)("span",{className:"plm-imp-format-chip",children:"ChatGPT .json"}),(0,o.jsx)("span",{className:"plm-imp-format-chip",children:"Markdown"}),(0,o.jsx)("span",{className:"plm-imp-format-chip",children:"TXT"})]}),(0,o.jsx)("div",{className:"plm-imp-drop-hint",children:"\u4EC5\u5EFA\u7ACB\u76EE\u5F55\u7D22\u5F15\uFF0C\u4E0B\u4E00\u6B65\u53EF\u9010\u6761\u9884\u89C8\u5E76\u6309\u9700\u52FE\u9009\uFF0C\u4E0D\u4F1A\u76F4\u63A5\u5168\u91CF\u5199\u5165"})]}),(0,o.jsxs)("div",{className:"plm-imp-alt-sources",children:[(0,o.jsxs)("div",{className:"plm-imp-alt-bar",children:[(0,o.jsxs)("button",{type:"button",className:"plm-imp-alt-btn",disabled:ie,onClick:ut,children:[(0,o.jsx)("strong",{children:"\u4ECE\u672C\u673A\u5DF2\u6709\u5BF9\u8BDD\u6311\u9009"}),(0,o.jsx)("span",{children:ie?"\u6B63\u5728\u8BFB\u53D6\u2026":"\u6D4F\u89C8\u5386\u53F2\u4F1A\u8BDD\u8865\u5145\u63D0\u53D6"})]}),(0,o.jsxs)("button",{type:"button",className:`plm-imp-alt-btn ${Z==="local"?"is-active":""}`,onClick:()=>ae(i=>i==="local"?"":"local"),children:[(0,o.jsx)("strong",{children:"\u8BFB\u53D6\u672C\u673A\u6587\u4EF6\u8DEF\u5F84"}),(0,o.jsx)("span",{children:"100MB+ \u5927\u5305\u96F6\u62F7\u8D1D\u76F4\u8BFB"})]}),c.length>0&&(0,o.jsxs)("button",{type:"button",className:`plm-imp-alt-btn ${Z==="archive"?"is-active":""}`,onClick:()=>ae(i=>i==="archive"?"":"archive"),children:[(0,o.jsx)("strong",{children:"\u4ECE\u5B58\u6863\u6587\u4EF6\u5939\u6062\u590D"}),(0,o.jsx)("span",{children:"\u76F4\u63A5\u5F52\u5E76\u5DF2\u5206\u6790\u7684\u5206\u6BB5\u6210\u679C"})]})]}),Z==="local"&&(0,o.jsxs)("div",{className:"plm-imp-alt-drawer",children:[(0,o.jsx)("div",{className:"plm-imp-h2",children:"\u8F93\u5165\u672C\u673A\u5BFC\u51FA\u6587\u4EF6\u8DEF\u5F84"}),(0,o.jsxs)("div",{style:{display:"flex",gap:8},children:[(0,o.jsx)("input",{className:"plm-input",style:{flex:1},placeholder:"\u4F8B\u5982 ~/Desktop/deepseek_data-2026-12-09.zip",disabled:ie,value:le,onChange:i=>Te(i.target.value),onKeyDown:i=>{i.key==="Enter"&&le.trim()&&!ie&&En()},autoFocus:!0}),(0,o.jsx)("button",{type:"button",className:"plm-btn plm-btn-primary plm-btn-sm",style:{flexShrink:0},disabled:ie||!le.trim(),onClick:En,children:ie?"\u8BFB\u53D6\u4E2D\u2026":"\u8BFB\u53D6\u76EE\u5F55"})]})]}),Z==="archive"&&c.length>0&&(0,o.jsxs)("div",{className:"plm-imp-alt-drawer",children:[(0,o.jsxs)("div",{children:[(0,o.jsx)("div",{className:"plm-imp-h2",children:"\u4ECE\u5B9E\u65F6\u5206\u6790\u5B58\u6863\u6587\u4EF6\u5939\u6062\u590D\u5BFC\u5165"}),(0,o.jsx)("div",{className:"plm-imp-meta",style:{marginTop:2},children:"\u82E5\u4E0A\u6B21\u5206\u6790\u4E2D\u9014\u6682\u505C\u6216\u9000\u51FA\uFF0C\u53EF\u76F4\u63A5\u626B\u63CF\u5B58\u6863\u5E76\u5C06\u5DF2\u5B8C\u6210\u5206\u6BB5\u4E00\u952E\u5F52\u5E76\u5199\u5165\u8BB0\u5FC6\u5E93\u3002"})]}),(0,o.jsxs)("div",{style:{display:"flex",gap:8,alignItems:"center"},children:[(0,o.jsx)("input",{className:"plm-input",style:{flex:1},placeholder:C,disabled:ie||N||ge,value:R,onChange:i=>{d(i.target.value),P(null)}}),E&&(0,o.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",style:{flexShrink:0},disabled:ie||N||ge,onClick:()=>Ke(!0),children:N?"\u7B49\u5F85\u9009\u62E9\u2026":"\u9009\u62E9\u76EE\u5F55\u2026"}),(0,o.jsx)("button",{type:"button",className:"plm-btn plm-btn-primary plm-btn-sm",style:{flexShrink:0},disabled:ie||ge||!R.trim(),onClick:()=>Ye(),children:"\u626B\u63CF\u5B58\u6863"})]}),z?.exists&&z.completedSegments>0&&(0,o.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:10,paddingTop:6,borderTop:"1px solid var(--plm-hairline)",flexWrap:"wrap"},children:[(0,o.jsxs)("div",{className:"plm-imp-body",children:["\u5DF2\u53D1\u73B0 ",(0,o.jsx)("strong",{children:z.completedSegments})," \u4E2A\u5DF2\u5B8C\u6210\u5206\u6BB5\uFF08",z.conversationsCount," \u6761\u5BF9\u8BDD\uFF09"]}),(0,o.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:8},children:[(0,o.jsx)("select",{className:"plm-input",style:{width:"auto",minWidth:110,padding:"4px 8px",fontSize:12},value:x,disabled:ge,onChange:i=>w(i.target.value),children:c.map(i=>(0,o.jsx)("option",{value:i.id,children:i.name},i.id))}),(0,o.jsx)("button",{type:"button",className:"plm-btn plm-btn-primary plm-btn-sm",disabled:ge,onClick:()=>Ve(z.archiveDir),children:"\u76F4\u63A5\u5BFC\u5165\u8BB0\u5FC6"})]})]})]})]}),(0,o.jsx)(zt,{records:dt,loading:mt,error:ct,busyId:pn||(ge?"submitting":""),onRefresh:Ue,onOpen:Yn,onDelete:Vn})]}),p===2&&(0,o.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:14,flex:1,minHeight:0},children:[(0,o.jsxs)("div",{className:"plm-imp-filter-bar",children:[(0,o.jsxs)("div",{className:"plm-imp-filter-left",children:[(0,o.jsx)("input",{className:"plm-input",style:{flex:1,minWidth:180},placeholder:`\u5728\u300C${de}\u300D\u5171 ${be.length} \u6761\u5BF9\u8BDD\u4E2D\u641C\u7D22\u2026`,value:$,onChange:i=>ee(i.target.value)}),Zt(We)&&(0,o.jsx)("span",{className:"plm-pill plm-pill-info",children:Zt(We)})]}),(0,o.jsxs)("div",{className:"plm-imp-filter-right",children:[(0,o.jsxs)("label",{className:"plm-imp-meta",style:{display:"inline-flex",alignItems:"center",gap:5,color:"var(--plm-fg-2)",whiteSpace:"nowrap",cursor:"pointer"},children:[(0,o.jsx)("input",{type:"checkbox",checked:ne,onChange:i=>De(i.target.checked)}),"\u9690\u85CF\u5DF2\u63D0\u53D6"]}),gt&&(0,o.jsxs)("label",{className:"plm-imp-meta",style:{display:"inline-flex",alignItems:"center",gap:5,color:"var(--plm-fg-2)",whiteSpace:"nowrap",cursor:"pointer"},children:[(0,o.jsx)("input",{type:"checkbox",checked:Se,onChange:i=>Le(i.target.checked)}),"\u4EC5\u770B\u7F6E\u9876"]}),(0,o.jsxs)("select",{className:"plm-select",style:{width:"auto",fontSize:12,padding:"4px 8px"},value:ke,onChange:i=>Xe(i.target.value),children:[(0,o.jsx)("option",{value:"default",children:"\u9ED8\u8BA4\u6392\u5E8F"}),(0,o.jsx)("option",{value:"recent",children:"\u6700\u8FD1\u66F4\u65B0"}),(0,o.jsx)("option",{value:"messages",children:"\u6D88\u606F\u6700\u591A"})]}),(0,o.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>Pe(new Set(Tn.map(i=>i.id))),children:"\u5168\u9009"}),(0,o.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>Pe(new Set),children:"\u6E05\u7A7A"})]})]}),(0,o.jsxs)("div",{className:"plm-import-grid",children:[(0,o.jsx)("div",{className:"plm-import-list",children:Tn.length===0?(0,o.jsx)("div",{style:{color:"var(--plm-fg-3)",padding:32,textAlign:"center",fontSize:13},children:"\u6CA1\u6709\u7B26\u5408\u6761\u4EF6\u7684\u5BF9\u8BDD"}):Tn.map(i=>{let S=_e.has(i.id);return(0,o.jsxs)("div",{className:`plm-import-row ${Oe===i.id?"active":""}`,onClick:()=>ft(i),children:[(0,o.jsx)("input",{type:"checkbox",style:{marginTop:4},checked:S,onClick:M=>M.stopPropagation(),onChange:()=>Ne(i.id)}),(0,o.jsxs)("div",{style:{flex:1,minWidth:0},children:[(0,o.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:6},children:[(0,o.jsx)("span",{style:{fontWeight:500,fontSize:13.2,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},children:i.title}),i.pinned&&(0,o.jsx)("span",{className:"plm-pill",children:"\u7F6E\u9876"}),i.archived&&(0,o.jsx)("span",{className:"plm-pill",children:"\u5DF2\u5F52\u6863"}),i.alreadyImported&&(0,o.jsx)("span",{className:"plm-pill",children:"\u5DF2\u63D0\u53D6"}),i.isLong&&Number(i.estimatedChunks)>0&&(0,o.jsxs)("span",{className:"plm-pill plm-pill-info",children:["\u7EA6 ",i.estimatedChunks," \u6BB5"]})]}),(0,o.jsxs)("div",{style:{fontSize:11.8,color:"var(--plm-fg-3)",marginTop:2,fontVariantNumeric:"tabular-nums"},children:[$t(i.updatedAt||i.createdAt),Number(i.messageCount)>0?` \xB7 ${i.messageCount} \u6761\u6D88\u606F`:"",i.totalChars?` \xB7 \u7EA6 ${Math.max(1,Math.round(i.totalChars/1e3))}k \u5B57`:"",i.attachmentCount>0?` \xB7 ${i.attachmentCount} \u4E2A\u9644\u4EF6`:""]})]})]},i.id)})}),(0,o.jsx)("div",{className:"plm-imp-src-preview",children:Oe?Hn?(0,o.jsx)("div",{style:{color:"var(--plm-fg-3)",padding:40,textAlign:"center",fontSize:13},children:"\u52A0\u8F7D\u9884\u89C8\u4E2D\u2026"}):je?(0,o.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:10},children:[(0,o.jsxs)("div",{style:{paddingBottom:10,borderBottom:"1px solid var(--plm-hairline)"},children:[(0,o.jsx)("div",{style:{fontWeight:600,fontSize:14},children:je.title}),(0,o.jsxs)("div",{style:{fontSize:11.8,color:"var(--plm-fg-3)",marginTop:3},children:["\u5171 ",je.messageCount," \u6761\u6709\u6548\u6D88\u606F \xB7 ",$t(je.createdAt)," \u2014 ",$t(je.updatedAt),je.totalChars?` \xB7 \u7EA6 ${Math.max(1,Math.round(je.totalChars/1e3))}k \u5B57`:"",je.attachmentCount>0?` \xB7 ${je.attachmentCount} \u4E2A\u9644\u4EF6`:""]})]}),(je.sample||[]).map((i,S)=>(0,o.jsxs)("div",{className:`plm-preview-msg ${i.role}`,children:[i.role!=="system"&&(0,o.jsx)("div",{style:{fontSize:11,color:"var(--plm-fg-3)",marginBottom:3,fontWeight:500},children:i.role==="user"?"\u6211":"AI"}),(0,o.jsxs)("div",{style:{whiteSpace:"pre-wrap",fontSize:12.5,lineHeight:1.65},children:[String(i.text||"").slice(0,320),String(i.text||"").length>320?"\u2026":""]})]},S))]}):null:(0,o.jsx)("div",{style:{color:"var(--plm-fg-3)",padding:40,textAlign:"center",fontSize:12.8,lineHeight:1.75},children:"\u70B9\u51FB\u5DE6\u4FA7\u5BF9\u8BDD\u5373\u53EF\u6309\u9700\u89E3\u538B\u9884\u89C8\u5185\u5BB9"})})]}),(0,o.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",paddingTop:12,borderTop:"1px solid var(--plm-hairline)"},children:[(0,o.jsx)("button",{className:"plm-btn",onClick:()=>m(1),children:"\u2190 \u4E0A\u4E00\u6B65"}),(0,o.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:14},children:[(0,o.jsxs)("span",{style:{fontSize:12.5,color:"var(--plm-fg-2)",fontVariantNumeric:"tabular-nums"},children:["\u5DF2\u9009 ",(0,o.jsx)("strong",{children:_e.size})," / ",be.length," \u6761",_e.size>0&&Fn>0&&` \xB7 \u7EA6 ${Fn} \u6BB5`]}),(0,o.jsx)("button",{className:"plm-btn plm-btn-primary",disabled:_e.size===0,onClick:()=>{$e(null),fe(""),m(3)},children:"\u4E0B\u4E00\u6B65"})]})]})]}),p===3&&(0,o.jsxs)("div",{className:"plm-import-analysis-layout",children:[(0,o.jsxs)("div",{className:"plm-import-analysis-main",style:{display:"flex",flexDirection:"column",gap:14,flex:1,minHeight:0},children:[(0,o.jsxs)("details",{className:"plm-import-configuration",open:!s,children:[(0,o.jsx)("summary",{hidden:!s,children:"\u5904\u7406\u914D\u7F6E\u4E0E\u6240\u9009\u8BB0\u5F55"}),(0,o.jsxs)("div",{className:"plm-import-configuration-content",children:[!u&&(0,o.jsxs)("div",{className:"plm-surface-block",style:{display:"flex",flexDirection:"column",gap:10},children:[(0,o.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:10,flexWrap:"wrap"},children:[(0,o.jsxs)("div",{children:[(0,o.jsxs)("div",{style:{fontSize:13.8,fontWeight:600},children:["\u9010\u6761\u5206\u914D\u5904\u7406\u65B9\u5F0F\uFF08\u5171 ",ue.length," \u6761\uFF09"]}),(0,o.jsxs)("div",{style:{fontSize:12,color:"var(--plm-fg-3)",marginTop:2,fontVariantNumeric:"tabular-nums"},children:["\u63D0\u53D6\u8BB0\u5FC6 ",Me.extractCount," \u6761",Me.extractCount>0&&Me.hasKnownExtractSegments?`\uFF08\u7EA6 ${Me.extractSegments} \u6BB5\uFF09`:"",ce?` \xB7 \u5BFC\u5165\u5DE6\u4FA7\u5BF9\u8BDD ${Me.saveDshCount} \u6761`:"",Me.statelessCount>0?` \xB7 \u5176\u4E2D\u72EC\u7ACB\u65E0\u8BB0\u5FC6 ${Me.statelessCount} \u6761`:""]})]}),(0,o.jsxs)("div",{style:{display:"flex",gap:6,flexWrap:"wrap"},children:[c.length>0&&(0,o.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",disabled:Ae,onClick:()=>Bn({extractMemory:!0,bindToBody:!0}),children:"\u5168\u90E8\u63D0\u53D6\u8BB0\u5FC6"}),ce&&(0,o.jsxs)(o.Fragment,{children:[(0,o.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",disabled:Ae,onClick:()=>Bn({extractMemory:!1,saveToDsh:!0,bindToBody:!1}),children:"\u5168\u90E8\u4EC5\u5BFC\u5165\uFF08\u4E0D\u63D0\u53D6 \xB7 \u72EC\u7ACB\u65E0\u8BB0\u5FC6\uFF09"}),(0,o.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",disabled:Ae,onClick:()=>Bn({saveToDsh:!0,bindToBody:!1}),children:"\u5168\u90E8\u72EC\u7ACB\u4E8E\u8BB0\u5FC6\u4F53"})]})]})]}),(0,o.jsx)("div",{className:"plm-plan-list",children:ue.map(i=>{let S=Je(i.id),M=Ae||ge;return(0,o.jsxs)("div",{className:"plm-plan-row",children:[(0,o.jsxs)("div",{style:{minWidth:0,flex:1},children:[(0,o.jsx)("div",{style:{fontSize:12.8,fontWeight:500,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},children:i.title}),(Number(i.messageCount)>0||Number(i.estimatedChunks)>0||i.archived)&&(0,o.jsx)("div",{style:{fontSize:11.4,color:"var(--plm-fg-3)",fontVariantNumeric:"tabular-nums"},children:[Number(i.messageCount)>0?`${i.messageCount} \u6761\u6D88\u606F`:"",Number(i.estimatedChunks)>0?`\u7EA6 ${i.estimatedChunks} \u6BB5`:"",i.archived?"\u5DF2\u5F52\u6863\uFF08\u4E0D\u53C2\u4E0E\u63D0\u53D6\uFF09":""].filter(Boolean).join(" \xB7 ")})]}),(0,o.jsxs)("div",{className:"plm-plan-toggles",children:[(0,o.jsxs)("label",{className:"plm-plan-toggle",title:i.archived?"\u5DF2\u5F52\u6863\u4F1A\u8BDD\u4E0D\u53C2\u4E0E\u8BB0\u5FC6\u5206\u6790\u63D0\u53D6":"\u5173\u95ED\u5219\u4E0D\u8C03\u7528\u6574\u7406 AI \u5206\u6790\u63D0\u53D6\u8BB0\u5FC6",children:[(0,o.jsx)("input",{type:"checkbox",checked:!!(S.extractMemory&&!i.archived&&c.length>0),disabled:M||c.length===0||!!i.archived,onChange:O=>ln(i.id,{extractMemory:O.target.checked})}),(0,o.jsx)("span",{children:"\u63D0\u53D6\u8BB0\u5FC6"})]}),ce&&(0,o.jsxs)("label",{className:"plm-plan-toggle",title:"\u5199\u5165\u5DE6\u4FA7\u5DE5\u4F5C\u533A\u5386\u53F2\u5BF9\u8BDD\u5217\u8868",children:[(0,o.jsx)("input",{type:"checkbox",checked:!!S.saveToDsh,disabled:M,onChange:O=>ln(i.id,{saveToDsh:O.target.checked})}),(0,o.jsx)("span",{children:"\u5BFC\u5165\u5DE6\u4FA7\u5BF9\u8BDD"})]}),ce&&S.saveToDsh&&(0,o.jsxs)("label",{className:"plm-plan-toggle",title:"\u52FE\u9009\u540E\u8BE5\u5DE6\u4FA7\u4F1A\u8BDD\u5C06\u5904\u4E8E\u65E0\u8BB0\u5FC6\u5DE5\u4F5C\u6A21\u5F0F\uFF0C\u5B8C\u5168\u72EC\u7ACB\u4E8E\u4EFB\u4F55\u8BB0\u5FC6\u4F53",children:[(0,o.jsx)("input",{type:"checkbox",checked:!S.bindToBody||c.length===0,disabled:M||c.length===0,onChange:O=>ln(i.id,{bindToBody:!O.target.checked})}),(0,o.jsx)("span",{children:"\u72EC\u7ACB\u4E8E\u8BB0\u5FC6\u4F53"})]}),(0,o.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",style:{padding:"2px 6px",minWidth:0,lineHeight:1.2},title:"\u4ECE\u672C\u6B21\u5BFC\u5165\u5217\u8868\u79FB\u9664",disabled:M,onClick:()=>Zn(i.id),children:"\xD7"})]})]},i.id)})})]}),(Me.extractCount>0||Me.bindBodyCount>0||u)&&c.length>0&&(0,o.jsxs)("div",{className:"plm-surface-block",style:{display:"flex",flexDirection:"column",gap:10},children:[(0,o.jsxs)("div",{style:{display:"grid",gridTemplateColumns:Me.extractCount>0||u?"1fr 1fr":"1fr",gap:14},children:[(0,o.jsxs)("label",{className:"plm-field",children:[(0,o.jsx)("span",{className:"plm-field-label",children:"\u76EE\u6807\u8BB0\u5FC6 AI"}),(0,o.jsx)("select",{className:"plm-select",style:{background:"var(--plm-elevated)"},disabled:Ae||ge,value:x,onChange:i=>w(i.target.value),children:c.map(i=>(0,o.jsxs)("option",{value:i.id,children:[i.name,i.isDefault?"\uFF08\u9ED8\u8BA4\uFF09":""]},i.id))})]}),(Me.extractCount>0||u)&&(0,o.jsxs)("label",{className:"plm-field",children:[(0,o.jsx)("span",{className:"plm-field-label",children:"\u6574\u7406\u6A21\u578B\uFF08\u65E0\u8BB0\u5FC6\uFF09"}),(0,o.jsxs)("select",{className:"plm-select",style:{background:"var(--plm-elevated)"},disabled:Ae||ge,value:on,onChange:i=>hn(i.target.value),children:[(0,o.jsx)("option",{value:"__default__",children:gn.defaultSelection?`\u9ED8\u8BA4\uFF08${gn.defaultSelection.model}\uFF09`:"\u5F53\u524D\u9ED8\u8BA4\u6A21\u578B"}),on!=="__default__"&&!(gn.options||[]).some(i=>`${i.provider}::${i.model}`===on)&&(0,o.jsx)("option",{value:on,children:"\u4E0A\u6B21\u4F7F\u7528\u7684\u6A21\u578B\uFF08\u5F53\u524D\u672A\u5217\u51FA\uFF09"}),(gn.options||[]).filter(i=>!i.isDefault||`${i.provider}::${i.model}`===on).map(i=>(0,o.jsx)("option",{value:`${i.provider}::${i.model}`,children:i.label},`${i.provider}::${i.model}`))]})]})]}),Me.extractCount>0&&gn.available===!1&&(0,o.jsx)("div",{style:{fontSize:12,color:"var(--plm-danger)"},children:"\u5F53\u524D\u672A\u68C0\u6D4B\u5230\u53EF\u7528\u6574\u7406\u6A21\u578B\uFF0C\u8BF7\u5148\u5728 DeepSeek Harness \u8BBE\u7F6E\u4E2D\u914D\u7F6E\u6A21\u578B\uFF0C\u6216\u53D6\u6D88\u300C\u63D0\u53D6\u8BB0\u5FC6\u300D\u4EC5\u5BFC\u5165\u4E3A\u5DE6\u4FA7\u5BF9\u8BDD\u3002"}),(Me.extractCount>0||u)&&(0,o.jsxs)("div",{className:"plm-field",style:{paddingTop:4},children:[(0,o.jsx)("span",{className:"plm-field-label",children:"\u5B9E\u65F6\u5206\u6790\u5B58\u6863\u6587\u4EF6\u5939\uFF08\u6BCF\u5B8C\u6210 1 \u6BB5\u5373\u843D\u76D8\uFF0C\u9632\u5931\u8D25\u4E22\u5931 \xB7 \u4E0B\u6B21\u81EA\u52A8\u7EED\u4F20\uFF09"}),(0,o.jsxs)("div",{style:{display:"flex",gap:8,alignItems:"center"},children:[(0,o.jsx)("input",{className:"plm-input",style:{flex:1,background:"var(--plm-elevated)"},disabled:Ae||N||ge,placeholder:C,value:R,onChange:i=>d(i.target.value)}),E&&(0,o.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",style:{flexShrink:0},disabled:Ae||N||ge,onClick:()=>Ke(!1),children:N?"\u7B49\u5F85\u9009\u62E9\u2026":"\u9009\u62E9\u6587\u4EF6\u5939\u2026"})]}),(0,o.jsxs)("div",{className:"plm-field-hint",children:["\u5206\u6790\u8FC7\u7A0B\u4F1A\u5B9E\u65F6\u5728\u8BE5\u76EE\u5F55\u751F\u6210\u53EF\u8BFB\u8BB0\u5F55 ",(0,o.jsx)("code",{children:"live-analysis.md"})," \u4E0E\u5206\u6BB5\u6570\u636E ",(0,o.jsx)("code",{children:"segments/"}),"\uFF1B\u968F\u65F6\u53EF\u6682\u505C\u3001\u7EE7\u7EED\u6216\u76F4\u63A5\u5BFC\u5165\u5DF2\u5B8C\u6210\u7684\u8FDB\u5EA6\u3002"]})]})]}),ce&&Me.saveDshCount>0&&(0,o.jsxs)("div",{className:"plm-surface-block",style:{display:"flex",flexDirection:"column",gap:10},children:[(0,o.jsxs)("div",{className:"plm-field",children:[(0,o.jsx)("span",{className:"plm-field-label",children:"\u5DE6\u4FA7\u5386\u53F2\u5BF9\u8BDD\u4FDD\u5B58\u5230\u7684\u6587\u4EF6\u5939\uFF08\u5DE5\u4F5C\u533A\uFF09"}),(0,o.jsxs)("div",{style:{display:"flex",gap:8,alignItems:"center"},children:[(0,o.jsxs)("select",{className:"plm-select",style:{flex:1,background:"var(--plm-elevated)"},disabled:s?.status==="running"||N,value:y==="custom"?"__custom__":T,onChange:i=>{if(i.target.value==="__custom__")_("custom");else{_("existing"),G(i.target.value);try{window.localStorage?.setItem("palimpsest:lastWorkspaceCwd",String(i.target.value).replace(/\/+$/,""))}catch{}}},children:[D.map(i=>(0,o.jsxs)("option",{value:i.path,children:[i.title," (",i.path,")",i.exists===!1?" [\u6587\u4EF6\u5939\u5DF2\u79FB\u52A8\uFF0C\u5C06\u81EA\u52A8\u91CD\u5EFA]":""]},i.id||i.path)),(0,o.jsx)("option",{value:"__custom__",children:"+ \u81EA\u5B9A\u4E49\u6587\u4EF6\u5939\u8DEF\u5F84\uFF08\u4E0D\u5B58\u5728\u65F6\u81EA\u52A8\u521B\u5EFA\u5E76\u6CE8\u518C\u5DE5\u4F5C\u533A\uFF09"})]}),E&&(0,o.jsx)("button",{type:"button",className:"plm-btn plm-btn-subtle",style:{flexShrink:0,background:"var(--plm-elevated)"},disabled:s?.status==="running"||N,onClick:H,children:N?"\u7B49\u5F85\u9009\u62E9\u2026":"\u9009\u62E9\u6587\u4EF6\u5939\u2026"})]})]}),y==="custom"&&(0,o.jsxs)("div",{className:"plm-field",children:[(0,o.jsx)("span",{className:"plm-field-label",children:"\u81EA\u5B9A\u4E49\u76EE\u6807\u6587\u4EF6\u5939\u8DEF\u5F84"}),(0,o.jsxs)("div",{style:{display:"flex",gap:8,alignItems:"center"},children:[(0,o.jsx)("input",{className:"plm-input",style:{flex:1,background:"var(--plm-elevated)"},disabled:s?.status==="running"||N,placeholder:g,value:oe,onChange:i=>re(i.target.value)}),E&&(0,o.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",style:{flexShrink:0},disabled:s?.status==="running"||N,onClick:H,children:"\u6D4F\u89C8\u2026"})]})]}),(0,o.jsx)("div",{className:"plm-field-hint",children:"\u76EE\u6807\u6587\u4EF6\u5939\u4E0D\u5B58\u5728\u65F6\u4F1A\u81EA\u52A8\u521B\u5EFA\uFF0C\u5E76\u81EA\u52A8\u6CE8\u518C\u4E3A\u5DE6\u4FA7\u5DE5\u4F5C\u533A\u4EE5\u4FBF\u7ACB\u5373\u67E5\u770B\u5BFC\u5165\u7684\u5386\u53F2\u5BF9\u8BDD\u3002"})]})]})]}),s&&(0,o.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:10,paddingTop:4},children:[(0,o.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"baseline",fontSize:13},children:[(0,o.jsx)("span",{style:{fontWeight:600},children:s.status==="running"?s.stalled?"\u7591\u4F3C\u5361\u4F4F":s.pauseRequested?"\u6B63\u5728\u5B8C\u6210\u5F53\u524D\u6B65\u9AA4\u540E\u6682\u505C\u2026":"\u6B63\u5728\u5904\u7406":s.status==="paused"?"\u5DF2\u6682\u505C\uFF08\u6210\u679C\u5DF2\u5B9E\u65F6\u5B58\u6863\uFF09":s.status==="done"?"\u5904\u7406\u5B8C\u6210":s.status==="cancelled"?"\u5DF2\u53D6\u6D88":"\u5904\u7406\u4E2D\u65AD"}),(0,o.jsxs)("span",{style:{fontSize:12,color:"var(--plm-fg-3)",fontVariantNumeric:"tabular-nums"},children:[s.archivedSegments>0?`\u5DF2\u5B9E\u65F6\u5B58\u6863 ${s.archivedSegments} \u6BB5 \xB7 `:"",Ze,"%"]})]}),(0,o.jsx)("progress",{className:"plm-imp-progress",max:"100",value:Ze,"aria-label":"\u5BFC\u5165\u4EFB\u52A1\u8FDB\u5EA6"}),(0,o.jsx)("div",{style:{fontSize:12.5,color:s.status==="error"?"var(--plm-danger)":"var(--plm-fg-2)"},children:s.message}),s.status==="error"&&s.failureDetails&&(0,o.jsxs)("div",{className:"plm-import-phase-count",role:"note",children:[s.failureDetails.code&&(0,o.jsxs)("span",{children:["\u8BCA\u65AD\u7801 ",s.failureDetails.code]}),s.failureDetails.stage&&(0,o.jsxs)("span",{children:["\u9636\u6BB5 ",s.failureDetails.stage]}),s.failureDetails.failedWindowCount>0&&(0,o.jsxs)("span",{children:["\u5F85\u91CD\u8BD5\u7A97\u53E3 ",s.failureDetails.failedWindowCount]}),s.failureDetails.extraction&&(0,o.jsxs)("span",{children:["\u7A97\u53E3 ",s.failureDetails.extraction.segmentIndex,"/",s.failureDetails.extraction.totalSegments,s.failureDetails.extraction.splitPath?` \xB7 \u5B50\u7A97\u53E3 ${s.failureDetails.extraction.splitPath}`:""," \xB7 ","\u6A21\u578B\u8BF7\u6C42 ",s.failureDetails.extraction.requests,"/",s.failureDetails.extraction.maxRequests," \xB7 ","\u5DF2\u8BFB ",Number(s.failureDetails.extraction.completedChars).toLocaleString(),"/",Number(s.failureDetails.extraction.totalChars).toLocaleString()," \u5B57\u7B26"]}),s.failureDetails.audit&&(0,o.jsxs)("span",{children:["\u8BC1\u636E\u6838\u5BF9 ",s.failureDetails.audit.completedPages," \u9875 \xB7 \u8BF7\u6C42 ",s.failureDetails.audit.requests,"/",s.failureDetails.audit.maxRequests,s.failureDetails.audit.splitPath?` \xB7 \u5206\u9875 ${s.failureDetails.audit.splitPath}`:""]}),s.failureDetails.identity&&(0,o.jsxs)("span",{children:["\u8EAB\u4EFD\u5F52\u5E76 ",s.failureDetails.identity.uniqueMentions," \u4E2A\u63D0\u53CA \xB7 \u5019\u9009 ",s.failureDetails.identity.candidatePairs," \u5BF9 \xB7 \u8BF7\u6C42 ",s.failureDetails.identity.modelRequests," \u6B21"]})]}),Number.isFinite(s.phaseTotal)&&s.phaseTotal>0&&(0,o.jsxs)("div",{className:"plm-import-phase-count",children:["\u672C\u9636\u6BB5 ",s.phaseCurrent||0," / ",s.phaseTotal]}),s.status==="running"&&s.extraction&&(0,o.jsxs)("div",{className:"plm-import-phase-count",role:"status",children:["\u4E3B\u7A97\u53E3 ",s.extraction.segmentIndex||1,"/",s.extraction.totalSegments||1,s.extraction.splitPath?` \xB7 \u5B50\u7A97\u53E3 ${s.extraction.splitPath}`:""," \xB7 \u5DF2\u5B8C\u6210 ",Number(s.extraction.completedChars||0).toLocaleString(),"/",Number(s.extraction.totalChars||0).toLocaleString()," \u4E2A\u539F\u6587\u5B57\u7B26 \xB7 \u6A21\u578B\u8BF7\u6C42 ",s.extraction.requests,"/",s.extraction.maxRequests,s.extraction.reason?` \xB7 ${s.extraction.reason}`:""]}),s.windowReview&&(0,o.jsxs)("div",{className:"plm-import-phase-count",role:"status",children:["\u7A97\u53E3\u521D\u5BA1 \xB7 \u5DF2\u5206\u7C7B ",s.windowReview.classifiedEntities," \u4E2A\u5BF9\u8C61 \xB7 \u5171\u4EAB\u5019\u9009 ",s.windowReview.sharedCandidates," \u4E2A"]}),s.documentReview&&(0,o.jsxs)("div",{className:"plm-import-phase-count",role:"status",children:["\u6587\u6863\u7EC8\u5BA1 \xB7 \u6587\u6863 ",s.documentReview.checkedDocuments," \u4EFD \xB7 \u94FE\u63A5 ",s.documentReview.checkedLinks," \u6761 \xB7 \u5DF2\u4FEE\u590D ",s.documentReview.repairedLinks," \u5904"]}),s.identity?.grounding&&(0,o.jsxs)("div",{className:"plm-import-phase-count",role:"status",children:["\u539F\u6587\u5B9A\u4F4D ",s.identity.grounding.sourceWindows," \u4E2A\u7A97\u53E3 \xB7 \u8BF7\u6C42 ",s.identity.grounding.requests," \u6B21 \xB7 \u8865\u56DE ",s.identity.grounding.repairedObservations," \u6761\u4F9D\u636E"]}),s.identity&&Number.isFinite(s.identity.uniqueMentions)&&(0,o.jsxs)("div",{className:"plm-import-phase-count",role:"status",children:["\u63D0\u53CA ",s.identity.uniqueMentions??s.identity.originalObservations??"\u2014"," \xB7 \u8BC1\u636E\u5019\u9009 ",s.identity.candidatePairs||0," \xB7 \u5F85\u8865\u539F\u6587 ",s.identity.pendingSources||0," \xB7 \u5DF2\u590D\u7528 ",s.identity.cachedPairs||0," \xB7 \u6A21\u578B\u8BF7\u6C42 ",s.identity.modelRequests||0,s.identity.directoryBatches>0?` \xB7 \u5168\u5C40\u8865\u6F0F ${s.identity.directoryBatches} \u6279`:""]}),s.status==="running"&&s.audit&&(0,o.jsxs)("div",{className:"plm-import-phase-count",role:"status",children:[s.audit.reason||"\u6B63\u5728\u6838\u5BF9\u8BC1\u636E\u9875",s.audit.splitPath?` \xB7 \u8865\u5145\u5206\u9875 ${s.audit.splitPath}`:""," \xB7 \u5DF2\u5B8C\u6210 ",s.audit.completedPages," \u9875 \xB7 \u6A21\u578B\u8BF7\u6C42 ",s.audit.requests,"/",s.audit.maxRequests]}),s.status==="running"&&s.activity?.startedAt&&(0,o.jsxs)("div",{className:"plm-import-phase-count",children:["\u5F53\u524D\u6A21\u578B\u8BF7\u6C42\u5DF2\u8FDB\u884C ",Math.max(0,Math.floor((Date.now()-s.activity.startedAt)/1e3))," \u79D2 \xB7 \u5DF2\u63A5\u6536 ",Number(s.activity.receivedChars||0).toLocaleString()," \u5B57\u7B26"]}),St&&(0,o.jsxs)("div",{className:"plm-import-connection",role:"status",children:[(0,o.jsx)("span",{children:"\u8FDE\u63A5\u6682\u65F6\u4E2D\u65AD\uFF0C\u6B63\u5728\u91CD\u65B0\u83B7\u53D6\u540C\u4E00\u4EFB\u52A1\u7684\u8FDB\u5EA6\u3002\u5DF2\u5B8C\u6210\u6210\u679C\u4FDD\u7559\u3002"}),(0,o.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>zn.current?.refresh(),children:"\u91CD\u65B0\u8FDE\u63A5"})]}),!qn&&(0,o.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm plm-btn-subtle","aria-expanded":"false",onClick:()=>Mn(!0),children:"\u663E\u793A\u5206\u6790\u539F\u6587"}),s.archiveDir&&(0,o.jsxs)("div",{style:{fontSize:11.5,color:"var(--plm-fg-3)",wordBreak:"break-all"},children:["\u5B9E\u65F6\u5B58\u6863\u76EE\u5F55\uFF1A",s.archiveDir]}),(s.status==="paused"||s.status==="error"||s.status==="cancelled")&&s.archivedSegments>0&&c.length>0&&(0,o.jsx)("div",{style:{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap",paddingTop:2},children:(0,o.jsxs)("button",{type:"button",className:"plm-btn plm-btn-sm plm-btn-subtle",disabled:ge,onClick:()=>Ve(s.archiveDir),children:["\u76F4\u63A5\u5C06\u5DF2\u5B58\u6863\u7684 ",s.archivedSegments," \u6BB5\u6210\u679C\u5BFC\u5165\u8BB0\u5FC6"]})}),s.status==="done"&&s.result&&(0,o.jsxs)("div",{style:{paddingTop:10,borderTop:"1px solid var(--plm-hairline)",display:"flex",flexDirection:"column",gap:6},children:[(0,o.jsx)("div",{style:{fontSize:13.5,lineHeight:1.65},children:s.result.summary}),(0,o.jsxs)("div",{style:{fontSize:12,color:"var(--plm-fg-3)",display:"flex",gap:16,flexWrap:"wrap",fontVariantNumeric:"tabular-nums"},children:[s.result.importedDshCount>0&&(0,o.jsxs)("span",{children:["\u5DF2\u5BFC\u5165\u5DE6\u4FA7\u5BF9\u8BDD ",s.result.importedDshCount," \u6761",s.result.importedStatelessCount>0?`\uFF08\u72EC\u7ACB\u65E0\u8BB0\u5FC6 ${s.result.importedStatelessCount} \u6761\uFF09`:""]}),s.result.reusedDshCount>0&&(0,o.jsxs)("span",{children:["\u5DF2\u590D\u7528\u5DE6\u4FA7\u5BF9\u8BDD ",s.result.reusedDshCount," \u6761"]}),s.result.targetWorkspaceCwd&&(0,o.jsxs)("span",{children:["\u76EE\u6807\u6587\u4EF6\u5939\uFF1A",s.result.targetWorkspaceCwd]}),s.result.episodesWritten>0&&(0,o.jsxs)("span",{children:["\u5BA2\u89C2\u60C5\u666F ",s.result.episodesWritten," \u6761"]}),s.result.timelineUpdated&&(0,o.jsx)("span",{children:"\u5DF2\u66F4\u65B0\u5B8C\u6574\u65F6\u95F4\u8F74"}),s.result.classifiedFilesWritten>0&&(0,o.jsxs)("span",{children:["\u5206\u7C7B\u68C0\u7D22\u6863 ",s.result.classifiedFilesWritten," \u7BC7"]}),s.result.writtenFiles?.length>0&&(0,o.jsxs)("span",{children:["\u66F4\u65B0\u8BB0\u5FC6 ",s.result.writtenFiles.length," \u7BC7"]}),s.result.factsWritten>0&&(0,o.jsxs)("span",{children:["\u6574\u5408\u4E8B\u5B9E ",s.result.factsWritten," \u6761"]}),s.result.openLoopsWritten>0&&(0,o.jsxs)("span",{children:["\u672A\u5B8C\u6302\u5FF5 ",s.result.openLoopsWritten," \u6761"]}),s.result.momentsExtracted>0&&(0,o.jsxs)("span",{children:["\u76F8\u5904\u9ED8\u5951 ",s.result.momentsExtracted," \u6761"]}),s.result.initialPersonaWritten&&(0,o.jsx)("span",{children:"\u5DF2\u521D\u59CB\u5316\u521D\u671F\u6027\u683C"}),s.result.archivedSnapshots?.length>0&&(0,o.jsxs)("span",{children:["\u65E7\u6838\u5FC3/\u4EBA\u8BBE\u5F52\u6863 ",s.result.archivedSnapshots.length," \u4EFD"]}),s.result.resumedSegments>0&&(0,o.jsxs)("span",{children:["\u65AD\u70B9\u7EED\u4F20 ",s.result.resumedSegments," \u6BB5"]}),s.result.concurrencyUsed>1&&(0,o.jsxs)("span",{children:["\u9759\u9ED8\u5E76\u53D1 \xD7",s.result.concurrencyUsed]}),s.result.auditedWindows>0&&(0,o.jsxs)("span",{children:["\u539F\u6587\u6838\u5BF9 ",s.result.auditedWindows," \u7A97\u53E3"]}),s.result.documentReview&&(0,o.jsxs)("span",{children:["\u7EC8\u5BA1 ",s.result.documentReview.checkedDocuments," \u4EFD\u6587\u6863 \xB7 \u4FEE\u590D ",s.result.documentReview.repairedLinks," \u5904\u94FE\u63A5"]}),s.result.identityStats&&(0,o.jsxs)("span",{children:["\u8EAB\u4EFD\u6838\u5BF9 ",s.result.identityStats.modelRequests," \u6B21 \xB7 \u590D\u7528 ",s.result.identityStats.cachedPairs," \u5BF9"]}),s.result.unresolvedCount>0&&(0,o.jsxs)("span",{children:["\u5F85\u786E\u8BA4 ",s.result.unresolvedCount," \u9879"]}),s.result.legacyWindows>0&&(0,o.jsxs)("span",{children:["\u65E7\u5B58\u6863\u7F3A\u5C11\u539F\u6587 ",s.result.legacyWindows," \u7A97\u53E3"]}),s.result.skippedSegments>0&&(0,o.jsxs)("span",{children:["\u8DF3\u8FC7\u5F02\u5E38\u5206\u6BB5 ",s.result.skippedSegments," \u6BB5"]}),s.result.unattachedCount>0&&(0,o.jsxs)("span",{style:{color:"var(--plm-danger)"},children:[s.result.unattachedCount," \u6761\u672A\u80FD\u6302\u8F7D\u5230\u5DE5\u4F5C\u533A\uFF08\u8BF7\u68C0\u67E5\u76EE\u5F55\u6743\u9650\uFF09"]})]})]})]}),(0,o.jsxs)("div",{style:{marginTop:"auto",display:"flex",justifyContent:"space-between",alignItems:"center",paddingTop:14,borderTop:"1px solid var(--plm-hairline)"},children:[(0,o.jsx)("button",{className:"plm-btn",disabled:Ae||ge,onClick:()=>{u?(A(!1),yn(""),$e(null),m(1)):m(2)},children:u?"\u2190 \u8FD4\u56DE\u7B2C\u4E00\u6B65":"\u2190 \u8FD4\u56DE\u4FEE\u6539"}),(0,o.jsxs)("div",{style:{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"},children:[s?.status==="running"&&(0,o.jsx)("button",{type:"button",className:"plm-btn",disabled:r||s.pauseRequested||pe,onClick:W,children:s.pauseRequested||r?"\u7B49\u5F85\u5F53\u524D\u6B65\u9AA4\u5B8C\u6210\u2026":"\u6682\u505C\u5206\u6790"}),s?.status==="paused"&&(0,o.jsx)("button",{type:"button",className:"plm-btn plm-btn-primary",disabled:r||pe,onClick:Y,children:r?"\u6B63\u5728\u6062\u590D\u2026":"\u7EE7\u7EED\u5206\u6790"}),Ae&&(0,o.jsx)("button",{type:"button",className:"plm-btn",disabled:pe,onClick:s.stalled?Be:K,children:pe?"\u6B63\u5728\u53D6\u6D88\u2026":s.stalled?"\u53D6\u6D88\u5E76\u91CD\u8BD5\u5F53\u524D\u6B65\u9AA4":"\u53D6\u6D88\u4EFB\u52A1"}),s?.status==="done"?(0,o.jsx)("button",{className:"plm-btn plm-btn-primary",onClick:t,children:"\u5B8C\u6210"}):s?.status==="paused"?null:u?(0,o.jsx)("button",{type:"button",className:"plm-btn plm-btn-primary",disabled:Ae||ge||N,onClick:()=>Ve(s?.archiveDir||R),children:Ae||ge?"\u6B63\u5728\u5904\u7406\u2026":"\u7EE7\u7EED\u5904\u7406\uFF08\u81EA\u52A8\u7EED\u4F20\uFF09"}):(0,o.jsx)("button",{className:"plm-btn plm-btn-primary",disabled:Ae||ge||N||Me.extractCount===0&&Me.saveDshCount===0,onClick:a,children:s?.status==="running"||ge?"\u6B63\u5728\u5904\u7406\u2026":s?.status==="error"||s?.status==="cancelled"?"\u7EE7\u7EED\u5904\u7406\uFF08\u81EA\u52A8\u7EED\u4F20\uFF09":"\u5F00\u59CB\u5904\u7406"})]})]})]}),s&&qn&&(0,o.jsx)(It,{job:s,onHide:()=>Mn(!1)})]})]})]})}),document.body)}function na(){let[n,t]=(0,j.useState)(!1);return(0,o.jsxs)(o.Fragment,{children:[(0,o.jsxs)("button",{type:"button",className:"plm-dsh-sidebar-action",onClick:()=>t(!0),title:"\u5BFC\u5165\u804A\u5929\u8BB0\u5F55\uFF08\u652F\u6301\u6311\u9009\u7279\u5B9A\u5BF9\u8BDD\u5E76\u63D0\u53D6\u4E3A\u8BB0\u5FC6\uFF09",children:[(0,o.jsxs)("svg",{width:"15",height:"15",viewBox:"0 0 16 16",fill:"none",stroke:"currentColor",strokeWidth:"1.4",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[(0,o.jsx)("path",{d:"M8 2.5v7.5"}),(0,o.jsx)("path",{d:"M5.2 7.2L8 10l2.8-2.8"}),(0,o.jsx)("path",{d:"M2.5 11.5v1a1 1 0 001 1h9a1 1 0 001-1v-1"})]}),(0,o.jsx)("span",{children:"\u5BFC\u5165\u5BF9\u8BDD"})]}),n&&(0,o.jsx)(kt,{onClose:()=>t(!1)})]})}var st=["ASSETS","ARCHIVE","PROJECTS","REFERENCE","HUMAN","PERSONA","MEMORY","SYSTEM","CORE","SKILLS"],Wa=Math.PI*(3-Math.sqrt(5)),Oa=Math.PI*2/3,Rt=54,lt=48,ja=34,aa=32,oa=24,At=["core","skill","external"];function Ha(n=0){let t=Math.max(0,Number(n)||0);return t>=1e4?17.5:t>=5e3?13.5:t>=2e3?11:8.5}function Xa(n={}){return n.kind==="aggregate"?Math.min(26,12+Math.log2(Math.max(1,Number(n.aggregateCount)||1)+1)*1.35):Ha(n.chars)}function qa(n){let t=2166136261;for(let l of String(n))t^=l.codePointAt(0),t=Math.imul(t,16777619);return(t>>>0)/4294967295*Math.PI*2}function Ga(n,t){let l=st.indexOf(n),p=st.indexOf(t);return l>=0&&p>=0?l-p:l>=0?-1:p>=0?1:n.localeCompare(t)}function Ua(n,t,l,p){let m=[...p].sort((I,R)=>String(I.id).localeCompare(String(R.id))),c=qa(t),v=m.map((I,R)=>{let d=l==="core"&&R<3,z=l==="core"?Rt*.68+(d?0:Rt*Math.sqrt(Math.ceil((R-2)/3))):Rt*Math.sqrt(R),P=d?c+R*Oa:c+R*Wa;return{node:I,x:Math.cos(P)*z,y:Math.sin(P)*z*.9,radius:Xa(I)}}),x=v.reduce((I,R)=>({minX:Math.min(I.minX,R.x-R.radius),maxX:Math.max(I.maxX,R.x+R.radius),minY:Math.min(I.minY,R.y-R.radius),maxY:Math.max(I.maxY,R.y+R.radius)}),{minX:1/0,maxX:-1/0,minY:1/0,maxY:-1/0}),{minX:w,maxX:D,minY:k,maxY:g}=x,f={x:(w+D)/2,y:(k+g)/2};return{id:n,name:t,tier:l,points:v,cloudCenter:f,isCoreGroup:l==="core",z:l==="core"?48:l==="skill"?20:0,width:Math.max(104,D-w+ja*2),height:Math.max(92,g-k+aa+oa)}}function _t(n,t){return{minX:t.x-n.width/2,maxX:t.x+n.width/2,minY:t.y-n.height/2,maxY:t.y+n.height/2}}function Ya(n,t){return n.minX<t.maxX+lt&&n.maxX+lt>t.minX&&n.minY<t.maxY+lt&&n.maxY+lt>t.minY}function ta(n){return Math.max(Math.hypot(n.minX,n.minY),Math.hypot(n.minX,n.maxY),Math.hypot(n.maxX,n.minY),Math.hypot(n.maxX,n.maxY))}function Va(n){let t=new Map,l=[],m=n.find(x=>x.tier==="core")||n.find(x=>x.name==="MEMORY")||[...n].sort((x,w)=>w.points.length-x.points.length)[0];if(m){let x={x:0,y:0};t.set(m.id,x),l.push(_t(m,x))}let c=l.length?ta(l[0]):0,v=0;for(let x of At){let w=n.filter(f=>f.tier===x&&f!==m);if(w.length===0)continue;let D=c+Math.max(...w.map(f=>Math.hypot(f.width/2,f.height/2)))+lt,k=Math.PI*2/w.length,g=-Math.PI/2+v%2*k*.5;for(let f=0;f<w.length;f+=1){let C=w[f],I=g+f*k,R=Math.max(24,Math.min(C.width,C.height)*.16),d=D,z,P;do if(z={x:Math.cos(I)*d,y:Math.sin(I)*d},P=_t(C,z),l.some(u=>Ya(P,u)))d+=R;else break;while(!0);t.set(C.id,z),l.push(P)}c=Math.max(...l.map(ta)),v+=1}return t}function rn(n,t,l,p,m){if(!m)return{x:n,y:t};let c=n-p.x,v=t-p.y,x=-13*Math.PI/180,w=Math.cos(x),D=Math.sin(x),k=c*w-v*D,g=(c*D+v*w)*.74;return{x:p.x+k,y:p.y+g-l}}function ia(n=[],t=new Map,l=!1){let p=[],m=new Map;for(let b of n){let y=b.tier==="core"?"core":b.tier==="skill"?"skill":"external";if(y==="core"){p.push(b);continue}let _=b.group||"OTHER",T=`${y}:${_}`;m.has(T)||m.set(T,{id:T,name:_,tier:y,nodes:[]}),m.get(T).nodes.push(b)}let c=[...m.values()];p.length>0&&c.push({id:"core-nucleus",name:"CORE",tier:"core",nodes:p});let v=new Set(c.filter(b=>b.tier!=="core").filter((b,y,_)=>_.some((T,G)=>G!==y&&T.name===b.name)).map(b=>b.name)),x=c.sort((b,y)=>At.indexOf(b.tier)-At.indexOf(y.tier)||Ga(b.name,y.name)).map(b=>{let y=b.tier==="core"?"CORE":v.has(b.name)?`${b.name} / ${b.tier==="skill"?"SKILL":"EXT"}`:b.name;return Ua(b.id,y,b.tier,b.nodes)});if(x.length===0)return{nodeMap:new Map,boxes:[],bounds:{x:-40,y:-40,w:400,h:340}};let w=Va(x),D=[],k=[];for(let b of x){let y=w.get(b.id),_=_t(b,y),T=(aa-oa)/2;D.push({id:b.id,name:b.name,tier:b.tier,nodeIds:b.points.map(({node:G})=>G.id),isCoreGroup:b.isCoreGroup,z:b.z,..._});for(let G of b.points){let oe=t.get(G.node.path);k.push({...G.node,rawX:y.x+G.x-b.cloudCenter.x,rawY:y.y+G.y-b.cloudCenter.y+T,z:b.z,r:G.radius,limit:oe?.limit||null,bodyChars:oe?.bodyChars??G.node.chars,limitUsageRatio:oe?.limitUsageRatio??0,overLimit:!!oe?.overLimit})}}let g=Math.min(...D.map(b=>b.minX)),f=Math.max(...D.map(b=>b.maxX)),C=Math.min(...D.map(b=>b.minY)),I=Math.max(...D.map(b=>b.maxY)),R={x:(g+f)/2,y:(C+I)/2},d=new Map,z=1/0,P=1/0,u=-1/0,A=-1/0,E=(b,y=0)=>{z=Math.min(z,b.x-y),P=Math.min(P,b.y-y),u=Math.max(u,b.x+y),A=Math.max(A,b.y+y)},q=D.map(b=>{let y=[rn(b.minX,b.minY,b.z,R,l),rn(b.maxX,b.minY,b.z,R,l),rn(b.maxX,b.maxY,b.z,R,l),rn(b.minX,b.maxY,b.z,R,l)],_=[rn(b.minX,b.minY,0,R,l),rn(b.maxX,b.minY,0,R,l),rn(b.maxX,b.maxY,0,R,l),rn(b.minX,b.maxY,0,R,l)];return y.forEach(T=>E(T,14)),_.forEach(T=>E(T,10)),{...b,corners:y,groundCorners:_,points:y.map(T=>`${T.x.toFixed(1)},${T.y.toFixed(1)}`).join(" "),groundPoints:_.map(T=>`${T.x.toFixed(1)},${T.y.toFixed(1)}`).join(" "),labelPos:{x:y[0].x+18,y:y[0].y+24}}});for(let b of k){let y=rn(b.rawX,b.rawY,b.z,R,l),_=rn(b.rawX,b.rawY,0,R,l);E(y,b.r+22),E(_,b.r+10),d.set(b.id,{...b,x:y.x,y:y.y,gx:_.x,gy:_.y})}let N=46;return{nodeMap:d,boxes:q,bounds:{x:z-N,y:P-N,w:Math.max(400,u-z+N*2),h:Math.max(340,A-P+N*2)}}}function Ja(n,t=0,l=800){let p=t===1?16:t===2?Math.max(1,l):1;return Math.max(-600,Math.min(600,(Number(n)||0)*p))}function la(n,t=0,l=800){return Math.exp(-Ja(n,t,l)*.0012)}var Et=["core","skill","external"];function pa(n={}){return String(n?.path||n?.id||"").replace(/\\/g,"/").replace(/^\/+/,"").split("/").filter(Boolean)}function da(n=[]){let t=n.map(p=>`${p.path||p.id}:${String(p.description||"").slice(0,24)}`).sort().join("|"),l=2166136261;for(let p=0;p<t.length;p+=1)l^=t.charCodeAt(p),l=Math.imul(l,16777619);return(l>>>0).toString(36)}function sa(n=[],t="\u96F6\u6563\u8BB0\u5FC6"){let l=new Set(n.map(c=>{let v=pa(c);return v.length>=2?v[v.length-2]:""}).filter(Boolean));if(l.size===1)return`${[...l][0]}/`;let p=n.map(c=>String(c.description||"").trim()).find(Boolean);return p?p.replace(/[#*`\[\]()]/g,"").trim().slice(0,8)||t:(n.map(c=>String(c.label||"").trim()).find(Boolean)||t).slice(0,8)}function Ka(n=[],t=[]){if(n.length<3)return{clusters:[],singles:n};let l=new Set(n.map(k=>k.id)),p=new Map(n.map(k=>[k.id,k])),m=new Map(n.map(k=>[k.id,new Set]));for(let k of t)l.has(k.source)&&l.has(k.target)&&k.source!==k.target&&(m.get(k.source).add(k.target),m.get(k.target).add(k.source));let c=new Set,v=[],x=[];for(let k of n){if(c.has(k.id))continue;let g=[],f=[k.id];for(c.add(k.id);f.length>0;){let C=f.pop();g.push(p.get(C));for(let I of m.get(C)||[])c.has(I)||(c.add(I),f.push(I))}g.length>=3?v.push(g.sort(An)):x.push(...g)}let w=new Map,D=[];for(let k of x){let g=pa(k),f=g.length>=2?g.slice(0,Math.min(2,g.length-1)).join("/"):"";f?(w.has(f)||w.set(f,[]),w.get(f).push(k)):D.push(k)}for(let[,k]of[...w.entries()].sort((g,f)=>g[0].localeCompare(f[0])))k.length>=3?v.push(k.sort(An)):D.push(...k);return{clusters:v,singles:D}}function ra(n){return Et.includes(n?.tier)?n.tier:"external"}function An(n,t){return String(n.id).localeCompare(String(t.id))}function Qa(n,t){return Et.indexOf(n.tier)-Et.indexOf(t.tier)||String(n.group).localeCompare(String(t.group))}function Wn(n,t,l){return`aggregate:${n}:${t}:${encodeURIComponent(String(l))}`}function On({id:n,label:t,tier:l,group:p,children:m,members:c=[],kind:v="aggregate",depth:x=0}){let w=c.length?c:m.map(f=>f.node).filter(Boolean),D=c.length||m.reduce((f,C)=>f+(C.aggregateCount||1),0),k=c.reduce((f,C)=>f+(Number(C.chars)||0),0)||m.reduce((f,C)=>f+(Number(C.aggregateChars??C.chars)||0),0),g=c.slice(0,12).map(f=>({path:f.path||f.id,label:f.label||f.path||f.id,description:f.description||""}));return{id:n,path:"",label:t,description:`${D.toLocaleString()} \u7BC7\u76F8\u5173\u96F6\u6563\u8BB0\u5FC6\uFF0C\u70B9\u51FB\u5C55\u5F00\u67E5\u770B`,tier:l,group:p,chars:k,aggregateChars:k,aggregateCount:D,aggregateKind:v,clusterHash:c.length?da(c):n,memberItems:g,kind:"aggregate",isMarkdown:!1,inDegree:0,outDegree:0,depth:x}}function Pt(n,t){let l=[...n].sort(An),p=Math.min(t,Math.ceil(l.length/t)),m=Math.ceil(l.length/p),c=[];for(let v=0;v<l.length;v+=m)c.push(l.slice(v,v+m));return c}function ma(n={}){let t=Array.isArray(n?.nodes)?n.nodes:[],l=Array.isArray(n?.edges)?n.edges:[],p=new Map,m=new Map,c=new Map,v=new Set,x=[],w=new Map,D=[];for(let d of t){p.set(d.id,d);let z=ra(d);if(z==="core"){D.push(d);continue}let P=String(d.group||"OTHER"),u=`${z}\0${P}`;w.has(u)||w.set(u,{tier:z,group:P,nodes:[]}),w.get(u).nodes.push(d)}let k=D.sort((d,z)=>{let P=(Number(d.inDegree)||0)+(Number(d.outDegree)||0);return(Number(z.inDegree)||0)+(Number(z.outDegree)||0)-P||An(d,z)}),g=k.slice(0,6);for(let d of g)x.push(d.id),c.set(d.id,[d.id]);if(k.length>6){let d=k.slice(6).sort(An),z=Wn("core","core","satellites"),P=On({id:z,label:"\u6838\u5FC3\u536B\u661F",tier:"core",group:"CORE",children:[],members:d,kind:"core"});p.set(z,P),v.add(z),x.push(z);let u=(A,E,q,N,b=[z])=>{if(E.length<=36){m.set(A,E.map(T=>T.id));for(let T of E)c.set(T.id,[...b,T.id]);return}let y=Pt(E,36),_=[];y.forEach((T,G)=>{let oe=Wn("cluster","core",`${N}:${q}:${G+1}`),re=On({id:oe,label:`\u6838\u5FC3\u7C07 ${String(G+1).padStart(2,"0")}`,tier:"core",group:"CORE",children:[],members:T,kind:"cluster",depth:q});p.set(oe,re),v.add(oe),_.push(oe);for(let Ee of T)c.set(Ee.id,[...b,oe,Ee.id]);u(oe,T,q+1,`${N}:${G+1}`,[...b,oe])}),m.set(A,_)};u(z,d,1,"core")}let f=[...w.values()].map(d=>({...d,nodes:d.nodes.sort(An)})).sort(Qa),C=new Map;for(let d of l)C.set(d.source,(C.get(d.source)||0)+1),C.set(d.target,(C.get(d.target)||0)+1);let I=d=>ra(d)==="core"||(Number(d.chars)||0)>=2500||(C.get(d.id)||0)>=4;if(t.length<=60){for(let d of f)for(let z of d.nodes)x.push(z.id),c.set(z.id,[z.id]);return{roots:x,itemById:p,childrenById:m,pathByNodeId:c,aggregateIds:v,sourceNodes:t,sourceEdges:l}}if(t.length<=1500){let d=(z,P,u,A,E)=>{if(P.length<=36){m.set(z,P.map(b=>b.id));for(let b of P)c.set(b.id,[...E,b.id]);return}let q=Pt(P,36),N=[];q.forEach((b,y)=>{let _=y+1,T=Wn("cluster",P[0]?.tier||"external",`${A}:${_}`),G=On({id:T,label:sa(b,`${A.split("/").pop()||"\u788E\u7247"} #${_}`),tier:P[0]?.tier||"external",group:P[0]?.group||"OTHER",children:[],members:b,kind:"cluster",depth:u});p.set(T,G),v.add(T),N.push(T);for(let oe of b)c.set(oe.id,[...E,T,oe.id]);d(T,b,u+1,`${A}:${_}`,[...E,T])}),m.set(z,N)};for(let z of f){let P=[],u=[];for(let N of z.nodes)I(N)?P.push(N):u.push(N);P.sort((N,b)=>{let y=(Number(N.chars)||0)+(C.get(N.id)||0)*800;return(Number(b.chars)||0)+(C.get(b.id)||0)*800-y||An(N,b)});let A=P.slice(0,14);P.length>14&&u.push(...P.slice(14));for(let N of A)x.push(N.id),c.set(N.id,[N.id]);if(u.length<10){for(let N of u)x.push(N.id),c.set(N.id,[N.id]);continue}let{clusters:E,singles:q}=Ka(u,l);for(let N of q)x.push(N.id),c.set(N.id,[N.id]);E.forEach((N,b)=>{let y=Wn("scattered",z.tier,`${z.group}:${b+1}:${da(N)}`),_=On({id:y,label:sa(N,`${z.group} \u788E\u7247`),tier:z.tier,group:z.group,children:[],members:N,kind:"group",depth:1});p.set(y,_),v.add(y),x.push(y);for(let T of N)c.set(T.id,[y,T.id]);d(y,N,1,`${z.group}:${b+1}`,[y])})}return{roots:x,itemById:p,childrenById:m,pathByNodeId:c,aggregateIds:v,sourceNodes:t,sourceEdges:l}}let R=16;for(let d of f){if(d.nodes.length<=R){for(let A of d.nodes)x.push(A.id),c.set(A.id,[A.id]);continue}let z=Wn("group",d.tier,d.group),P=On({id:z,label:d.group,tier:d.tier,group:d.group,children:[],members:d.nodes,kind:"group"});p.set(z,P),v.add(z),x.push(z);let u=(A,E,q,N,b=[z])=>{if(E.length<=36){m.set(A,E.map(T=>T.id));for(let T of E)c.set(T.id,[...b,T.id]);return}let y=Pt(E,36),_=[];y.forEach((T,G)=>{let oe=G+1,re=Wn("cluster",d.tier,`${d.group}:${N}:${oe}`),Ee=On({id:re,label:`${d.group} #${String(oe).padStart(2,"0")}`,tier:d.tier,group:d.group,children:[],members:T,kind:"cluster",depth:q});p.set(re,Ee),v.add(re),_.push(re);for(let ve of T)c.set(ve.id,[...b,re,ve.id]);u(re,T,q+1,`${N}:${oe}`,[...b,re])}),m.set(A,_)};for(let A of d.nodes)c.set(A.id,[z,A.id]);u(z,d.nodes,1,"cluster")}return{roots:x,itemById:p,childrenById:m,pathByNodeId:c,aggregateIds:v,sourceNodes:t,sourceEdges:l}}function Za(n,t=[]){let l=[...n.roots],p=[];for(let m of t){if(!n.aggregateIds.has(m)||!l.includes(m))break;p.push(m);let c=n.childrenById.get(m)||[],v=l.indexOf(m);l.splice(v,1,...c)}return p}function ca(n,t,l=[]){let p=Za(t,l),m=[...t.roots];for(let g of p){let f=m.indexOf(g);if(f<0)break;m.splice(f,1,...t.childrenById.get(g)||[])}let c=new Set(m),v=new Map;for(let g of t.sourceNodes){let f=t.pathByNodeId.get(g.id)||[g.id],C=f[0];for(let I of p){let R=f.indexOf(I);if(R<0)break;C=f[R+1]||I}c.has(C)&&v.set(g.id,C)}let x=new Map;for(let g of t.sourceEdges){let f=v.get(g.source),C=v.get(g.target);if(!f||!C||f===C)continue;let I=g.kind||"link",R=`${f}\0${C}\0${I}`,d=x.get(R)||{source:f,target:C,kind:I,label:g.label||"",count:0};d.count+=Number(g.weight)>0?Number(g.weight):1,x.set(R,d)}let w=[...x.values()].sort((g,f)=>f.count-g.count||g.source.localeCompare(f.source)||g.target.localeCompare(f.target)).slice(0,480).map(g=>({...g,weight:g.count})),D=m.map(g=>t.itemById.get(g)).filter(Boolean),k=[{id:"",label:"\u661F\u56FE\u603B\u89C8"},...p.map(g=>({id:g,label:t.itemById.get(g)?.label||"\u672A\u547D\u540D\u533A\u57DF"}))];return{nodes:D,edges:w,expandedPath:p,breadcrumbs:k,visibleNodeCount:D.length,visibleEdgeCount:w.length}}var eo=`#version 300 es
precision highp float;
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`,no=`#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 outColor;

uniform vec2 u_res;
uniform float u_time;
uniform float u_dark;
uniform int u_count;
uniform vec2 u_p0[8];
uniform vec2 u_p1[8];
// u_meta: x = head(0..1 \u6781\u901F\u8D2F\u901A\u8FDB\u5EA6), y = decay(0..1 \u4EAE\u5EA6\u4F59\u6656\u5305\u7EDC), z = refract(0..1 \u6DB2\u6001\u73BB\u7483\u8272\u6563\u5F20\u5F00\u5EA6), w = seed(\u76F8\u4F4D\u4E0E\u7B26\u53F7)
uniform vec4 u_meta[8];
// u_geo: x = k(\u6BCF SVG \u5355\u4F4D\u5C4F\u5E55\u50CF\u7D20), y = \u8D77\u70B9\u8BB0\u5FC6\u7403\u5C4F\u5E55\u534A\u5F84, z = \u7EC8\u70B9\u8BB0\u5FC6\u7403\u5C4F\u5E55\u534A\u5F84
uniform vec4 u_geo[8];

// \u5B89\u5168\u9AD8\u65AF\u8870\u51CF\uFF08\u907F\u514D GLSL \u4E2D pow(\u8D1F\u6570) \u672A\u5B9A\u4E49\uFF09
float gauss(float x) { return exp(-x * x); }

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

  for (int i = 0; i < 8; i++) {
    if (i >= u_count) break;

    vec4 meta = u_meta[i];
    float head = meta.x;
    float decay = meta.y;
    float refract = meta.z;
    float seed = meta.w;
    if (decay <= 0.004 || head <= 0.004) continue;

    // \u51E0\u4F55\u6BD4\u4F8B\uFF1Ak = 1 \u4E2A SVG \u5355\u4F4D\u5BF9\u5E94\u7684\u5C4F\u5E55\u50CF\u7D20\uFF08\u968F\u7F29\u653E\u540C\u6B65\uFF09\uFF0Cr0/r1 = \u4E24\u7AEF\u8BB0\u5FC6\u7403\u5C4F\u5E55\u534A\u5F84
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

    // \u6240\u6709\u5149\u5B66\u5C3A\u5BF8\u4EE5 SVG \u8FDE\u7EBF\u5BBD\u5EA6\uFF080.85 \u5355\u4F4D\uFF09\u4E3A\u57FA\u51C6\uFF0C\u4E0E\u8BB0\u5FC6\u7403\u540C\u6BD4\u4F8B\u7F29\u653E
    float maxReach = 4.2 * k;
    if (along < 0.0 || along > len || abs(signedD) > maxReach) continue;

    // \u5149\u53EA\u5728\u4E24\u9897\u8BB0\u5FC6\u7403\u4E4B\u95F4\u7684\u53EF\u89C1\u7EBF\u6BB5\u4E0A\u4F20\u8F93\uFF0C\u7403\u4F53\u5185\u90E8\u5B8C\u5168\u4E0D\u88AB\u8986\u76D6
    float d0 = length(px - p0);
    float d1 = length(px - p1);
    float ballMask = smoothstep(r0 + 0.5, r0 + 2.5, d0) * smoothstep(r1 + 0.5, r1 + 2.5, d1);
    if (ballMask <= 0.003) continue;

    // \u6781\u901F\u4F20\u5BFC\u524D\u6CBF
    float headDist = len * head - along;
    float headMask = smoothstep(-1.5 * k, 2.0 * k, headDist);
    float frontBoost = gauss((headDist / (3.0 * k))) * (1.0 - smoothstep(0.9, 1.0, head));
    float lineMask = headMask * ballMask;
    if (lineMask <= 0.003) continue;

    // \u5FAE\u8DDD\u6DB2\u6001\u73BB\u7483\u6298\u5C04\u573A\uFF08\u4EE5 SVG \u5355\u4F4D\u91C7\u6837\uFF0C\u7F29\u653E\u65F6\u7EB9\u7406\u4E0D\u6F02\u79FB\uFF09
    vec2 glassCoord = vec2(along / k * 0.16, signedD / k * 0.5);
    float w1 = liquidWave(glassCoord, u_time, abs(seed));
    float w2 = liquidWave(glassCoord * 1.9 + vec2(3.1, -1.7), u_time * 1.35, abs(seed) + 0.43);
    float caustic = 0.86 + 0.28 * (0.5 + 0.5 * w2);

    // \u8272\u6563\u5F20\u5F00\uFF1A\u6700\u5927\u4EC5 1.6 \u4E2A SVG \u5355\u4F4D\uFF08\u7EA6\u4E24\u500D\u8FDE\u7EBF\u5BBD\u5EA6\uFF09\uFF0C\u7D27\u8D34\u7EC6\u7EBF
    float spread = mix(0.25, 1.6, refract) * k;
    float warp = (w1 * 0.32 + w2 * 0.16) * refract * k;

    // 1. \u6696\u767D\u53D1\u4E1D\u5149\u82AF\uFF1A\u5BBD\u5EA6 \u2248 \u539F\u8FDE\u7EBF\u5BBD\u5EA6
    float coreSigma = mix(0.42, 0.55, 1.0 - refract) * k;
    float coreDist = abs(signedD - w1 * 0.08 * refract * k);
    float coreGlow = gauss((coreDist / coreSigma)) * (1.0 + frontBoost * 1.4);
    vec3 colCore = vec3(1.0, 0.985, 0.95) * coreGlow * mix(2.1, 0.9, refract);

    // 2. \u6B63\u4FA7\uFF1A\u6696\u91D1 -> \u7425\u73C0\u73CA\u745A\uFF08\u6781\u7EC6\u53CC\u5E26\uFF09
    float warmBand = gauss(((signedD - (spread * 0.55 + warp)) / (mix(0.32, 0.6, refract) * k)));
    float amberBand = gauss(((signedD - (spread * 1.0 + warp * 1.15)) / (mix(0.38, 0.75, refract) * k)));
    vec3 colWarm = vec3(1.0, 0.82, 0.38) * warmBand * 1.5 + vec3(0.98, 0.46, 0.28) * amberBand * 0.95;

    // 3. \u8D1F\u4FA7\uFF1A\u94B4\u84DD -> \u51B0\u9752\uFF08\u6781\u7EC6\u53CC\u5E26\uFF09
    float coolWarp = (w1 * 0.28 - w2 * 0.18) * refract * k;
    float cobaltBand = gauss(((signedD - (-spread * 0.5 + coolWarp)) / (mix(0.3, 0.55, refract) * k)));
    float cyanBand = gauss(((signedD - (-spread * 0.95 + coolWarp * 1.1)) / (mix(0.36, 0.68, refract) * k)));
    vec3 colCool = vec3(0.30, 0.58, 1.0) * cobaltBand * 1.35 + vec3(0.28, 0.85, 1.0) * cyanBand * 0.85;

    float dispersionEnv = smoothstep(0.02, 0.3, refract) * caustic;
    vec3 pulseCol = colCore + (colWarm + colCool) * dispersionEnv;

    float gain = decay * lineMask * mix(0.8, 1.1, u_dark);
    totalCol += pulseCol * gain;
    totalAlpha += clamp(max(pulseCol.r, max(pulseCol.g, pulseCol.b)) * gain, 0.0, 1.0);
  }

  totalCol = totalCol / (vec3(1.0) + totalCol * 0.16);
  outColor = vec4(totalCol, clamp(totalAlpha, 0.0, 1.0));
}
`;function ua(n,t,l){let p=n.createShader(t);return p?(n.shaderSource(p,l),n.compileShader(p),n.getShaderParameter(p,n.COMPILE_STATUS)?p:(n.deleteShader(p),null)):null}function to(n){let t=n.getContext("webgl2",{alpha:!0,antialias:!0,premultipliedAlpha:!1,powerPreference:"default"});if(!t)return null;let l=ua(t,t.VERTEX_SHADER,eo),p=ua(t,t.FRAGMENT_SHADER,no);if(!l||!p)return null;let m=t.createProgram();if(t.attachShader(m,l),t.attachShader(m,p),t.linkProgram(m),!t.getProgramParameter(m,t.LINK_STATUS))return t.deleteProgram(m),null;let c=t.createVertexArray(),v=t.createBuffer();t.bindVertexArray(c),t.bindBuffer(t.ARRAY_BUFFER,v),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),t.STATIC_DRAW);let x=t.getAttribLocation(m,"a_pos");t.enableVertexAttribArray(x),t.vertexAttribPointer(x,2,t.FLOAT,!1,0,0),t.bindVertexArray(null);let w={res:t.getUniformLocation(m,"u_res"),time:t.getUniformLocation(m,"u_time"),dark:t.getUniformLocation(m,"u_dark"),count:t.getUniformLocation(m,"u_count"),p0:t.getUniformLocation(m,"u_p0[0]"),p1:t.getUniformLocation(m,"u_p1[0]"),meta:t.getUniformLocation(m,"u_meta[0]"),geo:t.getUniformLocation(m,"u_geo[0]")},D=new Float32Array(16),k=new Float32Array(16),g=new Float32Array(32),f=new Float32Array(32);return{type:"webgl2",clear(){t.viewport(0,0,n.width,n.height),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT)},draw(C,I,R,d){let z=Math.min(8,C.length);if(t.viewport(0,0,n.width,n.height),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT),z!==0){for(let P=0;P<z;P++){let u=C[P];D[P*2]=u.p0.x,D[P*2+1]=u.p0.y,k[P*2]=u.p1.x,k[P*2+1]=u.p1.y,g[P*4]=u.head,g[P*4+1]=u.decay,g[P*4+2]=u.refract,g[P*4+3]=u.seed,f[P*4]=Math.max(.6,u.p0.k||u.p1.k||1),f[P*4+1]=u.p0.r||0,f[P*4+2]=u.p1.r||0}t.useProgram(m),t.bindVertexArray(c),t.enable(t.BLEND),R?t.blendFunc(t.SRC_ALPHA,t.ONE):t.blendFunc(t.SRC_ALPHA,t.ONE_MINUS_SRC_ALPHA),t.uniform2f(w.res,n.width/d,n.height/d),t.uniform1f(w.time,I),t.uniform1f(w.dark,R?1:0),t.uniform1i(w.count,z),t.uniform2fv(w.p0,D),t.uniform2fv(w.p1,k),t.uniform4fv(w.meta,g),t.uniform4fv(w.geo,f),t.drawArrays(t.TRIANGLE_STRIP,0,4),t.bindVertexArray(null)}},dispose(){t.deleteBuffer(v),t.deleteVertexArray(c),t.deleteProgram(m),t.deleteShader(l),t.deleteShader(p)}}}function ao(n){let t=n.getContext("2d",{alpha:!0});return t?{type:"canvas2d",clear(){t.clearRect(0,0,n.width,n.height)},draw(l,p,m,c){if(t.clearRect(0,0,n.width,n.height),l.length!==0){t.save(),t.scale(c,c),t.globalCompositeOperation=m?"lighter":"source-over",t.lineCap="round";for(let v=0;v<l.length;v++){let x=l[v],w=x.p1.x-x.p0.x,D=x.p1.y-x.p0.y,k=Math.hypot(w,D);if(k<10)continue;let g=x.p0.x+w*x.head,f=x.p0.y+D*x.head,C=-D/k*(x.seed>=0?1:-1),I=w/k*(x.seed>=0?1:-1),R=Math.max(.6,x.p0.k||1),d=(.25+x.refract*1.35)*R,z=x.decay*(m?.85:.6);t.beginPath(),t.moveTo(x.p0.x+C*d,x.p0.y+I*d),t.lineTo(g+C*d,f+I*d),t.strokeStyle=`rgba(245, 178, 72, ${(z*.36*x.refract).toFixed(3)})`,t.lineWidth=(.5+x.refract*.5)*R,t.stroke(),t.beginPath(),t.moveTo(x.p0.x-C*d*.85,x.p0.y-I*d*.85),t.lineTo(g-C*d*.85,f-I*d*.85),t.strokeStyle=`rgba(59, 102, 245, ${(z*.32*x.refract).toFixed(3)})`,t.lineWidth=(.45+x.refract*.45)*R,t.stroke(),t.beginPath(),t.moveTo(x.p0.x,x.p0.y),t.lineTo(g,f),t.strokeStyle=`rgba(255, 249, 236, ${(z*.78).toFixed(3)})`,t.lineWidth=.85*R,t.stroke()}t.restore()}},dispose(){}}:null}function fa(n){let t=to(n)||ao(n);if(!t)return{resize(){},spawnCascade(){},setHoverEdges(){},pulseFromNode(){},clear(){},dispose(){}};let l=Math.min(window.devicePixelRatio||1,2),p=0,m=0,c=1,v=[],x=[],w=0,D=0,k=null,g=(u,A)=>{l=Math.min(window.devicePixelRatio||1,2);let E=Math.max(1,Math.round(u*l)),q=Math.max(1,Math.round(A*l));(n.width!==E||n.height!==q)&&(n.width=E,n.height=q)},f=()=>{p||(m=performance.now(),p=requestAnimationFrame(P))},C=({srcId:u,dstId:A,resolveNode:E,intensity:q=.88,hop:N=0,maxHops:b=2,nextHopPicker:y=null,delayMs:_=0,travelMs:T=165,lingerMs:G=1050})=>{v.length>=8&&v.shift();let re=(c%2===0?1:-1)*(.17+c++*.3183%.82);v.push({srcId:u,dstId:A,resolveNode:E,intensity:q,hop:N,maxHops:b,nextHopPicker:y,seed:re,startTime:performance.now()+_,travelMs:T,lingerMs:G,cascaded:!1}),f()},I=({srcId:u,dstId:A,resolveNode:E,nextHopPicker:q,maxHops:N=2,intensity:b=.86})=>{C({srcId:u,dstId:A,resolveNode:E,intensity:b,hop:0,maxHops:N,nextHopPicker:q,delayMs:0,travelMs:145+Math.round(Math.random()*50),lingerMs:920+Math.round(Math.random()*280)})},R=({nodeId:u,neighborIds:A,resolveNode:E})=>{if(!A||A.length===0)return;A.slice(0,5).forEach((N,b)=>{C({srcId:u,dstId:N,resolveNode:E,intensity:.82,hop:0,maxHops:0,delayMs:b*38,travelMs:150+Math.round(Math.random()*35),lingerMs:880+Math.round(Math.random()*220)})})},d=(u,A,E)=>{if(k=E||null,!u||!A||A.length===0){D=0,w>.008&&f();return}x=A.slice(0,4).map((N,b)=>({srcId:u,dstId:N,seed:(b%2===0?1:-1)*(.21+b*.19)})),D=1,f()},z=()=>{v.length=0,x=[],w=0,D=0,p&&(cancelAnimationFrame(p),p=0),t.clear()},P=u=>{let A=Math.min(48,Math.max(4,u-m));m=u,w+=(D-w)*Math.min(1,A*.011),D===0&&w<.006&&(w=0,x=[]);let E=[];for(let b=v.length-1;b>=0;b--){let y=v[b];if(u<y.startTime)continue;let _=u-y.startTime,T=y.travelMs+y.lingerMs;if(_>=T){v.splice(b,1);continue}let G=y.resolveNode(y.srcId),oe=y.resolveNode(y.dstId);if(!G||!oe){v.splice(b,1);continue}let re=Math.min(1,_/y.travelMs),Ee=1-Math.pow(1-re,3),ve=_<=y.travelMs?0:Math.min(1,(_-y.travelMs)/y.lingerMs),ge=Math.min(1,re/.22),ze=Math.pow(1-ve,1.85),pe=y.intensity*ge*ze,Re=_<=y.travelMs*.35?.04:Math.min(1,Math.pow((_-y.travelMs*.35)/(y.lingerMs*.72),.78));E.push({p0:G,p1:oe,head:Ee,decay:pe,refract:Re,seed:y.seed}),!y.cascaded&&re>=.94&&(y.cascaded=!0,y.hop<y.maxHops&&typeof y.nextHopPicker=="function"&&(y.nextHopPicker(y.dstId,y.srcId,y.hop+1)||[]).slice(0,y.hop===0?2:1).forEach((B,U)=>{C({srcId:y.dstId,dstId:B,resolveNode:y.resolveNode,intensity:y.intensity*(.72-U*.14),hop:y.hop+1,maxHops:y.maxHops,nextHopPicker:y.nextHopPicker,delayMs:25+U*70,travelMs:155+Math.round(Math.random()*45),lingerMs:860+Math.round(Math.random()*240)})}))}if(w>.006&&x.length>0&&k&&E.length<8){let b=.78+.22*Math.sin(u*.0028);for(let y=0;y<x.length&&E.length<8;y++){let _=x[y],T=k(_.srcId),G=k(_.dstId);!T||!G||E.push({p0:T,p1:G,head:1,decay:w*.22*b,refract:.42+.12*Math.sin(u*.002+y),seed:_.seed})}}if(!(v.length>0||w>.006)){p=0,t.clear();return}let N=!!(document.body?.hasAttribute("data-ds-dark-theme")||document.documentElement?.getAttribute("data-theme")==="dark");t.draw(E,u*.001,N,l),p=requestAnimationFrame(P)};return{backendType:t.type,resize:g,spawnCascade:I,setHoverEdges:d,pulseFromNode:R,clear:z,dispose(){z(),t.dispose()}}}var e=require("react/jsx-runtime"),oo=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];function io(n){return n==="core"?"var(--memory-scene-core-accent)":n==="skill"?"var(--memory-scene-skill-accent)":"var(--memory-scene-external-accent)"}function lo(n,t=!1){return t?"var(--memory-scene-aggregate-fill)":n==="core"?"var(--memory-scene-core-fill)":n==="skill"?"var(--memory-scene-skill-fill)":"var(--memory-scene-external-fill)"}function ga(n=0){let t=Math.max(0,Number(n)||0);return t>=1e4?`${(t/1e3).toFixed(0)}k`:t>=1e3?`${(t/1e3).toFixed(1)}k`:String(t)}function so({graph:n,layout:t,highlightedPaths:l=[],selectedNodeId:p="",matchingNodeIds:m=new Set,bloomKey:c="root",onSelectNode:v,onOpenFile:x,onBackgroundClick:w,graphControlsRef:D}){let[k,g]=(0,h.useState)(1),[f,C]=(0,h.useState)({x:0,y:0}),[I,R]=(0,h.useState)(null),d=(0,h.useRef)(null),z=(0,h.useRef)(null),P=(0,h.useRef)(null),u=(0,h.useRef)(null),A=(0,h.useRef)(null),E=(0,h.useRef)(null),q=(0,h.useRef)(new Map),N=(0,h.useRef)(new Map),b=(0,h.useRef)(new Map),y=(0,h.useRef)(null),_=(0,h.useRef)({edges:[],layout:null,highlightSet:new Set,adjacency:new Map}),T=(0,h.useMemo)(()=>new Set(l||[]),[l]),G=n?.edges||[],oe=(0,h.useMemo)(()=>{let r=new Map;for(let L of G)r.has(L.source)||r.set(L.source,[]),r.has(L.target)||r.set(L.target,[]),r.get(L.source).push(L.target),r.get(L.target).push(L.source);return r},[G]),re=(0,h.useMemo)(()=>r=>{let L=P.current,B=u.current,U=_.current.layout;if(!L||!B||!U?.nodeMap)return null;let V=U.nodeMap.get(r),Q=b.current.get(r)||V;if(!Q)return null;let Z=L.getScreenCTM(),ae=B.getBoundingClientRect();return!Z||!ae.width||!ae.height?null:{x:Q.x*Z.a+Z.e-ae.left,y:Q.y*Z.d+Z.f-ae.top,k:Z.a,r:((V?.r||6)+1)*Z.a}},[]);(0,h.useEffect)(()=>{E.current=I},[I]),(0,h.useEffect)(()=>{_.current={edges:G,layout:t,highlightSet:T,adjacency:oe}},[G,t,T,oe]),(0,h.useEffect)(()=>{let r=A.current;if(!r)return;if(!I){r.setHoverEdges("",[],re,!1);return}let L=oe.get(I)||[],B=t.nodeMap.get(I);r.setHoverEdges(I,L,re,B?.tier==="core")},[I,oe,t,re]),(0,h.useEffect)(()=>{let r=typeof window<"u"&&window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches,L=[...t.nodeMap.values()];if(L.length===0)return;if(r){b.current.clear(),L.forEach(le=>b.current.set(le.id,{x:le.x,y:le.y})),y.current=null;return}let B=t.bounds.x+t.bounds.w/2,U=t.bounds.y+t.bounds.h/2,V=y.current||{x:B,y:U};y.current=null;let Q=Math.max(120,Math.hypot(t.bounds.w,t.bounds.h)*.5),Z=performance.now(),ae=L.map(le=>{let Te=le.tier==="core"?.14:.36,be=le.x+(V.x-le.x)*Te,ye=le.y+(V.y-le.y)*Te,ie=le.tier==="core"?0:Math.min(1,Math.hypot(le.x-V.x,le.y-V.y)/Q);return{id:le.id,tx:le.x,ty:le.y,x:be,y:ye,vx:0,vy:0,scale:le.tier==="core"?.88:.72,vScale:0,delayMs:Math.round(ie*135)}}),ce=new Map(ae.map(le=>[le.id,le])),Fe=185,de=23,Ie=0,We=Z,Ge=le=>{let Te=Math.min(.032,Math.max(.004,(le-We)/1e3));We=le;let be=!1;for(let ie=0;ie<ae.length;ie++){let X=ae[ie],$=q.current.get(X.id);if(le-Z<X.delayMs){be=!0,b.current.set(X.id,{x:X.x,y:X.y}),$&&$.setAttribute("transform",`translate(${X.x.toFixed(2)}, ${X.y.toFixed(2)}) scale(${X.scale.toFixed(3)})`);continue}let ee=(X.tx-X.x)*Fe-X.vx*de,ne=(X.ty-X.y)*Fe-X.vy*de,De=(1-X.scale)*(Fe*1.1)-X.vScale*(de*.95);X.vx+=ee*Te,X.vy+=ne*Te,X.x+=X.vx*Te,X.y+=X.vy*Te,X.vScale+=De*Te,X.scale+=X.vScale*Te;let Se=Math.abs(X.tx-X.x)<.2&&Math.abs(X.ty-X.y)<.2&&Math.abs(X.vx)<.5&&Math.abs(X.vy)<.5&&Math.abs(1-X.scale)<.004;Se?(X.x=X.tx,X.y=X.ty,X.scale=1):be=!0,b.current.set(X.id,{x:X.x,y:X.y}),$&&$.setAttribute("transform",Se?`translate(${X.tx.toFixed(1)}, ${X.ty.toFixed(1)})`:`translate(${X.x.toFixed(2)}, ${X.y.toFixed(2)}) scale(${X.scale.toFixed(3)})`)}let ye=_.current.edges||[];for(let ie=0;ie<ye.length;ie++){let X=N.current.get(ie);if(!X)continue;let $=ce.get(ye[ie].source),ee=ce.get(ye[ie].target);$&&ee&&(X.setAttribute("x1",$.x.toFixed(1)),X.setAttribute("y1",$.y.toFixed(1)),X.setAttribute("x2",ee.x.toFixed(1)),X.setAttribute("y2",ee.y.toFixed(1)))}be?Ie=requestAnimationFrame(Ge):Ie=0};return Ie=requestAnimationFrame(Ge),()=>{Ie&&cancelAnimationFrame(Ie)}},[c,t]),(0,h.useEffect)(()=>{let r=u.current,L=z.current;if(!r||!L)return;let B=fa(r);A.current=B;let U=()=>{let de=L.getBoundingClientRect();de.width>0&&de.height>0&&B.resize(de.width,de.height)};U();let V=null;typeof ResizeObserver<"u"&&(V=new ResizeObserver(U),V.observe(L));let Q=typeof window<"u"&&window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches,Z=0,ae="",ce=()=>{if(Q||document.visibilityState==="hidden"||d.current)return;let{edges:de,layout:Ie,highlightSet:We,adjacency:Ge}=_.current;if(!de||de.length===0||!Ie?.nodeMap)return;let le=de.filter(ee=>Ie.nodeMap.has(ee.source)&&Ie.nodeMap.has(ee.target));if(le.length===0)return;let Te=le.filter(ee=>{let ne=Ie.nodeMap.get(ee.source),De=Ie.nodeMap.get(ee.target);return ne?.tier==="core"||De?.tier==="core"||We.has(ne?.path)||We.has(De?.path)}),be=Te.length>0&&Math.random()<.65?Te:le,ye=be[Math.floor(Math.random()*be.length)];be.length>1&&`${ye.source}->${ye.target}`===ae&&(ye=be[(be.indexOf(ye)+1)%be.length]),ae=`${ye.source}->${ye.target}`;let ie=Math.random()<.48,X=ie?ye.target:ye.source,$=ie?ye.source:ye.target;B.spawnCascade({srcId:X,dstId:$,resolveNode:re,maxHops:le.length>=6?2:1,intensity:E.current?.56:.88,nextHopPicker:(ee,ne)=>{let De=(Ge.get(ee)||[]).filter(Le=>Le!==ne&&Ie.nodeMap.has(Le));if(De.length<=1)return De;let Se=[...De];for(let Le=Se.length-1;Le>0;Le--){let ke=Math.floor(Math.random()*(Le+1));[Se[Le],Se[ke]]=[Se[ke],Se[Le]]}return Se.slice(0,2)}})},Fe=de=>{Z=window.setTimeout(()=>{ce(),Math.random()<.25&&(_.current.edges?.length||0)>=8&&window.setTimeout(()=>ce(),360),Fe(2100+Math.round(Math.random()*1400))},de)};return Q||Fe(480),()=>{window.clearTimeout(Z),V?.disconnect(),B.dispose(),A.current=null}},[re]),(0,h.useEffect)(()=>{A.current?.clear?.()},[c]);let Ee=(0,h.useMemo)(()=>{let r=I||p;if(!r)return null;let L=new Set([r]);for(let B of G)B.source===r&&L.add(B.target),B.target===r&&L.add(B.source);return L},[I,p,G]),ve=I?t.nodeMap.get(I):null,ge=(0,h.useMemo)(()=>{let r=t.bounds,L=r.w/k,B=r.h/k,U=r.x+r.w/2-f.x,V=r.y+r.h/2-f.y;return`${U-L/2} ${V-B/2} ${L} ${B}`},[t.bounds,k,f]);(0,h.useEffect)(()=>{g(1),C({x:0,y:0})},[t]),(0,h.useEffect)(()=>{let r=z.current;if(!r)return;let L=B=>{B.preventDefault(),B.stopPropagation();let U=la(B.deltaY,B.deltaMode,r.clientHeight);g(V=>Math.max(.45,Math.min(2.6,Number((V*U).toFixed(3)))))};return r.addEventListener("wheel",L,{capture:!0,passive:!1}),()=>r.removeEventListener("wheel",L,!0)},[]),(0,h.useEffect)(()=>{let r=p?t.nodeMap.get(p):null;r&&C({x:t.bounds.x+t.bounds.w/2-r.x,y:t.bounds.y+t.bounds.h/2-r.y})},[p,t]),(0,h.useEffect)(()=>{if(D)return D.current={fit:()=>{g(1),C({x:0,y:0})},zoomIn:()=>g(r=>Math.min(2.6,+(r*1.2).toFixed(2))),zoomOut:()=>g(r=>Math.max(.45,+(r/1.2).toFixed(2))),reset:()=>{g(1),C({x:0,y:0})}},()=>{D.current=null}},[D]);let ze=(0,h.useMemo)(()=>t.boxes.filter(r=>!r.isCoreGroup),[t.boxes]),pe=(0,h.useMemo)(()=>t.boxes.filter(r=>r.isCoreGroup),[t.boxes]),Re=(0,h.useMemo)(()=>{let r=L=>{if(!L.length)return 0;let B=[...L].sort((U,V)=>U-V);return B[Math.floor(B.length/2)]};return["core","skill","external"].flatMap(L=>{let B=t.boxes.filter(Q=>Q.tier===L);if(B.length===0)return[];let U=B.map(Q=>L!=="core"?Math.hypot((Q.minX+Q.maxX)/2,(Q.minY+Q.maxY)/2):Math.max(Math.hypot(Q.minX,Q.minY),Math.hypot(Q.minX,Q.maxY),Math.hypot(Q.maxX,Q.minY),Math.hypot(Q.maxX,Q.maxY))+28),V=r(U);return V>24?[{tier:L,radius:V}]:[]})},[t.boxes]);return(0,e.jsxs)("div",{ref:z,className:"plm-graph-wrap memory-graph-renderer",children:[(0,e.jsxs)("div",{className:"plm-graph-stage",children:[(0,e.jsx)("svg",{ref:P,className:"plm-graph-svg",viewBox:ge,preserveAspectRatio:"xMidYMid meet",onPointerDown:r=>{if(r.target.closest("g[data-node]"))return;let L=r.currentTarget.getScreenCTM()?.a||1;d.current={x:r.clientX,y:r.clientY,panX:f.x,panY:f.y,scale:L,moved:!1},r.currentTarget.setPointerCapture(r.pointerId)},onPointerMove:r=>{if(!d.current)return;let L=r.clientX-d.current.x,B=r.clientY-d.current.y;!d.current.moved&&Math.hypot(L,B)>5&&(d.current.moved=!0),d.current.moved&&C({x:d.current.panX+L/d.current.scale,y:d.current.panY+B/d.current.scale})},onPointerUp:r=>{let L=d.current?.moved;d.current=null,!L&&!r.target.closest("g[data-node]")&&w?.()},onPointerLeave:()=>{d.current=null},onPointerCancel:()=>{d.current=null},children:(0,e.jsxs)("g",{children:[[...ze,...pe].map((r,L)=>(0,e.jsxs)("g",{className:"plm-graph-region-group",style:{animationDelay:`${Math.min(L*28,120)}ms`},children:[(0,e.jsx)("rect",{className:"memory-graph-region",x:r.minX,y:r.minY,width:Math.max(24,r.maxX-r.minX),height:Math.max(24,r.maxY-r.minY),rx:"2",fill:"none",stroke:(r.isCoreGroup,"var(--memory-scene-boundary)"),strokeWidth:"1"}),(0,e.jsx)("text",{x:r.minX+6,y:r.minY-8,fill:"var(--memory-scene-fg-dim)",fontSize:"11.5",fontWeight:"700",letterSpacing:"0.06em",children:r.name})]},`plate-${r.name}`)),(0,e.jsx)("g",{className:"plm-graph-edges-layer",children:G.map((r,L)=>{let B=t.nodeMap.get(r.source),U=t.nodeMap.get(r.target);if(!B||!U)return null;let V=I||p,Q=!!(V&&(r.source===V||r.target===V)),Z=!!(V&&!Q);return(0,e.jsx)("line",{ref:ae=>{ae?N.current.set(L,ae):N.current.delete(L)},x1:B.x.toFixed(1),y1:B.y.toFixed(1),x2:U.x.toFixed(1),y2:U.y.toFixed(1),stroke:Q?"var(--memory-scene-accent)":"var(--memory-scene-fg-dim)",strokeWidth:Q?1.2:.85,strokeOpacity:Z?.05:Q?.45:.2,strokeLinecap:"round",pointerEvents:"none",style:{transition:"stroke 260ms cubic-bezier(0.22, 1, 0.36, 1), stroke-opacity 260ms cubic-bezier(0.22, 1, 0.36, 1), stroke-width 260ms cubic-bezier(0.22, 1, 0.36, 1)"}},L)})}),[...t.nodeMap.values()].map(r=>{let L=I===r.id,B=T.has(r.path),U=p===r.id,V=m.has(r.id),Q=Ee&&!Ee.has(r.id)&&!V&&!B,Z=String(r.label||r.path||"\u672A\u547D\u540D"),ae=r.kind==="aggregate",ce=Z.length>10?`${Z.slice(0,9)}\u2026`:Z,Fe=()=>{ae?y.current={x:r.x,y:r.y}:A.current?.pulseFromNode?.({nodeId:r.id,neighborIds:oe.get(r.id)||[],resolveNode:re,isCore:r.tier==="core"}),v?.(r.id)};return(0,e.jsxs)("g",{ref:de=>{de?q.current.set(r.id,de):q.current.delete(r.id)},"data-node":r.id,"data-selection-state":U?"selected":L?"hover":"idle",transform:`translate(${r.x.toFixed(1)}, ${r.y.toFixed(1)})`,role:"button",tabIndex:0,"aria-label":ae?`${Z}\uFF0C\u5305\u542B ${r.aggregateCount} \u6761\u8BB0\u5FC6`:`${Z}\uFF0C${r.path||""}`,"aria-pressed":U,style:{cursor:"pointer",opacity:Q?.22:1,transition:"opacity 260ms cubic-bezier(0.22, 1, 0.36, 1)"},onMouseEnter:()=>R(r.id),onMouseLeave:()=>R(null),onFocus:()=>R(r.id),onBlur:()=>R(null),onKeyDown:de=>{(de.key==="Enter"||de.key===" ")&&(de.preventDefault(),Fe())},onClick:Fe,onDoubleClick:de=>{de.stopPropagation(),!ae&&r.path&&x?.(r.path)},children:[(0,e.jsx)("title",{children:ae?`${Z} \xB7 ${r.aggregateCount} \u6761\u8BB0\u5FC6\uFF08\u70B9\u51FB\u5C55\u5F00\uFF09`:`${Z} \xB7 ${r.path||""}\uFF08\u53CC\u51FB\u6253\u5F00\uFF09`}),(0,e.jsx)("circle",{r:Math.max(r.r+6,16),fill:"transparent",pointerEvents:"all"}),B&&(0,e.jsx)("circle",{r:r.r+4,fill:"none",stroke:"var(--memory-scene-accent)",strokeWidth:"1.5",className:"plm-node-ping-ring"}),(L||U)&&(0,e.jsx)("circle",{r:r.r+4,fill:"none",stroke:io(r.tier),strokeWidth:"1.2",opacity:"0.72"}),(0,e.jsx)("circle",{r:r.r,fill:lo(r.tier,ae),stroke:U||V?"var(--memory-scene-accent)":"var(--memory-scene-ring)",strokeWidth:U||V?2:1,strokeDasharray:ae?"3 2":void 0,style:{transition:"stroke 220ms ease, stroke-width 220ms ease"}}),ae&&(0,e.jsx)("text",{y:"3.5",textAnchor:"middle",fill:"var(--memory-scene-fg)",fontSize:"8.5",fontWeight:"700",fontFamily:"var(--plm-mono)",pointerEvents:"none",children:ga(r.aggregateCount)}),(0,e.jsx)("text",{y:r.r+12,textAnchor:"middle",fill:L||B||U||V?"var(--memory-scene-fg)":"var(--memory-scene-fg-muted)",fontWeight:L||B||U?"600":"400",fontSize:"9",pointerEvents:"none",children:ce})]},r.id)})]},c)}),(0,e.jsx)("canvas",{ref:u,className:"plm-prismatic-canvas","aria-hidden":"true"})]}),ve&&(0,e.jsxs)("div",{className:"plm-hover-card","data-visualization":"hover-readout",children:[(0,e.jsx)("div",{className:"plm-hover-card-path",children:ve.path||ve.group}),(0,e.jsx)("div",{className:"plm-hover-card-title",children:ve.label||ve.path||"\u8BB0\u5FC6\u533A\u57DF"}),ve.description&&(0,e.jsx)("div",{style:{color:"var(--plm-topo-ink-2)",fontSize:11,marginBottom:3},children:ve.description}),(0,e.jsx)("div",{className:"plm-hover-card-meta",children:ve.kind==="aggregate"?`${ga(ve.aggregateCount)} \u7BC7\u8BB0\u5FC6 \xB7 \u70B9\u51FB\u4E0B\u94BB`:`${ve.tier==="core"?"\u6838\u5FC3\u8BB0\u5FC6":ve.tier==="skill"?"\u6280\u80FD":"\u5916\u90E8\u8BB0\u5FC6"} \xB7 ${ve.bodyChars??ve.chars} \u5B57${ve.limit?` / ${ve.limit}`:""} \xB7 \u53CC\u51FB\u6253\u5F00`})]}),(0,e.jsxs)("div",{className:"plm-letta-legend","aria-label":"\u56FE\u8C31\u56FE\u4F8B",children:[(0,e.jsxs)("div",{className:"plm-letta-legend-col",children:[(0,e.jsx)("div",{className:"plm-letta-legend-head",children:"\u8282\u70B9"}),(0,e.jsxs)("div",{className:"plm-letta-legend-row",children:[(0,e.jsx)("span",{className:"plm-letta-dot-slot",children:(0,e.jsx)("i",{className:"plm-letta-dot",style:{width:10,height:10,background:"var(--memory-scene-core-fill)"}})}),(0,e.jsx)("span",{children:"\u6838\u5FC3"})]}),(0,e.jsxs)("div",{className:"plm-letta-legend-row",children:[(0,e.jsx)("span",{className:"plm-letta-dot-slot",children:(0,e.jsx)("i",{className:"plm-letta-dot",style:{width:10,height:10,background:"var(--memory-scene-external-fill)"}})}),(0,e.jsx)("span",{children:"\u5916\u90E8"})]}),(0,e.jsxs)("div",{className:"plm-letta-legend-row",children:[(0,e.jsx)("span",{className:"plm-letta-dot-slot",children:(0,e.jsx)("i",{className:"plm-letta-dot",style:{width:10,height:10,background:"var(--memory-scene-skill-fill)"}})}),(0,e.jsx)("span",{children:"\u6280\u80FD"})]})]}),(0,e.jsxs)("div",{className:"plm-letta-legend-col",children:[(0,e.jsx)("div",{className:"plm-letta-legend-head",children:"\u6587\u4EF6\u957F\u5EA6"}),(0,e.jsxs)("div",{className:"plm-letta-legend-row",children:[(0,e.jsx)("span",{className:"plm-letta-dot-slot",children:(0,e.jsx)("i",{className:"plm-letta-dot",style:{width:18,height:18,background:"var(--memory-scene-external-fill)"}})}),(0,e.jsx)("span",{children:"10k"})]}),(0,e.jsxs)("div",{className:"plm-letta-legend-row",children:[(0,e.jsx)("span",{className:"plm-letta-dot-slot",children:(0,e.jsx)("i",{className:"plm-letta-dot",style:{width:14,height:14,background:"var(--memory-scene-external-fill)"}})}),(0,e.jsx)("span",{children:"5k"})]}),(0,e.jsxs)("div",{className:"plm-letta-legend-row",children:[(0,e.jsx)("span",{className:"plm-letta-dot-slot",children:(0,e.jsx)("i",{className:"plm-letta-dot",style:{width:10,height:10,background:"var(--memory-scene-external-fill)"}})}),(0,e.jsx)("span",{children:"0k"})]})]}),(0,e.jsxs)("div",{className:"plm-letta-legend-col",children:[(0,e.jsx)("div",{className:"plm-letta-legend-head",children:"\u5730\u56FE"}),(0,e.jsxs)("div",{className:"plm-letta-legend-row",children:[(0,e.jsx)("span",{className:"plm-letta-line-sample"}),(0,e.jsx)("span",{children:"\u5F15\u7528"})]}),(0,e.jsxs)("div",{className:"plm-letta-legend-row",children:[(0,e.jsx)("span",{className:"plm-letta-box-sample"}),(0,e.jsx)("span",{children:"\u5206\u7EC4"})]})]})]}),(0,e.jsxs)("div",{className:"plm-letta-zoom",role:"group","aria-label":"\u56FE\u8C31\u7F29\u653E",children:[(0,e.jsx)("button",{type:"button",title:"\u653E\u5927",onClick:()=>D?.current?.zoomIn?.(),children:"+"}),(0,e.jsx)("button",{type:"button",title:"\u7F29\u5C0F",onClick:()=>D?.current?.zoomOut?.(),children:"\u2212"}),(0,e.jsx)("button",{type:"button",className:"is-small-txt",title:"\u9002\u914D\u753B\u5E03",onClick:()=>D?.current?.fit?.(),children:"FIT"})]})]})}function ro({bodyId:n,graph:t,files:l,highlightedPaths:p,externalFocusPath:m="",loadError:c,loading:v,onRetry:x,onOpenFile:w}){let[D,k]=(0,h.useState)(""),[g,f]=(0,h.useState)("all"),[C,I]=(0,h.useState)([]),[R,d]=(0,h.useState)(""),[z,P]=(0,h.useState)({}),u=(0,h.useRef)(null),A=(0,h.useMemo)(()=>[...new Set((t?.nodes||[]).map(L=>L.group||"OTHER"))].sort((L,B)=>{let U=st.indexOf(L),V=st.indexOf(B);return U>=0&&V>=0?U-V:U>=0?-1:V>=0?1:L.localeCompare(B)}),[t]),E=(0,h.useMemo)(()=>{let r=(t?.nodes||[]).filter(U=>g==="all"||(U.group||"OTHER")===g),L=new Set(r.map(U=>U.id)),B=(t?.edges||[]).filter(U=>L.has(U.source)&&L.has(U.target));return{nodes:r,edges:B}},[t,g]),q=(0,h.useMemo)(()=>ma(E),[E]),N=(0,h.useMemo)(()=>ca(E,q,C),[E,q,C]),b=(0,h.useMemo)(()=>N.nodes.filter(L=>L.kind==="aggregate"&&Array.isArray(L.memberItems)&&L.memberItems.length>0).map(L=>`${L.id}:${L.clusterHash||""}`).join("|"),[N.nodes]);(0,h.useEffect)(()=>{if(!n||!b)return;let r=N.nodes.filter(B=>B.kind==="aggregate"&&Array.isArray(B.memberItems)&&B.memberItems.length>0).filter(B=>!z[B.clusterHash||B.id]).map(B=>({id:B.id,hash:B.clusterHash||B.id,group:B.group,items:B.memberItems}));if(r.length===0)return;let L=!0;return F("memory:summarizeClusters",{bodyId:n,clusters:r}).then(B=>{!L||!B?.summaries||P(U=>{let V={...U};for(let Q of r){let Z=B.summaries[Q.id];Z?.label&&(V[Q.hash]=Z)}return V})}).catch(()=>{}),()=>{L=!1}},[n,b]);let y=(0,h.useMemo)(()=>({...N,nodes:N.nodes.map(r=>{if(r.kind!=="aggregate")return r;let L=z[r.clusterHash||r.id];return L?{...r,label:L.label||r.label,description:L.summary||r.description}:r})}),[N,z]),_=(0,h.useMemo)(()=>new Map(l.map(r=>[r.path,r])),[l]),T=(0,h.useMemo)(()=>ia(y.nodes,_),[y,_]),G=(0,h.useMemo)(()=>m?[...new Set([...p||[],m])]:p,[p,m]),oe=D.trim().toLocaleLowerCase(),re=(0,h.useMemo)(()=>oe?E.nodes.filter(r=>[r.label,r.path,r.description].some(L=>String(L||"").toLocaleLowerCase().includes(oe))):[],[oe,E]),Ee=(0,h.useMemo)(()=>new Set(re.map(r=>r.id)),[re]),ve=E.nodes.find(r=>r.id===R)||null;(0,h.useEffect)(()=>{let r=y.expandedPath;(r.length!==C.length||r.some((L,B)=>L!==C[B]))&&I(r)},[C,y]),(0,h.useEffect)(()=>{R&&!E.nodes.some(r=>r.id===R)&&d("")},[R,E]);let ge=r=>{r&&(I(q.pathByNodeId.get(r.id)?.slice(0,-1)||[]),d(r.id))},ze=r=>{if(q.aggregateIds.has(r)){I([...y.expandedPath,r]),d("");return}d(r)},pe=r=>{k(r);let L=r.trim().toLocaleLowerCase();if(!L){d(""),I([]);return}let B=E.nodes.find(U=>[U.label,U.path,U.description].some(V=>String(V||"").toLocaleLowerCase().includes(L)));B?ge(B):(d(""),I([]))},Re=r=>{I(y.expandedPath.slice(0,r)),d("")};return(0,e.jsx)("div",{className:"plm-pane memory-graph-pane","data-visualization":"graph-console",children:(0,e.jsxs)("div",{className:"memory-graph-surface","data-visualization":"view-stage",children:[(0,e.jsx)("div",{className:"plm-canvas-float-top",children:(0,e.jsxs)("div",{className:"plm-canvas-float-group",children:[(0,e.jsx)("input",{type:"search",className:"plm-float-input",value:D,onChange:r=>pe(r.target.value),placeholder:"\u641C\u7D22\u8BB0\u5FC6\u8282\u70B9\u2026","aria-label":"\u641C\u7D22\u8BB0\u5FC6\u8282\u70B9"}),(0,e.jsxs)("select",{className:"plm-float-select",value:g,onChange:r=>{f(r.target.value),I([]),d("")},"aria-label":"\u6309\u5206\u7C7B\u7B5B\u9009\u56FE\u8C31",children:[(0,e.jsx)("option",{value:"all",children:"\u5168\u90E8\u5206\u7C7B"}),A.map(r=>(0,e.jsx)("option",{value:r,children:r},r))]}),ve&&(0,e.jsxs)("button",{type:"button",className:"plm-btn plm-btn-sm",style:{height:28,background:"color-mix(in srgb, var(--memory-scene-canvas) 92%, transparent)"},onClick:()=>w(ve.path),children:["\u6253\u5F00 ",ve.label||ve.path]})]})}),y.breadcrumbs.length>1&&(0,e.jsx)("nav",{className:"plm-float-crumb-bar","aria-label":"\u56FE\u8C31\u5C42\u7EA7",children:y.breadcrumbs.map((r,L)=>(0,e.jsxs)(h.default.Fragment,{children:[L>0&&(0,e.jsx)("span",{"aria-hidden":"true",children:"/"}),(0,e.jsx)("button",{type:"button",className:L===y.breadcrumbs.length-1?"is-current":"",onClick:()=>Re(L),children:r.label})]},r.id||"overview"))}),E.nodes.length===0?(0,e.jsxs)("div",{className:"memory-graph-empty",role:c?"alert":"status",children:[(0,e.jsx)("strong",{children:v?"\u6B63\u5728\u52A0\u8F7D\u8BB0\u5FC6\u56FE\u8C31":c?"\u56FE\u8C31\u52A0\u8F7D\u5931\u8D25":"\u8FD8\u6CA1\u6709\u53EF\u5C55\u793A\u7684\u8BB0\u5FC6"}),(0,e.jsx)("span",{children:v?"\u6B63\u5728\u6574\u7406\u8282\u70B9\u4E0E\u6700\u8FD1\u66F4\u6539\u2026":c||"\u6DFB\u52A0\u6216\u5BFC\u5165\u8BB0\u5FC6\u540E\uFF0C\u5206\u7C7B\u56FE\u8C31\u4F1A\u663E\u793A\u5728\u8FD9\u91CC\u3002"}),!v&&c&&(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:x,children:"\u91CD\u8BD5"})]}):(0,e.jsx)(so,{graph:y,layout:T,highlightedPaths:G,matchingNodeIds:Ee,selectedNodeId:R,bloomKey:`${g}:${y.expandedPath.join("/")||"root"}`,onSelectNode:ze,onOpenFile:w,onBackgroundClick:()=>{y.expandedPath.length>0?Re(y.expandedPath.length-1):R&&d("")},graphControlsRef:u})]})})}function rt(n=""){let t=String(n||"").replace(/\\/g,"/").split("/"),l=[];for(let p of t)!p||p==="."||(p===".."?l.length>0&&l.pop():l.push(p));return l.join("/")}function Nt(n="",t="",l=null){let p=String(n||"").trim(),m=p.indexOf("#"),c=(m>=0?p.slice(0,m):p).trim(),v=m>=0?p.slice(m+1):"";if(!c)return{resolved:"",exists:!1,tier:"external",anchor:v};let x=rt(t),w=x.includes("/")?x.slice(0,x.lastIndexOf("/")):"",D=c.startsWith("/")?rt(c.slice(1)):rt(w?`${w}/${c}`:c),k=rt(c.replace(/^\.?\//,"")),g=[D];if(D.endsWith(".md")||g.push(`${D}.md`),k&&k!==D&&(g.push(k),k.endsWith(".md")||g.push(`${k}.md`)),l&&l.size>0)for(let f of g){let C=l.get(f);if(C)return{resolved:C.path,exists:!0,tier:C.tier||"external",anchor:v}}return{resolved:D||k,exists:!1,tier:"external",anchor:v}}function po(n=""){let t=String(n||"").match(/@@\s+-\d+(?:,\d+)?\s+\+(\d+)(?:,\d+)?\s+@@/);if(!t)return String(n||"").trim();let l=Number(t[1]||1);return l<=1?"File start":`${l-1} unmodified lines`}function mo(n,t,l,p){let m=String(n??""),c=/(\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)|\[\[([^\]]+)\]\]|\*\*[^*]+\*\*)/g,v=[],x=0,w,D=0;for(;(w=c.exec(m))!==null;){w.index>x&&v.push(m.slice(x,w.index));let k=w[0];if(k.startsWith("**"))v.push((0,e.jsx)("span",{className:"plm-diff-bold",children:k},D++));else if(w[4]){let[g]=w[4].split("|"),f=Nt(g,t,l),C=`plm-diff-link ${f.exists?f.tier==="core"?"is-core":"":"is-missing"}`;v.push((0,e.jsx)("button",{type:"button",className:C,title:f.exists?`\u8DF3\u8F6C\u5230 ${f.resolved}`:`\u672A\u627E\u5230\u8BB0\u5FC6\u6587\u4EF6\uFF1A${f.resolved}`,onClick:I=>{I.stopPropagation(),f.resolved&&p?.(f.resolved)},children:k},D++))}else{let g=w[3];if(/^(https?:|mailto:)/i.test(g))v.push(k);else{let f=Nt(g,t,l),C=`plm-diff-link ${f.exists?f.tier==="core"?"is-core":"":"is-missing"}`;v.push((0,e.jsx)("button",{type:"button",className:C,title:f.exists?`\u8DF3\u8F6C\u5230 ${f.resolved}`:`\u672A\u627E\u5230\u8BB0\u5FC6\u6587\u4EF6\uFF1A${f.resolved}`,onClick:I=>{I.stopPropagation(),f.resolved&&p?.(f.resolved)},children:k},D++))}}x=w.index+k.length}return x===0?m:(x<m.length&&v.push(m.slice(x)),v)}function co(n={}){let t=String(n.message||"").toLowerCase();return t.startsWith("dream")||t.includes("reflection")||t.includes("\u68A6\u5883")?{key:"dream",label:"Dreaming",cls:"is-dream"}:t.startsWith("scribe")||t.includes("\u6F5C\u610F\u8BC6")||t.includes("\u5FAE\u6C89\u6DC0")?{key:"scribe",label:"Scribe",cls:"is-scribe"}:t.startsWith("import")||t.includes("\u5BFC\u5165")||t.includes("\u5F52\u5E76")?{key:"import",label:"Import",cls:"is-import"}:t.startsWith("rollback")||t.includes("\u6062\u590D")||t.includes("\u56DE\u6EDA")?{key:"rollback",label:"Rollback",cls:"is-rollback"}:{key:"manual",label:"Manual",cls:""}}function uo({files:n=[],fileMetaMap:t=null,expandedFiles:l,toggleFileExpand:p,onOpenFile:m,onRollbackFile:c,rollbackHash:v,rollingBack:x,setRollingBack:w,onQuickFeedback:D}){let[k,g]=(0,h.useState)(""),[f,C]=(0,h.useState)(""),[I,R]=(0,h.useState)(!1);return(n||[]).map(d=>{let z=l.has(d.path),P=k===d.path;return(0,e.jsxs)("div",{className:"plm-diff-item",children:[(0,e.jsxs)("div",{className:"plm-diff-item-head",onClick:()=>p(d.path),children:[(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:7,minWidth:0,flex:1},children:[(0,e.jsx)("span",{style:{fontSize:10,color:"var(--plm-topo-ink-3)",width:10,flexShrink:0},children:z?"\u25BE":"\u25B8"}),(0,e.jsx)("span",{className:"plm-diff-path",title:d.path,children:d.path})]}),(0,e.jsxs)("div",{className:"plm-diff-head-actions",children:[(0,e.jsxs)("span",{style:{display:"inline-flex",gap:5,marginRight:4,fontSize:11,fontFamily:"var(--plm-mono)",fontVariantNumeric:"tabular-nums"},children:[d.additions>0&&(0,e.jsxs)("span",{style:{color:"var(--plm-topo-ok)"},children:["+",d.additions]}),d.deletions>0&&(0,e.jsxs)("span",{style:{color:"var(--plm-topo-alert)"},children:["\u2212",d.deletions]})]}),m&&(0,e.jsx)("button",{type:"button",className:"plm-diff-act-btn",title:"\u6253\u5F00\u5E76\u7F16\u8F91\u6B64\u6587\u4EF6","aria-label":"\u7F16\u8F91\u6587\u4EF6",onClick:u=>{u.stopPropagation(),m(d.path)},children:(0,e.jsxs)("svg",{width:"13",height:"13",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,e.jsx)("path",{d:"M12 20h9"}),(0,e.jsx)("path",{d:"M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"})]})}),d.status!=="deleted"&&c&&v&&(0,e.jsx)("button",{type:"button",className:"plm-diff-act-btn",title:x===d.path?"\u6B63\u5728\u6062\u590D\u2026":"\u56DE\u6EDA\u6B64\u6587\u4EF6\u5230\u5F53\u524D\u7248\u672C","aria-label":"\u56DE\u6EDA\u6B64\u6587\u4EF6",disabled:x===d.path,onClick:async u=>{u.stopPropagation(),w(d.path);try{await c(d.path,v)}finally{w("")}},children:(0,e.jsxs)("svg",{width:"13",height:"13",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,e.jsx)("path",{d:"M3 7v6h6"}),(0,e.jsx)("path",{d:"M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"})]})}),D&&(0,e.jsx)("button",{type:"button",className:`plm-diff-act-btn ${P?"is-active":""}`,title:"\u9488\u5BF9\u6B64\u6539\u52A8\u8BB0\u5F55\u4E00\u6761\u77EB\u6B63\u89C4\u5219","aria-label":"\u8BB0\u5F55\u77EB\u6B63\u89C4\u5219",onClick:u=>{u.stopPropagation(),g(P?"":d.path),C("")},children:(0,e.jsx)("svg",{width:"13",height:"13",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round",children:(0,e.jsx)("path",{d:"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"})})})]})]}),P&&(0,e.jsxs)("form",{className:"plm-inline-correct",onSubmit:async u=>{if(u.preventDefault(),!!f.trim()){R(!0);try{await D(f.trim(),`\u6587\u4EF6 ${d.path}`),C(""),g("")}finally{R(!1)}}},children:[(0,e.jsx)("input",{placeholder:`\u6307\u51FA ${d.path} \u54EA\u91CC\u5199\u504F\u4E86\uFF0C\u6C89\u6DC0\u4E3A\u77EB\u6B63\u89C4\u5219\u2026`,value:f,onChange:u=>C(u.target.value),autoFocus:!0}),(0,e.jsx)("button",{type:"submit",className:"plm-btn plm-btn-primary plm-btn-sm",disabled:I||!f.trim(),children:I?"\u4FDD\u5B58\u2026":"\u8BB0\u5165\u89C4\u5219"})]}),z&&(0,e.jsx)("div",{className:"plm-diff-body",children:(d.lines||[]).slice(0,180).map((u,A)=>(0,e.jsx)("div",{className:`plm-diff-line ${u.type}`,children:u.type==="hunk"?(0,e.jsx)("span",{children:po(u.text)}):(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("span",{className:"plm-ln",children:u.newNum??u.oldNum??""}),(0,e.jsx)("span",{style:{flex:1,minWidth:0},children:mo(u.text,d.path,t,m)})]})},A))})]},d.path)})}function ha(n){return uo(n)}function fo({bodyId:n,history:t,fileMetaMap:l=null,dreams:p=[],pendingAudits:m=[],feedbackList:c=[],overLimitFiles:v=[],onRefresh:x,onOpenFile:w,onRollbackFile:D,onCommitFilesChange:k,onApproveDream:g,onRejectDream:f,onRunDream:C,onApplyAudit:I,onRejectAudit:R,onAddFeedback:d,onDeleteFeedback:z,onOpenAuditModal:P}){let u=t?.commits||[],A=(0,h.useMemo)(()=>p.filter($=>$.status==="pending_review"),[p]),[E,q]=(0,h.useState)("history"),[N,b]=(0,h.useState)(""),[y,_]=(0,h.useState)(u[0]?.hash||""),[T,G]=(0,h.useState)(null),[oe,re]=(0,h.useState)(()=>new Set),[Ee,ve]=(0,h.useState)(""),[ge,ze]=(0,h.useState)(!1),[pe,Re]=(0,h.useState)(0),[r,L]=(0,h.useState)("idle"),[B,U]=(0,h.useState)(""),[V,Q]=(0,h.useState)(()=>new Set),[Z,ae]=(0,h.useState)(""),[ce,Fe]=(0,h.useState)(""),[de,Ie]=(0,h.useState)(!1),We=(0,h.useMemo)(()=>N?u.filter($=>String($.date||$.isoDate||"").startsWith(N)):u,[u,N]);(0,h.useEffect)(()=>{let $=We.length>0?We:u;$.length>0&&(!y||!$.some(ee=>ee.hash===y))?_($[0].hash):$.length===0&&(_(""),G(null),L("idle"),E==="history"&&k?.([]))},[u,We,y,E]),(0,h.useEffect)(()=>{if(A.length>0&&(!B||!A.some($=>$.id===B))){U(A[0].id);let $=A[0]?.files?.[0]?.path;Q($?new Set([$]):new Set)}else A.length===0&&U("")},[A,B]);let Ge=A.find($=>$.id===B)||A[0]||null;(0,h.useEffect)(()=>{if(E==="pending"){let $=(Ge?.files||[]).map(ee=>ee.path);k?.($)}else if(E==="history"){let $=(T?.files||[]).map(ee=>ee.path);k?.($)}else k?.([])},[E,Ge,T]),(0,h.useEffect)(()=>{if(!y)return;let $=!0;return G(null),L("loading"),F("memory:commitDiff",{bodyId:n,hash:y}).then(ee=>{if(!$)return;G(ee),L("ready"),ze(!1);let ne=(ee?.files||[]).map(Se=>Se.path);E==="history"&&k?.(ne);let De=ne[0];re(De?new Set([De]):new Set)}).catch(()=>{$&&(G(null),L("error"),re(new Set),E==="history"&&k?.([]))}),()=>{$=!1}},[n,y,pe]);let le=$=>{re(ee=>{let ne=new Set(ee);return ne.has($)?ne.delete($):ne.add($),ne})},Te=$=>{Q(ee=>{let ne=new Set(ee);return ne.has($)?ne.delete($):ne.add($),ne})},be=()=>{let $=T?.hash||T?.shortHash;if($)try{navigator.clipboard?.writeText($),ze(!0),setTimeout(()=>ze(!1),1600)}catch{}},ye=(0,h.useMemo)(()=>{let $=t?.heatmap?.cells||[],ee=[],ne=[];for(let Se of $)Se.dow===0&&ne.length>0&&(ee.push(ne),ne=[]),ne.push(Se);ne.length>0&&ee.push(ne);let De=-1;return ee.map(Se=>{let Le=Se[0]?.month,ke=Le!==void 0&&Le!==De;return ke&&(De=Le),{cells:Se,label:ke?oo[Le]:""}})},[t]),ie=T?co(T):null,X=A.length+m.length+v.length;return(0,e.jsxs)("div",{className:"plm-deck-pane",children:[(0,e.jsxs)("div",{className:"plm-deck-tabs",children:[(0,e.jsxs)("div",{className:"plm-deck-tab-group",role:"tablist","aria-label":"\u8BB0\u5FC6\u6F14\u5316\u4E0E\u77EB\u6B63",children:[(0,e.jsx)("button",{type:"button",role:"tab","aria-selected":E==="history",className:`plm-deck-tab ${E==="history"?"is-active":""}`,onClick:()=>q("history"),children:(0,e.jsx)("span",{children:"\u6700\u8FD1\u7684\u5185\u5B58\u66F4\u6539"})}),(0,e.jsxs)("button",{type:"button",role:"tab","aria-selected":E==="pending",className:`plm-deck-tab ${E==="pending"?"is-active":""}`,onClick:()=>q("pending"),children:[(0,e.jsx)("span",{children:"\u5F85\u5BA1\u77EB\u6B63"}),X>0&&(0,e.jsx)("span",{className:"plm-deck-count is-alert",children:X})]}),(0,e.jsxs)("button",{type:"button",role:"tab","aria-selected":E==="rules",className:`plm-deck-tab ${E==="rules"?"is-active":""}`,onClick:()=>q("rules"),children:[(0,e.jsx)("span",{children:"\u77EB\u6B63\u89C4\u5219"}),c.length>0&&(0,e.jsx)("span",{className:"plm-deck-count",children:c.length})]})]}),(0,e.jsx)("button",{type:"button",className:"plm-deck-icon-btn",onClick:x,title:"\u5237\u65B0\u6F14\u5316\u8BB0\u5F55","aria-label":"\u5237\u65B0",children:(0,e.jsxs)("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,e.jsx)("path",{d:"M21 12a9 9 0 1 1-2.64-6.36"}),(0,e.jsx)("polyline",{points:"21 3 21 9 15 9"})]})})]}),(0,e.jsxs)("div",{className:"plm-deck-body",children:[E==="history"&&(0,e.jsxs)(e.Fragment,{children:[A.length>0&&(0,e.jsxs)("div",{className:"plm-pending-banner",children:[(0,e.jsxs)("span",{children:["\u68C0\u6D4B\u5230 ",(0,e.jsx)("strong",{children:A.length})," \u6761\u68A6\u5883\u5F85\u5BA1\u53D8\u66F4\u7B49\u5F85\u786E\u8BA4"]}),(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>q("pending"),children:"\u524D\u5F80\u5BA1\u6838 Diff \u2192"})]}),(0,e.jsxs)("div",{className:"plm-deck-heatmap",children:[(()=>{let Le=Math.max(380,30+ye.length*14+4),ke=116,Xe=["var(--plm-heat-0)","var(--plm-heat-1)","var(--plm-heat-2)","var(--plm-heat-3)","var(--plm-heat-4)"];return(0,e.jsxs)("svg",{className:"plm-heatmap-svg",viewBox:`0 0 ${Le} ${ke}`,role:"img","aria-label":"\u8FD1 6 \u4E2A\u6708\u8BB0\u5FC6\u6F14\u5316\u70ED\u529B\u56FE",children:[ye.map((_e,Pe)=>_e.label?(0,e.jsx)("text",{x:30+Pe*14,y:11,fontSize:"10",fill:"var(--plm-topo-ink-2)",children:_e.label},`m-${Pe}`):null),[[1,"Mon"],[3,"Wed"],[5,"Fri"]].map(([_e,Pe])=>(0,e.jsx)("text",{x:25,y:16+_e*14+9,textAnchor:"end",fontSize:"10",fill:"var(--plm-topo-ink-2)",children:Pe},Pe)),ye.map((_e,Pe)=>_e.cells.map(Oe=>{let nn=Number.isInteger(Oe.dow)?Oe.dow:0,je=N===Oe.date;return(0,e.jsx)("rect",{x:30+Pe*14,y:16+nn*14,width:11,height:11,rx:"2",fill:Xe[Math.max(0,Math.min(4,Oe.level||0))],stroke:je?"var(--plm-topo-ink)":"none",strokeWidth:je?1.4:0,className:Oe.count>0?"is-clickable":void 0,onClick:()=>{Oe.count>0&&b(He=>He===Oe.date?"":Oe.date)},children:(0,e.jsx)("title",{children:`${Oe.date}\uFF1A${Oe.count} \u6B21\u8BB0\u5FC6\u66F4\u6539`})},Oe.date)}))]})})(),(0,e.jsxs)("div",{className:"plm-heatmap-foot",children:[(0,e.jsx)("span",{children:N?(0,e.jsxs)(e.Fragment,{children:["\u5DF2\u7B5B\u9009 ",N," ",(0,e.jsx)("button",{type:"button",style:{border:0,background:"none",color:"var(--plm-topo-amber)",cursor:"pointer",padding:0,fontSize:11},onClick:()=>b(""),children:"\u6E05\u9664"})]}):`${t?.totalLast6Months??u.length} changes in the last 6 months`}),(0,e.jsxs)("span",{className:"plm-heatmap-scale",children:[(0,e.jsx)("span",{children:"Less"}),(0,e.jsx)("span",{className:"plm-heatmap-swatch",style:{background:"var(--plm-heat-0)"}}),(0,e.jsx)("span",{className:"plm-heatmap-swatch",style:{background:"var(--plm-heat-1)"}}),(0,e.jsx)("span",{className:"plm-heatmap-swatch",style:{background:"var(--plm-heat-2)"}}),(0,e.jsx)("span",{className:"plm-heatmap-swatch",style:{background:"var(--plm-heat-3)"}}),(0,e.jsx)("span",{className:"plm-heatmap-swatch",style:{background:"var(--plm-heat-4)"}}),(0,e.jsx)("span",{children:"More"})]})]})]}),(0,e.jsxs)("div",{className:"plm-history-split",children:[(0,e.jsx)("div",{className:"plm-commits",children:We.length===0?(0,e.jsx)("div",{style:{fontSize:12,color:"var(--plm-topo-ink-3)",padding:"14px 8px"},children:N?`${N} \u6682\u65E0\u63D0\u4EA4\u8BB0\u5F55`:"\u6682\u65E0\u6F14\u5316\u8BB0\u5F55"}):We.map($=>{let ee=y===$.hash;return(0,e.jsxs)("button",{type:"button",className:`plm-commit-row ${ee?"active":""}`,onClick:()=>_($.hash),children:[(0,e.jsx)("span",{className:"plm-commit-dot-wrap","aria-hidden":"true",children:ee?(0,e.jsx)("span",{className:"plm-commit-bullseye"}):(0,e.jsx)("span",{className:"plm-commit-idle-dot"})}),(0,e.jsxs)("div",{className:"plm-commit-content",children:[(0,e.jsx)("div",{className:"plm-commit-msg",style:{fontWeight:ee?500:400},children:$.message}),(0,e.jsx)("div",{className:"plm-commit-meta",children:(0,e.jsx)("span",{children:$.relativeTime})})]})]},$.hash)})}),(0,e.jsx)("div",{className:"plm-diff-pane",children:T?(0,e.jsxs)(e.Fragment,{children:[(0,e.jsxs)("div",{className:"plm-diff-meta",children:[(0,e.jsxs)("div",{style:{minWidth:0},children:[(0,e.jsx)("div",{style:{fontWeight:600,fontSize:12.5,lineHeight:1.4},children:T.message}),(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:6,marginTop:4,flexWrap:"wrap"},children:[ie&&(0,e.jsx)("span",{className:`plm-src-badge ${ie.cls}`,children:ie.label}),(0,e.jsxs)("span",{style:{fontSize:11,color:"var(--plm-topo-ink-3)",fontFamily:"var(--plm-mono)"},children:[T.relativeTime," \xB7 ",(T.files||[]).length," files"]})]})]}),(0,e.jsx)("button",{type:"button",className:"plm-copy-hash-btn",onClick:be,title:"\u590D\u5236\u63D0\u4EA4\u7248\u672C\u53F7",children:(0,e.jsx)("span",{children:ge?"COPIED":T.shortHash})})]}),(0,e.jsx)(ha,{files:T.files||[],fileMetaMap:l,expandedFiles:oe,toggleFileExpand:le,onOpenFile:w,onRollbackFile:D,rollbackHash:T.hash,rollingBack:Ee,setRollingBack:ve,onQuickFeedback:d})]}):r==="loading"?(0,e.jsx)("div",{className:"memory-history-message",role:"status",children:"\u6B63\u5728\u8BFB\u53D6\u5DEE\u5F02\u8BE6\u60C5\u2026"}):r==="error"?(0,e.jsxs)("div",{className:"memory-history-message",role:"alert",children:[(0,e.jsx)("span",{children:"\u5DEE\u5F02\u8BFB\u53D6\u5931\u8D25\u3002"}),(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>Re($=>$+1),children:"\u91CD\u8BD5"})]}):(0,e.jsx)("div",{className:"memory-history-message",children:"\u9009\u62E9\u4E00\u6761\u63D0\u4EA4\u8BB0\u5F55\u67E5\u770B\u6587\u4EF6\u5DEE\u5F02\u3002"})})]})]}),E==="pending"&&(0,e.jsxs)("div",{className:"plm-review-panel",children:[(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8},children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"plm-imp-h2",children:"\u5F85\u5BA1\u6838\u53D8\u66F4\u6536\u4EF6\u7BB1"}),(0,e.jsx)("div",{className:"plm-view-meta",children:"\u786E\u8BA4\u65E0\u8BEF\u540E\u6279\u51C6\u5408\u5E76\uFF0C\u9A73\u56DE\u5C06\u81EA\u52A8\u6E05\u7406\u9694\u79BB\u6C99\u7BB1"})]}),C&&(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",disabled:Z==="__run__",onClick:async()=>{ae("__run__");try{await C()}finally{ae("")}},children:Z==="__run__"?"\u6574\u7406\u4E2D\u2026":"\u8FD0\u884C\u6DF1\u5EA6\u6574\u7406"})]}),A.length===0&&m.length===0&&v.length===0&&(0,e.jsx)("div",{style:{padding:"20px 14px",borderRadius:8,background:"var(--plm-topo-bg)",border:"1px dashed var(--plm-topo-line)",fontSize:12.5,color:"var(--plm-topo-ink-3)"},children:"\u5F53\u524D\u6CA1\u6709\u5F85\u5BA1\u6838\u7684\u6574\u7406\u53D8\u66F4\u6216\u8D85\u9650\u6587\u4EF6\u3002"}),m.length>0&&(0,e.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:8},children:[(0,e.jsxs)("div",{className:"plm-view-meta",style:{fontWeight:600,color:"var(--plm-topo-ink-2)"},children:["\u4EBA\u8BBE\u6839\u56E0\u677E\u7ED1\u63D0\u6848\uFF08",m.length,"\uFF09"]}),m.map($=>{let ee=($.proposedUpdates||[]).map(ne=>ne.path);return(0,e.jsxs)("div",{className:"plm-review-card",children:[(0,e.jsxs)("div",{className:"plm-review-card-head",children:[(0,e.jsxs)("div",{style:{minWidth:0},children:[(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:6},children:[(0,e.jsx)("span",{className:"plm-src-badge is-import",children:"\u65E0\u8BB0\u5FC6\u5BA1\u8BA1"}),(0,e.jsxs)("span",{className:"plm-view-meta",children:[ee.length," \u4EFD\u6587\u4EF6\u4FEE\u8BA2"]})]}),(0,e.jsx)("div",{style:{fontSize:13,fontWeight:600,marginTop:4},children:$.summary})]}),(0,e.jsxs)("div",{className:"plm-review-actions",children:[(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",disabled:Z===$.id,onClick:async()=>{ae($.id);try{await R?.($.id)}finally{ae("")}},children:"\u9A73\u56DE"}),(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-primary plm-btn-sm",disabled:Z===$.id||ee.length===0,onClick:async()=>{ae($.id);try{await I?.($.id,ee)}finally{ae("")}},children:Z===$.id?"\u5E94\u7528\u4E2D\u2026":"\u91C7\u7EB3\u63D0\u6848"})]})]}),($.proposedUpdates||[]).slice(0,4).map((ne,De)=>(0,e.jsxs)("div",{className:"plm-view-meta",style:{display:"flex",justifyContent:"space-between",gap:8},children:[(0,e.jsx)("button",{type:"button",style:{border:0,background:"none",padding:0,color:"var(--plm-topo-cyan)",fontFamily:"var(--plm-mono)",cursor:"pointer",textAlign:"left",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},onClick:()=>w?.(ne.path),children:ne.path}),(0,e.jsxs)("span",{children:["+",ne.addedLines?.length||0," / \u2212",ne.removedLines?.length||0]})]},De)),P&&(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",style:{alignSelf:"flex-start"},onClick:P,children:"\u67E5\u770B\u5B8C\u6574\u56E0\u679C\u94FE\u4E0E\u9010\u6587\u4EF6\u52FE\u9009 \u2192"})]},$.id)})]}),A.length>0&&A.map($=>{let ee=Ge?.id===$.id;return(0,e.jsxs)("div",{className:"plm-review-card",onClick:()=>U($.id),children:[(0,e.jsxs)("div",{className:"plm-review-card-head",children:[(0,e.jsxs)("div",{style:{minWidth:0},children:[(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:6},children:[(0,e.jsx)("span",{className:"plm-src-badge is-dream",children:"PENDING DREAM"}),(0,e.jsxs)("span",{style:{fontSize:10.5,fontFamily:"var(--plm-mono)",color:"var(--plm-topo-ink-3)"},children:[($.files||[]).length," \u4E2A\u6587\u4EF6\u53D8\u66F4"]})]}),(0,e.jsx)("div",{style:{fontSize:12.5,fontWeight:600,marginTop:4},children:$.summary||$.id})]}),(0,e.jsxs)("div",{className:"plm-review-actions",children:[(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-danger plm-btn-sm",disabled:Z===$.id,onClick:async ne=>{ne.stopPropagation(),ae($.id);try{await f?.($.id)}finally{ae("")}},children:"\u9A73\u56DE"}),(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-primary plm-btn-sm",disabled:Z===$.id,onClick:async ne=>{ne.stopPropagation(),ae($.id);try{await g?.($.id)}finally{ae("")}},children:Z===$.id?"\u5408\u5E76\u4E2D\u2026":"\u6279\u51C6\u5408\u5E76"})]})]}),ee&&($.files||[]).length>0&&(0,e.jsx)("div",{style:{display:"flex",flexDirection:"column",gap:8,marginTop:4},children:(0,e.jsx)(ha,{files:$.files,fileMetaMap:l,expandedFiles:V,toggleFileExpand:Te,onOpenFile:w,onQuickFeedback:d})})]},$.id)}),v.length>0&&(0,e.jsxs)("div",{style:{borderTop:"1px solid var(--plm-topo-line)",paddingTop:10},children:[(0,e.jsxs)("div",{style:{fontSize:12,fontWeight:600,color:"var(--plm-topo-amber)",marginBottom:8},children:["\u5BB9\u91CF\u8D85\u9650\u5F85\u7CBE\u7B80\uFF08",v.length,"\uFF09"]}),(0,e.jsx)("div",{style:{display:"flex",flexDirection:"column",gap:6},children:v.map($=>(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8,padding:"6px 9px",border:"1px solid var(--plm-topo-line)",background:"var(--plm-topo-bg)"},children:[(0,e.jsxs)("div",{style:{minWidth:0},children:[(0,e.jsx)("div",{className:"plm-diff-path",children:$.path}),(0,e.jsxs)("div",{style:{fontSize:10.5,fontFamily:"var(--plm-mono)",color:"var(--plm-topo-alert)"},children:[$.bodyChars??$.chars," / ",$.limit," \u5B57"]})]}),(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>w?.($.path),children:"\u53BB\u7CBE\u7B80"})]},$.path))})]})]}),E==="rules"&&(0,e.jsxs)("div",{className:"plm-review-panel",children:[(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8},children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{style:{fontSize:12.5,fontWeight:600},children:"\u8BB0\u5FC6\u77EB\u6B63\u53CD\u9988\uFF08Curator Rules\uFF09"}),(0,e.jsx)("div",{style:{fontSize:11,color:"var(--plm-topo-ink-3)"},children:"\u8BB0\u5F55 AI \u5199\u504F\u3001\u8FC7\u5EA6\u56FA\u5316\u6216\u8BED\u6C14\u751F\u786C\u7684\u7EBF\u7D22\uFF0C\u4F9B\u65E0\u8BB0\u5FC6\u5DE5\u4F5C\u6A21\u578B\u53CD\u67E5\u6839\u56E0"})]}),P&&(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-primary plm-btn-sm",onClick:P,children:"\u6267\u884C\u6839\u56E0\u8BCA\u65AD"})]}),(0,e.jsxs)("form",{style:{display:"flex",gap:6},onSubmit:async $=>{if($.preventDefault(),!!ce.trim()){Ie(!0);try{await d?.(ce.trim(),"\u624B\u52A8\u6DFB\u52A0\u77EB\u6B63\u89C4\u5219"),Fe("")}finally{Ie(!1)}}},children:[(0,e.jsx)("input",{className:"plm-input",style:{padding:"6px 9px",fontSize:12},placeholder:"\u4F8B\u5982\uFF1A\u4E0D\u8981\u628A\u968F\u53E3\u5410\u69FD\u7684\u77ED\u671F\u60C5\u7EEA\u5199\u8FDB\u957F\u671F\u4EBA\u8BBE\u2026",value:ce,onChange:$=>Fe($.target.value)}),(0,e.jsx)("button",{type:"submit",className:"plm-btn plm-btn-sm",disabled:de||!ce.trim(),children:de?"\u5199\u5165\u2026":"\u6DFB\u52A0"})]}),c.length===0?(0,e.jsx)("div",{style:{padding:"18px 12px",border:"1px dashed var(--plm-topo-line)",fontSize:12,color:"var(--plm-topo-ink-3)"},children:"\u6682\u65E0\u5F85\u5904\u7406\u7684\u77EB\u6B63\u89C4\u5219\u3002\u4F60\u4E5F\u53EF\u4EE5\u5728\u300C\u5386\u53F2\u6F14\u5316\u300D\u7684\u4EFB\u610F\u6587\u4EF6 Diff \u53F3\u4E0A\u89D2\u70B9\u51FB\u300C\u77EB\u6B63\u300D\u76F4\u63A5\u7ED1\u5B9A\u7EBF\u7D22\u3002"}):(0,e.jsx)("div",{style:{display:"flex",flexDirection:"column",gap:6},children:c.map($=>(0,e.jsxs)("div",{style:{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:10,padding:"8px 10px",border:"1px solid var(--plm-topo-line)",background:"var(--plm-topo-bg)"},children:[(0,e.jsxs)("div",{style:{minWidth:0,fontSize:12.2},children:[(0,e.jsx)("div",{children:$.issue}),$.context&&(0,e.jsxs)("div",{style:{fontSize:10.5,fontFamily:"var(--plm-mono)",color:"var(--plm-topo-ink-3)",marginTop:3},children:["CTX // ",$.context]})]}),(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>z?.($.id),children:"\u79FB\u9664"})]},$.id))})]})]})]})}function jn(n,t=null){let l=[],p=/(\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)|\[\[([^\]]+)\]\]|`[^`]+`|\*\*[^*]+\*\*)/g,m=0,c,v=0,x=t?.resolvedByHref||null,w=t?.resolvedByTarget||null;for(;(c=p.exec(n))!==null;){c.index>m&&l.push(n.slice(m,c.index));let D=c[0];if(c[2]!==void 0&&c[3]!==void 0){let k=c[2],g=c[3];if(/^(https?:|mailto:)/i.test(g))l.push((0,e.jsxs)("a",{className:"plm-md-link is-external",href:g,target:"_blank",rel:"noreferrer noopener",title:g,children:[k," \u2197"]},v++));else{let f=Nt(g,t?.currentPath,t?.fileMetaMap),C=x?.get(g)||w?.get(f.resolved)||null,I=C?!!C.exists:f.exists,R=C?.target||f.resolved,d=C?.anchor??f.anchor,z=C?.tier||f.tier,P=C?.kind||(I?z:"broken"),u=C?.color||"",A=C?.description||"",E=`plm-md-link ${I?z==="core"?"is-core":"":"is-missing"}`,q=u?{"--plm-link-accent":u}:void 0,N=I?`[${String(P).toUpperCase()}] ${R}${d?`#${d}`:""}${A?` \u2014 ${A}`:""}`:`\u6B7B\u94FE / \u672A\u627E\u5230\u76EE\u6807\u6587\u4EF6\uFF1A${R||g}`,b=R&&k!==R&&!k.includes("/");l.push((0,e.jsxs)("button",{type:"button",className:E,style:q,title:N,onClick:()=>t?.onNavigateLink?.(g,{resolved:R,exists:I,tier:z,kind:P,anchor:d}),children:[P&&P!=="other"&&I&&(0,e.jsx)("span",{className:"plm-md-link-kind",children:P}),(0,e.jsx)("span",{children:k}),b&&(0,e.jsxs)("span",{className:"plm-md-link-path",children:["(",R,d?`#${d}`:"",")"]})]},v++))}}else if(c[4]!==void 0){let[k,g]=c[4].split("|"),f=(g||k||"").trim(),C=Nt(k,t?.currentPath,t?.fileMetaMap),I=w?.get(C.resolved)||null,R=I?!!I.exists:C.exists,d=I?.target||C.resolved,z=I?.tier||C.tier,P=I?.color||"",u=`plm-md-link ${R?z==="core"?"is-core":"":"is-missing"}`,A=P?{"--plm-link-accent":P}:void 0;l.push((0,e.jsx)("button",{type:"button",className:u,style:A,title:R?`\u8DF3\u8F6C\u5230\u8BB0\u5FC6\u6587\u4EF6\uFF1A${d}`:`\u672A\u627E\u5230\u76EE\u6807\u8BB0\u5FC6\u6587\u4EF6\uFF1A${d||k}`,onClick:()=>t?.onNavigateLink?.(k,{resolved:d,exists:R,tier:z,anchor:C.anchor}),children:f},v++))}else D.startsWith("`")?l.push((0,e.jsx)("code",{children:D.slice(1,-1)},v++)):D.startsWith("**")&&l.push((0,e.jsx)("strong",{children:D.slice(2,-2)},v++));m=c.index+D.length}return m<n.length&&l.push(n.slice(m)),l}function va({text:n,currentPath:t="",fileMetaMap:l=null,resolvedLinks:p=[],activeAnchor:m=null,onNavigateLink:c=null}){let v=(0,h.useRef)(null),x=(0,h.useMemo)(()=>{let g=new Map,f=new Map;for(let C of p||[])C?.href&&g.set(C.href,C),C?.target&&f.set(C.target,C);return{currentPath:t,fileMetaMap:l,resolvedByHref:g,resolvedByTarget:f,onNavigateLink:c}},[t,l,p,c]);(0,h.useEffect)(()=>{if(!m?.anchor||!v.current)return;let g=v.current.querySelector('[data-anchor-hit="true"]');g&&g.scrollIntoView({behavior:"smooth",block:"center"})},[m,n]);let w=(0,h.useMemo)(()=>{let g=String(n||""),f="",C=g.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);C&&(f=C[1].trim(),g=g.slice(C[0].length));let I=g.split(/\r?\n/),R=[];f&&R.push({type:"fm",text:f});let d=0;for(;d<I.length;){let z=I[d];if(z.trim().startsWith("```")){let A=[];for(d++;d<I.length&&!I[d].trim().startsWith("```");)A.push(I[d]),d++;d++,R.push({type:"code",text:A.join(`
`)});continue}if(!z.trim()){d++;continue}let P=z.match(/^(#{1,3})\s+(.*)$/);if(P){R.push({type:`h${P[1].length}`,text:P[2]}),d++;continue}if(z.trim().startsWith("> ")){let A=[];for(;d<I.length&&I[d].trim().startsWith("> ");)A.push(I[d].trim().slice(2)),d++;R.push({type:"quote",text:A.join(`
`)});continue}if(/^\s*[-*]\s+/.test(z)){let A=[];for(;d<I.length&&/^\s*[-*]\s+/.test(I[d]);)A.push(I[d].replace(/^\s*[-*]\s+/,"")),d++;R.push({type:"ul",items:A});continue}let u=[];for(;d<I.length&&I[d].trim()&&!/^(#{1,3})\s+/.test(I[d])&&!I[d].trim().startsWith("```")&&!I[d].trim().startsWith("> ")&&!/^\s*[-*]\s+/.test(I[d]);)u.push(I[d]),d++;R.push({type:"p",text:u.join(" ")})}return R},[n]),D=String(m?.anchor||"").trim().toLowerCase(),k=g=>D?(g.type==="ul"?(g.items||[]).join(`
`):String(g.text||"")).toLowerCase().includes(D):!1;return(0,e.jsx)("div",{ref:v,className:"plm-md-preview",children:w.map((g,f)=>{let I=k(g)?{"data-anchor-hit":"true",className:"plm-md-anchor-hit"}:{};return g.type==="fm"?(0,e.jsx)("div",{className:"plm-fm-box",children:g.text},f):g.type==="h1"?(0,e.jsx)("h1",{...I,children:jn(g.text,x)},f):g.type==="h2"?(0,e.jsx)("h2",{...I,children:jn(g.text,x)},f):g.type==="h3"?(0,e.jsx)("h3",{...I,children:jn(g.text,x)},f):g.type==="code"?(0,e.jsx)("pre",{...I,children:(0,e.jsx)("code",{children:g.text})},f):g.type==="quote"?(0,e.jsx)("blockquote",{...I,children:jn(g.text,x)},f):g.type==="ul"?(0,e.jsx)("ul",{...I,children:g.items.map((R,d)=>(0,e.jsx)("li",{children:jn(R,x)},d))},f):(0,e.jsx)("p",{...I,children:jn(g.text,x)},f)})})}function go({anchorEl:n,bodies:t,activeBodyId:l,onSelect:p,onOpenManage:m,onClose:c}){let[v,x]=(0,h.useState)({top:0,left:0});return(0,h.useEffect)(()=>{if(!n)return;let w=n.getBoundingClientRect();x({top:w.bottom+8,left:Math.max(12,w.left)})},[n]),(0,h.useEffect)(()=>{let w=k=>{n&&n.contains(k.target)||k.target.closest(".plm-dsh-popover")||c?.()},D=k=>{k.key==="Escape"&&c?.()};return document.addEventListener("mousedown",w),document.addEventListener("keydown",D),()=>{document.removeEventListener("mousedown",w),document.removeEventListener("keydown",D)}},[n,c]),typeof document>"u"?null:(0,ba.createPortal)((0,e.jsxs)("div",{className:"plm-dsh-popover",style:{top:v.top,left:v.left,width:280},children:[(0,e.jsx)("div",{className:"plm-dsh-pop-section",children:"\u5207\u6362\u8BB0\u5FC6 AI\uFF08\u5404\u81EA\u8BB0\u5FC6\u5B8C\u5168\u72EC\u7ACB\uFF09"}),(0,e.jsx)("div",{className:"plm-dsh-pop-list",children:t.map(w=>{let D=w.id===l;return(0,e.jsxs)("button",{type:"button",className:`plm-dsh-pop-item ${D?"active":""}`,onClick:()=>{p(w.id),c()},children:[(0,e.jsx)("span",{className:"plm-dsh-dot",style:{background:w.color||"#2563eb"}}),(0,e.jsxs)("span",{className:"plm-dsh-pop-item-main",children:[(0,e.jsxs)("span",{className:"plm-dsh-pop-item-title",children:[(0,e.jsx)("span",{children:w.name}),w.isDefault&&(0,e.jsx)("span",{className:"plm-dsh-mini-badge",children:"\u9ED8\u8BA4"})]}),typeof w.filesCount=="number"&&(0,e.jsxs)("span",{className:"plm-dsh-pop-item-desc",children:[w.filesCount," \u7BC7\u8BB0\u5FC6"]})]}),D&&(0,e.jsx)("span",{className:"plm-dsh-check",children:"\u2713"})]},w.id)})}),(0,e.jsx)("div",{className:"plm-dsh-pop-divider"}),(0,e.jsx)("button",{type:"button",className:"plm-dsh-pop-footer-btn",onClick:()=>{c(),m("create")},children:"+ \u65B0\u5EFA\u8BB0\u5FC6 AI"}),(0,e.jsx)("button",{type:"button",className:"plm-dsh-pop-footer-btn",onClick:()=>{c(),m("list")},children:"\u7BA1\u7406\u6240\u6709\u8BB0\u5FC6 AI\u2026"})]}),document.body)}function Tt(){let[n,t]=(0,h.useState)(()=>it()),[l,p]=(0,h.useState)(null),[m,c]=(0,h.useState)([]),[v,x]=(0,h.useState)("graph"),[w,D]=(0,h.useState)([]),[k,g]=(0,h.useState)({nodes:[],edges:[]}),[f,C]=(0,h.useState)(!0),[I,R]=(0,h.useState)({commits:[],heatmap:{cells:[]}}),[d,z]=(0,h.useState)([]),[P,u]=(0,h.useState)([]),[A,E]=(0,h.useState)([]),[q,N]=(0,h.useState)(""),[b,y]=(0,h.useState)(""),_=(0,h.useRef)(null),[T,G]=(0,h.useState)(!1),[oe,re]=(0,h.useState)(!1),[Ee,ve]=(0,h.useState)([]),[ge,ze]=(0,h.useState)({paths:[],kind:"idle",at:0}),[pe,Re]=(0,h.useState)(""),[r,L]=(0,h.useState)([]),[B,U]=(0,h.useState)([]),[V,Q]=(0,h.useState)(null),[Z,ae]=(0,h.useState)(!1),[ce,Fe]=(0,h.useState)("drawer"),[de,Ie]=(0,h.useState)(""),[We,Ge]=(0,h.useState)(""),[le,Te]=(0,h.useState)(""),[be,ye]=(0,h.useState)("preview"),[ie,X]=(0,h.useState)(""),[$,ee]=(0,h.useState)(!1),[ne,De]=(0,h.useState)(""),[Se,Le]=(0,h.useState)(null),[ke,Xe]=(0,h.useState)(""),_e=(0,h.useRef)(!1),[Pe,Oe]=(0,h.useState)("list"),[nn,je]=(0,h.useState)("audit"),[He,Hn]=(0,h.useState)(null),[tn,_n]=(0,h.useState)([]),[an,gn]=(0,h.useState)([]),[pt,on]=(0,h.useState)(""),[hn,s]=(0,h.useState)("__default__"),[$e,Xn]=(0,h.useState)(""),[fe,St]=(0,h.useState)(""),[vn,qn]=(0,h.useState)({}),[Mn,dt]=(0,h.useState)({available:!0,options:[],defaultSelection:null}),[Gn,mt]=(0,h.useState)([]),[In,ct]=(0,h.useState)(()=>new Set),[Pn,pn]=(0,h.useState)(""),[bn,dn]=(0,h.useState)(""),[yn,zn]=(0,h.useState)(""),[we,Un]=(0,h.useState)(null),[mn,Dn]=(0,h.useState)(0),[xn,wn]=(0,h.useState)(!1),[Ue,Yn]=(0,h.useState)(""),[Vn,cn]=(0,h.useState)(""),[Jn,ut]=(0,h.useState)(""),[Kn,Qn]=(0,h.useState)(""),[En,ft]=(0,h.useState)(""),[gt,Tn]=(0,h.useState)(""),[Ne,ue]=(0,h.useState)(!1);(0,h.useEffect)(()=>{if(!b)return;let a=setTimeout(()=>y(""),4200);return()=>clearTimeout(a)},[b]),(0,h.useEffect)(()=>xt(()=>{let a=it();a&&a!==n&&t(a)}),[n]);let he=async(a=n)=>{N(""),C(!0);try{let Y=await F("status",{bodyId:a||void 0});if(p(Y),c(Y.bodies||[]),Y.empty||!Y.bodyId){D([]),g({nodes:[],edges:[]}),R({commits:[],heatmap:{cells:[]}}),z([]),u([]),E([]),_n([]),gn([]),Re(""),Ie(""),Ge("");return}Y.bodyId!==n&&(t(Y.bodyId),$n(Y.bodyId));let[K,Be,Ye,Nn,Ve,Ke,H,Ze]=await Promise.all([F("memory:list",{bodyId:Y.bodyId}),F("memory:graph",{bodyId:Y.bodyId}),F("memory:history",{bodyId:Y.bodyId,limit:80}),F("facts:list",{bodyId:Y.bodyId,status:"all",limit:150}),F("openLoops:list",{bodyId:Y.bodyId,status:"open",limit:10}).catch(()=>[]),F("dream:list",{bodyId:Y.bodyId}),F("curator:listFeedback",{bodyId:Y.bodyId}).catch(()=>[]),F("curator:listReports",{bodyId:Y.bodyId}).catch(()=>[])]);D(K),g(Be),R(Ye),z(Nn),u(Ve||[]),E(Ke),_n(H||[]),gn(Ze||[]);let i=pe&&K.some(S=>S.path===pe&&S.isMarkdown);if(!i&&K.length>0){let S=K.find(M=>M.isMarkdown);S&&Je(S.path,!1,Y.bodyId)}else i&&Je(pe,!1,Y.bodyId)}catch(W){N(W.message)}finally{C(!1)}};(0,h.useEffect)(()=>{Re(""),L([]),U([]),Q(null),ae(!1),Le(null),ve([]),ze({paths:[],kind:"idle",at:0}),he(n)},[n]),(0,h.useEffect)(()=>{if(!n||v!=="graph")return;let a=!0,W=()=>{typeof document<"u"&&document.visibilityState==="hidden"||F("memory:activity",{bodyId:n}).then(K=>{a&&K&&ze(K)}).catch(()=>{})};W();let Y=setInterval(W,3500);return()=>{a=!1,clearInterval(Y)}},[n,v]);let kn=(0,h.useMemo)(()=>new Map((w||[]).map(a=>[a.path,a])),[w]);(0,h.useEffect)(()=>{if(!Z)return;let a=W=>{W.key==="Escape"&&ae(!1)};return window.addEventListener("keydown",a),()=>window.removeEventListener("keydown",a)},[Z]);let Je=async(a,W=!0,Y=n,K={})=>{let Be=String(a||""),Ye=Be.indexOf("#"),Nn=Ye>=0?Be.slice(0,Ye):Be,Ve=K.anchor??(Ye>=0?Be.slice(Ye+1):""),Ke=rt(Nn);if(Ke){K.pushHistory&&pe&&pe!==Ke&&L(H=>[...H.slice(-19),pe]),Re(Ke),K.inPlace?(ye(K.initialView||"preview"),ae(!0)):W&&(ae(!1),x("files"));try{let H=await F("memory:read",{bodyId:Y,path:Ke,anchor:Ve||void 0});Ie(H.raw),Ge(H.raw),U(Array.isArray(H.resolvedLinks)?H.resolvedLinks:[]),Q(Ve?{anchor:Ve,anchorLine:H.anchorLine||null}:null)}catch{K.fromLink&&N(`\u672A\u627E\u5230\u76EE\u6807\u8BB0\u5FC6\u6587\u4EF6\uFF1A${Ke}`)}}},ln=(a,W={})=>v==="files"?Je(a,!1,n,{pushHistory:!0,...W}):Je(a,!1,n,{inPlace:!0,pushHistory:Z,...W}),Bn=async(a,W=null)=>{let Y=Z||v!=="files";try{let K=await F("memory:resolveLink",{bodyId:n,fromPath:pe,href:a});if(K?.external)return;if(!K?.exists||!K?.target){N(`\u6B7B\u94FE / \u76EE\u6807\u8BB0\u5FC6\u6587\u4EF6\u4E0D\u5B58\u5728\uFF1A${K?.target||W?.resolved||a}`);return}if(K.target===pe&&K.anchor){Q({anchor:K.anchor,anchorLine:K.anchorLine||null});return}await Je(K.target,!Y,n,{inPlace:Y,pushHistory:!0,fromLink:!0,anchor:K.anchor||""})}catch{let K=W?.resolved;if(!K||!W?.exists){N(`\u76EE\u6807\u8BB0\u5FC6\u6587\u4EF6\u4E0D\u5B58\u5728\uFF1A${K||a}`);return}await Je(K,!Y,n,{inPlace:Y,pushHistory:!0,fromLink:!0,anchor:W?.anchor||""})}},Me=()=>{Un(null),Dn(0),wn(!1),Yn("")},Fn=(a="list")=>{Me(),pn(""),Oe(a),Xe("bodies")},Zn=A.filter(a=>a.status==="pending_review"),Ae=l?.color||"#2563eb",Ln=!!(l?.empty||l&&m.length===0);return(0,e.jsxs)("div",{className:"plm-root",children:[Ln?(0,e.jsxs)("div",{className:"plm-empty-hero",children:[(0,e.jsx)("h2",{children:"\u8FD8\u6CA1\u6709\u8BB0\u5FC6 AI"}),(0,e.jsx)("p",{children:"\u6BCF\u4E2A\u8BB0\u5FC6 AI \u62E5\u6709\u72EC\u7ACB\u7684\u8BB0\u5FC6\u6587\u4EF6\u5939\u4E0E\u6F14\u5316\u5386\u53F2\u3002\u521B\u5EFA\u4E00\u4E2A\u65B0\u7684\u8BB0\u5FC6 AI\uFF0C\u6216\u76F4\u63A5\u63A5\u5165\u672C\u5730\u5DF2\u6709\u7684\u8BB0\u5FC6\u76EE\u5F55\u3002"}),(0,e.jsxs)("div",{style:{display:"flex",gap:10},children:[(0,e.jsx)("button",{className:"plm-btn plm-btn-primary",onClick:()=>Fn("create"),children:"\u521B\u5EFA\u7B2C\u4E00\u4E2A\u8BB0\u5FC6 AI"}),(0,e.jsx)("button",{className:"plm-btn plm-btn-subtle",onClick:()=>Fn("mount"),children:"\u63A5\u5165\u672C\u5730\u76EE\u5F55"})]})]}):(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("header",{className:"plm-page-header",children:(0,e.jsxs)("div",{className:"plm-page-top",children:[(0,e.jsxs)("div",{className:"plm-identity",children:[(0,e.jsxs)("button",{ref:_,type:"button",className:"plm-body-switcher",onClick:()=>G(a=>!a),title:"\u5207\u6362\u6216\u7BA1\u7406\u8BB0\u5FC6 AI",children:[(0,e.jsx)("span",{className:"plm-dsh-dot",style:{width:8,height:8,background:Ae}}),(0,e.jsx)("h1",{className:"plm-page-title",children:l?.agentName||"\u9ED8\u8BA4\u8BB0\u5FC6\u52A9\u624B"}),(0,e.jsx)("svg",{className:"plm-switcher-caret",width:"13",height:"13",viewBox:"0 0 16 16",fill:"none",stroke:"currentColor",strokeWidth:"1.6",strokeLinecap:"round",strokeLinejoin:"round",children:(0,e.jsx)("path",{d:"M4.5 6.5L8 10l3.5-3.5"})})]}),(0,e.jsxs)("div",{className:"plm-page-meta",children:[(0,e.jsxs)("span",{children:[l?.filesCount||0," \u7BC7\u8BB0\u5FC6"]}),(0,e.jsx)("span",{children:"\xB7"}),(0,e.jsxs)("span",{children:[l?.factsStats?.active||0," \u6761\u4E8B\u5B9E"]})]})]}),(0,e.jsxs)("div",{className:"plm-page-actions",children:[(0,e.jsxs)("button",{type:"button",className:`plm-header-limit-chip ${l?.overLimitCount>0?"is-warn":""}`,onClick:()=>re(a=>!a),title:"\u67E5\u770B\u5404\u8BB0\u5FC6\u6587\u4EF6\u5B57\u6570\u4E0A\u9650",children:[(0,e.jsx)("span",{children:"Memory limits"}),l?.overLimitCount>0&&(0,e.jsxs)("strong",{children:["(",l.overLimitCount,")"]})]}),(0,e.jsx)("nav",{className:"plm-seg-tabs","aria-label":"\u8BB0\u5FC6\u89C6\u56FE",children:[["graph","\u56FE\u8C31"],["files","\u6587\u4EF6"],["facts","\u4E8B\u5B9E"],["recall","\u641C\u7D22"]].map(([a,W])=>(0,e.jsx)("button",{type:"button",className:`plm-seg-tab ${v===a?"active":""}`,onClick:()=>x(a),children:W},a))}),(0,e.jsxs)("button",{type:"button",className:"plm-header-limit-chip",onClick:async()=>{je("history"),Xe("organize"),F("curator:listModels").then(dt).catch(()=>{}),F("import:listDshSessions",{bodyId:n}).then(a=>mt((a.sessions||[]).slice(0,12))).catch(()=>{}),F("memory:lint",{bodyId:n}).then(Hn).catch(()=>{})},children:[(tn.length>0||Zn.length>0||an.some(a=>a.status==="pending_review"))&&(0,e.jsx)("span",{className:"plm-badge-dot"}),(0,e.jsx)("span",{children:"\u6574\u7406"})]}),(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-primary plm-btn-sm",onClick:()=>Xe("import"),children:"\u5BFC\u5165"})]})]})}),T&&(0,e.jsx)(go,{anchorEl:_.current,bodies:m,activeBodyId:n,onSelect:a=>{t(a),$n(a)},onOpenManage:a=>Fn(a),onClose:()=>G(!1)}),oe&&(0,e.jsxs)("div",{className:"plm-memory-limits-drawer",role:"dialog","aria-label":"Memory limits",children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10},children:[(0,e.jsx)("strong",{style:{fontSize:12,fontFamily:"var(--plm-mono)",letterSpacing:"0.06em"},children:"MEMORY LIMITS"}),(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>re(!1),children:"\u5173\u95ED"})]}),(0,e.jsx)("div",{style:{display:"flex",flexDirection:"column",gap:8},children:w.filter(a=>a.limit).length===0?(0,e.jsx)("div",{style:{fontSize:12,color:"var(--plm-topo-ink-3)"},children:"\u5F53\u524D\u6682\u65E0\u5E26\u5B57\u6570\u4E0A\u9650\u7684\u6838\u5FC3\u8BB0\u5FC6\u5757\u3002"}):w.filter(a=>a.limit).sort((a,W)=>(W.limitUsageRatio||0)-(a.limitUsageRatio||0)).map(a=>(0,e.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:4},children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:8,fontSize:11.5,fontFamily:"var(--plm-mono)"},children:[(0,e.jsx)("button",{type:"button",style:{background:"none",border:0,padding:0,color:"var(--plm-topo-ink)",cursor:"pointer",textAlign:"left",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},onClick:()=>{re(!1),ln(a.path)},children:a.path}),(0,e.jsxs)("span",{style:{color:a.overLimit?"var(--plm-topo-alert)":"var(--plm-topo-ink-3)",flexShrink:0},children:[a.bodyChars??a.chars," / ",a.limit]})]}),(0,e.jsx)("div",{className:"plm-cap-bar",children:(0,e.jsx)("div",{className:`plm-cap-fill ${a.overLimit?"over":(a.limitUsageRatio||0)>=.85?"warn":""}`,style:{width:`${Math.min(100,Math.round((a.limitUsageRatio||0)*100))}%`}})})]},a.path))})]}),(0,e.jsxs)("main",{className:"plm-stage",style:{position:"relative"},children:[v==="graph"&&(0,e.jsxs)("div",{className:"plm-overview-grid","data-visualization-layout":"primary",children:[(0,e.jsx)(ro,{bodyId:n,graph:k,files:w,highlightedPaths:Ee,externalFocusPath:Z?pe:"",loadError:q,loading:f,onRetry:()=>he(n),onOpenFile:a=>ln(a)}),(0,e.jsx)(fo,{bodyId:n,history:I,fileMetaMap:kn,dreams:A,pendingAudits:an.filter(a=>a.status==="pending_review"),feedbackList:tn,overLimitFiles:w.filter(a=>a.overLimit),onRefresh:()=>he(n),onOpenFile:a=>ln(a),onCommitFilesChange:ve,onRollbackFile:async(a,W)=>{let Y=await F("memory:rollbackFile",{bodyId:n,path:a,hash:W});y(`\u5DF2\u6062\u590D ${a} \u81F3\u7248\u672C ${Y.restoredFrom}`),await he(n)},onApproveDream:async a=>{await F("dream:approve",{bodyId:n,runId:a}),y("\u5DF2\u6279\u51C6\u5E76\u5408\u5E76\u68A6\u5883\u6574\u7406\u53D8\u66F4"),await he(n)},onRejectDream:async a=>{await F("dream:reject",{bodyId:n,runId:a}),y("\u5DF2\u9A73\u56DE\u5E76\u6E05\u7406\u8BE5\u68A6\u5883\u6C99\u7BB1"),await he(n)},onRunDream:async()=>{await F("dream:run",{bodyId:n,forceLintOnly:!1,mergePolicy:"review"}),y("AI \u6DF1\u5EA6\u6574\u7406\u5B8C\u6210\uFF0C\u8BF7\u5BA1\u9605\u5F85\u786E\u8BA4\u53D8\u66F4"),await he(n)},onApplyAudit:async(a,W)=>{await F("curator:applyAuditReport",{bodyId:n,reportId:a,selectedPaths:W}),y(`\u5DF2\u91C7\u7EB3 ${W.length} \u4EFD\u6587\u4EF6\u7684\u6839\u56E0\u677E\u7ED1\u65B9\u6848`),await he(n)},onRejectAudit:async a=>{await F("curator:rejectAuditReport",{bodyId:n,reportId:a}),y("\u5DF2\u9A73\u56DE\u8BE5\u6839\u56E0\u8BCA\u65AD\u63D0\u6848"),await he(n)},onAddFeedback:async(a,W)=>{await F("curator:addFeedback",{bodyId:n,issue:a,context:W}),y("\u5DF2\u8BB0\u5165\u8BB0\u5FC6\u77EB\u6B63\u89C4\u5219"),await he(n)},onDeleteFeedback:async a=>{await F("curator:deleteFeedback",{bodyId:n,id:a}),y("\u5DF2\u79FB\u9664\u8BE5\u77EB\u6B63\u89C4\u5219"),await he(n)},onOpenAuditModal:()=>{je("audit"),Xe("organize"),F("curator:listModels").then(dt).catch(()=>{}),F("import:listDshSessions",{bodyId:n}).then(a=>mt((a.sessions||[]).slice(0,12))).catch(()=>{})}})]}),v==="files"&&(0,e.jsxs)("div",{className:"plm-files-layout",children:[(0,e.jsxs)("div",{className:"plm-files-sidebar",children:[(0,e.jsxs)("div",{style:{display:"flex",gap:6},children:[(0,e.jsx)("input",{className:"plm-input",style:{padding:"7px 10px",fontSize:12.5},placeholder:"\u7B5B\u9009\u6587\u4EF6\u2026",value:le,onChange:a=>Te(a.target.value)}),(0,e.jsx)("button",{className:"plm-btn plm-btn-subtle",style:{padding:"0 11px",flexShrink:0},onClick:()=>ee(a=>!a),title:"\u65B0\u5EFA\u8BB0\u5FC6\u6587\u4EF6",children:"+"})]}),$&&(0,e.jsxs)("form",{style:{display:"flex",gap:6},onSubmit:async a=>{a.preventDefault();let W=ie.trim().replace(/^\/+/,"");if(!W)return;W.endsWith(".md")||(W+=".md");let Y=W.split("/").pop().replace(/\.md$/,""),K=`---
description: ${Y}
---

# ${Y}

`;ue(!0);try{await F("memory:write",{bodyId:n,path:W,content:K,commitMessage:`memory: \u65B0\u5EFA ${W}`}),X(""),ee(!1),ye("edit"),await he(n),await Je(W,!1,n)}finally{ue(!1)}},children:[(0,e.jsx)("input",{className:"plm-input",style:{padding:"6px 9px",fontSize:12.2},placeholder:"\u5982 reference/notes.md",value:ie,onChange:a=>X(a.target.value),autoFocus:!0}),(0,e.jsx)("button",{className:"plm-btn plm-btn-primary plm-btn-sm",type:"submit",disabled:Ne,children:"\u521B\u5EFA"})]}),(0,e.jsx)("div",{className:"plm-file-list",children:w.filter(a=>a.isMarkdown).filter(a=>!le.trim()||a.path.toLowerCase().includes(le.toLowerCase())||(a.description||"").toLowerCase().includes(le.toLowerCase())).map(a=>(0,e.jsxs)("button",{type:"button",className:`plm-file-row ${pe===a.path?"active":""}`,onClick:()=>Je(a.path,!1),children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:6},children:[(0,e.jsx)("span",{style:{fontFamily:"var(--plm-mono)",fontSize:12.2,fontWeight:pe===a.path?600:400,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},children:a.path}),a.tier==="core"&&(0,e.jsx)("span",{className:"plm-pill plm-pill-info",children:"\u6838\u5FC3"})]}),a.description&&(0,e.jsx)("div",{style:{fontSize:11.5,color:"var(--plm-fg-3)",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",marginTop:2},children:a.description}),a.limit&&(0,e.jsxs)("div",{style:{marginTop:5},children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",fontSize:10.5,color:a.overLimit?"var(--plm-danger)":"var(--plm-fg-3)",fontVariantNumeric:"tabular-nums"},children:[(0,e.jsx)("span",{children:"\u5B57\u6570"}),(0,e.jsxs)("span",{children:[a.bodyChars??a.chars," / ",a.limit]})]}),(0,e.jsx)("div",{className:"plm-cap-bar",children:(0,e.jsx)("div",{className:`plm-cap-fill ${a.overLimit?"over":(a.limitUsageRatio||0)>=.85?"warn":""}`,style:{width:`${Math.min(100,Math.round((a.limitUsageRatio||0)*100))}%`}})})]})]},a.path))})]}),(0,e.jsxs)("div",{className:"plm-file-reader",children:[(0,e.jsxs)("div",{className:"plm-file-toolbar",children:[(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:8,minWidth:0},children:[r.length>0&&(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",title:`\u8FD4\u56DE ${r[r.length-1]}`,onClick:()=>{let a=r[r.length-1];L(W=>W.slice(0,-1)),a&&Je(a,!1)},children:"\u2190 \u8FD4\u56DE"}),(0,e.jsx)("span",{style:{fontFamily:"var(--plm-mono)",fontWeight:600,fontSize:13,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},children:pe||"\u672A\u9009\u62E9\u6587\u4EF6"}),V?.anchor&&(0,e.jsxs)("span",{className:"plm-src-badge is-import",title:"\u5DF2\u5B9A\u4F4D\u951A\u70B9",children:["#",V.anchor,V.anchorLine?` \xB7 L${V.anchorLine}`:""]})]}),(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:6},children:[(0,e.jsx)("button",{className:`plm-btn plm-btn-sm ${be==="preview"?"plm-btn-subtle":""}`,onClick:()=>ye("preview"),children:"\u9605\u8BFB"}),(0,e.jsx)("button",{className:`plm-btn plm-btn-sm ${be==="edit"?"plm-btn-subtle":""}`,onClick:()=>ye("edit"),children:"\u7F16\u8F91"}),be==="edit"&&(0,e.jsx)("button",{className:"plm-btn plm-btn-primary plm-btn-sm",disabled:de===We||Ne,onClick:async()=>{ue(!0);try{await F("memory:write",{bodyId:n,path:pe,content:de,commitMessage:`memory: \u66F4\u65B0 ${pe}`}),Ge(de),y(`\u5DF2\u4FDD\u5B58 ${pe}`),await he(n)}finally{ue(!1)}},children:Ne?"\u4FDD\u5B58\u4E2D\u2026":"\u4FDD\u5B58"})]})]}),be==="preview"?(0,e.jsx)(va,{text:de,currentPath:pe,fileMetaMap:kn,resolvedLinks:B,activeAnchor:V,onNavigateLink:Bn}):(0,e.jsx)("textarea",{className:"plm-textarea plm-textarea-mono",style:{flex:1,borderRadius:0,padding:"18px 4px",resize:"none"},value:de,onChange:a=>Ie(a.target.value)})]})]}),v==="facts"&&(0,e.jsxs)("div",{className:"plm-reading-col",children:[(0,e.jsxs)("div",{className:"plm-section-head",style:{paddingBottom:14,borderBottom:"1px solid var(--plm-hairline)",marginBottom:4},children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"plm-section-title",children:"\u5173\u952E\u4E8B\u5B9E\u4E0E\u65F6\u95F4\u6F14\u8FDB"}),(0,e.jsx)("div",{className:"plm-section-meta",style:{marginTop:2},children:"\u968F\u7740\u5BF9\u8BDD\u4E0E\u5BFC\u5165\u81EA\u52A8\u79EF\u7D2F\uFF0C\u65E7\u4E8B\u5B9E\u88AB\u65B0\u4E8B\u5B9E\u66F4\u65B0\u65F6\u4FDD\u7559\u5386\u53F2\u8109\u7EDC"})]}),(0,e.jsx)("button",{className:"plm-btn plm-btn-subtle plm-btn-sm",onClick:async()=>{await F("facts:extractHeuristic",{bodyId:n}),y("\u5DF2\u91CD\u65B0\u626B\u63CF\u5E76\u6574\u7406\u5173\u952E\u4E8B\u5B9E"),he(n)},children:"\u4ECE\u73B0\u6709\u6587\u4EF6\u6574\u7406"})]}),P.length>0&&(0,e.jsxs)("div",{style:{marginBottom:18,paddingBottom:14,borderBottom:"1px solid var(--plm-hairline)"},children:[(0,e.jsxs)("div",{style:{fontSize:13,fontWeight:600,marginBottom:8,color:"var(--plm-fg-1)"},children:["\u8FD1\u671F\u672A\u5B8C\u6302\u5FF5\uFF08",P.length,"\uFF09"]}),(0,e.jsx)("div",{className:"plm-rule-list",children:P.map(a=>(0,e.jsxs)("div",{className:"plm-rule-item",style:{padding:"8px 0"},children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10},children:[(0,e.jsxs)("div",{style:{fontSize:13.5,fontWeight:500},children:[a.topic,a.tone?(0,e.jsxs)("span",{style:{color:"var(--plm-fg-3)",fontWeight:400},children:[" \xB7 ",a.tone]}):null]}),(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-subtle plm-btn-sm",onClick:async()=>{await F("openLoops:close",{bodyId:n,id:a.id,status:"closed"}),y(`\u5DF2\u95ED\u73AF\u6302\u5FF5\uFF1A${a.topic}`),he(n)},children:"\u6807\u8BB0\u5DF2\u7ED3\u675F"})]}),(0,e.jsx)("div",{style:{fontSize:12.8,color:"var(--plm-fg-2)",lineHeight:1.6},children:a.context})]},a.id))})]}),l?.lastScribe?.deltaSummary&&(0,e.jsxs)("div",{style:{fontSize:12.2,color:"var(--plm-fg-3)",marginBottom:12},children:["\u6700\u8FD1\u6F5C\u610F\u8BC6\u6C89\u6DC0\uFF1A",l.lastScribe.deltaSummary]}),d.length===0?(0,e.jsx)("div",{style:{color:"var(--plm-fg-3)",padding:"56px 0",fontSize:13.5},children:"\u6682\u65E0\u5173\u952E\u4E8B\u5B9E\u3002\u5F00\u59CB\u5BF9\u8BDD\u6216\u5BFC\u5165\u804A\u5929\u8BB0\u5F55\u540E\uFF0C\u91CD\u8981\u4FE1\u606F\u4F1A\u81EA\u52A8\u6C89\u6DC0\u5728\u8FD9\u91CC\u3002"}):(0,e.jsx)("div",{className:"plm-rule-list",children:d.map(a=>(0,e.jsxs)("div",{className:"plm-rule-item",style:{opacity:a.status==="superseded"?.5:1},children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"baseline",gap:12,flexWrap:"wrap"},children:[(0,e.jsxs)("div",{style:{display:"flex",gap:8,alignItems:"center"},children:[(0,e.jsx)("span",{style:{fontSize:11.5,color:a.status==="active"?"var(--plm-success)":"var(--plm-fg-3)"},children:a.status==="active"?"\u25CF":"\u25CB"}),(0,e.jsx)("strong",{style:{fontSize:14},children:a.subject}),(0,e.jsx)("span",{style:{color:"var(--plm-fg-3)"},children:"\xB7"}),(0,e.jsx)("span",{style:{color:"var(--plm-fg-2)",fontSize:13.5},children:a.predicate})]}),(0,e.jsxs)("span",{style:{fontSize:11.5,color:"var(--plm-fg-3)",fontFamily:"var(--plm-mono)"},children:[a.valid_from||a.recorded_at?.slice(0,10),a.valid_to?` \u2192 ${a.valid_to}`:" \u2192 \u81F3\u4ECA"]})]}),(0,e.jsx)("div",{style:{fontSize:13.5,lineHeight:1.7,paddingLeft:18,textDecoration:a.status==="superseded"?"line-through":"none"},children:a.object}),(0,e.jsx)("div",{style:{fontSize:11.8,paddingLeft:18},children:(0,e.jsxs)("button",{type:"button",className:"plm-btn plm-btn-sm",style:{padding:"0 2px",color:"var(--plm-fg-3)",fontFamily:"var(--plm-mono)",fontSize:11.5},onClick:()=>ln(String(a.source_path||"").split("#")[0]),children:["\u6765\u6E90\uFF1A",a.source_path]})})]},a.id))})]}),v==="recall"&&(0,e.jsxs)("div",{className:"plm-reading-col",style:{display:"flex",flexDirection:"column",gap:20},children:[(0,e.jsxs)("form",{style:{display:"flex",gap:10,flexShrink:0},onSubmit:async a=>{a.preventDefault(),ne.trim()&&Le(await F("memory:search",{bodyId:n,query:ne,topK:8}))},children:[(0,e.jsx)("input",{className:"plm-input",placeholder:`\u641C\u7D22\u300C${l?.agentName||"\u5F53\u524D\u8BB0\u5FC6 AI"}\u300D\u8BB0\u5F97\u7684\u5185\u5BB9\u2026`,value:ne,onChange:a=>De(a.target.value)}),(0,e.jsx)("button",{className:"plm-btn plm-btn-primary",type:"submit",children:"\u641C\u7D22"})]}),Se?(0,e.jsxs)("div",{children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",paddingBottom:12,borderBottom:"1px solid var(--plm-hairline)",fontSize:12.2,color:"var(--plm-fg-3)",fontVariantNumeric:"tabular-nums"},children:[(0,e.jsxs)("span",{children:["\u627E\u5230 ",Se.results?.length||0," \u6761\u76F8\u5173\u7247\u6BB5"]}),(0,e.jsxs)("span",{style:{fontFamily:"var(--plm-mono)"},children:[Se.debug?.elapsedMs," ms"]})]}),(0,e.jsx)("div",{className:"plm-rule-list",children:(Se.results||[]).map((a,W)=>(0,e.jsxs)("div",{className:"plm-rule-item",children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12},children:[(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap"},children:[(0,e.jsx)("span",{style:{fontFamily:"var(--plm-mono)",fontSize:11.5,color:"var(--plm-fg-3)"},children:String(W+1).padStart(2,"0")}),(0,e.jsx)("strong",{style:{fontFamily:"var(--plm-mono)",fontSize:12.8},children:a.path}),(0,e.jsxs)("span",{style:{fontSize:11.5,color:"var(--plm-fg-3)",fontFamily:"var(--plm-mono)"},children:["L",a.lineStart,"\u2013",a.lineEnd]}),(0,e.jsx)("span",{style:{fontSize:11.5,color:"var(--plm-fg-3)"},children:[a.ftsRank&&"\u5173\u952E\u8BCD",a.vecRank&&"\u8BED\u4E49",a.pprRank&&"\u5173\u8054"].filter(Boolean).join(" \xB7 ")})]}),(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>ln(a.path),children:"\u67E5\u770B\u539F\u6587"})]}),(0,e.jsx)("div",{style:{fontSize:13.2,lineHeight:1.7,color:"var(--plm-fg-2)",whiteSpace:"pre-wrap",paddingLeft:26},children:a.snippet})]},W))})]}):(0,e.jsx)("div",{style:{color:"var(--plm-fg-3)",padding:"44px 0",fontSize:13.5},children:"\u8F93\u5165\u5173\u952E\u8BCD\u6216\u95EE\u9898\uFF0C\u68C0\u7D22\u5F53\u524D\u8BB0\u5FC6 AI \u8BB0\u5F97\u7684\u76F8\u5173\u7247\u6BB5\u3002"})]}),Z&&pe&&(0,e.jsx)("div",{className:`plm-qv-overlay ${ce==="modal"?"is-modal":""}`,onClick:a=>{ce==="modal"&&a.target===a.currentTarget&&ae(!1)},children:(0,e.jsxs)("div",{className:`plm-qv-panel ${ce==="modal"?"is-modal":"is-drawer"}`,role:"dialog","aria-label":`\u9605\u8BFB ${pe}`,onClick:a=>a.stopPropagation(),children:[(0,e.jsxs)("div",{className:"plm-qv-head",children:[(0,e.jsxs)("div",{className:"plm-qv-title-row",children:[r.length>0&&(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",title:`\u8FD4\u56DE ${r[r.length-1]}`,onClick:()=>{let a=r[r.length-1];L(W=>W.slice(0,-1)),a&&Je(a,!1,n,{inPlace:!0})},children:"\u2190 \u8FD4\u56DE"}),(0,e.jsx)("span",{className:"plm-qv-path",title:pe,children:pe}),V?.anchor&&(0,e.jsxs)("span",{className:"plm-src-badge is-import",children:["#",V.anchor,V.anchorLine?` \xB7 L${V.anchorLine}`:""]})]}),(0,e.jsxs)("div",{className:"plm-qv-actions",children:[(0,e.jsx)("button",{type:"button",className:`plm-btn plm-btn-sm ${be==="preview"?"plm-btn-subtle":""}`,onClick:()=>ye("preview"),children:"\u9605\u8BFB"}),(0,e.jsx)("button",{type:"button",className:`plm-btn plm-btn-sm ${be==="edit"?"plm-btn-subtle":""}`,onClick:()=>ye("edit"),children:"\u7F16\u8F91"}),be==="edit"&&(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-primary plm-btn-sm",disabled:de===We||Ne,onClick:async()=>{ue(!0);try{await F("memory:write",{bodyId:n,path:pe,content:de,commitMessage:`memory: \u66F4\u65B0 ${pe}`}),Ge(de),y(`\u5DF2\u4FDD\u5B58 ${pe}`),await he(n)}finally{ue(!1)}},children:Ne?"\u4FDD\u5B58\u4E2D\u2026":"\u4FDD\u5B58"}),(0,e.jsx)("button",{type:"button",className:"plm-diff-act-btn",title:ce==="modal"?"\u5207\u56DE\u53F3\u4FA7\u62BD\u5C49\uFF08\u4E0E\u56FE\u8C31\u5E76\u6392\uFF09":"\u653E\u5927\u4E3A\u5C45\u4E2D\u5BBD\u5E45\u5F39\u7A97","aria-label":ce==="modal"?"\u5207\u56DE\u53F3\u4FA7\u62BD\u5C49":"\u653E\u5927\u4E3A\u5C45\u4E2D\u5F39\u7A97",onClick:()=>Fe(a=>a==="modal"?"drawer":"modal"),children:ce==="modal"?(0,e.jsxs)("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,e.jsx)("rect",{x:"3",y:"3",width:"18",height:"18",rx:"2"}),(0,e.jsx)("line",{x1:"12",y1:"3",x2:"12",y2:"21"})]}):(0,e.jsxs)("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,e.jsx)("polyline",{points:"15 3 21 3 21 9"}),(0,e.jsx)("polyline",{points:"9 21 3 21 3 15"}),(0,e.jsx)("line",{x1:"21",y1:"3",x2:"14",y2:"10"}),(0,e.jsx)("line",{x1:"3",y1:"21",x2:"10",y2:"14"})]})}),(0,e.jsx)("button",{type:"button",className:"plm-diff-act-btn",title:"\u5728\u5B8C\u6574\u6587\u4EF6\u9875\u6253\u5F00","aria-label":"\u5728\u5B8C\u6574\u6587\u4EF6\u9875\u6253\u5F00",onClick:()=>{ae(!1),x("files")},children:(0,e.jsxs)("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round",children:[(0,e.jsx)("path",{d:"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"}),(0,e.jsx)("polyline",{points:"15 3 21 3 21 9"}),(0,e.jsx)("line",{x1:"10",y1:"14",x2:"21",y2:"3"})]})}),(0,e.jsx)("button",{type:"button",className:"plm-diff-act-btn",title:"\u5173\u95ED (Esc)","aria-label":"\u5173\u95ED\u9605\u8BFB\u7A97\u53E3",onClick:()=>ae(!1),children:"\u2715"})]})]}),(0,e.jsx)("div",{className:"plm-qv-body",children:be==="preview"?(0,e.jsx)(va,{text:de,currentPath:pe,fileMetaMap:kn,resolvedLinks:B,activeAnchor:V,onNavigateLink:Bn}):(0,e.jsx)("textarea",{className:"plm-qv-editor",value:de,onChange:a=>Ie(a.target.value)})})]})})]})]}),(b||q)&&(0,e.jsxs)("div",{className:`plm-toast ${q?"is-error":""}`,role:"status",children:[(0,e.jsx)("span",{style:{flex:1},children:q||b}),(0,e.jsx)("button",{type:"button",className:"plm-toast-close",onClick:()=>{y(""),N("")},children:"\u2715"})]}),ke==="import"&&(0,e.jsx)(kt,{initialBodyId:n,onClose:()=>Xe(""),onCompleted:()=>he(n)}),(ke==="organize"||ke==="bodies")&&(0,e.jsx)("div",{className:"plm-modal-backdrop",onMouseDown:a=>{_e.current=a.target===a.currentTarget},onClick:a=>{_e.current&&a.target===a.currentTarget&&Xe(""),_e.current=!1},children:(0,e.jsxs)("div",{className:`plm-modal plm-org-modal ${ke==="organize"?"plm-modal-wide":""}`,onMouseDown:a=>a.stopPropagation(),onClick:a=>a.stopPropagation(),onKeyDown:a=>a.stopPropagation(),children:[(0,e.jsxs)("div",{className:"plm-modal-head",children:[(0,e.jsxs)("div",{className:"plm-modal-head-row",children:[(0,e.jsx)("span",{className:"plm-modal-title",children:ke==="organize"?"\u6574\u7406\u8BB0\u5FC6":"\u7BA1\u7406\u8BB0\u5FC6 AI"}),(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>Xe(""),children:"\u5173\u95ED"})]}),ke==="organize"&&(0,e.jsx)("div",{className:"plm-tabs",children:[["history",`AI \u6DF1\u5EA6\u6574\u7406${Zn.length>0?` (${Zn.length})`:""}`],["audit",`\u4EBA\u8BBE\u6839\u56E0\u8BCA\u65AD${an.some(a=>a.status==="pending_review")?" \xB7 \u5F85\u5BA1":tn.length>0?` (${tn.length})`:""}`],["lint","\u5065\u5EB7\u4F53\u68C0\u4E0E\u7EF4\u62A4"]].map(([a,W])=>(0,e.jsx)("button",{className:`plm-tab ${nn===a?"active":""}`,onClick:()=>je(a),children:W},a))}),ke==="bodies"&&(0,e.jsx)("div",{className:"plm-tabs",children:[["list",`\u5DF2\u6709 AI (${m.length})`],["create","\u65B0\u5EFA AI"],["mount","\u63A5\u5165\u672C\u5730\u76EE\u5F55"]].map(([a,W])=>(0,e.jsx)("button",{className:`plm-tab ${Pe===a?"active":""}`,onClick:()=>{Me(),pn(""),Oe(a)},children:W},a))})]}),(0,e.jsxs)("div",{className:"plm-modal-body",children:[ke==="organize"&&q&&(0,e.jsxs)("div",{style:{padding:"10px 12px",borderRadius:8,background:"rgba(220, 38, 38, 0.08)",border:"1px solid rgba(220, 38, 38, 0.28)",color:"var(--plm-danger)",fontSize:12.5,lineHeight:1.6,display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:8},children:[(0,e.jsx)("span",{style:{flex:1},children:q}),(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>N(""),children:"\u5173\u95ED"})]}),ke==="organize"&&!q&&b&&(0,e.jsxs)("div",{style:{padding:"10px 12px",borderRadius:8,background:"var(--plm-surface)",border:"1px solid var(--plm-hairline)",color:"var(--plm-fg-1)",fontSize:12.5,lineHeight:1.6,display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:8},children:[(0,e.jsx)("span",{style:{flex:1},children:b}),(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>y(""),children:"\u5173\u95ED"})]}),ke==="organize"&&nn==="audit"&&(0,e.jsxs)(e.Fragment,{children:[(0,e.jsxs)("div",{className:"plm-org-card",children:[(0,e.jsxs)("div",{className:"plm-view-body",children:["\u7531",(0,e.jsx)("strong",{children:"\u65E0\u8BB0\u5FC6\u72EC\u7ACB\u5DE5\u4F5C\u6A21\u578B"}),"\u68C0\u67E5\u5F53\u524D\u4EBA\u8BBE\u4E0E\u8BB0\u5FC6\uFF1A\u53CD\u5411\u6392\u67E5\u4E3A\u4EC0\u4E48 TA \u4F1A\u90A3\u6837\u8BF4\u8BDD\uFF0C\u79FB\u9664\u6216\u8F6F\u5316\u8FC7\u65F6\u3001\u50F5\u786C\u7684\u89C4\u5219\uFF0C\u751F\u6210\u5F85\u5BA1 Diff \u63D0\u6848\u4F9B\u4F60\u9010\u6587\u4EF6\u52FE\u9009\u91C7\u7EB3\u3002"]}),tn.length>0&&(0,e.jsxs)("details",{style:{fontSize:12.5,color:"var(--plm-fg-2)"},children:[(0,e.jsxs)("summary",{style:{cursor:"pointer",fontWeight:500},children:["\u5DF2\u5173\u8054\u5F85\u5904\u7406\u53CD\u9988\u7EBF\u7D22\uFF08",tn.length," \u6761\uFF0C\u70B9\u6B64\u5C55\u5F00\u6216\u79FB\u9664\uFF09"]}),(0,e.jsx)("div",{className:"plm-rule-list",style:{marginTop:8},children:tn.map(a=>(0,e.jsxs)("div",{className:"plm-rule-item",style:{flexDirection:"row",justifyContent:"space-between",alignItems:"flex-start",padding:"8px 0",gap:10},children:[(0,e.jsxs)("div",{className:"plm-view-body",style:{flex:1},children:[(0,e.jsx)("div",{children:a.issue}),a.context&&(0,e.jsxs)("div",{className:"plm-view-meta",style:{marginTop:2},children:["\u8BED\u5883\uFF1A",a.context]}),a.evidenceSnapshot?.turns?.length>0&&(0,e.jsxs)("details",{className:"plm-view-meta",style:{marginTop:4},children:[(0,e.jsxs)("summary",{style:{cursor:"pointer"},children:["\u6848\u53D1\u73B0\u573A\u8BC1\u636E\uFF08",a.evidenceSnapshot.turns.length," \u6761\u539F\u8BDD",a.evidenceSnapshot.recalledPaths?.length?` \xB7 \u53EC\u56DE ${a.evidenceSnapshot.recalledPaths.length} \u4EFD\u8BB0\u5FC6`:"","\uFF09"]}),(0,e.jsxs)("div",{style:{marginTop:4,padding:"6px 8px",borderRadius:6,background:"var(--plm-bg)",display:"flex",flexDirection:"column",gap:3},children:[a.evidenceSnapshot.turns.map((W,Y)=>(0,e.jsxs)("div",{style:{fontSize:11.5,lineHeight:1.5},children:[(0,e.jsxs)("strong",{children:[W.role==="user"?"\u7528\u6237":"AI","\uFF1A"]}),W.text]},Y)),a.evidenceSnapshot.recalledPaths?.length>0&&(0,e.jsxs)("div",{style:{fontSize:11,fontFamily:"var(--plm-mono)",marginTop:2},children:["\u53EC\u56DE\uFF1A",a.evidenceSnapshot.recalledPaths.join(", ")]})]})]})]}),(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:async()=>{await F("curator:deleteFeedback",{bodyId:n,id:a.id}),he(n)},children:"\u79FB\u9664"})]},a.id))})]})]}),(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:10,fontSize:12.5,color:"var(--plm-fg-2)"},children:[(0,e.jsx)("span",{children:"\u6512\u6EE1\u51E0\u6761\u53CD\u9988\u540E\u7531\u65E0\u8BB0\u5FC6\u6A21\u578B\u81EA\u52A8\u751F\u6210\u5F85\u5BA1\u8BCA\u65AD\uFF080 \u8868\u793A\u4EC5\u624B\u52A8\uFF09"}),(0,e.jsx)("input",{type:"number",min:0,max:20,className:"plm-input",style:{width:72,padding:"4px 8px",textAlign:"center"},defaultValue:l?.settings?.personaAuditThreshold??3,onBlur:async a=>{let W=Math.max(0,Math.min(20,Math.floor(Number(a.target.value)||0)));if(W!==(l?.settings?.personaAuditThreshold??3))try{await F("settings:update",{personaAuditThreshold:W}),y(W>0?`\u5DF2\u8BBE\u7F6E\u6512\u6EE1 ${W} \u6761\u53CD\u9988\u81EA\u52A8\u751F\u6210\u65E0\u8BB0\u5FC6\u6839\u56E0\u8BCA\u65AD\u65B9\u6848`:"\u5DF2\u5173\u95ED\u81EA\u52A8\u6839\u56E0\u8BCA\u65AD\uFF0C\u4EC5\u4FDD\u7559\u624B\u52A8\u89E6\u53D1"),await he(n)}catch(Y){N(Y.message)}}},`threshold-${l?.settings?.personaAuditThreshold??3}`)]}),(0,e.jsxs)("label",{className:"plm-field",children:[(0,e.jsx)("span",{className:"plm-field-label",children:"\u89C9\u5F97 TA \u6700\u8FD1\u54EA\u91CC\u8BF4\u8BDD\u522B\u626D\u6216\u4E0D\u8212\u670D\uFF1F\uFF08\u53EF\u9009\uFF0C\u7559\u7A7A\u4E5F\u4F1A\u4E3B\u52A8\u6392\u67E5\u50F5\u786C\u89C4\u5219\uFF09"}),(0,e.jsx)("textarea",{className:"plm-textarea",rows:3,placeholder:"\u4F8B\u5982\uFF1A\u6700\u8FD1\u804A\u65E5\u5E38\u65F6\u592A\u7231\u7ED9\u5EFA\u8BAE\u548C\u8BF4\u6559\u4E86\uFF0C\u6216\u8005\u8BED\u6C14\u592A\u7AEF\u7740\u4E0D\u591F\u81EA\u7136\u2026",value:pt,onChange:a=>on(a.target.value)})]}),Gn.length>0&&(0,e.jsxs)("details",{style:{fontSize:12.5,color:"var(--plm-fg-2)"},children:[(0,e.jsxs)("summary",{style:{cursor:"pointer"},children:["\u9644\u52A0\u6700\u8FD1\u5BF9\u8BDD\u4F9B\u5BF9\u7167\u5206\u6790\uFF08\u5DF2\u9009 ",In.size," \u6761\uFF0C\u6700\u591A 3 \u6761\uFF09"]}),(0,e.jsx)("div",{style:{marginTop:10,display:"flex",flexDirection:"column",gap:4,maxHeight:150,overflowY:"auto"},children:Gn.map(a=>{let W=In.has(a.id);return(0,e.jsxs)("label",{style:{display:"flex",alignItems:"center",gap:8,padding:"4px 6px",cursor:"pointer"},children:[(0,e.jsx)("input",{type:"checkbox",checked:W,disabled:!W&&In.size>=3,onChange:()=>{ct(Y=>{let K=new Set(Y);return K.has(a.id)?K.delete(a.id):K.size<3&&K.add(a.id),K})}}),(0,e.jsx)("span",{style:{overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},children:a.title})]},a.id)})})]}),(0,e.jsxs)("div",{style:{display:"flex",gap:12,alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",paddingTop:4},children:[(0,e.jsxs)("label",{style:{display:"inline-flex",alignItems:"center",gap:8,fontSize:12.5,color:"var(--plm-fg-2)"},children:[(0,e.jsx)("span",{children:"\u5DE5\u4F5C\u6A21\u578B"}),(0,e.jsxs)("select",{className:"plm-select",style:{width:"auto",padding:"6px 10px"},value:hn,onChange:a=>s(a.target.value),children:[(0,e.jsx)("option",{value:"__default__",children:Mn.defaultSelection?`\u9ED8\u8BA4\uFF08${Mn.defaultSelection.model}\uFF09`:"\u5F53\u524D\u9ED8\u8BA4\u6A21\u578B"}),(Mn.options||[]).filter(a=>!a.isDefault).map(a=>(0,e.jsx)("option",{value:`${a.provider}::${a.model}`,children:a.label},`${a.provider}::${a.model}`))]})]}),(0,e.jsx)("button",{className:"plm-btn plm-btn-primary",disabled:Ne,onClick:async()=>{ue(!0),N("");try{let a=null;if(hn!=="__default__"){let[Y,K]=hn.split("::");Y&&K&&(a={provider:Y,model:K})}let W=await F("curator:runAudit",{bodyId:n,userNote:pt,dshSessionIds:[...In],modelOverride:a,applyMode:"proposal"});on(""),ct(new Set),y(W.status==="pending_review"?`\u5DF2\u751F\u6210\u65E0\u8BB0\u5FC6\u6839\u56E0\u8BCA\u65AD\u65B9\u6848\uFF0C\u8BF7\u786E\u8BA4 Diff \u540E\u91C7\u7EB3\uFF1A${W.summary}`:`\u8BCA\u65AD\u5B8C\u6210\uFF1A${W.summary}`),await he(n)}catch(a){N(a.message)}finally{ue(!1)}},children:Ne?"\u6B63\u5728\u6392\u67E5\u6839\u56E0\u2026":"\u5206\u6790\u6839\u56E0\u5E76\u4F18\u5316"})]}),an.length>0&&(0,e.jsxs)("div",{style:{borderTop:"1px solid var(--plm-hairline)",paddingTop:16},children:[(0,e.jsx)("div",{className:"plm-field-label",style:{marginBottom:8},children:"\u6700\u8FD1\u8BCA\u65AD\u62A5\u544A\u4E0E\u5F85\u5BA1\u65B9\u6848"}),(0,e.jsx)("div",{className:"plm-rule-list",children:an.slice(0,6).map(a=>{let W=a.status==="pending_review",Y=W?"\u5F85\u5BA1\u9605":a.status==="applied"?"\u5DF2\u91C7\u7EB3":a.status==="rejected"?"\u5DF2\u9A73\u56DE":a.status==="no_changes"?"\u65E0\u9700\u53D8\u66F4":"\u5DF2\u5E94\u7528",K=H=>H==="delete"||H==="remove"?"\u79FB\u9664":H==="soften"?"\u8F6F\u5316":H==="reframe"?"\u91CD\u5851":H==="demote"?"\u4E0B\u6C89":H==="create"?"\u65B0\u5EFA":"\u91CD\u7EC4",Be=H=>H==="create"?"\u65B0\u5EFA":H==="patch"?"\u7CBE\u51C6\u5C40\u90E8\u4FEE\u8BA2":"\u6574\u4F53\u91CD\u6784",Ye=new Set(vn[a.id]||[]),Nn=(a.proposedUpdates||[]).map(H=>H.path),Ve=Nn.filter(H=>!Ye.has(H)),Ke=H=>({rigid_rule:"\u50F5\u786C\u6307\u4EE4",rule_conflict:"\u89C4\u5219\u51B2\u7A81",stale_label:"\u8FC7\u65F6\u6807\u7B7E",example_bias:"\u793A\u4F8B\u504F\u7F6E",prompt_interaction:"\u6846\u67B6\u53E0\u52A0"})[H]||"";return(0,e.jsxs)("div",{className:"plm-rule-item",style:{gap:8},children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10,flexWrap:"wrap"},children:[(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:6,flexWrap:"wrap"},children:[(0,e.jsx)("strong",{style:{fontSize:13.5},children:a.summary}),(0,e.jsx)("span",{className:"plm-pill",children:Y}),a.auditorIsolation==="stateless-no-memory"&&(0,e.jsx)("span",{className:"plm-pill",children:"\u65E0\u8BB0\u5FC6\u72EC\u7ACB\u5BA1\u8BA1"}),a.trigger==="auto_threshold"&&(0,e.jsx)("span",{className:"plm-pill",children:"\u6512\u6EE1\u81EA\u52A8\u89E6\u53D1"})]}),(0,e.jsx)("span",{style:{fontSize:11.5,color:"var(--plm-fg-3)",fontFamily:"var(--plm-mono)",flexShrink:0},children:a.createdAt?.slice(0,10)})]}),a.guardrail&&!a.guardrail.passed&&(0,e.jsxs)("div",{style:{fontSize:12,color:"var(--plm-danger)",padding:"6px 10px",borderRadius:6,background:"var(--plm-surface)"},children:["\u53CD\u7981\u4EE4\u5B88\u536B\u63D0\u793A\uFF1A",a.guardrail.warnings.join("\uFF1B")]}),(a.rootCauses||[]).map((H,Ze)=>(0,e.jsxs)("div",{style:{fontSize:12.5,color:"var(--plm-fg-2)",padding:"6px 10px",borderRadius:8,background:"var(--plm-surface)"},children:[(0,e.jsxs)("span",{style:{fontFamily:"var(--plm-mono)",fontSize:11.5,color:"var(--plm-fg-3)"},children:[H.file,H.lineRange?` (${H.lineRange})`:""]})," ",H.verified&&(0,e.jsx)("span",{className:"plm-pill",style:{fontSize:10.5,marginRight:4},children:"\u539F\u6587\u5DF2\u6838\u9A8C"}),Ke(H.causeCategory)&&(0,e.jsx)("span",{className:"plm-pill",style:{fontSize:10.5,marginRight:4},children:Ke(H.causeCategory)}),(H.exactQuote||H.quote)&&(0,e.jsxs)("span",{children:["\u300C",H.exactQuote||H.quote,"\u300D\u2014 "]}),(0,e.jsx)("span",{children:H.causalChain||H.reason})]},Ze)),(a.changes||[]).length>0&&(0,e.jsx)("div",{style:{display:"flex",gap:6,flexWrap:"wrap",marginTop:2},children:a.changes.map((H,Ze)=>(0,e.jsxs)("span",{className:"plm-pill",children:[K(H.type)," \xB7 ",H.file,"\uFF1A",H.explanation]},Ze))}),W&&(a.proposedUpdates||[]).length>0&&(0,e.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:6,marginTop:4},children:[a.inspectedExtraFiles?.length>0&&(0,e.jsxs)("div",{style:{fontSize:11.5,color:"var(--plm-fg-3)"},children:["\u672C\u6B21\u5BA1\u8BA1\u989D\u5916\u8DE8\u6587\u4EF6\u53D6\u8BC1\uFF1A",a.inspectedExtraFiles.join("\u3001")]}),a.proposedUpdates.map((H,Ze)=>{let i=!Ye.has(H.path);return(0,e.jsxs)("details",{open:Ze===0,style:{fontSize:12,background:"var(--plm-surface)",padding:"8px 10px",borderRadius:8,opacity:i?1:.55},children:[(0,e.jsxs)("summary",{style:{cursor:"pointer",display:"flex",alignItems:"center",gap:6,flexWrap:"wrap"},children:[(0,e.jsx)("input",{type:"checkbox",checked:i,onClick:S=>S.stopPropagation(),onChange:()=>{qn(S=>{let M=new Set(S[a.id]||[]);return M.has(H.path)?M.delete(H.path):M.add(H.path),{...S,[a.id]:[...M]}})}}),H.fileRole&&(0,e.jsx)("span",{className:"plm-pill",style:{fontSize:10.5},children:H.fileRole}),(0,e.jsx)("span",{className:"plm-pill",style:{fontSize:10.5},children:Be(H.action)}),(0,e.jsx)("span",{style:{fontFamily:"var(--plm-mono)",fontWeight:600},children:H.path}),(0,e.jsxs)("span",{style:{color:"var(--plm-fg-3)"},children:["\uFF08",H.charDelta>=0?`+${H.charDelta}`:H.charDelta," \u5B57\u7B26 \xB7 \u5220 ",H.removedLines?.length||0," / \u589E ",H.addedLines?.length||0," \u884C\uFF09"]})]}),H.reason&&(0,e.jsxs)("div",{style:{marginTop:6,fontSize:12,color:"var(--plm-fg-2)"},children:["\u539F\u56E0\uFF1A",H.reason]}),(0,e.jsxs)("div",{style:{marginTop:6,display:"flex",flexDirection:"column",gap:2,fontFamily:"var(--plm-mono)",fontSize:11.5},children:[(H.removedLines||[]).slice(0,12).map((S,M)=>(0,e.jsxs)("div",{style:{color:"#dc2626"},children:["- ",S]},`r-${M}`)),(H.addedLines||[]).slice(0,12).map((S,M)=>(0,e.jsxs)("div",{style:{color:"#15803d"},children:["+ ",S]},`a-${M}`))]})]},Ze)}),(0,e.jsxs)("div",{style:{display:"flex",gap:8,justifyContent:"flex-end",marginTop:4},children:[(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",disabled:Ne,onClick:async()=>{ue(!0);try{await F("curator:rejectAuditReport",{bodyId:n,reportId:a.id}),y("\u5DF2\u9A73\u56DE\u8BE5\u6839\u56E0\u8BCA\u65AD\u63D0\u6848"),await he(n)}catch(H){N(H.message)}finally{ue(!1)}},children:"\u9A73\u56DE"}),(0,e.jsxs)("button",{className:"plm-btn plm-btn-primary plm-btn-sm",disabled:Ne||Ve.length===0,onClick:async()=>{ue(!0);try{await F("curator:applyAuditReport",{bodyId:n,reportId:a.id,selectedPaths:Ve}),y(`\u5DF2\u91C7\u7EB3\u6240\u9009 ${Ve.length} \u4EFD\u6587\u4EF6\u7684\u6839\u56E0\u677E\u7ED1\u65B9\u6848\uFF08\u65E7\u6838\u5FC3\u6587\u4EF6\u5DF2\u81EA\u52A8\u5F52\u6863\uFF09`),await he(n)}catch(H){N(H.message)}finally{ue(!1)}},children:["\u91C7\u7EB3\u6240\u9009\uFF08",Ve.length,"/",Nn.length,"\uFF09"]})]})]})]},a.id)})})]})]}),ke==="organize"&&nn==="lint"&&(0,e.jsxs)(e.Fragment,{children:[He?(0,e.jsxs)("div",{className:"plm-org-card",children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12},children:[(0,e.jsxs)("div",{children:[(0,e.jsxs)("div",{className:"plm-imp-h2",children:["\u8BB0\u5FC6\u5E93\u5065\u5EB7\u8BC4\u5206\uFF1A",He.score," / 100"]}),(0,e.jsx)("div",{className:"plm-view-meta",style:{marginTop:2},children:He.issues.length===0?"\u5168\u90E8\u8BB0\u5FC6\u6587\u4EF6\u7ED3\u6784\u4E0E\u94FE\u63A5\u89C4\u8303\u826F\u597D":`\u68C0\u6D4B\u5230 ${He.issues.length} \u9879\u53EF\u4F18\u5316\u9879`})]}),(0,e.jsxs)("div",{style:{display:"flex",gap:8},children:[(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",disabled:Ne,onClick:async()=>{Hn(await F("memory:lint",{bodyId:n}))},children:"\u91CD\u65B0\u68C0\u67E5"}),He.issues.some(a=>a.fixable)&&(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-primary plm-btn-sm",disabled:Ne,onClick:async()=>{let a=await F("memory:autoFixLint",{bodyId:n});Hn(a.after),y("\u5DF2\u81EA\u52A8\u4FEE\u590D\u683C\u5F0F\u95EE\u9898"),he(n)},children:"\u4E00\u952E\u81EA\u52A8\u4FEE\u590D"})]})]}),(0,e.jsx)("div",{className:"plm-health-bar",children:(0,e.jsx)("div",{className:`plm-health-fill ${He.score<60?"is-danger":He.score<85?"is-warn":""}`,style:{width:`${Math.max(4,Math.min(100,He.score))}%`}})}),He.issues.length>0&&(0,e.jsx)("div",{className:"plm-rule-list",children:He.issues.map(a=>(0,e.jsxs)("div",{className:"plm-rule-item",style:{fontSize:13,padding:"9px 0",flexDirection:"row",justifyContent:"space-between",alignItems:"center",gap:10},children:[(0,e.jsx)("span",{className:"plm-view-body",children:a.message}),(0,e.jsxs)("div",{style:{display:"inline-flex",alignItems:"center",gap:6,flexShrink:0},children:[a.path&&(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",onClick:()=>{Xe(""),ln(a.path)},children:"\u67E5\u770B"}),(0,e.jsx)("span",{className:"plm-pill",style:{fontSize:11},children:a.fixable?"\u53EF\u81EA\u52A8\u4FEE\u590D":"\u9700\u624B\u52A8\u5904\u7406"})]})]},a.id))})]}):(0,e.jsx)("div",{className:"plm-view-meta",style:{padding:"20px 0"},children:"\u6B63\u5728\u68C0\u67E5\u8BB0\u5FC6\u683C\u5F0F\u2026"}),(0,e.jsxs)("div",{className:"plm-org-card",style:{flexDirection:"row",alignItems:"center",justifyContent:"space-between",gap:16},children:[(0,e.jsxs)("div",{children:[(0,e.jsx)("div",{className:"plm-imp-h2",children:"\u6DF7\u5408\u68C0\u7D22\u7D22\u5F15\u7EF4\u62A4"}),(0,e.jsx)("div",{className:"plm-view-meta",style:{marginTop:2},children:"\u82E5\u624B\u52A8\u4FEE\u6539\u4E86\u672C\u5730 Markdown \u76EE\u5F55\u6216\u68C0\u7D22\u547D\u4E2D\u5F02\u5E38\uFF0C\u53EF\u5168\u91CF\u91CD\u5EFA SQLite FTS5 \u4E0E\u56FE\u8C31\u5173\u8054\u7D22\u5F15\u3002"})]}),(0,e.jsx)("button",{type:"button",className:"plm-btn plm-btn-sm",style:{flexShrink:0},disabled:Ne,onClick:async()=>{ue(!0);try{await F("memory:rebuildIndex",{bodyId:n}),y("\u5DF2\u5B8C\u6210\u6DF7\u5408\u68C0\u7D22\u7D22\u5F15\u91CD\u5EFA"),await he(n)}catch(a){N(a.message)}finally{ue(!1)}},children:Ne?"\u91CD\u5EFA\u4E2D\u2026":"\u91CD\u5EFA\u68C0\u7D22\u7D22\u5F15"})]})]}),ke==="organize"&&nn==="history"&&(0,e.jsxs)(e.Fragment,{children:[(0,e.jsxs)("div",{className:"plm-org-card",children:[(0,e.jsxs)("div",{className:"plm-view-body",children:[(0,e.jsx)("strong",{children:"AI \u6DF1\u5EA6\u6574\u7406\uFF08Worktree \u6C99\u7BB1\uFF09"}),"\u79BB\u7EBF\u63D0\u70BC\u8FD1\u671F\u5BF9\u8BDD\u4E8B\u5B9E\u3001\u8865\u9F50\u8DE8\u6587\u4EF6\u53CC\u5411\u94FE\u63A5\u5E76\u5F52\u6863\u8FC7\u65F6\u4E8B\u4EF6\uFF0C\u9ED8\u8BA4\u751F\u6210\u5F85\u5BA1\u53D8\u66F4\u4F9B\u4F60\u786E\u8BA4\uFF1B",(0,e.jsx)("strong",{children:"\u4EC5\u683C\u5F0F\u89C4\u8303\u6574\u7406"}),"\u96F6 Token \u6D88\u8017\u3002"]}),(0,e.jsx)("input",{className:"plm-input",placeholder:"\u53EF\u9009\uFF1A\u672C\u6B21 AI \u6DF1\u5EA6\u6574\u7406\u91CD\u70B9\u5173\u6CE8\u7684\u65B9\u5411\uFF08\u5982\uFF1A\u5408\u5E76\u91CD\u590D\u9879\u76EE\u7B14\u8BB0\u3001\u8865\u9F50\u4EBA\u7269\u5173\u8054\u94FE\u63A5\u2026\uFF09",value:$e,onChange:a=>Xn(a.target.value),disabled:Ne}),(0,e.jsxs)("div",{style:{display:"flex",gap:8,justifyContent:"flex-end",flexWrap:"wrap"},children:[(0,e.jsx)("button",{className:"plm-btn plm-btn-subtle plm-btn-sm",disabled:Ne,onClick:async()=>{ue(!0),N("");try{await F("dream:run",{bodyId:n,forceLintOnly:!0,mergePolicy:"auto"}),y("\u5DF2\u5B8C\u6210\u79BB\u7EBF\u683C\u5F0F\u89C4\u8303\u6574\u7406"),await he(n)}catch(a){N(a.message)}finally{ue(!1)}},children:"\u4EC5\u683C\u5F0F\u89C4\u8303\u6574\u7406"}),(0,e.jsx)("button",{className:"plm-btn plm-btn-primary plm-btn-sm",disabled:Ne,onClick:async()=>{ue(!0),N("");try{let a=null;if(hn!=="__default__"){let[Y,K]=hn.split("::");Y&&K&&(a={provider:Y,model:K})}let W=await F("dream:run",{bodyId:n,forceLintOnly:!1,mergePolicy:"review",focusPrompt:$e.trim(),modelOverride:a});Xn(""),y(W.status==="pending_review"?"AI \u6DF1\u5EA6\u6574\u7406\u5DF2\u751F\u6210\u5F85\u786E\u8BA4\u53D8\u66F4\uFF0C\u8BF7\u5C55\u5F00 Diff \u5BA1\u9605":`AI \u6DF1\u5EA6\u6574\u7406\u5B8C\u6210\uFF1A${W.summary||W.status}`),await he(n)}catch(a){N(a.message)}finally{ue(!1)}},children:Ne?"AI \u6DF1\u5EA6\u6574\u7406\u4E2D\u2026":"\u8FD0\u884C AI \u6DF1\u5EA6\u6574\u7406"})]})]}),A.length===0?(0,e.jsx)("div",{style:{color:"var(--plm-fg-3)",padding:"28px 0",fontSize:13},children:"\u6682\u65E0\u6574\u7406\u8BB0\u5F55\u3002"}):(0,e.jsx)("div",{className:"plm-rule-list",children:A.map(a=>{let W=fe===a.id;return(0,e.jsxs)("div",{className:"plm-rule-item",style:{gap:6},children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10,flexWrap:"wrap"},children:[(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap"},children:[(0,e.jsx)("strong",{style:{fontSize:13.5},children:a.summary||a.id}),(0,e.jsx)("span",{className:"plm-pill",children:a.status==="merged"?"\u5DF2\u5408\u5E76":a.status==="pending_review"?"\u5F85\u786E\u8BA4":a.status==="no_changes"?"\u65E0\u9700\u53D8\u66F4":a.status}),(0,e.jsx)("span",{className:"plm-pill",style:{fontSize:11},children:a.trigger==="lint_only"?"\u683C\u5F0F\u89C4\u8303":"AI \u6DF1\u5EA6\u6574\u7406"})]}),(0,e.jsxs)("div",{style:{display:"flex",gap:6},children:[(a.files?.length>0||a.factChanges?.length>0)&&(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>St(W?"":a.id),children:W?"\u6536\u8D77\u53D8\u66F4":`\u67E5\u770B\u53D8\u66F4 (${a.files?.length||0})`}),a.status==="pending_review"&&(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("button",{className:"plm-btn plm-btn-danger plm-btn-sm",onClick:async()=>{await F("dream:reject",{bodyId:n,runId:a.id}),he(n)},children:"\u653E\u5F03"}),(0,e.jsx)("button",{className:"plm-btn plm-btn-primary plm-btn-sm",onClick:async()=>{await F("dream:approve",{bodyId:n,runId:a.id}),he(n)},children:"\u5E94\u7528"})]})]})]}),(0,e.jsxs)("div",{style:{fontSize:12,color:"var(--plm-fg-3)"},children:["\u66F4\u65B0 ",a.files?.length||0," \u7BC7\u8BB0\u5FC6",a.factChanges?.length>0?` \xB7 \u65F6\u5E8F\u4E8B\u5B9E\u53D8\u66F4 ${a.factChanges.length} \u6761`:"",a.finishedAt?` \xB7 ${a.finishedAt.slice(0,16).replace("T"," ")}`:""]}),W&&(0,e.jsx)("div",{style:{marginTop:4,display:"flex",flexDirection:"column",gap:6},children:(a.files||[]).map((Y,K)=>(0,e.jsxs)("div",{style:{background:"var(--plm-surface)",borderRadius:8,padding:"8px 10px",fontFamily:"var(--plm-mono)",fontSize:11.5},children:[(0,e.jsxs)("div",{style:{fontWeight:600,marginBottom:4},children:[Y.path," (+",Y.additions||0," / -",Y.deletions||0,")"]}),(Y.hunks||[]).slice(0,3).flatMap(Be=>Be.lines||[]).slice(0,20).map((Be,Ye)=>(0,e.jsxs)("div",{style:{color:Be.type==="add"?"#15803d":Be.type==="del"?"#dc2626":"var(--plm-fg-3)"},children:[Be.type==="add"?"+":Be.type==="del"?"-":" "," ",Be.content]},Ye))]},K))})]},a.id)})})]}),ke==="bodies"&&Pe==="list"&&(0,e.jsxs)(e.Fragment,{children:[we&&mn>0&&(0,e.jsxs)("div",{className:"plm-danger-box",children:[(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center"},children:[(0,e.jsx)("strong",{style:{fontSize:14.5,color:"var(--plm-danger)"},children:mn===1?`\u786E\u8BA4\u5220\u9664\u300C${we.name}\u300D\uFF1F\uFF08\u7B2C 1/2 \u6B65\uFF09`:`\u6700\u7EC8\u786E\u8BA4\uFF1A\u8F93\u5165\u540D\u79F0\u4EE5\u5220\u9664\u300C${we.name}\u300D\uFF08\u7B2C 2/2 \u6B65\uFF09`}),(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:Me,children:"\u53D6\u6D88"})]}),mn===1?(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("div",{style:{fontSize:12.5,color:"var(--plm-fg-2)",fontFamily:"var(--plm-mono)",wordBreak:"break-all"},children:we.memoryDir}),we.mounted?(0,e.jsx)("div",{style:{fontSize:12.2,color:"var(--plm-fg-2)"},children:"\u8BE5\u76EE\u5F55\u4E3A\u5916\u90E8\u63A5\u5165\uFF0C\u4EC5\u4ECE\u5217\u8868\u79FB\u9664\uFF0C\u4E0D\u4F1A\u5220\u9664\u78C1\u76D8\u4E0A\u7684\u539F\u59CB\u6587\u4EF6\u5939\u3002"}):(0,e.jsxs)("label",{style:{display:"inline-flex",alignItems:"center",gap:8,fontSize:13,cursor:"pointer"},children:[(0,e.jsx)("input",{type:"checkbox",checked:xn,onChange:a=>wn(a.target.checked)}),(0,e.jsx)("span",{children:"\u540C\u65F6\u6C38\u4E45\u5220\u9664\u78C1\u76D8\u4E0A\u7684\u8BB0\u5FC6\u6587\u4EF6\u4E0E\u5386\u53F2\uFF08\u4E0D\u53EF\u6062\u590D\uFF09"})]}),(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"flex-end",gap:8},children:[(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:Me,children:"\u4FDD\u7559"}),(0,e.jsx)("button",{className:"plm-btn plm-btn-danger-solid plm-btn-sm",onClick:()=>Dn(2),children:"\u4E0B\u4E00\u6B65\u786E\u8BA4"})]})]}):(0,e.jsxs)(e.Fragment,{children:[(0,e.jsxs)("div",{style:{fontSize:13,color:"var(--plm-fg)",lineHeight:1.6},children:["\u8BF7\u8F93\u5165\u5B8C\u6574\u7684\u540D\u79F0 ",(0,e.jsx)("strong",{children:we.name})," \u5B8C\u6210\u5220\u9664",xn?"\uFF08\u5C06\u540C\u65F6\u5220\u9664\u672C\u5730\u6587\u4EF6\uFF09":"\uFF08\u4FDD\u7559\u672C\u5730\u6587\u4EF6\uFF09","\uFF1A"]}),(0,e.jsx)("input",{className:"plm-input",style:{background:"var(--plm-bg)"},placeholder:`\u8F93\u5165\uFF1A${we.name}`,value:Ue,onChange:a=>Yn(a.target.value),autoFocus:!0}),(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"flex-end",gap:8},children:[(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>Dn(1),children:"\u4E0A\u4E00\u6B65"}),(0,e.jsx)("button",{className:"plm-btn plm-btn-danger-solid plm-btn-sm",disabled:Ne||Ue.trim()!==we.name,onClick:async()=>{ue(!0);try{let a=await F("bodies:delete",{bodyId:we.id,deleteFiles:xn}),W=we.name;Me(),await en();let Y=we.id===n?a.defaultBodyId||"":n;t(Y),$n(Y),y(`\u5DF2\u5220\u9664\u300C${W}\u300D${a.filesDeleted?"\uFF08\u5DF2\u6E05\u7406\u78C1\u76D8\u6587\u4EF6\uFF09":"\uFF08\u5DF2\u4FDD\u7559\u672C\u5730\u6587\u4EF6\uFF09"}`),await he(Y)}catch(a){N(a.message)}finally{ue(!1)}},children:Ne?"\u5220\u9664\u4E2D\u2026":"\u6C38\u4E45\u5220\u9664"})]})]})]}),m.length===0?(0,e.jsx)("div",{style:{padding:"32px 0",color:"var(--plm-fg-3)",fontSize:13.5},children:"\u6682\u65E0\u8BB0\u5FC6 AI\uFF0C\u5207\u6362\u5230\u300C\u65B0\u5EFA AI\u300D\u521B\u5EFA\u4E00\u4E2A\u3002"}):(0,e.jsx)("div",{className:"plm-rule-list",children:m.map(a=>{let W=Pn===a.id,Y=a.id===n;return(0,e.jsx)("div",{className:"plm-rule-item",children:W?(0,e.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:10},children:[(0,e.jsxs)("div",{style:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10},children:[(0,e.jsx)("input",{className:"plm-input",placeholder:"\u540D\u79F0\uFF08\u5982\uFF1A\u6893\u6E05\u3001\u5DE5\u4F5C\u642D\u6863\uFF09",value:bn,onChange:K=>dn(K.target.value),autoFocus:!0}),(0,e.jsx)("input",{className:"plm-input",placeholder:"\u4E00\u53E5\u8BDD\u7B80\u4ECB\uFF08\u53EF\u9009\uFF09",value:yn,onChange:K=>zn(K.target.value)})]}),(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"flex-end",gap:6},children:[(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>pn(""),children:"\u53D6\u6D88"}),(0,e.jsx)("button",{className:"plm-btn plm-btn-primary plm-btn-sm",disabled:Ne||!bn.trim(),onClick:async()=>{ue(!0);try{await F("bodies:update",{bodyId:a.id,name:bn.trim(),tagline:yn.trim()}),pn(""),await en(),await he(n)}finally{ue(!1)}},children:"\u4FDD\u5B58"})]})]}):(0,e.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",gap:16},children:[(0,e.jsxs)("div",{style:{minWidth:0},children:[(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:8,fontWeight:600,fontSize:14},children:[(0,e.jsx)("span",{className:"plm-dsh-dot",style:{background:a.color||"#2563eb"}}),(0,e.jsx)("span",{children:a.name}),a.isDefault&&(0,e.jsx)("span",{className:"plm-pill plm-pill-ok",children:"\u9ED8\u8BA4"}),a.mounted&&(0,e.jsx)("span",{className:"plm-pill",children:"\u5916\u90E8\u76EE\u5F55"})]}),a.tagline&&(0,e.jsx)("div",{style:{fontSize:12.5,color:"var(--plm-fg-2)",marginTop:3},children:a.tagline}),(0,e.jsx)("div",{style:{fontSize:11.5,color:"var(--plm-fg-3)",fontFamily:"var(--plm-mono)",marginTop:3,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},children:a.memoryDir})]}),(0,e.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:2,flexShrink:0},children:[!Y&&(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>{t(a.id),$n(a.id),Xe("")},children:"\u5207\u6362"}),(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",onClick:()=>{pn(a.id),dn(a.name||""),zn(a.tagline||"")},children:"\u6539\u540D"}),!a.isDefault&&(0,e.jsx)("button",{className:"plm-btn plm-btn-sm",disabled:Ne,onClick:async()=>{ue(!0);try{await F("bodies:update",{bodyId:a.id,setAsDefault:!0}),await en(),await he(n)}finally{ue(!1)}},children:"\u8BBE\u4E3A\u9ED8\u8BA4"}),(0,e.jsx)("button",{className:"plm-btn plm-btn-danger plm-btn-sm",disabled:Ne,onClick:()=>{Un(a),Dn(1),wn(!1),Yn("")},children:"\u5220\u9664"})]})]})},a.id)})})]}),ke==="bodies"&&Pe==="create"&&(0,e.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:16},children:[(0,e.jsxs)("label",{className:"plm-field",children:[(0,e.jsx)("span",{className:"plm-field-label",children:"\u540D\u79F0"}),(0,e.jsx)("input",{className:"plm-input",placeholder:"\u7ED9 TA \u8D77\u4E2A\u540D\u5B57\uFF0C\u5982\uFF1A\u6893\u6E05\u3001\u5DE5\u4F5C\u642D\u6863",value:Vn,onChange:a=>cn(a.target.value),autoFocus:!0})]}),(0,e.jsxs)("label",{className:"plm-field",children:[(0,e.jsx)("span",{className:"plm-field-label",children:"\u4E00\u53E5\u8BDD\u7B80\u4ECB\uFF08\u53EF\u9009\uFF09"}),(0,e.jsx)("input",{className:"plm-input",placeholder:"\u4EC5\u7528\u4E8E\u5C55\u793A\u533A\u5206\uFF0C\u53EF\u7559\u7A7A",value:Jn,onChange:a=>ut(a.target.value)})]}),(0,e.jsxs)("label",{className:"plm-field",children:[(0,e.jsx)("span",{className:"plm-field-label",children:"\u6027\u683C\u4E0E\u6C9F\u901A\u98CE\u683C\uFF08\u53EF\u9009\uFF09"}),(0,e.jsx)("textarea",{className:"plm-textarea",rows:4,placeholder:"\u7559\u7A7A\u5219\u4E0D\u9884\u8BBE\u4EFB\u4F55\u6027\u683C\u9650\u5236\uFF0C\u5B8C\u5168\u4ECE\u65E5\u5E38\u5BF9\u8BDD\u4E2D\u81EA\u7136\u5F62\u6210",value:Kn,onChange:a=>Qn(a.target.value)}),(0,e.jsx)("span",{className:"plm-field-hint",children:"\u521B\u5EFA\u540E\u4F1A\u521D\u59CB\u5316\u5E72\u51C0\u7684\u76EE\u5F55\u6846\u67B6\uFF08MEMORY.md\u3001\u7A7A\u767D persona.md \u4E0E human.md\uFF09\uFF0C\u521D\u59CB\u4E8B\u5B9E\u4E3A 0 \u6761\u3002"})]}),(0,e.jsx)("div",{style:{display:"flex",justifyContent:"flex-end",paddingTop:4},children:(0,e.jsx)("button",{className:"plm-btn plm-btn-primary",disabled:Ne||!Vn.trim(),onClick:async()=>{ue(!0);try{let a=await F("bodies:create",{name:Vn.trim(),tagline:Jn.trim(),personaPrompt:Kn.trim()});cn(""),ut(""),Qn(""),await en(),t(a.bodyId),$n(a.bodyId),Xe(""),y(`\u5DF2\u521B\u5EFA\u300C${a.agentName}\u300D`)}catch(a){N(a.message)}finally{ue(!1)}},children:Ne?"\u521B\u5EFA\u4E2D\u2026":"\u521B\u5EFA\u8BB0\u5FC6 AI"})})]}),ke==="bodies"&&Pe==="mount"&&(0,e.jsxs)("div",{style:{display:"flex",flexDirection:"column",gap:16},children:[(0,e.jsxs)("label",{className:"plm-field",children:[(0,e.jsx)("span",{className:"plm-field-label",children:"\u672C\u5730\u8BB0\u5FC6\u76EE\u5F55\u8DEF\u5F84"}),(0,e.jsx)("input",{className:"plm-input",placeholder:"\u4F8B\u5982\uFF1A~/Desktop/my-memory",value:En,onChange:a=>ft(a.target.value),autoFocus:!0}),(0,e.jsx)("span",{className:"plm-field-hint",children:"\u76F4\u63A5\u63A5\u5165\u672C\u5730\u5DF2\u6709\u7684\u8BB0\u5FC6\u6587\u4EF6\u5939\uFF0C\u4FDD\u7559\u539F\u6709\u7684 Markdown \u6587\u4EF6\u4E0E\u5168\u90E8 Git \u6F14\u5316\u5386\u53F2\u3002"})]}),(0,e.jsxs)("label",{className:"plm-field",children:[(0,e.jsx)("span",{className:"plm-field-label",children:"\u663E\u793A\u540D\u79F0\uFF08\u53EF\u9009\uFF09"}),(0,e.jsx)("input",{className:"plm-input",placeholder:"\u7559\u7A7A\u5219\u81EA\u52A8\u4ECE persona.md \u8BC6\u522B",value:gt,onChange:a=>Tn(a.target.value)})]}),(0,e.jsx)("div",{style:{display:"flex",justifyContent:"flex-end",paddingTop:4},children:(0,e.jsx)("button",{className:"plm-btn plm-btn-primary",disabled:Ne||!En.trim(),onClick:async()=>{ue(!0);try{let a=await F("bodies:mount",{path:En.trim(),name:gt.trim()});ft(""),Tn(""),await en(),t(a.bodyId),$n(a.bodyId),Xe(""),y(`\u5DF2\u63A5\u5165\u672C\u5730\u8BB0\u5FC6\u5E93\u300C${a.agentName}\u300D`)}catch(a){N(a.message)}finally{ue(!1)}},children:Ne?"\u63A5\u5165\u4E2D\u2026":"\u63A5\u5165\u76EE\u5F55"})})]})]})]})})]})}var qe=require("react"),ya=require("react-dom");var J=require("react/jsx-runtime");function Bt(n){let[,t]=(0,qe.useState)(0);(0,qe.useEffect)(()=>{let c=xt(()=>t(x=>x+1));Jt().catch(()=>{}),n&&Rn(n).catch(()=>{});let v=n?Kt(n):()=>{};return()=>{v(),c()}},[n]);let l=wt(),p=l.bodies.find(c=>c.id===l.defaultBodyId)||l.bodies[0];return{state:Vt(n)||{sessionId:n||"__default__",mode:l.defaultMode||"body",locked:!1,bodyId:p?.id||null,bodyName:p?.name||"\u9ED8\u8BA4\u8BB0\u5FC6\u52A9\u624B",bodyColor:p?.color||"#2563eb",lastRecall:null},bodies:l.bodies||[],heroActive:Yt(n)}}function ho(){return(0,J.jsx)("svg",{width:"11",height:"11",viewBox:"0 0 12 12",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:(0,J.jsx)("path",{d:"M3 4.5L6 7.5L9 4.5"})})}function xa({anchorEl:n,placement:t="down",onClose:l,children:p}){let[m,c]=(0,qe.useState)(null),v=(0,qe.useRef)(null);return(0,qe.useEffect)(()=>{if(!n)return;let x=()=>{let k=n.getBoundingClientRect(),g=264,f=t==="down-right"?k.right-g:k.left;f=Math.max(10,Math.min(window.innerWidth-g-10,f)),c(t==="up"?{left:f,bottom:Math.max(10,window.innerHeight-k.top+8),top:"auto"}:{left:f,top:Math.min(window.innerHeight-160,k.bottom+8),bottom:"auto"})};x(),window.addEventListener("resize",x);let w=k=>{n.contains(k.target)||v.current&&v.current.contains(k.target)||l?.()},D=k=>{k.key==="Escape"&&l?.()};return document.addEventListener("mousedown",w),document.addEventListener("keydown",D),()=>{window.removeEventListener("resize",x),document.removeEventListener("mousedown",w),document.removeEventListener("keydown",D)}},[n,t,l]),!m||typeof document>"u"?null:(0,ya.createPortal)((0,J.jsx)("div",{ref:v,className:"plm-dsh-popover",style:{left:m.left,top:m.top,bottom:m.bottom},children:p}),document.body)}function wa({sessionId:n}){let{state:t,bodies:l}=Bt(n),[p,m]=(0,qe.useState)(!1),[c,v]=(0,qe.useState)(!1),[x,w]=(0,qe.useState)(""),D=(0,qe.useRef)(null);(0,qe.useEffect)(()=>(Lt(n,!0),()=>Lt(n,!1)),[n]);let k=async f=>{v(!0),w("");try{await Qt(n,f),m(!1)}catch(C){w(C?.message||"\u5F53\u524D\u5BF9\u8BDD\u5DF2\u9501\u5B9A\uFF0C\u65E0\u6CD5\u5207\u6362"),Rn(n).catch(()=>{})}finally{v(!1)}},g=t.mode==="body"?t.bodyName||"\u8BB0\u5FC6\u52A9\u624B":"\u65E0\u8BB0\u5FC6";return t.locked?(0,J.jsxs)("span",{className:`plm-dsh-readonly ${t.mode==="stateless"?"is-stateless":""}`,title:"\u5BF9\u8BDD\u5DF2\u5F00\u59CB\uFF0C\u5982\u9700\u5207\u6362\u8BF7\u65B0\u5EFA\u5BF9\u8BDD",children:[(0,J.jsx)("span",{className:`plm-dsh-dot ${t.mode==="stateless"?"stateless":""}`,style:t.mode==="body"?{background:t.bodyColor||"#2563eb"}:void 0}),(0,J.jsx)("span",{children:g})]}):(0,J.jsxs)(J.Fragment,{children:[(0,J.jsxs)("button",{ref:D,type:"button",className:`plm-dsh-trigger plm-dsh-trigger-hero ${t.mode==="stateless"?"is-stateless":""}`,onClick:()=>{w(""),en().catch(()=>{}),Rn(n).catch(()=>{}),m(f=>!f)},title:"\u5F00\u59CB\u5BF9\u8BDD\u524D\u53EF\u9009\u62E9\u8BB0\u5FC6 AI \u6216\u65E0\u8BB0\u5FC6",children:[(0,J.jsx)("span",{className:`plm-dsh-dot ${t.mode==="stateless"?"stateless":""}`,style:t.mode==="body"?{background:t.bodyColor||"#2563eb"}:void 0}),(0,J.jsx)("span",{children:g}),(0,J.jsx)(ho,{})]}),p&&(0,J.jsxs)(xa,{anchorEl:D.current,placement:"down",onClose:()=>m(!1),children:[(0,J.jsxs)("div",{className:"plm-dsh-pop-head",children:[(0,J.jsx)("span",{children:"\u9009\u62E9\u8BB0\u5FC6"}),(0,J.jsx)("span",{className:"plm-dsh-pop-sub",children:"\u5F00\u59CB\u5BF9\u8BDD\u540E\u9501\u5B9A"})]}),x&&(0,J.jsx)("div",{className:"plm-dsh-pop-err",children:x}),(0,J.jsx)("div",{className:"plm-dsh-pop-list",children:l.map(f=>{let C=t.mode==="body"&&t.bodyId===f.id;return(0,J.jsxs)("button",{type:"button",disabled:c,className:`plm-dsh-pop-item ${C?"active":""}`,onClick:()=>k({mode:"body",bodyId:f.id}),children:[(0,J.jsx)("span",{className:"plm-dsh-dot",style:{background:f.color||"#2563eb"}}),(0,J.jsxs)("span",{className:"plm-dsh-pop-item-main",children:[(0,J.jsxs)("span",{className:"plm-dsh-pop-item-title",children:[f.name,f.isDefault&&(0,J.jsx)("span",{className:"plm-dsh-mini-badge",children:"\u9ED8\u8BA4"})]}),f.tagline&&(0,J.jsx)("span",{className:"plm-dsh-pop-item-desc",children:f.tagline})]}),C&&(0,J.jsx)("span",{className:"plm-dsh-check",children:"\u2713"})]},f.id)})}),(0,J.jsx)("div",{className:"plm-dsh-pop-divider"}),(0,J.jsxs)("button",{type:"button",disabled:c,className:`plm-dsh-pop-item ${t.mode==="stateless"?"active":""}`,onClick:()=>k({mode:"stateless"}),children:[(0,J.jsx)("span",{className:"plm-dsh-dot stateless"}),(0,J.jsxs)("span",{className:"plm-dsh-pop-item-main",children:[(0,J.jsx)("span",{className:"plm-dsh-pop-item-title",children:"\u65E0\u8BB0\u5FC6"}),(0,J.jsx)("span",{className:"plm-dsh-pop-item-desc",children:"\u7EAF\u5BF9\u8BDD\uFF0C\u4E0D\u8BFB\u53D6\u4E5F\u4E0D\u8BB0\u5F55\u8BB0\u5FC6"})]}),t.mode==="stateless"&&(0,J.jsx)("span",{className:"plm-dsh-check",children:"\u2713"})]})]})]})}function ka({sessionId:n}){let{state:t,heroActive:l}=Bt(n);if(l&&!t.locked)return null;let p=t.mode==="body"?t.bodyName||"\u8BB0\u5FC6\u52A9\u624B":"\u65E0\u8BB0\u5FC6";return(0,J.jsxs)("span",{className:`plm-dsh-readonly ${t.mode==="stateless"?"is-stateless":""}`,title:t.mode==="body"?`\u5F53\u524D\u7531\u300C${p}\u300D\u966A\u4F34\u8BB0\u5FC6\uFF0C\u5982\u9700\u5207\u6362\u8BF7\u65B0\u5EFA\u5BF9\u8BDD`:"\u5F53\u524D\u4E3A\u65E0\u8BB0\u5FC6\u5BF9\u8BDD\uFF0C\u5982\u9700\u542F\u7528\u8BB0\u5FC6\u8BF7\u65B0\u5EFA\u5BF9\u8BDD",children:[(0,J.jsx)("span",{className:`plm-dsh-dot ${t.mode==="stateless"?"stateless":""}`,style:t.mode==="body"?{background:t.bodyColor||"#2563eb"}:void 0}),(0,J.jsx)("span",{children:p})]})}function Na({sessionId:n}){let{state:t}=Bt(n),[l,p]=(0,qe.useState)(!1),m=(0,qe.useRef)(null);if((0,qe.useEffect)(()=>{!l||!n||Rn(n).catch(()=>{})},[l,n]),t.mode!=="body")return null;let c=(t.lastRecall?.hitsCount||0)+(t.lastRecall?.factsCount||0);return c===0&&!l?null:(0,J.jsxs)(J.Fragment,{children:[(0,J.jsxs)("button",{ref:m,type:"button",className:"plm-dsh-header-pill",onClick:()=>{n&&Rn(n).catch(()=>{}),p(v=>!v)},title:"\u67E5\u770B\u672C\u8F6E\u60F3\u8D77\u7684\u8BB0\u5FC6",children:[(0,J.jsx)("span",{className:"plm-dsh-dot",style:{background:t.bodyColor||"#2563eb"}}),(0,J.jsxs)("span",{children:["\u60F3\u8D77 ",c," \u6761\u8BB0\u5FC6"]})]}),l&&(0,J.jsxs)(xa,{anchorEl:m.current,placement:"down-right",onClose:()=>p(!1),children:[(0,J.jsx)("div",{className:"plm-dsh-pop-head",children:(0,J.jsxs)("span",{style:{display:"inline-flex",alignItems:"center",gap:6},children:[(0,J.jsx)("span",{className:"plm-dsh-dot",style:{background:t.bodyColor||"#2563eb"}}),t.bodyName," \xB7 \u672C\u8F6E\u8BB0\u5FC6"]})}),(0,J.jsxs)("div",{className:"plm-dsh-recall-list",children:[(t.lastRecall?.facts||[]).map(v=>(0,J.jsxs)("div",{className:"plm-dsh-recall-card",children:[(0,J.jsxs)("div",{className:"plm-dsh-recall-path",children:["\u4E8B\u5B9E \xB7 ",v.subject," \xB7 ",v.predicate]}),(0,J.jsx)("div",{className:"plm-dsh-recall-snippet",children:v.object})]},v.id)),(t.lastRecall?.results||[]).map((v,x)=>(0,J.jsxs)("div",{className:"plm-dsh-recall-card",children:[(0,J.jsxs)("div",{className:"plm-dsh-recall-path",children:[v.linkedVia==="summary->fact"?"\u5173\u8054\u4E8B\u5B9E \xB7 ":v.linkedVia==="fact->summary"?"\u5173\u7CFB\u603B\u7ED3 \xB7 ":"",v.path," (L",v.lineStart,"-",v.lineEnd,")",v.tone?` \xB7 ${v.tone}`:""]}),(0,J.jsx)("div",{className:"plm-dsh-recall-snippet",children:String(v.snippet||"").slice(0,110)})]},`${v.path}:${v.lineStart}:${x}`))]})]})]})}var Sa=`/* Palimpsest \xB7 \u745E\u58EB\u73B0\u4EE3\u4E3B\u4E49\u6781\u7B80\u6392\u7248\u7CFB\u7EDF\uFF08\u514B\u5236\u7559\u767D\u3001\u53BB\u6846\u5316\u8272\u9762\u5C42\u7EA7\u30018px \u7A7A\u95F4\u7F51\u683C\u3001\u96F6 AI \u7D2B\uFF09 */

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
  z-index: 2;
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

@keyframes plm-node-bloom {
  0% {
    opacity: 0;
    transform: scale(0.68);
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
`;var fn=require("react/jsx-runtime"),Ca="palimpsest-memory",Ft="palimpsest",Ma={zh:{panel:"\u8BB0\u5FC6",title:"\u8BB0\u5FC6"},en:{panel:"Memory",title:"Memory"}};function vo(){return(0,fn.jsxs)("svg",{width:"16",height:"16",viewBox:"0 0 16 16",fill:"none",stroke:"currentColor",strokeWidth:"1.4",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[(0,fn.jsx)("rect",{x:"3",y:"2.2",width:"10",height:"11.6",rx:"2"}),(0,fn.jsx)("path",{d:"M5.5 5.6h5"}),(0,fn.jsx)("path",{d:"M5.5 8.2h3.6"}),(0,fn.jsx)("circle",{cx:"6.2",cy:"11",r:"0.9",fill:"currentColor",stroke:"none"}),(0,fn.jsx)("circle",{cx:"9.8",cy:"11",r:"0.9",fill:"currentColor",stroke:"none"}),(0,fn.jsx)("path",{d:"M7.1 11h1.8"})]})}var bo="palimpsest-ui",yo=["slots","locale"];function xo(n){let t=l=>Ma.zh[l]||l;n.locale&&typeof n.locale.register=="function"&&(n.effect(()=>n.locale.register(Ft,Ma),"palimpsest: locale"),typeof n.locale.bind=="function"&&(t=n.locale.bind(Ft))),n.effect(()=>{if(typeof document>"u")return()=>{};let l=document.createElement("style");return l.dataset.palimpsestStyle="true",l.textContent=Sa,document.head.appendChild(l),()=>l.remove()},"palimpsest: styles"),n.effect(()=>{let l=n.locale?{locale:Ft}:{},p=[];return p.push(n.slots.inject("main",()=>n.slots.register({name:"main",key:Ca,...l},Tt))),p.push(n.slots.inject("sidebar.panellist",()=>n.slots.register({name:"sidebar.panellist",id:Ca,order:15,label:()=>t("panel"),...l},vo))),p.push(n.slots.inject("conversation.hero.options",()=>n.slots.register({name:"conversation.hero.options",id:"palimpsest-hero-mode",order:10,inject:m=>({sessionId:m}),...l},wa))),p.push(n.slots.inject("conversation.input.left",()=>n.slots.register({name:"conversation.input.left",id:"palimpsest-composer-mode",order:20,inject:m=>({sessionId:m}),...l},ka))),p.push(n.slots.inject("conversation.session.header.utilities",()=>n.slots.register({name:"conversation.session.header.utilities",id:"palimpsest-header-recall",order:-10,inject:m=>({sessionId:m}),...l},Na))),p.push(n.slots.inject("sidebar.session.action",()=>n.slots.register({name:"sidebar.session.action",id:"palimpsest-selective-import",order:20,...l},na))),()=>{for(let m=p.length-1;m>=0;m-=1)p[m]?.()}},"palimpsest: slots")}

return module.exports; } });
//# sourceMappingURL=client.js.map
