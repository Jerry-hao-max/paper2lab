/* Diagrams explain the apparatus and flow. No measured points are plotted. */
window.figureFor = function figureFor(art) {
  const grain = (x,y,r,s=1)=>'<use href="#kernel" transform="translate('+x+' '+y+') rotate('+r+') scale('+s+')"/>';
  const arrow=(x,y,w)=>'<path d="M'+x+' '+y+'h'+w+'m-6 -5 6 5-6 5" fill="none" stroke="#7b998e" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"/>';
  const label=(x,y,t)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="14" fill="#3e5449" font-weight="550">'+t+'</text>';
  const common=`<defs>
  <linearGradient id="grain" x1="0" x2=".9" y1="0" y2=".65"><stop stop-color="#fff1ba"/><stop offset=".32" stop-color="#efc471"/><stop offset=".72" stop-color="#dda44f"/><stop offset="1" stop-color="#bb7939"/></linearGradient>
  <linearGradient id="lid" x2=".22" y2="1"><stop stop-color="#f5f7eb"/><stop offset=".63" stop-color="#c8dcd0"/><stop offset="1" stop-color="#749b8b"/></linearGradient>
  <linearGradient id="body" x2="0" y2="1"><stop stop-color="#548278"/><stop offset=".44" stop-color="#306456"/><stop offset="1" stop-color="#163e36"/></linearGradient>
  <linearGradient id="beam" x2="0" y2="1"><stop stop-color="#e5af4d" stop-opacity=".56"/><stop offset="1" stop-color="#f8d693" stop-opacity=".12"/></linearGradient>
  <linearGradient id="chart" x2="0" y2="1"><stop stop-color="#93cdb3" stop-opacity=".58"/><stop offset="1" stop-color="#e5f2e6" stop-opacity=".25"/></linearGradient>
  <linearGradient id="rainbow" x2="1" y2=".1"><stop stop-color="#849fbe"/><stop offset=".4" stop-color="#60a78c"/><stop offset=".72" stop-color="#e2c965"/><stop offset="1" stop-color="#d48a5e"/></linearGradient>
  <g id="kernel" stroke-linecap="round"><path d="M-12 -1Q-12 -6 -5 -7Q4 -9 12 -2Q15 3 8 6Q-4 10 -11 4Z" fill="url(#grain)" stroke="#ac7136" stroke-width=".85"/><path d="M-10 1Q-1 -3 10 0" stroke="#985f2f" stroke-width="1.45" fill="none"/><path d="M-9 2Q0 -1 9 1M-8 -4Q-3 -7 3 -5" fill="none" stroke="#fbe4a5" stroke-width="1.15"/></g>
  <g id="ear"><path d="M0 23Q-1 -30 1 -91" fill="none" stroke="#b59145" stroke-width="2.2"/>
  ${Array.from({length:8},(_,i)=>[-1,1].map(side=>`<g transform="translate(0 ${-i*9}) scale(${side} 1)"><path d="M0 0Q-15 -4 -13 -18Q-1 -14 0 0" fill="url(#grain)" stroke="#b18a43" stroke-width=".8"/><path d="M-3 -3L-19 -32M-5 -9L-11 -16" stroke="#c4984c" fill="none" stroke-width=".8"/></g>`).join('')).join('')}
  <path d="M0 -72Q-7 -81 0 -94Q7 -80 0 -72" fill="url(#grain)" stroke="#ad803d"/></g>
  <pattern id="dots" width="17" height="17" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".75" fill="#d9e0d3"/></pattern>
  </defs><rect width="680" height="226" fill="#fafbf6"/><rect width="680" height="226" fill="url(#dots)" opacity=".7"/>`;
  const pile=`<ellipse cx="116" cy="163" rx="80" ry="8" fill="#dce0c9" opacity=".7"/><g transform="translate(113 146) rotate(-31)"><use href="#ear"/></g><g transform="translate(127 142) rotate(17) scale(1.04)"><use href="#ear"/></g><g transform="translate(130 149) rotate(43) scale(.79)"><use href="#ear"/></g>`+
    [[53,155,15],[78,159,-30],[91,145,46],[111,155,-11],[129,147,7],[145,157,-25],[169,151,32],[153,141,49],[97,162,-3],[66,141,-32],[115,135,20],[129,161,11],[181,161,-16]].map(a=>grain(...a)).join('');
  const sample=`<ellipse cx="339" cy="165" rx="87" ry="8" fill="#dce3d9"/><path d="M265 132v18a74 17 0 0 0 148 0v-18" fill="url(#lid)" stroke="#6d8c81"/><ellipse cx="339" cy="132" rx="74" ry="18" fill="#e8f1eb" stroke="#709284"/><ellipse cx="339" cy="132" rx="65" ry="13" fill="#91ab96"/>`+
  Array.from({length:22},(_,i)=>grain(288+(i%6)*20+(i%2)*4+(i>17?15:0),125+Math.floor(i/6)*5+Math.sin(i)*4,i*53%120-60,.75)).join('');
  const spectrometer=`<path d="M329 77L275 135Q340 154 401 134L351 77Z" fill="url(#beam)"/><g stroke="#d7a947" stroke-width="1.05" stroke-dasharray="3 4" opacity=".86"><path d="M329 79L290 130M346 79L377 129M337 81V131M332 80L316 129M344 79L358 129"/></g><g stroke="#284e44" stroke-width="1.3" stroke-linejoin="round"><rect x="309" y="42" width="62" height="27" rx="5" fill="url(#body)"/><path d="M320 64v14q20 11 40 0V64" fill="#214d40"/><ellipse cx="340" cy="78" rx="19" ry="5" fill="#f5d479"/><rect x="286" y="24" width="108" height="41" rx="8" fill="url(#lid)"/><rect x="286" y="37" width="108" height="28" rx="6" fill="url(#body)"/><path d="M300 47h28m-28 5h28m-28 5h28" stroke="#85b2a1"/><circle cx="379" cy="51" r="3" fill="#a5e9ba"/></g>`;
  const plot=`<g stroke="#d6e0d7" stroke-width=".85" stroke-dasharray="3 3"><path d="M479 63h159M479 92h159M479 121h159M513 36v117M551 36v117M589 36v117M627 36v117"/></g><path d="M478 34v119h167" stroke="#657f74" fill="none" stroke-width="1.4"/><path d="M482 130Q491 127 497 116T508 112T517 96Q524 87 531 106T547 112Q556 104 560 74T573 59Q577 72 584 85T596 81Q603 63 610 73T623 90Q631 91 641 62V152H482Z" fill="url(#chart)"/><path d="M482 130Q491 127 497 116T508 112T517 96Q524 87 531 106T547 112Q556 104 560 74T573 59Q577 72 584 85T596 81Q603 63 610 73T623 90Q631 91 641 62" stroke="#217858" fill="none" stroke-width="2.8" stroke-linecap="round"/><path d="M569 53V153" stroke="#cb8f46" stroke-dasharray="3 3"/><circle cx="569" cy="53" r="4" stroke="#fff" fill="#c18b42"/><text x="464" y="100" font-size="11" text-anchor="middle" fill="#657f74" transform="rotate(-90 464 100)">光谱响应</text><text x="634" y="167" font-size="11" text-anchor="end" fill="#657f74">波长</text>`;
  let core=pile+arrow(201,104,39)+sample+spectrometer+arrow(407,104,36)+plot;
  let captions=['小麦样品','近红外扫描','分析光谱特征'];
  if(art==='cube'){
    core=pile+arrow(201,104,39)+Array.from({length:9},(_,i)=>`<path d="M268 ${112-i*8}l80 -19 61 36-80 22z" fill="hsl(${160+i*7},32%,${39+i*4}%)" opacity=".93" stroke="#fff"/>`).join('')+grain(326,51,-12)+grain(351,58,21)+arrow(417,104,25)+plot;
    captions=['样品成像','叠加不同波段','提取特征'];
  }else if(art==='heat'){
    core=pile+arrow(201,104,39)+sample+Array.from({length:5},(_,i)=>`<path d="M${295+i*22} 105q-15 -18 0 -34t0 -34m-7 10 7 -10 7 10" fill="none" stroke="#cf8046" stroke-width="2"/>`).join('')+arrow(414,104,29)+'<path d="M479 38V151H643" fill="none" stroke="#668272"/><path d="M483 139Q498 48 633 46" stroke="#c87843" fill="none" stroke-width="3"/><path d="M483 55Q570 68 634 135" fill="none" stroke="#377e74" stroke-width="3"/><g font-size="13"><text x="608" y="34" fill="#af623f">温度</text><text x="565" y="134" fill="#26705a">水分</text></g>';
    captions=['小麦样品','热量与水分交换','观察时间变化'];
  }else if(art==='wave'||art==='photon'||art==='generic'){
    const optical=art==='photon';
    const subject=optical?'<g fill="none" stroke="#518477" stroke-width="1.4"><ellipse cx="290" cy="99" rx="35" ry="58"/><ellipse cx="290" cy="99" rx="19" ry="35"/><ellipse cx="385" cy="99" rx="35" ry="58"/><path d="M290 41h95M290 157h95"/></g><path d="M225 86L312 88 324 119 363 70 383 115 430 78" fill="none" stroke="#d99745" stroke-width="3"/>':'<g transform="translate(267 25)"><rect width="145" height="132" rx="9" fill="#e3f0e9" stroke="#95b5a5"/><path d="M18 34h106M18 57h106M18 80h106M18 103h106" stroke="#477764" stroke-width="3"/><g fill="#fcfbf4" stroke="#477764" stroke-width="2"><circle cx="47" cy="34" r="7"/><circle cx="101" cy="57" r="7"/><circle cx="67" cy="80" r="7"/><circle cx="38" cy="103" r="7"/></g></g>';
    core=(optical?'<path d="M53 86h156M53 99h156M53 112h156" stroke="#d6a24d" stroke-width="3"/><rect x="33" y="58" width="51" height="80" rx="7" fill="url(#body)"/>':'<g transform="translate(-438 0)">'+plot+'</g>')+subject+plot;
    captions=optical?['入射光束','界面与散射','分析光分布']:['原始信号','校正与建模','评估预测'];
    if(optical)core=core.replace(plot,'<g fill="#75aa90">'+Array.from({length:26},(_,i)=>'<circle cx="'+(555+Math.sin(i*5)*i*2.6)+'" cy="'+(99+Math.cos(i*2)*i*2.4)+'" r="'+(7-i*.17)+'" opacity=".55"/>').join('')+'</g>');
  }
  if(art==='generic')return '';
  return '<svg role="img" aria-label="'+captions.join('、')+'" viewBox="0 0 680 216" xmlns="http://www.w3.org/2000/svg">'+common+core+captions.map((t,i)=>label([118,340,556][i],195,t)).join('')+'</svg>';
};
