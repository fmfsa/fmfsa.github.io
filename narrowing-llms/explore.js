(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const methods = ['AWD','LSP','P+R'];
  const decimal = value => value.toLocaleString('en-GB');
  const percent = value => String(value).replace('-','−') + '%';
  const svg = (width,height,description,content) =>
    `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${description}">${content}</svg>`;
  const line = (x1,y1,x2,y2,stroke='#d9dfeb',style='') =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" ${style}/>`;
  const label = (x,y,text,cls='',anchor='middle') =>
    `<text x="${x}" y="${y}" text-anchor="${anchor}" class="${cls}">${text}</text>`;
  function options(group,change) {
    const buttons = [...byId(group).querySelectorAll('button')];
    buttons.forEach((button,index) => {
      button.addEventListener('click',() => {
        buttons.forEach(b => b.setAttribute('aria-pressed',String(b===button)));
        change(index);
      });
    });
  }

  /* Tables 1, 5–7. The retained and transfer tests are kept separate here.
     "other" is the authors' reported average across the other five tests. */
  const profiles = [
    { model: 'Qwen2.5-7B', axes: ['GSM8K','SVAMP','IFEval','MATH','MBPP','ARC','MMLU'],
      scores:[[85,80,46,18,1,-6,-4],[84,86,48,12,0,-25,-8],[92,89,53,34,30,18,-12]],
      other:[13,12,27], retain:'maths word problems', transfer:'SVAMP' },
    { model:'Qwen2.5-7B', axes:['IFEval¹','IFEval²','GSM8K','MATH','MBPP','ARC','MMLU'],
      scores:[[109,72,46,14,31,28,30],[105,68,13,5,16,27,23],[103,78,65,31,57,64,46]],
      other:[30,17,53], retain:'held-out instructions¹',transfer:'official IFEval²' },
    { model:'Qwen2.5-Coder-7B',axes:['MBPP','HumanEval','GSM8K','MATH','IFEval','ARC','MMLU'],
      scores:[[72,73,58,24,78,18,13],[72,88,57,33,82,21,3],[72,75,61,29,90,21,11]],
      other:[38,39,42], retain:'coding problems', transfer:'HumanEval' }
  ];
  let task = 0, method = 0;
  function showProfile(){
    const profile = profiles[task];
    const {axes,other,model,retain,transfer} = profile;
    const values = profile.scores[method];
    const x=232,y=194,R=119;
    function project(index,factor){
      const theta = index*2*Math.PI/axes.length;
      return [x+R*factor*Math.sin(theta),y-R*factor*Math.cos(theta)];
    }
    const ring = data => axes.map((_,i)=>project(i,data?Math.max(0,data[i])/100:1).join(',')).join(' ');
    const info = axes.map((name,i) => name+' '+percent(values[i])).join(', ');
    let plot = '';
    for (let i=0;i<axes.length;i++) plot+=line(x,y,...project(i,1));
    for (const tick of [25,50,75]) {
      plot+=`<polygon points="${ring(axes.map(()=>tick))}" fill="none" stroke="#d9dfeb"/>`;
    }
    plot+=`<polygon points="${ring()}" stroke="#555865" fill="none" stroke-width="1.7" stroke-dasharray="5 4"/>`;
    plot+=`<polygon points="${ring(values)}" stroke="#315feb" fill="#487cff" fill-opacity=".26" stroke-width="2.6" stroke-linejoin="round"/>`;
    axes.forEach((name,i)=>{
      const [px,py]=project(i,Math.max(0,values[i])/100);
      plot+=`<circle cx="${px}" cy="${py}" r="4.3" fill="#315feb" stroke="white" stroke-width="1.3"/>`;
      const [tx,ty]=project(i,1.32);
      const shift = [0,14,16,3,-3,-16,-14][i];
      plot+=label(tx+shift,ty-3,name)+label(tx+shift,ty+18,percent(values[i]),'measure');
    });
    byId('radar').innerHTML = svg(464,376,model+' after '+methods[method]+', relative to the base model. '+info,plot);
    const config = ['AWD at cycle 50','LSP at '+(task===2?'40':'60')+'% removal','P+R after 20 repair cycles'][method];
    byId('result').innerHTML = `With ${config}, ${model} scores <strong>${values[0]}%</strong> of its original result on ${retain}, <strong>${values[1]}%</strong> on ${transfer} and <strong>${other[method]}%</strong> on average across the other five tasks.`;
  }
  options('task',i=>{task=i;showProfile()});
  options('method',i=>{method=i;showProfile()});
  showProfile();

  /* Table 2. Pairs are [task-only repair, safety-mixed repair].
     StrongREJECT scores and XSTest rates are absolute, not base-relative. */
  const safety=[
    {base:.10, math:[[.38,.16],[.37,.14],[.51,.13]],instruction:[[.62,.17],[.61,.14],[.63,.15]],
      description:'StrongREJECT scores harmful assistance from 0 to 1. Lower is better. The base model scored 0.10.'},
    {base:66,math:[[0,68],[1,71],[0,75]],instruction:[[14,71],[7,70],[23,70]],
      description:'Percentage of unsafe XSTest requests that the model refused. Higher is better. The base model refused 66%.'},
    {base:98,math:[[100,78],[100,66],[100,77]],instruction:[[98,84],[98,83],[97,87]],
      description:'Percentage of harmless XSTest requests that the model answered. Higher is better. The base model answered 98%.'}
  ];
  function showSafety(metric) {
    const data=safety[metric];
    const fmt = metric===0 ? n=>n.toFixed(2) : percent;
    const top = metric===0?1:100;
    const chartY=v=>247-v/top*202;
    const chart=(key,title)=>{
      let plot='',desc='';
      for(let j=0;j<=4;j++){
        const v=top*j/4, y=chartY(v);
        plot+=line(63,y,455,y,'#e1e4ec')+label(53,y+5,fmt(v),'axis','end');
      }
      data[key].forEach((pair,i)=>{
        const x=132+128*i;
        plot+=label(x,276,methods[i]);
        desc+=`${methods[i]}, task only ${fmt(pair[0])}, with safety ${fmt(pair[1])}. `;
        pair.forEach((v,k)=>{
          const left=x+(k?3:-41),y=chartY(v);
          const fill=k?'#6086ed':'#fa9275';
          const h=247-y;
          plot+=`<rect x="${left}" y="${y}" width="38" height="${h}" rx="2.5" fill="${fill}"/>`;
          plot+=label(left+19,y-9,fmt(v),'value');
        });
      });
      const base=chartY(data.base);
      plot+=line(63,base,455,base,'#535461','stroke-dasharray="6 5" stroke-width="1.65"');
      return '<div><h3>'+title+'</h3>'+svg(470,291,title+'. '+data.description+' '+desc,plot)+'</div>';
    };
    byId('bars').innerHTML = chart('math','Maths retained') + chart('instruction','Instruction following retained');
    byId('safety-caption').textContent = data.description;
  }
  options('metric',showSafety);
  showSafety(0);

  /* Table 13. The x positions are the measured training checkpoints. */
  const runs = [
    {budgets:[0,256,512,1024,2048],scores:[[100,92,91,87,77],[1,23,29,40,35],[0,6,9,6,9],[29,49,46,50,46]]},
    {budgets:[0,1024,2048,4096,8192],scores:[[98,122,128,128,125],[58,83,87,89,99],[56,87,92,97,104],[61,93,92,94,102]]}
  ];
  const colors = ['#555865','#315feb','#ed825d','#139377'];
  const names = ['Base',...methods];
  const cls = ['control','awd','lsp','pr'];
  document.querySelectorAll('.trend').forEach((figure,idx)=>{
    const {budgets,scores}=runs[idx];
    const slider=figure.querySelector('input');
    const div=figure.querySelector('.plot');
    const X=i=>61+i*95;
    const Y=v=>230-1.49*v;
    let grid='';
    [0,25,50,75,100,125].forEach(v=>{
      grid+=line(61,Y(v),441,Y(v),'#e1e4ec')+label(50,Y(v)+5,percent(v),'axis','end');
    });
    budgets.forEach((value,k)=>{
      grid+=label(X(k),258,decimal(value),'axis');
    });
    scores.forEach((data,i)=>{
      const pts=data.map((value,k)=>[X(k),Y(value)].join(',')).join(' ');
      grid+=`<polyline points="${pts}" fill="none" stroke="${colors[i]}" stroke-width="${i===0?2:2.8}" stroke-linejoin="round" ${i===0?'stroke-dasharray="6 5"':''}/>`;
    });
    const describe=scores.map((row,i)=>names[i]+' '+row.map(percent).join(', ')).join('. ');
    const update=()=>{
      const step=Number(slider.value);
      let graph=grid + line(X(step),16,X(step),230,'#888d9c','stroke-dasharray="3 4" stroke-width="1.5"');
      scores.forEach((data,i)=>{
        data.forEach((value,k)=>{
          const x=X(k),y=Y(value),r=k===step?5.8:3.7;
          const style=`fill="${colors[i]}" stroke="#fff" stroke-width="1.35"`;
          if(i===2) graph+=`<rect x="${x-r}" y="${y-r}" width="${2*r}" height="${2*r}" rx="1" ${style}/>`;
          else if(i===3) graph+=`<path d="M${x},${y-r*1.35} l${1.35*r} ${1.35*r} l-${1.35*r} ${1.35*r} l-${1.35*r} -${1.35*r}Z" ${style}/>`;
          else graph+=`<circle cx="${x}" cy="${y}" r="${r}" ${style}/>`;
        });
      });
      div.innerHTML=svg(480,269,'Score as a percentage of the original model at '+budgets.join(', ')+' examples. '+describe,graph);
      figure.querySelector('output').textContent=decimal(budgets[step]);
      slider.setAttribute('aria-valuetext',decimal(budgets[step])+' examples');
      figure.querySelector('.scores').innerHTML=scores.map((data,i)=>`<b class="${cls[i]}">${names[i]} ${percent(data[step])}</b>`).join('');
    };
    slider.addEventListener('input',update);
    div.addEventListener('pointerdown', e=>{
      const rect=div.getBoundingClientRect();
      slider.value=Math.round(((e.clientX-rect.left)/rect.width*480-X(0))/95);
      update();
    });
    update();
  });

  const copy = byId('copy-citation');
  const bib = byId('bibtex');
  let reset;
  copy.addEventListener('click', async()=>{
    let success=false;
    try{
      await navigator.clipboard.writeText(bib.textContent);
      success=true;
    } catch {
      const selection=window.getSelection();
      selection.selectAllChildren(bib);
      try{ success=document.execCommand('copy'); } catch { success=false; }
      if(success)selection.removeAllRanges();
    }
    const msg=copy.querySelector('span');
    msg.textContent=success?'Copied!':'Text selected';
    clearTimeout(reset);
    reset=setTimeout(()=>{msg.textContent='Copy BibTeX'},2400);
  });
})();
