// Dibujo de Gia (agujero negro con ojos de luz), calculado en la tarjeta gráfica.
export const VERTICES = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';

export const FRAGMENTOS = `
precision highp float;
uniform vec2 uLienzo;            // tamaño en píxeles
uniform float uUnidad;           // píxeles por unidad de dibujo
uniform float uFlujo, uTiempo;   // giro del disco y reloj
uniform vec3 uClaro, uMedio, uFondo;
uniform vec3 uOjo;               // ancho, alto, grosor
uniform vec3 uGesto;             // curva, inclinación, brillo
uniform vec3 uParpado;           // alto, bajo, pendiente
uniform vec2 uEscalaOjos, uMirada, uOnda;
uniform vec4 uCuerpo;            // x, y, giro, ancho
uniform float uEnergia, uZoom;

float azar(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float ruido(vec3 p){
  vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(azar(i),azar(i+vec3(1,0,0)),f.x),mix(azar(i+vec3(0,1,0)),azar(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(azar(i+vec3(0,0,1)),azar(i+vec3(1,0,1)),f.x),mix(azar(i+vec3(0,1,1)),azar(i+vec3(1,1,1)),f.x),f.y),f.z);
}
float nube(vec3 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*ruido(p);p=p*2.03+vec3(7.1,3.7,5.3);a*=.5;}return s/.9375;}
mat2 giro(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float estrellas(vec2 p,float k,float d){
  vec2 g=p*k,i=floor(g),f=fract(g)-.5;float h=azar(vec3(i,d));if(h<.9)return 0.;
  vec2 o=vec2(azar(vec3(i,d+1.)),azar(vec3(i,d+2.)))*.6-.3;float l=length(f-o)/k;
  return (h-.9)*10.*exp(-l*l*90000.)*(.7+.3*sin(uTiempo*1.3+h*400.));
}

void main(){
  vec2 p=(gl_FragCoord.xy-uLienzo*.5)/uUnidad;

  // Cielo
  vec3 col=mix(vec3(.012,.014,.04),uFondo*.09,exp(-dot(p,p)*.9));
  col+=uFondo*.07*smoothstep(.4,.9,nube(vec3(p*1.3,2.)));
  float r0=length(p),onda=uOnda.y*exp(-pow((r0-uOnda.x)*9.,2.));
  p+=normalize(p+1e-4)*onda*.07;
  col+=(estrellas(p,9.,1.)+estrellas(p,17.,5.)*.7+estrellas(p,31.,9.)*.45)*vec3(.85,.92,1.);

  // Postura del cuerpo
  p-=uCuerpo.xy;p*=giro(uCuerpo.z);p/=vec2(1.+uCuerpo.w,1./(1.+uCuerpo.w))*uZoom;
  float r=length(p);const float R0=.44;
  float fuera=smoothstep(R0-.004,R0+.004,r),energia=clamp(uEnergia,0.,1.);

  // Esfera negra
  vec3 tinta=vec3(.004,.005,.014)+uMedio*.05*pow(min(r/R0,1.),5.);
  col=mix(col,tinta,1.-fuera);

  // Halo y disco de luz
  vec2 q=p*giro(.14);
  float arco=length(q*vec2(1.,.97)-vec2(0.,.02)),halo=exp(-pow((arco-.515)*(17.-5.*energia),2.))*fuera;
  float an=atan(q.y,q.x),hn=nube(vec3(cos(an)*2.,sin(an)*2.,arco*22.-uFlujo*.5));
  vec2 e=vec2(q.x,q.y/.2);float a=length(e);vec2 sp=e*giro(-uFlujo*(.55/(a+.15)));
  float dn=.55*nube(vec3(sp*1.6,a*17.))+.45*ruido(vec3(sp*3.5,a*38.+uFlujo*.2));
  float disco=smoothstep(.47,.56,a)*exp(-max(a-.56,0.)*(6.2-2.*energia))*smoothstep(.98,.8,a)*(.12+2.6*smoothstep(.36,.72,dn));
  float visible=mix(fuera,1.,smoothstep(.01,-.02,q.y)),lado=1.+.65*smoothstep(.7,-.7,q.x);
  vec3 cHalo=mix(uMedio,uClaro,smoothstep(.35,.65,hn)*halo);
  vec3 cDisco=mix(uFondo,mix(uMedio,uClaro,clamp(1.5-1.6*a+dn*.6,0.,1.)),smoothstep(1.,.6,a));
  float borde=exp(-abs(r-R0)*85.);
  col=mix(col,col*.25,clamp(disco*visible,0.,1.));
  col+=halo*cHalo*(.5+1.7*hn)*lado*1.15*(.55+.45*smoothstep(-.3,.3,q.y));
  col+=disco*visible*cDisco*lado*1.75;
  col+=borde*mix(uClaro,vec3(1.),.45)*.8*lado+uMedio*.35*exp(-max(r-R0,0.)*6.)*fuera;
  col+=onda*mix(uClaro,uMedio,.4)*.55*smoothstep(.3,.7,r0);

  // Ojos
  vec2 o=p-vec2(uMirada.x,max(uMirada.y,-.1))*.1-vec2(0.,.06);
  float esc=o.x<0.?uEscalaOjos.x:uEscalaOjos.y;
  vec2 j=vec2(abs(o.x)-.14*(1.-.12*abs(uMirada.x)),o.y)/esc;
  j*=giro(uGesto.y);float jx=min(abs(j.x),.08);j.y+=uGesto.x*jx*jx;
  float d=length(max(abs(j)-uOjo.xy,0.))-uOjo.z;
  d=max(d,j.y-uParpado.x-uParpado.z*j.x);d=max(d,uParpado.y-9.*jx*jx-j.y);d*=esc;
  float d2=max(length(vec2(abs(o.x)+.14,o.y))-.05,0.);
  col+=mix(uClaro,vec3(1.),.35)*(.42*(exp(-max(d,0.)*24.)+exp(-d2*24.))+.12*(exp(-max(d,0.)*7.)+exp(-d2*7.)))*uGesto.z;

  col=1.-exp(-col*1.25);
  col=mix(col,vec3(1.,.995,.98),smoothstep(.004,-.004,d));
  col+=(azar(vec3(gl_FragCoord.xy,7.))-.5)/160.;
  gl_FragColor=vec4(col,1.);
}`;
