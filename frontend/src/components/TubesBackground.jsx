import React, { useEffect, useRef, useState } from 'react';

// Inline className helper (no clsx/tailwind-merge dependency needed)
const cn = (...classes) => classes.filter(Boolean).join(' ');

// Helper for random hex colors
const randomColors = (count) => {
    return new Array(count)
        .fill(0)
        .map(() => "#" + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0'));
};

export function TubesBackground({
    children,
    className,
    style,
}) {
    return (
        <div
            className={cn("relative w-full min-h-screen bg-background overflow-x-hidden", className)}
            style={{ ...style, minHeight: '100%', display: 'flex', flexDirection: 'column' }}
        >
            <div className="relative z-10 w-full" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                {children}
            </div>
        </div>
    );
}

export default TubesBackground;
// Particle speed curves optimized.
// Particle speed curves optimized.