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
  Bell,
  BellOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAuth } from "@/contexts/AuthContext";
import {
  collection,
  addDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  getDocs,
  updateDoc,
  doc,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { ChatMessage, User as UserType } from "@/types";
import { toast } from "sonner";

interface Contact extends UserType {
  isOnline: boolean;
  lastSeen?: Date;
  unreadCount: number;
  lastMessage?: {
    content: string;
    timestamp: Date;
    isFromMe: boolean;
  };
}

export const RealTimeMessaging: React.FC = () => {
  const { currentUser } = useAuth();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [sendingMessage, setSendingMessage] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Notification permission and setup
  useEffect(() => {
    if (Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  // Show notification for new messages
  const showNotification = (message: ChatMessage, senderName: string) => {
    if (
      Notification.permission === "granted" &&
      message.senderId !== currentUser?.uid &&
      document.visibilityState === "hidden"
    ) {
      const notification = new Notification(`New message from ${senderName}`, {
        body: message.message,
        icon: "/placeholder.svg",
        badge: "/placeholder.svg",
      });

      notification.onclick = () => {
        window.focus();
        notification.close();
      };

      setTimeout(() => notification.close(), 5000);
    }
  };

  // Fetch contacts based on user role
  const fetchContacts = async () => {
    if (!currentUser) return;

    try {
      setLoading(true);
      let contactsQuery;

      switch (currentUser.role) {
        case "admin":
          // Admin can chat with all doctors
          contactsQuery = query(
            collection(db, "users"),
            where("role", "==", "doctor"),
          );
          break;
        case "doctor":
          // Doctor can chat with all patients
          contactsQuery = query(
            collection(db, "users"),
            where("role", "==", "patient"),
          );
          break;
        case "patient":
          // Patient can chat with all doctors
          contactsQuery = query(
            collection(db, "users"),
            where("role", "==", "doctor"),
          );
          break;
        default:
          return;
      }

      const contactsSnapshot = await getDocs(contactsQuery);
      const contactsList = contactsSnapshot.docs.map((doc) => ({
        ...doc.data(),
        uid: doc.id,
        isOnline: Math.random() > 0.5, // Mock online status
        unreadCount: 0,
      })) as Contact[];

      setContacts(contactsList);
    } catch (error) {
      console.error("Error fetching contacts:", error);
      toast.error("Failed to load contacts");
    } finally {
      setLoading(false);
    }
  };

  // Real-time message listener
  useEffect(() => {
    if (!currentUser || !selectedContact) return;

    const messagesQuery = query(
      collection(db, "messages"),
      where("participants", "array-contains", currentUser.uid),
      orderBy("timestamp", "asc"),
    );

    const unsubscribe = onSnapshot(messagesQuery, (snapshot) => {
      const messagesList = snapshot.docs
        .map((doc) => ({
          id: doc.id,
          ...doc.data(),
          timestamp: doc.data().timestamp?.toDate() || new Date(),
        }))
        .filter(
          (msg) =>
            (msg.senderId === currentUser.uid &&
              msg.receiverId === selectedContact.uid) ||
            (msg.senderId === selectedContact.uid &&
              msg.receiverId === currentUser.uid),
        ) as ChatMessage[];

      setMessages(messagesList);

      // Show notification for new messages
      const latestMessage = messagesList[messagesList.length - 1];
      if (
        latestMessage &&
        latestMessage.senderId !== currentUser.uid &&
        !latestMessage.read
      ) {
        showNotification(latestMessage, selectedContact.displayName || "User");
        toast.info(`New message from ${selectedContact.displayName || "User"}`);
      }
    });

    return () => unsubscribe();
  }, [currentUser, selectedContact]);

  // Fetch contacts on component mount
  useEffect(() => {
    fetchContacts();
  }, [currentUser]);

  // Auto-scroll to bottom when new messages arrive
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const filteredContacts = contacts.filter((contact) =>
    contact.displayName?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedContact || !currentUser) return;

    setSendingMessage(true);
    try {
      const messageData = {
        senderId: currentUser.uid,
        receiverId: selectedContact.uid,
        message: newMessage,
        timestamp: serverTimestamp(),
        read: false,
        type: "text",
        participants: [currentUser.uid, selectedContact.uid],
      };

      await addDoc(collection(db, "messages"), messageData);
      setNewMessage("");

      // Show success toast
      toast.success("Message sent");
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error("Failed to send message");
    } finally {
      setSendingMessage(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const markMessagesAsRead = async () => {
    if (!currentUser || !selectedContact) return;

    try {
      const unreadMessages = messages.filter(
        (msg) => msg.senderId === selectedContact.uid && !msg.read,
      );

      for (const message of unreadMessages) {
        await updateDoc(doc(db, "messages", message.id), { read: true });
      }
    } catch (error) {
      console.error("Error marking messages as read:", error);
    }
  };

  // Mark messages as read when contact is selected
  useEffect(() => {
    if (selectedContact && messages.length > 0) {
      markMessagesAsRead();
    }
  }, [selectedContact, messages]);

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

  const getContactTitle = () => {
    switch (currentUser?.role) {
      case "admin":
        return "Doctors";
      case "doctor":
        return "Patients";
      case "patient":
        return "Doctors";
      default:
        return "Contacts";
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-140px)] flex bg-white rounded-lg border">
      {/* Contacts Sidebar */}
      <div className="w-80 border-r flex flex-col">
        <div className="p-4 border-b">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xl font-semibold">Messages</h2>
            <Badge variant="outline" className="text-xs">
              {getContactTitle()}
            </Badge>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder={`Search ${getContactTitle().toLowerCase()}...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <ScrollArea className="flex-1">
          <div className="p-2">
            {filteredContacts.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">
                  No {getContactTitle().toLowerCase()} found
                </p>
              </div>
            ) : (
              filteredContacts.map((contact) => (
                <div
                  key={contact.uid}
                  className={`flex items-center space-x-3 p-3 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors ${
                    selectedContact?.uid === contact.uid
                      ? "bg-blue-50 border-blue-200 border"
                      : ""
                  }`}
                  onClick={() => setSelectedContact(contact)}
                >
                  <div className="relative">
                    <Avatar className="w-12 h-12">
                      <AvatarImage
                        src={`https://api.dicebear.com/7.x/initials/svg?seed=${contact.displayName}`}
                      />
                      <AvatarFallback>
                        {contact.displayName
                          ?.split(" ")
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
                        {contact.displayName || "Unknown User"}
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
                        {contact.isOnline ? (
                          <span className="text-green-600">Online</span>
                        ) : (
                          contact.lastSeen && formatLastSeen(contact.lastSeen)
                        )}
                      </span>
                    </div>
                    {contact.lastMessage && (
                      <p className="text-sm text-gray-600 truncate mt-1">
                        {contact.lastMessage.isFromMe ? "You: " : ""}
                        {contact.lastMessage.content}
                      </p>
                    )}
                  </div>
                </div>
              ))
            )}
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
                      src={`https://api.dicebear.com/7.x/initials/svg?seed=${selectedContact.displayName}`}
                    />
                    <AvatarFallback>
                      {selectedContact.displayName
                        ?.split(" ")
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
                    {selectedContact.displayName || "Unknown User"}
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
                <Button variant="ghost" size="sm" title="Voice Call">
                  <Phone className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm" title="Video Call">
                  <Video className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm" title="Toggle Notifications">
                  <Bell className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm">
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Messages */}
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4">
                {messages.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>
                      Start a conversation with {selectedContact.displayName}
                    </p>
                  </div>
                ) : (
                  messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${
                        message.senderId === currentUser?.uid
                          ? "justify-end"
                          : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                          message.senderId === currentUser?.uid
                            ? "bg-blue-600 text-white"
                            : "bg-gray-100 text-gray-900"
                        }`}
                      >
                        <p className="text-sm">{message.message}</p>
                        <div
                          className={`flex items-center justify-end space-x-1 mt-1 text-xs ${
                            message.senderId === currentUser?.uid
                              ? "text-blue-100"
                              : "text-gray-500"
                          }`}
                        >
                          <span>{formatTime(message.timestamp)}</span>
                          {message.senderId === currentUser?.uid && (
                            <CheckCheck
                              className={`w-3 h-3 ${
                                message.read ? "text-blue-200" : "text-blue-300"
                              }`}
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>

            {/* Message Input */}
            <div className="p-4 border-t bg-gray-50">
              <div className="flex items-end space-x-2">
                <Button variant="ghost" size="sm" title="Attach File">
                  <Paperclip className="w-4 h-4" />
                </Button>
                <div className="flex-1 relative">
                  <Input
                    placeholder="Type your message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    className="pr-10"
                    disabled={sendingMessage}
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    className="absolute right-1 top-1/2 transform -translate-y-1/2"
                    title="Add Emoji"
                  >
                    <Smile className="w-4 h-4" />
                  </Button>
                </div>
                <Button
                  onClick={handleSendMessage}
                  disabled={!newMessage.trim() || sendingMessage}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {sendingMessage ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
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
                Choose a {getContactTitle().slice(0, -1).toLowerCase()} to start
                messaging
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
