import React, { useState } from 'react';
import { User, TicketRecord, CellulaOption } from '../types';
import { addRecord } from '../services/storageService';
import { Send, CheckCircle2, RotateCcw, LogOut, Loader2 } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

interface UserPanelProps {
  currentUser: User;
  onLogout: () => void;
}

const CELLULA_OPTIONS: CellulaOption[] = ['Wecare06', 'Wecare25', 'Wecare31', 'Wecare32', 'Wecare44'];

const UserPanel: React.FC<UserPanelProps> = ({ currentUser, onLogout }) => {
  const [formData, setFormData] = useState({
    cellula: 'Wecare06' as CellulaOption,
    provenienza: 'Wecare06' as CellulaOption,
    cliente: '',
    telefono: '',
    codiceFiscale: ''
  });
  const [showSuccess, setShowSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const newRecord: TicketRecord = {
      id: uuidv4(),
      ...formData,
      createdAt: new Date().toISOString(),
      createdBy: currentUser.name,
      esito: '', // Init empty for admin to fill
      plico: ''  // Init empty for admin to fill
    };

    const success = await addRecord(newRecord);
    setIsSubmitting(false);

    if (success) {
      setShowSuccess(true);
      // Auto hide success after 3 seconds
      setTimeout(() => {
        setShowSuccess(false);
        handleReset();
      }, 3000);
    } else {
      alert("Errore nel salvataggio. Riprova.");
    }
  };

  const handleReset = () => {
    setFormData({
      cellula: 'Wecare06',
      provenienza: 'Wecare06',
      cliente: '',
      telefono: '',
      codiceFiscale: ''
    });
    setShowSuccess(false);
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center">
      
      {/* Navbar */}
      <nav className="w-full bg-white shadow-sm px-6 py-4 flex justify-between items-center">
        <div className="font-bold text-xl text-slate-800">WeCare <span className="text-blue-600">Inserimento</span></div>
        <div className="flex items-center gap-4">
          <div className="text-sm text-gray-500">Operatore: <span className="font-semibold text-gray-800">{currentUser.name}</span></div>
          <button 
            onClick={onLogout} 
            className="text-sm text-red-500 hover:text-red-700 font-medium flex items-center gap-1"
          >
            <LogOut size={16} /> Esci
          </button>
        </div>
      </nav>

      {/* Main Form Container */}
      <main className="w-full max-w-2xl mt-10 px-4 pb-20">
        
        {showSuccess ? (
          <div className="bg-green-50 border border-green-200 rounded-2xl p-10 flex flex-col items-center justify-center text-center animate-fade-in shadow-sm">
            <div className="bg-green-100 p-4 rounded-full mb-4">
              <CheckCircle2 size={48} className="text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-green-800 mb-2">Inserimento Riuscito!</h2>
            <p className="text-green-700 mb-6">I dati sono stati salvati correttamente nel database centrale.</p>
            <button 
              onClick={handleReset}
              className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition flex items-center gap-2 shadow-md"
            >
              <RotateCcw size={18} /> Inserisci Nuovo
            </button>
          </div>
        ) : (
          <>
            <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden mb-6">
              <div className="bg-blue-600 p-6">
                <h2 className="text-white text-xl font-semibold">Nuova Scheda Cliente</h2>
                <p className="text-blue-100 text-sm mt-1">Compila tutti i campi obbligatori per registrare la chiamata.</p>
              </div>
              
              <form onSubmit={handleSubmit} className="p-8 space-y-6">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Cellula */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700">Cellula di Appartenenza</label>
                    <div className="relative">
                      <select
                        required
                        disabled={isSubmitting}
                        value={formData.cellula}
                        onChange={(e) => handleChange('cellula', e.target.value)}
                        className="w-full appearance-none bg-slate-50 border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5 transition"
                      >
                        {CELLULA_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                        <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                      </div>
                    </div>
                  </div>

                  {/* Provenienza */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700">Provenienza Chiamata</label>
                    <div className="relative">
                      <select
                        required
                        disabled={isSubmitting}
                        value={formData.provenienza}
                        onChange={(e) => handleChange('provenienza', e.target.value)}
                        className="w-full appearance-none bg-slate-50 border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5 transition"
                      >
                         {CELLULA_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                      </select>
                       <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                        <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Nome Cognome */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">Nome e Cognome Cliente</label>
                  <input
                    type="text"
                    required
                    disabled={isSubmitting}
                    placeholder="Es. Mario Rossi"
                    value={formData.cliente}
                    onChange={(e) => handleChange('cliente', e.target.value)}
                    className="bg-slate-50 border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 transition outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Telefono */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700">Numero di Telefono</label>
                    <input
                      type="tel"
                      required
                      disabled={isSubmitting}
                      placeholder="333 1234567"
                      value={formData.telefono}
                      onChange={(e) => handleChange('telefono', e.target.value)}
                      className="bg-slate-50 border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 transition outline-none"
                    />
                  </div>

                  {/* CF */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700">Codice Fiscale</label>
                    <input
                      type="text"
                      required
                      disabled={isSubmitting}
                      placeholder="RSSMRA80A01H501U"
                      value={formData.codiceFiscale}
                      onChange={(e) => handleChange('codiceFiscale', e.target.value.toUpperCase())}
                      className="bg-slate-50 border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 transition outline-none uppercase font-mono"
                    />
                  </div>
                </div>

                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full text-white bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-3 text-center flex items-center justify-center gap-2 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 disabled:bg-blue-400 disabled:transform-none"
                  >
                    {isSubmitting ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />}
                    {isSubmitting ? 'Salvataggio in corso...' : 'Registra Dati'}
                  </button>
                </div>

              </form>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default UserPanel;
