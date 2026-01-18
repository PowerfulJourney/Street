// Input: theme.config.ts
// Output: Minimal hanging sign with premium finish
// Pos: Core DivingAlbum visual element

'use client';

import { motion, useSpring, useTransform, useMotionValue } from 'framer-motion';
import { useState, useEffect } from 'react';

interface HangingSignProps {
    title: string;
    onClick?: () => void;
}

export function HangingSign({ title, onClick }: HangingSignProps) {
    const [isHovered, setIsHovered] = useState(false);
    const rotation = useMotionValue(0);
    const springRotation = useSpring(rotation, { stiffness: 100, damping: 12, mass: 1 });

    useEffect(() => {
        if (!isHovered) {
            const interval = setInterval(() => {
                rotation.set((Math.random() - 0.5) * 1.5);
            }, 3000);
            return () => clearInterval(interval);
        }
    }, [isHovered, rotation]);

    const handleMouseEnter = () => {
        setIsHovered(true);
        rotation.set((Math.random() - 0.5) * 4);
    };

    const handleMouseLeave = () => {
        setIsHovered(false);
        rotation.set(0);
    };

    const leftRopeRotation = useTransform(springRotation, r => r * 0.7);
    const rightRopeRotation = useTransform(springRotation, r => r * 1.3);

    return (
        <div
            className="relative flex flex-col items-center cursor-pointer"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onClick={onClick}
        >
            {/* 固定点 */}
            <div className="flex gap-20">
                <div
                    className="w-2 h-2 rounded-full"
                    style={{
                        background: 'linear-gradient(180deg, #D5D0C8 0%, #C4BEB5 100%)',
                        boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                    }}
                />
                <div
                    className="w-2 h-2 rounded-full"
                    style={{
                        background: 'linear-gradient(180deg, #D5D0C8 0%, #C4BEB5 100%)',
                        boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                    }}
                />
            </div>

            {/* 绳子 */}
            <div className="relative flex gap-20">
                <motion.div
                    className="w-px h-8 origin-top"
                    style={{
                        rotate: leftRopeRotation,
                        background: 'linear-gradient(180deg, #C4BEB5 0%, #B5AFA5 100%)',
                    }}
                />
                <motion.div
                    className="w-px h-8 origin-top"
                    style={{
                        rotate: rightRopeRotation,
                        background: 'linear-gradient(180deg, #C4BEB5 0%, #B5AFA5 100%)',
                    }}
                />
            </div>

            {/* 招牌 */}
            <motion.div
                className="-mt-px relative"
                style={{
                    rotate: springRotation,
                    transformOrigin: 'top center',
                }}
            >
                <div
                    className="px-6 py-4 rounded-xl relative overflow-hidden"
                    style={{
                        background: 'linear-gradient(180deg, #FFFFFF 0%, #FDFCFA 100%)',
                        border: '1px solid #E8E5E0',
                        boxShadow: isHovered
                            ? '0 8px 24px rgba(0,0,0,0.06), 0 2px 6px rgba(0,0,0,0.03)'
                            : '0 4px 12px rgba(0,0,0,0.04), 0 1px 3px rgba(0,0,0,0.02)',
                        transition: 'box-shadow 0.3s ease',
                    }}
                >
                    {/* 顶部高光 */}
                    <div
                        className="absolute top-0 left-0 right-0 h-px"
                        style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.9), transparent)' }}
                    />

                    <span
                        className="text-lg font-medium"
                        style={{
                            color: '#3D3833',
                            textShadow: '0 1px 0 rgba(255,255,255,0.5)',
                        }}
                    >
                        {title}
                    </span>
                </div>
            </motion.div>
        </div>
    );
}

export default HangingSign;
