// ============================================
// CONTEXTOo Game - Enhanced Version with Database
// ============================================

// API Configuration
const API_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' 
    ? 'http://localhost:3000/api' 
    : '/api';

// Scoped word list with definitions
const WORD_LIST = {
    inventor: {
        word: "inventor",
        definition: "A person who creates or designs something that has never existed before, typically through innovative thinking and problem-solving."
    },
    researcher: {
        word: "researcher",
        definition: "A person who systematically investigates and studies materials, sources, and data to establish facts and reach new conclusions."
    },
    operate: {
        word: "operate",
        definition: "To control the functioning of a machine, process, or system; to work or function in a proper or particular way."
    },
    electronics: {
        word: "electronics",
        definition: "The branch of physics and technology concerned with the design of circuits using transistors, microchips, and the behavior of electrons."
    },
    admire: {
        word: "admire",
        definition: "To regard with respect, warm approval, or pleasure; to look at with wonder and appreciation."
    },
    admit: {
        word: "admit",
        definition: "To confess to be true or to be the case; to allow someone to enter a place or to accept someone into a group."
    },
    advertise: {
        word: "advertise",
        definition: "To describe or draw attention to a product, service, or event in a public medium to promote sales or attendance."
    },
    afford: {
        word: "afford",
        definition: "To have enough money or resources to pay for something; to be able to do something without risk of adverse consequences."
    }
};

// Word similarity rankings (pre-computed)
const WORD_SIMILARITIES = {
    inventor: {
        inventor: 1, researcher: 2, operate: 5, electronics: 3,
        admire: 7, admit: 8, advertise: 6, afford: 8
    },
    researcher: {
        researcher: 1, inventor: 2, operate: 5, electronics: 4,
        admire: 7, admit: 6, advertise: 7, afford: 8
    },
    operate: {
        operate: 1, electronics: 3, inventor: 4, researcher: 5,
        advertise: 6, afford: 7, admire: 7, admit: 8
    },
    electronics: {
        electronics: 1, inventor: 2, operate: 3, researcher: 4,
        advertise: 6, afford: 7, admire: 8, admit: 8
    },
    admire: {
        admire: 1, admit: 2, afford: 5, advertise: 6,
        researcher: 7, inventor: 7, operate: 8, electronics: 8
    },
    admit: {
        admit: 1, admire: 2, afford: 4, advertise: 5,
        researcher: 6, inventor: 7, operate: 8, electronics: 8
    },
    advertise: {
        advertise: 1, afford: 3, admit: 5, admire: 6,
        operate: 6, electronics: 7, inventor: 7, researcher: 7
    },
    afford: {
        afford: 1, advertise: 3, admit: 4, admire: 5,
        operate: 6, electronics: 7, inventor: 8, researcher: 8
    }
};

// Constants
const MAX_RANDOM_RANK = 100;
const MIN_RANDOM_RANK = 10;
const MAX_LEADERBOARD_ENTRIES = 50;
const LEADERBOARD_KEY = "contextoo_leaderboard";

// Game state
let currentWord = null;
let currentUsername = "";
let guesses = [];
let guessCount = 0;
let bestRank = null;
let startTime = null;
let timerInterval = null;
let elapsedTime = 0;
let previousScreen = "game-screen";
let currentTab = "all";

// ============================================
// Initialization
// ============================================

function init() {
    // Load stats on welcome screen
    loadQuickStats();
    
    // Setup event listeners
    document.getElementById("guess-input").addEventListener("keypress", function(e) {
        if (e.key === "Enter") {
            makeGuess();
        }
    });
    
    document.getElementById("username-input").addEventListener("keypress", function(e) {
        if (e.key === "Enter") {
            startGame();
        }
    });
    
    // Focus username input
    document.getElementById("username-input").focus();
}

// ============================================
// API Functions
// ============================================

async function fetchLeaderboard(filter = 'all') {
    try {
        const response = await fetch(`${API_URL}/leaderboard?filter=${filter}`);
        if (response.ok) {
            return await response.json();
        }
    } catch (error) {
        console.log('API not available, using localStorage');
    }
    // Fallback to localStorage
    return loadLocalLeaderboard();
}

async function saveScore(username, time, guessCount, word) {
    try {
        const response = await fetch(`${API_URL}/scores`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, time, guesses: guessCount, word })
        });
        if (response.ok) {
            return await response.json();
        }
    } catch (error) {
        console.log('API not available, saving to localStorage');
    }
    // Fallback to localStorage
    saveLocalScore(username, time, guessCount, word);
    return { rank: calculateLocalRank(time) };
}

async function fetchStats() {
    try {
        const response = await fetch(`${API_URL}/stats`);
        if (response.ok) {
            return await response.json();
        }
    } catch (error) {
        console.log('API not available, using localStorage');
    }
    // Fallback to localStorage
    return getLocalStats();
}

// ============================================
// Local Storage Fallback
// ============================================

function loadLocalLeaderboard() {
    const stored = localStorage.getItem(LEADERBOARD_KEY);
    return stored ? JSON.parse(stored) : [];
}

function saveLocalScore(username, time, guessCount, word) {
    const leaderboard = loadLocalLeaderboard();
    leaderboard.push({
        username: username,
        time: time,
        guesses: guessCount,
        word: word,
        date: new Date().toISOString()
    });
    
    leaderboard.sort((a, b) => a.time - b.time);
    const trimmed = leaderboard.slice(0, MAX_LEADERBOARD_ENTRIES);
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(trimmed));
}

function calculateLocalRank(time) {
    const leaderboard = loadLocalLeaderboard();
    let rank = 1;
    for (const entry of leaderboard) {
        if (entry.time < time) rank++;
    }
    return rank;
}

function getLocalStats() {
    const leaderboard = loadLocalLeaderboard();
    if (leaderboard.length === 0) {
        return { topScore: null, totalPlayers: 0 };
    }
    return {
        topScore: leaderboard[0].time,
        totalPlayers: new Set(leaderboard.map(e => e.username)).size
    };
}

// ============================================
// Game Functions
// ============================================

async function loadQuickStats() {
    const stats = await fetchStats();
    document.getElementById("top-score").textContent = 
        stats.topScore ? formatTime(stats.topScore) : "--";
    document.getElementById("total-players").textContent = 
        stats.totalPlayers || "--";
}

function startGame() {
    const usernameInput = document.getElementById("username-input");
    const username = usernameInput.value.trim();
    
    if (!username) {
        showToast("⚠️", "Please enter a username!");
        usernameInput.focus();
        return;
    }
    
    currentUsername = username;
    
    // Select a random word
    const words = Object.keys(WORD_LIST);
    currentWord = words[Math.floor(Math.random() * words.length)];
    
    // Reset game state
    guesses = [];
    guessCount = 0;
    bestRank = null;
    elapsedTime = 0;
    
    // Update UI
    document.getElementById("player-name").textContent = currentUsername;
    document.getElementById("guess-count").textContent = "0";
    document.getElementById("best-rank").textContent = "--";
    document.getElementById("guesses-list").innerHTML = "";
    document.getElementById("timer").textContent = "0:00";
    document.getElementById("progress-fill").style.width = "0%";
    
    // Start timer
    startTime = Date.now();
    timerInterval = setInterval(updateTimer, 100);
    
    // Show game screen with animation
    showScreen("game-screen");
    document.getElementById("guess-input").focus();
    
    showToast("🎮", "Game started! Good luck!");
}

function updateTimer() {
    elapsedTime = Math.floor((Date.now() - startTime) / 1000);
    const mins = Math.floor(elapsedTime / 60);
    const secs = elapsedTime % 60;
    document.getElementById("timer").textContent = 
        `${mins}:${secs.toString().padStart(2, '0')}`;
}

function formatTime(seconds) {
    if (seconds < 60) {
        return `${seconds}s`;
    }
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
}

function makeGuess() {
    const guessInput = document.getElementById("guess-input");
    const guess = guessInput.value.trim().toLowerCase();
    
    if (!guess) return;
    
    // Check if already guessed
    if (guesses.some(g => g.word === guess)) {
        guessInput.value = "";
        showToast("⚠️", "You already guessed that!");
        return;
    }
    
    guessCount++;
    document.getElementById("guess-count").textContent = guessCount;
    
    // Calculate rank
    let rank;
    if (WORD_SIMILARITIES[currentWord] && WORD_SIMILARITIES[currentWord][guess] !== undefined) {
        rank = WORD_SIMILARITIES[currentWord][guess];
    } else {
        rank = Math.floor(Math.random() * MAX_RANDOM_RANK) + MIN_RANDOM_RANK;
    }
    
    // Update best rank
    if (bestRank === null || rank < bestRank) {
        bestRank = rank;
        document.getElementById("best-rank").textContent = `#${bestRank}`;
    }
    
    // Update progress bar based on best rank
    const progress = Math.max(0, Math.min(100, (1 - (bestRank - 1) / 8) * 100));
    document.getElementById("progress-fill").style.width = `${progress}%`;
    
    // Add guess
    guesses.push({ word: guess, rank: rank });
    guesses.sort((a, b) => a.rank - b.rank);
    
    // Update display
    updateGuessesDisplay();
    guessInput.value = "";
    
    // Check for win
    if (guess === currentWord) {
        handleWin();
    } else if (rank <= 3) {
        showToast("🔥", "You're getting close!");
    } else if (rank <= 6) {
        showToast("💡", "Getting warmer...");
    }
}

function updateGuessesDisplay() {
    const guessesList = document.getElementById("guesses-list");
    guessesList.innerHTML = "";
    
    guesses.forEach((guess, index) => {
        const guessItem = document.createElement("div");
        guessItem.className = `guess-item ${getGuessClass(guess.rank)}`;
        guessItem.style.animationDelay = `${index * 0.05}s`;
        guessItem.innerHTML = `
            <span class="guess-word">${escapeHtml(guess.word)}</span>
            <span class="guess-rank">#${guess.rank}</span>
        `;
        guessesList.appendChild(guessItem);
    });
    
    // Scroll to top
    guessesList.scrollTop = 0;
}

function getGuessClass(rank) {
    if (rank === 1) return "correct";
    if (rank <= 3) return "close";
    if (rank <= 6) return "medium";
    return "far";
}

async function handleWin() {
    clearInterval(timerInterval);
    const finalTime = elapsedTime;
    
    // Save score and get rank
    const result = await saveScore(currentUsername, finalTime, guessCount, currentWord);
    
    // Create confetti
    createConfetti();
    
    // Update win screen
    document.getElementById("win-message").textContent = 
        `You found "${currentWord}" in ${formatTime(finalTime)}!`;
    
    document.getElementById("def-word").textContent = WORD_LIST[currentWord].word;
    document.getElementById("def-text").textContent = WORD_LIST[currentWord].definition;
    
    document.getElementById("win-time").textContent = formatTime(finalTime);
    document.getElementById("win-guesses").textContent = guessCount;
    document.getElementById("win-rank").textContent = `#${result.rank || '?'}`;
    
    // Show win screen
    showScreen("win-screen");
    
    // Refresh stats
    loadQuickStats();
}

function createConfetti() {
    const container = document.getElementById("confetti");
    container.innerHTML = "";
    
    const colors = ['#e94560', '#16c79a', '#ffd700', '#00d26a', '#ff6b8a'];
    
    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement("div");
        confetti.className = "confetti";
        confetti.style.left = `${Math.random() * 100}%`;
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.animationDelay = `${Math.random() * 0.5}s`;
        confetti.style.width = `${Math.random() * 10 + 5}px`;
        confetti.style.height = confetti.style.width;
        container.appendChild(confetti);
    }
}

function giveUp() {
    if (confirm("Are you sure you want to give up?")) {
        clearInterval(timerInterval);
        showToast("😢", `The word was: ${currentWord}`);
        setTimeout(() => {
            playAgain();
        }, 2000);
    }
}

function playAgain() {
    clearInterval(timerInterval);
    document.getElementById("username-input").value = currentUsername;
    showScreen("username-screen");
    loadQuickStats();
}

// ============================================
// Screen Navigation
// ============================================

function showScreen(screenId) {
    const screens = document.querySelectorAll(".screen");
    screens.forEach(screen => screen.classList.add("hidden"));
    
    const targetScreen = document.getElementById(screenId);
    targetScreen.classList.remove("hidden");
    targetScreen.classList.add("fade-in");
    
    if (screenId !== "leaderboard-screen") {
        previousScreen = screenId;
    }
}

// ============================================
// Leaderboard Functions
// ============================================

async function showLeaderboard() {
    await renderLeaderboard(currentTab);
    showScreen("leaderboard-screen");
}

async function switchTab(tab) {
    currentTab = tab;
    
    // Update tab buttons
    document.querySelectorAll(".tab-btn").forEach(btn => {
        btn.classList.remove("active");
    });
    event.target.classList.add("active");
    
    await renderLeaderboard(tab);
}

async function renderLeaderboard(filter) {
    const leaderboard = await fetchLeaderboard(filter);
    const leaderboardList = document.getElementById("leaderboard-list");
    
    if (!leaderboard || leaderboard.length === 0) {
        leaderboardList.innerHTML = `
            <div class="no-entries">
                <span class="no-entries-icon">🏆</span>
                <p>No entries yet!</p>
                <p style="font-size: 0.85rem; margin-top: 5px;">Be the first to set a record!</p>
            </div>
        `;
        return;
    }
    
    leaderboardList.innerHTML = leaderboard.map((entry, index) => {
        const medal = index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : null;
        const dateStr = entry.date ? new Date(entry.date).toLocaleDateString() : "";
        
        return `
            <div class="leaderboard-item" style="animation-delay: ${index * 0.05}s">
                ${medal 
                    ? `<span class="leaderboard-medal">${medal}</span>`
                    : `<span class="leaderboard-rank">#${index + 1}</span>`
                }
                <div class="leaderboard-info">
                    <div class="leaderboard-name">${escapeHtml(entry.username)}</div>
                    <div class="leaderboard-date">${dateStr}</div>
                </div>
                <div class="leaderboard-stats">
                    <div class="leaderboard-time">${formatTime(entry.time)}</div>
                    <div class="leaderboard-guesses">${entry.guesses} guesses</div>
                </div>
            </div>
        `;
    }).join("");
}

function closeLeaderboard() {
    showScreen(previousScreen);
}

// ============================================
// Toast Notifications
// ============================================

function showToast(icon, message) {
    const toast = document.getElementById("toast");
    document.getElementById("toast-icon").textContent = icon;
    document.getElementById("toast-message").textContent = message;
    
    toast.classList.remove("hidden");
    toast.classList.add("show");
    
    setTimeout(() => {
        toast.classList.remove("show");
        setTimeout(() => toast.classList.add("hidden"), 400);
    }, 2500);
}

// ============================================
// Utility Functions
// ============================================

function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

// Initialize on page load
document.addEventListener("DOMContentLoaded", init);
