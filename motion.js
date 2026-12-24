(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const stage = document.querySelector('.hero-visual');
  const canvas = document.querySelector('#architecture-scene');
  const toggle = document.querySelector('#motion-toggle');
  const ctx = canvas?.getContext('2d', { alpha:true });
  let paused = reduced.matches, inView = true, frame = 0, last = 0, elapsed = 0;
  let w = 0, h = 0, pixelRatio = 1;
  const pointer = { x:0,y:0,tx:0,ty:0 };
  const clamp=(x,a,b)=>Math.max(a, Math.min(b,x));
  const rot = (v,rx,ry,rz) => { 
    let [x,y,z]=v, c=Math.cos(rx),s=Math.sin(rx); [y,z]=[y*c-z*s,y*s+z*c];
    c=Math.cos(ry);s=Math.sin(ry);[x,z]=[x*c+z*s,-x*s+z*c];
    c=Math.cos(rz);s=Math.sin(rz);[x,y]=[x*c-y*s,x*s+y*c];return [x,y,z];
  };
  const vecSub=(a,b)=>a.map((n,i)=>n-b[i]);
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const normalize=a=>{const len=Math.hypot(...a)||1;return a.map(v=>v/len);};
  const dot=(a,b)=>a.reduce((sum,x,i)=>sum+x*b[i],0);
  const faces = [[0,1,2,3],[5,4,7,6],[4,0,3,7],[1,5,6,2],[4,5,1,0],[3,2,6,7]];
  const light=normalize([-0.5,-0.8,-0.85]);
  function boxFaces(cx,cy,cz,bw,bh,bd,angle,accent,mesh){
    let points=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(([x,y,z])=>rot([x*bw/2+cx,y*bh/2+cy,z*bd/2+cz], ...angle));
    faces.forEach((indices,side)=>{
      const v=indices.map(i=>points[i]); const normal=normalize(cross(vecSub(v[2],v[0]),vecSub(v[1],v[0])));
      const center=v.reduce((a,b)=>a.map((x,i)=>x+b[i]/4),[0,0,0]);
      if(dot(normal,normalize([-center[0],-center[1],-8-center[2]])) <= 0) return;
      const shade=clamp(0.22+Math.max(0,dot(normal,light))*.74,0,1);
      mesh.push({v,depth:center[2],shade,accent:accent && side===0,side});
    });
  }
  function portal(size,thickness,depth,z,rotation,accent,mesh){
    const a=size/2-thickness/2;
    boxFaces(0,-a,z,size,thickness,depth,rotation,accent,mesh);
    boxFaces(0,a,z,size,thickness,depth,rotation,false,mesh);
    boxFaces(-a,0,z,thickness,size-2*thickness,depth,rotation,false,mesh);
    boxFaces(a,0,z,thickness,size-2*thickness,depth,rotation,accent,mesh);
  }
  function draw(time) {
    if(!ctx || !w || !h) return;
    ctx.clearRect(0,0,w,h);
    const cx=w*.51, cy=h*.465, size=Math.min(w,h)*.178;
    const t=time/1000; pointer.x+=(pointer.tx-pointer.x)*.06; pointer.y+=(pointer.ty-pointer.y)*.06;
    const ry=-.36+Math.sin(t*.32)*.24+pointer.x*.20, rx=.18+Math.sin(t*.24)*.08+pointer.y*.11, rz=-.12+Math.sin(t*.21)*.04;
    const ambient=ctx.createRadialGradient(cx,cy,0,cx,cy,Math.max(w,h)*.64);
    ambient.addColorStop(0,'rgba(82,184,155,.19)');ambient.addColorStop(.56,'rgba(19,56,49,.18)');ambient.addColorStop(1,'rgba(8,18,17,0)');ctx.fillStyle=ambient;ctx.fillRect(0,0,w,h);
    // A subtle projected floor and architectural guide marks.
    ctx.save();ctx.translate(cx,h*.78);ctx.scale(1,.22);
    const shadow=ctx.createRadialGradient(0,0,0,0,0,size*2.9);shadow.addColorStop(0,'rgba(0,0,0,.62)');shadow.addColorStop(.7,'rgba(0,0,0,.26)');shadow.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=shadow;ctx.fillRect(-size*3,-size*3,size*6,size*6);ctx.restore();
    const mesh=[];
    portal(3.5,.33,.36,.65,[rx,ry,rz],false,mesh);
    portal(2.76,.27,.34,-.07,[rx+.055,ry+.075,rz+.055],true,mesh);
    portal(1.95,.22,.31,-.72,[rx-.035,ry-.115,rz+.115],true,mesh);
    const project=([x,y,z])=>{const f=8/(8+z);return [cx+x*size*f,cy+y*size*f+Math.sin(t*.58)*3];};
    mesh.sort((a,b)=>b.depth-a.depth);
    mesh.forEach(face=>{
      const points=face.v.map(project);
      const center=points.reduce((a,b)=>[a[0]+b[0]/4,a[1]+b[1]/4],[0,0]);
      const c=face.shade;
      const grad=ctx.createLinearGradient(points[0][0],points[0][1],points[2][0]+.001,points[2][1]+.001);
      const rgb=(amount)=>`rgb(${Math.round(26+amount*121)},${Math.round(41+amount*142)},${Math.round(40+amount*135)})`;
      grad.addColorStop(0,rgb(clamp(c*.69,0,1)));grad.addColorStop(.38,rgb(clamp(c*1.1,0,1)));grad.addColorStop(.76,rgb(clamp(c*.86,0,1)));grad.addColorStop(1,rgb(clamp(c*.58,0,1)));
      ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=grad;ctx.fill();
      ctx.lineWidth=face.accent?1.35:.65;ctx.strokeStyle=face.accent?'rgba(151,255,219,.88)':`rgba(167,215,201,${.12+c*.30})`;
      if(face.accent){ctx.shadowBlur=7;ctx.shadowColor='#7cffe2';}ctx.stroke();ctx.shadowBlur=0;
      if(face.accent){
        ctx.beginPath();ctx.moveTo(...points[0]);ctx.lineTo(...points[1]);ctx.strokeStyle='#b5fff0';ctx.lineWidth=1.45;ctx.stroke();
      }
    });
    // Quiet, time-based particles in three-dimensional space.
    for(let i=0;i<13;i++){
      const a=t*.10+i*2.39996, r=2.15+(i%3)*.22, z=Math.sin(a)*r;
      const q=project([Math.cos(a)*r,Math.sin(i*2.4+t*.15)*1.8,z]);
      ctx.globalAlpha=.13+(Math.sin(i+t*.7)+1)*.18;ctx.fillStyle='#9ff7dd';ctx.beginPath();ctx.arc(q[0],q[1],i%4===0?1.7:1,0,Math.PI*2);ctx.fill();
    }ctx.globalAlpha=1;
  }
  function resize(){
    if(!ctx)return;const r=canvas.getBoundingClientRect();w=Math.max(1,r.width);h=Math.max(1,r.height);pixelRatio=Math.min(devicePixelRatio||1,1.6);
    canvas.width=Math.round(w*pixelRatio);canvas.height=Math.round(h*pixelRatio);ctx.setTransform(pixelRatio,0,0,pixelRatio,0,0);draw(elapsed);
  }
  function loop(ts){frame=0;if(paused||!inView||document.hidden)return;
    if(ts-last>=32){elapsed+=Math.min(ts-last,64);last=ts;draw(elapsed);}
    frame=requestAnimationFrame(loop);
  }
  function sync(){if(frame){cancelAnimationFrame(frame);frame=0;}if(!paused&&inView&&!document.hidden&&ctx){last=performance.now();frame=requestAnimationFrame(loop);}else if(ctx)draw(elapsed);}
  function setPause(value){paused=value;document.body.classList.toggle('motion-paused',paused);toggle?.setAttribute('aria-pressed',String(paused));toggle?.setAttribute('aria-label',paused?'Resume 3D animation':'Pause 3D animation');const label=toggle?.querySelector('.motion-label');if(label)label.textContent=paused?'Resume motion':'Pause motion';sync();}
  if(ctx&&stage&&canvas){
    if(!reduced.matches){resize();stage.classList.add('scene-ready');toggle.hidden=false;setPause(false);}
    else{stage.classList.remove('scene-ready');setPause(true);}
    new ResizeObserver(resize).observe(stage);
    if('IntersectionObserver' in window){new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;sync();},{threshold:.05}).observe(stage);}
    stage.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||paused)return;const r=stage.getBoundingClientRect();pointer.tx=(e.clientX-r.left)/r.width-.5;pointer.ty=(e.clientY-r.top)/r.height-.5;},{passive:true});
    stage.addEventListener('pointerleave',()=>{pointer.tx=0;pointer.ty=0;});
    toggle.addEventListener('click',()=>setPause(!paused));
    document.addEventListener('visibilitychange',sync);
    reduced.addEventListener?.('change',()=>{if(reduced.matches){stage.classList.remove('scene-ready');toggle.hidden=true;setPause(true);}else{stage.classList.add('scene-ready');toggle.hidden=false;resize();setPause(false);}});
  }
  const progress=document.querySelector('.reading-progress');let scrollPending=false;
  const updateScroll=()=>{scrollPending=false;const max=document.documentElement.scrollHeight-innerHeight;progress.style.transform=`scaleX(${max>0?clamp(scrollY/max,0,1):0})`;};
  addEventListener('scroll',()=>{if(!scrollPending){scrollPending=true;requestAnimationFrame(updateScroll);}},{passive:true});updateScroll();
  if(!reduced.matches&&'IntersectionObserver' in window){
    const elements=[...document.querySelectorAll('.section-intro,.featured,.projects-heading,.project-card,.career-impact,.career-role,.credential-card,.expertise-grid,.about-left,.about-right,.connect-inner')];
    document.body.classList.add('motion-init');
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target);}}),{threshold:.07,rootMargin:'0px 0px 22px 0px'});
    elements.forEach(el=>{el.classList.add('reveal');observer.observe(el);});
  }
  if(matchMedia('(hover: hover) and (pointer: fine)').matches&&!reduced.matches){
    document.querySelectorAll('.project-card').forEach(card=>{
      card.addEventListener('pointermove',e=>{if(paused)return;const r=card.getBoundingClientRect(),x=clamp((e.clientX-r.left)/r.width,0,1),y=clamp((e.clientY-r.top)/r.height,0,1);card.style.setProperty('--mx',x*100+'%');card.style.setProperty('--my',y*100+'%');card.style.setProperty('--tilt-x',(0.5-y)*5+'deg');card.style.setProperty('--tilt-y',(x-.5)*5+'deg');},{passive:true});
      card.addEventListener('pointerleave',()=>{card.style.setProperty('--tilt-x','0deg');card.style.setProperty('--tilt-y','0deg');});
    });
  }
})();
