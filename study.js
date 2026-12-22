/* Evidence browser. Always derive evidence from the extracted source, never from the translation. */
(() => {
 'use strict';
 const {escape:esc,blocks,heading}=documentsLab;
 const cache=new WeakMap();
 const metric=/\b(?:RMSE(?:P|CV|C)?|RPD|R[²2](?:p|cv)?|MAE[P]?|SECV|SEP|accuracy)\s*(?:=|:|of|was|is|up to|of up to)?\s*[-−+]?\d+(?:\.\d+)?\s*%?|(?:准确率|决定系数|均方根误差|含水率)\s*(?:为|达到|高达|[=：:])?\s*[−+-]?\d+(?:\.\d+)?\s*%?/ig;
 const sample=/\b\d+(?:,\d{3})*\s+(?:(?:modeling|calibration|independent|test|validation|wheat|training|grain|different)\s+)?(?:samples?|plots?|cultivars?|varieties|kernels?|wavelengths?)\b|\d+\s*[个份组粒批]\s*(?:样本|样品|小麦|籽粒|波长|品种)/ig;
 const quantity=/(?:[−+-]?\d+(?:\.\d+)?\s*(?:[-–—~至]|to)\s*)?[−+-]?\d+(?:\.\d+)?\s*(?:nm|μm|µm|mm|mg\/g|g\/kg|°C|℃|%|纳米|摄氏度)(?![a-z])/ig;
 const figure=/(?:\b(?:Fig(?:ure)?s?\.?|Table|Eq(?:uation)?s?\.?)|[图表式])\s*[(（]?\d+|(?:=|≈|∝).{1,160}[(（]\d+[)）]\s*$/i;
 const family=[['样本与变量',sample],['测量条件与比例',quantity],['模型指标',metric]];
 function index(p){
  if(cache.has(p))return cache.get(p);
  const overview=new Map(),heads=[],glossary=new Map();
  let section='';
  const rows=blocks(p).map(({at,src},i)=>{
   const isHead=heading.test(src);
   if(isHead){
    section=src.replace(/^#+\s*/,'').split(/[:：]/)[0].slice(0,54);
    heads.push({i,section});
   }
   const hits=[];
   for(const [label,re] of family){
    for(const m of src.matchAll(re)){
     const term=m[0].trim();
     hits.push(term);
     if(!overview.has(label))overview.set(label,{label,term,i});
    }
   }
   for(const m of src.matchAll(/[（(]([A-Z][A-Z0-9-]{1,9})[）)]/g)){
    const term=m[1];
    const context=src.slice(Math.max(m.index-74,0),m.index).split(/[,，。;；:：.!?]/).pop().trim();
    if(context.length<2||!/[a-z\u3400-\u9fff]/.test(context))continue;
    if(!glossary.has(term))glossary.set(term,{i,term,context});
   }
   const page=at.match(/^第 (\d+) 页$/)?.[1];
   return {i,at,src,section,page:Number(page)||null,head:isHead,fig:figure.test(src),hits,
     label:at+' · 段 '+(i+1)};
  });
  const data={rows,heads,glossary:[...glossary.values()],overview:Array.from(overview.values()).sort((a,b)=>a.i-b.i)};
  cache.set(p,data);return data;
 }
 function highlight(src,query){
  if(!query)return esc(src);
  const safe=query.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  return src.split(new RegExp('('+safe+')','ig')).map((s,i)=>i%2?'<mark>'+esc(s)+'</mark>':esc(s)).join('');
 }
 function strip(p){
  const {overview}=index(p);
  if(!overview.length)return '';
  return '<div class="insights"><div class="insightHead"><b>数据线索</b><small>选中数值查看原文</small></div><div class="insightGrid">'+overview.map(({label,term,i})=>'<button data-locate="'+i+'" data-term="'+esc(term)+'"><small>'+label+'</small><strong>'+esc(term)+'</strong></button>').join('')+'</div></div>';
 }
 function excerpts(p,pins){
  return index(p).rows.filter(r=>pins.includes(r.i));
 }
 function citedNotes(p,pins,text){
  const rows=excerpts(p,pins);
  if(!rows.length)return text||'';
  return (text?text+'\n\n':'')+'原文摘录 · '+p.title+'\n'+(p.doi||p.journal)+'\n'+rows.map(r=>'【'+r.label+'】'+r.src).join('\n\n');
 }
 function render(p,host,actions,entry={}){
  const {rows,heads,glossary}=index(p);
  const missing=p.pages?.flatMap((s,i)=>s.trim()?[]:[i+1])||[];
  const overview=p.pages?'<b>解析概览</b> · '+rows.length+' 段 · '+(p.explicitAbstract?'已定位摘要':'摘要范围待核对'):'<b>摘要精读</b> · OpenAlex 标题与摘要，未收录全文';
  host.innerHTML='<div class="extract">'+overview+
   (missing.length?'<p class="warn">第 '+missing.join('、')+' 页无可提取文字。</p>':'')+
   (p.pages?'<p>章节和书目信息由本机推测。图表、公式及分栏文字请核对原件。</p>':'')+
   (p.pdfFile?'<button class="sourceAction" id="viewPDF">查看 PDF 原页</button>':'')+
   (heads.length?'<div class="jump">'+heads.slice(0,12).map(h=>'<button data-goto="'+h.i+'">'+esc(h.section)+'</button>').join('')+(heads.length>12?'<select id="allHeads" aria-label="全部章节"><option value="">全部章节</option>'+heads.map(h=>'<option value="'+h.i+'">'+esc(h.section)+'</option>').join('')+'</select>':'')+'</div>':'')+'</div>'+
   (glossary.length?'<details class="gloss"><summary>文中缩写 · '+glossary.length+'</summary><p>以下为括号前的原文片段，点击核对定义。</p>'+glossary.map(t=>'<button data-goto="'+t.i+'" data-term="'+esc(t.term)+'"><b>'+esc(t.term)+'</b> '+esc(t.context)+'</button>').join('')+'</details>':'')+
   '<div class="scanTools"><label>'+actions.search+'<input type="search" id="within" placeholder="在原文中查找术语或数字" aria-label="查找原文"></label><div class="scanFilters">'+['全部','数据','图表公式','已摘录'].map((v,i)=>'<button data-scope="'+i+'">'+v+'</button>').join('')+'<small id="matches" role="status"></small></div></div><div id="segments"></div>';
  const get=id=>host.querySelector('#'+id),area=get('segments'),input=get('within');
  let scope=0,start=0,target=entry.i,word=entry.term||'';
  if(entry.query)input.value=entry.query;
  function jump(i,term=''){
   input.value='';scope=0;target=i;word=term;start=0;draw();
   if(get('block-'+i))host.dispatchEvent(new CustomEvent('reading-jump',{detail:i}));
  }
  function draw(){
   const query=input.value.trim(),needle=query.toLowerCase(),pins=actions.pins();
   const found=rows.filter(r=>(!scope||[true,r.hits.length>0,r.fig,pins.includes(r.i)][scope])&&(!needle||r.src.toLowerCase().includes(needle)));
   const pos=found.findIndex(r=>r.i===target);
   if(pos>=0)start=Math.floor(pos/60)*60;
   if(start>=found.length)start=Math.max(0,start-60);
   get('matches').textContent=found.length+' 段';
   host.querySelectorAll('[data-scope]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.scope===scope)));
   const pager=found.length>60?'<div class="pager"><button data-move="-60" '+(start?'':'disabled')+'>上一组</button><span>'+(start+1)+'–'+Math.min(start+60,found.length)+'</span><button data-move="60" '+(start+60>=found.length?'disabled':'')+'>下一组</button></div>':'';
   area.innerHTML=pager+(found.slice(start,start+60).map(r=>{
    const saved=pins.includes(r.i),active=target===r.i;
    return '<section id="block-'+r.i+'" class="passage'+(active?' located':'')+'"><div class="place"><span>'+esc(r.label)+'</span>'+
     (r.page&&p.pdfFile?'<button data-pdf="'+r.page+'">看原页</button>':'')+
     (p.translation?.rows[r.i]?.src===r.src?'<button data-pair="'+r.i+'">看译文</button>':'')+
     '<button data-pin="'+r.i+'" aria-pressed="'+saved+'">'+(saved?'已摘录':'摘录')+'</button></div>'+
     '<p class="originalText'+(r.head?' subhead':'')+'">'+highlight(r.src,query||(active?word:''))+'</p></section>';
   }).join('')||'<p class="footnote">'+(scope===3?'还没有匹配的摘录。点击原文段落旁的「摘录」保存到笔记。':'没有找到匹配的段落。试试更短的原文关键词。')+'</p>')+pager;
   if(pos>=0)get('block-'+target)?.scrollIntoView?.({block:'center'});
  }
  function filter(){target=null;start=0;draw();}
  input.oninput=filter;
  host.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   const d=b.dataset;
   if(b.id==='viewPDF'||d.pdf)actions.view(+d.pdf||1);
   if(d.scope!==undefined){scope=+d.scope;filter();}
   if(d.goto!==undefined)jump(+d.goto,d.term);
   if(d.move){target=null;start+=+d.move;draw();host.querySelector('.scanTools').scrollIntoView?.({block:'start'});}
   if(d.pair!==undefined)actions.pair(+d.pair);
   if(d.pin!==undefined){
    actions.pin(+d.pin);
    if(scope===3){target=null;draw();return;}
    const saved=actions.pins().includes(+d.pin);
    b.textContent=saved?'已摘录':'摘录';b.setAttribute('aria-pressed',String(saved));
   }
  };
  if(get('allHeads'))get('allHeads').onchange=e=>{if(e.target.value!=='')jump(+e.target.value);};
  draw();
 }
 window.study={index,highlight,render,strip,excerpts,citedNotes};
})();
