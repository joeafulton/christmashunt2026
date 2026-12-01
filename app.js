let currentTeam = localStorage.getItem('hunt_team') || null;
let currentStep = parseInt(localStorage.getItem('hunt_step') || '0', 10);
let startTime = parseInt(localStorage.getItem('hunt_start_time') || '0', 10);
let completedTime = parseInt(localStorage.getItem('hunt_completed_time') || '0', 10);

let leaderboardOpen = false;
let remoteStandings = {};

window.onload = function() {
    handleIncomingTagParam();
    if (currentTeam) {
        syncTeamProgress();
        renderGameState();
    }
    refreshLeaderboard();
};

function getTotalSteps(teamKey) {
    return TEAMS[teamKey].route.length + 1; // 5 clues + 1 finale collar
}

function getLocalTeamSnapshot(teamKey) {
    const total = getTotalSteps(teamKey);
    const isThisTeam = currentTeam === teamKey;
    const step = isThisTeam ? currentStep : 0;
    const started = isThisTeam ? startTime : 0;
    const finished = isThisTeam ? completedTime : 0;

    return {
        team: teamKey,
        step: step,
        totalSteps: total,
        completed: step >= total,
        startedAt: started,
        completedAt: finished,
        updatedAt: Date.now()
    };
}

async function syncTeamProgress() {
    if (!currentTeam || !TEAMS[currentTeam]) return;

    const snapshot = getLocalTeamSnapshot(currentTeam);
    remoteStandings[currentTeam] = snapshot;

    const dbUrl = (LEADERBOARD_CONFIG && LEADERBOARD_CONFIG.databaseURL || '').trim().replace(/\/+$/, '');
    if (!dbUrl) return;

    try {
        await fetch(`${dbUrl}/hunt2026/teams/${currentTeam}.json`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(snapshot)
        });
    } catch (err) {
        // Keep local progression working smoothly if offline
    }
}

async function refreshLeaderboard() {
    const dbUrl = (LEADERBOARD_CONFIG && LEADERBOARD_CONFIG.databaseURL || '').trim().replace(/\/+$/, '');
    const pill = document.getElementById('sync-status');

    if (dbUrl) {
        try {
            const res = await fetch(`${dbUrl}/hunt2026/teams.json`);
            if (res.ok) {
                const data = await res.json();
                if (data && typeof data === 'object') {
                    remoteStandings = { ...data, ...remoteStandings };
                }
                if (pill) {
                    pill.innerText = "Live Sync";
                    pill.classList.add('live');
                }
            }
        } catch (err) {
            if (pill) {
                pill.innerText = "Local Fallback";
                pill.classList.remove('live');
            }
        }
    } else if (pill) {
        pill.innerText = "Local Mode";
        pill.classList.remove('live');
    }

    if (leaderboardOpen) {
        renderLeaderboard();
    }
}

function handleIncomingTagParam() {
    const urlParams = new URLSearchParams(window.location.search);
    const scannedTag = urlParams.get('tag');

    if (!scannedTag) return;

    window.history.replaceState({}, document.title, window.location.pathname);

    const normalizedTag = scannedTag.trim().toUpperCase();

    if (!currentTeam || !TEAMS[currentTeam]) {
        showAlert("Select your team first, then tap the NFC tag again!");
        return;
    }

    const teamData = TEAMS[currentTeam];

    if (currentStep > teamData.route.length) {
        return;
    }

    if (currentStep < teamData.route.length) {
        const expectedLocationId = String(teamData.route[currentStep]);
        if (normalizedTag === expectedLocationId) {
            advanceStep();
        } else {
            showAlert("⚠️ Not the right tag for your current clue! Check your clue and keep looking.");
        }
    } else if (currentStep === teamData.route.length) {
        if (normalizedTag === teamData.finaleTagId.toUpperCase()) {
            advanceStep();
        } else {
            showAlert(`⚠️ That's not ${teamData.dogName}'s collar tag! Keep looking.`);
        }
    }
}

function selectTeam(teamKey) {
    currentTeam = teamKey;
    currentStep = 0;
    startTime = Date.now();
    completedTime = 0;

    localStorage.setItem('hunt_team', teamKey);
    localStorage.setItem('hunt_step', 0);
    localStorage.setItem('hunt_start_time', startTime);
    localStorage.removeItem('hunt_completed_time');

    leaderboardOpen = false;
    hideAlert();
    syncTeamProgress();
    renderGameState();
}

function advanceStep() {
    currentStep++;
    localStorage.setItem('hunt_step', currentStep);

    const total = getTotalSteps(currentTeam);
    if (currentStep >= total && !completedTime) {
        completedTime = Date.now();
        localStorage.setItem('hunt_completed_time', completedTime);
    }

    hideAlert();
    syncTeamProgress();
    renderGameState();
}

function formatDuration(ms) {
    if (!ms || ms < 0) return "";
    const totalSeconds = Math.floor(ms / 1000);
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    if (mins === 0) return `${secs}s`;
    return `${mins}m ${secs}s`;
}

function renderGameState() {
    if (leaderboardOpen) {
        renderLeaderboard();
        return;
    }

    document.getElementById('leaderboard-panel').classList.add('hidden');
    document.getElementById('step-team').classList.add('hidden');
    document.getElementById('header-bar').classList.remove('hidden');
    document.getElementById('header-badge').innerText = `TEAM ${currentTeam}`;

    const teamData = TEAMS[currentTeam];
    const totalSteps = getTotalSteps(currentTeam);

    document.getElementById('fallback-section').classList.add('hidden');
    document.getElementById('toggle-fallback-btn').classList.remove('hidden');
    document.getElementById('error-msg').style.display = 'none';
    document.getElementById('code-input').value = '';

    if (currentStep >= totalSteps) {
        document.getElementById('step-game').classList.add('hidden');
        document.getElementById('step-complete').classList.remove('hidden');
        document.getElementById('progress-indicator').innerText = "Done!";
        document.getElementById('victory-msg').innerText = `You completed all ${teamData.route.length} clues and scanned ${teamData.dogName}'s collar tag!`;

        const elapsed = startTime && completedTime ? formatDuration(completedTime - startTime) : "";
        document.getElementById('completion-time-text').innerText = elapsed
            ? `Hunt Status: COMPLETED (${elapsed})`
            : "Hunt Status: COMPLETED";
        return;
    }

    document.getElementById('step-complete').classList.add('hidden');
    document.getElementById('step-game').classList.remove('hidden');
    document.getElementById('progress-indicator').innerText = `Step ${currentStep + 1} of ${totalSteps}`;

    if (currentStep < teamData.route.length) {
        const locationId = teamData.route[currentStep];
        const loc = LOCATIONS[locationId];

        document.getElementById('step-title').innerText = `Clue ${currentStep + 1} of ${teamData.route.length}`;
        document.getElementById('step-description').innerHTML = loc.desc;
        document.getElementById('reveal-section').classList.add('hidden');
        document.getElementById('nfc-instructions').innerHTML = `📱 <strong>Next Step:</strong> Find the NFC tag for this spot, tap the <strong>top edge of your iPhone</strong> against it, and tap the Safari banner.`;
    } else {
        document.getElementById('step-title').innerText = `Finale: Find ${teamData.dogName}!`;
        document.getElementById('step-description').innerHTML = `All ${teamData.route.length} clues complete! Your final target is <strong>${teamData.dogName}</strong>. Locate the pup and tap your iPhone to their 3D-printed collar tag to win!`;
        document.getElementById('reveal-section').classList.remove('hidden');
        document.getElementById('dog-img').src = teamData.dogImg;
        document.getElementById('nfc-instructions').innerHTML = `🐕 <strong>Final Scan:</strong> Tap the top edge of your iPhone to <strong>${teamData.dogName}'s collar tag</strong> and open the Safari link.`;
    }
}

function toggleLeaderboard() {
    leaderboardOpen = !leaderboardOpen;
    if (leaderboardOpen) {
        renderLeaderboard();
        refreshLeaderboard();
    } else {
        closeLeaderboard();
    }
}

function closeLeaderboard() {
    leaderboardOpen = false;
    document.getElementById('leaderboard-panel').classList.add('hidden');
    if (currentTeam) {
        renderGameState();
    } else {
        document.getElementById('step-team').classList.remove('hidden');
    }
}

function renderLeaderboard() {
    document.getElementById('step-team').classList.add('hidden');
    document.getElementById('step-game').classList.add('hidden');
    document.getElementById('step-complete').classList.add('hidden');
    document.getElementById('leaderboard-panel').classList.remove('hidden');

    if (currentTeam) {
        document.getElementById('header-bar').classList.remove('hidden');
        document.getElementById('header-badge').innerText = `TEAM ${currentTeam}`;
    }

    const rows = Object.keys(TEAMS).map((teamKey) => {
        const teamCfg = TEAMS[teamKey];
        const total = getTotalSteps(teamKey);
        const remote = remoteStandings[teamKey];
        const isCurrent = currentTeam === teamKey;

        let step = 0;
        let startedAt = 0;
        let finishedAt = 0;

        if (isCurrent) {
            step = currentStep;
            startedAt = startTime;
            finishedAt = completedTime;
        } else if (remote) {
            step = Number(remote.step || 0);
            startedAt = Number(remote.startedAt || 0);
            finishedAt = Number(remote.completedAt || 0);
        }

        const clampedStep = Math.min(step, total);
        const pct = Math.round((clampedStep / total) * 100);
        const completed = clampedStep >= total;
        const elapsedStr = startedAt && finishedAt ? formatDuration(finishedAt - startedAt) : "";

        let stageLabel = "Not started";
        if (completed) {
            stageLabel = elapsedStr ? `Finished (${elapsedStr})` : "Finished!";
        } else if (step > 0 || isCurrent) {
            if (clampedStep < teamCfg.route.length) {
                stageLabel = `On Clue ${clampedStep + 1} of ${teamCfg.route.length}`;
            } else {
                stageLabel = `Finale: Finding ${teamCfg.dogName}`;
            }
        }

        return {
            teamKey,
            name: teamCfg.name,
            dogName: teamCfg.dogName,
            step: clampedStep,
            total,
            pct,
            completed,
            finishedAt,
            stageLabel
        };
    });

    // Rank finished teams by fastest completion time, then highest step count
    rows.sort((a, b) => {
        if (a.completed && b.completed) {
            if (a.finishedAt && b.finishedAt) return a.finishedAt - b.finishedAt;
            return 0;
        }
        if (a.completed) return -1;
        if (b.completed) return 1;
        return b.step - a.step;
    });

    const listEl = document.getElementById('leaderboard-list');
    listEl.innerHTML = rows.map((row, idx) => {
        const rankPrefix = row.completed ? `#${idx + 1} ` : "";
        return `
            <div class="lb-card ${row.completed ? 'finished' : ''}">
                <div class="lb-top">
                    <span class="lb-team-name">${rankPrefix}${row.name} <span style="color: var(--muted); font-weight: 500;">(${row.dogName})</span></span>
                    <span class="lb-status">${row.pct}%</span>
                </div>
                <div class="lb-meta">${row.stageLabel} • ${row.step}/${row.total} steps</div>
                <div class="progress-track">
                    <div class="progress-fill" style="width: ${row.pct}%;"></div>
                </div>
            </div>
        `;
    }).join('');
}

function toggleFallback() {
    document.getElementById('fallback-section').classList.remove('hidden');
    document.getElementById('toggle-fallback-btn').classList.add('hidden');
}

function submitBackupCode() {
    const inputVal = document.getElementById('code-input').value.trim().toUpperCase();
    const teamData = TEAMS[currentTeam];

    let expectedCode = "";
    if (currentStep < teamData.route.length) {
        const locationId = teamData.route[currentStep];
        expectedCode = LOCATIONS[locationId].backupCode.toUpperCase();
    } else {
        expectedCode = teamData.finaleBackupCode.toUpperCase();
    }

    if (inputVal === expectedCode) {
        advanceStep();
    } else {
        document.getElementById('error-msg').style.display = 'block';
    }
}

function showAlert(msg) {
    const alertBox = document.getElementById('scan-alert');
    alertBox.innerText = msg;
    alertBox.style.display = 'block';
}

function hideAlert() {
    document.getElementById('scan-alert').style.display = 'none';
}

function resetHunt() {
    if (confirm("Reset your team's progress back to the start?")) {
        localStorage.removeItem('hunt_team');
        localStorage.removeItem('hunt_step');
        localStorage.removeItem('hunt_start_time');
        localStorage.removeItem('hunt_completed_time');
        location.reload();
    }
}