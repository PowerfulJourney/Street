// Input: theme.config.ts
// Output: Interactive escape button - never catchable ghost
// Pos: #1 warehouse content - escape interaction

'use client';

import { motion, useMotionValue, useSpring, animate } from 'framer-motion';
import { useState, useRef, useEffect, useCallback } from 'react';
// 引入 theme 以获取高饱和度色板
import { theme } from '@/../theme.config';

// 限定的粉红系色板
const ghostColors = ['#FF6B6B', '#F38181', '#FD79A8', '#AA96DA'];

// 背景按钮 Emoji 列表
const backgroundEmojis = ['🍬', '🎈', '🎀', '🌸', '🍭', '🍧', '🦄', '💒', '💘'];

interface DecorationRect {
    id: number;
    color: string;
    emoji: string;
}

interface GhostButtonProps {
    children?: React.ReactNode;
    onCatch?: () => void;
    className?: string;
    isOpen?: boolean; // 新增：感知卷帘门状态
}

export function GhostButton({
    className = '',
    isOpen = false
}: GhostButtonProps) {
    // 使用固定初始颜色避免 SSR hydration 错误
    const [currentColor, setCurrentColor] = useState<string>(ghostColors[0]);
    const [isEscaping, setIsEscaping] = useState(false);
    const [isCaught, setIsCaught] = useState(false);
    const [decorations, setDecorations] = useState<DecorationRect[]>([]);

    const buttonRef = useRef<HTMLButtonElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const lastEscapeTime = useRef(0);

    // 客户端挂载后初始化：生成9个随机样式的背景按钮
    useEffect(() => {
        setCurrentColor(ghostColors[Math.floor(Math.random() * ghostColors.length)]);

        const rects: DecorationRect[] = [];
        const vibrantColors = theme.colors.vibrant;

        // 生成 3x3 Grid 的装饰，只需保存不需要坐标，直接 Grid 布局
        for (let i = 0; i < 9; i++) {
            rects.push({
                id: i,
                color: vibrantColors[Math.floor(Math.random() * vibrantColors.length)],
                emoji: backgroundEmojis[Math.floor(Math.random() * backgroundEmojis.length)]
            });
        }
        setDecorations(rects);
    }, []);

    const x = useMotionValue(0);
    const y = useMotionValue(0);

    // 监听卷帘门状态：控制幽灵按钮的显隐和位置重置
    useEffect(() => {
        if (!buttonRef.current || !containerRef.current) return;

        if (isOpen) {
            // 悬停态：恢复可见
            animate(buttonRef.current, { opacity: 1 }, { duration: 0.3 });
        } else {
            // 常态：
            // 1. 立即隐身 (opacity -> 0)
            // 2. 然后移动到新位置
            animate(buttonRef.current, { opacity: 0 }, { duration: 0 }).then(() => {
                // 随机选择一个 Grid 位置 (0-8)
                const gridIndex = Math.floor(Math.random() * 9);
                const row = Math.floor(gridIndex / 3);
                const col = gridIndex % 3;

                // 3x3 Grid, 间距 gap-4 (16px), 按钮尺寸 w-16 (64px) h-10 (40px)
                const gapX = 80;
                const gapY = 56;

                const offsetX = (col - 1) * gapX;
                const offsetY = (row - 1) * gapY;

                x.set(offsetX);
                y.set(offsetY);

                // 重置状态
                setIsCaught(false);
                setIsEscaping(false);
            });
        }
    }, [isOpen, x, y]);

    const springX = useSpring(x, { stiffness: 120, damping: 18, mass: 1.2 });
    const springY = useSpring(y, { stiffness: 120, damping: 18, mass: 1.2 });

    // 固定检测半径 (5 × 4px = 20px -> 扩大到 50px 以确保灵敏度)
    const DETECTION_RADIUS = 54;

    // 随机获取一个不同的颜色
    const getRandomColor = useCallback(() => {
        const availableColors = ghostColors.filter(c => c !== currentColor);
        return availableColors[Math.floor(Math.random() * availableColors.length)];
    }, [currentColor]);

    // 在70%范围内随机选择落点，确保移动距离至少20px
    const getRandomPosition = useCallback((containerRect: DOMRect, buttonRect: DOMRect) => {
        const padding = 15;
        const rangeScale = 0.7; // 60%的橱窗范围
        const maxX = (containerRect.width / 2 - buttonRect.width / 2 - padding) * rangeScale;
        const maxY = (containerRect.height / 2 - buttonRect.height / 2 - padding) * rangeScale;
        const minDistance = 24; // 最小移动距离

        const currentX = x.get();
        const currentY = y.get();

        let randomX: number;
        let randomY: number;
        let attempts = 0;

        // 尝试生成一个距离当前位置至少16px的新位置
        do {
            randomX = (Math.random() * 2 - 1) * maxX;
            randomY = (Math.random() * 2 - 1) * maxY;
            attempts++;
        } while (
            Math.sqrt(Math.pow(randomX - currentX, 2) + Math.pow(randomY - currentY, 2)) < minDistance &&
            attempts < 10
        );

        return { x: randomX, y: randomY };
    }, [x, y]);

    // 触发逃离逻辑
    const triggerEscape = useCallback(() => {
        if (!buttonRef.current || !containerRef.current) return;

        lastEscapeTime.current = Date.now();
        setIsEscaping(true);
        setCurrentColor(getRandomColor());

        const buttonRect = buttonRef.current.getBoundingClientRect();
        const containerRect = containerRef.current.getBoundingClientRect();

        const randomPos = getRandomPosition(containerRect, buttonRect);
        x.set(randomPos.x);
        y.set(randomPos.y);

        setTimeout(() => setIsEscaping(false), 300);
    }, [getRandomColor, getRandomPosition, x, y]);

    const escape = useCallback((mouseX: number, mouseY: number) => {
        if (!buttonRef.current || !containerRef.current || isEscaping || isCaught) return;

        // 节流
        const now = Date.now();
        if (now - lastEscapeTime.current < 300) return;

        const buttonRect = buttonRef.current.getBoundingClientRect();

        const buttonCenterX = buttonRect.left + buttonRect.width / 2;
        const buttonCenterY = buttonRect.top + buttonRect.height / 2;

        const distance = Math.sqrt(
            Math.pow(mouseX - buttonCenterX, 2) +
            Math.pow(mouseY - buttonCenterY, 2)
        );

        if (distance < DETECTION_RADIUS) {
            triggerEscape();
        }
    }, [isEscaping, isCaught, triggerEscape]);

    // 点击处理：捕获或释放
    const handleClick = useCallback((e: React.MouseEvent) => {
        e.stopPropagation();
        if (isCaught) {
            setIsCaught(false);
            // 释放后立即逃离
            triggerEscape();
        } else {
            setIsCaught(true);
        }
    }, [isCaught, triggerEscape]);

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => escape(e.clientX, e.clientY);
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, [escape]);

    return (
        <div ref={containerRef} className="relative w-full h-full min-h-[120px] flex items-center justify-center overflow-hidden">
            {/* 背景装饰矩形 - 3x3 Grid */}
            <div className={`grid grid-cols-3 gap-4 absolute transition-opacity duration-300 ${isOpen ? 'opacity-0' : 'opacity-100'}`}>
                {decorations.map(rect => (
                    <div
                        key={rect.id}
                        className="w-16 h-10 rounded-lg flex items-center justify-center text-xl select-none"
                        style={{
                            backgroundColor: rect.color,
                            opacity: 0.5,
                        }}
                    >
                        {rect.emoji}
                    </div>
                ))}
            </div>

            <motion.button
                ref={buttonRef}
                onClick={handleClick}
                className={`
                    w-16 h-10 rounded-lg text-base font-medium flex items-center justify-center
                    shadow-md cursor-pointer transition-colors
                    border-2 border-white/25
                    ${className}
                `}
                style={{
                    x: springX,
                    y: springY,
                    backgroundColor: currentColor,
                    color: '#FFFFFF',
                    fontFamily: 'var(--font-jetbrains-mono)',
                }}
            >
                {isCaught ? '😶‍🌫️' : '👻'}
            </motion.button>
        </div>
    );
}

export default GhostButton;
