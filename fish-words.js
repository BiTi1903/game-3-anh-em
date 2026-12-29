// Words, small buttons and times that every page of the fish tank uses.
import {serverNow} from './clock.js?v=f7cd5cb4cf79';
import {places} from './places.js?v=f7cd5cb4cf79';
import {amount} from './resources.js?v=f7cd5cb4cf79';
import {dishes,bag,fishTasks} from './fish-food.js?v=f7cd5cb4cf79';
import {gradeName} from './grade-name.js?v=f7cd5cb4cf79';
import {byRarity} from './fish-guide.js?v=f7cd5cb4cf79';
import {species,fishGrade,dives} from './aquarium.js?v=f7cd5cb4cf79';
import {glyph} from './scene-ui.js?v=f7cd5cb4cf79';

export const btn=(op,text,id=0,off=false,form)=>'<button data-reef="'+op+'" data-id="'+id+'"'+(form?' data-form="'+form+'"':'')+(off?' disabled':'')+'>'+text+'</button>';
export const closeBook='<button data-reef="close" aria-label="Về">'+glyph('back')+'Về</button>';
export const tool=(op,label)=>btn(op,glyph(op)+'<span>'+label+'</span>');
export const row=(title,sub,action,icon='')=>'<article>'+icon+'<b>'+title+'<small>'+sub+'</small></b>'+action+'</article>';
export const names=['Đàn cá','Cửa hàng','Lai tạo','Lặn biển','Bố trí','Thư viện'];
export const tabIcons=['book','shop','breed','dive','decor','library'];
export const duration=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
export const left=t=>Math.max(0,Math.ceil((t-serverNow())/1000));
export const byFish=(a,b)=>byRarity(a.id,b.id)||a.key-b.key;
// Minutes and seconds up to an hour, then hours and minutes.
export const soon=s=>s<3600?duration(s):Math.floor(s/3600)+' giờ'+(s%3600>=60?' '+Math.floor(s%3600/60)+' phút':'');
export const longTime=ms=>{const m=Math.ceil(ms/60000);return m<60?m+' phút':Math.floor(m/60)+' giờ'+(m%60?' '+m%60+' phút':'')};
// One bowl per grade, in the colour of the grade.
export const feedType=grade=>'feed'+(grade||'');
export const dishName=(grade,lit)=>gradeName(grade,dishes[grade].name,lit);
export const dishMark=grade=>amount(feedType(grade),'');
export const travelTime=s=>[s>=60?Math.floor(s/60)+' phút':'',s%60?s%60+' giây':''].filter(Boolean).join(' ');
export const tips=[
 'Chạm ảnh để chọn cá, số sau dấu # là mã riêng của mỗi con. Thanh xanh là tốt, vàng là cần để ý, đỏ là thấp. Cho ăn đều để cá lên cấp và thân thiết hơn, đủ điều kiện thì nâng bậc để có thêm ngọc mỗi bữa. Bể phụ hiện ra khi bể đầy.',
 'Ở đây chỉ có những loài bể của bạn nuôi được. Bóng đen là loài chưa gặp. Một số loài cần thêm vỏ ốc từ chuyến lặn. Nâng bể để tăng chỗ và bán thêm loài mới. Giá bán tùy loài, cấp và dạng cá, xem giá trước khi bán.',
 'Chọn cá bố/mẹ ngay phía trên rồi chọn bạn ghép. Cả hai cần cấp 2 và đang ở bể. Công thức lai loài mới luôn hiện trên cùng. Cá bố mẹ vẫn ở lại bể.',
 'Mỗi chuyến lặn nhận ngọc và vỏ ốc. Khi cá trở về, nhận quà để tính một lượt khảo sát. Đủ lượt sẽ có quà thêm.',
 'Lặn lần đầu để mở vùng biển. Chọn Dời, chọn hàng rồi chạm trong bể để đặt đồ. Thu hồi được hoàn nửa giá.',
 'Bộ sưu tập mọi loài cá, xếp theo phẩm. Chạm bóng đen để xem cách tìm được loài đó. Đón cá về bể để thấy tên và hình.',
 'Phẩm càng cao thì cá no càng lâu, lớn càng nhanh, và cũng khó kiếm hơn. Cám viên tự hồi. Ba phẩm còn lại có từ nhiệm vụ, lặn biển, đổi phần ăn của Đảo Mây hoặc mua bằng ngọc.',
 'Hoàn thành từng việc rồi bấm Nhận để cất cám vào kho. Việc khó hơn thưởng cám phẩm cao hơn, xong cả ba việc có thêm Cám rồng. Lượt lặn được tính khi nhận quà ở Lặn biển. Nhiệm vụ làm mới lúc 0 giờ Việt Nam.'
];
export const tipName=i=>names[i]||(i===7?'Nhiệm vụ':'Kho cám');
export const tipButton=i=>'<button data-reef="tip" data-id="'+i+'" aria-label="Cách chơi '+tipName(i)+'" aria-haspopup="dialog">'+glyph('help')+'</button>';
// Every way to earn one grade of feed, read from the tables that pay it.
export const feedWays=i=>[...(i?[]:['Tự hồi 1 viên mỗi '+bag.refill+' phút']),...fishTasks.filter(t=>t.grade===i&&t.prize).map(t=>t.name+' được '+t.prize+' viên'),
 ...(dives[i]&&bag.dive[i]?['Lặn '+dives[i][0]+' được '+bag.dive[i]+' viên']:[]),'mua bằng ngọc',...(dishes[i].garden?['đổi '+dishes[i].garden+' phần ăn lấy 1 viên']:[])].join(', ')+'.';
// The pictures of the tank, with a name, a use and a source for each.
export const words={
 pearl:{icon:amount('pearl',''),name:'Ngọc cá',what:'Mua cá, cám và đồ trang trí, nâng bể, nâng bậc cá, xây nhà cho Pet.',how:'Cá no trong bể sạch tự tạo ngọc, chạm con sò để nhận. Mỗi bữa ăn và mỗi chuyến lặn cũng có ngọc.'},
 shell:{icon:amount('shell',''),name:'Vỏ ốc',what:'Mua các loài cá quý và nâng cá lên bậc cao.',how:'Cho cá đi Lặn biển rồi nhận quà khi cá về.'},
 food:{icon:amount('food',''),name:'Phần ăn',what:'Đổi lấy cám ở Kho cám.',how:'Xay nông sản ở '+places.farm+', cho Pet làm việc.'},
 honey:{icon:amount('honey',''),name:'Mật dâu',what:'Trộn vào bữa ăn từ Cám rau trở lên, cá nhả thêm 3 ngọc.',how:'Nấu ở Máy ép trong Xưởng.'},
 seed:{icon:amount('seed',''),name:'Hạt hiếm',what:'Gieo các giống cây quý ở '+places.farm+'.',how:'Khảo sát đủ lượt một vùng biển.'},
 water:{icon:amount('water',''),name:'Lượt tưới',what:'Tưới cây ở '+places.farm+' cho chín nhanh hơn.',how:'Khảo sát đủ lượt một vùng biển.'}
};
export const feedWord=i=>({icon:dishMark(i),name:dishes[i].name,what:'Cá no '+dishes[i].hours+' giờ, lớn thêm '+dishes[i].growth+', thân thiết +'+dishes[i].bond+', ngọc mỗi bữa '+dishes[i].tip+'%.',how:feedWays(i)});
export const feedWords=()=>dishes.map((_,i)=>feedWord(i));
export const tipWords=[()=>[words.pearl,words.shell,...feedWords()],()=>[words.pearl,words.shell],()=>[words.pearl],()=>[words.pearl,words.shell,...feedWords(),words.water,words.seed],
 ()=>[words.pearl],()=>[words.pearl,words.shell],()=>[...feedWords(),words.pearl,words.food,words.honey],feedWords];
// Every percentage on this island uses the same three colours.
export const meterLevel=value=>value>=70?'good':value>=35?'fair':'low';
export const fishName=f=>(f.rare?'✦ ':'')+species[f.id][0]+' · #'+(f.key+1);
// The same name in the colour of its rank. `lit` is for the dark status line.
export const fishTitle=(f,lit)=>gradeName(fishGrade(f.id),(f.rare?'✦ ':'')+species[f.id][0],lit)+' · #'+(f.key+1);
// A button that waits for its time.
export function timer(action,ready,title){
 return '<button data-reef="'+action+'" data-ready="'+ready+'" data-title="'+title+'" '+(left(ready)?'disabled':'')+'>'+title+'</button>'
}