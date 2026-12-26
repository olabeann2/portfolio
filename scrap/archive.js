// Report dates follow Seoul even when the reader is abroad.
const kst = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit",
});
export function today(date = new Date()) { return kst.format(date); }
export const start = "2026-12";
export const pad = n => String(n).padStart(2, "0");
export function offset(month, change) {
  const [year, m] = month.split("-").map(Number);
  return new Date(Date.UTC(year, m - 1 + change, 1)).toISOString().slice(0, 7);
}
export function monthInfo(month) {
  const [year, m] = month.split("-").map(Number);
  return {year, m, first:new Date(Date.UTC(year, m - 1, 1)).getUTCDay(),
    length:new Date(Date.UTC(year, m, 0)).getUTCDate()};
}
export function isDate(value) {
  if (typeof value !== "string" || !/^\d{4}-(0[1-9]|1[0-2])-\d{2}$/.test(value)) return false;
  const day = Number(value.slice(8));
  return day > 0 && day <= monthInfo(value.slice(0,7)).length;
}
export function dayLabel(day) {
  const dt = new Date(day + "T00:00:00Z");
  return dt.getUTCMonth()+1 + "월 " + dt.getUTCDate() + "일 " + "일월화수목금토"[dt.getUTCDay()] + "요일";
}
function isPublicLink(link) {
  try {
    const url = new URL(link);
    return url.protocol === "https:" && !url.username && !url.password && url.hostname.includes(".") &&
      !/(^|\.)dabin-lim\.(com|co\.kr)\.?$/i.test(url.hostname);
  } catch { return false; }
}
// Keep a small snapshot so readers can open originals without loading every past month.
export function savedArticles(raw) {
  const articles = new Map();
  if (!Array.isArray(raw)) return articles;
  for (const row of raw) {
    if (!row || !isDate(row.date) || typeof row.url !== "string" || !isPublicLink(row.url) ||
      ![row.title,row.source].every(v => typeof v === "string" && v.trim())) continue;
    const {date, url, title, source} = row;
    // Older bookmarks have no read flag. Keep them in the same position and unread.
    articles.set(url, {date, url, title, source, ...(row.read === true ? {read:true} : {})});
  }
  return articles;
}
export function validIssue(day, items) {
  return isDate(day) && Array.isArray(items) && items.length === 5 &&
    items.every(item => item && ["title","topic","source","summary","note"].every(
      key => typeof item[key] === "string" && item[key].trim().length > 0) &&
      isDate(item.published) && item.published <= day && isPublicLink(item.url) &&
      (!item.official || isPublicLink(item.official))) &&
    new Set(items.map(x => x.url)).size === items.length;
}
export function selectIssues(raw, month, now) {
  const dates = Object.keys(raw).sort();
  const result = new Map();
  for (const date of dates) {
    if (date.startsWith(month + "-") && date <= now && validIssue(date, raw[date])) result.set(date,raw[date]);
  }
  if (dates.length && !result.size) throw Error("No valid issue");
  return result;
}
const normalized = s => s.normalize("NFC").toLowerCase().replace(/\s+/g, "");
export const pageSize = 10;
export function savedPage(articles, {query="", year="", month="", unread=false, order="newest", limit=pageSize}={}) {
  const term = normalized(query);
  // Map insertion order is save order, even when a reader saves an old issue today.
  const matches = Array.from(articles.values()).filter(row =>
    (!year || row.date.slice(0,4) === year) && (!month || row.date.slice(5,7) === month) &&
    (!term || [row.title,row.source].some(text => normalized(text).includes(term))));
  const pending = matches.filter(row => !row.read);
  const rows = unread ? pending : matches;
  if (order === "newest") rows.reverse();
  return {total:matches.length, unread:pending.length, rows:rows.slice(0,limit),
    remaining:Math.max(0,rows.length-limit)};
}
export function searchIssues(dates, term) {
  const query = normalized(term);
  return new Map([...dates].map(([date, articles]) => [date, articles.filter(row =>
    ["topic","source","title","summary","note"].some(key=>normalized(row[key]).includes(query))
  )]).filter(([, rows]) => rows.length));
}
