const $ = id => document.getElementById(id);
const KEY = "pm-career-board.v1";
const labels = {none:"미체크",saved:"관심",preparing:"준비 중",submitted:"지원 완료",interview:"면접 중",accepted:"합격",rejected:"불합격",withdrawn:"지원 안 함"};
const final = new Set(["accepted","rejected","withdrawn"]);
const applied = new Set(["submitted","interview","accepted","rejected"]);
const validDate = v => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v)) && new Date(v+"T00:00:00Z").toISOString().slice(0,10)===v;
const formatter = new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Seoul",year:"numeric",month:"2-digit",day:"2-digit"});
const today = () => {const p=Object.fromEntries(formatter.formatToParts().map(x=>[x.type,x.value]));return [p.year,p.month,p.day].join("-")};
const dayMS=86400000;
const stamp = d => new Date(d+"T00:00:00Z").getTime();
const iso = dt => dt.toISOString().slice(0,10);
const gap = d => Math.round((stamp(d)-stamp(today()))/dayMS);
let all=[], selected=null, tab="all", month=new Date(today().slice(0,7)+"-01T00:00:00Z"), view="calendar", local={};
let storageWarning=false;
function normalize(value){
  const out={};
  if(!value||typeof value!=="object"||Array.isArray(value))return out;
  for(const [id,v] of Object.entries(value)){
    if(!/^[\w-]{1,100}$/.test(id)||id==="__proto__"||id==="constructor"||id==="prototype"||!v||typeof v!=="object")continue;
    const status=Object.hasOwn(labels,v.status)?v.status:"none";
    const target=validDate(v.target)?v.target:"";
    const record={status,target};
    if(applied.has(status)&&validDate(v.appliedOn)&&v.appliedOn<=today())record.appliedOn=v.appliedOn;
    if(status!=="none"||target)out[id]=record;
  }
  return out;
}
function tell(text){$("feedback").textContent=text}
function save(){try{localStorage.setItem(KEY,JSON.stringify(local));}catch{storageWarning=true;tell("브라우저 저장이 제한되어 있어요. 변경 내용은 내보내기로 백업하세요.")}}
try{local=normalize(JSON.parse(localStorage.getItem(KEY)||"{}"))}catch{storageWarning=true}
if(location.hash.startsWith("#setup=")){
  try{
    const seed=normalize(JSON.parse(decodeURIComponent(location.hash.slice(7))));
    let changed=false;for(const [id,v] of Object.entries(seed)){if(!Object.hasOwn(local,id)){local[id]=v;changed=true}}
    if(changed)save();
  }catch{tell("가져오기 링크가 올바르지 않아요.")}
  history.replaceState(null,"",location.pathname+location.search);
}
function el(tag,attrs={},...children){
  const n=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs)){
    if(k==="class")n.className=v;else if(k==="text")n.textContent=v;else if(k==="hidden")n.hidden=v;else if(k.startsWith("data-")||k.startsWith("aria-")||k==="role")n.setAttribute(k,v);else n[k]=v;
  }
  for(const c of children)if(c!==null&&c!==undefined)n.append(c);
  return n;
}
// Deadline dates are Korea-local. An omitted time means the end of the day.
function closesAt(j){
  if(!validDate(j.deadline))return Infinity;
  const time=/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(j.time)?j.time:"24:00";
  return Date.parse(j.deadline+"T"+time+":00+09:00");
}
function state(j){return j.state==="closed"||closesAt(j)<=Date.now()?"closed":j.state}
function personal(j){return local[j.id]||{status:"none"}}
function isApplied(j){return applied.has(personal(j).status)}
function archived(j){return personal(j).status==="withdrawn"||state(j)==="closed"}
function hasDeadline(j){return state(j)==="open"&&validDate(j.deadline)}
function changed(j,status){
  // Keep legacy backup fields intact without displaying or using previous target dates.
  const v={...personal(j),status};
  if(!applied.has(status))delete v.appliedOn;
  if(!isApplied(j)&&applied.has(status)){
    selected=null;
    if(status==="submitted"){
      v.appliedOn=today();
      month=new Date(v.appliedOn.slice(0,7)+"-01T00:00:00Z");
    }
  }
  if(status==="none"&&!v.target)delete local[j.id];else local[j.id]=v;
  save();
  render();
}
function fmt(date){return date?date.replaceAll("-","."):"일자 미공개"}
function dateBadge(j){
  const s=state(j);
  if(s==="closed")return ["마감","closed"];
  if(s==="check")return ["확인 필요","check"];
  if(s==="rolling"||!j.deadline)return ["상시·미정",""];
  const g=gap(j.deadline);
  return [g===0?"오늘 마감":g===1?"D-1":g<=7?"D-"+g:fmt(j.deadline).slice(5),g<=3?"urgent":""];
}
function renderStats(){
  const current=all.filter(j=>!archived(j));
  $("total").textContent=current.length;
  $("soon").textContent=current.filter(j=>hasDeadline(j)&&gap(j.deadline)<=7).length;
  $("rolling").textContent=current.filter(j=>!j.deadline).length;
  $("submitted").textContent=all.filter(isApplied).length;
}
function matchesBase(j){
  const q=$("search").value.trim().toLocaleLowerCase("ko");
  if(q&&![j.company,j.title,j.category,j.scope,j.location].join(" ").toLocaleLowerCase("ko").includes(q))return false;
  if($("category").value&&j.category!==$("category").value)return false;
  const p=$("progressFilter").value,s=personal(j).status;
  if(p==="tracked"&&s==="none")return false;
  if(p==="done"&&!final.has(s))return false;
  if(p&&p!=="tracked"&&p!=="done"&&s!==p)return false;
  return true;
}
function eventMap(applications){
 const map=new Map();
 for(const j of applications){
  const date=personal(j).appliedOn;
  if(!date)continue;
  if(!map.has(date))map.set(date,[]);
  map.get(date).push(j);
 }
 return map;
}
function renderCalendar(){
 const label=month.getUTCFullYear()+"년 "+(month.getUTCMonth()+1)+"월";$("monthLabel").textContent=label;
 // List filters and closed postings must never hide application history.
 const applications=all.filter(isApplied);
 const map=eventMap(applications);
 if(selected&&!map.has(selected))selected=null;
 const start=new Date(month.getTime()-month.getUTCDay()*dayMS);
 const last=new Date(Date.UTC(month.getUTCFullYear(),month.getUTCMonth()+1,0)).getUTCDate();
 const cells=Math.ceil((month.getUTCDay()+last)/7)*7;
 const frag=document.createDocumentFragment();
 for(let i=0;i<cells;i++){
  const dt=new Date(start.getTime()+i*dayMS), date=iso(dt), events=map.get(date)||[];
  const b=el("button",{type:"button",class:"day"+(dt.getUTCMonth()!==month.getUTCMonth()?" outside":"")+(date===today()?" today":""),"aria-label":date+" 지원 완료 "+events.length+"건",disabled:!events.length,"aria-pressed":String(date===selected),"data-date":date});
  b.append(el("span",{class:"day-top"},el("span",{class:"day-num",text:dt.getUTCDate()}),events.length?el("span",{class:"day-count",text:events.length}):null));
  for(const j of events.slice(0,2))b.append(el("span",{class:"event",text:j.company,title:j.company+" "+j.title}));
  if(events.length>2)b.append(el("span",{class:"event-more",text:"+"+(events.length-2)+"건"}));
  b.addEventListener("click",()=>{
   selected=selected===date?null:date;renderCalendar();
   if(selected)$("applications").scrollIntoView({block:"nearest",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
   else document.querySelector('[data-date="'+date+'"]')?.focus({preventScroll:true});
  });
  frag.append(b);
 }
 $("days").replaceChildren(frag);
 renderApplications(selected?map.get(selected):applications);
}
function dateEditor(j){
 const value=personal(j).appliedOn||"";
 const label=j.company+" "+j.title+" 지원일";
 const editor=el("div",{class:"date-editor"});
 const button=el("button",{type:"button",class:"application-date"+(value?"":" missing"),text:value?fmt(value)+" ✎":"지원일 입력","aria-label":label+(value?" "+fmt(value)+" 수정":" 입력")});
 button.addEventListener("click",()=>{
  const input=el("input",{type:"date",required:true,max:today(),value,"aria-label":label});
  const cancel=el("button",{type:"button",text:"취소"});
  const form=el("form",{},input,el("button",{type:"submit",text:"저장"}),cancel);
  cancel.addEventListener("click",()=>{editor.replaceChildren(button);button.focus()});
  form.addEventListener("submit",e=>{
   e.preventDefault();
   const date=input.value;
   if(!isApplied(j)||!validDate(date)||date>today())return;
   local[j.id]={...personal(j),appliedOn:date};
   save();
   month=new Date(date.slice(0,7)+"-01T00:00:00Z");
   selected=null;
   render();
  });
  editor.replaceChildren(form);
  input.focus();
 });
 editor.append(button);
 return editor;
}
function renderApplications(jobs){
 $("clearDate").hidden=!selected;
 $("applicationsTitle").textContent=(selected?fmt(selected)+" 지원":"지원 완료 전체")+" · "+jobs.length+"건";
 const frag=document.createDocumentFragment();
 if(!jobs.length)frag.append(el("p",{class:"calendar-note",text:"할 일에서 지원 완료로 변경하면 여기에 표시돼요."}));
 jobs.sort((a,b)=>(personal(b).appliedOn||"").localeCompare(personal(a).appliedOn||""));
 for(const j of jobs){
  if(selected){frag.append(card(j));continue}
  const link=el("a",{href:j.url,target:"_blank",rel:"noopener noreferrer",class:"application-link"},
   el("strong",{text:j.company+" ↗"}),el("span",{text:j.title}));
  frag.append(el("div",{class:"application"},
   dateEditor(j),link,statusSelect(j)));
 }
 $("applications").replaceChildren(frag);
}
function updateTabs(){document.querySelectorAll("[data-filter]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.filter===tab)))}
function sorted(a,b){
 if(tab==="archive")return (b.deadline||"").localeCompare(a.deadline||"")||a.company.localeCompare(b.company,"ko");
 const rank=j=>state(j)==="closed"?3:j.deadline&&state(j)==="open"?0:state(j)==="check"?2:1;
 return rank(a)-rank(b)||(a.deadline||"9999").localeCompare(b.deadline||"9999")||a.company.localeCompare(b.company,"ko");
}
function taskMode(){
 return view==="calendar"&&tab!=="archive"&&!["submitted","interview","done"].includes($("progressFilter").value);
}
function matchesState(j){
 if(tab==="archive")return archived(j);
 if(taskMode()&&isApplied(j))return false;
 if(archived(j))return tab==="all"&&isApplied(j)&&["submitted","interview","done"].includes($("progressFilter").value);
 const s=state(j);
 if(tab==="all")return true;
 if(tab==="rolling")return !j.deadline&&s!=="closed";
 return s===tab;
}
function statusSelect(j){
 const select=el("select",{class:"status-select","aria-label":j.company+" "+j.title+" 내 지원 상태"});
 Object.entries(labels).forEach(([v,label])=>select.append(el("option",{value:v,text:label,selected:v===personal(j).status})));
 select.addEventListener("change",()=>changed(j,select.value));
 return select;
}
function card(j){
 const [badge,bclass]=dateBadge(j);
 const title=el("div",{},el("div",{class:"company",text:j.company}),el("h3",{text:j.title}));
 const c=el("article",{class:"card","data-job":j.id},el("div",{class:"card-top"},title,el("span",{class:"pill "+bclass,text:badge})));
 const date=j.deadline?fmt(j.deadline)+(j.time?" "+j.time:" · 시간 미공개"):"마감일 미공개";
 c.append(el("div",{class:"meta"},...([date,j.location,j.experience,j.employment].filter(Boolean).map(x=>el("span",{text:x})))),el("p",{class:"scope",text:j.scope}),el("p",{class:"note",text:j.note+" · 연봉 "+j.salary}));
 if(isApplied(j))c.append(el("div",{class:"card-date"},el("span",{text:"지원일"}),dateEditor(j)));
 const select=statusSelect(j);
 const source=el("a",{class:"source",href:j.url,target:"_blank",rel:"noopener noreferrer",text:"공고 원문 ↗","aria-label":j.company+" 공고 원문 (새 탭)"});
 c.append(el("div",{class:"card-actions"},select,source));
 return c;
}
function renderList(){
 $("listKicker").textContent=taskMode()?"TO DO":"JOB LIST";
 $("listTitle").textContent=taskMode()?"할 일":tab==="archive"?"숨김·종료":"공고 목록";
 const jobs=all.filter(matchesBase).filter(matchesState).sort(sorted);
 $("resultCount").textContent=jobs.length+"건"+(tab==="archive"?" · 지원 안 함 또는 종료된 공고":" · 마감 임박순");
 const frag=document.createDocumentFragment();for(const j of jobs)frag.append(card(j));
 $("jobs").replaceChildren(jobs.length?frag:el("p",{class:"empty",text:"해당 조건에 맞는 공고가 없어요. 필터나 검색 조건을 바꿔보세요."}));
}
function render(){renderStats();renderCalendar();renderList()}
// Re-evaluate on Korean midnight, a timed deadline or return to a suspended tab.
let refreshTimer;
function scheduleRefresh(){
 clearTimeout(refreshTimer);
 const now=Date.now();
 let next=closesAt({deadline:today()});
 for(const j of all){
  const end=closesAt(j);
  if(end>now&&j.state!=="closed")next=Math.min(next,end);
 }
 refreshTimer=setTimeout(refreshDeadlines,Math.max(100,next-now+100));
}
function refreshDeadlines(){render();scheduleRefresh()}
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&all.length)refreshDeadlines()});
function move(n){month=new Date(Date.UTC(month.getUTCFullYear(),month.getUTCMonth()+n,1));selected=null;renderCalendar()}
$("prev").onclick=()=>move(-1);$("next").onclick=()=>move(1);
$("todayBtn").onclick=()=>{month=new Date(today().slice(0,7)+"-01T00:00:00Z");selected=null;renderCalendar()};
$("clearDate").onclick=()=>{selected=null;renderCalendar()};
document.querySelectorAll("[data-filter]").forEach(b=>b.addEventListener("click",()=>{tab=b.dataset.filter;updateTabs();renderList()}));
["search","category","progressFilter"].forEach(id=>$(id).addEventListener(id==="search"?"input":"change",renderList));
function switchView(v){view=v;$("calendar").hidden=v==="list";document.querySelector(".board").classList.toggle("list-only",v==="list");$("calendarView").setAttribute("aria-pressed",String(v==="calendar"));$("listView").setAttribute("aria-pressed",String(v==="list"));renderList()}
$("calendarView").onclick=()=>switchView("calendar");$("listView").onclick=()=>switchView("list");
$("export").onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify({version:1,records:local},null,2)],{type:"application/json"}));const a=el("a",{href:url,download:"PM-채용-내지원현황-"+today()+".json"});a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);tell("지원 상태를 파일로 내보냈습니다.")};
$("import").onchange=async e=>{const file=e.target.files?.[0];if(!file)return;try{if(file.size>1e6)throw Error();const payload=JSON.parse(await file.text());if(payload.version!==1||!payload.records||typeof payload.records!=="object"||Array.isArray(payload.records))throw Error();const incoming=normalize(payload.records);
 // A backup from before date tracking should not erase a known submission date.
 for(const [id,v] of Object.entries(incoming)){
  if(applied.has(v.status)&&!v.appliedOn&&local[id]?.appliedOn)v.appliedOn=local[id].appliedOn;
 }
 local={...local,...incoming};save();render();if(!storageWarning)tell("백업 파일을 가져왔습니다. 서로 다른 공고는 유지되며 동일 공고는 가져온 값으로 갱신됩니다.")}catch{tell("유효한 지원 현황 JSON 백업 파일을 선택해주세요.")}finally{e.target.value=""}};
window.addEventListener("storage",e=>{if(e.key===KEY){try{local=normalize(JSON.parse(e.newValue||"{}"));render()}catch{}}});
try{
 const response=await fetch("jobs.json",{cache:"no-cache"});if(!response.ok)throw Error("데이터 불러오기 실패");
 const data=await response.json();
 if(!Array.isArray(data.jobs))throw Error("데이터 형식 오류");
 all=data.jobs.filter(j=>j.id&&j.company&&j.title&&typeof j.url==="string"&&j.url.startsWith("https://")&&["open","rolling","check","closed"].includes(j.state));
 $("updated").textContent=fmt(data.updated);
 for(const cat of [...new Set(all.map(j=>j.category))].sort((a,b)=>a.localeCompare(b,"ko")))$("category").append(el("option",{value:cat,text:cat}));
 refreshDeadlines();
 if(storageWarning)tell("브라우저 저장이 제한되어 있어요. 변경 내용은 내보내기로 백업하세요.");
}catch(err){$("updated").textContent="확인 불가";$("jobs").replaceChildren(el("p",{class:"empty",text:"공고 데이터를 불러오지 못했습니다. 잠시 후 새로고침해주세요."}));console.error(err)}
