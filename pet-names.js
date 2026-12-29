import {options} from './closet.js?v=290123f9e3ab';
// The species names by permanent pet id. Id 0 is no pet.
export const petNames=options.find(o=>o.slot===32).list;
