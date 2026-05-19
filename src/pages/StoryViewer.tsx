import React, { useEffect, useState } from 'react';
import {
  IonPage, IonContent, IonIcon, IonAvatar, IonButton,
} from '@ionic/react';
import { closeOutline, chevronForwardOutline, chevronBackOutline } from 'ionicons/icons';
import { useParams, useHistory } from 'react-router-dom';
import { getStoriesByUser, getUserById } from '../services/fakeApi';
import { Story, User } from '../types';
import { formatTime } from '../utils/format';

const isVideo = (src: string) => src.startsWith('data:video/');

const StoryViewer: React.FC = () => {
  const { userId } = useParams<{ userId: string }>();
  const history = useHistory();
  const [stories, setStories] = useState<Story[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setUser(getUserById(userId) || null);
    setStories(getStoriesByUser(userId));
    setIndex(0);
  }, [userId]);

  const current = stories[index];

  if (!current || !user) {
    return (
      <IonPage>
        <IonContent style={{ '--background': '#000', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ textAlign: 'center', color: '#fff', paddingTop: 120 }}>
            <p>Aucune story disponible</p>
            <IonButton fill="clear" onClick={() => history.goBack()}>Retour</IonButton>
          </div>
        </IonContent>
      </IonPage>
    );
  }

  return (
    <IonPage>
      <IonContent style={{ '--background': '#000' }}>
        {/* Image de fond */}
        <div style={{
          position: 'relative',
          width: '100%',
          height: '100vh',
          overflow: 'hidden',
        }}>
          {isVideo(current.mediaBase64) ? (
            <video
              key={current.id}
              src={current.mediaBase64}
              autoPlay
              loop
              muted
              playsInline
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <img
              src={current.mediaBase64}
              alt="story"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          )}

          {/* Barre de progression (segments) */}
          <div style={{ position: 'absolute', top: 12, left: 12, right: 12, display: 'flex', gap: 4 }}>
            {stories.map((_, i) => (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: 3,
                  borderRadius: 2,
                  background: i <= index ? '#fff' : 'rgba(255,255,255,0.3)',
                }}
              />
            ))}
          </div>

          {/* Infos utilisateur */}
          <div style={{
            position: 'absolute',
            top: 28,
            left: 16,
            right: 48,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}>
            <IonAvatar style={{ width: 36, height: 36, border: '2px solid #fff' }}>
              <img src={user.avatar} alt={user.username} />
            </IonAvatar>
            <div>
              <div style={{ color: '#fff', fontWeight: 700, fontSize: 14, textShadow: '0 1px 4px rgba(0,0,0,0.6)' }}>
                {user.username}
              </div>
              <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 11 }}>
                {formatTime(current.createdAt)}
              </div>
            </div>
          </div>

          {/* Bouton fermer */}
          <IonButton
            fill="clear"
            style={{ position: 'absolute', top: 20, right: 8 }}
            onClick={() => history.goBack()}
          >
            <IonIcon slot="icon-only" icon={closeOutline} style={{ color: '#fff', fontSize: 28 }} />
          </IonButton>

          {/* Navigation précédent / suivant */}
          {index > 0 && (
            <IonButton
              fill="clear"
              style={{ position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)' }}
              onClick={() => setIndex(i => i - 1)}
            >
              <IonIcon slot="icon-only" icon={chevronBackOutline} style={{ color: '#fff', fontSize: 28 }} />
            </IonButton>
          )}
          {index < stories.length - 1 && (
            <IonButton
              fill="clear"
              style={{ position: 'absolute', right: 0, top: '50%', transform: 'translateY(-50%)' }}
              onClick={() => setIndex(i => i + 1)}
            >
              <IonIcon slot="icon-only" icon={chevronForwardOutline} style={{ color: '#fff', fontSize: 28 }} />
            </IonButton>
          )}

          {/* Légende */}
          {current.caption && (
            <div style={{
              position: 'absolute',
              bottom: 40,
              left: 0,
              right: 0,
              textAlign: 'center',
              padding: '0 24px',
            }}>
              <span style={{
                background: 'rgba(0,0,0,0.5)',
                color: '#fff',
                fontSize: 16,
                padding: '8px 16px',
                borderRadius: 20,
                backdropFilter: 'blur(4px)',
              }}>
                {current.caption}
              </span>
            </div>
          )}
        </div>
      </IonContent>
    </IonPage>
  );
};

export default StoryViewer;
