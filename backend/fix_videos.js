const fs = require('fs');

const validIds = [
  '8hly31xKli0', // freeCodeCamp DSA
  'rfscVS0vtbw', // freeCodeCamp Python
  'zOjov-2OZ0E', // CS50
  'vLnPwxZdW4Y', // freeCodeCamp C++
  'mXmCngqYw8I', // Crash Course Physics Thermodynamics
  'GqtUWyDR1fg', // Crash Course Chem
  'HXV3zeQKqGY', // freeCodeCamp SQL
  'NWONeJKn6kc', // freeCodeCamp ML
  'J0OvDNmAWNw', // found DSA
  'h7tQ4u56njY', // found arrays
  'tieJj7mbs9w', // found linked lists
  'eKJrXBCRuNQ', // found trees
  'N2P7w22tN9c'  // found graphs
];

let currentIndex = 0;

function getNextId() {
  const id = validIds[currentIndex];
  currentIndex = (currentIndex + 1) % validIds.length;
  return id;
}

const code = fs.readFileSync('./src/routes/courses.js', 'utf8');

const newCode = code.replace(/youtubeId:\s*'([^']+)'/g, (match, currentId) => {
  return `youtubeId: '${getNextId()}'`;
});

fs.writeFileSync('./src/routes/courses.js', newCode);
console.log('Successfully replaced all youtubeIds with valid embeddable videos.');
