import { useState, useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { LayoutDashboard, Package, Warehouse, Users, ShoppingCart, Settings, LogOut, MonitorSmartphone } from 'lucide-react';
import api from '../api';
import { useNavigate } from 'react-router-dom';

export default function MainLayout() {
    const location = useLocation();
    const navigate = useNavigate();

    const [installedModules, setInstalledModules] = useState<string[]>([]);
    const [storeName, setStoreName] = useState<string>('SaaS POS');

    useEffect(() => {
        fetchData();
        window.addEventListener('modulesUpdated', fetchData);
        return () => window.removeEventListener('modulesUpdated', fetchData);
    }, []);

    const fetchData = async () => {
        try {
            const [orgRes, modRes] = await Promise.all([
                api.get('/settings/organization'),
                api.get('/settings/modules')
            ]);
            
            if (orgRes.data && orgRes.data.name) {
                setStoreName(orgRes.data.name);
            }

            const activeMods = modRes.data.filter((m: any) => m.is_active).map((m: any) => m.module_id);
            setInstalledModules(activeMods);
        } catch (e) {
            // ignore
        }
    };

    const handleLogout = async () => {
        try { await api.post('/logout'); } catch(e) {}
        localStorage.removeItem('pos_token');
        navigate('/');
    };

    const navItems = [
        { name: 'Dashboard', path: '/app', icon: <LayoutDashboard size={20} />, module: null },
        { name: 'Products', path: '/app/products', icon: <Package size={20} />, module: null },
        { name: 'Inventory', path: '/app/inventory', icon: <Warehouse size={20} />, module: 'inventory' },
        { name: 'Customers', path: '/app/customers', icon: <Users size={20} />, module: 'customers' },
        { name: 'Sales & Orders', path: '/app/orders', icon: <ShoppingCart size={20} />, module: 'sales' },
        { name: 'Accounting', path: '/app/accounting', icon: <ShoppingCart size={20} />, module: 'accounting' },
        { name: 'HR Management', path: '/app/hr', icon: <Users size={20} />, module: 'hr' },
        { name: 'Settings', path: '/app/settings', icon: <Settings size={20} />, module: null },
    ].filter(item => item.module === null || installedModules.includes(item.module));

    return (
        <div className="flex h-screen bg-[#0a0c10] text-white font-sans overflow-hidden">
            {/* Sidebar */}
            <aside className="w-64 bg-[rgba(20,22,33,0.8)] border-r border-[rgba(255,255,255,0.05)] backdrop-blur-xl flex flex-col z-20 shadow-[20px_0_50px_rgba(0,0,0,0.3)]">
                <div className="p-6 flex items-center gap-3 border-b border-[rgba(255,255,255,0.05)]">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                        <span className="font-bold text-lg">{storeName.charAt(0).toUpperCase()}</span>
                    </div>
                    <div>
                        <h1 className="font-bold text-lg tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400 truncate max-w-[150px]">{storeName}</h1>
                        <p className="text-xs text-[var(--pos-text-muted)]">Admin Portal</p>
                    </div>
                </div>

                <nav className="flex-1 p-4 space-y-2 overflow-y-auto custom-scrollbar">
                    {navItems.map(item => {
                        const isActive = location.pathname === item.path || (item.path !== '/app' && location.pathname.startsWith(item.path));
                        return (
                            <Link 
                                key={item.name} 
                                to={item.path}
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                                    isActive 
                                        ? 'bg-[var(--pos-accent)] text-white shadow-lg shadow-[var(--pos-accent-glow)]' 
                                        : 'text-[var(--pos-text-muted)] hover:bg-[rgba(255,255,255,0.05)] hover:text-white'
                                }`}
                            >
                                {item.icon}
                                <span className="font-medium">{item.name}</span>
                            </Link>
                        )
                    })}
                </nav>

                <div className="p-4 border-t border-[rgba(255,255,255,0.05)] space-y-2">
                    <Link 
                        to="/pos"
                        className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-bold transition-all shadow-lg shadow-emerald-500/20"
                    >
                        <MonitorSmartphone size={20} />
                        Launch POS Screen
                    </Link>
                    <button 
                        onClick={handleLogout}
                        className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl text-[var(--pos-text-muted)] hover:bg-[rgba(255,255,255,0.05)] hover:text-white transition-all"
                    >
                        <LogOut size={20} />
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 overflow-y-auto relative bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-900/20 via-[#0a0c10] to-[#0a0c10]">
                <div className="p-8 h-full">
                    <Outlet />
                </div>
            </main>
        </div>
    )
}
