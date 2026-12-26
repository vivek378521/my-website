// Keep the actual scene (and its input handlers) alive in the enlarged view.
const viewer = document.createElement('dialog');
viewer.className = 'theatre';
viewer.innerHTML = '<button type="button" aria-label="Exit fullscreen">×</button>';
document.body.append(viewer);
const close = viewer.querySelector('button');
let origin, scene, trigger, ownsFullscreen;

for (const figure of document.querySelectorAll('#gallery figure')) {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label','Fullscreen – '+figure.querySelector('h2').textContent.trim());
    button.innerHTML = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6"/></svg>';
    figure.querySelector('.settings').append(button);
    button.onclick = () => {
        trigger = button;
        origin = figure;
        scene = figure.querySelector('.scene');
        origin.style.height = origin.offsetHeight+'px';
        viewer.setAttribute('aria-label',figure.querySelector('h2').textContent);
        viewer.prepend(scene);
        viewer.showModal();
        // A modal cannot enter fullscreen directly. Expand its document when supported.
        ownsFullscreen = !document.fullscreenElement && document.fullscreenEnabled;
        if (ownsFullscreen) document.documentElement.requestFullscreen().catch(()=>{ ownsFullscreen=false; });
    };
}
function dismiss() {
    if (ownsFullscreen && document.fullscreenElement) document.exitFullscreen().catch(()=>{});
    viewer.close();
}
close.onclick = dismiss;
viewer.addEventListener('cancel',e=>{ e.preventDefault(); dismiss(); });
document.addEventListener('fullscreenchange',()=>{
    if (ownsFullscreen && !document.fullscreenElement && viewer.open) viewer.close();
});
viewer.addEventListener('close',()=>{
    origin.prepend(scene);
    origin.style.height = '';
    trigger.focus({preventScroll:true});
});
