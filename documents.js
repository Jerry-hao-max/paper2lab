/* Plain-text document pipeline. Never execute Office relationships, markup or macros. */
(() => {
 'use strict';
 const escape=s=>String(s??'').replace(/[^\u0009\u000a\u000d\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/gu,'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
 const heading=/^(?:#{1,6}\s+|(?:\d+(?:\.\d+)*[.、]?\s*)?(?:摘\s*要|关键词|前言|引言|背景|材料与方法|研究方法|实验设计|实验方法|结果与讨论|结果|讨论|结论|局限性|参考文献|致谢|abstract|key\s*words|introduction|background|materials? and methods?|methodology|methods?|results?(?: and discussion)?|discussion|conclusions?|limitations?|references|acknowledg[e]?ments?)(?:\s*[:：]|\s*$))/i;
 const lang=text=>(text.match(/[\u3400-\u9fff]/g)||[]).length*3>(text.match(/[a-z]/ig)||[]).length?'zh':'en';
 function split(text){
  const result=[];
  while(text.length>440){
   if(text.length<=480&&/\b[A-Z]\. [a-z]+\.$/.test(text))break;
   const cut=Math.max(...['。','！','？','. ','? ','! ','；','; '].map(c=>text.lastIndexOf(c,438)));
   const space=text.lastIndexOf(' ',439);
   let n=cut>=100?cut+1:space>160?space:430;
   if(/[\uD800-\uDBFF]/.test(text[n-1]))n++;
   result.push(text.slice(0,n).trim());text=text.slice(n).trim();
  }
  if(text)result.push(text);
  return result;
 }
 function blocks(p){
  const rows=[];
  function add(text,at){
   for(const src of split(text.trim()))rows.push({at,src});
  }
  if(!p.pages){add(p.title,'标题');add(p.abstract,'摘要');return rows;}
  p.pages.forEach((page,index)=>{
   const at=p.isPdf||p.pages.length>1||/\.pdf$/i.test(p.journal)?'第 '+(index+1)+' 页':'正文';
   let buffer='';
   function flush(){add(buffer,at);buffer='';}
   for(const line of page.split(/\r?\n/)){
    const s=line.trim();
    if(!s||heading.test(s)||s===p.title||s.startsWith('#')||s.includes('\t')){flush();add(s,at);continue;}
    if(!p.isPdf||/[。！？.!?]$/.test(buffer)||buffer.length>800)flush();
    buffer+=buffer&&!/[\u3400-\u9fff]$/.test(buffer)?' '+s:s;
   }
   flush();
  });
  return rows;
 }
 async function word(file){
  const data=new Uint8Array(await file.arrayBuffer());
  const key='word/document.xml';
  let xml;
  try{
   const entries=fflate.unzipSync(data,{filter:e=>e.name===key&&e.originalSize<20*1024*1024});
   if(entries[key])xml=fflate.strFromU8(entries[key]);
  }catch{}
  if(!xml||/<!DOCTYPE/i.test(xml))throw Error('无法读取 Word 正文，请检查文件是否加密、损坏或正文过大。');
  const doc=new DOMParser().parseFromString(xml,'application/xml');
  if(doc.querySelector('parsererror'))throw Error('Word 文档结构有误。');
  const paragraphs=Array.from(doc.getElementsByTagNameNS('*','p'),p=>
   Array.from(p.getElementsByTagName('*'),n=>n.localName==='t'?n.textContent:n.localName==='tab'?'\t':/^(br|cr)$/.test(n.localName)?'\n':'').join('')
  );
  return paperEngine.parseText(paragraphs.join('\n'),file.name);
 }
 function docx(lines){
  const xml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const body=lines.map(([type,value])=>{
   const size=type==='title'?36:type==='head'?25:22;
   const color=type==='mt'?'12634F':type==='head'?'486D65':'23322E';
   return '<w:p><w:pPr><w:spacing w:after="150" w:line="340"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Calibri" w:eastAsia="Microsoft YaHei"/>'+(size>22?'<w:b/>':'')+'<w:color w:val="'+color+'"/><w:sz w:val="'+size+'"/></w:rPr><w:t xml:space="preserve">'+escape(value).replace(/\r?\n/g,'</w:t><w:br/><w:t xml:space="preserve">')+'</w:t></w:r></w:p>';
  }).join('');
  return fflate.zipSync({
   '[Content_Types].xml':fflate.strToU8(xml+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'),
   '_rels/.rels':fflate.strToU8(xml+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'),
   'word/document.xml':fflate.strToU8(xml+'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+body+'<w:sectPr/></w:body></w:document>')
  });
 }
 const kinds={original:'提取原文',both:'双语对照',only:'仅译文',notes:'导读与笔记'};
 const types={docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',txt:'text/plain',html:'text/html',md:'text/markdown',json:'application/json'};
 function convert(p,kind,fmt,note=''){
  const mt=p.translation,withMT=['only','both'].includes(kind);
  const lines=[['title',kind==='notes'?p.cn:p.title],['meta',[p.authors.join(', '),p.year,p.journal,p.doi].filter(Boolean).join(' · ')],['meta',kinds[kind]+' · '+(p.pages?'提取文本，排版及图表请核对原件':'仅标题及摘要')+(withMT?' · '+mt.engine+' 机器翻译，数字、单位及结论须复核':'')]];
  if(kind==='notes'){
   lines.push(['text',p.title],['head',p.curated?'中文导读，依据摘要':'本地规则提取，待复核'],['text',p.gist],...p.points.map(v=>['text',v]),['text',p.limit||''],...p.evidence.filter(Boolean).map(e=>['text',e.location+' · '+e.text]),['head','我的笔记'],['text',note]);
  }else if(withMT){
   mt.rows.forEach(({at,src,dst,flag,edited},i)=>{
    lines.push(['head',at+' · 段 '+(i+1)+(edited?' · 个人校订':'')+(flag?' · '+flag:'')]);
    if(kind==='both')lines.push(['text',src]);
    lines.push(['mt',dst]);
   });
  }else if(p.pages)p.pages.forEach((text,i)=>lines.push(['head',p.isPdf||p.pages.length>1?'第 '+(i+1)+' 页':'正文'],['text',text||'未提取到文字，请核对原件']));
  else lines.push(['head','原文摘要'],['text',p.abstract]);
  if(fmt==='json')return JSON.stringify({title:p.title,metadataStatus:p.pages?'待人工核对':'索引记录',abstract:kind==='original'&&(!p.pages||p.explicitAbstract)?p.abstract:undefined,sections:kind==='original'&&p.pages?blocks(p).filter(row=>heading.test(row.src)):undefined,titleSource:p.journal,authors:p.authors,year:p.year,doi:p.doi,source:p.source,kind,scope:p.pages?'text':'abstract',content:withMT?mt.rows.map(({src,...rest})=>kind==='both'?{src,...rest}:rest):lines.map(([type,text])=>({type,text})),engine:withMT?mt.engine:undefined,direction:withMT?mt.direction:undefined},null,2);
  if(fmt==='docx')return docx(lines);
  if(fmt==='html')return '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escape(p.title)+'</title><style>body{margin:5vw auto;padding:0 6vw;max-width:800px;color:#24342d;font:17px/1.8 system-ui;overflow-wrap:anywhere}p{white-space:pre-wrap}.mt{padding:12px 18px;background:#eff7f3;color:#11634c}h2,.meta{font-size:14px;color:#60756b}h2{margin-top:32px;border-top:1px solid #dbe9e3;padding-top:14px}</style><body>'+lines.map(([type,v])=>{const tag=type==='title'?'h1':type==='head'?'h2':'p';return '<'+tag+' class="'+type+'">'+escape(v)+'</'+tag+'>';}).join('')+'</body></html>';
  return (fmt==='txt'?'\ufeff':'')+lines.map(([type,v])=>fmt==='md'?({title:'# ',head:'## ',mt:'> '}[type]||'')+String(v).replace(/</g,'&lt;'):v).join('\n\n');
 }
 // Citation records contain bibliography only. Do not treat a local filename as a journal.
 function citation(p,fmt){
  const clean=value=>String(value||'').replace(/[\u0000-\u001f]+/g,' ').trim();
  const doi=clean(p.doi).replace(/^https?:\/\/(?:dx\.)?doi\.org\//i,'');
  const journal=p.pages||p.journal==='OpenAlex'?'':clean(p.journal);
  const authors=p.authors.map(clean).filter(Boolean);
  const title=clean(p.title),year=clean(p.year);
  const note=p.pages?'本地提取的候选书目信息，请核对原件。':'基于索引记录，作者及出版信息请核对原文。';
  if(fmt==='ris'){
   return [['TY',journal?'JOUR':'GEN'],['TI',title],...authors.map(a=>['AU',a]),['PY',year],['JO',journal],['DO',doi],['UR',clean(p.doi)],['N1',note]]
    .filter(([,v])=>v).map(([tag,v])=>tag+'  - '+v).join('\r\n')+'\r\nER  - \r\n';
  }
  const tex=v=>v.replace(/\\/g,' ').replace(/[{}]/g,'').replace(/[%&#_$]/g,c=>'\\'+c).replace(/\^/g,'\\textasciicircum{}').replace(/~/g,'\\textasciitilde{}');
  const fields={title,author:authors.join(' and '),journal,year,doi,note};
  const key='PaperLab'+(doi||p.id).replace(/[^a-zA-Z0-9]/g,'').slice(-42);
  return '@'+(journal?'article':'misc')+'{'+key+',\n'+Object.entries(fields).filter(([,v])=>v)
   .map(([k,v])=>'  '+k+' = {'+tex(v)+'}').join(',\n')+'\n}\n';
 }
 window.documentsLab={citation,word,convert,kinds,types,blocks,lang,heading,escape};
})();
