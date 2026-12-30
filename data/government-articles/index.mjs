// Reads the articles about office holders on the Government page: leaders.md, cabinet.md and ministers.md.
// The format is the one explained at the top of data/people-articles/index.mjs.
// face: object-position | point to zoom in on | zoom, for a photo where the face is small on the button (display only)
import fs from 'node:fs';
import {parse} from '../people-articles/index.mjs';
import {sources,read} from './sources.mjs';
export {sources,read};
const at=f=>new URL('./'+f,import.meta.url);
export const photos=JSON.parse(fs.readFileSync(at('photos.json'),'utf8'));
export const articles=['leaders','cabinet','ministers'].flatMap(f=>fs.readFileSync(at(f+'.md'),'utf8').replace(/\r/g,'').split(/\n(?=# )/).map(parse));
