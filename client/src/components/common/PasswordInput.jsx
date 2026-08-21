import { useState, forwardRef } from 'react';
import { Lock, Eye, EyeOff } from 'lucide-react';

/**
 * Password field with a show/hide toggle, matching the Login/Register/
 * ResetPassword visual style (left Lock icon, focus ring). Forwards ref so
 * it works directly with react-hook-form's register() spread.
 */
const PasswordInput = forwardRef(function PasswordInput(
  { placeholder = '••••••••', className = '', ...rest },
  ref
) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <Lock className="w-4 h-4 text-navy-400 absolute left-3 top-1/2 -translate-y-1/2" />
      <input
        ref={ref}
        type={visible ? 'text' : 'password'}
        placeholder={placeholder}
        className={`w-full border border-navy-200 rounded-lg pl-10 pr-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500 ${className}`}
        {...rest}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        tabIndex={-1}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-navy-400 hover:text-navy-600"
        aria-label={visible ? 'Hide password' : 'Show password'}
      >
        {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  );
});

export default PasswordInput;
