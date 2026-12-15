import { brush, clamp, height, width } from './pixels.js';
import { animate } from './motion.js';
import { harbor } from './harbor.js';
import { shuttle } from './shuttle.js';
import { balcony } from './balcony.js';

const scene = document.querySelector('#midnight-shuttle');
const p = brush(scene.querySelector('canvas'));
const background = harbor(p);
const ship = shuttle(p);
const foreground = balcony(p);
const wish = scene.querySelector('.wish');
let time = 3.8;
let meteor;

function shootingStar(dt) {
    if (!meteor) return;
    meteor.age += dt;
    const {age,x,y} = meteor;
    const u = age/1.08;
    if (u>=1) {
        meteor = null;
        return;
    }
    const head = x+248*(.5-u);
    const top = y+62*(u-.5);
    for (let i=0; i<56; i++) {
        p.ctx.globalAlpha = (1-i/56)*clamp(u*5)*clamp((1-u)*4);
        p.box('#b8faff',head+i,top-i*.25,1,1);
    }
    p.ctx.globalAlpha = clamp(u*5)*clamp((1-u)*4);
    p.glow('#85effffe',head,top,10);
    p.star('#fffde4',head,top,2);
    p.ctx.globalAlpha = 1;
}

function draw(dt) {
    time += dt;
    const t = time%18;
    background(time,t>=9 && t<13.5);
    shootingStar(dt);
    const shine = ship(t);
    foreground(time,shine);
}

const clock = animate(scene,draw);
wish.hidden = false;
wish.addEventListener('click',event => {
    const bounds = p.ctx.canvas.getBoundingClientRect();
    const scale = Math.max(bounds.width/width,bounds.height/height);
    const x = event.detail ? (event.clientX-bounds.left-bounds.width/2)/scale : 0;
    const y = event.detail ? (event.clientY-bounds.top)/scale : 32;
    meteor = {age:clock.moving ? 0 : .54,x:Math.min(98,Math.max(-96,x)),y:Math.min(65,Math.max(24,y))};
    if (!clock.moving) draw(0);
});
