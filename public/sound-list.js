// Written by scripts/sound/pack.py. Clips in each pack; ":3" means three takes.
export const packs={
 ui:'tap:4 tick:2 error switch paper:3 swish:2 pop:3 send message invite join leave start ready count coin:4 cloth:3 wear zip shoe hair jewel:2 shutter stamp',
 prize:'buy:3 sold:2 gem:2 reward:4 claim:4 unlock:2 upgrade:2 win:2 win2 lose level:2',
 farm:'sow:3 sowall harvest:3 gather:2 water:3 raincall dig:2 sprout breed mill:2 cook build floor journey eat:3 gulp crack hatch evolve trip home bubble splash:2',
 kitchen:'take place:2 bin sprinkle whisk lid cut:2 sizzle serve pour ding deliver',
 games:'card:3 carddrop:2 shuffle ball:2 cue rail pocket rack stone:2 right wrong timeup vanish punch bump spray fuse blast:2 shot:3 cannon hit:2 hurt kill dash heal gun reload mod step:4',
 guard:'g.plant:2 g.sun g.star g.combo g.boost g.drop g.card g.throw:3 g.hit:3 g.cold:2 g.corn:2 g.grape:2 g.starhit:2 g.clink:2 g.break g.fire:3 g.blaze g.thorn g.boom g.burst:2 g.wind g.beam g.sleep g.heal g.shield g.roll g.dash g.back g.reborn g.bite:4 g.eaten g.down:2 g.balloon:2 g.jump:2 g.shell g.bear g.monkey g.slime g.mud g.hex g.kite g.medic g.blazefoe g.whack:2 g.mole:2 g.oops g.snatch',
 boss:'g.bigdown g.stomp g.wave g.big g.omen g.portal g.tide g.ebb g.gale g.erupt g.bolt g.win g.lose g.boss0 g.boss1 g.boss2 g.boss3 g.boss4 g.boss5 g.boss6 g.boss7 g.honey g.root g.freeze g.eclipse g.ink g.vault',
 tune:'t.piano:4 t.grand:3 t.guitar:3 t.drums:3 t.flute:3 t.radio:3 t.arcade:3 t.swing t.fountain',
 yard:'o.motor o.car o.horn o.bike o.heli o.plane o.burner o.skate o.siren o.sleigh o.whinny o.moo o.icecream o.boing:2 o.basket o.slide o.tom:2 o.door o.doorbell o.snow o.hyper o.wyrm o.limo o.nova',
 sky:'o.thunder:5 o.dragon:3 o.whale:3',
 horn:'h.bicycle h.trike h.kickscooter h.skateboard h.tandem h.xichlo h.ebike h.scooter h.xemay h.sportbike h.foodcart h.tuktuk h.golfcart h.car h.pickup h.tractor h.jeep h.icecream h.firetruck h.digger h.camper h.hotrod h.convertible h.bus h.hbumper h.gcloud',
 call:'h.racecar h.carriage h.sleigh h.airballoon h.helicopter h.biplane h.coralgt h.tide h.auroragt h.panthergt h.neptunegt h.royallimo h.diamondgt h.dragongt h.novagt h.moonufo h.starshuttle h.mantaship h.starsail h.galaxyacht'
};
// The air of a place: seconds of its loop, then what lives there and in how many takes.
export const airs={
 beach:[20,'gull:3'],
 garden:[16,'bird:15 cuckoo:2 coo:3'],
 night:[18,'cricket:6 frog:4 owl:3 bird:2'],
 sea:[20,'bubble:4 whale:3'],
 rain:[16,'frog:4 drip:6'],
 storm:[18,''],
 snow:[18,''],
 gale:[18,''],
 fire:[18,'pop:6'],
 wind:[0,'gust:5 leaves:4']
};
// The lobby song: seconds from one part to the next, the parts, and which of them are quiet.
export const song={length:26.6667,parts:'12345678',calm:'47'};
