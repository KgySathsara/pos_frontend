import { useState, useEffect } from 'react';
import { ShoppingCart, Search, AlertCircle, FileText, X } from 'lucide-react';
import api from '../../api';
import toast from 'react-hot-toast';

interface OrderItem {
    id: number;
    product_id: number;
    quantity: number;
    price: string;
}

interface Order {
    id: number;
    subtotal_amount: string;
    discount_amount: string;
    tax_amount: string;
    total_amount: string;
    payment_method: string;
    created_at: string;
    items: OrderItem[];
}

export default function Orders() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [storeName, setStoreName] = useState<string>('SaaS POS');
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

    useEffect(() => {
        fetchOrdersAndSettings();
    }, []);

    const fetchOrdersAndSettings = async () => {
        try {
            const [ordersRes, orgRes] = await Promise.all([
                api.get('/orders'),
                api.get('/settings/organization')
            ]);
            setOrders(ordersRes.data);
            if (orgRes.data && orgRes.data.name) {
                setStoreName(orgRes.data.name);
            }
        } catch (err) {
            toast.error('Failed to load sales history');
        } finally {
            setIsLoading(false);
        }
    };

    const filtered = orders.filter(o => 
        o.id.toString().includes(searchQuery) ||
        o.payment_method.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-6 h-full flex flex-col relative">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">Sales History</h1>
                
                <div className="relative w-72">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[var(--pos-text-muted)]">
                        <Search size={16} />
                    </div>
                    <input 
                        type="text"
                        placeholder="Search by Order ID or Payment..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-[rgba(0,0,0,0.2)] border border-[rgba(255,255,255,0.05)] rounded-lg focus:ring-2 focus:ring-[var(--pos-accent)] text-white outline-none"
                    />
                </div>
            </div>

            <div className="flex-1 bg-[rgba(20,22,33,0.6)] border border-[rgba(255,255,255,0.05)] rounded-2xl overflow-hidden flex flex-col">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-[rgba(255,255,255,0.05)] bg-[rgba(0,0,0,0.2)]">
                                <th className="p-4 text-sm font-medium text-[var(--pos-text-muted)]">Order ID</th>
                                <th className="p-4 text-sm font-medium text-[var(--pos-text-muted)]">Date & Time</th>
                                <th className="p-4 text-sm font-medium text-[var(--pos-text-muted)]">Total Amount</th>
                                <th className="p-4 text-sm font-medium text-[var(--pos-text-muted)]">Payment Method</th>
                                <th className="p-4 text-sm font-medium text-[var(--pos-text-muted)] text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-[var(--pos-text-muted)]">Loading orders...</td>
                                </tr>
                            ) : filtered.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-[var(--pos-text-muted)] flex flex-col items-center justify-center">
                                        <ShoppingCart size={32} className="mb-2 opacity-50" />
                                        <p>No sales history found.</p>
                                    </td>
                                </tr>
                            ) : (
                                filtered.map(o => (
                                    <tr key={o.id} className="border-b border-[rgba(255,255,255,0.02)] hover:bg-[rgba(255,255,255,0.02)] transition-colors">
                                        <td className="p-4 font-bold text-white">#{o.id}</td>
                                        <td className="p-4 text-[var(--pos-text-muted)]">{new Date(o.created_at).toLocaleString()}</td>
                                        <td className="p-4 font-bold text-emerald-400">Rs. {parseFloat(o.total_amount).toFixed(2)}</td>
                                        <td className="p-4 uppercase text-xs font-semibold">
                                            <span className="bg-[rgba(255,255,255,0.1)] px-2 py-1 rounded">{o.payment_method}</span>
                                        </td>
                                        <td className="p-4 text-right">
                                            <button 
                                                onClick={() => setSelectedOrder(o)}
                                                className="text-[var(--pos-accent)] hover:text-white flex items-center justify-end gap-1 ml-auto transition-colors"
                                            >
                                                <FileText size={16} /> View Receipt
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Slide-out Receipt Panel */}
            {selectedOrder && (
                <div className="absolute top-0 right-0 w-96 h-full bg-[rgba(20,22,33,0.95)] border-l border-[rgba(255,255,255,0.05)] shadow-2xl z-40 animate-slide-left p-6 flex flex-col backdrop-blur-xl">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-bold">Receipt #{selectedOrder.id}</h2>
                        <button onClick={() => setSelectedOrder(null)} className="p-2 bg-[rgba(255,255,255,0.05)] rounded-full hover:bg-[rgba(255,255,255,0.1)]">
                            <X size={18} />
                        </button>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto">
                        <div className="text-center mb-6 border-b border-[rgba(255,255,255,0.1)] pb-6">
                            <h3 className="font-bold text-2xl text-[var(--pos-accent)]">{storeName}</h3>
                            <p className="text-[var(--pos-text-muted)] text-sm mt-1">{new Date(selectedOrder.created_at).toLocaleString()}</p>
                            <p className="text-[var(--pos-text-muted)] text-sm uppercase mt-1">Payment: {selectedOrder.payment_method}</p>
                        </div>
                        
                        <div className="space-y-4">
                            {selectedOrder.items.map((item, index) => (
                                <div key={index} className="flex justify-between text-sm">
                                    <div>
                                        <p className="font-medium">Product ID: {item.product_id}</p>
                                        <p className="text-[var(--pos-text-muted)]">{item.quantity} x Rs. {parseFloat(item.price).toFixed(2)}</p>
                                    </div>
                                    <p className="font-medium">Rs. {(item.quantity * parseFloat(item.price)).toFixed(2)}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                    
                    <div className="border-t border-[rgba(255,255,255,0.1)] pt-4 space-y-2 mt-4">
                        <div className="flex justify-between text-sm text-[var(--pos-text-muted)]">
                            <span>Subtotal</span>
                            <span>Rs. {parseFloat(selectedOrder.subtotal_amount).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-sm text-[var(--pos-text-muted)]">
                            <span>Discount</span>
                            <span className="text-red-400">- Rs. {parseFloat(selectedOrder.discount_amount).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-sm text-[var(--pos-text-muted)]">
                            <span>Tax</span>
                            <span>+ Rs. {parseFloat(selectedOrder.tax_amount).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-xl font-bold text-emerald-400 pt-2 border-t border-[rgba(255,255,255,0.05)]">
                            <span>Total</span>
                            <span>Rs. {parseFloat(selectedOrder.total_amount).toFixed(2)}</span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
