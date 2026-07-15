import { useState, useEffect } from 'react';
import { Users, Plus, UserPlus } from 'lucide-react';
import api from '../../api';
import toast from 'react-hot-toast';

interface Employee {
    id: number;
    first_name: string;
    last_name: string;
    email: string | null;
    phone: string | null;
    role: string;
    salary: string;
    hire_date: string | null;
}

export default function HR() {
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    
    // Form State
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [formData, setFormData] = useState({ first_name: '', last_name: '', email: '', phone: '', role: 'Cashier', salary: '', hire_date: new Date().toISOString().split('T')[0] });
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        fetchEmployees();
    }, []);

    const fetchEmployees = async () => {
        try {
            const res = await api.get('/employees');
            setEmployees(res.data);
        } catch (err) {
            toast.error('Failed to load employees');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await api.post('/employees', formData);
            toast.success('Employee added successfully!');
            setIsAddModalOpen(false);
            setFormData({ first_name: '', last_name: '', email: '', phone: '', role: 'Cashier', salary: '', hire_date: new Date().toISOString().split('T')[0] });
            fetchEmployees();
        } catch (err) {
            toast.error('Failed to add employee');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="space-y-6 h-full flex flex-col">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">HR Management</h1>
                <button 
                    onClick={() => setIsAddModalOpen(true)}
                    className="bg-[var(--pos-accent)] hover:bg-[var(--pos-accent-hover)] text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-lg shadow-[var(--pos-accent-glow)] transition-colors"
                >
                    <UserPlus size={18} /> Add Employee
                </button>
            </div>

            <div className="flex-1 bg-[rgba(20,22,33,0.6)] border border-[rgba(255,255,255,0.05)] rounded-2xl overflow-hidden flex flex-col">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-[rgba(255,255,255,0.05)] bg-[rgba(0,0,0,0.2)]">
                                <th className="p-4 text-sm font-medium text-[var(--pos-text-muted)]">Employee Name</th>
                                <th className="p-4 text-sm font-medium text-[var(--pos-text-muted)]">Role</th>
                                <th className="p-4 text-sm font-medium text-[var(--pos-text-muted)]">Contact</th>
                                <th className="p-4 text-sm font-medium text-[var(--pos-text-muted)]">Salary</th>
                                <th className="p-4 text-sm font-medium text-[var(--pos-text-muted)]">Hire Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-[var(--pos-text-muted)]">Loading employees...</td>
                                </tr>
                            ) : employees.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-[var(--pos-text-muted)] flex flex-col items-center justify-center">
                                        <Users size={32} className="mb-2 opacity-50" />
                                        <p>No employees found.</p>
                                    </td>
                                </tr>
                            ) : (
                                employees.map(emp => (
                                    <tr key={emp.id} className="border-b border-[rgba(255,255,255,0.02)] hover:bg-[rgba(255,255,255,0.02)] transition-colors">
                                        <td className="p-4 font-bold text-white flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-[rgba(255,255,255,0.1)] flex items-center justify-center text-xs text-[var(--pos-accent)]">
                                                {emp.first_name[0]}{emp.last_name[0]}
                                            </div>
                                            {emp.first_name} {emp.last_name}
                                        </td>
                                        <td className="p-4">
                                            <span className="bg-[rgba(255,255,255,0.1)] px-2 py-1 rounded text-xs font-semibold uppercase">{emp.role}</span>
                                        </td>
                                        <td className="p-4 text-sm text-[var(--pos-text-muted)]">
                                            {emp.email && <div className="truncate w-32" title={emp.email}>{emp.email}</div>}
                                            {emp.phone && <div>{emp.phone}</div>}
                                        </td>
                                        <td className="p-4 font-medium">Rs. {parseFloat(emp.salary).toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                                        <td className="p-4 text-sm text-[var(--pos-text-muted)]">{emp.hire_date || '-'}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add Employee Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-[rgba(20,22,33,0.95)] border border-[rgba(255,255,255,0.1)] p-6 rounded-2xl w-full max-w-md shadow-2xl animate-pop">
                        <h3 className="text-xl font-semibold text-white mb-6">Add New Employee</h3>
                        <form onSubmit={handleSave} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm text-[var(--pos-text-muted)] mb-1">First Name</label>
                                    <input type="text" required value={formData.first_name} onChange={e => setFormData({...formData, first_name: e.target.value})} className="w-full px-4 py-2 bg-[rgba(0,0,0,0.2)] border border-[rgba(255,255,255,0.05)] rounded-lg text-white outline-none focus:border-[var(--pos-accent)]" />
                                </div>
                                <div>
                                    <label className="block text-sm text-[var(--pos-text-muted)] mb-1">Last Name</label>
                                    <input type="text" required value={formData.last_name} onChange={e => setFormData({...formData, last_name: e.target.value})} className="w-full px-4 py-2 bg-[rgba(0,0,0,0.2)] border border-[rgba(255,255,255,0.05)] rounded-lg text-white outline-none focus:border-[var(--pos-accent)]" />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm text-[var(--pos-text-muted)] mb-1">Email</label>
                                    <input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full px-4 py-2 bg-[rgba(0,0,0,0.2)] border border-[rgba(255,255,255,0.05)] rounded-lg text-white outline-none focus:border-[var(--pos-accent)]" />
                                </div>
                                <div>
                                    <label className="block text-sm text-[var(--pos-text-muted)] mb-1">Phone</label>
                                    <input type="text" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full px-4 py-2 bg-[rgba(0,0,0,0.2)] border border-[rgba(255,255,255,0.05)] rounded-lg text-white outline-none focus:border-[var(--pos-accent)]" />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm text-[var(--pos-text-muted)] mb-1">Role</label>
                                    <select value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} className="w-full px-4 py-2 bg-[rgba(0,0,0,0.2)] border border-[rgba(255,255,255,0.05)] rounded-lg text-white outline-none focus:border-[var(--pos-accent)]">
                                        <option value="Cashier">Cashier</option>
                                        <option value="Manager">Manager</option>
                                        <option value="Admin">Admin</option>
                                        <option value="Staff">General Staff</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm text-[var(--pos-text-muted)] mb-1">Salary (Rs.)</label>
                                    <input type="number" step="0.01" value={formData.salary} onChange={e => setFormData({...formData, salary: e.target.value})} className="w-full px-4 py-2 bg-[rgba(0,0,0,0.2)] border border-[rgba(255,255,255,0.05)] rounded-lg text-white outline-none focus:border-[var(--pos-accent)]" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm text-[var(--pos-text-muted)] mb-1">Hire Date</label>
                                <input type="date" value={formData.hire_date} onChange={e => setFormData({...formData, hire_date: e.target.value})} className="w-full px-4 py-2 bg-[rgba(0,0,0,0.2)] border border-[rgba(255,255,255,0.05)] rounded-lg text-white outline-none focus:border-[var(--pos-accent)]" />
                            </div>
                            <div className="flex gap-3 pt-4">
                                <button type="button" onClick={() => setIsAddModalOpen(false)} className="flex-1 py-2 rounded-lg bg-[rgba(255,255,255,0.05)] text-white hover:bg-[rgba(255,255,255,0.1)] transition-colors">
                                    Cancel
                                </button>
                                <button type="submit" disabled={isSubmitting} className="flex-1 bg-[var(--pos-accent)] hover:bg-[var(--pos-accent-hover)] text-white py-2 rounded-lg transition-colors disabled:opacity-50">
                                    {isSubmitting ? 'Saving...' : 'Save Employee'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
