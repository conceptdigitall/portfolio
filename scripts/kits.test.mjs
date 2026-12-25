// Rodar: node --test scripts/kits.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { KITS, buildCheckoutUrl, findKit, getKitOffer, pickTracking } from '../src/data/kits.ts';

const kit = findKit('kit-whatsapp');

test('preço de lançamento vale até o fim de 31/12 em Brasília', () => {
    const offer = getKitOffer(kit, new Date('2026-12-31T23:59:59-03:00'));
    assert.deepEqual([offer.cents, offer.price, offer.fullPrice, offer.until], [1990, 'R$ 19,90', 'R$ 67', '31/12']);
});

test('em 01/01 passa ao preço cheio, sem riscado', () => {
    const offer = getKitOffer(kit, new Date('2027-01-01T00:00:00-03:00'));
    assert.deepEqual([offer.cents, offer.price, offer.fullPrice, offer.until], [6700, 'R$ 67', null, null]);
});

test('checkout leva UTMs e fbclid, e descarta o resto', () => {
    const url = new URL(buildCheckoutUrl(kit, new URLSearchParams('utm_source=ig&fbclid=abc&email=x@y.z')));
    assert.equal(url.origin + url.pathname, 'https://pay.kiwify.com.br/5Exqx4Y');
    assert.equal(url.searchParams.get('utm_source'), 'ig');
    assert.equal(url.searchParams.get('fbclid'), 'abc');
    assert.equal(url.searchParams.has('email'), false);
});

test('sem UTM, a venda é atribuída ao portfólio', () => {
    assert.equal(new URL(buildCheckoutUrl(kit, new URLSearchParams())).searchParams.get('utm_source'), 'portfolio');
});

test('valores longos são cortados e vazios ignorados', () => {
    const t = pickTracking(new URLSearchParams(`utm_campaign=${'a'.repeat(500)}&utm_term=`));
    assert.equal(t.get('utm_campaign').length, 120);
    assert.equal(t.has('utm_term'), false);
});

test('slug desconhecido não encontra kit; slugs são únicos', () => {
    assert.equal(findKit('nao-existe'), undefined);
    assert.equal(findKit('constructor'), undefined);
    assert.equal(new Set(KITS.map((k) => k.slug)).size, KITS.length);
});
