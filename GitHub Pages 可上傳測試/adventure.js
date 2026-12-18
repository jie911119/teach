'use strict';
// 動畫只讀取已確認的課堂進度。翻頁、重播或收回都不用等動畫播完。
const Adventure=(()=>{
  let previous={},clockHandle,drag=null;
  const reduced=()=>!effectsOn(s);
  const one=selector=>document.querySelector(selector);
  const all=selector=>Array.from(document.querySelectorAll(selector));
  function motion(node,frames,duration,delay=0,easing='ease-out'){
    if(!node||reduced())return;
    return node.animate(frames,{duration,delay,easing,fill:'backwards'});
  }
  const pop=(el,delay=0)=>motion(el,[{transform:'scale(.78)'},{transform:'scale(1.08)',offset:.65},{transform:'none'}],420,delay);
  // 從接觸點向兩邊拋出碎石，慶祝時換成樹葉和星光。
  function burst(el,mode='gold',amount=22,delay=0){
    if(!el||reduced())return;
    const dust=mode==='dust',wide=mode==='forest';
    const r=el.getBoundingClientRect();
    const unit=Math.min(innerWidth/1550,innerHeight/850);
    const layer=document.createElement('div');
    layer.className='forestBurst';layer.setAttribute('aria-hidden','true');
    document.body.append(layer);
    const palette=dust?['#98715a','#68594a','#dec69d','#81786b','#ffc55b']:['#ffde69','#ffb653','#8ac764','#f57750','#fff6b6','#3fb497'];
    for(let i=0;i<amount;i++){
      const piece=document.createElement('i'),dir=i%2?1:-1;
      const x=r.left+r.width*(.5+dir*(dust ? .32 : wide ? .39 : .15)),y=r.top+r.height*(dust ? .83 : wide ? .72 : .45);
      const size=(dust?11:13)+Math.random()*(wide?29:18);
      const speed=unit*(dust?65:wide?315:145)*(.35+Math.random());
      const fall=unit*(dust?140:wide?620:245);
      const dx=dir*unit*(dust?210:wide?275:155)*(.12+Math.random());
      const spin=(100+Math.random()*390)*dir;
      piece.className=dust?(i%3?'chip':'puff'):(i%3?'leaf':'flare');
      piece.style.cssText=`left:${x}px;top:${y}px;width:${size*unit}px;height:${size*unit}px;background:${palette[i%palette.length]}`;
      layer.append(piece);
      const path=Array.from({length:13},(_,frame)=>{
        const t=frame/12,dy=fall*t*t-2*speed*t;
        return {transform:`translate(${dx*t}px,${dy}px) rotate(${spin*t}deg) scale(${dust&&!(i%3)?1+t*3:1-.3*t})`,opacity:(dust&&!(i%3) ? .52 : 1)*Math.min(1,(1-t)*3.2)};
      });
      piece.animate(path,{duration:(dust?520:wide?1680:960)*(.7+Math.random()*.45),delay:delay+Math.random()*90,fill:'forwards',easing:'linear'}).onfinish=()=>{piece.remove();if(!layer.childElementCount)layer.remove()};
    }
  }
  function boulder(src){
    const mark=`<svg class="goldVein" viewBox="0 0 1000 440" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M115 113 208 77 M142 285 265 260 307 325 M214 91 276 123 250 182 M841 113 903 145"/>
      <path d="M761 105 700 185 759 222 M824 285 759 222 796 332 M736 345 808 369 M107 322 168 350"/></svg>`;
    const lights=Array.from({length:3},(_,i)=>`<i class="${s.rock>i?'on':''}">${icon('paw')}</i>`).join('');
    return button('reveal',`<span class="ground"></span><span class="boulder"><img draggable="false" src="${src}" alt="">${mark}
      <span class="rockWords">${zy('一起推！')}</span><span class="rockCount"><span class="pawLights">${lights}</span><b>${s.rock} / 3</b></span></span>`,'rockButton push'+s.rock,'一起推石頭 '+s.rock+' / 3');
  }
  function pushRock(oldPaper){
    const hits=s.rock,final=hits===3;
    if(!hits||previous.page!==2||previous.rock>=hits||reduced())return;
    const page=$('page');
    if(final&&oldPaper){
      oldPaper.classList.add('rockExit');oldPaper.setAttribute('aria-hidden','true');oldPaper.inert=true;
      page.append(oldPaper);
      const c=oldPaper.querySelector('.rockCount b');
      if(c)c.textContent='3 / 3';
      oldPaper.querySelectorAll('.pawLights i').forEach(e=>e.classList.add('on'));
      oldPaper.style.clipPath='inset(0 -60% 0 -60%)';
      oldPaper.querySelector('.heading').animate([{opacity:1},{opacity:0}],{duration:185,fill:'forwards'});
      motion(oldPaper,[{opacity:1},{opacity:1,offset:.68},{opacity:0}],1260,0,'linear').onfinish=()=>oldPaper.remove();
    }
    const rock=page.querySelector('.boulder');
    if(!rock)return;
    // 每一格依序是時間、左右位移、上下位移、傾角和比例。落地後左右回擺逐漸收小。
    const poses=[
      [],
      [[0,0,0,0],[.13,-11,1,-12,.96],[.31,17,2,18,.88],[.49,-14,2,-15,.93],
       [.65,10,1,11,.98],[.79,-6,0,-7],[.91,4,0,5],[1,2,0,2]],
      [[0,2,0,2],[.105,13,2,14,.94],[.25,-20,2,-22,.82],[.39,0,-19,0,.82],
       [.53,20,2,22,.82],[.67,-15,2,-16,.92],[.8,10,1,10,.98],[.91,-6,0,-7],[1,-2,0,-2]],
      [[0,-2,0,-2],[.105,15,2,17,.9],[.22,-21,1,-23,.82],[.335,19,1,21,.84],
       [.46,-23,0,-26,.78],[.58,8,-12,9,.86],[.69,41,-17,44,.75],[.84,94,-8,109,.59],[1,178,2,194,.57]]
    ];
    const duration=[0,940,1150,1260][hits];
    const portrait=rock.parentElement.clientWidth<rock.offsetWidth*1.1;
    const travel=portrait ? .54 : Math.min(1,(rock.parentElement.clientWidth/rock.offsetWidth-.88)*2.3);
    const frames=poses[hits].map(([offset,x,y,a,scale=1])=>{
      const swinging=offset>0&&offset<1&&(!final||offset<=.46);
      if(swinging){
        x*=travel;
        if(portrait){a*=1.22;scale*=.94;if(y<0)y*=1.9;}
        else if(y>0)y*=.25;
      }
      return {offset,transform:`translate(${x}%,${y}%) rotate(${a}deg) scale(${scale})`,
        easing:final&&offset>=.46?'linear':'cubic-bezier(.36,0,.58,1)'};
    });
    rock.getAnimations().forEach(a=>a.cancel());
    motion(rock,frames,duration,0,'linear');
    const shadow=frames.map(({offset,easing},i)=>{
      const airborne=hits===2&&offset===.39,rolling=final&&offset>=.58;
      const x=poses[hits][i][1]*(rolling?1:travel);
      return {offset,easing,opacity:airborne ? .24 : rolling ? .1 : 1,
        transform:`translateX(${x}%) scaleX(${airborne ? .58 : rolling ? .45 : 1})`};
    });
    motion(page.querySelector('.ground'),shadow,duration,0,'linear');
    const area=page.querySelector('.rockButton');
    burst(area,'dust',hits===1?25:40,[0,245,570,525][hits]);
    if(final){
      motion(page.querySelector('.hero'),[{opacity:0,transform:'scale(.76)'},{opacity:1,transform:'scale(1.05)',offset:.78},{opacity:1,transform:'scale(1)'}],670,810);
      burst(page,'forest',90,930);
    }else pop(page.querySelector('.pawLights .on:last-child')||page.querySelectorAll('.pawLights i')[hits-1],320);
  }
  function thud(){
    if(!s.sound||viewer)return;
    try{
      const ctx=play.ctx??=new AudioContext();
      if(ctx.state==='suspended')ctx.resume();
      const rumble=(delay,weight)=>{
        const start=ctx.currentTime+delay;
        const osc=ctx.createOscillator(),amp=ctx.createGain();
        osc.type='triangle';osc.frequency.setValueAtTime(162,start);osc.frequency.exponentialRampToValueAtTime(46,start+.25);
        amp.gain.setValueAtTime(.001,start);amp.gain.linearRampToValueAtTime(weight,start+.018);amp.gain.exponentialRampToValueAtTime(.001,start+.38);
        osc.connect(amp);amp.connect(ctx.destination);osc.start(start);osc.stop(start+.4);
      };
      rumble(0,.15);rumble(s.rock===2 ? .61 : .29,.13);
      if(s.rock===3){rumble(.58,.095);play([392,523,659,784,1046],.82);}
    }catch{}
  }
  function mystery(i){
    return button('peek',pic(i,'hiddenFriend')+'<canvas aria-hidden="true" width="480" height="480"></canvas>'+txt('擦一擦','span','rubLabel'),'mystery veil','擦一擦，找線索');
  }
  function paintVeil(){
    const veil=one('.veil');
    if(!veil)return;
    const canvas=veil.querySelector('canvas');
    veil.mask=Scratch.paint(canvas);
    s.rubs.forEach(veil.mask.dab);
    if(viewer)return;
    let at=0;
    Scratch.bind(veil,canvas,{
      enabled:()=>veil.isConnected,
      stroke(dots){
        addMarks(veil,dots);
        if(veil.isConnected&&performance.now()-at>110){at=performance.now();publish();}
      },
      end:()=>{if(veil.isConnected)publish()}
    });
  }
  function addMarks(veil,dots){
    const before=s.rubs.length;
    for(const dot of dots){
      if(veil.mask.dab(dot))s.rubs.push(dot);
      if(veil.mask.full){perform('reveal');return false;}
    }
    return s.rubs.length!==before;
  }
  function remoteRub(data){
    const veil=one('.veil');
    if(viewer||!veil?.mask||P(s.page).kind!=='guess'||getItems(s).length||
       data.page!==s.page||data.round!==s.rubRound||!Array.isArray(data.dots)||data.dots.length>128)return;
    if(addMarks(veil,data.dots))publish();
  }
  // 觀看端收到新筆跡時保留文字和原畫布，只補上新擦開的部分。
  function updateVeil(dots){
    const veil=one('.veil');
    if(!veil?.mask)return false;
    dots.forEach(veil.mask.dab);
    return true;
  }

  function matchBoard(){
    const done=s.pairs.length===4;
    const text=done?'全部送回家了！':s.miss!=null?'再想一想，送給誰呢？':s.pickedGift==null?'先點寶物，再點主人。':animals[s.pickedGift].gift+'要送給誰呢？';
    const gifts=giftOrder.map((i,j)=>{
      const found=s.pairs.includes(i);
      return button('pickGift',`<span class="tokenArt">${found?icon('tick'):treasure(i)}</span>${txt(animals[i].gift,'b')}`,
        'giftPick'+(found?' matched':s.pickedGift===i?' chosen':''),`${j+1} ${animals[i].gift}${found?'，已送回':''}`,i);
    });
    const friends=animals.map((a,i)=>{
      const found=s.pairs.includes(i);
      return button('give',pic(i,'recipient')+txt(a.name,'b')+(found?treasure(i):''),
        'recipientBox a'+i+(found?' matched':s.miss===i?' retry':''),`${i+1} ${a.name}${found?'，已收到':''}`,i);
    });
    return wrap('寶物配對',`<div class="pairGame"><div class="tokenRow">${gifts.join('')}</div>
      <div class="friendRow">${friends.join('')}</div></div>`,text);
  }
  function cancelDrag(){
    if(drag){drag.ghost?.remove();drag.target?.classList.remove('near');drag=null;}
  }
  function setupGame(){
    if(!s.match||viewer)return;
    const picks=all('.giftPick'),friends=all('.recipientBox');
    [...picks,...friends].forEach(el=>{
      el.disabled=el.classList.contains('matched');
      if(el.matches('.giftPick'))el.setAttribute('aria-pressed',el.classList.contains('chosen'));
    });
    for(const el of picks){
      el.onpointerdown=e=>{
        if(el.disabled||e.button!==0||!e.isPrimary)return;
        drag={id:e.pointerId,x:e.clientX,y:e.clientY};
        el.setPointerCapture(e.pointerId);
      };
      el.onpointermove=e=>{
        if(drag?.id!==e.pointerId)return;
        if(!drag.ghost){
          if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<9)return;
          drag.ghost=el.querySelector('.gift').cloneNode(true);
          drag.ghost.classList.add('carried');document.body.append(drag.ghost);
        }
        drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';
        drag.target?.classList.remove('near');
        drag.target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.recipientBox:not(.matched)');
        drag.target?.classList.add('near');
      };
      el.onpointerup=e=>{
        if(drag?.id!==e.pointerId)return;
        const dropped=drag.ghost,target=drag.target;
        cancelDrag();
        if(!dropped)return;
        const suppress=ev=>{ev.stopPropagation();el.onclick=null;};
        el.onclick=suppress;
        setTimeout(()=>{if(el.onclick===suppress)el.onclick=null;},150);
        const place=()=>{
          if(!el.isConnected)return;
          if(target)perform('dropGift',4*Number(el.dataset.v)+Number(target.dataset.v));
          else if(s.pickedGift!==Number(el.dataset.v))perform('pickGift',Number(el.dataset.v));
        };
        place();
      };
      el.onlostpointercapture=el.onpointercancel=cancelDrag;
    }
  }
  // 快速拖曳之後，有些觸控瀏覽器會吃掉下一次輕點。只接手原地的單指輕點。
  function touchButtons(){
    for(const el of all('.pairGame button,.adventureBtn,.veil')){
      let start=null;
      el.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null;},{passive:true});
      const moved=f=>!start||!f||Math.hypot(f.clientX-start.clientX,f.clientY-start.clientY)>7;
      el.addEventListener('touchmove',e=>{if(moved(e.touches[0]))start=null;},{passive:true});
      el.addEventListener('touchcancel',()=>{start=null;});
      el.addEventListener('touchend',e=>{
        if(!e.cancelable||e.touches.length||moved(e.changedTouches[0])||el.disabled)return;
        start=null;e.preventDefault();el.click();
      },{passive:false});
    }
  }
  function tools(){
    return hasTimer(P(s.page))?button('timer','<span class="dial"><svg class="watch" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" pathLength="100"/></svg><b>10</b></span><span class="timeWord">想一想</span>','think','想一想，倒數 10 秒 (T)'):'';
  }
  function updateClock(){
    clearTimeout(clockHandle);
    const watch=one('.think');
    if(!watch||!s.timeUntil)return;
    const end=s.timeUntil;
    function tick(){
      if(end!==s.timeUntil||!watch.isConnected)return;
      const remain=Math.max(0,Math.min(end-Date.now(),10000));
      watch.classList.toggle('running',remain>0);
      watch.querySelector('circle').style.strokeDashoffset=remain?100-remain/100:0;
      watch.querySelector('b').textContent=remain?Math.ceil(remain/1000):'10';
      const name=remain?'停止倒數 (T)':'想一想，倒數 10 秒 (T)';
      watch.title=name;watch.setAttribute('aria-label',name);
      if(remain){clockHandle=setTimeout(tick,100);return;}
      if(!viewer)s.timeUntil=0;
      if(Date.now()-end<650){
        if(!viewer)play([659,988]);
        toast('一起分享吧！');pop(watch);
      }
      if(!viewer)publish();
    }
    tick();
  }
  function footer(){
    if(viewer)return '';
    const p=P(s.page);
    const control=(op,name,symbol)=>button(op,icon(symbol)+name,'interact adventureBtn',name);
    if(!reduced()&&encoreLabel(p))return control('again',encoreLabel(p),'spark');
    if(p.kind==='rock'&&s.rock===3)return control('again','再推一次','undo');
    if(p.kind==='guess'&&!getItems(s).length)return control('peek','看線索','spark');
    if(p.kind==='found'){
      if(!s.match)return control('match','寶物配對','paw');
      return '<div class="pairTools">'+control('match','回故事','prev')+'<strong>'+s.pairs.length+' / 4</strong>'+control('again','再玩一次','undo')+'</div>';
    }
    return '';
  }
  // 佈景都附在當頁，隨著換頁或收回一起移除，不用計時器控制進度。
  function ornament(parent,name,x,y,width,svg=''){
    const bit=document.createElement('span');
    bit.className='fx '+name;
    bit.setAttribute('aria-hidden','true');
    bit.style.cssText=`left:${x}%;top:${y}%;width:${width}%`;
    if(svg)bit.innerHTML=svg;
    parent.append(bit);
    return bit;
  }
  function fleeting(bit,frames,ms,delay=0,curve='ease-out'){
    const a=motion(bit,frames,ms,delay,curve);
    if(!a){bit.remove();return;}
    a.onfinish=()=>bit.remove();
  }
  // 封面只建立一組動畫。每一輪結束後，讓元素在透明或畫面外的位置稍作停留。
  function cycle(bit,frames,ms,delay,period,curve='linear'){
    const path=frames.map((frame,i)=>({...frame,
      offset:(frame.offset??i/(frames.length-1))*ms/period,easing:curve
    }));
    if(ms<period)path.push({...frames.at(-1),offset:1});
    bit.animate(path,{duration:period,delay,iterations:Infinity,fill:'backwards'});
  }
  function twinkle(parent,x,y,w,delay,tint='#ffd36a',period=0){
    const star=ornament(parent,'fxStar',x,y,w,icon('spark'));
    star.style.color=tint;
    const frames=[
      {transform:'scale(.1) rotate(-60deg)',opacity:0},
      {transform:'scale(1.1) rotate(0deg)',opacity:1,offset:.48},
      {transform:'scale(0) rotate(80deg)',opacity:0}
    ];
    if(period)cycle(star,frames,1180,delay,period,'ease-in-out');
    else fleeting(star,frames,630,delay,'ease-in-out');
  }
  function glow(parent,color='#e6a12f'){
    const light=ornament(parent,'fxGlow',50,50,100);
    light.style.color=color;
    fleeting(light,[{opacity:0},{opacity:.95,offset:.26},{opacity:0}],960);
  }
  function polish(parent,delay=0){
    const band=ornament(parent,'fxBand',50,50,100);
    cycle(band,[{transform:'translateX(-95%)'},{transform:'translateX(95%)'}],1050,delay,6900,'ease-in-out');
  }
  function dial(loop){
    const compass=one('.compass');
    motion(compass,[
      {transform:'rotate(-210deg) scale(.43)',opacity:.3},
      {transform:'rotate(24deg) scale(1.17)',opacity:1,offset:.65},
      {transform:'rotate(-9deg) scale(.97)',offset:.84},{transform:'none'}
    ],1160);
    if(loop)cycle(compass,[{rotate:'0deg'},{rotate:'360deg'}],26000,1160,26000);
    const crest=one('.crest');
    const shine=(bit,frames,ms,delay)=>loop
      ?cycle(bit,frames,ms*1.28,delay,6900,'ease-out')
      :fleeting(bit,frames,ms,delay);
    for(let i=0;i<2;i++){
      const ring=ornament(crest,'fxOrbit',50,50,32);
      crest.prepend(ring);
      shine(ring,[{transform:'scale(.52)',opacity:0},{opacity:1,offset:.26},{transform:'scale(1.85)',opacity:0}],910,280+i*190);
    }
    for(let i=0;i<8;i++){
      const a=Math.PI*i/4;
      const star=ornament(crest,'fxStar',50,50,i%2?4:7,icon('spark'));
      crest.prepend(star);
      const path=(r,k)=>`translate(${Math.cos(a)*r}px,${Math.sin(a)*r}px) scale(${k})`;
      shine(star,[{transform:path(37,0),opacity:0},{transform:path(85,1.1),opacity:1,offset:.4},{transform:path(125,0),opacity:0}],880,400+i*38);
    }
    if(one('.cover .call'))polish(one('.cover .call'),760);
  }
  function firework(x,y,delay,hue){
    const page=$('page'),spark=ornament(page,'fxRocket',x,y,1.25,icon('spark'));
    spark.style.color=hue;
    fleeting(spark,[{transform:'translateY(295px) scale(.4)',opacity:0},{opacity:1,offset:.32},{transform:'none',opacity:1}],440,delay);
    const spray=ornament(page,'fxSpray',x,y,18);
    spray.style.color=hue;
    // 每束煙火分成內外兩圈，向外散開後才向下飄落。
    for(let i=0;i<20;i++){
      const a=i*18,inner=i%2;
      const part=ornament(spray,inner?'fxStar':'fxRay',50,50,inner?9:2.4,inner?icon('spark'):'');
      const trajectory=(r,fall,k)=>`translateY(${fall}px) rotate(${a}deg) translateY(-${r}px) scale(${k})`;
      const radius=(inner?64:106)+(i%3)*7;
      motion(part,[
        {transform:trajectory(0,0,.2),opacity:0},
        {transform:trajectory(radius*.65,5,1),opacity:1,offset:.27},
        {transform:trajectory(radius,22,.75),opacity:.95,offset:.6},
        {transform:trajectory(radius*1.17,71,.08),opacity:0}
      ],980,delay+420,'linear');
    }
    fleeting(spray,[{opacity:1},{opacity:1}],delay+1420);
  }
  // 金葉沿著舞臺兩側落下，留出中央的標題與「出發囉」。
  function openingLeaves(){
    const sky=ornament($('page'),'fxOpeningSky',50,50,100);
    for(let i=0;i<18;i++){
      const left=i%2===0,side=left?1:-1;
      const start=2.5+(i*5)%6,delay=i<8?i*125:1150+(i-8)*350;
      const leaf=ornament(sky,'fxOpeningLeaf',left?start:100-start,4,1.5+(i%3)*.43);
      leaf.style.color=['#ffcb53','#91d965','#ff9750','#ffeb93'][i%4];
      const frames=Array.from({length:25},(_,k)=>{
        const t=k/24,wave=t*Math.PI*2.55+i*1.7;
        const x=side*(2.2*Math.sin(wave)+1),y=t*(83+2*(i%6));
        return {opacity:Math.min(.94,t*6,(1-t)*5),transform:`translate(${x}cqw,${y}cqh) rotate(${side*(Math.cos(wave)*50+210*t)}deg) scaleX(${.8+.2*Math.sin(t*12+i)})`};
      });
      const fall=3350+285*(i%6);
      cycle(leaf,frames,fall,delay,fall+1070+180*(i%4));
      if(i%3!==0)twinkle(sky,left?start+3:97-start,15+((i*13)%68),2.1,delay+540,'#ffe38a',3900+290*(i%7));
    }
  }
  function welcome(n){
    dial(n===1);
    if(n===1){openingLeaves();return;}
    all('.family .art').forEach((art,i)=>{
      const tilt=i%2?5:-6;
      motion(art,[0,1,0,.44,0].map((h,k)=>({transform:`translateY(${-21*h}%) rotate(${tilt*(h*3+1)}deg) scale(${1+h*.06})`,easing:k%2?'ease-in':'ease-out'})),880,130*i+120);
    });
    if(n===49){
      firework(14,25,10,'#ffcf67');
      firework(86,32,235,'#85f7ed');
      firework(19,45,730,'#ffab81');
      firework(79,18,1020,'#ffe376');
    }else{
      for(let i=0;i<10;i++)twinkle($('page'),i%2?87-i:12+i,59-7*(i%5),2.8,160*i);
    }
  }
  function splash(art,delay=0){
    for(let i=0;i<2;i++){
      const wave=ornament(art,'fxWave',50,85,75);
      fleeting(wave,[{transform:'scale(.18)',opacity:.2},{opacity:1,offset:.28},{transform:'scale(1.14)',opacity:0}],720,delay+170*i);
    }
    for(let i=0;i<10;i++){
      const dir=i%2?1:-1;
      const drop=ornament(art,'fxDrop',50+dir*19,84,2.9+i%3);
      const at=t=>`translate(${dir*(3+i%4)*100*t}%,${(t*t-t)*(12+3*(i%4))*100}%) rotate(${dir*85*t}deg)`;
      fleeting(drop,Array.from({length:11},(_,k)=>({transform:at(k/10),opacity:k===0?0:Math.min(1,(10-k)/3)})),620,delay+35*(i%3),'linear');
    }
  }
  function entrance(art,i,delay=0){
    if(!art)return;
    const paths=[
      ['translateX(-34%) rotate(-17deg) scale(.68)','translate(-11%,-9%) rotate(4deg)','translate(4%,1%) rotate(7deg)','rotate(-4deg)','none'],
      ['translateY(6%) scale(.75)','translateY(1%) scale(1.09,.82)','translateY(-13%) scale(.96,1.06)','translateY(3%) scale(1.06,.9)','none'],
      ['translate(23%,-23%) rotate(26deg) scale(.6)','translate(-8%,-8%) rotate(-12deg)','translate(3%,0) rotate(4deg)','none'],
      ['translateX(32%) scale(.67)','translate(19%,-7%) rotate(-6deg)','translate(8%,1%)','translate(-3%,-5%) rotate(-4deg)','none']
    ][i];
    motion(art.querySelector('img'),paths.map((transform,j)=>({transform,opacity:j?1:.25})),i===1?900:810,delay,'ease-in-out');
    if(i===1){splash(art,delay+575);return;}
    if(i===0||i===2){
      for(let j=0;j<3;j++){
        const b=ornament(art,'fxCharm',j===1?80:18+4*j,35+j*16,13+i,treasure(i));
        const sign=j===1?1:-1;
        fleeting(b,[
          {transform:'scale(.2)',opacity:0},
          {transform:`translate(${sign*39}%,-86%) rotate(${sign*35}deg)`,opacity:1,offset:.36},
          {transform:`translate(${-sign*15}%,140%) rotate(${-sign*64}deg) scale(.74)`,opacity:0}
        ],1020,delay+230+120*j,'ease-in-out');
      }
    }else{
      for(let j=0;j<9;j++){
        const trail=ornament(art,'fxDust',70-7*j,84,8+j%4*2);
        fleeting(trail,[{opacity:0,transform:'scale(.1)'},{opacity:.75,offset:.2},{opacity:0,transform:'translate(95%,-110%) scale(1.23)'}],530,delay+280+42*j);
      }
      twinkle(art,28,54,18,delay+570,'#ffce47');
      twinkle(art,67,34,12,delay+760,'#4aaacc');
    }
  }
  const crate=`<svg viewBox="0 0 100 100" stroke="#84421f" stroke-width="4" stroke-linejoin="round">
    <rect x="5" y="8" width="90" height="84" rx="5" fill="#ffc768"/><path d="M16 19H84V81H16Z" fill="#d98838"/>
    <path d="M17 39H84M17 60H84"/><path d="M16 66 70 19H84V33L31 81H16Z" fill="#ffdc83"/>
    <path d="M11 14h1m76 0h1M11 86h1m76 0h1" stroke-linecap="round"/></svg>`;
  const thought=`<svg viewBox="0 0 120 100" stroke-linejoin="round">
    <path d="M28 79C1 78-6 43 13 33Q10 10 41 12Q60-6 83 12Q109 9 108 35Q131 56 104 74Q91 93 68 82Q48 98 28 79Z" fill="#fffef1" stroke="#47a180" stroke-width="5"/>
    <g fill="#316c54"><circle cx="37" cy="50" r="6"/><circle cx="59" cy="50" r="6"/><circle cx="81" cy="50" r="6"/></g></svg>`;
  const sigh=`<svg viewBox="0 0 130 80" fill="none" stroke="#5990ad" stroke-width="7" stroke-linecap="round"><path d="M114 29H52C16 29 48-11 60 13M97 46H30C-5 46 17 13 25 24M76 61H52Q33 61 47 74"/></svg>`;
  function storyWeather(n,line){
    const art=one('.storyArt .art');
    art.querySelectorAll('.fx').forEach(e=>e.remove());
    if(n===10){
      const cloud=ornament(art,'fxShower',50,50,100);
      for(let j=0;j<30;j++){
        const drop=ornament(cloud,'fxRain',13+(j*37)%92,0,.72+j%2*.24);
        motion(drop,[{transform:'translate(0,-90%) rotate(12deg)',opacity:0},{opacity:.97,offset:.2},{opacity:.65,offset:.8},{transform:'translate(-2100%,965%) rotate(12deg)',opacity:0}],570+j%4*60,(j*127)%1460,'linear');
      }
      fleeting(cloud,[{opacity:0},{opacity:1,offset:.17},{opacity:1,offset:.72},{opacity:0}],2240);
      splash(art,580);
    }else if(n===12){
      [5,8,25].forEach((w,j)=>{
        const cloud=ornament(art,j===2?'fxThought':'fxBubble',[65,71,79][j],[43,38,25][j],w,j===2?thought:'');
        fleeting(cloud,[{opacity:0,transform:'translateY(40%) scale(.1)'},{opacity:1,transform:'scale(1.09)',offset:.22},{opacity:1,transform:'none',offset:.69},{opacity:0,transform:'translateY(-30%)'}],1550,120+j*110);
      });
    }else if(n===14){
      for(let i=0;i<=line;i++){
        const box=ornament(art,'fxBox',[73,52,63][i],[76,76,56][i],22,crate);
        fleeting(box,[
          {transform:'translateY(-225%) rotate(10deg)',opacity:0},
          {opacity:1,offset:.12},{transform:'none',offset:.31},
          {transform:'translateY(-13%) rotate(-4deg)',offset:.39},
          {transform:'none',offset:.47},{opacity:1,offset:.77},
          {transform:'translateX(-80%)',opacity:0}
        ],1600,120+220*i,'ease-in');
      }
    }else if(n===15){
      for(let i=0;i<4;i++){
        const leaf=ornament(art,'fxAutumn',i%2?80:23,18,9);
        fleeting(leaf,[{opacity:0,transform:'rotate(-55deg)'},{opacity:1,transform:'translate(100%,125%) rotate(15deg)',offset:.32},{opacity:.9,transform:'translate(-65%,285%) rotate(-62deg)',offset:.7},{opacity:0,transform:'translate(45%,470%) rotate(60deg)'}],1470,175*i,'linear');
      }
    }else if(n===17){
      const breath=ornament(art,'fxBreath',22,39,28,sigh);
      fleeting(breath,[{opacity:0,transform:'translate(42%,0) scale(.18)'},{opacity:1,transform:'none',offset:.48},{opacity:0,transform:'translate(-30%,-42%) scale(1.15)'}],1100,240,'ease-in-out');
      const sweat=ornament(art,'fxDrop',61,22,6.5);
      fleeting(sweat,[{opacity:0,transform:'scale(.4)'},{opacity:1,transform:'none',offset:.4},{opacity:0,transform:'translateY(215%)'}],1100,30);
    }
  }
  const kite=`<svg viewBox="0 0 100 156" stroke="#86351d" stroke-width="3.5" stroke-linejoin="round">
    <path d="M52 86Q14 115 44 125T36 152" fill="none"/>
    <path d="m31 103 20 12 2-14-20 14Z" fill="#63e1c7"/><path d="m33 123 24 14-2-14-22 15Z" fill="#ffce54"/>
    <path d="M50 4 95 37 50 94 5 37Z" fill="#f76940"/><path d="M50 4V37H5Z M50 37V94L95 37Z" fill="#ffdf6c"/>
    <circle cx="50" cy="37" r="10" fill="#fff5b5"/><path d="M49 33 53 37 49 41 46 37Z" fill="#249987" stroke="none"/></svg>`;
  function flyKite(card){
    const toy=ornament(card,'fxKite',77,23,31,kite);
    fleeting(toy,[
      {transform:'translate(-58%,58%) rotate(-26deg) scale(.21)',opacity:0},
      {transform:'translate(9%,-6%) rotate(13deg)',opacity:1,offset:.34},
      {transform:'translate(-28%,-20%) rotate(-15deg)',opacity:1,offset:.59},
      {transform:'translate(11%,-37%) rotate(17deg)',opacity:.9,offset:.82},
      {transform:'translate(20%,-77%) rotate(23deg) scale(.57)',opacity:0}
    ],1500,80,'ease-in-out');
    twinkle(card,65,17,11,480);
    twinkle(card,87,35,8,710);
  }
  // 雙扇門共用同一枚齒輪鎖。開門時左右各自帶走半枚。
  const cog=`<svg viewBox="-60 -60 120 120">
    <g fill="currentColor">${Array.from({length:12},(_,i)=>`<rect x="-8" y="-58" width="16" height="19" rx="3" transform="rotate(${30*i})"/>`).join('')}
    <circle r="48"/></g><circle r="37" fill="#574573" stroke="#ffe198" stroke-width="4"/>
    <g stroke="currentColor" stroke-width="7">${[0,60,120].map(a=>`<path transform="rotate(${a})" d="M0 -37V37"/>`).join('')}</g>
    <circle r="19" fill="#ffe09e" stroke="#382551" stroke-width="3"/><circle r="10" fill="#33304c"/><circle r="5" fill="#96f1ef"/></svg>`;
  function machinery(spin){
    all('.heading .sprig').forEach((sprig,side)=>{
      const gear=document.createElement('span');
      gear.className='sprig fxCog';
      gear.setAttribute('aria-hidden','true');
      gear.innerHTML=cog;
      sprig.replaceWith(gear);
      if(spin)motion(gear,[{transform:`rotate(${side?200:-200}deg)`},{transform:'none'}],1680);
    });
  }
  function cityGate(){
    const gate=ornament(one('.paper'),'fxGate',50,50,100);
    [-1,1].forEach(dir=>{
      const door=ornament(gate,'fxDoor',50+dir*25,50,50.1);
      const lock=ornament(door,'fxLock',dir<0?100:0,50,38,cog);
      motion(lock,[{transform:'rotate(-120deg)'},{transform:'none'}],440,120,'ease-in-out');
      motion(door,[{transform:'none'},{transform:`translateX(${dir*101}%)`}],1010,510,'cubic-bezier(.6,0,.25,1)');
    });
    const jewel=ornament(gate,'fxJewel',50,50,4,icon('spark'));
    motion(jewel,[{transform:'scale(.3)',opacity:0},{transform:'scale(2)',opacity:1},{transform:'scale(.2)',opacity:0}],660,140);
    // 門板滑出後立即清除，避免重回起始位置。
    fleeting(gate,[{opacity:1},{opacity:1,offset:.91},{opacity:0}],1510);
  }
  function unlock(row,mirror){
    const art=row.querySelector('.mini'),copy=row.querySelector('p');
    glow(row,mirror?'#8a7ed9':'#e6a12f');
    motion(copy,[{opacity:0},{opacity:1}],510,mirror?40:310);
    if(mirror){
      const film=ornament(row,'fxMirror',50,50,100);
      fleeting(film,[{transform:'translateX(-110%)'},{transform:'translateX(110%)'}],850,0,'ease-in-out');
      for(let i=0;i<5;i++)twinkle(row,20+i*17,i%2?76:24,i%2?6:9,180+100*i,'#8672cb');
    }else{
      const key=ornament(art,'fxKey',50,50,70,icon('key'));
      fleeting(key,[
        {transform:'scale(.1) rotate(-64deg)',opacity:0},
        {transform:'scale(1.08) rotate(-35deg)',opacity:1,offset:.28},
        {transform:'rotate(56deg)',opacity:1,offset:.64},
        {transform:'translateY(-45%) scale(.6) rotate(56deg)',opacity:0}
      ],900,0,'ease-in-out');
      for(let i=0;i<5;i++)twinkle(row,16+i*15,i%2?82:18,6,430+88*i,'#e89816');
    }
  }
  function shineAnswer(){
    const reply=one('#page .ribbon');
    if(!reply)return;
    if(!reply.classList.contains('talkLine'))motion(reply,[{opacity:.1},{opacity:1}],490);
    const underline=ornament(reply,'fxUnderline',50,91,84);
    fleeting(underline,[{transform:'scaleX(0)',opacity:0},{opacity:1,offset:.25},{transform:'none',opacity:.95,offset:.72},{opacity:0}],1250,100);
  }
  function stageEffects(n,p,same){
    const kind=p.kind,items=getItems(s),last=items.at(-1),shown=items.length;
    const replay=previous.effects===false||encoreLabel(p)&&s.encore!==previous.encore;
    const added=same&&shown>previous.seen;
    const picked=same&&p.choices&&s.answers[n]?.length>previous.answers;
    if(n>=30&&n<=42)machinery(!reduced()&&(!same||picked||added));
    if(reduced())return;
    if(!same||replay){
      if(['cover','thanks','bye'].includes(kind))welcome(n);
      if(kind==='portrait')entrance(one('.pair .art'),p.who,140);
      if(n===39)cityGate();
      if([4,19,20].includes(n)&&!s.match){
        all(n===4?'.faces .art':'#page .gift').forEach((el,i)=>pop(el,100+130*i));
      }
      if(n===26)all('.place .ico').forEach((el,i)=>pop(el,130+i*155));
      if(n===47)all('.shareQs .badge').forEach((el,i)=>pop(el,130+i*270));
    }
    if(kind==='scene'){
      if(!same||added||replay)storyWeather(n,shown);
      else if(shown<previous.seen)all('.storyArt .fx').forEach(e=>e.remove());
    }
    if(picked){
      const option=one('.opt.picked');
      pop(option.querySelector('.badge'));glow(option);shineAnswer();
    }
    if(!added)return;
    if(inTalk(s)&&completed(s)&&one('#page .ribbon'))shineAnswer();
    if(kind==='found'&&!s.match)pop(all('.found .row .gift')[last]);
    if(kind==='mirrors'||kind==='keys')unlock(all('.rows .row')[last],kind==='mirrors');
    if(kind==='faces'||kind==='gifts'||kind==='task'){
      const card=all('.four .card')[last],art=card.querySelector('.art');
      glow(card,'var(--accent)');
      motion(card.querySelector(kind==='task'?'p':'strong'),[{opacity:0},{opacity:1}],485);
      if(kind==='task'){
        pop(art);
        if(n===22)flyKite(card);
        if(n===23)splash(art,195);
      }else{
        entrance(art,last);
        if(kind==='gifts')pop(card.querySelector('.gift'));
      }
    }
  }
  function after(oldPaper){
    cancelDrag();
    const n=s.page,p=P(n),same=previous.page===n;
    if(!same||s.rock<previous.rock||s.pairs.length<previous.pairs||s.match!==previous.match||steps(s)<previous.steps)
      all('.forestBurst').forEach(e=>e.remove());
    if(p.kind==='rock')pushRock(oldPaper);
    if(p.kind==='guess'&&!getItems(s).length)paintVeil();
    if(p.kind==='found'&&s.match)setupGame();
    if(!viewer&&['found','guess','rock'].includes(p.kind))touchButtons();
    updateClock();
    if(same){
      if(p.kind==='guess'&&getItems(s).length>previous.seen){
        pop(one('.guess .art'));burst(one('.guess .art'));
      }
      if(s.match&&s.pairs.length>previous.pairs){
        const el=one(`.recipientBox[data-v="${s.pairs.at(-1)}"]`);
        pop(el?.querySelector('.gift'));burst(el,s.pairs.length===4?'forest':'gold',s.pairs.length===4?64:23);
      }
      if(s.match&&s.miss!=null&&previous.miss!==s.miss){
        motion(one('.retry'),[0,-12,10,-7,4,0].map(x=>({transform:`translateX(${x}px)`})),430);
      }
      if(n===21&&s.draws.length>previous.draws){
        const el=all('.draw .card')[s.draws.length-1];
        motion(el,[{transform:'perspective(870px) rotateY(-92deg)',opacity:.25},{transform:'perspective(870px) rotateY(9deg)',opacity:1,offset:.72},{transform:'none'}],610);
        burst(el,'gold',17,150);
      }
      if(steps(s)>previous.steps){
        all('.mapBar').forEach(bar=>Array.from(bar.querySelectorAll('.walked')).slice(previous.steps).forEach((e,i)=>{
          motion(e,[{opacity:.1,transform:'scale(.4)'},{opacity:1,transform:'scale(1.62)'},{transform:'none'}],450,i*95);
        }));
        if(n===42){burst($('page'),'forest',86);all('.family .art').forEach((el,i)=>pop(el,110*i));}
      }
    }
    stageEffects(n,p,same);
    previous={page:n,effects:effectsOn(s),encore:s.encore,answers:s.answers[n]?.length||0,rock:s.rock,pairs:s.pairs.length,match:s.match,miss:s.miss,seen:getItems(s).length,draws:s.draws.length,steps:steps(s)};
  }
  return {boulder,thud,mystery,matchBoard,after,footer,tools,remoteRub,updateVeil};
})();
