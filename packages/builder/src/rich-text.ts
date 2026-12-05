export type RichNode={type:'text'|'em'|'strong'|'both'|'br';text?:string;children?:RichNode[]};
// Small, deterministic rich text grammar. Arbitrary HTML is always treated as text.
export function parseRich(value:string):RichNode[]{
 const nodes:RichNode[]=[];let plain='';
 const flush=()=>{if(plain){nodes.push({type:'text',text:plain});plain=''}};
 for(let index=0;index<value.length;){
  if(value[index]==='\n'){flush();nodes.push({type:'br'});index++;continue}
  let matched=false;
  for(const [marker,type]of [['***','both'],['**','strong'],['*','em']]as const){
   if(!value.startsWith(marker,index))continue;
   const end=value.indexOf(marker,index+marker.length);
   if(end<=index+marker.length)continue;
   flush();nodes.push({type,children:parseRich(value.slice(index+marker.length,end))});index=end+marker.length;matched=true;break;
  }
  if(!matched)plain+=value[index++];
 }
 flush();return nodes;
}
export function richHtml(value:string){
 const escape=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 function html(nodes:RichNode[]):string{return nodes.map(node=>node.type==='text'?escape(node.text||''):node.type==='br'?'<br>':node.type==='em'?'<em>'+html(node.children||[])+'</em>':node.type==='strong'?'<strong>'+html(node.children||[])+'</strong>':'<strong><em>'+html(node.children||[])+'</em></strong>').join('')}
 return html(parseRich(value));
}
export function richFromElement(element:HTMLElement){
 function walk(node:Node):string{
  if(node.nodeType===3)return node.textContent||'';
  if(!(node instanceof HTMLElement))return '';
  if(['SCRIPT','STYLE','IFRAME','OBJECT'].includes(node.tagName))return '';
  if(node.tagName==='BR')return node.dataset.veCaretBreak?'':'\n';
  const text=Array.from(node.childNodes).map(walk).join('');
  if(node.tagName==='B'||node.tagName==='STRONG')return text?'**'+text+'**':'';
  if(node.tagName==='I'||node.tagName==='EM')return text?'*'+text+'*':'';
  return ['DIV','P'].includes(node.tagName)?(node.previousSibling?(node.tagName==='P'?'\n\n':'\n'):'')+text:text;
 }
 return Array.from(element.childNodes).map(walk).join('').replace(/\u00a0/g,' ').replace(/\n{4,}/g,'\n\n\n');
}
export function insertRichBreak(element:HTMLElement){
 document.execCommand('insertLineBreak');
 // Chromium adds a second terminal BR solely to keep the caret on the empty
 // line. Mark that caret placeholder, so a single Enter stores a single break.
 const breaks=Array.from(element.querySelectorAll('br'));
 const last=breaks.at(-1);
 if(last&&!last.nextSibling&&last.previousSibling instanceof HTMLBRElement)last.dataset.veCaretBreak='true';
}
