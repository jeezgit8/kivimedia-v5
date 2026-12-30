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
for(let i=0;i<208;i++){const el=document.createElement("i");el.style.setProperty("--delay",Math.floor(i/16));frag.append(el)}grid.append(frag);[...grid.children].forEach((el,i)=>{if([18,71,124,189].includes(i))el.className="on"});
if(!reduced&&"IntersectionObserver" in window){
  const obs=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("in-view");obs.unobserve(entry.target)}})},{threshold:.12,rootMargin:"0px 0px -15px 0px"});
  document.querySelectorAll(".reveal").forEach(el=>{if(el.getBoundingClientRect().top<innerHeight*.88)el.classList.add("in-view");else obs.observe(el)});document.documentElement.classList.add("motion-enabled");
}
const nav=document.getElementById("nav"), menu=document.querySelector(".menu-btn");
function closeMenu(){nav.classList.remove("open");menu.setAttribute("aria-expanded","false");menu.setAttribute("aria-label","Open menu")}
menu.addEventListener("click",()=>{const open=!nav.classList.contains("open");nav.classList.toggle("open",open);menu.setAttribute("aria-expanded",String(open));menu.setAttribute("aria-label",open?"Close menu":"Open menu")});
nav.addEventListener("click",e=>{if(e.target.closest("a"))closeMenu()});document.addEventListener("keydown",e=>{if(e.key==="Escape")closeMenu()});
const panel=document.getElementById("product-panel"), filters=[...document.querySelectorAll(".filter")];
function render(category){
  panel.querySelectorAll(".product-card").forEach(c=>{c.hidden=category!=="All"&&!c.dataset.cats.split(" ").includes(category);c.classList.add("in-view")});
}
filters.forEach((b,index)=>{b.addEventListener("click",()=>{filters.forEach(f=>{f.classList.toggle("active",f===b);f.setAttribute("aria-selected",String(f===b));f.tabIndex=f===b?0:-1});render(b.dataset.category)});b.addEventListener("keydown",e=>{if(e.key==="ArrowRight"||e.key==="ArrowLeft"||e.key==="Home"||e.key==="End"){e.preventDefault();const next=e.key==="Home"?0:e.key==="End"?filters.length-1:(index+(e.key==="ArrowRight"?1:-1)+filters.length)%filters.length;filters[next].focus();filters[next].click()}});b.tabIndex=index===0?0:-1});
document.querySelectorAll(".faq-items details").forEach(d=>d.addEventListener("toggle",()=>{if(d.open)document.querySelectorAll(".faq-items details[open]").forEach(other=>{if(other!==d)other.open=false})}));
