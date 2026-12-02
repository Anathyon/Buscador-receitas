import { Component, type ErrorInfo, type ReactNode } from 'react';
import { messages } from '../../lib/i18n';
import { useLanguageStore } from '../../store/useLanguageStore';

interface State {
  error: Error | null;
}

/** Última linha de defesa: evita tela branca em erros inesperados de renderização. */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Erro de renderização:', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    // Fora do IntlProvider: lê as mensagens direto do store.
    const t = messages[useLanguageStore.getState().locale];
    return (
      <div
        role="alert"
        className="flex min-h-screen flex-col items-center justify-center gap-4 bg-page p-6 text-center text-ink"
      >
        <h1 className="text-3xl font-black">{t['error.title']}</h1>
        <p className="max-w-md text-muted">{t['error.description']}</p>
        <button className="btn btn-primary" onClick={() => window.location.reload()}>
          {t['error.reload']}
        </button>
      </div>
    );
  }
}
