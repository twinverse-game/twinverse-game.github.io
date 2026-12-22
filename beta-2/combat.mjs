/** TwinVerse Beta 2. A self-contained, fixed-step arcade encounter system. */
const W=960,H=540,STEP=1/120, WHITE='#fff1dc', YELLOW='#fad114', COBALT='#517cff';
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const ids=Array.from({length:10},(_,i)=>'penna-'+String(i+1).padStart(2,'0'));
const names={guardiano:'Guardiano delle Scritture', handler:'Il Custode', bestia:'Creatura aliena',pascalz:'Pascalz'};
const phases={
  road:{title:'Strada a scorrimento',width:1220,min:399,max:491,player:'ignazio',maxHP:200},
  guardiano:{title:'Piazza della Spiga',width:960,min:376,max:492,player:'evy',maxHP:300},
  assault:{title:'L’assalto della Penna',width:4710,min:392,max:495,player:'evy',maxHP:300},
  aurora:{title:'L’Aurora',width:1110,min:387,max:484,player:'evy',maxHP:300},
  'false-climax':{title:'Il vuoto',width:960,min:400,max:492,player:'evy',maxHP:300},
  pascalz:{title:'Pascalz',width:960,min:464,max:464,player:'evy',maxHP:300}
};
const roadNames=['Dario','Malik','Kenji','Arjun','Idris','Sofia','Ines','Nadia','Miro','Rombo'];
const loadouts=['club','club','blade','club','blade','blaster',null,null,null,'rifle'];
const descriptions={blade:'Lama',club:'Mazza',blaster:'Arma',rifle:'Arma',alien:'Arma aliena',food:'Provviste',crate:'Cassa'};
function box(ctx,x,y,w,h,fill,stroke){ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);if(stroke){ctx.strokeStyle=stroke;ctx.strokeRect(x+.5,y+.5,w-1,h-1);}}
function line(ctx,x,y,a,b,color,width=1){ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();ctx.lineWidth=1;}
function label(ctx,str,x,y,color=WHITE,align='left',size=17){ctx.font='700 '+size+'px system-ui,sans-serif';ctx.textAlign=align;ctx.fillStyle=color;ctx.fillText(str,x,y);ctx.textAlign='left';}
function progress(ctx,f,x,y,w,h,color){box(ctx,x,y,w,h,'#101422','#777a9a');box(ctx,x+2,y+2,Math.max(0,(w-4)*clamp(f,0,1)),h-4,color);}
function drawSymbol(ctx,type,x,y,s=1){
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  if(type==='food'){box(ctx,-9,-5,18,10,'#c45b47','#ffe0b0');box(ctx,-2,-6,4,12,'#fff2c6');box(ctx,-5,-2,10,4,'#fff2c6');}
  else if(type==='crate'){box(ctx,-14,-13,28,21,'#523d36','#d09b64');line(ctx,-13,-12,13,7,'#a8754c',3);line(ctx,13,-12,-13,7,'#a8754c',3);}
  else if(type==='club'){line(ctx,-11,4,12,-7,'#5e3a34',6);line(ctx,-9,2,12,-7,'#bc9270',3); }
  else if(type==='blade'){line(ctx,-12,5,11,-8,'#92a8ae',4);line(ctx,-12,5,-2,-1,'#4e3148',6);}
  else {const tone=type==='alien'?'#81eadb':'#9da9c9';box(ctx,-10,-6,23,5,tone,'#202637');box(ctx,-5,-2,5,8,'#a8898e');}
  ctx.restore();
}

export function createCombat({
  phase='road',onDone=()=>{},say=()=>{},drawActor,drawBackdrop,fx=()=>{},profile={}
}={}){
  if(!(phase in phases))throw new Error('Unknown combat phase: '+phase);
  const c=phases[phase], casual=!!profile.arcadeAssist, bass=(c.min+c.max)/2, isDuel=phase==='pascalz';
  let s,acc=0,previous={},pendingEdge={};

  const enemy=(id,x,y,extra={})=>{
    const i=ids.indexOf(id),name=names[id]??(i>=0?roadNames[i]:({turok:'Turok',pyoverskj:'Pyoverskj',sharek:'Sharek',giulio:'Giulio',ginetto:'Ginetto'})[id]);
    const e={id,name,x,y,hp:36,maxHP:36,dir:-1,cd:.22+((s.serial*7)%11)*.065,wind:0,pose:0,hit:0,dead:0,motion:0,slow:0,
      speed:54+(s.serial%5)*7,attacks:0,type:'regular',style:i>=0?loadouts[i]:null,serial:++s.serial,...extra};
    e.maxHP=e.hp;s.enemies.push(e);return e;
  };
  const emit=(kind)=>fx(kind);
  const sayOnce=(key,lines)=>{if(!s.spoken.has(key)){s.spoken.add(key);say(lines);}};
  const drop=(type,x,y,{flying=false,dir=1}={})=>{
    if(!type)return;
    const canPick=!flying;
    s.items.push({type,x,y,h:flying?32:0,vh:flying?75:0,vx:flying?dir*112:0,pickable:canPick,ammo:({blade:4,club:5,blaster:5,rifle:8,alien:6})[type]??0})
  };
  const targetBoss=()=>s.enemies.find(e=>e.hp>0&&e.type==='boss');
  const twpEnabled=phase==='guardiano'||phase==='assault'||isDuel;
  const canCombo=()=>twpEnabled&&s.charge>=99.99&&s.cast<=0&&!s.portal&&!s.ally?.writing&&!s.done&&!s.finish&&!s.defeat;
  function reset(){
    const attempts=(s?.attempts??0)+1;
    s={t:0,serial:0,attempts,camera:0,clear:0,done:false,outcome:'',finish:0,gesture:0,cast:0,charge:phase==='guardiano'||isDuel?100:phase==='assault'?65:0,castMode:'boost',
      p:{id:c.player,x:phase==='road'?116:147,y:bass,hp:c.maxHP,dir:1,cd:0,protect:0,hit:0,pose:'idle',poseTime:0,arm:null,moving:false},enemies:[], items:[], pulses:[], shots:[], traffic:[], bursts:[], floats:[], spoken:new Set(),
      nextWave:0, gate:0, intro:0, defeat:0, pending:null, echo:null, log:[], bossStarted:false, bossSpoke:false, petOut:false, petDefeat:false, go:false, portal:null, targetMode:profile.twpMode??'boost'};
    acc=0;previous={};pendingEdge={};
    if(['road','aurora','false-climax','guardiano','assault'].includes(phase)){const id=phase==='road'?'evy':'ignazio';s.ally={id,x:s.p.x-62,y:clamp(bass+30,c.min,c.max),dir:1,cd:.5,hit:0,pose:'idle',poseTime:0,moving:false,attacks:0,support:['guardiano','assault'].includes(phase),hidden:false,fade:1,writing:false,rift:null};}
    if(phase==='road'){
      const road=[245,318,402,495,588,656,721,802,875,1007];
      road.forEach((x,i)=>enemy(ids[i],x,c.min+21+((i*33)%70),{hp:i===9?131:i===8?82:59+i%3*7,style:loadouts[i],hood:i===9,type:i===9?'rombo':'regular',range:i===5||i===9?320:0,cd:i===9?1.8:0.1+i*.12}));
      drop('food',385,466);drop('club',513,482);drop('food',756,447);
    }else if(phase==='guardiano'){
      for(let i=0;i<5;i++)enemy(ids[i],290+i*116,c.min+20+i%3*28,{type:'zealot',hp:19,speed:57,style:null});
      drop('crate',160,415);drop('crate',800,464);drop('crate',770,402);
    }else if(phase==='assault'){
      drop('food',164,469);drop('crate',452,467);drop('club',663,475);drop('crate',1460,464);drop('crate',2070,455);drop('crate',2630,457);
    }else if(phase==='aurora'){
      enemy('giulio',345,414,{hp:71,style:'club'});enemy('ginetto',418,463,{hp:76,style:'club'});
      enemy('turok',665,428,{hp:95,style:null,type:'heavy'});
      enemy('pyoverskj',765,461,{hp:72,style:null,type:'heavy'});
      enemy('sharek',930,414,{hp:73,style:'alien',range:240});
      drop('crate',263,457);drop('blade',547,473);drop('food',740,442);
    }else if(phase==='false-climax'){
      enemy(ids[2],495,445,{hp:39,style:'club'});
      enemy(ids[5],625,467,{hp:39});
      enemy(ids[7],759,429,{hp:44,style:'blade'});
    }else {
      enemy('pascalz',715,bass,{hp:410,type:'boss',speed:119,cd:1.55});
    }
  }

  function particle(x,y,labelText,color){
    s.floats.push({x,y:y-58,text:labelText,color,t:.68});
    if(s.floats.length>24)s.floats.shift();
  }
  function burst(x,y,color,n=8){
    for(let i=0;i<n;i++)s.bursts.push({x,y,vx:Math.cos(i*2.39)*(34+(i%3)*16),vy:Math.sin(i*2.39)*(31+(i%3)*15)-17,t:.21+i%4*.039,color});
  }
  function shoot(x,y,vx,type,extra={}){
    s.shots.push({x,y,vx,type,life:1.85,player:false,h:26,damage:12,pierce:false,...extra});
    if(s.shots.length>64)s.shots.shift();
  }
  function setPose(p,pose,dur){p.pose=pose;p.poseTime=dur;}
  function damageP(dmg,e){
    const p=s.p;if(p.protect>0||s.finish>0||s.defeat>0||s.done)return;
    const guarded=s.gesture>0;
    dmg=Math.max(1,Math.round(dmg*(guarded?.32:1)*(casual?.72:1)));
    p.hp=Math.max(0,p.hp-dmg);p.protect=guarded?.48:.50;p.hit=guarded?.08:.20;
    if(!guarded){p.x=clamp(p.x+((p.x<(e?.x??p.x)?-1:1)*12),36,c.width-36);setPose(p,'hit',.2);}
    particle(p.x,p.y,'−'+dmg,'#ffc399');burst(p.x,p.y-27,'#f5967a',5);emit(guarded?'guard':'hero-hit');
    if(phase!=='road'&&phase!=='false-climax'&&phase!=='aurora')s.charge=clamp(s.charge+(casual?13:8),0,100);
    if(p.hp===0){s.defeat=1.05;setPose(p,'ko',1.05);}
  }
  function damageE(e,dmg,{rear=false,portal=false,knock=false}={}){
    if(e.hp<=0||e.entering||s.finish>0||(!portal&&e.damageLock>0))return;
    if(!portal&&e.id==='guardiano'&&s.cast<=0){dmg=Math.max(1,Math.floor(dmg*.12));e.hit=Math.max(e.hit,.07);}
    else if(!portal&&e.type==='captain'&&s.cast<=0){dmg=Math.max(1,Math.floor(dmg*.36));}
    else if(!portal&&e.hp>dmg&&(!e.wind||e.type!=='boss'))e.hit=Math.max(e.hit,knock?(e.type==='boss'?.12:.30):e.type==='boss'?.08:.17);
    if(e.id==='pascalz'&&!portal)dmg=Math.max(1,Math.round(dmg*(s.cast>0?.92:.58)));
    if(e.id==='handler'&&s.petOut&&!s.petDefeat)dmg=Math.min(dmg,e.hp-1);
    let next=Math.max(0,e.hp-dmg);
    if(e.id==='guardiano'){
      const p2=Math.floor(e.maxHP*2/3),p3=Math.floor(e.maxHP/3);
      if(e.hp>p2&&next<=p2){next=p2;e.damageLock=.60;e.wind=.40;e.plan='pen';e.hit=0;}
      if(e.hp>p3&&next<=p3){next=p3;e.damageLock=.98;e.wind=.78;e.plan='prayer';e.hit=0;emit('prayer-charge');}
    }
    if(e.id==='handler'&&!s.petOut&&next<=Math.floor(e.maxHP*2/3)){next=Math.floor(e.maxHP*2/3);e.damageLock=.42;e.hit=0;}
    if(e.id==='pascalz'&&!portal){
      const middle=Math.floor(e.maxHP*.74),low=Math.floor(e.maxHP*.49);
      if(e.hp>middle&&next<=middle){next=middle;e.damageLock=.47;e.wind=.40;e.plan='warp';e.hit=0;emit('pascalz-warp-charge');}
      else if(e.hp>low&&next<=low){next=low;e.damageLock=.65;e.wind=.59;e.plan='beam';e.hit=0;emit('pascalz-beam-charge');}
    }
    e.hp=next;
    if(e.id==='pascalz'&&e.hp<=Math.ceil(e.maxHP*.07)){
      e.hp=Math.ceil(e.maxHP*.07);setPose(s.p,'guard',1);s.p.protect=2;s.finish=1.3;s.outcome='truce';s.shots=[];s.pulses=[];
    }
    particle(e.x,e.y-((e.hood&&!e.dead)?38:0),'−'+dmg,portal?'#a0eaff':(s.cast>0?'#ead4ff':'#fff0c1'));
    burst(e.x,e.y-29,portal?'#a0eaff':s.cast>0?'#cf8cff':'#ffce87',portal?9:5);
    emit(portal?'twp-portal-contact':knock?'heavy-hit':'hit');
    if(!portal&&phase!=='road'&&phase!=='false-climax'&&phase!=='aurora')
      s.charge=clamp(s.charge+(s.cast>0?0:((e.id==='guardiano'?10:9)+(casual?7:0))),0,100);
    if(e.hp===0){
      e.dead=.001;
      if(e.style)drop(e.style,e.x+11,e.y);
      if(e.type==='captain'||e.id==='bestia')drop('food',e.x-20,e.y);
    }
  }
  function activate(input){
    if(!canCombo())return false;
    s.charge=0;s.castMode=input.portalMode&&isDuel?'portal':(input.portalMode===false?'boost':s.targetMode);
    if(!isDuel)s.castMode='boost';
    s.cast=s.castMode==='portal'?0:5.4;s.gesture=.22;s.p.protect=Math.max(s.p.protect,.27);
    if(s.castMode==='portal'){
      const e=targetBoss(),d=e?Math.sign(e.x-s.p.x)||s.p.dir:s.p.dir;
      s.portal={x:clamp(s.p.x+d*99,57,c.width-57),y:s.p.y,h:96,w:48,t:4.9,spent:false};
      emit('twp-portal');
    }else{
      emit('twp-boost');
      if(s.ally?.support){
        const a=s.ally;
        // The support character opens a visual-only passage and crosses it to write.
        // This is distinct from Pascalz's defensive gameplay portal.
        const dir=a.x>s.p.x?1:-1,x=clamp(a.x+dir*56,Math.max(58,s.camera+35),Math.min(c.width-58,s.camera+W-35));
        a.rift={x,y:a.y,mode:'leave',t:.60,total:.60};a.writing=true;a.dir=dir;
      }
      if(phase==='guardiano')sayOnce('twp1',[['Ignazio','Non so veramente cosa fare.'],['Evy','Se stai facendo qualcosa, lo stai facendo malissimo. Fallo meglio.'],['Evy','Okay. Lo stai facendo decisamente meglio.']]);
    }
    return true;
  }
  function strike(type){
    const p=s.p;if(p.cd>0||p.hit>0||s.finish>0||s.defeat>0)return;
    const nearest=s.items.filter(i=>i.pickable&&Math.hypot(i.x-p.x,(i.y-p.y)*1.4)<53).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];
    if(type==='light'&&nearest?.type!=='crate'&&nearest&&(nearest.type==='food'||!p.arm)){
      if(nearest.type==='food'){p.hp=Math.min(c.maxHP,p.hp+42);particle(p.x,p.y,'+42','#a2ffb6');}
      else {p.arm={type:nearest.type,ammo:nearest.ammo};particle(p.x,p.y,descriptions[nearest.type],'#ffe7aa');}
      s.items=s.items.filter(i=>i!==nearest);p.cd=.13;emit('pickup');return;
    }
    const boost=s.cast>0, charged=boost?2.36:1, grab=type==='grab';
    const ranged=p.arm&&['blaster','rifle','alien'].includes(p.arm.type)&&!grab;
    const heavy=type==='heavy'||grab;
    p.cd=grab?.63:ranged?.25:heavy?.40:.245;
    setPose(p,heavy?'heavy':'light',p.cd);
    if(grab)p.protect=Math.max(p.protect,.16);
    if(ranged)shoot(p.x+p.dir*34,p.y,p.dir*620,p.arm.type,{player:true,damage:Math.round((p.arm.type==='alien'?29:23)*charged),h:35,life:.84});
    else{
      const reach=grab?62:p.arm?99:heavy?93:74;
      const dmg=Math.round((grab?34:heavy?28:18)*charged)+(p.arm&&!grab?9:0);
      for(const e of s.enemies){
        if(!e.hp||Math.abs(e.y-p.y)>(isDuel?15:44)||Math.abs(e.x-p.x)>reach)continue;
        if(!grab&&(e.x-p.x)*p.dir<-18)continue;
        if(e.hood&&e.cd>.35&&Math.abs(e.x-p.x)>58)continue;
        damageE(e,dmg,{knock:heavy});
      }
      for(const i of s.items.filter(i=>i.type==='crate'&&Math.abs(i.x-p.x)<reach&&Math.abs(i.y-p.y)<46)){
        burst(i.x,i.y-10,'#d6a168',7);s.items=s.items.filter(j=>j!==i);drop('food',i.x+15,i.y);
      }
    }
    if(p.arm&&!grab&&--p.arm.ammo<=0){
      drop(p.arm.type,p.x,p.y,{flying:true,dir:p.dir});p.arm=null;emit('weapon-drop');
    }
    emit(grab?'grab':ranged?'projectile':'swing');
  }

  function hitAlly(e){
    const a=s.ally;if(!a||a.hit>0||a.support||a.hidden)return;
    a.hit=.26;a.cd=Math.max(.56,a.cd);a.poseTime=.20;a.x=clamp(a.x+(a.x<e.x?-9:9),35,c.width-35);
    burst(a.x,a.y-27,'#f5967a',4);
  }
  function regular(e,dt){
    const hero=s.p, ally=s.ally;
    // Some grunts switch onto the closest fighter, so the partner visibly draws their attention
    // rather than being ignored completely during its independent attacks.
    const distance=a=>Math.hypot(a.x-e.x,(a.y-e.y)*1.5);
    const p=ally&&!ally.support&&!ally.hidden&&!e.hood&&e.serial%3===0&&distance(ally)+18<distance(hero)?ally:hero,dx=p.x-e.x,dy=p.y-e.y,d=Math.abs(dx), lane=Math.abs(dy);
    if(!e.wind&&Math.abs(dx)>9)e.dir=dx>0?1:-1;
    if(e.wind>0){
      if((e.wind-=dt)>0)return;
      if(e.range){
        const vel=e.style==='rifle'?530:420;
        shoot(e.x+e.dir*25,e.y,vel*e.dir,e.style,{h:e.hood?54:31,damage:e.type==='rombo'?10:11});
        if(e.type==='rombo'&&e.attacks%2===0)shoot(e.x+e.dir*13,e.y+22,vel*e.dir,e.style,{h:40,damage:9});
      }else if(d<(e.type==='heavy'?90:78)&&lane<32){
        if(p===hero)damageP(e.type==='captain'?19:e.type==='heavy'?13:e.type==='zealot'?7:9,e);else hitAlly(e);
        if(e.type==='captain'&&s.cast<=0&&s.charge<50)s.charge=Math.min(100,s.charge+12);
      }
      e.cd=e.type==='rombo'?1.5:e.type==='captain'?1.15:1.08+e.serial%4*.16;
      return;
    }
    const range=e.range||67;
    if(d>range||lane>(e.range?20:27)){
      if(!e.hood){
        if(d>range)e.x+=e.dir*e.speed*dt;
        if(lane>(e.range?14:10))e.y+=Math.sign(dy)*e.speed*.79*dt;
        e.motion=.10;
      }
    }
    if(e.cd<=0&&d<=range+4&&lane<(e.range?36:31)){
      if(!e.range&&s.enemies.filter(a=>a.hp>0&&a.wind>0&&!a.range).length>=(phase==='road'?3:2))return;
      e.wind=e.type==='captain'?.47:e.type==='rombo'?.34:.27;e.attacks++;
    }
  }
  function spawnPen(e,strong,volley){
    const offsets=volley?[-29,0,29]:[0];
    for(const dy of offsets)shoot(e.x+e.dir*27,clamp(e.y+dy,c.min,c.max),e.dir*(strong?475:365),'pen',{damage:strong?27:13,life:1.75,h:strong?38:29});
    emit(strong?'prayer-release':'pen-volley');
  }
  function guardian(e,dt){
    const p=s.p, dx=p.x-e.x,dy=p.y-e.y,d=Math.abs(dx),lane=Math.abs(dy),rate=e.hp/e.maxHP;
    if(rate<=2/3&&!e.second){e.second=true;drop('food',745,459);emit('boss-phase');}
    if(rate<=1/3&&!e.third){e.third=true;drop('food',210,462);emit('boss-phase');}
    if(e.wind>0){
      if((e.wind-=dt)>0)return;
      if(e.plan==='prayer')spawnPen(e,true,false);
      else if(e.plan==='pen')spawnPen(e,false,rate<=2/3);
      else if(d<97&&lane<40)damageP(rate<=2/3?27:21,e);
      e.cd=(rate<=2/3?.92:1.36)+(e.plan==='prayer'?.32:0);return;
    }
    if(d>9)e.dir=dx>0?1:-1;
    if(d>76){e.x+=e.dir*(rate<=2/3?91:65)*dt;e.motion=.1;}
    if(lane>13){e.y+=Math.sign(dy)*74*dt;e.motion=.1;}
    if(e.cd<=0){
      e.attacks++;
      if(rate<=1/3&&e.attacks%3===0){e.plan='prayer';e.wind=.81;emit('prayer-charge');}
      else if(d>113||e.attacks%4===0){e.plan='pen';e.wind=.36;}
      else if(d<101&&lane<37){e.plan='strike';e.wind=.37;}
    }
  }
  function beastHandler(e,dt){
    if(e.hp<=e.maxHP*(2/3)&&!s.petOut){
      s.petOut=true;
      enemy('bestia',e.x-62,e.y+14,{type:'beast',hp:99,speed:150,cd:.78,style:null});
      sayOnce('unleash',[['Il Custode','Adesso correte.']]);emit('chain-break');
    }
    if(s.petOut&&!s.petDefeat&&s.enemies.some(a=>a.id==='bestia'&&a.hp===0)){s.petDefeat=true;e.style='alien';e.range=300;e.cd=.72;emit('alien-draw');}
    if(s.petOut&&!s.petDefeat&&e.hp<2)e.hp=2;
    if(e.wind>0&&e.range<=0&&e.wind-dt<=0&&e.attacks%3===0){
      const p=s.p;if(Math.abs(e.x-p.x)<126&&Math.abs(e.y-p.y)<32)damageP(20,e);
    }
    regular(e,dt);
  }
  function pascal(e,dt){
    const p=s.p,dx=p.x-e.x,d=Math.abs(dx),slow=e.slow>0;
    if(s.portal&&!s.portal.spent&&Math.abs(e.x-s.portal.x)<34){
      s.portal.spent=true;s.portal.t=.57;e.wind=0;e.plan=null;e.cd=.9;e.slow=1.56;
      const exit=clamp(e.x+e.dir*58,54,c.width-55);e.x=exit;s.p.protect=Math.max(s.p.protect,.37);
      s.pulses.push({type:'gate',x:exit,y:bass,t:.52});damageE(e,9,{portal:true});return;
    }
    if(e.wind>0){
      if((e.wind-=dt)>0)return;
      if(e.plan==='beam'){
        const x=e.x+e.dir*43;
        s.pulses.push({type:'beam',x,y:e.y,t:.38,dir:e.dir,victim:false});emit('pascalz-beam');
        e.cd=1.62;
      }else if(e.plan==='warp'){
        const from=e.x;
        const to=clamp(p.x-e.dir*(e.attacks%2===0?122:76),47,c.width-47);
        // Crossing a defensive gate during a jump also interrupts the charge.
        if(s.portal&&!s.portal.spent&&(from-s.portal.x)*(to-s.portal.x)<=0){
          e.x=s.portal.x;return pascal(e,0);
        }
        e.x=to;e.dir=p.x>e.x?1:-1;e.cd=.36;
        s.pulses.push({type:'gate',x:from,y:bass,t:.68},{type:'gate',x:to,y:bass,t:.68});emit('pascalz-warp');
      }else {
        if(d<(e.plan==='heavy'?127:88))damageP(e.plan==='heavy'?24:16,e);
        e.cd=.74;
      }
      return;
    }
    if(d>7)e.dir=dx>0?1:-1;
    if(d>64){e.x+=e.dir*e.speed*(slow?.42:1)*dt;e.motion=.11;}
    if(e.cd<=0){
      e.attacks++;
      if(!slow&&e.attacks%5===0){e.plan='warp';e.wind=.30;emit('pascalz-warp-charge');}
      else if(!slow&&(e.attacks%4===0||(d>165&&e.attacks%2===1))){e.plan='beam';e.wind=.71;emit('pascalz-beam-charge');}
      else if(d<120){e.plan=e.attacks%3===0?'heavy':'strike';e.wind=e.plan==='heavy'?.47:.28;}
      else e.cd=.15;
    }
  }
  function script(){
    const alive=s.enemies.filter(e=>e.hp>0).length;
    if(phase==='guardiano'){
      if(!s.bossStarted&&alive===0&&s.nextWave===0){
        s.nextWave=1;for(let i=0;i<5;i++)enemy(ids[i+5],350+i*110,c.min+24+i%3*27,{type:'zealot',hp:21,speed:58,style:null});
      }else if(!s.bossStarted&&alive===0){
        s.bossStarted=true;s.charge=100;s.p.hp=Math.max(s.p.hp,Math.ceil(c.maxHP*.78));
        enemy('guardiano',768,bass-18,{type:'boss',hp:426,cd:1.1});
        sayOnce('guardiano',[['Guardiano delle Scritture','Questa è la parola dell’Autore.'],['Evy','Dai, ti prego, fai qualcosa.']]);
      }else if(s.bossStarted&&alive===0){s.finish=1.7;s.outcome='victory';sayOnce('congedo',[['Guardiano delle Scritture','Io sono solo il messaggero. Sono la sua voce in questo universo. Ma la sua attraverserà tutti i confini.']]);emit('binary-dissolve');}
    }else if(phase==='assault'){
      const starts=[82,510,884,1310,1680,2070,2430,2860,3380,3960];
      if(alive===0&&s.nextWave<starts.length&&s.p.x>=starts[s.nextWave]){
        const i=s.nextWave++;
        const x=clamp(s.p.x+360,447,c.width-125);
        const captain=[2,4,6,8].includes(i),last=i===starts.length-1;
        s.gate=Math.min(c.width-38,x+168);
        if(last){
          sayOnce('custode',[['Evy','Non è un cane.'],['Ignazio','Grazie, l’avevo capito.']]);
          enemy('handler',x,bass-4,{type:'boss',hp:337,cd:1.15,speed:75,range:0,style:null});
          enemy(ids[0],x-123,c.min+24,{hp:42});enemy(ids[3],Math.min(c.width-40,x+96),c.max-20,{hp:52});
          drop('food',x-115,c.max-28);s.bossStarted=true;s.charge=Math.max(s.charge,100);
        }else{
          const a=enemy(ids[(i+2)%10],x-130,bass+32,{hp:37+i*3});
          const b=enemy(ids[(i+5)%10],x,bass-23,{hp:34+i*3,range:i===3||i===5?170:0});
          const d=(captain||i===1||i===5)?enemy(ids[(i+7)%10],Math.min(c.width-48,x+93),bass+1,{hp:captain?119:62,type:captain?'captain':'regular',speed:captain?82:59}):null;
          if(captain){s.charge=Math.max(100,s.charge);drop('food',x-75,c.max-27);}
          if(i===1||i===3||i===5){
            const bike=i===3,riders=(bike?[b]:[b,d]).filter(Boolean);
            for(const e of riders)e.entering=true;
            s.traffic.push({x:x+550,target:x,y:b.y,t:1.55,bike,riders});
            emit(bike?'assault-moto':'assault-car');
          }
          if(i===4||i===6){s.echo={x:x-157,t:1.7};emit('pascalz-glimpse');}
        }
      }
      if(s.nextWave===starts.length&&s.enemies.every(e=>e.hp===0)){s.finish=1.35;s.outcome='victory';}
    }else if(phase==='false-climax'){
      if(s.t>4&&(alive<3||s.t>10.2)){
        s.outcome='interrupted';s.finish=1.4;s.shots=[];s.pulses=[];
        for(const e of s.enemies)if(e.hp>0){e.hp=0;e.dead=.001;burst(e.x,e.y-33,'#c389ff',14);}
        emit('pascalz-interrupt');
      }
    }else if(alive===0&&phase==='road'){
      if(!s.go){s.go=true;sayOnce('go',[['Evy','Prendiamo una delle loro auto.']]);}
      if(s.p.x>c.width-117){s.finish=.75;s.outcome='victory';}
    }else if(alive===0&&phase==='aurora'){
      if(!s.go){s.go=true;sayOnce('go',[['Ignazio','La porta! Torniamo indietro.']]);}
      if(s.p.x<149){s.finish=.75;s.outcome='victory';}
    }
  }
  function inputStep(dt,input,edge){
    const p=s.p;
    p.cd=Math.max(0,p.cd-dt);p.hit=Math.max(0,p.hit-dt);p.protect=Math.max(0,p.protect-dt);p.poseTime=Math.max(0,p.poseTime-dt);
    s.gesture=Math.max(0,s.gesture-dt);
    if(input.guardReady){s.gesture=Math.max(s.gesture,.17);}
    if(edge.twp){s.pending=null;activate(input);}
    else if(edge.grab||((edge.a||edge.b)&&input.a&&input.b)){
      s.pending=null;strike('grab');
    }else if(!input.guardReady&&(edge.a||edge.b))s.pending={key:edge.b?'heavy':'light',t:.055};
    if(s.pending&&(s.pending.t-=dt)<=0){strike(s.pending.key);s.pending=null;}
    const hx=Number(!!input.right)-Number(!!input.left),vy=Number(!!input.down)-Number(!!input.up);
    p.moving=false;
    if(p.hit>0||s.gesture>.12)return;
    if(hx&&p.poseTime<=.08)p.dir=hx>0?1:-1;
    const speed=(c.player==='evy'?185:172)*(p.poseTime>0?.47:1);
    const n=hx&&vy&&!isDuel?Math.SQRT1_2:1, wall=phase==='assault'&&s.enemies.some(e=>e.hp>0)?s.gate:c.width-34;
    if(hx){p.x=clamp(p.x+hx*speed*dt*n,35,wall);p.moving=true;}
    if(vy&&!isDuel){p.y=clamp(p.y+vy*speed*.67*dt*n,c.min,c.max);p.moving=true;}
  }
  // The partner has independent coordinates, goals, attack timing and animation. 
  // Its attack cadence is intentionally slower than the player's; it cannot clear distant waves alone.
  function supportStep(a,p,dt){
    if(a.rift){
      const r=a.rift;r.t=Math.max(0,r.t-dt);
      if(r.mode==='leave'){
        const remain=Math.max(dt,r.t+dt);
        a.x+=(r.x-a.x)*Math.min(1,dt/remain);a.y=r.y;a.moving=true;
        a.fade=clamp(r.t/.26,0,1);
        if(r.t<=0){a.hidden=true;a.rift=null;a.fade=0;a.moving=false;}
      }else{
        a.fade=clamp(1-r.t/.45,0,1);a.hidden=false;
        if(r.t<=0){a.rift=null;a.fade=1;a.writing=false;a.moving=false;}
      }
      return;
    }
    const min=Math.max(35,s.camera+35),max=Math.min(c.width-35,s.camera+W-35);
    const x=clamp(p.x-p.dir*90,min,max),y=clamp(p.y+26,c.min,c.max);
    if(a.hidden){
      if(s.cast<=0){a.x=x;a.y=y;a.rift={x,y,mode:'return',t:.46,total:.46};a.hidden=false;}
      return;
    }
    // A separate reserved place behind and to the side, not a glued sprite.
    // The writer is deliberately noncombatant and never affects enemy HP.
    const dx=x-a.x,dy=y-a.y,dir=Math.sign(dx);
    if(Math.abs(dx)>23){a.x+=dir*Math.min(Math.abs(dx),128*dt);a.dir=dir;a.moving=true;}
    if(Math.abs(dy)>12){a.y+=Math.sign(dy)*Math.min(Math.abs(dy),76*dt);a.moving=true;}
  }
  function allyStep(dt){
    const a=s.ally;if(!a)return;
    const p=s.p;
    a.cd=Math.max(0,a.cd-dt);a.poseTime=Math.max(0,a.poseTime-dt);a.hit=Math.max(0,a.hit-dt);a.moving=false;
    if(a.support){supportStep(a,p,dt);return;}
    const candidates=s.enemies.filter(e=>e.hp>0&&!e.entering&&Math.abs(e.x-p.x)<350);
    const dist=e=>Math.hypot(e.x-a.x,(e.y-a.y)*1.5);
    const e=candidates.sort((x,y)=>dist(x)-dist(y))[0];
    const targetX=e?clamp(e.x-(e.x>a.x?54:-54),35,c.width-35):clamp(p.x-p.dir*90,35,c.width-35);
    const targetY=e?clamp(e.y+((e.serial%2)?8:-8),c.min,c.max):clamp(p.y+26,c.min,c.max);
    if(a.hit>0)return;
    if(a.poseTime<=.08){
      const dx=targetX-a.x,dy=targetY-a.y;
      if(Math.abs(dx)>9){a.x+=Math.sign(dx)*Math.min(Math.abs(dx),145*dt);a.moving=true;}
      if(Math.abs(dy)>5){a.y+=Math.sign(dy)*Math.min(Math.abs(dy),108*dt);a.moving=true;}
      if(e)a.dir=e.x>=a.x?1:-1;else if(Math.abs(dx)>9)a.dir=Math.sign(dx);
    }
    if(e&&a.cd<=0&&Math.abs(e.x-a.x)<84&&Math.abs(e.y-a.y)<32&&(!e.hood||e.cd<=.35||Math.abs(e.x-a.x)<=58)){
      a.cd=.84+(a.attacks%3)*.10;a.attacks++;setPose(a,a.attacks%3===0?'heavy':'light',.32);a.moving=false;
      damageE(e,a.id==='evy'?14:10,{knock:a.attacks%3===0});
    }
    a.x=clamp(a.x,Math.max(35,s.camera+28),Math.min(c.width-35,s.camera+W-28));a.y=clamp(a.y,c.min,c.max);
  }
  function fixed(dt,input,edge){
    s.t+=dt;
    for(const f of s.floats){f.t-=dt;f.y-=25*dt;}
    s.floats=s.floats.filter(f=>f.t>0);
    for(const q of s.bursts){q.t-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=78*dt;}
    s.bursts=s.bursts.filter(q=>q.t>0);
    for(const e of s.enemies)if(e.dead)e.dead+=dt;
    if(s.echo&&(s.echo.t-=dt)<=0)s.echo=null;
    for(const v of s.traffic){
      v.t-=dt;
      if(v.t>.51){v.x+=(v.target-v.x)*Math.min(1,dt*4.4);}
      if(v.t<=.51&&!v.left){
        v.left=true;
        for(const e of v.riders){e.entering=false;e.cd=Math.max(e.cd,.46);burst(e.x,e.y-3,'#9b93a9',4);}
      }
    }
    if(s.traffic.length>9)s.traffic.shift();
    for(const i of s.items)if(i.h>0){i.x=clamp(i.x+i.vx*dt,12,c.width-12);i.h=Math.max(0,i.h+i.vh*dt);i.vh-=400*dt;}
    if(s.finish>0){
      if((s.finish-=dt)<=0){
        s.done=true;onDone({phase,hp:s.p.hp,attempts:s.attempts,elapsed:s.t,outcome:s.outcome});
      }
      return;
    }
    if(s.defeat>0){
      if((s.defeat-=dt)<=0){s.defeat=.001;if(edge.a||edge.b||edge.twp){reset();}else s.defeat=.001;}
      return;
    }
    if(s.portal&&(s.portal.t-=dt)<=0)s.portal=null;
    s.cast=Math.max(0,s.cast-dt);
    inputStep(dt,input,edge);
    allyStep(dt);
    const p=s.p;
    for(const e of s.enemies){
      if(!e.hp||e.entering)continue;
      e.damageLock=Math.max(0,(e.damageLock??0)-dt);e.hit=Math.max(0,e.hit-dt);e.cd=Math.max(0,e.cd-dt);e.motion=Math.max(0,e.motion-dt);e.slow=Math.max(0,e.slow-dt);
      if(e.hit>.02)continue;
      if(e.id==='guardiano')guardian(e,dt);
      else if(e.id==='handler')beastHandler(e,dt);
      else if(e.id==='pascalz')pascal(e,dt);
      else regular(e,dt);
      e.x=clamp(e.x,36,c.width-36);e.y=clamp(e.y,c.min,c.max);
    }
    for(const b of s.pulses){
      b.t-=dt;
      if(b.type==='beam'&&!b.victim&&((p.x-b.x)*b.dir>=0)&&Math.abs(p.y-b.y)<19&&p.protect<=0){
        b.victim=true;damageP(24,{x:b.x});
      }
    }
    s.pulses=s.pulses.filter(b=>b.t>0);
    for(const b of s.shots){
      b.x+=b.vx*dt;b.life-=dt;
      if(b.player){
        const hit=s.enemies.find(e=>e.hp>0&&!e.entering&&Math.abs(e.x-b.x)<22&&Math.abs(e.y-b.y)<23);
        if(hit){damageE(hit,b.damage,{knock:false});b.life=0;}
      }else if(Math.abs(p.x-b.x)<17&&Math.abs(p.y-b.y)<18){damageP(b.damage,b);b.life=0;}else if(s.ally&&!s.ally.support&&!s.ally.hidden&&Math.abs(s.ally.x-b.x)<17&&Math.abs(s.ally.y-b.y)<18){hitAlly(b);b.life=0;}
    }
    s.shots=s.shots.filter(q=>q.life>0&&q.x>0&&q.x<c.width);
    script();
    const target=clamp(p.x-462,0,c.width-W);
    s.camera+=(target-s.camera)*Math.min(1,dt*10);
  }
  function update(dt,input={}){
    if(s.done)return;
    const inp={...input};
    const edge={a:!!(input.aPressed||input.a&&!previous.a),b:!!(input.bPressed||input.b&&!previous.b),twp:!!(input.twpPressed&&!previous.twpPressed),
      grab:!!(input.grabPressed||input.a&&input.b&&!(previous.a&&previous.b))};
    previous=inp;dt=clamp(Number(dt)||0,0,.065);acc+=dt;
    for(const k of Object.keys(edge))if(edge[k])pendingEdge[k]=true;
    while(acc>=STEP){
      acc-=STEP;const use=pendingEdge;pendingEdge={};fixed(STEP,inp,use);if(s.done)break;
    }
  }
  function frame(a,player){
    if(a.dead)return Math.min(20,17+Math.floor(a.dead*11));
    if(a.hit>.04)return a.hit>.115?15:16;
    if(player){
      if(a.pose==='ko'&&s.defeat>0)return Math.min(20,17+Math.floor((1.05-s.defeat)*11));
      if(a===s.p&&s.gesture>0||a.pose==='guard'&&a.poseTime>0)return 23;
      if(a.pose==='heavy'&&a.poseTime>0)return [11,12,13,14][clamp(Math.floor((1-a.poseTime/Math.max(.4,a.cd))*4),0,3)]??13;
      if(a.pose==='light'&&a.poseTime>0)return a.poseTime>.16?8:a.poseTime>.08?9:10;
      if(a.moving)return 2+Math.floor(s.t*14)%6;
    }else{
      if(a.wind>0)return a.plan==='prayer'?23:a.wind>.26?11:12;
      if(a.cd>(a.id==='pascalz'?1.46:1.1)&&a.attacks)return 13;
      if(a.motion>0)return 2+Math.floor((s.t+a.serial*.09)*12)%6;
    }
    return Math.floor(s.t*2)%2;
  }
  function portalDraw(ctx,x,y,t,height=93,active=true){
    const alpha=clamp(t*3,0,1);
    ctx.save();ctx.globalAlpha*=alpha*(active?1:.75);
    box(ctx,x-21,y-height,42,height,'#0d1020','#c7b2ff');
    box(ctx,x-17,y-height+4,34,height-8,'#1c112a','#8060d6');
    for(let i=0;i<6;i++)line(ctx,x-16,y-height+11+i*12,x+16,y-height+8+i*12,'#3b286a',1);
    line(ctx,x-22,y-height,x+21,y-height,'#e1ccff',2);line(ctx,x+22,y-height,x+22,y,'#b98eff',2);ctx.restore();
  }
  function carShape(ctx,x,y,bike=false){
    ctx.save();ctx.translate(x,y);
    ctx.beginPath();ctx.fillStyle='#0a0a13a0';ctx.ellipse(0,6,bike?41:70,8,0,0,2*Math.PI);ctx.fill();
    function wheel(wx,r){ctx.beginPath();ctx.fillStyle='#111525';ctx.strokeStyle='#656783';ctx.arc(wx,0,r,0,2*Math.PI);ctx.fill();ctx.stroke();ctx.beginPath();ctx.fillStyle='#8387a2';ctx.arc(wx,0,r*.39,0,2*Math.PI);ctx.fill();}
    if(bike){
      wheel(-32,13);wheel(31,13);
      line(ctx,-31,0,-12,-23,'#8796b7',5);line(ctx,31,0,4,-18,'#596797',5);line(ctx,-28,-1,30,-1,'#4d6ff3',6);
      box(ctx,-16,-25,23,10,'#4d63ba','#b1b8df');box(ctx,4,-20,17,5,'#26233a');box(ctx,-39,-18,8,4,'#f9d999');
    }else{
      ctx.beginPath();ctx.moveTo(-74,-6);ctx.lineTo(-72,-21);ctx.lineTo(-45,-28);ctx.lineTo(-25,-46);ctx.lineTo(28,-46);ctx.lineTo(47,-28);ctx.lineTo(70,-24);ctx.lineTo(73,-5);ctx.closePath();
      const p=ctx.createLinearGradient(0,-46,0,1);p.addColorStop(0,'#7685b8');p.addColorStop(.4,'#3a4b83');p.addColorStop(1,'#242947');
      ctx.fillStyle=p;ctx.strokeStyle='#8c95b4';ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.moveTo(-36,-29);ctx.lineTo(-22,-42);ctx.lineTo(24,-42);ctx.lineTo(39,-29);ctx.closePath();ctx.fillStyle='#171e34';ctx.fill();
      line(ctx,2,-42,2,-8,'#7986ab',1);line(ctx,-41,-21,48,-21,'#718dfa',2);box(ctx,-72,-19,10,5,'#ffdea4');box(ctx,64,-19,7,5,'#ec8596');
      wheel(-49,13);wheel(46,13);
    }
    ctx.restore();
  }
  function optionalActor(ctx,id,x,y,opts){
    if(drawActor){drawActor(ctx,id,x,y,opts);return;}
    // Inspection harness fallback only; integration injects the approved art renderer.
    const color=id==='evy'?'#b82f63':id==='ignazio'?'#a9b5b5':id==='guardiano'?'#dcdbe7':id==='bestia'?'#a32245':id==='pascalz'?'#665981':'#344771';
    const lean=opts.frame>=8&&opts.frame<=14?opts.facing*11:0;
    const size=id==='handler'||id==='pascalz'?102:id==='bestia'?46:75;
    if(opts.frame>=17&&opts.frame<=20)box(ctx,x-39,y-16,78,16,color,'#161520');
    else{box(ctx,x-16+lean,y-size+22,32,size-22,color,'#15141c');box(ctx,x-12+lean,y-size,24,24,'#baa597','#15141c');}
  }
  function draw(ctx,w=W,h=H){
    ctx.save();ctx.scale(w/W,h/H);
    if(drawBackdrop)drawBackdrop(ctx,phase,W,H,s.camera);else{
      box(ctx,0,0,W,H,'#151420');box(ctx,0,346,W,194,'#28293a');
      for(let y=385;y<540;y+=31)line(ctx,0,y,W,y,'#3b3d51',1);
    }
    ctx.save();ctx.translate(-s.camera,0);
    if(s.echo){
      ctx.save();ctx.globalAlpha=Math.min(.32,s.echo.t*.2);optionalActor(ctx,'pascalz',s.echo.x,c.min-35,{facing:-1,frame:0,scale:.69,opacity:.32});ctx.restore();
    }
    if(s.ally?.rift){const r=s.ally.rift;portalDraw(ctx,r.x,r.y,Math.min(.5,r.t+.14),105,true);}
    if(s.portal)portalDraw(ctx,s.portal.x,s.portal.y,s.portal.t,s.portal.h,!s.portal.spent);
    for(const b of s.pulses)if(b.type==='gate')portalDraw(ctx,b.x,b.y,b.t);
    if(phase==='road'){
      const rombo=s.enemies.find(a=>a.id===ids[9]);
      if(rombo)carShape(ctx,rombo.x,rombo.y+3);
    }
    for(const v of s.traffic)carShape(ctx,v.x,v.y,v.bike);
    for(const i of s.items){
      if(i.pickable&&i.type!=='crate'){ctx.globalAlpha=.27+Math.sin(s.t*4)*.1;box(ctx,i.x-12,i.y-8,24,13,'#6c7395');ctx.globalAlpha=1;}
      drawSymbol(ctx,i.type,i.x,i.y-i.h,1);
    }
    const p=s.p, team=[...s.enemies.filter(e=>!e.entering&&e.dead<.83&&(e.hp>0||e.dead)).map(e=>[e,false]),[p,true],...(s.ally&&!s.ally.hidden?[[s.ally,true]]:[])].sort((a,b)=>a[0].y-b[0].y);
    for(const [a,player] of team){
      const x=a.x,y=a.y, up=a.hood?29:0,fr=frame(a,player), boss=['guardiano','pascalz','handler'].includes(a.id);
      if(a.dead&&a.id==='guardiano'){
        for(let i=0;i<16;i++){
          const alpha=clamp(1.1-a.dead,0,.95);
          ctx.globalAlpha=alpha;
          label(ctx,((i+Math.floor(s.t*13))%2).toString(),x+Math.cos(i*2.2)*47,y-40-i*3-a.dead*54,'#63b4ff','center',15);
        }
        ctx.globalAlpha=1;continue;
      }
      if(a.id==='handler'&&!s.petOut){
        const bx=x-64, by=y+10;
        optionalActor(ctx,'bestia',bx,by,{facing:-1,frame:0,scale:.78});line(ctx,x-24,y-49,bx+19,by-26,'#a6a7ba',3);
      }
      if(a===p&&s.cast>0){const r=33+Math.sin(s.t*18)*5;ctx.beginPath();ctx.strokeStyle='#c285ff';ctx.ellipse(x,y-9,r,8,0,0,2*Math.PI);ctx.stroke();}
      if(!a.dead&&(!a.support||a.fade>.2)){
        ctx.beginPath();ctx.fillStyle='#0c0f1b85';ctx.ellipse(x,y+3,boss?38:30,boss?8:6,0,0,Math.PI*2);ctx.fill();
      }
      ctx.save();
      if(a.support)ctx.globalAlpha=a.fade;
      if(a.dead)ctx.globalAlpha=clamp(1.21-a.dead,.09,1);
      if(player&&a.protect>0&&a.hit<=0&&!s.finish&&Math.floor(s.t*25)%2===0)ctx.globalAlpha=.72;
      optionalActor(ctx,a.id,x,y-up,{facing:a.dir,frame:fr,scale:a.id==='pascalz'?1.22:a.id==='bestia'?1.04:a.id==='handler'?1.25:a.id==='guardiano'?1.16:1});
      ctx.restore();
      if(!player&&!a.dead&&a.range&&(a.style==='blaster'||a.style==='rifle'||a.style==='alien'))drawSymbol(ctx,a.style,x+a.dir*25,y-up-59,.57);
      if(a===p&&p.arm)drawSymbol(ctx,p.arm.type,x+a.dir*25,y-36,.77);
      if(!player&&!a.dead&&!boss&&((a.hp<a.maxHP)||a.type==='rombo'||a.type==='captain')){
        progress(ctx,a.hp/a.maxHP,x-25,y-up-96,50,5,a.type==='captain'?COBALT:'#e96f77');
        if(a.type==='rombo')label(ctx,'ROMBO',x,y-up-101,WHITE,'center',11);
      }
      if(!player&&!a.dead&&a.wind>0){
        const tele=a.plan==='beam'||a.plan==='prayer';
        const ac=a.plan==='prayer'?'#e4dbff':'#ef9baa';
        const cx=x+a.dir*(tele?25:13),cy=y-up-(tele?60:43);
        if(tele) {
          ctx.save();ctx.globalAlpha=.58+.29*Math.sin(s.t*31);ctx.beginPath();ctx.fillStyle=ac;ctx.arc(cx,cy,7+Math.sin(s.t*21)*3,0,2*Math.PI);ctx.fill();ctx.restore();
          if(a.plan==='beam')line(ctx,cx,cy,cx+a.dir*500,cy,'#e7b6ff78',2);
        }else box(ctx,cx-3,cy-3,6,6,ac);
      }
    }
    for(const b of s.pulses)if(b.type==='beam'){
      const e=b.x+b.dir*800;
      ctx.save();ctx.globalAlpha=clamp(b.t*7,0,1);
      line(ctx,b.x,b.y-38,e,b.y-38,'#b951ff',24);
      line(ctx,b.x,b.y-38,e,b.y-38,'#ffd9fc',10);
      let head=clamp(b.x+b.dir*(.38-b.t)*2240,0,c.width);
      ctx.beginPath();ctx.fillStyle='#fff0c2';ctx.arc(head,b.y-38,17,0,2*Math.PI);ctx.fill();ctx.restore();
    }
    for(const b of s.shots){
      const col=b.type==='alien'?'#80eff3':b.type==='pen'?'#b69eff':'#ffe6b4';
      line(ctx,b.x,b.y-b.h,b.x-Math.sign(b.vx)*(b.type==='pen'?17:24),b.y-b.h,col,b.type==='pen'?4:3);
      box(ctx,b.x-2,b.y-b.h-2,4,4,col);
    }
    for(const a of s.bursts){ctx.globalAlpha=clamp(a.t*4,0,1);box(ctx,a.x,a.y,3,3,a.color);}
    ctx.globalAlpha=1;
    for(const a of s.floats){ctx.globalAlpha=clamp(a.t*4,0,1);label(ctx,a.text,a.x,a.y,a.color,'center',15);}
    ctx.globalAlpha=1;
    if(s.go){const dest=phase==='aurora'?127:c.width-95;label(ctx,phase==='aurora'?'←  GO':'GO  →',dest,c.min-112,YELLOW,'center',29);}
    ctx.restore();
    const boss=targetBoss(),showTwp=phase==='guardiano'||phase==='assault'||isDuel;
    label(ctx,c.player==='evy'?'EVY':'IGNAZIO',24,35,YELLOW,'left',15);progress(ctx,p.hp/c.maxHP,24,42,184,12,'#e56b79');
    if(boss){label(ctx,boss.name.toUpperCase(),W-24,35,'#e7ddff','right',15);progress(ctx,boss.hp/boss.maxHP,W-272,42,248,12,boss.id==='pascalz'?'#9b69f7':'#6a8fff');}
    if(s.ally&&!s.ally.support){label(ctx,s.ally.id.toUpperCase()+' · ALLEATO',24,73,'#b3eaf7','left',13);}
    if(showTwp){
      const active=s.cast>0||!!s.portal;
      label(ctx,active?(s.cast>0?'TWP  ·  EVY':'TWP  ·  VARCO'):(s.charge>=99.99?'TWP  ·  PRONTA':'TWP'),24,77,active?'#ecc4ff':'#d0bee9','left',13);
      progress(ctx,s.cast>0?s.cast/5.4:s.portal?s.portal.t/4.9:s.charge/100,24,83,133,8,active?'#d993ff':'#9561ff');
      if(s.ally?.writing)label(ctx,'IGNAZIO · SCRIVE',24,102,'#b3eaf7','left',14);
      else if(canCombo())label(ctx,s.gesture>0?'A, RILASCIA, POI B':'GIRO COMPLETO · A POI B',24,102,'#e4cbff','left',14);
    }
    if(p.arm)label(ctx,descriptions[p.arm.type]+'  ×'+p.arm.ammo,24,showTwp?126:s.ally?96:77,'#fff2c1','left',14);
    if(s.defeat>.0){
      box(ctx,0,0,W,H,'#08091494');label(ctx,'EVY E IGNAZIO',W/2,H/2-19,WHITE,'center',26);
      label(ctx,'A  ·  Riprova il riquadro',W/2,H/2+20,YELLOW,'center',18);
    }
    ctx.restore();
  }
  function snapshot(){
    return{phase,time:s.t,camera:s.camera,hp:s.p.hp,p:{...s.p,arm:s.p.arm?{...s.p.arm}:null},charge:s.charge,cast:s.cast,castMode:s.castMode,portal:s.portal?{...s.portal}:null,attempts:s.attempts,
      ally:s.ally?{...s.ally,rift:s.ally.rift?{...s.ally.rift}:null}:null,twpAvailable:canCombo(),enemies:s.enemies.map(e=>({id:e.id,name:e.name,x:e.x,y:e.y,hp:e.hp,maxHP:e.maxHP,wind:e.wind,plan:e.plan??null,type:e.type,style:e.style,slow:e.slow,attacks:e.attacks,entering:!!e.entering})),
      items:s.items.map(i=>({...i})),pulseTypes:s.pulses.map(p=>p.type),nextWave:s.nextWave,bossStarted:s.bossStarted,go:s.go,defeated:s.defeat>0,done:s.done,outcome:s.outcome};
  }
  reset();return{update,draw,snapshot,reset,canCombo};
}
