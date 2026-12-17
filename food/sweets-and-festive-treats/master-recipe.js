(function(){
 const items=document.querySelectorAll('.master-page');
 for(const page of items){
  const tabs=[...page.querySelectorAll('.method-tab')];const panels=[...page.querySelectorAll('.method-panel')];
  function setMethod(key){
   for(const tab of tabs){const on=tab.dataset.method===key;tab.setAttribute('aria-selected',String(on));tab.tabIndex=on?0:-1;}
   for(const panel of panels){panel.hidden=panel.dataset.method!==key;}
  }
  for(const tab of tabs){tab.addEventListener('click',()=>setMethod(tab.dataset.method));tab.addEventListener('keydown',(e)=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();const idx=tabs.indexOf(tab);const next=tabs[(idx+(e.key==='ArrowRight'?1:tabs.length-1))%tabs.length];next.focus();setMethod(next.dataset.method);}})}
  setMethod('tm');
  const details=[...page.querySelectorAll('.mobile-accordion')];
  const mq=matchMedia('(max-width:700px)');let mobileSet=false;
  function adjust(){if(mq.matches&&!mobileSet){for(const d of details)d.open=d.dataset.section==='instructions';mobileSet=true;}if(!mq.matches){for(const d of details)d.open=true;mobileSet=false;}}
  if(mq.addEventListener)mq.addEventListener('change',adjust);else mq.addListener(adjust);
  adjust();
 }
})();