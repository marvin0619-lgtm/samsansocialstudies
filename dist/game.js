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
let locations = [];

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

function extraRoom(name) {
  const cell = document.createElement("div");
  cell.className = "floor-extra";
  cell.textContent = name;
  return cell;
}

$("upper").append(mapRoom(0), extraRoom("계단"), mapRoom(1));
$("lower").append(mapRoom(3), extraRoom("현관 홀"), mapRoom(2));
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

function renderRoom() {
  const entry = room();
  document.body.style.setProperty("--room", entry.color);
  $("room-index").textContent = "탈출 경로 " + (roomIndex + 1) + " / " + rooms.length;
  $("room-name").textContent = entry.name;
  $("room-topic").textContent = entry.topic;
  locations = paintRoom($("room-canvas"), roomIndex);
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
}

function renderTargets(focusTarget = false) {
  const container = $("hotspots");
  const fixtures = scenes[roomIndex].fixtures;
  container.replaceChildren();
  let target;
  fixtures.forEach(([name],index) => {
    const button = document.createElement("button");
    button.className = "hotspot";
    button.type = "button";
    button.style.left = locations[index].x + "%";
    button.style.top = locations[index].y + "%";
    button.title = name;
    const badge = document.createElement("span");
    const solved = index < questionIndex;
    const active = index === questionIndex;
    badge.textContent = solved ? "✓" : String(index+1).padStart(2,"0");
    button.append(badge);
    button.setAttribute("aria-label", name + (solved ? " · 해결 완료" : active ? " · 조사할 물건" : " · 잠김"));
    if (solved) button.setAttribute("aria-pressed", "true");
    if (active) {
      button.classList.add("active");
      target = button;
    }
    button.addEventListener("click", () => {
      if (!active) {
        $("explore-message").textContent = solved ? "이미 해결한 단서입니다." : "먼저 빛나는 물건을 조사하세요.";
        return;
      }
      if (dialog.open || quiz.open) return;
      $("explore-message").textContent = "빛나는 물건을 클릭해 단서를 조사하세요.";
      openQuestion();
    });
    container.append(button);
  });
  $("target-label").textContent = "조사할 물건 · " + fixtures[questionIndex][0];
  $("total").textContent = "전체 해결 " + (roomIndex * 10 + questionIndex) + " / 40";
  $("explore-message").textContent = "빛나는 물건을 클릭해 단서를 조사하세요.";
  if (focusTarget) target?.focus({preventScroll:true});
}

function openQuestion() {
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
  student = $("student").value.trim();
  roomIndex = 0;
  questionIndex = 0;
  switchScreen(game);
  questionStarted = false;
  renderRoom();
  renderTargets(true);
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
  const action = roomDone ? (roomIndex === rooms.length - 1 ? "학교 탈출" : rooms[roomIndex + 1].name + " 입장") : "방으로 돌아가기";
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
  questionStarted = false;
  questionIndex++;
  if (questionIndex === questions[roomIndex].length) {
    roomIndex++;
    questionIndex = 0;
    if (roomIndex === rooms.length) {
      $("result").textContent = student + "번 학생이 네 방의 문제 40개를 모두 해결했어요.";
      switchScreen(finish);
      finish.querySelector("h1").focus();
      return;
    }
    renderRoom();
    window.scrollTo(0,0);
  }
  renderTargets(true);
});

$("restart").addEventListener("click", () => {
  student = "";
  $("join").reset();
  switchScreen(start);
  $("student").focus();
});
