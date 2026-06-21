const words = [
  { word: "wood", chinese: "木材", example: "The house is made of wood.", icon: "🪵", reward: "wood" },
  { word: "brick", chinese: "砖块", example: "The wall is made of bricks.", icon: "🧱", reward: "brick" },
  { word: "glass", chinese: "玻璃", example: "The window is made of glass.", icon: "💠", reward: "glass" },
  { word: "door", chinese: "门", example: "Please open the door.", icon: "🚪", reward: "door" },
  { word: "window", chinese: "窗户", example: "The window is big and bright.", icon: "🪟", reward: "window" },
  { word: "bed", chinese: "床", example: "I sleep on the bed.", icon: "🛏️", reward: "bed" },
  { word: "desk", chinese: "书桌", example: "I study at my desk.", icon: "🗄️", reward: "desk" },
  { word: "chair", chinese: "椅子", example: "I sit on the chair.", icon: "🪑", reward: "chair" },
  { word: "lamp", chinese: "台灯", example: "The lamp is on the desk.", icon: "💡", reward: "lamp" },
  { word: "sofa", chinese: "沙发", example: "I sit on the sofa.", icon: "🛋️", reward: "sofa" }
];

const screens = document.querySelectorAll(".screen");
const rewardToast = document.getElementById("reward-toast");
let learnIndex = 0;
let quizIndex = 0;
let unlocked = [];
let toastTimer;

function showScreen(id) {
  screens.forEach(screen => screen.classList.toggle("active", screen.id === id));
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderLearnWord() {
  const item = words[learnIndex];
  document.getElementById("learn-icon").textContent = item.icon;
  document.getElementById("learn-count").textContent = `${learnIndex + 1} / ${words.length}`;
  document.getElementById("learn-word").textContent = item.word;
  document.getElementById("learn-chinese").textContent = item.chinese;
  document.getElementById("learn-example").textContent = item.example;
  document.getElementById("learn-progress").style.width = `${(learnIndex + 1) / words.length * 100}%`;
  document.getElementById("next-word-btn").textContent = learnIndex === words.length - 1 ? "开始小测验 →" : "下一个单词 →";
}

function shuffledOptions(correct) {
  const others = words.filter(item => item.chinese !== correct).sort(() => Math.random() - .5).slice(0, 3);
  return [...others.map(item => item.chinese), correct].sort(() => Math.random() - .5);
}

function renderQuiz() {
  const item = words[quizIndex];
  const options = document.getElementById("answer-options");
  document.getElementById("quiz-count").textContent = `${quizIndex + 1} / ${words.length}`;
  document.getElementById("quiz-word").textContent = item.word;
  document.getElementById("quiz-progress").style.width = `${quizIndex / words.length * 100}%`;
  document.getElementById("quiz-feedback").textContent = "";
  options.innerHTML = "";

  shuffledOptions(item.chinese).forEach(option => {
    const button = document.createElement("button");
    button.className = "answer-btn";
    button.textContent = option;
    button.addEventListener("click", () => checkAnswer(button, option));
    options.appendChild(button);
  });
}

function checkAnswer(button, answer) {
  const item = words[quizIndex];
  if (answer !== item.chinese) {
    button.classList.add("wrong");
    document.getElementById("quiz-feedback").textContent = "再想一想，你可以的！";
    setTimeout(() => button.classList.remove("wrong"), 550);
    return;
  }

  document.querySelectorAll(".answer-btn").forEach(btn => btn.disabled = true);
  button.classList.add("correct");
  document.getElementById("quiz-feedback").textContent = `答对了！解锁 ${item.reward}`;
  unlocked.push(item);
  showReward(item);
  document.getElementById("quiz-progress").style.width = `${(quizIndex + 1) / words.length * 100}%`;

  setTimeout(() => {
    quizIndex += 1;
    if (quizIndex < words.length) renderQuiz();
    else {
      renderInventory();
      showScreen("build-screen");
    }
  }, 850);
}

function showReward(item) {
  clearTimeout(toastTimer);
  rewardToast.textContent = `${item.icon} New reward: ${item.reward}!`;
  rewardToast.classList.add("show");
  toastTimer = setTimeout(() => rewardToast.classList.remove("show"), 1300);
}

function renderInventory() {
  const inventory = document.getElementById("inventory");
  inventory.innerHTML = "";
  unlocked.forEach(item => {
    const button = document.createElement("button");
    button.className = "inventory-item";
    button.innerHTML = `<span class="item-icon">${item.icon}</span><span class="item-name">${item.reward}</span>`;
    button.title = `添加 ${item.reward}`;
    button.addEventListener("click", () => addToRoom(item));
    inventory.appendChild(button);
  });
}

function addToRoom(item) {
  const room = document.getElementById("room");
  const placed = document.createElement("div");
  const offset = room.querySelectorAll(".placed-item").length * 13;
  placed.className = "placed-item";
  placed.textContent = item.icon;
  placed.title = item.reward;
  placed.style.left = `${20 + offset % Math.max(40, room.clientWidth - 100)}px`;
  placed.style.top = `${220 + offset % 80}px`;
  room.appendChild(placed);
  makeDraggable(placed, room);
  updateRoomHint();
}

function makeDraggable(element, container) {
  element.addEventListener("pointerdown", event => {
    event.preventDefault();
    element.setPointerCapture(event.pointerId);
    const rect = element.getBoundingClientRect();
    const parentRect = container.getBoundingClientRect();
    const offsetX = event.clientX - rect.left;
    const offsetY = event.clientY - rect.top;

    function move(moveEvent) {
      const maxX = container.clientWidth - element.offsetWidth;
      const maxY = container.clientHeight - element.offsetHeight;
      const x = Math.max(0, Math.min(maxX, moveEvent.clientX - parentRect.left - offsetX));
      const y = Math.max(0, Math.min(maxY, moveEvent.clientY - parentRect.top - offsetY));
      element.style.left = `${x}px`;
      element.style.top = `${y}px`;
    }

    function stop() {
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerup", stop);
      element.removeEventListener("pointercancel", stop);
    }

    element.addEventListener("pointermove", move);
    element.addEventListener("pointerup", stop);
    element.addEventListener("pointercancel", stop);
  });
}

function updateRoomHint() {
  const hint = document.querySelector(".room-hint");
  hint.style.display = document.querySelector(".placed-item") ? "none" : "block";
}

function resetGame() {
  learnIndex = 0;
  quizIndex = 0;
  unlocked = [];
  document.querySelectorAll(".placed-item").forEach(item => item.remove());
  updateRoomHint();
  showScreen("start-screen");
}

document.getElementById("start-btn").addEventListener("click", () => {
  renderLearnWord();
  showScreen("learn-screen");
});

document.getElementById("next-word-btn").addEventListener("click", () => {
  if (learnIndex < words.length - 1) {
    learnIndex += 1;
    renderLearnWord();
  } else {
    renderQuiz();
    showScreen("quiz-screen");
  }
});

document.getElementById("reset-btn").addEventListener("click", () => {
  document.querySelectorAll(".placed-item").forEach(item => item.remove());
  updateRoomHint();
});

document.getElementById("finish-btn").addEventListener("click", () => showScreen("summary-screen"));
document.getElementById("play-again-btn").addEventListener("click", resetGame);
document.querySelector(".brand").addEventListener("click", event => { event.preventDefault(); resetGame(); });
