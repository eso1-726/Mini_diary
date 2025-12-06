const entryListEl=document.getElementById("entryList");
const titleInput=document.getElementById("titleInput");
const dateInput=document.getElementById("dateInput");
const bodyInput=document.getElementById("bodyInput");
const moodSelect=document.getElementById("moodSelect");
const statusText=document.getElementById("statusText");
const searchInput=document.getElementById("searchInput");
const newEntryBtn=document.getElementById("newEntryBtn");
const deleteBtn=document.getElementById("deleteBtn");
const exportBtn=document.getElementById("exportBtn");

let entries=loadEntries();
let currentId=null;
renderList();

function loadEntries(){
  try{
    const raw=localStorage.getItem("miniDiaryEntries");
    return raw?JSON.parse(raw):[];
  }catch(e){
    console.error(e);
    return[];
  }
}

function saveEntries(){
  localStorage.setItem("miniDiaryEntries",JSON.stringify(entries));
  statusText.textContent="자동 저장됨";
  setTimeout(()=>statusText.textContent="",1200);
}

function makeId(){
  return Date.now().toString(36)+Math.random().toString(36).slice(2,7);
}

function renderList(filter=""){
  entryListEl.innerHTML="";
  const q=filter.trim().toLowerCase();
  entries.slice().sort((a,b)=>b.updatedAt-a.updatedAt).forEach(entry=>{
    const text=(entry.title+entry.body).toLowerCase();
    if(q && !text.includes(q))return;
    const li=document.createElement("li");
    li.className="entry-item"+(entry.id===currentId?" active":"");
    li.dataset.id=entry.id;

    const title=document.createElement("div");
    title.className="entry-title";
    title.textContent=(entry.mood?entry.mood+" ":"")+(entry.title||"제목 없음");

    const meta=document.createElement("div");
    meta.className="entry-meta";
    const d=new Date(entry.date||entry.updatedAt);
    meta.textContent=d.toLocaleDateString("ko-KR")+" · "+(entry.body||"").slice(0,20);

    li.appendChild(title);
    li.appendChild(meta);
    entryListEl.appendChild(li);
  });
  if(!entries.length){
    const empty=document.createElement("li");
    empty.className="entry-meta";
    empty.style.padding="10px";
    empty.textContent="아직 일기가 없습니다. 새 일기를 작성해 보세요.";
    entryListEl.appendChild(empty);
  }
}

function setCurrentEntry(entry){
  currentId=entry.id;
  titleInput.value=entry.title||"";
  dateInput.value=entry.date||"";
  bodyInput.value=entry.body||"";
  moodSelect.value=entry.mood||"";
  renderList(searchInput.value);
}

function getCurrentEntry(){
  if(!currentId)return null;
  return entries.find(e=>e.id===currentId)||null;
}

function ensureCurrent(){
  if(!currentId){
    const now=new Date();
    const e={id:makeId(),title:"",body:"",mood:"",date:now.toISOString().slice(0,10),updatedAt:Date.now()};
    entries.push(e);
    setCurrentEntry(e);
  }
  return getCurrentEntry();
}

function handleChange(){
  const e=ensureCurrent();
  e.title=titleInput.value;
  e.date=dateInput.value||e.date;
  e.body=bodyInput.value;
  e.mood=moodSelect.value;
  e.updatedAt=Date.now();
  saveEntries();
  renderList(searchInput.value);
}

entryListEl.addEventListener("click",ev=>{
  const li=ev.target.closest(".entry-item");
  if(!li||!li.dataset.id)return;
  const entry=entries.find(en=>en.id===li.dataset.id);
  if(entry)setCurrentEntry(entry);
});

[newEntryBtn,deleteBtn,exportBtn].forEach(btn=>btn.addEventListener("click",e=>e.preventDefault()));

newEntryBtn.addEventListener("click",()=>{
  const now=new Date();
  const e={id:makeId(),title:"",body:"",mood:"",date:now.toISOString().slice(0,10),updatedAt:Date.now()};
  entries.push(e);
  setCurrentEntry(e);
  saveEntries();
});

deleteBtn.addEventListener("click",()=>{
  if(!currentId)return;
  if(!confirm("이 일기를 삭제할까요?"))return;
  entries=entries.filter(e=>e.id!==currentId);
  currentId=null;
  titleInput.value="";dateInput.value="";bodyInput.value="";moodSelect.value="";
  saveEntries();
  renderList(searchInput.value);
});

exportBtn.addEventListener("click",()=>{
  if(!entries.length){alert("내보낼 일기가 없습니다.");return;}
  const text=entries.slice().sort((a,b)=>(a.date||"").localeCompare(b.date||"")).map(e=>{
    const d=e.date||new Date(e.updatedAt).toISOString().slice(0,10);
    return `[#${d}] ${e.mood||""} ${e.title||""}\n${e.body||""}`;
  }).join("\n\n---------------------\n\n");
  const blob=new Blob([text],{type:"text/plain;charset=utf-8"});
  const url=URL.createObjectURL(blob);
  const a=document.createElement("a");
  a.href=url;a.download="mini-diary.txt";
  document.body.appendChild(a);a.click();a.remove();
  URL.revokeObjectURL(url);
});

[titleInput,dateInput,bodyInput,moodSelect].forEach(el=>el.addEventListener("input",handleChange));

searchInput.addEventListener("input",()=>renderList(searchInput.value));

if(!entries.length){ensureCurrent();}else{currentId=entries[0].id;setCurrentEntry(entries[0]);}
