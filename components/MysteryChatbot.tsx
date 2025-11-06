import React, { useState, useEffect, useRef } from 'react';
import { getChatbotResponse } from '../services/geminiService';

const HeartbeatIcon = ({ onClick, isOpening }: { onClick: () => void; isOpening: boolean }) => (
    <button 
        onClick={onClick} 
        className={`relative group transition-all duration-500 ${isOpening ? 'scale-110 opacity-0' : 'scale-100 opacity-100'}`} 
        aria-label="Open Hope Chat"
    >
        <svg 
            width="64" 
            height="64" 
            viewBox="0 0 24 24" 
            className="relative text-brand-accent animate-beat group-hover:animate-glow" 
            xmlns="http://www.w3.org/2000/svg"
        >
            <path 
                fill="currentColor" 
                d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
            />
        </svg>
    </button>
);


interface Message {
    sender: 'user' | 'bot';
    text: string;
}

const MysteryChatbot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [userInput, setUserInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isOpening, setIsOpening] = useState(false);
    const [ttsSettings, setTtsSettings] = useState({ rate: 1, volume: 1 });

    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    useEffect(() => {
        const lastMessage = messages[messages.length - 1];
        if (lastMessage?.sender === 'bot' && isOpen) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(lastMessage.text);
            utterance.rate = ttsSettings.rate;
            utterance.volume = ttsSettings.volume;
            window.speechSynthesis.speak(utterance);
        }
    }, [messages, ttsSettings, isOpen]);

    const handleIconClick = () => {
        setIsOpening(true);
        setTimeout(() => {
            setIsOpen(true);
            if (messages.length === 0) {
                setMessages([{ sender: 'bot', text: "You've found a direct line to hope! Ask anything about our work, donations, or stories—and let's talk from the heart." }]);
            }
        }, 500);
    };
    
    const handleClose = () => {
        window.speechSynthesis.cancel();
        setIsOpen(false);
        setIsOpening(false);
    };

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!userInput.trim()) return;

        const newUserMessage: Message = { sender: 'user', text: userInput };
        setMessages(prev => [...prev, newUserMessage]);
        setUserInput('');
        setIsLoading(true);

        const botResponse = await getChatbotResponse(userInput);
        const newBotMessage: Message = { sender: 'bot', text: botResponse };
        
        setMessages(prev => [...prev, newBotMessage]);
        setIsLoading(false);
    };

    const chatInterface = (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center animate-fade-in p-4">
            <div className="bg-white dark:bg-brand-blue rounded-2xl shadow-2xl w-full max-w-md h-[70vh] flex flex-col overflow-hidden">
                <header className="p-4 border-b dark:border-gray-700 flex justify-between items-center">
                    <h3 className="font-bold text-lg text-brand-blue dark:text-white">Hope Chat</h3>
                    <button onClick={handleClose} className="text-gray-500 hover:text-gray-800 dark:hover:text-white text-2xl font-bold">&times;</button>
                </header>
                <div className="flex-grow p-4 overflow-y-auto space-y-4">
                    {messages.map((msg, index) => (
                        <div key={index} className={`flex items-end gap-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-xs md:max-w-sm px-4 py-2 rounded-2xl ${msg.sender === 'user' ? 'bg-brand-cyan text-white rounded-br-none' : 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-bl-none'}`}>
                                <p>{msg.text}</p>
                            </div>
                        </div>
                    ))}
                    {isLoading && (
                         <div className="flex items-end gap-2 justify-start">
                            <div className="max-w-xs md:max-w-sm px-4 py-2 rounded-2xl bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-bl-none">
                                <div className="flex items-center space-x-1">
                                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></span>
                                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-pulse [animation-delay:0.2s]"></span>
                                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-pulse [animation-delay:0.4s]"></span>
                                </div>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>
                <div className="p-4 border-t dark:border-gray-700">
                    <form onSubmit={handleSendMessage} className="flex gap-2">
                        <input type="text" value={userInput} onChange={e => setUserInput(e.target.value)} placeholder="Ask a question..." className="flex-grow px-4 py-2 rounded-full bg-gray-100 dark:bg-gray-700 border-transparent focus:border-brand-cyan focus:ring-brand-cyan" />
                        <button type="submit" className="bg-brand-cyan hover:bg-brand-teal text-white font-bold p-3 rounded-full flex items-center justify-center w-12 h-12">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );

    return (
        <>
            {isOpen && chatInterface}
            <div className="fixed bottom-6 right-6 z-40">
                <HeartbeatIcon onClick={handleIconClick} isOpening={isOpening} />
            </div>
        </>
    );
};

export default MysteryChatbot;