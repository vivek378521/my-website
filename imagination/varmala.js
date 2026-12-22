import { brush, sin, cos, round, clamp, random } from './pixels.js';
import { animate } from './motion.js';

const scene = document.querySelector('#varmala');
const {ctx, box, oval, poly, line, glow, layer} = brush(scene.querySelector('canvas'));
const gold = '#ffba42', light = '#fff2af', red = '#de1943', wine = '#871238';
const ink = '#30132b', skin = '#ed925e', ivory = '#fff0c7';
const rand = random(42);

const mandap = layer(({ctx, wash, glow, box, oval, line, poly, star}) => {
    ctx.scale(2,2);
    wash(0,87,'#261441','#854372','#ff9261','#ffce88');
    glow('#ffdc8a',0,68,56);
    for(let i=0;i<80;i++) star('#ffdfad',rand()*240-120,rand()*65,i%12?0:1);
    wash(84,32,'#b54b48','#6b1b39','#310e2b');
    for(const side of [-1,1]) {
        ctx.save();
        ctx.scale(side,1);
        // Palace domes beyond the terrace
        for(const [x,y,r] of [[40,70,8],[57,62,12],[95,54,16],[114,67,9]]) {
            const stone = '#783051';
            line(stone,x,y-2*r,x,y);
            oval(stone,x,y,r,r-2);
            box(stone,x-r-2,y,r*2+5,2);
            box(stone,x-r+1,y,2*r-1,84-y);
            for(let j=x-r+3;j<x+r-1;j+=5) {
                oval('#ff9c59',j,y+6,1,2);
                box('#ff9c59',j-1,y+6,3,5);
            }
        }
        box('#501638',0,79,120,2);
        for(let x=0;x<120;x+=5) box('#501638',x,81,3,4);
        box(ink,0,84,120,2);
        // Draped silk and gilded pillars
        box('#8e3633',69,0,12,89);
        for(const x of [70,73,79]) box(gold,x,0,1,88);
        for(const y of [24,28,77,82,86]) {
            box('#af5028',66,y,18,4);
            box(gold,66,y,18,1);
        }
        for(let i=0;i<4;i++) {
            const x=80+i*4;
            poly([wine,red,'#ae113b','#630f37'][i],x-36,0,120,0,x,41,x+14,92,x-2,92,x-5,41);
            line(gold,x-36,0,x-5,41,x-2,92);
        }
        box(gold,75,40,20,3);
        for(let x=0;x<120;x++) {
            const y=round(5+10*sin(Math.PI*(x%60)/60));
            box(wine,x,0,1,y-2);
            box(red,x,y-5,1,3);
            box(gold,x,y-2,1,1);
            if(x%3===0) {
                for(let j=0;j<=(x%15===0?8:0);j+=2)
                    oval(j===8?red:x%2?'#ff7419':gold,x,y+j,2,1);
                box(light,x,y-1,1,1);
            }
        }
        for(const x of [46,61,106]) {
            const y=x===61?43:32;
            line(gold,x,0,x,y);
            oval(gold,x,y,3,3);
            box(gold,x-4,y+2,9,1);
            box(light,x-1,y+3,3,2);
            glow('#ffb434aa',x,y,10);
        }
        ctx.restore();
    }
    oval(wine,0,97,70,10);
    oval(gold,0,97,68,9);
    oval('#a31239',0,97,65,8);
    for(let i=0;i<120;i++) box(i%2?gold:'#ff6381',rand()*240-120,87+rand()*29,2,1);
});

ctx.scale(2,2);
function person(bride, step, bow) {
    ctx.save();
    if(bride) ctx.scale(-1,1);
    ctx.translate(-18+step,0);
    oval(ink,0,95,14,2);
    if(bride) {
        poly(wine,-6,59,6,59,15,95,-18,95);
        poly(red,-3,60,5,60,12,94,-10,94);
        for(let x=-13;x<=11;x+=5) {
            line('#ff5940',0,66,x,91);
            oval(gold,x,88,1,1);
        }
        box(gold,-17,92,32,2);
    } else {
        box('#ce8054',-6,76,12,18);
        box(ivory,-3,76,4,18);
        box(ivory,4,76,2,18);
        oval(wine,1,94,9,2);
        poly('#eeb26f',-6,58,6,58,10,84,-10,84);
        poly(ivory,-2,60,6,60,9,82,-4,82);
        box(gold,-10,82,20,1);
    }
    ctx.translate(round(3*bow),round(3*bow));
    oval(bride?red:ivory,0,60,7,9);
    box(gold,-6,64,13,2);
    ctx.translate(round(2*bow),round(6*bow));
    oval(ink,0,43,9,10);
    oval(skin,2,45,7,8);
    box(skin,8,46,3,2);
    oval(ink,-3,40,6,8);
    line(ink,4,43,6,42,7,43);
    if(bow>.4) line(ink,4,45,6,46,7,45);
    else box(ink,5,44,2,3);
    box('#ff6756',2,47,3,1);
    line(wine,6,49,7,50,8,49);
    if(bride) {
        poly(wine,7,35,-4,31,-10,36,-16,77,-7,76,-4,41);
        line(gold,-15,76,-9,37,-4,33,6,35,8,38);
        for(let y=41;y<75;y+=5) box(gold,-8-round((y-41)/6),y,2,1);
        line(light,-4,42,4,37,7,41);
        oval(gold,-2,48,2,2);
        box(red,8,42,1,1);
        line(gold,9,47,10,49,11,47);
    } else {
        poly(ink,0,48,5,51,9,51,7,55,2,54);
        box(wine,-9,37,4,40);
        oval(red,0,35,11,6);
        line(gold,-9,37,5,32,9,37,-6,40);
        line(light,6,35,4,27,1,25);
        oval(gold,6,36,2,2);
        box(red,6,36,1,1);
    }
    ctx.restore();
}

function ease(t) {
    return .5-.5*cos(Math.PI*clamp(t));
}

// Solve the elbow from two fixed 11-pixel bones. The hand stops at full reach.
function arm(bride, shoulder, height, x, y) {
    ctx.save();
    if(bride) ctx.scale(-1,1);
    const angle=Math.atan2(y-height,x-shoulder);
    const reach=Math.min(22,Math.hypot(x-shoulder,y-height));
    const bend= Math.acos(reach/22);
    const elbow=shoulder+11*cos(angle+bend);
    const elbowY=height+11*sin(angle+bend);
    const hand=shoulder+reach*cos(angle);
    const handY=height+reach*sin(angle);
    const cloth=bride?red:ivory;
    for(let i=0;i<=22;i++) {
        const t=Math.min(i,11)/11, u=Math.max(0,i-11)/11;
        const px=shoulder+t*(elbow-shoulder)+u*(hand-elbow);
        const py=height+t*(elbowY-height)+u*(handY-elbowY);
        oval(i>=21?skin:i>=17?(i%2?gold:wine):cloth,round(px),round(py),3,3);
    }
    ctx.restore();
    return [hand,handY];
}

function garland(x,y,width,drop) {
    for(let i=0;i<=14;i++) {
        const a=i*Math.PI/14;
        const px=round(x+width*cos(a)), py=round(y+drop*sin(a));
        oval(i%4<2?ivory:'#ed1644',px,py,2,2);
        box(i%4<2?gold:'#ff8992',px,py-1,1,1);
    }
}

function exchange(phase, bride) {
    const approach=ease(phase/1.3)-ease((phase-3.5)/1.3);
    const step=round(3*approach);
    const bow=ease((phase-.5)/1.1)-ease((phase-3.2)/1.2);
    const lift=ease(phase/1.6), lower=ease((phase-1.6)/1.4);
    const release=ease((phase-3)/1.1);
    const shoulder=-17+step;
    person(!bride,step,bow);
    person(bride,step,0);
    arm(!bride,shoulder+round(3*bow),58+round(3*bow),shoulder+10,68);
    const side=bride?-1:1;
    if(!bride && time<11.7) garland(shoulder+2,56,5,14);
    const [x,y]=arm(bride,shoulder,58,
        shoulder+11+4*lift+6*lower-11*release,62-21*lift+19*lower+7*release);
    if(phase<3) {
        garland(side*(x+3*lift-2*lower),y,4+3*lift-2*lower,14-9*lift+9*lower);
    } else if(bride || time<11.7) {
        garland(side*(15-step-4*bow),56+4*bow,5,14);
    }
}

let time=3.7;
const flowers=[];
const colors=['#ff4775','#ff9eb7','#ff8714',light];

function drawFlowers(dt) {
    for(let i=flowers.length-1;i>=0;i--) {
        const flower=flowers[i];
        flower.y+=flower.speed*dt;
        if(flower.y>119) {
            flowers.splice(i,1);
            continue;
        }
        const {y,color}=flower;
        const x=flower.x+5*sin(y/10+flower.x);
        if(flower.bloom) {
            box(color,x-2,y-1,5,3);
            box(color,x-1,y-2,3,5);
            box(gold,x,y,1,1);
        } else {
            box(color,x,y,2,1);
            box(color,x+sin(y/4),y+1,2,1);
        }
    }
}

function draw(dt) {
    time=(time+dt)%12;
    ctx.save();
    ctx.scale(.5,.5);
    mandap();
    ctx.restore();
    exchange(time%6,time<6);
    for(const x of [-105,-65,-49,49,65,105]) {
        const y=96+round(9*cos(x));
        oval('#ad4826',x,y,6,2);
        box(gold,x-6,y-1,13,1);
        glow('#ffa430ad',x,y-3,13);
        oval(light,x,y-4,1,2+round(sin(time*9+x)));
    }
    for(let i=0;i<3;i++) {
        box('#752038',-10-i*2,95+i*3,20+i*4,4);
        box(gold,-10-i*2,95+i*3,20+i*4,1);
    }
    glow('#ff8320cf',0,89,22);
    for(let x=-6;x<=6;x+=3) {
        const h=round(84+Math.abs(x)+3*sin(time*9+x));
        poly('#ff6317',x-4,95,x+2,h-4,x+4,95);
        oval(gold,x,92,3,95-h);
        oval(light,x,94,2,3);
    }
    for(let i=0;i<9;i++) box(light,5*sin(i+time),89-(i*7+time*13)%19,1,1);
    for(let i=0;i<14;i++) {
        const y=(i*31+time*11)%116;
        box(i%2?'#ff5978':'#ffb495',(i*83%155)-77+6*sin(i+y/10),y,2,1);
    }
    drawFlowers(dt);
}
const motion=animate(scene,draw);
const wish=scene.querySelector('.wish');
wish.hidden=false;
wish.onclick=()=>{
    // Keep a still scattering when motion is paused.
    if(!motion.moving) flowers.length=0;
    for(let i=0;i<100;i++) {
        flowers.push({
            x:rand()*236-118,
            y:motion.moving ? 9-rand()*60 : rand()*116,
            speed:48+rand()*30,
            color:colors[i%colors.length],
            bloom:i%4===0
        });
    }
    if(flowers.length>600) flowers.splice(0,flowers.length-600);
    draw(0);
};
