// One Blender sheet per terrace. Share it across plots, visits and upgrades.
export function potStyle(t,{style=0,rank=0}={}){
 return 'background:url(art/planters-'+t+'.webp) '+style*100/3+'% '+rank*100/3+'% / 400% 400% no-repeat'
}
// Baked from the game's 3D models by scripts/garden-atlas.mjs.
export function sprout(crop,phase){
 const row=phase==='shoot'?0:phase==='leaves'?1:2;
 return '<i class="seedling" aria-label="Đang lớn" role="img" style="background-position:'+crop%4*100/3+'% '+row*50+'%"></i>'
}

// The same cultivar is visible on the pot, in the seed tray and in the index.
export function produce(i){return 'art/fruit-'+i+'.webp'}
