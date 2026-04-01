// app.js

async function predictIllness() {
    const input = document.getElementById('symptomsInput').value;
    const loader = document.getElementById('loader');
    const resultSection = document.getElementById('resultSection');
    const errorMsg = document.getElementById('errorMsg');

    errorMsg.innerText = '';
    resultSection.style.display = 'none';

    if (!input.trim()) {
        errorMsg.innerText = 'Please enter your symptoms to continue.';
        return;
    }

    loader.style.display = 'block';

    try {
        const response = await fetch('/api/predict', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ symptoms: input })
        });

        const data = await response.json();
        loader.style.display = 'none';

        if (!response.ok) {
            errorMsg.innerText = data.message || data.error || 'An error occurred';
            return;
        }

        // Display results
        showIllnessDetails(data);

    } catch (error) {
        loader.style.display = 'none';
        errorMsg.innerText = 'Failed to connect to the server.';
    }
}

function showIllnessDetails(data) {
    document.getElementById('illnessName').innerText = data.name;
    document.getElementById('matchedSymptoms').innerText = 'Associated Symptoms: ' + data.symptoms;
    document.getElementById('ayurvedicSolution').innerText = data.ayurvedic_solution;
    document.getElementById('medicalSolution').innerText = data.medical_solution;
    document.getElementById('homeRemedies').innerText = data.home_remedies;
    
    const imgEl = document.getElementById('illnessImage');
    if(data.image_url) {
        imgEl.src = data.image_url;
        imgEl.style.display = 'block';
    } else {
        imgEl.style.display = 'none';
    }

    const resultSection = document.getElementById('resultSection');
    resultSection.style.display = 'block';
    
    // Smooth scroll to results
    resultSection.scrollIntoView({ behavior: 'smooth' });
}

// Fetch basic illnesses on load
const commonIllnessNames = ["Flu", "Dengue Fever", "Common Cold", "Viral Fever", "Dry Cough", "Stomach Ache (Gastritis)", "Tension Headache", "Sore Throat (Pharyngitis)", "Vomiting", "Malaria"];

async function loadCommonIllnesses() {
    try {
        const res = await fetch('/api/illnesses');
        const allIllnesses = await res.json();
        
        const grid = document.getElementById('illnessGrid');
        grid.innerHTML = '';

        // Filter for specific basic ones OR take first 10
        let basicIllnesses = allIllnesses.filter(i => commonIllnessNames.includes(i.name) || commonIllnessNames.includes(i.name.split(' (')[0]));
        if(basicIllnesses.length < 10) {
           basicIllnesses = allIllnesses.slice(0, 10);
        } else {
           basicIllnesses = basicIllnesses.slice(0, 10);
        }

        basicIllnesses.forEach(illness => {
            const card = document.createElement('div');
            card.className = 'illness-card';
            
            const img = document.createElement('img');
            img.src = illness.image_url || '/uploads/common_cold.png';
            
            const h3 = document.createElement('h3');
            h3.innerText = illness.name;
            
            card.onclick = () => showIllnessDetails(illness);
            
            card.appendChild(img);
            card.appendChild(h3);
            grid.appendChild(card);
        });

    } catch(err) {
        console.error("Failed to load basic illnesses", err);
    }
}

document.addEventListener('DOMContentLoaded', loadCommonIllnesses);
