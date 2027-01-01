import {hasTint,hasWood} from './nest-models.js?v=1810c8986684';
import {slotNames} from './nest-links.js?v=1810c8986684';
import {useOf} from './nest-use.js?v=1810c8986684';
import {isRow} from './nest-rows.js?v=1810c8986684';
import {airWords,nextSky} from './nest-weather.js?v=1810c8986684';
import {corners,finds as yard,stages,stageOf} from './nest-finds.js?v=1810c8986684';
import {ic} from './art.js?v=1810c8986684';
import {isStair,levelForFloor,levelForStorey,rails,tall,tints,woods,bridges,portals,cats,styles,shopStyles,kinds,items,walls,floors,roofs,roofColors,openings,grounds,skins,levels,nestPay,shine,moving,cosy,rooms,jobs} from './nest-data.js?v=1810c8986684';
import {bySquare,comfortOf,nextComfort,shortFloor,hasSkin,freeSkin,kindAt,shineCost,packs,unitOf} from './nest-rules.js?v=1810c8986684';
import {manors} from './nest-manors.js?v=1810c8986684';
import {newItem,newSkin,newSkins,newManor,newSet,anyManor,anySet} from './nest-new.js?v=1810c8986684';
import {byPrice,kindOf,costOf,lacks,canPay,amount,tag,say as priceOf,units,earned,trade} from './nest-price.js?v=1810c8986684';
import {gradeNames} from './nest-grades.js?v=1810c8986684';
import {gradeName} from './grade-name.js?v=1810c8986684';
import {isSpecial} from './nest-spells.js?v=1810c8986684';
import {shelfIds} from './nest-special.js?v=1810c8986684';
import {lent,wishes,payOf,limitOf,isVip,hasDraft,openJobs,newJobs,inRoom,indoor} from './nest-orders.js?v=1810c8986684';
import {everyday,vipJobs,ranks,rankOpen,orderOpen,ordersOf,starsOf} from './nest-vip.js?v=1810c8986684';
import {sets,goals} from './nest-treasure.js?v=1810c8986684';
import {placeOf,isPrize,mayBuy} from './nest-ladder.js?v=1810c8986684';
import {symbol} from './symbols.js?v=1810c8986684';
import {emblem} from './nest-emblem.js?v=1810c8986684';
import {parts as lessonParts,partsOf} from './nest-guide.js?v=1810c8986684';
import {picture} from './nest-guide-art.js?v=1810c8986684';
import {petNames} from './pet-names.js?v=1810c8986684';
import {places} from './places.js?v=1810c8986684';
import {shares} from './nest-share.js?v=1810c8986684';
import {cheers,galas,shells} from './nest-galas.js?v=1810c8986684';
import {fest} from './nest-fest.js?v=1810c8986684';
import {paths as lanes} from './nest-paths.js?v=1810c8986684';
import {money} from './format.js?v=1810c8986684';
import {versus} from './versus.js?v=1810c8986684';
// The words and buttons of Tổ Ấm. Every function returns markup and changes nothing.
const paths={
 moon:'M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z',
 sun:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M5 5l1.7 1.7M17.3 17.3 19 19M5 19l1.7-1.7M17.3 6.7 19 5',
 home:'M3 11.5 12 4l9 7.5M5.5 10v10h13V10M10 20v-6h4v6',
 walk:'M8.2 3.4c1.6-.3 2.7 1 2.7 3.2 0 2-.9 3.5-2.4 3.7S6 9 5.900 7 6.700 3.700 8.200 3.400ZM6.300 12.400l3.700-.4c.3 1.800-.4 3-1.800 3.100s-1.900-1.300-1.900-2.700ZM15.900 8c1.500.3 2.300 1.700 2.100 3.700s-1.200 3.400-2.700 3.200-2.300-1.600-2.200-3.700S14.400 7.700 15.900 8ZM14 16.800l3.700.5c-.1 1.500-.7 2.800-2.100 2.700S13.600 18.600 14 16.800Z',
 sofa:'M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3M3 11.500a2 2 0 0 1 4 0V14h10v-2.500a2 2 0 0 1 4 0V18H3zM6 18v2M18 18v2',
 hammer:'M13.500 6.500 4 16a2.100 2.100 0 0 0 3 3l9.500-9.500M11.500 4.500 15 3l6 6-1.500 3.500-3-1-5-5z',
 brush:'M4 4h13v6H4zM17 6h3v6h-8v3M10.500 15h3v6h-3z',
 bulb:'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900c.7.600 1 1.300 1 2.100h5c0-.8.3-1.500 1-2.100A6 6 0 0 0 12 3Z',bulboff:'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900c.7.600 1 1.300 1 2.100h5c0-.8.3-1.500 1-2.100A6 6 0 0 0 12 3ZM4 4l16 16',
 mail:'M3 6h18v13H3zM3 7l9 7 9-7',
 up:'M12 20V5M5 12l7-7 7 7',heart:'M12 20.500C5 15.500 3 12 3 8.700A4.700 4.700 0 0 1 12 6.500a4.700 4.700 0 0 1 9 2.200c0 3.300-2 6.800-9 11.800Z',
 undo:'M4 9h10a6 6 0 0 1 0 12H9M8 5 4 9l4 4',redo:'M20 9H10a6 6 0 0 0 0 12h5M16 5l4 4-4 4',
 turn:'M20 12a8 8 0 1 1-2.500-5.800M20 3v5h-5',drop:'M12 3S5.500 10.500 5.500 15a6.500 6.500 0 0 0 13 0C18.500 10.500 12 3 12 3Z',
 copy:'M8 8h13v13H8zM4 16H3V3h13v1',
 box:'M3 8l9-5 9 5v9l-9 5-9-5zM3 8l9 5 9-5M12 13v9',check:'M5 12.600 10 17.500 19.500 7',close:'M5 5l14 14M19 5 5 19',back:'M15 4 7 12l8 8',more:'M5 12h.01M12 12h.01M19 12h.01',
 layers:'M12 3 2.500 8 12 13l9.500-5zM2.500 12.500l9.500 5 9.500-5M2.500 17l9.500 5 9.500-5',
 wallcut:'M3 20V9l6-4v15M3 20h18M21 20v-6h-8',wallfull:'M3 20V7l9-4 9 4v13zM12 3v17',walllow:'M3 20v-5h18v5zM3 15l4-3h10l4 3',
 gem:'M7 4h10l4 6-9 11L3 10zM3 10h18M12 4l-3 6 3 11 3-11z',
 deck:'M2 11h20M4 11v9h16v-9M4 11V6M9 11V6M15 11V6M20 11V6M3 6h18',
 roof:'M2 12 12 4l10 8M5 10v10h14V10M10 20v-5h4v5',top:'M4 4h16v16H4zM4 11h8V4M12 11v3M12 20v-3',
 swing:'M12 6v12M4 9c4-3 12-3 16 0M20 9l-4.500.5M20 9l-.5-4M20 16c-4 3-12 3-16 0M4 16l4.500-.500M4 16l.500 4',
 camera:'M3 8h4l2-3h6l2 3h4v12H3zM8.500 13.500a3.500 3.500 0 1 0 7 0 3.500 3.500 0 1 0-7 0',
 sang:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.400 1.400M17.600 17.600 19 19M5 19l1.400-1.400M17.600 6.400 19 5',
 chieu:'M4 16a8 8 0 0 1 16 0M2 16h20M6 20h12M12 3v2M4.500 7.500 6 9M19.500 7.500 18 9',toi:'M20 14.500A8.500 8.500 0 1 1 9.500 4a7 7 0 0 0 10.5 10.5Z',
 chase:'M12 2l4 5h-3v3h-2V7H8zM12 12a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5ZM6.500 22c0-3 2.500-4.500 5.500-4.500s5.500 1.500 5.500 4.500',
 lot:'M3 8V4a1 1 0 0 1 1-1h4M16 3h4a1 1 0 0 1 1 1v4M21 16v4a1 1 0 0 1-1 1h-4M8 21H4a1 1 0 0 1-1-1v-4M7 12l5-4 5 4M8.5 11v5h7v-5',
 locate:'M12 2v3M12 19v3M2 12h3M19 12h3M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
 cam:'M3 8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM15 11l6-3.500v9L15 13z',paw:'M12 12.500c2.600 0 5 2.400 5 4.900 0 1.700-1.200 2.600-2.600 2.600-1 0-1.600-.5-2.400-.5s-1.400.5-2.400.5C8.200 20 7 19.100 7 17.400c0-2.500 2.400-4.900 5-4.900ZM5.200 13.500a1.700 2.200 0 1 0 0-4.400 1.700 2.200 0 0 0 0 4.400ZM18.800 13.500a1.700 2.200 0 1 0 0-4.400 1.700 2.200 0 0 0 0 4.400ZM9.200 8.700a1.700 2.300 0 1 0 0-4.600 1.700 2.300 0 0 0 0 4.600ZM14.800 8.700a1.700 2.300 0 1 0 0-4.600 1.700 2.300 0 0 0 0 4.600Z',
 bridge:'M2 17c5-7 15-7 20 0M2 17v3M22 17v3M7 13V8M12 11.700V6.500M17 13V8M2 11c2 0 4-1 5-3 2 2.500 8 2.500 10 0 1 2 3 3 5 3',may:'M7 18a4.500 4.500 0 0 1-.500-9A6.500 6.500 0 0 1 19 10.500 3.800 3.800 0 0 1 18 18Z',giong:'M7 14a4 4 0 0 1-.500-8A6 6 0 0 1 18 7.500 3.300 3.300 0 0 1 17.500 14M13 11l-3 5h4l-3 5',suong:'M6 11a4 4 0 0 1 .500-5A6 6 0 0 1 18 7.500c1.500.500 2 2 1.500 3.500M3 14.500h18M5 18h14M8 21.500h8',tuyet:'M12 2v20M3.400 7l17.200 10M20.600 7 3.400 17M9.500 3.500 12 6l2.500-2.500M9.500 20.500 12 18l2.500 2.500',
 bao:'M3 8h10a2.700 2.700 0 1 0-2.700-2.700M3 12h15a2.800 2.800 0 1 1-2.800 2.800M3 16h7a2.500 2.500 0 1 1-2.500 2.500M18 5v.1M21 8v.1M15 21v.1M20 21v.1',nang:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.400 1.400M17.600 17.600 19 19M5 19l1.400-1.400M17.600 6.400 19 5',
 xuan:'M12 12c-3-2-3-6 0-8 3 2 3 6 0 8ZM12 12c0-3.600 3.500-5.500 6.500-4 .500 3.500-2.500 5.500-6.500 4ZM12 12c3 2 3 6 0 8-3-2-3-6 0-8ZM12 12c-4 1.500-7-.500-6.500-4 3-1.500 6.500.400 6.500 4Z',ha:'M12 3a8 8 0 0 1 8 8H4a8 8 0 0 1 8-8ZM12 11v7a2.500 2.500 0 0 0 5 0',thu:'M5 19C4 10 9 4 20 4c0 11-6 16-15 15ZM5 19 14 10M10 14v-4M10 14h4',dong:'M12 4a3 3 0 0 1 2.300 5A4.500 4.500 0 0 1 12 19a4.500 4.500 0 0 1-2.300-10A3 3 0 0 1 12 4ZM12 13v.1M12 16v.1M10.900 6.500v.1M13.100 6.500v.1M4 8l4 4M20 8l-4 4',auto:'M20 12a8 8 0 1 1-2.400-5.700M20 3v4.500h-4.500M12 8v4l3 2',
 mua:'M7 15a4 4 0 0 1-.500-8A6 6 0 0 1 18 8.500 3.300 3.300 0 0 1 17.500 15M8 18l-1 3M12.500 18l-1 3M17 18l-1 3',
 trophy:'M7 4h10v6a5 5 0 0 1-10 0zM7 6H3.500c0 3.500 1.200 5.200 3.800 5.500M17 6h3.500c0 3.500-1.200 5.200-3.800 5.500M12 15v3.500M8 20.500h8',
 lock:'M5 10.500h14V21H5zM8 10.500V7a4 4 0 0 1 8 0v3.500',star:'M12 3l2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.800z',
 gift:'M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7C9 7 7 6 7 4.500S9 2.500 12 7c3-4.500 5-4 5-2.500S15 7 12 7Z',
 friends:'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 21c0-4 3-7 7-7s7 3 7 7M16.500 4a3.500 3.500 0 0 1 0 6.600M18 14.500c2.500.800 4 3 4 6.500',
 free:'M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3',
 grid:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',find:'M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13ZM15.500 15.500 21 21',minus:'M5 12h14',plus:'M12 5v14M5 12h14',eye:'M2 12c3-5 6.500-7 10-7s7 2 10 7c-3 5-6.500 7-10 7s-7-2-10-7ZM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',swap:'M4 8h14M15 4l4 4-4 4M20 16H6M9 12l-4 4 4 4',
 party:'M5 21 9.500 8.500l6 6L5 21ZM14 8c0-2 1.500-2 1.500-4M17 11.500c2-1.500 3 0 4.500-1.500M19 5.500h.01M11 4h.01M20.500 15h.01',
 clap:'M8 21c-3-2-4.500-5-5-8l1.500-.500L7 15 5.500 6.500 7 6l2.500 6L9 4.500l1.500-.200 1.500 7 .500-5.500h1.500l.300 6 1.200-3h1.500c0 5-1 9-4 12ZM17 3v3M20.500 5 18.500 7M21.500 9h-2.500',
 stick:'M5 21 15.500 6.500l2.500 1.800L7.500 22.500ZM17.500 3V1.500M20 4.500l1.500-1.500M21.500 8H23M13.500 4l-1-1.500',
 glass:'M6 3h5.500l-.500 6a3 3 0 0 1-5 0ZM8.500 11v8M5.500 20h6M14 6l5.500-1.500 1 6a3 3 0 0 1-4.800 1.300ZM18.700 12.300l1.800 6.500M17.500 20l5-1.300',
 flame:'M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 1.500-4.500 2.500-6.500.500 1.500 1 2 2 2.500C10.500 7 10.500 4.500 12 2ZM12 20a2.800 2.800 0 0 0 2.800-2.800c0-2-1.800-2.700-2.800-4.700-1 2-2.800 2.700-2.800 4.700A2.800 2.800 0 0 0 12 20Z',
 jets:'M5 21h4M15 21h4M7 18c-2.500-3-2-6 0-9 2 3 2.500 6 0 9ZM17 18c-2.500-3-2-6 0-9 2 3 2.500 6 0 9ZM7 5V3M17 5V3M3.500 8 2.500 6.500M20.500 8l1-1.500M10.500 6.500l1-1.500',
 rain:'M4 3l3 2-2 2.500-3-2ZM12 5l3-1 .800 3-3 1ZM18 3l3 1.500-1.500 2.800-2.800-1.500ZM6 11l3 .5-.5 3-3-.5ZM15 11.500l2.500 1.800-1.800 2.500-2.500-1.800ZM3.500 18l2.800-1 1 2.800-2.800 1ZM11 18.500l3 .300-.300 3-3-.300ZM19 17l2.500 1.500-1.500 2.500-2.500-1.500Z',
 palette:'M12 3a9 9 0 1 0 0 18c2.500 0 2-2 1.500-3-.700-1.800.300-3 2-3H18a3 3 0 0 0 3-3c0-5-4-9-9-9ZM7.500 12.500v.1M9 8v.1M13.500 6.800v.1M17.300 9.500v.1',
 stage:'M3 20h18M5 20v-4h14v4M12 16v-5M10 5.500a2 2 0 0 1 4 0V9a2 2 0 0 1-4 0ZM8 9a4 4 0 0 0 8 0M3 3l3.500 6M21 3l-3.500 6',
 shell0:'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
 shell1:'M12 20.500C5 15.500 3 12.500 3 9a4.500 4.500 0 0 1 9-1.500A4.500 4.500 0 0 1 21 9c0 3.500-2 6.500-9 11.500Z',
 shell2:'M12 2.500l2.900 6.100 6.600.800-4.900 4.500 1.300 6.600L12 17.200l-5.900 3.300 1.300-6.600-4.900-4.500 6.600-.800Z',
 shell3:'M12 7.500c5.500 0 10 2 10 4.500s-4.500 4.500-10 4.500S2 14.500 2 12s4.500-4.500 10-4.500ZM12 2c2.500 0 4.500 4.500 4.500 10S14.500 22 12 22s-4.500-4.500-4.500-10S9.500 2 12 2Z',
 shell4:'M12 6c-4-3-8 0-8.500 14M12 6c4-3 8 0 8.500 14M12 6c-2.500-1-4.500 3-4.500 14M12 6c2.500-1 4.500 3 4.500 14M12 6v14',
 shell5:'M12 12c0-2 3-2 3 .500 0 3-4.500 4-6.500 1.500-2.500-3.500.500-8 5-7.500 5.500.500 7.500 6.500 4.500 11-3 4-9.500 4.500-13 1',
 shell6:'M12 22V10M12 10C10 6 6 5 3 8M12 10c2-4 6-5 9-2M12 10c-4-1-7 1-8 6M12 10c4-1 7 1 8 6M12 10c-1-3 0-6 0-8',
 shell7:'M12 20c-1-4-1-6 0-9 1 3 1 5 0 9ZM11 13C9 7 5 4 1.500 4c0 3 1 4 2 5-.500 1.500 1 3 2.500 3.200C6 14 8 15 11 13ZM13 13c2-6 6-9 9.500-9 0 3-1 4-2 5 .500 1.500-1 3-2.500 3.200C18 14 16 15 13 13Z',
 works:'M12 21v-7M12 10V7M12 3v1M5 6l2 2M19 6l-2 2M3.500 12.500h2.500M18 12.500h2.500M7.500 16.500l1.500-1.500M16.500 16.500 15 15',
 music:'M9 17.500V5.500l10-2v12M9 17.500a2.600 2.600 0 1 1-5.200 0 2.600 2.600 0 0 1 5.200 0ZM19 15.500a2.600 2.600 0 1 1-5.200 0 2.600 2.600 0 0 1 5.200 0Z',
 wheel:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5ZM3.500 10.500l6.200.700M20.500 10.500l-6.200.700M12 14.500V21',play:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM8.500 14c1.800 2.300 5.200 2.300 7 0M9 9.500v.1M15 9.500v.1',
 horn:'M3 10v4h4l7 5V5l-7 5zM17.500 9c1.300 1.800 1.300 4.200 0 6M20 6.500c2.600 3.300 2.600 7.700 0 11',pen:'M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19zM13.500 7l3.500 3.500',bin:'M4 7h16M9.500 7V4h5v3M6.500 7l1 13h9l1-13M10.500 11v5M13.500 11v5',bell:'M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21.500h4M12 5V3',
 help:'M8 8.600a4 4 0 1 1 6.200 3.300Q12 13.300 12 15.400M12 20v.1',save:'M4 4h13l3 3v13H4zM8 4v5h7V4M8 20v-7h8v7',
 room:'M4 4h16v16H4zM4 13h7M15 20v-4',join:'M3 5h7v14H3zM14 5h7v14h-7zM7.500 12h9M14.500 9.500l2.500 2.500-2.500 2.500M9.500 9.500 7 12l2.500 2.500',alert:'M12 3.500 2.500 20h19zM12 10v4.500M12 17.300v.1',wall:'M3 6h18v12H3zM3 12h18M9 6v6M15 12v6',door:'M6 21V3h12v18M3 21h18M14.500 12v.1',tile:'M4 4h16v16H4zM12 4v16M4 12h16',
 erase:'M9 20h11M4 14 14 4l6 6-9 9H8zM9 9l6 6',path:'M9 21c-1-5 6-6 5-10S7 7 9 3M17 21c-1-4 5-6 4-10s-6-5-5-8',ground:'M3 14c4-3 14-3 18 0M3 19c4-3 14-3 18 0M8 11c0-3 1-5 4-7M12 11c0-3 2-4 5-5',
 wave:'M2 8c2.500 0 2.500 2 5 2s2.500-2 5-2 2.500 2 5 2 2.500-2 5-2M2 14c2.500 0 2.500 2 5 2s2.500-2 5-2 2.500 2 5 2 2.500-2 5-2',jump:'M14 3.500a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM5 11l5-3.500 3 4-5 4M13 11.500l5 1.500M2 18c2.500 0 2.500 2 5 2s2.500-2 5-2 2.500 2 5 2 2.500-2 5-2',
 pause:'M8.500 5v14M15.500 5v14',tri:'M8 4.500 19.500 12 8 19.500z',clock:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7v5l3.500 2',ear:'M6.500 9.500a5.500 5.500 0 0 1 11 0c0 4.200-3.800 4.800-3.800 8.200a3 3 0 0 1-5.700 1.300M9.700 10a2.300 2.300 0 0 1 4.600 0c0 1.700-1.800 2-1.800 3.600',tap:'M9 12V5.500a1.900 1.900 0 0 1 3.800 0V11l4.700 1c1.500.400 2.100 1.500 1.800 3L18 21h-7.500l-4.300-6.200c1-1.300 2-1.100 2.800-.300M5 7a6 6 0 0 1 11.500-1.500',ivory:'M3 5h18v14H3zM9 19v-6M15 19v-6M7.500 5v8h3V5M13.500 5v8h3V5',
 hang:'M12 3 6 9M12 3l6 6M4 9h16v11H4z',down:'M12 3v11M8 10l4 4 4-4M4 20h16'
};
// The cup of a home that was among the first three of last week.
export const medal=n=>n?'<i class="nsMedal p'+n+'" role="img" aria-label="Nhà đẹp hạng '+n+' tuần trước" title="Nhà đẹp hạng '+n+' tuần trước">'+icon('trophy')+n+'</i>':'';
export const icon=k=>'<svg class="nsIcon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+(k==='more'?3.4:2)+'"><path d="'+paths[k]+'"/></svg>';
export {money};
export const gold=n=>amount(n);
// What the player has to spend. It opens the page that says how to earn more.
export const purse=({coins,gems=0})=>'<button class="nsChip nsPurse" data-do="purse" aria-label="'+money(coins)+' vàng và '+money(gems)+' kim cương. Xem cách có thêm">'+amount(coins)+amount(gems,'gem')+'</button>';
const starRow=(n,of=3)=>'<span class="nsStars" role="img" aria-label="'+n+' trên '+of+' sao">'+Array.from({length:of},(_,i)=>'<i class="'+(i<n?'on':'')+'">'+icon('star')+'</i>').join('')+'</span>';
export {starRow};
export const petFace=id=>'<i class="nsPet" style="background-position:'+(id-1)%7/.06+'% '+Math.floor((id-1)/7)/.06+'%"></i>';

// ---- Pictures ---------------------------------------------------------------
// One sheet per group, six across, in the order of the table. A collection has
// larger pictures, four across, and a banner of its own. The script
// scripts/build-nest-art.mjs draws them from the same models.
export const across=6,rareAcross=4;
export const shelves=Object.fromEntries([...cats.map(([k])=>k),...sets.map(q=>q.id)].map(k=>[k,Object.keys(items).filter(id=>items[id].cat===k)]));
export const buildCells=[...openings.map((o,i)=>'o'+i).slice(1),...roofs.map((_,i)=>'r'+i)];
const cellAt=(n,total,wide=across)=>{const rows=Math.ceil(total/wide);return 'background-size:'+wide*100+'% '+rows*100+'%;background-position:'+(n%wide)/(wide-1)*100+'% '+(rows>1?Math.floor(n/wide)/(rows-1)*100:0)+'%'};
// White or thin pieces that would melt into the pale card get a soft outline there.
const faint=new Set('telescope lamparc fairy flags postlamp caumay sprinkler splanet ystreet cloudsofa bedcloud fridge wallcab bathtub toilet mirrorbath paint4 aircon rugstripe rugheart rugcloud rugflower bunny fence fountain stones gcloud hrug wspa wcabana'.split(' '));
export const thumb=id=>{const {cat}=items[id];return '<i class="nsThumb'+(faint.has(id)?' faint':'')+'" style="background-image:url(art/nest-'+cat+'.webp);'+cellAt(shelves[cat].indexOf(id),shelves[cat].length,placeOf(id)?rareAcross:across)+'"></i>'};
const part=key=>'<i class="nsThumb" style="background-image:url(art/nest-build.webp);'+cellAt(buildCells.indexOf(key),buildCells.length)+'"></i>';
// Papers, floors and grounds share one sheet. Drawing them in the browser takes
// a phone several seconds.
export const skinCells=[...walls.map((_,i)=>'w'+i),...floors.map((_,i)=>'f'+i),...grounds.map((_,i)=>'g'+i)],skinAcross=12;
const skinArt=key=>skinCells.includes(key)?'<i class="nsSwatch" style="background-image:url(art/nest-skins.webp);'+cellAt(skinCells.indexOf(key),skinCells.length,skinAcross)+'"></i>':part(key);
const plan=i=>'<img alt="" width="420" height="300" src="art/nest-start'+i+'.webp">';

// ---- Drawer -----------------------------------------------------------------
// Kho, Kho báu and the four special shelves come first, then those used last (`recent`).
// The other styles stand in the sheet of all shelves, and in the row once picked.
export const tabsOf=(kind,job,recent=[])=>{const all=shelvesOf(kind,job),pin=kind==='job'?firstOf(kind,job).length:2+shelfIds.length,late=recent.map(k=>all.slice(pin).find(t=>t[0]===k)).filter(Boolean);return [...all.slice(0,pin),...late,...all.slice(pin).filter(t=>!late.includes(t)&&t[0][0]!=='@')]};
// Two shelves hold a whole style: the pieces made for them, then the pieces of that
// style from the other shelves. No shelf stands in the row twice.
const whole=['viet','le'];
export const onShelf=(tab,id)=>{const q=items[id];return tab[0]==='@'?q.style===tab.slice(1):q.cat===tab||whole.includes(tab)&&q.style===tab||(tab==='thang'||tab==='khach')&&isStair(id)};
// A guest's room opens with what is missing and the style the guest likes.
const firstOf=(kind,job)=>kind==='job'?[['can','Khách cần'],whole.includes(job.like)?cats.find(([k])=>k===job.like):['@'+job.like,styles[job.like]]]:[['kho','Kho'],['bau','Kho báu','gem']];
const shelvesOf=(kind,job)=>{const first=firstOf(kind,job);return [...first,...[...cats,...shopStyles.filter(k=>!whole.includes(k)).map(k=>['@'+k,styles[k]])].filter(([k])=>!first.some(t=>t[0]===k))]};
// `ask` is a kind the guest still misses: it comes first.
const byStyleId=Object.create(null);
for(const id of Object.keys(items)){
 const st=items[id].style;
 if(st&&!placeOf(id))(byStyleId[st]??=[]).push(id)
}
const onSale=(tab,{state,placed,job,ask})=>
 !job&&tab[0]==='@'?[...byStyleId[tab.slice(1)]||[]]:
 tab==='thang'?['stairs',...shelves.thang]:
 tab==='khach'&&!job?[...shelves.khach,...shelves.thang]:
 tab==='kho'?Object.keys(items).filter(id=>(state.own[id]||0)>(placed[id]||0)).sort((a,b)=>!!placeOf(b)-!!placeOf(a)):
 tab==='can'?Object.keys(items).filter(id=>lent(job,id)&&items[id].tags.some(t=>job.needs[t])).sort(finer).sort((a,b)=>items[b].tags.includes(ask)-items[a].tags.includes(ask)||(items[b].style===job.like)-(items[a].style===job.like)):
 [...shelves[tab]||[],...tab[0]==='@'||whole.includes(tab)?Object.keys(items).filter(id=>items[id].cat!==tab&&onShelf(tab,id)&&(job?lent(job,id):!placeOf(id))):[]];
// The special shelves, vehicles and stairs go by price. The others go
// by how fine a piece is, and Kho shows its best pieces first.
const cheap=(a,b)=>byPrice(items[a],items[b]),finer=(a,b)=>items[a].tier-items[b].tier||cheap(a,b);
const priced=tab=>shelfIds.includes(tab)||tab==='xe'||tab==='thang';
export const listOf=(tab,seen)=>{
 const list=onSale(tab,seen);
 if(tab==='can')return list;
 if(tab==='kho')return list.sort((a,b)=>items[b].tier-items[a].tier||cheap(a,b));
 // In Phòng khách stairs come first while the home can have some and has none, and last
 // otherwise: they have a shelf of their own.
 const steps=tab!=='khach'?0:seen.state.level>=levelForFloor(1)&&!Object.keys(seen.state.own).some(id=>seen.state.own[id]>0&&isStair(id))?1:-1;
 return list.sort((a,b)=>steps*(isStair(b)-isStair(a))||(priced(tab)?cheap(a,b):finer(a,b)))
};
// A dot on a shelf or a tool: something new is in there. `hot` is a rare piece within reach.
const dot=(is,hot)=>is?'<em'+(hot?'':' class="nsDotNew"')+'></em>':'';
// The shelves that still hold something this level has opened.
// Membership is fixed for the owner's shelves. Level, ownership and prices are live.
const shelfMembers=new Map();
export function newTabs(tabs,seen){
 const {state,job}=seen;
 if(state.level<=1)return [];
 return tabs.map(([k])=>k).filter(k=>{
  if(k==='bau')return anySet(state);
  if(k==='kho')return false; // Stock is already owned.
  if(job)return onSale(k,seen).some(id=>newItem(state,id));
  if(!shelfMembers.has(k))shelfMembers.set(k,onSale(k,seen));
  return shelfMembers.get(k).some(id=>newItem(state,id))
 })
}
export const tabRow=(tabs,on,name,news,fresh=[])=>'<div class="nsShelf"><button data-do="shelves" title="Tất cả loại đồ" aria-label="Tất cả loại đồ, tìm theo tên">'+icon('grid')+'<span>Tất cả</span></button><div class="nsTabs" data-row="tabs" role="group" aria-label="'+name+'">'+tabs.map(([k,t,ico])=>'<button data-tab="'+k+'" aria-pressed="'+(k===on)+'">'+(ico?icon(ico):'')+t+dot(k===news||fresh.includes(k),k===news)+'</button>').join('')+'</div></div>';
// Every tool of the builder in sight. Taking down looks unlike putting up.
const toolSkins={roof:'r',door:'o',ground:'g'};
export const toolGrid=(tools,on,state)=>'<div class="nsKit" role="group" aria-label="Dụng cụ" data-count="'+tools.length+'">'+tools.map(([k,t])=>'<button data-tab="'+k+'" aria-pressed="'+(k===on)+'">'+icon(k)+'<span>'+t+'</span>'+dot(state&&toolSkins[k]&&newSkins(state,toolSkins[k]).length)+'</button>').join('')+'</div>';
export const floorPicker=(key,open,tip,follow)=>'<div class="nsBlueprint">'+tip+
 '<button data-do="samples" aria-expanded="'+!!open+'" aria-label="Đổi sàn, đang dùng '+(follow?'mẫu theo sàn bên cạnh':skinOf(key).name)+'">'+(follow?icon('join'):skinArt(key))+'<b>'+(follow?'Theo sàn bên cạnh':skinOf(key).name)+'</b>'+icon('back')+'</button></div>';
export const railRow=on=>'<div class="nsScope" data-row="rail" role="group" aria-label="Lan can">'+rails.map((t,i)=>'<button data-rail="'+i+'" aria-pressed="'+(i===on)+'">'+t+'</button>').join('')+'</div>';
export const followRow=on=>'<button class="nsFollow" data-do="follow" aria-pressed="'+!!on+'">'+icon('join')+'<span><b>Theo sàn bên cạnh</b><small>Tự lát cùng mẫu với sàn sát bên</small></span></button>';
// ---- What is still unfinished ----
export const flawRow=n=>'<button class="nsFlaws" data-do="review">'+icon('alert')+'<span>Còn '+n+' chỗ chưa xong</span><b>Xem</b></button>';
const flawWords={
 gap:q=>['Tường còn hở','Hở '+q.run.length+' m nên phòng chưa khép kín.','Xây kín','Để làm lối đi'],
 floor:q=>['Thiếu gạch sàn',q.cells.length+' ô trong phòng chưa lát.','Lát đủ','Để vậy'],
 door:()=>['Phòng chưa có cửa','Chưa có lối đi vào phòng này.','Gắn cửa','Để vậy'],
 stairs:(q,level)=>[shortFloor(level,q.f).replace('T','Tầng ').replace('sân','Sân')+' chưa có cầu thang','Đặt cầu thang ở tầng '+q.f+' để đi lên.','Chọn cầu thang','Để vậy']
};
export const flawPanel=(q,i,all,level)=>{
 const [name,say,fix,pass]=flawWords[q.kind](q,level),easy=all.filter(o=>o.kind!=='stairs').length;
 return '<div class="nsFlaw"><header>'+icon('alert')+'<p role="status"><b>'+name+'</b><span>'+say+'</span></p><button data-do="endReview" aria-label="Đóng">'+icon('close')+'</button></header><div><button data-do="passFlaw">'+pass+'</button><button class="go" data-do="fixFlaw">'+fix+'</button></div>'+
  (all.length>1?'<div><button data-do="nextFlaw">Chỗ khác '+(i+1)+'/'+all.length+'</button>'+(easy>1?'<button data-do="fixAll">Sửa hết '+easy+' chỗ</button>':'')+'</div>':'')+'</div>'
};
export const eraser=(text,can)=>'<div class="nsErase">'+icon('erase')+'<p>'+text+'</p><span><button data-do="undo"'+(can?'':' disabled')+'>'+icon('undo')+'Hoàn tác</button><button data-do="endErase">'+icon('close')+'Thoát xóa</button></span></div>';
// Picking a flight also places it. Even an owned flight needs the next floor unlocked.
function flight(id,f,state,stock){
 const next=levelForFloor(f+1);
 if(!next)return {locked:true,text:'Đặt ở T'+f+' để lên '+shortFloor(state.level,f)};
 const need=Math.max(next,stock>0?0:items[id].level),locked=state.level<need,onTop=levels[Math.max(need,state.level)-1].full<=f+1;
 return {locked,text:'T'+(f+1)+' → '+(onTop?'Sân thượng':'T'+(f+2))+' · '+(locked?'Cần nhà':'Nhà')+' cấp '+need}
}
export function card(id,{state,placed,free,chosen,f=0,compact=false}){
 const q=items[id],stock=(state.own[id]||0)-(placed[id]||0),step=!free&&isStair(id)?flight(id,f,state,stock):null,shut=step?step.locked:!free&&q.level>state.level&&stock<1;
 const name=compact&&isStair(id)?id==='stairs'?'Gỗ mộc':q.name.replace(/^Cầu thang /,''):q.name;
 const condition=step?'<small class="nsFlight'+(shut?' lock':'')+'">'+(shut?icon('lock'):'')+step.text.replace(' · ','<br>')+'</small>':'';
 const have=free?0:state.own[id]||0,plus=free?0:nextComfort(state,id,placed);
 const foot=free?'<small>Mượn</small>':stock>0?'<small class="have">'+icon('box')+'Kho '+stock+'</small>':shut&&!step?'<small class="lock">'+icon('lock')+'Mở ở cấp nhà '+q.level+'</small>':q.free?'<small class="have">Miễn phí</small>':'<small class="cost">'+ic(kindOf(q))+money(costOf(q))+'</small>',stars=state.shine[id]||0,fresh=!free&&!shut&&newItem(state,id);
 return '<button class="nsCard'+(shut?' shut':'')+(fresh?' nsNew':'')+(q.gems?' gem':isSpecial(id)?' fine':'')+'" data-item="'+id+'" aria-pressed="'+(id===chosen)+'" aria-label="'+q.name+', '+(fresh?'mới mở, ':'')+(step?step.text+', ':'')+(have?'đã có '+have+', ':'')+(free?'':'cộng '+plus+' tim, ')+(free?'cho mượn':stock>0?stock+' món trong kho':shut&&!step?'mở ở cấp nhà '+q.level:priceOf(q))+(stars?', '+(stars+1)+' sao':'')+'">'+thumb(id)+(stars?'<i class="nsShine">'+icon('star').repeat(stars+1)+'</i>':'')+(have?'<em class="nsOwn">Có '+have+'</em>':'')+'<b>'+name+'</b>'+condition+'<span class="nsFoot">'+(free?'':'<small class="nsPlus">'+icon('heart')+'+'+money(plus)+'</small>')+foot+'</span></button>'
}
// An everyday shelf, one group after the other: stairs, then each grade.
export function shelf(tab,ids,s){
 const cards=ids=>ids.map(id=>card(id,s)).join('');
 if(tab==='can'||priced(tab))return '<div class="nsCards">'+cards(ids)+'</div>';
 const kind=id=>tab==='khach'&&isStair(id)?'thang':items[id].tier,groups=[...new Set(ids.map(kind))];
 return '<div class="nsCards">'+groups.map(k=>'<h3 class="nsTier" data-tier="'+k+'">'+(k==='thang'?'Cầu thang':gradeNames[k])+'</h3>'+cards(ids.filter(id=>kind(id)===k))).join('')+'</div>'
}
// A special shelf sells for gold and for diamonds. Two buttons keep them apart, so
// that nobody reads a price wrong. `coin` is the side in view.
export function fineShelf(ids,{coin='coin',...s}){
 if(s.free)return '<div class="nsCards">'+ids.map(id=>card(id,s)).join('')+'</div>';
 const side=k=>ids.filter(id=>kindOf(items[id])===k),have=k=>side(k).filter(id=>s.state.own[id]>0).length,fresh=k=>side(k).some(id=>newItem(s.state,id));
 return '<div class="nsPays" role="group" aria-label="Mua bằng gì">'+Object.entries(units).map(([k,name])=>'<button class="'+k+'" data-coin="'+k+'" aria-pressed="'+(k===coin)+'">'+ic(k)+'<span><small>Mua bằng</small><b>'+name.replace(/^./,c=>c.toUpperCase())+'</b></span><small title="Đã có">'+have(k)+'/'+side(k).length+'</small>'+dot(fresh(k))+'</button>').join('')+'</div><div class="nsCards">'+side(coin).map(id=>card(id,s)).join('')+'</div>'
}
// ---- All shelves in one sheet --------------------------------------------------
const plain=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d').replaceAll('Đ','D').toLowerCase().trim();
const sieves=[['','Tất cả'],['co','Đang có'],['mua','Mua được'],['moi','Chưa sở hữu'],['cap','Mới mở']];
// Shelves with a picture, or the pieces that answer to a word or a sieve.
// Hundreds of pieces can answer. Only the first of them get a card at once, and the others
// as the player scrolls towards them, see nest-sheets.js.
const batch=24;
export const moreCards=({kind,job,...seen},list,from)=>list.slice(from,from+batch).map(id=>card(id,seen)).join('')+(list.length>from+batch?'<i class="nsAhead" data-from="'+(from+batch)+'"></i>':'');
export function matches({query='',sieve='',job,...seen}){
 const {state,placed,user}=seen,word=plain(query),stock=id=>(state.own[id]||0)-(placed[id]||0);if(!word&&!sieve)return null;
 const list=Object.keys(items).filter(id=>(!word||plain(items[id].name+' '+styles[items[id].style]).includes(word))&&
  (job?lent(job,id):(!placeOf(id)||stock(id)>0||mayBuy(id,state,user))&&(!sieve||(sieve==='co'?state.own[id]>0:sieve==='moi'?!state.own[id]:sieve==='cap'?newItem(state,id):mayBuy(id,state,user)&&canPay(items[id],user)&&(!isStair(id)||!flight(id,seen.f??0,state,0).locked)))));
 if(!job)list.sort(cheap);
 return list
}
// The picture of every group in that sheet stands on one small sheet of its own. Without it
// the first look at the groups asks for a large picture of every shelf at once.
const groupPic=k=>k==='kho'?'shoebox':k==='bau'?sets[0].ids[7]:k[0]==='@'?byStyleId[k.slice(1)]?.[0]:shelves[k]?.[0];
export const pickAcross=8,pickSheet='art/nest-picks.webp',pickCells=[...new Set(shelvesOf('own').map(([k])=>groupPic(k)).filter(Boolean))];
const pickArt=id=>pickCells.includes(id)?'<i class="nsThumb'+(faint.has(id)?' faint':'')+'" style="background-image:url('+pickSheet+');'+cellAt(pickCells.indexOf(id),pickCells.length,pickAcross)+'"></i>':thumb(id);
export function finds(o,list=matches(o)){
 const {kind,job,...seen}=o;
 if(!list){
  const pickThumb=k=>(!job||['kho','bau','khach'].includes(k))&&groupPic(k)||onSale(k,{...seen,job})[0];
  const grid=list=>'<div class="nsAlls">'+list.map(([k,t])=>{const id=pickThumb(k);return '<button data-tab="'+k+'"'+(fresh.includes(k)?' class="nsNew"':'')+'>'+(id?pickArt(id):icon('box'))+'<b>'+t+'</b></button>'}).join('')+'</div>';
  const all=shelvesOf(kind,job),fresh=job?[]:newTabs(all,seen),byStyle=t=>t[0][0]==='@';
  return grid(all.filter(t=>!byStyle(t)))+'<h3 class="nsByStyle">Theo phong cách</h3>'+grid(all.filter(byStyle))
 }
 return '<p class="nsNote" role="status">'+(list.length?list.length+' món':'Chưa thấy món nào. Thử tên khác nhé.')+'</p>'+(list.length?'':'<button data-do="clearFind">Xóa tìm kiếm và bộ lọc</button>')+'<div class="nsCards">'+moreCards(o,list,0)+'</div>'
}
export const catalogue=(o,list)=>sheet('Tất cả loại đồ','<div class="nsFilters"><label class="nsFind">'+icon('find')+'<input type="search" data-find="1" enterkeyhint="search" autocomplete="off" placeholder="Tìm theo tên đồ" aria-label="Tìm theo tên đồ" value="'+(o.query||'').replace(/["<>&]/g,'')+'"></label>'+
 (o.job?'':'<div class="nsSieves" role="group" aria-label="Lọc">'+sieves.filter(([k])=>k!=='cap'||o.state.level>1).map(([k,t])=>'<button data-sieve="'+k+'" aria-pressed="'+(k===(o.sieve||''))+'">'+t+'</button>').join('')+'</div>')+'</div><div class="nsFinds">'+finds(o,list)+'</div>');
// ---- Short words over the home ----------------------------------------------------
// The words fit what the player holds: fingers or a mouse.
const words={
 deck:['Kéo trên nóc nhà để lát sân thượng.'],room:['Kéo để vẽ phòng, sát phòng cũ thì tự nối.'],join:['Kéo tường để nới phòng. Chạm tường giữa hai phòng để thông.','Kéo tường để nới phòng. Bấm tường giữa hai phòng để thông.'],wall:['Kéo theo đường kẻ, gần tường khác thì tự nối.'],door:['Chạm mảng tường trống để gắn, chạm lại để tháo.'],tile:['Kéo từ gạch có sẵn để lát nối tiếp.'],
 clear:['Chạm món muốn cất trong nhà, rồi chọn Cất vào kho.','Bấm món muốn cất trong nhà, rồi chọn Cất vào kho.'],
 erase:['Chạm để xóa tường, kéo để xóa vùng.'],roof:['Mái tự ôm theo tường nhà.'],ground:['Chọn mặt đất quanh nhà.'],path:['Kéo trên sân để vẽ lối đi. Chạm một đoạn để đổi kiểu cả đoạn.','Kéo trên sân để vẽ lối đi. Bấm một đoạn để đổi kiểu cả đoạn.'],
 deco:['Chạm món đồ trong nhà để sửa, hoặc chọn món mới.','Bấm món đồ trong nhà để sửa, hoặc chọn món mới.'],held:['Kéo món đồ để dời. Chạm chỗ trống để xong.','Kéo món đồ để dời. Bấm chỗ trống để xong.'],ghost:['Kéo món đồ tới chỗ ưng ý.'],
 'w:one':['Chạm từng mảng tường, hoặc kéo dọc tường để dán liền nhiều mảng.','Bấm từng mảng tường, hoặc kéo dọc tường để dán liền nhiều mảng.'],'w:line':['Chạm một bức tường, cả bức đổi theo.','Bấm một bức tường, cả bức đổi theo.'],
 'w:room':['Chạm một bức tường, cả phòng đổi theo.','Bấm một bức tường, cả phòng đổi theo.'],'w:out':['Chạm vào nhà, toàn bộ mặt ngoài đổi theo.','Bấm vào nhà, toàn bộ mặt ngoài đổi theo.'],'w:all':['Chạm một bức tường, mọi phòng trong nhà đổi theo.','Bấm một bức tường, mọi phòng trong nhà đổi theo.'],
 'f:one':['Chạm từng ô sàn, hoặc kéo để lát liền nhiều ô.','Bấm từng ô sàn, hoặc kéo để lát liền nhiều ô.'],'f:room':['Chạm vào sàn, cả phòng đổi theo.','Bấm vào sàn, cả phòng đổi theo.'],'f:all':['Chạm vào sàn, mọi phòng trong nhà đổi theo.','Bấm vào sàn, mọi phòng trong nhà đổi theo.'],
look:['Chạm sàn để đi và ngắm nhà.','Bấm vào sàn để đi và ngắm nhà.'],
 walk:['Chạm sàn để đi, chạm đồ vật để dùng.','Bấm vào sàn để đi, bấm đồ vật để dùng.']
};
export const hintOf=(key,mouse)=>words[key]?.[mouse?1:0]||words[key]?.[0]||'';
// ---- Kho báu ------------------------------------------------------------------
const banner=set=>'<img class="nsBanner" alt="" width="900" height="500" loading="lazy" src="art/nest-set-'+set.id+'.webp">';
const goalText=q=>goals[q.goal].replace('{n}',money(q.need));
// What stands between the player and the next piece of a collection.
const steps={kinds:'loại đồ',stars:'sao',full:'đơn 3 sao',gleam:'đồ 3 sao',skins:'mẫu',hero:'cấp nhân vật',pets:'loại Pet',fish:'loài cá',garden:'điểm vườn',guard:'màn'};
const soon=l=>l.closed?'<span>'+icon('lock')+items[l.now.id].name+' · Nhà cấp '+l.set.level+(l.goal?' · '+money(Math.min(l.goal.at,l.goal.need))+'/'+money(l.goal.need)+' '+steps[l.goal.goal]:'')+' · '+money(items[l.now.id].price)+' vàng</span>':!l.now?icon('check')+'Đã đủ bộ':l.now.state==='gift'?icon('gift')+'Nhận quà đủ bộ':l.now.state==='open'?'Mua được: '+items[l.now.id].name:goalText(l.now)+' · '+money(l.now.at)+'/'+money(l.now.need);
// The next collection to open keeps its colours, so that there is something to look forward to.
export const treasury=(list,state)=>'<div class="nsSets">'+list.map(l=>'<button class="nsSet'+(newSet(state,l.set)?' nsNew':'')+(l.closed?l===list.find(q=>q.closed)?' soon':' shut':'')+(l.now&&/open|gift/.test(l.now.state)?' news':'')+'" data-set="'+l.set.id+'" style="--ink:'+l.set.ink[1]+'">'+banner(l.set)+(l.set.grade?'<em class="nsGrade">'+l.set.grade+'</em>':'')+'<span><b>'+l.set.name+'</b><i>'+l.have+'/'+l.list.length+'</i></span><small>'+soon(l)+'</small></button>').join('')+'</div>';
// The ladder of one collection: what is owned, what can be bought now, what the
// next piece asks for, and the shapes of those that come later.
// Where a goal is reached. The other islands and Vườn Hộ Vệ lie outside the home.
const goalDoors={kinds:'Xem đồ chưa có',stars:'Mở đơn khách',full:'Mở đơn khách',gleam:'Chọn đồ để nâng',skins:'Chọn mẫu mới',pets:'Đến '+places.pets,fish:'Đến '+places.fish,garden:'Đến '+places.farm,guard:'Đến Vườn Hộ Vệ'};
export function collection(l,{state,placed,coins}){
 const row=(q,i)=>{
  const it=items[q.id],stock=(state.own[q.id]||0)-(placed[q.id]||0),last=i===l.list.length-1;
  const text=q.state==='own'?'<small class="have">'+icon('check')+'Có '+state.own[q.id]+(stock>0?' · '+stock+' trong kho':', đã đặt trong nhà')+'</small>':q.state==='gift'?'<small>Quà cho người có đủ bảy món</small>':q.state==='open'?'<small>Đã mở, mua được rồi</small>':
   last?'<small>'+icon('gift')+'Quà khi đủ bảy món</small>':'<small>'+(q.state==='shut'?icon('lock'):'')+goalText(q)+'</small>'+(q.state==='next'?'<span class="nsStep"><span class="nsBar"><i style="width:'+Math.min(100,q.at/q.need*100)+'%"></i></span>'+money(q.at)+'/'+money(q.need)+'</span>':'');
  const act=q.state==='gift'?'<button class="go" data-take="'+q.id+'">Nhận</button>':q.state==='open'?coins<it.price?'<button disabled>Thiếu '+money(it.price-coins)+'</button>':'<button class="go" data-take="'+q.id+'">'+gold(it.price)+'</button>':q.state==='next'&&goalDoors[q.goal]?'<button data-goal="'+q.goal+'" aria-label="'+goalDoors[q.goal]+' để mở '+it.name+'">'+goalDoors[q.goal]+'</button>':q.state!=='own'?'':stock>0?'<button data-place="'+q.id+'">Đặt</button>':last?'':'<button data-take="'+q.id+'" aria-label="Mua thêm '+it.name+', '+it.price+' vàng"'+(coins<it.price?' disabled':'')+'>+ '+gold(it.price)+'</button>';
  return '<li class="'+q.state+(last?' prize':'')+'">'+(q.state==='own'?thumb(q.id):'<button class="nsTry" data-try="'+q.id+'" aria-label="Xem thử '+it.name+' trong nhà" title="Xem thử trong nhà">'+thumb(q.id)+icon('eye')+'</button>')+'<div><b>'+it.name+'</b><small class="nsPlus">'+icon('heart')+'+'+money(nextComfort(state,q.id,placed))+'</small>'+text+'</div>'+act+'</li>'
 };
 return sheet(l.set.name,banner(l.set)+'<p class="nsNote">'+(l.set.grade?'<b>'+l.set.grade+'</b> · ':'')+l.set.say+' '+(l.closed?'Bộ này mở khi nhà lên <b>cấp '+l.set.level+'</b>, bạn đang ở cấp '+state.level+'.':'Có <b>'+l.have+'/'+l.list.length+'</b> món. Mỗi món mở sau món đứng trước.')+' Chạm hình để xem thử trong nhà.</p><ol class="nsLadder">'+l.list.map(row).join('')+'</ol>')
}
export function found(id,l){
 const it=items[id],prize=isPrize(id),next=l.now;
 return sheet(prize?'Đủ bộ '+l.set.name+'!':'Món mới trong Kho báu','<div class="nsFound'+(prize?' prize':'')+'" style="--ink:'+l.set.ink[1]+';--pale:'+l.set.ink[0]+'"><i class="nsRays"></i>'+thumb(id)+'<b>'+it.name+'</b><p>'+icon('heart')+'+'+it.comfort+' điểm ấm cúng khi đặt trong nhà</p></div>'+
  (next?'<p class="nsNote">Món tiếp theo là <b>'+items[next.id].name+'</b>. '+(next.state==='gift'?'Bạn nhận được ngay!':next.state==='open'?'Bạn mua được ngay!':goalText(next)+', bạn đang có '+money(next.at)+'.')+'</p>':'<p class="nsNote">Bạn đã sưu tập trọn vẹn '+l.list.length+' món. Đặt năm món trong một phòng để nhận thêm điểm cùng phong cách.</p>'),
  '<button data-set="'+l.set.id+'">Xem bộ sưu tập</button><button class="go" data-place="'+id+'">Đặt vào nhà</button>')
}
export const skinOf=key=>skins[key[0]][key.slice(1)];
// Who gives a finish that no shop sells.
const giver=key=>vipJobs.findIndex(j=>j.skin===key);
// `left` says how many more of a door, a tile or a paper the player can use.
const ready=(state,key,free,left)=>free||hasSkin(state,key)&&left>0;
const plenty=()=>Infinity,pieceOf=k=>k==='f'?'ô':'mảng';
// What `n` of a finish cost, as something to pay.
export const priceFor=(key,n=1)=>({...skinOf(key),price:n*unitOf(key)});
const cost=(state,key,free,left)=>{const q=skinOf(key);return ready(state,key,free,left)?'':q.only&&!hasSkin(state,key)?'<small>'+icon('gift')+'Quà tặng</small>':q.manor&&!hasSkin(state,key)?'<small>'+icon('home')+'Theo mẫu nhà</small>':q.level>state.level?'<small class="lock">'+icon('lock')+'Mở ở cấp nhà '+q.level+'</small>':'<small class="cost">'+ic(kindOf(q))+money(costOf(priceFor(key)))+(bySquare(key)?' / '+pieceOf(key[0]):'')+'</small>'};
const stockOf=(key,free,left)=>!free&&bySquare(key)&&left<Infinity?'<small class="have">Còn '+left+' '+pieceOf(key[0])+'</small>':'';
const picked=on=>on?'<em class="nsTick">'+icon('check')+'</em>':'';
const label=(state,key,free,left)=>{const q=skinOf(key);return q.name+(ready(state,key,free,left)?!free&&bySquare(key)&&left<Infinity?', còn '+left+' '+pieceOf(key[0]):'':q.only&&!hasSkin(state,key)?', quà của khách quý':q.manor&&!hasSkin(state,key)?', có trong '+manors[q.manor].name:', '+priceOf(priceFor(key))+(bySquare(key)?' một '+pieceOf(key[0]):''))};
// What the shop sells comes first, by price, then gifts, then what belongs to a grand home.
// Doors stand before windows.
const bySkin=(a,b)=>{const p=skinOf(a),q=skinOf(b),from=k=>k.manor?2:k.only?1:0;return !!q.door-!!p.door||from(p)-from(q)||byPrice(p,q)};
export const swatches=(kind,{state,free,chosen,owned,left=plenty})=>'<div class="nsSwatches">'+skinCells.filter(key=>key[0]===kind&&(!owned||ready(state,key,free,left(key)))).sort(bySkin).map(key=>{const n=left(key);const fresh=!free&&newSkin(state,key);return '<button'+(fresh?' class="nsNew"':'')+' data-skin="'+key+'" aria-pressed="'+(key===chosen)+'" aria-label="'+label(state,key,free,n)+(fresh?', mới mở':'')+'">'+skinArt(key)+picked(key===chosen)+'<b>'+skinOf(key).name+'</b>'+(cost(state,key,free,n)||stockOf(key,free,n))+'</button>'}).join('')+'</div>';
export const parts=(kind,{state,free,chosen,left=plenty})=>'<div class="nsCards">'+(kind==='o'?'<button class="nsCard nsNoDoor" data-skin="o0" aria-pressed="'+(chosen==='o0')+'">'+icon('erase')+picked(chosen==='o0')+'<b>Gỡ cửa</b><small class="have">Tường trơn</small></button>':'')+buildCells.filter(key=>key[0]===kind).sort(bySkin).map(key=>{const n=left(key);const fresh=!free&&newSkin(state,key);return '<button class="nsCard'+(fresh?' nsNew':'')+'" data-skin="'+key+'" aria-pressed="'+(key===chosen)+'" aria-label="'+label(state,key,free,n)+(fresh?', mới mở':'')+'">'+part(key)+picked(key===chosen)+'<b>'+skinOf(key).name+'</b>'+(cost(state,key,free,n)||'<small class="have">'+(free?'Mượn':freeSkin(key)?'Miễn phí':key[0]==='o'?'Có '+n:'Đã có')+'</small>')+'</button>'}).join('')+'</div>';
// Walls or floors, and how much one touch changes.
const scopeNames={w:{one:'Từng mảng',line:'Cả bức',room:'Cả phòng',out:'Mặt ngoài',all:'Mọi phòng'},f:{one:'Từng ô',room:'Cả phòng',all:'Mọi phòng'}};
// The way over the lawn: how it is made, the brush, and the surfaces with their level.
export const pathAcross=6;
export const pathArt=id=>'<i class="nsSwatch" style="background-image:url(art/nest-paths.webp);'+cellAt(id,lanes.length,pathAcross)+'"></i>';
export const pathPanel=({kind,pen,chosen,level,left},list)=>'<div class="nsScope" data-row="pen" role="group" aria-label="Bút vẽ lối đi">'+[['slim','Nét hẹp'],['mid','Nét vừa'],['wide','Nét rộng'],['off','Xóa lối']].map(([k,t])=>'<button data-pen="'+k+'" aria-pressed="'+(k===pen)+'">'+t+'</button>').join('')+'</div>'+
 list('<div class="nsScope" data-row="lane" role="group" aria-label="Cách làm lối đi">'+[['auto','Tự nối cửa'],['own','Tự vẽ'],['none','Không lối']].map(([k,t])=>'<button data-lane="'+k+'" aria-pressed="'+(k===kind)+'">'+t+'</button>').join('')+'</div><div class="nsSwatches">'+
 lanes.map((q,i)=>[q,i]).filter(([,i])=>i||kind==='auto').sort((a,b)=>(a[0]?.level||0)-(b[0]?.level||0)||a[1]-b[1]).map(([q,i])=>{const shut=q?.level>level,name=q?.name||'Theo cấp nhà';const have=q?Math.max(0,left(i)):0;return '<button data-path="'+i+'" aria-pressed="'+(i===chosen)+'" aria-label="'+name+(shut?', mở ở cấp nhà '+q.level:!q?', miễn phí':have?', còn '+have+' ô':', '+money(q.price)+' vàng một ô')+'">'+pathArt(i)+picked(i===chosen)+'<b>'+name+'</b>'+(shut?'<small class="lock">'+icon('lock')+'Mở ở cấp nhà '+q.level+'</small>':!q?'<small class="have">Miễn phí</small>':have?'<small class="have">Còn '+have+' ô</small>':'<small class="nsEach">'+amount(q.price)+'/ô</small>')+'</button>'}).join('')+'</div>');
// A drawing on trial: how many squares it still needs, and the one step that keeps it.
export const laneBar=(list,price,user)=>{const n=list.reduce((n,q)=>n+q.n,0),short=lacks({price},user);return '<div class="nsBuy nsLaneBill"><p><b>'+(list.length>1?list.length+' kiểu lối đi':lanes[list[0].id].name)+'</b> <span class="way">'+(list.length>1?list.map(q=>lanes[q.id].name+' '+q.n+' ô').join(', '):n+' ô, mỗi ô '+money(lanes[list[0].id].price)+' vàng')+'</span></p><button class="nsOff" data-do="untry" aria-label="Bỏ lối vừa vẽ" title="Bỏ lối vừa vẽ">'+icon('close')+'</button>'+(short?'<button data-do="purse">Thiếu '+amount(short)+'</button>':'<button class="go" data-do="payLane">Lát '+n+' ô '+amount(price)+'</button>')+'</div>'};
export const paintTabs=(k,scope,state)=>'<div class="nsTabs nsPaint" role="group" aria-label="Sơn">'+[['w','wall','Tường'],['f','tile','Sàn']].map(([t,i,n])=>'<button data-tab="'+t+'" aria-pressed="'+(k===t)+'">'+icon(i)+n+dot(state&&newSkins(state,t).length)+'</button>').join('')+'</div><div class="nsScope" data-row="scope" role="group" aria-label="Mỗi lần chạm đổi bao nhiêu">'+Object.entries(scopeNames[k]).map(([s,t])=>'<button data-scope="'+s+'" aria-pressed="'+(s===scope)+'">'+t+'</button>').join('')+'</div>';
export const roofRow=on=>'<div class="nsDots" data-row="roof" role="group" aria-label="Màu mái">'+roofColors.map(([n,c],i)=>'<button data-roof="'+i+'" aria-pressed="'+(i===on)+'" aria-label="'+n+'"><i class="'+(pale(parseInt(c.slice(1),16))?'':'deep')+'" style="background:'+c+'">'+(i===on?icon('check'):'')+'</i></button>').join('')+'</div>';
// Under the list: what is on show in the home right now, what it adds, and the
// one step that makes it stay.
const useWord={w:{one:'Dán mảng này',line:'Dán bức này',room:'Dán phòng này',out:'Dán mặt ngoài',all:'Dán mọi phòng'},f:{one:'Lát ô này',room:'Lát phòng này',all:'Lát mọi phòng'}};
// `short` is how many of it must be bought for what is on show, 0 when all is there.
export const buyBar=(state,key,user,free,trial,short)=>{
 if(key==='o0')return '';
 const mine=free||!short,shown=trial?.key===key,k=key[0],squares=bySquare(key);
 if(mine&&!shown)return '';
 const p=skinOf(key),i=giver(key),off=shown?'<button class="nsOff" data-do="untry" aria-label="Bỏ xem thử '+p.name+'" title="Bỏ xem thử">'+icon('close')+'</button>':'',
  say='<p><b>'+p.name+'</b> '+(shown?'<span class="nsLive">'+icon('eye')+'Đang xem thử'+(trial.gain>0?' · '+icon('heart')+'+'+money(trial.gain):'')+'</span>':'');
 if(mine)return '<div class="nsBuy">'+say+'</p>'+off+'<button class="go" data-do="useSkin">'+useWord[k][trial.scope]+'</button></div>';
 if(p.only&&!hasSkin(state,key))return '<div class="nsBuy">'+say+' Quà của '+ranks[vipJobs[i].rank].name.toLowerCase()+', khi bạn làm xong đơn “'+vipJobs[i].name+'”.</p>'+off+'<button data-do="vip">'+icon('mail')+'Xem đơn</button></div>';
 if(p.manor&&!hasSkin(state,key))return '<div class="nsBuy">'+say+' Có trong '+manors[p.manor].name+'.</p>'+off+'<button data-manor="'+p.manor+'">'+icon('home')+'Mẫu nhà</button></div>';
 const pay=priceFor(key,short),piece=pieceOf(k),all=shown&&trial.count-short,way=k==='o'?'Mua một cái, gắn được một chỗ.':!squares?'Mua một lần, dùng cho cả nhà.':!shown?'Chạm '+(k==='f'?'sàn':'tường')+' để xem thử. Mỗi '+piece+' '+priceOf(priceFor(key))+'.':all>0?'Đã có '+all+' '+piece+', cần thêm '+short+'.':'Mỗi '+piece+' '+priceOf(priceFor(key))+'.';
 return '<div class="nsBuy">'+say+(p.level>state.level?'':' <span class="way">'+way+'</span>')+'</p>'+off+(p.level>state.level?'<button data-do="grow">'+icon('lock')+'Mở ở cấp nhà '+p.level+'</button>':squares&&!shown?'':lacks(pay,user)?'<button data-do="purse">Thiếu '+amount(lacks(pay,user),kindOf(pay))+'</button>':'<button class="go" data-do="buySkin">Mua '+(squares?short+' '+piece+' ':'')+tag(pay)+'</button>')+'</div>'
};

// ---- The piece in hand --------------------------------------------------------
const pale=c=>((c>>16&255)*.299+(c>>8&255)*.587+(c&255)*.114)>150;
// `gain` is what the home would really win with this piece, `short` what the next
// level still misses then, `told` what just happened to it.
// `shut` says why it cannot be bought yet, `effects` what it does in this home.
// Keep the silhouette of every interaction rig. Only standalone décor
// can be tilted or resized. An old nonstandard piece can still be reset.
export const resizable=id=>!isRow({id})&&!useOf(id)&&items[id].kind==='f';
function finishes(it){
 const palette=(list,wood,label)=>'<div class="nsFinishRow"><b>'+label+'</b><div class="nsPalette" data-row="'+label+'" aria-label="'+label+'">'+list.map((c,i)=>{
  const value=wood?it.c%16+16*i:it.c-it.c%16+i;
  const ink=c?'#'+c.toString(16).padStart(6,'0'):'transparent';
  return '<button data-tool="finish'+value+'" aria-pressed="'+(value===it.c)+'" aria-label="'+label+' '+(i||'gốc')+'"><i style="background:'+ink+'">'+(i?'':'↺')+'</i></button>'
 }).join('')+'</div></div>';
 const control=(key,title,value,unit)=>'<div class="nsAdjust"><button data-tool="'+key+'-" aria-label="Giảm '+title+'">−</button><b>'+title+' '+value+unit+'</b><button data-tool="'+key+'+" aria-label="Tăng '+title+'">+</button></div>';
 return (hasTint(it.id)?palette(tints,false,'Màu'):'')+(hasWood(it.id)?palette(woods,true,'Gỗ'):'')+
  (resizable(it.id)?control('scale','Cỡ',it.s,'%')+control('tilt','Nghiêng',it.t||0,'°'):'')+
  '<button class="nsResetPiece" data-tool="original">Mẫu gốc</button>'
}
// The piece as it stands beside the one that the next star makes of it.
export const starNames=['Bản thường','Bạc băng','Vàng ngọc'];
export function starSheet(it,{state,coins,many}){
 const q=items[it.id],n=state.shine[it.id]||0,cost=shineCost(it.id,n+1),side=n=>({name:(n+1)+' sao · '+starNames[n],picture:'<canvas width="320" height="270" data-stars="'+n+'" aria-hidden="true"></canvas>'}),worth=n=>Math.round(q.comfort*(1+n*shine.bonus/100));
 return sheet('Nâng sao '+q.name.toLowerCase(),versus(side(n),side(n+1),[['Điểm ấm cúng mỗi món',worth(n),worth(n+1)]])+
  '<p class="nsNote">'+(many>1?'Cả '+many+' món '+q.name.toLowerCase()+' trong nhà cùng đổi, món mua thêm sau này cũng vậy.':'Món cùng loại mua thêm sau này cũng có sẵn '+(n+2)+' sao.')+'</p>',
  '<button data-do="shut">Để sau</button>'+(coins<cost?'<button data-do="purse">Thiếu '+gold(cost-coins)+'</button>':'<button class="go" data-do="shineNow">Nâng sao '+gold(cost)+'</button>'))
}
// No room is left. The largest home has no next level to offer.
export const fullHome=level=>'Nhà đã đủ '+levels[level-1].room+' món. '+(levels[level]?'Nâng cấp nhà hoặc cất bớt đồ để đặt thêm.':'Cất một món để đặt món mới.');
export function inspector(it,{state,free,ghost,shut,effects=[],coins,user,part:open,room,gain,short,told,stock}){
 const q=items[it.id],star=(state.shine[it.id]||0)+1,lack=lacks(q,user),low=q.name.toLowerCase();
 const tool=(k,ico,text,o={})=>'<button data-tool="'+k+'"'+(o.off?' disabled':'')+(o.fold?' aria-pressed="'+(open===k)+'"':o.on!==undefined?' aria-pressed="'+o.on+'"':'')+(o.key?' title="'+text+' · phím '+o.key+'"':'')+'>'+icon(ico)+'<span>'+text+'</span></button>';
 const facts=told||(free?'Cho mượn':ghost?icon('heart')+'+'+money(gain)+' điểm · '+(state.own[it.id]?'đã có '+state.own[it.id]:'chưa có')+(short>0?' · còn thiếu '+money(short):short===0?' · đủ điểm lên cấp':''):gradeNames[q.tier]+' · '+styles[q.style]+' · '+icon('heart')+Math.round(comfortOf(state,it.id))+(star>1?' · '+star+' sao':''));
 const head='<header><b>'+(ghost?'<i class="nsLive">'+icon('eye')+'Xem thử</i>':'')+q.name+'</b><small'+(told?' class="told"':'')+'>'+facts+'</small></header>';
 let more='';
 if(open==='more'&&!free)more='<div class="nsBuy">'+(isPrize(it.id)?'<p>Mỗi nhà chỉ có một '+low+'.</p>':'<p>Thêm một '+low+' nữa.</p>')+'<button data-tool="copy"'+(isPrize(it.id)?' disabled':'')+'>'+icon('copy')+'Nhân bản'+(isPrize(it.id)?'':stock>0?'<small>có '+stock+'</small>':tag(q))+'</button></div>'+
  '<div class="nsBuy">'+(star>2?'<p>'+icon('star')+'Đã đạt 3 sao, cao nhất rồi.</p>':'<p>Lên <b>'+(star+1)+' sao · '+starNames[star]+'</b></p><button data-do="shine">'+icon('star')+'Xem bản '+(star+1)+' sao'+gold(shineCost(it.id,star))+'</button>')+'</div>';
 if(open==='more'&&!free&&(it.c||it.t||it.s!==100||hasTint(it.id)||hasWood(it.id)||resizable(it.id)))more='<div class="nsTools nsDetail">'+tool('finish','brush','Chỉnh mẫu')+'</div>'+more;
 if(open==='finish'&&!free)more=finishes(it);
 if(!open&&!ghost&&isRow(it))more='<button class="nsLink" data-tool="link">'+icon('plus')+'<span>Nối thêm đoạn</span>'+(free?'':stock>0?'<small>có '+stock+'</small>':tag(q))+'</button>';
 if(ghost&&!more&&effects.length)more='<ul class="nsDoes">'+effects.map(([k,t,plus])=>'<li'+(plus?' class="plus"':'')+'>'+icon(k)+'<span>'+t+'</span></li>').join('')+'</ul>';
 if(shut)more='<p class="nsNote">'+(shut.set?'Món hiếm của bộ <b>'+shut.name+'</b> trong Kho báu.':'Mua được khi nhà lên cấp '+shut.level+', giá '+priceOf(q)+'.')+'</p>'+more;
 else if(ghost&&(room<1||lack))more='<p class="nsNote">'+(room<1?fullHome(state.level):q.gems?'Kim cương có từ nhiệm vụ hằng ngày và quà lên cấp.':'Làm đơn của khách để kiếm thêm vàng.')+'</p>'+more;
 const tools=(kindAt(it)==='w'?'':tool('turn','turn','Xoay',{key:'R'}))+(q.hang?tool('hang',it.hung?'down':'hang',it.hung?'Đặt xuống':'Treo tường'):'')+(ghost?'':free?tool('copy','copy','Nhân bản'):tool('more','more','Thêm',{fold:1})),row=tools&&'<div class="nsTools">'+tools+'</div>';
 // The way out and the way on keep their places before and after buying.
 const acts='<div class="nsActs">'+(ghost?'<button data-tool="drop" title="Hủy xem thử · phím Esc">Hủy xem thử</button>'+(shut?shut.set?'<button data-set="'+shut.set+'">'+icon('gem')+'Xem cách mở</button>':'<button data-do="grow">'+icon('lock')+'Mở ở cấp nhà '+shut.level+'</button>':room<1?levels[state.level]?'<button data-do="grow">Xem nâng cấp</button>':'<button data-do="clear">'+icon('box')+'Chọn món để cất</button>':lack?'<button data-do="purse">Thiếu '+amount(lack,kindOf(q))+'</button>':'<button class="go'+(q.gems?' gem':'')+'" data-do="buy" title="Mua · phím Enter">Mua '+tag(q)+'</button>'):
  '<button data-tool="store" title="'+(free?'Trả lại':'Cất vào kho')+' · phím Delete">'+icon('box')+(free?'Trả lại':'Cất vào kho')+'</button><button data-tool="done" title="Xong · phím Enter">'+icon('check')+'Xong</button>')+'</div>';
 return '<section class="nsHeld" aria-label="'+q.name+'">'+head+(more?'<div class="nsMid" data-row="mid:'+open+'">'+more+'</div>':'')+row+acts+'</section>'
}

// ---- Sheets -------------------------------------------------------------------
export const sheet=(title,body,foot='')=>'<header><h2>'+title+'</h2><button data-do="shut" aria-label="Đóng">'+icon('close')+'</button></header><div class="nsBody">'+body+'</div>'+(foot?'<footer>'+foot+'</footer>':'');
const bar=(now,of)=>'<span class="nsBar"><i style="width:'+Math.min(100,now/of*100)+'%"></i></span>';
// How to earn more of both. `want` is what the piece in hand still misses.
export function purseSheet({coins,gems,want,topup,away}){
 const {low,high}=earned(),{give,get}=trade(),row=(kind,title,text,button)=>'<li>'+icon(kind)+'<p><b>'+title+'</b>'+text+'</p>'+button+'</li>',go=(k,t)=>away?'':'<button data-away="'+k+'">'+t+'</button>';
 return sheet('Vàng và kim cương','<div class="nsWealth"><p class="coin">'+ic('coin')+'<b>'+money(coins)+'</b><small>vàng</small></p><p class="gem">'+ic('gem')+'<b>'+money(gems)+'</b><small>kim cương</small></p></div>'+
  (want?'<p class="nsNote">Bạn còn thiếu <b>'+money(want.n)+' '+units[want.kind]+'</b> để có '+want.name+'.</p>':'')+
  '<h3>Kiếm kim cương</h3><ul class="nsEarn">'+row('check','Nhiệm vụ hằng ngày','Mỗi nhiệm vụ được '+(low<high?low+' đến '+high:high)+' kim cương, ngày nào cũng có việc mới.',go('quests','Mở'))+row('up','Quà lên cấp','Cấp nhân vật càng cao, quà càng nhiều kim cương.',go('journey','Mở'))+(topup?row('plus','Nạp thêm','Nhận kim cương ngay.',go('topup','Nạp')):'')+'</ul>'+
  '<h3>Kiếm vàng</h3><ul class="nsEarn">'+row('mail','Đơn khách','Mỗi đơn mới được '+money(nestPay.jobGold)+' vàng, thêm '+money(nestPay.starGold)+' vàng mỗi sao.',away?'':'<button data-do="jobs">Mở</button>')+row('swap','Đổi kim cương',money(give)+' kim cương đổi được '+money(get)+' vàng.',go('wallet','Đổi'))+'</ul>')
}
// `homes` says for each home how cosy it is and how many pieces stand in it.
export function start(homes){
 return '<div class="nsStart"><h2>Chọn ngôi nhà đầu tiên</h2><p>Sau này bạn đập tường, xây thêm phòng và đổi mọi thứ tùy ý.</p><div class="nsPlans" role="group" aria-label="Ba mẫu nhà">'+packs.map((p,i)=>'<button data-pack="'+i+'" aria-pressed="false">'+plan(i)+'<span><b>'+p.name+'</b><span>'+p.say+'</span><small>'+icon('heart')+money(homes[i].score)+'/'+money(levels[1].need)+' điểm lên cấp 2</small><small>'+icon('box')+'Còn '+(levels[0].room-homes[i].count)+' chỗ đặt đồ</small></span></button>').join('')+'</div></div><div class="nsChoose"><button class="go" data-do="choose" disabled>Chạm một ngôi nhà để chọn</button></div>'
}
const fact=(a,b,c)=>'<li><span>'+a+'</span><b>'+b+'</b>'+(c?'<em>'+c+'</em>':'')+'</li>';
// What the next level brings.
function gains(state,count){
 const now=levels[state.level-1],next=levels[state.level],row=fact;
 const fresh=Object.values(items).filter(q=>q.level===state.level+1).length+[walls,floors,roofs,grounds,openings].flat().filter(q=>q?.level===state.level+1&&!q.only&&!q.manor).length;
 return '<ul class="nsFacts">'+row('Khu đất',now.w+' × '+now.d+' m',next.w*next.d>now.w*now.d?next.w+' × '+next.d+' m':'')+row('Số tầng',now.full,next.full>now.full?next.full:'')+(next.floors-next.full>now.floors-now.full?row('Sân thượng','','Mở'):'')+row('Sức chứa',count+'/'+now.room+' món',next.room+' món')+(fresh?row('Đồ mới trong cửa hàng','',fresh+' món'):'')+sets.filter(q=>q.level===state.level+1).map(q=>row('Kho báu mới','',q.name)).join('')+ranks.filter(q=>q.level===state.level+1).map(q=>row('Khách quý mới','',q.name)).join('')+Object.values(manors).filter(q=>q.level===state.level+1).map(q=>row('Mẫu nhà mới','',q.name)).join('')+'</ul>'
}
const openedLink=state=>state.level>1?'<button data-do="fresh">'+icon('gift')+'Món mới của cấp '+state.level+' chưa có</button>':'';
// One room may be a kitchen and a dining room at once, so kinds are named, not counted as rooms.
const tellSets=list=>{const n={};for(const k of list)n[k]=(n[k]||0)+1;return list.length?'<small>'+Object.keys(n).map(k=>k+(n[k]>1?' × '+n[k]:'')).join(', ')+'</small>':''};
export function growth(state,score,coins,count){
 const now=levels[state.level-1],next=levels[state.level],row=fact,missing=rooms.map((r,i)=>i).filter(i=>!score.rooms.includes(i));
 const parts='<h3>Điểm ấm cúng '+money(score.total)+'</h3><ul class="nsFacts">'+row('Đồ trang trí',count+' món','+'+money(score.goods))+row('Loại phòng đủ đồ'+tellSets(score.rooms.map(i=>rooms[i].name)),score.rooms.length+' loại','+'+score.rooms.length*cosy.room)+row('Bộ cùng phong cách'+tellSets(score.sets.map(k=>styles[k])),score.sets.length+' bộ','+'+score.sets.length*cosy.set)+row('Giấy dán, sàn, cửa, mái',Math.round(score.skins/Math.max(1,cosy.skin))+' loại','+'+score.skins)+'</ul>'+
  (missing.length?'<p class="nsNote">Làm thêm <b>'+rooms[missing[0]].name.toLowerCase()+'</b> để nhận '+cosy.room+' điểm: cần '+rooms[missing[0]].needs.map(k=>kinds[k]).join(', ')+' trong cùng một phòng kín.</p>':'<p class="nsNote">Đủ cả '+rooms.length+' loại phòng. Đặt 5 món cùng phong cách trong một phòng để thêm '+cosy.set+' điểm.</p>');
 if(!next)return sheet('Nhà của bạn','<p class="nsBig">'+now.name+'</p><p class="nsNote">Đây là ngôi nhà lớn nhất: '+now.w+' × '+now.d+' m, '+now.full+' tầng và sân thượng, '+now.room+' món đồ.</p>'+openedLink(state)+parts);
 const cosyOk=score.total>=next.need,goldOk=coins>=next.cost;
 return sheet('Nâng cấp nhà','<div class="nsGrow"><p><small>Cấp '+state.level+'</small><b>'+now.name+'</b></p>'+icon('up')+'<p><small>Cấp '+(state.level+1)+'</small><b>'+next.name+'</b></p></div>'+
  openedLink(state)+gains(state,count)+
  '<div class="nsNeed'+(cosyOk?' ok':'')+'">'+icon('heart')+'<span>Ấm cúng '+money(score.total)+'/'+money(next.need)+bar(score.total,next.need)+'</span></div>'+
  '<div class="nsNeed'+(goldOk?' ok':'')+'">'+ic('coin')+'<span>Vàng '+money(coins)+'/'+money(next.cost)+bar(coins,next.cost)+'</span></div>'+parts,
  cosyOk?goldOk?'<button class="go" data-do="levelUp">Nâng cấp '+gold(next.cost)+'</button>':'<button disabled>Thiếu '+money(next.cost-coins)+' vàng</button>':'<button data-do="more" data-to="deco">Trang trí thêm '+money(next.need-score.total)+' điểm</button>')
}
// The home is cosy enough and the gold is there: an invitation to grow.
export function riseSheet(state,count){
 const next=levels[state.level];
 return sheet('Nhà lên cấp được rồi!','<div class="nsFound nsRiseCard" style="--ink:#e79a00;--pale:#ffedb8"><i class="nsRays"></i><img src="art/nest-house.webp" alt="" width="600" height="500"><small>Cấp '+state.level+icon('up')+'Cấp '+(state.level+1)+'</small><b>'+next.name+'</b></div>'+gains(state,count)+
  '<p class="nsNote">Muốn nâng lúc khác thì chạm bảng tên nhà ở góc trên.</p>','<button data-do="shut">Để sau</button><button class="go" data-do="levelUp">Nâng cấp '+gold(next.cost)+'</button>')
}
// What this level has opened and is not bought yet, how each thing is used and a button that leads to it.
// nest-rise.js knows the way behind every data-fresh.
export function freshSheet(state,home){
 const now=levels[state.level-1],was=levels[state.level-2]||now,own=q=>q.level===state.level,left=Object.keys(items).filter(id=>newItem(state,id)&&!placeOf(id)),rides=left.filter(id=>items[id].cat==='xe'&&items[id].tags.includes('ride')),rest=left.filter(id=>!rides.includes(id));
 const few=ids=>ids.slice(0,3).map(id=>items[id].name).join(', ')+(ids.length>3?' và '+(ids.length-3)+' món khác':''),fill=[...'wfrgo'].map(k=>newSkins(state,k).length),inks=fill[0]+fill[1],shell=fill[2]+fill[3]+fill[4];
 const row=(face,title,text,button)=>'<li>'+face+'<p><b>'+title+'</b>'+text+'</p>'+button+'</li>',sign=k=>'<i class="nsSign">'+icon(k)+'</i>',go=(k,t)=>'<button data-fresh="'+k+'">'+t+'</button>',list=[];
 if(now.full>was.full){
  const f=home.floors.findIndex((q,i)=>i&&!q.tiles.size),up=f>0&&f<now.full;
  list.push(row(thumb('stairs'),'Xây được '+now.full+' tầng',up?'Kéo để vẽ phòng ở tầng '+(f+1)+', rồi đặt cầu thang ở tầng dưới.':'Bấm nút T1 bên trái để đổi tầng.',go('floor',up?'Xây tầng '+(f+1):'Xem')))
 }
 if(now.floors-now.full>was.floors-was.full)list.push(row(sign('deck'),'Sân thượng','Lát sân trên nóc nhà, chọn lan can, bày bàn ghế hoặc hồ vô cực.',go('deck','Làm sân')));
 if(now.w*now.d>was.w*was.d)list.push(row(sign('ground'),'Đất rộng '+now.w+' × '+now.d+' m','Vẽ thêm phòng hoặc bày sân vườn. Nhà chứa được '+now.room+' món.',go('land','Xây thêm')));
 const ways=lanes.filter(q=>q?.level===state.level);if(ways.length)list.push(row(sign('path'),ways.length>1?ways.length+' kiểu lối đi mới':'Kiểu lối đi mới',ways.map(q=>q.name).join(', ')+'. Vẽ trên sân, tính vàng theo ô.',go('path','Vẽ lối đi')));
 if(rides.length)list.push(row(thumb(rides[0]),rides.length>1?rides.length+' xe mới':'Xe mới',few(rides)+'. Đặt ở sân rồi chạm vào xe để lái.',go('rides','Xem xe')));
 if(rest.length)list.push(row(thumb(rest[0]),rest.length+' món đồ mới',few(rest)+'.',go('goods','Xem đồ')));
 for(const q of Object.values(manors).filter(m=>newManor(state,m)))list.push(row(sign('home'),q.name,'Mẫu nhà trọn bộ, có sẵn đồ bên trong. Xem thử trước khi mua.','<button data-manor="'+q.id+'">Xem nhà</button>'));
 for(const q of sets.filter(q=>newSet(state,q)))list.push(row(thumb(q.ids[7]),'Kho báu '+q.name,'Đạt từng mục tiêu để mở bảy món, món thứ tám là quà.','<button data-set="'+q.id+'">Mở</button>'));
 ranks.forEach((q,n)=>{if(own(q))list.push(row(sign('mail'),q.name,rankOpen(n,state.level,state.jobs)?'Đơn khó hơn, tặng mẫu nhà không bán ở đâu.':'Đơn khó, quà hiếm. Cần đủ '+q.stars+' sao từ các đơn khách.','<button data-do="vip">Xem đơn</button>'))});
 if(inks)list.push(row(sign('brush'),inks+' mẫu tường và sàn mới','Chọn mẫu rồi chạm vào tường hoặc sàn để thử.',go('paint','Sơn thử')));
 if(shell)list.push(row(sign('roof'),shell+' mẫu mái, cửa, mặt đất mới','Chọn trong Xây nhà, xem thử trước khi mua.',go('shell','Xem mẫu')));
 return sheet('Cấp '+state.level+' đã mở',(list.length?'<p class="nsNote">Chạm một nút để tới ngay chỗ dùng. Muốn xem lại thì chạm bảng tên nhà.</p><ul class="nsEarn nsFresh">'+list.join('')+'</ul>':'<p class="nsNote">Nhà đã rộng hơn và chứa được nhiều đồ hơn.</p>'),'<button data-do="shut">Để sau</button>')
}
// Two lists: the everyday guests, and the hard ones that open rank by rank.
export function orders(state,{tab,daily,done,user,coins=0,score=0}){
 const vip=tab==='vip',fresh=newJobs(state),dot=k=>fresh.some(i=>isVip(i)===(k==='vip'));
 const tabs='<div class="nsTabs nsKinds" role="group" aria-label="Loại khách">'+[['','Khách quen','mail'],['vip','Khách quý','gem']].map(([k,t,i])=>'<button data-guests="'+k+'" aria-pressed="'+(k===tab)+'">'+icon(i)+t+(dot(k)&&k!==tab?'<em></em>':'')+'</button>').join('')+'</div>';
 return sheet('Đơn khách',tabs+(vip?nobles(state,{user,coins,score}):regulars(state,daily,done)))
}
function regulars(state,daily,done){
 const open=openJobs(state),list=[...Array(open).keys()],row=i=>{
  const j=jobs[i],stars=state.jobs[i+1]||0,again=i===daily&&!done;
  return '<li class="'+(stars?'did':'')+'">'+petFace(j.who)+'<div><b>'+j.name+'</b><p>'+j.say+'</p><small>'+(again?'Khách quen hôm nay · ':'')+(stars?starRow(stars):'Thích '+styles[j.like]+' · tặng '+items[j.gift].name.toLowerCase())+'</small></div><button data-job="'+i+'"'+(stars&&!again?'':' class="go"')+'>'+(stars&&!again?'Làm lại':'Nhận')+'</button></li>'
 };
 const today=daily>=0&&!done?[daily]:[],fresh=list.filter(i=>!state.jobs[i+1]),old=list.filter(i=>state.jobs[i+1]&&!today.includes(i));
 return '<p class="nsNote">Khách cho mượn đủ loại đồ, kể cả món bạn chưa mở. Mỗi đơn mới được '+money(nestPay.jobGold)+' vàng, '+nestPay.job+' EXP, thêm '+money(nestPay.starGold)+' vàng mỗi sao và một món quà.</p><ul class="nsJobs">'+[...today,...fresh,...old].map(row).join('')+'</ul>'+(open<everyday&&fresh.length?'<p class="nsNote">Xong một đơn, khách tiếp theo sẽ gõ cửa.</p>':'')
}
const skinWord={w:'Giấy dán',f:'Sàn',r:'',o:'',g:'Mặt đất'};
const skinName=key=>(skinWord[key[0]]?skinWord[key[0]]+' ':'')+skinOf(key).name.replace(/^./,c=>skinWord[key[0]]?c.toLowerCase():c);
// How to reach the next rank: the home, the stars and the gold for both.
function wayTo(r,state,stars,coins,score){
 const cost=levels.slice(state.level,r.level).reduce((n,l)=>n+l.cost,0),cosy=levels[r.level-1].need-score,out=[];
 if(state.level<r.level)out.push('Lên nhà cấp '+r.level+' tốn '+money(cost)+' vàng'+(cost>coins?', bạn còn thiếu '+money(cost-coins):', bạn đã đủ vàng')+(cosy>0?', và cần thêm '+money(cosy)+' điểm ấm cúng.':'.'));
 if(stars<r.stars)out.push('Thiếu '+(r.stars-stars)+' sao: làm đơn mới, hoặc làm lại đơn chưa đủ 3 sao.');
 if(cost>coins)out.push('Kiếm vàng: đơn khách quen trả tới '+money(nestPay.jobGold+3*nestPay.starGold)+' vàng mỗi đơn, thêm khách ghé nhà và khách quen hôm nay mỗi ngày.');
 return out.length?'<p class="nsNote">'+out.join(' ')+'</p>':''
}
function nobles(state,{user,coins,score}){
 const stars=starsOf(state.jobs),ahead=ranks.findIndex((_,n)=>!rankOpen(n,state.level,state.jobs));
 return '<p class="nsNote">Khách quý khó tính và có yêu cầu riêng. Bù lại, mỗi đơn tặng một mẫu đẹp <b>không cửa hàng nào bán</b>. Bạn đang có <b>'+stars+' sao</b> từ mọi đơn.</p>'+ranks.map((r,n)=>{
  const list=ordersOf(n),done=list.filter(k=>state.jobs[k]).length,open=rankOpen(n,state.level,state.jobs),pay=payOf(vipJobs[list[0]-everyday-1]);
  const head='<header><span><b>'+r.name+'</b><small>'+(open?money(pay.gold)+' vàng, '+pay.xp+' EXP mỗi đơn, thêm '+money(pay.starGold)+' vàng mỗi sao':list.length+' đơn khó')+'</small></span><i>'+(open?done+'/'+list.length:icon('lock'))+'</i></header>';
  if(!open&&!done)return '<section class="nsRank shut" style="--ink:'+r.ink[1]+';--pale:'+r.ink[0]+'">'+head+'<div class="nsAsk">'+
   '<span class="'+(state.level>=r.level?'ok':'')+'">'+icon(state.level>=r.level?'check':'up')+'Nhà cấp '+r.level+'</span><span class="'+(stars>=r.stars?'ok':'')+'">'+icon(stars>=r.stars?'check':'star')+Math.min(stars,r.stars)+'/'+r.stars+' sao</span></div>'+
   (n===ahead?wayTo(r,state,stars,coins,score):'')+'<div class="nsPeek">'+list.map(k=>{const key=jobs[k-1].skin;return '<span>'+skinArt(key)+'<small>'+skinOf(key).name+'</small></span>'}).join('')+'</div></section>';
  return '<section class="nsRank" style="--ink:'+r.ink[1]+';--pale:'+r.ink[0]+'">'+head+'<ul class="nsJobs">'+list.map((k,at)=>{
   const j=jobs[k-1],got=state.jobs[k]||0,ready=orderOpen(k,state.level,state.jobs),half=ready&&hasDraft(user,k-1);
   return '<li class="'+(got?'did':ready?'now':'wait')+'">'+petFace(j.who)+'<div><b>'+j.name+'</b>'+(ready&&!got?'<p>'+j.say+'</p>':'')+'<small>'+(got?starRow(got):ready?icon('gift')+skinName(j.skin):icon('lock')+(open?'Sau đơn “'+jobs[list[at-1]-1].name+'”':'Chưa đủ điều kiện'))+'</small></div>'+skinArt(j.skin)+
    (ready?'<button data-job="'+(k-1)+'"'+(got?'':' class="go"')+'>'+(half?'Làm tiếp':got>2?'Làm lại':got?'Thêm sao':'Nhận')+'</button>':'')+'</li>'}).join('')+'</ul></section>'
 }).join('')
}
const howMuch=(n,unit)=>money(n)+(unit==='%'?'%':'');
const progress=q=>money(q.have)+'/'+howMuch(q.want,wishes[q.rule.is].unit);
// The row above the room: what is still missing comes first.
// A hard order lists its wishes. An everyday one names what is missing, and shows
// the way to more stars once the room can be handed over.
export const needRow=(job,mark)=>{
 const chip=(cls,text,ico)=>'<li class="'+cls+'">'+(ico?icon(ico):'')+text[0].toUpperCase()+text.slice(1)+'</li>',ok=n=>n.have>=n.want;
 const rules=mark.rules.map(q=>({q,done:q.ok,html:chip(q.under?q.ok?'cap':'bad':q.ok?'ok':'wish',wishes[q.rule.is].chip(q.rule)+(q.under&&!q.want?q.ok?'':' <b>'+q.have+'</b>':' <b>'+progress(q)+'</b>'),q.under?q.ok?'':'close':q.ok?'check':'')}));
 const needs=mark.needs.map(n=>({done:ok(n),html:chip(ok(n)?'ok':n.away?'bad':'',n.away?kinds[n.kind]+' đang ở ngoài sân':n.want+' '+kinds[n.kind]+(n.want>1&&!ok(n)?' <b>'+n.have+'/'+n.want+'</b>':''),ok(n)?'check':'')}));
 const extra=[['like',styles[job.like]],['many','Khác nhau']].map(([k,t])=>chip('bonus'+(ok(mark[k])?' ok':''),t+' <b>'+Math.min(mark[k].have,mark[k].want)+'/'+mark[k].want+'</b>','star'));
 const all=mark.rules.length?[...rules,...needs]:needs,html=l=>l.map(q=>q.html).join('');
 const left=mark.needs.reduce((n,q)=>n+q.want-q.have,0);
 return '<ul class="nsNeeds" data-row="needs">'+(mark.rules.length?html(all.filter(q=>!q.done))+extra.join('')+html(all.filter(q=>q.done)):left?chip('lead','Cần '+left+' món')+html(all.filter(q=>!q.done))+html(all.filter(q=>q.done)):chip('ok','Đủ đồ khách cần','check')+extra.join(''))+'</ul>'
};
// The guest's letter: with a hard order it lists every wish and how far it is.
// What to do about the first thing that is missing, for the button that will hand
// the room over. No kind: it is a wish of the guest, and the letter explains it.
export function lackOf(mark){
 const n=mark.needs.find(n=>n.have<n.want);
 return !n?{text:'Còn yêu cầu riêng',more:'Xem lời khách'}:n.away?{kind:n.kind,away:true,text:'Đưa '+kinds[n.kind]+' vào phòng',more:'Đồ ngoài sân chưa tính'}:{kind:n.kind,text:'Còn thiếu '+(n.want-n.have)+' '+kinds[n.kind],more:'Xem đồ mượn'}
}
const names=list=>list.map(k=>kinds[k]).join(', ');
// Where the pieces count, in the words of this order.
const borders=job=>{
 if(!job.plan)return job.yard?'Quán này có sân: đồ đặt trong phòng hay ngoài sân đều được tính.':'Chỉ đồ đặt <b>trong phòng</b> mới được tính. Đồ ngoài sân thì chưa.';
 const home=Object.keys(job.needs).filter(k=>indoor.has(k)),free=Object.keys(job.needs).filter(k=>!inRoom(job,k));
 return (home.length?names(home).replace(/^./,c=>c.toUpperCase())+' phải nằm <b>trong nhà</b>. ':'')+(free.length?names(free).replace(/^./,c=>c.toUpperCase())+' đặt trong nhà hay ngoài sân đều được.':'')
};
export function brief(job,mark,{vip,half}){
 const say='<div class="nsSay">'+petFace(job.who)+'<p><b>'+petNames[job.who]+'</b>'+job.say+'</p></div>',go='<button class="go" data-do="shut">'+(half?'Làm tiếp':'Bắt đầu trang trí')+'</button>';
 const row=(ok,text,now,cls='')=>'<li class="'+(ok?'ok':'')+cls+'">'+icon(ok?'check':'star')+'<span>'+text+'</span><b>'+now+'</b></li>';
 const need='<h3>Đồ khách cần</h3><ul class="nsNeeds full">'+mark.needs.map(n=>'<li class="'+(n.have>=n.want?'ok':'')+'">'+(n.have>=n.want?icon('check'):'')+n.want+' '+kinds[n.kind]+(n.want>1&&n.have<n.want?' <b>'+n.have+'/'+n.want+'</b>':'')+'</li>').join('')+'</ul><p class="nsNote">'+borders(job)+'</p>';
 const plus='<h3>Thêm sao</h3><ul class="nsWishes">'+row(mark.like.have>=mark.like.want,mark.like.want+' món phong cách '+styles[job.like],mark.like.have+'/'+mark.like.want,' bonus')+row(mark.many.have>=mark.many.want,mark.many.want+' món khác nhau',mark.many.have+'/'+mark.many.want,' bonus')+'</ul>';
 if(!vip)return sheet(job.name,say+need+plus,go);
 const wish=q=>'<li class="'+(q.ok?'ok':q.under?'bad':'')+'">'+icon(q.ok?'check':q.under?'close':'more')+'<span>'+wishes[q.rule.is].say(q.rule)+'</span><b>'+(q.under&&!q.want?q.have||'':progress(q))+'</b></li>';
 return sheet(job.name,say+
  '<h3>Yêu cầu riêng</h3><ul class="nsWishes">'+mark.rules.map(wish).join('')+'</ul>'+
  need+plus+
  '<p class="nsNote">'+(job.build?'Bạn được đập tường, chia phòng và xây thêm trên khu đất này. ':'Bạn được sơn sửa tường và sàn. ')+'Đồ mượn miễn phí, đặt tối đa '+limitOf(job)+' món. Phòng đang làm dở được giữ trên máy này.</p>'+
  '<div class="nsGiftRow">'+skinArt(job.skin)+'<span>Quà tặng <b>'+skinName(job.skin)+'</b></span></div>',
  (half?'<button data-do="restart">Làm lại từ đầu</button>':'')+go)
}
export function thanks(job,stars,pay,gift,{skin,opened,next,kept}={}){
 const gifts=gift?(skin?'<p class="nsGiftRow big">'+skinArt(skin)+'<span>Mẫu mới, dùng mãi <b>'+skinName(skin)+'</b></span></p>':'')+'<p class="nsGiftRow">'+thumb(gift)+'<span>Quà tặng <b>'+items[gift].name+'</b></span></p>':'';
 const news=opened?.length?'<p class="nsNote"><b>'+opened.map(n=>ranks[n].name).join(', ')+'</b> vừa tới. Xem ở mục Khách quý nhé!</p>':next!==undefined?'<p class="nsNote">Khách kế tiếp đang chờ: <b>'+jobs[next].name+'</b>.</p>':stars<3?'<p class="nsNote">Muốn thêm sao, quay lại đơn này lúc nào cũng được'+(kept?', căn phòng vẫn còn đó':'')+'.</p>':'';
 return sheet(job.name,'<div class="nsThanks">'+petFace(job.who)+starRow(stars)+'<p>'+(stars>2?'Đẹp hơn cả trong mơ! Cảm ơn bạn nhiều lắm!':stars>1?'Em thích lắm! Cảm ơn bạn nhé!':'Có phòng mới rồi! Cảm ơn bạn!')+'</p><p class="nsPay">'+(pay.gold?gold(pay.gold)+' <b>+'+pay.xp+' EXP</b>':'Lần này không có thêm sao mới nên chưa có thưởng.')+'</p>'+gifts+news+'</div>','<button data-do="snap">'+icon('camera')+'Chụp ảnh</button><button class="go" data-do="leaveJob">Về nhà</button>')
}
// The four seasons as little pictures.
const seasonCards=(state,now)=>'<h3>Góc bốn mùa</h3><p class="nsNote">Mỗi ngày có '+yard.most+' món theo mùa rơi trong sân. Đi lại gần để nhặt, nhận vàng, EXP và góc mùa ở đầu đảo lớn dần.</p><ul class="nsSeasons">'+Object.entries(corners).map(([k,q])=>{
 const n=state.finds[k],stage=stageOf(state.finds,k),left=(stage+1)*yard.grow-n;
 return '<li'+(k===now?' class="on"':'')+'>'+emblem(k)+'<span><b>'+q.name+'</b><small>'+q.steps[stage]+'</small><i class="nsDots" aria-hidden="true">'+Array.from({length:stages},(_,i)=>'<i'+(i<stage?' class="on"':'')+'></i>').join('')+'</i><small>'+(stage<stages?'Còn '+left+' '+q.thing:'Đã đẹp nhất')+'</small></span></li>'
}).join('')+'</ul>';
export const findChip=(season,n)=>emblem(season)+'<span><b>Nhặt '+corners[season].thing+' trong sân</b><small>Hôm nay '+n+'/'+yard.most+', bấm để đi tới</small></span>';
export const bridgeShop=state=>sheet('Cầu nối nhà','<p class="nsNote">Chọn nửa cầu phía nhà mình. Nửa bên kia do bạn chọn. Chạm cầu để đi bộ hoặc lái xe qua.</p><div class="nsSpans">'+
 Object.entries(bridges).map(([key,q],i)=>'<button data-bridge="'+key+'" aria-pressed="'+(key===state.bridge)+'"><i style="background-position:'+i%2*100+'% '+Math.floor(i/2)*50+'%"></i>'+q.name+(key===state.bridge?icon('check'):'')+'</button>').join('')+'</div>');
// Who may use the things at home.
export const shareSheet=(state,friends,here=[])=>sheet('Ai được dùng đồ','<p class="nsNote">Ngồi, nằm, chơi, lái xe, bật đèn ngay tại nhà mình. Khách không đem xe về nhà họ được. Bạn thì lúc nào cũng dùng được.</p><div class="nsShares" role="group" aria-label="Ai được dùng đồ">'+
 Object.entries(shares).map(([k,q])=>'<button data-share="'+k+'" aria-pressed="'+(k===state.share)+'"><span><b>'+q.name+'</b><small>'+q.say+(k==='friends'?friends?' Hiện có '+friends+' người.':' Hiện chưa có ai.':'')+'</small></span>'+(k===state.share?icon('check'):'')+'</button>').join('')+'</div>'+
 (state.share==='all'?'':'<h3>Cho riêng từng người</h3>'+(here.length?'<ul class="nsFriends">'+here.map(q=>{const on=state.allow.includes(q.id);return '<li><p><b>'+q.name+'</b><small>'+(on?'Dùng được đồ':'Đang ở nhà bạn')+'</small></p><button'+(on?'':' class="go"')+' data-allow="'+q.id+'" aria-pressed="'+on+'">'+(on?'Thôi cho':'Cho dùng đồ')+'</button></li>'}).join('')+'</ul>':'<p class="nsNote">Khi khách đang ở nhà bạn, mở lại đây để cho riêng người đó dùng đồ.</p>')+
  (state.allow.length?'<p class="nsAllowed"><span>Đang cho riêng '+state.allow.length+' người.</span><button data-do="allowNone">Bỏ hết</button></p>':'')));
// ---- Grand homes ----------------------------------------------------------------
const manorArt=(id,night='')=>'<img alt="" width="720" height="480" loading="lazy" src="art/nest-manor-'+id+night+'.webp">';
// The way in from the builder's panel.
const manorDoor=state=>'<button class="nsManorDoor'+(anyManor(state)?' nsNew':'')+'" data-do="manors"><i style="background-image:url(art/nest-manor-hoanggia.webp)"></i><span><b>Mẫu nhà<u> trọn bộ</u></b><small>Cung điện, lâu đài</small></span></button>';
export const doors=state=>'<div class="nsDoors">'+manorDoor(state)+'<button class="nsMoveDoor" data-do="move">'+icon('free')+'<span><b>Dời<u> cả</u> nhà</b><small>'+money(moving.price)+' vàng mỗi ô</small></span></button></div>';
// The arrows that push the house on show, and what the move costs so far.
export const movePanel=({far,cost,each,away,coins,mouse,kept=0})=>'<div class="nsMove"><div class="nsWays" role="group" aria-label="Hướng dời nhà">'+[['left','Trái'],['up','Tới'],['down','Lùi'],['right','Phải']].map(([k,t])=>'<button data-do="moveTo" data-way="'+k+'" aria-label="Dời nhà sang hướng '+t.toLowerCase()+'">'+icon('up')+'<span>'+t+'</span></button>').join('')+'</div>'+
 '<p role="status">'+(!far?kept?'Còn '+kept+' ô đã trả, thêm mỗi ô '+money(each)+' vàng. Kéo nhà hoặc '+(mouse?'bấm':'chạm')+' mũi tên.':'Kéo thẳng ngôi nhà hoặc '+(mouse?'bấm':'chạm')+' mũi tên. Đồ trong nhà đi theo, mỗi ô '+money(each)+' vàng.':'<b>Dời '+far+' ô.</b> '+(away.length?items[away[0].id].name+(away.length>1?' và '+(away.length-1)+' món khác':'')+' nằm trên chỗ mới, sẽ được cất vào kho.':'Đồ ngoài sân vẫn ở chỗ cũ.'))+'</p>'+
 '<div class="nsHaul"><button data-do="moveEnd">'+(far?'Thôi':'Xong')+'</button>'+(!far?'':coins<cost?'<button data-do="purse">Thiếu '+amount(cost-coins)+'</button>':'<button class="go" data-do="movePay">Dời nhà '+(cost?amount(cost):'· đã trả')+'</button>')+'</div></div>';
export const manorList=(state,user)=>sheet('Mẫu nhà trọn bộ','<p class="nsNote">Mua một lần là có cả nhà lẫn đồ đạc bên trong. Dựng xong bạn vẫn sửa được mọi thứ.</p><div class="nsManors">'+Object.values(manors).sort(byPrice).map(m=>
 '<button'+(newManor(state,m)?' class="nsNew"':'')+' data-manor="'+m.id+'">'+manorArt(m.id)+'<b>'+m.name+'</b>'+(state.manors.includes(m.id)?'<small class="have">'+icon('check')+'Đã có</small>':m.level>state.level?'<small class="lock">'+icon('lock')+'Cấp nhà '+m.level+' · '+tag(m)+'</small>':'<small class="cost">'+tag(m)+'</small>')+'</button>').join('')+'</div>');
export function manorPage(state,user,m){
 const own=state.manors.includes(m.id),shut=m.level>state.level,worth=Object.entries(m.own).reduce((n,[id,k])=>n+(items[id].free?0:items[id].price*k),0),short=!own&&!shut&&lacks(m,user);
 return sheet(m.name,'<div class="nsManorArt">'+manorArt(m.id)+manorArt(m.id,'-toi')+'</div><p>'+m.say+'</p><ul class="nsFacts nsManorFacts"><li><span>Nhà</span><b>'+m.floors+' tầng, mở ở cấp nhà '+m.level+'</b></li><li><span>Đồ bày sẵn</span><b>'+m.count+' món, trị giá '+money(worth)+' vàng</b></li><li><span>Mẫu riêng</span><b>'+m.skins.map(skinOf).filter(q=>q.manor).map(q=>q.name).join(', ')+'</b></li><li><span>Kèm theo</span><b>'+m.skins.filter(bySquare).length+' mẫu giấy dán và gạch, dán bao nhiêu ô cũng được</b></li></ul>'+
  (own?'<p class="nsNote">Khi dựng, đồ đang bày về Kho'+(state.saves.includes(null)?' và nhà hiện tại được giữ trong Bản thiết kế.':'. Ba ô Bản thiết kế đã đầy nên nhà hiện tại chỉ lấy lại được bằng nút hoàn tác.')+'</p>':''),
  '<button data-do="tryManor">'+icon('eye')+'Xem thử</button>'+(own?'<button class="go" data-do="raiseManor">'+icon('hammer')+'Dựng nhà này</button>':shut?'<button data-do="grow">'+icon('lock')+'Cần cấp nhà '+m.level+'</button>':short?'<button data-do="purse">Thiếu '+amount(short,kindOf(m))+'</button>':'<button class="go" data-do="buyManor">Mua '+tag(m)+'</button>'))
}
const portalLink='<button data-do="portals">'+icon('star')+'Hiệu&nbsp;ứng Tele</button>';
export function portalShop(state,user,key){
 const owned=k=>k==='mist'||state.portals.includes(k),active=state.portal===key,q=portals[key];
 // One list for all, from the plainest down to the rarest. The colour of the name is its rank.
 const options=Object.entries(portals).sort(([,a],[,b])=>a.rank-b.rank||byPrice(a,b)).map(([k,p])=>'<button data-portal="'+k+'" aria-pressed="'+(key===k)+'">'+gradeName(p.rank,p.name)+
  (state.portal===k?'<small>Đang dùng</small>':owned(k)?'<small>'+(k==='mist'?'Miễn phí':'Đã có')+'</small>':tag(p))+'</button>').join('');
 const label=active?'Đang dùng':owned(key)?'Trang bị':canPay(q,user)?'Mua và dùng · '+priceOf(q):'Thiếu '+amount(lacks(q,user),kindOf(q));
 return sheet('Hiệu ứng Tele','<div class="nsPortals"><div class="nsSample"><canvas aria-hidden="true"></canvas>'+gradeName(q.rank,q.name,true)+'</div><div class="nsChoices" role="group" aria-label="Chọn mẫu Tele">'+options+'</div>'+
  '<p class="nsBalance">'+amount(user.coins)+' '+amount(user.gems||0,'gem')+'<span>Mua một lần</span></p></div>',
  '<button class="go" data-do="equipPortal" data-id="'+key+'"'+(active||!owned(key)&&!canPay(q,user)?' disabled':'')+'>'+label+'</button>')
}
// The kinds of party: the same shelf as the Tele effects, with a stage as its sample.
export function galaShop(state,user,key){
 const owned=k=>k==='home'||state.galas.includes(k),q=galas[key],long=q.minutes+' phút · '+q.shells.length+' kiểu pháo';
 const options=Object.entries(galas).sort(([,a],[,b])=>a.rank-b.rank||byPrice(a,b)).map(([k,p])=>'<button data-gala="'+k+'" aria-pressed="'+(key===k)+'">'+gradeName(p.rank,p.name)+(owned(k)?'<small>'+(k==='home'?'Miễn phí':'Đã có')+'</small>':tag(p))+'</button>').join('');
 return sheet('Tiệc Tổ Ấm','<div class="nsPortals nsGalas"><div class="nsSample">'+(key==='home'?'<span class="nsPlainParty">'+icon('party')+icon('music')+icon('works')+'</span>':'<canvas aria-hidden="true"></canvas>')+gradeName(q.rank,q.name,true)+'</div><div class="nsChoices" role="group" aria-label="Chọn gói tiệc">'+options+'</div>'+
  '<div class="nsGalaSay"><p>'+q.say+'</p><p class="nsBalance">'+amount(user.coins)+' '+amount(user.gems||0,'gem')+'<span>'+long+'</span></p></div></div>',
  (key==='home'?'':'<button data-do="tryGala">'+icon('eye')+'Xem thử</button>')+
  (owned(key)?'<button class="go" data-do="openParty">'+icon('party')+'Mở tiệc</button>':canPay(q,user)?'<button class="go" data-do="buyGala" data-id="'+key+'">Mua '+tag(q)+'</button>':'<button data-do="purse" data-for="'+key+'">Thiếu '+amount(lacks(q,user),kindOf(q))+'</button>'))
}
// Under the bar of a party: what everybody can do, or what the host has at hand.
export function partyTray(tray,mine,q,kind){
 const key=(data,name,i)=>'<button '+data+' aria-label="'+name+'" title="'+name+'">'+icon(i)+'</button>',turn=mine?key('data-do="trayTurn" class="nsTurn"',tray==='host'?'Khuấy động':'Bàn điều khiển của chủ nhà',tray==='host'?'clap':'stage'):'';
 return '<div class="nsTray"><p class="nsHeat">'+icon('flame')+'<b></b><span>'+(tray==='host'?'Bàn điều khiển của chủ nhà':'Đầy là bùng nổ đại tiệc')+'</span></p><div class="nsList">'+turn+(tray==='host'?q.shells.map(i=>key('data-cue="shell" data-form="'+i+'"','Pháo '+shells[i],'shell'+i)).join('')+key('data-cue="jets"','Phun lửa','jets')+key('data-cue="rain"','Thả giấy, hoa, đèn','rain')+(kind==='home'?'':key('data-cue="tint"','Đổi màu đèn','palette'))+key('data-cue="call"','Gọi mọi người nhảy','music')
  :cheers.map((c,i)=>key('data-cheer="'+i+'"',c.name,c.icon)).join(''))+'</div></div>'
}
const partyDoor=(big,small)=>'<button class="nsPartyDoor" data-do="party">'+icon('party')+'<span><b>'+big+'</b><small>'+small+'</small></span></button>';
export const partySheet=({mine,kind,left,owner,here,friends,offline,waits})=>{
 const walk=kind.rank?'<button data-do="toStage">'+icon('stage')+'Ra sân khấu</button>':'',people=(kind.rank?'<p class="nsGalaName">'+gradeName(kind.rank,kind.name)+'</p>':'')+'<p class="nsNote">Còn <b>'+left+'</b>. '+(here.length?'Đang ở đây: <b>'+(mine?'':'bạn, ')+here.join(', ')+'</b>.':mine?'Chưa có ai tới.':'')+'</p>';
 if(!mine)return sheet('Tiệc nhà '+owner,people+'<p class="nsNote">Nhảy, đàn, bơi, ngồi chơi tùy thích. Chủ nhà cho dùng chung đồ trong lúc tiệc.</p>',walk);
 const row=f=>{const n=waits(f.id);return '<li class="on"><i class="nsWho">'+symbol(f.hero===1?'boy':'girl')+'</i><p><b>'+f.name+'</b><small>'+(f.tele?'Trong Tổ Ấm':'Đang online')+'</small></p><button class="go" data-do="invite" data-id="'+f.id+'" aria-label="Mời '+f.name+'"'+(n>0?' disabled':'')+'>'+(n>0?'Đã mời':'Mời')+'</button></li>'};
 return sheet('Tiệc Tổ Ấm',people+(offline?'<p class="nsNote">Vào mạng để mời bạn bè nhé.</p>':!friends?'<p class="nsNote">Đang tìm bạn online…</p>':friends.length?'<ul class="nsFriends">'+friends.map(row).join('')+'</ul>':'<p class="nsNote">Chưa có bạn nào online. Nhắn trong chat để rủ thêm nhé.</p>'),'<button data-do="closeParty">Tan tiệc</button>'+walk)
};
const plainText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
// One saved plan. `naming` is the row whose name is being typed.
const savedPlan=(s,i,naming)=>'<li><b>'+(i+1)+'</b>'+(naming===i?'<input type="text" maxlength="40" aria-label="Tên bản thiết kế '+(i+1)+'" value="'+plainText(s.name)+'"><button class="go" data-rename="'+i+'">Xong</button>':'<span>'+(s?plainText(s.name):'Trống')+'</span>'+
 (s?'<button class="nsOnly" data-rename="'+i+'" aria-label="Đổi tên bản thiết kế '+(i+1)+'">'+icon('pen')+'</button><button class="nsOnly" data-scrap="'+i+'" aria-label="Xóa bản thiết kế '+(i+1)+'">'+icon('bin')+'</button><p><button data-load="'+i+'">Dùng</button><button data-keep="'+i+'">Lưu đè</button></p>':'<button data-keep="'+i+'">Lưu nhà này</button>'))+'</li>';
export const extras=(state,air,guest,naming)=>sheet('Thêm',(guest?'':partyDoor('Tiệc Tổ Ấm','Chọn sân khấu, mời bạn tới nhảy và bắn pháo hoa'))+
 '<div class="nsLinks">'+(guest?'':'<button data-do="manors">'+icon('home')+'Mẫu nhà trọn bộ</button><button data-do="move">'+icon('free')+'Dời cả nhà</button><button data-do="yards">'+icon('xuan')+'Sân vườn</button><button data-do="bridges">'+icon('bridge')+'Cầu nối nhà</button><button data-do="shares">'+icon('lock')+'Ai được dùng đồ</button>')+'<button data-do="snap">'+icon('camera')+'Chụp ảnh</button><button data-do="signs">'+icon('star')+'Ngắm chòm sao</button>'+(guest?'':'<button data-do="visit">'+icon('friends')+'Bạn bè</button>')+portalLink+'<button data-do="help">'+icon('help')+'Cách chơi</button></div>'+
 (air?'<p class="nsNote">Ngoài trời: '+airWords(air)+' Trời tự đổi sau khoảng '+Math.max(1,Math.round(nextSky()/60000))+' phút.</p>':'')+
 (guest?'':seasonCards(state,air?.season)+'<h3>Bản thiết kế</h3><ul class="nsSaves">'+state.saves.map((s,i)=>savedPlan(s,i,naming)).join('')+'</ul>'));
// `again`: the chapter that can be seen again, whole or part by part.
export const help=again=>sheet('Cách chơi',(again?'<div class="nsAgain">'+partsOf(again).map(p=>'<button data-do="replay" data-part="'+p+'">'+picture(lessonParts[p].cover)+'<b>'+lessonParts[p].name+'</b></button>').join('')+'</div>':'')+'<ul class="nsHelp">'+[
 ['walk','Dạo chơi','Chạm sàn để đi, chạm ghế hay giường để ngồi và nằm, chạm đèn để bật tắt. Nút bóng đèn cạnh nút bạn bè tắt hoặc bật hết đèn trong nhà.'],
 ['sofa','Trang trí','Chọn một món rồi kéo trong nhà. Xoay cho vừa góc, đặt đồ nhỏ lên bàn, treo tranh lên tường. Mỗi món có dáng riêng, chọn Chỉnh mẫu để đổi màu, cỡ, độ nghiêng.'],
 ['star','Kệ đồ đặc biệt','Lấp lánh, Hồ bơi, Nhạc cụ và Cảnh ngoài trời có món mua bằng vàng, món mua bằng kim cương. Chạm vào món đã đặt để mở nắp, xoay, bắn pháo hoa, thả đèn. Nâng 3 sao thì có đốm vàng bay quanh.'],
 ['gem','Kho báu','Mỗi món mở ra khi bạn đạt mốc của nó và đã có món đứng trước. Đủ bảy món thì được tặng món thứ tám.'],
 ['hammer','Xây nhà','Kéo để vẽ phòng, tường, nền. Gắn cửa, đổi kiểu mái. Sửa bao nhiêu cũng miễn phí. Muốn đổi chỗ đứng của ngôi nhà thì chọn Dời cả nhà, tính vàng theo số ô.'],
 ['up','Xây tầng trên','Chạm tên nhà để nâng cấp. Nhà cấp '+levelForStorey(1)+' mở T2, cấp '+levelForStorey(2)+' mở T3, cấp '+levelForStorey(3)+' mở T4. Trong Xây nhà, bấm nút T bên trái đến tầng cần xây. Chọn Phòng rồi kéo trên sàn tầng dưới. Trở xuống một tầng, vào Trang trí → Cầu thang. Chừa lối trống ở hai đầu thang.'],
 ['deck','Sân thượng','Mở ở nhà cấp '+tall.deck+'. Trong Xây nhà, bấm nút T bên trái lên tầng trên cùng, chọn Sân thượng rồi kéo để lát. Chọn lan can kính, sắt, gỗ hoặc bồn hoa. Đặt cầu thang ở tầng dưới để đi lên. Hồ vô cực đặt sát mép thì lan can chỗ đó tự mở.'],
 ['path','Lối đi ra cổng','Trong Xây nhà, chọn Lối đi rồi kéo trên sân để vẽ, chọn Xóa để bỏ bớt. Có '+(lanes.length-1)+' kiểu mở dần theo cấp nhà, tính vàng theo ô 1 x 1 m, xem trước rồi mới trả. Ô đã mua xóa đi vẫn còn, lát lại chỗ khác không tốn thêm. Tự nối cửa với kiểu Theo cấp nhà thì miễn phí.'],
 ['brush','Sơn sửa','Chọn sơn từng mảng, cả bức, cả phòng, mặt ngoài hay mọi phòng. Rồi chọn mẫu và chạm vào tường, sàn. Giấy dán và gạch mua theo số ô, cửa mua từng cái. Mái và mặt đất mua một lần dùng mãi.'],
 ['mail','Đơn khách','Trang trí phòng cho khách để nhận vàng, EXP và quà. Đồ được cho mượn hết, đồ khách cần phải đặt trong phòng. Khách quý khó tính hơn và tặng mẫu giấy dán, sàn, mái, cửa hiếm.'],
 ['up','Nâng cấp','Điểm ấm cúng đủ cao thì mở rộng đất, xây thêm tầng, đặt nhiều đồ hơn.'],
 ['wheel','Xe và đồ ngoài sân','Lại gần xe, xích đu, hồ bơi thì hiện nút để lái hoặc chơi. Bấm nút xuống để thôi.'],
 ['music','Đánh đàn','Ngồi vào đàn rồi chọn bài. Thong thả thì nốt chờ bạn, Đúng nhịp chấm tới 3 sao, Đàn tự do dùng cả bàn phím. Lần đầu đạt 3 sao mỗi bài được thưởng vàng và EXP.'],
 ['wave','Hồ bơi','Đặt hồ ở sân, lại gần rồi bấm nút để xuống bơi. Kéo cần gạt để bơi, bấm nút nhảy để làm một cú nhảy riêng của hồ đó.'],
 ['party','Tiệc Tổ Ấm','Mở ở nút ba chấm. Tiệc Nhà miễn phí, kéo dài '+fest.minutes+' phút. Năm gói lớn có sân khấu trước cổng, sàn nhảy, đèn và nhiều kiểu pháo hơn, mua một lần là giữ mãi. Trong lúc tiệc ai tới cũng dùng được đồ, bạn ra ngoài thì tiệc vẫn tiếp tục.'],
   ['flame','Khuấy động','Nút Vui có thả tim, vỗ tay, gậy sáng, nâng ly, pháo giấy. Cả nhà bấm cho đầy thanh lửa là đại tiệc bùng nổ. Chủ nhà có thêm bàn điều khiển: chọn kiểu pháo, phun lửa, thả giấy, đổi màu đèn, gọi mọi người cùng nhảy.'],
 ['friends','Bạn bè','Bấm nút hai người ở góc phải lúc dạo chơi để xem ai đang online, tìm bạn theo tên và thăm nhà bạn.'],
 ['trophy','Nhà đẹp','Sang nhà bạn thì bấm Thả tim nếu thấy đẹp. Nút cúp cạnh nút bạn bè mở bảng nhà nhiều tim nhất tuần này và tuần trước, bấm Ghé để sang ngắm. Ba nhà đứng đầu tuần trước đeo cúp trên bảng tên cả tuần.'],
 ['lock','Ai được dùng đồ','Mặc định bạn bè ghé nhà dùng được đồ của bạn. Ở nút ba chấm, đổi thành tất cả mọi người, chỉ mình bạn, hoặc cho riêng khách đang ở nhà.'],
 ['bridge','Hàng xóm','Trong Bạn bè, bấm Mời kế bên. Bạn ấy đồng ý thì hai đảo có cầu nối. Mỗi nhà có tối đa bốn hàng xóm: bên phải, bên trái, phía sau, phía trước. Hủy lúc nào cũng được, hai bên vẫn là bạn bè. Đi tới cầu hoặc chạm vào cầu để sang chơi. Ở góc Tổng quát, bấm nút T1 bên trái để đổi tầng, nhà mình và các nhà bên cùng hiện một tầng.'],
 ['xuan','Góc bốn mùa','Mỗi ngày có vài món theo mùa rơi trong sân, đi lại gần để nhặt. Nhặt nhiều thì cây đào, vườn hướng dương, góc Trung Thu và người tuyết lớn dần. Xem ở nút ba chấm.'],
 ['nang','Trời và mùa','Ngày đêm, mưa nắng, bốn mùa tự thay đổi, bạn bè cùng thấy một bầu trời. Lúc trang trí, trời luôn sáng để dễ nhìn.'],
 ['turn','Góc nhìn','Nhìn tổng quát: một ngón kéo để dời, hai ngón chụm để phóng to, vặn để xoay. Góc thứ ba theo sau lưng, tự xoay khi đi và chỉ cho thu phóng. Góc thứ nhất nhìn từ mắt nhân vật, vuốt để nhìn quanh. Gạt cần để đi ở cả hai góc. Đổi góc bằng nút camera bên trái.']
].map(([k,t,s])=>'<li>'+icon(k)+'<p><b>'+t+'</b>'+s+'</p></li>').join('')+'</ul>',again?'<button class="go" data-do="replay">Xem lại tất cả</button>':'');
// Hàng xóm: what nest-linking.js does when it is pressed is in data-link.
const linkAct=(op,q,words,more='')=>'<button data-link="'+op+'" data-who="'+q.id+'"'+more+'>'+words+'</button>';
const linkRow=(q,small,buttons)=>'<li><p><b>'+q.name+'</b><small>'+small+'</small></p><div class="nsActs">'+buttons+'</div></li>';
// Above the list of friends. Names arrive escaped.
export function linkPanel(state){
 if(!state)return '';
 const {homes,asks,sent,max}=state,places=slotNames.map((name,slot)=>({name,q:homes.find(h=>h.slot===slot)})),room=Math.max(0,max-homes.length);
 // Which side a home gets is decided when both agree, so a free place has no name yet.
 return '<section class="nsBeside" aria-label="Hàng xóm"><h3>'+icon('bridge')+'Hàng xóm<b>'+homes.length+'/'+max+'</b></h3>'+
  (asks.length?'<ul class="nsAsks">'+asks.map(q=>linkRow(q,'Mời nối nhà · Nhà cấp '+q.level,linkAct('yes',q,'Đồng ý',' class="go" aria-label="Đồng ý nối với nhà '+q.name+'"')+linkAct('no',q,'Từ chối',' aria-label="Từ chối nhà '+q.name+'"'))).join('')+'</ul>':'')+
  '<ul class="nsPlaces">'+places.filter(p=>p.q).map(({name,q})=>'<li><small>'+name+'</small><b>'+q.name+'</b><div class="nsActs"><button data-friend="'+q.id+'" aria-label="Thăm nhà '+q.name+'">Thăm nhà</button>'+linkAct('end',q,'Hủy',' aria-label="Hủy liên kết với nhà '+q.name+'"')+'</div></li>').join('')+
  Array(room).fill('<li class="none">'+icon('home')+'<small>Còn trống</small></li>').join('')+'</ul>'+
  (sent.length?'<ul class="nsAsks">'+sent.map(q=>linkRow(q,'Đang chờ trả lời',linkAct('no',q,'Rút lời mời',' aria-label="Rút lời mời nhà '+q.name+'"'))).join('')+'</ul>':'')+
  '<p class="nsNote">'+(room?'Bấm <b>Mời kế bên</b> ở một người bạn. Bạn ấy đồng ý thì có cầu nối hai nhà.':'Đã đủ hàng xóm. Hủy bớt một nhà thì mời thêm được.')+'</p></section>'
}
// The button in the row of a friend.
export function linkButton(f,state){
 if(!state||f.level===0)return '';
 const has=list=>list.some(q=>q.id===f.id);
 if(has(state.homes))return '<span>Hàng xóm</span>';
 if(has(state.sent))return '<span>Đã mời</span>';
 if(has(state.asks))return linkAct('yes',f,'Đồng ý kế bên',' aria-label="Đồng ý nối với nhà '+f.name+'"');
 return state.homes.length<state.max?linkAct('ask',f,icon('bridge')+'Mời kế bên',' aria-label="Mời '+f.name+' làm nhà kế bên"'):''
}
// A friend without a home stands in the list too, only there is nowhere to call.
const friendRow=(f,state)=>'<li class="'+(f.online?'on':'')+(f.level===0?' none':'')+'"><i class="nsWho">'+symbol(f.hero===1?'boy':'girl')+'</i><p><b>'+f.name+'</b><small>'+[f.tele?'Trong Tổ Ấm':f.seen,f.level===0?'Chưa xây nhà':f.level?'Nhà cấp '+f.level:''].filter(Boolean).join(' · ')+'</small></p><div class="nsActs">'+
 (f.tele?'<button class="go" data-tele="'+f.id+'" aria-label="Tele đến '+f.name+'">Tele</button>':'')+
 (f.here?'<span>Đang ở đây</span>':f.level===0?'':'<button data-friend="'+f.id+'" aria-label="Thăm nhà '+f.name+'">Thăm nhà</button>')+linkButton(f,state)+'</div></li>';
export const friendRows=(list,q,state)=>list.length?'<ul class="nsFriends">'+list.map(f=>friendRow(f,state)).join('')+'</ul>':'<p class="nsNote">'+(q?'Không có ai tên này.':'Chưa có bạn nào. Rủ bạn vào game rồi quay lại nhé.')+'</p>';
export const neighbours=(list,away,state)=>sheet('Bạn bè',!list?'<p class="nsNote">Đang tìm bạn bè…</p>':linkPanel(state)+'<label class="nsFind">'+icon('find')+'<input type="search" data-friends="1" maxlength="14" enterkeyhint="search" autocomplete="off" placeholder="Tìm bạn theo tên" aria-label="Tìm bạn theo tên"></label><div class="nsNeighbours" aria-live="polite">'+friendRows(list,'',state)+'</div>',portalLink+(away?'<button data-do="leaveJob">'+icon('back')+'Về nhà mình</button>':''));
export const photo=url=>sheet('Ảnh nhà bạn','<img class="nsShot" alt="Ảnh ngôi nhà vừa chụp" src="'+url+'">','<button data-do="shut">Đóng</button><a class="go" download="to-am.png" href="'+url+'">Lưu ảnh</a>');
