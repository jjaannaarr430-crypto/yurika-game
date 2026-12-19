// ===== إعداد Firebase Realtime Database (للمزامنة بين أجهزة مختلفة) =====
const FIREBASE_DB_URL = "https://yurika-game-default-rtdb.firebaseio.com";

// ===== بيانات بطاقات اللعب الـ 16 =====
const playCards = [
  { id: "even_not_div4", condition: "ناتج زوجي لا يقبل القسمة على 4", bonus: "" },
  { id: "sq_minus_1", condition: "الناتج يساوي مربعاً كاملاً ناقص 1", bonus: "" },
  { id: "sum_two", condition: "مجموع رقمين من أرقامك السرية", bonus: "" },
  { id: "mul_sub_odd", condition: "اضرب رقمين ثم اطرح عدداً فردياً", bonus: "" },
  { id: "use_all_3", condition: "استخدم أرقامك السرية الثلاثة كلها", bonus: "" },
  { id: "prime", condition: "الناتج عدد أولي", bonus: "" },
  { id: "square", condition: "الناتج مربع كامل", bonus: "" },
  { id: "odd", condition: "الناتج عدد فردي", bonus: "" },
  { id: "double_or_add3", condition: "ضاعف أحد أرقامك السرية، أو أضف إليه 3", bonus: "" },
  { id: "odd_gt_3", condition: "ناتج فردي أكبر من 3", bonus: "ميزة: بدّل مكان حجرين" },
  { id: "odd_lt_5", condition: "ناتج فردي أصغر من 5", bonus: "ميزة: العب عن لاعب آخر" },
  { id: "div_3", condition: "ناتج يقبل القسمة على 3", bonus: "ميزة: أرجع حجر أي لاعب 3 خانات" },
  { id: "mul_sub_4_7", condition: "عمليتان (ضرب وطرح) والناتج من 4 إلى 7", bonus: "ميزة: اختيار حر" },
  { id: "even", condition: "الناتج عدد زوجي", bonus: "" },
  { id: "sub_any", condition: "اطرح رقماً من رقم آخر", bonus: "" },
  { id: "div_exact", condition: "اقسم رقماً على آخر بدون باقٍ", bonus: "" }
];

// ===== بيانات بطاقات العقاب الـ 10 =====
const punishmentCards = [
  { title: "العودة للخلف", desc: "ارجع 3 خانات فوراً." },
  { title: "تخطي الدور", desc: "استرح قليلاً.. خسرت دورك القادم." },
  { title: "السرعة المحددة", desc: "أقصى حركة لك في دورك القادم 4 خانات." },
  { title: "تبادل المراكز", desc: "بدّل مكان حجرك مع لاعب تختاره." },
  { title: "العودة للبداية", desc: "ارجع بحجرك إلى خانة البداية." },
  { title: "تعطيل رقم", desc: "أحد أرقامك السرية معطّل لدور واحد." },
  { title: "فرصة ثانية", desc: "اسحب ورقة لعب جديدة فوراً." },
  { title: "مؤقت أقصر", desc: "في دورك القادم لديك 15 ثانية فقط." },
  { title: "منع الضرب", desc: "لا تستخدم الضرب في دورك القادم." },
  { title: "هدية للمنافس", desc: "يتقدّم اللاعب خلفك مباشرة خانتين." }
];

// ===== تعريف خانات اللوح (1 إلى 48) =====
const specialCells = {
  1: "start",
  4: "trap",
  7: "eureka",
  11: "portal",
  14: "double",
  17: "trap",
  21: "rest",
  24: "trap",
  30: "trap",
  33: "eureka",
  36: "double",
  38: "portal",
  44: "trap",
  48: "finish"
};

const cellLabels = {
  1: "بداية",
  4: "فخ",
  7: "يوريكا",
  11: "بوابة",
  14: "مزدوج",
  17: "فخ",
  21: "استراحة",
  24: "فخ",
  30: "فخ",
  33: "يوريكا",
  36: "مزدوج",
  38: "بوابة",
  44: "فخ",
  48: "النهاية"
};

const zoneDescriptions = {
  start: { title: "بداية", desc: "نقطة انطلاق جميع اللاعبين إلى الخانة 1." },
  trap: { title: "فخ", desc: "اسحب بطاقة عقاب فوراً." },
  eureka: { title: "يوريكا", desc: "تقدّم 3 خانات إضافية." },
  double: { title: "مزدوج", desc: "معادلتان متتاليتان، وتتقدّم بمجموع الناتجين." },
  portal: { title: "بوابة", desc: "بدّل أحد أرقامك السرية برقم جديد من الرزمة." },
  rest: { title: "استراحة", desc: "خانة آمنة: لا عقوبة عليك في هذه الجولة." },
  golden: { title: "منطقة يوريكا", desc: "آخر 7 خانات. قل «يوريكا!» عند دخولها وإلا اسحب بطاقة عقاب. فيها مؤقتك 20 ثانية، وحجرك محمي من الإرجاع." },
  finish: { title: "النهاية", desc: "أول من يصل إليها بحجره الوحيد يفوز." }
};

// إطار 15x10 متصل (48 خانة تبدأ بـ 1 وتنتهي بـ 48)
const ringCoords = (() => {
  const exact = [];
  // يبدأ من أسفل يسار [10, 1] ويلف عكس عقارب الساعة حول الإطار وينتهي عند [10, 2] بجانبها
  for (let r = 10; r >= 2; r--) exact.push([r, 1]);
  for (let c = 2; c <= 15; c++) exact.push([1, c]);
  for (let r = 2; r <= 10; r++) exact.push([r, 15]);
  for (let c = 14; c >= 2; c--) exact.push([10, c]);

  const coords = {};
  for (let i = 1; i <= 48; i++) coords[i] = exact[i - 1];
  return coords;
})();

  


const playerColors = ["#e87a90", "#4299e1", "#9f7aea", "#38b2ac"];

// ===== هوية اللاعب في هذا الجهاز/التبويب =====
function getMyPlayerId() {
  let id = sessionStorage.getItem("yurika_player_id");
  if (!id) {
    id = "p_" + Math.random().toString(36).slice(2, 10);
    sessionStorage.setItem("yurika_player_id", id);
  }
  return id;
}
const MY_PLAYER_ID = getMyPlayerId();

// ===== حالة اللعبة =====
let state = {
  roomCode: "",
  players: [],
  turnIndex: 0,
  currentPlayCard: null,
  lastPunishment: null,
  turnStartedAt: null,
  turnDuration: 30
};

let pollTimer = null;
let timerInterval = null;
let lastTurnKey = "";

// ===== عناصر الواجهة =====
const lobbySection = document.getElementById("lobbySection");
const gameSection = document.getElementById("gameSection");
const roomBadge = document.getElementById("roomBadge");
const roomCodeText = document.getElementById("roomCodeText");
const syncModeText = document.getElementById("syncModeText");
const lobbyStatus = document.getElementById("lobbyStatus");
const playersBar = document.getElementById("playersBar");
const turnLabel = document.getElementById("turnLabel");
const secretNumbersArea = document.getElementById("secretNumbersArea");
const boardGrid = document.getElementById("boardGrid");
const statusEl = document.getElementById("status");
const eqInput = document.getElementById("eqInput");
const eqResult = document.getElementById("eqResult");
const playCardArea = document.getElementById("playCardArea");
const playCondition = document.getElementById("playCondition");
const playBonus = document.getElementById("playBonus");
const punishmentArea = document.getElementById("punishmentArea");
const punishmentTitle = document.getElementById("punishmentTitle");
const punishmentDesc = document.getElementById("punishmentDesc");
const legendInfo = document.getElementById("legendInfo");
const legendButtons = document.querySelectorAll(".legend .tag[data-type]");
const timerDisplay = document.getElementById("timerDisplay");

const drawSecretBtn = document.getElementById("drawSecretBtn");
const playCardBtn = document.getElementById("playCardBtn");
const punishmentBtn = document.getElementById("punishmentBtn");
const checkEqBtn = document.getElementById("checkEqBtn");
const nextTurnBtn = document.getElementById("nextTurnBtn");
const endGameBtn = document.getElementById("endGameBtn");

// ===== أدوات مساعدة =====
function generateRoomCode() {
  const num = Math.floor(100 + Math.random() * 900);
  return `EUR-${num}`;
}

function drawThreeSecrets() {
  const deck = [];
  for (let i = 1; i <= 12; i++) deck.push(i, i);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck.slice(0, 3);
}

function isPrime(n) {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
}

function isSquare(n) {
  if (n < 0) return false;
  const r = Math.floor(Math.sqrt(n));
  return r * r === n;
}

function evalSafeMath(expr) {
  const normalized = expr.replace(/×/g, "*").replace(/÷/g, "/").replace(/\s+/g, "");
  if (!/^[0-9+\-*/().]+$/.test(normalized)) {
    return { ok: false, error: "اكتبي أرقام وعمليات (+ - × ÷) فقط." };
  }
  try {
    const value = Function(`"use strict"; return (${normalized});`)();
    if (typeof value !== "number" || !Number.isFinite(value) || !Number.isInteger(value)) {
      return { ok: false, error: "الناتج لازم يكون عدد صحيح." };
    }
    return { ok: true, value };
  } catch {
    return { ok: false, error: "صياغة المعادلة غير صحيحة." };
  }
}

function checkPlayCardRule(card, expr, value, usedNums, secrets) {
  if (!card) return { ok: true };
  const normalized = expr.replace(/×/g, "*").replace(/÷/g, "/");

  switch (card.id) {
    case "even_not_div4":
      return value % 2 === 0 && value % 4 !== 0
        ? { ok: true }
        : { ok: false, reason: "الشرط: ناتج زوجي لا يقبل القسمة على 4." };
    case "sq_minus_1":
      return isSquare(value + 1)
        ? { ok: true }
        : { ok: false, reason: "الشرط: الناتج يساوي مربعاً كاملاً ناقص 1." };
    case "sum_two":
      return usedNums.length === 2 && /^\s*\d+\s*\+\s*\d+\s*$/.test(normalized)
        ? { ok: true }
        : { ok: false, reason: "الشرط: مجموع رقمين من أرقامك السرية." };
    case "mul_sub_odd":
      return normalized.includes("*") && normalized.includes("-")
        ? { ok: true }
        : { ok: false, reason: "الشرط: اضرب رقمين ثم اطرح عدداً فردياً." };
    case "use_all_3": {
      const sortedUsed = [...usedNums].sort((a, b) => a - b);
      const sortedSec = [...secrets].sort((a, b) => a - b);
      return JSON.stringify(sortedUsed) === JSON.stringify(sortedSec)
        ? { ok: true }
        : { ok: false, reason: "الشرط: استخدم أرقامك السرية الثلاثة كلها." };
    }
    case "prime":
      return isPrime(value) ? { ok: true } : { ok: false, reason: "الشرط: الناتج عدد أولي." };
    case "square":
      return isSquare(value) ? { ok: true } : { ok: false, reason: "الشرط: الناتج مربع كامل." };
    case "odd":
      return value % 2 !== 0 ? { ok: true } : { ok: false, reason: "الشرط: الناتج عدد فردي." };
    case "even":
      return value % 2 === 0 ? { ok: true } : { ok: false, reason: "الشرط: الناتج عدد زوجي." };
    case "div_3":
      return value % 3 === 0 ? { ok: true } : { ok: false, reason: "الشرط: ناتج يقبل القسمة على 3." };
    case "odd_gt_3":
      return value % 2 !== 0 && value > 3
        ? { ok: true }
        : { ok: false, reason: "الشرط: ناتج فردي أكبر من 3." };
    case "odd_lt_5":
      return value % 2 !== 0 && value < 5
        ? { ok: true }
        : { ok: false, reason: "الشرط: ناتج فردي أصغر من 5." };
    case "mul_sub_4_7":
      return normalized.includes("*") && normalized.includes("-") && value >= 4 && value <= 7
        ? { ok: true }
        : { ok: false, reason: "الشرط: ضرب وطرح والناتج من 4 إلى 7." };
    case "sub_any":
      return normalized.includes("-") ? { ok: true } : { ok: false, reason: "الشرط: اطرح رقماً من رقم آخر." };
    case "div_exact":
      return normalized.includes("/") ? { ok: true } : { ok: false, reason: "الشرط: اقسم رقماً على آخر بدون باقٍ." };
    default:
      return { ok: true };
  }
}

function getTurnDurationForPos(pos) {
  return pos >= 41 && pos <= 47 ? 20 : 30;
}

function isMyTurn() {
  const current = state.players[state.turnIndex];
  return Boolean(current && current.id === MY_PLAYER_ID);
}

// ===== المزامنة (Firebase + نسخة احتياطية محلية) =====
async function saveRoomState() {
  if (!state.roomCode) return;
  localStorage.setItem(`eureka_room_${state.roomCode}`, JSON.stringify(state));

  if (FIREBASE_DB_URL) {
    await fetch(`${FIREBASE_DB_URL}/rooms/${state.roomCode}.json`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(state)
    }).catch(() => {});
  }
}

async function fetchRoomState(code) {
  if (FIREBASE_DB_URL) {
    const res = await fetch(`${FIREBASE_DB_URL}/rooms/${code}.json`).catch(() => null);
    if (res && res.ok) {
      const data = await res.json();
      if (data) return data;
    }
  }
  const raw = localStorage.getItem(`eureka_room_${code}`);
  return raw ? JSON.parse(raw) : null;
}

function startPolling() {
  if (pollTimer) clearInterval(pollTimer);
  pollTimer = setInterval(async () => {
    if (!state.roomCode) return;
    const remote = await fetchRoomState(state.roomCode);
    if (remote && JSON.stringify(remote) !== JSON.stringify(state)) {
      state = remote;
      renderAll();
    }
  }, 1500);
}

// ===== الرسم =====
function renderBoard() {
  const center = boardGrid.querySelector(".board-center");
  boardGrid.innerHTML = "";
  if (center) boardGrid.appendChild(center);

  for (let i = 1; i <= 48; i++) {
    const type = specialCells[i] || (i >= 41 && i <= 47 ? "golden" : "normal");
    const cell = document.createElement("div");
    cell.className = `cell ${type}`;

    const [r, c] = ringCoords[i] || [1, 1];
    cell.style.gridRow = r;
    cell.style.gridColumn = c;

    const top = document.createElement("div");
    top.textContent = cellLabels[i] ? `${i} · ${cellLabels[i]}` : `${i}`;
    cell.appendChild(top);

    const tokens = document.createElement("div");
    tokens.className = "tokens";
    state.players.forEach((p) => {
      if (p.pos === i) {
        const dot = document.createElement("span");
        dot.className = "token";
        dot.style.background = p.color;
        dot.title = p.name;
        tokens.appendChild(dot);
      }
    });
    cell.appendChild(tokens);
    boardGrid.appendChild(cell);
  }
}

function renderPlayers() {
  playersBar.innerHTML = "";
  state.players.forEach((p, idx) => {
    const isMe = p.id === MY_PLAYER_ID;
    const div = document.createElement("div");
    div.className = `player-chip ${idx === state.turnIndex ? "active" : ""}`;
    const secretsText = isMe
      ? `أرقامك: ${(p.secrets || []).join("، ") || "—"}`
      : `بطاقات سرية: ${(p.secrets || []).length} (مخفية)`;

    div.innerHTML = `
      <span class="token" style="background:${p.color};display:inline-block;vertical-align:middle;margin-left:4px;"></span>
      <strong>${p.name}${isMe ? " (أنتِ)" : ""}</strong> · خانة ${p.pos}
      <div style="font-size:0.78rem;opacity:0.85;">${secretsText}</div>
    `;
    playersBar.appendChild(div);
  });

  const current = state.players[state.turnIndex];
  if (!current) return;

  const myTurn = isMyTurn();
  turnLabel.textContent = myTurn
    ? `دورك الآن (${current.name}) ✨`
    : `دور ${current.name} الآن — بانتظار دوره`;

  const me = state.players.find((p) => p.id === MY_PLAYER_ID) || current;
  secretNumbersArea.innerHTML = "";
  (me.secrets || []).forEach((num) => {
    const c = document.createElement("div");
    c.className = "card";
    c.textContent = num;
    secretNumbersArea.appendChild(c);
  });

  [drawSecretBtn, playCardBtn, punishmentBtn, checkEqBtn, nextTurnBtn].forEach((btn) => {
    if (btn) btn.disabled = !myTurn;
  });
  if (eqInput) {
    eqInput.disabled = !myTurn;
    eqInput.placeholder = myTurn ? "اكتبي معادلتك (مثال: 8 - (5 - 3))" : "بانتظار دورك...";
  }
}

function renderCards() {
  if (state.currentPlayCard) {
    playCondition.textContent = state.currentPlayCard.condition;
    playBonus.textContent = state.currentPlayCard.bonus;
    playCardArea.classList.remove("hidden");
  } else {
    playCardArea.classList.add("hidden");
  }

  if (state.lastPunishment) {
    punishmentTitle.textContent = `عقاب: ${state.lastPunishment.title}`;
    punishmentDesc.textContent = state.lastPunishment.desc;
    punishmentArea.classList.remove("hidden");
  } else {
    punishmentArea.classList.add("hidden");
  }
}

function syncTurnTimer() {
  const current = state.players[state.turnIndex];
  if (!current || !state.turnStartedAt) return;

  const key = `${state.turnIndex}_${state.turnStartedAt}`;
  if (key === lastTurnKey) return;
  lastTurnKey = key;

  stopTimer();
  const duration = state.turnDuration || getTurnDurationForPos(current.pos);

  const tick = async () => {
    const elapsed = Math.floor((Date.now() - state.turnStartedAt) / 1000);
    const remaining = Math.max(0, duration - elapsed);
    timerDisplay.textContent = String(remaining).padStart(2, "0");
    timerDisplay.style.color = remaining <= 5 && remaining > 0 ? "#e53e3e" : "var(--pink-strong)";

    if (remaining <= 0) {
      stopTimer();
      timerDisplay.textContent = "00";
      if (isMyTurn()) {
        await drawPunishment("انتهى الوقت");
        state.turnIndex = (state.turnIndex + 1) % state.players.length;
        state.turnStartedAt = Date.now();
        state.turnDuration = getTurnDurationForPos(state.players[state.turnIndex].pos);
        await saveRoomState();
        renderAll();
      }
    }
  };

  tick();
  timerInterval = setInterval(tick, 1000);
}

function startTimer(seconds) {
  stopTimer();
  state.turnDuration = seconds;
  state.turnStartedAt = Date.now();
  lastTurnKey = "";
  syncTurnTimer();
  if (state.roomCode && isMyTurn()) {
    saveRoomState();
  }
}

function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

function renderAll() {
  roomBadge.classList.remove("hidden");
  roomCodeText.textContent = state.roomCode;
  syncModeText.textContent = FIREBASE_DB_URL ? "أونلاين" : "محلي";
  lobbySection.classList.add("hidden");
  gameSection.classList.remove("hidden");
  renderPlayers();
  renderBoard();
  renderCards();
  syncTurnTimer();
}

// ===== شرح خصائص الخانات عند الضغط =====
legendButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const type = btn.dataset.type;
    const info = zoneDescriptions[type];
    if (!info || !legendInfo) return;

    const alreadyActive = btn.classList.contains("active");
    legendButtons.forEach((b) => b.classList.remove("active"));

    if (alreadyActive) {
      legendInfo.classList.add("hidden");
      legendInfo.textContent = "";
      return;
    }

    btn.classList.add("active");
    legendInfo.textContent = `${info.title}: ${info.desc}`;
    legendInfo.classList.remove("hidden");
  });
});

// ===== أحداث الغرف =====
document.getElementById("createRoomBtn").addEventListener("click", async () => {
  const name = document.getElementById("playerNameInput").value.trim() || "لاعب 1";
  const count = Number(document.getElementById("playerCountSelect").value) || 4;
  const code = generateRoomCode();

  const players = [];
  for (let i = 0; i < count; i++) {
    players.push({
      id: i === 0 ? MY_PLAYER_ID : `slot_${i + 1}`,
      name: i === 0 ? name : `بانتظار لاعب ${i + 1}`,
      color: playerColors[i % playerColors.length],
      pos: 1,
      secrets: drawThreeSecrets()
    });
  }

  state = {
    roomCode: code,
    players,
    turnIndex: 0,
    currentPlayCard: playCards[Math.floor(Math.random() * playCards.length)],
    lastPunishment: null,
    turnStartedAt: Date.now(),
    turnDuration: 30
  };

  await saveRoomState();
  startPolling();
  renderAll();
});

document.getElementById("joinRoomBtn").addEventListener("click", async () => {
  const code = document.getElementById("joinCodeInput").value.trim().toUpperCase();
  const name = document.getElementById("playerNameInput").value.trim() || "ضيف";
  if (!code) {
    lobbyStatus.textContent = "أدخلي كود الغرفة أولاً.";
    return;
  }

  const existing = await fetchRoomState(code);
  if (!existing) {
    lobbyStatus.textContent = "ما لقينا غرفة بهذا الكود.";
    return;
  }

  state = existing;
  const alreadyIdx = state.players.findIndex((p) => p.id === MY_PLAYER_ID);
  if (alreadyIdx !== -1) {
    state.players[alreadyIdx].name = name;
  } else {
    const emptySlot = state.players.find((p) => p.id && p.id.startsWith("slot_"));
    if (emptySlot) {
      emptySlot.id = MY_PLAYER_ID;
      emptySlot.name = name;
    } else if (state.players.length < 4) {
      state.players.push({
        id: MY_PLAYER_ID,
        name,
        color: playerColors[state.players.length % playerColors.length],
        pos: 1,
        secrets: drawThreeSecrets()
      });
    }
  }

  await saveRoomState();
  startPolling();
  renderAll();
});

document.getElementById("copyRoomBtn").addEventListener("click", () => {
  navigator.clipboard?.writeText(state.roomCode);
  statusEl.textContent = `تم نسخ الكود: ${state.roomCode}`;
});

// ===== البطاقات والأرقام =====
drawSecretBtn.addEventListener("click", async () => {
  if (!isMyTurn()) return;
  const current = state.players[state.turnIndex];
  if (!current) return;
  current.secrets = drawThreeSecrets();
  statusEl.textContent = `تم سحب 3 أرقام سرية جديدة لـ ${current.name} ✨`;
  await saveRoomState();
  renderAll();
});

playCardBtn.addEventListener("click", async () => {
  if (!isMyTurn()) return;
  state.currentPlayCard = playCards[Math.floor(Math.random() * playCards.length)];
  await saveRoomState();
  renderCards();
});

async function drawPunishment(reasonText = "") {
  const card = punishmentCards[Math.floor(Math.random() * punishmentCards.length)];
  state.lastPunishment = card;
  statusEl.textContent = reasonText ? `${reasonText} — تم سحب بطاقة عقاب!` : "تم سحب بطاقة عقاب!";
  await saveRoomState();
  renderCards();
}

punishmentBtn.addEventListener("click", async () => {
  if (!isMyTurn()) return;
  await drawPunishment();
});

// ===== التحقق والحركة =====
checkEqBtn.addEventListener("click", async () => {
  if (!isMyTurn()) return;
  const current = state.players[state.turnIndex];
  if (!current) return;

  const raw = eqInput.value.trim();
  if (!raw) {
    eqResult.textContent = "اكتبي معادلة أولاً.";
    return;
  }

  const usedNums = (raw.match(/\d+/g) || []).map(Number);
  const pool = [...(current.secrets || [])];
  for (const num of usedNums) {
    const idx = pool.indexOf(num);
    if (idx === -1) {
      eqResult.textContent = `الرقم ${num} مو من أرقامك السرية أو مكرر!`;
      await drawPunishment("رقم غير مسموح");
      return;
    }
    pool.splice(idx, 1);
  }

  const calc = evalSafeMath(raw);
  if (!calc.ok) {
    eqResult.textContent = calc.error;
    await drawPunishment("معادلة غير صحيحة");
    return;
  }

  if (calc.value < 1 || calc.value > 7) {
    eqResult.textContent = `الناتج ${calc.value} — لازم يكون بين 1 و 7.`;
    await drawPunishment("الناتج خارج المدى");
    return;
  }

  const ruleCheck = checkPlayCardRule(state.currentPlayCard, raw, calc.value, usedNums, current.secrets || []);
  if (!ruleCheck.ok) {
    eqResult.textContent = ruleCheck.reason;
    await drawPunishment("الشرط لم يتحقق");
    return;
  }

  let nextPos = Math.min(48, current.pos + calc.value);
  let extraMsg = "";

  if (specialCells[nextPos] === "eureka") {
    nextPos = Math.min(48, nextPos + 3);
    extraMsg = " + يوريكا (3 خانات إضافية)!";
  } else if (specialCells[nextPos] === "trap") {
    await drawPunishment("وقفتِ على فخ");
  } else if (specialCells[nextPos] === "portal") {
    current.secrets = drawThreeSecrets();
    extraMsg = " + بوابة (تبديل الأرقام السرية)!";
  }

  current.pos = nextPos;
  eqResult.textContent = `ممتاز! الناتج ${calc.value}، تحرك ${current.name} إلى الخانة ${nextPos}${extraMsg}`;
  if (nextPos === 48) {
    statusEl.textContent = `🏆 مبروك! ${current.name} وصل إلى النهاية وفاز!`;
  }

  state.currentPlayCard = playCards[Math.floor(Math.random() * playCards.length)];
  state.turnIndex = (state.turnIndex + 1) % state.players.length;
  state.turnStartedAt = Date.now();
  state.turnDuration = getTurnDurationForPos(state.players[state.turnIndex].pos);
  eqInput.value = "";

  await saveRoomState();
  renderAll();
});

nextTurnBtn.addEventListener("click", async () => {
  if (!isMyTurn() || !state.players.length) return;
  state.turnIndex = (state.turnIndex + 1) % state.players.length;
  state.turnStartedAt = Date.now();
  state.turnDuration = getTurnDurationForPos(state.players[state.turnIndex].pos);
  await saveRoomState();
  renderAll();
});

// ===== إنهاء اللعبة والعودة للبداية =====
function leaveRoomToLobby(clearRemoteRoom = false) {
  const codeToClear = state.roomCode;

  stopTimer();
  if (pollTimer) {
    clearInterval(pollTimer);
    pollTimer = null;
  }
  lastTurnKey = "";

  if (codeToClear) {
    localStorage.removeItem(`eureka_room_${codeToClear}`);
    if (clearRemoteRoom && FIREBASE_DB_URL) {
      fetch(`${FIREBASE_DB_URL}/rooms/${codeToClear}.json`, {
        method: "DELETE"
      }).catch(() => {});
    }
  }

  state = {
    roomCode: "",
    players: [],
    turnIndex: 0,
    currentPlayCard: null,
    lastPunishment: null,
    turnStartedAt: null,
    turnDuration: 30
  };

  eqInput.value = "";
  eqResult.textContent = "";
  statusEl.textContent = "جاهزة للبدء ✨";
  lobbyStatus.textContent = "أنشئي غرفة جديدة أو ادخلي بكود الغرفة.";
  timerDisplay.textContent = "00";

  roomBadge.classList.add("hidden");
  gameSection.classList.add("hidden");
  lobbySection.classList.remove("hidden");
}

endGameBtn?.addEventListener("click", () => {
  const ok = confirm("متأكدة تبين تنهين اللعبة الحالية وترجعين للبداية؟");
  if (!ok) return;
  leaveRoomToLobby(false);
});
