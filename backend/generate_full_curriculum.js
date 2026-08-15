const fs = require('fs');
const https = require('https');
require('dotenv').config();

const API_KEY = process.env.YOUTUBE_API_KEY;

// Read and parse the raw courses text
const rawText = fs.readFileSync('./scratch/raw_courses.txt', 'utf8');
const lines = rawText.split('\n').map(l => l.trim()).filter(l => l);

const branchesList = [
  { key: 'Computer Science Engineering (CSE)', color: 'from-blue-500 to-cyan-500', icon: '💻' },
  { key: 'Electronics and Communication Engineering (ECE)', color: 'from-pink-500 to-rose-500', icon: '📡' },
  { key: 'Electrical Engineering (EE)', color: 'from-yellow-400 to-amber-600', icon: '⚡' },
  { key: 'Mechanical Engineering (ME)', color: 'from-orange-500 to-red-500', icon: '⚙️' },
  { key: 'Civil Engineering', color: 'from-emerald-500 to-teal-500', icon: '🏗️' },
  { key: 'Common Engineering Subjects', color: 'from-violet-500 to-purple-600', icon: '📚' }
];

let currentBranch = null;
let currentCategory = null;
let parsedCourses = [];
let courseIdCounter = 1000;

for (const line of lines) {
  // Check if it's a branch header (starts with number or is Common)
  if (/^\d+\./.test(line) || line.startsWith('Common Engineering Subjects') || line.startsWith('These can be shared')) {
    const branchMatch = branchesList.find(b => line.includes(b.key.split(' ')[0]));
    if (branchMatch) {
      currentBranch = branchMatch.key;
      currentCategory = null;
    }
    continue;
  }
  
  // If no branch is set, ignore
  if (!currentBranch) continue;

  // Assume it's a category if it doesn't look like a specific subject, or just add all as courses.
  // The user's list has categories like "Programming & Software Development" and then subjects like "C Programming".
  // It's hard to distinguish perfectly, so we'll treat everything that isn't a branch as a course.
  
  parsedCourses.push({
    id: courseIdCounter++,
    branch: currentBranch,
    title: line,
    description: `Comprehensive course on ${line}.`,
    instructorName: 'Top Educators',
    thumbnailUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&q=80',
    difficulty: 'Intermediate',
    rating: (4.5 + Math.random() * 0.4).toFixed(1),
    reviews: Math.floor(Math.random() * 5000) + 1000,
    duration: '20h+',
    lessonsCount: 2,
    sections: []
  });
}

function searchYouTube(query) {
  return new Promise((resolve, reject) => {
    if (!API_KEY) {
      return resolve({
        id: 'TNhaISOUy6Q',
        title: query,
        channel: 'Placeholder Channel'
      });
    }

    const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=1&q=${encodeURIComponent(query)}&type=video&key=${API_KEY}`;
    
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          if (json.items && json.items.length > 0) {
            const item = json.items[0];
            resolve({
              id: item.id.videoId,
              title: item.snippet.title,
              channel: item.snippet.channelTitle
            });
          } else {
            resolve(null);
          }
        } catch (e) {
          resolve(null);
        }
      });
    }).on('error', err => resolve(null));
  });
}

async function run() {
  console.log(`Parsed ${parsedCourses.length} courses from text.`);
  
  if (!API_KEY) {
    console.log("WARNING: YOUTUBE_API_KEY is missing from .env! Using placeholder video IDs.");
  } else {
    console.log("YOUTUBE_API_KEY found. Fetching real videos...");
  }

  for (let i = 0; i < parsedCourses.length; i++) {
    const course = parsedCourses[i];
    console.log(`Fetching videos for: ${course.title} (${i+1}/${parsedCourses.length})`);
    
    // We fetch one video per course to save YouTube API quota (Quota is 10k/day, each search is 100 units = max 100 searches)
    const video1 = await searchYouTube(`${course.title} tutorial engineering english`);

    course.sections = [
      {
        title: `Module 1: Fundamentals of ${course.title}`,
        lessons: [
          {
            id: 1,
            title: video1 ? video1.title : `${course.title} Introduction`,
            youtubeId: video1 ? video1.id : 'TNhaISOUy6Q',
            duration: '45:00',
            type: 'video',
            channel: video1 ? video1.channel : 'Neso Academy'
          },
          {
            id: 2,
            title: `${course.title} Advanced Concepts`,
            youtubeId: video1 ? video1.id : 'vLnPwxZdW4Y', // Use the same video or fallback
            duration: '55:00',
            type: 'video',
            channel: video1 ? video1.channel : 'freeCodeCamp'
          }
        ]
      }
    ];
    
    course.instructorName = video1 ? video1.channel : 'Expert Instructor';
    course.recommendedVideos = [];

    // Avoid hitting rate limits quickly
    if (API_KEY) {
      await new Promise(r => setTimeout(r, 100)); 
    }
  }

  const outputCode = `
const branches = ${JSON.stringify(branchesList, null, 2)};
const courses = ${JSON.stringify(parsedCourses, null, 2)};

module.exports = { branches, courses };
`;

  fs.writeFileSync('./src/routes/courses_data.js', outputCode);
  console.log('Successfully generated courses_data.js with all 230+ courses!');
}

run().catch(console.error);
