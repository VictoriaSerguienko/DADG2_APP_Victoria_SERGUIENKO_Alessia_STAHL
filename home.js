const profile = document.querySelector('.profil');
const card = profile.querySelector('.cardinfo');
const openButton = card.querySelector('.card-open');
const closeButton = card.querySelector('.card-close');
const saveButton = card.querySelector('.card-save');
const saveStatus = card.querySelector('.card-save-status');
const details = card.querySelector('#card-details');
const reactions = profile.querySelector('.swipeoptions');
const likeButton = reactions.querySelector('.profile-like');
const dislikeButton = reactions.querySelector('.profile-dislike');
const photo = profile.querySelector('.profile-photo');
const themeColor = document.querySelector('meta[name="theme-color"]');
const refreshButton = profile.querySelector('.profile-refresh');
const matchStatus = document.querySelector('.profile-match');
const visualViewport = window.visualViewport;
const emptyState = document.querySelector('.profile-empty');
const restartButton = emptyState.querySelector('.profile-restart');
const emptyTitle = emptyState.querySelector('h2');
const scopes = Array.from(document.querySelectorAll('[data-discovery-scope]'));
const filters = document.querySelector('#home-filters');
const filterScope = filters.querySelector('form').elements.scope;
const profileFields = Array.from(profile.querySelectorAll('[data-profile-field]'));
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const matchChance = 0.4;
const profiles = window.linkz.profiles.map((candidate) => {
    const { city, title } = window.linkz.matchDetails(candidate);
    return {
        ...candidate,
        color: window.linkz.profileColor(candidate.photo),
        scopeDetails: { city, fields: [window.linkz.fieldOf(title)] },
        reaction: null,
    };
});

let activeProfile;
let activeScope = 'all';
let viewer = window.linkz.demoProfile;
let changingProfile = false;
let expanded = false;
let homeScroll = 0;
let touchGesture;
let mouseGesture;
let ignoreClick = false;

function setExpanded(nextExpanded, focusButton = false) {
    if (changingProfile || expanded === nextExpanded) return;

    const moveFocus = focusButton || card.contains(document.activeElement);
    if (nextExpanded) homeScroll = window.scrollY;

    expanded = nextExpanded;
    card.classList.toggle('is-expanded', expanded);
    openButton.setAttribute('aria-expanded', String(expanded));
    openButton.inert = expanded;
    closeButton.inert = !expanded;
    details.inert = !expanded;
    reactions.inert = expanded;
    refreshButton.inert = expanded;

    if (moveFocus) {
        const button = expanded ? closeButton : openButton;
        button.focus({ preventScroll: true });
    }

    const targetScroll = expanded ? 0 : homeScroll;
    if (window.scrollY !== targetScroll) {
        window.scrollTo({ top: targetScroll, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    }
}

function displayProfile(nextProfile) {
    activeProfile = nextProfile;
    profile.hidden = !activeProfile;
    emptyState.hidden = Boolean(activeProfile);
    if (!activeProfile) {
        emptyTitle.textContent = activeScope === 'all' ? 'Tu as vu tous les profils' : 'Aucun autre profil ne correspond à ce filtre';
        restartButton.textContent = activeScope === 'all' ? 'Revoir les profils' : 'Voir tous les profils';
        return;
    }

    document.body.style.setProperty('--home-background', activeProfile.color);
    themeColor.content = activeProfile.color;
    photo.src = activeProfile.photo;
    profile.classList.toggle('has-cream-icons', Boolean(activeProfile.creamIcons));
    for (const field of profileFields) {
        field.textContent = activeProfile.fields[field.dataset.profileField] ?? '';
    }
    saveStatus.textContent = '';
    syncBookmark();
}

function nextAvailableProfile() {
    return profiles.find((candidate) => candidate.reaction === null &&
        window.linkz.matchesScope(candidate.scopeDetails, activeScope, viewer));
}

function selectScope(scope) {
    if (changingProfile) return;
    setExpanded(false);
    resetProfileMotion();
    activeScope = scope;
    for (const option of scopes) {
        option.setAttribute('aria-pressed', String(option.dataset.discoveryScope === scope));
    }
    displayProfile(nextAvailableProfile());
}

function syncBookmark() {
    if (!activeProfile) return;
    const saved = window.linkz.readNetwork().saved;
    saveButton.setAttribute('aria-pressed', String(saved.some(({ id }) => id === activeProfile.photo)));
}

function resetProfileMotion() {
    profile.style.transform = '';
    delete reactions.dataset.activeReaction;
}

function reloadProfiles() {
    if (changingProfile) return;

    resetProfileMotion();
    for (const candidate of profiles) candidate.reaction = null;
    displayProfile(nextAvailableProfile());
}

function positionMatch() {
    if (!visualViewport || !matchStatus.textContent) return;

    const { offsetLeft, offsetTop, width, height } = visualViewport;
    matchStatus.style.setProperty('--match-center-x', `${offsetLeft + width / 2}px`);
    matchStatus.style.setProperty('--match-center-y', `${offsetTop + height / 2}px`);
    matchStatus.style.setProperty('--match-viewport-width', `${width}px`);
}

async function reactToProfile(reaction, direction = reaction === 'like' ? 1 : -1) {
    if (changingProfile || expanded || !activeProfile) return;

    changingProfile = true;
    activeProfile.reaction = reaction;
    reactions.dataset.activeReaction = reaction;
    const matched = reaction === 'like' && Math.random() < matchChance;
    const moveFocus = profile.contains(document.activeElement);
    if (matched) {
        matchStatus.textContent = 'It’s a match!';
        positionMatch();
        try {
            window.linkz.recordMatch(window.linkz.matchDetails(activeProfile));
        } catch {
            matchStatus.textContent += ' Enregistrement indisponible.';
        }
    }

    const exit = reducedMotion.matches ? null : profile.animate([
        { transform: profile.style.transform || 'none', opacity: 1 },
        { transform: `translateX(${direction * 100}vw) rotate(${direction * 12}deg)`, opacity: 0 },
    ], { duration: 260, easing: 'ease-in', fill: 'forwards' });
    const feedbackDuration = matched ? 1000 : reducedMotion.matches ? 150 : 0;
    const feedback = feedbackDuration ? new Promise((resolve) => window.setTimeout(resolve, feedbackDuration)) : undefined;
    await Promise.all([exit?.finished, feedback]);

    resetProfileMotion();
    displayProfile(nextAvailableProfile());
    exit?.cancel();
    matchStatus.textContent = '';

    if (activeProfile && !reducedMotion.matches) {
        await profile.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180 }).finished;
    }
    if (moveFocus && !activeProfile) restartButton.focus({ preventScroll: true });
    changingProfile = false;
}

function startGesture(point, target) {
    return {
        x: point.clientX,
        y: point.clientY,
        vertical: card.contains(target) && (!expanded || window.scrollY <= 1),
        horizontal: !expanded,
        axis: null,
    };
}

function reactionForSwipe(x) {
    return x > 0 ? 'like' : 'dislike';
}

function trackGesture(gesture, point) {
    const x = point.clientX - gesture.x;
    const y = point.clientY - gesture.y;
    if (!gesture.axis) {
        if (Math.max(Math.abs(x), Math.abs(y)) < 8) return false;

        if (Math.abs(x) > Math.abs(y)) gesture.axis = gesture.horizontal ? 'horizontal' : 'ignored';
        else gesture.axis = gesture.vertical && y * (expanded ? 1 : -1) > 0 ? 'vertical' : 'ignored';
    }
    if (gesture.axis === 'horizontal') {
        if (Math.abs(x) >= 8) reactions.dataset.activeReaction = reactionForSwipe(x);
        else delete reactions.dataset.activeReaction;

        if (!reducedMotion.matches) {
            const tilt = Math.max(-12, Math.min(12, x / 18));
            profile.style.transform = `translateX(${x}px) rotate(${tilt}deg)`;
        }
    }
    return gesture.axis !== 'ignored';
}

function finishGesture(gesture, point) {
    if (!trackGesture(gesture, point)) return;

    const x = point.clientX - gesture.x;
    const y = point.clientY - gesture.y;
    if (gesture.axis === 'horizontal') {
        ignoreClick = true;
        if (Math.abs(x) >= 64) reactToProfile(reactionForSwipe(x), Math.sign(x));
        else resetProfileMotion();
    } else if (y * (expanded ? 1 : -1) >= 48) {
        ignoreClick = true;
        setExpanded(!expanded);
    }
}

openButton.addEventListener('click', () => setExpanded(true, true));
closeButton.addEventListener('click', () => setExpanded(false, true));
saveButton.addEventListener('click', () => {
    if (changingProfile || !activeProfile) return;
    const person = window.linkz.matchDetails(activeProfile);
    const saved = window.linkz.readNetwork().saved;
    const shouldSave = !saved.some(({ id }) => id === person.id);
    try {
        window.linkz.setSavedProfile(person, shouldSave);
        saveStatus.textContent = '';
        syncBookmark();
    } catch {
        saveStatus.textContent = 'Impossible de modifier tes favoris sur cet appareil.';
    }
});
likeButton.addEventListener('click', () => reactToProfile('like'));
dislikeButton.addEventListener('click', () => reactToProfile('dislike'));
refreshButton.addEventListener('click', reloadProfiles);
restartButton.addEventListener('click', () => {
    if (activeScope === 'all') reloadProfiles();
    else selectScope('all');
    if (activeProfile) likeButton.focus({ preventScroll: true });
});

for (const option of scopes) option.addEventListener('click', () => selectScope(option.dataset.discoveryScope));
document.querySelector('#open-home-filters').addEventListener('click', () => {
    if (changingProfile) return;
    filters.returnValue = '';
    filterScope.value = activeScope;
    filters.showModal();
});
filters.addEventListener('close', () => {
    if (filters.returnValue === 'apply') selectScope(filterScope.value);
});

window.linkz.loadProfile().then((stored) => {
    if (!stored) return;
    viewer = stored;
    if (activeScope !== 'all') selectScope(activeScope);
}).catch(() => {
    // The demonstration profile supplies the initial field and city.
});
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && expanded) setExpanded(false, true);
});

profile.addEventListener('touchstart', (event) => {
    touchGesture = undefined;
    if (changingProfile) return;
    if (event.touches.length !== 1) {
        resetProfileMotion();
        return;
    }

    const touch = event.touches[0];
    touchGesture = { ...startGesture(touch, event.target), id: touch.identifier };
}, { passive: true });

profile.addEventListener('touchmove', (event) => {
    if (!touchGesture || changingProfile || event.touches.length !== 1) return;
    if (trackGesture(touchGesture, event.touches[0]) && event.cancelable) event.preventDefault();
}, { passive: false });

profile.addEventListener('touchend', (event) => {
    if (!touchGesture) return;

    const touch = Array.from(event.changedTouches).find((point) => point.identifier === touchGesture.id);
    if (touch && !changingProfile) finishGesture(touchGesture, touch);
    touchGesture = undefined;
});

profile.addEventListener('touchcancel', () => {
    touchGesture = undefined;
    if (!changingProfile) resetProfileMotion();
});

profile.addEventListener('pointerdown', (event) => {
    ignoreClick = false;
    if (changingProfile || event.pointerType === 'touch' || event.button !== 0) return;
    mouseGesture = { ...startGesture(event, event.target), id: event.pointerId };
});

window.addEventListener('pointermove', (event) => {
    if (mouseGesture?.id === event.pointerId && !changingProfile) trackGesture(mouseGesture, event);
});

window.addEventListener('pointerup', (event) => {
    if (mouseGesture?.id !== event.pointerId) return;
    if (!changingProfile) finishGesture(mouseGesture, event);
    mouseGesture = undefined;
});

window.addEventListener('pointercancel', (event) => {
    if (mouseGesture?.id !== event.pointerId) return;
    mouseGesture = undefined;
    if (!changingProfile) resetProfileMotion();
});

profile.addEventListener('dragstart', (event) => event.preventDefault());
profile.addEventListener('click', (event) => {
    if (ignoreClick && event.detail !== 0) event.stopImmediatePropagation();
    ignoreClick = false;
}, { capture: true });

window.addEventListener('pageshow', syncBookmark);
window.addEventListener('storage', syncBookmark);
visualViewport?.addEventListener('resize', positionMatch);
visualViewport?.addEventListener('scroll', positionMatch);
displayProfile(profiles[0]);
