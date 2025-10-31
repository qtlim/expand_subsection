// ==UserScript==
// @name         Force Expand All
// @match        https://*/*
// @match        http://*/*
// @grant        none
// ==/UserScript==
(function(){
  function openAll(){
    document.querySelectorAll('details').forEach(d=>d.open=true);
    document.querySelectorAll('[aria-expanded="false"]').forEach(e=>{e.setAttribute('aria-expanded','true'); try{e.click()}catch(_){}});
    document.querySelectorAll('.collapse, .collapsed').forEach(e=>{e.classList.remove('collapse','collapsed'); e.style.display='';});
  }
  window.addEventListener('load', ()=>setTimeout(openAll,500));
})();
