// ==UserScript==
// @name         SF+ — Chat moderne Vanilla
// @namespace    sfplus.chat.local
// @version      0.1.4
// @description  Chat natif SailorFuku agrandi, sans coque de téléphone.
// @match        https://www.sailorfuku.com/*
// @match        https://sailorfuku.com/*
// @run-at       document-end
// @grant        none
// @noframes
// ==/UserScript==
(function () {
  'use strict';
  if (window !== window.top || !['/', '/index.php'].includes(location.pathname)) return;

  const PLACEHOLDER = 'Écris puis appuie sur Entrée.';
  const INNER_STYLE = `
    html.sfchat-inner, html.sfchat-inner body {
      box-sizing:border-box!important; width:100%!important; height:100%!important;
      margin:0!important; padding:0!important; overflow:hidden!important;
      font:14px/1.5 Arial,sans-serif!important; zoom:1!important;
    }
    html.sfchat-inner body {display:flex!important; flex-direction:column!important;}
    html.sfchat-inner #chat {
      display:flex!important; flex-direction:column!important; flex:1 1 0!important;
      position:relative!important; inset:auto!important; width:100%!important;
      height:auto!important; min-height:0!important; margin:0!important;
      padding:0!important; border:0!important; overflow:hidden!important;
    }
    html.sfchat-inner #scroller {
      display:block!important; flex:1 1 0!important; position:relative!important;
      inset:auto!important; width:100%!important; height:auto!important;
      min-height:0!important; max-height:none!important; margin:0!important;
      padding:8px 10px!important; box-sizing:border-box!important;
      overflow-y:auto!important; overflow-x:hidden!important;
    }
    html.sfchat-inner #messages {
      position:relative!important; inset:auto!important; width:100%!important;
      height:auto!important; max-height:none!important; margin:0!important;
      padding:0!important; overflow:visible!important;
    }
    html.sfchat-inner #messages .msg {
      display:block!important; position:relative!important; box-sizing:border-box!important;
      width:100%!important; min-height:0!important; margin:0 0 3px!important;
      padding:5px 8px!important; border-radius:5px!important;
      font:14px/1.45 Arial,sans-serif!important;
      text-align:left!important; white-space:normal!important; overflow-wrap:anywhere!important;
    }
    html.sfchat-inner #messages .msg > a {
      font-weight:700!important; text-decoration:none!important;
    }
    html.sfchat-inner #messages .msg > a:hover {text-decoration:underline!important;}
    html.sfchat-inner #messages .msg .heure {
      display:inline!important; font-size:11px!important;
      white-space:nowrap!important;
    }
    html.sfchat-inner body > form.sfchat-compose {
      flex:0 0 auto!important; display:flex!important; flex-wrap:wrap!important;
      align-items:center!important; gap:7px!important; width:100%!important;
      height:auto!important; position:relative!important; inset:auto!important;
      margin:0!important; padding:10px!important; box-sizing:border-box!important;
      border:0!important; border-top:1px solid var(--sfchat-native-line, ButtonBorder)!important;
    }
    html.sfchat-inner form.sfchat-compose #message {
      flex:1 1 130px!important; min-width:0!important; width:auto!important;
      height:40px!important; margin:0!important; padding:9px 10px!important;
      box-sizing:border-box!important; border:1px solid var(--sfchat-native-line, ButtonBorder)!important;
      border-radius:7px!important; font:14px Arial,sans-serif!important;
    }
    html.sfchat-inner #message:focus {outline:2px solid var(--sfchat-native-line, Highlight)!important; outline-offset:1px;}
    html.sfchat-inner .sfchat-send {
      min-height:40px; padding:8px 13px; border:1px solid var(--sfchat-native-line, ButtonBorder); border-radius:7px;
      background:var(--sfchat-native-button-bg, ButtonFace); color:var(--sfchat-native-button-text, ButtonText); font:700 12px Arial,sans-serif; cursor:pointer;
    }
    html.sfchat-inner .sfchat-send:hover {filter:brightness(.94);}
    html.sfchat-inner .sfchat-counter {
      flex:1 1 100%; color:inherit; text-align:right; font-size:11px; line-height:1;
    }
  `;

  const OUTER_STYLE = `
    .sfchat-layout {display:grid!important; grid-template-columns:minmax(0,55fr) minmax(0,45fr)!important;
      align-items:stretch!important; gap:12px!important; box-sizing:border-box!important;}
    .sfchat-room-branch,.sfchat-phone-branch {min-width:0!important; width:100%!important;
      max-width:none!important; float:none!important; margin:0!important; box-sizing:border-box!important;}
    .sfchat-room-branch {grid-column:1!important;}
    .sfchat-phone-branch {grid-column:2!important;}
    .sfchat-layout > :not(.sfchat-room-branch):not(.sfchat-phone-branch) {grid-column:1/-1;}
    .sfchat-layout .dashboard-illustration,.sfchat-layout .avatar-room {
      width:100%!important; max-width:100%!important; min-width:0!important; box-sizing:border-box!important;
    }
    /* Centre la chambre dans son cadre, sans modifier ses calques ni sa hauteur. */
    .sfchat-layout .dashboard-illustration {
      display:flex!important; flex-direction:column!important;
      justify-content:center!important; align-items:stretch!important;
    }
    .sfchat-layout .avatar-room {overflow:hidden!important; flex-shrink:0!important;}
    .sfchat-layout .dashboard-illustration .edit-buttons {display:none!important;}
    .sfchat-phone-branch,.sfchat-phone-shell,.sfchat-phone-path {
      position:relative!important; inset:auto!important; display:flex!important;
      flex-direction:column!important; flex:1 1 auto!important; min-height:0!important;
      height:100%!important; width:100%!important; min-width:0!important; max-width:none!important;
      margin:0!important; padding:0!important; border:0!important; border-radius:0!important;
      background:transparent!important; box-shadow:none!important; transform:none!important;
      float:none!important; box-sizing:border-box!important; overflow:visible!important;
    }
    .sfchat-phone-branch {height:var(--sfchat-height,375px)!important;}
    .sfchat-phone-shell {border:1px solid var(--sfchat-native-line, ButtonBorder)!important; border-radius:12px!important;
      background:var(--sfchat-native-paper, Canvas)!important; overflow:hidden!important;}
    .sfchat-phone-shell #ecouteur,.sfchat-phone-shell #etat,.sfchat-phone-shell #marque,
    .sfchat-phone-shell::before,.sfchat-phone-shell::after {display:none!important;}
    .sfchat-phone-shell iframe.sfchat-frame {position:relative!important; inset:auto!important;
      display:block!important; flex:1 1 0!important; width:100%!important; height:100%!important;
      min-height:0!important; max-width:none!important; margin:0!important; padding:0!important;
      border:0!important; background:var(--sfchat-native-paper, Canvas)!important; box-sizing:border-box!important;}
    .sfchat-heading {flex:0 0 auto; display:flex; align-items:center; justify-content:space-between;
      gap:8px; padding:10px 12px; background:var(--sfchat-native-heading, Canvas); color:var(--sfchat-native-text, CanvasText);
      font:700 16px Georgia,serif; box-sizing:border-box;}
    .sfchat-menu {padding:5px 8px; border:1px solid var(--sfchat-native-line, ButtonBorder); border-radius:5px;
      background:var(--sfchat-native-button-bg, ButtonFace); color:var(--sfchat-native-button-text, ButtonText); cursor:pointer; font:12px Arial,sans-serif;}
    @media(max-width:780px) {
      .sfchat-layout {grid-template-columns:minmax(0,1fr)!important;}
      .sfchat-room-branch,.sfchat-phone-branch {grid-column:1!important;}
      .sfchat-phone-branch {height:max(340px,var(--sfchat-height,375px))!important;}
    }
  `;

  function addStyle(doc, id, css) {
    if (doc.getElementById(id)) return;
    const s = doc.createElement('style'); s.id = id; s.textContent = css;
    (doc.head || doc.documentElement).appendChild(s);
  }
  function branchUnder(node, ancestor) {
    while (node && node.parentElement !== ancestor) node = node.parentElement;
    return node;
  }
  function chatDocument(frame) {
    try {
      const doc = frame.contentDocument;
      if (!doc?.querySelector('#chat #scroller #messages') ||
          !doc.querySelector('form[onsubmit*="sendMessage"] #message')) return null;
      return doc;
    } catch (_) { return null; }
  }
  // Les nouveaux éléments reprennent la palette CSS native du chat.
  // Les messages et leurs liens conservent directement les couleurs SailorFuku.
  function nativePalette(doc) {
    const view = doc.defaultView;
    const read = (node, prop) => node ? view.getComputedStyle(node)[prop] : '';
    const opaque = value => value && value !== 'transparent' &&
      !/^rgba\([^)]*,\s*0(?:\.0+)?\s*\)$/.test(value);
    const first = (...values) => values.find(opaque) || '';
    const msg = doc.querySelector('#messages .msg');
    const alt = doc.querySelector('#messages .number_even') || msg;
    const input = doc.querySelector('form[onsubmit*="sendMessage"] #message');
    return {
      '--sfchat-native-paper': first(read(doc.body,'backgroundColor'),read(doc.getElementById('chat'),'backgroundColor'),read(doc.documentElement,'backgroundColor'),'Canvas'),
      '--sfchat-native-heading': first(read(alt,'backgroundColor'),read(msg,'backgroundColor'),read(doc.body,'backgroundColor'),'Canvas'),
      '--sfchat-native-text': first(read(msg,'color'),read(doc.body,'color'),'CanvasText'),
      '--sfchat-native-line': first(read(input,'borderTopColor'),'ButtonBorder'),
      '--sfchat-native-button-bg': first(read(input,'backgroundColor'),'ButtonFace'),
      '--sfchat-native-button-text': first(read(input,'color'),'ButtonText')
    };
  }
  function applyNativePalette(node, palette) {
    Object.entries(palette).forEach(([key,value]) => node.style.setProperty(key,value));
  }
  let active = null;
  function reset() {
    if (!active) return;
    active.observer?.disconnect(); active.resize?.disconnect();
    active.heading?.remove();
    for (const [node, cls] of active.classes) node.classList.remove(cls);
    active.phoneBranch.style.removeProperty('--sfchat-height');
    for (const key of Object.keys(active.palette)) {
      active.shell.style.removeProperty(key);
      active.doc.documentElement.style.removeProperty(key);
    }
    active = null;
  }
  function activate(frame, doc, room) {
    // Ne jamais réorganiser la page sans avoir identifié les deux branches natives.
    let common = room.parentElement;
    while (common && !common.contains(frame)) common = common.parentElement;
    if (!common || common === document.body || common === document.documentElement || common.id === 'container') return;
    const roomBranch = branchUnder(room, common);
    const phoneBranch = branchUnder(frame, common);
    if (!roomBranch || !phoneBranch || roomBranch === phoneBranch) return;
    let shell = frame.parentElement;
    while (shell && shell !== common && !shell.querySelector('#ecouteur')) shell = shell.parentElement;
    if (!shell || shell === common || !shell.contains(frame)) return;
    const palette = nativePalette(doc);
    applyNativePalette(shell,palette);
    applyNativePalette(doc.documentElement,palette);
    const classes = [];
    const mark = (node, cls) => { if (!node.classList.contains(cls)) { node.classList.add(cls); classes.push([node,cls]); } };
    addStyle(document,'sfchat-outer-style',OUTER_STYLE);
    addStyle(doc,'sfchat-inner-style',INNER_STYLE);
    mark(common,'sfchat-layout'); mark(roomBranch,'sfchat-room-branch');
    mark(phoneBranch,'sfchat-phone-branch'); mark(shell,'sfchat-phone-shell');
    for(let n = shell.parentElement; n && n !== common && n !== phoneBranch; n = n.parentElement) mark(n,'sfchat-phone-path');
    for(let n = frame.parentElement; n && n !== shell; n = n.parentElement) mark(n,'sfchat-phone-path');
    mark(frame,'sfchat-frame'); mark(doc.documentElement,'sfchat-inner');
    const form = doc.querySelector('form[onsubmit*="sendMessage"]');
    const input = form.querySelector('#message');
    mark(form,'sfchat-compose');
    let send = form.querySelector('.sfchat-send');
    if (!send) {
      send = doc.createElement('button'); send.type='submit'; send.className='sfchat-send'; send.textContent='Envoyer';
      const count = doc.createElement('span'); count.className='sfchat-counter';
      const update = () => { count.textContent = (input.value === PLACEHOLDER ? 0 : input.value.length) + ' / ' + input.maxLength; };
      form.append(send,count);
      input.addEventListener('input',update); input.addEventListener('focus',update); input.addEventListener('blur',update);
      form.addEventListener('submit',e=>{
        if (!input.value.trim() || input.value===PLACEHOLDER) {e.preventDefault(); e.stopImmediatePropagation(); input.focus();}
        else setTimeout(update,0);
      },true);
      update();
    }
    const heading = document.createElement('div'); heading.className='sfchat-heading';
    const title = document.createElement('span'); title.textContent='Chat de SailorFuku'; heading.append(title);
    const central = shell.querySelector('#boutonCentral');
    if (central) {
      const menu = document.createElement('button'); menu.type='button'; menu.className='sfchat-menu'; menu.textContent='Menu iKeitai';
      menu.addEventListener('click',()=>central.click()); heading.append(menu);
    }
    shell.prepend(heading);
    const size = () => {const h = room.offsetHeight; if (h>0) phoneBranch.style.setProperty('--sfchat-height',Math.round(h)+'px');};
    size();
    const resize = new ResizeObserver(size); resize.observe(room);
    const scroller = doc.getElementById('scroller');
    const atBottom = () => scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < 70;
    let follow = true, queued = false;
    scroller.addEventListener('scroll',()=>{follow=atBottom();},{passive:true});
    const render = () => {
      if (queued) return; queued=true;
      requestAnimationFrame(()=>{queued=false; if (active?.doc !== doc) return;
        if(follow) scroller.scrollTop=scroller.scrollHeight;
      });
    };
    const observer = new MutationObserver(records=>{
      if (records.some(r => Array.from(r.addedNodes).concat(Array.from(r.removedNodes)).some(n=>n.nodeType===1 && (n.matches('.msg')||n.querySelector('.msg'))) || r.target.id==='messages')) render();
    });
    observer.observe(doc.getElementById('messages'),{childList:true,subtree:true});
    active={frame,doc,classes,phoneBranch,heading,observer,resize,shell,palette};
    scroller.scrollTop=scroller.scrollHeight;
  }
  let bound = null;
  function check() {
    const room = document.querySelector('.dashboard-illustration');
    const frame = document.querySelector('iframe[name="keitai"]');
    if (frame && frame !== bound) {bound=frame; frame.addEventListener('load',check);}
    const doc = frame && chatDocument(frame);
    if (active && (active.doc !== doc || !room || !frame?.isConnected)) reset();
    if (!active && room && doc) activate(frame,doc,room);
  }
  check();
  // Détection locale seulement : aucune requête de chat supplémentaire.
  const timer = setInterval(check,1000);
  window.addEventListener('pagehide',e=>{if(!e.persisted){clearInterval(timer);reset();}});
})();
