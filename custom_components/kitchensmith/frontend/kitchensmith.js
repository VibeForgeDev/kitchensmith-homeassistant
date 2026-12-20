var Q=globalThis,tt=Q.ShadowRoot&&(Q.ShadyCSS===void 0||Q.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,dt=Symbol(),Kt=new WeakMap,P=class{constructor(t,e,i){if(this._$cssResult$=!0,i!==dt)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(tt&&t===void 0){let i=e!==void 0&&e.length===1;i&&(t=Kt.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),i&&Kt.set(e,t))}return t}toString(){return this.cssText}},Ft=n=>new P(typeof n=="string"?n:n+"",void 0,dt),u=(n,...t)=>{let e=n.length===1?n[0]:t.reduce((i,s,r)=>i+(a=>{if(a._$cssResult$===!0)return a.cssText;if(typeof a=="number")return a;throw Error("Value passed to 'css' function must be a 'css' function result: "+a+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+n[r+1],n[0]);return new P(e,n,dt)},Wt=(n,t)=>{if(tt)n.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let i=document.createElement("style"),s=Q.litNonce;s!==void 0&&i.setAttribute("nonce",s),i.textContent=e.cssText,n.appendChild(i)}},pt=tt?n=>n:n=>n instanceof CSSStyleSheet?(t=>{let e="";for(let i of t.cssRules)e+=i.cssText;return Ft(e)})(n):n;var{is:Le,defineProperty:Pe,getOwnPropertyDescriptor:Ne,getOwnPropertyNames:He,getOwnPropertySymbols:De,getPrototypeOf:ze}=Object,et=globalThis,Gt=et.trustedTypes,Ue=Gt?Gt.emptyScript:"",Be=et.reactiveElementPolyfillSupport,N=(n,t)=>n,ht={toAttribute(n,t){switch(t){case Boolean:n=n?Ue:null;break;case Object:case Array:n=n==null?n:JSON.stringify(n)}return n},fromAttribute(n,t){let e=n;switch(t){case Boolean:e=n!==null;break;case Number:e=n===null?null:Number(n);break;case Object:case Array:try{e=JSON.parse(n)}catch{e=null}}return e}},qt=(n,t)=>!Le(n,t),Yt={attribute:!0,type:String,converter:ht,reflect:!1,useDefault:!1,hasChanged:qt};Symbol.metadata??=Symbol("metadata"),et.litPropertyMetadata??=new WeakMap;var k=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=Yt){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let i=Symbol(),s=this.getPropertyDescriptor(t,i,e);s!==void 0&&Pe(this.prototype,t,s)}}static getPropertyDescriptor(t,e,i){let{get:s,set:r}=Ne(this.prototype,t)??{get(){return this[e]},set(a){this[e]=a}};return{get:s,set(a){let c=s?.call(this);r?.call(this,a),this.requestUpdate(t,c,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??Yt}static _$Ei(){if(this.hasOwnProperty(N("elementProperties")))return;let t=ze(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(N("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(N("properties"))){let e=this.properties,i=[...He(e),...De(e)];for(let s of i)this.createProperty(s,e[s])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[i,s]of e)this.elementProperties.set(i,s)}this._$Eh=new Map;for(let[e,i]of this.elementProperties){let s=this._$Eu(e,i);s!==void 0&&this._$Eh.set(s,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let i=new Set(t.flat(1/0).reverse());for(let s of i)e.unshift(pt(s))}else t!==void 0&&e.push(pt(t));return e}static _$Eu(t,e){let i=e.attribute;return i===!1?void 0:typeof i=="string"?i:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let i of e.keys())this.hasOwnProperty(i)&&(t.set(i,this[i]),delete this[i]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Wt(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,i){this._$AK(t,i)}_$ET(t,e){let i=this.constructor.elementProperties.get(t),s=this.constructor._$Eu(t,i);if(s!==void 0&&i.reflect===!0){let r=(i.converter?.toAttribute!==void 0?i.converter:ht).toAttribute(e,i.type);this._$Em=t,r==null?this.removeAttribute(s):this.setAttribute(s,r),this._$Em=null}}_$AK(t,e){let i=this.constructor,s=i._$Eh.get(t);if(s!==void 0&&this._$Em!==s){let r=i.getPropertyOptions(s),a=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:ht;this._$Em=s;let c=a.fromAttribute(e,r.type);this[s]=c??this._$Ej?.get(s)??c,this._$Em=null}}requestUpdate(t,e,i,s=!1,r){if(t!==void 0){let a=this.constructor;if(s===!1&&(r=this[t]),i??=a.getPropertyOptions(t),!((i.hasChanged??qt)(r,e)||i.useDefault&&i.reflect&&r===this._$Ej?.get(t)&&!this.hasAttribute(a._$Eu(t,i))))return;this.C(t,e,i)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:i,reflect:s,wrapped:r},a){i&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,a??e??this[t]),r!==!0||a!==void 0)||(this._$AL.has(t)||(this.hasUpdated||i||(e=void 0),this._$AL.set(t,e)),s===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,r]of this._$Ep)this[s]=r;this._$Ep=void 0}let i=this.constructor.elementProperties;if(i.size>0)for(let[s,r]of i){let{wrapped:a}=r,c=this[s];a!==!0||this._$AL.has(s)||c===void 0||this.C(s,void 0,r,c)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(i=>i.hostUpdate?.()),this.update(e)):this._$EM()}catch(i){throw t=!1,this._$EM(),i}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(t){}firstUpdated(t){}};k.elementStyles=[],k.shadowRootOptions={mode:"open"},k[N("elementProperties")]=new Map,k[N("finalized")]=new Map,Be?.({ReactiveElement:k}),(et.reactiveElementVersions??=[]).push("2.1.2");var vt=globalThis,Vt=n=>n,it=vt.trustedTypes,Jt=it?it.createPolicy("lit-html",{createHTML:n=>n}):void 0,ie="$lit$",S=`lit$${Math.random().toFixed(9).slice(2)}$`,se="?"+S,je=`<${se}>`,C=document,D=()=>C.createComment(""),z=n=>n===null||typeof n!="object"&&typeof n!="function",xt=Array.isArray,Ke=n=>xt(n)||typeof n?.[Symbol.iterator]=="function",ut=`[ 	
\f\r]`,H=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Zt=/-->/g,Xt=/>/g,E=RegExp(`>|${ut}(?:([^\\s"'>=/]+)(${ut}*=${ut}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Qt=/'/g,te=/"/g,ne=/^(?:script|style|textarea|title)$/i,kt=n=>(t,...e)=>({_$litType$:n,strings:t,values:e}),o=kt(1),oi=kt(2),ai=kt(3),T=Symbol.for("lit-noChange"),l=Symbol.for("lit-nothing"),ee=new WeakMap,A=C.createTreeWalker(C,129);function re(n,t){if(!xt(n)||!n.hasOwnProperty("raw"))throw Error("invalid template strings array");return Jt!==void 0?Jt.createHTML(t):t}var Fe=(n,t)=>{let e=n.length-1,i=[],s,r=t===2?"<svg>":t===3?"<math>":"",a=H;for(let c=0;c<e;c++){let d=n[c],p,f,h=-1,x=0;for(;x<d.length&&(a.lastIndex=x,f=a.exec(d),f!==null);)x=a.lastIndex,a===H?f[1]==="!--"?a=Zt:f[1]!==void 0?a=Xt:f[2]!==void 0?(ne.test(f[2])&&(s=RegExp("</"+f[2],"g")),a=E):f[3]!==void 0&&(a=E):a===E?f[0]===">"?(a=s??H,h=-1):f[1]===void 0?h=-2:(h=a.lastIndex-f[2].length,p=f[1],a=f[3]===void 0?E:f[3]==='"'?te:Qt):a===te||a===Qt?a=E:a===Zt||a===Xt?a=H:(a=E,s=void 0);let _=a===E&&n[c+1].startsWith("/>")?" ":"";r+=a===H?d+je:h>=0?(i.push(p),d.slice(0,h)+ie+d.slice(h)+S+_):d+S+(h===-2?c:_)}return[re(n,r+(n[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),i]},U=class n{constructor({strings:t,_$litType$:e},i){let s;this.parts=[];let r=0,a=0,c=t.length-1,d=this.parts,[p,f]=Fe(t,e);if(this.el=n.createElement(p,i),A.currentNode=this.el.content,e===2||e===3){let h=this.el.content.firstChild;h.replaceWith(...h.childNodes)}for(;(s=A.nextNode())!==null&&d.length<c;){if(s.nodeType===1){if(s.hasAttributes())for(let h of s.getAttributeNames())if(h.endsWith(ie)){let x=f[a++],_=s.getAttribute(h).split(S),X=/([.?@])?(.*)/.exec(x);d.push({type:1,index:r,name:X[2],strings:_,ctor:X[1]==="."?ft:X[1]==="?"?gt:X[1]==="@"?bt:O}),s.removeAttribute(h)}else h.startsWith(S)&&(d.push({type:6,index:r}),s.removeAttribute(h));if(ne.test(s.tagName)){let h=s.textContent.split(S),x=h.length-1;if(x>0){s.textContent=it?it.emptyScript:"";for(let _=0;_<x;_++)s.append(h[_],D()),A.nextNode(),d.push({type:2,index:++r});s.append(h[x],D())}}}else if(s.nodeType===8)if(s.data===se)d.push({type:2,index:r});else{let h=-1;for(;(h=s.data.indexOf(S,h+1))!==-1;)d.push({type:7,index:r}),h+=S.length-1}r++}}static createElement(t,e){let i=C.createElement("template");return i.innerHTML=t,i}};function I(n,t,e=n,i){if(t===T)return t;let s=i!==void 0?e._$Co?.[i]:e._$Cl,r=z(t)?void 0:t._$litDirective$;return s?.constructor!==r&&(s?._$AO?.(!1),r===void 0?s=void 0:(s=new r(n),s._$AT(n,e,i)),i!==void 0?(e._$Co??=[])[i]=s:e._$Cl=s),s!==void 0&&(t=I(n,s._$AS(n,t.values),s,i)),t}var mt=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:i}=this._$AD,s=(t?.creationScope??C).importNode(e,!0);A.currentNode=s;let r=A.nextNode(),a=0,c=0,d=i[0];for(;d!==void 0;){if(a===d.index){let p;d.type===2?p=new B(r,r.nextSibling,this,t):d.type===1?p=new d.ctor(r,d.name,d.strings,this,t):d.type===6&&(p=new yt(r,this,t)),this._$AV.push(p),d=i[++c]}a!==d?.index&&(r=A.nextNode(),a++)}return A.currentNode=C,s}p(t){let e=0;for(let i of this._$AV)i!==void 0&&(i.strings!==void 0?(i._$AI(t,i,e),e+=i.strings.length-2):i._$AI(t[e])),e++}},B=class n{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,i,s){this.type=2,this._$AH=l,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=i,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=I(this,t,e),z(t)?t===l||t==null||t===""?(this._$AH!==l&&this._$AR(),this._$AH=l):t!==this._$AH&&t!==T&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):Ke(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==l&&z(this._$AH)?this._$AA.nextSibling.data=t:this.T(C.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:i}=t,s=typeof i=="number"?this._$AC(t):(i.el===void 0&&(i.el=U.createElement(re(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===s)this._$AH.p(e);else{let r=new mt(s,this),a=r.u(this.options);r.p(e),this.T(a),this._$AH=r}}_$AC(t){let e=ee.get(t.strings);return e===void 0&&ee.set(t.strings,e=new U(t)),e}k(t){xt(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,i,s=0;for(let r of t)s===e.length?e.push(i=new n(this.O(D()),this.O(D()),this,this.options)):i=e[s],i._$AI(r),s++;s<e.length&&(this._$AR(i&&i._$AB.nextSibling,s),e.length=s)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let i=Vt(t).nextSibling;Vt(t).remove(),t=i}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},O=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,i,s,r){this.type=1,this._$AH=l,this._$AN=void 0,this.element=t,this.name=e,this._$AM=s,this.options=r,i.length>2||i[0]!==""||i[1]!==""?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=l}_$AI(t,e=this,i,s){let r=this.strings,a=!1;if(r===void 0)t=I(this,t,e,0),a=!z(t)||t!==this._$AH&&t!==T,a&&(this._$AH=t);else{let c=t,d,p;for(t=r[0],d=0;d<r.length-1;d++)p=I(this,c[i+d],e,d),p===T&&(p=this._$AH[d]),a||=!z(p)||p!==this._$AH[d],p===l?t=l:t!==l&&(t+=(p??"")+r[d+1]),this._$AH[d]=p}a&&!s&&this.j(t)}j(t){t===l?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},ft=class extends O{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===l?void 0:t}},gt=class extends O{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==l)}},bt=class extends O{constructor(t,e,i,s,r){super(t,e,i,s,r),this.type=5}_$AI(t,e=this){if((t=I(this,t,e,0)??l)===T)return;let i=this._$AH,s=t===l&&i!==l||t.capture!==i.capture||t.once!==i.once||t.passive!==i.passive,r=t!==l&&(i===l||s);s&&this.element.removeEventListener(this.name,this,i),r&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},yt=class{constructor(t,e,i){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(t){I(this,t)}};var We=vt.litHtmlPolyfillSupport;We?.(U,B),(vt.litHtmlVersions??=[]).push("3.3.3");var oe=(n,t,e)=>{let i=e?.renderBefore??t,s=i._$litPart$;if(s===void 0){let r=e?.renderBefore??null;i._$litPart$=s=new B(t.insertBefore(D(),r),r,void 0,e??{})}return s._$AI(n),s};var wt=globalThis,v=class extends k{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=oe(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return T}};v._$litElement$=!0,v.finalized=!0,wt.litElementHydrateSupport?.({LitElement:v});var Ge=wt.litElementPolyfillSupport;Ge?.({LitElement:v});(wt.litElementVersions??=[]).push("4.2.2");var st="KitchenSmith PC isn't answering. Showing what it last sent.",Ye="KitchenSmith PC isn't answering, so nothing was changed. Try again when it's back.",M="Nothing to show until the KitchenSmith PC answers.",qe="KitchenSmith isn't set up in Home Assistant.",ae="Already in my kitchen",L="Other",nt="Uncategorized",$t="Nothing planned";function R(n){let t=n||{};return t.code==="unavailable"?Ye:t.code==="not_loaded"?qe:t.message?t.message:"Something went wrong. Try again."}function _t(n){return(n||{}).code==="unavailable"}function le(n,t){return[n,t].filter(e=>e&&e.trim()).join(" ")}var j=["Breakfast","Lunch","Dinner"];function ce(n){let t=j.indexOf(n);return t<0?j.length:t}function Ve(n){return n.slice().sort((t,e)=>ce(t.slot)-ce(e.slot))}function de(n,t){return n.date===t||n.is_today?"today":n.date<t?"past":"future"}function pe(n){let t=n.split("-").map(r=>parseInt(r,10)),e=new Date(Date.UTC(t[0],t[1]-1,t[2])),i=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],s=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];return i[e.getUTCDay()]+" "+e.getUTCDate()+" "+s[e.getUTCMonth()]}function he(n,t){if(!n)return[];let e=n.today,i=n.days.findIndex(r=>r.date===e);return(i<0?n.days:n.days.slice(Math.max(0,i-t.daysBack),i+t.daysAhead+1)).map(r=>({...r,slots:Ve(r.slots.filter(a=>!t.slots.length||t.slots.indexOf(a.slot)>=0))}))}function K(n,t,e,i){let s=typeof n=="number"?n:parseInt(String(n),10);return isNaN(s)?i:Math.min(e,Math.max(t,Math.round(s)))}function St(n=new Date){let t=n.getMonth()+1,e=n.getDate();return n.getFullYear()+"-"+(t<10?"0":"")+t+"-"+(e<10?"0":"")+e}var Je=300*1e3,Ze=60*1e3,Et=class{constructor(t,e){this.connected=!0;this.shopping=null;this.pantry=null;this.meals=null;this.recipes=null;this.recipesAt=0;this.listeners=new Set;this.unsubscribe=null;this.subscribing=!1;this.dayTimer=null;this.day=St();this.stopTimer=null;this.onVisible=()=>{document.visibilityState==="visible"&&this.refresh()};this.hass=t,this.entryId=e}msg(t,e={}){let i={type:t,...e};return this.entryId&&(i.entry_id=this.entryId),i}async call(t,e={}){try{return await this.hass.callWS(this.msg(t,e))}catch(i){throw _t(i)&&this.connected&&(this.connected=!1,this.emit()),i}}listen(t){return this.listeners.add(t),this.stopTimer&&(clearTimeout(this.stopTimer),this.stopTimer=null),this.start(),()=>{this.listeners.delete(t),!this.listeners.size&&!this.stopTimer&&(this.stopTimer=setTimeout(()=>this.stop(),1e4))}}emit(){this.listeners.forEach(t=>t())}apply(t){typeof t.connected=="boolean"&&(this.connected=t.connected),t.shopping&&(this.shopping=t.shopping),t.pantry&&(this.pantry=t.pantry),t.meals&&(this.meals=t.meals),this.emit()}start(){this.unsubscribe||this.subscribing||(this.subscribing=!0,this.hass.connection.subscribeMessage(t=>this.apply(t),this.msg("kitchensmith/subscribe")).then(t=>{this.subscribing=!1,this.unsubscribe=t,this.listeners.size||this.stop()},t=>{this.subscribing=!1,this.connected=!_t(t)&&this.connected,this.emit()}),document.addEventListener("visibilitychange",this.onVisible),this.dayTimer=setInterval(()=>{let t=St();t!==this.day&&(this.day=t,this.refreshMeals())},Ze))}stop(){if(this.stopTimer=null,this.unsubscribe){try{this.unsubscribe()}catch{}this.unsubscribe=null}document.removeEventListener("visibilitychange",this.onVisible),this.dayTimer&&clearInterval(this.dayTimer),this.dayTimer=null}refresh(){this.refreshLists(),this.refreshMeals()}refreshLists(){this.call("kitchensmith/shopping").then(t=>this.apply({shopping:t,connected:!0}),()=>{}),this.call("kitchensmith/pantry").then(t=>this.apply({pantry:t,connected:!0}),()=>{})}refreshMeals(){this.call("kitchensmith/meals").then(t=>this.apply({meals:t,connected:!0}),()=>{})}async loadRecipes(t=!1){if(!t&&this.recipes&&Date.now()-this.recipesAt<Je)return this.recipes;let e=await this.call("kitchensmith/recipes");return this.recipes=e,this.recipesAt=Date.now(),this.emit(),e}recipe(t,e){let i={recipe_id:t};return e&&(i.servings=e),this.call("kitchensmith/recipe",i)}async write(t,e={}){if(!this.connected)throw{code:"unavailable",message:""};return await this.call(t,e)}},ue=new WeakMap;function rt(n,t){let e=ue.get(n.connection);e||(e=new Map,ue.set(n.connection,e));let i=t||"",s=e.get(i);return s||(s=new Et(n,t),e.set(i,s)),s.hass=n,s}var y=u`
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
`;function g(n,t){customElements.get(n)||customElements.define(n,t)}function At(n){let t=n.charAt(0)==="?"?n.slice(1):n;for(let e of t.split("&")){if(!e)continue;let i=e.indexOf("=");if(decodeURIComponent(i<0?e:e.slice(0,i)).toLowerCase()!=="kiosk")continue;let r=i<0?"":decodeURIComponent(e.slice(i+1)).toLowerCase();return r!=="0"&&r!=="false"}return!1}function me(n,t){return n?{dock:"always_hidden",hidByKiosk:!0}:t?{dock:"docked",hidByKiosk:!1}:{dock:null,hidByKiosk:!1}}var b=class extends v{constructor(){super();this.unlisten=null;this.messageTimer=null;this.message=""}connectedCallback(){super.connectedCallback(),this.relisten()}disconnectedCallback(){super.disconnectedCallback(),this.unlisten&&this.unlisten(),this.unlisten=null,this.listened=void 0}willUpdate(e){e.has("store")&&this.relisten();let i=this.store&&this.store.hass.themes;this.toggleAttribute("dark",!!(i&&i.darkMode))}relisten(){!this.isConnected||this.store===this.listened||(this.unlisten&&this.unlisten(),this.listened=this.store,this.unlisten=this.store?this.store.listen(()=>this.storeChanged()):null,this.store&&this.storeReady())}storeReady(){}storeChanged(){this.requestUpdate()}flash(e){this.message=e,this.messageTimer&&clearTimeout(this.messageTimer),this.messageTimer=setTimeout(()=>this.message="",4e3)}async act(e,i){try{return await e(),i&&this.flash(i),!0}catch(s){return this.flash(R(s)),!1}}};b.properties={store:{attribute:!1},message:{state:!0}};function fe(n){let t=[];for(let e of n){let i=e.section&&e.section.trim()?e.section.trim():null,s=t[t.length-1];s&&s.title===i?s.items.push(e):t.push({title:i,items:[e]})}return t}function ge(n,t){let e=parseFloat((n||"").trim());if(isNaN(e))return t>0?"1":null;let i=Math.round(e)+t;return i<1?null:String(i)}var Xe="\u2605",Qe="\u2606";function be(n){if(!n||n<1)return"";let t=Math.min(5,Math.round(n)),e="";for(let i=0;i<5;i++)e+=i<t?Xe:Qe;return e}var ye=700,F=class extends b{constructor(){super();this.loadSeq=0;this.onResize=()=>{this.narrow=window.innerWidth<ye};this.onKey=e=>{e.key==="Escape"&&(this.photoOpen?this.photoOpen=!1:this.infoOpen?this.infoOpen=!1:this.close())};this.recipe=null,this.error="",this.servings=null,this.narrow=window.innerWidth<ye,this.tab="ingredients",this.photoOpen=!1,this.infoOpen=!1,this.busy=!1}connectedCallback(){super.connectedCallback(),window.addEventListener("resize",this.onResize),window.addEventListener("keydown",this.onKey),this.store&&this.store.hass.themes&&this.store.hass.themes.darkMode&&this.setAttribute("dark","")}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("resize",this.onResize),window.removeEventListener("keydown",this.onKey)}storeReady(){this.load(this.servings)}async load(e){if(!this.store)return;let i=++this.loadSeq;this.busy=!0;try{let s=await this.store.recipe(this.recipeId,e);if(i!==this.loadSeq)return;this.recipe=s,this.error=""}catch(s){if(i!==this.loadSeq)return;this.recipe?this.flash(R(s)):this.error=R(s)}finally{i===this.loadSeq&&(this.busy=!1)}}close(){this.dispatchEvent(new CustomEvent("closed",{bubbles:!0,composed:!0})),this.parentNode&&this.parentNode.removeChild(this)}step(e){if(!this.recipe)return;let i=ge(this.recipe.servings,e);i&&this.load(i)}addToList(){let e=this.recipe,i=this.store;if(!e||!i)return;let s={recipe_id:e.id};e.servings&&(s.servings=e.servings),this.act(()=>i.write("kitchensmith/shopping/add_recipe",s),e.name+"'s ingredients are on the shopping list.")}render(){let e=this.recipe;if(!e)return o`<header>
          <button class="plain" @click=${this.close} aria-label="Back">&larr;</button>
          <div class="title"><div class="name">${this.error?"Recipe":"Loading..."}</div></div>
        </header>
        <div class="center">${this.error||""}</div>`;let i=[],s=[e.category,e.subcategory].filter(c=>c).join(" > ");s&&i.push(s),e.rating&&i.push(o`<span class="stars" aria-label=${e.rating+" stars"}>${be(e.rating)}</span>`),e.oven&&i.push("Oven "+e.oven);let r=i.map((c,d)=>o`${d?" \xB7 ":""}${c}`),a=e.tags.length||e.cookbook||e.author||e.source_url;return o`
      <header class=${this.narrow?"narrow":""}>
        <button class="plain" @click=${this.close} aria-label="Back">&larr;</button>
        ${e.has_photo&&e.thumb?o`<button class="thumb" @click=${()=>this.photoOpen=!0} aria-label="Show the photo">
              <img src=${e.thumb} alt="" />
            </button>`:l}
        <div class="title">
          <div class="name">${e.name}</div>
          <div class="meta">${r}</div>
        </div>
        <div class="stepper">
          ${e.can_scale?o`<button @click=${()=>this.step(-1)} ?disabled=${this.busy} aria-label="Fewer servings">-</button>`:l}
          <div class="count"><b>${e.servings||"-"}</b>${e.servings_unit||"servings"}</div>
          ${e.can_scale?o`<button @click=${()=>this.step(1)} ?disabled=${this.busy} aria-label="More servings">+</button>`:l}
        </div>
        ${a?o`<button class="plain" @click=${()=>this.infoOpen=!this.infoOpen} aria-label="More about this recipe">i</button>`:l}
      </header>
      ${this.narrow?o`<div class="tabs" role="tablist">
            <button role="tab" aria-selected=${this.tab==="ingredients"} @click=${()=>this.tab="ingredients"}>Ingredients</button>
            <button role="tab" aria-selected=${this.tab==="steps"} @click=${()=>this.tab="steps"}>Steps</button>
          </div>`:l}
      <div class="body ${this.narrow?"narrow":""}">
        ${!this.narrow||this.tab==="ingredients"?this.renderIngredients(e):l}
        ${!this.narrow||this.tab==="steps"?this.renderSteps(e):l}
      </div>
      ${this.infoOpen?this.renderInfo(e):l}
      ${this.photoOpen&&e.photo?o`<button class="photo" @click=${()=>this.photoOpen=!1} aria-label="Close the photo">
            <img src=${e.photo} alt=${e.name} />
          </button>`:l}
      ${this.message?o`<div class="toast" role="status">${this.message}</div>`:l}
    `}renderIngredients(e){return o`<div class="col ingredients">
      <h3>Ingredients</h3>
      ${fe(e.ingredients).map(i=>o`${i.title?o`<div class="section">${i.title}</div>`:l}
          <ul>
            ${i.items.map(s=>o`<li class="ing">
                ${s.text}${s.notes.length?o` <span class="ing-note">${s.notes.join("; ")}</span>`:l}
              </li>`)}
          </ul>`)}
      ${e.ingredients.length?o`<button class="add" @click=${this.addToList}>+ Add ingredients to shopping list</button>`:o`<div class="muted">No ingredients.</div>`}
    </div>`}renderSteps(e){return o`<div class="col steps">
      <h3>Steps</h3>
      ${e.steps.length?o`<ol>${e.steps.map(i=>o`<li>${i}</li>`)}</ol>`:o`<div class="muted">No steps.</div>`}
      ${e.notes.length?o`<div class="notes">
            <h3>Notes</h3>
            ${e.notes.map(i=>o`<p>${i}</p>`)}
          </div>`:l}
    </div>`}renderInfo(e){let i=e.source_url&&/^https?:\/\//i.test(e.source_url)?e.source_url:null;return o`<div class="info" role="dialog" aria-label="About this recipe">
      <dl>
        ${e.tags.length?o`<dt>Tags</dt><dd>${e.tags.join(", ")}</dd>`:l}
        ${e.cookbook?o`<dt>Cookbook</dt><dd>${e.cookbook}</dd>`:l}
        ${e.author?o`<dt>Author</dt><dd>${e.author}</dd>`:l}
        ${e.source_url?o`<dt>Source</dt>
              <dd>${i?o`<a href=${i} target="_blank" rel="noopener noreferrer">${e.source_url}</a>`:e.source_url}</dd>`:l}
      </dl>
    </div>`}};F.properties={...b.properties,recipeId:{attribute:!1},servings:{attribute:!1},recipe:{state:!0},error:{state:!0},narrow:{state:!0},tab:{state:!0},photoOpen:{state:!0},infoOpen:{state:!0},busy:{state:!0}},F.styles=[y,u`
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
    `];g("ks-recipe-view",F);function ot(n,t,e){let i=document.createElement("ks-recipe-view");return i.recipeId=t,i.servings=e||null,i.store=n,document.body.appendChild(i),i}var W=class extends b{constructor(){super(),this.daysBack=2,this.daysAhead=7,this.slots=[],this.photos="today",this.columns=!1,this.todayOnly=!1}open(t){this.store&&ot(this.store,t.id,t.planned_servings)}render(){let t=this.store;if(!t||!t.meals)return o`<div class="empty">${t&&!t.connected?M:"Loading meals..."}</div>`;let e=this.todayOnly?0:this.daysBack,i=this.todayOnly?0:this.daysAhead,s=he(t.meals,{daysBack:e,daysAhead:i,slots:this.slots});return s.length?o`<div class="days ${this.columns&&s.length>4?"two":""} ${this.todayOnly?"big":""}">
      ${s.map(r=>this.renderDay(r,t.meals.today))}
    </div>`:o`<div class="empty">${$t}</div>`}renderDay(t,e){let i=de(t,e),s=this.photos==="all"||this.photos!=="none"&&i==="today";return o`<div class="day ${i}">
      <div class="date">${i==="today"?o`<span class="today-mark">Today</span>`:l}${pe(t.date)}</div>
      <div class="slots">
        ${t.slots.length?t.slots.map(r=>o`<div class="slot">
                <div class="slot-name ${r.slot}">${r.slot}</div>
                <div class="recipes">
                  ${r.recipes.map(a=>o`<button class="recipe" @click=${()=>this.open(a)}>
                      ${s&&a.thumb?o`<img src=${a.thumb} alt="" loading="lazy" />`:l}
                      <span>${a.name}</span>
                    </button>`)}
                </div>
              </div>`):o`<div class="nothing">${$t}</div>`}
      </div>
    </div>`}};W.properties={...b.properties,daysBack:{attribute:!1},daysAhead:{attribute:!1},slots:{attribute:!1},photos:{attribute:!1},columns:{attribute:!1},todayOnly:{attribute:!1}},W.styles=[y,u`
      :host {
        display: block;
      }
      .days {
        padding: 6px 8px;
      }
      .days.two {
        column-count: 2;
        column-gap: 12px;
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
    `];g("ks-meals-view",W);var Ct={numeric:!0,sensitivity:"base"};function Tt(n){return n.category&&n.category.trim()?n.category.trim():nt}function ve(n){return Array.from(new Set(n)).sort((e,i)=>e===nt?1:i===nt?-1:e.localeCompare(i,void 0,Ct))}function xe(n){return ve(n.map(Tt))}function ke(n,t,e){let i=e.trim().toLowerCase(),s=n.filter(c=>(!t||Tt(c)===t)&&(!i||c.name.toLowerCase().indexOf(i)>=0)),r=new Map;for(let c of s){let d=Tt(c),p=r.get(d);p||(p=[],r.set(d,p)),p.push(c)}let a=[];for(let c of ve(Array.from(r.keys()))){a.push({kind:"heading",label:c});let d=r.get(c).slice().sort((p,f)=>{let h=(p.subcategory||"").toLowerCase(),x=(f.subcategory||"").toLowerCase();return h!==x?h?x?h.localeCompare(x,void 0,Ct):-1:1:p.name.localeCompare(f.name,void 0,Ct)});for(let p of d)a.push({kind:"recipe",label:p.subcategory?p.subcategory+" / "+p.name:p.name,recipe:p})}return a}var G=120,Y=class extends b{constructor(){super();this.ro=null;this.category=null,this.fill=!1,this.search="",this.limit=G,this.loadError="",this.wide=!0}connectedCallback(){super.connectedCallback(),typeof ResizeObserver<"u"&&(this.ro=new ResizeObserver(e=>{let s=(e[0]?e[0].contentRect.width:1e3)>=600;s!==this.wide&&(this.wide=s)}),this.ro.observe(this))}disconnectedCallback(){super.disconnectedCallback(),this.ro&&this.ro.disconnect(),this.ro=null}storeReady(){this.load(!1)}load(e){this.store&&this.store.loadRecipes(e).then(()=>this.loadError="",i=>this.loadError=R(i))}pick(e){this.category=e,this.limit=G}onScroll(e){let i=e.target;i.scrollTop+i.clientHeight>i.scrollHeight-400&&(this.limit+=G)}render(){let e=this.store,i=e&&e.recipes;if(!i)return o`<div class="empty">
        ${this.loadError?o`${this.loadError} <button @click=${()=>this.load(!0)}>Try again</button>`:"Loading recipes..."}
      </div>`;let s=i.categories&&i.categories.length?i.categories:xe(i.recipes),r=ke(i.recipes,this.category,this.search),a=r.slice(0,this.limit);return o`<div class="${this.wide?"":"narrow"}" style="display:flex;flex-direction:column;flex:1;min-height:0">
      <div class="top">
        <input
          type="search"
          placeholder="Search recipes..."
          aria-label="Search recipes"
          .value=${this.search}
          @input=${c=>{this.search=c.target.value,this.limit=G}}
        />
      </div>
      <div class="main">
        <div class="chips" role="group" aria-label="Categories">
          <button class="chip" aria-pressed=${this.category===null} @click=${()=>this.pick(null)}>All (${i.count})</button>
          ${s.map(c=>o`<button class="chip" aria-pressed=${this.category===c} @click=${()=>this.pick(c)}>${c}</button>`)}
        </div>
        <div class="list" @scroll=${this.onScroll}>
          ${a.length?a.map(c=>c.kind==="heading"?o`<div class="heading">${c.label}</div>`:o`<button class="row" @click=${()=>e&&c.recipe&&ot(e,c.recipe.id)}>
                      ${c.recipe&&c.recipe.subcategory?o`<span class="sub">${c.recipe.subcategory} /</span> ${c.recipe.name}`:c.label}
                    </button>`):o`<div class="empty">No recipes match.</div>`}
          ${r.length>a.length?o`<button class="more" @click=${()=>this.limit+=G}>Show more (${r.length-a.length})</button>`:l}
        </div>
      </div>
    </div>`}};Y.properties={...b.properties,category:{attribute:!1},fill:{type:Boolean,reflect:!0},search:{state:!0},limit:{state:!0},loadError:{state:!0},wide:{state:!0}},Y.styles=[y,u`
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
        display: block;
        width: 100%;
        border: none;
        border-bottom: 1px solid var(--ks-line);
        border-radius: 0;
        background: transparent;
        text-align: left;
        padding: 0 8px 0 20px;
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
    `];g("ks-recipes-view",Y);var q=class extends v{constructor(){super();this.onKey=e=>{e.key==="Escape"&&this.close()};this.heading=""}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this.onKey)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this.onKey)}close(){this.dispatchEvent(new CustomEvent("close"))}render(){return o`<div class="backdrop" @click=${e=>e.target===e.currentTarget&&this.close()}>
      <div class="box" role="dialog" aria-modal="true" aria-label=${this.heading}>
        ${this.heading?o`<h2>${this.heading}</h2>`:""}
        <slot></slot>
      </div>
    </div>`}};q.properties={heading:{type:String}},q.styles=[y,u`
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
    `];g("ks-modal",q);var at=u`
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
`;function lt(n,t){return n?o`<ks-modal .heading=${n.heading} @close=${t}>
    <p style="margin:0 0 12px">${n.text}</p>
    <div class="actions">
      <button @click=${t}>Cancel</button>
      <button
        class="primary"
        style="background:var(--ks-danger);border-color:var(--ks-danger)"
        @click=${()=>{t(),n.run()}}
      >
        ${n.action}
      </button>
    </div>
  </ks-modal>`:l}var ti={numeric:!0,sensitivity:"base"};function we(n,t=!0){let e=new Map,i=[];for(let r of n){if(!t&&r.checked)continue;if(r.in_pantry){i.push(r);continue}let a=r.aisle&&r.aisle.trim()?r.aisle.trim():L,c=e.get(a);c||(c=[],e.set(a,c)),c.push(r)}let s=[];return e.forEach((r,a)=>s.push({title:a,pantry:!1,items:r})),{toBuy:s,inKitchen:i.length?{title:ae,pantry:!0,items:i}:null}}function ct(...n){let t=new Set;for(let e of n)for(let i of e)i.aisle&&i.aisle.trim()&&t.add(i.aisle.trim());return Array.from(t).sort((e,i)=>e.localeCompare(i,void 0,ti))}function m(n){let t=(n||"").trim();return t||null}var V=class extends b{constructor(){super(),this.showChecked=!0,this.compact=!1,this.fill=!1,this.edit=null,this.confirm=null}add(t){t.preventDefault();let e=t.target,i=p=>e.elements.namedItem(p).value,s=i("name").trim();if(!s||!this.store)return;let r={name:s},a=m(i("amount")),c=m(i("unit"));a&&(r.amount=a),c&&(r.unit=c);let d=this.store;this.act(async()=>{let p=await d.write("kitchensmith/shopping/add",r);e.reset(),e.elements.namedItem("name").focus(),p.status==="merged"?this.flash(s+" was added to the row already on the list."):p.status==="duplicate"&&this.flash(s+" is already on the list.")})}setChecked(t,e){let i=this.store,s=e.checked;i&&this.act(()=>i.write("kitchensmith/shopping/update",{item_id:t.id,checked:s})).then(r=>{r||(e.checked=t.checked)})}needToBuy(t){let e=this.store;e&&this.act(async()=>{let i=await e.write("kitchensmith/shopping/need_to_buy",{item_id:t.id});this.flash(i.pantry_marked_out?t.name+" moved to buy, and marked out in the pantry.":t.name+" moved to buy.")})}openEdit(t){this.edit={item:t,name:t.name,amount:t.amount||"",unit:t.unit||"",aisle:t.aisle||"",source:t.source||"",error:""}}async save(){let t=this.edit,e=this.store;if(!t||!e)return;if(!t.name.trim()){this.edit={...t,error:"The name can't be blank."};return}let i={item_id:t.item.id};if(t.name.trim()!==t.item.name&&(i.name=t.name.trim()),m(t.amount)!==m(t.item.amount)&&(i.amount=m(t.amount)),m(t.unit)!==m(t.item.unit)&&(i.unit=m(t.unit)),m(t.aisle)!==m(t.item.aisle)&&(i.aisle=m(t.aisle)),m(t.source)!==m(t.item.source)&&(i.source=m(t.source)),Object.keys(i).length===1){this.edit=null;return}await this.act(()=>e.write("kitchensmith/shopping/update",i))&&(this.edit=null)}askRemove(t){let e=this.store;e&&(this.edit=null,this.confirm={heading:"Remove "+t.name+"?",text:"It comes off the shopping list on every device.",action:"Remove",run:()=>this.act(()=>e.write("kitchensmith/shopping/remove",{item_id:t.id}))})}askClear(){let t=this.store;t&&(this.confirm={heading:"Clear the shopping list?",text:"Every row comes off, on every device. This cannot be undone.",action:"Clear the list",run:()=>this.act(()=>t.write("kitchensmith/shopping/clear"),"The shopping list is clear.")})}addWeek(){let t=this.store;t&&this.act(async()=>{let e=await t.write("kitchensmith/shopping/add_week");this.flash(e.meals?"This week's "+e.meals+(e.meals===1?" meal is":" meals are")+" on the list.":"Nothing is planned this week.")})}render(){let t=this.store,e=t&&t.shopping,i=ct(e?e.items:[],t&&t.pantry?t.pantry.items:[]);return o`
      <form class="add" @submit=${this.add}>
        <input class="name" name="name" placeholder="Add an item" aria-label="Item name" autocomplete="off" maxlength="200" />
        <input class="amount" name="amount" placeholder="Amount" aria-label="Amount" autocomplete="off" maxlength="50" />
        <input class="unit" name="unit" placeholder="Unit" aria-label="Unit" autocomplete="off" maxlength="50" />
        <button class="primary" type="submit">Add</button>
      </form>
      <div class="list">${e?this.renderList(e.items):o`<div class="empty">${t&&!t.connected?M:"Loading the list..."}</div>`}</div>
      <div class="footer">
        <button @click=${this.addWeek}>Add this week's meals</button>
        <button class="danger" @click=${this.askClear} ?disabled=${!e||!e.items.length}>Clear the list...</button>
      </div>
      ${this.edit?this.renderEdit(this.edit,i):l}
      ${lt(this.confirm,()=>this.confirm=null)}
      ${this.message?o`<div class="toast" role="status">${this.message}</div>`:l}
    `}renderList(t){if(!t.length)return o`<div class="empty">The shopping list is empty.</div>`;let e=we(t,this.showChecked);return!e.toBuy.length&&!e.inKitchen?o`<div class="empty">Everything is checked off.</div>`:o`
      ${e.toBuy.length?o`<div class="section">Need to buy</div>`:l}
      ${e.toBuy.map(i=>this.renderGroup(i))}
      ${e.inKitchen?this.renderGroup(e.inKitchen):l}
    `}renderGroup(t){return o`${t.pantry?o`<div class="section">${t.title}</div>`:o`<div class="group-title">${t.title}</div>`}
      ${t.items.map(e=>this.renderItem(e))}`}renderItem(t){let e=le(t.amount,t.unit);return o`<div class="item ${t.checked?"checked":""}">
      <label class="check">
        <input
          type="checkbox"
          .checked=${t.checked}
          aria-label=${"Got "+t.name}
          @change=${i=>this.setChecked(t,i.target)}
        />
      </label>
      <div class="what">
        <span class="name">${t.name}</span>
        ${e?o`<span class="amount">${e}</span>`:l}
        ${t.source&&!this.compact?o`<span class="from">From: ${t.source}</span>`:l}
      </div>
      ${t.in_pantry?o`<button @click=${()=>this.needToBuy(t)}>Need to buy</button>`:l}
      <button class="plain" @click=${()=>this.openEdit(t)} aria-label=${"Edit "+t.name}>Edit</button>
    </div>`}renderEdit(t,e){let i=s=>r=>{this.edit={...this.edit,[s]:r.target.value,error:""}};return o`<ks-modal .heading=${"Edit "+t.item.name} @close=${()=>this.edit=null}>
      <form class="form" @submit=${s=>(s.preventDefault(),this.save())}>
        <label>Name <input .value=${t.name} @input=${i("name")} maxlength="200" /></label>
        <div class="row">
          <label>Amount <input .value=${t.amount} @input=${i("amount")} maxlength="50" /></label>
          <label>Unit <input .value=${t.unit} @input=${i("unit")} maxlength="50" /></label>
        </div>
        <label>Aisle <input .value=${t.aisle} @input=${i("aisle")} list="ks-aisles" maxlength="100" /></label>
        <datalist id="ks-aisles">${e.map(s=>o`<option value=${s}></option>`)}</datalist>
        <label>From <input .value=${t.source} @input=${i("source")} maxlength="500" /></label>
        ${t.error?o`<div class="error">${t.error}</div>`:l}
        <div class="actions">
          <button type="button" class="danger left" @click=${()=>this.askRemove(t.item)}>Remove</button>
          <button type="button" @click=${()=>this.edit=null}>Cancel</button>
          <button type="submit" class="primary">Save</button>
        </div>
      </form>
    </ks-modal>`}};V.properties={...b.properties,showChecked:{attribute:!1},compact:{attribute:!1},fill:{type:Boolean,reflect:!0},edit:{state:!0},confirm:{state:!0}},V.styles=[y,at,u`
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
    `];g("ks-shopping-view",V);var $e={numeric:!0,sensitivity:"base"};function _e(n,t,e=""){let i=e.trim().toLowerCase();return n.filter(s=>t==="on_hand"&&!s.on_hand||t==="out"&&s.on_hand?!1:!i||s.name.toLowerCase().indexOf(i)>=0)}function Se(n){let t=new Map;for(let i of n){let s=i.aisle&&i.aisle.trim()?i.aisle.trim():L,r=t.get(s);r||(r=[],t.set(s,r)),r.push(i)}return Array.from(t.keys()).sort((i,s)=>i===L?1:s===L?-1:i.localeCompare(s,void 0,$e)).map(i=>({title:i,items:t.get(i).slice().sort((s,r)=>s.name.localeCompare(r.name,void 0,$e))}))}function Ee(n){return n==="on_hand"||n==="out"||n==="all"}function Ae(n){let t=n.trim();if(!t)return null;if(!/^\d{4}-\d{2}-\d{2}$/.test(t))return;let e=new Date(t+"T00:00:00Z");if(!(isNaN(e.getTime())||e.toISOString().slice(0,10)!==t))return t}var J=class extends b{constructor(){super(),this.show="all",this.fill=!1,this.search="",this.edit=null,this.confirm=null}add(t){t.preventDefault();let e=t.target,i=d=>e.elements.namedItem(d).value,s=i("name").trim(),r=this.store;if(!s||!r)return;let a={name:s},c=m(i("aisle"));c&&(a.aisle=c),this.act(async()=>{let d=await r.write("kitchensmith/pantry/add",a);e.reset(),this.flash(d.status==="already_there"?s+" is already in the pantry.":s+" is in the pantry.")})}setOnHand(t,e){let i=this.store;i&&this.act(()=>i.write("kitchensmith/pantry/update",{item_id:t.id,on_hand:e}))}openEdit(t){this.edit={item:t,aisle:t.aisle||"",addedOn:t.added_on||"",exactMatch:t.exact_match,error:""}}async save(){let t=this.edit,e=this.store;if(!t||!e)return;let i=Ae(t.addedOn);if(i===void 0){this.edit={...t,error:"The date must be YYYY-MM-DD, or blank."};return}let s={item_id:t.item.id};if(m(t.aisle)!==m(t.item.aisle)&&(s.aisle=m(t.aisle)),i!==t.item.added_on&&(s.added_on=i),t.exactMatch!==t.item.exact_match&&(s.exact_match=t.exactMatch),Object.keys(s).length===1){this.edit=null;return}await this.act(()=>e.write("kitchensmith/pantry/update",s))&&(this.edit=null)}askRemove(t){let e=this.store;e&&(this.edit=null,this.confirm={heading:"Remove "+t.name+"?",text:"It comes out of the pantry on every device.",action:"Remove",run:()=>this.act(()=>e.write("kitchensmith/pantry/remove",{item_id:t.id}))})}render(){let t=this.store,e=t&&t.pantry,i=ct(e?e.items:[],t&&t.shopping?t.shopping.items:[]),s=[["on_hand","On hand"],["out","Out"],["all","All"]];return o`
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
      <div class="list">${e?this.renderList(e.items):o`<div class="empty">${t&&!t.connected?M:"Loading the pantry..."}</div>`}</div>
      ${this.edit?this.renderEdit(this.edit,i):l}
      ${lt(this.confirm,()=>this.confirm=null)}
      ${this.message?o`<div class="toast" role="status">${this.message}</div>`:l}
    `}renderList(t){let e=_e(t,this.show,this.search);return e.length?Se(e).map(i=>o`<div class="group-title">${i.title}</div>
        ${i.items.map(s=>o`<div class="item ${s.on_hand?"":"out"}">
            <span class="name">${s.name}</span>
            <span class="state">
              ${s.on_hand?"on hand":o`<span class="out-mark">OUT</span>`}
              ${s.added_on&&s.on_hand?o`<br />added ${s.added_on}`:l}
              ${s.exact_match?o`<br />exact match`:l}
            </span>
            ${s.on_hand?o`<button @click=${()=>this.setOnHand(s,!1)}>Mark out</button>`:o`<button @click=${()=>this.setOnHand(s,!0)}>Put back</button>`}
            <button class="plain" @click=${()=>this.openEdit(s)} aria-label=${"Edit "+s.name}>Edit</button>
          </div>`)}`):o`<div class="empty">${t.length?"Nothing matches.":"The pantry is empty."}</div>`}renderEdit(t,e){return o`<ks-modal .heading=${"Edit "+t.item.name} @close=${()=>this.edit=null}>
      <form class="form" @submit=${i=>(i.preventDefault(),this.save())}>
        <label>Aisle
          <input .value=${t.aisle} list="ks-pantry-aisles" maxlength="100"
            @input=${i=>this.edit={...this.edit,aisle:i.target.value,error:""}} />
        </label>
        <label>Added (YYYY-MM-DD, or blank)
          <input .value=${t.addedOn} placeholder="YYYY-MM-DD" inputmode="numeric" maxlength="10"
            @input=${i=>this.edit={...this.edit,addedOn:i.target.value,error:""}} />
        </label>
        <label class="check">
          <input type="checkbox" .checked=${t.exactMatch}
            @change=${i=>this.edit={...this.edit,exactMatch:i.target.checked}} />
          Exact match only (this item covers only ingredients with exactly its name)
        </label>
        ${t.error?o`<div class="error">${t.error}</div>`:l}
        <div class="actions">
          <button type="button" class="danger left" @click=${()=>this.askRemove(t.item)}>Remove</button>
          <button type="button" @click=${()=>this.edit=null}>Cancel</button>
          <button type="submit" class="primary">Save</button>
        </div>
      </form>
    </ks-modal>`}};J.properties={...b.properties,show:{attribute:!1},fill:{type:Boolean,reflect:!0},search:{state:!0},edit:{state:!0},confirm:{state:!0}},J.styles=[y,at,u`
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
    `];g("ks-pantry-view",J);var Rt="kitchensmith-kiosk-hid-sidebar",Ce=[["meals","Meals"],["recipes","Recipes"],["shopping","Shopping"],["pantry","Pantry"]],Te="kitchensmith-panel-tab",Z=class extends v{constructor(){super();this.unlisten=null;this.kiosk=At(window.location.search);this.narrow=!1,this.pcName="";let e=null;try{e=window.localStorage.getItem(Te)}catch{e=null}this.tab=Ce.some(([i])=>i===e)?e:"meals"}connectedCallback(){super.connectedCallback(),this.kiosk=At(window.location.search);let e=!1;try{e=window.localStorage.getItem(Rt)==="1"}catch{e=!1}let i=me(this.kiosk,e);i.dock&&this.dispatchEvent(new CustomEvent("hass-dock-sidebar",{detail:{dock:i.dock},bubbles:!0,composed:!0}));try{i.hidByKiosk?window.localStorage.setItem(Rt,"1"):window.localStorage.removeItem(Rt)}catch{}this.attach()}disconnectedCallback(){super.disconnectedCallback(),this.unlisten&&this.unlisten(),this.unlisten=null}willUpdate(e){(e.has("hass")||e.has("panel"))&&this.attach();let i=this.hass&&this.hass.themes;this.toggleAttribute("dark",!!(i&&i.darkMode))}attach(){if(!this.hass||!this.isConnected)return;let e=this.panel&&this.panel.config?this.panel.config.entry_id:void 0,i=rt(this.hass,e);i===this.store&&this.unlisten||(this.unlisten&&this.unlisten(),this.store=i,this.unlisten=i.listen(()=>this.requestUpdate()),i.call("kitchensmith/info").then(s=>this.pcName=s.name||"",()=>{}))}pick(e){this.tab=e;try{window.localStorage.setItem(Te,e)}catch{}}toggleMenu(){this.dispatchEvent(new CustomEvent("hass-toggle-menu",{bubbles:!0,composed:!0}))}render(){let e=this.store;return o`
      <nav role="tablist" aria-label="KitchenSmith">
        ${(this.narrow||this.hass&&this.hass.dockedSidebar==="always_hidden")&&!this.kiosk?o`<button class="menu" @click=${this.toggleMenu} aria-label="Home Assistant menu">&#9776;</button>`:l}
        <span class="brand">KitchenSmith</span>
        ${Ce.map(([i,s])=>o`<button role="tab" aria-selected=${this.tab===i} @click=${()=>this.pick(i)}>${s}</button>`)}
        ${this.pcName?o`<span class="pc">${this.pcName}</span>`:l}
      </nav>
      ${e&&!e.connected?o`<div class="bar" role="status">${st}</div>`:l}
      <main>${this.renderTab(e)}</main>
    `}renderTab(e){if(!e)return o`<div class="empty">Loading...</div>`;switch(this.tab){case"recipes":return o`<ks-recipes-view fill .store=${e}></ks-recipes-view>`;case"shopping":return o`<ks-shopping-view fill .store=${e}></ks-shopping-view>`;case"pantry":return o`<ks-pantry-view fill .store=${e}></ks-pantry-view>`;default:return o`<div class="scroll"><ks-meals-view .store=${e} .columns=${!this.narrow}></ks-meals-view></div>`}}};Z.properties={hass:{attribute:!1},narrow:{type:Boolean},route:{attribute:!1},panel:{attribute:!1},tab:{state:!0},pcName:{state:!0}},Z.styles=[y,u`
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
    `];g("kitchensmith-panel",Z);var ei=u`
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
`,w=class extends v{constructor(){super();this.unlisten=null;this.config={type:""}}setConfig(e){if(!e)throw new Error("Invalid configuration");this.config={...e}}getCardSize(){return 6}connectedCallback(){super.connectedCallback(),this.attach()}disconnectedCallback(){super.disconnectedCallback(),this.unlisten&&this.unlisten(),this.unlisten=null}willUpdate(e){(e.has("hass")||e.has("config"))&&this.attach();let i=this.hass&&this.hass.themes;this.toggleAttribute("dark",!!(i&&i.darkMode))}attach(){if(!this.hass||!this.isConnected)return;let e=rt(this.hass,this.config.entry_id);e===this.store&&this.unlisten||(this.unlisten&&this.unlisten(),this.store=e,this.unlisten=e.listen(()=>this.requestUpdate()))}defaultTitle(){return""}render(){let e=this.config.title!==void 0?this.config.title:this.defaultTitle(),i=this.store;return o`<ha-card>
      ${e?o`<div class="card-title">${e}</div>`:l}
      ${i&&!i.connected?o`<div class="bar" role="status">${st}</div>`:l}
      ${i?this.body(i):o`<div class="empty">Loading...</div>`}
    </ha-card>`}};w.properties={hass:{attribute:!1},config:{state:!0}},w.styles=[y,ei];function Bt(n){return Array.isArray(n.slots)?n.slots.filter(t=>typeof t=="string"):[]}var It=class extends w{static getStubConfig(){return{type:"custom:kitchensmith-meals-card",days_back:2,days_ahead:7}}static getConfigElement(){return document.createElement("kitchensmith-meals-card-editor")}defaultTitle(){return"Meals"}getCardSize(){return 8}body(t){let e=this.config;return o`<ks-meals-view
      .store=${t}
      .daysBack=${K(e.days_back,0,2,2)}
      .daysAhead=${K(e.days_ahead,0,7,7)}
      .slots=${Bt(e)}
      .photos=${e.photos==="all"||e.photos==="none"?e.photos:"today"}
    ></ks-meals-view>`}},Ot=class extends w{static getStubConfig(){return{type:"custom:kitchensmith-today-card"}}static getConfigElement(){return document.createElement("kitchensmith-today-card-editor")}defaultTitle(){return"Today"}getCardSize(){return 4}body(t){return o`<ks-meals-view .store=${t} .todayOnly=${!0} .photos=${"all"} .slots=${Bt(this.config)}></ks-meals-view>`}},Mt=class extends w{static getStubConfig(){return{type:"custom:kitchensmith-recipes-card"}}static getConfigElement(){return document.createElement("kitchensmith-recipes-card-editor")}defaultTitle(){return"Recipes"}body(t){return o`<ks-recipes-view .store=${t} .category=${this.config.category||null}></ks-recipes-view>`}},Lt=class extends w{static getStubConfig(){return{type:"custom:kitchensmith-shopping-card",show_checked:!0,compact:!1}}static getConfigElement(){return document.createElement("kitchensmith-shopping-card-editor")}defaultTitle(){return"Shopping list"}body(t){return o`<ks-shopping-view
      .store=${t}
      .showChecked=${this.config.show_checked!==!1}
      .compact=${this.config.compact===!0}
    ></ks-shopping-view>`}},Pt=class extends w{static getStubConfig(){return{type:"custom:kitchensmith-pantry-card",show:"all"}}static getConfigElement(){return document.createElement("kitchensmith-pantry-card-editor")}defaultTitle(){return"Pantry"}body(t){return o`<ks-pantry-view .store=${t} .show=${Ee(this.config.show)?this.config.show:"all"}></ks-pantry-view>`}},$=class extends v{constructor(){super();this.fields=[];this.config={type:""}}setConfig(e){this.config={...e}}change(e,i){let s={...this.config};i===""||i===void 0||Array.isArray(i)&&!i.length?delete s[e]:s[e]=i,this.config=s,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:s},bubbles:!0,composed:!0}))}renderField(e){let i=this.config;switch(e.kind){case"text":return o`<label>${e.label}
          <input .value=${String(i[e.key]===void 0?"":i[e.key])} @change=${s=>this.change(e.key,s.target.value.trim())} />
        </label>`;case"number":return o`<label>${e.label}
          <input type="number" min=${e.min} max=${e.max} .value=${String(K(i[e.key],e.min,e.max,e.fallback))}
            @change=${s=>this.change(e.key,K(s.target.value,e.min,e.max,e.fallback))} />
        </label>`;case"bool":return o`<label class="check">
          <input type="checkbox" .checked=${i[e.key]===void 0?e.fallback:i[e.key]===!0}
            @change=${s=>this.change(e.key,s.target.checked)} />
          ${e.label}
        </label>`;case"select":return o`<label>${e.label}
          <select @change=${s=>this.change(e.key,s.target.value)}>
            ${e.options.map(([s,r])=>o`<option value=${s} ?selected=${(i[e.key]||e.fallback)===s}>${r}</option>`)}
          </select>
        </label>`;default:{let s=Bt(this.config);return o`<div>
          <div class="muted" style="font-size:13px">${e.label} (none ticked shows all)</div>
          <div class="slots">
            ${j.map(r=>o`<label class="check">
                <input type="checkbox" .checked=${s.indexOf(r)>=0}
                  @change=${a=>{let c=a.target.checked,d=j.filter(p=>p===r?c:s.indexOf(p)>=0);this.change(e.key,d)}} />
                ${r}
              </label>`)}
          </div>
        </div>`}}}render(){return o`<div class="ed">
      ${this.renderField({key:"title",label:"Title (blank for the default)",kind:"text"})}
      ${this.fields.map(e=>this.renderField(e))}
    </div>`}};$.properties={hass:{attribute:!1},config:{state:!0}},$.styles=[y,u`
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
    `];var Nt=class extends ${constructor(){super(...arguments);this.fields=[{key:"days_back",label:"Days before today (0-2)",kind:"number",min:0,max:2,fallback:2},{key:"days_ahead",label:"Days after today (0-7)",kind:"number",min:0,max:7,fallback:7},{key:"slots",label:"Meals",kind:"slots"},{key:"photos",label:"Photos",kind:"select",options:[["today","Today's only"],["all","Every day"],["none","None"]],fallback:"today"}]}},Ht=class extends ${constructor(){super(...arguments);this.fields=[{key:"slots",label:"Meals",kind:"slots"}]}},Dt=class extends ${constructor(){super(...arguments);this.fields=[{key:"category",label:"Start with this category (blank for all)",kind:"text"}]}},zt=class extends ${constructor(){super(...arguments);this.fields=[{key:"show_checked",label:"Show checked-off rows",kind:"bool",fallback:!0},{key:"compact",label:'Compact (no "From")',kind:"bool",fallback:!1}]}},Ut=class extends ${constructor(){super(...arguments);this.fields=[{key:"show",label:"Show",kind:"select",options:[["all","All"],["on_hand","On hand"],["out","Out"]],fallback:"all"}]}},Re=[{type:"kitchensmith-meals-card",name:"KitchenSmith meals",description:"Planned meals, 2 days back to 7 ahead; a tap opens the recipe.",card:It,editor:Nt},{type:"kitchensmith-today-card",name:"KitchenSmith today",description:"Today's meals, large, with photos.",card:Ot,editor:Ht},{type:"kitchensmith-recipes-card",name:"KitchenSmith recipes",description:"Browse the recipe library by category.",card:Mt,editor:Dt},{type:"kitchensmith-shopping-card",name:"KitchenSmith shopping list",description:"The shopping list, with add, check, edit and more.",card:Lt,editor:zt},{type:"kitchensmith-pantry-card",name:"KitchenSmith pantry",description:"The pantry: on hand, out, add and edit.",card:Pt,editor:Ut}];function Ie(){for(let t of Re)g(t.type,t.card),g(t.type+"-editor",t.editor);let n=window;n.customCards=n.customCards||[];for(let t of Re)n.customCards.some(e=>e.type===t.type)||n.customCards.push({type:t.type,name:t.name,description:t.description,preview:!1,documentationURL:"https://github.com/VibeForgeDev/kitchensmith-homeassistant"})}function Oe(n){let t=n&&n.entry_id?{entry_id:n.entry_id}:{},e=(i,s,r,a)=>({title:i,path:s,icon:r,panel:!0,cards:[{...a,...t}]});return{title:"KitchenSmith",views:[e("Today","today","mdi:silverware-fork-knife",{type:"custom:kitchensmith-today-card"}),e("Meals","meals","mdi:calendar-month",{type:"custom:kitchensmith-meals-card",days_back:2,days_ahead:7}),e("Recipes","recipes","mdi:book-open-variant",{type:"custom:kitchensmith-recipes-card"}),e("Shopping","shopping","mdi:cart",{type:"custom:kitchensmith-shopping-card"}),e("Pantry","pantry","mdi:fridge",{type:"custom:kitchensmith-pantry-card",show:"all"})]}}var jt=class extends HTMLElement{static async generate(t,e){return Oe(t)}};function Me(){g("ll-strategy-dashboard-kitchensmith",jt)}Ie();Me();
