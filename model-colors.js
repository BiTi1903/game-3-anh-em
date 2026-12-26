// Colours and small helpers every 3D model shares.
import * as T from './three.module.min.js?v=bbb9f09dd6e0';

export const pi=Math.PI;
export const wood=0xab542c,oat=0xffefd2,honey=0xeaa05a,ivory=0xfffaf1,brass=0xf4ae43,red=0xe9442b,espresso=0x492b28,navy=0x24414c,green=0x168780,peach=0xff8292;
export const teaColors={black:0xde975b,berry:0xf57998,matcha:0x88ab45,taro:0xb492ed,peach:0xffa744,cocoa:0x744434,melon:0x77ce89,coconut:0xffefd2,honey:0xffad16,coffee:0x9b5536,blue:0x7d89ee,galaxy:0x7455ed};
export const group=(p,x=0,y=0,z=0)=>{const g=new T.Group();p.add(g);g.position.set(x,y,z);return g};
export const V=(x,y,z)=>new T.Vector3(x,y,z);
