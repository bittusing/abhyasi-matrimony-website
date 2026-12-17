import { PickerDialog } from './PickerDialog'

type SelectModalProps = {
  title: string
  options: string[]
  isOpen: boolean
  selected?: string
  onClose: () => void
  onConfirm: (value: string) => void
  searchable?: boolean
}

/** Pick one option from a list of names. Choosing an option saves it and closes the list. */
export const SelectModal = ({ title, options, isOpen, selected, onClose, onConfirm, searchable = true }: SelectModalProps) =>
  isOpen ? (
    <PickerDialog
      title={title}
      options={options.map((option) => ({ value: option, label: option }))}
      selected={selected ? [selected] : []}
      searchable={searchable}
      onPick={(value) => {
        onConfirm(value)
        onClose()
      }}
      onClose={onClose}
    />
  ) : null
