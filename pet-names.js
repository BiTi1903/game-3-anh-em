import {options} from './closet.js?v=e3a51b7bd72d';
// The species names by permanent pet id. Id 0 is no pet.
export const petNames=options.find(o=>o.slot===32).list;
