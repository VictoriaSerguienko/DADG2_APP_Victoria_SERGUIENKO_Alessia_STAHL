(() => {
    const palette = [
        { color: '#1FA088', label: 'Turquoise' },
        { color: '#1FA069', label: 'Vert' },
        { color: '#410A58', label: 'Violet' },
        { color: '#1F35A0', label: 'Bleu' },
        { color: '#BA1417', label: 'Rouge' },
        { color: '#DF5787', label: 'Rose' },
        { color: '#EA4A1F', label: 'Orange' },
    ];
    const demoProfile = {
        color: '#410A58',
        firstName: 'Éloïse',
        lastName: 'Martin',
        age: '26',
        job: 'Designer textile',
        organization: 'Atelier Fil Rouge',
        city: 'Marseille',
        photo: './LINKZ/IMAGES/PROFIL 10.jpeg',
        about: 'Je dessine et sérigraphie des motifs à Marseille. En ce moment, je prépare une petite série de foulards à partir de chutes de coton. Je cherche des photographes et des illustrateurs pour une prochaine collaboration.',
        interests: 'Sérigraphie · Friperies · Randonnée dans les Calanques',
        languages: 'Français · Anglais',
    };
    const profiles = [
        {
            photo: './LINKZ/IMAGES/IMAGE_PROFILE.jpg',
            fields: {
                firstName: 'Josephine',
                lastName: 'Marchand',
                title: 'Ingé.',
                titleSpace: ' ',
                titleEnd: 'son',
                age: '22 ans',
                workplace: 'Studio Sillage · Nice',
                about: 'Je travaille en studio sur l’enregistrement et le mixage de projets musicaux. Je m’occupe aussi de la prise de son pour des sessions live...',
                languages: 'French · English · Italian',
                interests: 'Voyager · Fashion',
                linkedin: '@linkedin',
                instagram: '@instagram',
            },
        },
        {
            photo: './LINKZ/IMAGES/PROFIL 1.jpg',
            fields: {
                firstName: 'Camille',
                lastName: 'Laurent',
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
                firstName: 'Nino',
                lastName: 'Perez',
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
            creamIcons: true,
            fields: {
                firstName: 'Inès',
                lastName: 'Moreau',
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
                firstName: 'Sacha',
                lastName: 'Vidal',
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
            creamIcons: true,
            fields: {
                firstName: 'Elliot',
                lastName: 'Bernard',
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
        {
            photo: './LINKZ/IMAGES/PROFIL 6.jpeg',
            creamIcons: true,
            fields: {
                firstName: 'Lina',
                lastName: 'Roussel',
                title: 'Kiné',
                age: '27 ans',
                workplace: 'Cabinet des Tilleuls · Nantes',
                about: 'J’accompagne des patients qui reprennent le sport après une blessure. Je prépare aussi des ateliers pour aider les musiciens à prévenir les douleurs liées à leur pratique.',
                languages: 'French · English',
                interests: 'Natation · Chorale',
                linkedin: '@lina.roussel.kine',
                instagram: '@lina.en.mouvement',
            },
        },
        {
            photo: './LINKZ/IMAGES/PROFIL 7.jpeg',
            creamIcons: true,
            fields: {
                firstName: 'Malik',
                lastName: 'Diallo',
                title: 'Journaliste',
                age: '29 ans',
                workplace: 'Revue Le Quartier · Lille',
                about: 'Je réalise des reportages sur le logement et les commerces de quartier. Je travaille en ce moment sur une série audio autour des marchés de la métropole.',
                languages: 'French · English · Wolof',
                interests: 'Radio · Vélo',
                linkedin: '@malik.diallo.presse',
                instagram: '@malik.carnet',
            },
        },
        {
            photo: './LINKZ/IMAGES/PROFIL 8.jpeg',
            creamIcons: true,
            fields: {
                firstName: 'Alba',
                lastName: 'Fontaine',
                title: 'Céramiste',
                age: '26 ans',
                workplace: 'Atelier Grès Clair · Rennes',
                about: 'Je tourne de petites séries de vaisselle en grès pour des cafés et des restaurants. J’anime aussi des ateliers de tournage pour les débutants.',
                languages: 'French · Spanish',
                interests: 'Cuisine · Jardinage',
                linkedin: '@alba.fontaine.ceramique',
                instagram: '@alba.gres',
            },
        },
        {
            photo: './LINKZ/IMAGES/PROFIL 9.jpeg',
            creamIcons: true,
            fields: {
                firstName: 'Noé',
                lastName: 'Caron',
                title: 'Architecte',
                age: '30 ans',
                workplace: 'Atelier Cour Commune · Strasbourg',
                about: 'Je rénove des logements et des bâtiments publics. En ce moment, je travaille sur la transformation d’une ancienne école en médiathèque.',
                languages: 'French · German',
                interests: 'Maquettes · Escalade',
                linkedin: '@noe.caron.archi',
                instagram: '@noe.echelle',
            },
        },
        {
            photo: './LINKZ/IMAGES/breanna.jpeg',
            creamIcons: true,
            fields: {
                firstName: 'Breanna',
                lastName: 'Roy',
                title: 'Dev web',
                age: '25 ans',
                workplace: 'Collectif Traverse · Bordeaux',
                about: 'Je développe des sites accessibles pour des associations. Mon projet du moment est une carte qui aide les habitants à repérer les ateliers de réparation près de chez eux.',
                languages: 'French · English',
                interests: 'Cartographie · Couture',
                linkedin: '@breanna.roy.dev',
                instagram: '@breanna.web',
            },
        },
    ];
    function normalize(value = '') {
        return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
    }

    function fieldOf(job) {
        const title = normalize(job);
        if (/design|graph|artist|illustr|architect|ceram|\bda\b/.test(title)) return 'design';
        if (/son|sound|audio|perch|music/.test(title)) return 'sound';
        if (/mont|film|video|photo/.test(title)) return 'film';
        if (/auteur|journal|writ|redact/.test(title)) return 'writing';
        return title;
    }

    function matchesScope(item, scope, viewer) {
        if (scope === 'nearby') {
            return Boolean(item.nearby || (item.city && normalize(item.city) === normalize(viewer.city || demoProfile.city)));
        }
        if (scope === 'field') return Boolean(item.fields?.includes(fieldOf(viewer.job || demoProfile.job)));
        return true;
    }

    function matchDetails({ photo, fields }) {
        return {
            id: photo,
            name: `${fields.firstName} ${fields.lastName}`,
            title: `${fields.title}${fields.titleSpace ?? ''}${fields.titleEnd ?? ''}`,
            age: fields.age,
            city: fields.workplace?.split(' · ').at(-1),
            workplace: fields.workplace,
            description: fields.about,
            interests: fields.interests,
            languages: fields.languages,
            photo,
        };
    }

    const catalog = new Map(profiles.map((candidate) => [candidate.photo, matchDetails(candidate)]));
    const colors = palette.map(({ color }) => color);

    function assignColors() {
        const storageKey = 'linkz.profile-colors.v1';
        try {
            const existing = JSON.parse(sessionStorage.getItem(storageKey));
            if (profiles.every(({ photo }) => colors.includes(existing?.[photo]))) return existing;
        } catch {
            // A fresh palette can still be used when tab storage is unavailable.
        }

        let remaining = [];
        let firstColor;
        let previousColor;
        const assigned = Object.fromEntries(profiles.map(({ photo }) => {
            if (!remaining.length) remaining = colors.filter((color) => color !== firstColor);
            const choices = remaining.filter((color) => color !== previousColor);
            const color = choices[Math.floor(Math.random() * choices.length)];
            remaining = remaining.filter((option) => option !== color);
            firstColor ??= color;
            previousColor = color;
            return [photo, color];
        }));

        try {
            sessionStorage.setItem(storageKey, JSON.stringify(assigned));
        } catch {
            // Colors remain stable while this page is open.
        }
        return assigned;
    }

    const profileColors = assignColors();
    const profileColor = (photo) => profileColors[photo] ?? '#1F35A0';
    const describeProfile = (person) => ({ ...catalog.get(person.id ?? person.photo), ...person });
    const [, camille, , ines, sacha, elliot, lina, malik, alba, noe, breanna] = [...catalog.values()];
    const exampleMatches = [camille, ines, lina, malik];
    const exampleLikes = [sacha, alba, noe, breanna, elliot];
    const exampleThreads = {
        [camille.id]: [{ text: 'Salut ! Tu as un projet créatif en cours en ce moment ?', mine: false }],
        [lina.id]: [{ text: 'Je prépare un atelier pour les musiciens. Tu connais un lieu à Nantes qui pourrait nous accueillir ?', mine: false }],
    };

    function addNetworkExamples(previous) {
        const knownIds = new Set([...previous.matches, ...previous.likes].map(({ id }) => id));
        const existingMatches = previous.matches.map(describeProfile);
        const matches = [
            ...existingMatches.filter(({ photo }) => photo),
            ...exampleMatches.filter(({ id }) => !knownIds.has(id)),
            ...existingMatches.filter(({ photo }) => !photo),
        ];
        return {
            version: 2,
            matches,
            likes: [...exampleLikes.filter(({ id }) => !knownIds.has(id)), ...previous.likes.map(describeProfile)],
            saved: Array.isArray(previous.saved) ? previous.saved : [],
            threads: { ...exampleThreads, ...previous.threads },
        };
    }

    const networkKey = 'linkz.network.v1';
    let network = addNetworkExamples({ matches: [], likes: [], threads: {} });

    function readNetwork() {
        try {
            const stored = JSON.parse(localStorage.getItem(networkKey));
            if (Array.isArray(stored?.matches) && Array.isArray(stored.likes) && stored.threads) {
                network = stored.version === 2 ? { ...stored, saved: Array.isArray(stored.saved) ? stored.saved : [] }
                    : addNetworkExamples(stored);
            }
        } catch {
            // The prototype can still display its initial network without storage.
        }
        return network;
    }

    function updateNetwork(update) {
        const next = structuredClone(readNetwork());
        update(next);
        localStorage.setItem(networkKey, JSON.stringify(next));
        network = next;
        return network;
    }

    function recordMatch(person) {
        return updateNetwork((next) => {
            if (!next.matches.some(({ id }) => id === person.id)) next.matches.unshift(person);
            next.likes = next.likes.filter(({ id }) => id !== person.id);
        });
    }

    function setSavedProfile(person, saved) {
        return updateNetwork((next) => {
            next.saved = next.saved.filter(({ id }) => id !== person.id);
            if (saved) next.saved.unshift(person);
        });
    }

    async function profileRequest(mode, operation) {
        const db = await new Promise((resolve, reject) => {
            const request = indexedDB.open('linkz-profile', 1);
            request.onupgradeneeded = () => request.result.createObjectStore('profile');
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });

        try {
            return await new Promise((resolve, reject) => {
                const transaction = db.transaction('profile', mode);
                const request = operation(transaction.objectStore('profile'));
                transaction.oncomplete = () => resolve(request.result);
                transaction.onabort = () => reject(transaction.error);
            });
        } finally {
            db.close();
        }
    }

    window.linkz = {
        palette,
        demoProfile,
        profiles,
        normalize,
        fieldOf,
        matchesScope,
        profileColor,
        describeProfile,
        matchDetails,
        readNetwork,
        updateNetwork,
        recordMatch,
        setSavedProfile,
        loadProfile: () => profileRequest('readonly', (store) => store.get('me-v2')),
        saveProfile: (profile) => profileRequest('readwrite', (store) => store.put(profile, 'me-v2')),
    };
})();
