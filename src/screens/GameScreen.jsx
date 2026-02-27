// ─── Game Screen — Round Phase Controller ─────────────────────────────────────
// Manages timer ticks, timeout detection, and auto-advance between rounds.

import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import CountdownTimer from '../components/CountdownTimer';
import PlayerStatusPanel from '../components/PlayerStatusPanel';
import ChallengeArea from '../components/ChallengeArea';
import Leaderboard from '../components/Leaderboard';
import AIHostPanel from '../components/AIHostPanel';
import { useGame, CHALLENGES } from '../store/gameStore';

const REVEAL_DURATION_MS = 3500; // show reveal screen before advancing

export default function GameScreen() {
    const { state, dispatch, showEvent } = useGame();
    const revealTimerRef = useRef(null);

    // ─── Tick the timer every second ──────────────────────────────────────────
    useEffect(() => {
        if (!state.timerRunning || state.roundPhase !== 'playing') return;
        const interval = setInterval(() => dispatch({ type: 'TICK' }), 1000);
        return () => clearInterval(interval);
    }, [state.timerRunning, state.roundPhase, dispatch]);

    // ─── Detect timer reaching 0 → trigger TIMEOUT ────────────────────────────
    useEffect(() => {
        if (
            state.timer === 0 &&
            state.timerRunning === false &&
            state.roundPhase === 'playing' &&
            !state.roundAnswered
        ) {
            dispatch({ type: 'TIMEOUT' });
            showEvent('TIME EXPIRED — PENALTY APPLIED', 'danger');
        }
    }, [state.timer, state.timerRunning, state.roundPhase, state.roundAnswered]);

    // ─── When timer hits 0 but IS still running, pause + timeout ────────────────
    useEffect(() => {
        if (
            state.timer === 0 &&
            state.timerRunning &&
            state.roundPhase === 'playing'
        ) {
            dispatch({ type: 'PAUSE_TIMER' });
        }
    }, [state.timer, state.timerRunning, state.roundPhase]);

    // ─── When roundPhase becomes 'reveal', auto-advance after delay ─────────────
    useEffect(() => {
        if (state.roundPhase !== 'reveal') return;

        // Clear any existing timer
        if (revealTimerRef.current) clearTimeout(revealTimerRef.current);

        // Game over? Don't advance
        if (state.gameOver) return;

        revealTimerRef.current = setTimeout(() => {
            dispatch({ type: 'NEXT_ROUND' });
            const nextIdx = state.round; // round hasn't incremented yet
            const nextChallenge = CHALLENGES[nextIdx]; // 0-indexed, round is current
            if (nextChallenge) {
                showEvent(`ROUND ${nextIdx + 1} — ${nextChallenge.title}`, 'warning');
            }
        }, REVEAL_DURATION_MS);

        return () => clearTimeout(revealTimerRef.current);
    }, [state.roundPhase, state.gameOver]);

    // ─── Show opening event on mount ──────────────────────────────────────────
    useEffect(() => {
        showEvent('ROUND 1 — BOOT SEQUENCE', 'danger');
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Show answer event when answer is submitted
    useEffect(() => {
        if (!state.roundAnswered) return;
        const challenge = CHALLENGES[state.round - 1];
        if (!challenge) return;
        const isCorrect = state.lastAnswer === challenge.correct;
        if (state.lastAnswer === null) return; // timeout shown separately
        showEvent(isCorrect ? '✓ CORRECT — POINTS AWARDED' : '✕ WRONG — LIFE DEDUCTED', isCorrect ? 'success' : 'danger');
    }, [state.roundAnswered]);

    const activePlayers = state.players.filter(p => p.status === 'active');

    return (
        <div className="relative w-full h-screen bg-dark-900 grid-bg overflow-hidden flex flex-col">
            <div className="scanline-overlay" />

            {/* ── Header bar ─────────────────────────────────────────────────────── */}
            <div className="flex items-center justify-between px-4 py-1.5 border-b border-neon-cyan/15 bg-dark-800/60 flex-shrink-0">
                <div className="flex items-center gap-3">
                    <motion.div
                        className="w-2 h-2 rounded-full bg-danger-red"
                        animate={{ opacity: [1, 0.3, 1] }}
                        transition={{ duration: 0.8, repeat: Infinity }}
                    />
                    <span className="font-orbitron text-xs text-neon-cyan font-bold tracking-widest">
                        AI SURVIVAL PROTOCOL
                    </span>
                </div>

                <div className="font-mono text-xs tracking-widest"
                    style={{
                        color: activePlayers.length <= 1 && state.gameOver ? '#ff1a1a' : '#00ffc8',
                    }}>
                    {state.roundPhase === 'finished'
                        ? '⚠ PROTOCOL COMPLETE'
                        : `${activePlayers.length} SURVIVING — ROUND ${state.round}/${state.totalRounds}`}
                </div>

                <button
                    className="font-mono text-xs text-white/20 hover:text-danger-red/60 transition-colors"
                    onClick={() => dispatch({ type: 'RESET_GAME' })}
                >
                    ✕ ABORT
                </button>
            </div>

            {/* ── Timer row ──────────────────────────────────────────────────────── */}
            <div className="px-4 pt-3 pb-2 flex-shrink-0">
                <CountdownTimer />
            </div>

            {/* ── 3-column layout ────────────────────────────────────────────────── */}
            <div className="flex-1 grid px-4 pb-3 gap-3 min-h-0" style={{ gridTemplateColumns: '220px 1fr 200px' }}>

                {/* Left: Players */}
                <motion.div
                    className="flex flex-col gap-3 min-h-0"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <div className="flex-1 min-h-0">
                        <PlayerStatusPanel />
                    </div>
                </motion.div>

                {/* Center: Challenge Area + AI Host */}
                <motion.div
                    className="flex flex-col gap-3 min-h-0"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                >
                    <div style={{ flex: '1 1 0', minHeight: 0 }}>
                        <ChallengeArea />
                    </div>
                    <div style={{ flex: '0 0 148px' }}>
                        <AIHostPanel />
                    </div>
                </motion.div>

                {/* Right: Leaderboard */}
                <motion.div
                    className="min-h-0"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <Leaderboard />
                </motion.div>
            </div>
        </div>
    );
}
