import { useState } from 'react'
import { SelectButton } from './FormComponents'
import { PickerDialog } from './PickerDialog'

type Choice = { value: string | number; label: string }

const asText = (options: Choice[]) => options.map(({ value, label }) => ({ value: String(value), label }))

/** A field that opens a searchable list to pick one value. */
export const SelectInput = ({
  label,
  title = label,
  value,
  placeholder,
  options,
  onChange,
  disabled,
  clearLabel,
}: {
  label: string
  /** Heading of the list, when the label alone would not say enough */
  title?: string
  value: string
  placeholder: string
  options: Choice[]
  onChange: (value: string) => void
  disabled?: boolean
  /** Adds a choice with this name that empties the field again */
  clearLabel?: string
}) => {
  const [open, setOpen] = useState(false)
  const choices = asText(options)

  return (
    <>
      <SelectButton
        label={label}
        value={choices.find((choice) => choice.value === String(value))?.label}
        placeholder={placeholder}
        onClick={() => setOpen(true)}
        disabled={disabled}
      />
      {open && (
        <PickerDialog
          title={title}
          options={clearLabel ? [{ value: '', label: clearLabel }, ...choices] : choices}
          selected={[String(value)]}
          onPick={(next) => {
            onChange(next)
            setOpen(false)
          }}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  )
}

/** A field for several values: the chosen ones are shown as chips, the list stays open while they are picked. */
export const MultiSelectField = ({
  label,
  placeholder,
  options,
  selectedValues,
  onChange,
}: {
  label: string
  placeholder: string
  options: Choice[]
  selectedValues: string[]
  onChange: (values: string[]) => void
}) => {
  const [open, setOpen] = useState(false)
  const choices = asText(options)
  const chosen = selectedValues.map(String)
  const toggle = (value: string) =>
    onChange(chosen.includes(value) ? chosen.filter((each) => each !== value) : [...chosen, value])

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-slate-700">{label}</p>
      <div className="rounded-lg border border-slate-300 bg-white p-2.5">
        <div className="flex flex-wrap gap-2">
          {chosen.map((value) => {
            const name = choices.find((choice) => choice.value === value)?.label ?? value
            return (
              <span
                key={value}
                className="inline-flex items-center gap-2 rounded-full bg-pink-50 px-3 py-1 text-sm font-medium text-pink-600"
              >
                {name}
                <button
                  type="button"
                  onClick={() => toggle(value)}
                  className="-my-1 -mr-3 flex h-9 w-9 items-center justify-center rounded-full text-lg leading-none text-pink-600 hover:bg-pink-100"
                  aria-label={`Remove ${name}`}
                >
                  ×
                </button>
              </span>
            )
          })}
          <button
            type="button"
            onClick={() => setOpen(true)}
            disabled={choices.length === 0}
            aria-haspopup="dialog"
            aria-label={`${label}: ${placeholder}`}
            className="min-w-[160px] flex-1 rounded-full border border-dashed border-slate-300 px-3 py-1.5 text-left text-sm text-slate-500 hover:border-pink-400 hover:text-slate-700 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
          >
            {choices.length ? placeholder : 'No options available'}
          </button>
        </div>
      </div>
      {open && (
        <PickerDialog
          title={label}
          options={choices}
          selected={chosen}
          multiple
          onPick={toggle}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  )
}
