import {options} from './closet.js?v=b2ba2709e64b';
// The species names by permanent pet id. Id 0 is no pet.
export const petNames=options.find(o=>o.slot===32).list;
