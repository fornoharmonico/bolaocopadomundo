import { motion } from 'motion/react';
import { Calendar, RefreshCw, Search, Users } from 'lucide-react';
import { useState } from 'react';
import { Aposta } from '../types';

interface ListagemPalpitesProps {
  palpites: Aposta[];
  onRefresh: () => Promise<void>;
  isLoading: boolean;
}

export default function ListagemPalpites({ palpites, onRefresh, isLoading }: ListagemPalpitesProps) {
  const [searchTerm, setSearchTerm] = useState('');

  // Formata o horário de forma amigável: Ex: Hoje às 14:32 ou 13 de Jun às 14:32
  const formatarData = (dataStr?: string) => {
    if (!dataStr) return 'Agora';
    try {
      const data = new Date(dataStr);
      const hoje = new Date();
      
      const isHoje = data.getDate() === hoje.getDate() &&
                     data.getMonth() === hoje.getMonth() &&
                     data.getFullYear() === hoje.getFullYear();

      const optionsHora: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit' };
      const horaStr = data.toLocaleTimeString('pt-BR', optionsHora);

      if (isHoje) {
        return `Hoje às ${horaStr}`;
      } else {
        const optionsData: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short' };
        const dataStrFormatted = data.toLocaleDateString('pt-BR', optionsData);
        return `${dataStrFormatted} às ${horaStr}`;
      }
    } catch {
      return 'Recentemente';
    }
  };

  // Retorna o nome amigável ocultando sobrenome por privacidade
  const ExibirNome = (aposta: Aposta) => {
    const sobrenomeCompacto = aposta.sobrenome ? `${aposta.sobrenome.charAt(0)}.` : '';
    return `${aposta.nome} ${sobrenomeCompacto}`;
  };

  // Filtrar palpites pelo termo de pesquisa (nome/apelido ou placar ex: "3x1")
  const filteredPalpites = palpites.filter(aposta => {
    const nomeAmigavel = ExibirNome(aposta).toLowerCase();
    const apelido = (aposta.apelido || '').toLowerCase();
    const placar = `${aposta.gols_brasil}x${aposta.gols_marrocos}`;
    const search = searchTerm.toLowerCase();
    return nomeAmigavel.includes(search) || apelido.includes(search) || placar.includes(search);
  });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="bg-[#0e2113] border border-green-500/20 rounded-3xl p-6 sm:p-8"
    >
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h3 className="font-display text-xl font-bold text-white flex items-center gap-2">
            <Users className="text-green-400 w-5 h-5" />
            Palpites da Galera
          </h3>
          <p className="text-xs text-gray-400 font-mono mt-1">
            Total de palpites registrados: <span className="text-yellow-400 font-bold">{palpites.length}</span>
          </p>
        </div>

        <button
          id="refresh-palpites-btn"
          onClick={onRefresh}
          disabled={isLoading}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-500/10 border border-green-500/30 text-green-400 text-xs font-mono hover:bg-green-500/20 active:scale-95 transition-all w-fit disabled:opacity-50 hover:cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          {isLoading ? 'Atualizando...' : 'Atualizar Placar'}
        </button>
      </div>

      {/* Caixa de Busca */}
      <div className="relative mb-6">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          id="search-palpites-input"
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Pesquisar por apelido, nome ou placar (ex: 3x1)..."
          className="w-full pl-10 pr-4 py-2.5 bg-[#07130b] border border-green-500/15 rounded-xl text-sm text-gray-200 placeholder-gray-500 focus:border-green-400 focus:outline-none transition-colors"
        />
      </div>

      {filteredPalpites.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed border-green-500/10 rounded-2xl bg-[#061109]/50">
          {searchTerm ? (
            <p className="text-gray-400 text-sm">Nenhum palpite para "{searchTerm}" foi encontrado.</p>
          ) : (
            <>
              <p className="text-gray-300 font-bold mb-2">Ainda não temos palpites registrados!</p>
              <p className="text-gray-500 text-xs px-4">Seja o primeiro a carimbar seu palpite para o jogaço entre Brasil e Marrocos.</p>
            </>
          )}
        </div>
      ) : (
        <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
          {filteredPalpites.map((aposta, idx) => {
            const apelidoLimpo = aposta.apelido ? aposta.apelido.trim().replace(/^@/, '') : '';
            return (
              <motion.div
                key={aposta.id || idx}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: Math.min(idx * 0.05, 0.4) }}
                className="flex items-center justify-between p-4 bg-[#08150c] border border-green-500/10 rounded-2xl hover:border-green-500/30 transition-all shadow-md hover:translate-x-1"
              >
                {/* Nome & Apelido */}
                <div className="flex items-center gap-3 w-1/2 min-w-0 pr-2">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-green-500/15 via-yellow-500/10 to-blue-500/15 border border-green-500/20 flex items-center justify-center text-sm font-black text-yellow-400 shrink-0 shadow-sm uppercase">
                    {aposta.nome.charAt(0)}
                  </div>
                  <div className="truncate">
                    <p className="text-xs font-medium text-gray-400 truncate">
                      {ExibirNome(aposta)}
                    </p>
                    {apelidoLimpo ? (
                      <p className="text-sm font-black text-yellow-300 font-mono tracking-tight leading-snug">
                        @{apelidoLimpo}
                      </p>
                    ) : (
                      <p className="text-xs font-semibold text-gray-500 font-mono italic">
                        Sem apelido
                      </p>
                    )}
                    <p className="text-[9px] text-gray-500 font-mono flex items-center gap-1 mt-0.5">
                      <Calendar className="w-2.5 h-2.5" />
                      {formatarData(aposta.criado_em)}
                    </p>
                  </div>
                </div>

                {/* Placar do Palpite */}
                <div className="flex flex-col items-center justify-center shrink-0 pr-1 select-none">
                  <span className="text-[9px] font-mono font-black text-green-400 uppercase tracking-widest mb-1">Palpite</span>
                  <div className="flex items-center justify-center gap-1.5 sm:gap-2 px-3 py-1.5 bg-[#091f10] border-2 border-green-500/25 rounded-xl shadow-inner min-w-[105px] sm:min-w-[120px]">
                    <span className="text-xs sm:text-sm">🇧🇷</span>
                    <span className="text-base sm:text-lg font-black text-yellow-300 font-display leading-none">{aposta.gols_brasil}</span>
                    <span className="text-xs text-gray-500 font-bold leading-none">x</span>
                    <span className="text-base sm:text-lg font-black text-red-400 font-display leading-none">{aposta.gols_marrocos}</span>
                    <span className="text-xs sm:text-sm">🇲🇦</span>
                  </div>
                </div>

                {/* Status / Selo Privado */}
                <div className="text-right shrink-0 hidden md:block">
                  <span className="text-[9px] bg-green-500/15 text-green-400 px-2 py-1 rounded-full font-mono border border-green-500/10 font-bold uppercase tracking-wider">
                    Confirmado
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
