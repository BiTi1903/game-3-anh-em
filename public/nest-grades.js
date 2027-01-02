// How fine a piece of Tổ Ấm is, from 0 to 4. A piece is measured against others of
// its own kind: what it is made of, how much work is in it, whether it glows or
// moves. The home level that opens it says nothing about this.
export const gradeNames=['Thường','Đẹp','Cao cấp','Quý hiếm','Siêu phẩm'];
const lists=[
`stool coffee side coatrack shoebox fan booklow tvstand beanbag bed1 night counter wallcab table2 chair toilet mirrorbath towel laundry duck blocks desk
 lampfloor lamptable candles pendant clock shelf flags curtain paint1 paint2 mat rugr rugs succulent flowerpot snake books mug fruit bread pot toaster frame pumpkin basket
 bush hedge fence bed_veg stones mailbox roadsign sprinkler road parking nonla phich quatcoc trada lu banhchung phao gifts stockings petbed petbowl yarn stairs
 skateboard kickscooter trike bicycle ypin wball wring alarm slippers`,
`sofa2 armchair ottoman rocker coffeer bookcase shelfcube console retrotv bed2 wardrobe dresser mirrorfloor bench toybox crib countersink stove fridge hood table4 chairpad barstool trolley
 basin bathshelf washer chairdesk guitar easel globe rocket paperlamp sconce fairy paint3 paint4 mirrorwall shelfplant map aircon rugstripe rugrun rugheart
 monstera cactus palmpot tulips hanging planter teaset bear bunny vase microwave radio tree pine fencestone flowerbed benchout picnic gardenlamp rock gnome sandbox goalpost seesaw trafficlight hoop
 chong dongho mamcom chuoi gachbong wreath caudoi nguqua halloween pethouse cattree stairbamboo ebike tandem scooter xemay buffalo xichlo traytea cushions chopping ricecook bathkit deskkit backpack`,
`sofa3 sofal glasstable tv screen bedlow bunk wardrobe3 vanity tent fridgeretro island tableround bathtub shower computer laptop treadmill telescope lamparc lampmoon lampmush lava
 tapestry rugcloud rugflower rugbear ficus roses sunflower cake coffeemaker snowglobe palm topiary flowerround umbrella lounge hammock bbq campfire postlamp slide swing roundabout monkeybars basketboat stonechess
 longden caumay sencup longdenday snowman mai dao birdcage stairbloom pony foodcart tuktuk golfcart car tractor sportbike pickup ceilfan`,
`cloudsofa royalsofa cabinet fireplace clockbig bedcloud vanityroyal stovewood vending chairroyal clawtub deskgame drums recorder arcade piano pooltable neon mirrorsun swords portrait rugroyal bonsai trophy aquarium
 sakura gate pond well bridge greenhouse eggswing campset trampoline gaspump pool garage tuche sap liena xmastree reindeer stairroyal
 jeep icecream police digger camper firetruck hotrod convertible bus`,
`bedroyal tableroyal grand chandelier fountain gazebo jacuzzi treehouse windmill sleigh fishtank stairnight
 racecar airballoon carriage helicopter biplane coralgt tide auroragt panthergt neptunegt royallimo diamondgt dragongt novagt moonufo starshuttle mantaship starsail galaxyacht yglow`
];
const known=new Map(lists.flatMap((l,i)=>l.trim().split(/\s+/).map(id=>[id,i])));
export const listed=[...known.keys()];
// A piece that no list names is judged by where it is sold. `set` is its place in a
// collection of Kho báu: how grand the collection is and whether it is the last prize.
export function gradeOf({id,gems,price},set){
 if(known.has(id))return known.get(id);
 if(set)return set.grade||set.prize?4:3;
 if(gems)return gems<200?3:4;
 return price<300?1:price<1500?2:price<5500?3:4
}
