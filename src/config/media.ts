export type PhotoCity = "oslo" | "fredrikstad" | "stavanger" | "tromso" | "trondheim";

export type DawahPhoto = {
  id: string;
  src: string;
  width: number;
  height: number;
  altKey: string;
  captionKey: string;
  objectPosition?: string;
};

// The city folders supplied by the site owner are the location source.
// General photographs remain unassigned to a city. Duplicate scenes use
// their clean original, while all source files are preserved in /dawah.
const photos: DawahPhoto[] = [
  {
    "id": "oslo-street-conversations",
    "src": "/images/dawah/oslo-street-conversations.webp",
    "width": 1350,
    "height": 1800,
    "altKey": "photos.oslo-street-conversations.alt",
    "captionKey": "photos.oslo-street-conversations.caption",
    "objectPosition": "center 65%"
  },
  {
    "id": "oslo-central-station-stand",
    "src": "/images/dawah/oslo-central-station-stand.webp",
    "width": 1350,
    "height": 1800,
    "altKey": "photos.oslo-central-station-stand.alt",
    "captionKey": "photos.oslo-central-station-stand.caption",
    "objectPosition": "center 60%"
  },
  {
    "id": "fredrikstad-quran-stand",
    "src": "/images/dawah/fredrikstad-quran-stand.webp",
    "width": 1350,
    "height": 1800,
    "altKey": "photos.fredrikstad-quran-stand.alt",
    "captionKey": "photos.fredrikstad-quran-stand.caption",
    "objectPosition": "center 60%"
  },
  {
    "id": "stavanger-literature-stand",
    "src": "/images/dawah/stavanger-literature-stand.webp",
    "width": 1800,
    "height": 1354,
    "altKey": "photos.stavanger-literature-stand.alt",
    "captionKey": "photos.stavanger-literature-stand.caption",
    "objectPosition": "center"
  },
  {
    "id": "stavanger-outdoor-stand",
    "src": "/images/dawah/stavanger-outdoor-stand.webp",
    "width": 1350,
    "height": 1800,
    "altKey": "photos.stavanger-outdoor-stand.alt",
    "captionKey": "photos.stavanger-outdoor-stand.caption",
    "objectPosition": "center 60%"
  },
  {
    "id": "tromso-street-conversations",
    "src": "/images/dawah/tromso-street-conversations.webp",
    "width": 1350,
    "height": 1800,
    "altKey": "photos.tromso-street-conversations.alt",
    "captionKey": "photos.tromso-street-conversations.caption",
    "objectPosition": "center 60%"
  },
  {
    "id": "tromso-information-stand",
    "src": "/images/dawah/tromso-information-stand.webp",
    "width": 1350,
    "height": 1800,
    "altKey": "photos.tromso-information-stand.alt",
    "captionKey": "photos.tromso-information-stand.caption",
    "objectPosition": "center 60%"
  },
  {
    "id": "trondheim-quran-stand",
    "src": "/images/dawah/trondheim-quran-stand.webp",
    "width": 1200,
    "height": 1600,
    "altKey": "photos.trondheim-quran-stand.alt",
    "captionKey": "photos.trondheim-quran-stand.caption",
    "objectPosition": "center 65%"
  },
  {
    "id": "dawah-community-street-group",
    "src": "/images/dawah/dawah-community-street-group.webp",
    "width": 1200,
    "height": 1600,
    "altKey": "photos.dawah-community-street-group.alt",
    "captionKey": "photos.dawah-community-street-group.caption",
    "objectPosition": "center 40%"
  },
  {
    "id": "dawah-community-gathering",
    "src": "/images/dawah/dawah-community-gathering.webp",
    "width": 1200,
    "height": 1600,
    "altKey": "photos.dawah-community-gathering.alt",
    "captionKey": "photos.dawah-community-gathering.caption",
    "objectPosition": "center 45%"
  },
  {
    "id": "dawah-community-information-tent",
    "src": "/images/dawah/dawah-community-information-tent.webp",
    "width": 1013,
    "height": 1800,
    "altKey": "photos.dawah-community-information-tent.alt",
    "captionKey": "photos.dawah-community-information-tent.caption",
    "objectPosition": "center 55%"
  },
  {
    "id": "dawah-community-indoor-meeting",
    "src": "/images/dawah/dawah-community-indoor-meeting.webp",
    "width": 1200,
    "height": 1600,
    "altKey": "photos.dawah-community-indoor-meeting.alt",
    "captionKey": "photos.dawah-community-indoor-meeting.caption",
    "objectPosition": "center 35%"
  },
  {
    "id": "dawah-community-stand-portrait",
    "src": "/images/dawah/dawah-community-stand-portrait.webp",
    "width": 1013,
    "height": 1800,
    "altKey": "photos.dawah-community-stand-portrait.alt",
    "captionKey": "photos.dawah-community-stand-portrait.caption",
    "objectPosition": "center 35%"
  },
  {
    "id": "dawah-community-prayer-hall",
    "src": "/images/dawah/dawah-community-prayer-hall.webp",
    "width": 1350,
    "height": 1800,
    "altKey": "photos.dawah-community-prayer-hall.alt",
    "captionKey": "photos.dawah-community-prayer-hall.caption",
    "objectPosition": "center 55%"
  },
  {
    "id": "dawah-community-street-memory",
    "src": "/images/dawah/dawah-community-street-memory.webp",
    "width": 1013,
    "height": 1800,
    "altKey": "photos.dawah-community-street-memory.alt",
    "captionKey": "photos.dawah-community-street-memory.caption",
    "objectPosition": "center"
  },
  {
    "id": "dawah-community-square-memory",
    "src": "/images/dawah/dawah-community-square-memory.webp",
    "width": 1013,
    "height": 1800,
    "altKey": "photos.dawah-community-square-memory.alt",
    "captionKey": "photos.dawah-community-square-memory.caption",
    "objectPosition": "center"
  }
];

// Photographs supplied by the site owner in December 2026. Captions describe
// only what is visible; a city is named only where the photo itself shows it.
const ownerPhotos = {
  quran: [
  {
    "id": "koranforsendelse-lastes-ut",
    "src": "/images/dawah/koranforsendelse-lastes-ut.webp",
    "width": 1200,
    "height": 1600,
    "altKey": "photos.koranforsendelse-lastes-ut.alt",
    "captionKey": "photos.koranforsendelse-lastes-ut.caption",
    "objectPosition": "center 55%"
  },
  {
    "id": "gratis-koran-sendes-med-posten",
    "src": "/images/dawah/gratis-koran-sendes-med-posten.webp",
    "width": 1012,
    "height": 1800,
    "altKey": "photos.gratis-koran-sendes-med-posten.alt",
    "captionKey": "photos.gratis-koran-sendes-med-posten.caption",
    "objectPosition": "center 35%"
  },
  {
    "id": "boker-gis-bort-ved-standen",
    "src": "/images/dawah/boker-gis-bort-ved-standen.webp",
    "width": 1350,
    "height": 1800,
    "altKey": "photos.boker-gis-bort-ved-standen.alt",
    "captionKey": "photos.boker-gis-bort-ved-standen.caption",
    "objectPosition": "center 45%"
  },
  {
    "id": "koran-og-litteratur-deles-ut",
    "src": "/images/dawah/koran-og-litteratur-deles-ut.webp",
    "width": 1350,
    "height": 1800,
    "altKey": "photos.koran-og-litteratur-deles-ut.alt",
    "captionKey": "photos.koran-og-litteratur-deles-ut.caption",
    "objectPosition": "center 40%"
  }
  ] as DawahPhoto[],
  learning: [
  {
    "id": "umrah-reise-fellesskap",
    "src": "/images/dawah/umrah-reise-fellesskap.webp",
    "width": 1800,
    "height": 1013,
    "altKey": "photos.umrah-reise-fellesskap.alt",
    "captionKey": "photos.umrah-reise-fellesskap.caption",
    "objectPosition": "center 55%"
  },
  {
    "id": "undervisning-fullsatt-sal",
    "src": "/images/dawah/undervisning-fullsatt-sal.webp",
    "width": 1800,
    "height": 1350,
    "altKey": "photos.undervisning-fullsatt-sal.alt",
    "captionKey": "photos.undervisning-fullsatt-sal.caption",
    "objectPosition": "center 50%"
  },
  {
    "id": "foredrag-og-sporsmal-kveld",
    "src": "/images/dawah/foredrag-og-sporsmal-kveld.webp",
    "width": 1350,
    "height": 1800,
    "altKey": "photos.foredrag-og-sporsmal-kveld.alt",
    "captionKey": "photos.foredrag-og-sporsmal-kveld.caption",
    "objectPosition": "center 55%"
  },
  {
    "id": "mote-i-dawah-lokalet",
    "src": "/images/dawah/mote-i-dawah-lokalet.webp",
    "width": 1200,
    "height": 1600,
    "altKey": "photos.mote-i-dawah-lokalet.alt",
    "captionKey": "photos.mote-i-dawah-lokalet.caption",
    "objectPosition": "center 55%"
  }
  ] as DawahPhoto[],
  stands: [
  {
    "id": "informasjonsstand-i-solskinn",
    "src": "/images/dawah/informasjonsstand-i-solskinn.webp",
    "width": 1350,
    "height": 1800,
    "altKey": "photos.informasjonsstand-i-solskinn.alt",
    "captionKey": "photos.informasjonsstand-i-solskinn.caption",
    "objectPosition": "center 60%"
  },
  {
    "id": "frivillige-ved-standen",
    "src": "/images/dawah/frivillige-ved-standen.webp",
    "width": 1200,
    "height": 1600,
    "altKey": "photos.frivillige-ved-standen.alt",
    "captionKey": "photos.frivillige-ved-standen.caption",
    "objectPosition": "center 55%"
  },
  {
    "id": "standen-med-den-hellige-koranen",
    "src": "/images/dawah/standen-med-den-hellige-koranen.webp",
    "width": 1440,
    "height": 1440,
    "altKey": "photos.standen-med-den-hellige-koranen.alt",
    "captionKey": "photos.standen-med-den-hellige-koranen.caption",
    "objectPosition": "center 60%"
  },
  {
    "id": "telt-med-gratis-koraner",
    "src": "/images/dawah/telt-med-gratis-koraner.webp",
    "width": 1200,
    "height": 1600,
    "altKey": "photos.telt-med-gratis-koraner.alt",
    "captionKey": "photos.telt-med-gratis-koraner.caption",
    "objectPosition": "center 60%"
  },
  {
    "id": "stand-i-bygaten",
    "src": "/images/dawah/stand-i-bygaten.webp",
    "width": 1200,
    "height": 1600,
    "altKey": "photos.stand-i-bygaten.alt",
    "captionKey": "photos.stand-i-bygaten.caption",
    "objectPosition": "center 60%"
  },
  {
    "id": "samtaler-ved-teltet",
    "src": "/images/dawah/samtaler-ved-teltet.webp",
    "width": 1350,
    "height": 1800,
    "altKey": "photos.samtaler-ved-teltet.alt",
    "captionKey": "photos.samtaler-ved-teltet.caption",
    "objectPosition": "center 60%"
  },
  {
    "id": "stand-pa-torget",
    "src": "/images/dawah/stand-pa-torget.webp",
    "width": 1800,
    "height": 1013,
    "altKey": "photos.stand-pa-torget.alt",
    "captionKey": "photos.stand-pa-torget.caption",
    "objectPosition": "center"
  },
  {
    "id": "litteraturbord-og-besokende",
    "src": "/images/dawah/litteraturbord-og-besokende.webp",
    "width": 1600,
    "height": 900,
    "altKey": "photos.litteraturbord-og-besokende.alt",
    "captionKey": "photos.litteraturbord-og-besokende.caption",
    "objectPosition": "center"
  },
  {
    "id": "samtale-foran-jesus-banneret",
    "src": "/images/dawah/samtale-foran-jesus-banneret.webp",
    "width": 1440,
    "height": 1440,
    "altKey": "photos.samtale-foran-jesus-banneret.alt",
    "captionKey": "photos.samtale-foran-jesus-banneret.caption",
    "objectPosition": "center 50%"
  },
  {
    "id": "jesus-er-en-muslim-banner",
    "src": "/images/dawah/jesus-er-en-muslim-banner.webp",
    "width": 1200,
    "height": 1600,
    "altKey": "photos.jesus-er-en-muslim-banner.alt",
    "captionKey": "photos.jesus-er-en-muslim-banner.caption",
    "objectPosition": "center 50%"
  },
  {
    "id": "teltet-pa-plassen",
    "src": "/images/dawah/teltet-pa-plassen.webp",
    "width": 1200,
    "height": 1600,
    "altKey": "photos.teltet-pa-plassen.alt",
    "captionKey": "photos.teltet-pa-plassen.caption",
    "objectPosition": "center 60%"
  },
  {
    "id": "folk-samlet-ved-teltet",
    "src": "/images/dawah/folk-samlet-ved-teltet.webp",
    "width": 1350,
    "height": 1800,
    "altKey": "photos.folk-samlet-ved-teltet.alt",
    "captionKey": "photos.folk-samlet-ved-teltet.caption",
    "objectPosition": "center 60%"
  },
  {
    "id": "besokende-ved-standen",
    "src": "/images/dawah/besokende-ved-standen.webp",
    "width": 1200,
    "height": 1600,
    "altKey": "photos.besokende-ved-standen.alt",
    "captionKey": "photos.besokende-ved-standen.caption",
    "objectPosition": "center 60%"
  },
  {
    "id": "samtale-ved-standen",
    "src": "/images/dawah/samtale-ved-standen.webp",
    "width": 899,
    "height": 1599,
    "altKey": "photos.samtale-ved-standen.alt",
    "captionKey": "photos.samtale-ved-standen.caption",
    "objectPosition": "center 60%"
  },
  {
    "id": "telt-pa-gaten",
    "src": "/images/dawah/telt-pa-gaten.webp",
    "width": 1200,
    "height": 1600,
    "altKey": "photos.telt-pa-gaten.alt",
    "captionKey": "photos.telt-pa-gaten.caption",
    "objectPosition": "center 60%"
  },
  {
    "id": "stand-ved-hoyhusene",
    "src": "/images/dawah/stand-ved-hoyhusene.webp",
    "width": 1350,
    "height": 1800,
    "altKey": "photos.stand-ved-hoyhusene.alt",
    "captionKey": "photos.stand-ved-hoyhusene.caption",
    "objectPosition": "center 60%"
  },
  {
    "id": "kveld-ved-standen",
    "src": "/images/dawah/kveld-ved-standen.webp",
    "width": 1200,
    "height": 1600,
    "altKey": "photos.kveld-ved-standen.alt",
    "captionKey": "photos.kveld-ved-standen.caption",
    "objectPosition": "center 60%"
  },
  {
    "id": "samtaler-i-sentrum",
    "src": "/images/dawah/samtaler-i-sentrum.webp",
    "width": 1350,
    "height": 1800,
    "altKey": "photos.samtaler-i-sentrum.alt",
    "captionKey": "photos.samtaler-i-sentrum.caption",
    "objectPosition": "center 60%"
  },
  {
    "id": "litteraturbordet-i-bruk",
    "src": "/images/dawah/litteraturbordet-i-bruk.webp",
    "width": 1013,
    "height": 1800,
    "altKey": "photos.litteraturbordet-i-bruk.alt",
    "captionKey": "photos.litteraturbordet-i-bruk.caption",
    "objectPosition": "center 55%"
  },
  {
    "id": "ko-ved-standen",
    "src": "/images/dawah/ko-ved-standen.webp",
    "width": 900,
    "height": 1600,
    "altKey": "photos.ko-ved-standen.alt",
    "captionKey": "photos.ko-ved-standen.caption",
    "objectPosition": "center 55%"
  }
  ] as DawahPhoto[],
  people: [
  {
    "id": "glede-ved-standen",
    "src": "/images/dawah/glede-ved-standen.webp",
    "width": 1440,
    "height": 1440,
    "altKey": "photos.glede-ved-standen.alt",
    "captionKey": "photos.glede-ved-standen.caption",
    "objectPosition": "center 40%"
  },
  {
    "id": "gruppe-foran-standen",
    "src": "/images/dawah/gruppe-foran-standen.webp",
    "width": 1012,
    "height": 1800,
    "altKey": "photos.gruppe-foran-standen.alt",
    "captionKey": "photos.gruppe-foran-standen.caption",
    "objectPosition": "center 55%"
  },
  {
    "id": "tre-venner-ved-standen",
    "src": "/images/dawah/tre-venner-ved-standen.webp",
    "width": 1200,
    "height": 1600,
    "altKey": "photos.tre-venner-ved-standen.alt",
    "captionKey": "photos.tre-venner-ved-standen.caption",
    "objectPosition": "center 40%"
  },
  {
    "id": "mote-pa-gaten",
    "src": "/images/dawah/mote-pa-gaten.webp",
    "width": 1350,
    "height": 1800,
    "altKey": "photos.mote-pa-gaten.alt",
    "captionKey": "photos.mote-pa-gaten.caption",
    "objectPosition": "center 45%"
  },
  {
    "id": "fire-frivillige-pa-plassen",
    "src": "/images/dawah/fire-frivillige-pa-plassen.webp",
    "width": 1350,
    "height": 1800,
    "altKey": "photos.fire-frivillige-pa-plassen.alt",
    "captionKey": "photos.fire-frivillige-pa-plassen.caption",
    "objectPosition": "center 45%"
  },
  {
    "id": "to-venner-ved-standen",
    "src": "/images/dawah/to-venner-ved-standen.webp",
    "width": 1012,
    "height": 1800,
    "altKey": "photos.to-venner-ved-standen.alt",
    "captionKey": "photos.to-venner-ved-standen.caption",
    "objectPosition": "center 35%"
  },
  {
    "id": "gjeng-pa-plassen",
    "src": "/images/dawah/gjeng-pa-plassen.webp",
    "width": 1200,
    "height": 1600,
    "altKey": "photos.gjeng-pa-plassen.alt",
    "captionKey": "photos.gjeng-pa-plassen.caption",
    "objectPosition": "center 45%"
  },
  {
    "id": "fem-frivillige-ved-porten",
    "src": "/images/dawah/fem-frivillige-ved-porten.webp",
    "width": 1200,
    "height": 1600,
    "altKey": "photos.fem-frivillige-ved-porten.alt",
    "captionKey": "photos.fem-frivillige-ved-porten.caption",
    "objectPosition": "center 45%"
  },
  {
    "id": "fire-pa-plassen",
    "src": "/images/dawah/fire-pa-plassen.webp",
    "width": 1200,
    "height": 1600,
    "altKey": "photos.fire-pa-plassen.alt",
    "captionKey": "photos.fire-pa-plassen.caption",
    "objectPosition": "center 45%"
  },
  {
    "id": "besokende-med-koran",
    "src": "/images/dawah/besokende-med-koran.webp",
    "width": 1350,
    "height": 1800,
    "altKey": "photos.besokende-med-koran.alt",
    "captionKey": "photos.besokende-med-koran.caption",
    "objectPosition": "center 45%"
  }
  ] as DawahPhoto[],
};


const ownerPhoto = (group: keyof typeof ownerPhotos, id: string) => ownerPhotos[group].find((photo) => photo.id === id)!;

export const dawahMedia = {
  hero: photos[0],
  /** Extra slides for the home hero, after the priority image. */
  heroExtra: [ownerPhoto("stands", "informasjonsstand-i-solskinn"), ownerPhoto("stands", "frivillige-ved-standen")],
  home: [photos[0], photos[8], photos[9], photos[5]],
  /** Home "community" trio: journey, learning, friendship. */
  community: [ownerPhoto("learning", "umrah-reise-fellesskap"), ownerPhoto("learning", "undervisning-fullsatt-sal"), ownerPhoto("people", "gjeng-pa-plassen")],
  general: photos.slice(8),
  quran: ownerPhotos.quran,
  learning: ownerPhotos.learning,
  stands: ownerPhotos.stands,
  people: ownerPhotos.people,
  umrah: ownerPhoto("learning", "umrah-reise-fellesskap"),
  volunteers: ownerPhoto("stands", "frivillige-ved-standen"),
  /** One photograph for each "where your gift goes" item on /donate. */
  donationUses: [ownerPhoto("quran", "koranforsendelse-lastes-ut"), ownerPhoto("stands", "standen-med-den-hellige-koranen"), ownerPhoto("learning", "undervisning-fullsatt-sal")],
  cities: {
    oslo: photos.slice(0, 2),
    fredrikstad: photos.slice(2, 3),
    stavanger: photos.slice(3, 5),
    tromso: photos.slice(5, 7),
    trondheim: photos.slice(7, 8),
  } satisfies Record<PhotoCity, DawahPhoto[]>,
};

export const galleryGroups = [
  { key: "general", photos: dawahMedia.general },
  { key: "stands", photos: ownerPhotos.stands },
  { key: "people", photos: ownerPhotos.people },
  { key: "learning", photos: ownerPhotos.learning },
  { key: "quran", photos: ownerPhotos.quran },
  ...Object.entries(dawahMedia.cities).map(([key, photos]) => ({ key, photos })),
];

export const galleryPhotos = galleryGroups.flatMap((group) => group.photos);
