import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Plus, Trash2, Printer, Search, Wrench, FileText, Car, Save, ArrowLeft, 
  Settings, CheckCircle, Clock, ClipboardList, User, LogIn, Edit, 
  ChevronRight, Phone, MapPin, Book, Users, LogOut, Database, CreditCard, 
  BarChart2, Calendar as CalendarIcon, Package, UserCheck, Home, Search as SearchIcon,
  XCircle, CheckSquare, Calendar
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, signInAnonymously, onAuthStateChanged
} from 'firebase/auth';
import { 
  getFirestore, collection, addDoc, query, orderBy, onSnapshot, 
  doc, updateDoc, deleteDoc, serverTimestamp, getDocs, writeBatch, where, setDoc
} from 'firebase/firestore';

// --- НАЛАШТУВАННЯ FIREBASE (ВАЖЛИВО!) ---
// 1. Зайдіть на https://console.firebase.google.com/
// 2. Створіть проект -> Додайте Web App (</>)
// 3. Скопіюйте дані звідти і замініть цей блок:
const firebaseConfig = {
  apiKey: "AIzaSyAuoSkTLofVCQ9bMCg8rHICwIM0w5YGN1M",
  authDomain: "sto-dv.firebaseapp.com",
  projectId: "sto-dv",
  storageBucket: "sto-dv.firebasestorage.app",
  messagingSenderId: "866596315154",
  appId: "1:866596315154:web:de5a38c225c68dbf3f38cb"
};

// Ініціалізація
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Унікальне ID вашого СТО
const appId = 'my-sto-service-1'; 

// --- ПОЧАТКОВІ ДАНІ ---
const INITIAL_SETTINGS = {
  stoName: 'STO Enterprise',
  fopName: 'ФОП Іванов І.І.',
  address: 'Україна, м. Київ',
  phone: '+380 50 000 00 00',
  iban: '',
  directorName: 'Іванов І.І.',
  masterName: 'Петров П.П.',
  shopId: 'main-sto',
  theme: 'blue',
  logoUrl: ''
};

const THEMES = {
  blue: { bg: 'bg-blue-600', text: 'text-blue-600', border: 'border-blue-600', hover: 'hover:bg-blue-700', icon: 'text-blue-500', light: 'bg-blue-50' },
  red: { bg: 'bg-red-600', text: 'text-red-600', border: 'border-red-600', hover: 'hover:bg-red-700', icon: 'text-red-500', light: 'bg-red-50' },
  green: { bg: 'bg-emerald-600', text: 'text-emerald-600', border: 'border-emerald-600', hover: 'hover:bg-emerald-700', icon: 'text-emerald-500', light: 'bg-emerald-50' },
  dark: { bg: 'bg-slate-800', text: 'text-slate-800', border: 'border-slate-800', hover: 'hover:bg-slate-900', icon: 'text-slate-700', light: 'bg-slate-200' },
};

// --- КОМПОНЕНТИ ---
const Card = ({ children, className = "" }) => (
  <div className={`bg-white rounded-lg shadow-sm border border-slate-200 ${className}`}>{children}</div>
);

const Button = ({ onClick, children, variant = "primary", className = "", type = "button", disabled = false, theme = 'blue' }) => {
  const t = THEMES[theme] || THEMES.blue;
  const variants = {
    primary: `${t.bg} hover:opacity-90 text-white shadow-sm`,
    secondary: "bg-white hover:bg-slate-50 text-slate-700 border border-slate-300",
    danger: "bg-red-50 hover:bg-red-100 text-red-600 border border-red-200",
    success: "bg-green-600 hover:bg-green-700 text-white shadow-sm",
    ghost: "bg-transparent hover:bg-slate-100 text-slate-600"
  };
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`px-4 py-2 rounded-md font-medium transition-colors flex items-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${className}`}>{children}</button>
  );
};

const Input = ({ label, className = "", ...props }) => (
  <div className={`flex flex-col gap-1 w-full ${className}`}>
    {label && <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{label}</label>}
    <input className="px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-400 text-slate-800 placeholder:text-slate-400 disabled:bg-slate-100" {...props} />
  </div>
);

const TextArea = ({ label, ...props }) => (
  <div className="flex flex-col gap-1 w-full">
    {label && <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{label}</label>}
    <textarea className="px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-400 min-h-[80px]" {...props} />
  </div>
);

const Autocomplete = ({ label, value, onChange, onSelect, placeholder, items = [], renderItem }) => {
  const [show, setShow] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const clickOut = (e) => { if (ref.current && !ref.current.contains(e.target)) setShow(false); };
    document.addEventListener("mousedown", clickOut);
    return () => document.removeEventListener("mousedown", clickOut);
  }, []);
  const filtered = useMemo(() => value ? items.filter(i => i.name.toLowerCase().includes(value.toLowerCase())).slice(0, 10) : [], [value, items]);

  return (
    <div className="flex flex-col gap-1 w-full relative" ref={ref}>
      {label && <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{label}</label>}
      <div className="relative">
        <input className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-400" value={value} onChange={(e) => {onChange(e.target.value); setShow(true);}} onFocus={() => setShow(true)} placeholder={placeholder} />
        {show && filtered.length > 0 && (
          <div className="absolute z-50 w-full bg-white border border-slate-200 rounded-md shadow-lg mt-1 max-h-48 overflow-y-auto">
            {filtered.map((item) => (
              <div key={item.id} className="px-3 py-2 hover:bg-slate-50 cursor-pointer text-sm border-b last:border-0" onClick={() => {onSelect(item); setShow(false);}}>
                {renderItem ? renderItem(item) : <span>{item.name}</span>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// --- ЕКРАНИ (VIEWS) ---

const DashboardView = ({ orders, theme }) => {
    const doneOrders = orders.filter(o => o.status === 'done');
    const totalRev = doneOrders.reduce((a, o) => a + (o.grandTotal || 0), 0);
    const totalPartsCost = doneOrders.reduce((a, o) => a + (o.partsCost || 0), 0);
    const totalLaborCost = doneOrders.reduce((a, o) => a + (o.laborCost || 0), 0);
    const netProfit = totalRev - totalPartsCost - totalLaborCost;
    const avgCheck = doneOrders.length ? (totalRev / doneOrders.length).toFixed(0) : 0;

    return (
       <div className="space-y-6 animate-in fade-in duration-500">
          <div className="flex items-center gap-2 mb-4"><BarChart2 className={theme.icon} size={28}/><h2 className="text-2xl font-bold">Аналітика бізнесу</h2></div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
             <Card className="p-6 border-l-4 border-l-blue-500">
                <div className="text-sm text-slate-500 uppercase font-bold">Загальна Виручка</div>
                <div className="text-3xl font-bold text-slate-800">{totalRev.toLocaleString()} ₴</div>
                <div className="text-xs text-slate-400 mt-1">Всі закриті замовлення</div>
             </Card>
             <Card className="p-6 border-l-4 border-l-green-500">
                <div className="text-sm text-slate-500 uppercase font-bold">Чистий Прибуток</div>
                <div className="text-3xl font-bold text-green-600">{netProfit.toLocaleString()} ₴</div>
                <div className="text-xs text-slate-400 mt-1">Виручка - (Запчастини + ЗП)</div>
             </Card>
             <Card className="p-6 border-l-4 border-l-purple-500">
                <div className="text-sm text-slate-500 uppercase font-bold">Кількість Авто</div>
                <div className="text-3xl font-bold text-slate-800">{doneOrders.length}</div>
                <div className="text-xs text-slate-400 mt-1">Успішно обслуговано</div>
             </Card>
             <Card className="p-6 border-l-4 border-l-orange-500">
                <div className="text-sm text-slate-500 uppercase font-bold">Середній Чек</div>
                <div className="text-3xl font-bold text-slate-800">{Number(avgCheck).toLocaleString()} ₴</div>
                <div className="text-xs text-slate-400 mt-1">На одне замовлення</div>
             </Card>
          </div>
       </div>
    );
};

const SearchView = ({ clients, cars, setSelectedClient, setActiveTab, setWizardStep, setShowModal, handleQuickCreate, setSearchTerm, resetWizard }) => {
    const [localSearch, setLocalSearch] = useState('');
    
    const foundClients = useMemo(() => {
      if(!localSearch || localSearch.length < 2) return [];
      const lower = localSearch.toLowerCase();
      const byClient = clients.filter(c => c.name.toLowerCase().includes(lower) || c.phone.includes(lower));
      const foundCars = cars.filter(c => c.plate.toLowerCase().includes(lower) || (c.vin && c.vin.toLowerCase().includes(lower)));
      const clientIdsFromCars = foundCars.map(c => c.clientId);
      const byCarOwner = clients.filter(c => clientIdsFromCars.includes(c.id));
      const combined = [...byClient];
      byCarOwner.forEach(c => { if(!combined.find(x => x.id === c.id)) combined.push(c); });
      return combined;
    }, [localSearch, clients, cars]);

    return (
      <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in zoom-in-95 duration-300">
        <div className="text-center space-y-4 py-8">
           <h1 className="text-4xl font-bold text-slate-800">Пошук Клієнта</h1>
           <p className="text-slate-500">Введіть номер авто, VIN-код або прізвище клієнта</p>
           <div className="relative max-w-xl mx-auto">
              <SearchIcon className="absolute left-4 top-4 text-slate-400 w-6 h-6"/>
              <input 
                className="w-full pl-14 pr-6 py-4 text-lg border-2 border-slate-200 rounded-full shadow-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none transition-all"
                placeholder="АА 1234 ВВ / Іванов..."
                value={localSearch}
                onChange={e => setLocalSearch(e.target.value)}
                autoFocus
              />
           </div>
        </div>

        {localSearch.length > 1 && (
           <div className="space-y-4">
              {foundClients.map(client => {
                 const clientCars = cars.filter(c => c.clientId === client.id);
                 return (
                    <Card key={client.id} className="p-6 hover:shadow-md transition-all border-l-4 border-l-blue-500">
                       <div className="flex justify-between items-start mb-4">
                          <div>
                             <h3 className="text-xl font-bold text-slate-800">{client.name}</h3>
                             <div className="flex gap-4 text-slate-500 text-sm mt-1">
                                <span className="flex items-center gap-1"><Phone size={14}/> {client.phone}</span>
                                {client.address && <span className="flex items-center gap-1"><MapPin size={14}/> {client.address}</span>}
                             </div>
                          </div>
                          <Button variant="secondary" onClick={() => { setSelectedClient(client); setActiveTab('create_order'); setWizardStep(2); setShowModal('car'); }}>
                             <Plus size={16}/> Додати авто
                          </Button>
                       </div>
                       
                       <div className="bg-slate-50 rounded-lg p-3">
                          <div className="text-xs font-bold text-slate-400 uppercase mb-2">Автопарк</div>
                          {clientCars.length > 0 ? (
                             <div className="grid gap-2">
                                {clientCars.map(car => (
                                   <div key={car.id} className="flex items-center justify-between bg-white p-3 border rounded shadow-sm">
                                      <div>
                                         <span className="font-bold text-lg">{car.model}</span>
                                         <span className="ml-2 font-mono bg-slate-100 px-2 py-0.5 rounded text-sm uppercase border">{car.plate}</span>
                                         {car.vin && <span className="ml-2 text-xs text-slate-400 font-mono">VIN: {car.vin}</span>}
                                      </div>
                                      <div className="flex gap-2">
                                        <Button className="text-xs" onClick={() => handleQuickCreate(client, car)}>Створити наряд</Button>
                                        <Button variant="secondary" className="text-xs" onClick={() => {
                                           setSearchTerm(car.plate);
                                           setActiveTab('journal');
                                        }}>Історія</Button>
                                      </div>
                                   </div>
                                ))}
                             </div>
                          ) : (
                             <div className="text-slate-400 text-sm italic">Автомобілі відсутні</div>
                          )}
                       </div>
                    </Card>
                 );
              })}
              {foundClients.length === 0 && (
                 <div className="text-center py-10 bg-slate-50 rounded-lg border-2 border-dashed">
                    <p className="text-slate-500 mb-4">Нічого не знайдено за запитом "{localSearch}"</p>
                    <Button onClick={() => { resetWizard(); setActiveTab('create_order'); setShowModal('client'); }} className="mx-auto" size="lg">
                       <Plus size={20}/> Реєстрація нового клієнта
                    </Button>
                 </div>
              )}
           </div>
        )}
      </div>
    );
};

const CalendarView = ({ orders, setIsEditingOrder, setCurrentOrder, setSelectedClient, setSelectedCar, setOrderForm, setWizardStep, setActiveTab, theme }) => {
    const today = new Date();
    const days = Array.from({length: 7}, (_, i) => {
       const d = new Date(); d.setDate(today.getDate() + i); return d;
    });

    return (
       <div className="space-y-6">
          <h2 className="text-2xl font-bold flex items-center gap-2"><CalendarIcon className={theme.icon}/> Календар запису</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
             {days.map(d => {
                const dateStr = d.toISOString().split('T')[0];
                const dayOrders = orders.filter(o => o.scheduledDate === dateStr && o.status !== 'done');
                return (
                   <Card key={dateStr} className={`p-4 min-h-[200px] flex flex-col ${d.getDay()===0||d.getDay()===6 ? 'bg-slate-50' : 'bg-white'}`}>
                      <div className="font-bold text-lg mb-2 border-b pb-1 flex justify-between items-center">
                         <div>
                            <span>{d.toLocaleDateString('uk-UA', {weekday: 'short', day: 'numeric', month: 'short'})}</span>
                            {d.toDateString() === today.toDateString() && <span className="ml-2 text-[10px] bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded-full uppercase font-bold">Сьогодні</span>}
                         </div>
                      </div>
                      <div className="space-y-2 flex-grow">
                         {dayOrders.map(o => (
                            <div key={o.id} onClick={() => { 
                               setIsEditingOrder(true);
                               setCurrentOrder(o);
                               setSelectedClient({id: o.clientId, name: o.clientName});
                               setSelectedCar({id: o.carId, model: o.carModel}); 
                               setOrderForm(o);
                               setWizardStep(3);
                               setActiveTab('create_order');
                            }} className="p-2 bg-blue-50 border border-blue-100 rounded text-sm cursor-pointer hover:bg-blue-100 group relative">
                               <div className="font-bold truncate">{o.carModel}</div>
                               <div className="flex justify-between text-xs text-slate-500 mt-1">
                                  <span>{o.scheduledTime || '09:00'}</span>
                                  <span className="uppercase">{o.carPlate}</span>
                               </div>
                            </div>
                         ))}
                         {dayOrders.length === 0 && <div className="text-xs text-slate-400 text-center py-4">Вільно</div>}
                      </div>
                   </Card>
                )
             })}
          </div>
       </div>
    );
};

const UsersView = ({ usersList, isSuperUser, db, appId, setShowModal, showModal }) => {
   const [usersForm, setUsersForm] = useState({ username: '', password: '', role: 'user', name: '' });
   
   const handleAdd = async () => {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'system_users'), { ...usersForm, createdAt: serverTimestamp() });
      setShowModal(null); setUsersForm({ username: '', password: '', role: 'user', name: '' });
   };
   const handleDelete = async (id) => {
      if(!confirm("Видалити?")) return;
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'system_users', id));
   };

   return (
      <div className="space-y-6">
         <div className="flex justify-between items-center"><h2 className="text-2xl font-bold">Співробітники</h2><Button onClick={()=>setShowModal('user')}><Plus size={16}/> Додати</Button></div>
         <div className="grid md:grid-cols-3 gap-4">
            {usersList.map(u => (
               <Card key={u.id} className="p-4 relative">
                  <div className={`absolute left-0 top-0 bottom-0 w-1 ${u.role==='superuser'?'bg-purple-500':u.role==='director'?'bg-blue-500':'bg-slate-300'}`}></div>
                  <div className="pl-3">
                     <div className="flex justify-between">
                        <span className="font-bold">{u.name}</span>
                        {u.username !== 'nikita' && <button onClick={()=>handleDelete(u.id)} className="text-red-400"><Trash2 size={16}/></button>}
                     </div>
                     <div className="text-sm text-slate-500">Логін: {u.username}</div>
                     {isSuperUser && <div className="text-xs text-slate-400">Пароль: {u.password}</div>}
                     <div className="mt-2 text-xs uppercase font-bold bg-slate-100 inline-block px-2 py-0.5 rounded">{u.role}</div>
                  </div>
               </Card>
            ))}
         </div>
         {showModal === 'user' && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
               <Card className="p-6 w-96">
                  <h3 className="font-bold mb-4">Новий користувач</h3>
                  <div className="space-y-3">
                     <Input label="Ім'я" value={usersForm.name} onChange={e=>setUsersForm({...usersForm, name:e.target.value})} />
                     <Input label="Логін" value={usersForm.username} onChange={e=>setUsersForm({...usersForm, username:e.target.value})} />
                     <Input label="Пароль" value={usersForm.password} onChange={e=>setUsersForm({...usersForm, password:e.target.value})} />
                     <select className="w-full border p-2 rounded" value={usersForm.role} onChange={e=>setUsersForm({...usersForm, role:e.target.value})}>
                        <option value="user">Майстер</option>
                        <option value="director">Директор</option>
                        {isSuperUser && <option value="superuser">СуперЮзер</option>}
                     </select>
                     <Button className="w-full" onClick={handleAdd}>Створити</Button>
                     <Button variant="secondary" className="w-full" onClick={()=>setShowModal(null)}>Скасувати</Button>
                  </div>
               </Card>
            </div>
         )}
      </div>
   );
};

// --- МЕХАНІКИ ТА ЗАРПЛАТА (ФІКС ДЛЯ ДРУКУ) ---
const MechanicsView = ({ orders, mechanics, appSettings, db, appId, showModal, setShowModal, theme }) => {
     const [selectedMech, setSelectedMech] = useState(null);
     const [newMechanicForm, setNewMechanicForm] = useState({ name: '', commission: 40, phone: '' });
     const [salaryStats, setSalaryStats] = useState({total: 0, details: []});
     const [isEditing, setIsEditing] = useState(false);
     const [editForm, setEditForm] = useState({});
     const [dateRange, setDateRange] = useState({
        start: new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0], // З початку року
        end: new Date().toISOString().split('T')[0]
     });
     const [showPrintView, setShowPrintView] = useState(false);

     useEffect(() => {
        if(!selectedMech) { setIsEditing(false); return; }
        
        const start = new Date(dateRange.start);
        const end = new Date(dateRange.end);
        end.setHours(23,59,59);

        const mechOrders = orders.filter(o => {
            if (o.status !== 'done') return false;
            let d;
            if (o.updatedAt && typeof o.updatedAt.toDate === 'function') d = o.updatedAt.toDate();
            else if (o.createdAt && typeof o.createdAt.toDate === 'function') d = o.createdAt.toDate();
            else d = new Date();
            return d >= start && d <= end;
        });

        let total = 0;
        const details = [];
        
        mechOrders.forEach(o => {
           o.services.forEach(s => {
              if(String(s.mechanicId) === String(selectedMech.id)) {
                 const price = Number(s.price) || 0;
                 const comm = Number(selectedMech.commission) || 0;
                 const pay = price * (comm / 100);
                 if (pay > 0) {
                     total += pay;
                     details.push({
                         date: o.updatedAt ? (typeof o.updatedAt.toDate==='function'?o.updatedAt.toDate().toLocaleDateString():'N/A') : 'N/A',
                         car: `${o.carModel} (${o.carPlate})`,
                         service: s.name,
                         price: price,
                         commission: comm,
                         pay: pay
                     });
                 }
              }
           });
        });
        
        setSalaryStats({total, details});
        setEditForm(selectedMech);
     }, [selectedMech, orders, dateRange]);

     const handleCreate = async () => {
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', `mechanics_${appSettings.shopId}`), newMechanicForm);
        setNewMechanicForm({name:'', commission:40, phone:''}); setShowModal(null);
     };

     const handleUpdate = async () => {
        if (!selectedMech) return;
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', `mechanics_${appSettings.shopId}`, selectedMech.id), editForm);
        setSelectedMech({...selectedMech, ...editForm});
        setIsEditing(false);
     };

     if (showPrintView && selectedMech) {
         return (
             <div className="fixed inset-0 bg-white z-[100] overflow-y-auto p-8">
                 <style>{`@media print { body * { visibility: hidden; } .print-content, .print-content * { visibility: visible; } .print-content { position: absolute; left: 0; top: 0; width: 100%; } .no-print { display: none; } }`}</style>
                 <div className="max-w-[210mm] mx-auto print-content">
                     <div className="flex justify-between items-center mb-8 border-b pb-4">
                         <div>
                             <h1 className="text-2xl font-bold uppercase">{appSettings.stoName}</h1>
                             <p className="text-slate-500">Розрахунковий лист</p>
                         </div>
                         <div className="text-right">
                             <h2 className="text-xl font-bold">{selectedMech.name}</h2>
                             <p className="text-sm">Період: {dateRange.start} — {dateRange.end}</p>
                         </div>
                     </div>

                     <table className="w-full text-sm mb-8 border-collapse">
                         <thead>
                             <tr className="border-b-2 border-slate-800 text-left">
                                 <th className="py-2">Дата</th>
                                 <th className="py-2">Авто</th>
                                 <th className="py-2">Робота</th>
                                 <th className="py-2 text-right">Ціна</th>
                                 <th className="py-2 text-right">%</th>
                                 <th className="py-2 text-right">Сума</th>
                             </tr>
                         </thead>
                         <tbody className="divide-y">
                             {salaryStats.details.map((d, i) => (
                                 <tr key={i}>
                                     <td className="py-2">{d.date}</td>
                                     <td className="py-2">{d.car}</td>
                                     <td className="py-2">{d.service}</td>
                                     <td className="py-2 text-right">{d.price}</td>
                                     <td className="py-2 text-right">{d.commission}%</td>
                                     <td className="py-2 text-right font-bold">{d.pay.toFixed(2)}</td>
                                 </tr>
                             ))}
                         </tbody>
                     </table>

                     <div className="flex justify-end border-t-2 border-slate-800 pt-4">
                         <div className="text-right">
                             <span className="text-xl font-bold mr-4">ВСЬОГО ДО ВИПЛАТИ:</span>
                             <span className="text-2xl font-bold">{salaryStats.total.toFixed(2)} ₴</span>
                         </div>
                     </div>
                     <div className="mt-12 flex justify-between text-sm text-slate-500 pt-8 border-t border-dashed">
                         <div>Директор: ________________</div>
                         <div>Отримав: ________________</div>
                     </div>
                 </div>
                 <div className="fixed top-4 right-4 flex gap-2 no-print z-[110]">
                     <Button onClick={() => window.print()}><Printer size={16}/> Друк</Button>
                     <Button variant="secondary" onClick={() => setShowPrintView(false)}><XCircle size={16}/> Закрити</Button>
                 </div>
             </div>
         );
     }

     return (
        <div className="space-y-6">
           <div className="flex justify-between items-center"><h2 className="text-2xl font-bold flex gap-2"><UserCheck className={theme.icon}/> Персонал & Зарплата</h2><Button onClick={() => setShowModal('mech')} theme={appSettings.theme}><Plus size={18}/> Додати механіка</Button></div>
           
           <div className="grid md:grid-cols-3 gap-6">
              <div className="col-span-1 space-y-4">
                 {mechanics.map(m => (
                    <Card key={m.id} className={`p-4 cursor-pointer hover:shadow-md transition-all ${selectedMech?.id===m.id ? 'ring-2 ring-blue-500' : ''}`} onClick={() => setSelectedMech(m)}>
                       <div className="flex justify-between items-start">
                          <div>
                             <div className="font-bold text-lg">{m.name}</div>
                             <div className="text-sm text-slate-500">{m.phone || 'Без телефону'}</div>
                          </div>
                          <div className="bg-slate-100 px-2 py-1 rounded text-xs font-bold">{m.commission}%</div>
                       </div>
                    </Card>
                 ))}
              </div>

              <div className="col-span-2">
                 {selectedMech ? (
                    <Card className="p-6 h-full flex flex-col">
                       <div className="flex justify-between items-start mb-4">
                           {isEditing ? (
                               <div className="flex-grow space-y-2 mr-4">
                                   <Input label="ПІБ" value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})} />
                                   <div className="grid grid-cols-2 gap-2">
                                       <Input label="Телефон" value={editForm.phone} onChange={e => setEditForm({...editForm, phone: e.target.value})} />
                                       <Input label="Комісія %" type="number" value={editForm.commission} onChange={e => setEditForm({...editForm, commission: e.target.value})} />
                                   </div>
                               </div>
                           ) : (
                               <div>
                                   <h3 className="font-bold text-xl text-slate-700">Відомість: {selectedMech.name}</h3>
                                   <div className="flex items-center gap-2 mt-2">
                                       <span className="text-sm font-bold text-slate-500">Період:</span>
                                       <input type="date" className="border rounded px-2 py-1 text-sm cursor-pointer" value={dateRange.start} onChange={e => setDateRange({...dateRange, start: e.target.value})} />
                                       <span className="text-slate-400">-</span>
                                       <input type="date" className="border rounded px-2 py-1 text-sm cursor-pointer" value={dateRange.end} onChange={e => setDateRange({...dateRange, end: e.target.value})} />
                                   </div>
                               </div>
                           )}
                           
                           {isEditing ? (
                               <div className="flex gap-2">
                                   <Button variant="success" onClick={handleUpdate} className="px-3"><Save size={16}/></Button>
                                   <Button variant="secondary" onClick={() => setIsEditing(false)} className="px-3"><XCircle size={16}/></Button>
                               </div>
                           ) : (
                               <div className="flex gap-2 relative z-10">
                                   <Button variant="secondary" onClick={() => setShowPrintView(true)} title="Друкувати відомість"><Printer size={16}/></Button>
                                   <Button variant="secondary" onClick={() => setIsEditing(true)} title="Редагувати"><Edit size={16}/></Button>
                               </div>
                           )}
                       </div>

                       <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex justify-between items-center">
                          <span className="text-green-800 font-bold">Нараховано за період:</span>
                          <span className="text-2xl font-bold text-green-700">{salaryStats.total.toFixed(0)} ₴</span>
                       </div>
                       
                       <h4 className="font-bold text-sm text-slate-500 uppercase mb-2">Деталізація робіт</h4>
                       <div className="flex-grow overflow-y-auto border rounded min-h-[300px]">
                          <table className="w-full text-sm text-left">
                             <thead className="bg-slate-50 sticky top-0">
                                 <tr>
                                     <th className="p-2">Дата</th>
                                     <th className="p-2">Авто</th>
                                     <th className="p-2">Робота</th>
                                     <th className="p-2 text-right">Сума</th>
                                 </tr>
                             </thead>
                             <tbody className="divide-y">
                                {salaryStats.details.length > 0 ? salaryStats.details.map((d, i) => (
                                   <tr key={i}>
                                      <td className="p-2">{d.date}</td>
                                      <td className="p-2">{d.car}</td>
                                      <td className="p-2">{d.service}</td>
                                      <td className="p-2 text-right font-bold">{d.pay.toFixed(0)} ₴</td>
                                   </tr>
                                )) : (
                                    <tr><td colSpan="4" className="p-4 text-center text-slate-400">Немає виконаних робіт</td></tr>
                                )}
                             </tbody>
                          </table>
                       </div>
                    </Card>
                 ) : (
                    <div className="h-full flex items-center justify-center text-slate-400 border-2 border-dashed rounded-lg">Виберіть механіка зі списку</div>
                 )}
              </div>
           </div>

           {showModal === 'mech' && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                 <Card className="w-96 p-6">
                    <h3 className="font-bold text-lg mb-4">Новий механік</h3>
                    <div className="space-y-4">
                       <Input label="ПІБ" value={newMechanicForm.name} onChange={e => setNewMechanicForm({...newMechanicForm, name: e.target.value})} />
                       <Input label="Відсоток (%)" type="number" value={newMechanicForm.commission} onChange={e => setNewMechanicForm({...newMechanicForm, commission: e.target.value})} />
                       <Input label="Телефон" value={newMechanicForm.phone} onChange={e => setNewMechanicForm({...newMechanicForm, phone: e.target.value})} />
                       <div className="flex gap-2"><Button variant="secondary" className="flex-1 justify-center" onClick={() => setShowModal(null)}>Скасувати</Button><Button className="flex-1 justify-center" onClick={handleCreate}>Створити</Button></div>
                    </div>
                 </Card>
              </div>
           )}
        </div>
     );
};

const WarehouseView = ({ servicesCatalog, partsCatalog, db, appId, appSettings, theme }) => (
     <div className="space-y-6">
        <h2 className="text-2xl font-bold flex items-center gap-2"><Package className={theme.icon}/> Склад і Послуги (Каталог)</h2>
        <div className="grid md:grid-cols-2 gap-6">
           <Card className="p-4 flex flex-col h-[600px]">
              <div className="flex justify-between mb-4 items-center"><h3 className="font-bold flex items-center gap-2"><Wrench size={16}/> Послуги</h3><Button variant="secondary" className="text-xs" onClick={async () => { const name=prompt("Назва"); if(name) addDoc(collection(db,'artifacts',appId,'public','data',`services_${appSettings.shopId}`), {name, price: prompt("Ціна продажу")||0}); }}><Plus size={14}/></Button></div>
              <div className="overflow-y-auto flex-grow divide-y">
                 {servicesCatalog.map(s => (
                    <div key={s.id} className="py-2 flex justify-between items-center text-sm">
                       <span>{s.name}</span>
                       <div className="flex items-center gap-3"><span className="font-bold">{s.price} ₴</span><button onClick={()=>deleteDoc(doc(db,'artifacts',appId,'public','data',`services_${appSettings.shopId}`,s.id))} className="text-slate-300 hover:text-red-500"><Trash2 size={14}/></button></div>
                    </div>
                 ))}
              </div>
           </Card>
           <Card className="p-4 flex flex-col h-[600px]">
              <div className="flex justify-between mb-4 items-center"><h3 className="font-bold flex items-center gap-2"><Settings size={16}/> Запчастини</h3><Button variant="secondary" className="text-xs" onClick={async () => { const name=prompt("Назва"); if(name) addDoc(collection(db,'artifacts',appId,'public','data',`parts_${appSettings.shopId}`), {name, cost: prompt("Закупка (Собівартість)")||0, price: prompt("Ціна продажу")||0}); }}><Plus size={14}/></Button></div>
              <div className="overflow-y-auto flex-grow divide-y">
                 {partsCatalog.map(p => (
                    <div key={p.id} className="py-2 flex justify-between items-center text-sm">
                       <div><div className="font-medium">{p.name}</div><div className="text-xs text-slate-400">Закуп: {p.cost} ₴</div></div>
                       <div className="flex items-center gap-3"><span className="font-bold text-green-600">{p.price} ₴</span><button onClick={()=>deleteDoc(doc(db,'artifacts',appId,'public','data',`parts_${appSettings.shopId}`,p.id))} className="text-slate-300 hover:text-red-500"><Trash2 size={14}/></button></div>
                    </div>
                 ))}
              </div>
           </Card>
        </div>
     </div>
);

const WizardView = ({ wizardStep, setWizardStep, clients, searchTerm, setSearchTerm, theme, setSelectedClient, setShowModal, showModal, newClientForm, setNewClientForm, db, appId, appSettings, cars, selectedClient, newCarForm, setNewCarForm, setSelectedCar, selectedCar, orderForm, setOrderForm, servicesCatalog, mechanics, partsCatalog, isDirector, calculateTotals, resetWizard, setActiveTab, handleSaveOrder, isEditingOrder }) => {
     const updateArr = (type, action, payload) => {
        setOrderForm(prev => {
           const arr = [...prev[type]];
           if (action === 'add') arr.push(type === 'services' ? {id: Date.now(), name:'', price:'', mechanicId: ''} : {id: Date.now(), name:'', qty:1, price:'', cost: 0});
           if (action === 'remove') return {...prev, [type]: arr.filter(x => x.id !== payload)};
           if (action === 'update') {
              const idx = arr.findIndex(x => x.id === payload.id);
              if(idx >= 0) arr[idx][payload.field] = payload.value;
           }
           return {...prev, [type]: arr};
        });
     };

     return (
       <div className="max-w-5xl mx-auto pb-20">
         <div className="flex items-center gap-4 mb-6">
            <button onClick={() => { resetWizard(); setActiveTab('journal'); }} className="p-2 hover:bg-slate-200 rounded-full"><ArrowLeft/></button>
            <h1 className="text-2xl font-bold">{isEditingOrder ? 'Редагування' : 'Створення замовлення'}</h1>
            <div className="ml-auto flex items-center gap-2">
                 <span className="text-sm font-bold text-slate-500">СТАТУС:</span>
                 <select 
                     className={`border-2 rounded px-3 py-1 font-bold ${orderForm.status === 'done' ? 'bg-green-100 border-green-500 text-green-700' : 'bg-blue-100 border-blue-500 text-blue-700'}`}
                     value={orderForm.status}
                     onChange={e => setOrderForm({...orderForm, status: e.target.value})}
                 >
                     <option value="in_progress">В РОБОТІ</option>
                     <option value="done">ВИКОНАНО</option>
                 </select>
            </div>
         </div>

         <div className="flex items-center mb-8">
           {[1,2,3].map(s => (
             <div key={s} className={`flex items-center gap-2 ${wizardStep >= s ? theme.text + ' font-bold' : 'text-slate-400'}`}>
               <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${wizardStep >= s ? `${theme.bg} text-white ${theme.border}` : 'bg-white border-slate-200'}`}>{s}</div>
               <span>{s===1?'Клієнт':s===2?'Авто':'Роботи'}</span>
               {s < 3 && <div className="w-12 h-0.5 bg-slate-200 mx-3"></div>}
             </div>
           ))}
         </div>

         {wizardStep === 1 && (
           <Card className="p-6 max-w-2xl mx-auto">
              {!showModal ? (
                 <>
                   <input className="w-full border p-3 rounded mb-4" placeholder="Пошук клієнта..." onChange={e => setSearchTerm(e.target.value)} autoFocus />
                   <div className="max-h-64 overflow-y-auto mb-4 border rounded">
                      {clients.filter(c => !searchTerm || c.name.toLowerCase().includes(searchTerm.toLowerCase())).map(c => (
                         <div key={c.id} className={`p-3 border-b hover:bg-slate-50 cursor-pointer flex justify-between`} onClick={() => { setSelectedClient(c); setWizardStep(2); setSearchTerm(''); }}>
                            <span className="font-medium">{c.name}</span><span className="text-slate-500">{c.phone}</span>
                         </div>
                      ))}
                   </div>
                   <Button onClick={() => setShowModal('client')} theme={appSettings.theme} className="w-full justify-center"><Plus/> Новий клієнт</Button>
                 </>
              ) : (
                 <div className="space-y-4">
                    <h3 className="font-bold text-lg">Новий клієнт</h3>
                    <Input label="ПІБ" value={newClientForm.name} onChange={e => setNewClientForm({...newClientForm, name: e.target.value})} />
                    <Input label="Телефон" value={newClientForm.phone} onChange={e => setNewClientForm({...newClientForm, phone: e.target.value})} />
                    <Input label="Адреса" value={newClientForm.address} onChange={e => setNewClientForm({...newClientForm, address: e.target.value})} />
                    <div className="flex gap-2"><Button variant="secondary" onClick={() => setShowModal(null)} className="flex-1 justify-center">Скасувати</Button><Button onClick={async () => { const ref = await addDoc(collection(db, 'artifacts', appId, 'public', 'data', `clients_${appSettings.shopId}`), newClientForm); setSelectedClient({id: ref.id, ...newClientForm}); setWizardStep(2); setShowModal(null); setNewClientForm({name:'',phone:'',address:''}); }} theme={appSettings.theme} className="flex-1 justify-center">Створити</Button></div>
                 </div>
              )}
           </Card>
         )}

         {wizardStep === 2 && (
            <Card className="p-6 max-w-2xl mx-auto">
               <div className="flex justify-between mb-4"><h3 className="font-bold">Клієнт: {selectedClient.name}</h3><button onClick={() => setWizardStep(1)} className="text-xs text-blue-500">Змінити</button></div>
               {!showModal ? (
                  <>
                     <div className="space-y-2 mb-4">
                        {cars.filter(c => c.clientId === selectedClient.id).map(c => (
                           <div key={c.id} className="p-3 border rounded hover:bg-slate-50 cursor-pointer flex justify-between" onClick={() => { setSelectedCar(c); setWizardStep(3); }}>
                              <span className="font-medium">{c.model}</span><span className="font-mono bg-slate-100 px-1">{c.plate}</span>
                           </div>
                        ))}
                     </div>
                     <Button onClick={() => setShowModal('car')} theme={appSettings.theme} className="w-full justify-center"><Plus/> Додати авто</Button>
                  </>
               ) : (
                  <div className="space-y-4">
                     <h3 className="font-bold text-lg">Нове авто</h3>
                     <Input label="Модель" value={newCarForm.model} onChange={e => setNewCarForm({...newCarForm, model: e.target.value})} />
                     <Input label="Держ. номер" value={newCarForm.plate} onChange={e => setNewCarForm({...newCarForm, plate: e.target.value.toUpperCase()})} />
                     <Input label="VIN" value={newCarForm.vin} onChange={e => setNewCarForm({...newCarForm, vin: e.target.value.toUpperCase()})} />
                     <div className="flex gap-2"><Button variant="secondary" onClick={() => setShowModal(null)} className="flex-1 justify-center">Скасувати</Button><Button onClick={async () => { const ref = await addDoc(collection(db, 'artifacts', appId, 'public', 'data', `cars_${appSettings.shopId}`), {...newCarForm, clientId: selectedClient.id}); setSelectedCar({id: ref.id, ...newCarForm, clientId: selectedClient.id}); setWizardStep(3); setShowModal(null); setNewCarForm({model:'',plate:'',vin:''}); }} theme={appSettings.theme} className="flex-1 justify-center">Створити</Button></div>
                  </div>
               )}
            </Card>
         )}

         {wizardStep === 3 && (
            <div className="space-y-6">
               <div className="grid md:grid-cols-2 gap-4">
                  <Card className="p-4"><div className="text-xs font-bold text-slate-400 uppercase">Клієнт</div><div className="font-bold">{selectedClient.name}</div></Card>
                  <Card className="p-4"><div className="text-xs font-bold text-slate-400 uppercase">Авто</div><div className="font-bold">{selectedCar.model}</div><div className="text-xs font-mono">{selectedCar.plate}</div></Card>
               </div>
               
               <Card className="p-6">
                  <h3 className="font-bold mb-4 flex gap-2"><Clock className={theme.icon}/> Запис та Прийом</h3>
                  <div className="grid md:grid-cols-3 gap-4 mb-4">
                     <Input label="Дата запису" type="date" value={orderForm.scheduledDate} onChange={e => setOrderForm({...orderForm, scheduledDate: e.target.value})} />
                     <Input label="Час" type="time" value={orderForm.scheduledTime || ''} onChange={e => setOrderForm({...orderForm, scheduledTime: e.target.value})} />
                     <Input label="Пробіг" value={orderForm.mileage} onChange={e => setOrderForm({...orderForm, mileage: e.target.value})} />
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                     <TextArea label="Скарги" value={orderForm.complaints} onChange={e => setOrderForm({...orderForm, complaints: e.target.value})} />
                     <TextArea label="Діагностика" value={orderForm.diagnosis} onChange={e => setOrderForm({...orderForm, diagnosis: e.target.value})} />
                  </div>
               </Card>

               <Card className="p-6">
                  <div className="flex justify-between mb-4"><h3 className="font-bold flex gap-2"><Wrench className={theme.icon}/> Роботи</h3><Button onClick={() => updateArr('services', 'add')} variant="secondary" className="text-xs"><Plus size={14}/> Додати</Button></div>
                  <div className="space-y-2">
                     {orderForm.services.map((s, idx) => (
                        <div key={s.id} className="flex flex-wrap md:flex-nowrap gap-2 items-start p-2 border rounded bg-slate-50">
                           <div className="flex-grow min-w-[200px]"><Autocomplete placeholder="Назва роботи..." items={servicesCatalog} value={s.name} onChange={v => updateArr('services', 'update', {id:s.id, field:'name', value:v})} onSelect={i => {updateArr('services', 'update', {id:s.id, field:'name', value:i.name}); updateArr('services', 'update', {id:s.id, field:'price', value:i.price});}} /></div>
                           <div className="w-40">
                              <select className="w-full px-2 py-2 border rounded text-sm bg-white" value={s.mechanicId} onChange={e => updateArr('services', 'update', {id:s.id, field:'mechanicId', value:e.target.value})}>
                                 <option value="">-- Механік --</option>
                                 {mechanics.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                              </select>
                           </div>
                           <div className="w-24"><Input placeholder="Ціна" value={s.price} onChange={e => updateArr('services', 'update', {id:s.id, field:'price', value:e.target.value})} /></div>
                           <button onClick={() => updateArr('services', 'remove', s.id)} className="p-2 text-slate-300 hover:text-red-500"><Trash2 size={16}/></button>
                        </div>
                     ))}
                  </div>
               </Card>

               <Card className="p-6">
                  <div className="flex justify-between mb-4"><h3 className="font-bold flex gap-2"><Package className={theme.icon}/> Запчастини</h3><Button onClick={() => updateArr('parts', 'add')} variant="secondary" className="text-xs"><Plus size={14}/> Додати</Button></div>
                  <div className="space-y-2">
                     {orderForm.parts.map((p, idx) => (
                        <div key={p.id} className="flex flex-wrap md:flex-nowrap gap-2 items-start p-2 border rounded bg-slate-50">
                           <div className="flex-grow min-w-[200px]"><Autocomplete placeholder="Деталь..." items={partsCatalog} value={p.name} onChange={v => updateArr('parts', 'update', {id:p.id, field:'name', value:v})} onSelect={i => {updateArr('parts', 'update', {id:p.id, field:'name', value:i.name}); updateArr('parts', 'update', {id:p.id, field:'price', value:i.price}); updateArr('parts', 'update', {id:p.id, field:'cost', value:i.cost});}} /></div>
                           {isDirector && <div className="w-24"><Input placeholder="Закуп" className="bg-yellow-50 border-yellow-200" value={p.cost} onChange={e => updateArr('parts', 'update', {id:p.id, field:'cost', value:e.target.value})} title="Собівартість" /></div>}
                           <div className="w-16"><Input placeholder="Кіл" className="text-center" value={p.qty} onChange={e => updateArr('parts', 'update', {id:p.id, field:'qty', value:e.target.value})} /></div>
                           <div className="w-24"><Input placeholder="Продаж" value={p.price} onChange={e => updateArr('parts', 'update', {id:p.id, field:'price', value:e.target.value})} /></div>
                           <button onClick={() => updateArr('parts', 'remove', p.id)} className="p-2 text-slate-300 hover:text-red-500"><Trash2 size={16}/></button>
                        </div>
                     ))}
                  </div>
               </Card>

               <div className={`sticky bottom-4 ${theme.bg} text-white p-6 rounded-lg shadow-xl flex justify-between items-center z-40`}>
                  <div><div className="text-xs opacity-70">РАЗОМ</div><div className="text-3xl font-bold">{calculateTotals(orderForm.services, orderForm.parts).grandTotal} ₴</div></div>
                  <div className="flex gap-4">
                     <Button variant="secondary" onClick={() => { resetWizard(); setActiveTab('journal'); }}>Скасувати</Button>
                     <Button variant="success" className="px-8 py-3" onClick={handleSaveOrder}>Зберегти</Button>
                  </div>
               </div>
            </div>
         )}
       </div>
     );
};

const SettingsView = ({ appSettings, setAppSettings, db, appId, theme }) => (
    <div className="max-w-4xl mx-auto space-y-6">
      <h2 className="text-2xl font-bold flex items-center gap-2"><Settings className={theme.icon}/> Налаштування</h2>
      <Card className="p-6">
        <h3 className="font-bold text-lg mb-4 text-slate-700 border-b pb-2">Реквізити компанії</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <Input label="Назва СТО" value={appSettings.stoName} onChange={e => setAppSettings({...appSettings, stoName: e.target.value})} />
          <Input label="ФОП" value={appSettings.fopName} onChange={e => setAppSettings({...appSettings, fopName: e.target.value})} />
          <Input label="Адреса" value={appSettings.address} onChange={e => setAppSettings({...appSettings, address: e.target.value})} className="md:col-span-2" />
          <Input label="Телефон" value={appSettings.phone} onChange={e => setAppSettings({...appSettings, phone: e.target.value})} />
          <Input label="IBAN" value={appSettings.iban} onChange={e => setAppSettings({...appSettings, iban: e.target.value})} />
          <Input label="Директор" value={appSettings.directorName} onChange={e => setAppSettings({...appSettings, directorName: e.target.value})} />
          <Input label="Майстер" value={appSettings.masterName} onChange={e => setAppSettings({...appSettings, masterName: e.target.value})} />
          <Input label="Лого URL" value={appSettings.logoUrl} onChange={e => setAppSettings({...appSettings, logoUrl: e.target.value})} className="md:col-span-2"/>
        </div>
      </Card>
      <div className="flex justify-end"><Button onClick={() => setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'system_config', 'main'), appSettings)} theme={appSettings.theme} className="px-8 py-3 text-lg"><Save size={20}/> Зберегти</Button></div>
    </div>
);

const InvoiceView = ({ currentOrder, setActiveTab, setCurrentOrder, setIsEditingOrder, setWizardStep, setSelectedClient, setSelectedCar, setOrderForm, appSettings, theme, db, appId }) => {
   if (!currentOrder) return null;

   const handleToggleStatus = async () => {
       const newStatus = currentOrder.status === 'done' ? 'in_progress' : 'done';
       await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', `orders_${appSettings.shopId}`, currentOrder.id), { 
           status: newStatus,
           updatedAt: serverTimestamp() 
       });
       setCurrentOrder({...currentOrder, status: newStatus, updatedAt: new Date()});
   };

   return (
     <div className="min-h-screen bg-slate-100">
        <style>{`
          @media print {
            body * { visibility: hidden !important; height: 0 !important; overflow: hidden !important; padding: 0 !important; margin: 0 !important; }
            #printable-area, #printable-area * { visibility: visible !important; height: auto !important; }
            #printable-area { position: absolute !important; left: 0 !important; top: 0 !important; width: 100% !important; margin: 0 !important; padding: 20px !important; background: white !important; z-index: 9999 !important; }
            @page { size: auto; margin: 5mm; }
          }
        `}</style>
        <div className="print:hidden bg-slate-800 text-white p-4 sticky top-0 z-50 flex justify-between items-center shadow-lg">
          <div className="flex items-center gap-4"><button onClick={() => { setActiveTab('journal'); setCurrentOrder(null); }} className="p-2 hover:bg-slate-700 rounded-full"><ArrowLeft/></button><span className="font-bold text-lg">Замовлення {currentOrder.orderNumber}</span></div>
          <div className="flex gap-2 items-center">
              <Button onClick={handleToggleStatus} className={currentOrder.status === 'done' ? 'bg-green-600 hover:bg-green-700' : 'bg-blue-500 hover:bg-blue-600'}>
                  {currentOrder.status === 'done' ? <><CheckCircle size={16}/> Виконано</> : <><Clock size={16}/> В роботі</>}
              </Button>
              <Button variant="secondary" onClick={() => { setIsEditingOrder(true); setWizardStep(3); setSelectedClient({ id: currentOrder.clientId, name: currentOrder.clientName, phone: currentOrder.clientPhone, address: currentOrder.clientAddress }); setSelectedCar({ id: currentOrder.carId, model: currentOrder.carModel, plate: currentOrder.carPlate, vin: currentOrder.vin }); setOrderForm({ ...currentOrder }); setActiveTab('create_order'); }}><Edit size={16}/> Ред.</Button>
              <Button onClick={() => setTimeout(() => window.print(), 300)} theme={appSettings.theme}><Printer size={16}/> Друк</Button>
          </div>
        </div>
        <div id="printable-area" className="bg-white max-w-[210mm] mx-auto my-8 p-12 shadow-xl print:shadow-none print:m-0 print:w-full">
           <div className="flex justify-between items-start border-b-2 border-slate-800 pb-6 mb-8">
              <div className="flex gap-4">{appSettings.logoUrl && <img src={appSettings.logoUrl} className="h-16 w-auto object-contain" alt="Logo" onError={(e) => e.target.style.display = 'none'} />}<div><h1 className="text-2xl font-bold uppercase text-slate-900">{appSettings.stoName}</h1><p className="font-bold text-slate-600">{appSettings.fopName}</p><p className="text-sm text-slate-500 mt-1 max-w-[250px]">{appSettings.address}</p><p className="text-sm text-slate-500">{appSettings.phone}</p>{appSettings.iban && <p className="text-sm text-slate-500 font-mono mt-1">IBAN: {appSettings.iban}</p>}</div></div>
              <div className="text-right"><h2 className="text-3xl font-bold text-slate-800 uppercase">Рахунок</h2><p className="text-lg font-mono text-slate-600 mt-2">№ {currentOrder.orderNumber}</p><p className="text-slate-500">від {currentOrder.createdAt?.toLocaleDateString('uk-UA')}</p></div>
           </div>
           <div className="flex gap-8 mb-8"><div className="flex-1 border rounded p-4 bg-slate-50 print:bg-white print:border-slate-300"><h3 className="font-bold text-xs uppercase text-slate-400 mb-2">Замовник</h3><div className="text-lg font-bold text-slate-800">{currentOrder.clientName}</div><div className="text-slate-600">{currentOrder.clientPhone}</div></div><div className="flex-1 border rounded p-4 bg-slate-50 print:bg-white print:border-slate-300"><h3 className="font-bold text-xs uppercase text-slate-400 mb-2">Авто</h3><div className="text-lg font-bold text-slate-800">{currentOrder.carModel}</div><span className="font-mono bg-white border px-1 rounded uppercase text-sm">{currentOrder.carPlate}</span></div></div>
           <div className="mb-8"><h3 className="font-bold text-slate-800 mb-2 uppercase text-sm border-b border-slate-800 pb-1">Роботи</h3><table className="w-full text-sm"><thead><tr className="text-slate-500 text-left"><th className="py-2">Найменування</th><th className="py-2 text-right">Сума</th></tr></thead><tbody className="divide-y">{currentOrder.services.map((s, i) => (<tr key={i}><td className="py-2">{s.name}</td><td className="py-2 text-right">{s.price} ₴</td></tr>))}</tbody></table><div className="text-right font-bold mt-2">Разом роботи: {currentOrder.servicesTotal} ₴</div></div>
           <div className="mb-8"><h3 className="font-bold text-slate-800 mb-2 uppercase text-sm border-b border-slate-800 pb-1">Запчастини</h3><table className="w-full text-sm"><thead><tr className="text-slate-500 text-left"><th className="py-2">Найменування</th><th className="py-2 text-center">Кіл.</th><th className="py-2 text-right">Ціна</th><th className="py-2 text-right">Сума</th></tr></thead><tbody className="divide-y">{currentOrder.parts.map((p, i) => (<tr key={i}><td className="py-2">{p.name}</td><td className="py-2 text-center">{p.qty}</td><td className="py-2 text-right">{p.price}</td><td className="py-2 text-right">{(p.qty*p.price).toFixed(2)} ₴</td></tr>))}</tbody></table><div className="text-right font-bold mt-2">Разом запчастини: {currentOrder.partsTotal} ₴</div></div>
           <div className="flex justify-end mb-12"><div className="bg-slate-800 text-white p-4 rounded-lg min-w-[250px] print:bg-white print:text-black print:border-2 print:border-black"><div className="flex justify-between items-center text-lg font-bold"><span>ВСЬОГО:</span><span>{currentOrder.grandTotal} ₴</span></div></div></div>
        </div>
     </div>
   );
};

// --- ЕКРАН ВХОДУ ---
const LoginScreen = ({ onLogin, loading, error, isSystemReady }) => {
  const [creds, setCreds] = useState({ username: '', password: '' });
  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8 shadow-xl">
        <div className="flex flex-col items-center mb-8">
          <div className="bg-slate-800 p-4 rounded-2xl mb-4 shadow-lg"><Wrench className="w-10 h-10 text-white" /></div>
          <h1 className="text-3xl font-bold text-slate-800">STO Enterprise</h1>
          <p className="text-slate-500 mt-2">Professional Edition</p>
          {!isSystemReady && <p className="text-xs text-orange-500 mt-2 animate-pulse">Завантаження...</p>}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); onLogin(creds); }} className="space-y-6">
          <Input label="Логін" value={creds.username} onChange={e => setCreds({...creds, username: e.target.value})} autoFocus />
          <Input label="Пароль" type="password" value={creds.password} onChange={e => setCreds({...creds, password: e.target.value})} />
          {error && <div className="p-3 bg-red-50 text-red-600 text-sm rounded border border-red-200 text-center">{error}</div>}
          <button type="submit" disabled={loading || !isSystemReady} className="w-full bg-slate-800 text-white py-3 rounded-lg font-bold hover:bg-slate-700 transition-colors shadow-lg disabled:opacity-50">
            {loading ? 'Вхід...' : 'Увійти'}
          </button>
        </form>
      </Card>
    </div>
  );
};

// --- ГОЛОВНА КОМПОНЕНТА (APP) ---
export default function App() {
  const [authUser, setAuthUser] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [appSettings, setAppSettings] = useState(INITIAL_SETTINGS);
  const [activeTab, setActiveTab] = useState('search'); 
  const [loginError, setLoginError] = useState('');
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [isSystemReady, setIsSystemReady] = useState(false);

  // Data Collections
  const [orders, setOrders] = useState([]);
  const [clients, setClients] = useState([]);
  const [cars, setCars] = useState([]);
  const [mechanics, setMechanics] = useState([]);
  const [servicesCatalog, setServicesCatalog] = useState([]);
  const [partsCatalog, setPartsCatalog] = useState([]);
  const [usersList, setUsersList] = useState([]);

  // UI State
  const [currentOrder, setCurrentOrder] = useState(null);
  const [isEditingOrder, setIsEditingOrder] = useState(false);
  const [searchTerm, setSearchTerm] = useState(''); 
  
  // Wizard State
  const [wizardStep, setWizardStep] = useState(1);
  const [selectedClient, setSelectedClient] = useState(null);
  const [selectedCar, setSelectedCar] = useState(null);
  const [orderForm, setOrderForm] = useState({ 
    mileage: '', fuelLevel: '', complaints: '', diagnosis: '', 
    services: [], parts: [], status: 'in_progress', scheduledDate: '' 
  });
  
  // New Entity Forms
  const [newClientForm, setNewClientForm] = useState({ name: '', phone: '', address: '' });
  const [newCarForm, setNewCarForm] = useState({ model: '', plate: '', vin: '' });
  const [newMechanicForm, setNewMechanicForm] = useState({ name: '', commission: 40, phone: '' });
  const [newUserForm, setNewUserForm] = useState({ username: '', password: '', role: 'user', name: '' });
  const [showModal, setShowModal] = useState(null);

  const theme = THEMES[appSettings.theme] || THEMES.blue;
  const isDirector = currentUser?.role === 'director' || currentUser?.role === 'superuser';
  const isSuperUser = currentUser?.role === 'superuser';

  // --- INIT ---
  useEffect(() => {
    const init = async () => {
      try {
        await signInAnonymously(auth);
      } catch (e) { console.error(e); }
    };
    init();
    onAuthStateChanged(auth, (u) => setAuthUser(u));
  }, []);

  // --- SEEDING ---
  useEffect(() => {
    if (!authUser) return;
    const seed = async () => {
      try {
         const snap = await getDocs(query(collection(db, 'artifacts', appId, 'public', 'data', 'system_users')));
         if (snap.empty) {
            const batch = writeBatch(db);
            batch.set(doc(db, 'artifacts', appId, 'public', 'data', 'system_config', 'main'), INITIAL_SETTINGS);
            [{ username: 'nikita', password: '22021992', role: 'superuser', name: 'Нікіта' }, { username: 'vadim', password: '0420', role: 'director', name: 'Вадим' }, { username: '1', password: '1', role: 'user', name: 'Майстер' }]
             .forEach(u => batch.set(doc(collection(db, 'artifacts', appId, 'public', 'data', 'system_users')), { ...u, createdAt: serverTimestamp() }));
            await batch.commit();
            setAppSettings(INITIAL_SETTINGS);
         } else {
            const sSnap = await getDocs(query(collection(db, 'artifacts', appId, 'public', 'data', 'system_config')));
            if (!sSnap.empty) setAppSettings(sSnap.docs[0].data());
         }
         setIsSystemReady(true);
      } catch(e) { console.error(e); setIsSystemReady(true); }
    };
    seed();
  }, [authUser]);

  // --- FETCH DATA ---
  useEffect(() => {
    if (!authUser || !currentUser || !appSettings.shopId) return;
    const sid = appSettings.shopId;
    const q = (c) => query(collection(db, 'artifacts', appId, 'public', 'data', c));
    
    const unsubs = [
      onSnapshot(query(collection(db, 'artifacts', appId, 'public', 'data', `orders_${sid}`), orderBy('createdAt', 'desc')), s => setOrders(s.docs.map(d => ({id:d.id, ...d.data(), createdAt: d.data().createdAt?.toDate()})))),
      onSnapshot(q(`clients_${sid}`), s => setClients(s.docs.map(d => ({id:d.id, ...d.data()})))),
      onSnapshot(q(`cars_${sid}`), s => setCars(s.docs.map(d => ({id:d.id, ...d.data()})))),
      onSnapshot(q(`mechanics_${sid}`), s => setMechanics(s.docs.map(d => ({id:d.id, ...d.data()})))),
      onSnapshot(q(`services_${sid}`), s => setServicesCatalog(s.docs.map(d => ({id:d.id, ...d.data()})))),
      onSnapshot(q(`parts_${sid}`), s => setPartsCatalog(s.docs.map(d => ({id:d.id, ...d.data()})))),
      onSnapshot(q('system_users'), s => setUsersList(s.docs.map(d => ({id:d.id, ...d.data()}))))
    ];
    return () => unsubs.forEach(u => u());
  }, [authUser, currentUser, appSettings.shopId]);

  // --- ACTIONS ---
  const handleLogin = async (creds) => {
    setIsAuthLoading(true); setLoginError('');
    try {
      const snap = await getDocs(query(collection(db, 'artifacts', appId, 'public', 'data', 'system_users'), where('username', '==', creds.username)));
      if (snap.empty) throw new Error('Користувача не знайдено');
      const user = snap.docs.find(d => d.data().password === creds.password);
      if (!user) throw new Error('Невірний пароль');
      
      setCurrentUser({ id: user.id, ...user.data() });
      const sSnap = await getDocs(query(collection(db, 'artifacts', appId, 'public', 'data', 'system_config')));
      if(!sSnap.empty) setAppSettings(sSnap.docs[0].data());
    } catch (e) { setLoginError(e.message); }
    setIsAuthLoading(false);
  };

  const handleSaveOrder = async () => {
    if (!selectedClient || !selectedCar) return;
    const totals = calculateTotals(orderForm.services, orderForm.parts);
    const data = {
      clientId: selectedClient.id, carId: selectedCar.id,
      clientName: selectedClient.name, clientPhone: selectedClient.phone, clientAddress: selectedClient.address,
      carModel: selectedCar.model, carPlate: selectedCar.plate, vin: selectedCar.vin,
      ...orderForm, ...totals, updatedAt: serverTimestamp()
    };
    const col = `orders_${appSettings.shopId}`;
    if (isEditingOrder && currentOrder) {
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', col, currentOrder.id), data);
      setCurrentOrder({ ...currentOrder, ...data });
      setActiveTab('details');
    } else {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', col), { ...data, createdAt: serverTimestamp(), orderNumber: `ORD-${Date.now().toString().slice(-6)}` });
      setActiveTab('journal');
    }
    resetWizard();
  };

  const handleQuickCreate = (client, car) => {
    resetWizard();
    setSelectedClient(client);
    setSelectedCar(car);
    setWizardStep(3); 
    setActiveTab('create_order');
  };

  const resetWizard = () => {
    setOrderForm({ mileage: '', fuelLevel: '', complaints: '', diagnosis: '', services: [], parts: [], status: 'in_progress', scheduledDate: '' });
    setSelectedClient(null); setSelectedCar(null); setIsEditingOrder(false); setWizardStep(1); setShowModal(null);
  };

  const calculateTotals = (s, p) => {
    const sT = s.reduce((a,i) => a + (Number(i.price)||0), 0);
    const pT = p.reduce((a,i) => a + ((Number(i.price)||0)*(Number(i.qty)||1)), 0);
    const pCost = p.reduce((a,i) => a + ((Number(i.cost)||0)*(Number(i.qty)||1)), 0);
    const sCost = s.reduce((a,i) => {
       const mech = mechanics.find(m => m.id === i.mechanicId);
       const comm = mech ? (Number(mech.commission)||0) : 0;
       return a + ((Number(i.price)||0) * (comm/100));
    }, 0);
    return { servicesTotal: sT, partsTotal: pT, grandTotal: sT + pT, partsCost: pCost, laborCost: sCost };
  };

  // --- RENDER ---
  if (!currentUser) return <LoginScreen onLogin={handleLogin} loading={isAuthLoading} error={loginError} isSystemReady={isSystemReady} />;
  if (activeTab === 'details') return <InvoiceView currentOrder={currentOrder} setActiveTab={setActiveTab} setCurrentOrder={setCurrentOrder} setIsEditingOrder={setIsEditingOrder} setWizardStep={setWizardStep} setSelectedClient={setSelectedClient} setSelectedCar={setSelectedCar} setOrderForm={setOrderForm} appSettings={appSettings} theme={theme} db={db} appId={appId} />;

  return (
    <div className={`min-h-screen bg-slate-50 font-sans text-slate-900`}>
       <nav className={`${theme.bg} text-white shadow-lg sticky top-0 z-40 print:hidden transition-colors duration-300`}>
         <div className="max-w-7xl mx-auto px-4 h-16 flex justify-between items-center">
            <div className="flex items-center gap-3"><div className="bg-white/20 p-2 rounded"><Wrench className="w-5 h-5 text-white"/></div><div><div className="font-bold leading-none">{appSettings.stoName}</div><div className="text-[10px] opacity-70 uppercase tracking-widest">{currentUser.role}</div></div></div>
            <div className="flex bg-black/20 rounded p-1 gap-1 overflow-x-auto">
               {[
                 {id:'search', label:'Пошук', icon:SearchIcon, role:'all'},
                 {id:'dashboard', label:'Аналітика', icon:BarChart2, role:'director'},
                 {id:'journal', label:'Журнал', icon:FileText, role:'all'},
                 {id:'calendar', label:'Календар', icon:CalendarIcon, role:'all'},
                 {id:'warehouse', label:'Склад', icon:Package, role:'all'},
                 {id:'mechanics', label:'Персонал', icon:UserCheck, role:'director'},
                 {id:'users', label:'Співробітники', icon:Users, role:'director'},
                 {id:'settings', label:'Налаштування', icon:Settings, role:'superuser'}
               ].map(tab => {
                  if(tab.role !== 'all' && !isDirector && tab.role !== 'superuser') return null;
                  if(tab.role === 'superuser' && currentUser.role !== 'superuser') return null;
                  if(tab.id === 'users' && !isDirector) return null;
                  if(tab.id === 'mechanics' && !isDirector) return null;
                  if(tab.id === 'dashboard' && !isDirector) return null;

                  return (
                    <button key={tab.id} onClick={() => {setActiveTab(tab.id); resetWizard();}} className={`flex items-center gap-2 px-3 py-1.5 rounded text-sm transition-colors ${activeTab === tab.id ? 'bg-white text-slate-900 shadow' : 'text-white/70 hover:text-white'}`}>
                      <tab.icon size={16}/><span className="hidden lg:inline">{tab.label}</span>
                    </button>
                  )
               })}
            </div>
            <Button variant="ghost" onClick={() => setCurrentUser(null)} className="text-white/70 hover:text-white hover:bg-white/10"><LogOut size={18}/></Button>
         </div>
       </nav>

       <main className="flex-grow container mx-auto px-4 py-6 max-w-7xl print:hidden">
          {activeTab === 'search' && <SearchView clients={clients} cars={cars} setSelectedClient={setSelectedClient} setActiveTab={setActiveTab} setWizardStep={setWizardStep} setShowModal={setShowModal} handleQuickCreate={handleQuickCreate} setSearchTerm={setSearchTerm} resetWizard={resetWizard} />}
          {activeTab === 'dashboard' && <DashboardView orders={orders} theme={theme} />}
          {activeTab === 'calendar' && <CalendarView orders={orders} setIsEditingOrder={setIsEditingOrder} setCurrentOrder={setCurrentOrder} setSelectedClient={setSelectedClient} setSelectedCar={setSelectedCar} setOrderForm={setOrderForm} setWizardStep={setWizardStep} setActiveTab={setActiveTab} theme={theme} />}
          {activeTab === 'journal' && (
             <div className="space-y-6">
                <div className="flex justify-between items-center"><h2 className="text-2xl font-bold">Журнал замовлень</h2><Button onClick={() => {resetWizard(); setActiveTab('create_order');}} theme={appSettings.theme}><Plus size={18}/> Нове замовлення</Button></div>
                <Card className="p-4">
                   <div className="relative mb-4"><Search className="absolute left-3 top-2.5 text-slate-400 w-5 h-5"/><input className="w-full pl-10 pr-4 py-2 border rounded focus:ring-2 focus:ring-slate-300 outline-none" placeholder="Пошук..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} /></div>
                   <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="text-slate-500 border-b"><tr><th className="p-3">№</th><th className="p-3">Авто</th><th className="p-3">Клієнт</th><th className="p-3">Статус</th><th className="p-3 text-right">Сума</th><th className="p-3"></th></tr></thead><tbody className="divide-y">{orders.filter(o => !searchTerm || JSON.stringify(o).toLowerCase().includes(searchTerm.toLowerCase())).map(o => (<tr key={o.id} className="hover:bg-slate-50 cursor-pointer group" onClick={() => { setCurrentOrder(o); setActiveTab('details'); }}><td className="p-3 font-medium">{o.orderNumber}<div className="text-xs text-slate-400">{o.createdAt?.toLocaleDateString()}</div></td><td className="p-3"><div className="font-bold">{o.carModel}</div><div className="text-xs uppercase bg-slate-100 inline px-1 rounded">{o.carPlate}</div></td><td className="p-3">{o.clientName}</td><td className="p-3"><span className={`px-2 py-0.5 rounded text-xs font-bold ${o.status==='done'?'bg-green-100 text-green-700':'bg-blue-100 text-blue-700'}`}>{o.status==='done'?'ГОТОВ':'В РОБОТІ'}</span></td><td className="p-3 text-right font-bold">{o.grandTotal} ₴</td><td className="p-3 text-right text-slate-400"><ChevronRight size={16}/></td></tr>))}</tbody></table></div>
                </Card>
             </div>
          )}
          {activeTab === 'mechanics' && <MechanicsView orders={orders} mechanics={mechanics} appSettings={appSettings} db={db} appId={appId} showModal={showModal} setShowModal={setShowModal} theme={theme} />}
          {activeTab === 'users' && <UsersView usersList={usersList} isSuperUser={isSuperUser} db={db} appId={appId} setShowModal={setShowModal} showModal={showModal} />}
          {activeTab === 'warehouse' && <WarehouseView servicesCatalog={servicesCatalog} partsCatalog={partsCatalog} db={db} appId={appId} appSettings={appSettings} theme={theme} />}
          {activeTab === 'clients' && (
             <div className="space-y-6">
                <div className="flex justify-between items-center"><h2 className="text-2xl font-bold">Клієнти</h2><Button onClick={() => {resetWizard(); setActiveTab('create_order'); setShowModal('client');}} theme={appSettings.theme}><Plus size={18}/> Додати</Button></div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">{clients.map(c => (<Card key={c.id} className="p-4 hover:shadow-md transition-shadow"><div className="font-bold text-lg">{c.name}</div><div className="text-sm text-slate-500 mb-2 flex flex-col gap-1"><span className="flex gap-2"><Phone size={14}/> {c.phone}</span></div><Button variant="secondary" className="w-full mt-2 text-xs justify-center" onClick={() => { setSelectedClient(c); setActiveTab('create_order'); setWizardStep(2); setShowModal('car'); }}><Plus size={14}/> Авто</Button></Card>))}</div>
             </div>
          )}
          {activeTab === 'settings' && <SettingsView appSettings={appSettings} setAppSettings={setAppSettings} db={db} appId={appId} theme={theme} />}
          {activeTab === 'create_order' && <WizardView wizardStep={wizardStep} setWizardStep={setWizardStep} clients={clients} searchTerm={searchTerm} setSearchTerm={setSearchTerm} theme={theme} setSelectedClient={setSelectedClient} setShowModal={setShowModal} showModal={showModal} newClientForm={newClientForm} setNewClientForm={setNewClientForm} db={db} appId={appId} appSettings={appSettings} cars={cars} selectedClient={selectedClient} newCarForm={newCarForm} setNewCarForm={setNewCarForm} setSelectedCar={setSelectedCar} selectedCar={selectedCar} orderForm={orderForm} setOrderForm={setOrderForm} servicesCatalog={servicesCatalog} mechanics={mechanics} partsCatalog={partsCatalog} isDirector={isDirector} calculateTotals={calculateTotals} resetWizard={resetWizard} setActiveTab={setActiveTab} handleSaveOrder={handleSaveOrder} isEditingOrder={isEditingOrder} />}
       </main>
    </div>
  );
}