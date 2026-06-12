// app_espacios_urbanos_3eso.js — Los espacios urbanos · 3º ESO (SRS)
// 60 preguntas: selección múltiple, respuesta corta y preguntas con imagen.
// Sin pistas: práctica de recuperación activa y repaso espaciado.

// === DIAGNÓSTICO ===
document.addEventListener("DOMContentLoaded", () => {
  const ind = document.getElementById("js-indicator");
  if (ind) ind.textContent = "JS cargado ✅ · Modo SRS activo";
});
window.addEventListener("error", (e) => {
  const box = document.getElementById("js-error");
  if (box) box.textContent = `ERROR JS: ${e.message}\n${e.filename || ""}\nLínea: ${e.lineno || "?"}`;
});

const $ = (id) => document.getElementById(id);
const STORAGE_KEY = "espacios_urbanos_3eso_srs_v1";

// =====================
// Imágenes libres / estables
// Wikimedia Commons Special:FilePath evita hotlinking raro y suele resolver a la imagen disponible.
// =====================
const IMG = {
  urban: { src:"https://commons.wikimedia.org/wiki/Special:FilePath/Madrid%20-%20Cuatro%20Torres%20Business%20Area%2001.jpg?width=1400", credit:"Wikimedia Commons (licencia en Commons).", link:"https://commons.wikimedia.org/wiki/File:Madrid_-_Cuatro_Torres_Business_Area_01.jpg" },
  rural: { src:"https://commons.wikimedia.org/wiki/Special:FilePath/Campos%20de%20Castilla.jpg?width=1400", credit:"Wikimedia Commons (licencia en Commons).", link:"https://commons.wikimedia.org/wiki/File:Campos_de_Castilla.jpg" },
  historic: { src:"https://commons.wikimedia.org/wiki/Special:FilePath/Toledo%20Spain%20streets.jpg?width=1400", credit:"Wikimedia Commons (licencia en Commons).", link:"https://commons.wikimedia.org/wiki/File:Toledo_Spain_streets.jpg" },
  cbd: { src:"https://commons.wikimedia.org/wiki/Special:FilePath/La%20D%C3%A9fense%20from%20the%20Arc%20de%20Triomphe%20%28cropped%29.jpg?width=1400", credit:"Wikimedia Commons (licencia en Commons).", link:"https://commons.wikimedia.org/wiki/File:La_D%C3%A9fense_from_the_Arc_de_Triomphe_(cropped).jpg" },
  ensanche: { src:"https://commons.wikimedia.org/wiki/Special:FilePath/Eixample%20district%20in%20Barcelona%20aerial%20view.jpg?width=1400", credit:"Wikimedia Commons (licencia en Commons).", link:"https://commons.wikimedia.org/wiki/File:Eixample_district_in_Barcelona_aerial_view.jpg" },
  suburb: { src:"https://commons.wikimedia.org/wiki/Special:FilePath/Suburbia%20by%20David%20Shankbone.jpg?width=1400", credit:"Wikimedia Commons (licencia en Commons).", link:"https://commons.wikimedia.org/wiki/File:Suburbia_by_David_Shankbone.jpg" },
  favela: { src:"https://commons.wikimedia.org/wiki/Special:FilePath/Rocinha%20Favela%20Brazil%20Slums.jpg?width=1400", credit:"Wikimedia Commons (licencia en Commons).", link:"https://commons.wikimedia.org/wiki/File:Rocinha_Favela_Brazil_Slums.jpg" },
  plan_irregular: { src:"https://commons.wikimedia.org/wiki/Special:FilePath/Toledo%20map%201853.jpg?width=1400", credit:"Wikimedia Commons (dominio público/según ficha).", link:"https://commons.wikimedia.org/wiki/File:Toledo_map_1853.jpg" },
  plan_ortogonal: { src:"https://commons.wikimedia.org/wiki/Special:FilePath/Plan%20Cerda%201859b.jpg?width=1400", credit:"Wikimedia Commons (dominio público/según ficha).", link:"https://commons.wikimedia.org/wiki/File:Plan_Cerda_1859b.jpg" },
  metro: { src:"https://commons.wikimedia.org/wiki/Special:FilePath/Greater%20Tokyo%20Area%20Landsat.jpg?width=1400", credit:"Wikimedia Commons (licencia en Commons).", link:"https://commons.wikimedia.org/wiki/File:Greater_Tokyo_Area_Landsat.jpg" },
  megalopolis: { src:"https://commons.wikimedia.org/wiki/Special:FilePath/Blue%20Banana.svg", credit:"Wikimedia Commons (licencia en Commons).", link:"https://commons.wikimedia.org/wiki/File:Blue_Banana.svg" },
  tokyo: { src:"https://commons.wikimedia.org/wiki/Special:FilePath/Tokyo%20Skyline%20from%20Roppongi%20Hills.jpg?width=1400", credit:"Wikimedia Commons (licencia en Commons).", link:"https://commons.wikimedia.org/wiki/File:Tokyo_Skyline_from_Roppongi_Hills.jpg" },
  global: { src:"https://commons.wikimedia.org/wiki/Special:FilePath/Manhattan%20from%20Weehawken%20September%202021%20HDR.jpg?width=1400", credit:"Wikimedia Commons (licencia en Commons).", link:"https://commons.wikimedia.org/wiki/File:Manhattan_from_Weehawken_September_2021_HDR.jpg" },
  europe: { src:"https://commons.wikimedia.org/wiki/Special:FilePath/Europe%20satellite%20orthographic.jpg?width=1400", credit:"Wikimedia Commons (licencia en Commons).", link:"https://commons.wikimedia.org/wiki/File:Europe_satellite_orthographic.jpg" },
  madrid: { src:"https://commons.wikimedia.org/wiki/Special:FilePath/Madrid%20-%20Puerta%20del%20Sol%20-%20Kil%C3%B3metro%20Cero.jpg?width=1400", credit:"Wikimedia Commons (licencia en Commons).", link:"https://commons.wikimedia.org/wiki/File:Madrid_-_Puerta_del_Sol_-_Kil%C3%B3metro_Cero.jpg" },
  transport: { src:"https://commons.wikimedia.org/wiki/Special:FilePath/AVE%20Class%20103%20near%20Velilla%20de%20San%20Antonio.JPG?width=1400", credit:"Wikimedia Commons (licencia en Commons).", link:"https://commons.wikimedia.org/wiki/File:AVE_Class_103_near_Velilla_de_San_Antonio.JPG" }
};

// =====================
// Helpers
// =====================
function normalizar(str) {
  return String(str).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, " ");
}
function esMulti(q) { return q.tipo === "multi" || q.tipo === "img-multi"; }
function esCorta(q) { return q.tipo === "corta" || q.tipo === "img-corta"; }
function coincideCorta(dado, esperados) {
  const d = normalizar(dado);
  return (esperados || []).some(e => normalizar(e) === d);
}
function barajar(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
function ahora() { return Date.now(); }
function dias(n) { return n * 24 * 60 * 60 * 1000; }

// =====================
// Preguntas: 60 ítems
// =====================
const preguntas = [
  {id:"urb-rur-01", tipo:"multi", img:IMG.urban, es:"¿Qué afirmación resume mejor la situación actual entre espacio rural y espacio urbano?", opciones:["La mayor parte del territorio es rural, pero la mayor parte de la población se concentra en espacios urbanos","La mayor parte del territorio y de la población mundial se concentran en áreas rurales","Los espacios urbanos ocupan casi todo el territorio, aunque tienen poca población"], correcta:0, explicacion:"La unidad subraya que el territorio sigue siendo mayoritariamente rural, aunque la población se concentra cada vez más en espacios urbanos."},
  {id:"urb-rur-02", tipo:"multi", img:IMG.transport, es:"¿Qué factor ha hecho menos claros los límites entre campo y ciudad?", opciones:["El desarrollo de transportes y tecnologías de información y comunicación","La desaparición total de las periferias urbanas","La reducción de las relaciones entre ciudades y áreas próximas"], correcta:0, explicacion:"Transportes, infraestructuras y TIC han extendido funciones urbanas hacia zonas rurales próximas."},
  {id:"urb-rur-03", tipo:"multi", img:IMG.urban, es:"¿Cuál de estos rasgos corresponde al espacio urbano?", opciones:["Densidad elevada, usos artificiales del suelo y fuerte actividad de servicios","Baja densidad, predominio del sector primario y poca edificación en altura","Gran superficie continua con localidades poco pobladas"], correcta:0, explicacion:"El espacio urbano concentra población, edificios, infraestructuras, red viaria densa y actividades de servicios."},
  {id:"urb-rur-04", tipo:"multi", img:IMG.rural, es:"¿Cuál de estos rasgos corresponde mejor al espacio rural?", opciones:["Gran superficie continua, baja densidad y presencia importante de actividades primarias","Edificación básicamente en altura y gran concentración de oficinas","Red viaria y edificación muy densas, con predominio total del sector servicios"], correcta:0, explicacion:"El espacio rural ocupa superficies amplias, tiene baja densidad y mantiene gran presencia de usos agrarios o primarios."},
  {id:"urb-rur-05", tipo:"corta", es:"En España, ¿a partir de cuántos habitantes se considera ciudad una población? Escribe solo el número.", respuestas:["10000","10 000","10.000"], explicacion:"En España se considera ciudad toda población de más de 10.000 habitantes."},
  {id:"urb-rur-06", tipo:"multi", es:"¿Por qué no es idéntico hablar de ciudad y de espacio urbano?", opciones:["Porque una ciudad es una localidad, mientras que un espacio urbanizado extenso puede albergar más de una ciudad","Porque la ciudad siempre es rural y el espacio urbano siempre es agrícola","Porque una ciudad solo existe si supera los 30 millones de habitantes"], correcta:0, explicacion:"La ciudad es una localidad; un espacio urbano amplio puede incluir varias ciudades o núcleos."},
  {id:"urb-rur-07", tipo:"multi", es:"¿Qué criterio utilizan la mayoría de los países para decidir si una localidad es ciudad?", opciones:["El número de habitantes","La presencia obligatoria de rascacielos","La existencia de una muralla histórica"], correcta:0, explicacion:"El criterio más común es cuantitativo: el número de habitantes."},
  {id:"urb-rur-08", tipo:"multi", es:"¿Qué país del tema fija un umbral urbano mucho más alto, en torno a 30.000 habitantes?", opciones:["Japón","España","Estados Unidos"], correcta:0, explicacion:"El texto compara umbrales: países nórdicos 200-300, Estados Unidos 2.500, España 10.000 y Japón 30.000."},

  {id:"crec-01", tipo:"multi", img:IMG.historic, es:"En ciudades europeas con larga historia, el centro urbano suele coincidir con…", opciones:["el espacio ocupado antes del gran desarrollo urbano industrial","la periferia residencial más reciente","los polígonos industriales exteriores"], correcta:0, explicacion:"El centro histórico o casco antiguo corresponde a la ciudad anterior a la expansión industrial."},
  {id:"crec-02", tipo:"img-multi", img:IMG.historic, es:"La imagen de calles estrechas e irregulares se asocia especialmente con…", opciones:["el centro histórico o casco antiguo","el ensanche planificado del siglo XIX","la ciudad difusa de baja densidad"], correcta:0, explicacion:"Los centros históricos suelen tener calles estrechas e irregulares por la ausencia de planificación previa."},
  {id:"crec-03", tipo:"multi", img:IMG.cbd, es:"¿Qué significa CBD en Geografía urbana?", opciones:["Distrito Central de Negocios","Centro Básico de Despoblamiento","Barrio Compacto de Desarrollo"], correcta:0, explicacion:"CBD son las siglas en inglés de Central Business District, Distrito Central de Negocios."},
  {id:"crec-04", tipo:"multi", img:IMG.cbd, es:"¿Qué actividades se concentran con especial intensidad en el centro urbano?", opciones:["Comerciales, financieras y culturales","Agrarias, ganaderas y forestales","Extractivas, mineras y pesqueras"], correcta:0, explicacion:"El centro reúne comercios, oficinas, instituciones, actividades financieras y locales culturales."},
  {id:"crec-05", tipo:"multi", es:"En el centro urbano, la función residencial suele ser…", opciones:["menor que en otras áreas de la ciudad","la única función importante","inexistente por ley en todas las ciudades"], correcta:0, explicacion:"En el centro hay menos función residencial que en otras zonas, aunque pueden quedar viviendas rehabilitadas."},
  {id:"crec-06", tipo:"img-multi", img:IMG.ensanche, es:"Los ensanches europeos del siglo XIX se caracterizan por…", opciones:["calles amplias, rectilíneas y planificadas","calles sinuosas sin orden y anchura variable","viviendas aisladas entre grandes espacios rurales"], correcta:0, explicacion:"Los ensanches son barrios planificados, con avenidas amplias y trazados regulares."},
  {id:"crec-07", tipo:"multi", img:IMG.ensanche, es:"¿Qué funciones predominan entre el centro urbano y la periferia?", opciones:["Residencial y servicios básicos para la población","Exclusivamente agrícola y ganadera","Solo financiera internacional"], correcta:0, explicacion:"La zona intermedia ocupa gran parte de la ciudad y combina vivienda con servicios básicos."},
  {id:"crec-08", tipo:"multi", img:IMG.suburb, es:"La periferia urbana o área suburbana es…", opciones:["el anillo edificado más exterior y la zona actual de crecimiento urbano","el núcleo medieval cerrado por murallas","la zona rural más alejada de cualquier ciudad"], correcta:0, explicacion:"La periferia es el borde edificado exterior, donde hoy crecen muchas ciudades."},
  {id:"crec-09", tipo:"multi", img:IMG.favela, es:"¿Qué idea explica mejor los contrastes de muchas periferias urbanas?", opciones:["Pueden convivir barrios pobres de autoconstrucción y urbanizaciones de alto standing","Solo existen viviendas unifamiliares de lujo","Siempre son espacios agrícolas sin edificar"], correcta:0, explicacion:"La periferia puede incluir grandes contrastes sociales: chabolas, viviendas modestas y urbanizaciones de calidad."},
  {id:"crec-10", tipo:"multi", es:"En Geografía urbana, suburbio significa…", opciones:["zona residencial situada en la periferia urbana, rica o pobre","barrio pobre necesariamente degradado","centro histórico con monumentos antiguos"], correcta:0, explicacion:"En Geografía, suburbio no implica siempre pobreza: designa zonas residenciales periféricas."},
  {id:"crec-11", tipo:"multi", img:IMG.suburb, es:"El modelo de ciudad difusa se caracteriza por…", opciones:["baja densidad, viviendas unifamiliares o bloques bajos y amplias zonas verdes","alta densidad en rascacielos y ausencia de transporte privado","calles medievales estrechas y edificios históricos compactos"], correcta:0, explicacion:"La ciudad difusa o dispersa procede del modelo anglosajón de crecimiento suburbano."},
  {id:"crec-12", tipo:"multi", img:IMG.transport, es:"¿Qué elemento ha sido clave para articular la ciudad difusa?", opciones:["La red de transporte","La desaparición de las vías de comunicación","La prohibición de moverse entre municipios"], correcta:0, explicacion:"La expansión difusa se apoya en grandes vías y redes de transporte."},
  {id:"crec-13", tipo:"multi", es:"¿Por qué se critica la ciudad difusa como menos sostenible?", opciones:["Porque consume más suelo y energía y aumenta la dependencia del transporte privado","Porque concentra todos los servicios en un único edificio","Porque elimina totalmente los desplazamientos diarios"], correcta:0, explicacion:"La ciudad dispersa suele aumentar consumo de suelo, energía, costes de servicios y uso del automóvil."},
  {id:"crec-14", tipo:"multi", es:"Un modelo urbano policéntrico significa que…", opciones:["surgen varios centros de actividad dentro del espacio urbanizado","toda la ciudad depende de una única plaza central","no existen conexiones entre barrios"], correcta:0, explicacion:"La expansión difusa genera nuevos centros de actividad, no solo el antiguo centro urbano."},

  {id:"plano-01", tipo:"multi", es:"¿Qué es un plano urbano?", opciones:["Una representación esquemática a escala de una localidad o parte de ella","Una estadística del número de turistas de una ciudad","Una lista de todos los alcaldes de un municipio"], correcta:0, explicacion:"El plano urbano representa la forma y estructura de una ciudad: calles, edificios, plazas, zonas verdes…"},
  {id:"plano-02", tipo:"multi", es:"El análisis del plano urbano permite reconocer…", opciones:["emplazamiento original, desarrollo, límites de expansión y áreas de servicios","solo el clima mensual de la ciudad","únicamente el número exacto de habitantes"], correcta:0, explicacion:"El plano ayuda a interpretar origen, evolución, obstáculos físicos, monumentos, plazas y transportes."},
  {id:"plano-03", tipo:"multi", img:IMG.plan_irregular, es:"Un plano irregular se reconoce porque…", opciones:["las calles no siguen un orden claro y varían en anchura y longitud","todas las calles son paralelas y perpendiculares","todas las avenidas parten de una plaza central y forman círculos"], correcta:0, explicacion:"El plano irregular muestra trazado sinuoso, calles estrechas y poca homogeneidad."},
  {id:"plano-04", tipo:"multi", es:"Un plano radioconcéntrico se caracteriza por…", opciones:["avenidas radiales desde un centro y otras concéntricas alrededor","calles paralelas que forman cuadrícula perfecta","calles sin orden, estrechas y sinuosas"], correcta:0, explicacion:"En el radioconcéntrico, las vías principales salen de un punto central y otras lo rodean."},
  {id:"plano-05", tipo:"img-multi", img:IMG.plan_ortogonal, es:"La imagen se asocia con un plano ortogonal o en damero porque…", opciones:["las calles forman una cuadrícula y se cortan perpendicularmente","las calles son siempre medievales y sinuosas","las avenidas rodean una única plaza circular"], correcta:0, explicacion:"El plano ortogonal o en damero presenta calles rectas en cuadrícula y manzanas regulares."},
  {id:"plano-06", tipo:"multi", es:"¿Qué indican los planes urbanísticos?", opciones:["qué se puede edificar, con qué características, para qué uso y cómo deben ser las calles","la lengua oficial de cada barrio","el precio exacto de todas las viviendas"], correcta:0, explicacion:"Los planes urbanísticos regulan usos del suelo, edificación, trazado y anchura de calles."},
  {id:"plano-07", tipo:"multi", es:"En una gran ciudad con larga historia lo normal es encontrar…", opciones:["distintos tipos de planos según las zonas y épocas de crecimiento","un único plano idéntico en todos los barrios","solo plano radioconcéntrico, sin excepciones"], correcta:0, explicacion:"Las grandes ciudades combinan zonas históricas, ensanches, periferias y crecimientos recientes."},
  {id:"plano-08", tipo:"corta", es:"¿Cómo se llama también el plano ortogonal? Escribe una palabra o expresión breve.", respuestas:["damero","en damero","cuadricula","cuadrícula","en cuadricula","en cuadrícula"], explicacion:"El plano ortogonal también se llama plano en damero o en cuadrícula."},

  {id:"grandes-01", tipo:"multi", img:IMG.metro, es:"Un área metropolitana está formada por…", opciones:["una gran ciudad o metrópoli y varios núcleos próximos que funcionan como unidad","varias áreas metropolitanas unidas físicamente desde ciudades distintas","un conjunto de pueblos sin relación con una ciudad central"], correcta:0, explicacion:"El área metropolitana integra una ciudad central y núcleos próximos unidos por flujos diarios."},
  {id:"grandes-02", tipo:"multi", img:IMG.transport, es:"En un área metropolitana, los núcleos próximos dependen de la gran ciudad para…", opciones:["trabajo, estudios y servicios especializados","cultivo de cereales y ganadería extensiva","aislamiento total de transportes y mercancías"], correcta:0, explicacion:"Hay intensos flujos diarios de población y mercancías por trabajo, estudios y servicios."},
  {id:"grandes-03", tipo:"multi", es:"Una conurbación es…", opciones:["un extenso espacio urbano formado por el crecimiento y unión física de varias áreas metropolitanas","una ciudad de menos de 10.000 habitantes","un centro histórico rodeado de murallas"], correcta:0, explicacion:"En la conurbación, varias áreas metropolitanas nacidas de ciudades distintas llegan a unirse físicamente."},
  {id:"grandes-04", tipo:"multi", img:IMG.megalopolis, es:"Una megalópolis se diferencia de una conurbación porque…", opciones:["no forma un continuo urbano completo: intercala espacios rurales entre zonas urbanizadas","siempre es una sola ciudad compacta sin periferia","solo puede aparecer en Europa occidental"], correcta:0, explicacion:"La megalópolis conecta áreas urbanas de gran influencia, pero con espacios rurales intercalados."},
  {id:"grandes-05", tipo:"multi", es:"¿Cuál es el espacio urbano más grande según el tema?", opciones:["La megalópolis","El barrio contiguo","El municipio rural"], correcta:0, explicacion:"La megalópolis agrupa ciudades, áreas metropolitanas, conurbaciones y otras urbes menores."},
  {id:"grandes-06", tipo:"multi", es:"La megalópolis SanSan se extiende aproximadamente…", opciones:["desde San Francisco hasta San Diego y enlaza con Tijuana","desde Londres hasta París y Berlín únicamente","desde Madrid hasta Barcelona sin interrupciones"], correcta:0, explicacion:"SanSan se extiende por la costa californiana desde San Francisco hasta San Diego y conecta con Tijuana."},
  {id:"grandes-07", tipo:"multi", es:"En Europa central se considera megalópolis el espacio densamente urbanizado entre…", opciones:["Londres, Bruselas, París y ciudades de Alemania y Países Bajos","Lisboa, Sevilla, Córdoba y Málaga","Oslo, Helsinki, Reikiavik y Estocolmo exclusivamente"], correcta:0, explicacion:"El tema señala un gran espacio urbanizado europeo entre Londres, Bruselas, París y áreas alemanas/neerlandesas."},

  {id:"urbanizacion-01", tipo:"multi", es:"El proceso de urbanización es…", opciones:["el proceso por el que el espacio urbano gana habitantes en detrimento del rural","la sustitución de ciudades por aldeas agrícolas","la pérdida de importancia de todas las redes de transporte"], correcta:0, explicacion:"Urbanización significa aumento de población urbana frente a población rural."},
  {id:"urbanizacion-02", tipo:"corta", es:"A comienzos del siglo XX, ¿qué porcentaje aproximado de la población mundial vivía en ciudades? Escribe solo el número.", respuestas:["13","13%","13 por ciento"], explicacion:"A comienzos del siglo XX vivía en ciudades alrededor del 13% de la población mundial."},
  {id:"urbanizacion-03", tipo:"corta", es:"A mitad del siglo XX, ¿qué porcentaje aproximado de la población mundial vivía en ciudades? Escribe solo el número.", respuestas:["30","30%","30 por ciento"], explicacion:"A mitad del siglo XX, el porcentaje urbano rondaba el 30%."},
  {id:"urbanizacion-04", tipo:"multi", es:"En la actualidad, la población mundial urbana supera aproximadamente…", opciones:["el 55%","el 13%","el 30% exacto"], correcta:0, explicacion:"El tema indica que hoy más del 55% de la población mundial vive en ciudades."},
  {id:"urbanizacion-05", tipo:"multi", es:"Para 2050 se estima que la población mundial urbana rondará…", opciones:["el 68%","el 25%","el 90% en todos los continentes"], correcta:0, explicacion:"La previsión del texto sitúa la población urbana mundial alrededor del 68% en 2050."},
  {id:"urbanizacion-06", tipo:"multi", es:"La intensificación de la urbanización fue de la mano de…", opciones:["la industrialización y la migración masiva del campo a la ciudad","la desaparición de las fábricas y del transporte","el retorno general de la población urbana al campo"], correcta:0, explicacion:"La industrialización atrajo población rural hacia ciudades con fábricas."},
  {id:"urbanizacion-07", tipo:"multi", es:"Según la ONU citada en el tema, la mayor parte del crecimiento urbano futuro se producirá en…", opciones:["África y Asia","Europa occidental y Oceanía","América del Norte exclusivamente"], correcta:0, explicacion:"El texto señala que el 90% del crecimiento urbano mundial se producirá en países de África y Asia."},
  {id:"urbanizacion-08", tipo:"multi", es:"En España, el proceso de urbanización entre mediados del siglo XIX y los años cincuenta fue…", opciones:["lento y concentrado en pocas ciudades industriales","rapidísimo y repartido por todos los pueblos rurales","inexistente por falta total de ciudades"], correcta:0, explicacion:"La primera etapa fue lenta y se centró en Barcelona, Bilbao, Madrid, Valencia y Zaragoza."},
  {id:"urbanizacion-09", tipo:"multi", es:"Entre 1960 y 1980, la urbanización española se aceleró por…", opciones:["industrialización, desarrollo turístico y éxodo rural masivo","desaparición de los transportes y cierre de fábricas","abandono de las ciudades costeras"], correcta:0, explicacion:"La segunda etapa se relaciona con industrialización, turismo, transportes y éxodo rural."},
  {id:"urbanizacion-10", tipo:"multi", es:"Desde 1980, en España destaca…", opciones:["menor intensidad del éxodo rural y crecimiento de periferias urbanas","desaparición de áreas metropolitanas","vuelta masiva de las ciudades al campo"], correcta:0, explicacion:"Desde 1980 pierde fuerza el éxodo rural y crecen periferias según la ciudad difusa."},
  {id:"urbanizacion-11", tipo:"multi", img:IMG.tokyo, es:"Una megaciudad es una ciudad o área urbana que supera…", opciones:["los 10 millones de habitantes","los 500.000 habitantes","los 10.000 habitantes"], correcta:0, explicacion:"El tema llama megaciudades a las que superan los 10 millones de habitantes."},
  {id:"urbanizacion-12", tipo:"multi", es:"En 1950 solo existían dos megaciudades:…", opciones:["Nueva York y Tokio","Madrid y Barcelona","París y Fráncfort"], correcta:0, explicacion:"En 1950 las dos megaciudades eran Nueva York y Tokio."},
  {id:"urbanizacion-13", tipo:"multi", img:IMG.tokyo, es:"Según el tema, durante décadas la mayor megaciudad del mundo ha sido…", opciones:["Gran Tokio","Londres","El Cairo"], correcta:0, explicacion:"El Gran Tokio, ciudad y área metropolitana, supera los 37 millones de habitantes según el texto."},
  {id:"urbanizacion-14", tipo:"multi", es:"¿Qué tipo de ciudades registrarán mayor crecimiento en los próximos años según el texto?", opciones:["Las ciudades de menos de un millón de habitantes","Solo las megaciudades de más de 10 millones","Solo las capitales europeas históricas"], correcta:0, explicacion:"El tema indica que crecerán más las ciudades de menos de un millón de habitantes, no las megaciudades."},

  {id:"red-mundial-01", tipo:"multi", es:"La red urbana mundial es jerárquica porque…", opciones:["ordena las ciudades según su capacidad de influir sobre otras urbes y territorios","todas las ciudades tienen exactamente la misma influencia","solo incluye ciudades con puerto marítimo"], correcta:0, explicacion:"La jerarquía depende de relaciones económicas, políticas, culturales, tecnológicas y de flujos."},
  {id:"red-mundial-02", tipo:"multi", img:IMG.global, es:"Una ciudad global es aquella donde…", opciones:["se toman decisiones y se desarrollan actividades con repercusión mundial o casi mundial","solo vive mucha gente, aunque no tenga influencia exterior","predominan exclusivamente actividades del sector primario"], correcta:0, explicacion:"La ciudad global influye económica, política y socialmente sobre gran parte del planeta."},
  {id:"red-mundial-03", tipo:"multi", img:IMG.global, es:"La posición de una ciudad global depende sobre todo de…", opciones:["sus funciones de decisión, conexión e influencia mundial, no solo de sus habitantes","su número de habitantes sin importar sus funciones","tener un plano irregular medieval"], correcta:0, explicacion:"Una ciudad global puede ser muy poblada, pero su rango depende de sus funciones e influencia."},
  {id:"red-mundial-04", tipo:"multi", es:"¿Cuál de estos rasgos es propio de las ciudades globales?", opciones:["Sedes de multinacionales, instituciones financieras y organismos internacionales","Escasa comunicación con otras ciudades importantes","Ausencia de población de distintas culturas"], correcta:0, explicacion:"Las ciudades globales concentran centros de decisión y flujos comerciales y financieros."},
  {id:"red-mundial-05", tipo:"multi", es:"¿Qué significa que una ciudad sea cosmopolita?", opciones:["Que residen personas de distintas nacionalidades y culturas","Que solo puede vivir población nacida en esa ciudad","Que carece de relaciones internacionales"], correcta:0, explicacion:"Cosmopolita significa abierta y diversa, con población de distintas procedencias."},
  {id:"red-mundial-06", tipo:"multi", es:"¿Cuál de estas series incluye ciudades globales citadas en el tema?", opciones:["Nueva York, Londres, París, Tokio y Hong Kong","Lyon, Salamanca, Córdoba, Alicante y Valladolid","Quebec, Tijuana, Zaragoza, Bilbao y Valencia"], correcta:0, explicacion:"El texto cita Nueva York, Londres, París, Tokio y Hong Kong como ciudades globales muy influyentes."},
  {id:"red-mundial-07", tipo:"multi", es:"Una metrópolis continental ejerce influencia…", opciones:["sobre un continente o gran parte de él","solo sobre una provincia pequeña","exclusivamente sobre un barrio"], correcta:0, explicacion:"El Cairo se pone como ejemplo de influencia continental africana."},
  {id:"red-mundial-08", tipo:"multi", es:"Una ciudad regional se caracteriza por…", opciones:["tener influencia sobre una región del territorio nacional","influir siempre sobre todo el planeta","superar obligatoriamente los 10 millones de habitantes"], correcta:0, explicacion:"Lyon se cita como ejemplo de ciudad regional en Francia."},

  {id:"eu-esp-01", tipo:"multi", img:IMG.europe, es:"La red urbana europea es una de las más densas del mundo debido a…", opciones:["la temprana industrialización","la ausencia histórica de ciudades medianas","la falta de carreteras, puertos y ferrocarriles"], correcta:0, explicacion:"Europa se industrializó pronto, lo que favoreció una red urbana densa."},
  {id:"eu-esp-02", tipo:"multi", img:IMG.transport, es:"¿Qué infraestructuras conectan los principales núcleos urbanos europeos?", opciones:["Carreteras, alta velocidad ferroviaria, aeropuertos y puertos","Solo caminos rurales sin ferrocarril","Únicamente canales medievales"], correcta:0, explicacion:"El tema destaca carreteras, ferrocarriles de alta velocidad, aeropuertos y puertos."},
  {id:"eu-esp-03", tipo:"multi", es:"A diferencia de otros continentes, en Europa predominan…", opciones:["ciudades medianas con funciones importantes","megaciudades de más de 50 millones en casi todos los países","localidades aisladas sin conexión urbana"], correcta:0, explicacion:"Europa no depende tanto de megaciudades como de una red densa de ciudades medianas."},
  {id:"eu-esp-04", tipo:"multi", img:IMG.megalopolis, es:"La Dorsal Europea o Banana Azul se extiende aproximadamente desde…", opciones:["el sur de Inglaterra hasta el norte de Italia","el norte de Noruega hasta Islandia","el sur de Portugal hasta Canarias"], correcta:0, explicacion:"La Dorsal Europea recorre el eje más urbanizado y dinámico desde el sur de Inglaterra hasta el norte de Italia."},
  {id:"eu-esp-05", tipo:"multi", es:"¿Cuál de estas ciudades forma parte de la Dorsal Europea citada en el tema?", opciones:["Londres, Bruselas, Ámsterdam, Róterdam, Fráncfort, Zúrich o Milán","Lisboa, Cádiz, Ceuta, Melilla y Las Palmas","Atenas, Nicosia, La Valeta y Reikiavik exclusivamente"], correcta:0, explicacion:"La unidad enumera Londres, Bruselas, Ámsterdam, Róterdam, Fráncfort, Zúrich y Milán."},
  {id:"eu-esp-06", tipo:"multi", es:"¿Por qué se llama Banana Azul a la Dorsal Europea?", opciones:["Por su forma curva en el mapa","Porque todas sus ciudades están junto al mar","Porque no contiene industrias ni servicios"], correcta:0, explicacion:"Recibe ese nombre por la forma curva que dibuja en el mapa."},
  {id:"eu-esp-07", tipo:"multi", es:"¿Qué ciudades globales europeas destaca el tema?", opciones:["Londres, París y Fráncfort","Valladolid, Salamanca y Córdoba","Bilbao, Málaga y Alicante"], correcta:0, explicacion:"El texto destaca Londres, París y Fráncfort por sus funciones globales."},
  {id:"eu-esp-08", tipo:"multi", es:"Un subsistema urbano español es…", opciones:["una red específica con relaciones muy intensas entre las ciudades que la integran","un barrio residencial aislado de toda ciudad","una zona sin transporte ni relaciones urbanas"], correcta:0, explicacion:"Los subsistemas son redes internas donde varias ciudades mantienen relaciones especialmente intensas."},
  {id:"eu-esp-09", tipo:"multi", img:IMG.madrid, es:"El subsistema monocéntrico se caracteriza porque…", opciones:["una ciudad organiza y controla buena parte de las relaciones de una zona","varias ciudades equilibradas organizan juntas la red","no existe ninguna ciudad principal"], correcta:0, explicacion:"Madrid es el ejemplo de subsistema monocéntrico en la zona central y sobre el conjunto del país."},
  {id:"eu-esp-10", tipo:"multi", es:"¿Cuál de estos grupos corresponde a subsistemas policéntricos españoles citados en el tema?", opciones:["Cantábrico, Mediterráneo, Sudalias, Atlántico-gallego e Insular","Siberiano, Báltico, Alpino, Irlandés y Escandinavo","Nilo, Guinea, SanSan, Tokio y Hong Kong"], correcta:0, explicacion:"El tema enumera esos subsistemas policéntricos dentro de España."},
  {id:"eu-esp-11", tipo:"multi", es:"Las metrópolis nacionales españolas son…", opciones:["Madrid y Barcelona","Valencia y Sevilla únicamente","Valladolid y Salamanca"], correcta:0, explicacion:"Madrid y Barcelona influyen sobre todo el país."},
  {id:"eu-esp-12", tipo:"multi", es:"¿Qué ciudades aparecen como ejemplos de metrópolis regionales españolas?", opciones:["Valencia, Sevilla, Zaragoza, Bilbao y Málaga","Madrid y Barcelona exclusivamente","Pueblos y pequeños núcleos de población"], correcta:0, explicacion:"El tema cita Valencia, Sevilla, Zaragoza, Bilbao y Málaga como metrópolis regionales."},
  {id:"eu-esp-13", tipo:"multi", es:"Las ciudades medias españolas articulan principalmente…", opciones:["el espacio provincial","todo el continente europeo","la red urbana mundial completa"], correcta:0, explicacion:"Las ciudades medias organizan o articulan el espacio provincial."},
  {id:"eu-esp-14", tipo:"multi", es:"¿Cuál de estas ciudades se cita como ciudad media?", opciones:["Valladolid, Alicante, Salamanca o Córdoba","Londres, París o Tokio","Madrid o Barcelona"], correcta:0, explicacion:"El tema menciona Valladolid, Alicante, Salamanca y Córdoba como ejemplos de ciudades medias."},
  {id:"eu-esp-15", tipo:"multi", img:IMG.transport, es:"¿Qué papel desempeñan las infraestructuras de transporte en la red urbana?", opciones:["Articulan la red y facilitan desplazamientos de personas y mercancías","Aíslan las ciudades y reducen todas las relaciones","Sustituyen por completo las funciones urbanas"], correcta:0, explicacion:"Autovías, autopistas, alta velocidad, puertos y aeropuertos refuerzan las relaciones entre ciudades."}
];

if (preguntas.length !== 60) console.warn("⚠️ El test debería tener 60 preguntas. Tiene:", preguntas.length);

// =====================
// Estado SRS
// =====================
function estadoInicial() {
  const s = {};
  preguntas.forEach(q => s[q.id] = { box: 0, due: 0, aciertos: 0, fallos: 0, last: 0 });
  return s;
}
function cargarSRS() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return { ...estadoInicial(), ...saved };
  } catch { return estadoInicial(); }
}
function guardarSRS() { localStorage.setItem(STORAGE_KEY, JSON.stringify(srs)); }
function intervaloPorCaja(box) { return [0, dias(1), dias(3), dias(7), dias(14), dias(30)][Math.min(box, 5)]; }
function programar(qid, correcto) {
  const item = srs[qid] || { box: 0, due: 0, aciertos: 0, fallos: 0, last: 0 };
  if (correcto) {
    item.box = Math.min((item.box || 0) + 1, 5);
    item.aciertos = (item.aciertos || 0) + 1;
    item.due = ahora() + intervaloPorCaja(item.box);
  } else {
    item.box = 0;
    item.fallos = (item.fallos || 0) + 1;
    item.due = ahora() + 5 * 60 * 1000;
  }
  item.last = ahora();
  srs[qid] = item;
  guardarSRS();
}
function vencidas() {
  const t = ahora();
  return preguntas.map((q, idx) => ({ q, idx, st: srs[q.id] || {} })).filter(x => (x.st.due || 0) <= t);
}

let srs = cargarSRS();
let modoSesion = "mixta";
let orden = [];
let indice = 0;
let respuestasUsuario = new Array(preguntas.length).fill(null);
let historialSesion = [];
let colaRefuerzo = [];
let opcionesActuales = [];

function construirOrden() {
  const due = vencidas().map(x => x.idx);
  const newOnes = preguntas.map((q, idx) => ({ q, idx, st: srs[q.id] || {} })).filter(x => !(x.st.last)).map(x => x.idx);
  const weak = preguntas.map((q, idx) => ({ q, idx, st: srs[q.id] || {} })).filter(x => (x.st.fallos || 0) > 0).sort((a,b) => (b.st.fallos || 0) - (a.st.fallos || 0)).map(x => x.idx);

  let base = [];
  if (modoSesion === "vencidas") base = due;
  else if (modoSesion === "fallos") base = weak;
  else base = [...new Set([...due, ...newOnes, ...weak, ...preguntas.map((_,i)=>i)])];

  orden = barajar(base.slice()).slice(0, preguntas.length);
  if (!orden.length) orden = barajar(preguntas.map((_,i)=>i));
  indice = 0;
  respuestasUsuario = new Array(preguntas.length).fill(null);
  historialSesion = [];
  colaRefuerzo = [];
}

// =====================
// Render
// =====================
function actualizarProgreso() {
  const barra = $("progress-bar");
  const label = $("progress-label");
  if (!barra || !label) return;
  const total = orden.length || preguntas.length;
  const porcentaje = total ? ((indice + 1) / total) * 100 : 0;
  barra.style.width = porcentaje + "%";
  label.textContent = `Pregunta ${Math.min(indice + 1, total)} de ${total} · SRS`;
}
function pintarMeta(q) {
  const st = srs[q.id] || {box:0, aciertos:0, fallos:0};
  return `<div class="hint">Caja SRS: <strong>${st.box || 0}</strong> · Aciertos previos: ${st.aciertos || 0} · Fallos previos: ${st.fallos || 0}</div>`;
}
function renderPregunta() {
  if (!orden.length) construirOrden();
  actualizarProgreso();
  const idxPregunta = orden[indice];
  const q = preguntas[idxPregunta];
  const cont = $("question-container");

  let html = `<div class="question-text"><span class="q-es">${q.es}</span></div>`;

  if (q.img) {
    html += `<div class="q-image"><img src="${q.img.src}" alt="Imagen de apoyo" onerror="this.closest('.q-image').style.display='none';"><div class="q-credit">${q.img.credit} · <a href="${q.img.link}" target="_blank" rel="noopener">Fuente/licencia</a></div></div>`;
  }

  if (esMulti(q)) {
    const respGuardada = respuestasUsuario[idxPregunta];
    opcionesActuales = barajar(q.opciones.map((op, i) => ({ op, i })));
    html += `<div class="options">`;
    opcionesActuales.forEach(({ op, i }) => {
      html += `<label class="option"><input type="radio" name="resp" value="${i}" ${respGuardada === i ? "checked" : ""}><div class="option-text">${op}</div></label>`;
    });
    html += `</div>`;
  } else if (esCorta(q)) {
    const valor = respuestasUsuario[idxPregunta] ?? "";
    html += `<input id="short-answer" class="short-answer" type="text" value="${valor}" placeholder="Respuesta breve"><div class="hint">Recupera de memoria antes de mirar apuntes.</div>`;
  }

  html += pintarMeta(q);
  cont.innerHTML = html;

  const input = $("short-answer");
  if (input) input.addEventListener("keydown", (e) => { if (e.key === "Enter") siguiente(); });
  const prev = $("btn-prev"), next = $("btn-next");
  if (prev) prev.disabled = (indice === 0);
  if (next) next.textContent = (indice === orden.length - 1) ? "Terminar sesión" : "Siguiente ▶";
}

function guardarRespuestaActual() {
  const idxPregunta = orden[indice];
  const q = preguntas[idxPregunta];
  if (esMulti(q)) {
    const marcada = document.querySelector("input[name='resp']:checked");
    if (!marcada) return false;
    respuestasUsuario[idxPregunta] = parseInt(marcada.value, 10);
    return true;
  }
  if (esCorta(q)) {
    const input = $("short-answer");
    if (!input) return false;
    const valor = input.value.trim();
    if (!valor) return false;
    respuestasUsuario[idxPregunta] = valor;
    return true;
  }
  return false;
}
function textoRespuestaUsuario(q, resp) {
  if (resp === null || resp === undefined) return "—";
  if (esMulti(q)) return q.opciones[resp] ?? "—";
  return String(resp);
}
function textoCorrecto(q) {
  if (esMulti(q)) return q.opciones[q.correcta];
  return (q.respuestas && q.respuestas[0]) ? q.respuestas[0] : "—";
}
function esCorrecta(q, resp) {
  if (resp === null || resp === undefined) return false;
  if (esMulti(q)) return resp === q.correcta;
  return coincideCorta(resp, q.respuestas);
}

function siguiente() {
  if (!guardarRespuestaActual()) {
    alert("Responde antes de continuar 🙂");
    return;
  }
  const idxPregunta = orden[indice];
  const q = preguntas[idxPregunta];
  const resp = respuestasUsuario[idxPregunta];
  const ok = esCorrecta(q, resp);
  historialSesion.push({ idx: idxPregunta, q, resp, ok });
  programar(q.id, ok);

  if (!ok) colaRefuerzo.push(idxPregunta);
  indice++;
  if (indice >= orden.length) {
    if (colaRefuerzo.length) {
      orden = [...orden, ...barajar(colaRefuerzo.splice(0))];
      renderPregunta();
    } else mostrarResultados();
  } else renderPregunta();
}
function anterior() {
  if (indice === 0) return;
  indice--;
  renderPregunta();
}

function resumenSRS() {
  const st = Object.values(srs);
  const aprendidas = st.filter(x => (x.box || 0) >= 3).length;
  const debiles = st.filter(x => (x.fallos || 0) > (x.aciertos || 0)).length;
  const dueCount = vencidas().length;
  return { aprendidas, debiles, dueCount };
}
function mostrarResultados() {
  const test = $("test-card"), result = $("result-card");
  if (test) test.classList.add("hidden");
  if (result) result.classList.remove("hidden");

  const uniqueLast = [];
  const seen = new Set();
  for (let i = historialSesion.length - 1; i >= 0; i--) {
    const h = historialSesion[i];
    if (!seen.has(h.q.id)) { uniqueLast.unshift(h); seen.add(h.q.id); }
  }
  const correctas = uniqueLast.filter(h => h.ok).length;
  const fallos = uniqueLast.filter(h => !h.ok);
  const total = uniqueLast.length;
  const s = resumenSRS();

  let html = `<h2>Resultados de la sesión SRS</h2><div class="summary">✅ Aciertos finales: <strong>${correctas}</strong> / ${total}<br>❌ Ideas aún débiles: <strong>${fallos.length}</strong><br>🧠 Tarjetas en caja 3 o superior: <strong>${s.aprendidas}</strong> / ${preguntas.length}<br>⏰ Preguntas vencidas ahora: <strong>${s.dueCount}</strong></div><div class="summary" style="margin-top:10px">Regla de estudio: si fallas, vuelve pronto; si aciertas, se espaciará más. No releas: intenta <strong>recuperar</strong> la respuesta.</div>`;

  if (fallos.length > 0) {
    html += `<div class="summary" style="margin-top:12px"><strong>Fallos corregidos</strong>:</div><ul class="list-fails">`;
    fallos.forEach(({ q, resp }) => {
      html += `<li><span class="qtitle">${q.es}</span><span class="line">Tu respuesta: <strong>${textoRespuestaUsuario(q, resp)}</strong></span><span class="line">Correcta: <strong>${textoCorrecto(q)}</strong></span><span class="line">${q.explicacion ?? ""}</span><span class="pill-mini">Volverá pronto</span></li>`;
    });
    html += `</ul>`;
  }
  html += `<div class="summary" style="margin-top:14px;text-align:center;display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button class="btn btn-primary" onclick="reiniciarSesion('fallos')">🔁 Practicar fallos</button><button class="btn btn-primary" onclick="reiniciarSesion('vencidas')">⏰ Repasar vencidas</button><button class="btn btn-ghost" onclick="reiniciarSesion('mixta')">🧠 Sesión mixta</button><button class="btn btn-ghost" onclick="resetSRS()">Borrar progreso</button></div>`;
  $("result-content").innerHTML = html;
}

function reiniciarSesion(modo) {
  modoSesion = modo || "mixta";
  construirOrden();
  $("result-card").classList.add("hidden");
  $("test-card").classList.remove("hidden");
  renderPregunta();
}
function resetSRS() {
  if (!confirm("¿Borrar todo el progreso SRS guardado en este navegador?")) return;
  localStorage.removeItem(STORAGE_KEY);
  srs = estadoInicial();
  reiniciarSesion("mixta");
}

// =====================
// Init
// =====================
document.addEventListener("DOMContentLoaded", () => {
  const title = document.querySelector("h1");
  if (title) title.textContent = "Test SRS · Los espacios urbanos · 3º ESO";
  const tagline = document.querySelector(".tagline");
  if (tagline) tagline.textContent = "Recuperación activa · repaso espaciado · memoria a largo plazo";
  const pills = document.querySelectorAll(".pill span:last-child");
  if (pills[0]) pills[0].textContent = "Ciudad · urbanización · redes urbanas · Europa y España";
  if (pills[1]) pills[1].textContent = "60 preguntas";
  const prev = $("btn-prev"), next = $("btn-next");
  if (prev) prev.addEventListener("click", anterior);
  if (next) next.addEventListener("click", siguiente);
  construirOrden();
  renderPregunta();
});
