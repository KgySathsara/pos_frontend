import { useState, useEffect } from 'react';
import { Warehouse, Plus, Search, AlertCircle, ArrowUpRight, ArrowDownRight, RefreshCw } from 'lucide-react';
import api from '../../api';
import toast from 'react-hot-toast';

interface Product {
    id: number;
    name: string;
    stock_quantity: number;
}

interface InventoryMovement {
    id: number;
    product_id: number;
    product: Product;
    type: 'IN' | 'OUT' | 'ADJUST';
    quantity: number;
    reason: string | null;
    created_at: string;
}

export default function Inventory() {
    const [movements, setMovements] = useState<InventoryMovement[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [formData, setFormData] = useState({ product_id: '', type: 'IN', quantity: '', reason: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [movRes, prodRes] = await Promise.all([
                api.get('/inventory'),
                api.get('/products')
            ]);
            setMovements(movRes.data);
            setProducts(prodRes.data);
        } catch (err) {
            toast.error('Failed to load inventory data');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const qty = parseInt(formData.quantity);
            const finalQty = formData.type === 'IN' ? Math.abs(qty) : -Math.abs(qty);
            
            await api.post('/inventory', {
                ...formData,
                quantity: finalQty
            });
            toast.success('Stock adjusted successfully!');
            closeModal();
            fetchData();
        } catch (err) {
            toast.error('Failed to adjust stock');
        } finally {
            setIsSubmitting(false);
        }
    };

    const closeModal = () => {
        setIsAddModalOpen(false);
        setFormData({ product_id: '', type: 'IN', quantity: '', reason: '' });
    };

    return (
        <div className="space-y-6 h-full flex flex-col">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">Inventory Management</h1>
                
                <button 
                    onClick={() => setIsAddModalOpen(true)}
                    className="bg-[var(--pos-accent)] hover:bg-[var(--pos-accent-hover)] text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-lg shadow-[var(--pos-accent-glow)] transition-colors"
                >
                    <RefreshCw size={18} /> Adjust Stock
                </button>
            </div>

            <div className="flex-1 bg-[rgba(20,22,33,0.6)] border border-[rgba(255,255,255,0.05)] rounded-2xl overflow-hidden flex flex-col">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-[rgba(255,255,255,0.05)] bg-[rgba(0,0,0,0.2)]">
                                <th className="p-4 text-sm font-medium text-[var(--pos-text-muted)]">Date & Time</th>
                                <th className="p-4 text-sm font-medium text-[var(--pos-text-muted)]">Product</th>
                                <th className="p-4 text-sm font-medium text-[var(--pos-text-muted)]">Type</th>
                                <th className="p-4 text-sm font-medium text-[var(--pos-text-muted)]">Quantity</th>
                                <th className="p-4 text-sm font-medium text-[var(--pos-text-muted)]">Reason</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-[var(--pos-text-muted)]">Loading history...</td>
                                </tr>
                            ) : movements.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-[var(--pos-text-muted)] flex flex-col items-center justify-center">
                                        <Warehouse size={32} className="mb-2 opacity-50" />
                                        <p>No inventory movements yet.</p>
                                    </td>
                                </tr>
                            ) : (
                                movements.map(m => (
                                    <tr key={m.id} className="border-b border-[rgba(255,255,255,0.02)] hover:bg-[rgba(255,255,255,0.02)] transition-colors">
                                        <td className="p-4 text-sm text-[var(--pos-text-muted)]">
                                            {new Date(m.created_at).toLocaleString()}
                                        </td>
                                        <td className="p-4 font-medium text-white">{m.product?.name || 'Unknown'}</td>
                                        <td className="p-4">
                                            {m.type === 'IN' && <span className="flex items-center gap-1 text-emerald-400 text-sm font-medium"><ArrowUpRight size={14}/> STOCK IN</span>}
                                            {m.type === 'OUT' && <span className="flex items-center gap-1 text-red-400 text-sm font-medium"><ArrowDownRight size={14}/> STOCK OUT</span>}
                                            {m.type === 'ADJUST' && <span className="flex items-center gap-1 text-yellow-400 text-sm font-medium"><RefreshCw size={14}/> ADJUST</span>}
                                        </td>
                                        <td className="p-4">
                                            <span className={`font-bold ${m.quantity > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                                {m.quantity > 0 ? '+' : ''}{m.quantity}
                                            </span>
                                        </td>
                                        <td className="p-4 text-sm text-[var(--pos-text-muted)]">
                                            {m.reason || '-'}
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
                        <h3 className="text-xl font-semibold text-white mb-6">Stock Adjustment</h3>
                        <form onSubmit={handleSave} className="space-y-4">
                            <div>
                                <label className="block text-sm text-[var(--pos-text-muted)] mb-1">Select Product</label>
                                <select required value={formData.product_id} onChange={e => setFormData({...formData, product_id: e.target.value})} className="w-full px-4 py-2 bg-[rgba(0,0,0,0.2)] border border-[rgba(255,255,255,0.05)] rounded-lg text-white outline-none focus:border-[var(--pos-accent)]">
                                    <option value="">-- Choose Product --</option>
                                    {products.map(p => (
                                        <option key={p.id} value={p.id}>{p.name} (Current: {p.stock_quantity})</option>
                                    ))}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm text-[var(--pos-text-muted)] mb-1">Adjustment Type</label>
                                    <select required value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} className="w-full px-4 py-2 bg-[rgba(0,0,0,0.2)] border border-[rgba(255,255,255,0.05)] rounded-lg text-white outline-none focus:border-[var(--pos-accent)]">
                                        <option value="IN">Add Stock (IN)</option>
                                        <option value="OUT">Remove Stock (OUT)</option>
                                        <option value="ADJUST">Manual Adjust</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm text-[var(--pos-text-muted)] mb-1">Quantity</label>
                                    <input type="number" min="1" required value={formData.quantity} onChange={e => setFormData({...formData, quantity: e.target.value})} className="w-full px-4 py-2 bg-[rgba(0,0,0,0.2)] border border-[rgba(255,255,255,0.05)] rounded-lg text-white outline-none focus:border-[var(--pos-accent)]" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm text-[var(--pos-text-muted)] mb-1">Reason (Optional)</label>
                                <input type="text" placeholder="e.g., Damaged, Restock" value={formData.reason} onChange={e => setFormData({...formData, reason: e.target.value})} className="w-full px-4 py-2 bg-[rgba(0,0,0,0.2)] border border-[rgba(255,255,255,0.05)] rounded-lg text-white outline-none focus:border-[var(--pos-accent)]" />
                            </div>
                            <div className="flex gap-3 pt-4">
                                <button type="button" onClick={closeModal} className="flex-1 py-2 rounded-lg bg-[rgba(255,255,255,0.05)] text-white hover:bg-[rgba(255,255,255,0.1)] transition-colors">
                                    Cancel
                                </button>
                                <button type="submit" disabled={isSubmitting} className="flex-1 bg-[var(--pos-accent)] hover:bg-[var(--pos-accent-hover)] text-white py-2 rounded-lg transition-colors disabled:opacity-50">
                                    {isSubmitting ? 'Saving...' : 'Confirm'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
