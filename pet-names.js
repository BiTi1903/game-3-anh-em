import {options} from './closet.js?v=1b5bb0da84aa';
// The species names by permanent pet id. Id 0 is no pet.
export const petNames=options.find(o=>o.slot===32).list;
