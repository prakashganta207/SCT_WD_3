// --- DYNAMIC DATA TRACKING VARIABLES ---
let activeGameBoardState = ["", "", "", "", "", "", "", "", ""];
let activePlayerCharacter = "X";
let gameSessionActive = true;
let gameModeSetting = "PvP"; // Fallback modes options toggle: 'PvP' or 'PvC'

// Establish Win Index Combinations Array
const winningCombinationsMatrix = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Horizontals
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Verticals
    [0, 4, 8], [2, 4, 6]             // Diagonals
];

// Map UI DOM Target Elements
const cellsList = document.querySelectorAll('.cell');
const statusMessage = document.getElementById('statusMessage');
const restartBtn = document.getElementById('restartBtn');
const pvpModeBtn = document.getElementById('pvpModeBtn');
const pvcModeBtn = document.getElementById('pvcModeBtn');

// --- STEP 1: COMPONENT SELECTION LOGIC ---
pvpModeBtn.addEventListener('click', () => changeGameModeConfig("PvP"));
pvcModeBtn.addEventListener('click', () => changeGameModeConfig("PvC"));

function changeGameModeConfig(selectedMode) {
    gameModeSetting = selectedMode;
    if (selectedMode === "PvP") {
        pvpModeBtn.classList.add('active');
        pvcModeBtn.classList.remove('active');
    } else {
        pvcModeBtn.classList.add('active');
        pvpModeBtn.classList.remove('active');
    }
    resetGridArenaEngine();
}

// --- STEP 2: MOVEMENT EVALUATION LOGIC HANDLERS ---
cellsList.forEach(cellNode => {
    cellNode.addEventListener('click', function() {
        const clickedCellIdx = parseInt(this.getAttribute('data-index'));

        // Prevent manipulation if space is occupied or game is flagged inactive
        if (activeGameBoardState[clickedCellIdx] !== "" || !gameSessionActive) return;

        commitPlayerMovementStep(this, clickedCellIdx);
        evaluateGridWinStateConditions();

        // Trigger smart Computer decision loop if mode matches and match is still hot
        if (gameModeSetting === "PvC" && gameSessionActive && activePlayerCharacter === "O") {
            // Momentarily stall computer move execution to make it feel natural/human-paced
            setTimeout(executeSmartComputerAILogic, 400);
        }
    });
});

function commitPlayerMovementStep(cellElement, indexCoordinate) {
    activeGameBoardState[indexCoordinate] = activePlayerCharacter;
    cellElement.textContent = activePlayerCharacter;
    cellElement.classList.add('occupied', activePlayerCharacter === "X" ? 'x-mark' : 'o-mark');
}

function alternatePlayerTurnTracker() {
    activePlayerCharacter = (activePlayerCharacter === "X") ? "O" : "X";
    statusMessage.textContent = `Player ${activePlayerCharacter}'s Turn`;
}

// --- STEP 3: MATRIX WIN-CHECKER LOOP ENGINE ---
function evaluateGridWinStateConditions() {
    let roundWon = false;

    for (let i = 0; i < winningCombinationsMatrix.length; i++) {
        const winComboRule = winningCombinationsMatrix[i];
        let valA = activeGameBoardState[winComboRule[0]];
        let valB = activeGameBoardState[winComboRule[1]];
        let valC = activeGameBoardState[winComboRule[2]];

        if (valA === "" || valB === "" || valC === "") continue;

        if (valA === valB && valB === valC) {
            roundWon = true;
            break;
        }
    }

    if (roundWon) {
        statusMessage.textContent = `Victory! Player ${activePlayerCharacter} Wins.`;
        statusMessage.style.borderColor = "#22c55e"; // Turn border green on victory
        statusMessage.style.backgroundColor = "#f0fdf4";
        statusMessage.style.color = "#166534";
        gameSessionActive = false;
        return;
    }

    // Check for stalemate draw instances
    let roundDraw = !activeGameBoardState.includes("");
    if (roundDraw) {
        statusMessage.textContent = "Match Settled in a Draw.";
        statusMessage.style.borderColor = "#cbd5e1";
        statusMessage.style.backgroundColor = "#f8fafc";
        statusMessage.style.color = "#475569";
        gameSessionActive = false;
        return;
    }

    alternatePlayerTurnTracker();
}

// --- STEP 4: UPGRADED SMART COMPUTER COMPETITION ENGINE ---
function executeSmartComputerAILogic() {
    if (!gameSessionActive) return;

    // Helper function to find an open cell in a winning combination if the other two match a target mark
    function findKeyCell(mark) {
        for (let combo of winningCombinationsMatrix) {
            let values = [activeGameBoardState[combo[0]], activeGameBoardState[combo[1]], activeGameBoardState[combo[2]]];
            
            // Count how many spots are taken by the targeted mark and how many are empty
            let markCount = values.filter(v => v === mark).length;
            let emptyCount = values.filter(v => v === "").length;

            if (markCount === 2 && emptyCount === 1) {
                // Find the index of the single empty slot in this specific combination row
                let emptyIndexInCombo = values.indexOf("");
                return combo[emptyIndexInCombo];
            }
        }
        return null;
    }

    let targetMoveIndex = null;

    // TIER 1: OFFENSE — Can the computer win right now?
    targetMoveIndex = findKeyCell("O");

    // TIER 2: DEFENSE — Is the human player about to win? Block them!
    if (targetMoveIndex === null) {
        targetMoveIndex = findKeyCell("X");
    }

    // TIER 3: STRATEGY — Claim the center square if it's completely empty
    if (targetMoveIndex === null && activeGameBoardState[4] === "") {
        targetMoveIndex = 4;
    }

    // TIER 4: FALLBACK — Grab any random remaining corner/edge space left
    if (targetMoveIndex === null) {
        let emptySpaces = [];
        activeGameBoardState.forEach((val, idx) => {
            if (val === "") emptySpaces.push(idx);
        });
        if (emptySpaces.length > 0) {
            targetMoveIndex = emptySpaces[Math.floor(Math.random() * emptySpaces.length)];
        }
    }

    // Execute the final chosen best tactical move calculation
    if (targetMoveIndex !== null) {
        const targetCellNode = document.querySelector(`[data-index="${targetMoveIndex}"]`);
        commitPlayerMovementStep(targetCellNode, targetMoveIndex);
        evaluateGridWinStateConditions();
    }
}

// --- STEP 5: CLEAN SLATE SYSTEM RESTART ---
restartBtn.addEventListener('click', resetGridArenaEngine);

function resetGridArenaEngine() {
    activeGameBoardState = ["", "", "", "", "", "", "", "", ""];
    activePlayerCharacter = "X";
    gameSessionActive = true;
    
    statusMessage.textContent = "Player X's Turn";
    statusMessage.style.borderColor = "#bfdbfe";
    statusMessage.style.backgroundColor = "#eff6ff";
    statusMessage.style.color = "#334155";

    cellsList.forEach(c => {
        c.textContent = "";
        c.className = "cell"; 
    });
}