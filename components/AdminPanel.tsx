import React, { useState, useEffect } from 'react';
import { TicketRecord, User, UserRole } from '../types';
import { getRecords, getUsers, saveUser, deleteUser, updateRecord } from '../services/storageService';
import { analyzeRecords } from '../services/geminiService';
import { Download, Plus, Trash2, UserPlus, FileText, Sparkles, LogOut, Loader2, RefreshCw } from 'lucide-react';

interface AdminPanelProps {
  currentUser: User;
  onLogout: () => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ currentUser, onLogout }) => {
  const [activeTab, setActiveTab] = useState<'records' | 'users' | 'ai'>('records');
  const [records, setRecords] = useState<TicketRecord[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [aiReport, setAiReport] = useState<string>('');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // New User Form State
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserName, setNewUserName] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = async () => {
    setIsLoading(true);
    const [fetchedRecords, fetchedUsers] = await Promise.all([
      getRecords(),
      getUsers()
    ]);
    setRecords(fetchedRecords);
    setUsers(fetchedUsers);
    setIsLoading(false);
  };

  const handleExportCSV = () => {
    const headers = [
      "ID", "Data Inserimento", "Inserito Da", "Cellula", "Provenienza", 
      "Cliente", "CF", "Telefono", "Esito", "Plico"
    ];

    const rows = records.map(r => [
      r.id,
      new Date(r.createdAt).toLocaleString(),
      r.createdBy,
      r.cellula,
      r.provenienza,
      r.cliente,
      r.codiceFiscale,
      r.telefono,
      r.esito || '',
      r.plico || ''
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `wecare_report_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserEmail || !newUserPassword || !newUserName) return;
    
    setIsLoading(true);
    await saveUser({
      email: newUserEmail,
      name: newUserName,
      password: newUserPassword,
      role: UserRole.USER,
      active: true
    });
    
    setNewUserEmail('');
    setNewUserName('');
    setNewUserPassword('');
    await refreshData();
  };

  const handleDeleteUser = async (email: string) => {
    if (confirm(`Sei sicuro di voler eliminare l'utente ${email}?`)) {
      setIsLoading(true);
      await deleteUser(email);
      await refreshData();
    }
  };

  const handleUpdateRecord = async (id: string, field: 'esito' | 'plico', value: string) => {
    // Optimistic update for UI responsiveness
    setRecords(prev => prev.map(r => r.id === id ? { ...r, [field]: value } : r));
    
    // Server update
    await updateRecord(id, { [field]: value });
  };

  const handleGenerateAnalysis = async () => {
    setIsGeneratingAi(true);
    const report = await analyzeRecords(records);
    setAiReport(report);
    setIsGeneratingAi(false);
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Header */}
      <header className="bg-white shadow px-6 py-4 flex justify-between items-center sticky top-0 z-10">
        <div className="flex items-center space-x-2">
          <div className="bg-blue-600 text-white p-2 rounded-lg">
            <span className="font-bold text-xl">WeCare</span>
          </div>
          <span className="text-gray-500 text-sm border-l pl-2 ml-2">Admin Dashboard</span>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={refreshData} 
            className="text-gray-500 hover:text-blue-600 p-2 rounded-full hover:bg-gray-100 transition"
            title="Aggiorna Dati"
          >
            <RefreshCw size={18} className={isLoading ? 'animate-spin' : ''} />
          </button>
          <span className="text-sm font-medium text-gray-700">Ciao, {currentUser.name}</span>
          <button onClick={onLogout} className="text-red-500 hover:text-red-700 text-sm flex items-center gap-1">
            <LogOut size={16} /> Logout
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6 max-w-7xl mx-auto w-full">
        
        {/* Navigation Tabs */}
        <div className="flex space-x-1 mb-6 bg-gray-200 p-1 rounded-lg w-fit overflow-x-auto">
          <button
            onClick={() => setActiveTab('records')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all flex-shrink-0 ${activeTab === 'records' ? 'bg-white shadow text-blue-600' : 'text-gray-600 hover:bg-gray-300'}`}
          >
            <div className="flex items-center gap-2"><FileText size={16}/> Report Dati</div>
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all flex-shrink-0 ${activeTab === 'users' ? 'bg-white shadow text-blue-600' : 'text-gray-600 hover:bg-gray-300'}`}
          >
             <div className="flex items-center gap-2"><UserPlus size={16}/> Gestione Utenti</div>
          </button>
          <button
            onClick={() => setActiveTab('ai')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all flex-shrink-0 ${activeTab === 'ai' ? 'bg-white shadow text-purple-600' : 'text-gray-600 hover:bg-gray-300'}`}
          >
             <div className="flex items-center gap-2"><Sparkles size={16}/> Analisi AI</div>
          </button>
        </div>

        {/* RECORDS TAB */}
        {activeTab === 'records' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
              <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                Elenco Chiamate
                {isLoading && <Loader2 size={16} className="animate-spin text-gray-400" />}
              </h2>
              <button 
                onClick={handleExportCSV}
                className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition text-sm font-medium"
              >
                <Download size={16} /> Esporta Report CSV
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left text-gray-600">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b">
                  <tr>
                    <th className="px-4 py-3">Data/Ora</th>
                    <th className="px-4 py-3">Agente</th>
                    <th className="px-4 py-3">Cellula</th>
                    <th className="px-4 py-3">Provenienza</th>
                    <th className="px-4 py-3">Cliente</th>
                    <th className="px-4 py-3">Tel / CF</th>
                    <th className="px-4 py-3 bg-blue-50">Esito (Admin)</th>
                    <th className="px-4 py-3 bg-blue-50">Note Plico (Admin)</th>
                  </tr>
                </thead>
                <tbody>
                  {records.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-gray-400">
                        {isLoading ? 'Caricamento dati in corso...' : 'Nessun dato presente'}
                      </td>
                    </tr>
                  ) : records.map((record) => (
                    <tr key={record.id} className="border-b hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap">
                        {new Date(record.createdAt).toLocaleString('it-IT')}
                      </td>
                      <td className="px-4 py-3">{record.createdBy}</td>
                      <td className="px-4 py-3">
                        <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded border border-blue-400">
                          {record.cellula}
                        </span>
                      </td>
                      <td className="px-4 py-3">{record.provenienza}</td>
                      <td className="px-4 py-3 font-medium">{record.cliente}</td>
                      <td className="px-4 py-3">
                        <div className="text-xs">{record.telefono}</div>
                        <div className="text-xs text-gray-400">{record.codiceFiscale}</div>
                      </td>
                      {/* Editable Fields */}
                      <td className="px-4 py-3 bg-blue-50/50">
                        <select 
                          value={record.esito || ''} 
                          onChange={(e) => handleUpdateRecord(record.id, 'esito', e.target.value)}
                          className={`block w-full text-xs p-1.5 border rounded focus:ring-blue-500 focus:border-blue-500 ${
                            record.esito === 'OK' ? 'text-green-600 font-bold border-green-200 bg-green-50' : 
                            record.esito === 'KO' ? 'text-red-600 font-bold border-red-200 bg-red-50' : 'border-gray-300'
                          }`}
                        >
                          <option value="">- Sel -</option>
                          <option value="OK">OK</option>
                          <option value="KO">KO</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 bg-blue-50/50">
                        <input
                          type="text"
                          disabled={record.esito !== 'OK'}
                          defaultValue={record.plico || ''}
                          onBlur={(e) => {
                            if (e.target.value !== (record.plico || '')) {
                              handleUpdateRecord(record.id, 'plico', e.target.value);
                            }
                          }}
                          placeholder={record.esito === 'OK' ? "Inserisci note..." : ""}
                          className={`block w-full text-xs p-1.5 border border-gray-300 rounded focus:ring-blue-500 focus:border-blue-500 min-w-[150px] ${
                            record.esito !== 'OK' ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white'
                          }`}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* USERS TAB */}
        {activeTab === 'users' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Create User Form */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 h-fit">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Plus size={20} className="text-blue-600"/> Crea Nuovo Agente
              </h3>
              <form onSubmit={handleCreateUser} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nome Completo</label>
                  <input
                    type="text"
                    required
                    disabled={isLoading}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none transition disabled:bg-gray-100"
                    value={newUserName}
                    onChange={e => setNewUserName(e.target.value)}
                    placeholder="Mario Rossi"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    required
                    disabled={isLoading}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none transition disabled:bg-gray-100"
                    value={newUserEmail}
                    onChange={e => setNewUserEmail(e.target.value)}
                    placeholder="mario@wecare.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                  <input
                    type="password"
                    required
                    disabled={isLoading}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none transition disabled:bg-gray-100"
                    value={newUserPassword}
                    onChange={e => setNewUserPassword(e.target.value)}
                    placeholder="******"
                  />
                </div>
                <button 
                  type="submit" 
                  disabled={isLoading}
                  className="w-full bg-blue-600 text-white font-medium py-2 rounded-lg hover:bg-blue-700 transition flex items-center justify-center gap-2"
                >
                  {isLoading ? <Loader2 className="animate-spin" size={18} /> : null}
                  Crea Utente
                </button>
              </form>
            </div>

            {/* User List */}
            <div className="col-span-1 md:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
                <h3 className="text-lg font-semibold">Utenti Abilitati</h3>
                {isLoading && <Loader2 size={18} className="animate-spin text-gray-400"/>}
              </div>
              <ul className="divide-y divide-gray-100">
                {users.map(user => (
                  <li key={user.email} className="p-4 flex justify-between items-center hover:bg-gray-50 transition">
                    <div>
                      <p className="font-medium text-gray-900">{user.name}</p>
                      <p className="text-sm text-gray-500">{user.email}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full mt-1 inline-block ${user.role === UserRole.ADMIN ? 'bg-purple-100 text-purple-700' : 'bg-green-100 text-green-700'}`}>
                        {user.role}
                      </span>
                    </div>
                    {user.email !== currentUser.email && (
                      <button 
                        onClick={() => handleDeleteUser(user.email)}
                        className="text-gray-400 hover:text-red-500 transition p-2 hover:bg-red-50 rounded-full"
                        title="Elimina Utente"
                      >
                        <Trash2 size={18} />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* AI TAB */}
        {activeTab === 'ai' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                  <Sparkles className="text-purple-600" /> Analisi Intelligente
                </h2>
                <p className="text-gray-500 text-sm mt-1">
                  Usa Gemini per analizzare trend, performance e anomalie nei dati raccolti.
                </p>
              </div>
              <button
                onClick={handleGenerateAnalysis}
                disabled={isGeneratingAi || records.length === 0}
                className={`px-6 py-2 rounded-lg font-medium text-white transition-all ${
                  isGeneratingAi 
                    ? 'bg-purple-300 cursor-wait' 
                    : 'bg-purple-600 hover:bg-purple-700 shadow-md hover:shadow-lg'
                }`}
              >
                {isGeneratingAi ? 'Analisi in corso...' : 'Genera Report AI'}
              </button>
            </div>

            {records.length === 0 ? (
              <div className="text-center py-12 text-gray-400 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                Nessun dato disponibile per l'analisi.
              </div>
            ) : (
              <div className="prose max-w-none bg-gray-50 p-6 rounded-lg border border-gray-200">
                {aiReport ? (
                   <div dangerouslySetInnerHTML={{ __html: aiReport.replace(/\n/g, '<br/>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                ) : (
                  <div className="text-gray-400 italic">Clicca su "Genera Report AI" per iniziare l'analisi.</div>
                )}
              </div>
            )}
          </div>
        )}

      </main>
    </div>
  );
};

export default AdminPanel;
