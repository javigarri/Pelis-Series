// Lógica principal de la aplicación - Javigarri Films
// Controla el renderizado de tarjetas, buscador en tiempo real, filtros y el modal de detalles.

// Usamos la variable global TMDBService que se encuentra declarada en api.js y expuesta en window.

// Mapeo de trailers de YouTube estables para los datos mockeados
const MOCK_TRAILERS = {
  101: "https://www.youtube.com/embed/UaVTIeWubS0", // El Padrino
  102: "https://www.youtube.com/embed/gG228leRn9s", // La lista de Schindler
  103: "https://www.youtube.com/embed/34WIbmXEKBY", // Intocable
  104: "https://www.youtube.com/embed/DEMZVx02pgI", // El Lobo de Wall Street
  105: "https://www.youtube.com/embed/UcmZN0Mbl04", // 1917
  106: "https://www.youtube.com/embed/zSWdZAToXRw", // Interstellar
  107: "https://www.youtube.com/embed/yLYtHGuP1L8", // Oppenheimer
  108: "https://www.youtube.com/embed/yYLvW9b7-b0", // La vida es bella
  109: "https://www.youtube.com/embed/tB8a6J-Rk_U", // Parásitos
  110: "https://www.youtube.com/embed/EXeTwQWrcwY", // El Caballero Oscuro
  111: "https://www.youtube.com/embed/s7EdQ4FqbhY", // Pulp Fiction
  112: "https://www.youtube.com/embed/cqGjhVJWtEg", // Spider-Man: Cruzando el Multiverso
  201: "https://www.youtube.com/embed/HhesaQXLuRY", // Breaking Bad
  202: "https://www.youtube.com/embed/JWtnJjn6ng0", // The Crown
  203: "https://www.youtube.com/embed/U7elNhHwgBU", // Narcos
  204: "https://www.youtube.com/embed/a7S-n9T24n8", // Modern Family
  205: "https://www.youtube.com/embed/3u7EIioHs6U", // Ted Lasso
  206: "https://www.youtube.com/embed/KPLYYLDt_k0", // Juego de Tronos
  207: "https://www.youtube.com/embed/OzY2qSc9nh4", // Succession
  208: "https://www.youtube.com/embed/HN4oydykJFc", // Better Call Saul
  209: "https://www.youtube.com/embed/hDNNmeeJs1Q", // Friends
  301: "https://www.youtube.com/embed/s9APLXM9Ei8", // Chernobyl
  302: "https://www.youtube.com/embed/kb3y14eLhco", // Band of Brothers
  303: "https://www.youtube.com/embed/l597-S3J9iU", // Gambito de dama
  304: "https://www.youtube.com/embed/Y0A584fFqR0", // Así nos ven
  305: "https://www.youtube.com/embed/e5d7Nio9x2U", // Years and years
  306: "https://www.youtube.com/embed/miFp-S-19-w", // Mare of Easttown
  307: "https://www.youtube.com/embed/-zvhRm8G1B4", // Unorthodox
  308: "https://www.youtube.com/embed/x1JQuWqnhuc", // Normal People
  309: "https://www.youtube.com/embed/560f78W_9E0"  // Show Me a Hero
};

// =========================================================================
// ESTADO GLOBAL DE LA APLICACIÓN
// =========================================================================
const appState = {
  currentTab: 'home',       // 'home', 'movies', 'tv', 'miniseries'
  selectedGenre: 'all',     // 'all', 'Basadas en hechos reales', 'Cómicas', 'Dramas', 'Históricas'
  searchQuery: '',          // Texto ingresado en el buscador
  sortBy: 'rating',         // 'rating', 'year-desc', 'year-asc', 'name'
  allData: [],              // Almacena todos los títulos combinados cargados de la API/Mock
  filteredData: [],         // Datos resultantes después de aplicar filtros, búsqueda y ordenación
  activeTrailerUrl: null    // Almacena el trailer cargado en el modal
};

// =========================================================================
// SELECTORES DEL DOM
// =========================================================================
const DOM = {
  // Pestañas Desktop
  tabs: {
    home: document.getElementById('tab-home'),
    movies: document.getElementById('tab-movies'),
    tv: document.getElementById('tab-tv'),
    miniseries: document.getElementById('tab-miniseries')
  },
  // Pestañas Mobile
  mobileTabs: {
    home: document.getElementById('mobile-tab-home'),
    movies: document.getElementById('mobile-tab-movies'),
    tv: document.getElementById('mobile-tab-tv'),
    miniseries: document.getElementById('mobile-tab-miniseries')
  },
  // Menú móvil
  mobileMenuBtn: document.getElementById('mobile-menu-btn'),
  mobileMenu: document.getElementById('mobile-menu'),
  
  // Elementos del Buscador
  searchInput: document.getElementById('search-input'),
  clearSearchBtn: document.getElementById('clear-search'),
  
  // Elementos de la Grid
  contentGrid: document.getElementById('content-grid'),
  skeletonLoader: document.getElementById('skeleton-loader'),
  noResults: document.getElementById('no-results'),
  sectionTitle: document.getElementById('section-title'),
  sectionSubtitle: document.getElementById('section-subtitle'),
  sortSelect: document.getElementById('sort-select'),
  
  // Elementos del Hero
  hero: {
    banner: document.getElementById('hero-banner'),
    backdrop: document.getElementById('hero-backdrop'),
    rating: document.getElementById('hero-rating'),
    title: document.getElementById('hero-title'),
    overview: document.getElementById('hero-overview'),
    year: document.getElementById('hero-year'),
    type: document.getElementById('hero-type'),
    duration: document.getElementById('hero-duration'),
    playBtn: document.getElementById('hero-play-btn'),
    infoBtn: document.getElementById('hero-info-btn')
  },
  
  // Elementos del Filtro de Género
  genreFilters: document.getElementById('genre-filters'),
  
  // Elementos del Modal
  modal: {
    container: document.getElementById('details-modal'),
    backdrop: document.getElementById('modal-backdrop'),
    closeBtn: document.getElementById('modal-close-btn'),
    headerBg: document.getElementById('modal-header-bg'),
    title: document.getElementById('modal-title'),
    typeBadge: document.getElementById('modal-type-badge'),
    genresText: document.getElementById('modal-genres-text'),
    overview: document.getElementById('modal-overview'),
    rating: document.getElementById('modal-rating'),
    votes: document.getElementById('modal-votes'),
    release: document.getElementById('modal-release'),
    duration: document.getElementById('modal-duration'),
    durationRow: document.getElementById('modal-duration-row'),
    creator: document.getElementById('modal-creator'),
    playTrailerBtn: document.getElementById('modal-play-trailer-btn'),
    trailerContainer: document.getElementById('modal-trailer-container'),
    trailerIframe: document.getElementById('modal-trailer-iframe'),
    closeTrailerBtn: document.getElementById('close-trailer-btn')
  }
};

// =========================================================================
// INICIALIZACIÓN SEGURA (Compatible con carga síncrona y file:///)
// =========================================================================
async function initApp() {
  setupEventListeners();
  await loadCatalogData();
  renderApp();
  setupHeroBanner();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}

// =========================================================================
// CONTROLADORES DE EVENTOS
// =========================================================================
function setupEventListeners() {
  
  // Navegación de pestañas (Escritorio)
  Object.keys(DOM.tabs).forEach(tabKey => {
    DOM.tabs[tabKey].addEventListener('click', () => {
      switchTab(tabKey);
    });
  });

  // Navegación de pestañas (Móvil)
  Object.keys(DOM.mobileTabs).forEach(tabKey => {
    DOM.mobileTabs[tabKey].addEventListener('click', () => {
      switchTab(tabKey);
      DOM.mobileMenu.classList.add('hidden'); // Cerrar el menú
    });
  });

  // Toggle menú móvil
  DOM.mobileMenuBtn.addEventListener('click', () => {
    DOM.mobileMenu.classList.toggle('hidden');
  });

  // Requisito 3: Barra lateral de géneros
  DOM.genreFilters.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    
    // Obtener género de los atributos de datos
    const genre = btn.getAttribute('data-genre');
    if (genre) {
      selectGenre(genre, btn);
    }
  });

  // Requisito 5: Buscador funcional en tiempo real (evento input)
  DOM.searchInput.addEventListener('input', (e) => {
    appState.searchQuery = e.target.value.trim().toLowerCase();
    
    // Mostrar/ocultar botón de limpiar búsqueda
    if (appState.searchQuery.length > 0) {
      DOM.clearSearchBtn.classList.remove('hidden');
      // Ocultamos el Hero Banner si hay búsqueda activa para priorizar resultados de búsqueda
      DOM.hero.banner.classList.add('hidden');
    } else {
      DOM.clearSearchBtn.classList.add('hidden');
      DOM.hero.banner.classList.remove('hidden');
    }

    applyFiltersAndRender();
  });

  // Botón Limpiar Búsqueda
  DOM.clearSearchBtn.addEventListener('click', () => {
    DOM.searchInput.value = '';
    appState.searchQuery = '';
    DOM.clearSearchBtn.classList.add('hidden');
    DOM.hero.banner.classList.remove('hidden');
    applyFiltersAndRender();
  });

  // Selector de Ordenación
  DOM.sortSelect.addEventListener('change', (e) => {
    appState.sortBy = e.target.value;
    applyFiltersAndRender();
  });

  // Cierre del Modal
  DOM.modal.closeBtn.addEventListener('click', closeModal);
  DOM.modal.backdrop.addEventListener('click', closeModal);
  
  // Tecla Escape para cerrar el Modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  // Reproducir Trailer en Modal
  DOM.modal.playTrailerBtn.addEventListener('click', playTrailerInModal);
  DOM.modal.closeTrailerBtn.addEventListener('click', stopTrailerInModal);

  // Botones del Hero Banner
  DOM.hero.infoBtn.addEventListener('click', () => {
    // El Hero Banner muestra el primer título destacado
    const currentHeroId = DOM.hero.banner.getAttribute('data-id');
    const currentHeroType = DOM.hero.banner.getAttribute('data-type');
    if (currentHeroId && currentHeroType) {
      openDetailsModal(currentHeroId, currentHeroType);
    }
  });

  DOM.hero.playBtn.addEventListener('click', () => {
    const currentHeroId = DOM.hero.banner.getAttribute('data-id');
    const currentHeroType = DOM.hero.banner.getAttribute('data-type');
    if (currentHeroId && currentHeroType) {
      openDetailsModal(currentHeroId, currentHeroType, true); // Abrir directamente con el trailer
    }
  });

  // Efecto de scroll del Navbar (se vuelve más opaco al hacer scroll)
  window.addEventListener('scroll', () => {
    const header = document.querySelector('header');
    if (window.scrollY > 50) {
      header.classList.add('bg-brand-darker/95');
      header.classList.remove('glass-panel');
    } else {
      header.classList.remove('bg-brand-darker/95');
      header.classList.add('glass-panel');
    }
  });
}

// =========================================================================
// CARGA DE DATOS Y FLUJO SPA
// =========================================================================
async function loadCatalogData() {
  showLoader(true);
  
  try {
    // Cargar datos de la API en paralelo
    const [movies, tvShows, miniseries] = await Promise.all([
      TMDBService.getTopRatedMovies(),
      TMDBService.getTopRatedTVShows(),
      TMDBService.getMiniseries()
    ]);
    
    // Almacenar todo en la base de datos local de la app
    appState.allData = [
      ...movies.map(m => ({ ...m, type: 'movie' })),
      ...tvShows.map(t => ({ ...t, type: 'tv' })),
      ...miniseries.map(s => ({ ...s, type: 'miniseries' }))
    ];
  } catch (error) {
    console.error("Error al cargar los datos del catálogo:", error);
  } finally {
    showLoader(false);
  }
}

/**
 * Controla la conmutación de las pestañas principales (Inicio, Películas, Series, Miniseries)
 */
function switchTab(tabKey) {
  appState.currentTab = tabKey;
  
  // Limpiar estilos activos de las pestañas y asignar a la seleccionada
  Object.keys(DOM.tabs).forEach(key => {
    DOM.tabs[key].classList.remove('tab-active');
    DOM.mobileTabs[key].classList.remove('text-white', 'border-brand-red');
  });
  
  DOM.tabs[tabKey].classList.add('tab-active');
  DOM.mobileTabs[tabKey].classList.add('text-white', 'border-brand-red');
  
  // Mostrar o ocultar el Hero Banner según la pestaña (en 'Inicio' o tabs principales se muestra)
  if (tabKey === 'home') {
    DOM.hero.banner.classList.remove('hidden');
    setupHeroBanner(); // Cargar el destacado por defecto
  } else {
    // Al filtrar por catálogo específico, podemos usar el primer elemento del catálogo actual en el Hero
    setupHeroBanner(tabKey);
  }
  
  // Reiniciar buscador visual si se cambia de sección
  if (appState.searchQuery) {
    DOM.searchInput.value = '';
    appState.searchQuery = '';
    DOM.clearSearchBtn.classList.add('hidden');
    DOM.hero.banner.classList.remove('hidden');
  }

  // Actualizar títulos de sección
  updateSectionHeaders();
  
  applyFiltersAndRender();
}

/**
 * Controla la conmutación del filtro de género
 */
function selectGenre(genre, element) {
  appState.selectedGenre = genre;
  
  // Limpiar clases activas en los botones de género
  const buttons = DOM.genreFilters.querySelectorAll('button');
  buttons.forEach(btn => btn.classList.remove('filter-active'));
  
  element.classList.add('filter-active');
  
  applyFiltersAndRender();
}

/**
 * Actualiza los textos de encabezado de sección
 */
function updateSectionHeaders() {
  const titles = {
    home: "Tendencias y más valoradas",
    movies: "Películas mejor valoradas",
    tv: "Series mejor valoradas",
    miniseries: "Miniseries seleccionadas"
  };
  
  const subtitles = {
    home: "Explorando todo el catálogo de películas, series y miniseries.",
    movies: "Nuestra selección del mejor cine de todos los tiempos.",
    tv: "Series de TV de gran éxito y múltiples temporadas.",
    miniseries: "Producciones excelentes de una sola temporada o formato corto."
  };
  
  DOM.sectionTitle.textContent = titles[appState.currentTab] || "Catálogo";
  DOM.sectionSubtitle.textContent = subtitles[appState.currentTab] || "";
}

/**
 * Aplica todos los filtros cruzados (Pestaña, Género, Búsqueda, Ordenación) y dibuja
 */
function applyFiltersAndRender() {
  showLoader(true);
  
  // 1. Filtrar por tipo (Tab activa)
  let results = [...appState.allData];
  if (appState.currentTab === 'movies') {
    results = results.filter(item => item.type === 'movie');
  } else if (appState.currentTab === 'tv') {
    results = results.filter(item => item.type === 'tv');
  } else if (appState.currentTab === 'miniseries') {
    results = results.filter(item => item.type === 'miniseries');
  }
  
  // 2. Filtrar por Género
  if (appState.selectedGenre !== 'all') {
    results = results.filter(item => item.genres && item.genres.includes(appState.selectedGenre));
  }
  
  // 3. Filtrar por Búsqueda (en tiempo real)
  if (appState.searchQuery) {
    results = results.filter(item => 
      item.title.toLowerCase().includes(appState.searchQuery) || 
      (item.original_title && item.original_title.toLowerCase().includes(appState.searchQuery)) ||
      (item.director && item.director.toLowerCase().includes(appState.searchQuery)) ||
      (item.creator && item.creator.toLowerCase().includes(appState.searchQuery))
    );
  }
  
  // 4. Ordenación de los resultados
  sortResults(results);
  
  appState.filteredData = results;
  
  // Pequeño retraso para dar sensación de SPA fluida y limpia
  setTimeout(() => {
    renderGrid();
    showLoader(false);
  }, 200);
}

/**
 * Ordena la lista de resultados en función de la opción seleccionada
 */
function sortResults(list) {
  if (appState.sortBy === 'rating') {
    list.sort((a, b) => b.vote_average - a.vote_average);
  } else if (appState.sortBy === 'year-desc') {
    list.sort((a, b) => {
      const dateA = a.release_date || a.first_air_date || '';
      const dateB = b.release_date || b.first_air_date || '';
      return dateB.localeCompare(dateA);
    });
  } else if (appState.sortBy === 'year-asc') {
    list.sort((a, b) => {
      const dateA = a.release_date || a.first_air_date || '';
      const dateB = b.release_date || b.first_air_date || '';
      return dateA.localeCompare(dateB);
    });
  } else if (appState.sortBy === 'name') {
    list.sort((a, b) => a.title.localeCompare(b.title));
  }
}

// =========================================================================
// RENDERIZADO DEL DOM
// =========================================================================

/**
 * Renderiza la interfaz inicial
 */
function renderApp() {
  applyFiltersAndRender();
}

/**
 * Renderiza la grilla de tarjetas
 */
function renderGrid() {
  DOM.contentGrid.innerHTML = '';
  
  if (appState.filteredData.length === 0) {
    DOM.contentGrid.classList.add('hidden');
    DOM.noResults.classList.remove('hidden');
    return;
  }
  
  DOM.contentGrid.classList.remove('hidden');
  DOM.noResults.classList.add('hidden');
  
  appState.filteredData.forEach(item => {
    const card = createMovieCard(item);
    DOM.contentGrid.appendChild(card);
  });
}

/**
 * Requisito 4: Crear la tarjeta visual atractiva de película o serie
 */
function createMovieCard(item) {
  const cardDiv = document.createElement('div');
  cardDiv.className = "movie-card bg-brand-card border border-white/5 rounded-xl overflow-hidden shadow-lg hover:shadow-2xl cursor-pointer flex flex-col aspect-[2/3] group relative";
  cardDiv.setAttribute('data-id', item.id);
  cardDiv.setAttribute('data-type', item.type);
  
  // Extraer el año
  const fullDate = item.release_date || item.first_air_date || '';
  const year = fullDate ? fullDate.split('-')[0] : 'N/A';
  
  // Formatear la valoración
  const rating = item.vote_average ? item.vote_average.toFixed(1) : 'N/A';
  
  // Género principal a mostrar en la tarjeta
  const primaryGenre = item.genres && item.genres.length > 0 ? item.genres[0] : 'Sin género';
  
  // Badge de tipo
  let typeBadgeHTML = '';
  if (item.type === 'miniseries') {
    typeBadgeHTML = `<span class="bg-brand-purple text-[9px] font-bold text-white px-2 py-0.5 rounded uppercase tracking-wider">Mini</span>`;
  } else if (item.type === 'tv') {
    typeBadgeHTML = `<span class="bg-zinc-800 text-[9px] font-bold text-gray-300 px-2 py-0.5 rounded uppercase tracking-wider">Serie</span>`;
  } else {
    typeBadgeHTML = `<span class="bg-brand-red text-[9px] font-bold text-white px-2 py-0.5 rounded uppercase tracking-wider">Cine</span>`;
  }

  cardDiv.innerHTML = `
    <!-- Imagen del Póster -->
    <div class="absolute inset-0 w-full h-full overflow-hidden bg-zinc-950">
      <img 
        src="${item.poster_path}" 
        alt="Poster de ${item.title}" 
        class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        loading="lazy"
        onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=500&auto=format&fit=crop&q=60';"
      >
      <!-- Capa de degradado -->
      <div class="absolute inset-0 card-overlay opacity-80 group-hover:opacity-90 transition-opacity"></div>
      
      <!-- Badges superiores -->
      <div class="absolute top-2.5 left-2.5 flex items-center gap-1.5 z-10">
        ${typeBadgeHTML}
      </div>

      <!-- Nota de valoración rápida superpuesta en imagen -->
      <div class="absolute top-2.5 right-2.5 bg-brand-dark/80 backdrop-blur-md border border-white/10 px-2 py-0.5 rounded flex items-center gap-1 text-[11px] font-bold text-yellow-400 z-10">
        <i class="fa-solid fa-star text-[9px]"></i>
        <span>${rating}</span>
      </div>

      <!-- Info superpuesta (Aparece en hover o estática en móvil) -->
      <div class="absolute bottom-0 left-0 w-full p-3 sm:p-4 z-10 flex flex-col justify-end">
        <span class="text-[10px] sm:text-xs font-bold text-brand-purple tracking-wide uppercase">${primaryGenre}</span>
        <h3 class="text-sm sm:text-base font-bold text-white leading-tight mt-0.5 line-clamp-2 group-hover:text-brand-purple transition-colors">
          ${item.title}
        </h3>
        <div class="flex items-center justify-between mt-1.5 pt-1.5 border-t border-white/5 text-[10px] sm:text-xs text-gray-400">
          <span>${year}</span>
          <span>${item.type === 'movie' ? (item.runtime || 'N/A') : `${item.number_of_seasons || 1} Temp`}</span>
        </div>
      </div>
    </div>
  `;
  
  // Agregar evento de click para abrir detalles
  cardDiv.addEventListener('click', () => {
    openDetailsModal(item.id, item.type);
  });
  
  return cardDiv;
}

/**
 * Carga un contenido en la sección Hero de la parte superior
 */
function setupHeroBanner(typeFilter = 'all') {
  let list = [...appState.allData];
  
  if (typeFilter === 'movies') {
    list = list.filter(item => item.type === 'movie');
  } else if (typeFilter === 'tv') {
    list = list.filter(item => item.type === 'tv');
  } else if (typeFilter === 'miniseries') {
    list = list.filter(item => item.type === 'miniseries');
  }
  
  if (list.length === 0) return;
  
  // Tomar el mejor valorado
  list.sort((a, b) => b.vote_average - a.vote_average);
  const featured = list[0];
  
  // Rellenar datos en el Hero
  DOM.hero.banner.setAttribute('data-id', featured.id);
  DOM.hero.banner.setAttribute('data-type', featured.type);
  
  DOM.hero.backdrop.style.backgroundImage = `url('${featured.backdrop_path}')`;
  DOM.hero.title.textContent = featured.title;
  DOM.hero.overview.textContent = featured.overview;
  DOM.hero.rating.textContent = featured.vote_average ? featured.vote_average.toFixed(1) : 'N/A';
  
  const fullDate = featured.release_date || featured.first_air_date || '';
  DOM.hero.year.textContent = fullDate ? fullDate.split('-')[0] : 'N/A';
  
  let typeLabel = "Película";
  let durationLabel = featured.runtime || "N/A";
  
  if (featured.type === 'tv') {
    typeLabel = "Serie de TV";
    durationLabel = `${featured.number_of_seasons || 1} Temporadas`;
  } else if (featured.type === 'miniseries') {
    typeLabel = "Miniserie";
    durationLabel = `${featured.number_of_episodes || 6} Episodios`;
  }
  
  DOM.hero.type.textContent = typeLabel;
  DOM.hero.duration.textContent = durationLabel;
}

/**
 * Controla la visualización del skeleton loader
 */
function showLoader(visible) {
  if (visible) {
    DOM.skeletonLoader.classList.remove('hidden');
    DOM.contentGrid.classList.add('opacity-40');
  } else {
    DOM.skeletonLoader.classList.add('hidden');
    DOM.contentGrid.classList.remove('opacity-40');
  }
}

// =========================================================================
// MODAL DE DETALLES (Lógica interactiva)
// =========================================================================

/**
 * Abre el modal de detalles y recupera información extendida
 */
async function openDetailsModal(id, type, autoplayTrailer = false) {
  // Prevenir scroll en la página trasera
  document.body.style.overflow = 'hidden';
  
  // Mostrar estructura base con spinner o skeleton en el modal
  DOM.modal.container.classList.remove('hidden');
  stopTrailerInModal(); // Limpiar por si había un trailer anterior activo
  
  try {
    const details = await TMDBService.getContentDetails(id, type);
    if (!details) return;
    
    // Inyectar datos en el modal
    DOM.modal.title.textContent = details.title;
    DOM.modal.overview.textContent = details.overview;
    DOM.modal.rating.textContent = details.vote_average ? details.vote_average.toFixed(1) : 'N/A';
    DOM.modal.votes.textContent = `(${details.vote_count || 0} votos)`;
    DOM.modal.release.textContent = details.release_date || 'Desconocida';
    DOM.modal.creator.textContent = details.director || 'Desconocido';
    
    // Imagen de fondo
    const backdropUrl = details.backdrop_path || "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1200&auto=format&fit=crop&q=60";
    DOM.modal.headerBg.style.backgroundImage = `url('${backdropUrl}')`;
    
    // Badges
    let typeText = "Película";
    if (details.type === "tv") typeText = "Serie";
    else if (details.type === "miniseries") typeText = "Miniserie";
    
    DOM.modal.typeBadge.textContent = typeText;
    DOM.modal.genresText.textContent = details.genres && details.genres.length > 0 
      ? details.genres.join(' • ') 
      : 'Sin géneros';

    // Duración o número de episodios
    if (details.type === 'movie') {
      DOM.modal.durationRow.classList.remove('hidden');
      DOM.modal.duration.textContent = details.runtime || 'N/A';
    } else if (details.type === 'tv') {
      DOM.modal.durationRow.classList.remove('hidden');
      DOM.modal.duration.textContent = `${details.number_of_seasons || 1} Temp. (${details.number_of_episodes || 0} eps)`;
    } else if (details.type === 'miniseries') {
      DOM.modal.durationRow.classList.remove('hidden');
      DOM.modal.duration.textContent = `${details.number_of_episodes || 6} Episodios (1 Temp.)`;
    } else {
      DOM.modal.durationRow.classList.add('hidden');
    }

    // Configurar URL del Trailer
    // Si la API no tiene trailer real, intentamos usar nuestro mapa estático mock
    let trailerUrl = details.trailer_url;
    if (!trailerUrl && MOCK_TRAILERS[details.id]) {
      trailerUrl = MOCK_TRAILERS[details.id];
    }
    
    // Novedad: Si no tenemos un trailer mapeado estáticamente, lo buscamos en vivo en TMDB
    if (!trailerUrl) {
      try {
        const typePath = details.type === 'movie' ? 'movie' : 'tv';
        const apiKey = "15d2ea6d0dc1d476efbca3eba2b9bbfb"; // Clave pública de solo lectura
        const res = await fetch(`https://api.themoviedb.org/3/${typePath}/${details.id}/videos?api_key=${apiKey}&language=es-ES`);
        const videoData = await res.json();
        if (videoData && videoData.results) {
          // Buscamos un trailer oficial en YouTube
          let trailer = videoData.results.find(v => v.type === "Trailer" && v.site === "YouTube");
          // Si no hay trailer, cogemos cualquier video de youtube disponible (teaser, etc)
          if (!trailer) trailer = videoData.results.find(v => v.site === "YouTube");
          
          if (trailer) {
            // Usamos youtube-nocookie.com que tiene políticas CORS mucho más permisivas para archivos locales (file:///)
            trailerUrl = `https://www.youtube-nocookie.com/embed/${trailer.key}?autoplay=1`;
          }
        }
      } catch (e) {
        console.error("No se pudo obtener el trailer dinámico", e);
      }
    }
    
    if (trailerUrl) {
      // Aseguramos que los trailers tengan los parámetros correctos para evitar Error 150/153 en local
      // Cambiamos youtube.com por youtube-nocookie.com si venía del MOCK
      trailerUrl = trailerUrl.replace('youtube.com', 'youtube-nocookie.com');
      
      if (!trailerUrl.includes('autoplay=1')) {
        trailerUrl += trailerUrl.includes('?') ? '&autoplay=1' : '?autoplay=1';
      }
      if (!trailerUrl.includes('rel=0')) {
        trailerUrl += '&rel=0';
      }
      // Eliminamos parámetros origin conflictivos en file:///
      
      appState.activeTrailerUrl = trailerUrl;
      DOM.modal.playTrailerBtn.classList.remove('hidden');
      
      // Mostrar el botón en el Hero Banner si es la película destacada
      const heroId = DOM.hero.banner.getAttribute('data-id');
      if (heroId == details.id) {
        DOM.hero.playBtn.classList.remove('hidden');
      }
    } else {
      appState.activeTrailerUrl = null;
      DOM.modal.playTrailerBtn.classList.add('hidden');
      
      // Ocultar botón del Hero si no tiene trailer
      const heroId = DOM.hero.banner.getAttribute('data-id');
      if (heroId == details.id) {
        DOM.hero.playBtn.classList.add('hidden');
      }
    }

    // Si se solicitó reproducción automática (desde botón "Ver Trailer" en Hero)
    if (autoplayTrailer && trailerUrl) {
      playTrailerInModal();
    }

  } catch (error) {
    console.error("Error al abrir modal de detalles:", error);
  }
}

/**
 * Cierra el modal de detalles
 */
function closeModal() {
  document.body.style.overflow = '';
  DOM.modal.container.classList.add('hidden');
  stopTrailerInModal();
}

/**
 * Inicia la reproducción del trailer en el modal
 */
function playTrailerInModal() {
  if (!appState.activeTrailerUrl) return;
  
  DOM.modal.trailerIframe.src = appState.activeTrailerUrl;
  DOM.modal.trailerContainer.classList.remove('hidden');
}

/**
 * Detiene la reproducción del trailer y oculta el contenedor
 */
function stopTrailerInModal() {
  DOM.modal.trailerIframe.src = '';
  DOM.modal.trailerContainer.classList.add('hidden');
}
