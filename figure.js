import {skinSurface} from './skin.js?v=62770e8a33e4';

// The moving ends of a limb follow the same joints as the gloves, bangles
// and shoes. Ring weights vary gradually across the elbow and the knee.
export function legSkin(leg,shin,skin,compact){
 return skinSurface(leg,[
  [0,.048,0,0,0,skin],[0,.029,0,.081,.085,skin],
  [0,-.038,0,.105,.113,skin],[0,-.115,0,.093,.097,skin,shin,.09],
  [0,-.167,.004,.087,.09,skin,shin,.32],[0,-.178,.005,.086,.089,skin,shin,.44],[0,-.187,.006,.085,.086,skin,shin,.55],
  [0,-.214,-.004,.086,.088,skin,shin,.8],[0,-.255,-.006,.084,.091,skin,shin],
  [0,-.316,0,.071,.071,skin,shin],[0,-.37,0,0,0,skin,shin]
 ],compact?10:20)
}
export function armSkin(arm,elbow,s,glove,skin,cloth,classic,compact){
 const c=classic?cloth:skin,r=classic?.105:.082,w=.097;
 const y=-.24;
 const mesh=skinSurface(arm,[
  [-.054*s,.069,0,0,0,c,arm,.8],[-.022*s,.047,0,.071,.079,c,arm,.62],
  [0,.008,.002,r,.997*r,c,arm,.27],[.012*s,-.038,.009,r*1.04,r*1.04,c,arm,.08],
  [.022*s,-.079,.025,r,r,c],[.033*s,-.108,.035,r*.95,r*.95,c,elbow,.12],
  [.036*s,-.123,.038,r*.93,r*.921,c,elbow,.255],
  [.04*s,-.137,.041,r*.905,r*.905,c,elbow,.39],[.045*s,-.152,.048,r*.933,r*.92,c,elbow,.6],
  [.049*s,-.174,.053,r*.94,r*.91,c,elbow,.85],[.05*s,-.186,.056,r*.93,r*.9,c,elbow],
  [.051*s,-.19,.057,.076,.073,skin,elbow],[.052*s,-.197,.059,.075,.072,glove,elbow],[.053*s,-.204,.061,w*.837,w*.796,glove,elbow],
  [.062*s,y,.075,w,w*.94,glove,elbow],[.063*s,y-.05,.079,w*.87,w*.83,glove,elbow],
  [.066*s,y-.08,.082,w*.56,w*.51,glove,elbow],[.068*s,y-.097,.083,0,0,glove,elbow]
 ],compact?12:22);
 return mesh
}
