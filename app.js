const $ = (id) => document.getElementById(id);
const canvas = $("poster");
const ctx = canvas.getContext("2d");
const W = canvas.width, H = canvas.height;
const quotes = [
  "كل خطوة صغيرة تقرّبك من الحلم الكبير.",
  "لا تنتظر اللحظة المثالية؛ اصنعها بالعمل.",
  "ثق برحلتك، فالنمو يحتاج إلى وقت.",
  "ابدأ بما تملك، ومن حيث أنت.",
  "كل صباح فرصة جديدة لتكون أفضل.",
  "النجاح هو الاستمرار رغم صعوبة الطريق.",
  "ازرع اليوم جهداً، تحصد غداً إنجازاً.",
  "لا تقارن بدايتك بمنتصف رحلة الآخرين.",
  "أنت أقوى مما تظن، وأقرب مما تتخيل.",
  "خطوة واحدة بشجاعة أفضل من ألف أمنية."
];
const themes = {
  midnight:{a:"#101a36",b:"#45558f",accent:"#c8d0ff",orb:"#8799ff"},
  sunrise:{a:"#6c315d",b:"#f1a05d",accent:"#fff0cf",orb:"#ffd28c"},
  forest:{a:"#123c38",b:"#719b76",accent:"#e1f2d9",orb:"#b7d69b"},
  rose:{a:"#54264f",b:"#d77f98",accent:"#ffe5ed",orb:"#ffc1d2"}
};
let theme = "midnight";
let deferredInstall = null;

function roundedRect(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r);c.fill();}
function drawPoster(text, signature, themeName, target=ctx){
  const t=themes[themeName]||themes.midnight;
  const g=target.createLinearGradient(0,0,W,H);g.addColorStop(0,t.a);g.addColorStop(1,t.b);
  target.fillStyle=g;target.fillRect(0,0,W,H);
  target.globalAlpha=.15;target.fillStyle=t.orb;
  target.beginPath();target.arc(870,210,260,0,Math.PI*2);target.fill();
  target.beginPath();target.arc(160,1110,330,0,Math.PI*2);target.fill();target.globalAlpha=1;
  target.strokeStyle=t.accent;target.globalAlpha=.45;target.lineWidth=3;
  target.beginPath();target.roundRect(55,55,W-110,H-110,34);target.stroke();target.globalAlpha=1;
  target.fillStyle=t.accent;target.font="700 34px Cairo, sans-serif";target.textAlign="center";
  target.fillText("✦  إلهام اليوم  ✦",W/2,250);
  target.fillStyle="#ffffff";target.font="800 72px Cairo, sans-serif";
  const lines=wrapText(target,text,850);
  const lineHeight=112;let y=(H-(lines.length*lineHeight))/2+35;
  lines.forEach(line=>{target.fillText(line,W/2,y);y+=lineHeight;});
  target.fillStyle=t.accent;target.font="600 32px Cairo, sans-serif";
  target.fillText(signature||"ابدأ اليوم بإيمان",W/2,1120);
  target.globalAlpha=.7;target.font="500 23px Cairo, sans-serif";
  target.fillText("كل يوم يحمل فرصة جديدة",W/2,1190);target.globalAlpha=1;
}
function wrapText(c,text,maxWidth){
  const words=(text||"").trim().split(/\s+/);const lines=[];let line="";
  for(const word of words){const test=line?line+" "+word:word;if(c.measureText(test).width>maxWidth&&line){lines.push(line);line=word;}else line=test;}
  if(line)lines.push(line);return lines.slice(0,5);
}
function render(){drawPoster($("quote").value,$("author").value,theme);}
function announce(message){$("status").textContent=message;}
function blob(){return new Promise(resolve=>canvas.toBlob(resolve,"image/png"));}
function saveHistory(){
  const item={quote:$("quote").value,author:$("author").value,theme,date:new Date().toISOString()};
  let history=JSON.parse(localStorage.getItem("motivai-history")||"[]");history.unshift(item);history=history.slice(0,20);
  localStorage.setItem("motivai-history",JSON.stringify(history));renderHistory();
}
function renderHistory(){
  const list=$("historyList");const history=JSON.parse(localStorage.getItem("motivai-history")||"[]");list.innerHTML="";
  if(!history.length){list.innerHTML='<p class="muted">لا توجد بطاقات محفوظة بعد.</p>';return;}
  history.forEach(item=>{
    const button=document.createElement("button");button.className="history-item";button.type="button";
    const mini=document.createElement("canvas");mini.width=216;mini.height=270;
    drawPoster(item.quote,item.author,item.theme,mini.getContext("2d"));
    const caption=document.createElement("span");caption.textContent=item.quote;
    button.append(mini,caption);button.addEventListener("click",()=>{$("quote").value=item.quote;$("author").value=item.author;theme=item.theme;document.querySelectorAll(".theme").forEach(b=>b.classList.toggle("active",b.dataset.theme===theme));render();});
    list.append(button);
  });
}
$("quote").addEventListener("input",render);$("author").addEventListener("input",render);
$("randomBtn").addEventListener("click",()=>{$("quote").value=quotes[Math.floor(Math.random()*quotes.length)];render();});
$("clearBtn").addEventListener("click",()=>{$("quote").value="";render();});
document.querySelectorAll(".theme").forEach(button=>button.addEventListener("click",()=>{theme=button.dataset.theme;document.querySelectorAll(".theme").forEach(b=>b.classList.toggle("active",b===button));render();}));
$("downloadBtn").addEventListener("click",async()=>{render();const image=await blob();if(!image){announce("تعذر إنشاء الصورة على هذا المتصفح.");return;}const url=URL.createObjectURL(image);const a=document.createElement("a");a.href=url;a.download=`motivai-${Date.now()}.png`;a.click();URL.revokeObjectURL(url);saveHistory();announce("تم تجهيز الصورة وحفظها.");});
$("shareBtn").addEventListener("click",async()=>{render();const image=await blob();if(!image){announce("تعذر تجهيز الصورة.");return;}const file=new File([image],"motivai-card.png",{type:"image/png"});try{if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:"إلهام اليوم",text:$("quote").value});saveHistory();announce("تم فتح نافذة المشاركة.");}else{const url=URL.createObjectURL(image);const a=document.createElement("a");a.href=url;a.download="motivai-card.png";a.click();URL.revokeObjectURL(url);announce("المشاركة بالصور غير مدعومة هنا؛ تم تنزيل الصورة.");}}catch(e){if(e.name!=="AbortError")announce("لم تكتمل المشاركة. يمكنك حفظ الصورة أولاً.");}});
$("clearHistoryBtn").addEventListener("click",()=>{if(confirm("هل تريد مسح سجل البطاقات؟")){localStorage.removeItem("motivai-history");renderHistory();}});
function nextReminder(day){const now=new Date(),d=new Date(now);d.setHours(9,0,0,0);let delta=(Number(day)-now.getDay()+7)%7;if(delta===0&&d<=now)delta=7;d.setDate(now.getDate()+delta);return d;}
function updateReminderStatus(){const day=localStorage.getItem("motivai-reminder-day");if(day===null)return;$("scheduleDay").value=day;const days=["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];$("reminderStatus").textContent=`تم حفظ تذكير ${days[Number(day)]} عند الساعة 09:00. افتح التطبيق في ذلك اليوم لعرض التنبيه.`;}
$("reminderBtn").addEventListener("click",async()=>{
  const day=$("scheduleDay").value;localStorage.setItem("motivai-reminder-day",day);
  if("Notification" in window&&Notification.permission==="default"){try{await Notification.requestPermission();}catch{}}
  updateReminderStatus();checkReminder();
});
function checkReminder(){
  const day=localStorage.getItem("motivai-reminder-day");if(day===null)return;
  const now=new Date();const key=`motivai-last-reminder-${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
  if(now.getDay()===Number(day)&&!localStorage.getItem(key)){
    if("Notification" in window&&Notification.permission==="granted")new Notification("موعد الإلهام الأسبوعي",{body:"أنشئ بطاقتك التحفيزية وشاركها اليوم."});
    else announce("تذكيرك الأسبوعي: حان وقت إنشاء بطاقة تحفيزية جديدة.");
    localStorage.setItem(key,"1");
  }
}
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstall=e;$("installBtn").hidden=false;});
$("installBtn").addEventListener("click",async()=>{if(!deferredInstall)return;deferredInstall.prompt();await deferredInstall.userChoice;deferredInstall=null;$("installBtn").hidden=true;});
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
render();renderHistory();updateReminderStatus();checkReminder();
