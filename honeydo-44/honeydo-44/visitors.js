function dpsLocalCount(scope,base=0,increment=true){
const key='dps-github-visits:'+scope;let count=base;
try{count=Math.max(base,Number(localStorage.getItem(key))||base);
if(increment&&!sessionStorage.getItem(key)){count++;localStorage.setItem(key,String(count));sessionStorage.setItem(key,'1');}}catch{}
return count.toLocaleString('en-US');}
const display=document.getElementById("visitor-total"),status=document.getElementById("visitor-status");if(display&&status){display.textContent=dpsLocalCount("honeydo-44");status.textContent="Device-local visits";status.title="Not a shared visitor total.";}