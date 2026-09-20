type Option<T extends string> = { value: T; label: string };

type SegmentedControlProps<T extends string> = {
  name: string;
  legend: string;
  value: T;
  options: Option<T>[];
  onChange: (value: T) => void;
};

/** Переключатель «один из нескольких» на нативных radio — работает с клавиатурой и скринридерами. */
export default function SegmentedControl<T extends string>({
  name,
  legend,
  value,
  options,
  onChange,
}: SegmentedControlProps<T>) {
  return (
    <fieldset className="segmented">
      <legend>{legend}</legend>
      <div className="segmented-track">
        {options.map((option) => (
          <label className="segment" key={option.value}>
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
