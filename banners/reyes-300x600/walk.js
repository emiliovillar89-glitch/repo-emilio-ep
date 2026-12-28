/* Articulated two-beat dromedary walk: same-side pairs, offset by half a cycle.
   The stance feet move back relative to the animal at the exact travel speed,
   so they stay planted in world coordinates until lifted for the next step. */
(function () {
  const WIDTH = 172, VIEW = 330, START = -174, END = 302;
  const PASS = 13.2, PASSES = 2, CYCLE = .88, STANCE = .62;
  const SPEED = (END - START) / PASS;
  const stride = SPEED / (WIDTH / VIEW) * CYCLE * STANCE;
  const wrap = v => ((v % 1) + 1) % 1;
  const f = v => Number(v.toFixed(2));
  function position(phase, x) {
    const p = wrap(phase);
    if (p < STANCE) {
      return {x: x + stride * (.5 - p / STANCE), y: 101.7, planted: true};
    }
    const u = (p - STANCE) / (1 - STANCE);
    const ease = u*u*(3-2*u);
    return {x: x + stride * (ease-.5), y: 101.7 - 12.0*Math.sin(Math.PI*u), planted: false};
  }
  function legPath(hx,hy,fx,fy,bend) {
    // Two articulated segments with a knee/hock solved from the actual foot target.
    const dx=fx-hx,dy=fy-hy,dist=Math.hypot(dx,dy);
    const a=21.5,b=22.5;
    const d=Math.min(dist,a+b-.2);
    const ux=dx/dist,uy=dy/dist;
    const between=(a*a-b*b+d*d)/(2*d);
    const off=Math.sqrt(Math.max(0,a*a-between*between));
    const kx=hx+ux*between+bend*uy*off;
    const ky=hy+uy*between-bend*ux*off;
    const n=(x1,y1,x2,y2) => {const len=Math.hypot(x2-x1,y2-y1);return [-(y2-y1)/len,(x2-x1)/len];};
    const n1=n(hx,hy,kx,ky),n2=n(kx,ky,fx,fy);
    const av=[n1[0]+n2[0],n1[1]+n2[1]],m=Math.hypot(...av);
    const nk=[av[0]/m,av[1]/m];
    const q=(x,y,nn,w)=>[f(x+nn[0]*w),f(y+nn[1]*w)].join(' ');
    const h1=q(hx,hy,n1,4.3),h2=q(hx,hy,n1,-4.3);
    const k1=q(kx,ky,nk,2.35),k2=q(kx,ky,nk,-2.35);
    const a1=q(fx,fy,n2,1.7),a2=q(fx,fy,n2,-1.7);
    return `M${h1} Q${f(hx+2)} ${f(hy+10)} ${k1} L${a1} L${f(fx+3.4)} ${f(fy+1.5)} L${f(fx+4.1)} ${f(fy+3.0)} L${f(fx-2.5)} ${f(fy+3.0)} L${a2} L${k2} Q${f(hx-2)} ${f(hy+8)} ${h2}Z`;
  }
  function pose(seconds, animal) {
    const phase = seconds/CYCLE + animal*.185;
    const bob = -1.35*Math.cos(phase*Math.PI*4);
    const sway = 2.2*Math.sin(phase*Math.PI*2);
    const legs = [
      {x:31,y:68,foot:31,bend:1,offset:.50},
      {x:71,y:65,foot:71,bend:-1,offset:.56},
      {x:26,y:68,foot:26,bend:1,offset:0},
      {x:66,y:65,foot:66,bend:-1,offset:.06}
    ].map(l=>{
      const foot = position(phase+l.offset,l.foot);
      return {d:legPath(l.x,l.y+bob,foot.x,foot.y,l.bend), ...foot};
    });
    return {legs,body:`translate(0 ${f(bob)})`,rider:`rotate(${f(sway)} 45 48)`,tail:`rotate(${f(sway*1.75)} 20 57)`};
  }
  if(typeof module!=='undefined' && module.exports) { module.exports={pose,position,SPEED,CYCLE,STANCE,PASS,stride}; return; }
  const procession=document.querySelector('.caravan');
  if(!procession)return;
  const animals=[...procession.querySelectorAll('[data-camel]')].map(g=>({
    legs:[...g.querySelectorAll('[data-leg]')],
    body:g.querySelector('[data-body]'),
    rider:g.querySelector('[data-rider]'),
    tail:g.querySelector('[data-tail]')
  }));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function draw(t) {
    animals.forEach((g,i)=>{
      const p=pose(t,i);
      g.legs.forEach((l,j)=>l.setAttribute('d',p.legs[j].d));
      g.body.setAttribute('transform',p.body);
      g.rider.setAttribute('transform',p.rider);
      g.tail.setAttribute('transform',p.tail);
    });
  }
  let elapsed=0,last=null,frame=null;
  function stop(){if(frame!==null)cancelAnimationFrame(frame);frame=null;}
  function staticPose(){stop();draw(.18);procession.style.transform='translateX(64px)';procession.style.opacity='1';}
  function tick(now) {
    if(reduced.matches){staticPose();return;}
    if(document.hidden){last=null;frame=null;return;}
    if(last!==null)elapsed+=Math.min((now-last)/1000,.08);
    last=now;
    if(elapsed>=PASS*PASSES){procession.style.opacity='0';frame=null;return;}
    const sec=elapsed%PASS;
    const x=START+SPEED*sec;
    procession.style.transform=`translateX(${x.toFixed(2)}px)`;
    procession.style.opacity='1';
    draw(elapsed);
    frame=requestAnimationFrame(tick);
  }
  function resume(){if(reduced.matches){staticPose();return;}if(frame===null&&elapsed<PASS*PASSES&&!document.hidden){last=null;frame=requestAnimationFrame(tick);}}
  document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();last=null;}else resume();});
  if(reduced.addEventListener)reduced.addEventListener('change',()=>reduced.matches?staticPose():resume());
  draw(0);
  resume();
})();
