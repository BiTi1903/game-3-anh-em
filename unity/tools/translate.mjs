// Turns the programs of collect-shaders.mjs into Unity shaders:
//   node unity/tools/translate.mjs programs.json more.json unity/Assets/Resources/Looks
// Needs glslangValidator and spirv-cross (Ubuntu: glslang-tools, spirv-cross).
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {mkdir,mkdtemp,readFile,rm,writeFile} from 'node:fs/promises';
import {tmpdir,cpus} from 'node:os';
import {join} from 'node:path';

const run=promisify(execFile),channels=['POSITION','NORMAL','COLOR',...Array.from({length:8},(_,i)=>'TEXCOORD'+i)];
// The last two are fixed too: the furniture lies in one mesh, see Store in Assets/Game/Parts.cs.
const usual={position:'POSITION',normal:'NORMAL',color:'COLOR',uv:'TEXCOORD0',surf:'TEXCOORD6',batchId:'TEXCOORD7'};
const wide={float:'.x',vec2:'.xy',vec3:'.xyz',vec4:''};
// What each copy of a shape has of its own is read from a picture instead of a corner: a row
// holds ACROSS numbers of four, as in Shape.Wide. Never from a StructuredBuffer: the chips of
// many phones (Mali) let no corner shader read one, and Unity then paints the thing magenta.
const ACROSS=256,fromCopy=(name,at)=>`copies_${name}.Load(int3((${at})%${ACROSS},(${at})/${ACROSS},0))`;
const isCopy=(name,copies)=>name==='instanceMatrix'||name==='instanceColor'||copies.includes(name);

// Structs, small matrices and arrays of anything but vec4 cannot be set from C#. They
// become plain lists that the shader puts back together before it starts.
function settable(src){
 const start=[],structs={};
 for(const [,name,body] of src.matchAll(/struct\s+(\w+)\s*\{([^}]*)\}\s*;/g))structs[name]=[...body.matchAll(/(\w+)\s+(\w+)\s*;/g)].map(m=>[m[1],m[2]]);
 src=src.replace(/uniform\s+(?:(?:lowp|mediump|highp)\s+)?(\w+)\s+([^;]+);/g,(all,type,rest)=>{
  const out=[];
  for(const item of rest.split(',')){
   const [,name,size]=item.trim().match(/^(\w+)\s*(?:\[\s*([^\]]+?)\s*\])?$/)||[];if(!name)throw Error('Cannot read '+all);
   const n=size&&eval(size);
   if(structs[type]){
    // three.js keeps lists of lights: one plain list for every field of the struct.
    out.push(`${type} ${name}[${n}];`);
    for(const [t,field] of structs[type]){out.push(`uniform vec4 ${name}_${field}[${n}];`);for(let i=0;i<n;i++)start.push(`${name}[${i}].${field}=${t==='int'?'int(':t==='bool'?'bool(':''}${name}_${field}[${i}]${wide[t]??'.x'}${t==='int'||t==='bool'?')':''};`)}
   }else if(type==='mat3'){
    if(n)throw Error('List of mat3 '+name);out.push(`uniform mat4 ${name}_4;mat3 ${name};`);start.push(`${name}=mat3(${name}_4);`)
   }else if(type==='bool'||type==='int'){out.push(`uniform float ${name}_1;${type} ${name};`);start.push(`${name}=${type}(${name}_1);`)}
   else if(n&&wide[type]){out.push(`uniform vec4 ${name}_4[${n}];${type} ${name}[${n}];`);for(let i=0;i<n;i++)start.push(`${name}[${i}]=${name}_4[${i}]${wide[type]};`)}
   else out.push(`uniform ${type} ${name}${n?`[${n}]`:''};`)
  }
  return out.join('')
 });
 return [src,start.join('\n')]
}

async function plainText(dir,stage,source){
 // The branches that do not count go first, so that only real uniforms are left.
 await writeFile(join(dir,'p.'+stage),source);
 const {stdout}=await run('glslangValidator',['-E',join(dir,'p.'+stage)],{maxBuffer:1e8});
 return stdout.replace(/^\s*#(version|extension|line).*$/gm,'').replace(/\bprecision\s+\w+\s+\w+\s*;/g,'')
}

export async function translate(key,{source,copies=[]}){
 const dir=await mkdtemp(join(tmpdir(),'look-'));
 try{
  let [vert,frag]=await Promise.all([plainText(dir,'vert',source[0]),plainText(dir,'frag',source[1])]);
  const points=/\bgl_PointSize\b/.test(vert)||/\bgl_PointCoord\b/.test(frag),head='#version 460\n#define average averageOf\n#define sample sampleOf\n';
  // What goes from the corners to the dots has the same place on both sides.
  const spots={};let spot=points?1:0;
  const ways=(src,dir,one)=>src.replace(/(?<=^|[;}\s])((?:(?:flat|smooth|centroid)\s+)?)(in|out)\s+(?:(?:lowp|mediump|highp)\s+)?(\w+)\s+([^;(){}]+);/g,(all,flat,d,type,names)=>d!==dir?all:names.split(',').map(q=>{const [,name,size]=q.trim().match(/^(\w+)\s*(?:\[\s*([^\]]+)\s*\])?$/);return one(flat,type,name,size?eval(size):0)}).join(''));
  const say=(flat,dir,type,name,n)=>`layout(location=${spots[name]}) ${flat}${dir} ${type} ${name}${n?`[${n}]`:''};`;
  vert=ways(vert,'out',(flat,type,name,n)=>{spots[name]=spot;spot+=(n||1)*(+type.match(/^mat(\d)$/)?.[1]||1);return say(flat,'out',type,name,n)});
  frag=ways(frag,'in',(flat,type,name,n)=>name in spots?say(flat,'in',type,name,n):`${type} ${name}${n?`[${n}]`:''};`);
  let a,b;[vert,a]=settable(vert);[frag,b]=settable(frag);
  // Unity keeps depth as a plain number, not packed in four bytes.
  frag=frag.replace(/float unpackRGBAToDepth\s*\([^)]*\)\s*\{[^}]*\}/,'float unpackRGBAToDepth( const in vec4 v ) { return v.x; }');
  vert=head+vert.replace(/void\s+main\s*\(\s*(void)?\s*\)/,'void gameMain()').replace(/\bgl_PointSize\b/g,'pointSize').replace(/^/,'uniform vec4 clipFix,pictureSize;float pointSize=1.;\n'+(points?'in vec2 corner;layout(location=0) out vec2 pointAt;\n':''))+`
void main(){
${a}
gameMain();
${points?'gl_Position.xy+=corner*pointSize/pictureSize.xy*gl_Position.w;pointAt=vec2(corner.x*.5+.5,.5-corner.y*.5);':''}
gl_Position.y*=clipFix.x;gl_Position.z=gl_Position.z*clipFix.y+gl_Position.w*clipFix.z;
}`;
  // The place of a dot on the picture, counted in dots of the page from the bottom, as in a browser.
  const placed=/\bgl_FragCoord\b/.test(frag);if(placed){frag='uniform vec4 fragFix;vec4 dotAt;\n'+frag.replace(/\bgl_FragCoord\b/g,'dotAt');b+='\ndotAt=vec4(gl_FragCoord.x*fragFix.x,gl_FragCoord.y*fragFix.y+fragFix.z,gl_FragCoord.zw);'}
  frag=head+frag.replace(/void\s+main\s*\(\s*(void)?\s*\)/,'void gameMain()').replace(/\bgl_PointCoord\b/g,'pointAt').replace(/^/,points?'layout(location=0) in vec2 pointAt;\n':'')+`\nvoid main(){\n${b}\ngameMain();\n}`;
  await writeFile(join(dir,'a.vert'),vert);await writeFile(join(dir,'a.frag'),frag);
  await run('glslangValidator',['-G','-l','--auto-map-locations','--auto-map-bindings','a.vert','a.frag'],{cwd:dir,maxBuffer:1e8}).catch(e=>{throw Error(e.stdout.split('\n').filter(l=>l.includes('ERROR')).slice(0,4).join('\n'))});
  const hlsl=await Promise.all(['vert','frag'].map(async stage=>(await run('spirv-cross',[stage+'.spv','--hlsl','--shader-model','50'],{cwd:dir,maxBuffer:1e8})).stdout));
  return wrap(key,hlsl,copies,points)
 }finally{await rm(dir,{recursive:true,force:true})}
}

function wrap(key,[vert,frag],copies,points){
 const tidy=s=>s.replace(/\s*:\s*register\([^)]*\)/g,'').replace(/\b_(\w+)_sampler\b/g,'sampler$1')
  // Unity knows no lists of pictures.
  .replace(/\b((?:sampler)?\w+ShadowMap)\[(\d+)\](;)?/g,(all,name,n,end)=>end?Array.from({length:+n},(_,i)=>name+'_'+i).join(', ')+';':name+'_'+n);
 // Corners: a place in the mesh of Unity for each list, in a fixed order.
 const places={},buffers=[],room=[1,2,3,4,5,...['surf','batchId'].some(n=>new RegExp(`\\b${n} :`).test(vert))?[]:[6,7]].map(n=>'TEXCOORD'+n);
 vert=tidy(vert);frag=tidy(frag);
 const open=vert.match(/struct SPIRV_Cross_Input\s*\{([^}]*)\};/);
 if(open){
  const lines=[],mine=[];
  for(const [,type,name] of open[1].matchAll(/(\w+)\s+(\w+)\s*:\s*\w+;/g)){
   const base=name.replace(/_[0-3]$/,'');
   if(base==='instanceMatrix'){if(!buffers.includes('instanceMatrix'))buffers.push('instanceMatrix');mine.push([name,fromCopy('instanceMatrix','copy*4+'+name.at(-1))]);continue}
   if(isCopy(name,copies)){buffers.push(name);mine.push([name,fromCopy(name,'copy')+{float:'.x',float2:'.xy',float3:'.xyz',float4:''}[type]]);continue}
   if(/^gl_/.test(name)){lines.push(`    ${type} ${name} : ${name==='gl_VertexIndex'?'SV_VertexID':'SV_InstanceID'};`);continue}
   const place=usual[name]||room.shift();if(!place||!channels.includes(place))throw Error('Too many lists: '+name);places[name]=place;lines.push(`    ${type} ${name} : ${place};`)
  }
  if(buffers.length)lines.push('    uint copy : SV_InstanceID;');
  vert=vert.replace(open[0],'struct SPIRV_Cross_Input\n{\n'+lines.join('\n')+'\n};\n'+buffers.map(n=>`DEEP copies_${n};`).join('\n'));
  for(const [name,from] of mine)vert=vert.replace(new RegExp(`stage_input\\.${name}\\b`,'g'),from.replace(/\bcopy\b/g,'int(stage_input.copy)'))
 }
 const uniforms={};
 for(const src of [vert,frag])for(const [,type,name,n] of src.matchAll(/^(?:uniform\s+)?(float|float2|float3|float4|float4x4|Texture2D<float4>|Texture3D<float4>|TextureCube<float4>)\s+(\w+)(?:\[(\d+)\])?;/gm))uniforms[name]=(type.startsWith('Texture')?type.replace('<float4>',''):type)+(n?`[${n}]`:'');
 // Unity reads a picture as roughly as it can unless told otherwise. Places, bones and depths
 // need every digit: a computer always has them all, so only a phone shows the difference.
 const deep=(s,all)=>s.replace(/^(?:uniform )?Texture2D<float4> (\w+)/gm,(line,name)=>all||/ShadowMap|sunMap|skyMap|boneTexture|batchingTexture/.test(name)?'DEEP '+name:line);
 // The sides of a sky box have no smaller copies. Where two sides meet, a chip that looks for one draws a line of dots.
 for(const [name,type] of Object.entries(uniforms))if(type==='TextureCube')frag=frag.replace(new RegExp(`\\b${name}\\.Sample\\((\\w+), ([^;]+)\\);`,'g'),`${name}.SampleLevel($1, $2, 0.0);`);
 const pass=s=>s.replace(/^uniform /gm,'');vert=deep(vert,true);frag=deep(frag,false);
 for(const [stage,src] of [['corners',vert],['dots',frag]]){
  if(/\b(RW)?(Structured|ByteAddress)Buffer\b/.test(src))throw Error('A phone cannot read a buffer in '+stage);
  const seen=(src.match(/^(?:uniform )?(?:DEEP|Texture\w+<float4>) [^;]+;/gm)||[]).join().split(',').length;if(seen>16)throw Error(seen+' pictures in '+stage+', a phone reads 16')
 }
 const ways=[...(vert.match(/struct SPIRV_Cross_Output\s*\{([^}]*)\}/)?.[1]||'').matchAll(/TEXCOORD\d+/g)].length;if(ways>15)throw Error(ways+' ways from corners to dots, a phone has 15');
 const text=`Shader "Game/${key}"
{
    Properties { [HideInInspector] _Src("", Float) = 1 [HideInInspector] _Dst("", Float) = 0 [HideInInspector] _SrcA("", Float) = 1 [HideInInspector] _DstA("", Float) = 0 [HideInInspector] _Cull("", Float) = 2 [HideInInspector] _Write("", Float) = 1 [HideInInspector] _Test("", Float) = 4 [HideInInspector] _Ink("", Float) = 15 [HideInInspector] _Push("", Float) = 0 [HideInInspector] _PushMore("", Float) = 0 }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" }
        Pass
        {
            Blend [_Src] [_Dst], [_SrcA] [_DstA] Cull [_Cull] ZWrite [_Write] ZTest [_Test] ColorMask [_Ink] Offset [_Push], [_PushMore]
            HLSLPROGRAM
            #pragma target 4.5
            #pragma vertex main
            #pragma fragment main
            #if defined(SHADER_API_GLES3) || defined(SHADER_API_VULKAN) || defined(SHADER_API_METAL)
            #define DEEP Texture2D_float
            #else
            #define DEEP Texture2D
            #endif
            #if defined(SHADER_STAGE_VERTEX)
${pass(vert)}
            #else
${pass(frag)}
            #endif
            ENDHLSL
        }
    }
}
`;
 return {text,row:{places,copies:buffers,points,uniforms}}
}

if(process.argv[1]===new URL(import.meta.url).pathname){
 const from=process.argv.slice(2),to=from.pop(),table={},bad=[];
 const all=Object.entries(Object.assign({},...await Promise.all(from.map(async f=>JSON.parse(await readFile(f,'utf8'))))));
 await rm(to,{recursive:true,force:true});await mkdir(to,{recursive:true});
 await Promise.all(Array.from({length:cpus().length},async()=>{for(let e;e=all.shift();){
  const [key,p]=e;try{const {text,row}=await translate(key,p);await writeFile(join(to,key+'.shader'),text);table[key]={...row,words:p.words||'',type:p.type,name:p.name}}catch(x){bad.push([p.type,p.name,String(x.message||x).slice(0,400)])}
 }}));
 await writeFile(join(to,'looks.json'),JSON.stringify(table));
 console.log('Translated',Object.keys(table).length,'failed',bad.length);for(const b of bad)console.log(...b);if(bad.length)process.exitCode=1
}
