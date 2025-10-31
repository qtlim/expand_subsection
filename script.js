// ==UserScript==
// @name         Force Expand All (gentle)
// @namespace    https://example.com/*
// @version      1.1
// @description  Try to open collapsed subsections: open <details>, click toggles, remove common collapse classes. Non-destructive and same-origin only.
// @author       You
// @match        https://example.com/*
// @match        https://subdomain.example.com/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(function expandAllSections(){
  'use strict';
  // Configuration
  const MAX_PASSES = 6;
  const PASS_INTERVAL_MS = 450; // how often to try toggles
  const AUTO_OBSERVE_MS = 6000; // how long to auto-observe DOM mutations

  const clicked = new WeakSet();

  function openDetails() {
    document.querySelectorAll('details').forEach(d => d.open = true);
  }

  function gentleReveal() {
    // Remove typical collapse classes and set aria-hidden false
    document.querySelectorAll('[aria-hidden="true"]').forEach(el => el.setAttribute('aria-hidden','false'));
    document.querySelectorAll('.collapse, .collapsed, .is-collapsed, .accordion-collapse')
      .forEach(el => { el.classList.remove('collapse','collapsed','is-collapsed','accordion-collapse'); el.style.display = ''; });
  }

  function findToggles(){
    const selectors = [
      '[aria-expanded="false"]',
      '.accordion-button.collapsed',
      '[data-bs-toggle="collapse"]',
      '[data-toggle="collapse"]',
      '[data-accordion-toggle]',
      'button[aria-controls], [role="button"][aria-controls]',
      '.expand, .expander, .toggle, .show-more, .more, .open-all'
    ];
    return Array.from(new Set(selectors.flatMap(s => Array.from(document.querySelectorAll(s)))));
  }

  function clickSafely(el){
    if (!el || clicked.has(el)) return;
    try {
      el.scrollIntoView({block:'center', inline:'center'});
      // Dispatch a real-ish mouse event and also try click()
      el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
      if (typeof el.click === 'function') el.click();
      el.setAttribute && el.setAttribute('aria-expanded','true');
      clicked.add(el);
      console.debug('[ForceExpand] clicked:', el);
    } catch (e) {
      // ignore
    }
  }

  // Run multiple passes (helps when content loads after clicks)
  let pass = 0;
  const timer = setInterval(()=>{
    openDetails();
    gentleReveal();
    const toggles = findToggles();
    toggles.forEach(clickSafely);
    pass++;
    if (pass >= MAX_PASSES || toggles.length === 0) {
      clearInterval(timer);
    }
  }, PASS_INTERVAL_MS);

  // Also handle dynamically injected content briefly
  const mo = new MutationObserver((muts)=>{
    let added = false;
    muts.forEach(m => { if (m.addedNodes && m.addedNodes.length) added = true; });
    if (added) {
      openDetails();
      gentleReveal();
      findToggles().forEach(clickSafely);
    }
  });
  mo.observe(document.documentElement, { childList: true, subtree: true });
  setTimeout(()=>mo.disconnect(), AUTO_OBSERVE_MS);

  // Try to expand same-origin iframes as well (best effort)
  Array.from(document.querySelectorAll('iframe')).forEach(fr=>{
    try {
      if (fr.contentWindow && fr.contentWindow.document) {
        fr.contentWindow.document.querySelectorAll('details').forEach(d => d.open = true);
      }
    } catch(e){}
  });

  // initial run
  openDetails();
  gentleReveal();
})();
