// === Constants ===
const MAX_CANDIDATES = 10;
const MAX_NAME_LENGTH = 50;
const MAX_VOTES_PER_CANDIDATE = 999;
const MAX_TOTAL_VOTES = 1000;
const VOTE_COOLDOWN_MS = 500;
const DELETE_PASSWORD = 'kris';

// === State ===
let candidates = [];
let nextId = 1;
let votedCandidateIds = new Set();
let hasVoted = false;
let lastVoteTime = 0;
let hasUnsavedChanges = false;

// === DOM Elements ===
const candidatesList = document.getElementById('candidatesList');
const candidateNameInput = document.getElementById('candidateName');
const nationalIdInput = document.getElementById('nationalId');
const genderInput = document.getElementById('gender');
const candidateAddressInput = document.getElementById('candidateAddress');
const candidateCityInput = document.getElementById('candidateCity');
const candidatePhoneInput = document.getElementById('candidatePhone');
const candidateEmailInput = document.getElementById('candidateEmail');
const addBtn = document.getElementById('addCandidateBtn');
const resetBtn = document.getElementById('resetBtn');
const totalCountSpan = document.getElementById('totalCount');
const toggleRegisterBtn = document.getElementById('toggleRegisterBtn');
const registerForm = document.getElementById('registerForm');
const electionTitleSpan = document.getElementById('electionTitle');

// === Selected Election ===
function loadSelectedElection() {
    try {
        const stored = localStorage.getItem('selectedElection');
        if (stored) {
            const election = JSON.parse(stored);
            if (election && election.name) {
                electionTitleSpan.textContent = election.name;
            }
        }
    } catch (e) {
        // ignore parse errors
    }
}
loadSelectedElection();

// === Helper Functions ===
function getTotalVotes() {
    return candidates.reduce((sum, c) => sum + c.votes, 0);
}

function getMaxVotes() {
    return Math.max(...candidates.map(c => c.votes), 0);
}

function calculatePercentage(votes, total) {
    if (total === 0) return 0;
    return (votes / total) * 100;
}

function formatPercentage(value) {
    return value.toFixed(1);
}

// === Render ===
function render() {
    const total = getTotalVotes();
    const max = getMaxVotes();

    totalCountSpan.textContent = total;

    if (candidates.length === 0) {
        candidatesList.innerHTML = `
            <div class="empty-state">
                <span>📭</span>
                No participants yet. Add one above!
            </div>
        `;
        return;
    }

    let html = '';
    candidates.forEach(candidate => {
        const percentage = calculatePercentage(candidate.votes, total);
        const isLeading = candidate.votes > 0 && candidate.votes === max;

        html += `
            <div class="candidate-card ${isLeading ? 'leading' : ''}" data-id="${candidate.id}">
                <div class="candidate-info">
                    <span class="candidate-name">${isLeading ? '👑 ' : ''}${escapeHtml(candidate.name)}</span>
                    <span class="candidate-votes">
                        Votes: <strong>${candidate.votes}</strong>
                        <span class="vote-percentage">(${formatPercentage(percentage)}%)</span>
                    </span>
                </div>
                ${renderDetails(candidate)}
                <div class="progress-bar-container">
                    <div class="progress-bar" style="width: ${formatPercentage(percentage)}%"></div>
                </div>
                <div class="candidate-actions">
                    <button class="btn btn-vote" onclick="vote(${candidate.id})" ${hasVoted ? 'disabled' : ''}>${hasVoted && votedCandidateIds.has(candidate.id) ? '✅ Voted' : '🗳️ Vote'}</button>
                    <button class="btn btn-delete" onclick="deleteCandidate(${candidate.id})">🗑️ Remove</button>
                </div>
            </div>
        `;
    });

    candidatesList.innerHTML = html;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function renderDetails(candidate) {
    const details = [
        candidate.nationalId ? ['🪪 National ID', candidate.nationalId] : null,
        candidate.gender ? ['⚧ Gender', candidate.gender] : null,
        candidate.address ? ['🏠 Address', candidate.address] : null,
        candidate.city ? ['🏙️ City', candidate.city] : null,
        candidate.phone ? ['📞 Phone', candidate.phone] : null,
        candidate.email ? ['✉️ Email', candidate.email] : null
    ].filter(Boolean);

    if (details.length === 0) return '';

    const rows = details.map(([label, value]) => `
        <div class="detail-row">
            <span class="detail-label">${label}</span>
            <span class="detail-value">${escapeHtml(value)}</span>
        </div>
    `).join('');

    return `<div class="candidate-details">${rows}</div>`;
}

// === Actions ===
function addCandidate() {
    const name = candidateNameInput.value.trim();
    const nationalId = nationalIdInput.value.trim();
    const gender = genderInput.value;
    const address = candidateAddressInput.value.trim();
    const city = candidateCityInput.value.trim();
    const phone = candidatePhoneInput.value.trim();
    const email = candidateEmailInput.value.trim();

    if (!name) {
        alert('Please enter a participant name.');
        candidateNameInput.focus();
        return;
    }

    if (!nationalId) {
        alert('Please enter a National ID.');
        nationalIdInput.focus();
        return;
    }

    // Check for duplicate National IDs
    if (candidates.some(c => c.nationalId && c.nationalId.toLowerCase() === nationalId.toLowerCase())) {
        alert('This National ID is already registered.');
        return;
    }

    // Check for duplicate names
    if (candidates.some(c => c.name.toLowerCase() === name.toLowerCase())) {
        alert('This participant already exists.');
        return;
    }

    if (phone && !/^[+\d][\d\s()-]{5,}$/.test(phone)) {
        alert('Please enter a valid phone number.');
        candidatePhoneInput.focus();
        return;
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        alert('Please enter a valid email address.');
        candidateEmailInput.focus();
        return;
    }

    candidates.push({
        id: nextId++,
        name: name,
        nationalId: nationalId,
        gender: gender,
        address: address,
        city: city,
        phone: phone,
        email: email,
        votes: 0
    });

    candidateNameInput.value = '';
    nationalIdInput.value = '';
    genderInput.value = '';
    candidateAddressInput.value = '';
    candidateCityInput.value = '';
    candidatePhoneInput.value = '';
    candidateEmailInput.value = '';
    candidateNameInput.focus();
    render();
}

function vote(id) {
    if (hasVoted) {
        alert('You have already voted. Each person may vote only once.');
        return;
    }

    const candidate = candidates.find(c => c.id === id);
    if (candidate) {
        candidate.votes += 1;
        hasVoted = true;
        votedCandidateIds.add(id);
        render();
    }
}

function deleteCandidate(id) {
    const enteredPassword = prompt('Enter the password to remove this participant:');
    if (enteredPassword === null) return; // User cancelled

    if (enteredPassword !== DELETE_PASSWORD) {
        alert('Incorrect password. This participant was NOT removed.');
        return;
    }

    if (!confirm('Are you sure you want to remove this participant?')) return;
    candidates = candidates.filter(c => c.id !== id);
    render();
}

function resetVotes() {
    if (candidates.length === 0) return;
    if (!confirm('Are you sure you want to reset all votes to zero?')) return;

    candidates.forEach(c => c.votes = 0);
    votedCandidateIds.clear();
    hasVoted = false;
    render();
}

// === Event Listeners ===
addBtn.addEventListener('click', addCandidate);
resetBtn.addEventListener('click', resetVotes);

toggleRegisterBtn.addEventListener('click', () => {
    const isHidden = registerForm.style.display === 'none' || registerForm.style.display === '';
    registerForm.style.display = isHidden ? 'block' : 'none';
    toggleRegisterBtn.textContent = isHidden ? '🙈 Hide Registration' : '📝 Register Participant';
});

candidateNameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        addCandidate();
    }
});

// === Initialize with some default participants ===
function init() {
    candidates = [
        { id: nextId++, name: 'Alice', nationalId: 'NID-1001', gender: 'Female', address: '12 Maple St', city: 'Springfield', phone: '555-0101', email: 'alice@example.com', votes: 5 },
        { id: nextId++, name: 'Bob', nationalId: 'NID-1002', gender: 'Male', address: '45 Oak Ave', city: 'Rivertown', phone: '555-0102', email: 'bob@example.com', votes: 3 },
        { id: nextId++, name: 'Charlie', nationalId: 'NID-1003', gender: 'Male', address: '78 Pine Rd', city: 'Lakeview', phone: '555-0103', email: 'charlie@example.com', votes: 7 },
        { id: nextId++, name: 'Diana', nationalId: 'NID-1004', gender: 'Female', address: '9 Birch Ln', city: 'Hillcrest', phone: '555-0104', email: 'diana@example.com', votes: 2 }
    ];
    render();
}

init();

