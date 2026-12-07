// Checks that style rules in every CSS file under src/ are sorted alphabetically by their
// whole selector list, case-insensitively by character code, independently inside each block.
// Usage: node scripts/checks/css-order.mjs
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

function cssFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return cssFiles(path);
    return entry.name.endsWith('.css') ? [path] : [];
  });
}

const problems = [];

for (const file of cssFiles('src')) {
  const css = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const blocks = [{ selectors: [], keyframes: false }];
  let prelude = '';
  const check = ({ selectors }) => {
    for (let index = 1; index < selectors.length; index++) {
      if (selectors[index - 1] > selectors[index]) {
        problems.push(`${file}: "${selectors[index]}" must come before "${selectors[index - 1]}"`);
      }
    }
  };
  for (const char of css) {
    if (char === '{') {
      const text = prelude.trim().replace(/\s+/g, ' ');
      const parent = blocks.at(-1);
      if (!text.startsWith('@') && !parent.keyframes) parent.selectors.push(text.toLowerCase());
      blocks.push({ selectors: [], keyframes: text.startsWith('@keyframes') });
      prelude = '';
    } else if (char === '}') {
      check(blocks.pop());
      prelude = '';
    } else if (char === ';') {
      prelude = '';
    } else {
      prelude += char;
    }
  }
  check(blocks.pop());
}

if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('CSS rule order OK');
