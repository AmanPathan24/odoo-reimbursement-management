import React, { useState, useEffect } from 'react';
import api from '../../api';
import { PlusCircle, Search } from 'lucide-react';

export default function Dashboard() {
  const [expenses, setExpenses] = useState([]);
  const [ocrData, setOcrData] = useState(null);
  
  useEffect(() => {
    // Linked organic pull
    api.get('/expenses').then(res => {
      if(res.data.success) setExpenses(res.data.data);
    }).catch(err => console.error(err));
  }, []);

  const handleFileUpload = async (e) => {
    if (!e.target.files[0]) return;
    const formData = new FormData();
    formData.append('receipt', e.target.files[0]);
    
    // Quick OCR execution mapped organically
    try {
      const res = await api.post('/ocr/extract', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data.success) setOcrData(res.data.extracted);
    } catch(err) {
      console.error(err);
      alert('OCR Engine processed but failed matching regex');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Employee Dashboard</h2>
        <label className="btn" style={{cursor: 'pointer'}}>
          <PlusCircle size={16} style={{marginRight: '8px', verticalAlign: 'middle'}}/>
          Upload Receipt (OCR)
          <input type="file" style={{display: 'none'}} onChange={handleFileUpload} />
        </label>
      </div>

      {ocrData && (
        <div style={{background: '#fef3c7', padding: '16px', borderRadius: '8px', marginTop: '16px'}}>
          <strong>AI Regex Extracted:</strong> 
          Amount {ocrData.amount || 'N/A'} {ocrData.currency || 'USD'}
        </div>
      )}

      <div style={{ marginTop: '24px' }}>
        <h3>History</h3>
        <table style={{ width: '100%', marginTop: '16px', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ textAlign: 'left', borderBottom: '2px solid #e2e8f0' }}>
              <th style={{padding: '8px'}}>ID</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {expenses.length === 0 ? (
              <tr><td colSpan="4" style={{padding: '16px', textAlign: 'center'}}>No expenses found</td></tr>
            ) : expenses.map(e => (
              <tr key={e.id} style={{borderBottom: '1px solid #f1f5f9'}}>
                <td style={{padding: '8px'}}>{e.id.substring(0,8)}</td>
                <td>{e.amount} {e.currency}</td>
                <td><span className={`status-pill status-${e.status}`}>{e.status}</span></td>
                <td>{new Date(e.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
