import React from 'react';

const BackgroundWrapper = ({ children, overlayOpacity = 0.5 }) => {
  return (
    <div style={{ position: 'relative', minHeight: '100vh' }}>
      {/* Background Image */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: -2,
          backgroundImage: "url('/images/cafe-leaf-bg.jpg')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          backgroundAttachment: 'fixed',
        }}
      />
      
      {/* Lighter Overlay */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: -1,
          background: `linear-gradient(135deg, rgba(15,23,42,${overlayOpacity}) 0%, rgba(30,41,59,${overlayOpacity - 0.05}) 50%, rgba(22,38,54,${overlayOpacity - 0.1}) 100%)`,
        }}
      />
      
      {/* Content */}
      {children}
    </div>
  );
};

export default BackgroundWrapper;