"use client";

import React, { useEffect, useRef } from 'react';

interface HeroFilmModalProps {
    open: boolean;
    onClose: () => void;
}

export default function HeroFilmModal({ open, onClose }: HeroFilmModalProps) {
    const videoRef = useRef<HTMLVideoElement>(null);

    useEffect(() => {
        if (!open) return;
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKeyDown);

        const v = videoRef.current;
        if (v) {
            v.currentTime = 0;
            v.muted = false;
            v.play().catch(() => {});
        }

        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label="Showreel institucional da Concept Digital"
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/88 backdrop-blur-sm p-4 sm:p-8"
            onClick={onClose}
        >
            <div
                className="relative w-full max-w-[1180px] rounded-2xl border border-night-edge bg-[#0A0F24] shadow-[0_32px_90px_rgba(0,0,0,0.85)] overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center justify-between gap-4 border-b border-night-line px-4 sm:px-6 py-3 bg-[#0D132B]">
                    <div className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-white">
                        <span className="w-2 h-2 rounded-full bg-concept-yellow" aria-hidden="true" />
                        <span>Concept Digital · Showreel 2026 (1:07)</span>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Fechar vídeo"
                        className="min-h-[38px] px-3.5 rounded-full border border-night-edge bg-night text-night-soft hover:text-white hover:border-concept-yellow text-xs sm:text-sm font-semibold transition-colors"
                    >
                        Fechar ✕
                    </button>
                </div>

                <div className="relative aspect-video w-full bg-black">
                    <video
                        ref={videoRef}
                        src="/film/concept-film.mp4"
                        poster="/film/concept-film-poster.jpg"
                        className="h-full w-full object-contain"
                        controls
                        playsInline
                        preload="auto"
                    />
                </div>
            </div>
        </div>
    );
}
