import React from 'react';

export function BrandEmblem({ className = 'size-10' }) {
    return (
        <img
            src="/images/logo-sekolah.webp"
            alt="Logo MI Nurul Falah"
            className={`object-contain ${className}`}
        />
    );
}
