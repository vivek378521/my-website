// Late-night studio. All positions are in pixels relative to the centre of the desk.
(() => {
    const canvas = document.querySelector('.dance-scene');
    const screen = canvas.getContext('2d');
    if (!screen) return;
    const hero = canvas.closest('.hero');
    const controls = hero.querySelector('.scene-controls');
    const pause = controls.querySelector('.motion');
    const music = controls.querySelector('.music');
    const add = controls.querySelector('.invite');
    const choose = controls.querySelector('.choose-animal');
    const picker = controls.querySelector('#animals');
    const clear = controls.querySelector('.clear-floor');
    const status = hero.querySelector('.dance-status');
    const studio = document.querySelector('#studio');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const ink = '#100f24', edge = '#302042', gold = '#ffbf80';
    const { sin, cos, PI, round, floor, abs, min, max } = Math;
    const height = 258;
    // Twice the logical resolution keeps single-pixel eyes and outlines
    // intact even on the smallest dancers at the back of the floor.
    const resolution = 2;
    const rows = [169,181,196,213,233,height];
    let width, center, left, right, background, desk, grid, tiles;
    // One dance unit spans two beats. Keep the animation and audio on the same clock.
    const bpm = 96, speed = bpm/120;
    let time = 0, last, frame, visible = true, playing = !reduced.matches;
    let hoverTile = null;
    let updateStudio;

    // Integer scan lines keep the sprites crisp on fractional display scales.
    function brush(ctx) {
        function rect(x,y,w,h,color) {
            ctx.fillStyle = color;
            ctx.fillRect(round(x),round(y),w,h);
        }
        function line(color, x,y, ...points) {
            for (let i=0; i<points.length; i+=2) {
                const dx = points[i]-x, dy = points[i+1]-y;
                const steps = max(1,abs(dx),abs(dy));
                for (let s=0; s<=steps; s++) rect(x+dx*s/steps,y+dy*s/steps,1,1,color);
                x += dx;
                y += dy;
            }
        }
        function poly(color,...p) {
            const ys = p.filter((_,i) => i%2);
            const bottom = max(...ys);
            for (let y=min(...ys); y<bottom; y++) {
                const cuts = [];
                for (let i=0,j=p.length-2; i<p.length; j=i,i+=2) {
                    const a = p[i+1], b = p[j+1];
                    if ((a>y) !== (b>y)) cuts.push(round(p[i]+(p[j]-p[i])*(y-a)/(b-a)));
                }
                cuts.sort((a,b) => a-b);
                for (let i=0; i<cuts.length; i+=2) rect(cuts[i],y,cuts[i+1]-cuts[i],1,color);
            }
        }
        function oval(x,y,rx,ry,color) {
            for (let dy=-ry; dy<=ry; dy++) {
                const span = round(rx*Math.sqrt(1-(dy/(ry+.25))**2));
                rect(x-span,y+dy,span*2+1,1,color);
            }
        }
        function glow(x,y,r,color) {
            const g = ctx.createRadialGradient(x,y,0,x,y,r);
            g.addColorStop(0,color);
            g.addColorStop(1,color.slice(0,7)+'00');
            rect(x-r,y-r,r*2,r*2,g);
        }
        function gradient(y,h,...colors) {
            const g = ctx.createLinearGradient(0,y,0,y+h);
            colors.forEach((c,i) => g.addColorStop(i/(colors.length-1),c));
            return g;
        }
        function star(x,y,c) {
            rect(x-1,y,3,1,c);
            rect(x,y-2,1,5,c);
        }
        return {rect,line,poly,oval,glow,gradient,star};
    }

    function cache(draw) {
        const layer = document.createElement('canvas');
        layer.width = width;
        layer.height = height;
        const ctx = layer.getContext('2d');
        ctx.translate(center,0);
        draw(brush(ctx));
        return layer;
    }

    const lamps = [];
    function skylineMotion({rect,star},t) {
        for (const [x,y,phase] of lamps) {
            const dim = (t+phase)%19;
            if (dim<5) rect(x,y,2,2,'#252047');
        }
        // Keep each trail behind the window frame.
        const plane=round((t%39)*10)-190;
        if (plane<185) {
            for (let i=0;i<7;i++) {
                const x=plane-i;
                if ((x+215)%110<7) continue;
                rect(x,32-floor(plane/19),1,1,i===0?'#ffad98':i===2?'#ffefda':'#fff0bc40');
            }
        }
        const streak=(t+19)%31;
        if (streak<.56) {
            const x=round(98-streak*119), y=round(7+streak*55);
            for (let i=0;i<14;i++) rect(x+i,y-round(i*.46),1,1,'rgba(255,230,206,'+(.68-i*.048)+')');
            if (streak<.32) star(x,y,'#fff2d0');
        }
    }

    function city({rect,line,poly,oval,glow,gradient,star}) {
        lamps.length=0;
        let seed = 818;
        const rand = n => floor((seed = seed*16807 % 2147483647)/2147483647*n);
        rect(left,0,width,170,gradient(0,108,'#121337','#373276','#81539c','#ec8390','#ffbb81'));
        for (let i=0; i<width/2; i++) {
            const x = left+rand(width), y = rand(76);
            if (i%21 === 0) star(x,y,'#ffeacd');
            else rect(x,y,1,1,['#ffffff55','#fff6ceaa','#ffddc944'][i%3]);
        }
        glow(-43,44,74,'#ffad8260');
        glow(-43,44,31,'#ffcb8470');
        oval(-43,44,15,15,gradient(29,30,'#fff9d0','#ffe1ad','#ffa985'));
        for (let i=0;i<26;i++) {
            const x = left+rand(width), y = 37+rand(50);
            if (x < -23 && x > -144 && y<55) continue;
            const length = 14+rand(45);
            for (let j=0;j<8;j++) rect(x+rand(length),y-rand(4),5+rand(24),1+rand(3),'#6b49854a');
            rect(x+9,y+2,length,1,'#ffc69d66');
        }
        rect(-72,51,23,1,'#ffbd9e');
        rect(-36,54,26,1,'#ffbb97');
        rect(-33,56,36,1,'#ffa890');
        const towers=[[-133,57],[-113,77],[61,64],[127,46]];
        // Silhouettes, rooftop details and lit apartment windows.
        for (let i=0;i<3;i++) {
            const wall = ['#895480','#503768','#252047'][i];
            for (let x=left; x<right;) {
                const w = 8+i*5+rand(13), y = 78+i*15+rand(26);
                rect(x,y,w,150-y,wall);
                rect(x,y,2,150-y,'#ff9f9235');
                rect(x+2,y-3,w-6,3,wall);
                if (rand(3)===0) rect(x+4,y-10,1,10,wall);
                for (let u=3;u<w-1;u+=4) {
                    for (let v=y+3;v<141;v+=5) {
                        if (rand(4)) continue;
                        const column=x+u;
                        const pane=((column-5)%110+110)%110;
                        if (i===2 && v<130 && (column+3*v)%7===0 && pane>=7 && pane<109 &&
                            !towers.some(([start])=>column>=start-1 && column<start+15)) {
                            lamps.push([column,v,abs(column+v)%19]);
                        }
                        rect(x+u,v,2,2,['#ffcc8d','#fc918e','#c79ccc','#ffdfaa'][rand(4)]);
                    }
                }
                x+=w+rand(3);
            }
        }
        for (const [x,y] of towers) {
            const antenna=x===61 ? 11 : 18;
            rect(x+6,y-antenna,1,antenna+1,'#362756');
            rect(x+6,y-antenna,1,2,'#ff8684');
            rect(x+3,y-5,8,6,'#453066');
            rect(x,y,15,127-y,'#3a2b5c');
            rect(x+10,y,5,125-y,'#261f48');
            for (let j=y+2;j<118;j+=4) {
                rect(x+1,j,8,1,rand(4)?'#8b5982':'#ffc38c');
                if (!rand(3)) rect(x+11,j,2,1,'#f6928d');
            }
        }
        for (let x=5-110* Math.ceil((5-left)/110); x<right; x+=110) {
            rect(x,0,6,144,ink);
            rect(x,0,1,143,'#5e3b61');
            rect(x+6,0,1,143,'#fe9f803a');
        }
        rect(left,134,width,38,gradient(134,38,'#342349',ink,'#211834'));
        rect(left,133,width,2,'#754565');
        rect(left,137,width,3,ink);
        // Festoon lights sweeping across the glass.
        for (let x=left; x<right; x++) {
            const y = round(17-((x+52)/27)**2);
            if (y<0) continue;
            rect(x,y,1,1,ink);
            if ((x+7)%19) continue;
            const h = 3+rand(5);
            rect(x,y,1,h,ink);
            rect(x-1,y+h-1,3,2,edge);
            glow(x,y+h+2,11,'#ff916ec0');
            oval(x,y+h+2,1,2,'#ffb778');
            rect(x,y+h+1,1,3,'#fffbd2');
        }
        // A trailing plant at the edge of the window.
        for (let i=0;i<21;i++) {
            const x=81+rand(70), h=10+rand(49);
            line(ink,x,0,x-4,h);
            for (let j=0;j<h;j+=4) {
                const u=x-round(4*j/h), d=rand(2)?1:-1;
                poly(['#15132e','#271d43','#51305a'][rand(3)],u,j,u+d*4,j-1,u+d*6,j+5,u+d*2,j+4);
            }
        }
    }

    function discoBall({rect,oval,glow,star,gradient},t,showFloor) {
        const x=63, y=32;
        const angle=(t%4)*PI/2; // One rotation per eight beats.
        rect(x-1,0,2,y-13,ink);
        rect(x,0,1,y-13,'#967db1');
        glow(x,y,31,'#aba1ff80');
        rect(x-3,y-16,7,4,ink);
        rect(x-2,y-15,5,2,'#8679b7');
        rect(x-1,y-15,1,2,'#ffe3be');
        oval(x,y,14,14,ink);
        oval(x,y,13,13,gradient(y-13,26,'#b5a4da','#62549a','#392d65'));

        // Project the mirror edges around each latitude so the tiles narrow
        // toward the silhouette and the highlights travel across the glass.
        const silver=['#655898','#8078c0','#a9a5ea','#a4dfff','#defaff','#fffdf3'];
        const rose=['#805189','#c47aba','#f59fbc','#ffcfbf','#ffecca','#fffdf3'];
        const step=PI/8;
        for (let row=-3;row<=3;row++) {
            const v=row*4, span=round(Math.sqrt(169-v*v));
            const h=abs(row)===3?2:3;
            for (let i=0;i<16;i++) {
                const a=(angle+i*step+PI)%(2*PI)-PI;
                if (abs(a)>=PI/2+step/2) continue;
                const l=round(span*sin(max(-PI/2,a-step/2)));
                const r=round(span*sin(min(PI/2,a+step/2)));
                if (r-l<2) continue;
                const light=2.3+1.5*cos(a+.6)-row*.55+sin(i*7+row*5)*1.4;
                const palette=sin(i*3+row*2)>.5 ? rose : silver;
                rect(x+l+1,y+v-1,r-l-1,h,palette[max(0,min(5,floor(light)))]);
            }
        }
        for (const d of [-1,1]) {
            const u=x+d*10, v=y+d*7;
            const shine=(1+d*cos(2*angle))/2;
            glow(u,v,10,'#fff4dca0');
            star(u,v,'#fffbe3');
            if (shine>.5) {
                const r=round(4*shine);
                rect(u-r,v,r*2+1,1,'#fffbe3');
                rect(u,v-r-1,1,r*2+3,'#ffffff');
            }
        }
        if (!showFloor) return;
        // Reflections trace shallow ellipses on the floor behind the dancers.
        const colors=['#9beaff','#ffd6a8','#ffa5d8','#c2b0ff'];
        const count=min(32,round(width/22));
        for (let i=0;i<count;i++) {
            const a=angle+i*2.4;
            const u=left+(i+.5)*width/count+(24+i%3*9)*cos(a);
            const v=210+(14+i%5*5)*sin(a);
            const color=colors[i%4];
            glow(u,v,7,color+'40');
            oval(u,v,2+i%3,1,color+'99');
        }
    }

    function furniture({rect,line,poly,oval,glow,gradient}) {
        // Leaves catch the sunset along their upper edge.
        for (const [x,y,d] of [[86,143,1],[-101,116,.48]]) {
            for (let i=0;i<11;i++) {
                const u=x+round(sin(i*2.4)*d*21), v=y-round((32+cos(i*5)*22)*d);
                line('#172238',x,y,u,v);
                const sign = u>x?1:-1;
                poly('#10303b',u,v,u-sign*8,v+4,u-sign*6,v+13,u,v+8);
                line('#438679',u,v,u-sign*5,v+5);
                line('#235661',u,v+2,u-sign*6,v+10);
            }
        }
        poly(ink,72,142,101,142,98,171,76,171);
        poly('#75425c',74,144,99,144,96,169,78,169);
        poly('#462d4b',84,144,99,144,96,169,86,169);
        rect(72,142,29,4,'#93516a');
        rect(72,142,27,1,'#ffb483');
        rect(-108,113,15,12,'#80415b');
        rect(-108,113,15,2,'#f58f69');
        for (const x of [-103,59]) {
            rect(x,128,7,44,ink);
            rect(x+1,131,2,37,'#603451');
        }
        rect(-112,123,185,10,ink);
        rect(-112,123,185,2,'#ffb379');
        rect(-112,125,185,4,gradient(125,4,'#c6614e','#73344a'));
        rect(-111,131,181,1,'#482341');
        // Desktop tower, deck and power cable.
        rect(-88,134,24,37,ink);
        rect(-86,135,13,33,'#312440');
        rect(-85,138,11,2,ink);
        rect(-77,143,2,1,gold);
        for(const y of [150,161]) {
            oval(-80,y,4,4,'#b95c84');
            oval(-80,y,3,3,ink);
        }
        line(ink,-61,132,-58,152,-50,158,-44,158,-35,154,-29,130);
        line(ink,-53,132,-51,145,-48,149,-40,149,-36,134);
        // Wide monitor and keyboard.
        glow(-36,92,56,'#81dbff88');
        rect(-45,111,9,10,edge);
        rect(-44,111,3,10,'#98618a');
        rect(-54,120,26,3,ink);
        rect(-53,120,21,1,'#d18992');
        rect(-79,65,76,48,ink);
        rect(-78,64,74,1,'#ffc790');
        rect(-79,65,1,46,'#a35969');
        rect(-76,68,70,40,gradient(68,40,'#202042','#363465'));
        rect(-76,68,70,4,'#64567f');
        for(let i=0;i<3;i++) rect(-74+i*3,69,2,2,['#ff8f85','#ffda93','#84edc7'][i]);
        rect(-74,75,10,30,'#201e43');
        for(let i=0;i<8;i++) rect(-73,77+i*3,4+i%4,1,'#645d91');
        rect(-10,110,2,1,'#68ffc9');
        rect(-38,121,38,4,ink);
        for(let i=0;i<12;i++) rect(-37+i*3,121,2,2,'#9e85a8');
        // Stack of books and a small speaker.
        for(let i=0;i<3;i++) {
            rect(48+i*2,119-i*4,19,4,['#544487','#bd6756','#386477'][i]);
            rect(50+i*2,120-i*4,15,2,'#df9f83');
        }
        rect(51,87,17,24,ink);
        rect(52,88,14,22,'#34263e');
        oval(59,101,5,5,ink);
        oval(59,101,3,3,'#985576');
        oval(59,101,2,2,ink);
        oval(59,92,2,2,ink);
    }

    function computer({line,rect,glow},t) {
        const colors = ['#f599c9','#8de5e2','#dac0ff','#ffca8f'];
        for (let i=0;i<9;i++) {
            const x = -60+[0,4,8,8,4,0,4,4,0][i], y=76+3*i;
            rect(x,y,6+i%3,1,colors[i%4]);
            rect(x+10,y,5+(i*11)%19,1,colors[(i+1)%4]);
        }
        const end = -59+floor(t*12)%24;
        rect(-60,104,end+60,1,'#99e9ff');
        rect(end+2,103,1,3,'#fff9cb');
        for(let i=0;i<6;i++) {
            const h=round(3+2*sin(t*PI*4+i));
            rect(-25+i*3,105-h,2,h,'#ef94b2');
        }
        glow(-38,91,42,'#839aff26');
    }

    function mug(ctx,{rect,line},t,lift) {
        ctx.save();
        ctx.translate(round(-42+47*lift),round(112-26*lift-5*sin(PI*lift)));
        ctx.rotate(.32*lift);
        rect(-2,3,6,6,'#ffb070');
        rect(0,4,3,3,edge);
        rect(-10,1,10,10,'#d57054');
        rect(-10,2,3,8,'#ffd49a');
        rect(-10,0,10,2,'#ffe4b1');
        if (!lift) for (let i=0;i<2;i++) {
            const y=-3-floor((t*9+i*6)%12), x=round(-5+sin(t*PI+i)*2);
            line('#ffeac880',x,y,x+1,y-2,x,y-4);
        }
        ctx.restore();
    }

    function programmer(ctx,b,t) {
        const {rect,line,poly,oval,glow}=b;
        const shadow='#893954', orange='#ed7449', sun='#ffb565';
        const beat = t*PI*2;
        const cycle=t%42;
        const pose=(at,hold)=>.5+.5*cos(PI*min(1,max(0,abs(cycle-at)-hold)/.76));
        const adjust=pose(8,.38), reach=pose(21,1.32), sip=pose(21,.55), stretch=pose(35,.55);
        const idle=adjust+reach+stretch;
        mug(ctx,b,t,sip);
        // Bent knees, trainers and chair base.
        poly(ink,-24,133,32,132,32,151,-8,151,-15,170,-29,170);
        poly('#313051',-22,135,15,135,9,144,-14,147,-24,163);
        poly('#494168',-22,135,10,135,-17,140,-23,151);
        poly(ink,-36,167,-25,162,-14,163,-13,173,-37,173);
        rect(-36,171,22,2,'#d79081');
        rect(19,148,7,18,ink);
        rect(20,153,2,9,'#57345a');
        poly(ink,21,161,44,168,44,171,1,171,1,168);
        for (const x of [3,22,42]) oval(x,172,3,2,ink);

        // Neck, sweatshirt and hood.
        poly(ink,13,80,37,78,37,88,49,97,43,139,4,139,3,105,12,95);
        poly('#b75249',15,80,32,84,33,95,21,103,16,97);
        poly(shadow,12,95,23,92,40,95,45,110,38,137,5,137,4,105);
        poly(orange,11,96,21,96,32,110,26,127,6,132,4,106);
        poly('#af4550',18,93,29,87,42,88,50,96,45,111,28,106);
        poly(orange,18,93,29,87,42,88,48,94,42,100,32,101);
        line(sun,18,93,28,87,42,88,47,93);
        line('#72314c',25,94,38,96,43,94);
        // Two wrists alternate on the keys.
        for(let i=0;i<2;i++) {
            if (i && idle) break;
            const x=-33+13*i, y=117+round(1.2*(1-idle)*sin(beat*2+i*PI))+2*i;
            poly(ink,x-2,y+5,x+1,y,x+8,y-2,x+14,y+1,x+13,y+6);
            poly('#f69664',x,y+4,x+2,y,x+7,y-1,x+13,y+2,x+12,y+5);
            line('#ffdfae',x,y+3,x+3,y,x+8,y);
            rect(x+3,y+3,1,2,shadow);
            if (!i) {
                poly(ink,x+9,y-1,8,110,9,124,x+9,y+6);
                poly('#bc4b49',x+10,y,7,111,8,122,x+10,y+5);
                line(orange,x+10,y,6,111);
            }
        }
        if (!idle) {
            poly(ink,-10,116,4,116,8,102,15,98,24,102,20,126,14,132,-10,127);
            poly(orange,-8,117,6,117,9,104,15,100,22,103,18,126,13,130,-8,126);
            poly(shadow,-8,124,12,124,17,119,21,105,18,126,13,130,-8,126);
            line(sun,-8,117,5,117,9,104,14,100,19,101);
            line('#ae4148',4,118,9,120,6,116,11,117);
            rect(-9,117,3,9,'#a34447');
        }
        line(ink,9,124,27,124,27,140);
        rect(7,123,23,4,ink);
        rect(8,123,17,1,'#835379');

        // Profile, loose hair, glasses and headphones nod together.
        ctx.save();
        ctx.translate(round(.7*(1-idle)*sin(beat-PI/3)+4*stretch),round((1-idle)*1.25*sin(beat)-3*stretch));
        poly(ink,3,60,31,58,38,83,23,89,12,94,6,92,5,84,1,83,4,76);
        poly('#dc7259',5,62,32,64,28,81,21,87,12,92,7,91,6,83,3,82,6,76);
        poly('#ffac72',5,65,14,74,12,84,16,89,9,91,7,89,6,83,3,82,6,76);
        line('#ffe5bf',5,72,5,78,2,82,6,83,7,90,11,92);
        rect(6,85,4,1,'#9b4947');
        poly(ink,-1,66,4,58,0,58,10,52,8,48,17,50,25,45,24,49,34,48,43,54,48,53,46,58,52,65,48,65,51,75,47,73,45,82,40,87,39,83,34,89,32,84,19,80,15,69,11,73,10,67,3,73,4,67);
        poly('#392340',1,65,10,55,6,56,17,51,22,50,13,58,17,57,10,64,10,60);
        poly('#312342',33,52,42,55,44,60,48,63,42,62,45,69,38,66);
        line(gold,0,65,5,58,2,58,12,52,10,49,18,51,24,46);
        line('#fa886a',36,50,43,55,47,54,46,58,50,64);
        rect(3,74,10,1,ink);
        rect(4,75,2,5,ink);
        rect(6,79,5,1,ink);
        line(ink,11,79,13,75,23,73);
        rect(6,75,6,2,'#99e9fd');
        rect(7,77,2,2,'#473045');
        oval(27,76,10,11,ink);
        oval(28,76,8,9,'#654364');
        oval(29,76,7,8,'#352944');
        oval(29,76,5,6,'#fe995f');
        oval(29,76,4,5,ink);
        line(gold,28,78,31,75,29,75,31,73);
        poly('#16132d',9,53,14,48,23,46,30,48,35,55,35,68,28,68,29,56,25,52,19,50);
        line('#845374',10,53,16,48,24,47,30,49,34,55,34,67);
        line('#cc7a77',17,48,24,47,29,49);
        line('#654058',27,52,30,56,30,66);
        glow(7,80,17,'#74dfff40');
        ctx.restore();

        if (idle) {
            // Lift the near hand, keeping the upper sleeve anchored at the shoulder.
            const x=round(-14+43*adjust-25*reach+47*sip+17*stretch);
            const y=round(121-44*adjust-3*reach-26*sip-5*sin(PI*sip)-80*stretch);
            const elbow=round(10-22*reach+25*sip+24*adjust-21*stretch);
            const joint=round(125-23*adjust-11*sip-51*stretch);
            for (const [radius,color] of [[8,ink],[6,orange]]) {
                for (const [ax,ay,bx,by] of [[15,106,elbow,joint],[elbow,joint,x,y]]) {
                    const scale=radius/Math.hypot(bx-ax,by-ay);
                    const dx=round((ay-by)*scale), dy=round((bx-ax)*scale);
                    poly(color,ax+dx,ay+dy,bx+dx,by+dy,bx-dx,by-dy,ax-dx,ay-dy);
                    oval(ax,ay,radius,radius,color);
                    oval(bx,by,radius,radius,color);
                }
            }
            line(sun,elbow-4,joint-3,x-4,y-2);
            oval(x,y,6,6,ink);
            oval(x,y,5,5,'#f69664');
            line('#ffdfae',x-4,y,x-3,y-3,x+2,y-4);
        }

        // Padded chair back.
        poly(ink,22,104,26,100,52,100,56,105,49,142,45,151,1,151,-1,143,4,138,19,138);
        poly('#39304d',24,105,28,102,51,102,54,106,48,136,42,142,20,140);
        poly('#211c39',29,105,51,105,47,133,43,139,24,138);
        line('#995b72',23,118,25,105,28,102,50,102);
        line('#57405f',1,144,8,143,43,143,47,141);
        rect(36,111,9,2,'#493452');
    }

    // Each routine gets one turn of phase per two beats. Hand and foot positions
    // are [reach outwards, lift] in pixels, mirrored by side (-1 left, 1 right).
    function animal(name,fur,shade,cream,dance,pose) {
        return {name,fur,shade,cream,dance,pose};
    }
    const cast = [
        animal('Cat','#ffb274','#d46a4d','#fff1d6','Disco point',p=>{
            const point=cos(p), step=abs(point);
            return {
                lean:-2*point, look:-point, dip:3*(1-step),
                hand:d=>[11+8*max(0,d*point),-5+19*max(0,d*point)],
                foot:d=>[5+5*max(0,d*point),3*max(0,d*sin(p))]
            };
        }),
        animal('Frog','#91de90','#43a993','#e2ffb5','Star jump',p=>{
            const star=max(0,sin(p));
            return {
                hop:12*star, dip:4*max(0,-sin(p)),
                hand:()=>[10+5*star,-6+18*star], foot:()=>[3+9*star,4*star]
            };
        }),
        animal('Bunny','#ffede0','#df9ca9','#fff9e3','Hop and spin',p=>{
            // Turn once on the first high hop of each four-beat bar.
            const hop=abs(sin(p)), beat=p%(4*PI);
            const turn=beat<PI ? 2*beat : 0;
            const reach=abs(cos(turn));
            return {
                turn, slide:4*cos(p), hop:hop*(7+3*sin(p)), nod:2*(1-hop),
                hand:()=>[(10+4*hop)*reach,-4+9*hop], foot:()=>[4*reach,3*hop]
            };
        }),
        animal('Penguin','#494866','#26243e','#fff3d5','Shuffle',p=>({
            slide:6*sin(p), lean:2*cos(p), look:-3*sin(p),
            hand:d=>[12,6*d*cos(p)-2], foot:d=>[6-3*d*sin(p),3*max(0,d*cos(p))]
        })),
        animal('Fox','#fd7751','#ae4053','#ffedcb','Can-can',p=>{
            const kick=sin(p)**3;
            return {
                lean:-3*kick, hop:2*abs(cos(p)),
                hand:d=>[14,2-7*d*kick], foot:d=>[5+10*max(0,d*kick),11*max(0,d*kick)]
            };
        }),
        animal('Panda','#fff6e2','#39324b','#fff6e2','Clap',p=>{
            const clap=abs(cos(p))**4;
            return {
                lean:3*sin(p), dip:3*clap, front:true,
                hand:()=>[13-11*clap,2-5*clap], foot:d=>[5,3*max(0,-d*sin(p))]
            };
        }),
        animal('Bear','#b97658','#84425a','#ffcc88','Robot',p=>{
            const lock=x=>max(-1,min(1,4*x));
            const turn=lock(sin(p)), arms=lock(cos(p));
            return {
                lean:3*turn, look:3*arms, nod:2*lock(sin(2*p)),
                elbow:()=>[13,0], hand:d=>[13,9*d*arms], foot:d=>[6,4*max(0,-d*turn)]
            };
        }),
        animal('Koala','#b9b3de','#766798','#ffdae1','Side sway',p=>({
            lean:4*sin(p/2), look:3*sin(p/2-.6), dip:2*abs(cos(p/2)),
            hand:d=>[13+3*d*sin(p/2),5+6*d*sin(p/2)], foot:()=>[6,0]
        })),
        animal('Duck','#ffdb78','#ef9255','#fff1b2','Tap',p=>({
            lean:2*cos(p), nod:2*cos(4*p),
            hand:()=>[12,-3+3*sin(2*p)], foot:d=>[6+4*max(0,-d*cos(p)),6*max(0,d*sin(2*p))]
        })),
        animal('Elephant','#91b6de','#516ba6','#c8e4fa','Stomp',p=>({
            lean:4*sin(p), dip:3*cos(p)**6,
            hand:d=>[11,6*d*sin(p)-3], foot:d=>[6,8*max(0,-d*sin(p))]
        })),
        animal('Crab','#ff735d','#c63652','#ffca86','Side step',p=>({
            slide:5*sin(p/2), lean:sin(2*p), nod:2*cos(2*p),
            hand:d=>[14,5+6*d*cos(2*p)]
        })),
        animal('Lion','#ffc45f','#b54833','#fff1b5','Fist pump',p=>({
            hop:4*abs(sin(p)), lean:2*cos(p), look:-2*sin(p),
            elbow:d=>[14,4*d*sin(p)], hand:d=>[18,3+10*d*sin(p)],
            foot:d=>[6+2*d*cos(p),3*max(0,d*sin(p))]
        })),
        animal('Axolotl','#ffb7d4','#ea538e','#fff3ec','Body wave',p=>({
            lean:4*sin(p), look:4*cos(p), dip:2+2*cos(p), nod:2*sin(p),
            hand:d=>[14,7*sin(p+d*1.5)], foot:()=>[6,0]
        })),
        animal('Owl','#b17dd4','#693f88','#ffeabc','Wing flap',p=>({
            hop:8*max(0,sin(p)), look:3*cos(p/2),
            hand:()=>[14,9*cos(2*p)], foot:()=>[4,4*max(0,sin(p))]
        })),
        animal('Puppy','#ffe4b5','#a05b46','#fffae8','Running man',p=>({
            hop:3*abs(sin(p)), lean:2*cos(p),
            hand:d=>[12,8*d*sin(p)], foot:d=>[5+4*d*cos(p),7*max(0,-d*sin(p))]
        })),
        animal('Octopus','#c290f7','#8445b4','#ffb4dc','Ripple',p=>({
            hop:3+3*sin(p), lean:3*cos(p), look:2*sin(p)
        })),
        animal('Deer','#d38a57','#773a3c','#ffe7be','Ballet leap',p=>{
            const leap=max(0,sin(p)), side=sin(p/2);
            return {
                slide:-4*cos(p), hop:10*leap, dip:3*max(0,-sin(p)),
                hand:d=>[14,3+9*d*side], foot:d=>[3+10*leap,leap*(4+3*d*side)]
            };
        }),
        animal('Raccoon','#a6b5c8','#3b3952','#ffefd7','Twist',p=>({
            lean:4*sin(2*p), look:-4*sin(2*p), dip:3*sin(p)**2,
            hand:d=>[12-3*d*sin(2*p),-3+4*d*cos(2*p)], foot:d=>[5+3*d*sin(2*p),0]
        }))
    ];

    function face({rect,line,oval,poly},type,blink,phase=0,turn=0) {
        const {name,fur,shade,cream}=cast[type];
        const frog=name==='Frog', bird=name==='Penguin', panda=name==='Panda';
        const fox=name==='Fox', cat=name==='Cat', duck=name==='Duck';
        const owl=name==='Owl', raccoon=name==='Raccoon', crab=name==='Crab';
        const sway=round(2*sin(phase));
        if (name==='Lion') {
            for (const r of [5,4]) {
                for (let i=0;i<9;i++) {
                    const angle=i*PI*2/9-PI/2;
                    oval(round(11*cos(angle)),round(9*sin(angle)),r,r,r===5?ink:shade);
                }
            }
            for (const d of [-1,1]) {
                oval(d*8,-7,3,3,fur);
                oval(d*8,-7,2,2,'#e17d40');
            }
        }
        if (name==='Octopus') {
            oval(0,-2,10,10,ink);
            oval(0,-2,9,9,fur);
            oval(-4,-8,2,1,cream);
        }
        for (const d of [-1,1]) {
            if (name==='Elephant') {
                oval(d*11,0,6,8,ink);
                oval(d*11,0,5,7,fur);
                oval(d*12,0,3,5,'#dc95b2');
            } else if (name==='Deer') {
                for (const x of [5,6]) {
                    line(shade,d*x,-4,d*(x+4),-10,d*(x+4),-15);
                    line(shade,d*(x+4),-10,d*(x+7),-12,d*(x+7),-14);
                    line(shade,d*(x+3),-9,d*(x+1),-11,d*(x+1),-13);
                }
                oval(d*11,-4,4,3,ink);
                oval(d*11,-4,3,2,fur);
                rect(d*11-1,-5,3,2,cream);
            } else if (name==='Axolotl') {
                for (const i of [-1,0,1]) {
                    const x=d*(16-abs(i)*2), y=i*7+sway;
                    line(shade,d*9,i*3,x,y);
                    line(shade,d*9,i*3+1,x,y+1);
                    oval(x,y,2,2,shade);
                    rect(x-1,y-1,2,1,'#ff96b1');
                }
            } else if (name==='Puppy') {
                const x=d*(12+round(cos(phase*2)));
                oval(x,0,4,7,ink);
                oval(x,0,3,6,shade);
            } else if (cat || fox || owl || raccoon) {
                poly(ink,d*11,2,d*11,-11,d*9,-11,d*1,-5,d*3,1);
                poly(fur,d*9,1,d*9,-9,d*2,-4,d*3,1);
                poly(fox?ink:owl||raccoon?shade:'#e47570',d*8,-2,d*8,-7,d*4,-3);
            } else if (name==='Bunny') {
                const x=round(d*5*cos(turn)-2*sin(turn));
                oval(x,-10,3,8,ink);
                oval(x,-10,2,7,fur);
                if (cos(turn)>0) rect(x-1,-15,2,10,'#ff9eaa');
            } else if (name==='Koala' || panda || name==='Bear') {
                const r = name==='Koala'?5:4;
                oval(d*9,-5,r,r,ink);
                oval(d*9,-5,r-1,r-1,panda?shade:fur);
                if(!panda) oval(d*9,-5,2,2,name==='Koala'?cream:shade);
            }
        }
        oval(0,1,11,8,ink);
        oval(0,1,10,7,shade);
        oval(0,0,10,6,fur);
        if (turn) {
            // Project the features around the head and hide them on the far side.
            const side=sin(turn), front=cos(turn);
            if (front<-.45) return;
            const nose=round(9*side);
            if (front>0) {
                oval(nose,5,round(2+4*front),2,cream);
                rect(nose-1,3,3,2,ink);
                line(ink,nose-2,5,nose-1,6,nose,5,nose+1,6,nose+2,5);
            }
            for (const d of [-1,1]) {
                if (front<d*side*.55) continue;
                const x=round(8*side+d*5*front);
                rect(x-1,0,3,blink?1:3,ink);
                if (!blink) rect(x-1,0,1,1,'#fff');
                rect(x+d*2-1,3,3,1,'#f48683');
            }
            return;
        }
        if (fox || bird || raccoon || name==='Deer') {
            oval(-4,3,5,4,cream);
            oval(4,3,5,4,cream);
        }
        if (duck) {
            poly(fur,-2,-5,-3,-11,0,-8,3,-10,2,-5);
            line(ink,-2,-6,-3,-11,0,-8,3,-10,2,-6);
        }
        if (cat) {
            for (const x of [-3,0,3]) rect(x-1,-6,2,x?3:4,shade);
            rect(-10,1,3,1,shade);
            rect(8,1,3,1,shade);
        }
        if (name==='Deer') {
            for (const x of [-3,0,3]) rect(x-1,x?-3:-5,2,2,cream);
        }
        if (name==='Puppy') oval(-5,0,4,5,shade);
        if (!panda && !owl && name!=='Octopus') oval(0,5,frog?8:6,2,cream);
        for (const d of [-1,1]) {
            const x=d*5, y=frog?-4:crab?-7:1;
            if (crab) {
                rect(x-1,-7,3,5,ink);
                oval(x,y,3,3,ink);
                oval(x,y,2,2,cream);
            }
            if (frog) {
                oval(x,-4,5,5,ink);
                oval(x,-4,4,4,fur);
                oval(x,-4,3,3,'#fff8ce');
            }
            if (panda) oval(x,1,3,3,shade);
            if (raccoon) oval(d*6,0,4,3,shade);
            if (owl) {
                oval(x,1,5,5,cream);
                oval(x,1,3,3,'#ffb546');
            }
            rect(x-1,y-1,3,blink?1:3,ink);
            if (!blink) rect(x-1,y-1,1,1,'#fff');
            rect(d*7-1,3,3,1,'#f48683');
        }
        if (duck) {
            oval(0,4,5,2,'#fa8849');
            rect(-3,4,7,1,'#c55345');
        } else if (name==='Elephant') {
            for (const r of [3,2]) {
                for (let i=0;i<=9;i++) {
                    oval(round(sway*i*i/38),2+i,r,r,r===3?ink:fur);
                }
            }
            rect(-1,6,3,1,shade);
            rect(2*sway-1,11,3,1,shade);
        } else if (name==='Octopus') {
            oval(0,4,3,3,cream);
            oval(0,4,1,1,shade);
        } else if (bird || owl) poly('#ffb041',-3,3,4,3,0,6);
        else if (frog || crab) line(ink,-4,1,-3,2,3,2,4,1);
        else if (name==='Axolotl') line(ink,-3,3,-2,4,2,4,3,3);
        else if (name==='Koala') oval(0,2,2,3,ink);
        else {
            if (name==='Puppy') oval(0,7,1,2,'#f06c84');
            rect(-1,3,3,2,ink);
            line(ink,-2,5,-1,6,0,5,1,6,2,5);
        }
    }

    function seaDance({oval,rect,line},{name,fur,shade,cream},pose,phase,lean,jump) {
        if (name==='Octopus') {
            // Eight arms ripple outwards from the mantle.
            for (let arm=0;arm<8;arm++) {
                const d=arm-3.5;
                const curl=cos(phase*2+d);
                for (const r of [2,1]) {
                    for (let i=0;i<=10;i++) {
                        const x=lean+round(d*(1.55+i*.26)+sin(i*.55+phase)*1.5);
                        const y=-12+round(i*(1.1-abs(d)*.1)+curl*i*.21);
                        oval(x,y,r,r,r===2?ink:i===10?cream:arm%2?fur:shade);
                    }
                }
            }
            return;
        }
        for (const d of [-1,1]) {
            for (let i=0;i<4;i++) {
                const lift=round(1.5*sin(phase*2+i+d));
                const knee=lean+d*(5+i*3);
                const foot=knee+d*(i-2)+round(2*cos(phase*2+i+d));
                const path=[lean+d*(3+i),-12,knee,-6-i,foot,-2-i+lift];
                line(ink,...path.map((v,j)=>j%2?v:v-d));
                line(ink,...path.map((v,j)=>j%2?v:v+d));
                line(fur,...path);
                rect(foot-1,-2-i+lift,3,1,shade);
            }
            const [reach,lift]=pose.hand(d);
            const x=lean+d*reach, y=-17-round(lift*(1-jump)+10*jump);
            for (const r of [3,2]) {
                for (let j=0;j<=7;j++) {
                    oval(lean+d*(7+j),-13+round((y+13)*j/7),r,r,r===3?ink:fur);
                }
            }
            oval(x,y,4,5,ink);
            oval(x,y,3,4,fur);
            rect(x-1,y-4,2,4,ink);
        }
    }

    function landDance({rect,oval,line},type,pose,phase,lean,dip,jump) {
        const {name,fur,shade,cream}=cast[type];
        if (name==='Cat' || name==='Fox' || name==='Raccoon' || name==='Puppy') {
            for (const r of [3,2]) {
                for (let i=0;i<=11;i++) {
                    const u=lean+6+round(i*.8+2*sin(i*.38+phase)), v=dip-7-round(i*i*.1);
                    const stripe = name==='Raccoon' ? (i%6<3?fur:shade) : (i>8?cream:i%5<2?shade:fur);
                    oval(u,v,r,r,r===3?ink:stripe);
                }
            }
        }
        const body=name==='Panda'?shade:fur;
        // Outline the entire limb before filling it so bent elbows stay seamless.
        function limb(color,x,y,endX,endY,bend) {
            function segment(x1,y1,x2,y2,r) {
                const steps=max(1,Math.ceil(max(abs(x2-x1),abs(y2-y1))/2));
                for (let i=0;i<=steps;i++) {
                    oval(x1+(x2-x1)*i/steps,y1+(y2-y1)*i/steps,r,r,r===3?ink:color);
                }
            }
            for (const r of [3,2]) {
                if (bend) {
                    segment(x,y,bend[0],bend[1],r);
                    segment(bend[0],bend[1],endX,endY,r);
                } else segment(x,y,endX,endY,r);
            }
        }
        function arms() {
            for (const d of [-1,1]) {
                const [reach,lift]=pose.hand(d);
                const x=lean+d*round(reach*(1-jump)+13*jump);
                const y=dip-15-round(lift*(1-jump)+10*jump);
                const elbow=pose.elbow?.(d);
                const bend=elbow && [lean+d*elbow[0],dip-15-elbow[1]];
                limb(body,lean+d*5,dip-15,x,y,bend);
                if (name==='Owl') {
                    for (let i=0;i<3;i++) oval(x-d*i*2,y+i,2,3,i===1?fur:shade);
                }
            }
        }
        for (const d of [-1,1]) {
            const [reach,lift]=pose.foot(d);
            const x=d*round(reach*(1-jump)+7*jump);
            const y=-2-round(lift*(1-jump)+2*jump);
            limb(shade,lean+d*3,dip-9,x,y);
            oval(x,y,3,2,name==='Penguin'||name==='Duck'||name==='Owl'?gold:body);
        }
        if (!pose.front) arms();
        oval(lean,dip-13,8,9,ink);
        oval(lean,dip-13,7,8,shade);
        oval(lean,dip-14,7,7,body);
        if (pose.turn) {
            const side=sin(pose.turn), front=cos(pose.turn);
            if (front>0) oval(round(5*side),-12,round(4*front),5,cream);
            if (front<.4) {
                const tail=round(-8*side);
                oval(tail,-9,4,4,ink);
                oval(tail,-9,3,3,'#fff');
            }
            // Short motion lines trace the spin without rotating the floor shadow.
            const streak=round(6*sin(pose.turn/2));
            rect(-13-streak,-11,streak,1,'#fff4ce');
            rect(13,-15,streak,1,'#fff4ce');
        } else oval(lean,dip-12,4,5,cream);
        if (name==='Owl') {
            for (const x of [-2,2]) line(shade,lean+x-1,dip-13,lean+x,dip-12,lean+x+1,dip-13);
        }
        rect(lean-5,dip-19,11,2,['#49abaf','#ff8065','#c580c3','#ff9965'][type%4]);
        if (pose.front) arms();
    }

    function dancer(ctx,b,guest,t,preview) {
        const {rect,oval,star,line,glow}=b;
        const {type,joined}=guest;
        const {name,fur}=cast[type];
        const age = preview ? 2 : t-joined;
        const enter = max(0,1-age/.42);
        const phase = t*PI*2;
        const pose = cast[type].pose(phase);
        // Everyone jumps together on the last beat of each two-bar phrase.
        const jump = guests.length>1 ? sin(PI*max(0,(t%4-3.5)*2)) : 0;
        const hop = round((pose.hop || 0)*(1-jump) + sin(enter*PI)*21 + jump*10);
        const lean = round((pose.lean || 0)*(1-jump));
        const dip = round((pose.dip || 0)*(1-jump));
        const landing = max(0,1-abs(age-.45)*14);
        ctx.save();
        ctx.translate(round(pose.slide || 0),0);
        glow(0,0,26,fur+'54');
        const accent=phase/2+type*PI/8;
        const shimmer=round(4*sin(2*accent));
        rect(-9+shimmer,6,17,1,fur+'40');
        rect(-5-shimmer,9,12,1,fur+'26');
        rect(-7+shimmer,12,9,1,fur+'16');
        oval(0,1,14-round(hop*.22),3,'#100b25b0');
        oval(0,0,10-round(hop*.18),1,'#130e2b');
        ctx.translate(round((type%2?1:-1)*enter**2*8),-hop+round(landing*2));
        const marine = name==='Crab' || name==='Octopus';
        if (marine) seaDance(b,cast[type],pose,phase,lean,jump);
        else landDance(b,type,pose,phase,lean,dip,jump);
        ctx.save();
        ctx.translate(lean+round(pose.look || 0),(marine?-18:-26)+dip+round((pose.nod || 0)+landing*3));
        face(b,type,jump>.8 || (t+type*.63)%4>3.85,phase,pose.turn);
        ctx.restore();
        if (age<.76) {
            for (let i=0;i<7;i++) {
                const r=12+age*24;
                const u=round(r*cos(i*2.7)), v=-16+round(r*sin(i*2.7)-age*16);
                if (age<.55) star(u,v,i%2?gold:'#fff4ce');
                else rect(u,v,1,1,gold);
            }
        } else if (sin(accent)>.55 && (guests.length<4 || type%2===floor(t)%2)) {
            const h=-33-round(6*sin(accent));
            line('#ffe0a9',16,h,16,h-6,20,h-5);
            rect(13,h,4,2,'#ffe0a9');
        }
        ctx.restore();
    }

    // Reuse one drawing per species per frame, even when the floor is full.
    // New arrivals have individual entrance animations until they land.
    const sprites = cast.map(()=>{
        const image = document.createElement('canvas');
        image.width = 96;
        image.height = 112;
        const ctx = image.getContext('2d');
        ctx.translate(48,96);
        return {image, ctx, brush:brush(ctx)};
    });

    function drawGuests(ctx,t,preview) {
        for (const sprite of sprites) sprite.ready = false;
        for (const guest of guests) {
            const {x,y,scale} = guest.tile;
            const sprite = sprites[guest.type];
            const entering = !preview && t-guest.joined<.76;
            if (!sprite.ready || entering) {
                sprite.ctx.clearRect(-48,-96,96,112);
                dancer(sprite.ctx,sprite.brush,guest,t,preview);
                sprite.ready = !entering;
            }
            const w = round(48*scale), h = round(96*scale);
            ctx.drawImage(sprite.image,x-w,y-h,w*2,h+round(16*scale));
        }
    }

    // Use the same projected edges for painting and hit testing. The last
    // tile on either side extends to the wall, avoiding tiny clipped targets.
    function floorGrid({rect,gradient,poly}) {
        const top = rows[0];
        rect(left,top-1,width,height-top+1,gradient(top,height-top,'#44274f','#271e46','#171330'));
        rect(left,top-1,width,1,'#f1829c66');
        const colors = ['#ac598c','#67559b','#e7807b','#487fa2','#8058a7'];
        const pitch = y => 34*(1+(y-top)/132);
        tiles = [];
        for (let row=0; row<rows.length-1; row++) {
            const a = rows[row], b = rows[row+1];
            const half = max(1,floor((width/2-17)/pitch(b))+1);
            function edgeX(j,y) {
                if (j===-half) return left;
                if (j===half) return right;
                return round(left+width/2+j*pitch(y));
            }
            for (let j=-half; j<half; j++) {
                const l1=edgeX(j,a), r1=edgeX(j+1,a);
                const l2=edgeX(j,b), r2=edgeX(j+1,b);
                const corners = [l1,a,r1-1,a,r2-1,b-1,l2,b-1];
                const color = colors[abs(row*7+j*13)%colors.length];
                poly(color+'54',...corners);
                const scale = .7+row*.12;
                // Leave room for outstretched paws and sideways steps at the walls.
                const margin = Math.ceil(23*scale);
                const x = round((l1+l2+r1+r2)/4);
                tiles.push({
                    corners, color, row, scale,
                    x:max(left+margin,min(right-margin,x)), y:floor((a+b)/2),
                    phase:(j+row)%3===0 ? row*2+j : null
                });
            }
        }
    }

    function tileAt(event) {
        const bounds = canvas.getBoundingClientRect();
        const x = floor((event.clientX-bounds.left)*width/bounds.width)-center;
        const y = floor((event.clientY-bounds.top)*height/bounds.height);
        if (x<left || x>=right || y<rows[0] || y>=height) return null;
        // Rows and columns are stored in scan order. Include the one-pixel
        // grout in the preceding tile so every point on the floor is usable.
        return tiles.find(({corners:c})=>{
            if (y<c[1] || y>c[5]) return false;
            const f = (y-c[1])/(c[5]-c[1]);
            return x<=round(c[2]+(c[4]-c[2])*f);
        });
    }

    let guests = [{type:0,joined:-1}], next=1;

    function portrait(icon,type) {
        const ctx = icon.getContext('2d');
        ctx.clearRect(0,0,icon.width,icon.height);
        ctx.save();
        ctx.translate(19,cast[type].name==='Bunny' ? 21 : 17);
        face(brush(ctx),type,false);
        ctx.restore();
    }

    function showNext() {
        portrait(choose.querySelector('canvas'),next);
        options.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===next)));
        const animal = cast[next].name.toLowerCase();
        add.title = 'Next up is the '+animal+'. Pick a tile or let it find a spot.';
        add.setAttribute('aria-label','Add dancer, '+animal);
    }

    function togglePicker(open) {
        picker.hidden = !open;
        choose.setAttribute('aria-expanded',String(open));
        if (open) options[next].focus();
    }

    const options = cast.map(({name,dance},type)=>{
        const button = document.createElement('button');
        button.type = 'button';
        button.title = dance;
        const icon = choose.querySelector('canvas').cloneNode();
        portrait(icon,type);
        button.append(icon,name);
        picker.append(button);
        button.addEventListener('click',()=>{
            next = type;
            showNext();
            togglePicker(false);
            status.textContent = name+' selected for '+dance+'. Pick a tile or press Add dancer.';
            add.focus({preventScroll:true});
        });
        return button;
    });
    choose.addEventListener('click',()=>togglePicker(picker.hidden));
    controls.addEventListener('keydown',event=>{
        if (event.key==='Escape' && !picker.hidden) {
            togglePicker(false);
            choose.focus();
        }
    });
    function dismissPicker(event) {
        if (!picker.hidden && !picker.contains(event.target) && !choose.contains(event.target)) {
            togglePicker(false);
        }
    }
    document.addEventListener('pointerdown',dismissPicker);
    document.addEventListener('focusin',dismissPicker);

    function nearestOpenTile(x,row) {
        const used = new Set(guests.map(g=>g.tile));
        let best, distance = Infinity;
        for (const tile of tiles) {
            if (used.has(tile)) continue;
            const d = Math.hypot(tile.x-x, (tile.row-row)*64);
            if (d<distance) {
                best = tile;
                distance = d;
            }
        }
        return best;
    }

    // Keyboard and off-floor invitations spread out across rows, leaving
    // enough space between faces even when two dancers stand at different depths.
    function autoTile() {
        if (!guests.length) return nearestOpenTile(-39,2);
        let best, score = -Infinity;
        for (const tile of tiles) {
            let nearest = Infinity;
            for (const g of guests) {
                const dx = (tile.x-g.tile.x)/((tile.scale+g.tile.scale)/2);
                nearest = min(nearest,Math.hypot(dx,tile.y-g.tile.y));
            }
            if (!nearest) continue;
            const value = min(87,nearest) - abs(tile.x+39)*.065
                - abs(tile.row-(guests.length*3+2)%5)*5;
            if (value>score) {
                best = tile;
                score = value;
            }
        }
        return best || guests.reduce((a,b)=>a.joined<=b.joined ? a : b).tile;
    }

    function lightFloor(ctx,b,t,preview) {
        ctx.drawImage(grid,left,0);
        const arrivals = preview ? [] : guests.filter(g=>t-g.joined<1);
        for (const {corners,color,phase,x,y} of tiles) {
            if (phase!==null) {
                ctx.globalAlpha = .08+.36*max(0,cos(phase+t*PI*2))**3;
                b.poly(color,...corners);
            }
            for (const g of arrivals) {
                const age = t-g.joined;
                const distance = Math.hypot(x-g.tile.x,2*(y-g.tile.y));
                const wave = 1-abs(distance-150*max(0,age-.34))/38;
                if (wave<=0) continue;
                ctx.globalAlpha = wave*(1-age)*.76;
                b.poly(cast[g.type].fur,...corners);
            }
        }
        ctx.globalAlpha=1;
        b.rect(left,233,width,25,b.gradient(233,25,'#100f2400','#0d101b99'));
        if (preview || !hoverTile) return;
        const {corners,x,y} = hoverTile;
        const color = cast[next].fur;
        b.poly(color+'65',...corners);
        b.line(color,...corners,corners[0],corners[1]);
        b.glow(x,y,20,color+'68');
        b.rect(x-3,y-1,8,2,'#fff4de');
        b.rect(x,y-4,2,8,'#fff4de');
    }

    function resize() {
        const stacked=matchMedia('(max-width: 780px)').matches;
        const scale=canvas.clientHeight/height;
        if (!scale || !canvas.clientWidth) return;
        const oldLeft = left, oldWidth = width;
        hoverTile = null;
        width=max(1,round(canvas.clientWidth/scale));
        canvas.width=width*resolution;
        canvas.height=height*resolution;

        // Centre the desk below the intro on phones and beside it on wider screens.
        const offset=min(width*.25,310/scale);
        center=stacked ? round(width/2) : round(min(width-90,width/2+offset));
        left=-center;
        right=width-center;
        background=cache(city);
        desk=cache(furniture);
        grid=cache(floorGrid);

        // Keep each guest in its row and at the same relative horizontal
        // position when the number of columns changes on rotation or resize.
        const previous = guests;
        guests = [];
        for (const guest of previous) {
            const old = guest.tile;
            guest.tile = old ? nearestOpenTile(left+(old.x-oldLeft)*width/oldWidth,old.row) : autoTile();
            if (guest.tile) guests.push(guest);
        }
        guests.sort((a,b)=>a.tile.row-b.tile.row);
        paint(screen,time);
        updateStudio?.();
    }

    function paint(ctx,t,layers) {
        const b=brush(ctx);
        ctx.setTransform(resolution,0,0,resolution,0,0);
        ctx.imageSmoothingEnabled=false;
        ctx.clearRect(0,0,width,height);
        if (layers?.backdrop!==false) ctx.drawImage(background,0,0);
        ctx.save();
        ctx.translate(center,0);
        if (layers?.backdrop!==false) skylineMotion(b,t);
        if (layers?.floor!==false) lightFloor(ctx,b,t,!!layers);
        if (layers?.disco!==false) discoBall(b,t,layers?.floor!==false);
        if (layers?.desk!==false) {
            ctx.drawImage(desk,left,0);
            computer(b,t);
            if (layers?.coder===false) mug(ctx,b,t,0);
        }
        if (layers?.coder!==false) programmer(ctx,b,t);
        if (layers?.animals!==false) drawGuests(ctx,t,!!layers);
        ctx.restore();
    }

    function invite(tile=autoTile()) {
        // A direct click always wins, even if that tile already has a dancer.
        guests = guests.filter(g=>g.tile!==tile);
        guests.push({tile,type:next,joined:playing?time:time-1});
        guests.sort((a,b)=>a.tile.row-b.tile.row);
        hoverTile = null;
        status.textContent=cast[next].name+' joined with '+cast[next].dance+'. '+guests.length+' dancing.';
        next=(next+1)%cast.length;
        showNext();
        clear.disabled=false;
        paint(screen,time);
    }

    function highlight(tile) {
        if (tile===hoverTile) return;
        hoverTile = tile;
        if (!playing) paint(screen,time);
    }
    hero.addEventListener('pointermove',event=>{
        highlight(event.pointerType==='mouse' ? tileAt(event) : null);
    });
    hero.addEventListener('pointerleave',()=>highlight(null));
    hero.addEventListener('click',event=>{
        if (event.target.closest('a,button,.scene-controls') || !window.getSelection().isCollapsed) return;
        if (event.clientY>=canvas.getBoundingClientRect().bottom) return;
        invite(tileAt(event) || autoTile());
    });
    add.addEventListener('click',()=>invite());
    clear.addEventListener('click',()=>{
        guests=[];
        next=0;
        showNext();
        clear.disabled=true;
        status.textContent='Dance floor cleared.';
        paint(screen,time);
    });

    // The synth is created on the first explicit request for music. Its clock
    // drives both the scheduled notes and the animation, even at low frame rates.
    let band, musicPaused = false;
    function createGroove(start) {
        const audio = new AudioContext();
        const mix = audio.createGain();
        mix.gain.value = .42;
        mix.connect(audio.destination);
        const noise = audio.createBuffer(1,round(audio.sampleRate*.16),audio.sampleRate);
        const samples = noise.getChannelData(0);
        for (let i=0;i<samples.length;i++) samples[i] = Math.random()*2-1;

        function play(source,at,duration,volume,attack=.008,output=source) {
            const envelope = audio.createGain();
            envelope.gain.setValueAtTime(0,at);
            envelope.gain.linearRampToValueAtTime(volume,at+attack);
            envelope.gain.exponentialRampToValueAtTime(.0001,at+duration);
            output.connect(envelope).connect(mix);
            source.start(at);
            source.stop(at+duration);
        }
        function tone(note,at,duration,volume,wave='sine') {
            const osc = audio.createOscillator();
            osc.type = wave;
            osc.frequency.value = 440*2**((note-69)/12);
            play(osc,at,duration,volume);
        }
        function drum(at,snare) {
            const source = audio.createBufferSource();
            source.buffer = noise;
            const filter = audio.createBiquadFilter();
            filter.type = snare ? 'bandpass' : 'highpass';
            filter.frequency.value = snare ? 1600 : 7100;
            source.connect(filter);
            play(source,at,snare ? .15 : .055,snare ? .17 : .033,.002,filter);
        }

        // Root, electric piano voicing and a three-note response for each bar.
        const score = [
            [41,[57,60,64,67],[76,72,69]], [40,[55,59,62,67],[71,74,67]],
            [38,[53,57,60,64],[69,72,76]], [43,[53,57,60,62],[74,72,69]],
            [36,[52,55,59,62],[67,71,74]], [45,[55,59,60,64],[76,79,76]],
            [38,[53,57,60,64],[72,69,67]], [43,[53,57,59,62],[69,71,74]]
        ];
        function step(i,at) {
            const position = i%16;
            const [root,chord,melody] = score[floor(i/16)%score.length];
            const count = guests.length;
            if (position===0 || position===10) {
                chord.forEach((key,n)=>{
                    tone(key,at+n*.014,2.3,.085);
                    tone(key+12,at+n*.014,.52,.018);
                });
            }
            if (count && (position===0 || position===10 || position===7)) {
                tone(position===7 ? root+7 : root,at,1.1,.24,'triangle');
                const kick = audio.createOscillator();
                kick.frequency.setValueAtTime(128,at);
                kick.frequency.exponentialRampToValueAtTime(45,at+.09);
                play(kick,at,.32,.45,.003);
            }
            if (count>=2 && position%8===4) {
                drum(at,true);
                tone(51,at,.12,.1);
            }
            if (count>=3 && position%2===0) drum(at,false);
            const n = [3,6,13].indexOf(position);
            if (count>=4 && n!==-1) {
                tone(melody[n],at,1.1,.075);
                tone(melody[n],at+.31,.85,.021);
            }
        }

        // Schedule a short distance ahead so animation frame jitter can't move a beat.
        let nextStep = Math.ceil(start*8);
        if (nextStep%16!==0) {
            const [,chord] = score[floor(start/2)%score.length];
            chord.forEach((key,n)=>tone(key,audio.currentTime+n*.014,1.6,.056));
        }
        function advance() {
            const t = start+audio.currentTime*speed;
            while (nextStep/8<t+.12) {
                const at = (nextStep/8-start)/speed + (nextStep%2)*.018;
                if (at>=audio.currentTime-.035) step(nextStep,max(audio.currentTime,at));
                nextStep++;
            }
            return t;
        }
        return {audio,advance};
    }

    function setMusic(on) {
        musicPaused = false;
        if (on) {
            try {
                band = createGroove(time);
            } catch {
                status.textContent = 'Music is unavailable in this browser.';
                return;
            }
        } else {
            band?.audio.close();
            band = null;
        }
        music.setAttribute('aria-pressed',String(on));
        music.title = on ? 'Turn off music' : 'Turn on music';
        sync();
    }
    if (window.AudioContext) {
        music.hidden = false;
        music.addEventListener('click',()=>setMusic(!band));
    }

    function tick(now) {
        if(now-last>=1000/30) {
            const t = band ? band.advance() : time+speed*min(.1,(now-last)/1000);
            last=now;
            if (playing) {
                time = t;
                paint(screen,time);
            }
        }
        frame=requestAnimationFrame(tick);
    }
    function sync() {
        cancelAnimationFrame(frame);
        pause.title=playing?'Pause scene':'Play scene';
        pause.setAttribute('aria-label',pause.title);
        pause.classList.toggle('paused',!playing);
        const active = visible && !document.hidden && !studio?.open;
        const audible = band && !musicPaused;
        if (band) {
            if (active && audible) {
                const current = band;
                band.audio.resume().catch(()=>{
                    if (band!==current) return;
                    setMusic(false);
                    status.textContent = 'Music could not start. Press the speaker to try again.';
                });
            } else band.audio.suspend();
        }
        if ((playing || audible) && active) {
            last=performance.now();
            frame=requestAnimationFrame(tick);
        }
    }

    // Scrub the same renderer on a separate clock for layer previews and PNGs.
    if(studio?.showModal) {
        const open=hero.querySelector('.inspect');
        const preview=studio.querySelector('canvas');
        const slider=studio.querySelector('#loop');
        const layers=[...studio.querySelectorAll('input[type=checkbox]')];
        const note=studio.querySelector('.studio-note');
        const save=studio.querySelector('.save-frame');
        const notes={
            backdrop:'The buildings stay fixed while windows go dark and a plane crosses the sky.',
            desk:'The code cursor, steam and equalizer move independently of the furniture.',
            coder:'The programmer nods to the beat while the hands alternate on the keyboard.',
            floor:'Each tile has its own spot. Dancers look smaller in the back rows, and the ones in front are drawn last.',
            disco:'The mirrored tiles make one full turn every eight beats. Show the floor to see the reflections move.',
            animals:'Each animal has a signature dance. Watch for the group jump on the eighth beat when two or more join in.'
        };
        updateStudio=()=>{
            if(!studio.open) return;
            if (preview.width!==canvas.width || preview.height!==canvas.height) {
                preview.width=canvas.width;
                preview.height=canvas.height;
            }
            const enabled=Object.fromEntries(layers.map(input=>[input.name,input.checked]));
            save.disabled=!layers.some(input=>input.checked && !input.disabled);
            const position=slider.valueAsNumber*4/slider.max;
            const label=(position/speed).toFixed(2)+' s / 5 s';
            studio.querySelector('output').textContent=label;
            slider.setAttribute('aria-valuetext',label);
            paint(preview.getContext('2d'),position,enabled);
        };
        function reset() {
            slider.value='0';
            for(const layer of layers) {
                layer.disabled=layer.name==='animals' && !guests.length;
                layer.checked=!layer.disabled;
            }
            note.textContent='Scrub through the dance or toggle individual layers. Hide the city and floor for a transparent background.';
            updateStudio();
        }
        open.hidden=false;
        open.addEventListener('click',()=>{studio.showModal(); sync(); reset();});
        studio.addEventListener('close',sync);
        studio.addEventListener('click',event=>{
            if(event.target!==studio) return;
            const box=studio.getBoundingClientRect();
            if(event.clientX<box.left || event.clientX>box.right ||
                event.clientY<box.top || event.clientY>box.bottom) studio.close();
        });
        studio.querySelector('.reset-frame').addEventListener('click',reset);
        studio.addEventListener('input',event=>{
            note.textContent=notes[event.target.name] || 'Five seconds, eight beats. The preview leaves the live scene where you paused it.';
            updateStudio();
        });
        save.addEventListener('click',()=>{
            const image=document.createElement('canvas');
            image.width=width*4;
            image.height=height*4;
            const ctx=image.getContext('2d');
            ctx.imageSmoothingEnabled=false;
            ctx.drawImage(preview,0,0,image.width,image.height);
            const link=document.createElement('a');
            link.download='studio.png';
            link.href=image.toDataURL('image/png');
            link.click();
        });
    }

    showNext();
    resize();
    controls.hidden=false;
    function setPlaying(on) {
        playing = on;
        musicPaused = !playing;
        if (!playing) {
            hoverTile = null;
            paint(screen,time);
        }
        sync();
    }
    pause.addEventListener('click',()=>setPlaying(!playing));
    reduced.addEventListener('change',()=>setPlaying(!reduced.matches));
    document.addEventListener('visibilitychange',sync);
    new IntersectionObserver(([entry])=>{
        visible=entry.isIntersecting;
        sync();
    }).observe(canvas);
    new ResizeObserver(resize).observe(canvas);
    sync();
})();
