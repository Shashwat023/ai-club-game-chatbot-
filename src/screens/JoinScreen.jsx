// ─── Player Join Screen ───────────────────────────────────────────────────────
// Supports 1–6 players. Fast volunteer workflow: click JOIN → READY → START.

import { motion, AnimatePresence } from 'framer-motion';
import { UserPlus, UserCheck, X, Play } from 'lucide-react';
import { useGame } from '../store/gameStore';
import { useSound } from '../hooks/useSound';

const PLAYER_COLORS = ['cyan', 'purple', 'orange', 'teal', 'red', 'yellow'];
const PLAYER_GLOW_STYLES = [
    { border: '#00f5ff', glow: '0 0 16px #00f5ff66', text: '#00f5ff' },
    { border: '#9b00ff', glow: '0 0 16px #9b00ff66', text: '#9b00ff' },
    { border: '#ff6a00', glow: '0 0 16px #ff6a0066', text: '#ff6a00' },
    { border: '#00ffc8', glow: '0 0 16px #00ffc866', text: '#00ffc8' },
    { border: '#ff1a1a', glow: '0 0 16px #ff1a1a66', text: '#ff1a1a' },
    { border: '#ffd700', glow: '0 0 16px #ffd70066', text: '#ffd700' },
];

function PlayerSlot({ slotId }) {
    const { state, dispatch } = useGame();
    const { playSound } = useSound();
    const player = state.players.find(p => p.id === slotId);
    const colors = PLAYER_GLOW_STYLES[slotId - 1];

    const handleJoin = () => {
        dispatch({ type: 'JOIN_PLAYER', payload: slotId });
        playSound('join');
    };
    const handleToggleReady = () => {
        dispatch({ type: 'TOGGLE_READY', payload: slotId });
        playSound('click');
    };
    const handleRemove = () => {
        dispatch({ type: 'REMOVE_PLAYER', payload: slotId });
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: slotId * 0.08 }}
            className="panel relative p-4 flex flex-col items-center gap-3 min-h-[200px] justify-center"
            style={player ? { borderColor: colors.border + '66', boxShadow: colors.glow } : {}}
        >
            {/* Corner decorations */}
            <div className="corner-tl" style={{ borderColor: player ? colors.border : '#00f5ff44' }} />
            <div className="corner-tr" style={{ borderColor: player ? colors.border : '#00f5ff44' }} />
            <div className="corner-bl" style={{ borderColor: player ? colors.border : '#00f5ff44' }} />
            <div className="corner-br" style={{ borderColor: player ? colors.border : '#00f5ff44' }} />

            {/* Slot ID */}
            <div
                className="font-orbitron font-black text-3xl"
                style={{ color: player ? colors.text : '#ffffff22', textShadow: player ? `0 0 12px ${colors.text}` : 'none' }}
            >
                P{slotId}
            </div>

            <AnimatePresence mode="wait">
                {!player ? (
                    /* Empty slot — JOIN button */
                    <motion.div
                        key="empty"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex flex-col items-center gap-3"
                    >
                        <span className="font-mono text-xs text-white/30 tracking-widest">SLOT AVAILABLE</span>
                        <button className="btn-neon px-6 py-2 text-sm flex items-center gap-2" onClick={handleJoin}>
                            <UserPlus size={14} />
                            <span>JOIN</span>
                        </button>
                    </motion.div>
                ) : (
                    /* Filled slot */
                    <motion.div
                        key="filled"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex flex-col items-center gap-3 w-full"
                    >
                        {/* Status badge */}
                        <motion.div
                            className={`text-xs font-mono px-3 py-1 rounded tracking-widest uppercase ${player.status === 'ready' ? 'badge-ready' : 'badge-waiting'
                                }`}
                            animate={player.status === 'ready' ? { opacity: [1, 0.6, 1] } : {}}
                            transition={{ duration: 1.2, repeat: Infinity }}
                        >
                            {player.status === 'ready' ? '◉ READY' : '◌ WAITING'}
                        </motion.div>

                        {/* Ready toggle */}
                        <button
                            className={`btn-neon px-5 py-2 text-sm flex items-center gap-2 ${player.status === 'ready' ? 'btn-neon-green' : ''}`}
                            onClick={handleToggleReady}
                        >
                            <UserCheck size={14} />
                            <span>{player.status === 'ready' ? 'UNREADY' : 'READY UP'}</span>
                        </button>

                        {/* Remove */}
                        <button
                            onClick={handleRemove}
                            className="font-mono text-xs text-white/20 hover:text-danger-red/80 transition-colors flex items-center gap-1"
                        >
                            <X size={10} /> REMOVE
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}

export default function JoinScreen() {
    const { state, dispatch, showEvent } = useGame();
    const { playSound } = useSound();

    const readyCount = state.players.filter(p => p.status === 'ready').length;
    const canStart = readyCount >= 1;

    const handleStart = () => {
        if (!canStart) return;
        dispatch({ type: 'START_GAME' });
        playSound('levelUp');
        showEvent('TRIAL INITIATED — SURVIVE THE PROTOCOL', 'danger');
    };

    return (
        <div className="relative w-full h-screen flex flex-col bg-dark-900 grid-bg overflow-hidden">
            <div className="scanline-overlay" />

            {/* Header */}
            <div className="flex items-center justify-between px-8 py-4 border-b border-neon-cyan/20">
                <button
                    className="font-mono text-xs text-white/30 hover:text-neon-cyan/60 transition-colors tracking-widest"
                    onClick={() => dispatch({ type: 'GO_TO_SCREEN', payload: 'landing' })}
                >
                    ← BACK
                </button>
                <div className="font-orbitron font-bold text-neon-cyan text-glow-cyan tracking-widest text-sm">
                    PLAYER REGISTRATION
                </div>
                <div className="font-mono text-xs text-white/30">
                    {readyCount}/{state.players.length} READY
                </div>
            </div>

            {/* Title */}
            <div className="text-center pt-6 pb-4">
                <motion.h2
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="font-orbitron font-black text-2xl text-white text-glow-cyan tracking-widest"
                >
                    SELECT PLAYERS
                </motion.h2>
                <p className="font-mono text-xs text-white/30 mt-1 tracking-[0.3em]">
                    TOUCH JOIN TO REGISTER — UP TO 6 CONTESTANTS
                </p>
            </div>

            {/* Player grid */}
            <div className="flex-1 grid grid-cols-3 gap-4 px-8 pb-4 max-w-4xl mx-auto w-full">
                {[1, 2, 3, 4, 5, 6].map(id => (
                    <PlayerSlot key={id} slotId={id} />
                ))}
            </div>

            {/* Start button */}
            <div className="flex flex-col items-center gap-3 pb-6">
                <AnimatePresence>
                    {canStart && (
                        <motion.p
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="font-mono text-xs tracking-widest"
                            style={{ color: '#00ffc8' }}
                        >
                            {readyCount} CONTESTANT{readyCount > 1 ? 'S' : ''} READY — COMMENCE WHEN ABLE
                        </motion.p>
                    )}
                </AnimatePresence>

                <motion.button
                    className="btn-neon-green btn-neon text-lg px-20 py-4 flex items-center gap-3 disabled:opacity-30 disabled:cursor-not-allowed"
                    onClick={handleStart}
                    disabled={!canStart}
                    whileHover={canStart ? { scale: 1.03 } : {}}
                    whileTap={canStart ? { scale: 0.97 } : {}}
                    animate={canStart ? {
                        boxShadow: ['0 0 12px #00ffc8, 0 0 30px #00ffc844', '0 0 24px #00ffc8, 0 0 60px #00ffc888', '0 0 12px #00ffc8, 0 0 30px #00ffc844'],
                    } : {}}
                    transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                >
                    <Play size={20} />
                    <span>INITIATE PROTOCOL</span>
                </motion.button>
            </div>
        </div>
    );
}
