import {options} from './closet.js?v=59cacf65c303';
// The species names by permanent pet id. Id 0 is no pet.
export const petNames=options.find(o=>o.slot===32).list;
