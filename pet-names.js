import {options} from './closet.js?v=e5adaa8e8d1e';
// The species names by permanent pet id. Id 0 is no pet.
export const petNames=options.find(o=>o.slot===32).list;
