// ==UserScript==
// @name               Auto Scroll with Dynamic Loading
// @name:zh-CN         自动滚动与动态加载
// @name:en            Auto Scroll with Dynamic Loading
// @name:es            Desplazamiento Automático con Carga Dinámica
// @name:ja            自動スクロール（動的読み込み対応）
// @namespace          https://github.com/strangeZombies/PractiseCode
// @version            2026.12.20.1
// @description        Auto scroll up/down with dynamic-content loading. Auto-detects the real scroll container (works on sites that scroll inside an inner div, e.g. Zhihu Kanshan), manual "pick scroll area", per-site selector memory, boundary timeout, panel position, multilingual UI. / 自动上下滚动，支持动态加载；自动识别真实滚动容器（适配知乎看山等在内部容器中滚动的站点），可手动选取滚动区域并按站点记忆。
// @description:zh-CN  自动上下滚动，支持动态加载；自动识别真实滚动容器（适配知乎看山等在内部容器中滚动的站点），可手动选取滚动区域并按站点记忆；可配置速度、间隔、行为、边界超时、面板位置，多语言界面。
// @description:en     Auto scroll up/down with dynamic-content loading. Auto-detects the real scroll container (works on sites that scroll inside an inner div), manual "pick scroll area", per-site selector memory, boundary timeout, panel position, multilingual UI.
// @description:es     Desplazamiento automático con carga dinámica. Detecta automáticamente el contenedor real de desplazamiento, permite elegirlo manualmente y recordarlo por sitio.
// @description:ja     動的読み込み対応の自動スクロール。実際のスクロールコンテナを自動検出し、手動選択やサイトごとの記憶にも対応。
// @author             strangezombies
// @match              *://*/*
// @noframes
// @run-at             document-end
// @grant              GM_setValue
// @grant              GM_getValue
// @license            MIT
// @downloadURL        https://update.greasyfork.org/scripts/533375/Auto%20Scroll%20with%20Dynamic%20Loading.user.js
// @updateURL          https://update.greasyfork.org/scripts/533375/Auto%20Scroll%20with%20Dynamic%20Loading.meta.js
// ==/UserScript==

(function () {
    'use strict';

    if (window.top !== window.self) return;

    /* ------------------------------------------------------------------ *
     * i18n
     * ------------------------------------------------------------------ */
    const LANG_NAMES = { 'zh-CN': '中文（简体）', en: 'English', es: 'Español', ja: '日本語' };
    const I18N = {
        en: {
            start: 'Start Scroll', stop: 'Stop Scroll', config: 'Config', hide: 'Hide', show: 'Show',
            pick: 'Pick Area', settings: 'Scroll Settings', step: 'Scroll Step (px)',
            interval: 'Scroll Interval (ms)', behavior: 'Scroll Behavior', position: 'Panel Position',
            maxScroll: 'Max Scroll Times (0 = unlimited)', timeout: 'Timeout at Boundary (s)',
            direction: 'Scroll Direction', language: 'Language',
            selector: 'Container selector (this site; empty = auto, "page" = window)',
            save: 'Save', close: 'Close',
            smooth: 'Smooth', auto: 'Auto', instant: 'Instant', linear: 'Linear',
            topRight: 'Top Right', topLeft: 'Top Left', bottomRight: 'Bottom Right', bottomLeft: 'Bottom Left',
            down: 'Down 👇🏻', up: 'Up 👆🏻',
            invalid: 'Invalid value: ', saved: 'Configuration saved!',
            target: 'Target', page: 'page', picking: 'Click the area you want to scroll (Esc to cancel)',
            picked: 'Scroll area selected', done: 'Finished: no new content', limit: 'Reached max scroll times',
            boundary: 'When reaching the end', bWait: 'Wait for new content, then stop', bStop: 'Pause immediately (1.5s grace)', reached: 'Reached the end, paused'
        },
        'zh-CN': {
            start: '开始滚动', stop: '停止滚动', config: '配置', hide: '隐藏', show: '显示',
            pick: '选取区域', settings: '滚动设置', step: '滚动步长 (像素)',
            interval: '滚动间隔 (毫秒)', behavior: '滚动行为', position: '面板位置',
            maxScroll: '最大滚动次数 (0为无限制)', timeout: '边界超时 (秒)',
            direction: '滚动方向', language: '语言',
            selector: '滚动容器选择器（仅当前站点；留空=自动，"page"=整页）',
            save: '保存', close: '关闭',
            smooth: '平滑', auto: '自动', instant: '立即', linear: '线性',
            topRight: '右上', topLeft: '左上', bottomRight: '右下', bottomLeft: '左下',
            down: '向下 👇🏻', up: '向上 👆🏻',
            invalid: '无效的值：', saved: '配置保存成功！',
            target: '目标', page: '整页', picking: '请点击要滚动的区域（Esc 取消）',
            picked: '已选定滚动区域', done: '已结束：没有新内容', limit: '已达到最大滚动次数',
            boundary: '到达底部/顶部时', bWait: '等待新内容，超时后停止', bStop: '自动暂停（宽限1.5秒）', reached: '已到底，自动暂停'
        },
        es: {
            start: 'Iniciar', stop: 'Detener', config: 'Config', hide: 'Ocultar', show: 'Mostrar',
            pick: 'Elegir área', settings: 'Configuración de Desplazamiento', step: 'Paso (px)',
            interval: 'Intervalo (ms)', behavior: 'Comportamiento', position: 'Posición del Panel',
            maxScroll: 'Máx. desplazamientos (0 = ilimitado)', timeout: 'Espera en el límite (s)',
            direction: 'Dirección', language: 'Idioma',
            selector: 'Selector del contenedor (este sitio; vacío = auto, "page" = ventana)',
            save: 'Guardar', close: 'Cerrar',
            smooth: 'Suave', auto: 'Automático', instant: 'Instantáneo', linear: 'Lineal',
            topRight: 'Arriba Derecha', topLeft: 'Arriba Izquierda', bottomRight: 'Abajo Derecha', bottomLeft: 'Abajo Izquierda',
            down: 'Abajo 👇🏻', up: 'Arriba 👆🏻',
            invalid: 'Valor inválido: ', saved: '¡Configuración guardada!',
            target: 'Objetivo', page: 'página', picking: 'Haz clic en el área a desplazar (Esc para cancelar)',
            picked: 'Área seleccionada', done: 'Terminado: sin contenido nuevo', limit: 'Se alcanzó el máximo de desplazamientos',
            boundary: 'Al llegar al final', bWait: 'Esperar contenido nuevo y detener', bStop: 'Pausar de inmediato (1,5 s de gracia)', reached: 'Final alcanzado, en pausa'
        },
        ja: {
            start: 'スクロール開始', stop: 'スクロール停止', config: '設定', hide: '非表示', show: '表示',
            pick: '領域を選択', settings: 'スクロール設定', step: 'ステップ（px）',
            interval: '間隔（ms）', behavior: '動作', position: 'パネル位置',
            maxScroll: '最大回数（0で無制限）', timeout: '境界タイムアウト（秒）',
            direction: '方向', language: '言語',
            selector: 'コンテナのセレクタ（このサイト。空=自動、"page"=ページ全体）',
            save: '保存', close: '閉じる',
            smooth: 'スムーズ', auto: '自動', instant: '即時', linear: 'リニア',
            topRight: '右上', topLeft: '左上', bottomRight: '右下', bottomLeft: '左下',
            down: '下 👇🏻', up: '上 👆🏻',
            invalid: '無効な値：', saved: '設定を保存しました！',
            target: '対象', page: 'ページ', picking: 'スクロールする領域をクリック（Escでキャンセル）',
            picked: '領域を選択しました', done: '終了：新しいコンテンツなし', limit: '最大回数に達しました',
            boundary: '端に到達したとき', bWait: '新しい内容を待って停止', bStop: 'すぐ一時停止（1.5秒の猶予）', reached: '端に到達、一時停止'
        }
    };

    const nav = navigator.language || 'en';
    const defaultLang = nav.startsWith('zh') ? 'zh-CN' : nav.startsWith('es') ? 'es' : nav.startsWith('ja') ? 'ja' : 'en';

    /* ------------------------------------------------------------------ *
     * Config
     * ------------------------------------------------------------------ */
    const D = {
        scrollStep: 100, scrollInterval: 50, scrollBehavior: 'smooth', panelPosition: 'top-right',
        maxScrollTimes: 0, timeoutSeconds: 10, scrollDirection: 'down', isPanelHidden: false,
        boundaryAction: 'wait',
        language: defaultLang
    };
    const config = {};
    Object.keys(D).forEach(k => { config[k] = GM_getValue(k, D[k]); });

    const SEL_KEY = 'sel:' + location.hostname;
    let siteSelector = GM_getValue(SEL_KEY, '');

    const t = k => (I18N[config.language] || I18N.en)[k] || I18N.en[k] || k;

    /* ------------------------------------------------------------------ *
     * Scroll target detection
     * ------------------------------------------------------------------ */
    const PAGE = { page: true };           // sentinel for window scrolling
    let target = null;                     // current scroll target (PAGE or Element)
    let forcedEl = null;                   // element chosen via "Pick Area" (session)
    const bad = new Set();                 // targets that did not work this run
    let host = null;                       // our shadow host (excluded from detection)

    const rootEl = () => document.scrollingElement || document.documentElement;

    function visibleArea(el) {
        const r = el.getBoundingClientRect();
        const w = Math.min(r.right, innerWidth) - Math.max(r.left, 0);
        const h = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
        return w > 0 && h > 0 ? w * h : 0;
    }

    function isScrollableY(el) {
        if (el === host || el === document.body || el === document.documentElement) return false;
        const oy = getComputedStyle(el).overflowY;
        if (!/(auto|scroll|overlay)/.test(oy)) return false;
        return el.scrollHeight - el.clientHeight > 20 && el.clientHeight > 100;
    }

    function collectScrollable(root, out) {
        let all;
        try { all = root.querySelectorAll('*'); } catch (e) { return; }
        for (const el of all) {
            if (isScrollableY(el)) out.push(el);
            if (el.shadowRoot) collectScrollable(el.shadowRoot, out);
        }
    }

    function pageScrollable() {
        const root = rootEl();
        if (root.scrollHeight - innerHeight <= 100) return false;
        const html = getComputedStyle(document.documentElement);
        const body = document.body ? getComputedStyle(document.body) : null;
        const eff = html.overflowY !== 'visible' ? html : (body || html);
        return !/(hidden|clip)/.test(eff.overflowY);
    }

    function autoDetect() {
        if (!bad.has(PAGE) && pageScrollable()) return PAGE;
        const list = [];
        collectScrollable(document, list);
        const vp = innerWidth * innerHeight;
        let best = null, bestScore = 0;
        for (const el of list) {
            if (bad.has(el)) continue;
            const a = visibleArea(el);
            if (a < vp * 0.25) continue;
            if (a > bestScore) { best = el; bestScore = a; }
        }
        return best || (bad.has(PAGE) ? null : PAGE);
    }

    function resolveTarget() {
        if (forcedEl === PAGE) return PAGE;
        if (forcedEl && forcedEl.isConnected) return forcedEl;
        if (siteSelector) {
            if (siteSelector === 'page') return PAGE;
            try {
                const el = document.querySelector(siteSelector);
                if (el) return el;
            } catch (e) { /* bad selector -> fall through to auto */ }
        }
        return autoDetect() || PAGE;
    }

    function targetValid(tg) {
        return tg === PAGE || (tg && tg.isConnected && tg.scrollHeight > tg.clientHeight);
    }

    function getTarget() {
        if (!targetValid(target)) {
            target = resolveTarget();
            updateStatus();
        }
        return target;
    }

    const isAuto = () => !forcedEl && !siteSelector;
    const getPos = tg => (tg === PAGE ? window.scrollY : tg.scrollTop);
    const getMax = tg => (tg === PAGE ? rootEl().scrollHeight - innerHeight : tg.scrollHeight - tg.clientHeight);

    function doScroll(tg, dy, behavior) {
        const opt = { top: dy, behavior: behavior === 'linear' ? 'instant' : behavior };
        try {
            (tg === PAGE ? window : tg).scrollBy(opt);
        } catch (e) {
            (tg === PAGE ? window : tg).scrollBy(0, dy);
        }
    }

    // Synthetic wheel event: doesn't scroll natively but wakes JS-driven
    // virtual lists / infinite loaders that listen for wheel.
    function fireWheel(tg, dy) {
        let x = innerWidth / 2, y = innerHeight / 2;
        if (tg !== PAGE) {
            const r = tg.getBoundingClientRect();
            x = Math.min(Math.max((r.left + r.right) / 2, 0), innerWidth - 1);
            y = Math.min(Math.max((r.top + r.bottom) / 2, 0), innerHeight - 1);
        }
        const el = document.elementFromPoint(x, y) || document.body;
        try {
            el.dispatchEvent(new WheelEvent('wheel', {
                deltaY: dy, deltaMode: 0, bubbles: true, cancelable: true,
                clientX: x, clientY: y, view: window
            }));
        } catch (e) { /* ignore */ }
    }

    function describe(tg) {
        if (tg === PAGE) return t('page');
        let s = tg.tagName.toLowerCase();
        if (tg.id) s += '#' + tg.id;
        else if (tg.classList.length) s += '.' + [...tg.classList].slice(0, 2).join('.');
        return s;
    }

    function cssPath(el) {
        const parts = [];
        while (el && el.nodeType === 1 && el !== document.documentElement && parts.length < 6) {
            if (el.id && /^[A-Za-z][\w-]*$/.test(el.id) && document.querySelectorAll('#' + el.id).length === 1) {
                parts.unshift('#' + el.id);
                break;
            }
            let s = el.tagName.toLowerCase();
            const cls = [...el.classList].filter(c => /^[A-Za-z_-][\w-]*$/.test(c) && !/\d{3,}/.test(c)).slice(0, 2);
            if (cls.length) s += '.' + cls.join('.');
            const p = el.parentElement;
            if (p) {
                const sib = [...p.children].filter(c => c.tagName === el.tagName);
                if (sib.length > 1) s += ':nth-of-type(' + (sib.indexOf(el) + 1) + ')';
            }
            parts.unshift(s);
            el = el.parentElement;
        }
        return parts.join(' > ');
    }

    /* ------------------------------------------------------------------ *
     * Scrolling engine
     * ------------------------------------------------------------------ */
    let running = false;
    let timer = null;
    let lastTs = 0, tickAcc = 0, carry = 0;
    let scrollCount = 0;
    let pausedUntil = 0;
    let lastMax = 0, lastPos = -1;
    let boundarySince = null, lastJiggle = 0, altTried = false;
    let stuckSince = null, stuckStage = 0;

    function resetState() {
        scrollCount = 0; tickAcc = 0; carry = 0;
        boundarySince = null; altTried = false; lastJiggle = 0;
        stuckSince = null; stuckStage = 0; lastPos = -1;
        bad.clear();
        target = null;
    }

    function startScroll() {
        if (running) return;
        resetState();
        const tg = getTarget();
        lastMax = getMax(tg);
        running = true;
        lastTs = performance.now();
        timer = setInterval(tick, 16);
        setBtn();
    }

    function stopScroll(msgKey) {
        running = false;
        clearInterval(timer);
        timer = null;
        setBtn();
        if (msgKey) toast(t(msgKey));
    }

    function tick() {
        if (!running) return;
        const now = performance.now();
        const dt = Math.min(now - lastTs, 1000);
        lastTs = now;
        if (now < pausedUntil) return;

        let tg = getTarget();
        const dirSign = config.scrollDirection === 'down' ? 1 : -1;
        const beh = config.scrollBehavior;

        // ---- perform scrolling ----
        let steps = 0;
        if (beh === 'linear') {
            carry += config.scrollStep * dt / config.scrollInterval;
            const px = Math.trunc(carry);
            carry -= px;
            if (px > 0) doScroll(tg, dirSign * px, 'instant');
            tickAcc += dt;
            steps = Math.floor(tickAcc / config.scrollInterval);
            tickAcc -= steps * config.scrollInterval;
        } else {
            tickAcc += dt;
            if (tickAcc >= config.scrollInterval) {
                tickAcc = 0;
                steps = 1;
                doScroll(tg, dirSign * config.scrollStep, beh);
            }
        }
        if (!steps) return;
        scrollCount += steps;

        if (config.maxScrollTimes > 0 && scrollCount >= config.maxScrollTimes) {
            stopScroll('limit');
            return;
        }

        // ---- boundary / stuck handling (runs once per interval) ----
        const pos = getPos(tg), max = getMax(tg);
        const atEnd = dirSign > 0 ? pos >= max - 2 : pos <= 1;
        const moved = pos !== lastPos;
        lastPos = pos;

        if (atEnd) {
            stuckSince = null; stuckStage = 0;
            if (max !== lastMax) {
                boundarySince = null;           // new content appeared
                altTried = false;
            } else {
                if (boundarySince === null) boundarySince = now;
                const waited = now - boundarySince;
                const stopMode = config.boundaryAction === 'stop';

                // 1) wake lazy loaders: tiny back-step + wheel event, once a second
                if (!stopMode && now - lastJiggle > 1000) {
                    lastJiggle = now;
                    doScroll(tg, -dirSign * Math.min(300, config.scrollStep * 3), 'instant');
                    fireWheel(tg, dirSign * 120);
                }
                // 2) auto mode: maybe we picked a wrong container; try another big one
                if (isAuto() && !altTried && waited >= (stopMode ? 0 : 2000)) {
                    altTried = true;
                    bad.add(tg);
                    const alt = autoDetect();
                    if (alt && alt !== tg && getMax(alt) - getPos(alt) > 50) {
                        target = alt;
                        updateStatus();
                        boundarySince = null;
                        lastMax = getMax(alt);
                        return;
                    }
                    bad.delete(tg);
                }
                // 3) give up
                if (waited >= (stopMode ? 1500 : config.timeoutSeconds * 1000)) {
                    stopScroll(stopMode ? 'reached' : 'done');
                    return;
                }
            }
        } else {
            boundarySince = null;
            altTried = false;
            if (moved) {
                stuckSince = null; stuckStage = 0;
            } else {
                // not at the end, yet nothing moves -> wrong target?
                if (stuckSince === null) stuckSince = now;
                const s = now - stuckSince;
                if (stuckStage === 0 && s > 1200) {
                    stuckStage = 1;
                    fireWheel(tg, dirSign * config.scrollStep);
                } else if (stuckStage === 1 && s > 2500) {
                    stuckStage = 2;
                    if (isAuto()) {
                        bad.add(tg);
                        target = resolveTarget();
                        updateStatus();
                    }
                    stuckSince = now;
                    stuckStage = 0;
                }
            }
        }
        lastMax = max;
    }

    // Pause while the user scrolls manually (only trusted input events)
    function userPause(e) {
        if (!e.isTrusted || !running) return;
        if (e.type === 'keydown' && !/^(Arrow(Up|Down)|Page(Up|Down)|Home|End| )$/.test(e.key)) return;
        pausedUntil = performance.now() + 1500;
    }
    ['wheel', 'touchmove', 'keydown'].forEach(ev =>
        window.addEventListener(ev, userPause, { capture: true, passive: true }));

    /* ------------------------------------------------------------------ *
     * UI (Shadow DOM)
     * ------------------------------------------------------------------ */
    let shadow = null, ui = {};

    const CSS = `
        :host { all: initial; }
        * { box-sizing: border-box; font-family: Arial, "Microsoft YaHei", sans-serif; }
        .wrap { position: fixed; z-index: 2147483646; }
        [data-pos="top-right"]    .wrap { top: 20px; right: 20px; }
        [data-pos="top-left"]     .wrap { top: 20px; left: 20px; }
        [data-pos="bottom-right"] .wrap { bottom: 20px; right: 20px; }
        [data-pos="bottom-left"]  .wrap { bottom: 20px; left: 20px; }
        .panel { background: #fff; border: 1px solid #ccc; padding: 8px; border-radius: 6px;
                 box-shadow: 0 2px 8px rgba(0,0,0,.25); color: #333; max-width: 260px; }
        .panel.hidden, .showbtn.hidden { display: none; }
        button { margin: 3px; padding: 5px 10px; cursor: pointer; background: #007bff; color: #fff;
                 border: none; border-radius: 3px; font-size: 14px; }
        button:hover { background: #0056b3; }
        button.toggle { background: #28a745; }
        button.toggle.stop { background: #dc3545; }
        button.close { background: #6c757d; }
        .status { font-size: 12px; color: #666; margin: 2px 4px 0; word-break: break-all; }
        .toast { position: fixed; left: 50%; top: 24px; transform: translateX(-50%); background: rgba(0,0,0,.8);
                 color: #fff; padding: 8px 14px; border-radius: 4px; font-size: 14px; z-index: 2147483647;
                 opacity: 0; transition: opacity .25s; pointer-events: none; }
        .toast.on { opacity: 1; }
        .cfg { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: #fff;
               border: 1px solid #ccc; padding: 18px; z-index: 2147483647; border-radius: 6px; width: 340px;
               max-height: 90vh; overflow: auto; box-shadow: 0 4px 14px rgba(0,0,0,.35); color: #333; display: none; }
        .cfg h3 { margin: 0 0 8px; font-size: 16px; }
        .cfg label { display: block; margin: 9px 0; font-size: 13px; }
        .cfg input, .cfg select { width: 100%; margin-top: 3px; padding: 4px; border: 1px solid #ccc;
                                  border-radius: 3px; color: #333; background: #f9f9f9; font-size: 13px; }
        .hl { position: fixed; pointer-events: none; z-index: 2147483645; border: 2px solid #ff5722;
              background: rgba(255,87,34,.15); display: none; }
    `;

    function el(tag, props, html) {
        const e = document.createElement(tag);
        if (props) Object.assign(e, props);
        if (html != null) e.innerHTML = html;
        return e;
    }

    function buildUI() {
        host = el('div', { id: 'scroll-control-container' });
        shadow = host.attachShadow({ mode: 'open' });
        (document.body || document.documentElement).appendChild(host);

        shadow.appendChild(el('style', { textContent: CSS }));
        const root = el('div', { id: 'root' });
        shadow.appendChild(root);

        root.innerHTML = `
            <div class="wrap">
                <div class="panel" id="panel">
                    <button class="toggle" id="toggleBtn"></button>
                    <button id="pickBtn"></button>
                    <button id="cfgBtn"></button>
                    <button id="hideBtn"></button>
                    <div class="status" id="status"></div>
                </div>
                <button class="showbtn hidden" id="showBtn"></button>
            </div>
            <div class="cfg" id="cfg"></div>
            <div class="toast" id="toast"></div>
            <div class="hl" id="hl"></div>`;

        ui = {
            root,
            panel: shadow.getElementById('panel'),
            toggle: shadow.getElementById('toggleBtn'),
            pick: shadow.getElementById('pickBtn'),
            cfgBtn: shadow.getElementById('cfgBtn'),
            hide: shadow.getElementById('hideBtn'),
            show: shadow.getElementById('showBtn'),
            status: shadow.getElementById('status'),
            cfg: shadow.getElementById('cfg'),
            toast: shadow.getElementById('toast'),
            hl: shadow.getElementById('hl')
        };

        ui.toggle.addEventListener('click', () => (running ? stopScroll() : startScroll()));
        ui.pick.addEventListener('click', startPick);
        ui.cfgBtn.addEventListener('click', () => { buildConfig(); ui.cfg.style.display = 'block'; });
        ui.hide.addEventListener('click', () => setHidden(true));
        ui.show.addEventListener('click', () => setHidden(false));

        applyTexts();
        applyHidden();
        root.setAttribute('data-pos', config.panelPosition);
    }

    function applyTexts() {
        ui.pick.textContent = t('pick');
        ui.cfgBtn.textContent = t('config');
        ui.hide.textContent = t('hide');
        ui.show.textContent = t('show');
        setBtn();
        updateStatus();
    }

    function setBtn() {
        if (!ui.toggle) return;
        ui.toggle.textContent = running ? t('stop') : t('start');
        ui.toggle.classList.toggle('stop', running);
    }

    function updateStatus() {
        if (!ui.status) return;
        ui.status.textContent = target ? t('target') + ': ' + describe(target) : '';
    }

    function setHidden(h) {
        config.isPanelHidden = h;
        GM_setValue('isPanelHidden', h);
        applyHidden();
    }

    function applyHidden() {
        ui.panel.classList.toggle('hidden', config.isPanelHidden);
        ui.show.classList.toggle('hidden', !config.isPanelHidden);
    }

    let toastTimer = null;
    function toast(msg) {
        if (!ui.toast) return;
        ui.toast.textContent = msg;
        ui.toast.classList.add('on');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => ui.toast.classList.remove('on'), 2500);
    }

    function opt(value, label, cur) {
        return `<option value="${value}"${cur === value ? ' selected' : ''}>${label}</option>`;
    }

    function buildConfig() {
        const c = config;
        ui.cfg.innerHTML = `
            <h3>${t('settings')}</h3>
            <label>${t('step')}<input type="number" id="f_step" min="1" value="${c.scrollStep}"></label>
            <label>${t('interval')}<input type="number" id="f_interval" min="10" value="${c.scrollInterval}"></label>
            <label>${t('behavior')}<select id="f_behavior">
                ${opt('smooth', t('smooth'), c.scrollBehavior)}${opt('auto', t('auto'), c.scrollBehavior)}
                ${opt('instant', t('instant'), c.scrollBehavior)}${opt('linear', t('linear'), c.scrollBehavior)}
            </select></label>
            <label>${t('position')}<select id="f_position">
                ${opt('top-right', t('topRight'), c.panelPosition)}${opt('top-left', t('topLeft'), c.panelPosition)}
                ${opt('bottom-right', t('bottomRight'), c.panelPosition)}${opt('bottom-left', t('bottomLeft'), c.panelPosition)}
            </select></label>
            <label>${t('maxScroll')}<input type="number" id="f_max" min="0" value="${c.maxScrollTimes}"></label>
            <label>${t('timeout')}<input type="number" id="f_timeout" min="1" value="${c.timeoutSeconds}"></label>
            <label>${t('boundary')}<select id="f_bact">
                ${opt('wait', t('bWait'), c.boundaryAction)}${opt('stop', t('bStop'), c.boundaryAction)}
            </select></label>
            <label>${t('direction')}<select id="f_dir">
                ${opt('down', t('down'), c.scrollDirection)}${opt('up', t('up'), c.scrollDirection)}
            </select></label>
            <label>${t('selector')}<input type="text" id="f_sel" value=""></label>
            <label>${t('language')}<select id="f_lang">
                ${Object.keys(LANG_NAMES).map(k => opt(k, LANG_NAMES[k], c.language)).join('')}
            </select></label>
            <button id="f_save">${t('save')}</button>
            <button id="f_close" class="close">${t('close')}</button>`;
        shadow.getElementById('f_sel').value = siteSelector;
        shadow.getElementById('f_save').addEventListener('click', saveConfig);
        shadow.getElementById('f_close').addEventListener('click', () => { ui.cfg.style.display = 'none'; });
    }

    function saveConfig() {
        const g = id => shadow.getElementById(id).value;
        const step = parseInt(g('f_step'), 10);
        const interval = parseInt(g('f_interval'), 10);
        const max = parseInt(g('f_max'), 10);
        const timeout = parseInt(g('f_timeout'), 10);
        const bad_ = name => toast(t('invalid') + name);

        if (isNaN(step) || step < 1) return bad_(t('step'));
        if (isNaN(interval) || interval < 10) return bad_(t('interval'));
        if (isNaN(max) || max < 0) return bad_(t('maxScroll'));
        if (isNaN(timeout) || timeout < 1) return bad_(t('timeout'));

        const sel = g('f_sel').trim();
        if (sel && sel !== 'page') {
            try { document.querySelector(sel); } catch (e) { return bad_(t('selector')); }
        }

        Object.assign(config, {
            scrollStep: step, scrollInterval: interval, scrollBehavior: g('f_behavior'),
            panelPosition: g('f_position'), maxScrollTimes: max, timeoutSeconds: timeout,
            scrollDirection: g('f_dir'), language: g('f_lang'),
            boundaryAction: g('f_bact')
        });
        ['scrollStep', 'scrollInterval', 'scrollBehavior', 'panelPosition', 'maxScrollTimes',
         'timeoutSeconds', 'scrollDirection', 'language', 'boundaryAction'].forEach(k => GM_setValue(k, config[k]));

        if (sel !== siteSelector) {
            siteSelector = sel;
            GM_setValue(SEL_KEY, sel);
            forcedEl = null;
            target = null;
            bad.clear();
        }

        ui.root.setAttribute('data-pos', config.panelPosition);
        applyTexts();
        ui.cfg.style.display = 'none';
        toast(t('saved'));
    }

    /* ------------------------------------------------------------------ *
     * Pick scroll area
     * ------------------------------------------------------------------ */
    let picking = false;

    function closestScrollable(node) {
        let e = node;
        while (e) {
            if (e.nodeType === 1 && isScrollableY(e)) return e;
            e = e.parentElement || (e.getRootNode && e.getRootNode().host) || null;
        }
        return PAGE;
    }

    function pointTarget(x, y) {
        let e = document.elementFromPoint(x, y);
        if (!e || e === host) return null;
        while (e && e.shadowRoot) {            // dive into open shadow roots
            const inner = e.shadowRoot.elementFromPoint(x, y);
            if (!inner || inner === e) break;
            e = inner;
        }
        return closestScrollable(e);
    }

    function onPickMove(ev) {
        const tg = pointTarget(ev.clientX, ev.clientY);
        if (!tg) return;
        const r = tg === PAGE ? { left: 0, top: 0, width: innerWidth, height: innerHeight } : tg.getBoundingClientRect();
        Object.assign(ui.hl.style, {
            display: 'block', left: r.left + 'px', top: r.top + 'px',
            width: r.width + 'px', height: r.height + 'px'
        });
    }

    function onPickClick(ev) {
        if (ev.composedPath().includes(host)) return;
        ev.preventDefault();
        ev.stopPropagation();
        const tg = pointTarget(ev.clientX, ev.clientY);
        endPick();
        if (!tg) return;
        forcedEl = tg;
        target = tg;
        bad.clear();
        if (tg === PAGE) {
            siteSelector = 'page';
        } else {
            const p = cssPath(tg);
            let ok = false;
            try { ok = p && document.querySelector(p) === tg; } catch (e) { /* ignore */ }
            siteSelector = ok ? p : '';
        }
        GM_setValue(SEL_KEY, siteSelector);
        updateStatus();
        toast(t('picked') + ': ' + describe(tg));
    }

    function onPickKey(ev) {
        if (ev.key === 'Escape') { ev.preventDefault(); endPick(); }
    }

    function startPick() {
        if (picking) return;
        picking = true;
        toast(t('picking'));
        document.addEventListener('mousemove', onPickMove, true);
        document.addEventListener('click', onPickClick, true);
        document.addEventListener('keydown', onPickKey, true);
    }

    function endPick() {
        picking = false;
        ui.hl.style.display = 'none';
        document.removeEventListener('mousemove', onPickMove, true);
        document.removeEventListener('click', onPickClick, true);
        document.removeEventListener('keydown', onPickKey, true);
    }

    /* ------------------------------------------------------------------ *
     * Init (SPA friendly: re-attach if the host gets removed)
     * ------------------------------------------------------------------ */
    function init() {
        if (!document.body) { setTimeout(init, 100); return; }
        buildUI();
        setInterval(() => {
            if (host && !host.isConnected) (document.body || document.documentElement).appendChild(host);
        }, 2000);
    }
    init();
})();
