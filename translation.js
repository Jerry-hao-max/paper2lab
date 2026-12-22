/* On-device only. The only network resources are pinned public language packs.
   No document data, URLs or identifiers go to the model host. */
(() => {
 'use strict';
 const {blocks,lang}=documentsLab;
 const direction=p=>lang((p.abstract||p.title).slice(0,2600))==='zh'?'zhen':'enzh';
 const check=reviewLab.check;
 for(const p of SEED){
  const values=window.sampleTranslations?.[p.id],rows=blocks(p);
  if(values?.length===rows.length){
   rows.forEach((row,i)=>{row.dst=values[i];row.flag=check(row.src,row.dst);});
   p.translation={rows,direction:'enzh',engine:'Bergamot · 示例校订'};
  }
 }
 async function resources(dir,signal,status){
  const res=await fetch('vendor/bergamot/catalog.json',{signal});
  if(!res.ok)throw Error('未找到本机翻译配置。');
  const catalog=(await res.json())[dir],files={};
  let cache;
  try{cache=await caches.open('paperlab-mt-1');}catch{}
  let done=0;
  for(const [key,file] of Object.entries(catalog)){
   const url=new URL(file.name);
   if(url.origin!=='https://firefox-settings-attachments.cdn.mozilla.net')throw Error('语言包来源无效。');
   const stored=await cache?.match(url).catch(()=>null);
   const response=stored||await fetch(url,{signal,credentials:'omit',referrerPolicy:'no-referrer'});
   if(!response.ok)throw Error('无法下载语言包，请检查网络。');
   const size=Number(response.headers.get('content-length'));
   const chunks=[];let bytes=0;
   const reader=response.body.getReader();
   for(;;){
    signal.throwIfAborted();
    const part=await reader.read();
    if(part.done)break;
    chunks.push(part.value);bytes+=part.value.byteLength;
    if(bytes>60000000)throw Error('语言包大小异常。');
    status((stored?'读取':'下载')+'语言包 '+(done+1)+' / '+Object.keys(catalog).length+' · '+(bytes/1048576).toFixed(1)+(size?' / '+(size/1048576).toFixed(1):'')+' MB');
   }
   const data=await new Blob(chunks).arrayBuffer();
   const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),n=>n.toString(16).padStart(2,'0')).join('');
   if(hash!==file.expectedSha256Hash){await cache?.delete(url);throw Error('语言包校验失败，请重新下载。');}
   if(!stored)await cache?.put(url,new Response(data)).catch(()=>{});
   files[key]=data;done++;
  }
  return files;
 }
 async function openEngine(dir,signal,status){
  const pair={from:dir.slice(0,2),to:dir.slice(2)};
  const opt={sourceLanguage:pair.from,targetLanguage:pair.to};
  try{
   if(window.Translator&&await Translator.availability(opt)==='available'){
    const translator=await Translator.create({...opt,signal});
    return {name:'浏览器本机翻译',run:text=>translator.translate(text,{signal}),close:()=>translator.destroy()};
   }
  }catch{signal.throwIfAborted();}
  const files=await resources(dir,signal,status);
  status('正在启动本地翻译引擎…');
  signal.throwIfAborted();
  const worker=new Worker('vendor/bergamot/translator-worker.js');
  let id=0;
  function rpc(name,args,transfer=[]){
   return new Promise((resolve,reject)=>{
    const abort=()=>finish(signal.reason);
    const timeout=setTimeout(()=>finish(Error('翻译超时，请重试或缩短原文。')),90000);
    function finish(error,result){
     clearTimeout(timeout);signal.removeEventListener('abort',abort);
     error?reject(error):resolve(result);
    }
    signal.addEventListener('abort',abort,{once:true});
    worker.onerror=()=>finish(Error('本机翻译引擎启动失败，请使用新版浏览器。'));
    worker.onmessage=({data})=>{if(data.id===id)finish(data.error?Error('引擎未能处理当前段落，请检查输入。'):null,data.result);};
    worker.postMessage({id:++id,name,args},transfer);
   });
  }
  try{
   await rpc('initialize',[{cacheSize:0}]);
   signal.throwIfAborted();
   await rpc('loadTranslationModel',[pair,{model:files.model,shortlist:files.lex,vocabs:files.vocab?[files.vocab]:[files.srcvocab,files.trgvocab],config:{}}],Object.values(files));
   return {name:'Bergamot',close:()=>worker.terminate(),run:async text=>(await rpc('translate',[{models:[pair],texts:[{text,html:false,qualityScores:false}]}]))[0].target.text};
  }catch(e){worker.terminate();throw e;}
 }
 let active;
 const jobs=new Map();
 async function begin(p,dir,persist,update){
  if(active){if(active.id!==p.id)update('另一篇论文正在翻译，请稍后再试。');return;}
  const rows=blocks(p);
  const controller=new AbortController(),signal=controller.signal;
  const job={id:p.id,dir,rows,controller,done:0,text:'准备本机翻译…',running:true};
  jobs.set(p.id,job);active=job;
  function status(text){job.text=text;update();}
  let engine;
  try{
   status(job.text);
   if(!rows.length||rows.length>5000)throw Error('请选取 1 至 5000 段文字后重试。');
   if(!rows.some(r=>lang(r.src)===dir.slice(0,2)&&/[a-z\u3400-\u9fff]/i.test(r.src)))throw Error('没有识别到该方向的源语言，请切换中英方向。');
   engine=await openEngine(dir,signal,status);
   for(const row of rows){
    signal.throwIfAborted();
    const src=row.src;
    const skip=!(/[a-z\u3400-\u9fff]/i.test(src))||lang(src)!==dir.slice(0,2)||/^(?:https?:\/\/\S+|\$\$.*\$\$|10\.\d{4,9}\/\S+)$/i.test(src);
    const dst=skip?src:(await engine.run(src)).trim();
    signal.throwIfAborted();
    row.flag=check(src,dst);row.dst=dst;
    status('已处理 '+(++job.done)+' / '+rows.length+' 段');
   }
   p.translation={rows,direction:dir,engine:engine.name};
   jobs.delete(p.id);
   if(p.added)try{await persist([p]);}catch{update('译文仅保存在当前页面，请及时导出。');}
  }catch(e){
   job.running=false;
   job.text=signal.aborted?'翻译已停止。':(e instanceof TypeError?'无法加载本机语言包，请检查网络及浏览器支持后重试。':e.message);
  }finally{engine?.close();active=null;update();}
 }
 function stop(id,forget=false){
  const job=jobs.get(id);
  if(job?.running)job.controller.abort();
  if(forget)jobs.delete(id);
 }
 window.translationLab={direction,begin,jobs,stop,check};
})();
