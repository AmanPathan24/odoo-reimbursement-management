import React, { useState, useEffect } from 'react';
import api from '../../api';
import { Check, X, AlertOctagon } from 'lucide-react';

export default function ApprovalQueue() {
  const [pending, setPending] = useState([]);

  useEffect(() => {
    // Pull the organically scoped approvals
    api.get('/approvals/pending').then(res => {
      if(res.data.success) setPending(res.data.data);
    }).catch(err => console.error(err));
  }, []);

  const handleAction = async (id, action) => {
    try {
      await api.post(`/approvals/${id}/action`, { action, comment: 'Reviewed structurally' });
      setPending(pending.filter(p => p.id !== id));
    } catch(err) {
      alert(err.response?.data?.errors?.[0] || 'Action strictly forbidden');
    }
  };

  return (
    <div>
      <h2>Approval Queue</h2>
      <p style={{color: 'var(--color-text-muted)'}}>Manage organically mapped multi-level pending approvals.</p>

      <div style={{ marginTop: '24px' }}>
        {pending.length === 0 ? (
          <div style={{padding: '24px', textAlign: 'center', background: '#f8fafc', borderRadius: '8px'}}>
            All caught up! No structural boundaries pending.
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '16px' }}>
            {pending.map(p => (
              <div key={p.id} style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <div>
                    <h3 style={{margin: 0}}>{p.amount_in_base} Base</h3>
                    <p style={{margin: '4px 0', color: 'gray'}}>User ID: {p.submitted_by.substring(0,8)} | Current Step: {p.current_step}</p>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button onClick={() => handleAction(p.id, 'approved')} className="btn" style={{backgroundColor: '#16a34a'}}><Check size={16} /></button>
                    <button onClick={() => handleAction(p.id, 'escalated')} className="btn" style={{backgroundColor: '#9333ea'}}><AlertOctagon size={16} /></button>
                    <button onClick={() => handleAction(p.id, 'rejected')} className="btn" style={{backgroundColor: '#dc2626'}}><X size={16} /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
