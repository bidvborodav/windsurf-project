import React from 'react';
import { MagicButton } from './MagicButton';
import { SectionProps } from '../../types/canvas';

export const CanvasSection: React.FC<SectionProps> = ({
  id,
  title,
  emoji,
  value,
  onChange,
  placeholder,
  gridArea,
  color,
  connections,
  isCore = false,
  onGenerate,
  canGenerate = false,
}) => {
  const [localValue, setLocalValue] = React.useState(value);
  const [isActive, setIsActive] = React.useState(false);

  React.useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const handleBlur = () => {
    onChange(localValue);
  };

  return (
    <div 
      className={`${color} p-4 rounded-lg border-2 transition-all duration-200 relative ${
        isActive ? 'border-blue-500 shadow-lg' : 'border-gray-200 hover:border-gray-300'
      } ${isCore ? 'border-l-4 border-l-blue-500' : ''}`}
      style={{ gridArea }}
      onClick={() => setIsActive(true)}
      onBlur={() => setIsActive(false)}
      tabIndex={0}
    >
      <div className="flex justify-between items-center mb-2">
        <h3 className="font-semibold text-gray-800 flex items-center gap-2">
          <span className={isCore ? 'text-lg' : ''}>{emoji}</span>
          <span className={isCore ? 'text-blue-800' : ''}>{title}</span>
          {isCore && (
            <span className="text-xs bg-blue-100 px-2 py-1 rounded text-blue-700">
              CORE
            </span>
          )}
        </h3>
        {onGenerate && (
          <MagicButton
            section={id}
            canGenerate={canGenerate}
            onGenerate={onGenerate}
            className="absolute top-2 right-2"
          />
        )}
      </div>
      
      {connections && (
        <div className="text-xs text-blue-600 mb-2 font-medium">
          Connects to: {connections}
        </div>
      )}
      
      <textarea
        className="w-full h-40 p-2 border border-gray-200 rounded resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
        placeholder={placeholder}
        value={localValue}
        onChange={(e) => setLocalValue(e.target.value)}
        onBlur={handleBlur}
        onClick={(e) => e.stopPropagation()}
      />
    </div>
  );
};
