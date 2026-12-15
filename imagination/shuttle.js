import { brush, clamp, random, round, sin } from './pixels.js';
import { padX, padY } from './harbor.js';

const ink = '#121639', orange = '#fe673e', gold = '#ffa354', ivory = '#fff4d8';

// Coordinates are relative to the soles of the landing feet.
function hull({ctx,poly,box,line,oval}) {
    for (const side of [-1,1]) {
        ctx.save();
        ctx.scale(side,1);
        // Swept wings and a pair of outboard nacelles.
        poly(ink,8,-60,34,-26,35,-10,13,-17);
        poly('#7586b3',11,-52,32,-26,32,-14,11,-22);
        poly('#f9d5b9',12,-47,34,-26,33,-23,13,-40);
        box(ink,19,-25,10,13);
        box('#53648d',21,-18,6,4);
        poly(ink,17,-23,17,-45,22,-59,26,-59,31,-44,31,-20);
        poly('#879bc0',19,-23,19,-45,23,-56,25,-56,29,-44,29,-22);
        box('#d4e0ed',20,-43,6,20);
        box(ivory,20,-43,2,20);
        poly(orange,19,-42,23,-56,25,-56,29,-42);
        line(gold,20,-43,23,-54,25,-54);
        box('#be392e',19,-29,10,4);
        box(orange,20,-29,6,3);
        ctx.restore();
    }
    // A flared engine skirt under a pearl white cabin.
    poly(ink,-14,-21,14,-21,13,-14,16,-9,-16,-9,-13,-14);
    box('#454a70',-11,-19,22,7);
    for (let x=-9; x<12; x+=5) box('#a4b4c5',x,-16,2,4);
    box('#fda669',-13,-11,27,1);
    poly(ink,-14,-15,-20,-38,-19,-61,-14,-79,-5,-91,0,-95,
        6,-91,15,-79,20,-61,21,-38,15,-15);
    poly('#6c79a0',-12,-17,-18,-38,-17,-61,-12,-78,-4,-90,0,-92,
        5,-90,13,-78,18,-61,19,-38,13,-17);
    poly('#ccd4e2',-12,-17,-18,-38,-17,-61,-12,-78,0,-92,8,-78,12,-59,12,-36,7,-17);
    poly(ivory,-11,-21,-16,-36,-15,-63,-10,-77,-4,-87,1,-79,5,-60,5,-37,1,-21);
    line('#afffff',-15,-23,-19,-40,-18,-61,-13,-79,-5,-90);
    line('#ffb4a5',18,-60,19,-38,14,-19);
    poly('#b23236',-13,-74,-5,-89,0,-93,5,-90,14,-74,8,-72,-6,-72);
    poly(orange,-13,-74,-5,-89,0,-93,7,-76,5,-72,-7,-72);
    line('#ffca79',-11,-74,-4,-87,0,-91);
    // Wrap-around cockpit glass
    poly(ink,-15,-58,-12,-67,-5,-70,7,-70,14,-66,16,-57,7,-53,-7,-53);
    poly('#1c4775',-13,-59,-10,-66,-5,-68,7,-68,12,-65,14,-58,6,-55,-6,-55);
    poly('#32cadd',-12,-61,-10,-66,-5,-68,7,-68,12,-65,12,-62,5,-64,-6,-64);
    poly('#d4ffff',-10,-61,-6,-67,0,-67,-6,-60);
    line(ink,4,-68,6,-55);
    line('#788ab1',-17,-51,-9,-49,9,-49,17,-51);
    for (const x of [-9,0,9]) {
        oval(ink,x,-41,3,4);
        oval('#44d3f2',x,-41,2,3);
        box('#cfffff',x-1,-43,2,2);
    }
    poly('#b13737',-17,-32,0,-30,17,-32,15,-24,1,-22,-14,-24);
    poly(orange,-16,-32,1,-30,10,-31,8,-23,0,-22,-14,-24);
    box(ivory,-6,-29,3,5);
    box(ivory,-9,-27,9,1);
    for (let x=-9; x<12; x+=4) box('#314065',x,-21,2,3);
}

function gear({line,box},deployment,compression) {
    const x = round(22+deployment*9);
    const y = round(-11*(1-deployment)-compression);
    for (const s of [-1,1]) {
        for (let j=-2; j<=2; j++) line(ink,14*s+j,-25,x*s+j,y-1);
        line('#ffcca1',14*s,-24,x*s,y-2);
        line('#879ac7',12*s,-14,(x-2)*s,y-3);
        box(ink,x*s-6,y-3,13,4);
        box('#8394b8',x*s-5,y-3,10,1);
    }
}

function exhaust({ctx,box,poly,glow},t,y,power,altitude) {
    if (!power) return;
    const length = Math.min(altitude+11,34+3*sin(t*51))*power;
    ctx.globalAlpha = power;
    glow('#ff553ae0',0,y+9,47);
    glow('#ffac45ef',0,y+9,27);
    for (let x of [-24,0,24]) {
        const w = x ? 4 : 11;
        const top = x ? y-3 : y, bottom = top + length*(x ? .6 : 1);
        poly('#ff5439',x-w,top,x+w,top,x+2,bottom-3,x,bottom,x-3,bottom-6);
        poly('#ffb432',x-w,top,x+w,top,x,bottom-2);
        poly('#fff4bc',x-w+1,top,x+w-1,top,x,top+(bottom-top)*.73);
        box('#fff',x-w,top,2*w,2);
    }
    ctx.globalAlpha = 1;
}

function steam({ctx,oval,glow},t,strength) {
    if (strength<=0) return;
    const rand = random(157);
    // Jets flatten against the pad, roll outwards and disperse.
    for (const side of [-1,1]) {
        for (let i=0; i<40; i++) {
            const u = (rand()+t*(.46+rand()*.25))%1;
            const x = side*(u*99+rand()*6);
            const y = 3-rand()*8-u*u*(8+rand()*18);
            const r = round(3+u*rand()*12);
            ctx.globalAlpha = strength*(1-u)*.84;
            oval(u>.5 ? '#8a99d2' : '#f2d1d5',x,y,r+4,r);
            oval(u>.5 ? '#525e9f' : '#d1839a',x,y+3,r+4,r);
        }
    }
    ctx.globalAlpha = strength;
    glow('#ff904eb0',0,-2,52);
    ctx.globalAlpha = 1;
}

export function shuttle(p) {
    const {ctx,oval,glow,box} = p;
    const sprite = document.createElement('canvas');
    sprite.width = 76;
    sprite.height = 98;
    const spritePen = brush(sprite);
    spritePen.ctx.translate(0,96);
    hull(spritePen);

    return function draw(t) {
        const descent = clamp((9-t)/9);
        const ascent = clamp((t-14)/4);
        const altitude = 186*descent**3+11*descent+197*ascent**2;
        const offset = round(descent**3*41+sin(t*2)*descent*3-ascent**3*37);
        const compression = round(3*clamp((t-9)*9)*clamp((9.55-t)*2.5));
        const power = (clamp((9.24-t)*3)+clamp((t-13.36)*1.7))*clamp((197-altitude)/12);
        const mist = clamp(1-altitude/38)*(clamp((10.7-t)*.76)+clamp((t-13.42)*2.3));
        const y = round(-altitude)+compression;
        ctx.save();
        ctx.translate(padX,padY);
        ctx.globalAlpha = clamp(1-altitude/85);
        oval('#080f2acd',0,1,34,4);
        ctx.globalAlpha = power*clamp(1-altitude/64);
        glow('#fc653aa8',0,0,62);
        oval('#ffbc6a',0,1,31,3);
        ctx.globalAlpha = 1;
        steam(p,t,mist);
        ctx.translate(offset,0);
        exhaust(p,t,y-9,power,altitude);
        ctx.translate(0,y);
        gear(p,clamp(1-altitude/52),compression);
        ctx.drawImage(sprite,-38,-96);
        for (const x of [-32,32]) {
            const light = x<0 ? '#ff6553' : '#66ffe0';
            glow(light+'ba',x,-22,6+sin(t*5)*2);
            box(light,x-1,-23,3,2);
        }
        ctx.restore();
        return power*clamp(1-altitude/65);
    };
}
