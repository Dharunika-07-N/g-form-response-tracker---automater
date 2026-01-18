import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

const PublicFormPage = () => {
    const { uniqueLinkId } = useParams();
    const navigate = useNavigate();
    const [form, setForm] = useState(null);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState({});
    const [studentInfo, setStudentInfo] = useState({
        registerNo: '',
        studentName: '',
        studentEmail: ''
    });
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchForm();
    }, [uniqueLinkId]);

    const fetchForm = async () => {
        try {
            const response = await api.get(`/public/forms/${uniqueLinkId}`);
            setForm(response.data);
        } catch (err) {
            setError(err.response?.data?.error || 'Form not found or inaccessible');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');
        try {
            await api.post(`/public/forms/${uniqueLinkId}/submit`, {
                ...studentInfo,
                answers: formData
            });
            navigate('/thank-you');
        } catch (err) {
            setError(err.response?.data?.error || 'Submission failed');
            setSubmitting(false);
        }
    };

    if (loading) return (
        <div className="min-h-screen flex flex-col items-center justify-center gap-4">
            <Loader2 className="w-10 h-10 animate-spin text-primary-600" />
            <p className="text-gray-500 font-medium">Loading form...</p>
        </div>
    );

    if (error) return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4">
            <div className="card max-w-md w-full text-center border-t-4 border-t-red-500">
                <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                <h1 className="text-xl font-bold text-gray-900 mb-2">Access Denied</h1>
                <p className="text-gray-500 mb-6">{error}</p>
                <button onClick={() => window.location.reload()} className="btn btn-secondary w-full">Try Again</button>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4">
            <div className="max-w-3xl mx-auto">
                <div className="card mb-8 border-t-8 border-t-primary-600">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">{form.title}</h1>
                    <p className="text-gray-600 text-lg mb-6">{form.description}</p>
                    <div className="flex items-center gap-2 text-sm text-red-600 font-semibold bg-red-50 w-fit px-3 py-1 rounded-full">
                        <AlertCircle className="w-4 h-4" />
                        Deadline: {new Date(form.deadline).toLocaleString()}
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* Student Identification */}
                    <div className="card space-y-6">
                        <h2 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-4">Student Information</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Register Number *</label>
                                <input
                                    type="text" required className="input" placeholder="e.g. 21CS001"
                                    value={studentInfo.registerNo} onChange={(e) => setStudentInfo({ ...studentInfo, registerNo: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
                                <input
                                    type="text" required className="input" placeholder="e.g. Alice Smith"
                                    value={studentInfo.studentName} onChange={(e) => setStudentInfo({ ...studentInfo, studentName: e.target.value })}
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">Email Address *</label>
                                <input
                                    type="email" required className="input" placeholder="e.g. alice@student.edu"
                                    value={studentInfo.studentEmail} onChange={(e) => setStudentInfo({ ...studentInfo, studentEmail: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Form Questions */}
                    <div className="space-y-6">
                        {form.questions.map((q) => (
                            <div key={q.question_id} className="card">
                                <label className="block text-base font-bold text-gray-900 mb-4">
                                    {q.question_text} {q.is_required && <span className="text-red-500">*</span>}
                                </label>

                                {q.question_type === 'short_text' && (
                                    <input
                                        type="text"
                                        required={q.is_required}
                                        className="input"
                                        placeholder="Your answer"
                                        onChange={(e) => setFormData({ ...formData, [q.question_id]: e.target.value })}
                                    />
                                )}

                                {q.question_type === 'long_text' && (
                                    <textarea
                                        required={q.is_required}
                                        className="input min-h-[120px]"
                                        placeholder="Your answer"
                                        onChange={(e) => setFormData({ ...formData, [q.question_id]: e.target.value })}
                                    />
                                )}

                                {q.question_type === 'file_upload' && (
                                    <div className="mt-2">
                                        <input
                                            type="file"
                                            required={q.is_required}
                                            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
                                        />
                                        <p className="mt-2 text-xs text-gray-400">PDF, DOCX, JPG supported. Max 10MB.</p>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full btn btn-primary py-4 text-lg shadow-lg shadow-primary-500/20"
                    >
                        {submitting ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Submit Assignment'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default PublicFormPage;
