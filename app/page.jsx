'use client';
import { useEffect, useMemo, useState } from 'react';
import Game from '@/components/Game';

const PRODUTOS_BASE = [
  { id: 1, nome: 'Lavanda', preco: 12, quantidade: 30, icon: '🧼' },
  { id: 2, nome: 'Rosas', preco: 10, quantidade: 25, icon: '🌸' },
  { id: 3, nome: 'Ervas', preco: 15, quantidade: 20, icon: '🌿' }
];

export default function Home() {
  const [produtos, setProdutos] = useState([]);
  const [valorTotal, setValorTotal] = useState(0);
  const [jogo, setJogo] = useState(null); // { preco, quantidade } when active

  useEffect(() => {
    // Load from localStorage if exists
    const saved = typeof window !== 'undefined' ? localStorage.getItem('origens-estoque') : null;
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setProdutos(parsed);
        return;
      } catch {}
    }
    setProdutos(PRODUTOS_BASE);
  }, []);

  useEffect(() => {
    const total = produtos.reduce((a, p) => a + p.preco * p.quantidade, 0);
    setValorTotal(total);
    if (typeof window !== 'undefined' && produtos.length) {
      localStorage.setItem('origens-estoque', JSON.stringify(produtos));
    }
  }, [produtos]);

  function alterarQuantidade(id, delta) {
    setProdutos(prev => prev.map(p => p.id === id ? { ...p, quantidade: Math.max(0, p.quantidade + delta) } : p));
  }

  function promptQuantidade(msg) {
    const txt = window.prompt(msg);
    if (!txt) return null;
    const n = Number(txt.replace(',', '.'));
    if (!Number.isFinite(n) || n <= 0) return null;
    return Math.floor(n);
  }

  function fazer(id) {
    const prod = produtos.find(p => p.id === id);
    const q = promptQuantidade(`Quantos sabonetes de ${prod.nome} foram feitos?`);
    if (!q) return;
    alterarQuantidade(id, q);
    // Start game with preco*quantidade just done
    setJogo({ preco: prod.preco, quantidade: q });
  }

  function vender(id) {
    const prod = produtos.find(p => p.id === id);
    const q = promptQuantidade(`Quantos sabonetes de ${prod.nome} foram vendidos?`);
    if (!q) return;
    alterarQuantidade(id, -q);
    setJogo({ preco: prod.preco, quantidade: q });
  }

  return (
    <main className="p-6 space-y-6">
      <header className="rounded-2xl p-5 shadow-sm border border-rose-100 bg-white/70">
        <h1 className="text-3xl font-semibold text-rose-900">Origens Essenciais</h1>
        <p className="mt-1 text-rose-700">Controle de Estoque de Sabonetes</p>
        <p className="mt-2 text-sm text-rose-800 font-medium">
          Valor total do estoque: R$ {valorTotal.toFixed(2)}
        </p>
      </header>

      <section className="rounded-2xl p-5 shadow-sm border border-rose-100 bg-white/80">
        <h2 className="text-xl font-medium mb-3">Estoque Atual</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {produtos.map(p => (
            <div key={p.id} className="flex items-center justify-between p-4 rounded-xl border border-rose-100 bg-white shadow-sm">
              <div className="flex items-center gap-3">
                <div className="text-3xl">{p.icon}</div>
                <div>
                  <div className="font-medium">{p.nome}</div>
                  <div className="text-sm text-rose-700">Qtd: {p.quantidade} • Preço: R$ {p.preco.toFixed(2)}</div>
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => fazer(p.id)} className="px-3 py-2 rounded-lg bg-rose-200 border border-rose-300 hover:bg-rose-300 transition">Fazer</button>
                <button onClick={() => vender(p.id)} className="px-3 py-2 rounded-lg bg-rose-200 border border-rose-300 hover:bg-rose-300 transition">Vender</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="text-center">
        <a href="/report" className="inline-block px-4 py-2 bg-rose-300 rounded-lg border border-rose-400 hover:bg-rose-400 transition">
          📊 Ir para Relatórios
        </a>
      </div>

      {jogo && (
        <Game
          preco={jogo.preco}
          quantidade={jogo.quantidade}
          onClose={() => setJogo(null)}
        />
      )}
    </main>
  );
}
