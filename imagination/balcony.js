import { brush, clamp, cos, round, sin, random } from './pixels.js';

const ink = '#090b21';
const railY = x => round(166+x*.18);

function rail({box,line,poly,glow,oval}) {
    // The wall and overhead string lights frame the near side of the balcony.
    box(ink,-240,0,34,232);
    box('#482640',-236,0,23,127);
    box('#ffe09b',-220,0,5,124);
    box('#fc9458',-228,0,8,124);
    box('#bc5045',-233,0,5,124);
    box(ink,-240,71,30,6);
    glow('#ff863f62',-220,45,60);
    for (let j=0; j<=135; j++) {
        const x = j-210, y = round(16+j*.36-j*j*.0041);
        box(ink,x,y,1,2);
        if (j%26===15) {
            box(ink,x-1,y,3,6);
            glow('#ff742bbf',x,y+7,18);
            glow('#ffc153d9',x,y+7,8);
            oval('#ffbe4e',x,y+7,3,4);
            oval('#fff7ac',x,y+6,2,3);
        }
    }
    for (let x=-225; x<240; x+=39) {
        box(ink,x,railY(x),7,120);
        box('#353350',x+6,railY(x)+8,1,91);
        box('#1d1936',x-1,railY(x)+9,9,4);
    }
    for (const y of [0,38]) {
        poly(ink,-240,railY(-240)+y,240,railY(240)+y,240,railY(240)+10+y,-240,railY(-240)+10+y);
        line('#333550',-240,railY(-240)+y+3,240,railY(240)+y+3);
    }
    poly('#434162',-240,railY(-240),240,railY(240),240,railY(240)+3,-240,railY(-240)+3);
    line('#b3afdf',-240,railY(-240),240,railY(240));
    // A planter by the sliding door.
    const rand = random(71);
    for (let i=0; i<41; i++) {
        const x = -202+rand()*60-30, y = 68+rand()*74;
        const mid = round((x-205)/2);
        const color = ['#132944','#1c4351','#326065','#102038'][i%4];
        line('#15253a',-206,151,mid,y+24,x,y);
        poly(color,x,y,mid+5,y+6,mid,y+24,mid-6,y+13);
        line(i%2 ? '#509187' : '#1a344f',x,y,mid,y+10);
    }
    poly('#663040',-230,149,-178,149,-184,185,-225,185);
    box('#a9483b',-233,147,57,8);
    box('#df754a',-233,147,57,2);
    box(ink,-240,183,64,49);
}

function watcher({ctx,poly,line},t,shine,heads) {
    const flight = t%18;
    const breath = round(sin(t*1.65));
    ctx.save();
    ctx.translate(-110,95);
    // Silhouette in three-quarter rear view. The forearms stay on the railing.
    poly(ink,-45,77,9,78,8,110,2,143,-64,143);
    poly('#1e1b38',-43,86,5,86,-4,113,-49,108);
    poly(ink,-21,22,-40,26,-56,49,-52,56,-26,62);
    poly('#873440',-26,27,-40,31,-53,48,-34,55);
    poly(ink,-30,21,-8,8,10,11,26,30,31,56,11,91,-1,97,-53,88,-50,60,-43,38);
    poly('#8f3040',-29,23,-9,12,9,13,24,32,27,55,8,88,-3,94,-50,85,-46,60,-40,39);
    poly('#d6482d',-29,25,-8,12,10,16,21,33,17,52,6,65,5,77,-12,86,-48,80,-36,39);
    poly('#fa702f',-32,30,2,18,13,33,-4,54,-24,52,-8,58,-32,61,-44,77,-40,46);
    poly('#ff9b40',-32,30,-10,22,-17,33,-37,43);
    poly('#6a2235',-48,76,-22,81,-28,83,6,77,-1,86,-20,86,-11,90,-47,84);
    line('#ff9157',-46,79,-39,80,-34,81);
    // Sleeve, cuff and hand
    poly(ink,9,22,23,25,31,44,45,48,44,60,31,65,12,64,-1,58,0,43);
    poly('#9b2e35',10,25,22,27,30,46,43,49,41,58,30,62,12,61,2,56,3,41);
    poly('#e95729',10,25,21,27,28,46,40,50,34,58,15,56,18,53,7,55,9,37);
    poly('#ff973d',12,26,21,28,28,47,19,43,14,47,17,36);
    line('#ffd67d',13,24,21,26,30,45,40,48);
    line('#862839',14,51,21,47,28,47,24,50);
    poly('#32233c',38,47,47,48,47,57,38,59,35,56);
    poly(ink,45,48,53,49,58,54,57,63,51,64,49,60,44,59);
    poly('#e48754',46,50,53,51,56,55,56,62,52,62,50,58,46,58);
    line('#ffdc87',46,50,52,50,56,54,56,60);
    line('#713546',53,56,54,62);
    line('#713546',49,55,50,58);
    // Neck and folded hood
    ctx.translate(0,breath);
    poly('#703443',-12,-5,12,0,10,21,-11,23,-21,17);
    poly(ink,-33,17,-21,8,-4,11,12,19,8,30,-6,44,-25,39,-36,28);
    poly('#992b36',-31,18,-21,10,-4,13,10,20,6,29,-7,41,-24,36,-33,27);
    poly('#fa672b',-31,18,-21,10,-4,13,10,20,-3,21,2,24,-12,32,-26,30);
    poly('#ffad45',-29,18,-21,11,-4,14,8,20,-14,16);
    line('#ff9c45',-29,27,-20,32,-10,33);
    line('#792231',-18,19,-6,21,1,20);
    // Follow the shuttle with a small tilt, pivoting at the neck.
    ctx.rotate(-.18*clamp((5-flight)/4)-.18*clamp((flight-14)/3));
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(heads[round(2*sin(4*t))+2],-36,-38);
    ctx.globalAlpha = shine*.75;
    line('#fff0a5',20,-15,21,-7,24,0,19,9);
    ctx.restore();
}

// Draw the hair variations once so tilting the head preserves crisp pixels.
function portrait(flick) {
    const sprite = document.createElement('canvas');
    sprite.width = 72;
    sprite.height = 56;
    const {ctx,box,poly,line,oval} = brush(sprite);
    ctx.translate(0,38);
    poly(ink,-18,-26,10,-26,21,-15,21,-5,25,1,22,3,20,12,15,16,0,15,-14,9);
    poly('#a04c47',-13,-23,9,-24,19,-15,19,-5,23,1,20,2,18,11,14,14,0,12,-13,7);
    poly('#ff9852',12,-16,19,-13,19,-4,23,1,20,2,18,11,14,14,9,12,12,6);
    line('#ffdd85',19,-8,19,-4,23,1,20,2,19,7);
    // Messy hair and rim light
    poly(ink,14,-7,9,2,7,8,3,6,0,13,-7,10,-10,15,-18,10,-24,12,-23,6,
        -31,3,-28,-2,-34,-10+flick,-29,-9,-31,-20,-25,-18,-25,-26,-17,-28,
        -21,-32+flick,-8,-31,-2,-37,2,-33,12,-35,9,-31,21,-29,17,-25,25,-19,20,-18,21,-10);
    poly('#25203a',-27,-14,-21,-23,-13,-25,-16,-29,-6,-28,0,-34,2,-30,9,-32,6,-29,
        18,-28,14,-24,22,-20,11,-21,15,-15,4,-17,-4,-10,-6,-15,-19,-7,-16,-14);
    poly('#4b3856',-22,-21,-13,-27,-9,-25,0,-32,-2,-26,12,-29,5,-24,14,-23,-5,-22,-12,-17,-12,-21);
    line('#ffac65',-4,-34,-1,-36,2,-33,11,-35,9,-32,21,-29);
    line('#ffda92',18,-25,24,-20,21,-19,21,-15);
    oval('#713546',10,0,4,6);
    line('#f5a361',8,-3,12,-5,14,-2,12,4);
    line(ink,11,-3,22,-6,21,-1,18,0,17,-4);
    box('#9de9fc',19,-4,2,2);
    return sprite;
}

function cat({ctx,poly,line,oval,box},t) {
    ctx.save();
    ctx.translate(-30,railY(-30));
    for (let i=0; i<28; i++) {
        const u = i/27;
        const x = 6+8*sin(u*2.5)+u*u*8*cos(t*1.6);
        oval(ink,x,-1+i,2,3);
    }
    oval(ink,0,-6,11,7);
    oval(ink,-1,-14,8,12);
    poly(ink,-10,-33,-3,-28,5,-28,12,-34,11,-22,6,-17,-6,-17,-10,-22);
    poly('#282745',-6,-17,3,-17,0,-13,3,-9,-3,-7,-1,-11,-6,-9);
    line('#fdab6f',-10,-33,-4,-28,6,-28,12,-34,11,-23);
    line('#ffc673',7,-18,6,-14,10,-6,9,-3);
    line('#e14c42',-6,-17,0,-16,6,-17);
    box('#ffe699',5,-17,2,2);
    ctx.restore();
}

export function balcony(p) {
    const railing = p.layer(rail);
    const heads = [-2,-1,0,1,2].map(portrait);
    return function foreground(t,shine) {
        railing();
        watcher(p,t,shine,heads);
        cat(p,t);
    };
}
