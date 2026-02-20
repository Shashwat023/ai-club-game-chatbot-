// ─── Main Game Screen ─────────────────────────────────────────────────────────
// CSS Grid layout dividing screen into 4 zones:
//   Top:    Countdown Timer (full width)
//   Left:   Player Status Panel
//   Center: Challenge Area (dominant)
//   Right:  Leaderboard
//   Bottom corners: AI Host

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import CountdownTimer from '../components/CountdownTimer';
import PlayerStatusPanel from '../components/PlayerStatusPanel';
import ChallengeArea from '../components/ChallengeArea';
import Leaderboard from '../components/Leaderboard';
import AIHostPanel from '../components/AIHostPanel';
import { useGame } from '../store/gameStore';

export default function GameScreen() {
    const { state, dispatch, showEvent } = useGame();

    // Show opening event on mount
    useEffect(() => {
        showEvent('PROTOCOL INITIATED — ROUND 1', 'danger');
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // GAME LOGIC HOOK: detect timer hitting zero
    useEffect(() => {
        if (state.timer === 0 && state.timerRunning) {
            dispatch({ type: 'PAUSE_TIMER' });
            showEvent('TIME EXPIRED — EVALUATING...', 'warning');
            // GAME LOGIC HOOK: trigger round end logic here
        }
    }, [state.timer, state.timerRunning]);

    // GAME LOGIC HOOK: detect single survivor → winner
    useEffect(() => {
        if (state.gameOver && state.winner) {
            dispatch({ type: 'PAUSE_TIMER' });
            showEvent(`P${state.winner.id} — SURVIVES THE PROTOCOL`, 'success');
        } else if (state.gameOver && !state.winner) {
            showEvent('ALL ELIMINATED — SYSTEM WINS', 'danger');
        }
    }, [state.gameOver]);

    return (
        <div className="relative w-full h-screen bg-dark-900 grid-bg overflow-hidden flex flex-col">
            <div className="scanline-overlay" />

            {/* ── Top: System header bar ──────────────────────────────────────── */}
            <div className="flex items-center justify-between px-4 py-1.5 border-b border-neon-cyan/15 bg-dark-800/60 flex-shrink-0">
                <div className="flex items-center gap-3">
                    <motion.div
                        className="w-2 h-2 rounded-full bg-danger-red"
                        animate={{ opacity: [1, 0.3, 1] }}
                        transition={{ duration: 0.8, repeat: Infinity }}
                    />
                    <span className="font-orbitron text-xs text-neon-cyan font-bold tracking-widest">AI SURVIVAL PROTOCOL</span>
                </div>

                <div className="font-mono text-xs text-white/30 tracking-widest">
                    SESSION ACTIVE • {state.players.filter(p => p.status === 'active').length} SURVIVING
                </div>

                <button
                    className="font-mono text-xs text-white/20 hover:text-danger-red/60 transition-colors"
                    onClick={() => dispatch({ type: 'RESET_GAME' })}
                >
                    ✕ ABORT
                </button>
            </div>

            {/* ── Timer row ───────────────────────────────────────────────────── */}
            <div className="px-4 pt-3 pb-2 flex-shrink-0">
                <CountdownTimer />
            </div>

            {/* ── Main 3-column layout ────────────────────────────────────────── */}
            <div className="flex-1 grid px-4 pb-3 gap-3 min-h-0" style={{ gridTemplateColumns: '220px 1fr 200px' }}>

                {/* Left: Player Status */}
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
                    <div style={{ flex: '0 0 160px' }}>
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
