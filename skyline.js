// Rebuild the pixel-art station on resize or a change of weather.
(() => {
    const canvas = document.querySelector('.skyline');
    const cat = document.querySelector('.cat');
    const screen = canvas.getContext('2d');
    if (!screen) return;

    const panel = document.querySelector('.scene-controls');
    const choices = panel.querySelectorAll('[data-scene]');
    const scenes = {
        sunset: {
            sky: ['#111737','#252e6b','#50499f','#9b62a4','#ef8097','#ffae78','#ffe19d'],
            clouds: [['#514882','#78588f','#ac709c'], ['#905992','#c26d93','#ff9f94'], ['#ce7490','#f48a87','#ffc18f']],
            mountain: ['#ae6689','#976192','#665387','#ffbaaa','#c797b3','#bc7798','#805c90','#655080'],
            blossoms: ['#2b1d41','#452343','#743257','#a74669','#e36c87','#ffabc1'],
            light: '#ffab6a87',
            description: 'A commuter train passes under cherry blossoms at sunset, with a cat on the platform.'
        },
        rain: {
            sky: ['#101629','#17253f','#263f58','#335675','#588598','#77999f','#a4b2ac'],
            clouds: [['#253a55','#314867','#425e77'], ['#314d68','#3b617b','#62869a'], ['#597e90','#6d93a1','#92afaf']],
            mountain: ['#527788','#48697f','#32516b','#93b4bd','#6f93a5','#597e8e','#48677e','#2f4d66'],
            blossoms: ['#111c34','#16273f','#23334e','#4e4769','#855475','#bb7793'],
            light: '#c6fbff4a',
            description: 'Rain falls on the station as a train arrives. The cat shelters under a yellow umbrella.'
        },
        night: {
            sky: ['#060a20','#0b123a','#182367','#293789','#325f9e','#4687af','#79c0c4'],
            clouds: [['#132055','#233575','#374799'], ['#213178','#354f9c','#537cbd'], ['#344e96','#4867aa','#7b99cd']],
            mountain: ['#345683','#263d78','#172656','#a8c5f8','#728ad1','#395598','#293d76','#1a2755'],
            blossoms: ['#15112a','#20163d','#3f285b','#634179','#966297','#d791c9'],
            light: '#65edff66',
            description: 'A moonlit train and a cat on the platform under a sky full of stars and passing meteors.'
        }
    };
    let scene = 'sunset';

    const studio = document.querySelector('#studio');
    let trip;
    let updateStudio;
    let time = 0;
    let paint;
    // Cache each train as a strip. The windows and passengers travel with the carriages.
    function buildTrain(cars, stripe) {
        const train = document.createElement('canvas');
        const length = 127;
        train.width = cars * length + 29;
        train.height = 48;
        const c = train.getContext('2d');
        const ink = '#14152b', steel = '#45445e', body = '#e2bca7';
        const r = (x, y, w, h, color) => {
            c.fillStyle = color;
            c.fillRect(x,y,w,h);
        };
        for (let i = 0; i < cars; i++) {
            c.save();
            c.translate(26 + i*length, 0);
            r(-3,14,4,26,ink);
            // Roof equipment, running gear and pick-up arm
            r(4,10,116,32,ink);
            r(0,12,124,27,steel);
            r(1,11,122,2,'#b58b93');
            r(2,10,118,1,'#ffdab5');
            for (const x of [14,76]) {
                r(x,6,30,4,steel);
                r(x+2,6,26,1,'#a88494');
                for(let k=0;k<6;k++) r(x+3+k*4,8,2,1,ink);
            }
            if (i%2 === 0) {
                for(let k=0; k<11; ++k) {
                    const dy = Math.round(k*.45);
                    r(49+k, 1+dy, 2, 1, ink);
                    r(49+k, 10-dy, 2, 1, ink);
                }
                r(45,0,13,1,ink);
            }
            for (const x of [11,97]) {
                r(x,40,16,4,ink);
                r(x+1,43,4,2,ink);
                r(x+11,43,4,2,ink);
                r(x+1,42,13,1,steel);
            }
            r(35,41,48,3,'#2d263e');
            r(0,14,124,25,body);
            r(0,14,124,1,'#fff0be');
            r(0,16,124,2,stripe);
            r(0,30,124,6,stripe);
            r(0,36,124,1,'#fdd398');
            r(0,38,124,2,'#775867');
            // Paired sliding doors
            for (const x of [8,56,104]) {
                r(x,17,13,22,'#66506a');
                r(x+1,18,11,20,'#c9a9a4');
                r(x+1,30,11,6,stripe);
                r(x+6,18,1,21,'#635570');
                for (const offset of [1,7]) {
                    r(x+offset,19,5,10,steel);
                    r(x+offset+1,20,3,8,'#ffb968');
                    r(x+offset+1,20,3,2,'#fff0ae');
                }
            }
            for (const [j,x] of [23,39,71,87].entries()) {
                r(x,19,15,10,'#50364f');
                r(x+1,20,13,8,'#ffc17a');
                r(x+1,20,13,2,'#fff4bb');
                r(x+1,27,13,1,'#f58758');
                r(x+8,20,1,8,'#ac6460');
                r(x+3,20,1,3,'#cea070');
                if ((j + i)%3 !== 0) {
                    const seat = x + 2 + (i*7 + j*5)%8;
                    r(seat,23,3,3,'#57354a');
                    r(seat-1,26,5,2,'#412c47');
                }
                r(x+1,30,13,1,'#ffb070');
            }
            r(2,19,4,9,steel);
            r(3,20,2,7,'#ffa66e');
            r(119,19,4,9,steel);
            r(120,20,2,7,'#ffcb88');
            c.restore();
        }

        // Cab, destination display and headlights.
        r(4,12,24,29,ink);
        r(2,15,26,23,ink);
        r(5,11,23,1,'#ffdfba');
        r(3,13,2,1,'#ffdfba');
        r(3,15,23,23,'#9c6b78');
        r(4,14,22,23,'#ffd9a4');
        r(5,15,20,14,ink);
        r(9,15,12,4,'#622838');
        for (const x of [10,11,13,15,16,18,19]) r(x,16,1,2,'#ffcf72');
        r(6,20,18,8,'#373653');
        r(6,20,18,2,'#826181');
        r(14,19,2,10,ink);
        r(4,30,22,6,stripe);
        r(8,38,14,5,steel);
        r(12,39,6,4,ink);
        for(const x of [6,21]) {
            r(x-1,31,5,4,ink);
            const light = c.createRadialGradient(x+1,33,1,x+1,33,7);
            light.addColorStop(0,'#ffb450cf');
            light.addColorStop(1,'#ffb45000');
            r(x-6,26,14,14,light);
            r(x,32,3,2,'#ffffcd');
        }
        return train;
    }


    function render() {
        const {width, height} = canvas.getBoundingClientRect();
        if (!width || !height) return;
        const small = width <= 680;
        const h = canvas.height = 200;
        const w = canvas.width = Math.round(width * h / height);
        const back = document.createElement('canvas');
        back.width = w;
        back.height = h;
        let ctx = back.getContext('2d');
        const unit = height / h;
        const perch = Math.round(cat.offsetLeft / unit);
        const roof = h - Math.round(parseFloat(getComputedStyle(cat).bottom) / unit);
        const horizon = 124;
        const peak = small ? perch - 77 : Math.max(perch - 109, Math.round(w*.565));
        let seed = 754;
        function random() {
            seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
            return seed / 4294967296;
        }
        const int = max => Math.floor(random() * max);
        const rect = (x, y, dx, dy, color) => {
            ctx.fillStyle = color;
            ctx.fillRect(Math.round(x), Math.round(y), Math.round(dx), Math.round(dy));
        };
        function line(x1, y1, x2, y2, color, thickness = 1) {
            const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1));
            for (let i = 0; i <= n; ++i) {
                const t = i / n;
                rect(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, thickness, thickness, color);
            }
        }
        function glow(x, y, r, tint) {
            const g = ctx.createRadialGradient(x, y, 0, x, y, r);
            g.addColorStop(0, tint);
            g.addColorStop(1, 'transparent');
            rect(x - r, y - r, r * 2, r * 2, g);
        }

        const palette = scenes[scene];
        const night = scene === 'night';
        const rain = scene === 'rain';
        const sky = ctx.createLinearGradient(0, 0, 0, horizon);
        palette.sky.forEach((color, i) => sky.addColorStop(i / 6, color));
        rect(0, 0, w, h, sky);
        glow(peak - 16, 135, 90, palette.light);

        // Isolate the sky's random sequence so changing the weather keeps the same buildings.
        const stars = [];
        if (!rain) {
            if (night) {
                // A faint band of stardust above the mountain.
                for (let i=0; i<1300; i++) {
                    const x = perch - int(230);
                    const y = 4 + (perch-x)*.41 + (random()+random()+random()-1.5)*20;
                    if (y > 84) continue;
                    rect(x,y,1,1,random()>.5 ? '#abdcff32' : '#f8aaff26');
                }
            }
            for (let i = 0; i < w * (night ? 1.2 : .46); ++i) {
                const x = int(w), y = int(89);
                ctx.globalAlpha = (.25 + random() * .75) * (1 - y / 130);
                rect(x, y, 1, 1, '#fff4d8');
                if (night && i%13===0 && y < 69) stars.push({x, y, phase:i});
            }
            ctx.globalAlpha = 1;
            for (const [dx, y] of [[-135,26],[-100,66],[-24,20],[28,46],[63,17],[-180,51],[120,35]]) {
                const x = perch + dx;
                glow(x, y, 5, '#ffc5a54d');
                rect(x-1,y,3,1,'#ffe5c1');
                rect(x,y-2,1,5,'#ffe5c1');
            }
            const mx = perch - (small ? 57 : 66), my = small ? 64 : 34;
            const radius = night ? (small ? 13 : 16) : 10.6;
            glow(mx,my,52,night ? '#9ce9ff55' : '#ffc79533');
            glow(mx,my,22,night ? '#cdfaff88' : '#ffdd9344');
            for (let y=-16; y<=16; y++) {
                for (let x=-16; x<=16; x++) {
                    if (x*x + y*y > radius**2) continue;
                    if (night) {
                        const crater = (x+6)**2+(y-4)**2<13 || (x-6)**2+(y+7)**2<8 || (x-1)**2+(y-8)**2<4;
                        rect(mx+x,my+y,1,1,crater ? '#c9def6' : y>7 ? '#deeeff' : '#fffdea');
                    } else if ((x-4)**2+(y+4)**2 > 88) {
                        rect(mx+x,my+y,1,1,y>7 ? '#ffcc94' : '#ffedb9');
                    }
                }
            }
            if (!night) {
                for (let i=0; i<53; ++i) {
                    ctx.globalAlpha = (1-i/53)**2;
                    rect(perch-147+i,54-i*.44,1,1,'#ffe2c0');
                }
                ctx.globalAlpha = 1;
            }
        }
        seed = 7193;
        // Sunlit edges under banks of cloud. Use several overlapping lobes per bank.
        function cloud(x, y, size, depth, colors) {
            const lobes = [];
            for (let i = 0; i < 14; ++i) {
                const dx = random() * size;
                lobes.push([dx, (2 + random() * 9) * depth * Math.sin(dx / size * Math.PI)]);
            }
            let noise = 0;
            for (let i = 0; i < size; ++i) {
                let high = 0;
                for (const [dx, r] of lobes) {
                    high = Math.max(high, r*r - ((i - dx) * .57)**2);
                }
                noise = .7 * noise + (random() - .5) * 1.6;
                const top = Math.max(1, Math.round(Math.sqrt(high) + noise));
                const bottom = Math.round(1.1 * Math.sin(i / 8) + noise*.3);
                rect(x+i, y-top, 1, top + bottom, colors[0]);
                rect(x+i, y-Math.floor(top*.34), 1, Math.floor(top*.34) + bottom, colors[1]);
                rect(x+i, y+bottom, 1, 1, colors[2]);
            }
            for (let i = 0; i < 12; ++i) {
                rect(x - 8 + int(size), y + 1 + int(5), 2 + int(12), 1, colors[1 + int(2)]);
            }
        }
        const [purple, rose, pink] = palette.clouds;
        if (rain) {
            cloud(perch-196,41,150,2.8,purple);
            cloud(perch-74,56,92,2.4,purple);
            cloud(peak-40,70,114,1.5,rose);
        }
        cloud(perch+4, 69, 98, 1.65, purple);
        cloud(peak-117, 78, 77, .85, purple);
        cloud(peak-27, 76, 43, .38, rose);
        cloud(perch-3, 95, 89, 1.3, rose);
        cloud(peak-106, 101, 88, 1.15, rose);
        cloud(peak+18, 98, 56, .5, pink);
        cloud(peak-95, 105, 77, .41, pink);
        cloud(perch+40, 119, 80, 1.1, pink);
        for (let i=0; i<36; ++i) rect(int(w), 85+int(50), 3+int(20), 1, scene === 'sunset' ? '#ffbaa144' : '#96bded2c');

        const [distant,sunward,dark,snowLight,snowShade,ridgeLight,ridgeShade,near] = palette.mountain;
        // Keep the terrain and building layout independent of the cloud count.
        seed = 754;
        // Distant slopes and the snow-capped summit.
        for (let x = 0; x < w; ++x) {
            const ridge = 121 + Math.sin(x / 21)*6 + Math.cos(x / 7)*1.8 + int(2);
            rect(x, ridge, 1, 160-ridge, distant);
        }
        let rough = 0;
        for (let dx = -91; dx <= 91; dx++) {
            const d = Math.abs(dx);
            rough = rough*.75 + (random()-.5)*.95;
            const y = Math.round(89 + Math.max(0,d-6)*.79 - d*d*.0034 + rough);
            const x = peak + dx;
            rect(x, y, 1, 163-y, dx < 0 ? sunward : dark);
            const fold = Math.sin(dx*.63) * 3 + Math.sin(dx*1.5)*2;
            const snow = (dx < 0 ? 101 : 98) + fold + int(4);
            if (snow > y) rect(x, y, 1, snow-y, dx < 2 ? snowLight : snowShade);
            if (fold > 1) {
                line(x, Math.max(y,snow), x + Math.sign(dx) * 8, Math.max(y,snow)+7,
                    dx < 0 ? ridgeLight : ridgeShade);
            }
        }
        for (let x = 0; x < w; ++x) {
            const ridge = 129 + Math.sin(x / 30)*5 + Math.cos(x / 9)*2 + int(2);
            rect(x, ridge, 1, h-ridge, near);
        }

        // Layered rooftops, lit windows, water tanks and aerials.
        function city(base, size, wall, shade, light) {
            for (let x = -3; x < w;) {
                const wide = 4 + int(size);
                const y = base - int(size*1.45);
                rect(x,y,wide,h-y,wall);
                rect(x,y,Math.ceil(wide*.26),h-y,shade);
                if (random() < .4) rect(x+2,y-2,Math.floor(wide*.48),2,wall);
                if (random() < .18) {
                    rect(x+3,y-7,1,7,wall);
                    rect(x+2,y-5,4,1,wall);
                    rect(x+3,y-7,1,1,'#ff938a');
                }
                for (let yy = y+2; yy < Math.min(h,base+12); yy+=4) {
                    for (let xx=x+2; xx<x+wide-1; xx+=3) {
                        const chance = random();
                        if (chance < .36) rect(xx,yy,1+int(2),1+int(2),chance < .13 ? light : '#ef9e9b55');
                    }
                }
                x += wide + int(2);
            }
        }
        if (rain) {
            const fog = ctx.createLinearGradient(0,85,0,140);
            fog.addColorStop(0,'#75abb500');
            fog.addColorStop(1,'#75abb5af');
            rect(0,85,w,56,fog);
        }
        city(142, 9, rain || night ? '#273257' : '#594675',rain || night ? '#38486a' : '#76527e','#ffc491');
        city(158, 17, '#37315b','#493860','#ffae7d');
        city(181, 25, '#1b1c37','#2c2649','#ffd08e');

        if (rain || night) {
            const haze = ctx.createLinearGradient(0,110,0,148);
            haze.addColorStop(0,'transparent');
            haze.addColorStop(1,night ? '#0c1a5044' : '#204f674d');
            rect(0,110,w,h-110,haze);
            for (let x = 4; x<w; x+=13) {
                const y = 142 + int(26);
                glow(x,y,6,'#ff915766');
                rect(x,y,2,1,'#ffd58f');
            }
        }
        // A utility pole and hanging cables frame the right edge.
        const pole = Math.min(w - 9, perch + (small ? 42 : 52));
        const top = small ? 92 : 64;
        const ink = '#16162e';
        const end = perch - 58;
        rect(end, 127, 2, 42, ink);
        rect(end - 4, 129, 10, 1, ink);
        rect(end - 4, 136, 10, 1, ink);
        for (const [dy, sag, start] of [[3,4,129],[9,4,130],[23,4,136]]) {
            for (let x = end; x < w; ++x) {
                const t = (pole-x)/(pole-end);
                const y = t >= 0 ? top + dy + t*(start-top-dy) + sag*4*t*(1-t) : top + dy + t*70;
                rect(x, y, 1, 1, '#26203eba');
            }
        }
        rect(pole,top-5,3,h,ink);
        rect(pole,top-5,1,h,'#423050');
        for (const dy of [3,9,23]) {
            rect(pole-9,top+dy,21,2,ink);
            for (const dx of [-8,-5,7,10]) rect(pole+dx, top+dy-2, 1, 3, ink);
        }
        line(pole-8,top+5,pole,top+13,ink);
        line(pole+11,top+5,pole+2,top+14,ink);
        rect(pole-5,top+15,5,11,ink);
        rect(pole-5,top+16,1,9,'#754562');
        rect(pole+3,top+27,4,12,ink);

        // The track bed and the overhead line meet the train at fixed heights.
        const track = 185;
        const mast = perch - (small ? 74 : 101);
        for (let x = mast % 116; x < w; x+=116) {
            rect(x,130,2,track-130,ink);
            rect(x,131,1,track-132,'#714760');
            rect(x-6,134,17,1,ink);
            line(x,139,x+7,134,ink);
            rect(x+6,132,1,8,ink);
            for (let j=0;j<116;j++) {
                rect(x+6+j,133 + 4*Math.sin(j*Math.PI/116),1,1,'#3e2a47');
            }
        }
        rect(0,140,w,1,'#32213e');
        rect(0,track,w,15,'#101124');
        rect(0,track,w,1,'#c08179');
        rect(0,track+3,w,2,'#55405a');
        for (let x=0;x<w;x+=6) rect(x,track+1,3,2,'#684053');
        for (let x=0;x<w;x+=24) {
            rect(x,track+6,23,3,'#25203b');
            rect(x,track+10,1,5,'#322741');
        }
        // Cache a separate foreground so trains slip behind the cat and platform.
        const foreground = document.createElement('canvas');
        foreground.width = w;
        foreground.height = h;
        ctx = foreground.getContext('2d');
        rect(pole,top+42,3,h,ink);
        const edge = perch - (small ? 35 : 42);
        rect(edge,roof,w-edge,h-roof,'#101125');
        rect(edge-2,roof,w-edge+2,2,'#ee977c');
        rect(edge-2,roof+2,w-edge+2,4,'#493049');
        rect(edge-2,roof+6,w-edge+2,2,'#0b0e20');
        for (let x = edge; x < w; x+=16) {
            rect(x,roof,1,6,'#261d36');
            rect(x+1,roof+3,11,1,'#673d53');
            rect(x+int(8),roof+9,5,1,'#2c203b');
        }
        for (const x of [edge+4,edge+9,perch+36,pole+7,pole+19]) {
            for (let i=0; i<16; ++i) {
                const dx=int(15)-7;
                const y=roof-2-int(9);
                line(x,roof,x+dx,y,ink);
                rect(x+dx,y,2,2,ink);
            }
        }

        // Brick seams along the platform.
        for (let y=roof+10; y<h; y+=6) {
            for (let x=edge-(y%12<6 ? 8 : 0); x<w; x+=16) {
                const left = Math.max(x,edge);
                rect(left,y,x+15-left,5,random()>.5 ? '#211c32' : '#1b192e');
                rect(left,y,x+15-left,1,'#38263b');
            }
        }
        // Cherry branches against the light.
        const bark = '#241934';
        const branchY = small ? 60 : 0;
        const reach = small ? w-perch+13 : Math.min(w-perch+32,138);
        line(w,branchY+49,w-reach*.44,branchY+17,bark,5);
        line(w-reach*.44,branchY+17,w-reach*.82,branchY+10,bark,3);
        line(w-8,branchY+46,w-reach*.45,branchY+39,bark,2);
        for (let i=0; i<55; i++) {
            const x = w - int(reach);
            const y = branchY + (x-w+reach)*.26 + int(24)-13;
            const radius = 4 + int(10);
            line(x,y,x+12,y-6,bark);
            for(let j=0; j<85; j++) {
                const a = random()*Math.PI*2, d = random()*radius;
                const dx = Math.cos(a)*d*1.3, dy = Math.sin(a)*d*.8;
                const shades = palette.blossoms;
                const brightness = Math.floor(1+dy*.36 + random()*2);
                rect(x+dx,y+dy,1+int(4),1+int(3),shades[Math.min(5,Math.max(0,brightness))]);
            }
        }

        // The umbrella follows the cat's CSS size, including on compact headers.
        const catWidth = cat.offsetWidth/unit;
        const canopy = roof - Math.round(cat.offsetHeight/unit) - 3;
        const radius = Math.round(catWidth*.61);
        if (rain) {
            rect(perch+7,canopy-5,2,roof-canopy+5,'#30223c');
            rect(perch+8,canopy-5,1,roof-canopy+5,'#ce8260');
            for (let i=-radius; i<=radius; ++i) {
                const fraction = Math.abs(i/radius);
                const height = Math.round(radius*.39*Math.sqrt(1-fraction*fraction));
                const scallop = Math.round(2*Math.abs(Math.sin(i/radius*3*Math.PI)));
                const x = perch+i;
                rect(x,canopy-height-1,1,height+3-scallop,'#452443');
                rect(x,canopy-height,1,height+1-scallop,fraction<.4 ? '#ffda64' : i<0 ? '#ffb641' : '#f18b3b');
                rect(x,canopy-height,1,1,'#fff2b0');
            }
            rect(perch-1,canopy-Math.round(radius*.39)-3,3,3,'#49314c');
            glow(perch,canopy+2,28,'#ffac4933');
        }
        const drops = rain ? Array.from({length: Math.round(w*.55)}, () => ({
            x: int(w), y: int(h), speed: 74+int(84), size: 2+int(5)
        })) : [];

        function weather(seconds, screen) {
            if (night) {
                for (const star of stars) {
                    screen.globalAlpha = .5+.5*Math.sin(seconds*2+star.phase);
                    screen.fillStyle = '#c3ffff';
                    screen.fillRect(star.x,star.y,1,1);
                }
                const progress = (seconds+.75)%8 / 1.8;
                if (progress < 1) {
                    const x = peak - progress*89 + (small ? 5 : 21);
                    const y = (small ? 49 : 13) + progress*50;
                    for (let i=0; i<54; i++) {
                        screen.globalAlpha = Math.sin(progress*Math.PI)*(1-i/54)**2;
                        screen.fillStyle = i<5 ? '#ffffff' : '#8be9ff';
                        screen.fillRect(Math.round(x+i),Math.round(y-i*.56),1,i<3 ? 2 : 1);
                    }
                }
                screen.globalAlpha = 1;
            } else if (rain) {
                for (const drop of drops) {
                    const y = Math.floor((drop.y+seconds*drop.speed)%h);
                    const x = Math.floor((w+drop.x-y*.18)%w);
                    if (Math.abs(x-perch)<=radius && y>canopy-6 && y<roof) continue;
                    screen.fillStyle = drop.size>4 ? '#c0eaff54' : '#a7dfff39';
                    screen.fillRect(x,y,1,drop.size);
                    if (drop.size>4) screen.fillRect(x-1,y+drop.size,1,2);
                }
                // Reflections on the wet tracks move with the train.
                screen.save();
                screen.globalAlpha = .36;
                for (let row=0; row<10; row++) {
                    const dx = Math.round(Math.sin(2*row+seconds*4)*2);
                    screen.drawImage(screen.canvas,0,track-11-row,edge,1,dx,track+row+3,edge,1);
                }
                screen.restore();
            }
        }

        // It rests for a moment, pulls out, then the next service coasts in.
        const stop = Math.round(w * (small ? .045 : .405));
        const cars = Math.max(3, Math.ceil((w-stop)/127));
        const trains = [buildTrain(cars, night ? '#4357ad' : rain ? '#17888d' : '#bd394a'), buildTrain(cars, rain ? '#b44152' : '#18818b')];
        const ride = trains[0].width + stop + 36;
        const duration = ride / 82 + 2;
        const wait = 5;
        const petals = Array.from({length: 20}, () => ({
            x: w-random()*reach*1.3, y: random()*210, speed: 5+random()*8, phase: random()*6
        }));

        const catHeight = Math.round(cat.offsetHeight/unit);
        trip = {
            wait, duration, catHeight, catWidth: Math.round(catWidth),
            catX: Math.round((cat.getBoundingClientRect().left - canvas.getBoundingClientRect().left)/unit),
            catY: roof-catHeight
        };

        paint = (seconds, target = screen, layers = null) => {
            const cycle = wait + duration;
            const elapsed = Math.max(0, seconds % cycle - wait);
            // Two seconds of acceleration/deceleration with a constant cruising speed.
            const remaining = duration - elapsed;
            const distance = elapsed < 2 ? elapsed**2/4 :
                remaining < 2 ? duration - 2 - remaining**2/4 : elapsed - 1;
            const front = Math.round(stop - distance*82);
            const service = Math.floor(seconds/cycle) % trains.length;
            if (!layers || layers.backdrop) target.drawImage(back,0,0);
            else target.clearRect(0,0,w,h);
            if (!layers || layers.train) {
                target.drawImage(trains[service],front,track-45);
                target.drawImage(trains[1-service],front+ride,track-45);
            }
            if (!layers || layers.weather) weather(seconds, target);
            if (!layers || layers.platform) target.drawImage(foreground,0,0);
            if (rain || (layers && !layers.weather)) return;
            for (const p of petals) {
                const y = (p.y + seconds*p.speed) % 210;
                const phase = p.phase + seconds*1.4;
                const x = p.x-y*.65 + Math.sin(phase)*5;
                target.fillStyle = Math.sin(phase)>0 ? '#ffb0cb' : '#ed7399';
                target.fillRect(Math.floor(x),Math.floor(y),Math.cos(phase)>.3 ? 1 : 2,1);
            }
        };
        paint(time);
        updateStudio?.();
    }

    const control = document.querySelector('.motion');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let playing = !reduced.matches;
    let visible = false;
    let frame, last;

    function tick(now) {
        if (now - last >= 1000/60 - 1) {
            time += Math.min(now - last, 100) / 1000;
            paint(time);
            last = now;
        }
        frame = requestAnimationFrame(tick);
    }

    function sync() {
        cancelAnimationFrame(frame);
        control.setAttribute('aria-label', playing ? 'Pause scene' : 'Play scene');
        control.title = control.getAttribute('aria-label');
        control.classList.toggle('paused', !playing);
        const running = playing && !studio?.open;
        cat.dispatchEvent(new CustomEvent('sceneplay', { detail: running }));
        if (paint && visible && running && !document.hidden) {
            last = performance.now();
            frame = requestAnimationFrame(tick);
        }
    }

    function choose(name) {
        scene = name;
        canvas.setAttribute('aria-label', scenes[name].description);
        for (const button of choices) {
            button.setAttribute('aria-pressed', String(button.dataset.scene === scene));
        }
        render();
    }

    try {
        const saved = localStorage.getItem('vk-scene');
        if (Object.hasOwn(scenes, saved)) scene = saved;
    } catch { /* Storage may be disabled. */ }
    // The inspector shares the renderer and cached artwork with the live scene.
    // Its own canvas and clock mean experimenting never changes the homepage.
    if (studio && studio.showModal) {
        const open = document.querySelector('.inspect');
        const preview = studio.querySelector('canvas');
        const slider = studio.querySelector('#journey');
        const layers = [...studio.querySelectorAll('input[type=checkbox]')];
        const notes = {
            backdrop: 'The skyline is drawn once at 200 pixels tall. A fixed random seed keeps the buildings in place as the weather changes.',
            train: 'Each train is a strip of pixels. Its passengers and windows move together, so the browser can draw the whole train in one pass.',
            weather: {
                rain: 'The reflections come from the train itself. Thin strips of pixels above the rails are copied in reverse order and shifted sideways to ripple.',
                night: 'Each star has its own brightness cycle. A meteor crosses the sky every eight seconds and fades at both ends of its journey.',
                sunset: 'Each blossom drifts down and left at its own speed. A sine wave adds a little sideways movement as it falls.'
            },
            platform: 'The platform and cherry branches sit in front of the tracks. Drawing this layer after the train hides the carriages as they pass behind the wall.',
            cat: 'The cat has its own 52 × 44 pixel canvas. That lets it blink, move its tail and react to pets independently of the train.'
        };
        const note = studio.querySelector('.studio-note');
        const clock = studio.querySelector('output');

        updateStudio = () => {
            if (!studio.open) return;
            if (preview.width !== canvas.width || preview.height !== canvas.height) {
                preview.width = canvas.width;
                preview.height = canvas.height;
            }
            const enabled = Object.fromEntries(layers.map(input => [input.name, input.checked]));
            studio.querySelector('.save-frame').disabled = !Object.values(enabled).some(Boolean);
            const progress = slider.valueAsNumber / Number(slider.max);
            const seconds = progress * trip.duration;
            const status = seconds < 2 ? 'Departing' : seconds === trip.duration ? 'Arrived' :
                seconds > trip.duration - 2 ? 'Slowing down' : 'Cruising';
            clock.textContent = status + ' · ' + seconds.toFixed(1) + ' s';
            slider.setAttribute('aria-valuetext', clock.textContent);
            const target = preview.getContext('2d');
            target.imageSmoothingEnabled = false;
            paint(trip.wait + seconds, target, enabled);
            if (enabled.cat) {
                target.drawImage(cat.querySelector('canvas'), trip.catX, trip.catY, trip.catWidth, trip.catHeight);
            }
        };

        function reset() {
            slider.value = '0';
            layers.forEach(layer => { layer.checked = true; });
            note.textContent = 'Drag the timeline to move the train. Toggle a layer to see how it works. Turn off Landscape to save a PNG with a transparent background.';
            updateStudio();
        }
        open.hidden = false;
        open.addEventListener('click', () => {
            studio.showModal();
            sync();
            reset();
        });
        studio.addEventListener('close', sync);
        studio.addEventListener('click', event => {
            if (event.target !== studio) return;
            const bounds = studio.getBoundingClientRect();
            if (event.clientX < bounds.left || event.clientX > bounds.right ||
                event.clientY < bounds.top || event.clientY > bounds.bottom) studio.close();
        });
        studio.querySelector('.reset-frame').addEventListener('click', reset);
        studio.addEventListener('input', event => {
            const field = event.target;
            if (field === slider) {
                note.textContent = 'The train accelerates for two seconds, cruises at 82 canvas pixels per second, then takes two seconds to brake. A wider screen means a longer trip.';
            } else {
                note.textContent = field.name === 'weather' ? notes.weather[scene] : notes[field.name];
            }
            updateStudio();
        });
        studio.querySelector('.save-frame').addEventListener('click', () => {
            const image = document.createElement('canvas');
            image.width = preview.width * 4;
            image.height = preview.height * 4;
            const ctx = image.getContext('2d');
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(preview, 0, 0, image.width, image.height);
            const link = document.createElement('a');
            link.download = 'station-' + scene + '.png';
            link.href = image.toDataURL('image/png');
            link.click();
        });
    }

    choose(scene);
    panel.hidden = false;
    for (const button of choices) {
        button.addEventListener('click', () => {
            choose(button.dataset.scene);
            try { localStorage.setItem('vk-scene', scene); } catch {}
        });
    }
    control.addEventListener('click', () => { playing = !playing; sync(); });
    reduced.addEventListener('change', () => { playing = !reduced.matches; sync(); });
    document.addEventListener('visibilitychange', sync);
    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
    }).observe(canvas);
    new ResizeObserver(render).observe(canvas);
    sync();
})();
