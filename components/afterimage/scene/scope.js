import * as T from "three";

export function scope(parent, {group,box,metal,rubber,steel,label,surface,cable,red}) {
  const unit=group(parent,13.96,2.37,.2);
  unit.rotation.z=.035;
  box(unit,metal(0x171514,.6,.52),0,0,.1,3.76,1.74,.62,.14);
  box(unit,steel,0,0,.4,3.47,1.5,.13,.12);
  box(unit,rubber,0,0,.46,3.38,1.42,.08,.08);
  label(unit,"RIFFKERNEL    /    DSP",0,.57,.53,2.21,.159);
  cable(unit,red,[[-1.65,0,0],[-2.22,-.3,-.26],[-2.36,-1.72,-.04],[-1.57,-2.31,.13]],.035);
  const uniforms={amount:{value:0},time:{value:0},drive:{value:0}};
  surface(unit,new T.ShaderMaterial({
    uniforms,
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v; uniform float amount,time,drive;
      void main(){
        float wave=sin(v.x*42.-time*19.)+.32*sin(v.x*84.-time*38.);
        float level=mix(wave*.29,clamp(wave*1.4,-.38,.38),drive);
        float d=abs(v.y-.5-level*amount);
        vec2 tick=abs(fract(v*vec2(18.,6.))-.5);
        float grid=step(.47,max(tick.x,tick.y));
        vec3 color=vec3(.05,.032,.026)+grid*.071;
        color+=vec3(1.,.28,.12)*(.18+.82*amount)*(.9*exp(-d*60.)+.22*exp(-d*13.));
        gl_FragColor=vec4(color,1.);
      }`
  }),0,-.12,.523,3.22,.94);
  return (phase,notes,time,drive)=>{
    unit.visible=phase>1.48 && phase<2.54;
    if(!unit.visible)return;
    const delta=time-Math.max(...notes);
    uniforms.amount.value=delta<0?0:Math.exp(-delta*3);
    uniforms.time.value=time;
    uniforms.drive.value=Number(drive);
  };
}
