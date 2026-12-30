import {options} from './closet.js?v=f31e3864b624';
// The species names by permanent pet id. Id 0 is no pet.
export const petNames=options.find(o=>o.slot===32).list;
