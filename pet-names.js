import {options} from './closet.js?v=a7523f7c1f2f';
// The species names by permanent pet id. Id 0 is no pet.
export const petNames=options.find(o=>o.slot===32).list;
