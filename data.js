// Funció generadora de plànols vectorials SVG lleugers per a les mostres inicials
function makeBlueprintSvg(title, subtitle, type = 'uboat') {
  const shapes = {
    uboat: `<path d="M60 155 L130 140 L205 136 L220 96 L262 96 L270 82 L284 82 L286 96 L296 96 L305 136 L415 140 L465 148 L465 160 L415 168 L115 168 L60 160 Z" fill="none" stroke="#c9a86a" stroke-width="2.5"/><line x1="40" y1="175" x2="480" y2="175" stroke="#c9a86a" stroke-opacity="0.35" stroke-dasharray="6 4"/>`,
    torpedo: `<rect x="85" y="132" width="330" height="32" rx="16" fill="none" stroke="#c9a86a" stroke-width="2.5"/><polygon points="415,132 445,148 415,164" fill="none" stroke="#c9a86a" stroke-width="2"/><line x1="70" y1="124" x2="85" y2="136" stroke="#c9a86a" stroke-width="2"/><line x1="70" y1="172" x2="85" y2="160" stroke="#c9a86a" stroke-width="2"/>`,
    enigma: `<rect x="150" y="75" width="220" height="145" rx="10" fill="none" stroke="#c9a86a" stroke-width="2.5"/><circle cx="195" cy="115" r="14" fill="none" stroke="#c9a86a" stroke-width="2"/><circle cx="235" cy="115" r="14" fill="none" stroke="#c9a86a" stroke-width="2"/><circle cx="275" cy="115" r="14" fill="none" stroke="#c9a86a" stroke-width="2"/><circle cx="315" cy="115" r="14" fill="none" stroke="#c9a86a" stroke-width="2"/><rect x="175" y="150" width="170" height="48" rx="4" fill="none" stroke="#c9a86a" stroke-opacity="0.6"/>`,
    commander: `<circle cx="260" cy="118" r="36" fill="none" stroke="#c9a86a" stroke-width="2.5"/><path d="M195 205 C195 168, 325 168, 325 205" fill="none" stroke="#c9a86a" stroke-width="2.5"/><path d="M218 92 L302 92 L292 74 L228 74 Z" fill="none" stroke="#c9a86a" stroke-width="2"/>`,
    bunker: `<rect x="90" y="95" width="340" height="95" fill="none" stroke="#c9a86a" stroke-width="2.5"/><rect x="125" y="130" width="75" height="60" fill="none" stroke="#c9a86a" stroke-width="2"/><rect x="222" y="130" width="75" height="60" fill="none" stroke="#c9a86a" stroke-width="2"/><rect x="320" y="130" width="75" height="60" fill="none" stroke="#c9a86a" stroke-width="2"/>`
  };
  const svg = `<svg xmlns="http://w3.org" viewBox="0 0 520 260">
    <rect width="520" height="260" fill="#081326"/>
    <g stroke="#c9a86a" stroke-opacity="0.12" stroke-width="1">
      <line x1="0" y1="40" x2="520" y2="40"/><line x1="0" y1="80" x2="520" y2="80"/>
      <line x1="0" y1="120" x2="520" y2="120"/><line x1="0" y1="160" x2="520" y2="160"/>
      <line x1="0" y1="200" x2="520" y2="200"/><line x1="100" y1="0" x2="100" y2="260"/>
      <line x1="200" y1="0" x2="200" y2="260"/><line x1="300" y1="0" x2="300" y2="260"/>
      <line x1="400" y1="0" x2="400" y2="260"/>
    </g>
    ${shapes[type] || shapes.uboat}
    <text x="24" y="30" fill="#c9a86a" font-family="monospace" font-size="13" font-weight="bold" letter-spacing="2">${title}</text>
    <text x="24" y="238" fill="#8fa3bf" font-family="monospace" font-size="11" letter-spacing="1.5">${subtitle}</text>
  </svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

window.DEFAULT_ARCHIVE_DATA = {
  appTitle: "U-BOAT ARCHIV",
  appSubtitle: "KRIEGSMARINE • ARXIU NAVAL • CATALÀ",

  // DADES PORTADA INICI
  inici: {
    title: "U-BOAT ARCHIV ATLANTIK",
    kpis: [
      { value: "765", label: "U-Boots WWII" },
      { value: "75%", label: "Tripulacions perdudes" },
      { value: "14.5M", label: "BRT enfonsats" }
    ],
    badge: "DEFINICIÓ • U-BOOT • ARXIU ATLANTIK",
    description: "Un U-boot —U-Boot (alemany)— és un submarí alemany de la Primera Guerra Mundial, Segona Guerra Mundial o posterior. El terme deriva del sistema de la Marina de Guerra alemanya de numerar els seus submarins amb una U- seguida d'un número, on la U vol dir Unterseeboot (literalment, 'vaixell submarí').\n\nEls objectius principals de les campanyes dels U-boot en les dues guerres mundials van ser els combois de mercants que portaven subministraments des dels Estats Units d'Amèrica i el Canadà a Europa.",
    mainPhoto: {
      src: makeBlueprintSvg("U-BOOT TYP VIIC • U-96", "LORIENT 1943 • ARXIU ATLANTIK", "uboat"),
      height: 280,
      fit: "cover",
      pos: "center center"
    }
  },

  // 5 SUBSECCIONS D'HISTÒRIA (TOTES EDITABLES)
  historiaTabs: [
    {
      id: "origens",
      tabName: "ORÍGENS 1850-1914",
      eraTag: "1850-1914 • ELS PIONERS",
      body: "Brandtaucher 1851: Wilhelm Bauer construeix a Kiel el primer submarí alemany amb casc de ferro de 28 tones. S'enfonsa a 16m al port de Kiel durant proves, la tripulació sobreviu escapant per escotilla.\n\nU-1 1906: Primer U-Boot operatiu alemany, llançat a Germaniawerft Kiel el 4 d'agost de 1906. 42,39m d'eslora, doble casc, 1 tub torpede proa i popa.",
      photo: {
        src: makeBlueprintSvg("SM U-1 (1906)", "KAISERLICHE MARINE • KIEL", "uboat"),
        height: 240,
        fit: "cover",
        pos: "center center"
      },
      facts: [
        "Brandtaucher 1851",
        "U-1 1906 42m",
        "28 operatius 1914",
        "Germaniawerft Kiel"
      ]
    },
    {
      id: "wwi",
      tabName: "WWI",
      eraTag: "1914-1918 • LA PRIMERA BATALLA DE L'ATLÀNTIC",
      body: "U-9 i els 3 creuers: 22 setembre 1914, Otto Weddigen amb l'U-9 enfonsa en 75 minuts HMS Aboukir, Hogue i Cressy. Un sol U-Boot petit de 500t canvia la guerra naval.\n\nBalanç WWI: 373 U-Boots construïts, 178 perduts (47%). Enfonsen 5.708 mercants = 11 milions BRT.",
      photo: {
        src: makeBlueprintSvg("SM U-9 • WEDDIGEN", "1914 • MAR DEL NORD", "uboat"),
        height: 240,
        fit: "cover",
        pos: "center center"
      },
      facts: [
        "373 construïts WWI",
        "178 perduts WWI",
        "11M BRT enfonsats",
        "Lusitania U-20 1915"
      ]
    },
    {
      id: "entreguerres",
      tabName: "ENTREGUERRES",
      eraTag: "1919-1939 • VERSALLES I EL SECRET HOLANDÈS",
      body: "Versalles Article 191: Alemanya prohibida construir submarins. Enginyers de Germaniawerft creen l'oficina tapadora IvS a La Haia, Holanda, dissenyant prototips per a Finlàndia (Vesikko) i Espanya (E-1).\n\nRudeltaktik: Karl Dönitz desenvolupa la tàctica de llopades coordinades per ràdio HF.",
      photo: {
        src: makeBlueprintSvg("PROTOTIP E-1 / IVS", "LA HAIA • DISSENY SECRET", "uboat"),
        height: 240,
        fit: "cover",
        pos: "center center"
      },
      facts: [
        "Oficina IvS Holanda",
        "E-1 = Tipus VII",
        "57 operatius 1939",
        "Tàctica Rudeltaktik"
      ]
    },
    {
      id: "wwii",
      tabName: "WWII",
      eraTag: "1939-1945 • LA BATALLA DE L'ATLÀNTIC",
      body: "De les Victòries Inicials (Happy Time) fins al Maig Negre de 1943 (Black May), on el radar centimètric, el trencament d'Enigma M4 i la cobertura aèria aliada capgiren la batalla.\n\nMés de 28.000 mariners dels 40.000 de l'arma submarina alemanya van perdre la vida al mar.",
      photo: {
        src: makeBlueprintSvg("U-BOOT TYP VIIC", "BATALLA DE L'ATLÀNTIC 1939-1945", "uboat"),
        height: 240,
        fit: "cover",
        pos: "center center"
      },
      facts: [
        "1.162 comissionats",
        "765 perduts en acció",
        "Black May 1943",
        "208 auto-enfonsats 1945"
      ]
    },
    {
      id: "postguerra",
      tabName: "POSTGUERRA",
      eraTag: "1945-ACTUALITAT • OPERACIÓ DEADLIGHT I LLEGAT",
      body: "Operació Deadlight: Entre novembre 1945 i febrer 1946, la Royal Navy enfonsa 116 U-Boots rendits al nord-oest d'Irlanda.\n\nEls avanços dels Tipus XXI (Elektroboote) van definir el disseny de tots els submarins convencionals i nuclears de la Guerra Freda.",
      photo: {
        src: makeBlueprintSvg("TYP XXI ELEKTROBOOT", "REVOLUCIÓ HIDRODINÀMICA 1945", "uboat"),
        height: 240,
        fit: "cover",
        pos: "center center"
      },
      facts: [
        "Operació Deadlight",
        "116 enfonsats Irlanda",
        "Tipus XXI modern",
        "4 museus conservats"
      ]
    }
  ],

  // SECCIONS DE FITXES (1 EXEMPLE DE MOSTRA PER SECCIÓ)
  sections: [
    {
      id: "tipus",
      name: "TIPUS",
      icon: "◈",
      title: "TIPUS DE SUBMARINS",
      subtitle: "CLASSES I EVOLUCIÓ TÈCNICA • 1 EXEMPLE DE MOSTRA",
      type: "cards",
      items: [
        {
          id: "tipus-1",
          badge: "TIPUS VIIC",
          pill: "700+ UNITATS • CAVALL DE BATALLA",
          rightStat: "67.1m • 769t",
          title: "Typ VIIC (1940–1944)",
          specs: "4 tubs proa + 1 popa • 14 torpedes • 17.7 nusos superfície • 230m prof. màx",
          desc: "El model més produït i icònic de la Kriegsmarine (com el cèlebre U-96). Dissenyat per a patrulles oceàniques a l'Atlàntic Nord amb gran maniobrabilitat i immersió ràpida en 30 segons.",
          photo: {
            src: makeBlueprintSvg("TYP VIIC • CAVALL DE BATALLA", "67.1M ESLORA • 44 TRIPULANTS", "uboat"),
            height: 220,
            fit: "cover",
            pos: "center center"
          }
        }
      ]
    },
    {
      id: "tecnologia",
      name: "TECNOLOGIA",
      icon: "▲",
      title: "TECNOLOGIA SUBMARINA",
      subtitle: "SENSORS, PROPULSIÓ I ENGINYERIA",
      type: "cards",
      items: [
        {
          id: "tec-1",
          badge: "HIDRÒFON GHG",
          pill: "GRUPPENHORCHGERÄT • DETECCIÓ PASSIVA",
          rightStat: "24–48 càpsules",
          title: "GHG Balkon-Gerät",
          specs: "Detecció acústica passiva • Abast fins a 100 km sobre combois • Precisió ±1°",
          desc: "Matriu d'hidròfons instal·lada a la proa i quilla que permetia escoltar les hèlixs dels combois aliats a desenes de quilòmetres de distància sense emetre cap senyal detectable.",
          photo: {
            src: makeBlueprintSvg("GHG BALKON-GERÄT", "MATRIU ACÚSTICA PASSIVA", "uboat"),
            height: 220,
            fit: "cover",
            pos: "center center"
          }
        }
      ]
    },
    {
      id: "armes",
      name: "ARMES",
      icon: "⚔",
      title: "ARMES • ARTILLERIA I ANTIAÈRIA",
      subtitle: "CANONS DE COBERTA I DEFENSA FLAK",
      type: "cards",
      items: [
        {
          id: "arma-1",
          badge: "ARMA-88",
          pill: "8.8cm SK C/35 • 220 TRETS",
          rightStat: "88mm / 45 cal",
          title: "88mm Deck Gun",
          specs: "220 trets • 18.3kg HE • 17.4km abast • 15 rpm • Dotació 3 homes",
          desc: "Canó de coberta principal fins al 1943. Utilitzat per enfonsar mercants aïllats sense gastar torpedes. Retirat a partir de 1943 per l'amenaça aèria i de radar.",
          photo: {
            src: makeBlueprintSvg("8.8CM SK C/35 DECK GUN", "ARTILLERIA DE COBERTA NAVAL", "torpedo"),
            height: 220,
            fit: "cover",
            pos: "center center"
          }
        }
      ]
    },
    {
      id: "torpedes",
      name: "TORPEDES",
      icon: "➤",
      title: "TORPEDES • G7A I G7E",
      subtitle: "ARMAMENT PRINCIPAL SUBMARÍ",
      type: "cards",
      items: [
        {
          id: "torp-1",
          badge: "G7a (T1)",
          pill: "533mm • AIRE COMPRIMIT / VAPOR",
          rightStat: "44 nusos • 280kg",
          title: "Torpede G7a (T1)",
          specs: "7.18m llargada • 1.528kg pes • Abast 6.000m a 44 kn • Espoleta magnètica/contacte",
          desc: "Torpede propulsat per motor tèrmic d'aire comprimit i decahydronaphthalene. Molt ràpid (44 nusos), encara que deixava un rastre de bombolles visible de dia.",
          photo: {
            src: makeBlueprintSvg("TORPEDE G7a (T1) 533MM", "PROPULSIÓ TÈRMICA • 44 NUSOS", "torpedo"),
            height: 220,
            fit: "cover",
            pos: "center center"
          }
        }
      ]
    },
    {
      id: "bases",
      name: "BASES",
      icon: "⚓",
      title: "BASES I BÚNQUERS U-BOOT",
      subtitle: "FORTALESES DE FORMIGÓ A L'ATLÀNTIC",
      type: "cards",
      items: [
        {
          id: "base-1",
          badge: "LORIENT",
          pill: "KEROMAN I / II / III • 2a FLOTILLA",
          rightStat: "Sostre 7.5m formigó",
          title: "Base de Lorient (Keroman)",
          specs: "3 búnquers gegants • Capacitat per a 30 U-Boots • França ocupada (1940–1945)",
          desc: "La base submarina més gran de la Kriegsmarine a l'Atlàntic, protegida per sostres de formigó armat de fins a 7,5 metres de gruix que van resistir milers de tones de bombes aliades.",
          photo: {
            src: makeBlueprintSvg("BÚNQUER KEROMAN • LORIENT", "30 U-BOOTS • SOSTRE 7.5M", "bunker"),
            height: 220,
            fit: "cover",
            pos: "center center"
          }
        }
      ]
    },
    {
      id: "triton",
      name: "TRITON",
      icon: "◉",
      title: "OPERACIÓ TRITON (SHARK)",
      subtitle: "XARXA DE COMUNICACIONS ENIGMA M4",
      type: "cards",
      items: [
        {
          id: "triton-1",
          badge: "TRITON / SHARK",
          pill: "FEBRER 1942 • 4 ROTORS",
          rightStat: "Forat Negre 9 mesos",
          title: "Xarxa Criptogràfica Triton",
          specs: "Enigma M4 • Kurzsignale • Wetterkurzschlüssel • Bletchley Park",
          desc: "L'1 de febrer de 1942, els U-Boots de l'Atlàntic van activar la xarxa Triton amb màquines Enigma de 4 rotors, deixant cecs els desxifradors de Bletchley Park durant 9 mesos crítics.",
          photo: {
            src: makeBlueprintSvg("XARXA TRITON • SHARK", "ENIGMA M4 • KURZSIGNALE", "enigma"),
            height: 220,
            fit: "cover",
            pos: "center center"
          }
        }
      ]
    },
    {
      id: "wolfpack",
      name: "WOLFPACK",
      icon: "❖",
      title: "WOLFPACK • ATLÀNTIC SVG • 10 RUTES • 15 PUNTS",
      subtitle: "RUDELTAKTIK • MAPA INTERACTIU ANIMAT",
      type: "wolfpack"
    },
    {
      id: "vida",
      name: "VIDA",
      icon: "◎",
      title: "VIDA A BORD • 9 COMPARTIMENTS",
      subtitle: "ESQUEMA LONGITUDINAL VIIC • 67M • 44 TRIPULANTS",
      type: "vida",
      compartments: [
        { num: 1, name: "1 Proa Torpedes", summary: "4 tubs 53.3cm + 6 recanvis, 12 lliteres" },
        { num: 2, name: "2 Allotjament Proa", summary: "12 mariners Klappkoje entre torpedes" },
        { num: 3, name: "3 Sala Oficials", summary: "Comandant cortina, 3 oficials" },
        { num: 4, name: "4 Zentrale Control", summary: "Periscopis, Tiefenmesser, timons" },
        { num: 5, name: "5 Ràdio/Sonar", summary: "GHG 48 hidròfons, Enigma M4, FuMO" },
        { num: 6, name: "6 Cuina/Allotjament Popa", summary: "Kombüse + 4 sots-oficials" },
        { num: 7, name: "7 Dièsel", summary: "2x MAN M6V 40/46 2200hp 120dB" },
        { num: 8, name: "8 Elèctrics", summary: "2x SSW 375hp + 124 cel·les AFA" },
        { num: 9, name: "9 Popa Torpede/WC", summary: "1 tub popa + WC + taller" }
      ],
      items: [
        {
          id: "vida-1",
          badge: "1. SALA TORPEDES PROA",
          pill: "BUGRAUM • 12 LLITERES",
          rightStat: "4 tubs proa",
          title: "1. Sala Torpedes Proa (Bugraum)",
          specs: "Temperatura 30°C al tròpic, 5°C a l'Àrtic • Torpedes G7a de 280kg Amatol",
          desc: "4 tubs llançatorpedes de 53,3cm a proa i 6 torpedes de recanvi penjats al sostre amb polipast. Aquí dormen 12 mariners en lliteres plegables Klappkoje entre els torpedes.",
          photo: {
            src: makeBlueprintSvg("1. BUGRAUM • PROA TORPEDES", "4 TUBS 53.3CM + 12 LLITERES", "uboat"),
            height: 220,
            fit: "cover",
            pos: "center center"
          }
        }
      ]
    },
    {
      id: "comandants",
      name: "COMANDANTS",
      icon: "♟",
      title: "COMANDANTS D'U-BOOT",
      subtitle: "ASOS DE LA KRIEGSMARINE • 1 EXEMPLE DE MOSTRA",
      type: "cards",
      items: [
        {
          id: "cmd-1",
          badge: "KRETSCHMER",
          pill: "Kptlt. U-99 • As nº 1",
          rightStat: "46 vaixells • 266.629 BRT",
          title: "Otto Kretschmer",
          specs: "Kptlt. • U-99 • 16 patrulles • Tàctica: un torpede, un vaixell",
          desc: "Silent Otto, As nº 1 de la Kriegsmarine amb 46 vaixells enfonsats (266.629 BRT). Especialista en infiltrar-se dins els combois de nit en superfície. Capturat el març de 1941.",
          photo: {
            src: makeBlueprintSvg("KPTLT. OTTO KRETSCHMER", "U-99 • 46 VAIXELLS • 266.629 BRT", "commander"),
            height: 240,
            fit: "cover",
            pos: "top center"
          }
        }
      ]
    },
    {
      id: "museus",
      name: "MUSEUS",
      icon: "⚑",
      title: "U-BOOTS CONSERVATS EN MUSEUS",
      subtitle: "ELS 4 SUPERVIVENTS DE LA SEGONA GUERRA MUNDIAL",
      type: "cards",
      items: [
        {
          id: "mus-1",
          badge: "U-995 LABOE",
          pill: "TYP VIIC/41 • ALEMANYA",
          rightStat: "1943 • Conservat íntegre",
          title: "U-995 (Memorial Naval de Laboe)",
          specs: "Typ VIIC/41 • Comissionat 16 setembre 1943 • Exposat a Laboe (Kiel) des de 1972",
          desc: "L'únic submarí Tipus VII conservat sencer al món. Després de servir a la Marina Noruega com a Kaura, va ser retornat a Alemanya i instal·lat a la platja de Laboe.",
          photo: {
            src: makeBlueprintSvg("U-995 • LABOE (KIEL)", "ÚNIC TYP VIIC/41 CONSERVAT AL MÓN", "uboat"),
            height: 220,
            fit: "cover",
            pos: "center center"
          }
        }
      ]
    },
    {
      id: "galeria",
      name: "GALERIA",
      icon: "▤",
      title: "GALERIA D'ARXIU HISTÒRIC",
      subtitle: "FOTOGRAFIES, PLÀNOLS I CAPTURES DEL PERISCOPI",
      type: "cards",
      items: [
        {
          id: "gal-1",
          badge: "ARXIU 1943",
          pill: "PATRULLA ATLÀNTIC NORD",
          rightStat: "U-96 • Typ VIIC",
          title: "Guàrdia a la Torre (Wintergarten)",
          specs: "Atlàntic Nord • Hivern 1943 • Vigilància visual amb prismàtics Zeiss 7x50",
          desc: "Quatre guàrdies cobrint els 360 graus de l'horitzó des de la torre del submarí en plena tempesta hivernal a l'Atlàntic Nord.",
          photo: {
            src: makeBlueprintSvg("GUÀRDIA A LA TORRE • 1943", "PRISMÀTICS ZEISS 7X50 • ATLÀNTIC", "uboat"),
            height: 240,
            fit: "cover",
            pos: "center center"
          }
        }
      ]
    },
    {
      id: "enigma",
      name: "ENIGMA",
      icon: "Δ",
      title: "ENIGMA • M3 M4 • 159 MILIONS COMBINACIONS",
      subtitle: "CRIPTOGRAFIA NAVAL I SIMULADOR INTERACTIU M4",
      type: "enigma",
      photo: {
        src: makeBlueprintSvg("ENIGMA M4 • 4 ROTORS", "KRIEGSMARINE 1942 • 159.120.000 COMB.", "enigma"),
        height: 230,
        fit: "cover",
        pos: "center center"
      }
    },
    {
      id: "periscopi",
      name: "PERISCOPI",
      icon: "⊕",
      title: "PERISCOPI MEGA • U-96 • ZEISS • VORHALTRECHNER",
      subtitle: "VISOR ÒPTIC, STADIMETER I CALCULADOR DE TIR",
      type: "periscopi"
    },
    {
      id: "quiz",
      name: "QUIZ",
      icon: "?",
      title: "QUIZ • BdU PRÜFUNG",
      subtitle: "EXAMEN TÀCTIC I HISTÒRIC D'OFICIAL D'U-BOOT",
      type: "quiz"
    }
  ],

  // RUTES WOLFPACK (10 RUTES ANIMADES + 15 PUNTS CLAU)
  wolfpackRoutes: [
    { id: "HX", name: "HX Fast", color: "#ef4444", years: [1939, 1945], path: "M 135 190 Q 250 130 375 155" },
    { id: "SC", name: "SC Slow", color: "#f59e0b", years: [1940, 1945], path: "M 135 195 Q 255 150 380 165" },
    { id: "ON", name: "ON Outbound", color: "#3b82f6", years: [1940, 1945], path: "M 380 150 Q 255 110 135 182" },
    { id: "ONS", name: "ONS Slow Out", color: "#60a5fa", years: [1941, 1945], path: "M 382 162 Q 255 135 135 188" },
    { id: "UC", name: "UC Tankers", color: "#10b981", years: [1942, 1945], path: "M 120 245 Q 255 195 385 170" },
    { id: "CU", name: "CU Curacao", color: "#34d399", years: [1942, 1945], path: "M 385 176 Q 255 210 120 252" },
    { id: "OS", name: "OS South", color: "#eab308", years: [1940, 1945], path: "M 380 175 Q 345 275 348 355" },
    { id: "SL", name: "SL Sierra Leone", color: "#a78bfa", years: [1939, 1945], path: "M 348 355 Q 315 265 378 178" },
    { id: "HG", name: "HG Gibraltar", color: "#f472b6", years: [1939, 1944], path: "M 365 255 Q 345 215 378 172" },
    { id: "OG", name: "OG Outbound Gib", color: "#94a3b8", years: [1939, 1944], path: "M 378 172 Q 332 215 365 255" }
  ],

  wolfpackPoints: [
    "1. Lorient Keroman I/II/III — 3 búnquers 28 dics 3.5m formigó • 30 U-Boots 1940-45",
    "2. Brest — 1 búnquer 10 dics • 1a Flotilla • U-47, U-99 inicialment",
    "3. La Pallice / La Rochelle — 3a Flotilla • menys famosa però clau 1941-42",
    "4. St Nazaire — 14 dics 300m • sastre 8m amb capa explosiva • Tallboy",
    "5. Bordeus Betasom — italo-alemanya • Monsun Gruppe Índic Penang",
    "6. Kiel — Deutsche Werke • construcció VII/XXI • Kilian Bunker",
    "7. Hamburg Fink II/Elbe II — Blohm & Voss • 6 dics • Type XXI",
    "8. Bergen / Trondheim — 11a/13a Flotilla • Noruega • Àrtic PQ-17",
    "9. Halifax — Canadà • inici HX/SC • 2.500 combois • RCN escort",
    "10. New York — Operació Drumbeat Paukenschlag gener 1942 • 8 vaixells Hardegen",
    "11. Scapa Flow — Royal Oak enfonsat U-47 14 oct 1939 • Home Fleet",
    "12. Gibraltar — HG/OG • Força H • tancament Mediterrani",
    "13. Freetown — Sierra Leone • SL/OS • 8 vaixells/slot • 1941-43 crític",
    "14. Reykjavik — Islàndia • ocupada UK 1940 • air gap centre Catalina",
    "15. Wilhelmshaven — base original 1939 • Raeder • bombardeigs USAAF"
  ],

  // 1 PREGUNTA DE MOSTRA AL QUIZ (EDITABLE I AMPLIABLE)
  quizQuestions: [
    {
      q: "Quin U-Boot va enfonsar el cuirassat HMS Royal Oak dins de Scapa Flow l'octubre de 1939?",
      options: ["A. U-47 (Günther Prien)", "B. U-96 (Heinrich Lehmann-Willenbrock)", "C. U-99 (Otto Kretschmer)"],
      answer: 0
    }
  ]
};
