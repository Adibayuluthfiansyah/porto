export const orbitFragment = `
  #ifdef TRANSMISSION
  in vec2 screen;
  out vec4 color;
  uniform vec3 signalState;
  #else
  varying vec2 screen;
  #endif
  uniform vec2 viewport;
  uniform float arrival;
  uniform float narrow;

  float hash(vec2 p) {
    return fract(52.982 * fract(dot(p, vec2(.06711, .005837))));
  }
  float noise(float x) {
    float a = floor(x);
    return mix(hash(vec2(a, 1.)), hash(vec2(a + 1., 1.)), smoothstep(0., 1., fract(x)));
  }
  float windowed(float x, float lo, float hi, float aa) {
    return smoothstep(lo-aa, lo+aa, x) * (1.-smoothstep(hi-aa, hi+aa, x));
  }

  void main() {
    float p = smoothstep(0., 1., arrival);
    float ratio = viewport.x / viewport.y;
    vec2 center = mix(vec2(.797, .552), vec2(.55, .713), narrow);
    center = mix(mix(vec2(.755,.481),vec2(.568,.72),narrow), center, p);
    float sweep = narrow * sin(3.14159 * p);
    center.y -= .52 * sweep;
    float radius = mix(min(.354,.178 * ratio), min(.191,.338 * ratio), narrow);
    #ifdef TRANSMISSION
    center = mix(vec2(.795,.51),vec2(.53,.51),narrow) + signalState.xy*.016;
    radius = mix(radius*1.13,min(.355,.268*ratio),narrow);
    #else
    radius *= mix(.735,1.,p) + .27*sin(p*3.14159);
    #endif
    vec2 v = (screen-center) * vec2(ratio,1.) / radius;
    float a = mix(-.34,.398,p);
    #ifdef TRANSMISSION
    a = -.31 + signalState.x*.06;
    #endif
    vec2 q = mat2(cos(a), -sin(a), sin(a), cos(a)) * v;
    float r = length(q);
    float pixel = 1./(viewport.y*radius);
    float tilt = .206 + .103*(1.-p);
    #ifdef TRANSMISSION
    tilt = .3 + signalState.y*.045;
    #endif
    float pitch = sqrt(1.-tilt*tilt);
    vec3 axis = vec3(0.,pitch,tilt);
    vec3 light = normalize(vec3(-.48, .77, -.54));
    vec3 base = vec3(.020,.023,.020);
    float side = dot(normalize(q + .0001),normalize(light.xy));
    vec3 copper = vec3(1.,.185,.066);
    vec3 ivory = vec3(1.,.868,.68);
    float halo = exp(-2.7*abs(r-1.))*pow(max(0.,.5+.5*side),3.);
    vec3 col = base + copper*(.35*halo + .085*exp(-.91*r));
    col += vec3(.036,.049,.054) * exp(-4.*abs(r-1.)) * (1.-side);
    float z = sqrt(max(0.,1.-r*r));
    vec3 n = vec3(q,z);
    float lat = dot(n,axis);
    float diffuse = max(dot(light,n),0.);
    float belt = lat * 28. + .038*sin(7.*q.x + 13.*lat);
    float bands = .80 + .14*noise(belt) + .09*noise(belt*4.) + .065*noise(belt*19.);
    float shadowDepth = -lat/dot(light,axis);
    float hit = length(n+light*shadowDepth);
    float shadow = windowed(hit,1.37,2.08,.05)*step(0.,shadowDepth);
    float rim = pow(max(0.,1.-z),4.);
    vec3 day = mix(copper,ivory,smoothstep(.01,.84,diffuse)) * bands * (1.-.72*shadow);
    vec3 night = vec3(.007,.007,.009) + vec3(.023,.025,.025)*bands*pow(max(0.,1.-z),1.6);
    vec3 planet = night + day*pow(diffuse,.57);
    planet += copper*max(side+.1,0.)*exp(-12.*abs(dot(light,n)))*.19;
    planet += (vec3(.073,.095,.11)+ivory*pow(max(side,0.),3.)*.89)*rim;
    col = mix(col,planet,1.-smoothstep(1.-pixel,1.+pixel,r));

    vec3 hitRing = vec3(q,-q.y*pitch/tilt);
    float d = length(hitRing);
    float aa = max(fwidth(d)*.62,.001);
    float front = smoothstep(-.02,.02,hitRing.z-z);
    float show = max(front, smoothstep(1.-pixel,1.+pixel,r));
    float rings = windowed(d,1.47,1.87,aa)+.72*windowed(d,1.905,2.12,aa);
    rings += .35*windowed(d,1.24,1.45,aa)+.77*windowed(d,2.158,2.186,aa);
    float threads = .34 + .25*noise(d*57.) + .20*noise(d*193.) + .15*noise(d*801.);
    float lit = smoothstep(.94,1.08,length(hitRing-light*min(0.,dot(hitRing,light))));
    float glint = exp(-1.2*abs(q.x+1.26)) * (.38+.62*front);
    vec3 reflectance = mix(copper,ivory,.17+.60*glint);
    vec3 ringColor = reflectance * threads * (.16+.84*lit) * (.51+glint+.29*front);
    ringColor += vec3(1.,.55,.28)*(.48*windowed(d,1.84,1.857,aa)+.41*windowed(d,1.49,1.498,aa))*lit;
    col = mix(col,ringColor,clamp(rings*show,0.,1.));
    col += copper*.044*exp(-6.*abs(d-1.84))*show;
    col += (hash(gl_FragCoord.xy)-.5)*(.022+.047*col.r);
    vec2 moon = (q-vec2(.53,.088))/.085;
    float distanceToMoon = length(moon);
    vec3 moonNormal = vec3(moon,sqrt(max(0.,1.-distanceToMoon*distanceToMoon)));
    float sun = max(0., dot(moonNormal,light));
    vec3 satellite = vec3(.034,.025,.023) + ivory*sqrt(sun);
    col = mix(col,satellite,p*(1.-smoothstep(.94,1.06,distanceToMoon)));
    float shade = mix(smoothstep(.28,.56,screen.x),smoothstep(.41,.59,screen.y + .62*sweep),narrow);
    #ifndef TRANSMISSION
    col = mix(base,col,(.08+.92*shade)*(.77+.23*p));
    #endif
    #ifdef TRANSMISSION
    col = mix(base,col,mix(smoothstep(.41,.6,screen.x),1.,narrow));
    float pulse = signalState.z;
    float wave = abs(d - (1.01 + 1.35 * pulse));
    float flash = (1.-smoothstep(.0,.038 + .07*pulse,wave))*sin(pulse*3.14159);
    col += show*flash*mix(copper,ivory,.42)*(.05 + .86*rings);
    color = vec4(mix(base,col,mix(1.,smoothstep(0.,.1,min(screen.y,1.-screen.y)),narrow)),1.);
    #else
    gl_FragColor = vec4(col, smoothstep(-.51,-.035,arrival));
    #endif
  }
`;

