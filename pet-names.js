import {options} from './closet.js?v=8acb9f0976c7';
// The species names by permanent pet id. Id 0 is no pet.
export const petNames=options.find(o=>o.slot===32).list;
