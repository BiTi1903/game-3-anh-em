import {options} from './closet.js?v=aa91a47e1e9f';
// The species names by permanent pet id. Id 0 is no pet.
export const petNames=options.find(o=>o.slot===32).list;
