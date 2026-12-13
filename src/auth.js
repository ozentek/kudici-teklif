// ---------- Giriş / kullanıcılar ----------
const K256=[];(()=>{let n=2,c=0;const isP=x=>{for(let i=2;i*i<=x;i++)if(x%i===0)return false;return true};while(c<64){if(isP(n)){K256[c++]=(Math.pow(n,1/3)*4294967296)|0}n++}})();
function sha256hex(str){const b=new TextEncoder().encode(str);const l=b.length;const n=((l+9+63)>>6)<<6;const m=new Uint8Array(n);m.set(b);m[l]=0x80;const dv=new DataView(m.buffer);const bits=l*8;dv.setUint32(n-4,bits>>>0);dv.setUint32(n-8,Math.floor(bits/4294967296));
 let H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];const w=new Int32Array(64);
 for(let o=0;o<n;o+=64){for(let i=0;i<16;i++)w[i]=dv.getInt32(o+i*4);for(let i=16;i<64;i++){const a=w[i-15],x=w[i-2];const s0=((a>>>7)|(a<<25))^((a>>>18)|(a<<14))^(a>>>3);const s1=((x>>>17)|(x<<15))^((x>>>19)|(x<<13))^(x>>>10);w[i]=(w[i-16]+s0+w[i-7]+s1)|0}
  let A=H[0],B=H[1],Cc=H[2],D=H[3],E=H[4],F=H[5],G=H[6],Hh=H[7];
  for(let i=0;i<64;i++){const S1=((E>>>6)|(E<<26))^((E>>>11)|(E<<21))^((E>>>25)|(E<<7));const ch=(E&F)^(~E&G);const t1=(Hh+S1+ch+K256[i]+w[i])|0;const S0=((A>>>2)|(A<<30))^((A>>>13)|(A<<19))^((A>>>22)|(A<<10));const mj=(A&B)^(A&Cc)^(B&Cc);const t2=(S0+mj)|0;Hh=G;G=F;F=E;E=(D+t1)|0;D=Cc;Cc=B;B=A;A=(t1+t2)|0}
  H=[H[0]+A,H[1]+B,H[2]+Cc,H[3]+D,H[4]+E,H[5]+F,H[6]+G,H[7]+Hh].map(x=>x|0)}
 return H.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('')}
function hashPw(u,pw,salt){let h=sha256hex(salt+':'+String(u).trim().toLocaleLowerCase('tr')+':'+pw);for(let i=0;i<400;i++)h=sha256hex(h+salt);return h}
const DEF_ADMIN={u:'admin',name:'Yönetici',role:'admin',salt:'kudici-2026',h:'de2e8471fa21c1ad1c571002434b9c8a598253ae1165c1dd24259d2dbfeee97c',def:true};
