import fs from 'node:fs';
import first from './first.mjs';
import later from './later.mjs';
export {sources,read} from './sources.mjs';
export const articles=[...first,...later];
export const photos=JSON.parse(fs.readFileSync(new URL('./photos.json',import.meta.url),'utf8'));
