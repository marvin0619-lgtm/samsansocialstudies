"use strict";

const scenes = [
  {
    wall:"#33575e", floor:"#385b61", light:"#73ead8", trim:"#507881",
    fixtures:[
      ["파란 비누","bottle",0,0,"#60dcde"],["양치 컵","bottle",1,0,"#ed986b"],["깨진 거울","mirror",2,0,"#a7d7e4"],["휴지 상자","crate",3,0,"#e1c4a2"],["물비누 통","bottle",4,0,"#a58dde"],
      ["걸레 양동이","bucket",0,1,"#598bd4"],["세면대 수도꼭지","sink",1,1,"#afc8cd"],["청소 표지판","sign",2,1,"#edc56c"],["타일 공구함","crate",3,1,"#be8063"],["비상 손전등","torch",4,1,"#6ed9b2"]
    ]
  },
  {
    wall:"#465070", floor:"#4d4563", light:"#c3b7ff", trim:"#646685",
    fixtures:[
      ["사회 교과서","book",0,0,"#93a9fb"],["분필 상자","crate",1,0,"#eee8cb"],["세계 지구본","ball",2,0,"#73bbdd"],["연필통","bottle",3,0,"#db8fa4"],["교탁의 종","bell",4,0,"#ecc582"],
      ["학생 책가방","crate",0,1,"#7a9ee4"],["공책 더미","book",1,1,"#c788ca"],["출석부","book",2,1,"#8bc6ac"],["모래시계","bottle",3,1,"#e3ad76"],["칠판 지우개","crate",4,1,"#dba28e"]
    ]
  },
  {
    wall:"#523d55", floor:"#614c4c", light:"#ffd185", trim:"#775866",
    fixtures:[
      ["무대 헤드셋","bell",0,0,"#a9a1cf"],["무대 조명","torch",1,0,"#f7b877"],["마이크","torch",2,0,"#83d7db"],["음악 악보","book",3,0,"#f0dcb0"],["스피커","crate",4,0,"#8a9ac6"],
      ["농구공","ball",0,1,"#f49f5d"],["우승 트로피","bell",1,1,"#ffcd76"],["행사용 상자","crate",2,1,"#ae8ada"],["청소 안내판","sign",3,1,"#edc778"],["체육용 물병","bottle",4,1,"#79c9d0"]
    ]
  },
  {
    wall:"#594854", floor:"#5c4554", light:"#ffafcb", trim:"#7f626d",
    fixtures:[
      ["물 주전자","bottle",0,0,"#8ad6e3"],["수저통","bucket",1,0,"#a6c1ca"],["급식 안내판","sign",2,0,"#eeb881"],["급식 식판","book",3,0,"#aaaedc"],["쌀 보관함","crate",4,0,"#c89c81"],
      ["식재료 상자","crate",0,1,"#b5bb79"],["배식 종","bell",1,1,"#f3bc71"],["수프 냄비","bucket",2,1,"#b299d0"],["설거지통","sink",3,1,"#85bccc"],["비상 손전등","torch",4,1,"#ed95b7"]
    ]
  }
];

function paintRoom(canvas, index) {
  const drawing = canvas.getContext("2d");
  const scene = scenes[index];
  const W = canvas.width;
  const H = canvas.height;
  drawing.clearRect(0,0,W,H);
  drawing.fillStyle = "#111827";
  drawing.fillRect(0,0,W,H);

  function project(x,y,z) {
    const scale = 1.25 - z * 0.055;
    return [W / 2 + x * scale * 54, 508 - z * 27 - y * scale * 52];
  }

  function face(coords, color, edge = "#17202d") {
    const points = coords.map(point => project(...point));
    drawing.beginPath();
    drawing.moveTo(...points[0]);
    for (const point of points.slice(1)) drawing.lineTo(...point);
    drawing.closePath();
    drawing.fillStyle = color;
    drawing.strokeStyle = edge;
    drawing.lineWidth = 1;
    drawing.fill();
    drawing.stroke();
  }

  function box(x,y,z,width,height,depth,color) {
    const right = x + width;
    const top = y + height;
    const back = z + depth;
    face([[x,y,z],[x,y,back],[x,top,back],[x,top,z]],color);
    face([[right,y,z],[right,y,back],[right,top,back],[right,top,z]],color);
    face([[x,top,z],[right,top,z],[right,top,back],[x,top,back]],color);
    face([[x,y,z],[right,y,z],[right,top,z],[x,top,z]],color);
    face([[right,y,z],[right,y,back],[right,top,back],[right,top,z]],"#0c12265c","#17202d");
    face([[x,top,z],[right,top,z],[right,top,back],[x,top,back]],"#f2f7ff27","#17202d");
    face([[x,y,z],[right,y,z],[right,top,z],[x,top,z]],"#0b102235","#17202d");
  }

  face([[-7,0,11],[7,0,11],[7,5.1,11],[-7,5.1,11]],scene.wall);
  face([[-7,0,0],[-7,0,11],[-7,5.1,11],[-7,5.1,0]],scene.trim);
  face([[7,0,0],[7,0,11],[7,5.1,11],[7,5.1,0]],scene.wall);
  for (let z=10;z>=0;z--) {
    for (let x=-7;x<7;x++) {
      const shade = (x+z)%2===0 ? "#11234230" : "#bddffe13";
      const coords = [[x,0,z],[x+1,0,z],[x+1,0,z+1],[x,0,z+1]];
      face(coords,scene.floor);
      face(coords,shade);
    }
  }

  box(-6.85,0,10.65,13.7,0.25,0.3,scene.trim);
  if (index===0) {
    for (let x=-5.4;x<0;x+=1.45) {
      box(x,0.08,9.7,1.26,3.15,0.7,"#51747e");
      box(x+0.9,1.4,9.65,0.10,0.16,0.12,"#a3c5c9");
    }
    box(1.5,1.55,10.68,4.8,1.24,0.18,"#789eac");
    box(1.35,0.85,9.6,4.9,0.26,0.9,"#b3c7c8");
  } else if (index===1) {
    box(-4,1.65,10.5,8,2.0,0.18,"#191e31");
    box(-3.75,1.82,10.28,7.5,1.62,0.12,"#2f5356");
    box(-3.9,1.65,10.12,7.8,0.1,0.24,"#a59072");
  } else if (index===2) {
    box(-5.9,0,9.35,11.8,0.55,1.45,"#876465");
    box(-5.9,0.5,10.1,2.1,3.5,0.45,"#7f3f64");
    box(3.8,0.5,10.1,2.1,3.5,0.45,"#7f3f64");
    box(-3.75,2.75,10.4,7.5,1.18,0.1,"#b69ba1");
  } else {
    box(-5.5,0.12,9.68,11,0.94,1.1,"#9d777f");
    box(-5.65,1,9.55,11.3,0.12,1.3,"#c3a69b");
    box(-4.75,1.6,10.65,9.5,1.35,0.15,"#262742");
  }

  for (const x of [-4.2,2.7]) {
    box(x,4.22,10.1,1.5,0.15,0.22,scene.light);
    const [px,py] = project(x+0.75,4.25,10);
    const glow = drawing.createRadialGradient(px,py,2,px,py,93);
    glow.addColorStop(0,scene.light+"55");
    glow.addColorStop(1,scene.light+"00");
    drawing.fillStyle = glow;
    drawing.fillRect(px-93,py-93,186,186);
  }

  function prop(type,x,y,z,color) {
    switch(type) {
      case "book":
        box(x-.42,y,z,.84,.18,.55,color);
        box(x-.35,y+.045,z-.02,.7,.085,.025,"#e6dfcf");
        box(x-.43,y+.16,z,.86,.06,.57,color);
        break;
      case "bottle":
        box(x-.28,y,z,.56,.60,.44,color);
        box(x-.12,y+.60,z+.09,.24,.19,.24,"#c6d1e2");
        break;
      case "bucket":
        box(x-.37,y,z,.74,.42,.54,color);
        box(x-.42,y+.38,z-.02,.84,.08,.62,"#b2bdcf");
        box(x-.28,y+.47,z+.13,.56,.055,.35,"#333853");
        break;
      case "sink":
        box(x-.45,y,z,.90,.24,.60,color);
        box(x-.34,y+.21,z+.08,.68,.07,.43,"#55707a");
        box(x+.24,y+.23,z+.43,.12,.3,.12,"#d3dbe0");
        box(x+.04,y+.49,z+.37,.31,.08,.13,"#d3dbe0");
        break;
      case "mirror":
      case "sign":
        box(x-.44,y,z,.88,.10,.56,color);
        box(x-.38,y+.10,z+.20,.76,.64,.12,color);
        box(x-.29,y+.19,z+.17,.58,.43,.04,type==="mirror" ? "#bddce6" : "#282c42");
        break;
      case "ball":
        box(x-.28,y,z,.56,.11,.49,color);
        box(x-.39,y+.11,z,.78,.44,.54,color);
        box(x-.29,y+.55,z+.035,.58,.13,.43,color);
        box(x-.055,y+.11,z-.025,.11,.44,.026,"#393d54");
        break;
      case "bell":
        box(x-.36,y,z,.72,.12,.52,color);
        box(x-.25,y+.12,z+.04,.5,.35,.41,color);
        box(x-.105,y+.47,z+.15,.21,.16,.19,"#e0c3a0");
        break;
      case "torch":
        box(x-.28,y,z,.56,.27,.48,color);
        box(x-.41,y+.16,z-.04,.82,.33,.31,color);
        box(x-.26,y+.22,z-.065,.52,.19,.036,scene.light);
        break;
      default:
        box(x-.42,y,z,.84,.47,.58,color);
        box(x-.12,y+.24,z-.014,.24,.10,.027,"#d8d1c6");
    }
  }

  const locations = scene.fixtures.map((fixture) => {
    const [, type, column, row, color] = fixture;
    const x = (column-2)*2.15;
    const z = row===0 ? 7.0 : 2.6;
    const stand = index===0 ? "#5c7c81" : index===1 ? "#8c7164" : index===2 ? "#74617c" : "#906e7b";
    box(x-.67,0,z-.04,1.34,.49,.82,stand);
    prop(type,x,.49,z+.05,color);
    const [px,py] = project(x,0.62,z);
    return {x:px/W*100,y:py/H*100};
  });

  const vignette = drawing.createRadialGradient(W/2,H*.52,120,W/2,H*.52,W*.60);
  vignette.addColorStop(0,"#0a122600");
  vignette.addColorStop(1,"#020512c2");
  drawing.fillStyle = vignette;
  drawing.fillRect(0,0,W,H);
  return locations;
}
