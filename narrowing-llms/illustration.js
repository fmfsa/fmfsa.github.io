/* Three conceptual representations of the same model. Each dot is drawn
   in 3D and depth-sorted before projection. The seed fixes the illustration. */
(() => {
  const {sin,cos,sqrt,PI,exp,abs,pow} = Math;
  const tau = PI * 2;
  let seed = 1263;
  function rand() {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const gaussian = () => sqrt(-2*Math.log(rand()+1e-8))*cos(tau*rand());
  const clamp = (x,limit=1) => Math.min(limit, Math.max(0,x));
  const mix = (a,b,f) => a+(b-a)*f;
  const palette = [[42,84,216],[21,147,244],[6,190,185],[43,180,120],[248,189,42],[252,118,41],[245,70,95],[155,83,225],[82,79,240]];
  const blues = [[22,52,174],[19,82,233],[45,128,255],[67,164,255],[39,103,251],[21,77,220],[46,62,204]];
  function colorAt(stops,v){
    let t = clamp(v)*(stops.length-1.00001);
    let i = Math.floor(t);
    return stops[i].map((c,k)=>mix(c,stops[i+1][k],t-i));
  }
  function draw(canvas,stage) {
    const ctx = canvas.getContext("2d");
    ctx.setTransform(3,0,0,3,420,390);
    const broken = stage===1;
    const specialised = stage===2;
    const points=[];
    const r = specialised?102:109;
    const count = broken?2600:specialised?12600:15300;
    for(let i=0;i<count;i++){
      const lat=(i+.5)*2/count-1;
      const len=sqrt(1-lat*lat);
      const phi=i*2.39996323;
      let x=len*cos(phi),y=lat,z=len*sin(phi);
      let a=.53+.98*z+.28*sin(3*y+z*2);
      [x,y]=[x*cos(a)-y*sin(a), x*sin(a)+y*cos(a)];
      const detail=sin(5*x+3*y+2*z)*.12+sin(7*y-2*x+2*z)*.03;
      let f = .48 + .39*y + .12*x+.18*sin(3.2*x+1.6*y+z)+.14*sin(z*5.2-y*2.3)+detail + gaussian()*.039;
      if(specialised) f = .37+.46*y+.17*x+.12*sin(5*x+y*4+z*4)+.11*sin(z*8-y*2)+gaussian()*.056;
      let col=colorAt(specialised?blues:palette,f);
      const front=(z+1)/2;
      const light= .85 * Math.max(0, -.49*x-.68*y+.56*z);
      let tint=light*.36+.09*gaussian()-.27*(1-light);
      let opacity=clamp(.65+.37*front+rand()*.16);
      let size=(.68+rand()*.94)*(.47+front*.68);
      let scatter=rand()<.035 ? 7*rand()+2 : rand()*.86;
      let radius=r+gaussian()*scatter;
      let px=x*radius, py=y*radius;
      if(broken){
        const scale=.33+rand()*.70;
        px=x*scale*109+gaussian()*15;
        py=y*scale*107+gaussian()*15;
        const dist=sqrt(px*px+py*py);
        if(dist>134||abs(py)>126)continue;
        tint=.03+rand()*.22;
        opacity=(.55+rand()*.45)*clamp((141-dist)/53);
        size=.54+pow(rand(),1.7)*1.69;
        col=col.map(c=>mix(c,124,rand()*.15));
      }else if (scatter>1) opacity*=.6;
      col=col.map(c=>Math.round(clamp(tint<0? c*(1+tint):mix(c,255,tint),255)));
      points.push([px,py,z,size,'rgba('+col.join(',')+','+opacity+')']);
    }
    points.sort((p,q)=>p[2]-q[2]);
    for (const [px,py,z,size,fill] of points){
      ctx.fillStyle=fill;
      ctx.beginPath();
      ctx.arc(px,py,size,0,tau);
      ctx.fill();
    }
  }
  document.querySelectorAll(".model canvas").forEach((c,i)=>draw(c, c.dataset.stage!==undefined ? +c.dataset.stage : i));
})();
