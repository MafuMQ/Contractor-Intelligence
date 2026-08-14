import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { updateProfile, updatePassword, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth';

export default function Settings() {
  const { currentUser } = useAuth();
  const [displayName, setDisplayName] = useState(currentUser?.displayName || '');
  
  // For password update
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  
  const [message, setMessage] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);

  const isGoogleUser = currentUser?.providerData?.some(provider => provider.providerId === 'google.com');

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    
    setLoading(true);
    setMessage({ text: '', type: '' });
    try {
      await updateProfile(currentUser, {
        displayName: displayName.trim()
      });
      setMessage({ text: 'Profile updated successfully!', type: 'success' });
    } catch (error) {
      setMessage({ text: 'Failed to update profile: ' + error.message, type: 'error' });
    }
    setLoading(false);
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      setMessage({ text: 'Please enter both current and new passwords.', type: 'error' });
      return;
    }
    
    setLoading(true);
    setMessage({ text: '', type: '' });
    try {
      // Re-authenticate first
      const credential = EmailAuthProvider.credential(currentUser.email, currentPassword);
      await reauthenticateWithCredential(currentUser, credential);
      
      // Update password
      await updatePassword(currentUser, newPassword);
      setMessage({ text: 'Password updated successfully!', type: 'success' });
      setCurrentPassword('');
      setNewPassword('');
    } catch (error) {
      setMessage({ text: 'Failed to update password: ' + error.message, type: 'error' });
    }
    setLoading(false);
  };

  return (
    <div className="page active">
      <div className="ph">
        <h1>Settings</h1>
        <p>Manage your account and preferences.</p>
      </div>

      {message.text && (
        <div style={{ padding: '10px', marginBottom: '15px', borderRadius: '8px', fontSize: '13px', backgroundColor: message.type === 'error' ? '#FEF2F2' : '#F0FDF4', color: message.type === 'error' ? '#991B1B' : '#166534', border: `1px solid ${message.type === 'error' ? '#FCA5A5' : '#86EFAC'}` }}>
          {message.text}
        </div>
      )}

      <div className="g2">
        <div className="card">
          <div className="ct">
            <i className="ti ti-user"></i> Profile Information
          </div>
          <form onSubmit={handleUpdateProfile} className="fg">
            <div className="fg" style={{marginBottom: '10px'}}>
              <label className="fl">Display Name</label>
              <input 
                type="text" 
                className="fi" 
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Enter your name"
              />
            </div>
            
            <div className="fg" style={{marginBottom: '15px'}}>
              <label className="fl">Email Address</label>
              <input 
                type="email" 
                className="fi" 
                value={currentUser?.email || ''}
                disabled
                style={{ backgroundColor: 'var(--offwhite)', cursor: 'not-allowed' }}
              />
            </div>

            <button type="submit" disabled={loading} className="btn btn-navy" style={{alignSelf: 'flex-start'}}>
              {loading ? 'Saving...' : 'Update Profile'}
            </button>
          </form>
        </div>

        {!isGoogleUser && (
          <div className="card">
            <div className="ct">
              <i className="ti ti-lock"></i> Change Password
            </div>
            <form onSubmit={handleUpdatePassword} className="fg">
              <div className="fg" style={{marginBottom: '10px'}}>
                <label className="fl">Current Password</label>
                <input 
                  type="password" 
                  className="fi" 
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                />
              </div>

              <div className="fg" style={{marginBottom: '15px'}}>
                <label className="fl">New Password</label>
                <input 
                  type="password" 
                  className="fi" 
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                />
              </div>

              <button type="submit" disabled={loading} className="btn btn-navy" style={{alignSelf: 'flex-start'}}>
                {loading ? 'Updating...' : 'Change Password'}
              </button>
            </form>
          </div>
        )}

        {isGoogleUser && (
          <div className="card">
            <div className="ct">
              <i className="ti ti-brand-google"></i> Authentication
            </div>
            <p style={{fontSize: '12px', color: 'var(--ink3)'}}>
              You are signed in using your Google account. Your password and security settings are managed through Google.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
