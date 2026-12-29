import test from 'node:test';
import assert from 'node:assert/strict';
import { planContactUrl, publicSettings } from '../../../src/config/settings.ts';

test('public settings support an empty preview and internal policy paths',() => {
  assert.deepEqual(publicSettings.parse({}),{});
  const settings = { privacy:'/privacidade/',terms:'https://example.org/termos',whatsapp:'5511999999999' };
  assert.deepEqual(publicSettings.parse(settings),settings);
});
test('invalid contacts, insecure origins and external relative destinations are rejected',() => {
  for (const settings of [
    { whatsapp:'012345678' },{ whatsapp:'+5511999999999' },{ whatsapp:'123' },{ email:'invalid' },
    { privacy:'//other.example' },{ terms:'/\\other.example' },{ instagram:'http://example.org' },
    { assessment:'https://user:password@example.org' },{ assessment:'/internal' },
  ]) assert.equal(publicSettings.safeParse(settings).success,false,JSON.stringify(settings));
});
test('plan links encode special characters as a single message and respect missing contacts',() => {
  assert.equal(planContactUrl(undefined,'Essencial'),undefined);
  const url = new URL(planContactUrl('https://wa.me/5511999999999','Básico & prática #1')!);
  assert.deepEqual([...url.searchParams],[['text','Olá! Tenho interesse no plano Básico & prática #1.']]);
  assert.equal(url.hash,'');
});
