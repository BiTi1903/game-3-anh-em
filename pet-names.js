import {options} from './closet.js?v=7f1d1e8618df';
// The species names by permanent pet id. Id 0 is no pet.
export const petNames=options.find(o=>o.slot===32).list;
