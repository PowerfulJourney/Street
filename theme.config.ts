// Input: None (root configuration)
// Output: Design system variables organized by element for individual physics tuning
// Pos: Core configuration file - each element has its own physics parameters

/**
 * Street-System Theme Configuration
 * ================================
 * 按元素分组的设计变量，便于逐一精调每个元素的物理效果
 */

export const theme = {
    // ============================================
    // 色彩系统 (Color System)
    // ============================================
    colors: {
        background: {
            primary: '#FAFAF9',
            secondary: '#F5F4F2',
            tertiary: '#ECEAE7',
        },
        accent: {
            primary: '#A8967A',
            secondary: '#8B7355',
            light: '#C4B59D',
        },
        text: {
            primary: '#2C2825',
            secondary: '#5C5650',
            muted: '#9C9590',
        },
        border: '#E8E6E3',
        // 高饱和度色板 - 共享
        vibrant: [
            '#FF6B6B', // 珊瑚红
            '#4ECDC4', // 青绿
            '#FFE66D', // 明黄
            '#95E1D3', // 薄荷绿
            '#F38181', // 玫红
            '#AA96DA', // 淡紫
            '#6C5CE7', // 靛蓝
            '#00CEC9', // 青色
            '#FD79A8', // 粉红
            '#00B894', // 翠绿
        ],
    },

    // ============================================
    // 元素物理参数 (Element-Specific Physics)
    // 每个元素独立配置，方便逐一精调
    // ============================================

    /**
     * 卷帘门 (FrostedShutter)
     * - 模拟真实卷帘的滑动与回弹
     */
    frostedShutter: {
        spring: {
            stiffness: 280,   // 弹簧刚度：越高越快
            damping: 22,      // 阻尼：越高回弹越少
            mass: 0.8,        // 质量：越重越慢
        },
        slideDistance: '-95%', // 滑动距离
        blur: 6,              // 毛玻璃模糊度
    },

    /**
     * 逃逸按钮 (GhostButton) - #1 仓库
     * - 灵敏的逃逸检测，快速的弹跳响应
     */
    ghostButton: {
        spring: {
            stiffness: 500,   // 高刚度 = 快速响应
            damping: 25,      // 中等阻尼 = 有回弹但不过度
            mass: 0.5,        // 轻质量 = 灵活
        },
        detectionRadius: 120,  // 检测半径 (px)
        escapeDistance: {
            min: 60,
            max: 150,
        },
        maxAttempts: 4,        // 最大逃逸次数后变慢
    },

    /**
     * emoji墙 (EmojiReveal) - #2 仓库
     * - 轻快的弹出动画
     */
    emojiReveal: {
        spring: {
            stiffness: 400,
            damping: 20,
            mass: 0.6,
        },
        fadeInDuration: 0.4,
    },

    /**
     * 悬挂招牌 (HangingSign)
     * - 模拟真实悬挂物的摆动惯性
     */
    hangingSign: {
        spring: {
            stiffness: 100,   // 低刚度 = 缓慢摆动
            damping: 12,      // 较低阻尼 = 持续摆动
            mass: 1,          // 中等质量
        },
        idleSwingRange: 1.5,   // 静止时微摆幅度 (度)
        hoverSwingRange: 4,    // 悬停时摆幅 (度)
        swingInterval: 3000,   // 自动微摆间隔 (ms)
    },

    /**
     * 告示板 (NoticeBoard)
     * - 稳重的下落动画
     */
    noticeBoard: {
        spring: {
            stiffness: 220,
            damping: 20,
            mass: 1,
        },
        dropDistance: 40,      // 下落距离 (px)
        nodeRevealDelay: 250,  // 节点依次显示间隔 (ms)
    },

    // ============================================
    // 通用参数 (General Settings)
    // ============================================
    borderRadius: {
        sm: 6,
        md: 12,
        lg: 16,
        xl: 24,
    },

    typography: {
        fontFamily: {
            body: '"Inter", system-ui, sans-serif',
            mono: '"JetBrains Mono", monospace',
        },
    },
} as const;

// 类型导出
export type Theme = typeof theme;
