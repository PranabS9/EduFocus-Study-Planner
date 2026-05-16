let timerInterval = null;
let secondsElapsed = 0;
let isRunning = false;
let focusSeconds = 0;
let focusInterval = null;
let currentQuoteIndex = 0;
let sessionHistory = JSON.parse(localStorage.getItem("sessionHistory")) || [];
let sessionsToday = 0;
let streakDays = 1;
let subjects = [];
let studyPlan = [];
let planGenerated = false;
let currentStep = 1;
let studentProfile = null;
let historySortMode = "newest";
let sessionIdCounter = 0;
let pomodoroInterval = null;
let pomodoroSecondsLeft = 25 * 60;
let pomodoroRunning = false;
const POMODORO_TOTAL = 25 * 60;
const quotes = [
  {
    text: "The secret of getting ahead is getting started.",
    author: "— Mark Twain",
  },
  {
    text: "An investment in knowledge pays the best interest.",
    author: "— Benjamin Franklin",
  },
  {
    text: "Education is not the filling of a pail, but the lighting of a fire.",
    author: "— W.B. Yeats",
  },
  {
    text: "The more that you read, the more things you will know.",
    author: "— Dr. Seuss",
  },
  {
    text: "Believe you can and you're halfway there.",
    author: "— Theodore Roosevelt",
  },
  {
    text: "It always seems impossible until it's done.",
    author: "— Nelson Mandela",
  },
  {
    text: "Push yourself, because no one else is going to do it for you.",
    author: "— Unknown",
  },
  {
    text: "Success is the sum of small efforts, repeated day in and day out.",
    author: "— Robert Collier",
  },
  {
    text: "The expert in anything was once a beginner.",
    author: "— Helen Hayes",
  },
  {
    text: "Don't watch the clock; do what it does. Keep going.",
    author: "— Sam Levenson",
  },
];
const studyTips = [
  {
    emoji: "⏱",
    title: "Pomodoro Technique",
    text: "Study for 25 minutes, break for 5. After 4 cycles, take a longer 15–30 min break.",
  },
  {
    emoji: "🧠",
    title: "Active Recall",
    text: "Test yourself instead of re-reading. Use flashcards or explain concepts aloud.",
  },
  {
    emoji: "📅",
    title: "Spaced Repetition",
    text: "Review material at increasing intervals: 1 day, 3 days, 1 week, 1 month.",
  },
  {
    emoji: "🗺",
    title: "Mind Mapping",
    text: "Draw visual maps linking concepts. This boosts memory and understanding.",
  },
  {
    emoji: "😴",
    title: "Sleep to Learn",
    text: "Sleep consolidates memory. Pulling all-nighters is counter-productive.",
  },
  {
    emoji: "🏃",
    title: "Exercise Boosts Brain",
    text: "Even a 20-min walk increases blood flow and improves focus significantly.",
  },
  {
    emoji: "🚫",
    title: "Kill Distractions",
    text: "Put your phone on DND. Use website blockers during study sessions.",
  },
  {
    emoji: "💧",
    title: "Stay Hydrated",
    text: "Even mild dehydration reduces concentration. Keep a water bottle nearby.",
  },
  {
    emoji: "👨‍🏫",
    title: "Feynman Technique",
    text: "Explain a concept in simple language as if teaching a child. Gaps = gaps in understanding.",
  },
  {
    emoji: "🎵",
    title: "Right Music",
    text: "Instrumental or lo-fi music at low volume can improve focus. Avoid lyrics.",
  },
  {
    emoji: "📈",
    title: "Track Progress",
    text: "Use a planner and check off completed tasks. Visible progress fuels motivation.",
  },
  {
    emoji: "🌅",
    title: "Morning Sessions",
    text: "Your brain is freshest in the morning. Tackle hard topics first.",
  },
];
const randomTips = [
  "Chunking information into groups of 3–5 makes it much easier to remember.",
  "Teach what you've learned to someone else — teaching is the fastest way to master.",
  "Write by hand. Studies show handwriting improves retention better than typing.",
  "Start with the hardest task of the day — everything else feels easier after.",
  "Take a 10-minute walk between study blocks to reset your focus.",
  "Review yesterday's notes for 5 minutes before starting a new topic.",
  "Use colour coding in your notes — different colours for definitions, examples, and formulas.",
  "Ask 'why' and 'how' instead of just memorising 'what'. Deep understanding sticks.",
  "Set specific goals: 'Finish Chapter 3 exercises' is better than 'study Maths'.",
  "Celebrate small wins. Every finished chapter deserves acknowledgment!",
];
const submitProfile = () => {
  const nameInput = document.getElementById("profileName");
  const hoursInput = document.getElementById("profileHours");
  const nameError = document.getElementById("nameError");
  const hoursError = document.getElementById("hoursError");
  nameError.style.display = "none";
  hoursError.style.display = "none";
  let isValid = true;
  if (nameInput.value.trim() === "") {
    nameError.style.display = "block";
    nameInput.focus();
    isValid = false;
  }
  const hoursVal = parseFloat(hoursInput.value);
  if (!hoursInput.value || isNaN(hoursVal) || hoursVal < 1) {
    hoursError.style.display = "block";
    if (isValid) hoursInput.focus();
    isValid = false;
  }
  if (!isValid) return;
  const profile = {
    studentName: nameInput.value.trim(),
    targetHours: hoursVal,
  };
  const { studentName, targetHours } = profile;
  studentProfile = profile;
  const greetingEl = document.getElementById("headerGreeting");
  greetingEl.textContent = ` Hello, ${studentName} — Target: ${targetHours}h/day`;
  greetingEl.style.display = "block";
  document.getElementById("profileModal").style.display = "none";
  showToast(`Welcome, ${studentName}! Let's get focused.`);
};
const switchTab = (tabId) => {
  const sections = ["home", "planner", "review", "tips"];
  const tabs = document.querySelectorAll(".nav-tab");
  for (let i = 0; i < sections.length; i++) {
    document.getElementById(sections[i]).classList.remove("active");
    tabs[i].classList.remove("active");
  }
  document.getElementById(tabId).classList.add("active");
  const idx = sections.indexOf(tabId);
  if (idx !== -1) tabs[idx].classList.add("active");
};
const showToast = (msg) => {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2800);
};
const saveHistoryToLocalStorage = () => {
  localStorage.setItem("sessionHistory", JSON.stringify(sessionHistory));
};
const formatTime = (secs) => {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};
const updateRing = (secs) => {
  const maxSecs = 3600;
  const pct = Math.min(secs / maxSecs, 1);
  const circumference = 502;
  const offset = circumference - pct * circumference;
  document.getElementById("timerRing").style.strokeDashoffset = offset;
};
const startTimer = () => {
  if (isRunning) return;
  isRunning = true;
  document.getElementById("startBtn").disabled = true;
  document.getElementById("stopBtn").disabled = false;
  document.getElementById("timerSub").textContent = "Session in progress…";
  showToast("⏱ Session started! Stay focused.");
  timerInterval = setInterval(() => {
    secondsElapsed++;
    document.getElementById("timerDisplay").textContent =
      formatTime(secondsElapsed);
    updateRing(secondsElapsed);
  }, 1000);
  focusInterval = setInterval(() => {
    if (!document.hidden) {
      focusSeconds++;
      document.getElementById("focusTime").textContent = focusSeconds + "s";
    }
  }, 1000);
};
const stopTimer = () => {
  if (!isRunning) return;
  isRunning = false;
  clearInterval(timerInterval);
  clearInterval(focusInterval);
  timerInterval = null;
  focusInterval = null;
  document.getElementById("startBtn").disabled = false;
  document.getElementById("stopBtn").disabled = true;
  document.getElementById("timerSub").textContent =
    `Session paused at ${formatTime(secondsElapsed)}`;
  const historyEntry = {
    id: sessionIdCounter++,
    duration: formatTime(secondsElapsed),
    score: calcFocusScore(),
    timestamp: new Date().toLocaleTimeString(),
  };
  sessionHistory.push(historyEntry);
  saveHistoryToLocalStorage();
  sessionsToday++;
  document.getElementById("sessionsTodayCount").textContent = sessionsToday;
  sortHistory(historySortMode);
  showToast(` Session saved! Duration: ${formatTime(secondsElapsed)}`);
};
const resetSession = () => {
  stopTimer();
  secondsElapsed = 0;
  focusSeconds = 0;
  document.getElementById("timerDisplay").textContent = "00:00";
  document.getElementById("timerSub").textContent =
    "Ready to begin your session";
  document.getElementById("focusTime").textContent = "0s";
  document.getElementById("scoreSection").style.display = "none";
  document.getElementById("timerRing").style.strokeDashoffset = 502;
  showToast("↺ Session reset.");
};
const calcFocusScore = () => {
  if (secondsElapsed === 0) return 0;
  const focusRatio = secondsElapsed > 0 ? focusSeconds / secondsElapsed : 0;
  let score = Math.round(focusRatio * 70);
  if (secondsElapsed >= 3600) {
    score = score + 15;
  } else if (secondsElapsed >= 1800) {
    score = score + 10;
  } else if (secondsElapsed >= 600) {
    score = score + 5;
  }
  if (score < 0) score = 0;
  if (score > 100) score = 100;
  return score;
};
const showScore = () => {
  const score = calcFocusScore();
  const scoreSection = document.getElementById("scoreSection");
  scoreSection.style.display = "block";
  document.getElementById("scoreNum").textContent = score;
  const fill = document.getElementById("scoreFill");
  setTimeout(() => {
    fill.style.width = score + "%";
  }, 50);
  let grade, gradeClass, feedback;
  if (score >= 85) {
    grade = "A — Excellent";
    gradeClass = "grade-A";
    feedback = " Outstanding focus! You were fully in the zone.";
  } else if (score >= 70) {
    grade = "B — Good";
    gradeClass = "grade-B";
    feedback = " Great session! Minor distractions but solid work.";
  } else if (score >= 55) {
    grade = "C — Average";
    gradeClass = "grade-C";
    feedback = " Decent effort. Try reducing distractions next time.";
  } else {
    grade = "D — Needs Work";
    gradeClass = "grade-D";
    feedback = " Lots of distractions detected. Try the Pomodoro technique!";
  }
  const gradeEl = document.getElementById("scoreGrade");
  gradeEl.textContent = grade;
  gradeEl.className = "score-grade " + gradeClass;
  document.getElementById("scoreFeedback").textContent = feedback;
  scoreSection.scrollIntoView({ behavior: "smooth" });
};
document.getElementById("subjectTagList").addEventListener("click", (event) => {
  if (event.target.classList.contains("tag-remove")) {
    const idx = parseInt(event.target.dataset.idx, 10);
    removeSubject(idx);
  }
});
const sortHistory = (mode) => {
  historySortMode = mode;
  if (mode === "score") {
    sessionHistory.sort((a, b) => b.score - a.score);
  } else {
    sessionHistory.sort((a, b) => b.id - a.id);
  }
  const newestBtn = document.getElementById("sortNewestBtn");
  const scoreBtn = document.getElementById("sortScoreBtn");
  if (newestBtn && scoreBtn) {
    newestBtn.classList.toggle("active-sort", mode === "newest");
    scoreBtn.classList.toggle("active-sort", mode === "score");
  }
  renderHistory();
  if (sessionHistory.length > 0) {
    const label = mode === "score" ? " Sorted by Score" : " Sorted by Newest";
    showToast(label);
  }
};
const clearHistory = () => {
  sessionHistory = [];
  localStorage.removeItem("sessionHistory");
  renderHistory();
  showToast(" History cleared");
};
const renderHistory = () => {
  const list = document.getElementById("historyList");
  list.innerHTML = "";
  if (sessionHistory.length === 0) {
    list.innerHTML =
      '<div class="empty-state"><div class="empty-icon">📭</div>No sessions recorded yet.</div>';
    return;
  }
  for (const entry of sessionHistory) {
    const item = document.createElement("div");
    item.className = "history-item";
    item.innerHTML = `
<div class="history-dot">🕒</div>
<div style="flex:1;">
<span style="font-family:var(--font-mono); color:var(--text);">${entry.duration}</span>
<span style="margin-left:.8rem; color:var(--muted); font-size:.72rem;">${entry.timestamp}</span>
</div>
<div style="font-family:var(--font-mono); font-size:.75rem; color:var(--teal);">Score: ${entry.score}</div>
`;
    list.appendChild(item);
  }
};
const showQuote = (idx) => {
  const q = quotes[idx];
  document.getElementById("quoteText").textContent = q.text;
  document.getElementById("quoteAuthor").textContent = q.author;
};
const newQuote = () => {
  currentQuoteIndex = (currentQuoteIndex + 1) % quotes.length;
  showQuote(currentQuoteIndex);
};
const addSubject = () => {
  const input = document.getElementById("subjectInput");
  const name = input.value.trim();
  const diff = document.getElementById("difficultySelect").value;
  if (name === "") {
    showToast(" Please enter a subject name.");
    return;
  }
  for (let i = 0; i < subjects.length; i++) {
    if (subjects[i].name.toLowerCase() === name.toLowerCase()) {
      showToast(" Subject already added.");
      return;
    }
  }
  subjects.push({ name, difficulty: diff });
  input.value = "";
  renderSubjectTags();
  showToast(` "${name}" added!`);
};
const removeSubject = (idx) => {
  subjects.splice(idx, 1);
  renderSubjectTags();
};
const renderSubjectTags = () => {
  const list = document.getElementById("subjectTagList");
  const empty = document.getElementById("subjectEmptyState");
  list.innerHTML = "";
  if (subjects.length === 0) {
    list.appendChild(empty || document.createElement("div"));
    document.getElementById("step1NextBtn").disabled = true;
    return;
  }
  document.getElementById("step1NextBtn").disabled = false;
  subjects.forEach((sub, idx) => {
    const tag = document.createElement("div");
    tag.className = "subject-tag";
    const diffClass =
      sub.difficulty === "easy"
        ? "diff-easy"
        : sub.difficulty === "medium"
          ? "diff-medium"
          : "diff-hard";
    const diffEmoji =
      sub.difficulty === "easy"
        ? "✅"
        : sub.difficulty === "medium"
          ? "⚡"
          : "🔥";
    tag.innerHTML = `
<span class="difficulty-badge ${diffClass}">${diffEmoji} ${sub.difficulty}</span>
${sub.name}
<span class="tag-remove" data-idx="${idx}">✕</span>
`;
    list.appendChild(tag);
  });
};
const goToStep2 = () => {
  if (subjects.length === 0) {
    window.alert("Please add at least one subject before continuing.");
    return;
  }
  document.getElementById("step1").style.display = "none";
  document.getElementById("step2").style.display = "block";
  renderWeakSubjectList();
  updateStepDots(2);
};
const goBackStep1 = () => {
  document.getElementById("step2").style.display = "none";
  document.getElementById("step1").style.display = "block";
  updateStepDots(1);
};
const renderWeakSubjectList = () => {
  const list = document.getElementById("weakSubjectList");
  list.innerHTML = "";
  for (const sub of subjects) {
    const row = document.createElement("div");
    row.className = "planner-row";
    const diffClass =
      sub.difficulty === "easy"
        ? "diff-easy"
        : sub.difficulty === "medium"
          ? "diff-medium"
          : "diff-hard";
    row.innerHTML = `
<label>
<input type="checkbox" class="weak-checkbox" data-name="${sub.name}" />
${sub.name}
</label>
<span class="difficulty-badge ${diffClass}">${sub.difficulty}</span>
`;
    list.appendChild(row);
  }
};
const generatePlan = () => {
  const checkboxes = document.querySelectorAll(".weak-checkbox");
  const weakNames = [];
  for (const cb of checkboxes) {
    if (cb.checked) weakNames.push(cb.dataset.name);
  }
  studyPlan = subjects.map((sub) => {
    const isWeak = weakNames.indexOf(sub.name) !== -1;
    return {
      name: sub.name,
      hours: isWeak ? 2 : 1,
      isWeak: isWeak,
      difficulty: sub.difficulty,
    };
  });
  planGenerated = true;
  const totalHours = studyPlan.reduce((acc, item) => acc + item.hours, 0);
  const weakCount = studyPlan.filter((item) => item.isWeak).length;
  document.getElementById("step2").style.display = "none";
  document.getElementById("step3").style.display = "block";
  updateStepDots(3);
  const planList = document.getElementById("planList");
  planList.innerHTML = "";
  for (const item of studyPlan) {
    const el = document.createElement("div");
    el.className = "plan-item" + (item.isWeak ? " weak-sub" : "");
    const diffClass =
      item.difficulty === "easy"
        ? "diff-easy"
        : item.difficulty === "medium"
          ? "diff-medium"
          : "diff-hard";
    el.innerHTML = `
<div>
<div style="font-weight:600; font-size:.88rem;">${item.name}</div>
<div style="font-size:.7rem; color:var(--muted); margin-top:.2rem;">
<span class="difficulty-badge ${diffClass}" style="font-size:.6rem;">${item.difficulty}</span>
${item.isWeak ? '<span style="color:var(--red); margin-left:.5rem;">⚠ Weak — needs more focus</span>' : ""}
</div>
</div>
<div class="plan-hours">${item.hours} hr${item.hours > 1 ? "s" : ""}/day</div>
`;
    planList.appendChild(el);
  }
  document.getElementById("planSummary").textContent =
    ` Total: ${totalHours} hrs/day · ${weakCount} weak subject(s) · ${studyPlan.length - weakCount} strong`;
  showToast(" Study plan generated!");
  initReviewSection();
};
const updateStepDots = (activeStep) => {
  currentStep = activeStep;
  for (let i = 1; i <= 3; i++) {
    const dot = document.getElementById("dot" + i);
    dot.className = "step-dot";
    if (i < activeStep) dot.classList.add("done");
    else if (i === activeStep) dot.classList.add("active");
  }
  for (let i = 1; i <= 2; i++) {
    const line = document.getElementById("line" + i);
    line.className = "step-line" + (i < activeStep ? " done" : "");
  }
};
const resetPlanner = () => {
  subjects = [];
  studyPlan = [];
  planGenerated = false;
  document.getElementById("step1").style.display = "block";
  document.getElementById("step2").style.display = "none";
  document.getElementById("step3").style.display = "none";
  renderSubjectTags();
  updateStepDots(1);
  showToast("↺ Planner reset.");
};
const goToReview = () => {
  switchTab("review");
};
const initReviewSection = () => {
  const reviewList = document.getElementById("reviewList");
  const reviewForm = document.getElementById("reviewForm");
  reviewList.innerHTML = "";
  if (studyPlan.length === 0) {
    reviewList.innerHTML =
      '<div class="empty-state"><div class="empty-icon">📭</div>Complete the Study Planner first.</div>';
    reviewForm.style.display = "none";
    return;
  }
  reviewForm.style.display = "block";
  for (const item of studyPlan) {
    const row = document.createElement("div");
    row.className = "review-item";
    row.innerHTML = `
<input type="checkbox" class="review-checkbox" id="rev_${item.name}" data-name="${item.name}" />
<label for="rev_${item.name}" style="flex:1; cursor:pointer;">
<strong>${item.name}</strong>
<span style="font-size:.72rem; color:var(--muted); margin-left:.5rem;">(${item.hours} hr${item.hours > 1 ? "s" : ""})</span>
</label>
<span class="check-icon">⬜</span>
`;
    const cb = row.querySelector('input[type="checkbox"]');
    cb.addEventListener("change", () => {
      row.classList.toggle("checked", cb.checked);
      const icon = row.querySelector(".check-icon");
      icon.textContent = cb.checked ? "✅" : "⬜";
    });
    reviewList.appendChild(row);
  }
  document.getElementById("reportOut").style.display = "none";
  document.getElementById("jsonSection").style.display = "none";
};
const selectAllReview = () => {
  const checkboxes = document.querySelectorAll(".review-checkbox");
  let allChecked = true;
  for (const cb of checkboxes) {
    if (!cb.checked) {
      allChecked = false;
      break;
    }
  }
  for (const cb of checkboxes) {
    cb.checked = !allChecked;
    cb.dispatchEvent(new Event("change"));
  }
};
const submitReview = () => {
  const fileInput = document.getElementById("notebookFile");
  if (!fileInput.files || fileInput.files.length === 0) {
    window.alert(" Please upload your notebook proof before submitting!");
    return;
  }
  const checkboxes = document.querySelectorAll(".review-checkbox");
  const completedSubjects = [];
  const allReviewItems = [];
  for (const cb of checkboxes) {
    allReviewItems.push({ name: cb.dataset.name, completed: cb.checked });
    if (cb.checked) completedSubjects.push(cb.dataset.name);
  }
  const completed = allReviewItems.filter((item) => item.completed);
  const incomplete = allReviewItems.filter((item) => !item.completed);
  const totalSubjects = allReviewItems.length;
  const completedCount = completed.length;
  const pct =
    totalSubjects > 0 ? Math.round((completedCount / totalSubjects) * 100) : 0;
  const reportData = {
    date: new Date().toLocaleDateString(),
    time: new Date().toLocaleTimeString(),
    totalSubjects: totalSubjects,
    completedCount: completedCount,
    completionPercentage: pct,
    completedSubjects: completed.map((item) => item.name),
    incompleteSubjects: incomplete.map((item) => item.name),
    notebookFile: fileInput.files[0].name,
    sessionStats: {
      timerDuration: formatTime(secondsElapsed),
      focusScore: calcFocusScore(),
    },
  };
  const jsonString = JSON.stringify(reportData, null, 2);
  console.log("EduFocus Daily Report:", jsonString);
  renderReport(pct, completedCount, totalSubjects, reportData);
  document.getElementById("jsonSection").style.display = "block";
  document.getElementById("jsonViewer").textContent = jsonString;
  showToast(" Report submitted & logged to console!");
};
const renderReport = (pct, done, total, data) => {
  const out = document.getElementById("reportOut");
  out.style.display = "block";
  let bgColor, pctColor, msg, emoji;
  if (pct >= 90) {
    bgColor = "rgba(34,197,94,0.08)";
    pctColor = "var(--green)";
    msg = "Phenomenal! You crushed today's targets! ";
    emoji = "🏆";
  } else if (pct >= 70) {
    bgColor = "rgba(45,212,191,0.08)";
    pctColor = "var(--teal)";
    msg = "Great job! Solid progress today. ";
    emoji = "🌟";
  } else if (pct >= 50) {
    bgColor = "rgba(250,204,21,0.08)";
    pctColor = "var(--yellow)";
    msg = "Not bad! Tomorrow, aim higher. ";
    emoji = "📈";
  } else {
    bgColor = "rgba(248,113,113,0.08)";
    pctColor = "var(--red)";
    msg = "Needs improvement. Consistency is key! ";
    emoji = "📉";
  }
  out.innerHTML = `
<div class="report-card" style="background:${bgColor}; border:1px solid ${pctColor}33;">
<div style="font-size:2.5rem; margin-bottom:.5rem;">${emoji}</div>
<div class="report-pct" style="color:${pctColor}">${pct}%</div>
<div class="report-msg">${msg}</div>
<div class="report-details">
<div class="report-stat">
<div class="report-stat-val" style="color:var(--green)">${done}</div>
<div class="report-stat-label">Completed</div>
</div>
<div class="report-stat">
<div class="report-stat-val" style="color:var(--red)">${total - done}</div>
<div class="report-stat-label">Incomplete</div>
</div>
<div class="report-stat">
<div class="report-stat-val" style="color:var(--teal)">${data.sessionStats.focusScore}</div>
<div class="report-stat-label">Focus Score</div>
</div>
<div class="report-stat">
<div class="report-stat-val" style="color:var(--yellow)">${data.sessionStats.timerDuration}</div>
<div class="report-stat-label">Session Time</div>
</div>
</div>
${
  done > 0
    ? `
<div style="margin-top:1.2rem; text-align:left; font-size:.78rem;">
<div style="color:var(--green); margin-bottom:.4rem; font-weight:700;"> Completed:</div>
${data.completedSubjects
  .map(
    (
      n,
    ) => `<span style="display:inline-block; background:rgba(34,197,94,0.1); border:1px solid rgba(34,197,94,0.3); border-
radius:999px; padding:.2rem .7rem; margin:.2rem; font-size:.72rem;">${n}</span>`,
  )
  .join("")}
</div>
`
    : ""
}
${
  total - done > 0
    ? `
<div style="margin-top:.8rem; text-align:left; font-size:.78rem;">
<div style="color:var(--red); margin-bottom:.4rem; font-weight:700;"> Incomplete:</div>
${data.incompleteSubjects.map((n) => `<span style="display:inline-block; background:rgba(248,113,113,0.1); border:1px solid rgba(248,113,113,0.3); border-radius:999px; padding:.2rem .7rem; margin:.2rem; font-size:.72rem;">${n}</span>`).join("")}
</div>
`
    : ""
}
</div>
`;
  out.scrollIntoView({ behavior: "smooth" });
};
const renderTipGrid = () => {
  const grid = document.getElementById("tipGrid");
  grid.innerHTML = "";
  for (const tip of studyTips) {
    const card = document.createElement("div");
    card.className = "tip-card";
    card.innerHTML = `
<div class="tip-emoji">${tip.emoji}</div>
<div class="tip-title">${tip.title}</div>
<div class="tip-text">${tip.text}</div>
`;
    grid.appendChild(card);
  }
};
let randomTipIdx = 0;
const showRandomTip = () => {
  randomTipIdx = (randomTipIdx + 1) % randomTips.length;
  document.getElementById("randomTipText").textContent =
    randomTips[randomTipIdx];
};
const calcPomodoro = () => {
  const hours = parseFloat(document.getElementById("pomodoroHours").value);
  if (!hours || hours <= 0) {
    window.alert("Please enter a valid number of study hours.");
    return;
  }
  const totalMins = Math.round(hours * 60);
  const pomodoros = Math.floor(totalMins / 25);
  const shortBreaks = Math.max(pomodoros - 1, 0);
  const longBreaks = Math.floor(pomodoros / 4);
  const breakTime = shortBreaks * 5 + longBreaks * 15;
  const totalSessionTime = totalMins + breakTime;
  let intensity;
  if (hours >= 6) {
    intensity = " Ultra Marathon — Take care of yourself!";
  } else if (hours >= 4) {
    intensity = " Power Session — You're serious!";
  } else if (hours >= 2) {
    intensity = " Solid Session — Great for retention!";
  } else {
    intensity = " Quick Sprint — Good start!";
  }
  const resultDiv = document.getElementById("pomodoroResult");
  resultDiv.style.display = "block";
  resultDiv.innerHTML = `
<div style="display:grid; grid-template-columns:1fr 1fr; gap:.7rem;">
<div> <strong style="color:var(--teal);">${pomodoros}</strong> Pomodoros (25 min)</div>
<div> <strong style="color:var(--yellow);">${shortBreaks}</strong> Short breaks (5 min)</div>
<div> <strong style="color:var(--green);">${longBreaks}</strong> Long breaks (15 min)</div>
<div>⏱ Total: <strong style="color:var(--teal);">${Math.floor(totalSessionTime / 60)}h ${totalSessionTime % 60}m</strong></div>
</div>
<div style="margin-top:.8rem; font-size:.8rem; color:var(--muted);">${intensity}</div>
`;
};
const startPomodoro = () => {
  if (pomodoroRunning) return;
  pomodoroRunning = true;
  pomodoroSecondsLeft = POMODORO_TOTAL;
  const display = document.getElementById("pomodoroTimerDisplay");
  const wrap = document.getElementById("pomodoroTimerWrap");
  const startBtn = document.getElementById("startPomodoroBtn");
  const stopBtn = document.getElementById("stopPomodoroBtn");
  const progressFill = document.getElementById("pomodoroProgressFill");
  const statusEl = document.getElementById("pomodoroStatus");
  wrap.style.display = "block";
  startBtn.disabled = true;
  stopBtn.disabled = false;
  display.textContent = "25:00";
  progressFill.style.width = "100%";
  progressFill.style.background =
    "linear-gradient(90deg, var(--teal), var(--green))";
  display.className = "pomo-timer-display";
  statusEl.textContent = " Running…";
  showToast(" Pomodoro started! 25 minutes of deep focus.");
  pomodoroInterval = setInterval(() => {
    pomodoroSecondsLeft--;
    const m = Math.floor(pomodoroSecondsLeft / 60);
    const s = pomodoroSecondsLeft % 60;
    display.textContent = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    const pct = (pomodoroSecondsLeft / POMODORO_TOTAL) * 100;
    progressFill.style.width = pct + "%";
    if (pomodoroSecondsLeft <= 300) {
      display.className = "pomo-timer-display urgent";
      progressFill.style.background =
        "linear-gradient(90deg, var(--yellow), var(--red))";
      progressFill.style.boxShadow = "0 0 8px rgba(248,113,113,0.5)";
    }
    if (pomodoroSecondsLeft <= 0) {
      clearInterval(pomodoroInterval);
      pomodoroInterval = null;
      pomodoroRunning = false;
      display.textContent = "00:00";
      startBtn.disabled = false;
      stopBtn.disabled = true;
      progressFill.style.width = "0%";
      statusEl.textContent = " Complete!";
      window.alert("Pomodoro complete! Take a 5-minute break. ");
      showToast(" Great focus session! Enjoy your break.");
    }
  }, 1000);
};
const stopPomodoro = () => {
  if (!pomodoroRunning) return;
  clearInterval(pomodoroInterval);
  pomodoroInterval = null;
  pomodoroRunning = false;
  document.getElementById("startPomodoroBtn").disabled = false;
  document.getElementById("stopPomodoroBtn").disabled = true;
  document.getElementById("pomodoroStatus").textContent = "⏹ Stopped";
  showToast("⏹ Pomodoro stopped early.");
};
const updateStreak = () => {
  document.getElementById("streakCount").textContent =
    streakDays + " day" + (streakDays !== 1 ? "s" : "");
};
const checkStreak = () => {
  if (sessionsToday === 1) {
    streakDays++;
    updateStreak();
  }
};
const init = () => {
  showQuote(0);
  renderTipGrid();
  showRandomTip();
  updateStreak();
  sortHistory("newest");
  document.getElementById("randomTipText").textContent = randomTips[0];
  setInterval(() => {
    newQuote();
  }, 30000);
  setTimeout(() => {
    if (sessionsToday > 0) checkStreak();
  }, 5000);
};
init();
