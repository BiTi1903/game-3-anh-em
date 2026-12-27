import {options} from './closet.js?v=4f4f6e6e7b1d';
// The species names by permanent pet id. Id 0 is no pet.
export const petNames=options.find(o=>o.slot===32).list;
