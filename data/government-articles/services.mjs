// Reads services.md, the articles about the armed forces and other security services.
// Same format as the other articles; its sources and photos are in service-sources.mjs and service-photos.json.
import fs from 'node:fs';
import {parse} from '../people-articles/index.mjs';
import {sources,read} from './service-sources.mjs';
export {sources,read};
const at=f=>new URL('./'+f,import.meta.url);
export const photos=JSON.parse(fs.readFileSync(at('service-photos.json'),'utf8'));
export const articles=fs.readFileSync(at('services.md'),'utf8').replace(/\r/g,'').split(/\n(?=# )/).map(parse);
