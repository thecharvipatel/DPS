const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const fs = require('fs');

const dbFile = './database.sqlite';
const db = new sqlite3.Database(dbFile, (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        console.log('Connected to SQLite database.');
        
        // Ensure uploads directory exists
        if (!fs.existsSync('./public/uploads')){
            fs.mkdirSync('./public/uploads', { recursive: true });
        }

        // Create illnesses table
        db.run(`CREATE TABLE IF NOT EXISTS illnesses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT UNIQUE,
            symptoms TEXT,
            ayurvedic_solution TEXT,
            medical_solution TEXT,
            home_remedies TEXT,
            image_url TEXT
        )`, (err) => {
            if (err) console.error(err);
            else {
                // Insert 10 initial illnesses if empty
                db.get(`SELECT COUNT(*) as count FROM illnesses`, (err, row) => {
                    if (row.count === 0) {
                        const initialData = [
                            {
                                name: "Common Cold",
                                symptoms: "runny nose, sore throat, cough, congestion, mild headache, sneezing, low-grade fever",
                                ayurvedic_solution: "Drink warm ginger tea with honey. Take Tulsi (Holy Basil) drops in warm water.",
                                medical_solution: "Over-the-counter decongestants, antihistamines, and pain relievers (like Ibuprofen or Acetaminophen).",
                                home_remedies: "Rest, stay hydrated, inhale steam with eucalyptus oil, use a humidifier.",
                                image_url: "/uploads/common_cold.png"
                            },
                            {
                                name: "Influenza (Flu)",
                                symptoms: "high fever, chills, muscle aches, fatigue, weakness, dry cough, headache",
                                ayurvedic_solution: "Decoction of Giloy and Tulsi. Consume Chyawanprash to boost immunity.",
                                medical_solution: "Antiviral drugs (e.g., Oseltamivir) if prescribed early. Rest and fever reducers.",
                                home_remedies: "Drink plenty of fluids, get plenty of sleep, consume warm broths.",
                                image_url: "/uploads/flu.png"
                            },
                            {
                                name: "Dengue Fever",
                                symptoms: "sudden high fever, severe headache, severe eye pain, joint pain, muscle pain, rash, mild bleeding",
                                ayurvedic_solution: "Papaya leaf juice to increase platelet count. Giloy juice for immunity and fever reduction.",
                                medical_solution: "No specific treatment, but supportive care with Acetaminophen (avoid Aspirin or Ibuprofen). Intravenous fluids if severe.",
                                home_remedies: "Complete bed rest, drink coconut water, stay extremely well-hydrated.",
                                image_url: "/uploads/dengue.png"
                            },
                            {
                                name: "Migraine",
                                symptoms: "severe throbbing pain, usually on one side of the head, nausea, vomiting, sensitivity to light, sensitivity to sound",
                                ayurvedic_solution: "Nasya treatment (putting specific herbal oils in nostrils). Head massage with Bhringraj oil.",
                                medical_solution: "Triptans (like Sumatriptan), pain relievers, and anti-nausea medications.",
                                home_remedies: "Rest in a dark and quiet room, apply a cold compress or ice pack to the forehead.",
                                image_url: "/uploads/migraine.png"
                            },
                            {
                                name: "Acid Reflux (GERD)",
                                symptoms: "heartburn, chest pain, difficulty swallowing, regurgitation of food or sour liquid, feeling of a lump in throat",
                                ayurvedic_solution: "Drink cold milk. Consume Amla (Indian Gooseberry) powder or juice before meals.",
                                medical_solution: "Antacids, H2 blockers (like Famotidine), or Proton pump inhibitors (like Omeprazole).",
                                home_remedies: "Eat smaller meals, avoid lying down immediately after eating, elevate the head of your bed.",
                                image_url: "/uploads/acid_reflux.png"
                            },
                            {
                                name: "Asthma",
                                symptoms: "shortness of breath, chest tightness, wheezing, coughing bouts especially at night, rapid breathing",
                                ayurvedic_solution: "Consume a mixture of honey, ginger juice, and black pepper. Sitopaladi churna.",
                                medical_solution: "Inhalers (Albuterol for quick relief, Corticosteroids for long-term control).",
                                home_remedies: "Identify and avoid asthma triggers, practice deep breathing exercises like Pranayama.",
                                image_url: "/uploads/asthma.svg"
                            },
                            {
                                name: "Arthritis",
                                symptoms: "joint pain, stiffness, swelling, redness, decreased range of motion in joints",
                                ayurvedic_solution: "Ashwagandha supplements for inflammation. Application of warm Mahanarayan oil on joints.",
                                medical_solution: "NSAIDs (like Ibuprofen), Corticosteroids, or Disease-modifying antirheumatic drugs (DMARDs).",
                                home_remedies: "Hot/cold compresses, gentle stretching and low-impact exercises like swimming.",
                                image_url: "/uploads/arthritis.svg"
                            },
                            {
                                name: "Conjunctivitis (Pink Eye)",
                                symptoms: "redness in the white of the eye, increased tearing, thick yellow discharge, itchy eyes, burning sensation",
                                ayurvedic_solution: "Wash eyes gently with Triphala water. Apply a drop of pure rose water.",
                                medical_solution: "Antibiotic eye drops (if bacterial), antihistamine eye drops (if allergic).",
                                home_remedies: "Apply a warm or cold compress to the closed eye, maintain strict hand hygiene.",
                                image_url: "/uploads/pink_eye.svg"
                            },
                            {
                                name: "Malaria",
                                symptoms: "moderate to severe shaking chills, high fever, profuse sweating, headache, nausea, vomiting, diarrhea",
                                ayurvedic_solution: "Decoction containing Neem and Giloy. Sudarshan Churna.",
                                medical_solution: "Prescription antimalarial drugs like Chloroquine or Artemisinin-based combination therapies (ACTs).",
                                home_remedies: "Sponge baths to lower fever, staying hydrated, resting adequately.",
                                image_url: "/uploads/malaria.svg"
                            },
                            {
                                name: "Typhoid",
                                symptoms: "prolonged high fever, weakness, stomach pain, headache, diarrhea or constipation, cough, loss of appetite",
                                ayurvedic_solution: "Drink water boiled with Tulsi and Ginger. Light diet like mung bean soup (Moong dal khichdi).",
                                medical_solution: "Antibiotics such as Ciprofloxacin or Azithromycin prescribed by a doctor.",
                                home_remedies: "Drink oral rehydration solutions (ORS), consume easily digestible foods.",
                                image_url: "/uploads/typhoid.svg"
                            }
                        ];

                        const insert = db.prepare(`INSERT INTO illnesses 
                            (name, symptoms, ayurvedic_solution, medical_solution, home_remedies, image_url) 
                            VALUES (?, ?, ?, ?, ?, ?)`);
                        
                        initialData.forEach(item => {
                            insert.run(item.name, item.symptoms, item.ayurvedic_solution, item.medical_solution, item.home_remedies, item.image_url);
                        });
                        insert.finalize();
                        console.log('10 illnesses inserted.');
                    }
                });
            }
        });

        // Create admins table
        db.run(`CREATE TABLE IF NOT EXISTS admins (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE,
            password TEXT
        )`, (err) => {
            if (err) console.error(err);
            else {
                db.get(`SELECT COUNT(*) as count FROM admins`, (err, row) => {
                    if (row.count === 0) {
                        // Default admin: admin / admin123
                        const salt = bcrypt.genSaltSync(10);
                        const hash = bcrypt.hashSync("admin123", salt);
                        db.run(`INSERT INTO admins (username, password) VALUES (?, ?)`, ["admin", hash]);
                        console.log('Admin inserted (admin/admin123).');
                    }
                });
            }
        });
    }
});

module.exports = db;
