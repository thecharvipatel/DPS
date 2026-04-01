// admin.js

let token = localStorage.getItem('symptoai_token');

if (token) {
    showDashboard();
}

async function login() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorMsg = document.getElementById('loginError');

    const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
    });

    const data = await res.json();
    if (res.ok) {
        token = data.token;
        localStorage.setItem('symptoai_token', token);
        showDashboard();
    } else {
        errorMsg.innerText = data.error;
    }
}

function showDashboard() {
    document.getElementById('loginSection').style.display = 'none';
    document.getElementById('dashboardSection').style.display = 'block';
    fetchIllnesses();
}

async function fetchIllnesses() {
    const res = await fetch('/api/illnesses');
    const data = await res.json();
    
    const tbody = document.getElementById('dataTableBody');
    tbody.innerHTML = '';
    
    data.forEach(item => {
        const tr = document.createElement('tr');
        
        const imgTd = document.createElement('td');
        if (item.image_url) {
            const img = document.createElement('img');
            img.src = item.image_url;
            imgTd.appendChild(img);
        } else {
            imgTd.innerText = 'No image';
        }

        const nameTd = document.createElement('td');
        nameTd.innerText = item.name;

        const syncTd = document.createElement('td');
        syncTd.innerText = item.symptoms.substring(0, 50) + '...';

        const ayurTd = document.createElement('td');
        ayurTd.innerText = item.ayurvedic_solution.substring(0, 50) + '...';

        const medTd = document.createElement('td');
        medTd.innerText = item.medical_solution.substring(0, 50) + '...';

        const homeTd = document.createElement('td');
        homeTd.innerText = item.home_remedies.substring(0, 50) + '...';

        const actTd = document.createElement('td');
        const btn = document.createElement('button');
        btn.className = 'btn-small';
        btn.innerText = 'Delete';
        btn.onclick = () => deleteIllness(item.id);
        actTd.appendChild(btn);

        tr.appendChild(imgTd);
        tr.appendChild(nameTd);
        tr.appendChild(syncTd);
        tr.appendChild(ayurTd);
        tr.appendChild(medTd);
        tr.appendChild(homeTd);
        tr.appendChild(actTd);
        
        tbody.appendChild(tr);
    });
}

async function addIllness(e) {
    e.preventDefault();
    const errorMsg = document.getElementById('addError');
    errorMsg.innerText = '';
    
    const formData = new FormData();
    formData.append('name', document.getElementById('name').value);
    formData.append('symptoms', document.getElementById('symptoms').value);
    formData.append('ayurvedic_solution', document.getElementById('ayurvedic').value);
    formData.append('medical_solution', document.getElementById('medical').value);
    formData.append('home_remedies', document.getElementById('home').value);
    
    const fileField = document.getElementById('imageFile');
    if (fileField.files[0]) {
        formData.append('image', fileField.files[0]);
    }

    try {
        const res = await fetch('/api/illness', {
            method: 'POST',
            headers: {
                'Authorization': 'Bearer ' + token
            },
            body: formData
        });

        const data = await res.json();

        if (res.ok) {
            alert('Illness added successfully!');
            document.getElementById('addForm').reset();
            fetchIllnesses();
        } else {
            errorMsg.innerText = data.error;
        }
    } catch(err) {
        errorMsg.innerText = 'Network error or unathorized';
        localStorage.removeItem('symptoai_token');
        location.reload();
    }
}

async function deleteIllness(id) {
    if(!confirm('Are you sure you want to delete this?')) return;

    try {
        const res = await fetch('/api/illness/' + id, {
            method: 'DELETE',
            headers: {
                'Authorization': 'Bearer ' + token
            }
        });

        if (res.ok) {
            fetchIllnesses();
        } else {
            alert('Error deleting. You might need to login again.');
            localStorage.removeItem('symptoai_token');
            location.reload();
        }
    } catch (err) {
        console.error(err);
    }
}
