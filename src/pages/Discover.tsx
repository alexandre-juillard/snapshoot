import React, { useState } from 'react';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
  IonSearchbar, IonList, IonItem, IonAvatar, IonLabel,
  IonButton, IonButtons, IonBackButton, IonText,
} from '@ionic/react';
import { useHistory } from 'react-router-dom';
import { searchUsers, getUserByEmail } from '../services/fakeApi';
import { User } from '../types';

const Discover: React.FC = () => {
  const history = useHistory();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<User[]>([]);
  const [searched, setSearched] = useState(false);

  const handleSearch = (value: string) => {
    setQuery(value);
    if (value.trim().length < 2) {
      setResults([]);
      setSearched(false);
      return;
    }
    setSearched(true);
    setResults(searchUsers(value.trim()));
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/home" />
          </IonButtons>
          <IonTitle>Rechercher</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent style={{ '--background': '#0d0d0d' }}>
        <IonSearchbar
          value={query}
          onIonInput={e => handleSearch(e.detail.value!)}
          placeholder="Nom d'utilisateur ou email..."
          style={{ '--background': '#1a1a1a', '--color': '#fff', '--placeholder-color': '#666' }}
        />

        {searched && results.length === 0 && (
          <IonText>
            <p style={{ textAlign: 'center', color: '#555', marginTop: 32 }}>Aucun résultat</p>
          </IonText>
        )}

        <IonList style={{ '--background': '#0d0d0d' }}>
          {results.map(user => (
            <IonItem
              key={user.id}
              style={{ '--background': '#0d0d0d', '--border-color': '#1e1e1e' }}
            >
              <IonAvatar slot="start" style={{ width: 44, height: 44 }}>
                <img src={user.avatar} alt={user.username} />
              </IonAvatar>
              <IonLabel>
                <div style={{ fontWeight: 600, color: '#fff' }}>{user.username}</div>
                <div style={{ fontSize: 12, color: '#666' }}>{user.email}</div>
                {user.bio && <div style={{ fontSize: 12, color: '#888', marginTop: 2 }}>{user.bio}</div>}
              </IonLabel>
              <IonButton
                slot="end"
                fill="outline"
                size="small"
                style={{ '--border-radius': '20px', '--color': '#FFD60A', '--border-color': '#FFD60A' }}
                onClick={() => history.push(`/conversation/${user.id}`)}
              >
                Message
              </IonButton>
            </IonItem>
          ))}
        </IonList>

        {!searched && (
          <IonText>
            <p style={{ textAlign: 'center', color: '#444', marginTop: 48, fontSize: 14 }}>
              Cherche un utilisateur par nom ou email
            </p>
          </IonText>
        )}
      </IonContent>
    </IonPage>
  );
};

export default Discover;
