// The menu for every page. Add or move a tool here, and on the home page.
(function () {
    const root = new URL('.', document.currentScript.src);
    const menu = [
        ['Business', [
            ['business-modelling', 'Business Model'],
            ['market-projection', 'Market Sizing'],
            ['ltv-analyzer', 'LTV Analyzer'],
            ['cac-analyzer', 'CAC Analyzer']
        ]],
        ['Projections', [
            ['financial-model', 'Financial Model'],
            ['cash-management', 'Cash Flow'],
            ['j-curve-explorer', 'J-Curve'],
            ['sensitivity', 'Sensitivity & Monte Carlo']
        ]],
        ['Investment', [
            ['risk-visualizer', 'Risk Visualizer'],
            ['vc-valuation', 'VC Valuation'],
            ['cap-table', 'Cap Table'],
            ['venture-loan', 'Venture Loan']
        ]],
        ['guide', 'Guide'],
        ['glossary', 'Glossary']
    ];

    const list = document.querySelector('.site-nav .nav-links');
    if (!list) return;

    const link = ([folder, label]) => {
        const item = document.createElement('li');
        const a = document.createElement('a');
        a.href = new URL(folder + '/', root).href;
        a.textContent = label;
        if (location.pathname.startsWith(new URL(a.href).pathname)) {
            a.className = 'active';
            a.setAttribute('aria-current', 'page');
        }
        item.append(a);
        return item;
    };

    const buttons = [];
    const closeAll = (except) => buttons.forEach(b => {
        if (b !== except) b.setAttribute('aria-expanded', 'false');
    });

    menu.forEach((entry, i) => {
        if (!Array.isArray(entry[1])) return list.append(link(entry));
        const [label, tools] = entry;
        const item = document.createElement('li');
        const button = document.createElement('button');
        const sub = document.createElement('ul');
        item.className = 'nav-group';
        sub.className = 'nav-menu';
        sub.id = 'nav-menu-' + i;
        sub.append(...tools.map(link));
        button.type = 'button';
        button.textContent = label;
        button.setAttribute('aria-expanded', 'false');
        button.setAttribute('aria-controls', sub.id);
        if (sub.querySelector('.active')) button.className = 'active';
        button.addEventListener('click', () => {
            closeAll(button);
            button.setAttribute('aria-expanded', String(button.getAttribute('aria-expanded') !== 'true'));
        });
        item.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') { closeAll(); button.focus(); }
        });
        item.addEventListener('focusout', (e) => {
            if (e.relatedTarget && !item.contains(e.relatedTarget)) button.setAttribute('aria-expanded', 'false');
        });
        buttons.push(button);
        item.append(button, sub);
        list.append(item);
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.nav-group')) closeAll();
    });
})();
