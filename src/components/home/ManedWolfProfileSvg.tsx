/**
 * Rig lateral 2D do Lobo-Guará (voltado à direita; espelhado via .wr-left).
 * ViewBox unificado 220x160 com linha exata de apoio das patas em y = 140 e centro x = 110.
 * Contém dois grupos anatômicos dedicados:
 *  1) Locomoção articulada (idle, walk, run, jump-side com crouch/air-up/air-down/land)
 *  2) Pose esculpida sentado de perfil (sit-side), com cauda repousando além da borda.
 */

import type { WolfPose } from '@/lib/wolfTypes';

const INK = '#0B1030';
const MANE = '#0F1742';

interface ProfileLegProps {
    hipX: number;
    hipY: number;
    upperPath: string;
    kneeX: number;
    kneeY: number;
    lowerPath: string;
    pawPath: string;
    part: 'ft' | 'bt';
    far?: boolean;
}

function ProfileLeg({
    hipX,
    hipY,
    upperPath,
    kneeX,
    kneeY,
    lowerPath,
    pawPath,
    part,
    far,
}: ProfileLegProps) {
    const shin = part === 'ft' ? 'fs' : 'bs';
    return (
        <g
            className={`wr-part wr-${part}${far ? ' wr-far' : ''}`}
            style={{ transformOrigin: `${hipX}px ${hipY}px` }}
        >
            <path d={upperPath} fill={far ? 'url(#wrCoatFar)' : 'url(#wrCoat)'} />
            <g className={`wr-part wr-${shin}`} style={{ transformOrigin: `${kneeX}px ${kneeY}px` }}>
                <path d={lowerPath} fill={far ? 'url(#wrSockFar)' : 'url(#wrSock)'} />
                <path d={pawPath} fill={INK} />
            </g>
        </g>
    );
}

export default function ManedWolfProfileSvg({ pose }: { pose: WolfPose }) {
    const isSeated = pose === 'sit-side';

    return (
        <svg viewBox="0 0 220 160" className="block w-full h-auto overflow-visible" focusable="false">
            <defs>
                <linearGradient id="wrCoat" x1="0" y1="0" x2="0.15" y2="1">
                    <stop offset="0%" stopColor="#FCE026" />
                    <stop offset="52%" stopColor="#F59B1A" />
                    <stop offset="100%" stopColor="#DC6B12" />
                </linearGradient>
                <linearGradient id="wrCoatFar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#D68216" />
                    <stop offset="100%" stopColor="#9E460B" />
                </linearGradient>
                <linearGradient id="wrSock" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3D5BFF" />
                    <stop offset="100%" stopColor="#192882" />
                </linearGradient>
                <linearGradient id="wrSockFar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#283CA6" />
                    <stop offset="100%" stopColor="#111A58" />
                </linearGradient>
            </defs>

            {/* Sombra ancorada exatamente na linha da borda (y = 140) */}
            <ellipse
                className="wr-part wr-shadow"
                cx="110"
                cy="140"
                rx={isSeated ? 36 : 46}
                ry="3.2"
                fill="#030511"
                opacity="0.52"
                style={{ transformOrigin: '110px 140px' }}
            />

            {/* Anel dourado sutil disparado na aterrissagem */}
            <ellipse
                className="wr-impact-ring"
                cx="110"
                cy="140"
                rx="28"
                ry="4"
                fill="none"
                stroke="#FCE026"
                strokeWidth="2"
                style={{ transformOrigin: '110px 140px' }}
            />

            {/* Rastro aerodinâmico visível na corrida e no salto */}
            <g className="wr-trail" stroke="#FCE026" strokeLinecap="round" strokeWidth="2.2">
                <line x1="6" y1="64" x2="34" y2="64" />
                <line x1="16" y1="82" x2="46" y2="82" />
                <line x1="8" y1="100" x2="28" y2="100" />
            </g>

            {isSeated ? (
                /* ---------- POSE ESCULPIDA: SENTADO DE PERFIL (sit-side) ---------- */
                <g className="wr-part wr-sit-side-group" style={{ transformOrigin: '110px 140px' }}>
                    {/* Cauda fofa com ponta branca pendendo suavemente pela quina do card */}
                    <g className="wr-part wr-sit-tail" style={{ transformOrigin: '84px 132px' }}>
                        <path
                            d="M86 128 C66 126 48 134 40 147 C37 152 44 155 51 151 C61 145 73 139 88 137 Z"
                            fill="url(#wrCoat)"
                        />
                        <path
                            d="M40 147 C37 152 44 155 51 151 C49 147 44 145 40 147 Z"
                            fill="#FFFFFF"
                        />
                    </g>

                    {/* Pata dianteira de trás (profundidade) */}
                    <path d="M119 86 L124 86 L123 138 L118 138 Z" fill="url(#wrSockFar)" />
                    <path d="M118 136 L126 136 C128 136 129 140 126 140 L117 140 Z" fill={INK} />

                    {/* Tronco oblíquo nobre + quadril sentado na borda */}
                    <g className="wr-part wr-sit-breathe" style={{ transformOrigin: '106px 124px' }}>
                        <path
                            d="M80 126 C77 108 92 84 114 66 C124 58 136 62 135 76 C134 94 122 118 110 134 C98 140 82 138 80 126 Z"
                            fill="url(#wrCoat)"
                        />
                        {/* Peito claro sutil */}
                        <path
                            d="M126 64 C133 66 136 76 132 90 C128 82 125 73 126 64 Z"
                            fill="#FFFFFF"
                            opacity="0.88"
                        />

                        {/* Coxa traseira dobrada e jarrete azul pousado em y = 140 */}
                        <path
                            d="M82 116 C92 108 108 112 112 125 C114 133 104 139 88 139 C80 139 77 125 82 116 Z"
                            fill="url(#wrCoat)"
                        />
                        <path
                            d="M92 134 L117 134 C120 134 121 140 117 140 L90 140 C87 140 88 134 92 134 Z"
                            fill="url(#wrSock)"
                        />

                        {/* Pata dianteira principal longa e esguia */}
                        <path d="M124 82 L131 82 L130 108 L124 108 Z" fill="url(#wrCoat)" />
                        <path d="M124 106 L130 106 L131 138 L125 138 Z" fill="url(#wrSock)" />
                        <path d="M124 136 L134 136 C136 136 137 140 134 140 L124 140 Z" fill={INK} />

                        {/* Pescoço erguido, juba dorsal escura e cabeça expressiva */}
                        <g className="wr-part wr-head" style={{ transformOrigin: '126px 60px' }}>
                            <path d="M114 68 C120 50 129 36 138 28 L150 40 C143 50 136 62 132 74 Z" fill="url(#wrCoat)" />
                            <path d="M112 66 C118 49 127 35 137 27 L142 33 C134 41 126 53 121 67 Z" fill={MANE} />

                            <g className="wr-part wr-ear" style={{ transformOrigin: '141px 24px' }}>
                                <path d="M136 27 L132 5 L146 23 Z" fill="url(#wrCoat)" />
                                <path d="M144 24 L150 4 L155 25 Z" fill="url(#wrCoat)" />
                                <path d="M137 23 L135 11 L143 21 Z" fill="#FFFFFF" opacity="0.82" />
                                <path d="M146 22 L149 10 L152 22 Z" fill={MANE} opacity="0.55" />
                            </g>

                            <path
                                d="M135 28 C142 20 154 20 162 26 L178 34 C181 36 180 40 176 41 L158 44 C150 45 141 42 136 37 Z"
                                fill="url(#wrCoat)"
                            />
                            <path d="M162 40 L176 40 C178 40 179 38 178 36 L165 37 Z" fill="#FFFFFF" />
                            <circle cx="178" cy="36" r="2.3" fill={INK} />
                            <g className="wr-part wr-eye" style={{ transformOrigin: '155px 31px' }}>
                                <ellipse cx="155" cy="31" rx="2.4" ry="2.1" fill={INK} />
                                <circle cx="155.8" cy="30.2" r="0.8" fill="#FFFFFF" />
                            </g>
                        </g>
                    </g>
                </g>
            ) : (
                /* ---------- LOCOMOÇÃO ARTICULADA: idle, walk, run, jump-side ---------- */
                <g className="wr-part wr-body" style={{ transformOrigin: '110px 104px' }}>
                    <g className="wr-part wr-bob" style={{ transformOrigin: '110px 78px' }}>
                        {/* Pernas do lado oposto (far) */}
                        <ProfileLeg
                            far
                            part="bt"
                            hipX={76}
                            hipY={74}
                            upperPath="M70 72 C76 70 83 74 81 84 L76 106 L70 105 Z"
                            kneeX={73}
                            kneeY={105}
                            lowerPath="M70 104 L76 104 L79 137 L74 137 Z"
                            pawPath="M73 136 L83 136 C85 136 86 140 82 140 L73 140 Z"
                        />
                        <ProfileLeg
                            far
                            part="ft"
                            hipX={134}
                            hipY={74}
                            upperPath="M130 72 L138 72 L137 106 L131 106 Z"
                            kneeX={134}
                            kneeY={106}
                            lowerPath="M131 105 L137 105 L139 137 L134 137 Z"
                            pawPath="M133 136 L143 136 C145 136 146 140 142 140 L133 140 Z"
                        />

                        {/* Cauda volumosa com ponta branca */}
                        <g className="wr-part wr-tail" style={{ transformOrigin: '68px 68px' }}>
                            <path
                                d="M70 64 C52 58 35 69 27 89 C24 96 31 100 37 94 C46 84 56 77 72 75 Z"
                                fill="url(#wrCoat)"
                            />
                            <path d="M27 89 C24 96 31 100 37 94 C35 89 31 86 27 89 Z" fill="#FFFFFF" />
                        </g>

                        {/* Tronco esguio de lobo-guará com cintura marcada e peito profundo */}
                        <path
                            d="M64 67 C75 53 122 49 144 55 C154 58 157 72 149 81 C139 90 122 89 106 84 C91 80 78 84 69 81 C61 78 59 72 64 67 Z"
                            fill="url(#wrCoat)"
                        />
                        {/* Detalhe branco de garganta/peito */}
                        <path d="M144 58 C153 62 155 72 148 80 C145 73 143 65 144 58 Z" fill="#FFFFFF" opacity="0.82" />

                        {/* Pescoço, juba escura característica e cabeça esculpida */}
                        <g className="wr-part wr-head" style={{ transformOrigin: '142px 60px' }}>
                            <path d="M130 58 C139 44 149 33 159 27 L171 40 C163 49 155 60 149 75 Z" fill="url(#wrCoat)" />
                            <path d="M124 55 C136 44 147 33 158 26 L163 32 C153 40 143 50 135 61 Z" fill={MANE} />

                            <g className="wr-part wr-ear" style={{ transformOrigin: '162px 24px' }}>
                                <path d="M157 26 L153 4 L168 22 Z" fill="url(#wrCoat)" />
                                <path d="M166 23 L172 3 L177 25 Z" fill="url(#wrCoat)" />
                                <path d="M158 22 L156 10 L165 20 Z" fill="#FFFFFF" opacity="0.82" />
                                <path d="M168 21 L171 9 L174 22 Z" fill={MANE} opacity="0.55" />
                            </g>

                            <path
                                d="M155 28 C162 20 174 20 182 26 L198 35 C201 37 200 41 196 42 L178 45 C170 46 161 43 156 38 Z"
                                fill="url(#wrCoat)"
                            />
                            <path d="M183 41 L196 41 C198 41 199 39 198 37 L185 38 Z" fill="#FFFFFF" />
                            <circle cx="198" cy="37" r="2.4" fill={INK} />
                            <g className="wr-part wr-eye" style={{ transformOrigin: '175px 31px' }}>
                                <ellipse cx="175" cy="31" rx="2.4" ry="2.1" fill={INK} />
                                <circle cx="175.8" cy="30.2" r="0.8" fill="#FFFFFF" />
                            </g>
                        </g>

                        {/* Pernas do lado visível (near) */}
                        <ProfileLeg
                            part="bt"
                            hipX={82}
                            hipY={74}
                            upperPath="M75 71 C82 69 90 74 88 85 L83 106 L76 105 Z"
                            kneeX={80}
                            kneeY={105}
                            lowerPath="M76 104 L83 104 L85 137 L79 137 Z"
                            pawPath="M78 136 L89 136 C91 136 92 140 88 140 L78 140 Z"
                        />
                        <ProfileLeg
                            part="ft"
                            hipX={142}
                            hipY={74}
                            upperPath="M137 71 L146 71 L145 106 L138 106 Z"
                            kneeX={142}
                            kneeY={106}
                            lowerPath="M138 105 L145 105 L147 137 L141 137 Z"
                            pawPath="M140 136 L151 136 C153 136 154 140 150 140 L140 140 Z"
                        />
                    </g>
                </g>
            )}
        </svg>
    );
}
