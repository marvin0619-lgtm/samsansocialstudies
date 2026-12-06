const layouts = [
  {side:-1,z:11,wall:"#395b62",floor:"#406066",sign:"#80e2dc",props:[
    ["비누","soap"],["양치 컵","cup"],["깨진 거울","mirror"],["휴지 롤","roll"],["물비누 통","bottle"],["청소 양동이","bucket"],["세면대","sink"],["미끄럼 주의 표지판","sign"],["타일 공구함","toolbox"],["손전등","torch"],["청소 솔","brush"],["걸레","rag"],["고무장갑","glove"],["종이 상자","crate"],["수건","rag"],["휴지통","bin"]]},
  {side:1,z:25,wall:"#434969",floor:"#544a65",sign:"#c0b2ff",props:[
    ["사회 교과서","book"],["분필 상자","chalk"],["지구본","globe"],["연필통","pencil"],["교탁 종","bell"],["책가방","bag"],["공책","book"],["출석부","book"],["모래시계","hour"],["칠판 지우개","eraser"],["학생 의자","chair"],["부러진 자","ruler"],["휴지통","bin"],["종이 상자","crate"],["마른 화분","plant"],["손전등","torch"]]},
  {side:-1,z:39,wall:"#543c57",floor:"#5b4753",sign:"#ffd48b",props:[
    ["헤드셋","headset"],["무대 조명","lamp"],["마이크","microphone"],["악보","music"],["스피커","speaker"],["농구공","ball"],["트로피","trophy"],["장비 상자","crate"],["행사 안내판","sign"],["물병","bottle"],["접이 의자","chair"],["손전등","torch"],["공구함","toolbox"],["바닥 걸레","rag"],["모래시계","hour"],["마른 화분","plant"]]},
  {side:1,z:53,wall:"#594352",floor:"#604759",sign:"#ffb2ce",props:[
    ["물 주전자","jug"],["수저통","cutlery"],["급식 안내판","sign"],["급식 식판","tray"],["쌀 포대","sack"],["식재료 상자","crate"],["배식 종","bell"],["수프 냄비","pot"],["설거지통","sink"],["손전등","torch"],["물 컵","cup"],["부러진 숟가락","spoon"],["종이 상자","crate"],["장갑","glove"],["주방 의자","chair"],["휴지통","bin"]]}
];

const propPositions = [
  [4.5,-4.0],[7.5,-4.4],[10.6,-4.1],[12.3,-2.3],
  [5.4,-2.0],[8.6,-2.4],[10.8,-0.7],[5.2,0.7],
  [7.6,0.3],[12.2,1.2],[4.8,3.0],[8.9,2.5],
  [10.2,3.8],[12.0,4.4],[6.5,4.4],[7.6,-0.9]
];
const paintColors = ["#70b8aa","#b9916b","#8aa3b7","#ceb687","#a18ab5","#7f9bc6","#a6bbc3","#d7b76c","#b58a69","#7dbea7"];

function makeProps(){
  return layouts.map((room,index)=>room.props.map(([name,shape],i)=>({
    name,shape,id:i,room:index,x:room.side*propPositions[i][0],
    z:room.z+propPositions[i][1],angle:((i*47+index*31)%100-50)/60,
    color:paintColors[(i+index*3)%paintColors.length]
  })));
}

function roomAt(x,z) {
  return layouts.findIndex(room => x*room.side>3 && x*room.side<13.45 && Math.abs(z-room.z)<5.35);
}

function canWalk(x,z,unlocked) {
  if(z<0.65 || z>63.9) return false;
  if(Math.abs(x)<2.72) return true;
  const roomIndex=layouts.findIndex(room=>x*room.side>=2.72 && Math.abs(z-room.z)<5.1);
  if(roomIndex<0 || roomIndex>unlocked || Math.abs(x)>13.15) return false;
  return Math.abs(x)>3.35 || Math.abs(z-layouts[roomIndex].z)<.94;
}

function boxParts(shape) {
  const wood="#75564b",metal="#9ca8b5",dark="#293245",paper="#d9cba4",bright="#e9c788";
  const b=(x,y,z,w,h,d,c)=>[x,y,z,w,h,d,c];
  switch(shape){
    case "soap":return [b(-.42,0,-.23,.84,.22,.46),b(-.32,.22,-.19,.64,.05,.38,"#8de2be")];
    case "cup":return [b(-.24,0,-.23,.48,.45,.46),b(-.17,.44,-.16,.34,.023,.32,dark),b(.24,.18,-.05,.16,.19,.13)];
    case "mirror":return [b(-.44,0,-.05,.88,.79,.15,wood),b(-.36,.09,-.075,.72,.62,.04,"#79b0c1"),b(-.04,.18,-.09,.045,.44,.025,"#2e536b")];
    case "roll":return [b(-.26,0,-.25,.52,.37,.5,paper),b(-.15,.365,-.15,.3,.024,.3,"#897760")];
    case "bottle":return [b(-.22,0,-.18,.44,.57,.36),b(-.10,.57,-.095,.20,.17,.19,metal),b(-.20,.23,-.19,.40,.15,.025,paper)];
    case "bucket":return [b(-.32,0,-.28,.64,.48,.56),b(-.38,.45,-.31,.76,.085,.62),b(-.27,.535,-.23,.54,.028,.46,dark),b(-.32,.51,-.045,.07,.23,.09,metal),b(.25,.51,-.045,.07,.23,.09,metal),b(-.32,.74,-.045,.64,.065,.09,metal)];
    case "sink":return [b(-.48,0,-.36,.96,.25,.72,metal),b(-.37,.25,-.28,.74,.04,.54,dark),b(.26,.25,.21,.12,.34,.12,metal),b(.08,.56,.12,.30,.08,.22,metal)];
    case "sign":return [b(-.35,0,-.22,.70,.08,.44,"#dec16b"),b(-.33,.08,-.08,.66,.65,.16,"#dec16b"),b(-.042,.29,-.10,.084,.27,.024,dark),b(-.042,.18,-.10,.084,.07,.025,dark)];
    case "toolbox":return [b(-.42,0,-.27,.84,.33,.54,"#ab544f"),b(-.43,.32,-.28,.86,.08,.56,dark),b(-.18,.40,-.04,.36,.12,.10,metal)];
    case "torch":return [b(-.35,0,-.13,.64,.23,.26,dark),b(-.47,0,-.22,.24,.34,.44,metal),b(-.49,.065,-.14,.027,.20,.28,bright)];
    case "brush":return [b(-.48,.13,-.055,.82,.08,.11,wood),b(.24,.12,-.17,.34,.12,.34),b(.23,0,-.19,.38,.14,.38,"#ebe0b0")];
    case "rag":return [b(-.42,0,-.31,.84,.05,.62),b(-.30,.045,-.18,.65,.06,.39),b(-.25,.085,-.12,.37,.045,.26)];
    case "glove":return [b(-.18,0,-.23,.36,.09,.38,"#d5b76e"),...[-.17,-.08,.01,.10].map(x=>b(x,0,.15,.064,.075,.24,"#d5b76e")),b(.17,0,-.13,.16,.08,.13,"#d5b76e")];
    case "bin":return [b(-.29,0,-.27,.58,.62,.54),b(-.34,.59,-.32,.68,.10,.64,metal),b(-.11,.69,-.05,.22,.075,.10,dark)];
    case "book":case "music":return [b(-.42,0,-.30,.84,.16,.60),b(-.345,.04,-.31,.69,.085,.024,paper),b(-.33,.156,-.20,.66,.028,.42,shape==="music"?paper:"#bcc4cc"),b(-.20,.183,-.08,.40,.021,.037,dark)];
    case "chalk":return [b(-.33,0,-.23,.66,.15,.46,paper),...[-.21,-.08,.05,.18].map(x=>b(x,.156,-.14,.07,.06,.28,"#e8e4df"))];
    case "globe":case "ball": {
      const y=shape==="globe"?.22:0;
      const c=shape==="globe"?"#5698ab":"#c97949";
      const parts=[b(-.23,y,-.23,.46,.12,.46,c),b(-.33,y+.12,-.30,.66,.38,.60,c),b(-.23,y+.50,-.21,.46,.13,.42,c),b(-.06,y+.18,-.31,.17,.25,.027,shape==="globe"?"#8bad74":dark)];
      if(y) parts.push(b(-.23,0,-.16,.46,.09,.32,wood),b(-.055,.09,-.045,.11,.16,.09,metal));
      return parts;
    }
    case "pencil":case "cutlery":return [b(-.29,0,-.25,.58,.43,.50),...[-.19,-.04,.12].map((x,i)=>b(x,.40,-.06,.07,.21+i*.08,.075,shape==="cutlery"?metal:bright))];
    case "bell":return [b(-.35,0,-.30,.7,.10,.60,bright),b(-.26,.10,-.21,.52,.29,.42,bright),b(-.065,.39,-.055,.13,.14,.11,metal)];
    case "bag":return [b(-.34,0,-.23,.68,.67,.46),b(-.25,.08,-.29,.50,.24,.07),b(-.22,.39,-.30,.44,.06,.06,metal),b(-.13,.67,-.055,.26,.105,.10,dark)];
    case "hour":return [b(-.26,0,-.24,.52,.08,.48,wood),b(-.26,.59,-.24,.52,.08,.48,wood),b(-.16,.09,-.14,.32,.17,.28,paper),b(-.075,.24,-.06,.15,.15,.12,metal),b(-.15,.40,-.14,.30,.17,.28,paper)];
    case "eraser":return [b(-.36,0,-.19,.72,.115,.38,dark),b(-.36,.115,-.19,.72,.115,.38,wood)];
    case "chair":return [b(-.32,.40,-.30,.64,.13,.59,wood),b(-.32,.52,.20,.64,.43,.09,wood),...[-.30,.22].flatMap(x=>[-.28,.19].map(z=>b(x,0,z,.08,.42,.08,metal)))];
    case "ruler":case "spoon":return [b(-.43,0,-.055,.72,.055,.11,shape==="spoon"?metal:wood),b(.21,0,-.12,.25,.063,.24,shape==="spoon"?metal:paper)];
    case "plant":return [b(-.24,0,-.22,.48,.34,.44,"#b0775c"),b(-.055,.34,-.03,.11,.42,.08,wood),b(-.23,.51,-.025,.24,.07,.07,wood),b(.08,.64,-.025,.19,.06,.07,wood)];
    case "headset":return [b(-.42,.03,-.15,.19,.35,.3,dark),b(.23,.03,-.15,.19,.35,.3,dark),b(-.42,.36,-.06,.84,.11,.12,metal)];
    case "lamp":return [b(-.33,0,-.20,.66,.15,.40,dark),b(-.30,.15,-.25,.60,.46,.50,metal),b(-.21,.22,-.27,.42,.30,.035,bright)];
    case "microphone":return [b(-.24,0,-.23,.48,.06,.46,dark),b(-.055,.06,-.05,.11,.53,.10,metal),b(-.16,.57,-.14,.32,.22,.28,dark),b(-.12,.61,-.154,.24,.13,.03,metal)];
    case "speaker":return [b(-.37,0,-.24,.74,.85,.48,dark),b(-.24,.13,-.26,.48,.37,.035,metal),b(-.16,.20,-.283,.32,.22,.022,dark),b(-.14,.58,-.27,.28,.16,.036,metal)];
    case "trophy":return [b(-.28,0,-.23,.56,.12,.46,wood),b(-.07,.12,-.06,.14,.20,.12,bright),b(-.24,.30,-.17,.48,.32,.34,bright),b(-.36,.39,-.095,.14,.15,.19,bright),b(.22,.39,-.095,.14,.15,.19,bright)];
    case "jug":return [b(-.27,0,-.23,.54,.51,.46),b(-.16,.51,-.15,.32,.17,.30,metal),b(-.36,.52,-.14,.22,.12,.28,metal),b(.27,.28,-.09,.18,.26,.12)];
    case "tray":return [b(-.47,0,-.32,.94,.10,.64,metal),b(-.40,.10,-.24,.37,.03,.40,dark),b(.04,.10,-.24,.36,.03,.17,dark),b(.04,.10,.0,.36,.03,.17,dark)];
    case "sack":return [b(-.35,0,-.27,.7,.46,.54,paper),b(-.18,.44,-.17,.36,.16,.34,wood)];
    case "pot":return [b(-.37,0,-.28,.74,.42,.56,metal),b(-.5,.27,-.07,.15,.11,.14,dark),b(.35,.27,-.07,.15,.11,.14,dark),b(-.39,.42,-.30,.78,.07,.6,metal),b(-.09,.49,-.07,.18,.08,.14,dark)];
    default:return [b(-.39,0,-.28,.78,.49,.56,wood),b(-.37,.48,-.26,.74,.075,.52),b(-.16,.22,-.30,.32,.095,.028,paper)];
  }
}

const hallEnd=64;
const radius=1.65;
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

function sceneGeometry() {
  const floor=[];
  const walls=[];
  const atlas=(cell,uv=[0,1,1,0])=>({image:"atlas",cell,uv});
  const wall=(x1,z1,x2,z2,color,y=0,h=3.65,texture=null)=>{
    walls.push({color,texture,p:[[x1,y,z1],[x2,y,z2],[x2,y+h,z2],[x1,y+h,z1]]});
  };
  const tiles=(left,right,z0,z1,c1,c2,cell,repeat=false)=>{
    for(let z=z0,i=0;z<z1;z+=1.6,i++){
      for(let x=left,j=0;x<right;x+=1.5,j++){
        const xx=Math.min(right,x+1.5),zz=Math.min(z1,z+1.6);
        const uv=repeat
          ? [j/4,(i%4)/4,(j+1)/4,(i%4+1)/4]
          : [(x-left)/(right-left),(z-z0)/(z1-z0),(xx-left)/(right-left),(zz-z0)/(z1-z0)];
        floor.push({color:(i+j)%2?c1:c2,texture:atlas(cell,uv),p:[[x,0,z],[xx,0,z],[xx,0,zz],[x,0,zz]]});
      }
    }
  };
  tiles(-3,3,0,hallEnd,"#435268","#38465d",0,true);
  for(const side of [-1,1]){
    let previous=0;
    for(const l of layouts.filter(v=>v.side===side)){
      for(let s=previous;s<l.z-1;s+=3) wall(side*3,s,side*3,Math.min(s+3,l.z-1),"#46516b",0,3.65,atlas(5));
      wall(side*3,l.z-1,side*3,l.z+1,l.wall,2.33,1.32,atlas(5,[.2,.36,.8,0]));
      previous=l.z+1;
    }
    for(let s=previous;s<hallEnd;s+=3)wall(side*3,s,side*3,Math.min(s+3,hallEnd),"#414c65",0,3.65,atlas(5));
  }
  wall(-3,0,3,0,"#283344",0,3.65,atlas(5));
  wall(-3,hallEnd,3,hallEnd,"#34445e",0,3.65,atlas(5));
  layouts.forEach((l,room)=>{
    const a=l.side*3,b=l.side*13.5;
    const left=Math.min(a,b),right=Math.max(a,b);
    const material=room===0?1:5;
    tiles(left,right,l.z-5.4,l.z+5.4,l.floor,"#394457",[1,2,3,4][room]);
    for(let z=l.z-5.4;z<l.z+5.4;z+=2.7)wall(b,z,b,Math.min(z+2.7,l.z+5.4),l.wall,0,3.65,atlas(material));
    for(let x=left;x<right;x+=2.1){
      wall(x,l.z-5.4,Math.min(x+2.1,right),l.z-5.4,l.wall,0,3.65,atlas(material));
    }
    const columns=8,rows=3;
    for(let row=0;row<rows;row++){
      for(let col=0;col<columns;col++){
        const x1=left+(right-left)*col/columns;
        const x2=left+(right-left)*(col+1)/columns;
        wall(x1,l.z+5.4,x2,l.z+5.4,l.wall,(rows-row-1)*3.65/rows,3.65/rows,{
          image:"interiors",cell:room,uv:[col/columns,(row+1)/rows,(col+1)/columns,row/rows]
        });
      }
    }
  });
  for(let z=4;z<hallEnd;z+=4.8){
    const x=(Math.round(z)%2?1:-1)*2.98;
    wall(x,z,x,z+1.9,"#263c60",1.62,1.24);
    wall(x-(x>0?.008:-.008),z+.90,x-(x>0?.008:-.008),z+1.03,"#526884",1.62,1.24);
  }
  return {floor,walls};
}

function paintStudent(ctx,x,foot,height,phase,moving,lean) {
  const stride=moving?Math.sin(phase)*6:0;
  const sway=moving?Math.sin(phase*2)*1.6:Math.sin(phase*.45)*.45;
  ctx.save();
  ctx.translate(x,foot);
  ctx.scale(height/100,height/100);
  ctx.fillStyle="#04081778";
  ctx.beginPath();ctx.ellipse(0,0,23,6,0,0,Math.PI*2);ctx.fill();
  ctx.translate(0,-sway);
  ctx.rotate(lean*.095);
  ctx.lineCap="round";
  ctx.lineJoin="round";
  const line=(color,width,x1,y1,x2,y2)=>{
    ctx.strokeStyle=color;ctx.lineWidth=width;
    ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
  };
  for(const side of [-1,1]){
    const step=side*stride;
    line("#14182b",13,side*8,-36,side*(8+step*.40),-9);
    line("#485c91",8,side*8,-36,side*(8+step*.40),-9);
    line("#151a30",10,side*(8+step*.40)-3,-5,side*(8+step*.40)+5,-5);
    line("#a7bfd0",2.5,side*(8+step*.40)-3,-3,side*(8+step*.40)+6,-3);
    line("#17203b",12,side*15,-65,side*19,-42+step*.55);
    line("#536b9a",8,side*15,-65,side*19,-42+step*.55);
    line("#c68473",5,side*19,-44+step*.55,side*19,-40+step*.55);
  }
  const stroke="#151a2d";
  function closed(fill,outline,draw){
    ctx.beginPath();draw();ctx.closePath();ctx.fillStyle=fill;ctx.fill();
    ctx.strokeStyle=outline;ctx.lineWidth=2.3;ctx.stroke();
  }
  closed("#435f93",stroke,()=>{
    ctx.moveTo(-11,-69);ctx.quadraticCurveTo(-19,-65,-14,-48);ctx.lineTo(-13,-35);
    ctx.quadraticCurveTo(0,-31,13,-35);ctx.lineTo(14,-48);
    ctx.quadraticCurveTo(19,-64,11,-69);
  });
  closed("#a45869",stroke,()=>{
    ctx.moveTo(-11,-62);ctx.quadraticCurveTo(-14,-57,-14,-43);
    ctx.quadraticCurveTo(0,-36,14,-43);ctx.lineTo(12,-58);
    ctx.quadraticCurveTo(6,-64,-11,-62);
  });
  line("#d3858b",2,-9,-49,8,-49);
  line("#edb592",2.7,7,-49,7,-45);
  closed("#d6a192",stroke,()=>{
    ctx.moveTo(-15,-85);ctx.quadraticCurveTo(-16,-98,0,-99);
    ctx.quadraticCurveTo(17,-98,17,-84);ctx.quadraticCurveTo(15,-70,1,-69);
    ctx.quadraticCurveTo(-14,-72,-15,-85);
  });
  closed("#343048",stroke,()=>{
    ctx.moveTo(-14,-80);ctx.quadraticCurveTo(-22,-91,-12,-99);ctx.quadraticCurveTo(-8,-105,5,-103);
    ctx.quadraticCurveTo(16,-103,19,-91);ctx.lineTo(14,-77);ctx.lineTo(9,-83);
    ctx.quadraticCurveTo(1,-77,-4,-83);ctx.lineTo(-9,-79);
  });
  line("#65536d",2.0,-10,-98,3,-100);
  ctx.restore();
}

function navigationPath(player,destination,unlocked) {
  const from=roomAt(player.x,player.z);
  const to=roomAt(destination.x,destination.z);
  if(!canWalk(destination.x,destination.z,unlocked)) return [];
  if(from===to) return [destination];
  const route=[];
  if(from>=0){
    const l=layouts[from];
    route.push({x:l.side*3.6,z:l.z},{x:l.side*2.35,z:l.z});
  }
  if(to>=0){
    const l=layouts[to];
    route.push({x:l.side*2.35,z:l.z},{x:l.side*3.6,z:l.z});
  }
  route.push(destination);
  return route;
}

function makeRenderer(canvas) {
  const ctx=canvas.getContext("2d");
  const {floor,walls}=sceneGeometry();
  const castColor=new Map();
  const illustrations={
    atlas:{columns:3,rows:2,source:"art/atlas.jpg"},
    interiors:{columns:2,rows:2,source:"art/interiors.jpg"}
  };
  let textureVersion=0;
  for(const art of Object.values(illustrations)){
    const image=new Image();
    art.image=image;
    image.addEventListener("load",()=>{textureVersion++;});
    image.src=art.source;
  }

  function drawPaint(face) {
    const {image,cell}=face.texture;
    const art=illustrations[image];
    const source=art.image;
    if(!source.complete||!source.naturalWidth)return;
    const width=source.naturalWidth/art.columns,height=source.naturalHeight/art.rows;
    const sx=(cell%art.columns)*width+.5,sy=Math.floor(cell/art.columns)*height+.5;
    const p=face.p;
    for(let i=1;i<p.length-1;i++){
      const [a,b,c]=[p[0],p[i],p[i+1]];
      const u1=b[2]-a[2],v1=b[3]-a[3],u2=c[2]-a[2],v2=c[3]-a[3];
      const determinant=u1*v2-u2*v1;
      if(Math.abs(determinant)<.000001)continue;
      const x1=b[0]-a[0],y1=b[1]-a[1],x2=c[0]-a[0],y2=c[1]-a[1];
      const xx=(x1*v2-x2*v1)/determinant,xy=(y1*v2-y2*v1)/determinant;
      const yx=(x2*u1-x1*u2)/determinant,yy=(y2*u1-y1*u2)/determinant;
      ctx.save();
      ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c[0],c[1]);ctx.closePath();
      ctx.clip();
      ctx.globalAlpha=face.texture.image==="interiors"?.96:clamp(.94-face.z*.012,.68,.91);
      ctx.transform(xx,xy,yx,yy,a[0]-xx*a[2]-yx*a[3],a[1]-xy*a[2]-yy*a[3]);
      ctx.drawImage(source,sx,sy,width-1,height-1,0,0,1,1);
      ctx.restore();
    }
  }
  const near=.17;
  let targets=[];
  let portals=[];
  let groundAt=()=>null;
  const shade=(color,mult)=>{
    const bucket=Math.round(mult*20);
    const key=color+":"+bucket;
    if(!castColor.has(key)){
      const n=parseInt(color.slice(1),16);
      const k=bucket/20;
      castColor.set(key,`rgb(${Math.round((n>>16)*k)},${Math.round(((n>>8)&255)*k)},${Math.round((n&255)*k)})`);
    }
    return castColor.get(key);
  };
  function draw(player,props,unlocked,solved,time,destination) {
    const faces=[];
    targets=[];
    portals=[];
    const sin=Math.sin(player.yaw),cos=Math.cos(player.yaw);
    let back=3.35;
    while(back>1 && !canWalk(player.x-sin*back,player.z-cos*back,unlocked))back-=.30;
    const f=canvas.width*(.52+.20*back/3.35);
    const cx=player.x-sin*back,cz=player.z-cos*back,cy=1.75+.50*back/3.35;
    const pitch=.25+(3.35-back)*.095,cp=Math.cos(pitch),sp=Math.sin(pitch);
    const cam=([x,y,z])=>{
      const dx=x-cx,dy=y-cy,dz=z-cz;
      const flat=dx*sin+dz*cos;
      return [dx*cos-dz*sin,dy*cp+flat*sp,flat*cp-dy*sp];
    };
    const screen=([x,y,z])=>[canvas.width/2+x*f/z,canvas.height*.46-y*f/z];
    groundAt=(x,y)=>{
      const u=(x-canvas.width/2)/f,v=(canvas.height*.46-y)/f;
      const down=v*cp-sp;
      if(down>=-.01)return null;
      const depth=Math.min(24,-cy/down),flat=v*sp+cp;
      return {x:cx+depth*(u*cos+flat*sin),z:cz+depth*(-u*sin+flat*cos)};
    };
    function add(p,color,base=1,outline=false,texture=null){
      const [u0,v0,u1,v1]=texture?.uv??[0,0,0,0];
      const uv=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];
      const raw=p.map((point,i)=>[...cam(point),...(uv[i]??[0,0])]);
      if(raw.every(point=>point[2]<near)||raw.every(point=>point[2]>24))return;
      const points=[];
      for(let i=0;i<raw.length;i++){
        const a=raw[i],b=raw[(i+1)%raw.length];
        if(a[2]>=near)points.push(a);
        if((a[2]>=near)!==(b[2]>=near)){
          const t=(near-a[2])/(b[2]-a[2]);
          points.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,near,a[3]+(b[3]-a[3])*t,a[4]+(b[4]-a[4])*t]);
        }
      }
      if(points.length<3)return;
      const projected=points.map(point=>[...screen(point),point[3],point[4]]);
      if(projected.every(q=>q[0]<0)||projected.every(q=>q[0]>canvas.width)||projected.every(q=>q[1]<0)||projected.every(q=>q[1]>canvas.height))return;
      const z=points.reduce((n,p)=>n+p[2],0)/points.length;
      const light=base*clamp(1.05-z*.031,.36,.98);
      faces.push({p:projected,z,color:shade(color,light),shadow:shade(color,light*.80),outline,texture});
    }
    function block(x,y,z,part,yaw=0){
      const [ox,oy,oz,w,h,d,color]=part;
      const s=Math.sin(yaw),c=Math.cos(yaw);
      const toWorld=(a,b,e)=>[x+a*c+e*s,y+b,z-a*s+e*c];
      const a=toWorld(ox,oy,oz),b=toWorld(ox+w,oy,oz),c0=toWorld(ox+w,oy,oz+d),d0=toWorld(ox,oy,oz+d);
      const A=toWorld(ox,oy+h,oz),B=toWorld(ox+w,oy+h,oz),C=toWorld(ox+w,oy+h,oz+d),D=toWorld(ox,oy+h,oz+d);
      const localX=(cx-x)*c-(cz-z)*s,localZ=(cx-x)*s+(cz-z)*c;
      if(cy>y+oy+h)add([A,B,C,D],color,1.11);
      if(localZ<oz)add([a,b,B,A],color,.96);
      if(localZ>oz+d)add([c0,d0,D,C],color,.78);
      if(localX<ox)add([d0,a,A,D],color,.74);
      if(localX>ox+w)add([b,c0,C,B],color,.84);
    }
    for(const face of floor)add(face.p,face.color,.87,true,face.texture);
    for(const face of walls)add(face.p,face.color,.96,true,face.texture);
    layouts.forEach((l,i)=>{
      const x=l.side*3;
      block(x,0,l.z,[-.14,0,-1.12,.28,2.42,.14,l.sign]);
      block(x,0,l.z,[-.14,0,.98,.28,2.42,.14,l.sign]);
      block(x,0,l.z,[-.14,2.32,-1.12,.28,.15,2.24,l.sign]);
      block(x,0,l.z,[-.22,2.54,-.37,.44,.28,.74,i<=unlocked?l.sign:"#875e68"]);
      const location=roomAt(player.x,player.z);
      if(Math.abs(player.z-l.z)<17 && (location<0 || location===i)){
        const center=cam([x,1.04,l.z]);
        if(center[2]>.8){
          const [sx,sy]=screen(center);
          portals.push({index:i,x:sx,y:sy,rx:clamp(f*.63/center[2],13,61),ry:clamp(f*.93/center[2],19,125),depth:center[2],
            destination:{x:location===i?l.side*2.3:l.side*3.66,z:l.z}});
        }
      }
      if(i>unlocked)block(x,0,l.z,[-.07,.02,-.98,.14,2.28,1.96,"#283348"]);
      block(l.side*11.9,0,l.z-4.8,[-.68,0,-.17,1.36,1.14,.34,l.wall]);
      block(l.side*11.9,0,l.z-4.8,[-.75,1.14,-.22,1.50,.10,.44,l.sign]);
    });
    block(0,0,63.7,[-.95,0,-.16,1.9,2.48,.32,unlocked===4?"#6cb9a6":"#39455b"]);
    block(0,0,63.7,[-1.03,2.49,-.18,2.06,.23,.36,unlocked===4?"#aaffce":"#9b6876"]);
    const exit=cam([0,1.08,63.65]);
    if(roomAt(player.x,player.z)<0 && exit[2]>.8 && exit[2]<19){
      const [x,y]=screen(exit);
      portals.push({index:4,x,y,rx:clamp(f*.76/exit[2],14,75),ry:clamp(f/exit[2],22,120),depth:exit[2],destination:{x:0,z:63.66}});
    }
    for(let z=5;z<63;z+=7){
      if(Math.abs(z-player.z)>25)continue;
      block(0,3.34,z,[-.60,0,-.10,1.20,.11,.20,"#5c6b86"]);
      block(0,3.27,z,[-.51,0,-.082,1.02,.07,.16,Math.round(z)%2?"#7d92b5":"#b4bed2"]);
    }
    const current = roomAt(player.x,player.z);
    for(const entries of props){
      for(const object of entries){
        if(Math.abs(object.z-player.z)>25)continue;
        for(const part of boxParts(object.shape)){
          const [a,b,c,d,e,g,color]=part;
          block(object.x,0,object.z,[a,b,c,d,e,g,color??object.color],object.angle);
        }
        if(object.room!==current||distance(object,player)>17)continue;
        const p=cam([object.x,.41,object.z]);
        if(p[2]>near){
          const [x,y]=screen(p);
          if(x>=0&&x<=canvas.width&&y>=0&&y<=canvas.height)targets.push({object,x,y,r:clamp(f*.43/p[2],12,70),depth:p[2],nearby:distance(object,player)<=radius&&!solved[object.room].has(object.id)});
        }
      }
    }

    if(destination){
      const ring=[];
      for(let i=0;i<18;i++){
        const angle=i*Math.PI/9;
        ring.push([destination.x+.26*Math.cos(angle),.016,destination.z+.26*Math.sin(angle)]);
      }
      add(ring,"#b1f3dc",1.33);
    }

    const sky=ctx.createLinearGradient(0,0,0,canvas.height);
    sky.addColorStop(0,"#030818");sky.addColorStop(.62,"#10182c");sky.addColorStop(1,"#080d19");
    ctx.fillStyle=sky;ctx.fillRect(0,0,canvas.width,canvas.height);
    faces.sort((a,b)=>b.z-a.z);
    for(const face of faces){
      ctx.beginPath();ctx.moveTo(...face.p[0]);for(const point of face.p.slice(1))ctx.lineTo(...point);ctx.closePath();
      const ys=face.p.map(p=>p[1]);
      const top=Math.max(0,Math.min(...ys)),bottom=Math.min(canvas.height,Math.max(...ys));
      if(face.outline && bottom-top>32){
        const wash=ctx.createLinearGradient(0,top,0,bottom);
        wash.addColorStop(0,face.color);wash.addColorStop(1,face.shadow);
        ctx.fillStyle=wash;
      } else ctx.fillStyle=face.color;
      ctx.fill();
      if(face.texture)drawPaint(face);
      else if(face.outline){ctx.strokeStyle="#18253b68";ctx.lineWidth=.7;ctx.stroke();}
    }
    const light=ctx.createRadialGradient(canvas.width*.49,canvas.height*.52,15,canvas.width*.50,canvas.height*.51,canvas.width*.48);
    light.addColorStop(0,"#edf4ff16");light.addColorStop(.45,"#90b0e213");light.addColorStop(1,"#111c3900");
    ctx.fillStyle=light;ctx.fillRect(0,0,canvas.width,canvas.height);
    const feet=screen(cam([player.x,0,player.z]));
    const head=screen(cam([player.x,1.43,player.z]));
    const size=clamp(feet[1]-head[1],75,canvas.height*.67);
    paintStudent(ctx,feet[0],Math.min(canvas.height*.94,feet[1]),size,time*.014,player.moving,player.lean??0);
    const vignette=ctx.createRadialGradient(canvas.width*.5,canvas.height*.58,canvas.height*.10,canvas.width*.5,canvas.height*.52,canvas.width*.58);
    vignette.addColorStop(0,"#01050d00");vignette.addColorStop(.56,"#02061034");vignette.addColorStop(1,"#02040cdb");
    ctx.fillStyle=vignette;ctx.fillRect(0,0,canvas.width,canvas.height);
    targets.sort((a,b)=>a.depth-b.depth);
    for(const target of targets.filter(t=>t.nearby)){
      const {x,y,r}=target;
      ctx.strokeStyle="#d4edeeaa";ctx.lineWidth=1.4;ctx.beginPath();
      ctx.roundRect(x-r*.62,y-r*.65,r*1.24,r*1.30,4);ctx.stroke();
    }
  }
  return {
    draw,
    get textureVersion(){return textureVersion;},
    floor: (x,y)=>groundAt(x,y),
    pick(x,y){
      const object=targets.map(t=>({t,score:Math.hypot(x-t.x,y-t.y)/t.r}))
        .filter(v=>v.score<=1).sort((a,b)=>a.score-b.score||a.t.depth-b.t.depth)[0]?.t;
      if(object) return {object:object.object};
      const portal=portals.filter(t=>Math.abs(x-t.x)<t.rx&&Math.abs(y-t.y)<t.ry)
        .sort((a,b)=>a.depth-b.depth)[0];
      return portal ? {portal} : null;
    }
  };
}

