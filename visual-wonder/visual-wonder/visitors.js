function dpsLocalCount(scope,base=0,increment=true){
const key='dps-github-visits:'+scope;let count=base;
try{count=Math.max(base,Number(localStorage.getItem(key))||base);
if(increment&&!sessionStorage.getItem(key)){count++;localStorage.setItem(key,String(count));sessionStorage.setItem(key,'1');}}catch{}
return count.toLocaleString('en-US');}
const scope=['music','dance'].includes(document.body.dataset.book)?document.body.dataset.book:'visual';const baselines={visual:3031,music:567,dance:567};document.querySelectorAll('[data-visit-count]').forEach(n=>{let k=n.dataset.visitCount||'visual';n.textContent=dpsLocalCount('visual-wonder-'+k,baselines[k]||0,k===scope);n.title="Device-local visits; includes configured starting count.";n.parentElement.title=n.title;});