import React, { useState } from 'react'
import { Mail, Clock, Building2, Pencil, Trash2, MessageSquare } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

const AVATAR_COLORS = {
  blue: '#0071E3', purple: '#7C3AED', teal: '#0D9488',
  rose: '#E11D48', amber: '#D97706', green: '#16A34A', slate: '#334155',
}

export default function MemberCard({ member, onToggle, onDelete, onStatusNote }) {
  const [toggling, setToggling] = useState(false)
  const avatarBg = AVATAR_COLORS[member.avatar_color] || '#0071E3'

  const handleToggle = async () => {
    if (toggling) return
    setToggling(true)
    await onToggle(member)
    setToggling(false)
  }

  return (
    <div className={`member-card ${member.available ? '' : 'unavailable'}`}>
      {/* Top accent strip */}
      <div style={{height:3, background: member.available ? 'var(--success)' : 'var(--border)', transition:'background 0.3s'}} />

      <div style={{padding:'1.25rem'}}>
        {/* Header row */}
        <div style={{display:'flex',alignItems:'flex-start',gap:'0.875rem',marginBottom:'0.875rem'}}>
          {/* Avatar */}
          <div style={{position:'relative',flexShrink:0}}>
            <div style={{
              width:46,height:46,borderRadius:'50%',background:avatarBg,
              display:'flex',alignItems:'center',justifyContent:'center',
              fontSize:'1rem',fontWeight:700,color:'#fff',letterSpacing:'-0.02em'
            }}>
              {member.avatar_initials}
            </div>
            <div className={`status-dot ${member.available?'available':'unavailable'}`}
              style={{position:'absolute',bottom:1,right:1}} />
          </div>

          {/* Name & role */}
          <div style={{flex:1,minWidth:0}}>
            <div style={{fontWeight:700,fontSize:'0.9375rem',letterSpacing:'-0.01em',marginBottom:2,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>
              {member.name}
            </div>
            <div style={{fontSize:'0.8125rem',color:'var(--text-secondary)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>
              {member.role}
            </div>
          </div>

          {/* Actions */}
          <div style={{display:'flex',gap:2,flexShrink:0}}>
            <button className="btn-icon" onClick={() => onStatusNote(member)} title="Set status note">
              <MessageSquare size={14} />
            </button>
            <button className="btn-icon danger" onClick={() => onDelete(member)} title="Remove member">
              <Trash2 size={14} />
            </button>
          </div>
        </div>

        {/* Meta info */}
        <div style={{display:'flex',flexDirection:'column',gap:'0.3rem',marginBottom:'1rem'}}>
          <div style={{display:'flex',alignItems:'center',gap:5}}>
            <Building2 size={12} color="var(--text-tertiary)"/>
            <span style={{fontSize:'0.8125rem',color:'var(--text-secondary)'}}>{member.department}</span>
          </div>
          <div style={{display:'flex',alignItems:'center',gap:5}}>
            <Mail size={12} color="var(--text-tertiary)"/>
            <span style={{fontSize:'0.8125rem',color:'var(--text-secondary)',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{member.email}</span>
          </div>
          <div style={{display:'flex',alignItems:'center',gap:5}}>
            <Clock size={12} color="var(--text-tertiary)"/>
            <span style={{fontSize:'0.8125rem',color:'var(--text-secondary)'}}>{member.timezone}</span>
          </div>
        </div>

        {/* Status note */}
        {member.status_note && (
          <div style={{
            background: member.available ? 'var(--accent-light)' : 'var(--surface-secondary)',
            border: `1px solid ${member.available ? 'rgba(0,113,227,0.15)' : 'var(--border-light)'}`,
            borderRadius:'var(--radius-sm)',padding:'0.5rem 0.7rem',
            fontSize:'0.8rem',color: member.available ? 'var(--accent)' : 'var(--text-secondary)',
            marginBottom:'1rem',fontStyle:'italic'
          }}>
            "{member.status_note}"
          </div>
        )}

        {/* Toggle row */}
        <div style={{
          display:'flex',alignItems:'center',justifyContent:'space-between',
          paddingTop:'0.875rem',borderTop:'1px solid var(--border-light)'
        }}>
          <div>
            <div style={{
              fontSize:'0.875rem',fontWeight:600,
              color: member.available ? 'var(--success)' : 'var(--text-tertiary)',
              transition:'color 0.2s'
            }}>
              {toggling ? (
                <span className="pulse" style={{color:'var(--text-tertiary)'}}>Updating…</span>
              ) : (
                member.available ? '● Available' : '○ Unavailable'
              )}
            </div>
            <div style={{fontSize:'0.7rem',color:'var(--text-tertiary)',marginTop:1}}>
              Updated {formatDistanceToNow(new Date(member.updated_at), {addSuffix:true})}
            </div>
          </div>

          {/* The toggle */}
          <button
            className={`toggle ${member.available ? 'on' : 'off'} ${toggling ? 'loading' : ''}`}
            onClick={handleToggle}
            disabled={toggling}
            title={member.available ? 'Mark unavailable' : 'Mark available'}
            aria-label={`Toggle availability for ${member.name}`}
          />
        </div>
      </div>
    </div>
  )
}
