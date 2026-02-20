// ─── Lives Display Component ──────────────────────────────────────────────────
// Heart icons with animated loss. Color-coded by count.

import { motion, AnimatePresence } from 'framer-motion';
import { Heart } from 'lucide-react';

const MAX_LIVES = 3;

export default function LivesDisplay({ lives, maxLives = MAX_LIVES }) {
    const isLow = lives === 1;
    const isDead = lives === 0;

    return (
        <div className="flex gap-1.5 items-center">
            {Array.from({ length: maxLives }, (_, i) => {
                const filled = i < lives;
                return (
                    <AnimatePresence key={i} mode="wait">
                        <motion.div
                            key={`${i}-${filled}`}
                            initial={!filled ? { scale: 1.4, opacity: 1 } : { scale: 1, opacity: 1 }}
                            animate={!filled ? { scale: 0.6, opacity: 0.25 } : { scale: 1, opacity: 1 }}
                            transition={{ duration: 0.35, type: 'spring', stiffness: 300 }}
                        >
                            {filled ? (
                                <motion.div
                                    animate={isLow && i === 0 ? {
                                        scale: [1, 1.2, 1],
                                        filter: ['drop-shadow(0 0 4px #ff1a1a)', 'drop-shadow(0 0 10px #ff1a1a)', 'drop-shadow(0 0 4px #ff1a1a)'],
                                    } : {}}
                                    transition={{ duration: 0.8, repeat: Infinity }}
                                >
                                    <Heart
                                        size={20}
                                        fill="#ff1a1a"
                                        className="heart-full"
                                        color="#ff1a1a"
                                    />
                                </motion.div>
                            ) : (
                                <Heart size={20} className="heart-empty" color="#333" />
                            )}
                        </motion.div>
                    </AnimatePresence>
                );
            })}
        </div>
    );
}
