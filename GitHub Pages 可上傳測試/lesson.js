// 本地投影與遙控器共用的資料結構。只有投影主機改變進度。
const fresh = ()=>({page:1, encore:0, shown:{}, answers:{}, draws:[], rock:0, done:false, sound:true, zy:true, effects:true,
  rubs:[], rubRound:0, hint:0, match:false, pairs:[], pickedGift:null, miss:null, timeUntil:0});
const P = n=>pages[n-1];
const getItems = (s,n=s.page)=>s.shown[n] || [];
// 由帶領者決定這場簡報的動態效果，投影和手機共用同一個開關。
const effectsOn=state=>state.effects!==false;
const encoreLabel=p=>({cover:'重播開場',portrait:'再登場一次',thanks:'夥伴跳一跳',bye:'再放一次煙火'})[p.kind];
const hasTimer=p=>['personal','choice','share'].includes(p.kind);
// 只在講解頁按順序前進，選擇題仍同時提供所有選項。
const paced=p=>['rules','portrait','scene','contrast','goal','rows','found','reflect','share'].includes(p.kind);
const inTalk=s=>!s.match&&paced(P(s.page));
function ruleProgress(s){
  const p=P(s.page),total=p.lines.length,shown=getItems(s).length;
  const scoring=shown>total;
  return {scoring,current:scoring?shown-total:shown,length:scoring?p.scoring.length:total};
}
const giftOrder=[2,0,3,1];
function steps(s){
  return s.done ? 25 : checkpoints.filter(i=>getItems(s,i).length).length*3;
}
function section(n){
  return n<4?'冒險前的約定':n<9?'森林新朋友':n<19?'森林市集':n<30?'尋寶小徑':n<43?'機械城':n<48?'回到森林':'旅程終點';
}
function count(p){
  if(p.choices) return p.choices.length;
  if(['faces','gifts','draw','task','mirrors','keys'].includes(p.kind))return 4;
  if(['guess','finish'].includes(p.kind))return 1;
  if(p.kind==='rules')return p.lines.length+p.scoring.length;
  if(p.kind==='rows'||p.kind==='found')return p.lines.length+Number(!!p.sub);
  if(['portrait','goal'].includes(p.kind))return 2;
  if(['reflect','share','contrast'].includes(p.kind))return p.lines.length;
  if(p.kind==='rock')return 3;
  if(p.kind==='scene')return p.lines.length-1;
  return 0;
}
function completed(s){
  const p=P(s.page);
  if(p.kind==='draw')return s.draws.length===4;
  if(p.kind==='rock')return s.rock>=3;
  if(p.kind==='finish')return s.done;
  return getItems(s).length>=count(p);
}
function label(s){
  const p=P(s.page);
  if(s.match||completed(s))return '';
  const shown=getItems(s).length;
  if(p.kind==='rules'){
    const {scoring,current,length}=ruleProgress(s);
    if(scoring)return '第 '+(current+1)+' 項';
    return current===length?'加分方式':'第 '+(current+1)+' 條約定';
  }
  if(p.kind==='reflect'&&shown===p.lines.length-1)return [33,40].includes(s.page)?'想一想':'看一個例子';
  if(p.kind==='portrait')return shown?'聽牠說':'看本領';
  if(p.kind==='share')return shown?'看句型':'下一題';
  if(['contrast','rows'].includes(p.kind)&&p.sub&&shown===count(p)-1)return '看小結';
  const action={rock:'推石頭',guess:'揭曉',faces:'揭曉',scene:'繼續聽',reflect:'下一句',goal:'下一句',contrast:'下一句',rows:'下一句',found:'下一句',gifts:'揭曉',draw:'抽夥伴',task:'看方法',mirrors:'照鏡子',keys:'找鑰匙',finish:'一起前進',choice:'看例子',personal:'聽一聽'};
  return action[p.kind]||'';
}
function change(s,op,v){
  const n=s.page,p=P(n);
  if(op==='go' && Number.isInteger(v) && P(v)){
    s.page=v;
    if(n!==v){s.match=false;s.pickedGift=s.miss=null;s.rubs=[];s.rubRound++;s.hint=0;s.timeUntil=0;}
  }
  if(op==='timer'&&hasTimer(p))s.timeUntil=s.timeUntil>Date.now()?0:Date.now()+10000;
  if(op==='reveal'&&hasTimer(p)&&p.choices)s.timeUntil=0;
  if(op==='again'&&effectsOn(s)&&encoreLabel(p))s.encore=(s.encore||0)+1;
  if(op==='again'&&p.kind==='rock')s.rock=0;
  if(p.kind==='guess'){
    if(op==='peek'&&!getItems(s).length){
      // 每個提示開兩個小窗，按第三次就公布答案。
      if(s.hint<2){
        s.rubs.push(...[[[195,100],[215,148]],[[119,220],[160,257]]][s.hint++]);
        if(!Scratch.complete(s.rubs))return;
      }
      op='reveal';
    }
    if(op==='undo'||op==='reveal'){s.rubs=[];s.rubRound++;s.hint=0;}
  }
  if(p.kind==='found'){
    if(op==='match'){s.match=!s.match;s.pickedGift=s.miss=null;return;}
    if(s.match){
      if(op==='again'){s.pairs=[];s.pickedGift=s.miss=null;return;}
      if(op==='undo'){
        if(s.pickedGift==null)s.pairs.pop();
        s.pickedGift=s.miss=null;
        return;
      }
      if(op==='reveal'){
        const slot=v??(s.pickedGift==null?giftOrder.indexOf(animals.findIndex((a,i)=>!s.pairs.includes(i))):s.pickedGift);
        if(s.pickedGift==null){op='pickGift';v=giftOrder[slot];}else{op='give';v=slot;}
      }
      if(['pickGift','give','dropGift'].includes(op)){
        if(!Number.isInteger(v)||v<0||v>=(op==='dropGift'?16:4))return;
        if(op==='dropGift'){
          const from=Math.floor(v/4);
          if(s.pairs.includes(from))return;
          s.pickedGift=from;v=v%4;
        }
        s.miss=null;
        if(op==='pickGift'){
          if(!s.pairs.includes(v))s.pickedGift=s.pickedGift===v?null:v;
        }else if(s.pickedGift!=null&&!s.pairs.includes(v)){
          if(s.pickedGift===v){s.pairs.push(v);s.pickedGift=null;}
          else s.miss=v;
        }
        return;
      }
    }
  }
  if(op==='sound'||op==='zy')s[op]=!s[op];
  if(op==='effects')s.effects=!effectsOn(s);
  if(op==='reset')Object.assign(s,fresh(),{sound:s.sound,zy:s.zy,effects:effectsOn(s),rubRound:s.rubRound+1});
  if(op==='undo'){
    if(p.kind==='draw')s.draws.pop();
    else if(p.kind==='rock')s.rock=Math.max(0,s.rock-1);
    else if(p.kind==='finish')s.done=false;
    else if(p.choices){
      const history=s.answers[n]||[];
      history.pop();
      s.shown[n]=[...new Set(history.slice().reverse())].reverse();
    }else getItems(s).pop();
  }
  if(op!=='reveal')return;
  if(p.kind==='draw'){
    const pool=animals.map((a,i)=>i).filter(i=>!s.draws.includes(i));
    if(pool.length)s.draws.push(pool[Math.floor(Math.random()*pool.length)]);
    return;
  }
  if(p.kind==='rock'){s.rock=Math.min(s.rock+1,3);return;}
  if(p.kind==='finish'){s.done=true;return;}
  if(!count(p))return;
  const items=s.shown[n]??=[];
  if(!p.choices&&!['faces','gifts','task','mirrors','keys'].includes(p.kind))v=undefined;
  if(v==null)v=Array.from({length:count(p)},(_,i)=>i).find(i=>!items.includes(i));
  if(!Number.isInteger(v)||v<0||v>=count(p))return;
  if(items.includes(v)){
    if(!p.choices||items.at(-1)===v)return;
    items.splice(items.indexOf(v),1);
  }
  if(p.choices)(s.answers[n]??=[]).push(v);
  items.push(v);
}

// 學校 Wi-Fi 短暫中斷或手機從背景喚醒時，重新取回投影進度。
function listenToSession(url,receive,disconnected){
  let stream,timer,backoff=1000,paused=false;
  function stop(){
    clearTimeout(timer);
    if(stream)stream.close();
    stream=null;
  }
  function open(){
    stop();
    if(paused)return;
    const connection=stream=new EventSource(url);
    connection.onmessage=e=>{
      if(connection!==stream)return;
      backoff=1000;
      receive(JSON.parse(e.data));
    };
    connection.onerror=()=>{
      if(connection!==stream)return;
      stop();
      disconnected();
      timer=setTimeout(open,backoff);
      backoff=Math.min(5000,backoff*1.6);
    };
  }
  window.addEventListener('online',()=>{if(!stream)open()});
  window.addEventListener('offline',()=>{stop();disconnected();timer=setTimeout(open,1200)});
  window.addEventListener('pagehide',()=>{paused=true;stop()});
  window.addEventListener('pageshow',e=>{if(e.persisted){paused=false;open()}});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!stream)open()});
  open();
}
