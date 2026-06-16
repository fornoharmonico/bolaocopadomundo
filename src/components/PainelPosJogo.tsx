import { motion } from 'motion/react';
import { Trophy, Copy, Check, Gift, Heart, ArrowRight, UserCheck, AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { Aposta } from '../types';

interface PainelPosJogoProps {
  palpites: Aposta[];
  pixGanhador?: string;
  onOpenSimulacao?: () => void;
}

export default function PainelPosJogo({ 
  palpites, 
  pixGanhador = "32999974757",
  onOpenSimulacao
}: PainelPosJogoProps) {
  const [copied, setCopied] = useState(false);

  // Filtra palpiteiros que acertaram o placar oficial de 1 x 1
  const acertadores = palpites.filter(
    (p) => p.gols_brasil === 1 && p.gols_marrocos === 1
  );

  const handleCopyPix = () => {
    navigator.clipboard.writeText(pixGanhador);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const ExibirNome = (aposta: Aposta) => {
    return `${aposta.nome} ${aposta.sobrenome.charAt(0)}.`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-[#0f2415] border-2 border-yellow-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden space-y-6"
    >
      {/* Detalhe estético de pós-jogo vitorioso */}
      <div className="absolute top-0 right-0 w-36 h-36 bg-yellow-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-36 h-36 bg-green-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Cabeçalho do Pós-Jogo */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 font-mono text-[10px] sm:text-xs rounded-full uppercase tracking-widest font-black shadow-inner animate-pulse">
          <Trophy className="w-4 h-4 text-yellow-400" />
          Bolão Encerrado
        </div>
        <h3 className="font-display text-2.5xl sm:text-3xl font-black text-white italic uppercase tracking-tight">
          Pós-Jogo & Premiação
        </h3>
        <p className="text-xs text-gray-400 max-w-sm mx-auto">
          O primeiro jogo da primeira fase terminou! Confira o resultado final, acerte as contas do bolão e celebre a solidariedade.
        </p>
      </div>

      {/* Caixa do Placar Final */}
      <div className="bg-[#07130b] border-2 border-green-500/30 rounded-2xl p-4 text-center relative overflow-hidden">
        <span className="absolute top-1 left-2 text-[8px] font-mono font-black text-green-500/60 uppercase tracking-widest select-none">Placar do Jogo</span>
        <div className="flex items-center justify-center gap-4 py-2">
          <div className="text-center min-w-[70px]">
            <span className="text-2.5xl block">🇧🇷</span>
            <span className="text-xs font-black text-gray-300">Brasil</span>
          </div>
          <div className="flex items-center gap-3 bg-[#0a1e10] px-4 py-1.5 rounded-xl border border-green-500/20">
            <span className="text-3xl font-black text-yellow-300 font-display">1</span>
            <span className="text-gray-500 font-mono text-sm">X</span>
            <span className="text-3xl font-black text-red-400 font-display">1</span>
          </div>
          <div className="text-center min-w-[70px]">
            <span className="text-2.5xl block">🇲🇦</span>
            <span className="text-xs font-black text-gray-300">Marrocos</span>
          </div>
        </div>
      </div>

      {/* Destaque PIX para o Ganhador */}
      <div className="bg-gradient-to-r from-[#142e1b] to-[#0d1f12] border-2 border-yellow-500/50 rounded-2xl p-5 space-y-4 shadow-xl">
        <div className="flex items-start gap-3">
          <div className="p-2 sm:p-2.5 rounded-xl bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 shrink-0">
            <Gift className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="space-y-0.5">
            <h4 className="text-sm font-black text-white uppercase tracking-wider font-display">PIX do Ganhador do Bolão</h4>
            <p className="text-[11px] text-gray-300">
              Para envio das premiações ou repasse de recursos do Bolão do Refúgio Bichinho, utilize a chave PIX do ganhador abaixo:
            </p>
          </div>
        </div>

        {/* Chave Pix para Copiar */}
        <div className="space-y-2.5">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="flex-grow relative">
              <input
                id="pix-ganhador-input"
                type="text"
                readOnly
                value={pixGanhador}
                className="w-full pl-4 pr-10 py-3 bg-[#061109] border border-yellow-500/25 focus:border-yellow-400 rounded-xl text-yellow-300 text-sm font-mono text-center focus:outline-none select-all font-black transition-all"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[9px] font-mono text-gray-500 uppercase font-bold">Celular</span>
            </div>
            
            <button
              id="copy-pix-ganhador-btn"
              type="button"
              onClick={handleCopyPix}
              className="px-5 py-3 bg-yellow-500 hover:bg-yellow-400 active:scale-95 transition-all text-neutral-950 font-black rounded-xl flex items-center justify-center gap-1.5 text-xs shrink-0 cursor-pointer shadow-md"
            >
              {copied ? <Check className="w-4 h-4 text-neutral-900" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copiada!' : 'Copiar PIX'}
            </button>
          </div>

          <div className="text-center font-mono text-[11px] text-yellow-400/90 bg-[#061109]/60 py-2 px-3 rounded-xl border border-yellow-500/10">
            <p className="font-extrabold uppercase tracking-wider">Wilson Altair Bernardo</p>
            <p className="text-[10px] text-gray-400">Pagseguro Internet IP S.A.</p>
          </div>
        </div>

        {/* Alerta de Contato Solidário */}
        <div className="flex items-start gap-2 text-[10px] text-gray-400 font-mono leading-relaxed bg-[#061109]/40 p-2.5 rounded-xl border border-green-500/5">
          <AlertCircle className="w-3.5 h-3.5 text-yellow-500 shrink-0 mt-0.5" />
          <span>
            Se você não acertou o placar final e não é o ganhador, faça o pix para o ganhador.
          </span>
        </div>
      </div>

      {/* Caixa de Acertadores Oficiais */}
      <div className="space-y-3">
        <h4 className="text-xs font-mono font-black text-green-400 uppercase tracking-widest flex items-center gap-1.5">
          <UserCheck className="w-4 h-4 text-yellow-400" />
          Acertadores da Galera ({acertadores.length})
        </h4>

        {acertadores.length === 0 ? (
          <div className="py-6 text-center border border-dashed border-green-500/10 rounded-xl bg-[#061109]/30">
            <p className="text-xs text-gray-500 font-mono">
              Não foram encontrados palpites locais exatos de 1 x 1 ainda.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[160px] overflow-y-auto pr-1">
            {acertadores.map((aposta, idx) => (
              <div 
                key={aposta.id || idx}
                className="flex items-center gap-2.5 p-2.5 bg-[#08150c] border border-yellow-500/20 rounded-xl shadow-sm"
              >
                <div className="w-6.5 h-6.5 rounded-full bg-yellow-500/10 border border-yellow-500/30 text-[10px] text-yellow-300 font-bold flex items-center justify-center">
                  🏆
                </div>
                <div className="min-w-0 flex-grow">
                  <p className="text-[11px] font-bold text-gray-200 truncate">{ExibirNome(aposta)}</p>
                  {aposta.apelido && (
                    <p className="text-[10px] font-mono text-yellow-400 font-medium truncate">@{aposta.apelido.replace(/^@/, '')}</p>
                  )}
                </div>
                <div className="text-[10px] font-bold text-yellow-300 bg-yellow-500/10 px-2 py-0.5 rounded-full border border-yellow-500/10 whitespace-nowrap">
                  1x1
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Institucional Solidário */}
      <div className="pt-3 border-t border-green-500/10 flex flex-col sm:flex-row gap-3 items-center justify-center text-[11px] text-gray-400 font-mono">
        <span className="flex items-center gap-1">
          <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500 animate-pulse" />
          Refúgio Bichinho
        </span>
      </div>
    </motion.div>
  );
}
