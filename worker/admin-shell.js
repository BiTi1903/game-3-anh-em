export function adminAsset(path,files){
 const routes={'/admin':['html','text/html'],'/admin/':['html','text/html'],'/admin/style.css':['css','text/css'],'/admin/app.js':['js','text/javascript'],'/admin/guard.js':['guard','text/javascript']};
 if(!Object.hasOwn(routes,path))return;
 const [name,type]=routes[path];
 return new Response(files[name],{headers:{
  'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',
  'Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  'Referrer-Policy':'no-referrer','X-Frame-Options':'DENY','Cross-Origin-Opener-Policy':'same-origin','X-Robots-Tag':'noindex, nofollow'
 }})
}
