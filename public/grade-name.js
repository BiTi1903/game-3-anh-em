// The name of a pet or fish wears the colour of its rank: green, purple,
// yellow, red, and five colours for the highest. The colours are in touch.css.
// `lit` picks the bright set for names on a dark panel.
export const gradeName=(rank,name,lit=false)=>'<span class="eggName'+(lit?' lit':'')+'" data-grade="'+rank+'">'+name+'</span>';
