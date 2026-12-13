import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
let config = {}, cookie = '', body = {}, validation = {}, saved;
Object.assign(globalThis, {
 defineEventHandler: x => x, useRuntimeConfig: () => config,
 getRequestURL: e => new URL(e.url, 'https://remdom22.ru'), getCookie: () => cookie,
 setHeader: () => {}, readBody: async () => body,
 getHeader: () => '',
 createError: x => Object.assign(new Error(x.statusMessage), x),
 $fetch: async () => validation, setCookie: (...x) => { saved = x; },
 sendRedirect: (e, url, code) => ({url,code}),
});
const {default: gate} = await import('../server/middleware/00-captcha.ts');
const event = { url: '/?utm_source=test', method: 'GET' };
assert.equal(await gate(event), undefined);
config = {smartCaptchaServerKey:'test-secret',smartCaptchaClientKey:'test-client'};
const html = await gate(event);
assert.ok(html.includes('smart-captcha'));
assert.ok(!html.includes('mc.yandex.ru'));
assert.ok(html.includes('/?utm_source=test'));
await assert.rejects(() => gate({url:'/api/contact',method:'POST'}), {statusCode:403});
cookie='forged.cookie'; assert.ok((await gate(event)).includes('smart-captcha'));
const expiry=String(Date.now()+60000);
cookie=expiry+'.'+createHmac('sha256','test-secret').update(expiry).digest('hex');
assert.equal(await gate(event),undefined);
cookie=''; body={'smart-token':'test',next:'//evil.test'}; validation={status:'ok',host:'evil.test'};
await assert.rejects(() => gate({url:'/api/verify-visitor',method:'POST'}),{statusCode:403});
validation={status:'ok',host:'remdom22.ru'};
assert.deepEqual(await gate({url:'/api/verify-visitor',method:'POST'}),{url:'/',code:303});
assert.equal(saved[3].httpOnly,true); assert.equal(saved[3].secure,true);
console.log('PASS: disabled configuration, challenge, no analytics, API protection, forged/signed cookies, domain check, safe redirect, secure cookie');
