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

### With Database (Recommended)

```bash
# Install dependencies
npm install

# Start the server
npm start
```

Then navigate to `http://localhost:3000` in your browser.

### Static Mode (No Database)

Simply open `index.html` in a web browser. The game will use localStorage for the leaderboard.

```bash
# Using Python
python3 -m http.server 8080

# Using Node.js
npx http-server
```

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