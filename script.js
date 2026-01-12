// 1. EXTENDED MEDICAL DATA
const medicalHelp = {
    "Fever": { med: "Paracetamol (Dolo 650)", dosage: "1 tab after food", tip: "Apply cold compress on forehead. Stay hydrated." },
    "Cough": { med: "Ascoril-D or Ginger Honey", dosage: "5ml syrup 3x daily", tip: "Gargle with warm salt water." },
    "Skin Rash": { med: "Calamine Lotion / Cetirizine", dosage: "Apply 2x daily", tip: "Avoid using scented soaps on the area." },
    "Snake Bite": { med: "Antivenom (HOSPITAL ONLY)", dosage: "IMMEDIATE", tip: "Do NOT tie too tight. Keep bitten limb below heart level. GO TO HOSPITAL." },
    "Diarrhea": { med: "ORS (Electral) + Zinc", dosage: "Sip ORS every 10 mins", tip: "Avoid dairy and spicy food for 24 hours." },
    "Eye Infection": { med: "Ciprofloxacin Drops", dosage: "1 drop in each eye 4x daily", tip: "Do not rub eyes. Use clean water to wash." }
};

const library = [
    { title: "Maths: Geometry", icon: "📐", content: { "English": "Triangle Area = 1/2 * Base * Height", "Bengali": "ত্রিভুজের ক্ষেত্রফল = ১/২ × ভূমি × উচ্চতা", "Assamese": "ত্ৰিভুজৰ কালি = ১/২ × ভূমি × উন্নতি", "Hindi": "त्रिभुज का क्षेत्रफल = 1/2 × आधार × ऊँचाई" } },
    { title: "Tea Farming", icon: "🍃", content: { "English": "Prune tea bushes in Winter to ensure better growth.", "Assamese": "খৰালি কালত চাহ গছবোৰ কলম কৰক।", "Bengali": "শীতকালে চায়ের ঝোপ ছাঁটাই করুন।" } },
    { title: "Civics: Rights", icon: "⚖️", content: { "English": "Every child has a right to free education.", "Hindi": "हर बच्चे को मुफ्त शिक्षा का अधिकार है।", "Assamese": "প্ৰতিটো শিশুৰে শিক্ষাৰ অধিকাৰ আছে।" } }
];

let isVolunteer = false;
let userCoords = { lat: 26.1444, lng: 91.7362 }; // Default to Guwahati
let currentLesson = null;
let doubts = [{ id: 1, text: "What is the best time to sow Jute?", status: "Pending", ans: "" }];

document.addEventListener('DOMContentLoaded', () => {
    loadGPS();
    renderSymptoms();
    renderLibrary();
    renderDoubtWall();
});

// --- FIX 1: GOOGLE MAPS LOGIC ---
function loadGPS() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(p => {
            userCoords.lat = p.coords.latitude;
            userCoords.lng = p.coords.longitude;
            document.getElementById('gps-indicator').innerText = `📍 Active: ${userCoords.lat.toFixed(2)}, ${userCoords.lng.toFixed(2)}`;
            renderClinics();
        }, (err) => {
            console.log("GPS Denied");
            document.getElementById('gps-indicator').innerText = "📍 GPS Disabled";
        });
    }
}

function openGmaps() {
    // Correct URL format for Google Maps search
    const url = `https://www.google.com/maps/search/hospital+near+${userCoords.lat},${userCoords.lng}`;
    window.open(url, '_blank');
}

function renderClinics() {
    document.getElementById('clinic-container').innerHTML = `
        <div class="d-flex align-items-center p-2 border-bottom">
            <div class="me-3">🏥</div>
            <div><div class="fw-bold small">Nearest Verified Center</div><div class="text-muted extra-small">Based on your GPS</div></div>
        </div>
    `;
}

// --- FIX 2: LEARNING CENTER MODAL & LANGUAGE ---
function renderLibrary() {
    const grid = document.getElementById('edu-grid');
    grid.innerHTML = library.map((item, i) => `
        <div class="col-6">
            <div class="p-3 border rounded text-center clickable shadow-sm" onclick="openLesson(${i})">
                <div class="h4">${item.icon}</div>
                <div class="small fw-bold">${item.title}</div>
            </div>
        </div>
    `).join('');
}

function openLesson(idx) {
    currentLesson = library[idx];
    document.getElementById('lTitle').innerText = currentLesson.title;
    
    // Fill the language dropdown
    const select = document.getElementById('langSelect');
    select.innerHTML = Object.keys(currentLesson.content).map(lang => 
        `<option value="${lang}">${lang}</option>`
    ).join('');
    
    // Set default view
    changeLessonLang();
    
    // Show the modal
    const myModal = new bootstrap.Modal(document.getElementById('lessonModal'));
    myModal.show();
}

function changeLessonLang() {
    const lang = document.getElementById('langSelect').value;
    const body = document.getElementById('lBody');
    body.innerHTML = `<h5 class="animate-slide">${currentLesson.content[lang]}</h5>`;
}

// --- VOLUNTEER & DOUBT LOGIC ---
function toggleVolunteerMode() {
    isVolunteer = !isVolunteer;
    document.body.classList.toggle('volunteer-mode');
    document.getElementById('roleBtn').innerText = isVolunteer ? "Logout" : "Volunteer Login";
    document.getElementById('ask-section').classList.toggle('d-none');
    renderDoubtWall();
}

function renderDoubtWall() {
    const wall = document.getElementById('wall-items');
    wall.innerHTML = doubts.map(d => `
        <div class="doubt-card shadow-sm animate-slide">
            <div class="d-flex justify-content-between mb-2">
                <span class="badge ${d.status === 'Pending' ? 'bg-warning text-dark' : 'bg-success'}">${d.status}</span>
            </div>
            <p class="fw-bold mb-1">${d.text}</p>
            ${d.ans ? `<div class="bg-light p-2 rounded small mt-2 border-start border-success border-3"><strong>Mentor Answer:</strong> ${d.ans}</div>` : ''}
            ${isVolunteer && d.status === 'Pending' ? `
                <div class="mt-3">
                    <input type="text" id="ans-${d.id}" class="form-control form-control-sm mb-2" placeholder="Type your expert answer...">
                    <button onclick="resolveDoubt(${d.id})" class="btn btn-primary btn-sm rounded-pill">Submit Answer</button>
                </div>
            ` : ''}
        </div>
    `).join('');
}

function resolveDoubt(id) {
    const ansInput = document.getElementById(`ans-${id}`);
    if (!ansInput.value) return alert("Please type an answer first!");
    const d = doubts.find(x => x.id === id);
    d.status = "Resolved";
    d.ans = ansInput.value;
    renderDoubtWall();
}

function addDoubt() {
    const txt = document.getElementById('newDoubt').value;
    if (!txt) return;
    doubts.unshift({ id: Date.now(), text: txt, status: "Pending", ans: "" });
    document.getElementById('newDoubt').value = "";
    renderDoubtWall();
}

// --- SYMPTOMS LOGIC ---
function renderSymptoms() {
    const list = document.getElementById('symptom-list');
    list.innerHTML = Object.keys(medicalHelp).map(s => `
        <button class="btn btn-outline-secondary btn-sm rounded-pill px-3" onclick="showMed('${s}')">${s}</button>
    `).join('');
}

function showMed(s) {
    const box = document.getElementById('med-result');
    const data = medicalHelp[s];
    box.classList.remove('d-none');
    box.innerHTML = `
        <h5 class="text-primary">${s} Assistance</h5>
        <p class="mb-1"><strong>First-Aid:</strong> ${data.med}</p>
        <p class="small mb-1"><strong>Dose:</strong> ${data.dosage}</p>
        <p class="small text-muted fst-italic">" ${data.tip} "</p>
    `;
}

function sendSOS() {
    alert("CRITICAL SOS: Sending coordinates (" + userCoords.lat + ", " + userCoords.lng + ") to District Emergency Cell.");
}