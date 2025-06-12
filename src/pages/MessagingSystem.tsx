import React, { useState, useRef, useEffect } from "react";
import {
  MessageSquare,
  Send,
  Search,
  Phone,
  Video,
  MoreHorizontal,
  Paperclip,
  Smile,
  User,
  Clock,
  CheckCheck,
  Circle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/contexts/AuthContext";
import { ChatMessage } from "@/types";

interface Contact {
  id: string;
  name: string;
  role: "doctor" | "patient" | "admin";
  avatar?: string;
  isOnline: boolean;
  lastSeen?: Date;
  unreadCount: number;
  lastMessage?: {
    content: string;
    timestamp: Date;
    isFromMe: boolean;
  };
}

const mockContacts: Contact[] = [
  {
    id: "c1",
    name: "Dr. Michael Chen",
    role: "doctor",
    isOnline: true,
    unreadCount: 2,
    lastMessage: {
      content: "The test results are ready for review.",
      timestamp: new Date(Date.now() - 5 * 60000),
      isFromMe: false,
    },
  },
  {
    id: "c2",
    name: "Sarah Johnson",
    role: "patient",
    isOnline: false,
    lastSeen: new Date(Date.now() - 30 * 60000),
    unreadCount: 0,
    lastMessage: {
      content: "Thank you for the appointment reminder.",
      timestamp: new Date(Date.now() - 2 * 60 * 60000),
      isFromMe: true,
    },
  },
  {
    id: "c3",
    name: "Dr. Emily Davis",
    role: "doctor",
    isOnline: true,
    unreadCount: 1,
    lastMessage: {
      content: "Can we schedule a consultation for tomorrow?",
      timestamp: new Date(Date.now() - 15 * 60000),
      isFromMe: false,
    },
  },
  {
    id: "c4",
    name: "Hospital Admin",
    role: "admin",
    isOnline: false,
    lastSeen: new Date(Date.now() - 4 * 60 * 60000),
    unreadCount: 0,
    lastMessage: {
      content: "System maintenance scheduled for tonight.",
      timestamp: new Date(Date.now() - 24 * 60 * 60000),
      isFromMe: false,
    },
  },
];

const mockMessages: ChatMessage[] = [
  {
    id: "m1",
    senderId: "c1",
    receiverId: "current-user",
    message: "Hello! I've reviewed your recent test results.",
    timestamp: new Date(Date.now() - 30 * 60000),
    read: true,
    type: "text",
  },
  {
    id: "m2",
    senderId: "current-user",
    receiverId: "c1",
    message: "Thank you, Doctor. Are there any concerns?",
    timestamp: new Date(Date.now() - 25 * 60000),
    read: true,
    type: "text",
  },
  {
    id: "m3",
    senderId: "c1",
    receiverId: "current-user",
    message:
      "Everything looks good. Your blood pressure has improved significantly.",
    timestamp: new Date(Date.now() - 20 * 60000),
    read: true,
    type: "text",
  },
  {
    id: "m4",
    senderId: "current-user",
    receiverId: "c1",
    message:
      "That's great news! Should I continue with the current medication?",
    timestamp: new Date(Date.now() - 15 * 60000),
    read: true,
    type: "text",
  },
  {
    id: "m5",
    senderId: "c1",
    receiverId: "current-user",
    message:
      "Yes, continue for another month. Let's schedule a follow-up appointment.",
    timestamp: new Date(Date.now() - 10 * 60000),
    read: true,
    type: "text",
  },
  {
    id: "m6",
    senderId: "c1",
    receiverId: "current-user",
    message: "The test results are ready for review.",
    timestamp: new Date(Date.now() - 5 * 60000),
    read: false,
    type: "text",
  },
];

export const MessagingSystem: React.FC = () => {
  const { currentUser } = useAuth();
  const [selectedContact, setSelectedContact] = useState<Contact | null>(
    mockContacts[0],
  );
  const [messages, setMessages] = useState<ChatMessage[]>(mockMessages);
  const [newMessage, setNewMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const filteredContacts = mockContacts.filter((contact) =>
    contact.name.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const currentMessages = messages.filter(
    (msg) =>
      (msg.senderId === selectedContact?.id &&
        msg.receiverId === "current-user") ||
      (msg.senderId === "current-user" &&
        msg.receiverId === selectedContact?.id),
  );

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [currentMessages]);

  const handleSendMessage = () => {
    if (!newMessage.trim() || !selectedContact) return;

    const message: ChatMessage = {
      id: Date.now().toString(),
      senderId: "current-user",
      receiverId: selectedContact.id,
      message: newMessage,
      timestamp: new Date(),
      read: false,
      type: "text",
    };

    setMessages([...messages, message]);
    setNewMessage("");

    // Simulate response (in real app, this would come from the server)
    setTimeout(() => {
      const response: ChatMessage = {
        id: (Date.now() + 1).toString(),
        senderId: selectedContact.id,
        receiverId: "current-user",
        message: "Thank you for your message. I'll get back to you shortly.",
        timestamp: new Date(),
        read: false,
        type: "text",
      };
      setMessages((prev) => [...prev, response]);
    }, 2000);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const formatLastSeen = (date: Date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / 60000);

    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return date.toLocaleDateString();
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "doctor":
        return "bg-blue-100 text-blue-800";
      case "patient":
        return "bg-green-100 text-green-800";
      case "admin":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="h-[calc(100vh-140px)] flex bg-white rounded-lg border">
      {/* Contacts Sidebar */}
      <div className="w-80 border-r flex flex-col">
        <div className="p-4 border-b">
          <h2 className="text-xl font-semibold mb-3">Messages</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search conversations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <ScrollArea className="flex-1">
          <div className="p-2">
            {filteredContacts.map((contact) => (
              <div
                key={contact.id}
                className={`flex items-center space-x-3 p-3 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors ${
                  selectedContact?.id === contact.id
                    ? "bg-blue-50 border-blue-200 border"
                    : ""
                }`}
                onClick={() => setSelectedContact(contact)}
              >
                <div className="relative">
                  <Avatar className="w-12 h-12">
                    <AvatarImage
                      src={`https://api.dicebear.com/7.x/initials/svg?seed=${contact.name}`}
                    />
                    <AvatarFallback>
                      {contact.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                  {contact.isOnline && (
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium text-gray-900 truncate">
                      {contact.name}
                    </h3>
                    {contact.unreadCount > 0 && (
                      <Badge className="bg-blue-600 text-white">
                        {contact.unreadCount}
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <Badge
                      variant="secondary"
                      className={`text-xs ${getRoleBadgeColor(contact.role)}`}
                    >
                      {contact.role}
                    </Badge>
                    <span className="text-xs text-gray-500">
                      {contact.lastMessage &&
                        formatTime(contact.lastMessage.timestamp)}
                    </span>
                  </div>
                  {contact.lastMessage && (
                    <p className="text-sm text-gray-600 truncate mt-1">
                      {contact.lastMessage.isFromMe ? "You: " : ""}
                      {contact.lastMessage.content}
                    </p>
                  )}
                  {!contact.isOnline && contact.lastSeen && (
                    <p className="text-xs text-gray-400">
                      Last seen {formatLastSeen(contact.lastSeen)}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {selectedContact ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b bg-gray-50 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <Avatar className="w-10 h-10">
                    <AvatarImage
                      src={`https://api.dicebear.com/7.x/initials/svg?seed=${selectedContact.name}`}
                    />
                    <AvatarFallback>
                      {selectedContact.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                  {selectedContact.isOnline && (
                    <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                  )}
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">
                    {selectedContact.name}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {selectedContact.isOnline ? (
                      <span className="text-green-600">Online</span>
                    ) : (
                      `Last seen ${selectedContact.lastSeen ? formatLastSeen(selectedContact.lastSeen) : "a while ago"}`
                    )}
                  </p>
                </div>
                <Badge
                  variant="secondary"
                  className={getRoleBadgeColor(selectedContact.role)}
                >
                  {selectedContact.role}
                </Badge>
              </div>
              <div className="flex items-center space-x-2">
                <Button variant="ghost" size="sm">
                  <Phone className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm">
                  <Video className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm">
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Messages */}
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4">
                {currentMessages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${
                      message.senderId === "current-user"
                        ? "justify-end"
                        : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                        message.senderId === "current-user"
                          ? "bg-blue-600 text-white"
                          : "bg-gray-100 text-gray-900"
                      }`}
                    >
                      <p className="text-sm">{message.message}</p>
                      <div
                        className={`flex items-center justify-end space-x-1 mt-1 text-xs ${
                          message.senderId === "current-user"
                            ? "text-blue-100"
                            : "text-gray-500"
                        }`}
                      >
                        <span>{formatTime(message.timestamp)}</span>
                        {message.senderId === "current-user" && (
                          <CheckCheck
                            className={`w-3 h-3 ${
                              message.read ? "text-blue-200" : "text-blue-300"
                            }`}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>

            {/* Message Input */}
            <div className="p-4 border-t bg-gray-50">
              <div className="flex items-end space-x-2">
                <Button variant="ghost" size="sm">
                  <Paperclip className="w-4 h-4" />
                </Button>
                <div className="flex-1 relative">
                  <Input
                    placeholder="Type your message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    className="pr-10"
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    className="absolute right-1 top-1/2 transform -translate-y-1/2"
                  >
                    <Smile className="w-4 h-4" />
                  </Button>
                </div>
                <Button
                  onClick={handleSendMessage}
                  disabled={!newMessage.trim()}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <MessageSquare className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Select a conversation
              </h3>
              <p className="text-gray-600">
                Choose a contact to start messaging
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
