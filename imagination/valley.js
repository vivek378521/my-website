import { sin, cos, max, abs, round, clamp, tau, random } from './pixels.js';

// Each row is a sky, a bank of clouds, distant peaks, wooded slopes and water.
const dusk = [
    ['#463389','#9953ad','#f57686','#ffac64','#ffdf91'],
    ['#a75296','#ed6a84','#ff9a75','#ffcd8a'],
    ['#e37a78','#b45b80','#864575','#563369','#332758'],
    ['#fff7b3','#ffad60','#a95180','#462a60']
];
const night = [
    ['#0a0d38','#202065','#383c91','#7152ab','#df7eac'],
    ['#201954','#312975','#5146a2','#8a78dd'],
    ['#7962b4','#514291','#392f79','#232052','#16153d'],
    ['#aff3ff','#696bd5','#423681','#231a50']
];
const day = [
    ['#368ce0','#66bbee','#95dcff','#fbd4ba','#ffecb3'],
    ['#978ed7','#dfa6c7','#ffe5c9','#fff8d8'],
    ['#cc91ae','#9a86bb','#6c69a6','#454d86','#253160'],
    ['#fffeda','#9be2ed','#6e92c7','#57528a']
];

function clouds({box,oval},colors) {
    const rand = random(17);
    for (const [x,y,w,h] of [[-221,53,96,34],[192,42,117,36],[-121,32,48,9],
        [91,58,61,14],[-154,71,125,21],[195,77,119,20],[-87,84,62,7],[49,87,74,7]]) {
        const puffs = [];
        for (let i=0; i<32; i++) {
            const u = rand()*2-1, r = round((.25+rand()*.75)*h*(1-abs(u)));
            puffs.push([x+u*w,y-r*.3,round(4+r*1.6),r+1]);
        }
        for (let i=0; i<4; i++) {
            for (const [cx,cy,rw,rh] of puffs) {
                const off = i*rh*.32;
                oval(colors[i],cx,cy+off,rw,max(1,round(rh-off)));
            }
        }
        for (let i=0; i<24; i++)
            box(colors[2+(i%2)],x+(rand()*2-1)*w-12,y+rand()*h*.9,rand()*32+2,1);
    }
}

function terrain({box,line,poly,oval,wash},[, ,rock,water]) {
    const rand = random(359);
    const ridge = (color,points,trees) => {
        for (let i=2; i<points.length; i+=2) {
            const [x0,y0,x1,y1] = points.slice(i-2,i+2);
            for (let x=x0; x<x1; x++) {
                const y = round(y0+(y1-y0)*(x-x0)/(x1-x0)+sin(x*.45)*.9+rand()*1.7);
                box(color,x,y,1,136-y);
                if (trees && rand()<.33) {
                    const h = round(2+rand()*trees);
                    line(color,x,y-h,x,y+1);
                    for (let j=1; j<h; j++) box(color,x-j*.22,y-h+j,j*.44+1,2);
                }
            }
        }
    };
    ridge(rock[0],[-240,75,-164,104,-98,75,-57,104,-41,96,-6,113,41,89,60,97,118,70,184,104,240,63]);
    ridge(rock[1],[-240,109,-160,76,-96,111,-72,99,-9,122,27,112,75,79,131,106,240,61]);
    poly(rock[0],75,80,48,101,67,92,63,99,76,87,82,89);
    poly(rock[0],-160,77,-134,94,-149,87,-146,91,-158,85,-170,92);
    ridge(rock[2],[-240,73,-183,94,-130,90,-61,120,-25,126,32,120,71,106,132,113,199,82,240,85],3);
    ridge(rock[3],[-240,91,-205,96,-170,89,-103,119,-41,132,74,130,120,107,166,97,240,115],6);

    // A hillside pagoda, with the tiers narrowing towards the spire.
    const tower = (x,y) => {
        box(rock[4],x-1,y-57,2,25);
        for (let i=0; i<4; i++) {
            box(rock[4],x-2,y-52+i*3,4,1);
            const b = y-i*10, w = 20-i*2;
            box(rock[4],x-w*.56,b-8,w*1.12,10);
            for (let u=-1; u<=1; u++) box('#ffb874',x+u*5-1,b-4,2,3);
            poly(rock[4],x-w,b-11,x-w+4,b-9,x-6,b-13,x,b-18,x+6,b-13,x+w-4,b-9,x+w,b-11,x+w-4,b-5,x-w+4,b-5);
            line(rock[3],x-w+2,b-10,x-w+6,b-9,x-5,b-13,x-1,b-16);
        }
    };
    tower(161,102);
    ridge(rock[4],[-240,91,-207,101,-160,116,-130,127,-93,135,85,135,142,106,164,99,186,104,240,90],10);
    wash(135,39,...water.slice(1));
    for (let i=0; i<480; i++) {
        const x = (rand()-.5)*480;
        box(water[i%4]+'88',x,135+rand()*33,2+rand()*17,1);
    }
    for (let s of [-1,1]) {
        poly(rock[4],s*242,128,s*80,135,s*139,141,s*108,145,s*242,154);
        for (let i=0; i<35; i++) oval(rock[4],s*(rand()*90+145),144+rand()*7,round(rand()*13),3);
    }
}

const ink = '#100e27';
function bridge({box,line,poly,oval,wash}) {
    const rand = random(143);
    // Flagstones and a broken, overgrown lip.
    box(ink,-240,163,480,69);
    let y = 164;
    for (const size of [4,6,9,12]) {
        let x = -258;
        while (x<240) {
            const w = round(17+size*rand()*5);
            box(['#433053','#563655','#623951','#4f3353'][round(rand()*3)],x,y,w,size-1);
            box('#bb6174',x,y,w,1);
            box('#ffaf7d',x+2,y,rand()*w*.65,1);
            for (let i=0; i<w*.25; i++)
                box(i%2?'#2d2444':'#85506a',x+rand()*(w-4),y+rand()*(size-3)+1,rand()*4,1);
            x += w+1;
        }
        y += size;
    }
    for (let i=0; i<80; i++) {
        const x = round(rand()*480-240);
        poly('#352446',x,y,x+9,y,x+3,y+rand()*23);
    }
    wash(168,64,'#180e2300','#0e0c2677',ink);
    for (let s of [-1,1]) {
        for (let i=0; i<90; i++) {
            const x = s*(145+rand()*100), h = (abs(x)-145)*rand()*.4;
            line(i%3?ink:'#332251',x,165,x+rand()*13-8,165-h);
            oval(ink,x,169+rand()*26,round(rand()*17),round(rand()*5));
        }
        // Stone lantern
        const x = 190*s;
        box(ink,x-4,140,9,24);
        box(ink,x-8,157,17,8);
        box(ink,x-10,138,21,5);
        box(ink,x-8,124,17,15);
        box('#ff793e',x-6,125,13,12);
        box('#ffdb77',x-4,126,9,10);
        for (let i of [-3,3]) box('#9e3437',x+i,125,1,13);
        poly(ink,x-13,125,x-4,117,x+4,117,x+14,125);
        box(ink,x-13,124,27,3);
        oval(ink,x,115,2,3);
        box('#954859',x-9,138,19,1);
    }
}

function blossoms({box,line,poly,oval}) {
    const rand = random(16);
    const branch = (x,y,u,v,r) => {
        poly(ink,x,y-r,x,y+r,u,v+1,u,v-r*.3);
        line(ink,x,y,u,v);
    };
    branch(-244,80,-204,36,24);
    branch(-214,45,-153,28,11);
    branch(-183,36,-146,-4,6);
    branch(-157,30,-98,9,5);
    branch(-182,36,-131,39,4);
    branch(-138,39,-110,31,2);
    branch(247,34,190,13,16);
    branch(202,19,149,14,6);
    branch(186,12,134,-7,5);
    const colors = ['#241435','#501c49','#8d2955','#c83962','#fd6281','#ffac9d'];
    for (const [x,y,w,h] of [[-226,21,59,51],[-186,6,78,30],[-119,4,44,13],
        [-157,29,28,10],[-112,34,19,6],[212,0,64,35],[155,4,38,16],[240,40,24,16]]) {
        for (let i=0; i<130; i++) {
            const a = rand()*tau, d = Math.sqrt(rand()), r = round(rand()*6+2);
            const cx = x+w*cos(a)*d, cy = y+h*sin(a)*d;
            const shade = max(0,round((cy-y)/h*1.55+rand()-.2));
            oval(colors[shade],cx,cy,r,round(r*.65));
            for (let j=0; j<10; j++)
                box(colors[shade+round(rand()*2)],cx+(rand()-.5)*r*2,cy+rand()*r,1+rand()*3,1+rand());
        }
        for (let j=0; j<70; j++) {
            const a = rand()*tau;
            box(colors[round(rand()*4)+1],x+(w+rand()*9)*cos(a),y+(h+rand()*9)*sin(a),1+rand()*2,1+rand());
        }
    }
}

export function valley(pen) {
    const {ctx,box,line,oval,star,glow,layer} = pen;
    const stages = [dusk,night,day].map(palette => ({
        sky: layer(p => p.wash(0,136,...palette[0])),
        clouds: layer(p => clouds(p,palette[1])),
        land: layer(p => terrain(p,palette))
    }));
    const frame = layer(p => { bridge(p); blossoms(p); });

    return function paint(t) {
        const dark = clamp((t-4)/6)*clamp((25-t)/5);
        const light = clamp((t-25)/5)*clamp((36-t)/4);
        const blend = key => {
            stages[0][key]();
            stages[1][key](dark);
            stages[2][key](light);
        };
        blend('sky');
        const rand = random(12);
        for (let i=0; i<180; i++) {
            const x = rand()*480-240, y = rand()*90;
            ctx.globalAlpha = (i<23 ? .8 : dark)*(.68+.31*sin(i+t*tau/3))*(1-light);
            if (i%7) box('#fff3cf',x,y,1,1);
            else star('#fff5ed',x,y,i%2+1);
        }
        ctx.globalAlpha = 1;
        const moon = t>=8 && t<22;
        const y = moon ? 41+2.1*(t-15)**2 : (t<8 ? 55+1.5*t*t : 15+1.6*(t-31)**2);
        const x = moon ? (t-15)*-9 : t<8 ? 0 : -70*clamp((36-t)/5);
        const radius = moon ? 19 : 31;
        const visibility = clamp((146-y)/38);
        ctx.globalAlpha = visibility;
        glow(moon?'#718affcc':'#ff954be0',x,y,90);
        glow(moon?'#b4f1ffbb':'#ffef8380',x,y,52);
        for (let i=-radius; i<=radius; i++) {
            if (!moon && i>7 && i%5===0) continue;
            const w = round(Math.sqrt((radius+.2)**2-i*i));
            box(moon?'#f5fcff':i<7?'#fffbbd':'#ffe699',x-w,y+i,w*2+1,1);
        }
        if (moon) {
            oval('#d3e9fa',x-8,y-8,5,4);
            oval('#d3e9fa',x-12,y-2,2,2);
            oval('#d3e9fa',x+7,y+10,4,3);
        }
        ctx.globalAlpha = 1;
        ctx.save();
        ctx.translate(round(9*sin(t*tau/36)),0);
        blend('clouds');
        ctx.restore();
        if (t>24 && t<34) {
            // A small flock crosses the lake at first light.
            ctx.globalAlpha = clamp((t-24)/2)*clamp((34-t)/2);
            for (const [offset,h] of [[0,0],[-14,-6],[-22,4],[-40,10],[-31,-8]]) {
                const bx = (t-29)*33+offset, by = 40+h+3*sin(t+offset);
                const wing = round(2*sin(t*12+offset))-1;
                line('#452851',bx-4,by+wing,bx-2,by-1,bx,by+1,bx+2,by-1,bx+4,by+wing);
            }
            ctx.globalAlpha = 1;
        }
        blend('land');
        ctx.globalAlpha = visibility;
        for (let i=0; i<70; i++) {
            const row = rand()*28;
            const u = (rand()-.5)*(row*3+16);
            box(moon?'#a5dfffaa':'#fff09ebf',x+u+sin(i+tau*t/3)*4,135+row,rand()*12+2,1);
        }
        ctx.globalAlpha = 1;
        frame();
        ctx.globalAlpha = dark;
        box('#0c0e5255',-240,163,480,69);
        box('#150e5640',-240,0,480,163);
        ctx.globalAlpha = 1;
        for (let s of [-1,1]) {
            glow('#ff603aa3',190*s,132,28+sin(t*tau+s)*2);
            glow('#ffd961b1',190*s,132,11+dark*4);
        }
        if (dark) {
            for (let i=0; i<34; i++) {
                const x = (i%2 ? -1 : 1)*(110+128*rand())+sin(t+i)*6;
                const y = 99+rand()*85+cos(t*1.6+i)*7;
                ctx.globalAlpha = dark*(.5+.5*sin(t*3+i));
                glow('#fff06199',x,y,5);
                box('#fffabc',x,y,2,1);
            }
            ctx.globalAlpha = 1;
        }
    };
}
