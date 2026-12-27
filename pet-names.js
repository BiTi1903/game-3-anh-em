import {options} from './closet.js?v=a00b401ecc4b';
// The species names by permanent pet id. Id 0 is no pet.
export const petNames=options.find(o=>o.slot===32).list;
