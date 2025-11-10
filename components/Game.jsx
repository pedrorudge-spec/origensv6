'use client';
import { useEffect, useRef, useState } from 'react';

/**
 * Props:
 *  - preco (number)
 *  - quantidade (number)
 *  - onClose(): void  // called when game ends (correct)
 */
export default function Game({ preco, quantidade, onClose }) {
  const [resposta, setResposta] = useState('');
  const [feedback, setFeedback] = useState(null);
  const correct = preco * quantidade;

  // Simple WebAudio applause-like noise burst
  const audioCtxRef = useRef(null);
  function playApplause() {
    if (!audioCtxRef.current) audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    const ctx = audioCtxRef.current;
    const duration = 0.4;
    const buffer = ctx.createBuffer(1, ctx.sampleRate * duration, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    // white noise burst shaped to resemble clap cluster
    for (let i = 0; i < data.length; i++) {
      const t = i / ctx.sampleRate;
      const env = Math.exp(-8 * t) * (1 + 0.3 * Math.sin(2 * Math.PI * 30 * t));
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.6, ctx.currentTime);
    src.connect(gain).connect(ctx.destination);
    src.start();
  }

  function playTryAgain() {
    if (!audioCtxRef.current) audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    const ctx = audioCtxRef.current;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, ctx.currentTime);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.25);
    osc.stop(ctx.currentTime + 0.25);
  }

  function verificar(e) {
    e.preventDefault();
    const val = Number(resposta.replace(',', '.'));
    if (Number.isFinite(val) && Math.abs(val - correct) < 0.0001) {
      setFeedback('ok');
      playApplause();
      setTimeout(() => {
        onClose?.();
      }, 700);
    } else {
      setFeedback('err');
      playTryAgain();
    }
  }

  useEffect(() => {
    setFeedback(null);
    setResposta('');
  }, [preco, quantidade]);

  return (
    <div className="mt-4 rounded-2xl p-4 border border-rose-200 bg-white shadow-sm">
      <h3 className="text-lg font-medium text-rose-900">Jogo: Quanto é o preço × a quantidade?</h3>
      <p className="text-rose-700 mt-1">R$ {preco.toFixed(2)} × {quantidade} = ?</p>

      <form onSubmit={verificar} className="flex gap-2 mt-3">
        <input
          inputMode="decimal"
          value={resposta}
          onChange={(e) => setResposta(e.target.value)}
          placeholder="Digite o valor"
          className="border rounded-lg p-2 w-40"
          aria-label="Resposta do valor total"
        />
        <button className="px-4 py-2 rounded-lg bg-rose-300 border border-rose-400 hover:bg-rose-400 transition" type="submit">
          Responder
        </button>
      </form>

      {feedback === 'ok' && (
        <p className="mt-2 text-green-700 font-medium">🎉 Parabéns!</p>
      )}
      {feedback === 'err' && (
        <p className="mt-2 text-rose-700 font-medium">Vamos tentar novamente 🙂</p>
      )}
    </div>
  );
}
