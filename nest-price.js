import {ic} from './art.js?v=0540f5a9dc55';
import {money} from './format.js?v=0540f5a9dc55';
import {missions} from './growth.js?v=0540f5a9dc55';
import {purse} from './shop-numbers.js?v=0540f5a9dc55';
// Gold or diamonds: what a thing of Tổ Ấm costs, whether the player can pay, and
// the same picture for each of the two wherever a price stands. `q` is a piece or
// a finish, `user` holds coins and gems.
export const kindOf=q=>q.gems?'gem':'coin';
export const costOf=q=>q.gems||q.price;
export const units={coin:'vàng',gem:'kim cương'};
export const lacks=(q,user)=>Math.max(0,costOf(q)-((q.gems?user.gems:user.coins)||0));
export const canPay=(q,user)=>!lacks(q,user);
export const amount=(n,kind='coin')=>'<span class="nsGold'+(kind==='gem'?' nsGem':'')+'">'+ic(kind)+money(n)+'</span>';
export const tag=q=>amount(costOf(q),kindOf(q));
export const say=q=>money(costOf(q))+' '+units[kindOf(q)];
// Where diamonds come from, in numbers that the admin page may have changed.
export const earned=()=>{const list=missions.map(m=>m[4]).filter(n=>n>0);return {low:Math.min(...list),high:Math.max(...list)}};
export const trade=()=>({give:purse.trade,get:purse.tradeGold});
