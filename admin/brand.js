// Only these static assets are included at build time. No requests to game pages.
import nunito from '../public/art/nunito-variable.woff2';
import sky from '../public/art/mystic-sky.webp';
import island from '../public/art/loading-island.webp';
import garden from '../public/art/isle-garden.webp';
import pets from '../public/art/isle-pets.webp';
import reef from '../public/art/isle-reef.webp';
import games from '../public/art/guard-gate.webp';
import nest from '../public/art/nest-house.webp';
import shop from '../public/art/topup.webp';
import hero from '../public/art/welcome-0.webp';
import boy from '../public/art/welcome-1.webp';
import girl from '../public/art/welcome-2.webp';

if(window.FontFace){
 const face=new FontFace('Nunito',nunito,{weight:'500 900'});
 document.fonts.add(face);face.load().catch(()=>{})
}
for(const [name,src] of Object.entries({sky,island,garden,pets,reef,games,nest,shop,hero,boy,girl})){
 document.documentElement.style.setProperty('--art-'+name,'url("'+src+'")')
}
export const islet=k=>`<i class="islet art-${k}" aria-hidden="true"></i>`;
