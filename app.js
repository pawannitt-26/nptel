let appData = {
    weeks: {},
    currentView: 'home',
    currentWeek: 'all',
    questions: [],
    currentIndex: 0,
    score: 0,
    answered: false
};

const mainContent = document.getElementById('main-content');

// Helper to load data - now a placeholder since we load on demand
function loadData() {
    renderHome();
}

// Render Home Screen
function renderHome() {
    appData.currentView = 'home';
    mainContent.innerHTML = `
        <div class="menu-grid">
            <div class="glass-card menu-item slide-in" onclick="renderWeekSelect('study')">
                <i class="fas fa-book-open" style="color: #38bdf8;"></i>
                <h2>Study Mode</h2>
                <p>Browse questions and memorise answers at your own pace.</p>
            </div>
            <div class="glass-card menu-item slide-in" style="animation-delay: 0.1s" onclick="renderWeekSelect('quiz')">
                <i class="fas fa-vial" style="color: #a855f7;"></i>
                <h2>Quiz Practice</h2>
                <p>Test your knowledge with timed questions and instant feedback.</p>
            </div>
        </div>
    `;
}

// Render Week Selection
function renderWeekSelect(mode) {
    const totalWeeks = 12; // Known from user requirement
    let weeksHtml = `<button class="week-btn" onclick="startMode('${mode}', 'all')">All Weeks</button>`;
    
    for (let i = 1; i <= totalWeeks; i++) {
        weeksHtml += `<button class="week-btn" onclick="startMode('${mode}', '${i}')">Week ${i}</button>`;
    }

    mainContent.innerHTML = `
        <div class="nav-bar slide-in">
            <a class="back-btn" onclick="renderHome()"><i class="fas fa-arrow-left"></i> Back</a>
            <span class="subtitle">${mode === 'study' ? 'Study' : 'Quiz'} Selection</span>
        </div>
        <div class="glass-card slide-in">
            <h2 style="margin-bottom: 1.5rem;">Select Week to ${mode === 'study' ? 'Study' : 'Practice'}</h2>
            <div class="week-selector">
                ${weeksHtml}
            </div>
            <p style="color: var(--text-secondary); margin-top: 1rem; font-size: 0.9rem;">
                Note: Ensure you have placed the JSON files in the <code>data/</code> folder.
            </p>
        </div>
    `;
}

// Start Study or Quiz with dynamic loading
async function startMode(mode, week) {
    appData.currentWeek = week;
    mainContent.innerHTML = `
        <div class="glass-card slide-in" style="text-align: center; padding: 3rem;">
            <i class="fas fa-spinner fa-spin" style="font-size: 2rem; color: var(--accent-color);"></i>
            <p style="margin-top: 1rem;">Loading content...</p>
        </div>
    `;

    try {
        if (week === 'all') {
            const fetches = [];
            for (let i = 1; i <= 12; i++) {
                fetches.push(fetch(`data/week${i}.json`).then(r => r.json()));
            }
            const results = await Promise.all(fetches);
            appData.questions = results.flatMap(r => r.questions);
        } else {
            const response = await fetch(`data/week${week}.json`);
            const data = await response.json();
            appData.questions = data.questions;
        }

        if (appData.questions.length === 0) {
            throw new Error("No questions found in this week's file.");
        }

        if (mode === 'study') {
            renderStudy();
        } else {
            appData.questions = [...appData.questions].sort(() => Math.random() - 0.5);
            appData.currentIndex = 0;
            appData.score = 0;
            renderQuiz();
        }
    } catch (error) {
        console.error('Error loading questions:', error);
        mainContent.innerHTML = `
            <div class="glass-card slide-in">
                <div class="nav-bar">
                    <a class="back-btn" onclick="renderWeekSelect('${mode}')"><i class="fas fa-arrow-left"></i> Back</a>
                </div>
                <div style="text-align: center; padding: 2rem;">
                    <i class="fas fa-exclamation-triangle" style="font-size: 2rem; color: var(--error);"></i>
                    <p style="margin-top: 1rem; color: var(--error);">Failed to load questions. ${error.message}</p>
                    <p style="font-size: 0.8rem; margin-top: 0.5rem; color: var(--text-secondary);">
                        Tip: Open this via a local server (e.g., npx serve) to avoid CORS issues.
                    </p>
                </div>
            </div>
        `;
    }
}

// Render Study Mode
function renderStudy() {
    appData.currentView = 'study';
    let studyHtml = '';
    
    appData.questions.forEach((q, idx) => {
        studyHtml += `
            <div class="glass-card study-item slide-in" style="animation-delay: ${idx * 0.05}s">
                <div class="q-badge">Question ${idx + 1}</div>
                <div class="study-question">${q.question}</div>
                <div class="study-options-list">
                    ${q.options.map(opt => `<div class="study-option">${opt}</div>`).join('')}
                </div>
                <button class="btn btn-secondary reveal-btn" onclick="toggleReveal(this)">
                    <i class="fas fa-eye"></i> Show Answer
                </button>
                <div class="answer-text">
                    <i class="fas fa-check-circle"></i> 
                    <span>${q.correct_answer}</span>
                </div>
            </div>
        `;
    });

    mainContent.innerHTML = `
        <div class="nav-bar slide-in">
            <a class="back-btn" onclick="renderWeekSelect('study')"><i class="fas fa-arrow-left"></i> Back</a>
            <span class="subtitle">Study Mode - ${appData.currentWeek === 'all' ? 'All Weeks' : 'Week ' + appData.currentWeek}</span>
        </div>
        <div class="study-list">
            ${studyHtml}
        </div>
    `;
}

function toggleReveal(btn) {
    btn.classList.toggle('active');
    const isVisible = btn.classList.contains('active');
    btn.innerHTML = isVisible ? '<i class="fas fa-eye-slash"></i> Hide Answer' : '<i class="fas fa-eye"></i> Show Answer';
}

// Render Quiz Mode
function renderQuiz() {
    appData.currentView = 'quiz';
    appData.answered = false;
    const q = appData.questions[appData.currentIndex];
    const progress = ((appData.currentIndex) / appData.questions.length) * 100;

    mainContent.innerHTML = `
        <div class="nav-bar slide-in">
            <a class="back-btn" onclick="renderWeekSelect('quiz')"><i class="fas fa-arrow-left"></i> Quit</a>
            <span class="subtitle">Quiz - ${appData.currentIndex + 1}/${appData.questions.length}</span>
        </div>
        <div class="progress-wrapper slide-in">
            <div class="progress-info">
                <span>Progress</span>
                <span>${Math.round(progress)}%</span>
            </div>
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${progress}%"></div>
            </div>
        </div>
        <div class="glass-card slide-in question-container" id="quiz-card">
            <div class="question-text">${q.question}</div>
            <div class="options-list">
                ${q.options.map((opt, i) => `
                    <div class="option" onclick="handleOptionClick(${i}, this)">
                        ${opt}
                    </div>
                `).join('')}
            </div>
            <div id="quiz-feedback" style="margin-top: 1.5rem; text-align: center; height: 3rem;"></div>
            <div style="display: flex; justify-content: flex-end; margin-top: 1rem;">
                <button id="next-btn" class="btn" style="display: none;" onclick="nextQuestion()">Next Question <i class="fas fa-arrow-right"></i></button>
            </div>
        </div>
    `;
}

function handleOptionClick(selectedIndex, el) {
    if (appData.answered) return;
    appData.answered = true;
    
    const selected = appData.questions[appData.currentIndex].options[selectedIndex];
    const correct = appData.questions[appData.currentIndex].correct_answer;
    const options = document.querySelectorAll('.option');
    const feedback = document.getElementById('quiz-feedback');
    const nextBtn = document.getElementById('next-btn');

    options.forEach(opt => {
        if (opt.innerText.trim() === correct.trim()) {
            opt.classList.add('correct');
        } else if (opt === el && selected.trim() !== correct.trim()) {
            opt.classList.add('wrong');
        }
    });

    if (selected.trim() === correct.trim()) {
        appData.score++;
        feedback.innerHTML = `<span style="color: var(--success); font-weight: 600;"><i class="fas fa-check-circle"></i> Correct! Well done.</span>`;
    } else {
        feedback.innerHTML = `<span style="color: var(--error); font-weight: 600;"><i class="fas fa-times-circle"></i> Wrong. Better luck next time!</span>`;
    }

    nextBtn.style.display = 'block';
}

function nextQuestion() {
    appData.currentIndex++;
    if (appData.currentIndex < appData.questions.length) {
        renderQuiz();
    } else {
        renderResult();
    }
}

// Render Final Score
function renderResult() {
    const percentage = Math.round((appData.score / appData.questions.length) * 100);
    let message = "Good effort!";
    if (percentage >= 80) message = "Outstanding! You're ready!";
    else if (percentage >= 50) message = "Getting there! Keep studying.";

    mainContent.innerHTML = `
        <div class="glass-card slide-in" style="text-align: center; padding: 3rem 2rem;">
            <i class="fas fa-trophy" style="font-size: 4rem; color: #fbbf24; margin-bottom: 1.5rem;"></i>
            <h2 style="font-size: 2rem; margin-bottom: 0.5rem;">Quiz Completed!</h2>
            <p class="subtitle" style="margin-bottom: 2rem;">${message}</p>
            
            <div style="font-size: 3.5rem; font-weight: 700; color: var(--accent-color); margin-bottom: 0.5rem;">
                ${appData.score} / ${appData.questions.length}
            </div>
            <p style="color: var(--text-secondary); margin-bottom: 2.5rem;">Total Score: ${percentage}%</p>
            
            <div style="display: flex; gap: 1rem; justify-content: center;">
                <button class="btn btn-secondary" onclick="renderHome()">Home</button>
                <button class="btn" onclick="startMode('quiz', '${appData.currentWeek}')">Try Again</button>
            </div>
        </div>
    `;
}

// Initialize
window.onload = loadData;
