import { useState, useEffect } from 'react';
import { Activity, DollarSign, Package, Users } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../../api';

export default function Dashboard() {
    const [data, setData] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await api.get('/dashboard/stats');
                setData(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (isLoading) {
        return <div className="p-8 text-[var(--pos-text-muted)] text-center">Loading dashboard...</div>;
    }

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold">Dashboard Overview</h1>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Sales" value={`Rs. ${data?.stats?.totalSales?.toLocaleString() || 0}`} icon={<DollarSign size={24} />} trend="All Time" />
                <StatCard title="Total Orders" value={`${data?.stats?.totalOrders || 0}`} icon={<Activity size={24} />} trend="All Time" />
                <StatCard title="Total Products" value={`${data?.stats?.totalProducts || 0}`} icon={<Package size={24} />} trend="All Time" />
                <StatCard title="Total Customers" value={`${data?.stats?.totalCustomers || 0}`} icon={<Users size={24} />} trend="All Time" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
                <div className="bg-[rgba(20,22,33,0.6)] border border-[rgba(255,255,255,0.05)] rounded-2xl p-6 h-96 flex flex-col">
                    <h3 className="text-lg font-bold mb-4">Last 7 Days Sales</h3>
                    <div className="flex-1 w-full h-full min-h-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data?.chartData || []}>
                                <defs>
                                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="var(--pos-accent)" stopOpacity={0.3}/>
                                    <stop offset="95%" stopColor="var(--pos-accent)" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                <XAxis dataKey="name" stroke="var(--pos-text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="var(--pos-text-muted)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `Rs.${val}`} />
                                <Tooltip contentStyle={{ backgroundColor: 'rgba(20,22,33,0.9)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px' }} />
                                <Area type="monotone" dataKey="sales" stroke="var(--pos-accent)" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
                <div className="bg-[rgba(20,22,33,0.6)] border border-[rgba(255,255,255,0.05)] rounded-2xl p-6 h-96 flex flex-col">
                    <h3 className="text-lg font-bold mb-4">Recent Transactions</h3>
                    <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3">
                        {data?.recentTransactions?.map((tx: any) => (
                            <div key={tx.id} className="bg-[rgba(0,0,0,0.2)] p-4 rounded-xl flex justify-between items-center border border-[rgba(255,255,255,0.02)]">
                                <div>
                                    <p className="font-bold text-white">Order #{tx.id}</p>
                                    <p className="text-xs text-[var(--pos-text-muted)]">{new Date(tx.created_at).toLocaleString()}</p>
                                </div>
                                <div className="text-right">
                                    <p className="font-bold text-[var(--pos-accent)]">Rs. {parseFloat(tx.total_amount).toLocaleString(undefined, {minimumFractionDigits: 2})}</p>
                                    <p className="text-xs text-[var(--pos-text-muted)]">{tx.payment_method}</p>
                                </div>
                            </div>
                        ))}
                        {(!data?.recentTransactions || data?.recentTransactions.length === 0) && (
                            <div className="h-full flex items-center justify-center text-[var(--pos-text-muted)]">No recent transactions</div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

function StatCard({ title, value, icon, trend }: { title: string, value: string, icon: React.ReactNode, trend: string }) {
    const isPositive = trend.startsWith('+') || trend === 'All Time';
    return (
        <div className="bg-[rgba(20,22,33,0.6)] border border-[rgba(255,255,255,0.05)] rounded-2xl p-6 flex flex-col gap-4 transition-transform hover:-translate-y-1">
            <div className="flex justify-between items-start">
                <div className="w-12 h-12 rounded-xl bg-[rgba(255,255,255,0.05)] flex items-center justify-center text-[var(--pos-accent)]">
                    {icon}
                </div>
                <span className={`text-xs font-medium px-2 py-1 rounded-full ${isPositive ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'}`}>
                    {trend}
                </span>
            </div>
            <div>
                <h3 className="text-[var(--pos-text-muted)] text-sm">{title}</h3>
                <p className="text-2xl font-bold mt-1">{value}</p>
            </div>
        </div>
    )
}
