const sqlite3 = require('sqlite3').verbose();
const dbFile = './database.sqlite';
const db = new sqlite3.Database(dbFile);

db.serialize(() => {
    const insert = db.prepare(`INSERT OR IGNORE INTO illnesses (name, symptoms, ayurvedic_solution, medical_solution, home_remedies, image_url) VALUES (?, ?, ?, ?, ?, ?)`);
    insert.run(
        "Vomiting", 
        "nausea, throwing up, stomach cramps, dizziness, loss of appetite", 
        "Chew small piece of ginger with salt. Drink mint water.", 
        "Antiemetics like Ondansetron, oral rehydration salts (ORS).", 
        "Drink clear fluids in small sips, rest, avoid solid food until stomach settles.", 
        "/uploads/vomiting.svg"
    );
    insert.finalize();
    console.log("Vomiting illness appended successfully!");
    db.close();
});
