const fs = require('fs');
const path = require('path');

const usersFile = path.join(__dirname, 'users.json');

function readUsers() {
  if (!fs.existsSync(usersFile)) return [];
  const content = fs.readFileSync(usersFile, 'utf8');
  if (!content.trim()) return [];
  return JSON.parse(content);
}

function writeUsers(users) {
  const temporaryFile = `${usersFile}.tmp`;
  fs.writeFileSync(temporaryFile, JSON.stringify(users, null, 2), 'utf8');
  fs.renameSync(temporaryFile, usersFile);
}

module.exports = { readUsers, writeUsers };
