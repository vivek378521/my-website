import { abs, floor, sin, cos, round, tau, brush, clamp } from './pixels.js';

const ink = '#160f27', ivory = '#fff2cf', cream = '#ffc887';
const tiger = {
    fur: '#ff8d28', shade: '#cc491c', highlight: '#ffbd43', dark: '#872d26',
    scarf: '#0e91b7', edge: '#64f9fa', fold: '#15528b', light: '#38f5ff'
};
const lion = {
    fur: '#ffa835', shade: '#d76323', highlight: '#ffda67', dark: '#8c3821',
    scarf: '#eb244d', edge: '#ff786b', fold: '#8e1439', light: '#ff2359'
};

function mane({poly,line}, wind) {
    // The longer outside tufts trail the turn of the head.
    poly(ink,26,14,16,29,5,27,-9,34,-20,29,-36,31,-34,24,-47,25+wind,
        -43,14,-54,12+wind,-46,0,-51,-9+wind,-40,-14,-46,-21,-30,-23,
        -34,-31,-12,-30,-15,-37,5,-32,19,-26,26,-12);
    poly('#58192a',24,13,15,26,4,23,-8,31,-19,26,-33,28,-31,21,-44,22+wind,
        -39,10,-51,10+wind,-42,0,-47,-8+wind,-36,-13,-42,-19,-27,-21,
        -30,-29,-8,-27,-11,-34,4,-30,17,-24,23,-11);
    poly('#ad3020',-31,23,-42,21+wind,-36,11,-48,9+wind,-39,-1,-45,-8+wind,
        -30,-12,-39,-18,-23,-19,-28,-28,-4,-25,-10,-34,9,-27,-13,15);
    poly('#fd6b23',-46,-8+wind,-27,-15,-37,-18,-22,-18,-28,-28,-6,-25,-10,-34,12,-26,-18,-13);
    poly(ink, 25,-5,20,-22,10,-28,-4,-33,-3,-29,-19,-32,-13,-26,
        -33,-24,-26,-19,-40,-10+wind,-33,-9,-44,4+wind,-36,3,-40,15+wind,
        -32,12,-37,25+wind,-24,21,-26,31,-12,26,1,33,13,23,27,17);
    poly('#812132',22,-5,18,-21,7,-26,-2,-30,0,-26,-15,-30,-9,-24,
        -29,-22,-22,-19,-35,-12+wind,-29,-11,-39,1+wind,-32,0,-36,12+wind,
        -28,8,-33,21+wind,-20,17,-23,27,-12,22,1,30,17,15);
    poly('#b63820',14,-20,3,-24,-11,-27,-6,-23,-26,-22,-19,-18,-33,-12,
        -24,-12,-33,-5,-25,-5,-31,7,-20,2,-24,15,-10,8,2,19,11,7);
    poly('#ef6222',19,-13,14,-22,-1,-28,2,-24,-13,-26,-5,-21,-24,-21,
        -14,-18,-27,-13,-13,-13,-22,-7,-3,-10);
    poly('#ff9f2b',-1,-29,3,-24,-9,-25,0,-21,-19,-21,-7,-18,14,-18,19,-13,16,-22);
    line('#ffda5d',-13,-25,-4,-24,0,-23,-2,-28,11,-24,16,-20);
    poly('#551832',-37,14+wind,-25,11,-29,16,-17,12,-20,22,-10,16,-10,23,-23,28,-20,18,-34,23);
}

function head(p,c,isTiger,blink,wind) {
    const {box,line,poly,oval} = p;
    const {fur,shade,highlight,dark,light} = c;
    if (!isTiger) {
        mane(p,wind);
        poly('#6b1e22',-13,0,21,2,25,17,20,24,9,29,0,34,-3,29,-17,32,-14,25,-28,26,-22,18,-31,17);
        poly('#bc4020',-10,1,24,12,16,23,5,29,3,24,-11,28,-8,21,-24,22,-18,15,-26,10);
        poly('#f87d25',-17,0,-10,16,-20,11,-14,19,-24,14,-28,4);
    }
    // Far ear, cheek tufts and jaw.
    oval(ink,14,-16,8,9);
    oval(fur,14,-16,6,7);
    oval(dark,15,-16,4,5);
    poly(ink,-20,-10,-13,-18,-3,-22,12,-22,21,-17,25,-8,25,2,28,5,
        28,13,21,20,9,24,-3,22,-15,17,-21,19,-20,14,-28,13,-23,7,-28,4,-22,0);
    poly(shade,-18,-10,-10,-18,0,-20,12,-20,20,-15,23,-8,23,6,26,8,
        21,17,9,22,-3,20,-14,14,-19,16,-16,11,-25,11,-19,6,-24,4,-19,1);
    poly(fur,-13,-11,-5,-19,12,-20,20,-15,23,-7,23,6,9,16,-9,10,-15,1);
    poly(highlight,-10,-14,-4,-19,12,-20,20,-15,23,-7,15,-11,12,-15,7,-10,6,-14,-4,-11,-1,-14);
    line(cream,0,-20,12,-20,19,-16);
    if (isTiger) {
        poly(ink,-7,-18,-2,-20,6,-20,2,-17,4,-13,-1,-15);
        poly(ink,9,-20,15,-20,12,-11);
        poly(ink,17,-17,21,-14,16,-11);
        poly(ink,-18,-7,-8,-6,-12,-4,-4,-1,-16,-1);
        poly(ink,-21,2,-12,2,-5,6,-13,6,-18,5);
        poly(ink,-17,10,-9,9,-1,14,-11,13);
    } else {
        poly('#8b2a20',-16,-17,-7,-20,7,-22,13,-18,2,-13,3,-16,-9,-9,-7,-13,-15,-6);
        poly('#e4571e',-14,-18,1,-23,9,-19,-2,-16,0,-19,-12,-13);
        poly('#ff9b31',-8,-21,0,-23,7,-21,-1,-20);
    }
    // Near ear
    oval(ink,-15,-14,9,10);
    oval(isTiger ? '#402035' : shade,-15,-14,7,8);
    oval(isTiger ? ivory : highlight,-15,-14,6,6);
    oval(dark,-14,-13,5,5);
    oval('#fc8770',-14,-13,3,3);
    poly(fur,-18,-6,-12,-9,-8,-14,-6,-7,-10,-4);

    const bib = isTiger ? ivory : '#ffe398';
    poly(bib,-20,8,-13,8,-16,5,-7,7,0,1,12,4,17,10,9,19,-2,19,-12,15,-7,15);
    poly(cream,-14,13,-7,15,7,15,21,12,19,18,9,22,-2,20);
    poly(bib,-7,-7,-3,-10,5,-7,12,-2,6,0,-7,-3);
    // Eyes under heavy brows
    poly(ink,-8,-8,0,-8,13,-2,13,4,9,8,1,8,-4,4,-4,-3);
    poly(ink,19,-2,24,-7,25,2,23,6,20,5);
    if (!blink) {
        poly('#fffcec',-2,-4,10,0,10,5,3,6,-2,4);
        box(light,3,0,7,6);
        box(ink,6,0,5,5);
        box('#fff',5,0,2,2);
        box(ivory,21,0,2,4);
        box(ink,22,0,2,4);
    } else {
        box(fur,-4,0,17,8);
        box(fur,20,0,4,5);
    }
    poly(highlight,13,0,17,0,22,9,12,8);
    // Muzzle, nose and a small exposed fang
    oval(ink,15,14,11,6);
    oval(bib,15,16,8,3);
    oval(ink,15,14,9,3);
    oval(ink,23,11,6,5);
    oval(bib,23,10,5,4);
    oval(bib,10,10,10,5);
    poly(ivory,11,14,15,14,13,18);
    poly(ink,15,7,18,5,26,5,26,8,21,12,18,11);
    box('#84424a',18,6,6,1);
    line(ink,20,11,19,13,15,15,10,15,7,13);
    for (const [x,y] of [[6,9],[10,10],[7,12]]) box(dark,x,y,1,1);
    if (isTiger) {
        poly(ink,-20,7,-13,9,-7,13,-16,12);
        line('#ffedc5',5,11,-4,11,-14,14);
        line('#ffedc5',5,14,-6,18);
    } else {
        poly(bib,4,18,21,17,15,23,13,21,6,25);
        line('#943824',11,-2,3,-7,-4,-9);
    }
    line(light,22,-10,24,-6,24,-3);
    line(light,27,7,28,9,28,12,25,14);
}

// Rotate the pixel drawing about the neck without smoothing the outline.
const heads = new Map();
function look(ctx,c,isTiger,t,wind,angle) {
    const blink = (t+(isTiger ? 0 : 1.5))%4 > 3.88;
    const key = [isTiger,blink,wind].join();
    if (!heads.has(key)) {
        const sprite = document.createElement('canvas');
        sprite.width = 90;
        sprite.height = 78;
        const p = brush(sprite);
        p.ctx.translate(11,39);
        head(p,c,isTiger,blink,wind);
        heads.set(key,sprite);
    }
    ctx.save();
    ctx.translate(1,-54);
    ctx.rotate(angle);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(heads.get(key),-56,-58);
    ctx.restore();
}

function tail(p,c,isTiger,t) {
    const {oval,poly} = p;
    const sway = sin(t*tau/2);
    const tipX = -67+5*sway, tipY = -43+6*cos(t*tau/2);
    for (const outline of [true,false]) {
        for (let i=0; i<=60; i++) {
            const u = i/60;
            const x = -10+(tipX+10)*u-12*u**4*sin(u*3.14);
            const y = -27+(tipY+27)*u+22*sin(u*3.14);
            const r = outline ? 5 : 3;
            oval(outline || (isTiger && i%12<5) ? ink : c.fur,x,y,r,r);
        }
        oval(outline ? ink : isTiger ? ivory : c.dark,tipX,tipY+4,outline?5:3,outline?6:4);
    }
    if (!isTiger) {
        poly(ink,tipX+4,tipY+6,tipX-6,tipY+4,tipX-8,tipY-4,tipX-3,tipY-13,tipX,tipY-7,tipX+6,tipY-5);
        poly('#bd381e',tipX+2,tipY+5,tipX-4,tipY+2,tipX-6,tipY-4,tipX-3,tipY-9,tipX-1,tipY-4,tipX+4,tipY-4);
    }
}

function leg(p,c,x,y,knee,bob) {
    const {poly,box,oval,line} = p;
    const hip = -32+bob, k = round((hip+y)/2)-3;
    poly(ink,-13,hip,10,hip-4,knee+10,k-2,knee+9,k+4,x+7,y-6,x-8,y-3,knee-11,k+5);
    poly('#272344',-10,hip+1,8,hip-2,knee+8,k-1,knee+6,k+4,x+5,y-7,x-6,y-5,knee-9,k+4);
    poly('#44406a',-6,hip+1,6,hip-2,knee+8,k,knee-3,k-2,knee-8,k+5);
    poly('#676092',2,hip,7,hip-2,knee+8,k,knee+2,k-1);
    poly(ink,knee+4,k+1,knee-6,k+2,knee-3,k+5);
    oval(ink,x+3,y-4,11,5);
    box(ink,x-8,y-6,23,7);
    box(c.shade,x-6,y-8,14,7);
    box(c.fur,x-3,y-7,13,6);
    box(cream,x+4,y-5,9,4);
    line(c.dark,x+8,y-3,x+8,y-1);
    line(c.dark,x+3,y-3,x+3,y-1);
    box(ink,x-8,y-11,17,4);
    box(c.scarf,x-7,y-10,16,2);
}

function scarf({box},c,t,wind) {
    for (let i=0; i<59; i++) {
        const wave = sin(i*.125-t*tau);
        const y = -53 + (wave*5+wind)*i/59 + 4*cos(i*.09) - i*.33;
        const h = 10+2*wave;
        box(ink,-7-i,y,1,h+2);
        box(c.fold,-7-i,y+1,1,h);
        box(c.scarf,-7-i,y+1,1,h*(.6+.3*wave));
        box(c.edge,-7-i,y+1,1,1);
        if (i>46) box(ink,-7-i,y+(h+2)/2,1,round((i-46)*.28));
    }
}

export function cat(p,pose,t,opponentLift) {
    const {ctx,poly,box,oval,line} = p;
    const {side,x,lift,lean,bob,reach,gripY,dx,dy} = pose;
    const isTiger = side===1;
    const c = isTiger ? tiger : lion;
    const wind = round(3*sin(t*tau/1.5)+lift*.1);
    ctx.save();
    ctx.translate(x,floor-lift);
    ctx.scale(side,1);
    tail(p,c,isTiger,t);
    // Plant both feet in world space. Draw them under the hips in flight.
    const tuck = clamp(lift/30);
    const front = round(abs(x)-54-7*tuck);
    const back = round(abs(x)-106+12*tuck);
    leg(p,c,front,-round(lift*.19),round(front*.66+9+bob*.45),bob);
    leg(p,c,back,-round(lift*.31),round(back*.65+3+lean*.45),bob);
    ctx.translate(lean,bob);
    // Indigo wrap jacket
    poly(ink,-14,-52,15,-57,20,-36,16,-26,1,-24,-22,-20,-18,-33,-26,-37);
    poly('#292744',-13,-50,14,-55,18,-35,14,-28,1,-27,-19,-23,-16,-34,-23,-37);
    poly('#4b4777',-9,-54,14,-55,16,-39,8,-33,-6,-39,-17,-37);
    poly('#fad58e',6,-51,15,-50,6,-33,-14,-28);
    poly(ink,1,-51,6,-52,13,-35,7,-34);
    box(ink,-18,-34,34,8);
    box(c.scarf,-17,-33,32,4);
    box(c.edge,-8,-33,19,1);
    box('#ffcf68',5,-34,7,6);
    box(c.dark,7,-33,3,4);
    scarf(p,c,t,wind);
    const pitch = lean*.014+(lift-opponentLift)*.0045;
    look(ctx,c,isTiger,t,wind,pitch);
    poly(ink,-20,-57,0,-53,19,-55,17,-47,0,-43,-21,-48);
    poly(c.scarf,-18,-55,2,-51,17,-53,15,-48,1,-45,-19,-49);
    line(c.edge,-18,-52,-5,-49,3,-48,15,-51);
    // Sleeve, forearm and gripping paw
    const y = gripY-bob, u = reach-lean;
    const farX = round(u-11*abs(dx)), farY = round(y-11*dy);
    poly(ink,10,-42,19,-40,farX+5,farY-4,farX,farY+7,13,-23);
    poly(c.shade,14,-39,farX+2,farY,farX-1,farY+5,15,-25);
    oval(ink,farX,farY,7,6);
    oval(c.shade,farX,farY,5,4);
    line(c.fur,farX+1,farY,farX+5,farY);
    poly(ink,-7,-49,6,-46,13,-39,u,y-7,u+3,y+5,9,-27,-6,-29,-13,-36);
    poly('#393664',-6,-47,5,-44,13,-36,8,-29,-5,-31,-11,-37);
    poly('#645b93',-7,-45,4,-44,11,-38,3,-40,-6,-39);
    poly(c.shade,9,-39,u,y-6,u,y+3,9,-29,5,-32);
    poly(c.fur,9,-39,u,y-6,u,y,6,-33);
    if (isTiger) poly(ink,11,-39,16,-39,13,-32);
    line(c.highlight,10,-39,u,y-6);
    oval(ink,u-6,y+1,6,8);
    box('#65567b',u-8,y-5,5,12);
    box('#ffbd57',u-9,y-5,2,12);
    oval(ink,u+1,y,8,7);
    oval(c.fur,u+1,y-1,6,5);
    box(c.highlight,u,y-5,5,6);
    line(c.dark,u+3,y-2,u+6,y-2);
    line(c.dark,u+2,y+1,u+6,y+1);
    line(c.light,u-2,y-6,u+4,y-6,u+7,y-3);
    ctx.restore();
}
