import { useState, type ComponentProps } from 'react'
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline'
import { TextInput } from './TextInput'

/** A password box with a button that shows what was typed. */
export const PasswordInput = (props: Omit<ComponentProps<typeof TextInput>, 'type' | 'icon' | 'ref'>) => {
  const [visible, setVisible] = useState(false)
  return (
    <div className="relative">
      <TextInput {...props} type={visible ? 'text' : 'password'} className="pr-12" />
      <button
        type="button"
        onClick={() => setVisible(!visible)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        className="absolute right-1.5 top-[31px] flex h-9 w-9 items-center justify-center rounded-full text-slate-500 hover:text-slate-800"
      >
        {visible ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
      </button>
    </div>
  )
}
