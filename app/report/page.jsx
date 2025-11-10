'use client';
import dynamic from 'next/dynamic';
const ReportGenerator = dynamic(() => import('@/components/ReportGenerator'), { ssr: false });

export default function ReportPage() {
  return (
    <main className='p-6 bg-rose-50 min-h-screen'>
      <h1 className='text-2xl font-semibold text-rose-900'>Relatório de Produção e Vendas</h1>
      <p className='text-rose-700 text-sm mt-1'>Gere relatórios, gráficos e exporte para PDF/CSV.</p>
      <div className='mt-6'><ReportGenerator /></div>
    </main>
  );
}