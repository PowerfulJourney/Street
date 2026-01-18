// Input: theme.config.ts, just-useless/*, diving-album/*
// Output: Street landing page - refined minimalism with subtle gradients
// Pos: Root page - showcases JustUseless and DivingAlbum modules

'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FrostedShutter, WarehouseOne, WarehouseTwo, WarehouseThree } from '@/components/just-useless';
import { HangingSign, NoticeBoard } from '@/components/diving-album';

const warehouses = [
  { id: '01', content: 'ghost' },
  { id: '02', content: 'emoji' },
  { id: '03', content: 'empty' },
  { id: '04', content: 'empty' },
];

export default function Home() {
  const [ghostCaught, setGhostCaught] = useState(false);
  const [showNotice, setShowNotice] = useState(false);

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {/* 背景渐变 */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background: `
            radial-gradient(ellipse 80% 50% at 50% -20%, rgba(200, 185, 165, 0.15), transparent),
            radial-gradient(ellipse 60% 40% at 100% 100%, rgba(180, 165, 145, 0.1), transparent),
            linear-gradient(180deg, #FDFCFB 0%, #F8F6F3 100%)
          `,
        }}
      />

      {/* 主内容 */}
      <main className="relative z-10 flex-1 flex flex-col w-full max-w-6xl mx-auto px-8 py-16">

        {/* JustUseless 区域 */}
        <section className="mb-20">
          <motion.div
            className="flex flex-col items-center text-center mb-8"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h2
              className="text-2xl font-medium tracking-tight"
              style={{ color: '#2C2620' }}
            >
              JustUseless
            </h2>
            <span
              className="text-sm mt-1"
              style={{ color: '#A89F94' }}
            >
              仓库
            </span>
          </motion.div>

          {/* 仓库网格 - 响应式布局：4→2→1列（跳过3列） */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            {warehouses.map((warehouse, index) => (
              <motion.div
                key={warehouse.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
              >
                {warehouse.content === 'ghost' ? (
                  <WarehouseOne />
                ) : warehouse.content === 'emoji' ? (
                  <WarehouseTwo />
                ) : warehouse.id === '03' ? (
                  <WarehouseThree />
                ) : (
                  <FrostedShutter
                    number={warehouse.id}
                  >
                    <div
                      className="w-10 h-10 rounded-full"
                      style={{
                        background: 'linear-gradient(135deg, #F0EDE8 0%, #E5E0D9 100%)',
                        boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.6), 0 1px 3px rgba(0,0,0,0.05)',
                      }}
                    />
                  </FrostedShutter>
                )}
              </motion.div>
            ))}
          </div>

          <AnimatePresence>
            {ghostCaught && (
              <motion.p
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-6 text-sm text-center"
                style={{ color: '#A89F94' }}
              >
                无用之用
              </motion.p>
            )}
          </AnimatePresence>
        </section>

        {/* DivingAlbum 区域 - 暂时隐藏 */}
        {false && (
          <>
            <div
              className="h-px w-full mb-20"
              style={{
                background: 'linear-gradient(90deg, transparent, #DED9D2, transparent)',
              }}
            />

            <section>
              <motion.div
                className="flex flex-col items-center text-center mb-8"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <h2
                  className="text-2xl font-medium tracking-tight"
                  style={{ color: '#2C2620' }}
                >
                  DivingAlbum
                </h2>
                <span
                  className="text-sm mt-1"
                  style={{ color: '#A89F94' }}
                >
                  店铺
                </span>
              </motion.div>

              <motion.div
                className="flex flex-col items-center py-12 rounded-2xl relative overflow-hidden"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                style={{
                  background: 'linear-gradient(180deg, #FFFFFF 0%, #FAF9F7 100%)',
                  border: '1px solid #EBE8E3',
                  boxShadow: '0 4px 24px rgba(0,0,0,0.03), 0 1px 3px rgba(0,0,0,0.02)',
                }}
              >
                {/* 高光效果 */}
                <div
                  className="absolute top-0 left-0 right-0 h-px"
                  style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.8), transparent)' }}
                />

                <HangingSign
                  title="DivingAlbum"
                  onClick={() => setShowNotice(!showNotice)}
                />

                <div className="mt-10 w-full max-w-xs px-4">
                  <AnimatePresence>
                    {showNotice && (
                      <NoticeBoard
                        isVisible={showNotice}
                        nodes={[
                          { label: 'Problem', type: 'problem' },
                          { label: 'Insight', type: 'insight' },
                          { label: 'Solution', type: 'solution' },
                        ]}
                      />
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            </section>
          </>
        )}
      </main>

      {/* 底部 */}
      <footer className="relative z-10 py-8 text-center">
        <p className="text-xs" style={{ color: '#C4BEB5' }}>
          Street
        </p>
      </footer>
    </div>
  );
}
