// ----------------------
// SERVICE WORKER + NOTIFICACIONES + INSTALACIÓN PWA
// ----------------------

if ('serviceWorker' in navigator) {
    // Registrar el SW al cargar la página
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
            .then(reg => console.log('Service Worker registrado:', reg))
            .catch(err => console.error('Error al registrar Service Worker:', err));
    });
}

// Botón para verificar el estado del SW
document.getElementById("check").addEventListener("click", () => {
    if (navigator.serviceWorker.controller) {
        alert("El service worker está activo y controlando esta página.");
    } else {
        alert("El service worker aún no está activo.");
    }
});

// Solicitar permiso de notificación si no se ha concedido
if (Notification.permission === "default") {
    Notification.requestPermission().then(perm => {
        if (perm === "granted") console.log("Permiso de notificación concedido.");
        else console.log("Permiso de notificación denegado.");
    });
}

// Botón para mostrar notificación local
document.getElementById("btnNotificacion").addEventListener("click", () => {
    if (navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage("mostrar-notificacion");
    } else {
        console.log("El Service Worker no está activo aún.");
    }
});

// ----------------------
// MANEJO DE INSTALACIÓN (A2HS)
// ----------------------
let deferredPrompt;
const btnInstall = document.getElementById("btnInstall");

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (btnInstall) btnInstall.hidden = false;
});

if (btnInstall) {
    btnInstall.addEventListener('click', async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        console.log('Resultado de instalación:', outcome);
        btnInstall.hidden = true;
        deferredPrompt = null;
    });
}
