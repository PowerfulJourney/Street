// Input: Drag handle trigger for WarehouseThree
// Output: A small grip button with animated concentric ring decorations
// Pos: Internal component of WarehouseThree

'use client';

import { forwardRef, useRef, useEffect, useState } from 'react';
import { motion, MotionValue, useTransform, useMotionValue, useSpring } from 'framer-motion';
import { theme } from '@/../theme.config';
import { warehouse03Config } from './config';

interface DragHandleProps {
    onPointerDown: (e: React.PointerEvent) => void;
    isDragging: boolean;
    springProgress?: MotionValue<number>; // 用于同步开启态动画
}

// 同心圆角矩形装饰配置
const RINGS = [
    { size: 72, color: theme.colors.vibrant[3], radius: 28, opacityMult: 1.0, blur: 4, stiffness: 800 },
    { size: 84, color: theme.colors.vibrant[1], radius: 36, opacityMult: 0.9, blur: 8, stiffness: 400 },
    { size: 120, color: theme.colors.vibrant[6], radius: 48, opacityMult: 0.7, blur: 12, stiffness: 200 },
    { size: 144, color: theme.colors.vibrant[5], radius: 64, opacityMult: 0.4, blur: 16, stiffness: 100 },
    { size: 172, color: theme.colors.vibrant[8], radius: 72, opacityMult: 0.2, blur: 24, stiffness: 80 },
];

// 单个装饰圆环
function Ring({
    ring,
    isDragging,
    calculateGradient
}: {
    ring: typeof RINGS[number];
    isDragging: boolean;
    calculateGradient: (color: string, opacityMult: number) => string;
}) {
    const scale = useSpring(1, {
        stiffness: ring.stiffness,
        damping: 25,
    });

    useEffect(() => {
        scale.set(isDragging ? 0 : 1);
    }, [isDragging, scale]);

    return (
        <motion.div
            className="absolute"
            style={{
                width: ring.size,
                height: ring.size,
                borderRadius: ring.radius,
                background: calculateGradient(ring.color, ring.opacityMult),
                filter: ring.blur > 0 ? `blur(${ring.blur}px)` : 'none',
                scale,
            }}
        />
    );
}

export const DragHandle = forwardRef<HTMLButtonElement, DragHandleProps>(
    function DragHandle({ onPointerDown, isDragging, springProgress }, ref) {
        const containerRef = useRef<HTMLDivElement>(null);
        const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

        // 创建默认的 motion value 作为 fallback
        const fallbackProgress = useMotionValue(0);
        const activeProgress = springProgress || fallbackProgress;

        // 开启态动画：下移 + 缩小
        const translateY = useTransform(activeProgress, [0, 1], [0, warehouse03Config.dragHandle.openTranslateY]);
        const scale = useTransform(activeProgress, [0, 1], [1, warehouse03Config.dragHandle.openScale]);
        // 装饰圆环透明度：开启时淡出
        const ringsOpacity = useTransform(activeProgress, [0, 1], [1, 0.2]);

        // 追踪鼠标位置（用于渐变方向）
        useEffect(() => {
            const handleMouseMove = (e: MouseEvent) => {
                setMousePos({ x: e.clientX, y: e.clientY });
            };
            window.addEventListener('mousemove', handleMouseMove);
            return () => window.removeEventListener('mousemove', handleMouseMove);
        }, []);

        // 计算渐变方向和样式
        const calculateGradient = (color: string, opacityMult: number): string => {
            if (!containerRef.current) {
                return `linear-gradient(135deg, ${color}99 0%, ${color}33 100%)`;
            }

            const rect = containerRef.current.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;

            const angle = Math.atan2(mousePos.y - centerY, mousePos.x - centerX);
            const angleDeg = (angle * 180 / Math.PI) + 90 + 180;

            const distance = Math.sqrt(
                Math.pow(mousePos.x - centerX, 2) + Math.pow(mousePos.y - centerY, 2)
            );
            const maxDistance = Math.max(window.innerWidth, window.innerHeight);
            const normalizedDist = Math.min(distance / maxDistance, 1);

            const nearOpacity = Math.round((0.6 - normalizedDist * 0.2) * opacityMult * 255).toString(16).padStart(2, '0');
            const farOpacity = Math.round((0.2 + normalizedDist * 0.1) * opacityMult * 255).toString(16).padStart(2, '0');

            return `linear-gradient(${angleDeg}deg, ${color}${nearOpacity} 0%, ${color}${farOpacity} 100%)`;
        };

        return (
            <motion.div
                ref={containerRef}
                className="relative flex items-center justify-center pointer-events-auto"
                style={{ y: translateY }}
            >
                {/* 同心圆角矩形装饰 */}
                <motion.div
                    className="absolute inset-0 flex items-center justify-center pointer-events-none"
                    style={{ zIndex: 0, opacity: ringsOpacity }}
                >
                    {RINGS.map((ring, index) => (
                        <Ring
                            key={index}
                            ring={ring}
                            isDragging={isDragging}
                            calculateGradient={calculateGradient}
                        />
                    ))}
                </motion.div>

                {/* 实际的拖拽按钮 */}
                <motion.button
                    ref={ref}
                    onPointerDown={onPointerDown}
                    data-hoverable="true"
                    className="group relative flex items-center justify-center w-10 h-10 rounded-lg transition-colors duration-200"
                    style={{
                        scale: scale,
                        zIndex: 1,
                        background: isDragging
                            ? 'linear-gradient(135deg, #E8E4DE 0%, #DDD8D0 100%)'
                            : 'linear-gradient(135deg, #F5F3F0 0%, #EBE8E3 100%)',
                        boxShadow: isDragging
                            ? 'inset 0 1px 2px rgba(0,0,0,0.08)'
                            : '0 1px 3px rgba(0,0,0,0.04), inset 0 1px 0 rgba(255,255,255,0.6)',
                        cursor: isDragging ? 'grabbing' : 'grab',
                        touchAction: 'none',
                    }}
                >
                    {/* 抓握纹理 - 6个小点 */}
                    <div className="grid grid-cols-2 gap-1">
                        {[...Array(6)].map((_, i) => (
                            <div
                                key={i}
                                className="w-1 h-1 rounded-full transition-colors duration-200"
                                style={{
                                    background: isDragging ? '#A89F94' : '#C4BEB5',
                                }}
                            />
                        ))}
                    </div>
                </motion.button>
            </motion.div>
        );
    }
);
