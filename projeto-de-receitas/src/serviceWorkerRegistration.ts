/** Registra o service worker (só em produção) e avisa a UI quando há uma nova versão. */
export function register() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;

  window.addEventListener('load', async () => {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js');
      registration.addEventListener('updatefound', () => {
        const worker = registration.installing;
        worker?.addEventListener('statechange', () => {
          // "installed" com um controller ativo = há versão antiga rodando → nova disponível
          if (worker.state === 'installed' && navigator.serviceWorker.controller) {
            window.dispatchEvent(new Event('sw-update-ready'));
          }
        });
      });
    } catch (error) {
      console.warn('Falha ao registrar o service worker:', error);
    }
  });
}
