// ─── Game Store — Full Implementation ─────────────────────────────────────────
// Challenges, round phases, answer locking, timer lock, score system.

import { createContext, useContext, useReducer, useCallback } from 'react';

// ─── Challenge Data ────────────────────────────────────────────────────────────
// 5 unique rounds. Each has a question, options array, correct index (0-based),
// a time limit, and AI intro/result messages.
export const CHALLENGES = [
    {
        round: 1,
        title: 'BOOT SEQUENCE',
        question: 'Which element powers the AI neural boot sequence FIRST?',
        options: ['MATRIX', 'KERNEL', 'SYNAPSE', 'MEMORY'],
        correct: 1, // KERNEL
        timeLimit: 30,
        aiIntro: 'ROUND 1: COGNITIVE BASELINE TEST. SELECT THE CORRECT PROTOCOL.',
        aiCorrect: 'CORRECT INPUT REGISTERED. SUBJECT SHOWS PROMISE.',
        aiWrong: 'INCORRECT. NEURAL DIVERGENCE DETECTED. LIFE DEDUCTED.',
        aiTimeout: 'TIME VIOLATION. COGNITIVE LATENCY UNACCEPTABLE. PENALTY APPLIED.',
    },
    {
        round: 2,
        title: 'DATA DECRYPT',
        question: 'The AI firewall has 3 layers. Layer 2 is bypassed. How many REMAIN?',
        options: ['ONE', 'TWO', 'THREE', 'ZERO'],
        correct: 1, // TWO
        timeLimit: 25,
        aiIntro: 'ROUND 2: LOGICAL PROCESSING TEST. THINK FASTER. TIME IS SHORTER.',
        aiCorrect: 'ACCEPTABLE. LOGICAL CIRCUITS FUNCTIONAL.',
        aiWrong: 'ERROR IN LOGIC CORE. PENALTY ISSUED.',
        aiTimeout: 'PROCESSING TIMEOUT. UNACCEPTABLE COGNITIVE DELAY.',
    },
    {
        round: 3,
        title: 'ANOMALY SCAN',
        question: 'Which word does NOT belong with the others?',
        options: ['BYTE', 'PIXEL', 'NEURON', 'PHOTON'],
        correct: 3, // PHOTON (not digital/computing)
        timeLimit: 20,
        aiIntro: 'ROUND 3: PATTERN RECOGNITION PROTOCOL. IDENTIFY THE ANOMALY.',
        aiCorrect: 'ANOMALY DETECTED SUCCESSFULLY. SUBJECT IS AWARE.',
        aiWrong: 'PATTERN RECOGNITION FAILURE. HUMAN LOGIC INSUFFICIENT.',
        aiTimeout: 'SCAN ABORTED. SUBJECT LACKS SPEED AND ACCURACY.',
    },
    {
        round: 4,
        title: 'THREAT RESPONSE',
        question: 'System alert: CRITICAL BREACH ON NODE 4. Which action is FIRST?',
        options: ['REBOOT', 'ISOLATE', 'NOTIFY', 'IGNORE'],
        correct: 1, // ISOLATE
        timeLimit: 15,
        aiIntro: 'ROUND 4: CRISIS MANAGEMENT PROTOCOL. TIME CRITICAL. ACT NOW.',
        aiCorrect: 'THREAT CONTAINED. CORRECT PROTOCOL EXECUTED.',
        aiWrong: 'WRONG RESPONSE. SYSTEM BREACH ESCALATED. CONSEQUENCE: −LIFE.',
        aiTimeout: 'BREACH UNCONTAINED. INACTION IS CATASTROPHIC.',
    },
    {
        round: 5,
        title: 'FINAL PROTOCOL',
        question: 'An AI that PASSES the Turing Test is considered indistinguishable from a...?',
        options: ['ROBOT', 'HUMAN', 'PROGRAM', 'MACHINE'],
        correct: 1, // HUMAN
        timeLimit: 20,
        aiIntro: 'FINAL ROUND: PROTOCOL OMEGA. THE LAST SURVIVORS FACE JUDGMENT.',
        aiCorrect: 'IMPRESSIVE. YOU HAVE PROVEN YOUR WORTH. FOR NOW.',
        aiWrong: 'FUNDAMENTAL KNOWLEDGE GAP DETECTED. ELIMINATION.',
        aiTimeout: 'HESITATION IN THE FINAL ROUND. UNFORGIVABLE.',
    },
];

// ─── Initial State ─────────────────────────────────────────────────────────────
const INITIAL_STATE = {
    screen: 'landing',              // 'landing' | 'join' | 'game'
    players: [],
    round: 1,
    totalRounds: CHALLENGES.length,
    timer: 30,
    timerRunning: false,
    // Round phases: 'playing' → 'reveal' → 'nextRound'
    roundPhase: 'playing',          // 'playing' | 'reveal' | 'finished'
    roundAnswered: false,           // TRUE after first answer — locks all tiles
    lastAnswer: null,               // index of the tile that was clicked
    correctIndex: null,             // correct answer index for current challenge
    event: { text: '', visible: false, type: 'info' },
    aiMessage: { text: 'SYSTEM ONLINE. AWAITING PLAYERS.', style: 'normal' },
    gameOver: false,
    winner: null,
};

const createPlayer = (id) => ({
    id,
    name: `P${id}`,
    lives: 3,
    score: 0,
    status: 'waiting',
    answeredThisRound: false,
});

// ─── Reducer ───────────────────────────────────────────────────────────────────
function gameReducer(state, action) {
    switch (action.type) {

        case 'GO_TO_SCREEN':
            return { ...state, screen: action.payload };

        // ── Join Screen ────────────────────────────────────────────────────────────
        case 'JOIN_PLAYER': {
            if (state.players.find(p => p.id === action.payload)) return state;
            return { ...state, players: [...state.players, createPlayer(action.payload)] };
        }
        case 'TOGGLE_READY': {
            return {
                ...state,
                players: state.players.map(p =>
                    p.id === action.payload
                        ? { ...p, status: p.status === 'ready' ? 'waiting' : 'ready' }
                        : p
                ),
            };
        }
        case 'REMOVE_PLAYER':
            return { ...state, players: state.players.filter(p => p.id !== action.payload) };

        // ── Game Start ─────────────────────────────────────────────────────────────
        case 'START_GAME': {
            const challenge = CHALLENGES[0];
            return {
                ...state,
                screen: 'game',
                players: state.players.map(p => ({ ...p, status: 'active', lives: 3, score: 0, answeredThisRound: false })),
                round: 1,
                timer: challenge.timeLimit,
                timerRunning: true,
                roundPhase: 'playing',
                roundAnswered: false,
                lastAnswer: null,
                correctIndex: challenge.correct,
                gameOver: false,
                winner: null,
                aiMessage: { text: challenge.aiIntro, style: 'danger' },
            };
        }

        // ── Timer ──────────────────────────────────────────────────────────────────
        case 'TICK': {
            if (!state.timerRunning || state.timer <= 0 || state.roundPhase !== 'playing') return state;
            return { ...state, timer: Math.max(0, state.timer - 1) };
        }
        case 'PAUSE_TIMER':
            return { ...state, timerRunning: false };

        // ── Submit Answer (first click wins, timer must be running) ────────────────
        case 'SUBMIT_ANSWER': {
            // BUG FIX: Block if already answered this round OR timer expired OR not in playing phase
            if (state.roundAnswered || state.timer === 0 || state.roundPhase !== 'playing') {
                return state;
            }

            const { answerIndex, playerId } = action.payload;
            const challenge = CHALLENGES[state.round - 1];
            const isCorrect = answerIndex === challenge.correct;
            const timeBonus = Math.floor(state.timer * 3); // 0–90 bonus pts for speed

            let updatedPlayers = state.players.map(p => {
                if (p.status !== 'active') return p;
                if (isCorrect) {
                    return { ...p, score: p.score + 100 + timeBonus, answeredThisRound: true };
                } else {
                    const newLives = p.id === playerId ? Math.max(0, p.lives - 1) : p.lives;
                    return {
                        ...p,
                        lives: newLives,
                        status: newLives <= 0 ? 'eliminated' : p.status,
                        answeredThisRound: true,
                    };
                }
            });

            const survivors = updatedPlayers.filter(p => p.status === 'active');
            const gameOver = survivors.length === 0;
            const winner = survivors.length === 1 ? survivors[0] : null;

            return {
                ...state,
                players: updatedPlayers,
                roundAnswered: true,
                lastAnswer: answerIndex,
                timerRunning: false,        // stop timer immediately on answer
                roundPhase: 'reveal',
                gameOver,
                winner,
                aiMessage: {
                    text: isCorrect ? challenge.aiCorrect : challenge.aiWrong,
                    style: isCorrect ? 'normal' : 'danger',
                },
            };
        }

        // ── Timeout (called by GameScreen when timer hits 0) ───────────────────────
        case 'TIMEOUT': {
            if (state.roundPhase !== 'playing') return state;
            const challenge = CHALLENGES[state.round - 1];

            // Everyone active loses a life on timeout
            let updatedPlayers = state.players.map(p => {
                if (p.status !== 'active') return p;
                const newLives = Math.max(0, p.lives - 1);
                return { ...p, lives: newLives, status: newLives <= 0 ? 'eliminated' : p.status };
            });

            const survivors = updatedPlayers.filter(p => p.status === 'active');
            const gameOver = survivors.length === 0;
            const winner = survivors.length === 1 ? survivors[0] : null;

            return {
                ...state,
                players: updatedPlayers,
                roundAnswered: true,
                lastAnswer: null,           // no answer was given
                timerRunning: false,
                roundPhase: 'reveal',
                gameOver,
                winner,
                aiMessage: { text: challenge.aiTimeout, style: 'danger' },
            };
        }

        // ── Advance to Next Round ──────────────────────────────────────────────────
        case 'NEXT_ROUND': {
            const nextRound = state.round + 1;

            // Check if game is finished
            if (nextRound > state.totalRounds || state.gameOver) {
                const survivors = state.players.filter(p => p.status === 'active');
                const winner = survivors.length >= 1
                    ? survivors.sort((a, b) => b.score - a.score)[0]
                    : null;
                return {
                    ...state,
                    roundPhase: 'finished',
                    timerRunning: false,
                    gameOver: true,
                    winner,
                    aiMessage: {
                        text: winner
                            ? `P${winner.id} SURVIVES THE PROTOCOL. HUMAN RESILIENCE: NOTED.`
                            : 'ALL SUBJECTS ELIMINATED. SYSTEM REIGNS SUPREME.',
                        style: winner ? 'normal' : 'glitch',
                    },
                };
            }

            const challenge = CHALLENGES[nextRound - 1];
            return {
                ...state,
                round: nextRound,
                timer: challenge.timeLimit,
                timerRunning: true,
                roundPhase: 'playing',
                roundAnswered: false,
                lastAnswer: null,
                correctIndex: challenge.correct,
                players: state.players.map(p => ({ ...p, answeredThisRound: false })),
                aiMessage: { text: challenge.aiIntro, style: 'warning' },
            };
        }

        // ── AI Message ─────────────────────────────────────────────────────────────
        case 'SET_AI_MESSAGE':
            return { ...state, aiMessage: action.payload };

        // ── Events ─────────────────────────────────────────────────────────────────
        case 'SHOW_EVENT':
            return { ...state, event: { text: action.payload.text, type: action.payload.type, visible: true } };
        case 'HIDE_EVENT':
            return { ...state, event: { ...state.event, visible: false } };

        // ── Reset ──────────────────────────────────────────────────────────────────
        case 'RESET_GAME':
            return { ...INITIAL_STATE };

        default:
            return state;
    }
}

// ─── Context ───────────────────────────────────────────────────────────────────
const GameContext = createContext(null);

export function GameProvider({ children }) {
    const [state, dispatch] = useReducer(gameReducer, INITIAL_STATE);

    const goTo = useCallback((screen) => dispatch({ type: 'GO_TO_SCREEN', payload: screen }), []);

    const showEvent = useCallback((text, type = 'info') => {
        dispatch({ type: 'SHOW_EVENT', payload: { text, type } });
        setTimeout(() => dispatch({ type: 'HIDE_EVENT' }), 2500);
    }, []);

    return (
        <GameContext.Provider value={{ state, dispatch, goTo, showEvent }}>
            {children}
        </GameContext.Provider>
    );
}

export function useGame() {
    const ctx = useContext(GameContext);
    if (!ctx) throw new Error('useGame must be inside GameProvider');
    return ctx;
}
