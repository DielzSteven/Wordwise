// Makes the two small dictionary files the site loads, from words.json (common words, then rare ones).
// Run it after changing words.json:  node build-dict.js
//  words5.json  only the 5-letter words, so Guess word is ready at once
//  dict.json    every word, stored as "letters shared with the word before" + "the rest" (ABANDON, 7ED), which downloads smaller
const fs = require('fs');
const lists = JSON.parse(fs.readFileSync('words.json', 'utf8')).map(s => s.split(' ').filter(Boolean).sort());
const pack = ws => {
  let p = '';
  return ws
    .map(w => {
      let n = 0;
      while (n < 35 && n < p.length && n < w.length && p[n] === w[n]) n++;
      p = w;
      return n.toString(36) + w.slice(n);
    })
    .join(' ');
};
const unpack = s => {
  let p = '';
  return s.split(' ').map(t => (p = p.slice(0, parseInt(t[0], 36)) + t.slice(1)));
};
const packed = lists.map(pack);
if (packed.some((s, i) => unpack(s).join(' ') !== lists[i].join(' ')))
  throw new Error('The packed words do not match words.json');
fs.writeFileSync('dict.json', JSON.stringify(packed));
fs.writeFileSync('words5.json', JSON.stringify(lists.map(l => l.filter(w => w.length === 5).join(' '))));
console.log(lists.map(l => l.length).join(' + '), 'words');
