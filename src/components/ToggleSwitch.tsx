interface ToggleSwitchProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label?: string;
}

export function ToggleSwitch({ checked, onChange, label = 'Select All' }: ToggleSwitchProps) {
  return (
    <button
      type="button"
      className="toggle-wrap"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
    >
      <span className={`toggle-track ${checked ? 'on' : ''}`}>
        <span className="toggle-thumb" />
      </span>
      <span>{label}</span>
    </button>
  );
}
