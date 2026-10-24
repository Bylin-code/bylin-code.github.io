const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('assets/js/analytics.js', 'utf8');
function setup(search = '', storage = new Map(), tracker) {
  const calls = [];
  let click;
  const location = new URL('https://bradylin.com/' + search);
  const context = {
    URL, URLSearchParams, Promise,
    window: { location, umami: { track: tracker || ((...args) => calls.push(args)) } },
    sessionStorage: {
      getItem: k => storage.get(k), setItem: (k, v) => storage.set(k, v), removeItem: k => storage.delete(k)
    },
    document: { addEventListener: (name, handler) => { click = handler; } }
  };
  vm.runInNewContext(source, context);
  return { calls, context, click(href, dataset = {}) {
    const event = { target: { closest: () => ({ href, dataset }) } };
    click(event);
    assert.equal(event.defaultPrevented, undefined);
  } };
}
test('campaign survives internal navigation and only approved properties are sent', () => {
  const storage = new Map();
  setup('?utm_source=acme&utm_medium=application&email=private', storage);
  const page = setup('', storage);
  page.click('https://bradylin.com/assets/files/brady-lin-resume.pdf', { portfolioEvent: 'resume_download' });
  assert.equal(page.calls[0][0], 'resume_download');
  assert.deepEqual(JSON.parse(JSON.stringify(page.calls[0][1])), { utm_source: 'acme', utm_medium: 'application', page: '/' });
  setup('?utm_source=linkedin', storage);
  const next = setup('', storage);
  next.click('/resume/');
  assert.equal(next.calls[0][1].utm_source, 'linkedin');
  assert.equal(next.calls[0][1].utm_medium, undefined);
});
test('contact and resume links work with nested click targets and unrelated links are ignored', () => {
  const page = setup();
  page.click('/resume/');
  page.click('/contact/');
  page.click('mailto:owner@example.com?subject=private');
  page.click('https://www.linkedin.com/in/example');
  page.click('https://linkedin.com.example.org/');
  page.click('/projects/');
  assert.deepEqual(page.calls.map(c => c[0]), ['resume_click', 'contact_click', 'contact_click', 'contact_click']);
  assert.deepEqual(page.calls.slice(1).map(c => c[1].channel), ['contact_page', 'email', 'linkedin']);
  assert.ok(!JSON.stringify(page.calls).includes('owner@example.com'));
});
test('expired attribution is discarded', () => {
  const storage = new Map([['portfolio-campaign', JSON.stringify({ expires: 0, campaign: { utm_source: 'old' } })]]);
  const page = setup('', storage);
  page.click('/resume/');
  assert.equal(page.calls[0][1].utm_source, undefined);
});
test('blocked storage, missing tracker, and failed requests never break clicks', async () => {
  const storage = { get() { throw Error('blocked'); } };
  const page = setup('', storage, () => { throw Error('blocked'); });
  assert.doesNotThrow(() => page.click('/resume/'));
  delete page.context.window.umami;
  assert.doesNotThrow(() => page.click('/resume/'));
  const rejected = setup('', new Map(), () => Promise.reject(Error('network')));
  rejected.click('/resume/');
  await new Promise(resolve => setImmediate(resolve));
});
