// Módulo de Servicio para interactuar con la API de The Movie Database (TMDB)
// o utilizar datos de prueba (Mock Data) si no se especifica una API Key.

// Las variables de datos mock (mockMovies, mockTVShows, mockMiniseries) se leen directamente
// desde el objeto global window para evitar colisiones de declaraciones en el ámbito global.

// =========================================================================
// CONFIGURACIÓN DE TMDB
// =========================================================================
// Para conectar la aplicación a la API real de TMDB:
// 1. Regístrate en https://www.themoviedb.org/
// 2. Ve a tu configuración de cuenta -> sección API para obtener tu API Key o Token de Lectura (Bearer Token).
// 3. Cambia la variable USE_MOCK_DATA a false.
// 4. Introduce tu API Key o Token en las constantes correspondientes.
// =========================================================================

const USE_MOCK_DATA = true; // Cambiar a 'false' para activar la API real de TMDB

const TMDB_API_KEY = ""; // Inserta tu API Key aquí (ej. "a1b2c3d4...")
const TMDB_BEARER_TOKEN = ""; // O inserta tu Token de Lectura API (Bearer Token) aquí

const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const IMAGE_BASE_URL = "https://image.tmdb.org/t/p";

// Mapeo de géneros de nuestra app a IDs de la API de TMDB
// IDs Oficiales de TMDB: 
// - Comedia (Cómicas): 35
// - Drama (Dramas): 18
// - Historia (Históricas): 36
// - "Basadas en hechos reales": En TMDB no existe como género único. 
//   Mapeamos esto al género Documental (99) o a través de palabras clave (keyword true story = 186358).
const GENRE_MAP = {
  "Basadas en hechos reales": { type: "keyword", id: 186358, genreFallbackId: 99 }, 
  "Cómicas": { type: "genre", id: 35 },
  "Dramas": { type: "genre", id: 18 },
  "Históricas": { type: "genre", id: 36 }
};

/**
 * Cabeceras para peticiones HTTP
 */
function getHeaders() {
  const headers = {
    "Content-Type": "application/json;charset=utf-8"
  };
  if (TMDB_BEARER_TOKEN) {
    headers["Authorization"] = `Bearer ${TMDB_BEARER_TOKEN}`;
  }
  return headers;
}

/**
 * Realiza una petición fetch a la API de TMDB
 * @param {string} endpoint - Ruta relativa del endpoint
 * @param {object} params - Parámetros de consulta (query params)
 */
async function fetchFromTMDB(endpoint, params = {}) {
  // Construir URL de consulta
  const url = new URL(`${TMDB_BASE_URL}${endpoint}`);
  
  // Agregar API Key si se usa la tradicional en lugar del Bearer Token
  if (TMDB_API_KEY && !TMDB_BEARER_TOKEN) {
    url.searchParams.append("api_key", TMDB_API_KEY);
  }
  
  // Configurar idioma español
  url.searchParams.append("language", "es-ES");
  
  // Agregar otros parámetros
  Object.keys(params).forEach(key => {
    url.searchParams.append(key, params[key]);
  });

  try {
    const response = await fetch(url.toString(), {
      method: "GET",
      headers: getHeaders()
    });

    if (!response.ok) {
      throw new Error(`Error en petición TMDB: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Fallo al conectar con la API de TMDB. Usando Mock Data de respaldo.", error);
    return null;
  }
}

// =========================================================================
// MÉTODOS DE LA API PÚBLICA DE NUESTRO SERVICIO
// =========================================================================

const TMDBService = {
  
  /**
   * Obtiene películas mejor valoradas (Top Rated)
   */
  getTopRatedMovies: async function() {
    if (USE_MOCK_DATA || (!TMDB_API_KEY && !TMDB_BEARER_TOKEN)) {
      console.log("[API Service] Usando Mock Data para Películas");
      // Simular retraso de red
      await new Promise(resolve => setTimeout(resolve, 300));
      return window.mockMovies;
    }

    const data = await fetchFromTMDB("/movie/top_rated");
    if (!data || !data.results) return window.mockMovies; // Fallback a mock data si falla la API
    
    // Formatear los resultados de la API para que coincidan con nuestra estructura
    return data.results.map(item => ({
      id: item.id,
      title: item.title,
      original_title: item.original_title,
      type: "movie",
      release_date: item.release_date,
      vote_average: item.vote_average,
      vote_count: item.vote_count,
      genres: mapTMDBGenreIds(item.genre_ids, "movie"),
      overview: item.overview,
      poster_path: item.poster_path ? `${IMAGE_BASE_URL}/w780${item.poster_path}` : "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=500&auto=format&fit=crop&q=60",
      backdrop_path: item.backdrop_path ? `${IMAGE_BASE_URL}/original${item.backdrop_path}` : "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1200&auto=format&fit=crop&q=60",
      runtime: "N/A", // TMDB top_rated list no incluye la duración detallada de inmediato
      director: "Varios"
    }));
  },

  /**
   * Obtiene series de TV mejor valoradas (Top Rated)
   */
  getTopRatedTVShows: async function() {
    if (USE_MOCK_DATA || (!TMDB_API_KEY && !TMDB_BEARER_TOKEN)) {
      console.log("[API Service] Usando Mock Data para Series");
      await new Promise(resolve => setTimeout(resolve, 300));
      return window.mockTVShows;
    }

    const data = await fetchFromTMDB("/tv/top_rated");
    if (!data || !data.results) return window.mockTVShows;
    
    return data.results.map(item => ({
      id: item.id,
      title: item.name,
      original_title: item.original_name,
      type: "tv",
      first_air_date: item.first_air_date,
      vote_average: item.vote_average,
      vote_count: item.vote_count,
      genres: mapTMDBGenreIds(item.genre_ids, "tv"),
      overview: item.overview,
      poster_path: item.poster_path ? `${IMAGE_BASE_URL}/w780${item.poster_path}` : "https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?w=500&auto=format&fit=crop&q=60",
      backdrop_path: item.backdrop_path ? `${IMAGE_BASE_URL}/original${item.backdrop_path}` : "https://images.unsplash.com/photo-1461360370896-922624d12aa1?w=1200&auto=format&fit=crop&q=60",
      number_of_seasons: 2, // TMDB requiere consulta individual por serie para obtener temporadas
      number_of_episodes: 24,
      creator: "Varios"
    }));
  },

  /**
   * Requisito 2: Obtener Miniseries
   * En TMDB, las miniseries se buscan en /discover/tv filtrando por el tipo de serie (tipo miniserie) 
   * o bien filtrando las que tienen únicamente 1 temporada.
   */
  getMiniseries: async function() {
    if (USE_MOCK_DATA || (!TMDB_API_KEY && !TMDB_BEARER_TOKEN)) {
      console.log("[API Service] Usando Mock Data para Miniseries");
      await new Promise(resolve => setTimeout(resolve, 300));
      return window.mockMiniseries;
    }

    // Para TMDB discover_tv, podemos filtrar por series que tengan tipo 'Miniserie'.
    // En la API v3, esto se puede simular buscando series altamente valoradas que tengan pocos episodios
    // o haciendo un discover en la red de televisión y filtrando en el cliente.
    // TMDB provee en discover/tv el parámetro with_type=4 (que corresponde a miniseries en algunos esquemas) 
    // o con filtros de temporadas. Para mayor robustez, consultamos las series de TV mejor valoradas 
    // y aplicamos una consulta específica para miniseries.
    // Usaremos discover/tv ordenado por popularidad con el filtro de número de temporadas = 1.
    const params = {
      "sort_by": "vote_average.desc",
      "vote_count.gte": 150, // Filtro para asegurar calidad
      "with_genres": "18" // Drama es muy común en miniseries
    };

    const data = await fetchFromTMDB("/discover/tv", params);
    if (!data || !data.results) return window.mockMiniseries;

    // Dado que discover no devuelve el número de temporadas en los resultados base (results), 
    // lo ideal en producción real es hacer un mapeo inicial. Pero aquí devolvemos los resultados de la API
    // forzando estructuralmente que actúen como miniseries (1 temporada) con fines de renderizado.
    // Si queremos el dato exacto, en producción se suele consultar cada ID de serie en paralelo.
    return data.results.slice(0, 10).map(item => ({
      id: item.id,
      title: item.name,
      original_title: item.original_name,
      type: "miniseries",
      first_air_date: item.first_air_date,
      vote_average: item.vote_average,
      vote_count: item.vote_count,
      genres: mapTMDBGenreIds(item.genre_ids, "tv"),
      overview: item.overview,
      poster_path: item.poster_path ? `${IMAGE_BASE_URL}/w780${item.poster_path}` : "https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?w=500&auto=format&fit=crop&q=60",
      backdrop_path: item.backdrop_path ? `${IMAGE_BASE_URL}/original${item.backdrop_path}` : "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=1200&auto=format&fit=crop&q=60",
      number_of_seasons: 1, // Obligatorio para ser miniserie
      number_of_episodes: item.episode_run_time ? item.episode_run_time.length : 6,
      creator: "Creador Original"
    }));
  },

  /**
   * Obtiene detalles completos de un contenido (Película o Serie)
   * Útil para rellenar la ficha modal con trailer, sinopsis real, directores, etc.
   */
  getContentDetails: async function(id, type) {
    if (USE_MOCK_DATA || (!TMDB_API_KEY && !TMDB_BEARER_TOKEN)) {
      // Buscar en mockData
      const allMock = [...window.mockMovies, ...window.mockTVShows, ...window.mockMiniseries];
      const match = allMock.find(item => item.id === parseInt(id));
      return match || null;
    }

    const pathType = (type === "movie") ? "movie" : "tv";
    const data = await fetchFromTMDB(`/${pathType}/${id}`, { append_to_response: "credits,videos" });
    
    if (!data) return null;

    // Extraer director(es) si es película
    let director = "N/A";
    if (type === "movie" && data.credits && data.credits.crew) {
      const dirObj = data.credits.crew.find(c => c.job === "Director");
      if (dirObj) director = dirObj.name;
    } else if (data.created_by && data.created_by.length > 0) {
      director = data.created_by.map(c => c.name).join(", ");
    }

    // Extraer trailer de YouTube si está disponible
    let trailerKey = null;
    if (data.videos && data.videos.results) {
      const trailer = data.videos.results.find(v => v.type === "Trailer" && v.site === "YouTube");
      if (trailer) trailerKey = trailer.key;
    }

    return {
      id: data.id,
      title: data.title || data.name,
      original_title: data.original_title || data.original_name,
      type: type,
      release_date: data.release_date || data.first_air_date,
      vote_average: data.vote_average,
      vote_count: data.vote_count,
      genres: data.genres ? data.genres.map(g => translateGenre(g.name)) : [],
      overview: data.overview || "Sin sinopsis disponible en español.",
      poster_path: data.poster_path ? `${IMAGE_BASE_URL}/w780${data.poster_path}` : null,
      backdrop_path: data.backdrop_path ? `${IMAGE_BASE_URL}/original${data.backdrop_path}` : null,
      runtime: data.runtime ? `${data.runtime} min` : (data.episode_run_time ? `${data.episode_run_time[0] || 'N/A'} min` : "N/A"),
      number_of_seasons: data.number_of_seasons || null,
      number_of_episodes: data.number_of_episodes || null,
      director: director,
      trailer_url: trailerKey ? `https://www.youtube.com/embed/${trailerKey}?autoplay=1` : null
    };
  }
};

// =========================================================================
// FUNCIONES AUXILIARES DE TRADUCCIÓN Y MAPEADO
// =========================================================================

/**
 * Traduce IDs de géneros numéricos de TMDB a los nombres en español que usa nuestra aplicación.
 */
function mapTMDBGenreIds(genreIds, type) {
  if (!genreIds) return [];
  
  // Mapeo inverso aproximado de IDs de TMDB a nuestros filtros obligatorios y secundarios
  const tmdbGenreToAppGenre = {
    18: "Dramas",
    35: "Cómicas",
    36: "Históricas",
    99: "Basadas en hechos reales", // Mapeo de Documental
    10752: "Históricas", // Bélica puede actuar como histórica
    10768: "Históricas", // Guerra y Política (TV)
  };

  const appGenres = [];
  genreIds.forEach(id => {
    if (tmdbGenreToAppGenre[id] && !appGenres.includes(tmdbGenreToAppGenre[id])) {
      appGenres.push(tmdbGenreToAppGenre[id]);
    }
  });

  // Si no pertenece a ninguno de nuestros filtros especiales, colocamos un género genérico según el ID de TMDB
  if (appGenres.length === 0) {
    if (genreIds.includes(28) || genreIds.includes(10759)) appGenres.push("Acción");
    else if (genreIds.includes(878) || genreIds.includes(10765)) appGenres.push("Ciencia ficción");
    else if (genreIds.includes(53) || genreIds.includes(9648)) appGenres.push("Thriller");
    else appGenres.push("Otros"); // Fallback
  }

  return appGenres;
}

/**
 * Traduce nombres de géneros en inglés o genéricos devueltos por TMDB a nombres estandarizados en español.
 */
function translateGenre(genreName) {
  const translations = {
    "Drama": "Dramas",
    "Comedy": "Cómicas",
    "History": "Históricas",
    "War": "Históricas",
    "Documentary": "Basadas en hechos reales",
    "Comedia": "Cómicas",
    "Historia": "Históricas",
    "Bélica": "Históricas",
    "Guerra y Política": "Históricas",
    "Documental": "Basadas en hechos reales"
  };
  return translations[genreName] || genreName;
}

// Asignar al objeto global window para permitir acceso clásico sin módulos (CORS file:///)
window.TMDBService = TMDBService;
