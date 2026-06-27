import React, { useState } from 'react'
import { X, User, Briefcase, Building2, Mail, Clock } from 'lucide-react'

const COLORS = [
  { key: 'blue',   hex: '#0071E3' }, { key: 'purple', hex: '#7C3AED' },
  { key: 'teal',   hex: '#0D9488' }, { key: 'rose',   hex: '#E11D48' },
  { key: 'amber',  hex: '#D97706' }, { key: 'green',  hex: '#16A34A' },
  { key: 'slate',  hex: '#334155' },
]
const TIMEZONES = ['IST (UTC+5:30)','PST (UTC-8)','EST (UTC-5)','CST (UTC-6)','GMT (UTC+0)','CET (UTC+1)','JST (UTC+9)','AEST (UTC+10)']

export default function AddMemberModal({ onSave, onClose, loading }) {
  const [form, setForm] = useState({ name:'', role:'', department:'', email:'', avatar_color:'blue', timezone:'IST (UTC+5:30)', status_note:'' })
  const [errors, setErrors] = useState({})
  const set = (k,v) => { setForm(f=>({...f,[k]:v})); setErrors(e=>({...e,[k]:''})) }

  const validate = () => {
    const e = {}
    if (!form.name.trim() || form.name.trim().length < 2) e.name = 'Name must be at least 2 characters.'
    if (!form.role.trim())       e.role = 'Role is required.'
    if (!form.department.trim()) e.department = 'Department is required.'
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Enter a valid email.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSave = () => {
    if (!validate()) return
    const payload = {}
    Object.entries(form).forEach(([k,v]) => { payload[k] = v.trim() || null })
    payload.avatar_color = form.avatar_color
    payload.timezone = form.timezone
    onSave(payload)
  }

  const parts = form.name.trim().split(' ')
  const initials = parts.length > 1 ? (parts[0][0]+parts[parts.length-1][0]).toUpperCase() : (parts[0]?.[0]||'?').toUpperCase()
  const color = COLORS.find(c=>c.key===form.avatar_color)?.hex || '#0071E3'

  return (
    <div className="modal-overlay" onClick={e=>{if(e.target===e.currentTarget)onClose()}}>
      <div className="modal">
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'1.5rem'}}>
          <div>
            <h2>Add Team Member</h2>
            <p style={{fontSize:'0.875rem',marginTop:2}}>Add a new member to the availability tracker.</p>
          </div>
          <button className="btn-icon" onClick={onClose}><X size={18}/></button>
        </div>

        {/* Avatar preview */}
        <div style={{display:'flex',alignItems:'center',gap:'1rem',background:'var(--surface-secondary)',borderRadius:'var(--radius-md)',padding:'1rem',marginBottom:'1.25rem',border:'1px solid var(--border-light)'}}>
          <div style={{width:52,height:52,borderRadius:'50%',background:color,display:'flex',alignItems:'center',justifyContent:'center',fontSize:'1.1rem',fontWeight:700,color:'#fff',flexShrink:0}}>
            {initials}
          </div>
          <div>
            <div style={{fontWeight:600,fontSize:'0.9375rem'}}>{form.name||'Member Name'}</div>
            <div style={{fontSize:'0.8125rem',color:'var(--text-tertiary)'}}>{form.role||'Role'} · {form.department||'Department'}</div>
          </div>
        </div>

        <div style={{display:'flex',flexDirection:'column',gap:'1rem',maxHeight:'52vh',overflowY:'auto',paddingRight:4}}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label" style={{display:'flex',alignItems:'center',gap:4}}><User size={12}/> Full Name *</label>
              <input placeholder="Abhyas Kathuria" value={form.name} onChange={e=>set('name',e.target.value)} className={errors.name?'error':''} />
              {errors.name && <span className="form-error">{errors.name}</span>}
            </div>
            <div className="form-group">
              <label className="form-label" style={{display:'flex',alignItems:'center',gap:4}}><Mail size={12}/> Email *</label>
              <input type="email" placeholder="you@team.dev" value={form.email} onChange={e=>set('email',e.target.value)} className={errors.email?'error':''} />
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label" style={{display:'flex',alignItems:'center',gap:4}}><Briefcase size={12}/> Role *</label>
              <input placeholder="Full Stack Developer" value={form.role} onChange={e=>set('role',e.target.value)} className={errors.role?'error':''} />
              {errors.role && <span className="form-error">{errors.role}</span>}
            </div>
            <div className="form-group">
              <label className="form-label" style={{display:'flex',alignItems:'center',gap:4}}><Building2 size={12}/> Department *</label>
              <input placeholder="Engineering" value={form.department} onChange={e=>set('department',e.target.value)} className={errors.department?'error':''} />
              {errors.department && <span className="form-error">{errors.department}</span>}
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label" style={{display:'flex',alignItems:'center',gap:4}}><Clock size={12}/> Timezone</label>
              <select value={form.timezone} onChange={e=>set('timezone',e.target.value)}>
                {TIMEZONES.map(t=><option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Status Note (optional)</label>
              <input placeholder="e.g. In a meeting…" value={form.status_note} onChange={e=>set('status_note',e.target.value)} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Avatar Color</label>
            <div style={{display:'flex',gap:6,flexWrap:'wrap'}}>
              {COLORS.map(c=>(
                <div key={c.key} className={`color-dot ${form.avatar_color===c.key?'selected':''}`}
                  style={{background:c.hex}} onClick={()=>set('avatar_color',c.key)} />
              ))}
            </div>
          </div>
        </div>

        <div style={{display:'flex',gap:'0.75rem',marginTop:'1.5rem',paddingTop:'1.25rem',borderTop:'1px solid var(--border-light)'}}>
          <button className="btn-secondary" onClick={onClose} style={{flex:1}}>Cancel</button>
          <button className="btn-primary" onClick={handleSave} disabled={loading} style={{flex:2}}>
            {loading ? 'Adding…' : '+ Add Member'}
          </button>
        </div>
      </div>
    </div>
  )
}
