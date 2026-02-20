// ─── Challenge Area (Center Zone) ────────────────────────────────────────────
// The dominant center zone where game content appears.
// GAME LOGIC HOOK: Replace mock tiles with real challenge content:
//   - Memory patterns
//   - Multiple choice questions
//   - Reaction buttons
//   - Sequence panels

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '../store/gameStore';
import { useSound } from '../hooks/useSound';

// Mock challenge tiles — replace with dynamic game content
const MOCK_TILES = [
    { id: 1, label: 'ALPHA', color: '#00f5ff', variant: 'cyan' },
    { id: 2, label: 'BETA', color: '#9b00ff', variant: 'purple' },
    { id: 3, label: 'GAMMA', color: '#00ffc8', variant: 'teal' },
    { id: 4, label: 'DELTA', color: '#ff6a00', variant: 'orange' },
    { id: 5, label: 'EPSILON', color: '#ffd700', variant: 'gold' },
    { id: 6, label: 'ZETA', color: '#ff1a1a', variant: 'red' },
];

function InteractiveTile({ tile, onPress, disabled }) {
    const [pressed, setPressed] = useState(false);
    const { playSound } = useSound();

    const handleClick = () => {
        if (disabled) return;
        setPressed(true);
        playSound('click');
        onPress(tile.id);
        setTimeout(() => setPressed(false), 200);
    };

    return (
        <motion.button
            className="tile-btn relative overflow-hidden"
            style={{
                border: `1px solid ${tile.color}44`,
                background: pressed ? `${tile.color}22` : `${tile.color}08`,
                color: tile.color,
                textShadow: `0 0 10px ${tile.color}`,
                minHeight: '80px',
            }}
            whileHover={!disabled ? {
                scale: 1.04,
                borderColor: tile.color,
                boxShadow: `0 0 20px ${tile.color}66, inset 0 0 16px ${tile.color}11`,
            } : {}}
            whileTap={!disabled ? { scale: 0.93 } : {}}
            onClick={handleClick}
            disabled={disabled}
        >
            {/* Tile content */}
            <div className="relative z-10 flex flex-col items-center justify-center gap-1 p-4">
                <span className="font-orbitron font-black text-lg tracking-widest">{tile.label}</span>
                <div
                    className="w-8 h-0.5 rounded"
                    style={{ background: tile.color, boxShadow: `0 0 6px ${tile.color}` }}
                />
            </div>

            {/* Press ripple */}
            {pressed && (
                <motion.div
                    className="absolute inset-0 rounded-md"
                    initial={{ opacity: 0.4, scale: 0.6 }}
                    animate={{ opacity: 0, scale: 1.5 }}
                    transition={{ duration: 0.3 }}
                    style={{ background: `${tile.color}33` }}
                />
            )}

            {/* Corner accents */}
            <div className="absolute top-1 left-1 w-2 h-2 border-t border-l" style={{ borderColor: tile.color + '66' }} />
            <div className="absolute top-1 right-1 w-2 h-2 border-t border-r" style={{ borderColor: tile.color + '66' }} />
            <div className="absolute bottom-1 left-1 w-2 h-2 border-b border-l" style={{ borderColor: tile.color + '66' }} />
            <div className="absolute bottom-1 right-1 w-2 h-2 border-b border-r" style={{ borderColor: tile.color + '66' }} />
        </motion.button>
    );
}

export default function ChallengeArea() {
    const { state, dispatch, showEvent } = useGame();
    const { playSound } = useSound();
    const [lastPressed, setLastPressed] = useState(null);

    const activePlayers = state.players.filter(p => p.status === 'active');
    const gameRunning = activePlayers.length > 0;

    // GAME LOGIC HOOK: Replace this handler with real game logic
    const handleTilePress = (tileId) => {
        setLastPressed(tileId);
        // For demo: randomly succeed or fail
        const success = Math.random() > 0.4;
        if (success) {
            playSound('correct');
            dispatch({ type: 'ADD_SCORE', payload: { id: activePlayers[0]?.id, points: 100 } });
            showEvent('CORRECT — +100 PTS', 'info');
        } else {
            playSound('wrong');
            showEvent('WRONG INPUT DETECTED', 'danger');
        }
        setTimeout(() => setLastPressed(null), 600);
    };

    return (
        <div className="panel relative w-full h-full flex flex-col overflow-hidden">
            <div className="corner-tl" />
            <div className="corner-tr" />
            <div className="corner-bl" />
            <div className="corner-br" />

            {/* Animated background grid */}
            <div
                className="absolute inset-0 pointer-events-none opacity-30"
                style={{
                    backgroundImage: 'linear-gradient(rgba(0,245,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,245,255,0.03) 1px, transparent 1px)',
                    backgroundSize: '30px 30px',
                }}
            />

            {/* Header */}
            <div className="relative z-10 px-4 py-2 border-b border-neon-cyan/10 flex items-center justify-between">
                <span className="font-orbitron text-xs text-neon-cyan tracking-widest font-bold">CHALLENGE ARENA</span>
                <motion.span
                    className="font-mono text-xs text-white/30"
                    animate={{ opacity: [0.3, 0.7, 0.3] }}
                    transition={{ duration: 2, repeat: Infinity }}
                >
                    {/* GAME LOGIC HOOK: show current challenge name/type */}
                    PROTOCOL: SELECTION MATRIX
                </motion.span>
            </div>

            {/* Challenge prompt */}
            <div className="relative z-10 text-center py-4 px-6">
                {/* GAME LOGIC HOOK: Replace with dynamic challenge prompt */}
                <motion.p
                    className="font-mono text-sm text-white/60 tracking-widest"
                    animate={{ opacity: [0.5, 0.9, 0.5] }}
                    transition={{ duration: 3, repeat: Infinity }}
                >
                    SELECT THE CORRECT SEQUENCE TO SURVIVE
                </motion.p>
            </div>

            {/* Tile grid */}
            <div className="relative z-10 flex-1 grid grid-cols-3 gap-3 px-4 pb-4">
                {/* GAME LOGIC HOOK: Replace MOCK_TILES with challenge.tiles from game state */}
                {MOCK_TILES.map((tile, i) => (
                    <motion.div
                        key={tile.id}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.06 }}
                    >
                        <InteractiveTile
                            tile={tile}
                            onPress={handleTilePress}
                            disabled={!gameRunning}
                        />
                    </motion.div>
                ))}
            </div>

            {/* No game running overlay */}
            <AnimatePresence>
                {!gameRunning && (
                    <motion.div
                        className="absolute inset-0 flex flex-col items-center justify-center bg-dark-900/80 z-20"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        <motion.div
                            animate={{ opacity: [0.4, 1, 0.4] }}
                            transition={{ duration: 2, repeat: Infinity }}
                            className="font-orbitron font-black text-2xl text-neon-cyan/40 text-glow-cyan tracking-widest"
                        >
                            AWAITING CONTESTANTS
                        </motion.div>
                        <p className="font-mono text-xs text-white/20 mt-2 tracking-widest">CHALLENGE LOCKED</p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
