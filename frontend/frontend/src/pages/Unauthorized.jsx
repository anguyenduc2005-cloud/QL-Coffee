import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaLock, FaArrowLeft } from 'react-icons/fa';

const Unauthorized = () => {
  const navigate = useNavigate();

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #020617 0%, #0f172a 100%)',
      padding: '2rem'
    }}>
      <div style={{
        maxWidth: '500px',
        textAlign: 'center',
        padding: '3rem',
        background: 'rgba(15, 23, 42, 0.95)',
        borderRadius: '2rem',
        border: '2px solid rgba(56, 189, 248, 0.3)',
        boxShadow: '0 20px 40px rgba(0, 0, 0, 0.8)'
      }}>
        <div style={{
          width: '100px',
          height: '100px',
          margin: '0 auto 2rem',
          background: 'rgba(239, 68, 68, 0.2)',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: '3px solid rgba(239, 68, 68, 0.5)'
        }}>
          <FaLock size={50} color="#ef4444" />
        </div>
        
        <h1 style={{ 
          fontSize: '2rem', 
          fontWeight: 800, 
          color: '#ffffff',
          marginBottom: '1rem'
        }}>
          🔒 Không có quyền truy cập
        </h1>
        
        <p style={{ 
          fontSize: '1.125rem', 
          color: '#94a3b8',
          marginBottom: '2rem'
        }}>
          Bạn không có quyền truy cập trang này. Vui lòng liên hệ quản trị viên nếu cần hỗ trợ.
        </p>
        
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <button
            onClick={() => navigate(-1)}
            style={{
              padding: '0.875rem 2rem',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '2px solid rgba(56, 189, 248, 0.3)',
              color: '#e2e8f0',
              borderRadius: '0.75rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = 'rgba(56, 189, 248, 0.15)';
              e.target.style.borderColor = 'rgba(56, 189, 248, 0.5)';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'rgba(255, 255, 255, 0.05)';
              e.target.style.borderColor = 'rgba(56, 189, 248, 0.3)';
            }}
          >
            <FaArrowLeft /> Quay lại
          </button>
          
          <button
            onClick={() => navigate('/dashboard')}
            style={{
              padding: '0.875rem 2rem',
              background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.95) 0%, rgba(6, 182, 212, 0.95) 100%)',
              border: '2px solid rgba(56, 189, 248, 0.5)',
              color: '#020617',
              borderRadius: '0.75rem',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 8px 30px rgba(56, 189, 248, 0.6)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
            }}
          >
            Về Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default Unauthorized;