const fs = require('fs');
const path = require('path');
const config = require('./config');

const FILE = path.join(config.dataDir, 'suppression.json');
let set = new Set();

function load() {
  try {
    if (fs.existsSync(FILE)) set = new Set(JSON.parse(fs.readFileSync(FILE, 'utf8')));
  } catch (e) {
    set = new Set();
  }
  return set;
}

function save() {
  fs.mkdirSync(config.dataDir, { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify([...set], null, 2));
}

function isBlocked(email) {
  return set.has(String(email).toLowerCase());
}

function block(email) {
  const e = String(email).toLowerCase();
  if (!set.has(e)) {
    set.add(e);
    save();
  }
}

module.exports = { load, isBlocked, block };
