import { brush, clamp, lerp } from './pixels.js';
import { valley } from './valley.js';
import { animate } from './motion.js';
import { fight } from './fight.js';

const scene = document.querySelector('#endless-duel');
const pen = brush(scene.querySelector('canvas'));
const landscape = valley(pen);
const cats = fight(pen);
const sound = scene.querySelector('.sound');
let audible = false, sky = 0, transition;
let audio, volume;

function tone(frequency,level,decay) {
    const note = audio.createOscillator();
    const gain = audio.createGain();
    note.frequency.value = frequency;
    gain.gain.value = level;
    note.connect(gain).connect(volume);
    const start = audio.currentTime;
    if (decay) {
        gain.gain.exponentialRampToValueAtTime(.0001,start+decay);
        note.frequency.exponentialRampToValueAtTime(frequency*.45,start+decay);
        note.type = 'triangle';
    }
    note.start(start);
    if (decay) note.stop(start+decay);
}

function render(dt) {
    if (transition) {
        transition.age += dt;
        const u = clamp(transition.age/1.2);
        sky = lerp(transition.from,transition.to,u*u*(3-2*u))%36;
        if (u===1) transition = null;
    } else {
        sky = (sky+dt*.8)%36;
    }
    landscape(sky);
    const hit = cats.draw(dt);
    if (hit && audible && dt>0) {
        tone(870+Math.random()*170,.08,.2);
        tone(155,.18,.33);
    }
}

const clock = animate(scene,render,running => {
    if (audio) volume.gain.setTargetAtTime(running && audible ? 1 : 0,audio.currentTime,.025);
});

sound.hidden = !window.AudioContext;
sound.addEventListener('click',() => {
    if (!audio) {
        audio = new AudioContext();
        volume = audio.createGain();
        volume.gain.value = 0;
        volume.connect(audio.destination);
        tone(82,.028);
        tone(83,.023);
        tone(164,.01);
    }
    audio.resume();
    audible = !audible;
    sound.setAttribute('aria-pressed',audible);
    clock.sync();
});

scene.querySelector('.sky').addEventListener('click',() => {
    if (transition && clock.moving) return;
    const next = sky<9 ? 15 : sky<23 ? 27 : 36;
    if (clock.moving) transition = {from:sky,to:next,age:0};
    else {
        transition = null;
        sky = next%36;
        render(0);
    }
});
for (const [name,side] of [['tiger',1],['lion',-1]]) {
    scene.querySelector('.'+name).addEventListener('click',() => {
        cats.pounce(side,!clock.moving);
        if (!clock.moving) render(0);
    });
}

scene.querySelector('.targets').hidden = false;
