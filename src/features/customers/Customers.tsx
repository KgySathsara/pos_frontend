import { useState, useEffect } from 'react';
import { Edit2, Trash2, Plus, Search, AlertCircle, Phone, Mail, Award, DollarSign } from 'lucide-react';
import api from '../../api';
import toast from 'react-hot-toast';

interface Customer {
    id: number;
    name: string;
    phone: string | null;
    email: string | null;
    loyalty_points: number;
    balance: string;
}

export default function Customers() {
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
    const [formData, setFormData] = useState({ name: '', phone: '', email: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        fetchCustomers();
    }, []);

    const fetchCustomers = async () => {
        try {
            const res = await api.get('/customers');
            setCustomers(res.data);
        } catch (err) {
            toast.error('Failed to load customers');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            if (editingCustomer) {
                await api.put(`/customers/${editingCustomer.id}`, formData);
                toast.success('Customer updated successfully!');
            } else {
                await api.post('/customers', formData);
                toast.success('Customer added successfully!');
            }
            closeModal();
            fetchCustomers();
        } catch (err) {
            toast.error('Failed to save customer');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm('Are you sure you want to delete this customer?')) return;
        try {
            await api.delete(`/customers/${id}`);
            toast.success('Customer deleted');
            fetchCustomers();
        } catch (err) {
            toast.error('Failed to delete customer');
        }
    };

    const openEditModal = (c: Customer) => {
        setEditingCustomer(c);
        setFormData({ name: c.name, phone: c.phone || '', email: c.email || '' });
        setIsAddModalOpen(true);
    };

    const closeModal = () => {
        setIsAddModalOpen(false);
        setEditingCustomer(null);
        setFormData({ name: '', phone: '', email: '' });
    };

    const filtered = customers.filter(c => 
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        (c.phone && c.phone.includes(searchQuery)) ||
        (c.email && c.email.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    return (
        <div className="space-y-6 h-full flex flex-col">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">Customers</h1>
                
                <div className="flex items-center gap-4">
                    <div className="relative w-72">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[var(--pos-text-muted)]">
                            <Search size={16} />
                        </div>
                        <input 
                            type="text"
                            placeholder="Search by name, phone, email..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-[rgba(0,0,0,0.2)] border border-[rgba(255,255,255,0.05)] rounded-lg focus:ring-2 focus:ring-indigo-500 text-white outline-none"
                        />
                    </div>
                    <button 
                        onClick={() => setIsAddModalOpen(true)}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-lg shadow-indigo-500/30 transition-colors"
                    >
                        <Plus size={18} /> New Customer
                    </button>
                </div>
            </div>

            <div className="flex-1 bg-[rgba(20,22,33,0.6)] border border-[rgba(255,255,255,0.05)] rounded-2xl overflow-hidden flex flex-col">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-[rgba(255,255,255,0.05)] bg-[rgba(0,0,0,0.2)]">
                                <th className="p-4 text-sm font-medium text-[var(--pos-text-muted)]">Customer Details</th>
                                <th className="p-4 text-sm font-medium text-[var(--pos-text-muted)]">Contact Info</th>
                                <th className="p-4 text-sm font-medium text-[var(--pos-text-muted)]">Loyalty Points</th>
                                <th className="p-4 text-sm font-medium text-[var(--pos-text-muted)]">Credit Balance</th>
                                <th className="p-4 text-sm font-medium text-[var(--pos-text-muted)] text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-[var(--pos-text-muted)]">Loading customers...</td>
                                </tr>
                            ) : filtered.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-[var(--pos-text-muted)] flex flex-col items-center justify-center">
                                        <AlertCircle size={32} className="mb-2 opacity-50" />
                                        <p>No customers found.</p>
                                    </td>
                                </tr>
                            ) : (
                                filtered.map(c => (
                                    <tr key={c.id} className="border-b border-[rgba(255,255,255,0.02)] hover:bg-[rgba(255,255,255,0.02)] transition-colors">
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center text-indigo-400 font-bold border border-indigo-500/30">
                                                    {c.name.charAt(0).toUpperCase()}
                                                </div>
                                                <span className="font-medium text-white">{c.name}</span>
                                            </div>
                                        </td>
                                        <td className="p-4 text-[var(--pos-text-muted)] text-sm space-y-1">
                                            <div className="flex items-center gap-2">
                                                <Phone size={14} className="opacity-70" /> {c.phone || 'N/A'}
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Mail size={14} className="opacity-70" /> {c.email || 'N/A'}
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-2 text-yellow-500 font-medium bg-yellow-500/10 w-max px-3 py-1 rounded-full text-sm">
                                                <Award size={14} /> {c.loyalty_points} pts
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-2 text-emerald-400 font-medium">
                                                <DollarSign size={14} /> {parseFloat(c.balance).toFixed(2)}
                                            </div>
                                        </td>
                                        <td className="p-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button onClick={() => openEditModal(c)} className="p-2 text-blue-400 hover:bg-blue-400/10 rounded-lg transition-colors">
                                                    <Edit2 size={16} />
                                                </button>
                                                <button onClick={() => handleDelete(c.id)} className="p-2 text-red-400 hover:bg-red-400/10 rounded-lg transition-colors">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-[rgba(20,22,33,0.95)] border border-[rgba(255,255,255,0.1)] p-6 rounded-2xl w-full max-w-md shadow-2xl animate-pop">
                        <h3 className="text-xl font-semibold text-white mb-6">
                            {editingCustomer ? 'Edit Customer' : 'Add New Customer'}
                        </h3>
                        <form onSubmit={handleSave} className="space-y-4">
                            <div>
                                <label className="block text-sm text-[var(--pos-text-muted)] mb-1">Customer Name</label>
                                <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-4 py-2 bg-[rgba(0,0,0,0.2)] border border-[rgba(255,255,255,0.05)] rounded-lg text-white outline-none focus:border-indigo-500" />
                            </div>
                            <div>
                                <label className="block text-sm text-[var(--pos-text-muted)] mb-1">Phone Number (Optional)</label>
                                <input type="tel" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full px-4 py-2 bg-[rgba(0,0,0,0.2)] border border-[rgba(255,255,255,0.05)] rounded-lg text-white outline-none focus:border-indigo-500" />
                            </div>
                            <div>
                                <label className="block text-sm text-[var(--pos-text-muted)] mb-1">Email Address (Optional)</label>
                                <input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full px-4 py-2 bg-[rgba(0,0,0,0.2)] border border-[rgba(255,255,255,0.05)] rounded-lg text-white outline-none focus:border-indigo-500" />
                            </div>
                            <div className="flex gap-3 pt-4">
                                <button type="button" onClick={closeModal} className="flex-1 py-2 rounded-lg bg-[rgba(255,255,255,0.05)] text-white hover:bg-[rgba(255,255,255,0.1)] transition-colors">
                                    Cancel
                                </button>
                                <button type="submit" disabled={isSubmitting} className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg transition-colors disabled:opacity-50">
                                    {isSubmitting ? 'Saving...' : 'Save Customer'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
