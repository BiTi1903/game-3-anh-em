import {options} from './closet.js?v=e7a23cc4ad7c';
// The species names by permanent pet id. Id 0 is no pet.
export const petNames=options.find(o=>o.slot===32).list;
