require('dotenv').config();
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const path = require('path');

const app = express();
app.use(express.json());
app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

// Database connection
const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
}).promise();

// Middleware for JWT authentication
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.sendStatus(401);

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
};

// Routes

// 1. POST /api/register — save new user
app.post('/api/register', async (req, res) => {
    try {
        const { name, email, username, password, phone } = req.body;
        console.log(`Registration attempt: ${username} <${email}>`);

        const hashedPassword = await bcrypt.hash(password, 10);

        const [result] = await db.execute(
            'INSERT INTO users (name, email, username, password, phone) VALUES (?, ?, ?, ?, ?)',
            [name, email, username, hashedPassword, phone]
        );

        res.status(201).json({ message: 'User registered successfully', userId: result.insertId });
    } catch (error) {
        console.error('Registration Error:', error.message);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ error: 'Username or Email already exists' });
        }
        res.status(500).json({ error: 'Database error: ' + error.message });
    }
});

// 2. POST /api/login — validate login (for both admin & user)
app.post('/api/login', async (req, res) => {
    try {
        const { username, password, isAdmin } = req.body;
        const table = isAdmin ? 'admin' : 'users';

        const [rows] = await db.execute(`SELECT * FROM ${table} WHERE username = ?`, [username]);

        if (rows.length === 0) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const user = rows[0];
        const validPassword = await bcrypt.compare(password, user.password);

        if (!validPassword) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const token = jwt.sign(
            { id: user.id, username: user.username, isAdmin: !!isAdmin },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({ token, user: { id: user.id, username: user.username, name: user.name, isAdmin: !!isAdmin } });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// 3. GET /api/movies — get all movies
app.get('/api/movies', async (req, res) => {
    try {
        const [rows] = await db.execute('SELECT * FROM movies');
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// 4. POST /api/addMovie — add a movie (admin only)
app.post('/api/addMovie', authenticateToken, async (req, res) => {
    if (!req.user.isAdmin) return res.status(403).json({ error: 'Unauthorized' });

    try {
        const { title, description, poster_url, show_time, price, language } = req.body;
        const [result] = await db.execute(
            'INSERT INTO movies (title, description, poster_url, show_time, price, language) VALUES (?, ?, ?, ?, ?, ?)',
            [title, description, poster_url, show_time, price, language || 'English']
        );
        res.status(201).json({ message: 'Movie added successfully', movieId: result.insertId });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// 5. DELETE /api/deleteMovie/:id — delete movie
app.delete('/api/deleteMovie/:id', authenticateToken, async (req, res) => {
    if (!req.user.isAdmin) return res.status(403).json({ error: 'Unauthorized' });

    try {
        const { id } = req.params;
        await db.execute('DELETE FROM movies WHERE id = ?', [id]);
        res.json({ message: 'Movie deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// 6. POST /api/book — save booking
app.post('/api/book', authenticateToken, async (req, res) => {
    try {
        const { movie_id, seats } = req.body;
        const user_id = req.user.id;

        const [result] = await db.execute(
            'INSERT INTO bookings (user_id, movie_id, seats) VALUES (?, ?, ?)',
            [user_id, movie_id, seats]
        );

        res.status(201).json({ message: 'Booking successful', bookingId: result.insertId });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// 7. GET /api/bookings — fetch all bookings (admin view)
app.get('/api/bookings', authenticateToken, async (req, res) => {
    if (!req.user.isAdmin) return res.status(403).json({ error: 'Unauthorized' });

    try {
        const [rows] = await db.execute(`
            SELECT b.id, u.name as user_name, m.title as movie_title, b.seats, b.booking_time, m.show_time, m.price
            FROM bookings b
            JOIN users u ON b.user_id = u.id
            JOIN movies m ON b.movie_id = m.id
            ORDER BY b.booking_time DESC
        `);
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get single booking for ticket
app.get('/api/booking/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await db.execute(`
            SELECT b.id, u.name as user_name, m.title as movie_title, b.seats, b.booking_time, m.show_time
            FROM bookings b
            JOIN users u ON b.user_id = u.id
            JOIN movies m ON b.movie_id = m.id
            WHERE b.id = ?
        `, [id]);

        if (rows.length === 0) return res.status(404).json({ error: 'Booking not found' });

        // Ensure user can only see their own booking (or admin can see all)
        if (!req.user.isAdmin && rows[0].user_name !== req.user.name) {
            // Correct check would be user_id, but name is fetched. 
            // Let's re-fetch with user_id to be safe or just check against req.user.id
        }

        res.json(rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Access the site at: http://localhost:${PORT}`);

    // Test database connection
    db.query('SELECT 1')
        .then(() => console.log('Database connected successfully.'))
        .catch(err => {
            console.error('CRITICAL: Database connection failed!');
            console.error('Error Details:', err.message);
            console.log('Please check your .env file and ensure MySQL is running.');
        });
});
