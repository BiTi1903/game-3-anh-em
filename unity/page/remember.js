// Stands in for public/remember.js inside the app: what the page keeps lies in a folder that only the app itself can
// read, so the session of seven days needs no key of its own. The password is never kept, and the server asks for the
// session every time.
const marker='anh3.remember.v1',place='anh3.signin.current';
export function remembered(){return localStorage.getItem(marker)==='yes';}
export async function forget(){localStorage.removeItem(marker);localStorage.removeItem(place);}
export async function remember(account,session){localStorage.setItem(place,JSON.stringify({account,session}));localStorage.setItem(marker,'yes');}
export async function recalled(){const kept=localStorage.getItem(place);if(!kept)throw new Error('no session');return JSON.parse(kept);}
