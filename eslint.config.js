import globals from 'globals';

export default [
 {ignores:['public/**/three*.js','public/vendor/**','public/**/*.min.js','admin/guard.bundle.js']},
 {files:['**/*.{js,mjs}'],rules:{
  'no-undef':'error','no-unused-vars':['error',{args:'none',caughtErrors:'none',ignoreRestSiblings:true}],
  'no-dupe-keys':'error','no-redeclare':['error',{builtinGlobals:false}],'no-unreachable':'error','no-func-assign':'error'
 }},
 {files:['public/**/*.js','admin/**/*.js'],languageOptions:{globals:{...globals.browser,...globals.serviceworker,AudioWorkletProcessor:'readonly',registerProcessor:'readonly'}}},
 {files:['worker/**/*.js'],languageOptions:{globals:{...globals.worker,WebSocketPair:'readonly'}}},
 {files:['server.mjs','scripts/admin-device.mjs'],languageOptions:{globals:globals.node}}
];
