const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const Database = require('better-sqlite3');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize SQLite database (configurable via environment variable)
const DB_PATH = process.env.DB_PATH || 'contextoo.db';
const db = new Database(DB_PATH);

// Create tables
db.exec(`
    CREATE TABLE IF NOT EXISTS scores (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL,
        time INTEGER NOT NULL,
        guesses INTEGER NOT NULL,
        word TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`);

// Create index for faster queries
db.exec(`CREATE INDEX IF NOT EXISTS idx_scores_time ON scores(time)`);
db.exec(`CREATE INDEX IF NOT EXISTS idx_scores_created ON scores(created_at)`);

// Rate limiting configuration
const limiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 100, // limit each IP to 100 requests per windowMs
    message: { error: 'Too many requests, please try again later' },
    standardHeaders: true,
    legacyHeaders: false
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(limiter);
app.use(express.static(path.join(__dirname)));

// API Routes

// Get leaderboard
app.get('/api/leaderboard', (req, res) => {
    const filter = req.query.filter || 'all';
    let query;
    
    if (filter === 'today') {
        query = db.prepare(`
            SELECT username, time, guesses, word, created_at as date
            FROM scores 
            WHERE date(created_at) = date('now')
            ORDER BY time ASC 
            LIMIT 50
        `);
    } else {
        query = db.prepare(`
            SELECT username, time, guesses, word, created_at as date
            FROM scores 
            ORDER BY time ASC 
            LIMIT 50
        `);
    }
    
    const leaderboard = query.all();
    res.json(leaderboard);
});

// Save a new score
app.post('/api/scores', (req, res) => {
    const { username, time, guesses, word } = req.body;
    
    if (!username || time === undefined || guesses === undefined || !word) {
        return res.status(400).json({ error: 'Missing required fields' });
    }
    
    // Sanitize username (max 20 chars)
    const sanitizedUsername = String(username).substring(0, 20);
    
    const insert = db.prepare(`
        INSERT INTO scores (username, time, guesses, word)
        VALUES (?, ?, ?, ?)
    `);
    
    const result = insert.run(sanitizedUsername, time, guesses, word);
    
    // Calculate rank
    const rankQuery = db.prepare(`
        SELECT COUNT(*) as rank FROM scores WHERE time < ?
    `);
    const rankResult = rankQuery.get(time);
    
    res.json({ 
        id: result.lastInsertRowid,
        rank: rankResult.rank + 1
    });
});

// Get stats
app.get('/api/stats', (req, res) => {
    const topScoreQuery = db.prepare(`
        SELECT time FROM scores ORDER BY time ASC LIMIT 1
    `);
    const topScore = topScoreQuery.get();
    
    const totalPlayersQuery = db.prepare(`
        SELECT COUNT(DISTINCT username) as count FROM scores
    `);
    const totalPlayers = totalPlayersQuery.get();
    
    const totalGamesQuery = db.prepare(`
        SELECT COUNT(*) as count FROM scores
    `);
    const totalGames = totalGamesQuery.get();
    
    res.json({
        topScore: topScore ? topScore.time : null,
        totalPlayers: totalPlayers.count,
        totalGames: totalGames.count
    });
});

// Serve the main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`\n🎮 CONTEXTOo Game Server`);
    console.log(`   Server: http://localhost:${PORT}`);
    console.log(`   Database: ${DB_PATH}\n`);
});
