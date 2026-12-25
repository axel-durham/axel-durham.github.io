// The paint. Every pixel of the map comes from here: circles, strips, cotton, red hills, town and river.
// It follows how O'Keeffe handled land: shade is a richer version of a color, never a browner one, and an edge that is
// crisp on one side melts away on the other. Lengths are in tiles.
export const FRAGMENT = `#version 300 es
precision highp float; precision highp int;
in vec2 uv; out vec4 o;
uniform vec2 size, origin, span; uniform float px, dusk, river, fine;
uniform highp sampler2D idx, dat;
uniform vec3 R[27]; // nine colors, each as three: rich, body, pale
uniform vec3 gap, water, wlight, bank, road, bale, roofA, roofB, roofC;
const float TAU=6.2831853;
// smoothstep() is undefined when its edges run backwards, which is handy here, so this one allows it.
float ease(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
// Shade is the same color made richer; light is the same color made paler. Nothing goes toward brown or black.
vec3 ramp(int k,float v){v=clamp(v,0.,1.);vec3 a=R[k*3],b=R[k*3+1],c=R[k*3+2];return v<.5?mix(a,b,ease(0.,1.,v*2.)):mix(b,c,ease(0.,1.,v*2.-1.));}
vec4 D(int k,int j){return texelFetch(dat,ivec2(j,k),0);}
float cloud(vec2 p){return n(p*.8+3.)*.65+n(p*1.9+8.)*.35-.5;}
vec3 plot(vec2 p,int k){float g=D(k,3).w;return ramp(int(g),fract(g)+cloud(p)*.22);}
vec3 field(vec2 q,float r0,int k,float turn,vec3 bg,vec2 p){
  vec4 W=D(k,1),K=D(k,2);float ar=fract(W.w+turn*.618),r=length(q),R1=r/r0,sd=D(k,3).x;
  if(R1>1.){float side=dot(q/r,vec2(.75,.66));return bg*(1.-.13*ease(-.2,1.,side)*exp(-(r-r0)*24.));} // a soft pool on the far side only
  float t=fract(atan(q.y,q.x)/TAU+1.-ar);
  int w=t<W.x?0:t<W.y?1:t<W.z?2:3;float a0=w==0?0.:w==1?W.x:w==2?W.y:W.z,a1=min(w==0?W.x:w==1?W.y:w==2?W.z:1.,1.);
  float back=(a1-t)*TAU,front=(t-a0)*TAU;                                             // angle to the crease behind and the edge in front
  float db=r*(back<1.5708?sin(back):1.),df=r*(front<1.5708?sin(front):1.);
  float v=.66+cloud(p*1.3+sd)*.28;float solo=step(1.5,W.x);v-=mix(.54,.46,solo)*exp(-db/(r0*mix(.30,.55,solo)));v+=.26*exp(-df/(r0*.55));     // tucks under at one edge, catches light at the other
  v+=.07*dot(q/r0,vec2(-.7,-.7));
  int c=int(K[(w+int(turn)%2)%4]+.5),g=int(D(k,3).y+.5);vec3 col=ramp(c,v);
  float an=sd*2.4,far=dot(q/r0,vec2(cos(an),sin(an)));col=mix(col,ramp(g,v+.06),D(k,3).z*.45*ease(-.1,1.1,far));
  float th=ar*TAU;vec2 d=vec2(cos(th),sin(th));float al=dot(q,d),ac=abs(dot(q,vec2(-d.y,d.x))),lw=.0032;      // the watering arm, a straight radius
  col=mix(col,bale,ease(lw+px*.6,lw-px*.6,ac)*step(0.,al));return mix(col,bale,ease(.0085+px*.6,.0085-px*.6,r));
}
vec3 land(vec2 p){
  p=clamp(p,vec2(.001),size-.001);int k=int(texelFetch(idx,ivec2(p),0).r+.5);vec4 A=D(k,0);vec2 s=(p-A.xy)/A.z,q=s-.5;int kind=int(A.w+.5);float sd=D(k,3).x;
  vec3 g=plot(p,k),c=g;vec4 K=D(k,2);
  if(kind==0)c=field(q,.462,k,0.,g,p);
  else if(kind==1){vec2 e=step(0.,q);c=field(q-(e-.5)*.5,.222,k,e.x+e.y*2.,g,p);}
  else if(kind==2){
    bool f=fract(sd*7.31)>.5;vec2 z=f?s.yx:s;vec4 W=D(k,1);float wv=.030*sin(z.y*4.2+sd*5.)+.016*sin(z.y*9.+sd*2.);
    vec3 b=vec3(W.x+wv,W.y+wv*.6-.012*sin(z.y*6.+sd),W.z-wv*.7);int w=z.x<b.x?0:z.x<b.y?1:z.x<b.z?2:3;float a0=w==0?-.2:w==1?b.x:w==2?b.y:b.z,a1=w==0?b.x:w==1?b.y:w==2?b.z:1.2;
    float v=.68+cloud(p*1.3+sd)*.25-.60*exp(-(a1-z.x)/.095)+.22*exp(-(z.x-a0)/.12);c=ramp(int(K[w]+.5),v);}
  else if(kind==3){
    float x=s.x+.018*sin(s.y*3.6+sd)+.008*sin(s.y*8.),xx=x*5.+.32*sin(x*9.+sd),f=fract(xx);float v=.62-.34*exp(-(1.-f)/.34)+.16*exp(-f/.34)+cloud(p*1.4)*.25-(s.y-.5)*.12;c=ramp(0,v);
    for(int b=0;b<9;b++){vec2 ij=vec2(b%3,b/3);float z=h(ij*3.7+sd);if(b==int(sd)%9||b==(int(sd)*5+4)%9||b==(int(sd)*7+2)%9)continue;
      vec2 m=q-(ij-1.)*.30-(vec2(z,h(ij+sd*2.))-.5)*.09;float a=(z-.5)*.5;m=mat2(cos(a),-sin(a),sin(a),cos(a))*m;
      vec2 m2=m-vec2(.020,.018);float sh=length(max(abs(m2)-vec2(.034,.014),0.));c=mix(c,R[0],.75*ease(.034,.0,sh));
      float dd=length(max(abs(m)-vec2(.032,.013),0.))-.011;c=mix(c,mix(bale,mix(bale,R[4],.55),ease(-.012,.026,m.y)),ease(px,-px,dd));}}
  else if(kind==4){
    float z=q.y*1.15+q.x*.5+.27*sin(q.x*4.6+sd)+.14*sin(q.y*6.-q.x*3.5+sd*2.);z*=1.9;float f=fract(z);int i=int(mod(floor(z)+12.,3.));
    float v=.62+.34*exp(-f/.22)-.60*exp(-(1.-f)/.34)+cloud(p*1.4+sd)*.25;c=ramp(int(K[i]+.5),v);
    // the road keeps to one side, with a short spur to each turbine
    float X=.285+.24*sin(s.y*5.2-1.)-s.x,sl=.24*5.2*cos(s.y*5.2-1.),rd=abs(X)/sqrt(1.+sl*sl),ry=ease(.0052+px,.0052-px*.3,rd);
    for(int t=0;t<3;t++){float ty=.2+.3*float(t),tx=.37+.24*sin(ty*5.2-1.);ry=max(ry,ease(.0036+px,.0036-px*.3,abs(s.y-ty))*step(tx-.085,s.x)*step(s.x,tx));ry=max(ry,ease(.019+px,.019-px,length(s-vec2(tx,ty))));}
    c=mix(c,road,ry*.50);}
  else {
    vec2 t=mat2(.995,-.0998,.0998,.995)*q*3.4+20.35;vec2 b=floor(t),f=fract(t);c=ramp(3,.72+cloud(p*1.5)*.4-.25*exp(-min(1.-f.x,1.-f.y)/.12));
    bool fl=b.x>=20.&&b.x<=21.&&b.y==21.;vec2 hx=(f-.12)/.76*vec2(3.,2.),hi=floor(hx),hf=fract(hx);
    if(fl){vec2 z=vec2((t.x-20.)/2.,f.y),e=abs(z-.5);c=ramp(3,.72+cloud(p*1.5)*.4);if(e.x<.40&&e.y<.30)c=mix(bank,ramp(3,.5),.55*ease(.15,.95,1.-z.x));}
    else if(hx.x>0.&&hx.x<3.&&hx.y>0.&&hx.y<2.&&h(b*5.1+hi*1.7)>.26){float z=h(b*3.3+hi*2.9);vec2 hs=vec2(.24,.24)+.12*vec2(h(hi+b*2.),h(hi*3.+b));vec2 e=abs(hf-.5)-hs,e2=abs(hf-.5-vec2(.09,.09))-hs;
      c=mix(c,R[9],.7*ease(.10,.0,max(e2.x,e2.y)));if(max(e.x,e.y)<0.){vec3 rf=z<.70?roofA:z<.86?roofB:roofC;c=mix(rf,mix(rf,R[9],.28),ease(.2,.9,hf.y));if(dusk>.5&&h(hi+b*9.)>.72)c=R[8];}}
    vec2 e=min(f,1.-f);if(fl)e.x=1.;c=mix(c,road,ease(.040+px*4.,.040,min(e.x,e.y)));}
  vec2 ge=min(s,1.-s)*A.z;c=mix(c,gap,ease(.0125+px*.5,.0125-px*.5,min(ge.x,ge.y)));  // a clean gap between plots
  return c;
}
float Y(float x){float t=x/size.x-.02,b=size.x/9.;return 1.68-t*1.52+sin(t*21.*b)*.17+sin(t*47.*b+1.)*.09;}
vec3 paint(vec2 p){
  vec3 c=land(p);
  if(river>.5){
    float y=Y(p.x),s=(Y(p.x+.01)-Y(p.x-.01))/.02,d=(p.y-y)/sqrt(1.+s*s);
    float w=.030+.075*ease(.12,.92,n(vec2(p.x*.95,5.)))+.007*sin(p.x*13.)+.004*sin(p.x*29.+1.);          // swells and tapers, drawn by hand
    float w2=w+.004*sin(p.x*17.+2.),ad=d<0.?-d-w:d-w2;
    float tx=5.55-.95*ease(1.25,.0,p.y)+.16*sin(p.y*5.2+.5),ts=.83*cos(p.y*5.2+.5),td=abs(p.x-tx)/sqrt(1.+ts*ts),tw=mix(.010,.026,ease(.0,1.1,p.y)),in2=step(p.y,Y(p.x)); // a thin branch
    float veil=n(vec2(p.x*1.1,sign(d)*7.+2.));if(ad>0.)c=mix(c,bank,mix(.35,.85,veil)*exp(-ad/mix(.016,.050,veil)));
    c=mix(c,bank,.4*in2*exp(-max(td-tw,0.)/.018));c=mix(c,mix(water,wlight,.55),in2*ease(px,-px,td-tw));
    float u=(d+w)/(w+w2);vec3 wc=mix(mix(wlight,water,ease(.0,.42,u)),water,.25);wc=mix(wc,wlight,.5*ease(.45,.95,n(vec2(p.x*1.3,30.)))*ease(1.,.3,u));
    c=mix(c,wc,ease(px,-px,ad));}
  return c;
}
void main(){
  vec2 p=origin+uv*span;float e=px*.25;
  vec3 c=paint(p+vec2(-e,-e*.4))+paint(p+vec2(e,e*.4));
  if(fine>.5)c=(c+paint(p+vec2(e*.4,-e))+paint(p+vec2(-e*.4,e)))*.25;else c*=.5;
  c*=1.+.012*(n(p*vec2(120.,130.))-.5);o=vec4(clamp(c,0.,1.),1.);
}`;

export const VERTEX = `#version 300 es
in vec2 p; out vec2 uv; void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0,1);}`;
