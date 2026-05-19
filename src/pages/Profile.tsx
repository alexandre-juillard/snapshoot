import React, { useEffect, useRef, useState } from 'react';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
  IonAvatar, IonButton, IonModal, IonButtons, IonInput, IonText,
  IonIcon, IonAlert,
} from '@ionic/react';
import { createOutline, trashOutline } from 'ionicons/icons';
import { useAuth } from '../context/AuthContext';
import { getStoriesByUser, updateUser, deleteUser } from '../services/fakeApi';
import { Story } from '../types';
import { useHistory } from 'react-router-dom';
import './Profile.css';

const Profile: React.FC = () => {
  const { currentUser, logout, refreshUser } = useAuth();
  const history = useHistory();
  const [stories, setStories] = useState<Story[]>([]);
  const [showEdit, setShowEdit] = useState(false);
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [newBio, setNewBio] = useState('');
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (currentUser) {
      setStories(getStoriesByUser(currentUser.id));
    }
  }, [currentUser]);

  const openEdit = () => {
    setNewUsername(currentUser?.username ?? '');
    setNewBio(currentUser?.bio ?? '');
    setAvatarPreview(null);
    setShowEdit(true);
  };

  const handleSaveEdit = () => {
    if (!currentUser || !newUsername.trim()) return;
    updateUser(currentUser.id, {
      username: newUsername.trim(),
      bio: newBio.trim(),
      ...(avatarPreview ? { avatar: avatarPreview } : {}),
    });
    refreshUser();
    setShowEdit(false);
  };

  const handleAvatarSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => setAvatarPreview(ev.target?.result as string);
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleDeleteAccount = () => {
    if (!currentUser) return;
    deleteUser(currentUser.id);
    logout();
    history.replace('/login');
  };

  if (!currentUser) return null;

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Profil</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={openEdit}>
              <IonIcon slot="icon-only" icon={createOutline} />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent className="profile-content">
        <div className="profile-header-section">
          <div className="profile-avatar-wrap" onClick={openEdit}>
            <IonAvatar>
              <img src={currentUser.avatar} alt={currentUser.username} />
            </IonAvatar>
          </div>
          <div className="profile-username">{currentUser.username}</div>
          <div className="profile-email">{currentUser.email}</div>
          {currentUser.bio && <div className="profile-bio">{currentUser.bio}</div>}
          <IonButton className="profile-edit-btn" size="small" onClick={openEdit}>
            Modifier le profil
          </IonButton>
        </div>

        {/* Stories de l'utilisateur */}
        <p className="section-label">Mes stories ({stories.length})</p>
        {stories.length === 0 ? (
          <p style={{ color: '#444', textAlign: 'center', fontSize: 14, padding: '0 24px' }}>
            Aucune story active — publie une photo depuis l'onglet Stories
          </p>
        ) : (
          <div className="stories-mini-row">
            {stories.map(s => (
              <img
                key={s.id}
                src={s.mediaBase64}
                alt="story"
                className="story-mini-thumb"
                onClick={() => history.push(`/story/${currentUser.id}`)}
              />
            ))}
          </div>
        )}

        <IonButton
          expand="block"
          className="logout-btn"
          onClick={logout}
          style={{ margin: '24px 16px 8px' }}
        >
          Se déconnecter
        </IonButton>

        <IonButton
          expand="block"
          fill="clear"
          color="danger"
          style={{ margin: '0 16px 16px' }}
          onClick={() => setShowDeleteAlert(true)}
        >
          <IonIcon slot="start" icon={trashOutline} />
          Supprimer le compte
        </IonButton>

        {/* Modal d'édition du profil */}
        <IonModal isOpen={showEdit} onDidDismiss={() => setShowEdit(false)}>
          <IonHeader>
            <IonToolbar>
              <IonTitle>Modifier le profil</IonTitle>
              <IonButtons slot="end">
                <IonButton onClick={() => setShowEdit(false)}>Annuler</IonButton>
              </IonButtons>
            </IonToolbar>
          </IonHeader>
          <IonContent className="ion-padding">
            {/* Avatar */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 24 }}>
              <IonAvatar style={{ width: 80, height: 80, cursor: 'pointer' }} onClick={() => fileInputRef.current?.click()}>
                <img src={avatarPreview ?? currentUser.avatar} alt="" />
              </IonAvatar>
              <IonText style={{ fontSize: 13, color: '#FFD60A', marginTop: 8 }}>
                <span onClick={() => fileInputRef.current?.click()}>Changer la photo</span>
              </IonText>
            </div>
            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              style={{ display: 'none' }}
              onChange={handleAvatarSelect}
            />
            <IonInput
              className="edit-input"
              placeholder="Nom d'utilisateur"
              value={newUsername}
              onIonInput={e => setNewUsername(e.detail.value!)}
            />
            <IonInput
              className="edit-input"
              placeholder="Bio"
              value={newBio}
              onIonInput={e => setNewBio(e.detail.value!)}
            />
            <IonButton expand="block" onClick={handleSaveEdit} disabled={!newUsername.trim()}>
              Enregistrer
            </IonButton>
          </IonContent>
        </IonModal>

        <IonAlert
          isOpen={showDeleteAlert}
          onDidDismiss={() => setShowDeleteAlert(false)}
          header="Supprimer le compte"
          message="Cette action est irréversible. Confirmer ?"
          buttons={[
            { text: 'Annuler', role: 'cancel' },
            { text: 'Supprimer', role: 'destructive', handler: handleDeleteAccount },
          ]}
        />
      </IonContent>
    </IonPage>
  );
};

export default Profile;
