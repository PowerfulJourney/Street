// Input: None
// Output: Configuration constants for Warehouse #3 components
// Pos: Local config for warehouse-03 module

/**
 * #3 仓库配置
 * - DragHandle 和 DragRipples 的开启态动画参数
 * - ScratchPaper 相关配置
 */
export const warehouse03Config = {
    // 拖拽手柄开启态动画
    dragHandle: {
        openTranslateY: 80,   // 开启时下移距离 (px)
        openScale: 0.75,      // 开启时缩放比例
    },
};
