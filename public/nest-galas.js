import {numbers} from './numbers.js';
import {fest} from './nest-fest.js';
// The kinds of party a home of Tổ Ấm can give: what each costs, how long it lasts, its
// fireworks and the ground of its stage. Bought once and kept for good. The server reads
// the same table, so nothing here draws: the stages are in nest-stage.js.
const gold={unit:'vàng',min:1},gems={unit:'kim cương',min:1},long={unit:'phút',min:1,max:60};
const prices=numbers('nest.galas',{area:'nest',title:'Tổ Ấm · Gói tiệc',note:'Mua một lần, mở bao nhiêu buổi cũng được.'},{
 lantern:[12000,'Đêm Hoa Đăng',gold],neon:[36000,'Vũ Trường Neon',gold],
 royal:[680,'Vũ Hội Hoàng Gia',gems],galaxy:[1600,'Đại Nhạc Hội Ngân Hà',gems],phoenix:[2800,'Lễ Hội Phượng Hoàng',gems]
});
const lengths=numbers('nest.galaTime',{area:'nest',title:'Tổ Ấm · Thời lượng gói tiệc'},{
 lantern:[20,'Đêm Hoa Đăng',long],neon:[25,'Vũ Trường Neon',long],royal:[30,'Vũ Hội Hoàng Gia',long],
 galaxy:[40,'Đại Nhạc Hội Ngân Hà',long],phoenix:[60,'Lễ Hội Phượng Hoàng',long]
});
// Shapes of a rocket, by number: see `works` in nest-magic.js. Only ever add at the end.
export const shells=['Quả cầu','Trái tim','Ngôi sao','Vòng đôi','Liễu rủ','Xoắn ốc','Cọ vàng','Cánh phượng'];
// `rank` orders the shop and colours the name, as for the Tele effects.
export const galas={
 home:{name:'Tiệc Nhà',rank:0,price:0,get minutes(){return fest.minutes},shells:[0,1,2],say:'Nhạc, nhảy và pháo hoa ngay trong sân nhà.'},
 lantern:{name:'Đêm Hoa Đăng',rank:1,get price(){return prices.lantern},get minutes(){return lengths.lantern},shells:[0,1,2,4],say:'Sân khấu cổng gỗ, đèn lồng giăng kín sàn nhảy, hoa đăng quanh mép nước.'},
 neon:{name:'Vũ Trường Neon',rank:2,get price(){return prices.neon},get minutes(){return lengths.neon},shells:[0,1,2,3,4,5],say:'Sàn nhảy LED chớp theo nhạc, bàn DJ, quả cầu gương, đèn rọi trời.'},
 royal:{name:'Vũ Hội Hoàng Gia',rank:3,get gems(){return prices.royal},get minutes(){return lengths.royal},shells:[0,1,2,3,4,5,6],say:'Cột cẩm thạch, rèm nhung, đèn chùm pha lê và vương miện vàng.'},
 galaxy:{name:'Đại Nhạc Hội Ngân Hà',rank:4,get gems(){return prices.galaxy},get minutes(){return lengths.galaxy},shells:[0,1,2,3,4,5,6],say:'Hành tinh xoay trên cổng, sàn thiên hà, vành sao bay quanh sàn nhảy.'},
 phoenix:{name:'Lễ Hội Phượng Hoàng',rank:4,get gems(){return prices.phoenix},get minutes(){return lengths.phoenix},shells:[0,1,2,3,4,5,6,7],say:'Phượng hoàng dang cánh ôm sân khấu, lửa thiêng hai bên, pháo hoa cánh phượng.'}
};
export const isGala=k=>typeof k==='string'&&Object.hasOwn(galas,k);
export const paidGala=k=>k!=='home'&&isGala(k);
// What everybody at a party can do, and what only the host can. `arms` as in nest-play.js.
export const cheers=[
 {id:'heart',name:'Thả tim',icon:'heart',arms:'hug'},{id:'clap',name:'Vỗ tay',icon:'clap',arms:'clap'},
 {id:'stick',name:'Gậy sáng',icon:'stick',arms:'stick'},{id:'toast',name:'Nâng ly',icon:'glass',arms:'cheers'},
 {id:'popper',name:'Pháo giấy',icon:'party',arms:'up'}
];
export const cues=['shell','jets','rain','tint','call'];
// ---- The ground of a stage ---------------------------------------------------------
// It floats in front of the jetty. z is counted from the front edge of the lot: the way
// over, the podium with its ramp and steps, and a round floor to dance on.
export const podium={z1:5.9,z2:8.4,half:4.7,high:.3},ring={z:10.7,r:4.5},front=ring.z+ring.r;
export function standAt(x,z){
 if(z<1||z>front)return null;
 const a=Math.abs(x);
 if(z<podium.z1)return a<.82?Math.max(0,(z-5.2)/(podium.z1-5.2))*podium.high:null;
 if(z<=podium.z2)return a<podium.half-.2?podium.high:null;
 return Math.hypot(x,z-ring.z)<ring.r-.2?Math.max(0,1-(z-podium.z2)/.5)*podium.high:null
}
// Screens, columns and loudspeakers stand here.
export const blocked=(x,z)=>{const a=Math.abs(x);return a>.95&&z>5.7&&z<6.75||a>3.45&&z>7.1&&z<8.55||a>1.75&&a<3.35&&z>7.2&&z<7.95};
