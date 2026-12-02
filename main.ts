import fs from'node:fs';
let _=process.env,I=_.MAKEFUN_INPUT_DIR||'/input',O=_.MAKEFUN_OUTPUT_DIR||'/output';
let V={e:'#VALUE!'},J={e:'#DIV/0!'},P={e:'#REF!'},Z={e:'#NAME?'},H={e:'#N/A'},U={e:'#NUM!'},Y={e:'#CIRC!'};
let X=v=>v?.e,f=x=>Number.isFinite(x)?x:U;
let e,t=s=>[s.charCodeAt(0)-64,+s.slice(1)];
function z(src){
let ts=[],m,i=0;
let R=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)(?![\w.(])|(\w[\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
while(m=R.exec(src))ts.push(m);
let op=v=>ts[i]?.[5]==v,
bin=(n,o)=>()=>{let a=n();while(o.includes(ts[i]?.[5]))a=['b',ts[i++][5],a,n()];return a},
prim=()=>{
let u=ts[i++];
if(u[1])return['l',+u[1]];
if(u[2])return['l',u[2].slice(1,-1).replaceAll('""','"')];
if(u[3]){let[p,q=p]=u[3].replace(/\$/g,'').split(':').map(t);let g=[p[0],p[1],q[0],q[1]];e.push(g);return['g',g,p[0]==q[0]&&p[1]==q[1]]}
if(u[4]){let w=u[4].toUpperCase(),a=[];if(!op('('))return{TRUE:['l',true],FALSE:['l',false]}[w]||['n',w];for(i++;!op(')');op(',')&&i++)a.push(cmp());i++;return['f',w,a]}
let x=cmp();return i++,x;
},
un=()=>{let a=op('-')||op('+')?['u',ts[i++][5],un()]:prim();for(;op('%');i++)a=['p',a];return a},
cmp=bin(bin(bin(bin(bin(un,'^'),'*/'),'+-'),'&'),'=<> < > <= >=');
return cmp();
}
let C=s=>new Date((s-25569)*864e5).toISOString().slice(0,10).split('-').map(Number),
N=v=>typeof v=='number'?v:v==null?0:X(v)?v:typeof v=='boolean'?+v:((m)=>m?m[2]=='%'?+m[1]/100:+m[1]:V)(/^ *([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?) *(%?) *$/.exec(v)),
T=v=>typeof v=='string'?v:X(v)?v:v==null?'':typeof v=='boolean'?(v?'TRUE':'FALSE'):v?''+(+v.toPrecision(15)):'0',
B=v=>typeof v=='boolean'?v:X(v)?v:v==null?false:typeof v=='number'?v!==0:(u=>u=='TRUE'?true:u=='FALSE'?false:V)(v.toUpperCase()),
K=v=>typeof v=='number'?0:typeof v=='string'?1:2,
n=v=>typeof v=='number',
d=v=>typeof v=='number'?0:typeof v=='string'?'':false,
Q=(a,b)=>{a=a??d(b);b=b??d(a);let r=K(a),s=K(b);if(r!=s)return r<s?-1:1;if(r==1){let c=a.toLowerCase(),e=b.toLowerCase();return c<e?-1:c>e?1:0}return a<b?-1:a>b?1:0},
G=x=>x[0]=='g'?x[1]:null,
W=v=>X(v)?v:Math.trunc(v);
function k(text){
let cs=new Map(),od=[];
for(let l of text.split('\n')){
if(!l)continue;
let[ref,ct]=l.split('\t'),[c,r]=t(ref),x={c,r,ref};
if(ct[0]=='='){e=[];x.ast=z(ct.slice(1));x.rf=e;od.push(x)}
else x.v=ct[0]=="'"?ct.slice(1):ct=='TRUE'||ct=='FALSE'?ct=='TRUE':/^-?\d+(\.\d+)?$/.test(ct)?+ct:ct;
cs.set(r*32+c,x);
}
let fs=[...cs.values()].filter(x=>x.ast),cc=new Set();
for(let f of fs){
let s=new Set(),q=[f],h=0;
while(q.length&&!h){
let x=q.pop();
for(let r of x.rf)for(let g of fs)if(g.c>=r[0]&&g.c<=r[2]&&g.r>=r[1]&&g.r<=r[3]){if(g==f){h=1;break}s.has(g)||(s.add(g),q.push(g))}
}
if(h)cc.add(f);
}
let g=(c,r)=>{let x=cs.get(r*32+c);if(!x)return null;if(!x.ast)return x.v;if(cc.has(x))return Y;return x.v==null?x.v=rs(y(x.ast)):x.v},
rs=v=>v==null?0:v,
A=(q,s)=>{let o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0],d=s?q[0]:q[2];c<=d;c++)o.push(g(c,r));return o},
S=a=>{let o=[];for(let x of a){let q=G(x);if(q){for(let v of A(q)){if(X(v))return v;if(n(v))o.push(v)}}else{let v=N(y(x));if(X(v))return v;o.push(v)}}return o},
L=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){let x=l[k];if(x==null||X(x)||K(x)!=K(v))continue;let o=Q(x,v);if(t==0){if(o==0)return k}else if(t==1?o<=0:o>=0)f=k;else break}return f},
E=(a,l,h,f)=>a.length<l||a.length>h?V:f(a),
mm=(a,m)=>{let x=S(a);if(X(x))return x;return x.length?m(...x):0},
F={
SUM(a){let x=S(a);if(X(x))return x;return f(x.reduce((s,v)=>s+v,0))},
AVERAGE(a){let x=S(a);if(X(x))return x;return x.length?f(x.reduce((s,v)=>s+v,0)/x.length):J},
MIN:a=>mm(a,Math.min),
MAX:a=>mm(a,Math.max),
COUNT(a){let c=0;for(let q of a){let r=G(q);if(r){for(let v of A(r))if(n(v))c++;continue}let v=y(q);if(n(v)||typeof v=='boolean'||(typeof v=='string'&&!X(N(v))))c++}return c},
IF:a=>E(a,2,3,a=>{let c=B(y(a[0]));if(X(c))return c;return c?y(a[1]):a.length==3?y(a[2]):false}),
VLOOKUP:a=>E(a,3,4,a=>{let v=y(a[0]);if(X(v))return v;if(v==null)return H;let q=G(a[1]);if(!q)return V;let c=W(N(y(a[2])));if(X(c))return c;let p=a.length==4?B(y(a[3])):true;if(X(p))return p;if(c<1)return V;if(c>q[2]-q[0]+1)return P;let m=L(v,A(q,1),p?1:0);return m<0?H:g(q[0]+c-1,q[1]+m)}),
INDEX:a=>E(a,2,3,a=>{let q=G(a[0]);if(!q)return V;let r=W(N(y(a[1])));if(X(r))return r;let c=1;if(a.length==3){c=W(N(y(a[2])));if(X(c))return c}else if(q[1]==q[3]&&q[2]>q[0]){c=r;r=1}if(r<1||c<1)return V;if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return P;return g(q[0]+c-1,q[1]+r-1)}),
MATCH:a=>E(a,2,3,a=>{let v=y(a[0]);if(X(v))return v;if(v==null)return H;let q=G(a[1]);if(!q)return V;let t=1;if(a.length==3){t=W(N(y(a[2])));if(X(t))return t;t=Math.sign(t)}if(q[1]!=q[3]&&q[0]!=q[2])return H;let m=L(v,A(q),t);return m<0?H:m+1}),
CONCAT(a){let s='';for(let x of a){let q=G(x);for(let v of q?A(q):[y(x)]){let t=T(v);if(X(t))return t;s+=t}}return s},
LEFT:a=>s(a,1),
RIGHT:a=>s(a,0),
LEN:a=>E(a,1,1,a=>{let t=T(y(a[0]));return X(t)?t:t.length}),
DATE:a=>E(a,3,3,a=>{let p=a.map(x=>W(N(y(x))));if(p.some(X))return p.find(X);let[yy,m,d]=p;if(yy<1900||yy>9999)return U;let ms=yy*12+m-1,ny=ms/12|0,sr=Date.UTC(ny,ms-ny*12,d)/864e5+25569;return sr<61||sr>2958465?U:sr}),
YEAR:a=>p(a,0),
MONTH:a=>p(a,1),
DAY:a=>p(a,2),
},
w=v=>X(v)?v.e:typeof v=='string'?JSON.stringify(v):typeof v=='boolean'?(v?'TRUE':'FALSE'):v==null?'0':''+(v||0);
function s(a,l){return E(a,1,2,a=>{let t=T(y(a[0]));if(X(t))return t;let n=a.length==2?W(N(y(a[1]))):1;if(X(n))return n;if(n<0)return V;return l?t.slice(0,n):n==0?'':t.slice(-n)})}
function p(a,k){return E(a,1,1,a=>{let n=N(y(a[0]));if(X(n))return n;n=n|0;if(n<61||n>2958465)return U;return C(n)[k]})}
function y(n){
let k=n[0];
if(k=='l')return n[1];
if(k=='g')return n[2]?g(n[1][0],n[1][1]):V;
if(k=='n')return Z;
if(k=='u'){let v=y(n[2]);if(n[1]=='+')return v;let x=N(v);return X(x)?x:-x||0}
if(k=='p'){let x=N(y(n[1]));return X(x)?x:x/100}
if(k=='f'){let fn=F[n[1]];return fn?fn(n[2]):Z}
return b(n[1],y(n[2]),y(n[3]));
}
function b(o,a,c){
if(o=='&'){let s=T(a),t=T(c);return X(s)?s:X(t)?t:s+t}
if('=<> < > <= >='.includes(o)){if(X(a))return a;if(X(c))return c;let q=Q(a,c);return{'=':q==0,'<>':q!=0,'<':q<0,'>':q>0,'<=':q<=0,'>=':q>=0}[o]}
let x=N(a),z=N(c);
if(X(x))return x;
if(X(z))return z;
if(o=='+')return f(x+z);
if(o=='-')return f(x-z);
if(o=='*')return f(x*z);
if(o=='/')return z==0?J:f(x/z);
if(x==0&&z==0)return U;
if(x==0&&z<0)return J;
let p=Math.pow(x,z);
return p!=p?U:f(p);
}
return od.map(x=>`${x.ref}\t${w(g(x.c,x.r))}\n`).join('');
}
for(let id of fs.readdirSync(I)){let o=O+'/'+id;fs.mkdirSync(o,{recursive:true});fs.writeFileSync(o+'/values.txt',k(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')))}
