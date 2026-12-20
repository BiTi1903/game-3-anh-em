import {cloudApi,provision} from './deploy-cloudflare.mjs';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

export async function setDevice(request,previous,operation,device){
 if(!previous?.fingerprint||!['approve','revoke'].includes(operation)||!/^[a-f0-9]{64}$/.test(device))throw Error('Kiểm tra kho và mã thiết bị.');
 const {id}=await provision(request,previous);
 const approve=operation==='approve';
 const sql=approve?'INSERT OR REPLACE INTO admin_devices(fingerprint,approved) VALUES(?,?)':'DELETE FROM admin_devices WHERE fingerprint=?';
 const [result]=await request('/d1/database/'+id+'/query',{sql,params:approve?[device,Date.now()]:[device]});
 if(!result?.success)throw Error('Chưa cập nhật thiết bị.');
 console.log(approve?'Đã duyệt thiết bị. Tải lại trang quản trị.':'Thiết bị đã hết quyền quản trị.')
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const {CLOUDFLARE_ACCOUNT_ID,CLOUDFLARE_API_TOKEN,OPERATION,DEVICE}=process.env;
 const previous=JSON.parse(readFileSync('.wrangler/previous.json','utf8'));
 await setDevice(cloudApi(CLOUDFLARE_ACCOUNT_ID,CLOUDFLARE_API_TOKEN),previous,OPERATION,DEVICE?.trim())
}
