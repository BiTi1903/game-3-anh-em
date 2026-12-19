const leaves='<path fill="#94e542" d="M32 36Q-5 39 7 13Q31 11 32 36Z"/><path fill="#4acb6c" d="M32 36Q63 36 56 7Q31 6 32 36Z"/><path stroke="#247859" fill="none" d="M32 53V34L16 20M33 34L49 16"/>';
const fruit=[
 '<path fill="#ff9231" d="M13 30Q11 19 27 20L47 25Q56 29 44 41L19 60Q13 64 13 52Z"/><path d="M14 35l10 3M33 45l4 1M32 24q-18-7-5-16l8 9q5-24 12-8l-4 10q22-7 11 6l-14 4Z" fill="#9cdb46"/>',
 '<path fill="#fa4f67" d="M9 32Q5 9 32 18Q62 10 54 37Q30 85 9 32Z"/><path fill="#58cd58" d="M32 13Q17 0 18 15L8 22L24 21L31 30L39 21L55 22L44 14Q46 2 32 13Z"/><path stroke="#ffe591" d="M19 29v3m25-4v3m-15 6v3m10 1v2m-9 6v2"/>',
 '<path fill="#80bc41" d="M27 22Q46 8 30 4H39Q51 15 35 26Z"/><g fill="#ff9d24"><ellipse cx="19" cy="37" rx="15" ry="18"/><ellipse cx="45" cy="37" rx="15" ry="18"/><ellipse fill="#ffca3c" cx="32" cy="38" rx="13" ry="20"/></g>',
 '<ellipse fill="#ffcc31" cx="33" cy="32" rx="17" ry="27"/><path stroke="#e98a17" d="M28 10v35m10-34v34M18 19h29M17 29h31"/><path fill="#88de46" d="M31 60Q5 54 6 23Q23 27 32 51Q37 31 58 25Q52 59 31 60Z"/>',
 '<path fill="#69d764" d="M31 22Q8 18 13 4Q32 5 31 22L40 3L43 11Z"/><g fill="#a57afb">'+[[31,51],[23,39],[43,39],[16,25],[48,25],[32,27]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="10"/>').join('')+'</g>',
 '<path fill="#ff569b" d="M32 6Q65 28 49 50Q32 69 14 49Q3 28 32 6Z"/><path fill="#a6e147" d="M32 25L19 10L30 12L34 3L37 14L47 8ZM23 42L7 25L21 31ZM42 46L41 33L56 26Z"/>'
];
const egg='<path fill="#ffecb0" d="M10 37C10 20 23 4 32 4S54 20 54 37Q54 59 32 59T10 37Z"/><path fill="#ad6cf4" d="M11 36L22 24L33 35L44 24L54 35L52 45L43 36L32 48L22 37L12 45Z"/><ellipse cx="27" cy="17" rx="5" ry="7" fill="white" stroke="none"/>';
const drawings={leaves,egg};
export function art(id){
 return '<svg aria-hidden="true" viewBox="0 0 64 64" stroke="#573b50" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">'+(drawings[id]||fruit[id])+'</svg>'
}
