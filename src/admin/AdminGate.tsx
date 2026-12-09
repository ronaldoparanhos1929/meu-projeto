import { useState, type FormEvent, type ReactNode } from 'react';

// Cole aqui o código (hash SHA-256) da sua senha. Nunca escreva a senha em si.
const SENHA_HASH = 'dff7d1ad24e683a77f6713e1bb10770ff223ed4f5b17edc0df3ddd7207c8475d';
// Nome usado para lembrar o acesso até a aba ser fechada
const CHAVE = 'admin_liberado';

// Transforma o texto digitado no mesmo tipo de código, para comparar
async function gerarHash(texto: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('');
}

// "Porteiro": só mostra o painel (children) depois da senha correta
export function AdminGate({ children }: { children: ReactNode }) {
  const [liberado, setLiberado] = useState(() => sessionStorage.getItem(CHAVE) === 'sim');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');

  if (liberado) return <>{children}</>;

  async function entrar(e: FormEvent) {
    e.preventDefault(); // impede a página de recarregar
    if ((await gerarHash(senha)) === SENHA_HASH) {
      sessionStorage.setItem(CHAVE, 'sim');
      setLiberado(true);
    } else {
      setErro('Senha incorreta.');
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <form onSubmit={entrar} className="w-full max-w-xs space-y-3 rounded-2xl bg-white p-6 shadow">
        <h1 className="text-base font-bold text-slate-900">Área administrativa</h1>
        <input
          type="password"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          placeholder="Senha"
          aria-label="Senha"
          autoFocus
          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
        />
        {erro && <p className="text-xs text-red-600">{erro}</p>}
        <button type="submit" className="w-full rounded-xl bg-slate-900 py-2 text-sm font-bold text-white">
          Entrar
        </button>
      </form>
    </div>
  );
}