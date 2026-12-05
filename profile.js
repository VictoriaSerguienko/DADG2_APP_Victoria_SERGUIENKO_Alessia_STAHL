(() => {
    const form = document.querySelector('#profile-editor');
    const edit = document.querySelector('#edit-profile');
    const cancel = document.querySelector('#cancel-profile');
    const save = form.querySelector('button[type="submit"]');
    const preview = document.querySelector('#profile-preview');
    const photoAction = document.querySelector('#add-profile-photo');
    const status = document.querySelector('#profile-status');
    const colors = document.querySelector('.profile-color-options');
    const photo = document.querySelector('#self-photo');
    const editorPhoto = document.querySelector('#editor-photo');
    const photoInput = form.querySelector('#profile-photo-file');
    const fullName = document.querySelector('#profile-name');
    const identity = document.querySelector('.profile-identity');
    const job = document.querySelector('#profile-job');
    const age = document.querySelector('#profile-age');
    const summary = document.querySelector('#profile-summary');
    const links = document.querySelector('#profile-links');
    const removePhoto = document.querySelector('#remove-photo-row');
    const removePhotoInput = form.elements.removePhoto;
    const removeCV = document.querySelector('#remove-cv-row');
    const currentCV = document.querySelector('#current-cv');
    const textFields = ['firstName', 'lastName', 'age', 'city', 'job', 'organization', 'about',
        'languages', 'interests', 'linkedin', 'instagram', 'portfolio'];
    const externalLinks = [['linkedin', 'LinkedIn'], ['instagram', 'Instagram'], ['portfolio', 'Portfolio']];
    const defaultColor = window.linkz.demoProfile.color;
    const themeColor = document.querySelector('meta[name="theme-color"]');
    let savedProfile = { ...window.linkz.demoProfile };
    let photoURL;
    let editorPhotoURL;
    let cvURL;

    for (const { color, label } of window.linkz.palette) {
        const swatch = document.createElement('input');
        swatch.type = 'radio';
        swatch.name = 'color';
        swatch.value = color;
        swatch.title = label;
        swatch.setAttribute('aria-label', label);
        swatch.style.setProperty('--swatch', color);
        colors.append(swatch);
    }

    function applyColor(color) {
        document.body.style.setProperty('--page-background', color);
        themeColor.content = color;
    }

    function webLink(value) {
        if (!value) return '';
        try {
            const url = new URL(value);
            return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
        } catch {
            return '';
        }
    }

    function previewLink(label, href) {
        const link = document.createElement('a');
        link.className = 'account-button account-button-outline';
        link.textContent = label;
        link.href = href;
        return link;
    }

    function renderPreview() {
        applyColor(savedProfile.color);
        if (photoURL) URL.revokeObjectURL(photoURL);
        if (cvURL) URL.revokeObjectURL(cvURL);
        const image = savedProfile.photo;
        photoURL = image && typeof image !== 'string' ? URL.createObjectURL(image) : undefined;
        cvURL = savedProfile.cv ? URL.createObjectURL(savedProfile.cv) : undefined;
        const source = photoURL ?? image;
        photo.hidden = !source;
        photoAction.hidden = Boolean(source);
        if (source) photo.src = source;
        else photo.removeAttribute('src');

        const name = [savedProfile.firstName, savedProfile.lastName].filter(Boolean).join('\n');
        const details = [savedProfile.organization, savedProfile.city].filter(Boolean);
        fullName.textContent = name || 'Mon profil';
        photo.alt = name ? `Photo de profil de ${name.replace('\n', ' ')}` : 'Photo de profil';
        job.textContent = savedProfile.job ?? '';
        age.textContent = savedProfile.age ? `${savedProfile.age} ans` : '';
        identity.hidden = !job.textContent && !age.textContent;
        summary.textContent = name ? details.join(' · ') : 'Ajoute ton métier et ta ville.';
        summary.hidden = !summary.textContent;
        const about = document.querySelector('#profile-about');
        about.hidden = Boolean(name && !savedProfile.about);
        about.querySelector('p').textContent = savedProfile.about || 'Présente-toi en quelques mots.';
        for (const key of ['languages', 'interests']) {
            const section = document.getElementById(`profile-${key}`);
            const values = (savedProfile[key] ?? '').split(/[·,]/).map((value) => value.trim()).filter(Boolean);
            section.hidden = !values.length;
            section.querySelector('ul').replaceChildren(...values.map((value) => {
                const item = document.createElement('li');
                item.textContent = value;
                return item;
            }));
        }

        links.replaceChildren();
        for (const [key, label] of externalLinks) {
            const href = webLink(savedProfile[key]);
            if (!href) continue;
            const link = previewLink(label, href);
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            links.append(link);
        }
        if (cvURL) {
            const link = previewLink('Télécharger le CV', cvURL);
            link.download = savedProfile.cv.name || 'CV.pdf';
            links.append(link);
        }
        links.hidden = !links.childElementCount;
    }

    function releaseEditorPhoto() {
        if (editorPhotoURL) URL.revokeObjectURL(editorPhotoURL);
        editorPhotoURL = undefined;
    }

    function renderEditorPhoto() {
        releaseEditorPhoto();
        const selected = photoInput.files[0];
        if (selected) editorPhotoURL = URL.createObjectURL(selected);
        const source = removePhotoInput.checked ? null : editorPhotoURL ?? photoURL ?? savedProfile.photo;
        editorPhoto.hidden = !source;
        if (source) editorPhoto.src = source;
        else editorPhoto.removeAttribute('src');
        removePhoto.hidden = !(savedProfile.photo || selected || removePhotoInput.checked);
    }

    function openEditor() {
        form.reset();
        for (const key of textFields) form.elements[key].value = savedProfile[key] ?? '';
        form.elements.color.value = savedProfile.color;
        renderEditorPhoto();
        removeCV.hidden = !savedProfile.cv;
        currentCV.hidden = !savedProfile.cv;
        currentCV.textContent = savedProfile.cv?.name ?? '';
        preview.hidden = true;
        edit.hidden = true;
        form.hidden = false;
        status.textContent = '';
        form.elements.firstName.focus({ preventScroll: true });
    }

    function closeEditor(message = '') {
        releaseEditorPhoto();
        form.hidden = true;
        preview.hidden = false;
        edit.hidden = false;
        status.textContent = message;
        renderPreview();
        (message ? edit : editorTrigger).focus();
    }

    function fail(message) {
        status.textContent = message;
        status.focus();
    }

    let editorTrigger = edit;
    edit.addEventListener('click', () => {
        editorTrigger = edit;
        openEditor();
    });
    photoAction.addEventListener('click', () => {
        editorTrigger = photoAction;
        openEditor();
        photoInput.focus();
        photoInput.click();
    });
    cancel.addEventListener('click', () => closeEditor());
    photoInput.addEventListener('change', () => {
        if (photoInput.files.length) removePhotoInput.checked = false;
        renderEditorPhoto();
    });
    removePhotoInput.addEventListener('change', () => {
        if (removePhotoInput.checked) photoInput.value = '';
        renderEditorPhoto();
    });
    colors.addEventListener('change', (event) => applyColor(event.target.value));

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (save.disabled) return;

        const values = new FormData(form);
        const next = Object.fromEntries(textFields.map((key) => [key, values.get(key).trim()]));
        if (!next.firstName || !next.lastName) {
            fail('Renseigne ton prénom et ton nom.');
            return;
        }
        for (const [key, label] of externalLinks) {
            if (next[key] && !webLink(next[key])) {
                fail(`Saisis une adresse HTTP ou HTTPS pour ${label}.`);
                return;
            }
        }

        const newPhoto = values.get('photo');
        const newCV = values.get('cv');
        if (newCV.size && newCV.type !== 'application/pdf' && !/\.pdf$/i.test(newCV.name)) {
            fail('Choisis un CV au format PDF.');
            return;
        }
        next.color = values.get('color') || defaultColor;
        next.photo = values.has('removePhoto') ? null : savedProfile.photo;
        next.cv = newCV.size ? newCV : values.has('removeCV') ? null : savedProfile.cv;

        save.disabled = true;
        cancel.disabled = true;
        try {
            if (newPhoto.size) {
                const testURL = URL.createObjectURL(newPhoto);
                try {
                    const testImage = new Image();
                    testImage.src = testURL;
                    await testImage.decode();
                    next.photo = newPhoto;
                } catch {
                    fail('Cette photo ne peut pas être affichée. Essaie une image JPEG ou PNG.');
                    return;
                } finally {
                    URL.revokeObjectURL(testURL);
                }
            }
            await window.linkz.saveProfile(next);
            savedProfile = next;
            closeEditor('Profil enregistré.');
        } catch {
            fail('Impossible d’enregistrer le profil sur cet appareil. Tes modifications sont toujours dans le formulaire.');
        } finally {
            save.disabled = false;
            cancel.disabled = false;
        }
    });

    renderPreview();
    window.linkz.loadProfile().then((stored) => {
        if (stored) {
            savedProfile = { ...stored };
            if (stored.photo === './LINKZ/IMAGES/eloise-profile.jpg') savedProfile.photo = window.linkz.demoProfile.photo;
        }
        renderPreview();
    }).catch(() => {
        status.textContent = 'Impossible de charger le profil enregistré sur cet appareil.';
    }).finally(() => {
        edit.disabled = false;
        photoAction.disabled = false;
    });
})();
