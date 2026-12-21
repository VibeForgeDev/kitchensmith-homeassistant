var ne=globalThis,re=ne.ShadowRoot&&(ne.ShadyCSS===void 0||ne.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,ve=Symbol(),Ze=new WeakMap,H=class{constructor(e,t,i){if(this._$cssResult$=!0,i!==ve)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(re&&e===void 0){let i=t!==void 0&&t.length===1;i&&(e=Ze.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),i&&Ze.set(t,e))}return e}toString(){return this.cssText}},Xe=n=>new H(typeof n=="string"?n:n+"",void 0,ve),m=(n,...e)=>{let t=n.length===1?n[0]:e.reduce((i,s,r)=>i+(a=>{if(a._$cssResult$===!0)return a.cssText;if(typeof a=="number")return a;throw Error("Value passed to 'css' function must be a 'css' function result: "+a+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+n[r+1],n[0]);return new H(t,n,ve)},Qe=(n,e)=>{if(re)n.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of e){let i=document.createElement("style"),s=ne.litNonce;s!==void 0&&i.setAttribute("nonce",s),i.textContent=t.cssText,n.appendChild(i)}},xe=re?n=>n:n=>n instanceof CSSStyleSheet?(e=>{let t="";for(let i of e.cssRules)t+=i.cssText;return Xe(t)})(n):n;var{is:Gt,defineProperty:Yt,getOwnPropertyDescriptor:Vt,getOwnPropertyNames:Jt,getOwnPropertySymbols:Zt,getPrototypeOf:Xt}=Object,oe=globalThis,et=oe.trustedTypes,Qt=et?et.emptyScript:"",ei=oe.reactiveElementPolyfillSupport,U=(n,e)=>n,ke={toAttribute(n,e){switch(e){case Boolean:n=n?Qt:null;break;case Object:case Array:n=n==null?n:JSON.stringify(n)}return n},fromAttribute(n,e){let t=n;switch(e){case Boolean:t=n!==null;break;case Number:t=n===null?null:Number(n);break;case Object:case Array:try{t=JSON.parse(n)}catch{t=null}}return t}},it=(n,e)=>!Gt(n,e),tt={attribute:!0,type:String,converter:ke,reflect:!1,useDefault:!1,hasChanged:it};Symbol.metadata??=Symbol("metadata"),oe.litPropertyMetadata??=new WeakMap;var E=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=tt){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let i=Symbol(),s=this.getPropertyDescriptor(e,i,t);s!==void 0&&Yt(this.prototype,e,s)}}static getPropertyDescriptor(e,t,i){let{get:s,set:r}=Vt(this.prototype,e)??{get(){return this[t]},set(a){this[t]=a}};return{get:s,set(a){let l=s?.call(this);r?.call(this,a),this.requestUpdate(e,l,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??tt}static _$Ei(){if(this.hasOwnProperty(U("elementProperties")))return;let e=Xt(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(U("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(U("properties"))){let t=this.properties,i=[...Jt(t),...Zt(t)];for(let s of i)this.createProperty(s,t[s])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[i,s]of t)this.elementProperties.set(i,s)}this._$Eh=new Map;for(let[t,i]of this.elementProperties){let s=this._$Eu(t,i);s!==void 0&&this._$Eh.set(s,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let i=new Set(e.flat(1/0).reverse());for(let s of i)t.unshift(xe(s))}else e!==void 0&&t.push(xe(e));return t}static _$Eu(e,t){let i=t.attribute;return i===!1?void 0:typeof i=="string"?i:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let i of t.keys())this.hasOwnProperty(i)&&(e.set(i,this[i]),delete this[i]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Qe(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,i){this._$AK(e,i)}_$ET(e,t){let i=this.constructor.elementProperties.get(e),s=this.constructor._$Eu(e,i);if(s!==void 0&&i.reflect===!0){let r=(i.converter?.toAttribute!==void 0?i.converter:ke).toAttribute(t,i.type);this._$Em=e,r==null?this.removeAttribute(s):this.setAttribute(s,r),this._$Em=null}}_$AK(e,t){let i=this.constructor,s=i._$Eh.get(e);if(s!==void 0&&this._$Em!==s){let r=i.getPropertyOptions(s),a=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:ke;this._$Em=s;let l=a.fromAttribute(t,r.type);this[s]=l??this._$Ej?.get(s)??l,this._$Em=null}}requestUpdate(e,t,i,s=!1,r){if(e!==void 0){let a=this.constructor;if(s===!1&&(r=this[e]),i??=a.getPropertyOptions(e),!((i.hasChanged??it)(r,t)||i.useDefault&&i.reflect&&r===this._$Ej?.get(e)&&!this.hasAttribute(a._$Eu(e,i))))return;this.C(e,t,i)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,t,{useDefault:i,reflect:s,wrapped:r},a){i&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,a??t??this[e]),r!==!0||a!==void 0)||(this._$AL.has(e)||(this.hasUpdated||i||(t=void 0),this._$AL.set(e,t)),s===!0&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,r]of this._$Ep)this[s]=r;this._$Ep=void 0}let i=this.constructor.elementProperties;if(i.size>0)for(let[s,r]of i){let{wrapped:a}=r,l=this[s];a!==!0||this._$AL.has(s)||l===void 0||this.C(s,void 0,r,l)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(i=>i.hostUpdate?.()),this.update(t)):this._$EM()}catch(i){throw e=!1,this._$EM(),i}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(e){}firstUpdated(e){}};E.elementStyles=[],E.shadowRootOptions={mode:"open"},E[U("elementProperties")]=new Map,E[U("finalized")]=new Map,ei?.({ReactiveElement:E}),(oe.reactiveElementVersions??=[]).push("2.1.2");var Ce=globalThis,st=n=>n,ae=Ce.trustedTypes,nt=ae?ae.createPolicy("lit-html",{createHTML:n=>n}):void 0,dt="$lit$",C=`lit$${Math.random().toFixed(9).slice(2)}$`,pt="?"+C,ti=`<${pt}>`,M=document,j=()=>M.createComment(""),K=n=>n===null||typeof n!="object"&&typeof n!="function",Te=Array.isArray,ii=n=>Te(n)||typeof n?.[Symbol.iterator]=="function",we=`[ 	
\f\r]`,B=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,rt=/-->/g,ot=/>/g,R=RegExp(`>|${we}(?:([^\\s"'>=/]+)(${we}*=${we}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),at=/'/g,lt=/"/g,ht=/^(?:script|style|textarea|title)$/i,Re=n=>(e,...t)=>({_$litType$:n,strings:e,values:t}),o=Re(1),wi=Re(2),$i=Re(3),L=Symbol.for("lit-noChange"),c=Symbol.for("lit-nothing"),ct=new WeakMap,O=M.createTreeWalker(M,129);function ut(n,e){if(!Te(n)||!n.hasOwnProperty("raw"))throw Error("invalid template strings array");return nt!==void 0?nt.createHTML(e):e}var si=(n,e)=>{let t=n.length-1,i=[],s,r=e===2?"<svg>":e===3?"<math>":"",a=B;for(let l=0;l<t;l++){let d=n[l],p,u,h=-1,x=0;for(;x<d.length&&(a.lastIndex=x,u=a.exec(d),u!==null);)x=a.lastIndex,a===B?u[1]==="!--"?a=rt:u[1]!==void 0?a=ot:u[2]!==void 0?(ht.test(u[2])&&(s=RegExp("</"+u[2],"g")),a=R):u[3]!==void 0&&(a=R):a===R?u[0]===">"?(a=s??B,h=-1):u[1]===void 0?h=-2:(h=a.lastIndex-u[2].length,p=u[1],a=u[3]===void 0?R:u[3]==='"'?lt:at):a===lt||a===at?a=R:a===rt||a===ot?a=B:(a=R,s=void 0);let A=a===R&&n[l+1].startsWith("/>")?" ":"";r+=a===B?d+ti:h>=0?(i.push(p),d.slice(0,h)+dt+d.slice(h)+C+A):d+C+(h===-2?l:A)}return[ut(n,r+(n[t]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),i]},F=class n{constructor({strings:e,_$litType$:t},i){let s;this.parts=[];let r=0,a=0,l=e.length-1,d=this.parts,[p,u]=si(e,t);if(this.el=n.createElement(p,i),O.currentNode=this.el.content,t===2||t===3){let h=this.el.content.firstChild;h.replaceWith(...h.childNodes)}for(;(s=O.nextNode())!==null&&d.length<l;){if(s.nodeType===1){if(s.hasAttributes())for(let h of s.getAttributeNames())if(h.endsWith(dt)){let x=u[a++],A=s.getAttribute(h).split(C),se=/([.?@])?(.*)/.exec(x);d.push({type:1,index:r,name:se[2],strings:A,ctor:se[1]==="."?_e:se[1]==="?"?Se:se[1]==="@"?Ee:P}),s.removeAttribute(h)}else h.startsWith(C)&&(d.push({type:6,index:r}),s.removeAttribute(h));if(ht.test(s.tagName)){let h=s.textContent.split(C),x=h.length-1;if(x>0){s.textContent=ae?ae.emptyScript:"";for(let A=0;A<x;A++)s.append(h[A],j()),O.nextNode(),d.push({type:2,index:++r});s.append(h[x],j())}}}else if(s.nodeType===8)if(s.data===pt)d.push({type:2,index:r});else{let h=-1;for(;(h=s.data.indexOf(C,h+1))!==-1;)d.push({type:7,index:r}),h+=C.length-1}r++}}static createElement(e,t){let i=M.createElement("template");return i.innerHTML=e,i}};function I(n,e,t=n,i){if(e===L)return e;let s=i!==void 0?t._$Co?.[i]:t._$Cl,r=K(e)?void 0:e._$litDirective$;return s?.constructor!==r&&(s?._$AO?.(!1),r===void 0?s=void 0:(s=new r(n),s._$AT(n,t,i)),i!==void 0?(t._$Co??=[])[i]=s:t._$Cl=s),s!==void 0&&(e=I(n,s._$AS(n,e.values),s,i)),e}var $e=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:i}=this._$AD,s=(e?.creationScope??M).importNode(t,!0);O.currentNode=s;let r=O.nextNode(),a=0,l=0,d=i[0];for(;d!==void 0;){if(a===d.index){let p;d.type===2?p=new W(r,r.nextSibling,this,e):d.type===1?p=new d.ctor(r,d.name,d.strings,this,e):d.type===6&&(p=new Ae(r,this,e)),this._$AV.push(p),d=i[++l]}a!==d?.index&&(r=O.nextNode(),a++)}return O.currentNode=M,s}p(e){let t=0;for(let i of this._$AV)i!==void 0&&(i.strings!==void 0?(i._$AI(e,i,t),t+=i.strings.length-2):i._$AI(e[t])),t++}},W=class n{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,i,s){this.type=2,this._$AH=c,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=i,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=I(this,e,t),K(e)?e===c||e==null||e===""?(this._$AH!==c&&this._$AR(),this._$AH=c):e!==this._$AH&&e!==L&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):ii(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==c&&K(this._$AH)?this._$AA.nextSibling.data=e:this.T(M.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:i}=e,s=typeof i=="number"?this._$AC(e):(i.el===void 0&&(i.el=F.createElement(ut(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===s)this._$AH.p(t);else{let r=new $e(s,this),a=r.u(this.options);r.p(t),this.T(a),this._$AH=r}}_$AC(e){let t=ct.get(e.strings);return t===void 0&&ct.set(e.strings,t=new F(e)),t}k(e){Te(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,i,s=0;for(let r of e)s===t.length?t.push(i=new n(this.O(j()),this.O(j()),this,this.options)):i=t[s],i._$AI(r),s++;s<t.length&&(this._$AR(i&&i._$AB.nextSibling,s),t.length=s)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let i=st(e).nextSibling;st(e).remove(),e=i}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},P=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,i,s,r){this.type=1,this._$AH=c,this._$AN=void 0,this.element=e,this.name=t,this._$AM=s,this.options=r,i.length>2||i[0]!==""||i[1]!==""?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=c}_$AI(e,t=this,i,s){let r=this.strings,a=!1;if(r===void 0)e=I(this,e,t,0),a=!K(e)||e!==this._$AH&&e!==L,a&&(this._$AH=e);else{let l=e,d,p;for(e=r[0],d=0;d<r.length-1;d++)p=I(this,l[i+d],t,d),p===L&&(p=this._$AH[d]),a||=!K(p)||p!==this._$AH[d],p===c?e=c:e!==c&&(e+=(p??"")+r[d+1]),this._$AH[d]=p}a&&!s&&this.j(e)}j(e){e===c?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}},_e=class extends P{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===c?void 0:e}},Se=class extends P{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==c)}},Ee=class extends P{constructor(e,t,i,s,r){super(e,t,i,s,r),this.type=5}_$AI(e,t=this){if((e=I(this,e,t,0)??c)===L)return;let i=this._$AH,s=e===c&&i!==c||e.capture!==i.capture||e.once!==i.once||e.passive!==i.passive,r=e!==c&&(i===c||s);s&&this.element.removeEventListener(this.name,this,i),r&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},Ae=class{constructor(e,t,i){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(e){I(this,e)}};var ni=Ce.litHtmlPolyfillSupport;ni?.(F,W),(Ce.litHtmlVersions??=[]).push("3.3.3");var mt=(n,e,t)=>{let i=t?.renderBefore??e,s=i._$litPart$;if(s===void 0){let r=t?.renderBefore??null;i._$litPart$=s=new W(e.insertBefore(j(),r),r,void 0,t??{})}return s._$AI(n),s};var Oe=globalThis,v=class extends E{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=mt(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return L}};v._$litElement$=!0,v.finalized=!0,Oe.litElementHydrateSupport?.({LitElement:v});var ri=Oe.litElementPolyfillSupport;ri?.({LitElement:v});(Oe.litElementVersions??=[]).push("4.2.2");var le="KitchenSmith PC isn't answering. Showing what it last sent.",oi="KitchenSmith PC isn't answering, so nothing was changed. Try again when it's back.",T="Nothing to show until the KitchenSmith PC answers.",ai="KitchenSmith isn't set up in Home Assistant.",ft="Already in my kitchen",N="Other",ce="Uncategorized",Me="Nothing planned";function $(n){let e=n||{};return e.code==="unavailable"?oi:e.code==="not_loaded"?ai:e.message?e.message:"Something went wrong. Try again."}function Le(n){return(n||{}).code==="unavailable"}function gt(n,e){return[n,e].filter(t=>t&&t.trim()).join(" ")}var k=["Breakfast","Lunch","Dinner"];function bt(n){let e=k.indexOf(n);return e<0?k.length:e}function li(n){return n.slice().sort((e,t)=>bt(e.slot)-bt(t.slot))}function Ie(n,e){return n.date===e||n.is_today?"today":n.date<e?"past":"future"}function D(n){let e=n.split("-").map(r=>parseInt(r,10)),t=new Date(Date.UTC(e[0],e[1]-1,e[2])),i=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],s=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];return i[t.getUTCDay()]+" "+t.getUTCDate()+" "+s[t.getUTCMonth()]}function yt(n,e){if(!n)return[];let t=n.today,i=n.days.findIndex(r=>r.date===t);return(i<0?n.days:n.days.slice(Math.max(0,i-e.daysBack),i+e.daysAhead+1)).map(r=>({...r,slots:li(r.slots.filter(a=>!e.slots.length||e.slots.indexOf(a.slot)>=0))}))}function q(n,e,t,i){let s=typeof n=="number"?n:parseInt(String(n),10);return isNaN(s)?i:Math.min(t,Math.max(e,Math.round(s)))}function G(n=new Date){let e=n.getMonth()+1,t=n.getDate();return n.getFullYear()+"-"+(e<10?"0":"")+e+"-"+(t<10?"0":"")+t}function vt(n,e){let t=k.filter(s=>!e.length||e.indexOf(s)>=0),i=n?n.days.find(s=>s.date===n.today):void 0;return t.map(s=>{let r=i?i.slots.find(a=>a.slot===s):void 0;return{slot:s,recipes:r?r.recipes:[]}})}function ci(n,e){let t=n.split("-").map(a=>parseInt(a,10)),i=new Date(Date.UTC(t[0],t[1]-1,t[2]+e)),s=i.getUTCMonth()+1,r=i.getUTCDate();return i.getUTCFullYear()+"-"+(s<10?"0":"")+s+"-"+(r<10?"0":"")+r}function Pe(n){return/^\d{4}-\d{2}-\d{2}$/.test(n)?ci(n,0)===n:!1}var di=300*1e3,pi=60*1e3,Ne=class{constructor(e,t){this.connected=!0;this.shopping=null;this.pantry=null;this.meals=null;this.recipes=null;this.recipesAt=0;this.listeners=new Set;this.unsubscribe=null;this.subscribing=!1;this.dayTimer=null;this.day=G();this.stopTimer=null;this.onVisible=()=>{document.visibilityState==="visible"&&this.refresh()};this.hass=e,this.entryId=t}msg(e,t={}){let i={type:e,...t};return this.entryId&&(i.entry_id=this.entryId),i}async call(e,t={}){try{return await this.hass.callWS(this.msg(e,t))}catch(i){throw Le(i)&&this.connected&&(this.connected=!1,this.emit()),i}}listen(e){return this.listeners.add(e),this.stopTimer&&(clearTimeout(this.stopTimer),this.stopTimer=null),this.start(),()=>{this.listeners.delete(e),!this.listeners.size&&!this.stopTimer&&(this.stopTimer=setTimeout(()=>this.stop(),1e4))}}emit(){this.listeners.forEach(e=>e())}apply(e){typeof e.connected=="boolean"&&(this.connected=e.connected),e.shopping&&(this.shopping=e.shopping),e.pantry&&(this.pantry=e.pantry),e.meals&&(this.meals=e.meals),this.emit()}start(){this.unsubscribe||this.subscribing||(this.subscribing=!0,this.hass.connection.subscribeMessage(e=>this.apply(e),this.msg("kitchensmith/subscribe")).then(e=>{this.subscribing=!1,this.unsubscribe=e,this.listeners.size||this.stop()},e=>{this.subscribing=!1,this.connected=!Le(e)&&this.connected,this.emit()}),document.addEventListener("visibilitychange",this.onVisible),this.dayTimer=setInterval(()=>{let e=G();e!==this.day&&(this.day=e,this.refreshMeals())},pi))}stop(){if(this.stopTimer=null,this.unsubscribe){try{this.unsubscribe()}catch{}this.unsubscribe=null}document.removeEventListener("visibilitychange",this.onVisible),this.dayTimer&&clearInterval(this.dayTimer),this.dayTimer=null}refresh(){this.refreshLists(),this.refreshMeals()}refreshLists(){this.call("kitchensmith/shopping").then(e=>this.apply({shopping:e,connected:!0}),()=>{}),this.call("kitchensmith/pantry").then(e=>this.apply({pantry:e,connected:!0}),()=>{})}refreshMeals(){this.call("kitchensmith/meals").then(e=>this.apply({meals:e,connected:!0}),()=>{})}async loadRecipes(e=!1){if(!e&&this.recipes&&Date.now()-this.recipesAt<di)return this.recipes;let t=await this.call("kitchensmith/recipes");return this.recipes=t,this.recipesAt=Date.now(),this.emit(),t}recipe(e,t){let i={recipe_id:e};return t&&(i.servings=t),this.call("kitchensmith/recipe",i)}async write(e,t={}){if(!this.connected)throw{code:"unavailable",message:""};return await this.call(e,t)}},xt=new WeakMap;function de(n,e){let t=xt.get(n.connection);t||(t=new Map,xt.set(n.connection,t));let i=e||"",s=t.get(i);return s||(s=new Ne(n,e),t.set(i,s)),s.hass=n,s}var y=m`
  :host {
    --ks-accent: #1c7a4d;
    --ks-accent-tint: rgba(28, 122, 77, 0.12);
    --ks-danger: #b3261e;
    --ks-breakfast: #4c7a3c;
    --ks-lunch: #3c6690;
    --ks-dinner: #a86a2c;
    --ks-text: var(--primary-text-color, #16211b);
    --ks-muted: var(--secondary-text-color, #5c6b62);
    --ks-surface: var(--card-background-color, #ffffff);
    --ks-page: var(--primary-background-color, #f4f7f5);
    --ks-line: var(--divider-color, #e2e8e3);
    font-family: var(--paper-font-body1_-_font-family, -apple-system, 'Segoe UI', Roboto, sans-serif);
    font-size: 15px;
    line-height: 1.35;
    color: var(--ks-text);
    -webkit-text-size-adjust: 100%;
  }
  :host([dark]) {
    --ks-accent: #4cb884;
    --ks-accent-tint: rgba(76, 184, 132, 0.16);
    --ks-danger: #f2867e;
    --ks-breakfast: #8cc078;
    --ks-lunch: #84aedb;
    --ks-dinner: #e0a668;
  }
  * {
    box-sizing: border-box;
  }
  button {
    font: inherit;
    color: inherit;
    min-height: 44px;
    min-width: 44px;
    padding: 0 12px;
    border-radius: 8px;
    border: 1px solid var(--ks-line);
    background: var(--ks-surface);
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  button.primary {
    background: var(--ks-accent);
    border-color: var(--ks-accent);
    color: #fff;
    font-weight: 600;
  }
  button.danger {
    color: var(--ks-danger);
    border-color: var(--ks-danger);
  }
  button.plain {
    border-color: transparent;
    background: transparent;
  }
  button.link {
    border: none;
    background: transparent;
    color: var(--ks-accent);
    padding: 0 8px;
    text-align: left;
  }
  button[disabled] {
    opacity: 0.45;
    cursor: default;
  }
  input,
  select {
    font: inherit;
    color: var(--ks-text);
    background: var(--ks-surface);
    border: 1px solid var(--ks-line);
    border-radius: 8px;
    min-height: 44px;
    padding: 0 10px;
    min-width: 0;
  }
  input[type='checkbox'] {
    min-height: 0;
    width: 22px;
    height: 22px;
    accent-color: var(--ks-accent);
  }
  .muted {
    color: var(--ks-muted);
  }
  .group-title {
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--ks-muted);
    padding: 10px 12px 2px;
  }
  .bar {
    background: var(--ks-danger);
    color: #fff;
    padding: 8px 12px;
    font-size: 14px;
  }
  .toast {
    position: fixed;
    left: 50%;
    bottom: 16px;
    transform: translateX(-50%);
    max-width: 90vw;
    background: #323232;
    color: #fff;
    padding: 10px 16px;
    border-radius: 8px;
    z-index: 20;
    animation: ks-fade 0.2s ease-out;
  }
  @keyframes ks-fade {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }
  .empty {
    padding: 24px 12px;
    color: var(--ks-muted);
  }
  .thumb {
    flex: none;
    display: inline-block;
    width: 40px;
    height: 40px;
    border-radius: 6px;
    overflow: hidden;
    background: var(--ks-line);
  }
  .thumb img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;function f(n,e){customElements.get(n)||customElements.define(n,e)}function pe(n){let e=n.charAt(0)==="?"?n.slice(1):n;for(let t of e.split("&")){if(!t)continue;let i=t.indexOf("=");if(decodeURIComponent(i<0?t:t.slice(0,i)).toLowerCase()!=="kiosk")continue;let r=i<0?"":decodeURIComponent(t.slice(i+1)).toLowerCase();return r!=="0"&&r!=="false"}return!1}function kt(n,e){return n?{dock:"always_hidden",hidByKiosk:!0}:e?{dock:"docked",hidByKiosk:!1}:{dock:null,hidByKiosk:!1}}var hi=["meals","recipes","shopping","pantry"];function wt(n){return(n.charAt(0)==="?"?n.slice(1):n).split("&").filter(t=>t!=="")}function $t(n){let e=n.indexOf("=");return decodeURIComponent(e<0?n:n.slice(0,e)).toLowerCase()}function _t(n){for(let e of wt(n)){if($t(e)!=="tab")continue;let t=e.indexOf("="),i=t<0?"":decodeURIComponent(e.slice(t+1)).toLowerCase();return hi.indexOf(i)>=0?i:null}return null}function St(n){let e=wt(n).filter(t=>$t(t)!=="tab");return e.length?"?"+e.join("&"):""}var g=class extends v{constructor(){super();this.unlisten=null;this.messageTimer=null;this.message=""}connectedCallback(){super.connectedCallback(),this.relisten()}disconnectedCallback(){super.disconnectedCallback(),this.unlisten&&this.unlisten(),this.unlisten=null,this.listened=void 0}willUpdate(t){t.has("store")&&this.relisten();let i=this.store&&this.store.hass.themes;this.toggleAttribute("dark",!!(i&&i.darkMode))}relisten(){!this.isConnected||this.store===this.listened||(this.unlisten&&this.unlisten(),this.listened=this.store,this.unlisten=this.store?this.store.listen(()=>this.storeChanged()):null,this.store&&this.storeReady())}storeReady(){}storeChanged(){this.requestUpdate()}flash(t){this.message=t,this.messageTimer&&clearTimeout(this.messageTimer),this.messageTimer=setTimeout(()=>this.message="",4e3)}async act(t,i){try{return await t(),i&&this.flash(i),!0}catch(s){return this.flash($(s)),!1}}};g.properties={store:{attribute:!1},message:{state:!0}};function Et(n){let e=[];for(let t of n){let i=t.section&&t.section.trim()?t.section.trim():null,s=e[e.length-1];s&&s.title===i?s.items.push(t):e.push({title:i,items:[t]})}return e}function At(n,e){let t=parseFloat((n||"").trim());if(isNaN(t))return e>0?"1":null;let i=Math.round(t)+e;return i<1?null:String(i)}var ui="\u2605",mi="\u2606";function Ct(n){if(!n||n<1)return"";let e=Math.min(5,Math.round(n)),t="";for(let i=0;i<5;i++)t+=i<e?ui:mi;return t}var Tt=700,Y=class extends g{constructor(){super();this.loadSeq=0;this.onResize=()=>{this.narrow=window.innerWidth<Tt};this.onKey=t=>{t.key==="Escape"&&(this.photoOpen?this.photoOpen=!1:this.infoOpen?this.infoOpen=!1:this.close())};this.recipe=null,this.error="",this.servings=null,this.narrow=window.innerWidth<Tt,this.tab="ingredients",this.photoOpen=!1,this.infoOpen=!1,this.busy=!1}connectedCallback(){super.connectedCallback(),window.addEventListener("resize",this.onResize),window.addEventListener("keydown",this.onKey),this.store&&this.store.hass.themes&&this.store.hass.themes.darkMode&&this.setAttribute("dark","")}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("resize",this.onResize),window.removeEventListener("keydown",this.onKey)}storeReady(){this.load(this.servings)}async load(t){if(!this.store)return;let i=++this.loadSeq;this.busy=!0;try{let s=await this.store.recipe(this.recipeId,t);if(i!==this.loadSeq)return;this.recipe=s,this.error=""}catch(s){if(i!==this.loadSeq)return;this.recipe?this.flash($(s)):this.error=$(s)}finally{i===this.loadSeq&&(this.busy=!1)}}close(){this.dispatchEvent(new CustomEvent("closed",{bubbles:!0,composed:!0})),this.parentNode&&this.parentNode.removeChild(this)}step(t){if(!this.recipe)return;let i=At(this.recipe.servings,t);i&&this.load(i)}addToList(){let t=this.recipe,i=this.store;if(!t||!i)return;let s={recipe_id:t.id};t.servings&&(s.servings=t.servings),this.act(()=>i.write("kitchensmith/shopping/add_recipe",s),t.name+"'s ingredients are on the shopping list.")}render(){let t=this.recipe;if(!t)return o`<header>
          <button class="plain" @click=${this.close} aria-label="Back">&larr;</button>
          <div class="title"><div class="name">${this.error?"Recipe":"Loading..."}</div></div>
        </header>
        <div class="center">${this.error||""}</div>`;let i=[],s=[t.category,t.subcategory].filter(l=>l).join(" > ");s&&i.push(s),t.rating&&i.push(o`<span class="stars" aria-label=${t.rating+" stars"}>${Ct(t.rating)}</span>`),t.oven&&i.push("Oven "+t.oven);let r=i.map((l,d)=>o`${d?" \xB7 ":""}${l}`),a=t.tags.length||t.cookbook||t.author||t.source_url;return o`
      <header class=${this.narrow?"narrow":""}>
        <button class="plain" @click=${this.close} aria-label="Back">&larr;</button>
        ${t.has_photo&&t.thumb?o`<button class="thumb" @click=${()=>this.photoOpen=!0} aria-label="Show the photo">
              <img src=${t.thumb} alt="" />
            </button>`:c}
        <div class="title">
          <div class="name">${t.name}</div>
          <div class="meta">${r}</div>
        </div>
        <div class="stepper">
          ${t.can_scale?o`<button @click=${()=>this.step(-1)} ?disabled=${this.busy} aria-label="Fewer servings">-</button>`:c}
          <div class="count"><b>${t.servings||"-"}</b>${t.servings_unit||"servings"}</div>
          ${t.can_scale?o`<button @click=${()=>this.step(1)} ?disabled=${this.busy} aria-label="More servings">+</button>`:c}
        </div>
        ${a?o`<button class="plain" @click=${()=>this.infoOpen=!this.infoOpen} aria-label="More about this recipe">i</button>`:c}
      </header>
      ${this.narrow?o`<div class="tabs" role="tablist">
            <button role="tab" aria-selected=${this.tab==="ingredients"} @click=${()=>this.tab="ingredients"}>Ingredients</button>
            <button role="tab" aria-selected=${this.tab==="steps"} @click=${()=>this.tab="steps"}>Steps</button>
          </div>`:c}
      <div class="body ${this.narrow?"narrow":""}">
        ${!this.narrow||this.tab==="ingredients"?this.renderIngredients(t):c}
        ${!this.narrow||this.tab==="steps"?this.renderSteps(t):c}
      </div>
      ${this.infoOpen?this.renderInfo(t):c}
      ${this.photoOpen&&t.photo?o`<button class="photo" @click=${()=>this.photoOpen=!1} aria-label="Close the photo">
            <img src=${t.photo} alt=${t.name} />
          </button>`:c}
      ${this.message?o`<div class="toast" role="status">${this.message}</div>`:c}
    `}renderIngredients(t){return o`<div class="col ingredients">
      <h3>Ingredients</h3>
      ${Et(t.ingredients).map(i=>o`${i.title?o`<div class="section">${i.title}</div>`:c}
          <ul>
            ${i.items.map(s=>o`<li class="ing">
                ${s.text}${s.notes.length?o` <span class="ing-note">${s.notes.join("; ")}</span>`:c}
              </li>`)}
          </ul>`)}
      ${t.ingredients.length?o`<button class="add" @click=${this.addToList}>+ Add ingredients to shopping list</button>`:o`<div class="muted">No ingredients.</div>`}
    </div>`}renderSteps(t){return o`<div class="col steps">
      <h3>Steps</h3>
      ${t.steps.length?o`<ol>${t.steps.map(i=>o`<li>${i}</li>`)}</ol>`:o`<div class="muted">No steps.</div>`}
      ${t.notes.length?o`<div class="notes">
            <h3>Notes</h3>
            ${t.notes.map(i=>o`<p>${i}</p>`)}
          </div>`:c}
    </div>`}renderInfo(t){let i=t.source_url&&/^https?:\/\//i.test(t.source_url)?t.source_url:null;return o`<div class="info" role="dialog" aria-label="About this recipe">
      <dl>
        ${t.tags.length?o`<dt>Tags</dt><dd>${t.tags.join(", ")}</dd>`:c}
        ${t.cookbook?o`<dt>Cookbook</dt><dd>${t.cookbook}</dd>`:c}
        ${t.author?o`<dt>Author</dt><dd>${t.author}</dd>`:c}
        ${t.source_url?o`<dt>Source</dt>
              <dd>${i?o`<a href=${i} target="_blank" rel="noopener noreferrer">${t.source_url}</a>`:t.source_url}</dd>`:c}
      </dl>
    </div>`}};Y.properties={...g.properties,recipeId:{attribute:!1},servings:{attribute:!1},recipe:{state:!0},error:{state:!0},narrow:{state:!0},tab:{state:!0},photoOpen:{state:!0},infoOpen:{state:!0},busy:{state:!0}},Y.styles=[y,m`
      :host {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 10;
        background: var(--ks-page);
        display: flex;
        flex-direction: column;
        animation: ks-fade 0.15s ease-out;
      }
      header {
        flex: none;
        display: flex;
        align-items: center;
        gap: 10px;
        min-height: 64px;
        padding: 4px 8px;
        background: var(--ks-surface);
        border-bottom: 1px solid var(--ks-line);
      }
      .thumb {
        flex: none;
        width: 56px;
        height: 56px;
        padding: 0;
        border: none;
        border-radius: 8px;
        overflow: hidden;
        background: var(--ks-line);
      }
      .thumb img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .title {
        flex: 1;
        min-width: 0;
      }
      .name {
        font-size: 19px;
        font-weight: 700;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .meta {
        font-size: 13px;
        color: var(--ks-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .stars {
        color: #d89a1c;
        letter-spacing: 1px;
      }
      .stepper {
        flex: none;
        display: flex;
        align-items: center;
        gap: 4px;
      }
      .stepper .count {
        min-width: 64px;
        text-align: center;
        font-size: 14px;
        line-height: 1.1;
      }
      .stepper .count b {
        display: block;
        font-size: 17px;
      }
      header.narrow {
        flex-wrap: wrap;
        row-gap: 0;
      }
      header.narrow .name {
        white-space: normal;
        font-size: 17px;
      }
      header.narrow .stepper {
        order: 5;
        width: 100%;
        justify-content: center;
      }
      .tabs {
        flex: none;
        display: flex;
        background: var(--ks-surface);
        border-bottom: 1px solid var(--ks-line);
      }
      .tabs button {
        flex: 1;
        border: none;
        border-radius: 0;
        border-bottom: 3px solid transparent;
        background: transparent;
      }
      .tabs button[aria-selected='true'] {
        border-bottom-color: var(--ks-accent);
        font-weight: 600;
      }
      .body {
        flex: 1;
        min-height: 0;
        display: flex;
      }
      .col {
        min-height: 0;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        padding: 10px 14px 16px;
      }
      .ingredients {
        width: 36%;
        border-right: 1px solid var(--ks-line);
        background: var(--ks-surface);
      }
      .steps {
        width: 64%;
      }
      .narrow .ingredients,
      .narrow .steps {
        width: 100%;
        border-right: none;
      }
      h3 {
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: var(--ks-muted);
        margin: 0 0 6px;
      }
      ul {
        list-style: none;
        margin: 0;
        padding: 0;
      }
      li.ing {
        padding: 3px 0;
        border-bottom: 1px solid var(--ks-line);
        font-size: 15px;
        line-height: 1.3;
      }
      .ing-note {
        color: var(--ks-muted);
        font-size: 13px;
      }
      .section {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 10px 0 2px;
        font-size: 13px;
        font-weight: 600;
        color: var(--ks-accent);
      }
      .section::after {
        content: '';
        flex: 1;
        border-top: 1px solid var(--ks-line);
      }
      ol {
        margin: 0;
        padding: 0 0 0 26px;
      }
      ol li {
        font-size: 17px;
        line-height: 1.4;
        margin: 0 0 9px;
        padding-left: 2px;
      }
      .notes {
        margin-top: 14px;
      }
      .notes p {
        margin: 0 0 6px;
      }
      .add {
        margin-top: 12px;
        width: 100%;
      }
      .center {
        flex: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 24px;
        color: var(--ks-muted);
        text-align: center;
      }
      .photo {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 12;
        background: rgba(0, 0, 0, 0.88);
        display: flex;
        align-items: center;
        justify-content: center;
        border: none;
        border-radius: 0;
        padding: 0;
        animation: ks-fade 0.15s ease-out;
      }
      .photo img {
        max-width: 100%;
        max-height: 100%;
      }
      .info {
        position: absolute;
        top: 64px;
        right: 8px;
        z-index: 11;
        width: 320px;
        max-width: calc(100% - 16px);
        background: var(--ks-surface);
        border: 1px solid var(--ks-line);
        border-radius: 10px;
        box-shadow: 0 6px 24px rgba(0, 0, 0, 0.25);
        padding: 12px 14px;
        font-size: 14px;
        animation: ks-fade 0.15s ease-out;
      }
      .info dt {
        color: var(--ks-muted);
        font-size: 12px;
        margin-top: 6px;
      }
      .info dd {
        margin: 0;
        word-break: break-word;
      }
      .info a {
        color: var(--ks-accent);
      }
    `];f("ks-recipe-view",Y);function z(n,e,t){let i=document.createElement("ks-recipe-view");return i.recipeId=e,i.servings=t||null,i.store=n,document.body.appendChild(i),i}function _(n){return o`<span class="thumb" aria-hidden="true"
    >${n?o`<img src=${n} alt="" loading="lazy" @error=${e=>e.target.style.visibility="hidden"} />`:c}</span
  >`}var V=class extends g{constructor(){super();this.ro=null;this.daysBack=2,this.daysAhead=7,this.slots=[],this.photos="today",this.todayOnly=!1,this.wide=!0}connectedCallback(){super.connectedCallback(),typeof ResizeObserver<"u"&&(this.ro=new ResizeObserver(t=>{let s=(t[0]?t[0].contentRect.width:1e3)>=fi;s!==this.wide&&(this.wide=s)}),this.ro.observe(this))}disconnectedCallback(){super.disconnectedCallback(),this.ro&&this.ro.disconnect(),this.ro=null}open(t){this.store&&z(this.store,t.id,t.planned_servings)}render(){let t=this.store;if(!t||!t.meals)return o`<div class="empty">${t&&!t.connected?T:"Loading meals..."}</div>`;let i=this.todayOnly?0:this.daysBack,s=this.todayOnly?0:this.daysAhead,r=yt(t.meals,{daysBack:i,daysAhead:s,slots:this.slots});if(!r.length)return o`<div class="empty">${Me}</div>`;let a=t.meals.today;return!this.todayOnly&&this.wide?this.renderAgenda(r,a):o`<div class="days ${this.todayOnly?"big":""}">${r.map(l=>this.renderDay(l,a))}</div>`}renderAgenda(t,i){let s=k.filter(r=>!this.slots.length||this.slots.indexOf(r)>=0);return o`<div class="agenda" style="--ks-cols:${s.length}">
      <div class="arow head">
        <span></span>
        ${s.map(r=>o`<span class="slot-name ${r}">${r}</span>`)}
      </div>
      ${t.map(r=>{let a=Ie(r,i),l=this.photos==="all"||this.photos!=="none"&&a==="today";return o`<div class="arow ${a}">
          <div class="adate">${a==="today"?o`<span class="today-mark">Today</span>`:c}${D(r.date)}</div>
          ${s.map(d=>{let p=r.slots.find(u=>u.slot===d);return o`<div class="cell">
              ${p?p.recipes.map(u=>o`<button class="arecipe" title=${u.name} @click=${()=>this.open(u)}>
                      ${l?_(u.thumb):c}<span>${u.name}</span>
                    </button>`):c}
            </div>`})}
        </div>`})}
    </div>`}renderDay(t,i){let s=Ie(t,i),r=this.photos==="all"||this.photos!=="none"&&s==="today";return o`<div class="day ${s}">
      <div class="date">${s==="today"?o`<span class="today-mark">Today</span>`:c}${D(t.date)}</div>
      <div class="slots">
        ${t.slots.length?t.slots.map(a=>o`<div class="slot">
                <div class="slot-name ${a.slot}">${a.slot}</div>
                <div class="recipes">
                  ${a.recipes.map(l=>o`<button class="recipe" @click=${()=>this.open(l)}>
                      ${r&&l.thumb?_(l.thumb):c}
                      <span>${l.name}</span>
                    </button>`)}
                </div>
              </div>`):o`<div class="nothing">${Me}</div>`}
      </div>
    </div>`}};V.properties={...g.properties,daysBack:{attribute:!1},daysAhead:{attribute:!1},slots:{attribute:!1},photos:{attribute:!1},todayOnly:{attribute:!1},wide:{state:!0}},V.styles=[y,m`
      :host {
        display: block;
      }
      .days {
        padding: 6px 8px;
      }
      .agenda {
        padding: 4px 8px 8px;
      }
      .arow {
        display: grid;
        grid-template-columns: 104px repeat(var(--ks-cols, 3), minmax(0, 1fr));
        gap: 10px;
        align-items: start;
        padding: 6px 8px;
        border-bottom: 1px solid var(--ks-line);
      }
      .arow.head {
        border-bottom: none;
        padding-bottom: 0;
      }
      .arow.past {
        opacity: 0.55;
      }
      .arow.today {
        background: var(--ks-accent-tint);
        border-radius: 10px;
        border-bottom: none;
        margin: 2px 0;
      }
      .adate {
        font-weight: 600;
        font-size: 14px;
        padding-top: 10px;
      }
      .today .adate {
        color: var(--ks-accent);
      }
      .head .slot-name {
        padding-top: 0;
      }
      .cell {
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 2px;
        min-height: 40px;
      }
      .arecipe {
        display: flex;
        align-items: center;
        gap: 8px;
        border: none;
        background: transparent;
        padding: 0;
        min-height: 44px;
        text-align: left;
        font-size: 15px;
        line-height: 1.25;
      }
      .arecipe span {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
      }
      .day {
        display: flex;
        gap: 8px;
        padding: 4px 4px;
        border-bottom: 1px solid var(--ks-line);
        -webkit-column-break-inside: avoid;
        break-inside: avoid;
      }
      .day.past {
        opacity: 0.55;
      }
      .day.today {
        background: var(--ks-accent-tint);
        border-radius: 10px;
        border-bottom: none;
        margin: 4px 0;
        padding: 6px;
      }
      .date {
        flex: none;
        width: 92px;
        padding-top: 12px;
        font-weight: 600;
        font-size: 14px;
      }
      .today .date {
        color: var(--ks-accent);
      }
      .today-mark {
        display: block;
        font-size: 11px;
        letter-spacing: 0.08em;
        text-transform: uppercase;
      }
      .slots {
        flex: 1;
        min-width: 0;
      }
      .slot {
        display: flex;
        align-items: flex-start;
        gap: 6px;
      }
      .slot-name {
        flex: none;
        width: 74px;
        padding-top: 12px;
        font-size: 12px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }
      .slot-name.Breakfast {
        color: var(--ks-breakfast);
      }
      .slot-name.Lunch {
        color: var(--ks-lunch);
      }
      .slot-name.Dinner {
        color: var(--ks-dinner);
      }
      .recipes {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-wrap: wrap;
        gap: 0 4px;
      }
      .recipe {
        display: flex;
        align-items: center;
        gap: 8px;
        border: none;
        background: transparent;
        padding: 0 6px;
        text-align: left;
        max-width: 100%;
        font-size: 15px;
      }
      .recipe span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .recipe img {
        width: 40px;
        height: 40px;
        border-radius: 6px;
        object-fit: cover;
        flex: none;
      }
      .nothing {
        padding: 12px 0 12px 6px;
        color: var(--ks-muted);
        font-size: 14px;
      }
      .big .recipe {
        font-size: 20px;
        min-height: 72px;
      }
      .big .recipe img {
        width: 64px;
        height: 64px;
      }
      .big .slot-name {
        padding-top: 26px;
        width: 90px;
      }
      .big .date {
        display: none;
      }
      @media (max-width: 520px) {
        .day {
          flex-direction: column;
          gap: 0;
        }
        .date {
          width: auto;
          padding-top: 6px;
        }
        .today-mark {
          display: inline;
          margin-right: 6px;
        }
      }
    `];var fi=560;f("ks-meals-view",V);var he={numeric:!0,sensitivity:"base"};function De(n){return n.category&&n.category.trim()?n.category.trim():ce}function Rt(n){return Array.from(new Set(n)).sort((t,i)=>t===ce?1:i===ce?-1:t.localeCompare(i,void 0,he))}function Ot(n){return Rt(n.map(De))}function Mt(n,e,t){let i=t.trim().toLowerCase(),s=n.filter(l=>(!e||De(l)===e)&&(!i||l.name.toLowerCase().indexOf(i)>=0)),r=new Map;for(let l of s){let d=De(l),p=r.get(d);p||(p=[],r.set(d,p)),p.push(l)}let a=[];for(let l of Rt(Array.from(r.keys()))){a.push({kind:"heading",label:l});let d=r.get(l).slice().sort((p,u)=>{let h=(p.subcategory||"").toLowerCase(),x=(u.subcategory||"").toLowerCase();return h!==x?h?x?h.localeCompare(x,void 0,he):-1:1:p.name.localeCompare(u.name,void 0,he)});for(let p of d)a.push({kind:"recipe",label:p.subcategory?p.subcategory+" / "+p.name:p.name,recipe:p})}return a}function Lt(n,e){let t=e.trim().toLowerCase(),i=t.split(/\s+/).filter(l=>l),s=l=>[l.name,l.category||"",l.subcategory||""].join(" ").toLowerCase(),r=i.length?n.filter(l=>i.every(d=>s(l).indexOf(d)>=0)):n.slice(),a=l=>t&&l.name.toLowerCase().indexOf(t)===0?0:1;return r.sort((l,d)=>a(l)-a(d)||l.name.localeCompare(d.name,void 0,he))}var J=120,Z=class extends g{constructor(){super();this.ro=null;this.category=null,this.fill=!1,this.search="",this.limit=J,this.loadError="",this.wide=!0}connectedCallback(){super.connectedCallback(),typeof ResizeObserver<"u"&&(this.ro=new ResizeObserver(t=>{let s=(t[0]?t[0].contentRect.width:1e3)>=600;s!==this.wide&&(this.wide=s)}),this.ro.observe(this))}disconnectedCallback(){super.disconnectedCallback(),this.ro&&this.ro.disconnect(),this.ro=null}storeReady(){this.load(!1)}load(t){this.store&&this.store.loadRecipes(t).then(()=>this.loadError="",i=>this.loadError=$(i))}pick(t){this.category=t,this.limit=J}onScroll(t){let i=t.target;i.scrollTop+i.clientHeight>i.scrollHeight-400&&(this.limit+=J)}render(){let t=this.store,i=t&&t.recipes;if(!i)return o`<div class="empty">
        ${this.loadError?o`${this.loadError} <button @click=${()=>this.load(!0)}>Try again</button>`:"Loading recipes..."}
      </div>`;let s=i.categories&&i.categories.length?i.categories:Ot(i.recipes),r=Mt(i.recipes,this.category,this.search),a=r.slice(0,this.limit);return o`<div class="${this.wide?"":"narrow"}" style="display:flex;flex-direction:column;flex:1;min-height:0">
      <div class="top">
        <input
          type="search"
          placeholder="Search recipes..."
          aria-label="Search recipes"
          .value=${this.search}
          @input=${l=>{this.search=l.target.value,this.limit=J}}
        />
      </div>
      <div class="main">
        <div class="chips" role="group" aria-label="Categories">
          <button class="chip" aria-pressed=${this.category===null} @click=${()=>this.pick(null)}>All (${i.count})</button>
          ${s.map(l=>o`<button class="chip" aria-pressed=${this.category===l} @click=${()=>this.pick(l)}>${l}</button>`)}
        </div>
        <div class="list" @scroll=${this.onScroll}>
          ${a.length?a.map(l=>l.kind==="heading"?o`<div class="heading">${l.label}</div>`:o`<button class="row" @click=${()=>t&&l.recipe&&z(t,l.recipe.id)}>
                      ${_(l.recipe?l.recipe.thumb:void 0)}
                      <span class="name"
                        >${l.recipe&&l.recipe.subcategory?o`<span class="sub">${l.recipe.subcategory} /</span> ${l.recipe.name}`:l.label}</span
                      >
                    </button>`):o`<div class="empty">No recipes match.</div>`}
          ${r.length>a.length?o`<button class="more" @click=${()=>this.limit+=J}>Show more (${r.length-a.length})</button>`:c}
        </div>
      </div>
    </div>`}};Z.properties={...g.properties,category:{attribute:!1},fill:{type:Boolean,reflect:!0},search:{state:!0},limit:{state:!0},loadError:{state:!0},wide:{state:!0}},Z.styles=[y,m`
      :host {
        display: flex;
        flex-direction: column;
        min-height: 0;
      }
      :host([fill]) {
        height: 100%;
      }
      .top {
        flex: none;
        padding: 8px;
        display: flex;
        gap: 8px;
      }
      .top input {
        flex: 1;
      }
      .main {
        flex: 1;
        min-height: 0;
        display: flex;
      }
      .chips {
        flex: none;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        padding: 0 8px 8px;
        display: flex;
        flex-direction: column;
        gap: 4px;
        width: 200px;
      }
      .chip {
        text-align: left;
        border-radius: 22px;
        font-size: 14px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .chip[aria-pressed='true'] {
        background: var(--ks-accent);
        border-color: var(--ks-accent);
        color: #fff;
      }
      .narrow .main {
        flex-direction: column;
      }
      .narrow .chips {
        flex-direction: row;
        width: auto;
        overflow-x: auto;
        overflow-y: hidden;
      }
      .narrow .chip {
        flex: none;
      }
      .list {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        padding: 0 8px 12px;
      }
      :host(:not([fill])) .list {
        max-height: 480px;
      }
      .heading {
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: var(--ks-muted);
        padding: 12px 8px 2px;
      }
      .row {
        display: flex;
        align-items: center;
        gap: 12px;
        width: 100%;
        min-height: 56px;
        border: none;
        border-bottom: 1px solid var(--ks-line);
        border-radius: 0;
        background: transparent;
        text-align: left;
        padding: 6px 8px 6px 12px;
      }
      .row .name {
        min-width: 0;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .sub {
        color: var(--ks-muted);
      }
      .more {
        width: 100%;
        margin-top: 8px;
      }
    `];f("ks-recipes-view",Z);var X=class extends v{constructor(){super();this.onKey=t=>{t.key==="Escape"&&this.close()};this.heading=""}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this.onKey)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this.onKey)}close(){this.dispatchEvent(new CustomEvent("close"))}render(){return o`<div class="backdrop" @click=${t=>t.target===t.currentTarget&&this.close()}>
      <div class="box" role="dialog" aria-modal="true" aria-label=${this.heading}>
        ${this.heading?o`<h2>${this.heading}</h2>`:""}
        <slot></slot>
      </div>
    </div>`}};X.properties={heading:{type:String}},X.styles=[y,m`
      .backdrop {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.45);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 30;
        animation: ks-fade 0.15s ease-out;
        padding: 12px;
      }
      .box {
        background: var(--ks-surface);
        color: var(--ks-text);
        border-radius: 12px;
        width: 420px;
        max-width: 100%;
        max-height: 100%;
        overflow: auto;
        padding: 16px;
        box-shadow: 0 8px 30px rgba(0, 0, 0, 0.3);
      }
      h2 {
        margin: 0 0 12px;
        font-size: 18px;
      }
    `];f("ks-modal",X);var ue=m`
  .form {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .form label {
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: 13px;
    color: var(--ks-muted);
  }
  .form label.check {
    flex-direction: row;
    align-items: center;
    gap: 10px;
    min-height: 44px;
    font-size: 15px;
    color: var(--ks-text);
  }
  .form .row {
    display: flex;
    gap: 8px;
  }
  .form .row > * {
    flex: 1;
  }
  .actions {
    display: flex;
    gap: 8px;
    justify-content: flex-end;
    flex-wrap: wrap;
    margin-top: 6px;
  }
  .actions .left {
    margin-right: auto;
  }
  .error {
    color: var(--ks-danger);
    font-size: 14px;
  }
`;function me(n,e){return n?o`<ks-modal .heading=${n.heading} @close=${e}>
    <p style="margin:0 0 12px">${n.text}</p>
    <div class="actions">
      <button @click=${e}>Cancel</button>
      <button
        class="primary"
        style="background:var(--ks-danger);border-color:var(--ks-danger)"
        @click=${()=>{e(),n.run()}}
      >
        ${n.action}
      </button>
    </div>
  </ks-modal>`:c}var gi={numeric:!0,sensitivity:"base"};function It(n,e=!0){let t=new Map,i=[];for(let r of n){if(!e&&r.checked)continue;if(r.in_pantry){i.push(r);continue}let a=r.aisle&&r.aisle.trim()?r.aisle.trim():N,l=t.get(a);l||(l=[],t.set(a,l)),l.push(r)}let s=[];return t.forEach((r,a)=>s.push({title:a,pantry:!1,items:r})),{toBuy:s,inKitchen:i.length?{title:ft,pantry:!0,items:i}:null}}function fe(...n){let e=new Set;for(let t of n)for(let i of t)i.aisle&&i.aisle.trim()&&e.add(i.aisle.trim());return Array.from(e).sort((t,i)=>t.localeCompare(i,void 0,gi))}function b(n){let e=(n||"").trim();return e||null}var Q=class extends g{constructor(){super(),this.showChecked=!0,this.compact=!1,this.fill=!1,this.edit=null,this.confirm=null}add(e){e.preventDefault();let t=e.target,i=p=>t.elements.namedItem(p).value,s=i("name").trim();if(!s||!this.store)return;let r={name:s},a=b(i("amount")),l=b(i("unit"));a&&(r.amount=a),l&&(r.unit=l);let d=this.store;this.act(async()=>{let p=await d.write("kitchensmith/shopping/add",r);t.reset(),t.elements.namedItem("name").focus(),p.status==="merged"?this.flash(s+" was added to the row already on the list."):p.status==="duplicate"&&this.flash(s+" is already on the list.")})}setChecked(e,t){let i=this.store,s=t.checked;i&&this.act(()=>i.write("kitchensmith/shopping/update",{item_id:e.id,checked:s})).then(r=>{r||(t.checked=e.checked)})}needToBuy(e){let t=this.store;t&&this.act(async()=>{let i=await t.write("kitchensmith/shopping/need_to_buy",{item_id:e.id});this.flash(i.pantry_marked_out?e.name+" moved to buy, and marked out in the pantry.":e.name+" moved to buy.")})}openEdit(e){this.edit={item:e,name:e.name,amount:e.amount||"",unit:e.unit||"",aisle:e.aisle||"",source:e.source||"",error:""}}async save(){let e=this.edit,t=this.store;if(!e||!t)return;if(!e.name.trim()){this.edit={...e,error:"The name can't be blank."};return}let i={item_id:e.item.id};if(e.name.trim()!==e.item.name&&(i.name=e.name.trim()),b(e.amount)!==b(e.item.amount)&&(i.amount=b(e.amount)),b(e.unit)!==b(e.item.unit)&&(i.unit=b(e.unit)),b(e.aisle)!==b(e.item.aisle)&&(i.aisle=b(e.aisle)),b(e.source)!==b(e.item.source)&&(i.source=b(e.source)),Object.keys(i).length===1){this.edit=null;return}await this.act(()=>t.write("kitchensmith/shopping/update",i))&&(this.edit=null)}askRemove(e){let t=this.store;t&&(this.edit=null,this.confirm={heading:"Remove "+e.name+"?",text:"It comes off the shopping list on every device.",action:"Remove",run:()=>this.act(()=>t.write("kitchensmith/shopping/remove",{item_id:e.id}))})}askClear(){let e=this.store;e&&(this.confirm={heading:"Clear the shopping list?",text:"Every row comes off, on every device. This cannot be undone.",action:"Clear the list",run:()=>this.act(()=>e.write("kitchensmith/shopping/clear"),"The shopping list is clear.")})}addWeek(){let e=this.store;e&&this.act(async()=>{let t=await e.write("kitchensmith/shopping/add_week");this.flash(t.meals?"This week's "+t.meals+(t.meals===1?" meal is":" meals are")+" on the list.":"Nothing is planned this week.")})}render(){let e=this.store,t=e&&e.shopping,i=fe(t?t.items:[],e&&e.pantry?e.pantry.items:[]);return o`
      <form class="add" @submit=${this.add}>
        <input class="name" name="name" placeholder="Add an item" aria-label="Item name" autocomplete="off" maxlength="200" />
        <input class="amount" name="amount" placeholder="Amount" aria-label="Amount" autocomplete="off" maxlength="50" />
        <input class="unit" name="unit" placeholder="Unit" aria-label="Unit" autocomplete="off" maxlength="50" />
        <button class="primary" type="submit">Add</button>
      </form>
      <div class="list">${t?this.renderList(t.items):o`<div class="empty">${e&&!e.connected?T:"Loading the list..."}</div>`}</div>
      <div class="footer">
        <button @click=${this.addWeek}>Add this week's meals</button>
        <button class="danger" @click=${this.askClear} ?disabled=${!t||!t.items.length}>Clear the list...</button>
      </div>
      ${this.edit?this.renderEdit(this.edit,i):c}
      ${me(this.confirm,()=>this.confirm=null)}
      ${this.message?o`<div class="toast" role="status">${this.message}</div>`:c}
    `}renderList(e){if(!e.length)return o`<div class="empty">The shopping list is empty.</div>`;let t=It(e,this.showChecked);return!t.toBuy.length&&!t.inKitchen?o`<div class="empty">Everything is checked off.</div>`:o`
      ${t.toBuy.length?o`<div class="section">Need to buy</div>`:c}
      ${t.toBuy.map(i=>this.renderGroup(i))}
      ${t.inKitchen?this.renderGroup(t.inKitchen):c}
    `}renderGroup(e){return o`${e.pantry?o`<div class="section">${e.title}</div>`:o`<div class="group-title">${e.title}</div>`}
      ${e.items.map(t=>this.renderItem(t))}`}renderItem(e){let t=gt(e.amount,e.unit);return o`<div class="item ${e.checked?"checked":""}">
      <label class="check">
        <input
          type="checkbox"
          .checked=${e.checked}
          aria-label=${"Got "+e.name}
          @change=${i=>this.setChecked(e,i.target)}
        />
      </label>
      <div class="what">
        <span class="name">${e.name}</span>
        ${t?o`<span class="amount">${t}</span>`:c}
        ${e.source&&!this.compact?o`<span class="from">From: ${e.source}</span>`:c}
      </div>
      ${e.in_pantry?o`<button @click=${()=>this.needToBuy(e)}>Need to buy</button>`:c}
      <button class="plain" @click=${()=>this.openEdit(e)} aria-label=${"Edit "+e.name}>Edit</button>
    </div>`}renderEdit(e,t){let i=s=>r=>{this.edit={...this.edit,[s]:r.target.value,error:""}};return o`<ks-modal .heading=${"Edit "+e.item.name} @close=${()=>this.edit=null}>
      <form class="form" @submit=${s=>(s.preventDefault(),this.save())}>
        <label>Name <input .value=${e.name} @input=${i("name")} maxlength="200" /></label>
        <div class="row">
          <label>Amount <input .value=${e.amount} @input=${i("amount")} maxlength="50" /></label>
          <label>Unit <input .value=${e.unit} @input=${i("unit")} maxlength="50" /></label>
        </div>
        <label>Aisle <input .value=${e.aisle} @input=${i("aisle")} list="ks-aisles" maxlength="100" /></label>
        <datalist id="ks-aisles">${t.map(s=>o`<option value=${s}></option>`)}</datalist>
        <label>From <input .value=${e.source} @input=${i("source")} maxlength="500" /></label>
        ${e.error?o`<div class="error">${e.error}</div>`:c}
        <div class="actions">
          <button type="button" class="danger left" @click=${()=>this.askRemove(e.item)}>Remove</button>
          <button type="button" @click=${()=>this.edit=null}>Cancel</button>
          <button type="submit" class="primary">Save</button>
        </div>
      </form>
    </ks-modal>`}};Q.properties={...g.properties,showChecked:{attribute:!1},compact:{attribute:!1},fill:{type:Boolean,reflect:!0},edit:{state:!0},confirm:{state:!0}},Q.styles=[y,ue,m`
      :host {
        display: flex;
        flex-direction: column;
        min-height: 0;
      }
      :host([fill]) {
        height: 100%;
      }
      form.add {
        flex: none;
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        padding: 8px;
        border-bottom: 1px solid var(--ks-line);
      }
      form.add .name {
        flex: 3 1 180px;
      }
      form.add .amount {
        flex: 1 1 70px;
        width: 80px;
      }
      form.add .unit {
        flex: 1 1 70px;
        width: 80px;
      }
      .list {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        padding-bottom: 8px;
      }
      :host(:not([fill])) .list {
        max-height: 520px;
      }
      .section {
        font-size: 13px;
        font-weight: 700;
        padding: 10px 12px 0;
        color: var(--ks-accent);
      }
      .item {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 0 4px 0 0;
        border-bottom: 1px solid var(--ks-line);
      }
      .check {
        flex: none;
        width: 48px;
        height: 44px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
      }
      .what {
        flex: 1;
        min-width: 0;
        display: flex;
        align-items: baseline;
        gap: 10px;
        flex-wrap: wrap;
        padding: 6px 0;
      }
      .what .name {
        font-size: 16px;
      }
      .checked .name,
      .checked .amount {
        text-decoration: line-through;
        color: var(--ks-muted);
      }
      .amount {
        color: var(--ks-text);
        font-weight: 600;
        font-size: 14px;
      }
      .from {
        color: var(--ks-muted);
        font-size: 13px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        max-width: 100%;
      }
      .item button {
        flex: none;
        font-size: 14px;
      }
      .footer {
        flex: none;
        display: flex;
        justify-content: space-between;
        gap: 8px;
        padding: 8px;
        border-top: 1px solid var(--ks-line);
      }
    `];f("ks-shopping-view",Q);var Pt={numeric:!0,sensitivity:"base"};function Nt(n,e,t=""){let i=t.trim().toLowerCase();return n.filter(s=>e==="on_hand"&&!s.on_hand||e==="out"&&s.on_hand?!1:!i||s.name.toLowerCase().indexOf(i)>=0)}function Dt(n){let e=new Map;for(let i of n){let s=i.aisle&&i.aisle.trim()?i.aisle.trim():N,r=e.get(s);r||(r=[],e.set(s,r)),r.push(i)}return Array.from(e.keys()).sort((i,s)=>i===N?1:s===N?-1:i.localeCompare(s,void 0,Pt)).map(i=>({title:i,items:e.get(i).slice().sort((s,r)=>s.name.localeCompare(r.name,void 0,Pt))}))}function zt(n){return n==="on_hand"||n==="out"||n==="all"}function Ht(n){let e=n.trim();if(!e)return null;if(!/^\d{4}-\d{2}-\d{2}$/.test(e))return;let t=new Date(e+"T00:00:00Z");if(!(isNaN(t.getTime())||t.toISOString().slice(0,10)!==e))return e}var ee=class extends g{constructor(){super(),this.show="all",this.fill=!1,this.search="",this.edit=null,this.confirm=null}add(e){e.preventDefault();let t=e.target,i=d=>t.elements.namedItem(d).value,s=i("name").trim(),r=this.store;if(!s||!r)return;let a={name:s},l=b(i("aisle"));l&&(a.aisle=l),this.act(async()=>{let d=await r.write("kitchensmith/pantry/add",a);t.reset(),this.flash(d.status==="already_there"?s+" is already in the pantry.":s+" is in the pantry.")})}setOnHand(e,t){let i=this.store;i&&this.act(()=>i.write("kitchensmith/pantry/update",{item_id:e.id,on_hand:t}))}openEdit(e){this.edit={item:e,aisle:e.aisle||"",addedOn:e.added_on||"",exactMatch:e.exact_match,error:""}}async save(){let e=this.edit,t=this.store;if(!e||!t)return;let i=Ht(e.addedOn);if(i===void 0){this.edit={...e,error:"The date must be YYYY-MM-DD, or blank."};return}let s={item_id:e.item.id};if(b(e.aisle)!==b(e.item.aisle)&&(s.aisle=b(e.aisle)),i!==e.item.added_on&&(s.added_on=i),e.exactMatch!==e.item.exact_match&&(s.exact_match=e.exactMatch),Object.keys(s).length===1){this.edit=null;return}await this.act(()=>t.write("kitchensmith/pantry/update",s))&&(this.edit=null)}askRemove(e){let t=this.store;t&&(this.edit=null,this.confirm={heading:"Remove "+e.name+"?",text:"It comes out of the pantry on every device.",action:"Remove",run:()=>this.act(()=>t.write("kitchensmith/pantry/remove",{item_id:e.id}))})}render(){let e=this.store,t=e&&e.pantry,i=fe(t?t.items:[],e&&e.shopping?e.shopping.items:[]),s=[["on_hand","On hand"],["out","Out"],["all","All"]];return o`
      <div class="top">
        <form class="add" @submit=${this.add}>
          <input class="name" name="name" placeholder="Add to pantry" aria-label="Pantry item name" autocomplete="off" maxlength="200" />
          <input class="aisle" name="aisle" placeholder="Aisle" aria-label="Aisle" list="ks-pantry-aisles" autocomplete="off" maxlength="100" />
          <button class="primary" type="submit">Add</button>
        </form>
        <div class="filters">
          <input
            type="search"
            placeholder="Search pantry..."
            aria-label="Search pantry"
            .value=${this.search}
            @input=${r=>this.search=r.target.value}
          />
          <div class="seg" role="group" aria-label="Show">
            ${s.map(([r,a])=>o`<button aria-pressed=${this.show===r} @click=${()=>this.show=r}>${a}</button>`)}
          </div>
        </div>
      </div>
      <datalist id="ks-pantry-aisles">${i.map(r=>o`<option value=${r}></option>`)}</datalist>
      <div class="list">${t?this.renderList(t.items):o`<div class="empty">${e&&!e.connected?T:"Loading the pantry..."}</div>`}</div>
      ${this.edit?this.renderEdit(this.edit,i):c}
      ${me(this.confirm,()=>this.confirm=null)}
      ${this.message?o`<div class="toast" role="status">${this.message}</div>`:c}
    `}renderList(e){let t=Nt(e,this.show,this.search);return t.length?Dt(t).map(i=>o`<div class="group-title">${i.title}</div>
        ${i.items.map(s=>o`<div class="item ${s.on_hand?"":"out"}">
            <span class="name">${s.name}</span>
            <span class="state">
              ${s.on_hand?"on hand":o`<span class="out-mark">OUT</span>`}
              ${s.added_on&&s.on_hand?o`<br />added ${s.added_on}`:c}
              ${s.exact_match?o`<br />exact match`:c}
            </span>
            ${s.on_hand?o`<button @click=${()=>this.setOnHand(s,!1)}>Mark out</button>`:o`<button @click=${()=>this.setOnHand(s,!0)}>Put back</button>`}
            <button class="plain" @click=${()=>this.openEdit(s)} aria-label=${"Edit "+s.name}>Edit</button>
          </div>`)}`):o`<div class="empty">${e.length?"Nothing matches.":"The pantry is empty."}</div>`}renderEdit(e,t){return o`<ks-modal .heading=${"Edit "+e.item.name} @close=${()=>this.edit=null}>
      <form class="form" @submit=${i=>(i.preventDefault(),this.save())}>
        <label>Aisle
          <input .value=${e.aisle} list="ks-pantry-aisles" maxlength="100"
            @input=${i=>this.edit={...this.edit,aisle:i.target.value,error:""}} />
        </label>
        <label>Added (YYYY-MM-DD, or blank)
          <input .value=${e.addedOn} placeholder="YYYY-MM-DD" inputmode="numeric" maxlength="10"
            @input=${i=>this.edit={...this.edit,addedOn:i.target.value,error:""}} />
        </label>
        <label class="check">
          <input type="checkbox" .checked=${e.exactMatch}
            @change=${i=>this.edit={...this.edit,exactMatch:i.target.checked}} />
          Exact match only (this item covers only ingredients with exactly its name)
        </label>
        ${e.error?o`<div class="error">${e.error}</div>`:c}
        <div class="actions">
          <button type="button" class="danger left" @click=${()=>this.askRemove(e.item)}>Remove</button>
          <button type="button" @click=${()=>this.edit=null}>Cancel</button>
          <button type="submit" class="primary">Save</button>
        </div>
      </form>
    </ks-modal>`}};ee.properties={...g.properties,show:{attribute:!1},fill:{type:Boolean,reflect:!0},search:{state:!0},edit:{state:!0},confirm:{state:!0}},ee.styles=[y,ue,m`
      :host {
        display: flex;
        flex-direction: column;
        min-height: 0;
      }
      :host([fill]) {
        height: 100%;
      }
      .top {
        flex: none;
        padding: 8px;
        display: flex;
        flex-direction: column;
        gap: 8px;
        border-bottom: 1px solid var(--ks-line);
      }
      form.add,
      .filters {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      form.add .name {
        flex: 3 1 180px;
      }
      form.add .aisle {
        flex: 2 1 120px;
        width: 140px;
      }
      .filters input {
        flex: 1 1 160px;
      }
      .seg {
        display: flex;
      }
      .seg button {
        border-radius: 0;
        margin-left: -1px;
        font-size: 14px;
      }
      .seg button:first-child {
        border-radius: 8px 0 0 8px;
        margin-left: 0;
      }
      .seg button:last-child {
        border-radius: 0 8px 8px 0;
      }
      .seg button[aria-pressed='true'] {
        background: var(--ks-accent);
        border-color: var(--ks-accent);
        color: #fff;
      }
      .list {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        padding-bottom: 8px;
      }
      :host(:not([fill])) .list {
        max-height: 520px;
      }
      .item {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 0 4px 0 12px;
        border-bottom: 1px solid var(--ks-line);
        min-height: 44px;
      }
      .name {
        flex: 1;
        min-width: 0;
        font-size: 16px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .state {
        flex: none;
        font-size: 13px;
        color: var(--ks-muted);
        text-align: right;
      }
      .out .name {
        color: var(--ks-muted);
      }
      .out-mark {
        color: var(--ks-danger);
        font-weight: 700;
      }
      .item button {
        flex: none;
        font-size: 14px;
      }
    `];f("ks-pantry-view",ee);var ze="kitchensmith-kiosk-hid-sidebar",Ut=[["meals","Meals"],["recipes","Recipes"],["shopping","Shopping"],["pantry","Pantry"]],Bt="kitchensmith-panel-tab",te=class extends v{constructor(){super();this.unlisten=null;this.kiosk=pe(window.location.search);this.narrow=!1,this.pcName="";let t=null;try{t=window.localStorage.getItem(Bt)}catch{t=null}this.tab=Ut.some(([i])=>i===t)?t:"meals"}tabFromAddress(){let t=_t(window.location.search);if(t){this.pick(t);try{window.history.replaceState(window.history.state,"",window.location.pathname+St(window.location.search)+window.location.hash)}catch{}}}connectedCallback(){super.connectedCallback(),this.tabFromAddress(),this.kiosk=pe(window.location.search);let t=!1;try{t=window.localStorage.getItem(ze)==="1"}catch{t=!1}let i=kt(this.kiosk,t);i.dock&&this.dispatchEvent(new CustomEvent("hass-dock-sidebar",{detail:{dock:i.dock},bubbles:!0,composed:!0}));try{i.hidByKiosk?window.localStorage.setItem(ze,"1"):window.localStorage.removeItem(ze)}catch{}this.attach()}disconnectedCallback(){super.disconnectedCallback(),this.unlisten&&this.unlisten(),this.unlisten=null}willUpdate(t){(t.has("hass")||t.has("panel"))&&this.attach(),t.has("route")&&this.tabFromAddress();let i=this.hass&&this.hass.themes;this.toggleAttribute("dark",!!(i&&i.darkMode))}attach(){if(!this.hass||!this.isConnected)return;let t=this.panel&&this.panel.config?this.panel.config.entry_id:void 0,i=de(this.hass,t);i===this.store&&this.unlisten||(this.unlisten&&this.unlisten(),this.store=i,this.unlisten=i.listen(()=>this.requestUpdate()),i.call("kitchensmith/info").then(s=>this.pcName=s.name||"",()=>{}))}pick(t){this.tab=t;try{window.localStorage.setItem(Bt,t)}catch{}}toggleMenu(){this.dispatchEvent(new CustomEvent("hass-toggle-menu",{bubbles:!0,composed:!0}))}render(){let t=this.store;return o`
      <nav role="tablist" aria-label="KitchenSmith">
        ${(this.narrow||this.hass&&this.hass.dockedSidebar==="always_hidden")&&!this.kiosk?o`<button class="menu" @click=${this.toggleMenu} aria-label="Home Assistant menu">&#9776;</button>`:c}
        <span class="brand">KitchenSmith</span>
        ${Ut.map(([i,s])=>o`<button role="tab" aria-selected=${this.tab===i} @click=${()=>this.pick(i)}>${s}</button>`)}
        ${this.pcName?o`<span class="pc">${this.pcName}</span>`:c}
      </nav>
      ${t&&!t.connected?o`<div class="bar" role="status">${le}</div>`:c}
      <main>${this.renderTab(t)}</main>
    `}renderTab(t){if(!t)return o`<div class="empty">Loading...</div>`;switch(this.tab){case"recipes":return o`<ks-recipes-view fill .store=${t}></ks-recipes-view>`;case"shopping":return o`<ks-shopping-view fill .store=${t}></ks-shopping-view>`;case"pantry":return o`<ks-pantry-view fill .store=${t}></ks-pantry-view>`;default:return o`<div class="scroll"><ks-meals-view .store=${t} .photos=${"all"}></ks-meals-view></div>`}}};te.properties={hass:{attribute:!1},narrow:{type:Boolean},route:{attribute:!1},panel:{attribute:!1},tab:{state:!0},pcName:{state:!0}},te.styles=[y,m`
      :host {
        display: flex;
        flex-direction: column;
        height: 100%;
        min-height: 100vh;
        background: var(--ks-page);
      }
      nav {
        flex: none;
        display: flex;
        align-items: center;
        gap: 2px;
        height: 48px;
        padding: 0 6px;
        background: var(--app-header-background-color, var(--ks-surface));
        color: var(--app-header-text-color, var(--ks-text));
        border-bottom: 1px solid var(--ks-line);
        overflow-x: auto;
        overflow-y: hidden;
      }
      nav button {
        border: none;
        background: transparent;
        color: inherit;
        border-radius: 0;
        border-bottom: 3px solid transparent;
        height: 48px;
        font-size: 15px;
        flex: none;
      }
      nav button[aria-selected='true'] {
        border-bottom-color: var(--ks-accent);
        font-weight: 700;
      }
      .brand {
        font-weight: 700;
        font-size: 16px;
        padding: 0 10px 0 6px;
        flex: none;
      }
      .pc {
        margin-left: auto;
        padding: 0 8px;
        font-size: 12px;
        opacity: 0.7;
        white-space: nowrap;
        flex: none;
      }
      .menu {
        font-size: 22px;
      }
      main {
        flex: 1;
        min-height: 0;
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      main > * {
        flex: 1;
        min-height: 0;
      }
      .scroll {
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
      }
      @media (max-width: 600px) {
        .brand,
        .pc {
          display: none;
        }
      }
    `];f("kitchensmith-panel",te);var ge=80,ie=class extends g{constructor(){super();this.onKey=t=>{t.key==="Escape"&&this.close()};this.date=G(),this.slot="Dinner",this.search="",this.picked=null,this.limit=ge,this.loadError="",this.error="",this.busy=!1}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this.onKey)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this.onKey)}storeReady(){this.load(!1)}firstUpdated(){let t=this.renderRoot.querySelector("input[type=search]");t&&t.focus()}load(t){this.store&&this.store.loadRecipes(t).then(()=>this.loadError="",i=>this.loadError=$(i))}close(t){this.dispatchEvent(new CustomEvent("close",{detail:t||null})),this.remove()}pick(t){this.picked=t,this.error=""}async add(){let t=this.store,i=this.picked;if(!(!t||!i||this.busy)){if(!Pe(this.date)){this.error="Choose a day.";return}this.busy=!0,this.error="";try{let s=await t.write("kitchensmith/meals/add",{date:this.date,slot:this.slot,recipe_id:i.id});if(t.refreshMeals(),s&&s.status==="already_planned"){this.error=i.name+" is already planned for "+this.slot.toLowerCase()+" on "+D(this.date)+".";return}this.close(s)}catch(s){this.error=$(s)}finally{this.busy=!1}}}onScroll(t){let i=t.target;i.scrollTop+i.clientHeight>i.scrollHeight-400&&(this.limit+=ge)}renderSearch(){let t=this.store&&this.store.recipes,i=t?Lt(t.recipes,this.search):[],s=i.slice(0,this.limit);return o`<header>
        <h2>Add to ${this.slot.toLowerCase()}, ${D(this.date)}</h2>
        <button class="plain" aria-label="Close" @click=${()=>this.close()}>&#x2715;</button>
      </header>
      <div class="search">
        <input
          type="search"
          placeholder="Search recipes..."
          aria-label="Search recipes"
          .value=${this.search}
          @input=${r=>{this.search=r.target.value,this.limit=ge}}
        />
      </div>
      <div class="list" @scroll=${this.onScroll}>
        ${t?s.length?s.map(r=>o`<button class="row" @click=${()=>this.pick(r)}>
                  ${_(r.thumb)}
                  <span class="text">
                    <span class="name">${r.name}</span>
                    ${r.category||r.subcategory?o`<span class="cat">${[r.category,r.subcategory].filter(a=>a).join(" / ")}</span>`:c}
                  </span>
                </button>`):o`<div class="empty">No recipes match.</div>`:o`<div class="empty">
              ${this.loadError?o`${this.loadError} <button @click=${()=>this.load(!0)}>Try again</button>`:"Loading recipes..."}
            </div>`}
        ${i.length>s.length?o`<button class="more" @click=${()=>this.limit+=ge}>Show more (${i.length-s.length})</button>`:c}
      </div>`}renderWhen(t){return o`<header>
        <button class="plain" aria-label="Back to the recipes" @click=${()=>this.picked=null}>&#x2190;</button>
        <h2>Add to the meal plan</h2>
        <button class="plain" aria-label="Close" @click=${()=>this.close()}>&#x2715;</button>
      </header>
      <div class="when">
        <div class="chosen">${_(t.thumb)}<span>${t.name}</span></div>
        <label
          >Day
          <input
            type="date"
            .value=${this.date}
            @change=${i=>this.date=i.target.value}
          />
        </label>
        <div class="slots" role="group" aria-label="Meal">
          ${k.map(i=>o`<button aria-pressed=${this.slot===i} @click=${()=>this.slot=i}>${i}</button>`)}
        </div>
        ${this.error?o`<div class="error" role="alert">${this.error}</div>`:c}
        <div class="actions">
          <button @click=${()=>this.picked=null}>Back</button>
          <button class="primary" ?disabled=${this.busy} @click=${()=>this.add()}>
            ${this.busy?"Adding...":"Add to "+this.slot.toLowerCase()}
          </button>
        </div>
      </div>`}render(){return o`<div class="box ${this.picked?"short":""}" role="dialog" aria-modal="true" aria-label="Plan a meal" @click=${t=>t.stopPropagation()}>
      ${this.picked?this.renderWhen(this.picked):this.renderSearch()}
    </div>`}};ie.properties={...g.properties,date:{state:!0},slot:{state:!0},search:{state:!0},picked:{state:!0},limit:{state:!0},loadError:{state:!0},error:{state:!0},busy:{state:!0}},ie.styles=[y,m`
      :host {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 10;
        background: rgba(0, 0, 0, 0.45);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 12px;
        animation: ks-fade 0.15s ease-out;
      }
      .box {
        background: var(--ks-surface);
        color: var(--ks-text);
        border-radius: 12px;
        width: 560px;
        max-width: 100%;
        height: 100%;
        max-height: 720px;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        box-shadow: 0 8px 30px rgba(0, 0, 0, 0.3);
      }
      .box.short {
        height: auto;
      }
      header {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 8px 8px 16px;
        border-bottom: 1px solid var(--ks-line);
      }
      h2 {
        flex: 1;
        margin: 0;
        font-size: 18px;
        min-width: 0;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .search {
        flex: none;
        padding: 8px;
      }
      .search input {
        width: 100%;
      }
      .list {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        padding: 0 8px 12px;
      }
      .row {
        display: flex;
        align-items: center;
        gap: 12px;
        width: 100%;
        min-height: 56px;
        border: none;
        border-bottom: 1px solid var(--ks-line);
        border-radius: 0;
        background: transparent;
        text-align: left;
        padding: 6px 8px;
      }
      .row .text {
        min-width: 0;
        display: flex;
        flex-direction: column;
      }
      .row .name,
      .row .cat {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .row .cat {
        font-size: 13px;
        color: var(--ks-muted);
      }
      .more {
        width: 100%;
        margin-top: 8px;
      }
      .when {
        flex: 1;
        overflow-y: auto;
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .chosen {
        display: flex;
        align-items: center;
        gap: 12px;
        font-size: 17px;
        font-weight: 600;
      }
      .chosen .thumb {
        width: 56px;
        height: 56px;
        border-radius: 8px;
      }
      label {
        display: flex;
        flex-direction: column;
        gap: 4px;
        font-size: 13px;
        color: var(--ks-muted);
      }
      .slots {
        display: flex;
        gap: 8px;
      }
      .slots button {
        flex: 1;
      }
      .slots button[aria-pressed='true'] {
        background: var(--ks-accent);
        border-color: var(--ks-accent);
        color: #fff;
        font-weight: 600;
      }
      .actions {
        display: flex;
        gap: 8px;
        justify-content: flex-end;
        margin-top: 6px;
      }
      .error {
        color: var(--ks-danger);
        font-size: 14px;
      }
    `];f("ks-plan-meal",ie);function jt(n,e,t){let i=document.createElement("ks-plan-meal");return i.store=n,i.slot=k.indexOf(e)>=0?e:"Dinner",t&&Pe(t)&&(i.date=t),i.addEventListener("click",s=>{s.target===i&&i.close()}),document.body.appendChild(i),i}var bi=m`
  ha-card {
    overflow: hidden;
    display: flex;
    flex-direction: column;
    height: 100%;
  }
  .card-title {
    font-size: 18px;
    font-weight: 600;
    padding: 12px 16px 4px;
  }
`,w=class extends v{constructor(){super();this.unlisten=null;this.config={type:""}}setConfig(t){if(!t)throw new Error("Invalid configuration");this.config={...t}}getCardSize(){return 6}connectedCallback(){super.connectedCallback(),this.attach()}disconnectedCallback(){super.disconnectedCallback(),this.unlisten&&this.unlisten(),this.unlisten=null}willUpdate(t){(t.has("hass")||t.has("config"))&&this.attach();let i=this.hass&&this.hass.themes;this.toggleAttribute("dark",!!(i&&i.darkMode))}attach(){if(!this.hass||!this.isConnected)return;let t=de(this.hass,this.config.entry_id);t===this.store&&this.unlisten||(this.unlisten&&this.unlisten(),this.store=t,this.unlisten=t.listen(()=>this.requestUpdate()))}defaultTitle(){return""}render(){let t=this.config.title!==void 0?this.config.title:this.defaultTitle(),i=this.store;return o`<ha-card>
      ${t?o`<div class="card-title">${t}</div>`:c}
      ${i&&!i.connected?o`<div class="bar" role="status">${le}</div>`:c}
      ${i?this.body(i):o`<div class="empty">Loading...</div>`}
    </ha-card>`}};w.properties={hass:{attribute:!1},config:{state:!0}},w.styles=[y,bi];function ye(n){return Array.isArray(n.slots)?n.slots.filter(e=>typeof e=="string"):[]}var He=class extends w{static getStubConfig(){return{type:"custom:kitchensmith-meals-card",days_back:2,days_ahead:7}}static getConfigElement(){return document.createElement("kitchensmith-meals-card-editor")}defaultTitle(){return"Meals"}getCardSize(){return 8}body(e){let t=this.config;return o`<ks-meals-view
      .store=${e}
      .daysBack=${q(t.days_back,0,2,2)}
      .daysAhead=${q(t.days_ahead,0,7,7)}
      .slots=${ye(t)}
      .photos=${t.photos==="today"||t.photos==="none"?t.photos:"all"}
    ></ks-meals-view>`}},Ue=class extends w{static getStubConfig(){return{type:"custom:kitchensmith-today-card"}}static getConfigElement(){return document.createElement("kitchensmith-today-card-editor")}defaultTitle(){return"Today"}getCardSize(){return 4}body(e){return o`<ks-meals-view .store=${e} .todayOnly=${!0} .photos=${"all"} .slots=${ye(this.config)}></ks-meals-view>`}},be=class extends w{static getStubConfig(){return{type:"custom:kitchensmith-today-compact-card"}}static getConfigElement(){return document.createElement("kitchensmith-today-compact-card-editor")}defaultTitle(){return"Today"}getCardSize(){return 2}getGridOptions(){return{columns:6,min_columns:4}}open(e){this.store&&z(this.store,e.id,e.planned_servings)}plan(e){this.store&&jt(this.store,e,this.store.meals?this.store.meals.today:void 0)}body(e){if(!e.meals)return o`<div class="empty">${e.connected?"Loading meals...":T}</div>`;let t=vt(e.meals,ye(this.config));return o`<div class="cols" style="--ks-cols:${t.length}">
      ${t.map(i=>o`<div class="col">
          <div class="slot-name ${i.slot}">
            <span>${i.slot}</span>
            ${i.recipes.length?o`<button class="more" aria-label=${"Plan another recipe for "+i.slot.toLowerCase()} @click=${()=>this.plan(i.slot)}>+</button>`:c}
          </div>
          ${i.recipes.length?i.recipes.map(s=>o`<button class="recipe" title=${s.name} @click=${()=>this.open(s)}>
                    ${_(s.has_photo?s.thumb:void 0)}<span class="name">${s.name}</span>
                  </button>`):o`<button class="add" aria-label=${"Plan a recipe for "+i.slot.toLowerCase()} @click=${()=>this.plan(i.slot)}>+</button>`}
        </div>`)}
    </div>`}};be.styles=[...w.styles,m`
      .cols {
        display: grid;
        grid-template-columns: repeat(var(--ks-cols, 3), minmax(0, 1fr));
        gap: 8px;
        padding: 6px 12px 12px;
      }
      .col {
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .slot-name {
        font-size: 12px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        padding: 2px 0 4px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 4px;
        min-height: 28px;
      }
      .slot-name .more {
        min-width: 32px;
        min-height: 28px;
        height: 28px;
        padding: 0;
        border: none;
        background: transparent;
        color: var(--ks-muted);
        font-size: 20px;
        line-height: 1;
      }
      .Breakfast {
        color: var(--ks-breakfast);
      }
      .Lunch {
        color: var(--ks-lunch);
      }
      .Dinner {
        color: var(--ks-dinner);
      }
      .recipe {
        border: none;
        background: transparent;
        padding: 3px 0;
        min-height: 42px;
        display: flex;
        align-items: center;
        gap: 8px;
        text-align: left;
        font-size: 15px;
        color: var(--ks-text);
        line-height: 1.25;
      }
      .recipe .thumb {
        width: 36px;
        height: 36px;
      }
      .recipe .name {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
      }
      .add {
        width: 44px;
        height: 36px;
        border: 1px dashed var(--ks-line);
        border-radius: 8px;
        background: transparent;
        color: var(--ks-muted);
        font-size: 22px;
        line-height: 1;
        padding: 0;
      }
    `];var Be=class extends w{static getStubConfig(){return{type:"custom:kitchensmith-recipes-card"}}static getConfigElement(){return document.createElement("kitchensmith-recipes-card-editor")}defaultTitle(){return"Recipes"}body(e){return o`<ks-recipes-view .store=${e} .category=${this.config.category||null}></ks-recipes-view>`}},je=class extends w{static getStubConfig(){return{type:"custom:kitchensmith-shopping-card",show_checked:!0,compact:!1}}static getConfigElement(){return document.createElement("kitchensmith-shopping-card-editor")}defaultTitle(){return"Shopping list"}body(e){return o`<ks-shopping-view
      .store=${e}
      .showChecked=${this.config.show_checked!==!1}
      .compact=${this.config.compact===!0}
    ></ks-shopping-view>`}},Ke=class extends w{static getStubConfig(){return{type:"custom:kitchensmith-pantry-card",show:"all"}}static getConfigElement(){return document.createElement("kitchensmith-pantry-card-editor")}defaultTitle(){return"Pantry"}body(e){return o`<ks-pantry-view .store=${e} .show=${zt(this.config.show)?this.config.show:"all"}></ks-pantry-view>`}},S=class extends v{constructor(){super();this.fields=[];this.config={type:""}}setConfig(t){this.config={...t}}change(t,i){let s={...this.config};i===""||i===void 0||Array.isArray(i)&&!i.length?delete s[t]:s[t]=i,this.config=s,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:s},bubbles:!0,composed:!0}))}renderField(t){let i=this.config;switch(t.kind){case"text":return o`<label>${t.label}
          <input .value=${String(i[t.key]===void 0?"":i[t.key])} @change=${s=>this.change(t.key,s.target.value.trim())} />
        </label>`;case"number":return o`<label>${t.label}
          <input type="number" min=${t.min} max=${t.max} .value=${String(q(i[t.key],t.min,t.max,t.fallback))}
            @change=${s=>this.change(t.key,q(s.target.value,t.min,t.max,t.fallback))} />
        </label>`;case"bool":return o`<label class="check">
          <input type="checkbox" .checked=${i[t.key]===void 0?t.fallback:i[t.key]===!0}
            @change=${s=>this.change(t.key,s.target.checked)} />
          ${t.label}
        </label>`;case"select":return o`<label>${t.label}
          <select @change=${s=>this.change(t.key,s.target.value)}>
            ${t.options.map(([s,r])=>o`<option value=${s} ?selected=${(i[t.key]||t.fallback)===s}>${r}</option>`)}
          </select>
        </label>`;default:{let s=ye(this.config);return o`<div>
          <div class="muted" style="font-size:13px">${t.label} (none ticked shows all)</div>
          <div class="slots">
            ${k.map(r=>o`<label class="check">
                <input type="checkbox" .checked=${s.indexOf(r)>=0}
                  @change=${a=>{let l=a.target.checked,d=k.filter(p=>p===r?l:s.indexOf(p)>=0);this.change(t.key,d)}} />
                ${r}
              </label>`)}
          </div>
        </div>`}}}render(){return o`<div class="ed">
      ${this.renderField({key:"title",label:"Title (blank for the default)",kind:"text"})}
      ${this.fields.map(t=>this.renderField(t))}
    </div>`}};S.properties={hass:{attribute:!1},config:{state:!0}},S.styles=[y,m`
      .ed {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      label {
        display: flex;
        flex-direction: column;
        gap: 4px;
        font-size: 13px;
        color: var(--ks-muted);
      }
      label.check {
        flex-direction: row;
        align-items: center;
        gap: 10px;
        font-size: 15px;
        color: var(--ks-text);
      }
      .slots {
        display: flex;
        gap: 16px;
        flex-wrap: wrap;
      }
    `];var Fe=class extends S{constructor(){super(...arguments);this.fields=[{key:"days_back",label:"Days before today (0-2)",kind:"number",min:0,max:2,fallback:2},{key:"days_ahead",label:"Days after today (0-7)",kind:"number",min:0,max:7,fallback:7},{key:"slots",label:"Meals",kind:"slots"},{key:"photos",label:"Photos",kind:"select",options:[["all","Every day"],["today","Today's only"],["none","None"]],fallback:"all"}]}},We=class extends S{constructor(){super(...arguments);this.fields=[{key:"slots",label:"Meals",kind:"slots"}]}},qe=class extends S{constructor(){super(...arguments);this.fields=[{key:"slots",label:"Meals",kind:"slots"}]}},Ge=class extends S{constructor(){super(...arguments);this.fields=[{key:"category",label:"Start with this category (blank for all)",kind:"text"}]}},Ye=class extends S{constructor(){super(...arguments);this.fields=[{key:"show_checked",label:"Show checked-off rows",kind:"bool",fallback:!0},{key:"compact",label:'Compact (no "From")',kind:"bool",fallback:!1}]}},Ve=class extends S{constructor(){super(...arguments);this.fields=[{key:"show",label:"Show",kind:"select",options:[["all","All"],["on_hand","On hand"],["out","Out"]],fallback:"all"}]}},Kt=[{type:"kitchensmith-meals-card",name:"KitchenSmith meals",description:"Planned meals, 2 days back to 7 ahead; a tap opens the recipe.",card:He,editor:Fe},{type:"kitchensmith-today-card",name:"KitchenSmith today",description:"Today's meals, large, with photos.",card:Ue,editor:We},{type:"kitchensmith-today-compact-card",name:"KitchenSmith today (compact)",description:"Today's breakfast, lunch and dinner in one small card, with small photos; a tap opens the recipe, + plans a meal.",card:be,editor:qe},{type:"kitchensmith-recipes-card",name:"KitchenSmith recipes",description:"Browse the recipe library by category.",card:Be,editor:Ge},{type:"kitchensmith-shopping-card",name:"KitchenSmith shopping list",description:"The shopping list, with add, check, edit and more.",card:je,editor:Ye},{type:"kitchensmith-pantry-card",name:"KitchenSmith pantry",description:"The pantry: on hand, out, add and edit.",card:Ke,editor:Ve}];function Ft(){for(let e of Kt)f(e.type,e.card),f(e.type+"-editor",e.editor);let n=window;n.customCards=n.customCards||[];for(let e of Kt)n.customCards.some(t=>t.type===e.type)||n.customCards.push({type:e.type,name:e.name,description:e.description,preview:!1,documentationURL:"https://github.com/VibeForgeDev/kitchensmith-homeassistant"})}function Wt(n){let e=n&&n.entry_id?{entry_id:n.entry_id}:{},t=(i,s,r,a)=>({title:i,path:s,icon:r,panel:!0,cards:[{...a,...e}]});return{title:"KitchenSmith",views:[t("Today","today","mdi:silverware-fork-knife",{type:"custom:kitchensmith-today-card"}),t("Meals","meals","mdi:calendar-month",{type:"custom:kitchensmith-meals-card",days_back:2,days_ahead:7}),t("Recipes","recipes","mdi:book-open-variant",{type:"custom:kitchensmith-recipes-card"}),t("Shopping","shopping","mdi:cart",{type:"custom:kitchensmith-shopping-card"}),t("Pantry","pantry","mdi:fridge",{type:"custom:kitchensmith-pantry-card",show:"all"})]}}var Je=class extends HTMLElement{static async generate(e,t){return Wt(e)}};function qt(){f("ll-strategy-dashboard-kitchensmith",Je)}Ft();qt();
