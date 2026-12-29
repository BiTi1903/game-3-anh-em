import {options} from './closet.js?v=eb3d18c27d5d';
// The species names by permanent pet id. Id 0 is no pet.
export const petNames=options.find(o=>o.slot===32).list;
