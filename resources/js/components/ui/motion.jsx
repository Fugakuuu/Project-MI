import React, { useEffect, useState } from 'react';
import { animate, motion, useReducedMotion } from 'framer-motion';

export const SPRING_SMOOTH = {
    type: 'spring',
    stiffness: 320,
    damping: 28,
    mass: 0.8,
};

export const SPRING_SNAPPY = {
    type: 'spring',
    stiffness: 420,
    damping: 30,
};

export function RollingNumber({ value = 0, formatter = (v) => Math.round(v).toLocaleString('id-ID'), duration = 0.85 }) {
    const shouldReduceMotion = useReducedMotion();
    const numericTarget = Number(value) || 0;
    const [displayValue, setDisplayValue] = useState(shouldReduceMotion ? numericTarget : 0);

    useEffect(() => {
        if (shouldReduceMotion) {
            setDisplayValue(numericTarget);
            return;
        }

        const controls = animate(0, numericTarget, {
            duration,
            ease: [0.22, 1, 0.36, 1],
            onUpdate: (latest) => setDisplayValue(latest),
        });

        return () => controls.stop();
    }, [numericTarget, duration, shouldReduceMotion]);

    return <>{formatter(displayValue)}</>;
}

export function StaggerContainer({ children, className = '', delay = 0.05 }) {
    return (
        <motion.div
            initial="hidden"
            animate="visible"
            variants={{
                hidden: {},
                visible: {
                    transition: {
                        staggerChildren: delay,
                    },
                },
            }}
            className={className}
        >
            {children}
        </motion.div>
    );
}

export function StaggerItem({ children, className = '' }) {
    return (
        <motion.div
            layout
            variants={{
                hidden: { opacity: 0, y: 12, scale: 0.98 },
                visible: {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    transition: SPRING_SMOOTH,
                },
            }}
            exit={{ opacity: 0, y: -8, scale: 0.98, transition: { duration: 0.18 } }}
            className={className}
        >
            {children}
        </motion.div>
    );
}
