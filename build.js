const fs=require('fs'),path=require('path');
const root=__dirname;
const write=(name,text)=>fs.writeFileSync(path.join(root,name),text);
const version='v2.1.3';
const resourceName='blink增强';
const src=fs.readFileSync(path.join(root,'blink-x.js'),'utf8');
const base='https://raw.githubusercontent.com/nori5555/blink-qx/';
const url=base+'main/blink-x.snippet.conf';
const hosts='x.com, www.x.com, mobile.x.com, twitter.com, www.twitter.com, mobile.twitter.com';
const pattern='^https:\\/\\/(?:www\\.|mobile\\.)?(?:x|twitter)\\.com\\/(?!i\\/api(?:\\/|$)|api(?:\\/|$)).*';
const rule=script=>pattern+' url script-response-body '+script;
const prefix='#!name='+resourceName+'\n# '+resourceName+' · Quantumult X · '+version+'\n# 进入支持页面时自动尝试一次；被拦截仍保留手动按钮。\n# 重写 → 引用添加；开启 MitM 并信任本机证书。\nhostname = '+hosts+'\n\n';
const remote=prefix+rule(base+version+'/blink-x.js')+'\n';
write('blink-x.snippet.conf',remote);
write('blink-x-local.snippet.conf',prefix+rule('blink-x.js')+'\n');
// Retire the old candidate tester while preserving existing subscriber URLs.
write('blink-x-test.js',src);
write('blink-x-test.snippet.conf','# 兼容旧测试版地址；已移除猜测路由，与正式版相同，二者只启用一个。\n'+remote);
write('main-config-example.conf','# 只把下面内容合并进现有同名段落，不要覆盖主配置。\n[rewrite_local]\n'+rule('blink-x.js')+'\n\n[mitm]\nhostname = '+hosts+'\n');
const params={rewrite_remote:[url+', tag='+resourceName+', enabled=true']};
const install='quantumult-x:///add-resource?remote-resource='+encodeURIComponent(JSON.stringify(params));
write('install-url.txt',install+'\n');
// Stash uses a YAML override; scripts are referenced through script-providers.
const stashName='blink-qx';
const overrideUrl=base+'main/blink.stoverride';
const override=[
  'name: '+resourceName,
  'desc: 在 Stash 下让 X/Twitter 的帖子、个人主页和文章自动在 Blink 中打开，并阻止 X 自带的外部浏览器跳转。',
  'author: nori5555',
  'homepage: https://github.com/nori5555/blink-qx',
  'category: 重写',
  'version: '+version,
  '',
  'http:',
  '  mitm:',
  ...hosts.split(', ').map(function(h){return "    - '"+h+"'";}),
  '  script:',
  '    - name: '+stashName,
  "      match: '"+pattern+"'",
  '      type: response',
  '      require-body: true',
  '      max-size: 4194304',
  '      timeout: 10',
  '',
  'script-providers:',
  '  '+stashName+':',
  '    url: '+base+version+'/blink-x.js',
  '    interval: 86400',
  ''
].join('\n');
write('blink.stoverride',override);
write('install-stash.txt','stash://install-override?url='+encodeURIComponent(overrideUrl)+'\n'+
  'https://link.stash.ws/install-override/raw.githubusercontent.com/nori5555/blink-qx/main/blink.stoverride\n');
const route=src.match(/\/\*==BLINK_ROUTE_START==\*\/([\s\S]*?)\/\*==BLINK_ROUTE_END==\*\//)[1];
const fn=src.match(/\/\*==BLINK_BODY_START==\*\/([\s\S]*?)\/\*==BLINK_BODY_END==\*\//)[1];
write('preview.html',`<!doctype html><html lang="zh-Hans"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Blink QX · 预览</title><style>body{margin:0;padding:24px;background:#121216;color:#eee;font:16px/1.6 -apple-system,sans-serif}h1{font-size:23px}p{color:#aaa;overflow-wrap:anywhere}a{color:#9bd3ff}</style><h1>Blink QX · 控件预览</h1><p>页面使用虚构 URL 展示控件。只验证界面，不代表 App 页面加载结果。</p><p id="target"></p><p><a href="${install}">添加到 Quantumult X</a></p><script>(function(location){${route}\n${fn}\n document.getElementById('target').textContent=location.href; installBlinkButton({label:'在 Blink 中打开',styleNonce:'',autoOpen:false},parseBlinkTarget);})({href:'https://x.com/example_user/status/1234567890123456789'});</script></html>`);
console.log('Built '+version+' Quantumult X + Stash resources.');
