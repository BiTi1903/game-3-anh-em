import {options} from './closet.js?v=bed49a3d12c3';
// The species names by permanent pet id. Id 0 is no pet.
export const petNames=options.find(o=>o.slot===32).list;
