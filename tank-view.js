import {afterPaint} from './after-paint.js?v=1b5bb0da84aa';
import {reefScene} from './reef.js?v=1b5bb0da84aa';

// Let the toolbar paint before allocating 3D resources. No input queue:
// the first canvas gesture can start the scene immediately, while choices
// made in an open book are applied once, when the water becomes visible.
export function tankView(surface,tank,events){
 const {canvas}=surface,job=afterPaint();
 let view,closed=false,refresh=false,mark=false;
 const arrivals=[];
 canvas.dataset.focus=events.selected();
 function start(){
  job.cancel();
  if(view||closed||!canvas.isConnected||events.paused())return;
  view=reefScene(canvas,tank,events,surface,arrivals);
  if(mark)view.select(events.selected());
  refresh=mark=false
 }
 function interact(e){
  start();
  if(view)canvas['on'+e.type]?.(e)
 }
 canvas.onpointerdown=canvas.onkeydown=canvas.onwheel=interact;
 job.run(start);
 return {
  sync(id=events.selected()){
   canvas.dataset.focus=id;
   if(view&&!events.paused())view.sync(id);
   else refresh=true
  },
  select(id){
   canvas.dataset.focus=id;
   if(view&&!events.paused())view.select(id);
   else mark=true
  },
  // A bought fish drops in once the shop closes and the water is visible.
  arrive(id){arrivals.push(id)},
  // The tank has grown.
  fete(wait){start();view?.fete(wait)},
  // Feeding only happens in a running scene.
  focusOn(id){view?.focusOn(id)},
  zoom(delta){if(delta)start();view?.zoom(delta)},
  finishMeal(){view?.finishMeal()},
  resume(){
   if(!view){job.run(start);return}
   if(refresh)view.sync();
   if(mark)view.select(events.selected());
   refresh=mark=false;
   view.resume()
  },
  stop(){
   closed=true;job.cancel();
   canvas.onpointerdown=canvas.onkeydown=canvas.onwheel=null;
   if(view)view.stop();else surface.release()
  }
 }
}
