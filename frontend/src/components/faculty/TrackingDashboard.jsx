import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../services/api';
import { Mail, Send, Download, CheckCircle, Clock, AlertCircle } from 'lucide-react';

const TrackingDashboard = () => {
    const { id } = useParams();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchTrackingData();
    }, [id]);

    const fetchTrackingData = async () => {
        try {
            const response = await api.get(`/faculty/forms/${id}/tracking`);
            setData(response.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div>Loading tracking data...</div>;
    if (!data) return <div>Form not found</div>;

    const { students, stats } = data;

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Submission Tracking</h1>
                    <p className="text-gray-500">Monitor student progress and send reminders</p>
                </div>
                <div className="flex gap-3">
                    <button className="btn btn-secondary text-sm">
                        <Download className="w-4 h-4" /> Export CSV
                    </button>
                    <button className="btn btn-primary text-sm">
                        <Send className="w-4 h-4" /> Bulk Reminder
                    </button>
                </div>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <StatsTile label="Expected" value={stats.totalExpected} color="blue" />
                <StatsTile label="Submitted" value={stats.totalSubmitted} color="green" />
                <StatsTile label="Pending" value={stats.totalPending} color="yellow" />
                <StatsTile label="Submission Rate" value={`${stats.submissionRate}%`} color="purple" />
            </div>

            {/* Student List */}
            <div className="card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-100">
                            <tr>
                                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Student</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Register No</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Submission Time</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Reminders</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {students.map((student) => (
                                <tr key={student.registerNo} className="hover:bg-gray-50/50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="font-semibold text-gray-900">{student.name}</div>
                                        <div className="text-xs text-gray-500">{student.email}</div>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-600">{student.registerNo}</td>
                                    <td className="px-6 py-4">
                                        {student.status === 'submitted' ? (
                                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-green-50 text-green-600 text-xs font-bold">
                                                <CheckCircle className="w-3 h-3" /> Submitted
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-yellow-50 text-yellow-600 text-xs font-bold">
                                                <Clock className="w-3 h-3" /> Pending
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-500">
                                        {student.submittedAt ? new Date(student.submittedAt).toLocaleString() : '-'}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-sm font-medium text-gray-700">{student.remindersSent} Sent</div>
                                        {student.lastReminderAt && <div className="text-[10px] text-gray-400">Last: {new Date(student.lastReminderAt).toLocaleDateString()}</div>}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button
                                            disabled={student.status === 'submitted'}
                                            className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg disabled:opacity-30 disabled:pointer-events-none transition-all"
                                            title="Send Individual Reminder"
                                        >
                                            <Mail className="w-5 h-5" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const StatsTile = ({ label, value, color }) => {
    const colors = {
        blue: 'text-blue-600 bg-blue-50',
        green: 'text-green-600 bg-green-50',
        yellow: 'text-yellow-600 bg-yellow-50',
        purple: 'text-purple-600 bg-purple-50'
    };

    return (
        <div className="card text-center py-4">
            <div className={`inline-flex p-2 rounded-lg mb-2 ${colors[color]}`}>
                <BarChart2 className="w-5 h-5" />
            </div>
            <div className="text-2xl font-bold text-gray-900">{value}</div>
            <div className="text-xs font-medium text-gray-500 uppercase tracking-widest">{label}</div>
        </div>
    );
};

export default TrackingDashboard;
