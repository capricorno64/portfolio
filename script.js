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

        heading.append(link);
        info.append(label, heading);
        card.append(image, info);
        recipeGrid.append(card);
    });

    recipeCount.textContent = `${recipes.length} ${recipes.length === 1 ? 'ricetta' : 'ricette'}`;
}

renderRecipeCards(window.recipeData);

const photoLightbox = document.getElementById('photo-lightbox');

if (photoLightbox) {
    const photoLightboxImage = document.getElementById('photo-lightbox-image');
    const photoLightboxTitle = document.getElementById('photo-lightbox-title');
    const photoLightboxCount = document.getElementById('photo-lightbox-count');
    const photoLightboxThumbs = document.getElementById('photo-lightbox-thumbs');
    let photoAlbum = [];
    let photoIndex = 0;

    const imageUrl = (album, filename) => `assets/foto/${encodeURIComponent(album)}/${encodeURIComponent(filename)}`;

    function showPhoto(index) {
        if (!photoAlbum.length) return;
        photoIndex = (index + photoAlbum.length) % photoAlbum.length;
        const photo = photoAlbum[photoIndex];
        photoLightboxImage.src = typeof photo === 'string' ? imageUrl(photoLightboxTitle.dataset.album, photo) : photo.downloadUrl;
        photoLightboxImage.alt = typeof photo === 'string' ? photo.replace(/\.[^.]+$/, '') : photo.name.replace(/\.[^.]+$/, '');
        photoLightboxCount.textContent = `${photoIndex + 1} / ${photoAlbum.length}`;

        photoLightboxThumbs.querySelectorAll('button').forEach((thumb, thumbIndex) => {
            thumb.classList.toggle('is-active', thumbIndex === photoIndex);
        });
    }

    function renderThumbs(album) {
        photoLightboxThumbs.replaceChildren();
        photoAlbum.forEach((photo, index) => {
            const button = document.createElement('button');
            const thumbnail = document.createElement('img');
            const filename = typeof photo === 'string' ? photo : photo.name;
            const src = typeof photo === 'string' ? imageUrl(album, filename) : photo.downloadUrl;

            button.type = 'button';
            button.setAttribute('aria-label', `Mostra foto ${index + 1}`);
            thumbnail.src = src;
            thumbnail.alt = '';
            thumbnail.loading = 'lazy';
            button.append(thumbnail);
            button.addEventListener('click', () => showPhoto(index));
            photoLightboxThumbs.append(button);
        });
    }

    async function getAlbumPhotos(album) {
        try {
            const response = await fetch(`https://api.github.com/repos/capricorno64/portfolio/contents/assets/foto/${encodeURIComponent(album)}?ref=main`);
            if (!response.ok) throw new Error(`GitHub API returned ${response.status}`);
            const entries = await response.json();
            const photos = entries
                .filter((entry) => entry.type === 'file' && /\.(avif|gif|jpe?g|png|webp)$/i.test(entry.name))
                .map((entry) => ({ name: entry.name, downloadUrl: entry.download_url }))
                .sort((a, b) => a.name.localeCompare(b.name));
            if (photos.length) return photos;
        } catch (error) {
            console.warn('Impossibile leggere la directory delle foto tramite GitHub API.', error);
        }

        return window.photoAlbums?.[album] || [];
    }

    async function openPhotoAlbum(album) {
        photoAlbum = await getAlbumPhotos(album);
        if (!photoAlbum.length) return;

        photoLightboxTitle.textContent = album;
        photoLightboxTitle.dataset.album = album;
        renderThumbs(album);
        showPhoto(0);
        photoLightbox.showModal();
    }

    document.querySelectorAll('[data-photo-album]').forEach((item) => {
        const open = () => openPhotoAlbum(item.dataset.photoAlbum);
        item.addEventListener('click', open);
        item.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                open();
            }
        });
    });

    document.querySelector('.photo-lightbox-close').addEventListener('click', () => photoLightbox.close());
    document.querySelector('.photo-lightbox-prev').addEventListener('click', () => showPhoto(photoIndex - 1));
    document.querySelector('.photo-lightbox-next').addEventListener('click', () => showPhoto(photoIndex + 1));

    photoLightbox.addEventListener('click', (event) => {
        if (event.target === photoLightbox) photoLightbox.close();
    });

    document.addEventListener('keydown', (event) => {
        if (!photoLightbox.open) return;
        if (event.key === 'ArrowLeft') showPhoto(photoIndex - 1);
        if (event.key === 'ArrowRight') showPhoto(photoIndex + 1);
    });
}
