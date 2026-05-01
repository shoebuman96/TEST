const loginView = document.querySelector("#loginView");
const courseView = document.querySelector("#courseView");
const loginForm = document.querySelector("#loginForm");
const logoutButton = document.querySelector("#logoutButton");
const usernameInput = document.querySelector("#usernameInput");
const teamInput = document.querySelector("#teamInput");
const learnerName = document.querySelector("#learnerName");
const todayLabel = document.querySelector("#todayLabel");
const questionCount = document.querySelector("#questionCount");
const lastScore = document.querySelector("#lastScore");
const lastStatus = document.querySelector("#lastStatus");
const quizForm = document.querySelector("#quizForm");
const questionList = document.querySelector("#questionList");
const resetCourseButton = document.querySelector("#resetCourseButton");
const clearResultsButton = document.querySelector("#clearResultsButton");
const resultsBody = document.querySelector("#resultsBody");
const emptyResults = document.querySelector("#emptyResults");

const sessionKey = "academy.learner";
const resultsKey = "academy.results";
const passingPercentage = 80;

const questions = [
  {
    question: "What should you do when a word is unclear in the audio?",
    options: [
      "Guess the word if it sounds close",
      "Mark it as unclear using the approved format",
      "Skip the entire sentence",
      "Replace it with a simpler word"
    ],
    answer: 1
  },
  {
    question: "Which habit improves transcription quality the most?",
    options: [
      "Typing as fast as possible without review",
      "Using consistent formatting and proofreading",
      "Removing pauses even when required",
      "Changing speaker meaning for readability"
    ],
    answer: 1
  },
  {
    question: "What is the safest way to handle confidential audio content?",
    options: [
      "Share a clip with a friend for help",
      "Save copies on a personal device",
      "Only use approved tools and do not share content",
      "Paste difficult content into public websites"
    ],
    answer: 2
  },
  {
    question: "When two speakers talk, what should the transcript make clear?",
    options: [
      "Which speaker is speaking",
      "Only the loudest speaker",
      "Only the first speaker",
      "The speaker's personal details"
    ],
    answer: 0
  },
  {
    question: "What should punctuation do in a transcript?",
    options: [
      "Make the text readable without changing meaning",
      "Add emotion that was not spoken",
      "Remove the need for speaker labels",
      "Replace difficult words"
    ],
    answer: 0
  }
];

function getSavedResults() {
  return JSON.parse(localStorage.getItem(resultsKey)) || [];
}

function saveResults(results) {
  localStorage.setItem(resultsKey, JSON.stringify(results));
}

function showCourse(learner) {
  loginView.classList.add("hidden");
  courseView.classList.remove("hidden");
  learnerName.textContent = learner.username;
  renderQuestions();
  renderResults();
  renderLatestScore();
}

function showLogin() {
  courseView.classList.add("hidden");
  loginView.classList.remove("hidden");
}

function renderQuestions() {
  questionCount.textContent = questions.length;
  questionList.innerHTML = "";

  questions.forEach((item, questionIndex) => {
    const questionCard = document.createElement("fieldset");
    questionCard.className = "question-card";

    const legend = document.createElement("legend");
    legend.textContent = `${questionIndex + 1}. ${item.question}`;
    questionCard.appendChild(legend);

    item.options.forEach((option, optionIndex) => {
      const label = document.createElement("label");
      label.className = "answer-option";

      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = `question-${questionIndex}`;
      radio.value = optionIndex;
      radio.required = true;

      const text = document.createElement("span");
      text.textContent = option;

      label.append(radio, text);
      questionCard.appendChild(label);
    });

    questionList.appendChild(questionCard);
  });
}

function submitCourse(event) {
  event.preventDefault();

  const learner = JSON.parse(localStorage.getItem(sessionKey));
  const formData = new FormData(quizForm);
  let correctAnswers = 0;

  questions.forEach((item, index) => {
    const selectedAnswer = Number(formData.get(`question-${index}`));

    if (selectedAnswer === item.answer) {
      correctAnswers += 1;
    }
  });

  const percentage = Math.round((correctAnswers / questions.length) * 100);
  const passed = percentage >= passingPercentage;
  const result = {
    id: crypto.randomUUID(),
    timestamp: new Date().toLocaleString(),
    username: learner.username,
    team: learner.team,
    score: correctAnswers,
    total: questions.length,
    percentage,
    status: passed ? "Passed" : "Needs Review"
  };

  const results = getSavedResults();
  results.unshift(result);
  saveResults(results);
  renderResults();
  renderLatestScore();

  alert(`Course submitted. Score: ${correctAnswers}/${questions.length} (${percentage}%).`);
}

function renderLatestScore() {
  const results = getSavedResults();

  if (results.length === 0) {
    lastScore.textContent = "--";
    lastStatus.textContent = "Not started";
    return;
  }

  lastScore.textContent = `${results[0].percentage}%`;
  lastStatus.textContent = results[0].status;
}

function renderResults() {
  const results = getSavedResults();
  resultsBody.innerHTML = "";
  emptyResults.classList.toggle("hidden", results.length > 0);

  results.forEach((result) => {
    const row = document.createElement("tr");
    const cells = [
      result.timestamp,
      result.username,
      result.team,
      `${result.score}/${result.total}`,
      `${result.percentage}%`,
      result.status
    ];

    cells.forEach((cellValue) => {
      const cell = document.createElement("td");
      cell.textContent = cellValue;
      row.appendChild(cell);
    });

    resultsBody.appendChild(row);
  });
}

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const learner = {
    username: usernameInput.value.trim(),
    team: teamInput.value
  };

  localStorage.setItem(sessionKey, JSON.stringify(learner));
  showCourse(learner);
});

logoutButton.addEventListener("click", () => {
  localStorage.removeItem(sessionKey);
  showLogin();
});

quizForm.addEventListener("submit", submitCourse);

resetCourseButton.addEventListener("click", () => {
  quizForm.reset();
});

clearResultsButton.addEventListener("click", () => {
  saveResults([]);
  renderResults();
  renderLatestScore();
});

todayLabel.textContent = new Intl.DateTimeFormat("en", {
  weekday: "long",
  month: "long",
  day: "numeric"
}).format(new Date());

const savedLearner = JSON.parse(localStorage.getItem(sessionKey));

if (savedLearner) {
  showCourse(savedLearner);
} else {
  showLogin();
}
