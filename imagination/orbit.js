import { animate } from './motion.js';

const scene = document.querySelector('#levitating-yogi');
const canvas = scene.querySelector('canvas');
const {sin,cos,PI,sqrt,pow} = Math;
const turn = 2*PI;
let c = canvas.getContext('2d');
let seed = 9856;
function rand() {
    seed = seed*16807 % 2147483647;
    return seed/2147483647;
}
function ease(x) {
    x = Math.min(1,Math.max(0,x));
    return x*x*(3-2*x);
}
function layer(draw,w=1200,h=580) {
    const sheet = document.createElement('canvas');
    sheet.width=w;
    sheet.height=h;
    const prev=c;
    c=sheet.getContext('2d');
    draw();
    c=prev;
    return sheet;
}
function gradient(g,colors) {
    colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));
    return g;
}
function band(y,h,...colors) {
    return gradient(c.createLinearGradient(0,y,0,y+h),colors);
}
function rect(color,x,y,w,h) {
    c.fillStyle=color;
    c.fillRect(x,y,w,h);
}
function ellipse(color,x,y,r,b=r) {
    c.fillStyle=color;
    c.beginPath();
    c.ellipse(x,y,r,b,0,0,turn);
    c.fill();
}
function halo(color,x,y,r) {
    ellipse(gradient(c.createRadialGradient(x,y,0,x,y,r),[color,color.slice(0,7)+'00']),x,y,r);
}
function shape(color,d) {
    c.fillStyle=color;
    c.fill(new Path2D(d));
}
function stars(n,h) {
    for(let i=0;i<n;i++) {
        const x=rand()*1200,y=rand()*h;
        ellipse('#def2ff',x,y,.2+rand()**6*1.2);
        if(i%43===0) halo('#91cfff99',x,y,8);
    }
}
function ridge(y,amp,color) {
    const phase=rand()*10;
    c.beginPath();
    c.moveTo(0,580);
    for(let x=0;x<=1200;x+=2) {
        const z=x/100;
        c.lineTo(x,y+amp*(sin(z+phase)+.4*sin(z*3)+.16*cos(z*8)+rand()*.09));
    }
    c.lineTo(1200,580);
    c.fillStyle=color;
    c.fill();
}
const lake=layer(()=>{
    rect(band(0,350,'#14143d','#654784','#e58091','#ffce89'),0,0,1200,580);
    stars(340,185);
    halo('#ffb472aa',600,302,350);
    halo('#fff2be88',892,119,118);
    ellipse('#fff4ce',892,119,57);
    for(let i=0;i<230;i++) {
        const x=rand()*1200;
        ellipse('#ffd39a19',x,165+sin(x/190)*22+rand()*80,rand()*107,rand()*2);
    }
    ridge(274,40,'#a45a7f');
    ridge(307,37,'#633e70');
    ridge(323,22,'#352959');
    rect(band(342,238,'#ffb58f','#754777','#201738'),0,342,1200,238);
    for(let i=0;i<2300;i++) {
        const y=342+rand()*210;
        ellipse(i%2?'#39265435':'#ffe6b542',rand()*1200,y,rand()*34,.25+rand());
    }
    for(const side of [1,-1]) {
        c.save();
        if(side<0){c.translate(1200,0);c.scale(-1,1);}
        for(let i=0;i<180;i++) {
            const x=rand()*385,h=(1-x/390)**2*(80+rand()*285);
            rect('#171633',x,350-h,2,h+8);
            for(let j=0;j<18;j++) {
                const a=h*(j+1)/18,w=a*(.09+rand()*.13),y=350-h+a;
                shape('#171633',`M${x} ${y-h*.17}l${w} ${h*.19}l${-w} -4l${-w} 5Z`);
            }
        }
        shape('#171633','M0 345L400 351L444 356L0 382Z');
        c.restore();
    }
    shape('#17132d','M0 486L274 459L380 462L462 425L520 417H685L751 429L805 462L1200 480V580H0Z');
    shape('#503054','M377 464L462 425L520 416H685L751 429L652 426L559 442L470 438Z');
    shape('#ac5770','M464 425L520 416H685L722 423L544 420Z');
});

// Shade a globe with a directional light and layered terrain and cloud noise.
const grid=Float32Array.from({length:65536},rand);
function noise(x,y) {
    const i=Math.floor(x),j=Math.floor(y);
    const a=ease(x-i),b=ease(y-j);
    const row=k=>grid[(i+k*256)&65535]*(1-a)+grid[(i+1+k*256)&65535]*a;
    return row(j)*(1-b)+row(j+1)*b;
}
function field(x,y) {
    let f=0;
    for(let k=1;k<=64;k*=2) f+=(noise(x*k,y*k)-.5)/k**.72;
    return f;
}
const space=layer(()=>{
    rect(band(0,400,'#020419','#101938'),0,0,1200,580);
    stars(1450,391);
    halo('#398aff88',309,159,184);
    const globe=c.getImageData(197,47,224,224);
    for(let i=0;i<224*224;i++) {
        const x=(i%224-112)/111,y=(Math.floor(i/224)-112)/111;
        const z=sqrt(1-x*x-y*y);
        if(!z) continue;
        const u=3*Math.atan2(x,z)+11,v=3*Math.asin(y)+8;
        const land=field(u,v)>.12;
        const cloud=ease((field(u+30,v*2+sin(u*2))+.01)*2.5);
        const light=Math.max(0,.76*x-.48*y+.5*z);
        const rim=(1-z)**3;
        const rgb=land?[71,146,126]:[12,87,188];
        rgb.forEach((value,k)=>{
            globe.data[i*4+k]=[4,9,30][k]+light*(value*(1-cloud)+245*cloud+rim*240)+rim*[22,80,150][k];
        });
        globe.data[i*4+3]=255;
    }
    c.putImageData(globe,197,47);
    ridge(357,29,'#545a78');
    ridge(377,23,'#888da8');
    rect(band(384,196,'#c3c4d4','#777b99','#303550'),0,384,1200,196);
    for(let i=0;i<12000;i++) {
        const y=385+rand()*195;
        ellipse(i%2?'#25274436':'#ffffff50',rand()*1200,y,rand()*(y-355)*.021,.6);
    }
    for(let i=0;i<150;i++) {
        const x=rand()*1200,y=386+rand()*165,r=(y-370)*rand()**3*.53+2;
        if(Math.abs(x-600)<105 && y<458) continue;
        ellipse('#d7d7e5',x,y,r,r*.21);
        ellipse('#454961',x,y-r*.035,r*.95,r*.17);
        ellipse('#9396af',x-r*.23,y,r*.62,r*.13);
    }
});

// Back view, with the hands resting on the knees.
const body=layer(()=>{
    c.translate(120,182);
    const ink='#160f28';
    c.strokeStyle='#ffcd89';
    c.lineWidth=2;
    const outline=new Path2D('M-51 0 Q-86 0 -82 -22 Q-79 -37 -57 -31 L-45 -28 L-32 -43 L-34 -73 Q-39 -56 -55 -41 L-69 -34 L-80 -36 Q-87 -44 -82 -44 L-76 -40 Q-71 -49 -66 -44 L-59 -49 Q-47 -68 -44 -91 Q-43 -105 -26 -108 Q-8 -111 -11 -123 Q-24 -133 -20 -150 Q-18 -164 0 -164 Q18 -164 20 -150 Q24 -133 11 -123 Q8 -111 26 -108 Q43 -105 44 -91 Q47 -68 59 -49 L66 -44 Q71 -49 76 -40 L82 -44 Q87 -44 80 -36 L69 -34 L55 -41 Q39 -56 34 -73 L32 -43 L45 -28 L57 -31 Q79 -37 82 -22 Q86 0 51 0Z');
    c.stroke(outline);
    c.fillStyle=ink;
    c.fill(outline);
    ellipse(ink,0,-169,12,11);
    ellipse('#f5a351',0,-161,10,1.5);
    shape(band(-110,110,'#ffac55','#d74730','#481739'),'M-44 -90Q-43 -108 -22 -108Q-5 -77 33 -68L32 -43L47 -25Q20 -2 -39 -8L-31 -44Z');
    shape('#8d2340','M-35 -94Q-12 -62 32 -60Q-9 -52 -35 -94M-30 -73Q-13 -39 34 -40Q-16 -31 -30 -73M-31 -37Q0 -12 40 -31Q6 -6 -31 -23Z');
    shape('#ffbc60','M-44 -90Q-44 -109 -22 -108Q-39 -101 -39 -72Z');
    shape('#50203b','M-80 -19Q-79 -39 -51 -27L-23 -13Q-75 -35 -80 -19M80 -19Q79 -39 51 -27L23 -13Q75 -35 80 -19');
},240,190);
const rgba=body.getContext('2d').getImageData(0,0,240,190).data;
const sparks=[];
for(let y=0;y<182;y+=3) for(let x=0;x<240;x+=3) {
    if(rgba[(y*240+x)*4+3]>100)
        sparks.push({x:x-120,y:y-182,delay:y/340+rand()*.13,angle:rand()*turn,r:60+rand()*320});
}
const dust=Array.from({length:80},()=>[rand()*1200,rand()*480,rand()*turn]);
let time=0;
function draw(dt) {
    time=(time+dt)%20;
    const t=time;
    const lunar=ease((t-8)/1.6)-ease((t-18)/1.6);
    c.drawImage(lake,0,0);
    if(lunar) {
        c.globalAlpha=lunar;
        c.drawImage(space,0,0);
        c.globalAlpha=1;
    }
    for(const [x,y,a] of dust) {
        c.globalAlpha=.45+.4*sin(t*PI+a);
        if(y>342 && y<416 && !lunar) ellipse('#ffdf9f',x+sin(t*PI+a)*9,y,14,.9);
        else ellipse('#fff6cd',x+sin(t*PI/5+a)*12,y+cos(t*PI/2+a)*8,1.5);
    }
    c.globalAlpha=1;
    const lift=ease((t-2)/3.4)-ease((t-12)/2.5);
    const scatter=ease((t-5.6)/2.2)-ease((t-9.8)/2.1);
    const presence=1-ease((t-16.8)/1.2)+ease((t-19)/1);
    const y=420-lift*(124+5*sin(t*PI));
    c.save();
    c.globalAlpha=presence*(1-scatter);
    ellipse('#0e0b2277',600-35*lunar,422,93-44*lift,9-4*lift);
    halo('#ffbc6077',600,y-84,148+lift*50);
    for(let i=0;i<3;i++) {
        c.strokeStyle=['#ffe69ac9','#ffe69a88','#ffe69a44'][i];
        c.lineWidth=i===0?2:1;
        c.beginPath();
        c.arc(600,y-140,46+i*9+lift*15+sin(t*PI)*2,0,turn);
        c.stroke();
    }
    c.restore();
    c.save();
    c.translate(600,y);
    c.scale(1,1+.012*sin(t*PI/2));
    if(scatter<1) {
        c.save();
        c.globalAlpha=presence;
        c.beginPath();
        c.rect(-120,-182+scatter*220,240,190);
        c.clip();
        c.drawImage(body,-120,-182);
        c.restore();
    }
    if(scatter>0 && scatter<1) {
        for(const s of sparks) {
            const u=ease((scatter-s.delay)/.36);
            if(u<=0 || u>=1) continue;
            const a=s.angle+u*2;
            const x=s.x+cos(a)*u*s.r, py=s.y+u*(sin(a)*s.r-100);
            c.globalAlpha=1-u*u;
            rect(s.r>220?'#fffbd6':'#ffb749',x,py,3,3);
        }
    }
    c.restore();
    const flash=Math.sin(lunar*PI);
    if(flash>0) {
        halo('#fff4cd',600,220,flash*580);
        c.globalAlpha=flash;
        for(const [x,y] of dust) {
            c.strokeStyle='#fff3dbbb';
            c.beginPath();
            c.moveTo(x,y);
            c.lineTo(x+(x-600)*flash*.32,y+(y-220)*flash*.32);
            c.stroke();
        }
        c.globalAlpha=1;
    }
}
animate(scene,draw);
const skip=scene.querySelector('.wish');
skip.hidden=false;
skip.addEventListener('click',()=>{
    time=[4.9,7.9,10.9,14.6].find(mark=>mark>time)??0;
    draw(0);
});
