import React, { useEffect, useRef, useState } from 'react';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
  IonButtons, IonBackButton, IonAvatar, IonIcon, IonButton, IonText,
} from '@ionic/react';
import { sendOutline, imageOutline, peopleOutline } from 'ionicons/icons';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  getGroupById, getGroupMessages, sendGroupMessage, getUserById,
} from '../services/fakeApi';
import { Group, GroupMessage, User } from '../types';
import { formatTime } from '../utils/format';
import './Conversation.css';

const GroupConversation: React.FC = () => {
  const { groupId } = useParams<{ groupId: string }>();
  const { currentUser } = useAuth();
  const [messages, setMessages] = useState<GroupMessage[]>([]);
  const [group, setGroup] = useState<Group | null>(null);
  const [members, setMembers] = useState<User[]>([]);
  const [text, setText] = useState('');
  const [mediaPreview, setMediaPreview] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const g = getGroupById(groupId);
    setGroup(g || null);
    if (g) setMembers(g.memberIds.map(id => getUserById(id)!).filter(Boolean));
    loadMessages();
    const interval = setInterval(loadMessages, 2000);
    return () => clearInterval(interval);
  }, [groupId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadMessages = () => setMessages(getGroupMessages(groupId));

  const handleSend = () => {
    if (!text.trim() && !mediaPreview) return;
    sendGroupMessage(groupId, currentUser!.id, text.trim(), mediaPreview ?? undefined);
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

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/messages" />
          </IonButtons>
          <IonTitle>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <IonIcon icon={peopleOutline} style={{ fontSize: 20 }} />
              {group?.name ?? 'Groupe'}
            </div>
          </IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="chat-content">
        {/* Membres du groupe */}
        <div style={{ display: 'flex', gap: 8, padding: '10px 16px', overflowX: 'auto', borderBottom: '1px solid #1a1a1a' }}>
          {members.map(m => (
            <div key={m.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, minWidth: 44 }}>
              <IonAvatar style={{ width: 36, height: 36 }}>
                <img src={m.avatar} alt={m.username} />
              </IonAvatar>
              <IonText style={{ fontSize: 10, color: '#888' }}>{m.username}</IonText>
            </div>
          ))}
        </div>

        <div className="messages-list">
          {messages.map(msg => {
            const isMine = msg.senderId === currentUser?.id;
            const sender = getUserById(msg.senderId);
            return (
              <div key={msg.id} className={`bubble-row ${isMine ? 'mine' : ''}`}>
                {!isMine && sender && (
                  <IonAvatar className="bubble-avatar">
                    <img src={sender.avatar} alt="" />
                  </IonAvatar>
                )}
                <div>
                  {!isMine && (
                    <div style={{ fontSize: 11, color: '#666', marginBottom: 2, marginLeft: 4 }}>
                      {sender?.username}
                    </div>
                  )}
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
            placeholder="Message..."
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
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

export default GroupConversation;
