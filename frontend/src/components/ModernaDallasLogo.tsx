import React from 'react';

interface ModernaDallasLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizeClasses = {
  xs: 'w-6 h-6',
  sm: 'w-8 h-8',
  md: 'w-12 h-12',
  lg: 'w-16 h-16',
  xl: 'w-20 h-20',
};

export function ModernaDallasLogo({ size = 'sm', className = '' }: ModernaDallasLogoProps) {
  return (
    <div className={`inline-block ${sizeClasses[size]} ${className}`}>
      <svg
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        {/* Círculo de fondo blanco */}
        <circle
          cx="100"
          cy="100"
          r="98"
          fill="white"
          stroke="#000000"
          strokeWidth="4"
        />
        
        {/* Cabello ondulado - fluido y elegante */}
        <path
          d="M130 45C140 40, 155 42, 170 50C175 45, 180 48, 185 55C180 50, 175 52, 170 55C165 50, 155 52, 150 55C145 50, 140 52, 135 55C130 50, 125 45, 130 45Z"
          fill="#DC2626"
        />
        <path
          d="M135 50C145 45, 160 47, 175 55C180 50, 185 53, 190 60C185 55, 180 57, 175 60C170 55, 160 57, 155 60C150 55, 145 57, 140 60C135 55, 130 50, 135 50Z"
          fill="#B91C1C"
        />
        <path
          d="M140 55C150 50, 165 52, 180 60C185 55, 190 58, 195 65C190 60, 185 62, 180 65C175 60, 165 62, 160 65C155 60, 150 62, 145 65C140 60, 135 55, 140 55Z"
          fill="#DC2626"
        />
        <path
          d="M145 60C155 55, 170 57, 185 65C190 60, 195 63, 200 70C195 65, 190 67, 185 70C180 65, 170 67, 165 70C160 65, 155 67, 150 70C145 65, 140 60, 145 60Z"
          fill="#B91C1C"
        />
        
        {/* Rostro femenino - perfil elegante */}
        <path
          d="M150 70C155 68, 160 70, 165 75C170 70, 175 73, 180 80C175 85, 170 82, 165 85C160 80, 155 82, 150 85C145 80, 140 75, 145 70C147 72, 148 71, 150 70Z"
          fill="#F8F9FA"
        />
        
        {/* Nariz sutil */}
        <path
          d="M165 78C166 80, 167 82, 166 84"
          stroke="#E5E7EB"
          strokeWidth="0.5"
          fill="none"
        />
        
        {/* Ojo */}
        <ellipse cx="170" cy="76" rx="2" ry="1" fill="#DC2626" />
        <circle cx="171" cy="75.5" r="0.5" fill="white" />
        
        {/* Pestañas */}
        <path
          d="M168 75C169 74, 170 74, 171 75"
          stroke="#DC2626"
          strokeWidth="0.5"
          fill="none"
        />
        
        {/* Labios */}
        <path
          d="M162 85C164 87, 166 87, 168 85C166 86, 164 86, 162 85Z"
          fill="#DC2626"
        />
        
        {/* Texto MODERNA - posición superior izquierda */}
        <text
          x="25"
          y="110"
          className="fill-black font-bold"
          style={{ fontSize: '14px', fontFamily: 'Arial, sans-serif', letterSpacing: '1px' }}
        >
          MODERNA
        </text>
        
        {/* Texto DALLAS - más grande y prominente */}
        <text
          x="25"
          y="135"
          className="fill-red-700 font-bold"
          style={{ fontSize: '32px', fontFamily: 'Arial, sans-serif', letterSpacing: '1px' }}
          fill="#DC2626"
        >
          DALLAS
        </text>
        
        {/* Texto CALIDAD QUE DISTINGUE - parte inferior */}
        <text
          x="100"
          y="160"
          textAnchor="middle"
          className="fill-gray-700"
          style={{ fontSize: '9px', fontFamily: 'Arial, sans-serif', letterSpacing: '0.5px' }}
        >
          CALIDAD QUE DISTINGUE
        </text>
      </svg>
    </div>
  );
}

export default ModernaDallasLogo;