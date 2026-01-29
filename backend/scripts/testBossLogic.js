
// Simple standalone test for BossFightSession logic
import bossFightSession from '../src/services/BossFightSession.js';

console.log('--- Testing Boss Fight Logic ---');

// Mock Data
const mockCards = [
    { id: '1', front: 'Q1', back: 'A1', base_difficulty: 1, damage_value: 20 },
    { id: '2', front: 'Q2', back: 'A2', base_difficulty: 4, damage_value: 80 }, // Max difficulty from seed
    { id: '3', front: 'Q3', back: 'A3', base_difficulty: 20, damage_value: 400 } // Theoretical high difficulty
];

const userId = 'test-user';

function testDifficulty(cardIndex, difficultyName) {
    console.log(`\nTesting Difficulty: ${difficultyName} (Base Difficulty: ${mockCards[cardIndex].base_difficulty})`);

    // Start Normal Session (100 HP)
    const sessionData = bossFightSession.startSession(userId, mockCards, {
        difficulty: 'normal',
        playerHP: 100,
        bossHP: 500
    });

    console.log(`Start HP: ${sessionData.playerHP}`);

    // Wrong Answer
    try {
        const result = bossFightSession.processAnswer(sessionData.sessionId, mockCards[0].id, false); // Always answering first card in this test for simplicity? No, need to match index.

        // Wait, processAnswer expects the card at currentCardIndex.
        // So to test specific cards, I need to arrange them.
    } catch (e) {
        console.error(e);
    }
}

// Better Test: Run a session where we fail every question
console.log('\n--- Simulation: Failing Every Question (Normal Mode) ---');
const cards = [
    { id: 'c1', base_difficulty: 1 },
    { id: 'c2', base_difficulty: 2 },
    { id: 'c3', base_difficulty: 3 },
    { id: 'c4', base_difficulty: 4 },
];

console.log('Imported bossFightSession:', bossFightSession);

console.log('Cards defined:', cards);

let session;
try {
    session = bossFightSession.startSession(userId, cards, { playerHP: 100 });
    console.log('Session started:', session);
} catch (e) {
    console.error('Error starting session:', e);
    process.exit(1);
}

if (!cards || cards.length === 0) {
    console.error('Cards array is empty or undefined!');
    process.exit(1);
}

const firstCard = cards[0];
console.log('First card:', firstCard);

let currentResult = { status: 'ongoing', nextCard: firstCard };
console.log('Initial result object created');
let idx = 0;

while (currentResult.status === 'ongoing' && idx < cards.length) {
    const card = cards[idx];
    // But processAnswer needs ID.

    console.log(`\nRound ${idx + 1}: Answering WRONG for difficulty ${card.difficulty}`);
    const damageExpected = Math.floor(card.difficulty * 5);
    console.log(`Expected Damage: ${damageExpected}`);

    currentResult = bossFightSession.processAnswer(session.sessionId, card.id, false);

    if (currentResult.status === 'ongoing') {
        console.log(`Result: HP is now ${currentResult.playerHP}`);
        idx++;
    } else {
        console.log(`Result: GAME OVER (${currentResult.status}). Final HP: ${currentResult.playerHP}`);
        break;
    }
}
