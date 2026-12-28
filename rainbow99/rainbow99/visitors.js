(()=>{'use strict';const display=document.getElementById('visitor-total'),status=document.getElementById('visitor-status'),city=document.getElementById('visitor-city'),time=document.getElementById('visit-time');const opened=new Date();time.dateTime=opened.toISOString();time.textContent='Opened '+new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'short'}).format(opened)+' (local time)';
let manualCity='';try{manualCity=localStorage.getItem('rainbow99-city')||''}catch{};let hostCity='';
const edit=document.getElementById('city-edit'),form=document.getElementById('city-form'),input=document.getElementById('city-input');
function showCity(){city.textContent=manualCity?'Your city: '+manualCity:hostCity?'Approx. city: '+hostCity:'Approximate city unavailable';edit.hidden=false;edit.textContent=manualCity?'Change city':'Set my city'}
edit.onclick=()=>{input.value=manualCity;form.hidden=false;edit.hidden=true;input.focus()};document.getElementById('city-cancel').onclick=()=>{form.hidden=true;showCity()};form.onsubmit=e=>{e.preventDefault();manualCity=input.value.trim().slice(0,80);try{localStorage.setItem('rainbow99-city',manualCity)}catch{};form.hidden=true;showCity()};if(manualCity)showCity();
function dpsLocalCount(scope,base=0,increment=true){
const key='dps-github-visits:'+scope;let count=base;
try{count=Math.max(base,Number(localStorage.getItem(key))||base);
if(increment&&!sessionStorage.getItem(key)){count++;localStorage.setItem(key,String(count));sessionStorage.setItem(key,'1');}}catch{}
return count.toLocaleString('en-US');}
display.textContent=dpsLocalCount("rainbow99");status.textContent="Device-local visits";status.title="Not a shared visitor total.";showCity();})();