const mapping = `
 uniform sampler2D pic,old,latest,glyph;
 uniform float phase,tick,trace;
 uniform vec2 screenSize;
 float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
 `;
export const metalVertex = `
  varying vec3 w,n,q;
  void main(){
    vec4 pos=modelMatrix*vec4(position,1.);
    w=pos.xyz;q=position;
    n=normalize(mat3(modelMatrix)*normal);
    gl_Position=projectionMatrix*viewMatrix*pos;
  }`;
export const metalFragment = `
  varying vec3 w,n,q;
  uniform vec3 tone,light;
  uniform sampler2D nmap;
  uniform float shine,grain;
  float band(float x,float width){return 1.-smoothstep(0.,width,abs(x));}
  void main(){
    vec2 st=q.xy+q.z*vec2(.7,.37);
    float hair=texture2D(nmap,st*vec2(.08,1.9)).r-.5;
    float dust=texture2D(nmap,st*.55).r-.5;
    float scratch=texture2D(nmap,st*vec2(.015,.93)).r;
    vec3 N=normalize(n+grain*vec3(dust*.028,hair*.085,0.));
    vec3 V=normalize(cameraPosition-w);
    vec3 R=reflect(-V,N);
    float edge=pow(1.-max(0.,dot(N,V)),3.);
    vec3 L=normalize(light-w);
    float lightFall=1./(1.+.04*dot(w-light,w-light));
    float diffuse=max(0.,dot(N,L))*lightFall;
    float h=R.y+.18*R.x;
    float lamps=band(h-.48,.19)+.5*band(h-.64,.032)+.38*band(R.x+.68,.21);
    lamps+=.74*band(h+.7,.045)+.35*band(h-.18,.03)*smoothstep(.1,.6,R.x);
    float red=band(R.x-.54+R.y*.26,.13)+.25*band(h+.4,.18);
    float depth=.34+.66*smoothstep(-.42,.56,w.z);
    float wear=grain*(hair*.18+dust*.15-.18*smoothstep(.82,.98,scratch));
    vec3 color=tone*(.28+diffuse*.78+wear);
    color+=shine*(.22+abs(R.y)*.48+edge*.68)*vec3(.96,.97,.92)*(lamps+.10+wear);
    color+=pow(max(dot(R,L),0.),18.)*shine*.87*lightFall;
    color+=vec3(1.,.115,.06)*shine*red*.63;
    color+=vec3(.98,.94,.85)*edge*.19;
    color+=grain*(dust*.078+hair*.048);
    gl_FragColor=vec4(color*depth,1.);
  }`;
export const phosphorVertex = `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
export const phosphorFragment = mapping + `
 uniform float intro;
 varying vec2 v;
 void main(){
  vec2 a=v-.5;
  vec2 uv=.5+a*(1.+.083*dot(a,a));
  float bevel=length(max(abs(a)-vec2(.448,.414),0.)*vec2(1.61,1.));
  if(bevel>.081) discard;
  float scan=.5+.5*cos(gl_FragCoord.y*3.14159);
  float grain=hash(gl_FragCoord.xy);
  vec3 col=vec3(.013,.017,.015);
  float feather=smoothstep(.25,.39,phase);
  vec3 past=texture2D(old,uv).rgb;
  vec3 current=texture2D(latest,uv).rgb;
  float change=1.-smoothstep(trace*1.18-.18,trace*1.18,uv.x);
  vec3 term=mix(current,past,change);
  col+=pow(term,vec3(.56))*smoothstep(.46,.65,phase);
  float band=exp(-pow(abs((v.y-.45-.18*v.x)*58.),2.));
  float handoff=intro>.5?smoothstep(.45,.498,phase):smoothstep(.49,.62,phase);
  col+=vec3(1.,.12,.04)*band*feather*smoothstep(.37,.46,phase)*(1.-handoff)*.57;
  if(intro>.5 && phase>.45 && phase<.93){
    float sweep=smoothstep(.498,.648,phase);
    float row=mix(v.y-.45-.18*v.x,uv.y-.3964,sweep);
    float beam=exp(-abs(row)*mix(84.,226.,sweep));
    float start=mix(.04,.17,sweep);
    float end=mix(1.,.19,smoothstep(.65,.87,phase));
    float light=smoothstep(start-.013,start,uv.x)*(1.-smoothstep(end,end+.015,uv.x));
    col+=vec3(1.,.176,.08)*beam*light*smoothstep(.45,.498,phase)*(1.-smoothstep(.81,.93,phase));
  }
  float glaze=pow(max(0.,v.y-.16*v.x),8.);
  col+=vec3(.57,.68,.72)*glaze*.18;
  col=col*(1.-.094*scan)+(.084*grain-.042)*(.32+min(1.,col.r*4.));
  col*=1.-smoothstep(.05,.084,bevel);
  gl_FragColor=vec4(max(col,0.),1.);
 }`;
export const glyphVertex = mapping + `
 attribute vec2 cell;
 uniform vec4 bounds;

 varying vec2 glyphUV,photoUV;varying float power,heat,split;
 void main(){
  float v=texture2D(pic,cell).r;
  float r=hash(cell*37.);
  float wave=length((cell-vec2(.58,.66))*vec2(.75,1.));
  float appear=smoothstep(.064,.147,phase-wave*.095);
  float relief=v*exp(-4.*wave*wave);
  float scatter=smoothstep(.385,.64,phase+r*.047);
  heat=clamp(relief*1.6,0.,1.)*(1.-smoothstep(.25,.43,phase));
  power=appear*(1.-smoothstep(.52,.68,phase+r*.11))*pow(v,.78)*1.85;
  vec3 point=vec3((cell-.5)*vec2(3.19,4.27),.052);
  point.z+=.33*appear*relief+sin(3.14159*scatter)*(r*1.42+.31);
  point.x+=scatter*(1.6+r*2.);
  point.y=mix(point.y,sin(point.x*4.+r*.25)*.06-.22,scatter);
  float orbit=sin(3.14159*scatter);
  point.z+=orbit*.42*cos(cell.y*8.);
  point.y+=orbit*.44*sin(cell.x*12.+scatter*3.);
  point.x+=.12*relief*sin(3.14159*smoothstep(.19,.42,phase));
  point.xy+=position.xy*vec2(.027,.029);
  glyphUV=vec2((floor(min(.999,v)*15.)+uv.x)/16.,uv.y);
  photoUV=cell+position.xy/vec2(114.,151.);
  split=smoothstep(.149,.215,phase-.09*wave+.013*r);
  vec2 local=photoUV-.5;

  vec2 aligned=bounds.xy+(local*vec2(.7474,1.))*bounds.zw;
  vec4 dest=projectionMatrix*modelViewMatrix*vec4(point,1.);
  gl_Position=mix(vec4(aligned,0.,1.),dest,smoothstep(.206,.425,phase));
  float ndcY=gl_Position.y/max(gl_Position.w,.001);
  power*=smoothstep(.90,.74,ndcY);
 }`;
export const glyphFragment = `uniform sampler2D glyph,pic;
 uniform float phase;
 varying vec2 glyphUV,photoUV;varying float power,heat,split;
 void main(){
  vec3 ink=mix(vec3(1.,.167,.075),vec3(1.,.92,.78),heat);
  float amount=texture2D(glyph,glyphUV).a*power;
  if(split<1.){
    vec3 silver=texture2D(pic,photoUV).r*vec3(.78,.89,.95);
    silver*=smoothstep(.07,.36,photoUV.y)*smoothstep(.103,.143,phase);
    gl_FragColor=vec4(mix(silver,ink*amount,split),1.);
  }else gl_FragColor=vec4(ink,amount);
 }`;
export const irisVertex = `varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
export const irisFragment = `
  varying vec2 v;uniform float hole,rotation;
  void main(){
   float r=length(v);
   if(r>1.)discard;
   float a=atan(v.y,v.x)+rotation;
   float sector=6.2831853/9.;
   float local=mod(a-.55*r,sector)-sector*.5;
   float d=r*cos(local);
   float seam=smoothstep(.0,.017,local+sector*.5);
   float engrave=.5+.5*cos(d*152.);
   float lobe=.5+.5*cos((a-local)*2.-1.8);
   vec3 color=vec3(.082,.094,.088)*(.5+lobe*1.36+engrave*.09+local*.32);
   color*=seam*(.61+.72*smoothstep(hole,1.,r));
   color+=vec3(.34,.37,.34)*exp(-abs(local+sector*.5)*113.);
   if(d<hole)color=vec3(.006,.012,.015)+vec3(.3,.025,.013)*pow(d/max(.001,hole),10.);
   float arc=abs(length(v+vec2(.27,-.48))-.58);
   float spec=(.5+.5*dot(normalize(v+vec2(.01)),vec2(-.65,.71)));
   color+=vec3(.28,.35,.32)*exp(-arc*13.)*pow(spec,3.);
   color+=vec3(.87,.124,.055)*pow(max(0.,v.x*.7-v.y*.73),7.)*.85;
   color+=vec3(.72,.81,.74)*pow(r,10.)*pow(spec,8.);
   float ref=length((v+vec2(.38,-.41))*vec2(3.,6.));
   color+=vec3(.61,.68,.64)*smoothstep(.22,0.01,ref);
   gl_FragColor=vec4(color,1.);
  }`;
