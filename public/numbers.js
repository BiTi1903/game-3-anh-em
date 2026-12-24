// Every number the owner can change on the admin page. A rule file declares
// its numbers here and keeps using the returned object, so a published change
// reaches the page and the Worker without a release. Only the values that
// differ from this code are stored, under permanent ids: never rename a group
// or a key, and never reorder the rows of a table.
export const areas={garden:'Đảo Mây',pets:'Đảo Pet',reef:'Đảo San Hô',hero:'Nhân vật & nhiệm vụ',games:'Trò chơi',nest:'Tổ Ấm',shop:'Vàng & cửa hàng'};
export const groups=[];
const fields=new Map(),hooks=[],known=new Map();
let current={};

function register(group,id,meta,holder,key){
 const field={id,min:0,max:999999,...meta,base:holder[key],holder,key};
 if(known.has(id))throw Error('Trùng mã số '+id);
 known.set(id,field);fields.set(id,field);group.fields.push(field);
 if(Object.hasOwn(current,id))holder[key]=current[id]
}
function open(id,info){
 if(!areas[info.area]||!info.title)throw Error('Thiếu khu hoặc tên của nhóm số '+id);
 if(groups.some(g=>g.id===id))throw Error('Trùng nhóm số '+id);
 const group={id,...info,fields:[]};
 groups.push(group);return group
}
// Single numbers. Each entry is [value, label, options]. The value may be a
// list, then options.names labels its items.
//   export const mill=numbers('garden.mill',{area:'garden',title:'Cối xay'},{
//    cost:[8,'Giá xây',{unit:'sao'}],
//    seconds:[[45,35,25],'Thời gian ép',{time:'s',min:1,names:['Cấp 1','Cấp 2','Cấp 3']}]
//   });
// Read mill.cost at the moment it is needed. A copy taken while the file loads
// never sees a change.
// Options: unit, time ('ms','s','m','h': the unit of the stored value), min,
// max, step (decimals, whole numbers only without it), note, choices (names of
// 0, 1, 2…), flags (names of its
// bits, `none` for zero), rising (a list whose items may not go down).
export function numbers(id,info,spec){
 const group=open(id,info),result={};
 for(const [key,[value,label,{names,...options}={}]] of Object.entries(spec)){
  if(Array.isArray(value)){
   const list=result[key]=[...value];
   list.forEach((_,i)=>register(group,id+'.'+key+'.'+i,{label:label+' · '+(names?.[i]??i+1),set:id+'.'+key,...options},list,i))
  }else{
   result[key]=value;
   register(group,id+'.'+key,{label,...options},result,key)
  }
 }
 return result
}
// The number columns of an existing table, changed in place. Rows are objects
// or lists, in an array or keyed by id. A column is a key, or a path such as
// 'steps.0.seconds'. Cells that hold no number are skipped. A label and its
// options may be functions of the row, and null options skip the cell.
//   table('garden.crops',{area:'garden',title:'Cây trồng',name:c=>c.name},crops,{
//    seconds:['Thời gian trồng',{time:'s',min:1}],need:['Điểm vườn để mở']
//   });
export function table(id,{name,...info},rows,columns){
 const group=open(id,{...info,table:true});
 for(const [row,item] of Object.entries(rows)){
  if(!item)continue;
  for(const [path,[label,given]] of Object.entries(columns)){
   const options=typeof given==='function'?given(item,row):given;
   if(options===null)continue;
   const steps=path.split('.'),key=steps.pop(),holder=steps.reduce((at,step)=>at?.[step],item);
   if(typeof holder?.[key]!=='number')continue;
   register(group,id+'.'+row+'.'+path,{label:typeof label==='function'?label(item,row):label,row:String(name?name(item,row):row),column:path,...options},holder,key)
  }
 }
 return rows
}
// Work a value out from numbers above, now and after every change.
export function derive(fn){hooks.push(fn);fn()}

export const numbersNow=()=>current;
export function applyNumbers(next){
 next=next&&typeof next==='object'?next:{};
 if(next===current)return;
 for(const id of Object.keys(current)){
  const f=fields.get(id);
  if(f&&!Object.hasOwn(next,id))f.holder[f.key]=f.base
 }
 for(const [id,value] of Object.entries(next)){
  const f=fields.get(id);
  if(f&&Number.isFinite(value))f.holder[f.key]=value
 }
 current=next;
 for(const hook of hooks)hook()
}
// Run a synchronous step under another set of numbers, then put ours back.
export function withNumbers(other,fn){
 const mine=current;
 applyNumbers(other);
 try{return fn()}finally{applyNumbers(mine)}
}

export function numberError(field,value){
 if(!Number.isFinite(value))return 'Nhập một con số.';
 if(!field.step&&!Number.isSafeInteger(value))return 'Chỉ nhận số nguyên.';
 if(value<field.min||value>field.max)return 'Từ '+field.min.toLocaleString('vi-VN')+' đến '+field.max.toLocaleString('vi-VN')+'.';
 return ''
}
// Lists marked `rising` must not go down. Returns the id of the first problem.
export function numbersProblem(values){
 for(const [id,value] of Object.entries(values)){
  const f=fields.get(id);
  if(f&&numberError(f,value))return id
 }
 for(const {fields:list} of groups){
  const last={};
  for(const f of list){
   if(!f.rising)continue;
   const value=values[f.id]??f.base;
   if(value<last[f.set])return f.id;
   last[f.set]=value
  }
 }
 return ''
}
// Null when a value is out of range. An id this release no longer has is
// dropped, and so is a value equal to the one in the code.
export function cleanNumbers(values){
 if(!values||typeof values!=='object'||Array.isArray(values)||numbersProblem(values))return null;
 return Object.fromEntries(Object.entries(values).filter(([id,value])=>fields.has(id)&&value!==fields.get(id).base))
}
// What the admin page needs to draw the forms.
export const numberList=()=>groups.map(({id,area,title,note,table,fields:list})=>({id,area,title,note,table,
 fields:list.map(({holder,key,...field})=>field)}));
export const numberName=id=>{
 const f=fields.get(id);
 return f?(f.row?f.row+' · ':'')+f.label:id
};
// A value the way the history shows it, with its unit.
export function numberText(id,value){
 const f=fields.get(id);
 if(value===undefined)value=f?.base;
 if(f?.choices)return f.choices[value]??String(value);
 if(f?.flags)return f.flags.filter((_,i)=>Math.floor(value/2**i)%2).join(', ')||f.none;
 if(!f?.time)return Number(value).toLocaleString('vi-VN',{maximumFractionDigits:4})+(f?.unit?' '+f.unit:'');
 const ms=value*{ms:1,s:1000,m:60000,h:3600000}[f.time];
 const [name,size]=[['ngày',86400000],['giờ',3600000],['phút',60000]].find(([,n])=>ms>=n&&ms%n===0)||['giây',1000];
 return (ms/size).toLocaleString('vi-VN')+' '+name
}
