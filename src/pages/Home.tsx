import React, { useEffect, useRef, useState } from 'react';
import {
    IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
    IonFab, IonFabButton, IonIcon, IonAvatar, IonSpinner,
    IonModal, IonButton, IonInput, IonButtons, IonText,
} from '@ionic/react';
import { cameraOutline, searchOutline, locationOutline, imagesOutline } from 'ionicons/icons';
import { Geolocation } from '@capacitor/geolocation';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { useHistory } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    getStoriesByLocation, getAllStories, createStory, getUserById, getStoriesByUser,
} from '../services/fakeApi';
import { Story, User } from '../types';
import './Home.css';

// Reverse geocoding via Nominatim (OpenStreetMap, sans clé API)
async function getCityName(lat: number, lng: number): Promise<string> {
    try {
        const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
            { headers: { 'Accept-Language': 'fr' } }
        );
        const data = await res.json();
        return data.address?.city || data.address?.town || data.address?.village || data.address?.county || 'Inconnue';
    } catch {
        return 'Inconnue';
    }
}

const Home: React.FC = () => {
    const { currentUser } = useAuth();
    const history = useHistory();
    const [storyGroups, setStoryGroups] = useState<{ user: User; stories: Story[] }[]>([]);
    const [ownStories, setOwnStories] = useState<Story[]>([]);
    const [loading, setLoading] = useState(true);
    const [gpsInfo, setGpsInfo] = useState<{ city: string; coords: string } | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [caption, setCaption] = useState('');
    const [mediaPreview, setMediaPreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    // Empêche onDidDismiss de réinitialiser l'état quand la caméra native ouvre l'app en arrière-plan
    const isTakingPhotoRef = useRef(false);

    // Détecte si un media base64 est une vidéo
    const isVideo = (src: string) => src.startsWith('data:video/');

    useEffect(() => {
        loadStories();
    }, []);

    const loadStories = async () => {
        setLoading(true);

        // Toujours récupérer les stories de l'utilisateur courant
        if (currentUser) {
            setOwnStories(getStoriesByUser(currentUser.id));
        }

        let rawStories: Story[] = [];
        try {
            const pos = await Geolocation.getCurrentPosition({ timeout: 5000 });
            const { latitude, longitude } = pos.coords;

            // Preuve de géolocalisation : console.log + affichage dans l'UI
            const city = await getCityName(latitude, longitude);
            console.log(`[GPS] ✅ Position obtenue : lat=${latitude.toFixed(5)}, lng=${longitude.toFixed(5)}`);
            console.log(`[GPS] 🏙️  Ville détectée : ${city}`);
            setGpsInfo({ city, coords: `${latitude.toFixed(3)}, ${longitude.toFixed(3)}` });

            rawStories = getStoriesByLocation(latitude, longitude, 50);
        } catch (err) {
            console.warn('[GPS] ⚠️ Géolocalisation indisponible — affichage de toutes les stories');
            setGpsInfo(null);
            rawStories = getAllStories();
        }

        // Regroupe les stories des autres utilisateurs
        const grouped: Record<string, { user: User; stories: Story[] }> = {};
        rawStories.forEach(s => {
            const user = getUserById(s.userId);
            if (!user || user.id === currentUser?.id) return;
            if (!grouped[user.id]) grouped[user.id] = { user, stories: [] };
            grouped[user.id].stories.push(s);
        });
        setStoryGroups(Object.values(grouped));
        setLoading(false);
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = ev => setMediaPreview(ev.target?.result as string);
        reader.readAsDataURL(file);
        e.target.value = '';
    };

    // Ouvre la caméra native via Capacitor (photo uniquement)
    const takePhoto = async () => {
        isTakingPhotoRef.current = true;
        try {
            const photo = await Camera.getPhoto({
                resultType: CameraResultType.DataUrl,
                source: CameraSource.Camera,
                quality: 85,
            });
            if (photo.dataUrl) {
                setMediaPreview(photo.dataUrl);
                setShowModal(true); // Réouvre le modal si fermé par le passage en arrière-plan
            }
        } catch {
            // Annulé par l'utilisateur ou non supporté
        } finally {
            isTakingPhotoRef.current = false;
        }
    };

    // Ouvre la galerie (photo + vidéo via input file)
    const openGallery = () => fileInputRef.current?.click();

    const handlePublish = async () => {
        if (!mediaPreview || !currentUser) return;
        try {
            const pos = await Geolocation.getCurrentPosition({ timeout: 5000 });
            createStory(currentUser.id, mediaPreview, caption, {
                lat: pos.coords.latitude,
                lng: pos.coords.longitude,
            });
        } catch {
            createStory(currentUser.id, mediaPreview, caption, { lat: 48.8566, lng: 2.3522 });
        }
        setShowModal(false);
        setCaption('');
        setMediaPreview(null);
        loadStories();
    };

    return (
        <IonPage>
            <IonHeader>
                <IonToolbar>
                    <IonTitle>Snapshoot</IonTitle>
                    <IonButtons slot="end">
                        <IonButton routerLink="/discover">
                            <IonIcon slot="icon-only" icon={searchOutline} />
                        </IonButton>
                    </IonButtons>
                </IonToolbar>
            </IonHeader>

            <IonContent className="home-content">
                {/* Badge GPS : ville détectée + coordonnées */}
                {gpsInfo && (
                    <div className="gps-badge">
                        <IonIcon icon={locationOutline} />
                        <span>{gpsInfo.city}</span>
                        <span className="gps-coords">({gpsInfo.coords})</span>
                    </div>
                )}

                {loading ? (
                    <div className="center-spinner">
                        <IonSpinner name="crescent" color="primary" />
                    </div>
                ) : (
                    <>
                        {/* Ma story (toujours visible) */}
                        <p className="section-label">Ma story</p>
                        <div className="stories-row">
                            <div
                                className="story-bubble"
                                onClick={() =>
                                    ownStories.length > 0
                                        ? history.push(`/story/${currentUser?.id}`)
                                        : setShowModal(true)
                                }
                            >
                                <div className={`story-ring ${ownStories.length === 0 ? 'story-ring-empty' : ''}`}>
                                    <IonAvatar className="story-avatar">
                                        <img src={currentUser?.avatar} alt="Ma story" />
                                    </IonAvatar>
                                </div>
                                <span className="story-username">
                                    {ownStories.length > 0 ? 'Ma story' : '+ Créer'}
                                </span>
                            </div>
                        </div>

                        {/* Stories des autres utilisateurs */}
                        <p className="section-label">Stories à proximité</p>
                        {storyGroups.length === 0 ? (
                            <p className="no-content">Aucune story à proximité pour l'instant</p>
                        ) : (
                            <div className="stories-row">
                                {storyGroups.map(({ user }) => (
                                    <div
                                        key={user.id}
                                        className="story-bubble"
                                        onClick={() => history.push(`/story/${user.id}`)}
                                    >
                                        <div className="story-ring">
                                            <IonAvatar className="story-avatar">
                                                <img src={user.avatar} alt={user.username} />
                                            </IonAvatar>
                                        </div>
                                        <span className="story-username">{user.username}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                )}

                <IonFab vertical="bottom" horizontal="end" slot="fixed">
                    <IonFabButton onClick={() => setShowModal(true)}>
                        <IonIcon icon={cameraOutline} />
                    </IonFabButton>
                </IonFab>

                <input
                    type="file"
                    accept="image/*,video/*"
                    ref={fileInputRef}
                    style={{ display: 'none' }}
                    onChange={handleFileSelect}
                />

                <IonModal isOpen={showModal} onDidDismiss={() => {
                    // Ne pas réinitialiser si c'est la caméra native qui a temporairement fermé le modal
                    if (!isTakingPhotoRef.current) {
                        setShowModal(false);
                        setMediaPreview(null);
                        setCaption('');
                    }
                }}>
                    <IonHeader>
                        <IonToolbar>
                            <IonTitle>Nouvelle story</IonTitle>
                            <IonButtons slot="end">
                                <IonButton onClick={() => setShowModal(false)}>Fermer</IonButton>
                            </IonButtons>
                        </IonToolbar>
                    </IonHeader>
                    <IonContent className="ion-padding">
                        {mediaPreview ? (
                            <>
                                {/* Aperçu adapté : image ou vidéo */}
                                {isVideo(mediaPreview) ? (
                                    <video
                                        src={mediaPreview}
                                        autoPlay
                                        muted
                                        loop
                                        playsInline
                                        className="story-preview"
                                        style={{ display: 'block' }}
                                    />
                                ) : (
                                    <img src={mediaPreview} alt="aperçu" className="story-preview" />
                                )}
                                <IonButton fill="clear" onClick={() => setMediaPreview(null)} style={{ marginTop: 8 }}>
                                    Changer
                                </IonButton>
                            </>
                        ) : (
                            <div className="story-picker-btns">
                                <div className="story-picker-btn" onClick={takePhoto}>
                                    <IonIcon icon={cameraOutline} className="story-picker-icon" />
                                    <p>Prendre une photo</p>
                                    <span className="picker-hint">Caméra native</span>
                                </div>
                                <div className="story-picker-btn" onClick={openGallery}>
                                    <IonIcon icon={imagesOutline} className="story-picker-icon" />
                                    <p>Choisir depuis la galerie</p>
                                    <span className="picker-hint">Photos &amp; vidéos</span>
                                </div>
                            </div>
                        )}
                        <IonInput
                            placeholder="Ajouter une légende..."
                            value={caption}
                            onIonInput={e => setCaption(e.detail.value!)}
                            style={{ marginTop: 16, '--background': '#1a1a1a', '--padding-start': '12px', borderRadius: '10px' }}
                        />
                        <IonButton
                            expand="block"
                            style={{ marginTop: 16 }}
                            disabled={!mediaPreview}
                            onClick={handlePublish}
                        >
                            Publier la story
                        </IonButton>
                    </IonContent>
                </IonModal>
            </IonContent>
        </IonPage>
    );
};

export default Home;
