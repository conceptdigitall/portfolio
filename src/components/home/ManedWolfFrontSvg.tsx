/**
 * Rig frontal 2D do Lobo-Guará (virado diretamente para o usuário).
 * ViewBox unificado 220x160 com linha de apoio das patas em y = 140 e centro x = 110.
 * Estados dedicados:
 *  - sit-front: sentado de frente, peito branco, orelhas expressivas, cauda abanando ao lado e olhar vivo
 *  - jump-front: salto frontal com escorço 2.5D em direção ao card/container inferior
 */

import type { WolfPose } from '@/lib/wolfTypes';

const INK = '#0B1030';
const MANE = '#0F1742';

export default function ManedWolfFrontSvg({ pose }: { pose: WolfPose }) {
    const isJumping = pose === 'jump-front';

    return (
        <svg viewBox="0 0 220 160" className="block w-full h-auto overflow-visible" focusable="false">
            <defs>
                <linearGradient id="wfCoat" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FCE026" />
                    <stop offset="55%" stopColor="#F49719" />
                    <stop offset="100%" stopColor="#D86711" />
                </linearGradient>
                <linearGradient id="wfCoatDeep" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#DC7E15" />
                    <stop offset="100%" stopColor="#9E450A" />
                </linearGradient>
                <linearGradient id="wfSock" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3D5BFF" />
                    <stop offset="100%" stopColor="#18267E" />
                </linearGradient>
            </defs>

            {/* Sombra de contato na linha y = 140 */}
            <ellipse
                className="wr-part wr-shadow"
                cx="110"
                cy="140"
                rx="34"
                ry="3.4"
                fill="#030511"
                opacity="0.52"
                style={{ transformOrigin: '110px 140px' }}
            />

            {/* Anel de impacto dourado na aterrissagem */}
            <ellipse
                className="wr-impact-ring"
                cx="110"
                cy="140"
                rx="26"
                ry="4"
                fill="none"
                stroke="#FCE026"
                strokeWidth="2"
                style={{ transformOrigin: '110px 140px' }}
            />

            {isJumping ? (
                /* ---------- SALTO FRONTAL EM ESCORÇO 2.5D (jump-front) ---------- */
                <g className="wr-part wr-front-jump-group" style={{ transformOrigin: '110px 118px' }}>
                    {/* Cauda erguida atrás da silhueta no voo */}
                    <g className="wr-part wr-front-tail-air" style={{ transformOrigin: '118px 54px' }}>
                        <path
                            d="M114 58 C126 36 144 22 158 26 C164 28 162 36 154 40 C142 46 130 54 122 64 Z"
                            fill="url(#wfCoat)"
                        />
                        <path d="M148 25 C156 23 163 28 157 36 C153 33 150 29 148 25 Z" fill="#FFFFFF" />
                    </g>

                    {/* Patas traseiras recolhidas em perspectiva alta */}
                    <ellipse cx="88" cy="76" rx="9" ry="14" fill="url(#wfCoatDeep)" />
                    <ellipse cx="132" cy="76" rx="9" ry="14" fill="url(#wfCoatDeep)" />
                    <path d="M82 82 L88 82 L86 98 L80 98 Z" fill="url(#wfSock)" />
                    <path d="M132 82 L138 82 L140 98 L134 98 Z" fill="url(#wfSock)" />

                    {/* Tronco e colar de juba escura projetados para frente */}
                    <ellipse cx="110" cy="74" rx="22" ry="24" fill="url(#wfCoat)" />
                    <path d="M88 64 C94 50 126 50 132 64 C126 72 94 72 88 64 Z" fill={MANE} />
                    <path d="M100 68 L120 68 L110 92 Z" fill="#FFFFFF" opacity="0.92" />

                    {/* Patas dianteiras estendidas para frente/baixo rumo ao pouso */}
                    <g className="wr-part wr-front-paws-reach" style={{ transformOrigin: '110px 84px' }}>
                        <path d="M95 82 L103 82 L99 108 L92 108 Z" fill="url(#wfCoat)" />
                        <path d="M92 106 L99 106 L97 137 L90 137 Z" fill="url(#wfSock)" />
                        <ellipse cx="93.5" cy="138" rx="5.5" ry="2.8" fill={INK} />

                        <path d="M117 82 L125 82 L128 108 L121 108 Z" fill="url(#wfCoat)" />
                        <path d="M121 106 L128 106 L130 137 L123 137 Z" fill="url(#wfSock)" />
                        <ellipse cx="126.5" cy="138" rx="5.5" ry="2.8" fill={INK} />
                    </g>

                    {/* Cabeça frontal focada no pouso */}
                    <g className="wr-part wr-front-head" style={{ transformOrigin: '110px 48px' }}>
                        <path d="M95 36 L77 8 L103 28 Z" fill="url(#wfCoat)" />
                        <path d="M94 32 L83 14 L100 28 Z" fill="#FFFFFF" opacity="0.85" />
                        <path d="M125 36 L143 8 L117 28 Z" fill="url(#wfCoat)" />
                        <path d="M126 32 L137 14 L120 28 Z" fill="#FFFFFF" opacity="0.85" />

                        <path
                            d="M90 36 C94 24 126 24 130 36 C133 48 122 60 110 64 C98 60 87 48 90 36 Z"
                            fill="url(#wfCoat)"
                        />
                        <path d="M102 52 C106 49 114 49 118 52 L110 64 Z" fill="#FFFFFF" />
                        <ellipse cx="110" cy="59" rx="3.2" ry="2.4" fill={INK} />

                        <ellipse cx="101" cy="43" rx="2.5" ry="2.4" fill={INK} />
                        <circle cx="101.8" cy="42.1" r="0.85" fill="#FFFFFF" />
                        <ellipse cx="119" cy="43" rx="2.5" ry="2.4" fill={INK} />
                        <circle cx="119.8" cy="42.1" r="0.85" fill="#FFFFFF" />
                    </g>
                </g>
            ) : (
                /* ---------- SENTADO DE FRENTE OLHANDO PARA O USUÁRIO (sit-front) ---------- */
                <g className="wr-part wr-front-sit-group" style={{ transformOrigin: '110px 140px' }}>
                    {/* Cauda espessa espiando pela lateral direita e abanando suave */}
                    <g className="wr-part wr-front-tail" style={{ transformOrigin: '128px 128px' }}>
                        <path
                            d="M126 125 C144 118 164 122 174 133 C178 138 172 143 164 140 C152 136 140 135 126 135 Z"
                            fill="url(#wfCoat)"
                        />
                        <path
                            d="M162 126 C170 128 177 134 172 140 C168 142 162 139 159 135 Z"
                            fill="#FFFFFF"
                        />
                    </g>

                    {/* Respiração suave do tronco sentado */}
                    <g className="wr-part wr-front-breathe" style={{ transformOrigin: '110px 136px' }}>
                        {/* Quadril / coxas traseiras dobradas sobre a borda */}
                        <path
                            d="M82 124 C80 108 92 98 110 98 C128 98 140 108 138 124 C137 135 128 140 110 140 C92 140 83 135 82 124 Z"
                            fill="url(#wfCoatDeep)"
                        />
                        {/* Pontas das patas traseiras dobradas nas laterais */}
                        <ellipse cx="86" cy="138" rx="6.5" ry="2.6" fill="#1E2E8F" />
                        <ellipse cx="134" cy="138" rx="6.5" ry="2.6" fill="#1E2E8F" />

                        {/* Tronco esguio frontal + colar de juba escura + peito branco */}
                        <path
                            d="M91 70 C94 58 126 58 129 70 L132 122 C124 130 96 130 88 122 Z"
                            fill="url(#wfCoat)"
                        />
                        <path
                            d="M90 66 C95 52 125 52 130 66 C125 76 118 79 110 79 C102 79 95 76 90 66 Z"
                            fill={MANE}
                        />
                        <path d="M99 67 L121 67 L110 96 Z" fill="#FFFFFF" opacity="0.94" />

                        {/* Duas pernas dianteiras longas e elegantes pousadas em y = 140 */}
                        <path d="M96 86 L104 86 L103 108 L97 108 Z" fill="url(#wfCoat)" />
                        <path d="M97 106 L103 106 L104 137 L98 137 Z" fill="url(#wfSock)" />
                        <ellipse cx="100.5" cy="138.2" rx="5.2" ry="2.5" fill={INK} />

                        <path d="M116 86 L124 86 L123 108 L117 108 Z" fill="url(#wfCoat)" />
                        <path d="M117 106 L123 106 L122 137 L116 137 Z" fill="url(#wfSock)" />
                        <ellipse cx="119.5" cy="138.2" rx="5.2" ry="2.5" fill={INK} />

                        {/* Cabeça expressiva com micro-inclinação curiosa e orelhas grandes */}
                        <g className="wr-part wr-front-head-idle" style={{ transformOrigin: '110px 54px' }}>
                            {/* Orelha esquerda */}
                            <g className="wr-part wr-ear-left" style={{ transformOrigin: '96px 32px' }}>
                                <path d="M95 34 L79 5 L104 26 Z" fill="url(#wfCoat)" />
                                <path d="M94 30 L84 12 L101 26 Z" fill="#FFFFFF" opacity="0.85" />
                                <path d="M84 10 L79 5 L88 22 Z" fill={MANE} opacity="0.5" />
                            </g>
                            {/* Orelha direita */}
                            <g className="wr-part wr-ear-right" style={{ transformOrigin: '124px 32px' }}>
                                <path d="M125 34 L141 5 L116 26 Z" fill="url(#wfCoat)" />
                                <path d="M126 30 L136 12 L119 26 Z" fill="#FFFFFF" opacity="0.85" />
                                <path d="M136 10 L141 5 L132 22 Z" fill={MANE} opacity="0.5" />
                            </g>

                            {/* Rosto esculpido de lobo-guará */}
                            <path
                                d="M90 34 C94 21 126 21 130 34 C133 46 122 57 110 61 C98 57 87 46 90 34 Z"
                                fill="url(#wfCoat)"
                            />
                            {/* Ponte escura sutil do focinho + bochechas brancas */}
                            <path d="M107 34 L113 34 L112 54 L108 54 Z" fill={MANE} opacity="0.32" />
                            <path d="M97 48 C102 46 107 49 110 54 C113 49 118 46 123 48 C120 55 115 59 110 61 C105 59 100 55 97 48 Z" fill="#FFFFFF" />
                            <ellipse cx="110" cy="55.5" rx="3.1" ry="2.3" fill={INK} />

                            {/* Olhos vivos que piscam e acompanham sutilmente o cursor */}
                            <g className="wr-part wr-eye" style={{ transformOrigin: '110px 39px' }}>
                                <g className="wr-gaze">
                                    <ellipse cx="101" cy="39" rx="2.6" ry="2.5" fill={INK} />
                                    <circle cx="101.9" cy="38.1" r="0.9" fill="#FFFFFF" />
                                    <ellipse cx="119" cy="39" rx="2.6" ry="2.5" fill={INK} />
                                    <circle cx="119.9" cy="38.1" r="0.9" fill="#FFFFFF" />
                                </g>
                            </g>
                        </g>
                    </g>
                </g>
            )}
        </svg>
    );
}
