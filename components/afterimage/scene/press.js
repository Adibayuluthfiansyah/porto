import * as T from "three";

export function press(root, kit, fonts, labels) {
  const {group, metal, black, rubber, steel, red, box, screw, label, texture, mesh, circle} = kit;
  const unit = group(root, 49.14, -.3);
  const lacquer = metal(0x8e2618, .56, .48);
  box(unit, black, 0, -1, -.46, 7.1, 4.1, 1.54, .3);
  box(unit, steel, 0, -.96, .27, 6.96, 3.88, .3, .23);
  box(unit, lacquer, 0, -.96, .41, 6.8, 3.68, .28, .17);
  box(unit, black, 0, -.2, .56, 5.92, 1.07, .36, .13);
  box(unit, rubber, 0, -.23, .77, 5.56, .43, .1, .06);
  box(unit, steel, 0, -.41, .84, 5.38, .064, .06);
  for(const side of [-1,1]) {
    for(const y of [.51,-2.46]) screw(unit,side*3.11,y,.58,.089);
    for(let n=0;n<7;n++) box(unit,black,side*3.14,-.93-n*.14,.55,.25,.056,.066,.012);
  }
  label(unit, "o7ong", -1.62, -1.66, .57, 2.34, .64, "#ffe9cd");
  label(unit, labels.preview, -1.49, -2.27, .57, 2.59, .23);
  circle(unit, rubber, 2.29, -1.74, .57, .52, .12);
  const key = circle(unit, black, 2.29, -1.74, .71, .44, .22);
  const lamp = box(unit, red, 1.28, -1.74, .57, .36, .09, .05);
  const c = document.createElement("canvas");
  c.width=940;
  c.height=1080;
  const ink=c.getContext("2d");
  ink.fillStyle="#e4dfcf";
  ink.fillRect(0,0,c.width,c.height);
  ink.fillStyle="#1d1b18";
  const line=(text,y,size,font=fonts.jet)=>{
    ink.font=size+"px "+font;
    ink.fillText(text,60,y,820);
  };
  line(labels.invoice,94,42);
  ink.fillRect(60,140,820,4);
  line(labels.web,298,112,fonts.bar);
  line(labels.design,388,51,fonts.host);
  for(let i=0;i<41;i++) ink.fillRect(60+i*20,466,12,3);
  line(labels.sampleTotal,572,53);
  for(let i=0;i<157;i++) ink.fillRect(60+5*i,640,1+(i*17%4),82);
  const geo=new T.PlaneGeometry(4.8,5.5,1,60);
  const paper=mesh(unit,geo,new T.MeshBasicMaterial({map:texture(c),side:T.DoubleSide}));
  const positions=geo.attributes.position;
  const colors=new T.BufferAttribute(new Float32Array(positions.count*3),3);
  geo.setAttribute("color",colors);
  paper.material.vertexColors=true;
  paper.frustumCulled=false;
  let last=-1;
  return (phase,amount)=>{
    unit.visible=phase>4.31;
    if(!unit.visible)return;
    unit.position.x=49.14+2.2*(1-Math.min(1,(phase-4.31)/.69));
    if(last===amount)return;
    last=amount;
    const feed=1.91+amount*2.27;
    key.position.z=.71-.12*Math.sin(amount*Math.PI);
    lamp.scale.x=1+.55*amount;
    for(let i=0;i<positions.count;i++){
      const y=feed-(1-geo.attributes.uv.getY(i))*5.5;
      const arc=Math.max(y,0);
      const curl=arc*.42+Math.sin(Math.PI*amount)*.21;
      positions.setY(i,-.22+arc*.92);
      positions.setZ(i,y<0 ? .75 : .91-.45*Math.sin(curl*2)+.13*arc);
      const shade=.45+.51*Math.min(1,arc)*(.83+.17*Math.cos(curl*3));
      colors.setXYZ(i,shade,shade,shade);
    }
    positions.needsUpdate=true;
    colors.needsUpdate=true;
  };
}
