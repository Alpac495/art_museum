import React from 'react';

interface ButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string; // 추가적인 스타일을 밖에서 주입하고 싶을 때 사용
  type?: 'button' | 'submit' | 'reset';
}

const Button = ({ children, onClick, className = '', type = 'button' }: ButtonProps) => {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`
        px-10 py-4 
        text-xl font-medium 
        text-white 
        border border-white/50 
        rounded-sm
        transition-all duration-300 
        hover:border-white
        active:scale-95
        cursor-pointer
        ${className} 
      `}
    >
      {children}
    </button>
  );
};

export default Button;