// ─── Leaderboard Panel ────────────────────────────────────────────────────────
// Right-side panel showing current rankings, survivors, and progress.

import { motion } from 'framer-motion';
import { Trophy, Zap } from 'lucide-react';
import { useGame } from '../store/gameStore';

const MEDALS = ['🥇', '🥈', '🥉'];

export default function Leaderboard() {
    const { state } = useGame();
    const { players, round, totalRounds } = state;

    // Sort by score desc, then by status (active first)
    const ranked = [...players].sort((a, b) => {
        if (a.status === 'eliminated' && b.status !== 'eliminated') return 1;
        if (b.status === 'eliminated' && a.status !== 'eliminated') return -1;
        return b.score - a.score;
    });

    const survivors = players.filter(p => p.status === 'active').length;

    return (
        <div className="panel relative w-full h-full flex flex-col overflow-hidden">
            <div className="corner-tl" />
            <div className="corner-tr" />
            <div className="corner-bl" />
            <div className="corner-br" />

            {/* Header */}
            <div className="px-3 py-2 border-b border-neon-cyan/10 flex items-center gap-2">
                <Trophy size={12} className="text-warn-yellow" />
                <span className="font-orbitron text-xs text-warn-yellow tracking-widest font-bold">LEADERBOARD</span>
            </div>

            {/* Round progress */}
            <div className="px-3 py-2 border-b border-neon-cyan/05">
                <div className="flex justify-between items-center mb-1">
                    <span className="font-mono text-xs text-white/40">ROUND PROGRESS</span>
                    <span className="font-orbitron text-xs text-neon-cyan">{round}/{totalRounds}</span>
                </div>
                <div className="w-full h-1 bg-white/05 rounded overflow-hidden">
                    <motion.div
                        className="h-full rounded"
                        style={{ background: 'linear-gradient(90deg, #00f5ff, #9b00ff)' }}
                        animate={{ width: `${(round / totalRounds) * 100}%` }}
                        transition={{ duration: 0.5 }}
                    />
                </div>
            </div>

            {/* Survivor count */}
            <div className="px-3 py-2 border-b border-neon-cyan/05 flex items-center gap-2">
                <Zap size={12} className="text-neon-teal" />
                <span className="font-mono text-xs text-white/50">SURVIVORS</span>
                <span
                    className="font-orbitron font-bold text-lg ml-auto"
                    style={{ color: '#00ffc8', textShadow: '0 0 10px #00ffc8' }}
                >
                    {survivors}
                </span>
            </div>

            {/* Rankings */}
            <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2">
                {ranked.length === 0 ? (
                    <p className="font-mono text-xs text-white/20 text-center mt-4 tracking-widest">
                        NO DATA
                    </p>
                ) : (
                    ranked.map((player, idx) => {
                        const isTop = idx === 0 && player.status !== 'eliminated';
                        const isElim = player.status === 'eliminated';
                        return (
                            <motion.div
                                key={player.id}
                                layout
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: isElim ? 0.4 : 1, x: 0 }}
                                className="flex items-center gap-3 px-3 py-2 rounded"
                                style={{
                                    background: isTop ? 'rgba(255,215,0,0.06)' : 'rgba(255,255,255,0.02)',
                                    border: `1px solid ${isTop ? 'rgba(255,215,0,0.2)' : 'rgba(255,255,255,0.05)'}`,
                                    boxShadow: isTop ? '0 0 12px rgba(255,215,0,0.1)' : 'none',
                                }}
                            >
                                <span className="text-lg w-6 text-center">
                                    {MEDALS[idx] ?? `${idx + 1}.`}
                                </span>
                                <span
                                    className="font-orbitron font-bold text-sm flex-1"
                                    style={{ color: isElim ? '#ff1a1a44' : isTop ? '#ffd700' : '#fff' }}
                                >
                                    P{player.id}
                                </span>
                                <div className="text-right">
                                    <span
                                        className="font-orbitron text-sm font-bold block"
                                        style={{ color: isTop ? '#ffd700' : '#00f5ff' }}
                                    >
                                        {String(player.score).padStart(4, '0')}
                                    </span>
                                    {isElim && (
                                        <span className="font-mono text-xs text-danger-red/50">ELIMINATED</span>
                                    )}
                                </div>
                            </motion.div>
                        );
                    })
                )}
            </div>

            {/* GAME LOGIC HOOK: replace with real high score */}
            <div className="px-3 py-2 border-t border-neon-cyan/10 flex justify-between">
                <span className="font-mono text-xs text-white/30">HIGH SCORE</span>
                <span className="font-orbitron text-xs text-warn-yellow">
                    {Math.max(0, ...players.map(p => p.score)).toString().padStart(4, '0')}
                </span>
            </div>
        </div>
    );
}
