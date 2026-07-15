import { useState, useEffect } from 'react';
import { Edit2, Trash2, Plus, Search, AlertCircle, Package } from 'lucide-react';
import api from '../../api';
import toast from 'react-hot-toast';

interface Product {
    id: number;
    name: string;
    price: string;
    stock_quantity: number;
    barcode: string;
    image: string | null;
}

export default function Products() {
    const [products, setProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [formData, setFormData] = useState({ name: '', price: '', stock_quantity: '0', barcode: '' });
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const res = await api.get('/products');
            setProducts(res.data);
        } catch (err) {
            toast.error('Failed to load products');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const fd = new FormData();
            fd.append('name', formData.name);
            fd.append('price', parseFloat(formData.price).toString());
            fd.append('stock_quantity', (parseInt(formData.stock_quantity) || 0).toString());
            if (formData.barcode) fd.append('barcode', formData.barcode);
            if (imageFile) fd.append('image', imageFile);

            if (editingProduct) {
                fd.append('_method', 'PUT'); // Laravel workaround for multipart/form-data PUT
                await api.post(`/products/${editingProduct.id}`, fd, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                toast.success('Product updated successfully!');
            } else {
                await api.post('/products', fd, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                toast.success('Product added successfully!');
            }
            closeModal();
            fetchProducts();
        } catch (err) {
            toast.error('Failed to save product');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm('Are you sure you want to delete this product?')) return;
        try {
            await api.delete(`/products/${id}`);
            toast.success('Product deleted');
            fetchProducts();
        } catch (err) {
            toast.error('Failed to delete product');
        }
    };

    const openEditModal = (p: Product) => {
        setEditingProduct(p);
        setFormData({ name: p.name, price: p.price, stock_quantity: p.stock_quantity.toString(), barcode: p.barcode || '' });
        setIsAddModalOpen(true);
    };

    const closeModal = () => {
        setIsAddModalOpen(false);
        setEditingProduct(null);
        setFormData({ name: '', price: '', stock_quantity: '0', barcode: '' });
    };

    const filtered = products.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()) || (p.barcode && p.barcode.includes(searchQuery)));

    return (
        <div className="space-y-6 h-full flex flex-col">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">Products</h1>
                
                <div className="flex items-center gap-4">
                    <div className="relative w-72">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[var(--pos-text-muted)]">
                            <Search size={16} />
                        </div>
                        <input 
                            type="text"
                            placeholder="Search by name or barcode..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-[rgba(0,0,0,0.2)] border border-[rgba(255,255,255,0.05)] rounded-lg focus:ring-2 focus:ring-[var(--pos-accent)] text-white outline-none"
                        />
                    </div>
                    <button 
                        onClick={() => setIsAddModalOpen(true)}
                        className="bg-[var(--pos-accent)] hover:bg-[var(--pos-accent-hover)] text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-lg shadow-[var(--pos-accent-glow)] transition-colors"
                    >
                        <Plus size={18} /> New Product
                    </button>
                </div>
            </div>

            <div className="flex-1 bg-[rgba(20,22,33,0.6)] border border-[rgba(255,255,255,0.05)] rounded-2xl overflow-hidden flex flex-col">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-[rgba(255,255,255,0.05)] bg-[rgba(0,0,0,0.2)]">
                                <th className="p-4 text-sm font-medium text-[var(--pos-text-muted)]">Image</th>
                                <th className="p-4 text-sm font-medium text-[var(--pos-text-muted)]">Product Name</th>
                                <th className="p-4 text-sm font-medium text-[var(--pos-text-muted)]">Barcode</th>
                                <th className="p-4 text-sm font-medium text-[var(--pos-text-muted)]">Price</th>
                                <th className="p-4 text-sm font-medium text-[var(--pos-text-muted)]">Stock</th>
                                <th className="p-4 text-sm font-medium text-[var(--pos-text-muted)] text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr>
                                    <td colSpan={6} className="p-8 text-center text-[var(--pos-text-muted)]">Loading products...</td>
                                </tr>
                            ) : filtered.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="p-8 text-center text-[var(--pos-text-muted)] flex flex-col items-center justify-center">
                                        <AlertCircle size={32} className="mb-2 opacity-50" />
                                        <p>No products found.</p>
                                    </td>
                                </tr>
                            ) : (
                                filtered.map(p => (
                                    <tr key={p.id} className="border-b border-[rgba(255,255,255,0.02)] hover:bg-[rgba(255,255,255,0.02)] transition-colors">
                                        <td className="p-4">
                                            {p.image ? (
                                                <img src={`http://localhost:8000/storage/${p.image}`} alt={p.name} className="w-10 h-10 object-cover rounded-lg bg-[rgba(255,255,255,0.05)]" />
                                            ) : (
                                                <div className="w-10 h-10 rounded-lg bg-[rgba(255,255,255,0.05)] flex items-center justify-center">
                                                    <Package size={18} className="text-[var(--pos-text-muted)]" />
                                                </div>
                                            )}
                                        </td>
                                        <td className="p-4 font-medium text-white">{p.name}</td>
                                        <td className="p-4 text-[var(--pos-text-muted)]">{p.barcode || '-'}</td>
                                        <td className="p-4 text-[var(--pos-text-main)]">Rs. {parseFloat(p.price).toFixed(2)}</td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded-md text-xs font-medium ${p.stock_quantity <= 10 ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'}`}>
                                                {p.stock_quantity} in stock
                                            </span>
                                        </td>
                                        <td className="p-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button onClick={() => openEditModal(p)} className="p-2 text-blue-400 hover:bg-blue-400/10 rounded-lg transition-colors">
                                                    <Edit2 size={16} />
                                                </button>
                                                <button onClick={() => handleDelete(p.id)} className="p-2 text-red-400 hover:bg-red-400/10 rounded-lg transition-colors">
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
                            {editingProduct ? 'Edit Product' : 'Add New Product'}
                        </h3>
                        <form onSubmit={handleSave} className="space-y-4">
                            <div>
                                <label className="block text-sm text-[var(--pos-text-muted)] mb-1">Product Name</label>
                                <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-4 py-2 bg-[rgba(0,0,0,0.2)] border border-[rgba(255,255,255,0.05)] rounded-lg text-white outline-none focus:border-[var(--pos-accent)]" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm text-[var(--pos-text-muted)] mb-1">Price (Rs.)</label>
                                    <input type="number" step="0.01" required value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} className="w-full px-4 py-2 bg-[rgba(0,0,0,0.2)] border border-[rgba(255,255,255,0.05)] rounded-lg text-white outline-none focus:border-[var(--pos-accent)]" />
                                </div>
                                <div>
                                    <label className="block text-sm text-[var(--pos-text-muted)] mb-1">Stock Quantity</label>
                                    <input type="number" required value={formData.stock_quantity} onChange={e => setFormData({...formData, stock_quantity: e.target.value})} className="w-full px-4 py-2 bg-[rgba(0,0,0,0.2)] border border-[rgba(255,255,255,0.05)] rounded-lg text-white outline-none focus:border-[var(--pos-accent)]" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm text-[var(--pos-text-muted)] mb-1">Barcode</label>
                                <input type="text" value={formData.barcode} onChange={e => setFormData({...formData, barcode: e.target.value})} className="w-full px-4 py-2 bg-[rgba(0,0,0,0.2)] border border-[rgba(255,255,255,0.05)] rounded-lg text-white outline-none focus:border-[var(--pos-accent)]" />
                            </div>
                            <div>
                                <label className="block text-sm text-[var(--pos-text-muted)] mb-1">Product Image</label>
                                <input type="file" accept="image/*" onChange={e => { if (e.target.files) setImageFile(e.target.files[0]) }} className="w-full px-4 py-2 bg-[rgba(0,0,0,0.2)] border border-[rgba(255,255,255,0.05)] rounded-lg text-white outline-none focus:border-[var(--pos-accent)] file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[var(--pos-accent)] file:text-white hover:file:bg-[var(--pos-accent-hover)]" />
                            </div>
                            <div className="flex gap-3 pt-4">
                                <button type="button" onClick={closeModal} className="flex-1 py-2 rounded-lg bg-[rgba(255,255,255,0.05)] text-white hover:bg-[rgba(255,255,255,0.1)] transition-colors">
                                    Cancel
                                </button>
                                <button type="submit" disabled={isSubmitting} className="flex-1 bg-[var(--pos-accent)] hover:bg-[var(--pos-accent-hover)] text-white py-2 rounded-lg transition-colors disabled:opacity-50">
                                    {isSubmitting ? 'Saving...' : 'Save Product'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
