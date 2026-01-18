'use client';

import { useEffect, useRef, useState } from 'react';
import { theme } from '@/../theme.config';

// ============================================
// Simplex Noise 实现 (简化版)
// ============================================
class SimplexNoise {
    private perm: number[] = [];

    constructor(seed = Math.random() * 10000) {
        const p = [];
        for (let i = 0; i < 256; i++) p[i] = i;
        let n = 256;
        let random = () => {
            seed = (seed * 9301 + 49297) % 233280;
            return seed / 233280;
        };
        while (n > 1) {
            const k = Math.floor(random() * n);
            n--;
            [p[n], p[k]] = [p[k], p[n]];
        }
        for (let i = 0; i < 512; i++) this.perm[i] = p[i & 255];
    }

    noise2D(x: number, y: number): number {
        const F2 = 0.5 * (Math.sqrt(3) - 1);
        const G2 = (3 - Math.sqrt(3)) / 6;

        const s = (x + y) * F2;
        const i = Math.floor(x + s);
        const j = Math.floor(y + s);
        const t = (i + j) * G2;

        const X0 = i - t;
        const Y0 = j - t;
        const x0 = x - X0;
        const y0 = y - Y0;

        const i1 = x0 > y0 ? 1 : 0;
        const j1 = x0 > y0 ? 0 : 1;

        const x1 = x0 - i1 + G2;
        const y1 = y0 - j1 + G2;
        const x2 = x0 - 1 + 2 * G2;
        const y2 = y0 - 1 + 2 * G2;

        const ii = i & 255;
        const jj = j & 255;

        const grad = (hash: number, x: number, y: number) => {
            const h = hash & 7;
            const u = h < 4 ? x : y;
            const v = h < 4 ? y : x;
            return ((h & 1) ? -u : u) + ((h & 2) ? -2 * v : 2 * v);
        };

        let n0 = 0, n1 = 0, n2 = 0;
        let t0 = 0.5 - x0 * x0 - y0 * y0;
        if (t0 >= 0) {
            t0 *= t0;
            n0 = t0 * t0 * grad(this.perm[ii + this.perm[jj]], x0, y0);
        }

        let t1 = 0.5 - x1 * x1 - y1 * y1;
        if (t1 >= 0) {
            t1 *= t1;
            n1 = t1 * t1 * grad(this.perm[ii + i1 + this.perm[jj + j1]], x1, y1);
        }

        let t2 = 0.5 - x2 * x2 - y2 * y2;
        if (t2 >= 0) {
            t2 *= t2;
            n2 = t2 * t2 * grad(this.perm[ii + 1 + this.perm[jj + 1]], x2, y2);
        }

        return 70 * (n0 + n1 + n2);
    }
}

// ============================================
// 粒子接口
// ============================================
interface Particle {
    id: number;
    x: number;
    y: number;
    vx: number;
    vy: number;
    angle: number;
    noiseOffsetX: number;
    noiseOffsetY: number;
    color: string;
    attached: boolean;
    scale: number; // 当前缩放比例
}

export function GravityParticles({ isOpen }: { isOpen: boolean }) {
    const containerRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isHovered, setIsHovered] = useState(false);

    const mouseX = useRef(0);
    const mouseY = useRef(0);
    const cursorX = useRef(0);
    const cursorY = useRef(0);

    const particlesRef = useRef<Particle[]>([]);
    const reqRef = useRef<number>(undefined);
    const noiseRef = useRef<SimplexNoise | null>(null);
    const timeRef = useRef(0);

    // 初始化粒子
    useEffect(() => {
        if (!noiseRef.current) {
            noiseRef.current = new SimplexNoise();
        }
        if (!containerRef.current) return;
        const { width, height } = containerRef.current.getBoundingClientRect();

        particlesRef.current = Array.from({ length: 32 }).map((_, i) => ({
            id: i,
            x: Math.random() * width,
            y: Math.random() * height,
            vx: 0,
            vy: 0,
            angle: Math.random() * Math.PI * 2,
            noiseOffsetX: Math.random() * 1000,
            noiseOffsetY: Math.random() * 1000,
            color: Object.values(theme.colors.vibrant)[Math.floor(Math.random() * 5)],
            attached: false,
            scale: 1.0,
        }));

        cursorX.current = width / 2;
        cursorY.current = height / 2;
    }, []);

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        mouseX.current = e.clientX - rect.left;
        mouseY.current = e.clientY - rect.top;
    };

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const dpr = window.devicePixelRatio || 1;
        const updateSize = () => {
            if (containerRef.current && canvas) {
                const rect = containerRef.current.getBoundingClientRect();
                canvas.width = rect.width * dpr;
                canvas.height = rect.height * dpr;
                canvas.style.width = `${rect.width}px`;
                canvas.style.height = `${rect.height}px`;
                ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            }
        };
        updateSize();
        window.addEventListener('resize', updateSize);

        const noise = noiseRef.current;

        const animate = () => {
            if (!ctx || !containerRef.current || !noise) return;
            const rect = containerRef.current.getBoundingClientRect();
            const width = rect.width;
            const height = rect.height;

            timeRef.current += 0.0015; // 极缓时间步进 (从 0.005 降至 0.0015)

            // 边界：100% 范围 (取消边距)
            const minX = 0;
            const maxX = width;
            const minY = 0;
            const maxY = height;
            const centerX = width / 2;
            const centerY = height / 2;

            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // 计算吸附粒子
            let attachedCount = 0;
            particlesRef.current.forEach(p => { if (p.attached) attachedCount++; });

            // 更新光标位置 (零延迟同步，确保粒子跟手)
            if (isHovered) {
                cursorX.current = mouseX.current;
                cursorY.current = mouseY.current;
            }

            // 更新粒子
            particlesRef.current.forEach(p => {
                if (isHovered) {
                    const dx = cursorX.current - p.x;
                    const dy = cursorY.current - p.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);

                    // 吸附判定范围
                    if (dist < 60) p.attached = true;

                    if (p.attached) {
                        // ===== 直线吸附模式 (Linear Swarming) =====
                        // 移除切向力和大部分噪声，使粒子直线冲向/离开理想轨道
                        const angle = Math.atan2(p.y - cursorY.current, p.x - cursorX.current);

                        const targetRadius = (p.id % 5) * 3;

                        // 1. 柔和向心力 (维持轨道，进一步降低系数从 0.04 降至 0.015)
                        const centripetalForce = (dist - targetRadius) * 0.015;
                        p.vx -= Math.cos(angle) * centripetalForce;
                        p.vy -= Math.sin(angle) * centripetalForce;

                        // 2. 移除切向旋转 (No tangential speed)

                        // 3. 噪声主导运动 (维持生物感，增加噪声比例)
                        const hTime = timeRef.current * 0.8;
                        const hNoise = noise.noise2D(p.noiseOffsetX + hTime, p.noiseOffsetY + hTime);
                        p.vx += Math.cos(p.angle) * hNoise * 0.2;
                        p.vy += Math.sin(p.angle) * hNoise * 0.2;

                        // 4. 合理阻尼
                        p.vx *= 0.90;
                        p.vy *= 0.90;

                        p.x += p.vx;
                        p.y += p.vy;
                    } else {
                        // 引力模式 (尚未被捕获的粒子)
                        if (dist > 0) {
                            const force = 150 / (dist * dist + 80);
                            const angleAttr = Math.atan2(dy, dx);
                            p.vx += Math.cos(angleAttr) * force;
                            p.vy += Math.sin(angleAttr) * force;
                        }
                        p.vx *= 0.90;
                        p.vy *= 0.90;
                        p.x += p.vx;
                        p.y += p.vy;
                    }
                } else {
                    // 当鼠标移出区域或取消悬停时，之前被吸附的粒子由于惯性/炸雷效果四散开来
                    if (p.attached) {
                        const scatterAngle = Math.random() * Math.PI * 2;
                        const scatterForce = 1.5 + Math.random() * 2.5;
                        p.vx = Math.cos(scatterAngle) * scatterForce;
                        p.vy = Math.sin(scatterAngle) * scatterForce;
                        p.angle = scatterAngle;
                        p.attached = false;
                    }

                    // 浮游生物运动 (优化离散度：减小噪声频率使路径更长更平滑)
                    const noiseScale = 0.4;
                    const noiseTime = timeRef.current;

                    const angleNoise = noise.noise2D(
                        p.noiseOffsetX + noiseTime * noiseScale,
                        p.noiseOffsetY + noiseTime * noiseScale
                    );

                    p.angle += angleNoise * 0.02;

                    const speed = 0.22; // 提高速度增加离散度
                    const targetVx = Math.cos(p.angle) * speed;
                    const targetVy = Math.sin(p.angle) * speed;

                    p.vx += (targetVx - p.vx) * 0.01;
                    p.vy += (targetVy - p.vy) * 0.01;

                    // 极其微弱的中心引力 (进一步减弱)
                    p.vx += (centerX - p.x) * 0.000015;
                    p.vy += (centerY - p.y) * 0.000015;

                    p.x += p.vx;
                    p.y += p.vy;

                    const bounceRes = 0.6; // 动能损失系数
                    if (p.x < 4) {
                        p.x = 4;
                        p.vx *= -bounceRes;
                        p.angle = Math.atan2(p.vy, p.vx);
                    } else if (p.x > width - 4) {
                        p.x = width - 4;
                        p.vx *= -bounceRes;
                        p.angle = Math.atan2(p.vy, p.vx);
                    }

                    if (p.y < 4) {
                        p.y = 4;
                        p.vy *= -bounceRes;
                        p.angle = Math.atan2(p.vy, p.vx);
                    } else if (p.y > height - 4) {
                        p.y = height - 4;
                        p.vy *= -bounceRes;
                        p.angle = Math.atan2(p.vy, p.vx);
                    }
                }

                // 更新缩放系数 (平滑过渡)
                const targetScale = p.attached ? 0.7 : 1.0;
                p.scale += (targetScale - p.scale) * 0.08;

                const r = 6 * p.scale; // 增大基础尺寸 (从 4px 升至 6px)
                const strokeR = 5.5 * p.scale;

                // 绘制粒子: 动态半径
                ctx.beginPath();
                ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
                ctx.fillStyle = p.color;
                ctx.fill();

                // 内描边效果 (只在缩放较大时绘制，保持清晰)
                if (p.scale > 0.4) {
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, strokeR, 0, Math.PI * 2);
                    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
                    ctx.lineWidth = 1 * p.scale;
                    ctx.stroke();
                }
            });

            reqRef.current = requestAnimationFrame(animate);
        };

        reqRef.current = requestAnimationFrame(animate);

        return () => {
            window.removeEventListener('resize', updateSize);
            if (reqRef.current) cancelAnimationFrame(reqRef.current);
        };
    }, [isHovered, isOpen]);

    return (
        <div
            ref={containerRef}
            className="absolute inset-0 w-full h-full overflow-hidden"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onMouseMove={handleMouseMove}
            style={{ cursor: isHovered ? 'none' : 'default' }}
        >
            <canvas ref={canvasRef} className="block" />
        </div>
    );
}
