// Input: theme.config.ts
// Output: Frosted glass panel with refined skeuomorphic details
// Pos: Shared JustUseless component - warehouse container

'use client';

import { motion, useSpring, useTransform } from 'framer-motion';
import { useState, useEffect } from 'react';
import { theme } from '@/../theme.config';

interface FrostedShutterProps {
    number: string;
    children?: React.ReactNode;
    className?: string;
    onOpenChange?: (isOpen: boolean) => void;
    // 用于需要同步动画的子组件，传递 springProgress
    renderContent?: (springProgress: ReturnType<typeof useSpring>) => React.ReactNode;
}

export function FrostedShutter({
    number,
    children,
    className = '',
    onOpenChange,
    renderContent
}: FrostedShutterProps) {
    const [isHovered, setIsHovered] = useState(false);
    const [isPinned, setIsPinned] = useState(false);
    const [isPressed, setIsPressed] = useState(false); // 鼠标在组件内按下
    const [isFocusWithin, setIsFocusWithin] = useState(false); // 子元素有焦点（如 contentEditable）

    const springProgress = useSpring(0, {
        stiffness: theme.frostedShutter.spring.stiffness,
        damping: theme.frostedShutter.spring.damping,
        mass: theme.frostedShutter.spring.mass,
    });

    // 弹簧动画进度：悬停、钉住、按下或子元素有焦点时为1（开启），否则为0（关闭）
    useEffect(() => {
        const isOpen = isHovered || isPinned || isPressed || isFocusWithin;
        springProgress.set(isOpen ? 1 : 0);
        onOpenChange?.(isOpen);
    }, [isHovered, isPinned, isPressed, isFocusWithin, springProgress, onOpenChange]);

    const shutterY = useTransform(springProgress, [0, 1], ['0%', theme.frostedShutter.slideDistance]);
    const handleOpacity = useTransform(springProgress, [0, 1], [1, 0]);
    const pinOpacity = useTransform(springProgress, [0.8, 1], [0, 1]); // 仅在几乎全开时显示 Pin
    const borderOpacity = useTransform(springProgress, [0, 1], [0, 1]);

    const handleMouseEnter = () => {
        setIsHovered(true);
    };

    const handleMouseLeave = () => {
        // 仅在未按下时才响应 mouseleave
        if (!isPressed) {
            setIsHovered(false);
        }
    };

    const handleMouseDown = () => {
        setIsPressed(true);
    };

    // 检测组件挂载时全局鼠标状态（处理拖拽过程中组件重新挂载的情况）
    useEffect(() => {
        // 使用 pointerdown 事件追踪全局按下状态
        const checkMouseState = (e: PointerEvent) => {
            // 如果是 pointerdown 且在此组件内，设置 pressed
            if (e.buttons === 1) {
                setIsPressed(true);
            }
        };

        // 挂载时如果检测到鼠标已按下（通过短暂监听 pointermove）
        const handleInitialMove = (e: PointerEvent) => {
            if (e.buttons === 1) {
                setIsPressed(true);
            }
            window.removeEventListener('pointermove', handleInitialMove);
        };
        window.addEventListener('pointermove', handleInitialMove);

        return () => {
            window.removeEventListener('pointermove', handleInitialMove);
        };
    }, []);

    // 全局监听 mouseup，确保即使鼠标移出组件也能释放
    useEffect(() => {
        const handleMouseUp = () => {
            if (isPressed) {
                setIsPressed(false);
            }
        };
        window.addEventListener('mouseup', handleMouseUp);
        window.addEventListener('pointerup', handleMouseUp);
        return () => {
            window.removeEventListener('mouseup', handleMouseUp);
            window.removeEventListener('pointerup', handleMouseUp);
        };
    }, [isPressed]);

    const handlePinClick = (e: React.MouseEvent) => {
        e.stopPropagation(); // 防止触发其他点击
        setIsPinned(!isPinned);
    };

    return (
        <div
            className={`relative overflow-hidden rounded-xl group ${className}`}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onMouseDown={handleMouseDown}
            onPointerDown={handleMouseDown}
            onFocusCapture={() => setIsFocusWithin(true)}
            onBlurCapture={(e) => {
                // 只有当焦点移出组件时才设置为 false
                if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                    setIsFocusWithin(false);
                }
            }}
            style={{
                height: '220px',
                background: 'linear-gradient(180deg, #FAF9F7 0%, #F5F3F0 100%)',
                border: '1px solid #E8E5E0',
                boxShadow: isHovered || isPinned
                    ? '0 8px 32px rgba(0,0,0,0.06), 0 2px 8px rgba(0,0,0,0.03)'
                    : '0 2px 8px rgba(0,0,0,0.03)',
                transition: 'box-shadow 0.5s ease',
            }}
        >
            {/* 内容区域 - z-index 较低，被卷帘门遮盖 */}
            <div className="absolute inset-0 flex flex-col justify-center items-center" style={{ zIndex: 0 }}>
                {renderContent ? renderContent(springProgress) : children}
            </div>

            {/* 卷帘门 - z-index 较高，遮盖内容区域 */}
            <motion.div
                className="absolute inset-0 cursor-pointer"
                style={{ y: shutterY, zIndex: 1 }}
            >
                <div
                    className="absolute inset-0 flex flex-col"
                    style={{
                        background: 'linear-gradient(180deg, rgba(255,255,255,0.8) 0%, rgba(250,249,247,0.7) 100%)',
                        backdropFilter: 'blur(6px)',
                        WebkitBackdropFilter: 'blur(6px)',
                    }}
                >
                    {/* 顶部高光边 */}
                    <div
                        className="h-px w-full"
                        style={{ background: 'linear-gradient(90deg, transparent 5%, rgba(255,255,255,0.95) 50%, transparent 95%)' }}
                    />

                    {/* 卷帘横纹 */}
                    <div className="flex-1 flex flex-col justify-evenly pt-9 pb-0">
                        {[...Array(5)].map((_, i) => (
                            <div key={i} className="relative mx-3">
                                <div className="h-px w-full" style={{ background: 'rgba(0,0,0,0.02)' }} />
                                <div className="h-px w-full" style={{ background: 'rgba(255,255,255,0.5)' }} />
                            </div>
                        ))}
                    </div>

                    {/* 编号标签 */}
                    <div className="absolute top-3 left-3">
                        <div
                            className="px-2.5 py-1 rounded text-sm font-medium"
                            style={{
                                fontFamily: 'var(--font-jetbrains-mono)',
                                background: 'linear-gradient(180deg, #FFFFFF 0%, #F8F7F5 100%)',
                                /*boxShadow: '0 1px 3px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.9)',*/
                                border: '1px solid rgba(0,0,0,0.06)',
                                color: '#8A8279',
                            }}
                        >
                            #{number}
                        </div>
                    </div>

                    {/* 底部把手区域 */}
                    <div className="h-6 flex items-center justify-center relative mt-1">
                        <div className="absolute inset-x-0 top-0 h-px" style={{ background: 'rgba(0,0,0,0.05)' }} />

                        {/* 把手 (常态显示) */}
                        <motion.div
                            className="w-10 h-0.5 rounded-full absolute"
                            style={{
                                opacity: handleOpacity,
                                background: 'linear-gradient(180deg, #D0CBC4 0%, #C0BAB2 100%)',
                                boxShadow: '0 1px 1px rgba(0,0,0,0.08)',
                            }}
                        />

                        {/* Pin 按钮 (悬停态显示) */}
                        <motion.div
                            className="absolute flex items-center justify-center cursor-pointer pointer-events-auto translate-y-[12.5px] group/pin"
                            onClick={handlePinClick}
                            data-hoverable="true"
                            style={{
                                opacity: pinOpacity,
                                width: '20px',
                                height: '20px'
                            }}
                        >
                            {/* 内部旋转短线 */}
                            <motion.div
                                className="w-[10px] h-[1px] bg-[rgba(0,0,0,0.08)] group-hover/pin:bg-[rgba(0,0,0,0.25)] transition-colors duration-200"
                                animate={{ rotate: isPinned ? 0 : -45 }}
                                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                            />
                        </motion.div>
                    </div>

                    <motion.div
                        className="flex w-full items-center"
                        style={{
                            opacity: borderOpacity,
                        }}
                    >
                        <div className="h-px flex-1" style={{ background: 'rgba(0,0,0,0.08)' }} />
                        <div className="w-[10px] h-px bg-transparent" />
                        <div className="h-px flex-1" style={{ background: 'rgba(0,0,0,0.08)' }} />
                    </motion.div>
                </div>
            </motion.div>
        </div>
    );
}

export default FrostedShutter;
