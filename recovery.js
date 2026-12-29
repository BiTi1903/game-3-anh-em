import {site} from './site.js?v=69e0afd8ecc5';
import {glyph} from './scene-ui.js?v=69e0afd8ecc5';
// The owner gives a one-time code after checking who is asking. Codes that players
// saved before the game stopped giving them out still work here.
export function openRecovery(api,account){
 const d=document.createElement('dialog');
 d.className='recovery resetPass gameWindow';d.setAttribute('aria-labelledby','recoverTitle');
 d.innerHTML=`<div class="modal-head"><h2 id="recoverTitle">Đặt lại mật khẩu</h2><button type="button" class="exit" aria-label="Đóng">${glyph('close')}</button></div><form class="body">
 <details><summary>Lấy mã ở đâu?</summary><p>Nhắn chủ game tên đăng nhập của bạn để xin mã. Mã khôi phục đã lưu trước đây vẫn dùng được. Mỗi mã chỉ dùng một lần.</p>
 <p class="helpLine" hidden></p></details>
 <label>Tên tài khoản<input name="account" required maxlength="24"></label>
 <label>Mã đặt lại hoặc mã khôi phục<input name="code" required autocomplete="off" autocapitalize="off" spellcheck="false"></label>
 <label>Mật khẩu mới · 6 số<input name="password" type="password" maxlength="6" pattern="[0-9]{6}" inputmode="numeric" required></label>
 <label>Nhập lại mật khẩu<input name="repeat" type="password" maxlength="6" pattern="[0-9]{6}" inputmode="numeric" required></label>
 <p role="alert"></p><button class="yellow primary">Đổi mật khẩu</button></form>`;
 document.body.append(d);
 // The keyboard covers half of a small screen. The form moves into what is left and
 // keeps the field being filled in, and the button below it, in sight.
 const view=window.visualViewport;
 function fit(){
  const short=view.height<innerHeight-80;
  d.style.inset=short?Math.round(view.offsetTop+6)+'px 0 auto':'';
  d.style.maxHeight=short?Math.round(view.height-12)+'px':'';
  if(short&&d.contains(document.activeElement))document.activeElement.scrollIntoView({block:'center'})
 }
 view?.addEventListener('resize',fit);
 d.onclose=()=>{view?.removeEventListener('resize',fit);d.remove()};d.querySelector('.exit').onclick=()=>d.close();
 const where=d.querySelector('details');
 where.ontoggle=()=>{if(where.open)where.scrollIntoView({block:'nearest'})};
 const f=d.querySelector('form'),button=f.querySelector('button'),note=f.querySelector('[role]');
 f.elements.account.value=account;
 if(site.text.help){const p=f.querySelector('.helpLine');p.textContent='Liên hệ: '+site.text.help;p.style.overflowWrap='anywhere';p.hidden=false}
 f.onsubmit=async e=>{
  e.preventDefault();if(button.disabled)return;
  const values=Object.fromEntries(new FormData(f));
  if(values.password!==values.repeat){note.textContent='Hai mật khẩu chưa giống nhau.';return}
  delete values.repeat;
  values.code=values.code.replace(/[\s-]/g,'').toLowerCase();
  button.disabled=true;
  try{
   await api('recover',values);
   f.reset();
   f.innerHTML='<p role="status">Đã đổi mật khẩu. Hãy đăng nhập lại bằng mật khẩu mới.</p><button type="button" class="yellow primary">Đăng nhập</button>';
   f.querySelector('button').onclick=()=>d.close()
  }catch(err){note.textContent=err.status?err.message:'Kiểm tra kết nối rồi thử lại.';button.disabled=false}
 };
 d.showModal()
}
