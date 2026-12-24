import {options} from './closet.js?v=95d112bd134e';
// The species names by permanent pet id. Id 0 is no pet.
export const petNames=options.find(o=>o.slot===32).list;
