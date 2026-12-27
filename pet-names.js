import {options} from './closet.js?v=9d4e44d18f06';
// The species names by permanent pet id. Id 0 is no pet.
export const petNames=options.find(o=>o.slot===32).list;
