// Input: FrostedShutter, DragHandle
// Output: Draggable warehouse container with magnetic snap-back
// Pos: Warehouse #3 - Free window that can be dragged anywhere

'use client';

import { useState, useRef, useCallback, useLayoutEffect } from 'react';
import { motion, useMotionValue, animate } from 'framer-motion';
import { FrostedShutter } from '../shared/FrostedShutter';
import { DragHandle } from './DragHandle';
import { ScratchPaper } from './ScratchPaper';

export function WarehouseThree() {
    const containerRef = useRef<HTMLDivElement>(null);
    const [isDocked, setIsDocked] = useState(true);
    const [isDragging, setIsDragging] = useState(false);
    const originalRectRef = useRef<DOMRect | null>(null);
    const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

    // 使用 motion values 实现平滑拖拽
    const x = useMotionValue(0);
    const y = useMotionValue(0);

    // 初始化时获取容器尺寸
    useLayoutEffect(() => {
        if (containerRef.current) {
            const rect = containerRef.current.getBoundingClientRect();
            setDimensions({ width: rect.width, height: rect.height });
        }
    }, []);

    // 缓存原始位置
    const captureOriginalPosition = useCallback(() => {
        if (containerRef.current) {
            originalRectRef.current = containerRef.current.getBoundingClientRect();
        }
    }, []);

    // 开始拖拽
    const handlePointerDown = useCallback((e: React.PointerEvent) => {
        e.preventDefault();
        // 不要 stopPropagation，让事件冒泡到 FrostedShutter

        setIsDragging(true);

        // 首次拖拽时捕获原始位置并设置初始坐标
        if (isDocked) {
            captureOriginalPosition();
            if (!originalRectRef.current) return;

            // 设置初始位置为当前 Grid 位置
            x.set(originalRectRef.current.left);
            y.set(originalRectRef.current.top);
            setIsDocked(false);
        }

        // 计算鼠标相对于元素的偏移
        const currentX = x.get() || (originalRectRef.current?.left ?? 0);
        const currentY = y.get() || (originalRectRef.current?.top ?? 0);
        const offsetX = e.clientX - currentX;
        const offsetY = e.clientY - currentY;

        const handlePointerMove = (moveEvent: PointerEvent) => {
            const newX = moveEvent.clientX - offsetX;
            const newY = moveEvent.clientY - offsetY;

            // 限制在视口内
            const width = dimensions.width || 200;
            const height = dimensions.height || 200;
            const maxX = window.innerWidth - width;
            const maxY = window.innerHeight - height;

            x.set(Math.max(0, Math.min(newX, maxX)));
            y.set(Math.max(0, Math.min(newY, maxY)));
        };

        const handlePointerUp = () => {
            setIsDragging(false);
            document.removeEventListener('pointermove', handlePointerMove);
            document.removeEventListener('pointerup', handlePointerUp);

            // 检查是否接近原位置（磁吸归位）
            if (originalRectRef.current) {
                const currentX = x.get();
                const currentY = y.get();
                const origX = originalRectRef.current.left;
                const origY = originalRectRef.current.top;

                const distance = Math.sqrt(
                    Math.pow(currentX - origX, 2) + Math.pow(currentY - origY, 2)
                );

                // 磁吸阈值 60px
                if (distance < 60) {
                    animate(x, origX, { type: 'spring', stiffness: 300, damping: 25 });
                    animate(y, origY, { type: 'spring', stiffness: 300, damping: 25 });

                    setTimeout(() => {
                        setIsDocked(true);
                        originalRectRef.current = null;
                    }, 350);
                }
            }
        };

        document.addEventListener('pointermove', handlePointerMove);
        document.addEventListener('pointerup', handlePointerUp);
    }, [isDocked, captureOriginalPosition, x, y, dimensions]);

    return (
        <>
            {/* 
                始终渲染的容器：
                - Docked 时正常在 Grid 中
                - Undocked 时变成占位符（保持 Grid 布局）
            */}
            <div
                ref={containerRef}
                className={isDocked ? '' : 'rounded-2xl border border-dashed relative'}
                style={{
                    height: isDocked ? 'auto' : dimensions.height,
                    borderColor: isDocked ? 'transparent' : '#E5E0D9',
                    background: isDocked ? 'transparent' : 'rgba(250, 249, 247, 0.3)',
                }}
            >
                {/* Ghost Slot 内的淡化 #03 标签 */}
                {!isDocked && (
                    <div className="absolute top-3 left-3">
                        <div
                            className="px-2.5 py-1 rounded text-sm font-medium border border-dashed"
                            style={{
                                fontFamily: 'var(--font-jetbrains-mono)',
                                background: 'rgba(250, 249, 247, 0.5)',
                                borderColor: '#E5E0D9',
                                color: '#C4BEB5',
                            }}
                        >
                            #03
                        </div>
                    </div>
                )}
                {/* 
                    单一 FrostedShutter 实例：
                    - Docked 时 position: static，正常文档流
                    - Undocked 时 position: fixed，浮动在页面上
                    这样可以避免组件重新挂载，保留 isPressed/isHovered 状态
                */}
                <motion.div
                    style={{
                        position: isDocked ? 'static' : 'fixed',
                        left: isDocked ? 'auto' : x,
                        top: isDocked ? 'auto' : y,
                        zIndex: isDocked ? 'auto' : 9999,
                        width: isDocked ? '100%' : dimensions.width,
                        height: isDocked ? 'auto' : dimensions.height,
                    }}
                >
                    <FrostedShutter
                        number="03"
                        renderContent={(springProgress) => (
                            <div className="relative h-full w-full">
                                {/* 草稿纸 - 绝对定位在顶部，不影响 DragHandle 居中 */}
                                <div className="absolute top-0 left-0 right-0">
                                    <ScratchPaper springProgress={springProgress} />
                                </div>

                                {/* 拖拽按钮区域 - 居中，pointer-events-none 让点击穿透到草稿纸 */}
                                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                    <DragHandle
                                        onPointerDown={handlePointerDown}
                                        isDragging={isDragging}
                                        springProgress={springProgress}
                                    />
                                </div>
                            </div>
                        )}
                    />
                </motion.div>
            </div>
        </>
    );
}
