import React, { useState, useEffect } from 'react';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';

export interface FormFieldProps {
  label: string;
  name: string;
  type?:
    | 'text'
    | 'email'
    | 'password'
    | 'number'
    | 'textarea'
    | 'select'
    | 'checkbox';
  value: any;
  onChange: (name: string, value: any) => void;
  onBlur?: (name: string) => void;
  error?: string;
  errors?: string[];
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  min?: number;
  max?: number;
  step?: number;
  rows?: number;
  options?: Array<{ value: any; label: string }>;
  className?: string;
  helpText?: string;
  autoComplete?: string;
  validateOnChange?: boolean;
  validator?: (value: any) => string | null;
}

export function FormField({
  label,
  name,
  type = 'text',
  value,
  onChange,
  onBlur,
  error,
  errors,
  placeholder,
  required = false,
  disabled = false,
  min,
  max,
  step,
  rows = 3,
  options = [],
  className = '',
  helpText,
  autoComplete,
  validateOnChange = false,
  validator,
}: FormFieldProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  // Combine external errors with local validation error
  const allErrors = [
    ...(errors || []),
    ...(error ? [error] : []),
    ...(localError ? [localError] : []),
  ];
  const hasError = allErrors.length > 0;
  const displayError = touched && hasError;

  // Validate on change if enabled
  useEffect(() => {
    if (validateOnChange && validator && touched) {
      const validationError = validator(value);
      setLocalError(validationError);
    }
  }, [value, validateOnChange, validator, touched]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const newValue =
      type === 'checkbox'
        ? (e.target as HTMLInputElement).checked
        : type === 'number'
          ? parseFloat(e.target.value) || 0
          : e.target.value;

    onChange(name, newValue);
  };

  const handleBlur = () => {
    setTouched(true);

    // Run validation on blur
    if (validator) {
      const validationError = validator(value);
      setLocalError(validationError);
    }

    if (onBlur) {
      onBlur(name);
    }
  };

  const baseInputClasses = `
    block w-full px-3 py-2 border rounded-md shadow-sm 
    focus:outline-none focus:ring-2 focus:ring-offset-2
    disabled:bg-gray-100 disabled:cursor-not-allowed
    ${
      displayError
        ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
        : 'border-gray-300 focus:border-brand-800 focus:ring-brand-800'
    }
  `.trim();

  const renderInput = () => {
    switch (type) {
      case 'textarea':
        return (
          <textarea
            id={name}
            name={name}
            value={value || ''}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder={placeholder}
            required={required}
            disabled={disabled}
            rows={rows}
            className={baseInputClasses}
            autoComplete={autoComplete}
          />
        );

      case 'select':
        return (
          <select
            id={name}
            name={name}
            value={value || ''}
            onChange={handleChange}
            onBlur={handleBlur}
            required={required}
            disabled={disabled}
            className={baseInputClasses}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        );

      case 'checkbox':
        return (
          <div className="flex items-center">
            <input
              type="checkbox"
              id={name}
              name={name}
              checked={value || false}
              onChange={handleChange}
              onBlur={handleBlur}
              required={required}
              disabled={disabled}
              className="h-4 w-4 text-brand-800 focus:ring-brand-800 border-gray-300 rounded disabled:cursor-not-allowed"
            />
            <label htmlFor={name} className="ml-2 block text-sm text-gray-900">
              {label}
            </label>
          </div>
        );

      case 'password':
        return (
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              id={name}
              name={name}
              value={value || ''}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder={placeholder}
              required={required}
              disabled={disabled}
              className={`${baseInputClasses} pr-10`}
              autoComplete={autoComplete}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
              disabled={disabled}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4 text-gray-400" />
              ) : (
                <Eye className="h-4 w-4 text-gray-400" />
              )}
            </button>
          </div>
        );

      default:
        return (
          <input
            type={type}
            id={name}
            name={name}
            value={value || ''}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder={placeholder}
            required={required}
            disabled={disabled}
            min={min}
            max={max}
            step={step}
            className={baseInputClasses}
            autoComplete={autoComplete}
          />
        );
    }
  };

  if (type === 'checkbox') {
    return (
      <div className={`space-y-1 ${className}`}>
        {renderInput()}
        {helpText && <p className="text-sm text-gray-500">{helpText}</p>}
        {displayError && (
          <div className="flex items-start space-x-1">
            <AlertCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-red-600">
              {allErrors.map((err, index) => (
                <div key={index}>{err}</div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`space-y-1 ${className}`}>
      <label htmlFor={name} className="block text-sm font-medium text-gray-700">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>

      {renderInput()}

      {helpText && !displayError && (
        <p className="text-sm text-gray-500">{helpText}</p>
      )}

      {displayError && (
        <div className="flex items-start space-x-1">
          <AlertCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
          <div className="text-sm text-red-600">
            {allErrors.map((err, index) => (
              <div key={index}>{err}</div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default FormField;
