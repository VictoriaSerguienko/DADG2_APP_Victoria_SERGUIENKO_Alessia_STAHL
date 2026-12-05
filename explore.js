(() => {
    const search = document.querySelector('#explore-search');
    const scopes = Array.from(document.querySelectorAll('[data-discovery-scope]'));
    const banner = document.querySelector('#explore-nearby-banner');
    const empty = document.querySelector('#explore-empty');
    const filterSummary = document.querySelector('#explore-active-filters');
    const resultCount = document.querySelector('#explore-result-count');
    const week = document.querySelector('#explore-week');
    const hobbiesGrid = document.querySelector('.hobbiescards');
    const filters = document.querySelector('#explore-filters');
    const categoryInput = filters.querySelector('form').elements.category;
    const scopeInput = filters.querySelector('form').elements.scope;
    const detail = document.querySelector('#explore-detail');
    const detailTitle = document.querySelector('#explore-detail-title');
    const detailContent = document.querySelector('#explore-detail-content');
    const closeDetail = document.querySelector('#close-explore-detail');
    const unavailable = document.querySelector('#explore-unavailable');
    const demoProfile = window.linkz.demoProfile;
    const { normalize, fieldOf, matchesScope, profileColor } = window.linkz;
    const attendanceKey = 'linkz.explore.attendance.v1';
    let viewer = demoProfile;
    let activeScope = 'all';
    let category = 'all';
    let attending = readAttendance();

    const hobbies = {
        reading: { title: 'Reading', description: 'Swap recommendations and talk about the books that stay with you.' },
        crochet: { title: 'Crochet', description: 'Share patterns, show what you are making and trade tips.' },
        cooking: { title: 'Cooking', description: 'Share recipes and ideas for your next meal with friends.' },
    };
    const events = {
        coffee: {
            title: 'Creative Coffee Chat', time: 'Fri 9 AM', place: 'Downtown · 1.5 km',
            photo: './LINKZ/IMAGES/COFFEE.jpg', count: 6, nearby: true,
            fields: ['design', 'sound', 'film', 'writing'],
            description: 'Meet other creatives over coffee and talk about the projects you are working on.',
        },
        portfolio: {
            title: 'Online Portfolio Review', time: 'Sun 5 PM', place: 'Online · Open to all',
            photo: './LINKZ/IMAGES/ONLINE.jpg', count: 20, nearby: false,
            fields: ['design', 'film', 'writing'],
            description: 'Bring one project you would like feedback on and take turns reviewing each other’s work.',
        },
    };

    const sections = Array.from(document.querySelectorAll('[data-explore-section]'), (element) => ({
        element,
        entries: Array.from(element.querySelectorAll('[data-explore-item]'), (card) => {
            const key = card.dataset.exploreItem;
            let item;
            if (key === 'person') {
                const image = card.querySelector('img');
                const { fields, photo } = window.linkz.profiles.find((profile) => profile.photo === image.getAttribute('src'));
                const color = profileColor(photo);
                card.style.setProperty('--profile-card-color', color);
                item = {
                    title: `${fields.firstName} ${fields.lastName}`,
                    meta: `${fields.title} · ${fields.age} · ${fields.workplace}`,
                    description: fields.about,
                    interests: fields.interests,
                    handle: card.querySelector('p').textContent,
                    photo,
                    color,
                    city: fields.workplace.split(' · ').at(-1),
                    fields: [fieldOf(fields.title)],
                    category: 'people',
                };
            } else if (events[key]) {
                item = { ...events[key], key, category: 'events', counter: card.querySelector('[data-event-count]') };
            } else {
                item = { ...hobbies[key], category: 'hobbies' };
            }
            card.querySelector('.explore-card-action').addEventListener('click', () => showItem(item));
            return { card, item };
        }),
    }));

    function readAttendance() {
        try {
            const ids = JSON.parse(localStorage.getItem(attendanceKey));
            return new Set(Array.isArray(ids) ? ids : []);
        } catch {
            return new Set();
        }
    }

    function goingText(item) {
        return `${item.count + Number(attending.has(item.key))} going`;
    }

    function matchesFilters(item, terms) {
        if (category !== 'all' && item.category !== category) return false;
        if (!matchesScope(item, activeScope, viewer)) return false;
        const searchable = normalize([item.title, item.meta, item.time, item.place, item.description, item.interests, item.handle]
            .filter(Boolean).join(' '));
        return terms.every((term) => searchable.includes(term));
    }

    function applyFilters() {
        const query = normalize(search.value);
        const terms = query ? query.split(/\s+/) : [];
        let visibleCount = 0;
        for (const { element, entries } of sections) {
            let count = 0;
            for (const { card, item } of entries) {
                card.hidden = !matchesFilters(item, terms);
                if (!card.hidden) count++;
            }
            if (element.contains(hobbiesGrid)) hobbiesGrid.dataset.visibleCount = String(count);
            element.hidden = count === 0;
            visibleCount += count;
        }
        banner.hidden = Boolean(query) || activeScope === 'field' || !['all', 'events'].includes(category);
        empty.hidden = visibleCount > 0;
        filterSummary.hidden = !query && activeScope === 'all' && category === 'all';
        resultCount.textContent = `${visibleCount} ${visibleCount === 1 ? 'result' : 'results'}`;
    }

    function selectScope(scope, reset = false) {
        activeScope = scope;
        if (reset) {
            category = 'all';
            search.value = '';
        }
        for (const option of scopes) option.setAttribute('aria-pressed', String(option.dataset.discoveryScope === scope));
        applyFilters();
    }

    function textElement(tag, value) {
        const element = document.createElement(tag);
        element.textContent = value;
        return element;
    }

    function action(label, callback) {
        const button = textElement('button', label);
        button.type = 'button';
        button.className = 'discovery-dialog-button';
        button.addEventListener('click', callback);
        return button;
    }

    function showDetail(title, children, color) {
        detailTitle.textContent = title;
        detail.classList.toggle('profile-color-dialog', Boolean(color));
        if (color) detail.style.setProperty('--profile-card-color', color);
        detailContent.replaceChildren(...children);
        if (!detail.open) detail.showModal();
        closeDetail.focus();
    }

    function detailSection(title, content) {
        const section = document.createElement('section');
        section.className = 'discovery-detail-section';
        section.append(textElement('h3', title), content);
        return section;
    }

    function showItem(item) {
        if (item.category === 'hobbies') {
            unavailable.showModal();
            return;
        }
        const children = [];
        if (item.photo) {
            const cover = document.createElement('div');
            cover.className = 'discovery-detail-cover';
            const image = document.createElement('img');
            image.className = 'discovery-detail-photo';
            image.src = item.photo;
            image.alt = '';
            cover.append(image);
            if (item.meta) cover.append(textElement('p', item.meta));
            children.push(cover);
        }
        if (item.category === 'people') {
            children.push(detailSection('About', textElement('p', item.description)));
            const interests = document.createElement('ul');
            interests.className = 'discovery-interest-tags';
            interests.append(...item.interests.split(' · ').map((interest) => textElement('li', interest)));
            children.push(detailSection('Interests', interests));
            const fullProfile = action('View full profile', () => unavailable.showModal());
            fullProfile.setAttribute('aria-haspopup', 'dialog');
            children.push(fullProfile);
        } else {
            children.push(textElement('p', item.description));
        }
        if (item.category === 'events') {
            const going = textElement('p', goingText(item));
            const feedback = textElement('p', '');
            feedback.setAttribute('role', 'status');
            feedback.hidden = true;
            const join = action('', () => {
                if (attending.has(item.key)) attending.delete(item.key);
                else attending.add(item.key);
                refreshEvent();
                feedback.hidden = false;
                try {
                    localStorage.setItem(attendanceKey, JSON.stringify([...attending]));
                    feedback.textContent = 'Attendance updated on this device.';
                } catch {
                    feedback.textContent = 'Attendance updated for this visit.';
                }
            });
            function refreshEvent() {
                const isGoing = attending.has(item.key);
                join.textContent = isGoing ? 'Going' : 'Count me in';
                join.setAttribute('aria-pressed', String(isGoing));
                going.textContent = goingText(item);
                item.counter.textContent = going.textContent;
            }
            refreshEvent();
            const facts = document.createElement('dl');
            facts.className = 'explore-event-facts';
            for (const [label, value] of [['When', item.time], ['Where', item.place]]) {
                const fact = document.createElement('div');
                fact.append(textElement('dt', label), textElement('dd', value));
                facts.append(fact);
            }
            const response = document.createElement('div');
            response.className = 'explore-event-response';
            response.append(going, join);
            const more = action('Discover more about the event', () => unavailable.showModal());
            more.classList.add('discovery-dialog-button-outline');
            more.setAttribute('aria-haspopup', 'dialog');
            children.push(facts, response, more, feedback);
        }
        showDetail(item.title, children, item.color);
    }

    search.addEventListener('input', applyFilters);
    search.form.addEventListener('submit', (event) => {
        event.preventDefault();
        search.focus();
        applyFilters();
    });
    for (const option of scopes) {
        const scope = option.dataset.discoveryScope;
        option.addEventListener('click', () => selectScope(scope, scope === 'all'));
    }
    document.querySelector('#clear-explore-filters').addEventListener('click', () => {
        selectScope('all', true);
        search.focus();
    });
    banner.querySelector('button').addEventListener('click', () => {
        category = 'events';
        selectScope('nearby');
        week.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    });
    document.querySelector('#open-explore-filters').addEventListener('click', () => {
        filters.returnValue = '';
        categoryInput.value = category;
        scopeInput.value = activeScope;
        filters.showModal();
    });
    filters.addEventListener('close', () => {
        if (filters.returnValue !== 'apply') return;
        category = categoryInput.value;
        selectScope(scopeInput.value);
    });
    document.querySelector('#more-hobbies').addEventListener('click', () => unavailable.showModal());
    closeDetail.addEventListener('click', () => detail.close());

    for (const { entries } of sections) {
        for (const { item } of entries) {
            if (item.counter) item.counter.textContent = goingText(item);
        }
    }
    window.linkz.loadProfile().then((profile) => {
        if (profile) viewer = profile;
        if (activeScope !== 'all') applyFilters();
    }).catch(() => {
        // The example account still provides a field and city for the filters.
    });
})();
