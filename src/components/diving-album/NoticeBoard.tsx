// Input: theme.config.ts
// Output: Notice board with premium gradients
// Pos: DivingAlbum info display

'use client';

import { motion, useSpring, useTransform } from 'framer-motion';
import { useState, useEffect } from 'react';

interface LogicNode {
    label: string;
    type: 'problem' | 'insight' | 'solution';
}

interface NoticeBoardProps {
    nodes?: LogicNode[];
    isVisible?: boolean;
}

const defaultNodes: LogicNode[] = [
    { label: 'Problem', type: 'problem' },
    { label: 'Insight', type: 'insight' },
    { label: 'Solution', type: 'solution' },
];

export function NoticeBoard({ nodes = defaultNodes, isVisible = true }: NoticeBoardProps) {
    const [activeIndex, setActiveIndex] = useState(-1);

    const dropProgress = useSpring(isVisible ? 1 : 0, { stiffness: 220, damping: 20, mass: 1 });
    const y = useTransform(dropProgress, [0, 1], [-40, 0]);
    const opacity = useTransform(dropProgress, [0, 0.3, 1], [0, 0.5, 1]);

    useEffect(() => {
        if (isVisible) {
            nodes.forEach((_, index) => {
                setTimeout(() => setActiveIndex(index), 300 + index * 250);
            });
        } else {
            setActiveIndex(-1);
        }
    }, [isVisible, nodes]);

    const getNodeGradient = (type: LogicNode['type'], active: boolean) => {
        if (!active) return 'transparent';
        switch (type) {
            case 'problem': return 'linear-gradient(135deg, rgba(168,150,122,0.08) 0%, rgba(168,150,122,0.15) 100%)';
            case 'insight': return 'linear-gradient(135deg, rgba(139,115,85,0.08) 0%, rgba(139,115,85,0.15) 100%)';
            case 'solution': return 'linear-gradient(135deg, rgba(107,83,68,0.08) 0%, rgba(107,83,68,0.15) 100%)';
        }
    };

    const getNodeColor = (type: LogicNode['type']) => {
        switch (type) {
            case 'problem': return '#A8967A';
            case 'insight': return '#8B7355';
            case 'solution': return '#6B5344';
        }
    };

    return (
        <motion.div style={{ y, opacity }}>
            <div
                className="p-5 rounded-xl relative overflow-hidden"
                style={{
                    background: 'linear-gradient(180deg, #FFFFFF 0%, #FDFCFA 100%)',
                    border: '1px solid #EBE8E3',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.04)',
                }}
            >
                {/* 顶部高光 */}
                <div
                    className="absolute top-0 left-0 right-0 h-px"
                    style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.9), transparent)' }}
                />

                <div className="flex flex-col items-center gap-3">
                    {nodes.map((node, index) => (
                        <motion.div
                            key={index}
                            className="px-5 py-2 rounded-lg text-center text-sm font-medium relative overflow-hidden"
                            initial={{ opacity: 0.3 }}
                            animate={{ opacity: activeIndex >= index ? 1 : 0.3 }}
                            style={{
                                color: activeIndex >= index ? getNodeColor(node.type) : '#C4BEB5',
                                background: getNodeGradient(node.type, activeIndex >= index),
                                border: activeIndex >= index ? `1px solid ${getNodeColor(node.type)}20` : '1px solid transparent',
                            }}
                        >
                            {/* 节点高光 */}
                            {activeIndex >= index && (
                                <div
                                    className="absolute top-0 left-0 right-0 h-px"
                                    style={{ background: `linear-gradient(90deg, transparent, ${getNodeColor(node.type)}30, transparent)` }}
                                />
                            )}
                            {node.label}
                        </motion.div>
                    ))}
                </div>
            </div>
        </motion.div>
    );
}

export default NoticeBoard;
