import { useState, useEffect } from 'react';
import api from '../../services/api';
import { UserPlus, Upload, Search, Filter, Trash2, Edit2, Loader2 } from 'lucide-react';

const StudentManager = () => {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filter, setFilter] = useState({ department: '', semester: '', section: '' });
    const [showAddModal, setShowAddModal] = useState(false);

    useEffect(() => {
        fetchStudents();
    }, [filter]);

    const fetchStudents = async () => {
        try {
            const response = await api.get('/faculty/students', { params: filter });
            setStudents(response.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const filteredStudents = students.filter(s =>
        s.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.register_no.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Student Registry</h1>
                    <p className="text-gray-500">Manage your student database for assignment assignment</p>
                </div>
                <div className="flex gap-3">
                    <button className="btn btn-secondary shadow-sm">
                        <Upload className="w-4 h-4" /> Bulk Import
                    </button>
                    <button onClick={() => setShowAddModal(true)} className="btn btn-primary shadow-lg shadow-primary-500/20">
                        <UserPlus className="w-4 h-4" /> Add Student
                    </button>
                </div>
            </div>

            {/* Filters and Search */}
            <div className="card grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                        type="text"
                        className="input pl-10 text-sm"
                        placeholder="Search by name or register no..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <select
                    className="input text-sm bg-white"
                    value={filter.department}
                    onChange={(e) => setFilter({ ...filter, department: e.target.value })}
                >
                    <option value="">All Departments</option>
                    <option value="CS">Computer Science</option>
                    <option value="IT">Information Technology</option>
                    <option value="ECE">Electronics</option>
                </select>
                <select
                    className="input text-sm bg-white"
                    value={filter.semester}
                    onChange={(e) => setFilter({ ...filter, semester: e.target.value })}
                >
                    <option value="">All Semesters</option>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(s => <option key={s} value={s}>Semester {s}</option>)}
                </select>
                <select
                    className="input text-sm bg-white"
                    value={filter.section}
                    onChange={(e) => setFilter({ ...filter, section: e.target.value })}
                >
                    <option value="">All Sections</option>
                    {['A', 'B', 'C', 'D'].map(s => <option key={s} value={s}>Section {s}</option>)}
                </select>
            </div>

            {/* Table */}
            <div className="card overflow-hidden">
                {loading ? (
                    <div className="py-20 flex flex-col items-center justify-center gap-4">
                        <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
                        <p className="text-gray-500">Fetching student registry...</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 border-b border-gray-100">
                                <tr>
                                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Student Info</th>
                                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Department</th>
                                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Semester</th>
                                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Section</th>
                                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {filteredStudents.map((student) => (
                                    <tr key={student.student_id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="font-semibold text-gray-900">{student.full_name}</div>
                                            <div className="text-xs text-primary-600 font-medium">{student.register_no}</div>
                                            <div className="text-[10px] text-gray-400">{student.email}</div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600 font-medium">{student.department || '-'}</td>
                                        <td className="px-6 py-4 text-sm text-gray-600 font-medium">S{student.semester || '-'}</td>
                                        <td className="px-6 py-4 text-sm text-gray-600 font-medium">{student.section || '-'}</td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button className="p-2 text-gray-400 hover:text-primary-600 transition-colors">
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                <button className="p-2 text-gray-400 hover:text-red-500 transition-colors">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {filteredStudents.length === 0 && (
                                    <tr>
                                        <td colSpan="5" className="px-6 py-20 text-center text-gray-500">
                                            No students found matching your criteria.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default StudentManager;
