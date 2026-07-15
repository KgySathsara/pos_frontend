import { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Save, Store, LayoutGrid, CheckCircle2, Download } from 'lucide-react';
import api from '../../api';
import toast from 'react-hot-toast';

export default function Settings() {
    const [activeTab, setActiveTab] = useState<'profile' | 'modules'>('profile');
    const [isLoading, setIsLoading] = useState(true);
    
    // Organization State
    const [orgData, setOrgData] = useState({
        name: '',
        phone: '',
        address: '',
        currency: 'Rs.',
        default_tax_rate: 0
    });
    const [isSavingOrg, setIsSavingOrg] = useState(false);

    // Modules State
    const [installedModules, setInstalledModules] = useState<string[]>([]);
    const [availableModules, setAvailableModules] = useState<any[]>([]);
    const [isToggling, setIsToggling] = useState<string | null>(null);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [uploadingZip, setUploadingZip] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [orgRes, modRes, availableRes] = await Promise.all([
                api.get('/settings/organization'),
                api.get('/settings/modules'),
                api.get('/settings/available-modules')
            ]);
            
            if (orgRes.data) {
                setOrgData({
                    name: orgRes.data.name || '',
                    phone: orgRes.data.phone || '',
                    address: orgRes.data.address || '',
                    currency: orgRes.data.currency || 'Rs.',
                    default_tax_rate: parseFloat(orgRes.data.default_tax_rate) || 0
                });
            }
            
            const activeMods = modRes.data.filter((m: any) => m.is_active).map((m: any) => m.module_id);
            setInstalledModules(activeMods);
            setAvailableModules(availableRes.data);
        } catch (err) {
            toast.error('Failed to load settings');
        } finally {
            setIsLoading(false);
        }
    };

    const handleUploadModule = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;
        
        const file = e.target.files[0];
        if (!file.name.endsWith('.zip')) {
            toast.error('Please select a valid .zip file');
            return;
        }

        const formData = new FormData();
        formData.append('module_zip', file);

        setUploadingZip(true);
        try {
            const res = await api.post('/settings/modules/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            toast.success(res.data.message || 'Module uploaded successfully!');
            fetchData(); // Refresh available modules
        } catch (err: any) {
            toast.error(err.response?.data?.error || 'Failed to upload module');
        } finally {
            setUploadingZip(false);
            e.target.value = ''; // Reset input
        }
    };

    const handleSaveOrg = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSavingOrg(true);
        try {
            await api.put('/settings/organization', orgData);
            toast.success('Organization settings updated!');
        } catch (err) {
            toast.error('Failed to update settings');
        } finally {
            setIsSavingOrg(false);
        }
    };

    const toggleModule = async (moduleId: string) => {
        setIsToggling(moduleId);
        const isCurrentlyActive = installedModules.includes(moduleId);
        try {
            await api.post('/settings/modules/toggle', {
                module_id: moduleId,
                is_active: !isCurrentlyActive
            });
            
            if (isCurrentlyActive) {
                setInstalledModules(prev => prev.filter(m => m !== moduleId));
                toast.success('Module uninstalled');
            } else {
                setInstalledModules(prev => [...prev, moduleId]);
                toast.success('Module installed successfully! Menu updated.');
            }
            
            // Dispatch custom event so sidebar can re-render
            window.dispatchEvent(new Event('modulesUpdated'));
        } catch (err) {
            toast.error('Failed to toggle module');
        } finally {
            setIsToggling(null);
        }
    };

    return (
        <div className="space-y-6 h-full flex flex-col">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">Settings</h1>
            </div>

            <div className="flex gap-4 border-b border-[rgba(255,255,255,0.1)] pb-2">
                <button 
                    onClick={() => setActiveTab('profile')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${activeTab === 'profile' ? 'bg-[rgba(255,255,255,0.1)] text-white' : 'text-[var(--pos-text-muted)] hover:text-white'}`}
                >
                    <SettingsIcon size={18} /> Organization Profile
                </button>
                <button 
                    onClick={() => setActiveTab('modules')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${activeTab === 'modules' ? 'bg-[var(--pos-accent)] text-white shadow-lg shadow-[var(--pos-accent-glow)]' : 'text-[var(--pos-text-muted)] hover:text-white'}`}
                >
                    <LayoutGrid size={18} /> App Store (Modules)
                </button>
            </div>

            {isLoading ? (
                <div className="p-8 text-center text-[var(--pos-text-muted)]">Loading settings...</div>
            ) : activeTab === 'profile' ? (
                <div className="bg-[rgba(20,22,33,0.6)] border border-[rgba(255,255,255,0.05)] rounded-2xl p-6 max-w-2xl">
                    <form onSubmit={handleSaveOrg} className="space-y-6">
                        <div className="grid grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm text-[var(--pos-text-muted)] mb-1">Store Name</label>
                                <input type="text" value={orgData.name} onChange={e => setOrgData({...orgData, name: e.target.value})} required className="w-full px-4 py-2 bg-[rgba(0,0,0,0.2)] border border-[rgba(255,255,255,0.05)] rounded-lg text-white outline-none focus:border-[var(--pos-accent)]" />
                            </div>
                            <div>
                                <label className="block text-sm text-[var(--pos-text-muted)] mb-1">Contact Phone</label>
                                <input type="text" value={orgData.phone} onChange={e => setOrgData({...orgData, phone: e.target.value})} className="w-full px-4 py-2 bg-[rgba(0,0,0,0.2)] border border-[rgba(255,255,255,0.05)] rounded-lg text-white outline-none focus:border-[var(--pos-accent)]" />
                            </div>
                            <div className="col-span-2">
                                <label className="block text-sm text-[var(--pos-text-muted)] mb-1">Store Address</label>
                                <input type="text" value={orgData.address} onChange={e => setOrgData({...orgData, address: e.target.value})} className="w-full px-4 py-2 bg-[rgba(0,0,0,0.2)] border border-[rgba(255,255,255,0.05)] rounded-lg text-white outline-none focus:border-[var(--pos-accent)]" />
                            </div>
                            <div>
                                <label className="block text-sm text-[var(--pos-text-muted)] mb-1">Currency Symbol</label>
                                <input type="text" value={orgData.currency} onChange={e => setOrgData({...orgData, currency: e.target.value})} className="w-full px-4 py-2 bg-[rgba(0,0,0,0.2)] border border-[rgba(255,255,255,0.05)] rounded-lg text-white outline-none focus:border-[var(--pos-accent)]" />
                            </div>
                            <div>
                                <label className="block text-sm text-[var(--pos-text-muted)] mb-1">Default Tax Rate (%)</label>
                                <input type="number" step="0.01" value={orgData.default_tax_rate} onChange={e => setOrgData({...orgData, default_tax_rate: parseFloat(e.target.value) || 0})} className="w-full px-4 py-2 bg-[rgba(0,0,0,0.2)] border border-[rgba(255,255,255,0.05)] rounded-lg text-white outline-none focus:border-[var(--pos-accent)]" />
                            </div>
                        </div>
                        <div className="pt-4 flex justify-end">
                            <button type="submit" disabled={isSavingOrg} className="bg-[var(--pos-accent)] hover:bg-[var(--pos-accent-hover)] text-white px-6 py-2 rounded-lg flex items-center gap-2 shadow-lg shadow-[var(--pos-accent-glow)] transition-colors disabled:opacity-50">
                                <Save size={18} /> {isSavingOrg ? 'Saving...' : 'Save Settings'}
                            </button>
                        </div>
                    </form>
                </div>
            ) : (
                <div className="space-y-6">
                    <div className="flex justify-end">
                        <label className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-lg shadow-emerald-500/20 transition-colors cursor-pointer opacity-90 hover:opacity-100">
                            <Download size={18} className="rotate-180" />
                            {uploadingZip ? 'Uploading...' : 'Upload Module (.zip)'}
                            <input 
                                type="file" 
                                accept=".zip" 
                                className="hidden" 
                                onChange={handleUploadModule}
                                disabled={uploadingZip}
                            />
                        </label>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {availableModules.map(mod => {
                            const isInstalled = installedModules.includes(mod.id);
                            return (
                            <div key={mod.id} className="bg-[rgba(20,22,33,0.6)] border border-[rgba(255,255,255,0.05)] rounded-2xl p-6 flex flex-col transition-transform hover:-translate-y-1">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="w-12 h-12 rounded-xl bg-[rgba(255,255,255,0.05)] flex items-center justify-center text-[var(--pos-accent)]">
                                        <LayoutGrid size={24} />
                                    </div>
                                    {isInstalled && (
                                        <span className="flex items-center gap-1 text-xs font-bold text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded-full">
                                            <CheckCircle2 size={14} /> Installed
                                        </span>
                                    )}
                                </div>
                                <h3 className="text-lg font-bold text-white">{mod.name}</h3>
                                <p className="text-sm text-[var(--pos-text-muted)] mt-2 flex-1">{mod.desc}</p>
                                
                                <div className="mt-6 pt-4 border-t border-[rgba(255,255,255,0.05)]">
                                    {mod.disabled ? (
                                        <button disabled className="w-full py-2 rounded-lg bg-[rgba(255,255,255,0.05)] text-[var(--pos-text-muted)] text-sm font-medium">
                                            Coming Soon
                                        </button>
                                    ) : isInstalled ? (
                                        <button 
                                            onClick={() => toggleModule(mod.id)}
                                            disabled={isToggling === mod.id}
                                            className="w-full py-2 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 text-sm font-medium transition-colors disabled:opacity-50"
                                        >
                                            {isToggling === mod.id ? 'Uninstalling...' : 'Uninstall Module'}
                                        </button>
                                    ) : (
                                        <button 
                                            onClick={() => toggleModule(mod.id)}
                                            disabled={isToggling === mod.id}
                                            className="w-full py-2 rounded-lg bg-[var(--pos-accent)] hover:bg-[var(--pos-accent-hover)] text-white text-sm font-medium transition-colors shadow-lg shadow-[var(--pos-accent-glow)] flex items-center justify-center gap-2 disabled:opacity-50"
                                        >
                                            <Download size={16} /> {isToggling === mod.id ? 'Installing...' : 'Install Module'}
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                    </div>
                </div>
            )}
        </div>
    )
}
