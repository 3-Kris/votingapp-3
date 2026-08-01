// === State ===
const MAX_DEBATERS = 8;
let debaters = [];
let nextId = 1;

// === DOM Elements ===
const debatersList = document.getElementById('debatersList');
const debaterNameInput = document.getElementById('debaterName');
const debaterTeamInput = document.getElementById('debaterTeam');
const addBtn = document.getElementById('addDebaterBtn');
const resetBtn = document.getElementById('resetBtn');
const totalScoreSpan = document.getElementById('totalScore');
const debaterCountSpan = document.getElementById('debaterCount');

// === Helpers ===
function getTotalScore() {
    return debaters.reduce((sum, debater) => sum + debater.score, 0);
}

function getTopScore() {
    return Math.max(...debaters.map(debater => debater.score), 0);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// === Render ===
function render() {
    const total = getTotalScore();
    const topScore = getTopScore();

    totalScoreSpan.textContent = total;
    debaterCountSpan.textContent = debaters.length;

    if (debaters.length === 0) {
        debatersList.innerHTML = `
            <div class="empty-state">
                <span>🗣️</span>
                No debaters yet. Add one above to start judging.
            </div>
        `;
        return;
    }

    const html = debaters.map(debater => {
        const isLeading = debater.score > 0 && debater.score === topScore;

        return `
            <div class="debater-card ${isLeading ? 'winner' : ''}" data-id="${debater.id}">
                <div class="debater-info">
                    <div>
                        <div class="debater-name">${isLeading ? '👑 ' : ''}${escapeHtml(debater.name)}</div>
                        <div class="debater-team">${escapeHtml(debater.team || 'Independent')}</div>
                    </div>
                    <div class="debater-score">${debater.score}</div>
                </div>
                <div class="score-controls">
                    <button class="btn btn-score" onclick="awardPoint(${debater.id}, 1)">+1 Point</button>
                    <button class="btn btn-score btn-score-secondary" onclick="awardPoint(${debater.id}, -1)">-1 Point</button>
                    <button class="btn btn-delete" onclick="removeDebater(${debater.id})">Remove</button>
                </div>
            </div>
        `;
    }).join('');

    debatersList.innerHTML = html;
}

// === Actions ===
function addDebater() {
    const name = debaterNameInput.value.trim();
    const team = debaterTeamInput.value.trim();

    if (!name) {
        alert('Please enter a debater name.');
        return;
    }

    if (debaters.length >= MAX_DEBATERS) {
        alert(`You can add up to ${MAX_DEBATERS} debaters.`);
        return;
    }

    if (debaters.some(debater => debater.name.toLowerCase() === name.toLowerCase())) {
        alert('This debater is already on the list.');
        return;
    }

    debaters.push({
        id: nextId++,
        name,
        team,
        score: 0
    });

    debaterNameInput.value = '';
    debaterTeamInput.value = '';
    debaterNameInput.focus();
    render();
}

function awardPoint(id, delta) {
    const debater = debaters.find(item => item.id === id);
    if (!debater) return;

    debater.score = Math.max(0, debater.score + delta);
    render();
}

function removeDebater(id) {
    if (!confirm('Remove this debater from the panel?')) return;

    debaters = debaters.filter(debater => debater.id !== id);
    render();
}

function resetScores() {
    if (debaters.length === 0) return;
    if (!confirm('Reset all debate scores to zero?')) return;

    debaters.forEach(debater => debater.score = 0);
    render();
}

// === Event Listeners ===
addBtn.addEventListener('click', addDebater);
resetBtn.addEventListener('click', resetScores);

debaterNameInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
        addDebater();
    }
});

debaterTeamInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
        addDebater();
    }
});

// === Initialize ===
function init() {
    debaters = [
        { id: nextId++, name: 'Maya', team: 'Affirmative', score: 8 },
        { id: nextId++, name: 'Jordan', team: 'Negative', score: 7 },
        { id: nextId++, name: 'Ava', team: 'Cross-Exam', score: 6 }
    ];
    render();
}

init();

