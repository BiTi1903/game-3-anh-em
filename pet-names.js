import {options} from './closet.js?v=87f95fef1d42';
// The species names by permanent pet id. Id 0 is no pet.
export const petNames=options.find(o=>o.slot===32).list;
