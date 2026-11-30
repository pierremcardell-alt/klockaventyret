const LEVELS = [
  { name: "Nivå 1 · Hel och halv timme", minutes: [0, 30] },
  { name: "Nivå 2 · Kvart över och kvart i", minutes: [15, 45] },
  { name: "Nivå 3 · Fem över och fem i", minutes: [5, 55] },
  { name: "Nivå 4 · Tio och tjugo över/i", minutes: [10, 20, 40, 50] },
  { name: "Nivå 5 · Var femte minut", minutes: [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55] },
  { name: "Nivå 6 · Alla möjliga klockslag", minutes: Array.from({ length: 60 }, (_, minute) => minute) }
];

const QUESTIONS_PER_LEVEL = 15;
const $ = selector => document.querySelector(selector);
const clock = $("#clock");
const hourHand = $("#hour");
const minuteHand = $("#minute");

for (let number = 1; number <= 12; number++) {
  const angle = (number * 30 - 90) * Math.PI / 180;
  const element = document.createElement("div");
  element.className = "num";
  element.textContent = number;
  element.style.left = 50 + 40 * Math.cos(angle) + "%";
  element.style.top = 50 + 40 * Math.sin(angle) + "%";
  clock.appendChild(element);
}

let questions = [];
let questionIndex = 0;
let score = 0;
let locked = false;

function formatTime(hour, minute) {
  return String(hour).padStart(2, "0") + ":" + String(minute).padStart(2, "0");
}

function digital24Pair(hour, minute) {
  let firstHour;
  let secondHour;
  if (hour === 12) {
    firstHour = 0;
    secondHour = 12;
  } else {
    firstHour = hour;
    secondHour = hour + 12;
  }
  return `${formatTime(firstHour, minute)} / ${formatTime(secondHour, minute)}`;
}

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function createQuestions() {
  const result = [];
  LEVELS.forEach((level, levelIndex) => {
    const usedTimes = new Set();
    while (usedTimes.size < QUESTIONS_PER_LEVEL) {
      const hour = 1 + Math.floor(Math.random() * 12);
      const minute = randomItem(level.minutes);
      const key = formatTime(hour, minute);
      if (!usedTimes.has(key)) {
        usedTimes.add(key);
        result.push({ h: hour, m: minute, levelNumber: levelIndex + 1, levelName: level.name });
      }
    }
  });
  return result;
}

function spokenTime(hour, minute) {
  const nextHour = hour === 12 ? 1 : hour + 1;
  if (minute === 0) return `klockan ${hour}`;
  if (minute === 5) return `fem över ${hour}`;
  if (minute === 10) return `tio över ${hour}`;
  if (minute === 15) return `kvart över ${hour}`;
  if (minute === 20) return `tjugo över ${hour}`;
  if (minute === 25) return `fem i halv ${nextHour}`;
  if (minute === 30) return `halv ${nextHour}`;
  if (minute === 35) return `fem över halv ${nextHour}`;
  if (minute === 40) return `tjugo i ${nextHour}`;
  if (minute === 45) return `kvart i ${nextHour}`;
  if (minute === 50) return `tio i ${nextHour}`;
  if (minute === 55) return `fem i ${nextHour}`;
  return formatTime(hour, minute);
}

function clue(question) {
  const minute = question.m;
  if (minute === 0) return "Storis pekar på 12. Det betyder 00 minuter. Titta på Lillis för timmen.";
  if (minute === 30) return "Storis pekar på 6. Det betyder 30 minuter, alltså halvvägs till nästa timme.";
  if (minute === 15) return "Storis pekar på 3. Räkna 5, 10, 15. Det är kvart över.";
  if (minute === 45) return "Storis pekar på 9. Det är 15 minuter kvar till nästa timme, alltså kvart i.";
  if (minute < 30 && minute % 5 === 0) return `Storis visar ${minute} minuter. Räkna fem minuter per siffra från 12.`;
  if (minute > 30 && minute % 5 === 0) return `Storis visar ${minute} minuter. Det är ${60 - minute} minuter kvar till nästa timme.`;
  return `Storis visar ${minute} minuter. På den här nivån behöver du också räkna de små minutstrecken.`;
}

function makeChoices(question) {
  const correct = digital24Pair(question.h, question.m);
  const values = new Set([correct]);
  const minuteOptions = LEVELS[question.levelNumber - 1].minutes;
  while (values.size < 3) {
    let wrongHour = question.h;
    let wrongMinute = randomItem(minuteOptions);
    if (Math.random() < 0.5) {
      const change = Math.random() < 0.5 ? -1 : 1;
      wrongHour = ((question.h - 1 + change + 12) % 12) + 1;
      wrongMinute = question.m;
    }
    values.add(digital24Pair(wrongHour, wrongMinute));
  }
  return [...values].sort(() => Math.random() - 0.5);
}

function renderQuestion() {
  locked = false;
  const question = questions[questionIndex];
  const correct = digital24Pair(question.h, question.m);
  const numberInLevel = (questionIndex % QUESTIONS_PER_LEVEL) + 1;

  $("#progress").textContent = `Nivå ${question.levelNumber} · Fråga ${numberInLevel} av ${QUESTIONS_PER_LEVEL}`;
  $("#bar").style.width = `${((questionIndex + 1) / questions.length) * 100}%`;
  $("#level").textContent = question.levelName;

  hourHand.style.transform = `translateX(-50%) rotate(${question.h * 30 + question.m * 0.5}deg)`;
  minuteHand.style.transform = `translateX(-50%) rotate(${question.m * 6}deg)`;

  $("#hint").textContent = clue(question);
  $("#hint").classList.add("hidden");
  $("#nextBtn").classList.add("hidden");
  $("#feedback").className = "feedback";
  $("#feedback").textContent = "🌟 Vilka två digitala tider kan den analoga klockan visa?";

  const answerBox = $("#answers");
  answerBox.innerHTML = "";

  makeChoices(question).forEach(value => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = value;
    button.addEventListener("click", () => {
      if (locked) return;
      if (value === correct) {
        locked = true;
        score++;
        $("#score").textContent = score;
        $("#feedback").className = "feedback good";
        $("#feedback").textContent = `🎉 Helt rätt! 🤖 Digi säger: Klockan kan vara ${correct}. Vi säger ${spokenTime(question.h, question.m)}. Du fick en stjärna!`;
        $("#nextBtn").classList.remove("hidden");
        localStorage.setItem("klockaventyret-stars", String(score));
      } else {
        $("#feedback").className = "feedback try";
        $("#feedback").textContent = `💛 Bra försök! ${clue(question)} Kom ihåg att samma analoga klocka kan visa två tider med 12 timmars mellanrum. Försök igen.`;
        $("#hint").classList.remove("hidden");
      }
    });
    answerBox.appendChild(button);
  });
}

function startQuiz() {
  questions = createQuestions();
  questionIndex = 0;
  score = 0;
  $("#score").textContent = "0";
  $("#story").classList.add("hidden");
  $("#finish").classList.add("hidden");
  $("#quiz").classList.remove("hidden");
  renderQuestion();
}

$("#startBtn").addEventListener("click", startQuiz);
$("#hintBtn").addEventListener("click", () => $("#hint").classList.toggle("hidden"));

$("#nextBtn").addEventListener("click", () => {
  questionIndex++;
  if (questionIndex < questions.length) {
    renderQuestion();
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else {
    $("#quiz").classList.add("hidden");
    $("#finish").classList.remove("hidden");
    $("#result").textContent = `Du fick ${score} av ${questions.length} stjärnor och klarade alla 6 nivåer!`;
  }
});

$("#againBtn").addEventListener("click", startQuiz);

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("service-worker.js");
  });
}
