'use client';

import { useState } from 'react';
import { FrostedShutter } from '../shared/FrostedShutter';
import { GravityParticles } from './GravityParticles';

export function WarehouseTwo({ className = '' }: { className?: string }) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <FrostedShutter
            number="02"
            className={className}
            onOpenChange={setIsOpen}
        >
            <div className="relative w-full h-full">
                <GravityParticles isOpen={isOpen} />
            </div>
        </FrostedShutter>
    );
}
