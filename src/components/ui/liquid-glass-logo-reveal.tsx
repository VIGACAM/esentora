import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/esentora/logo";

/** Compact adaptation of the supplied MIT glass reveal optics.
 * One WebGL2 pass refracts a local wordmark texture through a rounded slab.
 * No remote media; a static wordmark remains when motion/WebGL is unavailable.
 */
const VERT = `#version 300 es
in vec2 aPos; out vec2 uv;
void main(){uv=aPos*.5+.5;gl_Position=vec4(aPos,0.,1.);}`;
const FRAG = `#version 300 es
precision highp float;
in vec2 uv; out vec4 outColor;
uniform sampler2D logo; uniform float time; uniform vec3 bg; uniform vec3 mint;
float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return min(max(q.x,q.y),0.)+length(max(q,0.))-r;}
void main(){
 vec2 p=uv*2.-1.; float release=smoothstep(.55,1.,time);
 float sd=box(p,vec2(.87,.56),.18); float edge=exp(-abs(sd)*32.);
 vec2 shift=normalize(p+vec2(.0001))*edge*.13*(1.-release);
 vec2 sampleUv=uv-shift;
 vec4 l=texture(logo,vec2(sampleUv.x,1.-sampleUv.y));
 float rim=edge*(1.-release); float sweep=exp(-pow((p.x+p.y*.4)-(-1.5+time*3.),2.)*28.);
 vec3 col=mix(bg,l.rgb,l.a);
 col+=mint*rim*.22; col+=vec3(sweep*.06*(1.-release))*step(sd,0.);
 outColor=vec4(col,1.);
}`;

function rgb(css: string): [number, number, number] {
  const c = document.createElement("canvas"); c.width = c.height = 1;
  const ctx = c.getContext("2d");
  if (!ctx) return [0, 0, 0];
  ctx.fillStyle = css; ctx.fillRect(0, 0, 1, 1);
  const p = ctx.getImageData(0, 0, 1, 1).data;
  return [(p[0] ?? 0) / 255, (p[1] ?? 0) / 255, (p[2] ?? 0) / 255];
}

export function LiquidGlassLogoReveal({ compact = false }: { compact?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const gl = canvas.getContext("webgl2", { alpha: false, antialias: false });
    if (!gl) return;
    let raf = 0; let disposed = false;
    const shaders: WebGLShader[] = [];
    const compile = (type: number, code: string) => {
      const shader = gl.createShader(type);
      if (!shader) throw new Error("Shader unavailable");
      shaders.push(shader); gl.shaderSource(shader, code); gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error("Shader unavailable");
      return shader;
    };
    const program = gl.createProgram(); const buffer = gl.createBuffer(); const texture = gl.createTexture();
    if (!program || !buffer || !texture) return;
    const start = async () => {
      try {
        await document.fonts.ready;
        if (disposed) return;
        const styles = getComputedStyle(canvas);
        const foreground = styles.getPropertyValue("--foreground").trim();
        const aqua = styles.getPropertyValue("--aqua").trim();
        const background = styles.getPropertyValue("--background").trim();
        gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT));
        gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAG));
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
        gl.useProgram(program); gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]), gl.STATIC_DRAW);
        const pos = gl.getAttribLocation(program, "aPos");
        gl.enableVertexAttribArray(pos); gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
        const source = document.createElement("canvas"); source.width = 1024; source.height = 512;
        const ctx = source.getContext("2d");
        if (!ctx) return;
        ctx.font = "500 64px Manrope"; ctx.fillStyle = foreground; ctx.textBaseline = "middle";
        const text = "ESENTOR"; const spacing = 14;
        const widths = [...text].map(t => ctx.measureText(t).width);
        const width = widths.reduce((a,b) => a+b, 0) + spacing*6 + 55;
        let x = (1024-width)/2;
        [...text].forEach((t,i) => { ctx.fillText(t,x,256); x+=(widths[i] ?? 0)+spacing; });
        ctx.strokeStyle = aqua; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x,278);ctx.lineTo(x+20,232);ctx.lineTo(x+40,278);ctx.stroke();
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
        gl.uniform1i(gl.getUniformLocation(program,"logo"),0);
        gl.uniform3fv(gl.getUniformLocation(program,"bg"),rgb(background));
        gl.uniform3fv(gl.getUniformLocation(program,"mint"),rgb(aqua));
        const startTime = performance.now();
        const draw = (now: number) => {
          if (disposed) return;
          const dpr = Math.min(devicePixelRatio,2);
          canvas.width = Math.max(1,Math.round(canvas.clientWidth*dpr));canvas.height = Math.max(1,Math.round(canvas.clientHeight*dpr));
          gl.viewport(0,0,canvas.width,canvas.height);
          const t=Math.min(1,(now-startTime)/400);
          gl.uniform1f(gl.getUniformLocation(program,"time"),t);gl.drawArrays(gl.TRIANGLES,0,6);
          setReady(true);
          if(t<1) raf=requestAnimationFrame(draw);
        };
        raf=requestAnimationFrame(draw);
      } catch { setReady(false); }
    };
    void start();
    return () => { disposed=true; cancelAnimationFrame(raf);gl.deleteTexture(texture);gl.deleteBuffer(buffer);gl.deleteProgram(program);shaders.forEach(s=>gl.deleteShader(s)); };
  }, []);
  return <div className={compact ? "esentora-load esentora-load-compact" : "esentora-load"} role="status" aria-label="Carregando seu espaço ESENTORA">
    <div className={ready ? "esentora-load-fallback is-ready" : "esentora-load-fallback"}><Logo /></div>
    <canvas ref={ref} className={ready ? "is-ready" : ""} aria-hidden="true" />
    {!compact && <p>Reunindo sua história…</p>}
  </div>;
}