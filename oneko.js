// Title-roaming cat.
// A small oneko sprite that perches on section titles and pads along them
// while you scroll. It hops to the next visible title as that title becomes
// the one you are reading.
(function () {
    'use strict';

    const CAT = 32;              // displayed size, also the sprite cell size
    const SPRITE_COLS = 8;
    const SPRITE_ROWS = 4;
    const PERCH_DROP = 3;        // nudge the cat down so its feet touch the type
    const TARGET_SELECTOR = [
        '.name',
        '.feature-card h2',
        '.main-panel .kicker',
        '.subpage .kicker',
        '.band-kicker',
        '.card-title',
        '.card-block-title'
    ].join(', ');

    const script = document.currentScript;
    const spriteSrc = (script && script.getAttribute('data-cat')) || 'oneko.gif';
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Classic oneko sprite map: [column, row] offsets into the 8x4 sheet.
    const SPRITES = {
        idle: [[-3, -3]],
        alert: [[-7, -3]],
        tired: [[-3, -2]],
        sleeping: [[-2, 0], [-2, -1]],
        scratch: [[-5, 0], [-6, 0], [-7, 0]],
        E: [[-3, 0], [-3, -1]],
        W: [[-4, -2], [-4, -3]]
    };

    const cat = document.createElement('div');
    cat.className = 'title-cat';
    cat.setAttribute('aria-hidden', 'true');
    cat.style.width = CAT + 'px';
    cat.style.height = CAT + 'px';
    cat.style.backgroundImage = 'url("' + spriteSrc + '")';
    cat.style.backgroundSize = (CAT * SPRITE_COLS) + 'px ' + (CAT * SPRITE_ROWS) + 'px';
    document.body.appendChild(cat);

    let titles = [];
    const collectTitles = () => {
        titles = Array.from(document.querySelectorAll(TARGET_SELECTOR));
    };
    collectTitles();

    let active = null;          // currently perched title
    let activeRect = null;
    let catX = 0;
    let catY = 0;
    let patrol = 0.45;          // 0..1 position along the title
    let dir = 1;
    let pauseUntil = 0;
    let lastSprite = '';
    let hop = null;
    let lastTime = 0;

    const rand = (a, b) => a + Math.random() * (b - a);
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const lerp = (a, b, t) => a + (b - a) * t;

    function setSprite(name, now) {
        const frames = SPRITES[name] || SPRITES.idle;
        const index = frames.length > 1 ? Math.floor(now / 140) % frames.length : 0;
        const frame = frames[index];
        const key = frame[0] + ',' + frame[1];
        if (key === lastSprite) return;
        lastSprite = key;
        cat.style.backgroundPosition = (frame[0] * CAT) + 'px ' + (frame[1] * CAT) + 'px';
    }

    // Pick the visible title nearest the reading line, preferring ones we have
    // already scrolled past so the cat sits on the section being read.
    function pickTitle() {
        const line = window.innerHeight * 0.34;
        let above = null;
        let aboveTop = -Infinity;
        let closest = null;
        let closestDist = Infinity;
        let first = null;
        let firstFit = null;
        let aboveFit = null;
        let aboveFitTop = -Infinity;

        for (const title of titles) {
            const rect = title.getBoundingClientRect();
            if (rect.width < 8 || rect.height < 6) continue;
            if (rect.bottom < 4 || rect.top > window.innerHeight - 4) continue;

            const fits = rect.top - CAT + PERCH_DROP >= 2;
            if (!first) first = { title, rect };
            if (fits && !firstFit) firstFit = { title, rect };

            if (rect.top <= line) {
                if (!above || rect.top > aboveTop) {
                    aboveTop = rect.top;
                    above = { title, rect };
                }
                if (fits && rect.top > aboveFitTop) {
                    aboveFitTop = rect.top;
                    aboveFit = { title, rect };
                }
            }

            const dist = Math.abs(rect.top - line);
            if (dist < closestDist) {
                closestDist = dist;
                closest = { title, rect };
            }
        }

        return aboveFit || above || closest || firstFit || first;
    }

    function perch(rect, now, bob) {
        const usable = rect.width - CAT;
        const x = usable > 0
            ? rect.left + patrol * usable
            : rect.left + rect.width / 2 - CAT / 2;
        const y = rect.top - CAT + PERCH_DROP - bob;
        return { x, y };
    }

    function tick(now) {
        const dt = Math.min(0.05, (now - (lastTime || now)) / 1000);
        lastTime = now;

        const picked = pickTitle();
        if (!picked) {
            cat.style.opacity = '0';
            active = null;
            requestAnimationFrame(tick);
            return;
        }

        if (picked.title !== active) {
            const from = active ? { x: catX, y: catY } : null;
            active = picked.title;
            activeRect = picked.rect;

            if (!from) {
                patrol = 0.3 + Math.random() * 0.4;
                const start = perch(activeRect, now, 0);
                catX = start.x;
                catY = start.y;
            } else {
                const usable = Math.max(1, picked.rect.width - CAT);
                const landing = clamp((from.x - picked.rect.left) / usable, 0.04, 0.96);
                patrol = landing;
                hop = {
                    start: now,
                    duration: reduceMotion ? 0 : 340,
                    fromX: from.x,
                    fromY: from.y,
                    landing
                };
            }
        } else {
            activeRect = picked.rect;
        }

        const rect = activeRect;
        const usable = Math.max(0, rect.width - CAT);

        if (hop) {
            const progress = hop.duration === 0 ? 1 : clamp((now - hop.start) / hop.duration, 0, 1);
            const eased = progress * progress * (3 - 2 * progress);
            const targetX = usable > 0 ? rect.left + hop.landing * usable : rect.left + rect.width / 2 - CAT / 2;
            const targetY = rect.top - CAT + PERCH_DROP;
            catX = lerp(hop.fromX, targetX, eased);
            catY = lerp(hop.fromY, targetY, eased) - Math.sin(Math.PI * progress) * 26;
            setSprite(reduceMotion ? 'idle' : 'alert', now);

            if (progress >= 1) {
                hop = null;
                dir = Math.random() < 0.5 ? -1 : 1;
                pauseUntil = now + 320;
            }
        } else if (reduceMotion) {
            const spot = perch(rect, now, 0);
            catX = spot.x;
            catY = spot.y;
            setSprite('idle', now);
        } else if (now < pauseUntil) {
            const spot = perch(rect, now, 0);
            catX = spot.x;
            catY = spot.y;
            setSprite(Math.floor(now / 2600) % 3 === 0 ? 'sleeping' : 'idle', now);
        } else {
            if (usable > 0) {
                patrol += (dir * 34 * dt) / usable;
                if (patrol >= 1) {
                    patrol = 1;
                    dir = -1;
                    pauseUntil = now + rand(1100, 2400);
                } else if (patrol <= 0) {
                    patrol = 0;
                    dir = 1;
                    pauseUntil = now + rand(1100, 2400);
                }
            }
            const bob = Math.abs(Math.sin(now * 0.014)) * 1.4;
            const spot = perch(rect, now, bob);
            catX = spot.x;
            catY = spot.y;
            setSprite(dir > 0 ? 'E' : 'W', now);
        }

        catX = clamp(catX, 2, Math.max(2, window.innerWidth - CAT - 2));
        catY = clamp(catY, 2, Math.max(2, window.innerHeight - CAT - 2));
        cat.style.opacity = '1';
        cat.style.transform = 'translate3d(' + catX.toFixed(1) + 'px,' + catY.toFixed(1) + 'px,0)';
        requestAnimationFrame(tick);
    }

    // Re-read the title list after layout settles (fonts, images, resize).
    if ('ResizeObserver' in window) {
        let resizeTimer;
        new ResizeObserver(() => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(collectTitles, 150);
        }).observe(document.body);
    }
    window.addEventListener('load', collectTitles);

    requestAnimationFrame(tick);
})();
