import { strict as assert } from 'node:assert';
import { readFileSync as read, readdirSync as ls } from 'node:fs';
import { today, start, isDate, monthInfo, dayLabel, offset, savedArticles, savedPage, validIssue, searchIssues, selectIssues } from '../scrap/archive.js';
const root = new URL('../',import.meta.url);
const load = name => read(new URL(name,root),'utf8');
const index = load('index.html');
assert.equal((index.match(/href="scrap\/"/g)||[]).length,1);
assert.equal((index.match(/data-kind="/g)||[]).length,12);
const page = load('scrap/index.html');
const script = load('scrap/scrap.js');
assert.ok(index.includes('출근길 IT 기사와 한 줄 메모'));
assert.ok(page.includes('매일 아침 9시, 출근길에 IT 기사 다섯 편을 읽습니다.'));
assert.ok(page.includes('나중에 읽기') && page.includes('한 줄 메모'));
assert.doesNotMatch(page+script, /PM의 질문|관련 기획|실무에 적용한다면|row\.related/);
assert.doesNotMatch(page.split('<template id="story">')[1]+script, /\.\.\/#/);
assert.ok(index.includes('id="plants-calendar"'), "Preserve the existing calendar rationale link");
assert.ok(index.split('id="plants-calendar-feedback"')[1].split("</article>")[0]
  .includes("관리 캘린더 개선과 사용자 답변"), "Preserve the feedback board");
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
    for (const item of items) {
      assert.ok(item.note.trim() && !item.note.includes("?"));
      assert.ok(!("related" in item || "action" in item || "insight" in item));
    }
    all.set(day,items);
  }
}
const sample = all.get('2026-12-26');
assert.ok(!validIssue('2026-12-26',sample.slice(1)));
assert.ok(!validIssue('2026-12-26',Array(5).fill(sample[0])));
assert.ok(!validIssue('2026-12-26',[{...sample[0],url:'javascript:bad()'},...sample.slice(1)]));
assert.ok(!validIssue('2026-12-26',[{...sample[0],published:'2026-12-27'},...sample.slice(1)]));
const entry = {...sample[0],date:'2026-12-26'};
assert.ok(!validIssue(entry.date,[{...entry,note:' '},...sample.slice(1)]));
assert.ok(!validIssue(entry.date,[{...entry,official:'https://dabin-lim.com/#methods'},...sample.slice(1)]));
const saves = savedArticles([entry,entry,null,{...entry,url:"javascript:bad()"},
  {...entry,date:"bad",url:sample[1].url},{...entry,url:"https://www.dabin-lim.com/"}]);
assert.equal(saves.size,1);
assert.deepEqual([...saves.values()],[{date:entry.date,url:entry.url,title:entry.title,source:entry.source}]);
assert.equal(savedArticles(null).size,0);
assert.equal(savedPage(saves).unread,1);
// Use mixed dates and deliberately different save order. Queries cover hidden pages too.
const fixtures = Array.from({length:25},(_,i)=>({
  title: i===0 ? "한글 검색어" : "Article "+i, url:"https://example.org/news/"+i,
  source:i%2 ? "매체 하나" : "매체 둘", read:i%3===1,
  date:["2026-12-25","2027-01-10","2026-11-03","2027-12-25"][i%4]
}));
const shelf = savedArticles(JSON.parse(JSON.stringify(fixtures)));
const recent = savedPage(shelf);
assert.equal(recent.total,25);
assert.equal(recent.unread,17);
assert.equal(recent.rows[0].url,fixtures.at(-1).url);
assert.equal(recent.rows.length,10);
assert.equal(recent.remaining,15);
assert.equal(savedPage(shelf,{limit:20}).remaining,5);
const complete = savedPage(shelf,{limit:30});
assert.equal(complete.remaining,0);
assert.deepEqual(complete.rows.map(row=>row.url),fixtures.map(row=>row.url).reverse());
assert.equal(savedPage(shelf,{query:"한 글 검 색 어".normalize("NFD")}).rows[0].url,fixtures[0].url);
assert.equal(savedPage(shelf,{query:"매체하나"}).total,12);
assert.equal(savedPage(shelf,{query:"없는 기사"}).total,0);
assert.equal(savedPage(shelf,{month:"12"}).total,13);
assert.equal(savedPage(shelf,{year:"2027"}).total,12);
assert.equal(savedPage(shelf,{year:"2026",month:"01"}).total,0);
assert.equal(savedPage(shelf,{unread:true}).remaining,7);
const subset = savedPage(shelf,{query:"aRTiCle",year:"2027",month:"01",unread:true,order:"oldest"});
assert.deepEqual(subset.rows.map(row=>row.title),[5,9,17,21].map(i=>fixtures[i].title));
assert.deepEqual([...shelf.keys()],fixtures.map(row=>row.url));
assert.equal(savedPage(new Map()).remaining,0);
console.log("Passed: legacy bookmarks, read flags, pagination, sorting, full-list search, year/month filters");
const baseline = Object.fromEntries([...all].filter(([d])=>d<='2026-12-26'));
assert.deepEqual([...selectIssues(baseline,start,'2026-12-25').keys()],['2026-12-24','2026-12-25']);
const data = selectIssues(baseline,start,'2026-12-26');
assert.equal(searchIssues(data,'갱신 시각').get('2026-12-25')[0].title,baseline['2026-12-25'][1].title);
assert.equal(searchIssues(data,'카 카 오').size,2);
assert.equal(searchIssues(data,'sHEll').get('2026-12-26').length,1);
assert.equal(searchIssues(data,'없는검색어').size,0);
assert.equal(searchIssues(data,'').size,3);
assert.equal([...data.keys()].at(-1),'2026-12-26');
console.log('Passed: calendar, Korea time, search, article validation, one-line notes, bookmark data, original links, '+all.size+' issues, '+all.size*5+' articles');
