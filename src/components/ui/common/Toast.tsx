import { useEffect } from 'react';
import { useStore } from '../../../store/useStore';

export const Toast = () => {
    const toast = useStore((state) => state.toast);
    const hideToast = useStore((state) => state.hideToast);

    useEffect(() => {
        if (toast?.visible) {
            const timer = setTimeout(() => {
                hideToast();
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [toast, hideToast]);

    if (!toast || !toast.visible) return null;

    const styles = {
        success: { background: '#4caf50', color: 'white' },
        error: { background: '#f44336', color: 'white' },
        info: { background: '#2196f3', color: 'white' },
    };

    return (
        <div style={{
            position: 'absolute',
            top: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '12px 24px',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            zIndex: 2000,
            fontSize: '14px',
            fontWeight: '500',
            ...styles[toast.type]
        }}>
            {toast.message}
        </div>
    );
};
