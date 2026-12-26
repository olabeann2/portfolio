import { strict as assert } from 'node:assert';
import { readFileSync as read, readdirSync as ls } from 'node:fs';
import { today, start, isDate, monthInfo, dayLabel, offset, examples, validIssue, searchIssues, selectIssues } from '../scrap/archive.js';
const root = new URL('../',import.meta.url);
const load = name => read(new URL(name,root),'utf8');
const index = load('index.html');
assert.equal((index.match(/href="scrap\/"/g)||[]).length,1);
assert.equal((index.match(/data-kind="/g)||[]).length,12);
for(const [anchor] of examples.values()) assert.ok(index.includes('id="' + anchor + '"'),anchor);
assert.ok(index.includes('id="plants-calendar"'), "Preserve the existing calendar rationale link");
assert.ok(index.split('id="' + examples.get("plants")[0] + '"')[1].split("</article>")[0]
  .includes("관리 캘린더 개선과 사용자 답변"), "Point the reading example to the feedback board");
assert.equal(today(new Date('2026-12-31T14:59:59Z')), '2026-12-31');
assert.equal(today(new Date('2026-12-31T15:00:00Z')), '2027-01-01');
assert.equal(offset('2027-01',-1), start);
assert.equal(offset(start,1), '2027-01');
assert.equal(monthInfo('2028-02').length,29);
assert.equal(monthInfo(start).first,2);
assert.equal(isDate('2027-02-29'),false);
assert.equal(isDate('2028-02-29'),true);
assert.equal(isDate('2027-12-32'),false);
assert.equal(dayLabel('2026-12-26'),'12월 26일 토요일');
const all = new Map();
for(const file of ls(new URL('scrap/data/',root)).filter(file=>file.endsWith('.json'))) {
  assert.match(file,/^\d{4}-(0[1-9]|1[0-2])\.json$/);
  const data = JSON.parse(load('scrap/data/' + file));
  for (const [day, items] of Object.entries(data)) {
    assert.equal(day.slice(0,7),file.slice(0,7));
    assert.ok(validIssue(day,items),day);
    all.set(day,items);
  }
}
const sample = all.get('2026-12-26');
assert.ok(!validIssue('2026-12-26',sample.slice(1)));
assert.ok(!validIssue('2026-12-26',Array(5).fill(sample[0])));
assert.ok(!validIssue('2026-12-26',[{...sample[0],url:'javascript:bad()'},...sample.slice(1)]));
assert.ok(!validIssue('2026-12-26',[{...sample[0],published:'2026-12-27'},...sample.slice(1)]));
const baseline = Object.fromEntries([...all].filter(([d])=>d<='2026-12-26'));
assert.deepEqual([...selectIssues(baseline,start,'2026-12-25').keys()],['2026-12-24','2026-12-25']);
const data = selectIssues(baseline,start,'2026-12-26');
assert.equal(searchIssues(data,'카 카 오').size,2);
assert.equal(searchIssues(data,'sHEll').get('2026-12-26').length,1);
assert.equal(searchIssues(data,'없는검색어').size,0);
assert.equal(searchIssues(data,'').size,3);
assert.equal([...data.keys()].at(-1),'2026-12-26');
console.log('Passed: calendar, Korea time, search, article validation, linked examples, '+all.size+' issues, '+all.size*5+' articles');
