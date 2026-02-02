import React, { useState, useEffect } from 'react';
import { FaBell, FaTimes } from 'react-icons/fa';
import './Notification.css';

const Notification = ({ message, type = 'info', onClose, autoClose = 3000 }) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (autoClose && visible) {
      const timer = setTimeout(() => {
        setVisible(false);
        if (onClose) onClose();
      }, autoClose);
      return () => clearTimeout(timer);
    }
  }, [autoClose, visible, onClose]);

  if (!visible) return null;

  return (
    <div className={`notification notification-${type}`}>
      <FaBell className="notification-icon" />
      <span className="notification-message">{message}</span>
      <button className="notification-close" onClick={() => {
        setVisible(false);
        if (onClose) onClose();
      }}>
        <FaTimes />
      </button>
    </div>
  );
};

export default Notification;


