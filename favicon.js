(() => {
    const icon = document.querySelector('link[rel="icon"]');
    const open = icon.href;
    const blink = new Image();
    blink.src = new URL('blink.svg',open);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    setInterval(()=>{
        if (document.hidden || reduced.matches || !blink.naturalWidth) return;
        icon.href = blink.src;
        setTimeout(()=>icon.href=open,180);
    },18000);
})();
