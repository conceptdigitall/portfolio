export type WolfPostureId = 'vigilia' | 'passada' | 'mira' | 'assinatura';

export interface WolfPosture {
    id: WolfPostureId;
    code: string;
    label: string;
    chapter: string;
    targetId: string;
    /** Traços estruturais principais (branco puro) */
    basePaths: string[];
    /** Malha geométrica interna sutil (azul elétrico) */
    facetPaths: string[];
    /** Assinatura cirúrgica em amarelo Concept (#FCE026) */
    accentPaths: string[];
    /** Vértices de constelação [x, y] */
    vertices: [number, number][];
    /** Ponto focal principal (olho / nó energético) */
    focusPoint: [number, number];
}

export const WOLF_POSTURES: WolfPosture[] = [
    {
        id: 'vigilia',
        code: '01',
        label: 'Vigília',
        chapter: 'Início',
        targetId: 'inicio',
        basePaths: [
            'M40 212 L108 150 L150 134 L255 118 L292 98 L302 62 L314 84 L326 58 L332 90 L366 110 L338 115 L312 119',
            'M108 150 L122 184 L40 212',
            'M290 152 L284 196 L300 246 L316 250',
            'M272 164 L262 200 L272 248 L284 250',
            'M290 152 L272 164 L196 162 L176 172',
            'M176 172 L150 206 L168 248 L182 250',
            'M150 134 L144 178 L118 214 L104 250 L116 252',
        ],
        facetPaths: [
            'M150 134 L196 162 L255 118',
            'M255 118 L272 164 L290 152',
            'M150 134 L176 172 L144 178',
        ],
        accentPaths: [
            'M312 119 L300 142 L290 152',
            'M255 118 L292 98 L302 62',
        ],
        vertices: [
            [40, 212], [108, 150], [150, 134], [255, 118],
            [292, 98], [302, 62], [326, 58], [366, 110],
            [290, 152], [284, 196], [176, 172], [118, 214],
        ],
        focusPoint: [332, 96],
    },
    {
        id: 'passada',
        code: '02',
        label: 'Passada',
        chapter: 'Serviços',
        targetId: 'servicos',
        basePaths: [
            'M24 166 L96 140 L152 130 L264 118 L308 106 L316 70 L328 92 L342 68 L345 98 L380 116 L348 124 L318 128',
            'M96 140 L108 164 L24 166',
            'M296 154 L322 192 L352 232 L368 232',
            'M276 162 L288 202 L274 244 L290 246',
            'M296 154 L276 162 L192 160 L158 164',
            'M158 164 L120 202 L82 238 L98 242',
            'M152 130 L166 176 L192 216 L176 248 L192 248',
        ],
        facetPaths: [
            'M152 130 L192 160 L264 118',
            'M264 118 L296 154 L318 128',
            'M96 140 L158 164 L152 130',
        ],
        accentPaths: [
            'M152 130 L264 118 L308 106',
            'M318 128 L296 154 L322 192',
        ],
        vertices: [
            [24, 166], [96, 140], [152, 130], [264, 118],
            [308, 106], [316, 70], [342, 68], [380, 116],
            [296, 154], [352, 232], [158, 164], [82, 238],
        ],
        focusPoint: [344, 104],
    },
    {
        id: 'mira',
        code: '03',
        label: 'Mira',
        chapter: 'Sistemas & Projetos',
        targetId: 'sistemas',
        basePaths: [
            'M148 134 L126 42 L176 96 L224 96 L274 42 L252 134',
            'M148 134 L132 178 L166 220 L200 252 L234 220 L268 178 L252 134',
            'M176 96 L200 132 L224 96',
            'M148 134 L200 132 L252 134',
            'M166 220 L200 212 L234 220',
            'M132 178 L178 176 L200 212 L222 176 L268 178',
        ],
        facetPaths: [
            'M126 42 L162 118 L148 134',
            'M274 42 L238 118 L252 134',
            'M200 132 L200 212',
            'M162 118 L200 132 L238 118',
        ],
        accentPaths: [
            'M164 150 L182 158 L168 164 Z',
            'M236 150 L218 158 L232 164 Z',
            'M188 228 L200 252 L212 228',
        ],
        vertices: [
            [126, 42], [274, 42], [176, 96], [224, 96],
            [148, 134], [252, 134], [200, 132], [132, 178],
            [268, 178], [166, 220], [234, 220], [200, 252],
        ],
        focusPoint: [200, 158],
    },
    {
        id: 'assinatura',
        code: '04',
        label: 'Assinatura',
        chapter: 'Contato',
        targetId: 'contato',
        basePaths: [
            'M96 248 L146 218 L178 164 L224 114 L244 76 L252 44 L266 70 L282 46 L286 80 L322 100 L290 108 L266 116',
            'M266 116 L252 154 L248 202 L262 248 L280 248',
            'M236 164 L226 206 L236 248 L250 248',
            'M178 164 L162 210 L188 248 L214 248',
            'M146 218 L108 232 L96 248 L150 248',
        ],
        facetPaths: [
            'M178 164 L236 164 L224 114',
            'M224 114 L252 154 L266 116',
            'M146 218 L188 248 L178 164',
        ],
        accentPaths: [
            'M224 114 L244 76 L252 44',
            'M266 116 L252 154 L236 164',
            'M78 252 L322 252',
        ],
        vertices: [
            [96, 248], [146, 218], [178, 164], [224, 114],
            [244, 76], [252, 44], [282, 46], [322, 100],
            [266, 116], [252, 154], [262, 248], [188, 248],
        ],
        focusPoint: [284, 88],
    },
];
