// Settings follow the account to every device. In play they sit on the player
// like any other field, and a save carries them together under one name.
// Only the picture quality stays behind: it depends on the speed of the device.
export const settingFields=['sound','fxVolume','petVolume','musicVolume','mazeMusic','sensitivity','controlSize','largeTouch','leftHand','thirdKitchen','cameraDistance','mazeGuide','mazeLight','showFps','compactLobby','colorAssist','quietChat','quietVoice','noticeSeen'];
export function openSave(data){
 const {settings,...user}=data;
 for(const k of settingFields)if(settings?.[k]!==undefined)user[k]=settings[k];
 return user
}
export function packSave(user){
 const data={...user},settings={};
 for(const k of settingFields){
  if(data[k]!==undefined)settings[k]=data[k];
  delete data[k]
 }
 delete data.settings;
 if(Object.keys(settings).length)data.settings=settings;
 return data
}
// What this device kept for itself before settings belonged to the account.
export function formerSettings(kept={}){
 const old={},read=k=>{try{return localStorage.getItem(k)}catch{return null}};
 for(const k of settingFields)if(kept[k]!==undefined)old[k]=kept[k];
 if(read('anh3.quietChat')==='1')old.quietChat=true;
 if(read('anh3.voiceSpk')==='0')old.quietVoice=true;
 const notice=read('anh3.notice');if(notice)old.noticeSeen=noticeMark(notice);
 return old
}
export const noticeMark=text=>text.slice(0,60);
