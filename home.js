const profile = document.querySelector('.profil');
const card = profile.querySelector('.cardinfo');
const openButton = card.querySelector('.card-open');
const closeButton = card.querySelector('.card-close');
const saveButton = card.querySelector('.card-save');
const details = card.querySelector('#card-details');
const reactions = profile.querySelector('.swipeoptions');
const likeButton = reactions.querySelector('.profile-like');
const dislikeButton = reactions.querySelector('.profile-dislike');
const photo = profile.querySelector('.profile-photo');
const refreshButton = profile.querySelector('.profile-refresh');
const matchStatus = document.querySelector('.profile-match');
const emptyState = document.querySelector('.profile-empty');
const restartButton = emptyState.querySelector('.profile-restart');
const profileFields = Array.from(profile.querySelectorAll('[data-profile-field]'));
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const profiles = [
    {
        photo: photo.getAttribute('src'),
        fields: Object.fromEntries(profileFields.map((field) => [field.dataset.profileField, field.textContent])),
    },
    {
        photo: './LINKZ/IMAGES/PROFIL 1.jpg',
        fields: {
            name: 'Camille Laurent',
            title: 'Graphiste',
            age: '25 ans',
            workplace: 'Atelier Traverse · Marseille',
            about: 'Je crée des affiches et des identités visuelles pour des festivals et des lieux culturels. En ce moment, j’expérimente avec la risographie.',
            languages: 'French · English · Spanish',
            interests: 'Sérigraphie · Cinéma',
            linkedin: '@camillelaurent.design',
            instagram: '@camille.encre',
        },
    },
    {
        photo: './LINKZ/IMAGES/PROFIL 2.jpg',
        fields: {
            name: 'Nino Perez',
            title: 'Monteur',
            age: '26 ans',
            workplace: 'Plan Séquence · Montpellier',
            about: 'Je monte des clips et des documentaires courts. J’aime trouver le rythme d’une scène en travaillant d’abord avec les voix et les sons du tournage.',
            languages: 'French · Spanish',
            interests: 'Skate · Courts métrages',
            linkedin: '@nino.perez.montage',
            instagram: '@nino.coupe',
        },
    },
    {
        photo: './LINKZ/IMAGES/PROFIL 3.jpg',
        darkPhoto: true,
        fields: {
            name: 'Inès Moreau',
            title: 'DA',
            age: '24 ans',
            workplace: 'Studio Parallèle · Lyon',
            about: 'Je conçois des éditoriaux et des campagnes photo pour des marques indépendantes. Je prépare les références visuelles et je dirige les prises de vue.',
            languages: 'French · English',
            interests: 'Édition · Photo argentique',
            linkedin: '@ines.moreau.da',
            instagram: '@ines.horscadre',
        },
    },
    {
        photo: './LINKZ/IMAGES/PROFIL 4.jpg',
        fields: {
            name: 'Sacha Vidal',
            title: 'Perchiste',
            age: '27 ans',
            workplace: 'Écho Films · Toulouse',
            about: 'Je travaille sur des tournages de fiction et de documentaire. Hors plateau, je collecte des sons de rue pour enrichir ma bibliothèque d’ambiances.',
            languages: 'French · English · Spanish',
            interests: 'Randonnée · Synthés',
            linkedin: '@sacha.vidal.son',
            instagram: '@sacha.ambiances',
        },
    },
    {
        photo: './LINKZ/IMAGES/PROFIL 5.jpg',
        darkPhoto: true,
        fields: {
            name: 'Elliot Bernard',
            title: 'Auteur',
            age: '28 ans',
            workplace: 'Les Nuits Papier · Paris',
            about: 'J’écris des fictions audio et des textes pour la scène. Je prépare une série de portraits sonores sur les gens qui travaillent la nuit.',
            languages: 'French · English',
            interests: 'Podcasts · Jazz',
            linkedin: '@elliot.bernard.auteur',
            instagram: '@elliot.nuit',
        },
    },
].map((candidate) => ({ ...candidate, saved: false, reaction: null }));

let activeProfile = profiles[0];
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
    if (!activeProfile) return;

    photo.src = activeProfile.photo;
    profile.classList.toggle('on-dark-photo', Boolean(activeProfile.darkPhoto));
    for (const field of profileFields) {
        field.textContent = activeProfile.fields[field.dataset.profileField] ?? '';
    }
    saveButton.setAttribute('aria-pressed', String(activeProfile.saved));
}

function resetProfileMotion() {
    profile.style.transform = '';
    delete reactions.dataset.activeReaction;
}

function reloadProfiles() {
    if (changingProfile) return;

    resetProfileMotion();
    for (const candidate of profiles) candidate.reaction = null;
    displayProfile(profiles[0]);
}

async function reactToProfile(reaction, direction = reaction === 'like' ? 1 : -1) {
    if (changingProfile || expanded || !activeProfile) return;

    changingProfile = true;
    activeProfile.reaction = reaction;
    reactions.dataset.activeReaction = reaction;
    const liked = reaction === 'like';
    const moveFocus = profile.contains(document.activeElement);
    if (liked) matchStatus.textContent = 'It’s a match!';

    const exit = reducedMotion.matches ? null : profile.animate([
        { transform: profile.style.transform || 'none', opacity: 1 },
        { transform: `translateX(${direction * 100}vw) rotate(${direction * 12}deg)`, opacity: 0 },
    ], { duration: 260, easing: 'ease-in', fill: 'forwards' });
    const feedbackDuration = liked ? 1000 : reducedMotion.matches ? 150 : 0;
    const feedback = feedbackDuration ? new Promise((resolve) => window.setTimeout(resolve, feedbackDuration)) : undefined;
    await Promise.all([exit?.finished, feedback]);

    resetProfileMotion();
    displayProfile(profiles.find((candidate) => candidate.reaction === null));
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
    return x < 0 ? 'like' : 'dislike';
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
    if (changingProfile) return;
    activeProfile.saved = !activeProfile.saved;
    saveButton.setAttribute('aria-pressed', String(activeProfile.saved));
});
likeButton.addEventListener('click', () => reactToProfile('like'));
dislikeButton.addEventListener('click', () => reactToProfile('dislike'));
refreshButton.addEventListener('click', reloadProfiles);
restartButton.addEventListener('click', () => {
    reloadProfiles();
    likeButton.focus({ preventScroll: true });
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
