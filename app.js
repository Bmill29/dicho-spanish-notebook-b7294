const $ = id => document.getElementById(id);
const examples = [
  ["I like to listen to music with my friends.", "Me gusta escuchar música con mis amigos.", [["Me gusta", "Means “I like.” Use it before an activity you enjoy."], ["escuchar música", "Means “to listen to music.” Escuchar stays in its basic form after me gusta."], ["con mis amigos", "Means “with my friends.” Mis is the plural form of “my.”"]]],
  ["Could you tell me where the bathroom is?", "¿Dónde está el baño, por favor?", [["Dónde está", "Means “where is.” Use it to ask for a location."], ["el baño", "Means “the bathroom.” The article el goes with baño."], ["por favor", "Means “please.” It keeps the shorter question polite."]]],
  ["I'm looking forward to going to the beach tomorrow.", "Quiero ir a la playa mañana.", [["Quiero ir", "Means “I want to go.” This expresses the plan simply and leaves the excitement implied."], ["a la playa", "Means “to the beach.” A tells you the destination."], ["mañana", "Means “tomorrow” here. It tells you when."]]],
  ["My sister and I live in a small house.", "Mi hermana y yo vivimos en una casa pequeña.", [["Mi hermana y yo", "Means “my sister and I.”"], ["vivimos", "Means “we live.” The ending -imos includes both people."], ["una casa pequeña", "Means “a small house.” Pequeña follows casa and matches its feminine form."]]],
  ["I would like a glass of water, please.", "Quiero un vaso de agua, por favor.", [["Quiero", "Means “I want.” This uses a common present-tense verb for the request."], ["un vaso de agua", "Means “a glass of water.” De connects the glass to what it contains."], ["por favor", "Means “please.” It makes the request polite."]]]
];
const key = s => s.toLowerCase().trim().replace(/[’]/g,"'").replace(/[.!?]+$/,"");
let entries = [];
try { entries = JSON.parse(localStorage.getItem("dicho-phrases") || "[]").filter(x => Array.isArray(x) && Array.isArray(x[2])); } catch {}
let current, nextExample=1, version=0;
const message = s => $("notice").textContent=s;
function redraw(row){
  current=row;
  $("result").textContent=row?.[1] || "";
  $("notes").replaceChildren();
  for(const [term,meaning] of row?.[2] || []){
    const block=document.createElement("div"), title=document.createElement("strong"), p=document.createElement("p");
    block.className="note"; title.textContent=term; p.textContent=meaning;block.append(title,p);$("notes").append(block);
  }
  for(const id of ["result","notes"]){const el=$(id);el.classList.remove("animate");void el.offsetWidth;el.classList.add("animate");}
  document.querySelector(".notes").hidden = !row;
  updateGrammar(row?.[1] || "");
  for(const id of ["listen","copy","save"]) $(id).disabled=!row;
  const isSaved=!!row && entries.some(x=>x[1]===row[1]);$("save").textContent=isSaved?"Saved":"Save";$("save").setAttribute("aria-pressed",String(isSaved));
  $("count").textContent=entries.length;
}
function edited(){version++;$("go").disabled=!$("input").value.trim();$("go").querySelector(".translate-label").textContent="Translate";$("length").textContent=$("input").value.length+" / 500";redraw(null);message("");}
function show(row){$("input").value=row[0];edited();redraw(row);}
$("input").oninput=edited;
$("example").onclick=()=>{show(examples[nextExample]);nextExample=(nextExample+1)%examples.length;};
$("clear").onclick=()=>{$("input").value="";edited();$("input").focus();};
const swaps=[
 [/\bin order to\b/gi,"to"],[/\bdue to the fact that\b/gi,"because"],[/\bat the present (?:time|moment)\b/gi,"now"],[/\b(?:utilize|make use of)\b/gi,"use"],[/\bprior to\b/gi,"before"],[/\bin the event that\b/gi,"if"],[/\bI would be grateful if you could\b/gi,"Please"],[/\bI would like to\b/gi,"I want to"],[/\bI am fond of\b/gi,"I like"],[/\b(?:purchase|acquire)\b/gi,"get"],[/\bon a daily basis\b/gi,"every day"],[/\bnevertheless\b/gi,"but"],[/\bsubsequently\b/gi,"then"],[/\breside\b/gi,"live"]
];
async function translate(){
 const src=$("input").value.trim();if(!src)return;
 const known=examples.find(row=>key(row[0])===key(src));if(known){redraw(known);message("");return;}
 const id=++version;const simple=swaps.reduce((s,[pattern,to])=>s.replace(pattern,to),src);
 $("go").disabled=true;$("go").querySelector(".translate-label").textContent="Translating…";message("");
 try{
 const url=new URL("https://translate.googleapis.com/translate_a/single");url.search=new URLSearchParams({client:"gtx",sl:"en",tl:"es",dt:"t",q:simple});
 const res=await fetch(url,{signal:AbortSignal.timeout(12000)});if(!res.ok)throw Error();
 const data=await res.json(), pairs=data[0].filter(x=>typeof x[0]==="string" && typeof x[1]==="string");
 if(!pairs.length)throw Error();if(id!==version)return;
 const spanish=pairs.map(x=>x[0]).join("").trim(), notes=pairs.map(([es,en])=>[es.trim(),"This means “"+en.trim()+"” in English."]);
 const patterns=[[/\bme gusta\b/i,"Me gusta","Use this phrase to talk about something you like."],[/\btengo que\b/i,"Tengo que","This means “I have to.” The next verb names the action."],[/\bquiero\b/i,"Quiero","Means “I want.” The verb ending tells you who is speaking."],[/\bpara\b/i,"para","Often means “for” or “in order to.” Look at the words after it for the goal or recipient."],[/\bcon\b/i,"con","Means “with.” It introduces the person or thing accompanying the action."],[/\bporque\b/i,"porque","Means “because.” It connects a statement to its reason."]];
 for(const [pattern,title,desc] of patterns.filter(([p])=>p.test(spanish)).slice(0,2))notes.push([title,desc]);
 if(simple!==src)notes.push(["Simpler wording","The English was shortened to “"+simple+"” before translation."]);
 redraw([src,spanish,notes]);message("Automatic translation · Advanced wording may remain.");
 }catch{if(id===version)message("Translation service unavailable. Try again, or choose an example to practice offline.");}
 finally{if(id===version){$("go").disabled=false;$("go").querySelector(".translate-label").textContent="Translate";}}
}
$("go").onclick=translate;$("input").onkeydown=e=>{if((e.metaKey||e.ctrlKey)&&e.key==="Enter")translate();};
$("listen").onclick=()=>{if(!window.speechSynthesis){message("Pronunciation is unavailable in this browser.");return;}speechSynthesis.cancel();const voice=new SpeechSynthesisUtterance(current[1]);voice.lang="es-ES";voice.rate=.85;voice.onerror=()=>message("Audio unavailable on this device.");speechSynthesis.speak(voice);};
$("copy").onclick=async()=>{try{await navigator.clipboard.writeText(current[1]);message("Spanish copied.");}catch{message("Select the Spanish text to copy it.");}};
function persist(){try{localStorage.setItem("dicho-phrases",JSON.stringify(entries));}catch{message("Saved for this session only.");}redraw(current);}
$("save").onclick=()=>{const found=entries.some(x=>x[1]===current[1]);entries=found?entries.filter(x=>x[1]!==current[1]):[current,...entries];message(found?"Phrase removed.":"Phrase saved on this device.");persist();};
function library(open){
 $("work").hidden=open;$("library").hidden=!open;$("translator").setAttribute("aria-pressed",String(!open));$("saved").setAttribute("aria-pressed",String(open));$("items").replaceChildren();
 if(!entries.length)$("items").textContent="Select Save below a translation to keep it here.";
 entries.forEach(row=>{const div=document.createElement("div"),button=document.createElement("button"),title=document.createElement("strong"),p=document.createElement("p");div.className="entry";button.textContent="Review";button.onclick=()=>{library(false);show(row);};title.textContent=row[1];p.textContent=row[0];div.append(button,title,p);$("items").append(div);});
}
$("translator").onclick=()=>library(false);$("saved").onclick=()=>library(true);

let activeTopic = "all";
let grammarNotes = [];
const topicButtons = Object.entries({ all: "All topics", ...grammarTopics }).map(([topic, label]) => {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.addEventListener("click", () => {
    activeTopic = topic;
    renderGrammar();
  });
  $("topics").append(button);
  return { topic, button };
});

function renderGrammar() {
  for (const { topic, button } of topicButtons) {
    button.setAttribute("aria-pressed", String(topic === activeTopic));
  }
  const results = $("grammar-results");
  const visibleNotes = grammarNotes.filter(note => activeTopic === "all" || note.topic === activeTopic);
  results.replaceChildren();
  if (!visibleNotes.length) {
    const empty = document.createElement("p");
    empty.className = "grammar-empty";
    empty.textContent = grammarNotes.length
      ? "No examples matched this topic. Choose All topics to see what this sentence covers."
      : "No grammar examples matched this sentence. Try Breakdown for its meaning, or translate another sentence.";
    results.append(empty);
    return;
  }
  for (const { topic, phrase, explanation } of visibleNotes) {
    const block = document.createElement("article");
    const category = document.createElement("small");
    const heading = document.createElement("h3");
    const detail = document.createElement("p");
    block.className = "grammar-note";
    category.textContent = grammarTopics[topic];
    heading.lang = "es";
    heading.textContent = phrase;
    detail.textContent = explanation;
    block.append(category, heading, detail);
    results.append(block);
  }
}

function updateGrammar(spanish) {
  grammarNotes = findGrammarNotes(spanish);
  if (!$("grammar-panel").hidden) renderGrammar();
}

function showGrammar(open) {
  $("grammar-view").setAttribute("aria-pressed", String(open));
  $("breakdown-view").setAttribute("aria-pressed", String(!open));
  $("notes").hidden = open;
  $("grammar-panel").hidden = !open;
  if (open) renderGrammar();
}

$("breakdown-view").onclick = () => showGrammar(false);
$("grammar-view").onclick = () => showGrammar(true);
show(examples[0]);

const launchOverlay = $("launch");
const launchArt = $("launch-art");
const launchReplay = $("launch-replay");
const page = document.querySelector("main");
const header = document.querySelector("header");
const launchFrames = [1, 2, 3, 4].map(index => {
  const image = new Image();
  image.src = "dicho-sharp-" + index + ".webp";
  return image;
});
let launchTimer;
let closeTimer;
let loadingIntro = false;

function closeLaunchIntro() {
  if (launchOverlay.hidden || launchOverlay.classList.contains("leaving")) return;
  clearTimeout(launchTimer);
  launchOverlay.classList.add("leaving");
  page.inert = header.inert = false;
  if (document.activeElement === $("launch-skip")) launchReplay.focus();
  closeTimer = setTimeout(() => {
    launchOverlay.hidden = true;
    launchOverlay.classList.remove("playing", "leaving");
  }, 240);
}

async function playLaunchIntro() {
  if (loadingIntro || !launchOverlay.hidden) return;
  loadingIntro = true;
  try {
    await Promise.all(launchFrames.map(image => image.decode()));
  } catch {
    return;
  } finally {
    loadingIntro = false;
  }
  clearTimeout(closeTimer);
  launchOverlay.hidden = false;
  launchOverlay.classList.add("playing");
  page.inert = header.inert = true;
  launchTimer = setTimeout(closeLaunchIntro, 3200);
}

launchArt.addEventListener("animationend", closeLaunchIntro);
$("launch-skip").addEventListener("click", closeLaunchIntro);
launchReplay.addEventListener("click", playLaunchIntro);
document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeLaunchIntro();
});

if (!matchMedia("(prefers-reduced-motion: reduce)").matches) playLaunchIntro();
