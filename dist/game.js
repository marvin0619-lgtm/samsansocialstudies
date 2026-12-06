"use strict";

const rooms = [
  {name:"화장실", topic:"국제 사회의 특성", file:"6-1", icon:"▦", color:"#8ee5c7", ghost:"거울 속 그림자", prop:"▦", hurry:"거울 안쪽에서 물방울이 떨어진다. 아직 풀지 못한 단서는 교과서에 있어."},
  {name:"교실", topic:"국제 사회 행위 주체", file:"6-1", icon:"▤", color:"#b6aaff", ghost:"빈 교탁의 감시자", prop:"▤", hurry:"아무도 없는 칠판에서 분필 소리가 난다. 교과서를 다시 펼쳐 봐."},
  {name:"강당", topic:"지구상의 지리적 문제", file:"12-1", icon:"▧", color:"#f5c484", ghost:"무대 뒤 메아리", prop:"▧", hurry:"꺼진 스피커에서 발소리가 울린다. 교과서에 이 문제를 풀 단서가 있어."},
  {name:"식당", topic:"우리나라의 국가 간 갈등 문제", file:"6-3", icon:"▩", color:"#ffaec5", ghost:"배식구의 망령", prop:"▩", hurry:"텅 빈 배식구 너머에서 식판이 끌리는 소리가 난다. 교과서에서 남은 단서를 찾아."}
];

const $ = id => document.getElementById(id);
const start = $("start");
const game = $("game");
const finish = $("finish");
const dialog = $("encounter");
const quiz = $("quiz");
const answerForm = $("answer-form");
const timer = $("timer");
const hintList = $("hint-list");
const fields = $("answer-fields");
const feedback = $("feedback");

let roomIndex = 0;
let questionIndex = 0;
let student = "";
let wrong = 0;
let answered = false;
let expired = false;
let deadline = 0;
let ticker = null;
let encounterKind = "";
let questionStarted = false;
let props = [];
let clues = [];
let solved = [];
let activeObject = null;
let nearby = null;
let lastFrame = null;
let navigationText = "";
let currentRoom = -2;
let objectText = "";
let renderedPose = "";
let routeTo = [];
let walkTarget = null;
let requestedObject = null;
let pointer = null;
const pressed = new Set();
const player = {x:0,z:2.15,yaw:0,moving:false,lean:0};
const canvas = $("room-canvas");
const renderer = makeRenderer(canvas);
const inspect = $("inspect");
const keyMap = {
  w:"forward",a:"left",s:"back",d:"right",arrowup:"forward",arrowdown:"back",
  arrowleft:"turnleft",arrowright:"turnright"
};

const room = () => rooms[roomIndex];
const question = () => questions[roomIndex][questionIndex];

function mapRoom(index) {
  const entry = rooms[index];
  const cell = document.createElement("div");
  cell.className = "floor-room";
  cell.style.setProperty("--room", entry.color);
  cell.innerHTML = '<span class="floor-symbol" aria-hidden="true"></span><div><b></b><small></small></div><span class="ordinal"></span>';
  cell.querySelector(".floor-symbol").textContent = entry.icon;
  cell.querySelector("b").textContent = entry.name;
  cell.querySelector("small").textContent = entry.topic;
  cell.querySelector(".ordinal").textContent = String(index+1).padStart(2,"0");
  return cell;
}

[0,1,2,3].forEach(index=>{
  $("map-grid").append(mapRoom(index));
});
rooms.forEach((entry,index) => {
  const step = document.createElement("li");
  step.style.setProperty("--room",entry.color);
  const count = document.createElement("span");
  count.textContent = String(index+1).padStart(2,"0");
  step.append(count,entry.name);
  $("route").append(step);
});

function switchScreen(screen) {
  for (const section of [start, game, finish]) section.hidden = section !== screen;
  window.scrollTo(0, 0);
}

function restoreCheckpoint(record) {
  if (!record || record.escaped || !Array.isArray(record.clues) || !Array.isArray(record.solved)
      || record.clues.length !== rooms.length || record.solved.length !== rooms.length) return;
  const restoredClues = [];
  const restoredSolved = [];
  let previousComplete = true;
  for(let index=0;index<rooms.length;index++){
    const available=record.clues[index], completed=record.solved[index];
    if(!Array.isArray(available)||!Array.isArray(completed)||available.length!==10
        || new Set(available).size!==10 || new Set(completed).size!==completed.length
        || available.some(id=>!Number.isInteger(id)||id<0||id>=props[index].length)
        || completed.some(id=>!available.includes(id)) || (!previousComplete&&completed.length))return;
    restoredClues.push(new Set(available));
    restoredSolved.push(new Set(completed));
    previousComplete = previousComplete && completed.length===10;
  }
  clues=restoredClues;
  solved=restoredSolved;
  const incomplete=solved.findIndex(set=>set.size<10);
  roomIndex=incomplete<0?rooms.length:incomplete;
  questionIndex=roomIndex===rooms.length?0:solved[roomIndex].size;
}

function saveCheckpoint(escaped=false) {
  studentAccount.save(student,{clues:clues.map(value=>[...value]),solved:solved.map(value=>[...value]),escaped});
}

function renderRoute() {
  document.body.style.setProperty("--room", room()?.color ?? "#95f2ce");
  const route = $("mini-route");
  route.replaceChildren();
  rooms.forEach((destination, index) => {
    const item = document.createElement("li");
    item.textContent = destination.name;
    if (index === roomIndex) item.setAttribute("aria-current", "step");
    if (index < roomIndex) {
      item.className = "done";
      item.textContent += " ✓";
    }
    route.append(item);
  });
  $("total").textContent = "전체 해결 " + (roomIndex * 10 + questionIndex) + " / 40";
}

function updatePosition() {
  const location = roomAt(player.x,player.z);
  if (location !== currentRoom) {
    currentRoom = location;
    $("room-name").textContent = location < 0 ? "중앙 복도" : rooms[location].name;
    $("room-topic").textContent = location < 0 ? "자정의 삼산중학교" : rooms[location].topic;
  }
  $("room-index").textContent = roomIndex === 4 ? "정문 개방" : "탈출 경로 " + (roomIndex+1) + " / 4";
  const destination = layouts[roomIndex];
  let navigation;
  if (!destination) {
    navigation = "정문까지 " + Math.max(0,Math.ceil(63-player.z)) + "m · 복도 끝";
  } else if (location === roomIndex) {
    navigation = rooms[roomIndex].name + " 단서 " + questionIndex + " / 10";
  } else if (location >= 0) {
    navigation = "다음 목적지 · " + rooms[roomIndex].name + " · 복도로 이동";
  } else {
    const offset = destination.z-player.z;
    const heading = Math.abs(offset)<1.35 ? "이 위치" : offset>0 ? "학교 안쪽으로" : "현관 방향으로";
    navigation = rooms[roomIndex].name + " · " + heading + " " + Math.round(Math.abs(offset)) + "m · " + (destination.side<0?"왼쪽":"오른쪽") + " 문";
  }
  if (navigationText !== navigation) {
    navigationText = navigation;
    $("direction").textContent = navigation;
  }
  nearby = location < 0 ? null : props[location].reduce((nearest,object)=>{
    const range = distance(player,object);
    return range <= radius && (!nearest || range < distance(player,nearest)) ? object : nearest;
  },null);
  const label = nearby ? "가까운 물건 · " + nearby.name : "물건에 가까이 다가가세요.";
  if (objectText !== label) {
    objectText = label;
    $("target-label").textContent = label;
  }
  inspect.disabled = !nearby;
}

function cancelWalk() {
  routeTo = [];
  walkTarget = null;
  requestedObject = null;
}

function chooseWalk(destination,object=null) {
  const route = navigationPath(player,destination,roomIndex);
  if (!route.length) return false;
  routeTo = route;
  walkTarget = destination;
  requestedObject = object;
  return true;
}

function walkToClick(x,y) {
  const hit = renderer.pick(x,y);
  if (hit?.object) {
    const object = hit.object;
    if (distance(player,object) <= radius) {
      cancelWalk();
      investigate(object);
      return;
    }
    const dx = player.x-object.x;
    const dz = player.z-object.z;
    const length = Math.hypot(dx,dz);
    const stop = {x:object.x+dx/length*.55,z:object.z+dz/length*.55};
    chooseWalk(canWalk(stop.x,stop.z,roomIndex)?stop:{x:object.x,z:object.z},object);
    return;
  }
  if (hit?.portal) {
    const {index,destination} = hit.portal;
    if (index>roomIndex) {
      $("explore-message").textContent = "이 문은 잠겨 있어요. 현재 방의 단서를 먼저 해결하세요.";
      return;
    }
    chooseWalk(destination);
    return;
  }
  const floor = renderer.floor(x,y);
  if (!floor) return;
  if (!chooseWalk(floor)) {
    $("explore-message").textContent = "걸어갈 수 있는 바닥이나 열린 문을 클릭하세요.";
  }
}

function walk(dt) {
  const turn = Number(pressed.has("turnright")) - Number(pressed.has("turnleft"));
  player.yaw = (player.yaw+turn*dt*2.25)%(Math.PI*2);
  const forward = Number(pressed.has("forward")) - Number(pressed.has("back"));
  const side = Number(pressed.has("right")) - Number(pressed.has("left"));
  const size = Math.hypot(forward,side);
  player.moving = size > 0;
  player.lean = side;
  if (!size) {
    followRoute(dt);
    return;
  }
  cancelWalk();
  const sin = Math.sin(player.yaw), cos = Math.cos(player.yaw);
  const speed = 4.25*dt/size;
  const x = player.x+(forward*sin+side*cos)*speed;
  const z = player.z+(forward*cos-side*sin)*speed;
  if (canWalk(x,player.z,roomIndex)) player.x = x;
  if (canWalk(player.x,z,roomIndex)) player.z = z;
}

function followRoute(dt) {
  let step = routeTo[0];
  while (step && distance(player,step)<.07) {
    routeTo.shift();
    step = routeTo[0];
  }
  if (!step) {
    const object = requestedObject;
    cancelWalk();
    if (object) investigate(object);
    return;
  }
  const length = distance(player,step);
  const amount = Math.min(length,4.6*dt);
  const dx = (step.x-player.x)/length;
  const dz = (step.z-player.z)/length;
  const x = player.x+dx*amount;
  const z = player.z+dz*amount;
  if (!canWalk(x,z,roomIndex)) {
    const object = requestedObject;
    cancelWalk();
    if (object && distance(player,object)<=radius) investigate(object);
    else $("explore-message").textContent = "가까운 바닥이나 열린 문을 다시 클릭하세요.";
    return;
  }
  player.x=x;
  player.z=z;
  if (length>.6 && !pointer?.drag) {
    const desired=Math.atan2(dx,dz);
    const angle=Math.atan2(Math.sin(desired-player.yaw),Math.cos(desired-player.yaw));
    player.yaw+=clamp(angle,-1.8*dt,1.8*dt);
  }
  player.lean=dx*Math.cos(player.yaw)-dz*Math.sin(player.yaw);
  player.moving=true;
}

function frame(now) {
  if (game.hidden) return;
  const dt = lastFrame === null ? 0 : Math.min(.045,(now-lastFrame)/1000);
  lastFrame = now;
  if (!quiz.open && !dialog.open) {
    walk(dt);
    if (roomIndex === 4 && player.z >= 63.45 && Math.abs(player.x)<1.35) {
      $("result").textContent = student + "번 학생이 네 방의 문제 40개를 모두 해결하고 정문을 통과했어요.";
      saveCheckpoint(true);
      switchScreen(finish);
      finish.querySelector("h1").focus();
      return;
    }
  } else {
    player.moving = false;
  }
  const pose = [player.x,player.z,player.yaw,roomIndex,questionIndex,walkTarget?.x,walkTarget?.z,renderer.textureVersion].join(":");
  if (pose !== renderedPose || player.moving) {
    renderedPose = pose;
    updatePosition();
    renderer.draw(player,props,roomIndex,solved,now,walkTarget);
  }
  requestAnimationFrame(frame);
}

function investigate(object) {
  if (!object || quiz.open || dialog.open || game.hidden) return;
  if (object.room !== roomAt(player.x,player.z) || distance(player,object) > radius) return;
  const status = $("explore-message");
  if (solved[object.room].has(object.id)) {
    status.textContent = object.name + " · 이미 해결한 단서예요.";
    return;
  }
  if (!clues[object.room].has(object.id)) {
    status.textContent = object.name + " · 단서가 없어요. 다른 물건을 조사해 보세요.";
    return;
  }
  if (questionStarted && activeObject !== object) {
    status.textContent = activeObject.name + "에서 발견한 문제를 먼저 풀어 보세요.";
    return;
  }
  if (object.room !== roomIndex) {
    status.textContent = "이 방의 단서는 모두 해결했어요.";
    return;
  }
  status.textContent = object.name + " · 숨겨진 문제를 찾았어요.";
  activeObject = object;
  openQuestion();
}

window.addEventListener("keydown",event=>{
  if (game.hidden || quiz.open || dialog.open || event.altKey || event.ctrlKey || event.metaKey) return;
  const key=event.key.toLowerCase();
  if (keyMap[key]) {
    event.preventDefault();
    pressed.add(keyMap[key]);
  }
  if (key==="e" && !event.repeat) {
    event.preventDefault();
    cancelWalk();
    investigate(nearby);
  }
});
window.addEventListener("keyup",event=>{
  pressed.delete(keyMap[event.key.toLowerCase()]);
});
window.addEventListener("blur",()=>pressed.clear());
document.addEventListener("visibilitychange",()=>pressed.clear());

for(const button of $("move-pad").querySelectorAll("button")){
  button.addEventListener("click",()=>{
    player.yaw += button.dataset.key === "turnleft" ? -.65 : .65;
    canvas.focus({preventScroll:true});
  });
}
inspect.addEventListener("click",()=>{
  cancelWalk();
  investigate(nearby);
});
canvas.addEventListener("pointerdown",event=>{
  if (!event.isPrimary || event.button!==0) return;
  canvas.setPointerCapture(event.pointerId);
  pointer={id:event.pointerId,x:event.clientX,y:event.clientY,lastX:event.clientX,drag:false};
});
canvas.addEventListener("pointermove",event=>{
  if (pointer?.id!==event.pointerId) return;
  if (Math.hypot(event.clientX-pointer.x,event.clientY-pointer.y)>7) pointer.drag=true;
  if (pointer.drag) player.yaw-=(event.clientX-pointer.lastX)*.008;
  pointer.lastX=event.clientX;
});
canvas.addEventListener("pointerup",event=>{
  if (pointer?.id!==event.pointerId) return;
  const wasDrag=pointer.drag;
  pointer=null;
  if (wasDrag || game.hidden || quiz.open || dialog.open) return;
  const rect=canvas.getBoundingClientRect();
  walkToClick((event.clientX-rect.left)*canvas.width/rect.width,(event.clientY-rect.top)*canvas.height/rect.height);
});
canvas.addEventListener("pointercancel",()=>{pointer=null;});

function openQuestion() {
  pressed.clear();
  cancelWalk();
  if (!questionStarted) {
    renderQuestion();
    questionStarted = true;
    deadline = Date.now() + 180000;
    clearInterval(ticker);
    tick();
    ticker = setInterval(tick, 200);
  }
  quiz.showModal();
  $("prompt").focus({preventScroll:true});
}

function shuffled(values) {
  const options = [...values];
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  return options;
}

function renderQuestion() {
  const q = question();
  answered = false;
  expired = false;
  wrong = 0;
  feedback.textContent = "";
  hintList.replaceChildren();
  fields.replaceChildren();
  $("submit").disabled = false;
  $("object-in-quiz").textContent = activeObject.name + "에서 발견한 단서";
  $("counter").textContent = "문제 " + (questionIndex + 1) + " / " + questions[roomIndex].length;
  $("progress").value = questionIndex;
  $("total").textContent = "전체 해결 " + (roomIndex * 10 + questionIndex) + " / 40";
  $("source").textContent = "📖 교과서 " + q.page + "쪽 · 첨부 자료 " + room().file;
  $("question-type").textContent = q.choices ? "5지선다" : "주관식 · 핵심 용어";
  $("example").hidden = !q.example;
  $("example-text").textContent = q.example ?? "";
  $("prompt").textContent = q.prompt;
  if (q.choices) {
    shuffled([q.answer, ...q.choices]).forEach((choice, index) => {
      const label = document.createElement("label");
      label.className = "option";
      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = "answer";
      radio.value = choice;
      radio.required = true;
      const number = document.createElement("strong");
      number.textContent = String(index + 1).padStart(2, "0");
      number.setAttribute("aria-hidden", "true");
      const optionText = document.createElement("span");
      optionText.textContent = choice;
      label.append(radio, number, optionText);
      fields.append(label);
    });
  } else {
    const input = document.createElement("input");
    input.type = "text";
    input.name = "answer";
    input.required = true;
    input.maxLength = 120;
    input.autocomplete = "off";
    input.placeholder = "교과서에서 찾은 용어를 입력하세요";
    input.setAttribute("aria-label", "주관식 답안");
    fields.append(input);
  }
}

function tick() {
  const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
  timer.textContent = String(Math.floor(seconds / 60)).padStart(2,"0") + ":" + String(seconds % 60).padStart(2,"0");
  timer.classList.toggle("urgent", seconds <= 30);
  if (seconds === 0 && !expired && !answered) {
    expired = true;
    clearInterval(ticker);
    showGhost("timeout", "3분이 지났어", room().hurry, "계속 풀기");
  }
}

function showGhost(kind, title, message, action) {
  encounterKind = kind;
  pressed.clear();
  dialog.dataset.kind = kind;
  dialog.dataset.room = String(roomIndex);
  $("ghost-name").textContent = room().ghost;
  $("ghost-prop").textContent = room().prop;
  $("encounter-title").textContent = title;
  $("ghost-text").textContent = message;
  $("ack").textContent = action;
  dialog.showModal();
}

function normalize(value) {
  return value.normalize("NFKC").toLocaleLowerCase("ko-KR").replace(/[\s\p{P}]/gu, "");
}

function hintsFor(q) {
  const opening = "교과서 " + q.page + "쪽에서 「" + q.section + "」 부분을 찾아봐.";
  const final = q.choices
    ? "고민된다면 ‘" + q.answer.split(/\s+/).slice(0,2).join(" ") + "’로 시작하는 선택지를 교과서 내용과 대조해 봐."
    : "정답은 띄어쓰기를 빼면 " + Array.from(normalize(q.answer)).length + "글자야. 첫 글자는 ‘" + q.answer[0] + "’이야.";
  return [opening, ...q.hints, final];
}

$("join").addEventListener("submit", event => {
  event.preventDefault();
  if(!studentAccount.canStart()) return;
  student = $("student").value.trim();
  if(!/^[0-9]{1,12}$/.test(student))return;
  roomIndex = 0;
  questionIndex = 0;
  switchScreen(game);
  questionStarted = false;
  props = makeProps();
  clues = props.map(entries => new Set(shuffled(entries.map(object=>object.id)).slice(0,10)));
  solved = rooms.map(()=>new Set());
  const saved=studentAccount.progress();
  if(saved?.student_number===student)restoreCheckpoint(saved.checkpoint);
  activeObject = null;
  pressed.clear();
  const destination=layouts[roomIndex];
  const nearCheckpoint=(roomIndex>0||questionIndex>0)?(destination?.z??62)-3:2.15;
  Object.assign(player,{x:0,z:nearCheckpoint,yaw:0,moving:false,lean:0});
  cancelWalk();
  lastFrame = null;
  currentRoom = -2;
  navigationText = "";
  objectText = "";
  renderedPose = "";
  $("save-status").textContent = "";
  $("explore-message").textContent = destination ? "바닥이나 열린 문을 클릭해 " + room().name + " 문으로 가세요." : "중앙 복도 끝 정문까지 걸어가세요.";
  renderRoute();
  canvas.focus({preventScroll:true});
  requestAnimationFrame(frame);
});

answerForm.addEventListener("submit", event => {
  event.preventDefault();
  if (!questionStarted || answered || dialog.open || !quiz.open) return;
  if (!expired && Date.now() >= deadline) {
    tick();
    return;
  }
  const q = question();
  const response = new FormData(answerForm).get("answer");
  if (!response?.trim()) {
    feedback.textContent = "답을 입력해 주세요.";
    return;
  }
  const correct = q.choices ? response === q.answer : [q.answer, ...q.aliases].some(answer => normalize(answer) === normalize(response));
  if (!correct) {
    const hints = hintsFor(q);
    if (wrong < hints.length) {
      const hint = document.createElement("li");
      hint.textContent = hints[wrong++];
      hintList.append(hint);
      feedback.textContent = "다시 찾아봐요. 힌트 " + wrong + " / 5 · " + hint.textContent;
    } else {
      feedback.textContent = "힌트 5개를 모두 받았어요. 교과서와 받은 힌트를 보고 다시 풀어 보세요.";
    }
    return;
  }
  answered = true;
  clearInterval(ticker);
  $("submit").disabled = true;
  const solved = questionIndex + 1;
  $("progress").value = solved;
  $("total").textContent = "전체 해결 " + (roomIndex * 10 + solved) + " / 40";
  const roomDone = solved === questions[roomIndex].length;
  const action = roomDone ? "열린 문 확인" : "탐색 계속";
  showGhost("correct", roomDone ? "정답! 잠긴 문이 열렸어" : "정답! 단서를 찾았어", "정답 · " + q.answer + "\n" + q.explain, action);
});

dialog.addEventListener("cancel", event => event.preventDefault());
$("close-quiz").addEventListener("click", () => quiz.close());
$("ack").addEventListener("click", () => {
  dialog.close();
  if (encounterKind === "timeout") {
    if (!quiz.open) openQuestion();
    fields.querySelector("input")?.focus();
    return;
  }
  quiz.close();
  solved[roomIndex].add(activeObject.id);
  activeObject = null;
  questionStarted = false;
  questionIndex++;
  if (questionIndex === questions[roomIndex].length) {
    roomIndex++;
    questionIndex = 0;
    $("explore-message").textContent = roomIndex === rooms.length
      ? "정문이 열렸어요. 중앙 복도 끝 정문까지 걸어가세요."
      : rooms[roomIndex].name + " 문이 열렸어요. 복도로 나가 다음 방을 찾아가세요.";
  } else {
    $("explore-message").textContent = "단서를 해결했어요. 다른 물건을 찾아보세요.";
  }
  renderRoute();
  saveCheckpoint();
  canvas.focus({preventScroll:true});
});

$("restart").addEventListener("click", () => {
  student = "";
  $("join").reset();
  $("student").value=studentAccount.progress()?.student_number??"";
  switchScreen(start);
  $("student").focus();
});
