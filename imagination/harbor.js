import { abs, cos, sin, round, random, tau } from './pixels.js';

const ink = '#0b1029', cyan = '#70fff3';
export const padX = 81, padY = 153;

function sky({ctx,wash,glow,box,line,star,oval}) {
    const rand = random(418);
    wash(0,134,'#090e33','#212467','#385290','#438eba','#84e4db','#ffc798');
    glow('#b656bd66',-54,39,110);
    for (let i=0; i<1600; i++) {
        const x = rand()*480-240, y = 35-x*.32+(rand()+rand()+rand()-1.5)*43;
        if (y<102) box(i%3 ? '#b2baff24' : '#97f3ff45',x,y,1,1);
    }
    for (let i=0; i<430; i++) {
        const x = rand()*480-240, y = rand()*104;
        if (i%28) box(i%2 ? '#fffde88a' : '#90e1ff8c',x,y,1,1);
        else star('#e9fbff',x,y,1);
    }

    // Paint the far arc before the planet and the near arc over its surface.
    ctx.save();
    ctx.translate(-34,43);
    glow('#f584ef7c',0,0,53);
    function rings(near) {
        for (const r of [33,35,36,37,38,41,44]) {
            for (let x=-r; x<=r; x++) {
                const y = -x*.32+(near ? 1 : -1)*Math.sqrt(r*r-x*x)*.25;
                box(r===38 ? '#ffe2c8' : r<38 ? '#fda3c7' : '#ffc9ec8c',x,y,1,1);
            }
        }
    }
    rings(false);
    const planet = ['#ffedc2','#ffc8bc','#ffadbb','#f087b6','#bb68aa','#9457a7','#704da0','#594596'];
    for (let y=-21; y<=21; y++) {
        const w = round(Math.sqrt(21.2**2-y*y));
        for (let x=-w; x<=w; x++) {
            const band = y+x*.08+1.8*sin(x*.12+y*.09);
            const shade = (y+21)*.143+(x+8)*.043+sin(band*1.3)*.55;
            const i = Math.min(7,Math.max(0,round(shade)));
            box(x===-w || y===-21 ? '#fff1ce' : planet[i],x,y,1,1);
        }
    }
    rings(true);
    oval('#ffdeb9',39,-20,4,4);
    oval('#c282bd',40,-19,3,3);
    ctx.restore();

    // Clouds catching the last light above the coast.
    for (const [cx,y,w] of [[-192,63,81],[-71,88,84],[207,62,74],[182,80,104],[5,99,96]]) {
        for (let i=0; i<55; i++) {
            const u = rand()*2-1, h = (1-u*u)*rand()*15;
            const x = cx+u*w;
            const color = h>6 ? '#505095' : '#6869aa';
            oval(color,x,y-h*.5,round(3+rand()*18),1+round(h*.65));
        }
        for (let i=0; i<24; i++) {
            box('#efa7c28a',cx+(rand()*2-1)*w,y+i%4,3+rand()*21,1);
        }
    }
}

function waterfront({box,line,wash,poly}) {
    const rand = random(732);
    wash(131,101,'#4068a5','#194576','#11244a','#131334');
    for (let i=0; i<1100; i++) {
        const y = rand()*95;
        box(i%4 ? '#060e383c' : '#86d8f238',rand()*480-240,132+y,rand()*(y*.25+4)+1,1);
    }
    for (let row=0; row<3; row++) {
        for (let x=-240; x<240;) {
            const w = 4+round(rand()*(6+row*5));
            const h = 6+round(rand()*(30-row*8)+10*abs(x/240));
            const y = 130-h+row*2;
            const wall = ['#596aaa','#33437d','#182452'][row];
            box(wall,x,y,w,h+1);
            box('#080d362e',x,y,w*.4,h);
            box(wall,x+w/4,y-rand()*5,w/2,6);
            if (rand()<.25) line(wall,x+2,y,x+2,y-11);
            for (let v=y+2; v<129+row*2; v+=3) {
                for (let u=1; u<w-1; u+=3) {
                    if (rand()<.44) box(rand()<.45?'#ffce99bb':'#88f5ffad',x+u,v,2,1);
                }
            }
            x += w+round(rand()*2);
        }
    }
    for (const [x,y,w] of [[-166,68,21],[-63,85,12],[9,70,15],[169,57,18],[201,78,23],[226,44,18]]) {
        box('#1f3360',x,y,w,135-y);
        box('#101d47',x,y,w*.45,135-y);
        box('#2b4270',x+3,y-6,w-6,6);
        line('#233463',x+5,y-21,x+5,y);
        box('#ff8293',x+4,y-21,3,2);
        box(cyan,x+3,y-3,w-6,1);
        for (let j=y+3; j<133; j+=4) {
            if (rand()>.3) box('#4fb6db',x+2,j,3,1);
            box(rand()>.25?'#88fffe99':'#ffd289',x+w*.55,j,w*.4,1);
        }
    }
    poly(ink,-240,127,-191,139,-122,154,-240,183);
    poly(ink,240,128,179,138,154,146,240,159);
    for (let x=-240; x<240; x+=3) {
        if (rand()<.8) box(rand()<.35?'#ffb773':'#8cffff',x,133,2,1);
    }
}

// The landing deck is seen slightly from above, with the legs disappearing into the bay.
function platform({ctx,box,oval,line,poly}) {
    ctx.save();
    ctx.translate(padX,padY);
    for (const side of [-1,1]) {
        const x = side*47;
        box(ink,x-7,9,14,50);
        box('#20305a',x-5,16,4,42);
        poly(ink,x,42,x,29,-x,13,-x,20);
        line('#426598',x-4,31,-x,16);
        box('#23385d',x-10,44,20,7);
        // Masts and guidance strips
        const u = side*68;
        box(ink,u-3,-20,6,25);
        box('#385987',u-2,-19,2,20);
        box(cyan,u-1,-14,2,8);
        box('#fc8158',u-3,-20,6,3);
    }
    oval(ink,0,12,77,12);
    box(ink,-77,0,155,13);
    oval('#263362',0,9,77,11);
    oval('#0c1336',0,6,77,11);
    oval('#6ce3f9',0,1,77,12);
    oval('#3b6092',0,0,77,12);
    oval('#132349',0,0,72,10);
    oval('#4f9eb3',0,0,54,8);
    oval('#203d60',0,0,51,7);
    oval('#8edce5',0,0,34,5);
    oval('#193251',0,0,31,4);
    for (let i=-7; i<=7; i++) {
        const y = round(12*Math.sqrt(1-(i/7.5)**2));
        box('#ffb447',i*10-2,y-1,5,2);
        box('#0a1128',i*10-3,y+4,7,4);
        box('#4198c2',i*10-2,y+5,4,1);
    }
    ctx.restore();
}

export function harbor(p) {
    const {ctx,glow,box,star,layer} = p;
    const background = layer(q => { sky(q); waterfront(q); });
    const deck = layer(platform);
    return function draw(t,lit) {
        background();
        const rand = random(14);
        for (let i=0; i<24; i++) {
            ctx.globalAlpha = .5+.5*sin(t*2+i);
            star('#fffbea',rand()*460-230,rand()*82,1);
        }
        ctx.globalAlpha = 1;
        for (let i=0; i<210; i++) {
            const x = round(rand()*13)*26-173, y = rand()*rand()*55;
            box(i%3?'#75ffff83':'#ffc477a8',x+sin(t*2+i)*4+rand()*7,135+y,rand()*7+1,1);
        }
        deck();
        for (const side of [-1,1]) {
            const x = padX+side*68;
            const beacon = lit ? '#77ffbf' : '#ff5948';
            glow(beacon+'c7',x,padY-20,10+3*sin(t*5));
            box(lit ? '#a3ffcf' : '#ffe1b7',x-2,padY-20,4,2);
            for (let i=0; i<5; i++) {
                const on = lit || Math.floor(t*6)%5===i;
                box(on ? '#d1ffff' : '#3a89bd',padX+side*(60-i*6)-2,padY,4,1);
            }
        }
    };
}
