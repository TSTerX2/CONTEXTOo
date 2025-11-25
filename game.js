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

// Word similarity rankings (pre-computed for simplicity)
// In a real Contexto game, this would use word embeddings
const WORD_SIMILARITIES = {
    inventor: {
        inventor: 1,
        researcher: 2,
        operate: 5,
        electronics: 3,
        admire: 7,
        admit: 8,
        advertise: 6,
        afford: 8
    },
    researcher: {
        researcher: 1,
        inventor: 2,
        operate: 5,
        electronics: 4,
        admire: 7,
        admit: 6,
        advertise: 7,
        afford: 8
    },
    operate: {
        operate: 1,
        electronics: 3,
        inventor: 4,
        researcher: 5,
        advertise: 6,
        afford: 7,
        admire: 7,
        admit: 8
    },
    electronics: {
        electronics: 1,
        inventor: 2,
        operate: 3,
        researcher: 4,
        advertise: 6,
        afford: 7,
        admire: 8,
        admit: 8
    },
    admire: {
        admire: 1,
        admit: 2,
        afford: 5,
        advertise: 6,
        researcher: 7,
        inventor: 7,
        operate: 8,
        electronics: 8
    },
    admit: {
        admit: 1,
        admire: 2,
        afford: 4,
        advertise: 5,
        researcher: 6,
        inventor: 7,
        operate: 8,
        electronics: 8
    },
    advertise: {
        advertise: 1,
        afford: 3,
        admit: 5,
        admire: 6,
        operate: 6,
        electronics: 7,
        inventor: 7,
        researcher: 7
    },
    afford: {
        afford: 1,
        advertise: 3,
        admit: 4,
        admire: 5,
        operate: 6,
        electronics: 7,
        inventor: 8,
        researcher: 8
    }
};

// Game state
let currentWord = null;
let currentUsername = "";
let guesses = [];
let guessCount = 0;
let startTime = null;
let timerInterval = null;
let elapsedTime = 0;
let previousScreen = "game-screen";

// Leaderboard storage key
const LEADERBOARD_KEY = "contextoo_leaderboard";

// Constants for random rank generation and leaderboard
const MAX_RANDOM_RANK = 100;
const MIN_RANDOM_RANK = 10;
const MAX_LEADERBOARD_ENTRIES = 50;

// Initialize the game
function init() {
    loadLeaderboard();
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
}

// Start a new game
function startGame() {
    const usernameInput = document.getElementById("username-input");
    const username = usernameInput.value.trim();
    
    if (!username) {
        alert("Please enter a username to start playing!");
        return;
    }
    
    currentUsername = username;
    
    // Select a random word from the list
    const words = Object.keys(WORD_LIST);
    currentWord = words[Math.floor(Math.random() * words.length)];
    
    // Reset game state
    guesses = [];
    guessCount = 0;
    elapsedTime = 0;
    
    // Update UI
    document.getElementById("player-name").textContent = `Player: ${currentUsername}`;
    document.getElementById("guess-count").textContent = "Guesses: 0";
    document.getElementById("guesses-list").innerHTML = "";
    document.getElementById("timer").textContent = "Time: 0s";
    
    // Start timer
    startTime = Date.now();
    timerInterval = setInterval(updateTimer, 1000);
    
    // Show game screen
    showScreen("game-screen");
    document.getElementById("guess-input").focus();
}

// Update the timer display
function updateTimer() {
    elapsedTime = Math.floor((Date.now() - startTime) / 1000);
    document.getElementById("timer").textContent = `Time: ${formatTime(elapsedTime)}`;
}

// Format time as MM:SS or just seconds
function formatTime(seconds) {
    if (seconds < 60) {
        return `${seconds}s`;
    }
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
}

// Make a guess
function makeGuess() {
    const guessInput = document.getElementById("guess-input");
    const guess = guessInput.value.trim().toLowerCase();
    
    if (!guess) {
        return;
    }
    
    // Check if already guessed
    if (guesses.some(g => g.word === guess)) {
        guessInput.value = "";
        alert("You already guessed that word!");
        return;
    }
    
    guessCount++;
    document.getElementById("guess-count").textContent = `Guesses: ${guessCount}`;
    
    // Calculate rank (similarity to target word)
    let rank;
    if (WORD_SIMILARITIES[currentWord] && WORD_SIMILARITIES[currentWord][guess] !== undefined) {
        rank = WORD_SIMILARITIES[currentWord][guess];
    } else {
        // For words not in our list, assign a random high rank
        rank = Math.floor(Math.random() * MAX_RANDOM_RANK) + MIN_RANDOM_RANK;
    }
    
    // Add guess to list
    guesses.push({ word: guess, rank: rank });
    
    // Sort guesses by rank (lower is better)
    guesses.sort((a, b) => a.rank - b.rank);
    
    // Update guesses display
    updateGuessesDisplay();
    
    // Clear input
    guessInput.value = "";
    
    // Check for win
    if (guess === currentWord) {
        handleWin();
    }
}

// Update the guesses display
function updateGuessesDisplay() {
    const guessesList = document.getElementById("guesses-list");
    guessesList.innerHTML = "";
    
    guesses.forEach(guess => {
        const guessItem = document.createElement("div");
        guessItem.className = `guess-item ${getGuessClass(guess.rank)}`;
        guessItem.innerHTML = `
            <span class="guess-word">${guess.word}</span>
            <span class="guess-rank">#${guess.rank}</span>
        `;
        guessesList.appendChild(guessItem);
    });
}

// Get CSS class based on rank
function getGuessClass(rank) {
    if (rank === 1) return "correct";
    if (rank <= 3) return "close";
    if (rank <= 6) return "medium";
    return "far";
}

// Handle win
function handleWin() {
    // Stop timer
    clearInterval(timerInterval);
    const finalTime = elapsedTime;
    
    // Save to leaderboard
    saveToLeaderboard(currentUsername, finalTime, guessCount, currentWord);
    
    // Show win screen
    document.getElementById("win-message").textContent = 
        `You found the word "${currentWord}" in ${formatTime(finalTime)}!`;
    
    document.getElementById("word-definition").innerHTML = `
        <h3>${WORD_LIST[currentWord].word}</h3>
        <p>${WORD_LIST[currentWord].definition}</p>
    `;
    
    document.getElementById("final-stats").textContent = 
        `Total guesses: ${guessCount}`;
    
    showScreen("win-screen");
}

// Give up
function giveUp() {
    if (confirm("Are you sure you want to give up?")) {
        clearInterval(timerInterval);
        alert(`The word was: ${currentWord}\n\n${WORD_LIST[currentWord].definition}`);
        playAgain();
    }
}

// Play again
function playAgain() {
    clearInterval(timerInterval);
    document.getElementById("username-input").value = currentUsername;
    showScreen("username-screen");
}

// Show specific screen
function showScreen(screenId) {
    const screens = document.querySelectorAll(".screen");
    screens.forEach(screen => screen.classList.add("hidden"));
    document.getElementById(screenId).classList.remove("hidden");
    
    if (screenId !== "leaderboard-screen") {
        previousScreen = screenId;
    }
}

// Leaderboard functions
function loadLeaderboard() {
    const stored = localStorage.getItem(LEADERBOARD_KEY);
    return stored ? JSON.parse(stored) : [];
}

function saveToLeaderboard(username, time, guesses, word) {
    const leaderboard = loadLeaderboard();
    leaderboard.push({
        username: username,
        time: time,
        guesses: guesses,
        word: word,
        date: new Date().toISOString()
    });
    
    // Sort by time (fastest first)
    leaderboard.sort((a, b) => a.time - b.time);
    
    // Keep only top entries
    const trimmed = leaderboard.slice(0, MAX_LEADERBOARD_ENTRIES);
    
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(trimmed));
}

function showLeaderboard() {
    const leaderboard = loadLeaderboard();
    const leaderboardList = document.getElementById("leaderboard-list");
    
    if (leaderboard.length === 0) {
        leaderboardList.innerHTML = '<p class="no-entries">No entries yet. Be the first to play!</p>';
    } else {
        leaderboardList.innerHTML = leaderboard.map((entry, index) => `
            <div class="leaderboard-item">
                <span class="leaderboard-rank">#${index + 1}</span>
                <span class="leaderboard-name">${escapeHtml(entry.username)}</span>
                <div class="leaderboard-stats">
                    <div class="leaderboard-time">${formatTime(entry.time)}</div>
                    <div>${entry.guesses} guesses</div>
                </div>
            </div>
        `).join("");
    }
    
    showScreen("leaderboard-screen");
}

function closeLeaderboard() {
    showScreen(previousScreen);
}

// Utility function to escape HTML
function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

// Initialize on page load
document.addEventListener("DOMContentLoaded", init);
