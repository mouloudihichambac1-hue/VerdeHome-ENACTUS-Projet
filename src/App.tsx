/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import logoImg from './logo.png';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  onAuthStateChanged, 
  signInAnonymously,
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  onSnapshot, 
  addDoc 
} from 'firebase/firestore';
import { 
  Leaf, 
  User, 
  Home, 
  Plus, 
  AlertCircle, 
  MessageSquare,
  Search, 
  ArrowLeft,
  Loader2,
  Camera,
  ChevronRight,
  ChevronLeft,
  GraduationCap,
  LogOut,
  Mail,
  Lock,
  BookOpen,
  Clock,
  Send,
  Users,
  Award,
  Star,
  CheckCircle2,
  Crown,
  Gift,
  Share2,
  RefreshCw,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { diagnosePlant } from './services/geminiService';

// --- Configuration Firebase ---
let app: any;
let auth: any;
let db: any;
let isFirebaseConfigured = false;

try {
  const configStr = process.env.FIREBASE_CONFIG;
  if (configStr && configStr !== 'undefined' && configStr !== '{}') {
    const firebaseConfig = JSON.parse(configStr);
    if (firebaseConfig.apiKey) {
      app = initializeApp(firebaseConfig);
      auth = getAuth(app);
      db = getFirestore(app);
      isFirebaseConfigured = true;
    }
  }
} catch (error) {
  console.error("Firebase initialization failed:", error);
}

const appId = 'verdehome-app';

// --- Données d'exemple (Mock Data) ---
const MOCK_EXPLORE_ITEMS = [
  { id: 1, title: "Entretenir son Monstera", category: "Guides", label: "Guide Complet", time: "5 min", image: "https://images.unsplash.com/photo-1614594975525-e45190c55d0b?auto=format&fit=crop&q=80&w=400" },
  { id: 2, title: "Taches brunes : que faire ?", category: "Maladies", label: "Diagnostic", time: "3 min", image: "https://www.lovethegarden.com/sites/default/files/styles/header_image_fallback/public/content/articles/plantenziektes-in-de-tuin.jpg?itok=pTrQz47b" },
  { id: 3, title: "Top 5 plantes purifiantes", category: "Inspiration", label: "Sélection", time: "4 min", image: "https://lagreentouch.fr/cdn/shop/articles/le-top-10-des-plantes-purifiantes-a-avoir-dans-son-interieur-852648.jpg?v=1718904450&width=1600" },
  { id: 4, title: "Bouturer le Pilea", category: "Guides", label: "Tutoriel", time: "6 min", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTw73jDn9_wR6UzYIwlaBNNd3DtLlYbPuGtFQ&s" },
  { id: 5, title: "Éliminer les moucherons du terreau", category: "Maladies", label: "Traitement", time: "4 min", image: "https://images.ctfassets.net/b85ozb2q358o/17qvyhrz5OhAloilKLURfk/0b998ec22e37ff2169f52a4a87f08df9/comment_se_debarrasser_des_moucherons_de_terreau_AdobeStock_245265073.jpg" },
  { id: 6, title: "Aménager un coin verdure apaisant", category: "Inspiration", label: "Déco", time: "7 min", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSEmJflKiyjs65G4x6ulUxon-ioHmG710i6Ow&s" },
  { id: 7, title: "Le calendrier d'arrosage parfait", category: "Guides", label: "Essentiel", time: "5 min", image: "https://i.etsystatic.com/32706777/r/il/6bd287/7465637892/il_fullxfull.7465637892_5yjt.jpg" },
  { id: 8, title: "Feuilles jaunes : diagnostic rapide", category: "Maladies", label: "Symptômes", time: "2 min", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSdTC5Nc515Qs3RR63rJeeEs_FmcB3NtszG3Q&s" },
  { id: 9, title: "Plantes suspendues pour petits espaces", category: "Inspiration", label: "Astuce", time: "3 min", image: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&q=80&w=400" }
];

const MOCK_EXPERTS_LIST = [
  { id: 'exp_amine', name: "Dr. Amine T.", domain: "Maladies & Parasites", rating: "4.9", cases: 842 },
  { id: 'exp_sophie', name: "Sophie L.", domain: "Orchidées & Plantes rares", rating: "4.8", cases: 315 },
  { id: 'exp_marc', name: "Marc D.", domain: "Potager urbain & Balcons", rating: "5.0", cases: 620 },
  { id: 'exp_elena', name: "Elena R.", domain: "Cactus & Succulentes", rating: "4.7", cases: 412 },
];

const MOCK_PLANTS_DB = [
  { name: "Monstera Deliciosa", status: "Sain", image: "https://images.unsplash.com/photo-1614594975525-e45190c55d0b?auto=format&fit=crop&q=80&w=400" },
  { name: "Ficus Lyrata", status: "Besoin d'eau", image: "https://images.unsplash.com/photo-1597055905081-8fbdaa576fbd?auto=format&fit=crop&q=80&w=400" },
  { name: "Calathea Orbifolia", status: "Sain", image: "https://images.unsplash.com/photo-1620127393452-fbc94770289d?auto=format&fit=crop&q=80&w=400" },
  { name: "Pilea Peperomioides", status: "Malade", image: "https://images.unsplash.com/photo-1595015949826-eb5f02ab72e3?auto=format&fit=crop&q=80&w=400" },
  { name: "Philodendron Scandens", status: "Sain", image: "https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&q=80&w=400" },
  { name: "Sansevieria Trifasciata", status: "Sain", image: "https://images.unsplash.com/photo-1582359950519-06a7c86588e3?auto=format&fit=crop&q=80&w=400" },
  { name: "Alocasia Amazonica", status: "Besoin d'eau", image: "https://images.unsplash.com/photo-1593829542604-d2d39f13403a?auto=format&fit=crop&q=80&w=400" },
  { name: "Pothos Doré", status: "Sain", image: "https://images.unsplash.com/photo-1542678149-f3b8ddaa8f6e?auto=format&fit=crop&q=80&w=400" },
  { name: "Anthurium Flamant", status: "Malade", image: "https://images.unsplash.com/photo-1614066267537-b85ca80c0897?auto=format&fit=crop&q=80&w=400" },
  { name: "Dracaena Marginata", status: "Sain", image: "https://images.unsplash.com/photo-1519904981063-b0cf448d479e?auto=format&fit=crop&q=80&w=400" },
  { name: "Fiddle Leaf Fig", status: "Besoin d'eau", image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&q=80&w=400" },
  { name: "Haworthia", status: "Sain", image: "https://images.unsplash.com/photo-1599599810694-b5ac4dd0b45f?auto=format&fit=crop&q=80&w=400" }
];

const MOCK_EXPERT_DIAGNOSTICS = [
  { id: 1, client: "Sarah M.", plant: "Ficus Lyrata", issue: "Feuilles qui tombent", time: "Il y a 10 min", status: "En attente" },
  { id: 2, client: "Karim D.", plant: "Monstera", issue: "Taches jaunes", time: "Il y a 1h", status: "Urgent" },
  { id: 3, client: "Julie L.", plant: "Calathea", issue: "Bords secs", time: "Il y a 2h", status: "En attente" }
];

const MOCK_CHATS_EXPERT = [
  { id: 'e1', name: "Sarah M.", plant: "Ficus Lyrata", lastMessage: "Merci docteur, les taches ont disparu !", time: "10:30", unread: 0 },
  { id: 'e2', name: "Karim D.", plant: "Monstera", lastMessage: "Pouvez-vous valider ce traitement ?", time: "09:15", unread: 1 },
  { id: 'e3', name: "Julie L.", plant: "Calathea", lastMessage: "Voici la nouvelle photo demandée.", time: "Hier", unread: 2 },
];

const MOCK_CHATS_CLIENT = [
  { id: 'c1', name: "Expert Amine", role: "Botaniste Agréé", lastMessage: "Le diagnostic IA semble correct, appliquez un fongicide naturel.", time: "Hier", unread: 1 },
  { id: 'c2', name: "Support VerdeHome", role: "Assistance", lastMessage: "Votre abonnement Premium a bien été activé.", time: "Mar", unread: 0 },
];

const MOCK_CHAT_HISTORY: Record<string, any[]> = {
  'e1': [
    { id: 1, sender: 'other', text: "Bonjour, mon Ficus a des taches bizarres depuis ce matin.", time: "Hier 09:00" },
    { id: 2, sender: 'me', text: "Bonjour Sarah. D'après la photo de l'IA, c'est un excès d'eau. Laissez sécher la terre pendant 2 semaines.", time: "Hier 09:15" },
    { id: 3, sender: 'other', text: "D'accord, je vais faire ça. Faut-il couper les feuilles ?", time: "Hier 10:00" },
    { id: 4, sender: 'me', text: "Oui, coupez celles qui sont complètement jaunes avec des ciseaux désinfectés.", time: "Hier 10:10" },
    { id: 5, sender: 'other', text: "Merci docteur, les taches ont disparu !", time: "10:30" },
  ],
  'c1': [
    { id: 1, sender: 'me', text: "Bonjour, voici la photo de mon Monstera. Les feuilles palissent.", time: "Lundi 14:00" },
    { id: 2, sender: 'other', text: "Le diagnostic IA semble correct, appliquez un fongicide naturel. Je vous conseille aussi de l'éloigner un peu de la fenêtre.", time: "Hier" },
  ],
  'e2': [
    { id: 1, sender: 'other', text: "Pouvez-vous valider ce traitement ?", time: "09:15" }
  ]
};

const EXPERT_PROFILE_INFO = {
  name: "Dr. Amine T.",
  role: "Botaniste Agréé & Phytopathologiste",
  stats: {
    subscribers: "12.4k",
    casesSolved: "842",
    rating: "4.9"
  },
  education: [
    { year: "2018", degree: "Doctorat en Biologie et Pathologie Végétale", school: "Université Mohammed V" },
    { year: "2014", degree: "Master Agronomie et Environnement", school: "Institut Agronomique et Vétérinaire Hassan II" }
  ],
  certifications: [
    { name: "Expertise Phytosanitaire Avancée", org: "ONSSA" },
    { name: "Permaculture & Biodiversité Urbaine", org: "Institut de la Transition Écologique" }
  ]
};

const CLIENT_PROFILE_INFO = {
  points: 1250,
  referredFriends: 5,
  isPremium: true,
  memberSince: "2023"
};

const App = () => {
  // État Auth & Utilisateur
  const [fbUser, setFbUser] = useState<any>(null); 
  const [uiUser, setUiUser] = useState<any>(null); 
  const [userRole, setUserRole] = useState<string | null>(null); 
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [isExpertSimulated, setIsExpertSimulated] = useState(false); 
  const [authStage, setAuthStage] = useState('selection'); 
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);

  // État du formulaire Expert
  const [expertForm, setExpertForm] = useState({
    name: '', title: '', degree: '', school: '', year: '', certName: '', certOrg: ''
  });
  const [customExpertProfile, setCustomExpertProfile] = useState<any>(null);

  // État App
  const [view, setView] = useState('home');
  const [activeExploreFilter, setActiveExploreFilter] = useState('Tout');
  const [searchQuery, setSearchQuery] = useState('');
  const [plants, setPlants] = useState<any[]>([]);
  const [activeChat, setActiveChat] = useState<any>(null);
  const [chatHistory, setChatHistory] = useState<any[]>([]);
  const [messageInput, setMessageInput] = useState('');
  const [selectedCase, setSelectedCase] = useState<any>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);

  // État Diagnostic Réel
  const [diagImage, setDiagImage] = useState<string | null>(null);
  const [diagnosis, setDiagnosis] = useState<string | null>(null);
  const [diagState, setDiagState] = useState<'idle' | 'analyzing' | 'result'>('idle');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- Authentification Silencieuse (Arrière-plan) ---
  useEffect(() => {
    if (!isFirebaseConfigured) return;
    const initAuth = async () => {
      try {
        await signInAnonymously(auth);
      } catch (error) {
        console.error("Erreur Auth Firebase:", error);
      }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setFbUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // --- Récupération des données Firestore ---
  useEffect(() => {
    if (!isFirebaseConfigured || !fbUser || !uiUser || userRole !== 'client') return;

    const plantsRef = collection(db, 'artifacts', appId, 'users', fbUser.uid, 'plants');
    const unsubscribe = onSnapshot(plantsRef, (snapshot) => {
      const plantsList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setPlants(plantsList);
    }, (error) => console.error("Firestore Error:", error));

    return () => unsubscribe();
  }, [fbUser, uiUser, userRole]);

  // --- Simulation de Connexion (Interface) ---
  const handleAuthAction = (type: string) => {
    if (!email || !password) {
      setAuthError("Veuillez remplir tous les champs obligatoires.");
      return;
    }
    if (password.length < 6) {
      setAuthError("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }

    if (type === 'signup' && selectedRole === 'expert') {
      if (!expertForm.name || !expertForm.degree) {
        setAuthError("Le nom et le diplôme sont obligatoires pour les experts.");
        return;
      }
    }

    setLoading(true);
    setAuthError('');
    
    setTimeout(() => {
      setUiUser({ email: email }); 
      setUserRole(selectedRole || 'client');
      setIsExpertSimulated(selectedRole === 'expert');
      
      if (selectedRole === 'expert' && type === 'signup') {
        setCustomExpertProfile({
          name: expertForm.name,
          role: expertForm.title || "Botaniste",
          stats: { subscribers: "0", casesSolved: "0", rating: "N/A" },
          education: [{ year: expertForm.year || new Date().getFullYear().toString(), degree: expertForm.degree, school: expertForm.school }],
          certifications: expertForm.certName ? [{ name: expertForm.certName, org: expertForm.certOrg }] : []
        });
      }

      setView('home');
      setLoading(false);
    }, 800);
  };

  const handleLogout = () => {
    setUiUser(null);
    setUserRole(null);
    setIsExpertSimulated(false);
    setView('home');
    setEmail('');
    setPassword('');
  };

  const addMockPlant = async () => {
    if (!isFirebaseConfigured || !fbUser) {
      if (!isFirebaseConfigured) alert("Firebase n'est pas configuré.");
      return;
    }
    const randomPlant = MOCK_PLANTS_DB[Math.floor(Math.random() * MOCK_PLANTS_DB.length)];
    const plantsRef = collection(db, 'artifacts', appId, 'users', fbUser.uid, 'plants');
    await addDoc(plantsRef, {
      ...randomPlant,
      lastCheck: "À l'instant",
      addedAt: new Date().toISOString()
    });
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = (reader.result as string).split(',')[1];
        setDiagImage(reader.result as string);
        processDiagnostic(base64String, file.type);
      };
      reader.readAsDataURL(file);
    }
  };

  const processDiagnostic = async (base64: string, mimeType: string) => {
    setDiagState('analyzing');
    try {
      const result = await diagnosePlant(base64, mimeType);
      setDiagnosis(result);
      setDiagState('result');
    } catch (err) {
      alert("Erreur lors du diagnostic.");
      setDiagState('idle');
    }
  };

  const renderAuth = () => (
    <div className="h-full flex flex-col justify-center px-8 animate-in fade-in duration-500">
      <div className="mb-10 text-center">
        <img src={logoImg} alt="logo" className="w-20 h-20 mx-auto mb-4" />

        <h1 className="text-3xl font-black text-emerald-900">VerdeHome</h1>
        <p className="text-emerald-700 text-sm">Votre expert botanique de poche</p>
      </div>

      {authStage === 'selection' && (
        <div className="space-y-4">
          <p className="text-center text-gray-500 text-sm mb-6">Comment souhaitez-vous utiliser l'app ?</p>
          <button 
            onClick={() => { setSelectedRole('client'); setAuthStage('login'); }}
            className="w-full bg-white border-2 border-emerald-100 p-5 rounded-3xl flex items-center gap-5 hover:border-emerald-500 transition-all shadow-sm"
          >
            <div className="bg-emerald-100 p-3 rounded-xl text-emerald-700"><User size={24} /></div>
            <div className="text-left">
              <h3 className="font-bold text-emerald-900">Espace Client</h3>
              <p className="text-xs text-gray-400">Gérer mes plantes et consulter</p>
            </div>
          </button>
          <button 
            onClick={() => { setSelectedRole('expert'); setAuthStage('login'); }} 
            className="w-full bg-white border-2 border-emerald-500 p-5 rounded-3xl flex items-center gap-5 shadow-sm"
          >
            <div className="bg-emerald-500 p-3 rounded-xl text-white"><GraduationCap size={24} /></div>
            <div className="text-left">
              <h3 className="font-bold text-emerald-900">Espace Expert</h3>
              <p className="text-xs text-gray-400">Diagnostiquer et prescrire</p>
            </div>
          </button>
        </div>
      )}

      {(authStage === 'login' || authStage === 'signup') && (
        <div className="space-y-4 animate-in slide-in-from-right-4">
          <button onClick={() => setAuthStage('selection')} className="flex items-center gap-2 text-emerald-700 text-sm font-bold mb-4">
            <ChevronLeft size={16} /> Retour
          </button>
          
          <h2 className="text-xl font-bold text-gray-900 mb-2">
            {authStage === 'login' 
              ? (selectedRole === 'expert' ? 'Connexion Expert' : 'Connexion Client') 
              : (selectedRole === 'expert' ? 'Devenir Expert' : 'Créer un compte Client')}
          </h2>

          <div className="space-y-3 max-h-[50vh] overflow-y-auto no-scrollbar pb-2">
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="email" 
                placeholder="Email" 
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-3.5 pl-12 pr-4 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="password" 
                placeholder="Mot de passe (min. 6 car.)" 
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-3.5 pl-12 pr-4 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {authStage === 'signup' && selectedRole === 'expert' && (
              <div className="space-y-3 mt-4 pt-4 border-t border-gray-100 animate-in fade-in">
                <p className="text-xs font-bold text-emerald-700 uppercase tracking-wider">Profil Académique</p>
                <input 
                  type="text" placeholder="Nom complet (ex: Dr. Amine)" 
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-3 px-4 text-sm outline-none"
                  value={expertForm.name} onChange={(e) => setExpertForm({...expertForm, name: e.target.value})}
                />
                <input 
                  type="text" placeholder="Titre (ex: Botaniste Agréé)" 
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-3 px-4 text-sm outline-none"
                  value={expertForm.title} onChange={(e) => setExpertForm({...expertForm, title: e.target.value})}
                />
                <input 
                  type="text" placeholder="Dernier Diplôme (ex: Master Biologie)" 
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-3 px-4 text-sm outline-none"
                  value={expertForm.degree} onChange={(e) => setExpertForm({...expertForm, degree: e.target.value})}
                />
                <div className="flex gap-2">
                  <input 
                    type="text" placeholder="École / Université" 
                    className="w-2/3 bg-gray-50 border border-gray-100 rounded-2xl py-3 px-4 text-sm outline-none"
                    value={expertForm.school} onChange={(e) => setExpertForm({...expertForm, school: e.target.value})}
                  />
                  <input 
                    type="text" placeholder="Année" 
                    className="w-1/3 bg-gray-50 border border-gray-100 rounded-2xl py-3 px-4 text-sm outline-none"
                    value={expertForm.year} onChange={(e) => setExpertForm({...expertForm, year: e.target.value})}
                  />
                </div>
              </div>
            )}
          </div>

          {authError && (
            <div className="bg-red-50 border border-red-100 p-3 rounded-xl flex items-center gap-2">
              <AlertCircle className="text-red-500 shrink-0" size={16} />
              <p className="text-red-600 text-[11px] font-bold leading-tight">{authError}</p>
            </div>
          )}

          <button 
            onClick={() => handleAuthAction(authStage)}
            disabled={loading}
            className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold shadow-lg flex justify-center items-center gap-2 disabled:opacity-50 mt-2"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : (authStage === 'login' ? 'Se connecter' : "S'inscrire")}
          </button>

          <button 
            onClick={() => { setAuthStage(authStage === 'login' ? 'signup' : 'login'); setAuthError(''); }}
            className="w-full text-emerald-700 text-xs font-bold py-2 hover:underline"
          >
            {authStage === 'login' ? "Pas encore de compte ? S'inscrire gratuitement" : "Déjà un compte ? Connectez-vous"}
          </button>
        </div>
      )}
    </div>
  );

  const currentExpertProfile = customExpertProfile || EXPERT_PROFILE_INFO;

  const renderHome = () => (
    <div className="flex flex-col gap-6 animate-in fade-in">
      <div className="flex justify-between items-center">
        <div className="p-2 rounded-2xl text-emerald-700">
          <img src={logoImg} alt="logo" className="w-15 h-15" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-emerald-900">
            Salut, {userRole === 'expert' ? currentExpertProfile.name : (uiUser?.email?.split('@')[0] || 'Ami')} !
          </h1>
          <p className="text-emerald-700 text-sm">
            {userRole === 'expert' ? "Vous avez du travail aujourd'hui." : "Prêt pour ton diagnostic ?"}
          </p>
        </div>
      </div>

      {userRole === 'client' ? (
        <>
          <div className="bg-gradient-to-br from-emerald-500 to-green-600 rounded-[2.5rem] p-8 text-white shadow-xl relative overflow-hidden">
            <div className="relative z-10">
              <div className="bg-white/20 w12 h-12 rounded-2xl flex items-center justify-center mb-4 backdrop-blur-md">
                <AlertCircle size={24} />
              </div>
              <h2 className="text-2xl font-black mb-2 leading-tight">SOS Diagnostic</h2>
              <p className="text-white/80 mb-6 text-sm font-medium max-w-[200px]">Une plante en détresse ? Contactez un expert immédiatement.</p>
              <button onClick={() => setView('diagnostic')} className="bg-white text-orange-600 px-8 py-3 rounded-2xl font-black text-sm shadow-lg flex items-center gap-2 hover:scale-105 transition-transform active:scale-95">
                <Camera size={18} /> Analyser maintenant
              </button>
            </div>
            <AlertCircle className="absolute -right-10 -bottom-10 text-white/10 w-48 h-48 rotate-12" />
          </div>

          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-gray-800">Ma Collection</h3>
              <button onClick={addMockPlant} className="text-emerald-600 text-xs font-bold bg-emerald-50 px-3 py-1.5 rounded-full flex items-center gap-1 hover:bg-emerald-100 transition-colors">
                <Plus size={14} /> Ajouter
              </button>
            </div>
            
            {plants.length === 0 ? (
              <div className="text-center py-10 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200 px-4 flex flex-col items-center">
                <div className="bg-white p-3 rounded-full mb-3 shadow-sm border border-gray-100">
                  <Leaf className="text-emerald-300" size={24} />
                </div>
                <p className="text-gray-500 text-sm font-medium">Votre collection est vide</p>
                <p className="text-gray-400 text-xs mt-1 mb-4">Ajoutez votre première plante pour suivre sa santé.</p>
                <button onClick={addMockPlant} className="bg-emerald-100 text-emerald-700 px-4 py-2 rounded-full text-xs font-bold">Ajouter une plante d'exemple</button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 pb-4">
                {plants.map(plant => (
                  <div key={plant.id} className="bg-white border border-gray-100 rounded-3xl p-3 shadow-sm relative overflow-hidden group">
                    <img src={plant.image} alt={plant.name} className="w-full h-28 object-cover rounded-2xl mb-2 group-hover:scale-105 transition-transform duration-300" />
                    <h4 className="font-bold text-gray-900 text-sm truncate">{plant.name}</h4>
                    <div className="flex justify-between items-center mt-1">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        plant.status === 'Sain' ? 'bg-emerald-50 text-emerald-600' : 
                        plant.status === 'Malade' ? 'bg-red-50 text-red-600' : 'bg-orange-50 text-orange-600'
                      }`}>
                        {plant.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-emerald-50 p-4 rounded-3xl border border-emerald-100">
              <div className="text-emerald-600 mb-2"><Activity size={20} /></div>
              <h4 className="text-2xl font-black text-emerald-900">{currentExpertProfile.stats.casesSolved}</h4>
              <p className="text-xs text-emerald-700 font-medium">Cas résolus</p>
            </div>
            <div className="bg-orange-50 p-4 rounded-3xl border border-orange-100">
              <div className="text-orange-500 mb-2"><AlertCircle size={20} /></div>
              <h4 className="text-2xl font-black text-orange-900">3</h4>
              <p className="text-xs text-orange-700 font-medium">En attente</p>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex justify-between items-center">
              Diagnostics récents <span className="text-xs bg-red-500 text-white px-2 py-1 rounded-full">Nouveau</span>
            </h3>
            <div className="space-y-3">
               {MOCK_EXPERT_DIAGNOSTICS.map(diag => (
                 <div 
                   key={diag.id} 
                   onClick={() => { setSelectedCase(diag); setView('consultation'); }}
                   className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between hover:border-emerald-200 transition-colors cursor-pointer"
                 >
                    <div className="flex gap-4 items-center">
                      <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold">
                        {diag.client.charAt(0)}
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-gray-900">{diag.client}</h4>
                        <p className="text-xs text-gray-500">{diag.plant} • {diag.issue}</p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="text-[10px] text-gray-400">{diag.time}</span>
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${diag.status === 'Urgent' ? 'bg-red-50 text-red-600' : 'bg-orange-50 text-orange-600'}`}>
                        {diag.status}
                      </span>
                    </div>
                 </div>
               ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderExplore = () => {
    const filters = ['Tout', 'Maladies', 'Guides', 'Inspiration', 'Experts'];
    const filteredItems = MOCK_EXPLORE_ITEMS.filter(item => {
      const matchCategory = activeExploreFilter === 'Tout' || item.category === activeExploreFilter;
      const matchSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.label.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCategory && matchSearch;
    });

    const filteredExperts = MOCK_EXPERTS_LIST.filter(expert => {
      return expert.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
             expert.domain.toLowerCase().includes(searchQuery.toLowerCase());
    });

    return (
      <div className="pt-4 animate-in fade-in">
        <h2 className="text-3xl font-black text-emerald-900 mb-6 tracking-tight">Explorez</h2>
        
        <div className="relative mb-8 shadow-sm">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-emerald-300" size={22} />
          <input 
            type="text" 
            placeholder="Chercher une plante, un conseil..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white rounded-[2rem] py-5 pl-14 pr-6 outline-none border border-emerald-50 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 text-sm transition-all" 
          />
        </div>

        <div className="flex gap-3 overflow-x-auto no-scrollbar mb-8 pb-2">
          {filters.map((filter, i) => (
            <button 
              key={i} 
              onClick={() => setActiveExploreFilter(filter)}
              className={`px-6 py-2.5 rounded-full text-xs font-black whitespace-nowrap transition-all ${
                activeExploreFilter === filter 
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-200' 
                  : 'bg-white border border-emerald-50 text-emerald-800 hover:bg-emerald-50'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        {activeExploreFilter === 'Experts' ? (
          <div className="space-y-4 animate-in slide-in-from-bottom-4">
            {filteredExperts.map(expert => (
              <div key={expert.id} className="bg-white p-5 rounded-[2rem] border border-emerald-50 shadow-sm flex items-center justify-between group hover:border-emerald-200 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-700 font-black text-xl">{expert.name.charAt(0)}</div>
                  <div>
                    <h4 className="text-sm font-black text-gray-900">{expert.name}</h4>
                    <p className="text-[11px] text-emerald-600 font-bold uppercase tracking-wider">{expert.domain}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <Star size={10} className="text-orange-400 fill-orange-400" />
                      <span className="text-[10px] font-black text-gray-400">{expert.rating} • {expert.cases} cas</span>
                    </div>
                  </div>
                </div>
                <button onClick={() => openChat({id: expert.id, name: expert.name, role: expert.domain, lastMessage: "Bonjour !", time: "À l'instant", unread: 0})} className="bg-emerald-50 text-emerald-700 p-4 rounded-2xl group-hover:bg-emerald-600 group-hover:text-white transition-all"><MessageSquare size={20} /></button>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-6 animate-in slide-in-from-bottom-4">
            {filteredItems.map(item => (
              <div key={item.id} className="bg-white rounded-[2.5rem] border border-emerald-50 shadow-sm overflow-hidden group cursor-pointer hover:shadow-md transition-shadow">
                <div className="relative h-48">
                  <img src={item.image} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute top-4 left-4">
                    <span className="bg-white/90 backdrop-blur-md text-emerald-800 text-[10px] font-black px-3 py-1 rounded-full shadow-sm">{item.label}</span>
                  </div>
                </div>
                <div className="p-6">
                  <h4 className="text-lg font-black text-gray-900 mb-2 leading-tight group-hover:text-emerald-600 transition-colors">{item.title}</h4>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-gray-400 text-xs font-bold">
                      <Clock size={14} /> {item.time} de lecture
                    </div>
                    <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-all">
                      <ChevronRight size={18} />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const openChat = (chat: any) => {
    setActiveChat(chat);
    setChatHistory(MOCK_CHAT_HISTORY[chat.id] || [{ id: 1, sender: 'other', text: chat.lastMessage, time: chat.time }]);
    setView('chat');
  };

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim()) return;
    const newMsg = { id: Date.now(), sender: 'me', text: messageInput, time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) };
    setChatHistory([...chatHistory, newMsg]);
    setMessageInput('');
  };

  const renderMessages = () => {
    const isExpert = userRole === 'expert';
    const mockChats = isExpert ? MOCK_CHATS_EXPERT : MOCK_CHATS_CLIENT;
    return (
      <div className="pt-4 animate-in fade-in">
        <h2 className="text-2xl font-bold text-emerald-900 mb-6">Consultations</h2>
        <div className="space-y-3">
          {mockChats.map(chat => (
            <div key={chat.id} onClick={() => openChat(chat)} className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4 cursor-pointer">
              <div className="w-12 h-12 rounded-full flex items-center justify-center font-bold bg-emerald-100 text-emerald-700">{chat.name.charAt(0)}</div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between mb-1">
                  <h4 className="text-sm font-bold text-gray-900 truncate">{chat.name}</h4>
                  <span className="text-xs text-gray-400">{chat.time}</span>
                </div>
                <p className="text-xs truncate text-gray-500">{chat.lastMessage}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderChat = () => (
    <div className="flex flex-col h-full bg-[#FAFAFA] animate-in slide-in-from-right-8">
      <div className="bg-white px-4 py-4 flex items-center gap-3 border-b sticky top-0 z-20">
        <button onClick={() => setView('messages')} className="p-2 -ml-2"><ArrowLeft size={20} /></button>
        <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold bg-emerald-100 text-emerald-700">{activeChat?.name.charAt(0)}</div>
        <div className="flex-1">
          <div className="font-bold text-sm text-gray-900">{activeChat?.name}</div>
          <div className="text-[11px] text-gray-500">{activeChat?.role}</div>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar flex flex-col justify-end">
        {chatHistory.map(msg => (
          <div key={msg.id} className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-3.5 text-[13px] shadow-sm ${msg.sender === 'me' ? 'bg-emerald-600 text-white rounded-2xl rounded-tr-sm' : 'bg-white border text-gray-800 rounded-2xl rounded-tl-sm'}`}>
              {msg.text}
            </div>
          </div>
        ))}
      </div>
      <form onSubmit={sendMessage} className="bg-white p-4 border-t flex gap-2 items-end pb-8">
        <input type="text" placeholder="Message..." value={messageInput} onChange={(e) => setMessageInput(e.target.value)} className="flex-1 bg-gray-50 border rounded-3xl px-4 py-3 text-sm outline-none" />
        <button type="submit" className="bg-emerald-600 text-white p-3.5 rounded-full"><Send size={18} /></button>
      </form>
    </div>
  );

  const renderConsultation = () => (
    <div className="flex flex-col h-full bg-white animate-in slide-in-from-bottom-8">
      <div className="px-4 py-4 flex items-center gap-3 border-b sticky top-0 bg-white z-20">
        <button onClick={() => setView('home')} className="p-2 -ml-2"><ArrowLeft size={20} /></button>
        <h2 className="font-bold text-lg">Consultation : {selectedCase?.client}</h2>
      </div>
      
      <div className="flex-1 overflow-y-auto p-6 space-y-8 no-scrollbar">
        <section className="space-y-4">
          <h3 className="font-bold text-gray-900 flex items-center gap-2"><Camera size={18} className="text-emerald-600" /> Dossier Photos</h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="aspect-square bg-gray-100 rounded-2xl overflow-hidden border-2 border-emerald-500">
              <img src="https://www.lovethegarden.com/sites/default/files/styles/header_image_fallback/public/content/articles/plantenziektes-in-de-tuin.jpg?itok=pTrQz47b" className="w-full h-full object-cover" alt="Symptom 1" />
            </div>
            <div className="aspect-square bg-gray-100 rounded-2xl overflow-hidden">
              <img src="https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?auto=format&fit=crop&q=80&w=400" className="w-full h-full object-cover" alt="Symptom 2" />
            </div>
          </div>
          <p className="text-sm text-gray-500 italic">"Les feuilles du bas jaunissent et tombent depuis 3 jours."</p>
        </section>

        <section className="space-y-4">
          <h3 className="font-bold text-gray-900 flex items-center gap-2"><Plus size={18} className="text-emerald-600" /> Outil de Prescription</h3>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase">Type de Soin</label>
              <div className="flex flex-wrap gap-2">
                {['Arrosage', 'Rempotage', 'Traitement naturel', 'Exposition', 'Taille'].map(tag => (
                  <button key={tag} className="px-3 py-1.5 rounded-full border border-emerald-100 text-xs font-bold text-emerald-700 hover:bg-emerald-50">
                    {tag}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase">Conseils de l'expert</label>
              <textarea 
                placeholder="Rédigez vos recommandations ici..."
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm min-h-[150px] outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
              />
            </div>
          </div>
        </section>

        <button 
          onClick={() => { alert("Prescription envoyée !"); setView('home'); }}
          className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-emerald-200"
        >
          Envoyer la prescription
        </button>
      </div>
    </div>
  );

  const renderProfile = () => {
    if (userRole === 'expert') {
      return (
        <div className="pt-6 flex flex-col items-center animate-in fade-in px-1">
          <div className="relative mb-3 mt-2">
            <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-700 border-4 border-white shadow-xl">
              <GraduationCap size={44} />
            </div>
            <div className="absolute bottom-0 right-0 bg-blue-500 w-7 h-7 rounded-full border-[3px] border-white flex items-center justify-center shadow-sm">
              <CheckCircle2 size={14} className="text-white" />
            </div>
          </div>
          <h2 className="font-black text-2xl text-gray-900 tracking-tight">{currentExpertProfile.name}</h2>
          <p className="text-emerald-600 text-[13px] font-bold mb-6">{currentExpertProfile.role}</p>

          <div className="flex gap-3 w-full mb-8">
            <div className="flex-1 bg-white border border-gray-100 p-4 rounded-3xl flex flex-col items-center shadow-sm">
              <Users size={20} className="text-emerald-500 mb-1.5" />
              <span className="font-black text-gray-900 text-lg">{currentExpertProfile.stats.subscribers}</span>
              <span className="text-[10px] text-gray-500 uppercase tracking-wider font-bold">Abonnés</span>
            </div>
            <div className="flex-1 bg-white border border-gray-100 p-4 rounded-3xl flex flex-col items-center shadow-sm">
              <CheckCircle2 size={20} className="text-blue-500 mb-1.5" />
              <span className="font-black text-gray-900 text-lg">{currentExpertProfile.stats.casesSolved}</span>
              <span className="text-[10px] text-gray-500 uppercase tracking-wider font-bold">Résolus</span>
            </div>
            <div className="flex-1 bg-white border border-gray-100 p-4 rounded-3xl flex flex-col items-center shadow-sm">
              <Star size={20} className="text-orange-400 fill-orange-400 mb-1.5" />
              <span className="font-black text-gray-900 text-lg">{currentExpertProfile.stats.rating}</span>
              <span className="text-[10px] text-gray-500 uppercase tracking-wider font-bold">Avis</span>
            </div>
          </div>

          <div className="w-full bg-white border border-gray-100 rounded-[2rem] p-6 mb-4 shadow-sm text-left">
            <h3 className="font-black text-gray-900 mb-5 flex items-center gap-2">
              <BookOpen size={20} className="text-emerald-600"/> Parcours Académique
            </h3>
            <div className="space-y-5 border-l-2 border-emerald-100 ml-2 pl-4">
              {currentExpertProfile.education.map((item: any, idx: number) => (
                <div key={idx} className="relative">
                  <div className="absolute -left-[23px] top-1.5 w-3 h-3 bg-emerald-500 rounded-full border-[3px] border-white"></div>
                  <div className="text-[11px] font-bold text-emerald-600 mb-0.5">{item.year}</div>
                  <div className="text-sm font-bold text-gray-900 leading-tight">{item.degree}</div>
                  <div className="text-xs text-gray-500 mt-0.5">{item.school}</div>
                </div>
              ))}
            </div>
          </div>

          <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 p-4 bg-red-50 text-red-600 rounded-2xl font-bold shadow-sm hover:bg-red-100 transition-colors mb-4">
            <LogOut size={20} /> Se déconnecter
          </button>
        </div>
      );
    }

    return (
      <div className="pt-8 flex flex-col items-center animate-in fade-in px-4">
        <div className="relative mb-4">
          <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-700 border-4 border-white shadow-xl">
            <User size={48} />
          </div>
          {CLIENT_PROFILE_INFO.isPremium && (
            <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-amber-400 to-orange-500 text-white text-[10px] font-black px-3 py-1 rounded-full border-2 border-white shadow-md flex items-center gap-1">
              <Crown size={12} className="fill-white" /> PREMIUM
            </div>
          )}
        </div>

        <h2 className="font-bold text-xl mt-2">{uiUser?.email?.split('@')[0] || 'Ami'}</h2>
        <p className="text-gray-500 text-xs mb-6">Membre depuis {CLIENT_PROFILE_INFO.memberSince}</p>
        
        <div className="flex gap-3 w-full mb-6">
          <div className="flex-1 bg-emerald-600 p-4 rounded-3xl flex flex-col items-center shadow-md text-white">
            <Gift size={20} className="mb-1" />
            <span className="font-black text-2xl leading-none mb-1">{CLIENT_PROFILE_INFO.points}</span>
            <span className="text-[10px] uppercase tracking-wider font-bold">Points</span>
          </div>
          <div className="flex-1 bg-white border border-gray-100 p-4 rounded-3xl flex flex-col items-center shadow-sm">
            <Users size={20} className="text-blue-500 mb-1" />
            <span className="font-black text-gray-900 text-2xl leading-none mb-1">{CLIENT_PROFILE_INFO.referredFriends}</span>
            <span className="text-[10px] text-gray-500 uppercase tracking-wider font-bold">Parrainages</span>
          </div>
        </div>

        <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 p-4 bg-red-50 text-red-600 rounded-2xl font-bold mt-8"><LogOut size={20} /> Se déconnecter</button>
      </div>
    );
  };

  const isLoggedIn = uiUser || isExpertSimulated;

  return (
    <div className="min-h-screen bg-slate-50 flex justify-center items-center font-sans p-4">
      <div className="w-full max-w-[390px] h-[844px] bg-white shadow-2xl rounded-[3.5rem] border-[10px] border-gray-900 overflow-hidden relative flex flex-col">
        <div className="h-12 w-full flex justify-between items-center px-8 bg-white z-20">
          <span className="text-xs font-bold">09:41</span>
          <div className="w-32 h-6 bg-black rounded-b-3xl absolute top-0 left-1/2 -translate-x-1/2"></div>
        </div>

        <main className={`flex-1 overflow-y-auto no-scrollbar bg-[#FAFAFA] ${view === 'chat' ? '' : 'px-6 pt-2 pb-28'}`}>
          {!isFirebaseConfigured && !isDemoMode ? (
            <div className="h-full flex flex-col items-center justify-center p-8 text-center space-y-6">
              <div className="w-20 h-20 bg-orange-100 rounded-3xl flex items-center justify-center text-orange-600">
                <AlertCircle size={40} />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-bold text-gray-900">Configuration Firebase</h2>
                <p className="text-gray-500 text-sm">
                  L'authentification réelle nécessite une configuration Firebase.
                </p>
              </div>
              
              <div className="flex flex-col w-full gap-3">
                <button 
                  onClick={() => setIsDemoMode(true)}
                  className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold shadow-lg"
                >
                  Continuer en Mode Démo
                </button>
                
                <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">ou configurer les secrets</p>
              </div>

              <div className="bg-blue-50 p-4 rounded-2xl text-left text-xs text-blue-800 space-y-2 border border-blue-100 w-full">
                <p className="font-bold">Variable : FIREBASE_CONFIG</p>
                <pre className="overflow-x-auto p-2 bg-white/50 rounded-lg text-[10px]">
{`{
  "apiKey": "...",
  "authDomain": "...",
  "projectId": "...",
  "storageBucket": "...",
  "messagingSenderId": "...",
  "appId": "..."
}`}
                </pre>
              </div>
            </div>
          ) : !isLoggedIn ? renderAuth() : (
            <>
              {view === 'home' && renderHome()}
              {view === 'explore' && renderExplore()}
              {view === 'messages' && renderMessages()}
              {view === 'chat' && renderChat()}
              {view === 'profile' && renderProfile()}
              {view === 'consultation' && renderConsultation()}
              {view === 'diagnostic' && (
                <div className="h-full flex flex-col items-center justify-center text-center gap-6 animate-in slide-in-from-bottom-8">
                  <button onClick={() => setView('home')} className="absolute top-4 left-4 p-3 bg-white shadow-sm rounded-full"><ArrowLeft size={20} /></button>
                  
                  {diagState === 'idle' && (
                    <>
                      <div className="w-64 h-64 border-4 border-dashed border-emerald-300 rounded-[3rem] bg-emerald-50 flex flex-col items-center justify-center gap-4 cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                        <Camera size={48} className="text-emerald-400" />
                        <span className="text-emerald-700 font-bold text-sm">Cadrer la feuille</span>
                      </div>
                      <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept="image/*" className="hidden" />
                      <button onClick={() => fileInputRef.current?.click()} className="bg-emerald-600 text-white px-10 py-4 rounded-full font-bold shadow-xl w-full max-w-[250px]">Prendre la photo</button>
                    </>
                  )}

                  {diagState === 'analyzing' && (
                    <div className="flex flex-col items-center gap-4">
                      <RefreshCw className="animate-spin text-emerald-600" size={48} />
                      <p className="font-serif italic text-xl">Analyse en cours...</p>
                      {diagImage && <img src={diagImage} className="w-48 h-48 object-cover rounded-3xl" />}
                    </div>
                  )}

                  {diagState === 'result' && diagnosis && (
                    <div className="space-y-6 text-left w-full">
                      <div className="bg-white rounded-3xl p-6 shadow-sm border">
                        <div className="markdown-body prose prose-sm">
                          <Markdown>{diagnosis}</Markdown>
                        </div>
                      </div>
                      <button onClick={() => setDiagState('idle')} className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold">Nouveau diagnostic</button>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </main>

        {isLoggedIn && view !== 'chat' && (
          <nav className="absolute bottom-6 left-1/2 -translate-x-1/2 w-[90%] bg-emerald-950 h-[72px] rounded-[2rem] flex justify-around items-center px-2 shadow-2xl z-30 border border-white/10">
            <button onClick={() => setView('home')} className={`p-3 rounded-2xl flex-1 flex justify-center transition-all ${view === 'home' ? 'text-white scale-110' : 'text-emerald-500/50 hover:text-emerald-400'}`}><Home size={24} strokeWidth={view === 'home' ? 2.5 : 2} /></button>
            <button onClick={() => setView('explore')} className={`p-3 rounded-2xl flex-1 flex justify-center transition-all ${view === 'explore' ? 'text-white scale-110' : 'text-emerald-500/50 hover:text-emerald-400'}`}><BookOpen size={24} strokeWidth={view === 'explore' ? 2.5 : 2} /></button>
            <div className="relative -top-6 flex-1 flex justify-center">
              <button onClick={() => setView('messages')} className={`p-4 rounded-full border-[6px] border-white transition-all hover:scale-105 ${view === 'messages' ? 'bg-emerald-500 text-white shadow-lg' : 'bg-emerald-700 text-white shadow-md'}`}>
                <MessageSquare size={24} strokeWidth={2.5} />
              </button>
            </div>
            <button onClick={() => setView('profile')} className={`p-3 rounded-2xl flex-1 flex justify-center transition-all ${view === 'profile' ? 'text-white scale-110' : 'text-emerald-500/50 hover:text-emerald-400'}`}><User size={24} strokeWidth={view === 'profile' ? 2.5 : 2} /></button>
          </nav>
        )}
      </div>
      <style>{`.no-scrollbar::-webkit-scrollbar { display: none; }`}</style>
    </div>
  );
};

const Activity = ({ size }: { size: number }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
);

export default App;
