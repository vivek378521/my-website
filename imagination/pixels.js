// Work in whole pixels, with the origin at the top centre of the stage.
export const width = 480, height = 232, floor = 177;
export const { sin, cos, round, PI, min, max, abs } = Math;
export const tau = 2 * PI;
export const clamp = v => max(0, min(1, v));
export const lerp = (a,b,t) => a + (b-a)*t;

export function random(seed) {
    return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}

export function brush(canvas) {
    const ctx = canvas.getContext('2d');
    ctx.translate(canvas.width/2, 0);
    function box(c,x,y,w,h) {
        ctx.fillStyle = c;
        ctx.fillRect(round(x),round(y),round(w),round(h));
    }
    function line(c,x,y,...path) {
        for (let i=0; i<path.length; i+=2) {
            const dx = path[i]-x, dy = path[i+1]-y;
            const steps = max(1,abs(dx),abs(dy));
            for (let n=0; n<=steps; n++) box(c,x+dx*n/steps,y+dy*n/steps,1,1);
            x = path[i];
            y = path[i+1];
        }
    }
    function oval(c,x,y,w,h) {
        for (let i=-h; i<=h; i++) {
            const r = round(w * Math.sqrt(1-(i/(h+.15))**2));
            box(c,x-r,y+i,2*r+1,1);
        }
    }
    // Scan-convert silhouettes so even the diagonals have hard edges.
    function poly(c,...p) {
        const ys = p.filter((_,i) => i%2);
        const end = max(...ys);
        for (let y=round(min(...ys)); y<end; y++) {
            const cuts = [];
            for (let i=0,j=p.length-2; i<p.length; j=i,i+=2) {
                if ((p[i+1]>y) !== (p[j+1]>y))
                    cuts.push(round(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1])));
            }
            cuts.sort((a,b) => a-b);
            for (let i=0; i<cuts.length; i+=2) box(c,cuts[i],y,cuts[i+1]-cuts[i],1);
        }
    }
    function glow(c,x,y,r) {
        const g = ctx.createRadialGradient(x,y,0,x,y,r);
        g.addColorStop(0,c);
        g.addColorStop(1,c.slice(0,7)+'00');
        box(g,x-r,y-r,r*2,r*2);
    }
    function wash(y,h,...colors) {
        const g = ctx.createLinearGradient(0,y,0,y+h);
        colors.forEach((c,i) => g.addColorStop(i/(colors.length-1),c));
        box(g,-width/2,y,width,h);
    }
    function star(c,x,y,r) {
        box(c,x-r,y,2*r+1,1);
        box(c,x,y-r-1,1,2*r+3);
        if (r>=3) box(c,x-1,y-1,3,3);
    }
    function layer(paint) {
        const sheet = document.createElement('canvas');
        sheet.width = width;
        sheet.height = height;
        paint(brush(sheet));
        return (alpha = 1) => {
            if (alpha<=0) return;
            ctx.globalAlpha = alpha;
            ctx.drawImage(sheet,-width/2,0);
            ctx.globalAlpha = 1;
        };
    }
    return {ctx,box,line,oval,poly,glow,wash,star,layer};
}
