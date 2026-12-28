(async function(){
  const display=document.getElementById("visitor-total");
  if(!display)return;
  try {
    const state=await fetch("api/status",{cache:"no-store"}).then(r=>r.ok?r.json():null);
    if(!state?.analytics)return;
    let id;try{id=localStorage.getItem("yearscape-visitor-v1")||crypto.randomUUID();localStorage.setItem("yearscape-visitor-v1",id)}catch{id=crypto.randomUUID()}
    const r=await fetch("api/visitors",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({site:document.body.dataset.visitorSite||"collection",id}),cache:"no-store",keepalive:true});
    if(!r.ok)return;
    const x=await r.json();if(Number.isSafeInteger(x.total)){display.textContent=x.total.toLocaleString();display.parentElement.hidden=false;}
  }catch{}
})();