import {site} from './site.js?v=759429898ddc';
// The owner gives a one-time code after checking who is asking. Codes that players
// saved before the game stopped giving them out still work here.
export function openRecovery(api,account){
 const d=document.createElement('dialog');
 d.className='recovery';
 d.innerHTML=`<form><h2>Đặt lại mật khẩu</h2>
 <p>Nhắn chủ game tên đăng nhập của bạn để xin mã. Mã khôi phục đã lưu trước đây vẫn dùng được. Mỗi mã chỉ dùng một lần.</p>
 <p class="helpLine" hidden></p>
 <label>Tên tài khoản<input name="account" required maxlength="24"></label>
 <label>Mã đặt lại hoặc mã khôi phục<input name="code" required autocomplete="off" autocapitalize="off" spellcheck="false"></label>
 <label>Mật khẩu mới · 6 số<input name="password" type="password" maxlength="6" pattern="[0-9]{6}" inputmode="numeric" required></label>
 <label>Nhập lại mật khẩu<input name="repeat" type="password" maxlength="6" pattern="[0-9]{6}" inputmode="numeric" required></label>
 <p role="alert"></p><button class="yellow primary">Đổi mật khẩu</button></form><button class="blue primary" type="button">Đóng</button>`;
 document.body.append(d);
 d.onclose=()=>d.remove();d.lastElementChild.onclick=()=>d.close();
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
   f.reset();f.replaceChildren();
   f.textContent='Đã đổi mật khẩu. Hãy đăng nhập lại bằng mật khẩu mới.'
  }catch(err){note.textContent=err.status?err.message:'Kiểm tra kết nối rồi thử lại.';button.disabled=false}
 };
 d.showModal()
}
