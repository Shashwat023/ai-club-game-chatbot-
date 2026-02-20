// ─── Event / Message Overlay ──────────────────────────────────────────────────
// Full-screen dramatic announcement overlay.
// Triggered via dispatch({ type: 'SHOW_EVENT', payload: { text, type } })
// or via the showEvent(text, type) helper from useGame().

import { AnimatePresence, motion } from 'framer-motion';
import { useGame } from '../store/gameStore';

const EVENT_STYLES = {
    info: { color: '#00f5ff', glow: '#00f5ff', bg: 'rgba(0,245,255,0.06)', prefix: '◈' },
    warning: { color: '#ffd700', glow: '#ffd700', bg: 'rgba(255,215,0,0.06)', prefix: '⚠' },
    danger: { color: '#ff1a1a', glow: '#ff1a1a', bg: 'rgba(255,26,26,0.08)', prefix: '☠' },
    success: { color: '#00ffc8', glow: '#00ffc8', bg: 'rgba(0,255,200,0.06)', prefix: '✓' },
    bonus: { color: '#9b00ff', glow: '#9b00ff', bg: 'rgba(155,0,255,0.06)', prefix: '⭐' },
};

export default function EventOverlay() {
    const { state } = useGame();
    const { event } = state;
    const cfg = EVENT_STYLES[event.type] ?? EVENT_STYLES.info;

    return (
        <AnimatePresence>
            {event.visible && (
                <motion.div
                    className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                >
                    {/* Dark backdrop */}
                    <motion.div
                        className="absolute inset-0"
                        style={{ background: 'rgba(5,8,15,0.75)' }}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    />

                    {/* Event Card */}
                    <motion.div
                        className="relative z-10 px-16 py-10 flex flex-col items-center gap-4 rounded-lg"
                        style={{
                            background: cfg.bg,
                            border: `1px solid ${cfg.color}44`,
                            boxShadow: `0 0 40px ${cfg.glow}33, inset 0 0 40px ${cfg.glow}08`,
                        }}
                        initial={{ scale: 0.75, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.85, opacity: 0, y: -10 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                    >
                        {/* Icon */}
                        <motion.span
                            className="text-5xl"
                            animate={{ scale: [1, 1.15, 1] }}
                            transition={{ duration: 0.6, repeat: 2 }}
                        >
                            {cfg.prefix}
                        </motion.span>

                        {/* Text */}
                        <p
                            className="font-orbitron font-black text-3xl text-center tracking-widest leading-tight"
                            style={{
                                color: cfg.color,
                                textShadow: `0 0 20px ${cfg.glow}, 0 0 50px ${cfg.glow}66`,
                            }}
                        >
                            {event.text}
                        </p>

                        {/* Decorative line */}
                        <motion.div
                            className="h-px w-48"
                            style={{ background: `linear-gradient(90deg, transparent, ${cfg.color}, transparent)` }}
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{ delay: 0.2, duration: 0.4 }}
                        />
                    </motion.div>

                    {/* Corner frame */}
                    {[
                        'top-1/2 left-1/2 -translate-x-[200px] -translate-y-[80px]',
                    ].map((_, i) => null)}
                </motion.div>
            )}
        </AnimatePresence>
    );
}
