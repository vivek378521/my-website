(() => {
    const menu = document.querySelector('.menu');
    if (menu) {
        const row = menu.closest('.nav-row');
        const nav = row.querySelector('nav');
        function toggle(open) {
            row.classList.toggle('open', open);
            menu.setAttribute('aria-expanded', String(open));
            if (open) nav.querySelector('a').focus();
        }
        menu.hidden = false;
        menu.addEventListener('click', () => toggle(!row.classList.contains('open')));
        document.addEventListener('click', event => {
            if (!row.contains(event.target) || event.target.closest('a')) toggle(false);
        });
        document.addEventListener('keydown', event => {
            if (event.key === 'Escape' && row.classList.contains('open')) {
                toggle(false);
                menu.focus();
            }
        });
        row.addEventListener('focusout', event => {
            if (!row.contains(event.relatedTarget)) toggle(false);
        });
        if (document.querySelector('#portal-view')) {
            const anchors = [...nav.querySelectorAll('a[href^="#"]')];
            const sections = anchors.map(a => document.querySelector(a.hash));
            let previous;
            function updateNav() {
                const current = sections.reduce((active, section, i) =>
                    section.getBoundingClientRect().top <= 120 ? i : active, 0);
                if (previous === current) return;
                previous = current;
                anchors.forEach((a, i) => {
                    if (i === current) a.setAttribute('aria-current', 'location');
                    else a.removeAttribute('aria-current');
                });
            }
            updateNav();
            window.addEventListener('scroll', updateNav, { passive: true });
        }
    }

    function revealHash() {
        const target = document.getElementById(location.hash.slice(1));
        const details = target?.closest('details');
        if (details) details.open = true;
    }
    document.querySelector('a[href="#verses"]')?.addEventListener('click', () => {
        document.querySelector('#verses').open = true;
    });
    window.addEventListener('hashchange', revealHash);
    revealHash();

    const more = document.querySelector('#more-projects');
    if (more) {
        const button = document.querySelector('.show-all');
        button.hidden = false;
        more.hidden = true;
        button.addEventListener('click', () => {
            more.hidden = !more.hidden;
            button.setAttribute('aria-expanded', String(!more.hidden));
            button.textContent = more.hidden ? 'More tools' : 'Hide tools';
        });
    }

    const search = document.querySelector('#search');
    if (search) {
        const items = [...document.querySelectorAll('.anime-item')];
        const results = document.querySelector('#results');
        const pick = document.querySelector('#anime-pick');
        // Draw from the actual reviews, without repeating until the deck runs out.
        let remaining = [];
        let previous;
        function pickShow() {
            if (!remaining.length) remaining = [...items];
            let index = Math.floor(Math.random() * remaining.length);
            if (remaining[index] === previous) index = (index + 1) % remaining.length;
            const [show] = remaining.splice(index, 1);
            previous = show;
            pick.querySelector('h2 span').textContent = show.querySelector('h3').textContent;
            pick.querySelector('.anime-tags').replaceWith(show.querySelector('.anime-tags').cloneNode(true));
            pick.querySelector('p').textContent = show.querySelector('p').textContent;
        }
        if (items.length) {
            pick.hidden = false;
            pickShow();
            pick.querySelector('button').addEventListener('click', pickShow);
        }
        search.hidden = false;
        search.addEventListener('input', () => {
            const query = search.value.trim().toLowerCase();
            let count = 0;
            for (const item of items) {
                item.hidden = !item.textContent.toLowerCase().includes(query);
                if (!item.hidden) count++;
            }
            results.textContent = query ? (count ? count + ' of ' + items.length : 'No matches. Try a different search.') : '';
        });
    }

    // Sharing stays in the browser. A mailto link only opens the visitor's draft.
    const emailButton = document.querySelector('.copy-email');
    if (emailButton) {
        const email = emailButton.previousElementSibling;
        const status = emailButton.nextElementSibling;
        let timer;
        emailButton.hidden = false;
        emailButton.addEventListener('click', async () => {
            clearTimeout(timer);
            try {
                await navigator.clipboard.writeText(email.textContent);
                status.textContent = 'Copied';
            } catch {
                const range = document.createRange();
                range.selectNodeContents(email);
                const selection = window.getSelection();
                selection.removeAllRanges();
                selection.addRange(range);
                status.textContent = 'Select and copy the address';
            }
            timer = setTimeout(() => { status.textContent = ''; }, 3000);
        });
    }

    const triggers = document.querySelectorAll('.share-profile');
    if (triggers.length && typeof HTMLDialogElement !== 'undefined') {
        const dialog = document.createElement('dialog');
        dialog.id = 'share';
        dialog.setAttribute('aria-labelledby', 'share-title');
        dialog.innerHTML = `
            <form method="dialog" class="share-head">
                <img src="my-face.jpeg" alt="" width="52" height="52">
                <div>
                    <h2 id="share-title">Share Vivek’s profile</h2>
                    <p>Product engineer · India · Remote</p>
                </div>
                <button aria-label="Close" autofocus>×</button>
            </form>
            <div class="share-link">
                <a href="https://peculiarvivek.com/">peculiarvivek.com</a>
                <button type="button" data-copy="link">Copy link</button>
            </div>
            <label for="intro-text">Introduction (editable)</label>
            <textarea id="intro-text" rows="7" maxlength="1000"></textarea>
            <p role="status"></p>
            <div class="share-actions">
                <button class="btn btn-primary" type="button" data-copy="intro">Copy intro</button>
                <a class="btn draft">Open email draft ↗</a>
            </div>`;
        document.body.appendChild(dialog);
        const intro = dialog.querySelector('textarea');
        const draft = dialog.querySelector('.draft');
        const profile = dialog.querySelector('.share-link a');
        const copy = dialog.querySelector('[data-copy=intro]');
        const status = dialog.querySelector('[role=status]');
        intro.value = 'Vivek Khatri is a product engineer who built data pipelines handling 1M+ API requests a month and helped scale a K–12 platform to 100,000+ participants.\n\n' + profile.href + '\nvvk3785@gmail.com';

        function updateDraft() {
            status.textContent = '';
            copy.disabled = !intro.value.trim();
            if (copy.disabled) draft.removeAttribute('href');
            else draft.href = 'mailto:?subject=Vivek%20Khatri%20%E2%80%94%20Product%20Engineer&body=' +
                encodeURIComponent(intro.value.replaceAll('\n', '\r\n'));
        }

        intro.addEventListener('input', updateDraft);
        updateDraft();
        triggers.forEach(button => {
            button.hidden = false;
            button.addEventListener('click', () => {
                status.textContent = '';
                dialog.showModal();
            });
        });
        dialog.querySelectorAll('[data-copy]').forEach(button => {
            button.addEventListener('click', async () => {
                const linkOnly = button.dataset.copy === 'link';
                try {
                    await navigator.clipboard.writeText(linkOnly ? profile.href : intro.value);
                    status.textContent = linkOnly ? 'Profile link copied.' : 'Introduction copied.';
                } catch {
                    if (linkOnly) {
                        const range = document.createRange();
                        range.selectNodeContents(profile);
                        const selection = window.getSelection();
                        selection.removeAllRanges();
                        selection.addRange(range);
                    } else {
                        intro.focus();
                        intro.select();
                    }
                    status.textContent = 'Copy the selected text using your device’s copy command.';
                }
            });
        });
    }

    const levels = [100, 115, 130];
    let size = 0;
    try { size = Number(localStorage.getItem('vk-text-size')) || 0; } catch {}
    if (!levels[size]) size = 0;
    function applySize() {
        document.documentElement.style.fontSize = levels[size] + '%';
    }
    applySize();
    document.querySelectorAll('[data-text-size]').forEach(button => {
        button.addEventListener('click', () => {
            const action = button.dataset.textSize;
            size = action === 'reset' ? 0 : Math.max(0, Math.min(2, size + (action === 'up' ? 1 : -1)));
            applySize();
            try { localStorage.setItem('vk-text-size', size); } catch {}
        });
    });
})();
