
import React, { useState, useEffect } from 'react';
import { UserRole, ServiceType, RideStatus, RideRequest } from './types';
import { MOCK_CLIENT, MOCK_DRIVER } from './constants';
import { 
  Bike, 
  Package, 
  History, 
  User as UserIcon, 
  MapPin, 
  Menu, 
  Bell, 
  CreditCard, 
  ShieldCheck, 
  Star,
  ArrowRight,
  MessageCircle,
  Phone,
  LogOut,
  LayoutDashboard,
  ShieldAlert,
  AlertTriangle,
  XCircle,
  CheckCircle
} from 'lucide-react';
import MapView from './components/MapView';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { negotiatePrice, getRouteSafetyTip } from './services/geminiService';

const App: React.FC = () => {
  const [role, setRole] = useState<UserRole>(UserRole.CLIENT);
  const [view, setView] = useState<'HOME' | 'REQUEST' | 'TRACKING' | 'DASHBOARD' | 'ADMIN' | 'HISTORY' | 'PROFILE'>('HOME');
  const [service, setService] = useState<ServiceType>(ServiceType.RIDE);
  const [currentRide, setCurrentRide] = useState<RideRequest | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [safetyTip, setSafetyTip] = useState<string>('');
  const [isDriverOnline, setIsDriverOnline] = useState(MOCK_DRIVER.isOnline);

  // Handle Role Change logic
  const switchRole = (newRole: UserRole) => {
    setRole(newRole);
    if (newRole === UserRole.CLIENT) setView('HOME');
    if (newRole === UserRole.DRIVER) setView('DASHBOARD');
    if (newRole === UserRole.ADMIN) setView('ADMIN');
    setIsMenuOpen(false);
  };

  const handleRequestRide = (type: ServiceType) => {
    setService(type);
    setView('REQUEST');
  };

  const cancelRide = () => {
    if (confirm("Deseja realmente cancelar esta corrida?")) {
      setCurrentRide(null);
      setView('HOME');
    }
  };

  const confirmRide = async (price: number) => {
    const tip = await getRouteSafetyTip('Central', 'Polana');
    setSafetyTip(tip || 'Use sempre o capacete!');
    
    const newRide: RideRequest = {
      id: Math.random().toString(36).substr(2, 9),
      clientId: MOCK_CLIENT.id,
      service,
      origin: { lat: -25.96, lng: 32.58, address: 'Mercado Central' },
      destination: { lat: -25.97, lng: 32.59, address: 'Avenida 24 de Julho' },
      price,
      status: RideStatus.SEARCHING,
      paymentMethod: 'CASH',
      createdAt: new Date().toISOString()
    };
    setCurrentRide(newRide);
    setView('TRACKING');
    
    // Simulate Driver Acceptance
    setTimeout(() => {
      setCurrentRide(prev => prev ? { ...prev, status: RideStatus.ACCEPTED, driverId: MOCK_DRIVER.id } : null);
    }, 3000);
  };

  const handleSOS = () => {
    alert("SOS ACIONADO! Sua localização e dados da corrida foram enviados para a polícia e contatos de emergência.");
  };

  // Views rendering
  const renderHeader = () => (
    <header className="fixed top-0 left-0 right-0 bg-white shadow-sm z-50 px-4 py-3 flex items-center justify-between">
      <div className="flex items-center space-x-2">
        <button onClick={() => setIsMenuOpen(true)} className="p-1">
          <Menu className="text-slate-700" size={24} />
        </button>
        <span className="font-bold text-xl text-amber-500 tracking-tight">MotoFast</span>
      </div>
      <div className="flex items-center space-x-4">
        <button className="relative p-1" onClick={() => alert("Nenhuma notificação nova")}>
          <Bell className="text-slate-600" size={20} />
          <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
        </button>
        <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center border border-amber-200 overflow-hidden">
           <img src={role === UserRole.DRIVER ? MOCK_DRIVER.avatar : MOCK_CLIENT.avatar} className="w-full h-full object-cover" alt="avatar" />
        </div>
      </div>
    </header>
  );

  const renderSidebar = () => (
    <>
      {isMenuOpen && (
        <div className="fixed inset-0 bg-black/50 z-[60]" onClick={() => setIsMenuOpen(false)} />
      )}
      <div className={`fixed top-0 left-0 bottom-0 w-64 bg-slate-900 text-white z-[70] transform transition-transform duration-300 ease-in-out ${isMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 border-b border-slate-800">
          <h2 className="text-xl font-bold text-amber-400">MotoFast</h2>
          <p className="text-slate-400 text-sm">Versão 1.2.0</p>
        </div>
        <nav className="p-4 space-y-2">
          <SidebarItem icon={<UserIcon size={20} />} label="Perfil" active={view === 'PROFILE'} onClick={() => { setView('PROFILE'); setIsMenuOpen(false); }} />
          <SidebarItem icon={<History size={20} />} label="Histórico" active={view === 'HISTORY'} onClick={() => { setView('HISTORY'); setIsMenuOpen(false); }} />
          <SidebarItem icon={<CreditCard size={20} />} label="Pagamentos" onClick={() => { alert("Configurações de pagamento em breve"); setIsMenuOpen(false); }} />
          <SidebarItem icon={<ShieldCheck size={20} />} label="Segurança" onClick={() => { alert("Central de segurança aberta"); setIsMenuOpen(false); }} />
          
          <div className="my-4 border-t border-slate-800 pt-4">
             <p className="px-3 text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Alterar Modo</p>
             <SidebarItem 
              icon={<Bike size={20} />} 
              label="Modo Passageiro" 
              active={role === UserRole.CLIENT} 
              onClick={() => switchRole(UserRole.CLIENT)} 
            />
             <SidebarItem 
              icon={<Package size={20} />} 
              label="Modo Motorista" 
              active={role === UserRole.DRIVER} 
              onClick={() => switchRole(UserRole.DRIVER)} 
            />
             <SidebarItem 
              icon={<LayoutDashboard size={20} />} 
              label="Painel Admin" 
              active={role === UserRole.ADMIN} 
              onClick={() => switchRole(UserRole.ADMIN)} 
            />
          </div>
        </nav>
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-800">
          <button className="flex items-center space-x-3 text-red-400 hover:text-red-300 w-full px-3 py-2" onClick={() => window.location.reload()}>
            <LogOut size={20} />
            <span className="font-medium">Sair</span>
          </button>
        </div>
      </div>
    </>
  );

  const HomeView = () => (
    <div className="pt-20 px-4 pb-24 max-w-lg mx-auto h-full flex flex-col">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Olá, {MOCK_CLIENT.name}!</h1>
        <p className="text-slate-500">Para onde vamos hoje?</p>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-8">
        <button 
          onClick={() => handleRequestRide(ServiceType.RIDE)}
          className="bg-amber-400 p-6 rounded-3xl shadow-lg flex flex-col items-center justify-center space-y-3 hover:bg-amber-500 transition-colors"
        >
          <div className="bg-white/20 p-3 rounded-2xl">
            <Bike size={40} className="text-slate-900" />
          </div>
          <span className="font-bold text-slate-900">Moto-Táxi</span>
        </button>
        <button 
          onClick={() => handleRequestRide(ServiceType.DELIVERY)}
          className="bg-slate-800 p-6 rounded-3xl shadow-lg flex flex-col items-center justify-center space-y-3 hover:bg-slate-700 transition-colors"
        >
          <div className="bg-white/10 p-3 rounded-2xl">
            <Package size={40} className="text-amber-400" />
          </div>
          <span className="font-bold text-white">Delivery</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 mb-6 cursor-pointer" onClick={() => handleRequestRide(ServiceType.RIDE)}>
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
            <MapPin size={20} />
          </div>
          <div className="flex-1">
            <p className="text-xs text-slate-400 font-bold uppercase">De onde?</p>
            <p className="font-medium text-slate-800 truncate">Minha Localização Atual</p>
          </div>
        </div>
        <div className="h-px bg-slate-100 ml-12 mb-4"></div>
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-600">
            <ArrowRight size={20} />
          </div>
          <div className="flex-1">
            <p className="text-xs text-slate-400 font-bold uppercase">Para onde?</p>
            <p className="font-medium text-slate-400">Toque para definir destino</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <h3 className="font-bold text-slate-900 mb-4 flex items-center">
          <History size={18} className="mr-2" />
          Destinos Recentes
        </h3>
        <div className="space-y-3">
          <RecentItem label="Mercado Central" sub="Baixa de Maputo" onClick={() => handleRequestRide(ServiceType.RIDE)} />
          <RecentItem label="Polana Shopping" sub="Julius Nyerere" onClick={() => handleRequestRide(ServiceType.RIDE)} />
          <RecentItem label="Aeroporto Internacional" sub="Mavalane" onClick={() => handleRequestRide(ServiceType.RIDE)} />
        </div>
      </div>
    </div>
  );

  const RequestView = () => {
    const [haggling, setHaggling] = useState(false);
    const [price, setPrice] = useState(150);
    const [offer, setOffer] = useState('');
    const [chat, setChat] = useState<{from: 'bot'|'user', msg: string}[]>([]);
    const [payment, setPayment] = useState<'CASH'|'MPESA'|'EMOLA'>('CASH');

    const handleNegotiate = async () => {
      if (!offer) return;
      setHaggling(true);
      const userOffer = parseInt(offer);
      
      const newChatEntry = { from: 'user' as const, msg: `Ofereço ${userOffer} MT` };
      setChat(prev => [...prev, newChatEntry]);

      const result = await negotiatePrice(5.2, 150, userOffer, chat);
      
      setTimeout(() => {
        setChat(prev => [...prev, { from: 'bot', msg: result.message }]);
        if (result.acceptedPrice) {
          setPrice(result.acceptedPrice);
        }
        setHaggling(false);
        setOffer('');
      }, 1000);
    };

    return (
      <div className="pt-20 px-0 pb-0 h-full flex flex-col relative">
        <div className="flex-1">
          <MapView origin="Central" destination="Polana" />
        </div>
        
        <div className="absolute top-24 left-4 right-4 bg-white/90 backdrop-blur-md rounded-2xl p-3 shadow-xl border border-white flex flex-col space-y-3">
          <div className="flex items-start space-x-3">
            <div className="flex flex-col items-center space-y-1 mt-1">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500"></div>
              <div className="w-0.5 h-8 bg-slate-200"></div>
              <div className="w-2.5 h-2.5 rounded-full bg-red-500"></div>
            </div>
            <div className="flex-1 space-y-3">
               <input disabled value="Mercado Central" className="w-full bg-transparent font-medium text-slate-700 outline-none" />
               <input placeholder="Para onde vai?" className="w-full bg-transparent font-medium text-slate-900 outline-none placeholder:text-slate-400" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-t-3xl shadow-[0_-8px_30px_rgb(0,0,0,0.12)] p-6 z-20">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="bg-amber-100 p-2 rounded-xl">
                <Bike className="text-amber-600" />
              </div>
              <div>
                <p className="font-bold text-slate-900">Moto-Táxi Standard</p>
                <p className="text-xs text-slate-500">Chegada em 4 min</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-black text-slate-900">{price} MT</p>
              <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider">Melhor Preço</p>
            </div>
          </div>

          <div className="mb-6">
            <p className="text-sm font-bold text-slate-400 mb-2">NEGOCIAR PREÇO</p>
            <div className="flex space-x-2">
              <input 
                type="number" 
                placeholder="Sua oferta..." 
                value={offer}
                onChange={(e) => setOffer(e.target.value)}
                className="flex-1 bg-slate-100 rounded-xl px-4 py-3 font-bold focus:ring-2 ring-amber-400 outline-none"
              />
              <button 
                onClick={handleNegotiate}
                disabled={haggling}
                className="bg-slate-800 text-amber-400 px-6 py-3 rounded-xl font-bold disabled:opacity-50 transition-transform active:scale-95"
              >
                {haggling ? '...' : 'Propor'}
              </button>
            </div>
            {chat.length > 0 && (
              <div className="mt-3 max-h-24 overflow-y-auto bg-slate-50 p-2 rounded-lg text-sm border border-slate-200">
                {chat.map((c, i) => (
                  <p key={i} className={`mb-1 ${c.from === 'bot' ? 'text-blue-600 font-medium' : 'text-slate-600'}`}>
                    {c.from === 'bot' ? 'MotoFast: ' : 'Você: '}{c.msg}
                  </p>
                ))}
              </div>
            )}
          </div>

          <div className="flex space-x-4">
            <div className="flex-1 flex flex-col">
              <button onClick={() => setPayment('CASH')} className={`flex items-center justify-center space-x-2 border-2 py-3 rounded-2xl mb-2 font-bold transition-all ${payment === 'CASH' ? 'border-amber-400 bg-amber-50 text-amber-600' : 'border-slate-100 text-slate-600'}`}>
                <CreditCard size={18} />
                <span>Dinheiro</span>
              </button>
              <div className="flex space-x-2">
                 <button onClick={() => setPayment('MPESA')} className={`flex-1 py-1 rounded-lg text-[10px] font-bold border transition-all ${payment === 'MPESA' ? 'bg-emerald-500 text-white border-emerald-600' : 'bg-emerald-50 text-emerald-600 border-emerald-100'}`}>M-PESA</button>
                 <button onClick={() => setPayment('EMOLA')} className={`flex-1 py-1 rounded-lg text-[10px] font-bold border transition-all ${payment === 'EMOLA' ? 'bg-orange-500 text-white border-orange-600' : 'bg-orange-50 text-orange-600 border-orange-100'}`}>E-MOLA</button>
              </div>
            </div>
            <button 
              onClick={() => confirmRide(price)}
              className="flex-[1.5] bg-amber-400 hover:bg-amber-500 py-4 rounded-2xl font-black text-slate-900 shadow-lg shadow-amber-100 transition-all flex items-center justify-center space-x-2 active:scale-95"
            >
              <span>CONFIRMAR CORRIDA</span>
              <ArrowRight size={20} />
            </button>
          </div>
        </div>
      </div>
    );
  };

  const TrackingView = () => {
    if (!currentRide) return null;

    return (
      <div className="pt-20 px-0 pb-0 h-full flex flex-col relative">
        <div className="flex-1 relative">
          <MapView origin="Central" destination="Polana" driverPos={{ lat: -25.965, lng: 32.585 }} />
          
          {/* Quick Action Floating Bar Below Map / Overlay */}
          <div className="absolute bottom-4 left-4 right-4 flex justify-between items-center z-30">
            <div className="flex space-x-3">
               <button onClick={() => alert("Abrindo chat com motorista...")} className="bg-white p-4 rounded-full shadow-lg border border-slate-100 text-blue-600 hover:bg-slate-50 active:scale-90 transition-all">
                 <MessageCircle size={24} />
               </button>
               <button onClick={() => alert("Ligando para Arnaldo...")} className="bg-white p-4 rounded-full shadow-lg border border-slate-100 text-emerald-600 hover:bg-slate-50 active:scale-90 transition-all">
                 <Phone size={24} />
               </button>
            </div>
            <button 
              onClick={handleSOS}
              className="bg-red-600 text-white p-4 rounded-full shadow-lg flex items-center space-x-2 font-black active:scale-90 transition-all animate-pulse"
            >
              <AlertTriangle size={24} />
              <span className="text-xs">SOS</span>
            </button>
          </div>
        </div>

        <div className="absolute top-24 left-4 right-4 bg-emerald-500 text-white p-3 rounded-2xl shadow-lg border-2 border-emerald-400 flex items-center space-x-3 z-20">
          <ShieldCheck size={24} />
          <div className="flex-1">
            <p className="text-[10px] font-bold uppercase opacity-80">Dica de Segurança IA</p>
            <p className="text-xs font-bold leading-tight">{safetyTip}</p>
          </div>
        </div>

        <div className="bg-white rounded-t-3xl shadow-[0_-8px_30px_rgb(0,0,0,0.12)] p-6 z-20">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-sm font-bold text-slate-400 uppercase">
                {currentRide.status === RideStatus.SEARCHING ? 'Procurando Motorista...' : 'Motorista a caminho'}
              </p>
              <h2 className="text-2xl font-black text-slate-900">
                {currentRide.status === RideStatus.SEARCHING ? 'Aguarde um momento' : '6 min • Arnaldo M.'}
              </h2>
            </div>
            {currentRide.status === RideStatus.ACCEPTED && (
               <img src={MOCK_DRIVER.avatar} className="w-16 h-16 rounded-2xl object-cover border-2 border-amber-400 p-0.5" />
            )}
          </div>

          {currentRide.status === RideStatus.ACCEPTED ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <div className="flex flex-col">
                  <span className="text-xs text-slate-400 font-bold uppercase">Moto</span>
                  <span className="font-bold text-slate-800">{MOCK_DRIVER.vehicleModel}</span>
                </div>
                <div className="bg-slate-800 text-white px-3 py-1.5 rounded-lg font-black tracking-widest">
                  {MOCK_DRIVER.licensePlate}
                </div>
              </div>
              
              <div className="pt-4 border-t border-slate-100 flex flex-col space-y-3">
                <button 
                  onClick={() => alert("Localização compartilhada com seus contatos de confiança.")}
                  className="w-full bg-slate-800 text-white py-4 rounded-2xl font-bold hover:bg-slate-700 transition-colors flex items-center justify-center space-x-2"
                >
                  <ShieldCheck size={20} />
                  <span>Compartilhar Rota</span>
                </button>
                <button onClick={cancelRide} className="w-full text-red-500 font-bold py-2 hover:bg-red-50 rounded-xl transition-colors">
                  Cancelar Corrida
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center py-8">
              <div className="w-20 h-20 border-4 border-amber-400 border-t-transparent rounded-full animate-spin mb-4"></div>
              <p className="text-slate-500 animate-pulse font-medium">Conectando você aos melhores pilotos...</p>
              <button onClick={() => setCurrentRide(null)} className="mt-6 text-slate-400 underline font-bold">Desistir</button>
            </div>
          )}
        </div>
      </div>
    );
  };

  const DriverDashboard = () => {
    const [accepted, setAccepted] = useState(false);
    
    return (
      <div className="pt-20 px-4 pb-24 max-w-lg mx-auto h-full overflow-y-auto">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Bom dia, Arnaldo!</h1>
            <p className="text-slate-500">Pronto para as pistas?</p>
          </div>
          <div className="flex flex-col items-end">
             <div onClick={() => setIsDriverOnline(!isDriverOnline)} className={`w-12 h-6 rounded-full relative transition-colors cursor-pointer ${isDriverOnline ? 'bg-emerald-500' : 'bg-slate-300'}`}>
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${isDriverOnline ? 'right-1' : 'left-1'}`}></div>
             </div>
             <span className="text-[10px] font-black mt-1 uppercase text-slate-400">{isDriverOnline ? 'Online' : 'Offline'}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm" onClick={() => alert("Abrindo extrato financeiro...")}>
            <p className="text-xs text-slate-400 font-bold uppercase mb-1">Ganhos Hoje</p>
            <p className="text-2xl font-black text-slate-900">1,250 MT</p>
            <p className="text-xs text-emerald-500 font-bold mt-2">+12% vs Ontem</p>
          </div>
          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
            <p className="text-xs text-slate-400 font-bold uppercase mb-1">Corridas</p>
            <p className="text-2xl font-black text-slate-900">14</p>
            <p className="text-xs text-amber-500 font-bold mt-2">Meta: 20</p>
          </div>
        </div>

        <div className="mb-8">
          <h3 className="font-bold text-slate-900 mb-4">Chamada em Destaque</h3>
          {!accepted ? (
            <div className="bg-slate-900 rounded-3xl p-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-amber-400 px-4 py-2 rounded-bl-3xl font-black text-xs">NOVA SOLICITAÇÃO</div>
              <div className="flex items-center space-x-3 mb-6">
                <div className="bg-white/10 p-3 rounded-2xl">
                  <Bike className="text-amber-400" />
                </div>
                <div>
                  <p className="text-white font-bold">Passageiro: João Silva</p>
                  <div className="flex items-center text-amber-400 text-xs font-bold">
                    <Star size={12} fill="currentColor" className="mr-1" />
                    <span>4.8</span>
                  </div>
                </div>
              </div>
              <div className="space-y-4 mb-8">
                 <div className="flex items-start space-x-3 text-white/70 text-sm">
                    <MapPin size={16} className="mt-1 text-emerald-400" />
                    <p><strong>De:</strong> Mercado Central, Baixa</p>
                 </div>
                 <div className="flex items-start space-x-3 text-white/70 text-sm">
                    <MapPin size={16} className="mt-1 text-red-400" />
                    <p><strong>Para:</strong> Polana Shopping, Julius Nyerere</p>
                 </div>
              </div>
              <div className="flex items-center justify-between mb-6">
                <span className="text-amber-400 font-black text-2xl">180 MT</span>
                <span className="text-white/50 text-xs font-bold uppercase">Distância: 5.2 km</span>
              </div>
              <div className="flex space-x-4">
                <button onClick={() => alert("Chamada recusada")} className="flex-1 bg-white/10 text-white py-4 rounded-2xl font-bold hover:bg-white/20 transition-colors">Recusar</button>
                <button onClick={() => setAccepted(true)} className="flex-1 bg-amber-400 text-slate-900 py-4 rounded-2xl font-black hover:bg-amber-500 transition-colors shadow-lg shadow-amber-400/20 active:scale-95">ACEITAR</button>
              </div>
            </div>
          ) : (
            <div className="bg-emerald-600 rounded-3xl p-6 text-white text-center">
              <CheckCircle size={48} className="mx-auto mb-4" />
              <h4 className="text-xl font-black mb-2">CORRIDA ACEITA!</h4>
              <p className="text-emerald-100 mb-6">Inicie a navegação para buscar o passageiro.</p>
              <button onClick={() => alert("Abrindo Google Maps...")} className="bg-white text-emerald-600 w-full py-4 rounded-2xl font-black shadow-lg">ABRIR GPS</button>
              <button onClick={() => setAccepted(false)} className="mt-4 text-emerald-100 text-sm underline font-bold">Cancelar (Multa 20MT)</button>
            </div>
          )}
        </div>
      </div>
    );
  };

  const AdminPanel = () => {
    const [approvals, setApprovals] = useState([
      { id: 1, name: "Filipe Nyusi", date: "2 horas atrás", approved: false },
      { id: 2, name: "António Muchanga", date: "5 horas atrás", approved: false },
      { id: 3, name: "Manuel de Araújo", date: "Ontem", approved: false }
    ]);

    const handleApprove = (id: number) => {
      setApprovals(approvals.map(a => a.id === id ? { ...a, approved: true } : a));
      alert("Motorista aprovado com sucesso!");
    };

    const data = [
      { name: 'Seg', rides: 400, revenue: 2400 },
      { name: 'Ter', rides: 300, revenue: 1398 },
      { name: 'Qua', rides: 200, revenue: 9800 },
      { name: 'Qui', rides: 278, revenue: 3908 },
      { name: 'Sex', rides: 189, revenue: 4800 },
      { name: 'Sab', rides: 239, revenue: 3800 },
      { name: 'Dom', rides: 349, revenue: 4300 },
    ];

    return (
      <div className="pt-20 px-4 pb-24 h-full overflow-y-auto bg-slate-50">
        <div className="flex items-center justify-between mb-8">
           <h1 className="text-2xl font-bold text-slate-900">MotoFast Admin</h1>
           <button onClick={() => alert("Configurações do sistema")} className="bg-slate-800 text-white p-2 rounded-lg">
              <LayoutDashboard size={20} />
           </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <AdminStat label="Total Usuários" value="1,284" sub="+5%" />
          <AdminStat label="Motoristas Ativos" value="86" sub="+2" />
          <AdminStat label="Receita Bruta" value="245k MT" sub="+12%" />
          <AdminStat label="Cancelamentos" value="3%" sub="-1%" />
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm mb-8">
          <h3 className="font-bold text-slate-900 mb-6">Volume de Corridas (Semana)</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                />
                <Line type="monotone" dataKey="rides" stroke="#fbbf24" strokeWidth={4} dot={{ r: 6, fill: '#fbbf24', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
           <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900">Motoristas para Aprovação</h3>
              <span className="bg-amber-100 text-amber-700 text-xs px-2 py-1 rounded-full font-bold">
                {approvals.filter(a => !a.approved).length} Pendentes
              </span>
           </div>
           <div className="divide-y divide-slate-50">
              {approvals.map(driver => (
                <div key={driver.id} className="p-4 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-500 uppercase">
                      {driver.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-slate-800 text-sm">{driver.name}</p>
                      <p className="text-xs text-slate-400">{driver.date}</p>
                    </div>
                  </div>
                  {driver.approved ? (
                    <span className="text-emerald-500 font-bold text-xs flex items-center"><CheckCircle size={14} className="mr-1" /> Aprovado</span>
                  ) : (
                    <div className="flex space-x-2">
                      <button onClick={() => alert("Verificando documentos de " + driver.name)} className="p-2 rounded-lg bg-slate-50 text-slate-400 hover:text-slate-600 text-xs">Docs</button>
                      <button onClick={() => handleApprove(driver.id)} className="p-2 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 font-bold text-xs">Aprovar</button>
                    </div>
                  )}
                </div>
              ))}
           </div>
           <button onClick={() => alert("Lista completa carregando...")} className="w-full py-4 text-slate-500 font-bold hover:bg-slate-50 transition-colors text-sm">Ver Todos</button>
        </div>
      </div>
    );
  };

  return (
    <div className="h-screen w-full bg-gray-50 flex flex-col overflow-hidden max-w-lg mx-auto border-x border-slate-200">
      {renderHeader()}
      {renderSidebar()}
      
      <main className="flex-1 overflow-hidden relative">
        {view === 'HOME' && <HomeView />}
        {view === 'REQUEST' && <RequestView />}
        {view === 'TRACKING' && <TrackingView />}
        {view === 'DASHBOARD' && <DriverDashboard />}
        {view === 'ADMIN' && <AdminPanel />}
        {view === 'HISTORY' && (
           <div className="pt-20 px-4 h-full overflow-y-auto">
              <h2 className="text-2xl font-bold mb-6">Meu Histórico</h2>
              <div className="space-y-4 pb-20">
                <HistoryItem date="Hoje, 08:30" origin="Matola Rio" dest="Zimpeto" price="450 MT" type="Moto-Táxi" />
                <HistoryItem date="Ontem, 14:15" origin="Malhangalene" dest="Museu" price="120 MT" type="Entrega" />
                <HistoryItem date="12 Nov, 18:00" origin="Sommerschield" dest="Catembe" price="300 MT" type="Moto-Táxi" />
              </div>
           </div>
        )}
        {view === 'PROFILE' && (
           <div className="pt-20 px-4 h-full overflow-y-auto text-center">
              <div className="w-24 h-24 rounded-full bg-slate-200 mx-auto mb-4 overflow-hidden border-4 border-white shadow-lg">
                <img src={role === UserRole.DRIVER ? MOCK_DRIVER.avatar : MOCK_CLIENT.avatar} className="w-full h-full object-cover" alt="Profile" />
              </div>
              <h2 className="text-xl font-bold">{role === UserRole.DRIVER ? MOCK_DRIVER.name : MOCK_CLIENT.name}</h2>
              <p className="text-slate-500 text-sm mb-8">{role === UserRole.DRIVER ? MOCK_DRIVER.phone : MOCK_CLIENT.phone}</p>
              
              <div className="grid grid-cols-3 gap-4 mb-8">
                 <ProfileStat label="Corridas" value="142" />
                 <ProfileStat label="Rating" value="4.8" />
                 <ProfileStat label="Anos" value="2" />
              </div>

              <div className="space-y-3 text-left">
                 <button onClick={() => alert("Editar cartões e carteiras")} className="w-full bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
                    <div className="flex items-center space-x-3 text-slate-700">
                       <CreditCard size={20} />
                       <span className="font-bold">Métodos de Pagamento</span>
                    </div>
                    <ArrowRight size={18} className="text-slate-300" />
                 </button>
                 <button onClick={() => alert("Configurar SOS e contatos")} className="w-full bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
                    <div className="flex items-center space-x-3 text-slate-700">
                       <ShieldAlert size={20} />
                       <span className="font-bold">Contactos de Emergência</span>
                    </div>
                    <ArrowRight size={18} className="text-slate-300" />
                 </button>
              </div>
           </div>
        )}
      </main>

      {/* Floating Bottom Nav for Client */}
      {role === UserRole.CLIENT && (view === 'HOME' || view === 'HISTORY' || view === 'PROFILE') && (
        <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-900 rounded-full px-6 py-4 shadow-2xl flex items-center space-x-8 z-50">
           <button onClick={() => setView('HOME')} className={`p-2 rounded-full transition-all active:scale-90 ${view === 'HOME' ? 'text-amber-400' : 'text-slate-500'}`}>
              <Bike size={24} />
           </button>
           <button onClick={() => setView('HISTORY')} className={`p-2 rounded-full transition-all active:scale-90 ${view === 'HISTORY' ? 'text-amber-400' : 'text-slate-500'}`}>
              <History size={24} />
           </button>
           <button onClick={() => setView('PROFILE')} className={`p-2 rounded-full transition-all active:scale-90 ${view === 'PROFILE' ? 'text-amber-400' : 'text-slate-500'}`}>
              <UserIcon size={24} />
           </button>
        </nav>
      )}

      {/* Driver Floating Toggle for Online Status */}
      {role === UserRole.DRIVER && view === 'DASHBOARD' && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50">
           <button 
             onClick={() => setIsDriverOnline(!isDriverOnline)}
             className={`flex items-center space-x-3 px-8 py-4 rounded-full font-black text-white shadow-xl transition-all active:scale-95 ${isDriverOnline ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-slate-800 hover:bg-slate-900'}`}
           >
              <span className={`w-3 h-3 rounded-full ${isDriverOnline ? 'bg-white animate-pulse' : 'bg-red-500'}`}></span>
              <span>{isDriverOnline ? 'ONLINE' : 'OFFLINE'}</span>
           </button>
        </div>
      )}
    </div>
  );
};

// Helper Components

const SidebarItem: React.FC<{ icon: React.ReactNode, label: string, active?: boolean, onClick: () => void }> = ({ icon, label, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`flex items-center space-x-3 w-full px-3 py-3 rounded-xl transition-colors ${active ? 'bg-amber-400 text-slate-900 font-bold' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
  >
    {icon}
    <span className="text-sm">{label}</span>
  </button>
);

const RecentItem: React.FC<{ label: string, sub: string, onClick: () => void }> = ({ label, sub, onClick }) => (
  <button onClick={onClick} className="w-full flex items-center space-x-4 p-2 hover:bg-slate-50 rounded-xl transition-colors active:scale-98">
    <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400">
      <MapPin size={20} />
    </div>
    <div className="text-left flex-1">
      <p className="font-bold text-slate-800 leading-tight">{label}</p>
      <p className="text-xs text-slate-400">{sub}</p>
    </div>
    <ArrowRight size={16} className="text-slate-300" />
  </button>
);

const HistoryItem: React.FC<{ date: string, origin: string, dest: string, price: string, type: string }> = ({ date, origin, dest, price, type }) => (
  <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
    <div className="flex justify-between items-start mb-4">
      <div>
        <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">{date}</span>
        <p className="font-bold text-slate-800">{type}</p>
      </div>
      <span className="font-black text-slate-900">{price}</span>
    </div>
    <div className="space-y-2">
      <div className="flex items-center space-x-2 text-xs text-slate-500">
        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
        <p className="truncate">{origin}</p>
      </div>
      <div className="flex items-center space-x-2 text-xs text-slate-500">
        <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>
        <p className="truncate">{dest}</p>
      </div>
    </div>
  </div>
);

const AdminStat: React.FC<{ label: string, value: string, sub: string }> = ({ label, value, sub }) => (
  <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm cursor-pointer hover:bg-slate-50 transition-colors">
    <p className="text-xs font-bold text-slate-400 uppercase mb-1">{label}</p>
    <p className="text-xl font-black text-slate-900">{value}</p>
    <span className={`text-[10px] font-bold ${sub.startsWith('+') ? 'text-emerald-500' : 'text-red-500'}`}>{sub}</span>
  </div>
);

const ProfileStat: React.FC<{ label: string, value: string }> = ({ label, value }) => (
  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
     <p className="text-xl font-black text-slate-900">{value}</p>
     <p className="text-xs text-slate-400 font-bold uppercase">{label}</p>
  </div>
);

export default App;
