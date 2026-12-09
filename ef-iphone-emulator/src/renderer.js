const $ = id => document.getElementById(id);
const screens = { lock:$('lockView'), home:$('homeView'), app:$('appView'), 'control-center':$('controlView') };
let current = 'lock', activeStream = null, dialValue = '';
let deviceSettings = EFCore.safeParseSettings(localStorage.getItem('ef-device-settings'));
function saveSettings(){ try{localStorage.setItem('ef-device-settings',JSON.stringify(deviceSettings));}catch(error){console.warn('Settings could not be saved',error);} }
function syncSettingsUI(){
  document.querySelectorAll('[data-setting]').forEach(button=>{const key=button.dataset.setting;button.classList.toggle('on',Boolean(deviceSettings[key]));button.classList.toggle('active',Boolean(deviceSettings[key]));button.setAttribute('aria-pressed',String(Boolean(deviceSettings[key])));});
  document.querySelectorAll('[data-setting-range]').forEach(input=>{input.value=String(deviceSettings[input.dataset.settingRange]);});
}
let browserBoundsTimer = null;
function updateClock() {
  const now = new Date(), time = EFCore.formatClock(now);
  $('statusTime').textContent = time; $('lockClock').textContent = time;
  $('lockDate').textContent = new Intl.DateTimeFormat(undefined,{weekday:'long',month:'long',day:'numeric'}).format(now);
}
function showScreen(name) {
  if (!screens[name]) name = 'home';
  Object.entries(screens).forEach(([key,node]) => node.classList.toggle('hidden',key !== name));
  current = name; syncSettingsUI(); $('homeIndicator').style.display = name === 'control-center' ? 'none' : 'block';
  if (name !== 'app') stopCamera();
  if (name !== 'app' || $('appTitle').textContent !== 'Safari') window.efDevice?.browser.hide();
}
function appMarkup(name) {
  if (name === 'settings') return '<div class="contact-card"><div class="avatar">E</div><div><b>EF iPhone</b><small>EF OS 2.0.0 · Simulator</small></div></div><h2>Settings</h2><div class="setting-group"><div class="setting-row"><div>Airplane Mode<small>Simulation only</small></div><button class="toggle" data-setting="airplaneMode" aria-label="Airplane Mode"></button></div><div class="setting-row"><div>Wi-Fi<small>Interface state only</small></div><button class="toggle" data-setting="wifi" aria-label="Wi-Fi"></button></div><div class="setting-row"><div>Bluetooth<small>Interface state only</small></div><button class="toggle" data-setting="bluetooth" aria-label="Bluetooth"></button></div><div class="setting-row"><div>Mobile Data<small>Simulation only</small></div><button class="toggle" data-setting="mobileData" aria-label="Mobile Data"></button></div></div><div class="setting-group"><div class="setting-row">Display & Brightness</div><div class="setting-row">Sounds & Haptics</div><div class="setting-row">Wallpaper</div><div class="setting-row">About · EF OS 2.0.0</div></div>';
  if (name === 'messages') return '<h2>Messages</h2><div class="contact-card"><div class="avatar">F</div><div><b>Flavia</b><small>iMessage · Today</small></div></div><div class="message-bubble">Hello! Welcome to your new EF iPhone. 😊</div><div class="message-input"><input id="messageText" placeholder="iMessage"><button id="sendMessage">↑</button></div>';
  if (name === 'phone') return '<h2>Keypad</h2><div class="dial-display" id="dialDisplay">'+(dialValue || ' ')+'</div><div class="dial-grid">'+['1','2','3','4','5','6','7','8','9','*','0','#'].map(n=>'<button data-digit="'+n+'">'+n+'</button>').join('')+'</div><button class="call-button" id="callButton">☎</button><p id="callStatus" style="text-align:center"></p>';
  if (name === 'photos') return '<h2>Library</h2><p>Your photos stay on this PC.</p><label class="primary" for="photoPicker">＋ Import photos</label><input id="photoPicker" type="file" accept="image/*" multiple hidden><div class="photo-grid" id="photoGrid"><p id="photoEmpty">Choose photos from your PC to see them here.</p></div>';
  if (name === 'camera') return '<h2>Camera</h2><div class="camera-preview" id="cameraPreview"><div>◉<br><br>Camera preview<br><small>Allow camera access to use your webcam</small></div></div><div class="camera-actions"><button id="enableCamera">Enable camera</button><button id="capturePhoto">Capture</button></div><p id="cameraStatus">Camera access is optional.</p>';
  if (name === 'safari') return '<h2>Safari</h2><div class="browser-bar"><button class="browser-nav" id="browserBack" aria-label="Back">‹</button><button class="browser-nav" id="browserForward" aria-label="Forward">›</button><button class="browser-nav" id="browserReload" aria-label="Reload">↻</button><input class="browser-input" id="browserAddress" value="https://www.google.com" aria-label="Website address" spellcheck="false"><button class="primary" id="openWebsite">Go</button></div><div class="browser-status" id="browserStatus">Secure in-app browser · Internet required</div><div class="browser-viewport" id="browserViewport"><div class="browser-placeholder">Loading EF Browser…</div></div>';
  if (name === 'music') return '<h2>Music</h2><label class="primary" for="musicPicker">＋ Choose audio file</label><input id="musicPicker" type="file" accept="audio/*" hidden><div class="music-art">♫</div><p id="musicTitle" style="text-align:center">No track selected</p><audio id="audioPlayer" controls style="width:100%"></audio><p id="musicStatus" style="text-align:center">Choose a music file stored on this PC.</p>';
  if (name === 'android') return '<h2>Android Runtime</h2><p>Run a real Android virtual device through the Android SDK installed on this Windows PC.</p><div class="setting-group"><div class="setting-row"><div><b>Runtime status</b><small id="androidStatus">Checking Android SDK…</small></div><button class="primary" id="androidRefresh">Refresh</button></div><div class="setting-row"><div><b>Virtual device</b><small>Start an Android Studio AVD</small></div><select id="androidAvd" class="browser-input"><option>Loading…</option></select></div><div class="setting-row"><button class="primary" id="androidStart">Start emulator</button><button class="primary" id="androidInstall">Install APK</button></div></div><h3>Installed user apps</h3><div id="androidApps" class="setting-group"><div class="setting-row">Connect or start an Android device to list apps.</div></div><p id="androidMessage" role="status">Requires Android Studio, Android SDK Platform-Tools and an AVD. A connected Android phone with USB debugging also works.</p>';
  if (name === 'calculator') return '<h2>Calculator</h2><div class="calc-screen" id="calcScreen">0</div><div class="calc-grid">'+['AC','±','%','÷','7','8','9','×','4','5','6','−','1','2','3','+','0','.','='].map(v=>'<button class="'+(['÷','×','−','+','='].includes(v)?'operator':'')+'" data-calc="'+v+'">'+v+'</button>').join('')+'</div>';
  return '<h2>EF iPhone</h2><p>App is ready.</p>';
}
function openApp(name) {
  const titles={settings:'Settings',phone:'Phone',messages:'Messages',photos:'Photos',camera:'Camera',safari:'Safari',music:'Music',calculator:'Calculator',android:'Android Runtime'};
  $('appTitle').textContent=titles[name]||'App'; $('appContent').innerHTML=appMarkup(name); showScreen('app');
  if (name==='camera') startCamera();
  bindAppEvents(name);\n  if(name==='android') bindAndroidRuntime();
  if (name === 'safari') startEmbeddedBrowser();
}

function updateBrowserBounds(){
  if(current!=='app'||$('appTitle').textContent!=='Safari')return;
  const viewport=$('browserViewport');if(!viewport)return;
  const r=viewport.getBoundingClientRect();
  window.efDevice.browser.setBounds({x:r.left,y:r.top,width:r.width,height:r.height});
}
function scheduleBrowserBounds(){
  clearTimeout(browserBoundsTimer);
  browserBoundsTimer=setTimeout(updateBrowserBounds,80);
}
async function startEmbeddedBrowser(){
  const viewport=$('browserViewport');
  await window.efDevice.browser.show();
  scheduleBrowserBounds();
  const state=await window.efDevice.browser.state();
  if(state.url){$('browserAddress').value=state.url;$('browserStatus').textContent='Browsing inside EF · '+new URL(state.url).hostname;}
  else await window.efDevice.browser.navigate('https://www.google.com');
  updateBrowserButtons();
  window.efDevice.browser.onError(error=>{$('browserStatus').textContent='Page could not load: '+error.description;});
}
async function updateBrowserButtons(){
  const state=await window.efDevice.browser.state();
  if($('browserBack'))$('browserBack').disabled=!state.canGoBack;
  if($('browserForward'))$('browserForward').disabled=!state.canGoForward;
  if(state.url&&$('browserAddress'))$('browserAddress').value=state.url;
}
window.efDevice?.browser.onResize(scheduleBrowserBounds);
window.addEventListener('resize',scheduleBrowserBounds);

function stopCamera(){if(activeStream){activeStream.getTracks().forEach(track=>track.stop());activeStream=null;}}
async function startCamera(){
  $('enableCamera').addEventListener('click',async()=>{
    try{activeStream=await navigator.mediaDevices.getUserMedia({video:true,audio:false});const preview=$('cameraPreview');preview.innerHTML='<video autoplay playsinline></video>';preview.querySelector('video').srcObject=activeStream;$('cameraStatus').textContent='Camera is active on this PC.';}
    catch{$('cameraStatus').textContent='Permission denied or no camera is available.';}
  });
  $('capturePhoto').addEventListener('click',()=>{const video=$('cameraPreview').querySelector('video');if(!activeStream||!video||!video.videoWidth){$('cameraStatus').textContent='Enable the camera and wait for the preview first.';return;}const canvas=document.createElement('canvas');canvas.width=video.videoWidth;canvas.height=video.videoHeight;canvas.getContext('2d').drawImage(video,0,0);const link=document.createElement('a');link.href=canvas.toDataURL('image/png');link.download='EF-Camera-'+new Date().toISOString().replace(/[:.]/g,'-')+'.png';link.click();$('cameraStatus').textContent='Photo saved to your Downloads folder.';});
}

async function bindAndroidRuntime(){
  const status=$('androidStatus'), avd=$('androidAvd'), apps=$('androidApps'), message=$('androidMessage');
  const say=value=>{message.textContent=value;};
  async function refresh(){
    status.textContent='Checking Android SDK…';
    try{
      const result=await window.efDevice.android.status();
      if(!result.available){status.textContent=result.error;say('Install Android Studio and Android SDK Platform-Tools, then reopen EF.');return;}
      const ready=result.devices.filter(item=>item.ready);
      status.textContent=result.version+' · '+(ready.length?ready.length+' device(s) ready':'No running devices');
      const names=await window.efDevice.android.avds();
      avd.innerHTML=names.length?names.map(name=>'<option value="'+name.replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]))+'">'+name+'</option>').join(''):'<option value="">No AVDs found</option>';
      const installed=await window.efDevice.android.apps();
      apps.innerHTML=installed.packages.length?installed.packages.map(pkg=>'<div class="setting-row"><span>'+pkg+'</span><button class="primary" data-android-launch="'+pkg+'">Open</button></div>').join(''):'<div class="setting-row">No third-party apps found on the connected device.</div>';
      apps.querySelectorAll('[data-android-launch]').forEach(button=>button.addEventListener('click',async()=>{try{const result=await window.efDevice.android.launchApp(button.dataset.androidLaunch);say(result.launched?'App launch command sent.':result.output);}catch(error){say(error.message);}}));
    }catch(error){status.textContent='Android tools unavailable';say(error.message);}
  }
  $('androidRefresh').addEventListener('click',refresh);
  $('androidStart').addEventListener('click',async()=>{try{if(!avd.value)throw new Error('Create an Android Virtual Device in Android Studio first.');await window.efDevice.android.startAvd(avd.value);say('Starting '+avd.value+'. It may take a minute to boot. Press Refresh when the Android home screen appears.');}catch(error){say(error.message);}});
  $('androidInstall').addEventListener('click',async()=>{try{const result=await window.efDevice.android.installApk();say(result.canceled?'Installation cancelled.':result.installed?'APK installed successfully.':result.output);await refresh();}catch(error){say(error.message);}});
  await refresh();
}
\nfunction bindAppEvents(name){
  $('appContent').querySelectorAll('[data-setting]').forEach(button=>button.addEventListener('click',()=>{const key=button.dataset.setting;deviceSettings[key]=!deviceSettings[key];saveSettings();syncSettingsUI();}));
  if(name==='messages')$('sendMessage').addEventListener('click',()=>{const input=$('messageText');if(!input.value.trim())return;const bubble=document.createElement('div');bubble.className='message-bubble';bubble.textContent=input.value;$('appContent').insertBefore(bubble,$('appContent').querySelector('.message-input'));input.value='';});
  if(name==='phone'){
    $('appContent').querySelectorAll('[data-digit]').forEach(button=>button.addEventListener('click',()=>{dialValue=(dialValue+button.dataset.digit).slice(0,18);$('dialDisplay').textContent=dialValue;}));
    $('callButton').addEventListener('click',()=>$('callStatus').textContent=dialValue?'Calling is simulated — no call was placed.':'Enter a number first.');
  }
  if(name==='safari'){
    const go=async()=>{const address=$('browserAddress');const url=EFCore.normalizeBrowserUrl(address.value);if(!url){$('browserStatus').textContent='Enter a valid website or search phrase.';return;}address.value=url;$('browserStatus').textContent='Loading inside EF…';const result=await window.efDevice.browser.navigate(url);$('browserStatus').textContent=result.ok?'Browsing inside EF · '+new URL(result.url).hostname:result.error;updateBrowserButtons();};
    $('openWebsite').addEventListener('click',go);
    $('browserAddress').addEventListener('keydown',event=>{if(event.key==='Enter')go();});
    $('browserBack').addEventListener('click',async()=>{await window.efDevice.browser.action('back');setTimeout(updateBrowserButtons,250);});
    $('browserForward').addEventListener('click',async()=>{await window.efDevice.browser.action('forward');setTimeout(updateBrowserButtons,250);});
    $('browserReload').addEventListener('click',()=>window.efDevice.browser.action('reload'));
  }
  if(name==='photos'){$('photoPicker').addEventListener('change',event=>{const grid=$('photoGrid');grid.innerHTML='';[...event.target.files].filter(file=>file.type.startsWith('image/')).forEach(file=>{const tile=document.createElement('img');tile.className='photo-tile';tile.alt=file.name;tile.src=URL.createObjectURL(file);tile.addEventListener('load',()=>URL.revokeObjectURL(tile.src),{once:true});grid.appendChild(tile);});if(!grid.children.length)grid.textContent='No supported images selected.';});}
  if(name==='music'){$('musicPicker').addEventListener('change',event=>{const file=event.target.files[0];if(!file)return;const player=$('audioPlayer');if(player.dataset.objectUrl)URL.revokeObjectURL(player.dataset.objectUrl);const url=URL.createObjectURL(file);player.dataset.objectUrl=url;player.src=url;$('musicTitle').textContent=file.name;$('musicStatus').textContent='Ready to play · '+file.type;player.play().then(()=>$('musicStatus').textContent='Playing').catch(()=>$('musicStatus').textContent='Press play to start.');});$('audioPlayer').addEventListener('play',()=>$('musicStatus').textContent='Playing');$('audioPlayer').addEventListener('pause',()=>$('musicStatus').textContent='Paused');}
  if(name==='calculator'){
    let expression='';
    $('appContent').querySelectorAll('[data-calc]').forEach(button=>button.addEventListener('click',()=>{const key=button.dataset.calc;if(key==='AC')expression='';else if(key==='=')expression=EFCore.calculate(expression);else if(key==='±'){if(expression==='Error')expression='';expression=expression.startsWith('-')?expression.slice(1):'-'+expression;}else {if(expression==='Error')expression='';expression+=key;}$('calcScreen').textContent=expression||'0';}));
  }
}
document.querySelectorAll('[data-setting]').forEach(button=>button.addEventListener('click',()=>{const key=button.dataset.setting;deviceSettings[key]=!deviceSettings[key];saveSettings();syncSettingsUI();}));
document.querySelectorAll('[data-setting-range]').forEach(input=>input.addEventListener('input',()=>{deviceSettings[input.dataset.settingRange]=Number(input.value);saveSettings();}));
document.querySelectorAll('[data-app]').forEach(button=>button.addEventListener('click',()=>openApp(button.dataset.app)));
document.querySelectorAll('[data-action]').forEach(button=>button.addEventListener('click',()=>{const action=button.dataset.action;if(action==='home'||action==='lock'||action==='control-center')showScreen(action);else openApp(action);}));
$('backHome').addEventListener('click',()=>showScreen('home'));$('homeIndicator').addEventListener('click',()=>showScreen('home'));$('ccDone').addEventListener('click',()=>showScreen('home'));
$('island').addEventListener('click',()=>{const expanded=$('island').classList.toggle('expanded');$('island').style.width=expanded?'190px':'108px';$('island').style.height=expanded?'54px':'29px';});
$('restartBtn').addEventListener('click',()=>{stopCamera();dialValue='';showScreen('lock');updateClock();});
let touchStart=null;
$('screen').addEventListener('touchstart',event=>{touchStart=event.changedTouches[0].clientY;},{passive:true});
$('screen').addEventListener('touchend',event=>{if(touchStart!==null&&touchStart-event.changedTouches[0].clientY>35&&current==='lock')showScreen('home');touchStart=null;});
$('screen').addEventListener('dblclick',()=>{if(current==='lock')showScreen('home');});
document.addEventListener('keydown',event=>{if(event.target.matches('input'))return;const key=event.key.toLowerCase();if(key==='h')showScreen('home');if(key==='l')showScreen('lock');if(key==='c')showScreen('control-center');if(event.key==='Escape')showScreen('home');});
syncSettingsUI();updateClock();setInterval(updateClock,15000);