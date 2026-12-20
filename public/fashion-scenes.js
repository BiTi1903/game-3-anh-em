// A scene follows the main garment. IDs are permanent, including when the
// wardrobe is filtered or the player replaces the rest of a set.
const locations=new Map([
 [21,'Thác Mộc Lan','c0fff4'],[22,'Vũ hội Lam Ngọc','ffdf97'],
 [27,'Sảnh Hoa Hồng','ffc4cf'],[28,'Pháo hoa Hoàng Kim','ffda83'],
 [33,'Động Hồ Điệp','e2b8ff'],[34,'Thành Long Kỵ','ffb783'],
 [35,'Vịnh Ngọc Trai','7afff9'],[36,'Hải trình Nắng Hạ','95e6ff'],
 [37,'Đầm Sen Ngọc','a3ffcb'],[38,'Thần điện Lôi Vân','b2dfff'],
 [39,'Vành Nhật Thực','ffbd64'],[40,'Nhà hát Ảo Ảnh','ffc578'],
 [47,'Đền Phong Hỏa','ff9c68'],[48,'Đền Bạch Hồ','bdeaff'],
 [49,'Nhà kính Hồng Nhung','ff9aaa'],[50,'Lâu đài Dạ Nguyệt','d9abff'],
 [51,'Vườn Sao','e1c9ff'],[52,'Đài Thiên Văn','ffdb7e'],
 [57,'Cung Khổng Tước','5dffdb'],[58,'Đền Thần Ưng','ffd677'],
 [59,'Hồ Tuyết Mai','fae4ff'],[60,'Điện Băng Vĩnh Cửu','79ddff'],
 [61,'Hồ Hồng Liên','ff8bba'],[62,'Đỉnh Kỳ Lân','ffac54'],
 [63,'Hồ Thiên Nga','fff2d0'],[64,'Vườn Hắc Vũ','ccaaff'],
 [65,'Vịnh Cực Quang','85ffdf'],[66,'Trạm Quỹ Đạo','85bcff'],
 [67,'Mê cung Hoa Hồng','ff9eab'],[68,'Khán phòng Hoàng Gia','ffcf8d'],
 [75,'Quảng trường Flamenco','ffad86'],[76,'Phố Đèn Đêm','ffcd91'],
 [77,'Biển Sứa Trăng','eba3ff'],[78,'Thành San Hô','7afff0'],
 [81,'Dạ khúc Ngân Hà','ccd0ff'],[82,'Lối Sao Băng','ffda80'],
 [83,'Trà chiều Vườn Hồng','ffc7ae'],[84,'Thành Hoa Hồng','ffa095'],
 [85,'Nhà kính Nhiệt Đới','8dffcc'],[86,'Điện Thần Điểu','d8ff91'],
 [87,'Cầu Tử Đằng','f3b7ff'],[88,'Rừng Điệp Lam','82deff'],
 [89,'Vòm Sương Mai','ffe1cd'],[90,'Lầu Vọng Nguyệt','bec9ff'],
 [91,'Vũ đài Phượng Hoàng','ffbc67'],[92,'Ải Xích Long','ff895d'],
 [93,'Bến Thanh Liên','86ffde'],[94,'Cầu Lâm Tuyền','beffad'],
 [95,'Tiệc Bánh Hoa Hồng','ffc1dc'],[96,'Xứ Kẹo Dâu','ff99ac'],
 [97,'Trạm Điện Tím','eb9dff'],[98,'Tháp Tinh Lôi','9bcaff'],
 [103,'Suối Tầm Xuân','ffd3da'],[104,'Võ đường Trúc Lâm','c6ff92'],
 [105,'Cổng Sóng Thần','92faff'],[106,'Điện Thủy Triều','6cd8ff'],
 [107,'Vườn Tuyết Pha Lê','dfcfff'],[108,'Pháo đài Băng','99deff'],
 [109,'Đảo Sao Kẹo','ffc8f4'],[110,'Cung Thiên Hà','cbb4ff'],
 [111,'Đỉnh Rồng Hoàng Hôn','ffb270'],[112,'Ngai Hắc Long','ffbc63'],
 [113,'Đền Trăng Non','ffb5d8'],[114,'Đền Trăng Bạc','a2ddff']
].map(([id,name,tint])=>[id,{id,name,tint:'#'+tint,url:'art/runway-'+id+'.webp'}]));

export function fashionScene(look){
 return locations.get(look?.[21])
}

// A small shared cache lets the mirror, lobby and camera reuse the same
// decoded image, without loading the entire collection at startup.
const recent=new Map(),requests=new WeakMap();
export function sceneImage(scene){
 let pending=recent.get(scene);
 if(pending)recent.delete(scene);
 else{
  const img=new Image();
  img.decoding='async';
  img.src=scene.url;
  pending=img.decode().then(()=>img,()=>{
   if(recent.get(scene)===pending)recent.delete(scene);
   return null
  })
 }
 recent.set(scene,pending);
 if(recent.size>5)recent.delete(recent.keys().next().value);
 return pending
}
export async function showScenery(host,look){
 const scene=fashionScene(look);
 if(requests.get(host)===scene)return;
 requests.set(host,scene);
 delete host.dataset.scenery;
 host.style.removeProperty('--scene-art');
 host.style.removeProperty('--scene-light');
 if(!scene)return;
 const image=await sceneImage(scene);
 if(requests.get(host)!==scene||!host.isConnected)return;
 if(!image){requests.delete(host);return}
 host.style.setProperty('--scene-art','url("'+scene.url+'")');
 host.style.setProperty('--scene-light',scene.tint);
 host.dataset.scenery=scene.id
}
