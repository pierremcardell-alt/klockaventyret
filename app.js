const questions=[
 {h:3,m:0,l:"Nivå 1 · Hel timme"},{h:7,m:0,l:"Nivå 1 · Hel timme"},
 {h:4,m:30,l:"Nivå 2 · Halv"},{h:8,m:30,l:"Nivå 2 · Halv"},
 {h:2,m:15,l:"Nivå 3 · Kvart över"},{h:6,m:45,l:"Nivå 4 · Kvart i"},
 {h:8,m:5,l:"Nivå 5 · Fem över"},{h:4,m:10,l:"Nivå 5 · Tio över"},
 {h:9,m:20,l:"Nivå 6 · Tjugo över"},{h:1,m:25,l:"Nivå 6 · Fem i halv"},
 {h:5,m:35,l:"Nivå 7 · Fem över halv"},{h:10,m:40,l:"Nivå 7 · Tjugo i"},
 {h:3,m:50,l:"Nivå 8 · Tio i"},{h:7,m:55,l:"Nivå 8 · Fem i"},
 {h:11,m:35,l:"Nivå 9 · Klockmästaren"}
];
const $=s=>document.querySelector(s), clock=$("#clock"), H=$("#hour"), M=$("#minute");
for(let n=1;n<=12;n++){const a=(n*30-90)*Math.PI/180,e=document.createElement("div");e.className="num";e.textContent=n;e.style.left=50+40*Math.cos(a)+"%";e.style.top=50+40*Math.sin(a)+"%";clock.appendChild(e)}
let q=0,score=0,locked=false;
const fmt=(h,m)=>String(h).padStart(2,"0")+":"+String(m).padStart(2,"0");
function clue(x){if(x.m===0)return "Storis pekar på 12, alltså 00 minuter. Titta på Lillis för timmen.";if(x.m===15)return "Storis står på 3. Räkna 5, 10, 15. Det är kvart över.";if(x.m===30)return "Storis står på 6. Det är 30 minuter och halvvägs till nästa timme.";if(x.m===45)return "Storis står på 9. Det är 15 minuter kvar till nästa timme.";if(x.m>30)return "Storis har passerat halv. Räkna fem minuter per siffra eller hur många minuter som är kvar till nästa timme.";return "Börja med Lillis. Räkna sedan 5, 10, 15, 20 ... fram till Storis."}
function choices(x){const correct=fmt(x.h,x.m), set=new Set([correct]);for(const d of [-10,-5,5,10,15]){let m=Math.max(0,Math.min(55,x.m+d));set.add(fmt(x.h,m));if(set.size===3)break}while(set.size<3)set.add(fmt((x.h%12)+1,x.m));return [...set].sort(()=>Math.random()-.5)}
function render(){locked=false;const x=questions[q],correct=fmt(x.h,x.m);$("#progress").textContent=`Fråga ${q+1} av ${questions.length}`;$("#bar").style.width=`${(q+1)/questions.length*100}%`;$("#level").textContent=x.l;H.style.transform=`translateX(-50%) rotate(${x.h*30+x.m*.5}deg)`;M.style.transform=`translateX(-50%) rotate(${x.m*6}deg)`;$("#hint").textContent=clue(x);$("#hint").classList.add("hidden");$("#nextBtn").classList.add("hidden");$("#feedback").className="feedback";$("#feedback").textContent="🌟 Ta det lugnt. Titta på en visare i taget.";const box=$("#answers");box.innerHTML="";choices(x).forEach(v=>{const b=document.createElement("button");b.textContent=v;b.addEventListener("click",()=>{if(locked)return;if(v===correct){locked=true;score++;$("#score").textContent=score;$("#feedback").className="feedback good";$("#feedback").textContent=`🎉 Helt rätt! Digi visar ${correct}. Du fick en stjärna!`;$("#nextBtn").classList.remove("hidden");localStorage.setItem("klockaventyret-stars",String(score))}else{$("#feedback").className="feedback try";$("#feedback").textContent=`💛 Bra försök! ${clue(x)} Försök igen.`;$("#hint").classList.remove("hidden")}});box.appendChild(b)})}
$("#startBtn").addEventListener("click",()=>{$("#story").classList.add("hidden");$("#quiz").classList.remove("hidden");render()});
$("#hintBtn").addEventListener("click",()=>$("#hint").classList.toggle("hidden"));
$("#nextBtn").addEventListener("click",()=>{q++;if(q<questions.length)render();else{$("#quiz").classList.add("hidden");$("#finish").classList.remove("hidden");$("#result").textContent=`Du fick ${score} av ${questions.length} stjärnor!`}});
$("#againBtn").addEventListener("click",()=>{q=0;score=0;$("#score").textContent="0";$("#finish").classList.add("hidden");$("#quiz").classList.remove("hidden");render()});
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("service-worker.js"));