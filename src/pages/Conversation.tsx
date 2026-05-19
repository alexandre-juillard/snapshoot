import React, { useEffect, useRef, useState } from 'react';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
  IonButtons, IonBackButton, IonAvatar, IonIcon, IonButton,
} from '@ionic/react';
import { sendOutline, imageOutline } from 'ionicons/icons';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  getConversation, sendMessage, markMessagesAsRead, getUserById,
} from '../services/fakeApi';
import { Message, User } from '../types';
import { formatTime } from '../utils/format';
import './Conversation.css';

const Conversation: React.FC = () => {
  const { userId } = useParams<{ userId: string }>();
  const { currentUser } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [otherUser, setOtherUser] = useState<User | null>(null);
  const [text, setText] = useState('');
  const [mediaPreview, setMediaPreview] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const user = getUserById(userId);
    setOtherUser(user || null);
    loadMessages();
    // Polling toutes les 2s
    const interval = setInterval(loadMessages, 2000);
    return () => clearInterval(interval);
  }, [userId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadMessages = () => {
    if (!currentUser) return;
    markMessagesAsRead(userId, currentUser.id);
    setMessages(getConversation(currentUser.id, userId));
  };

  const handleSend = () => {
    if (!text.trim() && !mediaPreview) return;
    sendMessage(currentUser!.id, userId, text.trim(), mediaPreview ?? undefined);
    setText('');
    setMediaPreview(null);
    loadMessages();
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => setMediaPreview(ev.target?.result as string);
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) handleSend();
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/messages" />
          </IonButtons>
          {otherUser && (
            <IonTitle>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <IonAvatar style={{ width: 30, height: 30 }}>
                  <img src={otherUser.avatar} alt={otherUser.username} />
                </IonAvatar>
                {otherUser.username}
              </div>
            </IonTitle>
          )}
        </IonToolbar>
      </IonHeader>

      <IonContent className="chat-content">
        <div className="messages-list">
          {messages.map(msg => {
            const isMine = msg.senderId === currentUser?.id;
            return (
              <div key={msg.id} className={`bubble-row ${isMine ? 'mine' : ''}`}>
                {!isMine && otherUser && (
                  <IonAvatar className="bubble-avatar">
                    <img src={otherUser.avatar} alt="" />
                  </IonAvatar>
                )}
                <div>
                  <div className={`bubble ${isMine ? 'mine' : 'theirs'}`}>
                    {msg.mediaBase64 && <img src={msg.mediaBase64} alt="media" />}
                    {msg.content && <span>{msg.content}</span>}
                  </div>
                  <div className="bubble-time">{formatTime(msg.createdAt)}</div>
                </div>
              </div>
            );
          })}
          {mediaPreview && (
            <div style={{ padding: '4px 12px' }}>
              <img src={mediaPreview} alt="aperçu" style={{ maxWidth: 120, borderRadius: 10 }} />
              <IonButton fill="clear" size="small" onClick={() => setMediaPreview(null)}>✕</IonButton>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Barre d'envoi */}
        <div className="chat-input-bar">
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            style={{ display: 'none' }}
            onChange={handleFileSelect}
          />
          <IonButton fill="clear" className="chat-media-btn" onClick={() => fileInputRef.current?.click()}>
            <IonIcon slot="icon-only" icon={imageOutline} />
          </IonButton>
          <input
            className="chat-input-native"
            placeholder="Message..."
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            style={{
              flex: 1,
              background: '#1e1e1e',
              color: '#fff',
              border: 'none',
              borderRadius: 20,
              padding: '10px 14px',
              fontSize: 14,
              outline: 'none',
            }}
          />
          <IonButton className="chat-send-btn" onClick={handleSend} disabled={!text.trim() && !mediaPreview}>
            <IonIcon slot="icon-only" icon={sendOutline} />
          </IonButton>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Conversation;
