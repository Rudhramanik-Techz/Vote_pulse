const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'src');

const replacements = [
  { match: /#1A73E8/gi, replace: 'var(--accent)' },
  { match: /color:\s*['"]#0D47A1['"]/gi, replace: "color: 'var(--text-primary)'" },
  { match: /background:\s*['"]#0D47A1['"]/gi, replace: "background: 'var(--surface-2)'" },
  { match: /#0D47A1/gi, replace: 'var(--text-primary)' }, // catch remaining
  { match: /#F0F4FF/gi, replace: 'var(--off-white)' },
  { match: /#f5f5f5/gi, replace: 'var(--off-white)' },
  { match: /#E0E7FF/gi, replace: 'var(--border)' },
  { match: /#e6eefc/gi, replace: 'var(--border)' },
  { match: /#667085/gi, replace: 'var(--text-secondary)' },
  { match: /#1a1a2e/gi, replace: 'var(--text-primary)' },
  { match: /#f9fbff/gi, replace: 'var(--surface)' },
  { match: /#e5e7eb/gi, replace: 'var(--surface-2)' },
  { match: /#ef4444/gi, replace: 'var(--danger)' },
  { match: /fontFamily:\s*['"]inherit['"]/gi, replace: "fontFamily: 'var(--font-sans)'" },
  { match: /borderRadius:\s*12/gi, replace: "borderRadius: 'var(--radius-md)'" },
  { match: /borderRadius:\s*8/gi, replace: "borderRadius: 'var(--radius-sm)'" },
  { match: /borderRadius:\s*16/gi, replace: "borderRadius: 'var(--radius-lg)'" }
];

function processDir(directory) {
  const files = fs.readdirSync(directory);
  for (const file of files) {
    const fullPath = path.join(directory, file);
    if (fs.statSync(fullPath).isDirectory()) {
      processDir(fullPath);
    } else if (fullPath.endsWith('.jsx') || fullPath.endsWith('.js')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      let original = content;
      for (const r of replacements) {
        content = content.replace(r.match, r.replace);
      }
      if (content !== original) {
        fs.writeFileSync(fullPath, content);
        console.log(`Updated ${fullPath}`);
      }
    }
  }
}

processDir(dir);
