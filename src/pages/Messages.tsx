import React, { useEffect, useState } from 'react';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
  IonList, IonItem, IonAvatar, IonLabel, IonIcon,
  IonFab, IonFabButton, IonModal, IonButton, IonButtons,
  IonInput, IonCheckbox, IonText,
} from '@ionic/react';
import { addOutline, peopleOutline } from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  getConversationList, getGroups, createGroup, getAllUsers,
} from '../services/fakeApi';
import { Group, User } from '../types';
import { formatTime } from '../utils/format';
import './Messages.css';

const Messages: React.FC = () => {
  const { currentUser } = useAuth();
  const history = useHistory();

  const [conversations, setConversations] = useState<ReturnType<typeof getConversationList>>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);

  useEffect(() => {
    if (!currentUser) return;
    refresh();
    const interval = setInterval(refresh, 3000);
    return () => clearInterval(interval);
  }, [currentUser]);

  const refresh = () => {
    if (!currentUser) return;
    setConversations(getConversationList(currentUser.id));
    setGroups(getGroups(currentUser.id));
  };

  const openGroupModal = () => {
    setAllUsers(getAllUsers().filter(u => u.id !== currentUser?.id));
    setGroupName('');
    setSelectedMembers([]);
    setShowModal(true);
  };

  const toggleMember = (userId: string) => {
    setSelectedMembers(prev =>
      prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
    );
  };

  const handleCreateGroup = () => {
    if (!groupName.trim() || selectedMembers.length === 0 || !currentUser) return;
    const g = createGroup(groupName.trim(), selectedMembers, currentUser.id);
    setShowModal(false);
    history.push(`/group/${g.id}`);
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Messages</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="msg-content">
        {/* Conversations directes */}
        <p className="section-title">Conversations</p>
        {conversations.length === 0 ? (
          <p className="no-content">Aucune conversation — cherche un utilisateur via 🔍</p>
        ) : (
          <IonList lines="inset">
            {conversations.map(({ user, lastMsg, unread }) => (
              <IonItem
                key={user.id}
                className="conv-item"
                onClick={() => history.push(`/conversation/${user.id}`)}
              >
                <IonAvatar slot="start">
                  <img src={user.avatar} alt={user.username} />
                </IonAvatar>
                <IonLabel>
                  <div className="conv-name">{user.username}</div>
                  <div className="conv-preview">
                    {lastMsg.mediaBase64 ? '📷 Photo' : lastMsg.content}
                  </div>
                </IonLabel>
                <div slot="end" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                  <span className="conv-time">{formatTime(lastMsg.createdAt)}</span>
                  {unread > 0 && <span className="unread-badge">{unread}</span>}
                </div>
              </IonItem>
            ))}
          </IonList>
        )}

        {/* Groupes */}
        <p className="section-title">Groupes</p>
        {groups.length === 0 ? (
          <p className="no-content">Aucun groupe</p>
        ) : (
          <IonList lines="inset">
            {groups.map(group => (
              <IonItem
                key={group.id}
                className="conv-item"
                onClick={() => history.push(`/group/${group.id}`)}
              >
                <div slot="start" className="group-icon">
                  <IonIcon icon={peopleOutline} />
                </div>
                <IonLabel>
                  <div className="conv-name">{group.name}</div>
                  <div className="conv-preview">{group.memberIds.length} membres</div>
                </IonLabel>
              </IonItem>
            ))}
          </IonList>
        )}

        <IonFab vertical="bottom" horizontal="end" slot="fixed">
          <IonFabButton onClick={openGroupModal}>
            <IonIcon icon={addOutline} />
          </IonFabButton>
        </IonFab>

        {/* Modal de création de groupe */}
        <IonModal isOpen={showModal} onDidDismiss={() => setShowModal(false)}>
          <IonHeader>
            <IonToolbar>
              <IonTitle>Nouveau groupe</IonTitle>
              <IonButtons slot="end">
                <IonButton onClick={() => setShowModal(false)}>Annuler</IonButton>
              </IonButtons>
            </IonToolbar>
          </IonHeader>
          <IonContent className="ion-padding">
            <IonInput
              placeholder="Nom du groupe"
              value={groupName}
              onIonInput={e => setGroupName(e.detail.value!)}
              style={{ '--background': '#1a1a1a', '--padding-start': '12px', borderRadius: '10px', marginBottom: 16 }}
            />
            <IonText><p style={{ color: '#888', fontSize: 13, margin: '0 0 8px' }}>Sélectionner des membres</p></IonText>
            <IonList className="modal-member-list">
              {allUsers.map(user => (
                <IonItem key={user.id} className="member-check-item">
                  <IonAvatar slot="start" style={{ width: 36, height: 36 }}>
                    <img src={user.avatar} alt={user.username} />
                  </IonAvatar>
                  <IonLabel>{user.username}</IonLabel>
                  <IonCheckbox
                    slot="end"
                    checked={selectedMembers.includes(user.id)}
                    onIonChange={() => toggleMember(user.id)}
                  />
                </IonItem>
              ))}
            </IonList>
            <IonButton
              expand="block"
              style={{ marginTop: 16 }}
              disabled={!groupName.trim() || selectedMembers.length === 0}
              onClick={handleCreateGroup}
            >
              Créer le groupe
            </IonButton>
          </IonContent>
        </IonModal>
      </IonContent>
    </IonPage>
  );
};

export default Messages;
