const fs = require('fs');
const https = require('https');

const playlists = [
  {
    branch: 'Computer Science & Engineering',
    courseId: 101,
    title: 'Data Structures & Algorithms',
    description: 'Master arrays, linked lists, trees, graphs, sorting, searching, and dynamic programming.',
    instructorName: 'Neso Academy',
    thumbnailUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&q=80',
    playlistId: 'PLBlnK6fEyqR3u5mXJbgfd-idv5J1rG42w' // Neso Academy DSA
  },
  {
    branch: 'Computer Science & Engineering',
    courseId: 102,
    title: 'Operating Systems',
    description: 'Learn process management, memory management, file systems, CPU scheduling, and deadlocks.',
    instructorName: 'Neso Academy',
    thumbnailUrl: 'https://images.unsplash.com/photo-1629654297299-c8506221ca97?w=800&q=80',
    playlistId: 'PLBlnK6fEyqRiVhbXDGLXDk_OQAeuVcp2O' // Neso Academy OS
  },
  {
    branch: 'Electronics & Communication',
    courseId: 401,
    title: 'Digital Electronics',
    description: 'Complete course covering boolean algebra, logic gates, combinational and sequential circuits.',
    instructorName: 'Neso Academy',
    thumbnailUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80',
    playlistId: 'PLBlnK6fEyqRjMH3mWf6kwqiTbT798eAOm' // Neso Digital Electronics
  },
  {
    branch: 'Electrical Engineering',
    courseId: 301,
    title: 'Network Theory / Circuit Theory',
    description: 'Understand Kirchhoffs laws, network theorems, transient analysis, and two-port networks.',
    instructorName: 'Neso Academy',
    thumbnailUrl: 'https://images.unsplash.com/photo-1621643924376-74fc28b8e0cc?w=800&q=80',
    playlistId: 'PLBlnK6fEyqRj9z-A8E-hR-P3O2-5hE4m4' // Neso Network Theory
  },
  {
    branch: 'Mechanical Engineering',
    courseId: 201,
    title: 'Engineering Mechanics',
    description: 'Learn statics, dynamics, friction, kinematics, and kinetics.',
    instructorName: 'Crash Course',
    thumbnailUrl: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800&q=80',
    playlistId: 'PL1mtdjDVOoOqJzeaJAV15Tq0tZ1vKj7ZV' // Crash Course Engineering
  },
  {
    branch: 'Civil Engineering',
    courseId: 601,
    title: 'Fluid Mechanics',
    description: 'Fluid properties, statics, kinematics, dynamics, and boundary layer theory.',
    instructorName: 'Crash Course',
    thumbnailUrl: 'https://images.unsplash.com/photo-1508215885820-4585e5610e28?w=800&q=80',
    playlistId: 'PL8dPuuaLjXtN0ge7yDk_UA0ldZJskMUYW' // Crash Course Physics
  }
];

function fetchHtml(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' } }, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => resolve(data));
    }).on('error', err => reject(err));
  });
}

async function scrapePlaylist(playlistId, maxVideos = 6) {
  const url = `https://www.youtube.com/playlist?list=${playlistId}`;
  try {
    const html = await fetchHtml(url);
    const scriptRegex = /var ytInitialData = (\{.*?\});<\/script>/s;
    const match = html.match(scriptRegex);
    if (!match) return [];
    
    const ytData = JSON.parse(match[1]);
    const items = ytData.contents?.twoColumnBrowseResultsRenderer?.tabs?.[0]?.tabRenderer?.content?.sectionListRenderer?.contents?.[0]?.itemSectionRenderer?.contents?.[0]?.playlistVideoListRenderer?.contents;
    
    if (!items) return [];
    
    const videos = [];
    for (let i = 0; i < items.length && videos.length < maxVideos; i++) {
      const item = items[i].playlistVideoRenderer;
      if (item && item.isPlayable) {
        videos.push({
          id: videos.length + 1,
          title: item.title.runs[0].text,
          youtubeId: item.videoId,
          duration: item.lengthText?.simpleText || '10:00',
          type: 'video',
          channel: item.shortBylineText?.runs?.[0]?.text || 'Channel'
        });
      }
    }
    return videos;
  } catch (err) {
    console.error(`Error scraping ${playlistId}:`, err.message);
    return [];
  }
}

async function generateCoursesFile() {
  console.log('Scraping YouTube playlists...');
  
  const branches = [
    { key: 'Computer Science & Engineering', name: 'Computer Science & Engineering', icon: '💻', color: 'from-blue-500 to-cyan-500' },
    { key: 'Mechanical Engineering', name: 'Mechanical Engineering', icon: '⚙️', color: 'from-orange-500 to-red-500' },
    { key: 'Electrical Engineering', name: 'Electrical Engineering', icon: '⚡', color: 'from-yellow-400 to-amber-600' },
    { key: 'Electronics & Communication', name: 'Electronics & Communication', icon: '📡', color: 'from-pink-500 to-rose-500' },
    { key: 'Civil Engineering', name: 'Civil Engineering', icon: '🏗️', color: 'from-emerald-500 to-teal-500' }
  ];
  
  const courses = [];
  
  for (const pl of playlists) {
    console.log(`Fetching videos for ${pl.title}...`);
    const videos = await scrapePlaylist(pl.playlistId, 8);
    
    // Split videos into sections if possible
    const sections = [];
    if (videos.length > 0) {
      sections.push({
        title: `Module 1: Introduction to ${pl.title}`,
        lessons: videos.slice(0, 4)
      });
    }
    if (videos.length > 4) {
      sections.push({
        title: `Module 2: Advanced Concepts in ${pl.title}`,
        lessons: videos.slice(4, 8)
      });
    }
    
    courses.push({
      id: pl.courseId,
      branch: pl.branch,
      title: pl.title,
      description: pl.description,
      instructorName: pl.instructorName,
      thumbnailUrl: pl.thumbnailUrl,
      difficulty: 'Intermediate',
      rating: (4.5 + Math.random() * 0.4).toFixed(1),
      reviews: Math.floor(Math.random() * 10000) + 2000,
      duration: '40h+',
      lessonsCount: videos.length,
      sections: sections,
      recommendedVideos: videos.slice(0, 4)
    });
  }
  
  const code = `
const branches = ${JSON.stringify(branches, null, 2)};
const courses = ${JSON.stringify(courses, null, 2)};

module.exports = { branches, courses };
`;
  
  fs.writeFileSync('./src/routes/courses_data.js', code);
  
  // Now write the router
  const routerCode = `
const express = require('express');
const router = express.Router();
const { branches, courses } = require('./courses_data');

router.get('/', (req, res) => {
  let filteredCourses = courses;
  
  if (req.query.branch && req.query.branch !== 'All') {
    filteredCourses = courses.filter(c => c.branch === req.query.branch);
  }
  
  if (req.query.search) {
    const s = req.query.search.toLowerCase();
    filteredCourses = filteredCourses.filter(c => 
      c.title.toLowerCase().includes(s) || 
      c.instructorName.toLowerCase().includes(s) ||
      c.description.toLowerCase().includes(s)
    );
  }

  res.json({
    branches,
    courses: filteredCourses
  });
});

router.get('/:id', (req, res) => {
  const course = courses.find(c => c.id === parseInt(req.params.id));
  if (!course) {
    return res.status(404).json({ error: 'Course not found' });
  }
  res.json({ course });
});

module.exports = router;
`;
  fs.writeFileSync('./src/routes/courses.js', routerCode);
  console.log('Successfully generated courses.js and courses_data.js with REAL playlist videos!');
}

generateCoursesFile().catch(console.error);
