"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cookie, X } from 'lucide-react';
import Link from 'next/link';
import { grantConsent } from '../lib/pixel';

const CookieConsent = () => {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const consent = localStorage.getItem('cookie_consent');
        if (consent === null) {
            const timer = setTimeout(() => setIsVisible(true), 1000);
            return () => clearTimeout(timer);
        }
    }, []);

    const handleAccept = () => {
        grantConsent();
        window.dispatchEvent(new Event('cookie-consent-change'));
        setIsVisible(false);
    };

    const handleReject = () => {
        localStorage.setItem('cookie_consent', 'false');
        window.dispatchEvent(new Event('cookie-consent-change'));
        setIsVisible(false);
    };

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.aside
                    role="region"
                    aria-label="Preferências de cookies"
                    initial={{ y: 80, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 80, opacity: 0 }}
                    className="fixed bottom-0 left-0 right-0 z-50 p-4 md:p-6"
                >
                    <div className="relative max-w-4xl mx-auto bg-night-card border border-night-edge rounded-[28px] shadow-2xl p-5 sm:p-6 md:flex items-center gap-6">
                        <div className="hidden md:flex p-3.5 rounded-[28px] bg-concept-blue/25 border border-concept-electric/40">
                            <Cookie className="w-7 h-7 text-concept-yellow" aria-hidden="true" />
                        </div>

                        <div className="flex-1 mb-5 md:mb-0">
                            <h2 className="text-base sm:text-lg font-bold font-poppins text-white mb-1.5 flex items-center gap-2">
                                <Cookie className="w-5 h-5 text-concept-yellow md:hidden" aria-hidden="true" />
                                Sua privacidade e cookies
                            </h2>
                            <p className="text-night-soft text-sm leading-relaxed">
                                Scripts de análise (Google Analytics e Meta Pixel) só são ativados se você aceitar. Leia nossa{' '}
                                <Link href="/privacidade" className="text-concept-yellow underline underline-offset-2 hover:text-white">
                                    Política de privacidade
                                </Link>{' '}
                                e os{' '}
                                <Link href="/termos" className="text-concept-yellow underline underline-offset-2 hover:text-white">
                                    Termos de serviço
                                </Link>.
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2.5 min-w-fit">
                            <button
                                type="button"
                                onClick={handleReject}
                                className="min-h-[44px] px-5 rounded-full border border-night-edge text-night-soft hover:text-white hover:border-white transition-colors text-sm font-semibold"
                            >
                                Apenas essenciais
                            </button>
                            <button
                                type="button"
                                onClick={handleAccept}
                                className="min-h-[44px] px-5 rounded-full bg-concept-yellow text-concept-ink font-bold hover:bg-white transition-colors text-sm"
                            >
                                Aceitar todos
                            </button>
                        </div>

                        <button
                            type="button"
                            onClick={handleReject}
                            className="absolute top-3 right-3 min-h-[36px] min-w-[36px] flex items-center justify-center text-night-muted hover:text-white transition-colors md:hidden"
                            aria-label="Fechar aviso de cookies"
                        >
                            <X size={18} aria-hidden="true" />
                        </button>
                    </div>
                </motion.aside>
            )}
        </AnimatePresence>
    );
};

export default CookieConsent;
