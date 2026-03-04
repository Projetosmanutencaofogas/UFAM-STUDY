import React, { useState, useRef } from 'react';
import { UploadCloud, MessageSquare, Send, FileText, Loader2 } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';
import { useAppContext } from '../context/AppContext';

export const PDFChat: React.FC = () => {
  const { userApiKey } = useAppContext();
  const [file, setFile] = useState<File | null>(null);
  const [base64File, setBase64File] = useState<string | null>(null);
  const [messages, setMessages] = useState<{ role: 'user' | 'model'; text: string }[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        // Remove data:application/pdf;base64,
        const base64Data = base64String.split(',')[1];
        setBase64File(base64Data);
        setMessages([{ role: 'model', text: `PDF "${selectedFile.name}" carregado com sucesso! O que você gostaria de saber sobre ele?` }]);
      };
      reader.readAsDataURL(selectedFile);
    } else {
      alert('Por favor, selecione um arquivo PDF válido.');
    }
  };

  const handleSendMessage = async () => {
    if (!input.trim() || !base64File) return;

    const userMessage = input.trim();
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      const apiKey = userApiKey || process.env.GEMINI_API_KEY;
      if (!apiKey) throw new Error('API Key não configurada. Adicione nas configurações.');

      const ai = new GoogleGenAI({ apiKey });
      
      const pdfPart = {
        inlineData: {
          mimeType: 'application/pdf',
          data: base64File,
        },
      };

      const textPart = {
        text: `Atue como um Mentor de Concursos focado no cargo de Técnico-Administrativo da UFAM. Com base no PDF enviado, responda à seguinte solicitação do usuário: "${userMessage}". Se o usuário pedir um resumo, destaque os pontos que têm maior probabilidade de cair na prova da UFAM.`,
      };

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: { parts: [pdfPart, textPart] },
      });

      setMessages((prev) => [...prev, { role: 'model', text: response.text || 'Não consegui gerar uma resposta.' }]);
    } catch (error) {
      console.error('Erro ao conversar com o PDF:', error);
      setMessages((prev) => [...prev, { role: 'model', text: 'Desculpe, ocorreu um erro ao analisar o PDF. Tente novamente mais tarde.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto h-[80vh] flex flex-col">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Upload de Conhecimento</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Envie PDFs de leis ou apostilas e tire dúvidas com a IA.</p>
      </div>

      {!file ? (
        <div className="flex-1 flex items-center justify-center border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-3xl bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
             onClick={() => fileInputRef.current?.click()}>
          <div className="text-center space-y-4 p-8">
            <div className="w-20 h-20 mx-auto bg-emerald-100 dark:bg-emerald-900/30 text-emerald-500 rounded-full flex items-center justify-center">
              <UploadCloud size={40} />
            </div>
            <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200">Clique para selecionar um PDF</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm max-w-xs mx-auto">
              A Inteligência Artificial vai ler o documento e responder suas perguntas sobre ele.
            </p>
          </div>
          <input
            type="file"
            accept="application/pdf"
            className="hidden"
            ref={fileInputRef}
            onChange={handleFileChange}
          />
        </div>
      ) : (
        <div className="flex-1 flex flex-col bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
          <div className="p-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FileText className="text-emerald-500" size={24} />
              <span className="font-medium text-slate-700 dark:text-slate-200 truncate max-w-xs">{file.name}</span>
            </div>
            <button
              onClick={() => {
                setFile(null);
                setBase64File(null);
                setMessages([]);
              }}
              className="text-sm text-slate-500 hover:text-red-500 transition-colors"
            >
              Trocar Arquivo
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] p-4 rounded-2xl ${
                  msg.role === 'user'
                    ? 'bg-emerald-500 text-white rounded-br-none'
                    : 'bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-bl-none'
                }`}>
                  <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-slate-100 dark:bg-slate-700 p-4 rounded-2xl rounded-bl-none flex items-center gap-2 text-slate-500 dark:text-slate-400">
                  <Loader2 className="animate-spin" size={20} />
                  <span>Analisando o documento...</span>
                </div>
              </div>
            )}
          </div>

          <div className="p-4 border-t border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50">
            <div className="relative flex items-center">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Pergunte algo sobre o PDF..."
                className="w-full pl-4 pr-12 py-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
                disabled={isLoading}
              />
              <button
                onClick={handleSendMessage}
                disabled={isLoading || !input.trim()}
                className="absolute right-2 p-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors disabled:opacity-50"
              >
                <Send size={20} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
