'use strict';
// 手機、投影主機與觀看端共用同一張遮罩。傳遞筆跡，不傳送螢幕畫面。
const Scratch=(()=>{
  const goal=116;
  const valid=point=>Array.isArray(point)&&point.length===2&&
    point.every(n=>Number.isInteger(n)&&n>=0&&n<=400);
  function mark(cells,point){
    if(!valid(point))return false;
    const [x,y]=point,before=cells.size;
    for(let u=10;u<400;u+=20)for(let v=10;v<400;v+=20){
      if((u-200)**2+(v-200)**2<39204&&(x-u)**2+(y-v)**2<=3025)cells.add(u*400+v);
    }
    return before!==cells.size;
  }
  function complete(dots){
    const cells=new Set();
    for(const p of dots)mark(cells,p);
    return cells.size>=goal;
  }
  function paint(canvas){
    const ctx=canvas.getContext('2d');
    // 固定 400 單位的畫布，換螢幕或連線重播都能回到同一個位置。
    ctx.setTransform(canvas.width/400,0,0,canvas.height/400,0,0);
    ctx.globalCompositeOperation='source-over';
    const g=ctx.createRadialGradient(158,103,18,199,208,228);
    g.addColorStop(0,'#379575');g.addColorStop(.67,'#146650');g.addColorStop(1,'#084938');
    ctx.fillStyle=g;ctx.fillRect(0,0,400,400);
    ctx.strokeStyle='#f8d581';ctx.lineWidth=4;ctx.setLineDash([6,11]);
    ctx.beginPath();ctx.arc(200,200,187,0,Math.PI*2);ctx.stroke();
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6;
      ctx.save();ctx.translate(200+151*Math.cos(a),200+151*Math.sin(a));ctx.rotate(a);
      ctx.fillStyle=j%2?'#fbe59c':'#8fc594';
      ctx.beginPath();ctx.moveTo(-15,0);ctx.quadraticCurveTo(0,-16,15,0);ctx.quadraticCurveTo(0,15,-15,0);ctx.fill();ctx.restore();
    }
    ctx.font='900 241px "Microsoft JhengHei",sans-serif';ctx.textAlign='center';
    ctx.fillStyle='#063f33';ctx.fillText('?',200,271);ctx.fillStyle='#ffeaab';ctx.fillText('?',200,263);
    ctx.globalCompositeOperation='destination-out';
    const cells=new Set();
    // 依實際擦開的範圍揭曉。同一個位置來回擦不會重複累計。
    function dab(point){
      if(!mark(cells,point))return false;
      const [x,y]=point;
      ctx.beginPath();ctx.arc(x,y,55,0,2*Math.PI);ctx.fill();
      return true;
    }
    return {dab,get full(){return cells.size>=goal},get percent(){return Math.min(100,Math.floor(100*cells.size/goal))}};
  }

  // 手指移動較快時也要補足中間的線段，直式與橫式都使用相同座標。
  function bind(target,canvas,{enabled,stroke,end,tap=false}){
    let active=null,prev=null,moved=false;
    function spot(e){
      const r=canvas.getBoundingClientRect();
      if(!r.width||!r.height)return null;
      const unit=f=>Math.max(0,Math.min(400,Math.round(f*400)));
      const point=[unit((e.clientX-r.left)/r.width),unit((e.clientY-r.top)/r.height)];
      return Math.hypot(point[0]-200,point[1]-200)>227?null:point;
    }
    function finish(){
      if(active==null)return;
      const id=active;active=null;prev=null;
      if(target.hasPointerCapture(id))target.releasePointerCapture(id);
      if(moved)end();
    }
    target.onpointerdown=e=>{
      if(!enabled()||e.button!==0||!e.isPrimary||active!=null)return;
      prev=spot(e);moved=false;
      if(!prev)return;
      active=e.pointerId;
      target.setPointerCapture(active);
      if(tap){moved=true;stroke([prev]);}
    };
    target.onpointermove=e=>{
      if(active!==e.pointerId||!enabled())return;
      const next=spot(e);
      if(!next){prev=null;return;}
      if(!prev){prev=next;return;}
      const dx=next[0]-prev[0],dy=next[1]-prev[1],distance=Math.hypot(dx,dy);
      if(distance<(moved?10:8))return;
      const count=Math.ceil(distance/22);
      const points=Array.from({length:count},(_,i)=>[
        Math.round(prev[0]+dx*(i+1)/count),Math.round(prev[1]+dy*(i+1)/count)
      ]);
      prev=next;moved=true;stroke(points);
    };
    target.onlostpointercapture=target.onpointerup=target.onpointercancel=e=>{
      if(e.pointerId===active)finish();
    };
    if(!tap)target.onclick=e=>{if(moved&&e.detail){e.stopPropagation();moved=false;}};
    return finish;
  }
  return {paint,bind,complete};
})();
