import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isAuthorCited, splitReport } from './sections.ts';

test('splits body, notes and bibliography in either order', () => {
  const expected = { body: 'Body [1].', notes: '1. Smith, Book, 2.', bibliography: 'Smith, Ann. Book.' };
  assert.deepEqual(splitReport('Body [1].\n\n## Notes\n1. Smith, Book, 2.\n\n## Bibliography\nSmith, Ann. Book.\n'), expected);
  assert.deepEqual(splitReport('Body [1].\n\nReferences\nSmith, Ann. Book.\n\nEndnotes:\n1. Smith, Book, 2.\n'), expected);
});

test('works with only one section and with none', () => {
  assert.deepEqual(splitReport('Body.\nWorks Cited\nSmith.'), { body: 'Body.', notes: '', bibliography: 'Smith.' });
  assert.deepEqual(splitReport('Notes\n1. Smith.'), { body: '', notes: '1. Smith.', bibliography: '' });
  assert.equal(splitReport('My sources say this bibliography is missing.'), null);
  assert.equal(splitReport(''), null);
  assert.deepEqual(splitReport('Body.\nNotes\n\nBibliography\nSmith.'), { body: 'Body.', notes: '', bibliography: 'Smith.' });
});

test('accepts decorated headings, colon inside or outside the bold', () => {
  for (const heading of ['# **Works Cited**', '**Works Cited**:', '**Works Cited:**', '__Works Cited:__', 'WORKS CITED :']) {
    assert.equal(splitReport(`Body.\r\n${heading}\r\nSmith.`)?.bibliography, 'Smith.', heading);
  }
});

test('finds the author by last name, as a whole word', () => {
  const notes = '1. Walter A. McDougall, The Heavens and the Earth, 20.\n2. Siddiqi, Challenge to Apollo, 60.';
  assert.ok(isAuthorCited('McDougall', notes));
  assert.ok(isAuthorCited('McDougall, Walter A.', notes));
  assert.ok(isAuthorCited('siddiqi', notes));
  assert.ok(isAuthorCited('Müller', 'as MÜLLER argues'));
  assert.ok(!isAuthorCited('Neufeld, Michael J.', notes));
  assert.ok(!isAuthorCited('Hall', notes + ' shall'));
  assert.ok(!isAuthorCited('Li', 'He was alive.'));
  assert.ok(!isAuthorCited('', notes));
  assert.ok(!isAuthorCited(undefined, notes));
});
