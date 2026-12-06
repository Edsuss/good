// Ajusta o projeto Android gerado: permissoes, icone e plugin nativo de roteamento de audio
const fs=require('fs'),path=require('path');
const res=path.join('android','app','src','main','res'),man=path.join('android','app','src','main','AndroidManifest.xml');
let m=fs.readFileSync(man,'utf8');
for(const p of['RECORD_AUDIO','MODIFY_AUDIO_SETTINGS','WAKE_LOCK','BLUETOOTH','BLUETOOTH_CONNECT','FOREGROUND_SERVICE','FOREGROUND_SERVICE_MICROPHONE','POST_NOTIFICATIONS','SYSTEM_ALERT_WINDOW','FOREGROUND_SERVICE_SPECIAL_USE','DUMP']){
  if(!m.includes('android.permission.'+p))m=m.replace('</manifest>','    <uses-permission android:name="android.permission.'+p+'" />\n</manifest>');
}
if(!m.includes('BackgroundService'))m=m.replace('</application>','    <service android:name="com.caveirax.micbooster.BackgroundService" android:exported="false" android:foregroundServiceType="microphone" />\n    </application>');
if(!m.includes('EqBubbleService'))m=m.replace('</application>','    <service android:name="com.caveirax.micbooster.EqBubbleService" android:exported="false" android:foregroundServiceType="specialUse">\n        <property android:name="android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE" android:value="Bolha flutuante e efeitos de audio do equalizador" />\n    </service>\n    <provider android:name="rikka.shizuku.ShizukuProvider" android:authorities="${applicationId}.shizuku" android:multiprocess="false" android:enabled="true" android:exported="true" android:permission="android.permission.INTERACT_ACROSS_USERS_FULL" />\n    </application>');
// visibilidade de pacotes (Android 11+) para detectar Shizuku e Brevent
if(!m.includes('<queries>'))m=m.replace('</manifest>','    <queries>\n        <package android:name="moe.shizuku.privileged.api" />\n        <package android:name="me.piebridge.brevent" />\n    </queries>\n</manifest>');
fs.writeFileSync(man,m);
// o Shizuku exige Android 7+ (minSdk 24)
const vg=path.join('android','variables.gradle');
if(fs.existsSync(vg)){let v=fs.readFileSync(vg,'utf8');v=v.replace(/minSdkVersion\s*=\s*\d+/,'minSdkVersion = 24');fs.writeFileSync(vg,v);}
// dependencias do Shizuku no build.gradle do app
const gp=path.join('android','app','build.gradle');let g=fs.readFileSync(gp,'utf8');
if(!g.includes('dev.rikka.shizuku'))g=g.replace(/dependencies\s*\{/,x=>x+"\n    implementation 'dev.rikka.shizuku:api:13.1.5'\n    implementation 'dev.rikka.shizuku:provider:13.1.5'");
fs.writeFileSync(gp,g);
const any=path.join(res,'mipmap-anydpi-v26');
if(fs.existsSync(any))fs.rmSync(any,{recursive:true,force:true});
for(const d of fs.readdirSync(res).filter(x=>x.startsWith('mipmap-'))){
  for(const n of['ic_launcher.png','ic_launcher_round.png','ic_launcher_foreground.png'])fs.copyFileSync('icon.png',path.join(res,d,n));
}
const jd=path.join('android','app','src','main','java','com','caveirax','micbooster');
fs.mkdirSync(jd,{recursive:true});
for(const f of['MainActivity.java','AudioRoutePlugin.java','BackgroundService.java','RootManagerPlugin.java','ShizukuShell.java','SystemFx.java','EqBubbleService.java'])fs.copyFileSync(path.join('native',f),path.join(jd,f));
console.log('Projeto Android preparado.');
