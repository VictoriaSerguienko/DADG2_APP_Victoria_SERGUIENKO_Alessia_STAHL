(() => {
    const filters = document.querySelector('.network-filters');
    const tabs = Array.from(filters.querySelectorAll('button'));
    const matches = document.querySelector('#match-list');
    const likes = document.querySelector('#like-list');
    const chats = document.querySelector('#chat-list');
    const savedList = document.querySelector('#saved-list');
    const template = document.querySelector('#network-person');
    const thread = document.querySelector('#thread');
    const threadTitle = document.querySelector('#thread-name');
    const messages = document.querySelector('#thread-messages');
    const emptyThread = document.querySelector('#thread-empty');
    const form = document.querySelector('.thread-form');
    const messageInput = document.querySelector('#chat-message');
    const status = document.querySelector('#network-status');
    const profileDialog = document.querySelector('#network-profile');
    let network = window.linkz.readNetwork();
    let activeView = 'matches';
    let contact;

    function button(label, action, outline = false) {
        const element = document.createElement('button');
        element.type = 'button';
        element.className = outline ? 'account-button account-button-outline' : 'account-button';
        element.textContent = label;
        element.addEventListener('click', action);
        return element;
    }

    function portrait(element, person) {
        if (!person.photo) return;
        const image = document.createElement('img');
        image.src = person.photo;
        image.alt = '';
        image.loading = 'lazy';
        element.append(image);
    }

    function emptyRow(text) {
        const row = document.createElement('li');
        row.className = 'network-empty account-panel';
        row.textContent = text;
        return row;
    }

    function renderPeople() {
        const visibleMatches = network.matches.filter(({ photo }) => photo);
        const visibleLikes = network.likes.filter(({ photo }) => photo);
        matches.replaceChildren(...visibleMatches.map((person) => personCard(person, 'matches')));
        if (!visibleMatches.length) matches.append(emptyRow('Tes matchs apparaîtront ici.'));
        likes.replaceChildren(...visibleLikes.map((person) => personCard(person, 'likes')));
        if (!visibleLikes.length) likes.append(emptyRow('Tu as vu tous tes likes reçus.'));

        const saved = network.saved;
        savedList.replaceChildren(...saved.map((person) => personCard(person, 'saved')));
        if (!saved.length) savedList.append(emptyRow('Utilise le signet sur Home pour retrouver un profil ici.'));

        const conversations = visibleMatches.filter((person) => network.threads[person.id]?.length);
        chats.replaceChildren(...conversations.map(chatRow));
        if (!conversations.length) chats.append(emptyRow('Tu peux lancer une conversation depuis un match.'));
    }

    function personCard(person, view) {
        const card = template.content.firstElementChild.cloneNode(true);
        const preview = card.querySelector('.network-card-preview');
        preview.setAttribute('aria-label', `Voir le profil de ${person.name}`);
        preview.addEventListener('click', () => viewProfile(person));
        portrait(card.querySelector('.network-portrait'), person);
        card.querySelector('h2').textContent = person.name;
        card.querySelector('.network-person-role').textContent = person.title;
        const meta = card.querySelector('.network-person-meta');
        meta.textContent = [person.age, person.city].filter(Boolean).join(' · ');
        meta.hidden = !meta.textContent;
        const actions = card.querySelector('.network-person-actions');
        if (view === 'likes') {
            actions.append(button('Matcher', () => reactToLike(person, true)));
            actions.append(button('Passer', () => reactToLike(person, false), true));
        } else if (view === 'saved') {
            actions.append(button('Retirer des favoris', () => removeSaved(person), true));
        } else {
            actions.append(button('Discuter', () => openChat(person)));
        }
        return card;
    }

    function viewProfile(person) {
        const profile = window.linkz.describeProfile(person);
        profileDialog.style.setProperty('--profile-card-color', window.linkz.profileColor(profile.photo));
        profileDialog.querySelector('#network-profile-name').textContent = profile.name;
        profileDialog.querySelector('#network-profile-photo').src = profile.photo;
        profileDialog.querySelector('#network-profile-meta').textContent = [profile.title, profile.age, profile.workplace || profile.city]
            .filter(Boolean).join(' · ');
        for (const [sectionId, value] of [['network-profile-about', profile.description], ['network-profile-languages', profile.languages]]) {
            const section = profileDialog.querySelector(`#${sectionId}`);
            section.hidden = !value;
            section.querySelector('p').textContent = value ?? '';
        }
        const interests = profileDialog.querySelector('#network-profile-interests');
        interests.hidden = !profile.interests;
        const tags = profile.interests?.split(' · ') ?? [];
        interests.querySelector('ul').replaceChildren(...tags.map((interest) => {
            const tag = document.createElement('li');
            tag.textContent = interest;
            return tag;
        }));
        profileDialog.showModal();
    }

    function removeSaved(person) {
        try {
            network = window.linkz.setSavedProfile(person, false);
            status.textContent = `Le profil de ${person.name} a été retiré de tes favoris.`;
            renderPeople();
            (savedList.querySelector('button') ?? tabs.find(({ dataset }) => dataset.networkView === 'saved')).focus();
        } catch {
            status.textContent = 'Impossible de modifier tes favoris sur cet appareil.';
        }
    }

    function chatRow(person) {
        const row = document.createElement('li');
        const action = document.createElement('button');
        action.type = 'button';
        action.className = 'network-chat';
        action.addEventListener('click', () => openChat(person));

        const photo = document.createElement('span');
        photo.className = 'network-portrait';
        portrait(photo, person);
        const text = document.createElement('span');
        text.className = 'network-chat-text';
        const name = document.createElement('strong');
        name.textContent = person.name;
        const preview = document.createElement('span');
        preview.textContent = network.threads[person.id].at(-1).text;
        text.append(name, preview);
        const icon = document.createElement('img');
        icon.className = 'network-chat-icon';
        icon.src = './LINKZ/ICONES/chat.svg';
        icon.alt = '';
        action.append(photo, text, icon);
        row.append(action);
        return row;
    }

    function reactToLike(person, accept) {
        try {
            if (accept) {
                network = window.linkz.recordMatch(person);
                status.textContent = `Tu as matché avec ${person.name} !`;
            } else {
                network = window.linkz.updateNetwork((next) => {
                    next.likes = next.likes.filter(({ id }) => id !== person.id);
                });
                status.textContent = '';
            }
            renderPeople();
            (likes.querySelector('button') ?? tabs.find(({ dataset }) => dataset.networkView === 'likes')).focus();
        } catch {
            status.textContent = 'Impossible d’enregistrer cette action sur cet appareil.';
        }
    }

    function showView(view) {
        activeView = view;
        contact = undefined;
        filters.hidden = false;
        thread.hidden = true;
        status.textContent = '';
        for (const tab of tabs) {
            const selected = tab.dataset.networkView === activeView;
            tab.setAttribute('aria-pressed', String(selected));
            document.getElementById(tab.dataset.networkView).hidden = !selected;
        }
    }

    function renderThread() {
        const conversation = network.threads[contact.id] ?? [];
        emptyThread.hidden = conversation.length > 0;
        messages.replaceChildren(...conversation.map((message) => {
            const item = document.createElement('li');
            item.classList.toggle('mine', message.mine);
            item.textContent = message.text;
            return item;
        }));
    }

    function openChat(person) {
        contact = person;
        filters.hidden = true;
        document.getElementById(activeView).hidden = true;
        thread.hidden = false;
        threadTitle.textContent = person.name;
        messageInput.value = '';
        status.textContent = '';
        renderThread();
        threadTitle.focus();
    }

    form.addEventListener('submit', (event) => {
        event.preventDefault();
        const text = messageInput.value.trim();
        if (!text || !contact) return;

        try {
            network = window.linkz.updateNetwork((next) => {
                const conversation = next.threads[contact.id] ??= [];
                conversation.push({ text, mine: true });
            });
            messageInput.value = '';
            status.textContent = '';
            renderThread();
            renderPeople();
            messageInput.focus();
        } catch {
            status.textContent = 'Impossible d’enregistrer ce message sur cet appareil.';
        }
    });

    for (const tab of tabs) tab.addEventListener('click', () => showView(tab.dataset.networkView));
    document.querySelector('#thread-profile').addEventListener('click', () => {
        if (contact) viewProfile(contact);
    });
    thread.querySelector('.thread-back').addEventListener('click', () => {
        showView(activeView);
        tabs.find(({ dataset }) => dataset.networkView === activeView).focus();
    });

    function refreshNetwork() {
        network = window.linkz.readNetwork();
        renderPeople();
        if (contact) renderThread();
    }

    window.addEventListener('pageshow', refreshNetwork);
    window.addEventListener('storage', refreshNetwork);
    renderPeople();
})();
