// One way to write numbers everywhere: a dot between thousands and a comma
// before decimals, 10.455 and 1,5.
export const money=n=>Math.round(n).toLocaleString('vi-VN');
export const decimal=(n,digits=1)=>n.toLocaleString('vi-VN',{minimumFractionDigits:digits,maximumFractionDigits:digits});
// For a narrow chip: 99.999, 123K, 1,25 tr.
export const brief=n=>n<1e5?money(n):n<1e6?Math.floor(n/1e3)+'K':(Math.floor(n/1e4)/100).toLocaleString('vi-VN')+' tr';
