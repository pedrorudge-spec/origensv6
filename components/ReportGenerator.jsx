'use client';
import { useRef, useState } from 'react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import html2canvas from 'html2canvas';
import { BarChart, Bar, PieChart, Pie, Cell, Tooltip, XAxis, YAxis, ResponsiveContainer, Legend } from 'recharts';

const DADOS = [
  { data: '2025-11-01', feitos: 20, vendidos: 10, valor: 120 },
  { data: '2025-11-03', feitos: 30, vendidos: 15, valor: 180 },
  { data: '2025-11-05', feitos: 25, vendidos: 20, valor: 240 }
];
const COLORS = ['#f8cdd1', '#f3b8bf', '#e67a8a'];

export default function ReportGenerator() {
  const [inicio, setInicio] = useState('');
  const [fim, setFim] = useState('');
  const [filtrado, setFiltrado] = useState([]);

  const barRef = useRef(null);
  const pieRef = useRef(null);

  const gerarRelatorio = () => {
    const inicioDate = new Date(inicio);
    const fimDate = new Date(fim);
    const resultado = DADOS.filter(r => {
      const d = new Date(r.data);
      return d >= inicioDate && d <= fimDate;
    });
    setFiltrado(resultado);
  };

  const totalFeitos = filtrado.reduce((a, r) => a + r.feitos, 0);
  const totalVendidos = filtrado.reduce((a, r) => a + r.vendidos, 0);
  const totalValor = filtrado.reduce((a, r) => a + r.valor, 0);

  const exportarCSV = () => {
    const linhas = [
      ['Data', 'Feitos', 'Vendidos', 'Valor'],
      ...filtrado.map(r => [r.data, r.feitos, r.vendidos, `R$ ${r.valor.toFixed(2)}`]),
      ['', 'Totais', `${totalFeitos}/${totalVendidos}`, `R$ ${totalValor.toFixed(2)}`]
    ];
    const csv = linhas.map(l => l.join(';')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'relatorio_sabonetes.csv';
    a.click();
  };

  const exportarPDF = async () => {
    const doc = new jsPDF();
    // Título
    doc.text('Relatório de Produção e Vendas — Origens Essenciais', 14, 15);
    const periodo = (inicio && fim) ? `Período: ${inicio} a ${fim}` : 'Período: (não informado)';
    doc.text(periodo, 14, 23);
    // Tabela
    (doc).autoTable({ head: [['Data', 'Feitos', 'Vendidos', 'Valor']],
      body: filtrado.map(r => [r.data, r.feitos, r.vendidos, 'R$ ' + r.valor.toFixed(2)]),
      startY: 28
    });
    let y = (doc).lastAutoTable.finalY + 8;

    // Gráfico de Barras -> canvas
    if (barRef.current) {
      const canvas = await html2canvas(barRef.current);
      const imgData = canvas.toDataURL('image/png');
      const pageWidth = doc.internal.pageSize.getWidth();
      const imgWidth = pageWidth - 28; // margem
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      doc.addImage(imgData, 'PNG', 14, y, imgWidth, imgHeight);
      y += imgHeight + 8;
    }

    // Gráfico de Pizza -> canvas
    if (pieRef.current) {
      const canvas = await html2canvas(pieRef.current);
      const imgData = canvas.toDataURL('image/png');
      const pageWidth = doc.internal.pageSize.getWidth();
      const imgWidth = pageWidth - 28;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      if (y + imgHeight > doc.internal.pageSize.getHeight() - 20) {
        doc.addPage();
        y = 20;
      }
      doc.addImage(imgData, 'PNG', 14, y, imgWidth, imgHeight);
      y += imgHeight + 8;
    }

    // Totais
    if (y > doc.internal.pageSize.getHeight() - 20) {
      doc.addPage();
      y = 20;
    }
    doc.text(`Totais: Feitos ${totalFeitos} | Vendidos ${totalVendidos} | Valor R$ ${totalValor.toFixed(2)}`, 14, y);
    doc.save('relatorio_sabonetes.pdf');
  };

  return (
    <div className='bg-white p-5 rounded-2xl shadow space-y-4'>
      <div className='flex flex-col sm:flex-row gap-3'>
        <input type='date' value={inicio} onChange={e => setInicio(e.target.value)} className='border rounded-lg p-2 w-full sm:w-1/2' />
        <input type='date' value={fim} onChange={e => setFim(e.target.value)} className='border rounded-lg p-2 w-full sm:w-1/2' />
        <button onClick={gerarRelatorio} className='px-4 py-2 bg-rose-300 rounded-lg border border-rose-400 hover:bg-rose-400 transition'>Gerar</button>
      </div>

      {filtrado.length > 0 && (
        <>
          <div className='space-y-2 text-sm'>
            <p><b>Total Feitos:</b> {totalFeitos}</p>
            <p><b>Total Vendidos:</b> {totalVendidos}</p>
            <p><b>Valor Arrecadado:</b> R$ {totalValor.toFixed(2)}</p>
          </div>

          <div className='flex gap-2'>
            <button onClick={exportarPDF} className='px-3 py-2 bg-rose-200 rounded-lg border border-rose-300 hover:bg-rose-300 transition'>Exportar PDF</button>
            <button onClick={exportarCSV} className='px-3 py-2 bg-rose-200 rounded-lg border border-rose-300 hover:bg-rose-300 transition'>Exportar CSV</button>
          </div>

          <div className='mt-6 space-y-6'>
            <div ref={barRef} className='w-full h-[300px]'>
              <ResponsiveContainer width='100%' height='100%'>
                <BarChart data={filtrado}>
                  <XAxis dataKey='data' /><YAxis /><Tooltip /><Legend />
                  <Bar dataKey='feitos' fill='#f8cdd1' name='Feitos' />
                  <Bar dataKey='vendidos' fill='#f3b8bf' name='Vendidos' />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div ref={pieRef} className='w-full h-[250px]'>
              <ResponsiveContainer width='100%' height='100%'>
                <PieChart>
                  <Pie data={[{ name: 'Arrecadado', value: totalValor }, { name: 'Vendido', value: totalVendidos * 10 }]}
                       dataKey='value' nameKey='name' outerRadius={80} label>
                    {COLORS.map((c, i) => (<Cell key={i} fill={c} />))}
                  </Pie>
                  <Tooltip /><Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </div>
  );
}