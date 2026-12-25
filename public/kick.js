// The host's button beside a guest. It takes a second tap, so nobody is
// removed by accident. `name` arrives escaped.
export const kickButton=(attributes,name)=>'<button type="button" class="kick" '+attributes+' data-name="'+name+'" aria-label="Kick '+name+'">Kick</button>';
export function sure(button){
 if(button.dataset.sure)return true;
 const label=button.getAttribute('aria-label');
 button.dataset.sure='1';button.textContent='Chắc chưa?';
 button.setAttribute('aria-label','Chạm lại để kick '+button.dataset.name);
 setTimeout(()=>{delete button.dataset.sure;button.textContent='Kick';button.setAttribute('aria-label',label)},2600);
 return false
}
