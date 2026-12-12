// The one source for Quick (index.html), Cartoon (cartoon.html), the case studies and both CVs. Every page only draws what
// is here; a new job, project, skill or learning block is an edit to this file, never to the HTML.
// Recipes for the usual changes: DATA.md. Check after editing: node tools/check-data.js
//
// Conventions
// · Dates: "2015-08" (a month = its first day) or "2026-07-15" when the day matters. end: null = ongoing.
// · Texts are { en, es }: an English text written or changed brings its Spanish in the same change, also where only the
//   site shows it (English today, Spanish planned). A plain string is a site text whose Spanish is still to write;
//   es: null = Spanish still to approve (check-data lists them).
// · **…** marks the words a page highlights. [[…]] holds words shown only while {androidYears} and {careerYears} differ. {careerYears} (client work), {androidYears} (the Android SDK skill, span: true), {lapse}, {pinDate} and {updated} are filled
//   (lib/calc.js); never write a length, a number of years or an episode number by hand.
// · Approved copy only: a text enters main with Alan's yes on its delivery note (tools/copy.js lists it EN beside ES).
(function (root, data) {
  if (typeof module === "object" && module.exports) module.exports = data;
  else root.PORTFOLIO = data;
})(typeof self !== "undefined" ? self : this, {

  profile: {
    name: "Alan Hernández",
    alternateName: "Alan Hernandez", // JSON-LD, so a search without the accent finds it too
    title: { en: "Senior Android Developer", es: "Senior Android Developer" },
    status: { en: "Open to work · Mexico City (UTC−6) · remote or relocation", es: "Disponible · Ciudad de México (UTC−6) · remoto o reubicación" },
    timeZone: "America/Mexico_City", // the live clock after "(UTC−6)" in the hero pill (computed in the browser)
    email: "hello@alanhernandez.dev", // forwards to Alan's Gmail, which is never published
    links: {
      linkedin: "https://www.linkedin.com/in/alan-hernandez-voltek/",
      github: "https://github.com/voltek",
      site: "https://alanhernandez.dev/" // canonical address, sitemap and share previews
    },
    // the phone lives only in the CV Alan sends himself, never in this public file (phase 7)
    photo: { src: "assets/alan.png", alt: { en: "Portrait of Alan Hernández", es: "Retrato de Alan Hernández" } },
    // the same shot cut out (transparent): Quick's hero and Cartoon's sticker. Its alpha under 8 is zeroed: faint specks
    // that Cartoon's drop-shadows would turn black (tools/images.js keeps a zero alpha at zero)
    cutout: { src: "assets/alan-cutout.png" },
    stack: ["Kotlin", "Jetpack Compose", "MVI", "MVVM", "Clean Architecture"],
    aiLine: { en: "AI agents inside a harness I designed", es: "agentes de IA dentro de un harness que yo diseñé" },
    // the landings' share image (tools/og.js): its AI line, **…** the highlight. Quick bolds the phrase whole; the
    // image marks only what is Alan's (Alan, 12-02).
    share: { line: { en: "AI agents inside **a harness I designed**", es: "agentes de IA dentro de **un harness que yo diseñé**" } },
    lede: {
      quick: { en: "{androidYears}+ years building Android apps[[, {careerYears}+ of them]] for clients in banking, telecom and consumer products. In 2026 I wrote a modern Android app by hand; now I build the next one with **AI agents inside a harness I designed**: rules and checks they can't skip.", es: "{androidYears}+ años haciendo apps Android[[, {careerYears}+ de ellos]] para clientes de banca, telecom y productos de consumo. En 2026 escribí a mano una app Android moderna; ahora construyo la siguiente con **agentes de IA dentro de un harness que yo diseñé**: reglas y checks que no pueden saltarse." },
      // the lede's first idea; the AI pill under it carries the AI phrase
      cartoon: { en: "{androidYears}+ years of Android apps[[, {careerYears}+]] for clients · banking, telecom and consumer products", es: "{androidYears}+ años de apps Android[[, {careerYears}+]] para clientes · banca, telecom y productos de consumo" }
    },
    contact: {
      quick: { en: "Let's talk.", es: "Hablemos." },
      // after the Powerpuff Girls' sign-off, in each language's wording (Alan): he is the one joining the reader's team
      cartoon: { en: "So once again, the day is saved, thanks to… **the newest member of your team!**", es: "Y una vez más, todo está bajo control, gracias a… **¡el nuevo integrante de tu equipo!**" },
      body: { en: "Looking for Senior Android or Android + AI roles. Available now, for remote work or relocation, based in Mexico City (UTC−6): full overlap with US hours and European afternoons.", es: "Busco puestos de Senior Android o Android + IA. Disponible de inmediato, para trabajo remoto o reubicación, desde Ciudad de México (UTC−6): coincidencia total con el horario de EE. UU. y las tardes de Europa." } //  : the time zone never sits alone on a line
    },
    education: {
      degree: { en: "Computer Systems Engineering", es: "Ingeniería en Sistemas Computacionales" },
      school: { en: "Universidad de Cuautitlán Izcalli", es: "Universidad de Cuautitlán Izcalli" },
      start: "2013", end: "2016" // no degree status, on the site or the CV
    },
    languages: [
      { name: { en: "Spanish", es: "Español" }, level: { en: "native", es: "nativo" } },
      { name: { en: "English", es: "Inglés" }, level: { en: "B2", es: "B2" } }
    ]
  },

  // An employer behind several places, with its own dates (Globant ran past Openbank: bench until May 21, 2026).
  // note: Quick, under the employer's name, above its places; {places} counts them in words (copy.experience.count). kind: what the employer is, on its CV line.
  employers: {
    globant: {
      name: "Globant", start: "2020-02", end: "2026-05-21",
      role: { en: "Senior Android Developer", es: "Senior Android Developer" },
      place: { en: "Mexico City", es: "Ciudad de México" }, // CV
      note: { en: "**{lapse} in total**, across the {places} clients below", es: "**{lapse} en total**, entre los {places} clientes de abajo" }
    },
    // its own agency work, then a full-time assignment to América Móvil (Claro Drive)
    ironbit: {
      name: "IRONBIT", start: "2017-01", end: "2020-02",
      role: { en: "Android Developer", es: "Desarrollador Android" },
      kind: { en: "Digital agency", es: "Agencia digital" },
      place: { en: "Mexico City", es: "Ciudad de México" },
      note: { en: "**{lapse} in total** at a digital agency", es: "**{lapse} en total** en una agencia digital" }
    }
  },

  // Jobs and projects, oldest first: this order is also the episode order (Cartoon numbers them from it).
  // type: "job" (client work, Season 1) · "project" (own build, Season 2; status "in-progress" | "completed").
  // highlights: three per card, always (a fourth dilutes the scan; what does not fit goes to the CV).
  // note: what a place under an employer is, under its name (Quick) or beside it (CV); Cartoon says studio instead.
  // cv: what only the CV adds: more (bullets after the highlights). A highlight with cv: false stays off the CV.
  // cartoon: the Cartoon episode's title card and its prop (an unknown prop falls back to the generic one).
  work: [
    {
      id: "et", type: "job", name: "Estrategia Tecnológica", short: "Estrategia",
      start: "2015-08", end: "2017-01",
      studio: { en: "A software consultancy", es: "Una consultora de software" },
      role: { en: "Android Developer", es: "Desarrollador Android" },
      what: { en: "My first Android role: apps for a consultancy's clients.", es: "Mi primer puesto como desarrollador Android: apps para los clientes de una consultora." },
      highlights: [
        { en: "Usually the only Android developer on each project", es: "Normalmente era el único desarrollador Android de cada proyecto", cv: false }, // off the CV: its Spanish holds two pages (Alan)
        { en: "Started an offline ticketing pilot from scratch: SQLite catalogs and Bluetooth printing (Zebra SDK)", es: "Inicié desde cero un piloto de boletas sin conexión: catálogos en SQLite e impresión por Bluetooth (SDK de Zebra)" },
        { en: "Worked on a board game app's redesign: refactors, new animations and AdMob ads", es: "Trabajé en el rediseño de una app de juego de mesa: refactors, animaciones nuevas y anuncios de AdMob" }
      ],
      stack: ["Java", "SQLite", "REST APIs", "Bluetooth printing", "AdMob"],
      cartoon: { title: [{ en: "FIRST", es: "PRIMER" }, { en: "TICKET", es: "TICKET" }], prop: "ticket" }
    },
    {
      id: "ag", type: "job", name: "Agency apps", employer: "ironbit",
      start: "2017-01", end: "2018-02",
      studio: { en: "IRONBIT, a digital agency", es: "IRONBIT, una agencia digital" },
      note: { en: "Travel, family entertainment and music", es: "Viajes, entretenimiento familiar y música" },
      what: { en: "Apps for the agency's clients, in Java and early Kotlin.", es: "Apps para los clientes de la agencia, en Java y en los primeros años de Kotlin." },
      highlights: [
        { en: "Main contributor to a travel app redesign", es: "Colaborador principal del rediseño de una app de viajes" },
        { en: "Currency, weather and nearby places screens", es: "Pantallas de divisas, clima y lugares cercanos" },
        { en: "Kotlin in production in 2017, the year Google made it official for Android", es: "Kotlin en producción en 2017, el año en que Google lo hizo oficial para Android" }
      ],
      stack: ["Java", "Kotlin", "Google Maps", "Places", "Firebase Analytics", "Crashlytics", "Retrofit", "Realm", "MVP"],
      cv: { more: [{ en: "Minor work on KidZania's visitor and kiosk apps", es: "Trabajo menor en las apps de visitantes y de kiosco de KidZania" }] },
      cartoon: { title: [{ en: "Bon", es: "Bon" }, { en: "Voyage", es: "Voyage" }], prop: "suitcase" }
    },
    {
      id: "cd", type: "job", name: "Claro Drive", company: "América Móvil", employer: "ironbit",
      start: "2018-02", end: "2020-02",
      studio: { en: "IRONBIT, assigned to América Móvil", es: "IRONBIT, asignado a América Móvil" },
      note: { en: "América Móvil · full-time assignment", es: "América Móvil · asignación de tiempo completo" },
      what: { en: "A telecom's cloud storage app for its subscribers: new features and bug fixes across the app, with the Scanner as my main area.", es: "App de almacenamiento en la nube de una empresa de telecomunicaciones para sus suscriptores. Funciones nuevas y corrección de errores en toda la app, con el Scanner como mi área principal." },
      highlights: [
        { en: "Built the Scanner's editing screen: crop, filters and stickers on the photo", es: "Construí la pantalla de edición del Scanner: recorte, filtros y stickers sobre la foto" },
        { en: "Compressed photos so large images no longer ran out of memory", es: "Comprimí las fotos para que las imágenes grandes dejaran de agotar la memoria" },
        { en: "File sharing by email or link, with editable permissions", es: "Compartir archivos por correo o enlace, con permisos editables" }
      ],
      stack: ["Java", "RxJava", "Dagger 2", "Glide", "EventBus", "Retrofit", "MVP"],
      cartoon: { title: [{ en: "PAPER", es: "CAZA DE" }, { en: "CHASE", es: "PAPELES" }], prop: "scanner" }
    },
    {
      id: "cb", type: "job", name: "Citibanamex", employer: "globant",
      start: "2020-02", end: "2020-08",
      studio: { en: "Globant, for Citibanamex", es: "Globant, para Citibanamex" },
      note: { en: "A Mexican bank, then part of Citigroup", es: "Banco mexicano, entonces parte de Citigroup" },
      what: { en: "Improvements to the app's CoDi flow, the digital payments system of Mexico's central bank.", es: "Mejoras al flujo de CoDi de la app, el sistema de pagos digitales del banco central de México." },
      highlights: [
        { en: "Improved QR reading and generation, and built the specified security steps natively", es: "Mejoré la lectura y generación de códigos QR y construí de forma nativa los pasos de seguridad especificados" },
        { en: "Worked on payment history and the QR or NFC switch", es: "Trabajé en el historial de pagos y en el cambio entre QR y NFC" },
        { en: "Wrote unit tests inside a Clean Architecture codebase", es: "Escribí tests unitarios dentro de una base de código con Clean Architecture" }
      ],
      stack: ["Java", "Kotlin", "RxJava", "Retrofit", "MVP", "Clean Architecture", "Unit testing"],
      cartoon: { title: [{ en: "QUICK RESPONSE", es: "RESPUESTA RÁPIDA" }], prop: "qr" }
    },
    {
      id: "ob", type: "job", name: "Openbank", employer: "globant",
      start: "2020-08", end: "2026-02",
      studio: { en: "Globant, for Santander's digital bank (Spain)", es: "Globant, para el banco digital de Santander (España)" },
      note: { en: "Santander Group's digital bank · Spain", es: "Banco digital del Grupo Santander · España" },
      what: { en: "The bank's Android app, mostly with the deposits team: a Java codebase from 2018, where new code went into Kotlin.", es: "App Android del banco, sobre todo con el equipo de depósitos: una base de código en Java de 2018; el código nuevo, en Kotlin." },
      highlights: [
        { en: "Built the full deposit reinvestment flow", es: "Construí el flujo completo de reinversión de depósitos" },
        { en: "Implemented the deposits redesign from its user stories: rates from the API instead of fixed, a wizard cut from 5 steps to 4, preferential renewal rates", es: "Implementé el rediseño de depósitos a partir de sus historias de usuario: tasas desde la API en lugar de fijas, un asistente reducido de 5 pasos a 4 y tasas preferenciales de renovación" },
        { en: "Integrated whole sections built by other teams (profile, notifications) as Kotlin + Compose modules", es: "Integré secciones completas hechas por otros equipos (perfil, notificaciones) como módulos Kotlin + Compose" }
      ],
      stack: ["Kotlin", "Java", "Custom Views", "Compose & Views interop", "Coroutines", "Dagger 2", "Retrofit", "MVP"],
      cv: {
        more: [
          { en: "Worked across most of the app (cards, accounts, keys and contracts) and unified its PDF contract viewer", es: "Trabajé en la mayor parte de la app (tarjetas, cuentas, claves y contratos) y unifiqué su visor de contratos en PDF" },
          { en: "Built custom views, such as the renewal detail on each deposit in the list, which changed color depending on the deposit", es: "Construí custom views, como el detalle de renovación de cada depósito, que cambiaba de color según el depósito" },
          { en: "Replaced legacy AsyncTask code with coroutines in the sections I worked on", es: "Reemplacé código legacy con AsyncTask por coroutines en las secciones en las que trabajé" }
        ]
      },
      cartoon: { title: [{ en: "Compound", es: "Interés" }, { en: "Interest", es: "compuesto" }], prop: "cert" }
    },
    {
      id: "mn", type: "project", name: "ModernNotes", status: "completed",
      start: "2026-02-26", end: "2026-04-06", // first commit and last code commit (the Oct 16 fixes are in the case)
      what: { en: "A notes app written entirely by hand. AI never wrote the code; it guided and audited.", es: "App de notas escrita completamente a mano. La IA nunca escribió el código; lo guio y lo auditó." },
      highlights: [
        { en: "Room as the single source of truth; the UI never reads from the network", es: "Room es la única fuente de verdad y la interfaz nunca lee de la red" },
        { en: "13 unit test classes and a DAO test", es: "13 clases de tests unitarios y un test del DAO" },
        { en: "Sort order saved with DataStore and applied in the database query", es: "El orden se guarda con DataStore y se aplica en la consulta a la base de datos" }
      ],
      stack: ["Kotlin", "Compose", "Coroutines", "Flow", "Hilt", "Room", "DataStore", "Retrofit", "MVVM", "Clean Architecture", "JUnit", "MockK"],
      links: { repo: "https://github.com/voltek/ModernNotes", caseStudy: "modernnotes.html" },
      pin: { date: "2026-12-05", commit: "e2af60b" }, // the case file's pin; tools/repo-changes.js reads it here
      // on: where each screen appears ("quick", "cartoon", "case"). No screens = the designed empty state.
      shots: [
        { src: "assets/projects/modernnotes/home.png", label: { en: "Home", es: "Inicio" }, alt: { en: "ModernNotes list screen titled My notes, with two notes and a sort menu set to Date descending", es: "Pantalla de lista de ModernNotes titulada My notes, con dos notas y un menú de orden en Date descending" }, on: ["case"] },
        { src: "assets/projects/modernnotes/filters.png", label: { en: "Sort order", es: "Orden" }, alt: { en: "ModernNotes sort menu open with three options: Date descending (selected), Date ascending and Title", es: "Menú de orden de ModernNotes abierto con tres opciones: Date descending (seleccionada), Date ascending y Title" }, on: ["case"] },
        { src: "assets/projects/modernnotes/detail.png", label: { en: "Edit note", es: "Editar nota" }, alt: { en: "ModernNotes Edit Note screen with a title field and a content field, and a Save action", es: "Pantalla Edit Note de ModernNotes con un campo de título, un campo de contenido y la acción Save" }, on: ["case"] }
      ],
      cartoon: { title: [{ en: "Written", es: "Escrito" }, { en: "by Hand", es: "a mano" }], prop: "notepad" }
    },
    {
      id: "gs", type: "project", name: "GameStack", status: "in-progress",
      start: "2026-07-15", end: null, // the repo's first commit (the study plan from June does not count as use)
      lede: { en: "A game library app in Kotlin and Compose, built with AI agents inside a harness I designed, using Claude Code. The agents write the code; I review every change.", es: "App de biblioteca de videojuegos en Kotlin y Compose, hecha con agentes de IA dentro de un harness que yo diseñé, usando Claude Code. Los agentes escriben el código; yo reviso cada cambio." },
      what: { en: "An Android app to search video games from IGDB, with game details coming next.", es: "App Android para buscar videojuegos en IGDB; el detalle de cada juego viene después." },
      highlights: [
        { en: "Search end to end: loading, empty and error states, debounced queries, and a failed refresh that keeps the results", es: "La búsqueda funciona de punta a punta: estados de carga, vacío y error, consultas con debounce y un refresh fallido que conserva los resultados" },
        { en: "IGDB queries in its Apicalypse language, behind Twitch OAuth", es: "Consultas a IGDB en su lenguaje Apicalypse, detrás de OAuth de Twitch" },
        { en: "MVI with Clean Architecture; screen tests with Robolectric", es: "MVI con Clean Architecture; tests de pantalla con Robolectric" }
      ],
      stack: ["Kotlin", "Compose", "Coroutines", "Flow", "Hilt", "Retrofit", "MVI", "Clean Architecture", "JUnit", "MockK", "GitHub Actions", "Claude Code agents"],
      links: { repo: "https://github.com/voltek/GameStack", caseStudy: "gamestack.html" },
      shots: [
        { src: "assets/projects/gamestack/search.png", label: { en: "Search", es: "Buscar" }, alt: { en: "GameStack search screen before any query, with an empty search field and the message Search for games", es: "Pantalla de búsqueda de GameStack antes de buscar, con el campo vacío y el mensaje Search for games" }, on: ["cartoon", "case"] },
        { src: "assets/projects/gamestack/search_results.png", label: { en: "Results", es: "Lista" }, alt: { en: "GameStack search results with game covers", es: "Resultados de búsqueda de GameStack con portadas de juegos" }, on: ["quick", "cartoon", "case"] },
        { src: "assets/projects/gamestack/search_refresh_error.png", label: { en: "Error keeps results", es: "Error, lista intacta" }, alt: { en: "GameStack refresh error that keeps the previous results on screen", es: "Error al refrescar en GameStack que conserva en pantalla los resultados anteriores" }, on: ["cartoon", "case"] },
        { src: "assets/projects/gamestack/search_loading.png", label: { en: "Loading", es: "Cargando" }, alt: { en: "GameStack search loading, with a grid of placeholder cards", es: "Búsqueda de GameStack cargando, con una cuadrícula de tarjetas provisionales" }, on: ["case"] },
        { src: "assets/projects/gamestack/search_no_results.png", label: { en: "No results", es: "Sin resultados" }, alt: { en: "GameStack search with the message No Results Found and a Go To Library button", es: "Búsqueda de GameStack con el mensaje No Results Found y un botón Go To Library" }, on: ["case"] }
      ],
      // The commit and day the site's claims were last checked against the repo (DATA.md → Re-pin GameStack).
      pin: { date: "2026-11-26", commit: "a70e7d7" },
      // "Now building": the proof, qualitative (no counts: the system is the value, not the quantity). on: where each
      // row shows ("quick", "cartoon"), each with its evidence (files: refs as in data/cases/, read with that case's roots);
      // the case study says them piece by piece, in its harness.
      // es: the row in Spanish. The CV draws the rows that go on Quick.
      proof: [
        { check: true, label: "Decisions that name their enforcement", note: "each architecture decision record (ADR) states what enforces it: a test, a CI check, a setting, or prose only", on: ["quick", "cartoon"],
          files: ["adr:README.md"],
          es: { label: "Decisiones que dicen qué las hace cumplir", note: "cada registro de decisión de arquitectura (ADR) indica si lo hace un test, un check de CI, una configuración o solo texto" } },
        { check: true, label: "Human in the loop", note: "what the rules don't settle waits for my approval, and I confirm every review triage and every merge", on: ["quick", "cartoon"],
          files: ["repo:CLAUDE.md", "repo:.claude/settings.json"],
          es: { label: "Human in the loop", note: "lo que las reglas no resuelven espera mi aprobación, y yo confirmo cada triage de revisión y cada merge" } },
        { check: true, label: "Checks no agent can skip", note: "build, test, lint and commit checks on every PR, behind branch protection that binds me too", on: ["quick", "cartoon"],
          files: ["repo:.github/workflows/gate.yml", "repo:.github/workflows/commits.yml"],
          es: { label: "Checks que ningún agente puede saltarse", note: "build, tests, lint y reglas de commit en cada PR, con una protección de rama que también me obliga a mí" } },
      ],
      source: { en: "Checked against the public repo, {pinDate}", es: "Verificado con el repo público, {pinDate}" },
      // where the app goes next (status: "done" · "now" · "designed" · "next"; designed = an approved mockup, drawn as next
      // on the landing); the pin lands before the first step not done
      roadmap: {
        lane: { en: "App", es: "App" },
        // the steps are the features' names, as the repo and the case's Spanish prose cite them (Alan)
        steps: [[{ en: "Search", es: "Search" }, "done"], [{ en: "Game Detail", es: "Game Detail" }, "designed"], [{ en: "Library", es: "Library" }, "designed"], [{ en: "Home", es: "Home" }, "designed"], [{ en: "Ratings", es: "Ratings" }, "next"]],
        goal: { en: "On Google Play", es: "En Google Play" }
      },
      // The learning path lives on the project it proves: the case study draws it whole, in its own section (#path);
      // Quick's card counts its blocks, and Cartoon's next episodes draw it as a level map: one stop per block, by its short
      // name (every block has one: check-data), then the goal.
      // status: "done" · "now" · "next" · "goal". It is updated only when a block closes, so a "now" block shows only
      // what is done: no "next:" in its note and no "next" step (check-data). A step is [name, status, files]; a block
      // without steps carries its own files. Files use the case's roots (data/cases/gamestack.js).
      learningPath: {
        updated: "2026-11-26", // a fact, not a length: the day this path last changed
        lane: { en: "AI path", es: "Ruta IA" }, // Cartoon: the label of its lane under the app's
        blocks: [
          { n: 1, title: { en: "LLM foundations and AI-assisted research", es: "Fundamentos de LLM e investigación asistida por IA" }, short: { en: "LLM basics", es: "Bases de LLM" }, status: "done",
            note: { en: "How large language models (LLMs) work, research with checked sources, and GameStack's first spec, later replaced by a living PRD", es: "Cómo funcionan los modelos de lenguaje (LLM), investigación con fuentes verificadas y la primera spec de GameStack, después reemplazada por un PRD vivo" },
            files: ["repo:docs/project/PRODUCT.md"] },
          { n: 2, title: { en: "Prompting and context engineering", es: "Prompting e ingeniería de contexto" }, short: { en: "Prompts & context", es: "Prompts y contexto" }, status: "done",
            note: { en: "Prompting, CLAUDE.md and the first Skills", es: "Prompting, CLAUDE.md y las primeras Skills" },
            steps: [["CLAUDE.md", "done", ["repo:CLAUDE.md"]], [{ en: "Skills", es: "Skills" }, "done", ["repo:.claude/skills/"]]] },
          { n: 3, title: { en: "Spec-Driven Development", es: "Spec-Driven Development" }, short: { en: "Spec-driven", es: "Spec-driven" }, status: "now",
            note: { en: "A drift checklist and human in the loop, running in GameStack", es: "Un checklist de drift y human in the loop, funcionando en GameStack" },
            steps: [[{ en: "Drift checklist", es: "Checklist de drift" }, "done", ["repo:docs/project/DRIFT-CHECKLIST.md", "adr:0033-drift-is-a-commit-trailer.md"]],
              [{ en: "Human in the loop", es: "Human in the loop" }, "done", ["repo:CLAUDE.md", "repo:.claude/settings.json"]]],
            files: ["repo:openspec/", "adr:0041-product-behaviour-is-specified-spec-anchored.md"] },
          { n: 4, title: { en: "AI-assisted UI design", es: "Diseño de UI asistido por IA" }, short: { en: "UI design", es: "Diseño de UI" }, status: "done",
            note: { en: "Four screens and their states, designed and documented", es: "Cuatro pantallas y sus estados, diseñadas y documentadas" },
            files: ["repo:docs/project/DESIGN.md", "repo:docs/project/design/", "adr:0042-a-document-wins-over-a-mockup.md"] },
          { n: 5, title: { en: "Harness engineering with Claude Code", es: "Ingeniería de harness con Claude Code" }, short: { en: "Harness", es: "Harness" }, status: "now",
            note: { en: "CI gate, ADRs, rules loaded by path, hooks and session handoffs, all running in GameStack", es: "Gate de CI, ADRs, reglas que se cargan por ruta, hooks y handoffs de sesión, todo funcionando en GameStack" },
            steps: [[{ en: "CI gate", es: "Gate de CI" }, "done", ["repo:.github/workflows/gate.yml", "repo:.github/workflows/commits.yml"]],
              [{ en: "ADRs", es: "ADRs" }, "done", ["repo:docs/project/decisions/"]],
              [{ en: "Rules by path", es: "Reglas por ruta" }, "done", ["repo:.claude/rules/", "adr:0051-rules-for-one-part-of-the-code-load-by-path.md", "adr:0055-claude-md-is-bounded-at-its-real-size.md"]],
              [{ en: "Hooks", es: "Hooks" }, "done", ["repo:.claude/hooks/", "adr:0045-the-session-handoff-is-kept-by-a-committed-skill-and-hook.md", "adr:0066-agent-memory-holds-only-what-is-personal.md"]],
              [{ en: "Session handoff", es: "Handoff de sesión" }, "done", ["repo:.claude/skills/checkpoint/", "adr:0065-a-session-starts-with-only-the-state-it-acts-on.md"]]] },
          { n: 6, title: { en: "Supervising agents: review, subagents and loops", es: "Supervisar agentes: revisión, subagentes y loops" }, short: { en: "Supervising agents", es: "Supervisar agentes" }, status: "now",
            note: { en: "A capped AI review loop, every triage confirmed by me", es: "Un loop de revisión con IA con tope de rondas, y cada triage lo confirmo yo" },
            steps: [[{ en: "Review loop", es: "Loop de revisión" }, "done", ["repo:.claude/skills/review-round/", "adr:0049-review-rounds-are-capped-and-the-human-confirms-the-triage.md", "pr:139", "pr:190"]]] },
          { n: 7, title: { en: "Other agents and Android tooling", es: "Otros agentes y herramientas de Android" }, short: { en: "Other agents", es: "Otros agentes" }, status: "next",
            note: { en: "Claude, Codex and Gemini agents inside Android Studio and from the terminal, and the open standards that make a harness portable", es: "Agentes de Claude, Codex y Gemini dentro de Android Studio y desde la terminal, y los estándares abiertos que hacen portable un harness" } },
          { n: 8, title: { en: "AI features inside apps", es: "Funciones de IA dentro de apps" }, short: { en: "AI in apps", es: "IA en apps" }, status: "next",
            note: { en: "AI recommendations in GameStack, in the cloud and on device", es: "Recomendaciones con IA en GameStack, en la nube y en el dispositivo" } },
          { n: 9, title: { en: "From idea to prototype", es: "De la idea al prototipo" }, short: { en: "Prototyping", es: "Prototipado" }, status: "next",
            note: { en: "From an idea to a clickable prototype, fast", es: "De una idea a un prototipo clicable, rápido" } },
          { n: 10, title: { en: "Capstone: my own harness and loop", es: "Proyecto final: mi propio harness y loop" }, short: { en: "My own harness", es: "Mi propio harness" }, status: "goal",
            note: { en: "Where the whole path leads", es: "A donde lleva toda la ruta" } }
        ]
      },
      cartoon: { title: [{ en: "RULES OF", es: "REGLAS DEL" }, { en: "THE GAME", es: "JUEGO" }], prop: "marquee", record: { en: "The record so far!", es: "¡El récord hasta ahora!" } }
    }
  ],

  // Skills by level, in Alan's own judgment (words only: never bars, stars or percentages). Each row keeps this
  // order, what Android openings ask for most first, with a few set by hand (Flow by Coroutines, RxJava over SQLite,
  // Git and MCP last): Alan approved it, do not re-sort. ai: true goes to the "AI-assisted development" row. cv: the name on the CV, when it says more there. legacy: true goes to the "Apps with XML Views" row, in this order and one look for all.
  // pages: false keeps a skill off Quick and Cartoon (Git, the Compose-era libraries): it stays for the CV. at: where it
  // was used (ids from work; { id, start, end } narrows one place; part: true marks a place where it was used only
  // some of the time: the matrix's hollow dot, and no years); its years are computed from there. len: false names the
  // places instead of a length (a skill used in only part of a job). note: the line under its row in the detail.
  skills: [
    { name: "Kotlin", level: "core", at: ["gs", "mn", "ob", "cb", { id: "ag", end: "2017-12" }] }, // none in 2018–19
    { name: "Java", level: "core", at: ["ob", "cb", "cd", "ag", "et"] },
    { name: "Android SDK", level: "core", span: true, at: ["gs", "mn", "ob", "cb", "cd", "ag", "et"] },
    { name: "Retrofit · REST APIs", level: "core", at: ["gs", "mn", "ob", "cb", "cd", "ag", "et"], note: { en: "REST APIs at every client job. In GameStack, IGDB queries written in its Apicalypse language", es: "REST APIs en todos los trabajos para clientes. En GameStack, consultas a IGDB escritas en su lenguaje Apicalypse" } },
    { name: "Jetpack Compose", level: "strong", at: ["gs", "mn"] },
    { name: "Coroutines", level: "strong", at: ["gs", "mn", "ob"], note: { en: "In my own builds, a search where each new query cancels the one running (GameStack) and tests on a test dispatcher in both; at Openbank, simple use inside an existing codebase", es: "En mis proyectos, una búsqueda en la que cada consulta nueva cancela la que está en curso (GameStack) y tests con un test dispatcher en ambos; en Openbank, uso sencillo dentro de una base de código existente" } },
    { name: "Flow", level: "strong", at: ["gs", "mn"] },
    { name: "MVI · MVVM", level: "strong", at: ["gs", "mn"], note: { en: "MVI in GameStack, MVVM in ModernNotes", es: "MVI en GameStack, MVVM en ModernNotes" } },
    { name: "Testing", cv: "Testing (JUnit, MockK, Turbine)", level: "strong", at: ["gs", "mn", "cb", { id: "ob", part: true }], note: { en: "JUnit, MockK, Turbine and coroutines-test in both builds, MockWebServer in ModernNotes, Robolectric screen tests in GameStack; unit tests at Citibanamex and, now and then, at Openbank", es: "JUnit, MockK, Turbine y coroutines-test en ambos proyectos, MockWebServer en ModernNotes y tests de pantalla con Robolectric en GameStack; tests unitarios en Citibanamex y, de vez en cuando, en Openbank" } },
    { name: "Hilt", level: "strong", at: ["gs", "mn"] },
    { name: "Gradle", level: "strong", at: ["gs", "mn"], note: { en: "Version catalogs and KSP in both builds", es: "Version catalogs y KSP en ambos proyectos" }, pages: false },
    { name: "Room", level: "strong", at: ["mn"] },
    { name: "DataStore", level: "strong", at: ["mn"] },
    { name: "Material 3", level: "strong", at: ["gs", "mn"], pages: false },
    { name: "Clean Architecture", level: "strong", at: ["gs", "mn", "cb"], note: { en: "Designed by hand in ModernNotes and kept in GameStack; at Citibanamex, inside an existing codebase", es: "Diseñada a mano en ModernNotes y mantenida en GameStack; en Citibanamex, dentro de una base de código existente" } },
    { name: "Navigation Compose", level: "strong", at: ["gs", "mn"], pages: false },
    { name: "Compose & Views interop", level: "strong", at: ["ob"], len: false, note: { en: "At Openbank, Compose modules from other teams inside an app with XML Views", es: "En Openbank, módulos Compose de otros equipos dentro de una app con vistas XML" } },
    { name: "Architecture decisions · ADRs", level: "strong", at: ["gs"], note: { en: "Decisions recorded as ADRs in GameStack, each naming what enforces it", es: "Decisiones registradas como ADRs en GameStack, cada una diciendo qué la hace cumplir" } },
    { name: "kotlinx.serialization", level: "strong", at: ["gs", "mn"], pages: false },
    { name: "Coil", level: "strong", at: ["gs"], pages: false },
    { name: "Git", level: "strong", at: ["gs", "mn", "ob", "cb", "cd", "ag", "et"], note: { en: "At every job; in GameStack, pull requests behind branch protection", es: "En todos los trabajos; en GameStack, pull requests con protección de rama" }, pages: false },
    { name: "Agentic engineering · Claude Code", level: "strong", ai: true, at: ["gs"], note: { en: "Claude Code agents build inside a harness I designed, with a human in the loop: I confirm every review triage and every merge. In ModernNotes, AI never wrote the code", es: "Los agentes de Claude Code construyen dentro de un harness que yo diseñé, con human in the loop: yo confirmo cada triage de revisión y cada merge. En ModernNotes, la IA nunca escribió el código" } },
    { name: "Spec-Driven Development", cv: "Spec-Driven Development (OpenSpec)", level: "strong", ai: true, at: ["gs"], note: { en: "A living product requirements document (PRD) and OpenSpec, each scenario naming what verifies it, a drift checklist and session checkpoints, from my learning path, applied in GameStack", es: "Un documento vivo de requisitos del producto (PRD) y OpenSpec, donde cada escenario dice qué lo verifica, un checklist de drift y checkpoints de sesión, de mi ruta de aprendizaje, aplicados en GameStack" } },
    { name: "AI code review loops", level: "strong", ai: true, at: ["gs"], note: { en: "Capped review rounds per branch, every finding triaged in a table I confirm, then one Codex round on the pull request", es: "Rondas de revisión con tope por rama, cada hallazgo clasificado en una tabla que yo confirmo y, después, una ronda de Codex en el pull request" } },
    { name: "Harness engineering", cv: "Harness engineering (CLAUDE.md, path-scoped rules, Agent Skills, hooks, permissions, CI gates)", level: "strong", ai: true, at: ["gs"], note: { en: "CLAUDE.md and rules loaded by path, Skills, hooks, permissions and two required CI checks", es: "CLAUDE.md y reglas que se cargan por ruta, Skills, hooks, permisos y dos checks de CI obligatorios" } },
    { name: "Using subagents and MCP servers", level: "familiar", ai: true, at: [], pages: false }, // used, none built: never without "using"
    { name: "CI · GitHub Actions", level: "familiar", at: ["gs"], note: { en: "Two required checks on every GameStack PR: build, test and lint; and the commit, title and branch rules", es: "Dos checks obligatorios en cada PR de GameStack: build, tests y lint; y las reglas de commits, títulos y ramas" } },
    { name: "Code review", level: "familiar", at: ["gs", { id: "ob", part: true }, { id: "cb", part: true }, { id: "cd", part: true }], len: false, note: { en: "Every GameStack pull request before it merges; teammates' pull requests now and then at Globant (Citibanamex, Openbank) and Claro Drive", es: "Cada pull request de GameStack antes del merge; pull requests de compañeros de vez en cuando en Globant (Citibanamex, Openbank) y Claro Drive" } },
    { name: "Firebase Analytics · Crashlytics", level: "familiar", at: ["ag"] },
    { name: "Google Maps · Places", level: "familiar", at: ["ag"] },
    { name: "Robolectric", level: "familiar", at: ["gs"], note: { en: "Screen tests in GameStack", es: "Tests de pantalla en GameStack" }, pages: false },
    { name: "Dagger 2", level: "core", legacy: true, at: ["ob", "cd", { id: "ag", part: true }], note: { en: "Also in the agency apps, toward the end. Citibanamex wired its dependencies by hand", es: "También en las apps de la agencia, hacia el final. En Citibanamex las dependencias se conectaban a mano" } },
    { name: "RxJava", level: "familiar", legacy: true, at: ["cb", "cd"] },
    { name: "SQLite · Realm", level: "familiar", legacy: true, at: ["ag", "et"], note: { en: "SQLite by hand for offline catalogs at Estrategia; Realm in the agency apps", es: "SQLite a mano para catálogos sin conexión en Estrategia; Realm en las apps de la agencia" } },
    { name: "MVP", level: "core", legacy: true, at: ["ob", "cb", "cd", "ag"] },
    { name: "Custom Views", level: "core", legacy: true, at: ["ob"] },
    { name: "Glide", level: "familiar", legacy: true, at: ["cd"] }
  ],

  // The CV's own copy, both languages; the rest of it is read from the entries above.
  // siteLink: the site's address on the contact line, on since launch (the site is live at alanhernandez.dev).
  cv: {
    siteLink: true,
    photo: ["es"], // the languages whose CV carries the photo
    status: { en: "Mexico City (UTC−6) · Remote or relocation · Available now", es: "Ciudad de México (UTC−6) · Remoto o reubicación · Disponible de inmediato" },
    overlap: { en: "Flexible by up to 3 hours to overlap with European afternoons; full overlap with US hours.", es: "Flexible hasta 3 horas para coincidir con las tardes de Europa; coincidencia total con el horario de EE. UU." },
    summary: {
      en: "Android developer with {androidYears}+ years of experience[[, {careerYears}+ of them]] on client apps in banking, telecom and consumer products, in Java and Kotlin. In 2026 I wrote a modern Android app by hand; now I build the next one with **AI agents inside a harness I designed**: rules and checks they can't skip. Looking for Senior Android or Android + AI roles.",
      es: "Desarrollador Android con {androidYears}+ años de experiencia[[, {careerYears}+ de ellos]] en apps para clientes de banca, telecomunicaciones y consumo, en Java y Kotlin. En 2026 escribí a mano una app Android moderna; ahora construyo la siguiente con **agentes de IA dentro de un harness que yo diseñé**: reglas y checks que no pueden saltarse. Busco puestos de Senior Android o Android + IA."
    },
    h: {
      skills: { en: "Skills", es: "Habilidades" }, projects: { en: "Own projects", es: "Proyectos propios" }, experience: { en: "Experience", es: "Experiencia" },
      how: { en: "How I work", es: "Cómo trabajo" }, education: { en: "Education", es: "Educación" }, languages: { en: "Languages", es: "Idiomas" }
    },
    levels: {
      core: { en: "Core", es: "Principales" }, coreNote: { en: "years of use", es: "años de uso" }, strong: { en: "Strong", es: "Sólidas" },
      ai: { en: "AI-assisted development", es: "Desarrollo asistido por IA" }, familiar: { en: "Familiar", es: "Conocidas" },
      legacy: { en: "Apps with XML Views", es: "Apps con vistas XML" }
    },
    // the third Own projects entry, after the builds: this site, as proof of the method (DECISIONS.md → This portfolio as
    // proof); no highlights or stack line, which would read as web skill
    thisSite: {
      name: { en: "This portfolio", es: "Este portafolio" },
      tag: { en: "Built with AI agents · Web", es: "Hecho con agentes de IA · Web" },
      repo: "https://github.com/voltek/portfolio-site",
      what: { en: "The site and the pipeline that prints this CV, all code written by AI agents inside a harness I designed and kept refining. I directed the work, proposing changes and choosing among theirs, and approved every text and merge; nothing merges without its CI checks.", es: "El sitio y el pipeline que imprime este CV, con todo el código escrito por agentes de IA dentro de un harness que yo diseñé y fui afinando. Yo dirigí el trabajo, propuse cambios, elegí entre los suyos y aprobé cada texto y cada merge; nada entra sin pasar sus checks de CI." }
    },
    kind: { project: { en: "Own build", es: "Proyecto propio" }, "in-progress": { en: "In progress", es: "En curso" }, completed: { en: "Completed", es: "Completado" } },
    // skill, stack and place names that change in Spanish; every other one is written alike (technical terms stay in
    // English, Alan). One of 4+ words written alike is listed with itself, so check-data counts it as done.
    terms: {
      "Retrofit · REST APIs": "Retrofit · REST APIs", "Testing (JUnit, MockK, Turbine)": "Testing (JUnit, MockK, Turbine)",
      "Agentic engineering · Claude Code": "Agentic engineering · Claude Code", "CI · GitHub Actions": "CI · GitHub Actions",
      "Firebase Analytics · Crashlytics": "Firebase Analytics · Crashlytics", "Google Maps · Places": "Google Maps · Places",
      "Harness engineering (CLAUDE.md, path-scoped rules, Agent Skills, hooks, permissions, CI gates)": "Harness engineering (CLAUDE.md, reglas por ruta, Agent Skills, hooks, permisos, checks de CI)",
      "AI code review loops": "Loops de revisión de código con IA",
      "Using subagents and MCP servers": "Uso de subagentes y servidores MCP",
      "Code review": "Revisión de código", "Architecture decisions · ADRs": "Decisiones de arquitectura · ADRs", "Compose & Views interop": "Interoperabilidad Compose y Views",
      "Bluetooth printing": "Impresión por Bluetooth", "Claude Code agents": "Agentes de Claude Code", "Unit testing": "Tests unitarios",
      "Agency apps": "Apps de la agencia"
    },
    how: [
      { en: "In Globant's evaluations, the client valued features delivered with few bugs, because I covered the scenarios before handing them over, and clear communication with the team and with them.", es: "En las evaluaciones de Globant, el cliente valoró que entregara funciones con pocos bugs, porque cubría los escenarios antes de entregarlas, y la comunicación clara con el equipo y con ellos." },
      { en: "Remote work across countries at Openbank: teams spread between Spain and Latin America, and in the last one I was the only member outside Spain. Close work with the product owner and analysts, adapting to last-minute changes.", es: "Trabajo remoto entre países en Openbank: equipos repartidos entre España y Latinoamérica, y en el último yo era el único fuera de España. Trabajo cercano con el product owner y los analistas, adaptándome a cambios de último minuto." },
      { en: "I review my own process and fix it before adding features: in GameStack I paused product work for a cycle to rewrite the product requirements, set up Spec-Driven Development and tighten the harness, applying my AI learning path.", es: "Reviso mi propio proceso y lo corrijo antes de sumar funciones: en GameStack pausé el producto un ciclo para reescribir los requisitos, dejar listo el Spec-Driven Development y ajustar el harness, aplicando mi ruta de aprendizaje de IA." },
    ]
  },

  // Page copy that is not about one entry.
  copy: {
    page: {
      title: {
        quick: { en: "Alan Hernández · Senior Android Developer", es: "Alan Hernández · Senior Android Developer" },
        cartoon: { en: "Alan Hernández · Senior Android Developer · Cartoon version", es: "Alan Hernández · Senior Android Developer · Versión caricatura" },
        cv: { en: "Alan Hernández · CV", es: "Alan Hernández · CV" }
      },
      description: { en: "Senior Android Developer in Mexico City: {androidYears}+ years in Android[[, {careerYears}+ of them]] on client apps in banking, telecom and consumer products, now building with AI agents inside a harness I designed.", es: "Senior Android Developer en Ciudad de México: {androidYears}+ años en Android[[, {careerYears}+ de ellos]] con apps para clientes de banca, telecom y productos de consumo; ahora construyo con agentes de IA dentro de un harness que yo diseñé." }
    },
    nav: {
      // "Proyecto actual", not a word-for-word "Ahora construyo"; it is also the heading of Quick's box (Alan)
      quick: [{ en: "Now building", es: "Proyecto actual" }, { en: "Skills", es: "Habilidades" }, { en: "Experience", es: "Experiencia" }, { en: "Contact", es: "Contacto" }],
      cartoon: [{ en: "Now showing", es: "En cartelera" }, { en: "Skills", es: "Habilidades" }, { en: "Experience", es: "Experiencia" }, { en: "Contact", es: "Contacto" }]
    },
    links: {
      toCartoon: { long: { en: "Watch the cartoon version", es: "Ver la versión caricatura" }, short: { en: "Cartoon", es: "Caricatura" } },
      toQuick: { long: { en: "Read the quick version", es: "Leer la versión rápida" }, short: { en: "Quick read", es: "Rápida" } },
      // the bar's link to the same page in the other language: what each page shows is the other language's code, and
      // its name in that language is what a screen reader says (the link carries lang, so it is read in that language)
      twin: { short: { en: "ES", es: "EN" }, name: { en: "Español", es: "English" } }
    },
    cta: { contact: { en: "Get in touch", es: "Contáctame" }, cv: { en: "Download CV", es: "Descargar CV" }, cvIn: { en: "English", es: "Español" }, cvKind: { en: "PDF", es: "PDF" }, copied: { en: "Copied", es: "Copiado" } },
    footer: {
      // CC BY 3.0 requires this credit wherever the Android robot appears, with the license's address (its §4a): the
      // license's name is the link, between the two texts
      cartoonCredit: {
        text: { en: "The Android robot is reproduced or modified from work created and shared by Google and used according to terms described in the", es: "El robot de Android se reproduce o modifica a partir de una obra creada y compartida por Google, y se usa según los términos de la" },
        license: { en: "Creative Commons 3.0 Attribution License", es: "licencia Creative Commons Atribución 3.0" },
        url: "https://creativecommons.org/licenses/by/3.0/"
      }
    },
    // This portfolio as proof (DECISIONS.md): who wrote it and who directed it, linked to the README that shows how.
    // One line on both landings (Alan): Quick, under Contact; Cartoon, its own card under the finale's end credits.
    // Never worded as web skill.
    proof: {
      url: "https://github.com/voltek/portfolio-site#-how-ai-was-used", // the README section that backs the line
      line: { en: "AI agents built this site and its CV inside a harness I designed, under my direction.", es: "Agentes de IA construyeron este sitio y su CV dentro de un harness que yo diseñé, bajo mi dirección." },
      quickLink: { en: "How it's built", es: "Cómo está hecho" },
      cartoonLabel: { en: "Behind the scenes", es: "Detrás de cámaras" },
      cartoonLink: { en: "How it was made", es: "Cómo se hizo" }
    },
    // 404.html, the one page GitHub Pages shows at any address that does not exist (EN or ES): both languages on it,
    // the visitor's first (tools/pages/notfound.js)
    notFound: {
      title: { en: "Page not found", es: "Página no encontrada" },
      heading: { en: "This page doesn't exist.", es: "Esta página no existe." },
      body: { en: "The address may be mistyped, or the page may have moved.", es: "Puede que la dirección esté mal escrita o que la página se haya movido." },
      home: { en: "Go to the home page", es: "Ir a la página principal" }
    },
    // home: Cartoon's name link reads "Alan Hernández, back to top", the visible name and then this
    aria: {
      primary: { en: "Primary", es: "Principal" }, menu: { en: "Menu", es: "Menú" }, toLight: { en: "Switch to light mode", es: "Cambiar a modo claro" }, toDark: { en: "Switch to dark mode", es: "Cambiar a modo oscuro" },
      home: { en: "back to top", es: "volver arriba" }, stack: { en: "Current stack", es: "Stack actual" }, copyEmail: { en: "Copy email address", es: "Copiar la dirección de correo" },
      episodes: { en: "All episodes, newest first", es: "Todos los episodios, del más nuevo al más antiguo" }, viewLarger: { en: "View larger: ", es: "Ver en grande: " }, close: { en: "Close", es: "Cerrar" },
      skip: { en: "Skip to content", es: "Saltar al contenido" }, yes: { en: "Yes", es: "Sí" }
    },
    education: { quick: { en: "Education and languages", es: "Educación e idiomas" }, cartoon: { en: "Education", es: "Educación" }, languages: { en: "Languages", es: "Idiomas" } },
    skills: {
      intro: { en: "Grouped by how well I know them, with AI and XML Views in rows of their own.", es: "Agrupadas según cuánto las domino, con la IA y las vistas XML en filas aparte." },
      levels: {
        core: [{ en: "Core", es: "Principales" }, { en: "My foundation, with years of use", es: "Mi base, con años de uso" }],
        strong: [{ en: "Strong", es: "Sólidas" }, { en: "Confident with it, in client apps or in my own builds", es: "Las manejo con confianza, en apps para clientes o en mis proyectos" }],
        ai: [{ en: "AI-assisted development", es: "Desarrollo asistido por IA" }, { en: "Strong, with Claude Code agents in GameStack", es: "Sólidas, con agentes de Claude Code en GameStack" }], // the row of every ai: true skill
        familiar: [{ en: "Familiar", es: "Conocidas" }, { en: "Working knowledge, from hands-on use", es: "Conocimiento práctico, de haberlas usado" }],
        legacy: [{ en: "Apps with XML Views", es: "Apps con vistas XML" }, { en: "Patterns and libraries of the apps built before Compose", es: "Patrones y librerías de las apps anteriores a Compose" }]
      },
      toggle: { en: "See where I used each one", es: "Ver dónde usé cada una" },
      hide: { en: "Hide detail", es: "Ocultar detalle" }, // the same button while the detail is open, held under the bar
      legend: { own: { en: "Own builds", es: "Proyectos propios" }, client: { en: "Client work", es: "Trabajo para clientes" }, part: { en: "Some of the time", es: "Parte del tiempo" } }
    },
    experience: {
      heading: { quick: { en: "Experience", es: "Experiencia" }, cartoon: [{ en: "Experience · newest first", es: "Experiencia · lo más nuevo primero" }, { en: "Episode guide", es: "Guía de episodios" }] },
      intro: {
        quick: { en: "Newest first: my own builds, where Compose, MVI/MVVM and AI agents come in, then {careerYears}+ years of client apps, from Java to Kotlin.", es: "Lo más nuevo primero: mis proyectos, donde entran Compose, MVI/MVVM y los agentes de IA, y luego {careerYears}+ años de apps para clientes, de Java a Kotlin." },
        cartoon: { en: "Season 2 is my own builds, where Compose, MVI/MVVM and AI agents come in. Season 1 is {careerYears}+ years of client apps, from Java to Kotlin.", es: "La temporada 2 son mis proyectos, donde entran Compose, MVI/MVVM y los agentes de IA. La temporada 1 son {careerYears}+ años de apps para clientes, de Java a Kotlin." }
      },
      groups: { own: { en: "Own builds", es: "Proyectos propios" }, client: { en: "Client work", es: "Trabajo para clientes" }, ownCartoon: { en: "Season 2 · Own builds", es: "Temporada 2 · Proyectos propios" }, clientCartoon: { en: "Season 1 · Client work", es: "Temporada 1 · Trabajo para clientes" } },
      cartoonUi: { newer: { en: "Newer", es: "Más nuevos" }, playAll: { en: "Play all", es: "Reproducir todo" }, pause: { en: "Pause", es: "Pausa" }, older: { en: "Older", es: "Más antiguos" }, next: { en: "Next episodes", es: "Próximos episodios" }, wholePath: { en: "The whole path", es: "La ruta completa" }, here: { en: "I'm here", es: "Estoy aquí" }, goal: { en: "Goal", es: "Meta" }, inProduction: { en: "in production", es: "en producción" },
        // the episode card: "Episode 6 · Season 2", "ALAN in" (the first name, then starIn), its credits (atPlace: "7 yrs at IRONBIT");
        // nowKick sits over "Now showing"
        episode: { en: "Episode", es: "Episodio" }, season: { en: "Season", es: "Temporada" }, starIn: { en: "in", es: "en" }, about: { en: "about", es: "aprox." }, atPlace: { en: "at", es: "en" }, highlights: { en: "Episode highlights", es: "Lo mejor del episodio" },
        credits: { studio: { en: "Studio", es: "Estudio" }, dates: { en: "Dates", es: "Fechas" }, total: { en: "Total", es: "Total" }, featuring: { en: "Featuring", es: "Con" } },
        nowKick: { en: "What I'm building now", es: "Lo que construyo ahora" } },
      kind: { project: { en: "Own build", es: "Proyecto propio" }, "in-progress": { en: "In progress", es: "En curso" }, completed: { en: "Completed", es: "Completado" } },
      // {places} in an employer's note: how many places it has, in words
      count: { 2: { en: "two", es: "dos" }, 3: { en: "three", es: "tres" }, 4: { en: "four", es: "cuatro" }, 5: { en: "five", es: "cinco" } },
      since: { en: "since", es: "desde" }, // Quick, Now building: "Own build · since Jul 2026"
      // the same box's kind: "Propio", as "Proyecto" is already its heading, "Proyecto actual" (Alan)
      nowKind: { en: "Own build", es: "Propio" },
      links: { caseStudy: { en: "Case study", es: "Caso de estudio" }, repo: { en: "GitHub repo", es: "Repo en GitHub" } },
      shotsNote: { en: "Real screens from the app. Select one to see it full size.", es: "Capturas reales de la app. Elige una para verla en grande." } // Cartoon
    },
    path: {
      // Quick, a card with a learning path: {done} and {now} count its blocks, {total} all of them, the goal too;
      // lineNone when no block is in progress
      line: { en: "AI learning path: {done} of {total} blocks done, {now} in progress.", es: "Ruta de aprendizaje de IA: {done} de {total} bloques terminados, {now} en curso." },
      lineNone: { en: "AI learning path: {done} of {total} blocks done.", es: "Ruta de aprendizaje de IA: {done} de {total} bloques terminados." },
      block: { en: "Block {n}", es: "Bloque {n}" }, // the case's tag for each block
      status: { done: { en: "Completed", es: "Completado" }, now: { en: "In progress", es: "En curso" }, designed: { en: "Designed", es: "Diseñado" }, next: { en: "Coming up", es: "Próximo" }, goal: { en: "Goal", es: "Meta" } },
      updated: { en: "Updated {updated}", es: "Actualizada: {updated}" }
    },
    // the case-study pages: the bar, the section titles and the labels every case shares.
    // A section a case leaves out takes its label out of the bar too.
    case: {
      nav: { overview: { en: "Overview", es: "Resumen" }, why: { en: "Why", es: "Por qué" }, architecture: { en: "Architecture", es: "Arquitectura" }, decisions: { en: "Decisions", es: "Decisiones" }, tests: { en: "Tests", es: "Tests" }, ai: { en: "AI", es: "IA" }, missing: { en: "What’s missing", es: "Qué falta" }, path: { en: "Learning path", es: "Ruta de aprendizaje" }, next: { en: "What’s next", es: "Qué sigue" } },
      h: { why: { en: "Why it exists", es: "Por qué existe" }, architecture: { en: "Architecture", es: "Arquitectura" }, decisions: { en: "Key decisions", es: "Decisiones clave" }, tests: { en: "Tests", es: "Tests" }, ai: { en: "How AI was used", es: "Cómo se usó la IA" }, missing: { en: "What went wrong, what is missing", es: "Qué salió mal y qué falta" }, path: { en: "The learning path", es: "La ruta de aprendizaje" }, next: { en: "What comes next", es: "Lo que viene" } },
      // How AI was used: the stages by actor, then the harness piece by piece (ai.harness in the case file)
      aiStages: { en: "How a change moves", es: "Cómo avanza un cambio" }, harness: { h: { en: "The harness, piece by piece", es: "El harness, pieza por pieza" },
        kinds: { blocks: { name: { en: "Blocks", es: "Bloquea" }, def: { en: "A hook, a deny rule or a required check stops it.", es: "Lo detiene un hook, una regla deny o un check obligatorio." } }, waits: { name: { en: "Waits for me", es: "Me espera" }, def: { en: "It needs my yes: a permission rule holds pull requests, instructions hold the rest.", es: "Necesita mi visto bueno: una regla de permisos detiene los pull requests; las instrucciones, lo demás." } }, guides: { name: { en: "Guides", es: "Guía" }, def: { en: "The agents read it, and can miss it.", es: "Los agentes lo leen, y pueden pasarlo por alto." } } } },
      decisionCols: [{ en: "Decision", es: "Decisión" }, { en: "Instead of", es: "En lugar de" }, { en: "Why", es: "Por qué" }, { en: "Cost", es: "Costo" }, { en: "Code", es: "Código" }],
      back: { en: "All work", es: "Todo el trabajo" }, glance: { en: "At a glance", es: "De un vistazo" }, stack: { en: "Stack", es: "Stack" }, harnessTag: { en: "Harness", es: "Harness" }, demo: { en: "Demo", es: "Demo" }, walk: { en: "Read the code", es: "Leer el código" }, next: { en: "Next case", es: "Siguiente caso" },
      pin: { en: "Each name opens its file.", es: "Cada nombre abre su archivo." },
      commit: { en: "Code links point to commit {commit} ({date}).", es: "Los enlaces al código apuntan al commit {commit} ({date})." },
      readme: { en: "README", es: "README" },
      title: { en: "{name} case study", es: "Caso de estudio: {name}" },
      aria: { play: { en: "Play the demo", es: "Reproducir la demo" }, screens: { en: "Screens", es: "Pantallas" }, prevScreens: { en: "Previous screens", es: "Pantallas anteriores" }, nextScreens: { en: "Next screens", es: "Pantallas siguientes" }, viewLarger: { en: "View larger: ", es: "Ver en grande: " },
        prevScreen: { en: "Previous screen", es: "Pantalla anterior" }, nextScreen: { en: "Next screen", es: "Pantalla siguiente" }, screen: { en: "Screen", es: "Pantalla" }, hash: { en: "Link to this section: ", es: "Enlace a esta sección: " }, decisions: { en: "Key decisions", es: "Decisiones clave" },
        pager: { en: "Case studies", es: "Casos de estudio" } }
    }
  }
});
