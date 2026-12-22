/* PaperLab audit workflows. No third-party skills execute inside the reader. */
(() => {
 'use strict';
 const {escape:esc}=documentsLab;
 const key='paperlab.evidence-audit.v1';
 const kinds=[
  ['design','样本与采集','样本来源、样本数、波长和采集条件知道了吗？'],
  ['split','数据划分','训练、调参、测试是否分开？同一批次或同一样本的重复扫描是否跨集合？'],
  ['validation','外部验证','验证集是另一批次、产地、设备或温度，还是同源随机划分？'],
  ['metrics','指标与边界','R²、RMSE 的单位和集合是什么？结论适用于哪些条件？']
 ];
 const states=[['unread','未核对'],['confirmed','已找到证据'],['missing','信息不足'],['concern','有疑点']];
 const saved=new Map();
 const lookup=new Map();
 const doi=value=>{
  const s=String(value??'').trim().replace(/^https?:\/\/(?:dx\.)?doi\.org\/|^doi:\s*/i,'');
  return /^10\.\d{4,9}\/[^\s<>"]+$/i.test(s)&&s.length<=250?s.toLowerCase():'';
 };
 const norm=value=>String(value??'').normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]/gu,'');
 const pack=(label,local,remote)=>{
  local=String(local??'').trim();remote=String(remote??'').trim();
  return {label,local,remote,status:!norm(local)||!norm(remote)?'缺字段':norm(local)===norm(remote)?'一致':'待人工核对'};
 };
 function compare(p,m){
  if(!doi(p.doi)||doi(m?.DOI)!==doi(p.doi))throw Error('DOI 返回值与当前记录不一致。');
  const remoteAuthors=(Array.isArray(m.author)?m.author:[]).map(a=>[a.given,a.family].filter(Boolean).join(' ')||a.name).filter(Boolean);
  const localAuthors=Array.isArray(p.authors)?p.authors.filter(Boolean):[];
  const year=m.published?.['date-parts']?.[0]?.[0]??m.issued?.['date-parts']?.[0]?.[0];
  const authorField=pack('作者（含顺序）',localAuthors.join('；'),remoteAuthors.join('；'));
  if(authorField.status!=='缺字段')authorField.status=localAuthors.length===remoteAuthors.length&&localAuthors.every((n,i)=>norm(n)===norm(remoteAuthors[i]))?'一致':'待人工核对';
  return [
   pack('题名',p.title,m.title?.[0]),
   pack('年份',p.year,year),
   authorField,
   pack('期刊',p.journal,m['container-title']?.[0])
  ];
 }
 function clear(id){
  saved.delete(id);lookup.delete(id);
  try{
   const all=JSON.parse(localStorage.getItem(key)||'{}');
   if(Object.hasOwn(all,id)){delete all[id];localStorage.setItem(key,JSON.stringify(all));}
   return true;
  }catch{return false;}
 }
 function record(id){
  if(saved.has(id))return saved.get(id);
  let value={};
  try{const all=JSON.parse(localStorage.getItem(key)||'{}');if(Object.hasOwn(all,id))value=all[id]||{};}catch{}
  saved.set(id,value);
  return value;
 }
 function persist(id,value){
  saved.set(id,value);
  try{
   let all;
   try{all=JSON.parse(localStorage.getItem(key)||'{}')||{};}catch{all={};}
   localStorage.setItem(key,JSON.stringify({...all,[id]:value}));
   return true;
  }catch{return false;}
 }
 const effectiveStatus=(field,anchor)=>field?.status==='confirmed'&&!anchor?'unread':field?.status||'unread';
 const currentAnchor=(field,rows)=>field?.src?rows.find(r=>r.i===field.i&&r.src===field.src):null;
 function report(p,value,rows,ref){
  const safeText=s=>String(s??'').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  const clean=s=>safeText(s).replace(/\r?\n/g,' ');
  return '# 科研核查 · '+clean(p.title)+'\n\nDOI：'+(doi(p.doi)||'未填写')+'\n\n'+
   '## 引文核验\n\n'+(ref?.fields?ref.fields.map(f=>'- '+f.label+'：'+f.status+'；本地：'+clean(f.local||'缺')+'；Crossref：'+clean(f.remote||'缺')).join('\n')+
   '\n\n查询时间：'+ref.date+'\n仅对照书目元数据，不等于核实论文结论。':'本次未取得 Crossref 核对结果。')+'\n\n## 方法与证据\n\n'+kinds.map(([id,label])=>{
    const f=value[id],anchor=currentAnchor(f,rows),status=states.find(x=>x[0]===effectiveStatus(f,anchor))?.[1]||'未核对';
    return '### '+label+' · '+status+'\n'+(safeText(f?.note?.trim())||'未记录')+
    (anchor?'\n\n依据（'+clean(anchor.label)+'）：'+safeText(anchor.src):f?.src?'\n\n原段落已变化，请重新定位。':'');
   }).join('\n\n')+'\n';
 }
 function render(p,host,{rows,pins,jump}){
  const value=record(p.id),d=doi(p.doi);
  const options=pins.map(i=>rows[i]).filter(Boolean);
  host.innerHTML='<div class="audit"><section><h3 class="sectiontitle">引文核验</h3><p>核对题名、年份、作者顺序和期刊。只有点击查询时，才将 DOI 发给 Crossref；不上传 PDF 或笔记，不自动覆盖原记录。</p>'+
   '<div class="audit-actions"><button class="sourceAction" data-lookup '+(!d?'disabled':'')+'>对照 Crossref</button>'+
   (d?'<a target="_blank" rel="noopener noreferrer" href="https://doi.org/'+esc(encodeURI(d).replace(/#/g,'%23').replace(/\?/g,'%3F'))+'">打开 DOI 原页</a>':'<small>这条记录没有可用 DOI，先对照出版商记录。</small>')+'</div><div data-result role="status"></div></section>'+
   '<section><h3 class="sectiontitle">科研证据审查</h3><p>这是人工核查清单，不会根据摘要自动给论文打分。要绑定证据，先在「精读原文」里摘录对应段落。</p>'+
   kinds.map(([id,label,prompt])=>{
    const f=value[id]||{},anchor=currentAnchor(f,rows),list=anchor&&!options.some(r=>r.i===anchor.i)?[anchor,...options]:options;
    return '<div class="audit-field" data-audit="'+id+'"><strong>'+label+'</strong><p>'+prompt+'</p><label>审查状态<select data-status aria-label="'+label+'状态">'+
     states.map(([k,t])=>'<option value="'+k+'" '+(effectiveStatus(f,anchor)===k?'selected':'')+'>'+t+'</option>').join('')+'</select></label>'+
     '<label>原文依据<select data-anchor aria-label="'+label+'原文依据"><option value="">未绑定段落</option>'+list.map(r=>'<option value="'+r.i+'" '+(anchor?.i===r.i?'selected':'')+'>'+esc(r.label+' · '+r.src.slice(0,82))+'</option>').join('')+'</select></label>'+
     '<button class="sourceAction" data-jump '+(!anchor?'disabled':'')+'>回到原文</button>'+
     (f.src&&!anchor?'<small>原段落已变化，请重新绑定。</small>':'')+
     '<label>核查笔记<textarea data-note rows="2" maxlength="3000" aria-label="'+label+'核查笔记">'+esc(f.note||'')+'</textarea></label></div>';
   }).join('')+
   '<div class="audit-actions"><button class="sourceAction" data-export>导出核查记录（Markdown）</button><small data-save role="status">核查笔记保存在当前浏览器。</small></div></section></div>';
  const result=host.querySelector('[data-result]'),button=host.querySelector('[data-lookup]');
  const resultText=()=>{
   const x=lookup.get(p.id);
   if(!x||x.doi!==d){result.textContent='';return;}
   if(!x.fields){result.textContent=x.message;return;}
   result.innerHTML='<p>来自 Crossref 的书目信息，不代表论文结论已验证。</p><div class="audit-compare">'+x.fields.map(f=>'<div><strong>'+esc(f.label)+' · '+esc(f.status)+'</strong><span>本地：'+esc(f.local||'缺')+'</span><span>Crossref：'+esc(f.remote||'缺')+'</span></div>').join('')+'</div>';
  };
  resultText();
  button.onclick=async()=>{
   if(!d)return;
   button.disabled=true;result.textContent='正在按 DOI 查询…';
   try{
    const response=await fetch('https://api.crossref.org/works/'+encodeURIComponent(d),{credentials:'omit',signal:AbortSignal.timeout(8000)});
    if(!response.ok)throw Error(response.status===404?'Crossref 未找到此 DOI；请到 DOI 原页核查。':'Crossref 暂不可用（'+response.status+'）。');
    const data=await response.json();
    lookup.set(p.id,{doi:d,fields:compare(p,data.message),date:new Date().toISOString()});
   }catch(e){
    lookup.set(p.id,{doi:d,message:e.name==='TimeoutError'?'查询超时，请重试或打开 DOI 原页。':e instanceof TypeError?'无法连接 Crossref，请打开 DOI 原页核查。':String(e.message)});
   }finally{button.disabled=false;resultText();}
  };
  host.querySelectorAll('[data-audit]').forEach(el=>{
   const id=el.dataset.audit, status=el.querySelector('[data-status]'), select=el.querySelector('[data-anchor]'),note=el.querySelector('[data-note]'),back=el.querySelector('[data-jump]');
   const write=()=>{
    const anchor=select.value===''?null:rows.find(r=>r.i===+select.value);
    if(status.value==='confirmed'&&!anchor){status.value='unread';host.querySelector('[data-save]').textContent='先绑定原文段落，再标记为已找到证据。';}
    else host.querySelector('[data-save]').textContent='';
    const prior=value[id];
    value[id]={status:status.value,note:note.value,i:anchor?.i??null,src:anchor?.src??''};
    if(prior?.src&&!currentAnchor(prior,rows)&&select.value===''&&!write.anchorTouched){
     value[id].src=prior.src;value[id].i=prior.i;
    }
    const msg=host.querySelector('[data-save]');
    const ok=persist(p.id,value);
    if(!ok||!msg.textContent)msg.textContent=ok?'已保存在当前浏览器。':'浏览器存储不可用，请先导出核查记录。';
    back.disabled=!anchor;
   };
   select.onchange=()=>{write.anchorTouched=true;write();};
   status.onchange=write;note.oninput=write;
   back.onclick=()=>{const anchor=currentAnchor(value[id],rows);if(anchor)jump(anchor.i);};
  });
  host.querySelector('[data-export]').onclick=()=>{
   const a=document.createElement('a'),blob=new Blob([report(p,value,rows,lookup.get(p.id))],{type:'text/markdown;charset=utf-8'});
   a.href=URL.createObjectURL(blob);a.download='PaperLab-科研核查.md';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
  };
 }
 function checks(paperId,i,src){
  const fields=record(paperId);
  return kinds.filter(([id])=>fields[id]?.i===i&&fields[id]?.src===src).map(([id,label])=>{
   const [code,text]=states.find(([v])=>v===fields[id].status)||states[0];
   return {code,label:label+'（'+text+'）'};
  });
 }
 const bound=(paperId,i,src)=>checks(paperId,i,src).map(c=>c.label);
 window.evidenceAudit={render,compare,doi,report,clear,bound,checks,states};
})();
