/* Evidence-first, local explanations. Extracted claims retain their source text. */
(() => {
  const terms = [
    [/hyperspectral|高光谱/i,'高光谱成像','给每个像素记录很多波长的亮度，既能看到样品哪里不同，也能比较它们的光谱。','cube','spectra'],
    [/monte carlo|蒙特卡洛|蒙特卡罗/i,'蒙特卡洛模拟','把一次复杂过程拆成许多随机试验，用大量重复结果估计总体规律。','photon','photon'],
    [/heat transfer|传热|diffusion equation|干燥|drying/i,'传热与扩散','温度或浓度有差异时，热量或水分会逐渐从一处传到另一处。','heat','diffusion'],
    [/domain adapt|transfer learning|calibration transfer|迁移学习|域适配|校准迁移/i,'模型迁移','把一种条件下学到的规律拿到新条件下用，再检查需要怎样校准。','wave','transfer'],
    [/near[\s‐–-]*infrared|近红外|\bNIRS?\b/i,'近红外光谱','用人眼看不见的近红外光照样品，比较各个波长被吸收或反射的程度。','generic','spectra'],
    [/partial least squares|偏最小二乘|\bPLSR?\b/i,'偏最小二乘回归（PLSR）','把很多相关的测量值压缩成少数与预测目标有关的综合变量，再用它们预测。'],
    [/principal component|主成分分析|\bPCA\b/i,'主成分分析（PCA）','用少数几个综合方向概括数据里最明显的变化。这些方向未必最有利于预测。'],
    [/random forest|随机森林/i,'随机森林','让许多决策树各自预测，再综合它们的意见。'],
    [/random frog|随机蛙/i,'随机蛙算法（Random Frog）','反复改变候选波长的组合，统计各个波长被选中的频率，用来筛选特征。'],
    [/neural network|神经网络/i,'神经网络','让多层计算从样本中逐步学习输入与结果之间的关系。'],
    [/\bRMSE[PVC]*\b|均方根误差/i,'均方根误差（RMSE）','把预测和真实值的差平方、求平均再开方。它和被预测的量使用相同单位，越小通常越好。'],
    [/\bR[²2]|R\^2|决定系数/i,'决定系数（R²）','把预测误差与始终猜平均值的误差比较。接近 1 表示在这组数据上拟合得好。'],
    [/cross.validation|交叉验证/i,'交叉验证','轮流留出一部分训练样本来考模型，用于比较候选方案。'],
    [/external validation|外部验证/i,'外部验证','拿另一个来源、且没有参与调参的样本再考一次模型，检查它换个环境还能不能用。'],
    [/\bSNV\b|标准正态变量/,'标准正态变量变换（SNV）','把每条光谱减去自己的平均值，再除以自己的标准差，削弱整体亮度和尺度差异。'],
    [/\bEPO\b|external parameter orthogonalization/i,'外部参数正交化（EPO）','用同一样品在不同条件下的差谱找出干扰方向，再从测量中去除这些方向。']
  ];
  const objects=[[/wheat flour|面粉/i,'小麦粉'],[/wheat|小麦/i,'小麦'],[/rice|稻米|大米/i,'稻米'],[/maize|corn|玉米/i,'玉米'],[/fruit|水果/i,'水果'],[/grain|粮食/i,'谷物'],[/milk|牛奶/i,'牛奶'],[/tissue|组织/i,'生物组织'],[/soil|土壤/i,'土壤']];
  const targets=[[/moisture|water content|含水|水分/i,'含水量'],[/protein|蛋白/i,'蛋白质含量'],[/fungal|霉变|fungi/i,'霉变情况'],[/variet|品种/i,'品种差异'],[/yield|产量/i,'产量'],[/quality|品质/i,'品质'],[/temperature|温度/i,'温度变化'],[/light propagation|光传播|光传输/i,'光在内部的传播方式']];
  const find=(catalog,text)=>catalog.find(([pattern])=>pattern.test(text))?.[1];
  function inspect(paper) {
    const text=paper.title+'\n'+paper.abstract;
    const matched=terms.filter(([pattern])=>pattern.test(text));
    matched.sort((a,b)=>Number(b[0].test(paper.title))-Number(a[0].test(paper.title)));
    if(/\bRF\b/.test(text)&&!/random (?:forest|frog)|随机森林|随机蛙/i.test(text)){
      matched.push([/\bRF\b/,'RF · 缩写待确认','RF 可能指随机森林（Random Forest）或随机蛙（Random Frog）等。请在原文中核对作者给出的全称。']);
    }
    const method=matched.find(t=>t[4]);
    const focus=find(objects,paper.title)||find(objects,text);
    const target=find(targets,paper.title)||find(targets,text);
    const name=method?.[1]||matched[0]?.[1];
    const teach=method?.[2]||matched[0]?.[2];
    const topic=paper.topic||method?.[1]||'本地导入';
    const parts=(paper.pages||[paper.abstract]).flatMap((page,i)=>
      page.replace(/\s+/g,' ').split(/(?<=[。！？])|(?<=[.!?])\s+(?=[A-Z0-9])/).map(s=>({text:s.trim(),location:paper.pages?'第 '+(i+1)+' 页':'原文摘要'}))
    ).filter(s=>s.text.length>=12&&s.text.length<950);
    const used=new Set();
    function pick(re){
      const line=parts.find(x=>!used.has(x.text)&&re.test(x.text));
      if(line)used.add(line.text);
      return line;
    }
    const evidence=[
      pick(/目的|旨在|本研究|为了|问题|探讨|aim(?:s|ed)? to|objective|purpose|investigat|we study|challenge|difficult|in this study/i),
      pick(/采用|使用|方法|建立|采集|构建|样本|trained|we used|using|were used|measured|applied|measuring|collected|developed/i),
      pick(/结果|发现|表明|高达|降低了|提高了|优于|showed|results? (?:show|indicate|demonstrate|suggest)|found that|achiev|outperform|reduced by|improved|accuracy (?:of|was)/i)
    ];
    const genericTitle=name&&focus&&target?name+'与'+focus+'的'+target:null;
    const amounts=[...paper.abstract.matchAll(/\b(\d+(?:,\d{3})*)\s+(?:independent |different |wheat |grain |training |test )?(samples|plots|cultivars|seasons|varieties|wavelengths|years)\b/ig)];
    const groups={samples:'个样品',plots:'块试验田',cultivars:'个栽培品种',seasons:'个季节',varieties:'个品种',wavelengths:'个波长',years:'年'};
    const counts=amounts.slice(0,3).map(m=>m[1]+' '+groups[m[2].toLowerCase()]).join('、');
    const scenarios=[
      [/moisture|含水率|水分/i,'水分会改变不同波长的吸收强度。可以把仪器读出的曲线理解为一组线索，再用已知含水量的样品校准。'],
      [/yield|产量/i,'可以把作物在田里的颜色和反射特征当成线索，和收获后的实际产量逐一对照。跨年份检查尤其重要。'],
      [/ventilation|通风/i,'粮堆的缝隙大小不同，空气会优先走阻力小的路线。读这篇研究时，注意哪些区域容易留下热量和水分。'],
      [/particle.size|粒径/i,'从一束光推算颗粒大小时，容器本身也会让光拐弯。读论文时可以先找出作者怎样区分这两种影响。'],
      [/temperature|温度/i,'温度一变，仪器读数和样品本身都可能发生变化。要看研究者怎样把这些变化分开。'],
      [/transfer|迁移/i,'可以把换仪器、换产地或换年份当作一次换考场。熟悉条件下表现好的模型，换个环境还要再考一次。'],
      [/protein|蛋白/i,'仪器直接测到的是光信号，蛋白含量需要由参考检测和光信号之间的关系来估算。'],
      [/imaging|成像/i,'一张照片看外观，多组波长的图像还可以比较材料内部成分带来的光学差异。']
    ];
    const readingHint=find(scenarios,paper.title)||find(scenarios,paper.abstract);
    const statistics=[...paper.abstract.matchAll(/(?:\b(?:R[²2]|RMSE[P]?|accuracy|RPD|MAE)|准确率|均方根误差)\s*(?:=|为|of|was|is|:|：|达到)?\s*(\d+(?:\.\d+)?\s*%?)/ig)].map(m=>m[0].trim());
    const finding=statistics.length?'摘要报告了 '+statistics.slice(0,3).join('、')+'。对比这些数值时，先看它们来自训练样本还是另外留出的测试样本。':null;
    const question=(focus&&target)?'这篇文章关注'+focus+'的'+target+'。'+(name?'先看作者怎样使用'+name+'研究这个问题。':'可以先看作者选择了哪组样本作对照。'):'先看作者在研究什么，以及为什么需要解决这个问题。';
    const plain=(line,base)=>line&&/[\u4e00-\u9fff]/.test(line.text)?line.text.replace(/^.*?(结果表明[，：]|本研究旨在)/,'').slice(0,260)+(line.text.length>260?'…':''):base;
    const points=[
      plain(evidence[0],question),
      plain(evidence[1],(counts?'摘要提到 '+counts+'。':'')+(teach||'可以重点找出作者改变了什么、又测量了什么。')),
      plain(evidence[2],finding||(evidence[2]?'作者给出了结果。下面保留原句，核对它针对的样本、比较对象和评价指标。':'当前文本里没有找到明确的结果句，需查看全文。'))
    ];
    const gist=paper.gist||readingHint||teach||plain(evidence[0],paper.abstract.slice(0,270)+'…');
    return {...paper,topic,art:paper.art||'generic',lab:paper.lab||method?.[4],cn:paper.cn||paper.title,gist,points:paper.points||points,evidence,terms:matched.map(t=>[t[1],t[2]]),focus:genericTitle};
  }
  const normalize=s=>s.replace(/\s+/g,' ').trim();
  function parseText(text,filename,pages){
    const clean=text.trim();
    if(clean.length<30)throw Error('可提取的文字太少，请粘贴论文摘要。扫描件需要先做文字识别。');
    const lines=clean.split('\n').map(l=>l.replace(/^#+\s*/, '').trim()).filter(Boolean);
    const title=lines.find(s=>s.length>=3&&s.length<210&&!/^(doi|https?:|摘要|abstract\b|作者[：:])/i.test(s))||filename?.replace(/\.[^.]+$/,'')||clean.slice(0,75);
    const doi=clean.match(/10\.\d{4,9}\/[-._;()/:A-Z0-9]+/i)?.[0]?.replace(/[.,;]+$/,'');
    const matched=clean.match(/(?:^|\n)\s*(?:#+\s*)?(?:abstract\b|摘\s*要)[：:\s–—-]*([\s\S]{1,8000}?)(?=\n\s*(?:#+\s*)?(?:\d+\.?\s*)?(?:关键词|key\s*words\b|introduction\b|background\b|materials? and methods?|methods?\b|引言|背景|方法|材料与方法|参考文献|references\b)|$)/i)?.[1];
    const abstract=matched||clean.slice(0,5500);
    const authors=(clean.slice(0,1500).match(/^(?:作者|authors?)\s*[:：]\s*(.{2,240})$/im)?.[1]||'').split(/[,，;；、]/).map(x=>x.trim()).filter(Boolean);
    const firstPage=(pages?.[0]||clean).split(/references|参考文献/i)[0].slice(0,2200);
    const year=firstPage.match(/(?:发表年份|published|copyright|©|年份)\D{0,20}((?:19|20)\d{2})/i)?.[1];
    return {id:'local-'+crypto.randomUUID(),title:normalize(title),abstract:normalize(abstract),pages:pages||[clean],journal:filename||'粘贴文本',year,authors,isPdf:!!pages,explicitAbstract:!!matched,source:'本地导入',doi:doi&&firstPage.includes(doi)?'https://doi.org/'+doi:null,topic:'本地导入'};
  }
  async function readPdf(file){
    const pdf=await import('./vendor/pdf.min.mjs');
    pdf.GlobalWorkerOptions.workerSrc=new URL('vendor/pdf.worker.min.mjs',document.baseURI).href;
    const task=pdf.getDocument({data:await file.arrayBuffer(),isEvalSupported:false,cMapUrl:new URL('vendor/cmaps/',document.baseURI).href,cMapPacked:true,standardFontDataUrl:new URL('vendor/standard_fonts/',document.baseURI).href});
    const doc=await task.promise;
    try{
      if(doc.numPages>200)throw Error('请选取不超过 200 页的论文或粘贴摘要。');
      const pages=[];
      for(let i=1;i<=doc.numPages;i++){
        const page=await doc.getPage(i);
        const text=await page.getTextContent();
        pages.push(text.items.map(t=>(t.str||'')+(t.hasEOL?'\n':' ')).join('').trim());
        page.cleanup();
      }
      return parseText(pages.join('\n'),file.name,pages);
    }finally{await doc.destroy();}
  }
  function openAlex(row,topic){
    const tokens=[];
    for(const [word,indices] of Object.entries(row.abstract_inverted_index||{})){
      for(const idx of indices)if(idx>=0&&idx<4000)tokens[idx]=word;
    }
    const title=row.title||'';
    const abstract=tokens.join(' ').trim();
    if(!title||abstract.length<65||!row.doi)return null;
    return {id:row.doi.toLowerCase(),doi:row.doi,title,abstract,topic,source:'OpenAlex',year:row.publication_year,
      authors:(row.authorships||[]).map(x=>x.author?.display_name).filter(Boolean).slice(0,12),
      journal:row.primary_location?.source?.display_name||'OpenAlex'};
  }
  async function fetchTopic(topic){
    const search=topic.query.replace(/[,|:]/g,' ').trim();
    const after=new Date(Date.now()-365*86400000).toISOString().slice(0,10);
    const url=new URL('https://api.openalex.org/works');
    url.search=new URLSearchParams({filter:'title_and_abstract.search:'+search+',from_publication_date:'+after+',to_publication_date:'+new Date().toISOString().slice(0,10)+',has_abstract:true,has_doi:true,type:article,is_retracted:false',per_page:12,sort:'publication_date:desc',select:'title,doi,publication_year,authorships,primary_location,abstract_inverted_index'});
    const res=await fetch(url,{signal:AbortSignal.timeout(20000),credentials:'omit'});
    if(!res.ok)throw Error('OpenAlex 返回 '+res.status);
    const data=await res.json();
    return data.results.map(r=>openAlex(r,topic.name)).filter(Boolean).slice(0,6);
  }
  window.paperEngine={inspect,parseText,readPdf,fetchTopic,openAlex};
})();
