import { Link, useLocation, Outlet } from 'react-router-dom';
import { LayoutDashboard, FileJson, FolderOpen, Activity, Play } from 'lucide-react';
import clsx from 'clsx';

const NavItem = ({ to, icon: Icon, label }: { to: string; icon: any; label: string }) => {
    const location = useLocation();
    const isActive = location.pathname === to || (to !== '/' && location.pathname.startsWith(to));

    return (
        <Link
            to={to}
            className={clsx(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                isActive
                    ? "bg-violet-600/20 text-violet-400 shadow-lg shadow-violet-900/20"
                    : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/50"
            )}
        >
            <Icon className={clsx("w-5 h-5", isActive ? "text-violet-400" : "text-slate-500 group-hover:text-slate-300")} />
            <span className="font-medium">{label}</span>
        </Link>
    );
};

const Layout = ({ children }: { children?: React.ReactNode }) => {
    return (
        <div className="flex h-screen bg-slate-950 text-slate-200 overflow-hidden bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-slate-950">
            {/* Sidebar */}
            <div className="w-64 border-r border-slate-800/50 p-6 flex flex-col bg-slate-950/50 backdrop-blur-xl">
                <div className="flex items-center gap-3 mb-10 px-2">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
                        <Activity className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="font-bold text-lg leading-tight tracking-tight">API Builder</h1>
                        <p className="text-xs text-slate-500 font-medium">v1.0.0</p>
                    </div>
                </div>

                <nav className="flex flex-col gap-2 flex-1">
                    <NavItem to="/" icon={LayoutDashboard} label="Dashboard" />
                    <NavItem to="/editor" icon={FileJson} label="New Endpoint" />
                    <NavItem to="/files" icon={FolderOpen} label="File Manager" />
                    <NavItem to="/logs" icon={Activity} label="Request Logs" />
                </nav>

                <div className="mt-auto pt-6 border-t border-slate-800/50">
                    <div className="px-4 py-3 rounded-xl bg-slate-900/50 border border-slate-800">
                        <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            Server Status
                        </div>
                        <p className="text-sm font-semibold text-emerald-400">Running</p>
                        <p className="text-xs text-slate-500 mt-1">Port: 3000</p>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 overflow-auto">
                <div className="p-8 max-w-7xl mx-auto">
                    {children || <Outlet />}
                </div>
            </div>
        </div>
    );
};

export default Layout;
