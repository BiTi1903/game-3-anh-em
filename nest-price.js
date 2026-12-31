import {ic} from './art.js?v=e083a369bc3f';
import {money} from './format.js?v=e083a369bc3f';
import {missions} from './growth.js?v=e083a369bc3f';
import {purse} from './shop-numbers.js?v=e083a369bc3f';
// Gold or diamonds: what a thing of Tổ Ấm costs, whether the player can pay, and
// the same picture for each of the two wherever a price stands. `q` is a piece or
// a finish, `user` holds coins and gems.
export const kindOf=q=>q.gems?'gem':'coin';
// A basic piece is `free` and keeps its price only for the stars.
export const costOf=q=>q.free?0:q.gems||q.price;
export const units={coin:'vàng',gem:'kim cương'};
export const lacks=(q,user)=>Math.max(0,costOf(q)-((q.gems?user.gems:user.coins)||0));
export const canPay=(q,user)=>!lacks(q,user);
// Gold first, then diamonds, the cheapest of each in front.
export const byPrice=(a,b)=>!!a.gems-!!b.gems||costOf(a)-costOf(b);
export const amount=(n,kind='coin')=>'<span class="nsGold'+(kind==='gem'?' nsGem':'')+'">'+ic(kind)+money(n)+'</span>';
export const tag=q=>q.free?'<small>Miễn phí</small>':amount(costOf(q),kindOf(q));
export const say=q=>q.free?'miễn phí':money(costOf(q))+' '+units[kindOf(q)];
// Where diamonds come from, in numbers that the admin page may have changed.
export const earned=()=>{const list=missions.map(m=>m[4]).filter(n=>n>0);return {low:Math.min(...list),high:Math.max(...list)}};
export const trade=()=>({give:purse.trade,get:purse.tradeGold});
