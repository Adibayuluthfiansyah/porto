const rows = Array.from({length:19},(_,i)=>{
  const row = Array.from({length:53},(_,j)=>{
    const x=(j-26)/11.6, y=(i-9)/6;
    const a=.943*x-.333*y, b=.333*x+.943*y;
    const d=Math.hypot(a,b/.245);
    const r=Math.hypot(a,b);
    const z=Math.sqrt(Math.max(0,1-r*r));
    if ((r>1 || -b/.245>z) && d>1.22 && d<2.29) {
      if(d<1.37) return ".";
      if(d>1.92 && d<2.04) return " ";
      return Math.abs(b)<.12?"o":b<0?"=":"-";
    }
    if (r>1) return " ";
    const intensity=Math.max(0,-a*.55-b*.67+z*.37);
    return r>.91?"*":" .:;i1tX%#@"[Math.min(10,Math.floor(10*intensity+Math.cos(26*b)*.75+1))];
  });
  return row.join("");
}).filter(row => row.trim());
export default function Fastfetch({isId}:{isId:boolean}){
  return <div className="fetch">
    <pre aria-hidden="true">{rows.join("\n")}</pre>
    <div>
      <strong>morn1ngst4r<span>@</span>pontianak</strong>
      <dl>
        <dt>OS</dt><dd>Omarchy · Linux</dd>
        <dt>WM</dt><dd>Hyprland</dd>
        <dt>Shell</dt><dd>Fish / tmux</dd>
        <dt>Editor</dt><dd>Neovim · Event Horizon</dd>
      </dl>
      <p>{isId?"Simulasi lokal":"Local simulation"}</p>
    </div>
  </div>
}
