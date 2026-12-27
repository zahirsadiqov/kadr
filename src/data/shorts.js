// Full shorts hosted by Blender Studio. YouTube is the alternate player.
export const shorts = [
  {
    id: 'spring', title: 'Spring', year: '2019', minutes: 8, genres: ['Animation', 'Fantasy'],
    videoId: '3d95fb3d-c866-42c8-9db1-fe82f48ccb95', youtube: 'WhWc3b3KhnY',
  },
  {
    id: 'big-buck-bunny', title: 'Big Buck Bunny', year: '2008', minutes: 10, genres: ['Comedy', 'Animation'],
    videoId: 'bf1f3fb5-b119-4f9f-9930-8e20e892b898', youtube: 'aqz-KE-bpKQ',
  },
  {
    id: 'sintel', title: 'Sintel', year: '2010', minutes: 15, genres: ['Fantasy', 'Adventure'],
    cast: 'Halina Reijn, Thom Hoffman',
    videoId: '0eb052d0-fd51-43e6-aa33-ecdbf77a5d40', youtube: 'eRsGyueVLvQ',
  },
  {
    id: 'tears-of-steel', title: 'Tears of Steel', year: '2012', minutes: 12, genres: ['Sci-Fi', 'Action'],
    cast: 'Vanja Rukavina, Denise Rebergen',
    videoId: '8533ea43-4271-4a57-9694-e9d0b35e1aa1', youtube: 'R6MlUcmOul8',
  },
  {
    id: 'sprite-fright', title: 'Sprite Fright', year: '2021', minutes: 11, genres: ['Horror', 'Comedy'],
    cast: 'Valerie LaPointe, Gabriel Bisset-Smith, Homer Todiwala',
    videoId: 'a69d68a5-a0e0-4a80-9d66-49f093c97aaf', youtube: '_cMxraX_5RE',
  },
  {
    id: 'elephants-dream', title: 'Elephants Dream', year: '2006', minutes: 11, genres: ['Animation', 'Sci-Fi'],
    cast: 'Tygo Gernandt, Cas Jansen',
    videoId: 'cccc3e60-0291-4ecc-aa56-39b2e2c7d0d5', youtube: 'TLkA0RELQ1g',
  },
].map(movie => ({
  ...movie,
  poster: '/images/shorts/' + movie.id + '.webp',
  background: '/images/shorts/' + movie.id + '.webp',
  stream: 'https://video.blender.org/object-storage/web_videos/' + movie.videoId + '-720.mp4',
}))
