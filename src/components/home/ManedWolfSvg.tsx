/**
 * Lobo-guará em perfil (voltado à direita) com pernas articuladas em dois segmentos,
 * orelhas, cauda e olho expressivos. Suporta estados vivos via classes CSS em
 * wolf-runner.css: wr-idle, wr-walk, wr-run, wr-jump e wr-lie.
 */

const COAT_FAR = '#C9781A';
const SOCK = '#3D5BFF';
const SOCK_FAR = '#2638A8';
const INK = '#0B1030';

interface LegProps {
    hip: [number, number];
    knee: [number, number];
    paw: [number, number];
    part: 'ft' | 'bt';
    far?: boolean;
}

function Leg({ hip, knee, paw, part, far }: LegProps) {
    const shin = part === 'ft' ? 'fs' : 'bs';
    const toe = part === 'ft' ? 6 : 7;
    return (
        <g
            className={`wr-part wr-${part}${far ? ' wr-far' : ''}`}
            style={{ transformOrigin: `${hip[0]}px ${hip[1]}px` }}
        >
            <line
                x1={hip[0]}
                y1={hip[1]}
                x2={knee[0]}
                y2={knee[1]}
                stroke={far ? COAT_FAR : 'url(#wrCoat)'}
                strokeWidth={part === 'ft' ? 6.5 : 8}
                strokeLinecap="round"
            />
            <g className={`wr-part wr-${shin}`} style={{ transformOrigin: `${knee[0]}px ${knee[1]}px` }}>
                <polyline
                    points={`${knee[0]},${knee[1]} ${paw[0]},${paw[1]} ${paw[0] + toe},${paw[1] + 1}`}
                    fill="none"
                    stroke={far ? SOCK_FAR : SOCK}
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </g>
        </g>
    );
}

export default function ManedWolfSvg() {
    return (
        <svg viewBox="0 0 220 150" className="block w-full h-auto overflow-visible" focusable="false">
            <defs>
                <linearGradient id="wrCoat" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FCE026" />
                    <stop offset="100%" stopColor="#F08C1A" />
                </linearGradient>
            </defs>

            {/* Sombra de chão: ancora o lobo à borda da seção e encolhe no pulo */}
            <ellipse className="wr-part wr-shadow" cx="112" cy="146" rx="58" ry="3.5" fill="#000" opacity="0.45" />

            {/* Rastro de velocidade em amarelo Concept (visível correndo ou pulando) */}
            <g className="wr-trail" stroke="#FCE026" strokeLinecap="round" strokeWidth="2.5">
                <line x1="2" y1="62" x2="30" y2="62" />
                <line x1="12" y1="80" x2="44" y2="80" />
                <line x1="0" y1="98" x2="22" y2="98" />
            </g>

            {/* Corpo principal: abaixa quando deita (wr-lie) e inclina no pulo (wr-jump) */}
            <g className="wr-part wr-body" style={{ transformOrigin: '112px 96px' }}>
                <g className="wr-part wr-bob" style={{ transformOrigin: '112px 80px' }}>
                    <Leg far part="bt" hip={[74, 76]} knee={[80, 106]} paw={[74, 140]} />
                    <Leg far part="ft" hip={[142, 78]} knee={[144, 108]} paw={[144, 140]} />

                    {/* Cauda espessa com ponta branca */}
                    <g className="wr-part wr-tail" style={{ transformOrigin: '66px 70px' }}>
                        <path
                            d="M68 64 C50 58 34 68 27 88 C25 97 32 100 37 94 C45 82 55 78 70 76 Z"
                            fill="url(#wrCoat)"
                        />
                        <path d="M27 88 C25 97 32 100 37 94 C35 89 31 86 27 88 Z" fill="#FFFFFF" />
                    </g>

                    {/* Tronco */}
                    <path
                        d="M62 66 C74 52 128 48 150 54 C162 58 166 72 158 82 C146 92 100 94 76 88 C62 84 56 76 62 66 Z"
                        fill="url(#wrCoat)"
                    />

                    {/* Pescoço, juba escura e cabeça com orelhas grandes */}
                    <g className="wr-part wr-head" style={{ transformOrigin: '150px 64px' }}>
                        <path d="M138 58 C147 45 157 35 167 30 L179 44 C171 52 163 62 157 78 Z" fill="url(#wrCoat)" />
                        <path d="M136 56 C146 44 156 34 166 29 L171 35 C162 42 154 52 148 62 Z" fill={INK} />

                        {/* Orelhas características do lobo-guará com micro-movimento */}
                        <g className="wr-part wr-ear" style={{ transformOrigin: '170px 26px' }}>
                            <path d="M166 28 L163 5 L178 24 Z" fill="url(#wrCoat)" />
                            <path d="M176 25 L181 3 L187 26 Z" fill="url(#wrCoat)" />
                            <path d="M168 24 L166 12 L174 22 Z" fill={INK} opacity="0.55" />
                        </g>

                        {/* Focinho */}
                        <path
                            d="M163 31 C169 22 182 21 189 27 L206 37 C209 39 209 44 204 45 L186 48 C179 49 170 46 164 41 Z"
                            fill="url(#wrCoat)"
                        />
                        <path d="M196 44 L205 44 C207 44 208 42 207 40 L198 41 Z" fill="#FFFFFF" />
                        <circle cx="206" cy="40" r="2.6" fill={INK} />
                        {/* Olho com piscada suave em vigília e cochilo quando deita */}
                        <circle className="wr-part wr-eye" cx="184" cy="33" r="2.1" fill={INK} style={{ transformOrigin: '184px 33px' }} />
                    </g>

                    <Leg part="bt" hip={[82, 76]} knee={[88, 106]} paw={[82, 140]} />
                    <Leg part="ft" hip={[150, 78]} knee={[152, 108]} paw={[152, 140]} />
                </g>
            </g>
        </svg>
    );
}
