import React from 'react';

export default function StaffAvatar({ staff, size = 44 }) {
    const style = { width: size, height: size };
    if (staff.avatar_url) {
        return <img src={staff.avatar_url} alt={staff.name} style={style} className="rounded-full object-cover shrink-0" />;
    }
    return (
        <div
            style={style}
            className="rounded-full bg-orange-100 text-orange-600 flex items-center justify-center font-bold shrink-0"
        >
            {staff.name?.charAt(0).toUpperCase() || '?'}
        </div>
    );
}
