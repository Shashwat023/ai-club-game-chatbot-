// ─── AI Host Panel ────────────────────────────────────────────────────────────
// Dedicated panel for AI system messages with styled variants.
// GAME LOGIC HOOK: Dispatch SET_AI_MESSAGE from your game logic controller.

import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '../store/gameStore';

// Message style config
const MSG_STYLES = {
    normal: { color: '#00f5ff', bg: 'rgba(0,245,255,0.04)', border: 'rgba(0,245,255,0.15)', icon: '◈', label: 'SYSTEM' },
    warning: { color: '#ffd700', bg: 'rgba(255,215,0,0.04)', border: 'rgba(255,215,0,0.2)', icon: '⚠', label: 'WARNING' },
    danger: { color: '#ff1a1a', bg: 'rgba(255,26,26,0.06)', border: 'rgba(255,26,26,0.25)', icon: '☠', label: 'ALERT' },
    glitch: { color: '#9b00ff', bg: 'rgba(155,0,255,0.04)', border: 'rgba(155,0,255,0.2)', icon: '⚡', label: 'ANOMALY' },
};

// Animated AI Eye SVG
function AIEye({ style }) {
    const color = MSG_STYLES[style]?.color ?? '#00f5ff';
    return (
        <motion.div
            className="ai-eye"
            animate={{ filter: [`drop-shadow(0 0 6px ${color})`, `drop-shadow(0 0 20px ${color})`, `drop-shadow(0 0 6px ${color})`] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
        >
            <svg viewBox="0 0 80 80" width="64" height="64">
                {/* Outer ring */}
                <circle cx="40" cy="40" r="36" fill="none" stroke={color} strokeWidth="1" opacity="0.3" />
                <circle cx="40" cy="40" r="28" fill="none" stroke={color} strokeWidth="1" opacity="0.5" />
                {/* Iris */}
                <circle cx="40" cy="40" r="18" fill={`${color}11`} stroke={color} strokeWidth="1.5" />
                {/* Pupil */}
                <circle cx="40" cy="40" r="8" fill={color} opacity="0.9" />
                {/* Pupil highlight */}
                <circle cx="43" cy="37" r="2.5" fill="white" opacity="0.5" />
                {/* Scan lines */}
                {[0, 60, 120, 180, 240, 300].map((deg, i) => {
                    const rad = (deg * Math.PI) / 180;
                    return (
                        <line key={i}
                            x1={40 + 20 * Math.cos(rad)} y1={40 + 20 * Math.sin(rad)}
                            x2={40 + 34 * Math.cos(rad)} y2={40 + 34 * Math.sin(rad)}
                            stroke={color} strokeWidth="1" opacity="0.4"
                        />
                    );
                })}
            </svg>
        </motion.div>
    );
}

export default function AIHostPanel() {
    const { state } = useGame();
    const { aiMessage } = state;
    const style = aiMessage.style ?? 'normal';
    const cfg = MSG_STYLES[style] ?? MSG_STYLES.normal;

    return (
        <div className="panel relative w-full h-full flex flex-col overflow-hidden">
            <div className="corner-tl" style={{ borderColor: cfg.color + '88' }} />
            <div className="corner-tr" style={{ borderColor: cfg.color + '88' }} />
            <div className="corner-bl" style={{ borderColor: cfg.color + '88' }} />
            <div className="corner-br" style={{ borderColor: cfg.color + '88' }} />

            {/* Header */}
            <div
                className="px-3 py-2 border-b flex items-center gap-2"
                style={{ borderColor: cfg.color + '22' }}
            >
                <motion.span
                    className="font-mono text-xs"
                    style={{ color: cfg.color }}
                    animate={{ opacity: [1, 0.5, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                >
                    {cfg.icon}
                </motion.span>
                <span className="font-orbitron text-xs font-bold tracking-widest" style={{ color: cfg.color }}>
                    AI HOST
                </span>
                <span
                    className="ml-auto font-mono text-xs px-2 py-0.5 rounded"
                    style={{ color: cfg.color, background: cfg.bg, border: `1px solid ${cfg.border}` }}
                >
                    {cfg.label}
                </span>
            </div>

            {/* AI Eye */}
            <div className="flex justify-center py-4">
                <AIEye style={style} />
            </div>

            {/* Message */}
            <div
                className="mx-3 mb-3 rounded p-3 flex-1 flex items-center justify-center"
                style={{ background: cfg.bg, border: `1px solid ${cfg.border}` }}
            >
                <AnimatePresence mode="wait">
                    <motion.p
                        key={aiMessage.text}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.35 }}
                        className={`font-mono text-sm text-center leading-relaxed tracking-wide ${style === 'glitch' ? 'glitch' : ''}`}
                        data-text={aiMessage.text}
                        style={{ color: cfg.color }}
                    >
                        {aiMessage.text}
                    </motion.p>
                </AnimatePresence>
            </div>

            {/* Typing indicator */}
            <div className="px-3 pb-2 flex gap-1 items-center">
                {[0, 0.2, 0.4].map((delay, i) => (
                    <motion.div
                        key={i}
                        className="w-1 h-1 rounded-full"
                        style={{ background: cfg.color }}
                        animate={{ opacity: [0.2, 1, 0.2] }}
                        transition={{ duration: 1.2, repeat: Infinity, delay }}
                    />
                ))}
                <span className="font-mono text-xs ml-2" style={{ color: cfg.color + '60' }}>
                    PROCESSING...
                </span>
            </div>
        </div>
    );
}
