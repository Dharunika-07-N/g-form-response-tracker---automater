import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Plus, Trash2, Save, X, ChevronDown, ChevronUp } from 'lucide-react';

const FormBuilder = () => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [deadline, setDeadline] = useState('');
    const [questions, setQuestions] = useState([
        { text: 'Full Name', type: 'short_text', required: true, options: [] },
        { text: 'Register Number', type: 'short_text', required: true, options: [] }
    ]);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const addQuestion = () => {
        setQuestions([...questions, { text: '', type: 'short_text', required: false, options: [] }]);
    };

    const removeQuestion = (index) => {
        setQuestions(questions.filter((_, i) => i !== index));
    };

    const updateQuestion = (index, field, value) => {
        const newQuestions = [...questions];
        newQuestions[index][field] = value;
        setQuestions(newQuestions);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('/faculty/forms', {
                title,
                description,
                deadline,
                questions
            });
            navigate('/dashboard/forms');
        } catch (error) {
            alert('Failed to create form');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto pb-20">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Create New Form</h1>
                    <p className="text-gray-500">Design your assignment submission form</p>
                </div>
                <div className="flex gap-3">
                    <button onClick={() => navigate(-1)} className="btn btn-secondary">
                        Cancel
                    </button>
                    <button onClick={handleSubmit} disabled={loading} className="btn btn-primary">
                        {loading ? 'Creating...' : <><Save className="w-4 h-4" /> Create Form</>}
                    </button>
                </div>
            </div>

            <div className="space-y-6">
                {/* Basic Info */}
                <div className="card space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Form Title</label>
                        <input
                            type="text"
                            className="input text-lg font-semibold"
                            placeholder="e.g. Data Structures Assignment 1"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                        <textarea
                            className="input min-h-[100px]"
                            placeholder="Provide instructions for students..."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        />
                    </div>
                    <div className="w-1/2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Submission Deadline</label>
                        <input
                            type="datetime-local"
                            className="input"
                            value={deadline}
                            onChange={(e) => setDeadline(e.target.value)}
                        />
                    </div>
                </div>

                {/* Questions */}
                <div className="space-y-4">
                    <h2 className="text-lg font-semibold text-gray-900 flex items-center justify-between">
                        Form Questions
                        <span className="text-sm font-normal text-gray-500">{questions.length} Questions</span>
                    </h2>

                    {questions.map((q, index) => (
                        <div key={index} className="card relative group">
                            <div className="absolute right-4 top-4 flex gap-2">
                                <button
                                    onClick={() => removeQuestion(index)}
                                    className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                                >
                                    <Trash2 className="w-5 h-5" />
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pr-12">
                                <div className="md:col-span-2">
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Question Text</label>
                                    <input
                                        type="text"
                                        className="input font-medium"
                                        placeholder="Enter question..."
                                        value={q.text}
                                        onChange={(e) => updateQuestion(index, 'text', e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Question Type</label>
                                    <select
                                        className="input bg-white"
                                        value={q.type}
                                        onChange={(e) => updateQuestion(index, 'type', e.target.value)}
                                    >
                                        <option value="short_text">Short Answer</option>
                                        <option value="long_text">Paragraph</option>
                                        <option value="mcq">Multiple Choice</option>
                                        <option value="checkbox">Checkboxes</option>
                                        <option value="file_upload">File Upload</option>
                                        <option value="date">Date</option>
                                    </select>
                                </div>
                            </div>

                            {['mcq', 'checkbox'].includes(q.type) && (
                                <div className="mt-4 border-t border-gray-100 pt-4">
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Options</label>
                                    {/* Option management logic here */}
                                    <div className="text-sm text-gray-400 italic">Option management coming soon...</div>
                                </div>
                            )}

                            <div className="mt-4 flex items-center gap-4 border-t border-gray-100 pt-4">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={q.required}
                                        onChange={(e) => updateQuestion(index, 'required', e.target.checked)}
                                        className="w-4 h-4 text-primary-600 rounded"
                                    />
                                    <span className="text-sm text-gray-600">Required</span>
                                </label>
                            </div>
                        </div>
                    ))}

                    <button
                        onClick={addQuestion}
                        className="w-full py-4 border-2 border-dashed border-gray-200 rounded-xl text-gray-500 hover:border-primary-300 hover:text-primary-600 hover:bg-primary-50 transition-all flex items-center justify-center gap-2"
                    >
                        <Plus className="w-5 h-5" /> Add New Question
                    </button>
                </div>
            </div>
        </div>
    );
};

export default FormBuilder;
