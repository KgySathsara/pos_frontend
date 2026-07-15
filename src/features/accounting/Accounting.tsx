import { useState, useEffect } from 'react';
import { DollarSign, TrendingUp, TrendingDown, Plus, CreditCard, Search } from 'lucide-react';
import api from '../../api';
import toast from 'react-hot-toast';

interface Transaction {
    id: number;
    type: 'INCOME' | 'EXPENSE';
    amount: string;
    category: string;
    description: string;
    date: string;
    created_at: string;
}

export default function Accounting() {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    
    // Form State
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [formData, setFormData] = useState({ type: 'EXPENSE', amount: '', category: '', description: '', date: new Date().toISOString().split('T')[0] });
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        fetchTransactions();
    }, []);

    const fetchTransactions = async () => {
        try {
            const res = await api.get('/accounting');
            setTransactions(res.data);
        } catch (err) {
            toast.error('Failed to load accounting data');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await api.post('/accounting', formData);
            toast.success('Transaction saved!');
            setIsAddModalOpen(false);
            setFormData({ type: 'EXPENSE', amount: '', category: '', description: '', date: new Date().toISOString().split('T')[0] });
            fetchTransactions();
        } catch (err) {
            toast.error('Failed to save transaction');
        } finally {
            setIsSubmitting(false);
        }
    };

    const totalIncome = transactions.filter(t => t.type.toUpperCase() === 'INCOME').reduce((sum, t) => sum + parseFloat(t.amount), 0);
    const totalExpense = transactions.filter(t => t.type.toUpperCase() === 'EXPENSE').reduce((sum, t) => sum + parseFloat(t.amount), 0);
    const netProfit = totalIncome - totalExpense;

    return (
        <div className="space-y-6 h-full flex flex-col">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">Accounting & Finance</h1>
                <button 
                    onClick={() => setIsAddModalOpen(true)}
                    className="bg-[var(--pos-accent)] hover:bg-[var(--pos-accent-hover)] text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-lg shadow-[var(--pos-accent-glow)] transition-colors"
                >
                    <Plus size={18} /> New Transaction
                </button>
            </div>

            {/* Widgets */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-[rgba(20,22,33,0.6)] border border-[rgba(255,255,255,0.05)] p-6 rounded-2xl flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                        <TrendingUp size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-[var(--pos-text-muted)] font-medium">Total Income</p>
                        <h3 className="text-2xl font-bold text-white">Rs. {totalIncome.toLocaleString(undefined, {minimumFractionDigits: 2})}</h3>
                    </div>
                </div>
                <div className="bg-[rgba(20,22,33,0.6)] border border-[rgba(255,255,255,0.05)] p-6 rounded-2xl flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-red-500/20 text-red-400 flex items-center justify-center">
                        <TrendingDown size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-[var(--pos-text-muted)] font-medium">Total Expenses</p>
                        <h3 className="text-2xl font-bold text-white">Rs. {totalExpense.toLocaleString(undefined, {minimumFractionDigits: 2})}</h3>
                    </div>
                </div>
                <div className="bg-[rgba(20,22,33,0.6)] border border-[rgba(255,255,255,0.05)] p-6 rounded-2xl flex items-center gap-4 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--pos-accent)] opacity-10 rounded-full blur-2xl -mr-10 -mt-10"></div>
                    <div className="w-12 h-12 rounded-xl bg-[var(--pos-accent)]/20 text-[var(--pos-accent)] flex items-center justify-center relative z-10">
                        <DollarSign size={24} />
                    </div>
                    <div className="relative z-10">
                        <p className="text-sm text-[var(--pos-text-muted)] font-medium">Net Profit</p>
                        <h3 className={`text-2xl font-bold ${netProfit >= 0 ? 'text-white' : 'text-red-400'}`}>Rs. {netProfit.toLocaleString(undefined, {minimumFractionDigits: 2})}</h3>
                    </div>
                </div>
            </div>

            {/* Ledger Table */}
            <div className="flex-1 bg-[rgba(20,22,33,0.6)] border border-[rgba(255,255,255,0.05)] rounded-2xl overflow-hidden flex flex-col">
                <div className="p-4 border-b border-[rgba(255,255,255,0.05)] flex justify-between items-center bg-[rgba(0,0,0,0.2)]">
                    <h2 className="font-bold text-lg text-white">Transaction Ledger</h2>
                </div>
                <div className="overflow-x-auto flex-1">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-[rgba(255,255,255,0.05)] bg-[rgba(0,0,0,0.2)]">
                                <th className="p-4 text-sm font-medium text-[var(--pos-text-muted)]">Date</th>
                                <th className="p-4 text-sm font-medium text-[var(--pos-text-muted)]">Category</th>
                                <th className="p-4 text-sm font-medium text-[var(--pos-text-muted)]">Description</th>
                                <th className="p-4 text-sm font-medium text-[var(--pos-text-muted)]">Type</th>
                                <th className="p-4 text-sm font-medium text-[var(--pos-text-muted)] text-right">Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-[var(--pos-text-muted)]">Loading ledger...</td>
                                </tr>
                            ) : transactions.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-[var(--pos-text-muted)] flex flex-col items-center justify-center">
                                        <CreditCard size={32} className="mb-2 opacity-50" />
                                        <p>No transactions found.</p>
                                    </td>
                                </tr>
                            ) : (
                                transactions.map(t => (
                                    <tr key={t.id} className="border-b border-[rgba(255,255,255,0.02)] hover:bg-[rgba(255,255,255,0.02)] transition-colors">
                                        <td className="p-4 text-sm text-[var(--pos-text-muted)]">{t.date}</td>
                                        <td className="p-4 font-medium text-white">{t.category}</td>
                                        <td className="p-4 text-sm text-[var(--pos-text-muted)]">{t.description || '-'}</td>
                                        <td className="p-4">
                                            <span className={`text-xs font-bold px-2 py-1 rounded-full ${t.type.toUpperCase() === 'INCOME' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                                                {t.type.toUpperCase()}
                                            </span>
                                        </td>
                                        <td className={`p-4 text-right font-bold ${t.type.toUpperCase() === 'INCOME' ? 'text-emerald-400' : 'text-red-400'}`}>
                                            {t.type.toUpperCase() === 'INCOME' ? '+' : '-'} Rs. {parseFloat(t.amount).toLocaleString(undefined, {minimumFractionDigits: 2})}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add Transaction Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-[rgba(20,22,33,0.95)] border border-[rgba(255,255,255,0.1)] p-6 rounded-2xl w-full max-w-md shadow-2xl animate-pop">
                        <h3 className="text-xl font-semibold text-white mb-6">Log Transaction</h3>
                        <form onSubmit={handleSave} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm text-[var(--pos-text-muted)] mb-1">Type</label>
                                    <select required value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} className="w-full px-4 py-2 bg-[rgba(0,0,0,0.2)] border border-[rgba(255,255,255,0.05)] rounded-lg text-white outline-none focus:border-[var(--pos-accent)]">
                                        <option value="EXPENSE">Expense</option>
                                        <option value="INCOME">Income</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm text-[var(--pos-text-muted)] mb-1">Date</label>
                                    <input type="date" required value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="w-full px-4 py-2 bg-[rgba(0,0,0,0.2)] border border-[rgba(255,255,255,0.05)] rounded-lg text-white outline-none focus:border-[var(--pos-accent)]" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm text-[var(--pos-text-muted)] mb-1">Amount (Rs.)</label>
                                <input type="number" step="0.01" required min="0.01" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} className="w-full px-4 py-2 bg-[rgba(0,0,0,0.2)] border border-[rgba(255,255,255,0.05)] rounded-lg text-white outline-none focus:border-[var(--pos-accent)]" />
                            </div>
                            <div>
                                <label className="block text-sm text-[var(--pos-text-muted)] mb-1">Category</label>
                                <input type="text" required placeholder="e.g. Rent, Salary, Office Supplies" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full px-4 py-2 bg-[rgba(0,0,0,0.2)] border border-[rgba(255,255,255,0.05)] rounded-lg text-white outline-none focus:border-[var(--pos-accent)]" />
                            </div>
                            <div>
                                <label className="block text-sm text-[var(--pos-text-muted)] mb-1">Description (Optional)</label>
                                <input type="text" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full px-4 py-2 bg-[rgba(0,0,0,0.2)] border border-[rgba(255,255,255,0.05)] rounded-lg text-white outline-none focus:border-[var(--pos-accent)]" />
                            </div>
                            <div className="flex gap-3 pt-4">
                                <button type="button" onClick={() => setIsAddModalOpen(false)} className="flex-1 py-2 rounded-lg bg-[rgba(255,255,255,0.05)] text-white hover:bg-[rgba(255,255,255,0.1)] transition-colors">
                                    Cancel
                                </button>
                                <button type="submit" disabled={isSubmitting} className="flex-1 bg-[var(--pos-accent)] hover:bg-[var(--pos-accent-hover)] text-white py-2 rounded-lg transition-colors disabled:opacity-50">
                                    {isSubmitting ? 'Saving...' : 'Save'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
