// ==UserScript==
// @name         SF+ — Messagerie moderne
// @namespace    sfplus.messaging.local
// @version      0.1.6
// @description  Interface locale de la messagerie native SailorFuku, indépendante de SF+.
// @homepageURL  https://github.com/Eowine/Messagerie_SF-_2026
// @updateURL    https://raw.githubusercontent.com/Eowine/Messagerie_SF-_2026/main/SFPlus-Messagerie.user.js
// @downloadURL  https://raw.githubusercontent.com/Eowine/Messagerie_SF-_2026/main/SFPlus-Messagerie.user.js
// @match        https://www.sailorfuku.com/jeu.0.messagerie.html*
// @match        https://sailorfuku.com/jeu.0.messagerie.html*
// @match        https://www.sailorfuku.com/jeu.keitai.messagerie.html*
// @match        https://sailorfuku.com/jeu.keitai.messagerie.html*
// @run-at       document-end
// @grant        none
// ==/UserScript==

(function () {
    'use strict';
    const OUTER = '/jeu.0.messagerie.html';
    const INNER = '/jeu.keitai.messagerie.html';
    const root = document.documentElement;
    function css(id, content) {
        const style = document.createElement('style');
        style.id = id;
        style.textContent = content;
        (document.head || root).appendChild(style);
        return style;
    }
    function element(tag, className, value) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (value !== undefined) node.textContent = value;
        return node;
    }
    // Palette de secours issue du téléphone d'origine (capture de référence).
    // Les couleurs natives calculées sont lues avant l'application de la refonte.
    const palette = `
        --sfmp-paper:#fff; --sfmp-side:#f5f5f5; --sfmp-accent:#97aec0;
        --sfmp-heading-text:#fff; --sfmp-selection:#dce7ef;
        --sfmp-sent:#dce7ef; --sfmp-received:#f5f5f5;
        --sfmp-sent-text:#292929; --sfmp-received-text:#292929;
        --sfmp-ink:#292929; --sfmp-muted:#777; --sfmp-preview:#777;
        --sfmp-date:#3493dc; --sfmp-line:#d1d1d1;
        --sfmp-button:#e9e9ed; --sfmp-button-text:#292929;
        --sfmp-link:#3493dc; --sfmp-unread:#dce7ef; --sfmp-dot:#3493dc;
        --sfmp-input:#fff; --sfmp-input-text:#292929;
    `;

    function readNativePalette(inbox, conversation, list) {
        const style = (node, prop) => {
            if (!node) return '';
            const value = getComputedStyle(node)[prop];
            // Les fonds transparents ou semi-transparents ne sont pas des
            // couleurs autonomes : conserver la valeur de secours dans ce cas.
            return value && value !== 'transparent' && !/^rgba\(/i.test(value) ? value : '';
        };
        const row = list.querySelector('a.discussion:not(.message_non_lu)') || list.querySelector('a.discussion');
        const heading = inbox.querySelector('.titre');
        const newButton = heading?.querySelector('input[type="button"]');
        const unread = list.querySelector('a.message_non_lu');
        const sent = conversation.querySelector('#discussion > .message.droit');
        const received = conversation.querySelector('#discussion > .message.gauche');
        const input = conversation.querySelector('textarea');
        const candidates = {
            '--sfmp-paper': style(conversation.querySelector('#discussion'), 'backgroundColor') || style(document.body,'backgroundColor'),
            '--sfmp-side': style(row,'backgroundColor') || style(list,'backgroundColor'),
            '--sfmp-accent': style(heading,'backgroundColor'),
            '--sfmp-heading-text': style(heading,'color'),
            '--sfmp-sent': style(sent,'backgroundColor'),
            '--sfmp-received': style(received,'backgroundColor'),
            '--sfmp-sent-text': style(sent,'color'),
            '--sfmp-received-text': style(received,'color'),
            '--sfmp-ink': style(row?.querySelector('.interlocuteur_nom'),'color') || style(row,'color'),
            '--sfmp-preview': style(row?.querySelector('.message'),'color'),
            '--sfmp-date': style(row?.querySelector('.date'),'color'),
            '--sfmp-line': style(row,'borderBottomStyle') !== 'none' && style(row,'borderBottomWidth') !== '0px' ? style(row,'borderBottomColor') : '',
            '--sfmp-button': style(newButton,'backgroundColor'),
            '--sfmp-button-text': style(newButton,'color'),
            '--sfmp-link': style(row?.querySelector('.date'),'color'),
            '--sfmp-unread': style(unread,'backgroundColor') !== style(row,'backgroundColor') ? style(unread,'backgroundColor') : '',
            '--sfmp-dot': style(row?.querySelector('.date'),'color'),
            '--sfmp-input': style(input,'backgroundColor'),
            '--sfmp-input-text': style(input,'color')
        };
        for (const [key, value] of Object.entries(candidates)) {
            if (value) root.style.setProperty(key, value);
        }
    }

    if (location.pathname === OUTER && window === window.top) {
        const phone = document.getElementById('keitaiPaysage');
        const frame = phone && phone.querySelector('iframe[name="keitai"]');
        if (!frame) return;
        // Aucun rechargement, déplacement ou remplacement de l'iframe native.
        root.classList.add('sfmp-outer');
        css('sfmp-outer-style', `
            html.sfmp-outer { ${palette} }
            html.sfmp-outer body #container,
            html.sfmp-outer body #contentContainer,
            html.sfmp-outer body #content {
                box-sizing:border-box!important; width:min(1220px, calc(100vw - 32px))!important;
                max-width:100%!important; min-width:0!important; margin-left:auto!important;
                margin-right:auto!important; height:auto!important;
            }
            html.sfmp-outer body #page-unique-content {width:100%!important; max-width:none!important; padding:12px!important; box-sizing:border-box!important;}
            html.sfmp-outer body #keitaiPaysage,
            html.sfmp-outer body #keitaiPaysage #ecran_border,
            html.sfmp-outer body #keitaiPaysage #ecran {
                box-sizing:border-box!important; position:relative!important; inset:auto!important;
                width:100%!important; max-width:none!important; min-width:0!important;
                margin:0!important; padding:0!important; float:none!important;
                background:transparent!important; border:0!important; border-radius:0!important;
                box-shadow:none!important; transform:none!important; overflow:visible!important;
                height:auto!important; min-height:0!important;
            }
            html.sfmp-outer body #keitaiPaysage #ecouteur,
            html.sfmp-outer body #keitaiPaysage #marque,
            html.sfmp-outer body #keitaiPaysage #etat,
            html.sfmp-outer body #keitaiPaysage::before,
            html.sfmp-outer body #keitaiPaysage::after {display:none!important;}
            html.sfmp-outer body #keitaiPaysage iframe[name="keitai"] {
                box-sizing:border-box!important; display:block!important; position:relative!important;
                inset:auto!important; margin:0!important; padding:0!important;
                width:100%!important; max-width:none!important; min-width:0!important;
                height:max(500px, calc(100vh - 185px))!important;
                border:1px solid var(--sfmp-line)!important; border-radius:15px!important;
                background:var(--sfmp-paper)!important; box-shadow:0 10px 28px #0000001a!important;
            }
        `);
        return;
    }

    if (location.pathname !== INNER) return;
    // Ne jamais modifier les autres intégrations iKeitai (Karaoké, clubs, etc.).
    if (window !== window.top) {
        try {
            if (window.parent !== window.top || window.parent.location.origin !== location.origin ||
                window.parent.location.pathname !== OUTER || window.frameElement?.name !== 'keitai') return;
        } catch (_) { return; }
    }
    const inbox = document.getElementById('messagerie');
    const conversation = document.getElementById('message');
    const compose = document.getElementById('nouveauMessage');
    const list = document.getElementById('messagerie_liste');
    if (!inbox || !conversation || !compose || !list || !document.body) return;
    if (document.getElementById('sfmp-sidebar')) return;

    const body = document.body;
    readNativePalette(inbox, conversation, list);
    function visible(node) {
        const c = getComputedStyle(node), r = node.getBoundingClientRect();
        return c.display !== 'none' && c.visibility !== 'hidden' &&
            r.width > 0 && r.height > 0 && r.right > 0 && r.bottom > 0 &&
            r.left < innerWidth && r.top < innerHeight;
    }
    function currentRecipient() {
        return (conversation.querySelector('#destinataire_nom')?.value ||
            conversation.querySelector('#interlocuteur_nom')?.textContent || '').trim();
    }
    const initialMode = visible(compose) && !visible(inbox) ? 'compose' :
        visible(conversation) && currentRecipient() && !visible(inbox) ? 'conversation' : 'inbox';
    let mode = initialMode, requested = '', pending = false;
    let signature = '', queued = false;

    const sidebar = element('aside', 'sfmp-sidebar');
    sidebar.id = 'sfmp-sidebar';
    sidebar.setAttribute('aria-label', 'Conversations');
    const header = element('div', 'sfmp-side-header');
    header.append(element('div', 'sfmp-kicker', 'SAILORFUKU'), element('h1', '', 'Messagerie'));
    const newButton = element('button', 'sfmp-new', '+ Nouveau message');
    newButton.type = 'button';
    const search = element('input', 'sfmp-search');
    search.type = 'search'; search.placeholder = 'Rechercher une conversation…';
    search.setAttribute('aria-label', 'Rechercher une conversation');
    const rows = element('div', 'sfmp-rows');
    rows.setAttribute('aria-label', 'Liste des conversations chargées');
    header.append(newButton, search);
    sidebar.append(header, rows);
    const empty = element('section', 'sfmp-empty');
    empty.id = 'sfmp-empty';
    const emptyIcon = element('div', 'sfmp-empty-icon', '✉');
    emptyIcon.setAttribute('aria-hidden', 'true');
    const emptyTitle = element('h2', '', 'Tes messages privés');
    const emptyText = element('p', '', 'Choisis une conversation à gauche ou écris un nouveau message.');
    emptyText.setAttribute('role', 'status');
    const retry = element('button', 'sfmp-new sfmp-retry', 'Recharger la messagerie');
    retry.type = 'button'; retry.hidden = true;
    retry.addEventListener('click', () => location.reload());
    empty.append(emptyIcon, emptyTitle, emptyText, retry);
    body.append(sidebar, empty);

    function setMode(next) {
        mode = next;
        body.dataset.sfmpView = next;
        emptyTitle.textContent = next === 'loading' ? 'Ouverture de la conversation…' : 'Tes messages privés';
        emptyText.textContent = next === 'loading' ? 'Chargement par SailorFuku. Si la conversation ne s’ouvre pas, recharge la messagerie.' :
            'Choisis une conversation à gauche ou écris un nouveau message.';
        retry.hidden = next !== 'loading';
        newButton.disabled = next === 'loading';
        rows.querySelectorAll('button[data-name]').forEach(button => {
            button.disabled = next === 'loading';
            if (button.dataset.name === (requested || currentRecipient()) && (next === 'conversation' || next === 'loading')) {
                button.setAttribute('aria-current', 'true');
            } else button.removeAttribute('aria-current');
        });
        if (next === 'conversation') { updateConversationPortrait(); requestAnimationFrame(measure); }
    }
    // Portrait SF natif : cadrage repris de DDC V.3 / ChatStyles.
    function createPortrait(id, name) {
        const portrait = element('span', 'sfmp-initial sfmp-portrait');
        portrait.setAttribute('aria-hidden', 'true');
        const fallback = element('span', 'sfmp-portrait-fallback',
            (Array.from(name || '?')[0] || '?').toLocaleUpperCase('fr'));
        portrait.append(fallback);
        if (!/^\d{1,10}$/.test(String(id))) return portrait;
        const frame = element('iframe', 'sfmp-portrait-frame');
        frame.title = 'Portrait de ' + name;
        frame.tabIndex = -1;
        frame.loading = 'lazy';
        frame.setAttribute('scrolling', 'no');
        frame.setAttribute('aria-hidden', 'true');
        frame.setAttribute('inert', '');
        // Ne pas supposer la structure interne de la page avatar native.
        frame.addEventListener('load', () => { fallback.hidden = true; });
        frame.addEventListener('error', () => { frame.hidden = true; fallback.hidden = false; });
        frame.src = location.origin + '/hito.profil.avatar.html?id=' + id;
        portrait.append(frame);
        return portrait;
    }
    function updateConversationPortrait() {
        if (mode !== 'conversation') return;
        const title = conversation.querySelector(':scope > .titre');
        const profile = title?.querySelector('#interlocuteur_nom a[href]');
        if (!title) return;
        const name = currentRecipient();
        const nativeId = profile?.getAttribute('href')?.match(/(?:^|\/)sailor-(\d{1,10})(?:-|$)/)?.[1];
        const id = nativeId || readRows().find(row => row.name === name)?.id.match(/^discussion(\d{1,10})$/)?.[1] || '';
        const existing = title.querySelector(':scope > .sfmp-conversation-portrait');
        if (!name) { existing?.remove(); return; }
        if (existing?.dataset.sailorId === id && existing?.dataset.sailorName === name) return;
        existing?.remove();
        const portrait = createPortrait(id, name);
        portrait.classList.add('sfmp-conversation-portrait');
        portrait.dataset.sailorId = id;
        portrait.dataset.sailorName = name;
        const recipient = title.querySelector('#interlocuteur_nom');
        if (recipient) recipient.before(portrait);
    }
    function readRows() {
        return Array.from(list.querySelectorAll('a.discussion')).map(link => ({
            link,
            id: link.id,
            name: (link.querySelector('.interlocuteur_nom')?.textContent || '').trim(),
            date: (link.querySelector('.date')?.textContent || '').trim(),
            preview: (link.querySelector('.message')?.textContent || '').trim(),
            state: link.className
        })).filter(row => row.name && row.id);
    }
    function filterRows() {
        const q = search.value.toLocaleLowerCase('fr').trim();
        let count = 0;
        rows.querySelectorAll('button[data-name]').forEach(button => {
            button.hidden = !!q && !button.dataset.name.toLocaleLowerCase('fr').includes(q);
            if (!button.hidden) count++;
        });
        const no = rows.querySelector('.sfmp-no-results');
        if (no) no.hidden = count > 0;
    }
    function refreshRows() {
        const data = readRows();
        const next = JSON.stringify(data.map(({id,name,date,preview,state}) => [id,name,date,preview,state]));
        if (next === signature) return;
        signature = next;
        const oldScroll = rows.scrollTop;
        rows.replaceChildren();
        for (const row of data) {
            const button = element('button', 'sfmp-row');
            button.type = 'button'; button.dataset.name = row.name;
            const avatar = createPortrait(row.id.match(/^discussion(\d{1,10})$/)?.[1] || '', row.name);
            const details = element('span', 'sfmp-row-detail');
            const line = element('span', 'sfmp-row-top');
            line.append(element('strong', 'sfmp-name', row.name), element('span', 'sfmp-date', row.date));
            details.append(line, element('span', 'sfmp-preview', row.preview));
            button.append(avatar, details);
            // Le marqueur natif SF est la seule source de l’état non lu.
            if (row.link.classList.contains('message_non_lu')) {
                button.dataset.unread = 'true';
                const badge = element('span', 'sfmp-unread-dot');
                badge.setAttribute('aria-hidden', 'true');
                badge.title = 'Message non lu';
                button.setAttribute('aria-label', [row.name, 'Message non lu', row.date, row.preview].filter(Boolean).join(' — '));
                button.append(badge);
            }
            // Les actions sont déclenchées sur les liens natifs, pas sur des routes recréées.
            button.addEventListener('click', () => {
                if (pending || (mode === 'conversation' && currentRecipient() === row.name)) return;
                const original = document.getElementById(row.id);
                if (!original || !list.contains(original)) return;
                original.click();
            });
            rows.append(button);
        }
        rows.append(element('p', 'sfmp-no-results', 'Aucune conversation correspondante.'));
        rows.scrollTop = oldScroll;
        filterRows();
        setMode(mode);
    }
    search.addEventListener('input', filterRows);
    newButton.addEventListener('click', () => inbox.querySelector('.titre input[type="button"]')?.click());

    // On observe les commandes natives sans les annuler ni modifier leurs fonctions.
    body.addEventListener('click', event => {
        const target = event.target instanceof Element ? event.target : null;
        if (!target) return;
        const link = target.closest('#messagerie_liste a.discussion');
        if (link) {
            requested = (link.querySelector('.interlocuteur_nom')?.textContent || '').trim();
            pending = true;
            setMode('loading');
            schedule();
            return;
        }
        if (target.closest('#messagerie > .titre input[type="button"]')) {
            pending = false; requested = ''; setMode('compose');
        } else if (target.closest('#message > .titre input[type="button"]') ||
                   target.closest('#nouveauMessage .titre input[type="button"]')) {
            pending = false; requested = ''; setMode('inbox');
        }
    }, true);

    function measure() {
        const title = conversation.querySelector(':scope > .titre');
        const write = conversation.querySelector(':scope > #ecrire');
        if (title && write && mode === 'conversation') {
            const height = Math.ceil(title.getBoundingClientRect().height + write.getBoundingClientRect().height);
            conversation.style.setProperty('--sfmp-reserved', height + 'px');
        }
    }
    function reconcile() {
        queued = false;
        refreshRows();
        const recipient = (conversation.querySelector('#destinataire_nom')?.value || '').trim();
        const title = (conversation.querySelector('#interlocuteur_nom')?.textContent || '').trim();
        if (pending && requested && recipient === requested && title === requested) {
            pending = false;
            setMode('conversation');
        }
        if (mode === 'conversation' && requested && (recipient !== requested || title !== requested)) {
            pending = true;
            setMode('loading');
        }
        updateConversationPortrait();
        measure();
    }
    function schedule() {
        if (!queued) { queued = true; requestAnimationFrame(reconcile); }
    }
    const observer = new MutationObserver(schedule);
    observer.observe(inbox, {subtree:true, childList:true, characterData:true, attributes:true, attributeFilter:['class','style']});
    observer.observe(conversation, {subtree:true, childList:true, characterData:true, attributes:true, attributeFilter:['class','value']});
    // Le style natif de la conversation peut changer après les actions asynchrones.
    observer.observe(compose, {subtree:true, childList:true, attributes:true, attributeFilter:['style','class']});
    if (typeof ResizeObserver !== 'undefined') {
        const ro = new ResizeObserver(measure);
        [conversation.querySelector(':scope > .titre'), conversation.querySelector(':scope > #ecrire')].filter(Boolean).forEach(n => ro.observe(n));
    }
    window.addEventListener('resize', schedule);

    css('sfmp-inner-style', `
        html.sfmp-inner { ${palette} color-scheme:light!important; background:var(--sfmp-paper)!important; height:100%!important; }
        html.sfmp-inner body {position:relative!important; width:100%!important; height:100%!important; min-height:0!important; min-width:0!important; margin:0!important; padding:0!important; overflow:hidden!important; background:var(--sfmp-paper)!important; color:var(--sfmp-ink)!important; font:14px/1.5 system-ui,sans-serif!important; --sfmp-side-width:clamp(215px,34%,385px);}
        html.sfmp-inner #sfmp-sidebar, html.sfmp-inner #sfmp-sidebar *, html.sfmp-inner #sfmp-empty, html.sfmp-inner #sfmp-empty *, html.sfmp-inner #message, html.sfmp-inner #message *, html.sfmp-inner #nouveauMessage, html.sfmp-inner #nouveauMessage * {box-sizing:border-box!important;}
        html.sfmp-inner body > #messagerie {opacity:0!important; visibility:hidden!important; pointer-events:none!important; position:absolute!important; z-index:-1!important; left:0!important; top:0!important;}
        html.sfmp-inner body > #sfmp-sidebar {position:absolute!important; inset:0 auto 0 0!important; width:var(--sfmp-side-width)!important; display:flex!important; flex-direction:column!important; background:var(--sfmp-side)!important; border-right:1px solid var(--sfmp-line); z-index:2;}
        html.sfmp-inner .sfmp-side-header {padding:22px 18px 14px; border-bottom:1px solid var(--sfmp-line); background:var(--sfmp-accent);}
        html.sfmp-inner .sfmp-kicker {font-size:10px; letter-spacing:2px; color:var(--sfmp-heading-text); font-weight:700;}
        html.sfmp-inner .sfmp-side-header h1 {font:normal 28px/1.15 Georgia,serif!important; margin:5px 0 16px!important; color:var(--sfmp-heading-text)!important;}
        html.sfmp-inner .sfmp-new {display:block; width:100%; margin-bottom:12px; padding:10px; background:var(--sfmp-button); color:var(--sfmp-button-text); border:0; border-radius:8px; font:600 13px system-ui,sans-serif; cursor:pointer;}
        html.sfmp-inner .sfmp-new:disabled, html.sfmp-inner .sfmp-row:disabled {opacity:.65; cursor:wait;}
        html.sfmp-inner .sfmp-retry {width:auto; margin:4px 0;}
        html.sfmp-inner .sfmp-retry[hidden] {display:none!important;}
        html.sfmp-inner .sfmp-search {display:block; width:100%; border:1px solid var(--sfmp-line); border-radius:8px; background:var(--sfmp-input); color:var(--sfmp-input-text); padding:10px; font:13px system-ui,sans-serif;}
        html.sfmp-inner .sfmp-rows {flex:1; min-height:0; overflow:auto; overscroll-behavior:contain;}
        html.sfmp-inner .sfmp-row {display:flex; align-items:center; gap:11px; width:100%; text-align:left; color:var(--sfmp-ink); background:transparent; border:0; border-bottom:1px solid var(--sfmp-line); padding:13px 12px; cursor:pointer; font:inherit;}
        html.sfmp-inner .sfmp-row:hover, html.sfmp-inner .sfmp-row[aria-current="true"] {background:var(--sfmp-selection);}
        html.sfmp-inner .sfmp-row[aria-current="true"] {box-shadow:inset 4px 0 var(--sfmp-link);}
        html.sfmp-inner .sfmp-row[data-unread="true"] {background:var(--sfmp-unread);}
        html.sfmp-inner .sfmp-row[data-unread="true"] .sfmp-name {font-weight:800;}
        html.sfmp-inner .sfmp-unread-dot {display:block; flex:0 0 16px; width:16px; height:16px; border-radius:50%; background:var(--sfmp-dot); box-shadow:0 0 0 3px var(--sfmp-paper);}
        html.sfmp-inner .sfmp-row[hidden], html.sfmp-inner .sfmp-no-results[hidden] {display:none!important;}
        html.sfmp-inner .sfmp-initial {width:46.25px; height:40px; flex:none; border-radius:8px; display:grid; place-items:center; background:var(--sfmp-selection); color:var(--sfmp-ink); font:18px Georgia,serif;}
        html.sfmp-inner .sfmp-portrait {position:relative; overflow:hidden; padding:0; isolation:isolate;}
        html.sfmp-inner .sfmp-portrait-fallback {position:absolute; inset:0; display:grid; place-items:center;}
        /* DDC : 74 x 64, left/top -61, iframe 130 x 120, scale 1.25.
           Réduction uniforme à 62,5 %, sans modifier le cadrage. */
        html.sfmp-inner .sfmp-portrait-frame {position:absolute!important; display:block!important; left:-38.125px!important; top:-38.125px!important; width:130px!important; height:120px!important; margin:0!important; padding:0!important; border:0!important; background:transparent!important; transform:scale(.78125)!important; transform-origin:top left!important; pointer-events:none!important;}
        html.sfmp-inner .sfmp-portrait-frame[hidden], html.sfmp-inner .sfmp-portrait-fallback[hidden] {display:none!important;}
        html.sfmp-inner .sfmp-conversation-portrait {margin-right:0;}
        html.sfmp-inner .sfmp-row-detail {min-width:0; flex:1; display:block;}
        html.sfmp-inner .sfmp-row-top {display:flex; align-items:baseline; gap:6px; justify-content:space-between;}
        html.sfmp-inner .sfmp-name {white-space:nowrap; overflow:hidden; text-overflow:ellipsis; font-size:13px;}
        html.sfmp-inner .sfmp-date {font-size:10px; color:var(--sfmp-date); flex:none;}
        html.sfmp-inner .sfmp-preview {display:block; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; color:var(--sfmp-preview); font-size:12px; margin-top:3px;}
        html.sfmp-inner .sfmp-no-results {padding:18px; color:var(--sfmp-muted);}
        html.sfmp-inner body > #message, html.sfmp-inner body > #nouveauMessage, html.sfmp-inner body > #sfmp-empty {position:absolute!important; inset:0 0 0 var(--sfmp-side-width)!important; width:auto!important; height:auto!important; max-width:none!important; max-height:none!important; min-width:0!important; margin:0!important; padding:0!important; border:0!important; border-radius:0!important; box-shadow:none!important; background:var(--sfmp-paper)!important; color:var(--sfmp-ink)!important; overflow:auto!important; visibility:hidden!important; pointer-events:none!important; opacity:0!important;}
        html.sfmp-inner body[data-sfmp-view="inbox"] > #sfmp-empty, html.sfmp-inner body[data-sfmp-view="loading"] > #sfmp-empty {display:flex!important; flex-direction:column; align-items:center; justify-content:center; text-align:center; gap:12px; padding:28px!important; visibility:visible!important; pointer-events:auto!important; opacity:1!important;}
        html.sfmp-inner .sfmp-empty-icon {font-size:48px; color:var(--sfmp-muted);}
        html.sfmp-inner #sfmp-empty h2 {font:normal 29px Georgia,serif; margin:0;}
        html.sfmp-inner #sfmp-empty p {max-width:320px; margin:0; color:var(--sfmp-muted);}
        html.sfmp-inner body[data-sfmp-view="conversation"] > #message, html.sfmp-inner body[data-sfmp-view="compose"] > #nouveauMessage {display:block!important; visibility:visible!important; pointer-events:auto!important; opacity:1!important; z-index:1;}
        html.sfmp-inner #message > .titre, html.sfmp-inner #nouveauMessage .titre {position:relative!important; display:flex!important; align-items:center!important; gap:14px!important; width:100%!important; min-height:58px!important; height:auto!important; padding:14px 20px!important; margin:0!important; background:var(--sfmp-accent)!important; color:var(--sfmp-heading-text)!important; font:600 18px Georgia,serif!important; text-align:left!important; border:0!important; border-bottom:1px solid var(--sfmp-line)!important;}
        html.sfmp-inner #message #interlocuteur_nom, html.sfmp-inner #message #interlocuteur_nom a {color:var(--sfmp-heading-text)!important; font:600 18px Georgia,serif!important; text-shadow:none!important;}
        html.sfmp-inner #message input[type="button"], html.sfmp-inner #nouveauMessage input[type="button"] {float:none!important; position:static!important; background:var(--sfmp-paper)!important; color:var(--sfmp-ink)!important; border:1px solid var(--sfmp-line)!important; border-radius:7px!important; padding:7px 11px!important; cursor:pointer!important; width:auto!important; height:auto!important; font:13px system-ui,sans-serif!important;}
        html.sfmp-inner #message > #discussion {box-sizing:border-box!important; position:relative!important; display:block!important; width:100%!important; height:calc(100% - var(--sfmp-reserved, 205px))!important; min-height:140px!important; max-height:none!important; margin:0!important; padding:18px 22px!important; overflow-x:hidden!important; overflow-y:auto!important; background:var(--sfmp-paper)!important; border:0!important;}
        html.sfmp-inner #discussion > .date {clear:both!important; float:none!important; display:block!important; text-align:center!important; font:11px system-ui,sans-serif!important; color:var(--sfmp-muted)!important; background:transparent!important; margin:12px 0 9px!important; padding:0!important;}
        html.sfmp-inner #discussion > .message {position:relative!important; display:block!important; float:none!important; clear:both!important; width:fit-content!important; min-width:0!important; max-width:88%!important; height:auto!important; min-height:0!important; margin:8px 0 14px!important; padding:13px 16px!important; border:1px solid var(--sfmp-line)!important; border-radius:15px!important; box-shadow:none!important; color:var(--sfmp-ink)!important; font:14px/1.55 system-ui,sans-serif!important; text-align:left!important; white-space:pre-wrap!important; overflow-wrap:anywhere!important;}
        html.sfmp-inner #discussion > .message.gauche {background:var(--sfmp-received)!important; color:var(--sfmp-received-text)!important; margin-right:auto!important; border-bottom-left-radius:4px!important;}
        html.sfmp-inner #discussion > .message.droit {background:var(--sfmp-sent)!important; color:var(--sfmp-sent-text)!important; margin-left:auto!important; border-bottom-right-radius:4px!important;}
        html.sfmp-inner #discussion > .message::before, html.sfmp-inner #discussion > .message::after {display:none!important;}
        html.sfmp-inner #discussion a {color:var(--sfmp-link)!important;}
        html.sfmp-inner #discussion a.message-report {position:static!important; display:block; font-size:10px!important; text-align:right!important; margin-top:6px!important;}
        html.sfmp-inner #message > #ecrire, html.sfmp-inner #nouveauMessage #ecrire {position:relative!important; inset:auto!important; width:100%!important; height:auto!important; margin:0!important; padding:12px 18px!important; border:0!important; border-top:1px solid var(--sfmp-line)!important; background:var(--sfmp-paper)!important;}
        html.sfmp-inner #message > #ecrire > form, html.sfmp-inner #nouveauMessage #ecrire {display:flex!important; flex-wrap:wrap!important; align-items:flex-start!important; gap:10px!important; margin:0!important;}
        html.sfmp-inner #message textarea, html.sfmp-inner #nouveauMessage textarea {position:static!important; display:block!important; float:none!important; flex:0 0 100%!important; width:100%!important; min-width:0!important; max-width:100%!important; height:clamp(160px,32vh,300px)!important; min-height:160px!important; max-height:none!important; resize:vertical!important; overflow:auto!important; margin:0!important; padding:14px!important; border:1px solid var(--sfmp-line)!important; border-radius:9px!important; background:var(--sfmp-input)!important; color:var(--sfmp-input-text)!important; font:15px/1.55 system-ui,sans-serif!important;}
        html.sfmp-inner #message input[type="submit"], html.sfmp-inner #nouveauMessage input[type="submit"] {float:none!important; position:static!important; width:auto!important; height:auto!important; min-width:90px!important; padding:12px 15px!important; margin:0 0 0 auto!important; background:var(--sfmp-button)!important; color:var(--sfmp-button-text)!important; border:0!important; border-radius:8px!important; font:600 13px system-ui,sans-serif!important; cursor:pointer!important;}
        html.sfmp-inner #message .alert_scam {flex:1 0 100%!important; width:100%!important; height:auto!important; position:static!important; padding:0!important; margin:0!important; color:var(--sfmp-muted)!important; background:transparent!important; font:11px system-ui,sans-serif!important;}
        html.sfmp-inner #nouveauMessage > form {margin:0!important; padding:0!important;}
        html.sfmp-inner #nouveauMessage #destinataire {position:relative!important; display:flex!important; align-items:center!important; gap:10px!important; width:100%!important; height:auto!important; margin:0!important; padding:20px!important; background:transparent!important;}
        html.sfmp-inner #nouveauMessage #contacts {flex:1!important; min-width:0!important; position:relative!important;}
        html.sfmp-inner #nouveauMessage #champRecherche {width:100%!important; padding:10px!important; border:1px solid var(--sfmp-line)!important; border-radius:8px!important; color:var(--sfmp-input-text)!important; background:var(--sfmp-input)!important;}
        html.sfmp-inner #nouveauMessage textarea {height:clamp(220px,50vh,460px)!important; min-height:180px!important;}
        html.sfmp-inner .ui-autocomplete {z-index:10000!important;}
        html.sfmp-inner button:focus-visible, html.sfmp-inner input:focus-visible, html.sfmp-inner textarea:focus-visible {outline:2px solid var(--sfmp-link)!important; outline-offset:2px!important;}
        @media(max-width:620px) {
            html.sfmp-inner body {--sfmp-side-width:40%;}
            html.sfmp-inner .sfmp-side-header {padding:12px 8px;}
            html.sfmp-inner .sfmp-side-header h1 {font-size:20px!important;}
            html.sfmp-inner .sfmp-row {padding:10px 7px; gap:5px;}
            html.sfmp-inner .sfmp-row .sfmp-initial {display:none;}
            html.sfmp-inner .sfmp-row-top {display:block;}
            html.sfmp-inner .sfmp-date {display:block;}
            html.sfmp-inner #message > #discussion {padding:10px!important;}
            html.sfmp-inner #message > .titre, html.sfmp-inner #nouveauMessage .titre {padding:10px!important; flex-wrap:wrap!important;}
            html.sfmp-inner #message > #ecrire, html.sfmp-inner #nouveauMessage #ecrire {padding:8px!important;}
        }
    `);
    root.classList.add('sfmp-inner');
    // Le contenu natif est conservé ; le miroir ne transmet ni ne conserve de données.
    inbox.setAttribute('aria-hidden', 'true');
    // visibility:hidden retire les contrôles du parcours clavier, sans bloquer leur activation JS.
    inbox.querySelectorAll('a, input, button').forEach(n => n.tabIndex = -1);
    refreshRows();
    setMode(initialMode);
})();
