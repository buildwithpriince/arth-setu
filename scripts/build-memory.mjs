// Joins everyone's notes into one MEMORY.md.
// Run from the project folder: node scripts/build-memory.mjs
import { readFileSync, writeFileSync } from 'node:fs'

const FILES = ['decisions.md', 'prince.md', 'jeet.md', 'shivam.md', 'apurva.md']

const parts = FILES.map((name) => readFileSync(`memory/${name}`, 'utf8').trim())
const intro = '# Project memory\n\n*Created by scripts/build-memory.mjs. Edit the files in memory/ instead.*'

writeFileSync('MEMORY.md', [intro, ...parts].join('\n\n---\n\n') + '\n')
console.log(`Wrote MEMORY.md from ${FILES.length} files`)
