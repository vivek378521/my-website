// A rooftop tabby. One canvas pixel is one sprite pixel.
(() => {
    const cat = document.querySelector('.cat');
    const canvas = cat.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    cat.hidden = false;

    const ink = '#24182e', ginger = '#ffab62', gold = '#ffd58a', stripe = '#d46642';
    const cream = '#fff0cd', shadow = '#efa97b', shade = '#9e4740';
    let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const response = cat.querySelector('.cat-response');
    let visible = true;
    let look = 0;
    let pets = 0;
    let happy = false;
    let timer, reset;

    function box(x, y, w, h, color) {
        ctx.fillStyle = color;
        ctx.fillRect(x, y, w, h);
    }

    function tail(t) {
        const points = [];
        for (let i = 0; i < 32; ++i) {
            const angle = i / 31 * Math.PI;
            const x = 31 + 14*Math.sin(angle*.7) + Math.sin(t)*i/17;
            const y = 40 - 17*(1-Math.cos(angle))*.5 + Math.cos(t)*i/17;
            points.push([Math.round(x), Math.round(y)]);
        }
        for (const [x,y] of points) {
            box(x-2,y-3,5,7,ink);
            box(x-3,y-2,7,5,ink);
        }
        points.forEach(([x,y], i) => {
            const color = i > 26 ? cream : (Math.floor(i/6)%2 ? stripe : ginger);
            box(x-2,y-1,5,3,color);
            box(x-1,y-2,3,5,color);
        });
    }

    function body() {
        box(9,23,21,20,ink);
        box(8,29,24,14,ink);
        box(7,35,26,8,ink);
        box(6,39,26,4,ink);
        box(7,42,24,2,ink);
        box(10,25,19,16,ginger);
        box(9,30,22,11,ginger);
        box(8,36,24,5,ginger);
        box(26,29,5,3,stripe);
        box(27,32,4,1,stripe);
        box(26,36,6,3,stripe);
        box(30,39,2,3,shade);
        box(11,26,13,7,cream);
        box(13,33,9,6,cream);
        box(15,27,9,3,shadow);
        box(19,30,3,2,shadow);
        box(11,28,14,2,shade);
        box(14,29,9,2,'#ed5353');
        box(16,30,4,4,ink);
        box(16,30,3,3,'#ffbd39');
        box(16,30,2,1,'#fff88f');
        box(17,36,1,7,ink);
        box(10,36,1,5,shade);
        box(24,36,1,6,shade);
        for (const x of [7,11,18,25]) {
            const w = x === 7 ? 3 : 6;
            box(x,40,w,3,cream);
            box(x,42,w,1,shadow);
            box(x+1,39,w-2,1,cream);
        }
        box(10,42,1,1,ink);
        box(24,42,1,1,ink);
    }

    function head(blink) {
        // Ears, cheeks and muzzle
        for (const x of [5,23]) {
            box(x,4,6,13,ink);
            box(x+1,3,3,1,ink);
        }
        box(10,6,2,6,ink);
        box(12,8,2,5,ink);
        box(21,6,2,6,ink);
        box(19,8,2,5,ink);
        box(6,5,3,10,gold);
        box(9,7,2,7,ginger);
        box(11,9,2,5,ginger);
        box(25,5,3,10,ginger);
        box(23,7,2,7,ginger);
        box(21,9,2,5,ginger);
        box(7,8,1,5,'#ed7770');
        box(8,10,2,3,'#ed7770');
        box(26,8,1,5,'#ed7770');
        box(24,10,2,3,'#ed7770');
        box(10,9,14,19,ink);
        box(5,13,24,12,ink);
        box(4,15,26,9,ink);
        box(3,18,28,5,ink);
        box(7,24,20,3,ink);
        box(8,13,18,13,ginger);
        box(11,10,12,14,ginger);
        box(5,16,24,7,ginger);
        box(6,14,22,10,ginger);
        box(4,18,26,4,ginger);
        box(11,10,10,1,gold);
        box(6,13,5,2,gold);
        box(5,15,2,4,gold);
        box(13,11,2,3,stripe);
        box(17,11,2,4,stripe);
        box(21,11,2,3,stripe);
        box(26,16,3,2,stripe);
        box(27,20,3,2,stripe);
        box(4,18,3,2,stripe);
        box(12,20,8,7,cream);
        box(8,22,17,4,cream);
        box(6,22,21,2,cream);
        box(14,17,3,4,cream);
        box(15,15,1,2,cream);
        box(20,26,4,1,shadow);
        for (const x of [9,20]) {
            if (blink || happy) {
                box(x-1,19,5,1,ink);
                if (happy) box(x,18,3,1,ink);
            } else {
                box(x+look-1,17,4,3,ink);
                box(x+look,16,2,5,ink);
                box(x+look,17,1,1,'#fff8df');
            }
            box(x === 9 ? 7 : 22,21,3,1,'#f58277');
        }
        box(14,21,3,1,shade);
        box(15,22,1,1,ink);
        box(13,23,2,1,ink);
        box(16,23,2,1,ink);
        if (happy) box(15,24,2,1,'#ed7770');
        box(1,20,5,1,ink);
        box(0,23,5,1,ink);
        box(27,20,6,1,ink);
        box(28,23,6,1,ink);
    }

    function draw() {
        const t = paused ? 0 : performance.now() / 1000;
        ctx.clearRect(0,0,52,44);
        tail(t * (happy ? 6 : 1.8));
        body();
        ctx.save();
        ctx.translate(0, happy ? -1 : Math.round(Math.sin(t*2.4)*.55));
        head(t % 4.7 > 4.5);
        ctx.restore();
        if (!happy) {
            ctx.save();
            ctx.translate(35, 3 + Math.round(Math.sin(t*2)));
            ['0110110','1111111','1111111','0111110','0011100','0001000'].forEach((row,y) => {
                [...row].forEach((pixel,x) => {
                    if (pixel === '1') box(x,y,1,1,y > 3 ? '#ed597e' : '#ff7591');
                });
            });
            box(1,1,1,1,'#ffe1d0');
            ctx.restore();
        }
    }

    function play() {
        clearInterval(timer);
        draw();
        if (visible && !document.hidden && !paused) timer = setInterval(draw, 100);
    }
    cat.addEventListener('click', () => {
        const sounds = ['Purr...', 'Mrrp!', 'Meow!', 'Mew!', 'Purrrrr!'];
        response.textContent = sounds[pets++ % sounds.length] + ' ♥';
        happy = true;
        draw();
        clearTimeout(reset);
        reset = setTimeout(() => {
            response.textContent = '';
            happy = false;
            draw();
        }, 1650);
    });
    cat.addEventListener('pointermove', event => {
        if (paused) return;
        const bounds = cat.getBoundingClientRect();
        look = Math.sign(event.clientX - bounds.left - bounds.width * .33);
    });
    cat.addEventListener('pointerleave', () => { look = 0; });
    cat.addEventListener('sceneplay', event => {
        paused = !event.detail;
        play();
    });
    document.addEventListener('visibilitychange', play);
    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        play();
    }).observe(cat);
    play();
})();
