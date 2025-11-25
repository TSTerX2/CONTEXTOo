# CONTEXTOo

A Contexto-like word guessing game with a scoped word list, leaderboard, and word definitions.

## Features

- **Word Guessing Game**: Guess the secret word! The closer your guess, the lower the rank number.
- **Scoped Word List**: The game uses a curated list of words: inventor, researcher, operate, electronics, admire, admit, advertise, afford.
- **Username Entry**: Enter your username before starting each game session.
- **Timer**: Track how fast you can guess the word - timing starts when you begin a new game.
- **Leaderboard**: See who guessed the fastest! Rankings are sorted by time.
- **Word Definitions**: When you guess correctly, the game displays the definition of the word.

## How to Play

1. Enter your username and click "Start Game"
2. Try to guess the secret word
3. Each guess shows a rank number - lower is better (1 = correct!)
4. Green = close, Orange = medium, Red = far
5. When you find the word, see its definition and your time is saved to the leaderboard

## Running the Game

Simply open `index.html` in a web browser, or serve it with any static file server:

```bash
# Using Python
python3 -m http.server 8080

# Using Node.js (with http-server installed)
npx http-server
```

Then navigate to `http://localhost:8080` in your browser.

## Files

- `index.html` - Main HTML structure
- `styles.css` - Game styling
- `game.js` - Game logic and functionality