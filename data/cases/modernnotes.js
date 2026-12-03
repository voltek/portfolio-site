// The ModernNotes case study (modernnotes.html): what only the case page says. Its header (name, status, dates,
// highlights, screens, repo) comes from the project's entry in data/portfolio.js (id "mn"); the bar, the section
// titles and the labels from copy.case there.
//
// Conventions
// · `…` in a text becomes code. Texts are escaped: no HTML here.
// · A file is "path" under roots.main, "path:15–22" adds its lines, "test:path" takes another root. Every code link
//   goes to the pinned commit; the page says the commit once, at the end.
// · A section is drawn only if it is here (why, architecture, decisions, tests, ai, missing, next): each case keeps the ones
//   that say something the page has not said yet (DECISIONS.md → Case page rules).
module.exports = {
  id: "mn",
  pin: { commit: "4eba15e", date: "2026-11-24" },
  roots: {
    repo: "",
    main: "app/src/main/java/com/example/modernnotes/",
    test: "app/src/test/java/com/example/modernnotes/",
    androidTest: "app/src/androidTest/java/com/example/modernnotes/"
  },
  readme: "repo:README.md",
  lede: { en: "A small offline-first notes app for Android, written entirely by hand to show I can design and build a modern app end to end without AI writing the code.", es: "Una pequeña app de notas offline-first para Android, escrita completamente a mano para demostrar que puedo diseñar y construir una app moderna de principio a fin sin que la IA escriba el código." },
  role: { en: "Sole developer: design, code and tests.", es: "Único desarrollador: diseño, código y tests." },
  // the link preview (tools/og.js → assets/projects/<page>/og.jpg): a line that holds whatever the status, its **…**
  // highlighted, the stack's line and the screen that stands on the rule.
  share: {
    line: { en: "A notes app **written entirely by hand**.", es: "App de notas **escrita completamente a mano**." },
    stack: ["Kotlin", "Compose", "Room", "MVVM", "Clean Architecture"],
    shot: "assets/projects/modernnotes/filters.png"
  },
  // Skills of data/portfolio.js with "mn" in `at`, same names (of a compound name, the part that applies), plus the
  // libraries in `libs`, checked in the build at the pin. Order: language and UI, async, DI, data, network,
  // architecture, tests. check-data holds each tag to that.
  stack: ["Kotlin", "Jetpack Compose", "Material 3", "Coroutines", "Flow", "Hilt", "Room", "DataStore", "Retrofit", "Clean Architecture", "MVVM", "JUnit", "MockK", "Turbine", "MockWebServer"],
  libs: ["JUnit", "MockK", "Turbine", "MockWebServer"],
  // DATA.md → New demo video; it goes in the middle of the screens
  video: {
    src: "assets/projects/modernnotes/demo.mp4",
    poster: "assets/projects/modernnotes/demo-poster.webp",
    alt: {
      en: "A note is added, the list is sorted by title, and the new note opens to edit.",
      es: "Se añade una nota, la lista se ordena por título y la nueva nota se abre para editarla."
    }
  },
  shotsFoot: { en: "Real screens from the emulator.", es: "Pantallas reales del emulador." },

  architecture: {
    intro: { en: "Clean Architecture in a single module, split into `data`, `domain` and `presentation` packages, with MVVM in the UI layer.", es: "Clean Architecture en un solo módulo, dividida en los paquetes `data`, `domain` y `presentation`, con MVVM en la capa de UI." },
    // the data's way to the screen: one trunk in one direction, layers as columns, side inputs below, one way back
    flow: {
      layers: [
        { id: "data", name: { en: "Data", es: "Datos" }, pkg: "data/" },
        { id: "domain", name: { en: "Domain", es: "Dominio" }, pkg: "domain/" },
        { id: "presentation", name: { en: "Presentation", es: "Presentación" }, pkg: "presentation/" }
      ],
      pieces: [
        { id: "api", name: { en: "Remote API", es: "API remota" }, sub: { en: "Retrofit · a fake today", es: "Retrofit · hoy un fake" }, layer: "data", file: "data/notes/remote/repositories/RemoteNotesRepositoryImpl.kt" },
        { id: "room", name: { en: "Room", es: "Room" }, sub: { en: "repository · DAO", es: "repositorio · DAO" }, layer: "data", file: "data/notes/local/repositories/NotesRepositoryImpl.kt" },
        { id: "ds", name: "DataStore", sub: { en: "sort order", es: "orden de la lista" }, layer: "data", file: "data/notes/local/user_preferences/UserPreferencesRepositoryImpl.kt" },
        { id: "get", name: "GetNotesUseCase", layer: "domain", file: "domain/notes/usecases/GetNotesUseCase.kt" },
        { id: "vm", name: "NotesListViewModel", sub: { en: "one StateFlow", es: "un solo StateFlow" }, layer: "presentation", file: "presentation/list/NotesListViewModel.kt" },
        { id: "ui", name: "NotesListScreen", sub: { en: "Compose UI", es: "UI en Compose" }, layer: "presentation", file: "presentation/list/NotesListScreen.kt" }
      ],
      trunk: ["api", "room", "get", "vm", "ui"],
      edges: [{ en: "SyncNotesUseCase writes", es: "SyncNotesUseCase escribe" }, { en: "Flow", es: "Flow" }, { en: "Flow of notes", es: "Flow de notas" }, "UiState"],
      mark: { room: { en: "Single source of truth", es: "Única fuente de verdad" } },
      side: [{ into: "get", piece: "ds", say: "flatMapLatest" }],
      back: { from: "ui", to: "vm", say: { en: "events", es: "eventos" }, down: { en: "events go back up", es: "los eventos suben" } }
    },
    // "Read the code": the approved walk, as links with their lines
    walk: [
      { title: { en: "The list screen", es: "La pantalla de lista" }, text: { en: "observes one `UiState` and sends events up.", es: "observa un solo `UiState` y manda eventos hacia arriba." }, files: ["presentation/list/NotesListScreen.kt"] },
      { title: { en: "The ViewModel", es: "El ViewModel" }, text: { en: "combines the notes flow with a loading flag into one `StateFlow`; the loading state shows only while the list is empty.", es: "combina el flow de notas con una bandera de carga en un solo `StateFlow`; el estado de carga solo se muestra mientras la lista está vacía." }, files: ["presentation/list/NotesListViewModel.kt:30–57"] },
      { title: "GetNotesUseCase", text: { en: "re-runs the Room query whenever the saved sort order changes.", es: "vuelve a ejecutar la consulta de Room cada vez que cambia el orden guardado." }, files: ["domain/notes/usecases/GetNotesUseCase.kt:16"] },
      { title: { en: "The local repository and DAO", es: "El repositorio local y el DAO" }, text: { en: "answer with a Room `Flow`; Room re-emits when data changes.", es: "responden con un `Flow` de Room; Room vuelve a emitir cuando cambian los datos." }, files: ["data/notes/local/repositories/NotesRepositoryImpl.kt", "data/notes/local/daos/NoteDao.kt"] },
      { title: "SyncNotesUseCase", text: { en: "fetches remote notes and writes them into Room; the UI sees them through step 4.", es: "trae las notas remotas y las escribe en Room; la UI las ve a través del paso 4." }, files: ["domain/notes/usecases/SyncNotesUseCase.kt"] },
      { title: { en: "Hilt binds the repository", es: "Hilt vincula el repositorio" }, text: { en: "the app uses for the remote side (today a fake; see “What went wrong, what is missing”).", es: "que la app usa para el lado remoto (hoy un fake; ver «Qué salió mal y qué falta»)." }, files: ["di/RepositoryModule.kt:33"] }
    ]
  },

  decisions: [
    { what: { en: "The sort order drives the query", es: "El orden define la consulta" }, instead: { en: "Load the notes and sort them in the ViewModel", es: "Cargar las notas y ordenarlas en el ViewModel" }, why: { en: "The order is saved with DataStore and changes the Room query, so the ViewModel never sorts a list itself and Room stays the one source.", es: "El orden se guarda con DataStore y cambia la consulta de Room, así que el ViewModel nunca ordena una lista y Room sigue siendo la única fuente." }, cost: { en: "Each sort order needs its own query in the DAO (three of them).", es: "Cada orden necesita su propia consulta en el DAO (son tres)." }, files: ["domain/notes/usecases/GetNotesUseCase.kt", "data/notes/local/daos/NoteDao.kt:15–22"] },
    { what: { en: "Time is injected", es: "El tiempo se inyecta" }, instead: { en: "Call `System.currentTimeMillis()` inside the use case", es: "Llamar a `System.currentTimeMillis()` dentro del caso de uso" }, why: { en: "Tests use a `FakeTimeProvider` and stay deterministic.", es: "Los tests usan un `FakeTimeProvider` y son deterministas." }, cost: { en: "One interface, one implementation and one Hilt binding for a single call.", es: "Una interfaz, una implementación y un binding de Hilt para una sola llamada." }, files: ["domain/notes/usecases/SaveNoteUseCase.kt", "di/UtilModule.kt"] },
    { what: { en: "Validation lives in the domain", es: "La validación vive en el dominio" }, instead: { en: "Validate in the ViewModel", es: "Validar en el ViewModel" }, why: { en: "`SaveNoteUseCase` throws a typed `InvalidNoteException`; the ViewModel maps each case to a string resource, so no user-facing text lives outside the UI layer.", es: "`SaveNoteUseCase` lanza una `InvalidNoteException` tipada; el ViewModel convierte cada caso en un string resource, así que ningún texto para el usuario vive fuera de la capa de UI." }, cost: { en: "The domain has to define its own error types.", es: "El dominio tiene que definir sus propios tipos de error." }, files: ["domain/notes/models/InvalidNoteException.kt"] },
    { what: { en: "DTOs and entities never leave the data layer", es: "Los DTO y las entidades nunca salen de la capa de datos" }, instead: { en: "Convert remote models straight into local ones", es: "Convertir los modelos remotos directamente en locales" }, why: { en: "A change in the API or in the database stays inside its own layer.", es: "Un cambio en la API o en la base de datos se queda dentro de su propia capa." }, cost: { en: "Two mapper classes and their tests (`NoteEntityMapper`, `NoteDtoMapper`).", es: "Dos clases mapper y sus tests (`NoteEntityMapper`, `NoteDtoMapper`)." }, files: ["data/notes/local/mappers/NoteEntityMapper.kt", "data/notes/remote/mappers/NoteDtoMapper.kt"] }
  ],

  tests: {
    intro: { en: "13 unit test classes: all seven use cases, both ViewModels, the local and remote repositories and both mappers, with shared test factories, a main-dispatcher rule and a fake clock.", es: "13 clases de tests unitarios: los siete casos de uso, ambos ViewModels, los repositorios local y remoto y ambos mappers, con factories de prueba compartidas, una regla para el main dispatcher y un reloj falso." },
    items: [
      { text: { en: "The remote repository is tested against a real HTTP layer with MockWebServer, including an HTTP 500 case.", es: "El repositorio remoto se prueba contra una capa HTTP real con MockWebServer, incluido un caso HTTP 500." }, files: ["test:data/notes/remote/repositories/RemoteNotesRepositoryImplTest.kt"] },
      { text: { en: "One instrumented test runs the DAO against an in-memory database and checks each sort order and the create, read, update and delete queries.", es: "Un test instrumentado corre el DAO contra una base de datos en memoria y revisa cada orden y las consultas de crear, leer, actualizar y borrar." }, files: ["androidTest:NoteDaoTest.kt"] }
    ]
  },

  ai: {
    actors: [{ id: "me", name: { en: "Me", es: "Yo" } }, { id: "ai", name: { en: "An AI model", es: "Un modelo de IA" } }],
    stages: [
      { name: { en: "Design", es: "Diseño" }, me: { en: "design the app", es: "diseño la app" } },
      { name: { en: "Code", es: "Código" }, me: { en: "write every line and the tests", es: "escribo cada línea y los tests" } },
      { name: { en: "Review", es: "Revisión" }, ai: { en: "audit each finished phase, with no code", es: "audita cada fase terminada, sin código" } },
      { name: { en: "Fix", es: "Corrección" }, me: { en: "apply the corrections by hand", es: "aplico las correcciones a mano" } }
    ],
    intro: { en: "AI was used only as an auditor: after each phase I had the finished code reviewed by an AI model, which returned corrections and explanations, never code.", es: "La IA se usó solo como auditora: después de cada fase, un modelo de IA revisaba el código terminado y me devolvía correcciones y explicaciones, nunca código." },
    body: [{ en: "No code-completion assistants were used at any point. This is my declaration, not something git can prove; what the repo does show is the result: the code, the tests and the fixes below.", es: "No usé asistentes de autocompletado de código en ningún momento. Esto es mi declaración, no algo que git pueda probar; lo que el repo sí muestra es el resultado: el código, los tests y las correcciones de abajo." }],
    // one plain line to the other case (no box): its link and name come from that project's entry
    contrast: { text: { en: "GameStack is the opposite experiment: AI agents write the code inside a harness I designed.", es: "GameStack es el experimento opuesto: agentes de IA escriben el código dentro de un harness que yo diseñé." }, to: "gs" }
  },

  missing: {
    items: [
      { title: { en: "There is no real backend.", es: "No hay un backend real." }, text: { en: "The remote layer is implemented and tested against MockWebServer, but the app binds a fake that returns two demo notes after a simulated delay, so the loading state can be seen on a device. Swapping in a real API is a one-line change in `RepositoryModule`.", es: "La capa remota está implementada y probada contra MockWebServer, pero la app vincula un fake que devuelve dos notas de demo tras un retraso simulado, para que el estado de carga se vea en un dispositivo. Cambiar a una API real es un cambio de una línea en `RepositoryModule`." }, files: ["di/RepositoryModule.kt"] },
      { title: { en: "Deleting a note is not in the UI.", es: "Borrar una nota no está en la UI." }, text: { en: "`DeleteNoteUseCase` and `NoteDao.deleteNote` exist and are tested, but no screen calls them.", es: "`DeleteNoteUseCase` y `NoteDao.deleteNote` existen y están probados, pero ninguna pantalla los llama." } },
      { title: { en: "Found in a later AI audit and fixed.", es: "Encontrado en una auditoría de IA posterior y corregido." }, text: { en: "On Oct 16, 2026:", es: "El 16 de octubre de 2026:" }, list: [
        { en: "Added a missing `@Body` to `addNote` and `updateNote` in the remote API (`8bb8570`).", es: "Agregué el `@Body` que faltaba en `addNote` y `updateNote` de la API remota (`8bb8570`)." },
        { en: "Made the remote repositories rethrow `CancellationException` (`8b5eb6d`; its message only mentions a test rename).", es: "Hice que los repositorios remotos relancen `CancellationException` (`8b5eb6d`; su mensaje solo menciona el cambio de nombre de un test)." },
        { en: "Made loading show only while the list is empty (`01fda92`).", es: "Hice que la carga se muestre solo mientras la lista está vacía (`01fda92`)." }
      ] },
      { title: { en: "What I do differently in GameStack.", es: "Lo que hago distinto en GameStack." }, text: { en: "Checks on every pull request (ModernNotes has no CI), decisions written down as ADRs when they are made, and commit rules that a check enforces (in ModernNotes, one commit message hid a fix).", es: "Checks en cada pull request (ModernNotes no tiene CI), decisiones escritas como ADRs cuando se toman y reglas de commit que un check hace cumplir (en ModernNotes, un mensaje de commit ocultó una corrección)." } }
    ],
    outro: { en: "This project is finished and I don't plan to extend it.", es: "Este proyecto está terminado y no planeo extenderlo." } // closes the section, after the items
  },

  footNote: { en: "The repo README says it was drafted with AI from the code and reviewed by me.", es: "El README del repo dice que se redactó con IA a partir del código y que yo lo revisé." }
};
