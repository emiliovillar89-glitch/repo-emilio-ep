/* Articulated two-beat dromedary walk: same-side pairs, offset by half a cycle.
   The stance feet move back relative to the animal at the exact travel speed,
   so they stay planted in world coordinates until lifted for the next step. */
(function () {
  const WIDTH = 172, VIEW = 330, START = -174, END = 302;
  const PASS = 22.5, PASSES = 1, CYCLE = .94, STANCE = .68;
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
    return {x: x + stride * (ease-.5), y: 101.7 - 4.6*Math.sin(Math.PI*u), planted: false};
  }
  function legPath(hx,hy,fx,fy,hind) {
    // A low, relaxed walk: tapered muscular upper legs; nearly straight
    // forelegs and a gentle S through the rear hock (no deep IK folding).
    const dx=fx-hx,dy=fy-hy;
    const lift=101.7-fy;
    const a={x:hx,y:hy};
    const b={x:hx+dx*.35+(hind?4.6:-1.15),y:hy+dy*.35};
    const c={x:hx+dx*.68+(hind?-2.4:-1.4)-lift*.24,y:hy+dy*.68};
    const d={x:fx,y:fy};
    const points=[a,b,c,d], widths=hind?[6.3,4.25,2.5,1.65]:[4.7,3.45,2.2,1.65];
    function edge(i,side){
      const pre=points[Math.max(0,i-1)],next=points[Math.min(3,i+1)];
      const ux=next.x-pre.x,uy=next.y-pre.y,len=Math.hypot(ux,uy);
      const w=widths[i]*side;
      return {x:points[i].x-uy/len*w,y:points[i].y+ux/len*w};
    }
    const L=points.map((_,i)=>edge(i,1)),R=points.map((_,i)=>edge(i,-1));
    const pt=p=>f(p.x)+' '+f(p.y);
    const mid=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
    // Rounded silhouette edges, no separate joints or thin line segments.
    return `M${pt(L[0])} Q${pt(L[1])} ${pt(mid(L[1],L[2]))} Q${pt(L[2])} ${pt(L[3])} L${f(fx-2.8)} ${f(fy+2.45)} Q${f(fx-1)} ${f(fy+3.15)} ${f(fx+4.3)} ${f(fy+3.15)} L${f(fx+4.5)} ${f(fy+1.15)} L${pt(R[3])} Q${pt(R[2])} ${pt(mid(R[2],R[1]))} Q${pt(R[1])} ${pt(R[0])}Z`;
  }
  function pose(seconds, animal) {
    const phase = seconds/CYCLE + animal*.185;
    const bob = -.75*Math.cos(phase*Math.PI*4);
    const sway = 1.35*Math.sin(phase*Math.PI*2);
    const legs = [
      {x:29,y:66,foot:26,hind:true,offset:.50},
      {x:68,y:65,foot:69,hind:false,offset:.65},
      {x:25,y:65,foot:24,hind:true,offset:0},
      {x:66,y:64,foot:66,hind:false,offset:.15}
    ].map(l=>{
      const foot = position(phase+l.offset,l.foot);
      return {d:legPath(l.x,l.y+bob,foot.x,foot.y,l.hind), ...foot};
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
