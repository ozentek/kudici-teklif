const {app,BrowserWindow,Menu,shell}=require('electron');const path=require('path');
if(!app.requestSingleInstanceLock()){app.quit()}
let win;
function create(){win=new BrowserWindow({width:1400,height:900,minWidth:380,minHeight:500,title:'Kudici Prekast Teklif',icon:path.join(__dirname,'icon.png'),backgroundColor:'#f1f0eb',autoHideMenuBar:true,webPreferences:{contextIsolation:true,sandbox:true,spellcheck:false}});
 Menu.setApplicationMenu(null);win.maximize();
 win.loadFile(path.join(__dirname,'index.html'),{hash:'panel'});
 win.webContents.setWindowOpenHandler(({url})=>{if(/^(https?|mailto|tel):/i.test(url))shell.openExternal(url);return {action:'deny'}});
 win.webContents.on('will-navigate',(e,url)=>{if(!url.startsWith('file:')){e.preventDefault();if(/^(https?|mailto|tel):/i.test(url))shell.openExternal(url)}});
 win.webContents.on('before-input-event',(e,i)=>{if(i.type==='keyDown'&&(i.key==='F5'||(i.control&&i.key.toLowerCase()==='r')))win.reload();if(i.type==='keyDown'&&i.control&&i.shift&&i.key.toLowerCase()==='i')win.webContents.toggleDevTools()})}
app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus()}});
app.whenReady().then(create);app.on('window-all-closed',()=>app.quit());
