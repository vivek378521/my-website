// Tiny landscapes shared by the writing index, essays and project previews.
(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const flows = {
        'agenting-desk': ['Agenting Desk', ['Plan','Run','Review'],
            ['Add a task to the board and choose a project.', 'Launch an agent and follow its progress.', 'Review the changes and check token usage and cost.']],
        'humans-of-tpot': ['Humans of TPOT',['Sign in','Story','Readers'],
            ['Sign in to contribute a story.', 'Save the story to the community collection.', 'Readers browse the published stories.']],
        'huff-puff': ['Huff-Puff',['Input','Tree','Bits'],
            ['Count each symbol in the input.', 'Build a Huffman tree by combining the least frequent nodes.', 'Encode the symbols using paths through the tree.']],
        'g-exporter': ['G-Exporter',['Workbook','Tab','Export'],
            ['Start with a Google Sheets workbook.', 'Choose the one sheet you want to keep.', 'Export that sheet without the other tabs.']],
        imagify: ['Imagify',['Text','Layout','Image'],
            ['Enter the words to put on the image.', 'Arrange the text inside the frame.', 'Render the finished graphic.']]
    };
    const projects = document.querySelector('#projects');
    const article = document.querySelector('article.section');
    const slug = url => url.split('/').pop().replace(/\.html$/,'');
    const key = slug(location.pathname);
    const scenes = new Map();
    const visible = new Set();
    const observer = new IntersectionObserver(entries=>{
        for (const {target,isIntersecting} of entries) {
            if (isIntersecting) visible.add(target);
            else visible.delete(target);
        }
        refresh();
    });

    function miniature(name, link) {
        const canvas = document.createElement('canvas');
        canvas.width=160;
        canvas.height=60;
        canvas.className='miniature';
        canvas.setAttribute('aria-hidden','true');
        const draw = painter(canvas.getContext('2d'),name);
        scenes.set(canvas,{draw,link});
        draw(0);
        observer.observe(canvas);
        return canvas;
    }

    function diagram(name) {
        const panel=document.createElement('div');
        panel.className='flow';
        const art=miniature(name);
        const steps=document.createElement('div');
        steps.className='steps';
        const note=document.createElement('output');
        const [title,labels,notes]=flows[name];
        steps.setAttribute('role','group');
        steps.setAttribute('aria-label',title+' data flow');
        labels.forEach((label,i)=>{
            const button=document.createElement('button');
            button.type='button';
            button.textContent=label;
            button.onclick=()=>{
                for (const node of steps.children) node.setAttribute('aria-pressed',node===button);
                note.textContent=notes[i];
                art.dataset.step=i;
                scenes.get(art).draw(0);
            };
            steps.append(button);
        });
        panel.append(art,steps,note);
        steps.firstChild.click();
        return panel;
    }

    if (projects) {
        for (const link of projects.querySelectorAll('#more-projects [data-preview]')) {
            link.append(miniature(link.dataset.preview,link));
            for (const event of ['mouseenter','focus','blur','mouseleave']) link.addEventListener(event,refresh);
        }
    } else if (article && flows[key]) {
        article.querySelector('.lede').after(diagram(key));
    } else if (article) {
        article.querySelector('img').replaceWith(miniature(key));
    }

    let timer;
    function refresh() {
        clearInterval(timer);
        const active=[];
        for (const canvas of visible) {
            const scene=scenes.get(canvas);
            if (!scene) continue;
            if (reduced.matches || document.hidden || (scene.link && !scene.link.matches(':hover,:focus'))) scene.draw(0);
            else active.push(scene);
        }
        if (active.length) timer=setInterval(()=>{
            for (const scene of active) scene.draw(performance.now()/1000);
        },100);
    }
    reduced.addEventListener('change',refresh);
    document.addEventListener('visibilitychange',refresh);

    function painter(ctx,name) {
        const ink='#15172f', shade='#39355f', violet='#9a8adb', cream='#ffe2ab', peach='#ff996b', mint='#77d6c4';
        const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)};
        function disk(x,y,r,c) {
            for(let j=-r;j<=r;j++) {
                const dx=Math.round(Math.sqrt(r*r-j*j));
                box(x-dx,y+j,2*dx+1,1,c);
            }
        }
        function pine(x,y,h) {
            box(x-1,y-h,2,h,ink);
            for(let j=0;j<h-3;j++) {
                const w=Math.floor(j*.28);
                box(x-w,y-h+j,2*w+1,1,ink);
            }
        }
        function panel(x,y,w,h) {
            box(x-2,y-2,w+4,h+4,ink);
            box(x,y,w,h,shade);
            box(x,y,w,2,violet);
            box(x+2,y+1,2,1,cream);
        }
        function page(x,y,color) {
            box(x,y,14,17,color);
            for(let j=0;j<3;j++) box(x+2,y+4+j*4,10-j*2,2,shade);
        }
        const sky=ctx.createLinearGradient(0,0,0,52);
        sky.addColorStop(0,'#181937');
        sky.addColorStop(.56,'#584782');
        sky.addColorStop(1,'#ff9d7d');
        function hills(t) {
            box(0,0,160,60,sky);
            for(let i=0;i<38;i++) box(i*79%160,i*i*7%31,1,1,i%3? violet:cream);
            disk(127,17,8,cream);
            for(let i=0;i<3;i++) {
                const x=(i*61+108+t*2)%200-30;
                box(x,19+i*4,21,1,'#ffcab495');
                box(x+5,18+i*4,10,1,'#ffdaba77');
            }
            for(let x=0;x<160;x++) {
                const y=Math.round(37+5*Math.sin(x*.13)+3*Math.cos(x*.21));
                box(x,y,1,22,'#4e426f');
                box(x,Math.round(44+5*Math.sin(x*.1)),1,18,'#292749');
            }
            box(0,50,160,10,ink);
            for(const x of [1,8,16,20,139,148,156]) pine(x,52,12+x%14);
        }
        return t=>{
            hills(t);
            const step=Number(ctx.canvas.dataset.step??-1);
            const wave=Math.round(Math.sin(t*2)*2);
            if (flows[name]) {
                box(31,31,98,2,violet);
                for (const start of [31,80]) box(start+(t*17+25)%49,30,4,4,cream);
                for(const [i,x] of [31,80,129].entries()) {
                    panel(x-14,19,28,25);
                    if(i===step) box(x-14,46,28,2,peach);
                }
                if(name==='agenting-desk') {
                    page(24,24,cream);
                    for(let i=0;i<3;i++) {
                        box(70,25+6*i,8+i*5,3,[peach,mint,violet][i]);
                        const h=8+i*4+wave;
                        box(120+7*i,41-h,5,h,[mint,peach,cream][i]);
                    }
                } else if(name==='humans-of-tpot') {
                    for(const x of [31,123,135]) {
                        disk(x,28,4,cream);
                        box(x-5,34,10,6,x===123?mint:peach);
                    }
                    page(73,24+wave,cream);
                } else if(name==='huff-puff') {
                    page(24,24,cream);
                    box(72,31,17,1,cream);
                    for(const x of [72,80,88]) {
                        box(x,27,1,10,cream);
                        disk(x,x===80?26:37,3,peach);
                    }
                    for(let i=0;i<6;i++) box(119+4*i,27,2,i%3?10:5,i%3?mint:cream);
                } else if(name==='g-exporter') {
                    for(let i=0;i<3;i++) page(20+i*4,22+i*2,[violet,peach,mint][i]);
                    for(let i=0;i<9;i++) box(70+i%3*7,24+Math.floor(i/3)*6,6,5,i===4?cream:mint);
                    page(122,24+wave,mint);
                } else {
                    box(24,25,14,3,cream); box(30,26,3,13,cream);
                    page(73,24,peach);
                    box(118,24,22,16,violet); disk(133,29,3,cream);
                    box(118,34,22,6,mint); box(120,36,13,2,ink);
                }
            } else if(name.startsWith('simple')) {
                box(40,46,77,6,ink);
                box(69,32,21,14,peach); box(75,37,6,9,shade);
                for(let i=0;i<12;i++) box(79-i,21+i,2*i+1,1,ink);
                box(84,36,4,5,cream);
                for(let i=0;i<4;i++) box(85+Math.sin(t+i)*2,24-(i*4+t*3)%16,3,2,'#ffdeb488');
            } else if(name.startsWith('journey')) {
                for(let i=0;i<8;i++) {
                    box(26+i*13,49-i*4,13,40,ink);
                    box(26+i*13,49-i*4,13,1,violet);
                }
                const i=Math.floor(t*1.5)%8,x=31+13*i,y=48-i*4;
                disk(x,y-10,3,cream); box(x-3,y-7,7,6,peach); box(x-2,y-1,2,2,mint);
                box(122,6,1,15,cream); box(123,6,9,5,peach);
            } else if(name.startsWith('don-')) {
                box(0,46,160,14,'#333f68');
                for(let i=0;i<18;i++) box((i*37+t*5)%160,47+i%12,8,1,violet);
                for(const x of [34,123]) {
                    disk(x,43,13,ink); panel(x-8,22,16,16); box(x-5,27,10,3,mint);
                }
                for(let i=0;i<87;i++) box(35+i,29+Math.sin(i*Math.PI/86)*9,1,2,cream);
                const u=(t*.22+.45)%1;
                box(35+86*u,26+Math.sin(u*Math.PI)*9,5,5,peach);
            } else if(name.startsWith('h2o')) {
                panel(28,19,104,26);
                for(let i=0;i<10;i++) {
                    const hot=i===2||i===5;
                    box(31+i*10,25,8,16,hot?peach:i>7?mint:violet);
                    box(33+i*10,28,4,2,ink);
                    if(hot) disk(35+i*10,13+wave,3,cream);
                }
                box(31+Math.floor(t*3)%10*10,42,8,2,cream);
            } else if(name.startsWith('what-')) {
                panel(51,10,58,39);
                for(let i=0;i<30;i++) box(55+i%7*7,19+Math.floor(i/7)*5,5,4,i===Math.floor(t*3)%30?cream:i%3?mint:violet);
                for(const x of [60,96]) box(x,7,4,8,peach);
            } else if(name.startsWith('i-built')) {
                panel(51,9,57,41);
                for(let i=0;i<4;i++) {
                    box(56,16+8*i,5,5,mint);
                    box(65,17+8*i,Math.floor(35*Math.min(1,Math.max(0,(t+2)%6-i))),3,cream);
                }
                box(91,47,14,2,peach);
            } else {
                panel(45,12,66,37);
                for(let i=0;i<6;i++) box(50+i%3*5,18+i*5,19+i*4,2,[mint,violet,peach][i%3]);
                const x=86+Math.sin(t)*12;
                for(let i=0;i<14;i++) box(x+i,34+i,4,4,peach);
                disk(x,34,11,cream); disk(x,34,9,shade);
                box(x-6,31,10,2,mint); box(x-4,36,11,2,peach);
            }
        };
    }
})();
