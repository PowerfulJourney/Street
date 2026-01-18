// Input: isOpen (from FrostedShutter state)
// Output: Skeuomorphic scratch paper for jotting notes
// Pos: Internal component of WarehouseThree

'use client';

import { useState } from 'react';
import { motion, MotionValue, useTransform } from 'framer-motion';

interface ScratchPaperProps {
    springProgress: MotionValue<number>;
}

export function ScratchPaper({ springProgress }: ScratchPaperProps) {
    const [content, setContent] = useState('');

    // 纸张从顶部落下的动画
    // progress 0 = 关闭（纸张在上方隐藏），1 = 打开（纸张落下）
    const paperY = useTransform(springProgress, [0, 1], [-80, 12]);
    const paperOpacity = useTransform(springProgress, [0, 0.3, 1], [0, 0.5, 1]);
    const paperScale = useTransform(springProgress, [0, 1], [0.9, 1]);

    return (
        <motion.div
            className="relative w-full px-3 mt-2 mb-1"
            style={{
                y: paperY,
                opacity: paperOpacity,
                scale: paperScale,
            }}
        >
            {/* 纸张主体 */}
            <div
                className="relative rounded-lg overflow-hidden"
                style={{
                    // 纸张纹理背景
                    background: 'linear-gradient(180deg, #FEFDFB 0%, #FAF8F5 100%)',
                    // 多层阴影模拟纸张厚度
                    boxShadow: `
                        0 1px 2px rgba(0,0,0,0.04),
                        0 2px 4px rgba(0,0,0,0.03),
                        0 4px 8px rgba(0,0,0,0.02),
                        inset 0 1px 0 rgba(255,255,255,0.8)
                    `,
                    border: '1px solid rgba(0,0,0,0.04)',
                }}
            >
                {/* 顶部撕边效果 - 已移除 */}

                {/* 横线装饰 */}
                <div className="absolute inset-x-3 top-8 bottom-2 pointer-events-none">
                    {[...Array(5)].map((_, i) => (
                        <div
                            key={i}
                            className="h-px w-full mb-5.5"
                            style={{
                                background: 'rgba(200, 195, 185, 0.2)',
                            }}
                        />
                    ))}
                </div>

                {/* 可编辑内容区域 */}
                <div
                    contentEditable
                    suppressContentEditableWarning
                    className="relative px-3 py-2 min-h-[136px] max-h-[136px] overflow-y-auto text-sm leading-relaxed outline-none"
                    style={{
                        fontFamily: 'var(--font-jetbrains-mono)',
                        color: '#5C5650',
                        caretColor: '#A8967A',
                    }}
                    onInput={(e) => setContent(e.currentTarget.textContent || '')}
                    data-placeholder="借你张草稿纸用..."
                />

                {/* Placeholder 样式 */}
                {!content && (
                    <div
                        className="absolute left-3 top-3 text-sm pointer-events-none select-none"
                        style={{
                            fontFamily: 'var(--font-jetbrains-mono)',
                            color: '#C4BEB5',
                        }}
                    >
                        借你张草稿纸用...
                    </div>
                )}

                {/* 右下角纸张卷角效果 */}
                <div
                    className="absolute bottom-0 right-0 w-4 h-4"
                    style={{
                        background: 'linear-gradient(135deg, transparent 50%, rgba(0,0,0,0.03) 50%)',
                    }}
                />
            </div>
        </motion.div>
    );
}
