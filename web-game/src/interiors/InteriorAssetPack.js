export const INTERIOR_ASSET_TYPES = ['shop', 'apartment', 'office', 'restaurant', 'mall', 'hotel'];
const FACE_DATA = [
  [[0,0,1], [[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]]],
  [[0,0,-1], [[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]]],
  [[1,0,0], [[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]]],
  [[-1,0,0], [[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]]],
  [[0,1,0], [[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]]],
  [[0,-1,0], [[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]]]
];
const PALETTE = [
  ['wood', [0.39,0.25,0.15,1], .72], ['fabric', [0.27,0.39,0.48,1], .88],
  ['metal', [0.48,0.54,0.59,1], .32], ['ceramic', [0.79,0.78,0.72,1], .48],
  ['screen', [0.08,0.18,0.23,1], .28], ['glass', [0.46,0.7,0.78,.48], .16],
  ['green', [0.16,0.37,0.22,1], .9], ['dark', [0.17,0.18,0.2,1], .75]
];
function addFurniture(nodes, type, x, z) {
 const box=(name,mat,dx,dy,dz,sx,sy,sz)=>nodes.push({name,material:mat,translation:[x+dx,dy,z+dz],scale:[sx,sy,sz]});
 if(type==='sofa'){box('sofa-seat','fabric',0,.42,0,1.25,.36,.45);box('sofa-back','fabric',0,.92,-.34,1.25,.24,.11);for(const a of [-.92,.92])box('sofa-arm','fabric',a,.78,.02,.25,.19,.41);}
 else if(type==='chair'){box('chair-seat','wood',0,.55,0,.425,.07,.41);box('chair-back','fabric',0,1.02,-.32,.425,.45,.065);for(const a of [-.32,.32])for(const b of [-.28,.28])box('chair-leg','dark',a,.27,b,.045,.27,.045);}
 else if(type==='table'){box('table-top','wood',0,.78,0,.95,.07,.575);for(const a of [-.78,.78])for(const b of [-.42,.42])box('table-leg','dark',a,.38,b,.05,.38,.05);}
 else if(type==='bed'){box('bed-base','wood',0,.28,0,1.1,.21,1.55);box('bed-mattress','fabric',0,.58,.1,1.025,.11,1.41);box('bed-headboard','wood',0,.95,-1.56,1.1,.625,.07);}
 else if(type==='shelf'){box('shelf-case','wood',0,1.25,0,.9,1.25,.36);for(const y of [.55,1.25,1.95])box('shelf-board','dark',0,y,.38,.86,.03,.025);for(let i=0;i<4;i++)box('shelf-item',i%2?'ceramic':'fabric',-.55+i*.36,1.55,.32,.14,.17,.125);}
 else if(type==='wardrobe'||type==='kitchen'){box(type+'-case','wood',0,1.25,0,.9,1.25,.36);box(type+'-door','fabric',-.42,1.25,.38,.4,1.16,.025);box(type+'-handle','metal',-.08,1.25,.42,.025,.12,.025);}
 else if(type==='bathroom'){box('bathroom-bath','ceramic',-.35,.3,0,.425,.3,.525);box('bathroom-sink','ceramic',.55,.38,-.15,.31,.38,.31);box('bathroom-mirror','glass',0,1.15,-.42,.725,.9,.03);}
 else if(type==='reception'||type==='desk'){const w=type==='reception'?1.35:.95;box(type+'-top','wood',0,.78,0,w,.08,.475);for(const a of [-w+.1,w-.1])box(type+'-support','dark',a,.38,0,.06,.38,.39);if(type==='reception')box('reception-front','fabric',0,1.12,-.25,w,.275,.09);}
 else if(type==='computer'){box('computer-stand','metal',0,.68,0,.06,.25,.06);box('computer-screen','screen',0,1.1,-.04,.475,.31,.045);box('computer-base','metal',0,.76,.28,.26,.018,.1);}
 else if(type==='lamp'){box('lamp-base','metal',0,.08,0,.16,.08,.16);box('lamp-post','metal',0,.75,0,.06,.68,.06);box('lamp-shade','ceramic',0,1.48,0,.28,.18,.28);}
 else if(type==='plant'){box('plant-pot','ceramic',0,.21,0,.21,.21,.21);box('plant-leaves','green',0,.9,0,.35,.48,.35);}
 else if(type==='kitchen-counter'){box('kitchen-counter','ceramic',0,.8,0,1.1,.1,.48);box('kitchen-cabinet','wood',0,.4,0,1.05,.4,.44);}
}
function buildDocument(type) {
 const nodes=[];
 const box=(name,material,x,y,z,sx,sy,sz)=>nodes.push({name,material,translation:[x,y,z],scale:[sx,sy,sz]});
 const furniture=(kind,x,z)=>addFurniture(nodes,kind,x,z);
 if(type==='shop'){furniture('lamp',-5,-4);furniture('shelf',-4.8,-1);furniture('shelf',4.8,-1);furniture('reception',0,2);furniture('chair',-3,2.7);}
 if(type==='apartment'){furniture('sofa',-3,1.8);furniture('table',-1.6,2);furniture('bed',4,-3.5);furniture('wardrobe',5,-1.2);furniture('kitchen',-4.8,-2.5);furniture('chair',-4.5,3.7);furniture('bathroom',4.5,2.8);}
 if(type==='office'){furniture('reception',0,3);furniture('desk',-3.8,-2);furniture('computer',-3.8,-1.3);furniture('desk',3.8,-2);furniture('computer',3.8,-1.3);furniture('table',0,-3);furniture('chair',-1,-2);}
 if(type==='restaurant'){furniture('table',-3.8,-2);furniture('chair',-4.8,-.9);furniture('chair',-2.8,-.9);furniture('table',3.5,-2);furniture('chair',2.5,-.9);furniture('chair',4.5,-.9);furniture('reception',0,2);furniture('kitchen-counter',5,2);}
 if(type==='mall'){furniture('shelf',-4.8,-1);furniture('shelf',4.8,-1);furniture('shelf',-4.8,2);furniture('reception',0,3);furniture('sofa',0,-3);furniture('chair',-1,-3);}
 if(type==='hotel'){furniture('reception',0,3);furniture('sofa',-3.5,1);furniture('bed',3.5,-2.5);furniture('wardrobe',5,1);furniture('table',-2,-2);furniture('chair',-2,-1);}
 box(type+'-ceiling-light','ceramic',0,3.05,0,.7,.035,.18);
 box(type+'-wall-sign','wood',0,2.6,-5.82,1.25,.22,.04);
 return nodes;
}
export function buildInteriorAsset(type) {
 if(!INTERIOR_ASSET_TYPES.includes(type)) throw new Error('Unknown interior asset type: '+type);
 const nodes=buildDocument(type),positions=[],normals=[],indices=[];
 for(const [normal,vertices] of FACE_DATA){for(const vertex of vertices){positions.push(...vertex);normals.push(...normal);}const base=positions.length/3-4;indices.push(base,base+1,base+2,base,base+2,base+3);}
 const positionBytes=Buffer.alloc(positions.length*4),normalBytes=Buffer.alloc(normals.length*4),indexBytes=Buffer.alloc(indices.length*2);
 positions.forEach((v,i)=>positionBytes.writeFloatLE(v,i*4));normals.forEach((v,i)=>normalBytes.writeFloatLE(v,i*4));indices.forEach((v,i)=>indexBytes.writeUInt16LE(v,i*2));
 const binary=Buffer.concat([positionBytes,normalBytes,indexBytes]),positionOffset=0,normalOffset=positionBytes.length,indexOffset=positionBytes.length+normalBytes.length;
 const materials=PALETTE.map(([name,baseColorFactor,roughnessFactor])=>({name,pbrMetallicRoughness:{baseColorFactor,metallicFactor:name==='metal'?.65:0,roughnessFactor},alphaMode:name==='glass'?'BLEND':'OPAQUE',doubleSided:false}));
 const materialIndex=new Map(PALETTE.map(([name],i)=>[name,i]));
 const meshes=PALETTE.map(([name],i)=>({name,primitives:[{attributes:{POSITION:0,NORMAL:1},indices:2,material:i}]}));
 const gltfNodes=nodes.map(item=>({name:item.name,mesh:materialIndex.get(item.material)??0,translation:item.translation,scale:item.scale}));
 const document={asset:{version:'2.0',generator:'Ashgabat Open World Interior Asset Pack'},scene:0,scenes:[{name:type+' interior assets',nodes:gltfNodes.map((_,i)=>i)}],nodes:gltfNodes,meshes,materials,accessors:[
  {bufferView:0,componentType:5126,count:24,type:'VEC3',min:[-1,-1,-1],max:[1,1,1]},
  {bufferView:1,componentType:5126,count:24,type:'VEC3'},
  {bufferView:2,componentType:5123,count:36,type:'SCALAR',min:[0],max:[23]}
 ],bufferViews:[
  {buffer:0,byteOffset:positionOffset,byteLength:positionBytes.length,target:34962},
  {buffer:0,byteOffset:normalOffset,byteLength:normalBytes.length,target:34962},
  {buffer:0,byteOffset:indexOffset,byteLength:indexBytes.length,target:34963}
 ],buffers:[{byteLength:binary.length}]};
 const json=Buffer.from(JSON.stringify(document),'utf8'),jsonPadding=(4-json.length%4)%4,binPadding=(4-binary.length%4)%4;
 const jsonChunk=Buffer.concat([json,Buffer.alloc(jsonPadding,0x20)]),binChunk=Buffer.concat([binary,Buffer.alloc(binPadding)]);
 const total=12+8+jsonChunk.length+8+binChunk.length,header=Buffer.alloc(12);
 header.write('glTF',0);header.writeUInt32LE(2,4);header.writeUInt32LE(total,8);
 const jsonHeader=Buffer.alloc(8);jsonHeader.writeUInt32LE(jsonChunk.length,0);jsonHeader.writeUInt32LE(0x4e4f534a,4);
 const binHeader=Buffer.alloc(8);binHeader.writeUInt32LE(binChunk.length,0);binHeader.writeUInt32LE(0x004e4942,4);
 return Buffer.concat([header,jsonHeader,jsonChunk,binHeader,binChunk]);
}
