import { useState } from 'react';
import { X, Plus, Save } from 'lucide-react';
import { cardAPI } from '../../services/api';

const CATEGORIES = [
    'Eigene Karten',
    'Hardware & Betriebssysteme',
    'Vernetzte Systeme',
    'Anwendungsentwicklung',
    'Wirtschafts- & Sozialkunde'
];

export default function CreateCardModal({ isOpen, onClose, onCardCreated }) {
    const [front, setFront] = useState('');
    const [back, setBack] = useState('');
    const [explanation, setExplanation] = useState('');
    const [category, setCategory] = useState('Eigene Karten');
    const [difficulty, setDifficulty] = useState(3);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!front.trim() || !back.trim()) {
            setError('Bitte Frage und Antwort ausfüllen');
            return;
        }

        setLoading(true);

        try {
            const response = await cardAPI.createCard({
                front: { text: front.trim() },
                back: {
                    text: back.trim(),
                    explanation: explanation.trim() || undefined
                },
                category,
                difficulty
            });

            if (response.data.success) {
                // Reset form
                setFront('');
                setBack('');
                setExplanation('');
                setCategory('Eigene Karten');
                setDifficulty(3);

                // Notify parent
                if (onCardCreated) {
                    onCardCreated(response.data.data.card);
                }

                onClose();
            }
        } catch (err) {
            console.error('Error creating card:', err);
            setError(err.response?.data?.message || 'Fehler beim Erstellen der Karte');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b">
                    <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <Plus className="text-primary-600" size={28} />
                        Neue Lernkarte erstellen
                    </h2>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 transition"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                            {error}
                        </div>
                    )}

                    {/* Front (Question) */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Frage (Vorderseite) *
                        </label>
                        <textarea
                            value={front}
                            onChange={(e) => setFront(e.target.value)}
                            placeholder="Was möchtest du lernen?"
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-none"
                            rows={3}
                            required
                        />
                    </div>

                    {/* Back (Answer) */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Antwort (Rückseite) *
                        </label>
                        <textarea
                            value={back}
                            onChange={(e) => setBack(e.target.value)}
                            placeholder="Die richtige Antwort..."
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-none"
                            rows={3}
                            required
                        />
                    </div>

                    {/* Explanation (Optional) */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Erklärung (optional)
                        </label>
                        <textarea
                            value={explanation}
                            onChange={(e) => setExplanation(e.target.value)}
                            placeholder="Zusätzliche Erklärung oder Merkhilfe..."
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-none"
                            rows={2}
                        />
                    </div>

                    {/* Category & Difficulty */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Kategorie
                            </label>
                            <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                            >
                                {CATEGORIES.map(cat => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Schwierigkeit: {difficulty}
                            </label>
                            <input
                                type="range"
                                min="1"
                                max="5"
                                value={difficulty}
                                onChange={(e) => setDifficulty(parseInt(e.target.value))}
                                className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                            />
                            <div className="flex justify-between text-xs text-gray-500 mt-1">
                                <span>Einfach</span>
                                <span>Schwer</span>
                            </div>
                        </div>
                    </div>

                    {/* Submit Button */}
                    <div className="flex justify-end gap-3 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-3 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition font-semibold"
                        >
                            Abbrechen
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-6 py-3 bg-gradient-to-r from-primary-500 to-primary-700 text-white rounded-lg hover:from-primary-600 hover:to-primary-800 transition font-semibold flex items-center gap-2 disabled:opacity-50"
                        >
                            <Save size={20} />
                            {loading ? 'Speichert...' : 'Karte erstellen'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
