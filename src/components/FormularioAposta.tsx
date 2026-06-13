import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { User, Phone, Trophy, CheckCircle, AlertCircle, XCircle, Plus, Minus } from 'lucide-react';
import { Aposta } from '../types';

interface FormularioApostaProps {
  onSubmit: (aposta: Aposta) => Promise<void>;
  isLoading: boolean;
}

export default function FormularioAposta({ onSubmit, isLoading }: FormularioApostaProps) {
  const [nome, setNome] = useState('');
  const [sobrenome, setSobrenome] = useState('');
  const [apelido, setApelido] = useState('');
  const [telefone, setTelefone] = useState('');
  const [golsBrasil, setGolsBrasil] = useState<string>('0');
  const [golsMarrocos, setGolsMarrocos] = useState<string>('0');
  const [errorMesssage, setErrorMessage] = useState('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  // Máscara para Telefone: (XX) XXXXX-XXXX
  const handleTelefoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, ''); // Remove tudo que não for número

    if (value.length > 11) {
      value = value.slice(0, 11);
    }

    if (value.length > 6) {
      value = `(${value.slice(0, 2)}) ${value.slice(2, 7)}-${value.slice(7, 11)}`;
    } else if (value.length > 2) {
      value = `(${value.slice(0, 2)}) ${value.slice(2)}`;
    } else if (value.length > 0) {
      value = `(${value}`;
    }

    setTelefone(value);
  };

  const handleNumericInput = (val: string, setter: (v: string) => void) => {
    const numeric = val.replace(/\D/g, '');
    setter(numeric === '' ? '' : Math.min(parseInt(numeric), 99).toString());
  };

  const adjustGols = (team: 'brasil' | 'marrocos', amount: number) => {
    if (team === 'brasil') {
      const current = golsBrasil === '' ? 0 : parseInt(golsBrasil);
      const nextVal = Math.max(0, Math.min(99, current + amount));
      setGolsBrasil(nextVal.toString());
    } else {
      const current = golsMarrocos === '' ? 0 : parseInt(golsMarrocos);
      const nextVal = Math.max(0, Math.min(99, current + amount));
      setGolsMarrocos(nextVal.toString());
    }
  };

  const handlePreSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!nome.trim()) {
      setErrorMessage('Por favor, informe seu Nome.');
      return;
    }
    if (!sobrenome.trim()) {
      setErrorMessage('Por favor, informe seu Sobrenome.');
      return;
    }
    if (!telefone.trim() || telefone.length < 14) {
      setErrorMessage('Por favor, informe um Telefone válido com DDD.');
      return;
    }
    if (golsBrasil === '' || golsMarrocos === '') {
      setErrorMessage('Por favor, preencha o placar do jogo.');
      return;
    }

    // Se passou na validação, abre o popup de confirmação
    setShowConfirmModal(true);
  };

  const handleConfirmAndSubmit = async () => {
    setShowConfirmModal(false);
    
    const apostaData: Aposta = {
      nome: nameTrimmed(),
      sobrenome: sobrenomeTrimmed(),
      apelido: apelido.trim() || undefined,
      telefone: telefone.trim(),
      gols_brasil: parseInt(golsBrasil),
      gols_marrocos: parseInt(golsMarrocos),
    };

    try {
      await onSubmit(apostaData);
    } catch (err: any) {
      setErrorMessage(err.message || 'Falha ao processar palpite. Verifique sua conexão.');
    }
  };

  const nameTrimmed = () => nome.trim();
  const sobrenomeTrimmed = () => sobrenome.trim();

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="bg-[#0f2415] border-2 border-green-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden"
      >
        {/* Detalhe de fundo festivo */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <h3 className="font-display text-2xl font-bold text-center text-white mb-6 flex items-center justify-center gap-2">
          <Trophy className="text-yellow-400 w-6 h-6 animate-pulse" />
          Faça o seu Palpite
        </h3>

        <form onSubmit={handlePreSubmit} className="space-y-6">
          {/* Placar de Jogo Clássico */}
          <div className="bg-[#08150c] p-5 rounded-2xl border border-green-500/20">
            <p className="text-xs font-mono text-center text-green-400 uppercase tracking-widest mb-4">PLACAR REALISTA</p>
            
            <div className="flex flex-col sm:flex-row items-center justify-around gap-4 sm:gap-6 py-2">
              {/* Brasil */}
              <div className="flex flex-col items-center gap-2">
                <div className="flex flex-col items-center">
                  <span className="text-3xl mb-1 filter drop-shadow">🇧🇷</span>
                  <span className="text-sm font-bold text-gray-200 text-center">Brasil</span>
                  <span className="text-[10px] text-green-400 font-medium">Mandante</span>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <button
                    type="button"
                    onClick={() => adjustGols('brasil', -1)}
                    disabled={isLoading}
                    className="w-9 h-9 rounded-lg bg-[#0a1e10] border border-yellow-500/30 hover:border-yellow-400 text-yellow-400 font-bold flex items-center justify-center transition-all select-none hover:bg-yellow-500/10 active:scale-90 cursor-pointer disabled:opacity-50"
                    title="Diminuir gol do Brasil"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <input
                    id="gols-brasil-input"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={golsBrasil}
                    onChange={(e) => handleNumericInput(e.target.value, setGolsBrasil)}
                    className="w-12 h-12 bg-[#0a1e10] border-2 border-yellow-500/50 text-center text-2.5xl font-bold text-yellow-300 rounded-xl focus:border-green-400 focus:outline-none transition-all focus:ring-2 focus:ring-yellow-400/20"
                    placeholder="0"
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => adjustGols('brasil', 1)}
                    disabled={isLoading}
                    className="w-9 h-9 rounded-lg bg-[#0a1e10] border border-yellow-500/30 hover:border-yellow-400 text-yellow-400 font-bold flex items-center justify-center transition-all select-none hover:bg-yellow-500/10 active:scale-90 cursor-pointer disabled:opacity-50"
                    title="Aumentar gol do Brasil"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Vs */}
              <div className="text-center font-display text-gray-400 font-bold text-lg sm:self-center">x</div>

              {/* Marrocos */}
              <div className="flex flex-col items-center gap-2">
                <div className="flex flex-col items-center">
                  <span className="text-3xl mb-1 filter drop-shadow">🇲🇦</span>
                  <span className="text-sm font-bold text-gray-200 text-center">Marrocos</span>
                  <span className="text-[10px] text-red-400 font-medium">Visitante</span>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <button
                    type="button"
                    onClick={() => adjustGols('marrocos', -1)}
                    disabled={isLoading}
                    className="w-9 h-9 rounded-lg bg-[#0a1e10] border border-[#c2272d]/30 hover:border-red-400 text-red-400 font-bold flex items-center justify-center transition-all select-none hover:bg-red-500/10 active:scale-90 cursor-pointer disabled:opacity-50"
                    title="Diminuir gol de Marrocos"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <input
                    id="gols-marrocos-input"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={golsMarrocos}
                    onChange={(e) => handleNumericInput(e.target.value, setGolsMarrocos)}
                    className="w-12 h-12 bg-[#0a1e10] border-2 border-[#c2272d]/50 text-center text-2.5xl font-bold text-red-200 rounded-xl focus:border-red-400 focus:outline-none transition-all focus:ring-2 focus:ring-red-500/20"
                    placeholder="0"
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => adjustGols('marrocos', 1)}
                    disabled={isLoading}
                    className="w-9 h-9 rounded-lg bg-[#0a1e10] border border-[#c2272d]/30 hover:border-red-400 text-red-400 font-bold flex items-center justify-center transition-all select-none hover:bg-red-500/10 active:scale-90 cursor-pointer disabled:opacity-50"
                    title="Aumentar gol de Marrocos"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Informações Pessoais */}
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="nome-input" className="block text-xs font-mono font-medium text-gray-400 uppercase tracking-wider mb-2">
                  Nome *
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-green-500/70" />
                  <input
                    id="nome-input"
                    type="text"
                    required
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-[#08150c] border border-green-500/20 rounded-xl text-white placeholder-gray-500 focus:border-yellow-400 focus:outline-none transition-colors"
                    placeholder="Seu nome"
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="sobrenome-input" className="block text-xs font-mono font-medium text-gray-400 uppercase tracking-wider mb-2">
                  Sobrenome *
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-green-500/70" />
                  <input
                    id="sobrenome-input"
                    type="text"
                    required
                    value={sobrenome}
                    onChange={(e) => setSobrenome(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-[#08150c] border border-green-500/20 rounded-xl text-white placeholder-gray-500 focus:border-yellow-400 focus:outline-none transition-colors"
                    placeholder="Seu sobrenome"
                    disabled={isLoading}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="apelido-input" className="block text-xs font-mono font-medium text-gray-400 uppercase tracking-wider mb-2">
                  Apelido <span className="text-gray-500 text-[10px]">(Exibido no painel)</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-green-500/70 font-semibold text-sm">@</span>
                  <input
                    id="apelido-input"
                    type="text"
                    value={apelido}
                    onChange={(e) => setApelido(e.target.value)}
                    className="w-full pl-8 pr-4 py-3 bg-[#08150c] border border-green-500/20 rounded-xl text-white placeholder-gray-500 focus:border-yellow-400 focus:outline-none transition-colors"
                    placeholder="Ex: Bruninho"
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="telefone-input" className="block text-xs font-mono font-medium text-gray-400 uppercase tracking-wider mb-2">
                  WhatsApp / Telefone *
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-green-500/70" />
                  <input
                    id="telefone-input"
                    type="tel"
                    required
                    value={telefone}
                    onChange={handleTelefoneChange}
                    className="w-full pl-10 pr-4 py-3 bg-[#08150c] border border-green-500/20 rounded-xl text-white placeholder-gray-500 focus:border-yellow-400 focus:outline-none transition-colors"
                    placeholder="(00) 00000-0000"
                    disabled={isLoading}
                  />
                </div>
              </div>
            </div>
          </div>

          {errorMesssage && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="p-3 bg-red-500/10 border border-red-500/30 text-red-200 text-sm rounded-xl text-center font-medium"
            >
              {errorMesssage}
            </motion.div>
          )}

          <button
            id="submit-palpite-btn"
            type="submit"
            disabled={isLoading}
            className="relative w-full py-4 px-6 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 disabled:from-green-800 disabled:to-green-905 disabled:text-gray-400 text-dark-blue font-bold text-center text-lg rounded-2xl shadow-lg hover:shadow-green-500/20 active:scale-95 transition-all flex items-center justify-center gap-2 overflow-hidden border-b-4 border-green-700 hover:border-green-800 cursor-pointer"
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 border-2 border-dark-blue border-t-transparent rounded-full animate-spin"></span>
                Carregando palpite...
              </div>
            ) : (
              <span className="flex items-center gap-2 text-white">
                Enviar Meu Palpite ⚽
              </span>
            )}
          </button>
        </form>
      </motion.div>

      {/* Pop up / Modal de confirmação de dados */}
      <AnimatePresence>
        {showConfirmModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-neutral-950/85 backdrop-blur-md z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-[#0f2415] border-2 border-yellow-500/40 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl p-6 sm:p-8 space-y-6"
            >
              <div className="text-center">
                <div className="mx-auto w-12 h-12 rounded-full bg-yellow-500/10 border border-yellow-500/30 flex items-center justify-center mb-3">
                  <AlertCircle className="w-6 h-6 text-yellow-400" />
                </div>
                <h4 className="font-display font-black text-white text-xl uppercase tracking-tight">
                  Confira se tá tudo certo!
                </h4>
                <p className="text-xs text-gray-400 mt-1">
                  Revise seu palpite e dados antes de registrar sua aposta oficial no bolão.
                </p>
              </div>

              {/* Detalhe do Placar no Modal */}
              <div className="bg-[#08150c] p-4 rounded-2xl border border-green-500/20 flex items-center justify-around">
                <div className="text-center">
                  <span className="text-2xl block">🇧🇷</span>
                  <span className="text-xs font-bold text-gray-300">Brasil</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-3xl font-black text-yellow-400 font-display">{golsBrasil}</span>
                  <span className="text-sm text-gray-500 font-mono">X</span>
                  <span className="text-3xl font-black text-red-400 font-display">{golsMarrocos}</span>
                </div>
                <div className="text-center">
                  <span className="text-2xl block">🇲🇦</span>
                  <span className="text-xs font-bold text-gray-300">Marrocos</span>
                </div>
              </div>

              {/* Informações detalhadas */}
              <div className="space-y-2.5 bg-[#08150c] p-4 rounded-2xl border border-green-500/10 text-xs">
                <div className="flex justify-between border-b border-green-500/5 pb-2">
                  <span className="text-gray-400">Nome do Apostador:</span>
                  <span className="font-bold text-white">{nome} {sobrenome}</span>
                </div>
                <div className="flex justify-between border-b border-green-500/5 pb-2">
                  <span className="text-gray-400">Apelido (exibido no painel):</span>
                  <span className="font-bold text-yellow-300">@{apelido.trim() || 'Sem apelido'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">WhatsApp de Contato:</span>
                  <span className="font-mono font-bold text-green-400">{telefone}</span>
                </div>
              </div>

              {/* Botões do Popup */}
              <div className="flex flex-col gap-2">
                <button
                  id="confirm-submit-modal-btn"
                  onClick={handleConfirmAndSubmit}
                  className="w-full py-3.5 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-[#0c1a10] font-black rounded-xl text-sm transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <CheckCircle className="w-4 h-4" />
                  Confirmar e Registrar Palpite!
                </button>

                <button
                  id="cancel-modal-btn"
                  onClick={() => setShowConfirmModal(false)}
                  className="w-full py-3.5 bg-[#08150c] border border-gray-700 hover:border-gray-500 text-gray-300 font-semibold rounded-xl text-xs transition-colors cursor-pointer"
                >
                  Voltar e Corrigir Placar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
