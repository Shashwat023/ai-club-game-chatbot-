// ─── Player Status Panel ──────────────────────────────────────────────────────
// Left-side panel showing all active players with lives, status, and score.
// Must be readable from across the room.

import { motion, AnimatePresence } from 'framer-motion';
import LivesDisplay from './LivesDisplay';
import { useGame } from '../store/gameStore';
import { useSound } from '../hooks/useSound';

const PLAYER_COLORS = [
    { accent: '#00f5ff', bg: 'rgba(0,245,255,0.05)', border: 'rgba(0,245,255,0.25)' },
    { accent: '#9b00ff', bg: 'rgba(155,0,255,0.05)', border: 'rgba(155,0,255,0.25)' },
    { accent: '#ff6a00', bg: 'rgba(255,106,0,0.05)', border: 'rgba(255,106,0,0.25)' },
    { accent: '#00ffc8', bg: 'rgba(0,255,200,0.05)', border: 'rgba(0,255,200,0.25)' },
    { accent: '#ff1a1a', bg: 'rgba(255,26,26,0.05)', border: 'rgba(255,26,26,0.25)' },
    { accent: '#ffd700', bg: 'rgba(255,215,0,0.05)', border: 'rgba(255,215,0,0.25)' },
];

function StatusBadge({ status }) {
    const config = {
        active: { label: '● ACTIVE', cls: 'badge-active' },
        eliminated: { label: '✕ ELIMINATED', cls: 'badge-elim' },
        waiting: { label: '◌ STANDBY', cls: 'badge-waiting' },
    };
    const { label, cls } = config[status] ?? config.waiting;
    return (
        <motion.span
            className={`text-xs font-mono px-2 py-0.5 rounded ${cls}`}
            animate={status === 'active' ? { opacity: [1, 0.7, 1] } : {}}
            transition={{ duration: 2, repeat: Infinity }}
        >
            {label}
        </motion.span>
    );
}

function PlayerCard({ player, index }) {
    const { dispatch } = useGame();
    const { playSound } = useSound();
    const color = PLAYER_COLORS[(player.id - 1) % PLAYER_COLORS.length];
    const isElim = player.status === 'eliminated';

    // GAME LOGIC HOOK: remove this debug button and wire up actual game triggers
    const handleDebugLoseLife = () => {
        dispatch({ type: 'LOSE_LIFE', payload: player.id });
        playSound('elimination');
    };

    return (
        <motion.div
            layout
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: isElim ? 0.4 : 1, x: 0 }}
            transition={{ delay: index * 0.05, duration: 0.4 }}
            className="relative rounded-lg p-3 flex flex-col gap-2"
            style={{
                background: isElim ? 'rgba(255,26,26,0.04)' : color.bg,
                border: `1px solid ${isElim ? 'rgba(255,26,26,0.2)' : color.border}`,
            }}
        >
            {/* Player ID + Name */}
            <div className="flex items-center justify-between">
                <span
                    className="font-orbitron font-black text-lg leading-none"
                    style={{
                        color: isElim ? '#ff1a1a55' : color.accent,
                        textShadow: isElim ? 'none' : `0 0 10px ${color.accent}88`,
                    }}
                >
                    P{player.id}
                </span>
                <StatusBadge status={player.status} />
            </div>

            {/* Lives */}
            <div className="flex items-center justify-between">
                <LivesDisplay lives={player.lives} />
                {/* GAME LOGIC HOOK: Score display — wire to actual scoring */}
                <span className="font-orbitron text-sm font-bold" style={{ color: color.accent }}>
                    {String(player.score).padStart(4, '0')}
                    <span className="font-mono text-xs text-white/30 ml-1">PTS</span>
                </span>
            </div>

            {/* Debug: lose life button — REMOVE in production */}
            {!isElim && (
                <button
                    onClick={handleDebugLoseLife}
                    className="font-mono text-xs text-white/20 hover:text-warn-orange/60 transition-colors mt-1"
                    title="DEBUG: Lose Life"
                >
                    [DEBUG: −LIFE]
                </button>
            )}

            {/* Eliminated overlay text */}
            {isElim && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <span className="font-orbitron font-black text-sm text-danger-red/40 tracking-widest">ELIMINATED</span>
                </div>
            )}
        </motion.div>
    );
}

export default function PlayerStatusPanel() {
    const { state } = useGame();
    const { players } = state;

    return (
        <div className="panel relative w-full h-full flex flex-col overflow-hidden">
            <div className="corner-tl" />
            <div className="corner-tr" />
            <div className="corner-bl" />
            <div className="corner-br" />

            {/* Header */}
            <div className="px-3 py-2 border-b border-neon-cyan/10 flex items-center justify-between">
                <span className="font-orbitron text-xs text-neon-cyan tracking-widest font-bold">CONTESTANTS</span>
                <span className="font-mono text-xs text-white/30">
                    {players.filter(p => p.status === 'active').length} ACTIVE
                </span>
            </div>

            {/* Player list */}
            <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2">
                <AnimatePresence>
                    {players.length === 0 ? (
                        <div className="flex-1 flex items-center justify-center">
                            <p className="font-mono text-xs text-white/20 tracking-widest">NO CONTESTANTS REGISTERED</p>
                        </div>
                    ) : (
                        players.map((player, i) => (
                            <PlayerCard key={player.id} player={player} index={i} />
                        ))
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
