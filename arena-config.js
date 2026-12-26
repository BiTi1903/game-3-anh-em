import {numbers} from './numbers.js?v=a7523f7c1f2f';
// The maps still in the game. Rooms, saves and older clients name a map by its
// number, so a map keeps its number and a removed one is never used again.
export const arenaNames={0:'Đảo Bí Ẩn',3:'Vườn Đào',4:'Băng Trôi',6:'Đêm Sao'};
export const arenaMaps=Object.keys(arenaNames).map(Number);
export const bloomMapIds=[0,2,6,7,9,17];
// Rooms can only share the first three gardens.
export const mazeLevels=[1,2,3,5,9,10],sharedGardens=3;
// Bom Hoa sends its map plus one. Zero or nothing means a shooting match.
export const mapOpen=(arena,boom)=>boom?bloomMapIds.includes(boom-1):arenaMaps.includes(arena);
export const arena=numbers('games.arena',{area:'games',title:'Đấu súng'},{
 seconds:[90,'Thời gian một trận',{time:'s',min:20,max:900}],kills:[10,'Thắng ngay khi hạ đủ',{unit:'lần',min:1,max:99}],
 health:[10,'Máu mỗi người',{min:1,max:999}],revive:[1.4,'Bất tử sau khi hồi sinh',{time:'s',step:.1,max:30}],
 damage:[2,'Sát thương mỗi viên',{min:1,max:999}],charged:[4,'Sát thương thêm khi bắn mạnh hết cỡ',{max:999}],charge:[2000,'Giữ để bắn mạnh hết cỡ',{time:'ms',min:300,max:10000}],
 bullet:[736,'Tốc độ đạn',{min:100,max:3000}],medkit:[2,'Máu mỗi túi cứu thương',{max:999}],medkitWait:[14,'Túi cứu thương có lại sau',{time:'s',min:1}],
 dashes:[2,'Lượt chạy nhanh',{unit:'lượt',max:20}],dash:[2,'Chạy nhanh trong',{time:'s',step:.1,max:30}]
});
export const guns=numbers('games.guns',{area:'games',title:'Súng · Chỉ số theo bậc nâng'},{
 reload:[1.2,'Nạp đạn ban đầu',{time:'s',step:.05,min:.1}],reloadStep:[.1,'Mỗi bậc nạp nhanh hơn',{time:'s',step:.01,max:.25}],
 delay:[.2,'Hai viên cách nhau',{time:'s',step:.01,min:.05}],delayStep:[.018,'Mỗi bậc bắn nhanh hơn',{time:'s',step:.001,max:.04}],
 mag:[16,'Băng đạn ban đầu',{unit:'viên',min:1,max:500}],magStep:[4,'Mỗi bậc thêm',{unit:'viên',max:100}]
});
const ms=n=>Math.round(n*1000)/1000;
export const gunStats=([d=0,s=0,m=0]=[])=>({damage:arena.damage,reload:Math.max(.1,ms(guns.reload-guns.reloadStep*d)),delay:Math.max(.03,ms(guns.delay-guns.delayStep*s)),mag:guns.mag+guns.magStep*m});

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
