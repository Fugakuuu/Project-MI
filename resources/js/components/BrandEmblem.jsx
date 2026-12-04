import React from 'react';

export function BrandEmblem({ className = 'size-12' }) {
    return (
        <svg viewBox="0 0 64 68" fill="none" aria-hidden="true" className={className}>
            <path
                d="M32 3 59 17v24C59 54.5 32 65 32 65S5 54.5 5 41V17L32 3Z"
                fill="#0D6E33"
                stroke="#fff"
                strokeWidth="2.5"
            />
            <path
                d="M32 7.5 54.5 19.2v21C54.5 50.8 32 60 32 60S9.5 50.8 9.5 40.2v-21L32 7.5Z"
                fill="#16803C"
                stroke="#FACC15"
                strokeWidth="1.3"
            />
            <polygon
                points="32,12 34,17 39,17 35,20 36.5,25 32,22 27.5,25 29,20 25,17 30,17"
                fill="#FDE047"
            />
            <path
                d="M32 30c-5.5-3-11-2.5-15 0v14c4.5-2.5 9.5-2.5 15 .5 5.5-3 10.5-3 15-.5V30c-4-2.5-9.5-3-15 0Z"
                fill="#FEF08A"
            />
            <path d="M32 30v14.5" stroke="#0D6E33" strokeWidth="1.5" />
        </svg>
    );
}
