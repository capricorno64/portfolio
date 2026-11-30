const menuToggle = document.querySelector('.menu-toggle');
const siteNav = document.querySelector('.site-nav');
const currentYear = document.getElementById('current-year');

function setMenuOpen(isOpen) {
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Chiudi il menu' : 'Apri il menu');
    siteNav.classList.toggle('is-open', isOpen);
}

menuToggle.addEventListener('click', () => {
    setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true');
});

siteNav.addEventListener('click', (event) => {
    if (event.target.closest('a')) {
        setMenuOpen(false);
    }
});

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        menuToggle.focus();
    }
});

currentYear.textContent = new Date().getFullYear();

function titleFromFilename(filename) {
    const title = filename.replace(/\.[^.]+$/, '');
    const characters = Array.from(title);
    const firstLetter = characters.findIndex((character) => (
        character.toLocaleUpperCase('it-IT') !== character.toLocaleLowerCase('it-IT')
    ));

    if (firstLetter !== -1) {
        characters[firstLetter] = characters[firstLetter].toLocaleUpperCase('it-IT');
    }

    return characters.join('');
}

function renderMusicList(listId, countId, playlist) {
    const list = document.getElementById(listId);
    const count = document.getElementById(countId);

    playlist.tracks.forEach((track) => {
        const title = titleFromFilename(track.image);
        const displayTitle = track.title || title;
        const row = document.createElement('li');
        const item = document.createElement('div');
        const image = document.createElement('img');
        const link = document.createElement('a');

        row.className = 'music-track-row';
        item.className = 'music-track';
        image.src = `${playlist.imageDirectory}/${encodeURIComponent(track.image)}`;
        image.alt = `Immagine per ${displayTitle} - ${track.artist}`;
        image.loading = 'lazy';
        image.decoding = 'async';
        link.className = 'music-track-title';
        link.href = track.youtubeUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = `${displayTitle} - ${track.artist}`;

        item.append(image, link);
        row.append(item);
        list.append(row);
    });

    count.textContent = `${playlist.tracks.length} ${playlist.tracks.length === 1 ? 'brano' : 'brani'}`;
}

renderMusicList('canzoniere-tracks', 'canzoniere-count', window.musicPlaylists.canzoniere);
renderMusicList('musica-per-me-tracks', 'musica-per-me-count', window.musicPlaylists.musicaPerMe);

function renderRecipeCards(recipes) {
    const recipeGrid = document.getElementById('recipe-grid');
    const recipeCount = document.getElementById('recipe-count');

    recipes.forEach((recipe) => {
        const card = document.createElement('article');
        const image = document.createElement('img');
        const info = document.createElement('div');
        const label = document.createElement('p');
        const heading = document.createElement('h3');
        const link = document.createElement('a');
        const sourceLink = document.createElement('a');
        const recipeUrl = recipe.url || `https://www.google.com/search?q=${encodeURIComponent(recipe.searchQuery || recipe.title)}`;

        card.className = 'recipe-card';
        image.src = `ricette/${encodeURIComponent(recipe.image)}`;
        image.alt = recipe.title;
        image.loading = 'lazy';
        image.decoding = 'async';
        image.addEventListener('error', () => {
            const fallback = document.createElement('span');
            fallback.className = 'recipe-image-fallback';
            fallback.setAttribute('aria-hidden', 'true');
            fallback.textContent = '✦';
            image.replaceWith(fallback);
        });
        info.className = 'recipe-info';
        label.className = 'card-label';
        label.textContent = `RICETTA · ${recipe.source}`;
        link.href = recipeUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = recipe.title;
        sourceLink.className = 'recipe-source-link';
        sourceLink.href = recipeUrl;
        sourceLink.target = '_blank';
        sourceLink.rel = 'noopener noreferrer';
        sourceLink.setAttribute('aria-label', `${recipe.url ? 'Apri la pagina originale' : 'Cerca la pagina originale'}: ${recipe.title}`);
        sourceLink.textContent = recipe.url ? 'Pagina originale ↗' : 'Cerca la pagina originale ↗';

        heading.append(link);
        info.append(label, heading, sourceLink);
        card.append(image, info);
        recipeGrid.append(card);
    });

    recipeCount.textContent = `${recipes.length} ${recipes.length === 1 ? 'ricetta' : 'ricette'}`;
}

renderRecipeCards(window.recipeData);
