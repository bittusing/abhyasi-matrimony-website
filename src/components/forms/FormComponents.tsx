import { useState } from 'react'
import { ChevronDownIcon } from '@heroicons/react/24/outline'
import { Button } from '../common/Button'

export const ToggleGroup = ({
  label,
  options,
  value,
  onChange,
  required,
}: {
  label: string
  value: string
  options: string[]
  onChange: (value: string) => void
  required?: boolean
}) => (
  <div className="space-y-3">
    <p className="text-sm font-medium text-slate-700">
      {label}
      {required && <span className="ml-1 text-pink-500">*</span>}
    </p>
    <div className="flex flex-wrap gap-3">
      {options.map((option) => (
        <button
          type="button"
          key={option}
          onClick={() => onChange(option)}
          className={`rounded-full border px-4 py-2 text-sm font-medium transition-all ${
            value === option
              ? 'border-brand-600 bg-brand-50 text-brand-700'
              : 'border-slate-300 text-slate-700 hover:border-slate-400'
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  </div>
)

export const MultiSelectChips = ({
  label,
  options,
  values,
  onToggle,
}: {
  label: string
  options: string[]
  values: string[]
  onToggle: (value: string) => void
}) => (
  <div className="space-y-3">
    <p className="text-sm font-medium text-slate-700">{label}</p>
    <div className="flex flex-wrap gap-3">
      {options.map((option) => {
        const active = values.includes(option)
        return (
          <button
            type="button"
            key={option}
            onClick={() => onToggle(option)}
            className={`rounded-full border px-4 py-2 text-sm font-medium ${
              active
                ? 'border-brand-600 bg-brand-50 text-brand-700'
                : 'border-slate-300 text-slate-700 hover:border-slate-400'
            }`}
          >
            {option}
          </button>
        )
      })}
    </div>
  </div>
)

export const SelectButton = ({
  label,
  value,
  placeholder,
  onClick,
  disabled,
}: {
  label: string
  value?: string
  placeholder: string
  onClick: () => void
  disabled?: boolean
}) => (
  <label className="block space-y-2 text-left">
    <span className="block text-sm font-medium text-slate-700">{label}</span>
    <button
      type="button"
      className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-left text-[15px] transition hover:border-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200 disabled:cursor-not-allowed disabled:bg-slate-100"
      onClick={onClick}
      disabled={disabled}
    >
      <span className={value ? 'text-slate-900' : 'text-slate-500'}>{value || placeholder}</span>
      <ChevronDownIcon className="h-4 w-4 flex-shrink-0 text-slate-500" aria-hidden="true" />
    </button>
  </label>
)

export const CountSelector = ({
  label,
  value,
  max = 4,
  onChange,
}: {
  label: string
  value: number
  max?: number
  onChange: (value: number) => void
}) => (
  <div className="space-y-2">
    <p className="text-sm font-medium text-slate-700">{label}</p>
    <div className="flex flex-wrap gap-2">
      {Array.from({ length: max + 1 }, (_, index) => index).map((count) => (
        <button
          type="button"
          key={count}
          onClick={() => onChange(count)}
          className={`rounded-full px-4 py-2 text-sm font-semibold ${
            value === count
              ? 'border border-brand-600 bg-brand-600 text-white'
              : 'border border-slate-300 text-slate-700 hover:border-slate-400'
          }`}
        >
          {count === 0 ? 'None' : count}
        </button>
      ))}
    </div>
  </div>
)

export const UploadDropzone = ({
  label,
  value,
  onClick,
}: {
  label: string
  value?: string
  onClick: () => void
}) => (
  <div className="space-y-2">
    <p className="text-sm font-medium text-slate-700">{label}</p>
    <button
      type="button"
      onClick={onClick}
      className="flex h-48 w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 text-sm text-slate-500"
    >
      {value ? (
        <span className="font-semibold text-slate-900">{value}</span>
      ) : (
        <>
          <span className="text-2xl text-pink-500">＋</span>
          <span>Upload</span>
        </>
      )}
    </button>
  </div>
)

export const CounterTextarea = ({
  label,
  value,
  onChange,
  maxLength,
}: {
  label: string
  value: string
  onChange: (next: string) => void
  maxLength: number
}) => (
  <label className="block space-y-2">
    <span className="block text-sm font-medium text-slate-700">{label}</span>
    <textarea
      rows={4}
      value={value}
      onChange={(event) => onChange(event.target.value.slice(0, maxLength))}
      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-[15px] text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
      placeholder="Tell us about yourself"
    />
    <span className="block text-right text-xs text-slate-400">
      {value.length} / {maxLength}
    </span>
  </label>
)

export const FileUploadModal = ({
  open,
  title,
  onClose,
  onUpload,
}: {
  open: boolean
  title: string
  onClose: () => void
  onUpload: (fileName: string) => void
}) => {
  const [fileName, setFileName] = useState('')
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
        <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
        <input
          type="file"
          className="mt-4 w-full text-sm"
          onChange={(event) => setFileName(event.target.files?.[0]?.name ?? '')}
        />
        <Button
          className="mt-4 w-full"
          disabled={!fileName}
          onClick={() => {
            if (fileName) {
              onUpload(fileName)
              setFileName('')
            }
          }}
        >
          Upload image
        </Button>
        <button
          type="button"
          className="mt-3 w-full rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-500"
          onClick={() => {
            setFileName('')
            onClose()
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  )
}
