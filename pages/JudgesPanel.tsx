
import React, { useState, useEffect } from 'react';
import { onAuthStateChange, signInWithPassword, signOut, getProjects, getMyScores, submitOrUpdateScore } from '../services/supabaseService';
import { Project, Score } from '../types';
import { Button, Card } from '../components/UI';

interface ProjectScoringCardProps {
    project: Project;
    initialScore?: Score;
    judgeId: string;
    onScoreSubmit: () => void;
}

const ProjectScoringCard: React.FC<ProjectScoringCardProps> = ({ project, initialScore, judgeId, onScoreSubmit }) => {
    const [innovation, setInnovation] = useState(initialScore?.innovation || 5);
    const [impact, setImpact] = useState(initialScore?.impact || 5);
    const [presentation, setPresentation] = useState(initialScore?.presentation || 5);
    const [feedback, setFeedback] = useState(initialScore?.feedback || '');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        const scoreData = {
            project_id: project.id,
            judge_id: judgeId,
            innovation,
            impact,
            presentation,
            feedback,
        };
        
        const { error } = await submitOrUpdateScore(scoreData);
        setLoading(false);
        if (error) {
            setMessage('Error: ' + error.message);
        } else {
            setMessage('Score submitted successfully!');
            onScoreSubmit();
            setTimeout(() => setMessage(''), 3000);
        }
    };

    return (
        <Card className="p-6 mb-8">
            <h3 className="text-2xl font-bold text-brand-blue dark:text-white">{project.name}</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">{project.description}</p>
            <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-4">
                    {['innovation', 'impact', 'presentation'].map(criterion => (
                        <div key={criterion}>
                            <label className="capitalize block font-semibold mb-2">{criterion}</label>
                            <div className="flex items-center gap-4">
                                <input
                                    type="range"
                                    min="1"
                                    max="10"
                                    value={{ innovation, impact, presentation }[criterion as keyof Omit<Score, 'id' | 'project_id' | 'judge_id' | 'feedback'>]}
                                    onChange={e => {
                                        const value = Number(e.target.value);
                                        if (criterion === 'innovation') setInnovation(value);
                                        if (criterion === 'impact') setImpact(value);
                                        if (criterion === 'presentation') setPresentation(value);
                                    }}
                                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
                                />
                                <span className="font-bold text-lg text-brand-cyan">{({ innovation, impact, presentation } as any)[criterion]}</span>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="mb-4">
                    <label className="block font-semibold mb-2">Feedback</label>
                    <textarea value={feedback} onChange={e => setFeedback(e.target.value)} placeholder="Provide constructive feedback..." rows={4} className="w-full px-4 py-3 rounded-md bg-gray-100 dark:bg-gray-700 border-transparent focus:border-brand-cyan focus:ring-brand-cyan"></textarea>
                </div>
                <div className="flex justify-end items-center gap-4">
                    {message && <p className="text-green-600">{message}</p>}
                    <Button type="submit" variant="primary" disabled={loading}>{loading ? 'Submitting...' : 'Submit Score'}</Button>
                </div>
            </form>
        </Card>
    );
}


const JudgesPanel = () => {
    const [session, setSession] = useState<any | null>(null);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    const [projects, setProjects] = useState<Project[]>([]);
    const [scores, setScores] = useState<Score[]>([]);

    useEffect(() => {
        const { data: { subscription } } = onAuthStateChange((_event, session) => {
            setSession(session);
        });
        setLoading(false);
        return () => {
            subscription?.unsubscribe();
        };
    }, []);

    useEffect(() => {
        if (session) {
            fetchData();
        } else {
            // Clear data on logout
            setProjects([]);
            setScores([]);
        }
    }, [session]);
    
    const fetchData = async () => {
        if (!session) return;
        const { data: projectsData, error: projectsError } = await getProjects();
        if (projectsData) {
            setProjects(projectsData);
        } else if (projectsError) {
            console.error("Error fetching projects:", projectsError);
        }
        
        const { data: scoresData, error: scoresError } = await getMyScores(session.user.id);
        if (scoresData) {
            setScores(scoresData);
        } else if (scoresError) {
            console.error("Error fetching scores:", scoresError);
        }
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        const { error: authError } = await signInWithPassword(email, password);
        if (authError) {
            setError(authError.message);
        }
        // No need to set session here, onAuthStateChange will handle it
        setLoading(false);
    };

    const handleLogout = async () => {
        await signOut();
    };

    if (loading && !session) {
        return <div className="text-center py-20">Loading...</div>;
    }

    if (!session) {
        return (
            <div className="container mx-auto px-6 py-12 animate-fade-in">
                <div className="max-w-md mx-auto">
                    <Card className="p-8">
                        <h1 className="text-3xl font-bold text-center mb-6 text-brand-blue dark:text-white">Judge Login</h1>
                        <p className="text-center text-sm text-gray-500 mb-4">You can add new judges from the Supabase dashboard.</p>
                        <form onSubmit={handleLogin} className="space-y-6">
                            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" required className="w-full px-4 py-3 rounded-md bg-gray-100 dark:bg-gray-700 border-transparent focus:border-brand-cyan focus:ring-brand-cyan" />
                            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" required className="w-full px-4 py-3 rounded-md bg-gray-100 dark:bg-gray-700 border-transparent focus:border-brand-cyan focus:ring-brand-cyan" />
                            {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                            <Button type="submit" variant="primary" className="w-full" disabled={loading}>Login</Button>
                        </form>
                    </Card>
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-6 py-12 animate-fade-in">
            <header className="flex justify-between items-center mb-12">
                <div>
                    <h1 className="text-4xl font-extrabold text-brand-blue dark:text-white">Judges Panel</h1>
                    <p className="text-gray-600 dark:text-gray-400">Welcome, {session.user.email}</p>
                </div>
                <Button onClick={handleLogout} variant="accent">Logout</Button>
            </header>

            <div>
                {projects.length > 0 ? (
                    projects.map(project => (
                        <ProjectScoringCard
                            key={project.id}
                            project={project}
                            initialScore={scores.find(s => s.project_id === project.id)}
                            judgeId={session.user.id}
                            onScoreSubmit={fetchData} // Refetch scores after submission
                        />
                    ))
                ) : (
                    <p>No projects found. Please add projects to the 'projects' table in your Supabase dashboard.</p>
                )}
            </div>
        </div>
    );
};

export default JudgesPanel;
