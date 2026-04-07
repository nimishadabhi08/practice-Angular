const fs = require('fs');
const fileName = './language-version.json';
const file = require(fileName);
    
file.hash = new Date().getTime();
    
fs.writeFile(fileName, JSON.stringify(file), function writeJSON(err) {
  if (err) return console.log(err);

  JSON.stringify(file);
});