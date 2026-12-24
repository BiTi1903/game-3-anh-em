import {options} from './closet.js?v=dc23552b4c5a';
// The species names by permanent pet id. Id 0 is no pet.
export const petNames=options.find(o=>o.slot===32).list;
