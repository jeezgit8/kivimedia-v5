"use strict";
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const header=document.querySelector(".header"), progress=document.querySelector(".progress"), hero=document.querySelector(".hero"), heroImage=document.querySelector(".hero-image");
let pending=false;
function syncScroll(){
  pending=false;
  const y=window.scrollY, max=document.documentElement.scrollHeight-window.innerHeight;
  progress.style.transform="scaleX("+Math.max(0,Math.min(1,max?y/max:0))+")";
  header.classList.toggle("scrolled",y>25);
  if(!reduced&&window.innerWidth>760&&y<hero.offsetHeight+100)heroImage.style.transform="translate3d(0,"+Math.min(y*.12,75)+"px,0) scale(1.035)";
}
window.addEventListener("scroll",()=>{if(!pending){pending=true;requestAnimationFrame(syncScroll)}},{passive:true});window.addEventListener("resize",()=>{if(!pending){pending=true;requestAnimationFrame(syncScroll)}},{passive:true});syncScroll();
const grid=document.getElementById("repo-grid"), frag=document.createDocumentFragment();
for(let i=0;i<208;i++){const el=document.createElement("i");el.style.setProperty("--delay",Math.floor(i/16));frag.append(el)}grid.append(frag);
function animateNumber(el){const value=Number(el.dataset.count);if(!Number.isFinite(value))return;const start=performance.now();function frame(now){const t=Math.min(1,(now-start)/650);el.textContent=String(Math.round(value*(1-Math.pow(1-t,3))));if(t<1)requestAnimationFrame(frame)}requestAnimationFrame(frame)}
if(!reduced&&"IntersectionObserver" in window){
  const obs=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("in-view");entry.target.querySelectorAll("[data-count]").forEach(animateNumber);obs.unobserve(entry.target)}})},{threshold:.12,rootMargin:"0px 0px -15px 0px"});
  document.querySelectorAll(".reveal").forEach(el=>{if(el.getBoundingClientRect().top<innerHeight*.88)el.classList.add("in-view");else obs.observe(el)});document.documentElement.classList.add("motion-enabled");
}
const nav=document.getElementById("nav"), menu=document.querySelector(".menu-btn");
function closeMenu(){nav.classList.remove("open");menu.setAttribute("aria-expanded","false");menu.setAttribute("aria-label","Open menu")}
menu.addEventListener("click",()=>{const open=!nav.classList.contains("open");nav.classList.toggle("open",open);menu.setAttribute("aria-expanded",String(open));menu.setAttribute("aria-label",open?"Close menu":"Open menu")});
nav.addEventListener("click",e=>{if(e.target.closest("a"))closeMenu()});document.addEventListener("keydown",e=>{if(e.key==="Escape")closeMenu()});
const products=[
{n:"BloomLine",c:"Sales",category:"Customer experience",d:"AI receptionist for businesses that can't afford to miss a call.",title:"Incoming calls",state:"Call handled",rows:[["Incoming inquiry","Received"],["Booking details","Captured"],["Transcript","Ready"]]},
{n:"Booster Monster",c:"Sales",category:"Sales",d:"AI-powered tools for prospecting, serving customers and closing opportunities.",title:"Sales workflow",state:"In progress",rows:[["Prospecting","Research"],["Serving","Prepare"],["Closing","Follow-up"]]},
{n:"Own Your Stack",c:"Operations",category:"Infrastructure",d:"Take control of the custom business systems and software your company relies on.",title:"Connected systems",state:"Your stack",rows:[["Business workflow","Design"],["Software","Build"],["Infrastructure","Connect"]]},
{n:"TCE",c:"Marketing",category:"Content",d:"Content tools and workflows that help teams bring ideas into a consistent publishing process.",title:"Content workflow",state:"Content plan",rows:[["Ideas","Organize"],["Draft","Review"],["Content","Prepare"]]},
{n:"AV Sparks",c:"Marketing",category:"Outreach",d:"Personalized outreach and creative assets for AV companies and event professionals.",title:"Creative outreach",state:"Review",rows:[["Prospect","Research"],["Campaign asset","Create"],["Human check","Review"]]},
{n:"Booked Solid",c:"Sales",category:"Business growth",d:"Business growth support focused on attracting customers and building more consistent sales.",title:"Growth workflow",state:"Planning",rows:[["Opportunities","Identify"],["Campaign","Plan"],["Follow-up","Track"]]},
{n:"KM Boards",c:"Operations",category:"Workflows",d:"A connected environment for organizing projects and executing creative and technical work.",title:"Project board",state:"Organized",rows:[["Ideas","To do"],["Creative work","In progress"],["Review","Next"]]},
{n:"Karaoke Madness",c:"Experiences",category:"Digital entertainment",d:"A karaoke platform bringing a growing library of songs to interactive entertainment.",title:"Karaoke library",state:"Explore",rows:[["Hebrew songs","Browse"],["English songs","Explore"],["Song selection","Play"]]}
];
const panel=document.getElementById("product-panel"), filters=[...document.querySelectorAll(".filter")];
function render(category){
  panel.replaceChildren();const f=document.createDocumentFragment();let i=0;
  products.filter(p=>category==="All"||p.c===category).forEach(p=>{
    const a=document.createElement("article");a.className="product-card";a.dataset.product=p.n.toLowerCase().replace(/[^a-z]+/g,"-");a.style.animationDelay=Math.min(i++,5)*45+"ms";
    a.innerHTML='<div class="product-preview"><div class="mini-ui"><div class="mini-head"><span>'+p.title+'</span><span>'+p.state+'</span></div>'+p.rows.map(r=>'<div class="mini-row"><i></i><span>'+r[0]+'</span><span>'+r[1]+'</span></div>').join("")+'</div><span class="preview-note">Workflow illustration</span></div><div class="product-copy"><span class="product-category">'+p.category+'</span><h3>'+p.n+'</h3><p>'+p.d+'</p><a class="text-link" href="#contact">Discuss this solution</a></div>';f.append(a);
  });panel.append(f);
}
filters.forEach((b,index)=>{b.addEventListener("click",()=>{filters.forEach(f=>{f.classList.toggle("active",f===b);f.setAttribute("aria-selected",String(f===b));f.tabIndex=f===b?0:-1});render(b.dataset.category)});b.addEventListener("keydown",e=>{if(e.key==="ArrowRight"||e.key==="ArrowLeft"||e.key==="Home"||e.key==="End"){e.preventDefault();const next=e.key==="Home"?0:e.key==="End"?filters.length-1:(index+(e.key==="ArrowRight"?1:-1)+filters.length)%filters.length;filters[next].focus();filters[next].click()}});b.tabIndex=index===0?0:-1});render("All");
document.querySelectorAll(".faq-items details").forEach(d=>d.addEventListener("toggle",()=>{if(d.open)document.querySelectorAll(".faq-items details[open]").forEach(other=>{if(other!==d)other.open=false})}));
