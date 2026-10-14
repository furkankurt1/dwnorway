// Verified against TikTok's public oEmbed response on 2026-09-29.
// Each poster is the provider thumbnail for this exact post, preserved
// without editorial cropping. User-visible titles belong in messages.
export type DawahVideo = {
  id: string;
  url: string;
  thumbnail: string;
  width: number;
  height: number;
  author: string;
};

export const dawahVideos: DawahVideo[] = [
  {
    "id": "7628679625706687766",
    "url": "https://www.tiktok.com/@dawahnorway/video/7628679625706687766",
    "thumbnail": "/images/video-posters/tiktok-7628679625706687766.webp",
    "width": 720,
    "height": 961,
    "author": "https://www.tiktok.com/@dawahnorway"
  },
  {
    "id": "7601959562043755778",
    "url": "https://www.tiktok.com/@dawahnorway/video/7601959562043755778",
    "thumbnail": "/images/video-posters/tiktok-7601959562043755778.webp",
    "width": 720,
    "height": 960,
    "author": "https://www.tiktok.com/@dawahnorway"
  },
  {
    "id": "7599403405672516886",
    "url": "https://www.tiktok.com/@dawahnorway/video/7599403405672516886",
    "thumbnail": "/images/video-posters/tiktok-7599403405672516886.webp",
    "width": 720,
    "height": 960,
    "author": "https://www.tiktok.com/@dawahnorway"
  },
  {
    "id": "7596742797034622230",
    "url": "https://www.tiktok.com/@dawahnorway/video/7596742797034622230",
    "thumbnail": "/images/video-posters/tiktok-7596742797034622230.webp",
    "width": 720,
    "height": 1280,
    "author": "https://www.tiktok.com/@dawahnorway"
  },
  {
    "id": "7508820017094429974",
    "url": "https://www.tiktok.com/@dawahnorway/video/7508820017094429974",
    "thumbnail": "/images/video-posters/tiktok-7508820017094429974.webp",
    "width": 720,
    "height": 960,
    "author": "https://www.tiktok.com/@dawahnorway"
  }
];
