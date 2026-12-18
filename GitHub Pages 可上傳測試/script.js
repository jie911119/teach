'use strict';
const $=id=>document.getElementById(id);
const s=fresh();
const served=location.protocol.startsWith('http');
const viewer=served&&!['localhost','127.0.0.1','[::1]'].includes(location.hostname)&&!location.hostname.endsWith('.github.io');
let online=false, remoteUrl='', lastPlay=0, toastTimer;
const txt=(str,tag='div',cl='')=>`<${tag} class="${cl}">${zy(str)}</${tag}>`;
const button=(action,body,k='',title='',v='')=>`<button class="${k}" data-do="${action}" data-v="${v}" title="${title}" ${title?'aria-label="'+title+'"':''}>${body}</button>`;
const pic=(i,k='')=>`<span class="art a${i} ${k}"><img draggable="false" src="assets/${animals[i].id}.jpg" alt="${animals[i].name}"></span>`;
const group=(render)=>`<div class="four">${animals.map((a,i)=>render(a,i)).join('')}</div>`;
const wrap=(t,body,sub='')=>`<article class="paper"><div class="heading">${sprig()}${txt(t,'h1')}${sprig()}</div>${sub?txt(sub,'p','subtitle'):''}<div class="main">${body}</div></article>`;
const caption=t=>txt(t,'div','caption');
const finalLine=(t,k='')=>txt(t,'div','ribbon '+k);
const badge=(i)=>`<span class="badge">${i+1}</span>`;
const active=(i)=>getItems(s).includes(i);
const call=(op,t,v='',k='')=>button(op,zy(t)+icon('arrow'),'call '+k,t,v);
const family=()=>`<div class="family">${animals.map((a,i)=>pic(i)).join('')}</div>`;
const mapBar=()=>`<div class="mapBar">${Array.from({length:25},(_,i)=>`<i class="${i<steps(s)?'walked':''}"></i>`).join('')}${icon('flag')}</div>`;
function scoreRow(text){
  const [when,points]=text.split('：');
  const reason=when.replace('或沒舉手','|或沒舉手').split('亂回答')
    .map(zy).join(txt('亂回答','strong','ruleAlert'));
  return `<div class="scoreRow"><span class="scoreReason">${reason}</span><span>：</span>${txt(points,'b','rulePoints')}</div>`;
}
function progress(n){
  const val=steps(s);
  return `<div class="meter">${icon('paw')}${txt('全班','b')}<strong>${val}</strong><small>/ 25</small>${txt('步','b')}${mapBar()}</div>`;
}
function pageMarkup(p,n){
  const seen=getItems(s),t=p.title,sub=p.sub, l=p.lines;
  const head=txt(t,'h1'), shown=seen.length;
  const answer=(name='揭曉答案')=>call('reveal',name);
  const item=(i,body,cl='')=>button('reveal',badge(i)+body,'card a'+i+(active(i)?' open ':' ')+cl,'',i);
  const slide=(body)=>wrap(t,body,sub);
  switch(p.kind){
    case 'cover':case 'bye':
      return `<div class="hero">${crest()}<h1>${n===1?zy(t.slice(0,4))+'<em>'+zy(t.slice(4))+'</em>':zy(t)}</h1>
        <div class="heroSub">${deco()}${txt(sub,'span')}${deco()}</div>
        ${n===1?call('go','出發囉',2):family()}</div>`;
    case 'thanks':return `<div class="hero">${crest()}${head}${family()}${txt(sub,'p','heroSub')}</div>`;
    case 'rock':
      if(s.rock===3)return `<div class="hero">${crest()}${txt('我是石頭哥哥！','h1')}${txt('今天一起去森林探險吧！','p','heroSub')}</div>`;
      return wrap(t,Adventure.boulder('assets/rock.svg'));
    case 'rules':
      return wrap(t,ruleProgress(s).scoring
        ?`<div class="scoreSheet">${p.scoring.map(scoreRow).join('')}</div>`
        :`<div class="rules">${l.map((a,i)=>`<div><span class="ruleNumber">${i+1}.</span> ${txt(a,'p')}</div>`).join('')}</div><div class="ruleEmblem" aria-hidden="true">${crest()}</div>`);
    case 'faces':case 'gifts':
      return slide(group((a,i)=>item(i,(n===19?treasure(i)+txt(a.gift,'b'):'')+
       (n===4||active(i)?pic(i):'<span class="unknown">?</span>')+
       (active(i)?txt(a.name,'strong'):n===4?'<strong>?</strong>':''))));
    case 'portrait':
      return `<article class="paper pair">${pic(p.who,'big')}<div class="words">${deco()}${head}${caption(sub)}${txt(p.line,'p')}</div></article>`;
    case 'scene':
      return wrap(t,`<div class="split" data-story="${n}">
        <div class="storyArt">${pic(p.who,'big')}${answer('繼續聽')}</div>
        <div class="lines">${l.map(a=>txt(a,'p')).join('')}</div>
      </div>`);
    case 'guess':
      return wrap(t,`<div class="split">${shown?pic(p.who,'big'):Adventure.mystery(p.who)}<div class="lines">${txt(p.clue,'p')}${shown?caption(animals[p.who].name)+txt(p.line,'p'):answer('揭曉夥伴')}</div></div>`);
    case 'contrast':
      return wrap(t,`<div class="dialogue">${txt(l[0],'b')}${txt(l[1],'b')}</div>${finalLine(sub)}`);
    case 'goal':
      return wrap(t,`<div class="route">${animals.map((a,i)=>treasure(i)).join('')}</div>${caption(sub)}${progress(n)}
      ${finalLine('7 個任務各走 3 步，最後再走 4 步。')}`);
    case 'draw':
      return slide(group((a,i)=>{
        const j=s.draws[i],ready=i===s.draws.length;
        const body=j==null?deco()+'<b>?</b>'+txt(ready?'點我抽卡':'第'+(i+1)+'張','strong'):pic(j)+txt(animals[j].name,'strong')+txt(animals[j].act,'small');
        return ready?button('reveal',body,'card deck ready') : `<div class="card ${j==null?'deck later':'open a'+j}">${body}</div>`;
      }));
    case 'task':
      return slide(group((a,i)=>item(i,pic(i)+txt(a.name,'strong')+(active(i)?txt(l[i],'p'):txt('看方法','span','flip')))));
    case 'choice':case 'personal':{
      const personal=p.kind==='personal', picked=seen.at(-1);
      const opts=p.choices.map(([copy],i)=>button('reveal',badge(i)+txt(copy,'b'),'opt '+(picked===i?'picked':''),'',i)).join('');
      const prompt=personal?'自己圈選或比手勢，再跟同伴分享。':'用手指比出你的選擇。';
      const reply=finalLine(shown?p.choices[picked][1]:prompt,shown?'reply':'');
      const body=`<div class="answers">${opts}</div>${reply}`;
      return slide(personal?body:`<div class="split">${pic(p.who,'big')}<div class="choiceStack">${body}</div></div>`);
    }
    case 'reflect':
      return wrap(t,`<div class="prompt">${l.map(a=>txt(a,'p')).join('')}</div>${finalLine(sub)}`);
    case 'progress':case 'finish':{
      const done=steps(s)===25, here=checkpoints.filter(i=>i<n),left=25-steps(s);
      const places=here.map(i=>button('go',(activeAt(i)?icon('tick'):icon('paw'))+txt(P(i).title,'span','placeText'),'place '+(activeAt(i)?'passed':''),'',i)).join('');
      return wrap(n===42&&done?'我們到了！':t,progress(n)+(n===26?`<div class="places">${places}</div>`+finalLine(done?'我們一起走完了 25 步！':'下一站，機械城！'):
        done?family()+caption('大家一起走完了 25 步！'):
        caption(sub)+call('reveal','一起走完最後 '+left+' 步')+(left>4?`<div class="missing">${here.filter(i=>!activeAt(i)).map(i=>button('go',zy('回到第 '+i+' 頁'),'', '',i)).join('')}</div>`:'')));
    }
    case 'rows':case 'mirrors':case 'keys':case 'found':
      if(p.kind==='found'&&s.match)return Adventure.matchBoard();
      return wrap(t,`<div class="rows">${animals.map((a,i)=>{
        const hidden=['mirrors','keys'].includes(p.kind)&&!active(i);
        const body=pic(i,'mini')+txt(a.name,'b')+(hidden?`<span class="mask">${icon(n===32?'spark':'key')}${txt(n===32?'照鏡子':'轉鑰匙','span','maskText')}</span>`:txt(l[i],'p'))+(n===43?treasure(i):'');
        return hidden?button('reveal',body,'row a'+i,'',i):`<div class="row a${i}">${body}</div>`;
      }).join('')}</div>`+(sub?finalLine(sub):''));
    case 'share':
      return wrap(t,`<div class="shareQs">${l.map((a,i)=>`<div>${badge(i)}${txt(a,'p')}</div>`).join('')}</div>${finalLine(sub)}`);
  }
}
function activeAt(n){return getItems(s,n).length>0;}

function resize(){
  const W=innerWidth,H=innerHeight, ratio=W/H;
  const portrait=ratio<=.8;
  const w=portrait?Math.max(1060,ratio*1640):Math.max(1440,Math.min(1800,ratio*900));
  const h=Math.min(portrait?2360:1610,Math.max(900,w/ratio));
  $('stage').style.cssText=`width:${w}px;height:${h}px;transform:translate(-50%,-50%) scale(${Math.min(W/w,H/h)})`;
}
function canUndo(p){
  if(s.match)return s.pairs.length||s.pickedGift!=null;
  if(p.kind==='guess'&&s.rubs.length)return true;
  return p.kind==='draw'?s.draws.length:p.kind==='rock'?s.rock:p.kind==='finish'?s.done:getItems(s).length;
}
// 先排好整頁，文字、編號與分數一起保留位置。只讓新的一句淡入。
function showTalk(p,reuse,turn){
  const root=$('page'),shown=getItems(s).length;
  const group=selector=>Array.from(root.querySelectorAll(selector));
  let lines,visible=shown;
  switch(p.kind){
    case 'rules':{
      const {scoring,current}=ruleProgress(s);
      lines=group(scoring?'.scoreRow':'.main .rules>div');
      visible=current;
      if(!scoring)root.querySelector('.ruleEmblem').hidden=shown!==0;
      break;
    }
    case 'portrait':lines=group('.words .caption,.words p');break;
    case 'scene':{
      lines=group('.lines p');visible++;
      const more=root.querySelector('.call');
      more.disabled=completed(s);
      more.setAttribute('aria-hidden',String(more.disabled));
      break;
    }
    case 'contrast':lines=group('.dialogue b,.ribbon');visible++;break;
    case 'goal':lines=group('.main .caption,.ribbon');break;
    case 'reflect':lines=group('.prompt p,.ribbon');visible++;break;
    case 'share':lines=group('.shareQs>div,.ribbon');visible++;break;
    case 'rows':case 'found':lines=group('.row p,.ribbon');break;
  }
  const firstScore=p.kind==='rules'&&ruleProgress(s).scoring&&visible===1&&!turn;
  function setVisible(line,hidden){
    if(line.dataset.pending===String(hidden))return;
    line.classList.add('talkLine');
    line.dataset.pending=String(hidden);
    if(!line.matches('svg'))line.setAttribute('aria-hidden',String(hidden));
    for(const animation of line.getAnimations())animation.cancel();
    if(!hidden&&(reuse||firstScore)&&effectsOn(s)){
      line.animate([{opacity:0},{opacity:1}],{duration:p.kind==='scene'?1150:850,easing:'ease-in-out'});
    }
  }
  lines.forEach((line,i)=>setVisible(line,i>=visible));
  if(p.kind==='found')group('.row .gift').forEach((el,i)=>setVisible(el,i>=visible));
  root.classList.toggle('tapNext',!viewer&&!completed(s));
}
function render(turn=false){
  const n=s.page,p=P(n),k=p.kind;
  const moving=effectsOn(s);
  if(!moving&&!document.documentElement.classList.contains('still')){
    // 故事頁保留相同的句子節點，關閉時也要立即結束淡入並清掉插圖上的動態圖層。
    for(const a of $('stage').getAnimations({subtree:true}))a.cancel();
    document.querySelectorAll('.fx,.forestBurst').forEach(el=>el.remove());
  }
  document.documentElement.classList.toggle('still',!moving);
  const oldPaper=$('page').querySelector('.paper');
  const sequence=inTalk(s);
  // 切換音效、注音時沿用同一個封面。重播或離開才釋放整組循環動畫。
  const layout=k==='cover'?'cover-'+moving+'-'+s.encore:
    sequence?String(n)+(k==='rules'&&ruleProgress(s).scoring?'-scores':''):'';
  const reuse=!!layout&&$('page').dataset.layout===layout;
  if(!reuse&&$('page').classList.contains('cover')){
    for(const a of $('page').getAnimations({subtree:true}))a.cancel();
  }
  const hadReading=!document.body.classList.contains('plain');
  document.body.className=[viewer?'viewer':'',s.zy?'':'plain',n>=30&&n<=42?'city':'', ['cover','bye','thanks'].includes(k)||n===2&&s.rock===3?'heroPage':''].join(' ');
  $('page').className=k;
  $('page').dataset.layout=layout;
  if(!reuse)$('page').innerHTML=pageMarkup(p,n);
  if(sequence)showTalk(p,reuse,turn);
  $('location').innerHTML=icon('grid')+(n===1?'目錄':k==='personal'?'機械城　第 '+(questions.indexOf(p)+1)+' 關':section(n));
  $('tools').innerHTML=button('zy','注音','zyToggle '+(s.zy?'on':''),'切換注音 (Z)')+button('sound',icon(s.sound?'sound':'mute'),'','切換音效 (S)')+button('phone',icon('phone'),'','手機遙控')+button('full',icon('full'),'','全螢幕 (F)');
  $('tools').insertAdjacentHTML('afterbegin',button('effects',icon('spark')+'特效<b>'+(moving?'開':'關')+'</b>','fxToggle','切換特效 (A)'));
  $('tools').firstElementChild.setAttribute('aria-pressed',String(moving));
  if(hasTimer(p))$('tools').insertAdjacentHTML('afterbegin',Adventure.tools());
  $('number').innerHTML=`<strong>${n}</strong> / ${pages.length}`;
  $('trail').innerHTML=n>=21&&n<=41&&n!==26?progress(n):k==='personal'?'':count(p)>1&&count(p)<5&&p.kind!=='choice'?`<div class="dots">${Array.from({length:count(p)},(_,i)=>'<i class="'+(i<canUndo(p)?'lit':'')+'"></i>').join('')}</div>`:'';
  if(k==='rules'){
    const {scoring,current,length}=ruleProgress(s);
    const dots=Array.from({length},(_,i)=>`<i class="${i<current?'lit':''}"></i>`).join('');
    const step=label(s)||'下一頁';
    $('trail').innerHTML=`<div class="ruleSteps"><span class="dots" aria-label="${scoring?'加分方式':'課堂小約定'} ${current} / ${length}">${dots}</span>${viewer?'':button(completed(s)?'next':'reveal',step+icon('next'),'interact ruleSwitch',step)}</div>`;
  }
  const bonus=Adventure.footer();
  if(bonus)$('trail').innerHTML=bonus;
  $('nav').innerHTML=(canUndo(p)&&!sequence?button('undo',icon('undo'),'','收回上一次揭曉 (Backspace)'):'')+
   (n>1?button('prev',icon('prev'),'',sequence&&canUndo(p)?'收回上一句 (←)':'上一頁 (←)'):'')+
   (label(s)&&!['rock','guess','rules','scene','finish'].includes(k)?button('reveal',icon('spark')+label(s),'interact',label(s)+' (Enter)'):'')+
   (n<pages.length?button('next',icon('next'),'forward',sequence&&!completed(s)?'下一步 (→)':'下一頁 (→)'):button('go','首頁','interact','回封面',1));
  // 快速連續翻頁時，只保留這一頁的淡入。
  if(turn)for(const a of $('page').getAnimations())a.cancel();
  if(turn&&moving)$('page').animate([{opacity:.35,transform:sequence?'none':'translateY(12px)'},{opacity:1,transform:'none'}],{duration:270,easing:'ease-out'});
  if(!reuse||hadReading!==s.zy)fit();
  Adventure.after(oldPaper);
}
// 讓容易被換行拆開的詞和標點一起移動，保留原來的注音與指定分行。
function keepWords(paper){
  const words=/排好|我們|你們|把小路|怎麼|送過去|樹上|村民|你跳得|想到|強壯|松鼠|白馬|烏鴉|青蛙|幫我|知道|絕對|不能|答對|還是|推不開|可以|地方|努力|一起|自己|什麼|喜歡|失敗|路線|需要|辦法|幫忙|點子|小船|下雨|一步|泥巴|一箱|說出來|機會|放手|樹幹|尊重|打斷|彼此|發言|上廁所|隊輔|陪同/g;
  for(const el of paper.querySelectorAll('.lines p,.row p,.prompt p,.shareQs p,.task p,.placeText,.subtitle,.ribbon,.rules p')){
    if(el.querySelector('.phrase'))continue;
    const units=[...el.childNodes];
    const text=units.map(u=>{
      if(u.nodeType!==1)return ' ';
      const han=u.matches('.han')?u:u.querySelector('.han');
      return han?.firstChild.nodeValue||' ';
    }).join('');
    for(const m of text.matchAll(words)){
      const span=document.createElement('span');
      span.className='phrase';
      units[m.index].before(span);
      span.append(...units.slice(m.index,m.index+m[0].length));
    }
  }
}
// 先算各組能放下的字級，再按該頁剩餘高度調整。
// 計算含注音、聲調與標點的實際排版。相同類型的選項維持同一字級。
function fit(){
  const paper=document.querySelector('#page .paper');
  if(!paper)return;
  keepWords(paper);
  const body=paper.querySelector('.main')||paper;
  const tall=matchMedia('(max-aspect-ratio:4/5)').matches;
  const wide=matchMedia('(min-aspect-ratio:121/100)').matches;
  const k=P(s.page).kind;
  const spacious=['rules','guess','scene','reflect','share','contrast','finish','progress','rock'].includes(k);
  body.style.zoom='';
  const rules=[
    // 選擇器、橫向及直向的上限、最多行數
    ['.heading h1',spacious?92:80,76,1],
    ['.subtitle',51,56,tall?2:1],
    ['.words h1',122,125,1],
    ['.words .caption',60,70,1],
    ['.words p',59,66,2],
    ['.lines p',62,68,2],
    ['.main .caption',67,69,tall?2:1],
    ['.rules p',67,70,tall?2:1],
    ['.shareQs p',62,65,tall?3:2],
    ['.opt b',k==='choice'?55:65,66,1],
    ['.row b',46,55,1],
    ['.row p',43,54,2],
    ['.maskText',44,54,1],
    ['.card:not(.deck) strong',61,67,1],
    ['.card .gift + b',45,53,1],
    ['.deck strong',43,54,1],
    ['.deck b',132,136,1],
    ['.card small',42,48,1],
    ['.task .card p',41,47,2],
    ['.task .flip',43,49,1],
    ['.dialogue b',68,64,tall?2:1],
    ['.prompt p',73,73,2],
    ['.placeText',39,55,wide?2:1],
    ['.ribbon',k==='choice'?47:54,56,tall?2:1],
    ['.call',52,60,1],
    ['.rockButton',86,82,1]
  ];
  const groups=[];
  for(const [selector,landscape,portrait,lines] of rules){
    const nodes=[...paper.querySelectorAll(selector)];
    if(!nodes.length)continue;
    nodes.forEach(el=>el.style.fontSize='');
    const ceiling=tall?portrait:landscape;
    groups.push({nodes,lines,ceiling});
  }
  for(const g of groups){
    const st=getComputedStyle(g.nodes[0]);
    g.base=parseFloat(st.fontSize);
    g.ratio=parseFloat(st.lineHeight)/g.base;
    g.min=Math.floor(g.base*.84);
    g.lo=g.min;
    g.hi=Math.max(g.ceiling,Math.ceil(g.base));
  }
  function set(g,px){
    g.size=px;
    for(const el of g.nodes)el.style.fontSize=px+'px';
  }
  function tooWide(g){
    return g.nodes.some(el=>{
      if(el.scrollWidth>el.clientWidth+2)return true;
      if(el.classList.contains('rockButton'))return false;
      const style=getComputedStyle(el);
      const inset=parseFloat(style.paddingTop)+parseFloat(style.paddingBottom);
      const measure=el.clientHeight-inset;
      const lines=k==='scene'&&el.matches('.lines p')?1+el.querySelectorAll('br').length:g.lines;
      return measure>g.size*g.ratio*lines+3;
    });
  }
  // 同一輪集中改樣式，避免逐字重新排版。
  for(const g of groups)set(g,g.hi);
  for(const g of groups)if(!tooWide(g))g.lo=g.hi;
  for(let pass=0;pass<7;pass++){
    const pending=groups.filter(g=>g.lo<g.hi);
    if(!pending.length)break;
    for(const g of pending)set(g,Math.ceil((g.lo+g.hi)/2));
    for(const g of pending){
      if(tooWide(g))g.hi=g.size-1;
      else g.lo=g.size;
    }
  }
  const apply=weight=>{
    for(const g of groups){
      const base=Math.min(g.base,g.lo);
      set(g,Math.floor(weight>=0?base+(g.lo-base)*weight:base+(base-g.min)*weight));
    }
  };
  const overflows=()=>body.scrollHeight>body.clientHeight+2 ||
    body.scrollWidth>body.clientWidth+2 || paper.scrollHeight>paper.clientHeight+2 ||
    paper.scrollWidth>paper.clientWidth+2;
  apply(1);
  if(overflows()){
    let lo=-1,hi=1;
    for(let pass=0;pass<6;pass++){
      const mid=(lo+hi)/2;
      apply(mid);
      if(overflows())hi=mid;
      else lo=mid;
    }
    apply(lo);
    // 特殊系統字型或極窄投影，按整個內容區等比微調。
    if(body!==paper){
      let zoom=1;
      while(overflows()&&zoom>.73){zoom-=.025;body.style.zoom=zoom;}
    }
  }
}

function toast(str){
  clearTimeout(toastTimer);
  const t=$('toast'),bar=$('trail').getBoundingClientRect();
  t.textContent=str;
  t.hidden=false;
  t.style.cssText=matchMedia('(max-aspect-ratio:4/5)').matches&&bar.height>0
    ?'bottom:auto;top:'+(bar.top+bar.height/2)+'px;transform:translate(-50%,-50%)':'';
  toastTimer=setTimeout(()=>t.hidden=true,1550);
}
function play(freq,delay=0){
  if(!s.sound)return;
  try{
    const ctx=play.ctx??=new AudioContext();
    if(ctx.state==='suspended')ctx.resume();
    freq.forEach((f,i)=>{
      const osc=ctx.createOscillator(),g=ctx.createGain(),now=ctx.currentTime+delay+i*.085;
      osc.frequency.value=f;g.gain.setValueAtTime(.001,now);g.gain.exponentialRampToValueAtTime(.055,now+.014);g.gain.exponentialRampToValueAtTime(.001,now+.29);
      osc.connect(g);g.connect(ctx.destination);osc.start(now);osc.stop(now+.3);
    });
  }catch{}
}
function perform(op,v){
  if(viewer)return;
  const panel=$('panel');
  if(op==='menu'||op==='phone'||op==='confirm'){dialog(op);return;}
  if(op==='close'){panel.close();return;}
  if(op==='print'){panel.close();window.print();return;}
  if(op==='full'){
    (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>toast('請按 F11 進入全螢幕'));return;
  }
  if(op==='advance')op=label(s)?'reveal':'next';
  if(s.match&&(op==='next'||op==='prev'))op='match';
  // 滑鼠、簡報筆、鍵盤與手機都先走完講解，再換頁。
  const backwards=op==='prev';
  if(inTalk(s)){
    if(op==='next'&&!completed(s))op='reveal';
    if(op==='prev'&&getItems(s).length)op='undo';
  }
  if(op==='next'||op==='prev'){v=s.page+(op==='next'?1:-1);op='go';}
  if(op==='go'&&!P(v))return;
  if(panel.open)panel.close();
  const old=s.page,before=steps(s),beforePairs=s.pairs.length,prevState=JSON.stringify(s);
  change(s,op,v);
  if(op==='go'&&P(s.page).kind==='rules'&&!backwards)s.shown[s.page]=[];
  if(prevState===JSON.stringify(s))return;
  if(old!==s.page||op==='undo'||op==='reset'){clearTimeout(toastTimer);$('toast').hidden=true;}
  render(old!==s.page);
  if(s.page===2&&op==='reveal')Adventure.thud();
  else if(s.match&&s.pairs.length>beforePairs)play(s.pairs.length===4?[523,659,784,1046]:[587,880]);
  else if(s.match&&s.miss!=null)play([440,392]);
  else if(op==='pickGift'||op==='peek'||op==='timer')play([523]);
  else if(steps(s)>before&&op==='reveal'){
    play([523,659,784,1046]);
    if(!s.done)toast('全班一起前進 3 步！');
  }else if(op==='reveal')play([659,880]);
  else if(op==='go'||op==='sound')play([470]);
  publish();
}
function dialog(key){
  const pane=$('sheet'),panel=$('panel');
  if(key==='menu'){
    pane.innerHTML=`<h2>冒險目錄</h2><div class="guide"><b>第 ${s.page} 頁　${P(s.page).title}</b><p>${P(s.page).note}</p></div>
    <div class="toc">${pages.map((p,i)=>button('go','<b>'+(i+1)+'</b>'+p.title,i+1===s.page?'current':'','',i+1)).join('')}</div>
    <p>講解時點投影片、按 Enter 或 →，一次顯示一句。按 ← 或 Backspace 收回一句。選頁可直接跳到想講的地方。</p>
    <p>空白鍵 逐步播放　1–4 選卡　F 全螢幕　Z 注音　S 音效　A 特效</p>
    <p>第 9、11、13 頁可擦開問號。選擇和分享時按 T 倒數 10 秒。第 43 頁按 G 玩寶物配對。</p>
    <div class="actions">${button('print','列印個人小卡')}${button('phone','手機遙控')}${button('confirm','重新開始')}</div>`;
  }
  if(key==='confirm')pane.innerHTML=`<h2>重新開始冒險？</h2><p>會回到封面，清空這次的抽卡、揭曉和步數。</p><div class="actions">${button('close','繼續播放')}${button('reset','清空並開始')}</div>`;
  if(key==='phone'){
    pane.innerHTML='<h2>手機遙控</h2>'+(online?'<p>讓手機和電腦連上相同的 Wi-Fi，再用手機掃描。</p><div id="qr"></div><p id="address"></p><p>這是帶領者專用的遙控器。連好後請關閉此畫面。</p>':'<p>要使用遙控，請到「國小上課教材」資料夾，雙擊「啟動手機遙控簡報.bat」。</p><p>在自動開啟的網頁點手機圖示，就能用同一個 Wi-Fi 的手機掃碼。</p>');
    if(online){$('address').textContent=remoteUrl;new QRCode($('qr'),{text:remoteUrl,width:210,height:210});}
  }
  if(!panel.open)panel.showModal();
  if(key==='menu')pane.querySelector('.current').scrollIntoView({block:'center'});
}
let previousClick;
let lastTap=0;
document.addEventListener('click',e=>{
  if(e.target.closest('[data-do=phone]')&&s.sound)play([440]);
  if(e.target===$('panel')){$('panel').close();return;}
  const btn=e.target.closest('button');
  const onPaper=!btn&&e.target.closest('#page.tapNext');
  if(e.detail&&inTalk(s)&&(onPaper||btn?.matches('[data-do="reveal"],[data-do="next"],[data-do="prev"]'))){
    const t=performance.now();
    if(t-lastTap<300&&lastTap)return;
    lastTap=t;
  }
  if(onPaper){
    if(!e.target.closest('a,input,select,textarea')&&!$('panel').open)perform('reveal');
    return;
  }
  // 換頁時會重建按鈕，避免第二下剛好點到新頁的按鈕。
  if(btn?.dataset.do && e.detail && !btn.closest('dialog')){
    const now=performance.now();
    if(previousClick && now-previousClick.at<290 &&
       Math.hypot(e.clientX-previousClick.x,e.clientY-previousClick.y)<24 &&
       (previousClick.turn || btn.closest('nav') || btn.matches('.scene .call,.ruleSwitch,.adventureBtn,.think,.fxToggle')))return;
    previousClick={at:now,x:e.clientX,y:e.clientY,turn:['go','next','prev'].includes(btn.dataset.do)};
  }
  if(btn?.dataset.do){perform(btn.dataset.do,btn.dataset.v===''||btn.dataset.v==null?undefined:Number(btn.dataset.v));return;}
});
let tabFocus=false;
document.addEventListener('pointerdown',()=>{tabFocus=false;});
$('panel').addEventListener('close',()=>{tabFocus=false;});
document.addEventListener('keydown',e=>{
  if(e.key==='Tab')tabFocus=true;
  if(viewer||e.ctrlKey||e.metaKey||e.altKey||$('panel').open||e.repeat)return;
  const key=e.key.length===1?e.key.toLowerCase():e.key;
  if(tabFocus&&e.target.closest('button')&&['Enter',' '].includes(key))return;
  if(key==='a'){e.preventDefault();perform('effects');return;}
  if(key==='t'&&hasTimer(P(s.page))){e.preventDefault();perform('timer');return;}
  if(key==='g'&&P(s.page).kind==='found'){e.preventDefault();perform('match');return;}
  if(key==='Escape'&&s.match){perform('match');return;}
  const k={ArrowRight:'next',ArrowDown:'next',PageDown:'next',ArrowLeft:'prev',ArrowUp:'prev',PageUp:'prev',Enter:'reveal',' ':'advance',Backspace:'undo',f:'full',m:'menu',s:'sound',z:'zy',Home:'go',End:'go'}[key];
  if(k){e.preventDefault();perform(k,key==='Home'?1:key==='End'?pages.length:undefined);}
  else if(/^[1-4]$/.test(key)){e.preventDefault();perform('reveal',Number(key)-1);}
});
let finger;
document.addEventListener('touchstart',e=>{finger=e.target.closest('.giftPick,.veil')?null:e.touches[0];},{passive:true});
document.addEventListener('touchend',e=>{
  const t=e.changedTouches[0];if(!finger||$('panel').open)return;
  const x=t.clientX-finger.clientX,y=t.clientY-finger.clientY;
  if(Math.abs(x)>80&&Math.abs(x)>Math.abs(y)*2){
    lastTap=performance.now();
    perform(x<0?'next':'prev');
  }
  finger=null;
},{passive:true});

let publishing=Promise.resolve();
function publish(){
  if(!online||viewer)return;
  const body=JSON.stringify({type:'syncState',data:s});
  publishing=publishing.then(()=>fetch('/api/command',{method:'POST',headers:{'Content-Type':'application/json'},body})).catch(()=>{});
}
async function connect(){
  if(!served)return;
  try{
    const info=await (await fetch('/api/info')).json();
    if(!info.remoteUrl)return;
    remoteUrl=info.remoteUrl;
    let initial=true;
    listenToSession('/api/events',({type,data})=>{
      if(type==='laser'){
        $('pointer').hidden=!data.active;
        $('pointer').style.cssText=`left:${100*data.x}%;top:${100*data.y}%`;
        clearTimeout(lastPlay);lastPlay=setTimeout(()=>$('pointer').hidden=true,1300);return;
      }
      if(type==='init'){
        online=true;
        if((initial||viewer)&&P(data.page)&&data.shown&&JSON.stringify(s)!==JSON.stringify(data)){Object.assign(s,data);render();}
        initial=false;publish();return;
      }
      if(viewer){
        if(type==='syncState'&&P(data.page)&&JSON.stringify(s)!==JSON.stringify(data)){
          const turn=data.page!==s.page;
          const drawing=!turn&&P(s.page).kind==='guess'&&data.rubRound===s.rubRound&&
            data.rubs.length>s.rubs.length&&s.zy===data.zy&&s.effects===data.effects;
          const updated=drawing&&Adventure.updateVeil(data.rubs.slice(s.rubs.length));
          Object.assign(s,data);
          if(!updated)render(turn);
        }
        return;
      }
      if(type==='input'&&data.op==='scratch'){Adventure.remoteRub(data);return;}
      if(type==='input' && data.page===s.page && ['next','prev','reveal','go','sound','zy','effects','undo','advance','again','match','pickGift','give','timer','peek'].includes(data.op)){
        if(data.slot!=null&&data.slot!==s.draws.length){publish();return;}
        perform(data.op,data.v);
      }
    },()=>{online=false;});
  }catch{}
}
function worksheet(){
  const part=`<div class="half"><div class="paperTitle">${icon('paw')}${zy('我的森林冒險小卡')}<small>${zy('名字')} __________</small></div>
    ${txt('每題先圈一個你想試的做法。想好再分享，沒有標準答案。','p')}
    ${questions.map((p,i)=>`<div class="question"><b>${i+1}. ${zy(p===questions[0]?"守衛不讓白馬說累。你是白馬，會怎麼回應？":p.sub)}</b><div>${p.choices.map(([t],j)=>`<span>${j+1}　${zy(t)}</span>`).join('')}</div></div>`).join('')}
    <div class="lastQ">${zy('我喜歡自己會')} __________________　${zy('我還想試試')} __________________</div></div>`;
  $('printable').innerHTML=part+part;
}
function fireflies(){
  document.querySelector('.glints').innerHTML=Array.from({length:38},(_,i)=>`<i style="left:${(i*73+7)%99}%;top:${(i*i*11+i*2+7)%96}%;animation-delay:-${i*.43}s">${i%4?'':icon('spark')}</i>`).join('');
}
window.addEventListener('resize',()=>{$('toast').hidden=true;resize();fit();});
resize();fireflies();render();worksheet();connect();
document.fonts.ready.then(fit);

