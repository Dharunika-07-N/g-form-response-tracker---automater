import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Plus, MoreVertical, Copy, Share2, BarChart2, ExternalLink } from 'lucide-react';

const FormList = () => {
    const [forms, setForms] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchForms();
    }, []);

    const fetchForms = async () => {
        try {
            const response = await api.get('/faculty/forms');
            setForms(response.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div>Loading forms...</div>;

    return (
        <div>
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">My Forms</h1>
                    <p className="text-gray-500">Manage and track your assignment forms</p>
                </div>
                <Link to="/dashboard/forms/new" className="btn btn-primary">
                    <Plus className="w-4 h-4" /> Create Form
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {forms.map((form) => (
                    <div key={form.form_id} className="card hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-4">
                            <div className="bg-primary-50 text-primary-600 p-2 rounded-lg">
                                <Share2 className="w-5 h-5" />
                            </div>
                            <button className="text-gray-400 hover:text-gray-600">
                                <MoreVertical className="w-5 h-5" />
                            </button>
                        </div>

                        <h3 className="text-lg font-bold text-gray-900 mb-1">{form.title}</h3>
                        <p className="text-sm text-gray-500 line-clamp-2 mb-4">{form.description}</p>

                        <div className="space-y-3 mb-6">
                            <div className="flex items-center justify-between text-xs text-gray-400 uppercase font-bold tracking-wider">
                                <span>Deadline</span>
                                <span className="text-red-500">{new Date(form.deadline).toLocaleDateString()}</span>
                            </div>
                            <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                                <div className="bg-primary-500 h-full w-2/3"></div>
                            </div>
                            <div className="flex justify-between text-xs font-medium text-gray-500">
                                <span>45 Submissions</span>
                                <span>65% Rate</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                            <Link
                                to={`/dashboard/tracking/${form.form_id}`}
                                className="btn btn-secondary text-xs"
                            >
                                <BarChart2 className="w-4 h-4" /> Track
                            </Link>
                            <a
                                href={form.sheet_url}
                                target="_blank"
                                rel="noreferrer"
                                className="btn btn-secondary text-xs"
                            >
                                <ExternalLink className="w-4 h-4" /> Sheet
                            </a>
                        </div>
                    </div>
                ))}

                {forms.length === 0 && (
                    <div className="col-span-full py-20 text-center border-2 border-dashed border-gray-200 rounded-2xl">
                        <p className="text-gray-500">No forms created yet.</p>
                        <Link to="/dashboard/forms/new" className="text-primary-600 font-semibold mt-2 inline-block">
                            Create your first form
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
};

export default FormList;
