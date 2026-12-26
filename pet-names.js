import {options} from './closet.js?v=df760cc5ab3e';
// The species names by permanent pet id. Id 0 is no pet.
export const petNames=options.find(o=>o.slot===32).list;
