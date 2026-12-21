/* Confirms that this device now holds the whole app for offline use, and asks the browser to keep it. */
(function(){
  "use strict";
  if(!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
  function toast(msg){
    var t = document.getElementById('toast'); if(!t) return;
    t.textContent = msg; t.classList.add('on');
    clearTimeout(toast.t); toast.t = setTimeout(function(){ t.classList.remove('on'); }, 4500);
  }
  try{ if(navigator.storage && navigator.storage.persist) navigator.storage.persist(); }catch(e){}
  navigator.serviceWorker.ready.then(function(reg){
    var w = reg.active; if(!w) return;
    var ch = new MessageChannel();
    ch.port1.onmessage = function(e){
      var d = e.data || {}; if(!d.release) return;
      caches.has('pwa::markplaga/twin-pane-stereoscope::' + d.release).then(function(ok){
        if(!ok) return;
        window.tpsOffline = { ready:true, version:d.displayVersion, release:d.release };
        var seen = null; try{ seen = localStorage.getItem('tps.offline.seen'); }catch(err){}
        if(seen !== d.release){
          try{ localStorage.setItem('tps.offline.seen', d.release); }catch(err){}
          toast('Ready for offline use (version ' + d.displayVersion + ')');
        }
      });
    };
    w.postMessage({ type:'GET_VERSION' }, [ch.port2]);
  }).catch(function(){});
})();
