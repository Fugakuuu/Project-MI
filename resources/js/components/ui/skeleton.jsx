import React from 'react';
import { cn } from '@/lib/utils';

function Skeleton({ className, ...props }) {
    return (
        <div
            className={cn('animate-pulse rounded-xl bg-muted/80', className)}
            {...props}
        />
    );
}

function TableSkeleton({ rows = 5 }) {
    return (
        <div className="space-y-3 py-2">
            {Array.from({ length: rows }).map((_, i) => (
                <div key={i} className="flex items-center justify-between gap-3 rounded-xl border border-black/5 bg-white p-3.5">
                    <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-2/5" />
                        <Skeleton className="h-3 w-3/5" />
                    </div>
                    <Skeleton className="h-6 w-20 rounded-full" />
                </div>
            ))}
        </div>
    );
}

export { Skeleton, TableSkeleton };
