// Free-to-use photos from Unsplash (Unsplash License: free for commercial and non-commercial use,
// no permission needed). They are hotlinked from Unsplash's CDN, as Unsplash asks, and only used
// for demo data and marketing visuals. Speaker avatars come from DiceBear (open source, CC0 styles).

const unsplash = (id: string, w = 1600) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

export const STOCK = {
  conferenceCrowd: unsplash("photo-1540575467063-178a50c2df87"),
  speakerOnStage: unsplash("photo-1587825140708-dfaf72ae4b04"),
  panelOnStage: unsplash("photo-1582192730841-2a682d7375f9"),
  talkInDarkRoom: unsplash("photo-1505373877841-8d25f7d46678"),
  audience: unsplash("photo-1531058020387-3be344556be6"),
  hackathonTables: unsplash("photo-1504384308090-c894fdcc538d"),
  laptopsTogether: unsplash("photo-1563461660947-507ef49e9c47"),
  concertNight: unsplash("photo-1619229667009-e7e51684e8e6"),
  concertCrowd: unsplash("photo-1658227633934-b589ca17d602"),
} as const;

export const avatar = (seed: string) =>
  `https://api.dicebear.com/9.x/notionists/svg?seed=${encodeURIComponent(seed)}&backgroundColor=dbeafe,e0f2fe,dcfce7,fef3c7`;
