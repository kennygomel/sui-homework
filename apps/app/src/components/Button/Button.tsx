import { FC } from "react";
import { FaSpinner } from "react-icons/fa6";

export interface ButtonProps {
  onClick?: () => void;
  type?: 'button' | 'submit';
  label: string;
  disabled?: boolean;
  loading?: boolean;
}

export const Button: FC<ButtonProps> = ({
  onClick,
  type,
  label,
  disabled,
  loading,
}) => {
  return (
    <button
      type={type || 'button'}
      onClick={onClick}
      disabled={disabled}
      className={`flex flex-row justify-center items-center w-[240px] bg-blue-500 hover:bg-blue-600 active:bg-blue-500 disabled:bg-gray-400 font-bold text-white text-center rounded-md px-5 py-3 transition-all duration-200${disabled ? "" : " shadow-lg hover:shadow-md cursor-pointer"}`}
    >
      {loading ? (
        <div className="w-[24px] animate-spin">
          <FaSpinner size={24} />
        </div>
      ) : (
        <span>{label}</span>
      )}
    </button>
  );
};
