(() => {
 'use strict';
 const $=id=>document.getElementById(id);
 const paths={
  lang:'M2 5h12M8 2v3M5 8q2 5 7 8M12 5Q10 14 3 18m10 3 4.5-12L22 21m-7.5-4h6',plus:'M12 5v14M5 12h14',inbox:'M3 13 6 4h12l3 9v7H3zM3 13h5l2 3h4l2-3h5',bookmark:'M6 3h12v18l-6-4-6 4z',notes:'M14 4H4v16h16V10M9 15l1-4 9-9 3 3-9 9z',file:'M5 3h9l5 5v13H5zM14 3v6h5M8 12h8M8 16h6',lab:'M8 3h8m-6 0v7l-6 9q-.6 2 2 2h12q2.6 0 2-2l-6-9V3M7 15h10',out:'M7 17 18 6M8 6h10v10',tune:'M3 7h3m4 0h11M3 17h10m4 0h4M6 5h4v4H6zM13 15h4v4h-4z',menu:'M3 5h18M3 12h18M3 19h18',refresh:'M21 4v6h-6M3 20v-6h6M4 8a9 9 0 0 1 16 0l1 2M3 14l1 2a9 9 0 0 0 16 0',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',sort:'M8 5H3m7 5H3m10 5H3m14-11v16m-4-4 4 4 4-4',back:'M20 12H4m7-7-7 7 7 7',download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',focus:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',bulb:'M9 18h6m-5 3h4M9 15c0-3-4-3-4-7a7 7 0 1 1 14 0c0 4-4 4-4 7z',spark:'M10 3q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9M19 2v6M16 5h6',user:'M15 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M4 20v-2q0-5 7.5-5t7.5 5v2z',close:'m5 5 14 14M5 19 19 5',upload:'M12 16V4m-5 5 5-5 5 5M4 15v5h16v-5',trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',library:'M4 4v16M9 4v16M14 5l6 14',link:'M10 14l4-4M9 8l2-2a5 5 0 1 1 7 7l-2 2M15 16l-2 2a5 5 0 1 1-7-7l2-2'
 };
 const icon=k=>'<i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg></i>';
 document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
 const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const defaults=[
  ['光谱检测','wheat near infrared spectroscopy moisture','#286f58'],['高光谱成像','hyperspectral imaging wheat grain','#4778a5'],['模型迁移','near infrared spectroscopy calibration transfer','#8168a8'],['传热传质','wheat drying heat transfer','#a66839'],['光子传输','monte carlo light propagation scattering','#a65367']
 ].map(([name,query,color])=>({name,query,color,enabled:true}));
 const key='paperlab.inbox.v1';
 let state={topics:defaults.map(t=>({...t})),auto:false,last:0,star:[],read:[],notes:{},hidden:[],pins:{},edits:{},writingUses:{}};
 try{Object.assign(state,JSON.parse(localStorage.getItem(key)||'{}'));}catch{}
 if(!state.writingUses||typeof state.writingUses!=='object'||Array.isArray(state.writingUses))state.writingUses={};
 let timer;
 function notice(text){$('toast').textContent=text;$('toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,3200);}
 function save(){try{localStorage.setItem(key,JSON.stringify(state));return true;}catch{notice('浏览器存储不可用，本次改动仅在当前页面有效。');return false;}}
 const pages=['论文收件箱','我的收藏','阅读笔记','本地导入'];
 const navIcons=['inbox','bookmark','notes','file'];
 let folder=0,filterUnread=false,current=SEED[0].id,tab='plain',db,busy=false;
 const corrected=p=>reviewLab.effective(p,state.edits[p.id]);
 const pinned=p=>Object.entries(state.pins[p.id]||{}).filter(([idx,src])=>study.index(p).rows[idx]?.src===src).map(([i])=>+i);
 const hasNotes=p=>!!state.notes[p.id]?.trim()||!!pinned(p).length;
 function clearWritingUse(p,i){
  if(state.writingUses[p.id]){
   delete state.writingUses[p.id][i];
   if(!Object.keys(state.writingUses[p.id]).length)delete state.writingUses[p.id];
  }
 }
 function togglePin(p,i,remove=false){
  const store=state.pins[p.id]??={};
  comparison.chosen.delete(JSON.stringify([p.id,i,store[i]]));
  const src=study.index(p).rows[i]?.src;
  if(remove||pinned(p).includes(i)){delete store[i];clearWritingUse(p,i);}
  else if(src){if(store[i]!==src)clearWritingUse(p,i);store[i]=src;}
  if(!Object.keys(store).length)delete state.pins[p.id];
  if(save())notice(store[i]?'已加入我的笔记':'已取消摘录');
  renderRail();renderList();
 }
 function go(p,tabName,entry){
  if(current!==p.id)return;
  tab=tabName;$('reader').scrollTop=0;renderReader(entry);
 }
 const comparison={open:false,chosen:new Set(),paper:'',use:'',state:''};
 function showComparison(raw){
  const entries=papers.filter(doc=>state.pins[doc.id]).flatMap(doc=>{
   const rows=study.index(doc).rows;
   return writingEvidence.collect(rows,state.pins[doc.id],state.writingUses[doc.id]).map(e=>{
    const checks=e.location?evidenceAudit.checks(doc.id,e.i,e.src):[];
    return {...e,neighbors:e.location?[rows[e.i-1],rows[e.i+1]]:[],paper:doc,checks,links:checks.map(c=>c.label),state:checks.length?'bound':e.state,
     key:JSON.stringify([doc.id,e.i,e.src])};
   });
  });
  writingEvidence.compare($('writingHost'),entries,comparison,(doc,i)=>{
   if(current!==doc.id){
    current=state.selected=doc.id;
    if(!state.read.includes(current))state.read.push(current);
    if(!filtered().some(p=>p.id===current)){folder=0;filterUnread=false;$('search').value='';}
    save();renderRail();renderList();
   }
   go(doc,'source',i===undefined?{}:{i});
  },()=>{comparison.open=false;openWriting(raw);});
 }
 let papers=SEED.slice(),additional=[];
 const paper=()=>papers.find(p=>p.id===current);
 const color=name=>state.topics.find(t=>t.name===name)?.color||'#54786f';
 const chosen=p=>folder===0||folder===1&&state.star.includes(p.id)||folder===2&&hasNotes(p)||folder===3&&p.source==='本地导入'||typeof folder==='string'&&p.topic===folder;
 const seen=p=>state.read.includes(p.id);
 function initDB(){
  return new Promise((resolve,reject)=>{
   const request=indexedDB.open('PaperLabReader',1);
   request.onupgradeneeded=()=>request.result.createObjectStore('documents',{keyPath:'id'});
   request.onsuccess=()=>{db=request.result;const read=db.transaction('documents').objectStore('documents').getAll();read.onsuccess=()=>resolve(read.result);read.onerror=()=>reject(read.error);};
   request.onerror=()=>reject(request.error);
  });
 }
 async function persist(records,remove=false){
  if(!db)throw Error('本地文献库不可写，请允许网站存储后再导入。');
  await new Promise((resolve,reject)=>{
   const tx=db.transaction('documents','readwrite');
   tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);
   for(const item of records){if(remove)tx.objectStore('documents').delete(item.id);else tx.objectStore('documents').put(item);}
  });
 }
 function rebuild(){
  papers=[...additional.sort((a,b)=>b.added-a.added),...SEED].filter(p=>!state.hidden.includes(p.id));
 }
 function setFolder(f){
  folder=f;filterUnread=false;$('search').value='';
  closeRail();document.body.classList.remove('reading','focus');
  $('items').scrollTop=0;
  if(!filtered().some(p=>p.id===current)){current=filtered()[0]?.id;tab='plain';}
  draw();
 }
 function renderRail(){
  $('nav').innerHTML=pages.map((title,i)=>'<button class="navlink '+(i===folder?'active':'')+'" data-f="'+i+'">'+icon(navIcons[i])+title+'<span>'+papers.filter(p=>[true,state.star.includes(p.id),hasNotes(p),p.source==='本地导入'][i]).length+'</span></button>').join('');
  $('nav').querySelectorAll('button').forEach(b=>b.onclick=()=>setFolder(+b.dataset.f));
  $('topics').innerHTML=state.topics.map((t,i)=>'<button class="topicItem '+(folder===t.name?'active':'')+'" data-i="'+i+'" title="'+esc(t.query)+'"><span class="dot" style="--dot:'+t.color+'"></span>'+esc(t.name)+'</button>').join('');
  $('topics').querySelectorAll('button').forEach(b=>b.onclick=()=>setFolder(state.topics[b.dataset.i].name));
 }
 const matches=new Map();
 function matchPaper(p,q){
  if(!q)return true;
  const basic=[p.cn,p.title,p.doi,p.topic,p.journal,p.authors.join(' '),state.notes[p.id]].some(v=>v?.toLowerCase().includes(q));
  const src=study.index(p).rows.find(r=>r.src.toLowerCase().includes(q));
  if(src)matches.set(p.id,{type:'source',i:src.i,term:q,text:src.src,label:src.label});
  else if(p.translation){
   const edit=state.edits[p.id];
   const translated=p.translation.rows;
   const textAt=(r,i)=>edit?.[i]?.src===r.src&&edit[i].dir===p.translation.direction?edit[i].text:r.dst;
   const i=translated.findIndex((r,n)=>textAt(r,n).toLowerCase().includes(q));
   if(i>=0)matches.set(p.id,{type:'translate',i,term:q,text:textAt(translated[i],i),label:'译文 · 段 '+(i+1)});
  }
  return basic||matches.has(p.id);
 }
 function snippet(p){
  const hit=matches.get(p.id);
  if(!hit)return '';
  const pos=hit.text.toLowerCase().indexOf(hit.term),start=Math.max(0,pos-16);
  return '<span class="hit">'+esc(hit.label)+' · '+(start?'…':'')+study.highlight(hit.text.slice(start,pos+hit.term.length+35),hit.term)+'</span>';
 }
 function filtered(){
  const query=$('search').value.trim().toLowerCase();
  matches.clear();
  const rows=papers.filter(p=>chosen(p)&&(!filterUnread||!seen(p))&&matchPaper(p,query));
  if($('sort').value==='year')rows.sort((a,b)=>(b.year||0)-(a.year||0));
  return rows;
 }
 // Keep reading progress separate from notes and evidence. No scroll pixels are persisted.
 const progressKey='paperlab.reading.v1:', lastKey=progressKey+'latest';
 const positionKey=id=>progressKey+'paper:'+id;
 function readProgress(key){
  try{return localStorage.getItem(key);}catch{return null;}
 }
 function forgetPosition(id){
  try{
   localStorage.removeItem(positionKey(id));
   if(readProgress(lastKey)===id)localStorage.removeItem(lastKey);
  }catch{}
 }
 function position(doc){
  try{
   const a=JSON.parse(readProgress(positionKey(doc.id)));
   if(!a||a.id!==doc.id||!Number.isSafeInteger(a.i)||a.i<0)return;
   const rows=study.index(doc).rows,r=rows[a.i];
   if(r&&r.src===a.src&&r.label===a.label&&r.section===a.section&&
      rows.length===a.total&&a.title===doc.title&&a.doi===doc.doi)return r;
  }catch{}
 }
 function recordPosition(doc,row){
  if(!row?.src?.trim())return;
  try{
   const data=JSON.stringify({id:doc.id,title:doc.title,doi:doc.doi,i:row.i,src:row.src,
    label:row.label,section:row.section,total:study.index(doc).rows.length});
   if(readProgress(positionKey(doc.id))===data&&readProgress(lastKey)===doc.id)return;
   localStorage.setItem(positionKey(doc.id),data);
   localStorage.setItem(lastKey,doc.id);
   resumeCard();
  }catch{notice('本机无法保存阅读位置。');}
 }
 function resumeCard(){
  const card=$('resumeCard'),id=readProgress(lastKey);
  const doc=papers.find(d=>d.id===id);
  card.hidden=!doc;
  if(!doc){card.replaceChildren();return;}
  const r=position(doc);
  card.innerHTML='<strong></strong><small></small><div><button id="resumeRead">继续精读</button><button id="startRead">从头精读</button><button id="dismissRead" aria-label="清除这篇的阅读位置">清除位置</button></div>';
  card.querySelector('strong').textContent=doc.cn||doc.title;
  card.querySelector('small').textContent=r?'上次读到 · '+r.label:'原文位置已失效，请从头精读';
  $('resumeRead').hidden=!r;
  $('resumeRead').onclick=()=>openPosition(doc,true);
  $('startRead').onclick=()=>openPosition(doc,false);
  $('dismissRead').onclick=()=>{forgetPosition(id);if(current===id)$('resumeHere')?.remove();resumeCard();};
 }
 function openPosition(doc,resuming){
  if(!papers.includes(doc)){resumeCard();return;}
  const row=resuming?position(doc):study.index(doc).rows[0];
  if(resuming&&!row){resumeCard();notice('位置已失效，未跳转。');return;}
  if(!resuming)forgetPosition(doc.id);
  current=doc.id;
  if(!filtered().includes(doc)){folder=0;filterUnread=false;$('search').value='';}
  document.body.classList.add('reading');
  renderRail();renderList();
  go(doc,'source',{i:row?.i});
 }
 function trackReading(doc,entry){
  const reader=$('reader'),host=$('sourceHost'),rows=study.index(doc).rows;
  const prompt=document.createElement('button');
  prompt.className='sourceAction writing-callout';
  prompt.id='resumeHere';
  const prior=position(doc);
  if(prior&&entry.i===undefined){
   prompt.textContent='继续精读 · '+prior.label;
   prompt.onclick=()=>openPosition(doc,true);
   host.prepend(prompt);
  }
  let lastScroll=reader.scrollTop,lastRow;
  function mark(row){
   if(!row)return;
   $('crumbTopic').textContent=row.label;
   if(prompt.isConnected)prompt.textContent='继续精读 · '+row.label;
   if(lastRow!==row){lastRow=row;recordPosition(doc,row);}
  }
  function measure(){
   if(!host.isConnected||!reader.clientHeight||doc!==paper()||tab!=='source')return;
   if(reader.scrollTop===lastScroll)return;
   lastScroll=reader.scrollTop;
   const top=Math.max(reader.querySelector('.readerTop').getBoundingClientRect().bottom,
     host.querySelector('.scanTools').getBoundingClientRect().bottom);
   const bottom=reader.getBoundingClientRect().bottom,center=(top+bottom)/2;
   let nearest,distance=Infinity;
   for(const node of host.querySelectorAll('.passage')){
    const rect=node.getBoundingClientRect();
    if(rect.bottom<=top||rect.top>=bottom)continue;
    const delta=Math.max(0,rect.top-center,center-rect.bottom);
    if(delta<distance){distance=delta;nearest=rows[Number(node.id.slice(6))];}
   }
   if(nearest&&reader.scrollTop+reader.clientHeight>=reader.scrollHeight-1){
    const end=host.querySelector('.passage:last-of-type');
    if(end&&end.getBoundingClientRect().bottom>top)nearest=rows[Number(end.id.slice(6))];
   }
   if(nearest)mark(nearest);
   else $('crumbTopic').textContent='精读原文';
  }
  reader.onscroll=measure;
  host.addEventListener('reading-jump',event=>{
   lastScroll=reader.scrollTop;
   mark(rows[event.detail]);
  });
  if(entry.i!==undefined&&$('block-'+entry.i)){
   $('block-'+entry.i).scrollIntoView?.({block:'center'});
   lastScroll=reader.scrollTop;
   mark(rows[entry.i]);
  }
 }
 function renderList(){
  resumeCard();
  const rows=filtered();$('folder').textContent=typeof folder==='number'?pages[folder]:folder;
  $('all').classList.toggle('on',!filterUnread);$('unread').classList.toggle('on',filterUnread);
  $('count').textContent=rows.length;
  $('items').innerHTML=rows.map((p,i)=>'<button data-index="'+i+'" class="paper '+(p.id===current?'current':'')+'"><span class="rowMeta"><span class="dot" style="--dot:'+color(p.topic)+'"></span><span class="topicText" style="--dot:'+color(p.topic)+'">'+esc(p.topic)+'</span>'+(state.star.includes(p.id)?'<span class="fav">'+icon('bookmark')+'</span>':'')+'<time>'+esc(p.year||'待核对')+'</time>'+(!seen(p)&&p.id!==current?'<span class="newDot" title="未读"></span>':'')+'</span><strong>'+esc(p.cn||p.title)+'</strong><span class="journal">'+esc(p.journal)+' · '+esc(p.authors[0]||p.source)+'</span>'+snippet(p)+'</button>').join('')||'<div class="empty">'+($('search').value?'没有匹配的论文':'这里暂时没有论文')+'<br><button class="sourceAction" id="showAll">查看所有论文</button></div>';
  $('items').querySelectorAll('[data-index]').forEach(b=>b.onclick=()=>{
   current=rows[b.dataset.index].id;state.selected=current;
   if(!state.read.includes(current))state.read.push(current);
   const hit=matches.get(current);
   tab=hit?.type||(folder===2?'notes':'plain');save();document.body.classList.add('reading');$('reader').scrollTop=0;
   renderRail();renderList();renderReader(hit);
  });
  if($('showAll'))$('showAll').onclick=()=>setFolder(0);
 }
 document.addEventListener('click',event=>{
  if(!event.target.closest('#plan'))return;
  const p=corrected(paper()), storageKey='paperlab.plan.v1.'+p.id;
  const fields=['研究问题','对照与变量','评价指标','实验记录'];
  let values=[], warning='';
  try{
   values=JSON.parse(localStorage.getItem(storageKey)||'[]');
   if(!Array.isArray(values)||values.some(v=>typeof v!=='string'))throw Error();
  }catch{values=[];warning='旧计划无法读取，保存将尝试覆盖。';}
  const rows=study.index(p).rows;
  const evidence=pinned(p).map(i=>'第 '+(i+1)+' 段 · '+rows[i].src).join('\n');
  modal('实验计划','<p>'+esc(p.title)+'</p><details><summary>已标记的原文（导出时附上）</summary><p>'+esc(evidence||'暂无标记，可在精读原文中添加。')+'</p></details>'+
   fields.map((label,i)=>'<label for="plan'+i+'">'+label+'</label><textarea rows="2" maxlength="5000" style="width:100%;box-sizing:border-box" id="plan'+i+'">'+esc(values[i]||'')+'</textarea>').join('')+
   '<button class="primary" id="savePlan">保存计划</button> <button id="exportPlan">导出文本</button>');
  $('message').textContent=warning;
  function submit(download){
   const data=fields.map((_,i)=>$('plan'+i).value.trim());
   if(!data[0]){$('message').textContent='请填写研究问题。';$('plan0').focus();return;}
   if(!download){
    try{localStorage.setItem(storageKey,JSON.stringify(data));$('message').textContent='计划已保存在本机。';}
    catch{$('message').textContent='保存失败，请导出文本备份。';}
    return;
   }
   const content=['Paper2Lab 实验计划 v1',p.title,p.doi||'',...fields.map((name,i)=>name+'\n'+(data[i]||'待填写')),'标记原文',evidence||'暂无'].join('\n\n');
   const a=document.createElement('a');
   a.href=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));
   a.download='实验计划-'+String(p.title).replace(/[^\p{L}\p{N} -]/gu,'_').slice(0,55)+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
  }
  $('savePlan').onclick=()=>submit(false);
  $('exportPlan').onclick=()=>submit(true);
 });
 function showPlain(p,raw){
  const captions=['研究想解决什么问题？','研究者是怎么做的？','他们发现了什么？'];
  const diagram=p.curated?figureFor(p.art):'';
  const gist='<div class="gist">'+icon('bulb')+'<div><h3>'+(p.curated?'一句话看懂':'快速导读')+'</h3><p>'+esc(p.gist)+'</p></div></div>';
  const steps=p.points.map((v,i)=>'<section class="detail"><h3><em>'+(i+1)+'</em>'+captions[i]+'</h3><p>'+esc(v)+'</p>'+(!p.curated&&p.evidence[i]?'<div class="evidence"><small>'+esc(p.evidence[i].location)+' · 原文线索</small><p>'+esc(p.evidence[i].text)+'</p></div>':'')+'</section>').join('');
  return (p.curated?'':'<p class="notice" style="margin:0 0 14px">本地自动提取 · 以下为术语解释和原句线索，研究结论请结合原文核对。</p>')+gist+study.strip(raw)+
    '<div id="onDevice"></div>'+(diagram?'<h3 class="sectiontitle">研究方法图解<small>教学示意</small></h3><div class="diagram">'+diagram+'</div>':'')+steps+
    (p.limit?'<section class="detail"><h3><em>?</em>还要留意什么？</h3><p>'+esc(p.limit)+'</p></section>':'')+
    '<button class="sourceAction" id="evidence">'+icon('book')+'对照'+(p.pages?'提取的原文':'原文摘要')+'</button>'+
    (p.terms.length?'<h3 class="sectiontitle">术语小抄</h3><dl class="terms">'+p.terms.map(([t,def])=>'<dt>'+esc(t)+'</dt><dd>'+esc(def)+'</dd>').join('')+'</dl>':'')+
    '<button class="bottomLink" id="plan">'+icon('notes')+'制定实验计划</button>'+
    (p.lab?'<a class="bottomLink" href="lab/?lab='+p.lab+'">'+icon('lab')+'打开相关教学实验'+icon('out')+'</a>':'')+
    '<p class="footnote">'+(p.curated?'根据论文摘要整理的中文导读。图解仅说明原理，曲线为示意。':'本地匹配的关键词只用于辅助阅读。')+'</p>';
 }
 function renderReader(entry={}){
  $('reader').onscroll=null;
  const raw=paper();
  $('reader').querySelector('.readerTop').hidden=!raw;
  if(!raw){$('document').innerHTML='<div class="empty">选择一篇论文开始阅读</div>';return;}
  const p=paperEngine.inspect(raw);
  $('crumbTopic').textContent='论文解读  /  '+p.topic;
  $('favorite').classList.toggle('on',state.star.includes(p.id));
  $('favorite').title=state.star.includes(p.id)?'取消收藏':'收藏论文';
  $('favoriteText').textContent=$('favorite').title;
  $('favorite').setAttribute('aria-label',$('favorite').title);
  $('favorite').setAttribute('aria-pressed',String(state.star.includes(p.id)));
  $('original').hidden=!/^https:\/\/doi\.org\//i.test(p.doi);
  if(!$('original').hidden)$('original').href=p.doi;
  $('original').firstChild.textContent=p.pages?'候选 DOI':'查看原文';
  const tabs=[['plain','spark','通俗解读'],['translate','lang','双语对照'],['source','book','精读原文'],['notes','notes','我的笔记'],['audit','tune','科研核查']];
  $('document').innerHTML=
   '<div class="tag"><span class="pill">'+esc(p.topic)+'</span><span>'+esc(p.journal)+'</span>'+(p.year?'<span>·</span><span>'+esc(p.year)+'</span>':'')+'</div>'+
   '<h2>'+esc(p.cn)+'</h2>'+(p.cn!==p.title?'<p class="english" lang="en">'+esc(p.title)+'</p>':'')+
   '<div class="metadata">'+icon('user')+esc(p.authors.slice(0,3).join(', ')+(p.authors.length>3?' 等':'')||'作者待核对')+'<span class="divide"></span>'+esc(p.curated?'精选导读':p.source)+'<span class="divide"></span>'+esc(p.pages?(p.isPdf||p.pages.length>1?p.pages.length+' 页':'正文文本'):'摘要解读')+'</div>'+
   '<div class="tabs">'+tabs.map(([id,ic,t])=>'<button class="'+(tab===id?'on':'')+'" data-tab="'+id+'">'+icon(ic)+t+'</button>').join('')+'</div>'+
   '<div id="body">'+(tab==='plain'?showPlain(p,raw):tab==='translate'?'<div id="bilingual"></div>':tab==='source'?'<div id="sourceHost"></div>':tab==='audit'?'<div id="auditHost"></div>':'<h3 class="sectiontitle">阅读笔记</h3><textarea class="note" id="note" placeholder="这篇论文解决了什么问题？哪里还需要验证？"></textarea><p class="footnote" id="saveState">笔记自动保存在当前浏览器。</p>'+'<div id="writingHost"></div>')+'</div>'+
   (raw.added?'<button class="sourceAction" id="remove">'+icon('trash')+'从文献库移除</button>':'');
  $('document').querySelectorAll('[data-tab]').forEach(b=>{
   b.setAttribute('aria-pressed',String(b.dataset.tab===tab));
   b.onclick=e=>{tab=b.dataset.tab;renderReader();$('reader').scrollTop=0;
    if(e.detail===0)$('document').querySelector('[data-tab="'+tab+'"]')?.focus({preventScroll:true});
   };
  });
  $('document').querySelectorAll('[data-locate]').forEach(b=>b.onclick=()=>go(raw,'source',{i:+b.dataset.locate,term:b.dataset.term}));
  $('document').querySelectorAll('[data-drop]').forEach(b=>b.onclick=()=>{togglePin(raw,+b.dataset.drop);renderReader();});
  if($('sourceHost'))study.render(raw,$('sourceHost'),{
   search:icon('search'),pins:()=>pinned(raw),pin:i=>togglePin(raw,i),
   view:page=>reviewLab.pdfPage(raw,page,modal),pair:i=>go(raw,'translate',{i})
  },entry);
  if($('auditHost')){
   evidenceAudit.render(raw,$('auditHost'),{rows:study.index(raw).rows,pins:pinned(raw),jump:i=>go(raw,'source',{i})});
   $('auditHost').insertAdjacentHTML('afterbegin','<button id="auditToWriting" class="sourceAction writing-callout">查看写作证据清单</button>');
   $('auditToWriting').onclick=()=>openWriting(raw);
  }
  if($('sourceHost')){
   $('sourceHost').insertAdjacentHTML('afterbegin','<button id="sourceToWriting" class="sourceAction writing-callout">查看写作证据清单</button>');
   $('sourceToWriting').onclick=()=>openWriting(raw);
   trackReading(raw,entry);
  }
  if($('writingHost')&&comparison.open)showComparison(raw);
  else if($('writingHost')){
   const entries=writingEvidence.collect(study.index(raw).rows,state.pins[raw.id],state.writingUses[raw.id],(i,src)=>evidenceAudit.bound(raw.id,i,src));
   writingEvidence.render($('writingHost'),p,entries,{
    jump:i=>go(raw,'source',i===undefined?{}:{i}),
    audit:()=>go(raw,'audit',{}),
    save:(i,note)=>{
     const uses=state.writingUses[raw.id]??={};
     if(note.trim())uses[i]=note;else delete uses[i];
     if(!Object.keys(uses).length)delete state.writingUses[raw.id];
     return save();
    }, unpin:i=>{
     const entry=entries.find(e=>e.i===i);
     if(entry?.use?.trim()&&!window.confirm('取消摘录会同时移除此条写作用途。确定取消？'))return;
     togglePin(raw,i,true);openWriting(raw);
    }
   });
  }
  if($('bilingual')){
   showTranslation(raw);
   if(entry.i!==undefined){
    const line=$('pair-'+entry.i);
    if(line){
     line.classList.add('located');
     if(entry.term&&line.querySelector('.translated'))line.querySelector('.translated').innerHTML=study.highlight(line.querySelector('.translated').textContent,entry.term);
     line.scrollIntoView?.({block:'center'});
    }
   }
  }
  if($('onDevice'))window.explainOnDevice(p,$('onDevice'));
  if($('writingHost')&&!comparison.open){
   const header=$('writingHost').querySelector('header');
   header.insertAdjacentHTML('beforeend','<button id="compareWriting">跨论文证据对照</button>');
   $('compareWriting').onclick=()=>{comparison.open=true;openWriting(raw);};
  }
  if($('note')){
   $('note').value=state.notes[p.id]||'';
   $('note').oninput=()=>{state.notes[p.id]=$('note').value;save();renderRail();renderList();$('saveState').textContent='已更新 · '+$('note').value.length+' 字';};
  }
  if($('evidence'))$('evidence').onclick=()=>{tab='source';renderReader();$('reader').scrollTop=0;};
  if($('remove'))$('remove').onclick=()=>removePaper(raw);
 }
 function openWriting(raw){
  go(raw,'notes',{});
  $('writingHost')?.scrollIntoView?.({block:'start'});
 }
 function draw(){renderRail();renderList();renderReader();}
 function viewFilter(){
  const rows=filtered();
  if(!rows.some(p=>p.id===current)){current=rows[0]?.id;tab='plain';$('reader').scrollTop=0;}
  draw();
 }
 $('search').oninput=viewFilter;$('sort').onchange=renderList;
 $('all').onclick=()=>{filterUnread=false;viewFilter();};
 $('unread').onclick=()=>{filterUnread=true;viewFilter();};
 $('favorite').onclick=()=>{
  const old=state.star.includes(current);
  state.star=old?state.star.filter(id=>id!==current):[...state.star,current];
  save();draw();notice(old?'已取消收藏':'已加入我的收藏');
 };
 function startTranslation(raw,dir){
  translationLab.begin(raw,dir,persist,message=>{
   if(message)notice(message);
   if(current===raw.id&&$('bilingual'))showTranslation(raw);
  });
 }
 function showTranslation(raw){
  const host=$('bilingual'),job=translationLab.jobs.get(raw.id),busy=job?.running,mt=busy?null:corrected(raw).translation;
  const dir=job?.dir||mt?.direction||translationLab.direction(raw);
  if(!busy&&mt){
   host.classList.toggle('columns',state.columns!==false);
  }
  if(host.dataset.task!==(busy?'working':'idle')||!busy){
   host.dataset.task=busy?'working':'idle';
   const scope=raw.pages?'提取正文':'标题与摘要';
   const empty=raw.pages?.flatMap((page,i)=>page.trim()?[]:[i+1])||[];
   host.innerHTML='<div class="transBar"><strong>'+scope+'</strong><select id="direction" aria-label="翻译方向" '+(busy?'disabled':'')+'><option value="enzh">英语 → 简体中文</option><option value="zhen">中文 → English</option></select><button id="runMT" class="primary">'+(busy?'停止翻译':job?'重试翻译':mt?'重新翻译':'开始翻译')+'</button></div><div class="mtState" role="status" id="mtState"></div>'+(busy?'<progress id="meter"></progress>':'')+(empty.length?'<p class="warn">第 '+empty.join('、')+' 页没有提取到文字，已跳过。请核对原件。</p>':'')+'<div id="pairs"></div>';
   $('direction').value=dir;
   $('runMT').onclick=()=>busy?translationLab.stop(raw.id):startTranslation(raw,$('direction').value);
  }
  const rows=busy?job.rows:mt?.rows||job?.rows||documentsLab.blocks(raw);
  const container=$('pairs');
  if(busy){
   const meter=$('meter');meter.max=rows.length;if(job.done)meter.value=job.done;
   if($('mtState').textContent!==job.text)$('mtState').textContent=job.text;
  }else{
   const review=mt?.rows.filter(r=>r.flag?.includes('差异')).length;
   $('mtState').innerHTML=(job?'<div class="warn">'+esc(job.text)+(mt?' 下方保留上次完整译文。':'')+'</div>':'')+(mt?
    '<p>'+esc(mt.engine)+' · '+(mt.direction==='enzh'?'英译中':'中译英')+' · '+rows.length+' 段 · 请核对术语、数字和单位。</p>'+(review?'<button id="firstFlag" class="warn">有 '+review+' 段数值或单位需核对</button>':'')+'<button class="sourceAction" id="columns">'+(state.columns===false?'左右对照':'上下对照')+'</button><button class="sourceAction" id="saveMT">'+icon('download')+'导出双语文档</button>':
    '<p>在本机逐段翻译。首次使用可能从 Mozilla 下载约 55 MB 语言包，论文不会上传。自动判断方向可能有误，请核对。</p>');
   if($('columns'))$('columns').onclick=()=>{state.columns=state.columns===false;save();showTranslation(raw);};
   if($('saveMT'))$('saveMT').onclick=()=>exportDialog('both');
   if($('firstFlag')){
    const jumpFlag=(n)=>{
     const marked=Array.from(host.querySelectorAll('.pair .warn'));
     marked[n%marked.length]?.scrollIntoView?.({block:'center'});
    };
    $('firstFlag').onclick=()=>jumpFlag(0);
    host.jumpFlag=jumpFlag;
   }
  }
  const end=busy?job.done:rows.length;
  if(end>container.childElementCount){
   const offset=container.childElementCount;
   container.insertAdjacentHTML('beforeend',rows.slice(offset,end).map(({src,dst,flag,at,edited},index)=>{
    const i=offset+index;
    return '<section class="pair" id="pair-'+i+'"><div class="place"><span>'+esc(at)+' · 段 '+(i+1)+(edited?' · 个人校订':'')+'</span>'+
     (flag?'<small class="'+(flag.includes('差异')?'warn':'')+'">'+esc(flag)+'</small>':'')+
     '<button data-src="'+i+'">原文定位</button>'+(mt?'<button data-edit="'+i+'">校订</button>':'')+'</div><div class="pairBody"><p>'+esc(src)+'</p>'+(dst?'<p class="translated">'+esc(dst)+'</p>':'')+'</div></section>';
   }).join(''));
  }
  if(!busy&&host.jumpFlag){
   const issues=container.querySelectorAll('.pair .warn');
   if(issues.length>1)issues.forEach((node,n)=>{
    const next=document.createElement('button');next.textContent='下一处';next.onclick=()=>host.jumpFlag(n+1);
    node.after(next);
   });
  }
  container.onclick=e=>{
   const d=e.target.closest('button')?.dataset;if(!d)return;
   if(d.src!==undefined)go(raw,'source',{i:+d.src});
   if(d.edit!==undefined&&mt){
    const i=+d.edit;
    reviewLab.edit(raw,i,mt.rows[i].dst,modal,item=>{
     const bucket=state.edits[raw.id]??={},old=bucket[i];
     if(item)bucket[i]=item;else delete bucket[i];
     if(!save()){if(old)bucket[i]=old;else delete bucket[i];return false;}
     showTranslation(raw);renderList();$('pair-'+i)?.scrollIntoView?.({block:'center'});return true;
    });
   }
  };
 }
 function exportDialog(initial){
  const p=paperEngine.inspect(corrected(paper()));
  const {kinds,types,convert}=documentsLab;
  modal('转换导出','<p>'+esc(p.title)+'</p><label for="contentType">导出内容</label><select id="contentType">'+Object.entries(kinds).map(([key,name])=>'<option value="'+key+'" '+(!p.translation&&['both','only'].includes(key)?'disabled':'')+'>'+name+'</option>').join('')+'<option value="cite">参考文献 · Zotero</option></select><label for="format">文件格式</label><select id="format"><option value="docx">Word 文档 (.docx)</option><option value="md">Markdown (.md)</option><option value="txt">纯文本 (.txt)</option><option value="html">独立网页 (.html)</option><option value="json">结构化数据 (.json)</option></select><p class="exportScope">'+(p.pages?'导出提取的文本，不保留原版排版和图像。':'当前仅有标题与摘要，不含全文。')+(!p.translation?'完成双语对照后可导出译文。':'')+'如需 PDF，可打开导出的网页，打印时选择另存为 PDF。</p><div class="formrow"><button id="saveFile" class="primary">'+icon('download')+'下载文件</button></div>');
  const formats=$('format').innerHTML,scope=$('dialog').querySelector('.exportScope'),info=scope.textContent;
  $('contentType').value=initial;
  $('contentType').onchange=()=>{
   const cite=$('contentType').value==='cite';
   if(cite)$('format').innerHTML='<option value="ris">RIS · Zotero / EndNote (.ris)</option><option value="bib">BibTeX · LaTeX (.bib)</option>';
   else if(['ris','bib'].includes($('format').value))$('format').innerHTML=formats;
   scope.textContent=cite?'只导出书目信息。作者、期刊、年份及 DOI 可能缺失或不完整，请对照出版商记录核对。':info;
  };
  if(initial==='notes')$('format').value='md';
  $('saveFile').onclick=()=>{
   try{
    const fmt=$('format').value,kind=$('contentType').value;
    const data=kind==='cite'?documentsLab.citation(p,fmt):convert(p,kind,fmt,study.citedNotes(paper(),pinned(paper()),state.notes[p.id]));
    const url=URL.createObjectURL(new Blob([data],{type:types[fmt]||'text/plain;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download=p.cn.slice(0,45).replace(/[\\/:*?"<>|]/g,'-')+'-'+(kinds[kind]||'参考文献')+'.'+fmt;
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),8000);$('dialog').close();
   }catch(e){$('message').textContent='导出失败。'+e.message;}
  };
 }
 const readerMore=$('readerMore');
 function closeMore(restoreFocus=false){
  if(!readerMore.open)return;
  readerMore.open=false;
  if(restoreFocus)readerMore.querySelector('summary').focus();
 }
 document.addEventListener('pointerdown',e=>{if(!readerMore.contains(e.target))closeMore();});
 $('download').onclick=()=>{closeMore(true);exportDialog(tab==='notes'?'notes':tab==='translate'&&paper().translation?'both':'original');};
 function updateFocus(){
  const focus=document.body.classList.contains('focus');
  $('focus').title=focus?'退出专注阅读':'专注阅读';
  $('focus').setAttribute('aria-label',$('focus').title);
  $('focus').setAttribute('aria-pressed',String(focus));
 }
 $('focus').onclick=()=>{document.body.classList.toggle('focus');updateFocus();};
 function closeRail(){document.body.classList.remove('navOpen');$('shade').hidden=true;}
 $('menu').onclick=()=>{document.body.classList.add('navOpen');$('shade').hidden=false;};
 $('shade').onclick=closeRail;
 $('back').onclick=()=>{closeMore();document.body.classList.remove('reading','focus');updateFocus();};
 document.addEventListener('keydown',e=>{
  if($('dialog').open||e.target.matches('input,textarea,select'))return;
  if(e.key==='Escape'&&readerMore.open){e.preventDefault();closeMore(true);return;}
  if(e.key==='Escape'){closeRail();document.body.classList.remove('focus','reading');updateFocus();}
  if(e.key==='/'){e.preventDefault();document.body.classList.remove('focus','reading');updateFocus();$('search').focus();}
 });
 function modal(title,html){
  closeRail();
  $('dialog').innerHTML='<div class="heading"><h2>'+esc(title)+'</h2><button id="dismiss" aria-label="关闭">'+icon('close')+'</button></div>'+html+'<div class="message" role="status" id="message"></div>';
  $('dismiss').onclick=()=>$('dialog').close();
  if(!$('dialog').open)$('dialog').showModal();
 }
 function removePaper(raw){
  modal('移除论文','<p>移除这篇论文及本地笔记？</p><p>'+esc(raw.title)+'</p><button id="confirmRemove" class="primary">确认移除</button>');
  $('confirmRemove').onclick=async()=>{
   try{
    translationLab.stop(raw.id,true);await persist([raw],true);additional=additional.filter(p=>p.id!==raw.id);state.hidden.push(raw.id);forgetPosition(raw.id);delete state.notes[raw.id];delete state.pins[raw.id];delete state.edits[raw.id];delete state.writingUses[raw.id];const auditCleared=evidenceAudit.clear(raw.id);state.star=state.star.filter(k=>k!==raw.id);save();rebuild();$('dialog').close();setFolder(0);if(!auditCleared)notice('已移除论文，浏览器未能确认清除科研核查记录。');
   }catch(e){$('message').textContent=e.message;}
  };
 }
 function openImport(){
  modal('导入论文','<p>自动识别标题、摘要、章节和 DOI。扫描件请粘贴识别后的文字。</p><label class="drop" id="drop">'+icon('upload')+'选择文件或拖放到这里<small>PDF、Word（DOCX）、Markdown 或 TXT · 最大 20 MB</small><input hidden id="file" type="file" accept=".pdf,.docx,.md,.txt,.markdown"></label><div id="keepWrap" hidden><label><input type="checkbox" id="keepPdf"> 在本机保留 PDF，以便查看原页</label></div><label for="paste">也可直接粘贴标题与摘要</label><textarea id="paste" placeholder="第一行写标题，下一行粘贴摘要或正文"></textarea><label class="autoTr"><input type="checkbox" id="autoTranslate" checked> 导入后自动翻译 · 中英互译</label><p id="packNote">根据正文推测方向。首次翻译可能从 Mozilla 下载约 55 MB 语言包，正文仅在本机处理。</p><div class="formrow"><button class="primary" id="analyze">导入并解读</button></div>');
  const input=$('file'),paste=$('paste'),msg=$('message'),action=$('analyze');
  if(translationLab.jobs.size&&Array.from(translationLab.jobs.values()).some(j=>j.running)){
   $('autoTranslate').disabled=true;$('autoTranslate').checked=false;
   $('packNote').textContent='另一篇论文正在翻译。本篇可先导入，稍后在双语对照中开始翻译。';
  }
  if(!$('autoTranslate').disabled)$('autoTranslate').checked=state.translate!==false;
  $('packNote').hidden=!$('autoTranslate').disabled&&!$('autoTranslate').checked;
  $('autoTranslate').onchange=()=>{$('packNote').hidden=!$('autoTranslate').disabled&&!$('autoTranslate').checked;};
  let file;
  function receive(f){if(action.disabled)return;file=f;$('keepPdf').checked=false;paste.disabled=!!f;$('keepWrap').hidden=!/\.pdf$/i.test(f?.name||'');if(f){$('drop').querySelector('small').textContent=f.name;msg.textContent='已选择 '+f.name;paste.disabled=true;}}
  input.onchange=()=>receive(input.files[0]);
  $('drop').ondragover=e=>e.preventDefault();
  $('drop').ondrop=e=>{e.preventDefault();receive(e.dataTransfer.files[0]);};
  action.onclick=async()=>{
   const translate=$('autoTranslate').checked,keep=$('keepPdf').checked,selected=file;
   action.disabled=true;msg.textContent='正在提取文字和研究线索…';
   try{
    if(selected&&selected.size>20*1024*1024)throw Error('文件超过 20 MB，请改为粘贴摘要。');
    if(selected&&!/\.(pdf|docx|md|txt|markdown)$/i.test(selected.name))throw Error('请选择 PDF、Word（DOCX）、Markdown 或 TXT。');
    const raw=selected&&/\.pdf$/i.test(selected.name)?await paperEngine.readPdf(selected):selected&&/\.docx$/i.test(selected.name)?await documentsLab.word(selected):paperEngine.parseText(selected?await selected.text():paste.value,selected?.name);
    if(!action.isConnected||!$('dialog').open)return;
    if(raw.isPdf&&keep)raw.pdfFile=selected;
    if(raw.pages.join('').length>2000000)throw Error('正文超过 200 万字符，请拆分导入。');raw.added=Date.now();await persist([raw]);additional.unshift(raw);rebuild();current=raw.id;
    $('dialog').close();tab=translate?'translate':'plain';setFolder(3);if(!$('autoTranslate').disabled)state.translate=translate;state.selected=current;save();document.body.classList.add('reading');$('reader').scrollTop=0;
    if(translate)startTranslation(raw,translationLab.direction(raw));
   }catch(e){msg.textContent='导入失败。'+e.message;action.disabled=false;}
  };
 }
 $('import').onclick=openImport;
 function topicForm(index=-1){
  const old=state.topics[index];
  modal(old?'编辑订阅':'添加订阅','<p>OpenAlex 将按检索词收取近一年带摘要和 DOI 的期刊论文。英文关键词通常能匹配更多结果。</p><label for="topicName">主题名称</label><input id="topicName" maxlength="24" placeholder="例如 小麦水分"><label for="query">检索词</label><input id="query" maxlength="160" placeholder="wheat moisture spectroscopy"><div class="formrow"><button id="add" class="primary">保存并收取</button></div>');
  $('topicName').value=old?.name||'';$('query').value=old?.query||'';
  $('add').onclick=()=>{
   const name=$('topicName').value.trim(),query=$('query').value.trim();
   if(!name||!query||state.topics.some((t,i)=>i!==index&&t.name===name)){ $('message').textContent='请填写不重复的主题名和检索词。';return; }
   const topic={name,query,color:old?.color||defaults[state.topics.length%5]?.color||'#507366',enabled:true};
   if(old)state.topics[index]=topic;else state.topics.push(topic);
   save();$('dialog').close();setFolder(topic.name);sync([topic],true);
  };
 }
 $('newTopic').onclick=()=>topicForm();
 function settings(){
  modal('收取设置','<p>打开工作台时检查更新，页面打开期间每 6 小时检查一次。只发送已启用主题的检索词。每次每个主题至多新增 6 篇，按 DOI 去重。</p><label><input type="checkbox" id="auto"> 自动收取新论文</label><p id="last"></p><div id="editTopics"></div><div class="formrow"><button class="primary" id="plusTopic">添加订阅</button><button id="manual">立即收取</button></div>');
  $('auto').checked=state.auto;$('auto').onchange=()=>{state.auto=$('auto').checked;save();};
  $('last').textContent=state.last?'最近成功收取 · '+new Date(state.last).toLocaleString('zh-CN'):'尚无成功收取记录';
  $('editTopics').innerHTML=state.topics.map((t,i)=>'<div class="topicEdit" data-i="'+i+'"><input type="checkbox" aria-label="启用 '+esc(t.name)+'" '+(t.enabled?'checked':'')+'><div>'+esc(t.name)+'<small>'+esc(t.query)+'</small></div><button class="edit">编辑</button><button class="delete" aria-label="删除订阅">'+icon('trash')+'</button></div>').join('');
  $('editTopics').querySelectorAll('.topicEdit').forEach(el=>{
   const i=+el.dataset.i;
   el.querySelector('input').onchange=e=>{state.topics[i].enabled=e.target.checked;save();};
   el.querySelector('.edit').onclick=()=>topicForm(i);
   el.querySelector('.delete').onclick=()=>{state.topics.splice(i,1);save();setFolder(0);settings();};
  });
  $('plusTopic').onclick=()=>topicForm();$('manual').onclick=()=>{$('dialog').close();sync(undefined,true);};
 }
 $('settings').onclick=settings;
 async function sync(topics=state.topics.filter(t=>t.enabled),manual=false){
  if(busy){if(manual)notice('正在收取，当前任务结束后会检查新订阅。');if(manual)queued=topics;return;}
  if(!topics.length){if(manual)notice('请先在收取设置中启用一个主题。');return;}
  busy=true;$('sync').disabled=true;$('sync').classList.add('spin');
  const status=$('syncState');status.hidden=false;status.textContent='正在收取 '+topics.length+' 个主题的论文…';
  try{
   const results=await Promise.allSettled(topics.map(paperEngine.fetchTopic));
   const known=new Set([...papers.map(p=>(p.doi||p.id).toLowerCase()),...state.hidden]);
   const added=[];
   let failed=0;
   for(const result of results){
    if(result.status==='rejected'){failed++;continue;}
    for(const row of result.value){
     if(known.has(row.id))continue;
     known.add(row.id);row.added=Date.now()-added.length;added.push(row);
    }
   }
   if(added.length){await persist(added);additional.push(...added);rebuild();}
   if(failed<topics.length){if(topics.length===state.topics.filter(t=>t.enabled).length)state.last=Date.now();save();}
   if(added.length){
    if(!current||manual&&typeof folder==='string'){current=filtered()[0]?.id;tab='plain';draw();}
    else{renderRail();renderList();if(!manual){const item=$('items').querySelector('.current');if(item)$('items').scrollTop=Math.max(0,item.offsetTop-$('items').offsetTop-8);}}
   }
   status.textContent=failed===topics.length?'收取失败，请检查网络或稍后重试。已保存的论文仍可阅读。':'新增 '+added.length+' 篇'+(failed?'，'+failed+' 个主题未能获取':' · 已按 DOI 去重');
   if(added.length&&!manual){status.innerHTML='<button id="seeNew">查看 '+added.length+' 篇新收论文</button>'+(failed?' · '+failed+' 个主题收取失败':''); $('seeNew').onclick=()=>{current=added[0].id;tab='plain';setFolder(0);status.hidden=true;};}
   if(!failed&&!added.length&&!manual)status.hidden=true;
  }catch(e){status.textContent=e.message;}
  finally{busy=false;$('sync').disabled=false;$('sync').classList.remove('spin');if(queued){const next=queued;queued=null;sync(next,true);}}
 }
 let queued=null;
 $('sync').onclick=()=>sync(undefined,true);
 function scheduled(){if(state.auto&&Date.now()-state.last>=21600000&&navigator.onLine)sync();}
 initDB().then(docs=>{additional=docs;rebuild();if(papers.some(p=>p.id===state.selected))current=state.selected;draw();const selected=$('items').querySelector('.current');if(selected)$('items').scrollTop=Math.max(0,selected.offsetTop-8);scheduled();setInterval(scheduled,21600000);window.addEventListener('online',scheduled);}).catch(()=>{draw();notice('本地资料库不可用，已打开精选导读。');});
 draw();
})();


