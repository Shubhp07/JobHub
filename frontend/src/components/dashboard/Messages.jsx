import React, { useState, useMemo } from "react";
import {
  Search,
  Send,
  Paperclip,
  MoreVertical,
  Star,
  Archive,
  MessageSquare,
} from "lucide-react";
import PageHeader from "../shared/PageHeader";

const INITIAL_CONVERSATIONS = [
  {
    id: 1,
    name: "Sarah Chen",
    title: "HR Manager at TechCorp",
    avatar:
      "https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=60&h=60&fit=crop",
    lastMessage: "Thank you for your interest in the Senior Developer position...",
    timestamp: "2h ago",
    unread: 2,
    online: true,
  },
  {
    id: 2,
    name: "Michael Rodriguez",
    title: "Recruiter at StartupXYZ",
    avatar:
      "https://images.pexels.com/photos/697509/pexels-photo-697509.jpeg?auto=compress&cs=tinysrgb&w=60&h=60&fit=crop",
    lastMessage: "I'd like to schedule a call to discuss the Frontend Engineer role.",
    timestamp: "1d ago",
    unread: 0,
    online: false,
  },
  {
    id: 3,
    name: "Emily Johnson",
    title: "Talent Acquisition at InnovateLab",
    avatar:
      "https://images.pexels.com/photos/712513/pexels-photo-712513.jpeg?auto=compress&cs=tinysrgb&w=60&h=60&fit=crop",
    lastMessage: "Your application has been reviewed and we're impressed!",
    timestamp: "2d ago",
    unread: 1,
    online: true,
  },
  {
    id: 4,
    name: "David Kim",
    title: "Engineering Manager at DataFlow",
    avatar:
      "https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg?auto=compress&cs=tinysrgb&w=60&h=60&fit=crop",
    lastMessage: "The technical interview went well. Next steps...",
    timestamp: "3d ago",
    unread: 0,
    online: false,
  },
];

const INITIAL_MESSAGES = [
  {
    id: 1,
    senderId: 1,
    content:
      "Hi! Thank you for your interest in the Senior Developer position at TechCorp. I've reviewed your application and I'm impressed with your background.",
    timestamp: "10:30 AM",
    isOwn: false,
  },
  {
    id: 2,
    senderId: "me",
    content:
      "Thank you for reaching out! I'm very excited about this opportunity. Could you tell me more about the team structure and the projects I'd be working on?",
    timestamp: "10:45 AM",
    isOwn: true,
  },
  {
    id: 3,
    senderId: 1,
    content:
      "Absolutely! You'd be joining our frontend team of 8 developers. We're currently working on a major platform redesign using React and TypeScript.",
    timestamp: "11:00 AM",
    isOwn: false,
  },
  {
    id: 4,
    senderId: "me",
    content:
      "That sounds great! I have extensive experience with React and TypeScript, and I really enjoy mentoring. What would be the next steps?",
    timestamp: "11:15 AM",
    isOwn: true,
  },
  {
    id: 5,
    senderId: 1,
    content:
      "I'd like to schedule a technical interview with our lead developer. Are you available this Thursday or Friday afternoon?",
    timestamp: "2:30 PM",
    isOwn: false,
  },
];

const Messages = () => {
  const [selectedConversation, setSelectedConversation] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [newMessage, setNewMessage] = useState("");
  const [threadMessages, setThreadMessages] = useState(INITIAL_MESSAGES);

  const filteredConversations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return INITIAL_CONVERSATIONS;
    return INITIAL_CONVERSATIONS.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const selectedConv = INITIAL_CONVERSATIONS.find(
    (conv) => conv.id === selectedConversation
  );

  const handleSendMessage = () => {
    const text = newMessage.trim();
    if (!text) return;
    setThreadMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        senderId: "me",
        content: text,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        isOwn: true,
      },
    ]);
    setNewMessage("");
  };

  return (
    <div className="min-h-full bg-surface flex-1">
      <PageHeader
        title="Messages"
        subtitle="Communicate directly with hiring managers and recruiters."
        showSearch={false}
        showViewToggle={false}
      />

      <div className="p-8 max-w-7xl mx-auto">
        <div className="bg-surface-bright rounded-2xl border border-line shadow-sm overflow-hidden h-[640px] flex flex-col md:flex-row">
          {/* Conversations List */}
          <aside className="w-full md:w-80 lg:w-96 border-b md:border-b-0 md:border-r border-line flex flex-col shrink-0">
            <div className="p-4 border-b border-line">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant h-4 w-4" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search conversations..."
                  className="w-full pl-9 pr-4 py-2 text-xs border border-line rounded-full focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-surface text-on-surface placeholder-on-surface-variant"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-line">
              {filteredConversations.map((conversation) => {
                const isSelected = selectedConversation === conversation.id;
                return (
                  <button
                    key={conversation.id}
                    type="button"
                    onClick={() => setSelectedConversation(conversation.id)}
                    className={`w-full text-left p-4 transition-colors flex items-start gap-3 ${
                      isSelected
                        ? "bg-surface border-l-2 border-l-indigo-600 dark:border-l-indigo-400"
                        : "hover:bg-surface-variant/50"
                    }`}
                  >
                    <div className="relative shrink-0">
                      <img
                        src={conversation.avatar}
                        alt={conversation.name}
                        className="w-10 h-10 rounded-full object-cover border border-line"
                      />
                      {conversation.online && (
                        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-surface-bright rounded-full" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-0.5">
                        <span className="text-sm font-semibold text-on-surface truncate">
                          {conversation.name}
                        </span>
                        <span className="text-[10px] font-mono text-on-surface-variant shrink-0">
                          {conversation.timestamp}
                        </span>
                      </div>
                      <p className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium truncate mb-0.5">
                        {conversation.title}
                      </p>
                      <p className="text-xs text-on-surface-variant truncate">
                        {conversation.lastMessage}
                      </p>
                    </div>

                    {conversation.unread > 0 && (
                      <span className="bg-indigo-600 text-white font-mono text-[10px] font-semibold rounded-full w-5 h-5 flex items-center justify-center shrink-0 mt-1">
                        {conversation.unread}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Chat Area */}
          <div className="flex-1 flex flex-col min-w-0">
            {selectedConv ? (
              <>
                <div className="px-6 py-4 border-b border-line bg-surface/60 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative shrink-0">
                      <img
                        src={selectedConv.avatar}
                        alt={selectedConv.name}
                        className="w-10 h-10 rounded-full object-cover border border-line"
                      />
                      {selectedConv.online && (
                        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-surface-bright rounded-full" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-serif text-lg text-on-surface truncate leading-tight">
                        {selectedConv.name}
                      </h3>
                      <p className="text-xs text-on-surface-variant truncate">
                        {selectedConv.title}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      className="p-2 text-on-surface-variant hover:text-on-surface rounded-full hover:bg-surface-variant transition-colors"
                      aria-label="Star conversation"
                    >
                      <Star className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      className="p-2 text-on-surface-variant hover:text-on-surface rounded-full hover:bg-surface-variant transition-colors"
                      aria-label="Archive conversation"
                    >
                      <Archive className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      className="p-2 text-on-surface-variant hover:text-on-surface rounded-full hover:bg-surface-variant transition-colors"
                      aria-label="Conversation options"
                    >
                      <MoreVertical className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  {threadMessages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${
                        message.isOwn ? "justify-end" : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-xs lg:max-w-md px-4 py-3 text-sm leading-relaxed ${
                          message.isOwn
                            ? "bg-stone-900 dark:bg-indigo-600 text-white rounded-2xl rounded-br-sm"
                            : "bg-surface text-on-surface border border-line rounded-2xl rounded-bl-sm"
                        }`}
                      >
                        <p>{message.content}</p>
                        <p
                          className={`text-[10px] font-mono mt-1.5 ${
                            message.isOwn ? "text-stone-300 dark:text-indigo-200" : "text-on-surface-variant"
                          }`}
                        >
                          {message.timestamp}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-4 border-t border-line bg-surface-bright">
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      className="p-2 text-on-surface-variant hover:text-on-surface rounded-full hover:bg-surface-variant transition-colors"
                      aria-label="Attach file"
                    >
                      <Paperclip className="h-4 w-4" />
                    </button>
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleSendMessage();
                        }
                      }}
                      placeholder="Write a message..."
                      className="flex-1 px-4 py-2.5 text-sm border border-line rounded-full focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-surface text-on-surface placeholder-on-surface-variant"
                    />
                    <button
                      type="button"
                      onClick={handleSendMessage}
                      disabled={!newMessage.trim()}
                      className="px-4 py-2.5 bg-stone-900 dark:bg-indigo-600 hover:bg-indigo-700 disabled:bg-surface-variant disabled:text-on-surface-variant text-white rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shadow-sm"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Send
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center p-8 text-center">
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-surface-variant border border-line flex items-center justify-center mx-auto mb-3">
                    <MessageSquare className="w-5 h-5 text-on-surface-variant" />
                  </div>
                  <h3 className="font-serif text-xl text-on-surface mb-1">
                    No conversation selected
                  </h3>
                  <p className="text-xs text-on-surface-variant">
                    Choose a thread from the left to read and reply.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Messages;
