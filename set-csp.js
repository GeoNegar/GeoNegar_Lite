#!/usr/bin/env node
/* ژئونگار — تنظیم فهرست میزبان‌های مجاز در CSP
   استفاده:  node set-csp.js <پوشه‌ی-شامل-index.html> "http://gis.corp.local:8080 http://10.1.2.3:5000"
   بدون آرگومان دوم: فقط CSP فعلی را نمایش می‌دهد.
   پس از اجرا، فقط همین میزبان‌ها برای کاشی/عکس (img-src) و درخواست‌های شبکه (connect-src) مجاز می‌مانند. */
const fs=require('fs'),path=require('path');
const dir=process.argv[2],hosts=(process.argv[3]||'').trim();
if(!dir){console.log('node set-csp.js <dir> ["host1 host2 ..."]');process.exit(1)}
const f=path.join(dir,'index.html');let s=fs.readFileSync(f,'utf8');
const m=s.match(/(<meta http-equiv="Content-Security-Policy" content=")([^"]*)(">)/);
if(!m){console.log('CSP meta not found');process.exit(1)}
if(!hosts){console.log(m[2].split(';').map(x=>x.trim()).join('\n'));process.exit(0)}
for(const h of hosts.split(/\s+/))if(!/^https?:\/\/[A-Za-z0-9.\-]+(:\d+)?$/.test(h)){console.log('میزبان نامعتبر (فرمت: http://host:port):',h);process.exit(1)}
let c=m[2].replace(/img-src [^;]*/,"img-src 'self' data: blob: "+hosts).replace(/connect-src [^;]*/,"connect-src 'self' data: blob: "+hosts);
s=s.replace(m[0],m[1]+c+m[3]);fs.writeFileSync(f,s);console.log('OK:',hosts);
