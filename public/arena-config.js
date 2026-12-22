// The maps still in the game. Rooms, saves and older clients name a map by its
// number, so a map keeps its number and a removed one is never used again.
export const arenaNames={0:'Đảo Bí Ẩn',3:'Vườn Đào',4:'Băng Trôi',6:'Đêm Sao'};
export const arenaMaps=Object.keys(arenaNames).map(Number);
export const bloomMapIds=[0,2,6,7,9,17];
// Rooms can only share the first three gardens.
export const mazeLevels=[1,2,3,5,9,10],sharedGardens=3;
// Bom Hoa sends its map plus one. Zero or nothing means a shooting match.
export const mapOpen=(arena,boom)=>boom?bloomMapIds.includes(boom-1):arenaMaps.includes(arena);
export const gunStats=([d=0,s=0,m=0]=[])=>({damage:2,reload:(12-d)/10,delay:.2-.018*s,mag:16+4*m});

export const unit=1/28,shotY=1.63;
export const coverHeight=index=>2.28+(index%3)*.21;
export const themes={
 // zenith, haze, ground, cover, alternating cover, railing, distant islands
 0:['#148aff','#b9f4ff','#f3d3a0',0x0baed7,0xff7153,0x1374a2,0x4abda4],
 3:['#9575ee','#ffe0db','#ffcfdb',0xea7196,0x9661d0,0x983e75,0xbc83be],
 4:['#257adc','#cef8ff','#c8ebff',0x657ee8,0x20c5dd,0x3e88c7,0x88bcf2],
 6:['#0d1445','#837ccf','#555691',0x3b61bc,0xae4ace,0x242459,0x373475]
};
// Water between the arena and its shore, also below the painted horizon.
export const seas={0:'#1fa3c4',3:'#6a9fd6',4:'#6cb9e8',6:'#353684'};
