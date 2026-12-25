// Shared prices, balances and rewards. Keep the same pictogram in every map.
const labels={pearl:'ngọc',shell:'vỏ ốc',star:'sao',food:'phần ăn',feed:'cám viên',feed1:'cám rau',feed2:'cám tảo',feed3:'cám rồng',seed:'hạt hiếm',water:'lượt tưới',coin:'vàng',honey:'mật',egg:'trứng bí ẩn'};
export function amount(type,value,label=false){
 const unit=labels[type];
 if(typeof value==='number')value=value.toLocaleString('vi-VN');
 return '<span class="resource r-'+type+'" title="'+unit+'" aria-label="'+value+' '+unit+'">'+
  '<i aria-hidden="true"></i>'+value+(label?' '+unit:'')+'</span>'
}
