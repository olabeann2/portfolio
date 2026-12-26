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
export const examples = new Map([
  ["namane", ["namane-evidence", "나마네페이 결제 흐름"]],
  ["store", ["store-evidence", "말마프렌즈 주문·배송 화면"]],
  ["pony", ["pony-evidence", "렛츠런플레이 예약 설계"]],
  ["egrit", ["egrit-evidence", "Egrit 학습 미션 분석"]],
  ["jamfit", ["jamfit-flows", "잼핏 사용자 행동 분석"]],
  ["plants", ["plants-calendar-feedback", "모두의 식물 관리 캘린더 개선 사례"]],
  ["knowhow", ["knowhow-qa", "노하우집 환불 QA"]],
  ["reeltrip", ["reeltrip-ia", "릴트립 화면 구성"]],
]);
function isPublicLink(link) {
  try {
    const url = new URL(link);
    return url.protocol === "https:" && !url.username && !url.password && url.hostname.includes(".");
  } catch { return false; }
}
export function validIssue(day, items) {
  return isDate(day) && Array.isArray(items) && items.length === 5 &&
    items.every(item => item && ["title","topic","source","summary","insight","action"].every(
      key => typeof item[key] === "string" && item[key].trim().length > 0) &&
      isDate(item.published) && item.published <= day && isPublicLink(item.url) &&
      (!item.official || isPublicLink(item.official)) && (!item.related || examples.has(item.related))) &&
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
export function searchIssues(dates, term) {
  const query = normalized(term);
  return new Map([...dates].map(([date, articles]) => [date, articles.filter(row =>
    ["topic","source","title","summary","insight","action"].some(key=>normalized(row[key]).includes(query))
  )]).filter(([, rows]) => rows.length));
}
