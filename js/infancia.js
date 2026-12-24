// Cuento de invierno. Capas pintadas y articulaciones en coordenadas de la escena.
(()=>{
  const {sin,cos,PI}=Math, cache=new Map();
  const colores=[
    ['#294468','#162840','#547495','#e8a532','#b86b25','#573528','#8b5832','#f8c790','#e59569'],
    ['#b33a34','#731e28','#d14a39','#f7e3bf','#b8986c','#aa4527','#d5793c','#ffdab1','#f0956d'],
    ['#315b63','#173944','#4d7877','#698484','#395c67','#30262b','#624050','#f7cfaa','#dc9167']
  ];
  const crema='#fff5db', noche='#352334';
  let c;
  function local(x,y,a,fn){
    c.save();c.translate(x,y);c.rotate(a);fn();c.restore();
  }
  function el(x,y,r,h,color,a=0){
    c.beginPath();c.ellipse(x,y,r,h,a,0,2*PI);c.fillStyle=color;c.fill();
  }
  function d(curva,color,w){
    const p=new Path2D(curva);
    if(w){c.strokeStyle=color;c.lineWidth=w;c.stroke(p)}
    else{c.fillStyle=color;c.fill(p)}
  }
  function tinte(x,y,r,...t){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    t.forEach((v,j)=>g.addColorStop(j/(t.length-1),v));return g;
  }
  function lana(x,y,r,color,oscuro){
    el(x,y,r,r,tinte(x+r*.33,y-r*.42,1.48*r,crema,color,oscuro));
    for(let k=0;k<28;k++){
      const u=k*2.4;
      el(x+cos(u)*r*.87,y+sin(u)*r*.87,r*(.17+.07*sin(k)),r*.19,
        sin(u)>.5?oscuro+'aa':color+'de',u);
    }
  }
  function capa(id,fn){
    if(!cache.has(id)){
      const context=c,hoja=document.createElement('canvas');
      hoja.width=300;hoja.height=340;
      c=hoja.getContext('2d');c.setTransform(2,0,0,2,150,184);c.lineJoin=c.lineCap='round';
      fn();
      // Punteado de pigmento sin retocar las imágenes originales.
      c.globalCompositeOperation='source-atop';
      for(let i=0;i<5400;i++){
        c.fillStyle=i%2?'#fff6d833':'#220d2426';c.fillRect(Math.random()*132-66,Math.random()*145-75,.75,.8);
      }
      cache.set(id,hoja);c=context;
    }
    c.drawImage(cache.get(id),-75,-92,150,170);
  }
  function ramita(x,y,ang,k,color){
    local(x,y,ang,()=>{
      c.scale(k,k);d('M0 2 Q-1 -11 1 -26',color,1.3);
      for(let h=0;h<3;h++){
        for(const s of [-1,1])el(3*s,-6-h*6,1.7,4.2,color,-s*.79);
      }
      el(1,-26,1.9,3.2,color);
    });
  }
  function ciervo(x,y,color){
    local(x,y,-.05,()=>{
      d('M-15 -3 L-10 -1 Q-4 -4 3 -2 L8 -9 L9 -12 L11 -10 L15 -9 L15 -7 L11 -7 L8 3 L9 10 L7 10 L5 4 L-5 4 L-9 10 L-11 10 L-9 2Z',color);
      d('M8 -10 Q4 -10 3 -16 M6 -11 L6 -15 M-5 3 L-3 9 M4 2 L2 9',color,1.4);
    });
  }
  function oreja(s,t,paso){
    local(s*17,-42,s*(s<0?.99:.29)+sin(t*3.4+s)*.085+paso*.17,()=>{
      d('M-6 4 Q-16 -17 -7 -32 Q-2 -42 4 -34 Q16 -18 6 2Z','#f4e1bc');
      ramita(0,-3,0,.96,'#b43f39');
      for(let k=0;k<8;k++)el(s*7,-6-k*2,.7,.9,'#d29c79');
    });
  }
  function cabeza(i){
    const [abrigo,sombra,luz,buf,osc,hair,mecha,piel,rubor]=colores[i];
    if(i===2)el(-4,1,40,38,hair);
    el(-4,-1,39,35,hair);
    el(-29,9,9,10,rubor);
    d('M-31 -7 Q-31 -31 4 -32 Q36 -29 37 3 C40 21 27 35 6 36 Q-24 35 -29 13Z',piel);
    el(7,11,30,23,tinte(15,13,35,'#ffebc152','#e8825200'));
    for(const s of [-1,1]){
      const x=7+23*s;
      el(x,16,s>0?6:8,6.6,'#ec815ed9',-.1);
      for(let j=0;j<5;j++)el(x+3*sin(j*3.6),16+3*cos(j*1.8),.58,.62,'#bd432a9e');
    }
    if(i===0){
      d('M-37 8 Q-26 11 -19 -9 L-18 3 Q-3 0 5 -11 L1 -2 Q16 -4 23 -15 L35 0 Q41 -31 8 -35 Q-39 -37 -37 8',hair);
    }else{
      d('M-36 10 Q-12 1 0 -16 Q-2 -9 -11 -4 Q4 -4 13 -21 Q17 -11 37 -4 L32 -23 L0 -40 Q-42 -31 -36 10',hair);
    }
    for(let k=0;k<5;k++)d('M'+(-33+k*8)+' '+(-k*2+3)+' q9 -6 12 -15',mecha,1);
    if(i===1){
      d('M-43 0 Q-42 -48 -8 -51 Q32 -55 40 -16 Q14 -34 -43 0','#f5e4bd');
      d('M-39 -2 Q-6 -30 36 -14','#faedcb',12);
      for(let k=-3;k<=3;k++)local(k*10,-21+((k-1.4)**2)*.92,(k-1.4)*.16,()=>{
        el(0,0,1.7,2.3,'#bd4937');el(-2.5,-2,1,2,'#bd4937',-.53);el(2.5,-2,1,2,'#bd4937',.53);
      });
    }else{
      const color=i?'#2b515d':'#293e60', hilo=i?'#eed3a2':'#edb650';
      d('M-41 0 Q-45 -31 -27 -47 Q-13 -56 -5 -67 Q3 -53 15 -51 Q36 -46 40 -11 Q0 -27 -41 0',color);
      if(i===2)lana(-6,-66,10,'#f5e5c6','#cfa477');
      d('M-40 -1 Q-14 -21 37 -13',color,10);
      d('M-40 -7 Q-12 -26 36 -19 M-39 1 Q-10 -18 36 -11',hilo,1.5);
      for(let k=0;k<24;k++)el(-39+k*3.2,-15+(23-k)**2*.022,.76,2.5,hilo,-.21);
      ciervo(-1,-32,hilo);
      for(const s of [-1,1]){
        ramita(s*24,-22,s*.25,.56,hilo);
        for(let j=0;j<6;j++)el((12+sin(j*2)*5)*s,-46+j*4,.86,.86,hilo);
      }
      if(i===0)d('M-40 -4 l-5 13 l5 9 l8 -2 l3 -22Z',color);
    }
  }
  function cara(i,fase,t,frente,mirada){
    const enfado=fase==='furia', serio=fase==='molesto', feliz=fase==='alegre', miedo=fase==='miedo';
    const parpado=(t+i*1.49)%(3.15+i*.42);
    const cierre=parpado<.17?sin(parpado*PI/.17):0;
    local(frente?4:11,9+mirada*3,0,()=>{
      for(const s of [-1,1]){
        local(12.7*s,0,0,()=>{
          c.scale(s,1);
          if(feliz || cierre>.75)d('M-4 1 Q0 -4 4 1','#432d29',2.1);
          else{
            if(miedo)el(0,0,5.6,6.9,'#ffefcf');
            el(frente?0:1*s,0,miedo?2.9:2.5,(miedo?4.35:3.85)*(1-cierre),'#39252a',s*.08);
            if(miedo)el(1,-1,.85,.85,crema);
          }
          if(!feliz){
            const ceja=enfado?'M-7 -5 L6 -15':serio?'M-6 -6 L5 -11':miedo?'M-5 -14 Q1 -14 5 -9':'M-4 -9 Q0 -11.5 4 -9';
            d(ceja,enfado?'#692322':colores[i][5],enfado?3.2:1.7);
          }
        });
      }
      d('M2 1 L5 8 L-1 8Z','#d77850');
      if(feliz)d('M-5 13 Q0 21 7 12','#814032',2);
      else if(miedo)el(1,15,3,4,'#6c3128');
      else d(enfado?'M-6 18 Q0 9 7 18':serio?'M-5 16 Q0 11 5 15':'M-4 13 Q1 18.5 6 12.5','#783431',enfado?2.7:1.7);
    });
  }
  function ropa(i){
    const [a,b,l,buf,osc]=colores[i];
    d('M-23 -23 Q-6 -35 17 -27 Q26 -17 36 33 Q5 45 -39 34Z',a);
    d('M-22 -20 Q-24 6 -12 37 L-39 34Z',b+'88');
    d('M11 -15 L13 34',b,1.7);
    d('M-36 32 Q-7 40 34 31',i===1?crema:buf,2.7);
    for(let j=-30;j<=30;j+=6)el(j,30-j*j*.004,.9,2.1,i?crema:buf);
    for(const y of [-7,5,17]){
      el(9,y,2.5,2.5,'#eaba75');el(9,y,.75,.75,b);
    }
    ramita(-21,23,.48,.95,crema);
    ramita(26,23,-.25,.67,crema);
    for(let j=0;j<6;j++)el(-15+sin(j*2.6)*12,6+cos(j*2.6)*12,1,1,crema);
    d('M-25 -19 Q-10 -12 25 -21',osc,17);
    d('M-25 -24 Q-9 -14 24 -24',buf,17);
    for(let k=0;k<19;k++)el(-24+k*2.6,-19-(k-9)**2*.06,.7,6,osc+'88',-.18);
  }
  function extremidad(a,b,grosor,colores,arco){
    const x=(a.x+b.x)/2+arco.x, y=(a.y+b.y)/2+arco.y;
    const linea='M'+a.x+' '+a.y+' Q'+x+' '+y+' '+b.x+' '+b.y;
    d(linea,colores[1],grosor);
    local(1,-1,0,()=>d(linea,colores[0],grosor-3));
    local(3,-3,0,()=>d(linea,colores[2]+'99',grosor*.27));
  }
  window.dibujarInfante=(ctx,p)=>{
    c=ctx;
    const {x,y,i,t,dir,paso,humor,mira,manos}=p;
    const f=p.inclina, pal=colores[i], [a,b,l,buf,osc,pelo,mecha]=pal;
    const cad={x:-8*f,y:-51+33*f}, hombro={x:18*f,y:cad.y-38+8*f+sin(t*2+i)*1.3};
    const escala=[1,.99,.92][i];
    c.save();c.translate(x,y);c.scale(dir*escala,escala);c.lineCap=c.lineJoin='round';
    function brazo(j){
      const fin={x:(manos[j].x-x)*dir/escala,y:(manos[j].y-y)/escala};
      const ini={x:hombro.x+(j?-17:18),y:hombro.y+4};
      const ang=Math.atan2(fin.y-ini.y,fin.x-ini.x);
      extremidad(ini,fin,21,pal,{x:j?-9:8,y:Math.max(4,18-Math.abs(fin.x-ini.x)*.22)});
      local(fin.x,fin.y,ang,()=>{
        el(-8,0,5,11,crema);
        ramita(-13,0,-Math.PI*.5,.56,crema);
        el(2,0,12,9,i===1?"#76272b":"#e4cba5");
        el(1,-7,6,4,i===1?"#76272b":"#e4cba5",-.5);
        d('M-2 1 l4 -3 l4 3','#fff8d9a0',1.5);
      });
    }
    for(const s of [1,-1]){
      const pie={x:s*(12+paso*15),y:-13-Math.max(0,p.eleva*s)*11};
      extremidad({x:cad.x+10*s,y:cad.y},pie,17,['#443852','#30283d','#605671'],{x:f*31+4,y:1});
      local(pie.x,pie.y,Math.max(0,p.eleva*s)*.23,()=>{
        el(4,9,16,5,'#251f31');el(5,6,15,6,'#643c38');el(0,0,10,10,'#69423d');
        el(0,-7,11,4,'#e5c9a1');el(12,4,5,1.8,'#f6d8a759');d('M-4 -4 L4 2 M4 -4 L-4 2','#e9c192',1.25);
      });
    }
    brazo(0);
    local(hombro.x,hombro.y,.45*f,()=>{
      const ondea=sin(3*t+i)*5-paso*3;
      d('M-10 0 Q-39 -10 -52 '+ondea,osc,12);
      d('M-14 0 Q-34 1 -45 '+(14+ondea),buf,10);
    });
    local((cad.x+hombro.x)/2,(cad.y+hombro.y)/2,.48*f,()=>capa('c'+i,()=>ropa(i)));
    const ang=(p.cabeza||0)+f*.32+mira*.11+.029*sin(t*2.4+i);
    local(hombro.x+4+19*f,hombro.y-42+f*6,ang,()=>{
      if(i===1)for(const s of [-1,1])local(32*s,17,-.35*paso-.15*sin(t*3+s)-ang,()=>{
        for(let k=0;k<5;k++)el((k%2)*4,7*k,7-k*.57,8,k%2?mecha:pelo,.3*s);
        el(2,34,7,3,'#c43144');el(2,39,4,6,mecha);
      });
      if(i===1){oreja(-1,t,paso);oreja(1,t,paso)}
      capa('h'+i,()=>cabeza(i));cara(i,humor,t,p.frente,mira);
    });
    brazo(1);c.restore();
  };
})();
