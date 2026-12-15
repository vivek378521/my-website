// Each scene keeps its own clock. Freeze time while the artwork is off screen.
export function animate(scene, draw, onChange) {
    const button = scene.querySelector('.motion');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let moving = !reduced.matches, visible = false, frame, previous;

    function tick(now) {
        const delta = now-previous;
        if (delta >= 1000/60-1) {
            previous = now;
            draw(Math.min(.06,delta/1000));
        }
        frame = requestAnimationFrame(tick);
    }

    function sync() {
        const running = moving && visible && !document.hidden;
        button.setAttribute('aria-pressed',moving);
        onChange?.(running);
        cancelAnimationFrame(frame);
        if (running) {
            previous = performance.now();
            frame = requestAnimationFrame(tick);
        }
    }

    button.addEventListener('click',() => {
        moving = !moving;
        sync();
    });
    document.addEventListener('visibilitychange',sync);
    reduced.addEventListener('change',() => {
        moving = !reduced.matches;
        sync();
    });
    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
    }).observe(scene.querySelector('canvas'));

    draw(0);
    sync();
    scene.querySelector('.settings').hidden = false;
    scene.querySelector('.hint').hidden = false;
    return { get moving() { return moving; }, sync };
}
