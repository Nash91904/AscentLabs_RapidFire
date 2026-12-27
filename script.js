const questions = [
  { q: "What does HTML stand for?", options: ["HyperText Markup Language", "High Tech Modern Language", "Hyperlink Text Mode Language", "Home Tool Markup Language"], answer: 0 },
  { q: "Which CSS property changes text colour?", options: ["font-color", "color", "text-style", "background"], answer: 1 },
  { q: "Which data structure is First In, First Out?", options: ["Stack", "Tree", "Queue", "Graph"], answer: 2 },
  { q: "What is 5 in binary?", options: ["110", "100", "111", "101"], answer: 3 },
  { q: "Which keyword declares a constant in JavaScript?", options: ["let", "const", "var", "static"], answer: 1 },
  { q: "Which of these is an operating system?", options: ["Linux", "Chrome", "Python", "Oracle"], answer: 0 },
  { q: "What does HTTP error 404 mean?", options: ["Server crashed", "Access denied", "Not found", "Request timeout"], answer: 2 },
  { q: "How many bits are in 1 byte?", options: ["4", "16", "10", "8"], answer: 3 },
  { q: "Which OSI layer handles routing?", options: ["Transport", "Network", "Data link", "Session"], answer: 1 },
  { q: "Which Git command saves a snapshot to local history?", options: ["git push", "git add", "git commit", "git clone"], answer: 2 },
  { q: "Which CPU scheduling uses a time quantum?", options: ["Round Robin", "FCFS", "SJF", "Priority"], answer: 0 },
  { q: "What does CPU stand for?", options: ["Computer Personal Unit", "Central Processing Unit", "Central Program Utility", "Control Processing User"], answer: 1 }
];

const TIME_LIMIT = 15;
const get = (id) => document.getElementById(id);

let order = [];
let current = 0;
let score = 0;
let timeLeft = TIME_LIMIT;
let timerId;
let missed = [];

function getBest() {
  return Number(localStorage.getItem("rapidFireBest")) || 0;
}

function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function showScreen(name) {
  ["start", "quiz", "result"].forEach((screen) => {
    get(screen + "-screen").hidden = screen !== name;
  });
}

function startQuiz() {
  clearInterval(timerId);
  order = shuffle(questions);
  current = 0;
  score = 0;
  missed = [];
  showScreen("quiz");
  showQuestion();
}

function showQuestion() {
  const item = order[current];
  get("progress").textContent = `Q ${current + 1}/${order.length}`;
  get("score").textContent = `Score: ${score}`;
  get("question").textContent = item.q;
  get("options").innerHTML = "";

  item.options.forEach((text, index) => {
    const button = document.createElement("button");
    button.className = "option";
    button.textContent = `${index + 1}. ${text}`;
    button.addEventListener("click", () => choose(index));
    get("options").append(button);
  });

  timeLeft = TIME_LIMIT;
  updateTimer();
  timerId = setInterval(tick, 1000);
}

function updateTimer() {
  get("timer").textContent = `${timeLeft}s`;
  get("fill").style.width = `${(timeLeft / TIME_LIMIT) * 100}%`;
}

function tick() {
  timeLeft--;
  updateTimer();
  if (timeLeft === 0) choose(-1); // -1 means no answer
}

function choose(picked) {
  clearInterval(timerId);
  const item = order[current];
  const buttons = document.querySelectorAll(".option");

  buttons.forEach((button) => (button.disabled = true));
  buttons[item.answer].classList.add("correct");

  if (picked === item.answer) {
    score++;
    get("score").textContent = `Score: ${score}`;
  } else {
    if (picked >= 0) buttons[picked].classList.add("wrong");
    missed.push(item);
  }

  setTimeout(nextQuestion, 800);
}

function nextQuestion() {
  current++;
  if (current < order.length) {
    showQuestion();
  } else {
    showResults();
  }
}

function showResults() {
  const best = Math.max(score, getBest());
  localStorage.setItem("rapidFireBest", best);

  get("final-score").textContent = `${score} / ${order.length}`;
  get("best-end").textContent = `High score: ${best}`;
  get("review").innerHTML = "";

  missed.forEach((item) => {
    const p = document.createElement("p");
    p.className = "missed";
    p.textContent = `${item.q} Answer: ${item.options[item.answer]}`;
    get("review").append(p);
  });

  showScreen("result");
}

get("start-btn").addEventListener("click", startQuiz);
get("restart-btn").addEventListener("click", startQuiz);

document.addEventListener("keydown", (event) => {
  if (get("quiz-screen").hidden) return;
  const button = document.querySelectorAll(".option")[Number(event.key) - 1];
  if (button && !button.disabled) choose(Number(event.key) - 1);
});

get("best-start").textContent = `High score: ${getBest()}`;
