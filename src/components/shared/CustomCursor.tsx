'use client';

import { useEffect, useState, useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

/**
 * 全局自定义光标组件
 * - 常态: 12x12px 实心圆
 * - Hover态: 12x12px 空心圆 + 8x8px 实心圆
 * - Typing态: 2x12px 矩形 (文本输入时)
 * - 使用主题色 #A8967A 和反白效果
 */
export function CustomCursor() {
    const [isHovering, setIsHovering] = useState(false);
    const [isTyping, setIsTyping] = useState(false);
    const [isVisible, setIsVisible] = useState(false);
    const cursorRef = useRef<HTMLDivElement>(null);

    // 使用 MotionValue 实现零延迟跟随 (完全跟手)
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);

    // 内圆大小动画 (无回弹)
    const innerScale = useSpring(1, { stiffness: 800, damping: 60 });

    // 外圈透明度动画 (无回弹)
    const ringOpacity = useSpring(0, { stiffness: 800, damping: 60 });

    // Typing 光标透明度
    const typingOpacity = useSpring(0, { stiffness: 800, damping: 60 });

    // 预先定义所有 useTransform hooks (顶层调用，符合 Rules of Hooks)
    const innerSize = useTransform(innerScale, (s) => s * 16);
    const innerOffset = useTransform(innerSize, (s) => -s / 2);

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            mouseX.set(e.clientX);
            mouseY.set(e.clientY);
            if (!isVisible) setIsVisible(true);
        };

        // 也监听 pointermove，确保拖拽时光标也能跟随
        const handlePointerMove = (e: PointerEvent) => {
            mouseX.set(e.clientX);
            mouseY.set(e.clientY);
        };

        const handleMouseEnter = () => setIsVisible(true);
        const handleMouseLeave = () => setIsVisible(false);

        // 检测可 hover 元素和可输入元素
        const handleElementHover = (e: MouseEvent) => {
            const target = e.target as HTMLElement;

            // 检测是否为可输入元素（contentEditable, input, textarea）
            const isTextEditable = target.isContentEditable ||
                target.tagName === 'TEXTAREA' ||
                (target.tagName === 'INPUT' && ['text', 'password', 'email', 'search', 'url', 'tel'].includes((target as HTMLInputElement).type));

            if (isTextEditable) {
                setIsTyping(true);
                setIsHovering(false);
            } else {
                const isInteractive = target.closest('a, button, [role="button"], input, select, [data-hoverable]');
                setIsHovering(!!isInteractive);
                setIsTyping(false); // 只要移出文字编辑区，立即取消 typing 态
            }
        };



        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('pointermove', handlePointerMove);
        window.addEventListener('mouseover', handleElementHover);
        document.addEventListener('mouseenter', handleMouseEnter);
        document.addEventListener('mouseleave', handleMouseLeave);

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('pointermove', handlePointerMove);
            window.removeEventListener('mouseover', handleElementHover);
            document.removeEventListener('mouseenter', handleMouseEnter);
            document.removeEventListener('mouseleave', handleMouseLeave);
        };
    }, [mouseX, mouseY, isVisible]);

    // 响应状态变化
    useEffect(() => {
        if (isTyping) {
            // Typing 态：显示矩形光标，隐藏其他
            innerScale.set(0);
            ringOpacity.set(0);
            typingOpacity.set(1);
        } else if (isHovering) {
            // Hover 态
            innerScale.set(0.375);
            ringOpacity.set(1);
            typingOpacity.set(0);
        } else {
            // 常态
            innerScale.set(1);
            ringOpacity.set(0);
            typingOpacity.set(0);
        }
    }, [isHovering, isTyping, innerScale, ringOpacity, typingOpacity]);

    if (!isVisible) return null;

    return (
        <motion.div
            ref={cursorRef}
            className="fixed pointer-events-none z-[9999]"
            style={{
                x: mouseX,
                y: mouseY,
                translateX: '-50%',
                translateY: '-50%',
                mixBlendMode: 'difference',
            }}
        >
            {/* 外圈 (hover态显示) */}
            <motion.div
                className="absolute rounded-full border-[1.5px]"
                style={{
                    width: 16,
                    height: 16,
                    borderColor: '#A8967A',
                    opacity: ringOpacity,
                    left: -8,
                    top: -8,
                }}
            />

            {/* 内圆 */}
            <motion.div
                className="absolute rounded-full"
                style={{
                    width: innerSize,
                    height: innerSize,
                    backgroundColor: '#A8967A',
                    left: innerOffset,
                    top: innerOffset,
                }}
            />

            {/* Typing 光标 (2x12px 矩形) */}
            <motion.div
                className="absolute"
                style={{
                    width: 2,
                    height: 20,
                    backgroundColor: '#A8967A',
                    opacity: typingOpacity,
                    left: -1,
                    top: -6,
                }}
            />
        </motion.div>
    );
}
