import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from './api';
import { LogOut, LayoutGrid, ShoppingBag, CreditCard, Sparkles, Search, Plus, X } from 'lucide-react';
import { ProductCard } from './components/ProductCard';
import { CartItem as CartItemComponent } from './components/CartItem';
import toast from 'react-hot-toast';
import './pos-theme.css'; // Import the new theme

export interface Product {
    id: number;
    name: string;
    price: string;
    stock_quantity: number;
    image?: string | null;
}

export interface CartItem extends Product {
    cart_quantity: number;
}

export default function POS() {
    const [products, setProducts] = useState<Product[]>([]);
    const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [cart, setCart] = useState<CartItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    
    // Advanced POS State
    const [taxRate, setTaxRate] = useState<number>(0);
    const [discountAmount, setDiscountAmount] = useState<number>(0);
    const [heldOrders, setHeldOrders] = useState<{id: string, cart: CartItem[], time: string}[]>([]);
    const [isHoldModalOpen, setIsHoldModalOpen] = useState(false);

    // Add Product Modal State
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [newProduct, setNewProduct] = useState({ name: '', price: '', stock_quantity: '0', barcode: '' });
    const [isAdding, setIsAdding] = useState(false);

    const navigate = useNavigate();

    useEffect(() => {
        const lowerQuery = searchQuery.toLowerCase();
        setFilteredProducts(products.filter(p => p.name.toLowerCase().includes(lowerQuery)));
    }, [searchQuery, products]);

    useEffect(() => {
        loadProducts();
    }, []);

    const [storeName, setStoreName] = useState<string>('SaaS POS');

    const loadProducts = async () => {
        try {
            const [prodRes, orgRes] = await Promise.all([
                api.get('/products'),
                api.get('/settings/organization')
            ]);
            setProducts(prodRes.data);
            if (orgRes.data && orgRes.data.name) {
                setStoreName(orgRes.data.name);
            }
        } catch (err: any) {
            if (err.response?.status === 401) {
                navigate('/');
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleLogout = async () => {
        try {
            await api.post('/logout');
        } catch(e) {}
        localStorage.removeItem('pos_token');
        navigate('/');
    };

    const addToCart = (product: Product) => {
        setCart(prev => {
            const existing = prev.find(item => item.id === product.id);
            if (existing) {
                if (existing.cart_quantity >= existing.stock_quantity) return prev; // Prevent adding more than stock
                return prev.map(item => item.id === product.id ? { ...item, cart_quantity: item.cart_quantity + 1 } : item);
            }
            if (product.stock_quantity === 0) return prev; // Prevent adding out of stock
            return [...prev, { ...product, cart_quantity: 1 }];
        });
    };

    const addOneToCart = (id: number) => {
        setCart(prev => {
            const existing = prev.find(item => item.id === id);
            if (existing && existing.cart_quantity < existing.stock_quantity) {
                return prev.map(item => item.id === id ? { ...item, cart_quantity: item.cart_quantity + 1 } : item);
            }
            return prev;
        });
    };

    const removeOneFromCart = (id: number) => {
        setCart(prev => prev.map(item => item.id === id ? { ...item, cart_quantity: Math.max(1, item.cart_quantity - 1) } : item));
    };

    const removeFullItemFromCart = (id: number) => {
        setCart(prev => prev.filter(item => item.id !== id));
    };

    const subtotal = cart.reduce((sum, item) => sum + (parseFloat(item.price) * item.cart_quantity), 0);
    const taxAmount = (subtotal * taxRate) / 100;
    const total = subtotal - discountAmount + taxAmount;
    const totalItems = cart.reduce((sum, item) => sum + item.cart_quantity, 0);

    const checkout = async () => {
        if(cart.length === 0) return;
        try {
            await api.post('/orders', {
                subtotal_amount: subtotal,
                discount_amount: discountAmount,
                tax_amount: taxAmount,
                total_amount: total,
                payment_method: 'cash',
                items: cart.map(c => ({
                    product_id: c.id,
                    quantity: c.cart_quantity,
                    price: c.price
                }))
            });
            setCart([]);
            setDiscountAmount(0);
            setTaxRate(0);
            loadProducts(); // Reload products to get updated stock
            
            toast.success('Order placed successfully!');
        } catch (err) {
            toast.error('Error placing order');
        }
    };

    // Hold Order Logic
    useEffect(() => {
        const saved = localStorage.getItem('pos_held_orders');
        if (saved) setHeldOrders(JSON.parse(saved));
    }, []);

    const holdCurrentOrder = () => {
        if (cart.length === 0) return;
        const newHold = { id: Math.random().toString(36).substr(2, 6), cart: [...cart], time: new Date().toLocaleTimeString() };
        const updated = [...heldOrders, newHold];
        setHeldOrders(updated);
        localStorage.setItem('pos_held_orders', JSON.stringify(updated));
        setCart([]);
        toast.success('Order parked successfully!');
    };

    const resumeOrder = (holdId: string) => {
        const hold = heldOrders.find(h => h.id === holdId);
        if (hold) {
            setCart(hold.cart);
            const updated = heldOrders.filter(h => h.id !== holdId);
            setHeldOrders(updated);
            localStorage.setItem('pos_held_orders', JSON.stringify(updated));
            setIsHoldModalOpen(false);
            toast.success('Order resumed');
        }
    };

    const handleAddProduct = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsAdding(true);
        try {
            await api.post('/products', {
                ...newProduct,
                price: parseFloat(newProduct.price),
                stock_quantity: parseInt(newProduct.stock_quantity) || 0
            });
            toast.success('Product added successfully!');
            setIsAddModalOpen(false);
            setNewProduct({ name: '', price: '', stock_quantity: '0', barcode: '' });
            loadProducts();
        } catch (err) {
            toast.error('Failed to add product');
        } finally {
            setIsAdding(false);
        }
    };

    return (
        <div className="pos-app">
            {/* Left Area - Products */}
            <div className="flex-1 flex flex-col h-full relative z-10">
                <header className="p-6 flex justify-between items-center border-b border-[rgba(255,255,255,0.05)] bg-[rgba(15,17,26,0.6)] backdrop-blur-md">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
                            <Sparkles size={20} />
                        </div>
                        <div>
                            <h1 className="pos-title">{storeName}</h1>
                            <p className="text-sm text-[var(--pos-text-muted)] mt-0.5">Welcome back to the dashboard</p>
                        </div>
                    </div>
                    
                    <div className="flex gap-2">
                        <button onClick={() => navigate('/app')} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[rgba(255,255,255,0.05)] text-[var(--pos-text-muted)] hover:text-white hover:bg-[rgba(255,255,255,0.1)] transition-all">
                            <LayoutGrid size={16} /> Dashboard
                        </button>
                        <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[rgba(255,255,255,0.05)] text-[var(--pos-text-muted)] hover:text-white hover:bg-[rgba(255,255,255,0.1)] transition-all border border-red-500/20 hover:border-red-500/50 hover:text-red-400">
                            <LogOut size={16} /> Logout
                        </button>
                    </div>
                </header>
                
                <main className="flex-1 overflow-y-auto p-6">
                    <div className="flex justify-between items-center mb-6">
                        <div className="flex items-center gap-2 text-[var(--pos-text-main)]">
                            <LayoutGrid size={20} className="text-[var(--pos-accent)]" />
                            <h2 className="text-lg font-semibold">Available Products</h2>
                        </div>
                        
                        <div className="flex items-center gap-4">
                            <div className="relative w-72">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[var(--pos-text-muted)]">
                                    <Search size={16} />
                                </div>
                                <input 
                                    type="text"
                                    placeholder="Search products..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 bg-[rgba(0,0,0,0.2)] border border-[rgba(255,255,255,0.05)] rounded-lg focus:ring-2 focus:ring-[var(--pos-accent)] focus:border-transparent text-white placeholder-[rgba(255,255,255,0.2)] outline-none"
                                />
                            </div>
                            <button 
                                onClick={() => setIsAddModalOpen(true)}
                                className="bg-[var(--pos-accent)] hover:bg-[var(--pos-accent-hover)] text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-lg shadow-[var(--pos-accent-glow)]"
                            >
                                <Plus size={18} /> Add Item
                            </button>
                        </div>
                    </div>

                    {isLoading ? (
                        <div className="flex items-center justify-center h-64 text-[var(--pos-accent)]">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-current"></div>
                        </div>
                    ) : filteredProducts.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-64 text-[var(--pos-text-muted)] opacity-70">
                            <Search size={48} className="mb-4 opacity-50" />
                            <p className="text-lg">No products found</p>
                            {searchQuery && <p className="text-sm mt-1">Try adjusting your search query</p>}
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5 pb-20">
                            {filteredProducts.map((p, index) => (
                                <ProductCard 
                                    key={p.id} 
                                    product={p} 
                                    onAdd={addToCart} 
                                    index={index} 
                                />
                            ))}
                        </div>
                    )}
                </main>
            </div>

            {/* Right Area - Cart Sidebar */}
            <div className="w-[420px] bg-[rgba(20,22,33,0.8)] border-l border-[rgba(255,255,255,0.08)] backdrop-blur-xl flex flex-col relative z-20 shadow-[-20px_0_50px_rgba(0,0,0,0.5)]">
                <div className="p-6 border-b border-[rgba(255,255,255,0.05)]">
                    <div className="flex justify-between items-center">
                        <h2 className="text-xl font-bold text-white flex items-center gap-3">
                            <ShoppingBag className="text-[var(--pos-accent)]" /> 
                            Current Order
                        </h2>
                        <button onClick={() => setIsHoldModalOpen(true)} className="text-sm bg-[rgba(255,255,255,0.05)] hover:bg-[rgba(255,255,255,0.1)] px-3 py-1.5 rounded-lg flex items-center gap-2 transition-colors">
                            <ShoppingBag size={14} /> Held ({heldOrders.length})
                        </button>
                    </div>
                    <p className="text-sm text-[var(--pos-text-muted)] mt-1">
                        {totalItems} {totalItems === 1 ? 'item' : 'items'} selected
                    </p>
                </div>
                
                <div className="flex-1 overflow-y-auto p-4 custom-scrollbar relative">
                    {cart.map(item => (
                        <CartItemComponent 
                            key={item.id} 
                            item={item} 
                            onAdd={addOneToCart}
                            onRemove={removeOneFromCart}
                            onDelete={removeFullItemFromCart}
                        />
                    ))}
                    
                    {cart.length === 0 && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-[var(--pos-text-muted)] opacity-50 p-8 text-center">
                            <div className="w-24 h-24 rounded-full border-2 border-dashed border-current flex items-center justify-center mb-4">
                                <ShoppingBag size={32} />
                            </div>
                            <p className="text-lg font-medium">Your cart is empty</p>
                            <p className="text-sm mt-2">Click on products to add them to the cart.</p>
                        </div>
                    )}
                </div>

                <div className="p-6 border-t border-[rgba(255,255,255,0.05)] bg-[rgba(0,0,0,0.2)]">
                    <div className="flex gap-2 mb-4">
                        <button onClick={() => setDiscountAmount(Number(window.prompt('Enter Flat Discount Amount (Rs):')) || 0)} className="flex-1 bg-[rgba(255,255,255,0.05)] hover:bg-[rgba(255,255,255,0.1)] text-xs text-[var(--pos-text-muted)] hover:text-white py-2 rounded-lg transition-colors">
                            % Discount
                        </button>
                        <button onClick={() => setTaxRate(Number(window.prompt('Enter Tax Percentage (%):')) || 0)} className="flex-1 bg-[rgba(255,255,255,0.05)] hover:bg-[rgba(255,255,255,0.1)] text-xs text-[var(--pos-text-muted)] hover:text-white py-2 rounded-lg transition-colors">
                            + Tax %
                        </button>
                        <button onClick={holdCurrentOrder} disabled={cart.length===0} className="flex-1 bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-500 text-xs py-2 rounded-lg transition-colors disabled:opacity-30">
                            Pause Order
                        </button>
                    </div>

                    <div className="space-y-3 mb-6">
                        <div className="flex justify-between items-center text-[var(--pos-text-muted)] text-sm">
                            <span>Subtotal</span>
                            <span>Rs. {subtotal.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                        </div>
                        {discountAmount > 0 && (
                            <div className="flex justify-between items-center text-red-400 text-sm">
                                <span>Discount</span>
                                <span>- Rs. {discountAmount.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                            </div>
                        )}
                        {taxRate > 0 && (
                            <div className="flex justify-between items-center text-[var(--pos-text-muted)] text-sm">
                                <span>Tax ({taxRate}%)</span>
                                <span>+ Rs. {taxAmount.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                            </div>
                        )}
                        <div className="h-px w-full bg-[rgba(255,255,255,0.1)] my-2" />
                        <div className="flex justify-between items-center">
                            <span className="text-white font-medium">Total</span>
                            <span className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
                                Rs. {total.toLocaleString(undefined, {minimumFractionDigits: 2})}
                            </span>
                        </div>
                    </div>

                    <button 
                        onClick={checkout}
                        disabled={cart.length === 0}
                        className="w-full bg-gradient-to-r from-[var(--pos-accent)] to-[var(--pos-accent-hover)] disabled:from-[rgba(255,255,255,0.05)] disabled:to-[rgba(255,255,255,0.05)] disabled:text-[var(--pos-text-muted)] hover:shadow-[0_0_20px_var(--pos-accent-glow)] text-white py-4 rounded-xl font-bold text-lg flex justify-center items-center gap-2 transition-all duration-300 transform active:scale-95 disabled:active:scale-100"
                    >
                        <CreditCard size={20} /> Checkout Order
                    </button>
                </div>
            </div>

            {/* Add Product Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-[rgba(20,22,33,0.95)] border border-[rgba(255,255,255,0.1)] p-6 rounded-2xl w-full max-w-md shadow-2xl animate-pop">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-semibold text-white">Add New Product</h3>
                            <button onClick={() => setIsAddModalOpen(false)} className="text-[var(--pos-text-muted)] hover:text-white transition-colors">
                                <X size={24} />
                            </button>
                        </div>
                        <form onSubmit={handleAddProduct} className="space-y-4">
                            <div>
                                <label className="block text-sm text-[var(--pos-text-muted)] mb-1">Product Name</label>
                                <input type="text" required value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} className="w-full px-4 py-2 bg-[rgba(0,0,0,0.2)] border border-[rgba(255,255,255,0.05)] rounded-lg text-white outline-none focus:border-[var(--pos-accent)]" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm text-[var(--pos-text-muted)] mb-1">Price (Rs.)</label>
                                    <input type="number" step="0.01" required value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: e.target.value})} className="w-full px-4 py-2 bg-[rgba(0,0,0,0.2)] border border-[rgba(255,255,255,0.05)] rounded-lg text-white outline-none focus:border-[var(--pos-accent)]" />
                                </div>
                                <div>
                                    <label className="block text-sm text-[var(--pos-text-muted)] mb-1">Initial Stock</label>
                                    <input type="number" required value={newProduct.stock_quantity} onChange={e => setNewProduct({...newProduct, stock_quantity: e.target.value})} className="w-full px-4 py-2 bg-[rgba(0,0,0,0.2)] border border-[rgba(255,255,255,0.05)] rounded-lg text-white outline-none focus:border-[var(--pos-accent)]" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm text-[var(--pos-text-muted)] mb-1">Barcode (Optional)</label>
                                <input type="text" value={newProduct.barcode} onChange={e => setNewProduct({...newProduct, barcode: e.target.value})} className="w-full px-4 py-2 bg-[rgba(0,0,0,0.2)] border border-[rgba(255,255,255,0.05)] rounded-lg text-white outline-none focus:border-[var(--pos-accent)]" />
                            </div>
                            <button type="submit" disabled={isAdding} className="w-full mt-6 bg-gradient-to-r from-[var(--pos-accent)] to-[var(--pos-accent-hover)] hover:shadow-[0_0_20px_var(--pos-accent-glow)] text-white py-3 rounded-xl font-bold transition-all disabled:opacity-50">
                                {isAdding ? 'Adding Item...' : 'Save Product'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
            {/* Held Orders Modal */}
            {isHoldModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-[rgba(20,22,33,0.95)] border border-[rgba(255,255,255,0.1)] p-6 rounded-2xl w-full max-w-lg shadow-2xl animate-pop">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-semibold text-white">Paused Orders ({heldOrders.length})</h3>
                            <button onClick={() => setIsHoldModalOpen(false)} className="text-[var(--pos-text-muted)] hover:text-white transition-colors">
                                <X size={24} />
                            </button>
                        </div>
                        
                        {heldOrders.length === 0 ? (
                            <div className="text-center py-8 text-[var(--pos-text-muted)]">No parked orders found.</div>
                        ) : (
                            <div className="space-y-3 max-h-96 overflow-y-auto">
                                {heldOrders.map((hold) => (
                                    <div key={hold.id} className="bg-[rgba(0,0,0,0.2)] border border-[rgba(255,255,255,0.05)] p-4 rounded-xl flex justify-between items-center">
                                        <div>
                                            <p className="font-bold text-white">Order #{hold.id}</p>
                                            <p className="text-sm text-[var(--pos-text-muted)]">{hold.cart.length} items • Parked at {hold.time}</p>
                                        </div>
                                        <button 
                                            onClick={() => resumeOrder(hold.id)}
                                            className="bg-[var(--pos-accent)] hover:bg-[var(--pos-accent-hover)] px-4 py-2 rounded-lg text-white font-medium shadow-lg shadow-[var(--pos-accent-glow)] transition-colors"
                                        >
                                            Resume Order
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
