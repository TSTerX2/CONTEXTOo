# CONTEXTOo 🎮

A beautiful, interactive Contexto-like word guessing game with SQLite database for persistent leaderboards.

## ✨ Features

- **🎯 Word Guessing Game**: Guess the secret word! The closer your guess, the lower the rank number.
- **📚 Scoped Word List**: Curated words: inventor, researcher, operate, electronics, admire, admit, advertise, afford.
- **👤 Username Entry**: Enter your username before starting each game session.
- **⏱️ Timer**: Real-time timer tracks how fast you can guess the word.
- **🏆 Leaderboard**: Persistent leaderboard with SQLite database - see who guessed the fastest!
- **📖 Word Definitions**: When you guess correctly, see the definition of the word.
- **🎨 Beautiful UI**: Modern, animated interface with particle effects and smooth transitions.
- **📱 Responsive**: Works great on both desktop and mobile devices.

## 🚀 Running the Game

### Prerequisites

- **Node.js** v16 or higher ([Download here](https://nodejs.org/))
- **Build tools** for native dependencies (see [TROUBLESHOOTING.md](TROUBLESHOOTING.md) if you have issues)

### Quick Start (With Database - Recommended)

```bash
# 1. Install dependencies
npm install

# 2. Start the server
npm start
```

Then navigate to `http://localhost:3000` in your browser.

**Having build issues?** See [TROUBLESHOOTING.md](TROUBLESHOOTING.md) for solutions.

### Alternative: Static Mode (No Build Required)

If you just want to play without building, simply open `index.html` in a web browser:

**Option 1: Direct open**
- Double-click `index.html` to open in your browser
- Works immediately, no installation needed!

**Option 2: Using Python**
```bash
python3 -m http.server 8080
# Open http://localhost:8080
```

**Option 3: Using Node.js**
```bash
npx http-server -p 8080
# Open http://localhost:8080
```

> **Note:** Static mode uses localStorage instead of SQLite database.

## 🎮 How to Play

1. Enter your username and click "Start Game"
2. Try to guess the secret word
3. Each guess shows a rank number - lower is better (1 = correct!)
4. 🟢 Green = close, 🟡 Orange = medium, 🔴 Red = far
5. When you find the word, see its definition and your time is saved to the leaderboard!

## 📁 Files

- `index.html` - Enhanced game UI with animations
- `styles.css` - Modern styling with CSS animations
- `game.js` - Game logic with API integration
- `server.js` - Express.js backend server
- `package.json` - Node.js dependencies
- `contextoo.db` - SQLite database (created automatically)

## 🛠️ Tech Stack

- **Frontend**: HTML5, CSS3 (with animations), Vanilla JavaScript
- **Backend**: Node.js, Express.js
- **Database**: SQLite (better-sqlite3)
- **Fonts**: Google Fonts (Poppins)