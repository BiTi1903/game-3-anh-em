import {options} from './closet.js?v=e1c9aa2a29b9';
// The species names by permanent pet id. Id 0 is no pet.
export const petNames=options.find(o=>o.slot===32).list;
