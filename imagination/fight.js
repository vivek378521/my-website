import { abs, cos, floor, lerp, max, PI, random, round, sin, tau } from './pixels.js';
import { cat } from './cats.js';

// Distance to centre, lean, blade angle, paw height, extension, jump, crouch.
const lock = [78,3,43,39,0,0,0];
const ready = [83,0,63,40,0,0,0];
const recoil = [87,-4,73,45,-1,0,1];
const brace = [84,-2,49,35,-2,0,4];
const high = [77,4,56,47,1,0,-2];
const low = [80,2,29,29,1,0,7];
const coil = [88,-5,82,31,-3,0,8];
const thrust = [71,7,22,41,6,0,3];
const sweep = [72,7,14,30,6,0,7];
const spring = [89,-5,76,28,-3,0,10];
const airborne = [77,5,20,40,2,43,0];
const landing = [70,8,18,32,5,0,9];

// Each move starts from the current stance, even when a visitor interrupts it.
// Give the two fighters different timing on the wind-up and the recovery.
const pounce = [
    [.24,spring,brace], [.53,airborne,high], [.84,landing,low],
    [.95,landing,low], [1.13,lock,brace], [1.38,ready,recoil], [1.58,ready,ready]
];
const counter = [
    [.34,coil,ready], [.51,thrust,brace], [.6,thrust,brace],
    [.84,recoil,coil], [1.03,low,sweep], [1.17,low,sweep],
    [1.45,lock,lock], [1.69,ready,recoil]
];
const flurry = [
    [.29,ready,coil], [.45,high,thrust], [.58,high,thrust],
    [.76,coil,ready], [.9,sweep,low], [1.02,sweep,low],
    [1.27,ready,recoil], [1.46,thrust,high], [1.9,lock,lock]
];
const standoff = [
    [.32,high,brace], [.64,brace,high], [.93,lock,lock], [1.24,recoil,ready],
    [1.54,ready,ready]
];

function between(a,b,u) {
    const ease = u*u*(3-2*u);
    return a.map((value,i) => {
        // Constant acceleration on the ascent and descent, carrying momentum over the apex.
        if (i===5) return lerp(value,b[i],value ? u*u : 1-(1-u)**2);
        if (i===0 && (a[5] || b[5])) return lerp(value,b[i],u);
        return lerp(value,b[i],ease);
    });
}

function pose(values,side,t) {
    const [distance,tilt,angle,h,extend,jump,crouch] = values;
    const x = -side*round(distance), lift = round(jump), lean = round(tilt);
    const breath = sin(t*tau*(side===1 ? .83 : .68));
    const bob = round(crouch+breath);
    const reach = 35+lean+round(extend), gripY = round(-h+breath);
    const gx = x+side*reach, gy = floor-lift+gripY;
    const dx = side*cos(angle*PI/180), dy = -sin(angle*PI/180);
    // Foreshorten the blade as the paw sweeps towards the viewer.
    const length = Math.min(96,(26+abs(gx))/abs(dx));
    return {side,length,x,lift,lean,bob,reach,gripY,gx,gy,dx,dy,
        color: side===1 ? '#00dfff' : '#ff174d'};
}

function contact(a,b) {
    const d = a.dx*b.dy-a.dy*b.dx;
    if (abs(d)<.001) return;
    const rx = b.gx-a.gx, ry = b.gy-a.gy;
    const u = (rx*b.dy-ry*b.dx)/d, v = (rx*a.dy-ry*a.dx)/d;
    if (u<11 || v<11 || u>a.length || v>b.length) return;
    return {x:a.gx+u*a.dx,y:a.gy+u*a.dy};
}

function blade(p,now,before) {
    const {ctx,poly,line,oval} = p;
    const {gx,gy,dx,dy,color} = now;
    const ex = gx+now.length*dx, ey = gy+now.length*dy;
    const bx = before.gx+before.length*before.dx, by = before.gy+before.length*before.dy;
    if (abs(ex-bx)+abs(ey-by)>9) poly(color+'55',gx+dx*11,gy+dy*11,bx,by,ex,ey);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.shadowColor = color;
    for (const [w,alpha] of [[13,.18],[8,.49],[6,1],[3,1]]) {
        ctx.lineWidth = w;
        ctx.globalAlpha = alpha;
        ctx.shadowBlur = w;
        ctx.strokeStyle = w===3 ? '#fff' : color;
        ctx.beginPath();
        ctx.moveTo(gx+dx*11,gy+dy*11);
        ctx.lineTo(ex,ey);
        ctx.stroke();
    }
    ctx.restore();
    for (let i=-19; i<=11; i++) {
        const x = gx+i*dx, y = gy+i*dy;
        const r = i>7 || i< -15 ? 3 : 2;
        oval('#17142e',x,y,r,r);
        line(i===10?color:i%4?'#786f93':'#f7f0df',x-dy*(r-1),y+dx*(r-1),x+dy*(r-1),y-dx*(r-1));
    }
}

function sparks({star,glow,line},point,impact) {
    if (point) {
        glow('#ffcf52ce',point.x,point.y,15);
        star('#fffedf',point.x,point.y,4);
    }
    if (!impact || impact.age>.4) return;
    const {x,y,age} = impact;
    const rand = random(25);
    for (let j=0; j<32; j++) {
        const a = rand()*tau, speed = 64+rand()*135;
        const life = age/(.17+rand()*.23);
        if (life>=1) continue;
        const d = 3+age*speed, w = (1-life)*9;
        const u = x+cos(a)*d, v = y+sin(a)*d+age*age*150;
        line(j%2?'#fff5b8':'#ffb33b',u,v,u+w*cos(a),v+w*sin(a));
    }
}

function petals({box},t) {
    const rand = random(6);
    for (let i=0; i<36; i++) {
        const a = rand()*tau+t*tau/3;
        const x = ((rand()+t/12)%1)*510-255+7*sin(a);
        const y = ((rand()+t/(i%2?9:12))%1)*201-10+4*cos(a);
        box(i%3?'#ff8d9c':'#ffcbaf',x,y,1+abs(3*sin(a)),1);
        if (i%2) box('#f25079',x-1,y+1,2,1);
    }
}

export function fight(p) {
    const {ctx,oval,glow} = p;
    let time = 0, elapsed = 0, move = standoff, leader = 1, start = [lock,lock];
    let positions = start, previous, crossed, impact, dust = [];
    const moves = [pounce,counter,flurry,standoff];

    function begin(next,side) {
        start = positions;
        move = next;
        leader = side;
        elapsed = 0;
    }

    function draw(dt) {
        time += dt;
        elapsed += dt;
        if (elapsed>=move.at(-1)[0]) {
            positions = move.at(-1).slice(1);
            if (leader===-1) positions.reverse();
            const choices = moves.filter(m => m!==move);
            begin(choices[Math.floor(Math.random()*choices.length)],-leader);
        }
        const i = move.findIndex(row => row[0]>elapsed);
        const from = i ? move[i-1] : [0,...(leader===1 ? start : [...start].reverse())];
        const to = move[i], u = (elapsed-from[0])/(to[0]-from[0]);
        positions = [between(from[1],to[1],u),between(from[2],to[2],u)];
        if (leader===-1) positions.reverse();
        const actors = positions.map((v,i) => pose(v,i ? -1 : 1,time));
        const point = contact(...actors);
        const hit = !!point && !crossed;
        crossed = !!point;
        if (impact) impact.age += dt;
        if (hit) impact = {...point,age:previous ? 0 : .09};

        actors.forEach((actor,i) => {
            const {x,lift,gx,gy,color} = actor;
            const last = previous?.[i] || actor;
            if (last.lift>0 && !lift) dust.push({x,age:0});
            oval('#120c26b8',x,floor,42-round(lift*.3),4);
            ctx.save();
            ctx.scale(1,.21);
            glow(color+'87',gx,floor/.21,49);
            ctx.restore();
            blade(p,actor,last);
            cat(p,actor,time,actors[1-i].lift);
            glow(color+'52',gx,gy,26);
        });
        for (const puff of dust) {
            puff.age += dt;
            const u = puff.age/.34;
            for (let i=0; i<12; i++) {
                const x = puff.x+(i%2 ? -1 : 1)*(17+i+u*(23+i));
                oval('#ffc3a374',x,floor-2-u*(6+i%5),round(4*(1-u)),max(0,round(2*(1-u))));
            }
        }
        dust = dust.filter(puff => puff.age<.34);
        sparks(p,point,impact);
        petals(p,time);
        previous = actors;
        return hit;
    }

    return {
        draw,
        pounce(side,still) {
            begin(pounce,side);
            if (still) {
                elapsed = .53;
                dust = [];
                impact = previous = crossed = undefined;
            }
        }
    };
}
