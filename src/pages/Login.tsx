import React, { useState } from 'react';
import {
  IonPage, IonContent, IonInput, IonButton, IonText, IonRouterLink,
} from '@ionic/react';
import { useHistory } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

const Login: React.FC = () => {
  const { login } = useAuth();
  const history = useHistory();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = () => {
    setError('');
    try {
      login(email.trim(), password);
      history.replace('/home');
    } catch (e: any) {
      setError(e.message);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleLogin();
  };

  return (
    <IonPage>
      <IonContent className="auth-content">
        <div className="auth-container">
          <div className="auth-logo">
            <div className="auth-logo-text">Snapshoot</div>
            <div className="auth-logo-sub">Partagez vos moments</div>
          </div>
          <div className="auth-form" onKeyDown={handleKeyDown}>
            <IonInput
              className="auth-input"
              type="email"
              placeholder="Email"
              value={email}
              onIonInput={e => setEmail(e.detail.value!)}
            />
            <IonInput
              className="auth-input"
              type="password"
              placeholder="Mot de passe"
              value={password}
              onIonInput={e => setPassword(e.detail.value!)}
            />
            {error && (
              <IonText>
                <p className="auth-error">{error}</p>
              </IonText>
            )}
            <IonButton expand="block" className="auth-btn" onClick={handleLogin}>
              Se connecter
            </IonButton>
            <p className="auth-link">
              Pas encore de compte ?{' '}
              <IonRouterLink routerLink="/register">S'inscrire</IonRouterLink>
            </p>
            <p className="auth-link" style={{ fontSize: 12, color: '#444', marginTop: 16 }}>
              Compte test : alice@snapshoot.com / password123
            </p>
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Login;
