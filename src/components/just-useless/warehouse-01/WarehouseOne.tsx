// Input: Container for Warehouse #1 (FrostedShutter + GhostButton)
// Output: Coordinated state for Shutter and Button
// Pos: #1 warehouse wrapper

'use client';

import { useState } from 'react';
import { FrostedShutter } from '../shared/FrostedShutter';
import { GhostButton } from './GhostButton';

export function WarehouseOne({ className = '' }: { className?: string }) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <FrostedShutter
            number="01"
            className={className}
            onOpenChange={setIsOpen}
        >
            <div className="relative w-full h-full">
                <GhostButton isOpen={isOpen} />
            </div>
        </FrostedShutter>
    );
}

export default WarehouseOne;
