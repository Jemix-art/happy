// El cielo recorre la carta completa. El primer plano nace en su última sección.
window.montarNieve = (seccion, reducir) => {
  const pagina = seccion.parentElement;
  const volver = pagina.querySelector('.volver');
  if (seccion.contains(volver)) seccion.before(volver);
  const suelo = document.createElement('canvas');
  suelo.tabIndex = 0;
  suelo.setAttribute('aria-label','Tres niños construyendo un muñeco de nieve');
  suelo.setAttribute('aria-keyshortcuts','Enter Space ArrowLeft ArrowRight');
  seccion.replaceChildren(suelo);
  pagina.append(seccion);

  const cielo = document.createElement('canvas'), impacto = document.createElement('canvas');
  for (const c of [cielo,impacto]) c.setAttribute('aria-hidden','true');
  cielo.className='nevada';
  impacto.className='bolazo';
  impacto.hidden=true;
  document.body.append(cielo,impacto);
  const ctx=cielo.getContext('2d'), fx=impacto.getContext('2d');
  const azar=(a,b)=>a+Math.random()*(b-a);
  let w,h,particulas=[],t=0,antes=0,raf=0,anterior=0,pendiente=true,tiro=null;
  const copo=()=>({x:Math.random()*w,y:Math.random()*h,r:azar(.65,2.65),fase:azar(0,6.28)});
  function medir(){
    w=document.documentElement.clientWidth; h=innerHeight;
    const d=Math.min(1.5,devicePixelRatio||1);
    for(const c of [cielo,impacto]){
      c.width=w*d;c.height=h*d;c.getContext('2d').setTransform(d,0,0,d,0,0);
    }
    particulas=Array.from({length:Math.min(260,Math.max(70,Math.round(w*h/5600)))},copo);
    pendiente=true;
  }
  medir();
  let brisa=null;
  function viento(e){
    if(!reducir.matches)brisa={x:e.clientX,y:e.clientY,inicio:t};
  }
  addEventListener('pointermove',viento,{passive:true});
  function nevar(dt){
    const dy=scrollY-anterior; anterior=scrollY;
    if(pendiente){
      const fraccion=Math.max(0,Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-h)));
      document.body.style.setProperty('--bajada',(fraccion*100).toFixed(3)+'%');
      pendiente=false;
    }
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle='#fffdf6';
    for(const c of particulas) {
      c.y=(c.y+dt*(14+c.r*19)-dy*(.08+c.r*.11))%(h+10);
      if(c.y<0)c.y+=h+10;
      c.x=(w+c.x+Math.sin(t*.72+c.fase)*dt*(9+c.r*3))%w;
      if(brisa && dt && t-brisa.inicio<.7){
        const dx=c.x-brisa.x,dy=c.y-brisa.y,d=Math.hypot(dx,dy);
        if(d<112){
          const impulso=(1-d/112)*(1-(t-brisa.inicio)/.7)*dt*135/(d+1);
          c.x+=dx*impulso;c.y+=dy*impulso;
        }
      }
      ctx.globalAlpha=.26+.21*c.r;
      ctx.beginPath();ctx.arc(c.x,c.y-5,c.r,0,Math.PI*2);ctx.fill();
    }
    ctx.globalAlpha=1;
  }
  const bola=window.nieveSuave;
  const gotas=Array.from({length:42},(_,i)=>({u:i/41,vel:azar(.7,1.45),r:azar(5,22)}));
  function lanzar(x,y){
    const rect=suelo.getBoundingClientRect();
    tiro={x:(rect.x+x)/w,y:(rect.y+y)/h,edad:0};
    impacto.hidden=false;
  }
  function salpicar(dt){
    if(!tiro)return;
    tiro.edad+=dt;
    const a=tiro.edad, D=Math.hypot(w,h);
    fx.clearRect(0,0,w,h);
    if(a<.68){
      const p=a/.68, x=w*(tiro.x+(.5-tiro.x)*p), y=h*(tiro.y+(.48-tiro.y)*p)-Math.sin(Math.PI*p)*h*.19;
      const r=20+42*p+D*.68*p**6;
      for(let j=0;j<62;j++){
        const ang=j*2.4,rr=r*(.86+(j%11)*.05);
        fx.fillStyle='#edf7ffc9';fx.beginPath();fx.arc(x+Math.cos(ang)*rr,y+Math.sin(ang)*rr,1+r*.016,0,7);fx.fill();
      }
      fx.save();fx.translate(x,y);fx.rotate(p*.25);
      if(bola.width)fx.drawImage(bola,-r,-r,2*r,2*r);
      fx.restore();return;
    }
    const p=Math.max(0,(a-.84)/2.05);
    if(p>=1.1 || reducir.matches){impacto.hidden=true;tiro=null;return}
    const g=fx.createLinearGradient(0,0,w*.36,h);
    g.addColorStop(0,'#e5effa');g.addColorStop(.52,'#fffcf3');g.addColorStop(1,'#c4d5e8');
    fx.save();
    fx.globalAlpha=Math.min(1,(1.1-p)*4);
    fx.fillStyle=g;fx.shadowColor='#5e7a9b88';fx.shadowBlur=14;
    // El borde superior se rompe en lenguas que se deslizan a distintas velocidades.
    fx.beginPath();fx.moveTo(-10,h+20);
    for(let i=0;i<=180;i++){
      const u=i/180;
      const altura=h*(p*p*1.65-.045+Math.min(.19,p*.8)*(.35*Math.sin(17*u)+.28*Math.sin(37*u)+.32*Math.sin(87*u)+.24*Math.cos(132*u)));
      fx.lineTo(u*(w+20)-10,altura);
    }
    fx.lineTo(w+10,h+20);fx.closePath();fx.fill();
    fx.shadowBlur=0;
    if(bola.width){
      fx.save();fx.clip();fx.globalAlpha*=.64;
      fx.drawImage(bola,w*.5-D,h*.5-D,D*2,D*2);fx.restore();
    }
    for(const gota of gotas){
      const y=h*((p*gota.vel)**2-.045);
      const x=gota.u*w,r=gota.r*.48;
      fx.beginPath();fx.moveTo(x,y-r*(1+8*p));
      fx.bezierCurveTo(x+r*.4,y-r,x+r*1.8,y+r,x,y+r*1.4);
      fx.bezierCurveTo(x-r*1.7,y+r,x-r*.35,y-r,x,y-r*(1+8*p));fx.fill();
    }
    fx.restore();
  }
  const escena=window.juegoNieve(seccion,reducir,lanzar);
  function ciclo(ms){
    raf=0;
    if(document.hidden)return;
    if(ms-antes<26 && !tiro){pedir();return}
    const dt=Math.min(.18,(ms-antes)/1000);antes=ms;
    if(!reducir.matches)t+=dt;
    else if(tiro){tiro=null;impacto.hidden=true}
    nevar(reducir.matches?0:dt);
    if(seccion.classList.contains('visible'))escena.pintar(dt);
    salpicar(dt);
    if(!reducir.matches || tiro || escena.activa())pedir();
  }
  function pedir(){if(!raf && !document.hidden)raf=requestAnimationFrame(ciclo)}
  function desplazar(){pendiente=true;pedir()}
  function adaptar(){medir();pedir()}
  const observador=new MutationObserver(pedir);
  observador.observe(seccion,{attributes:true,attributeFilter:['class']});
  addEventListener('resize',adaptar);addEventListener('scroll',desplazar,{passive:true});
  document.addEventListener('visibilitychange',pedir);
  reducir.addEventListener('change',pedir);
  seccion.addEventListener('redibujar',pedir);
  pedir();
  return ()=>{
    cancelAnimationFrame(raf);observador.disconnect();escena.cerrar();
    removeEventListener('pointermove',viento);
    removeEventListener('resize',adaptar); removeEventListener('scroll',desplazar);
    document.removeEventListener('visibilitychange',pedir);
    reducir.removeEventListener('change',pedir);
    seccion.removeEventListener('redibujar',pedir);
    document.body.style.removeProperty('--bajada');
    cielo.remove();impacto.remove();
  };
};
