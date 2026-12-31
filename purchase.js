import {purchaseWarning} from './site.js?v=f5b8d2bf8700';
import {ic} from './art.js?v=f5b8d2bf8700';
import {money} from './format.js?v=f5b8d2bf8700';
// The coin stands for the word on the button, a screen reader still says it.
export function confirmPurchase(name,price){
 const dialog=document.createElement('dialog');
 dialog.className='recovery gameWindow';
 dialog.innerHTML='<form method="dialog"><div class="modal-head"><h2>Xác nhận mua</h2></div><div class="body cardForm"><p></p><button class="yellow" value="yes"></button><button class="light" autofocus value="no">Hủy</button></div></form>';
 dialog.querySelector('p').textContent=name;
 const pay=dialog.querySelector('button');
 pay.innerHTML='Mua '+ic('coin')+money(price);pay.setAttribute('aria-label','Mua với '+money(price)+' vàng');
 document.body.append(dialog);
 return new Promise(resolve=>{
  const form=dialog.querySelector('form'),yes=form.querySelector('button');
  form.onsubmit=async e=>{
   if(e.submitter!==yes)return;
   e.preventDefault();
   if(yes.disabled)return;
   yes.disabled=true;yes.textContent='Đang kiểm tra…';yes.removeAttribute('aria-label');
   const warning=await purchaseWarning();
   if(!dialog.open)return;
   if(!warning){dialog.close('yes');return}
   dialog.querySelector('h2').textContent='Chưa mua';
   dialog.querySelector('p').textContent=warning;
   yes.remove();form.querySelector('button').textContent='Đóng'
  };
  dialog.onclose=()=>{dialog.remove();resolve(dialog.returnValue==='yes')};
  dialog.showModal()
 })
}
