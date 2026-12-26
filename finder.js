(() => {
    const trigger = document.querySelector('.find-button');
    const dialog = document.querySelector('#finder');
    const input = dialog.querySelector('input');
    const list = dialog.querySelector('ul');
    const status = dialog.querySelector('[role=status]');
    const entries = [];
    function collect(group, selector, title) {
        document.querySelectorAll(selector).forEach(link => {
            const label = title?.(link) || link.textContent.trim();
            const row = document.createElement('li');
            const anchor = document.createElement('a');
            anchor.href = link.getAttribute('href');
            const tag = document.createElement('small');
            tag.textContent = group;
            anchor.append(label, tag);
            row.append(anchor);
            list.append(row);
            entries.push({row, anchor, text: [group, label, link.textContent].join(' ').toLowerCase()});
        });
    }
    collect('Page', '.main-nav a, .resume, .foot-row a[href="card.html"]');
    collect('Project', '.project, #more-projects a', a => a.querySelector('h3')?.textContent || a.textContent.trim());
    collect('Writing', '.post-list a', a => a.querySelector('h3,.post-title').textContent);
    collect('Contact', '.contact-links a, .foot-row a[href^="https"]');
    function filter() {
        const words = input.value.trim().toLowerCase().split(/\s+/);
        let count = 0;
        for (const entry of entries) {
            entry.row.hidden = !words.every(word => entry.text.includes(word));
            if (!entry.row.hidden) count++;
        }
        status.textContent = count ? count + ' results' : 'No matches. Try “Python” or “Writing”.';
        list.scrollTop = 0;
    }
    function open() {
        input.value = '';
        filter();
        dialog.showModal();
        input.focus();
    }
    trigger.hidden = false;
    trigger.onclick = open;
    input.oninput = filter;
    document.addEventListener('keydown', event => {
        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k' && !document.querySelector('dialog[open]')) {
            event.preventDefault();
            open();
        }
    });
    dialog.onkeydown = event => {
        const links = entries.filter(e => !e.row.hidden).map(e => e.anchor);
        if (event.target === input && event.key === 'Enter') links[0]?.click();
        if (!['ArrowDown','ArrowUp'].includes(event.key)) return;
        event.preventDefault();
        const i = links.indexOf(document.activeElement);
        const next = event.key === 'ArrowDown' ? i + 1 : i < 0 ? links.length - 1 : i - 1;
        (links[next] || input).focus();
    };
    dialog.onclick = event => {
        if (event.target.closest('a,button') || event.target === dialog) dialog.close();
    };
})();
