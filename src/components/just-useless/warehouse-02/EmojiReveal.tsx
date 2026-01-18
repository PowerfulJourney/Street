// Input: theme.config.ts
// Output: Random emoji reveal component with pull-up animation
// Pos: #2 warehouse content - emoji diffusion effect

'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { theme } from '@/../theme.config';

// 使用共享色板
const vibrantColors = theme.colors.vibrant;

// 随机emoji列表
const emojis = ['🌸', '🌊', '🌈', '⭐', '🎨', '🎭', '🎪', '🌙', '☀️', '🦋', '🌺', '🍀', '🎵', '💫', '✨', '🔮', '🎈', '🌻', '🍃', '🌷'];

interface EmojiRevealProps {
    className?: string;
}

export function EmojiReveal({ className = '' }: EmojiRevealProps) {
    const [currentEmoji, setCurrentEmoji] = useState('');
    const [bgColor, setBgColor] = useState<string>(vibrantColors[0]);
    const [key, setKey] = useState(0);

    // 随机选择emoji和颜色
    const randomize = () => {
        const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)];
        const randomColor = vibrantColors[Math.floor(Math.random() * vibrantColors.length)];

        setCurrentEmoji(randomEmoji);
        setBgColor(randomColor);
        setKey(prev => prev + 1);
    };

    // 初始化
    useEffect(() => {
        randomize();
    }, []);

    return (
        <div
            className={`relative w-full h-full flex items-center justify-center ${className}`}
            onMouseEnter={randomize}
        >
            {/* 弥散渐变背景 */}
            <motion.div
                key={`bg-${key}`}
                className="absolute inset-0 rounded-lg"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4 }}
                style={{
                    background: `radial-gradient(circle at center, ${bgColor}40 0%, ${bgColor}20 40%, transparent 70%)`,
                }}
            />

            {/* Emoji */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={`emoji-${key}`}
                    className="relative text-4xl select-none"
                    initial={{ opacity: 0, y: 20, scale: 0.5 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.8 }}
                    transition={{
                        type: 'spring',
                        stiffness: 400,
                        damping: 20,
                    }}
                >
                    {currentEmoji}
                </motion.div>
            </AnimatePresence>

            {/* 光晕效果 */}
            <motion.div
                key={`glow-${key}`}
                className="absolute w-16 h-16 rounded-full pointer-events-none"
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.6 }}
                transition={{ duration: 0.3 }}
                style={{
                    background: `radial-gradient(circle, ${bgColor}60 0%, transparent 70%)`,
                    filter: 'blur(8px)',
                }}
            />
        </div>
    );
}

export default EmojiReveal;
