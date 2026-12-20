-- TV: Musik im Hintergrund. Der Eimer „tv" nimmt zusätzlich MP3, M4A und OGG an
-- (gleicher Upload-Weg wie Videos und Fotos, siehe VIDEO_TYPES in src/server/storage.ts).
update storage.buckets
set allowed_mime_types = array[
  'video/mp4', 'video/webm',
  'image/jpeg', 'image/png', 'image/webp',
  'audio/mpeg', 'audio/mp4', 'audio/x-m4a', 'audio/ogg'
]
where id = 'tv';
