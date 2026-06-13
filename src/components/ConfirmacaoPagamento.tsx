import { motion } from 'motion/react';
import { CheckCircle2, ChevronLeft, Copy, Check, QrCode } from 'lucide-react';
import { useState } from 'react';

interface ConfirmacaoPagamentoProps {
  onBack: () => void;
  pixKey?: string;
}

export default function ConfirmacaoPagamento({ 
  onBack, 
  pixKey = "c11fd590-2b9f-4f31-b895-7a3d41d40a29" // Nova chave Pix fornecida
}: ConfirmacaoPagamentoProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyPix = () => {
    navigator.clipboard.writeText(pixKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="bg-[#0f2415] border-2 border-yellow-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden"
    >
      {/* Detalhe de fundo festivo */}
      <div className="absolute top-0 left-0 w-32 h-32 bg-green-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-32 h-32 bg-yellow-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Ícone de Sucesso */}
      <div className="flex flex-col items-center text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
          className="w-16 h-16 bg-green-500/20 border-2 border-green-400 rounded-full flex items-center justify-center mb-4"
        >
          <CheckCircle2 className="w-10 h-10 text-green-400" />
        </motion.div>

        <h3 className="font-display text-2xl font-black text-white">
          Palpite Registrado! ⚽
        </h3>
        <p className="text-sm text-green-400 font-medium font-mono mt-1">
          SUA APREENSÃO COM O RESULTADO JÁ COMEÇOU!
        </p>
      </div>

      {/* Instruções de Pagamento */}
      <div className="mt-6 space-y-6">
        <div className="p-4 bg-[#08150c] border border-green-500/10 rounded-2xl text-center">
          <p className="text-sm text-gray-200 leading-relaxed">
            Para validar sua aposta no bolão, faça o PIX de <strong className="text-yellow-400 text-lg">R$ 10,00</strong> copiando a chave abaixo e colando no aplicativo do seu banco:
          </p>
        </div>

        {/* Chave Pix Copie e Cole - Destacada para celulares! */}
        <div className="space-y-3">
          <label className="block text-xs font-mono font-medium text-gray-400 uppercase tracking-wider text-center">
            Chave Pix Copia e Cola:
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              readOnly
              value={pixKey}
              onClick={(e) => (e.target as HTMLInputElement).select()}
              className="w-full px-4 py-3 bg-[#07130b] border-2 border-green-500/20 focus:border-yellow-400 rounded-xl text-yellow-300 text-xs font-mono text-center focus:outline-none select-all font-bold transition-all"
            />
            <button
              id="copy-pix-btn"
              onClick={handleCopyPix}
              className="px-6 py-3 bg-yellow-500 hover:bg-yellow-600 active:scale-95 transition-all text-[#0c1a10] font-black rounded-xl flex items-center justify-center gap-2 text-sm shrink-0 cursor-pointer shadow-md"
            >
              {copied ? <Check className="w-5 h-5 text-[#0c1a10]" /> : <Copy className="w-5 h-5" />}
              {copied ? 'Chave Copiada!' : 'Copiar Chave'}
            </button>
          </div>
        </div>

        {/* Avisos */}
        <div className="bg-yellow-500/5 p-3 rounded-xl border border-yellow-500/15 text-center">
          <p className="text-[11px] text-gray-400 leading-relaxed">
            💡 <strong>Dica:</strong> Após efetuar a transferência do Pix, salve seu comprovante. Os organizadores atualizarão o status de sua aposta assim que o pagamento for compensado.
          </p>
        </div>

        {/* Botão Voltar */}
        <button
          id="back-to-home-btn"
          onClick={onBack}
          className="w-full py-3.5 bg-transparent border-2 border-gray-700 hover:border-gray-500 text-gray-300 font-semibold text-center text-sm rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          Voltar e ver outros palpites
        </button>
      </div>
    </motion.div>
  );
}
