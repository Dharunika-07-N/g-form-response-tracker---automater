import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, FileText, Users, BarChart2, Settings } from 'lucide-react';
import FormList from '../components/faculty/FormList';
import FormBuilder from '../components/faculty/FormBuilder';
import StudentManager from '../components/faculty/StudentManager';
import TrackingDashboard from '../components/faculty/TrackingDashboard';

const FacultyDashboard = () => {
    const location = useLocation();

    const navItems = [
        { icon: LayoutDashboard, label: 'Overview', path: '/dashboard' },
        { icon: FileText, label: 'My Forms', path: '/dashboard/forms' },
        { icon: Users, label: 'Students', path: '/dashboard/students' },
        { icon: BarChart2, label: 'Analytics', path: '/dashboard/analytics' },
    ];

    return (
        <div className="flex min-h-screen bg-gray-50">
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r border-gray-200 fixed h-full pt-16">
                <nav className="p-4 space-y-1">
                    {navItems.map((item) => {
                        const isActive = location.pathname === item.path;
                        const Icon = item.icon;
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${isActive
                                        ? 'bg-primary-50 text-primary-600'
                                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                    }`}
                            >
                                <Icon className="w-5 h-5" />
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>
            </aside>

            {/* Main Content */}
            <main className="flex-1 ml-64 p-8 pt-24">
                <Routes>
                    <Route path="/" element={<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <StatsCard title="Total Forms" value="12" change="+2 this month" />
                        <StatsCard title="Students Registered" value="145" change="+5 new" />
                        <StatsCard title="Pending Submissions" value="48" change="-12 from yesterday" />
                    </div>} />
                    <Route path="forms" element={<FormList />} />
                    <Route path="forms/new" element={<FormBuilder />} />
                    <Route path="students" element={<StudentManager />} />
                    <Route path="tracking/:id" element={<TrackingDashboard />} />
                </Routes>
            </main>
        </div>
    );
};

const StatsCard = ({ title, value, change }) => (
    <div className="card">
        <h3 className="text-gray-500 text-sm font-medium">{title}</h3>
        <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold">{value}</span>
            <span className="text-xs text-green-600 font-medium">{change}</span>
        </div>
    </div>
);

export default FacultyDashboard;
