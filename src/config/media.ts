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

export const dawahMedia = {
  hero: photos[0],
  home: [photos[0], photos[8], photos[9], photos[5]],
  general: photos.slice(8),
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
  ...Object.entries(dawahMedia.cities).map(([key, photos]) => ({ key, photos })),
];

export const galleryPhotos = galleryGroups.flatMap((group) => group.photos);
