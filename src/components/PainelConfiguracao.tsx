import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Database, X, Check, AlertCircle, HelpCircle } from 'lucide-react';
import { SupabaseConfig } from '../types';

interface PainelConfiguracaoProps {
  isOpen: boolean;
  onClose: () => void;
  config: SupabaseConfig;
  onSave: (newConfig: SupabaseConfig) => void;
  isConnected: boolean;
  isTesting: boolean;
  onTestConnection: () => Promise<boolean>;
}

export default function PainelConfiguracao({
  isOpen,
  onClose,
  config,
  onSave,
  isConnected,
  isTesting,
  onTestConnection,
}: PainelConfiguracaoProps) {
  const [url, setUrl] = useState(config.url);
  const [anonKey, setAnonKey] = useState(config.anonKey);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [testResult, setTestResult] = useState<'not-tested' | 'success' | 'error'>('not-tested');

  const handleSave = () => {
    onSave({ url: url.trim(), anonKey: anonKey.trim() });
    setSaveStatus('success');
    setTimeout(() => {
      setSaveStatus('idle');
    }, 2000);
  };

  const handleTest = async () => {
    setTestResult('not-tested');
    const ok = await onTestConnection();
    setTestResult(ok ? 'success' : 'error');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-neutral-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.95, y: 15 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 15 }}
            className="bg-[#0f2415] border border-green-500/30 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl"
          >
            {/* Header */}
            <div className="p-6 border-b border-green-500/10 flex justify-between items-center bg-[#09180e]">
              <h3 className="font-display font-bold text-white flex items-center gap-2">
                <Database className="w-5 h-5 text-yellow-500" />
                Configurar Base de Dados Supabase
              </h3>
              <button
                id="close-config-btn"
                onClick={onClose}
                className="p-1 text-gray-400 hover:text-white rounded-lg hover:bg-green-500/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4">
              <p className="text-xs text-gray-300 leading-relaxed">
                Insira as chaves do seu projeto do <strong className="text-green-400">Supabase</strong> para sincronizar as apostas reais de todos os usuários.
              </p>

              <div>
                <label className="block text-xs font-mono font-medium text-gray-400 uppercase tracking-wider mb-2">
                  SUPABASE_URL
                </label>
                <input
                  id="supabase-url-config"
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://xxxxxxxxx.supabase.co"
                  className="w-full px-3 py-2 bg-[#08150c] border border-green-500/20 rounded-xl text-xs font-mono text-gray-300 placeholder-gray-600 focus:border-yellow-400 focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-medium text-gray-400 uppercase tracking-wider mb-2">
                  SUPABASE_ANON_KEY (Public Key)
                </label>
                <textarea
                  id="supabase-key-config"
                  value={anonKey}
                  onChange={(e) => setAnonKey(e.target.value)}
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                  rows={3}
                  className="w-full px-3 py-2 bg-[#08150c] border border-green-500/20 rounded-xl text-xs font-mono text-gray-300 placeholder-gray-600 focus:border-yellow-400 focus:outline-none transition-colors resize-none"
                />
              </div>

              {/* Status Indicator */}
              <div className="flex items-center justify-between p-3 bg-green-500/5 rounded-xl border border-green-500/10 text-xs">
                <span className="text-gray-400">Status da conexão:</span>
                <span className={`font-bold uppercase tracking-wider font-mono px-2 py-0.5 rounded ${isConnected ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                  {isConnected ? 'Conectado Real' : 'Local / Offline'}
                </span>
              </div>

              {testResult === 'error' && (
                <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-200 text-xs rounded-xl flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-400 mt-0.5" />
                  <div>
                    <strong className="block text-red-300 font-bold mb-0.5">Falha de Conexão!</strong>
                    Verifique as chaves ou se a tabela <code className="bg-[#000]/30 px-1 py-0.5 rounded text-white overflow-x-auto text-[10px]">apostas</code> foi criada no Supabase conforme o Guia.
                  </div>
                </div>
              )}

              {testResult === 'success' && (
                <div className="p-3 bg-green-500/10 border border-green-500/30 text-green-200 text-xs rounded-xl flex items-start gap-2">
                  <Check className="w-4 h-4 shrink-0 text-green-400 mt-0.5" />
                  <div>
                    <strong className="block text-green-300 font-bold mb-0.5">Sucesso de Conexão!</strong>
                    O banco de dados do Supabase está sincronizado e operando perfeitamente.
                  </div>
                </div>
              )}
            </div>

            {/* Footer with actions */}
            <div className="p-6 border-t border-green-500/10 bg-[#09180e] flex flex-col sm:flex-row justify-end gap-2.5">
              <button
                id="test-connection-btn"
                type="button"
                onClick={handleTest}
                disabled={isTesting || !url || !anonKey}
                className="px-4 py-2 bg-transparent hover:bg-green-500/10 text-green-400 border border-green-500/30 font-bold rounded-xl text-xs active:scale-95 transition-all disabled:opacity-40"
              >
                {isTesting ? 'Sondando...' : 'Testar Conexão'}
              </button>

              <button
                id="save-config-btn"
                type="button"
                onClick={handleSave}
                className="px-5 py-2 bg-yellow-500 hover:bg-yellow-600 text-[#0c1a10] font-black rounded-xl text-xs active:scale-95 transition-all flex items-center justify-center gap-1"
              >
                {saveStatus === 'success' ? <Check className="w-3.5 h-3.5" /> : null}
                {saveStatus === 'success' ? 'Chaves Salvas!' : 'Aplicar Alterações'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
