import test from 'node:test';
import assert from 'node:assert/strict';
import { articleMetadata, publishedByDate } from '../../../src/lib/articles.ts';

const article = {
  title:'Viagens',description:'Pedir um café',category:'Aprenda na prática',
  readingTime:3,publishedAt:'2026-06-01',coverAlt:'Café',
};
test('article dates are normalized and draft defaults to false',() => {
  const parsed = articleMetadata.parse(article);
  assert.equal(parsed.draft,false);
  assert.equal(parsed.publishedAt.toISOString(),'2026-06-01T00:00:00.000Z');
});
test('invalid dates, durations, categories and levels fail validation',() => {
  for (const invalid of [{ publishedAt:'invalid' },{ readingTime:0 },{ readingTime:1.5 },{ category:'Other' },{ level:'B3' }]) {
    assert.equal(articleMetadata.safeParse({ ...article,...invalid }).success,false);
  }
});
test('drafts never appear and published articles are newest first without mutating input',() => {
  const posts = ['2026-01-01','2026-03-01','2026-02-01'].map((date,i) =>
    ({ id:i,data:{ draft:i === 1,publishedAt:new Date(date) } }));
  assert.deepEqual(publishedByDate([]),[]);
  assert.deepEqual(publishedByDate(posts).map(p => p.id),[2,0]);
  assert.deepEqual(posts.map(p => p.id),[0,1,2]);
});
