import React, { useState, useEffect, useCallback } from 'react'
import { teamAPI } from './api'
import { useToast } from './ToastContext'
import MemberCard from './MemberCard'
import AddMemberModal from './AddMemberModal'
import {
  Users, UserCheck, UserX, Plus, Search,
  RefreshCw, Building2, X, MessageSquare
} from 'lucide-react'

export default function App() {
  const toast = useToast()
  const [members, setMembers]       = useState([])
  const [stats, setStats]           = useState(null)
  const [loading, setLoading]       = useState(true)
  const [saving, setSaving]         = useState(false)
  const [showAdd, setShowAdd]       = useState(false)
  const [search, setSearch]         = useState('')
  const [filter, setFilter]         = useState('all')   // all | available | unavailable
  const [deptFilter, setDeptFilter] = useState('all')
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [statusModal, setStatusModal]     = useState(null) // { member, note }
  const [refreshing, setRefreshing]       = useState(false)

  const fetchAll = useCallback(async (silent = false) => {
    if (!silent) setLoading(true)
    else setRefreshing(true)
    try {
      const [mRes, sRes] = await Promise.all([teamAPI.getAll(), teamAPI.getStats()])
      setMembers(mRes.data)
      setStats(sRes.data)
    } catch { toast('Failed to load team data.', 'error') }
    finally { setLoading(false); setRefreshing(false) }
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll])

  // Auto-refresh every 30s (simulate real-time)
  useEffect(() => {
    const id = setInterval(() => fetchAll(true), 30000)
    return () => clearInterval(id)
  }, [fetchAll])

  const handleToggle = async (member) => {
    const newVal = !member.available
    // Optimistic update
    setMembers(prev => prev.map(m => m.id === member.id ? {...m, available: newVal, updated_at: new Date().toISOString()} : m))
    try {
      const res = await teamAPI.updateAvailability(member.id, { available: newVal })
      setMembers(prev => prev.map(m => m.id === member.id ? res.data : m))
      setStats(prev => prev ? {
        ...prev,
        available: newVal ? prev.available + 1 : prev.available - 1,
        unavailable: newVal ? prev.unavailable - 1 : prev.unavailable + 1,
      } : prev)
      toast(`${member.name} marked as ${newVal ? 'available' : 'unavailable'}.`, newVal ? 'success' : 'info')
    } catch {
      // Revert on failure
      setMembers(prev => prev.map(m => m.id === member.id ? member : m))
      toast('Failed to update availability.', 'error')
    }
  }

  const handleAddMember = async (data) => {
    setSaving(true)
    try {
      const res = await teamAPI.add(data)
      setMembers(prev => [...prev, res.data])
      setShowAdd(false)
      toast(`${res.data.name} added to the team!`, 'success')
      fetchAll(true)
    } catch (err) {
      toast(err.response?.data?.detail || 'Failed to add member.', 'error')
    } finally { setSaving(false) }
  }

  const handleDelete = async (member) => {
    try {
      await teamAPI.delete(member.id)
      setMembers(prev => prev.filter(m => m.id !== member.id))
      setDeleteConfirm(null)
      toast(`${member.name} removed from the team.`, 'success')
      fetchAll(true)
    } catch { toast('Failed to remove member.', 'error') }
  }

  const handleStatusNote = async () => {
    if (!statusModal) return
    try {
      const res = await teamAPI.updateAvailability(statusModal.member.id, {
        available: statusModal.member.available,
        status_note: statusModal.note
      })
      setMembers(prev => prev.map(m => m.id === statusModal.member.id ? res.data : m))
      setStatusModal(null)
      toast('Status note updated.', 'success')
    } catch { toast('Failed to update status.', 'error') }
  }

  // Departments list
  const departments = ['all', ...Array.from(new Set(members.map(m => m.department))).sort()]

  // Filter + search
  const filtered = members.filter(m => {
    const matchSearch = m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.role.toLowerCase().includes(search.toLowerCase()) ||
      m.email.toLowerCase().includes(search.toLowerCase())
    const matchAvail = filter === 'all' ? true : filter === 'available' ? m.available : !m.available
    const matchDept  = deptFilter === 'all' ? true : m.department === deptFilter
    return matchSearch && matchAvail && matchDept
  })

  // Group by department
  const grouped = filtered.reduce((acc, m) => {
    if (!acc[m.department]) acc[m.department] = []
    acc[m.department].push(m)
    return acc
  }, {})

  const availPct = stats ? Math.round((stats.available / stats.total) * 100) : 0

  return (
    <div style={{minHeight:'100vh',background:'var(--bg)'}}>

      {/* ── Navbar ── */}
      <nav style={{
        background:'rgba(255,255,255,0.82)',backdropFilter:'blur(20px)',
        borderBottom:'1px solid var(--border-light)',
        position:'sticky',top:0,zIndex:100,
        padding:'0 2rem',height:58,
        display:'flex',alignItems:'center',justifyContent:'space-between'
      }}>
        <div style={{display:'flex',alignItems:'center',gap:'0.6rem'}}>
          <div style={{width:30,height:30,background:'var(--accent)',borderRadius:8,display:'flex',alignItems:'center',justifyContent:'center'}}>
            <Users size={16} color="#fff"/>
          </div>
          <span style={{fontWeight:600,fontSize:'1rem',letterSpacing:'-0.02em'}}>Team Tracker</span>
          <span style={{fontSize:'0.75rem',color:'var(--text-tertiary)',marginLeft:2}}>by VirtualWorks Lab</span>
        </div>
        <div style={{display:'flex',gap:'0.5rem',alignItems:'center'}}>
          <button className="btn-icon" onClick={() => fetchAll(true)} title="Refresh" style={{color:'var(--text-secondary)'}}>
            <RefreshCw size={16} className={refreshing ? 'pulse' : ''} />
          </button>
          <button className="btn-primary" onClick={() => setShowAdd(true)} style={{padding:'0.45rem 1rem',fontSize:'0.875rem'}}>
            <Plus size={15}/> Add Member
          </button>
        </div>
      </nav>

      <div style={{maxWidth:1100,margin:'0 auto',padding:'2rem 1.5rem'}}>

        {/* ── Header ── */}
        <div style={{marginBottom:'2rem'}}>
          <h1 style={{marginBottom:4}}>Team Availability</h1>
          <p>Real-time availability tracker. Toggle to update status instantly.</p>
        </div>

        {/* ── Stats ── */}
        {stats && (
          <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'1rem',marginBottom:'2rem'}}>
            {[
              { label:'Total Members',   value:stats.total,       icon:<Users size={17} color="var(--accent)"/>,        bg:'var(--accent-light)' },
              { label:'Available Now',   value:stats.available,   icon:<UserCheck size={17} color="var(--success)"/>,   bg:'var(--success-light)' },
              { label:'Unavailable',     value:stats.unavailable, icon:<UserX size={17} color="var(--text-tertiary)"/>, bg:'var(--surface-secondary)' },
              { label:'Availability %',  value:`${availPct}%`,    icon:<Building2 size={17} color="var(--warning)"/>,   bg:'var(--warning-light)' },
            ].map(s => (
              <div key={s.label} style={{
                background:'var(--surface)',borderRadius:'var(--radius-md)',
                padding:'1rem 1.25rem',border:'1px solid var(--border-light)',
                boxShadow:'var(--shadow-sm)',display:'flex',alignItems:'center',gap:'0.75rem'
              }}>
                <div style={{padding:'0.5rem',background:s.bg,borderRadius:'var(--radius-sm)',flexShrink:0}}>{s.icon}</div>
                <div>
                  <div style={{fontSize:'1.5rem',fontWeight:800,letterSpacing:'-0.04em'}}>{s.value}</div>
                  <div style={{fontSize:'0.8125rem',color:'var(--text-tertiary)'}}>{s.label}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── Availability bar ── */}
        {stats && stats.total > 0 && (
          <div style={{background:'var(--surface)',borderRadius:'var(--radius-md)',padding:'1rem 1.25rem',border:'1px solid var(--border-light)',boxShadow:'var(--shadow-sm)',marginBottom:'2rem'}}>
            <div style={{display:'flex',justifyContent:'space-between',marginBottom:'0.5rem'}}>
              <span style={{fontSize:'0.8125rem',fontWeight:600,color:'var(--text-secondary)'}}>Team Availability</span>
              <span style={{fontSize:'0.8125rem',fontWeight:600,color:'var(--success)'}}>{stats.available} of {stats.total} available</span>
            </div>
            <div style={{height:8,background:'var(--surface-secondary)',borderRadius:99,overflow:'hidden',border:'1px solid var(--border-light)'}}>
              <div style={{height:'100%',width:`${availPct}%`,background:'var(--success)',borderRadius:99,transition:'width 0.5s ease'}} />
            </div>
          </div>
        )}

        {/* ── Filters ── */}
        <div style={{display:'flex',gap:'0.75rem',flexWrap:'wrap',marginBottom:'1.5rem',alignItems:'center'}}>
          {/* Search */}
          <div style={{position:'relative',flex:1,minWidth:220}}>
            <Search size={15} style={{position:'absolute',left:10,top:'50%',transform:'translateY(-50%)',color:'var(--text-tertiary)'}} />
            <input type="text" placeholder="Search by name, role, email…" value={search} onChange={e=>setSearch(e.target.value)}
              style={{paddingLeft:'2.2rem',background:'var(--surface)',border:'1px solid var(--border-light)'}} />
          </div>

          {/* Availability filter */}
          <div style={{display:'flex',gap:4}}>
            {[
              {key:'all',label:'All'},
              {key:'available',label:'Available'},
              {key:'unavailable',label:'Unavailable'},
            ].map(f => (
              <button key={f.key} className={`filter-pill ${filter===f.key?'active':'inactive'}`} onClick={()=>setFilter(f.key)}>
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Dept filter */}
        {departments.length > 2 && (
          <div style={{display:'flex',gap:4,flexWrap:'wrap',marginBottom:'1.5rem'}}>
            <span style={{fontSize:'0.8125rem',color:'var(--text-tertiary)',alignSelf:'center',marginRight:4}}>Dept:</span>
            {departments.map(d => (
              <button key={d} className={`filter-pill ${deptFilter===d?'active':'inactive'}`} onClick={()=>setDeptFilter(d)}
                style={{fontSize:'0.75rem',padding:'0.3rem 0.7rem'}}>
                {d === 'all' ? 'All Departments' : d}
              </button>
            ))}
          </div>
        )}

        {/* ── Members grid ── */}
        {loading ? (
          <div style={{textAlign:'center',padding:'4rem',color:'var(--text-tertiary)',fontSize:'0.9375rem'}}>Loading team…</div>
        ) : filtered.length === 0 ? (
          <div style={{textAlign:'center',padding:'4rem 2rem',background:'var(--surface)',borderRadius:'var(--radius-lg)',border:'1px dashed var(--border)'}}>
            <Users size={40} color="var(--text-tertiary)" style={{marginBottom:'1rem'}} />
            <h3 style={{color:'var(--text-secondary)',marginBottom:8}}>{search ? 'No members match your search.' : 'No members found.'}</h3>
            <p style={{fontSize:'0.875rem',marginBottom:'1.5rem'}}>{search ? 'Try a different keyword.' : 'Add your first team member.'}</p>
            {!search && <button className="btn-primary" onClick={()=>setShowAdd(true)}><Plus size={15}/> Add Member</button>}
          </div>
        ) : (
          deptFilter === 'all' ? (
            // Grouped by department
            Object.entries(grouped).sort().map(([dept, deptMembers]) => (
              <div key={dept} style={{marginBottom:'2rem'}}>
                <div style={{display:'flex',alignItems:'center',gap:'0.5rem',marginBottom:'0.875rem'}}>
                  <span style={{fontSize:'0.8125rem',fontWeight:700,color:'var(--text-secondary)',letterSpacing:'0.04em',textTransform:'uppercase'}}>{dept}</span>
                  <span style={{fontSize:'0.75rem',color:'var(--text-tertiary)',background:'var(--surface-secondary)',padding:'0.1rem 0.5rem',borderRadius:99,border:'1px solid var(--border-light)'}}>
                    {deptMembers.filter(m=>m.available).length}/{deptMembers.length} available
                  </span>
                </div>
                <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))',gap:'1rem'}}>
                  {deptMembers.map(m => (
                    <MemberCard key={m.id} member={m}
                      onToggle={handleToggle}
                      onDelete={setDeleteConfirm}
                      onStatusNote={m => setStatusModal({member:m, note:m.status_note||''})}
                    />
                  ))}
                </div>
              </div>
            ))
          ) : (
            // Flat grid for dept-filtered
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))',gap:'1rem'}}>
              {filtered.map(m => (
                <MemberCard key={m.id} member={m}
                  onToggle={handleToggle}
                  onDelete={setDeleteConfirm}
                  onStatusNote={m => setStatusModal({member:m, note:m.status_note||''})}
                />
              ))}
            </div>
          )
        )}

        {filtered.length > 0 && (
          <p style={{textAlign:'center',marginTop:'1.5rem',fontSize:'0.8125rem',color:'var(--text-tertiary)'}}>
            {filtered.length} of {members.length} member{members.length!==1?'s':''}
          </p>
        )}
      </div>

      {/* ── Add member modal ── */}
      {showAdd && <AddMemberModal onSave={handleAddMember} onClose={()=>setShowAdd(false)} loading={saving} />}

      {/* ── Status note modal ── */}
      {statusModal && (
        <div className="modal-overlay" onClick={e=>{if(e.target===e.currentTarget)setStatusModal(null)}}>
          <div className="modal" style={{maxWidth:420}}>
            <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'1.25rem'}}>
              <h2>Status Note</h2>
              <button className="btn-icon" onClick={()=>setStatusModal(null)}><X size={18}/></button>
            </div>
            <p style={{marginBottom:'1rem',fontSize:'0.875rem'}}>Set a status note for <strong style={{color:'var(--text-primary)'}}>{statusModal.member.name}</strong>.</p>
            <input
              placeholder="e.g. In a meeting, On leave today…"
              value={statusModal.note}
              onChange={e => setStatusModal(s=>({...s, note:e.target.value}))}
              onKeyDown={e => { if(e.key==='Enter') handleStatusNote() }}
              autoFocus
            />
            {statusModal.note && (
              <button style={{marginTop:'0.5rem',background:'none',color:'var(--danger)',fontSize:'0.8125rem',fontWeight:500,padding:'0.25rem 0'}}
                onClick={()=>setStatusModal(s=>({...s,note:''}))}>
                Clear note
              </button>
            )}
            <div style={{display:'flex',gap:'0.75rem',marginTop:'1.25rem'}}>
              <button className="btn-secondary" onClick={()=>setStatusModal(null)} style={{flex:1}}>Cancel</button>
              <button className="btn-primary" onClick={handleStatusNote} style={{flex:2}}>Save Note</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete confirm ── */}
      {deleteConfirm && (
        <div className="modal-overlay" onClick={e=>{if(e.target===e.currentTarget)setDeleteConfirm(null)}}>
          <div className="modal" style={{maxWidth:400}}>
            <h2 style={{marginBottom:8}}>Remove Member</h2>
            <p style={{marginBottom:'1.5rem'}}>
              Remove <strong style={{color:'var(--text-primary)'}}>{deleteConfirm.name}</strong> from the team tracker? This cannot be undone.
            </p>
            <div style={{display:'flex',gap:'0.75rem'}}>
              <button className="btn-secondary" onClick={()=>setDeleteConfirm(null)} style={{flex:1}}>Cancel</button>
              <button onClick={()=>handleDelete(deleteConfirm)}
                style={{flex:1,background:'var(--danger)',color:'#fff',padding:'0.7rem',borderRadius:'var(--radius-sm)',fontWeight:500,fontSize:'0.9375rem'}}>
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
