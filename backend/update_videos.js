const fs = require('fs');
const https = require('https');

async function searchYoutube(query) {
  return new Promise((resolve, reject) => {
    const url = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(query);
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        let match = data.match(/watch\?v=([a-zA-Z0-9_-]{11})/);
        if (!match) {
           match = data.match(/"videoId":"([a-zA-Z0-9_-]{11})"/);
        }
        if (match) {
          resolve(match[1]);
        } else {
          resolve(null);
        }
      });
    }).on('error', err => reject(err));
  });
}

async function run() {
  const code = fs.readFileSync('./src/routes/courses.js', 'utf8');
  
  let newCode = code;
  const regex = /title:\s*'([^']+)',.*?youtubeId:\s*'([^']+)'/g;
  
  let match;
  const updates = [];
  while ((match = regex.exec(code)) !== null) {
    updates.push({
      fullMatch: match[0],
      title: match[1],
      oldId: match[2]
    });
  }
  
  console.log(`Found ${updates.length} videos to verify/update.`);
  
  for (let i = 0; i < updates.length; i++) {
    const item = updates[i];
    console.log(`Searching for: ${item.title}`);
    const newId = await searchYoutube(item.title + ' engineering full course');
    if (newId) {
      console.log(`  Found: ${newId} (replacing ${item.oldId})`);
      const newString = item.fullMatch.replace(item.oldId, newId);
      newCode = newCode.replace(item.fullMatch, newString);
    } else {
        console.log(`  Not found for: ${item.title}`);
    }
    // Delay to avoid rate limits
    await new Promise(r => setTimeout(r, 500));
  }
  
  fs.writeFileSync('./src/routes/courses.js', newCode);
  console.log('Done updating courses.js');
}

run().catch(console.error);
