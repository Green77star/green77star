(() => {
  "use strict";
  const endpoint="api/engagement";
  const recorded=new Set();
  let available=false;
  fetch("api/status",{cache:"no-store"}).then(r=>r.ok?r.json():null).then(x=>{if(x?.analytics===true){available=true;document.getElementById("feedback")?.removeAttribute("hidden")}}).catch(()=>{});
  async function record(metric,value){
    if(!available)return false;
    const key=metric+":"+value;
    // Count each signal at most once per tab session. No visitor identity or search terms are sent.
    try{if(sessionStorage.getItem("yearscape-engagement:"+key))return true}catch{}
    if(recorded.has(key))return true;
    recorded.add(key);
    try{
      const result=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({metric,value}),keepalive:true,cache:"no-store",credentials:"omit"});
      if(!result.ok)throw new Error("Feedback unavailable");
      try{sessionStorage.setItem("yearscape-engagement:"+key,"1")}catch{}
      return true;
    }catch{recorded.delete(key);return false}
  }
  window.yearscapeEngagement=record;
  const group=document.querySelector(".feedback-buttons");
  const status=document.getElementById("feedback-status");
  if(!group||!status)return;
  let submitted=false;
  try{submitted=sessionStorage.getItem("yearscape-feedback-sent")==="1"}catch{}
  const buttons=Array.from(group.querySelectorAll("button"));
  const disable=()=>buttons.forEach(button=>button.disabled=true);
  if(submitted){disable();status.textContent="Thank you for your feedback."}
  for(const button of buttons){
    button.addEventListener("click",async()=>{
      if(submitted)return;
      disable();status.textContent="Sending feedback…";
      const ok=await record("feedback",button.dataset.feedback);
      if(ok){submitted=true;try{sessionStorage.setItem("yearscape-feedback-sent","1")}catch{};button.classList.add("selected");status.textContent="Thank you! Your choice helps shape future editions."}
      else{buttons.forEach(item=>item.disabled=false);status.textContent="Couldn’t send your feedback. Please try again."}
    });
  }
})();
