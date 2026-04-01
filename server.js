const express = require('express');
const cors = require('cors');
const multer = require('multer');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = 3000;
const SECRET_KEY = "supersecretkey";

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// Multer Setup for Image Uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, './public/uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname);
    }
});
const upload = multer({ storage: storage });

// Admin Login
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    db.get(`SELECT * FROM admins WHERE username = ?`, [username], (err, admin) => {
        if (err) return res.status(500).json({ error: "Database error" });
        if (!admin) return res.status(401).json({ error: "Invalid credentials" });

        const isMatch = bcrypt.compareSync(password, admin.password);
        if (!isMatch) return res.status(401).json({ error: "Invalid credentials" });

        const token = jwt.sign({ id: admin.id, username: admin.username }, SECRET_KEY, { expiresIn: '1h' });
        res.json({ token });
    });
});

// Authentication Middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.sendStatus(401);

    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
};

// Predict Illness (Naive matching algorithm)
app.post('/api/predict', (req, res) => {
    const { symptoms } = req.body;
    if (!symptoms) return res.status(400).json({ error: "Please enter symptoms" });

    // Sanitize and split user symptoms
    const userSymptoms = symptoms.toLowerCase().replace(/[^a-z0-9\\s]/g, '').split(/\\s+/);

    db.all(`SELECT * FROM illnesses`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: "Database error" });

        let bestMatch = null;
        let maxScore = 0;

        rows.forEach(disease => {
            let score = 0;
            const dbSymptoms = disease.symptoms.toLowerCase().replace(/[^a-z0-9\\s]/g, '').split(/\\s+/);
            
            userSymptoms.forEach(us => {
                if (us.length > 2 && dbSymptoms.includes(us)) {
                    score++;
                }
            });

            if (score > maxScore) {
                maxScore = score;
                bestMatch = disease;
            }
        });

        if (maxScore > 0 && bestMatch) {
            res.json(bestMatch);
        } else {
            res.status(404).json({ message: "No matching illness found. Try entering more specific symptoms." });
        }
    });
});

// Get all illnesses
app.get('/api/illnesses', (req, res) => {
    db.all(`SELECT * FROM illnesses`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: "Database error" });
        res.json(rows);
    });
});

// Add new illness
app.post('/api/illness', authenticateToken, upload.single('image'), (req, res) => {
    const { name, symptoms, ayurvedic_solution, medical_solution, home_remedies } = req.body;
    const image_url = req.file ? `/uploads/${req.file.filename}` : '';

    if (!name || !symptoms) return res.status(400).json({ error: "Name and symptoms are required" });

    const stmt = db.prepare(`INSERT INTO illnesses (name, symptoms, ayurvedic_solution, medical_solution, home_remedies, image_url) VALUES (?, ?, ?, ?, ?, ?)`);
    stmt.run(name, symptoms, ayurvedic_solution, medical_solution, home_remedies, image_url, function(err) {
        if (err) {
            return res.status(500).json({ error: "Database error or illness already exists" });
        }
        res.json({ id: this.lastID, message: "Illness added successfully!" });
    });
    stmt.finalize();
});

// Delete illness
app.delete('/api/illness/:id', authenticateToken, (req, res) => {
    const { id } = req.params;
    db.run(`DELETE FROM illnesses WHERE id = ?`, id, function(err) {
        if (err) return res.status(500).json({ error: "Database error" });
        res.json({ message: "Illness deleted successfully!" });
    });
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
