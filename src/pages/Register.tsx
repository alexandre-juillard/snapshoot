import React, { useState } from 'react';
import {
    IonPage, IonContent, IonInput, IonButton, IonText, IonRouterLink,
} from '@ionic/react';
import { useHistory } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

const Register: React.FC = () => {
    const { register } = useAuth();
    const history = useHistory();
    const [email, setEmail] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleRegister = () => {
        setError('');
        if (!email.trim() || !username.trim() || !password.trim()) {
            setError('Tous les champs sont obligatoires');
            return;
        }
        if (password.length < 6) {
            setError('Le mot de passe doit faire au moins 6 caractères');
            return;
        }
        try {
            register(email.trim(), username.trim(), password);
            history.replace('/home');
        } catch (e: any) {
            setError(e.message);
        }
    };

    return (
        <IonPage>
            <IonContent className="auth-content">
                <div className="auth-container">
                    <div className="auth-logo">
                        <div className="auth-logo-text">Snapshoot</div>
                        <div className="auth-logo-sub">Créer un compte</div>
                    </div>
                    <div className="auth-form">
                        <IonInput
                            className="auth-input"
                            type="text"
                            placeholder="Nom d'utilisateur"
                            value={username}
                            onIonInput={e => setUsername(e.detail.value!)}
                        />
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
                            placeholder="Mot de passe (min. 6 caractères)"
                            value={password}
                            onIonInput={e => setPassword(e.detail.value!)}
                        />
                        {error && (
                            <IonText>
                                <p className="auth-error">{error}</p>
                            </IonText>
                        )}
                        <IonButton expand="block" className="auth-btn" onClick={handleRegister}>
                            S'inscrire
                        </IonButton>
                        <p className="auth-link">
                            Déjà un compte ?{' '}
                            <IonRouterLink routerLink="/login">Se connecter</IonRouterLink>
                        </p>
                        <p className="auth-link" style={{ fontSize: 12, color: '#555', marginTop: 12 }}>
                            ⚠️ Les données ne sont pas persistantes — un compte créé ici disparaitra au rechargement de la page. Les comptes de test (alice@, bob@...) sont toujours disponibles.
                        </p>
                    </div>
                </div>
            </IonContent>
        </IonPage>
    );
};

export default Register;
