"use client";

import { useState } from "react";
import { BotIcon, XIcon, SendHorizontalIcon } from "lucide-react";
export default function Chatbot() {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="fixed right-6 bottom-20 lg:bottom-6 z-50">

            {isOpen && (
                <div className="mb-4 flex h-110 w-[min(350px,calc(100vw-48px))] flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-2xl">

                    {/* Header */}
                    <div className="flex items-center justify-between bg-primary p-4 text-white">
                        <div className="flex items-center gap-2">
                            <BotIcon size={24} />
                            <h3 className="font-semibold">LMS Assistant</h3>
                        </div>

                        <button
                            aria-label="Close chatbot"
                            onClick={() => setIsOpen(false)}
                            className="cursor-pointer"
                        >
                            <XIcon size={20} />
                        </button>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-4">
                        <div className="rounded-lg bg-surface-hover p-3 text-sm">
                            Hello! 👋 How can I help you today?
                        </div>
                    </div>

                    {/* Input */}
                    <div className="flex gap-2 border-t border-border p-3">
                        <input
                            type="text"
                            aria-label="Chat message"
                            placeholder="Type your message..."
                            className="min-w-0 flex-1 rounded-md border border-border bg-background px-3 py-2 outline-none focus:border-primary"
                        />

                        <button
                            aria-label="Send message"
                            className="cursor-pointer rounded-md bg-primary p-3 text-white"
                        >
                            <SendHorizontalIcon size={18} />
                        </button>
                    </div>

                </div>
            )}

            {/* Floating Button */}
            <button
                aria-label="Toggle chatbot"
                aria-expanded={isOpen}
                onClick={() => setIsOpen(!isOpen)}
                className="ml-auto flex size-14 cursor-pointer items-center justify-center rounded-full bg-primary text-white shadow-lg transition-transform hover:scale-110"
            >
                {isOpen ? <XIcon size={26} /> : <BotIcon size={28} />}
            </button>

        </div>
    );
}