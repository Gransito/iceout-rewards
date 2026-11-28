import React, { useEffect, useMemo, useState } from 'react';
import iceoutLogo from './assets/iceout_logo_mejorado.png';
import { QRCodeCanvas } from 'qrcode.react';
import {
  Activity, ArrowDownToLine, ArrowLeft, ArrowUpRight, BadgeCheck, ChevronRight,
  CircleHelp, ClipboardList, Gift, LogOut, Plus, QrCode, Search, ShieldCheck,
  Stamp, Users, Wallet, X, Minus, RefreshCw
} from 'lucide-react';
import personajeNegro from './assets/iceout_personaje_negro_mejorado.png';
import personajeVerde from './assets/iceout_personaje_verde_mejorado.png';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000';
const money = (n) => new Intl.NumberFormat('es-CO').format(n);

async function request(path, { token, ...options } = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    }
  });
  const data = response.status === 204 ? null : await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.detail || 'No fue posible completar la solicitud.');
  return data;
}

function Brand() {
  return (
    <div className="brand">
      <img
        src={iceoutLogo}
        alt="Logo ICE OUT"
        style={{
          width: '48px',
          height: '48px',
          objectFit: 'contain',
          borderRadius: '8px'
        }}
      />
      <div>
        <b>ICEOUT</b>
        <span>REWARDS</span>
      </div>
    </div>
  );
}

function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError('');
    try {
      const result = await request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
      onLogin(result.access_token);
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  return <main className="login-shell">
    <section className="login-card">
      <Brand />
      <div className="eyebrow">CENTRO DE CONTROL</div>
      <h1>Bienvenido de nuevo.</h1>
      <p className="muted">Ingresa para administrar la fidelización de ICEOUT.</p>
      <form onSubmit={submit} className="form-stack">
        <label>Correo electrónico<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="nombre@iceout.com" /></label>
        <label>Contraseña<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Tu contraseña" /></label>
        {error && <div className="error">{error}</div>}
        <button className="primary full" disabled={busy}>{busy ? 'Ingresando…' : 'Ingresar al panel'} <ArrowUpRight size={17}/></button>
      </form>
      <div className="login-foot"><ShieldCheck size={15}/> Acceso privado para personal autorizado</div>
    </section>
    <div className="login-art"><div className="art-glow"/><div className="art-copy"><span>LOYALTY, REDEFINED.</span><h2>Cada visita<br/>cuenta.</h2><p>Una experiencia ICEOUT en cada sello.</p></div><div className="art-number">IO — 001</div></div>
  </main>;
}

function Register() {
  const [form, setForm] = useState({ full_name: '', phone: '', email: '' });
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const update = e => setForm({ ...form, [e.target.name]: e.target.value });
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError('');
    try { await request('/public/register', { method: 'POST', body: JSON.stringify(form) }); setDone(true); }
    catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  return <main className="register-shell">
    <div className="register-top"><Brand/><span className="live-dot">PROGRAMA DE FIDELIZACIÓN</span></div>
    <section className="register-card">
      <div className="register-symbol"><Stamp size={27}/></div>
      {done ? <>
        <div className="success-icon"><BadgeCheck size={34}/></div>
        <div className="eyebrow">REGISTRO COMPLETADO</div>
        <h1>Ya eres parte<br/>de ICEOUT.</h1>
        <p className="muted">Tu tarjeta fue creada. Acércate a nuestro equipo para registrar tus compras y empezar a acumular sellos.</p>
        <div className="mini-card"><div className="mini-card-head"><Brand/><span>MEMBERSHIP</span></div><div className="mini-stamps">{Array.from({length:8},(_,i)=><span key={i}><Stamp size={16}/></span>)}</div><small>0 DE 8 SELLOS · TU PRÓXIMA RECOMPENSA</small></div>
        <p className="fine">La incorporación a Apple Wallet y Google Wallet estará disponible cuando activemos las conexiones oficiales.</p>
      </> : <>
        <div className="eyebrow">TU EXPERIENCIA ICEOUT</div>
        <h1>Únete al<br/><em>club.</em></h1>
        <p className="muted">Regístrate y comienza a acumular sellos con tus compras.</p>
        <form onSubmit={submit} className="form-stack">
          <label>Nombre completo<input name="full_name" value={form.full_name} onChange={update} required minLength="2" maxLength="160" placeholder="¿Cómo te llamas?" /></label>
          <label>Celular<input name="phone" value={form.phone} onChange={update} required minLength="7" maxLength="40" inputMode="tel" placeholder="Tu número de contacto" /></label>
          <label>Correo electrónico <span className="optional">OPCIONAL</span><input name="email" type="email" value={form.email} onChange={update} placeholder="nombre@correo.com" /></label>
          <label className="consent"><input type="checkbox" required/><span>Acepto el tratamiento de mis datos personales conforme a la política de privacidad de ICEOUT.</span></label>
          {error && <div className="error">{error}</div>}
          <button className="primary full" disabled={busy}>{busy ? 'Creando tu tarjeta…' : 'Crear mi tarjeta'} <ArrowUpRight size={17}/></button>
        </form>
        <p className="fine">8 sellos = 1 recompensa. Aplican términos y condiciones.</p>
      </>}
    </section>
    <footer>ICEOUT REWARDS · HECHO PARA DISFRUTAR</footer>
  </main>;
}

function Dashboard({ token, onLogout }) {
  const [me, setMe] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [history, setHistory] = useState([]);
  const [rewardHistory, setRewardHistory] = useState([]);
  const [staff, setStaff] = useState([]);
  const [staffForm, setStaffForm] = useState({ email: '', password: '' });
  const [staffBusy, setStaffBusy] = useState(false);
  const [staffLoading, setStaffLoading] = useState(false);
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modal, setModal] = useState('');
  const [newCustomer, setNewCustomer] = useState({ full_name:'', phone:'', email:'' });
  const [change, setChange] = useState({ operation:'add', quantity:1, note:'' });
  const [busy, setBusy] = useState(false);
  const registrationUrl = `${window.location.origin}/register`;

  async function load() {
    setLoading(true); setError('');
    try {
      const [profile, list] = await Promise.all([
        request('/auth/me', { token }),
        request('/customers', { token })
      ]);
      setMe(profile); setCustomers(list);
      if (profile.role === 'admin') {
        const staffRows = await request('/admin/staff', { token });
        setStaff(staffRows);
      } else {
        setStaff([]);
      }
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  async function loadStaff() {
    if (me?.role !== 'admin') return;
    setStaffLoading(true);
    try {
      const rows = await request('/admin/staff', { token });
      setStaff(rows);
    } catch (e) {
      setError(e.message);
    } finally {
      setStaffLoading(false);
    }
  }

  async function createStaff(e) {
    e.preventDefault();
    setStaffBusy(true);
    setError('');
    try {
      await request('/admin/staff', {
        token,
        method: 'POST',
        body: JSON.stringify({
          email: staffForm.email.trim().toLowerCase(),
          password: staffForm.password
        })
      });
      setStaffForm({ email: '', password: '' });
      await loadStaff();
      window.alert('Empleado creado correctamente.');
    } catch (e) {
      setError(e.message);
    } finally {
      setStaffBusy(false);
    }
  }

  async function toggleStaffStatus(user) {
    const nextActive = !user.active;
    const action = nextActive ? 'activar' : 'desactivar';
    if (!window.confirm(`¿Confirmas ${action} el acceso de ${user.email}?`)) return;
    setStaffBusy(true);
    setError('');
    try {
      await request(`/admin/staff/${user.id}/status`, {
        token,
        method: 'PATCH',
        body: JSON.stringify({ active: nextActive })
      });
      await loadStaff();
    } catch (e) {
      setError(e.message);
    } finally {
      setStaffBusy(false);
    }
  }

  const filtered = useMemo(() => customers.filter(c => `${c.full_name} ${c.phone}`.toLowerCase().includes(search.toLowerCase())), [customers, search]);
  const totalStamps = customers.reduce((n,c)=>n+c.stamps,0);
  const rewards = customers.filter(c=>c.reward_available).length;


async function openCustomer(c) {
  setSelected(c);
  setTab('customer');
  setError('');
  setHistory([]);
  setRewardHistory([]);

  try {
    const [stampRows, rewardRows] = await Promise.all([
      request(`/customers/${c.id}/stamps/history`, { token }),
      request(`/customers/${c.id}/rewards/history`, { token })
    ]);

    setHistory(stampRows);
    setRewardHistory(rewardRows);
  } catch (e) {
    setError(e.message);
  }
}

  async function addCustomer(e) {
    e.preventDefault(); setBusy(true);
    try {
      await request('/customers', { token, method:'POST', body:JSON.stringify(newCustomer) });
      setModal(''); setNewCustomer({full_name:'',phone:'',email:''}); await load();
    } catch(e) { setError(e.message); } finally { setBusy(false); }
  }
  async function changeStamps(e) {
    e.preventDefault(); setBusy(true);
    try {
      const updated = await request(`/customers/${selected.id}/stamps`, { token, method:'POST', body:JSON.stringify(change) });
      setSelected(updated); setModal(''); await load();
      const h = await request(`/customers/${selected.id}/stamps/history`, { token }); setHistory(h);
    } catch(e) { setError(e.message); } finally { setBusy(false); }
  }

async function redeemReward() {
  if (!selected?.reward_available || busy) return;

  const confirmed = window.confirm(
    `¿Confirmas la entrega de un granizado gratis de 9 oz a ${selected.full_name}?`
  );

  if (!confirmed) return;

  setBusy(true);
  setError('');

  try {
    await request(
      `/customers/${selected.id}/rewards/redeem`,
      {
        token,
        method: 'POST'
      }
    );

    const updated = await request(
      `/customers/${selected.id}`,
      { token }
    );

    setSelected(updated);

    const rewardRows = await request(
      `/customers/${selected.id}/rewards/history`,
      { token }
    );

    setRewardHistory(rewardRows);
    await load();

    window.alert('¡Recompensa redimida correctamente!');
  } catch (e) {
    setError(e.message);
  } finally {
    setBusy(false);
  }
}


  return <div className="app-shell">
    <aside className="sidebar">
      <Brand/>
      <div className="side-label">MENÚ PRINCIPAL</div>
      <button className={`nav-item ${tab==='overview'?'active':''}`} onClick={()=>setTab('overview')}><Activity size={18}/> Resumen</button>
      <button className={`nav-item ${tab==='customers'?'active':''}`} onClick={()=>setTab('customers')}><Users size={18}/> Clientes</button>
      <button className={`nav-item ${tab==='qr'?'active':''}`} onClick={()=>setTab('qr')}><QrCode size={18}/> Registro QR</button>
      {me?.role === 'admin' && <button className={`nav-item ${tab==='staff'?'active':''}`} onClick={()=>setTab('staff')}><Users size={18}/> Personal</button>}
      <div className="sidebar-bottom"><div className="staff-box"><div className="avatar">{me?.email?.[0]?.toUpperCase() || 'I'}</div><div><b>{me?.role === 'admin' ? 'Administrador' : 'Staff ICEOUT'}</b><span>{me?.email}</span></div></div><button className="logout" onClick={onLogout}><LogOut size={17}/> Cerrar sesión</button></div>
    </aside>
    <main className="main-content">
      <header className="topbar"><div><span className="breadcrumb">ICEOUT / </span><b>{tab==='overview'?'Resumen':tab==='customers'?'Clientes':tab==='qr'?'Registro QR':tab==='staff'?'Personal':'Detalle del cliente'}</b></div><div className="top-actions"><span className="status-pill"><i/> SISTEMA ACTIVO</span><button className="icon-btn" onClick={load} title="Actualizar"><RefreshCw size={17}/></button></div></header>
      <div className="page">
        {error && <div className="error-banner">{error}<button onClick={()=>setError('')}><X size={15}/></button></div>}
        {tab==='overview' && <>
          <div className="page-heading">
  <div>
    <div className="eyebrow">PANEL DE CONTROL</div>
    <h1>Hola, ICEOUT.</h1>
    <p className="muted">
      Aquí tienes el estado de tu programa de fidelización.
    </p>
  </div>

  <div className="heading-actions">
    <img
      src={personajeNegro}
      alt="Personaje ICEOUT"
      style={{
        width: '105px',
        height: '105px',
        objectFit: 'contain'
      }}
    />
    <button className="primary" onClick={()=>setModal('customer')}>
      <Plus size={17}/> Nuevo cliente
    </button>
  </div>
</div>
          <div className="stat-grid">
            <Stat icon={<Users/>} label="Clientes registrados" value={customers.length} note="Base de clientes ICEOUT"/>
            <Stat icon={<Stamp/>} label="Sellos activos" value={totalStamps} note="En todas las tarjetas"/>
            <Stat icon={<Gift/>} label="Recompensas disponibles" value={rewards} note="Pendientes de redimir"/>
          </div>
          <div className="content-grid">
            <section className="panel"><div className="panel-head"><div><h2>Clientes recientes</h2><p>Últimos registros de tu comunidad</p></div><button className="text-btn" onClick={()=>setTab('customers')}>Ver todos <ChevronRight size={15}/></button></div><CustomerTable rows={customers.slice(0,5)} onSelect={openCustomer}/></section>
            <section className="panel qr-panel"><div className="panel-head"><div><h2>Invita a tus clientes</h2><p>Escanea para unirse a ICEOUT</p></div><QrCode size={20}/></div><div className="qr-white"><QRCodeCanvas value={registrationUrl} size={154} level="H"/></div><span className="qr-caption">ESCANEA · REGÍSTRATE · DISFRUTA</span><button className="secondary full" onClick={()=>setTab('qr')}>Administrar código QR <ArrowUpRight size={16}/></button></section>
          </div>
        </>}
        {tab==='customers' && <><div className="page-heading"><div><div className="eyebrow">COMUNIDAD ICEOUT</div><h1>Clientes</h1><p className="muted">Consulta tarjetas y administra sellos.</p></div><button className="primary" onClick={()=>setModal('customer')}><Plus size={17}/> Nuevo cliente</button></div><section className="panel"><div className="toolbar"><div className="searchbox"><Search size={17}/><input placeholder="Buscar por nombre o celular…" value={search} onChange={e=>setSearch(e.target.value)}/></div><span className="muted small">{filtered.length} clientes</span></div><CustomerTable rows={filtered} onSelect={openCustomer}/></section></>}
        {tab==='qr' && <><div className="page-heading"><div><div className="eyebrow">CAPTACIÓN DE CLIENTES</div><h1>Tu QR de registro.</h1><p className="muted">Ubícalo en el mostrador para que tus clientes se unan al programa.</p></div></div><section className="qr-management panel"><div className="qr-white large"><QRCodeCanvas value={registrationUrl} size={240} level="H"/></div><div className="qr-info"><div className="eyebrow">ICEOUT REWARDS · REGISTRO</div><h2>Un escaneo<br/>los acerca al club.</h2><p className="muted">El código dirige al formulario público de registro. Cada cliente obtiene una tarjeta única en el sistema.</p><div className="url-box">{registrationUrl}</div><button className="secondary" onClick={()=>navigator.clipboard?.writeText(registrationUrl)}>Copiar enlace <ArrowUpRight size={16}/></button><p className="fine">Para uso en el establecimiento, publica este QR únicamente después de desplegar la web con HTTPS y dominio definitivo.</p></div></section></>}

        {tab==='staff' && me?.role === 'admin' && <>
          <div className="page-heading">
            <div>
              <div className="eyebrow">CONTROL DE ACCESO</div>
              <h1>Personal ICEOUT</h1>
              <p className="muted">Crea cuentas y administra quién puede ingresar al sistema.</p>
            </div>
            <button className="secondary" onClick={loadStaff} disabled={staffLoading || staffBusy}>
              <RefreshCw size={16}/> {staffLoading ? 'Actualizando…' : 'Actualizar lista'}
            </button>
          </div>

          <section className="panel">
            <div className="panel-head">
              <div><h2>Registrar empleado</h2><p>La cuenta tendrá permisos de personal, no de administrador.</p></div>
              <Plus size={20}/>
            </div>
            <form className="form-stack" onSubmit={createStaff}>
              <label>Correo electrónico
                <input type="email" required maxLength={255} autoComplete="off" placeholder="empleado@correo.com" value={staffForm.email} onChange={e=>setStaffForm({...staffForm,email:e.target.value})}/>
              </label>
              <label>Contraseña inicial
                <input type="password" required minLength={12} maxLength={128} autoComplete="new-password" placeholder="Mínimo 12 caracteres" value={staffForm.password} onChange={e=>setStaffForm({...staffForm,password:e.target.value})}/>
              </label>
              <p className="fine">Comparte la contraseña inicial de forma privada y solicita al empleado cambiarla por una propia.</p>
              <button className="primary" type="submit" disabled={staffBusy}>{staffBusy ? 'Creando…' : 'Crear empleado'} <Plus size={16}/></button>
            </form>
          </section>

          <section className="panel" style={{marginTop: '20px'}}>
            <div className="panel-head">
              <div><h2>Empleados registrados</h2><p>{staff.length} cuentas de personal</p></div>
              <Users size={20}/>
            </div>
            {staffLoading ? <div className="loading-line">Cargando empleados…</div> : staff.length === 0 ? (
              <div className="empty"><Users size={24}/><b>Aún no hay empleados</b><span>Cuando crees una cuenta, aparecerá aquí.</span></div>
            ) : <div className="table-wrap"><table>
              <thead><tr><th>CORREO</th><th>ESTADO</th><th>FECHA DE CREACIÓN</th><th>ACCESO</th></tr></thead>
              <tbody>{staff.map(user=><tr key={user.id}>
                <td><div className="person"><div className="avatar">{user.email?.[0]?.toUpperCase() || 'S'}</div><b>{user.email}</b></div></td>
                <td><span className={`tag ${user.active ? 'reward' : ''}`}>{user.active ? 'Activo' : 'Inactivo'}</span></td>
                <td>{user.created_at ? new Date(user.created_at).toLocaleDateString('es-CO') : '—'}</td>
                <td><button className={user.active ? 'text-btn' : 'secondary'} disabled={staffBusy} onClick={()=>toggleStaffStatus(user)}>{user.active ? 'Desactivar' : 'Activar'}</button></td>
              </tr>)}</tbody>
            </table></div>}
          </section>
        </>}
        {tab==='customer' && selected && <><button className="back-btn" onClick={()=>setTab('customers')}><ArrowLeft size={16}/> Volver a clientes</button><div className="page-heading"><div><div className="eyebrow">TARJETA DE FIDELIZACIÓN</div><h1>{selected.full_name}</h1><p className="muted">{selected.phone} · {selected.email || 'Sin correo registrado'}</p></div><div className="row-actions">
  <button className="primary" onClick={()=>setModal('stamps')}>
    <Stamp size={17}/> Gestionar sellos
  </button>

  {selected.reward_available ? (
    <button
      className="primary"
      onClick={redeemReward}
      disabled={busy}
    >
      <Gift size={17}/>
      {busy ? 'Procesando…' : 'Canjear granizado gratis'}
    </button>
  ) : rewardHistory.length > 0 ? (
  <span className="tag">Recompensa entregada</span>
) : (
  <span className="tag">Sin recompensas pendientes</span>
)}
</div></div>
<div className="detail-grid">
  <section className="loyalty-preview">
    <div className="loyalty-top"><Brand/><span>MEMBER CARD</span></div>
    <h2>ICEOUT<br/><em>REWARDS.</em></h2>
    <div className="stamp-grid">
      {Array.from({length:8},(_,i)=>(
        <div className={i<selected.stamps?'earned':''} key={i}>
          <Stamp size={20}/>
        </div>
      ))}
    </div>
    <div className="loyalty-bottom">
      <span>{selected.stamps}/8 SELLOS</span>
      <span>IO · {selected.id.slice(0,6).toUpperCase()}</span>
    </div>
  </section>
<section className="panel">
  <div className="panel-head">
    <div>
      <h2>Historial de movimientos</h2>
      <p>Actividad registrada por el equipo</p>
    </div>
    <ClipboardList size={20}/>
  </div>

  {history.length === 0 ? (
    <div className="empty">Aún no hay movimientos.</div>
  ) : history.map(h => (
    <div className="history-row" key={h.id}>
      <div className={`history-icon ${h.operation}`}>
        {h.operation === 'add' ? <Plus size={16}/> : <Minus size={16}/>}
      </div>
      <div>
        <b>{h.operation === 'add' ? 'Sellos agregados' : 'Sellos retirados'}</b>
        <span>{h.note || 'Movimiento de tarjeta'}</span>
      </div>
      <strong>{h.operation === 'add' ? '+' : '−'}{h.quantity}</strong>
    </div>
  ))}
</section>

  <section className="panel">
    <div className="panel-head">
      <div>
        <h2>Historial de recompensas</h2>
        <p>Granizados gratis entregados</p>
      </div>
      <Gift size={20}/>
    </div>

    {rewardHistory.length === 0 ? (
      <div className="empty">Aún no hay recompensas entregadas.</div>
    ) : rewardHistory.map(r=>(
      <div className="history-row" key={r.id}>
        <div className="history-icon add">
          <Gift size={16}/>
        </div>
        <div>
          <b>{r.reward_name}</b>
          <span>{new Date(r.redeemed_at).toLocaleString('es-CO')}</span>
        </div>
        <strong>Entregado</strong>
      </div>
    ))}
  </section>
</div></>}


        {loading && <div className="loading-line">Cargando información…</div>}
      </div>
    </main>
    {modal && <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&setModal('')}><section className="modal"><div className="modal-head"><div><div className="eyebrow">{modal==='customer'?'NUEVO REGISTRO':'GESTIÓN DE TARJETA'}</div><h2>{modal==='customer'?'Agregar cliente':'Modificar sellos'}</h2></div><button className="icon-btn" onClick={()=>setModal('')}><X/></button></div>
      {modal==='customer' ? <form className="form-stack" onSubmit={addCustomer}><label>Nombre completo<input required minLength="2" value={newCustomer.full_name} onChange={e=>setNewCustomer({...newCustomer,full_name:e.target.value})}/></label><label>Celular<input required value={newCustomer.phone} onChange={e=>setNewCustomer({...newCustomer,phone:e.target.value})}/></label><label>Correo electrónico<input type="email" value={newCustomer.email} onChange={e=>setNewCustomer({...newCustomer,email:e.target.value})}/></label><button className="primary full" disabled={busy}>{busy?'Guardando…':'Crear cliente'}</button></form>
      : <form className="form-stack" onSubmit={changeStamps}><div className="balance-box"><b>{selected?.stamps ?? 0} / 8</b><span>Sellos actuales</span></div><label>Operación<select value={change.operation} onChange={e=>setChange({...change,operation:e.target.value})}><option value="add">Agregar sellos</option><option value="remove">Quitar sellos</option></select></label><label>Cantidad<input type="number" min="1" max="8" required value={change.quantity} onChange={e=>setChange({...change,quantity:Number(e.target.value)})}/></label><label>Motivo / referencia<input value={change.note} onChange={e=>setChange({...change,note:e.target.value})} placeholder="Ej. Compra en establecimiento"/></label><p className="fine">
  Al completar 8 sellos, se habilita un granizado gratis de 9 oz.
  Puedes registrar su entrega desde la ficha del cliente.
</p><button className="primary full" disabled={busy}>{busy?'Procesando…':'Confirmar movimiento'}</button></form>}
    </section></div>}
  </div>;
}

function Stat({icon,label,value,note}) {
  return <section className="stat-card"><div className="stat-icon">{icon}</div><span>{label}</span><strong>{money(value)}</strong><small>{note}</small></section>;
}
function CustomerTable({rows,onSelect}) {
  if (!rows.length) return <div className="empty"><Users size={24}/><b>Aún no hay clientes</b><span>Cuando se registren, aparecerán aquí.</span></div>;
  return <div className="table-wrap"><table><thead><tr><th>CLIENTE</th><th>CELULAR</th><th>PROGRESO</th><th>ESTADO</th><th></th></tr></thead><tbody>{rows.map(c=><tr key={c.id} onClick={()=>onSelect(c)}><td><div className="person"><div className="avatar">{c.full_name[0]?.toUpperCase()}</div><b>{c.full_name}</b></div></td><td>{c.phone}</td><td><div className="progress-cell"><div className="progress"><i style={{width:`${c.stamps/8*100}%`}}/></div><small>{c.stamps}/8</small></div></td><td><span className={`tag ${c.reward_available?'reward':''}`}>{c.reward_available?'Recompensa':'En progreso'}</span></td><td><ChevronRight size={17}/></td></tr>)}</tbody></table></div>;
}

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('iceout_token'));
  const isRegister = window.location.pathname === '/register';
  function login(value) { localStorage.setItem('iceout_token', value); setToken(value); }
  function logout() { localStorage.removeItem('iceout_token'); setToken(null); }
  if (isRegister) return <Register/>;
  return token ? <Dashboard token={token} onLogout={logout}/> : <Login onLogin={login}/>;
}
