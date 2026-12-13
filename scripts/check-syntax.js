// Parses every project JavaScript file with Babel (the same preset Expo uses)
// and fails if any file has a syntax error.
const fs = require('fs');
const path = require('path');
const babel = require('@babel/core');

const root = path.join(__dirname, '..');
const files = ['App.js', 'index.js', 'babel.config.js'];
for (const dir of ['src', 'tests', 'scripts']) {
  (function walk(d) {
    for (const f of fs.readdirSync(path.join(root, d))) {
      const rel = path.join(d, f);
      if (fs.statSync(path.join(root, rel)).isDirectory()) walk(rel);
      else if (f.endsWith('.js')) files.push(rel);
    }
  })(dir);
}

let failed = 0;
for (const f of files) {
  try {
    babel.transformFileSync(path.join(root, f), { presets: ['babel-preset-expo'], babelrc: false, configFile: false });
    console.log(`OK   ${f}`);
  } catch (e) {
    failed++;
    console.log(`FAIL ${f}\n${e.message}`);
  }
}
console.log(`\n${files.length - failed}/${files.length} files parsed without syntax errors`);
process.exit(failed ? 1 : 0);
