// Small illustrations stay readable without emoji fonts.
const happy='<circle cx="14" cy="15" r="11" fill="#ffd4a3"/><path d="M10 13v2m8-2v2m-7 4q3 3 6 0"/><path d="M7 17h1m12 0h1" stroke="#ff818b" stroke-width="3"/>';
const hair='<path d="M3 15C0 6 7 1 14 2c9-1 13 6 11 15l-4-6-3 1-2-5Q11 13 5 12Z" fill="#914634"/><path d="M7 7l4-2" stroke="#ffe4bb"/>';
const shirt='<path d="M9 3L2 8l3 7 3-1-1 11h14l-1-11 3 1 3-7-7-5Z" fill="#ff8498"/><path d="M10 3q4 8 8 0Z" fill="white"/><path d="M14 12c-5-5-8 2 0 7 8-5 5-12 0-7" fill="#ffdf56" stroke-width="1.2"/>';
const art={
 sprout:'<path fill="#73d596" d="M14 20Q2 20 2 7q11 0 12 10Q14 3 26 3q0 13-12 14v7"/><path fill="#f6b475" d="M4 20h20l-3 6H7z"/>',
 pet:'<g fill="#fff6db"><ellipse cx="4" cy="11" rx="3" ry="4"/><ellipse cx="10" cy="6" rx="3.2" ry="4.5"/><ellipse cx="18" cy="6" rx="3.2" ry="4.5"/><ellipse cx="24" cy="11" rx="3" ry="4"/><path d="M4 21q0-3 4-6 6-7 12 0 8 6 1 10-3 1-7-1-10 4-10-3Z"/></g><path fill="#ff7085" d="M14 22q-7-5-3-6 2-1 3 1 2-3 4 0 1 2-4 5Z"/>',
 pose:'<path d="M3 6l8 7 11-8M12 14l2 5m-6 7 6-7 7 5" stroke-width="5"/><path d="M3 6l8 7 11-8M12 14l2 5m-6 7 6-7 7 5" stroke="#ffdb8e" stroke-width="2.6"/><circle cx="11.5" cy="6" r="4.5" fill="#fff4d6"/><path fill="#ffed4f" stroke-width="1.2" d="m23 10 1.3 3.7L28 15l-3.7 1.3L23 20l-1.3-3.7L18 15l3.7-1.3Z"/>',
 aim:'<circle fill="#ff747f" cx="14" cy="14" r="11"/><circle fill="white" cx="14" cy="14" r="7"/><circle fill="#ffd655" cx="14" cy="14" r="3"/><path d="M14 1v6m0 14v6M1 14h6m14 0h6"/>',
 muzzle:'<path fill="#ffd655" d="m16 1 3 7 8-2-5 7 5 6-8-1-3 8-2-8-3-1V9l3-1Z"/><path fill="#7bb8d6" d="M1 9h10v9H1z"/><path d="M5 9v9"/><circle cx="17" cy="13.5" r="2.6" fill="#fff6cf"/>',
 laser:'<path fill="#5d7f9a" d="M1 9h12v10H1z"/><path d="M5 9V6h5v3"/><path d="M13 14h13" stroke="#f0384f" stroke-width="3.4"/><circle cx="24" cy="14" r="3" fill="#ff8a96"/>',
 charm:'<path d="M14 1v5"/><circle cx="14" cy="7" r="2.4" fill="#ffd655"/><path fill="#79dff2" d="M8 11h12l5 5-11 11L3 16Z"/><path fill="#c9f7ff" stroke="none" d="M9 12h5l-4 5H5z"/><path d="M3 16h22M10 16l4 10 4-10"/>',
 quest:'<rect x="5" y="4" width="18" height="22" rx="3" fill="#fff9dc"/><rect x="9" y="1" width="10" height="6" rx="2" fill="#ffc23c"/><path stroke="#069e72" stroke-width="3" d="m9 16 3 3 7-8"/>',
 cook:'<path fill="white" d="M6 15C-2 14 0 4 8 5q6-8 12 0C28 4 30 14 22 15v10H6Z"/><path fill="#ff9680" d="M6 19h16v6H6z"/><path d="m10 11 1 4m7-4-1 4"/>',
 maze:'<rect x="2" y="2" width="24" height="24" rx="6" fill="#58c988"/><path stroke="#fff9ad" stroke-width="3" d="M1 13h7v6h6V8H8m13-4v9h-2v7h8"/>',
 size:'<path fill="#ffe287" d="M17 2h8v24h-8z"/><path d="M17 7h4m-4 5h2m-2 5h4m-4 5h2"/><circle fill="#ffb799" cx="8" cy="8" r="4"/><path d="M4 16q4-5 8 0l2 5h-3v5H5v-5H2Z" fill="#77deff"/>',
 skin:'<path fill="#fff2cd" d="M3 15C3 6 10 2 17 3c10 1 12 13 6 15-3 1-6-2-7 0-1 2 3 5 0 7-7 3-13-4-13-10Z"/><g stroke="none"><circle cx="8" cy="13" r="2.8" fill="#86412a"/><circle cx="14" cy="8" r="2.8" fill="#d08154"/><circle cx="21" cy="11" r="3" fill="#ffbe9a"/><circle cx="10" cy="20" r="3" fill="#eda173"/></g>',
 hair:happy+hair,face:happy,shirt,
 pants:'<path fill="#5ab2fa" d="M6 3h16l3 20-9 2-2-12-2 12-9-2Z"/><path d="M6 7h16M5 12q5 1 6-5m6 0q1 6 6 5"/><path stroke="#ffde74" d="M6 21l4 1m8 0 4-1"/>',
 shoes:'<path fill="#53d2b0" d="M4 7q5 6 9-2l6 8 6 2v6H3Z"/><path d="M3 19h22v4H3z" fill="#fff"/><path d="M13 10l-2 2m6 1-2 2" stroke="white"/>',
 extra:'<path fill="#ffc154" d="m14 2 3 9 7-5-3 15H7L4 6l7 5Z"/><path d="M7 21h14v4H7z" fill="#ff8b6f"/><circle cx="14" cy="15" r="2" fill="#fc769d"/>',
 glove:'<path fill="#ff8498" d="M8 21 4 14q0-4 4-3l3 3V6q0-3 2.5-3T16 6q0-3 2.5-3T21 6q0-1.5 1.8-1.5T24.5 7v8q0 4-3 6v1H8Z"/><path fill="#fff6dc" d="M7 21h15v5H7z"/>',
 nail:'<path fill="#ffd4a3" d="M8 26V12q0-9 6-9t6 9v14Z"/><path fill="#f0518a" d="M10 12q0-7 4-7t4 7v2q-4 3-8 0Z"/><path d="M12.5 8v3" stroke="#fff"/><path d="M10 20h8"/>',
 bomb:'<circle fill="#4a3f86" cx="12" cy="17" r="9"/><path d="M18 10q1-7 6-5"/><circle fill="#ffd655" cx="24" cy="5" r="2.6"/><path d="M7 15q1-4 5-4" stroke="#fff"/>',
 medal:'<path fill="#70b7ff" d="M8 2h5l3 8-4 2Zm12 0h-5l-3 8 4 2Z"/><circle cx="14" cy="18" r="7.5" fill="#ffd257"/><path fill="#fff6dc" stroke="none" d="m14 13.5 1.3 3 3.2.3-2.4 2.1.7 3.1-2.8-1.7-2.8 1.7.7-3.1-2.4-2.1 3.2-.3Z"/>',
 spark:'<path fill="#ffd655" d="M14 2q1.5 9 11 12-9.5 3-11 12-1.5-9-11-12 9.5-3 11-12Z"/><path d="M23 3v4m-2-2h4"/>',
 pad:'<path fill="#9b86f0" d="M9 7h10c5 0 7 6 7 11 0 5-5 5-7 1l-1-2h-8l-1 2c-2 4-7 4-7-1C2 13 4 7 9 7Z"/><path d="M9.5 10v5M7 12.5h5" stroke="#fff6dc" stroke-width="2.4"/><g stroke="none"><circle cx="18" cy="11" r="1.7" fill="#ffd655"/><circle cx="21" cy="14" r="1.7" fill="#ff8fa3"/></g>',
 boy:happy+hair,
 girl:'<g fill="#8f4530"><circle cx="6" cy="8" r="5"/><circle cx="22" cy="8" r="5"/></g>'+happy+hair+'<path fill="#ff779b" d="m17 4 6-3v8l-6-3-5 3V1Z"/>',
 front:happy+hair,
 back:'<circle cx="14" cy="14" r="11" fill="#975439"/><path d="M7 21q5-2 7-6l3 5 3-1" stroke="#673521"/><path d="M7 9q3-4 6-4" stroke="#ffd5a4"/>'
};
const paths={
 show:'M2 14Q14-3 26 14Q14 31 2 14ZM18 14a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 hide:'M4 4l20 20M10 7q9-3 16 7l-3 4M5 10l-3 4q8 11 17 6',
 key:'M14 9a6 6 0 1 0 0 10 6 6 0 0 0 0-10ZM16 14h10m-3 0v5m-4-5v3',
 enter:'M10 4h11q4 0 4 4v12q0 4-4 4H10M2 14h15m-6-6 6 6-6 6',
 add:'M12 3a5 5 0 1 0 .1 0M2 24v-3q0-5 8-5h3m8-4v12m-6-6h12',
 prev:'M23 14H5l8-8m-8 8 8 8',next:'M4 14h19l-8-8m8 8-8 8',
 turnL:'M3 14a11 6 0 1 1 6 5M3 7v7h7',
 turnR:'M25 14a11 6 0 1 0-6 5M25 7v7h-7',
 zoom:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0m-2 6 7 7M8 12h8m-4-4v8',
 shrink:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0m-2 6 7 7M8 12h8',
 top:'M4 18a10 5 0 1 0 20 0q0-3-5-4M9 14q-5 1-5 4m10-1V3m-5 5 5-5 5 5',
 lock:'M5 12h18v13H5zM8 12V8a6 6 0 0 1 12 0v4M14 17v3'
};
export const symbol=k=>'<svg aria-hidden="true" class="symbol" viewBox="0 0 28 28" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="'+(art[k]?'#412b47':'currentColor')+'" stroke-width="'+(art[k]?1.7:2.4)+'">'+(art[k]||'<path d="'+paths[k]+'"/>')+'</svg>';
