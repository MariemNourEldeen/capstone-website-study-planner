const USERS_KEY = "users";
const SESSION_KEY = "currentUserEmail";

function getUsers() {
    try {
        const users = JSON.parse(localStorage.getItem(USERS_KEY));
        return Array.isArray(users) ? users : [];
    } catch (_error) {
        return [];
    }
}

function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function getCurrentUserEmail() {
    return localStorage.getItem(SESSION_KEY);
}

function setCurrentUserEmail(email) {
    localStorage.setItem(SESSION_KEY, email);
}

function getUser() {
    const email = getCurrentUserEmail();
    if (!email) return null;
    return getUsers().find((user) => user.email === email) || null;
}

function isLoggedIn() {
    return Boolean(getUser());
}

function logout() {
    localStorage.removeItem(SESSION_KEY);
    window.location.href = "index.html";
}

function goToSignIn() {
    window.location.href = isLoggedIn() ? "dashboard.html" : "signin.html";
}

function initAuthForms() {
    const registerForm = document.getElementById("registerForm");
    if (registerForm) {
        registerForm.addEventListener("submit", (event) => {
            event.preventDefault();
            const username = document.getElementById("username").value.trim();
            const email = document.getElementById("email").value.trim().toLowerCase();
            const password = document.getElementById("password").value.trim();

            if (!username || !email || !password) {
                alert("Please fill in all fields.");
                return;
            }
            if (password.length < 6) {
                alert("Password must be at least 6 characters.");
                return;
            }

            const users = getUsers();
            if (users.some((u) => u.email === email)) {
                alert("This email is already registered. Please sign in.");
                return;
            }

            users.push({ username, email, password });
            saveUsers(users);
            setCurrentUserEmail(email);
            window.location.href = "dashboard.html";
        });
    }

    const loginForm = document.getElementById("loginForm");
    if (loginForm) {
        loginForm.addEventListener("submit", (event) => {
            event.preventDefault();
            const email = document.getElementById("email").value.trim().toLowerCase();
            const password = document.getElementById("password").value.trim();
            const users = getUsers();

            const matchedUser = users.find((u) => u.email === email && u.password === password);
            if (!matchedUser) {
                alert("Wrong email or password.");
                return;
            }

            setCurrentUserEmail(matchedUser.email);
            window.location.href = "dashboard.html";
        });
    }
}

function updateNavbarByAuth() {
    const user = getUser();
    const signInLink = document.getElementById("navSignIn");
    const signUpLink = document.getElementById("navSignUp");
    const logoutBtn = document.getElementById("logoutBtn");

    if (signInLink) signInLink.style.display = user ? "none" : "list-item";
    if (signUpLink) signUpLink.style.display = user ? "none" : "list-item";
    if (logoutBtn) logoutBtn.style.display = user ? "inline-block" : "none";
}

const modal = document.getElementById("taskModal");
const tasksList = document.getElementById("tasksList");
let tasks = [];

function getTasksKey() {
    const user = getUser();
    return user ? `tasks_${user.email}` : "tasks_guest";
}

function loadTasks() {
    try {
        tasks = JSON.parse(localStorage.getItem(getTasksKey())) || [];
    } catch (_error) {
        tasks = [];
    }
}

function saveTasks() {
    localStorage.setItem(getTasksKey(), JSON.stringify(tasks));
}

function showPopup() {
    if (modal) modal.style.display = "flex";
}

function hidePopup() {
    if (!modal) return;
    modal.style.display = "none";
    const subjectInput = document.getElementById("subjInput");
    const timeInput = document.getElementById("timeInput");
    if (subjectInput) subjectInput.value = "";
    if (timeInput) timeInput.value = "";
}

function addNewTask() {
    const subject = document.getElementById("subjInput")?.value.trim();
    const time = document.getElementById("timeInput")?.value.trim();
    const difficulty = document.getElementById("diffInput")?.value || "Medium";

    if (!subject || !time) {
        alert("Please fill in all task fields.");
        return;
    }

    tasks.push({ subject, time, difficulty, done: false });
    saveTasks();
    renderTasks();
    updateDashboard();
    hidePopup();
}

function deleteTask(index) {
    tasks.splice(index, 1);
    saveTasks();
    renderTasks();
    updateDashboard();
}

function toggleTask(index) {
    tasks[index].done = !tasks[index].done;
    saveTasks();
    renderTasks();
    updateDashboard();
}

function renderTasks() {
    if (!tasksList) return;

    tasksList.innerHTML = "";
    const noTasks = document.getElementById("noTasksMsg");
    if (noTasks) noTasks.style.display = tasks.length ? "none" : "block";

    tasks.forEach((task, index) => {
        const item = document.createElement("div");
        item.className = "task-card";
        item.innerHTML = `
            <div>
                <input type="checkbox" ${task.done ? "checked" : ""} onchange="toggleTask(${index})">
                <strong style="display:block; font-size:16px;">${task.subject}</strong>
                <small style="color:#6b7280;">Duration: ${task.time}h | Level: ${task.difficulty}</small>
            </div>
            <button onclick="deleteTask(${index})">Delete</button>
        `;
        tasksList.appendChild(item);
    });
}

function updateDashboard() {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.done).length;
    const progress = total ? Math.round((completed / total) * 100) : 0;

    const totalNode = document.getElementById("totalTasksCount");
    const completedNode = document.getElementById("completedTasksCount");
    const progressNode = document.getElementById("progressPercent");
    const barLabel = document.getElementById("barLabel");
    const mainBar = document.getElementById("mainBar");

    if (totalNode) totalNode.innerText = total;
    if (completedNode) completedNode.innerText = completed;
    if (progressNode) progressNode.innerText = `${progress}%`;
    if (barLabel) barLabel.innerText = `${progress}%`;
    if (mainBar) mainBar.style.width = `${progress}%`;
}

const circle = document.getElementById("progressCircle");
const timerLabel = document.getElementById("time");
let totalTime = 25 * 60;
let timeLeft = totalTime;
let timerId = null;

function updateCircle() {
    if (!circle) return;
    const progress = totalTime === 0 ? 0 : timeLeft / totalTime;
    const offset = 565 * (1 - progress);
    circle.style.strokeDashoffset = offset;
}

function renderTime() {
    if (!timerLabel) return;
    const minutes = String(Math.floor(timeLeft / 60)).padStart(2, "0");
    const seconds = String(timeLeft % 60).padStart(2, "0");
    timerLabel.innerText = `${minutes}:${seconds}`;
}

function setTimerDuration() {
    const minutesInput = document.getElementById("timerMinutes");
    if (!minutesInput) return;

    const minutes = Number(minutesInput.value);
    if (!Number.isFinite(minutes) || minutes <= 0) {
        alert("Enter a valid timer value in minutes.");
        return;
    }

    pauseTimer();
    totalTime = Math.floor(minutes * 60);
    timeLeft = totalTime;
    renderTime();
    updateCircle();
}

function startTimer() {
    if (!timerLabel || timerId) return;
    timerId = setInterval(() => {
        if (timeLeft <= 0) {
            pauseTimer();
            alert("Time is up! Take a short break.");
            return;
        }
        timeLeft -= 1;
        renderTime();
        updateCircle();
    }, 1000);
}

function pauseTimer() {
    if (!timerId) return;
    clearInterval(timerId);
    timerId = null;
}

function resetTimer() {
    pauseTimer();
    timeLeft = totalTime;
    renderTime();
    updateCircle();
}

let sourceLang = "ar";
let targetLang = "en";

function toggleLang() {
    const fromSelect = document.getElementById("fromLang");
    const toSelect = document.getElementById("toLang");

    if (fromSelect && toSelect) {
        const tmp = fromSelect.value;
        fromSelect.value = toSelect.value;
        toSelect.value = tmp;
        sourceLang = fromSelect.value;
        targetLang = toSelect.value;
    } else {
        const tmp = sourceLang;
        sourceLang = targetLang;
        targetLang = tmp;
    }
}

function onLanguageChange() {
    const fromSelect = document.getElementById("fromLang");
    const toSelect = document.getElementById("toLang");
    if (fromSelect) sourceLang = fromSelect.value;
    if (toSelect) targetLang = toSelect.value;
}

async function translateText() {
    const input = document.getElementById("inputText");
    const output = document.getElementById("outputText");
    if (!input || !output) return;

    const text = input.value.trim();
    if (!text) {
        output.value = "";
        return;
    }

    onLanguageChange();
    if (sourceLang === targetLang) {
        output.value = text;
        return;
    }

    try {
        const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${sourceLang}|${targetLang}`;
        const response = await fetch(url);
        const data = await response.json();
        output.value = data?.responseData?.translatedText || "No translation found.";
    } catch (_error) {
        output.value = "Translation service unavailable right now.";
    }
}

function getQuote() {
    const quoteText = document.getElementById("quoteText");
    if (!quoteText) return;

    const quotes = [
        "Success is the sum of small efforts repeated every day.",
        "Focus on progress, not perfection.",
        "You do not have to be extreme, just consistent.",
        "Discipline is choosing between what you want now and what you want most."
    ];
    quoteText.innerText = quotes[Math.floor(Math.random() * quotes.length)];
}

function initProfile() {
    const user = getUser();
    const nameNode = document.getElementById("profileName");
    const emailNode = document.getElementById("profileEmail");
    const joinedNode = document.getElementById("profileJoined");
    if (!nameNode || !emailNode) return;
    if (!user) {
        window.location.href = "signin.html";
        return;
    }

    nameNode.innerText = user.username;
    emailNode.innerText = user.email;
    if (joinedNode) joinedNode.innerText = "Active";
}

window.addEventListener("DOMContentLoaded", () => {
    const path = window.location.pathname;
    const page = path.split("/").pop() || "index.html";
    const user = getUser();
    const userNameNode = document.querySelector(".user-name");

    updateNavbarByAuth();
    initAuthForms();

    if (!user && (page === "dashboard.html" || page === "profile.html")) {
        window.location.href = "signin.html";
        return;
    }
    if (user && (page === "signin.html" || page === "signup.html")) {
        window.location.href = "dashboard.html";
        return;
    }

    if (user && userNameNode) userNameNode.innerText = user.username;

    loadTasks();
    renderTasks();
    updateDashboard();
    renderTime();
    updateCircle();
    initProfile();
});
