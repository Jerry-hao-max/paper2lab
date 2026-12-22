
/* Build a writing list from the existing excerpts. Only private purpose notes are new. */
(() => {
 'use strict';
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const single=s=>esc(s).replace(/\r?\n/g,' ').replace(/([\\\x60*_[\]()])/g,'\\$1');
 const status={pending:'待重新定位',located:'已定位 · 待核验',bound:'已绑定科研核查'};
 function collect(rows,pins,uses,bound){
  const rowMap=new Map(rows.map(r=>[r.i,r]));
  return Object.entries(pins||{}).filter(([i,src])=>/^(0|[1-9]\d*)$/.test(i)&&typeof src==='string').map(([i,src])=>{
   const row=rowMap.get(+i), valid=row?.src===src;
   const links=valid&&bound?bound(+i,src):[];
   const use=typeof uses?.[i]==='string'?uses[i]:'';
   return {i:+i,src,location:valid?row.label+(row.page||/^第 \d+ 页/.test(row.label)?'':' · 无页码')+(row.section?' · '+row.section:''):'',state:!valid?'pending':links.length?'bound':'located',links,use};
  });
 }
 function markdown(p,entries){
  const doi=window.evidenceAudit.doi(p.doi);
  return '# 写作证据清单\n\n论文：'+single(p.title||p.cn||'标题待核对')+'\n\n'+
   (p.journal?'期刊／来源：'+single(p.journal)+'\n\n':'')+
   (doi?'DOI（文献记录，非本次验证）：https://doi.org/'+encodeURI(doi)+'\n\n':'')+
   '状态仅说明段落是否可定位或已在本机绑定，不代表结论已经验证。\n\n'+
   entries.map((e,n)=>'## 摘录 '+(n+1)+' · '+status[e.state]+'\n\n'+
    (e.location?'出处：'+single(e.location)+'\n\n'+e.src.split(/\r?\n/).map(x=>'> '+single(x)).join('\n'):'出处待重新定位；此处不输出旧原文，以免误引。')+
    (e.links.length?'\n\n已绑定核查项：'+e.links.map(single).join('、'):'')+
    (e.use?'\n\n写作用途：\n'+e.use.split(/\r?\n/).map(x=>'> '+single(x)).join('\n'):'')).join('\n\n')+'\n';
 }
 function render(host,p,entries,{jump,audit,save,unpin}){
  host.innerHTML='<section class="writing-evidence" aria-label="写作证据清单"><header><h3 class="sectiontitle">写作证据清单 <small>'+entries.length+' 条</small></h3><button data-writing-export '+(entries.length?'':'disabled')+'>导出 Markdown</button></header>'+
   '<p>摘录、用途与状态保存在当前浏览器。已定位或已绑定，不等于论文结论已经核实。</p>'+
   (entries.length?'':'<p>还没有摘录。在「精读原文」中点击段落旁的「摘录」即可加入清单。</p>')+
   entries.map(e=>'<div class="writing-row" data-writing-row="'+e.i+'"><div class="writing-status">'+status[e.state]+'</div><strong>'+esc(p.title||p.cn)+'</strong>'+
    (e.location?'<p class="writing-location">'+esc(e.location)+'</p><blockquote>'+esc(e.src)+'</blockquote>':'<p>原始段落已变化。请在「精读原文」找到对应段落并重新摘录。</p>')+
    (e.links.length?'<p class="writing-bound">核查项：'+esc(e.links.join('、'))+'</p>':'')+
    '<label>写作用途或备注<textarea rows="2" maxlength="1500" aria-label="第 '+(e.i+1)+' 段写作用途或备注">'+esc(e.use)+'</textarea></label>'+
    '<div class="writing-actions">'+(e.location?'<button data-writing-back>回到原文</button><button data-writing-audit>打开科研核查</button>':'<button data-writing-back>进入精读原文</button>')+
    '<button data-writing-remove>取消摘录</button><small role="status"></small></div></div>').join('')+'</section>';
  entries.forEach(e=>{
   const el=host.querySelector('[data-writing-row="'+e.i+'"]');
   el.querySelector('[data-writing-back]').onclick=()=>jump(e.location?e.i:undefined);
   el.querySelector('[data-writing-remove]').onclick=()=>unpin(e.i);
   const b=el.querySelector('[data-writing-audit]');
   if(b)b.onclick=audit;
   el.querySelector('textarea').oninput=event=>{
    e.use=event.currentTarget.value;
    el.querySelector('[role=status]').textContent=save(e.i,e.use)?'用途已保存':'未能写入本机存储，请先导出';
   };
  });
  host.querySelector('[data-writing-export]').onclick=()=>saveFile(markdown(p,entries),'Paper2Lab-写作证据清单.md');
 }
 // Session only. Rebuild entries from the original pins on each visit.
 function compare(host,entries,session,jump,back){
  const {chosen}=session;
  const live=new Set(entries.filter(e=>e.location).map(e=>e.key));
  for(const key of chosen)if(!live.has(key))chosen.delete(key);
  const papers=new Map(entries.map(e=>[e.paper.id,e.paper.title||e.paper.cn||'标题待核对']));
  if(!papers.has(session.paper))session.paper='';
  const options=items=>items.map(([value,label])=>'<option value="'+esc(value)+'">'+esc(label)+'</option>').join('');
  host.innerHTML='<section class="writing-evidence compare"><header><h3 class="sectiontitle">跨论文证据对照</h3><button data-return>本篇清单</button></header>'+
   '<p>已绑定仅表示关联了本机核查记录，不代表结论已经验证。换筛选保留勾选，刷新后清空勾选与筛选。</p>'+
   '<div class="criteria"><label>论文<select id="choosePaper"><option value="">全部论文</option>'+options([...papers])+'</select></label>'+
   '<label>写作用途<input type="search" id="chooseUse" placeholder="搜索用途或备注"></label>'+
   '<label>核查状态<select id="chooseState"><option value="">全部状态</option>'+options(Object.entries(status))+options(evidenceAudit.states.map(([v,l])=>[v,'核查项 · '+l]))+'</select></label></div>'+
   '<div class="writing-actions"><button data-reset>清除筛选</button><button data-review aria-pressed="false">查看全部已选</button><button data-clear>取消全部勾选</button><button data-selected>导出勾选项 Markdown</button></div>'+
   '<p role="status"></p><div data-results></div></section>';
  const q=s=>host.querySelector(s), out=q('[data-results]'), download=q('[data-selected]');
  const filters={paper:q('#choosePaper'),use:q('#chooseUse'),state:q('#chooseState')};
  const selection=()=>entries.filter(e=>chosen.has(e.key)&&e.location);
  const review=q('[data-review]');
  review.onclick=()=>{session.review=!session.review;draw();};
  function draw(){
   if(!chosen.size)session.review=false;
   review.setAttribute('aria-pressed',String(session.review));
   review.textContent=session.review?'返回筛选结果':'查看全部已选';
   for(const el of Object.values(filters))el.disabled=session.review;
   const visible=session.review?selection():entries.filter(e=>(!session.paper||session.paper===e.paper.id)&&
    e.use.toLowerCase().includes(session.use.trim().toLowerCase())&&
    (!session.state||session.state===e.state||e.checks.some(c=>c.code===session.state)));
   function count(){
    const hidden=chosen.size-visible.filter(e=>chosen.has(e.key)).length;
    q('[role=status]').textContent='显示 '+visible.length+' / '+entries.length+' 条 · 已选 '+chosen.size+' 条'+(hidden?'（含筛选外 '+hidden+' 条，一并导出）':'');
    if(session.review)q('[role=status]').textContent='导出预览 · '+chosen.size+' 条，来自 '+new Set(visible.map(e=>e.paper.id)).size+' 篇论文 · 暂不受筛选限制';
    review.disabled=download.disabled=q('[data-clear]').disabled=!chosen.size;
   }
   out.innerHTML=visible.map(e=>{
    const doi=evidenceAudit.doi(e.paper.doi);
    return '<article class="writing-row"><label><input type="checkbox" '+(!e.location?'disabled':chosen.has(e.key)?'checked':'')+'> '+status[e.state]+'</label>'+
     '<strong>'+esc(papers.get(e.paper.id))+'</strong><small>'+esc(doi?'DOI（待核对） '+doi:'无可用 DOI')+'</small>'+
     (e.location?'<p>'+esc(e.location)+'</p><blockquote>'+esc(e.src)+'</blockquote>':'<p>出处失效，无法定位，已排除导出。</p>')+
     (e.neighbors.some(Boolean)?'<details class="nearby"><summary>查看上下文</summary><div></div></details>':'')+
     (e.links.length?'<p>核查项 · '+esc(e.links.join('、'))+'</p>':'')+
     '<p class="purpose">用途 · '+esc(e.use||'未填写')+'</p><button>'+(e.location?'回到原文':'进入精读重新定位')+'</button></article>';
   }).join('')||'<p>没有符合条件的摘录。可清除筛选或在精读原文中摘录。</p>';
   visible.forEach((e,i)=>{
    const row=out.children[i];
    const box=row.querySelector('input');
    box.setAttribute('aria-label',[status[e.state],papers.get(e.paper.id),e.location].join(' · '));
    const context=row.querySelector('details');
    if(context)context.ontoggle=()=>{
     const body=context.querySelector('div');
     body.replaceChildren();
     if(!context.open)return;
     const hint=document.createElement('small');
     hint.textContent='仅供对照，展开内容不会随本条导出。';
     body.append(hint);
     e.neighbors.forEach((r,n)=>{
      if(!r)return;
      const label=document.createElement('strong'), text=document.createElement('p');
      label.textContent=(n?'后一段 · ':'前一段 · ')+r.label+(r.page?'':' · 无页码');
      text.textContent=r.src;
      body.append(label,text);
     });
    };
    box.onchange=ev=>{
     if(ev.target.checked&&e.location)chosen.add(e.key);else chosen.delete(e.key);
     if(session.review){
      draw();
      const target=out.children[Math.min(i,out.children.length-1)];
      (target?.querySelector('input:not(:disabled)')||q('[data-reset]')).focus();
     }else count();
    };
    row.querySelector('button').onclick=()=>jump(e.paper,e.location?e.i:undefined);
   });
   count();
  }
  for(const [k,el] of Object.entries(filters)){
   el.value=session[k];
   el.oninput=()=>{session[k]=el.value;draw();};
  }
  q('[data-return]').onclick=back;
  q('[data-reset]').onclick=()=>{session.review=false;for(const [k,el] of Object.entries(filters))session[k]=el.value='';draw();};
  q('[data-clear]').onclick=()=>{chosen.clear();draw();};
  download.onclick=()=>{
   const items=selection();
   if(!items.length)return;
   const md='# 跨论文证据对照\n\n核查绑定不代表结论已经验证。DOI 来自文献记录，待核对。\n\n'+items.map((e,n)=>{
    const doi=evidenceAudit.doi(e.paper.doi);
    const quote=s=>s.split(/\r?\n/).map(x=>'> '+single(x)).join('\n');
    return ['## '+(n+1)+' · '+single(papers.get(e.paper.id)),'DOI：'+(doi?'<https://doi.org/'+encodeURI(doi).replace(/#/g,'%23').replace(/\?/g,'%3F')+'>':'无可用 DOI'),
     '出处：'+single(e.location),quote(e.src),status[e.state]+(e.links.length?' · '+e.links.map(single).join('、'):''),
     '写作用途：\n'+quote(e.use||'未填写')].join('\n\n');
   }).join('\n\n')+'\n';
   saveFile(md,'Paper2Lab-跨论文证据对照.md');
  };
  draw();
 }
 function saveFile(md,name){
  const url=URL.createObjectURL(new Blob([md],{type:'text/markdown;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);
 }
 window.writingEvidence={collect,markdown,render,compare};
})();
