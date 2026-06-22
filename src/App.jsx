import { useState, useEffect, createContext, useContext, useCallback } from 'react';
import { api, setToken, getToken } from './services/api';
import { connect, disconnect, on, off, sendMsg } from './services/socket';

const AuthCtx = createContext(null);
const useAuth = () => useContext(AuthCtx);

export default function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState('login');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (getToken()) {
      api.getProfile().then(u => { setUser(u); connect(); setPage('chats'); }).catch(() => setToken(null)).finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (account, password) => {
    const r = await api.login(account, password);
    setToken(r.token); setUser(r.user); connect(); setPage('chats');
  }, []);
  const register = useCallback(async (data) => {
    const r = await api.register(data);
    setToken(r.token); setUser(r.user); connect(); setPage('chats');
  }, []);
  const logout = useCallback(() => { disconnect(); setToken(null); setUser(null); setPage('login'); }, []);
  const updateProfile = useCallback(async (data) => { const u = await api.updateProfile(data); setUser(u); }, []);
  const nav = useCallback((p) => setPage(p), []);

  if (loading) return <C><S /></C>;

  return (
    <AuthCtx.Provider value={{ user, login, register, logout, updateProfile, nav }}>
      <div style={{ maxWidth: 500, margin: '0 auto', height: '100dvh', display: 'flex', flexDirection: 'column', background: '#fff', fontFamily: '-apple-system, system-ui, sans-serif', color: '#1a1a2e' }}>
        {page === 'login' && <LoginPage />}
        {page === 'register' && <RegisterPage />}
        {page === 'chats' && <ChatsPage />}
        {page === 'chat' && <ChatRoom />}
        {page === 'newchat' && <NewChat />}
        {page === 'newgroup' && <NewGroup />}
        {page === 'profile' && <Profile />}
      </div>
    </AuthCtx.Provider>
  );
}

const C = ({ children }) => <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100dvh' }}>{children}</div>;
const S = () => <div style={{ width: 40, height: 40, border: '4px solid #e0e0e0', borderTop: '4px solid #1a73e8', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />;
const IS = { width: '100%', padding: 14, fontSize: 16, borderRadius: 12, border: '1px solid #e0e0e0', background: '#f5f5f5', marginBottom: 12, boxSizing: 'border-box', outline: 'none' };
const BS = { width: '100%', padding: 14, fontSize: 16, fontWeight: 600, borderRadius: 12, border: 'none', background: '#1a73e8', color: '#fff', cursor: 'pointer', marginTop: 8 };
const LS = { color: '#1a73e8', textAlign: 'center', marginTop: 16, cursor: 'pointer', fontSize: 14 };

function LoginPage() {
  const { login, nav } = useAuth();
  const [a, setA] = useState(''); const [p, setP] = useState(''); const [b, setB] = useState(false); const [e, setE] = useState('');
  const submit = async (ev) => {
    ev.preventDefault();
    if (!a || !p) return setE('请填写账号和密码');
    setB(true); setE('');
    try { await login(a, p); } catch (err) { setE(err.message); }
    finally { setB(false); }
  };
  return (
    <form onSubmit={submit} style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 24 }}>
      <h1 style={{ textAlign: 'center', fontSize: 32, fontWeight: 700, marginBottom: 8 }}>LawLink</h1>
      <p style={{ textAlign: 'center', color: '#666', marginBottom: 24 }}>全球律师交流平台</p>
      <input style={IS} placeholder="手机号 / 邮箱" value={a} onChange={e => setA(e.target.value)} autoCapitalize="off" />
      <input style={IS} type="password" placeholder="密码" value={p} onChange={e => setP(e.target.value)} />
      {e && <p style={{ color: '#ff4444', fontSize: 14, margin: '4px 0' }}>{e}</p>}
      <button style={BS} type="submit" disabled={b}>{b ? '登录中...' : '登录'}</button>
      <p style={LS} onClick={() => nav('register')}>没有账号？立即注册</p>
    </form>
  );
}

function RegisterPage() {
  const { register, nav } = useAuth();
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '', firm: '', practice_area: '' });
  const [b, setB] = useState(false); const [e, setE] = useState('');
  const up = (k, v) => setF(s => ({ ...s, [k]: v }));
  const submit = async (ev) => {
    ev.preventDefault();
    if (!f.name) return setE('请输入姓名');
    if (!f.password || f.password.length < 6) return setE('密码至少6位');
    setB(true); setE('');
    try { await register(f); } catch (err) { setE(err.message); }
    finally { setB(false); }
  };
  return (
    <form onSubmit={submit} style={{ flex: 1, overflow: 'auto', padding: 24, paddingTop: 60 }}>
      <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 24 }}>创建账号</h2>
      <input style={IS} placeholder="姓名 *" value={f.name} onChange={e => up('name', e.target.value)} />
      <input style={IS} placeholder="邮箱" value={f.email} onChange={e => up('email', e.target.value)} autoCapitalize="off" />
      <input style={IS} placeholder="手机号" value={f.phone} onChange={e => up('phone', e.target.value)} />
      <input style={IS} type="password" placeholder="密码 * (至少6位)" value={f.password} onChange={e => up('password', e.target.value)} />
      <input style={IS} placeholder="律所" value={f.firm} onChange={e => up('firm', e.target.value)} />
      <input style={IS} placeholder="执业领域" value={f.practice_area} onChange={e => up('practice_area', e.target.value)} />
      {e && <p style={{ color: '#ff4444', fontSize: 14, margin: '4px 0' }}>{e}</p>}
      <button style={BS} type="submit" disabled={b}>{b ? '注册中...' : '注册'}</button>
      <p style={LS} onClick={() => nav('login')}>已有账号？立即登录</p>
    </form>
  );
}

function ChatsPage() {
  const { user, nav } = useAuth();
  const [chats, setChats] = useState([]);
  const load = async () => { try { setChats(await api.getChats()); } catch {} };
  useEffect(() => { load(); }, []);
  useEffect(() => {
    const h = (m) => { setChats(p => p.map(c => c.id === m.chat_id ? { ...c, lastMessage: m } : c)); load(); };
    on('message:receive', h); return () => off('message:receive', h);
  }, []);
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', borderBottom: '1px solid #eee' }}>
        <h2 style={{ margin: 0, fontSize: 24, fontWeight: 700 }}>消息</h2>
        <button onClick={() => nav('profile')} style={{ background: 'none', border: 'none', color: '#1a73e8', fontSize: 15, cursor: 'pointer' }}>个人资料</button>
      </div>
      <div style={{ flex: 1, overflow: 'auto' }}>
        {chats.length === 0 && <p style={{ textAlign: 'center', color: '#999', marginTop: 80 }}>暂无消息，点右下角开始聊天</p>}
        {chats.map(c => {
          const name = c.type === 'group' ? c.name : c.members?.find(m => m.id !== user?.id)?.name || '聊天';
          return (
            <div key={c.id} onClick={() => { sessionStorage.setItem('chat', JSON.stringify(c)); nav('chat'); }}
              style={{ display: 'flex', padding: 16, alignItems: 'center', borderBottom: '1px solid #f0f0f0', cursor: 'pointer' }}>
              <div style={{ width: 48, height: 48, borderRadius: 24, background: '#e8f0fe', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: 12, fontWeight: 600, color: '#1a73e8', fontSize: 20 }}>
                {c.type === 'group' ? 'G' : 'U'}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 16 }}>{name}</div>
                <div style={{ color: '#666', fontSize: 14, marginTop: 2 }}>
                  {c.lastMessage?.type === 'text' ? c.lastMessage.content : c.lastMessage ? '[附件]' : ''}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ position: 'fixed', bottom: 24, right: 24 }}>
        <button onClick={() => nav('newchat')} style={{ width: 56, height: 56, borderRadius: 28, background: '#1a73e8', color: '#fff', fontSize: 28, border: 'none', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.2)' }}>+</button>
      </div>
    </div>
  );
}

function ChatRoom() {
  const { user, nav } = useAuth();
  const [chat, setChat] = useState(() => { try { return JSON.parse(sessionStorage.getItem('chat')); } catch { return null; } });
  const [msgs, setMsgs] = useState([]);
  const [t, setT] = useState('');
  const bottomRef = useCallback(el => el?.scrollIntoView(), []);

  useEffect(() => {
    if (!chat) { nav('chats'); return; }
    api.getMessages(chat.id).then(setMsgs);
    const h = (m) => { if (m.chat_id === chat.id) setMsgs(p => [...p, m]); };
    on('message:receive', h);
    return () => off('message:receive', h);
  }, []);

  const send = () => {
    if (!t.trim()) return;
    sendMsg({ chatId: chat.id, type: 'text', content: t.trim() });
    setT('');
  };

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', padding: '12px 16px', borderBottom: '1px solid #eee' }}>
        <button onClick={() => nav('chats')} style={{ background: 'none', border: 'none', color: '#1a73e8', fontSize: 15, cursor: 'pointer' }}>返回</button>
        <h3 style={{ flex: 1, textAlign: 'center', margin: 0, fontSize: 17 }}>{chat?.name || '聊天'}</h3>
        <div style={{ width: 50 }} />
      </div>
      <div style={{ flex: 1, overflow: 'auto', padding: 12, background: '#f0f2f5' }}>
        {msgs.map(m => {
          const mine = m.sender_id === user?.id;
          return (
            <div key={m.id} style={{ display: 'flex', justifyContent: mine ? 'flex-end' : 'flex-start', marginBottom: 8 }}>
              <div style={{ maxWidth: '70%', padding: '10px 14px', borderRadius: 16, background: mine ? '#1a73e8' : '#fff', color: mine ? '#fff' : '#1a1a2e', borderBottomRightRadius: mine ? 4 : 16, borderBottomLeftRadius: mine ? 16 : 4, boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                {!mine && <div style={{ fontSize: 12, fontWeight: 600, color: '#1a73e8', marginBottom: 2 }}>{m.sender?.name}</div>}
                <div style={{ fontSize: 15, lineHeight: 1.5, wordBreak: 'break-word' }}>{m.content}</div>
                <div style={{ fontSize: 11, opacity: 0.5, textAlign: 'right', marginTop: 4 }}>
                  {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>
      <div style={{ display: 'flex', padding: 8, background: '#fff', borderTop: '1px solid #eee', gap: 8 }}>
        <input style={{ flex: 1, padding: '10px 16px', borderRadius: 20, border: 'none', background: '#f5f5f5', fontSize: 15, outline: 'none' }}
          placeholder="输入消息..." value={t} onChange={e => setT(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} />
        <button onClick={send} style={{ padding: '10px 20px', borderRadius: 20, background: '#1a73e8', color: '#fff', border: 'none', fontSize: 15, fontWeight: 600, cursor: 'pointer' }}>发送</button>
      </div>
    </div>
  );
}

function NewChat() {
  const { nav } = useAuth();
  const [q, setQ] = useState(''); const [r, setR] = useState([]);
  const search = async () => { if (q.trim()) try { setR(await api.searchUsers(q.trim())); } catch {} };
  const start = async (uid) => {
    try { const c = await api.createPrivateChat(uid); sessionStorage.setItem('chat', JSON.stringify(c)); nav('chat'); } catch (e) { alert(e.message); }
  };
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', padding: '12px 16px', borderBottom: '1px solid #eee' }}>
        <button onClick={() => nav('chats')} style={{ background: 'none', border: 'none', color: '#1a73e8', fontSize: 15, cursor: 'pointer' }}>返回</button>
        <h3 style={{ flex: 1, textAlign: 'center', margin: 0 }}>新建聊天</h3>
        <button onClick={() => nav('newgroup')} style={{ background: 'none', border: 'none', color: '#1a73e8', fontSize: 15, cursor: 'pointer' }}>+ 群组</button>
      </div>
      <div style={{ padding: 12, display: 'flex', gap: 8 }}>
        <input style={{ ...IS, flex: 1, marginBottom: 0 }} placeholder="搜索律师..." value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === 'Enter' && search()} />
        <button onClick={search} style={{ padding: '10px 16px', borderRadius: 12, background: '#1a73e8', color: '#fff', border: 'none', cursor: 'pointer' }}>搜索</button>
      </div>
      <div style={{ flex: 1, overflow: 'auto' }}>
        {r.map(u => (
          <div key={u.id} onClick={() => start(u.id)} style={{ display: 'flex', padding: 16, alignItems: 'center', borderBottom: '1px solid #f0f0f0', cursor: 'pointer' }}>
            <div style={{ width: 44, height: 44, borderRadius: 22, background: '#e8f0fe', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: 12, color: '#1a73e8', fontWeight: 600 }}>U</div>
            <div><div style={{ fontWeight: 600 }}>{u.name}</div>{u.firm && <div style={{ color: '#666', fontSize: 13 }}>{u.firm}</div>}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function NewGroup() {
  const { nav } = useAuth();
  const [name, setName] = useState(''); const [q, setQ] = useState(''); const [r, setR] = useState([]); const [sel, setSel] = useState([]);
  const search = async () => { if (q.trim()) try { setR(await api.searchUsers(q.trim())); } catch {} };
  const toggle = (u) => setSel(p => p.find(s => s.id === u.id) ? p.filter(s => s.id !== u.id) : [...p, u]);
  const create = async () => {
    if (!name.trim() || sel.length === 0) return alert('请填写群名称并选择成员');
    try { const c = await api.createGroup(name.trim(), sel.map(s => s.id)); sessionStorage.setItem('chat', JSON.stringify(c)); nav('chat'); } catch (e) { alert(e.message); }
  };
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', padding: '12px 16px', borderBottom: '1px solid #eee' }}>
        <button onClick={() => nav('newchat')} style={{ background: 'none', border: 'none', color: '#1a73e8', fontSize: 15, cursor: 'pointer' }}>返回</button>
        <h3 style={{ flex: 1, textAlign: 'center', margin: 0 }}>新建群组</h3>
        <div style={{ width: 50 }} />
      </div>
      <div style={{ padding: 12 }}>
        <input style={IS} placeholder="群组名称" value={name} onChange={e => setName(e.target.value)} />
        <div style={{ display: 'flex', gap: 8 }}><input style={{ ...IS, flex: 1 }} placeholder="搜索成员..." value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === 'Enter' && search()} /></div>
        {sel.length > 0 && <div style={{ color: '#1a73e8', fontSize: 14 }}>已选 {sel.length} 人</div>}
      </div>
      <div style={{ flex: 1, overflow: 'auto' }}>
        {r.map(u => {
          const is = !!sel.find(s => s.id === u.id);
          return (
            <div key={u.id} onClick={() => toggle(u)} style={{ display: 'flex', padding: 16, alignItems: 'center', borderBottom: '1px solid #f0f0f0', cursor: 'pointer', background: is ? '#e8f0fe' : '#fff' }}>
              <div style={{ width: 44, height: 44, borderRadius: 22, background: '#e8f0fe', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: 12, color: '#1a73e8', fontWeight: 600 }}>U</div>
              <div style={{ flex: 1 }}><div style={{ fontWeight: 600 }}>{u.name}</div></div>
              {is && <span style={{ color: '#1a73e8', fontWeight: 700 }}>OK</span>}
            </div>
          );
        })}
      </div>
      <button onClick={create} style={{ ...BS, margin: 16, width: 'auto' }}>创建群组</button>
    </div>
  );
}

function Profile() {
  const { user, updateProfile, logout, nav } = useAuth();
  const [f, setF] = useState({ name: user?.name || '', firm: user?.firm || '', practice_area: user?.practice_area || '' });
  const [b, setB] = useState(false);
  const save = async () => { setB(true); try { await updateProfile(f); alert('已保存'); } catch (e) { alert(e.message); } finally { setB(false); } };
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', padding: '12px 16px', borderBottom: '1px solid #eee' }}>
        <button onClick={() => nav('chats')} style={{ background: 'none', border: 'none', color: '#1a73e8', fontSize: 15, cursor: 'pointer' }}>返回</button>
        <h3 style={{ flex: 1, textAlign: 'center', margin: 0 }}>个人资料</h3>
        <div style={{ width: 50 }} />
      </div>
      <div style={{ padding: 24, overflow: 'auto' }}>
        <div style={{ fontSize: 13, color: '#666', marginTop: 8 }}>邮箱</div>
        <div style={val}>{user?.email || '未设置'}</div>
        <div style={{ fontSize: 13, color: '#666', marginTop: 12 }}>手机</div>
        <div style={val}>{user?.phone || '未设置'}</div>
        <div style={{ fontSize: 13, color: '#666', marginTop: 12 }}>姓名</div>
        <input style={IS} value={f.name} onChange={e => setF(s => ({ ...s, name: e.target.value }))} />
        <div style={{ fontSize: 13, color: '#666', marginTop: 8 }}>律所</div>
        <input style={IS} value={f.firm} onChange={e => setF(s => ({ ...s, firm: e.target.value }))} />
        <div style={{ fontSize: 13, color: '#666', marginTop: 8 }}>执业领域</div>
        <input style={IS} value={f.practice_area} onChange={e => setF(s => ({ ...s, practice_area: e.target.value }))} />
        <button onClick={save} disabled={b} style={BS}>{b ? '保存中...' : '保存'}</button>
        <button onClick={logout} style={{ ...BS, background: '#fff', color: '#ff4444', border: '1px solid #ff4444', marginTop: 12 }}>退出登录</button>
      </div>
    </div>
  );
}

const val = { fontSize: 16, padding: 12, background: '#f5f5f5', borderRadius: 8, color: '#1a1a2e' };
