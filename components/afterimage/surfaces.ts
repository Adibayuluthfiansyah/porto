export const surfaceVertex = `#version 300 es
layout(location=0) in vec3 p;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 face;
uniform mat4 projection;
out vec3 world;
out vec3 vNormal;
out vec2 uv;
flat out int material;
void main(){
  gl_Position=projection*vec4(p,1.);
  world=p;
  vNormal=normal;
  uv=face.xy;
  material=int(face.z + 0.5);
}`;

export const surfaceFragment = `#version 300 es
precision highp float;
in vec3 world;
in vec3 vNormal;
in vec2 uv;
flat in int material;

uniform sampler2D studio, wood, editor, atlas;
uniform vec4 film;
uniform vec3 terminal;
float terminalLod;
uniform vec3 board, foot, viewer, monPos, monNorm;
uniform vec4 event;
uniform vec4 live;
uniform vec4 winCtrl;
uniform float reveal;
uniform vec3 timing;

out vec4 outColor;

float hash12(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*0.1031);
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
vec2 hash22(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*vec3(0.1031,0.1030,0.0973));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.xx+p3.yz)*p3.zy);
}
float vnoise(vec2 p){
  vec2 i=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(
    mix(hash12(i),hash12(i+vec2(1.,0.)),f.x),
    mix(hash12(i+vec2(0.,1.)),hash12(i+vec2(1.,1.)),f.x),
    f.y
  );
}

float boxAO(vec2 p, vec2 halfSize){
  vec2 d=max(abs(p)-halfSize,0.);
  float r=length(d);
  return 0.14+0.34*smoothstep(0.,0.38,r)+0.52*smoothstep(0.,2.25,r);
}

// Multi-layer procedural gravity rain on window glass: returns (normalX, normalY, clearMask)
vec3 rainLayer(vec2 st, float t, vec2 grid, float speed){
  vec2 gv=st*grid;
  vec2 id=floor(gv);
  float n=hash12(id*19.37+grid);
  float localT=t*speed*(0.72+0.58*n)+n*29.7;
  float slip=floor(localT)+smoothstep(0.16,0.88,fract(localT));
  float yShift=slip*0.44;
  vec2 cell=fract(vec2(gv.x, gv.y-yShift))-vec2(0.5,0.5);
  vec2 cid=floor(vec2(gv.x, gv.y-yShift));
  vec2 rnd=hash22(cid+grid*3.1);

  float w=st.y*8.2+rnd.x*6.283;
  float xOff=(rnd.x-0.5)*0.58+sin(w+sin(w*0.5)*0.6)*0.11;
  float yPos=-sin(fract(localT)*6.283)*0.16+(rnd.y-0.5)*0.22;

  vec2 d=cell-vec2(xOff,yPos);
  d.y*=1.38;
  float dropR=0.142+0.074*rnd.y;
  float drop=smoothstep(dropR,dropR*0.20,length(d));

  float trailX=abs(cell.x-xOff);
  float trailY=smoothstep(yPos-0.02,yPos+0.48,cell.y)*smoothstep(0.5,yPos+0.02,cell.y);
  float trail=smoothstep(dropR*0.48,dropR*0.07,trailX)*trailY*0.76;

  float beadY=fract(cell.y*4.6+rnd.x)-0.5;
  float bead=smoothstep(0.084,0.02,length(vec2(trailX*2.4,beadY*0.45)))*trailY;

  vec2 normal=d*drop*7.0+vec2(cell.x-xOff,0.)*bead*2.5;
  float clearMask=clamp(drop+trail+bead*0.85,0.,1.);
  return vec3(normal,clearMask);
}

// Causal traveling exterior vehicle headlight sweep across world X
float sweepField(vec3 wp){
  float nx=(wp.x+36.)/62.;
  float d=nx-live.y;
  return exp(-d*d*5.6)*live.z;
}

vec3 rowText(vec2 pos, float line, float extent){
  if(pos.x<0. || pos.x>=extent || pos.y<0. || pos.y>=1.)return vec3(0.);
  vec2 address=vec2(pos.x,line+pos.y)/vec2(32.,32.);
  vec3 ink=textureLod(editor,address,terminalLod).rgb;
  vec3 spill=textureLod(editor,address,min(terminalLod+1.35,2.9)).rgb;
  return ink*.94+spill*.19;
}

float box(vec2 point,vec2 size){
  return step(0.,min(point.x,point.y))*step(point.x,size.x)*step(point.y,size.y);
}

float rowCount(){
  return terminal.y>.5 ? clamp(17./terminal.x,10.65,11.) : clamp(37./terminal.x,15.8,18.);
}

vec3 shell(vec2 screen, float t, float inspect){
  bool compact=terminal.y>.5;
  float lines=rowCount();
  float columns=max(compact?31.:64.,lines*2.22*terminal.x);
  vec2 grid=screen*vec2(columns,lines);
  float split=max(31.,floor(columns*.45));
  float bottom=lines*.807;
  bool erased=event.x>.5;
  bool saved=t>=-3.14;
  bool returned=t>=3.64 && t<15.;
  float compare=max(inspect,live.w);
  vec3 base=vec3(.017,.021,.029);
  vec3 bar=vec3(.029,.041,.05);
  vec3 col=base;
  if(grid.y>=bottom){
    col+=bar*(1.-smoothstep(.069,.07,abs(screen.y-.885)));
    if(!compact){
      vec2 row=grid-vec2(columns*.5-11.,lines*.885-.5);
      col+=(columns>63.?rowText(row,22.,29.):rowText(row-vec2(7.,0.),26.,15.))*.75;
    }
    return col;
  }
  if(!compact && abs(grid.x-split)<.045)return vec3(.15,.20,.23);
  if(compact?grid.y<4.32:grid.x<split){
    vec2 local=grid-vec2(1.,.15);
    bool writing=erased && t>=-3.46 && !saved;
    float editY=compact?1.27:1.83;
    if(grid.y<editY-.03){
      col+=bar;
      bool written=erased && saved && t< -1.83;
      col+=rowText(local,written?18.:16.,written?7.:4.);
      col+=rowText(local-vec2(written?9.:6.,0.),compact||written?0.:21.,compact||written?7.:13.);
      if(erased && !saved)col+=rowText(local-vec2(compact?14.:20.,0.)+vec2(10.,0.),0.,13.)*step(compact?14.:20.,local.x);
      if(!erased && saved)col+=rowText(local-vec2(compact?15.:21.,0.),20.,7.);
      return col;
    }
    if(!compact && grid.y>=bottom-1.23){
      vec2 status=grid-vec2(1.,bottom-1.1);
      if(grid.x<8.)return vec3(.60,.75,.77)*(1.-rowText(status,5.,6.));
      return col+bar+rowText(status-vec2(8.,0.),25.,4.)+rowText(status-vec2(split-11.,0.)+vec2(8.,0.),5.,17.)*step(split-11.,status.x);
    }
    vec2 file=grid-vec2(1.,editY);
    if(!compact && file.y>3.7 && file.y<6.6 && erased && !returned){
      vec2 hunk=file-vec2(1.,4.);
      vec3 prior=rowText(hunk,23.,18.)+rowText(hunk-vec2(0.,1.),29.,25.);
      return col+mix(rowText(vec2(file.x,fract(file.y)),4.,1.),prior+vec3(.095,.027,.024),compare);
    }
    float line=floor(file.y);
    vec2 cell=vec2(file.x,fract(file.y));
    vec3 ink=rowText(cell,min(line+1.,4.),29.);
    if(line==1.){
      col+=vec3(.044,.046,.051);
      float hole=event.x*step(3.9,cell.x);
      col+=ink*(1.-hole);
      if(!saved && !writing)col+=vec3(.82,.46,.25)*box(cell-vec2(4.,.06),vec2(.95,.9));
      if(writing)col+=rowText(cell-vec2(4.,0.),17.,2.);
      if(erased)col+=vec3(.97,.19,.101)*box(cell-vec2(2.93,.19),vec2(.16,.62))*(.55+.45*compare);
    }else col+=ink;
  }else{
    vec2 pane=grid-vec2(compact?1.:split+1.25,0.);
    float prompt=compact?(returned?4.45:5.58):7.12;
    if(!compact){
      if(grid.y<1.48)col+=bar;
      col+=rowText(pane-vec2(0.,.15),15.,4.);
      col+=rowText(pane-vec2(columns-split-14.,.15),14.,11.);
      col+=rowText(pane-vec2(0.,1.76),6.,14.);
      if(saved){
        col+=rowText(pane-vec2(0.,2.76),7.,15.);
        col+=rowText(pane-vec2(0.,3.76),8.,8.);
        if(!erased)col+=rowText(pane-vec2(0.,4.76),10.,8.);
        col+=rowText(pane-vec2(0.,6.12),6.,14.);
      }
    }else if(!returned){
      vec2 local=pane-vec2(0.,4.54);
      col+=mix(rowText(local,6.,14.),rowText(local,23.,18.),erased?compare:0.);
    }
    vec2 command=pane-vec2(0.,prompt);
    if(saved)col+=rowText(command,9.,2.+film.y);
    if(returned){
      vec2 key=command-vec2(0.,3.);
      col+=rowText(command-vec2(0.,1.),28.,22.);
      col+=rowText(command-vec2(0.,2.),23.,18.);
      col+=rowText(key,erased?29.:31.,25.);
      if(erased)col+=vec3(.094,.023,.013)*box(key,vec2(25.,1.))*compare;
      if(!compact)col+=rowText(command-vec2(0.,4.),11.,1.);
    }
    if(saved && (t<.07 || t>=15. || (returned && !compact))){
      vec2 cursor=returned?vec2(2.,4.):vec2(2.+film.y,0.);
      col+=vec3(.74,.87,.85)*winCtrl.w*box(command-cursor-vec2(0.,.07),vec2(.93,.88));
    }
  }
  return col;
}

vec3 revisionTrace(vec2 screen,float t){
  bool compact=terminal.y>.5;
  bool erased=event.x>.5;
  float cols=compact?max(33.,terminal.x*19.):max(48.,terminal.x*22.);
  vec2 cell=(screen-vec2(compact?.068:.081,compact?.132:.193))*vec2(cols,cols/(2.22*terminal.x));
  vec3 text=rowText(cell,27.,26.)*.86;
  vec2 file=cell-vec2(0.,1.42);
  float reveal=smoothstep(3.32,3.64,t);
  text+=rowText(file,28.,22.)*.86*reveal;
  text+=rowText(file-vec2(0.,1.),23.,18.)*.86*reveal;
  vec2 line=file-vec2(0.,2.);
  float burn=smoothstep(3.60,3.9,t)-smoothstep(4.14,5.26,t);
  float indent=compact?4.:0.;
  vec3 key=rowText(line+vec2(indent,0.),erased?29.:31.,25.);
  text+=key*reveal*(1.+.45*burn);
  if(erased)text+=vec3(.098,.014,.004)*box(line,vec2(25.-indent,1.))*burn;
  text+=rowText(file-vec2(0.,3.),11.,1.)*step(3.78,t);
  text+=vec3(.65,.78,.76)*box(file-vec2(2.,3.08),vec2(.9,.86))*step(3.78,t)*winCtrl.w;
  return text;
}

void main(){
  vec3 N=normalize(vNormal);
  vec3 V=normalize(viewer-world);

  float staticGrain=(hash12(gl_FragCoord.xy)-0.5)*0.015;
  float grain=staticGrain*.43;

  vec3 toMon=monPos-world;
  float monDist=length(toMon);
  vec3 monL=toMon/max(monDist,0.001);
  float monCone=smoothstep(-0.10,0.48,dot(-monL,monNorm));
  float residue=(smoothstep(3.42,3.91,film.x)-smoothstep(4.55,5.47,film.x))*(1.-terminal.z);
  float monFlicker=1.0+0.009*sin(live.x*2.7)*sin(live.x*1.13)-0.06*event.x;
  monFlicker*=1.-.77*film.z+.39*residue;
  float monAtten=monCone/(1.0+0.0032*monDist*monDist)*monFlicker;
  float warmState=clamp((1.0-event.x)*0.75 + live.w*0.55 + event.w*0.25, 0.0, 1.0);
  vec3 monLightCol=mix(vec3(0.70,0.82,0.90), vec3(0.84,0.75,0.74), warmState*0.32);

  monLightCol=mix(monLightCol,vec3(.99,.39,.22),.73*residue);
  float sweep=sweepField(world);
  vec3 winCool=vec3(0.28,0.45,0.58);
  vec3 sweepCol=vec3(0.86,0.82,0.72);

  vec3 rgb=vec3(0.011,0.014,0.018);
  float alpha=1.0;

  if(material==10){
    vec2 frame=uv*vec2(2.2,1.78)-vec2(.6,.62);
    float aspect=timing.x;
    bool phone=aspect<=1.;
    float scale=phone?aspect*.79:min(1.16,.61*aspect);
    vec2 room=vec2(phone?.16:.355,phone?.422:.34)+(frame-vec2(.32,.25))*vec2(scale,1.1);
    vec2 pane=room;
    float windowLight=smoothstep(.214,.237,pane.x)*(1.-smoothstep(.635,.66,pane.x))
      *(1.-smoothstep(.75,.806,pane.y));
    float light=exp(-pow(abs((frame.x-live.y*.72)*4.5),2.))*live.z;
    float touch=winCtrl.z*exp(-length((frame-winCtrl.xy)*vec2(aspect,1.))*4.);
    vec2 lens=vec2(0.);
    float clear=0.;
    if(windowLight>.01){
      vec2 st=pane*vec2(1.9,1.);
      vec3 rain=rainLayer(st,live.x,vec2(17.,5.),.85)
               +rainLayer(st,live.x,vec2(48.,11.),1.23)*.46;
      lens=rain.xy*(.003+.003*touch)*windowLight;
      clear=rain.z*windowLight;
    }
    vec3 roomColor=textureLod(studio,clamp(room+lens,0.,1.),.56+film.z*.72).rgb;
    roomColor*=1.-.35*windowLight;
    float outside=windowLight*(1.-smoothstep(.58,.83,pane.y));
    vec3 lightColor=vec3(.70,.83,.88);
    rgb=roomColor*vec3(.97,1.03,1.09)*(.98+.72*light+.36*touch);
    rgb+=lightColor*(.24*light+.085*touch)*outside*(.34+roomColor.b);
    rgb+=clear*lightColor*(.085+.23*light+.16*touch)*(.38+roomColor.g);
    rgb*=1.-.72*smoothstep(.82,.965,room.y);
    rgb*=1.-.89*smoothstep(.68,.85,room.x);
    rgb*=smoothstep(-.04,.025,room.x);
    rgb+=vec3(1.,.14,.03)*exp(-55.*distance(pane,vec2(.199,.484)))*.39;
    float shutter=smoothstep(1.42,1.96,film.x+frame.x*.86)*(1.-smoothstep(6.55,10.9,film.x))*(1.-terminal.z);
    float district=smoothstep(1.1,1.29,film.x+.55*floor(room.x*8.)*.125)*shutter;
    float pools=1.-smoothstep(.004,.038,min(distance(room,vec2(.419,.54)),distance(room,vec2(.62,.565))));
    rgb*=1.-district*pools*.83;
    rgb*=1.-shutter*mix(.36,.74,windowLight);
    rgb+=lightColor*.024*sweep*windowLight;
    rgb+=vec3(.64,.078,.015)*exp(-distance(room,vec2(.199,.484))*54.)*max(live.w,film.z)*.48;
  }else if(material==2){

    vec2 p=world.xy-vec2(board.x,0.);
    vec2 local=vec2(dot(p,board.yz),dot(p,vec2(-board.z,board.y)));

    float kbAO=boxAO(local-vec2(-0.10,-0.06),vec2(7.82,2.78));
    vec2 df=world.xy-foot.xy;
    float standAO=boxAO(vec2(dot(df,vec2(0.58,-0.81)),dot(df,vec2(0.81,0.58))),vec2(3.55,2.90));
    float slat=world.x*.76-world.y*.48+1.2;
    float street=exp(-.012*pow(abs(world.x+6.),2.))*(1.-film.z);
    float blinds=smoothstep(.18,.9,sin(slat))*.68+.32;

    vec2 matD=abs(local-vec2(0.3,0.4))-vec2(12.2,6.3);
    float matSDF=length(max(matD,0.))+min(max(matD.x,matD.y),0.)-0.82;
    float isDeskMat=1.-smoothstep(-0.14,0.14,matSDF);
    float matBevel=smoothstep(0.24,0.02,abs(matSDF+0.12));
    float matStitch=smoothstep(0.11,0.02,abs(matSDF+0.34))*(0.45+0.55*sin((local.x+local.y)*18.));

    vec3 walnut=texture(wood,world.xy*vec2(0.028,0.080)).rgb;
    float matWeave=vnoise(local*24.)*0.32+vnoise(local*62.)*0.22;
    vec3 deskMatCol=vec3(0.030,0.034,0.040)*(0.86+0.26*matWeave)
      +vec3(0.026,0.031,0.036)*matBevel*0.62
      +vec3(0.018,0.021,0.025)*matStitch*0.55;

    vec2 fromMon=world.xy-monPos.xy;
    float monPool=exp(-dot(fromMon*vec2(0.052,0.064),fromMon*vec2(0.052,0.064)))*monFlicker;
    vec3 R=reflect(-V,N);
    float monSpec=pow(max(0.,dot(R,monL)), mix(20.,7.,isDeskMat))*monAtten*mix(0.46,0.14,isDeskMat);
    float monDiff=max(0.,dot(N,monL))*monAtten;
    float sweepSpec=pow(max(0.,dot(R,normalize(vec3(-0.2,0.85,0.45)))),mix(14.,5.,isDeskMat))*sweep*mix(0.24,0.07,isDeskMat);

    vec3 woodCol=vec3(0.016,0.019,0.022)+walnut*0.68;
    vec3 surf=mix(woodCol,deskMatCol,isDeskMat);
    rgb=surf*(0.42+1.28*monDiff+0.92*monPool+0.40*sweep);
    rgb+=monLightCol*(monSpec+0.046*monPool*mix(1.0,0.42,isDeskMat));
    rgb+=sweepCol*sweepSpec;

    rgb+=0.040*vec3(1.0,0.18,0.045)*exp(-length(local-vec2(-3.25,-2.0))*1.40);
    rgb+=street*blinds*winCool*(.05+.14*sweep+.11*walnut.r);
    if(timing.x>1. && p.x< -6.7){
      float u=clamp(1.+(p.x+10.2)/23.,0.,1.18);
      float y=6.4+2.4*sin((min(1.,u)-.92)*8.)+2.*(1.-min(1.,u))+13.35*max(0.,u-1.);
      rgb*=1.-.82*exp(-abs(p.y-y)*2.44)*(1.-smoothstep(-7.2,-6.7,p.x));
    }
    rgb*=kbAO*standAO;

    float leftInk=smoothstep(-28.,-2.,world.x)*.45+.55;
    float depthFade=smoothstep(-22.,-3.,world.y)*0.76+0.24;
    rgb*=leftInk*depthFade;

  }else if(material==16){
    vec3 walnut=texture(wood,world.xz*vec2(0.032,0.22)).rgb;
    vec3 R=reflect(-V,N);
    float bevelSpec=pow(max(0.,dot(R,monL)),16.)*monAtten*0.44;
    float ndl=max(0.,dot(N,monL))*monAtten;
    float leftInk=smoothstep(-26.,2.,world.x)*0.74+0.26;
    rgb=(vec3(0.012,0.015,0.018)+walnut*0.44)*(0.40+1.2*ndl)+monLightCol*bevelSpec+sweepCol*sweep*0.045*max(0.,N.z);
    rgb*=leftInk;

  }else if(material==17 || material==18){
    vec3 R=reflect(-V,N);
    float rim=pow(1.-abs(dot(N,V)),3.);
    float rib=1.-.23*step(1.32,uv.x)*step(uv.x,2.31)*sin(uv.x*111.);
    float strip=exp(-abs(R.z-.32)*8.);
    float reflection=pow(max(0.,dot(R,monL)),6.);
    rgb=vec3(.12,.145,.16)*(.4+.6*max(0.,N.z));
    rgb+=monLightCol*(.58*reflection*monFlicker+.27*strip+.11*rim);
    rgb*=rib*(.6+.32*monFlicker+.35*sweep);
    if(material==18)rgb*=vec3(1.33,.19,.06);
  }else if(material==14){

    float braid=sin(uv.x*58.+uv.y*24.)*0.5+0.5;
    float ndl=max(0.,dot(N,monL))*monAtten;
    float rim=pow(1.-max(0.,dot(N,V)),2.2);
    vec3 R=reflect(-V,N);
    float spec=pow(max(0.,dot(R,monL)),20.)*monAtten;
    rgb=vec3(0.024,0.028,0.033)*(0.72+0.42*braid);
    rgb+=monLightCol*(ndl*(0.18+0.12*braid)+spec*0.38);
    rgb+=vec3(0.14,0.18,0.22)*rim*(0.32+0.45*sweep);

  }else if(material==7){
    float t=film.x;
    float takeover=smoothstep(.48,.87,t)*(1.-smoothstep(5.45,5.74,t))*(1.-terminal.z);
    float editorOn=mix(1.-smoothstep(.26,.65,t)+smoothstep(5.62,6.08,t),1.,smoothstep(.5,1.,terminal.z));
    float glassTime=smoothstep(2.21,2.82,t)*(1.-smoothstep(4.97,5.73,t))*(1.-terminal.z);
    float report=smoothstep(2.87,3.22,t);
    vec2 screen=vec2(uv.x/film.w,uv.y);
    float inspect=event.w*(1.-smoothstep(.07,.39,abs(event.z-.26)));
    float rows=rowCount();
    terminalLod=clamp(log2(40.*rows*max(fwidth(screen.y),.00001))-.42,0.,2.);
    vec3 text=editorOn>0.?shell(screen,t,inspect)*editorOn:vec3(0.);
    vec2 extent=mix(vec2(.75,.59),vec2(.88,.682),smoothstep(.12,2.85,t));
    vec2 origin=vec2(.803,.587);
    vec2 city=vec2(.496,.478)+extent*(origin-.5);
    float detail=smoothstep(2.22,3.36,t);
    float zoom=1.+1.64*detail;
    vec2 mapUV=(screen-city)/(extent*zoom)+origin;
    if(takeover>0.){
      float cols=terminal.y>.5?max(33.,terminal.x*19.):max(53.,terminal.x*24.);
      vec2 scale=vec2(cols,cols/(2.2*terminal.x));
      if(report>0.)text+=revisionTrace(screen,t)*report*takeover;
      vec2 label=(screen-city-vec2(0.,.066))*scale+vec2(4.5,0.);
      text+=rowText(label,19.,9.)*smoothstep(2.34,2.52,t)*takeover;
      if(all(greaterThan(mapUV,vec2(0.)))&&all(lessThan(mapUV,vec2(1.)))){
        vec2 rough=hash22(floor(mapUV*vec2(380.,204.)))-.5;
        vec2 land=textureLod(atlas,mapUV+rough*vec2(.0025,.006),.58).rg;
        float variation=hash12(floor(mapUV*vec2(260.,135.)));
        vec2 delta=(mapUV-origin)*vec2(1.,.5);
        float front=length(delta)+.045*variation;
        float wave=(t-.85)*.43;
        float lit=1.-smoothstep(front-.018,front+.012,wave);
        float glow=1.-smoothstep(.0,.072,abs(front-wave));
        vec3 coast=land.r*vec3(.125,.20,.25);
        vec3 lamps=land.g*vec3(1.,.82,.66)*1.75;
        vec3 night=coast*(.52+.48*lit)+lamps*lit;
        night+=vec3(.89,.14,.057)*glow*(land.r*.43+land.g*2.1);
        float source=length(delta)*zoom;
        float focus=1.-smoothstep(.06,.335,source);
        float hold=smoothstep(2.22,2.68,t)-smoothstep(2.7,3.18,t);
        float exposure=terminal.y>.5?2.15:1.25;
        night+=detail*focus*(coast*exposure+lamps*.18);
        night*=1.-detail*.85*box(label,vec2(9.,1.));
        text+=night*takeover*mix(1.,focus,detail)*(1.-report*.37);
        float beacon=exp(-158.*source)+.22*exp(-43.*source);
        text+=vec3(1.,.32,.089)*beacon*(1.+residue*1.35+hold*2.6)*smoothstep(.88,1.1,t)*takeover;
      }
    }
    vec2 glass=vec2(.657-.54*uv.x,.08+uv.y*.58)+V.xy*.097;
    vec3 reflected=textureLod(studio,glass,2.2+glassTime*1.7).rgb;
    float angle=1.-clamp(dot(N,V),0.,1.);
    float line=1.-smoothstep(.002,.011,abs(uv.y-(terminal.y>.5?2.77:3.33)/rows));
    if(terminal.y<.5)line*=1.-smoothstep(.37,.44,screen.x);
    float cut=smoothstep(.0,.18,timing.z)*(1.-smoothstep(.19,.41,timing.z));
    float fading=1.-smoothstep(.029,.129,timing.y);
    rgb=vec3(.012,.025,.033)+reflected*(.099+.12*angle+.16*sweep);
    rgb*=1.-.58*film.z;
    rgb+=text*(.96+.08*event.w-.09*angle)*fading;
    float scan=exp(-abs(screen.x-(t-6.75)*.43)*18.)*live.w;
    rgb+=vec3(.97,.13,.052)*line*(1.-takeover)*(cut+inspect*.16+scan)*exp(-abs(uv.x-.43)*2.);
    rgb+=vec3(.106,.134,.15)*glassTime*reflected;
    float edgeLine=1.-smoothstep(.002,.037,min(uv.y,1.-uv.y));
    rgb*=1.-edgeLine*.41;
    rgb+=vec3(.04,.061,.067)*(.12+.88*event.w)*exp(-length((uv-event.yz)*vec2(1.7,1.))*4.);
  }else{
    float edgeLine = 1.0 - smoothstep(0.0, 0.014, min(uv.y, 1.0 - uv.y));
    vec3 R = reflect(-V, N);
    float rim = pow(1.0 - max(0.0, dot(N, V)), 2.6);
    float spec = pow(max(0.0, dot(R, normalize(vec3(-0.3, -0.5, 0.8)))), 22.0);
    rgb = material == 3 ? vec3(0.020, 0.024, 0.028) + 0.046 * pow(1.0 - uv.y, 2.6)
      : material == 4 ? vec3(0.046, 0.056, 0.066) * (0.46 + 0.54 * uv.x)
      : material == 5 ? vec3(0.052, 0.062, 0.072)
      : vec3(0.014, 0.017, 0.020);
    rgb += vec3(0.12, 0.15, 0.18) * edgeLine * (1.0 - uv.y) * 0.72;
    rgb += vec3(0.10, 0.135, 0.16) * (spec * 0.48 + rim * 0.26);
    rgb += sweepCol * sweep * (0.048 * rim + 0.038 * spec);
    rgb *= 0.48 + 0.52 * smoothstep(-2.0, 4.0, world.z);
    if(material == 8){
      rgb = vec3(0.88, 0.24, 0.14);
    }
  }

  if(material!=10 && material!=7 && material!=1)rgb*=1.-film.z*.52;
  rgb += grain;
  outColor = vec4(mix(vec3(0.011, 0.013, 0.017), max(rgb, 0.0), reveal), alpha);
}`;
