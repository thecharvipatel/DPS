const sqlite3 = require('sqlite3').verbose();
const dbFile = './database.sqlite';
const db = new sqlite3.Database(dbFile);

const newData = [
    {
        name: "Viral Fever",
        symptoms: "high fever, body ache, chills, fatigue, sweating, weakness",
        ayurvedic_solution: "Drink Tulsi (Holy Basil) drop water, take Giloy juice for immunity.",
        medical_solution: "Paracetamol (Acetaminophen) for fever, rest, hydration.",
        home_remedies: "Cold compress on forehead, drink plenty of warm fluids, rest.",
        image_url: "/uploads/viral_fever.svg"
    },
    {
        name: "Dry Cough",
        symptoms: "dry cough, throat irritation, tickle in throat, chest discomfort when coughing",
        ayurvedic_solution: "Ginger tea with honey, chew on mulethi (licorice root).",
        medical_solution: "Dextromethorphan (cough suppressant), lozenges.",
        home_remedies: "Gargle with warm salt water, use a humidifier, drink warm lemon water.",
        image_url: "/uploads/chronic_cough.svg"
    },
    {
        name: "Stomach Ache (Gastritis)",
        symptoms: "stomach cramps, nausea, bloating, indigestion, abdominal pain",
        ayurvedic_solution: "Drink cumin (jeera) water, chew on fennel seeds (saunf).",
        medical_solution: "Antacids (like Tums) or Simethicone for gas relief.",
        home_remedies: "Apply a heating pad to the stomach, eat bland foods (BRAT diet), avoid spicy foods.",
        image_url: "/uploads/stomach_ache.svg"
    },
    {
        name: "Tension Headache",
        symptoms: "dull aching head pain, tightness across forehead, neck pain, scalp tenderness",
        ayurvedic_solution: "Massage head and neck with peppermint or Brahmi oil.",
        medical_solution: "Ibuprofen or Aspirin.",
        home_remedies: "Practice deep breathing, take a warm shower, rest in a quiet room.",
        image_url: "/uploads/tension_headache.svg"
    },
    {
        name: "Sore Throat (Pharyngitis)",
        symptoms: "pain or scratchiness in throat, difficulty swallowing, swollen glands in neck, sore throat",
        ayurvedic_solution: "Drink warm turmeric milk (Haldi doodh), gargle with warm water and turmeric.",
        medical_solution: "Ibuprofen for pain, throat lozenges or anesthetic sprays.",
        home_remedies: "Gargle frequently with warm salt water, drink chamomile tea with honey.",
        image_url: "/uploads/sore_throat.svg"
    }
];

db.serialize(() => {
    const insert = db.prepare(`INSERT OR IGNORE INTO illnesses (name, symptoms, ayurvedic_solution, medical_solution, home_remedies, image_url) VALUES (?, ?, ?, ?, ?, ?)`);
    newData.forEach(item => {
        insert.run(item.name, item.symptoms, item.ayurvedic_solution, item.medical_solution, item.home_remedies, item.image_url);
    });
    insert.finalize();
    console.log("5 normal illnesses appended successfully!");
    db.close();
});
