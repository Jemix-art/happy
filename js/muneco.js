// Superficie de nieve compactada, con luz fría reflejada y borde de polvo suelto.
window.nieveSuave=(()=>{
  const textura=document.createElement('canvas');
  textura.width=textura.height=600;
  const c=textura.getContext('2d');
  let semilla=363;
  function azar(){semilla=semilla*16807%2147483647;return semilla/2147483647}
  function gota(x,y,r,color){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,7);c.fill();
  }
  const base=c.createRadialGradient(226,165,15,276,220,362);
  base.addColorStop(0,'#fffef7');base.addColorStop(.48,'#f4faff');
  base.addColorStop(.73,'#dae9fb');base.addColorStop(.92,'#b5cfea');base.addColorStop(1,'#94b4da');
  gota(300,300,268,base);
  for(let i=0;i<1200;i++){
    const a=i*2.4,r=261+azar()*12+Math.sin(13*a)*3;
    gota(300+Math.cos(a)*r,300+Math.sin(a)*r,2+azar()*6,base);
  }
  c.globalCompositeOperation='source-atop';
  for(let i=0;i<320;i++){
    const x=azar()*600,y=azar()*600,r=7+azar()*55;
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,i%3?'#ffffff55':'#7eabdf20');g.addColorStop(1,'#ffffff00');gota(x,y,r,g);
  }
  for(let i=0;i<22000;i++){
    const x=azar()*600,y=azar()*600,r=.25+azar()**3*2.4;
    gota(x,y,r,i%3?'#ffffff84':'#668dba24');
    if(i%6===0)gota(x-1,y-2,r*.7,'#fffef5');
  }
  c.globalCompositeOperation='source-over';
  for(let i=0;i<390;i++){
    const a=i*2.4,r=272+azar()**2*23;
    gota(300+Math.cos(a)*r,300+Math.sin(a)*r,.6+azar()*2.5,'#f3fbffb0');
  }
  return textura;
})();
// Escena de invierno. El origen horizontal coincide con el muñeco.
window.juegoNieve=(zona,reducir,lanzar)=>{
  const lienzo=zona.querySelector('canvas'), c=lienzo.getContext('2d');
  const pi=Math.PI, {sin,cos}=Math, suelo=330;
  const recorta=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  const suave=v=>{v=recorta(v);return v*v*(3-2*v)};
  const mezcla=(a,b,f)=>a+(b-a)*f;
  const tramo=(a,b,v)=>suave((v-a)/(b-a));
  const punto=(x,y)=>({x,y});
  const interpolar=(a,b,f)=>punto(mezcla(a.x,b.x,f),mezcla(a.y,b.y,f));
  const pedir=()=>zona.dispatchEvent(new Event('redibujar'));
  const img={};
  let ancho,alto,escala,W,H,inicio,tiempo=0,modo='armar',edad=0,n=0,tumbadas=0;
  let entrega=null,mano=null,caidas=[],polvo=[],vivo=true,tiro=false,ayuda=0;
  const finales=[{x:0,y:280,r:54},{x:0,y:202,r:40},{x:0,y:144,r:30}];
  let obra=0,serie=0,origen=0,lado=-1,animo=0;
  const fila=[],turnos=[0,1,2],pasos=[.77,1.05,1.24];
  let meta=[],inicioPaso=0,grupo=[],actor=0;
  const congelado=()=>reducir.matches;
  const huellas=new Float32Array(161);
  const tiempoBola=3.95;
  const fondo=document.createElement('canvas');
  const pares=Object.entries({rama:'rama-brazo',nariz:'zanahoria',gorro:'gorro-ocre',gorro2:'gorro-rojo',bufanda2:'bufanda-ocre',bufanda:'bufanda-roja',estrella:'estrella'});
  for(const [k,nombre] of pares){
    const im=img[k]=new Image();im.onload=()=>{if(vivo)pedir()};im.src='assets/arte/'+nombre+'.webp';
  }
  function medir(){
    ancho=lienzo.clientWidth;alto=lienzo.clientHeight;
    if(!ancho||!alto)return;
    const d=Math.min(2,devicePixelRatio||1,2600/ancho);
    lienzo.width=Math.round(ancho*d);lienzo.height=Math.round(alto*d);
    escala=Math.min(ancho/602,alto/420,1.65); W=ancho/escala;H=alto/escala;
    inicio=H-420;
    c.setTransform(d*escala,0,0,d*escala,ancho*d/2,inicio*d*escala);
    fondo.width=lienzo.width;fondo.height=lienzo.height;
    paisaje(fondo.getContext('2d'));pedir();
  }
  function paisaje(final){
    // El bosque se pinta nítido en una hoja aparte y se desenfoca una sola vez.
    const hoja=document.createElement('canvas');
    hoja.width=fondo.width;hoja.height=fondo.height;
    let g=hoja.getContext('2d');
    g.setTransform(c.getTransform());
    let semilla=222;
    const rnd=()=>((semilla=semilla*16807%2147483647)/2147483647);
    function loma(y,color,a){
      g.beginPath();g.moveTo(-W/2,430);
      for(let x=-W/2;x<W/2+5;x+=3)g.lineTo(x,y+a*(cos(x*.009)+.3*sin(x*.026))+rnd()*1.3);
      g.lineTo(W/2+6,430);g.fillStyle=color;g.fill();
    }
    function pino(x,y,h,lejos){
      g.save();g.translate(x,y);g.scale(h/100,h/100);g.rotate((rnd()-.5)*.12);
      g.fillStyle='#493e3f';g.fillRect(-2,-30,4,34);
      for(let i=4;i>=0;i--){
        const b=9+4*i,v=-100+14*i;
        for(const lado of [-1,1]){
          g.save();g.scale(lado,1);
          g.fillStyle=lejos?'#637d98':lado===1?'#234453':'#37606a';
          g.beginPath();g.moveTo(-.5,v);g.quadraticCurveTo(b*.32,v+19,b,v+30);
          for(let j=6;j>=0;j--)g.lineTo(b*j/7,v+31-(j%2)*3+rnd()*3);
          g.closePath();g.fill();
          g.fillStyle=lejos?'#afc4d9':'#e6f0f7';
          g.beginPath();g.moveTo(-.5,v);g.quadraticCurveTo(b*.25,v+17,b*.86,v+26);
          g.quadraticCurveTo(b*.67,v+28,b*.51,v+23);g.quadraticCurveTo(b*.29,v+27,-.5,v+20);g.fill();
          g.restore();
        }
        if(!lejos){
          for(let j=0;j<3;j++){
            const fx=(rnd()-.5)*b*1.4;
            for(const [r,color] of [[3.6,'#ffad3526'],[2.2,'#ffad3560'],[1,'#ffe991']]){
              g.fillStyle=color;g.beginPath();g.arc(fx,v+27,r,0,7);g.fill();
            }
          }
        }
      }g.restore();
    }
    loma(257,'#798ca7',30);
    for(let x=-W/2;x<W/2;x+=14+rnd()*23)if(Math.abs(x)>180)pino(x,276,28+rnd()*66,true);
    loma(270,'#b0bfd2',22);
    for(const lado of [-1,1]){
      for(let x=280;x<W/2+60;x+=58+rnd()*80)pino(lado*x,295,98+rnd()*148,false);
    }
    g=final;
    g.save();g.setTransform(1,0,0,1,0,0);g.filter='blur(2px)';g.drawImage(hoja,0,0);g.restore();
    g.setTransform(c.getTransform());loma(296,'#dee5ec',19);
    const grad=g.createLinearGradient(0,300,0,420);
    grad.addColorStop(0,'#fff9eb');grad.addColorStop(.45,'#dce6f3');grad.addColorStop(1,'#aabed8');
    loma(312,grad,8);
    for(let i=0;i<W*2;i++){
      const x=(rnd()-.5)*W,y=328+rnd()*98;
      g.fillStyle=rnd()<.45?'#ffffff70':'#526c9320';g.fillRect(x,y,rnd()*4,.8);
    }
  }
  function imagen(k,x,y,w,a=0,lado=1){
    const im=img[k];if(!im.naturalWidth)return;
    const h=w*im.naturalHeight/im.naturalWidth;
    c.save();c.translate(x,y);c.rotate(a);c.scale(lado,1);c.drawImage(im,-w/2,-h/2,w,h);c.restore();
  }
  function ovalo(x,y,a,b,color){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,0,0,pi*2);c.fill();
  }
  function sombra(x,y,r){ovalo(x,y,r,r*.19,'#425b822d');ovalo(x,y,r*.68,r*.11,'#44598236')}
  function esfera(b){
    const tam=b.r*2.2;
    c.drawImage(window.nieveSuave,b.x-tam/2,b.y-tam/2,tam,tam);
    if(b.giro){
      c.save();c.translate(b.x,b.y);c.rotate(b.giro);
      for(let j=0;j<15;j++)ovalo(sin(j*13)*b.r*.74,cos(j*4)*b.r*.53,b.r*.026,b.r*.018,'#ffffffaa');
      c.restore();
    }
  }
  function muneco(x,piezas,id,aparece=1){
    if(!piezas)return;
    c.save();c.translate(x,0);
    sombra(0,328,64);
    if(piezas>=2)for(const s of [-1,1])imagen('rama',s*60,194,59,-s*(.3+.2*sin(id+s)),s);
    for(let j=0;j<piezas;j++)esfera(finales[j]);
    if(piezas>=2)for(let j=0;j<3;j++)ovalo(0,197+j*15,3.4,3.9,'#423446');
    if(piezas===3){
      c.globalAlpha=aparece;
      for(const s of [-1,1]){
        ovalo(10*s,140,3,3.8,'#31293b');ovalo(10*s+1,139,1,1,'white');
        ovalo(17*s,148,5.6,3.8,'#e7817470');
      }
      for(let j=-2;j<=2;j++)ovalo(j*5,157-j*j*1.29,1.4,1.5,'#342921');
      imagen('nariz',id%2?-11:11,147,26,0,id%2?-1:1);
      imagen(id%2?'bufanda2':'bufanda',2,174,72);
      if(id%3===2){
        c.fillStyle='#293844';c.fillRect(-18,83,36,35);c.fillStyle='#cb4654';c.fillRect(-18,108,36,8);ovalo(0,118,32,4,'#28313f');
      }else imagen(id%2?'gorro2':'gorro',0,109-28*(1-aparece),50,.08*(-1)**id);
    }
    c.restore();
  }
  function nube(x,y,cantidad,fuerza=1){
    if(congelado())return;
    for(let i=0;i<cantidad&&polvo.length<180;i++){
      const a=Math.random()*Math.PI,v=(40+Math.random()*220)*fuerza;
      polvo.push({x,y,vx:cos(a)*v,vy:-sin(a)*v,r:1+Math.random()*5,vida:1});
    }
  }
  const centro=(i,x=origen)=>({...finales[i],x});
  const espacio=()=>Math.min(460,W/2-55);
  const acotar=x=>recorta(x,-espacio(),espacio());
  function proximo(){
    if(!obra&&!serie)return 0;
    const huecos=[0,148,-148];
    if(fila.length>=huecos.length){
      const viejo=fila.shift();nube(viejo.x,275,32);
    }
    const libres=huecos.filter(x=>!fila.some(m=>m.x===x));
    const signo=(serie+obra)%2?1:-1;
    return libres.find(x=>Math.sign(x)===signo)??libres[0];
  }
  function celebrar(){
    const ocupados=[origen,...fila.map(m=>m.x)];
    const posibles=[];
    for(let x=-espacio();x<=espacio();x+=3)posibles.push(x);
    const sitios=[];
    for(let j=0;j<3;j++){
      const distancia=x=>Math.min(...ocupados.map(v=>Math.abs(v-x)),...sitios.map(v=>Math.abs(v-x)));
      const puntaje=x=>Math.min(105,distancia(x))-.025*Math.abs(x-origen);
      sitios.push(posibles.reduce((a,b)=>puntaje(b)>puntaje(a)?b:a));
    }
    grupo.slice().sort((a,b)=>a.x-b.x).forEach((p,j)=>meta[p.i]=sitios.sort((a,b)=>a-b)[j]);
  }
  function cambiar(fase){modo=fase;edad=0;pedir()}
  function planear(){
    actor=turnos[(obra+serie+n)%3];
    lado=(serie+n+obra)%2?1:-1;
    if(Math.abs(origen+lado*174)>espacio()-25)lado*=-1;
    inicioPaso=acotar(origen+lado*(137+Math.random()*42));
    const ocupados=[origen,acotar(inicioPaso+lado*55)];
    meta[actor]=ocupados[1];
    const sitios=[-1,1,-2,2,-3,3,-4,4].map(j=>acotar(origen+108*j));
    for(const p of grupo)if(p.i!==actor){
      const libres=sitios.filter(x=>ocupados.every(v=>Math.abs(x-v)>91) &&
        (Math.sign(x-origen)!==lado || Math.abs(x-origen)>212));
      const mejor=libres.sort((a,b)=>Math.abs(a-p.x)-Math.abs(b-p.x))[0];
      const destino=mejor??sitios.sort((a,b)=>Math.min(...ocupados.map(v=>Math.abs(b-v)))-Math.min(...ocupados.map(v=>Math.abs(a-v))))[0];
      meta[p.i]=destino;ocupados.push(destino);
    }
  }
  function empezar(){
    n=0;mano=entrega=null;ayuda=0;origen=proximo();planear();cambiar('armar');
  }
  function terminada(){
    if(n===3)fila.push({x:origen,id:obra++});
    empezar();
  }
  function derribar(x,id,cantidad,sentido){
    if(modo==='caida'||modo==='broma'||mano)return;
    const previa=fila.findIndex(m=>m.x===x);
    if(previa!==-1){
      fila.splice(previa,1);
      if(n===3)fila.push({x:origen,id:obra++});
    }
    caidas=finales.slice(0,cantidad).map((b,j)=>({...b,x,vx:sentido*[64,-115,145][j],vy:-70-j*38,giro:0}));
    origen=x;entrega=null;n=0;tumbadas++;serie++;tiro=false;ayuda=0;
    nube(x,210,60);cambiar('caida');
  }
  function faseBola(){
    const f=recorta(edad/tiempoBola),b=finales[n],uv=tramo(.25,.74,f);
    const subir=tramo(.66,.94,f),r=mezcla(12,b.r,Math.max(ayuda,tramo(.23,.7,f)));
    const x=mezcla(inicioPaso,origen,.69*uv+.31*subir);
    const y=mezcla(331-r,b.y,subir)-sin(pi*subir)*(n?22:5);
    let bola={x,y,r,giro:(x-inicioPaso)/r};
    if(mano)bola={...mano,r,giro:mano.x/r};
    if(entrega){
      const fin=entrega.cerrar?centro(n):bola,u=suave(entrega.f);
      bola={...interpolar(entrega,fin,u),r:mezcla(entrega.r,fin.r,u)};
      bola.y-=sin(pi*u)*23;
    }
    return {f,bola,x,y,r,subir};
  }
  function avanzar(dt){
    tiempo+=dt;edad+=dt;animo=Math.max(0,animo-dt);
    if(modo==='armar'){
      if(mano)edad=Math.min(edad,.67*tiempoBola);
      if(entrega){
        entrega.f+=dt/.55;
        if(entrega.f>=1){if(entrega.cerrar)edad=tiempoBola;entrega=null}
      }
      if(!mano&&!entrega&&edad>=tiempoBola){
        nube(origen,finales[n].y+finales[n].r*.7,16,.45);
        n++;ayuda=0;edad=0;
        if(n===3){celebrar();cambiar('listo');}else planear();
      }
    }else if(modo==='listo'){
      if(edad>3.1)terminada();
    }else if(modo==='caida'){
      for(const b of caidas){
        b.vy+=670*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.giro+=b.vx*dt/b.r;
        if(b.y>345-b.r){
          b.y=345-b.r;b.vy=-Math.abs(b.vy)*.31;b.vx*=.75;
          if(b.vy<-25)nube(b.x,332,13,.55);
        }
      }
      if(edad>1.85){
        caidas=[];
        if(tumbadas>=3){tumbadas=0;cambiar('broma')}
        else {animo=3.6;empezar()}
      }
    }else if(modo==='broma'){
      if(edad>=3.24&&!tiro){
        tiro=true;
        if(!congelado())lanzar(ancho/2+(grupo[1].x-14)*escala,(inicio+212)*escala);
      }
      if(edad>9.8){animo=8.7;empezar()}
    }
    for(const p of polvo){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=430*dt;p.vida-=dt*1.54}
    polvo=polvo.filter(p=>p.vida>0);
    for(let i=0;i<huellas.length;i++)huellas[i]=Math.max(0,huellas[i]-dt*1.8);
  }
  function coreografia(dt){
    const a=edad,t=tiempo,accion=modo==='armar'?faseBola():null;
    let bola=accion?.bola;
    for(const p of grupo){
      const i=p.i,esNina=i===1;
      let fin=meta[i],objetivo=origen,alza=0,frente=false,alcance=0,manos=null;
      let humor=animo>0?'molesto':'atento',inclina=.025,mira=.38;
      let cabeza=.038*sin(t*[1.8,2.7,1.25][i]+i);
      let gesto='espera',altura=337;
      if(accion && i===actor){
        const {f,x,y,r,subir}=accion;
        const trabajo=tramo(.16,.3,f)*(1-tramo(.89,1,f));
        fin=x+lado*(r+47-16*subir);
        objetivo=x;
        inclina=.82*trabajo*recorta((y-213)/80);
        mira=recorta((y-210)/70,-1,1);
        alcance=mano||entrega?0:trabajo;
        manos=[punto(x+lado*r*.7,y-r*.55),punto(x+lado*r*.92,y+r*.17)];
        if(subir>.3 && n===2)alza=14*sin(pi*subir);
        if(!mano&&!entrega&&f>.27&&f<.69&&Math.random()<dt*24)nube(x,y+r,2,.37);
      }else if(accion){
        if(i===0){gesto='bufanda';mira=.72;inclina=.12+.08*sin(t*2)}
        if(i===1){gesto='cintura';cabeza=.09*sin(t*2);mira=.24}
        if(i===2){gesto='guantes';inclina=.08;mira=.55;alza=2*Math.max(0,sin(t*4))}
      }else if(modo==='listo'){
        const alegria=tramo(.03,.35,a);
        humor='alegre';mira=-.23;fin=meta[i];

        if(i===0){gesto='aplaude';cabeza=-.09}
        if(i===1){gesto='salto';alza=19*Math.max(0,sin(a*6.4))**2*(1-tramo(1.4,2.4,a))}
        if(i===2){gesto='guantes';cabeza=.2*sin(t*4);alza=4*alegria}
      }else if(modo==='caida'){
        fin=p.x;humor=i===1?(tumbadas>=3?'furia':'molesto'):'miedo';
        gesto=i===1?'cintura':'susto';mira=.45;frente=a>.53;
        alza=15*Math.max(0,sin(a*6))**2;
        cabeza=(esNina?.1:-.13)*sin(a*7);
      }else if(modo==='broma'){
        const sujeta=tramo(5.05,6.7,a)*(1-tramo(8.55,9.65,a));
        if(esNina){
          fin=0;objetivo=-10;humor='furia';frente=true;
          const agacha=tramo(.85,1.36,a)*(1-tramo(1.54,2.13,a));
          const atras=tramo(1.88,2.69,a),arroja=tramo(2.86,3.25,a);
          const esfuerzo=arroja*(1-tramo(3.28,3.85,a));
          inclina=.86*agacha+.56*esfuerzo;
          cabeza=-.11*atras+.27*esfuerzo+.052*sin(9*a);
          mira=agacha;gesto='cintura';
          const x=p.x-42+atras*102-arroja*74;
          const y=249+64*agacha-69*atras+32*arroja;
          if(a>1.14&&!tiro)bola={x,y,r:25*tramo(1.14,1.73,a)};
          const prepara=tramo(.84,1.21,a)*(1-tramo(3.31,3.87,a));
          alcance=Math.max(prepara,sujeta);
          manos=[interpolar(punto(x-15-47*atras*(1-arroja),y+10+45*atras*(1-arroja)),punto(48,254),sujeta),
            interpolar(punto(x+16,y+8),punto(-48,254),sujeta)];
          if(a>4.55&&a<6.3){gesto='amenaza';cabeza=.11*sin(t*8)}
        }else{
          const s=i===0?-1:1;
          fin=s*mezcla(165,89,sujeta);objetivo=0;
          humor=a>8.3?'molesto':'miedo';gesto='susto';
          mira=-.14;inclina=.12+sin(21*t+i)*.04;alza=4*Math.abs(sin(t*11));
          cabeza=-.1+.065*sin(19*t);alcance=sujeta;
          manos=[punto(s*32,237),punto(s*50,254)];
        }
      }
      // Gait: la distancia recorrida marca las pisadas; cada figura tiene su cadencia.
      const distancia=fin-p.x;
      const cambio=recorta(distancia*(1-Math.exp(-9*dt)),-dt*344,dt*344);
      p.x+=cambio;p.fase+=Math.abs(cambio)*.076*pasos[i];
      const fuerza=dt?Math.min(1,Math.abs(cambio)/dt/95):0;
      p.paso=sin(p.fase)*fuerza;p.eleva=cos(p.fase)*fuerza;
      if(fuerza>.5&&Math.abs(distancia)>59&&modo!=='broma'&&alcance<.1)p.dir=Math.sign(distancia);
      else if(Math.abs(objetivo-p.x)>3)p.dir=Math.sign(objetivo-p.x);
      p.y=altura-alza-Math.abs(p.eleva)*[3,6,4][i];
      p.humor=humor;p.frente=frente;p.t=t;p.cabeza=cabeza;p.mira=mira;
      p.inclina=mezcla(p.inclina,inclina,1-Math.exp(-12*dt));
      const posicion=(u,v)=>punto(p.x+p.dir*u,p.y+v);
      let neutras=[posicion(31-p.paso*14,-50),posicion(-26+p.paso*19,-47)];
      if(gesto==='bufanda')neutras[1]=posicion(10,-91+4*sin(t*3));
      if(gesto==='guantes')neutras=[posicion(31,-71+5*sin(t*4)),posicion(19,-64-5*sin(t*4))];
      if(gesto==='aplaude')neutras=[posicion(37,-88-8*sin(t*11)),posicion(31,-62+8*sin(t*11))];
      if(gesto==='salto')neutras=[posicion(47,-115-alza),posicion(-43,-108-alza)];
      if(gesto==='susto')neutras=[posicion(32,-115),posicion(-20,-109+3*sin(t*12))];
      if(gesto==='cintura')neutras=[posicion(25,-62),posicion(-20,-61)];
      if(gesto==='amenaza')neutras[1]=posicion(-52,-125+8*sin(t*8));
      const peso=1-Math.exp(-dt*22);
      p.manos=neutras.map((v,j)=>{
        const m=manos?interpolar(v,manos[j],alcance):v;
        const s=posicion(j?-17:17,-81+40*p.inclina);
        const d=Math.hypot(m.x-s.x,m.y-s.y);
        const destino=d>86?interpolar(s,m,86/d):m;
        return p.manos?.[j]?interpolar(p.manos[j],destino,peso):destino;
      });
    }
    return bola;
  }
  function pintar(dt){
    if(!ancho)return;
    if(reducir.matches && !mano && modo==='armar' && ayuda===0){modo='listo';n=3}
    if(!reducir.matches || modo==='caida'||modo==='broma'||ayuda)avanzar(dt);
    c.clearRect(-W/2-1,-inicio-1,W+2,H+2);
    c.drawImage(fondo,-W/2,-inicio,W,H);
    const bola=coreografia(dt);
    // El borde de nieve nueva cubre los surcos lentamente.
    const capa=recorta(tiempo/38);
    c.beginPath();c.moveTo(-W/2,427);
    for(let x=-W/2;x<W/2+5;x+=4){
      const indice=recorta(Math.round(x/6)+80,0,160);
      const y=385-36*capa+8*sin(x*.015)+3*sin(x*.047)+huellas[indice]*1.7;
      c.lineTo(x,y);
    }
    c.lineTo(W/2+5,427);
    const manto=c.createLinearGradient(0,344,0,420);
    manto.addColorStop(0,'#fffef9ed');manto.addColorStop(1,'#ccdbef3d');
    c.fillStyle=manto;c.fill();
    for(let i=0;i<huellas.length;i++)if(huellas[i]>0)
      ovalo((i-80)*6,353+sin(i*.23)*5,8,huellas[i],'#617ba52b');
    for(const m of fila)muneco(m.x,3,m.id);
    muneco(origen,n,obra,congelado()?1:tramo(0,.42,edad));
    for(const p of grupo)sombra(p.x,337,45);
    for(const p of grupo.slice().sort((a,b)=>(a.i===actor)-(b.i===actor)))window.dibujarInfante(c,p);
    if(bola){
      sombra(bola.x,329,bola.r*.85);esfera(bola);
    }
    if(modo==='caida')for(const b of caidas){
      c.save();c.globalAlpha=1-tramo(.87,1.5,edad);esfera(b);c.restore();
    }
    for(const p of polvo)ovalo(p.x,p.y,p.r*p.vida,p.r*p.vida,'#fffcf2');
    for(let j=0;j<22;j++){
      const x=sin(j*9.23)*W*.47,y=342+((j*79)%71);
      c.save();c.globalAlpha=.38+.32*sin(tiempo*2+j);imagen('estrella',x,y,6+j%5);c.restore();
    }
  }
  function pos(e){
    const r=lienzo.getBoundingClientRect();
    return punto((e.clientX-r.left-ancho/2)/escala,(e.clientY-r.top)/escala-inicio);
  }
  function sobreMuneco(p){
    return [{x:origen,id:obra,n},...fila.map(m=>({...m,n:3}))].find(m=>
      finales.slice(0,m.n).some(b=>Math.hypot(p.x-m.x,p.y-b.y)<b.r+13) ||
      (m.n===3 && Math.abs(p.x-m.x)<34 && p.y>77 && p.y<143));
  }
  function pulsar(e){
    if(e.button || mano || entrega || !['listo','armar'].includes(modo))return;
    const p=pos(e);
    const elegido=sobreMuneco(p);
    if(elegido){derribar(elegido.x,elegido.id,elegido.n,p.x>elegido.x?-1:1);return}
    if(modo!=='armar')return;
    const b=faseBola().bola;
    if(p.y<276 && Math.hypot(p.x-b.x,p.y-b.y)>b.r+24)return;
    mano={id:e.pointerId,x:p.x,y:Math.min(308,p.y),ultimo:p.x};
    ayuda=Math.max(.1,ayuda,tramo(0,.64,edad/tiempoBola));
    lienzo.setPointerCapture(e.pointerId);pedir();
  }
  function mover(e){
    const p=pos(e);
    if(!mano){
      lienzo.style.cursor=sobreMuneco(p)?'pointer':p.y>272?'grab':'default';return;
    }
    if(mano.id!==e.pointerId)return;
    if(p.y>255){
      ayuda=recorta(ayuda+Math.abs(p.x-mano.ultimo)/145);
      huellas[recorta(Math.round(p.x/6)+80,0,160)]=6;
      nube(p.x,328,2);
    }
    mano.ultimo=p.x;mano.x=recorta(p.x,-W/2+28,W/2-28);
    mano.y=recorta(p.y,78,329-mezcla(14,finales[n].r,ayuda));pedir();
  }
  function soltar(e){
    if(!mano || e.pointerId!==mano.id)return;
    const cerrar=Math.abs(mano.x-origen)<76 || ayuda>.84;
    if(!reducir.matches)entrega={...mano,r:faseBola().bola.r,f:0,cerrar};
    edad=cerrar?tiempoBola*.84:Math.max(edad,tiempoBola*.6*ayuda);
    mano=null;pedir();
  }
  function tecla(e){
    if(!['Enter',' ','ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();if(e.repeat||mano||entrega)return;
    if(n && (e.key==='Enter'||e.key===' '))derribar(origen,obra,n,1);
    else if(modo==='armar'){ayuda=1;edad=tiempoBola*.88;pedir()}
  }
  lienzo.addEventListener('pointerdown',pulsar);
  lienzo.addEventListener('pointermove',mover);
  for(const tipo of ['pointerup','pointercancel','lostpointercapture'])lienzo.addEventListener(tipo,soltar);
  lienzo.addEventListener('keydown',tecla);
  const talla=new ResizeObserver(medir);talla.observe(lienzo);
  medir();
  grupo=[-184,112,225].map((x,i)=>({x,i,inclina:0,fase:i*2,dir:i?-1:1}));
  empezar();
  if(reducir.matches){n=3;modo='listo';meta=[-118,113,218]}
  return {pintar,activa:()=>reducir.matches && zona.classList.contains('visible') && modo!=='listo' && !mano,cerrar(){vivo=false;talla.disconnect()}};
};
