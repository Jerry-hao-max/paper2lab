/* User edits and review warnings are separate from machine output. */
(() => {
 'use strict';
 const {escape:esc}=documentsLab;
 function profile(s){
  const text=s.normalize('NFKC').replace(/−/g,'-').replace(/(?<=\d)[–—-](?=\d)/g,'~')
   .replace(/(?<=\d),(?=\d{3}(?!\d))/g,'').replace(/摄氏度/g,'°C').replace(/纳米/g,'nm')
   .replace(/微米/g,'μm').replace(/毫米/g,'mm').replace(/毫克\s*[/／]\s*克/g,'mg/g');
  const vals=[],units=[];
  for(const m of text.matchAll(/([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:[Ee][+-]?\d+)?)\s*(%|°\s*C|mg\s*\/\s*g|g\s*\/\s*kg|mm|nm|μm|mL|kg|mg|Hz|kHz|MHz)?/g)){
   vals.push(m[1]);if(m[2])units.push(m[1]+':'+m[2].replace(/\s/g,''));
  }
  return [vals.sort().join('|'),units.sort().join('|')];
 }
 function check(src,dst){
  if(!dst?.trim())throw Error('出现空译文，请重试或改用更短的段落。');
  const [a,u]=profile(src),[b,v]=profile(dst);
  if(a!==b)return '数字或正负号有差异，请核对';
  if(u!==v)return '单位有差异，请核对';
  return src.trim()===dst.trim()?'保留原文':'';
 }
 function effective(p,edits){
  if(!p.translation)return p;
  const rows=p.translation.rows.map((r,i)=>{
   const item=edits?.[i];
   const edited=item?.src===r.src&&item?.dir===p.translation.direction;
   const dst=edited?item.text:r.dst;
   return {...r,dst,edited,flag:check(r.src,dst)};
  });
  return {...p,translation:{...p.translation,rows}};
 }
 function edit(p,i,previous,modal,save){
  const r=p.translation.rows[i];
  modal('校订译文','<p>'+esc(r.at)+' · 段 '+(i+1)+'</p><div class="reviewSource">'+esc(r.src)+'</div><label for="revText">本段译文</label><textarea id="revText" rows="6" maxlength="5000"></textarea><p class="warn" id="revFlag"></p><div class="formrow"><button id="undoEdit">恢复初始译文</button><button class="primary" id="saveEdit">保存校订</button></div>');
  const $=id=>document.getElementById(id),box=$('revText');
  box.value=previous;
  function validate(){
   $('saveEdit').disabled=!box.value.trim();
   $('revFlag').textContent=box.value.trim()?check(r.src,box.value.trim()):'译文不能为空';
  }
  box.oninput=validate;validate();
  $('undoEdit').onclick=()=>{box.value=r.dst;validate();};
  $('saveEdit').onclick=()=>{
   const text=box.value.trim();
   if(!text)return;
   if(save(text===r.dst?null:{src:r.src,dir:p.translation.direction,text}))$('dialog').close();
   else $('message').textContent='浏览器空间不足，校订未保存。请先复制译文。';
  };
 }
 async function pdfPage(p,pageNo,modal){
  modal('PDF 原页','<div class="pageNav"><button id="pdfPrev">上一页</button><label>第 <input id="pdfNo" type="number" min="1" max="'+p.pages.length+'"> / '+p.pages.length+' 页</label><button id="pdfNext">下一页</button><button id="pdfZoom">放大</button></div><div class="pageWindow"><canvas id="pdfCanvas" hidden></canvas></div>');
  const $=id=>document.getElementById(id),dialog=$('dialog'),canvas=$('pdfCanvas'),message=$('message');
  dialog.classList.add('pdfDialog');
  let doc,task,paint,generation=0,zoom=false,closed=false;
  dialog.addEventListener('close',()=>{
   closed=true;generation++;dialog.classList.remove('pdfDialog');paint?.cancel();task?.destroy();canvas.width=canvas.height=1;
  },{once:true});
  async function draw(n){
   if(!doc||closed)return;
   const run=++generation;
   pageNo=Math.max(1,Math.min(doc.numPages,Math.round(n)||1));
   $('pdfNo').value=pageNo;$('pdfPrev').disabled=pageNo===1;$('pdfNext').disabled=pageNo===doc.numPages;
   message.textContent='正在读取原页…';canvas.hidden=true;
   try{
    if(paint){paint.cancel();await paint.promise.catch(()=>{});}
    const pg=await doc.getPage(pageNo);
    if(run!==generation)return;
    const {width,height}=pg.getViewport({scale:1});
    const scale=Math.min((zoom?2400:1600)/width,Math.sqrt(7000000/(width*height)));
    const viewport=pg.getViewport({scale});
    canvas.width=viewport.width;canvas.height=viewport.height;canvas.style.width=zoom?'170%':'100%';
    paint=pg.render({canvasContext:canvas.getContext('2d'),viewport});
    await paint.promise;
    if(run!==generation)return;
    canvas.hidden=false;canvas.parentNode.scrollTop=0;canvas.parentNode.scrollLeft=0;message.textContent='';
    pg.cleanup();
   }catch(error){console.warn('PDF page',error);if(run===generation)message.textContent='原页渲染失败，请打开本机 PDF 核对。';}
  }
  $('pdfNext').onclick=()=>draw(pageNo+1);$('pdfPrev').onclick=()=>draw(pageNo-1);
  $('pdfNo').onchange=e=>draw(+e.target.value);
  $('pdfZoom').onclick=e=>{zoom=!zoom;e.target.textContent=zoom?'适应宽度':'放大';draw(pageNo);};
  try{
   const pdf=await import('./vendor/pdf.min.mjs');
   const data=await p.pdfFile.arrayBuffer();if(closed)return;
   pdf.GlobalWorkerOptions.workerSrc=new URL('vendor/pdf.worker.min.mjs',document.baseURI).href;
   task=pdf.getDocument({data,isEvalSupported:false,cMapUrl:new URL('vendor/cmaps/',document.baseURI).href,cMapPacked:true,standardFontDataUrl:new URL('vendor/standard_fonts/',document.baseURI).href});
   doc=await task.promise;await draw(pageNo);
  }catch{if(!closed)message.textContent='无法打开 PDF，请核对本地原件。';}
 }
 window.reviewLab={check,effective,edit,pdfPage};
})();
